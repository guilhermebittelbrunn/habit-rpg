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
feature: rules-engine-profile-catalog
updated: 2026-11-09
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

| # | Subtarefa | Slug | Situação (medida em 2026-11-09) |
|---|-----------|------|---------------------------------|
| 1 | Perfil e catálogo | `rules-engine-profile-catalog` | entregue: PR #1, `origin/main` em `9dc814c` |
| 2 | Planner da semana 1 | `rules-engine-planner` | não começou; migration 3 (`program`, `plan_weeks`, `quests_state`) |
| 3 | Progressão e XP | `rules-engine-progression-xp` | não começou; migration 4 (`completions`, `weekly_reviews`, `checkins`, `xp_ledger`) |

A spec só fecha (`done`) com as três em `main`.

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

**Lacuna:** planner, progressão, XP e as tabelas das subtarefas 2 e 3. Nenhum símbolo de planner, dose,
rampa, XP ou streak existe em `src/`.

## Proposta — corte mínimo

- [x] Tipos do domínio e constantes nomeadas, cada uma com origem. *(subtarefa 1)*
- [x] Questionário como dado: perguntas, opções, condições de exibição e sinais gerados. *(subtarefa 1)*
- [x] Perfil: 7 pilares (60 ± regras, limitado a 10–90), foco com desempate, tipo de reset, atributos do
      Dia 1. *(subtarefa 1)*
- [x] Catálogo das 32 quests com filtros, `anchorDefault`, `minimalVersion` e `substitute`. *(subtarefa 1)*
- [ ] Planner da semana 1 (8 passos), com nível de dose e limite de minutos. *(subtarefa 2)*
- [ ] Progressão: rampa, revisão por faixa de conclusão, versão mínima nas semanas 1–3, graduação por
      automaticidade, resgate após 2 faltas, limite de sono. *(subtarefa 3)*
- [ ] XP, níveis (`40·n²`), bônus, streaks (falta isolada não zera) e projeção do Dia 66. *(subtarefa 3)*
- [ ] Fixtures `life-reset-run-1/2` passando no que o PRODUCT-SPEC manteve do original. *(subtarefa 2;
      depende da transcrição das gravações, em `docs/PENDING.md`)*
- [ ] Persistência mínima: migrations e repositórios de `answers`, `profiles`, `program`, `plan_weeks`,
      `quests_state`, `completions`, `weekly_reviews`, `checkins`, `xp_ledger`. *(parcial: `answers` e
      `profiles` entregues; o resto nas subtarefas 2 e 3)*
- [x] Textos do catálogo e das perguntas em pt-BR e en. *(subtarefa 1)*

Nota da auditoria de 2026-11-09: a tabela é `profiles`, no plural (decisão D11 do plano da subtarefa 1,
porque refazer o questionário gera mais de um perfil). A spec dizia `profile`.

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
- `pnpm test` roda o motor inteiro em segundos (hoje: 200 testes em menos de 1 s, só com a subtarefa 1).

## Perguntas em aberto

- Tratar como épico com 3 subtarefas? Adotado pelo `/cycle` em 2026-11-09, conforme a recomendação.
