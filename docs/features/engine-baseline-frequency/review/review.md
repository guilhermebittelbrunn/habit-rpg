# Review: engine-baseline-frequency

Revisão de uma rodada autônoma do `/cycle` (2026-11-11), sem o usuário na tela. Escopo: o diff da feature (plano em
`analyze/plan.md`, handoff em `develop/handoff.md`, ids `BF-*`). A `onboarding-language-toggle` e a
`questionnaire-v2` estão no mesmo working tree e já têm revisão própria; não revisei de novo o que é delas, só
separei os arquivos que as três dividem. Li o código, apliquei o `docs/review-checklist.md`, rodei o `/code-review`
nos arquivos da feature e os gates estáticos. O app não subiu e a suíte não rodou nesta etapa.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/iphone-app-setup` (não protegida, sem upstream; remoto `origin` configurado) |
| Regex do padrão | **inválida** (fora de `<project>/<type>/<title>`) |
| Ação | nenhuma, por instrução do orquestrador: a branch acumula as features da rodada e o usuário decide o nome no fim |
| Nome proposto | `feat/onboarding-journey` (regex OK). Se esta feature sair sozinha: `engine/feat/baseline-frequency` (regex OK) |
| Base | `main` (HEAD em `f1582d0`) |
| Índice | só os 9 renames da auditoria do backlog (`git diff --cached --stat`: 9 arquivos, 0 linhas); esta revisão não mexeu nele |

## Revisão — engine-baseline-frequency

### 🔴 Bloqueante
- Nenhum.

### 🟡 Atenção
- `src/engine/progression/cards.ts:96` (antes da correção) — `goalRaised` olhava só `rampSteps`. O `goalAt`
  arredonda para o lado do início (`roundTowardStart`), então um passo da rampa pode deixar a meta igual: a
  `balanced_meal` (1 → 2 refeições em 8 passos, no nível 2) fica em 1 por sete passos, e o mesmo vale para metas curtas
  como 2 → 5 minutos ou 1 → 3 blocos de foco. Nessas semanas o card diria "Meta nova" com a linha "Próxima semana"
  mostrando a mesma meta, e o `advanceHold` (que compara as metas) diria `at_target` no mesmo card (regra: BF-R11, o
  card diz o que subiu). **Corrigido**: `goalRaisedOf` (`cards.ts:73`) exige também que a meta mude. Nenhum teste
  cobre o caso arredondado (lacuna 1).
- `src/engine/planner/training.ts:6` — com leitura real do Apple Health, `workoutsPerWeek = 0` vence o B2 (só
  `null` cai para a resposta), e `workoutsPerWeek` conta treinos, não dias distintos. Quem treina sem registrar no
  Apple Health começa pela dose; quem faz dois treinos no mesmo dia conta dias a mais. Só vale depois da F9 (até lá
  a fonte é sempre `simulated`). O plano define "treinos medidos" sem dizer se 0 conta. Registrado em decisão 3 e no
  item da F9 do `docs/PENDING.md`.
- `src/features/review/loadReviewInput.ts:60` — a fonte da leitura vem do provider em uso, não do perfil (BF-Q5).
  Depois da F9, um perfil feito com o simulado passa a contar como medido nas quests que entram pela revisão. É a
  opção adotada no plano; fica no `docs/PENDING.md` (item da F9).
- `src/engine/constants.ts:130`, `:137`, `:246` — `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS` e
  `DAYS_RAMP_START_QUEST_WEEK` implementam regras com origem na spec e na KB-15 proposta, ainda fora do
  `PRODUCT-SPEC.md` e da `KNOWLEDGE-BASE.md` (BF-Q1). O usuário decidiu na entrada que a regra entra. Registrado, sem
  remover nada (decisão 2). Os comentários dizem a regra e não carregam a marca "provisória", como o plano pediu.

### 🟢 Sugestão / nit
- `src/engine/progression/review.ts:254` — com `DAYS_RAMP_START_QUEST_WEEK = 1`, `daysOpen` é sempre verdadeiro
  (`questWeekNumber` começa em 1). É de propósito: a constante é o ajuste que devolve o comportamento anterior
  (valor 4). Fica.
- Semana 3 → 4 da quest: a meta sai da versão mínima (1 flexão → 10), mas `goalRaised` fica falso porque
  `rampSteps` não muda. O card mostra "Um dia a mais: …" e a linha "Próxima semana" já mostra a meta cheia. Pelo
  plano, a meta "começa" na semana 4 e o primeiro passo vem depois; não mudei. Decisão 4.
- `src/engine/planner/goals.ts:109` — o piso dos dias de treino vale para cada quest de treino em separado e passa
  por cima do `DOSE_FREQUENCY_DELTA` no nível 1. Com B2 "4 ou mais", flexões e alongamento começam em 4× cada. É a
  regra BF-R6 do plano ("a maior entre a dose e os dias atuais"), e o número de quests de Body no plano é pequeno
  (foco e área). Fica.
- `src/features/onboarding/WeekOneDays.tsx:38` — os dias marcados usam a célula `done`, a mesma de "feito" no
  calendário da quest. O plano escolheu assim (§5.3, mesmo padrão da `RecentDays`). O `/test` olha se a fileira lê
  como "planejado" (👁 abaixo).
- `app/(onboarding)/if-then.tsx:50` — quest flexível mostra dias fixos ao lado da nota "Em qualquer dia da semana".
  O plano decidiu que a nota explica que os dias são sugestão (BF-T5). Fica para o `/test` julgar a leitura.
- `src/engine/types.ts:120` — `HEALTH_DATA_SOURCES` só serve para derivar o tipo, e `src/health/types.ts:40`
  declara a mesma união como `HealthSource`. Se uma mudar sem a outra, `useOnboardingInputs.ts:41` deixa de
  compilar, então o `tsc` pega a deriva. Fica.

### ✅ OK
- Pureza: `training.ts`, `goals.ts`, `schedule.ts`, `cards.ts`, `review.ts` e `upgrade.ts` não leem relógio, não
  sorteiam e não importam nada de fora de `src/engine`. `weekOneDays` usa `addDays` sobre `startDate`.
- Origem: BF-R1 a BF-R13 têm origem na tabela do plano (§4.1); as três constantes novas estão marcadas como
  provisórias lá e no BF-Q1.
- Constantes: nenhum número solto. `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS`, `DAYS_RAMP_START_QUEST_WEEK` e
  `BODY_DELTA_BY_TRAINING_DAYS` (mesmos números do `BODY_DELTA_BY_FITNESS_LEVEL`, pela posição).
- Conversão de B2 v1 → v2 dentro do `v1ToV2` (`upgrade.ts:30`): `trainingDaysFromFitnessLevel` compõe depois de
  `wrapSingleAnswers`, no mesmo passo 1; `QUESTIONNAIRE_VERSION` continua 2. Posição a posição, `FITNESS_LEVELS_V1`
  bate com `TRAINING_DAYS`. Id desconhecido passa intacto e a validação recusa; id já da versão 2 também passa
  intacto. A entrada não é alterada (cópia em todos os ramos).
- O simulado não vence B2: `currentTrainingDays` só lê `workoutsPerWeek` com `healthSource === "appleHealth"`
  (`training.ts:6`). O onboarding passa `reading?.source` (`useOnboardingInputs.ts:41`), e `readHealth` grava
  `provider.source` (`healthInput.ts:16`); o `MockHealthProvider` declara `"simulated"` (`MockHealthProvider.ts:146`).
- Os 4 testes que mudaram de resultado expressam a regra nova, não afrouxam:
  - "revisão com 100% na semana 3…": continua afirmando `rampSteps: 0` e meta 10, e agora `frequency: 3`,
    `days: [0, 3, 5]` exatos.
  - "Sem álcool ganha um dia na semana 3": `[0, 2, 4, 5]` exato, igual ao teste vizinho da semana 4.
  - Caso W2: ganhou duas asserções (semanas 2 e 3), e as semanas 4 a 6 seguem com meta, frequência, dias e
    `rampSteps` exatos. O recuo da semana 6 (1 de 4) cai de 4× para 3× com `[0, 3, 5]`, coerente com
    `removeWeekDay` (empate tira o mais tarde).
  - `answersUpgrade` "a subida não mexe nas outras respostas…": deixou de afirmar B2 no resultado (que agora muda de
    propósito) e passou a afirmar que o objeto recebido continua com `"beginner"`. A conversão de B2 tem teste próprio
    nos 4 valores.
- Testes nomeados pela regra para BF-R1 a BF-R13 (tabela do handoff, conferida contra os arquivos). BF-R9 tem "semana
  2 com 75% não ganha dia" e "semana 2 com 50% não ganha dia nem perde".
- `WeekOneDays` e `weekOneDays` reaproveitáveis: o componente recebe `startDate`, `days`, `questName` e `frequency`,
  sem nada do `if-then`; a função do motor recebe `startDate` e `days`. A `journey-summary` usa os dois sem mexer.
- i18n: `onboarding.B2.*`, `ifThen.weekday`, `ifThen.daysA11y_one/_other` e `review.raised.*` nos dois idiomas, com
  a mesma estrutura e o mesmo sentido; plural pelo `count`. Nada copiado da referência: o Life Reset pergunta "What
  describes your current fitness level?" com níveis (`specs/research/life-reset-onboarding.md`, pergunta 7); B2
  agora pergunta dias por semana, com rótulos próprios.
- Fronteiras: a tela só compõe `WeekOneDays`; o texto de "o que subiu" sai do hook `useReviewText`; a cor vem de
  `colors.success`. Nenhum módulo nativo novo; roda no Expo Go. Nenhuma migration (a conversão roda na leitura).
- Comentários: `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS`, `DAYS_RAMP_START_QUEST_WEEK` e o comentário de
  `loadReviewInput.ts:59` explicam o porquê, sem apontar para o fluxo.
- Corte mínimo da spec: fatia 1 inteira (B2 em dias, partida pelos dias, dias e meta separados, card com o que
  subiu, dias da semana 1 no plano). A fatia 2 ficou de fora por decisão do plano (BF-Q4).

Achados do `/code-review` que descartei depois de ler o código e o plano: `getDraft` descartando o rascunho da
versão 1 (escopo e decisão da `questionnaire-v2`, QV-P1) e `calendarDate` duplicado em `useReviewText.ts:29` (já
existia antes desta feature).

### 👁 Verificar no `/test`
- Suíte inteira depois da correção do `goalRaised`. Nenhum teste existente espera `goalRaised: true` com meta igual
  (conferido em `weeklyReview.test.ts:279`, `:354`, `:368` e no teste do acordar). Repro: `pnpm test`; o handoff
  registrou 1333 passando antes desta revisão.
- BF-T4 (caminho degradado): que o app grava `source: "simulated"` na sessão e o treino de força fica na dose. Por
  leitura está certo; não foi medido. Repro: questionário do zero com Saúde em A2, B1 "Ganhar força", B5 academia,
  B2 "1 dia", cenário `typical` do mock; no `if-then`, "Treino de força" em 2× (nível 2), não 3×.
- BF-T2: B2 "4 dias ou mais", academia e "Ganhar força" → 4× e 4 dias marcados; a fileira começa no dia de hoje; 7
  células cabem em 375 pt. Olhar também se a célula cheia lê como "planejado" e não "feito".
- BF-T5: com S5 "Caótico", a fileira aparece junto da nota "Em qualquer dia da semana" e a leitura não se contradiz.
- BF-T6 a BF-T8: na revisão, "Um dia a mais: <dia>", "Meta nova" ou os dois, em verde; nada quando mantém ou recua;
  some quando a quest é pausada, trocada ou removida. Repro: backup com início 8 dias antes de hoje (semana 1) e 29
  dias antes (semana 4 em diante), como no plano §8. Conferir a passagem da semana 3 para a 4: só "Um dia a mais"
  (decisão 4).
- BF-T9: backup da versão 1 com `B2: "beginner"` abre a Hoje e fecha a revisão sem erro.
- BF-T10: em en, iniciais e `aria-label` da fileira em inglês ("Strength training, 4 times a week: Monday, …").

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `src/engine/progression/cards.ts` | `goalRaisedOf`: só marca meta nova quando a meta da semana seguinte muda, além do passo da rampa |
| `src/engine/types.ts` | JSDoc de `ReviewCard.goalRaised` diz a condição nova |
| `docs/PENDING.md` | BF-P1 unido à QV-P2 (origem com as duas features); BF-P2 unido à QV-P4 (mesma ação, refazer o questionário); BF-P3 e BF-P4 como itens novos, o da F9 com o caso de 0 treinos e de treinos contra dias |

## Raio de impacto

- `PlannerInput.healthSource` (campo obrigatório): `useOnboardingInputs.ts:41`, `loadReviewInput.ts:60`, os
  builders e os literais dos testes de `src/data`. O `tsc` passa, então não sobrou literal sem o campo.
- `weekFrequency` com o 4º parâmetro: `composePlan` (`planner/index.ts:58`) e `applyReviewChoices`
  (`review.ts:375`). As alternativas da revisão do plano não chamam `weekFrequency`.
- `reviewWeek` com `goalUp`/`dayUp`: toda revisão semanal de programa em curso. Quests de frequência variável passam
  a ganhar dia nas semanas 1 a 3 da quest; base universal e horários de sono não mudam (`hasFixedFrequency`).
- `ReviewCard.newDay`/`goalRaised`: só `useReviewText.raised` e `ReviewQuestCard`.
- B2 em faixas: `pillars.ts` (Body), `resetType.ts` (Starter), opções da tela de pergunta, conversão na leitura.
- `PlanQuestCard.schedule`: só `if-then.tsx` usa; `plan-review` não passa o slot.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `goalRaised` falso quando o passo da rampa não muda a meta arredondada (ex.: `balanced_meal` 1 → 2 refeições, semana 4 → 5) | aberta, para o `/test`: um caso em `weeklyReview.test.ts` |
| `currentTrainingDays` com Apple Health e `workoutsPerWeek: 0` | aberta, baixa: depende da decisão 3; hoje o código devolve 0 |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem (`docs/PENDING.md`) |
| `WeekOneDays` e a linha "o que subiu" sem teste unitário | fora de escopo (tela, v1); textos cobertos em `reviewTexts.test.ts`, a passada do `/test` cobre o resto |

## Decisões em aberto

1. **Nome da branch.** Recomendação: `feat/onboarding-journey` antes do primeiro commit da rodada (`git branch -m`;
   não há upstream).
2. **BF-Q1: texto do `PRODUCT-SPEC.md` e KB-15.** Até a aprovação, `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS` e
   `DAYS_RAMP_START_QUEST_WEEK` são provisórias. Recomendação: aprovar os itens 1 a 5 do texto proposto da spec.
3. **Apple Health com 0 treinos medidos.** Hoje vence o B2. Recomendação: decidir na F9, junto com o BF-Q5; uma
   saída simples é tratar 0 como "sem medida" e cair no B2.
4. **Sair da versão mínima conta como "Meta nova"?** Hoje não (só "Um dia a mais", se ganhou dia). Recomendação:
   manter; a linha "Próxima semana" já mostra a meta cheia, e o plano trata a semana 4 como início da meta.
5. **Commits do engine juntos com a `questionnaire-v2`.** Ver o plano de commits. Recomendação: juntar.
6. **Índice não vazio.** Os 9 renames precisam do commit `docs(specs)` próprio, ou de `git restore --staged`,
   antes do primeiro commit de código.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 394 files in 159ms. No fixes applied.` e 1 info (o `indexOf` de `upgrade.ts:25`, já explicado no handoff) |
| `pnpm typecheck` | saída 0, sem erro (depois das correções) |
| `pnpm test` | não rodado (é do `/test`); o handoff registrou 1333 passando antes da revisão |

## Plano de commits

Ordem da rodada: os commits da `onboarding-language-toggle` primeiro (plano no `review.md` dela), depois os desta
lista. Antes do primeiro commit, `git diff --cached --stat` tem de sair vazio (decisão 6).

**Por que juntar o motor com a `questionnaire-v2`.** As duas features dividem a versão 2 do questionário e o
mesmo passo `v1ToV2`. As linhas se misturam dentro dos mesmos hunks: o `return` de `deriveSignals`
(`healthGoals` e `trainingDays` lado a lado), os blocos `Answers` e `QuestionnaireSignals` de `types.ts`, o import
de `constants.ts`, o `upgrade.ts` inteiro, o bloco de exports de `planner/index.ts` e os builders de teste. Separar
por feature pediria editar hunks à mão e deixaria commits que não compilam (a `questionnaire-v2` sozinha ainda tem
`FitnessLevel`, que esta feature apaga). Por isso esta lista substitui os commits 1, 2, 5 e 6 do plano da
`questionnaire-v2`; os commits 3, 4, 7 e 8 dela continuam valendo e aparecem abaixo na ordem. O corte entre os
commits do motor é por funcionalidade, com dois `git add -p` simples, para que cada commit resolva os próprios
imports. O `tsc` foi medido só no estado final, não commit a commit.

1. `feat(engine): move the questionnaire to version 2 with multiple answers and training days in B2`
   (questionnaire-v2 inteira na parte do questionário + BF-R1 a BF-R4 e BF-R12)
   - `src/engine/questionnaire/options.ts`, `questions.ts`, `selection.ts`, `signals.ts`, `upgrade.ts`, `index.ts`
   - `src/engine/types.ts`: `git add -p`, aceitar todos os hunks **menos o último** (`@@ … export interface ReviewCard`,
     `newDay`/`goalRaised`), que vai no commit 3
   - `src/engine/errors.ts`, `src/engine/constants.ts`, `src/engine/catalog/quests.ts`
   - `src/engine/profile/pillars.ts`, `src/engine/profile/resetType.ts`
   - `src/engine/planner/context.ts` (o `healthSource` que os builders já preenchem)
   - `src/engine/__tests__/answersUpgrade.test.ts`, `questionnaire.test.ts`, `questionnaireFlow.test.ts`,
     `profile.test.ts`, `catalog.test.ts`, `planEdit.test.ts`, `fixtures/builders.ts`
2. `feat(engine): plan week 1 from the area answers and the days already trained`
   (preferida da questionnaire-v2 + BF-R5, BF-R6 e BF-R13)
   - `src/engine/planner/preferred.ts`, `select.ts`, `training.ts`, `goals.ts`, `schedule.ts`, `index.ts`
   - `src/engine/progression/review.ts`: `git add -p`, aceitar só o hunk do `import { currentTrainingDays }` e o de
     `applyReviewChoices` (`@@ -358`), que a nova assinatura de `weekFrequency` exige; recusar os de
     `DAYS_RAMP_START_QUEST_WEEK`, `nextItemFor` e `reviewWeek`
   - `src/engine/__tests__/planner.test.ts`
3. `feat(engine): add a day from the first approved week and say what went up on the review card`
   (BF-R7 a BF-R11)
   - `src/engine/progression/review.ts` (o que sobrou)
   - `src/engine/progression/cards.ts`
   - `src/engine/types.ts` (o hunk do `ReviewCard`)
   - `src/engine/__tests__/progression.test.ts`, `src/engine/__tests__/weeklyReview.test.ts`
4. `feat(data): read answers saved by the first questionnaire version` (commit 3 da `questionnaire-v2`, sem
   mudança; já leva o teste do B2 da versão 1 e o `healthSource` dos testes)
   - `src/data/mappers/answersMapper.ts`
   - `src/data/__tests__/AnswersRepository.test.ts`, `BackupRepository.test.ts`, `OnboardingRepository.test.ts`,
     `ProfileRepository.test.ts`, `ProgramRepository.test.ts`
5. `feat(app): show the answer limit and order hint under each question` (commit 4 da `questionnaire-v2`, sem
   mudança)
   - `src/features/onboarding/questionOptions.ts`, `src/features/onboarding/__tests__/questionHint.test.ts`
   - `app/(onboarding)/questions.tsx` (o que sobrou depois do commit da toggle)
6. `feat(app): pass where the health reading came from to the planner`
   - `src/state/onboarding.ts`, `src/features/onboarding/healthInput.ts`,
     `src/features/onboarding/useOnboardingInputs.ts`, `src/features/review/loadReviewInput.ts`
7. `feat(app): show the week-1 days on each plan card`
   - `src/features/onboarding/WeekOneDays.tsx`, `src/features/onboarding/PlanQuestCard.tsx`,
     `app/(onboarding)/if-then.tsx`
8. `feat(app): show the new day and the new goal on the review card`
   - `src/features/review/useReviewText.ts`, `src/features/review/ReviewQuestCard.tsx`
9. `feat(i18n): write the questionnaire options as sentences and add the training-day texts`
   (substitui o commit 5 da `questionnaire-v2`; o hunk de B2 encosta nos de B1 e B3 dela)
   - `src/i18n/pt-BR.ts`, `src/i18n/en.ts` (o que sobrou depois do commit da toggle)
   - `src/i18n/__tests__/reviewTexts.test.ts`
10. `docs(docs): add the questionnaire v2 and training-day manual checks to PENDING` (substitui o commit 6 da
    `questionnaire-v2`; a QV-P2 e a QV-P4 agora levam a origem das duas)
    - `docs/PENDING.md`
11. `docs(docs): update the onboarding rows of the screen inventory` (commit 7 da `questionnaire-v2`, compartilhado;
    as linhas `Question`, `Plan` e `WeeklyReview` desta feature vão nele)
    - `docs/SCREENS.md`
12. `docs(features): questionnaire-v2` (commit 8 dela, sem mudança)
13. `docs(features): engine-baseline-frequency`
    - `docs/features/engine-baseline-frequency/STATE.md`
    - `docs/features/engine-baseline-frequency/analyze/plan.md`
    - `docs/features/engine-baseline-frequency/develop/handoff.md`
    - `docs/features/engine-baseline-frequency/review/review.md`

    Varredura feita: nenhum token, senha ou dado de saúde real; os números de treino são fictícios (3,8 e 9,5
    treinos por semana nos testes).

Fora desta feature: `specs/engine-baseline-frequency.md` e `specs/research/exercise-frequency.md` (novos, não
rastreados) vão no bloco `docs(specs)` da rodada, junto com o `specs/BACKLOG.md`.

Commits realizados: _(o orquestrador preenche)_

Título de PR sugerido (se sair sozinha): `feat(engine): start training from the days already trained and raise days
before the goal`.
