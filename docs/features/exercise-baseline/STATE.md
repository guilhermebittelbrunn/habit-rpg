---
slug: exercise-baseline
title: Movimento garantido para quem é sedentário
spec: exercise-baseline
branch: -
epic: -
updated: 2026-11-16 23:49
---

# Pipeline: movimento garantido para quem é sedentário

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-16 23:11 | analyze/plan.md | B2 vai para o começo do bloco base, para todos (questionário versão 3; respostas antigas sem B2 sobem com Nenhum). Com B2 = Nenhum entra a vaga de movimento protegida do corte (`post_meal_walk`; `stretching` com joelho ou quadril), no passo novo `movement`. O bônus de atributo novo deixa de contar água e redes (`coveredAttributes`). Só o motor muda; tela e i18n seguem iguais. 32 testes existentes mudam de expectativa ou fixture, cada um explicado na seção 9.2. Decisões EB-D1 a EB-D11, regras EB-R1 a EB-R8, perguntas EB-Q1 a EB-Q5, pendências EB-P1 e EB-P2 |
| develop | done    | 2026-11-16 23:25 | develop/handoff.md | Motor implementado como no blueprint: B2 no começo do bloco base (versão 3, respostas antigas sobem com Nenhum), vaga de movimento no passo `movement` e `coveredAttributes` sem a base. 23 testes novos (EB-R1 a EB-R7) e os 32 previstos ajustados; dois desvios nos testes (`OnboardingRepository` quebrava por EB-R4, não por falta de B2; a âncora de obstáculo da água no `planEdit`). `pnpm gates`: 1956 passed. Sem mudança em health, ui, app ou i18n; `docs/SCREENS.md` atualizado; EB-P1 e EB-P2 ficam para o `/review` |
| review  | in-progress | 2026-11-16 23:31 | review/review.md | Sem bloqueante. Corrigido: contagem "15 a 23" no `SCREENS.md` e o docstring de `ScoreContext.covered`; EB-P1 e EB-P2 gravados no `PENDING.md`. Atenção: o teste do `planEdit` com Álcool já não corta nada. `pnpm check` e `pnpm typecheck` verdes. Plano com 5 commits; branch proposta `feat/no-simulated-health-and-movement-slot` (a atual não passa no regex) |
| test    | done    | 2026-11-16 23:49 | test/report.md  | 1960 passed (4 testes novos: a abstinência que sobrevive a um corte que roda, a leitura da versão 2 e o descarte do rascunho da versão 2 na `AnswersRepository`). EB-T1 a EB-T6 percorridos no navegador em pt-BR e en, 390 × 844 e 375 × 667; rascunho da versão 2 semeado no banco do navegador e descartado sem erro. Sem defeito. 🔒 EB-P2 e Expo Go ficam no roteiro manual. O `review` segue `in-progress` (gate do orquestrador) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção
  adotada.
- Base: o working tree com a `health-no-simulated-data` empilhada, sem commit (snapshot
  `after-health-no-simulated-data`).
- `contends_on`: `src/engine/constants.ts` também muda na `weekly-availability`.
- Os números do plano (planos medidos e a lista de testes que quebram) saíram de uma cópia descartável do
  repositório em `/tmp`, com as três mudanças aplicadas. Nada foi escrito em `src/`.
