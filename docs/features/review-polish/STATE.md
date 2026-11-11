---
slug: review-polish
title: Revisão semanal no visual do protótipo
spec: review-polish
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Revisão semanal no visual do protótipo

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 03:47 | analyze/plan.md | `/review` vira a abertura (cena de `plan_day`, "Semana N fechou", tiles de quests, conclusão e decisões, "Agora não" só quando o app deixa adiar), montada no `CelebrationScreen` com a prop nova `afterAction`; `/review/result` vira a tela única com faixa de cena, resultado ao vivo e as duas notas por quest (`ReviewQuestCard`, `SceneStrip`), um bloco "N decisões" no topo e a folha `DecisionSheet` (por taxa: pausar, trocar, remover, manter; por gosto: trocar, manter). Motor: `decisionPrompts` (R224) tira a condição da tela. Sem migration, sem dependência nova, sem tocar no `useSaveReview`. Decisões D367 a D387, perguntas Q129 a Q132, pendência P19 |
| develop | done    | 2026-11-11 06:05 | develop/handoff.md | `decisionPrompts` (R224, 7 testes) no motor; `SceneStrip`, `tone="accent"` no `StatTile`, `tone="danger"` no `OptionRow` e `afterAction` no `CelebrationScreen`; `/review` vira a abertura e `/review/result` a tela única com o bloco de decisões e a `DecisionSheet`; `ReviewNotesCard` e `ReviewResultCard` removidos; legenda das boas-vindas abaixo do botão (Q123 b); P19 no `docs/PENDING.md`. `pnpm gates` limpo (1184 testes) |
| review  | done    | 2026-11-11 10:29 | review/review.md | Nada bloqueante. Toque duplo em "Começar a revisão" podia cair em "Confirmar" e gravar a revisão sem notas: trava de `REPEAT_PRESS_GUARD_MS` nas duas pontas. Decisão por gosto aparece no topo, longe do card (em aberto). R224 com origem e 7 testes; P19 no formato. `pnpm check` e `pnpm typecheck` limpos. Plano consolidado de 46 commits; branch proposta `feat/v1-screens-visual` |
| test    | done    | 2026-11-11 06:37 | test/report.md  | 22 ✅, 0 ❌, 6 🔒 (P19, passo 6 novo). `pnpm test` 55 arquivos e 1.187 testes; `reviewTexts.test.ts` novo (3 casos) e duas mutações provadas. Trava do toque duplo segura até 405 ms e nada é gravado; a 450 ms grava sem notas (O2). Linha da decisão por gosto nasce 794 px acima da vista (O1, decisão do usuário). `review` segue `in-progress` (gate do `/review`) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes`, da
  `today-visual` e da `quest-detail` (sem commit), com a `celebrations` em `/develop` e a `onboarding-polish` planejada.
  A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-app-delivery`) não é protegida.
- Pré-condição do `/develop` (plano, §10.8): o `/develop` da `celebrations` terminado, com `CelebrationScreen` e
  `CelebrationBackdrop` no disco. A prop `afterAction` entra no `CelebrationScreen` depois disso.
- Arquivos compartilhados (plano, §10.9): `CelebrationScreen.tsx`, `StatTile.tsx`, `tokens.ts`, `src/ui/index.ts`,
  `pt-BR.ts`, `en.ts`, `docs/SCREENS.md`, `AGENTS.md`, `docs/PENDING.md`. Todas as mudanças são aditivas.
  `useSaveReview.ts` (da `celebrations`) fica fora do diff.
