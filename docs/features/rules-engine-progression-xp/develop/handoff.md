# Handoff: rules-engine-progression-xp (develop)

Implementação feita em rodada autônoma do `/cycle`, sem perguntas ao usuário. Ela foi **retomada após a queda
de uma sessão anterior**. Essa sessão deixou escritos, sem revisão, o motor inteiro (`src/engine/progression`,
`src/engine/xp`, tipos, constantes, erro, `daysBetween`, builders, `progression.test.ts`) e a chave de i18n.
Nesta retomada eu revisei esse código contra o plano, escrevi o que faltava (`xp.test.ts`, testes de
`daysBetween`, a camada de dados inteira, `docs/ARCHITECTURE.md`) e rodei os gates.

## Código herdado da sessão que caiu

Li cada arquivo do motor contra as §7 e §10.1 do plano e não encontrei regra errada, por isso não mudei uma
linha dele. Instrumento: `pnpm exec vitest run src/engine/__tests__/progression.test.ts` dá 113 passed, e os
50 testes novos de `xp.test.ts` (que exercitam `dayBonusXp`, `overallStreak`, `questStreak`,
`projectDay66Attributes` e o XP da revisão) passaram contra o código herdado sem nenhum ajuste nele.

A sessão anterior acrescentou ao plano alguns itens que mantive porque cobrem regra já escrita nele:

- `weekInForce` (`progression/weeks.ts`): sem a revisão da semana N, o dia, o resgate e os streaks usam a
  última semana gravada. Cobre o "revisão pulada" de `specs/weekly-review.md` do lado da leitura.
- `isQuestLiveOn`: a quest graduada, pausada ou removida conta até a data do status e sai depois (D52).
- `hasFixedFrequency` (`progression/ramp.ts`): base universal e horários de sono não ganham nem perdem dia
  (R96).
- A sugestão de quest nova também exclui a base universal, além da entrada restrita. A base já está em todo
  programa, então o resultado não muda.
- Tipos auxiliares exportados: `ProgramState`, `RescueInput`, `QuestWeekRate`, `QuestSwap`,
  `LevelProgress`, `CompletionXpInput`, `DayBonusInput`, `OverallStreakInput`, `QuestStreakInput`,
  `Day66ProjectionInput`, `lastWeekNumber`.

## Blueprint → arquivos

| Camada | Arquivo | Situação |
|--------|---------|----------|
| Motor | `src/engine/types.ts`, `constants.ts`, `errors.ts`, `calendar.ts` | estendidos (herdado) |
| Motor | `src/engine/progression/{weeks,ramp,rates,day,review,rescue,validate,index}.ts` | novos (herdado) |
| Motor | `src/engine/xp/{level,xp,streaks,attributes,index}.ts` | novos (herdado) |
| Testes do motor | `src/engine/__tests__/progression.test.ts` | novo (herdado) |
| Testes do motor | `src/engine/__tests__/xp.test.ts` | novo |
| Testes do motor | `src/engine/__tests__/calendar.test.ts` | estendido com `daysBetween` |
| Builders | `src/engine/__tests__/fixtures/builders.ts` | estendido (herdado): `programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder`, `weekPlanBuilder`, `planToProgram`, `reviewInputBuilder` |
| Migration | `src/data/migrations/0004_progress.ts`, `migrations/index.ts` | nova e registrada |
| Mappers | `src/data/mappers/programMapper.ts` (estendido), `progressMapper.ts` (novo) | |
| Repositórios | `ProgramRepository.ts` (estendido); `CompletionRepository.ts`, `CheckinRepository.ts`, `ReviewRepository.ts`, `XpRepository.ts` (novos) | |
| Testes de dados | `migrations.test.ts`, `ProgramRepository.test.ts` (estendidos); `CompletionRepository.test.ts`, `CheckinRepository.test.ts`, `ReviewRepository.test.ts`, `XpRepository.test.ts`, `programSeed.ts` (novos) | |
| i18n | `src/i18n/pt-BR.ts`, `en.ts`, `__tests__/engineKeys.test.ts` | `errors.INVALID_PROGRESS_INPUT` (herdado) |
| Docs | `docs/ARCHITECTURE.md` § Modelo de dados | linhas de `programs` a `xp_ledger` |

`programSeed.ts` não estava no plano: é um helper de teste que grava perfil, programa e semana 1 por SQL, para
os quatro testes de repositório não dependerem do planner.

## Regras do motor implementadas

Os `describe` de `progression.test.ts` levam a faixa de regras no título; em `xp.test.ts` a maior parte dos
`it` termina com `(Rnn)`.

| Regra | Constante | Teste (arquivo: nome) |
|-------|-----------|-----------------------|
| R86 | `PROGRAM_DAYS` | progression: "2026-11-09 é o Dia 1 e 2027-01-13 é o Dia 66..." |
| R87 | `DAYS_PER_WEEK` | progression: "o Dia 22 abre a semana 4", "a semana 10 tem 3 dias", "nenhuma ocorrência cai depois do Dia 66" |
| R88 | - | progression: "quest que entrou na semana 4 está na sua semana 1..." |
| R89 | `FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY` | progression: "Dia 21 é fundação, Dia 22 é construção, Dia 45 é consolidação" |
| R90 | `MINIMAL_VERSION_WEEKS` | progression: "nas semanas 1 a 3 da quest as flexões pedem 1 flexão", "o acordar não tem fase de versão mínima", "a água da base universal também começa pela versão mínima de 0,25 L" |
| R91 | `RAMP_START_QUEST_WEEK` | progression: "revisão com 100% na semana 3 da quest não aprova passo", "...na semana 4 da quest aprova o primeiro passo" |
| R92 | `RAMP_TARGET_WEEK_BY_DOSE` | progression: "flexões no nível 2 com 4 passos pedem 20", "a meta nunca passa do alvo", "limite de games no nível 4 desce para 60 minutos em 5 passos" |
| R93 | `BASE_QUEST_RAMP_DOSE` | progression: "o limite de redes desce 15 minutos por passo em qualquer nível" |
| R94 | `RAMP_STEP_MINUTES` | progression: "acordar que começa às 09:30 fica às 07:15 depois de 9 passos (mantido do original)", "deitar à 01:30 com alvo 23:00...", "revisão com 100% na semana 1 já adianta o acordar" |
| R95 | - | progression: "o Diário fica em 3 linhas...", "3 gratidões continuam 3" |
| R96 | `MIN_WEEKLY_FREQUENCY` | progression: "Sem álcool sobe de 3× para 4× no primeiro passo aprovado (mantido do original)", "a frequência para no alvo do catálogo", "bloco de foco não passa de 5×" |
| R97 | - | progression: "o dia novo não tira nenhum dos dias antigos", "quest nos dias 0, 2 e 4 ganha o dia 5" |
| R98 | `MIN_WEEKLY_FREQUENCY` | progression: "recuo tira um dia e mantém os outros", "quest de 1× não perde o último dia" |
| R99 | - | progression: "Ajustar o ambiente não aparece na semana 2" |
| R100 | - | progression: "quest fixa feita fora do dia agendado não conta", "quest flexível feita 5 vezes conta 3 de 3" |
| R101 | `GRADUATION_MIN_AUTOMATICITY`, `GRADUATION_WEEKS`, `ADVANCE_MIN_RATE` | progression: "nota 8 por 2 semanas com 80% gradua", "nota 8 só nesta semana não gradua", "nota 9 por 2 semanas com 79%..." |
| R102 | `SUGGEST_MIN_RATE`, `SUGGEST_WEEKS` | progression: "95% por 2 semanas avança e pede sugestão", "94% na semana anterior não pede sugestão" |
| R103 a R105 | `ADVANCE_MIN_RATE`, `HOLD_MIN_RATE` | progression: "semana com 80% avança", "semana com 75% mantém...", "semana com 50% mantém a meta", "semana com 3 de 7 (43%) volta um passo e tira um dia", "passo 0 não fica negativo" |
| R106 | `ASK_MAX_RATE`, `ASK_WEEKS` | progression: "menos de 25% por 2 semanas recua e pergunta...", "25% na semana anterior não pergunta" |
| R107 | `SLEEP_RAMP_MIN_HOURS` | progression: "sono medido de 6,5 h segura o acordar mesmo com 100%", "sem dados de sono o acordar avança com 100%", "o limite do sono não segura o recuo" |
| R108 | `SWAP_MAX_LIKING`, `SWAP_WEEKS`, `PLAN_ALTERNATIVES` | progression: "gosto 2 por 2 semanas oferece alternativas do mesmo pilar", "gosto 3 não oferece troca" |
| R109 | `AUTOMATICITY_*`, `LIKING_*` | progression: "recusa automaticidade 11", "recusa gosto 2,5" |
| R110 | - | progression: "revisão sem notas avança a quest com 86% e não gradua" |
| R111 | `MAX_NEW_QUESTS`, `SUGGESTIONS_PER_REVIEW` | progression, `describe("sugestão de quest nova")`: fundação, construção, consolidação, terceira sugestão, orçamento de S9 |
| R112, R113 | constantes do planner | progression, `describe("escolhas da revisão")` e "quest aceita começa na semana seguinte com a meta do nível de dose" |
| R114 | - | progression: "a semana 2 repete os dias da semana 1" |
| R116 | `RESCUE_AFTER_MISSES` | progression, `describe("resgate (R116)")`: 6 testes |
| R117 a R119 | `QUEST_XP`, `START_BONUS_XP`, `START_BONUS_COMPLETIONS`, `MINIMAL_COMPLETION_XP_DIVISOR` | xp: "conclusão vale 25 XP (mantido do original)", "a 21ª conclusão ainda ganha...", "a 22ª...", "versão mínima no dia difícil vale 12 XP...", "versão mínima na semana 2 da quest vale 25 XP" |
| R120 | `FULL_DAY_XP` | xp: "concluir a última quest do dia dá +25", "dia com uma quest faltando...", "desfazer devolve o bônus do dia", "dia sem quest agendada..." |
| R121 | `WEEK_BONUS_XP` | xp: "semana com 80% no total ganha +100", "semana com 79% não ganha", "a quest graduada conta no total da semana" |
| R122 | `GRADUATION_XP` | xp: "graduar dá +200" |
| R123 | `STREAK_CONTRACTS`, `STREAK_MILESTONE_XP` | xp: "contrato de 7 dias paga +50 no sétimo dia seguido", "sem contrato...", "contrato de 14 não paga o marco de 7", "o marco do contrato paga uma vez só por programa" |
| R124 | `LEVEL_XP_FACTOR`, `LEVEL_MIN` | xp: "160 XP é nível 2", "159 XP é nível 1", "10.000 XP é nível 15" |
| R125 | `ATTRIBUTE_POINTS_PER_COMPLETION` | xp: "concluir Leitura soma 1 em WIS e 1 em FOC (mantido do original)" |
| R126 | `DAY_STREAK_MIN_RATE` | xp: "4 de 5 quests mantém o streak geral", "3 de 5 zera", "hoje incompleto não quebra o streak", "dia sem quest agendada não conta nem quebra" |
| R127 | `STREAK_FORGIVE_AFTER` | xp: "uma falta isolada depois de 3 cumprimentos não zera o streak (KB-6)", "uma falta depois de 2 cumprimentos zera", "duas faltas seguidas zeram", "falta perdoada não soma ao streak" |
| R128 | `ATTRIBUTE_POINTS_PER_COMPLETION` | xp: "projeção no Dia 1 soma todas as ocorrências...", "conclusão feita entra na projeção", "quest graduada para de projetar" |
| R129 | `DIFFICULT_DAY_ENERGY` | progression: "energia baixa mostra a versão mínima de toda quest do dia" |
| R130 | - | progression: "o mesmo input gera a mesma revisão", "o mesmo input gera o mesmo dia"; xp: "o mesmo input gera o mesmo streak e a mesma projeção (R130)" |
| R131 | `INVALID_PROGRESS_INPUT` | progression, `describe("entrada inválida (R131)")`; xp: 4 testes `(R131)` |
| W2 | - | progression, `describe("caso trabalhado W2...")`: 2 testes |

Caminhos degradados testados no motor: sem dados de sono (R107, "sem dados de sono o acordar avança com
100%"), sem check-in de energia ("sem check-in de energia o dia pede a meta da semana"), revisão sem notas
(R110) e semana sem revisão gravada ("sem a revisão da semana anterior, o dia repete a última semana
gravada").

## Schema

Migration nova `0004_progress` (versão 4), sem editar 0001 a 0003. Cria `completions`, `weekly_reviews`,
`checkins` e `xp_ledger` com os índices da §3 e acrescenta `programs.streak_contract` e
`quests_state.status`/`status_since`/`origin`. Em dado existente, as linhas de `programs` ficam com
`streak_contract` nulo e as de `quests_state` com `status = 'active'` e `origin = 'plan'`. Instrumento:
`migrations.test.ts`, "aplica a 0004 sobre um banco na versão 3 sem perder o programa...". Nenhum dado é
transformado, então não há backup nem plano de reversão.

Os quatro testes que descrevem a `0003` passaram a aplicar `MIGRATIONS.slice(0, 3)`, como a §4 do plano
previa. Nenhuma asserção mudou.

## Códigos de erro novos

`INVALID_PROGRESS_INPUT`, com `details.field` em `date`, `weekNumber`, `automaticity`, `liking`,
`sleepHours` e `quest`. A chave `errors.INVALID_PROGRESS_INPUT` está em `pt-BR.ts` e `en.ts` com o texto da
§8 e no `ENGINE_ERROR_CODES` de `engineKeys.test.ts`. Instrumento: `pnpm exec vitest run src/i18n` dá 15
passed (paridade e chaves do motor). Nenhum texto de UI novo além desse (D49).

## Desvios em relação ao plano

1. **Assinatura de `XpRepository.paidMilestones` corrigida (decisão do plano errada).** O plano previa
   `paidMilestones(programId)`. O `CompletionRepository` apaga e regrava o `streak_milestone` do dia a cada
   conclusão. Se o marco foi pago hoje e o usuário conclui outra quest hoje, essa assinatura devolveria o
   marco como pago, o `dayBonusXp` não o geraria de novo e a regravação apagaria o marco do livro-razão. A
   assinatura passou a ser `paidMilestones(programId, excludingDate)`, que deixa de fora o dia que está sendo
   recalculado, como o próprio `DayBonusInput.paidMilestones` do motor já documenta ("other than on
   `date`"). Instrumento: `XpRepository.test.ts`, "devolve o marco já pago, menos o do próprio dia que está
   sendo recalculado".
2. `ReviewRepository.save` só muda o status de quest ainda ativa e confere que a mudança atingiu uma linha.
   Se não atingir, a revisão inteira é desfeita. Instrumento: "mudança de status de quest que não está ativa
   desfaz a revisão inteira".
3. `CompletionRepository.undo` devolve `false` e não mexe no XP do dia quando não havia conclusão para
   apagar. Instrumento: "desfazer o que não foi feito devolve false e não mexe no XP do dia".
4. O SQL de inserção no `xp_ledger` ficou em `progressMapper.ts` (`INSERT_XP_ENTRY`), junto de
   `xpEntryToParams`, porque `CompletionRepository` e `ReviewRepository` o usam com a mesma ordem de colunas.
   Continua dentro de `src/data`. O `ProgramRepository.create` manteve o `INSERT` antigo de `quests_state`;
   o default da `0004` preenche `status` e `origin`.

## Arquivos e trechos da subtarefa 2 (planner) que esta subtarefa alterou

Todos estão sem commit. Para separar os commits, o `revisor-codigo` usa `git add -N` nos arquivos novos e
`git add -p` nos trechos abaixo.

| Arquivo | Trechos desta subtarefa |
|---------|-------------------------|
| `src/engine/types.ts` | tudo a partir de `export const ENERGY_LEVELS` até o fim do arquivo |
| `src/engine/constants.ts` | `Energy` e `StreakContract` no import de `./types`; tudo a partir de `MINIMAL_VERSION_WEEKS` até o fim |
| `src/engine/errors.ts` | `"INVALID_PROGRESS_INPUT"` em `EngineErrorCode`; o tipo `InvalidProgressInputField`; `\| InvalidProgressInputField` em `field` |
| `src/engine/calendar.ts` | a constante `MS_PER_DAY` e a função `daysBetween` |
| `src/engine/__tests__/calendar.test.ts` | `daysBetween` no import; a segunda linha de "lança erro ao fazer conta com data inválida"; os 3 últimos `it` de `daysBetween` |
| `src/engine/__tests__/fixtures/builders.ts` | imports de `QUEST_CATALOG`, `composePlan`, `planGoal`, `WeekReviewInput`, `weekStartDate` e dos tipos `Plan`, `ProgramInfo`, `ProgramQuest`, `QuestId`, `QuestSelection`, `WeekItem`, `WeekPlan`; tudo a partir de `const PROGRAM_START` até o fim. `profileBuilder` e `plannerInputBuilder` são da subtarefa 2 |
| `src/data/migrations/index.ts` | import de `migration0004` e `migration0004` no array. O Biome deixou o array numa linha só, então a linha do array mistura as duas subtarefas |
| `src/data/mappers/programMapper.ts` | `PlanWeekItem` virou alias de `WeekItem`; `streak_contract` em `ProgramRow`; `status`, `status_since` e `origin` em `QuestStateRow`; `StoredProgram`, `StoredQuestState` e `StoredPlanWeek` passaram a estender os tipos do motor; `rampSteps: 0` em `plannedQuestToWeekItem`; `programQuestToParams` (novo); campos novos nos `rowTo*`; imports |
| `src/data/repositories/ProgramRepository.ts` | `StreakContract` no import; colunas novas nos `SELECT` de `getLatest` e `getQuestStates`; `getWeeks` e `setStreakContract` |
| `src/data/__tests__/migrations.test.ts` | `MIGRATIONS.slice(0, 3)` em 4 testes da `0003`; 6 testes novos da `0004`; helpers `foreignKeys` e `indexNames` no fim |
| `src/data/__tests__/ProgramRepository.test.ts` | `streakContract: null`, `rampSteps: 0`; 3 testes novos (status/origem, `getWeeks`, `setStreakContract`) |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | a linha `INVALID_PROGRESS_INPUT` |
| `src/i18n/__tests__/engineKeys.test.ts` | a linha `INVALID_PROGRESS_INPUT: true` |
| `docs/ARCHITECTURE.md` | linhas de `quests_state` a `xp_ledger`; as linhas de `programs` e `plan_weeks` foram reescritas por cima da versão da subtarefa 2, no mesmo hunk |

Nenhum arquivo de `src/engine/planner/` foi alterado. Os testes do planner continuam com 125 passed
(`pnpm exec vitest run src/engine/__tests__/planner.test.ts`), o mesmo número de antes.

## Decisões em aberto e bloqueios

Nenhum bloqueio. Continuam valendo as perguntas Q31 a Q48 do plano, com as constantes provisórias da tabela
do plano. Uma observação para a F3: `rescueQuests` olha só as ocorrências antes de hoje, então a quest
continua no resgate no dia em que você a conclui. A tela decide se esconde o card depois da conclusão; o motor
não trata esse caso.

## Validação

Medido nesta rodada, depois da última edição:

- `pnpm gates`: Biome com 130 arquivos e nenhuma correção; `tsc --noEmit` limpo; Vitest com 21 arquivos e
  556 testes passando (eram 16 arquivos e 467 testes no início da retomada).
- Por arquivo (`pnpm exec vitest run <arquivo>`): `progression.test.ts` 113, `xp.test.ts` 50,
  `calendar.test.ts` 18, `planner.test.ts` 125, `migrations.test.ts` 18, `ProgramRepository.test.ts` 13,
  `CompletionRepository.test.ts` 11, `CheckinRepository.test.ts` 4, `ReviewRepository.test.ts` 7,
  `XpRepository.test.ts` 5, `src/i18n` 15.
- Pureza do motor: `grep -rnE "Date\.now|Math\.random|new Date\(\)" src/engine` sem ocorrência fora de
  testes; os imports de `progression/` e `xp/` só apontam para dentro de `src/engine`.
- SQL fora de `src/data`: `grep -rlE "SELECT |INSERT INTO|UPDATE [a-z_]+ SET|DELETE FROM" src app` sem
  ocorrência fora de `src/data`.

Não subi o `pnpm web`: nada de tela mudou e a migration já roda no adapter em memória.

## A verificar no `/test`

- T2: boot com armazenamento limpo no `pnpm web` (390 × 844, pt-BR) chega à aba Hoje sem a tela de erro de
  boot e com `user_version` 4. Medido só no `node:sqlite`; o `expo-sqlite` do navegador ainda não rodou a
  `0004` (`ALTER TABLE ADD COLUMN` e índice parcial).
- T3: boot sobre um banco v3 (perfil de navegador da subtarefa 2, ou banco semeado com
  `MIGRATIONS.slice(0, 3)`) sem `errors.DB_MIGRATION_FAILED`, com o idioma salvo mantido e `user_version` 4.
- O cascade de `completions` para `xp_ledger` depende de `PRAGMA foreign_keys = ON`, que o `openDatabase`
  liga. No teste ele vem do default do `node:sqlite`. Repro no `pnpm web`: gravar uma conclusão com XP pelo
  repositório, apagar a conclusão e contar as linhas do `xp_ledger`.

## Pendências manuais

- P1 (continua aberta, origem `rules-engine-profile-catalog`): transcrever as gravações 1 e 2 do Life Reset.
  As três subtarefas do épico saíram sem as fixtures `life-reset-run-1/2`.
- P4 (nova, opcional): abrir o app no Expo Go depois da `0004` e conferir que a aba Hoje abre sem a tela de
  erro de boot e que o idioma salvo continua aplicado.

## Pontos de extensão para a F2 e as seguintes

- F2: nada da progressão é chamado. `ProgramRepository.create` tem a mesma assinatura e as quests saem com
  `rampSteps: 0`, `status = 'active'` e `origin = 'plan'`. `setStreakContract` já existe se a escolha do
  contrato entrar no onboarding (Q38).
- F3: `questsForDay` com a energia de `CheckinRepository.get`; `completionXp` com
  `CompletionRepository.countBefore`; `dayBonusXp` com `XpRepository.paidMilestones(programId, hoje)`;
  `CompletionRepository.complete`/`undo`; `XpRepository.total` + `levelProgress`; `overallStreak`,
  `questStreak`, `rescueQuests`, `programDayNumber`. As listas de semanas e conclusões vêm de
  `ProgramRepository.getWeeks` e `CompletionRepository.listBetween`.
- F4: `reviewWeek` + `applyReviewChoices` + `ReviewRepository.save`; `previous` a partir de
  `ReviewRepository.getWeek(programId, N - 1)`; `getLastReviewedWeek` contra `programWeekOf(hoje)` para saber
  quando mostrar a revisão; a média de sono da semana pelo `HealthProvider.getSleep`, `null` sem dados.
- F5: `currentAttributes`, `projectDay66Attributes`, `levelProgress`, quests com `status = 'graduated'` e
  `statusSince`.
- F6: `DayQuest.questWeek` para os lembretes das semanas 1 a 3 e `rescueQuests`.
