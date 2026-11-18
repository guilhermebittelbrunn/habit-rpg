---
slug: closed-days
title: Quest que saiu na revisão e dia fechado sem "a fazer"
spec: closed-days
branch: guilhermebittelbrunn/cycle-command-v4
epic: -
updated: 2026-11-17 14:52
---

# Pipeline: quest que saiu na revisão e dia fechado sem "a fazer"

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 13:44 | analyze/plan.md | Quest pausada ou removida na revisão salva não aceita mudança em nenhum dia (regra pelo `status`, sem migration); `BoardQuest.editable`; card da sessão com `quest.session.metClosed` em dia fechado |
| develop | done    | 2026-11-17 14:13 | develop/handoff.md | `requireEditableQuest` nos 4 planos e no pular; `BoardQuest.editable` na Hoje e na tela da quest; `metClosed` em pt-BR e en; 17 testes novos, gates verdes (2331 testes) |
| review  | in-progress | 2026-11-17 14:40 | review/review.md | Nada bloqueante, nenhuma correção; 🟡 o Dia 35 não vira dia completo com a quest removida não feita (CD-Q5); `pnpm check` e `pnpm typecheck` verdes; plano com 5 commits |
| test    | done    | 2026-11-17 14:52 | test/report.md, test/criterios-aceite.md | 12 ✅, 0 ❌, 1 🔒 (VoiceOver); mutação 10/5/4 confirmada; CD-Q5 medida: sem `full_day` com a quest fechada não feita; +2 testes, `pnpm gates` verde (2333) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Rodada autônoma do `/cycle`: decisões adotadas sem perguntar na seção 1.4 do plano; perguntas CD-Q1 a CD-Q4 para
  o relatório.
- Implementada depois da `wake-anchor` no mesmo working tree. Os testes ficam em `closedDays.test.ts`, fora de
  `weeklyReview.test.ts`, que a `wake-anchor` também mexe.
