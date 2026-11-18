---
id: journey-map
title: Mapa da jornada dos 66 dias
status: done
roadmap: F5
value: médio
effort: P
area: [assets, ui, app, i18n]
expo_go: sim
depends_on: []
contends_on: []
feature: journey-map
updated: 2026-11-17
---

# Mapa da jornada dos 66 dias

## Situação

O Insight mostra a fase atual como texto, ao lado de "Dia N de 66". As três fases (fundação, construção e
consolidação) são o esqueleto do programa, mas não têm lugar visual. Esta fatia transforma as fases em três
regiões de um mapa, com o personagem marcando onde você está.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias (inclusive "a fase atual aparece no
  Insight").

## O que já existe no repo

- `src/features/insight/useInsight.ts:60`: dia do programa e fase atual (`programPhase`).
- O retrato do personagem por faixa de nível (`characterAvatar` em `src/features/illustrations/scenes.ts`).
- `docs/design/scenes/rpg/`: `map_foundation` (vertical, 1024 × 1536), `map_building` e `map_consolidation`
  (horizontais, 1536 × 1024). Cada uma tem a trilha luminosa da região. As três não se encaixam numa
  rolagem contínua: o gerador fez duas na horizontal.
- **Lacuna:** a apresentação da jornada e as três artes no app.

## Proposta — corte mínimo

- [x] O Insight ganha um card "Jornada" com a arte da região atual, o nome da fase e o progresso dentro
      dela (por exemplo, "Dia 30 · 9 de 23 dias da construção").
- [x] O retrato do personagem aparece sobre a arte, como marcador.
- [x] Tocar no card abre a jornada inteira: as três regiões em sequência, a atual destacada, as passadas com
      selo de concluída e as futuras escurecidas.
- [x] As três artes entram no app recomprimidas, com até 250 KB cada.

Nota da auditoria incremental de 2026-11-17 (branch `guilhermebittelbrunn/cycle-command-v3`, sem commit; `origin/main` continua em `04d9666`): os quatro itens estão no código do working tree. O card fica no topo do Insight
(`app/(tabs)/insight.tsx:45`), com o progresso de `journeyView` (`src/engine/progression/phases.ts:76`, lido em
`src/features/journey/loadJourney.ts:20`) e o retrato como marcador (`src/features/journey/JourneyMarker.tsx:11`).
Tocar abre `app/journey.tsx`. As três artes têm de 164 a 199 KB (`assets/illustrations/journey/`). A feature passou
por analyze, develop, review e test sem falha (`docs/features/journey-map/STATE.md`). Para fechar falta o merge em
`main`; o JM-P1 do iPhone (`docs/PENDING.md:620`) não bloqueia.

Nota da auditoria de 2026-11-17 contra `main` (`fac903a`, PR #9, com o working tree limpo): conferi de novo os quatro itens no código de `main`, nas mesmas linhas da nota acima; a rota `journey` está registrada em `app/_layout.tsx:51`. A spec passa a `done` e fica arquivada com a feature. O roteiro JM-P1 do iPhone (`docs/PENDING.md:620`) segue aberto e não faz parte do corte.

### Telas

- `Insight`: card da jornada. Ainda sem artboard; o protótipo precisa ganhar o card e a tela.

### Fora do corte

- Marcador que anda pela trilha desenhada na imagem: exigiria mapear pontos em cada arte.
- Mapa do ciclo 2 com regiões novas.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | três artes de região |
| `ui` | card com imagem, marcador e barra de progresso; lista de regiões |
| `app` | card no Insight e a tela da jornada |
| `i18n` | nomes das regiões e texto do progresso |

## Riscos e trade-offs

- As artes têm proporções diferentes. Cada região vira um card próprio, recortado por um ponto de foco,
  como as cenas de quest.
- Peso: as artes originais têm cerca de 400 KB. Elas precisam de redução de tamanho e de qualidade para caber
  no limite.

## Sinais de pronto

- No Dia 30, o card mostra a região da construção com 9 de 23 dias.
- No Dia 50, a jornada mostra fundação e construção concluídas e a consolidação destacada.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- O card fica no topo do Insight, acima do radar.
- O mapa não é refeito em trechos verticais neste corte.
