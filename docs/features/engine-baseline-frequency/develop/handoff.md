# Handoff: engine-baseline-frequency (fatia 1)

Plano: [`analyze/plan.md`](../analyze/plan.md). Implementado no mesmo working tree da `questionnaire-v2` e da
`onboarding-language-toggle`, sem branch nova e sem commit. O índice continua só com os 9 renames da auditoria
(`git diff --cached --stat`: 9 arquivos, 0 linhas).

## Blueprint → arquivos

| Camada | Arquivo | Mudança |
| --- | --- | --- |
| engine | `src/engine/questionnaire/options.ts` | `TRAINING_DAYS`, `TrainingDays`, `FITNESS_LEVELS_V1`; saem `FITNESS_LEVELS` e `FitnessLevel` |
| engine | `src/engine/questionnaire/questions.ts` | B2 com `TRAINING_DAYS` |
| engine | `src/engine/questionnaire/signals.ts` | `trainingDays: answers.B2 ?? null` |
| engine | `src/engine/questionnaire/upgrade.ts` | `trainingDaysFromFitnessLevel` composto dentro do `v1ToV2`; sem passo 2, `QUESTIONNAIRE_VERSION` continua 2 |
| engine | `src/engine/types.ts` | `Answers.B2`, `QuestionnaireSignals.trainingDays`, `HEALTH_DATA_SOURCES`/`HealthDataSource`, `WeekOneDay`, `ReviewCard.newDay` e `ReviewCard.goalRaised` |
| engine | `src/engine/constants.ts` | `BODY_DELTA_BY_TRAINING_DAYS` (renomeada), `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS`, `DAYS_RAMP_START_QUEST_WEEK` |
| engine | `src/engine/profile/pillars.ts`, `profile/resetType.ts` | Body por faixa; Starter com `days_0` |
| engine | `src/engine/planner/context.ts` | `PlannerInput.healthSource` |
| engine | `src/engine/planner/training.ts` (novo) | `currentTrainingDays` |
| engine | `src/engine/planner/goals.ts` | `weekFrequency` com o 4º parâmetro `trainingDays` |
| engine | `src/engine/planner/schedule.ts` | `weekOneDays` |
| engine | `src/engine/planner/index.ts` | `composePlan` passa os dias de treino; exporta `currentTrainingDays` e `weekOneDays` |
| engine | `src/engine/progression/review.ts` | `goalUp` e `dayUp` separados; `applyReviewChoices` usa os dias de treino |
| engine | `src/engine/progression/cards.ts` | `newDayOf`, `newDay`, `goalRaised` |
| data | nenhum código; testes em `src/data/__tests__/AnswersRepository.test.ts`, `OnboardingRepository.test.ts`, `ProgramRepository.test.ts` | literais e um teste novo da leitura da versão 1 |
| health | nenhum | a fonte já existia em `HealthProvider.source` |
| ui | nenhum | `CalendarGrid` já existia |
| app | `src/state/onboarding.ts` | `HealthReading.source` |
| app | `src/features/onboarding/healthInput.ts`, `useOnboardingInputs.ts` | guardam a fonte e montam `healthSource` |
| app | `src/features/onboarding/WeekOneDays.tsx` (novo), `PlanQuestCard.tsx` | fileira dos 7 dias; slot `schedule` entre a frase e a nota |
| app | `app/(onboarding)/if-then.tsx` | `WeekOneDays` em cada card |
| app | `src/features/review/loadReviewInput.ts`, `useReviewText.ts`, `ReviewQuestCard.tsx` | `healthSource` pela fonte do provider; `raised(card)`; linha "o que subiu" em `colors.success` |
| i18n | `src/i18n/pt-BR.ts`, `en.ts` | `onboarding.B2.*`, `ifThen.weekday`, `ifThen.daysA11y_one/_other`, `review.raised.*` |
| docs | `docs/SCREENS.md` | linhas `Question`, `Plan` e `WeeklyReview` |

`weekOneDays` (motor) e `WeekOneDays` (feature) não dependem de nada do `if-then`: recebem `startDate`, `days`,
nome da quest e frequência. A `journey-summary` pode usar os dois no "Sua semana 1" sem mexer neles.

## Regras do motor implementadas

| Regra | Constante | Teste |
| --- | --- | --- |
| BF-R1 B2 em 4 faixas | `TRAINING_DAYS` | `questionnaire.test.ts`: "B2 aceita a faixa de dias %s" (4 casos), "B2 recusa o nível da versão 1" |
| BF-R2 "2 ou 3" conta 2 | `TRAINING_DAYS_PER_WEEK` | `planner.test.ts`: "B2 %s conta %i dias de treino" (4 casos), "a faixa 2 ou 3 dias conta como 2 dias de treino" |
| BF-R3 Body por faixa | `BODY_DELTA_BY_TRAINING_DAYS` | `profile.test.ts`: "B2 %s deixa Body em %i" (`days_0` 45, `days_1` 50, `days_2_3` 60, `days_4_plus` 70) |
| BF-R4 Starter com Nenhum | literal `"days_0"` | `profile.test.ts`: "Starter com B2 Nenhum", "Crise em A2 vence B2 Nenhum" |
| BF-R5 Apple Health real vence B2; simulado não conta | `TRAINING_DAYS_PER_WEEK`, `DAYS_PER_WEEK` | `planner.test.ts`: "com o Apple Health, 3,8 treinos por semana contam 3 dias e vencem B2", "o número simulado não vence a resposta de B2", "sem B2 e só com dado simulado, os dias de treino ficam em 0", "Apple Health sem treinos medidos usa B2", "Apple Health sem leitura usa B2", "mais de 7 treinos medidos contam 7 dias" |
| BF-R6 partida = max(dose, dias) até o alvo | `TRAINING_QUESTS` | `planner.test.ts`: "com 4 ou mais em B2, o treino de força começa em 4×", "com 4 ou mais, a corrida para no alvo de 3×", "com Nenhum em B2, flexões começam como hoje…", "dias de treino não mexem em quests fora do treino…", "a dose alta ainda vence…", "os dias de treino não passam dos dias disponíveis", "o número simulado não muda a frequência de partida do treino de força" |
| BF-R7 quest que entra pela revisão | as mesmas | `weeklyReview.test.ts`: "flexões sugeridas a quem treina 4 dias começam em 4×" |
| BF-R8 dias desde a 1ª revisão, meta na semana 4 | `DAYS_RAMP_START_QUEST_WEEK = 1`, `RAMP_START_QUEST_WEEK = 4` | `progression.test.ts`: "flexões em 2× com 100% na semana 1 passam a 3× com a meta ainda mínima", "Sem álcool em 3× aprovada na semana 1 passa a 4× na semana 2", "revisão com 100% na semana 3 da quest ganha um dia e não aprova passo da meta", "revisão com 100% na semana 4 da quest aprova o primeiro passo" (sem mudança) |
| BF-R9 de 50% a 79% nada sobe; recuo como hoje | `HOLD_MIN_RATE`, `ADVANCE_MIN_RATE` | `progression.test.ts`: "semana 2 com 75% não ganha dia", "semana 2 com 50% não ganha dia nem perde", e os testes de recuo que já existiam |
| BF-R10 no alvo nas semanas 1 a 3 | `RAMP_START_QUEST_WEEK` | `weeklyReview.test.ts`: "força em 4× com 100% na semana 1: nada sobe e a meta começa na semana 4" |
| BF-R11 card diz o que subiu | nenhuma | `weeklyReview.test.ts`: "flexões na semana 1 com 100%: dia novo no sábado 2026-11-21, sem meta nova", "flexões na semana 5 com 100% mostram 12 → 15 e 2× → 3×" (agora com `newDay: "2026-12-19"`, `goalRaised: true`), "flexões no alvo de frequência na semana 6 com 100%: só meta nova", "acordar que anda 15 minutos: meta nova sem dia", "recuo não mostra dia novo nem meta nova", "mantém sem explicação de avanço" |
| BF-R12 conversão da versão 1 | `FITNESS_LEVELS_V1`, `TRAINING_DAYS` | `answersUpgrade.test.ts`: "B2 %s da versão 1 vira a faixa de dias %s pela posição" (4 casos), "respostas da versão 1 sem B2 passam sem B2", "B2 desconhecido passa sem mudança e a validação recusa", "respostas da versão 1 com B2 %s mantêm Body em %i e o tipo %s"; `AnswersRepository.test.ts`: "getLatest lê o B2 Iniciante da versão 1 como a faixa sem dias de treino" |
| BF-R13 7 dias da semana 1 | `DAYS_PER_WEEK` | `planner.test.ts`: "os 7 dias da semana 1 começam no Dia 1 e marcam os dias da quest", "o acordar não aparece marcado no Dia 1" |

Constantes provisórias, sem regra aprovada no `PRODUCT-SPEC.md`/`KNOWLEDGE-BASE.md` (BF-Q1):
`TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS` e `DAYS_RAMP_START_QUEST_WEEK`. Pôr `DAYS_RAMP_START_QUEST_WEEK` em 4
devolve o comportamento anterior da revisão. O código não carrega a marca "provisória": o comentário de cada
constante diz só a regra.

### Testes que mudaram de resultado de propósito

Os três que o plano previa, e só eles, em `progression.test.ts`:

| Teste | Antes | Depois | Por quê |
| --- | --- | --- | --- |
| "revisão com 100% na semana 3 da quest…" | 2×, `[0, 3]` | 3×, `[0, 3, 5]`, `rampSteps: 0`, meta 10; nome "…ganha um dia e não aprova passo da meta" | BF-R8: semana aprovada ganha dia desde a primeira revisão; a meta continua presa à semana 4 |
| "Sem álcool fica em 3× nas semanas 1 a 3 da quest" | 3×, `[0, 2, 4]` | 4×, `[0, 2, 4, 5]`; nome "Sem álcool ganha um dia na semana 3 da quest" | BF-R8 vale também para abstinência |
| Caso trabalhado W2 | 2× nas semanas 1 a 4; 3× na 5; recuo para 2× | semana 2 em 3× `[0, 3, 5]`, semana 3 em 4× `[0, 1, 3, 5]` (alvo), semana 4 com meta 10 em 4×, semana 5 com meta 12 em 4×, recuo com 1 de 4 para meta 10 em 3× `[0, 3, 5]` | BF-R8. Os dias saem da `addWeekDay` (empate entre os dias 1 e 2 vai para o 1) e da `removeWeekDay` (empate entre tirar 0 ou 1 tira o mais tarde, o 1) |

Um quarto teste mudou, fora de `progression.test.ts`: `answersUpgrade.test.ts` "a subida não mexe nas outras
respostas nem no objeto recebido" afirmava `B2: "beginner"` depois da subida. Agora a subida converte B2 de
propósito (BF-R12); o teste deixou de afirmar B2 no resultado e passou a afirmar que o objeto recebido continua com
`"beginner"`. O restante do teste não mudou.

Nos outros testes só trocaram ids de B2 pela posição, `fitnessLevel` virou `trainingDays`, `weekFrequency` ganhou o
4º argumento `0` e `PlannerInput` literal ganhou `healthSource`. Nenhum valor esperado mudou.

## Schema

Nenhuma migration. B2 continua em `answers.payload`; a conversão roda na leitura (`rowToStoredAnswers` →
`upgradeAnswers`) e não reescreve a linha (teste existente "a leitura não reescreve a linha gravada", com o
payload agora levando `B2: "beginner"`). Rascunho gravado em outra versão continua descartado pelo `getDraft`, como
antes.

Programa em andamento: a semana 1 gravada não muda. Na próxima revisão aprovada, quests de frequência variável
ganham um dia mesmo nas semanas 1 a 3 da quest.

## Códigos de erro

Nenhum novo. B2 com id antigo numa resposta da versão 2 cai em `INVALID_ANSWERS`/`unknown_option`, que já tem
texto. Chaves novas nos dois idiomas, conferidas por `parity.test.ts` (3 testes) e `engineKeys.test.ts` (16 testes,
que exigem texto para cada opção de cada pergunta).

## Desvios em relação ao plano

- Nenhuma decisão do plano precisou ser corrigida. O plano foi escrito com a `questionnaire-v2` em andamento; o
  `signals.ts` e o `upgrade.ts` em disco batiam com o que ele supunha (sinais de área em lista, B2 ainda escalar,
  passo `v1ToV2` único).
- `trainingDaysFromFitnessLevel` checa `TRAINING_DAYS[index] === undefined` em vez de `index === -1`, por causa do
  `noUncheckedIndexedAccess`. Mesmo efeito. O Biome sugere `indexOf` (nível info); com `answers.B2` como `unknown`,
  `indexOf` não passa no `tsc`, então ficou `findIndex`.
- O teste do perfil convertido (BF-R12) afirma números explícitos (Body 35 e Starter com `beginner`; Body 60 e
  Seeker com `active`) em vez de comparar com o código antigo, que não existe mais. O payload de teste põe Saúde em
  2º em A2 (−10) e Mental em A2 (tipo Seeker).
- `OnboardingRepository.test.ts` usa `healthSource: "simulated"`, que é o que o app grava com o mock, em vez de
  `null`. O resultado do teste não depende disso.
- Testes a mais, além dos que o plano lista: "Apple Health sem leitura usa B2", "os dias de treino não passam dos dias
  disponíveis", "o número simulado não muda a frequência de partida do treino de força" (prova o caminho degradado
  por `composePlan`), "semana 2 com 50% não ganha dia nem perde", "recuo não mostra dia novo nem meta nova", "B2
  desconhecido passa sem mudança e a validação recusa", e os textos de `review.raised.*` e `ifThen.daysA11y` em
  `reviewTexts.test.ts`.
- O teste "na semana 3 a próxima semana sai da versão mínima" agora fixa `newDay: "2026-12-05"`, não só "não nulo".

## Decisões em aberto / bloqueios

Sem bloqueio. Seguem abertas as perguntas do plano, com a opção adotada:

- BF-Q1: texto do `PRODUCT-SPEC.md` e KB-15 a aprovar; até lá as três constantes acima são provisórias.
- BF-Q5: `loadReviewInput` usa a fonte do provider atual porque o perfil não guarda a fonte. Depois da F9, um perfil
  gravado com leitura simulada seria tratado como medido nas quests novas da revisão. Ver BF-P4.
- BF-Q6: resposta gravada na versão 2 com o B2 antigo não é tratada; BF-P1 evita o caso.

## Validação

| Comando | Resultado |
| --- | --- |
| `pnpm test` antes de mexer | 60 arquivos, 1287 testes passando |
| `pnpm gates` no fim (`biome check .` + `tsc --noEmit` + `vitest run`) | Biome: 394 arquivos, 0 erros, 1 info (o `indexOf` acima); `tsc`: sem erros; Vitest: 60 arquivos, 1333 testes passando |
| `pnpm exec vitest run` nos arquivos tocados | `planner.test.ts` 156, `progression.test.ts` 123, `weeklyReview.test.ts` 61, `profile.test.ts` 78, `questionnaire.test.ts` 56, `answersUpgrade.test.ts` 16, `AnswersRepository.test.ts` 18, `reviewTexts.test.ts` 5, `engineKeys.test.ts` 16, `parity.test.ts` 3 |
| Bundle web (`expo start --web --port 8083`, `curl` do `entry.bundle` com `lazy=false`) | HTTP 200, 6,1 MB, com `WeekOneDays`, `ifThen.daysA11y` e `review.raised` no bundle. Servidor derrubado; porta 8083 livre no fim |

O caminho degradado (mock, sem Apple Health) está provado no motor: com `healthSource: "simulated"` e 3 treinos
simulados, o treino de força fica em 2× com B2 "1 dia", e o plano é igual ao de quem não tem leitura. Que o app
de fato grava `source: "simulated"` na sessão é leitura do código (`readHealth` devolve `provider.source`), não
medição; fica para o `/test` (BF-T4).

## A verificar no `/test`

Nada abaixo foi medido nesta etapa.

- BF-T1: B2 com o título novo e as 4 opções, escolha única.
- BF-T2: com B2 "4 dias ou mais", Academia e B1 "Ganhar força", o `if-then` mostra "Treino de força" em 4× e 4 dias
  marcados; a fileira começa no dia de hoje; 7 células cabem em 375 pt.
- BF-T3 e BF-T4: B2 "Nenhum" e B2 "1 dia" com o cenário `typical` deixam o treino de força na frequência da dose
  (2× no nível 2), não 3×.
- BF-T5: com S5 "Caótico", a fileira aparece junto da nota "Em qualquer dia da semana".
- BF-T6 a BF-T8: na revisão, "Um dia a mais: <dia>", "Meta nova" ou os dois, na cor de "Avança"; nada quando
  mantém ou recua; a linha some quando a quest é pausada, trocada ou removida. Repro: backup com início 8 (ou 29)
  dias antes de hoje, como no plano §8.
- BF-T9: backup da versão 1 com `B2: "beginner"` abre a Hoje e fecha a revisão sem erro.
- BF-T10: em en, iniciais e `aria-label` da fileira em inglês ("Strength training, 4 times a week: Monday, …").
- Não medido: a leitura da fileira no VoiceOver como um item só e com texto grande (🔒, só no iPhone).

## Pendências manuais novas

As do plano §10.10, para o `/review` copiar ao `docs/PENDING.md`:

- BF-P1: não refazer o questionário entre a entrega da `questionnaire-v2` e a desta feature. Como as duas estão na
  mesma branch e vão juntas, o risco só existe se uma for publicada sem a outra.
- BF-P2: opcional, refazer o questionário para o programa em curso partir dos dias de treino respondidos em B2.
- BF-P3: conferir no iPhone a fileira com texto grande e no VoiceOver (🔒).
- BF-P4: na F9, conferir que o treino parte dos treinos medidos e decidir o que fazer com perfis gravados com
  leitura simulada (BF-Q5).
