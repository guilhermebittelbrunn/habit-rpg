---
slug: app-icon-splash
title: Ícone, abertura e texto das notificações
spec: app-icon-splash
branch: -
epic: -
updated: 2026-11-13 17:10
---

# Pipeline: ícone, abertura e texto das notificações

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-13 00:48 | analyze/plan.md | Ícone 1024² e favicon 48² gerados com `sips` de um `assets/icon.svg` que só usa `colors.accent` e `colors.background` e a chama do `FLAME_PATH`; `BootLoading` vira a abertura do artboard `Splash` (`AppMark`, nome, "66 dias") sem `expo-splash-screen`; `ReminderItem.minimal` vindo do `isMinimalPhase` e corpo do lembrete diário com `quests.<id>.minimalAction` (21 quests); resgate com o texto do aviso da Hoje. Sem dependência nova, sem migration. Decisões AIS-D1 a AIS-D6, perguntas AIS-Q1 a AIS-Q5, pendências AIS-P1 a AIS-P3 |
| develop | done    | 2026-11-13 01:43 | develop/handoff.md | `ReminderItem.minimal` (via `isMinimalPhase`) com 4 testes; `AppMark` e `BootLoading` como a abertura do `Splash`; `assets/icon.svg` gera `icon.png` 1024² e `favicon.png` 48² com `sips`, amarrados aos tokens pelo `appIcon.test.ts`; `minimalAction` em 21 quests e resgate com plural, em pt-BR e en. Desvio: `APP_MARK_*` em `src/ui/appMark.ts` (o `tokens.ts` estava em revisão). `pnpm gates`: 74 arquivos, 1568 testes passando |
| review  | in-progress | 2026-11-13 01:57 | review/review.md | A abertura saiu do `BootLoading` (que 12 telas usam para carregar) para o `AppOpening`, só no boot e na rota inicial; `hasMinimalAction` no lugar do cast; `APP_MARK_*` no `tokens.ts`; AIS-P1 a P3 no `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` sem erro, 5 arquivos de teste da feature com 58 testes passando. Branch atual reprova no regex; plano de commits com 11 commits espera o nome válido |
| test    | done    | 2026-11-13 17:10 | test/report.md  | `pnpm test` 77 arquivos, 1622 testes passando; 3 testes novos no `appIcon.test.ts` (cores do SVG em qualquer notação, pixels dos dois PNG contra os tokens). Abertura medida no `pnpm web` a 390 e 375, pt-BR e en, igual ao artboard `Splash`; a marca não aparece fora do boot; favicon `.ico` com 16, 32 e 48 px. Achados baixos: cabeçalho "index" sobre a abertura por uns 45 ms e indicador por uns 70 ms antes da Hoje. 🔒 ícone, abertura nativa e notificação no iPhone (AIS-P1 a P3) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário; cada pergunta em aberto já traz a opção
  adotada. A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-command-v2`) não é
  protegida.
- Os ids são locais (`AIS-D`, `AIS-R`, `AIS-Q`, `AIS-P`). O `/review` renumera se precisar.
- O working tree tem outras quatro features não commitadas que tocam `src/engine/types.ts`, `src/ui/tokens.ts`,
  `src/ui/index.ts`, `src/ui/icons/QuestIcons.tsx`, `src/i18n/*.ts`, `AGENTS.md` e docs. As edições desta ficam em
  blocos próprios; o plano de commits está em `analyze/plan.md` §10.1.
- O ícone e a abertura nativa só aparecem no build de desenvolvimento (F9): critério 🔒, conferido por arquivo no
  `appIcon.test.ts`.
