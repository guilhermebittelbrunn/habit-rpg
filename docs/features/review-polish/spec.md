---
id: review-polish
title: Revisão semanal no visual do protótipo
status: done
roadmap: F4
value: baixo
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [weekly-review]
contends_on: [src/ui/index.ts]
feature: review-polish
updated: 2026-11-11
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
  manter, pausar, trocar e remover (`ReviewResultCard.tsx:51`); motor em
  `src/engine/progression/review.ts:254` (nota de gosto) e `:258` (abaixo de 25%).
- O registro de cenas está todo em `null` até a `quest-card-scenes`; sem ela, a faixa da cena não aparece e
  o card fica liso.
- **Lacuna:** abertura separada, cena por quest e a folha da quest em risco.

## Proposta — corte mínimo

- [x] A revisão abre numa tela de abertura com a semana que fechou, a conclusão e quantas decisões há.
- [x] Cada quest aparece com a faixa da cena, a conclusão da semana, o resultado e as duas notas.
- [x] Uma quest abaixo de 25% por 2 semanas (ou com nota de gosto ≤ 2 por 2 semanas) aparece como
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

- A folha vem da `today-visual`. Se esta spec vier antes, a folha nasce aqui e a outra reaproveita; nesse
  caso ela entra no barril `src/ui/index.ts`, por isso o `contends_on`.
- A cena de cada quest depende da `quest-card-scenes`. Sem ela, o corte entrega tudo menos a faixa da cena.
- O artboard `ReviewIntro` diz "Se deixar para depois, um aviso fica na Hoje até você revisar". O app só
  deixa adiar no dia seguinte ao fim da semana, e só durante a sessão (`src/engine/progression/pending.ts:50`;
  decisão provisória do plano da `weekly-review`). O texto da abertura segue o que o app faz, não o artboard,
  até essa regra ser decidida (pergunta abaixo).
- A contagem de decisões na abertura não fecha antes das notas: a regra do gosto (2 ou menos por duas
  semanas) depende da nota desta semana. A abertura conta só as quests abaixo de 25%.

## Sinais de pronto

- Uma quest com 20% em duas semanas seguidas abre a folha de decisão, e a escolha aparece no resultado.

## Perguntas em aberto

- A revisão pode ser adiada até você revisar, com aviso na Hoje, como no artboard `ReviewIntro`? Hoje o
  adiamento vale só no dia seguinte ao fim da semana. É regra do motor e não está no PRODUCT-SPEC. —
  **recomendação:** manter a regra atual nesta spec e decidir à parte; o texto da abertura acompanha o
  código.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Abertura com a semana, a conclusão e o número de decisões: `app/review/index.tsx:54` a `:59`.
- Cada quest com a faixa da cena, a conclusão, o resultado e as duas notas: `src/features/review/ReviewQuestCard.tsx:46` a `:87`.
- Decisões no topo com a folha de pausar, trocar, remover ou manter: `DecisionList` em `app/review/result.tsx:99`, folha em `src/features/review/DecisionSheet.tsx:53`.
