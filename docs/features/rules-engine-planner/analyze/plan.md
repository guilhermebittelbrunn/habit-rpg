# Plano: rules-engine-planner (F1, subtarefa 2 de 3: planner da semana 1)

Spec de origem: [`specs/rules-engine.md`](../../../../specs/rules-engine.md) (`status: in-progress`,
épico de 3 subtarefas). A subtarefa 1 (`rules-engine-profile-catalog`) está em `origin/main` desde
`9dc814c`, e a §11 do plano dela recorta o épico: esta subtarefa entrega o planner da semana 1 com os 8
passos, o nível de dose, a pontuação, a distribuição na semana, a migration 3 e, se a pendência P1
permitir, as fixtures `life-reset-run-1/2`. Este plano cobre só isso. A subtarefa 3
(`rules-engine-progression-xp`) e a F2 (`onboarding-questionnaire`) vêm depois, na mesma rodada do
`/cycle`, no mesmo working tree.

Plano feito em rodada autônoma do `/cycle` (2026-11-09), sem perguntas ao usuário. A ordem de decisão foi:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade
real, o menor raio de impacto. Regra sem origem recebe a opção conservadora (menos quests, rampa mais
lenta), fica marcada como **provisória** e vira pergunta em "Perguntas em aberto". As regras seguem a
numeração do épico: a subtarefa 1 parou em R47, esta começa em R48; as decisões e perguntas também
continuam a numeração (D16 em diante, Q12 em diante).

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Criar `src/engine/planner`, que recebe os sinais do questionário, o perfil, o baseline de
saúde e a data de início e devolve o plano da semana 1 (quests, âncoras, metas, frequência e dias), e as
tabelas `programs`, `quests_state` e `plan_weeks` com um repositório que grava esse plano numa transação.

**Objetivos** (fatia do corte mínimo da spec que cabe nesta subtarefa):

1. Nível de dose (1 a 4) a partir de S8, S6, S7 e do tipo de reset.
2. Os passos 1 a 7 da § Montagem do plano: base universal, sono, foco, demais áreas, vícios, corte por
   limite de quests e de minutos, âncora.
3. A parte de motor do passo 8: compor o plano a partir de uma seleção editada e sugerir 2 alternativas do
   mesmo pilar para cada quest (KB-3). As telas são da F2.
4. Metas e frequência iniciais pela tabela do nível de dose; distribuição na semana (dias espaçados, dias
   fixos, `acordar` fora do Dia 1, dias úteis, quests flexíveis); Dia 66.
5. Persistência: migration `0003` com `programs`, `quests_state` e `plan_weeks` e o `ProgramRepository`.
6. `errors.INVALID_PLAN_INPUT` em pt-BR e en.
7. Testes Vitest nomeados pela regra.

**Fora de escopo.**

- Rampa semanal, revisão por faixa de conclusão, versão mínima nas semanas 1 a 3, graduação, resgate,
  limite do sono, XP, níveis, streaks e projeção do Dia 66: subtarefa 3. Isso inclui a constante da semana
  em que a rampa chega à meta (10/9/8/6), que só a progressão lê (D26).
- Telas do questionário, plano se–então, plano para obstáculos e revisão: F2.
- `avgSleepHours` no `HealthBaseline` e no mock (Q11 da subtarefa 1): F2.
- Fixtures `life-reset-run-1/2`: a P1 continua aberta (§1.2, D17).

**Corte mínimo usável no dia seguinte.** Nada muda na tela. O ganho é o `pnpm test` provar, regra por
regra, que um perfil vira o mesmo plano da semana 1, e o banco ficar pronto para a F2 gravar programa e
semana 1 no "Confirmar".

**Camadas impactadas.** `engine` (planner novo, tipos, constantes, erro novo), `data` (migration,
mapper, repositório), `i18n` (uma chave de erro), `docs/ARCHITECTURE.md` (nome da tabela). `health`, `ui`
e `app`: N/A.

**Roda no Expo Go?** Sim. Nenhuma dependência nova: as contas de calendário ficam em três funções puras no
motor, sem `date-fns` (D20).

**Dependências.** Depende da subtarefa 1, entregue: `docs/features/rules-engine-profile-catalog/STATE.md`
tem `analyze`, `develop`, `review` e `test` em `done`. Ela deixou `QuestionnaireSignals`
(`src/engine/types.ts:89`), `Profile` (`:126`), `Quest` (`:204`), `HealthBaselineInput` (`:120`),
`scaleLevel` (`src/engine/questionnaire/signals.ts:10`), `QUEST_CATALOG`
(`src/engine/catalog/quests.ts:6`), `availableQuests` (`src/engine/catalog/filters.ts:18`),
`SUBSTITUTE_BY_TRIGGER` (`src/engine/catalog/substitutes.ts:4`), `PILLAR_BY_AREA`
(`src/engine/constants.ts:28`), `EngineError` (`src/engine/errors.ts:19`), os builders de teste
(`src/engine/__tests__/fixtures/builders.ts:6`, `:31`, `:64`), a migration `0002`
(`src/data/migrations/0002_answers_profiles.ts:3`) e o padrão repositório + mapper
(`src/data/repositories/ProfileRepository.ts:23`, `src/data/mappers/profileMapper.ts:53`). Dependem desta:
a subtarefa 3 e a F2.

**Muda regra do motor?** Implementa regras que já estão no `PRODUCT-SPEC.md` (§ Montagem do plano,
§ Perfil, tabela do tipo de reset, § Catálogo). Onde o texto não fixa número ou condição, a regra fica
provisória (§7). Nenhuma edição no `PRODUCT-SPEC.md` nem na `KNOWLEDGE-BASE.md`.

#### 1.1 Fontes lidas

- `specs/rules-engine.md` inteiro, com o diff da auditoria de backlog no working tree.
- Plano, handoff, revisão e relatório de teste da subtarefa 1 (`docs/features/rules-engine-profile-catalog/`),
  em especial §10.3 (migrations do épico) e §11 (o que a subtarefa 2 herda em aberto).
- `docs/PRODUCT-SPEC.md`: § Visão geral (princípios e tabela "O que as duas gravações mostraram"),
  § Questionário (S2, S3, S5, S8 a S11, D1, D2, V1), § Perfil (tabela do tipo de reset com o ajuste de
  dose), § Catálogo de quests (tabela, filtros, campos extras), § Montagem do plano inteira, § Progressão
  semanal (para separar o que é da subtarefa 3), § XP (contrato de streak), § Integração com Apple Health
  (sono, "Sem dados").
- `docs/KNOWLEDGE-BASE.md`: KB-1 (âncora), KB-3 (alternativas na revisão), KB-4 (versão mínima), KB-8
  (dias fixos), KB-9 (manhã), KB-12 (substituto), KB-13 (ambiente), KB-14 (cronotipo).
- `AGENTS.md` § Motor, § Dados, § Testes; `docs/ARCHITECTURE.md` § Fluxo principal e § Modelo de dados;
  `docs/feature-analysis-guide.md`; `.claude/cycle-policy.md`; `docs/PENDING.md`.
- Código: `src/engine/**`, `src/data/**`, `src/health/types.ts`, `src/health/MockHealthProvider.ts`,
  `src/i18n/errors.ts`, `src/i18n/__tests__/engineKeys.test.ts`.
- Specs que consomem esta fatia: `onboarding-questionnaire.md`, `today-screen.md`, `weekly-review.md`.

#### 1.2 Referências não lidas

- **Gravações 1 e 2 do Life Reset.** A pendência P1 (`docs/PENDING.md`, "Transcrever as gravações 1 e 2")
  continua aberta: nenhum arquivo em `docs/`, `specs/` ou `src/` traz as respostas dadas nem o plano da
  semana 1 observado, e `src/engine/__tests__/fixtures/` só tem `builders.ts`. Sem isso, as fixtures
  seriam inventadas. Ver D17 e Q28.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D16 | Layout plano em `docs/features/rules-engine-planner/`, sem `epic.md` | `docs/features/rules-engine/02-planner/` + `epic.md` | Mesmo layout da subtarefa 1 (D14 dela). O orquestrador fixou o slug. |
| D17 | Sem fixtures `life-reset-run-1/2`. No lugar, testes que afirmam o que o `PRODUCT-SPEC.md` manteve do original e que o planner já exercita: água e limite de redes em todo plano (R57) e abstinência começando em 3× (R56). O primeiro "sinal de pronto" da spec fica aberto | Escrever fixtures com respostas supostas | Decisão do orquestrador para esta rodada; a P1 não foi feita (§1.2). Inventar a gravação viola o `AGENTS.md` § Testes ("respostas e planos observados"). |
| D18 | O planner recebe `startDate: LocalDate` (`YYYY-MM-DD`), não `now` | Receber `now: Date` e converter no motor | `AGENTS.md` § Motor: "Datas por dia local... Converta na borda". O dia de início é o "hoje" local que a F2 calcula. |
| D19 | O horário de acordar do Health entra como campo próprio, `PlannerInput.medianWakeTime: string \| null` (`HH:mm`) | Acrescentar `medianWakeTime` ao `HealthBaselineInput` | Menor raio de impacto: o `HealthBaselineInput` é gravado em `profiles.baseline` e aparece em literais de teste da subtarefa 1 (`src/data/__tests__/ProfileRepository.test.ts`, `BASELINE` e o baseline do 2º teste) e no `baselineBuilder`. O campo separado não toca nada disso. A F2 passa `baseline.sleep?.medianWakeTime ?? null` (`src/health/types.ts:10`). |
| D20 | `src/engine/calendar.ts` com `isLocalDate`, `addDays`, `weekdayOf` e `parseClock`, em UTC sobre a string | Instalar `date-fns` | O `AGENTS.md` permite `date-fns`, mas ela não está no `package.json`. Três funções puras evitam dependência nova; o `MockHealthProvider` já faz a mesma conta (`src/health/MockHealthProvider.ts:39`), mas o motor não pode importar `src/health`. |
| D21 | Saída plana: `Plan.quests: PlannedQuest[]` com quest, passo, pontuação, âncora, meta, frequência, dias, flexível, substituto e minutos. O repositório separa em `quests_state` (o que dura) e `plan_weeks` (o que vale na semana) | Já devolver `ProgramQuest[]` + `WeekPlan` separados | A F2 mostra e edita uma lista só. A separação é detalhe de persistência e mora no mapper. |
| D22 | Tabela `programs`, no plural | `program`, como na spec e no `ARCHITECTURE.md` | Mesma razão da D11 da subtarefa 1 (`profiles`): o guia §2.1 manda plural e refazer o questionário ou começar um ciclo novo gera outro programa. O `ARCHITECTURE.md` é corrigido na entrega (§10.7). Registrado também em Q29, porque contraria o texto da spec. |
| D23 | `plan_weeks` com uma linha por semana e as quests da semana em JSON (`items`) | Uma linha por quest e semana | `ARCHITECTURE.md` § Modelo de dados: "Uma linha por semana do programa: quests ativas, metas e dias". A lista nunca é filtrada no SQL: a Hoje carrega no máximo 7 itens e filtra o dia no código. |
| D24 | Só as colunas que o planner produz. Sem `cycle`, contrato de streak, status, graduação ou passo da rampa | Criar já as colunas que a subtarefa 3 vai usar | Mesmo raciocínio da D1 da subtarefa 1: migration é imutável, e coluna sem leitor erra fácil. A subtarefa 3 acrescenta o que precisar com `ALTER TABLE ADD COLUMN` na migration 4. |
| D25 | `ProgramRepository.create` abre a própria transação para gravar `programs`, `quests_state` e `plan_weeks` | O repositório escrever sem transação e o chamador envolver | `AGENTS.md` § Dados: "Transação para escrita que toca mais de uma tabela". Consequência para a F2 em §10.9. |
| D26 | Sem `RAMP_TARGET_WEEK_BY_DOSE` nesta subtarefa | Criar a tabela de dose inteira, com a coluna "Rampa" | Mesma regra da D15 da subtarefa 1: só as constantes que esta subtarefa lê. O programa grava `dose_level`, e é disso que a subtarefa 3 precisa. |
| D27 | A parte de motor do passo 8 entra aqui: `composePlan(input, selection)` e `questAlternatives(input, selection, questId)`, com `anchor?` opcional na seleção para a âncora editada | Deixar para a F2 | A spec da F2 não tem `engine` em "Impacto por camada", e regra de negócio em hook é anti-padrão (`CLAUDE.md`). "2 alternativas do mesmo pilar" é regra (§ Questionário, telas finais; KB-3). |
| D28 | Entrada restrita: `wake_on_time` e `in_bed_on_time` só entram pelo passo 2; `environment`, `no_porn`, `no_alcohol`, `no_smoking` e `gaming_limit` só pelo passo 5 | Deixar qualquer quest do pilar concorrer nos passos 3 e 4 | O passo 2 define quando o sono entra e precisa de S3 para calcular o horário. O passo 5 define as quests de vício pela ordem de D1/V1; sugerir "Sem pornografia" a quem não marcou o vício contradiz o § Questionário. `environment` é "1× na semana 1" ligada aos vícios (KB-13). |
| D29 | Código de erro novo `INVALID_PLAN_INPUT` para `startDate` ou `medianWakeTime` mal formados e para seleção inválida no `composePlan` (quest repetida, quest barrada pelos filtros, quest de sono sem S3, `steps` sem baseline de passos) | Confiar na borda e não validar | `AGENTS.md` § Motor, "Erros": entrada inválida lança `EngineError` com `code`. O código pede `errors.INVALID_PLAN_INPUT` nos dois idiomas. |
| D30 | Os dias de cada quest ficam gravados como lista explícita de deslocamentos (0 a 6 a partir do dia de início) | Recalcular os dias pela fórmula a cada semana | KB-8: quando a frequência sobe, entra um dia novo e os antigos ficam. A fórmula de espaçamento de N+1 não preserva os dias de N, então a subtarefa 3 precisa partir da lista gravada. |
| D31 | Os vícios entram na ordem do array de sinais (`signals.vices`) | Reordenar pela ordem das opções | § Montagem passo 5: "na ordem de D1/V1". V1 é múltipla; a ordem é a que a resposta traz. A F2 precisa gravar V1 na ordem dos toques (§10.9). |

### 3. Dados (SQLite)

#### 3.1 Tabela `programs`

| Coluna | Tipo | Default | NULL? | Por quê |
|--------|------|---------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | não | Um programa por questionário confirmado ou ciclo. `AUTOINCREMENT` como em `answers` e `profiles`. |
| `profile_id` | `INTEGER REFERENCES profiles(id) ON DELETE CASCADE` | | não | O programa sai de um perfil. `CASCADE` segue a cadeia `answers` → `profiles` da `0002`. |
| `start_date` | `TEXT` (`YYYY-MM-DD`) | | não | Dia 1. A semana começa nele (§ Montagem, "Distribuição"). |
| `end_date` | `TEXT` (`YYYY-MM-DD`) | | não | Dia 66 = início + 65. Gravado para que um programa em andamento mantenha a própria data se a constante mudar. |
| `dose_level` | `INTEGER` (1 a 4) | | não | A subtarefa 3 lê para saber a semana em que a rampa chega à meta. |
| `created_at` | `TEXT` ISO completo | | não | Instante da gravação, vindo de `now`. |

Índice `programs_profile_id` em `profile_id`, como `profiles_answers_id` na `0002`. A consulta principal
("programa mais recente") usa `ORDER BY id DESC LIMIT 1` sobre a chave primária.

#### 3.2 Tabela `quests_state`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | não | |
| `program_id` | `INTEGER REFERENCES programs(id) ON DELETE CASCADE` | não | |
| `quest_id` | `TEXT` (`QuestId`) | não | |
| `anchor` | `TEXT` (`Anchor`) | não | Âncora da quest, editável na F2 (KB-1, KB-2). |
| `goal` | `TEXT` (JSON de `PlanGoal`) | não | Faixa da quest: início ajustado pela dose e alvo. A subtarefa 3 calcula a meta da semana w a partir dela. Nunca filtrado no SQL. |
| `substitute` | `TEXT` (`SubstituteAction`) | sim | Só nas quests de abstinência com gatilho D2 (KB-12); `NULL` nas demais. |
| `start_date` | `TEXT` (`YYYY-MM-DD`) | não | Dia em que a quest entrou. Igual ao início do programa para as quests da semana 1; as que entrarem na fase de construção têm outro. A subtarefa 3 (versão mínima nas semanas 1 a 3 da quest) e a F6 (lembretes nas 3 primeiras semanas) leem daqui. |

`UNIQUE (program_id, quest_id)`: uma quest aparece uma vez por programa. O índice da restrição atende à
consulta por programa.

Nomes considerados para `start_date`: `started_on` e `added_on`. Fica `start_date` para casar com
`programs.start_date`.

#### 3.3 Tabela `plan_weeks`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | não | |
| `program_id` | `INTEGER REFERENCES programs(id) ON DELETE CASCADE` | não | |
| `week_number` | `INTEGER` (1 a n) | não | Esta subtarefa grava só a semana 1; a revisão semanal grava as seguintes. |
| `start_date` | `TEXT` (`YYYY-MM-DD`) | não | Primeiro dia da semana. Derivável, mas gravado para a Hoje achar a semana de uma data sem refazer a conta. |
| `items` | `TEXT` (JSON de `PlanWeekItem[]`) | não | `{ questId, goal, frequency, days, flexible }` por quest ativa na semana (D23). |
| `created_at` | `TEXT` ISO completo | não | |

`UNIQUE (program_id, week_number)`.

`goal` no item é o valor da semana (`number`, ou `null` em sim/não): na semana 1, o início da faixa.

#### 3.4 Migration

`src/data/migrations/0003_program_plan.ts`, versão 3, registrada em `MIGRATIONS`. Só cria tabelas, então
não pede backup nem plano de reversão. Reverter o commit deixa três tabelas vazias e o `user_version` em 3
num aparelho que já abriu a versão nova; o código anterior ignora tabelas que não conhece.

#### 3.5 Dados existentes e export

Não existe programa gravado em nenhum aparelho: a F2 ainda não existe, e só ela escreve em `answers` e
`profiles`. O export JSON é da F7; quando vier, as três tabelas entram nele.

### 4. Contrato: tipos do motor

Tipos completos em §10.1.2. Resumo:

- `types.ts` ganha `LocalDate`, `ClockMinutes`, `DayOffset`, `DoseLevel`, `PlanStep`, `PlanGoal`,
  `PlannedQuest`, `QuestSelection` e `Plan`.
- `errors.ts` ganha `INVALID_PLAN_INPUT` e o campo `field` nos detalhes.
- `planner/index.ts` exporta `PlannerInput`, `buildPlan`, `selectQuests`, `composePlan`,
  `questAlternatives` e `computeDoseLevel`.
- **Quem quebra:** `src/i18n/__tests__/engineKeys.test.ts:7` declara
  `Record<EngineErrorCode, true>`; com o código novo, o `pnpm typecheck` falha até a chave entrar ali, o
  que é o comportamento desejado. Nenhum outro arquivo muda: tipos novos não alteram os existentes.

### 5. Saúde

**N/A no código.** O planner lê dois dados de saúde, sempre por parâmetro:

- `baseline.avgDailySteps` (do `HealthBaselineInput` que o perfil já usa) para o início de `steps`
  ("Baseline + 1.000", § Catálogo).
- `medianWakeTime` (`HH:mm`) para o início de `wake_on_time` ("mediana de 14 dias do Apple Health",
  § Montagem passo 2).

Sem dado (`null`): `steps` não concorre (R69, Q18) e o horário de acordar parte do alvo de S3 (R59, Q19),
seguindo § Integração com Apple Health, "Sem dados: os horários vêm das respostas". O mock já cobre os
dois casos com os cenários `noSleep` e `noData` (`src/health/MockHealthProvider.ts:11`); quem liga mock e
planner é a F2.

### 6. Telas

**N/A.** A F2 consome `buildPlan`, `composePlan`, `questAlternatives` e `ProgramRepository`.

### 7. Regras do motor

"Provisória" quer dizer que o `PRODUCT-SPEC.md` não fixa o número ou a condição. O plano adota a opção
conservadora e a pergunta correspondente está em aberto.

#### 7.1 Nível de dose

| # | Regra | Origem | Constante | Teste (`planner.test.ts`, bloco "nível de dose") |
|---|-------|--------|-----------|-------------------------------------------------|
| R48 | Confiança S7 (1 a 10) vira a escala 1 a 4 por conversão linear exata: `1 + (S7 − 1) × 3 / 9`. **Provisória** (Q12) | § Montagem, "Nível de dose" (fala em conversão, sem dizer qual) | `DOSE_LEVEL_MIN`, `DOSE_LEVEL_MAX`, `CONFIDENCE_MIN`, `CONFIDENCE_MAX` (sem número novo) | "converte confiança 1, 7 e 10 em 1, 3 e 4 na escala de dose" |
| R49 | Nível = média de S8, S6 e S7 convertida, arredondada; depois soma o ajuste do tipo; resultado limitado a 1 a 4. S8 e S6 entram pelo `scaleLevel` (posição 1 a 4) | § Montagem, "Nível de dose" | `DOSE_LEVEL_MIN = 1`, `DOSE_LEVEL_MAX = 4` | "Gradual, Preciso de estrutura e confiança 7 dão nível 2"; "o nível nunca passa de 4" (Máximo, Já disciplinado, confiança 10, Disciplined); "o nível nunca fica abaixo de 1" (Leve, Travo no básico, confiança 1, Starter) |
| R50 | Ajuste por tipo: Rebuilder −1, Starter −1, Disciplined +1, Optimizer +1, os outros 0 | § Perfil, tabela "Tipo de reset", coluna "Ajuste de dose" | `RESET_TYPE_DOSE_ADJUSTMENT` | um teste por ajuste diferente de zero |
| R51 | O arredondamento vale para a média, antes do ajuste. Com a conversão linear de R48 a média nunca cai em x,5, então o modo de desempate do `Math.round` não importa | § Montagem ("arredondada, mais o ajuste") | (sem constante) | "arredonda a média antes de somar o ajuste do tipo" |

#### 7.2 Tabela do nível de dose

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R52 | Limite de quests na semana 1: 4, 5, 6, 7 | § Montagem, tabela do nível | `QUEST_LIMIT_BY_DOSE` | "o nível 1 corta o plano para 4 quests"; idem para o nível 4 com 7 |
| R53 | Meta inicial: início da faixa nos níveis 1 e 2; 20% e 35% da faixa nos níveis 3 e 4. Arredonda para o lado do início: para baixo nas metas que sobem, para cima nas de limite; 1 casa decimal em litros e km, inteiro nas outras unidades. **Provisória** no arredondamento (Q16) | § Montagem, tabela do nível | `DOSE_START_FRACTION`, `DECIMAL_GOAL_UNITS`, `GOAL_ROUNDING_TOLERANCE` | "o nível 3 começa as flexões em 14"; "o nível 4 começa a caminhada em 2,4 km" (pega o erro de ponto flutuante de 1 + 4 × 0,35); "o nível 4 começa o limite de games em 99 minutos" |
| R54 | Frequência inicial: −1, 0, +1, +2 dias sobre o catálogo, no mínimo 1, no máximo o alvo do catálogo e o número de dias disponíveis. **Provisória** no teto (Q13) | § Montagem, tabela do nível | `DOSE_FREQUENCY_DELTA`, `MIN_WEEKLY_FREQUENCY = 1` | "o nível 1 tira um dia das flexões"; "o nível 4 não leva a leitura acima de 5×"; "a frequência nunca fica abaixo de 1×" |
| R55 | A base universal (`water`, `social_media`) fica em 7× e na meta inicial do catálogo em qualquer nível. **Provisória** na meta (Q14) | § Montagem passo 1 ("todos os dias, como no original") | `BASE_QUESTS`, `DAYS_PER_WEEK = 7` | "a base universal fica 7× e na meta do catálogo no nível 4" |
| R56 | Quest de abstinência (as três `no_*`) começa em 3× em qualquer nível. **Provisória** na interação com a dose (Q15) | § Visão geral ("abstinência começa em 3× por semana", mantido do original) | (lê `frequency.start` do catálogo) | "abstinência começa em 3× por semana em qualquer nível (mantido do original)" |
| R60b | Horários de sono não recebem a fração de 20% ou 35%: começam no horário atual | § Progressão ("Horários de sono são a exceção") e opção conservadora (Q19) | (sem constante) | "o nível 4 não adianta o horário de acordar da semana 1" |
| R60c | Meta com unidade diferente entre início e alvo (Diário, linhas → página) ou faixa nula (gratidão, contato, gentileza) começa no início do catálogo. **Provisória** (Q17) | § Catálogo (Diário) | (sem constante) | "o Diário começa em 3 linhas no nível 4" |

#### 7.3 Seleção (passos 1 a 6)

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R57 | Passo 1: `water` e `social_media` em todo plano, protegidas do corte | § Montagem passo 1; § Visão geral (mantido do original) | `BASE_QUESTS` | "todo plano tem água e limite de redes (mantido do original)" |
| R58 | Passo 2: S2 ≠ Não → `wake_on_time`; S2 = Dormir mais horas → também `in_bed_on_time`. As duas protegidas do corte | § Montagem passo 2 | `WAKE_QUEST`, `BEDTIME_QUEST` | "S2 Acordar mais cedo põe só o acordar"; "S2 Dormir mais horas põe acordar e dormir"; "S2 Não deixa o sono fora" |
| R59 | Horário de acordar. Alvo: o limite mais tarde da faixa de S3 (06:00, 07:00, 08:00), e "8 h ou mais" sem limite. Início: a mediana do Health; sem ela, o próprio alvo (e 08:00 em "8 h ou mais"). Quem já acorda no alvo ou antes fica no próprio horário. **Provisória** (Q19) | § Montagem passo 2; § Questionário S3 (as faixas); KB-14 ("o alvo nunca é mais cedo que o necessário") | `WAKE_WINDOW_BY_TARGET` | "com mediana 09:30 e alvo 7–8 h o acordar vai de 09:30 a 08:00"; "sem dados de sono o acordar começa e termina às 08:00 para 7–8 h"; "quem acorda às 06:15 com alvo 6–7 h mantém 06:15"; "8 h ou mais não puxa quem acorda às 09:30" |
| R60 | Hora de deitar = acordar − 8 h, no início e no alvo | § Catálogo (`dormir`: "Acordar − 8 h") | lê `goal.hoursBeforeWake` do catálogo; `MINUTES_PER_HOUR`, `MINUTES_PER_DAY` | "com acordar às 07:00 o dormir fica às 23:00" |
| R61 | Pontuação = 0,5 × casa com foco ou áreas + 0,3 × (100 − pilar da quest) / 100 + 0,2 × atributo ainda não coberto | § Montagem, "Pontuação de cada candidata" | `SCORE_WEIGHT_MATCH = 0.5`, `SCORE_WEIGHT_PILLAR_GAP = 0.3`, `SCORE_WEIGHT_NEW_ATTRIBUTE = 0.2`, `PILLAR_SCALE = 100` | "quest do foco com pilar 40 e atributo novo vale 0,88" |
| R62 | "Casa com foco ou áreas" vale 1 se o pilar da quest é o foco ou o pilar de alguma área de A2, senão 0. "Atributo ainda não coberto" vale 1 se algum dos 2 atributos da quest não aparece nas quests já escolhidas, senão 0. **Provisória** (Q20) | § Montagem, "Pontuação" (sem definir os termos) | (sem constante) | "quest fora do foco e das áreas perde os 0,5"; "quest com os dois atributos já cobertos perde os 0,2" |
| R63 | Passo 3: as 2 quests do pilar do foco com maior pontuação, escolhidas uma a uma (a cobertura de atributos muda depois de cada escolha); empate pela ordem do catálogo | § Montagem passo 3 | `FOCUS_QUEST_COUNT = 2` | "foco em Drive escolhe Leitura e depois Bloco de foco"; "foco em Fuel com uma candidata só põe uma quest" |
| R64 | Passo 4: 1 quest por área de A2, na ordem escolhida, pulando as áreas cujo pilar é o foco. **Provisória** a leitura de "restante" (Q21) | § Montagem passo 4 | `QUESTS_PER_AREA = 1`, `PILLAR_BY_AREA` | "Saúde e Relacionamentos depois de Carreira põem uma quest de Body e uma de Connection, nessa ordem"; "a área do foco não ganha quest extra" |
| R65 | Passo 5: até 2 quests de vício, na ordem de D1/V1. `porn` → `no_porn`, `alcohol` → `no_alcohol`, `smoking` → `no_smoking`, `gaming` → `gaming_limit`, `junk_food` → `balanced_meal`, `procrastination` → `focus_block`; `social_media` já está na base e é pulado. O limite de 2 conta todas essas quests. **Provisória** a contagem (Q22) | § Montagem passo 5; § Catálogo, "Filtros" (junk food e procrastinação) | `QUEST_BY_VICE`, `VICE_QUEST_LIMIT = 2` | "três vícios geram só 2 quests, na ordem de V1"; "junk food vira refeição e procrastinação vira bloco de foco"; "redes sociais como vício não duplica a quest da base" |
| R66 | Quest de abstinência recebe o substituto do gatilho D2. Sem D2 (caminho V1) o substituto fica `null`. **Provisória** (Q23) | § Montagem passo 5; KB-12 | `SUBSTITUTE_BY_TRIGGER` | "Sem álcool com gatilho Tarde da noite leva Ler 10 minutos"; "sem D2 a abstinência sai sem substituto" |
| R67 | `environment` entra uma vez quando o passo 5 pôs pelo menos uma quest, fora do limite de 2. **Provisória** a condição (Q24) | § Montagem passo 5; KB-13 | `ENVIRONMENT_QUEST` | "um vício põe o Ajustar o ambiente"; "sem vício não há Ajustar o ambiente" |
| R68 | Entrada restrita (D28): sono só pelo passo 2; `environment`, abstinências e `gaming_limit` só pelo passo 5 | § Montagem passos 2 e 5; § Questionário (D1/V1) | `STEP_RESTRICTED_QUESTS` | "foco em Drive sem vícios não sugere Sem pornografia"; "foco em Rest sem ajuda de sono não sugere o acordar" |
| R69 | Só concorre quest liberada pelos filtros de restrição e equipamento. `steps` não concorre sem média de passos. **Provisória** a exclusão de `steps` (Q18) | § Catálogo, "Filtros"; § Catálogo (`passos`: "Baseline + 1.000") | `availableQuests` (`src/engine/catalog/filters.ts:18`) | "joelho em B4 tira Caminhada ou corrida do foco em Body"; "sem média de passos o Caminhar não concorre" |
| R69b | Início de `steps` = média + 1.000, limitado a 10.000; a fração da dose vale sobre essa faixa | § Catálogo (`passos`); herdado da §11 da subtarefa 1 | lê `goal.startOffset` e `goal.target` | "média de 9.500 passos começa em 10.000" |
| R70 | Passo 6: enquanto o plano passa do limite de quests ou de minutos, sai a quest de menor pontuação; empate sai a que entrou por último. Base e sono nunca saem, nem acima do limite | § Montagem passo 6. **Provisório** o desempate (Q26) | (sem constante) | "corta a candidata de menor pontuação"; "no empate corta a que entrou por último"; "base e sono ficam mesmo acima do limite de quests" |
| R71 | Minutos de cada quest: meta inicial em minutos quando a unidade é minuto; bloco de foco = blocos × 25; limites (`social_media`, `gaming_limit`) e horários de sono = 0; as outras = 5. **Provisória** (Q25) | § Questionário S9 ("limitam o plano ao tempo real disponível"); § Catálogo (`foco`: "blocos de 25 min") | `FOCUS_BLOCK_MINUTES = 25`, `UNTIMED_QUEST_MINUTES = 5` | "treino de força nível 2 custa 30 minutos"; "bloco de foco custa 25 minutos por bloco"; "limite de redes não gasta minutos" |
| R72 | O limite de S9 vale contra a soma dos minutos de todas as quests do plano, como se caíssem no mesmo dia. **Provisória** (Q25) | § Montagem ("os minutos livres de S9") | `DAILY_MINUTES_BY_OPTION` (existente) | "orçamento de 30 minutos corta o bloco de foco do perfil padrão" (caso trabalhado W1) |
| R73 | O plano pode sair com menos quests que o limite do nível: o passo 6 só corta, não completa. **Provisória** (Q30) | § Montagem passo 6 ("limite") | (sem constante) | "plano com uma área só fica abaixo do limite sem completar" |

#### 7.4 Âncora (passo 7)

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R74 | Cada quest recebe sua `anchorDefault` se ela foi marcada em S11 e tem vaga; senão, a âncora marcada com vaga mais próxima da `anchorDefault` (se marcada) ou do ponto de S10. Distância pela ordem do dia de `ANCHORS`; empate vai para a mais cedo. Máximo de 2 quests por âncora; com todas cheias, a quest fica na âncora desejada mesmo assim. **Provisórios** o ponto de S10 e o estouro (Q27) | § Montagem passo 7; KB-1 | `MAX_QUESTS_PER_ANCHOR = 2`, `PREFERRED_TIME_ANCHOR` | "Meditar fica no café da manhã quando ele foi marcado"; "a terceira quest da mesma âncora vai para a vizinha"; "com uma âncora só marcada as quests passam de 2 nela" |
| R75 | S10 = Tanto faz usa a manhã como ponto de referência | § Montagem, "Manhã primeiro"; KB-9 | `PREFERRED_TIME_ANCHOR.any = "wake_up"` | "Tanto faz manda a quest sem âncora padrão marcada para a âncora mais cedo" |
| R76 | Âncora editada pela pessoa (`selection.anchor`) vence a regra e ocupa vaga | § Questionário, "Plano se–então" ("âncora... editável") | (sem constante) | "âncora escolhida na revisão é mantida no composePlan" |

As quests são processadas na ordem do plano (base, sono, foco, áreas, vícios, ambiente): quem entrou antes
escolhe antes.

#### 7.5 Distribuição na semana

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R77 | A semana começa no dia de início; Dia 66 = início + 65 | § Montagem, "Distribuição" | `PROGRAM_DAYS = 66` | "programa que começa em 2026-11-09 termina em 2027-01-13" |
| R78 | Quest de N× fica em dias espaçados: com L dias disponíveis, os dias são `disponíveis[(k + ⌊i × L / N⌋) mod L]` para i de 0 a N − 1, e k é a posição da quest entre as que não são diárias, para que as de mesma frequência não caiam nos mesmos dias | § Montagem, "Distribuição" (≈ 7/N de intervalo, deslocamento por quest) | `DAYS_PER_WEEK` | "quest de 3× fica nos dias 0, 2 e 4"; "duas quests de 3× não caem nos mesmos dias" |
| R79 | `acordar` não conta no Dia 1: o deslocamento 0 sai dos dias disponíveis (e, com dias fixos, esse dia da semana fica livre nas semanas seguintes) | § Montagem, "Distribuição"; § Catálogo (`acordar`: "6× (não no Dia 1)") | `WAKE_QUEST` | "o acordar nunca cai no Dia 1" |
| R80 | `weekdays_only` usa só segunda a sexta do calendário real | § Catálogo (`foco`: "5× (dias úteis)") | `WORKING_WEEKDAYS = [1, 2, 3, 4, 5]` | "bloco de foco num programa que começa na quarta fica nos deslocamentos 0, 1, 2, 5 e 6" |
| R81 | Com S5 = Turnos ou Caótico, a quest fica flexível (vale qualquer dia até cumprir N); os dias sugeridos continuam gravados | § Montagem, "Distribuição" | `FLEXIBLE_RHYTHMS = ["shifts", "chaotic"]` | "ritmo Caótico deixa as quests flexíveis"; "ritmo Muito previsível deixa as quests fixas" |
| R82 | Mesma entrada, mesmo plano | § Visão geral, princípios; `AGENTS.md` § Princípios | (sem constante) | "o mesmo input gera o mesmo plano" |

#### 7.6 Revisão (parte de motor do passo 8) e erros

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R83 | Até 2 alternativas do mesmo pilar para uma quest do plano, liberadas pelos filtros, fora do plano e fora da entrada restrita, pela pontuação calculada sem a quest substituída; empate pela ordem do catálogo | § Questionário, "Revisão"; KB-3 | `PLAN_ALTERNATIVES = 2` | "Leitura tem como alternativas duas quests de Drive que não estão no plano"; "quest sem alternativa no pilar devolve lista vazia" |
| R84 | `composePlan` recalcula âncora, meta, frequência e dias de uma seleção editada | § Montagem passo 8 | (sem constante) | "trocar uma quest mantém as outras com os mesmos dias" |
| R85 | Entrada inválida lança `INVALID_PLAN_INPUT` com o campo (`startDate`, `medianWakeTime`, `selection`) | `AGENTS.md` § Motor, "Erros" | `INVALID_PLAN_INPUT` | "recusa startDate 2026-02-30"; "recusa medianWakeTime 25:00"; "recusa quest repetida na seleção"; "recusa Caminhada ou corrida com joelho na seleção" |

#### 7.7 Caso trabalhado W1 (perfil padrão do `answersBuilder`)

Serve de teste ponta a ponta e de exemplo para as perguntas abertas.

Respostas de `src/engine/__tests__/fixtures/builders.ts:6`: A2 = Carreira, S2 = Não, S6 = Preciso de
estrutura, S7 = 7, S8 = Gradual, S9 = 30, S10 = Manhã, S11 = Acordar e Café da manhã, sem vícios.

1. Perfil: Drive = 60 − 15 = 45, os outros em 60; foco Drive; tipo Challenger (ajuste 0).
2. Dose: média de 2, 2 e 3 = 2,33 → 2. Limite de 5 quests e 30 minutos.
3. Passo 1: `water` (5 min) e `social_media` (0). Atributos cobertos: CON, STR, FOC, DIS.
4. Passo 3, Drive: `reading` vale 0,5 + 0,165 + 0,2 = 0,865 (WIS é novo). Depois todos valem 0,665 e o
   primeiro do catálogo é `focus_block`.
5. Passo 4: Carreira é o pilar do foco, não ganha quest. Passo 5: sem vícios.
6. Passo 6: 5 + 0 + 5 + 25 = 35 minutos > 30. Sai `focus_block` (0,665).
7. Resultado: `water` (wake_up, 7×), `social_media` (wake_up, 7×; `arrive_home` não foi marcada e a
   âncora mais próxima da manhã com vaga é `wake_up`), `reading` (breakfast, 5×, dias 0, 1, 2, 4, 5;
   `bedtime` não foi marcada e `wake_up` já tem 2).

O plano sai com 3 quests, abaixo do "4 a 7 na semana 1" da § Visão geral. É efeito de Q25 (5 minutos para
quests sem tempo) e Q30 (o corte não completa). Com 2 minutos por quest sem tempo, o `focus_block` ficaria
e o plano teria 4.

### 8. i18n

Uma chave nova, mesma árvore em pt-BR e en:

| Chave | pt-BR | en |
|-------|-------|----|
| `errors.INVALID_PLAN_INPUT` | Não deu para montar o plano com esses dados. Revise as respostas e tente de novo. | We couldn't build the plan from this data. Review your answers and try again. |

Nenhum texto de plano aparece nesta subtarefa: nomes de quest, substitutos e pilares já existem
(`src/i18n/pt-BR.ts:313`, `:339`, `:392`).

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/calendar.test.ts` (novo) | `isLocalDate` (aceita `2026-11-09`, recusa `2026-02-30` e `2026-11-9`), `addDays` (virada de mês e ano), `weekdayOf` (2026-11-09 é segunda, 1), `parseClock` (`07:15` → 435, recusa `24:00` e `7:5`) |
| Motor | `src/engine/__tests__/planner.test.ts` (novo) | R48 a R85 e o W1, um `describe` por bloco da §7 |
| Motor | `src/engine/__tests__/fixtures/builders.ts` (estender) | `profileBuilder(overrides)` e `plannerInputBuilder(overrides)` (sinais do `signalsBuilder`, perfil neutro, baseline `null`, `medianWakeTime: null`, início `2026-11-09`) |
| Dados | `src/data/__tests__/migrations.test.ts` (estender) | a `0003` cria as 3 tabelas com as colunas e as `NOT NULL` da §3, as chaves estrangeiras com `CASCADE` e as duas `UNIQUE`; aplicar a `0003` sobre um banco na versão 2 preserva `answers` e `profiles` |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` (novo) | `create` grava 1 programa, 1 linha por quest em `quests_state` e a semana 1 em `plan_weeks`; ida e volta de `PlanGoal`, `substitute` `null` e dias; `getLatest` devolve o último; `getWeek` devolve `null` para semana inexistente; `profile_id` inexistente → `DB_WRITE_FAILED`; quest repetida no plano falha na `UNIQUE` e desfaz o programa inteiro; apagar o perfil apaga programa, estados e semanas |
| i18n | `src/i18n/__tests__/engineKeys.test.ts` (estender) | `INVALID_PLAN_INPUT` no `ENGINE_ERROR_CODES` |
| i18n | `src/i18n/__tests__/parity.test.ts` (existente) | paridade da chave nova |

### 10. Como o `/test` verifica

Não há tela nova. A única superfície de execução é a abertura do app: `openDatabase()`
(`src/data/openDatabase.ts:20`) roda as migrations, então a `0003` executa no primeiro boot depois da
entrega.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| T1 | `pnpm test` | suíte inteira | tudo verde; os testes do motor com os nomes da §7 |
| T2 | Boot com armazenamento limpo no `pnpm web` | contexto novo do navegador, 390 × 844, pt-BR | abre na aba Hoje, sem a tela de erro de boot; banco em `user_version` 3 |
| T3 | Boot sobre o banco da subtarefa 1 (versão 2) | abrir o `pnpm web` num perfil de navegador que já rodou o código de `9dc814c`, trocar para esta entrega e recarregar | abre sem `errors.DB_MIGRATION_FAILED`; o idioma salvo antes continua aplicado |

Uma viewport e um idioma bastam: nada de interface muda. iPhone SE e en não acrescentam informação nesta
subtarefa; o plano registra isso para o `/test` não reprovar por omissão.

🔒 **Só no iPhone:** a `0003` rodando no SQLite nativo sobre o banco criado pela F0 e pela `0002` (P3 em
§10.10). A ausência das fixtures `life-reset-run-1/2` não é falha desta entrega (D17).

#### 10.0 Critérios que serão verificados

- Cada regra R48 a R85 tem pelo menos um teste em `src/engine/__tests__/planner.test.ts` com o nome da
  regra em si, e o W1 passa como teste ponta a ponta.
- O motor continua puro: `src/engine/planner` e `src/engine/calendar.ts` não importam nada de fora de
  `src/engine`, não usam `Date.now()` nem `Math.random()`, e `new Date(...)` só aparece sobre a string
  recebida.
- Toda constante nova está em `src/engine/constants.ts` e tem origem na §10.1.6; as provisórias batem com
  a tabela de constantes provisórias.
- A migration `0003` aplicada em sequência contra o adapter em memória (`src/data/__tests__/memoryAdapter.ts:4`)
  cria as tabelas, as chaves e as restrições da §3, e a sequência continua numerada de 1 a n sem buracos
  (`src/data/__tests__/migrations.test.ts:52`).
- A gravação do programa é atômica: a falha na `UNIQUE` desfaz `programs` e `quests_state`.
- `errors.INVALID_PLAN_INPUT` existe nos dois idiomas e no `ENGINE_ERROR_CODES`.
- `pnpm gates` limpo. Boot do `pnpm web` limpo e sobre o banco v2 (T2, T3).
- 🔒 `0003` no iPhone (P3).

---

## Etapa 2. Blueprint técnico

Ordem de implementação: **engine → data → i18n → docs**. `health`, `ui` e `app` não mudam.

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts              (estender)
  constants.ts          (estender)
  errors.ts             (estender)
  calendar.ts           (novo) isLocalDate, addDays, weekdayOf, parseClock
  planner/
    dose.ts             computeDoseLevel, confidenceToDoseScale
    score.ts            scoreQuest
    goals.ts            planGoal, roundTowardStart, questMinutes, weekFrequency
    select.ts           selectQuests (passos 1 a 6)
    anchors.ts          assignAnchors (passo 7)
    schedule.ts         availableDays, spreadDays
    alternatives.ts     questAlternatives (passo 8)
    index.ts            PlannerInput, buildPlan, composePlan + reexports
  __tests__/
    calendar.test.ts    (novo)
    planner.test.ts     (novo)
    fixtures/builders.ts (estender)
```

`goals.ts` e `calendar.ts` ficam disponíveis para a subtarefa 3 (meta da semana w, datas das semanas).

#### 10.1.2 Tipos

```ts
// src/engine/types.ts (acréscimos)
export type LocalDate = string;      // YYYY-MM-DD, dia de calendário do aparelho
export type ClockMinutes = number;   // minutos desde 00:00, 0 a 1439
export type DayOffset = number;      // 0 a 6, a partir do dia de início do programa

export const DOSE_LEVELS = [1, 2, 3, 4] as const;
export type DoseLevel = (typeof DOSE_LEVELS)[number];

export const PLAN_STEPS = ["base", "sleep", "focus", "area", "vice", "environment"] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];

export type PlanGoal =
  | { kind: "amount"; unit: AmountUnit; start: number; target: number; targetUnit?: AmountUnit }
  | { kind: "steps"; start: number; target: number }
  | { kind: "wake_time"; start: ClockMinutes; target: ClockMinutes }
  | { kind: "bedtime"; start: ClockMinutes; target: ClockMinutes }
  | { kind: "yes_no" };

export interface QuestSelection {
  questId: QuestId;
  step: PlanStep;
  score: number | null;   // null na base, no sono e em quest trocada na revisão
  anchor?: Anchor;        // âncora escolhida pela pessoa na revisão
}

export interface PlannedQuest {
  questId: QuestId;
  step: PlanStep;
  score: number | null;
  anchor: Anchor;
  goal: PlanGoal;
  frequency: number;              // vezes na semana 1
  days: readonly DayOffset[];     // em ordem crescente
  flexible: boolean;
  substitute: SubstituteAction | null;
  minutes: number;
}

export interface Plan {
  startDate: LocalDate;
  endDate: LocalDate;             // Dia 66
  doseLevel: DoseLevel;
  quests: readonly PlannedQuest[];
}
```

```ts
// src/engine/errors.ts
export type EngineErrorCode = "INVALID_ANSWERS" | "INVALID_PLAN_INPUT";
export type InvalidPlanInputField = "startDate" | "medianWakeTime" | "selection";
export interface EngineErrorDetails {
  question?: QuestionId;
  reason?: InvalidAnswerReason;
  field?: InvalidPlanInputField;
}
```

#### 10.1.3 Assinaturas públicas

```ts
// src/engine/calendar.ts
export function isLocalDate(value: string): boolean;
export function addDays(date: LocalDate, amount: number): LocalDate;
export function weekdayOf(date: LocalDate): number;          // 0 = domingo … 6 = sábado
export function parseClock(value: string): ClockMinutes | null; // null quando não é HH:mm válido

// src/engine/planner/index.ts
export interface PlannerInput {
  signals: QuestionnaireSignals;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  medianWakeTime: string | null;   // HH:mm da mediana de 14 dias; null sem dados de sono
  startDate: LocalDate;
}
export function computeDoseLevel(signals: QuestionnaireSignals, resetType: ResetType): DoseLevel;
export function selectQuests(input: PlannerInput): readonly QuestSelection[];          // passos 1 a 6
export function composePlan(input: PlannerInput, selection: readonly QuestSelection[]): Plan; // passo 7 + metas + dias
export function buildPlan(input: PlannerInput): Plan;   // composePlan(input, selectQuests(input))
export function questAlternatives(
  input: PlannerInput,
  selection: readonly QuestSelection[],
  questId: QuestId,
): readonly QuestId[];
```

`buildPlan` e `composePlan` validam `startDate` e `medianWakeTime`; `composePlan` também valida a seleção
(D29). Nenhuma função recebe `now`.

#### 10.1.4 Pseudocódigo

```ts
// dose.ts
const confidenceToDoseScale = (confidence: number) =>
  DOSE_LEVEL_MIN + ((confidence - CONFIDENCE_MIN) * (DOSE_LEVEL_MAX - DOSE_LEVEL_MIN)) / (CONFIDENCE_MAX - CONFIDENCE_MIN);

function computeDoseLevel(signals, resetType): DoseLevel {
  const mean = (scaleLevel("S8", signals.challenge) + scaleLevel("S6", signals.discipline)
    + confidenceToDoseScale(signals.confidence)) / 3;
  return clamp(Math.round(mean) + RESET_TYPE_DOSE_ADJUSTMENT[resetType], DOSE_LEVEL_MIN, DOSE_LEVEL_MAX);
}

// score.ts
function scoreQuest(quest, ctx: { profile; areaPillars: ReadonlySet<Pillar>; covered: ReadonlySet<Attribute> }) {
  const matches = quest.pillar === ctx.profile.focus || ctx.areaPillars.has(quest.pillar) ? 1 : 0;
  const gap = (PILLAR_SCALE - ctx.profile.pillars[quest.pillar]) / PILLAR_SCALE;
  const newAttribute = quest.attributes.some((a) => !ctx.covered.has(a)) ? 1 : 0;
  return SCORE_WEIGHT_MATCH * matches + SCORE_WEIGHT_PILLAR_GAP * gap + SCORE_WEIGHT_NEW_ATTRIBUTE * newAttribute;
}

// select.ts
function selectQuests(input) {
  const eligible = availableQuests(input.signals)                     // filtros de restrição e equipamento
    .filter((q) => q.id !== "steps" || input.baseline?.avgDailySteps != null);
  const selected: QuestSelection[] = [];
  BASE_QUESTS.forEach((id) => selected.push({ questId: id, step: "base", score: null }));
  if (input.signals.sleepHelp !== "no") selected.push({ questId: WAKE_QUEST, step: "sleep", score: null });
  if (input.signals.sleepHelp === "sleep_more") selected.push({ questId: BEDTIME_QUEST, step: "sleep", score: null });

  const pickBest = (pillar, step) => {             // um por vez, recalcula a cobertura
    const candidates = eligible.filter((q) => q.pillar === pillar && !chosen(q.id) && !STEP_RESTRICTED_QUESTS.includes(q.id));
    return best(candidates, scoreQuest)            // maior score; empate → índice no QUEST_CATALOG
  };
  repeat(FOCUS_QUEST_COUNT, () => pickBest(input.profile.focus, "focus"));
  for (const { area } of input.signals.areas) {
    const pillar = PILLAR_BY_AREA[area];
    if (pillar !== input.profile.focus) pickBest(pillar, "area");
  }
  const viceQuests = unique(input.signals.vices.map((v) => QUEST_BY_VICE[v]))
    .filter((id) => !chosen(id) && isEligible(id)).slice(0, VICE_QUEST_LIMIT);
  viceQuests.forEach((id) => add(id, "vice", scoreQuest(...)));
  if (viceQuests.length > 0 && isEligible(ENVIRONMENT_QUEST)) add(ENVIRONMENT_QUEST, "environment", scoreQuest(...));

  // passo 6
  const limit = QUEST_LIMIT_BY_DOSE[computeDoseLevel(input.signals, input.profile.resetType)];
  while (selected.length > limit || totalMinutes(selected) > input.signals.dailyMinutes) {
    const victim = lowestScore(selected.filter((s) => s.score !== null)); // empate → a de maior índice
    if (!victim) break;
    remove(victim);
  }
  return selected;
}
```

`availableQuests` recebe `{ restrictions, equipment }`; os sinais já têm esses dois campos
(`src/engine/types.ts:95`).

```ts
// goals.ts
function planGoal(quest, dose, step, input): PlanGoal {
  switch (quest.goal.kind) {
    case "yes_no": return { kind: "yes_no" };
    case "wake_time": return wakeGoal(input);                       // R59, sem fração
    case "bedtime": { const wake = wakeGoal(input);                  // R60
      return { kind: "bedtime", start: minusHours(wake.start, quest.goal.hoursBeforeWake), target: minusHours(wake.target, ...) }; }
    case "steps_from_baseline": {
      const start = Math.min(input.baseline!.avgDailySteps! + quest.goal.startOffset, quest.goal.target);
      return { kind: "steps", start: withFraction(start, quest.goal.target, dose, "count"), target: quest.goal.target };
    }
    case "amount": {
      const fixed = step === "base" || quest.goal.targetUnit !== undefined || quest.goal.start === quest.goal.target;
      const start = fixed ? quest.goal.start : withFraction(quest.goal.start, quest.goal.target, dose, quest.goal.unit);
      return { ...quest.goal, start };
    }
  }
}

function withFraction(start, target, dose, unit) {
  return roundTowardStart(start + (target - start) * DOSE_START_FRACTION[dose], start, target, unit);
}

function roundTowardStart(value, start, target, unit) {
  const factor = DECIMAL_GOAL_UNITS.includes(unit) ? 10 : 1;
  const scaled = value * factor;
  const rounded = target >= start
    ? Math.floor(scaled + GOAL_ROUNDING_TOLERANCE)
    : Math.ceil(scaled - GOAL_ROUNDING_TOLERANCE);
  return rounded / factor;
}

function wakeGoal(input) {
  const window = WAKE_WINDOW_BY_TARGET[input.signals.wakeTarget!];
  const current = input.medianWakeTime === null ? null : parseClock(input.medianWakeTime);
  if (current === null) {
    const fallback = window.latest ?? window.earliest;
    return { kind: "wake_time", start: fallback, target: fallback };
  }
  const target = window.latest !== null && current > window.latest ? window.latest : current;
  return { kind: "wake_time", start: current, target };
}

function weekFrequency(quest, dose, step, days: number) {
  if (step === "base") return DAYS_PER_WEEK;
  if (quest.substitute) return quest.frequency.start;                // R56
  const adjusted = quest.frequency.start + DOSE_FREQUENCY_DELTA[dose];
  return clamp(adjusted, MIN_WEEKLY_FREQUENCY, Math.min(quest.frequency.target, days));
}

function questMinutes(quest, goal: PlanGoal) {
  if (goal.kind === "wake_time" || goal.kind === "bedtime") return 0;
  if (goal.kind === "amount" && goal.target < goal.start) return 0;  // limite de uso
  if (goal.kind === "amount" && goal.unit === "minutes") return goal.start;
  if (goal.kind === "amount" && goal.unit === "focus_blocks") return goal.start * FOCUS_BLOCK_MINUTES;
  return UNTIMED_QUEST_MINUTES;
}
```

`GOAL_ROUNDING_TOLERANCE` existe por causa do ponto flutuante: 1 + 4 × 0,35 dá 2,3999…, e sem a tolerância
o `floor` devolveria 2,3. O mesmo vale para o `ceil` dos limites.

```ts
// anchors.ts
function assignAnchors(selection, signals): Anchor[] {
  const load = new Map<Anchor, number>();
  const marked = signals.anchors;
  return selection.map((item) => {
    const quest = questById(item.questId);
    const desired = item.anchor
      ?? (marked.includes(quest.anchorDefault) ? quest.anchorDefault : nearest(marked, PREFERRED_TIME_ANCHOR[signals.preferredTime]));
    const chosen = item.anchor
      ?? nearestWithRoom(marked, desired, load) ?? desired;          // estouro quando todas estão cheias
    load.set(chosen, (load.get(chosen) ?? 0) + 1);
    return chosen;
  });
}
// nearest: menor |índice em ANCHORS − índice da referência|; empate → índice menor (mais cedo)
// nearestWithRoom: igual, só entre as âncoras marcadas com menos de MAX_QUESTS_PER_ANCHOR

// schedule.ts
function availableDays(quest, startDate): DayOffset[] {
  const all = range(DAYS_PER_WEEK);
  if (quest.id === WAKE_QUEST) return all.filter((d) => d !== 0);
  if (quest.scheduleRule === "weekdays_only")
    return all.filter((d) => WORKING_WEEKDAYS.includes((weekdayOf(startDate) + d) % DAYS_PER_WEEK));
  return all;
}
function spreadDays(available, frequency, offset): DayOffset[] {
  const length = available.length;
  return range(frequency).map((i) => available[(offset + Math.floor((i * length) / frequency)) % length]).sort();
}
// composePlan: o offset é a posição da quest entre as que têm frequência menor que os dias disponíveis

// alternatives.ts
function questAlternatives(input, selection, questId) {
  const rest = selection.filter((s) => s.questId !== questId);
  const pillar = questById(questId).pillar;
  return eligible(input)
    .filter((q) => q.pillar === pillar && q.id !== questId && !inSelection(rest, q.id) && !STEP_RESTRICTED_QUESTS.includes(q.id))
    .sort(byScoreThenCatalog(covered(rest)))
    .slice(0, PLAN_ALTERNATIVES)
    .map((q) => q.id);
}
```

#### 10.1.5 Ponto de atenção: `sort()` sem comparador

O `.sort()` de números em JavaScript ordena como texto. Em `spreadDays` os valores vão de 0 a 6 e a
ordem de texto coincide, mas o `/develop` deve usar `sort((a, b) => a - b)` para não deixar armadilha.

#### 10.1.6 Constantes

```ts
// src/engine/constants.ts (acréscimos)
export const DOSE_LEVEL_MIN = 1;
export const DOSE_LEVEL_MAX = 4;
export const RESET_TYPE_DOSE_ADJUSTMENT: Readonly<Record<ResetType, number>> = {
  rebuilder: -1, starter: -1, fighter: 0, striver: 0, disciplined: 1, optimizer: 1, seeker: 0, challenger: 0,
};
export const QUEST_LIMIT_BY_DOSE: Readonly<Record<DoseLevel, number>> = { 1: 4, 2: 5, 3: 6, 4: 7 };
export const DOSE_START_FRACTION: Readonly<Record<DoseLevel, number>> = { 1: 0, 2: 0, 3: 0.2, 4: 0.35 };
export const DOSE_FREQUENCY_DELTA: Readonly<Record<DoseLevel, number>> = { 1: -1, 2: 0, 3: 1, 4: 2 };
export const MIN_WEEKLY_FREQUENCY = 1;
export const DAYS_PER_WEEK = 7;
export const PROGRAM_DAYS = 66;
export const DECIMAL_GOAL_UNITS: readonly AmountUnit[] = ["liters", "km"];
export const GOAL_ROUNDING_TOLERANCE = 1e-9;

export const BASE_QUESTS: readonly QuestId[] = ["water", "social_media"];
export const WAKE_QUEST: QuestId = "wake_on_time";
export const BEDTIME_QUEST: QuestId = "in_bed_on_time";
export const ENVIRONMENT_QUEST: QuestId = "environment";
export const STEP_RESTRICTED_QUESTS: readonly QuestId[] = [
  "wake_on_time", "in_bed_on_time", "environment", "no_porn", "no_alcohol", "no_smoking", "gaming_limit",
];
export const FOCUS_QUEST_COUNT = 2;
export const QUESTS_PER_AREA = 1;
export const VICE_QUEST_LIMIT = 2;
export const QUEST_BY_VICE: Readonly<Record<Vice, QuestId>> = {
  social_media: "social_media", porn: "no_porn", smoking: "no_smoking", gaming: "gaming_limit",
  junk_food: "balanced_meal", alcohol: "no_alcohol", procrastination: "focus_block",
};

export const SCORE_WEIGHT_MATCH = 0.5;
export const SCORE_WEIGHT_PILLAR_GAP = 0.3;
export const SCORE_WEIGHT_NEW_ATTRIBUTE = 0.2;
export const PILLAR_SCALE = 100;

export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 1440;
export const WAKE_WINDOW_BY_TARGET: Readonly<Record<WakeTarget, { earliest: ClockMinutes; latest: ClockMinutes | null }>> = {
  between_5_6: { earliest: 300, latest: 360 },
  between_6_7: { earliest: 360, latest: 420 },
  between_7_8: { earliest: 420, latest: 480 },
  after_8: { earliest: 480, latest: null },
};

export const FOCUS_BLOCK_MINUTES = 25;
export const UNTIMED_QUEST_MINUTES = 5;

export const MAX_QUESTS_PER_ANCHOR = 2;
export const PREFERRED_TIME_ANCHOR: Readonly<Record<PreferredTime, Anchor>> = {
  morning: "wake_up", afternoon: "lunch", evening: "dinner", any: "wake_up",
};

export const WORKING_WEEKDAYS: readonly number[] = [1, 2, 3, 4, 5];
export const FLEXIBLE_RHYTHMS: readonly Rhythm[] = ["shifts", "chaotic"];
export const PLAN_ALTERNATIVES = 2;
```

Origem de cada uma, e quais são provisórias:

| Constante | Origem | Provisória? |
|-----------|--------|-------------|
| `DOSE_LEVEL_MIN`, `DOSE_LEVEL_MAX` | § Montagem, "Nível de dose" ("entre 1 e 4") | não |
| `RESET_TYPE_DOSE_ADJUSTMENT` | § Perfil, tabela do tipo de reset | não |
| `QUEST_LIMIT_BY_DOSE`, `DOSE_START_FRACTION`, `DOSE_FREQUENCY_DELTA` | § Montagem, tabela do nível | não (o teto da frequência é Q13) |
| `MIN_WEEKLY_FREQUENCY` | § Montagem, tabela do nível ("mín. 1") | não |
| `DAYS_PER_WEEK`, `PROGRAM_DAYS` | § Montagem, "Distribuição" | não |
| `DECIMAL_GOAL_UNITS`, `GOAL_ROUNDING_TOLERANCE` | sem origem (Q16) | **sim** |
| `BASE_QUESTS` | § Montagem passo 1 | não |
| `WAKE_QUEST`, `BEDTIME_QUEST` | § Montagem passo 2 | não |
| `ENVIRONMENT_QUEST` | § Montagem passo 5; KB-13 | não (a condição de entrada é Q24) |
| `STEP_RESTRICTED_QUESTS` | § Montagem passos 2 e 5 (D28) | não |
| `FOCUS_QUEST_COUNT`, `QUESTS_PER_AREA`, `VICE_QUEST_LIMIT` | § Montagem passos 3, 4 e 5 | não |
| `QUEST_BY_VICE` | § Catálogo, "Filtros" e nomes das quests | não |
| `SCORE_WEIGHT_*`, `PILLAR_SCALE` | § Montagem, "Pontuação"; § Perfil ("7 pilares de 0 a 100") | não |
| `MINUTES_PER_HOUR`, `MINUTES_PER_DAY` | unidade de tempo | não |
| `WAKE_WINDOW_BY_TARGET` | § Questionário S3 (as faixas); a escolha do limite mais tarde é KB-14 | **sim** na escolha (Q19) |
| `FOCUS_BLOCK_MINUTES` | § Catálogo (`foco`) | não |
| `UNTIMED_QUEST_MINUTES` | sem origem (Q25) | **sim** |
| `MAX_QUESTS_PER_ANCHOR` | § Montagem passo 7 | não |
| `PREFERRED_TIME_ANCHOR` | `any` vem de KB-9; manhã, tarde e noite sem origem (Q27) | **sim**, menos `any` |
| `WORKING_WEEKDAYS` | § Catálogo ("dias úteis") | não |
| `FLEXIBLE_RHYTHMS` | § Montagem, "Distribuição" | não |
| `PLAN_ALTERNATIVES` | § Questionário, "Revisão"; KB-3 | não |

No código, a origem fica neste plano, não em comentário (`.claude/rules/code-comments.md` §3).

### 10.2 Data

```
src/data/
  migrations/0003_program_plan.ts        (novo)
  migrations/index.ts                    (registrar migration0003)
  mappers/programMapper.ts               (novo)
  repositories/ProgramRepository.ts      (novo)
  __tests__/migrations.test.ts           (estender)
  __tests__/ProgramRepository.test.ts    (novo)
```

```ts
// src/data/migrations/0003_program_plan.ts
export const migration0003: Migration = {
  version: 3,
  name: "program_plan",
  up: (db) =>
    db.exec(`
      CREATE TABLE programs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        dose_level INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX programs_profile_id ON programs (profile_id);
      CREATE TABLE quests_state (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        anchor TEXT NOT NULL,
        goal TEXT NOT NULL,
        substitute TEXT,
        start_date TEXT NOT NULL,
        UNIQUE (program_id, quest_id)
      );
      CREATE TABLE plan_weeks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        week_number INTEGER NOT NULL,
        start_date TEXT NOT NULL,
        items TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, week_number)
      );
    `),
};
```

```diff
 // src/data/migrations/index.ts
 import { migration0001 } from "./0001_init";
 import { migration0002 } from "./0002_answers_profiles";
+import { migration0003 } from "./0003_program_plan";
 import type { Migration } from "./types";

-export const MIGRATIONS: readonly Migration[] = [migration0001, migration0002];
+export const MIGRATIONS: readonly Migration[] = [migration0001, migration0002, migration0003];
```

```ts
// src/data/mappers/programMapper.ts
export interface ProgramRow { id: number; profile_id: number; start_date: string; end_date: string; dose_level: number; created_at: string }
export interface QuestStateRow { id: number; program_id: number; quest_id: string; anchor: string; goal: string; substitute: string | null; start_date: string }
export interface PlanWeekRow { id: number; program_id: number; week_number: number; start_date: string; items: string; created_at: string }

export interface PlanWeekItem {
  questId: QuestId;
  goal: number | null;          // valor da semana; null em sim/não
  frequency: number;
  days: readonly DayOffset[];
  flexible: boolean;
}
export interface StoredProgram { id: number; profileId: number; startDate: LocalDate; endDate: LocalDate; doseLevel: DoseLevel; createdAt: string }
export interface StoredQuestState { id: number; programId: number; questId: QuestId; anchor: Anchor; goal: PlanGoal; substitute: SubstituteAction | null; startDate: LocalDate }
export interface StoredPlanWeek { id: number; programId: number; weekNumber: number; startDate: LocalDate; items: readonly PlanWeekItem[]; createdAt: string }

export function plannedQuestToWeekItem(quest: PlannedQuest): PlanWeekItem; // goal: start, ou null em yes_no
export function rowToStoredProgram(row: ProgramRow): StoredProgram;
export function rowToStoredQuestState(row: QuestStateRow): StoredQuestState;
export function rowToStoredPlanWeek(row: PlanWeekRow): StoredPlanWeek;
```

```ts
// src/data/repositories/ProgramRepository.ts
export interface CreateProgramInput { profileId: number; plan: Plan }
export class ProgramRepository {
  constructor(private readonly db: DbAdapter) {}
  create(input: CreateProgramInput, now: Date): Promise<number>;   // transação; DB_WRITE_FAILED
  getLatest(): Promise<StoredProgram | null>;                      // ORDER BY id DESC LIMIT 1
  getQuestStates(programId: number): Promise<StoredQuestState[]>;  // ORDER BY id
  getWeek(programId: number, weekNumber: number): Promise<StoredPlanWeek | null>;
}
```

```ts
// create, em pseudocódigo
async create({ profileId, plan }, now) {
  try {
    return await this.db.transaction(async (tx) => {
      const { lastInsertRowId: programId } = await tx.run(INSERT_PROGRAM,
        [profileId, plan.startDate, plan.endDate, plan.doseLevel, now.toISOString()]);
      for (const quest of plan.quests)
        await tx.run(INSERT_QUEST_STATE,
          [programId, quest.questId, quest.anchor, JSON.stringify(quest.goal), quest.substitute, plan.startDate]);
      await tx.run(INSERT_PLAN_WEEK,
        [programId, 1, plan.startDate, JSON.stringify(plan.quests.map(plannedQuestToWeekItem)), now.toISOString()]);
      return programId;
    });
  } catch (cause) {
    throw new DataError("DB_WRITE_FAILED", { cause });
  }
}
```

O `DbAdapter.transaction` dos dois adapters faz `ROLLBACK` quando o trabalho lança
(`src/data/__tests__/memoryAdapter.ts:21`, `src/data/expoSqliteAdapter.ts:14`). `step`, `score` e
`minutes` não são gravados: servem à montagem e à revisão, que acontecem antes do "Confirmar".

### 10.3 Migrations do épico

| Versão | Subtarefa | Tabelas |
|--------|-----------|---------|
| 2 | 1 (entregue) | `answers`, `profiles` |
| 3 | 2 (esta) | `programs`, `quests_state`, `plan_weeks` |
| 4 | 3 (proposta) | `completions`, `weekly_reviews`, `checkins`, `xp_ledger`, mais as colunas que a progressão pedir em `programs` e `quests_state` |

### 10.4 Health, UI e App

N/A.

### 10.5 i18n

```ts
// src/i18n/pt-BR.ts, dentro de errors
INVALID_PLAN_INPUT: "Não deu para montar o plano com esses dados. Revise as respostas e tente de novo.",

// src/i18n/en.ts, dentro de errors
INVALID_PLAN_INPUT: "We couldn't build the plan from this data. Review your answers and try again.",
```

```diff
 // src/i18n/__tests__/engineKeys.test.ts
-const ENGINE_ERROR_CODES: Record<EngineErrorCode, true> = { INVALID_ANSWERS: true };
+const ENGINE_ERROR_CODES: Record<EngineErrorCode, true> = { INVALID_ANSWERS: true, INVALID_PLAN_INPUT: true };
```

Use a skill `/i18n-sync`.

### 10.6 Builders de teste

```ts
// src/engine/__tests__/fixtures/builders.ts (acréscimos)
export function profileBuilder(overrides: Partial<Profile> = {}): Profile;
// pilares todos em 60, foco "drive", tipo "challenger", atributos do Dia 1 em 50
export function plannerInputBuilder(overrides: Partial<PlannerInput> = {}): PlannerInput;
// signals: signalsBuilder(), profile: profileBuilder(), baseline: null, medianWakeTime: null, startDate: "2026-11-09"
```

O W1 (§7.7) usa o caminho real: `deriveSignals(answersBuilder())` → `buildProfile` → `buildPlan`.

### 10.7 Docs de convenção (mesma entrega)

| Arquivo | Mudança |
|---------|---------|
| `docs/ARCHITECTURE.md` § Modelo de dados | `program` → `programs`; em `plan_weeks`, "quests ativas, metas e dias (JSON)" |

Commit sugerido ao `revisor-codigo`, que decide: `docs(docs)` antes do `docs(features)`.

### 10.8 Ordem de implementação

1. `engine`: `types.ts`, `errors.ts`, `constants.ts`, `calendar.ts` + `calendar.test.ts`.
2. `engine`: `planner/dose.ts` + testes de R48 a R51.
3. `engine`: `planner/score.ts`, `goals.ts`, `select.ts` + testes de R52 a R73.
4. `engine`: `planner/anchors.ts`, `schedule.ts`, `index.ts` (`composePlan`, `buildPlan`) + R74 a R82 e W1.
5. `engine`: `planner/alternatives.ts` + R83 a R85.
6. `data`: migration `0003`, mapper, repositório e testes.
7. `i18n`: `errors.INVALID_PLAN_INPUT` + `engineKeys.test.ts`.
8. `docs/ARCHITECTURE.md`.
9. `pnpm gates`.

Nenhum branch é definido aqui: o dono é o `revisor-codigo`.

### 10.9 Pontos de extensão para a subtarefa 3 e a F2

**Subtarefa 3 (progressão + XP):**

- `programs.dose_level` dá a semana W da rampa; ela cria `RAMP_TARGET_WEEK_BY_DOSE` (D26).
- `quests_state.goal` guarda a faixa (início ajustado, alvo) para a meta da semana w;
  `quests_state.start_date` marca as semanas 1 a 3 da quest.
- `plan_weeks` recebe uma linha por semana; ela acrescenta ao `ProgramRepository` o método que grava a
  semana seguinte.
- Os dias gravados (D30) são a base para a rampa acrescentar um dia sem tirar os antigos (KB-8).
- `scoreQuest` e `questAlternatives` servem para "sugere uma quest nova" (≥ 95% por 2 semanas) e para a nota
  de gosto ≤ 2 ("trocar por uma alternativa do mesmo pilar").
- `calendar.ts` e `roundTowardStart` servem para as datas das semanas e para arredondar a meta da semana w.
- Herda em aberto: como os horários de sono andam a partir de `start` quando não há dado do Health (Q19) e
  a convivência entre "semanas 1 a 3 só versão mínima" e o início de 20% ou 35% (já registrada na §11 da
  subtarefa 1).

**F2 (questionário):**

- Fluxo: `deriveSignals` → `buildProfile` → `buildPlan({ signals, profile, baseline, medianWakeTime:
  baseline.sleep?.medianWakeTime ?? null, startDate: <hoje local> })`.
- Revisão: troca = substituir o item na seleção (`step` do item antigo, `score: null`) e chamar
  `composePlan`; remoção = tirar o item e chamar `composePlan`; âncora editada = `anchor` no item.
- Gravação: `ProgramRepository.create` abre a própria transação (D25), então não pode rodar dentro de outro
  `db.transaction` (os dois adapters não aceitam transação aninhada). A F2 escolhe entre duas transações
  (respostas + perfil, depois programa) ou uma extensão do repositório.
- `toErrorCode` (`src/features/app/toErrorCode.ts:5`) precisa reconhecer `EngineError` quando uma tela
  chamar o motor (§10.5 da subtarefa 1).
- V1 precisa ser gravado na ordem dos toques (D31).

### 10.10 Pendências manuais

O `/develop` não satisfaz estes itens e o `/test` não deve reprovar por eles. O `/review` copia para
`docs/PENDING.md`.

- **P1 (continua aberta, origem `rules-engine-profile-catalog`). Transcrever as gravações 1 e 2 do Life
  Reset.** Quando: antes de fechar o épico `rules-engine`. Por quê: sem as respostas e o plano da semana 1
  de cada gravação, as fixtures `life-reset-run-1/2` e o primeiro "sinal de pronto" da spec ficam abertos.
  Como: para cada gravação, a resposta de cada pergunta e a lista de quests da semana 1 com metas,
  frequência e horários, sem dado de saúde real. O `/review` só atualiza o "quando" do item que já existe
  em `docs/PENDING.md`.
- **P3 (nova, opcional). Abrir o app no Expo Go depois do merge.** Por quê: a `0003` roda no primeiro boot
  sobre o banco que a F0 e a `0002` criaram no iPhone, e só foi medida no `node:sqlite` e no `expo-sqlite`
  do navegador. Como: `pnpm start`, abrir pelo QR e ver a aba Hoje sem tela de erro. Pode ser feito junto
  com o item da `0002` que já está em `docs/PENDING.md`. Não precisa de backup: a migration só cria
  tabelas.

Nada a reinstalar, nenhuma permissão nova do iOS, nenhum backup antes da migration.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente pela opção conservadora ou pela leitura literal do
`PRODUCT-SPEC.md`. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q12 | Como a confiança S7 (1 a 10) vira 1 a 4 no nível de dose? | (a) linear exata, `1 + (S7 − 1) × 3/9`; (b) faixas 1–3, 4–5, 6–8, 9–10; (c) `⌈S7 × 4 / 10⌉` | (a). Não inventa faixas e dá valores menores que (c) no topo (8 → 3,33 contra 4). Com ela a média nunca empata em x,5. | "S7 entra na média convertida linearmente: 1 → 1, 10 → 4." |
| Q13 | Nos níveis 3 e 4, a frequência "+1 dia" e "+2 dias" pode passar do alvo do catálogo (Leitura 5× → 7×)? | (a) não, o teto é o alvo; (b) sim, até 7× | (a). Menos dias e a frequência nunca passa do alvo que a progressão persegue. | "A frequência inicial nunca passa da frequência alvo do catálogo." |
| Q14 | A base universal recebe a meta inicial e a frequência do nível de dose? | (a) não: 7× e meta do catálogo sempre; (b) sim | (a). O passo 1 diz "todos os dias, como no original", e o original tinha 2 L e 4 h. | "A base universal ignora o nível de dose." |
| Q15 | As abstinências recebem o ajuste de frequência da dose? | (a) não: sempre 3× (§ Visão geral, "abstinência começa em 3×", mantido); (b) sim: 2×, 3×, 4×, 5× | (a), leitura literal do que foi mantido do original. No nível 1 isso dá 1 dia a mais que (b); nos níveis 3 e 4, menos. | "Abstinência começa em 3× em qualquer nível." |
| Q16 | Como arredondar a meta inicial dos níveis 3 e 4? | (a) para o lado do início, 1 casa em litros e km, inteiro no resto; (b) para o inteiro mais próximo; (c) não arredondar | (a). Para o lado do início é a meta mais fácil. | "Metas arredondadas para o lado do início; litros e km com 1 casa." |
| Q17 | Diário (3 linhas → 1 página) e metas sem faixa (3 gratidões, 1 conversa, 1 gesto) recebem a fração? | (a) não, começam no início do catálogo; (b) converter linhas em páginas | (a). Não há regra de conversão entre linhas e páginas. | Nenhuma, salvo (b). |
| Q18 | `steps` sem média de passos do Health: e quando a média + 1.000 passa de 10.000? | sem dado: (a) não concorre; (b) partir de um baseline padrão. Acima do alvo: (c) começa em 10.000; (d) não concorre | (a) e (c). (a) não inventa baseline e tira uma quest; (c) segue o alvo do catálogo. | "Sem passos no Health, Caminhar não entra. Baseline + 1.000 acima de 10.000 começa em 10.000." |
| Q19 | Horário de acordar: qual horário-alvo cada faixa de S3 dá, de onde parte sem Health, e a dose mexe nele? | alvo: (a) o limite mais tarde da faixa (06:00, 07:00, 08:00; "8 h ou mais" sem puxar); (b) o meio da faixa. Sem Health: (c) começa no alvo, sem rampa; (d) perguntar o horário atual na F2. Dose: (e) não; (f) sim | (a), (c) e (e). (a) segue KB-14 ("o alvo nunca é mais cedo que o necessário"); (c) é o "horário respondido" do passo 2, porque o questionário não pergunta o horário atual; (e) segue "horários de sono são a exceção". Efeito: sem Apple Watch não há rampa de sono. | "O alvo de acordar é o fim da faixa de S3. Sem dados de sono, o acordar começa no alvo." Ou uma pergunta nova de horário atual. |
| Q20 | Os termos da pontuação são 0/1 ou graduados? | (a) 0/1 nos dois; (b) "casa com áreas" pelo peso 3/2/1 e "atributo novo" pela fração dos 2 atributos | (a), leitura literal ("um atributo ainda não coberto"). Gera mais empates, resolvidos pela ordem do catálogo. | "Cada termo da pontuação vale 0 ou 1." |
| Q21 | "Demais áreas" no passo 4 inclui a área cujo pilar é o foco? | (a) não, pula as áreas do pilar do foco; (b) sim, uma quest a mais | (a). Menos quests; o passo 3 já cobriu esse pilar. | "Demais áreas = áreas de A2 cujo pilar não é o foco." |
| Q22 | O "até 2" do passo 5 conta `balanced_meal`, `focus_block` e `gaming_limit`, que não são abstinência? | (a) sim, até 2 quests de vício no total; (b) só as abstinências contam | (a). Menos quests. | "Até 2 quests de vício, de qualquer tipo." |
| Q23 | Sem D2 (quem marca vícios em V1, sem a área Disciplina), qual substituto a abstinência leva? | (a) nenhum; (b) um gatilho padrão; (c) a F2 pergunta | (a). Sem gatilho não há regra de qual substituto. Contraria KB-12 nesse caminho. | Incluir D2 também no bloco V1, ou definir um substituto padrão. |
| Q24 | Quando entra a quest `environment`? | (a) quando o passo 5 pôs pelo menos uma quest; (b) sempre que houver vício, inclusive só redes sociais; (c) sempre | (a). Menos quests. | "Ajustar o ambiente entra quando o plano tem quest de vício." |
| Q25 | Quanto tempo cada quest gasta do orçamento de S9, e o limite vale por dia ou pela soma? | (a) minutos da meta quando a unidade é minuto, 25 por bloco de foco, 0 em limites e horários de sono, 5 nas outras, somando todas; (b) 2 nas outras; (c) uma coluna de minutos no catálogo | (a). 5 minutos corta mais que 2. No W1 (§7.7) o plano sai com 3 quests; com (b) sairia com 4. | Uma coluna "minutos" na tabela do § Catálogo. |
| Q26 | Desempates da seleção e do corte | (a) seleção pela ordem do catálogo; corte tira a que entrou por último; (b) outra ordem | (a). Quem entrou por um passo anterior tem prioridade, como a ordem dos passos sugere. | "Empates: ordem do catálogo na escolha; a última a entrar sai primeiro no corte." |
| Q27 | Âncora: qual é o ponto de referência de cada S10, e o que fazer quando todas as âncoras marcadas já têm 2 quests? | ponto: (a) Manhã → acordar, Tarde → almoço, Noite → jantar, Tanto faz → acordar (KB-9). Cheias: (b) passa de 2 na âncora desejada; (c) corta quests | (a) e (b). (b) mantém toda quest com âncora (KB-1) e não cria um terceiro limite. | "Com todas as âncoras cheias, a quest fica na mais próxima mesmo assim." |
| Q28 | Fixtures `life-reset-run-1/2`: onde entram, já que a P1 não foi feita? | (a) na subtarefa que estiver aberta quando a P1 chegar, ou numa tarefa curta depois do épico; (b) saem do corte da F1 | (a). A spec e o `AGENTS.md` pedem as fixtures. Até lá, o épico não fecha o primeiro "sinal de pronto". | Nenhuma. |
| Q29 | A tabela é `programs` (plural, padrão do guia e da D11) ou `program` (nome da spec)? | (a) `programs`; (b) `program` | (a), com o `ARCHITECTURE.md` corrigido. O `/spec --sync` deve ajustar a spec. | Nenhuma. |
| Q30 | Plano abaixo do limite de quests do nível deve ser completado? | (a) não, o passo 6 só corta; (b) completar com as melhores quests restantes até o limite | (a). Menos quests e leitura literal de "limite". Contraria "4 a 7 quests na semana 1" da § Visão geral em perfis com uma área só. | Trocar "4 a 7" por "até 4 a 7", ou acrescentar um passo de complemento. |

### Constantes provisórias

| Constante | Valor adotado | Pergunta |
|-----------|---------------|----------|
| conversão de S7 (sem constante própria) | linear `1 + (S7 − 1) × 3/9` | Q12 |
| teto de frequência (sem constante própria) | `min(alvo do catálogo, dias disponíveis)` | Q13 |
| `DECIMAL_GOAL_UNITS`, `GOAL_ROUNDING_TOLERANCE` | `["liters", "km"]`, `1e-9` | Q16 |
| `WAKE_WINDOW_BY_TARGET` (escolha do limite) | 06:00, 07:00, 08:00, sem limite em "8 h ou mais" | Q19 |
| `UNTIMED_QUEST_MINUTES` | 5 | Q25 |
| `PREFERRED_TIME_ANCHOR` (manhã, tarde, noite) | `wake_up`, `lunch`, `dinner` | Q27 |
