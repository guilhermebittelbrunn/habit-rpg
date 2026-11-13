# Plano: baseline-current-frequency (fatia 2 da engine-baseline-frequency: "você já faz isso?" por quest no plano)

Spec de origem: [`specs/engine-baseline-frequency.md`](../../../../specs/engine-baseline-frequency.md), § Proposta, fatia 2.
Roadmap F1, roda no Expo Go. A fatia 1 está em `main` (PR #4) e documentada em
[`docs/features/engine-baseline-frequency/`](../../engine-baseline-frequency/STATE.md).

Esta fatia usa o prefixo `BCF-` (`BCF-R` regras, `BCF-D` decisões, `BCF-Q` perguntas, `BCF-P` pendências, `BCF-T`
fluxos do `/test`), para não colidir com o `BF-` da fatia 1.

Plano escrito numa rodada autônoma do `/cycle`, sem o usuário na tela. Onde a spec e o PRODUCT-SPEC não decidem,
a escolha foi a que muda menos o plano de hoje; cada uma está marcada como **provisória** e volta como pergunta
(§ Perguntas em aberto).

---

## Etapa 1: análise

### 1. Contexto

**Resumo.** Na tela do plano se–então, cada quest de frequência variável ganha a pergunta "quantos dias por semana
você já faz isso?", com o valor sugerido já marcado; mudar a resposta refaz a frequência e os dias da semana 1 pela
regra da fatia 1.

**Problema** (spec, § Situação e fatia 2). A fatia 1 faz o treino partir dos dias que você já treina
(`weekFrequency` em `src/engine/planner/goals.ts:100`, com `TRAINING_QUESTS` em `src/engine/constants.ts:137`), mas
só para as seis quests de treino e só com o número de B2 ou do Apple Health. Quem já medita 5 dias por semana
recebe meditar em 3×, como quem nunca meditou. E quem treina 4 dias, mas faz flexões só 1, recebe flexões em 4×.

**Objetivos.**

1. No `if-then`, cada quest de frequência variável mostra quantos dias por semana você já faz aquilo, com o valor
   sugerido: nas quests de treino, os dias atuais da fatia 1 (`currentTrainingDays`, `src/engine/planner/training.ts:5`);
   nas outras, zero (spec, fatia 2).
2. Mudar o valor refaz a frequência e os dias da semana 1 pela mesma regra da fatia 1: a maior entre a regra da
   dose e os dias que você já faz, sem passar do alvo da quest nem dos dias disponíveis (BF-R6).
3. Sem nenhuma mudança na tela, o plano sai idêntico ao de hoje.
4. A resposta vale para a montagem do plano do onboarding (plano se–então, revisão do plano, resumo da jornada e
   confirmação) e chega ao programa salvo como a frequência e os dias da semana 1.

**Fora de escopo.**

- Regra nova do motor. A fatia só leva um dado novo (a resposta por quest) para a regra que já existe.
- Perguntar a frequência atual no questionário (spec, § Fora do corte).
- Quests de abstinência (`no_porn`, `no_alcohol`, `no_smoking`): continuam em 3× (BCF-D3, BCF-Q2).
- Quests que entram pela revisão semanal (sugestão ou troca): continuam com a sugestão da fatia 1
  (`applyReviewChoices`, `src/engine/progression/review.ts:369`).
- Mudar o programa em andamento. A resposta só existe durante o onboarding (BCF-D1).
- A pergunta na `plan-review` (a tela de troca e remoção) e no resumo da jornada. O resumo mostra o efeito, não
  a pergunta.
- Mudar a regra do recuo, a rampa da meta ou a subida dos dias (fatia 1, BF-R8 e BF-R9).

**Corte mínimo.** A pergunta no `if-then`, ligada à montagem do plano. É a fatia 2 inteira; ela não se divide em
algo menor que alguém use no dia seguinte.

**Camadas impactadas:** `engine` (resposta por quest na seleção, sugestão, validação, edição e o "pergunta ou
não" de cada quest), `data` (nada), `health` (nada), `ui` (nada: o `Chip` já existe), `app`/`features`
(`usePlanDraft`, seletor novo na feature de onboarding, `if-then`), `i18n` (textos da pergunta), `docs`
(`SCREENS.md`).

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências.**

| Feature | Estado | Relação |
| --- | --- | --- |
| `engine-baseline-frequency` (fatia 1) | em `main` (PR #4); `review` ainda `in-progress` no `STATE.md` dela, `test` done | `weekFrequency`, `currentTrainingDays`, `TRAINING_QUESTS`, `WeekOneDays` no `if-then`. Esta fatia parte desse código |
| `journey-summary` | em `main` (PR #4) | o resumo recompõe o plano pela seleção (`src/engine/planner/journey.ts:76`), então mostra o efeito sem mudança |
| `quantity-progress`, `art-today-states`, `art-character-identity`, `milestones-phases`, `art-milestones`, `app-icon-splash` | implementadas e não commitadas no working tree | dividem `src/engine/types.ts`, `src/engine/constants.ts`, `src/i18n/*` e `docs/SCREENS.md`. Nenhuma toca `src/engine/planner/`, `usePlanDraft.ts`, `PlanQuestCard.tsx` nem `app/(onboarding)/if-then.tsx` (conferido com `git status`) |
| `native-healthkit` (F9) | proposta | liga o ramo "Apple Health real" da sugestão; até lá a sugestão do treino vem de B2 |

**Muda regra do motor?** Não muda a fórmula. Muda o conjunto de quests que recebe "dias atuais": da lista de treino
para toda quest de frequência variável que a pessoa responder. O texto proposto ao PRODUCT-SPEC (item 3 do fim da
spec) fala só das quests de treino; o ajuste do texto vai para a BCF-Q1.

### 1.1 Fontes lidas

| Fonte | Lida | Uso |
| --- | --- | --- |
| `specs/engine-baseline-frequency.md` (fatia 2, nota da auditoria, riscos, perguntas, texto proposto) | sim | corte e valor sugerido |
| `docs/features/engine-baseline-frequency/` (`STATE.md`, `analyze/plan.md`; `handoff.md` e `review.md` pelo resumo do `STATE.md`) | sim | BF-R5, BF-R6, BF-D3, BF-Q1, BF-Q5 |
| `docs/PRODUCT-SPEC.md` § Visão geral (princípios), § Montagem do plano (nível de dose, distribuição), § Progressão semanal | sim | regra da dose, "Tudo editável depois", "Dados reais antes de respostas", abstinência em 3× |
| `docs/KNOWLEDGE-BASE.md` KB-1 a KB-14 | sim | KB-3 (hábito escolhido pela pessoa), KB-8 (dias fixos) |
| `AGENTS.md`, `docs/feature-analysis-guide.md`, `.claude/cycle-policy.md`, `.claude/rules/*` | sim | convenções e escada de decisão |
| `src/engine/planner/{goals,training,compose,context,edit,journey,schedule,index}.ts`, `src/engine/catalog/quests.ts` | sim | código que muda e quests elegíveis |
| `app/(onboarding)/if-then.tsx`, `plan-review.tsx`, `src/features/onboarding/{usePlanDraft,useJourneySummary,useConfirmOnboarding,useOnboardingInputs,PlanQuestCard,AnchorPicker,WeekOneDays}.ts(x)`, `src/state/onboarding.ts`, `src/features/backup/useRedoQuestionnaire.ts` | sim | onde a resposta vive e por onde passa |
| `docs/SCREENS.md` (`Plan`), `docs/design/README.md`, `docs/design/prototype/Plan.dc.html` | sim | o artboard não tem a pergunta |

Referências não lidas: nenhuma.

### 2. Dados (SQLite)

#### 2.1 Tabela e colunas

N/A. Nenhuma coluna nova.

#### 2.2 Migration

Nenhuma. A `0010` não é usada. `PRAGMA user_version`, `BACKUP_TABLES` e `BACKUP_UPGRADES` não mudam; o backup
continua no formato 9.

#### 2.3 Dados existentes e onde a resposta vive

A resposta por quest vive na seleção do plano em edição (`QuestSelection`, `src/engine/types.ts:259`), ao lado da
âncora escolhida (`anchor?`). A seleção fica na sessão do onboarding (`useOnboardingSession.selection`,
`src/state/onboarding.ts:16`) e chega ao `composePlan` na prévia, no resumo da jornada e na confirmação
(`src/features/onboarding/useConfirmOnboarding.ts:42`). O que vai para o banco é o efeito: a frequência e os dias
da semana 1, que o `OnboardingRepository.complete` já grava com o programa
(`src/data/repositories/OnboardingRepository.ts:19`).

| Alternativa | Sobrevive ao backup? | Ao "refazer o questionário"? | Raio |
| --- | --- | --- | --- |
| **Seleção da sessão (adotada)** | o efeito sim: semana 1 e dias estão no programa, que já vai no backup | a refação começa com rascunho vazio (`useRedoQuestionnaire.ts`, `saveDraft({})`) e uma sessão nova; a pergunta volta com a sugestão | só motor e feature |
| Resposta no `answers.payload` (JSON do questionário) | sim | não: a refação começa com respostas vazias do mesmo jeito | versão nova do questionário, `upgradeAnswers`, validação de respostas, `pruneHiddenAnswers` |
| Coluna nova em `program_quests` | sim | não se aplica: programa novo | migration `0010`, mapper, `BACKUP_TABLES`, `BACKUP_UPGRADES`, backup formato 10 |

As três alternativas dão o mesmo resultado no que importa (o programa salvo e o backup); a da sessão é a única sem
migration nem versão nova. Ninguém relê a resposta depois da confirmação: a revisão semanal parte da semana gravada.

| Dado | Depois da entrega |
| --- | --- |
| Programa em andamento | não muda. Para usar a pergunta, refazer o questionário (BCF-P1) |
| Respostas do questionário, backups e revisões gravadas | não mudam |
| Formato do export | igual (formato 9) |
| Sessão do onboarding fechada no meio (app fechado antes de confirmar) | a resposta se perde, como as âncoras e trocas da sessão hoje; volta a sugestão |

Mapeamento de cada campo à origem real:

| Campo | Origem |
| --- | --- |
| Valor sugerido no treino | `currentTrainingDays(input)`: Apple Health real, senão B2, senão 0 (BF-R5) |
| Valor sugerido nas outras quests | zero (spec, fatia 2) |
| Resposta da pessoa | `QuestSelection.currentDays` (novo), na sessão |
| Frequência e dias da semana 1 | `composePlan` → `PlannedQuest.frequency` e `days` → programa gravado |
| Limite das opções | `min(alvo da quest, dias disponíveis)`, o mesmo teto da `weekFrequency` (`goals.ts:110`) |

### 3. Contrato: tipos do motor

#### 3.1 Tipos alterados e novos

```ts
// src/engine/types.ts
export interface QuestSelection {
  questId: QuestId;
  step: PlanStep;
  score: number | null;
  anchor?: Anchor;
  /** Days a week the person said they already do the quest, during review; wins over the suggestion. */
  currentDays?: number;
}

/** The "do you already do this?" question of one quest in the plan. */
export interface CurrentDaysQuestion {
  /** The answer in effect: the person's, else the suggestion, never above `max`. */
  value: number;
  /** Highest option; the plan never starts above it, so it reads "or more". */
  max: number;
}
```

`PlannedQuest` e `Plan` não mudam. Por isso dados, backup, `journeySummary` e os builders de teste não precisam de
ajuste.

#### 3.2 Funções públicas novas ou alteradas

```ts
// src/engine/planner/training.ts
/** Quests whose week-1 frequency can start from the days the person already does them. */
export function asksCurrentDays(quest: Quest): boolean;
/** What the plan assumes before the person answers: the days already trained for workouts, else none. */
export function suggestedCurrentDays(quest: Quest, trainingDays: number): number;

// src/engine/planner/goals.ts (5º parâmetro opcional; as chamadas atuais não mudam)
export function weekFrequency(
  quest: Quest,
  dose: DoseLevel,
  availableDays: number,
  trainingDays: number,
  answeredDays?: number | null,
): number;

// src/engine/planner/edit.ts
/** The question for one planned quest; null when no answer could change its week-1 frequency. */
export function currentDaysQuestion(
  input: PlannerInput,
  plan: Plan,
  selection: readonly QuestSelection[],
  questId: QuestId,
): CurrentDaysQuestion | null;
export function setQuestCurrentDays(
  selection: readonly QuestSelection[],
  questId: QuestId,
  days: number,
): QuestSelection[];
```

`currentDaysQuestion` e `setQuestCurrentDays` ficam ao lado de `anchorOptions` e `setQuestAnchor`, que fazem o
mesmo papel para a âncora. A ordem dos imports evita ciclo: `training.ts` só importa `constants` e tipos;
`goals.ts` importa `training.ts`; `context.ts` importa `training.ts` (função) e `training.ts` importa `context.ts`
só como tipo; `edit.ts` importa os três.

#### 3.3 Quem quebra

| Arquivo | Uso | Ajuste |
| --- | --- | --- |
| `src/engine/planner/goals.ts:100` | `weekFrequency` filtra `TRAINING_QUESTS` | a sugestão sai para `suggestedCurrentDays`; o 5º parâmetro, quando vem, troca a sugestão |
| `src/engine/planner/compose.ts:38` | `weekFrequency(..., trainingDays)` | passa `item.currentDays ?? null` |
| `src/engine/planner/context.ts:67` (`validateSelection`) | não olha a resposta | recusa resposta fora de 0 a 7, não inteira, ou em quest que não pergunta |
| `src/engine/planner/index.ts` | exports | `currentDaysQuestion`, `setQuestCurrentDays`, `asksCurrentDays`, `suggestedCurrentDays` |
| `src/features/onboarding/usePlanDraft.ts` | `PlanDraftQuest` sem a pergunta | `currentDays` por quest e `setCurrentDays` |
| `app/(onboarding)/if-then.tsx` | card sem a pergunta | botão e seletor por quest |
| `src/engine/progression/review.ts:375` | `weekFrequency` com 4 argumentos | nenhum |
| `src/engine/__tests__/planner.test.ts:171-201,809-828` | `weekFrequency` com 4 argumentos | nenhum: o resultado sem o 5º é o de hoje |

`swapQuest` (`edit.ts:18`) monta o item novo sem `anchor` e, por consequência, sem `currentDays`: a quest nova não
foi perguntada. `setQuestAnchor` espalha o item e mantém a resposta. `removeQuest` tira o item inteiro. Nenhum
precisa mudar.

### 4. Motor

#### 4.1 Regras

| # | Regra | Origem | Constante | Teste (nome) |
| --- | --- | --- | --- | --- |
| BCF-R1 | A pergunta aparece nas quests de frequência variável do catálogo (início menor que o alvo), menos as de abstinência | spec, fatia 2 ("cada quest de frequência variável"); PRODUCT-SPEC § Visão geral ("abstinência começa em 3× por semana") e `goals.ts:107`. **Provisória** (BCF-Q2) | nenhuma; usa `quest.frequency` e `quest.substitute` | `currentDays.test.ts`: "pergunta nas quests de frequência variável: flexões, meditar, limite de jogos"; "não pergunta na base, no sono, em leitura nem nas quests de abstinência" |
| BCF-R2 | A pergunta some quando nenhuma resposta muda a frequência: a regra da dose já está no teto | consequência de BF-R6 (a resposta só sobe a frequência). **Provisória** (BCF-Q3) | `MIN_WEEKLY_FREQUENCY`, `DOSE_FREQUENCY_DELTA` (existentes) | "flexões no nível 4 começam no alvo e não perguntam" |
| BCF-R3 | O valor sugerido é o dos dias de treino nas quests de treino e zero nas outras | spec, fatia 2; BF-R5 para os dias de treino. Zero é **provisório** (BCF-Q1) | `DEFAULT_CURRENT_DAYS = 0` (nova); `TRAINING_QUESTS` (existente, provisória da fatia 1) | "a sugestão de flexões com 4 dias ou mais em B2 é 4"; "a sugestão de meditar é zero"; "com o provider simulado a sugestão do treino vem de B2" |
| BCF-R4 | Sem resposta, a frequência é a de hoje | consequência de BCF-R3: `max(dose, 0)` é a regra da dose | as mesmas | "sem resposta, a seleção sugerida monta o mesmo plano de antes" |
| BCF-R5 | Com resposta, a frequência da semana 1 é a maior entre a regra da dose e a resposta, sem passar do alvo nem dos dias disponíveis; a resposta troca a sugestão daquela quest | spec, fatia 2 ("pela mesma regra da fatia 1"); BF-R6; PRODUCT-SPEC § Visão geral ("Tudo editável depois"); KB-3 | `MIN_WEEKLY_FREQUENCY`, `DAYS_PER_WEEK` (existentes) | "meditar com 5 dias começa em 5×"; "meditar com 7 dias para no alvo de 6×"; "meditar com 0 dias fica em 3×, a regra da dose"; "flexões com 1 dia e 4 dias em B2 voltam a 2×, a regra da dose"; "o treino de força segue B2 quando só as flexões foram respondidas" |
| BCF-R6 | Os dias da semana 1 saem da frequência nova pela distribuição de sempre | PRODUCT-SPEC § Montagem do plano › Distribuição na semana; KB-8 | nenhuma (`spreadDays`) | "meditar com 5 dias ocupa 5 dias espaçados da semana 1" |
| BCF-R7 | As opções vão de 0 ao teto da quest; acima do teto vale o teto | BF-R6 ("quem já treina no alvo começa no alvo"); o rótulo "ou mais" é decisão de tela | nenhuma | "o teto da corrida é 3 e a sugestão de 4 dias aparece como 3" |
| BCF-R8 | A resposta é um inteiro de 0 a 7, numa quest da seleção que pergunta; o resto lança `INVALID_PLAN_INPUT` com `field: "selection"` | padrão de `setQuestAnchor` (`edit.ts:53`) e `validateSelection` (`context.ts:67`) | `DAYS_PER_WEEK` | "recusa resposta negativa, quebrada, acima de 7, em quest de abstinência ou fora da seleção" (os dois caminhos: `setQuestCurrentDays` e `composePlan`) |
| BCF-R9 | Trocar a quest apaga a resposta dela; mudar a âncora mantém | comportamento atual de `swapQuest` e `setQuestAnchor` | nenhuma | `planEdit.test.ts`: "a troca leva a quest nova sem resposta"; "mudar a âncora mantém a resposta" |

A fórmula da fatia 1 (BF-R6) continua a mesma: `max(regra da dose, dias atuais)`, entre 1 e o teto. A fatia muda
de onde vêm os "dias atuais" de cada quest.

#### 4.2 Pureza e determinismo

- Todas as funções novas são puras e recebem a seleção, o plano e a entrada do planner por parâmetro.
- A mesma seleção (com as mesmas respostas) monta sempre o mesmo plano.
- Efeito colateral conhecido: `composePlan` só gasta um deslocamento de distribuição (`spreadShift`,
  `compose.ts:39`) quando a quest fica abaixo dos dias disponíveis. Uma resposta que leva uma quest a 7×
  (sol, refeição, diário, limite de jogos, preparar o amanhã, caminhar depois da refeição) muda os dias das quests
  que vêm depois dela. A regra de distribuição não muda; o `/test` confere (BCF-T4) e o risco fica registrado.
- Sem efeito no corte de quests: o corte usa minutos por dia (`questMinutes`, `goals.ts:120`), que não dependem
  da frequência, e a seleção não é refeita ao responder.

#### 4.3 Catálogo

Nenhuma quest nova e nenhum campo novo. Quests que perguntam (16): `morning_sunlight`, `push_ups`, `sit_ups`,
`strength_training`, `walk_run`, `cycling`, `stretching`, `balanced_meal`, `meditate`, `journal`, `reach_out`,
`gaming_limit`, `prepare_tomorrow`, `study`, `post_meal_walk`, `kindness`. Ficam de fora a base (`water`,
`social_media`), o sono, `phone_out_of_bedroom`, `steps`, `breathing`, `gratitude`, `plan_day`, `reading`,
`focus_block`, `environment` e `values_review` (início igual ao alvo) e as três de abstinência.

#### 4.4 Erros

Nenhum código novo. `INVALID_PLAN_INPUT` já tem texto em `errors.INVALID_PLAN_INPUT` e a tela já mostra
`draft.editErrorCode` (`if-then.tsx:36`).

### 5. Telas

#### 5.1 Rotas

Sem rota nova. Muda `app/(onboarding)/if-then.tsx`.

#### 5.2 Dados na tela

`usePlanDraft` (`src/features/onboarding/usePlanDraft.ts`):

- `PlanDraftQuest.currentDays: CurrentDaysQuestion | null`, calculado em `compose` por
  `currentDaysQuestion(inputs.planner, plan, selection, planned.questId)`, como `alternatives` e `canRemove` já são.
- `ReadyPlanDraft.setCurrentDays(questId, days)`, pelo mesmo `edit` de `setAnchor`, que guarda a seleção na sessão
  e mostra o `editErrorCode` se o motor recusar.
- Responder marca o plano como editado (`isEdited`), e a `plan-review` passa a mostrar "Restaurar o plano sugerido",
  que volta todas as respostas para a sugestão. É o comportamento das âncoras hoje.

Nenhum hook novo; `useJourneySummary` e `useConfirmOnboarding` já recebem a seleção.

#### 5.3 Componentes e estados

Bloco a bloco do artboard `Plan` (`docs/design/prototype/Plan.dc.html`):

| Bloco do artboard | Componente | Muda? |
| --- | --- | --- |
| Título e texto de abertura | `IllustratedScreen` + `AppText` | não |
| Card da quest: frequência (`{{r.target}}`), nome, frase se–então | `PlanQuestCard` (`caption`, `name`, `sentence`) | não; a legenda "N× por semana" muda com a resposta |
| Dias da semana 1 | `WeekOneDays` (fatia 1) | não; a fileira muda com a resposta |
| "Você já faz isso?" | não existe no artboard | **novo**: `Button variant="secondary"` com a resposta atual no rótulo, que abre o `CurrentDaysPicker` (novo, `src/features/onboarding/CurrentDaysPicker.tsx`), dentro do `children` do `PlanQuestCard`, antes do "Mudar o momento" |
| Mudar âncora | `Button` + `AnchorPicker` | não |

Sem artboard, a tela segue os padrões do `SCREENS.md` (README do design, § Ordem de autoridade) e repete o padrão
que o card já usa para a âncora: um botão secundário que abre uma fileira de `Chip` como rádio.

`CurrentDaysPicker`: mesmo formato do `AnchorPicker` (`View` com `accessibilityRole="radiogroup"` e um `Chip` por
opção com `accessibilityRole="radio"`), com as opções de 0 a `max`. Acima da fileira, a pergunta
(`ifThen.currentDays.question`) e a explicação curta (`ifThen.currentDays.hint`). A última opção lê "N+" e, no
leitor de tela, "N dias por semana ou mais". Escolher fecha o seletor, como o `AnchorPicker` faz.

Estado da tela: o `if-then` ganha um `useState<QuestId | null>` para o seletor aberto, separado do `editing` da
âncora. Quest com `currentDays === null` não mostra o botão. Carregando e erro continuam os da tela.

Toque repetido: escolher a mesma opção de novo grava o mesmo valor; nada é salvo no banco aqui. Telas pequenas: com
o teto 7, a fileira tem 8 chips de 44 pt de largura mínima e quebra em duas linhas no iPhone SE (375 pt); o `/test`
confere (BCF-T6).

Direção visual: repete o padrão do seletor de âncora no mesmo card. A skill `brainstorming` não se aplica a um
padrão que o app já tem.

#### 5.4 i18n e acessibilidade

- O botão diz a resposta atual ("Já faço isso: 2 dias por semana"); o `accessibilityLabel` junta a quest e a
  resposta ("Flexões, já faço isso: 2 dias por semana. Mudar a resposta").
- Cada chip tem rótulo curto ("0", "1", "4+") e `accessibilityLabel` completo com a quest.
- Os números dos chips passam pelo i18n, como todo texto visível.

### 6. Saúde, notificações e privacidade

- Leitura: nenhuma nova. A sugestão do treino usa o que a fatia 1 já lê (`workoutsPerWeek` de 30 dias).
- Caminho degradado, conferido contra a fatia 1 (BF-R5, BF-D3): com o `MockHealthProvider` (fonte `simulated`), o
  número simulado não entra na sugestão; vale B2. Sem B2 (Saúde fora de A2), a sugestão do treino é 0. Os cenários
  `typical`, `noData` e `denied` dão a mesma sugestão. A resposta da pessoa, quando existe, vale em todos eles.
- Depois da F9: com Apple Health real, a sugestão do treino passa a vir dos treinos medidos. Se a pessoa mudar o
  valor, a resposta dela vale para aquela quest (BCF-D4, BCF-Q4).
- Notificações: mais dias na semana 1 geram mais lembretes diários; o corte de 64 por prioridade já cuida
  (`MAX_SCHEDULED_REMINDERS`). A confirmação já chama `requestReminderSync()` (`useConfirmOnboarding.ts:57`).
- Nada sai do aparelho.

### 7. Testes

| Nível | Arquivo | O que prova |
| --- | --- | --- |
| Motor | `src/engine/__tests__/currentDays.test.ts` (novo) | BCF-R1, BCF-R2, BCF-R3, BCF-R4, BCF-R5, BCF-R6, BCF-R7, BCF-R8 |
| Motor | `planEdit.test.ts` | BCF-R8 pelo `setQuestCurrentDays`; BCF-R9 |
| Motor | `journey.test.ts` | "o resumo da jornada usa a resposta: meditar com 5 dias aparece em 5× no plano do resumo" |
| Motor | `planner.test.ts` | sem mudança; os testes de `weekFrequency` com 4 argumentos provam que a regra da fatia 1 não mudou |
| i18n | `parity.test.ts`; `src/i18n/__tests__/currentDaysTexts.test.ts` (novo) | paridade; plural de 0, 1 e N no rótulo do botão e nos chips, nos dois idiomas |

Teste novo de i18n em arquivo próprio para não disputar o `plurals.test.ts`, que outra feature do working tree
alterou.

Casos de referência: as fixtures `life-reset-run-1/2` ainda não existem (`docs/PENDING.md`, "Transcrever as
gravações 1 e 2"). Quando existirem, nada muda nelas: sem resposta, o plano é o mesmo (BCF-R4).

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, `pnpm web`, saúde simulada `typical` (o padrão, cerca de 3 treinos
por semana simulados). Respostas base: as de BF-T2 da fatia 1 (Saúde como área 1, B1 "Ganhar força", B5 Academia,
S8 Gradual, S6 "Preciso de estrutura", S7 7), com B2 "1 dia" e Mente como segunda área, para ter meditar no plano.

| # | Fluxo | Como produzir | Esperado |
| --- | --- | --- | --- |
| BCF-T1 | Sugestão | respostas base | Treino de força com "Já faço isso: 1 dia por semana" e legenda 2× (regra da dose), não 3× (o simulado não vence B2); meditar com "Já faço isso: ainda não" e 3× |
| BCF-T2 | Mudar o treino | abrir a pergunta do treino de força e escolher "4+" | Legenda "4× por semana", fileira com 4 dias marcados, botão "Já faço isso: 4 dias ou mais" |
| BCF-T3 | Mudar outra quest | abrir a pergunta de meditar e escolher 5 | Legenda "5× por semana", 5 dias marcados; escolher 0 volta a 3× |
| BCF-T4 | Quest a 7× | plano com uma quest de alvo 7 (sol pela manhã, com Descanso em A2) e resposta 7 | A quest fica em 7×; registrar se os dias das quests seguintes mudaram (efeito do deslocamento, §4.2) |
| BCF-T5 | Quests sem a pergunta | plano com água, limite de redes, acordar e uma de abstinência (Vícios em A2) | Nenhum botão "Já faço isso" nelas |
| BCF-T6 | iPhone SE | BCF-T3 a 375 × 667 com a pergunta de uma quest de teto 7 aberta | Chips com área de toque de 44 pt; a fileira quebra sem cortar o "7+" |
| BCF-T7 | Revisão do plano | depois de BCF-T2, "Revisar o plano" | "Restaurar o plano sugerido" aparece; trocar o treino de força leva a quest nova sem resposta; restaurar volta o treino a 2× |
| BCF-T8 | Voltar | da `plan-review` voltar ao `if-then` | A resposta continua marcada |
| BCF-T9 | Resumo e confirmação | BCF-T3 até o fim do onboarding | "Sua semana 1" mostra meditar em 5 dias; a Hoje mostra meditar nos dias marcados da semana 1 |
| BCF-T10 | Idioma e leitor de tela | en nas telas de BCF-T1 a BCF-T3; inspecionar `aria-label` e `role` | Textos em inglês; botão com a quest e a resposta; chips como `radio` dentro de `radiogroup` |

Só no iPhone (🔒, roteiro manual): o seletor com o texto grande do iOS; o VoiceOver lendo os chips como rádio; a
sugestão do treino vindo dos treinos medidos (só existe com o HealthKit da F9).

### 9. Critérios de aceite (resumo para o `/test`)

- Sem tocar na pergunta, o plano sai igual ao de hoje em todas as quests.
- B2 "1 dia" com saúde simulada: o treino de força sugere 1 e fica em 2×.
- Meditar com 5 dias: 5×; com 7 dias: 6× (alvo); com 0: 3×.
- Flexões com 1 dia e B2 "4 dias ou mais": 2×, e o treino de força continua em 4×.
- Corrida com B2 "4 dias ou mais": opções de 0 a 3, e o 3 aparece marcado como "3+".
- Água, limite de redes, acordar, dormir, leitura e as quests de abstinência não perguntam.
- Flexões no nível de dose 4 não perguntam (a dose já leva ao alvo).
- Trocar a quest apaga a resposta; mudar a âncora mantém; restaurar volta à sugestão.
- O resumo da jornada e o programa salvo usam a resposta.
- Resposta inválida que chegue ao motor lança `INVALID_PLAN_INPUT` e a tela mostra o texto do erro nos dois idiomas.

---

## Etapa 2: blueprint técnico

### 10.1 Árvore de arquivos

```
src/engine/
  types.ts                         ← QuestSelection.currentDays, CurrentDaysQuestion   [compartilhado no working tree]
  constants.ts                     ← DEFAULT_CURRENT_DAYS                               [compartilhado no working tree]
  planner/training.ts              ← asksCurrentDays, suggestedCurrentDays
  planner/goals.ts                 ← weekFrequency com answeredDays
  planner/compose.ts               ← passa item.currentDays
  planner/context.ts               ← validateSelection valida a resposta
  planner/edit.ts                  ← currentDaysQuestion, setQuestCurrentDays
  planner/index.ts                 ← exports
  __tests__/currentDays.test.ts    ← NOVO
  __tests__/planEdit.test.ts       ← BCF-R8, BCF-R9
  __tests__/journey.test.ts        ← resumo com a resposta
src/features/onboarding/
  usePlanDraft.ts                  ← currentDays por quest, setCurrentDays
  CurrentDaysPicker.tsx            ← NOVO
app/(onboarding)/if-then.tsx       ← botão e seletor
src/i18n/pt-BR.ts, en.ts           ← ifThen.currentDays.*                               [compartilhado no working tree]
src/i18n/__tests__/currentDaysTexts.test.ts ← NOVO
docs/SCREENS.md                    ← linha Plan                                         [compartilhado no working tree]
```

Sem arquivo em `src/data`, `src/health` ou `src/ui`.

### 10.2 Constante

```ts
// src/engine/constants.ts, junto de TRAINING_QUESTS
/** Days a week assumed for a habit the person did not report: none, so the dose rule alone sets week 1. */
export const DEFAULT_CURRENT_DAYS = 0;
```

**Provisória** (BCF-Q1). O comentário diz a regra e não cita plano nem spec (`.claude/rules/code-comments.md`).
Edição em bloco próprio: `constants.ts` está alterado por outras features no working tree.

### 10.3 Motor

```ts
// src/engine/planner/training.ts
import { DAYS_PER_WEEK, DEFAULT_CURRENT_DAYS, TRAINING_DAYS_PER_WEEK, TRAINING_QUESTS } from "../constants";
import type { Quest } from "../types";
import type { PlannerInput } from "./context";

// Abstinence quests start at the catalog frequency whatever the person does today.
export function asksCurrentDays(quest: Quest): boolean {
  return !quest.substitute && quest.frequency.start < quest.frequency.target;
}

export function suggestedCurrentDays(quest: Quest, trainingDays: number): number {
  return TRAINING_QUESTS.includes(quest.id) ? trainingDays : DEFAULT_CURRENT_DAYS;
}
```

```diff
// src/engine/planner/goals.ts
 export function weekFrequency(
   quest: Quest,
   dose: DoseLevel,
   availableDays: number,
   trainingDays: number,
+  answeredDays: number | null = null,
 ): number {
   if (isBaseQuest(quest)) return DAYS_PER_WEEK;
   if (quest.substitute) return quest.frequency.start;
   const byDose = quest.frequency.start + DOSE_FREQUENCY_DELTA[dose];
-  const adjusted = TRAINING_QUESTS.includes(quest.id) ? Math.max(byDose, trainingDays) : byDose;
+  const adjusted = Math.max(byDose, answeredDays ?? suggestedCurrentDays(quest, trainingDays));
   const ceiling = Math.min(quest.frequency.target, availableDays);
   return Math.max(MIN_WEEKLY_FREQUENCY, Math.min(ceiling, adjusted));
 }
```

Sem `answeredDays`, o resultado é o de hoje: fora do treino, `max(byDose, 0)` é `byDose`, porque `byDose` nunca é
negativo (início ≥ 1 e ajuste ≥ −1). O JSDoc da função passa a dizer "raised to the days the person already does
the quest".

```diff
// src/engine/planner/compose.ts
-    const frequency = weekFrequency(quest, doseLevel, available.length, trainingDays);
+    const frequency = weekFrequency(quest, doseLevel, available.length, trainingDays, item.currentDays ?? null);
```

```diff
// src/engine/planner/context.ts (validateSelection, dentro do laço)
+    if (item.currentDays !== undefined && !isValidCurrentDays(quest, item.currentDays)) throw invalidSelection();

+function isValidCurrentDays(quest: Quest, days: number): boolean {
+  return asksCurrentDays(quest) && Number.isInteger(days) && days >= 0 && days <= DAYS_PER_WEEK;
+}
```

`isValidCurrentDays` pode ser exportada de `context.ts` para o `edit.ts` usar, sem repetir a condição.

```ts
// src/engine/planner/edit.ts
export function currentDaysQuestion(
  input: PlannerInput,
  plan: Plan,
  selection: readonly QuestSelection[],
  questId: QuestId,
): CurrentDaysQuestion | null {
  const quest = questById(questId);
  if (!asksCurrentDays(quest)) return null;
  const available = availableDays(quest, plan.startDate).length;
  const max = Math.min(quest.frequency.target, available);
  if (max <= weekFrequency(quest, plan.doseLevel, available, 0, 0)) return null;
  const answered = selection.find((item) => item.questId === questId)?.currentDays;
  const value = answered ?? suggestedCurrentDays(quest, currentTrainingDays(input));
  return { value: Math.min(value, max), max };
}

export function setQuestCurrentDays(
  selection: readonly QuestSelection[],
  questId: QuestId,
  days: number,
): QuestSelection[] {
  if (!hasQuest(selection, questId) || !isValidCurrentDays(questById(questId), days)) throw invalidSelection();
  return selection.map((item) => (item.questId === questId ? { ...item, currentDays: days } : item));
}
```

`weekFrequency(quest, dose, available, 0, 0)` é o piso da regra da dose sozinha. Se ele já alcança o teto, nenhuma
resposta muda a semana 1 (BCF-R2).

```diff
// src/engine/planner/index.ts
-export { anchorOptions, canRemoveQuest, removeQuest, setQuestAnchor, swapQuest } from "./edit";
+export {
+  anchorOptions,
+  canRemoveQuest,
+  currentDaysQuestion,
+  removeQuest,
+  setQuestAnchor,
+  setQuestCurrentDays,
+  swapQuest,
+} from "./edit";
-export { currentTrainingDays } from "./training";
+export { asksCurrentDays, currentTrainingDays, suggestedCurrentDays } from "./training";
```

### 10.4 Feature

```diff
// src/features/onboarding/usePlanDraft.ts
 export interface PlanDraftQuest {
   planned: PlannedQuest;
   ...
   canRemove: boolean;
+  /** "Do you already do this?"; null when the quest does not ask. */
+  currentDays: CurrentDaysQuestion | null;
 }

 export interface ReadyPlanDraft {
   ...
   setAnchor(questId: QuestId, anchor: Anchor): void;
+  setCurrentDays(questId: QuestId, days: number): void;
   restore(): void;
 }

 // compose()
     const quests = plan.quests.map((planned) => ({
       ...
       canRemove: canRemoveQuest(selection, planned.questId),
+      currentDays: currentDaysQuestion(inputs.planner, plan, selection, planned.questId),
     }));

 // retorno
+    setCurrentDays: (questId, days) => edit(() => setQuestCurrentDays(selection, questId, days)),
```

```tsx
// src/features/onboarding/CurrentDaysPicker.tsx
export interface CurrentDaysPickerProps {
  max: number;
  value: number;
  labelOf: (days: number) => string;
  accessibilityLabelOf: (days: number) => string;
  onSelect: (days: number) => void;
}

/** Options from 0 to `max`, one radio chip each. */
export function CurrentDaysPicker(props: CurrentDaysPickerProps) {
  // Array.from({ length: max + 1 }, (_, days) => days) → Chip com selected={days === value},
  // accessibilityRole="radio"; View com accessibilityRole="radiogroup" e o estilo row do AnchorPicker.
}
```

```diff
// app/(onboarding)/if-then.tsx
+  const [answering, setAnswering] = useState<QuestId | null>(null);
 ...
-      {draft.quests.map(({ planned }) => {
+      {draft.quests.map(({ planned, currentDays }) => {
 ...
           >
+            {currentDays ? (
+              <Button
+                variant="secondary"
+                label={currentDaysLabel(currentDays)}
+                accessibilityLabel={t("ifThen.currentDays.buttonA11y", { quest: name, answer: currentDaysLabel(currentDays) })}
+                onPress={() => setAnswering(answering === planned.questId ? null : planned.questId)}
+              />
+            ) : null}
+            {currentDays && answering === planned.questId ? (
+              <>
+                <AppText>{t("ifThen.currentDays.question")}</AppText>
+                <AppText variant="label" tone="muted">{t("ifThen.currentDays.hint", { count: currentDays.max })}</AppText>
+                <CurrentDaysPicker
+                  max={currentDays.max}
+                  value={currentDays.value}
+                  labelOf={(days) => days === currentDays.max ? t("ifThen.currentDays.optionAtLeast", { count: days }) : t("ifThen.currentDays.option", { count: days })}
+                  accessibilityLabelOf={...optionA11y / optionAtLeastA11y com quest e count}
+                  onSelect={(days) => { draft.setCurrentDays(planned.questId, days); setAnswering(null); }}
+                />
+              </>
+            ) : null}
             {canChangeAnchor ? (
```

`currentDaysLabel(question)`: `question.value === question.max` → `t("ifThen.currentDays.buttonAtLeast", { count })`,
senão `t("ifThen.currentDays.button", { count })` (plural com `_zero`). Se a montagem dos rótulos crescer, o
desenvolvedor pode levá-la para `usePlanText`, que já monta os textos do plano.

### 10.5 i18n

```
ifThen.currentDays.button_zero        "Já faço isso: ainda não"                         / "Already doing it: not yet"
ifThen.currentDays.button_one         "Já faço isso: {{count}} dia por semana"          / "Already doing it: {{count}} day a week"
ifThen.currentDays.button_other       "Já faço isso: {{count}} dias por semana"         / "Already doing it: {{count}} days a week"
ifThen.currentDays.buttonAtLeast      "Já faço isso: {{count}} dias ou mais"            / "Already doing it: {{count}} days or more"
ifThen.currentDays.buttonA11y         "{{quest}}, {{answer}}. Mudar a resposta"         / "{{quest}}, {{answer}}. Change the answer"
ifThen.currentDays.question           "Quantos dias por semana você já faz isso?"       / "How many days a week do you already do this?"
ifThen.currentDays.hint               "A semana 1 parte do que você já faz, até {{count}}× por semana."
                                      / "Week 1 starts from what you already do, up to {{count}}× a week."
ifThen.currentDays.option             "{{count}}"                                       / "{{count}}"
ifThen.currentDays.optionAtLeast      "{{count}}+"                                      / "{{count}}+"
ifThen.currentDays.optionA11y_zero    "{{quest}}: ainda não faço"                       / "{{quest}}: not yet"
ifThen.currentDays.optionA11y_one     "{{quest}}: {{count}} dia por semana"             / "{{quest}}: {{count}} day a week"
ifThen.currentDays.optionA11y_other   "{{quest}}: {{count}} dias por semana"            / "{{quest}}: {{count}} days a week"
ifThen.currentDays.optionAtLeastA11y  "{{quest}}: {{count}} dias por semana ou mais"    / "{{quest}}: {{count}} days a week or more"
```

Em en, o i18next usa `_zero` quando `count` é 0 e a chave existe, como em `today.header.streakA11y_zero`. Rodar
`/i18n-sync`. Edição em bloco próprio dentro de `ifThen` nos dois arquivos: `pt-BR.ts` e `en.ts` estão alterados por
outras features no working tree.

### 10.6 SCREENS.md

Na linha `Plan`, acrescentar: "e, em cada quest de frequência variável, a pergunta 'você já faz isso?' com o valor
sugerido, que refaz a frequência e os dias da semana 1 (só no `if-then`)". A coluna Spec já cita
`engine-baseline-frequency`. Edição pontual: o arquivo está alterado por outras features.

### 10.7 Ordem de implementação e de commit

1. `engine`: `feat(engine): start each habit from the days already done` (tipos, constante, `training.ts`,
   `goals.ts`, `compose.ts`, `context.ts`, `edit.ts`, `index.ts` e os testes de motor).
2. `data`: N/A.
3. `health`: N/A.
4. `ui`: N/A.
5. `app`: `feat(app): ask in the plan how many days each habit is already done` (`usePlanDraft`,
   `CurrentDaysPicker`, `if-then`).
6. `i18n`: `feat(i18n): add the current days question to the plan` (chaves e teste de plural).
7. `docs`: `docs(docs): describe the current days question on the plan screen` (`SCREENS.md`). Por último,
   `docs(features): baseline-current-frequency`.

`pnpm gates` no fim.

### 10.8 Pendências manuais (pós-entrega, para o `docs/PENDING.md`)

| # | Pendência | Quando |
| --- | --- | --- |
| BCF-P1 | Opcional: refazer o questionário (Ajustes → Refazer) para o programa em curso partir dos dias que você já faz em cada hábito. Sem refazer, nada muda no programa atual | depois de abrir a versão nova |
| BCF-P2 | Conferir no iPhone, com texto grande, o seletor de dias no card do plano e o VoiceOver lendo os chips como rádio (🔒) | depois de abrir no Expo Go |
| BCF-P3 | Na F9 (`native-healthkit`): conferir que a sugestão do treino vem dos treinos medidos e decidir se eles vencem uma resposta mudada pela pessoa (BCF-Q4) | na F9 |

Sem migration, sem backup antes. Reverter os commits basta: nada fica gravado além da semana 1 do programa, que já
existe hoje.

---

## Decisões tomadas neste plano

| # | Decisão | Alternativas | Por quê |
| --- | --- | --- | --- |
| BCF-D1 | A resposta vive na seleção da sessão (`QuestSelection.currentDays`); só o efeito vai para o banco | `answers.payload` com versão nova do questionário; coluna em `program_quests` com migration `0010` | Menor raio. O backup já leva o efeito (semana 1 do programa), e a refação começa com rascunho vazio em qualquer alternativa. Mesmo padrão da âncora escolhida no plano |
| BCF-D2 | `weekFrequency` ganha um 5º parâmetro opcional em vez de mudar o 4º | trocar `trainingDays` por "dias atuais da quest" em toda chamada | As chamadas e os testes atuais ficam iguais; a regra da fatia 1 não muda e o teste dela continua provando isso |
| BCF-D3 | Abstinência não pergunta | perguntar em todas as de frequência variável | PRODUCT-SPEC § Visão geral diz que a abstinência começa em 3×, e `weekFrequency` já ignora a dose nelas (`goals.ts:107`). Muda menos o plano |
| BCF-D4 | A resposta mudada pela pessoa vence a sugestão, inclusive a dos treinos medidos | treinos medidos vencendo sempre | A spec diz que mudar o valor refaz a frequência. Até a F9 não há dado medido, então o plano de hoje não muda |
| BCF-D5 | A resposta só sobe a frequência; abaixo da regra da dose vale a dose | a resposta baixar a frequência | É a fórmula da fatia 1 (`max`). Nada começa abaixo do plano de hoje |
| BCF-D6 | A pergunta só aparece no `if-then`, recolhida atrás de um botão com a resposta | sempre aberta; também na `plan-review` | O `if-then` é a tela "Plan" com a frequência e os dias; o padrão do botão que abre chips já existe no card (âncora); sempre aberta, a tela cresce uma fileira de chips por quest |
| BCF-D7 | Opções de 0 ao teto da quest, com a última como "N+" | 0 a 7 em toda quest | Acima do teto o plano não muda; mostrar 5 numa quest de alvo 4 levaria a uma escolha sem efeito |

## Perguntas em aberto

Cada item traz a opção adotada para o ciclo seguir sem parar.

- **BCF-Q1. Aprovar a extensão do texto proposto ao PRODUCT-SPEC (item 3 do fim da spec) para todo hábito de
  frequência variável?** A fatia 1 ainda espera a BF-Q1 (texto ao PRODUCT-SPEC e KB-15). Proposta para o
  parágrafo "Frequência de partida", acrescentando ao fim: "No plano se–então, cada quest de frequência variável,
  menos as de abstinência, pergunta quantos dias por semana você já faz aquilo. O valor sugerido é o dos dias de
  treino nas quests de treino e zero nas outras. Com a resposta, a frequência inicial é a maior entre a da tabela
  acima e a resposta, sem passar do alvo da quest." Opções: aprovar como está; aprovar com outro valor sugerido
  para os hábitos fora do treino; manter a pergunta só no treino. **Adotada:** implementar como provisório, com
  `DEFAULT_CURRENT_DAYS = 0` e a lista de BCF-R1 marcadas como provisórias. Por quê: o valor zero vem da spec e
  deixa o plano de hoje igual quando ninguém responde. Recomendação: aprovar junto com a BF-Q1.
- **BCF-Q2. Quais quests perguntam?** Opções: as de frequência variável menos abstinência (16); todas as de
  frequência variável (19, com abstinência); só as seis de treino; também tirar o limite de jogos, que é uma meta
  de "no máximo". **Adotada:** as 16. Por quê: a spec pede "cada quest de frequência variável"; a abstinência tem
  regra própria no PRODUCT-SPEC (começa em 3×). O limite de jogos fica porque "quantos dias você já fica dentro do
  limite" tem leitura direta e, sem resposta, nada muda.
- **BCF-Q3. Esconder a pergunta quando a dose já leva a quest ao teto?** Ex.: flexões no nível 4 começam em 4×
  (alvo). Opções: esconder; mostrar mesmo sem efeito. **Adotada:** esconder. Por quê: uma resposta que não muda nada
  confunde; quem já faz no alvo já começa no alvo.
- **BCF-Q4. Depois da F9, o treino medido vence a resposta mudada pela pessoa?** O PRODUCT-SPEC diz "o Apple
  Health vence o questionário quando os dois existem". Opções: a resposta vence (adotada); o medido vence e o botão
  some no treino quando há dado real. **Adotada:** a resposta vence. Por quê: a spec diz que mudar o valor refaz a
  frequência, a resposta é sobre uma quest específica e, até a F9, não existe dado medido. Fica em BCF-P3.
- **BCF-Q5. A resposta deve ser guardada para além do onboarding?** Ex.: para quests que entram pela revisão
  semanal ou para pré-preencher a refação do questionário. Opções: só na sessão (adotada); coluna nova com migration
  `0010`. **Adotada:** só na sessão. Por quê: a refação começa vazia de qualquer jeito, e as quests da revisão estão
  fora do corte da spec.
- **BCF-Q6. Uma resposta que leva uma quest a 7× pode mudar os dias das quests seguintes na semana 1** (o
  deslocamento de distribuição só conta para quest abaixo dos dias disponíveis, `compose.ts:39`). Opções: aceitar
  (adotada); fixar o deslocamento pela posição da quest, o que mudaria os dias de planos de hoje. **Adotada:**
  aceitar e medir no `/test` (BCF-T4). Por quê: a outra opção muda a distribuição de quem não responde nada.
