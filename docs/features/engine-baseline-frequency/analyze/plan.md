# Plano: engine-baseline-frequency (semana 1 a partir do que você já treina, dias e meta subindo separados)

Spec de origem: [`specs/engine-baseline-frequency.md`](../../../../specs/engine-baseline-frequency.md). Roadmap F1, roda
no Expo Go. Pesquisa: [`specs/research/exercise-frequency.md`](../../../../specs/research/exercise-frequency.md).

Decisões de entrada, vindas do orquestrador do `/cycle` e tomadas pelo usuário:

- Até a F9, a resposta de B2 vence o número simulado do `MockHealthProvider`. Com dado real do Apple Health, o
  Apple Health vence, como a spec pede.
- Depois da semana 4 da quest, dias e meta sobem juntos numa semana aprovada (comportamento de hoje).
- Antes disso, os dias sobem 1 por semana aprovada desde a primeira revisão e a meta fica na versão mínima. A base
  é a KB-15 proposta na spec (Kaushal e Rhodes, 2015), ainda não aplicada à `KNOWLEDGE-BASE.md`.

Esta feature entra **depois** da `questionnaire-v2`, na mesma branch, e divide com ela a versão 2 do questionário.
A conversão das respostas antigas de B2 entra no mesmo passo 1 de `ANSWERS_UPGRADES`
(`docs/features/questionnaire-v2/analyze/plan.md` §3.3). O `/develop` da `questionnaire-v2` já está em andamento
neste workspace (`src/engine/questionnaire/upgrade.ts` existe, sinais em lista em `signals.ts`); este plano parte
desse estado.

Numeração própria com prefixo `BF-` (`BF-R` regras, `BF-D` decisões, `BF-Q` perguntas, `BF-P` pendências, `BF-T`
fluxos do `/test`), para não colidir com `QV-*` e `JS-*`.

---

## Etapa 1: análise

### 1. Contexto

**Resumo.** B2 passa a perguntar quantos dias por semana você já se exercita; as quests de treino partem desse
número na semana 1; e, na revisão, os dias sobem desde a primeira semana aprovada enquanto a meta continua presa
à semana 4.

**Problema** (spec, § Situação). A frequência inicial sai do catálogo mais o ajuste do nível de dose
(`src/engine/planner/goals.ts:98-104`, `DOSE_FREQUENCY_DELTA` em `src/engine/constants.ts:126`). Quem treina 3 vezes
por semana e quem nunca treinou recebem o mesmo treino de força se tiverem a mesma dose. B2 só mexe no pilar Body
(`src/engine/profile/pillars.ts:80`) e no tipo Starter (`src/engine/profile/resetType.ts:12`). Na revisão, uma semana
aprovada só sobe alguma coisa a partir da semana 4 da quest (`src/engine/progression/review.ts:248` e `:274`), então
uma quest de 2× fica em 2× nas três primeiras semanas mesmo com 100%.

**Objetivos (fatia 1 da spec).**

1. B2 vira "Quantos dias por semana você se exercita hoje?", com 4 faixas: nenhum, 1, 2 ou 3, 4 ou mais. As faixas
   ocupam o lugar dos níveis atuais no pilar Body e no tipo Starter.
2. As quests de treino do pilar Body com frequência variável (flexões, abdominais, força, corrida, bike,
   alongamento) começam na maior frequência entre a regra atual e os dias que você já treina, sem passar do alvo
   da quest.
3. Os dias atuais vêm do Apple Health real quando há treinos medidos, e de B2 nos outros casos. Dado simulado
   não conta.
4. Numa semana aprovada (80% ou mais), a quest ganha 1 dia até o alvo de frequência desde a primeira revisão. A
   meta só dá passo a partir da semana 4 da quest. Vale para todas as quests de frequência variável, inclusive
   abstinência.
5. A revisão semanal diz, por quest, o que subiu: o dia novo (com o dia da semana), a meta nova ou os dois.
6. A tela do plano (`if-then`) mostra os dias de cada quest na semana 1.

**Fora de escopo** (spec, § Fora do corte, e decisões deste plano):

- Fatia 2 da spec (perguntar no plano "você já faz isso?" por quest). Ver BF-Q4.
- Mudar o recuo: abaixo de 50% a quest continua voltando um passo da meta e perdendo 1 dia
  (`review.ts:132-139`).
- Perguntar a frequência de outras famílias de hábito no questionário.
- Mudar a semana em que a meta chega ao alvo (`RAMP_TARGET_WEEK_BY_DOSE`, `constants.ts`).
- Recalcular a semana 1 de um programa já gravado. Quem quiser a frequência de partida nova refaz o questionário
  (BF-P2).
- Mostrar os dias na `plan-review` (a revisão do plano mostra o pilar no lugar da frequência,
  `app/(onboarding)/plan-review.tsx:80`).

**Corte mínimo.** A fatia 1 inteira. Sozinha ela cobre o pedido do usuário: quem treina 4 dias começa o treino em
4×, e todo hábito ganha dias desde a semana 2 conforme a conclusão real.

**Camadas impactadas:** `engine` (opções e sinal de B2, pilares, tipo, frequência de partida, subida dos dias na
revisão, card da revisão, conversão da versão 1, helper dos dias da semana 1), `data` (só testes), `health` (N/A no
código: a fonte já existe em `HealthProvider.source`), `app`/`features` (fonte da leitura de saúde na sessão,
`loadReviewInput`, dias no plano, linha "o que subiu" na revisão), `i18n` (B2, dias no plano, "o que subiu"),
`docs` (`SCREENS.md`).

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências.**

| Feature | Estado | Relação |
| --- | --- | --- |
| `rules-engine-planner`, `rules-engine-progression-xp`, `weekly-review` | entregues | código que muda (`goals.ts`, `review.ts`, `cards.ts`) |
| `questionnaire-v2` | `analyze` done, `/develop` em andamento no workspace | entra antes; cria `upgradeAnswers` e a versão 2; esta feature acrescenta B2 no passo 1 |
| `journey-summary` | `analyze` done | entra depois; reaproveita `weekOneDays` e `WeekOneDays` daqui (BF-D6) |
| `native-healthkit` (F9) | proposta | liga o ramo "Apple Health vence" na prática; até lá ele só roda em teste |

**Muda regra do motor?** Sim. O texto proposto ao `PRODUCT-SPEC.md` e à `KNOWLEDGE-BASE.md` está no fim da spec
(itens 1 a 5) e vira a pergunta BF-Q1. Até a aprovação, as constantes novas ficam marcadas como provisórias.

### 1.1 Fontes lidas

| Fonte | Lida | Uso |
| --- | --- | --- |
| `specs/engine-baseline-frequency.md` | sim | corte, sinais de pronto, texto proposto |
| `specs/research/exercise-frequency.md` | sim | base da KB-15 proposta |
| `PRODUCT-SPEC.md` § Visão geral, § Questionário, § Perfil, § Catálogo, § Montagem do plano, § Progressão semanal, § Integração com Apple Health | sim | regras atuais |
| `KNOWLEDGE-BASE.md` KB-4, KB-8 | sim | versão mínima nas semanas 1 a 3; dias fixos que só ganham dia novo |
| `docs/features/questionnaire-v2/analyze/plan.md` e `src/engine/questionnaire/upgrade.ts` (em andamento) | sim | passo de subida compartilhado |
| `docs/features/journey-summary/analyze/plan.md` (JS-D6, JS-D12, §4) | sim | fileira de dias da semana 1 |
| `AGENTS.md` (versão atual do disco), `docs/feature-analysis-guide.md`, `.claude/cycle-policy.md` | sim | convenções |
| `docs/SCREENS.md` (`Plan`, `WeeklyReview`), `docs/design/prototype/Plan.dc.html` | sim | o artboard do plano mostra só a frequência (`{{r.target}}`), sem dias |

Referências não lidas: nenhuma.

### 2. Dados (SQLite)

#### 2.1 Tabela e colunas

N/A. Nenhuma coluna nova. B2 continua em `answers.payload` (JSON); só os ids das opções mudam.

#### 2.2 Migration

Nenhuma. A conversão de B2 roda na leitura, dentro do `upgradeAnswers` que a `questionnaire-v2` liga em
`rowToStoredAnswers` (`src/data/mappers/answersMapper.ts`). `PRAGMA user_version`, `BACKUP_TABLES` e
`BACKUP_UPGRADES` não mudam.

#### 2.3 Dados existentes

| Dado | Depois da entrega |
| --- | --- |
| Respostas finais da versão 1 | `ANSWERS_UPGRADES[1]` troca o id de B2 pela posição: `beginner` → `days_0`, `inconsistent` → `days_1`, `sometimes` → `days_2_3`, `active` → `days_4_plus`. O pilar Body e o tipo Starter dão o mesmo resultado de antes (mesmos deltas na mesma posição) |
| Respostas gravadas na versão 2 antes desta feature (questionário refeito entre as duas entregas) | Teriam B2 com o id antigo e falhariam na validação. A pendência QV-P2 evita o caso; se acontecer, esta feature sobe para a versão 3 e cria o passo 2 (BF-Q6) |
| Programa em andamento | Plano, semanas e perfil ficam como estão. A semana 1 gravada não muda. A partir da próxima revisão aprovada, as quests de frequência variável ganham 1 dia mesmo nas semanas 1 a 3 da quest. Quests novas aceitas na revisão (sugestão, troca) já partem da frequência nova |
| Revisões já gravadas | Não mudam |
| Backup da versão 1 | Importa como hoje; a leitura converte B2 |
| Formato do export | Igual |

Mapeamento de cada campo à origem real:

| Campo | Origem hoje | Depois |
| --- | --- | --- |
| Dias de treino respondidos | não existe (B2 é nível) | `answers.B2` com ids novos → `signals.trainingDays` → `TRAINING_DAYS_PER_WEEK` |
| Treinos medidos | `HealthBaseline.workoutsPerWeek` (`src/health/types.ts:8`), já lido no onboarding e guardado no perfil (`profiles.baseline`) | Mesmo campo; o motor só usa quando a fonte é `appleHealth` |
| Fonte da leitura | `HealthProvider.source` (`src/health/types.ts:43`), hoje não guardada na sessão | `HealthReading.source` na sessão do onboarding; `getHealthProvider().source` na revisão |
| Dias da semana 1 | `PlannedQuest.days` (`types.ts:273`), não mostrados | Mesmos dados, mostrados por `weekOneDays` + `WeekOneDays` |
| O que subiu na revisão | só dá para deduzir comparando `current` e `next` do card | `ReviewCard.newDay` e `ReviewCard.goalRaised` |

### 3. Contrato: tipos do motor

#### 3.1 Tipos alterados

```ts
// src/engine/questionnaire/options.ts
export const TRAINING_DAYS = ["days_0", "days_1", "days_2_3", "days_4_plus"] as const;   // substitui FITNESS_LEVELS
export type TrainingDays = (typeof TRAINING_DAYS)[number];                                // substitui FitnessLevel
/** B2 ids of questionnaire version 1, in the order of TRAINING_DAYS. */
export const FITNESS_LEVELS_V1 = ["beginner", "inconsistent", "sometimes", "active"] as const;

// src/engine/types.ts
// Answers
B2?: TrainingDays;
// QuestionnaireSignals
trainingDays: TrainingDays | null;        // era fitnessLevel: FitnessLevel | null

/** Where the health reading came from: simulated data never counts as a measurement. */
export const HEALTH_DATA_SOURCES = ["simulated", "appleHealth"] as const;
export type HealthDataSource = (typeof HEALTH_DATA_SOURCES)[number];

// ReviewCard, dois campos novos
/** Date, in the next week, of the day the quest gained; null when it gained none. */
newDay: LocalDate | null;
/** The goal took a step of its ramp. */
goalRaised: boolean;

/** One day of the quest's first week, from Day 1. */
export interface WeekOneDay {
  date: LocalDate;
  scheduled: boolean;
}

// src/engine/planner/context.ts, PlannerInput
/** Source of `baseline`; null when there was no health reading. */
healthSource: HealthDataSource | null;
```

`HealthDataSource` repete os literais de `HealthSource` (`src/health/types.ts:40`) porque o motor não importa
`src/health`. Os dois tipos são atribuíveis um ao outro; um teste de tipo não é necessário, o `pnpm typecheck` acusa
se divergirem no ponto de uso (`useOnboardingInputs`, `loadReviewInput`).

#### 3.2 Funções públicas novas ou alteradas

```ts
// src/engine/planner/training.ts (novo)
/** Days a week the person already trains: measured by Apple Health when there is a real reading, else B2, else 0. */
export function currentTrainingDays(input: PlannerInput): number;

// src/engine/planner/goals.ts (assinatura muda: 4º parâmetro)
export function weekFrequency(quest: Quest, dose: DoseLevel, availableDays: number, trainingDays: number): number;

// src/engine/planner/schedule.ts (novo export)
/** The seven days of week 1 from `startDate`, with the quest's days marked. */
export function weekOneDays(startDate: LocalDate, days: readonly DayOffset[]): WeekOneDay[];
```

`reviewWeek` e `reviewCards` mantêm a assinatura; muda o resultado (BF-R8, BF-R11).

#### 3.3 Quem quebra

| Arquivo | Uso | Ajuste |
| --- | --- | --- |
| `src/engine/questionnaire/questions.ts:15,92` | `FITNESS_LEVELS` em B2 | `TRAINING_DAYS` |
| `src/engine/questionnaire/signals.ts:37` | `fitnessLevel: answers.B2` | `trainingDays: answers.B2 ?? null` |
| `src/engine/constants.ts` | `BODY_DELTA_BY_FITNESS_LEVEL`, import de `FitnessLevel` | `BODY_DELTA_BY_TRAINING_DAYS`; constantes novas (§10.2) |
| `src/engine/profile/pillars.ts:80` | delta de Body por nível | por faixa de dias |
| `src/engine/profile/resetType.ts:12` | `fitnessLevel === "beginner"` | `trainingDays === "days_0"` |
| `src/engine/questionnaire/upgrade.ts` | passo 1 só embrulha listas | passo 1 também converte B2 |
| `src/engine/planner/index.ts:54` | `weekFrequency(quest, doseLevel, available.length)` | passa `currentTrainingDays(input)` |
| `src/engine/progression/review.ts:23,248,274,366` | rampa fechada trava dias e meta; `weekFrequency` com 3 argumentos | dias e meta separados; 4º argumento |
| `src/engine/progression/cards.ts` | card sem "o que subiu" | `newDay`, `goalRaised` |
| `src/engine/__tests__/fixtures/builders.ts:53,97-106` | `fitnessLevel: null`; `plannerInputBuilder` sem `healthSource` | `trainingDays: null`; `healthSource: null` |
| `src/engine/__tests__/planner.test.ts:168-198,817,834,847` | `weekFrequency` com 3 argumentos; `PlannerInput` literal | 4º argumento `0`; `healthSource: null` |
| `src/engine/__tests__/profile.test.ts:77-82,173,197,230,250-252,317` | ids antigos de B2 e `fitnessLevel` | ids novos e `trainingDays` |
| `src/engine/__tests__/questionnaire.test.ts:99,144,215,223,239`, `questionnaireFlow.test.ts:45`, `planEdit.test.ts:234` | B2 com ids antigos | ids novos |
| `src/engine/__tests__/progression.test.ts:226-246,392-415,1147-1190` | dias travados antes da semana 4 | novos valores (BF-R8, §7) |
| `src/data/__tests__/ProgramRepository.test.ts:43,70`, `OnboardingRepository.test.ts:40-46`, `AnswersRepository.test.ts:13,91,94` | `fitnessLevel`, `PlannerInput` literal, B2 antigo | `trainingDays`, `healthSource: null`, ids novos |
| `src/state/onboarding.ts:6-9` | `HealthReading` sem fonte | campo `source` |
| `src/features/onboarding/healthInput.ts:8-20`, `useOnboardingInputs.ts:29-45` | não guardam a fonte | guardam e repassam |
| `src/features/review/loadReviewInput.ts:54-61` | `PlannerInput` sem fonte | `healthSource` |

`rg "fitnessLevel|FITNESS_LEVELS|FitnessLevel|weekFrequency\(|medianWakeTime:"` lista todos; o `pnpm typecheck`
confirma.

### 4. Motor

#### 4.1 Regras

| # | Regra | Origem | Constante | Teste (nome) |
| --- | --- | --- | --- | --- |
| BF-R1 | B2 pergunta os dias de exercício por semana, com 4 faixas: nenhum, 1, 2 ou 3, 4 ou mais | spec, fatia 1 item 1; texto proposto 1 (BF-Q1). **Provisória** até o PRODUCT-SPEC mudar | `TRAINING_DAYS` (`options.ts`) | `questionnaire.test.ts`: "B2 aceita as quatro faixas de dias"; "B2 recusa o nível da versão 1" (`unknown_option`) |
| BF-R2 | As faixas valem 0, 1, 2 e 4 dias; "2 ou 3" conta como 2, para começar pequeno | spec, § Riscos ("usa o valor menor"); PRODUCT-SPEC § Visão geral ("Começar pequeno"). **Provisória** | `TRAINING_DAYS_PER_WEEK = { days_0: 0, days_1: 1, days_2_3: 2, days_4_plus: 4 }` | `planner.test.ts`: "a faixa 2 ou 3 dias conta como 2 dias de treino" |
| BF-R3 | Body por faixa: nenhum −15, 1 dia −10, 4 ou mais +10; "2 ou 3" não mexe | PRODUCT-SPEC § Perfil, linha "B2" (mesmos números pela posição); texto proposto 2 | `BODY_DELTA_BY_TRAINING_DAYS` (renomeia `BODY_DELTA_BY_FITNESS_LEVEL`) | `profile.test.ts`: "B2 %s deixa Body em %i" com `days_0` 45, `days_1` 50, `days_2_3` 60, `days_4_plus` 70 |
| BF-R4 | Tipo Starter com B2 = nenhum (ou S6 = travo no básico) | PRODUCT-SPEC § Perfil › Tipo de reset, ordem 2; texto proposto 2 | nenhuma (literal `"days_0"` no lugar de `"beginner"`, como hoje) | `profile.test.ts`: "Starter com B2 Nenhum"; "Crise em A2 vence B2 Nenhum" |
| BF-R5 | Dias atuais de treino: com leitura real do Apple Health e treinos medidos, `floor(workoutsPerWeek)` limitado a 7; senão, a faixa de B2; sem B2, 0 | spec, fatia 1 item 2; PRODUCT-SPEC § Visão geral ("o Apple Health vence o questionário"); decisão de entrada (simulado não vence B2); texto proposto 3 | `TRAINING_DAYS_PER_WEEK`; `DAYS_PER_WEEK` (existente) | `planner.test.ts`: "com o Apple Health, 3,8 treinos por semana contam 3 dias e vencem B2"; "o número simulado não vence a resposta de B2"; "sem B2 e só com dado simulado, os dias de treino ficam em 0"; "Apple Health sem treinos medidos usa B2"; "mais de 7 treinos medidos contam 7 dias" |
| BF-R6 | Nas quests de treino, a frequência inicial é a maior entre a regra atual (catálogo mais a dose) e os dias atuais, sem passar do alvo da quest nem dos dias disponíveis | spec, fatia 1 itens 2 e 3; texto proposto 3. **Provisória** | `TRAINING_QUESTS = ["push_ups", "sit_ups", "strength_training", "walk_run", "cycling", "stretching"]` | `planner.test.ts`: "com 4 ou mais em B2, o treino de força começa em 4×"; "com 4 ou mais, a corrida para no alvo de 3×"; "com Nenhum em B2, flexões começam como hoje: 1× no nível 1 e 2× no nível 2"; "dias de treino não mexem em quests fora do treino: meditar 3×, passos 7×, caminhar depois da refeição 3×"; "a dose alta ainda vence quando passa dos dias de treino: flexões no nível 4 com 1 dia ficam em 4×" |
| BF-R7 | Quest de treino que entra pela revisão (sugestão ou troca) parte da mesma regra | consequência de BF-R6: `applyReviewChoices` usa `weekFrequency` (`review.ts:366`) | as mesmas | `weeklyReview.test.ts`: "flexões sugeridas a quem treina 4 dias começam em 4×" |
| BF-R8 | Numa semana aprovada, a quest ganha 1 dia até o alvo de frequência desde a primeira revisão; a meta só dá passo a partir da semana 4 da quest; depois da semana 4, os dois sobem juntos | spec, fatia 1 item 4; decisões de entrada; KB-4 e KB-8 (o dia novo entra e os antigos ficam); KB-15 proposta; texto proposto 4 e 5. **Provisória** | `DAYS_RAMP_START_QUEST_WEEK = 1` (nova); `RAMP_START_QUEST_WEEK = 4` (existente) | `progression.test.ts`: "flexões em 2× com 100% na semana 1 passam a 3× com a meta ainda mínima"; "Sem álcool em 3× aprovada na semana 1 passa a 4× na semana 2"; "revisão com 100% na semana 3 da quest ganha um dia e não aprova passo da meta" (substitui o teste de `:226`); "revisão com 100% na semana 4 da quest aprova o primeiro passo e um dia" (existente, `:236`, sem mudança) |
| BF-R9 | Entre 50% e 79% nada sobe; abaixo de 50% a quest recua um passo da meta e perde 1 dia, como hoje, em qualquer semana | PRODUCT-SPEC § Progressão, tabela da revisão; spec, § Fora do corte | `HOLD_MIN_RATE`, `ADVANCE_MIN_RATE` (existentes) | `progression.test.ts`: "semana com 75% mantém a meta e a frequência" e "semana com 3 de 7 (43%) volta um passo e tira um dia" (existentes); novo: "semana 2 com 75% não ganha dia" |
| BF-R10 | Quest já no alvo de frequência nas semanas 1 a 3: uma semana aprovada não muda nada e o card explica que a meta começa na semana 4 | consequência de BF-R8 com `cards.ts:52-56` | `RAMP_START_QUEST_WEEK` | `weeklyReview.test.ts`: "força em 4× com 100% na semana 1: nada sobe e a meta começa na semana 4" (`advanceHold: "ramp_not_started"`) |
| BF-R11 | O card da revisão diz o que subiu: a data do dia novo na semana seguinte e se a meta deu passo | spec, fatia 1 item 5 e § Telas `WeeklyReview` | nenhuma | `weeklyReview.test.ts`: "flexões na semana 1 com 100%: dia novo no sábado 2026-11-21, sem meta nova"; "flexões na semana 5 com 100%: dia novo e meta nova" (estende o teste de `:259`); "flexões no alvo de frequência na semana 6 com 100%: só meta nova"; "acordar que anda 15 minutos: meta nova sem dia"; "mantém: nada sobe" |
| BF-R12 | Respostas da versão 1 trocam o id de B2 pela posição: Iniciante → nenhum, Inconsistente → 1 dia, Às vezes → 2 ou 3, Já ativo → 4 ou mais | spec, § Riscos ("viram as faixas de dias pela posição"); decisão de entrada (uma versão só com a `questionnaire-v2`) | `FITNESS_LEVELS_V1`, `TRAINING_DAYS` | `answersUpgrade.test.ts`: "B2 da versão 1 vira a faixa de dias pela posição" (`it.each` nos 4); "respostas da versão 1 sem B2 passam sem B2"; "o perfil de respostas da versão 1 convertidas é o mesmo de antes" (Body e tipo iguais para `beginner` → `days_0`) |
| BF-R13 | Os 7 dias da semana 1 começam no Dia 1, e cada quest marca os seus `days` | PRODUCT-SPEC § Montagem do plano › Distribuição na semana; KB-8 | `DAYS_PER_WEEK` (existente) | `planner.test.ts`: "os 7 dias da semana 1 começam no Dia 1 e marcam os dias da quest"; "o acordar não aparece marcado no Dia 1" |

Regras que não mudam e continuam testadas: o recuo (BF-R9), o limite do sono (`review.ts:249-253`), a graduação, a
base universal e os horários de sono com frequência fixa (`ramp.ts:22-24`), o dia novo que mantém os antigos
(`ramp.ts:121-129`). A deriva que a spec aponta ("abstinência 3× → 7× (+1 dia/sem)" no PRODUCT-SPEC contra a subida
só na semana 4 no código) se resolve com BF-R8.

#### 4.2 Pureza e determinismo

- `currentTrainingDays`, `weekFrequency` e `weekOneDays` são puras. A fonte da leitura chega como dado
  (`PlannerInput.healthSource`); o motor não chama provider.
- `Math.floor` nos treinos medidos é determinístico. Valores negativos não chegam (o provider devolve média de
  contagens); mesmo assim o resultado passa por `Math.max(0, …)`.
- O dia novo continua escolhido por `addWeekDay` (`ramp.ts:121`), com o desempate atual.

#### 4.3 Catálogo

Nenhuma quest nova nem campo novo no catálogo. A lista de quests de treino fica como constante (BF-D2).

#### 4.4 Erros

Nenhum código novo. Um B2 com id antigo numa resposta da versão 2 cai em `INVALID_ANSWERS` com `unknown_option`, que
já tem texto.

### 5. Telas

#### 5.1 Rotas

Sem rota nova. Mudam `app/(onboarding)/if-then.tsx` (dias da semana 1) e, por componente, `app/review/result.tsx`
(linha "o que subiu" dentro do `ReviewQuestCard`). `app/(onboarding)/questions.tsx` não muda: B2 continua escolha
única com o `ChoiceList`.

#### 5.2 Dados na tela

- `readHealth` (`healthInput.ts:8`) devolve `{ window, sleepWindow, source: provider.source }`. `HealthReading`
  (`src/state/onboarding.ts:6`) ganha `source: HealthSource`.
- `useOnboardingInputs.toInputs` monta `healthSource: reading?.source ?? null`.
- `loadReviewInput` monta `healthSource: profile.baseline === null ? null : getHealthProvider().source`. O perfil não
  guarda a fonte; até a F9 toda leitura é simulada, então o resultado é o mesmo. O risco depois da F9 está em
  BF-Q5.
- `usePlanDraft` já expõe `plan.startDate` e `planned.days`; nenhum hook novo.
- `useReviewText` ganha `raised(card): string | null`.

#### 5.3 Componentes e estados

Plano (`if-then`), bloco a bloco do artboard `Plan` (`docs/design/prototype/Plan.dc.html`):

| Bloco do artboard | Componente | Muda? |
| --- | --- | --- |
| Título e texto de abertura | `IllustratedScreen` + `AppText` | não |
| Card da quest: frequência (`{{r.target}}`), nome, frase se–então | `PlanQuestCard` (`caption`, `name`, `sentence`) | não |
| Dias da semana 1 | não existe no artboard | **novo**: `WeekOneDays` (`src/features/onboarding/WeekOneDays.tsx`), entre a frase e a nota, por um slot `schedule` novo no `PlanQuestCard` |
| Nota "Em qualquer dia da semana" (quest flexível) | `PlanQuestCard` `note` | não; com a fileira, a nota explica que os dias marcados são sugestão |
| Mudar âncora | `Button` + `AnchorPicker` | não |

`WeekOneDays`: `CalendarGrid` com uma linha, `columnLabels` com a inicial do dia da semana de cada data
(`weekday: "narrow"`, como `useQuestDetailText.weekdays`), célula `done` nos dias da quest e `off` nos outros,
`cellMaxSize={RECENT_DAY_CELL_SIZE}` (o mesmo da `RecentDays`), e o `accessibilityLabel` da linha com a quest, a
frequência e os dias por extenso. Sem estado próprio; os estados de carregando e erro continuam os da tela.

Revisão (`WeeklyReview`): no `ReviewQuestCard`, logo abaixo do rótulo do resultado ("Avança"), uma linha com
`text.raised(card)` na cor de `advance` (`colors.success`). Some quando a quest sai do plano (mesma condição de
`next`, `ReviewQuestCard.tsx:40`) e quando `raised` é `null`. A linha "Próxima semana: …" continua mostrando o valor.

Toque repetido: nada novo para tocar. Telas pequenas: a fileira de 7 células de até 28 pt cabe em 375 pt com a
margem do card; medido no `/test` (BF-T2).

Direção visual: a fileira repete o padrão da `RecentDays` na tela da quest. A skill `brainstorming` não se aplica a
um padrão já existente no app.

#### 5.4 i18n e acessibilidade

A linha de dias é lida como um item só (`CalendarGrid` lê a linha pelo `accessibilityLabel`). A linha "o que subiu"
é texto comum, lido na ordem do card.

### 6. Saúde, notificações e privacidade

- Leitura: só o `workoutsPerWeek` que o onboarding já lê (`HEALTH_BASELINE_DAYS = 30`). Nenhum tipo novo de dado,
  nenhuma permissão nova.
- `MockHealthProvider`: não muda. Como a fonte dele é `simulated`, o número de treinos dele nunca define a
  frequência (BF-R5). Os cenários `typical`, `noData` e `denied` dão o mesmo resultado para esta regra: vale B2.
- Sem permissão ou sem dado: vale B2; sem B2 (área Saúde fora de A2), vale 0 e a frequência é a de hoje.
- Notificações: mais dias nas semanas 1 a 3 geram mais lembretes diários. `reminderSchedule` já corta no limite de
  64 por prioridade (`MAX_SCHEDULED_REMINDERS`, `REMINDER_PRIORITY`); nenhuma mudança de código. A sincronização
  depois de salvar a revisão já é chamada hoje.
- Nada sai do aparelho.

### 7. Testes

| Nível | Arquivo | O que prova |
| --- | --- | --- |
| Motor | `questionnaire.test.ts` | BF-R1; ids de B2 trocados nos casos existentes |
| Motor | `profile.test.ts` | BF-R3, BF-R4 |
| Motor | `planner.test.ts` | BF-R2, BF-R5, BF-R6, BF-R13; `weekFrequency` com 4º argumento `0` nos casos de `:168-198` (resultado igual) |
| Motor | `answersUpgrade.test.ts` (criado pela `questionnaire-v2`) | BF-R12 |
| Motor | `progression.test.ts` | BF-R8, BF-R9; testes reescritos (abaixo) |
| Motor | `weeklyReview.test.ts` | BF-R7, BF-R10, BF-R11 |
| Dados | `AnswersRepository.test.ts` | linha da versão 1 com `B2: "beginner"` lida como `days_0` |
| Feature | `src/features/review/__tests__/raisedText.test.ts` (novo) ou `src/i18n/__tests__/reviewTexts.test.ts` | as três frases de "o que subiu" nos dois idiomas, com o dia da semana |
| i18n | `parity.test.ts`, `engineKeys.test.ts` | paridade; texto para as 4 opções novas de B2 |

Testes existentes que mudam de resultado de propósito (a regra mudou):

| Teste | Antes | Depois |
| --- | --- | --- |
| `progression.test.ts:226` "revisão com 100% na semana 3 da quest não aprova passo" | `frequency: 2, days: [0, 3]` | `rampSteps: 0, goal: 10, frequency: 3, days: [0, 3, 5]`; nome: "…ganha um dia e não aprova passo da meta" |
| `progression.test.ts:405` "Sem álcool fica em 3× nas semanas 1 a 3 da quest" | 3× | 4× com `days: [0, 2, 4, 5]`; nome: "Sem álcool ganha um dia na semana 3 da quest" |
| `progression.test.ts:1172` caso trabalhado W2 | 2× nas semanas 1 a 4 | semana 2 em 3× (`[0, 3, 5]`), semana 3 em 4× (`[0, 1, 3, 5]`, o alvo), semana 4 com meta 10 em 4×, semana 5 com meta 12 em 4×, recuo com 1 de 4 para meta 10 em 3×. O desenvolvedor confere os dias pela `addWeekDay` e `removeWeekDay` |
| `weeklyReview.test.ts:326` "na semana 3 a próxima semana sai da versão mínima" | `advanceHold: null` | continua `null`; acrescenta `newDay` não nulo |

Casos de referência: as fixtures `life-reset-run-1/2` não existem (`docs/PENDING.md`, item "Transcrever as gravações
1 e 2"). Quando forem criadas, B2 entra com os ids novos e a semana 2 em diante segue BF-R8.

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, `pnpm web`. Saúde simulada (`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical`,
o padrão) salvo indicação: o cenário `typical` simula cerca de 3 treinos por semana, então ele é a prova de que o
número simulado não vence B2.

| # | Fluxo | Como produzir | Esperado |
| --- | --- | --- | --- |
| BF-T1 | B2 nova | Questionário do zero, Saúde em A2 | B2 com o título "Quantos dias por semana você se exercita hoje?" e as 4 opções; escolha única; Continuar só com uma marcada |
| BF-T2 | Treino em 4× com 4 ou mais | Saúde como área 1, B1 "Ganhar força", B2 "4 dias ou mais", B4 Nenhuma, B5 Academia, S8 Gradual, S6 "Preciso de estrutura", S7 7 | No plano se–então, "Treino de força" com "4× por semana" e 4 dias marcados na fileira; os dias da fileira começam no dia de hoje; no iPhone SE as 7 células cabem na linha |
| BF-T3 | Nenhum mantém a frequência de hoje | Mesmas respostas de BF-T2 com B2 "Nenhum" | "Treino de força" em 2× (ou o valor que a dose der), com 2 dias marcados |
| BF-T4 | Simulado não vence B2 | BF-T2 com B2 "1 dia" e `typical` | Treino de força em 2× (regra da dose), não 3× |
| BF-T5 | Quest flexível | S5 "Caótico" | Fileira com os dias sugeridos e a nota "Em qualquer dia da semana" |
| BF-T6 | Revisão da semana 1 com dia novo | Programa com flexões em 2× importado por backup com início 8 dias antes de hoje e as conclusões dos dois dias da semana 1 (receita de `port.stage` em `docs/features/backup-settings/develop/handoff.md:220-224`, como QV-T7) | Card de flexões: "Avança", "Um dia a mais: <dia da semana>", "Próxima semana: versão mínima (1 flexão) · 3× por semana"; ao confirmar, a Hoje mostra flexões no dia novo |
| BF-T7 | Revisão sem nada a subir | Mesmo backup com treino de força em 4× (alvo) e 100% | "Avança" e "A meta começa a subir na semana 4 da quest.", sem a linha "Um dia a mais" |
| BF-T8 | Revisão depois da semana 4 | Backup com início 29 dias antes de hoje, flexões em 2× na semana 4 (revisões 1 a 3 gravadas) e 100% | "Um dia a mais (<dia>) e meta nova"; "Próxima semana: 12 flexões · 3× por semana" |
| BF-T9 | Programa da versão 1 | Backup da versão 1 com `B2: "beginner"` e início 8 dias antes | A Hoje abre; a revisão da semana 1 fecha e grava sem erro |
| BF-T10 | Idioma e leitor de tela | en nas telas de BF-T2 e BF-T6; inspecionar o `aria-label` da fileira | Dias da semana em inglês; a fileira é lida como "Strength training, 4 times a week: Monday, …" |

Só no iPhone (🔒, roteiro manual): a fileira com o tamanho de texto maior do iOS; o VoiceOver lendo a fileira como
um item; o ramo "Apple Health vence B2" (só existe com o HealthKit da F9; até lá fica provado só no motor).

### 9. Critérios de aceite (resumo para o `/test`)

- B2 "4 dias ou mais" com o treino de força no plano: começa em 4×, meta na versão mínima.
- B2 "Nenhum": a mesma frequência inicial de hoje para toda quest.
- Flexões em 2× com a semana 1 em 100%: 3× na semana 2, meta ainda mínima.
- Sem álcool em 3× com a semana 1 aprovada: 4× na semana 2.
- Corrida com "4 dias ou mais": 3× (alvo da quest).
- Saúde simulada com cerca de 3 treinos por semana e B2 "1 dia": a frequência de partida usa 1 dia.
- Apple Health real com 3,8 treinos por semana e B2 "1 dia": usa 3 dias (só no motor até a F9).
- A revisão mostra "Um dia a mais", "Meta nova" ou os dois em cada quest que subiu; nada quando a quest manteve ou
  recuou.
- Respostas da versão 1 com B2 `active` dão o mesmo Body (+10) e são lidas como "4 dias ou mais".

---

## Etapa 2: blueprint técnico

### 10.1 Árvore de arquivos

```
src/engine/
  questionnaire/options.ts        ← TRAINING_DAYS, TrainingDays, FITNESS_LEVELS_V1 (sai FITNESS_LEVELS/FitnessLevel)
  questionnaire/questions.ts      ← B2 com TRAINING_DAYS
  questionnaire/signals.ts        ← trainingDays
  questionnaire/upgrade.ts        ← passo 1 também converte B2
  types.ts                        ← Answers.B2, QuestionnaireSignals.trainingDays, HealthDataSource, WeekOneDay, ReviewCard
  constants.ts                    ← BODY_DELTA_BY_TRAINING_DAYS, TRAINING_DAYS_PER_WEEK, TRAINING_QUESTS, DAYS_RAMP_START_QUEST_WEEK
  profile/pillars.ts              ← delta de Body por faixa
  profile/resetType.ts            ← Starter com days_0
  planner/context.ts              ← PlannerInput.healthSource
  planner/training.ts             ← NOVO: currentTrainingDays
  planner/goals.ts                ← weekFrequency com trainingDays
  planner/schedule.ts             ← weekOneDays
  planner/index.ts                ← composePlan passa os dias de treino; exports novos
  progression/review.ts           ← dias e meta separados; weekFrequency com trainingDays
  progression/cards.ts            ← newDay, goalRaised
  __tests__/...                   ← §7
src/data/__tests__/               ← AnswersRepository, OnboardingRepository, ProgramRepository (literais)
src/state/onboarding.ts           ← HealthReading.source
src/features/onboarding/
  healthInput.ts                  ← readHealth guarda a fonte
  useOnboardingInputs.ts          ← healthSource no PlannerInput
  PlanQuestCard.tsx               ← slot schedule
  WeekOneDays.tsx                 ← NOVO (reaproveitável pela journey-summary)
src/features/review/
  loadReviewInput.ts              ← healthSource
  useReviewText.ts                ← raised(card)
  ReviewQuestCard.tsx             ← linha "o que subiu"
app/(onboarding)/if-then.tsx      ← WeekOneDays em cada card
src/i18n/pt-BR.ts, en.ts          ← onboarding.B2, ifThen.days*, review.raised.*
docs/SCREENS.md                   ← linhas Plan, Question e WeeklyReview
```

### 10.2 Constantes

```ts
// src/engine/constants.ts
export const BODY_DELTA_BY_TRAINING_DAYS: Readonly<Partial<Record<TrainingDays, number>>> = {
  days_0: -15,
  days_1: -10,
  days_4_plus: 10,
};
// Provisional until PRODUCT-SPEC § Questionário and § Montagem do plano carry the rule.
// "2 or 3" counts as 2: the plan starts small.
export const TRAINING_DAYS_PER_WEEK: Readonly<Record<TrainingDays, number>> = {
  days_0: 0,
  days_1: 1,
  days_2_3: 2,
  days_4_plus: 4,
};
/** Body workouts with a variable frequency: they start from the days the person already trains. */
export const TRAINING_QUESTS: readonly QuestId[] = [
  "push_ups",
  "sit_ups",
  "strength_training",
  "walk_run",
  "cycling",
  "stretching",
];
// Repetition builds the habit while the action stays simple, so days rise from the first approved week and the
// goal waits for RAMP_START_QUEST_WEEK.
export const DAYS_RAMP_START_QUEST_WEEK = 1;
```

O comentário das constantes segue `.claude/rules/code-comments.md`: diz a regra, sem citar plano nem spec. A marca
"provisória" fica neste plano e no BF-Q1; o desenvolvedor decide se a linha "Provisional until…" cabe no código ou
sai (ela não referencia o fluxo, só o documento de produto).

### 10.3 Questionário e subida de versão

```ts
// src/engine/questionnaire/questions.ts
{ id: "B2", block: "health", kind: "single", options: TRAINING_DAYS, visibleWhen: healthArea },
```

```diff
// src/engine/questionnaire/upgrade.ts
+import { FITNESS_LEVELS_V1, TRAINING_DAYS } from "./options";
+
+function trainingDaysFromFitnessLevel(answers: Readonly<Record<string, unknown>>): Record<string, unknown> {
+  const index = FITNESS_LEVELS_V1.findIndex((level) => level === answers.B2);
+  return index === -1 ? { ...answers } : { ...answers, B2: TRAINING_DAYS[index] };
+}
+
-const v1ToV2: AnswersUpgrade = (answers) => wrapSingleAnswers(answers, BECAME_MULTIPLE_IN_V2);
+const v1ToV2: AnswersUpgrade = (answers) =>
+  trainingDaysFromFitnessLevel(wrapSingleAnswers(answers, BECAME_MULTIPLE_IN_V2));
```

Um B2 desconhecido passa sem mudança e o `deriveSignals` recusa (`unknown_option`), como qualquer outro valor
inválido.

```diff
// src/engine/questionnaire/signals.ts
-    fitnessLevel: answers.B2 ?? null,
+    trainingDays: answers.B2 ?? null,

// src/engine/profile/pillars.ts:80
-  if (signals.fitnessLevel) deltas.body += BODY_DELTA_BY_FITNESS_LEVEL[signals.fitnessLevel] ?? 0;
+  if (signals.trainingDays) deltas.body += BODY_DELTA_BY_TRAINING_DAYS[signals.trainingDays] ?? 0;

// src/engine/profile/resetType.ts:12
-  if (signals.fitnessLevel === "beginner" || signals.discipline === "stuck_on_basics") return "starter";
+  if (signals.trainingDays === "days_0" || signals.discipline === "stuck_on_basics") return "starter";
```

### 10.4 Planner

```ts
// src/engine/planner/training.ts
import { DAYS_PER_WEEK, TRAINING_DAYS_PER_WEEK } from "../constants";
import type { PlannerInput } from "./context";

export function currentTrainingDays(input: PlannerInput): number {
  const measured = input.healthSource === "appleHealth" ? (input.baseline?.workoutsPerWeek ?? null) : null;
  if (measured !== null) return Math.min(DAYS_PER_WEEK, Math.max(0, Math.floor(measured)));
  const answered = input.signals.trainingDays;
  return answered === null ? 0 : TRAINING_DAYS_PER_WEEK[answered];
}
```

```diff
// src/engine/planner/goals.ts
-export function weekFrequency(quest: Quest, dose: DoseLevel, availableDays: number): number {
+export function weekFrequency(quest: Quest, dose: DoseLevel, availableDays: number, trainingDays: number): number {
   if (isBaseQuest(quest)) return DAYS_PER_WEEK;
   if (quest.substitute) return quest.frequency.start;
-  const adjusted = quest.frequency.start + DOSE_FREQUENCY_DELTA[dose];
+  const byDose = quest.frequency.start + DOSE_FREQUENCY_DELTA[dose];
+  const adjusted = TRAINING_QUESTS.includes(quest.id) ? Math.max(byDose, trainingDays) : byDose;
   const ceiling = Math.min(quest.frequency.target, availableDays);
   return Math.max(MIN_WEEKLY_FREQUENCY, Math.min(ceiling, adjusted));
 }
```

```diff
// src/engine/planner/index.ts (composePlan)
+  const trainingDays = currentTrainingDays(input);
   ...
-    const frequency = weekFrequency(quest, doseLevel, available.length);
+    const frequency = weekFrequency(quest, doseLevel, available.length, trainingDays);
// exports novos:
+export { currentTrainingDays } from "./training";
+export { availableDays, spreadDays, weekOneDays } from "./schedule";
```

```ts
// src/engine/planner/schedule.ts
export function weekOneDays(startDate: LocalDate, days: readonly DayOffset[]): WeekOneDay[] {
  return WEEK_OFFSETS.map((offset) => ({ date: addDays(startDate, offset), scheduled: days.includes(offset) }));
}
```

`src/engine/planner/context.ts`: `healthSource: HealthDataSource | null` no `PlannerInput`, com o comentário de
§3.1. `validatePlannerInput` não precisa validar (o tipo fecha os valores).

### 10.5 Revisão

```diff
// src/engine/progression/review.ts
 function nextItemFor(
   input: WeekReviewInput,
   item: WeekItem,
   state: ProgramQuest,
   quest: Quest,
-  move: { advance: boolean; stepBack: boolean },
+  move: { goalUp: boolean; dayUp: boolean; stepBack: boolean },
 ): WeekItem {
   const available = availableDays(quest, input.program.startDate);
   let { rampSteps, frequency, days } = item;
-  if (move.advance) {
+  if (move.goalUp) {
     rampSteps = Math.min(rampSteps + 1, rampLength(quest, state.goal, input.program.doseLevel));
+  }
+  if (move.dayUp) {
     const raised = nextFrequency(quest, frequency, available.length, 1);
     ...
```

```diff
// reviewWeek, no laço
-    const rampOpen = sleepGoal || questWeekNumber(program, state, week.weekNumber) >= RAMP_START_QUEST_WEEK;
+    const questWeek = questWeekNumber(program, state, week.weekNumber);
+    const rampOpen = sleepGoal || questWeek >= RAMP_START_QUEST_WEEK;
+    const daysOpen = questWeek >= DAYS_RAMP_START_QUEST_WEEK;
 ...
+    const advances = outcome === "advance" && !sleepLimited;
     nextItems.push(
       nextItemFor(input, item, state, quest, {
-        advance: outcome === "advance" && rampOpen && !sleepLimited,
+        goalUp: advances && rampOpen,
+        dayUp: advances && daysOpen,
         stepBack: outcome === "step_back",
       }),
     );
```

```diff
// applyReviewChoices (:366)
+  const trainingDays = currentTrainingDays(planner);
 ...
-    const frequency = weekFrequency(quest, program.doseLevel, available.length);
+    const frequency = weekFrequency(quest, program.doseLevel, available.length, trainingDays);
```

`suggestionFor` não muda: a pontuação e o orçamento de minutos não dependem da frequência.

```diff
// src/engine/progression/cards.ts (reviewCards)
+    const newDayOffset =
+      nextItem && nextItem.frequency > item.frequency
+        ? nextItem.days.find((day) => !item.days.includes(day))
+        : undefined;
     return {
       ...
+      newDay:
+        newDayOffset === undefined || !result.nextWeek ? null : addDays(result.nextWeek.startDate, newDayOffset),
+      goalRaised: nextItem !== undefined && nextItem.rampSteps > item.rampSteps,
     };
```

`advanceHold` (`cards.ts:37-57`) fica como está: explica um avanço que não mudou nada. Com dia novo, ele é `null`, e
a linha "Um dia a mais" responde no lugar.

### 10.6 Saúde na sessão e na revisão

```diff
// src/state/onboarding.ts
+import type { HealthSource } from "@/health";
 export interface HealthReading {
   window: HealthBaseline;
   sleepWindow: HealthBaseline;
+  source: HealthSource;
 }

// src/features/onboarding/healthInput.ts (readHealth)
-    return { window, sleepWindow };
+    return { window, sleepWindow, source: provider.source };

// src/features/onboarding/useOnboardingInputs.ts (toInputs → planner)
+      healthSource: reading?.source ?? null,

// src/features/review/loadReviewInput.ts (planner)
+        healthSource: profile.baseline === null ? null : getHealthProvider().source,
```

Conferir no `/develop` se `src/state/onboarding.ts` já importa `HealthBaseline` de `@/health`; o import de tipo segue
o mesmo caminho.

### 10.7 Telas

```tsx
// src/features/onboarding/WeekOneDays.tsx
export interface WeekOneDaysProps {
  startDate: LocalDate;
  days: readonly DayOffset[];
  questName: string;
  frequency: number;
}

/** The quest's days in week 1, from Day 1, as one row of seven. */
export function WeekOneDays({ startDate, days, questName, frequency }: WeekOneDaysProps) {
  // weekOneDays(startDate, days) → columnLabels (weekday "narrow") e uma linha do CalendarGrid:
  // cells: scheduled ? "done" : "off"; accessibilityLabel: t("ifThen.daysA11y", { quest, count, days: nomes longos })
}
```

`PlanQuestCard` ganha `schedule?: ReactNode`, renderizado depois de `obstacle` e antes de `note`.

```diff
// app/(onboarding)/if-then.tsx
           <PlanQuestCard
             ...
             note={planned.flexible ? t("ifThen.flexible") : undefined}
+            schedule={
+              <WeekOneDays
+                startDate={draft.plan.startDate}
+                days={planned.days}
+                questName={name}
+                frequency={planned.frequency}
+              />
+            }
           >
```

Para a `journey-summary` (JS-D12): `weekOneDays` (motor) e `WeekOneDays` (feature) servem ao "Sua semana 1" dela.
Com eles, o `JourneyWeekQuest.scheduled` do plano JS pode sair de `weekOneDays(plan.startDate, quest.days)` em vez de
uma conta própria, e o `WeekOneCard` pode renderizar um `WeekOneDays` por quest.

```ts
// src/features/review/useReviewText.ts
raised: (card) => {
  const weekday = card.newDay
    ? t("review.raised.weekday", { date: calendarDate(card.newDay), formatParams: { date: { weekday: "long" } } })
    : null;
  if (weekday && card.goalRaised) return t("review.raised.both", { weekday });
  if (weekday) return t("review.raised.day", { weekday });
  return card.goalRaised ? t("review.raised.goal") : null;
},
```

```diff
// src/features/review/ReviewQuestCard.tsx
+  const raised = leavesPlan ? null : text.raised(card);
 ...
         <AppText variant="label" style={[styles.upper, { color: OUTCOME_COLORS[card.outcome] }]}>
           {text.outcome(card)}
         </AppText>
+        {raised ? <AppText style={styles.raised}>{raised}</AppText> : null}
// styles.raised: { color: colors.success }
```

`docs/SCREENS.md`: na linha `Plan`, acrescentar "dias da semana 1 de cada quest" e a spec
`engine-baseline-frequency`; na linha `WeeklyReview`, "o que subiu (dia novo, meta nova)"; na linha `Question`,
"B2 em dias por semana". Editar depois da `questionnaire-v2` e da `onboarding-language-toggle`, que mexem nas
mesmas linhas.

### 10.8 i18n

```
onboarding.B2.title
  pt-BR "Quantos dias por semana você se exercita hoje?"
  en    "How many days a week do you exercise now?"
onboarding.B2.options.days_0       "Nenhum, ainda não me exercito"   / "None, I don't exercise yet"
onboarding.B2.options.days_1       "1 dia por semana"                / "1 day a week"
onboarding.B2.options.days_2_3     "2 ou 3 dias por semana"          / "2 or 3 days a week"
onboarding.B2.options.days_4_plus  "4 dias ou mais"                  / "4 days or more"
(saem onboarding.B2.options.beginner, inconsistent, sometimes, active)

ifThen.weekday       "{{date, datetime}}"   (os dois idiomas; formatParams decide curto ou longo)
ifThen.daysA11y_one   "{{quest}}, {{count}} vez por semana: {{days}}"    / "{{quest}}, {{count}} time a week: {{days}}"
ifThen.daysA11y_other "{{quest}}, {{count}} vezes por semana: {{days}}"  / "{{quest}}, {{count}} times a week: {{days}}"

review.raised.weekday "{{date, datetime}}"
review.raised.day     "Um dia a mais: {{weekday}}"            / "One more day: {{weekday}}"
review.raised.goal    "Meta nova"                             / "New goal"
review.raised.both    "Um dia a mais ({{weekday}}) e meta nova" / "One more day ({{weekday}}) and a new goal"
```

O dia da semana sai do `Intl` no idioma ativo ("sábado" / "Saturday"); a lista de dias do `daysA11y` é juntada com
", " no componente. Rodar `/i18n-sync`.

### 10.9 Ordem de implementação e de commit

1. `engine`:
   a. B2 em faixas de dias, Body, Starter e o passo 1 da subida, com testes (`feat(engine): ask current training days in B2`).
   b. Dias atuais de treino e frequência de partida, com `PlannerInput.healthSource` e `weekOneDays`, com testes
      (`feat(engine): start workouts from the days already trained`).
   c. Dias separados da meta na revisão e "o que subiu" no card, com os testes reescritos
      (`feat(engine): raise days from the first approved week`).
2. `data`: literais dos testes de repositório (`test(data): …`), se o `/review` não preferir juntar ao commit do
   motor que os quebrou.
3. `health`: N/A.
4. `ui`: N/A (`CalendarGrid` já existe).
5. `app`: fonte da leitura na sessão e na revisão, `WeekOneDays`, slot do `PlanQuestCard`, `if-then`, linha da
   revisão.
6. `i18n`: as duas árvores.
7. `docs`: `SCREENS.md`. Por último, `docs(features): engine-baseline-frequency`.

`pnpm gates` no fim.

### 10.10 Pós-entrega (pendências manuais para o `docs/PENDING.md`)

| # | Pendência | Quando |
| --- | --- | --- |
| BF-P1 | Não refazer o questionário entre a entrega da `questionnaire-v2` e a desta feature (repete a QV-P2): uma resposta gravada na versão 2 com o B2 antigo obriga a criar a versão 3 | entre as duas entregas |
| BF-P2 | Opcional: refazer o questionário (Ajustes → Refazer) para o programa em curso partir dos dias de treino respondidos em B2. Sem refazer, a semana 1 gravada fica como está; a subida de dias desde a semana 2 vale sozinha na próxima revisão | depois de abrir a versão nova |
| BF-P3 | Conferir no iPhone, com texto grande, a fileira de dias no plano e o VoiceOver lendo a fileira como um item (🔒) | depois de abrir no Expo Go |
| BF-P4 | Na F9 (`native-healthkit`): conferir que o treino de força parte dos treinos medidos e decidir o que fazer com perfis gravados com leitura simulada (BF-Q5) | na F9 |

Não precisa de backup antes: não há migration, e a conversão de B2 roda na leitura sem reescrever nada. Reverter os
commits basta; uma resposta gravada na versão 2 com os ids novos seria recusada por um app sem esta feature, mesmo
caso da QV §2.3.

---

## Decisões tomadas neste plano

| # | Decisão | Alternativas | Por quê |
| --- | --- | --- | --- |
| BF-D1 | Ids novos para B2 (`days_0` … `days_4_plus`) com conversão pela posição no passo 1 | manter `beginner`… e só trocar o texto | O código lê "dias" e não "nível"; a conversão é uma função pura no passo que a `questionnaire-v2` já criou para isso |
| BF-D2 | Quests de treino numa constante `TRAINING_QUESTS` | campo novo no catálogo | Mesmo padrão de `BASE_QUESTS` e `STEP_RESTRICTED_QUESTS`; não mexe nas 32 entradas do catálogo |
| BF-D3 | A fonte da leitura entra no `PlannerInput` (`healthSource`) e o motor decide que dado simulado não conta | a feature zerar o `workoutsPerWeek` simulado; guardar a fonte no `HealthBaselineInput` | A regra fica no motor, com teste. Guardar no perfil mexeria no JSON de `profiles.baseline`, nos mappers e nos backups; zerar na feature mudaria o pilar Body de quem usa o simulado |
| BF-D4 | Sem B2 e sem leitura real, dias de treino = 0 (frequência de hoje) | usar o simulado quando não há B2 | Política do ciclo: regra sem origem fica na opção que muda menos o plano; a decisão de entrada diz que o simulado não vence a resposta |
| BF-D5 | `DAYS_RAMP_START_QUEST_WEEK = 1` como constante | `if` sem constante | O número fica nomeado e reversível (4 volta ao comportamento de hoje) se o PRODUCT-SPEC não aprovar |
| BF-D6 | `weekOneDays` no motor e `WeekOneDays` na feature de onboarding, reaproveitáveis pela `journey-summary` | componente em `src/ui` | O componente usa i18n e o formato de data da feature; o `CalendarGrid` já é a peça do design system. A `journey-summary` vem depois na mesma branch e reaproveita os dois |
| BF-D7 | O card da revisão ganha `newDay` (data) e `goalRaised`; `advanceHold` não muda | trocar `advanceHold` por um enum de "o que subiu" | Campos novos não quebram os testes de `advanceHold`; a data deixa a tela escrever o dia da semana no idioma ativo |
| BF-D8 | Dias só no `if-then`, não na `plan-review` | nas duas telas | A spec fala da tela do plano com "N×"; a `plan-review` mostra o pilar no lugar da frequência e é a tela de troca |

## Perguntas em aberto

Cada item traz a opção adotada para o ciclo seguir sem parar.

- **BF-Q1. Aprovar o texto proposto ao `PRODUCT-SPEC.md` e a KB-15?** São os itens 1 a 5 do fim da spec: linha B2
  do questionário em dias; linha "B2 dias de treino" no § Perfil e Starter com "B2 = Nenhum"; parágrafo "Frequência
  de partida" no § Montagem do plano; frase da frequência subindo separada da meta no § Progressão semanal e a linha
  "80–94%" da tabela da revisão; KB-15 (Kaushal e Rhodes, 2015) e a fonte em § Fontes › Complementares. Opções:
  aprovar como está; aprovar com outra lista de quests de treino; recusar a subida de dias antes da semana 4.
  **Adotada:** implementar como provisório, com `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS` e
  `DAYS_RAMP_START_QUEST_WEEK` marcadas como provisórias neste plano. Por quê: o usuário já decidiu a regra; só o
  texto dos documentos de produto fica para ele aplicar. Recomendação: aprovar.
- **BF-Q2. "2 ou 3 dias" conta como 2 ou 3?** Opções: 2 (começa pequeno); 3 (o meio da faixa arredondado para
  cima). **Adotada:** 2. Por quê: a spec escolhe o menor, e a política do ciclo pede a opção com menos dias.
- **BF-Q3. Como os dias aparecem no plano?** O artboard `Plan` não tem dias. Opções: fileira de 7 com os dias
  marcados; texto "seg, qui"; nada. **Adotada:** fileira de 7 (`WeekOneDays`), a mesma que a `journey-summary` vai
  usar. Por quê: recomendação da spec e reaproveita o padrão da `RecentDays`.
- **BF-Q4. A fatia 2 (pergunta "você já faz isso?" por quest no plano) entra agora?** **Adotada:** não. Por quê:
  recomendação da spec; a fatia 1 cobre o treino, que é o caso do pedido, e a fatia 2 mexe na tela do plano que a
  `journey-summary` também altera. Fica como próxima fatia no backlog.
- **BF-Q5. Depois da F9, perfis gravados com leitura simulada.** A revisão usa `getHealthProvider().source` porque o
  perfil não guarda a fonte; um programa começado no Expo Go e revisado já com o HealthKit trataria os treinos
  simulados guardados como medidos (só para quests novas da revisão). Opções: aceitar e pedir para refazer o
  questionário na F9; guardar a fonte no perfil agora. **Adotada:** aceitar e registrar em BF-P4. Por quê: menor raio
  de impacto hoje; a F9 já vai reler o Apple Health.
- **BF-Q6. Se uma resposta for gravada na versão 2 com o B2 antigo antes desta entrega?** **Adotada:** não tratar;
  a pendência BF-P1 (= QV-P2) evita o caso. Se acontecer, esta feature sobe para a versão 3 e o B2 vira o passo 2.
- **BF-Q7. A lista de quests de treino inclui o alongamento e deixa de fora "caminhar depois de uma refeição"?**
  **Adotada:** como a spec lista (flexões, abdominais, força, corrida, bike, alongamento). Por quê: é a lista escrita
  na spec; caminhar depois da refeição é do pilar Body mas não é treino.

---

## Pós-entrega

Ver §10.10. O `/review` copia BF-P1 a BF-P4 para o `docs/PENDING.md`.
