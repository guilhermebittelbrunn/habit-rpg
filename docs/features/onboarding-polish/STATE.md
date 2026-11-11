---
slug: onboarding-polish
title: Boas-vindas e fechamento do onboarding
spec: onboarding-polish
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Boas-vindas e fechamento do onboarding

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 03:37 | analyze/plan.md | Boas-vindas em `/welcome` (céu de `morning_sunlight`, corpo da folha do personagem recortado com máscara SVG, layout do `CelebrationScreen`), aberta no primeiro uso e no refazer; texto novo no estado sem dados do Apple Health ("dá para conectar depois em Ajustes"); tela de lembretes em `/reminders` depois de gravar o plano, só com a permissão ainda não pedida, com o pedido extraído para `askReminderPermission`. Correção do T11b herdado: `Screen.contentKey` na troca de pergunta e `defaultSource` no `SceneBackdrop`. Sem motor, sem migration, sem dependência nova. Decisões D348 a D366, perguntas Q122 a Q128, pendência P18. Depende do `/develop` da `celebrations` (folha do personagem e `CelebrationScreen`) |
| develop | done    | 2026-11-11 05:05 | develop/handoff.md | Boas-vindas em `/welcome`, texto novo no Apple Health sem dados e tela de lembretes em `/reminders` antes da Hoje, como o plano pede. T11b corrigido com `contentKey`, `defaultSource` e um desvio: `OnboardingLoading` mantém o fundo durante o carregamento das rotas (segunda causa que o plano não previa). No navegador, 0 quadros sem fundo contra 7 no controle. Q144 nova (faixa escura atrás do personagem, igual ao artboard). `pnpm gates`: 1172 testes passando |
| review  | done    | 2026-11-11 10:29 | review/review.md | Rodada 2, depois do `/test`: E3 corrigido (a Hoje sem programa volta por `/` e cai nas boas-vindas) e O1 corrigido (`REPEAT_PRESS_GUARD_MS` no "Começar" e no "Restaurar um backup" da primeira pergunta). Rodada 1: três correções de texto e Q129 renumerada para Q144. `pnpm check` e `pnpm typecheck` com saída 0. Plano de commits consolidado em 42 commits, 247 caminhos conferidos por script |
| test    | done    | 2026-11-11 05:52 | test/report.md, test/criterios-aceite.md | Rodada 2: 26 ✅, 1 ❌, 7 🔒. E3 corrigido e confirmado (`/today` sem programa → `/welcome`; com rascunho → pergunta 3). Toque duplo em "Começar" a 40, 100, 250 e 350 ms não abre os Ajustes; o link de restaurar funciona depois de meio segundo. ❌ de severidade baixa: a exatamente 400 ms, 2 de 3 tentativas abriram os Ajustes (borda da trava de 400 ms; sugestão: 500 ms). Rodada 1: T1 a T15 no navegador, en e pt-BR, 390 e 375; T11b com 0 de 5.771 quadros sem fundo. `pnpm test`: 1.177 passando |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes`,
  da `today-visual` e da `quest-detail` (sem commit) e com a `celebrations` em `/develop` ao mesmo tempo. A branch fica
  a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-app-delivery`) não é protegida.
- Pré-condição do `/develop` (plano, §10.0): `assets/illustrations/extras/character_sheet.webp`, `EXTRA_ART` e
  `CelebrationScreen` no disco. Sem eles, o `develop` fica `blocked` em vez de duplicar o que a `celebrations` cria.
- Arquivos compartilhados com a `celebrations`: `Scene.tsx`, `tokens.ts`, `src/ui/index.ts`, `pt-BR.ts`, `en.ts`,
  `AGENTS.md`, `docs/SCREENS.md`, `docs/PENDING.md`. Esta feature acrescenta trechos próprios e não mexe nos dela.
