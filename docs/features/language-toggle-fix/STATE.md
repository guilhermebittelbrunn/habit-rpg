---
slug: language-toggle-fix
title: Seletor de idioma que funciona em todo o onboarding
spec: language-toggle-fix
branch: guilhermebittelbrunn/cycle-command-v3 (proposta: feat/exercise-questions-shadows-journey-and-language-toggle)
epic: -
updated: 2026-11-17 04:12
---

# Pipeline: Seletor de idioma que funciona em todo o onboarding

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 03:44 | analyze/plan.md | Causa reproduzida em teste: o selo e a guarda liam o store `usePreferences` e o texto lia o i18next; o Fast Refresh reexecuta `src/i18n/index.ts` e o `init` volta o texto para pt-BR com o store em en. O store sai e tudo lê `i18n.language` (`languageChoice.ts` testado), o `init` mantém o idioma em uso, `Screen.accessory` leva o `LanguageToggle` a todas as rotas do onboarding, e restaurar pela primeira pergunta grava com `keepLanguage`. Sem motor, migration ou chave nova. Decisões LF-D1 a LF-D8, perguntas LF-Q1 a LF-Q5, fluxos LF-T1 a LF-T15, pendência LF-P1 (iPhone) |
| develop | done    | 2026-11-17 03:55 | develop/handoff.md | Store `usePreferences` apagado: selo e guarda leem `i18n.language` via `languageChoice.ts`; `init` do i18n mantém o idioma ao reexecutar; `Screen.accessory` leva o seletor às sete rotas restantes do onboarding; restaurar pela primeira pergunta usa `keepLanguage`. 12 testes novos; `pnpm gates` com exit 0 (94 arquivos, 2229 testes) |
| review  | in-progress | 2026-11-17 04:10 | review/review.md | Sem 🔴 nem 🟡. O literal `"onboarding"` do `from` virou a constante `SETTINGS_FROM_ONBOARDING`; `CLAUDE.md` e `docs/review-checklist.md` deixam de citar preferências em Zustand; LF-P1 no `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` com exit 0. Plano de 9 commits; branch atual fora do padrão, proposta `feat/exercise-questions-shadows-journey-and-language-toggle` |
| test    | done    | 2026-11-17 04:12 | test/criterios-aceite.md, test/report.md | `pnpm test` com 94 arquivos e 2229 testes passando, sem teste novo. Navegador a 390 e 375, pt-BR e en: seletor nas sete rotas novas sem sobrepor título, troca da tela inteira, respostas, âncora e Dia 1 preservados, idioma ativo sem gravação, toque duplo com uma escrita, LF-T9 a LF-T12 confirmados. 12 ✅, 0 ❌, 5 🔒 (iPhone e erro ao gravar) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree com seis features
  empilhadas (snapshot anterior: `after-journey-map`). A branch fica a cargo do `revisor-codigo`.
- A spec pede reproduzir no aparelho antes de decidir. Sem o iPhone, a reprodução foi feita com o `i18next` real em
  Node e no Vitest (§1.1 do plano); a confirmação no aparelho é a pendência LF-P1, e a spec só fecha depois dela.
- `app/(onboarding)/health.tsx` e `questions.tsx` têm mudanças de features anteriores: esta mexe só na prop do seletor
  e na linha do `openRestore`.
