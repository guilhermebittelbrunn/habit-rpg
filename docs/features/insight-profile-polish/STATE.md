---
slug: insight-profile-polish
title: Insight e Perfil no visual do protótipo
spec: insight-profile-polish
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Insight e Perfil no visual do protótipo

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 04:05 | analyze/plan.md | Insight com constância de 14 dias em barras (hoje tracejado) e conclusão por quest e por pilar da semana do último dia fechado, a quest mais baixa abaixo de 80% em laranja levando à tela dela; saem o radar dos pilares e a lista por semana, fica o "Histórico por quest". Perfil vira a ficha: rosto calmo recortado da folha (`characterAvatar` sobre `levelTier` e `EXTRA_ART` da `celebrations`), `LevelBar` dourado, tiles de sequência, dia e feitas, 7 pilares com o foco em laranja, tipo e foco no cabeçalho dos hábitos formados. Motor: `dailyConsistency`, `weekBreakdown`, `profileProgress` (R225 a R230). UI: `MeterRow`, `ConsistencyBars`. Sem migration, sem asset novo, sem dependência nova. Decisões D388 a D403, perguntas Q133 a Q140, pendência P20 |
| develop | done    | 2026-11-11 06:55 | develop/handoff.md | Motor com `dailyConsistency`, `weekBreakdown` e `profileProgress` (R225 a R230, 30 testes, Q134 e Q135 marcadas como provisórias), `MeterRow`, `ConsistencyBars` e `barHeight` na ui, Insight e Perfil recompostos com `characterAvatar`, chaves nos 2 idiomas, P20 no `PENDING.md`. Corrigido o `insight.empty`, que ainda citava os pilares. `pnpm gates` verde (1227 testes) |
| review  | done    | 2026-11-11 10:29 | review/review.md | Nada bloqueante. Corrigidos o toque duplo nos links do Insight (`REPEAT_PRESS_GUARD_MS`) e o texto da semana sem nada agendado nos dias fechados (`insight.week.noneScheduled`, pt-BR e en); P20 confere o toque duplo. R225 a R230 com origem e teste nomeado, Q134 e Q135 marcadas. `pnpm check` e `pnpm typecheck` verdes. Plano de commits consolidado em 49 commits, branch proposta `feat/v1-screens-visual` |
| test    | done    | 2026-11-11 08:30 | test/report.md  | 21 ✅, 0 ❌, 6 🔒 (P20). Os 11 itens do review medidos no `pnpm web` (390 × 844 e 375 × 667, pt-BR e en): trava de toque duplo com 1 `push` a 40/100/250 ms e controle a 600 ms, texto da semana sem agendamento, alturas e taxa do Dia 14, cores, link, Dia 70, avatar com e sem a folha. `pnpm test` 1228 verdes, com um teste novo da R230 provado por mutação. Nenhum defeito; o "Dia 57" do T7 no plano é conta errada (o certo, e o que o app mostra, é Dia 53) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes`, da
  `today-visual`, da `quest-detail` e da `celebrations` (sem commit), assumindo a `onboarding-polish` e a `review-polish`
  implementadas como os planos delas descrevem. A branch fica a cargo do `revisor-codigo`; a atual
  (`guilhermebittelbrunn/cycle-app-delivery`) não é protegida.
- Pré-condição do `/develop`: `levelTier`, `EXTRA_ART`, `characterPortrait`, `CroppedImage` e `LevelBar` da
  `celebrations` no disco, e a rota `/quest/[questId]` e o `QuestHistoryLinks` da `quest-detail`. Sem eles, o `develop`
  fica `blocked` em vez de recriar o que elas entregam.
- Duas regras entraram como provisórias, com texto proposto para o `PRODUCT-SPEC.md` nas perguntas: a semana mostrada
  nos cards por quest e por pilar (Q134) e o destaque só abaixo de 80% (Q135).
- Arquivos compartilhados com outras features (plano, §10.9): `src/engine/{constants,types}.ts`,
  `src/engine/insight/{index,rates}.ts`, `src/ui/tokens.ts`, `src/ui/index.ts`, `src/features/illustrations/scenes.ts`,
  `src/features/insight/{useInsight,useInsightText}.ts`, `app/(tabs)/{insight,profile}.tsx`, `pt-BR.ts`, `en.ts`,
  `docs/SCREENS.md`, `AGENTS.md`, `docs/PENDING.md`, `assets/README.md`.
