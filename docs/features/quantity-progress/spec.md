---
id: quantity-progress
title: Progresso parcial em quests de quantidade
status: done
roadmap: F3
value: médio
effort: M
area: [engine, data, ui, app, i18n]
expo_go: sim
depends_on: [today-screen]
contends_on: [src/engine/types.ts, src/engine/constants.ts, src/data/migrations/index.ts]
feature: quantity-progress
updated: 2026-11-13
---

# Progresso parcial em quests de quantidade

## Situação

Beber 2 L de água acontece ao longo do dia, mas o app só aceita "feito" ou "não feito". Na prática, você
marca no fim do dia, de memória, ou esquece. O protótipo mostra a água com um botão de +250 ml e uma barra
que enche até a meta. A quest se conclui sozinha quando a barra chega ao fim.

## Origem

- `PRODUCT-SPEC.md` § Catálogo de quests: metas em quantidade (`agua` 2 L → 2,5 L; `passos`; `leitura`
  em páginas). No código os ids são `water`, `steps` e `reading`.
- `PRODUCT-SPEC.md` § XP, atributos e níveis: 25 XP por quest concluída.

## O que já existe no repo

- A conclusão é binária no motor e no banco: `CompletionRecord` (`src/engine/types.ts:369`) e a tabela
  `completions` (`src/data/migrations/0004_progress.ts:12`) só guardam se a conclusão foi a mínima.
- O catálogo já tem a meta numérica de cada quest: `water` vai de 2 a 2,5 L, com versão mínima de 0,25 L
  (`src/engine/catalog/quests.ts:14` a `:24`).
- A Hoje antes do Dia 1 mostra as quests do Dia 1 sem edição (`editable={false}` em
  `app/(tabs)/today.tsx:205`, desde a `journey-summary`). O botão de incremento precisa respeitar esse estado.
- **Lacuna:** registro parcial, regra de conclusão por quantidade e a barra no card.

## Proposta — corte mínimo

- [x] Na quest de água, cada toque soma um incremento fixo e a barra do card mostra quanto falta.
- [x] Ao chegar à meta do dia, a quest conta como concluída, com o XP normal.
- [x] Desfazer tira o último incremento.

### Telas

- `TodayStates`: card de água com +250 ml.

### Fora do corte

- Passos: o Apple Health preenche sozinho (`native-healthkit`).
- Outras quests de quantidade (páginas, minutos): só se a água funcionar bem.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | regra de conclusão por quantidade e incremento por quest |
| `data` | quantidade registrada por quest e dia (migration nova) |
| `ui` | barra e botão de incremento no card |
| `app` | ação de somar e desfazer |
| `i18n` | unidades e rótulo do botão |

## Riscos e trade-offs

- A regra entrou no PRODUCT-SPEC em 2026-11-11 (§ Catálogo de quests › Quests de quantidade). A spec pode
  ir ao `/analyze`.
- A última migration é a `0007` (`src/data/migrations/0007_commitment.ts`), e o backup está no formato 7.
- O backup precisa levar a quantidade nova, o que toca `src/data/backup/` (formato e validação) além das
  três entradas do `contends_on`.

## Sinais de pronto

- Oito toques de +250 ml concluem a água de 2 L e somam 25 XP uma vez.

## Perguntas em aberto

Decidido em 2026-11-11 e escrito no PRODUCT-SPEC (§ Catálogo de quests › Quests de quantidade):

- Quantidade parcial não vale XP; só a meta cheia conta.
- Incremento de 250 ml só na água; as outras quests de quantidade ficam com conclusão única.
- Um passo de 250 ml cumpre a versão mínima da água.
- Na F9, vale o maior entre o total marcado à mão e o lido do Apple Health.

## Notas da auditoria

- 2026-11-12: a implementação no working tree (feature `quantity-progress`, ainda sem commit) não mexeu em
  `app/(tabs)/today.tsx`: a lista da Hoje já desliga a edição antes do Dia 1. Mexeu em
  `src/engine/constants.ts` (`AMOUNT_STEP_BY_QUEST`). O `contends_on` foi corrigido para os arquivos
  compartilhados que ela de fato edita. Também mexeu, fora do `contends_on`, em `src/data/backup/`,
  `src/features/today/` (`TodayQuestList.tsx`, `useQuestActions.ts`, `useQuestText.ts`,
  `useTodayQuests.ts`), `src/features/quest/useQuestDetail.ts` e `src/ui/components/` (`QuestCard.tsx`,
  `ChainCard.tsx`, `QuestControls.tsx`, `ProgressBar.tsx`).
- 2026-11-13: o corte está no working tree, sem commit nem merge. O `/test` não reprovou nenhum critério e
  deixou um 🔒, a migration `0008` no iPhone (QP-P1). Decisões que seguem com você: RV-D1 (o check de uma água
  feita tira um passo e só desfaz a conclusão quando o total cai abaixo da meta; o `/test` mediu 5 toques para
  desfazer quando a meta caiu depois dos toques, e a recomendação é desfazer sempre) e QP-Q6 (texto proposto ao
  PRODUCT-SPEC § Catálogo › Quests de quantidade sobre desfazer abaixo da meta). Achados baixos: A1 (a linha
  "Versão mínima…" quebra em até 4 linhas na sequência a 375 pt, junto com o RV-D1) e A2 (o total antigo
  aparece durante a celebração). A `0009` da `milestones-phases` depende da `0008` desta spec, então esta vem
  antes no plano de commits.
- 2026-11-13, depois do merge: o corte entrou em `main` pela PR #5 (`0d05e1a`). Conferido no código: cada toque soma
  0,25 L (`AMOUNT_STEP_BY_QUEST`, `src/engine/constants.ts:324`, lido por `planAmountChange`,
  `src/engine/progression/amount.ts:50`). A barra e os botões ficam no card (`src/ui/components/QuestCard.tsx:104` e
  `:106`), ligados na Hoje (`src/features/today/TodayQuestList.tsx:111` e `:122`). O toque que alcança a meta
  conclui pelo caminho normal do XP (`src/features/today/useQuestActions.ts:206`), e o "−" tira um passo
  (`amount.ts:69`). A quantidade fica na tabela `quest_amounts` (`src/data/migrations/0008_quest_amounts.ts:8`) e
  vai no backup (`src/data/backup/schema.ts:225`). A RV-D1 e a QP-Q6 continuam com você e não mudam o corte. Spec
  arquivada.
