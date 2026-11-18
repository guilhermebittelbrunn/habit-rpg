# Handoff: varredura de achados baixos (`findings-sweep`)

Implementação do [plano](../analyze/plan.md) sem desvio. FS-Q1 seguiu a recomendação: em en, "A meal with protein and
vegetables…". As três decisões (FS-D1 a D3) conferem com o código; nenhuma precisou de correção.

## Blueprint → arquivos

| Item | Arquivo | Mudança |
|------|---------|---------|
| 1 | `app/(onboarding)/journey-summary.tsx` | `if (router.canDismiss()) router.dismissAll();` antes do `router.replace(routeAfterOnboarding())`, igual a `contract.tsx`, `reminders.tsx`, `settings.tsx` e `useStartNextCycle.ts` |
| 2 | `src/i18n/pt-BR.ts` | `shadows.how.junk_food`: "A refeição com proteína e vegetais toma o lugar da junk food: cada dia cumprido enfraquece a sombra." |
| 2 | `src/i18n/en.ts` | `shadows.how.junk_food`: "A meal with protein and vegetables takes the place of junk food: every day you do it weakens the shadow." |
| 2 | `src/features/shadows/__tests__/shadowText.test.ts` | A asserção pt-BR compara a frase com `quests.balanced_meal.name` em minúsculas; o caso en ganhou a mesma asserção |

As chaves foram localizadas pelo caminho. A `quest.session.metClosed` da `closed-days` continua nos dois dicionários
(`grep -c metClosed` → 1 em cada). O diff isolado (`.context/feature-diff.sh 04-findings-sweep --stat`) mostra só os
quatro arquivos acima, com 7 linhas a mais e 4 a menos.

## Motor, schema e erros

Motor sem mudança e nenhuma migration. Também não há código de erro nem chave nova: só o valor de
`shadows.how.junk_food` mudou, nos dois idiomas.

## Controle negativo do teste

Copiei os dois dicionários para `/tmp` antes da edição. Com o teste novo e as cópias antigas de volta no lugar,
`pnpm exec vitest run src/features/shadows/__tests__/shadowText.test.ts` deu 2 failed | 2 passed (4):

- pt-BR: `expected 'A refeição equilibrada toma o lugar d…' to contain 'refeição com proteína e vegetais'`
- en: `expected 'A balanced meal takes the place of ju…' to contain 'meal with protein and vegetables'`

Com os dicionários novos restaurados, o mesmo comando deu 4 passed (4).

## Validação

- `pnpm gates` → exit 0. Biome: 506 arquivos, sem correção. `tsc --noEmit` sem erro. Vitest: 97 arquivos, 2333 testes
  passando.
- `pnpm exec vitest run src/i18n` (paridade) → 13 arquivos, 75 testes passando.
- `grep -rniE "equilibrad|balanced meal"` em `src/i18n`, `app`, `src/features` e `src/ui` não acha mais nada.

Não subi o app nem usei o `agent-browser`.

## A verificar no `/test`

- **Item 1, pilha de um item.** No `pnpm web`, faça o questionário até `/journey-summary`, recarregue a página e toque em
  "Começar hoje". Deve abrir `/contract` sem "The action 'POP_TO_TOP' was not handled by any navigator" no console. O
  controle negativo é o mesmo caminho no snapshot `04-findings-sweep`, que deve mostrar o aviso.
- **Item 1, caminho normal.** Questionário, revisão do plano, resumo e confirmar, sem reload, deve levar ao contrato.
- **Item 2.** Com `balanced_meal` no plano (semente por backup se o questionário não a trouxer), abra
  `/quest/balanced_meal` e confira a frase nova em pt-BR e en, em 390 × 844 e 375 × 667, sem corte. Uma quest de outro
  vício, como `no_alcohol`, mantém a frase antiga.

## Decisões em aberto e pendências

Nenhuma decisão em aberto. Os achados A1 e A2 do plano ficam como estão. Nenhuma pendência manual nova.
