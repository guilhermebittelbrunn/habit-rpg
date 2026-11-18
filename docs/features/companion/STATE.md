---
slug: companion
title: Companheiro raposa
spec: companion
branch: -
epic: -
updated: 2026-11-17 16:00
---

# Pipeline: Companheiro raposa

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 13:43 | analyze/plan.md | Estágio da Brasa pela fase no motor (`companionStage`); 7 artes copiadas para `assets/illustrations/companion/`; card no Perfil, laço no resgate de quest comum, caderno na revisão, punho no dia completo e espírito no nível e no marco, todos com fallback |
| develop | done    | 2026-11-17 15:25 | develop/handoff.md | `companionStage` no motor e 7 artes em `assets/illustrations/companion/`; card no Perfil, laço no resgate, caderno na revisão, punho no dia completo, espírito no nível e no marco, todos com fallback testado; espírito do nível acima do selo (D1); gates verdes (2357 testes) |
| review  | in-progress | 2026-11-17 15:40 | review/review.md | Nada bloqueante; JSDoc do `after` provisório e README do espírito corrigidos, CP-P1 no PENDING; espírito sobre o rosto em herói pequeno (D1) e cauda fora do dia completo (C10) vão ao `/test`; plano de 8 commits, 6 arquivos por patch; branch fora do regex (proposta `feat/companion-closed-days-wake-anchor`) |
| test    | done    | 2026-11-17 16:00 | test/report.md, test/criterios-aceite.md | 23 ✅, 2 ❌, 2 🔒. D1 sem defeito: rosto de 220 pt a 390 e a 375 (en e pt-BR, faixas 1 e 2), halo do espírito termina onde o selo começa e o anel fica cerca de 30 pt abaixo dos olhos. ❌ de enquadramento, a decidir: na revisão (C9) e no dia completo (C10) a raposa fica atrás do título e, no SE, quase some. C7, C8, C12, D2 e os fallbacks conferidos; teste novo `companionTexts.test.ts`; `pnpm gates` verde (101 arquivos, 2361 testes). Porta 8081 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito na rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões adotadas estão em CP-D1 a
  CP-D15 e as perguntas em CP-Q1 a CP-Q5, no `analyze/plan.md`.
- Feature empilhada sem commit depois de `wake-anchor`, `closed-days` e `findings-sweep`, no mesmo working tree.
