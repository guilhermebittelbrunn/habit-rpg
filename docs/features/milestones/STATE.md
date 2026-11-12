---
slug: milestones
title: Contrato de streak, compromisso dos 66 dias e marcos
spec: milestones
branch: feat/onboarding-journey (proposta; hoje guilhermebittelbrunn/iphone-app-setup)
epic: -
updated: 2026-11-11
---

# Pipeline: Contrato de streak, compromisso dos 66 dias e marcos

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 12:15 | analyze/plan.md | Fatia 1 nesta rodada: tela `/contract` depois do resumo da jornada (compromisso de 70% até o Dia 66 e meta de 7/14/30/50 dias, assinados segurando o `HoldButton` por 1 s), coluna `programs.commitment_signed_at` (migration 0007 + passo de backup 6 → 7), programa sem contrato abre no `/contract` até o Dia 66, card do compromisso no topo do Insight (`commitmentProgress` sobre `completionHistory`, `COMMITMENT_MIN_RATE = 0.7` provisória) e tela `StreakMilestone` na fila depois de dia completo e nível. Fatia 2 (fases, Dia 66, ciclo 2) só em esboço, volta ao `/analyze`. Regras MS-R1 a MS-R8, decisões MS-D1 a MS-D16, perguntas MS-Q1 a MS-Q11, pendências MS-P1 e MS-P2 |
| develop | done    | 2026-11-11 14:10 | develop/handoff.md | Fatia 1 implementada: motor (`contractOptions`, `needsContract`, `commitmentProgress` com `COMMITMENT_MIN_RATE = 0.7` provisória, marco do contrato na fila de celebrações), migration 0007 + passo de backup 6 → 7, `HoldButton`, tela `/contract`, card do compromisso no Insight e `StreakMilestoneView`. `pnpm gates` limpo (1399 testes); telas a percorrer no `/test` |
| review  | in-progress | 2026-11-11 | review/review.md | Nada bloqueante. Contraste do rótulo do `HoldButton` corrigido (barra a 50%, 4,88:1); gate de `/today` direto avaliado e deixado em aberto; MS-P1 e MS-P2 no `docs/PENDING.md`; `pnpm check` e `pnpm typecheck` limpos; plano de commits consolidado da rodada (25 commits, sem `git add -p`) |
| test    | done | 2026-11-11 | test/criterios-aceite.md | 21 ✅, 0 ❌, 4 🔒. Contrato com mouse, Espaço e Enter (repetição de tecla não reinicia o timer), soltar antes não grava, uma gravação só, gates de `/`, Insight com 60/70/100%, marco depois de dia completo e do nível, reduzir movimento e backup da versão 6. O harness bloqueou a gravação do `test/report.md`; o conteúdo foi devolvido ao orquestrador |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Entra depois de `onboarding-language-toggle`, `questionnaire-v2`, `engine-baseline-frequency` e `journey-summary`
  na mesma branch. Antes do `/develop`, conferir os pontos de §10.0 do plano (chamada de `routeAfterOnboarding` no
  resumo, número da próxima migration, montagem de `CelebrationMarks`).
