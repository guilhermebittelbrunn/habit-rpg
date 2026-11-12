# Handoff do develop: questionnaire-v2

Plano: [`analyze/plan.md`](../analyze/plan.md). As três fatias entraram nesta rodada. Nada foi commitado e o
índice continua só com os 9 renames da auditoria do backlog (`git diff --cached --stat` conferido no fim).

A `onboarding-language-toggle`, já no working tree, ficou como estava: o seletor na linha do contador de
`app/(onboarding)/questions.tsx`, as chaves `questionnaire.language.*` e o `AGENTS.md`. Esta feature mexe na mesma
tela só na dica abaixo do título.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
| --- | --- | --- |
| engine | `src/engine/questionnaire/options.ts` | `RESTRICTIONS` com `limited_mobility`, `pregnancy_postpartum`, `other_limitation`; `NO_COPING = "nothing"` |
| engine | `src/engine/questionnaire/questions.ts` | `QUESTIONNAIRE_VERSION = 2`; B1, C1, F1 e H1 múltiplas de 1 a 2 em ordem (`areaFocus`); C2 múltipla com `NO_COPING` exclusiva; D1 múltipla em ordem, sem limite; `exclusiveOption` aceita `NO_COPING` |
| engine | `src/engine/questionnaire/upgrade.ts` (novo) | `AnswersUpgrade`, `ANSWERS_UPGRADES` com o passo 1 (`v1ToV2`), `upgradeAnswers` |
| engine | `src/engine/questionnaire/signals.ts` | `healthGoals`, `mindIssues`, `coping`, `workFocuses`, `purposeFocuses` em lista; vícios = a lista de D1 |
| engine | `src/engine/questionnaire/selection.ts`, `index.ts` | docstring de `toggleOption`; `export * from "./upgrade"` |
| engine | `src/engine/types.ts`, `errors.ts` | `Answers` e `QuestionnaireSignals` em lista; motivo `unknown_version` |
| engine | `src/engine/constants.ts` | `MAX_AREA_FOCUS_ANSWERS`, `PREFERRED_QUESTS_BY_HEALTH_GOAL`, `_MIND_ISSUE`, `_WORK_FOCUS`, `_PURPOSE_FOCUS` |
| engine | `src/engine/profile/pillars.ts` | penalidade de C2 com `.some` |
| engine | `src/engine/catalog/quests.ts` | `GENERAL_LIMITATIONS` no `excludeIf` de `push_ups`, `sit_ups` e `walk_run` |
| engine | `src/engine/planner/preferred.ts` (novo), `select.ts`, `index.ts` | `preferredQuests`; `pickBest` põe a preferida antes da pontuação |
| engine | `src/engine/__tests__/answersUpgrade.test.ts` (novo) e `questionnaire`, `questionnaireFlow`, `profile`, `catalog`, `planner`, `planEdit`, `fixtures/builders` | regras novas e respostas em lista |
| data | `src/data/mappers/answersMapper.ts` | `rowToStoredAnswers` passa o payload por `upgradeAnswers(payload, row.questionnaire_version)` |
| data | `src/data/__tests__/AnswersRepository`, `BackupRepository`, `OnboardingRepository`, `ProfileRepository`, `ProgramRepository` | leitura da versão 1; fixtures em lista |
| health, ui | nenhum | o plano não pede |
| app | `src/features/onboarding/questionOptions.ts` | `questionHint` |
| app | `src/features/onboarding/__tests__/questionHint.test.ts` (novo) | dica de cada tipo de pergunta, nos 2 idiomas |
| app | `app/(onboarding)/questions.tsx` | a dica vem de `questionHint`; sai o `if` por id da A2 |
| i18n | `src/i18n/pt-BR.ts`, `en.ts` | opções em frase (tabela do plano §10.7), títulos de B1 e D1, 3 opções novas de B4, `questionnaire.hints.ordered` e `.orderedUpTo`; sai `onboarding.A2.hint` |
| docs | `docs/SCREENS.md` | linha `Question`: spec `questionnaire-v2` sem "(proposta)" e o conteúdo novo |

## Regras do motor implementadas

| Regra | Constante | Teste |
| --- | --- | --- |
| QV-R1 opções em frase, mesmo id | nenhuma | `engineKeys.test.ts` "toda pergunta tem título e toda opção tem texto"; os testes do planner sem resposta de área continuam passando |
| QV-R2 D1 em ordem, sem limite | `maxSelections` ausente | `questionnaire.test.ts` "com Disciplina em A2, os vícios são os de D1 na ordem marcada", "D1 aceita todos os maus hábitos, sem limite"; `questionnaireFlow.test.ts` "D1 guarda os maus hábitos na ordem dos toques" |
| QV-R3 −5 por vício até −15, D1 igual a V1 | `DRIVE_PENALTY_PER_VICE`, `DRIVE_VICE_PENALTY_FLOOR` | `profile.test.ts` "três vícios em D1 tiram 15 do Drive, como em V1" (cobre 4 vícios também) |
| QV-R4 2 primeiras abstinências de D1 no passo 5 | `VICE_QUEST_LIMIT` | `planner.test.ts` "com Disciplina, pornografia e álcool em D1 põem sem pornografia e sem álcool no plano", "com Disciplina, redes sociais e álcool em D1 põem só sem álcool no passo dos vícios" |
| QV-R5 C2 múltipla, "Nada" exclusiva | `NO_COPING` | `questionnaire.test.ts` "Nada em C2 não se combina com outra opção", "C2 aceita várias formas de lidar"; `questionnaireFlow.test.ts` "tocar em Nada em C2 limpa as outras" |
| QV-R6 celular ou substâncias: −10 em Mind, uma vez | `MIND_PENALTY_FOR_COPING`, `PENALIZED_COPING` | `profile.test.ts` "celular e substâncias juntos em C2 tiram 10 de Mind uma vez só", "Nada em C2 não mexe em Mind" |
| QV-R7 limitações gerais tiram corrida, flexões e abdominais (provisória) | `GENERAL_LIMITATIONS` | `catalog.test.ts` "a limitação geral %s tira corrida, flexões e abdominais" (3 casos), "limitação geral não tira força nem bike com o equipamento" |
| QV-R8 B1, C1, F1, H1 de 1 a 2 (provisória) | `MAX_AREA_FOCUS_ANSWERS` | `questionnaire.test.ts` "B1, C1, F1 e H1 recusam a terceira resposta"; `questionnaireFlow.test.ts` "o terceiro toque em B1 é ignorado", "desmarcar uma resposta de B1 libera o próximo toque" |
| QV-R9 preferida vence nos passos 3 e 4 (provisória) | `PREFERRED_QUESTS_BY_*` | `planner.test.ts` "a quest preferida por F1 vence a de maior pontuação no foco", "a preferida pela resposta da área vence no passo 4", "sem resposta de área, os passos 3 e 4 seguem a pontuação", "com o foco em Body, a preferida de B1 entra no passo 3", "a preferida guarda a própria pontuação para o corte" |
| QV-R10 ordem das respostas; preferida repetida conta uma vez | as mesmas | `planner.test.ts` "a preferida da primeira resposta entra antes da segunda", "duas respostas com a mesma quest preferida rendem uma preferida só" |
| QV-R11 primeira candidata elegível | as mesmas | `planner.test.ts` "Ganhar força sem academia prefere flexões", "Ganhar força com ombro e sem academia volta à pontuação" |
| QV-R12 preferida no pilar da área | as mesmas | `catalog.test.ts` "toda quest preferida de %s é do pilar %s" (4 casos) |
| QV-R13 versão 1 lida como 2 | `QUESTIONNAIRE_VERSION`, `ANSWERS_UPGRADES` | `answersUpgrade.test.ts`, 8 testes, entre eles "respostas da versão 1 viram listas de um item", "respostas da versão 1 convertidas passam na validação da versão 2", "a revisão semanal de um programa da versão 1 rederiva os sinais e fecha a semana", "versão sem passo de subida lança INVALID_ANSWERS" |

O caso trabalhado W1 do `planner.test.ts` usa `answersBuilder`, que tem F1 `["concentration"]`. Com a fatia 3 o
`focus_block` entra no passo 3 como preferida, mas o corte do passo 6 tira ele pelo orçamento de 30 minutos, como
antes (QV-Q8). O teste passou sem mudança: o plano final continua água, redes e leitura.

### Ponto de extensão para a `engine-baseline-frequency`

Em `src/engine/questionnaire/upgrade.ts`, o passo 1 é a função `v1ToV2`, que hoje só chama
`wrapSingleAnswers(answers, BECAME_MULTIPLE_IN_V2)`. A conversão de B2 entra compondo dentro dela (por exemplo,
`mapFitnessLevel(wrapSingleAnswers(...))`), sem criar o passo 2. O teste "existe um passo de subida para cada versão
anterior à atual" falha se a versão subir sem passo novo. B2 não foi tocado: pergunta, opções e textos são os de antes.

## Schema

Nenhuma migration. O JSON de `answers.payload` muda de forma (listas em B1, C1, C2, D1, F1 e H1) e a coluna
`questionnaire_version` passa a receber 2 nas gravações novas. As linhas da versão 1 ficam como estão e são
convertidas na leitura. Medido em `AnswersRepository.test.ts`: "a leitura não reescreve a linha gravada",
"getLatest lê a linha da versão 1 com as respostas em lista", "a linha da versão 1 lida passa por deriveSignals" e
"getDraft descarta o rascunho da versão 1". O backup da versão 1 importa e volta em lista
(`BackupRepository.test.ts`, "backup da versão 1 do questionário importa e devolve as respostas em lista"). O
validador do backup já aceita `questionnaire_version` de 1 a `QUESTIONNAIRE_VERSION`, então não precisou mudar.

## Códigos de erro

Nenhum código novo. `INVALID_ANSWERS` ganhou o motivo `unknown_version`, que não aparece na tela;
`errors.INVALID_ANSWERS` já existe em pt-BR e en.

## i18n

Chaves novas nos dois idiomas: `questionnaire.hints.ordered`, `questionnaire.hints.orderedUpTo`,
`onboarding.B4.options.limited_mobility`, `.pregnancy_postpartum`, `.other_limitation`. Removida dos dois:
`onboarding.A2.hint`. Textos das opções e dos títulos de B1 e D1 conforme a tabela do plano §10.7; A2, B2, B5 e S11
ficaram iguais. Paridade: `parity.test.ts` 3 passed, `engineKeys.test.ts` 16 passed, `pnpm typecheck` limpo (o
`en.ts` é tipado pelo `pt-BR.ts`).

## Desvios em relação ao plano

- `upgradeAnswers` recebe `Answers | Readonly<Record<string, unknown>>`. Com só o `Record`, um `Answers` (interface
  sem índice) não passava no `typecheck`, e o teste "respostas da versão atual passam sem mudança" precisa dele.
- `upgradeAnswers` também lança `unknown_version` para versão maior que a atual ou não inteira. No código do plano,
  uma versão maior que a atual saía do laço sem erro e voltava como se fosse atual.
- `GENERAL_LIMITATIONS` é exportada de `catalog/quests.ts` para o teste usar a mesma lista.
- Testes a mais que o plano não listava: "desmarcar uma resposta de B1 libera o próximo toque", "B1, C1, F1, H1 e D1
  mostram a ordem; C2 não", "a preferida guarda a própria pontuação para o corte", "com o foco em Body, a preferida
  de B1 entra no passo 3", "a revisão semanal de um programa da versão 1 rederiva os sinais e fecha a semana".

Nenhuma decisão do plano precisou ser corrigida.

## Decisões em aberto

As do plano continuam abertas, com a opção adotada já implementada: QV-Q1 (texto do `PRODUCT-SPEC.md`), QV-Q2
(tabela de preferidas), QV-Q3 (quais opções viram frase), QV-Q7 (selo de ordem em V1). Constantes provisórias até a
aprovação do QV-Q1: `MAX_AREA_FOCUS_ANSWERS`, `PREFERRED_QUESTS_BY_HEALTH_GOAL`, `PREFERRED_QUESTS_BY_MIND_ISSUE`,
`PREFERRED_QUESTS_BY_WORK_FOCUS`, `PREFERRED_QUESTS_BY_PURPOSE_FOCUS` e `GENERAL_LIMITATIONS`.

## Validação

Rodado em 2026-11-11, no fim da rodada:

- `pnpm gates`: Biome "Checked 392 files … No fixes applied", `tsc --noEmit` sem erro, Vitest 60 arquivos e 1287
  testes passando.
- Por arquivo (`pnpm exec vitest run <arquivo>`): `answersUpgrade` 8, `questionnaire` 51, `questionnaireFlow` 37,
  `profile` 78, `catalog` 35, `planner` 136, `AnswersRepository` 17, `BackupRepository` 23, `questionHint` 5,
  `parity` 3, `engineKeys` 16, todos passando.

Não rodei smoke no `pnpm web`. Nada do que segue foi visto em execução.

## A verificar no `/test`

- QV-T1: as frases cabem no 375 × 667 sem cortar nem sobrepor o selo de ordem. Repro: questionário do zero com
  Saúde, Mental e Disciplina em A2, olhar A1, B1, B3, C1, C2, D2 e S1 a S10.
- QV-T2: a dica "Até 2, a mais importante primeiro" em B1, os selos 1 e 2, o terceiro toque sem efeito. A dica da A2
  passa a "Até 3, a mais importante primeiro".
- QV-T3: "Não faço nada em especial" limpa as outras opções de C2 na tela.
- QV-T4: D1 com pornografia e álcool põe "Sem pornografia" e "Sem álcool" no plano se–então (S8 máximo, S9 60 min
  ou mais, S6 já disciplinado).
- QV-T5: B4 "Mobilidade limitada" tira caminhada ou corrida, flexões e abdominais do plano e das alternativas.
- QV-T6: só Carreira em A2 e F1 "Quero ler mais" põe "Ler" no plano.
- QV-T7: importar um backup com `questionnaire_version: 1` e payload escalar, com o programa começado 8 dias antes;
  a Hoje abre e a revisão da semana 1 grava sem erro. O motor e o repositório já cobrem isso; falta a tela.
- QV-T8: rascunho da versão 1 no banco; o app abre sem erro e recomeça o questionário.
- QV-T9: trocar o idioma em B1 com duas respostas mantém as duas marcadas na mesma ordem.
- QV-T10: `aria-label` das opções marcadas de D1 é "<frase>, prioridade 1".

## Pendências manuais novas

As do plano, sem acréscimo: QV-P1 (terminar o questionário pela metade antes de abrir a versão nova), QV-P2 (não
refazer o questionário entre esta entrega e a da `engine-baseline-frequency`), QV-P3 (frase de duas linhas com o
texto grande do iOS, 🔒) e QV-P4 (refazer o questionário, opcional, para usar as respostas múltiplas). O `/review`
copia para o `docs/PENDING.md`.
