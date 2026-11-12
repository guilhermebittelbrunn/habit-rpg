---
slug: questionnaire-v2
title: Questionário com opções descritivas e múltipla escolha onde muda o plano
spec: questionnaire-v2
branch: -
epic: -
updated: 2026-11-11
---

# Pipeline: Questionário com opções descritivas e múltipla escolha

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 11:55 | analyze/plan.md | Opções em frase (B2, A2, B5 e S11 ficam); D1 e C2 múltiplas; B4 com 3 limitações que tiram corrida, flexões e abdominais; B1, C1, F1 e H1 até 2 com quest preferida nos passos 3 e 4; `QUESTIONNAIRE_VERSION` 2 com a versão 1 convertida na leitura (`upgradeAnswers` no mapper, sem migration); regras QV-R1 a QV-R13, decisões QV-D1 a QV-D6, perguntas QV-Q1 a QV-Q8, pendências QV-P1 a QV-P4 |
| develop | done    | 2026-11-11 12:15 | develop/handoff.md | Três fatias implementadas: versão 2 com `upgradeAnswers` no mapper, D1/C2/B4 novas, B1/C1/F1/H1 até 2 com quest preferida nos passos 3 e 4, opções em frase e dica por tipo; `pnpm gates` limpo (1287 testes); sem smoke |
| review  | in-progress | 2026-11-11 12:21 | review/review.md | Nenhum bloqueante; seis frases iguais ou quase iguais às do Life Reset reescritas (B4 articulações, D2 tarde da noite, E1, S1, S4, S5) e o JSDoc de `toggleOption` corrigido; constantes provisórias registradas (QV-Q1); `pnpm check` e `pnpm typecheck` limpos; QV-P1 a QV-P4 no `docs/PENDING.md`; branch fora do padrão, nome proposto `feat/onboarding-journey`; plano com 8 commits e a separação dos hunks da `onboarding-language-toggle` |
| test    | done | 2026-11-11 | test/criterios-aceite.md | 14 ✅, 0 ❌, 2 🔒. Testes novos: C2 "nada" da versão 1 (`answersUpgrade.test.ts`) e a preferida do W1 cortada no passo 6 (`planner.test.ts`). Frases sem corte em 375, limites e "Nada" em C2, B4 nova, backup e rascunho da versão 1 conferidos no navegador. O harness bloqueou a gravação do `test/report.md`; o conteúdo foi devolvido ao orquestrador |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- A `onboarding-language-toggle` entra antes e mexe em `app/(onboarding)/questions.tsx` (linha do contador) e na
  linha `Question` do `docs/SCREENS.md`. O `/develop` desta spec parte do código já com o seletor de idioma.
- A versão 2 do questionário é dividida com a `engine-baseline-frequency`, que entra depois e acrescenta a
  conversão de B2 no mesmo passo 1 de `ANSWERS_UPGRADES` (plano, §3.3).
