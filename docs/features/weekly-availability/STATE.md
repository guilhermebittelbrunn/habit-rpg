---
slug: weekly-availability
title: Dias da semana disponíveis para os hábitos
spec: weekly-availability
branch: -
epic: -
updated: 2026-11-17 01:10
---

# Pipeline: dias da semana disponíveis para os hábitos

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 00:02 | analyze/plan.md | Pergunta S12 depois de S5 (questionário versão 4; respostas antigas sobem com os 7 dias), com atalhos Dias úteis, Seg/Qua/Sex e Todos numa fileira de `Chip`s. Quests de alvo menor que 7 (sem `wake_on_time`) caem só nos dias da S12, começam em no máximo `dias − 1` e a rampa sobe dentro deles. `availableDays` ganha os dias como parâmetro obrigatório nos 5 chamadores; sem migration; `nextCycle` sem mudança. Com os 7 dias nada muda. Decisões WA-D1 a WA-D12, regras WA-R1 a WA-R13, perguntas WA-Q1 a WA-Q7, pendências WA-P1 a WA-P3 |
| develop | done    | 2026-11-17 00:12 | develop/handoff.md | S12 depois de S5 com atalhos (`OptionShortcuts`), questionário versão 4 (3 → 4 com os 7 dias), `availableDays` com os dias da S12 e `startDayLimit` nos 5 chamadores; 42 testes WA-R; `pnpm gates` com 2002 testes. Desvio: a pergunta "você já faz isso?" de flexões no nível 2 não aparece com seg/qua/sex (WA-T4 usa quest que começa abaixo do teto) |
| review  | in-progress | 2026-11-17 00:40 | review/review.md | Nenhum 🔴. Código sem correção; `PENDING.md` com WA-P1 a WA-P3. O `t` tipado e o teste de chaves do motor pedem o commit do i18n antes do engine e do app para cada commit ficar verde. `pnpm check` e `pnpm typecheck` limpos. Branch proposta `feat/health-baseline-movement-and-practice-days` (decisão do usuário) |
| test    | done    | 2026-11-17 01:10 | test/report.md  | 2004 testes passando (2 novos de backup da versão 4 com S12). Navegador em pt-BR e en, 390 × 844 e 375 × 667: S12 depois da S5, atalhos, seg/qua/sex, dias úteis, só sábado e o recuo do bloco de foco conferidos. Nenhum defeito. VoiceOver, fonte nativa, lembretes e programa da versão 3 ficam no roteiro manual (🔒) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção
  adotada.
- Base: o working tree com `health-no-simulated-data` e `exercise-baseline` empilhadas, sem commit (snapshot
  `after-exercise-baseline`).
- A spec fala em "versão 3 do questionário"; a 3 já foi usada pela `exercise-baseline`, então esta feature usa a 4,
  com o passo 3 → 4 encadeado.
- `contends_on`: `src/engine/types.ts` e `src/engine/constants.ts`, também mudados pela `exercise-baseline`.
