# Revisão: rules-engine-planner

Subtarefa 2 de 3 do épico `rules-engine`. Revisão feita em rodada autônoma do `/cycle`, sem perguntas ao
usuário. Base do diff: `HEAD` = `origin/main` = `9dc814c`. Tudo está no working tree, sem commit, e o índice
está vazio (`git diff --cached --stat` sem saída). O working tree também carrega a auditoria do backlog em
`specs/`, que não é desta subtarefa mas entra no plano de commits.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (workspace do Conductor). Não é protegida, mas o regex a recusa: `BRANCH INVALIDA`. |
| Proposta do épico | `feat/rules-engine`. Regex: `branch OK`. Já existe localmente em `9bfe226`, sem commit próprio e ancestral de `origin/main`. |
| Proposta da subtarefa | `engine/feat/rules-engine-planner`, a partir de `feat/rules-engine` atualizada. Regex: `branch OK`. Não existe em `git branch -a`. |
| Criada nesta rodada? | Não. O orquestrador proibiu criar ou trocar de branch nesta rodada: a subtarefa 3 e a F2 ainda vão entrar no mesmo working tree. |

`project` = `engine`: o planner é a camada principal; `data` e `i18n` existem para ele.

A subtarefa 1 foi para `main` direto pela PR #1 (`9dc814c`), sem passar por `feat/rules-engine`, que ficou
parada em `9bfe226`. Antes dos commits, o usuário roda (o fast-forward é seguro porque
`git log origin/main..feat/rules-engine` sai vazio):

```bash
git branch -f feat/rules-engine origin/main
git switch -c engine/feat/rules-engine-planner feat/rules-engine
git rev-parse --abbrev-ref HEAD   # engine/feat/rules-engine-planner
```

`HEAD` e `feat/rules-engine` ficam no mesmo commit, então o working tree vai junto sem conflito. O `main`
local está em `9bfe226`, atrás de `origin/main`, e está em uso no checkout `/Users/guilhermebittelbrunn/habit-rpg`;
esta revisão não mexeu nele.

## Achados

Nada bloqueante.

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/engine/planner/select.ts:74-80` e `:85-90` | O passo 5 põe `environment` quando entra alguma quest de vício, mas o corte do passo 6 pode tirar todas as quests de vício e deixar o `environment`. Exemplo, conferido pela pontuação: foco Drive, todos os pilares em 60, sem áreas, V1 = junk food, nível 2, S9 = 45. `balanced_meal` vale 0,12 (Fuel fora do foco, STR e CON já cobertos pela água) e `environment` vale 0,62; o limite de 5 quests corta a refeição, e o plano sai com "Ajustar o ambiente" sem nenhuma quest de vício. A Q24 propõe para o `PRODUCT-SPEC.md` "Ajustar o ambiente entra quando o plano tem quest de vício", e a política do `/cycle` manda ficar com menos quests na dúvida. | Corrigido: `dropEnvironmentWithoutVice` tira o `environment` dentro do laço do corte, logo depois de sair a última quest de vício, e o laço segue medindo os limites com ele fora. Nenhum teste existente cobre o caso; o teste fica com o `/test` (ver "Lacunas"). Registrado também em "Decisões em aberto". |

### 🟢 Sugestão / nit

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/engine/planner/anchors.ts:34-35` | A âncora escolhida na revisão (`chosen`) só ocupa a vaga quando chega a vez dela na ordem do plano. Quests automáticas que vêm antes não a enxergam, então uma âncora pode ficar com 3 quests: água e acordar em `wake_up` e, depois, uma quest que a pessoa mudou para `wake_up`. A R76 diz "vence a regra e ocupa vaga", e o código cumpre isso ao pé da letra. | Sem correção. Vai para "Decisões em aberto" como ponto da F2. |
| `src/engine/planner/index.ts:46` | `spreadShift` conta a posição da quest entre as não diárias. Remover uma quest na revisão muda os dias de todas as não diárias que vêm depois dela. O teste "trocar uma quest mantém as outras com os mesmos dias" cobre só a troca no mesmo lugar. A semana ainda não começou quando isso acontece. | Sem correção. Fica como ponto da F2. |
| `src/engine/planner/goals.ts:99-100`, `src/engine/planner/schedule.ts:27` | Os ramos da base e da abstinência em `weekFrequency` não limitam a frequência aos dias disponíveis. Com frequência maior que os dias, `spreadDays` devolve menos dias do que `frequency` diz. Nenhuma quest do catálogo chega lá hoje: base e abstinência não têm `scheduleRule` e têm 7 dias disponíveis. | Sem correção (mudança mínima). Vira cuidado para a `/new-quest` se uma base ou abstinência ganhar `weekdays_only`. |
| `src/engine/planner/select.ts:83-84` | O corte recalcula `planGoal` e `questMinutes` de toda a seleção a cada volta. São no máximo uns 10 itens. | Sem correção. |
| `src/engine/planner/index.ts:64` | `buildPlan` valida a entrada e calcula o nível de dose duas vezes (em `selectQuests` e em `composePlan`). A função é pura, então o resultado é o mesmo. | Sem correção. |
| `src/engine/calendar.ts:30` | `addDays` repete a conta de `src/health/MockHealthProvider.ts:47-51`. Unificar mexeria no mock, fora do escopo. | Sem correção. |
| `src/data/mappers/programMapper.ts:105,117` | `JSON.parse` sem tratamento, como em `answersMapper.ts:25` e `profileMapper.ts:105`. Linha corrompida dá `SyntaxError`, não `DataError`. | Sem correção: é o padrão do repositório desde a subtarefa 1. |
| `specs/rules-engine.md:41,92` | A spec cita a tabela `program` no singular; o código usa `programs` (D22, Q29). As fixtures `life-reset-run-1/2` do corte mínimo não entraram (D17). | Divergência registrada. A spec é do usuário; o `/spec --sync` ajusta. |

Pontos do `/code-review` descartados depois de ler o código: o alvo de acordar ignorar o começo da faixa de
S3 é a R59 ("quem já acorda no alvo ou antes fica no próprio horário"); a abstinência ficar em 3× sem o
ajuste da dose é a Q15 adotada.

### ✅ OK

- Pureza do motor: `rg 'Date\.now|Math\.random|new Date\(|console\.' src/engine` (fora de `__tests__`) só
  acha `new Date(Date.UTC(...))` em `src/engine/calendar.ts:14`, sobre a string recebida. Os imports de
  `src/engine/planner` e `calendar.ts` são todos relativos a `src/engine`.
- Origem: cada constante nova de `src/engine/constants.ts` aparece na tabela de origem da §10.1.6 do plano. As
  duas que o `/develop` acrescentou (`GOAL_DECIMAL_FACTOR`, `STEPS_QUEST`) estão no handoff, desvio 6, e
  substituem um número e um id soltos.
- Determinismo: desempates explícitos na escolha (ordem do catálogo, `>` estrito em `select.ts:51`), no corte
  (`<=` em `select.ts:106`, sai a última), nas âncoras (`<` em `anchors.ts:12`, ganha a mais cedo) e nas
  alternativas (`alternatives.ts:37`). `spreadDays` ordena com comparador (`schedule.ts:31`), como a §10.1.5
  pedia. Vícios seguem a ordem do array (`select.ts:70`).
- R51 conferida no papel: a média é `(3(a + b + 1) + (c − 1)) / 9`, e o dobro dela nunca é ímpar, então o
  `Math.round` nunca cai em x,5.
- W1 conferido no papel: dose 2, leitura com 0,865, `focus_block` cortado por 35 > 30 minutos, leitura no café
  da manhã e nos dias 0, 1, 2, 4 e 5. Bate com `planner.test.ts:825-851`.
- Erros: `INVALID_PLAN_INPUT` com `details.field`, sempre `EngineError` (`context.ts:28-75`, `goals.ts:44,77`).
  `calendar.ts` lança `RangeError` só por erro de programação, depois de o planner validar a data (desvio 7).
- Dados: migration nova `0003`; `0001` e `0002` não aparecem no diff. SQL só em `src/data`, sempre com `?`.
  `ProgramRepository.create` grava as três tabelas numa transação (`ProgramRepository.ts:45`). Mappers fazem
  ISO e JSON. A `0003` só cria tabelas, sem dado a transformar.
- i18n: `errors.INVALID_PLAN_INPUT` em pt-BR e en com a mesma frase da §8, e o código entrou em
  `ENGINE_ERROR_CODES` (`engineKeys.test.ts:8-11`).
- Comentários: os que existem explicam o porquê (`calendar.ts:8`, `goals.ts:25,41-42,87`, `anchors.ts:33`) e
  nenhum aponta para o fluxo de agents. "review" em `types.ts:243,245` e `index.ts:31` é a tela de revisão do
  produto.
- Nenhum módulo nativo novo; `package.json` não mudou. `health`, `ui` e `app` não mudaram.
- Teste existente ajustado sem afrouxar: "aplica a 0002 sobre um banco que já estava na versão 1" passou a
  rodar `MIGRATIONS.slice(0, 2)`, e as asserções continuam as mesmas (`migrations.test.ts:125`).

## Correções aplicadas

| Arquivo:linha | Mudança |
|---------------|---------|
| `src/engine/planner/select.ts:89,94-99` | O corte tira o `environment` quando sai a última quest de vício (`dropEnvironmentWithoutVice`). |
| `docs/PENDING.md` | P1 com o "quando" novo (antes de fechar o épico), passos, efeito de não fazer e como conferir; P3 nova (abrir no Expo Go depois do planner); item do pnpm com a medição de hoje. |

## Raio de impacto

- `EngineErrorCode` ganhou `INVALID_PLAN_INPUT`. Consumidores: `src/engine/errors.ts` e
  `src/i18n/__tests__/engineKeys.test.ts`. `src/features/app/toErrorCode.ts` ainda não reconhece
  `EngineError` (fica para a F2).
- `MIGRATIONS` ganhou a `0003`. Consumidor: `runMigrations` (`src/data/db.ts:13`), chamado no boot por
  `openDatabase()`. Todo boot depois desta entrega roda a `0003` uma vez.
- `types.ts` e `constants.ts` só ganharam símbolos; nenhum tipo existente mudou.
- `src/engine/planner`, `calendar.ts` e `ProgramRepository` não têm consumidor fora dos testes. Nada em `app/`
  ou `src/features` mudou.
- `src/engine/__tests__/fixtures/builders.ts` ganhou `profileBuilder` e `plannerInputBuilder`; os builders
  existentes não mudaram.

## 👁 Verificar no `/test`

- **Suíte inteira depois da correção em `select.ts`.** Repro: `pnpm test`. Os testes que passam pelo corte
  com vícios e precisam continuar verdes: "o nível 1 corta o plano para 4 quests", "o nível 4 corta o plano
  para 7 quests" (`planner.test.ts:136,141`), "todo plano tem água e limite de redes (mantido do original):
  vícios e sono" (`:232`), "composePlan da seleção do próprio planner dá o mesmo plano do buildPlan" (`:746`) e
  o plano de referência do `ProgramRepository.test.ts:38`. Pela conta no papel nenhum deles muda, porque o
  empate corta o `environment` antes das quests de vício. A conta é minha, não foi medida.
- **Contagem do handoff.** O handoff afirma 352 testes em 15 arquivos e 123 em `planner.test.ts`. Esta
  revisão não rodou a suíte. Repro: `pnpm test` e conferir os números.
- **Mutações do handoff.** O handoff diz que trocar `<=` por `<` em `select.ts:106` derruba "no empate corta a
  que entrou por último" e que voltar o `isUsageLimit` derruba "o Diário custa 5 minutos...". Pela leitura,
  os dois testes dependem dessas linhas. Remedir é opcional.
- **Rollback da transação.** "quest repetida no plano falha na UNIQUE e desfaz o programa inteiro"
  (`ProgramRepository.test.ts:185`) depende do `transaction` do adapter em memória. Repro: rodar o arquivo.
- **T2, boot limpo no `pnpm web`.** Repro: contexto novo do navegador, 390 × 844, pt-BR. Esperado: aba Hoje sem
  tela de erro de boot, banco em `user_version` 3. A `0003` nunca rodou no `expo-sqlite` do navegador.
- **T3, boot sobre o banco da versão 2.** Repro: perfil de navegador que já abriu `9dc814c`, trocar para esta
  entrega e recarregar. Esperado: sem `errors.DB_MIGRATION_FAILED`, idioma salvo mantido.
- 🔒 **`0003` no SQLite nativo do iPhone** (P3 em `docs/PENDING.md`).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Nenhum teste prova que o `environment` sai junto com a última quest de vício no corte. Teste sugerido em `planner.test.ts`, bloco "seleção (passos 1 a 6)": `selectQuests(input({ vices: ["junk_food"], dailyMinutes: 45 }))` deve dar `["water", "social_media", "reading", "focus_block"]` (antes da correção dava o mesmo com `environment` no fim). | Aberta, para o `/test`. |
| Âncora escolhida na revisão com quests automáticas antes dela passando de 2 na mesma âncora. | Fora de escopo até a F2 decidir a regra. |
| Remover uma quest na revisão e conferir os dias das quests seguintes. | Fora de escopo até a F2 decidir a regra. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo (D17, P1). |

## Decisões em aberto

1. **`environment` sai com a última quest de vício (correção desta revisão).** A alternativa é manter o
   `environment` mesmo sem quest de vício, já que a pessoa marcou o vício e ajustar o ambiente custa 1 dia
   na semana 1. Recomendo manter a correção: bate com o texto da Q24 e deixa o plano menor.
2. **Âncora escolhida na revisão reserva vaga antes das automáticas?** Hoje não (`anchors.ts:34-35`).
   Recomendo que a F2 decida quando desenhar a tela de revisão; se quiser reservar, `createAnchorPicker`
   pré-carrega as âncoras escolhidas antes de distribuir as outras.
3. **Remover uma quest muda os dias das que vêm depois** (`index.ts:46`). Recomendo aceitar na F2, porque a
   semana ainda não começou, ou trocar o deslocamento pela posição no catálogo se a F2 quiser estabilidade.
4. **Base da sub-branch.** A subtarefa 1 foi direto para `main` pela PR #1. Recomendo seguir o padrão de
   épico: avançar `feat/rules-engine` até `origin/main` e abrir `engine/feat/rules-engine-planner` a partir
   dela, com PR para `feat/rules-engine`. Se o usuário preferir repetir o caminho da subtarefa 1, a
   sub-branch sai de `origin/main` e a PR vai para `main`.
5. **Commits intermediários com typecheck vermelho.** `errors.ts` precisa ir no commit do planner (que lança
   `INVALID_PLAN_INPUT`), e `engineKeys.test.ts` declara `Record<EngineErrorCode, true>`, que é da camada
   `i18n`. Entre o commit 2 e o commit 5 do plano, o `pnpm typecheck` falha nesse teste. O plano da feature
   quis essa trava (§4). Recomendo aceitar: a branch só vai para o épico inteira.

## Gates

Rodados nesta revisão, antes e depois da correção em `select.ts`:

- `pnpm check`: 104 arquivos verificados, nenhuma correção.
- `pnpm typecheck`: sem erro.

`pnpm test` não foi rodado aqui: é do `/test`.

## Pendências manuais

- P1 (transcrever as gravações do Life Reset): o "quando" passou para "antes de fechar o épico", com passos,
  efeito de não fazer e como conferir.
- P3 (abrir o app no Expo Go depois do planner): nova, opcional.
- Conferido no `docs/PENDING.md` em 2026-11-09: Xcode 26.2 (o item continua aberto); `brainstorming`,
  `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` e existem em
  `~/next-boilerplate/.claude/skills`; o pnpm x86_64 continua em `~/.local/bin/pnpm`, mas no shell dos agents
  o `/opt/homebrew/bin` vem antes no `PATH` (o item agora pede para conferir com `which -a pnpm`).

## Plano de commits

Todos em inglês, com `Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>` no fim da
mensagem. Antes do commit 1, `git diff --cached --stat` precisa sair vazio (saiu vazio nesta revisão). O plano
vale para o working tree de agora; se a subtarefa 3 ou a F2 mexerem nos mesmos arquivos antes dos commits
(`constants.ts`, `types.ts`, `migrations/index.ts`, `pt-BR.ts`, `en.ts`, `PENDING.md`), o orquestrador separa
os trechos com `git add -p`.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `feat(engine): add plan types, planner constants and calendar helpers` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/calendar.ts`, `src/engine/__tests__/calendar.test.ts` |
| 2 | `feat(engine): build the week 1 plan with dose level, selection, anchors and schedule` | `src/engine/errors.ts`, `src/engine/planner/alternatives.ts`, `src/engine/planner/anchors.ts`, `src/engine/planner/context.ts`, `src/engine/planner/dose.ts`, `src/engine/planner/goals.ts`, `src/engine/planner/index.ts`, `src/engine/planner/schedule.ts`, `src/engine/planner/score.ts`, `src/engine/planner/select.ts`, `src/engine/__tests__/fixtures/builders.ts`, `src/engine/__tests__/planner.test.ts` |
| 3 | `feat(data): add programs, quests_state and plan_weeks tables in migration 0003` | `src/data/migrations/0003_program_plan.ts`, `src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts` |
| 4 | `feat(data): add program repository and mapper` | `src/data/mappers/programMapper.ts`, `src/data/repositories/ProgramRepository.ts`, `src/data/__tests__/ProgramRepository.test.ts` |
| 5 | `feat(i18n): add plan input error message` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 6 | `docs(docs): rename the program table to programs in architecture` | `docs/ARCHITECTURE.md` |
| 7 | `docs(docs): add manual pending items from the week 1 planner` | `docs/PENDING.md` |
| 8 | `docs(specs): audit backlog after the rules engine profile and catalog merge` | `specs/BACKLOG.md`, `specs/insight-profile.md`, `specs/onboarding-questionnaire.md`, `specs/reminders.md`, `specs/rules-engine.md`, `specs/today-screen.md`, `specs/weekly-review.md` |
| 9 | `docs(features): rules-engine-planner` | `docs/features/rules-engine-planner/STATE.md`, `docs/features/rules-engine-planner/analyze/plan.md`, `docs/features/rules-engine-planner/develop/handoff.md`, `docs/features/rules-engine-planner/review/review.md` |

Dependências entre commits: 2 usa 1 (tipos, constantes e `calendar.ts`); 3 não depende do motor; 4 usa 1 nos
tipos e 2 no teste (`buildPlan`); 5 fecha o typecheck que o 2 abre (decisão 5).

Varredura de dado sensível em `docs/features/rules-engine-planner/`: nenhum token, senha ou dado de saúde real.
Os horários (07:30, 09:30, 06:15) e as médias de passos (4.000, 9.500) são valores de teste, fictícios.

Título de PR sugerido (sub-branch → `feat/rules-engine`): `feat(engine): add the week 1 planner to the rules engine`.
Há remoto (`origin`, GitHub); o push só com o "sim" do usuário, no fim.

Commits realizados: _(o orquestrador preenche)_
