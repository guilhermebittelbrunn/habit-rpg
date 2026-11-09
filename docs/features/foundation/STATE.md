---
slug: foundation
title: Fundação do app
spec: foundation
branch: feat/foundation
epic: -
updated: 2026-11-09 15:55
---

# Pipeline: Fundação do app

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-09 14:12 | analyze/plan.md | Expo SDK 58 (blank-typescript) com expo-router, expo-sqlite (web via OPFS, plano B em `openAdapter.web.ts`), mock de saúde, tokens e 7 componentes, i18n pt-BR/en com idioma em `settings`, 3 abas + Ajustes |
| develop | done    | 2026-11-09 15:20 | develop/handoff.md | Expo SDK 58 montado com data, health mock, ui, 3 abas + Ajustes e i18n; plano A do expo-sqlite no web (M1, M3 e M4 verdes); `pnpm gates` com 28 testes passando |
| review  | done    | 2026-11-09 16:10 | review/review.md | Sem bloqueante; COOP/COEP removidos, D1 a D4 e o tema escuro da navegação corrigidos em 2 rodadas; check e typecheck verdes; 18 commits em `feat/foundation` |
| test    | done    | 2026-11-09 15:55 | test/criterios-aceite.md, test/report.md | 3 passadas no navegador (390 e 375, pt-BR e en); D1 a D4 e a borda do header corrigidos e medidos; gates 32/32; 5 critérios 🔒 no roteiro do iPhone |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Q1 a Q6 respondidas em 2026-11-09, todas pela recomendação (ver "Decisões do usuário" no plano).
- develop: diff proposto do `AGENTS.md` está só no `develop/handoff.md`, não no working tree.
- Pós-entrega: commit separado atualizando o `AGENTS.md` (Q2 + cores da Q5).
- review: `review = in-progress` até os commits; quem marca `done` é o orquestrador. Decisões em aberto: `getBaseline(days, until)` no `AGENTS.md` e papel de acessibilidade do chip de idioma.
- test: `blocked` pelas falhas D1 a D4 do `test/report.md`; nenhuma corrigida nesta etapa. `review` ainda `in-progress` (commits não feitos) quando o `/test` rodou. `test/report.md` não pôde ser gravado pelo subagent (o harness bloqueou o `Write`); o conteúdo foi devolvido ao orquestrador.
- test rodada 1: `blocked` só por D2. Correção sugerida: `aria-checked={selected}` no `Chip` com papel `radio`.
- test rodada 2: D2 corrigido (`aria-checked`), `test = done`. Pendências 🔒 no roteiro manual do `test/report.md`.
