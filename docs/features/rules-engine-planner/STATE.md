---
slug: rules-engine-planner
title: Motor de regras, planner da semana 1
spec: rules-engine
branch: - (proposta: engine/feat/rules-engine-planner, a partir de feat/rules-engine)
epic: rules-engine
updated: 2026-11-09 18:34
---

# Pipeline: Motor de regras, planner da semana 1

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-09 17:38 | analyze/plan.md | Subtarefa 2 de 3 do épico: `src/engine/planner` (nível de dose, passos 1 a 7, parte de motor do passo 8, distribuição na semana, Dia 66) e `calendar.ts`; migration `0003` com `programs`, `quests_state` e `plan_weeks` e o `ProgramRepository`; `errors.INVALID_PLAN_INPUT`; regras R48 a R85; 19 perguntas resolvidas provisoriamente (Q12 a Q30) |
| develop | done    | 2026-11-09 17:58 | develop/handoff.md | `src/engine/planner` (R48 a R85 e W1, 123 testes) e `calendar.ts`; migration `0003` com `ProgramRepository` transacional; `errors.INVALID_PLAN_INPUT` nos 2 idiomas; `pnpm gates` com 352 testes; 1 correção de regra (minutos do Diário) e 2 desvios menores no handoff |
| review  | in-progress | 2026-11-09 18:06 | review/review.md | Nada bloqueante; 1 correção no corte (`environment` sai junto com a última quest de vício), 1 teste para o `/test` escrever; `pnpm check` e `pnpm typecheck` limpos; branch proposta, não criada; plano de 9 commits |
| test    | done    | 2026-11-09 18:34 | test/criterios-aceite.md, test/report.md | 33 critérios ✅, 0 ❌, 1 🔒 (`0003` no iPhone); `pnpm test` com 354 (2 testes novos do `environment` no corte); boot limpo e boot sobre banco v2 real de `9dc814c` no `pnpm web`, ambos em `user_version` 3; nenhum defeito |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Decisões adotadas em D16 a D31; as
  que dependem dele estão em Q12 a Q30 do plano.
- A P1 (transcrever as gravações do Life Reset) continua aberta, então esta subtarefa sai sem as fixtures
  `life-reset-run-1/2` (D17) e o primeiro "sinal de pronto" da spec fica aberto. A ausência delas não
  reprova o `/test`.
- Desvio do nome da spec: a tabela é `programs`, no plural (D22, Q29), como `profiles` na subtarefa 1.
- Pendências manuais na §10.10 do plano: P1 (continua) e P3 (abrir no Expo Go, opcional).
- A subtarefa 3 e a F2 rodam depois, no mesmo working tree sem commit; os pontos de extensão estão na
  §10.9.
- No `/develop`, o pseudocódigo de `questMinutes` contava o Diário (3 linhas → 1 página) como limite de uso,
  com 0 minutos. O código corrige isso; detalhes e os outros desvios estão no `develop/handoff.md`.
- No `/review`, a branch não foi criada: o orquestrador proibiu trocar de branch nesta rodada. Nome e
  comandos estão no `review/review.md`.
