# Handoff: rules-engine-planner (F1, subtarefa 2 de 3)

Implementação do plano `analyze/plan.md` em rodada autônoma do `/cycle` (2026-11-09). Sem branch e sem
commit: tudo está no working tree, junto com as mudanças da auditoria em `specs/`, que esta etapa não tocou.

## Blueprint → arquivos

| Blueprint | Arquivo | Situação |
|-----------|---------|----------|
| Tipos (§10.1.2) | `src/engine/types.ts` | estendido: `LocalDate`, `ClockMinutes`, `DayOffset`, `DOSE_LEVELS`/`DoseLevel`, `PLAN_STEPS`/`PlanStep`, `PlanGoal`, `QuestSelection`, `PlannedQuest`, `Plan` |
| Erro novo | `src/engine/errors.ts` | estendido: `INVALID_PLAN_INPUT`, `InvalidPlanInputField`, `details.field` |
| Constantes (§10.1.6) | `src/engine/constants.ts` | estendido com todas as constantes da tabela, mais `GOAL_DECIMAL_FACTOR` e `STEPS_QUEST` (ver desvios) |
| Calendário | `src/engine/calendar.ts` | novo: `isLocalDate`, `addDays`, `weekdayOf`, `parseClock` |
| Nível de dose | `src/engine/planner/dose.ts` | novo: `computeDoseLevel`, `confidenceToDoseScale`, `clampDoseLevel` |
| Pontuação | `src/engine/planner/score.ts` | novo: `scoreQuest`, `ScoreContext` |
| Metas, frequência, minutos | `src/engine/planner/goals.ts` | novo: `planGoal`, `wakeWindow`, `roundTowardStart`, `weekFrequency`, `questMinutes` |
| Passos 1 a 6 | `src/engine/planner/select.ts` | novo: `selectQuests` |
| Passo 7 | `src/engine/planner/anchors.ts` | novo: `createAnchorPicker` |
| Distribuição | `src/engine/planner/schedule.ts` | novo: `availableDays`, `spreadDays` |
| Passo 8 (motor) | `src/engine/planner/alternatives.ts` | novo: `questAlternatives` |
| Entrada e validação | `src/engine/planner/context.ts` | novo, fora do blueprint (ver desvios): `PlannerInput`, `questById`, `eligibleQuests`, `validatePlannerInput`, `validateSelection` |
| API pública | `src/engine/planner/index.ts` | novo: `buildPlan`, `composePlan` e reexports |
| Builders | `src/engine/__tests__/fixtures/builders.ts` | estendido: `profileBuilder`, `plannerInputBuilder` |
| Testes do motor | `src/engine/__tests__/calendar.test.ts`, `src/engine/__tests__/planner.test.ts` | novos |
| Migration | `src/data/migrations/0003_program_plan.ts`, `src/data/migrations/index.ts` | nova e registrada |
| Mapper | `src/data/mappers/programMapper.ts` | novo |
| Repositório | `src/data/repositories/ProgramRepository.ts` | novo: `create`, `getLatest`, `getQuestStates`, `getWeek` |
| Testes de dados | `src/data/__tests__/migrations.test.ts` (estendido), `src/data/__tests__/ProgramRepository.test.ts` (novo) | |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` | `errors.INVALID_PLAN_INPUT` |
| Docs (§10.7) | `docs/ARCHITECTURE.md` | `program` virou `programs`; `plan_weeks` com "(JSON)" |

`health`, `ui` e `app` não mudaram.

## Regras do motor implementadas

Todas em `src/engine/__tests__/planner.test.ts`, um `describe` por bloco da §7 do plano. Medido com
`pnpm exec vitest run src/engine/__tests__/planner.test.ts`: 123 testes passando.

| Regra | Constante | Teste (nome do `it`) |
|-------|-----------|----------------------|
| R48 | `DOSE_LEVEL_MIN/MAX`, `CONFIDENCE_MIN/MAX` | "converte confiança 1, 7 e 10 em 1, 3 e 4 na escala de dose" |
| R49 | `DOSE_LEVEL_MIN/MAX` | "Gradual, Preciso de estrutura e confiança 7 dão nível 2"; "o nível nunca passa de 4"; "o nível nunca fica abaixo de 1" |
| R50 | `RESET_TYPE_DOSE_ADJUSTMENT` | "o tipo %s ajusta o nível 2 para %i" (4 casos); "o tipo %s não ajusta o nível" (4 casos) |
| R51 | (sem constante) | "arredonda a média antes de somar o ajuste do tipo" |
| R52 | `QUEST_LIMIT_BY_DOSE` | "o nível 1 corta o plano para 4 quests"; "o nível 4 corta o plano para 7 quests" |
| R53 | `DOSE_START_FRACTION`, `DECIMAL_GOAL_UNITS`, `GOAL_DECIMAL_FACTOR`, `GOAL_ROUNDING_TOLERANCE` | "o nível 3 começa as flexões em 14"; "o nível 4 começa a caminhada em 2,4 km"; "o nível 4 começa o limite de games em 99 minutos"; "arredonda a meta para o lado do início" |
| R54 | `DOSE_FREQUENCY_DELTA`, `MIN_WEEKLY_FREQUENCY` | "o nível 1 tira um dia das flexões"; "o nível 4 não leva a leitura acima de 5×"; "a frequência nunca fica abaixo de 1×"; "a frequência nunca passa dos dias disponíveis" |
| R55 | `BASE_QUESTS`, `DAYS_PER_WEEK` | "a base universal fica 7× e na meta do catálogo no nível 4" |
| R56 | (lê o catálogo) | "abstinência começa em 3× por semana em qualquer nível (mantido do original), nível %i" |
| R57 | `BASE_QUESTS` | "todo plano tem água e limite de redes (mantido do original): %s" (3 perfis) |
| R58 | `WAKE_QUEST`, `BEDTIME_QUEST` | "S2 Acordar mais cedo põe só o acordar"; "S2 Dormir mais horas põe acordar e dormir"; "S2 Não deixa o sono fora" |
| R59 | `WAKE_WINDOW_BY_TARGET` | os quatro testes do plano, mais "sem dados de sono, 8 h ou mais começa e termina às 08:00" |
| R60 | `MINUTES_PER_HOUR`, `MINUTES_PER_DAY` | "com acordar às 07:00 o dormir fica às 23:00"; "o dormir acompanha o início e o alvo do acordar" |
| R60b | (sem constante) | "o nível 4 não adianta o horário de acordar da semana 1" |
| R60c | (sem constante) | "o Diário começa em 3 linhas no nível 4"; "meta sem faixa, como 3 gratidões, fica no início do catálogo no nível 4" |
| R61, R62 | `SCORE_WEIGHT_*`, `PILLAR_SCALE` | "quest do foco com pilar 40 e atributo novo vale 0,88"; "quest fora do foco e das áreas perde os 0,5"; "quest do pilar de uma área de A2 ganha os 0,5"; "quest com os dois atributos já cobertos perde os 0,2" |
| R63 | `FOCUS_QUEST_COUNT` | "foco em Drive escolhe Leitura e depois Bloco de foco"; "foco em Fuel com uma candidata só põe uma quest" |
| R64 | `QUESTS_PER_AREA`, `PILLAR_BY_AREA` | "Saúde e Relacionamentos depois de Carreira põem uma quest de Body e uma de Connection, nessa ordem"; "a área do foco não ganha quest extra" |
| R65 | `QUEST_BY_VICE`, `VICE_QUEST_LIMIT` | "três vícios geram só 2 quests, na ordem de V1"; "junk food vira refeição e procrastinação vira bloco de foco"; "redes sociais como vício não duplica a quest da base"; "vício cuja quest já entrou pelo foco não ocupa vaga de vício" |
| R66 | `SUBSTITUTE_BY_TRIGGER` | "Sem álcool com gatilho Tarde da noite leva Ler 10 minutos"; "sem D2 a abstinência sai sem substituto"; "quest que não é de abstinência não leva substituto" |
| R67 | `ENVIRONMENT_QUEST` | "um vício põe o Ajustar o ambiente"; "sem vício não há Ajustar o ambiente"; "só redes sociais como vício não põe o Ajustar o ambiente"; "Ajustar o ambiente fica fora do limite de 2 quests de vício" |
| R68 | `STEP_RESTRICTED_QUESTS` | "foco em Drive sem vícios não sugere Sem pornografia"; "foco em Rest sem ajuda de sono não sugere o acordar" |
| R69 | `availableQuests`, `STEPS_QUEST` | "joelho em B4 tira Caminhada ou corrida do foco em Body"; "sem média de passos o Caminhar não concorre"; "com média de passos o Caminhar concorre" |
| R69b | (lê o catálogo) | "média de 9.500 passos começa em 10.000"; "média de 4.000 passos começa em 5.000 no nível 2 e em 6.000 no nível 3" |
| R70 | (sem constante) | "corta a candidata de menor pontuação"; "no empate corta a que entrou por último"; "base e sono ficam quando o limite de quests corta todo o resto"; "base e sono ficam mesmo acima do orçamento de minutos" |
| R71 | `FOCUS_BLOCK_MINUTES`, `UNTIMED_QUEST_MINUTES` | "treino de força nível 2 custa 30 minutos"; "bloco de foco custa 25 minutos por bloco"; "limite de redes não gasta minutos"; "horários de sono não gastam minutos"; "quest sem tempo na meta custa 5 minutos"; "o Diário custa 5 minutos e não conta como limite de uso" |
| R72 | `DAILY_MINUTES_BY_OPTION` | "orçamento de 30 minutos corta o bloco de foco do perfil padrão"; "orçamento de 45 minutos mantém o bloco de foco do perfil padrão" |
| R73 | (sem constante) | "plano com uma área só fica abaixo do limite sem completar" |
| R74 | `MAX_QUESTS_PER_ANCHOR`, `PREFERRED_TIME_ANCHOR` | "Meditar fica no café da manhã quando ele foi marcado"; "a terceira quest da mesma âncora vai para a vizinha"; "com uma âncora só marcada as quests passam de 2 nela"; "âncora padrão não marcada leva a quest para a marcada mais próxima do horário preferido"; "no empate de distância a quest vai para a âncora mais cedo" |
| R75 | `PREFERRED_TIME_ANCHOR.any` | "Tanto faz manda a quest sem âncora padrão marcada para a âncora mais cedo" |
| R76 | (sem constante) | "âncora escolhida na revisão é mantida no composePlan"; "âncora escolhida na revisão ocupa vaga" |
| R77 | `PROGRAM_DAYS` | "programa que começa em 2026-11-09 termina em 2027-01-13" |
| R78 | `DAYS_PER_WEEK` | "quest de 3× fica nos dias 0, 2 e 4"; "duas quests de 3× não caem nos mesmos dias"; "quest diária ocupa os 7 dias e não desloca as outras" |
| R79 | `WAKE_QUEST` | "o acordar nunca cai no Dia 1 (%s)" (níveis 1 e 2) |
| R80 | `WORKING_WEEKDAYS` | "bloco de foco num programa que começa na quarta fica nos deslocamentos 0, 1, 2, 5 e 6" |
| R81 | `FLEXIBLE_RHYTHMS` | "ritmo %s deixa as quests flexíveis" (2); "ritmo %s deixa as quests fixas" (3) |
| R82 | (sem constante) | "o mesmo input gera o mesmo plano" |
| R83 | `PLAN_ALTERNATIVES` | "Leitura tem como alternativas duas quests de Drive que não estão no plano"; "alternativa nunca é quest de vício nem quest barrada pelos filtros"; "quest sem alternativa no pilar devolve lista vazia" |
| R84 | (sem constante) | "trocar uma quest mantém as outras com os mesmos dias"; "composePlan da seleção do próprio planner dá o mesmo plano do buildPlan"; "remover uma quest monta o plano sem ela" |
| R85 | `INVALID_PLAN_INPUT` | "recusa startDate 2026-02-30"; "recusa medianWakeTime 25:00"; "recusa quest repetida na seleção"; "recusa Caminhada ou corrida com joelho na seleção"; "recusa o acordar na seleção sem horário-alvo de S3"; "recusa o Caminhar na seleção sem média de passos" |
| W1 | (todas) | bloco "caso trabalhado W1": foco Drive, Challenger, nível 2; plano com água, redes e leitura (café da manhã, 5×, dias 0, 1, 2, 4, 5), pontuação da leitura 0,865, 10 minutos; Dia 66 em 2027-01-13 |

O caminho sem dados de saúde tem bloco próprio ("sem dados de saúde"): sem baseline e sem `medianWakeTime`,
o plano sai com acordar e dormir no alvo de S3 (07:00 e 23:00 para 6 a 7 h) e sem `steps`; com passos e sem
sono, `steps` parte da média e o acordar parte do alvo.

Duas mutações manuais confirmaram que os testes pegam regressão: trocar `<=` por `<` no desempate do corte
derrubou "no empate corta a que entrou por último", e voltar `isUsageLimit` à condição do plano derrubou
"o Diário custa 5 minutos e não conta como limite de uso". As duas mudanças foram revertidas.

Pureza do motor, medida com `grep -rnE "Date\.now|Math\.random|new Date\(\)" src/engine`: nenhuma
ocorrência. O único `new Date` em `src/engine` fora de teste é `new Date(Date.UTC(...))` em
`calendar.ts`, sobre a string recebida. Os imports de `src/engine/planner` e `calendar.ts` só apontam para
dentro de `src/engine`.

## Schema

Migration nova `0003_program_plan` (versão 3), registrada em `MIGRATIONS`. Ela cria `programs`,
`quests_state` e `plan_weeks` com as colunas, `NOT NULL`, chaves estrangeiras `ON DELETE CASCADE`, o
índice `programs_profile_id` e as duas `UNIQUE` da §3 do plano. As migrations `0001` e `0002` não foram
editadas.

Efeito em dado existente: nenhum, porque a migration só cria tabelas. O teste "aplica a 0003 sobre um
banco que já estava na versão 2 sem perder respostas e perfis" grava ajuste, resposta e perfil na versão
2, roda a `0003` e confere que os três continuam lá (`pnpm exec vitest run src/data/__tests__/migrations.test.ts`: 12 passando).

`ProgramRepository.create` grava as três tabelas numa transação. Medido em
`src/data/__tests__/ProgramRepository.test.ts` (10 passando): quest repetida falha na `UNIQUE` e não sobra
linha em `programs`, `quests_state` nem `plan_weeks`; `profile_id` inexistente dá `DB_WRITE_FAILED`; apagar
o perfil apaga programa, estados e semanas.

## Códigos de erro novos

`INVALID_PLAN_INPUT`, com `details.field` igual a `startDate`, `medianWakeTime` ou `selection`. A chave
`errors.INVALID_PLAN_INPUT` está em `src/i18n/pt-BR.ts` e em `src/i18n/en.ts`, com o texto da §8 do plano, e
o código entrou em `ENGINE_ERROR_CODES`. Instrumentos: `pnpm typecheck` limpo (o `en.ts` é tipado pelo
dicionário pt-BR) e `pnpm exec vitest run src/i18n/__tests__/engineKeys.test.ts` com 6 passando.

## Desvios em relação ao plano

1. **Correção de regra: o Diário não é limite de uso.** O pseudocódigo de `questMinutes` tratava como
   limite de uso toda meta `amount` com `target < start` e devolvia 0 minutos. O Diário (3 linhas → 1
   página) tem `target < start` só porque as unidades são diferentes, e sairia de graça no orçamento de S9,
   o que contraria a R71 ("as outras = 5"). O código só considera limite de uso a meta sem `targetUnit`.
   Teste: "o Diário custa 5 minutos e não conta como limite de uso". Nenhuma outra quest do catálogo muda.
2. **Âncora: a referência segue o texto da R74, não o pseudocódigo.** A R74 diz "a âncora marcada com vaga
   mais próxima da `anchorDefault` (se marcada) ou do ponto de S10". O pseudocódigo media a distância a
   partir da âncora desejada (a mais próxima do ponto de S10), e as duas leituras divergem quando essa
   âncora está cheia. Exemplo: S10 = Tarde (almoço), marcadas café, chegar em casa e jantar, com chegar em
   casa cheia: pelo texto vai para o café (empate de distância 2 com o jantar, ganha a mais cedo); pelo
   pseudocódigo iria para o jantar. Segui o texto. O estouro (todas cheias) continua indo para a âncora
   desejada.
3. **Base universal reconhecida pela quest, não pelo passo.** `weekFrequency` e `planGoal` tratam `water` e
   `social_media` como base por estarem em `BASE_QUESTS`, e não por `step === "base"`. No `buildPlan` o
   resultado é o mesmo. No `composePlan` muda o caso em que a F2 troca uma quest da base: a substituta
   recebe a dose normal, em vez de 7× forçado.
4. **Arquivo `planner/context.ts`.** `PlannerInput`, `questById`, `eligibleQuests` e as validações moram ali,
   e não no `index.ts`, para `select.ts` e `alternatives.ts` não importarem o `index.ts` (import circular).
   O `index.ts` reexporta `PlannerInput`.
5. **Validação em todas as funções públicas.** `selectQuests` e `questAlternatives` também validam
   `startDate` e `medianWakeTime`. `selectQuests` lança `INVALID_PLAN_INPUT` (`selection`) quando S2 pede
   sono e `wakeTarget` é `null`; `questAlternatives` lança o mesmo para uma quest fora do catálogo.
6. **Duas constantes a mais.** `GOAL_DECIMAL_FACTOR = 10` (o fator de 1 casa decimal, que no pseudocódigo
   era número solto, e é provisório junto com Q16) e `STEPS_QUEST = "steps"`, o id usado na exclusão da Q18.
7. **`calendar.ts` lança `RangeError`** em `addDays` e `weekdayOf` com data inválida. É erro de programação:
   o planner valida `startDate` antes e lança `EngineError`.
8. **Teste existente ajustado sem afrouxar.** "aplica a 0002 sobre um banco que já estava na versão 1"
   rodava todas as migrations e esperava versão 2. Com a `0003` registrada passaria a dar 3. O teste agora
   aplica só `MIGRATIONS.slice(0, 2)`, que é o que o nome dele descreve. As asserções continuam as mesmas.

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas Q12 a Q30 do plano seguem abertas, com a opção provisória implementada. Os
desvios 1 a 3 acima entram no relatório do `/cycle`; o 2 é variação da Q27.

A P1 (gravações do Life Reset) continua aberta, então as fixtures `life-reset-run-1/2` não existem e o
primeiro "sinal de pronto" da spec não fecha nesta subtarefa (D17).

## Validação

`pnpm gates`, rodado no fim desta etapa:

- `pnpm check`: 104 arquivos verificados, nenhuma correção.
- `pnpm typecheck`: sem erro.
- `pnpm test`: 15 arquivos, 352 testes passando. Antes da implementação eram 12 arquivos e 200 testes.

Contagem por arquivo novo ou estendido: `planner.test.ts` 123, `calendar.test.ts` 15,
`ProgramRepository.test.ts` 10, `migrations.test.ts` 12, `engineKeys.test.ts` 6.

Não subi o `pnpm web`: a entrega não tem tela, e o boot é verificação do `/test`.

## A verificar no `/test`

- **T2, boot limpo no `pnpm web`.** Repro: contexto novo do navegador, 390 × 844, pt-BR. Esperado: abre na
  aba Hoje, sem tela de erro de boot, e o banco fica em `user_version` 3. A `0003` só foi executada no
  `node:sqlite` dos testes, nunca no `expo-sqlite` do navegador.
- **T3, boot sobre o banco da versão 2.** Repro: perfil de navegador que já abriu o código de `9dc814c`,
  trocar para esta entrega e recarregar. Esperado: sem `errors.DB_MIGRATION_FAILED`, idioma salvo mantido.
- 🔒 **`0003` no SQLite nativo do iPhone** (P3).

## Pendências manuais

Sem pendência nova além das que o plano já lista na §10.10: a P1 continua aberta e a P3 (abrir o app no
Expo Go depois do merge, opcional) é nova. Pelo plano, o `/review` copia a P3 para `docs/PENDING.md` e
atualiza o "quando" da P1.

## Pontos de extensão

Para a subtarefa 3 (progressão e XP):

- `planGoal`, `roundTowardStart`, `weekFrequency`, `wakeWindow`, `availableDays`, `spreadDays`, `scoreQuest`
  e `questAlternatives` estão exportados por `src/engine/planner`, e `addDays`/`weekdayOf` por
  `src/engine/calendar.ts`.
- `programs.dose_level` dá a semana da rampa (`RAMP_TARGET_WEEK_BY_DOSE` ainda não existe, D26).
- `quests_state.goal` guarda a faixa (`start` já ajustado pela dose, `target`); `quests_state.start_date`
  marca as semanas 1 a 3 da quest.
- `plan_weeks.items` grava os dias como lista explícita (D30); a rampa acrescenta dia sem tirar os antigos.
- `ProgramRepository` ainda não grava semana seguinte nem quest nova num programa existente: a subtarefa
  3 acrescenta esses métodos e as colunas da migration 4.

Para a F2 (questionário):

- Fluxo: `deriveSignals` → `buildProfile` → `buildPlan({ signals, profile, baseline, medianWakeTime:
  baseline.sleep?.medianWakeTime ?? null, startDate })`. O `HealthBaselineInput` do motor ainda não tem
  `avgSleepHours` vindo do mock (Q11 da subtarefa 1).
- Revisão: trocar = substituir o item na seleção e chamar `composePlan`; alternativas por
  `questAlternatives`; âncora editada = `anchor` no item.
- `ProgramRepository.create` abre a própria transação. Os dois adapters não aceitam transação aninhada,
  então não dá para chamá-lo dentro de outro `db.transaction`.
- `toErrorCode` (`src/features/app/toErrorCode.ts`) ainda não reconhece `EngineError`.
- V1 tem de ser gravado na ordem dos toques (D31).
