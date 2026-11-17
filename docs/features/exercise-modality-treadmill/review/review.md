# Revisão: modalidade de exercício, equipamento em casa e quest de esteira (fatia 1)

Escopo: só o que a `exercise-modality-treadmill` mudou, medido contra o snapshot `after-weekly-availability` (66
arquivos antes desta revisão, 67 com o `src/ui/index.ts`). As três features empilhadas antes no mesmo working tree
(`health-no-simulated-data`, `exercise-baseline` e `weekly-availability`) já foram revisadas e ficaram de fora.
Rodada autônoma do `/cycle`: nada foi commitado e nenhuma branch foi criada ou renomeada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/health-baseline-practice-days-and-treadmill`, a partir de `main`; passa no regex |
| Por quê | a branch carrega quatro features de camadas diferentes, então o `project` fica de fora. Substitui `feat/health-baseline-movement-and-practice-days`, proposto na revisão da `weekly-availability`. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Onde | Problema | Ação |
|------|----------|------|
| `src/ui/index.ts:23` e `:49` | O `NumberField` e o `numberText.ts` não estavam no barril de `src/ui`, ao contrário de todo outro componente e helper da pasta (checklist §5) | Corrigido: os dois reexportados |
| Plano de commits | Não existe ordem por camada em que cada commit passe nos gates. O motor acrescenta `treadmill` a `QuestId`, `session` a `GoalDisplay` e `kind: "body"` a `Question`; sem a tela e os hooks no mesmo commit, o `tsc` quebra em `QUEST_SCENES` (`Record<QuestId, …>`), no `switch` de `useGoalText` e no `mode={question.kind}` de `questions.tsx`. O `t` tipado pede as chaves novas no mesmo passo. E o i18n não pode vir antes: ele tira `gym` e `pool` de `onboarding.B5.options` (o `engineKeys.test.ts` falha contra a B5 antiga) e acrescenta `quests.treadmill.minimalAction` (o `reminderTexts.test.ts` exige "só elas") | O plano junta motor, i18n e a cola mínima da tela num commit e separa o resto. Ver "Decisões em aberto" |
| `src/engine/constants.ts` (`TREADMILL_HIGH_BMI = 25`) | O plano adotou IMC ≥ 30 (MT-Q2); o orquestrador trocou para 25, a opção mais cautelosa. O código, os testes do MT-R9 e o handoff batem com 25; a linha `analyze` do `STATE.md` ainda diz 30, porque descreve o plano | Sem mudança no código. Decisão do usuário (MT-Q2) |

### 🟢 Sugestão / nit

- `src/ui/components/Screen.tsx:98`: o `KeyboardAvoidingView` fica dentro do `SafeAreaView` com a borda de baixo e sem
  `keyboardVerticalOffset`. No iPhone com barra de início, o recuo pode somar a margem segura à altura do teclado e
  deixar uma faixa vazia acima dele. Só o aparelho mostra; entrou no item de conferência da B8 em `docs/PENDING.md`.
- `src/ui/components/NumberField.tsx:55`: o `aria-invalid` só tem efeito no navegador (o react-native-web o converte
  no atributo do `input`). No iOS o erro chega ao VoiceOver pela troca do `accessibilityHint`, lida quando o campo
  recebe foco. Suficiente para esta fatia.
- `src/i18n/pt-BR.ts:1016` (`questionnaire.body.privacy`): "Ficam só neste aparelho" vale até a pessoa exportar o
  backup, que leva o `payload` de `answers` inteiro, altura e peso inclusive. A exportação é um gesto dela, então o
  texto não engana; mantido.
- `src/engine/planner/select.ts:114`: a vaga de movimento entra sem pontuação e nunca sai no corte. Com B2 "Nenhum" e
  B8 "Treino regular" (respostas contraditórias, mas possíveis), a esteira começa com 25 min e pode passar sozinha
  de um S9 de 15 min. É o comportamento que o MT-R17 pede e já valia para a vaga de antes; mantido.
- `src/features/quest/useQuestDetailText.ts:59`: no histórico e no primeiro tile da tela da quest, a sessão mínima
  aparece sem o prefixo "Versão mínima" (desvio 6 do handoff). No card da Hoje e na revisão o prefixo continua.
  Coerente com o que as outras quests já mostravam na tela da quest.

### ✅ OK

- Pureza do motor: nada de relógio, aleatório nem `console` nas linhas novas. `treadmillStart`, `sessionAt`,
  `weekSession` e `sessionDistanceKm` recebem dados e devolvem dados.
- Toda regra MT-R1 a MT-R21 tem origem no plano, constante nomeada em `constants.ts` e teste com o id no nome. Os
  números sem fonte (partida, IMC, mapa de modalidades, faixas de digitação) estão marcados como provisórios no
  comentário da constante.
- `sessionAt` arredonda a velocidade para 0,1 e usa `GOAL_ROUNDING_TOLERANCE` na contagem de passos; o teto do último
  passo (6,3 → 6,5) está testado.
- `carriedGoal(goal, item)`: o único chamador de produção é `nextCycle.ts:73`; a sessão parte de
  `sessionAt(goal, item.rampSteps)` e a semana 1 do ciclo novo guarda os mesmos minutos com `rampSteps: 0`, o que
  reproduz a sessão atingida (teste MT-R18).
- Revisão semanal: `advanceHold` e `goalRaised` comparam também a sessão, então a fase de velocidade (30 min fixos)
  conta como meta subindo. `rampLength` e `goalAt` têm o caso `session`; o `step_back` tira um passo da sessão.
- Subida 4 → 5: `bike` fica em B5, `gym` e `pool` vão para B6, vazio vira `["none"]`, e a B5 antiga só conta com Saúde
  em A2, como na versão 4, em que ela ficava escondida e o `pruneHiddenAnswers` a descartava. Os filtros das quests
  existentes liberam o mesmo conjunto de antes: `strength_training` continua pedindo `gym` (agora de B6) e `cycling`
  continua pedindo `bike` (B5). B7 `["none"]` e B8 "Prefiro não informar" não mexem em pontuação nem partida.
- Dados: nenhuma migration, nenhum arquivo de produção em `src/data`. O backup só exige `kind` na meta e valida o
  `payload` como objeto JSON; `questionnaire_version` aceita até `QUESTIONNAIRE_VERSION`, que agora é 5.
- Altura e peso: o `EngineError` de B8 leva só `question` e `reason`; não há `console` nas linhas novas. Os valores
  nos testes e nos artefatos (170 cm, 100 kg e afins) são fictícios.
- `NumberField` e `BodyFields`: cores, espaçamentos, raio e tipografia vêm de `tokens.ts`; área de toque com
  `MIN_TOUCH_SIZE`; rótulo e unidade escondidos do leitor de tela, com `accessibilityLabel` traduzido no campo; toda
  string vem de `questionnaire.body.*` nos dois idiomas. A regra de faixa mora no motor (`isBodyMeasureValid`); o
  hook só a consulta.
- `Screen` sem `avoidKeyboard` monta a mesma árvore de antes (o corpo é devolvido direto); só a B8 liga a prop.
- Testes existentes que mudaram: conferi um por um, inclusive os que o handoff não listou (`cycle.test.ts`,
  `questScreens.test.ts`, `foundationNotice.test.ts`, `scenes.test.ts`, `OnboardingRepository.test.ts`,
  `ProgramRepository.test.ts`). Todos só ganharam campo novo (`session: null`, B5 a B8, sinais novos), contagem nova
  (32 → 33 quests, 21 → 22 versões mínimas, 16 → 17 quests que perguntam) ou a assinatura nova de `carriedGoal`.
  Nenhum foi apagado ou afrouxado. O filtro de `catalog.test.ts` que agora exclui `session` vem com uma asserção nova
  para ela (versão mínima ≤ a menor partida).
- Comentários: nenhum cita plano, handoff ou id de processo.

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `src/ui/index.ts` | Reexporta `./components/NumberField` e `./numberText` |
| `docs/PENDING.md` | Quatro itens novos da feature (MT-P1 a MT-P3 e o aviso de reversão), descritos abaixo |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `PlanGoal` com `session` | `goalDisplay` (`board.ts`), `planGoal`, `questMinutes` e `initialGoalValue` (`goals.ts`), `goalAt` e `rampLength` (`ramp.ts`), `carriedGoal` (`nextCycle.ts`), `plannedWeekItem` (`journey.ts`), `weekItemBuilder` e `planToProgram` nos testes. `usePlanText.sleepClock` só lê os casos de sono |
| `GoalDisplay` com `session` | `useGoalText` (Hoje, quest, histórico, revisão, fim de ciclo), `useQuestText`, `useQuestDetailText`, `QuestWeekGoals.tsx` (pelo texto), `useReviewText`, `useMilestoneText`, `useQuestHistory` |
| `session` em `DayQuest`, `WeekGoalView`, `QuestWeekGoal`, `ContinuingQuest` | `questsForDay` (`day.ts`), `goalView` (`cards.ts`), `questWeekGoals` (`insight/quest.ts`), `cycleSummary` (`insight/cycle.ts`) e os quatro hooks de texto acima |
| `carriedGoal(goal, item)` | `nextCycle.ts:73` e `nextCycle.test.ts` |
| `QuestConstraints.modalities` / `ScoreContext.modalities` | `context.ts` (passa os sinais), `select.ts`, `alternatives.ts`, `review.ts` |
| `Answers` B5 a B8 e `QUESTIONNAIRE_VERSION = 5` | `deriveSignals`, `upgradeAnswers` (leitura de respostas e importação de backup), `AnswersRepository.getDraft` (descarta rascunho da 4), `validateAnswers`, `useQuestionnaire` |
| Lembretes | `reminderRequests.ts` usa `quests.treadmill.minimalAction` ("andar 10 minutos na esteira"), texto fixo que bate com `minimalVersion: 10` |
| Backup | sem mudança de formato; a meta `session` e a B8 viajam como JSON |

## Verificar no `/test`

Começar pelos MT-T1 a MT-T10 do handoff. Afirmações que não confirmei lendo o código:

- 👁 "`pnpm gates` limpo, 2146 testes em 87 arquivos" e "`pnpm exec vitest run -t "MT-R"` → 98": não rodei a suíte.
  Repro: `pnpm test`.
- 👁 O formato `number(minimumFractionDigits: 1; maximumFractionDigits: 1)` do i18next na tela: o
  `sessionTexts.test.ts` mede no Node. Repro: MT-T3 nos dois idiomas, conferindo "4,5 km/h" e "5,0 km/h" com a casa
  decimal (MT-T4 com 7,5 também serve).
- 👁 Erro de B8 só depois de sair do campo e Continuar desligado: estado local do `NumberField`. Repro: MT-T2,
  digitando "1" e conferindo que o campo não fica vermelho antes do blur.
- 👁 `inputmode="numeric"` no `input` do web: repro MT-T2, inspecionando o atributo.
- 👁 Revisão semanal e fim de ciclo com a sessão escrita: não há teste de texto para `useReviewText` nem para
  `useMilestoneText` com sessão. Repro: MT-T9 (semear `plan_weeks` com `rampSteps: 4`) e abrir a revisão; o card
  deve dizer "30 min a 4,8 km/h (≈ 2,4 km)".
- 👁 Smoke do bundle web citado no handoff: o `/test` sobe o app de qualquer jeito.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Texto da sessão em `useReviewText` e `useMilestoneText` | aberta: o `/test` cobre pelo MT-T9; um teste de texto pode vir com a fatia 2 |
| `selectedOptions` e `measureInvalidOf` (helpers de tela) | fora de escopo: lógica trivial, e a regra de faixa está testada no motor |
| Casos de referência Life Reset | fora de escopo: as fixtures `life-reset-run-1/2` continuam sem existir (pendência antiga) |

## Decisões em aberto

1. **Plano de commits com um commit que cruza camadas.** Para cada commit passar nos gates, o commit 2 abaixo leva
   motor, testes de dados, dicionários e a cola mínima da tela juntos. Recomendo assim. A alternativa é seguir à risca
   "um commit por camada" (engine → data → ui → app → i18n) e aceitar que os commits do meio fiquem vermelhos no
   `tsc` e no Vitest até o i18n entrar.
2. **MT-Q2, IMC 25 ou 30.** Ficou 25, provisório. Recomendo manter até a regra ganhar fonte.
3. **MT-Q1, Q4, Q6, Q10: propostas para o `PRODUCT-SPEC.md`** ("Nenhum em especial" em B7, mapa de modalidades,
   elegibilidade da esteira por B5 e B7, contagem de 20 a 27 perguntas). O `/cycle` não edita o PRODUCT-SPEC.
4. **MT-Q7, spec com a fatia 2 pendente.** Recomendo que o `/spec --sync` não marque a spec como entregue e que a
   fatia 2 vire uma spec filha.
5. **Nome da branch** (tabela acima).

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | limpo (475 arquivos), depois da correção |
| `pnpm typecheck` | limpo, depois da correção |
| `pnpm test` | não rodado nesta etapa (é do `/test`) |

## Pendências manuais levadas ao `docs/PENDING.md`

- MT-P1: salvar a cena da esteira e pedir a ligação dela. Aponta para o item "Gerar a fila de refação", que já tem o
  prompt da cena, e não repete a geração.
- MT-P2: conferir no iPhone o teclado numérico, o recuo da tela e o VoiceOver na B8.
- MT-P3: terminar ou descartar o questionário em andamento antes de abrir a versão 5.
- Reversão: exportar o backup antes de atualizar, porque uma versão anterior recusa respostas com
  `questionnaire_version = 5` (`unknown_version`).

## Plano de commits

Arquivos também alterados por features anteriores da pilha: `src/engine/constants.ts`, `src/engine/types.ts`,
`src/engine/planner/goals.ts`, `src/engine/planner/select.ts`, `src/engine/planner/score.ts`,
`src/engine/progression/review.ts`, `src/engine/questionnaire/*.ts`, vários testes do motor, os testes de dados,
`src/i18n/*.ts`, `app/(onboarding)/questions.tsx`, `src/features/onboarding/*`, `docs/SCREENS.md` e
`docs/PENDING.md`. O conteúdo de cada commit sai do snapshot desta feature.

Ordem e porquê: o `src/ui` não depende do motor, então sai primeiro e fica verde sozinho. O commit 2 é o menor
conjunto que compila e passa: o motor muda tipos que a tela, os hooks de texto e o `t` tipado consomem, os testes de
dados quebram junto com o `deriveSignals`, e o i18n não pode vir antes (ver 🟡). Os hooks de texto que só passam a
escrever a sessão completa compilam sem mudança depois do commit 2 (o `useGoalText` cai nos minutos sem a sessão),
então ficam num commit próprio.

1. `feat(ui): number field and keyboard-aware screen`
   - `src/ui/components/NumberField.tsx`
   - `src/ui/numberText.ts`
   - `src/ui/components/Screen.tsx`
   - `src/ui/index.ts`
   - `src/ui/__tests__/numberField.test.ts`
2. `feat(engine): split the exercise questions and add a home treadmill quest`
   - `src/engine/types.ts`
   - `src/engine/constants.ts`
   - `src/engine/questionnaire/options.ts`
   - `src/engine/questionnaire/questions.ts`
   - `src/engine/questionnaire/validate.ts`
   - `src/engine/questionnaire/selection.ts`
   - `src/engine/questionnaire/signals.ts`
   - `src/engine/questionnaire/upgrade.ts`
   - `src/engine/catalog/quests.ts`
   - `src/engine/catalog/filters.ts`
   - `src/engine/planner/goals.ts`
   - `src/engine/planner/index.ts`
   - `src/engine/planner/journey.ts`
   - `src/engine/planner/score.ts`
   - `src/engine/planner/select.ts`
   - `src/engine/planner/alternatives.ts`
   - `src/engine/progression/ramp.ts`
   - `src/engine/progression/day.ts`
   - `src/engine/progression/board.ts`
   - `src/engine/progression/cards.ts`
   - `src/engine/progression/index.ts`
   - `src/engine/progression/nextCycle.ts`
   - `src/engine/progression/review.ts`
   - `src/engine/insight/quest.ts`
   - `src/engine/insight/cycle.ts`
   - `src/engine/__tests__/fixtures/builders.ts`
   - `src/engine/__tests__/treadmill.test.ts`
   - `src/engine/__tests__/questionnaire.test.ts`
   - `src/engine/__tests__/questionnaireFlow.test.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`
   - `src/engine/__tests__/catalog.test.ts`
   - `src/engine/__tests__/planner.test.ts`
   - `src/engine/__tests__/currentDays.test.ts`
   - `src/engine/__tests__/currentDaysCeiling.test.ts`
   - `src/engine/__tests__/nextCycle.test.ts`
   - `src/engine/__tests__/cycle.test.ts`
   - `src/engine/__tests__/questScreens.test.ts`
   - `src/data/__tests__/AnswersRepository.test.ts` (respostas da versão 5 e fixtures das versões 1 a 4)
   - `src/data/__tests__/OnboardingRepository.test.ts` (rascunho sem B5 a B8 deixa de passar em `deriveSignals`)
   - `src/data/__tests__/ProgramRepository.test.ts` (sinais montados à mão precisam dos campos novos)
   - `src/i18n/pt-BR.ts`
   - `src/i18n/en.ts`
   - `src/i18n/__tests__/sessionTexts.test.ts`
   - `src/i18n/__tests__/reminderTexts.test.ts`
   - `app/(onboarding)/questions.tsx`
   - `src/features/onboarding/BodyFields.tsx`
   - `src/features/onboarding/useQuestionnaire.ts`
   - `src/features/onboarding/questionOptions.ts`
   - `src/features/today/useGoalText.ts`
   - `src/features/today/__tests__/foundationNotice.test.ts`
   - `src/features/illustrations/scenes.ts`
   - `src/features/illustrations/__tests__/scenes.test.ts`
3. `feat(app): write the treadmill session in the goal texts`
   - `src/features/today/useQuestText.ts`
   - `src/features/today/__tests__/questText.test.ts`
   - `src/features/quest/useQuestDetailText.ts`
   - `src/features/quest/__tests__/questDetailText.test.ts`
   - `src/features/review/useReviewText.ts`
   - `src/features/review/__tests__/reviewText.test.ts` (criado no `/test`, atualizado na rodada 2)
   - `src/features/milestones/useMilestoneText.ts`
   - `src/features/milestones/__tests__/milestoneText.test.ts` (casos da esteira, criados no `/test`)
4. `docs(docs): exercise questions in screens and pending items`
   - `docs/SCREENS.md`
   - `docs/PENDING.md`
5. `docs(features): exercise-modality-treadmill`
   - `docs/features/exercise-modality-treadmill/STATE.md`
   - `docs/features/exercise-modality-treadmill/analyze/plan.md`
   - `docs/features/exercise-modality-treadmill/develop/handoff.md`
   - `docs/features/exercise-modality-treadmill/review/review.md`
   - `docs/features/exercise-modality-treadmill/test/criterios-aceite.md`
   - `docs/features/exercise-modality-treadmill/test/report.md`

A suíte não foi medida em cada commit intermediário; a ordem acima vem da leitura das dependências (tipos do motor,
`t` tipado, `engineKeys.test.ts`, `reminderTexts.test.ts` e `deriveSignals` nos testes de dados). Varri
`docs/features/exercise-modality-treadmill/` por dado sensível: só valores fictícios de altura e peso.

Título de PR sugerido (para as quatro features): `feat(engine): honest health baseline, practice weekdays and a home
treadmill quest`.

Commits realizados: _(o orquestrador preenche)_

## Rodada 2: parênteses aninhados na revisão (achado O1 do `/test`)

O `/test` viu que, na fase mínima, o card da revisão punha a sessão da esteira dentro de `review.result.minimal`
("versão mínima ({{minimal}})"), e a sessão já traz a distância entre parênteses. A sugestão de quest nova passa pela
mesma função (`weekGoal` em `useReviewText.ts`) e tinha o mesmo defeito.

Correção: chave nova `review.result.minimalSession` ("versão mínima de {{session}}" / "minimal version of
{{session}}"), usada só quando a semana tem sessão. Quest sem sessão continua em `review.result.minimal`, com o
texto de antes.

| Onde | Antes | Depois |
|------|-------|--------|
| Card, pt-BR | Agora: versão mínima (10 min a 4,5 km/h (≈ 0,8 km)) · 2× por semana | Agora: versão mínima de 10 min a 4,5 km/h (≈ 0,8 km) · 2× por semana |
| Card, en | Now: minimal version (10 min at 4.5 km/h (≈ 0.8 km)) · 2× per week | Now: minimal version of 10 min at 4.5 km/h (≈ 0.8 km) · 2× per week |
| Sugestão, pt-BR | Começa com: versão mínima (10 min a 4,5 km/h (≈ 0,8 km)) · 2× por semana | Começa com: versão mínima de 10 min a 4,5 km/h (≈ 0,8 km) · 2× por semana |
| Sugestão, en | Starts with: minimal version (10 min at 4.5 km/h (≈ 0.8 km)) · 2× per week | Starts with: minimal version of 10 min at 4.5 km/h (≈ 0.8 km) · 2× per week |

Procurei outros lugares que põem a meta entre parênteses: no dicionário, só `review.result.minimal` faz isso com uma
meta. O fim do ciclo (`milestones.cycleEnd.inProgressItem` com `review.result.goalWithFrequency`), o histórico da
quest (`quest.history.weekGoal`) e o card da Hoje (`today.quest.minimal`, "Versão mínima: {{minimal}}") separam com
"·" ou dois-pontos, sem aninhar.

Teste do QA atualizado em `src/features/review/__tests__/reviewText.test.ts`: o caso da fase mínima espera o texto
novo em pt-BR e en; entraram um caso da sugestão nos dois idiomas e um de quest sem sessão na fase mínima (continua
"versão mínima (…)").

Medições:

| Comando | Resultado |
|---------|-----------|
| `pnpm exec vitest run src/features/review src/features/milestones src/i18n` | 17 arquivos, 103 testes passando |
| `pnpm check` | limpo (476 arquivos) |
| `pnpm typecheck` | limpo |

Arquivos e commits: `src/i18n/pt-BR.ts` e `src/i18n/en.ts` (chave nova) entram no commit 2;
`src/features/review/useReviewText.ts` e `reviewText.test.ts` no commit 3, que também passa a levar o
`milestoneText.test.ts` criado no `/test`. A chave fica sem uso entre o commit 2 e o 3, o que não quebra nenhum gate.
