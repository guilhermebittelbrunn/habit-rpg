---
slug: low-findings-sweep
title: Varredura de achados baixos
spec: -
branch: feat/milestones-next-cycle
epic: -
updated: 2026-11-14 10:40
---

# Pipeline: Varredura de achados baixos

Rodada 2 em andamento: o item 2 passa a valer para o seletor de qualquer card da `if-then` (O1 do `/test` da rodada 1).
O histórico da rodada 1 está em "Rodada 1" abaixo.

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-14 09:20 | analyze/plan.md | Rodada 2 acrescentada ao plano (seção "Rodada 2"): posição do seletor por `measureLayout` contra `getInnerViewRef()`, altura da área por `measure` e rolagem atual por `onScroll`; decisão na função pura `revealScroll` com teste; rola só quando os chips ficam abaixo da área, nunca para cima; último card com `scrollToEnd`; recuo igual à rodada 1. Decisões LFS-D7 a D13, pergunta LFS-Q4, critérios R2-C1 a C8, LFS-P2 reescrita. Commits 2 e 4 renomeados |
| develop | done    | 2026-11-14 09:23 | develop/handoff.md | Rodada 2: item 2 para qualquer card, com `onScroll` no `Screen`, `ref` nos seletores, `useScrollReveal` e `revealScroll` (9 testes). Sem desvio: o `tsc` aceitou `getInnerViewRef()` sem `as`. `pnpm gates`: 81 arquivos, 1889 testes. Comportamento de tela a verificar no `/test` (R2-C1 a C8) |
| review  | done        | 2026-11-14 09:40 | review/review.md | Rodada 2: nada bloqueante e nenhuma correção de código. Medida portátil confirmada pela leitura do react-native-web; R2-C5 sem risco porque, com a rolagem limitada ao máximo, todo seletor fica à vista. LFS-P2 trocada no `docs/PENDING.md` pelo texto do R2.8. `pnpm check` e `pnpm typecheck` com saída 0. Plano de 8 commits com o 4 ampliado |
| test    | done    | 2026-11-14 10:40 | test/report.md  | Rodada 2: 12 ✅, 0 ❌, 1 🔒 (LFS-P2 reescrita). O1 fechado: o repro a 375 × 667 rola de 257 para 387 em pt-BR e 409 em en, com os chips 16 acima do fim da área. Card que cabe não rola, último card no máximo como na rodada 1, recuo do R2-C7 conferido com edição desfeita. `pnpm test` 81 arquivos e 1889 testes; sem aviso do `scrollEventThrottle` |
| observe | pending | -                | -               | - (opcional)     |

## Rodada 1

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-13 21:02 | analyze/plan.md | Cinco achados baixos, todos reproduzidos pela leitura: `index` sem cabeçalho, último card da `if-then` rola até o seletor aberto (`scrollRef` novo no `Screen`), toque no valor em vigor não marca edição no `usePlanDraft`, `EnergyIcon` do fallback com `hiddenFromAccessibility`, `useIndexOf` à mão com caso novo no `answersUpgrade.test.ts`. Sem i18n, migration nem dependência. Decisões LFS-D1 a D6, perguntas LFS-Q1 a Q3, critérios 🔒 LFS-P1 a P3 |
| develop | done    | 2026-11-13 21:16 | develop/handoff.md | Cinco itens no working tree. Comparação do item 3 extraída para `inEffect.ts` com 6 testes; caso novo de B2 no `answersUpgrade.test.ts`. `pnpm gates`: 80 arquivos, 1879 testes, Biome sem o info do `useIndexOf`. Comportamento de tela a verificar no `/test` |
| review  | in-progress | 2026-11-13 22:30 | review/review.md | Nada bloqueante. Toque sem efeito passa a limpar o `editErrorCode` (`usePlanDraft.ts`). `pnpm check` e `pnpm typecheck` com saída 0, sem o info `useIndexOf`. Proposta: branch `fix/low-findings-sweep` a partir de `origin/main`, separada da milestones; 8 commits |
| test    | done    | 2026-11-13 23:20 | test/report.md  | 15 ✅, 0 ❌, 4 🔒 (LFS-P1 a P3 e a limpeza do `editErrorCode`, sem repro). `pnpm test` 80 arquivos e 1880 testes, com um caso novo no `inEffect.test.ts`. Passada no `pnpm web` a 390 e 375, pt-BR e en, com controle negativo nos itens 1 e 4. Observação O1: card do meio colado no rodapé a 375 abre o seletor escondido (LFS-D2) |

## Notas

- Sem spec: a entrada são os achados de `specs/BACKLOG.md` § "Pendências e achados" atribuídos a `low-findings-sweep`
  (linhas 255, 257 e 258). O fechamento deles no backlog fica com o `/spec --sync`.
- Plano feito em rodada autônoma do `/cycle`, sobre o working tree da `milestones-next-cycle` (sem commit) e com seis
  renames preparados no índice. Nenhum arquivo de código deste plano está naquele diff. O único ponto de contato é o
  `docs/PENDING.md` (LFS-Q3). Nenhuma etapa desta tarefa mexe no índice.
- A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-outra-tarefa`) não é protegida.
- 2026-11-14: a feature voltou a `analyze` para a rodada 2, pela recomendação de `specs/BACKLOG.md` § "Recomendação
  para o próximo `/cycle`" (itens 2.1 a 2.3). Nada estava commitado, então a rodada 2 muda o item 2 no mesmo working
  tree e o commit 4 passa a ser `fix(app): scroll the open plan card picker into view` (LFS-Q4). O `review` da rodada 1
  nunca fechou (ficou `in-progress`, sem commit); o `/review` da rodada 2 retoma o plano de commits a partir dele, com o
  ajuste da seção R2.10 do plano. Os artefatos `develop/handoff.md`, `review/review.md` e `test/*` da rodada 1 ficam
  onde estão; as etapas da rodada 2 acrescentam a parte delas em vez de sobrescrever.
