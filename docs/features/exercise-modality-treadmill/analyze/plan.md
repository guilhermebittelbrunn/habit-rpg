# Plano: modalidade de exercício, equipamento em casa e quest de esteira (fatia 1)

Spec de origem: [`specs/exercise-modality-treadmill.md`](../../../../specs/exercise-modality-treadmill.md) (status
`approved`, esforço G, 2026-11-16). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. A spec
fecha quatro decisões: altura e peso entram como resposta opcional, usada só no ponto de partida; os números da
esteira são os do `PRODUCT-SPEC.md` § Progressão semanal › Esteira, provisórios; o registro do dia pede tempo e
velocidade (distância calculada) ou só a distância; a modalidade marcada em B7 soma 0,2 à pontuação, provisório.
O que ela não fecha está em "Decisões adotadas sem perguntar" e, quando a dúvida é real, em "Perguntas em aberto",
com a opção adotada.

A base é o código em disco, que já traz três features sem commit: `health-no-simulated-data`, `exercise-baseline`
e `weekly-availability` (snapshot `after-weekly-availability`). As linhas citadas valem para esse estado. A
`weekly-availability` deixou o questionário na versão 4 (`src/engine/questionnaire/questions.ts:39`); esta feature
sobe para a 5, com o passo 4 → 5 encadeado.

Prefixos: `MT-D` decisão, `MT-R` regra, `MT-T` fluxo do `/test`, `MT-P` pendência manual, `MT-Q` pergunta.

## O corte: duas fatias, esta é a primeira

A spec é a mais cara do backlog. Ela mexe no questionário (três perguntas novas, uma delas com um tipo de resposta
que não existe), cria um tipo de meta com duas métricas que atravessa motor, revisão, próximo ciclo e cinco telas
de texto, e ainda pede um registro novo por dia (migration, backup, folha de registro e regra de conclusão). As duas
partes juntas não cabem numa rodada com teste e passada no navegador. O plano divide assim:

| Fatia | Entrega | Camadas |
|-------|---------|---------|
| **1 (este plano)** | B5 a B8 no bloco base (questionário versão 5); campo numérico; quest `treadmill` com meta de tempo e velocidade e distância calculada; ponto de partida por B8 (e por B2 sem B8); rampa em duas etapas; bônus de 0,2 pela modalidade; esteira na vaga de movimento; meta da esteira no card da Hoje, na tela da quest, no histórico, na revisão e no fim do ciclo. A conclusão continua com um toque, como as outras quests manuais | engine, ui, app, i18n |
| **2 (fora desta rodada)** | Registro da sessão no dia (tempo e velocidade, ou só distância) e a regra "conta se atingir o tempo ou a distância da meta"; migration `quest_sessions`; backup leva o registro (`schemaVersion` 10) | engine, data, ui, app, i18n |

A fatia 1 entrega valor visível no navegador: quem tem esteira e gosta de caminhar responde o questionário, recebe a
esteira no plano e vê no card "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)". Ela não precisa de migration: altura,
peso e as respostas novas moram no `payload` JSON da tabela `answers`, que o backup já exporta inteiro.

Enquanto a fatia 2 não chega, a esteira é concluída com um toque, como `cycling` e `strength_training` hoje
(`PRODUCT-SPEC.md` § Catálogo: "as quests de escrita ou de tempo... são concluídas com um toque"). O esboço da
fatia 2 está no fim deste arquivo.

## Etapa 1. Análise

### 1. Contexto

**Resumo.** O bloco base do questionário ganha B5 (equipamento em casa), B6 (acesso fora de casa), B7 (modalidade
preferida) e B8 (atividade dos últimos 3 meses, com altura e peso opcionais). A quest nova `treadmill` mede uma
sessão de tempo e velocidade, começa num ponto de partida escolhido por B8, sobe primeiro o tempo e depois a
velocidade, e entra na vaga de movimento de quem não se exercita e tem esteira.

**O que existe hoje.**

- B5 é "Equipamentos" (academia, bicicleta, piscina, nenhum), só com a área Saúde
  (`src/engine/questionnaire/questions.ts:120` a `:128`; opções em `options.ts:35`). `pool` não libera nenhuma quest.
- A meta do catálogo e a do plano têm um número por semana: `QuestGoal` e `PlanGoal` (`src/engine/types.ts:154` e
  `:241`) e `WeekItem.goal: number | null` (`types.ts:364`). A rampa (`src/engine/progression/ramp.ts:43`) devolve
  esse número a partir de `rampSteps`.
- A vaga de movimento escolhe `post_meal_walk` ou `stretching` (`src/engine/planner/select.ts:111` a `:115`).
- A pontuação tem três termos (`src/engine/planner/score.ts:17` a `:26`).
- `Question` tem três tipos: `single`, `multiple` e `scale` (`questions.ts:71` a `:82`). Nenhuma tela usa
  `TextInput` (busca em `src/` e `app/` sem resultado).
- Nenhuma cena de esteira em `assets/illustrations/quests/`; o registro aceita `null` e a tela mostra o fundo
  padrão (`src/features/illustrations/scenes.ts:76`, `:202`; teste "quest sem imagem registrada cai no fallback").

**Objetivos da fatia 1.**

1. B5 a B8 no bloco base, logo depois de B2, para todos.
2. B5 com o que há em casa (esteira, bicicleta ou ergométrica, halteres ou kettlebell, elástico, barra fixa, nenhum);
   B6 com o acesso fora de casa (academia, piscina, parque ou rua, nenhum).
3. B7 com as oito modalidades (várias).
4. B8 com a atividade dos últimos 3 meses e, opcionais, altura (cm) e peso (kg), numa tela só.
5. Questionário versão 5, com as respostas antigas convertidas sem mudar o plano de quem já tem programa.
6. Quest `treadmill` (Body, STR e CON) com meta de sessão; distância calculada para exibição.
7. Ponto de partida pela atividade de B8; "parado" com peso alto para a altura; sem B8, o nível de B2.
8. Rampa: semanas 1 a 3 com a versão mínima (10 min na velocidade de partida); da semana 4, +5 min por semana
   aprovada até 30; depois, +0,3 km/h por semana até +2,0 km/h.
9. +0,2 de pontuação para as quests da modalidade marcada em B7.
10. Vaga de movimento: a esteira, quando B5 tem esteira e B7 tem esteira ou caminhar.
11. Meta da esteira escrita com tempo, velocidade e distância em todas as telas que mostram meta.

**Fora do escopo.** Tudo do "Fora do corte" da spec (inclinação, leitura da esteira pelo Apple Health, quests de
natação e halteres, calorias) e a fatia 2 inteira (registro da sessão e conclusão pelo tempo ou pela distância).
Também fica fora usar B8 no ponto de partida da caminhada (`walk_run`, `post_meal_walk`): o PRODUCT-SPEC cita a
caminhada na linha de B8, mas só dá números para a esteira (MT-Q8).

**Camadas.** `engine` · `ui` · `app`/`features` · `i18n`. `data` só nos testes (fixtures de respostas). `health`
não muda. `assets` não muda nesta fatia (a cena ainda não foi gerada; MT-P1).

**Expo Go.** Roda. `TextInput` e `KeyboardAvoidingView` são do React Native; nenhuma dependência nova.

**Dependências.** `exercise-baseline` (vaga de movimento, passo `movement`, `MOVEMENT_QUEST`) e
`weekly-availability` (versão 4, `availableDays` com os dias da S12) estão no disco, com `test` = done nos
respectivos `STATE.md` e `review` em `in-progress` só pelo gate do orquestrador.

**Muda regra do motor?** Sim. Todas as regras novas têm origem na spec ou no PRODUCT-SPEC, exceto as marcadas como
provisórias sem origem (MT-R7, MT-R9 no número, MT-R10 no mapeamento, MT-R16), que viram perguntas.

#### 1.1 Fontes lidas

- `specs/exercise-modality-treadmill.md` inteira.
- `docs/PRODUCT-SPEC.md` § Questionário (tabela, linhas de B5 a B8 e o parágrafo sobre altura e peso), § Catálogo
  (linha `esteira`, filtros), § Montagem do plano (vaga de movimento, pontuação, nível de dose), § Progressão
  semanal (meta da semana, semanas 1 a 3, Esteira, tabela da revisão, fases e ciclo seguinte).
- `docs/KNOWLEDGE-BASE.md` KB-4 (versão mínima nas semanas 1 a 3), KB-5 (exercício leva mais tempo), KB-8 (dias
  fixos), KB-9 (manhã primeiro).
- `AGENTS.md`, `docs/feature-analysis-guide.md`, `.claude/cycle-policy.md`, `.context/cycle-night.md`.
- `docs/SCREENS.md` (linha `Question` e a tabela "Telas e variações propostas em 2026-11-16, ainda sem artboard",
  que lista esta spec sem artboard; o padrão indicado é "pergunta; card de quest").
- `docs/PENDING.md:318` a `:324` e `docs/design/art-prompts.md:569` a `:577` (prompt da cena `treadmill`, ainda não
  gerada).
- `STATE.md` e `analyze/plan.md` da `exercise-baseline` e da `weekly-availability`.

**Referências não lidas:** nenhuma. A spec não traz print do app de referência e não há artboard para as telas novas.

### 2. Dados (SQLite)

**Nenhuma tabela, coluna ou migration nesta fatia.**

- As respostas novas entram no `payload` JSON de `answers` (`src/data/mappers/answersMapper.ts:18`). B8 vira um
  objeto `{ activity, heightCm?, weightKg? }` dentro do payload. O backup valida esse campo só como objeto JSON
  (`src/data/backup/schema.ts:108` e `:109`), então altura e peso entram no arquivo exportado sem mudança no formato
  e sem subir o `schemaVersion`.
- `questionnaire_version` do backup aceita até `QUESTIONNAIRE_VERSION` (`schema.ts:108`), que passa a 5 sozinho.
- A meta da esteira em `quests_state.goal` é um objeto com `kind: "session"`; o backup só exige a chave `kind`
  (`schema.ts:155`). Os itens de `plan_weeks` não ganham campo: `goal` guarda os minutos da semana e a velocidade sai
  de `rampSteps` (MT-D2), então `isWeekItem` (`src/data/backup/validate.ts:55`) continua igual.
- **Programa em andamento:** continua válido. A subida 4 → 5 (MT-R5) leva equipamento e acesso para B5 e B6 sem
  mudar o que os filtros liberam, e preenche B7 com "Nenhum em especial" e B8 com "Prefiro não informar", que não
  mudam pontuação nem plano. Streak, XP e Dia N não são tocados.
- **Rascunho do questionário em andamento:** `getDraft` descarta rascunho de outra versão
  (`src/data/repositories/AnswersRepository.ts:42`), então quem estiver no meio do questionário ao atualizar recomeça.
  É o comportamento das versões 3 e 4.
- **Dado sensível:** altura e peso ficam no aparelho (SQLite e o backup que você exporta). `EngineError` leva só
  `question` e `reason`, nunca o valor (`src/engine/errors.ts:30` a `:36`). Não há `console.*` em `src/` nem `app/`.
  O plano não usa valores reais em fixtures nem em artefatos.

### 3. Contrato: tipos do motor

Tipos novos e alterados (texto completo em 10.1):

- `options.ts`: `HOME_EQUIPMENT`, `OUTDOOR_ACCESS`, `EQUIPMENT` (a união das duas listas), `MODALITIES`,
  `RECENT_ACTIVITIES`, `PREFER_NOT_OPTION`; tipos `HomeEquipment`, `OutdoorAccess`, `Equipment` (união),
  `Modality`, `RecentActivity`.
- `types.ts`:
  - `Answers.B5` passa a `HomeEquipment | none`; novos `B6`, `B7`, `B8` (`BodyAnswer`).
  - `QuestionnaireSignals` ganha `modalities`, `recentActivity`, `heightCm`, `weightKg`. `equipment` passa a ser a
    união de B5 e B6.
  - `QuestGoal` ganha `{ kind: "session" }`; `PlanGoal` ganha `{ kind: "session"; start: SessionGoal; target:
    SessionGoal }`; `GoalDisplay` ganha `{ kind: "session" }`.
  - `SessionGoal { minutes; speedKmh }` novo.
  - `QuestFilters` ganha `requiresAnyModality?`.
  - `QuestId` ganha `"treadmill"`.
  - `DayQuest`, `WeekGoalView` (e por herança `QuestWeekGoal`) e `ContinuingQuest` (`insight/cycle.ts:13`) ganham
    `session: SessionGoal | null`.
- `questions.ts`: `Question` ganha `BodyQuestion` (`kind: "body"`).
- `catalog/filters.ts`: `QuestConstraints` ganha `modalities`.
- `planner/score.ts`: `ScoreContext` ganha `modalities`.

Funções públicas novas ou alteradas:

```ts
// planner/goals.ts
export function treadmillStart(signals: QuestionnaireSignals): SessionGoal;
export function sessionDistanceKm(session: SessionGoal): number;
export function initialGoalValue(goal: PlanGoal): number | null; // usado por plannedWeekItem
// progression/ramp.ts
export function sessionAt(goal: SessionPlanGoal, steps: number): SessionGoal;
export function weekSession(goal: PlanGoal, rampSteps: number, minimal: boolean, minimalMinutes: number | null): SessionGoal | null;
export function sameSession(a: SessionGoal | null, b: SessionGoal | null): boolean;
// progression/nextCycle.ts
export function carriedGoal(goal: PlanGoal, item: WeekItem): PlanGoal; // antes: (goal, reached: number | null)
// questionnaire/selection.ts
export function chooseBodyActivity(current: unknown, activity: string): BodyAnswer;
export function setBodyMeasure(current: unknown, field: BodyMeasure, value: number | null): BodyAnswer;
// questionnaire/validate.ts
export function isBodyMeasureValid(question: BodyQuestion, field: BodyMeasure, value: number | null): boolean;
```

**Quem quebra** (`rg` pelos nomes):

| Mudança | Usos que precisam de ajuste |
|---------|-----------------------------|
| `QuestConstraints.modalities` obrigatório | `context.ts:57`, `:91` (passam `signals`, que já terá o campo); `catalog.test.ts` (literais sem `modalities`) |
| `ScoreContext.modalities` | `select.ts:44`, `alternatives.ts:22`, `review.ts:176` |
| `PlanGoal` com `session` | `goalDisplay` (`board.ts:23`), `planGoal` (`goals.ts:62`), `questMinutes` (`goals.ts:127`), `goalAt` e `rampLength` (`ramp.ts:43`, `:66`), `carriedGoal` (`nextCycle.ts:30`), `plannedWeekItem` (`journey.ts:37`) |
| `carriedGoal(goal, item)` | `nextCycle.ts:70` e testes de `nextCycle.test.ts` que chamam a função direto |
| `session` em `DayQuest`/`WeekGoalView`/`ContinuingQuest` | `day.ts:101`, `cards.ts:32`, `insight/quest.ts:108`, `insight/cycle.ts:53`; literais em testes de telas (`questScreens.test.ts`, `insightScreens.test.ts`, `weeklyReview.test.ts`) quando comparam objetos inteiros |
| `GoalText` com `session` | `useGoalText.ts:6`, `useQuestText.ts:52` a `:62`, `useQuestDetailText.ts:56` a `:68`, `useReviewText.ts:76` a `:84`, `useMilestoneText.ts:90` |
| `Answers` com B5 novo e B6, B7, B8 obrigatórios | `answersBuilder` e literais de respostas da versão atual nos testes (7.1) |

### 4. Motor (`src/engine`)

#### 4.1 Regras

| Id | Regra | Origem | Constante | Teste |
|----|-------|--------|-----------|-------|
| MT-R1 | B5, B6, B7 e B8 ficam no bloco base, logo depois de B2, para todos | PRODUCT-SPEC § Questionário ("B2 e B5 a B8 ficam no bloco base") | ordem em `QUESTIONS` | `questionnaire.test.ts` "MT-R1: B5 a B8 aparecem depois de B2 sem a área Saúde" |
| MT-R2 | B5 lista o que há em casa; B6, o acesso fora de casa; ambas com "Nenhum" exclusivo | PRODUCT-SPEC linhas B5 e B6 | `HOME_EQUIPMENT`, `OUTDOOR_ACCESS` | "MT-R2: B5 e B6 aceitam Nenhum só sozinho" |
| MT-R3 | B7 lista oito modalidades, várias, com "Nenhum em especial" exclusivo | PRODUCT-SPEC linha B7; a opção exclusiva é MT-D4 / MT-Q1 | `MODALITIES` | "MT-R3: B7 Nenhum em especial vira lista vazia" |
| MT-R4 | B8 exige a atividade (ou "Prefiro não informar"); altura e peso são opcionais, inteiros, entre 100 e 250 cm e entre 30 e 300 kg | PRODUCT-SPEC linha B8; os limites são de sanidade de digitação, sem origem (MT-Q9) | `HEIGHT_CM_MIN/MAX`, `WEIGHT_KG_MIN/MAX` | "MT-R4: altura fora da faixa é out_of_range"; "MT-R4: B8 sem altura e peso é válida" |
| MT-R5 | Questionário versão 5; respostas da 4 sobem assim: `bike` de B5 fica em B5; `gym` e `pool` vão para B6; o que sobrar vazio vira `["none"]`; B5 antiga só conta se Saúde estava em A2; B7 = `["none"]`; B8 = `{ activity: "prefer_not" }` | Padrão do repo (`upgrade.ts:41` a `:50`) e PRODUCT-SPEC B5/B6 | `QUESTIONNAIRE_VERSION = 5` | `answersUpgrade.test.ts` "MT-R5: ..." (cinco casos em 7) |
| MT-R6 | A esteira só é elegível com esteira em B5 e "Esteira em casa" ou "Caminhar na rua" em B7 | Spec, corte mínimo ("elegível para quem tem esteira e marcou esteira ou caminhar"); PRODUCT-SPEC § Filtros cita só B5 (MT-Q6) | `filters.requiresEquipment: ["treadmill"]`, `filters.requiresAnyModality` | `catalog.test.ts` "MT-R6: esteira sem modalidade de caminhada fica de fora" |
| MT-R7 | A esteira sai com as mesmas limitações de `walk_run` (joelho, tornozelo, quadril, articulações, coração ou respiração e as limitações gerais) | **Sem origem, provisória.** Opção conservadora: a rampa chega a ritmo de corrida, e o PRODUCT-SPEC tira a corrida com joelho, tornozelo ou quadril (§ Filtros) | `filters.excludeIf` da `treadmill` | "MT-R7: limitação de tornozelo tira a esteira" |
| MT-R8 | Ponto de partida pela atividade: parado 15 min a 4,5 km/h; caminhadas leves 20 min a 5,0; algum treino 20 min a 6,0; treino regular 25 min a 7,5 | PRODUCT-SPEC § Progressão › Esteira (provisório, sem fonte) | `TREADMILL_START_BY_ACTIVITY` | `treadmill.test.ts` "MT-R8: ..." (`it.each` com as 4 atividades) |
| MT-R9 | Peso alto para a altura conta como "parado": IMC ≥ 30 | Regra: PRODUCT-SPEC § Esteira. **Número sem origem, provisório** (corte de obesidade da OMS; MT-Q2) | `TREADMILL_HIGH_BMI = 30` | "MT-R9: treino regular com IMC 34,6 começa como parado"; "MT-R9: IMC 29,9 mantém a atividade"; "MT-R9: só altura, sem peso, não conta" |
| MT-R10 | Sem B8 (resposta "Prefiro não informar"), vale o nível de B2, pela posição: nenhum → parado; 1 dia → caminhadas leves; 2 ou 3 → algum treino; 4 ou mais → treino regular. Sem B2 também, parado | Regra: PRODUCT-SPEC § Esteira ("Sem B8, vale o nível de B2"). **Mapeamento sem origem, provisório** (MT-Q5) | `RECENT_ACTIVITY_BY_TRAINING_DAYS` | "MT-R10: ..." (`it.each`) |
| MT-R11 | Semanas 1 a 3 pedem a versão mínima: 10 min na velocidade de partida, também nos dias difíceis depois disso | PRODUCT-SPEC § Esteira e § Semanas 1–3; KB-4 | `minimalVersion: 10` no catálogo | `treadmill.test.ts` "MT-R11: parado nas semanas 1 a 3 pede 10 min a 4,5 km/h"; "MT-R11: dia difícil na semana 8 pede 10 min na velocidade de partida" |
| MT-R12 | Da semana 4, cada semana aprovada soma 5 min até 30; depois, +0,3 km/h por semana até +2,0 km/h sobre a partida. O último passo de velocidade para no teto (6,3 → 6,5) | PRODUCT-SPEC § Esteira (provisório); início da rampa na semana 4: KB-4 e `RAMP_START_QUEST_WEEK` (`constants.ts:270`) | `TREADMILL_MINUTES_STEP = 5`, `TREADMILL_TARGET_MINUTES = 30`, `TREADMILL_SPEED_STEP_KMH = 0.3`, `TREADMILL_SPEED_GAIN_KMH = 2` | `sessionAt` com tabela de 0 a 11 passos; `reviewWeek` integrado "MT-R12: semana 4 aprovada leva a 20 min a 4,5 km/h" |
| MT-R13 | Semana abaixo de 50% volta um passo da sessão (na fase de velocidade, tira 0,3 km/h; na de tempo, 5 min) | PRODUCT-SPEC § Revisão ("< 50% volta um passo") | `rampSteps - 1` (`review.ts:141`) | "MT-R13: semana com 40% na fase de velocidade volta para 30 min a 4,8 km/h" |
| MT-R14 | Distância = minutos × km/h ÷ 60; a tela arredonda para 0,1 km | Spec ("a distância é calculada") | `MINUTES_PER_HOUR` | "MT-R14: 15 min a 4,5 km/h dão 1,125 km" |
| MT-R15 | Quest de modalidade marcada em B7 soma 0,2 à pontuação | Spec, decisão de 2026-11-16, e PRODUCT-SPEC § Filtros (provisório, sem fonte) | `SCORE_WEIGHT_MODALITY = 0.2` | `planner.test.ts` "MT-R15: Musculação em B7 soma 0,2 ao treino de força" |
| MT-R16 | Quests de cada modalidade: caminhar na rua → `walk_run`, `post_meal_walk`, `steps`; correr → `walk_run`; esteira → `treadmill`; bicicleta → `cycling`; musculação → `strength_training`; peso do corpo → `push_ups`, `sit_ups`; alongamento ou yoga → `stretching`; natação → nenhuma | **Sem origem, provisória** (MT-Q4) | `QUESTS_BY_MODALITY` | "MT-R16: natação não pontua nenhuma quest"; "MT-R16: duas modalidades da mesma quest somam 0,2 uma vez só" |
| MT-R17 | Vaga de movimento (B2 = Nenhum): joelho ou quadril → `stretching`; senão a esteira, se elegível (MT-R6, MT-R7); senão `post_meal_walk` | PRODUCT-SPEC § Montagem › Vaga de movimento | `MOVEMENT_TREADMILL_QUEST`, `LOW_IMPACT_RESTRICTIONS` | "MT-R17: esteira e caminhar com B2 nenhum põe a esteira na vaga"; "MT-R17: esteira sem B7 de caminhada fica com post_meal_walk"; "MT-R17: joelho com esteira vai para stretching" |
| MT-R18 | O ciclo seguinte parte da sessão atingida; o alvo (30 min e partida + 2,0 km/h do primeiro ciclo) fica | PRODUCT-SPEC § Fases ("partindo das metas atingidas") | `carriedGoal` | `nextCycle.test.ts` "MT-R18: esteira em 30 min a 5,4 km/h começa o ciclo 2 nessa sessão com o mesmo alvo" |
| MT-R19 | A esteira conta os minutos de partida no limite de S9 | PRODUCT-SPEC § Montagem (limite de minutos) | `questMinutes` | "MT-R19: esteira de partida 25 min entra com 25 min no orçamento" |
| MT-R20 | A esteira começa a frequência pelos dias que a pessoa já treina, de 2× a 4× | PRODUCT-SPEC catálogo (`esteira` 2× → 4×); padrão `TRAINING_QUESTS` (`constants.ts:140`) | `TRAINING_QUESTS` | `currentDays.test.ts` "MT-R20: esteira com B2 2 ou 3 dias começa em 2×" |
| MT-R21 | O tempo e a velocidade de partida não mudam com o nível de dose; o nível de dose continua mudando a frequência e o número de quests | PRODUCT-SPEC § Esteira define a partida por B8; a tabela do nível de dose fala de "início da faixa", e a esteira não tem faixa de catálogo (MT-D6) | sem constante | "MT-R21: dose 4 não muda a partida da esteira" |

Casos dos "Sinais de pronto" da spec:

- **Parado, esteira e caminhar:** semanas 1 a 3 pedem 10 min a 4,5 km/h; a semana 4 pede 15 min a 4,5 km/h (passo
  0). Coberto por MT-R11 e MT-R12.
- **Rampa:** passos 1 a 3 → 20, 25 e 30 min a 4,5; passos 4 a 9 → 30 min a 4,8, 5,1, 5,4, 5,7, 6,0, 6,3; passo
  10 → 30 min a 6,5 (teto); `rampLength` = 3 + 7 = 10. Treino regular: 1 passo de tempo (25 → 30) e 7 de
  velocidade (7,8 a 9,3, depois 9,5).
- **"2 km contam como feito com meta de 15 min a 4,5 km/h":** fatia 2. Nesta fatia o toque conclui.

#### 4.2 Pureza e determinismo

- `treadmillStart`, `sessionAt`, `weekSession` e `sessionDistanceKm` recebem dados e devolvem dados; nenhuma lê
  relógio.
- A velocidade é arredondada para 0,1 km/h dentro de `sessionAt` (`Math.round(v × GOAL_DECIMAL_FACTOR) /
  GOAL_DECIMAL_FACTOR`), para 4,5 + 3 × 0,3 sair 5,4 e não 5,3999… O número de passos de velocidade usa
  `GOAL_ROUNDING_TOLERANCE` no `Math.ceil` (2,0 ÷ 0,3 = 6,67 → 7).
- IMC: `weightKg / (heightCm / 100)²`, comparado com `>=`. Os dois precisam existir; só um deles não conta.
- Sem ordem implícita: `QUESTS_BY_MODALITY` vira um `Set` por pontuação, e a esteira entra no fim do catálogo
  (MT-D5), então os desempates por ordem de catálogo das quests que já existem não mudam.

#### 4.3 Catálogo

Quest nova (pela skill `/new-quest`):

| Campo | Valor | Origem |
|-------|-------|--------|
| `id` | `treadmill` | spec |
| `pillar` | `body` | PRODUCT-SPEC linha `esteira` |
| `attributes` | `["STR", "CON"]` | idem |
| `goal` | `{ kind: "session" }` | spec (tempo e velocidade; distância calculada) |
| `frequency` | `{ start: 2, target: 4 }` | PRODUCT-SPEC (2× → 4×) |
| `anchorDefault` | `wake_up` | KB-9 (manhã primeiro); mesma âncora de `walk_run` (MT-D12) |
| `minimalVersion` | `10` (minutos) | PRODUCT-SPEC § Esteira |
| `health` | ausente | spec, fora do corte |
| `filters` | `excludeIf` igual ao de `walk_run`; `requiresEquipment: ["treadmill"]`; `requiresAnyModality: ["treadmill", "walk_street"]` | MT-R6, MT-R7 |

Quests existentes: os filtros não mudam. `strength_training` continua pedindo `gym` (agora vindo de B6) e `cycling`
continua pedindo `bike` (B5). `park_street`, `pool`, `dumbbells`, `resistance_band` e `pull_up_bar` são coletados
mas não liberam quest nesta fatia (natação e halteres ficam para depois, pela spec).

#### 4.4 Erros

Nenhum código novo. B8 inválida usa `INVALID_ANSWERS` com as razões que já existem: `missing` (sem atividade),
`unknown_option` (atividade fora da lista) e `out_of_range` (altura ou peso fora da faixa ou não inteiro).

### 5. Telas (`app/` + `src/features`)

#### 5.1 Rotas

Nenhuma rota nova. `app/(onboarding)/questions.tsx` passa a desenhar `kind: "body"`. A Hoje, a tela da quest, o
histórico, a revisão e o fim do ciclo só mudam o texto da meta.

#### 5.2 Dados na tela

- `useQuestionnaire` (`src/features/onboarding/useQuestionnaire.ts`): `choose` trata `body` com
  `chooseBodyActivity`; método novo `setMeasure(field, value)` com `setBodyMeasure`; `step` expõe
  `measureInvalid: { heightCm: boolean; weightKg: boolean }` calculado por `isBodyMeasureValid`. A regra de faixa
  fica no motor; o hook só repassa.
- Nada novo nos repositórios: o rascunho com B8 é gravado por `saveDraft` como hoje.

#### 5.3 Componentes e estados

**Componente novo `src/ui/components/NumberField.tsx`** (reaproveitável; a fatia 2 usa para tempo, velocidade e
distância). Só tokens: `colors.surface` de fundo, `colors.border` (normal) e `colors.danger` (inválido),
`colors.text`, `colors.textMuted` no placeholder e na dica, `typography.body`, `radius.md`, `space[3]`,
altura mínima `MIN_TOUCH_SIZE`. `TextInput` com `inputMode="numeric"` (teclado numérico no iPhone e
`inputmode="numeric"` no web), `maxLength` do maior valor, filtro que mantém só dígitos, unidade ao lado
("cm", "kg") e texto de ajuda embaixo. O erro só aparece depois do `onBlur`, para não ficar vermelho enquanto a
pessoa digita "1" de "170". `accessibilityLabel` com rótulo e unidade; a dica e o erro vão em `accessibilityHint`.

**`src/ui/components/Screen.tsx`:** prop opcional `avoidKeyboard` que envolve o conteúdo num `KeyboardAvoidingView`
(`behavior="padding"` no iOS) e põe `keyboardShouldPersistTaps="handled"` no `ScrollView`. Sem a prop, nada muda.
Sem isso, no iPhone o teclado cobre os campos e o botão Continuar do rodapé (MT-P2).

**`src/features/onboarding/BodyFields.tsx`:** os dois `NumberField` e a frase de privacidade, ligados a
`step.value` e `setMeasure`.

Estados da B8:

| Estado | Tela |
|--------|------|
| Nada escolhido | lista de atividade sem seleção; campos vazios; Continuar desligado |
| Atividade escolhida, campos vazios | Continuar ligado |
| Altura fora da faixa (depois de sair do campo) | borda e texto `colors.danger` ("Entre 100 e 250 cm"); Continuar desligado |
| Campo apagado | volta a ser opcional; Continuar ligado |
| Salvando | lista e campos desligados (`questionnaire.isSaving`), como as outras perguntas |

Toque repetido: o Continuar já é protegido por `savingRef` (`useQuestionnaire.ts:116`).

**Card da Hoje e tela da quest.** A esteira usa o `QuestCard` como as outras quests. Na meta, o texto da sessão:
"Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)" nas semanas 1 a 3 e nos dias difíceis; "Meta: 30 min a 5,4 km/h
(≈ 2,7 km)" depois. A cena é `null` no registro e a tela mostra o fundo padrão (MT-P1).

**Telas pequenas.** B8 tem 5 opções e 2 campos; a tela já rola (`scroll`). Conferir no iPhone SE (MT-T6).

**Direção visual.** Sem artboard (`docs/SCREENS.md`, tabela de 2026-11-16). O campo segue o `OptionRow` em fundo,
borda e raio, para parecer parte da mesma lista. A skill `brainstorming` não foi usada: é um campo de formulário
dentro de uma tela que já existe, sem decisão de layout aberta.

#### 5.4 i18n e acessibilidade

Chaves em 10.6. `accessibilityLabel` dos campos com rótulo e unidade ("Altura, em centímetros"). As opções de B5 a
B8 passam pela `ChoiceList`, que já anuncia seleção.

### 6. Saúde, notificações e privacidade

- Não lê nem escreve no Apple Health. `HealthLink` não muda.
- Lembretes: a frase do lembrete diário usa `quests.treadmill.action` e `minimalAction`, sem números
  (`src/features/reminders/reminderRequests.ts:26` a `:36`).
- Altura e peso: opcionais, só no aparelho e no backup que você exporta. Nenhum texto do app mostra IMC ou faz
  avaliação do corpo ("nunca mostrada como avaliação", PRODUCT-SPEC § Questionário).

### 7. Testes (Vitest)

Novos, nomeados pela regra:

- `src/engine/__tests__/treadmill.test.ts` (arquivo novo): MT-R8 a MT-R14, MT-R18, MT-R21; tabela de `sessionAt`
  e `rampLength`; `weekSession` no modo mínimo; `sameSession`.
- `questionnaire.test.ts`: MT-R1 a MT-R4; `chooseBodyActivity` e `setBodyMeasure` (apagar um campo tira a chave).
- `answersUpgrade.test.ts`: MT-R5 em cinco casos: B5 `["gym", "bike"]` com Saúde → B5 `["bike"]`, B6 `["gym"]`;
  B5 `["pool"]` com Saúde → B5 `["none"]`, B6 `["pool"]`; B5 `["none"]` → os dois `["none"]`; sem B5 (sem Saúde)
  → os dois `["none"]`; B5 `["gym"]` gravada no rascunho sem Saúde em A2 → os dois `["none"]` (a resposta estava
  escondida e não contava). Todos com B7 `["none"]` e B8 `{ activity: "prefer_not" }` e passando em
  `deriveSignals`. Mais um: respostas da versão 1 chegam à 5.
- `catalog.test.ts`: MT-R6, MT-R7; "academia em B6 libera o treino de força"; "bicicleta em B5 libera Pedalar".
- `planner.test.ts`: MT-R15, MT-R16, MT-R17, MT-R19; "MT-R17: esteira na vaga não sai no corte com S9 = 15".
- `currentDays.test.ts`: MT-R20.
- `weeklyReview.test.ts` (ou `progression.test.ts`): MT-R12 integrado, MT-R13; "goalRaised na fase de velocidade é
  verdadeiro com os mesmos 30 min"; "advanceHold é null quando só a velocidade sobe".
- `nextCycle.test.ts`: MT-R18.
- `src/ui/__tests__/numberField.test.ts`: o helper puro de leitura de dígitos (`"1a7b0"` → 170; `""` → `null`).
- `src/i18n/__tests__/plurals.test.ts` (ou novo `sessionTexts.test.ts`): `today.goal.session` em pt-BR sai
  "15 min a 4,5 km/h (≈ 1,1 km)" e em en "15 min at 4.5 km/h (≈ 1.1 km)"; 5,0 km/h sai com a casa decimal.
- Paridade e `engineKeys.test.ts` pegam B6, B7, B8 e a quest nova sem mudança no teste.

**Casos de referência Life Reset:** os arquivos `life-reset-run-{1,2}.ts` citados no guia não existem
(`src/engine/__tests__/fixtures/` só tem `builders.ts`, como a `weekly-availability` já registrou). Os casos em uso
(`currentDays.test.ts`) usam `signalsBuilder`, que passa a ter `modalities: []` e `recentActivity: null`; nenhum
plano deles muda, porque a esteira exige B5 e B7 que esses casos não têm.

#### 7.1 Testes existentes que mudam, e por quê

Nenhum teste é apagado ou afrouxado.

| Arquivo | Mudança | Por quê |
|---------|---------|---------|
| `fixtures/builders.ts` | `answersBuilder` com `B5: ["none"]`, `B6: ["none"]`, `B7: ["none"]`, `B8: { activity: "prefer_not" }`; `signalsBuilder` com `modalities: []`, `recentActivity: null`, `heightCm: null`, `weightKg: null` | B5 a B8 viram obrigatórias (MT-R1) e os sinais novos são campos obrigatórios |
| `answersUpgrade.test.ts:50` | "o questionário atual é a versão 4" → 5 | MT-R5 |
| `questionnaire.test.ts:54` | "mostra B1, B3, B4 e B5 só com Saúde" → B1, B3, B4 | B5 sai do bloco Saúde |
| `questionnaire.test.ts:100` | "entre 16 e 24" → "entre 20 e 27" | sem Saúde +4 (B5 a B8); com Saúde +3 (B5 já contava). O `desenvolvedor` confirma os números rodando o teste |
| `questionnaire.test.ts:109` a `:116`, `:248`, `:256` a `:280` | B5 `gym`/`pool` passam para B6; "B4 Nenhuma e B5 Nenhum viram listas vazias" ganha B6 e B7 | `gym` e `pool` não são mais opções de B5 |
| `questionnaireFlow.test.ts:94`, `:109`, `:132` a `:143` | o caminho passa a ter B5, B6, B7, B8 depois de B2; totais +4 sem Saúde (16 → 20) e +3 com Saúde (20 → 23, 21 → 24); posição de S2 7 → 11 | MT-R1 |
| `catalog.test.ts:32` a `:36` | 32 → 33 quests | quest nova |
| `catalog.test.ts:19`, `:28`, `:82` a `:134` | `modalities: []` nos literais; "sem equipamento ficam 30" e "piscina não libera nenhuma quest" (continua 30) | `QuestConstraints.modalities`; a esteira exige equipamento |
| `catalog.test.ts:155` | "a versão mínima não passa da meta inicial" trata `session` (10 ≤ 15, a menor partida) | meta sem número no catálogo |
| `src/features/illustrations/__tests__/scenes.test.ts:75` a `:79` | 32 → 33; `treadmill: null` | registro tem uma entrada por quest |
| `nextCycle.test.ts` | chamadas diretas de `carriedGoal(goal, n)` passam a `carriedGoal(goal, item)` | assinatura nova |
| testes que comparam `DayQuest`, `WeekGoalView`, `QuestWeekGoal`, `ReviewCard` ou `ContinuingQuest` inteiros com `toEqual` | acrescentar `session: null` | campo novo. O `desenvolvedor` acha a lista rodando a suíte |
| literais de respostas da versão atual em `src/data/__tests__/` (`AnswersRepository`, `OnboardingRepository`, `ProfileRepository`, `ProgramRepository`, `ReviewRepository`) e em `planner.test.ts`, `planEdit.test.ts`, `questionnaire.test.ts` que não usam o builder | acrescentar B5 (opções novas), B6, B7, B8 onde a resposta passa por `deriveSignals` ou `validateAnswers` | sem elas, `INVALID_ANSWERS` `missing` |

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`.

| Id | Fluxo | Como produzir | Esperado |
|----|-------|---------------|----------|
| MT-T1 | Perguntas novas sem a área Saúde | A2 = Carreira | depois de B2 vêm B5 (em casa), B6 (fora de casa), B7 (modalidade) e B8; textos nos 2 idiomas; "Nenhum" limpa as outras opções em B5, B6 e B7 |
| MT-T2 | Campos de B8 | escolher "Parado"; digitar 50 na altura e sair do campo | erro "Entre 100 e 250 cm" e Continuar desligado; corrigir para 170 libera; apagar os dois campos também libera; letras não entram; o teclado do web é numérico (`inputmode`) |
| MT-T3 | Esteira na vaga de movimento | B2 Nenhum, B5 Esteira, B7 Caminhar na rua, B8 Parado, sem altura e peso | plano com "Esteira em casa"; na Hoje (Dia 1), card com "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)" e fundo padrão no lugar da cena; tela da quest com a mesma meta |
| MT-T4 | Ponto de partida por B2 | B8 "Prefiro não informar", B2 "4 dias ou mais", B5 Esteira, B7 Esteira em casa, A2 Saúde | se a esteira entrar no plano, a versão mínima mostra 7,5 km/h. Se não entrar, trocá-la na revisão do plano (alternativas de Body) |
| MT-T5 | Peso alto para a altura | mesmo de MT-T4 com B8 "Treino regular", 170 cm e 100 kg | versão mínima a 4,5 km/h (IMC 34,6) |
| MT-T6 | Elegibilidade | B5 Esteira, B7 só Musculação | nenhuma esteira no plano nem nas alternativas |
| MT-T7 | Conclusão por toque | card da esteira na Hoje | toque conclui, XP sobe como nas outras quests; desfazer funciona |
| MT-T8 | Programa da versão 4 | semear no banco do navegador respostas da versão 4 com Saúde e B5 `["gym"]` e um programa em andamento, como a `exercise-baseline` fez com a versão 2 | Hoje abre sem erro; a revisão semanal abre e sugere sem `INVALID_ANSWERS` |
| MT-T9 | Meta na fase de velocidade (opcional) | semear `plan_weeks` da esteira com `rampSteps: 4` numa semana ≥ 4 | card "Meta: 30 min a 4,8 km/h (≈ 2,4 km)"; histórico da quest mostra as semanas com tempo e velocidade |
| MT-T10 | iPhone SE | B8 com os campos | lista, campos e rodapé visíveis rolando; nada cortado |

🔒 Só no iPhone (roteiro manual): teclado numérico nativo na B8; o teclado não cobre o campo nem o Continuar
(`avoidKeyboard`); VoiceOver lê "Altura, em centímetros" e a dica; Expo Go abre a versão nova.

### 9. Critérios de aceite (resumo para o `/test`)

- B5 a B8 aparecem para todos, depois de B2, com "Nenhum" exclusivo em B5, B6 e B7.
- B8 aceita só a atividade; altura e peso, quando digitados, ficam entre 100 e 250 cm e entre 30 e 300 kg.
- Esteira, caminhar e B2 Nenhum: a esteira entra na vaga de movimento; semanas 1 a 3 com 10 min a 4,5 km/h;
  semana 4 com 15 min a 4,5 km/h.
- Rampa: +5 min por semana aprovada até 30; depois +0,3 km/h até +2,0; semana abaixo de 50% volta um passo.
- IMC ≥ 30 começa como parado; sem B8, vale B2.
- Modalidade marcada soma 0,2 às quests dela.
- Programa da versão 4 continua com o mesmo plano, a mesma revisão e as mesmas sugestões.
- Meta escrita com tempo, velocidade e distância nas duas línguas, em todas as telas que mostram meta.

## Decisões adotadas sem perguntar

| Id | Decisão | Alternativa | Por quê |
|----|---------|-------------|---------|
| MT-D1 | Cortar em duas fatias; esta entrega questionário, quest, rampa e textos; o registro da sessão fica para a fatia 2 | tudo numa rodada | a spec admite virar épico com motor e telas; a fatia 1 já é testável no navegador e não precisa de migration |
| MT-D2 | `WeekItem.goal` guarda os minutos da semana; a velocidade sai de `rampSteps` e da `PlanGoal` (`sessionAt`) | campo `speed` novo em `WeekItem` | campo novo muda o JSON de `plan_weeks`, a validação exata de chaves do backup (`validate.ts:21` a `:23`) e pede `schemaVersion` novo; `rampSteps` já basta para derivar a sessão |
| MT-D3 | B8 numa tela só, com um tipo de pergunta novo (`body`): lista de atividade e dois campos | dividir em duas perguntas | o PRODUCT-SPEC tem B8 como uma linha; uma tela a menos no questionário |
| MT-D4 | B7 ganha a opção exclusiva "Nenhum em especial" | B7 sem opção de nenhum | sem ela, a subida 4 → 5 teria de inventar uma modalidade para respostas antigas, e isso mudaria a pontuação das sugestões de quem já tem programa. Segue o padrão de B4, B5 e V1 (MT-Q1) |
| MT-D5 | Esteira no fim de `QUEST_CATALOG` | depois de `cycling`, como no PRODUCT-SPEC | os desempates por ordem de catálogo (`select.ts:65`, `alternatives.ts:37`, `review.ts:192`) não mudam para quem não tem esteira |
| MT-D6 | Partida da esteira sem ajuste de dose | aplicar 20% ou 35% como nas outras metas | o PRODUCT-SPEC define a partida por B8; a esteira não tem faixa de catálogo para aplicar a fração |
| MT-D7 | Versão mínima na velocidade de partida, mesmo em dia difícil na fase de velocidade | velocidade da semana | texto literal do PRODUCT-SPEC ("10 minutos na velocidade de partida") |
| MT-D8 | A distância é calculada exata no motor; a tela arredonda para 0,1 km e mostra "≈" | arredondar no motor | é só exibição nesta fatia; a regra de conclusão da fatia 2 compara valores exatos |
| MT-D9 | "Prefiro não informar" vale só para a atividade; altura e peso continuam opcionais e aceitos | apagar os campos ao escolher essa opção | menos estado na tela; com os dois campos preenchidos, o IMC ainda protege o ponto de partida |
| MT-D10 | `Screen` ganha `avoidKeyboard` opcional | `KeyboardAvoidingView` direto na tela | primeira tela com `TextInput`; a fatia 2 vai precisar do mesmo na folha de registro |
| MT-D11 | Esteira entra em `TRAINING_QUESTS` | ficar fora | é treino de frequência variável, como `walk_run` e `cycling` |
| MT-D12 | Âncora padrão `wake_up` | `arrive_home` | KB-9 (manhã primeiro); `walk_run` usa a mesma |
| MT-D13 | B5 antiga só vira B5 e B6 se Saúde estava em A2 | converter sempre | B5 escondida era descartada (`pruneHiddenAnswers`), então não liberava quest; converter sempre daria `strength_training` a quem nunca teve |
| MT-D14 | `QuestConstraints.modalities` obrigatório | opcional | um chamador que esquecesse o campo bloquearia a esteira sem erro de tipo |

## Etapa 2. Blueprint técnico

### 10.1 Contrato

```ts
// src/engine/questionnaire/options.ts
export const HOME_EQUIPMENT = ["treadmill", "bike", "dumbbells", "resistance_band", "pull_up_bar"] as const;
export const OUTDOOR_ACCESS = ["gym", "pool", "park_street"] as const;
/** Everything a quest can require: home equipment (B5) and access outside home (B6). */
export const EQUIPMENT = [...HOME_EQUIPMENT, ...OUTDOOR_ACCESS] as const;
export const MODALITIES = [
  "walk_street",
  "run",
  "treadmill",
  "bike",
  "weights",
  "bodyweight",
  "swimming",
  "stretch_yoga",
] as const;
export const RECENT_ACTIVITIES = ["still", "light_walks", "some_training", "regular_training"] as const;
export const PREFER_NOT_OPTION = "prefer_not";

export type HomeEquipment = (typeof HOME_EQUIPMENT)[number];
export type OutdoorAccess = (typeof OUTDOOR_ACCESS)[number];
export type Equipment = (typeof EQUIPMENT)[number];
export type Modality = (typeof MODALITIES)[number];
export type RecentActivity = (typeof RECENT_ACTIVITIES)[number];
export type PreferNotOption = typeof PREFER_NOT_OPTION;
```

```ts
// src/engine/types.ts
export type BodyMeasure = "heightCm" | "weightKg";

/** B8. The activity is required to continue; height and weight are optional whole numbers. */
export interface BodyAnswer {
  activity?: RecentActivity | PreferNotOption;
  heightCm?: number;
  weightKg?: number;
}

export interface Answers {
  // ...
  B5?: readonly (HomeEquipment | NoneOption)[];
  B6?: readonly (OutdoorAccess | NoneOption)[];
  B7?: readonly (Modality | NoneOption)[];
  B8?: BodyAnswer;
  // ...
}

export interface QuestionnaireSignals {
  // ...
  /** B5 and B6 together: what the equipment filters read. */
  equipment: readonly Equipment[];
  modalities: readonly Modality[];
  /** null when B8 was "prefer not to say". */
  recentActivity: RecentActivity | null;
  heightCm: number | null;
  weightKg: number | null;
}

/** One session of a quest measured in time and speed; the distance is derived. */
export interface SessionGoal {
  minutes: number;
  speedKmh: number;
}

export type QuestGoal = /* ... */ | { kind: "session" };

export type PlanGoal =
  /* ... */
  | { kind: "session"; start: SessionGoal; target: SessionGoal };
export type SessionPlanGoal = Extract<PlanGoal, { kind: "session" }>;

export type GoalDisplay = /* ... */ | { kind: "session" };

export interface QuestFilters {
  excludeIf: readonly Restriction[];
  requiresEquipment: readonly Equipment[];
  /** Any one of these B7 answers makes the quest eligible; absent means no modality is required. */
  requiresAnyModality?: readonly Modality[];
}

export type QuestId = /* ... */ | "treadmill";

export interface DayQuest {
  // ...
  /** The session the day asks for, minimal version included; null for quests without a session goal. */
  session: SessionGoal | null;
}

export interface WeekGoalView {
  // ...
  /** The week's session; the minimal session in the minimal phase; null for quests without a session goal. */
  session: SessionGoal | null;
}
```

```ts
// src/engine/questionnaire/questions.ts
export type BodyQuestion = QuestionBase & {
  kind: "body";
  /** Activity options; the last one is "prefer not to say". */
  options: readonly string[];
  height: { min: number; max: number };
  weight: { min: number; max: number };
};
export type Question = SingleQuestion | MultipleQuestion | ScaleQuestion | BodyQuestion;
export const QUESTIONNAIRE_VERSION = 5;
```

```ts
// src/engine/catalog/filters.ts
export interface QuestConstraints {
  restrictions: readonly Restriction[];
  equipment: readonly Equipment[];
  modalities: readonly Modality[];
}

export function isQuestAllowed(quest: Quest, constraints: QuestConstraints): boolean {
  const blocked = quest.filters.excludeIf.some((restriction) => constraints.restrictions.includes(restriction));
  const equipped = quest.filters.requiresEquipment.every((item) => constraints.equipment.includes(item));
  const wanted = quest.filters.requiresAnyModality;
  const preferred = wanted === undefined || wanted.some((modality) => constraints.modalities.includes(modality));
  return !blocked && equipped && preferred;
}
```

### 10.2 Regras → constantes

```ts
// src/engine/constants.ts
/** B8 input bounds: they reject typos, they are not a health rule. Provisional. */
export const HEIGHT_CM_MIN = 100;
export const HEIGHT_CM_MAX = 250;
export const WEIGHT_KG_MIN = 30;
export const WEIGHT_KG_MAX = 300;

export const TREADMILL_QUEST: QuestId = "treadmill";
/** Starting session by B8 activity. Provisional numbers, without a source. */
export const TREADMILL_START_BY_ACTIVITY: Readonly<Record<RecentActivity, SessionGoal>> = {
  still: { minutes: 15, speedKmh: 4.5 },
  light_walks: { minutes: 20, speedKmh: 5 },
  some_training: { minutes: 20, speedKmh: 6 },
  regular_training: { minutes: 25, speedKmh: 7.5 },
};
/** Without a B8 activity, B2 picks it by position. Provisional. */
export const RECENT_ACTIVITY_BY_TRAINING_DAYS: Readonly<Record<TrainingDays, RecentActivity>> = {
  days_0: "still",
  days_1: "light_walks",
  days_2_3: "some_training",
  days_4_plus: "regular_training",
};
// A high weight for the height starts the treadmill walking. 30 is the WHO obesity cut-off; provisional.
export const TREADMILL_HIGH_BMI = 30;
export const TREADMILL_MINUTES_STEP = 5;
export const TREADMILL_TARGET_MINUTES = 30;
export const TREADMILL_SPEED_STEP_KMH = 0.3;
export const TREADMILL_SPEED_GAIN_KMH = 2;

/** B7 answers that make the treadmill eligible and put it in the movement slot. */
export const TREADMILL_MODALITIES: readonly Modality[] = ["treadmill", "walk_street"];

export const SCORE_WEIGHT_MODALITY = 0.2;
/** Quests each B7 answer favors. Provisional. */
export const QUESTS_BY_MODALITY: Readonly<Record<Modality, readonly QuestId[]>> = {
  walk_street: ["walk_run", "post_meal_walk", "steps"],
  run: ["walk_run"],
  treadmill: ["treadmill"],
  bike: ["cycling"],
  weights: ["strength_training"],
  bodyweight: ["push_ups", "sit_ups"],
  swimming: [],
  stretch_yoga: ["stretching"],
};

export const TRAINING_QUESTS: readonly QuestId[] = [/* ...os 6 atuais */, "treadmill"];
```

### 10.3 Persistência

Nenhuma migration, repositório ou mapper nesta fatia (seção 2). Só os testes de `src/data/__tests__` mudam
(fixtures de respostas da versão 5). `CURRENT_SCHEMA_VERSION` continua 9.

### 10.4 Pseudo-diffs do motor

**`questionnaire/questions.ts`**: B5 sai do bloco Saúde; B5 a B8 entram depois de B2.

```diff
-  {
-    id: "B5",
-    block: "health",
-    kind: "multiple",
-    options: [...EQUIPMENT, NONE_OPTION],
-    minSelections: 1,
-    exclusiveOption: NONE_OPTION,
-    visibleWhen: healthArea,
-  },
   ...
   { id: "B2", block: "base", kind: "single", options: TRAINING_DAYS },
+  { id: "B5", block: "base", kind: "multiple", options: [...HOME_EQUIPMENT, NONE_OPTION], minSelections: 1, exclusiveOption: NONE_OPTION },
+  { id: "B6", block: "base", kind: "multiple", options: [...OUTDOOR_ACCESS, NONE_OPTION], minSelections: 1, exclusiveOption: NONE_OPTION },
+  { id: "B7", block: "base", kind: "multiple", options: [...MODALITIES, NONE_OPTION], minSelections: 1, exclusiveOption: NONE_OPTION },
+  {
+    id: "B8",
+    block: "base",
+    kind: "body",
+    options: [...RECENT_ACTIVITIES, PREFER_NOT_OPTION],
+    height: { min: HEIGHT_CM_MIN, max: HEIGHT_CM_MAX },
+    weight: { min: WEIGHT_KG_MIN, max: WEIGHT_KG_MAX },
+  },
   { id: "S1", block: "base", kind: "single", options: SLEEP_QUALITIES },
```

O comentário de `questions.ts:96` ("then the base block from B2") continua certo.

**`questionnaire/validate.ts`**: caso `body`.

```ts
function isMeasure(value: unknown, range: { min: number; max: number }): boolean {
  return typeof value === "number" && Number.isInteger(value) && value >= range.min && value <= range.max;
}

export function isBodyMeasureValid(question: BodyQuestion, field: BodyMeasure, value: number | null): boolean {
  return value === null || isMeasure(value, field === "heightCm" ? question.height : question.weight);
}

// em validateQuestion
case "body": {
  if (typeof value !== "object" || value === null || Array.isArray(value)) invalid(question.id, "missing");
  const answer = value as Record<string, unknown>;
  if (answer.activity === undefined) invalid(question.id, "missing");
  if (typeof answer.activity !== "string" || !question.options.includes(answer.activity)) {
    invalid(question.id, "unknown_option");
  }
  if (answer.heightCm !== undefined && !isMeasure(answer.heightCm, question.height)) invalid(question.id, "out_of_range");
  if (answer.weightKg !== undefined && !isMeasure(answer.weightKg, question.weight)) invalid(question.id, "out_of_range");
  return;
}
```

**`questionnaire/selection.ts`**:

```ts
function bodyOf(current: unknown): BodyAnswer {
  return typeof current === "object" && current !== null && !Array.isArray(current) ? { ...(current as BodyAnswer) } : {};
}

export function chooseBodyActivity(current: unknown, activity: string): BodyAnswer {
  return { ...bodyOf(current), activity: activity as BodyAnswer["activity"] };
}

/** An empty field removes the measure, so the answer never stores a blank. */
export function setBodyMeasure(current: unknown, field: BodyMeasure, value: number | null): BodyAnswer {
  const next = bodyOf(current);
  if (value === null) delete next[field];
  else next[field] = value;
  return next;
}
```

**`questionnaire/signals.ts`**:

```diff
-    equipment: withoutNone(answers.B5),
+    equipment: [...withoutNone(answers.B5), ...withoutNone(answers.B6)],
+    modalities: withoutNone(answers.B7),
+    recentActivity: activityOf(required(answers.B8, "B8")),
+    heightCm: answers.B8?.heightCm ?? null,
+    weightKg: answers.B8?.weightKg ?? null,
```

com `activityOf(b8) = b8.activity === PREFER_NOT_OPTION || b8.activity === undefined ? null : b8.activity`.

**`questionnaire/upgrade.ts`**:

```ts
// Version 4 asked B5 only with the health area, mixing home equipment with places. Version 5 splits it into B5
// (home) and B6 (outside); an answer hidden in version 4 never counted, so it does not count now.
const MOVED_TO_ACCESS: readonly string[] = ["gym", "pool"];

const v4ToV5: AnswersUpgrade = (answers) => {
  const areas = Array.isArray(answers.A2) ? answers.A2 : [];
  const previous = areas.includes("health") && Array.isArray(answers.B5) ? answers.B5 : [];
  const home = previous.filter((item) => item === "bike");
  const access = previous.filter((item) => MOVED_TO_ACCESS.includes(item));
  return {
    ...answers,
    B5: home.length > 0 ? home : [NONE_OPTION],
    B6: access.length > 0 ? access : [NONE_OPTION],
    // No modality and no B8: neither changes the score nor the starting point of an old program.
    B7: answers.B7 ?? [NONE_OPTION],
    B8: answers.B8 ?? { activity: PREFER_NOT_OPTION },
  };
};

export const ANSWERS_UPGRADES = { 1: v1ToV2, 2: v2ToV3, 3: v3ToV4, 4: v4ToV5 };
```

**`catalog/quests.ts`**: quest nova no fim da lista.

```ts
  {
    id: "treadmill",
    pillar: "body",
    attributes: ["STR", "CON"],
    goal: { kind: "session" },
    frequency: { start: 2, target: 4 },
    anchorDefault: "wake_up",
    minimalVersion: 10,
    filters: {
      // The ramp reaches running speeds, so the treadmill leaves out the same limitations as running outside.
      excludeIf: ["knee", "ankle", "hip", "joints", "heart_breathing", ...GENERAL_LIMITATIONS],
      requiresEquipment: ["treadmill"],
      requiresAnyModality: TREADMILL_MODALITIES,
    },
  },
```

`TREADMILL_MODALITIES` vem de `constants.ts`; se o import criar ciclo (`constants.ts` importa `types.ts`, e
`catalog` importa `constants`), o `desenvolvedor` escreve a lista literal no catálogo e o teste MT-R6 compara as
duas.

**`planner/goals.ts`**:

```ts
function bodyMassIndex(heightCm: number | null, weightKg: number | null): number | null {
  if (heightCm === null || weightKg === null) return null;
  const meters = heightCm / CENTIMETERS_PER_METER;
  return weightKg / (meters * meters);
}

/** B8 activity, or B2 without it; a high weight for the height starts as standing still. */
export function treadmillStart(signals: QuestionnaireSignals): SessionGoal {
  const bmi = bodyMassIndex(signals.heightCm, signals.weightKg);
  const byAnswers =
    signals.recentActivity ??
    (signals.trainingDays === null ? "still" : RECENT_ACTIVITY_BY_TRAINING_DAYS[signals.trainingDays]);
  const activity = bmi !== null && bmi >= TREADMILL_HIGH_BMI ? "still" : byAnswers;
  return TREADMILL_START_BY_ACTIVITY[activity];
}

export function sessionDistanceKm(session: SessionGoal): number {
  return (session.minutes * session.speedKmh) / MINUTES_PER_HOUR;
}

// em planGoal
case "session": {
  const start = treadmillStart(input.signals);
  return {
    kind: "session",
    start,
    target: { minutes: TREADMILL_TARGET_MINUTES, speedKmh: roundToTenth(start.speedKmh + TREADMILL_SPEED_GAIN_KMH) },
  };
}

// em questMinutes
if (goal.kind === "session") return goal.start.minutes;

export function initialGoalValue(goal: PlanGoal): number | null {
  if (goal.kind === "yes_no") return null;
  return goal.kind === "session" ? goal.start.minutes : goal.start;
}
```

`CENTIMETERS_PER_METER = 100` em `constants.ts`. `roundToTenth` pode ficar em `goals.ts` com
`GOAL_DECIMAL_FACTOR`.

**`planner/journey.ts:37`**:

```diff
-    goal: quest.goal.kind === "yes_no" ? null : quest.goal.start,
+    goal: initialGoalValue(quest.goal),
```

**`planner/score.ts`**:

```diff
 export interface ScoreContext {
   profile: Profile;
   areaPillars: ReadonlySet<Pillar>;
   covered: ReadonlySet<Attribute>;
+  /** B7 answers. */
+  modalities: readonly Modality[];
 }
 ...
+  const preferred = context.modalities.some((modality) => QUESTS_BY_MODALITY[modality].includes(quest.id)) ? 1 : 0;
   return (
     SCORE_WEIGHT_MATCH * matches +
     SCORE_WEIGHT_PILLAR_GAP * pillarGap +
-    SCORE_WEIGHT_NEW_ATTRIBUTE * addsAttribute
+    SCORE_WEIGHT_NEW_ATTRIBUTE * addsAttribute +
+    SCORE_WEIGHT_MODALITY * preferred
   );
```

`select.ts:44`, `alternatives.ts:22` e `review.ts:176` acrescentam `modalities: signals.modalities`.

**`planner/select.ts`** (vaga de movimento):

```diff
-  const movement = movementQuest(signals);
+  const movement = movementQuest(signals, isEligible);
   if (movement && isEligible(movement)) selected.push({ questId: movement, step: "movement", score: null });
 ...
-function movementQuest(signals: QuestionnaireSignals): QuestId | null {
+function movementQuest(signals: QuestionnaireSignals, isEligible: (id: QuestId) => boolean): QuestId | null {
   if (signals.trainingDays !== MOVEMENT_SLOT_TRAINING_DAYS) return null;
   const lowImpact = signals.restrictions.some((restriction) => LOW_IMPACT_RESTRICTIONS.includes(restriction));
-  return lowImpact ? LOW_IMPACT_MOVEMENT_QUEST : MOVEMENT_QUEST;
+  if (lowImpact) return LOW_IMPACT_MOVEMENT_QUEST;
+  return isEligible(TREADMILL_QUEST) ? TREADMILL_QUEST : MOVEMENT_QUEST;
 }
```

A elegibilidade já inclui B5 com esteira e B7 com esteira ou caminhar (MT-R6), então a regra do PRODUCT-SPEC fica
numa linha.

**`progression/ramp.ts`**:

```ts
function minuteSteps(goal: SessionPlanGoal): number {
  return Math.max(0, Math.ceil((goal.target.minutes - goal.start.minutes) / TREADMILL_MINUTES_STEP));
}

function speedSteps(goal: SessionPlanGoal): number {
  const gain = goal.target.speedKmh - goal.start.speedKmh;
  return Math.max(0, Math.ceil(gain / TREADMILL_SPEED_STEP_KMH - GOAL_ROUNDING_TOLERANCE));
}

/** Time goes up first, one step per approved week; speed only moves once the time reached its target. */
export function sessionAt(goal: SessionPlanGoal, steps: number): SessionGoal {
  const timeSteps = minuteSteps(goal);
  const minutes = Math.min(goal.target.minutes, goal.start.minutes + Math.min(steps, timeSteps) * TREADMILL_MINUTES_STEP);
  const speed = goal.start.speedKmh + Math.max(0, steps - timeSteps) * TREADMILL_SPEED_STEP_KMH;
  return { minutes, speedKmh: roundToTenth(Math.min(goal.target.speedKmh, speed)) };
}

export function weekSession(
  goal: PlanGoal,
  rampSteps: number,
  minimal: boolean,
  minimalMinutes: number | null,
): SessionGoal | null {
  if (goal.kind !== "session") return null;
  if (minimal && minimalMinutes !== null) return { minutes: minimalMinutes, speedKmh: goal.start.speedKmh };
  return sessionAt(goal, rampSteps);
}

export function sameSession(a: SessionGoal | null, b: SessionGoal | null): boolean {
  return a?.minutes === b?.minutes && a?.speedKmh === b?.speedKmh;
}

// goalAt
case "session":
  return sessionAt(goal, steps).minutes;
// rampLength
case "session":
  return minuteSteps(goal) + speedSteps(goal);
```

**`progression/day.ts:96` a `:111`**:

```diff
     return {
       ...
       dayGoal: asksMinimal ? minimalVersion : item.goal,
+      session: weekSession(quest.goal, item.rampSteps, asksMinimal, minimalVersion),
       ...
```

**`progression/board.ts:23`**: `case "session": return { kind: "session" };`

**`progression/cards.ts`**:

```diff
 function goalView(state, item, quest, weekNumber): WeekGoalView {
+  const minimalPhase = isMinimalPhase(state, { item, quest, weekNumber });
   return {
     goal: item.goal,
     frequency: item.frequency,
-    minimalPhase: isMinimalPhase(state, { item, quest, weekNumber }),
+    minimalPhase,
+    session: weekSession(quest.goal, item.rampSteps, minimalPhase, catalogQuest(item.questId).minimalVersion),
   };
 }
 ...
   if (
     next.goal !== current.goal ||
+    !sameSession(next.session, current.session) ||
     next.frequency !== current.frequency ||
 ...
-function goalRaisedOf(item: WeekItem, nextItem: WeekItem | undefined): boolean {
-  return nextItem !== undefined && nextItem.rampSteps > item.rampSteps && nextItem.goal !== item.goal;
+function goalRaisedOf(goal: PlanGoal, item: WeekItem, nextItem: WeekItem | undefined): boolean {
+  if (nextItem === undefined || nextItem.rampSteps <= item.rampSteps) return false;
+  return (
+    nextItem.goal !== item.goal ||
+    !sameSession(weekSession(goal, nextItem.rampSteps, false, null), weekSession(goal, item.rampSteps, false, null))
+  );
 }
```

e a chamada em `:100` passa `quest.goal`.

**`insight/quest.ts:108`** e **`insight/cycle.ts:53`**: acrescentam `session` com `weekSession` (no histórico,
`minimal` = a fase mínima da semana; no fim do ciclo, `false`). `ContinuingQuest` ganha `session`.

**`progression/nextCycle.ts`**:

```diff
-export function carriedGoal(goal: PlanGoal, reached: number | null): PlanGoal {
-  if (reached === null || goal.kind === "yes_no") return goal;
+export function carriedGoal(goal: PlanGoal, item: WeekItem): PlanGoal {
+  if (goal.kind === "session") return { ...goal, start: sessionAt(goal, item.rampSteps) };
+  const reached = item.goal;
+  if (reached === null || goal.kind === "yes_no") return goal;
   if (goal.kind === "amount" && goal.targetUnit !== undefined) return goal;
   return { ...goal, start: reached };
 }
 ...
-      goal: carriedGoal(quest.goal, item.goal),
+      goal: carriedGoal(quest.goal, item),
```

O item da semana 1 do ciclo novo continua com `goal: item.goal` (os minutos atingidos) e `rampSteps: 0`, que bate
com `sessionAt(nova meta, 0)`.

### 10.5 Telas: árvore de arquivos

```
src/ui/components/
  NumberField.tsx          (novo) campo numérico com unidade, dica e erro depois do blur
  numberText.ts            (novo) parseWholeNumber(text): number | null, testado em src/ui/__tests__
  Screen.tsx               prop avoidKeyboard
src/features/onboarding/
  BodyFields.tsx           (novo) altura e peso + frase de privacidade
  useQuestionnaire.ts      body em choose; setMeasure; measureInvalid no step
  questionOptions.ts       sem mudança (body tem options)
src/features/today/
  useGoalText.ts           GoalText = (display, value, session?) ; caso "session"
  useQuestText.ts          goal(): com session, usa o texto da sessão também na versão mínima
src/features/quest/
  useQuestDetailText.ts    dayValue e weekGoal com session
src/features/review/
  useReviewText.ts         weekGoal com session
src/features/milestones/
  useMilestoneText.ts      passa quest.session
src/features/illustrations/
  scenes.ts                QUEST_SCENES.treadmill = null; QUEST_SCENE_FOCUS.treadmill = DEFAULT_SCENE_FOCUS
app/(onboarding)/
  questions.tsx            kind "body": ChoiceList single + BodyFields; Screen avoidKeyboard
```

**`useGoalText.ts`**:

```ts
export type GoalText = (display: GoalDisplay, value: number, session?: SessionGoal | null) => string | null;
// ...
case "session":
  return session
    ? t("today.goal.session", {
        minutes: session.minutes,
        speed: session.speedKmh,
        distance: sessionDistanceKm(session),
      })
    : t("today.goal.units.minutes", { count: value });
```

**`useQuestText.ts` `goal()`**:

```diff
   const goal = (quest: BoardQuest): string | null => {
     const progress = amountProgress(quest);
+    const session = quest.session === null ? null : goalText(quest.goalDisplay, quest.dayGoal ?? 0, quest.session);
     if (quest.minimalPhase || quest.difficultMinimal) {
-      return t("today.quest.minimal", { minimal: progress ?? minimal(quest) });
+      return t("today.quest.minimal", { minimal: progress ?? session ?? minimal(quest) });
     }
     if (progress !== null) return progress;
-    const value = quest.dayGoal === null ? null : goalText(quest.goalDisplay, quest.dayGoal);
+    const value = session ?? (quest.dayGoal === null ? null : goalText(quest.goalDisplay, quest.dayGoal));
     return value === null ? null : t("today.quest.goal", { goal: value });
   };
```

O mesmo padrão em `useQuestDetailText.dayValue`/`weekGoal` e `useReviewText.weekGoal`: com `session`, o texto da
sessão substitui `quests.<id>.minimal` na fase mínima.

**`questions.tsx`** (trecho):

```tsx
<IllustratedScreen ... scroll avoidKeyboard={question.kind === "body"} footer={footer}>
  ...
  {question.kind === "scale" ? (
    <ScaleSelector ... />
  ) : (
    <ChoiceList
      key={question.id}
      mode={question.kind === "body" ? "single" : question.kind}
      options={questionOptions(t, question)}
      selected={selectedOf(question, value)}
      ...
    />
  )}
  {question.kind === "body" ? (
    <BodyFields question={question} value={value} invalid={step.measureInvalid} disabled={questionnaire.isSaving} onChange={questionnaire.setMeasure} />
  ) : null}
```

`selectedOf` (no `questionOptions.ts`, perto dos outros helpers de tela): para `body`, `[value.activity]` quando
houver.

**`NumberField.tsx`** (props):

```ts
export interface NumberFieldProps {
  label: string;
  unit: string;
  value: number | null;
  /** Shown under the field: the range, or why it is optional. */
  hint: string;
  /** Shown instead of the hint once the field lost focus with an invalid value. */
  errorText: string;
  invalid: boolean;
  maxLength: number;
  disabled?: boolean;
  accessibilityLabel: string;
  onChange: (value: number | null) => void;
}
```

### 10.6 i18n

Mesma árvore em `pt-BR.ts` e `en.ts`. Rode `/i18n-sync`.

```
onboarding.B5.title                 "O que você tem em casa para se exercitar?" | "What do you have at home to exercise with?"
onboarding.B5.options.treadmill     "Esteira" | "Treadmill"
onboarding.B5.options.bike          "Bicicleta ou ergométrica" | "Bike or exercise bike"
onboarding.B5.options.dumbbells     "Halteres ou kettlebell" | "Dumbbells or kettlebell"
onboarding.B5.options.resistance_band "Elástico" | "Resistance band"
onboarding.B5.options.pull_up_bar   "Barra fixa" | "Pull-up bar"
onboarding.B5.options.none          "Nenhum" | "None"
onboarding.B6.title                 "A que você tem acesso fora de casa?" | "What can you use outside home?"
onboarding.B6.options.gym           "Academia" | "Gym"
onboarding.B6.options.pool          "Piscina" | "Pool"
onboarding.B6.options.park_street   "Parque ou rua" | "Park or street"
onboarding.B6.options.none          "Nenhum" | "None"
onboarding.B7.title                 "Que tipo de exercício você prefere?" | "What kind of exercise do you prefer?"
onboarding.B7.options.walk_street   "Caminhar na rua" | "Walking outside"
onboarding.B7.options.run           "Correr" | "Running"
onboarding.B7.options.treadmill     "Esteira em casa" | "Treadmill at home"
onboarding.B7.options.bike          "Bicicleta" | "Cycling"
onboarding.B7.options.weights       "Musculação" | "Weight training"
onboarding.B7.options.bodyweight    "Treino em casa com o peso do corpo" | "Bodyweight training at home"
onboarding.B7.options.swimming      "Natação" | "Swimming"
onboarding.B7.options.stretch_yoga  "Alongamento ou yoga" | "Stretching or yoga"
onboarding.B7.options.none          "Nenhum em especial" | "No preference"
onboarding.B8.title                 "Como foi sua atividade nos últimos 3 meses?" | "How active were you in the last 3 months?"
onboarding.B8.options.still         "Fiquei parado" | "Mostly inactive"
onboarding.B8.options.light_walks   "Caminhadas leves" | "Light walks"
onboarding.B8.options.some_training "Algum treino" | "Some training"
onboarding.B8.options.regular_training "Treino regular" | "Regular training"
onboarding.B8.options.prefer_not    "Prefiro não informar" | "I'd rather not say"
questionnaire.body.privacy          "Altura e peso são opcionais. Ficam só neste aparelho e servem para escolher um começo seguro na esteira." | "Height and weight are optional. They stay on this device and only help pick a safe start on the treadmill."
questionnaire.body.height           "Altura" | "Height"
questionnaire.body.weight           "Peso" | "Weight"
questionnaire.body.cm               "cm" | "cm"
questionnaire.body.kg               "kg" | "kg"
questionnaire.body.range            "Opcional · de {{min}} a {{max}} {{unit}}" | "Optional · {{min}} to {{max}} {{unit}}"
questionnaire.body.outOfRange       "Use um número entre {{min}} e {{max}} {{unit}}" | "Use a number from {{min}} to {{max}} {{unit}}"
questionnaire.body.heightA11y       "Altura, em centímetros" | "Height, in centimeters"
questionnaire.body.weightA11y       "Peso, em quilos" | "Weight, in kilograms"
quests.treadmill.name               "Esteira em casa" | "Home treadmill"
quests.treadmill.minimal            "10 minutos de esteira" | "10 minutes on the treadmill"
quests.treadmill.action             "andar na esteira" | "walk on the treadmill"
quests.treadmill.minimalAction      "andar 10 minutos na esteira" | "walk 10 minutes on the treadmill"
today.goal.session                  "{{minutes}} min a {{speed, number(minimumFractionDigits: 1; maximumFractionDigits: 1)}} km/h (≈ {{distance, number(maximumFractionDigits: 1)}} km)"
                                    | "{{minutes}} min at {{speed, number(minimumFractionDigits: 1; maximumFractionDigits: 1)}} km/h (≈ {{distance, number(maximumFractionDigits: 1)}} km)"
```

O `desenvolvedor` confere se o i18next aceita as duas opções separadas por `;` no `number(...)`; se não aceitar,
passa `formatParams` pelo código. A chave `onboarding.B5.title` atual ("Equipamentos") muda de texto. Sem
`errors.<CODE>` novo.

### 10.7 Docs

- `docs/SCREENS.md`: linha `Question` com B5 a B8 no bloco base e o campo numérico de B8; linha da spec na tabela
  "ainda sem artboard" passa a dizer que a pergunta e a meta saíram nesta fatia e o registro ficou para a fatia 2.
- Nada em `PRODUCT-SPEC.md` nem `KNOWLEDGE-BASE.md` (proibido no `/cycle`); as mudanças propostas estão nas
  perguntas.

### 10.8 Ordem de implementação e commits

Ordem: engine → ui → app → i18n. Como na `weekly-availability`, o `t` tipado e o `engineKeys.test.ts` pedem o
i18n no mesmo passo para cada commit ficar verde; o `revisor-codigo` decide se o commit de i18n vai antes.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(engine): split exercise questions into home equipment, access, modality and body` | `questionnaire/options.ts`, `questions.ts`, `validate.ts`, `selection.ts`, `signals.ts`, `upgrade.ts`, `types.ts` (Answers, sinais, BodyAnswer), `constants.ts` (limites de B8), testes do questionário, `answersUpgrade.test.ts`, `fixtures/builders.ts` |
| 2 | `feat(engine): add the treadmill quest with a time and speed session goal` | `catalog/quests.ts`, `catalog/filters.ts`, `types.ts` (SessionGoal, PlanGoal, GoalDisplay, QuestFilters, views), `constants.ts` (esteira), `planner/goals.ts`, `planner/journey.ts`, `progression/ramp.ts`, `day.ts`, `board.ts`, `cards.ts`, `nextCycle.ts`, `insight/quest.ts`, `insight/cycle.ts`, `treadmill.test.ts`, `catalog.test.ts`, `nextCycle.test.ts` e os testes de tela do motor |
| 3 | `feat(engine): favor the preferred modality and put the treadmill in the movement slot` | `planner/score.ts`, `select.ts`, `alternatives.ts`, `progression/review.ts`, `constants.ts` (modalidade), `planner.test.ts`, `currentDays.test.ts` |
| 4 | `test(data): answers fixtures of questionnaire version 5` | `src/data/__tests__/*` |
| 5 | `feat(ui): number field and keyboard-aware screen` | `NumberField.tsx`, `numberText.ts`, `Screen.tsx`, `src/ui/__tests__/numberField.test.ts` |
| 6 | `feat(app): body question and treadmill session goal texts` | `questions.tsx`, `BodyFields.tsx`, `useQuestionnaire.ts`, `questionOptions.ts`, `useGoalText.ts`, `useQuestText.ts`, `useQuestDetailText.ts`, `useReviewText.ts`, `useMilestoneText.ts`, `scenes.ts`, `scenes.test.ts` |
| 7 | `feat(i18n): exercise questions and treadmill texts` | `pt-BR.ts`, `en.ts`, teste de texto da sessão |
| 8 | `docs(docs): question screen with the exercise and body questions` | `docs/SCREENS.md` |
| 9 | `docs(features): exercise-modality-treadmill` | `docs/features/exercise-modality-treadmill/` |

`src/engine/constants.ts`, `types.ts`, `pt-BR.ts` e `en.ts` também mudaram nas três features anteriores; o plano
de commits por feature usa o snapshot (`.context/cycle-night.md`).

### 10.9 Pós-entrega e pendências manuais

| Id | Pendência | Quando |
|----|-----------|--------|
| MT-P1 | Ligar a cena `treadmill` quando ela for gerada: salvar `assets/illustrations/quests/treadmill.webp` (até 100 KB) e trocar `null` pelo import em `QUEST_SCENES`. A geração já está em `docs/PENDING.md` (item da fila de refação) | depois de a arte existir; não bloqueia |
| MT-P2 | Conferir no iPhone a B8: teclado numérico, o teclado sem cobrir o campo nem o Continuar, VoiceOver lendo "Altura, em centímetros" | depois do `/test` |
| MT-P3 | Aviso: quem estiver no meio do questionário ao atualizar recomeça (rascunho da versão 4 é descartado) | ao instalar a versão nova |

Sem backup obrigatório (não há migration). Rollback: reverter os commits basta; respostas da versão 5 gravadas
ficam com `questionnaire_version = 5`, e um app antigo leria a versão como desconhecida (`unknown_version`). Por
isso, se reverter, refaça o questionário.

## Fatia 2 (fora desta rodada): registro da sessão

Esboço para o próximo `/analyze`, não é blueprint aprovado.

- **Motor:** `sessionMeetsGoal(goal: SessionGoal, record: SessionRecord): boolean`, verdadeiro se `record.minutes ≥
  goal.minutes` ou `distância(record) ≥ distância(goal)`. Registro com tempo e velocidade (distância calculada) ou
  só distância. Caso da spec: 2 km contra 15 min a 4,5 km/h (1,125 km) conta. Regra parecida com
  `planAmountChange` (`progression/amount.ts:50`): gravar sessão que atinge a meta conclui; editar para abaixo
  desfaz.
- **Dados:** migration `0010_quest_sessions` (`program_id`, `quest_id`, `date`, `minutes`, `speed_deci_kmh`,
  `distance_m`, `updated_at`, `UNIQUE (program_id, quest_id, date)`), repositório no molde do `AmountRepository`,
  escrita junto da conclusão na transação do `CompletionRepository.complete`; tabela no backup e passo `9` em
  `BACKUP_UPGRADES` (`quest_sessions: []`).
- **Telas:** folha de registro (Sheet) no card e na tela da quest, com `NumberField` de decimal (estender o campo
  desta fatia), alternância "tempo e velocidade" / "só distância".
- **Pendência:** exportar backup antes de instalar a versão com a migration.

## Perguntas em aberto

Cada item traz a opção adotada nesta rodada.

1. **MT-Q1. B7 com "Nenhum em especial".** A opção não está na linha de B7 do PRODUCT-SPEC. Sem ela, respostas antigas
   precisariam de uma modalidade inventada, que mudaria as sugestões de quem já tem programa. **Adotado:** a opção
   exclusiva, como em B4, B5 e V1. Proposta para o PRODUCT-SPEC: acrescentar "Nenhum em especial" às opções de B7.
2. **MT-Q2. O que é "peso alto para a altura".** O PRODUCT-SPEC não dá número. **Adotado:** IMC ≥ 30 (corte de
   obesidade da OMS), provisório. Alternativa mais cautelosa: 25 (sobrepeso), que faria mais gente começar
   caminhando.
3. **MT-Q3. Limitações que tiram a esteira.** Sem origem. **Adotado:** as mesmas de `walk_run` (joelho, tornozelo,
   quadril, articulações, coração ou respiração, limitações gerais). Alternativa: só joelho e quadril, já que a
   esteira começa caminhando.
4. **MT-Q4. Quais quests cada modalidade favorece.** Sem origem. **Adotado:** o mapa de MT-R16 (caminhar na rua →
   `walk_run`, `post_meal_walk`, `steps`; natação → nenhuma até existir a quest). Proposta: registrar o mapa no
   PRODUCT-SPEC § Filtros.
5. **MT-Q5. B2 → atividade quando B8 é "Prefiro não informar".** O PRODUCT-SPEC diz "vale o nível de B2" sem tabela.
   **Adotado:** pela posição (nenhum → parado, 1 dia → caminhadas leves, 2 ou 3 → algum treino, 4 ou mais → treino
   regular).
6. **MT-Q6. Elegibilidade da esteira.** O PRODUCT-SPEC § Filtros diz "só para quem marcou esteira em B5"; a spec pede
   também esteira ou caminhar em B7. **Adotado:** a regra da spec (B5 e B7). Proposta: alinhar o texto de § Filtros.
7. **MT-Q7. A spec continua `approved` com a fatia 2 pendente?** **Adotado:** este plano não mexe na spec. Recomendo
   que o `/spec --sync` não a marque como entregue e que a fatia 2 vire uma spec filha (por exemplo,
   `treadmill-session-log`), com a migration e o registro.
8. **MT-Q8. B8 no ponto de partida da caminhada.** A linha de B8 cita "esteira e caminhada", mas só a esteira tem
   números. **Adotado:** só a esteira usa B8. Proposta: números para `walk_run` e `post_meal_walk`, ou tirar
   "caminhada" da linha de B8.
9. **MT-Q9. Faixa aceita na digitação.** **Adotado:** 100 a 250 cm e 30 a 300 kg, inteiros. São limites contra erro
   de digitação, não regra de saúde.
10. **MT-Q10. Contagem de perguntas.** O PRODUCT-SPEC diz "14 a 23 perguntas"; com B5 a B8 no bloco base, o app passa
    a mostrar entre 20 e 27. **Adotado:** o número do código; proposta de atualizar o PRODUCT-SPEC.
