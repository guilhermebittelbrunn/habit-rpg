---
id: quantity-progress
title: Progresso parcial em quests de quantidade
status: approved
roadmap: F3
value: médio
effort: M
area: [engine, data, ui, app, i18n]
expo_go: sim
depends_on: [today-screen]
contends_on: [src/engine/types.ts, src/data/migrations/index.ts, app/(tabs)/today.tsx]
feature: -
updated: 2026-11-10
---

# Progresso parcial em quests de quantidade

## Situação

Beber 2 L de água acontece ao longo do dia, mas o app só aceita "feito" ou "não feito". Na prática, você
marca no fim do dia, de memória, ou esquece. O protótipo mostra a água com um botão de +250 ml e uma barra
que enche até a meta. A quest se conclui sozinha quando a barra chega ao fim.

## Origem

- `PRODUCT-SPEC.md` § Catálogo de quests: metas em quantidade (`agua` 2 L → 2,5 L; `passos`; `leitura`
  em páginas).
- `PRODUCT-SPEC.md` § XP, atributos e níveis: 25 XP por quest concluída.

## O que já existe no repo

- A conclusão é binária no motor e no banco: não há quantidade registrada por quest e dia.
- O catálogo já tem a meta numérica de cada quest (`src/engine/catalog/quests.ts`).
- **Lacuna:** registro parcial, regra de conclusão por quantidade e a barra no card.

## Proposta — corte mínimo

- [ ] Na quest de água, cada toque soma um incremento fixo e a barra do card mostra quanto falta.
- [ ] Ao chegar à meta do dia, a quest conta como concluída, com o XP normal.
- [ ] Desfazer tira o último incremento.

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

- Regra nova: o PRODUCT-SPEC não define incremento nem se a quantidade parcial vale algo. Precisa entrar
  lá antes do `/analyze`.
- O backup precisa levar a quantidade nova.

## Sinais de pronto

- Oito toques de +250 ml concluem a água de 2 L e somam 25 XP uma vez.

## Perguntas em aberto

- Quantidade parcial vale XP proporcional? — **recomendação:** não; só a meta cheia conta, como hoje.
- Qual incremento por quest? — **recomendação:** 250 ml na água; as demais ficam fora do corte.
- A versão mínima da água (1 copo) conta como mínima no modo dia difícil? — **recomendação:** sim, um
  incremento cumpre a mínima.
