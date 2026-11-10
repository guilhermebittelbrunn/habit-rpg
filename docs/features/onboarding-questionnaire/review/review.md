# Revisão: onboarding-questionnaire (F2)

Rodada autônoma do `/cycle`, sem o usuário na tela. Escopo: só o diff da F2. O working tree também guarda o
épico `rules-engine` (planner e progressão, já revisados e testados) e a auditoria de `specs/`, nada disso
commitado. Para isolar a F2, cada arquivo foi comparado com o checkpoint
`.context/checkpoints/02-rules-engine-progression-xp/` (foto do working tree antes da F2) ou, se não estava
nele, com `HEAD`. Resultado: 52 arquivos só da F2 e 14 arquivos do épico que a F2 alterou, a mesma lista do
handoff. `docs/PENDING.md`, `specs/` e `docs/features/rules-engine-*` estavam iguais ao checkpoint antes desta
revisão.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/onboarding-questionnaire`. A F2 toca seis camadas (engine, data, health, ui, app, i18n) e a regra manda omitir o `project` nesse caso. `app/feat/onboarding-questionnaire` também passa no regex, se preferir marcar a camada principal. |
| Base | `main` depois do merge do épico `feat/rules-engine`. Se o épico ainda não tiver entrado em `main` quando os commits forem feitos, a branch sai de `feat/rules-engine` e a PR fica empilhada sobre a dele. |
| Regex | `feat/onboarding-questionnaire`: OK. `app/feat/onboarding-questionnaire`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(app): add the onboarding questionnaire and week 1 plan review`. Há remoto
(`origin`, GitHub); o push só acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `docs/features/rules-engine-progression-xp/review/review.md`, commit 2 do épico: o plano faz
  `git add src/engine/planner/` (9 arquivos). Hoje a pasta tem 11, porque a F2 criou `edit.ts` e
  `obstacles.ts`, e os arquivos `context.ts`, `index.ts` e `select.ts` estão com as mudanças da F2 no working
  tree. Executado como está, o commit 2 levaria código da F2 para a planner. Ação: o plano de commits abaixo
  corrige o commit 2 (os três arquivos pelo checkpoint, os outros seis por `git add` explícito).
- `src/engine/planner/anchors.ts:35` (R76, do épico): com S11 = Acordar + Jantar e S10 = Manhã, água e limite
  de redes ocupam as 2 vagas de Acordar e "Acordar no horário" cai em Jantar. A frase sai "Depois do jantar,
  eu vou levantar às 08:00.". Mesmo na âncora certa a frase das quests de sono fica circular ("Depois de
  acordar, eu vou levantar às 08:00."). Decisão em aberto 1: mantida a R76, provisória.
- `docs/PENDING.md`: os três itens de Expo Go das migrations `0002` a `0004` mandam conferir que "a aba Hoje
  abre". Depois do merge da F2, o primeiro boot sem programa abre o questionário na A1. Ação: o item novo da
  F2 diz isso e diz que cobre os três.

### 🟢 Sugestão / nit

- `src/features/onboarding/OnboardingError.tsx:22` (defeito D1 do `/test`, rodada 1): "Revisar respostas"
  chamava `router.navigate("/questions")`. No `StackRouter` do expo-router 58.0.30, `NAVIGATE` sem `pop` só
  reaproveita a rota quando ela é a atual; fora disso empilha uma nova. A `/result` com o erro ficava na
  pilha e reaparecia no voltar do navegador. Corrigido para `router.dismissTo("/questions")` (ver
  "Correções aplicadas").
- `src/i18n/en.ts:338`: `healthRead.wakeTime` era "Usually wakes up", sem sujeito, ao lado de um horário.
  Corrigido para "Usual wake-up time".
- `src/features/onboarding/usePlanDraft.ts:90`: quando o plano sugerido falha com código fora de `INVALID_*`,
  o "Tentar de novo" chama `setSelection(null)` com a seleção já nula, e nada muda na tela. Na prática só
  um erro inesperado (`UNKNOWN`) chega aqui; os `INVALID_*` mostram "Revisar respostas". Não corrigido.
- `src/engine/questionnaire/navigation.ts:10`: id de pergunta desconhecido lança `INVALID_ANSWERS` com
  `reason: "unknown_option"`. O motivo não descreve o caso, mas só um erro de programação chega aqui.
- `app/(onboarding)/plan-review.tsx:108`: o "Cancelar" do painel de troca não fica desabilitado durante a
  gravação. Ele só fecha o painel, então não há efeito no banco.
- `app/(onboarding)/plan-review.tsx:136`: com o plano `[Sem álcool, Ajustar o ambiente]`, o aviso "O plano
  precisa de pelo menos uma quest." aparece embaixo de Sem álcool, num plano com 2 quests. A regra está certa
  (remover o vício leva o ambiente junto), mas o texto pode confundir.
- `src/engine/types.ts`, `src/engine/constants.ts`, `src/ui/tokens.ts`, `src/ui/index.ts` e
  `src/engine/planner/index.ts` têm as mudanças da F2 num trecho só por arquivo. Por isso o plano de commits
  junta edição da revisão e plano para obstáculos num commit do motor, e os três componentes de UI num
  commit.

### ✅ OK

- Motor puro: nenhum `Date.now()`, `new Date()` sem argumento, `Math.random()` nem import de fora de
  `src/engine` em `navigation.ts`, `selection.ts`, `edit.ts`, `obstacles.ts` e `calendar.ts`. O dia local
  sai de `toLocalDate(new Date())` na borda (`src/features/app/localDate.ts`).
- Origem: R132 a R151 citam a seção do `PRODUCT-SPEC.md`, a spec ou a regra do épico no plano (§7). As
  provisórias (R142 a R144, R146 a R148) têm pergunta em aberto (Q49 a Q54).
- Constantes nomeadas: `MIN_PLAN_QUESTS`, `DEFAULT_OBSTACLE_CUE`, `HEALTH_BASELINE_DAYS`, `SLEEP_MEDIAN_DAYS`;
  tokens novos de radar e escala em `tokens.ts`; o mock de saúde usa constantes locais (`ONE_DECIMAL`).
- Erros do motor: edição inválida lança `EngineError("INVALID_PLAN_INPUT", { field: "selection" })`; nenhum
  `throw new Error` no motor. `toErrorCode` agora devolve o `code` do `EngineError`, e o `tsc` confirma que
  todo `EngineErrorCode` tem chave em `errors.*`.
- Desvio 1 do handoff confirmado: `canRemoveQuest(selection, questId)` simula a remoção com
  `dropEnvironmentWithoutVice` (`edit.ts`), então `[Sem álcool, Ajustar o ambiente]` não esvazia.
- Desvio 2 confirmado por leitura: casar o ambiente pelo id em `select.ts:96` não muda o planner, porque
  `environment` está em `STEP_RESTRICTED_QUESTS` (`constants.ts:135`) e só entra pelo passo `environment`
  (`select.ts:77`). Uma quest trocada no lugar dele (R145) não é mais tirada junto com o último vício.
- `deriveSignals` poda as respostas ocultas antes de validar (`signals.ts:27`), então o rascunho sem poda que
  o hook passa não vaza B3 ou D2 de bloco desmarcado para o perfil nem para o obstáculo.
- Dados: SQL só em `src/data`; migration nova (`0005`), nenhuma antiga editada; parâmetros por `?`;
  `OnboardingRepository.complete` grava respostas, perfil, programa, semana 1 e apaga o rascunho numa
  transação, sem transação aninhada (`insertProgram` recebe o `tx`).
- `AnswersRepository.getLatest` filtra `is_draft = 0`; é o único leitor da tabela `answers`.
- Saúde: `avgSleepHours` nos 4 cenários do mock; falha de leitura vira "sem dados" (`healthInput.ts`) e não
  trava o fluxo; a variável `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` só é lida em `src/health/index.ts`.
- Telas: `app/` não importa `src/data` nem `src/health`; as telas só importam tipos do motor. Toque repetido
  travado por ref no Continuar das perguntas e no Confirmar. Todo `Pressable` novo tem `accessibilityRole`,
  `accessibilityLabel` traduzido e `minHeight`/`minWidth` de `MIN_TOUCH_SIZE`.
- Design system: nenhum hex nem tamanho de fonte solto nos arquivos da F2; componentes novos reexportados em
  `src/ui/index.ts`.
- i18n: nenhuma string de UI solta; árvores novas nos dois idiomas; `engineKeys.test.ts` ganhou checagens
  para `quests.<id>.action`, `ifThen.anchors.*` e `ifThen.obstacle.cues.*`.
- Comentários: os comentários novos explicam um porquê (workaround do `react-native-web`, Metro
  embutindo `EXPO_PUBLIC_*`, Dia 1 na confirmação) e nenhum aponta para o fluxo de agents.
- Módulo nativo: nenhum novo. O radar usa `react-native-svg`, que está na lista do `AGENTS.md`.
- Corte mínimo da spec: os 7 itens estão implementados (fluxo com ramificação e progresso, Health simulado,
  resultado, se–então com âncora editável, obstáculo, troca e remoção, confirmação). O sinal de pronto das
  fixtures continua aberto (P1).
- `/code-review` nativo não foi rodado: o diff do working tree mistura o épico e a F2. Os arquivos da F2
  foram lidos inteiros nesta revisão.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/onboarding/OnboardingError.tsx:22` | "Revisar respostas": `router.navigate("/questions")` → `router.dismissTo("/questions")`. Entra no commit 29. |
| `src/i18n/en.ts:338` | `healthRead.wakeTime`: "Usually wakes up" → "Usual wake-up time". |
| `docs/PENDING.md` | Item novo "Fazer o onboarding no Expo Go" (origem `onboarding-questionnaire`), que cobre os três itens das migrations `0002` a `0004` e diz que o primeiro boot passa a abrir a A1. |
| `docs/PENDING.md` | Item das skills de design: "quando" passou de "antes da F2" para "antes da próxima tela nova (F3)", com a nota de que a F2 seguiu sem elas. |
| `docs/PENDING.md` | Item da transcrição do Life Reset: o sinal de pronto da `onboarding-questionnaire` também depende dele. |

Fora o `OnboardingError.tsx`, nenhum arquivo de código do motor, dos dados ou das telas foi alterado nesta
revisão.

### Como a correção do D1 foi medida (sem navegador)

- `node_modules/expo-router/build/global-state/router.d.ts:55`: `dismissTo` "dismisses screens until the
  provided href is reached. If the href is not found, it will instead replace the current screen". O `tsc`
  aceita `router.dismissTo("/questions")`.
- `node_modules/expo-router/build/global-state/router.js:198`: `dismissTo` despacha um link com o evento
  `POP_TO`. Em `resolveNavigationDestination.js:143`, os navegadores abaixo do alvo recebem `NAVIGATE` com
  `pop: true`.
- `node_modules/expo-router/build/react-navigation/routers/StackRouter.js:273` e `:296`: com `pop`, o stack
  procura a última rota com aquele nome e corta a pilha nela. A pilha do onboarding
  `[questions, health, result]` vira `[questions]`. Sem `questions` na pilha (por exemplo, `/result` aberta
  pela URL depois de recarregar), a `questions` substitui a tela atual (`POP_TO`, `:382`).
- A `/questions` que volta é a instância que já estava montada: ela mostra as respostas da memória e o
  cursor onde estava (S11), sem reler o rascunho do banco. No uso normal a memória está igual ou à frente do
  banco, porque o rascunho é gravado a cada Continuar e Voltar. No repro do QA, que apaga S11 só no banco,
  a S11 pode aparecer ainda marcada; o Continuar grava de novo e segue.
- Não medido: como o histórico do navegador fica depois do corte da pilha no web, e o gesto de voltar no
  iPhone. A semântica do `StackRouter` é a mesma nas duas plataformas; a diferença possível está no
  histórico do navegador. Fica para o `/test` re-medir.

## Raio de impacto

| Símbolo | Consumidores | Efeito |
|---------|--------------|--------|
| `validateSelection` (`planner/context.ts:65`) | `composePlan` | Seleção vazia passa a lançar. `selectQuests` sempre põe a base, então nenhum chamador do épico recebe vazio. |
| `dropEnvironmentWithoutVice` (`planner/select.ts:96`) | corte do `selectQuests`; `edit.ts` | Equivalente no planner (ver ✅). Os 125 testes do `planner.test.ts` precisam continuar verdes. |
| `ProgramRepository.create` | testes do épico | Mesmo comportamento: o corpo foi para `insertProgram`, chamado dentro da transação. |
| `AnswersRepository.getLatest` | nenhum leitor no app ainda (F3 vai ler) | Ignora o rascunho. |
| `migrations/index.ts` | `openDatabase`, `migrations.test.ts` | Versão do schema passa a 5. Dois testes antigos rodam só até a versão que verificam (desvio 4); as asserções não mudaram. |
| `HealthBaseline.avgSleepHours` | mock, `src/state/onboarding.ts`, `healthInput.ts`, `HealthSummaryCard.tsx` | Campo novo obrigatório; o `tsc` cobre todos os literais. |
| `toErrorCode` | `useAppBootstrap`, `useLanguagePreference` e 5 hooks do onboarding | Os dois hooks antigos não recebem `EngineError`; nada muda neles. |
| `Screen` | `app/settings.tsx` (`scroll`), abas Hoje, Insight e Perfil | Sem `footer` nada muda, exceto o `ScrollView` com `flex: 1` (`Screen.tsx:33`), que só afeta `settings`. Conferir no `/test`. |
| `app/index.tsx` | primeiro boot | Sem programa, abre `/questions`; com programa, `/today`. Muda o "para conferir" dos itens de Expo Go no `PENDING.md` (corrigido). |
| `app/_layout.tsx` | layout raiz | Registra o grupo `(onboarding)` sem cabeçalho. |

## 👁 Verificar no `/test`

Nada abaixo foi medido nesta revisão. O handoff descreve um smoke local, que não conta como validação.

| Afirmação ou risco | Critério | Repro sugerido |
|--------------------|----------|----------------|
| Plano do perfil W1 do planner (água, limite de redes, leitura; foco Garra, tipo Desafiante) | T2 | Responder A2 Carreira, S2 Não, S9 30 min, S11 Acordar e Café; conferir as frases e, no banco, `programs`, `quests_state` e `plan_weeks`. |
| Sem dados de saúde, "levantar às 08:00" com S3 7 a 8 h | T8 | `CI=1 EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=noData pnpm web --clear`; S2 Acordar mais cedo, S3 7 a 8 h. |
| Duas janelas (30 e 14 dias) e formatos por idioma | T9 | Cenário `typical`; separador de milhar em pt-BR e en, 1 casa em treinos e sono, `HH:mm` no acordar. Em en o rótulo agora é "Usual wake-up time". |
| Quest de sono em âncora sem sentido e "Mudar o momento" passando de 2 por âncora | T10 | A2 Disciplina, S10 Manhã, S11 Acordar + Jantar, S2 Acordar mais cedo: anotar a frase de "Acordar no horário"; trocar a âncora para Acordar e conferir que a frase muda e que o plano grava `wake_up`. |
| Vício sobrevive ao corte da dose | T12, T13 | O perfil do handoff (dose 2, 5 quests) corta Sem álcool. Usar A2 Disciplina, D1 Álcool, D2 Tarde da noite, S6 "Quero alta performance", S8 "Máximo", S9 "60 min ou mais"; se o vício ainda sair, procurar outro perfil e registrar qual. |
| Toque duplo no Confirmar | T14 | Dois `click()` seguidos pelo DOM; no banco, 1 `programs`, 1 `answers` final, nenhum rascunho. |
| Telas pequenas | T16 | 375 × 667: A2 e S11 com Continuar à vista, radar e pilares sem corte, cards da revisão sem texto cortado. |
| Inglês | T17 | Fluxo inteiro em en, sem chave crua; frases se–então e de obstáculo com gramática certa. |
| Voltar do navegador | T18 | De `/health`, voltar mostra S11 com as respostas. |
| Erro de gravação no Confirmar mantém as edições e o segundo toque grava | (handoff) | `CREATE TRIGGER f2_fail_week BEFORE INSERT ON plan_weeks BEGIN SELECT RAISE(ABORT,'simulated'); END;`, tocar "Começar o programa", conferir a mensagem e o banco só com o rascunho; `DROP TRIGGER` e tocar de novo. |
| A revisão não pisca o plano sugerido ao confirmar (desvio 8) | T2, T15 | Trocar e remover, confirmar e observar a transição para `/today`. |
| D1 corrigido: "Revisar respostas" volta ao questionário sem deixar a `/result` com erro na pilha | D1 (re-medir) | Responder até S11 e chegar a `/health`; no console, tirar S11 do `payload` do rascunho (`answers` com `is_draft = 1`); "Continuar" leva a `/result` com "Algumas respostas estão faltando…"; tocar "Revisar respostas". Esperado: abre a `/questions` que já estava na pilha (a S11 pode aparecer marcada, vinda da memória). Continuar até `/result` sem erro e usar o voltar do navegador: não pode aparecer `/result` com erro; a sequência esperada é `/health` e depois `/questions`. Repetir abrindo `/result` pela URL depois de recarregar (sem `/questions` na pilha): "Revisar respostas" troca a tela por `/questions`. |
| `settings` continua rolando com o `ScrollView` em `flex: 1` | (regressão) | Abrir `/settings` em 375 × 667 e rolar até o fim. |

A suíte (`pnpm test`) precisa reconfirmar, além dos 653 testes do handoff: `planner.test.ts` (125, por causa
do `dropEnvironmentWithoutVice` por id), `migrations.test.ts` (21, com os dois testes limitados por
`slice`), `ProgramRepository.test.ts` (13, por causa do `insertProgram`), `parity.test.ts` e
`engineKeys.test.ts` (a chave en mudou de texto, não de estrutura).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R139 (janelas de 30 e 14 dias) não tem teste unitário: o uso das constantes está em `src/features/onboarding/healthInput.ts`. | Fora de escopo: `AGENTS.md` não prevê teste unitário em `src/features`. Coberto pelo T9. |
| `hasHealthData` e `toBaselineInput` (`healthInput.ts`) são funções puras sem teste. | Fora de escopo pelo mesmo motivo. O T8 e o T9 cobrem os dois lados. |
| Fixtures `life-reset-run-1/2`. | Aberta (P1, `docs/PENDING.md`). |
| Regras novas do motor (R132 a R138, R141 a R151) | Fechadas: cada uma tem `describe` ou `it` com o número da regra em `questionnaireFlow.test.ts`, `obstacles.test.ts`, `planEdit.test.ts` e `calendar.test.ts`. R140 em `MockHealthProvider.test.ts`. |

## Decisões em aberto

1. **Quest de sono presa a uma âncora sem sentido (decisão a do handoff).** A ordem de escolha das âncoras
   (quem entra primeiro no plano escolhe primeiro, R76) não tem origem no `PRODUCT-SPEC.md`: o § Montagem
   passo 7 só diz "de preferência a sua `ancoraPadrao`" e "no máximo 2 quests por âncora". Mudar a ordem
   alteraria a âncora de outras quests em planos do épico já testados, e esta revisão não roda a suíte.
   Adotado: manter a R76, como regra provisória; a pessoa corrige com "Mudar o momento", que aceita passar de
   2 por âncora (R148). Recomendação para o `PRODUCT-SPEC.md`, a decidir pelo usuário: "As quests de sono
   (Acordar no horário, Na cama no horário) escolhem âncora antes das outras." Isso resolve o Jantar, mas a
   frase continua circular ("Depois de acordar, eu vou levantar às 08:00."). Para resolver os dois, a
   alternativa é a frase das quests de sono não usar âncora ("Levantar às 08:00 todo dia"), o que muda o
   formato "Depois de [âncora], eu vou [ação]" do § Questionário.

   Medições do `/test` (rodada 1) com as âncoras do W1 (S11 Acordar + Café) e S2 "Acordar mais cedo": a
   frase sai "Depois do café da manhã, eu vou levantar às 08:00." nos cenários `noData` e `noSleep`. Trocar a
   água pela refeição com proteína e vegetais põe a refeição em Acordar. Os dois casos vêm da mesma R76. A
   R76 não muda nesta feature: é regra sem origem no `PRODUCT-SPEC.md`, fica provisória e vai como pergunta
   para o relatório.
2. **Vício cortado pela dose (decisão b do handoff).** É o corte do épico (§ Montagem passo 6), com origem
   e testes. A F2 não muda. Adotado: nada no código; o `/test` usa um perfil em que o vício sobrevive para o
   T12 e o T13 (tabela acima).
3. **Q49 a Q57** continuam como o plano deixou, com as propostas de texto para o `PRODUCT-SPEC.md`.

## Gates

| Gate | Resultado (medido de novo depois da correção do D1) |
|------|---------------------------------------------------------|
| `pnpm check` | 165 arquivos, nenhum problema. |
| `pnpm typecheck` | `tsc --noEmit` limpo. |
| `pnpm test` | Não rodado aqui (é do `/test`). O handoff mediu 25 arquivos e 653 testes verdes antes desta revisão. |

## O que a próxima `/spec --sync` deve marcar em `specs/onboarding-questionnaire.md`

- Os 7 itens do corte mínimo estão implementados; marcar depois do `/test`.
- "O que já existe" está desatualizado: as subtarefas 2 e 3 do épico existem.
- `area` deveria incluir `engine` e `data` (navegação, edição e obstáculo no motor; migration `0005` e
  `OnboardingRepository`).
- Impacto em `i18n`: as chaves ficaram em `questionnaire.*`, `healthRead.*`, `onboardingResult.*`,
  `ifThen.*`, `planReview.*` e `quests.<id>.action`, não em `review.*`.
- Pergunta em aberto do rascunho: resolvida pela tabela `answers` com `is_draft` (D55, migration `0005`).
- Sinal de pronto "Responder as duas sequências das gravações gera os planos esperados" continua aberto (P1).
  Os outros dois têm teste: "Trocar uma quest na revisão grava a troca" (`OnboardingRepository.test.ts`) e
  "Voltar uma pergunta não apaga as respostas" (`questionnaireFlow.test.ts`, R133).
- Levar ao `PRODUCT-SPEC.md` a decisão em aberto 1 e as propostas de Q49 a Q57.

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 20 a 33 vêm depois dos 19
do épico (`docs/features/rules-engine-progression-xp/review/review.md`), já na branch da F2.

### Correção no commit 2 do épico

A pasta `src/engine/planner/` tem agora arquivos da F2. O commit 2 fica assim:

```bash
bash .context/checkpoints/stage.sh 02-rules-engine-progression-xp \
  src/engine/planner/context.ts src/engine/planner/index.ts src/engine/planner/select.ts
bash .context/split-rules-engine/stage-snapshot.sh planner \
  src/engine/errors.ts src/engine/__tests__/fixtures/builders.ts
git add src/engine/planner/alternatives.ts src/engine/planner/anchors.ts src/engine/planner/dose.ts \
  src/engine/planner/goals.ts src/engine/planner/schedule.ts src/engine/planner/score.ts \
  src/engine/__tests__/planner.test.ts
```

`edit.ts` e `obstacles.ts` não entram. Os outros commits do épico continuam como estão: os arquivos
compartilhados vão pelos snapshots de `.context/split-rules-engine/`, e os snapshots `progression-xp` são
iguais ao checkpoint (conferido com `cmp` nos 16 arquivos do `SHARED.txt`). O commit 7 e o 18 gravam o
`docs/PENDING.md` dos snapshots; as linhas desta revisão ficam no working tree para o commit 31.

### Commits da F2

Antes do commit 20: `git diff --cached --stat` vazio e `git diff HEAD --stat` só com arquivos da F2. Os
arquivos que o épico já commitou entram pelo working tree (`git add`), por cima dos commits do épico.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 20 | `feat(engine): add questionnaire navigation, answer check and option toggling` | `src/engine/types.ts`, `src/engine/questionnaire/navigation.ts`, `src/engine/questionnaire/selection.ts`, `src/engine/questionnaire/validate.ts`, `src/engine/questionnaire/index.ts`, `src/engine/__tests__/questionnaireFlow.test.ts` |
| 21 | `feat(engine): add plan review edits and obstacle plans` | `src/engine/constants.ts`, `src/engine/planner/edit.ts`, `src/engine/planner/obstacles.ts`, `src/engine/planner/context.ts`, `src/engine/planner/select.ts`, `src/engine/planner/index.ts`, `src/engine/__tests__/planEdit.test.ts`, `src/engine/__tests__/obstacles.test.ts` |
| 22 | `feat(engine): format clock times as HH:mm` | `src/engine/calendar.ts`, `src/engine/__tests__/calendar.test.ts` |
| 23 | `feat(data): keep the questionnaire draft in answers with migration 0005` | `src/data/migrations/0005_answers_draft.ts`, `src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts`, `src/data/repositories/AnswersRepository.ts`, `src/data/__tests__/AnswersRepository.test.ts` |
| 24 | `feat(data): save answers, profile and program in one onboarding transaction` | `src/data/repositories/ProgramRepository.ts`, `src/data/repositories/OnboardingRepository.ts`, `src/data/__tests__/OnboardingRepository.test.ts` |
| 25 | `feat(health): add average sleep hours and pick the mock scenario from an env var` | `src/health/types.ts`, `src/health/MockHealthProvider.ts`, `src/health/index.ts`, `src/health/__tests__/MockHealthProvider.test.ts` |
| 26 | `feat(ui): add a pinned footer to Screen` | `src/ui/components/Screen.tsx` |
| 27 | `feat(ui): add choice list, scale selector and radar chart components` | `src/ui/components/ChoiceList.tsx`, `src/ui/components/ScaleSelector.tsx`, `src/ui/components/RadarChart.tsx`, `src/ui/tokens.ts`, `src/ui/index.ts` |
| 28 | `feat(app): map engine errors to codes and add a local date helper` | `src/features/app/toErrorCode.ts`, `src/features/app/localDate.ts` |
| 29 | `feat(app): add the onboarding flow with first-use gate and plan review` | `src/state/onboarding.ts`, `src/features/onboarding/` (14 arquivos: `AnchorPicker.tsx`, `HealthSummaryCard.tsx`, `OnboardingError.tsx`, `PlanQuestCard.tsx`, `healthInput.ts`, `questionOptions.ts`, `useConfirmOnboarding.ts`, `useHealthRead.ts`, `useOnboardingGate.ts`, `useOnboardingInputs.ts`, `usePlanDraft.ts`, `usePlanText.ts`, `useProfileResult.ts`, `useQuestionnaire.ts`), `app/(onboarding)/` (6 arquivos: `_layout.tsx`, `questions.tsx`, `health.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx`), `app/index.tsx`, `app/_layout.tsx` |
| 30 | `feat(i18n): add onboarding texts and if-then actions for every quest` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 31 | `docs(docs): describe the answers draft and add onboarding pending items` | `docs/ARCHITECTURE.md`, `docs/PENDING.md` |
| 32 | `docs(claude): list ChoiceList, ScaleSelector and the Screen footer as base components` | `AGENTS.md` |
| 33 | `docs(features): onboarding-questionnaire` | `docs/features/onboarding-questionnaire/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Dependências e compilação:

- 20 traz os três tipos novos de `types.ts` (estão num trecho só); `ObstaclePlan` e `ObstacleCue` ficam sem uso
  até o 21.
- 21 junta edição e obstáculo porque `planner/index.ts` exporta os dois numa linha vizinha à outra. O
  `constants.ts` entra inteiro aqui, com `HEALTH_BASELINE_DAYS` e `SLEEP_MEDIAN_DAYS`, que só o 29 usa.
- 23 usa `programSeed.ts` do commit 14 do épico; 24 usa o `deleteDraft` do 23.
- 29 não compila sozinho: as telas usam chaves de i18n tipadas que só o 30 cria. O 30 fecha o typecheck que
  o 29 abre, como o 16 do épico fazia com o 10.

Varredura de dado sensível em `docs/features/onboarding-questionnaire/`: nenhum token, senha ou dado de saúde
real. Os números de saúde citados (passos, sono, horários) vêm do mock ou de exemplo.

Depois de cada commit: `git show --stat --oneline HEAD` contra a lista acima. Ao fim, `git status --short`
mostra só `.context/` (ignorada).

Commits realizados: _(o orquestrador preenche)_
