---
id: chapter-covers
title: Capítulos da revisão semanal
status: approved
roadmap: F4
value: baixo
effort: P
area: [assets, ui, app, i18n]
expo_go: sim
depends_on: [companion]
contends_on: []
feature: -
updated: 2026-11-16
---

# Capítulos da revisão semanal

## Situação

A revisão semanal abre sempre com a mesma arte. Ao longo de 10 semanas isso vira rotina, e a semana fechada
não parece um marco. Esta fatia dá a cada semana um capítulo, com título e capa próprios, e transforma os 66
dias numa história curta do personagem e do companheiro.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Revisão no fim de cada semana do programa.
- `PRODUCT-SPEC.md` § Fases dos 66 dias (Dia 66 e ciclo seguinte).

## O que já existe no repo

- `src/features/review/reviewScene.ts`: arte da abertura da revisão (`review_intro`, com fallback).
- `docs/design/scenes/rpg/`: 11 capas, `chapter_1` a `chapter_10` e `chapter_epilogue`. O gerador escreveu
  título e frase dentro de cada capa; os arquivos daqui são recortes sem texto. As capas de 1 a 8 são
  horizontais (580 × 340 e 580 × 300); as de 9, 10 e o epílogo, verticais (470 × 580).
- **Lacuna:** capítulo por semana, títulos no i18n e as capas no app.

## Proposta — corte mínimo

- [ ] A abertura da revisão da semana N mostra a capa do capítulo N, com "Capítulo N" e o título desenhados
      pelo app.
- [ ] A tela do Dia 66 mostra o capítulo 10, e o começo do ciclo seguinte mostra o epílogo.
- [ ] Títulos e frases ficam no i18n, em pt-BR e en.
- [ ] Sem a capa de um capítulo, a abertura usa a arte atual.

### Telas

- `ReviewIntro`: capa e título do capítulo.
- `CycleEnd`: capítulo 10.

### Fora do corte

- Galeria de capítulos já vividos.
- Capítulos para o ciclo 2 em diante, que repetem os do ciclo 1.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | 11 capas em `assets/illustrations/` |
| `ui` | título de capítulo sobre a capa |
| `app` | escolha da capa pela semana na abertura da revisão e no Dia 66 |
| `i18n` | 11 títulos e 11 frases |

## Riscos e trade-offs

- As capas têm duas proporções. A abertura recorta pelo ponto de foco, como as cenas de quest.
- Os títulos que o gerador escreveu batem de frente com os nomes das fases: "Construção" e "Consolidação"
  aparecem nos capítulos 2 e 3, quando a fase de construção só começa no Dia 22 (semana 4).

## Sinais de pronto

- A revisão da semana 3 abre com "Capítulo 3" e a capa 3, nos dois idiomas.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- Títulos: 1 Despertar · 2 Força · 3 Respiro · 4 Liberdade · 5 Disciplina · 6 Equilíbrio · 7 Propósito ·
  8 Transformação · 9 Conquista · 10 Harmonia · Epílogo. As frases de cada capítulo saem no `/analyze`, nos
  dois idiomas.
- A `companion` roda antes, para a raposa estar no Perfil desde o Dia 1. A auditoria de 2026-11-16 levou essa
  ordem ao `depends_on`, que estava vazio, para o cálculo dos lotes não pôr esta spec na frente da `companion`.
