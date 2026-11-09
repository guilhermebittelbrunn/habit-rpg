---
id: rules-engine
title: Motor de regras
status: approved
roadmap: F1
value: alto
effort: G
area: [engine, data, i18n]
expo_go: sim
depends_on: [foundation]
contends_on: [src/data/migrations/index.ts]
feature: -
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

## O que já existe no repo

- F0 (em `main` desde 2026-11-09): runner de migrations em `src/data/db.ts:11` e registro `MIGRATIONS` em
  `src/data/migrations/index.ts:4`, hoje só com a `0001` (tabela `settings`). O repositório de referência é
  `src/data/repositories/SettingsRepository.ts:7`; os testes de repositório usam o adapter em memória de
  `src/data/__tests__/memoryAdapter.ts:4`.
- F0: `HealthBaseline` em `src/health/types.ts:4` e `getBaseline(days, until)` em `src/health/types.ts:38`.
  O motor não importa `src/health`, então o tipo de entrada do baseline no motor continua com esta spec.
- F0: dicionários tipados em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`; os códigos de erro saem de
  `errors.*` (`src/i18n/errors.ts:3`).
- **Lacuna:** todo o `src/engine` (a pasta não existe).

## Proposta — corte mínimo

- [ ] Tipos do domínio e constantes nomeadas, cada uma com origem.
- [ ] Questionário como dado: perguntas, opções, condições de exibição e sinais gerados.
- [ ] Perfil: 7 pilares (60 ± regras, limitado a 10–90), foco com desempate, tipo de reset, atributos do
      Dia 1.
- [ ] Catálogo das 32 quests com filtros, `anchorDefault`, `minimalVersion` e `substitute`.
- [ ] Planner da semana 1 (8 passos), com nível de dose e limite de minutos.
- [ ] Progressão: rampa, revisão por faixa de conclusão, versão mínima nas semanas 1–3, graduação por
      automaticidade, resgate após 2 faltas, limite de sono.
- [ ] XP, níveis (`40·n²`), bônus, streaks (falta isolada não zera) e projeção do Dia 66.
- [ ] Fixtures `life-reset-run-1/2` passando no que o PRODUCT-SPEC manteve do original.
- [ ] Persistência mínima: migrations e repositórios de `answers`, `profile`, `program`, `plan_weeks`,
      `quests_state`, `completions`, `weekly_reviews`, `checkins`, `xp_ledger`.
- [ ] Textos do catálogo e das perguntas em pt-BR e en.

### Fora do corte

- Telas (F2 em diante). Lembretes (F6). Leitura real do Health (F9).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | tudo |
| `data` | migrations e repositórios das tabelas do motor |
| `i18n` | `onboarding.*`, `quests.*`, `pillars.*`, `attributes.*`, `errors.*` |

## Riscos e trade-offs

- Volume grande para uma feature só. Pode virar épico (perfil+catálogo / planner / progressão+XP).
- Números que o PRODUCT-SPEC não fixa aparecem na implementação: viram perguntas, não chute.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: as migrations das tabelas do motor entram no registro `MIGRATIONS`.

## Sinais de pronto

- Dado o perfil da gravação 1, o plano da semana 1 sai com as mesmas quests-base e a rampa de sono do
  original.
- Cada regra numerada do PRODUCT-SPEC e da KB tem teste com o nome da regra.
- `pnpm test` roda o motor inteiro em segundos.

## Perguntas em aberto

- Tratar como épico com 3 subtarefas? — **recomendação:** sim.
