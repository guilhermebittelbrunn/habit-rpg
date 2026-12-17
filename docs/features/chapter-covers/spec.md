---
id: chapter-covers
title: Capítulos da revisão semanal
status: done
roadmap: F4
value: baixo
effort: P
area: [assets, ui, app, i18n]
expo_go: sim
depends_on: [companion]
contends_on: [src/features/review/reviewScene.ts, src/features/milestones/phaseScene.ts]
feature: chapter-covers
updated: 2026-11-18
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
- Desde a PR #10 (`0ac7195`), a abertura da revisão mostra a Brasa dormindo no caderno (`companion_notebook`); sem
  ela, a `review_intro`; sem as duas, a cena de `plan_day` (`reviewIntroScene`, `src/features/review/reviewScene.ts:19`,
  chamada em `app/review/index.tsx:35`). A "arte atual" do último item do corte passa a ser essa cadeia. A tela do Dia
  66 escolhe a cena em `src/features/milestones/phaseScene.ts:31` (`cycle_end`, com fallback). Nota da auditoria de
  2026-11-18, que também trocou o `contends_on` vazio por esses dois arquivos.
- São 10 revisões por ciclo: a da semana 10 abre depois do Dia 66 (`docs/SCREENS.md:215`). A revisão da semana 10 e a
  tela do Dia 66 caem no mesmo capítulo.
- **Lacuna:** capítulo por semana, títulos no i18n e as capas no app.

## Proposta — corte mínimo

- [x] A abertura da revisão da semana N mostra a capa do capítulo N, com "Capítulo N" e o título desenhados
      pelo app.
- [x] A tela do Dia 66 mostra o capítulo 10, e o começo do ciclo seguinte mostra o epílogo.
- [x] Títulos e frases ficam no i18n, em pt-BR e en.
- [x] Sem a capa de um capítulo, a abertura usa a arte atual.

Nota da auditoria de 2026-11-18 contra `main` (`f8afa7c`, PR #11), com o working tree limpo: os quatro itens estão no
código de `main`.

- Item 1: `storyChapter` (`src/engine/progression/chapters.ts:7`, teste em `src/engine/__tests__/chapters.test.ts`)
  leva a semana ao capítulo; `reviewChapter` (`src/features/review/reviewScene.ts:46`) é chamada em
  `app/review/index.tsx:38`. Com a capa, o rótulo é `review.opening.chapterEyebrow` ("Capítulo N · semana N fechou",
  `app/review/index.tsx:74`; `src/i18n/pt-BR.ts:230`), e o título e o corpo são os do capítulo (`:78` e `:79`).
- Item 2: `cycleEndChapterCover` (`src/features/milestones/phaseScene.ts:42`) entra em
  `src/features/milestones/CycleEndView.tsx:47`, com o rótulo "Capítulo 10 · Harmonia"
  (`milestones.cycleEnd.chapterEyebrow`, `src/i18n/pt-BR.ts:1315`). O epílogo aparece no topo do contrato quando a
  navegação vem de "Começar o próximo ciclo" (`app/(onboarding)/contract.tsx:28`, com o `from=cycle` de
  `src/features/milestones/useStartNextCycle.ts:24`).
- Item 3: árvore `chapters` com 11 entradas de título e frase em `src/i18n/pt-BR.ts:1569` e `src/i18n/en.ts:1564`;
  teste em `src/i18n/__tests__/chapterTexts.test.ts`.
- Item 4: `chapterCoverOrNull` (`src/features/illustrations/chapterArt.ts:85`) devolve `null` sem a arte; aí a revisão
  volta à `reviewIntroScene()` (`app/review/index.tsx:39`) e o fim do ciclo à `cycleEndScene()` (`CycleEndView.tsx:48`),
  com o texto de antes. Teste em `src/features/illustrations/__tests__/chapterArt.test.ts`.

O `/test` fechou com 15 ✅, 0 ❌ e 1 🔒 (`docs/features/chapter-covers/test/criterios-aceite.md:108`: `Image` nativo,
recorte real e VoiceOver). A spec foi para `done` com esse 🔒 aberto porque ele não é item do corte. A
`language-toggle-fix` segue `in-progress` por um motivo diferente: lá o roteiro do iPhone está escrito no próprio corte.
As specs da PR #10 (`wake-anchor`, `closed-days`, `companion`) foram arquivadas do mesmo jeito, com os roteiros do
iPhone no `docs/PENDING.md`. O roteiro desta está em `docs/PENDING.md:718`.

Deriva, conferida em `main`:

- A spec não listava o motor no impacto por camada. A implementação pôs a conta semana → capítulo no motor
  (`storyChapter`, `LAST_STORY_CHAPTER` em `src/engine/constants.ts:423`, `STORY_CHAPTERS` em `src/engine/types.ts:943`),
  decisão D7 do plano. A spec estava incompleta.
- A capa não fica atrás do texto: ocupa o espaço livre acima dele (`ChapterCover`, `src/ui/components/ChapterCover.tsx`),
  decisão D2 do plano, para não repetir o C9 da `companion`. Isso resolve o risco que a spec apontou.
- No fim do ciclo, o título e o corpo continuam os do ciclo; o capítulo 10 aparece só no rótulo (D5).
- O epílogo só aparece pelo "Começar o próximo ciclo"; refazer o questionário no fim do ciclo não o mostra (D1, P3).
- As proporções da seção "O que já existe" estavam aproximadas: a capa 5 tem 455 × 300 e o epílogo, 470 × 600
  (`CHAPTER_ART_ASPECT_RATIO`, `chapterArt.ts:40`).
- No iPhone SE, a semana 9 mostra o rosto e deixa a raposa fora do quadro (foco y 0,1, `chapterArt.ts:65`), por decisão
  registrada no `review.md` da rodada 2.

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
- As capas de 1 a 8 são paisagem, como a `companion_notebook`. O `/test` da `companion` mediu que, na abertura da
  revisão, a cena paisagem ocupa a altura da tela e o texto da metade de baixo cobre o assunto: a 375 × 667 sobraram
  só as pontas das orelhas da raposa (C9, `docs/features/companion/test/report.md:111`). Na capa 2, por exemplo, a
  raposa está no canto de baixo à direita. O `/analyze` precisa decidir o enquadramento das capas antes de reaproveitar
  o da abertura atual.
- O começo do ciclo seguinte não tem tela própria hoje: o "Começar o próximo ciclo" leva ao `Contract`
  (`docs/SCREENS.md:231`). O epílogo precisa de lugar, e não há artboard para ele.

## Sinais de pronto

- A revisão da semana 3 abre com "Capítulo 3" e a capa 3, nos dois idiomas.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- Títulos: 1 Despertar · 2 Força · 3 Respiro · 4 Liberdade · 5 Disciplina · 6 Equilíbrio · 7 Propósito ·
  8 Transformação · 9 Conquista · 10 Harmonia · Epílogo. As frases de cada capítulo saem no `/analyze`, nos
  dois idiomas.
- A `companion` roda antes, para a raposa estar no Perfil desde o Dia 1. A auditoria de 2026-11-16 levou essa
  ordem ao `depends_on`, que estava vazio, para o cálculo dos lotes não pôr esta spec na frente da `companion`.
