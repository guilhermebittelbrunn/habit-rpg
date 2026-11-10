---
id: review-polish
title: Revisão semanal no visual do protótipo
status: approved
roadmap: F4
value: baixo
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [weekly-review]
contends_on: []
feature: -
updated: 2026-11-10
---

# Revisão semanal no visual do protótipo

## Situação

A revisão funciona: notas, resultado por quest, sugestão e decisão sobre quest em risco. O que falta é a
forma. A abertura e as notas estão na mesma tela, e a decisão sobre uma quest em risco é um conjunto de
chips perdido no card do resultado. O protótipo separa a abertura, mostra a cena de cada quest e trata a
quest em risco numa folha que explica o motivo.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação: tabela de revisão, nota de automaticidade.
- `PRODUCT-SPEC.md` § Recursos extras do motor: nota de gosto.
- `KNOWLEDGE-BASE.md` KB-5, KB-7.

## O que já existe no repo

- `app/review/index.tsx`: abertura, "deixar para depois" (`:44`) e notas 1–10 e 1–5 (`ReviewNotesCard`).
- `app/review/result.tsx` e `src/features/review/ReviewResultCard.tsx`: resultado por quest, chips de
  pausar, trocar e remover; motor em `src/engine/progression/review.ts:254`.
- **Lacuna:** abertura separada, cena por quest e a folha da quest em risco.

## Proposta — corte mínimo

- [ ] A revisão abre numa tela de abertura com a semana que fechou, a conclusão e quantas decisões há.
- [ ] Cada quest aparece com a faixa da cena, a conclusão da semana, o resultado e as duas notas.
- [ ] Uma quest abaixo de 25% por 2 semanas (ou com nota de gosto ≤ 2 por 2 semanas) aparece como
      "1 decisão" no topo; tocar abre a folha com pausar, trocar, remover ou manter.

### Telas

- `ReviewIntro`
- `WeeklyReview`
- `LowQuest`

### Fora do corte

- Tela de hábito formado: `celebrations`.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | reusa a folha da `today-visual` |
| `app` | abertura separada das notas, decisão em folha |
| `i18n` | `review.*` |

## Riscos e trade-offs

- A folha vem da `today-visual`. Se esta spec vier antes, a folha nasce aqui e a outra reaproveita.

## Sinais de pronto

- Uma quest com 20% em duas semanas seguidas abre a folha de decisão, e a escolha aparece no resultado.

## Perguntas em aberto

- Nenhuma.
