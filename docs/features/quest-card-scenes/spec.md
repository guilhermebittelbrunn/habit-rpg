---
id: quest-card-scenes
title: Card de quest com a cena inteira
status: done
roadmap: F8
value: alto
effort: M
area: [assets, ui, app]
expo_go: sim
depends_on: [illustrations]
contends_on: [src/ui/index.ts, src/ui/tokens.ts, app/(tabs)/today.tsx]
feature: quest-card-scenes
updated: 2026-11-11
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
- `src/ui/components/Scene.tsx:71` e `:75`: `SceneBanner`, uma faixa com altura calculada por
  `QUEST_SCENE_ASPECT_RATIO` (`src/ui/tokens.ts:76`, valor 2,5).
- `src/ui/components/QuestCard.tsx` e `app/(tabs)/today.tsx:208`: o card atual, com a faixa no topo e os
  botões Concluir e Pular embaixo, em largura cheia.
- `docs/design/scenes/`: as 32 cenas 3:2, com o nome do id da quest no catálogo, a folha do personagem
  (`character-sheet.webp`), a cena `celebration.webp` e, em `onboarding/`, as 4 telas 9:16 com o nome usado
  em `ONBOARDING_SCENE_NAMES`. Medido em 2026-11-11: a maior cena de quest tem 62 KB (limite de 100 KB) e as
  telas do onboarding ficam entre 154 e 187 KB (limite de 250 KB).
- `docs/design/README.md` § Cenas: ponto de foco definido para 13 cenas; para as outras 19 o README manda
  partir de "centro, 30%". O README dá `morning_sunlight` em "62%, 30%", e o artboard `Main` usa
  `center 25%`. Vale o README.
- **Lacuna:** as cenas no app, o formato 3:2 com ponto de foco e o card em tela cheia.

## Proposta — corte mínimo

- [x] As 32 cenas aparecem nos cards das quests correspondentes, sem passar do limite de peso.
- [x] As 4 telas do onboarding ganham a ilustração de fundo pelo registro que já existe.
- [x] O card mostra a cena no fundo inteiro, recortada pelo ponto de foco de cada quest, com o véu escuro
      da esquerda e da base.
- [x] Nome da quest, âncora, frequência e dificuldade ficam embaixo à esquerda; o streak fica num selo no
      canto de cima.
- [x] Concluir vira um botão quadrado de 48 pt embaixo à direita. Quest feita fica em tons de cinza.
- [x] Quest sem cena continua com o card liso, sem buraco nem erro.

### Telas

- `Main`: o card de quest.
- `QuestDetail`: o mesmo arquivo de cena serve ao topo da tela (entrega na `quest-detail`).

### Fora do corte

- Animação do check e do +25 XP: `today-visual`.
- Espelhar a cena (`docs/design/art-prompts.md` pede `stretching`, `prepare_tomorrow` e `breathing`
  espelhadas no card): só se o recorte ficar ruim sem isso.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | 32 cenas em `assets/illustrations/quests/` e 4 em `assets/illustrations/onboarding/` |
| `ui` | card com cena de fundo, ponto de foco por cena, proporção 3:2 no lugar de 2,5:1 |
| `app` | registro de cenas preenchido e o card novo na Hoje |
| `i18n` | rótulo de acessibilidade da cena, se ainda não houver |

## Riscos e trade-offs

- O 2,5:1 está escrito no PRODUCT-SPEC § Ilustrações, no `QUEST_SCENE_ASPECT_RATIO` (`src/ui/tokens.ts:76`)
  e no `assets/README.md` (tabela de formatos e prompt). Os três passam para 3:2. O teste do registro
  (`src/features/illustrations/__tests__/scenes.test.ts`) não confere proporção, só nome, extensão, peso e
  cobertura, então não precisa mudar por causa do formato.
- Texto sobre imagem: o véu precisa garantir leitura nas cenas mais claras (`morning_sunlight`).
- Pular sai do card. Até a `today-visual` entregar a folha de pular, ele precisa continuar acessível em
  algum lugar.

- `depends_on: [illustrations]`: o que esta spec usa da `illustrations` (`Scene.tsx`, o registro e o teste
  dele) está em `main` desde a PR #2. O que falta da `illustrations` é o primeiro item do corte daqui, então a
  dependência não bloqueia; as duas fecham juntas (auditoria de 2026-11-11).

## Sinais de pronto

- Na Hoje, Flexões mostra a cena da flexão no card inteiro, com o personagem visível à direita.
- Uma quest sem cena aparece lisa, sem erro.
- O `pnpm test` passa com as 36 imagens registradas.

## Perguntas em aberto

- Formato 3:2 com ponto de foco: decidido em 2026-11-11 e escrito no PRODUCT-SPEC § Ilustrações.
- Onde fica Pular até a `today-visual`? — **recomendação:** no detalhe da quest, se a `quest-detail` vier
  antes; senão, um toque longo no card.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Cenas no card: o registro `QUEST_SCENES` (`src/features/illustrations/scenes.ts:65`) importa as 32 cenas de `assets/illustrations/quests/`, e o limite de peso está em `scenes.ts:50` a `:52`, com teste em `src/features/illustrations/__tests__/scenes.test.ts`.
- Onboarding: `onboardingScene(...)` em `app/(onboarding)/questions.tsx:83`, `health.tsx:27`, `result.tsx:35`, `if-then.tsx:29` e `plan-review.tsx:63`.
- Cena recortada por ponto de foco com véu: `coverFrame` (`src/ui/sceneFrame.ts:20`) usado em `src/ui/components/Scene.tsx:61`; `QuestCard` monta cena e véu em `src/ui/components/QuestCard.tsx:68` a `:77`.
- Selo de streak no topo (`QuestCard.tsx:79`), botão de 48 pt (`QUEST_CHECK_SIZE`, `src/ui/tokens.ts:89`), quest feita em cinza (`Scene.tsx:82`, `mixBlendMode: "saturation"` em `:241`).
- Sem cena ou com falha de carga, o card fica liso (`QuestCard.tsx:63`).

Deriva, com a spec errada num ponto: o card não mostra a dificuldade. Nenhuma regra do PRODUCT-SPEC define dificuldade de quest, e a linha de baixo mostra meta, XP, frequência e estado (`src/features/today/useQuestText.ts:93`). Decisão D252 e pergunta Q95 do plano da feature; se quiser a dificuldade, ela entra primeiro como regra no PRODUCT-SPEC.
