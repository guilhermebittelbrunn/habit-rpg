# Plano: onboarding-questionnaire (F2, questionário e montagem do plano)

Spec de origem: [`specs/onboarding-questionnaire.md`](../../../../specs/onboarding-questionnaire.md)
(`status: approved`, F2). É a primeira feature com tela. Depende do épico `rules-engine`, que está inteiro
no working tree: a subtarefa 1 em `origin/main` (`9dc814c`) e as subtarefas 2 (`rules-engine-planner`) e 3
(`rules-engine-progression-xp`) revisadas e testadas, sem commit (562 testes verdes no `/test` da 3).

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade
real, o menor raio de impacto. Regra sem origem recebe a opção conservadora, fica marcada como
**provisória** e vira pergunta em "Perguntas em aberto". A numeração continua a do épico: regras a partir de
R132, decisões a partir de D54, perguntas a partir de Q49.

Decisões já tomadas pelo orquestrador e adotadas aqui: a F2 acrescenta `avgSleepHours` ao `HealthBaseline` e
ao mock, com o caso "sem dados" (Q11 da subtarefa 1); a F2 segue sem as fixtures `life-reset-run-1/2` (P1
aberta); as skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` não estão instaladas, então o
desenho usa só os tokens e componentes do repo.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** No primeiro uso, o app abre o questionário (uma pergunta por tela, com ramificação), lê o
Apple Health simulado, mostra o perfil (pilares, foco e tipo de reset), apresenta o plano da semana 1 como
frases "Depois de [âncora], eu vou [ação]" com âncora editável, deixa trocar ou remover quests e, ao
confirmar, grava respostas, perfil, programa e semana 1 numa transação e abre a aba Hoje.

**Objetivos (corte mínimo da spec, todos dentro):**

1. Fluxo de perguntas com ramificação, uma pergunta por tela, progresso visível e voltar sem perder
   resposta.
2. Tela do Apple Health (simulado): mostra o que foi lido ou "sem dados" e segue.
3. Resultado: pilares, foco e tipo de reset.
4. Plano se–então por quest, com âncora editável.
5. Plano para obstáculos (segundo se–então) sugerido a partir de B3 e D2.
6. Revisão: trocar por uma de 2 alternativas do mesmo pilar, ou remover.
7. Confirmar grava perfil, programa e semana 1 e abre a aba Hoje.

**Fora de escopo:**

- Refazer o questionário depois (F7) e ilustrações (F8), como a spec diz em "Fora do corte".
- A tela Hoje de verdade (F3). Depois de confirmar, a aba Hoje continua com o texto de vazio da F0 (D77).
- Escolha do contrato de streak (Q38 da subtarefa 3 continua aberta; Q56 aqui).
- Lembretes (F6) e HealthKit real (F9).
- Tela de boas-vindas antes da A1: não está no corte e as ilustrações dela são da F8.
- Editar o texto do plano para obstáculos. A spec pede "sugerido"; só a âncora é editável.

**Corte mínimo de uso no iPhone no dia seguinte:** abrir o app no Expo Go, responder, ver o plano, trocar
uma quest e confirmar. No dia seguinte o programa está gravado e a F3 tem o que mostrar.

**Camadas impactadas:** `engine` (navegação e seleção do questionário, edição da revisão, plano para
obstáculos, `formatClock`, 4 constantes), `data` (migration `0005`, rascunho no `AnswersRepository`,
`OnboardingRepository` transacional), `health` (`avgSleepHours`, cenário do mock por variável de ambiente),
`ui` (`ChoiceList`, `ScaleSelector`, `RadarChart`, `footer` no `Screen`), `app` (rotas
`app/(onboarding)/*`, gate no `app/index.tsx`, hooks em `src/features/onboarding`, store de sessão em
`src/state`), `i18n` (chaves de tela e `quests.<id>.action`).

**Roda no Expo Go?** Sim. O radar usa `react-native-svg` (`package.json:39`), que está na lista do
`AGENTS.md`. Nenhuma dependência nova.

**Depende de:** F0 (`foundation`, `done`) e F1 (`rules-engine`). Das três subtarefas da F1, a 1 está
commitada e as 2 e 3 estão com `test = done` e `review = in-progress` (sem commit). Esta feature usa o que
elas deixaram: `deriveSignals`, `buildProfile`, `selectQuests`, `composePlan`, `questAlternatives`,
`ProgramRepository`, `AnswersRepository`, `ProfileRepository` e as migrations `0002` a `0004`.

**Muda regra do motor?** Acrescenta regras de fluxo (navegação, seleção, edição da revisão, obstáculo) e não
muda número de nenhuma regra existente. As regras sem origem estão marcadas como provisórias e têm proposta
de texto para o `PRODUCT-SPEC.md` em "Perguntas em aberto".

#### 1.1 Fontes lidas

- Spec `specs/onboarding-questionnaire.md` (inteira, com a pergunta em aberto do rascunho).
- `PRODUCT-SPEC.md` § Questionário (tabela A1 a S11 e as duas telas finais), § Perfil, § Montagem do plano
  (passos 1 a 8, distribuição), § Recursos extras do motor (plano para obstáculos), § Integração com Apple
  Health (30 dias, mediana de 14 dias, "Sem dados"), § XP (contrato de streak).
- `KNOWLEDGE-BASE.md` KB-1, KB-2, KB-3, KB-9, KB-12, KB-13 e a tabela "Do estudo à regra".
- `AGENTS.md` § Motor, § Dados, § Saúde, § Telas, § Design system, § i18n, § Módulos nativos;
  `docs/ARCHITECTURE.md`; `.claude/cycle-policy.md`.
- Planner: §10.9 do `docs/features/rules-engine-planner/analyze/plan.md`, "Pontos de extensão" do
  `develop/handoff.md`, "Decisões em aberto" 1 a 3 do `review/review.md` e "Observação para a F2" do
  `test/report.md`.
- Progressão: §10.9 do plano, "Pontos de extensão" do handoff, Q38 e o raio de impacto do `review.md`
  (`toErrorCode`).
- Código: `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/*`, `app/settings.tsx`, `src/features/*`,
  `src/state/preferences.ts`, `src/ui/*`, `src/health/*`, `src/engine/{types,constants,errors,calendar}.ts`,
  `src/engine/questionnaire/*`, `src/engine/planner/{index,select,alternatives,anchors,context,goals}.ts`,
  `src/data/{adapter,openDatabase,errors,expoSqliteAdapter}.ts`, migrations `0001` a `0004`,
  `AnswersRepository`, `ProfileRepository`, `ProgramRepository`, `SettingsRepository`,
  `src/i18n/{pt-BR,errors,index,languages}.ts` e `src/i18n/__tests__/engineKeys.test.ts`.

#### 1.2 Referências não lidas

- Gravações do Life Reset (P1 em `docs/PENDING.md`). Sem elas, o sinal de pronto "Responder as duas
  sequências das gravações gera os planos esperados nos fixtures" fica aberto, como no épico. Nenhuma tela é
  copiada do app de referência; a ordem das informações vem do `PRODUCT-SPEC.md`.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D54 | Pasta plana `docs/features/onboarding-questionnaire/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D55 | Rascunho na tabela `answers`, com coluna `is_draft` (migration `0005`) e no máximo um rascunho por índice único parcial | JSON na tabela `settings`; Zustand persistido | A spec recomenda a tabela (pergunta em aberto dela) e a D12 da subtarefa 1 previu o `ALTER TABLE`. Zustand persistido pediria AsyncStorage, que não está na lista do `AGENTS.md`. |
| D56 | Confirmar roda numa transação só: respostas finais, perfil, programa com semana 1 e remoção do rascunho, num `OnboardingRepository.complete`. O `ProgramRepository` ganha a função exportada `insertProgram(tx, input, createdAt)`, e o `create` passa a chamá-la dentro da própria transação | Duas transações (respostas e perfil, depois programa) | A §10.9 do planner deixou a escolha para a F2. Duas transações deixam perfil órfão quando a segunda falha. Os adapters não aceitam transação aninhada, por isso a extração. |
| D57 | Uma rota para todas as perguntas (`questions.tsx`), com o cursor no hook | Uma rota dinâmica por pergunta | O próximo e o anterior dependem das respostas; uma rota só evita URL de pergunta oculta e recarga do web no meio do fluxo. |
| D58 | Navegação, progresso, retomada, validade de uma resposta e toque em múltipla escolha ficam no motor (`questionnaire/navigation.ts` e `selection.ts`) | Calcular no hook | Regra de negócio em hook é anti-padrão (`CLAUDE.md`). Tudo isso depende da definição das perguntas e ganha teste no Vitest. |
| D59 | Trocar, remover e mudar âncora são funções puras do motor (`planner/edit.ts`) sobre a seleção; a tela só chama `composePlan` com o resultado | Editar a seleção no hook | Mesmo motivo; a regra do `environment` (Observação para a F2) e o mínimo de quests precisam de teste. |
| D60 | O plano para obstáculos é uma função pura, `obstaclePlan(questId, signals)`, e não é gravado | Coluna em `quests_state`; campo novo em `PlannedQuest` | Ele sai só das respostas, que ficam gravadas; a F3 recalcula. Campo novo em `PlannedQuest` quebraria os literais dos testes do planner. |
| D61 | `HealthBaseline.avgSleepHours: number \| null` no nível de cima, como no `HealthBaselineInput` do motor; o mock calcula a média das durações de sono da janela, com 1 casa | Pôr dentro de `sleep` | Mesmo formato do contrato do motor (`src/engine/types.ts:120`). Sem sono, `null`. |
| D62 | O cenário do mock vem de `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`, lida só em `src/health/index.ts`; valor fora da lista cai em `typical` | Parâmetro de URL; tela escondida | O `/test` precisa produzir "sem dados" no `pnpm web`; a variável não sai de `src/health` e não muda nada no iPhone. |
| D63 | A tela do Health chama `getBaseline(30, hoje)` para passos, treinos e sono médio e `getBaseline(14, hoje)` para a mediana de acordar. Falha na leitura vira baseline `null` e o fluxo segue | Uma chamada de 30 dias para tudo | § Questionário ("lê 30 dias") e § Montagem passo 2 ("mediana de 14 dias"). `AGENTS.md` § Saúde: dado ausente nunca quebra o fluxo. O dia parcial de hoje fica na janela; a F9 decide se o provider real o exclui. |
| D64 | Textos de tela fora de `onboarding.*`: `questionnaire.*`, `healthRead.*`, `onboardingResult.*`, `ifThen.*`, `planReview.*`, mais `quests.<id>.action` | Pôr em `onboarding.*` | O teste `engineKeys.test.ts:74` exige que `onboarding.*` só tenha IDs de pergunta, e afrouxar teste é proibido pela política. `ifThen.*` fica genérico porque a F3 mostra a mesma frase no card. |
| D65 | Store Zustand de sessão `src/state/onboarding.ts` com o baseline lido e a seleção editada. Salvar respostas zera a seleção editada | Guardar no banco | `AGENTS.md` § Telas: Zustand para estado de sessão. Respostas mudadas invalidam a seleção (uma quest pode deixar de valer). |
| D66 | Toda pergunta tem botão "Continuar"; opção única não avança sozinha | Avançar ao tocar | Comportamento igual para os três tipos e menos toque acidental. |
| D67 | O primeiro uso desvia no `app/index.tsx`: com programa gravado vai para `/today`, sem programa vai para `/questions`. O layout do onboarding manda para `/today` quando já existe programa | Guardar todas as abas | A spec aponta os dois arquivos (`app/index.tsx:4`, `app/_layout.tsx:43`). Sem a F7, quem já tem programa não volta ao questionário. |
| D68 | `Screen` ganha `footer?: ReactNode`, fixo embaixo com a safe area inferior | Botão no fim da rolagem | No iPhone SE as listas A2 e S11 rolam; o "Continuar" precisa ficar à vista. A F4 reaproveita. |
| D69 | Componentes novos em `src/ui`: `ChoiceList` (única e múltipla, com posição quando a pergunta é ordenada), `ScaleSelector` (1 a 10 em 2 linhas de 5) e `RadarChart` (7 eixos, `react-native-svg`). Sem `StatTile` | Criar `StatTile` agora | A spec lista esses três. `StatTile` é da F3 (`specs/today-screen.md`, Impacto) e criá-lo aqui disputaria o barril. A F5 reaproveita o `RadarChart` (`specs/insight-profile.md:55`). |
| D70 | O Dia 1 é o dia local no momento de confirmar: a confirmação chama `composePlan` de novo com essa data | Data de quando o plano foi montado | D18 do planner e § Montagem ("a semana começa no dia em que o programa começa"). Evita programa começando ontem se a meia-noite passar na revisão. |
| D71 | Quest trocada na revisão grava `origin = 'plan'` | Gravar `'swap'` | `ProgramRepository.create` não recebe origem e a quest faz parte do plano inicial; `'swap'` fica para a revisão semanal (F4). |
| D72 | Sem fixtures `life-reset-run-1/2` | Inventar as respostas | Decisão do orquestrador; P1 aberta. |
| D73 | Sem tela de contrato de streak | Uma tela a mais no fim | Fora do corte da spec. Q38 continua aberta (Q56). |
| D74 | `toErrorCode` reconhece `EngineError` (`isEngineError`) além de `DataError` | Deixar `UNKNOWN` | Ponto de extensão das duas subtarefas. As mensagens `errors.INVALID_*` já existem. |
| D75 | O rascunho é gravado a cada navegação (Continuar e Voltar), não a cada toque | A cada toque | Fechar o app perde no máximo a resposta da tela aberta; menos escrita no banco. |
| D76 | Quests de sono mostram o horário na frase ("acordar às 07:00"), em 24 h nos dois idiomas, com `formatClock` novo em `src/engine/calendar.ts` | Formato 12 h no en | Simples e igual ao formato que o mock e o motor usam (`HH:mm`). |
| D77 | `today.empty` não muda | Trocar o texto | A F3 substitui a tela; mexer agora disputaria `today.*`. |
| D78 | Múltipla escolha grava a ordem dos toques (desmarcar e marcar de novo põe a opção no fim). A2 mostra a posição (1, 2, 3); V1 não mostra, mas a ordem vale | Ordenar pelas opções | § Questionário (A2 "em ordem") e D31 do planner (V1 na ordem dos toques). |
| D79 | A âncora editável oferece só os momentos marcados em S11 | As 8 âncoras | KB-1 e § Questionário S11: a âncora é um momento que acontece todo dia. Q55 registra. |
| D80 | Edições da revisão (trocas, remoções, âncoras) vivem só na sessão; fechar o app volta ao plano sugerido | Gravar no rascunho | A spec pede rascunho de respostas. Q57 registra. |

### 3. Dados (SQLite)

#### 3.1 Tabela `answers` (existente)

| Coluna | Tipo | Default | `NULL`? | Por quê |
|--------|------|---------|---------|---------|
| `is_draft` (opções: `is_draft`, `draft`) | `INTEGER` 0/1 | `0` | não | Booleano como `INTEGER` (guia §2.1). O default 0 deixa as linhas existentes como respostas finais. O prefixo `is_` lê melhor no `WHERE`. |

Índice único parcial `answers_single_draft ON answers (is_draft) WHERE is_draft = 1`: no máximo um rascunho.
A `0004` já usa índice parcial (`xp_ledger_once_per_*`), medido no `node:sqlite` e no `expo-sqlite` do
navegador.

`payload` do rascunho guarda as respostas sem podar (inclusive as de perguntas ocultas, para "voltar sem
perder"). A resposta final é gravada podada (`pruneHiddenAnswers`).

#### 3.2 Migration

`src/data/migrations/0005_answers_draft.ts`, versão 5. Só acrescenta coluna com default e índice; não
transforma dado. Nenhum aparelho tem respostas gravadas (nada no app escreve em `answers` antes da F2).
Reverter: reverter o commit; a coluna fica sem leitor e não atrapalha. Sem backup.

#### 3.3 Dados existentes e export

- Programa em andamento: nenhum aparelho tem (só a F2 grava programa). Nada a preservar.
- Export (F7) ainda não existe. Quando existir, o rascunho fica de fora (`WHERE is_draft = 0`).

#### 3.4 Origem de cada campo gravado no confirmar

| Gravado | Tabela | Origem |
|---------|--------|--------|
| Respostas podadas | `answers` (`is_draft = 0`) | rascunho do hook, `pruneHiddenAnswers` |
| Pilares, foco, tipo, atributos do Dia 1, baseline | `profiles` | `buildProfile({ signals, baseline })`; baseline do Health (D63) convertido para `HealthBaselineInput` |
| Programa, `dose_level`, início e Dia 66 | `programs` | `composePlan` com o dia local da confirmação (D70) |
| Âncora, faixa da meta, substituto, início, status `active`, origem `plan` | `quests_state` | `Plan.quests`, mapeado pelo `programMapper` existente |
| Semana 1 | `plan_weeks` | `plannedQuestToWeekItem` existente |
| Rascunho | `answers` (`is_draft = 1`) | apagado na mesma transação |

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts` (só acréscimos, nada existente muda):

```ts
export type ObstacleCue = Obstacle | RelapseTrigger;

/** Second if-then plan: "If <cue>, then <response>". */
export interface ObstaclePlan {
  cue: ObstacleCue;
  /** null: the response is the quest's minimal version. */
  substitute: SubstituteAction | null;
}

export interface QuestionProgress {
  /** 1-based position among the questions visible for these answers. */
  position: number;
  total: number;
}
```

`Obstacle` e `RelapseTrigger` já existem em `questionnaire/options.ts` e não têm valores em comum.

Funções públicas novas:

```ts
// src/engine/questionnaire/navigation.ts
export function questionProgress(answers: Answers, questionId: QuestionId): QuestionProgress;
export function nextQuestion(answers: Answers, questionId: QuestionId): QuestionId | null;
export function previousQuestion(answers: Answers, questionId: QuestionId): QuestionId | null;
/** First visible question without a valid answer; the last visible one when all are answered. */
export function resumeQuestion(answers: Answers): QuestionId;
export function isQuestionnaireComplete(answers: Answers): boolean;

// src/engine/questionnaire/validate.ts (acréscimo)
export function isAnswerValid(question: Question, value: unknown): boolean;

// src/engine/questionnaire/selection.ts
export function toggleOption(question: MultipleQuestion, selected: readonly string[], option: string): string[];

// src/engine/planner/edit.ts
export function swapQuest(
  input: PlannerInput,
  selection: readonly QuestSelection[],
  from: QuestId,
  to: QuestId,
): QuestSelection[];
export function removeQuest(selection: readonly QuestSelection[], questId: QuestId): QuestSelection[];
export function canRemoveQuest(selection: readonly QuestSelection[]): boolean;
export function setQuestAnchor(
  signals: QuestionnaireSignals,
  selection: readonly QuestSelection[],
  questId: QuestId,
  anchor: Anchor,
): QuestSelection[];
export function anchorOptions(signals: QuestionnaireSignals): readonly Anchor[];

// src/engine/planner/obstacles.ts
export function obstaclePlan(questId: QuestId, signals: QuestionnaireSignals): ObstaclePlan;

// src/engine/calendar.ts (acréscimo)
export function formatClock(minutes: ClockMinutes): string;
```

Mudanças em funções existentes:

- `validateSelection` (`src/engine/planner/context.ts:64`) passa a recusar seleção vazia com
  `INVALID_PLAN_INPUT` (`field: "selection"`). `selectQuests` nunca devolve vazio (a base sempre entra,
  `select.ts:56`), então nenhum chamador quebra.
- `dropEnvironmentWithoutVice` (`src/engine/planner/select.ts:95`) passa a ser exportado para o `edit.ts`.

Nenhum código de `EngineError` novo: edição inválida usa `INVALID_PLAN_INPUT` com `field: "selection"`.
Quem usa os tipos alterados: só acréscimos; `rg` não acha consumidor quebrado.

### 5. Saúde

- **Lê:** `getBaseline(30, hoje)` (passos, treinos por semana, sono médio) e `getBaseline(14, hoje)`
  (mediana de acordar). Não escreve nada.
- **`HealthBaseline.avgSleepHours`:** média das durações das sessões da janela (fim − início), em horas, com 1
  casa. `null` quando `sleep` é `null`. No mock, `typical` tem sono; `noSleep`, `noData` e `denied` dão `null`.
- **Conversão para o motor** (na borda, `src/features/onboarding/healthInput.ts`):
  `{ avgDailySteps, workoutsPerWeek, avgSleepHours }` para o `HealthBaselineInput` e
  `baseline.sleep?.medianWakeTime ?? null` (da janela de 14 dias) para o `medianWakeTime` do planner.
- **Cenários para o `/test`:** `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` com `typical` (padrão), `noSleep`, `noData`
  ou `denied` (D62).
- **Sem permissão ou sem dados:** a tela mostra "sem dados" e segue. Perfil e planner recebem `null` nos
  campos; `steps` não concorre (R69) e o acordar começa no alvo de S3 (R59). Leitura que lança vira baseline
  `null` e a tela mostra o mesmo estado.

### 6. Telas

#### 6.1 Rotas

| Rota | Arquivo | Chega de | Vai para |
|------|---------|----------|----------|
| `/` | `app/index.tsx` (alterado) | abertura do app | `/today` com programa; `/questions` sem programa |
| `/questions` | `app/(onboarding)/questions.tsx` | `/` | `/health` depois da última pergunta visível |
| `/health` | `app/(onboarding)/health.tsx` | `/questions` | `/result` |
| `/result` | `app/(onboarding)/result.tsx` | `/health` | `/if-then` |
| `/if-then` | `app/(onboarding)/if-then.tsx` | `/result` | `/plan-review` |
| `/plan-review` | `app/(onboarding)/plan-review.tsx` | `/if-then` | `/today` ao confirmar (sem voltar para o onboarding) |
| layout | `app/(onboarding)/_layout.tsx` | | `Stack` sem cabeçalho; com programa gravado, `Redirect` para `/today` |
| raiz | `app/_layout.tsx` (alterado) | | registra `(onboarding)` com `headerShown: false` |

O "voltar" entre telas do onboarding é o da pilha (`router.back`) e o gesto do iOS. Na tela de perguntas, o
botão "Voltar" da tela anda uma pergunta; na A1 ele não aparece.

#### 6.2 Hooks (`src/features/onboarding/`)

| Hook | Caso de uso | Chama |
|------|-------------|-------|
| `useOnboardingGate()` | decidir `/today` ou `/questions` | `ProgramRepository.getLatest` |
| `useQuestionnaire()` | carregar rascunho, pergunta atual, progresso, escolher, continuar, voltar | `AnswersRepository.getDraft/saveDraft`, `navigation.ts`, `toggleOption`, `isAnswerValid` |
| `useHealthRead()` | ler o Health e guardar na sessão | `getHealthProvider().getBaseline` (30 e 14 dias) |
| `useOnboardingInputs()` | rascunho + baseline (sessão ou leitura nova) → sinais, perfil, `PlannerInput` | `AnswersRepository.getDraft`, `deriveSignals`, `buildProfile` |
| `useProfileResult()` | resultado | `useOnboardingInputs` |
| `usePlanDraft()` | plano editável: seleção, `Plan`, alternativas, obstáculos, trocar, remover, âncora, restaurar | `selectQuests`, `composePlan`, `questAlternatives`, `edit.ts`, `obstaclePlan` |
| `useConfirmOnboarding()` | gravar e abrir a Hoje, sem toque duplo | `composePlan`, `OnboardingRepository.complete` |

O "hoje" local sai de `toLocalDate(new Date())` em `src/features/app/localDate.ts` (novo), na borda.

#### 6.3 Componentes e estados

| Tela | Carregando | Vazio | Erro | Conteúdo | Toque repetido |
|------|-----------|-------|------|----------|----------------|
| Perguntas | indicador enquanto lê o rascunho | (não há) | leitura: `errors.<code>` + "Tentar de novo"; gravação: alerta em linha, fica na pergunta | título, dica, `ChoiceList` ou `ScaleSelector`, barra de progresso "N de M", Voltar, Continuar (desabilitado sem resposta válida) | Continuar e Voltar travados durante a gravação |
| Health | "Lendo o Apple Health…" | "Nada encontrado no Apple Health", com a explicação e Continuar | não existe: falha vira "sem dados" | passos/dia, treinos/semana, sono/noite, horário de acordar; campo ausente aparece "sem dados" | Continuar só depois da leitura |
| Resultado | indicador | (não há) | `INVALID_ANSWERS` + "Revisar respostas" (volta para `/questions`); leitura do banco + "Tentar de novo" | `RadarChart`, lista de pilares com `ProgressBar` e valor, foco destacado, tipo de reset | |
| Se–então | indicador | (não há) | `errors.<code>` + "Revisar respostas" | um card por quest: nome, frase "Depois de…", frequência, "Mudar o momento" (abre os chips das âncoras de S11; some com uma âncora só) | |
| Revisão | indicador | sem alternativa: "Não há outra quest do mesmo pilar para você." | gravação: alerta em linha com `errors.DB_WRITE_FAILED`, botão volta a funcionar | um card por quest: nome, pilar, frase se–então, frase de obstáculo, Trocar (abre até 2 alternativas e Cancelar), Remover (desabilitado na última quest, com aviso); rodapé com "Começar o programa" e, se houve edição, "Voltar ao plano sugerido" | Confirmar travado por ref + `loading` |

Safe area: `Screen` já cuida do topo; o `footer` novo cuida de baixo. Não há campo de texto no fluxo, então
não há teclado. Toda área de toque ≥ 44 pt (`MIN_TOUCH_SIZE`); na escala, 2 linhas de 5 botões dão ~64 pt
de largura no SE.

Direção visual (sem as skills de design): tema escuro dos tokens; título da pergunta em `heading`
(Unbounded); opções como linhas largas em `surface` com borda `border` e, quando marcadas, borda `accent`; a
posição em A2 num selo `gold` em `label` (JetBrains Mono); progresso com a `ProgressBar` e o texto "N de M" em
`label`. No resultado, o radar em `accent` sobre grade `border`, o foco em `gold`. Nada vem do app de
referência.

### 7. Regras do motor

"Provisória" quer dizer que o `PRODUCT-SPEC.md` não fixa a regra. O plano adota a opção conservadora e a
pergunta correspondente está em aberto.

#### 7.1 Questionário

| # | Regra | Origem | Constante | Teste (`questionnaireFlow.test.ts`) |
|---|-------|--------|-----------|-------------------------------------|
| R132 | O fluxo anda só pelas perguntas visíveis para as respostas atuais, na ordem de `QUESTIONS`; `nextQuestion` da última devolve `null` e `previousQuestion` da primeira devolve `null` | § Questionário ("Só aparecem os blocos das áreas marcadas"); spec, corte | (sem constante) | "Saúde em A2 leva de A2 para B1"; "sem Disciplina, H1 ou S1 vem depois de V1"; "S2 Não pula S3"; "A1 não tem anterior" |
| R133 | Voltar e mudar uma resposta não apaga as outras; o rascunho guarda até as respostas de perguntas que ficaram ocultas, e só a gravação final poda | Spec, sinal de pronto ("Voltar uma pergunta não apaga as respostas seguintes que continuam válidas") | (sem constante) | "tirar Saúde de A2 e pôr de volta devolve B1 a B5 respondidas"; "a resposta final gravada sai podada" (dados) |
| R134 | Progresso = posição entre as visíveis / total de visíveis, recalculado a cada resposta | Spec, corte ("progresso visível") | (sem constante) | "com Saúde e Carreira, B1 é a 3ª de 21"; "o total muda quando A2 muda" |
| R135 | Retomar abre a primeira pergunta visível sem resposta válida; com tudo respondido, a última visível | Spec, riscos ("Fechar o app no meio") | (sem constante) | "rascunho até S4 retoma em S5"; "rascunho completo retoma em S11" |
| R136 | Múltipla escolha guarda a ordem dos toques: marcar põe no fim, desmarcar tira e mantém a ordem das outras | § Questionário (A2 "em ordem", peso 3/2/1); § Montagem passo 5 ("na ordem de D1/V1"); D31 do planner | (sem constante) | "A2 marcada como Carreira, Saúde dá peso 3 para Carreira"; "desmarcar e marcar de novo põe a área no fim" |
| R137 | "Nenhuma/Nenhum" é exclusiva: marcar ela limpa as outras; marcar outra tira ela. No máximo `maxSelections` (3 em A2): o toque a mais é ignorado | § Questionário (B4, B5, V1; A2 "até 3") | `MAX_AREAS` (existente) | "Nenhuma em B4 limpa Joelho"; "Joelho tira Nenhuma"; "a 4ª área é ignorada" |
| R138 | "Continuar" só com resposta válida para a pergunta (mesma regra do `validateAnswers`) | `validate.ts:26` (regra existente) | (sem constante) | "S7 sem nota não vale"; "B4 com Nenhuma e Joelho não vale" |

#### 7.2 Health

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R139 | Baseline de passos, treinos e sono em 30 dias; horário de acordar pela mediana de 14 dias | § Questionário ("lê 30 dias"); § Montagem passo 2 e § Integração ("mediana de 14 dias") | `HEALTH_BASELINE_DAYS = 30`, `SLEEP_MEDIAN_DAYS = 14` (em `src/engine/constants.ts`) | `MockHealthProvider.test.ts`: "a média de sono fica entre 6 e 10 h no cenário typical"; o uso das duas janelas é verificado no `/test` (T9) |
| R140 | `avgSleepHours` = média das durações de sono da janela, 1 casa; `null` sem sono | § Perfil ("Health: sono, média < 6,5 h −15") pede o dado; Q11 da subtarefa 1 | (constante local do mock) | "noSleep e noData devolvem avgSleepHours nulo"; "typical devolve a mesma média para a mesma janela" |

#### 7.3 Plano para obstáculos

| # | Regra | Origem | Constante | Teste (`obstacles.test.ts`) |
|---|-------|--------|-----------|------------------------------|
| R141 | Quest com substituto (abstinência) e D2 respondida: o obstáculo é o gatilho D2 e a resposta é o substituto | § Recursos extras ("a partir de B3 e D2"); KB-12; § Montagem passo 5 | `SUBSTITUTE_BY_TRIGGER` (existente) | "Sem álcool com Tarde da noite: se for tarde da noite, ler 10 minutos" |
| R142 | Nas outras quests, o obstáculo é B3 quando respondida; senão D2 quando respondida; a resposta é a versão mínima. **Provisória** a prioridade (Q49) | § Recursos extras ("Se eu chegar tarde, então faço a versão mínima"; "a partir de B3 e D2") | (sem constante) | "com B3 Sem tempo, Flexões responde com a versão mínima"; "sem B3 e com D2 Tédio, Ler usa o tédio"; "abstinência sem D2 cai em B3" |
| R143 | Sem B3 e sem D2, o obstáculo é "sem tempo". **Provisória** (Q49) | § Recursos extras (o exemplo "Se eu chegar tarde" é falta de tempo) | `DEFAULT_OBSTACLE_CUE = "no_time"` | "sem B3 nem D2 o obstáculo é falta de tempo" |
| R144 | B3 = Lesão também responde com a versão mínima. **Provisória** (Q50) | § Recursos extras (resposta única no exemplo) | (sem constante) | "Lesão responde com a versão mínima" |

#### 7.4 Revisão (passo 8)

| # | Regra | Origem | Constante | Teste (`planEdit.test.ts`) |
|---|-------|--------|-----------|-----------------------------|
| R145 | Trocar só por uma das alternativas de `questAlternatives` (R83); a quest nova herda o passo da antiga, entra com `score: null` e sem âncora escolhida | § Questionário, "Revisão"; KB-3; §10.9 do planner | `PLAN_ALTERNATIVES = 2` (existente) | "trocar Ler por Bloco de foco mantém o passo focus e zera a pontuação"; "trocar por quest que não é alternativa lança INVALID_PLAN_INPUT" |
| R146 | Qualquer quest pode sair, inclusive base e sono; o plano fica com pelo menos 1 quest. **Provisório** o mínimo (Q51) | § Questionário ("pode ser removida"); KB-3 | `MIN_PLAN_QUESTS = 1` | "remover a água vale"; "remover a última quest lança INVALID_PLAN_INPUT"; "canRemoveQuest é falso com 1 quest" |
| R147 | Remover a última quest de passo `vice` tira o `environment` junto; trocar uma quest de vício mantém o passo `vice` e o `environment` fica. **Provisória** (Q54) | Q24 do planner; decisão 1 do `review.md` do planner; "Observação para a F2" do `test/report.md` | `ENVIRONMENT_QUEST` (existente) | "remover Sem álcool, a única de vício, tira Ajustar o ambiente"; "trocar Sem álcool mantém Ajustar o ambiente" |
| R148 | A âncora editada é uma das marcadas em S11; fora delas lança `INVALID_PLAN_INPUT`. Ela vence a regra e ocupa vaga na vez da quest, sem reservar antes das automáticas (pode passar de 2) | § Questionário S11 e "Plano se–então" ("âncora editável"); KB-1; R76; decisão 2 do `review.md` do planner (Q52) | `MAX_QUESTS_PER_ANCHOR` (existente) | "âncora fora de S11 é recusada"; "anchorOptions segue a ordem do dia"; os testes existentes `planner.test.ts:648` e `:655` continuam |
| R149 | Remover recalcula os dias das quests não diárias que vêm depois (o deslocamento é a posição entre as não diárias). Aceito porque a semana ainda não começou (Q53) | R78; decisão 3 do `review.md` do planner | (sem constante) | "remover uma quest de 3× desloca os dias da seguinte" (fixa o comportamento) |
| R150 | `composePlan` recusa seleção vazia | `AGENTS.md` § Motor, "Erros" | `INVALID_PLAN_INPUT` (existente) | "recusa seleção vazia" |

#### 7.5 Formatação

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R151 | `formatClock` devolve `HH:mm` com zero à esquerda; inverso de `parseClock` | D76 | `MINUTES_PER_HOUR` (existente) | `calendar.test.ts`: "formata 420 como 07:00"; "parseClock(formatClock(x)) devolve x" |

### 8. i18n

Árvore nova (pt-BR mostrado; en com a mesma estrutura, tradução fiel). Nenhum `errors.<CODE>` novo.

```ts
questionnaire: {
  progress: "{{current}} de {{total}}",
  progressA11y: "Pergunta {{current}} de {{total}}",
  next: "Continuar",
  multipleHint: "Escolha uma ou mais",
  rankA11y: "{{option}}, prioridade {{rank}}",
  scale: { min: "Nenhuma", max: "Total", optionA11y: "Nota {{value}} de {{max}}" },
},
healthRead: {
  title: "Seu ponto de partida",
  intro: "Lemos os últimos 30 dias do Apple Health para ajustar o plano ao que você já faz.",
  simulated: "Nesta versão, os dados de saúde são simulados.",
  loading: "Lendo o Apple Health…",
  steps: "Passos por dia",
  workouts: "Treinos por semana",
  sleep: "Sono por noite",
  sleepValue: "{{value, number(maximumFractionDigits: 1)}} h",
  wakeTime: "Costuma acordar",
  missing: "Sem dados",
  noData: {
    title: "Nada encontrado no Apple Health",
    body: "Sem problema: o plano parte só das suas respostas.",
  },
  continue: "Continuar",
},
onboardingResult: {
  title: "Seu perfil",
  radarA11y: "Gráfico dos 7 pilares",
  pillarsLabel: "Pilares",
  pillarValueA11y: "{{pillar}}: {{value}} de 100",
  focusLabel: "Foco do programa",
  focusBody: "{{pillar}} é o seu pilar mais fraco agora. As primeiras quests começam por ele.",
  resetTypeLabel: "Tipo de reset",
  resetTypeBody: "Ele define o tom dos textos e ajusta a dose inicial.",
  continue: "Ver meu plano",
  reviewAnswers: "Revisar respostas",
},
ifThen: {
  title: "Seu plano se–então",
  intro: "Cada quest fica presa a um momento que já acontece no seu dia.",
  sentence: "{{anchor}}, eu vou {{action}}.",
  anchors: {
    wake_up: "Depois de acordar",
    breakfast: "Depois do café da manhã",
    arrive_work: "Ao chegar ao trabalho",
    lunch: "Depois do almoço",
    arrive_home: "Ao chegar em casa",
    dinner: "Depois do jantar",
    brush_teeth_night: "Depois de escovar os dentes à noite",
    bedtime: "Ao deitar",
  },
  frequency: "{{count}}× por semana",
  flexible: "Em qualquer dia da semana",
  changeAnchor: "Mudar o momento",
  changeAnchorA11y: "Mudar o momento de {{quest}}",
  anchorOptionA11y: "Usar {{anchor}} para {{quest}}",
  continue: "Revisar o plano",
  obstacle: {
    sentence: "Se {{cue}}, então {{response}}.",
    cues: {
      no_time: "eu estiver sem tempo",
      no_motivation: "eu estiver sem vontade",
      dont_know_how: "eu não souber por onde começar",
      give_up_fast: "der vontade de desistir",
      injury: "eu estiver com dor",
      stress: "bater o estresse",
      boredom: "bater o tédio",
      alone: "eu estiver sozinho",
      late_night: "for tarde da noite",
      social_pressure: "vier a pressão dos outros",
    },
    minimal: "faço só a versão mínima: {{minimal}}",
    substitute: "faço isto no lugar: {{substitute}}",
  },
},
planReview: {
  title: "Revise seu plano",
  intro: "Troque ou tire o que não fizer sentido para você. Hábitos escolhidos por você duram mais.",
  count: "Quests no plano: {{count}}",
  swap: "Trocar",
  swapA11y: "Trocar {{quest}}",
  swapTitle: "Trocar por",
  swapOptionA11y: "Trocar {{quest}} por {{alternative}}",
  noAlternatives: "Não há outra quest do mesmo pilar para você.",
  cancel: "Cancelar",
  remove: "Remover",
  removeA11y: "Remover {{quest}}",
  lastQuest: "O plano precisa de pelo menos uma quest.",
  restore: "Voltar ao plano sugerido",
  confirm: "Começar o programa",
},
quests: {
  water: { name: "...", minimal: "...", action: "beber água" },
  wake_on_time: { ..., action: "levantar às {{time}}" },
  in_bed_on_time: { ..., action: "estar na cama às {{time}}" },
  // as outras 29 quests ganham `action` no infinitivo, em minúscula
},
```

Reaproveitadas: `common.back`, `common.retry`, `common.loading`, `onboarding.<id>.title`,
`onboarding.<id>.options.*`, `onboarding.A2.hint`, `onboarding.S11.options.*` (rótulo dos chips de âncora),
`pillars.*`, `resetTypes.*`, `quests.<id>.name`, `quests.<id>.minimal`, `substitutes.*`, `errors.*`.

O plural é evitado de propósito ("Quests no plano: 3"): o pt-BR tem a forma `many` no `Intl.PluralRules`
e a paridade ficaria frágil. Números usam o formatador `number` do i18next, então 7.412 e 7,412 saem certos
em cada idioma.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/questionnaireFlow.test.ts` (novo) | R132 a R138 |
| Motor | `src/engine/__tests__/obstacles.test.ts` (novo) | R141 a R144 |
| Motor | `src/engine/__tests__/planEdit.test.ts` (novo) | R145 a R150, e um caso ponta a ponta: `answersBuilder` → `deriveSignals` → `buildProfile` → `selectQuests` → troca e remoção → `composePlan` válido |
| Motor | `src/engine/__tests__/calendar.test.ts` (alterado) | R151 |
| Dados | `src/data/__tests__/migrations.test.ts` (alterado) | `0005` aplica em sequência; `is_draft` default 0; o índice recusa 2 rascunhos |
| Dados | `src/data/__tests__/AnswersRepository.test.ts` (alterado) | `saveDraft` grava e regrava a mesma linha; `getDraft` devolve `null` sem rascunho e com versão de questionário diferente; `getLatest` ignora o rascunho; `deleteDraft` |
| Dados | `src/data/__tests__/OnboardingRepository.test.ts` (novo) | grava respostas podadas, perfil, programa, `quests_state`, semana 1 e apaga o rascunho; quest trocada é gravada (sinal de pronto "Trocar uma quest na revisão grava a troca"); com quest repetida no plano a transação desfaz tudo e o rascunho continua |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` | continua verde com o `create` chamando `insertProgram` |
| Saúde | `src/health/__tests__/MockHealthProvider.test.ts` (alterado) | `avgSleepHours` nos 4 cenários; os literais de baseline vazio ganham `avgSleepHours: null`; `parseMockHealthScenario` cai em `typical` com valor desconhecido |
| i18n | `parity.test.ts` | paridade |
| i18n | `engineKeys.test.ts` (alterado, só mais checagens) | toda quest tem `action`; toda âncora tem `ifThen.anchors.<anchor>`; todo `Obstacle` e todo `RelapseTrigger` têm `ifThen.obstacle.cues.<cue>` |

Telas não têm teste unitário (`AGENTS.md` § Testes). Os casos de referência `life-reset-run-1/2` não
existem (D72) e esta feature não os afeta.

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390×844 e 375×667, em pt-BR e en. Produção de cada
estado:

- **Primeiro uso:** sessão nova do `agent-browser` (banco OPFS vazio, como as sessões `hrpg-t2`/`hrpg-t3` do
  `/test` do planner).
- **Idioma en:** contexto do navegador com locale `en-US` (o app escolhe pelo `getLocales()` quando não há
  idioma salvo) ou abrir `/settings` pela URL antes de começar e escolher English.
- **Sem dados de saúde:** `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=noData pnpm web --clear` (reiniciar o servidor;
  a variável entra no bundle). `noSleep` para o caso só sem sono.
- **Retomada:** recarregar a página no meio das perguntas.
- **Conferência do banco:** pelo console, com o mesmo método do `/test` do planner (consultas no
  `expo-sqlite` do navegador): `answers`, `profiles`, `programs`, `quests_state`, `plan_weeks`.
- **Erro de gravação:** não dá para produzir no navegador; fica coberto pelo teste de rollback do
  `OnboardingRepository`.

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Primeiro uso, `/` | Vai para `/questions` na A1, "1 de N", sem botão Voltar, Continuar desabilitado até escolher |
| T2 | Fluxo inteiro com o perfil do W1 do planner (A2 Carreira, S2 Não, S9 30 min, S11 Acordar e Café) | Health `typical` com os 4 valores; resultado com radar de 7 eixos, Garra como foco, tipo Desafiante; se–então com água, limite de redes e leitura (W1 do planner, §7.7); confirmar abre `/today`; recarregar continua em `/today`; abrir `/questions` pela URL manda para `/today` |
| T3 | Ramificação | A2 Saúde + Disciplina + Relacionamentos mostra B1 a B5, D1, D2 e G1 e não mostra V1; A2 sem Disciplina mostra V1; S2 Não pula S3 |
| T4 | Voltar sem perder | Responder B1 a B5, voltar até A2, trocar Saúde por Mental: B some e C aparece; voltar e repor Saúde: B1 a B5 continuam marcadas |
| T5 | Múltipla escolha | A2 aceita 3 e ignora o 4º toque, mostra 1, 2, 3 na ordem dos toques; "Nenhuma" em B4, B5 e V1 limpa as outras e sai quando outra é marcada |
| T6 | Escala S7 | 10 botões em 2 linhas, cada um com 44 pt ou mais no SE; leitor de tela anuncia "Nota N de 10" |
| T7 | Retomada | Responder até S4 e recarregar: abre em S5 com as respostas anteriores; progresso coerente |
| T8 | Health sem dados (`noData`) | Tela "Nada encontrado no Apple Health" com Continuar; plano sem Caminhar; com S2 Acordar mais cedo e S3 7 a 8 h, "levantar às 08:00" |
| T9 | Health `typical` | Passos com separador de milhar do idioma, treinos com 1 casa, sono em horas com 1 casa, horário de acordar `HH:mm` |
| T10 | Âncora editável | "Mudar o momento" mostra só as âncoras de S11; escolher outra muda a frase; com uma âncora marcada o botão não aparece |
| T11 | Troca | Trocar mostra até 2 quests do mesmo pilar fora do plano; escolher troca o card e a frase; quest sem alternativa mostra a mensagem de vazio |
| T12 | Remoção | Remover até sobrar 1: Remover fica desabilitado com o aviso; com A2 Disciplina, D1 Álcool, remover Sem álcool tira Ajustar o ambiente |
| T13 | Obstáculo | D2 Tarde da noite + D1 Álcool: Sem álcool mostra "Se for tarde da noite, então faço isto no lugar: Ler 10 minutos"; com B3 Sem tempo, as outras mostram a versão mínima |
| T14 | Toque repetido no Confirmar | 1 linha em `programs`; `answers` com 1 linha final e nenhum rascunho; `quests_state` com o número de quests do plano; `plan_weeks` com a semana 1 |
| T15 | Restaurar | Depois de trocar e remover, "Voltar ao plano sugerido" devolve o plano inicial |
| T16 | Telas pequenas | No SE, A2 e S11 rolam com Continuar à vista; radar e lista de pilares cabem sem corte; cards da revisão sem texto cortado |
| T17 | Idiomas | Fluxo inteiro em en sem chave crua nem texto em português; frases se–então e de obstáculo com gramática do idioma |
| T18 | Voltar no cabeçalho do navegador | Voltar de `/health` para `/questions` mostra a última pergunta (S11) com as respostas |

Só no iPhone (🔒, roteiro manual): a `0005` no SQLite nativo; matar o app no meio do questionário e
retomar; safe area com notch e Dynamic Island; gesto de voltar do iOS entre as telas; desenho do radar no
`react-native-svg` nativo; fontes próprias nas telas novas.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts                         # + ObstacleCue, ObstaclePlan, QuestionProgress
  constants.ts                     # + HEALTH_BASELINE_DAYS, SLEEP_MEDIAN_DAYS, MIN_PLAN_QUESTS, DEFAULT_OBSTACLE_CUE
  calendar.ts                      # + formatClock
  questionnaire/
    index.ts                       # + export navigation, selection
    navigation.ts                  # novo
    selection.ts                   # novo
    validate.ts                    # + isAnswerValid
  planner/
    index.ts                       # + export edit, obstacles
    context.ts                     # validateSelection recusa vazio
    select.ts                      # export dropEnvironmentWithoutVice
    edit.ts                        # novo
    obstacles.ts                   # novo
  __tests__/
    questionnaireFlow.test.ts      # novo
    obstacles.test.ts              # novo
    planEdit.test.ts               # novo
    calendar.test.ts               # + formatClock
```

#### 10.1.2 Constantes

```ts
// § Questionário ("lê 30 dias") e § Integração com Apple Health.
export const HEALTH_BASELINE_DAYS = 30;
// § Montagem passo 2 ("mediana de 14 dias").
export const SLEEP_MEDIAN_DAYS = 14;
// Provisória (Q51).
export const MIN_PLAN_QUESTS = 1;
// Provisória (Q49): o exemplo do § Recursos extras é falta de tempo.
export const DEFAULT_OBSTACLE_CUE: Obstacle = "no_time";
```

`constants.ts` já importa tipos de `questionnaire/options`; `Obstacle` entra nessa lista.

#### 10.1.3 Pseudocódigo

```ts
// questionnaire/navigation.ts
export function questionProgress(answers, id) {
  const visible = visibleQuestions(answers);
  const index = visible.findIndex((q) => q.id === id);
  return { position: index + 1, total: visible.length };
}
export function nextQuestion(answers, id) {
  const visible = visibleQuestions(answers);
  return visible[visible.findIndex((q) => q.id === id) + 1]?.id ?? null;
}
export function previousQuestion(answers, id) {
  const visible = visibleQuestions(answers);
  const index = visible.findIndex((q) => q.id === id);
  return index > 0 ? visible[index - 1].id : null;
}
export function resumeQuestion(answers) {
  const visible = visibleQuestions(answers);
  return (visible.find((q) => !isAnswerValid(q, answers[q.id])) ?? visible[visible.length - 1]).id;
}
export function isQuestionnaireComplete(answers) {
  return visibleQuestions(answers).every((q) => isAnswerValid(q, answers[q.id]));
}
```

A visibilidade de uma pergunta só depende de perguntas anteriores (A2 e S2), então a pergunta atual nunca
some por causa da própria resposta. Um teste fixa isso ("nenhuma pergunta depende de pergunta posterior").

```ts
// questionnaire/validate.ts
export function isAnswerValid(question, value) {
  try { validateQuestion(question, value); return true; } catch (error) {
    if (isEngineError(error)) return false;
    throw error;
  }
}

// questionnaire/selection.ts
export function toggleOption(question, selected, option) {
  if (!question.options.includes(option)) throw new EngineError("INVALID_ANSWERS", { question: question.id, reason: "unknown_option" });
  if (selected.includes(option)) return selected.filter((item) => item !== option);
  if (option === question.exclusiveOption) return [option];
  const rest = selected.filter((item) => item !== question.exclusiveOption);
  if (question.maxSelections !== undefined && rest.length >= question.maxSelections) return [...selected];
  return [...rest, option];
}

// planner/edit.ts
const invalid = () => new EngineError("INVALID_PLAN_INPUT", { field: "selection" });

export function swapQuest(input, selection, from, to) {
  const index = selection.findIndex((item) => item.questId === from);
  if (index === -1 || !questAlternatives(input, selection, from).includes(to)) throw invalid();
  return selection.map((item, i) => (i === index ? { questId: to, step: item.step, score: null } : item));
}

export function canRemoveQuest(selection) {
  return selection.length > MIN_PLAN_QUESTS;
}
export function removeQuest(selection, questId) {
  if (!selection.some((item) => item.questId === questId) || !canRemoveQuest(selection)) throw invalid();
  const next = selection.filter((item) => item.questId !== questId);
  dropEnvironmentWithoutVice(next);
  return next;
}
export function anchorOptions(signals) {
  return ANCHORS.filter((anchor) => signals.anchors.includes(anchor));
}
export function setQuestAnchor(signals, selection, questId, anchor) {
  if (!signals.anchors.includes(anchor) || !selection.some((item) => item.questId === questId)) throw invalid();
  return selection.map((item) => (item.questId === questId ? { ...item, anchor } : item));
}

// planner/obstacles.ts
export function obstaclePlan(questId, signals) {
  const quest = questById(questId);
  if (quest.substitute && signals.relapseTrigger !== null) {
    return { cue: signals.relapseTrigger, substitute: quest.substitute[signals.relapseTrigger] };
  }
  const cue = signals.obstacle ?? signals.relapseTrigger ?? DEFAULT_OBSTACLE_CUE;
  return { cue, substitute: null };
}
```

O `swapQuest` recebe o `PlannerInput` para conferir que `to` está em `questAlternatives`; é o que prova o
segundo teste da R145. O `removeQuest` usa `dropEnvironmentWithoutVice`, que hoje muta o array: chamar sobre
a cópia (`next`), nunca sobre a seleção recebida.

`formatClock(minutes)`: `` `${pad(Math.floor(minutes / MINUTES_PER_HOUR))}:${pad(minutes % MINUTES_PER_HOUR)}` ``,
com `RangeError` fora de 0 a 1439 (mesmo padrão do `requireUtc`).

### 10.2 Data

#### 10.2.1 Migration `0005`

```ts
// src/data/migrations/0005_answers_draft.ts
export const migration0005: Migration = {
  version: 5,
  name: "answers_draft",
  up: (db) =>
    db.exec(`
      ALTER TABLE answers ADD COLUMN is_draft INTEGER NOT NULL DEFAULT 0;
      CREATE UNIQUE INDEX answers_single_draft ON answers (is_draft) WHERE is_draft = 1;
    `),
};
```

`src/data/migrations/index.ts`: acrescentar `migration0005` ao `MIGRATIONS`.

#### 10.2.2 `AnswersRepository`

```ts
async getLatest(): Promise<StoredAnswers | null>          // + WHERE is_draft = 0
async getDraft(): Promise<Answers | null>                 // null sem rascunho ou com questionnaire_version diferente
async saveDraft(answers: Answers, now: Date): Promise<void>
  // UPDATE answers SET payload = ?, created_at = ? WHERE is_draft = 1
  // changes === 0 → INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (?, ?, ?, 1)
  // erro → DataError("DB_WRITE_FAILED")
async deleteDraft(): Promise<void>                         // DELETE FROM answers WHERE is_draft = 1
```

`save` continua igual (o default grava `is_draft = 0`). O `AnswersRow` não precisa da coluna: o mapper não a
lê, porque os métodos já filtram.

#### 10.2.3 `ProgramRepository`

```diff
+export async function insertProgram(tx: DbAdapter, { profileId, plan }: CreateProgramInput, createdAt: string): Promise<number> {
+  // corpo atual do callback de transação (INSERT em programs, quests_state e plan_weeks)
+}
 export class ProgramRepository {
   async create(input: CreateProgramInput, now: Date): Promise<number> {
     try {
-      return await this.db.transaction(async (tx) => { ...corpo... });
+      return await this.db.transaction((tx) => insertProgram(tx, input, now.toISOString()));
     } catch (cause) {
       throw new DataError("DB_WRITE_FAILED", { cause });
     }
   }
```

#### 10.2.4 `OnboardingRepository` (novo)

```ts
export interface CompleteOnboardingInput {
  /** Already pruned of hidden questions. */
  answers: Answers;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  plan: Plan;
}

export class OnboardingRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Final answers, profile, program with week 1 and the draft removal, all or nothing. */
  async complete(input: CompleteOnboardingInput, now: Date): Promise<{ programId: number }> {
    try {
      return await this.db.transaction(async (tx) => {
        const answersId = await new AnswersRepository(tx).save(input.answers, now);
        const profileId = await new ProfileRepository(tx).save({ answersId, profile: input.profile, baseline: input.baseline }, now);
        const programId = await insertProgram(tx, { profileId, plan: input.plan }, now.toISOString());
        await new AnswersRepository(tx).deleteDraft();
        return { programId };
      });
    } catch (cause) {
      throw isDataError(cause) ? cause : new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
```

Nada chama `transaction` dentro de `transaction`. O `expoSqliteAdapter` passa o próprio adapter para o
callback (`expoSqliteAdapter.ts:14`), então os repositórios montados sobre `tx` funcionam nos dois adapters.

### 10.3 Health

```diff
 // src/health/types.ts
 export interface HealthBaseline {
   days: number;
   until: LocalDate;
   avgDailySteps: number | null;
   workoutsPerWeek: number | null;
+  /** Mean nightly sleep in hours, one decimal; null without sleep data. */
+  avgSleepHours: number | null;
   sleep: { medianBedtime: string; medianWakeTime: string } | null;
 }
```

```diff
 // src/health/MockHealthProvider.ts, getBaseline
-      return { days, until, avgDailySteps: null, workoutsPerWeek: null, sleep: null };
+      return { days, until, avgDailySteps: null, workoutsPerWeek: null, avgSleepHours: null, sleep: null };
 ...
+      avgSleepHours: this.hasSleep ? averageSleepHours(range) : null,
```

`averageSleepHours(range)`: para cada dia, `(MINUTES_PER_DAY − bedtimeMinutes(dia)) + wakeMinutes(dia)` em
minutos (dormir na véspera, acordar no dia), média, dividido por 60, arredondado para 1 casa. Com as
constantes atuais (deitar 22:30 a 23:59, acordar 06:00 a 07:29) dá entre 6 h e 9 h.

```ts
// src/health/MockHealthProvider.ts
export const MOCK_HEALTH_SCENARIOS = ["typical", "noSleep", "noData", "denied"] as const;
export function parseMockHealthScenario(value: string | undefined): MockHealthScenario { ... } // typical por padrão

// src/health/index.ts
provider ??= new MockHealthProvider(parseMockHealthScenario(process.env.EXPO_PUBLIC_MOCK_HEALTH_SCENARIO));
```

O acesso precisa ser literal (`process.env.EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`) para o Metro embutir o valor.

### 10.4 UI

```
src/ui/components/
  ChoiceList.tsx      # novo
  ScaleSelector.tsx   # novo
  RadarChart.tsx      # novo (react-native-svg)
  Screen.tsx          # + footer
src/ui/index.ts       # + 3 exports
```

```ts
export interface ChoiceOption { value: string; label: string; }
export interface ChoiceListProps {
  mode: "single" | "multiple";
  options: readonly ChoiceOption[];
  /** In tap order; for ordered questions the index + 1 is the rank shown. */
  selected: readonly string[];
  ordered?: boolean;
  disabled?: boolean;
  onToggle: (value: string) => void;
  /** Builds the accessible name for a ranked option. */
  rankLabel?: (label: string, rank: number) => string;
}
// Linha larga por opção: Pressable com accessibilityRole "radio" (single) ou "checkbox" (multiple),
// aria-checked como no Chip (react-native-web ignora accessibilityState), minHeight MIN_TOUCH_SIZE,
// borda accent quando marcada, selo gold com a posição quando `ordered`.

export interface ScaleSelectorProps {
  min: number; max: number; value: number | null;
  minLabel: string; maxLabel: string;
  optionLabel: (value: number) => string;
  disabled?: boolean;
  onSelect: (value: number) => void;
}
// Grade de 2 linhas de 5 (max − min + 1 = 10), cada célula com flex 1 e altura MIN_TOUCH_SIZE.

export interface RadarAxis { key: string; label: string; value: number; highlighted?: boolean; }
export interface RadarChartProps { axes: readonly RadarAxis[]; max: number; size: number; accessibilityLabel: string; }
// Svg + Polygon (grade em 4 anéis, cor border), Polygon dos valores (accent, preenchimento com opacidade),
// rótulos SvgText em label/textMuted, eixo destacado em gold. size vem de useWindowDimensions na tela,
// limitado por um teto em tokens (RADAR_MAX_SIZE).

// Screen
export interface ScreenProps { children?: ReactNode; title?: string; scroll?: boolean; footer?: ReactNode; }
// Com footer: SafeAreaView com edges top/left/right/bottom e o footer depois do conteúdo, com padding space[4].
```

Tokens novos em `src/ui/tokens.ts`: `RADAR_MAX_SIZE = 320`, `RADAR_RINGS = 4`, `RADAR_FILL_OPACITY = 0.25`,
`RANK_BADGE_SIZE = 24`. Nenhum hex novo.

### 10.5 App

```
app/
  index.tsx                       # gate (alterado)
  _layout.tsx                     # + <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
  (onboarding)/
    _layout.tsx                   # Stack sem cabeçalho; useOnboardingGate → Redirect /today com programa
    questions.tsx
    health.tsx
    result.tsx
    if-then.tsx
    plan-review.tsx
src/features/app/
  toErrorCode.ts                  # + isEngineError
  localDate.ts                    # novo: toLocalDate(now)
src/features/onboarding/
  useOnboardingGate.ts
  useQuestionnaire.ts
  useHealthRead.ts
  useOnboardingInputs.ts
  useProfileResult.ts
  usePlanDraft.ts
  useConfirmOnboarding.ts
  healthInput.ts                  # HealthBaseline → HealthBaselineInput e medianWakeTime
  questionOptions.ts              # monta ChoiceOption[] com os rótulos traduzidos
  PlanQuestCard.tsx               # card das telas se–então e revisão
  AnchorPicker.tsx                # chips das âncoras de S11
  HealthSummaryCard.tsx
src/state/
  onboarding.ts                   # store de sessão
```

```ts
// src/state/onboarding.ts
interface OnboardingSessionState {
  /** undefined: not read in this session; null: read failed. */
  baseline: HealthReading | null | undefined;
  selection: readonly QuestSelection[] | null;
  setBaseline(baseline: HealthReading | null): void;
  setSelection(selection: readonly QuestSelection[] | null): void;
  reset(): void;
}
// HealthReading = { window: HealthBaseline; sleepWindow: HealthBaseline } (30 e 14 dias), tipo de src/health
// importado só como tipo (o store não chama o provider).
```

```diff
 // app/index.tsx
-export default function Index() {
-  return <Redirect href="/today" />;
-}
+export default function Index() {
+  const gate = useOnboardingGate();
+  if (gate.status === "loading") return <BootLoading />;
+  if (gate.status === "error") return <BootError errorCode={gate.errorCode} onRetry={gate.retry} />;
+  return <Redirect href={gate.hasProgram ? "/today" : "/questions"} />;
+}
```

```diff
 // src/features/app/toErrorCode.ts
+import { isEngineError } from "@/engine/errors";
 export function toErrorCode(error: unknown): ErrorCode {
-  return isDataError(error) ? error.code : UNKNOWN_ERROR;
+  if (isDataError(error) || isEngineError(error)) return error.code;
+  return UNKNOWN_ERROR;
 }
```

`useQuestionnaire` em resumo:

```ts
// load: getDraft() → answers ?? {}; cursor = resumeQuestion(answers)
// choose(value): single/scale → answers[id] = value; multiple → toggleOption(question, current ?? [], value)
// next(): guard savingRef; saveDraft(answers, new Date()); onboardingSession.setSelection(null);
//         nextQuestion(...) ?? router.push("/health")
// back(): saveDraft(...); previousQuestion(...) (null na A1: botão escondido)
// expõe: question, value, progress, canContinue = isAnswerValid(question, value), isSaving, status, errorCode, retry
```

`useConfirmOnboarding.confirm()`: `savingRef` → `startDate = toLocalDate(new Date())` →
`plan = composePlan({ ...input, startDate }, selection)` → `OnboardingRepository.complete({ answers:
pruneHiddenAnswers(draft), profile, baseline, plan }, new Date())` → `onboardingSession.reset()` →
`router.dismissAll()` e `router.replace("/today")`. Em erro, `errorCode = toErrorCode(error)` e a tela
continua.

### 10.6 i18n

Árvore completa na §8. `quests.<id>.action` para as 32 quests nos dois idiomas, no infinitivo e em
minúscula (en: "drink water", "get up at {{time}}", "be in bed by {{time}}"). en das âncoras: "After I wake
up", "After breakfast", "When I get to work", "After lunch", "When I get home", "After dinner", "After I
brush my teeth at night", "When I go to bed"; frase "{{anchor}}, I will {{action}}."; obstáculo
"If {{cue}}, then I'll {{response}}.". Usar a skill `/i18n-sync`.

### 10.7 Docs de convenção (mesma entrega)

- `docs/ARCHITECTURE.md` § Modelo de dados: `answers` passa a dizer "Respostas do questionário (JSON
  versionado) e um rascunho em andamento (`is_draft`)".
- `AGENTS.md` § Design system: `ChoiceList` e `ScaleSelector` entram na lista de componentes base. Edição do
  `AGENTS.md` é commit `docs(claude)` separado.

### 10.8 Ordem de implementação e commits

Ordem: engine → data → health → ui → app → i18n.

1. `feat(engine)`: `navigation.ts`, `selection.ts`, `isAnswerValid` + `questionnaireFlow.test.ts`.
2. `feat(engine)`: `edit.ts`, seleção vazia, `MIN_PLAN_QUESTS` + `planEdit.test.ts`.
3. `feat(engine)`: `obstacles.ts`, tipos, `DEFAULT_OBSTACLE_CUE` + `obstacles.test.ts`.
4. `feat(engine)`: `formatClock`, `HEALTH_BASELINE_DAYS`, `SLEEP_MEDIAN_DAYS` + `calendar.test.ts`.
5. `feat(data)`: `0005` + rascunho no `AnswersRepository` + testes.
6. `feat(data)`: `insertProgram` + `OnboardingRepository` + testes.
7. `feat(health)`: `avgSleepHours` + cenário por variável de ambiente + testes.
8. `feat(ui)`: `Screen.footer`, `ChoiceList`, `ScaleSelector`, `RadarChart`, tokens.
9. `feat(app)`: store, hooks, `toErrorCode`, rotas e gate.
10. `feat(i18n)`: chaves novas + `engineKeys.test.ts`.
11. `docs(docs)`: `ARCHITECTURE.md`; `docs(claude)`: `AGENTS.md`.
12. `docs(features)`: `onboarding-questionnaire`.

**Arquivos do épico sem commit que esta feature altera.** Estes já estão modificados (`M`) ou não
rastreados (`??`) pelo épico `rules-engine` e entram nos commits dele pelos snapshots de
`.context/split-rules-engine/` (`SHARED.txt`). O que a F2 mudar fica no working tree e entra nos commits da
F2, por cima dos do épico:

| Arquivo | Estado hoje | O que a F2 muda |
|---------|-------------|-----------------|
| `src/engine/types.ts` | `M` (épico, em `SHARED.txt`) | + 3 tipos |
| `src/engine/constants.ts` | `M` (épico, em `SHARED.txt`) | + 4 constantes |
| `src/engine/calendar.ts` | `??` (épico, em `SHARED.txt`) | + `formatClock` |
| `src/engine/__tests__/calendar.test.ts` | `??` (épico, em `SHARED.txt`) | + testes |
| `src/engine/planner/index.ts`, `context.ts`, `select.ts` | `??` (planner) | exports, seleção vazia, export de `dropEnvironmentWithoutVice` |
| `src/data/migrations/index.ts` | `M` (épico, em `SHARED.txt`) | + `0005` |
| `src/data/__tests__/migrations.test.ts` | `M` (épico, em `SHARED.txt`) | + testes da `0005` |
| `src/data/repositories/ProgramRepository.ts` | `??` (épico, em `SHARED.txt`) | `insertProgram` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` (épico, em `SHARED.txt`) | chaves novas |
| `src/i18n/__tests__/engineKeys.test.ts` | `M` (épico, em `SHARED.txt`) | checagens novas |
| `docs/ARCHITECTURE.md` | `M` (épico, em `SHARED.txt`) | linha da `answers` |

O `/develop` não deve regravar os snapshots `planner` nem `progression-xp`: eles guardam o estado do épico
antes da F2. O `/review` monta os commits do épico pelos snapshots e os da F2 pelo diff do working tree contra
eles.

Arquivos novos da F2 (sem conflito): `src/engine/questionnaire/{navigation,selection}.ts`,
`src/engine/planner/{edit,obstacles}.ts`, os 3 testes novos do motor, `0005_answers_draft.ts`,
`OnboardingRepository.ts` e o teste, `src/ui/components/{ChoiceList,ScaleSelector,RadarChart}.tsx`,
`app/(onboarding)/*`, `src/features/onboarding/*`, `src/features/app/localDate.ts`, `src/state/onboarding.ts`.

Arquivos já commitados que a F2 altera: `src/engine/questionnaire/{index,validate}.ts`,
`AnswersRepository.ts` e o teste, `src/health/{types,MockHealthProvider,index}.ts` e o teste,
`src/ui/components/Screen.tsx`, `src/ui/index.ts`, `src/ui/tokens.ts`, `app/index.tsx`, `app/_layout.tsx`,
`src/features/app/toErrorCode.ts`, `AGENTS.md`.

### 10.9 Pontos de extensão para as features seguintes

- F3: a frase do card sai de `ifThen.sentence` com `ifThen.anchors.<anchor>` e `quests.<id>.action`;
  `obstaclePlan(questId, deriveSignals(answers))` recalcula o segundo se–então a partir de
  `AnswersRepository.getLatest()`. `formatClock` serve para os horários de sono.
- F5: `RadarChart` recebe `axes` com `highlighted`; a projeção tracejada do Dia 66 entra como prop nova lá.
- F7: refazer o questionário reaproveita `useQuestionnaire` e o `OnboardingRepository.complete`; o guard do
  layout do onboarding (D67) precisa abrir uma exceção.
- F9: `getHealthProvider()` troca o mock pelo HealthKit; a tela do Health não muda. Decidir se a janela
  exclui o dia de hoje (D63).

### 10.10 Pós-entrega e pendências manuais

O `/develop` não satisfaz estes itens e o `/test` não reprova por eles. O `/review` copia para
`docs/PENDING.md`.

- **P5 (nova). Fazer o onboarding no Expo Go.** Quando: depois do merge da F2 (cobre também P3 e P4, as
  aberturas depois das migrations `0003` e `0004`). Por quê: a `0005` roda no SQLite nativo pela primeira
  vez e a F2 é a primeira tela que grava programa no iPhone; safe area, gesto de voltar, radar nativo e
  "matar o app no meio" só existem lá. Como: `pnpm start`, ler o QR, responder até S5, fechar o Expo Go pelo
  seletor de apps, reabrir e conferir que volta em S6 com as respostas; terminar, trocar uma quest, confirmar
  e ver a aba Hoje; reabrir e conferir que não volta ao questionário. Não precisa de backup: a `0005` só
  acrescenta coluna com default e índice.
- **P1 (continua).** Transcrição das gravações do Life Reset. Sem ela, o sinal de pronto das fixtures
  continua aberto também na F2.
- **Skills de design (continua).** O item "Copiar as skills globais `brainstorming`, `frontend-design` e
  `ui-ux-pro-max`" tinha "quando: antes da F2". A F2 seguiu sem elas por decisão do orquestrador; o
  `/review` atualiza o "quando" para "antes da próxima tela nova (F3)".

Nada a reinstalar, nenhuma permissão nova do iOS, nenhum backup. Rollback: reverter os commits; a coluna
`is_draft` e o programa gravado ficam sem leitor e não quebram a F0.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q49 | De onde sai o obstáculo de cada quest no plano para obstáculos? | (a) abstinência com D2 usa o gatilho e o substituto; as outras usam B3, depois D2, depois "sem tempo"; (b) só B3 para todas; (c) sem B3 e D2, nenhuma frase | (a). Usa os dois sinais que o § Recursos extras cita e dá a toda quest um segundo se–então, como o texto pede. O "sem tempo" vem do exemplo "Se eu chegar tarde". | "O obstáculo vem de D2 nas quests de abstinência (resposta: o substituto) e de B3, ou D2, nas outras (resposta: a versão mínima). Sem os dois, o obstáculo é falta de tempo." |
| Q50 | Com B3 = Lesão, a resposta também é a versão mínima? | (a) sim; (b) "descanso hoje" | (a). Uma resposta só, a do exemplo do PRODUCT-SPEC. As quests de impacto já saem pelo filtro de B4. (b) criaria uma resposta sem origem. | Definir a resposta para Lesão, se (b). |
| Q51 | Na revisão, dá para remover a base universal e o sono? Quantas quests no mínimo? | (a) qualquer quest sai, mínimo 1; (b) base e sono ficam, como no corte; (c) mínimo 4 (nível 1) | (a). O § Questionário diz que cada quest pode ser removida, e KB-3 põe a escolha com a pessoa. O mínimo de 1 só impede programa vazio. | "Na revisão, qualquer quest pode sair; o plano fica com pelo menos uma." |
| Q52 | A âncora escolhida na revisão reserva vaga antes das quests automáticas? | (a) não: ocupa vaga na vez dela e pode passar de 2; (b) sim: as automáticas se redistribuem | (a). Nenhuma mudança no motor, e mudar a âncora de uma quest não mexe na âncora das outras. A escolha explícita passa do limite de 2 só quando a pessoa quer. | "A âncora escolhida por você não conta no limite de 2 por âncora." |
| Q53 | Remover uma quest pode mudar os dias das quests que vêm depois? | (a) sim, a semana ainda não começou; (b) não: deslocamento pela ordem no catálogo | (a). Sem mudança no motor (R78 fica igual). A tela não mostra os dias, só a frequência. | Nenhuma. |
| Q54 | Remover ou trocar a última quest de vício tira o Ajustar o ambiente? | (a) remover tira, trocar mantém (a quest nova herda o passo); (b) os dois tiram; (c) nenhum tira | (a). Remover segue a regra do corte (Q24 e decisão 1 do review do planner). Na troca, o vício continua marcado e o ambiente ainda ajuda. | "Ajustar o ambiente sai quando a última quest de vício sai do plano." |
| Q55 | Quais âncoras a pessoa pode escolher ao editar? | (a) só as marcadas em S11; (b) as 8 | (a). S11 lista os momentos que acontecem todo dia (KB-1). Marcar uma âncora nova pede voltar a S11. | Nenhuma. |
| Q56 | O contrato de streak (Q38) entra no onboarding? | (a) não nesta entrega; (b) uma tela depois da revisão | (a). Fora do corte da spec. Efeito: até alguém escolher, nenhum marco de streak paga XP. | Se (b), acrescentar a escolha do contrato às telas finais do § Questionário. |
| Q57 | Trocas, remoções e âncoras editadas sobrevivem a fechar o app antes de confirmar? | (a) não, só as respostas; (b) sim, no rascunho | (a). A spec pede rascunho de respostas; a revisão é curta. Efeito: reabrir no meio da revisão volta ao plano sugerido. | Nenhuma. |

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| `DEFAULT_OBSTACLE_CUE` | `"no_time"` | Q49 |
| prioridade do obstáculo (sem constante) | substituto com D2 → B3 → D2 → padrão | Q49 |
| resposta para Lesão (sem constante) | versão mínima | Q50 |
| `MIN_PLAN_QUESTS` | 1 | Q51 |
| âncora escolhida (sem constante) | não reserva vaga | Q52 |
| `environment` na edição (sem constante) | sai ao remover a última de vício; fica na troca | Q54 |
