---
slug: vice-shadows
title: Sombras dos vícios
spec: vice-shadows
branch: -
epic: -
updated: 2026-11-17 03:05
---

# Pipeline: Sombras dos vícios

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 02:01 | analyze/plan.md | Estágio da sombra calculado do histórico do streak (sem migration); 16 artes em `assets/illustrations/vices/`; seção na tela da quest, recaída no resgate e linha na revisão |
| develop | done    | 2026-11-17 02:18 | develop/handoff.md | Motor da sombra com 25 testes (VS-R1 a VS-R12), 16 artes copiadas e conferidas, seção na quest, recaída no resgate e linha na revisão; `pnpm gates` com 2194 testes passando |
| review  | in-progress | 2026-11-17 02:24 | review/review.md | Sem bloqueante; textos de `shadows.how` passam a falar em dia agendado; desvio 5 aceito; sombra só para quest ativa ou pausada (decisão do orquestrador, teste VS-R3 novo); `pnpm check`, `pnpm typecheck` e os testes de `viceShadow`/`xp` (82) passam; plano com 12 commits |
| test    | done    | 2026-11-17 03:05 | test/report.md  | F1 a F8, revisão com decisões, removida/pausada e erro nas respostas percorridos em 390/375, pt-BR/en, sem defeito; `pnpm test` 91 arquivos e 2199 testes; teste novo `loadAnsweredVices.test.ts`; 2 🔒 só no iPhone |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito na rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões adotadas estão em VS-D1 a
  VS-D10 e as perguntas em VS-Q1 a VS-Q5, no `analyze/plan.md`.
- Feature empilhada sem commit sobre o snapshot `after-exercise-modality-treadmill`.
- O `/test` gravou `test/criterios-aceite.md`. A gravação do `test/report.md` foi bloqueada no subagent; o conteúdo foi
  devolvido ao orquestrador para gravar.
