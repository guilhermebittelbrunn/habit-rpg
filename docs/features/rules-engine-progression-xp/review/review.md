# Revisão: rules-engine-progression-xp

Revisão feita em rodada autônoma do `/cycle` (2026-11-09), sem perguntas ao usuário. Escopo: o diff desta
subtarefa (motor `progression/` e `xp/`, migration `0004`, quatro repositórios novos, campos novos em
`programMapper` e `ProgramRepository`, chave `errors.INVALID_PROGRESS_INPUT`, `docs/ARCHITECTURE.md`). A
subtarefa 2 (`rules-engine-planner`) está no mesmo working tree, já revisada e testada; ela só foi reaberta
para separar os commits.

O motor de `progression/` e `xp/` veio de uma sessão que caiu no meio, e o `/develop` o aceitou sem mudanças.
Li cada arquivo dele contra as §7 e §10.1 do plano. Nada é bloqueante. Encontrei um erro de regra na rampa
(abaixo, 🟡) e corrigi.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (workspace do Conductor). Não é protegida, mas o regex a recusa: `BRANCH INVALIDA`. |
| Proposta | `engine/feat/rules-engine-progression-xp`. Regex: `branch OK`. Não existe em `git branch -a`. |
| Base | `engine/feat/rules-engine-planner` (a sub-branch da subtarefa 2, que sai de `feat/rules-engine`). Esta sub-branch empilha sobre ela; a PR vai para `feat/rules-engine` depois do merge da planner. |
| Criada nesta rodada? | Não. O orquestrador proibiu criar ou trocar de branch: a F2 ainda vai entrar no mesmo working tree. |

`project` = `engine`: o motor é a camada principal; `data` e `i18n` existem para ele.

Comandos para o usuário, na hora dos commits (o primeiro bloco é o mesmo da revisão da planner):

```bash
git branch -f feat/rules-engine origin/main
git switch -c engine/feat/rules-engine-planner feat/rules-engine
# commits 1 a 9 da planner (abaixo)
git switch -c engine/feat/rules-engine-progression-xp
# commits 10 a 19 desta subtarefa
```

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/engine/progression/review.ts:130` | `rampSteps` crescia a cada revisão que avança, mesmo depois de a meta chegar ao alvo. `goalAt` limita a fração em 1 (passos de dose) ou a distância do horário (sono), então o número extra não aparece na meta, mas atrasa o recuo. Exemplo: flexões no nível 2 chegam a 30 com 8 passos; mais 4 semanas a 100% levam `rampSteps` a 12; uma semana abaixo de 50% baixa para 11 e a meta continua 30. A R105 diz "volta um passo". O mesmo vale para acordar e deitar. O pseudocódigo da §10.1.4 do plano tem o mesmo buraco. | Corrigido: `rampLength` (`src/engine/progression/ramp.ts:66`) devolve o número de passos que a meta tem (W − 1 para passos e quantidade, `ceil(distância / 15)` para horários, 0 para sim/não e para meta que não anda), e o avanço para nele. Exportado em `progression/index.ts:7`. O teste fica com o `/test` (ver "Lacunas"). |

### 🟢 Sugestão / nit

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/data/repositories/ReviewRepository.ts:92` | `getLastReviewedWeek` usa `MAX(week_number)` de `weekly_reviews`. Uma revisão sem nenhuma quest ativa grava a semana seguinte, mas nenhuma linha em `weekly_reviews`; a F4 ofereceria a mesma revisão de novo, e o segundo `save` falharia na `UNIQUE` de `plan_weeks` com `DB_WRITE_FAILED`. Só acontece se todas as quests saírem do programa, água e redes incluídas. | Sem correção. Ponto da F4 (decisão 3). |
| `src/engine/xp/xp.ts:33` | `completionXp` corta o XP pela metade sempre que `minimal` é `true`. No dia difícil, `questsForDay` pede a meta cheia de quest sem versão mínima (`minimalVersion` nulo), e `DayQuest` não diz se a versão mínima foi pedida. Se a F3 marcar `minimal` só por ser dia difícil, a pessoa ganha 12 XP por fazer a quest inteira. | Sem correção. Ponto da F3 (decisão 4). |
| `src/data/repositories/CompletionRepository.ts:82` | Concluir ou desfazer recalcula só o bônus do próprio dia. Marcar um dia passado não refaz o dia completo nem o marco de streak dos dias seguintes. | Sem correção. Só importa se a F3 deixar editar dia passado (decisão 5). |
| `src/engine/progression/review.ts:320` | A sugestão de quest nova e as alternativas de troca saem do mesmo ranking. Se a pessoa aceita a sugestão e troca para a mesma quest na mesma revisão, `claim` lança `INVALID_PROGRESS_INPUT`. | Sem correção. Ponto da F4: a tela não oferece a mesma quest nos dois lugares. |
| `src/engine/progression/review.ts:251` | O resultado é `advance` mesmo quando nada anda (semanas 1 a 3 da quest, ou limite do sono). Para o sono existe `sleepLimited`; para a trava da semana 4, não há campo. O histórico em `weekly_reviews.outcome` grava `advance`. | Sem correção: a R103 define o resultado pela faixa. A F4 decide o texto com `questWeek`. |
| `src/engine/progression/review.ts:240-243` | A graduação não olha a semana da quest: com nota 8 nas semanas 1 e 2 e 80% nas duas, a quest gradua na semana 2, ainda na versão mínima. A R101 não põe trava. | Sem correção. Vai para "Decisões em aberto" (decisão 1). |
| `src/engine/xp/streaks.ts:50`, `src/engine/progression/rescue.ts:39` | Streak por quest e resgate contam só os dias sugeridos da quest flexível; a revisão (R100) aceita qualquer dia da semana. Feita na terça em vez da segunda sugerida, a quest flexível conta como falta no streak. A R116 diz isso para o resgate; a R127 não diz nada. | Sem correção (decisão 2). |
| `src/engine/progression/review.ts:195` | `reviewWeek` usa `input.week.weekNumber` para tudo. Se a revisão de uma semana for pulada, `weekInForce` devolve a semana anterior com o número dela; a F4 precisa montar o `WeekPlan` com o número e o início da semana revisada. | Sem correção. Ponto de extensão da F4. |
| `src/engine/xp/streaks.ts:23` | `overallStreak` percorre até 66 dias e, em cada um, varre as conclusões com `isDoneOn`; `dayBonusXp` chama isso a cada toque. Na escala de um usuário (no máximo uns 400 registros) o custo não aparece. | Sem correção. |
| `src/engine/progression/ramp.ts:26`, `review.ts:83-93`, `review.ts:190` | `modulo` repete a conta de `weeks.ts:50` e `planner/goals.ts:38`; `validateReviewInput` repete validações de `validateProgramState`; `.slice(0, slots)[0]` equivale a `[0]` depois do retorno antecipado. | Sem correção (mudança mínima). |

Pontos do `/code-review` descartados depois de ler o código: nenhum. Os dez que ele levantou estão nas duas
tabelas acima (o da rampa é o 🟡).

### ✅ OK

- Pureza do motor: `rg 'Date\.now|Math\.random|new Date\(|console\.' src/engine` (fora de `__tests__`) só acha
  `new Date(Date.UTC(...))` em `calendar.ts:15`, sobre a string recebida. Os imports de `progression/` e `xp/`
  são todos relativos a `src/engine`. Não há ciclo de import: `progression/review.ts` usa `xp/xp.ts`, que usa
  `progression/day.ts`, que não volta para `review`.
- Origem: toda constante nova de `constants.ts` (de `MINIMAL_VERSION_WEEKS` ao fim) aparece na tabela da §10.1.6
  do plano; conferido nome a nome com `grep`. `MS_PER_DAY` em `calendar.ts:7` é unidade, não regra.
- Regras conferidas no papel contra o código: W2 (dias 0 e 3 ganham o 5; o recuo de 0, 3, 5 tira o 5; meta 12 no
  passo 1), R92 (20 flexões no passo 4), R94 (09:30 para 07:15 em 9 passos; 01:30 para 23:00 com distância de
  150 minutos), R118 (a 21ª conclusão tem `priorCompletions` 20 e ganha o bônus), R119 (12 e 5 XP), R124
  (10.000 XP é nível 15, porque 40 × 16² = 10.240), R127 (falta perdoada não soma e zera `runSinceMiss`).
- `wakeWindow` (`planner/goals.ts:43-53`) garante início ≥ alvo para o acordar, então a distância circular de
  `goalAt` nunca dá a volta no relógio para o lado errado.
- Determinismo: desempates explícitos em `addWeekDay` (o mais cedo), `removeWeekDay` (`>=`, sai o mais tarde) e
  na sugestão (ordem do catálogo). `reviewWeek` não lê relógio.
- Erros: `INVALID_PROGRESS_INPUT` com `details.field`, sempre `EngineError` (`validate.ts:7`).
- Dados: migration nova `0004`; `0001` a `0003` fora do diff desta subtarefa. SQL só em `src/data`, sempre com
  `?`. Escritas em mais de uma tabela em transação (`CompletionRepository.ts:62,93`, `ReviewRepository.ts:39`).
  O `ON CONFLICT DO NOTHING` cobre o toque repetido (D39). `paidMilestones(programId, excludingDate)`
  (desvio 1 do handoff) bate com o contrato de `DayBonusInput.paidMilestones` (`xp.ts:46`).
- `migrations.test.ts`: os quatro testes da `0003` passaram a aplicar `MIGRATIONS.slice(0, 3)` sem perder
  asserção.
- i18n: `errors.INVALID_PROGRESS_INPUT` em pt-BR e en com o texto da §8, e o código está em
  `ENGINE_ERROR_CODES` (`engineKeys.test.ts:11`).
- Comentários: os novos explicam o porquê (`ramp.ts:49,56,62-65`, `weeks.ts:59-62`, `XpRepository.ts:27-30`) e
  nenhum aponta para o fluxo de agents.
- Nenhum módulo nativo novo; `package.json` não mudou. `health`, `ui` e `app` não mudaram.

## Correções aplicadas

| Arquivo:linha | Mudança |
|---------------|---------|
| `src/engine/progression/ramp.ts:62-79` | `rampLength`: passos que a meta tem até o alvo. |
| `src/engine/progression/review.ts:48,130` | O avanço para em `rampLength`. |
| `src/engine/progression/index.ts:7` | Exporta `rampLength`. |
| `docs/PENDING.md` | P1 com o "quando" novo (o épico fecha sem as fixtures) e o pedido de anotar semana 2 e XP se a gravação mostrar; P3 corrigida (a `0003` já rodou no `expo-sqlite` do navegador, no `/test` da planner); P4 nova (abrir no Expo Go depois da `0004`). |

## Raio de impacto

- `EngineErrorCode` ganhou `INVALID_PROGRESS_INPUT`. Consumidores: `errors.ts` e `engineKeys.test.ts`.
  `src/features/app/toErrorCode.ts` ainda não reconhece `EngineError` (F2).
- `MIGRATIONS` ganhou a `0004`. Todo boot depois desta entrega roda a `0004` uma vez, por `openDatabase()`.
- `PlanWeekItem` virou alias de `WeekItem`, com `rampSteps`; `StoredProgram` e `StoredQuestState` ganharam
  campos. Consumidores: `ProgramRepository` e os testes de dados. Nada em `app/` ou `src/features` importa
  esses tipos.
- `types.ts` e `constants.ts` só ganharam símbolos. O planner continua sem import de `progression/` ou `xp/`;
  `src/engine/planner/` não aparece no diff desta subtarefa.
- `rampLength` muda a saída de `reviewWeek` só quando `rampSteps` já está no fim da rampa. Nenhuma tela chama
  `reviewWeek` ainda.

## 👁 Verificar no `/test`

- **Suíte inteira depois da correção da rampa.** Repro: `pnpm test`. Pela leitura, nenhum teste existente
  passa do fim da rampa (o maior é o W2 com `rampSteps` 6 de 8 e o acordar com 2 de 6), então nada deve mudar.
  Reconfirmar com atenção `progression.test.ts` (W2, "revisão com 100% na semana 1 já adianta o acordar", os
  testes do limite do sono e de recuo) e `xp.test.ts`. A conta é minha, não foi medida.
- **Contagens do handoff.** O handoff afirma 556 testes em 21 arquivos, 113 em `progression.test.ts` e 50 em
  `xp.test.ts`. Esta revisão não rodou a suíte.
- **Estado da planner sozinha.** Montei o tree da planner (HEAD + arquivos da planner + os snapshots
  `planner/`) em `/tmp/split-verify-planner`: Biome com 104 arquivos e nenhuma correção, `tsc --noEmit` limpo.
  A suíte desse tree não rodou. Repro: `bash .context/split-rules-engine/verify-planner.sh "$PWD"` e depois
  `cd /tmp/split-verify-planner && pnpm exec vitest run`; esperado: 354 testes em 15 arquivos, a contagem final do `test/report.md` da planner.
- **T2, boot limpo no `pnpm web`** (390 × 844, pt-BR): aba Hoje sem tela de erro de boot, `user_version` 4. A
  `0004` nunca rodou no `expo-sqlite` do navegador, e é a primeira migration com `ALTER TABLE ADD COLUMN` e
  índice único parcial.
- **T3, boot sobre o banco v3** (perfil de navegador da planner, ou banco semeado com `MIGRATIONS.slice(0, 3)`):
  sem `errors.DB_MIGRATION_FAILED`, idioma salvo mantido, `user_version` 4.
- **Cascade de `completions` para `xp_ledger` no navegador.** Depende de `PRAGMA foreign_keys = ON`
  (`openDatabase.ts:12`). Repro: gravar uma conclusão com XP pelo repositório, apagar a conclusão e contar as
  linhas de `xp_ledger`.
- 🔒 **`0004` no SQLite nativo do iPhone** (P4 em `docs/PENDING.md`).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Nenhum teste prova que o avanço para no fim da rampa e que o recuo, depois disso, mexe na meta. Sugestão em `progression.test.ts`, bloco da rampa: `reviewCase("push_ups", { weekNumber: 9, item: { goal: 30, frequency: 4, days: [0, 2, 4, 6], rampSteps: 8 }, doneOffsets: [0, 2, 4, 6] })` dá `rampSteps` 8 e meta 30; com `doneOffsets: []` dá `rampSteps` 7 e meta 27. Para o acordar (09:30 → 08:00, 6 passos): `rampSteps` 6 a 100% fica em 6; com recuo vai a 5 e meta 495. E `rampLength` direto: 8 para flexões no nível 2, 6 para esse acordar, 0 para `no_alcohol` e para o Diário. | Aberta, para o `/test`. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo (D48, P1). |
| Revisão sem quest ativa (achado 🟢 do `ReviewRepository`). | Fora de escopo até a F4. |

## Decisões em aberto

1. **Graduação nas semanas 1 a 3 da quest.** Hoje a quest pode graduar na semana 2, ainda na versão mínima.
   Recomendo travar a graduação até a semana da quest ser ≥ `RAMP_START_QUEST_WEEK` (a mesma trava da rampa).
   Muda a R101, então fica como pergunta para o `PRODUCT-SPEC.md`, junto da Q36.
2. **Quest flexível no streak por quest.** Recomendo contar a quest flexível por semana no streak (feita até a
   frequência, em qualquer dia), como a R100, e manter o resgate nos dias sugeridos, como a R116 já diz. Hoje
   o código conta só os dias sugeridos nos dois.
3. **Revisão sem quest ativa.** Recomendo que a F4 não mostre revisão para semana sem item e que
   `getLastReviewedWeek` passe a considerar também `plan_weeks`, se a F4 precisar.
4. **`minimal` no dia difícil.** Recomendo acrescentar a `DayQuest` um campo que diga que a versão mínima foi
   pedida por dia difícil, e a F3 só gravar `minimal` quando ele for verdadeiro.
5. **Editar dia passado na F3.** Se a Hoje só deixa marcar o dia de hoje, o achado do `CompletionRepository`
   não acontece. Recomendo manter assim; se a F3 quiser editar ontem, recalcular os dias seguintes.
6. **Commits intermediários com typecheck vermelho.** `errors.ts` entra no commit 10 e `engineKeys.test.ts` só no
   commit 16 (camada `i18n`); entre os dois, `pnpm typecheck` falha nesse teste. É a mesma trava que a planner
   aceitou (decisão 5 da revisão dela). Recomendo aceitar.

## Gates

Rodados nesta revisão, depois das correções:

- `pnpm check`: 130 arquivos verificados, nenhuma correção.
- `pnpm typecheck`: sem erro.

`pnpm test` não foi rodado aqui: é do `/test`.

## Pendências manuais

- P1 (transcrever as gravações do Life Reset): continua aberta, com o "quando" novo.
- P3 (abrir no Expo Go depois da planner): o texto dizia que a `0003` só tinha rodado no `node:sqlite`; o
  `test/report.md` da planner mostra `user_version` 3 no navegador. Corrigido.
- P4 (nova, opcional): abrir no Expo Go depois da `0004`. Uma abertura depois do merge do épico cobre os três
  itens de Expo Go.
- Conferido no `docs/PENDING.md` em 2026-11-09: Xcode 26.2 (`xcodebuild -version`), o item continua aberto;
  `which -a pnpm` no shell dos agents dá `/opt/homebrew/bin/pnpm` antes de `~/.local/bin/pnpm`; as skills
  `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills`.

## O que a próxima `/spec --sync` deve marcar em `specs/rules-engine.md`

Esta revisão não editou a spec. Depois do `/test` desta subtarefa:

- `[x]` "Planner da semana 1" (subtarefa 2, já testada).
- `[x]` "Progressão: rampa, revisão por faixa, versão mínima nas semanas 1–3, graduação, resgate, limite de
  sono".
- `[x]` "XP, níveis, bônus, streaks e projeção do Dia 66".
- `[x]` "Persistência mínima", com a nota de que a tabela é `programs` (plural, Q29 da planner).
- Continua `[ ]`: "Fixtures `life-reset-run-1/2`" (P1). Com ela aberta, o primeiro "sinal de pronto" também
  fica aberto, e o épico fecha com essa ressalva.

## Plano de commits

Todos em inglês, com `Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>` no fim da
mensagem. Os commits 1 a 9 são os da revisão da planner (`docs/features/rules-engine-planner/review/review.md`),
com uma mudança: os arquivos compartilhados entram pelo snapshot da planner, não pelo working tree.

### Como separar os trechos das duas subtarefas

`git add -p` é interativo e não roda no Bash dos agents. No lugar dele, esta revisão salvou duas versões de cada
arquivo compartilhado em `.context/split-rules-engine/` (pasta do Conductor, ignorada pelo git via
`.git/info/exclude`):

- `planner/<arquivo>.snap`: o arquivo como a planner o deixou, sem os trechos desta subtarefa. Montado a partir
  da lista de trechos do handoff e conferido num tree só com a planner (Biome 104 arquivos, `tsc` limpo).
- `progression-xp/<arquivo>.snap`: o arquivo como está agora, depois desta revisão.
- `SHARED.txt`: a lista dos 16 arquivos compartilhados.
- `stage-snapshot.sh <planner|progression-xp> <arquivo>...`: grava o snapshot no índice (`git hash-object -w` +
  `git update-index --cacheinfo`) sem mexer no working tree.
- `save-snapshot.sh <conjunto> <arquivo>...`: regrava um snapshot a partir do working tree.

Três escolhas na separação:

- `src/data/migrations/index.ts`: o Biome deixou o array numa linha só, misturando as duas subtarefas. O
  snapshot da planner tem o array com `migration0003` e sem o import da `0004`; não há trecho a separar à mão.
- `src/data/__tests__/migrations.test.ts`: o `MIGRATIONS.slice(0, 3)` dos testes da `0003` fica no commit da
  planner. Com três migrations, `slice(0, 3)` é a lista inteira, então o teste é o mesmo, e separar essas linhas
  não valeria o risco.
- `docs/ARCHITECTURE.md`: esta subtarefa reescreveu as linhas de `programs` e `plan_weeks` por cima da versão
  da planner, e o texto exato da planner não existe mais. O snapshot da planner é uma reconstrução: `program`
  vira `programs` ("Início, Dia 66, nível de dose; um por questionário confirmado ou ciclo novo") e
  `plan_weeks` ganha "(JSON)", como dizem o handoff e a §10.7 do plano da planner.

Se o `/test` desta subtarefa ou a F2 mexerem num arquivo compartilhado antes dos commits: o que o `/test` mudar
entra no snapshot `progression-xp` (`save-snapshot.sh progression-xp <arquivo>`) antes de a F2 começar a editar;
o que a F2 mudar fica no working tree e entra nos commits dela.

### Execução (o orquestrador, um bloco por vez, com o "sim" do usuário)

```bash
S=.context/split-rules-engine
git diff --cached --stat                       # precisa sair vazio
# commit da planner com arquivo compartilhado, ex. commit 1:
bash $S/stage-snapshot.sh planner src/engine/types.ts src/engine/constants.ts src/engine/calendar.ts src/engine/__tests__/calendar.test.ts
git commit -m "..."
# commit desta subtarefa: arquivo compartilhado pelo snapshot, arquivo só desta subtarefa por git add
bash $S/stage-snapshot.sh progression-xp src/engine/types.ts ...
git add src/engine/progression src/engine/xp ...
git show --stat --oneline HEAD                 # conferir contra a lista do plano
```

Ao fim, `git status --short` só pode mostrar o que entrou depois (F2) e a pasta `.context/`. `git diff HEAD --
$(cat $S/SHARED.txt)` vazio confirma que os snapshots `progression-xp` batem com o working tree, se a F2 ainda
não tiver mexido neles.

### Commits 1 a 9 (planner)

| # | Mensagem | Snapshot `planner` | `git add` |
|---|----------|--------------------|-----------|
| 1 | `feat(engine): add plan types, planner constants and calendar helpers` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/calendar.ts`, `src/engine/__tests__/calendar.test.ts` | |
| 2 | `feat(engine): build the week 1 plan with dose level, selection, anchors and schedule` | `src/engine/errors.ts`, `src/engine/__tests__/fixtures/builders.ts` | `src/engine/planner/` (9 arquivos), `src/engine/__tests__/planner.test.ts` |
| 3 | `feat(data): add programs, quests_state and plan_weeks tables in migration 0003` | `src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts` | `src/data/migrations/0003_program_plan.ts` |
| 4 | `feat(data): add program repository and mapper` | `src/data/mappers/programMapper.ts`, `src/data/repositories/ProgramRepository.ts`, `src/data/__tests__/ProgramRepository.test.ts` | |
| 5 | `feat(i18n): add plan input error message` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` | |
| 6 | `docs(docs): rename the program table to programs in architecture` | `docs/ARCHITECTURE.md` | |
| 7 | `docs(docs): add manual pending items from the week 1 planner` | `docs/PENDING.md` | |
| 8 | `docs(specs): audit backlog after the rules engine profile and catalog merge` | | `specs/BACKLOG.md`, `specs/insight-profile.md`, `specs/onboarding-questionnaire.md`, `specs/reminders.md`, `specs/rules-engine.md`, `specs/today-screen.md`, `specs/weekly-review.md` |
| 9 | `docs(features): rules-engine-planner` | | `docs/features/rules-engine-planner/` (STATE, plan, handoff, review, `test/criterios-aceite.md`, `test/report.md`; os `.png` de `test/e2e/` são ignorados) |

### Commits 10 a 19 (esta subtarefa, na sub-branch nova)

| # | Mensagem | Snapshot `progression-xp` | `git add` |
|---|----------|---------------------------|-----------|
| 10 | `feat(engine): add progression and XP types, constants and day count` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/errors.ts`, `src/engine/calendar.ts`, `src/engine/__tests__/calendar.test.ts` | |
| 11 | `feat(engine): add weekly progression, XP, levels and streaks to the rules engine` | `src/engine/__tests__/fixtures/builders.ts` | `src/engine/progression/` (8 arquivos), `src/engine/xp/` (5 arquivos), `src/engine/__tests__/progression.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 12 | `feat(data): add progress tables and quest status columns in migration 0004` | `src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts` | `src/data/migrations/0004_progress.ts` |
| 13 | `feat(data): read program weeks and streak contract from the program repository` | `src/data/mappers/programMapper.ts`, `src/data/repositories/ProgramRepository.ts`, `src/data/__tests__/ProgramRepository.test.ts` | |
| 14 | `feat(data): add completion and XP ledger repositories` | | `src/data/mappers/progressMapper.ts`, `src/data/repositories/CompletionRepository.ts`, `src/data/repositories/XpRepository.ts`, `src/data/__tests__/CompletionRepository.test.ts`, `src/data/__tests__/XpRepository.test.ts`, `src/data/__tests__/programSeed.ts` |
| 15 | `feat(data): add check-in and weekly review repositories` | | `src/data/repositories/CheckinRepository.ts`, `src/data/repositories/ReviewRepository.ts`, `src/data/__tests__/CheckinRepository.test.ts`, `src/data/__tests__/ReviewRepository.test.ts` |
| 16 | `feat(i18n): add progress input error message` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` | |
| 17 | `docs(docs): describe progress tables in the architecture data model` | `docs/ARCHITECTURE.md` | |
| 18 | `docs(docs): add manual pending items from progression and XP` | `docs/PENDING.md` | |
| 19 | `docs(features): rules-engine-progression-xp` | | `docs/features/rules-engine-progression-xp/` (STATE, plan, handoff, review e o que o `/test` gravar em `test/`) |

Por que progressão e XP vão juntos no commit 11: `progression/review.ts` importa `xp/xp.ts` (XP da semana e da
graduação), e `xp/` importa `progression/day.ts`, `rescue.ts` e `validate.ts`. Separar em dois commits deixaria
um deles sem compilar. Os testes vão no mesmo commit.

Dependências: 11 usa 10; 12 não depende do motor; 13 usa 10 nos tipos; 14 e 15 usam 10 e 12 (os testes rodam a `0004`
e semeiam o banco com `programSeed.ts`); 15 usa `programQuestToParams` do 13 e `progressMapper` do 14; 16
fecha o typecheck que o 10 abre (decisão 6).

Varredura de dado sensível em `docs/features/rules-engine-progression-xp/`: nenhum token, senha ou dado de saúde
real. As horas de sono (6,5 h, 7 h), os horários (09:30, 07:15, 01:30) e os passos (8.000) são valores de teste.

Título de PR sugerido (`engine/feat/rules-engine-progression-xp` → `feat/rules-engine`):
`feat(engine): add weekly progression, XP and streaks to the rules engine`. Há remoto (`origin`, GitHub); o push
só com o "sim" do usuário, no fim.

Commits realizados: _(o orquestrador preenche)_
