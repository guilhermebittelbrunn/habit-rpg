---
id: quest-card-scenes
title: Card de quest com a cena inteira
status: approved
roadmap: F8
value: alto
effort: M
area: [assets, ui, app]
expo_go: sim
depends_on: [illustrations]
contends_on: [src/ui/index.ts, src/ui/tokens.ts]
feature: -
updated: 2026-11-10
---

# Card de quest com a cena inteira

## Situação

As 32 cenas anime e as 4 telas do onboarding já existem, mas o app não mostra nenhuma: o registro de cenas está todo em
`null` e o card usa uma faixa de imagem no topo, em 2,5:1. O protótipo troca isso por um card em que a
cena ocupa o fundo inteiro, com um véu escuro por cima e o texto embaixo. Esta fatia põe as cenas no app e
deixa o card com a cara do protótipo, que é o que tira a aparência de lista de tarefas.

## Origem

- `PRODUCT-SPEC.md` § Ilustrações: guia de estilo, regras e lista da v1.
- `docs/design/README.md` § Cenas: formato 3:2 e ponto de foco por quest.
- `docs/design/art-prompts.md`: composição das cenas (personagem à direita, esquerda e base escuras).

## O que já existe no repo

- `src/features/illustrations/scenes.ts:13`: registro `QUEST_SCENES`, com as 32 quests em `null`, e os
  limites de peso (`:9`, `:10`).
- `src/ui/components/Scene.tsx:69` e `:75`: `SceneBanner`, uma faixa com altura calculada por
  `QUEST_SCENE_ASPECT_RATIO` (`src/ui/tokens.ts:76`, valor 2,5).
- `src/ui/components/QuestCard.tsx` e `app/(tabs)/today.tsx:208`: o card atual, com a faixa no topo e os
  botões Concluir e Pular embaixo, em largura cheia.
- `docs/design/scenes/`: as 32 cenas 3:2, com o nome do id da quest no catálogo, a folha do personagem e,
  em `onboarding/`, as 4 telas 9:16 com o nome usado em `ONBOARDING_SCENE_NAMES`.
- **Lacuna:** as cenas no app, o formato 3:2 com ponto de foco e o card em tela cheia.

## Proposta — corte mínimo

- [ ] As 32 cenas aparecem nos cards das quests correspondentes, sem passar do limite de peso.
- [ ] As 4 telas do onboarding ganham a ilustração de fundo pelo registro que já existe.
- [ ] O card mostra a cena no fundo inteiro, recortada pelo ponto de foco de cada quest, com o véu escuro
      da esquerda e da base.
- [ ] Nome da quest, âncora, frequência e dificuldade ficam embaixo à esquerda; o streak fica num selo no
      canto de cima.
- [ ] Concluir vira um botão quadrado de 48 pt embaixo à direita. Quest feita fica em tons de cinza.
- [ ] Quest sem cena continua com o card liso, sem buraco nem erro.

### Telas

- `Main`: o card de quest.
- `QuestDetail`: o mesmo arquivo de cena serve ao topo da tela (entrega na `quest-detail`).

### Fora do corte

- Animação do check e do +25 XP: `today-visual`.
- Espelhar a cena (o protótipo do design system espelha `stretching`, `prepare_tomorrow` e `breathing`):
  só se o recorte ficar ruim sem isso.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | 32 cenas em `assets/illustrations/quests/` e 4 em `assets/illustrations/onboarding/` |
| `ui` | card com cena de fundo, ponto de foco por cena, proporção 3:2 no lugar de 2,5:1 |
| `app` | registro de cenas preenchido e o card novo na Hoje |
| `i18n` | rótulo de acessibilidade da cena, se ainda não houver |

## Riscos e trade-offs

- O teste de assets de hoje valida o formato 2,5:1 do PRODUCT-SPEC. Ele precisa aceitar 3:2, e o
  PRODUCT-SPEC precisa mudar junto (pergunta abaixo).
- Texto sobre imagem: o véu precisa garantir leitura nas cenas mais claras (`morning_sunlight`).
- Pular sai do card. Até a `today-visual` entregar a folha de pular, ele precisa continuar acessível em
  algum lugar.

## Sinais de pronto

- Na Hoje, Flexões mostra a cena da flexão no card inteiro, com o personagem visível à direita.
- Uma quest sem cena aparece lisa, sem erro.
- O `pnpm test` passa com as 36 imagens registradas.

## Perguntas em aberto

- Mudar o PRODUCT-SPEC § Ilustrações de "card de quest 2,5:1" para "cena 3:2, recortada no card por um
  ponto de foco"? — **recomendação:** sim. É o formato que as cenas prontas já têm, e o mesmo arquivo
  serve ao card e ao detalhe.
- Onde fica Pular até a `today-visual`? — **recomendação:** no detalhe da quest, se a `quest-detail` vier
  antes; senão, um toque longo no card.
