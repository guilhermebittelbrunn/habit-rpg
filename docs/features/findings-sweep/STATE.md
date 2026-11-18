---
slug: findings-sweep
title: Varredura de achados baixos (canDismiss e frase da sombra)
spec: -
branch: -
epic: -
updated: 2026-11-17 15:09
---

# Pipeline: Varredura de achados baixos (canDismiss e frase da sombra)

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 13:39 | analyze/plan.md | Dois itens: `if (router.canDismiss())` antes do `dismissAll` em `journey-summary.tsx:42`, igual às outras quatro saídas; `shadows.how.junk_food` passa a citar "refeição com proteína e vegetais" / "meal with protein and vegetables", e o `shadowText.test.ts` compara a frase com `quests.balanced_meal.name` nos dois idiomas. Sem engine, data, migration nem chave nova. Decisões FS-D1 a D3, pergunta FS-Q1, achados A1 e A2 sem correção |
| develop | done    | 2026-11-17 14:56 | develop/handoff.md | Guarda `router.canDismiss()` no `journey-summary.tsx` e `shadows.how.junk_food` com o nome da quest nos dois idiomas; `shadowText.test.ts` compara com `quests.balanced_meal.name` (cai com o texto antigo: 2 failed). Sem desvio. `pnpm gates` exit 0, 2333 testes |
| review  | in-progress | 2026-11-17 14:56 | review/review.md | Sem achado bloqueante e sem correção; `pnpm check` e `pnpm typecheck` exit 0. Plano: `fix(app)` (guarda `canDismiss`), `fix(i18n)` com o `shadowText.test.ts` (só o hunk de `junk_food`, por patch, por causa do `metClosed` da `closed-days`) e `docs(features)`. Branch atual fora do regex; proposta `feat/companion-closed-days-wake-anchor`, decisão do usuário |
| test    | done    | 2026-11-17 15:09 | test/report.md  | 9 critérios: 8 ✅, 0 ❌, 1 🔒 (fonte nativa no iPhone). Controle negativo: sem a guarda, o reload no resumo mostra `POP_TO_TOP` no console; com ela, `/contract` e console vazio (en 390, pt-BR 375). Frase da sombra conferida em pt-BR e en, 390 e 375, sem corte. `shadowText.test.ts` cai com o texto antigo (2 failed). `pnpm test` 2333, typecheck e check exit 0. Porta 8081 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Sem spec: a entrada são as duas linhas da tabela de achados de `specs/BACKLOG.md` com destino `findings-sweep`,
  aprovadas pelo usuário em 2026-11-17. O fechamento delas no backlog fica com o `/spec --sync`.
- Feita numa rodada autônoma do `/cycle`, depois da `wake-anchor` e da `closed-days` e antes da `companion`, no mesmo
  working tree e sem commit. A `closed-days` também edita `src/i18n/*.ts`; o plano localiza a mudança pelo caminho da
  chave, não pelo número da linha.
- A branch fica a cargo do `revisor-codigo`.
