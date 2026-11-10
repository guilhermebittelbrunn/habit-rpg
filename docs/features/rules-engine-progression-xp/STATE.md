---
slug: rules-engine-progression-xp
title: Motor de regras, progressão e XP
spec: rules-engine
branch: engine/feat/rules-engine-progression-xp (proposta, não criada)
epic: rules-engine
updated: 2026-11-10 00:02
---

# Pipeline: Motor de regras, progressão e XP

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-09 18:52 | analyze/plan.md | Subtarefa 3 de 3 do épico: `src/engine/progression` (calendário do programa, rampa com versão mínima nas semanas 1 a 3, revisão por faixa, graduação, limite do sono, sugestões pelas fases, resgate) e `src/engine/xp` (XP com bônus, dia difícil, níveis `40·n²`, streaks com falta perdoada, projeção do Dia 66); migration `0004` com `completions`, `weekly_reviews`, `checkins`, `xp_ledger` e colunas novas em `programs` e `quests_state`; 4 repositórios novos; `errors.INVALID_PROGRESS_INPUT`; regras R86 a R131; 18 perguntas resolvidas provisoriamente (Q31 a Q48) |
| develop | done    | 2026-11-09 23:35 | develop/handoff.md | Retomada após queda de sessão: motor herdado revisado sem mudanças (113 testes), `xp.test.ts` (50), migration `0004` com 4 repositórios novos e testes; `pnpm gates` com 556 testes; 1 decisão do plano corrigida (`paidMilestones` deixa de fora o dia recalculado) |
| review  | in-progress | 2026-11-09 23:59 | review/review.md | Nada bloqueante; corrigido o avanço da rampa, que passava do alvo e anulava o recuo (`rampLength`); P1, P3 e P4 no `docs/PENDING.md`; plano de commits 10 a 19 empilhado na planner, separado por snapshots em `.context/split-rules-engine/`; `pnpm check` e `pnpm typecheck` limpos |
| test    | done    | 2026-11-10 00:02 | test/report.md, test/criterios-aceite.md | 37 ✅, 0 ❌, 1 🔒 (0004 no iPhone, P4); 562 testes em 21 arquivos; 6 testes novos fecham a lacuna do fim da rampa (7 mutações); planner sozinha com 354/15; T2 e T3 no `pnpm web` em `user_version` 4; cascade e índices parciais do `xp_ledger` conferidos no navegador; nenhum defeito |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Decisões adotadas em D32 a D53; as que
  dependem dele estão em Q31 a Q48 do plano.
- Base: a subtarefa 1 está em `origin/main`; a subtarefa 2 (`rules-engine-planner`) está no working tree, sem
  commit. Esta subtarefa altera arquivos novos da 2 (`calendar.ts`, `programMapper.ts`, `ProgramRepository.ts` e
  testes); a lista e o jeito de separar os commits estão na §10.8 do plano.
- A P1 (transcrever as gravações do Life Reset) continua aberta, então esta subtarefa também sai sem as fixtures
  `life-reset-run-1/2` (D48). A ausência delas não reprova o `/test`.
- Pendências manuais na §10.10 do plano: P1 (continua) e P4 (abrir no Expo Go depois da `0004`, opcional).
- Develop retomado depois da queda de uma sessão anterior. O handoff lista os trechos dos arquivos da
  subtarefa 2 que esta alterou, para separar os commits.
- A F2 roda depois, no mesmo working tree. Nada desta subtarefa é chamado por ela; o contrato de streak (Q38)
  pode virar uma tela da F2 se o usuário pedir.
- Revisão: a branch atual (`guilhermebittelbrunn/cycle-3-tarefas`) não passa no regex; a proposta é
  `engine/feat/rules-engine-progression-xp`, empilhada na `engine/feat/rules-engine-planner`. Os arquivos que as duas
  subtarefas dividem entram nos commits pelos snapshots de `.context/split-rules-engine/` (ver o plano de commits do
  `review/review.md`). Se o `/test` mudar algum deles, regravar o snapshot `progression-xp` antes de a F2 editar.
- Teste: o `review` continua `in-progress` (gate do orquestrador do `/review`, nenhum commit feito). O `/test` só
  mexeu em `src/engine/__tests__/progression.test.ts`, que não é compartilhado com a planner; os snapshots
  `progression-xp` continuam iguais ao working tree. O `test/report.md` foi entregue ao orquestrador para gravar.
