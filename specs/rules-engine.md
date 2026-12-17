---
id: rules-engine
title: Motor de regras
status: in-progress
roadmap: F1
value: alto
effort: G
area: [engine, data, i18n]
expo_go: sim
depends_on: [foundation]
contends_on: [src/data/migrations/index.ts]
feature: rules-engine-progression-xp
updated: 2026-11-18
---

# Motor de regras

## Situação

Sem o motor, o app é uma lista de tarefas. É ele que transforma respostas em perfil, perfil em plano, e
histórico em progressão. Como tudo depende dele, ele vem primeiro e vem testado.

## Origem

- `PRODUCT-SPEC.md` § Questionário (definição das perguntas e condições de exibição).
- `PRODUCT-SPEC.md` § Perfil: pilares, foco e tipo (cálculo, empate, 8 tipos de reset).
- `PRODUCT-SPEC.md` § Catálogo de quests (32 quests, filtros, campos extras).
- `PRODUCT-SPEC.md` § Montagem do plano (8 passos, pontuação, nível de dose, distribuição).
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação; § Recursos extras do motor; § XP, atributos e níveis.
- `KNOWLEDGE-BASE.md` KB-1 a KB-14.

## Andamento do épico

A spec virou épico com três subtarefas, sequenciais: o planner usa o perfil e o catálogo, e a progressão
usa o planner. Os slugs vêm da §11 do plano da subtarefa 1
(`docs/features/rules-engine-profile-catalog/analyze/plan.md`).

| # | Subtarefa | Slug | Situação (medida em 2026-11-11) |
|---|-----------|------|---------------------------------|
| 1 | Perfil e catálogo | `rules-engine-profile-catalog` | entregue: PR #1, `origin/main` em `9dc814c` |
| 2 | Planner da semana 1 | `rules-engine-planner` | entregue: PR #2, `origin/main` em `9795a2a`; migration `0003` (`programs`, `quests_state`, `plan_weeks`) |
| 3 | Progressão e XP | `rules-engine-progression-xp` | entregue: PR #2, `origin/main` em `9795a2a`; migration `0004` (`completions`, `weekly_reviews`, `checkins`, `xp_ledger`) |

A spec só fecha (`done`) com as três em `main`. As três estão lá desde a PR #2. O que segura a spec em
`in-progress` é o item das fixtures `life-reset-run-1/2`, que depende de você transcrever as gravações
(`docs/PENDING.md`). Nenhuma feature trabalha nele agora.

## O que já existe no repo

Entregue pela subtarefa 1 (em `origin/main` desde `9dc814c`):

- Tipos do domínio (`src/engine/types.ts`: `PILLARS` na linha 31, `HealthBaselineInput` na 120, `Profile`
  na 126, `Quest` na 204) e constantes nomeadas (`src/engine/constants.ts:13` em diante).
- Questionário como dado: `QUESTIONS` em `src/engine/questionnaire/questions.ts:80`, visibilidade e poda em
  `src/engine/questionnaire/visibility.ts:4`, `:20` e `:24`, validação em
  `src/engine/questionnaire/validate.ts:45`, sinais em `src/engine/questionnaire/signals.ts:26` e
  `scaleLevel` na linha 10 do mesmo arquivo.
- Perfil: `buildProfile` em `src/engine/profile/index.ts:18`, que chama `computePillars`
  (`src/engine/profile/pillars.ts:62`), `pickFocus` (`src/engine/profile/focus.ts:8`),
  `classifyResetType` (`src/engine/profile/resetType.ts:7`) e `computeDay1Attributes`
  (`src/engine/profile/attributes.ts:10`).
- Catálogo: 32 quests em `QUEST_CATALOG` (`src/engine/catalog/quests.ts:6`), filtros em
  `src/engine/catalog/filters.ts:10` e `:18`, substitutos em `src/engine/catalog/substitutes.ts:4`.
- Dados: migration `0002` com `answers` e `profiles` (`src/data/migrations/0002_answers_profiles.ts:8` e
  `:14`), registrada em `src/data/migrations/index.ts:5`; `AnswersRepository`
  (`src/data/repositories/AnswersRepository.ts:14`) e `ProfileRepository`
  (`src/data/repositories/ProfileRepository.ts:23`), com mappers em `src/data/mappers/`.
- i18n: árvores `onboarding`, `pillars`, `attributes`, `resetTypes`, `quests`, `substitutes` e
  `errors.INVALID_ANSWERS` (`src/i18n/pt-BR.ts:38`, `:313`, `:322`, `:329`, `:339`, `:392`, `:403`).
- Testes: 45 em `src/engine/__tests__/questionnaire.test.ts`, 75 em `profile.test.ts`, 27 em
  `catalog.test.ts`, 4 em `src/data/__tests__/AnswersRepository.test.ts` e 8 em `ProfileRepository.test.ts`.

Herdado da F0 e ainda válido: runner de migrations em `src/data/db.ts:11`; `HealthBaseline` em
`src/health/types.ts:4` e `getBaseline(days, until)` em `src/health/types.ts:38`. O motor não importa
`src/health`; o `HealthBaselineInput` do motor tem `avgSleepHours`, que o `HealthBaseline` ainda não tem
(Q11 do plano da subtarefa 1 deixa isso para a F2).

As subtarefas 2 e 3 entraram em `main` na PR #2 (`9795a2a`). A lista acima é o retrato da subtarefa 1 e
algumas linhas mudaram desde então; a evidência atual está na nota da auditoria, logo abaixo do corte.
O `HealthBaseline` já tem `avgSleepHours` (`src/health/types.ts:10`), o que fecha a nota da Q11.

**Lacuna:** só as fixtures `life-reset-run-1/2`.

## Proposta — corte mínimo

- [x] Tipos do domínio e constantes nomeadas, cada uma com origem. *(subtarefa 1)*
- [x] Questionário como dado: perguntas, opções, condições de exibição e sinais gerados. *(subtarefa 1)*
- [x] Perfil: 7 pilares (60 ± regras, limitado a 10–90), foco com desempate, tipo de reset, atributos do
      Dia 1. *(subtarefa 1)*
- [x] Catálogo das 32 quests com filtros, `anchorDefault`, `minimalVersion` e `substitute`. *(subtarefa 1)*
- [x] Planner da semana 1 (8 passos), com nível de dose e limite de minutos. *(subtarefa 2)*
- [x] Progressão: rampa, revisão por faixa de conclusão, versão mínima nas semanas 1–3, graduação por
      automaticidade, resgate após 2 faltas, limite de sono. *(subtarefa 3)*
- [x] XP, níveis (`40·n²`), bônus, streaks (falta isolada não zera) e projeção do Dia 66. *(subtarefa 3)*
- [ ] Fixtures `life-reset-run-1/2` passando no que o PRODUCT-SPEC manteve do original. *(subtarefa 2;
      depende da transcrição das gravações, em `docs/PENDING.md`)*
- [x] Persistência mínima: migrations e repositórios de `answers`, `profiles`, `program`, `plan_weeks`,
      `quests_state`, `completions`, `weekly_reviews`, `checkins`, `xp_ledger`. *(subtarefas 1 a 3)*
- [x] Textos do catálogo e das perguntas em pt-BR e en. *(subtarefa 1)*

Nota da auditoria de 2026-11-09: a tabela é `profiles`, no plural (decisão D11 do plano da subtarefa 1,
porque refazer o questionário gera mais de um perfil). A spec dizia `profile`.

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`): nove dos dez itens estão no código. Evidência:
planner em `src/engine/planner/compose.ts:24` (`composePlan`), chamado em
`src/features/onboarding/useConfirmOnboarding.ts:42`, com a dose em `src/engine/planner/dose.ts:23`; rampa em
`src/engine/progression/ramp.ts:43`; revisão por faixa em `src/engine/progression/review.ts:111`; versão mínima
em `src/engine/progression/day.ts:82`; graduação em `review.ts:239`; limite de sono em `review.ts:255`; resgate
em `rescueStartsOn` (`src/engine/progression/rescue.ts:55`), usada pela Hoje (`src/engine/progression/board.ts:94`) e pelos
lembretes (`src/engine/reminders/schedule.ts:82`); nível em `src/engine/xp/level.ts:5`; bônus em `src/engine/xp/xp.ts:51`
e `:73`; streak em `src/engine/xp/streaks.ts:57`; projeção do Dia 66 em `src/engine/xp/attributes.ts`, usada em
`src/engine/insight/attributes.ts:27`; as nove tabelas nas migrations `0002` a `0004`, registradas em
`src/data/migrations/index.ts`. Testes em `src/engine/__tests__/planner.test.ts`, `progression.test.ts` e
`xp.test.ts`.

Falta o item das fixtures: `src/engine/__tests__/fixtures/` só tem `builders.ts`. No lugar delas há casos
montados à mão (`planner.test.ts:981` e `progression.test.ts:1204`).

Deriva, toda ela registrada nos planos das subtarefas: a tabela do programa é `programs`, no plural; entraram
`skips` (migration `0006`, F3) e `answers.is_draft` (migration `0005`, F2); `rescueQuests`
(`src/engine/progression/rescue.ts:31`, em `main`) só é chamada por teste e já saiu na branch `fix/cycle-end-polish`
(nota de 2026-11-14 abaixo). A regra que o app usa é `rescueStartsOn`, no
mesmo arquivo: a PR #3 tirou o arquivo `src/engine/reminders/rescue.ts` e passou a regra para lá
(conferido em 2026-11-11, `f1582d0`). As linhas desta nota foram reconferidas em 2026-11-12 sobre `3f0689d`:
a PR #4 tirou `composePlan` de `planner/index.ts` para `planner/compose.ts`. Em 2026-11-13, depois da PR #5 (`0d05e1a`), as
chamadas de `rescueStartsOn` estão em `board.ts:99` e `schedule.ts:89`, e não mais nas linhas citadas acima; as
outras linhas desta nota não mudaram.

Nota da auditoria de 2026-11-14 (`origin/main` em `839285a`, PR #6): nove dos dez itens continuam no código, nas
mesmas linhas. `src/engine/__tests__/fixtures/` ainda só tem `builders.ts`. A `rescueQuests` continua sem chamada
fora dos testes; a PR #6 acrescentou um uso em `src/engine/__tests__/nextCycle.test.ts:12` e `:423`, além dos de
`progression.test.ts:23`, `:1112` e `:1273`, e o export em `src/engine/progression/index.ts:60`. Tirá-la é limpeza sem
efeito no aparelho, registrada no `specs/BACKLOG.md`; não muda o corte desta spec.

Atualização de 2026-11-14 sobre a branch `fix/cycle-end-polish` (`47e8591`, sete commits sobre `839285a`, sem PR e
sem merge): a tarefa `cycle-end-polish` tirou `rescueQuests` e `RescueInput` do motor (commit `0624505`). Na branch,
`src/engine/progression/rescue.ts:29` só tem `rescueStartsOn`, o export de `src/engine/progression/index.ts:60` virou
`questOccurrences, rescueStartsOn`, e `grep -rn "rescueQuests" src app` não acha nada. As chamadas do app continuam em
`board.ts:99` e `schedule.ts:89`. Em `main` a função ainda existe até o merge da branch. As fixtures seguem faltando, e
o corte desta spec não muda.

Nota da auditoria de 2026-11-16 (`origin/main` em `04d9666`, PR #8): a branch `fix/cycle-end-polish` entrou em
`main` na PR #7 (`d61bf33`). `grep -rn "rescueQuests" src app` não acha nada; `src/engine/progression/rescue.ts:29` só
tem `rescueStartsOn`, exportada em `src/engine/progression/index.ts:60` e chamada em `board.ts:99` e `schedule.ts:89`.
A deriva da `rescueQuests` está fechada. A PR #7 deslocou o caso montado à mão da progressão: o caso W2 começa em
`progression.test.ts:1197`, e não mais na 1204; o de `planner.test.ts:981` continua no lugar. As outras linhas da
nota de 2026-11-11 não mudaram. `src/engine/__tests__/fixtures/` ainda só tem `builders.ts`, e o corte desta spec
continua com um item aberto.

Nota da auditoria de 2026-11-17 (`origin/main` em `fac903a`, PR #9): a PR #9 mudou 38 arquivos de `src/engine` fora dos testes e deslocou as linhas da nota de 2026-11-16. Hoje `rescueStartsOn` está em `src/engine/progression/rescue.ts:29`, exportada em `src/engine/progression/index.ts:72` e chamada em `board.ts:101` e `src/engine/reminders/schedule.ts:89`; os casos montados à mão começam em `planner.test.ts:1045` (W1) e `progression.test.ts:1318` (W2). As migrations vão até a `0010_quest_sessions`. `src/engine/__tests__/fixtures/` continua só com `builders.ts`, e o item das fixtures segue aberto, sem feature ativa.

Nota da auditoria de 2026-11-18 (`origin/main` em `0ac7195`, PR #10): a PR #10 mexeu em `src/engine` e deslocou de novo as linhas da nota anterior. Hoje `rescueStartsOn` continua em `src/engine/progression/rescue.ts:29`, exportada em `src/engine/progression/index.ts:75` e chamada em `board.ts:103` e `src/engine/reminders/schedule.ts:89`; os casos montados à mão começam em `planner.test.ts:1130` (W1) e `progression.test.ts:1375` (W2). Nenhuma migration nova: a última segue a `0010_quest_sessions`. `src/engine/__tests__/fixtures/` continua só com `builders.ts`, e o item das fixtures segue aberto, sem feature ativa.

Nota da segunda auditoria de 2026-11-18 (`origin/main` em `f8afa7c`, PR #11): a PR #11 acrescentou um export em `src/engine/progression/index.ts`, e o de `rescueStartsOn` passou para a linha 76. As outras linhas da nota anterior continuam certas: `rescue.ts:29`, `board.ts:103`, `schedule.ts:89`, `planner.test.ts:1130` (W1) e `progression.test.ts:1375` (W2). Nenhuma migration nova. `src/engine/__tests__/fixtures/` continua só com `builders.ts`, e o item das fixtures segue aberto, sem feature ativa.

### Fora do corte

- Telas (F2 em diante). Lembretes (F6). Leitura real do Health (F9).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | tudo |
| `data` | migrations e repositórios das tabelas do motor |
| `i18n` | `onboarding.*`, `quests.*`, `pillars.*`, `attributes.*`, `errors.*` |

## Riscos e trade-offs

- Volume grande para uma feature só; por isso virou épico.
- Números que o PRODUCT-SPEC não fixa aparecem na implementação: viram perguntas, não chute. A subtarefa 1
  deixou Q1 a Q12 abertas (plano e revisão em `docs/features/rules-engine-profile-catalog/`).
- As fixtures `life-reset-run-1/2` dependem de você transcrever as gravações. Sem isso, a subtarefa 2 sai
  sem elas e o primeiro "sinal de pronto" abaixo continua aberto.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: as
  migrations das tabelas do motor entram no registro `MIGRATIONS`. As subtarefas são sequenciais, então a
  disputa por esse arquivo fica dentro do épico.

## Sinais de pronto

- Dado o perfil da gravação 1, o plano da semana 1 sai com as mesmas quests-base e a rampa de sono do
  original.
- Cada regra numerada do PRODUCT-SPEC e da KB tem teste com o nome da regra.
- `pnpm test` roda o motor inteiro em segundos (medido em 2026-11-11: 981 testes em 40 arquivos, 4,1 s, a
  suíte inteira e não só o motor).

## Perguntas em aberto

- Tratar como épico com 3 subtarefas? Adotado pelo `/cycle` em 2026-11-09, conforme a recomendação.
