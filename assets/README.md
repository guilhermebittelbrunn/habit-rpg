# Assets

Ícones do app (`icon.png`, `favicon.png`) e as ilustrações. As fontes vêm dos pacotes `@expo-google-fonts`, não
desta pasta. Este arquivo trata das ilustrações: como gerar cada imagem, em que formato salvar e como ligar no app. A regra de onde elas vêm está no `docs/PRODUCT-SPEC.md`, § Ilustrações.

As 32 cenas de quest, as 5 telas do onboarding (com as boas-vindas), a cena de celebração, a folha do personagem, as 4
cenas de estado (dia difícil, resgate, dia completo e abertura da revisão), os 3 retratos de energia, o avatar, os 4
retratos de faixa de nível, os 8 retratos de classe, as 4 medalhas de streak e as 3 cenas de fase estão nesta pasta e ligados no registro `src/features/illustrations/scenes.ts`. Os originais ficam em `docs/design/scenes/`, e os prompts usados para gerá-los em `docs/design/art-prompts.md`. A cena de quest é 3:2: o card da Hoje a recorta em volta
de um ponto de foco por quest, definido em `QUEST_SCENE_FOCUS` no mesmo registro. Quest sem imagem, ou com imagem que
não carrega, fica com o card liso, e tela do onboarding sem imagem fica com o fundo escuro de sempre.

## Guia de estilo

- Ilustração de anime semi-realista, com traço limpo e sombreamento suave.
- Luz de fim de tarde ou de neon laranja. Fundos urbanos e internos: quarto, rua, academia, cozinha.
- Paleta com fundos quase pretos e quentes, destaques em laranja `#FC6A00` e creme `#EEE4D1`.
- Um personagem próprio, o avatar, desenhado primeiro numa folha de referência e repetido em todas as cenas.
- Espaço vazio e escuro do lado do texto. O app põe véu e vinheta por cima para o texto continuar legível.

## Regras

- Nada do app de referência entra como referência direta: nem imagem, nem ícone, nem enquadramento copiado.
- Nenhum prompt cita obra, personagem, estúdio ou artista. Descreva o estilo com palavras comuns.
- Nada de texto, letra, logo ou marca d'água dentro da imagem.

## Formatos e caminhos

| O quê | Proporção | Tamanho | Formato | Limite | Caminho |
|-------|-----------|---------|---------|--------|---------|
| Cena de quest (32) | 3:2 | 1200 × 800 px (`walk_run` tem 1200 × 800; as outras 31, cerca de 760 × 505) | WebP | 100 KB | `assets/illustrations/quests/<id>.webp` |
| Tela do onboarding (5) | 9:16 | 1080 × 1920 px (`welcome` tem 941 × 1672) | WebP | 250 KB | `assets/illustrations/onboarding/<tela>.webp` |
| Cena de celebração (1) | 3:2 | cerca de 760 × 505 px | WebP | 100 KB | `assets/illustrations/extras/celebration.webp` |
| Folha do personagem (1) | 1:1 | 1024 × 1024 px | WebP | 100 KB | `assets/illustrations/extras/character_sheet.webp` |
| Estado da Hoje e abertura da revisão (4) | 3:2 | cerca de 755 × 500 px | WebP | 100 KB | `assets/illustrations/extras/{hard_day,rescue,all_done,review_intro}.webp` |
| Retrato de energia (3) | 1:1 | cerca de 613 × 613 px | WebP | 100 KB | `assets/illustrations/extras/energy_{low,normal,high}.webp` |
| Retrato de faixa de nível (4) | 1:1 | cerca de 613 × 613 px | WebP | 100 KB | `assets/illustrations/extras/tier_<n>.webp` |
| Avatar (1) | 1:1 | cerca de 613 × 613 px | WebP | 100 KB | `assets/illustrations/extras/avatar.webp` |
| Retrato de classe (8) | 1:1 | cerca de 613 × 613 px | WebP | 100 KB | `assets/illustrations/extras/<tipo de reset>.webp` |
| Medalha de streak (4) | 1:1 | 616 × 616 px | WebP | 100 KB | `assets/illustrations/extras/streak_<dias>.webp` |
| Cena de fase e de fim de ciclo (3) | 3:2 | cerca de 755 × 500 px | WebP | 100 KB | `assets/illustrations/extras/{phase_foundation,phase_building,cycle_end}.webp` |
| Sombra de vício (16 de 22) | 1:1 | 612 × 612 px | WebP | 100 KB | `assets/illustrations/vices/vice_<vício>_<estágio>.webp` e `vice_relapse.webp` |
| Região do mapa da jornada (3) | 2:3 (fundação) e 3:2 | 800 × 1200 px e 1200 × 800 px | WebP | 250 KB | `assets/illustrations/journey/map_{foundation,building,consolidation}.webp` |
| Companheiro, retrato e espírito (4) | 1:1 | 612 × 612 px | WebP | 100 KB | `assets/illustrations/companion/companion_{kit,young,adult,spirit}.webp` |
| Companheiro, cena (3) | 3:2 | cerca de 752 × 497 px | WebP | 100 KB | `assets/illustrations/companion/companion_{lace,notebook,fistbump}.webp` |
| Capa de capítulo (11) | paisagem (1 a 8) e retrato (9, 10 e epílogo) | 455 × 300 a 580 × 340 px e 470 × 580 a 470 × 600 px | WebP | 100 KB | `assets/illustrations/chapters/chapter_{1..10,epilogue}.webp` |

O nome do arquivo é o id da quest como está no catálogo (`src/engine/catalog/quests.ts`), por exemplo
`phone_out_of_bedroom.webp`. O `pnpm test` reprova arquivo com nome desconhecido, extensão diferente de `.webp`, peso
acima do limite ou sem linha no registro.

A pasta `reference/` guarda material de referência para gerar as cenas com o mesmo personagem; nenhum código importa
o que fica nela. Os arquivos de `extras/` ficam no registro `EXTRA_ART`. A folha do personagem entra no app por
`extras/character_sheet.webp` e só aparece quando falta o retrato da faixa: a tela "Subiu de nível" recorta dela o
rosto sorrindo (`CHARACTER_FACE_CROP`, no registro) e o Perfil, quando também falta a arte `avatar`, o rosto calmo do
canto superior direito (`AVATAR_FACE_CROP`).

As cenas de estado e os retratos de energia também ficam no `EXTRA_ART`. A Hoje usa `hard_day` no aviso de dia difícil,
`rescue` no aviso de resgate e `all_done` acima de "Tudo feito por hoje."; a abertura da revisão usa `review_intro` de
fundo; a folha de check-in mostra `energy_low`, `energy_normal` e `energy_high` num círculo, recortados em cabeça e
ombros (`ENERGY_PORTRAIT_CROP`). Com a entrada em `null`, o lugar volta ao visual anterior: aviso só com texto, cena da
quest no resgate, aba vazia só com texto, cena de `plan_day` na revisão e o ícone vetorial na folha.

Os retratos do personagem também ficam no `EXTRA_ART`. O Perfil e a tela "Subiu de nível" mostram, inteiro, o retrato
da faixa atual (`tier_1` nos níveis 1 a 4, `tier_2` de 5 a 8, `tier_3` de 9 a 12 e `tier_4` do 13 em diante). Sem ele,
o Perfil usa a arte `avatar` inteira e, sem ela também, o rosto calmo da folha; a tela de nível volta direto ao rosto
sorrindo da folha. Cada tipo de reset tem um retrato com o mesmo nome (`rebuilder`, `starter`, `fighter`, `striver`,
`disciplined`, `optimizer`, `seeker`, `challenger`), recortado em cabeça e ombros (`CLASS_PORTRAIT_CROP`, em
`src/features/illustrations/classArt.ts`). Ele aparece num círculo ao lado do tipo de reset, no resultado do
questionário, e no selo da classe, acima do nível no Perfil. Com a entrada em `null`, o card e o selo ficam só com o
texto. As boas-vindas usam `onboarding/welcome.webp` de fundo, sob o mesmo véu da abertura da revisão.

As medalhas de streak e as cenas de fase também ficam no `EXTRA_ART`. A tela do marco mostra, inteira e sobre o fundo
liso, a medalha do contrato escolhido (`streak_7`, `streak_14`, `streak_30` ou `streak_50`), com o número desenhado pelo
app logo abaixo; o Perfil mostra a mesma medalha, pequena, quando o contrato do programa atual foi cumprido. A tela
"Construção" usa `phase_building` de fundo, o fim do ciclo usa `cycle_end`, e o aviso da fundação na Hoje mostra
`phase_foundation` numa miniatura. A entrada `phase_consolidation` está em `null` até a arte ser refeita, e a tela
"Consolidação" usa `phase_building` no lugar. O foco de cada cena fica em `PHASE_SCENE_FOCUS`. Com a entrada em `null`,
o lugar volta ao visual anterior: chama vetorial com o número e a cena de celebração na tela do marco, chama no
Perfil, cena de celebração nas telas de fase e de fim do ciclo, e aviso só com texto.

As sombras dos vícios ficam em `vices/`, no registro `VICE_ART` (`src/features/illustrations/viceArt.ts`), com uma
entrada por vício e estágio (`strong`, `weak`, `fading`) e mais a `vice_relapse`. A tela da quest de vício mostra a
sombra do estágio atual; sem a arte do estágio, usa a do estágio anterior mais apagada (`SHADOW_FALLBACK_OPACITY`) e,
sem nenhuma, a miniatura fica lisa. O aviso de resgate de uma quest de vício mostra `vice_relapse` inteira; sem ela,
volta à arte `rescue`. Seis entradas estão em `null` porque as artes ainda não existem: `weak` e `fading` de
`junk_food`, `alcohol` e `procrastination`. Para ligar uma delas, copie o arquivo para `vices/` com o mesmo nome e
troque o `null` pelo `import`.

As três regiões do mapa da jornada ficam em `journey/`, no registro `JOURNEY_ART`
(`src/features/illustrations/journeyArt.ts`), uma por fase do programa. O card "Jornada" do Insight mostra a região da
fase atual, e a tela da jornada mostra as três em sequência. Cada uma aparece numa faixa de altura fixa, recortada pelo
ponto de foco de `JOURNEY_ART_FOCUS`, que mantém a trilha luminosa à vista. A fundação é vertical e as outras duas são
horizontais, por isso a proporção de cada arquivo fica em `JOURNEY_ART_ASPECT_RATIO`. As originais estão em
`docs/design/scenes/rpg/` e passam de 350 KB. Para caber no limite de 250 KB, foram reduzidas e recomprimidas com o
`cwebp` 1.6.0:

```bash
cwebp -q 75 -m 6 -resize 800 1200 docs/design/scenes/rpg/map_foundation.webp -o assets/illustrations/journey/map_foundation.webp
cwebp -q 75 -m 6 -resize 1200 800 docs/design/scenes/rpg/map_building.webp -o assets/illustrations/journey/map_building.webp
cwebp -q 75 -m 6 -resize 1200 800 docs/design/scenes/rpg/map_consolidation.webp -o assets/illustrations/journey/map_consolidation.webp
```

O resultado tem 181 022 B (fundação), 199 246 B (construção) e 164 346 B (consolidação).

As artes da Brasa, a raposa companheira, ficam em `companion/`, no registro `COMPANION_ART`
(`src/features/illustrations/companionArt.ts`). São cópias sem recompressão das originais de `docs/design/scenes/rpg/`,
com o mesmo nome, e dá para conferir uma com `cmp`. O Perfil mostra, num círculo, o retrato do estágio da fase
(`companion_kit` na fundação, `companion_young` na construção e `companion_adult` da consolidação em diante). O aviso de
resgate de uma quest que não é de vício mostra `companion_lace`, e o de uma quest de vício sem `vice_relapse` também. A
abertura da revisão usa `companion_notebook` de fundo, e "Dia completo", `companion_fistbump`. O foco de cada cena fica
em `COMPANION_SCENE_FOCUS`. "Subiu de nível" e a tela do marco mostram `companion_spirit` num círculo dourado: no nível, à
direita do retrato e logo acima do selo; no marco, no canto de baixo à direita da medalha, ou ao lado da chama quando
falta a medalha. Com a entrada em `null`, o lugar volta ao visual anterior: Perfil sem o
card do companheiro, `rescue` no resgate, `review_intro` na revisão, `celebration` no dia completo e nível e marco sem o
espírito. `companion_bed` e `companion_sheet` ficam só em `docs/design/scenes/rpg/`, porque nenhuma tela usa as duas.

As capas dos capítulos ficam em `chapters/`, no registro `CHAPTER_ART` (`src/features/illustrations/chapterArt.ts`).
São cópias sem recompressão das originais de `docs/design/scenes/rpg/`, com o mesmo nome; dá para conferir com `cmp`.
A abertura da revisão da semana N mostra `chapter_<N>`, o fim do ciclo mostra `chapter_10` e o contrato do ciclo
seguinte, `chapter_epilogue`. A capa fica no espaço acima do texto, na própria proporção, e só é recortada quando não
cabe. A proporção de cada arquivo fica em `CHAPTER_ART_ASPECT_RATIO` e o foco do recorte, em `CHAPTER_ART_FOCUS`. Com a
entrada em `null`, a tela volta ao visual anterior: `companion_notebook` na revisão, `cycle_end` no fim do ciclo e o
contrato sem epílogo.

Os 1200 px da cena cobrem a largura do card num iPhone de tela 3x. Hoje as 103 imagens somam cerca de 5,39 MB; no
limite de peso, chegariam a cerca de 11,50 MB.

## Composição

- Cena de quest: o personagem e a ação ficam na metade direita. A metade esquerda e o terço de baixo ficam escuros e
  com pouco detalhe, porque o selo, o nome, a frase e o botão vão ali, sobre um véu escuro que vem da esquerda e da
  base. O card mostra só uma faixa da cena, e o ponto de foco escolhe qual.
- Tela do onboarding: o assunto fica na metade de cima. A imagem entra bem escurecida, como atmosfera atrás do texto e
  dos cards.

## Prompts

Os prompts ficam em inglês porque os geradores costumam seguir melhor nesse idioma. Ainda não foram usados: são o ponto
de partida para a primeira geração.

Cada cena é o prompt base, com `[AVATAR]` trocado pela descrição do personagem, mais a cena da tabela e o complemento
do formato.

**Prompt base**

```
Semi-realistic anime-style illustration, clean line art, soft cel shading, warm late-afternoon light or orange neon
glow, near-black warm shadows, orange (#FC6A00) and cream (#EEE4D1) highlights, calm everyday mood, cinematic framing,
no text, no letters, no logos, no watermark. Main character: [AVATAR].
```

**Prompt negativo**

```
text, letters, captions, logo, watermark, signature, extra fingers, distorted hands, blurry face, bright white
background, photorealistic, 3D render
```

**`[AVATAR]`** (descrição inicial; troque pela do personagem escolhido na folha de referência)

```
the same original character in every scene: a young adult with short dark hair, a dark hoodie with a small orange
detail, relaxed and focused expression
```

**Folha do personagem** (1:1, `extras/character_sheet.webp`)

```
Character reference sheet of [AVATAR]: front view, side view and three-quarter view, full body, neutral standing pose,
plus three head close-ups with calm, focused and smiling expressions, plain near-black background, consistent
proportions and outfit, square format.
```

### Cenas de quest

Complemento do formato: `wide 3:2 frame, character and action in the right half, left side and bottom third dark and low-detail`.

| id | Arquivo | Cena |
|----|---------|------|
| `water` | `quests/water.webp` | filling a tall glass of water at a kitchen counter at dawn, window light |
| `social_media` | `quests/social_media.webp` | relaxing on a sofa in the evening, phone lying face down on the table, reading lamp on |
| `wake_on_time` | `quests/wake_on_time.webp` | sitting up at the edge of the bed at sunrise, alarm clock on the nightstand, orange light through curtains |
| `in_bed_on_time` | `quests/in_bed_on_time.webp` | lying in bed at night about to switch off a small warm lamp, closed book on the nightstand |
| `phone_out_of_bedroom` | `quests/phone_out_of_bedroom.webp` | placing a phone on a charger on a hallway shelf outside the bedroom door at night |
| `morning_sunlight` | `quests/morning_sunlight.webp` | standing on a balcony at sunrise, face turned to the sun, holding a mug |
| `steps` | `quests/steps.webp` | walking along a city sidewalk at golden hour, long shadows |
| `push_ups` | `quests/push_ups.webp` | doing a push-up on a living room floor, orange window light |
| `sit_ups` | `quests/sit_ups.webp` | doing sit-ups on an exercise mat in a bedroom |
| `strength_training` | `quests/strength_training.webp` | lifting a barbell in a gym at night under orange neon lights |
| `walk_run` | `quests/walk_run.webp` | jogging on a park path at dusk |
| `cycling` | `quests/cycling.webp` | riding a bicycle down an urban street at sunset |
| `stretching` | `quests/stretching.webp` | stretching on a mat next to a window in the morning |
| `balanced_meal` | `quests/balanced_meal.webp` | sitting down to a plate of grilled protein and vegetables at a kitchen table |
| `meditate` | `quests/meditate.webp` | sitting cross-legged on a cushion with eyes closed, soft candle glow |
| `journal` | `quests/journal.webp` | writing in a notebook at a desk at night under a desk lamp |
| `breathing` | `quests/breathing.webp` | sitting by an open window, one hand on the chest, slow calm breath |
| `gratitude` | `quests/gratitude.webp` | writing three short lines in a small notebook next to a warm mug in the evening |
| `reading` | `quests/reading.webp` | reading a paperback in an armchair under a warm lamp |
| `focus_block` | `quests/focus_block.webp` | working at a desk with headphones on, laptop open and a small kitchen timer beside it |
| `plan_day` | `quests/plan_day.webp` | writing a short list in a paper planner at a morning desk with coffee |
| `reach_out` | `quests/reach_out.webp` | smiling during a phone call on a balcony at dusk |
| `no_porn` | `quests/no_porn.webp` | closing a laptop at night and standing up toward a warmly lit hallway |
| `no_alcohol` | `quests/no_alcohol.webp` | holding a glass of sparkling water with lime at a counter under warm neon light |
| `no_smoking` | `quests/no_smoking.webp` | on a rooftop at dusk taking a deep breath of fresh air, empty hands |
| `gaming_limit` | `quests/gaming_limit.webp` | setting down a game controller and switching off the screen in a dim room |
| `environment` | `quests/environment.webp` | tidying a shelf at home and putting items away into a box |
| `prepare_tomorrow` | `quests/prepare_tomorrow.webp` | laying out clothes and a backpack by the front door in the evening |
| `study` | `quests/study.webp` | studying at a desk with an open book and handwritten notes |
| `post_meal_walk` | `quests/post_meal_walk.webp` | strolling down a quiet street after dinner under streetlights |
| `values_review` | `quests/values_review.webp` | sitting on a rooftop at dusk with a notebook, looking over the city |
| `kindness` | `quests/kindness.webp` | helping a neighbor carry grocery bags up a stairway |

### Telas do onboarding

Complemento do formato: `tall 9:16 frame, subject in the upper half, lower half dark and low-detail`.

| Tela | Arquivo | Rotas | Cena |
|------|---------|-------|------|
| `questionnaire` | `onboarding/questionnaire.webp` | `questions` | standing at a quiet street corner at dusk, looking ahead, city lights coming on |
| `health` | `onboarding/health.webp` | `health` | checking a smartwatch by a window at dawn |
| `result` | `onboarding/result.webp` | `result` | standing on a rooftop at dusk looking at the horizon |
| `plan` | `onboarding/plan.webp` | `if-then`, `plan-review` | pinning a short handwritten plan on a wall above a desk under a warm lamp |
| `welcome` | `onboarding/welcome.webp` | `welcome` | standing on a quiet street at sunrise, looking toward the camera with a small confident smile, the whole city waking up behind him |

As rotas `if-then` e `plan-review` usam a mesma imagem: as duas são o fechamento do plano.

## Converter e ligar no app

1. Instale o conversor uma vez: `brew install webp`.
2. Converta e reduza. O `-resize` estica a imagem para o tamanho pedido, então recorte antes a imagem que o gerador
   não entregou exatamente em 3:2 ou 9:16.
   - quest: `cwebp -q 75 -resize 1200 800 entrada.png -o assets/illustrations/quests/<id>.webp`
   - tela: `cwebp -q 75 -resize 1080 1920 entrada.png -o assets/illustrations/onboarding/<tela>.webp`
3. Confira o peso com `ls -l`, que mostra bytes. Acima de 100 000 (quest) ou 250 000 (tela), repita com `-q 65`.
4. Ligue no registro, em `src/features/illustrations/scenes.ts`. O Metro só empacota imagem importada de forma
   estática, então cada arquivo precisa de um `import` no topo:

   ```ts
   import waterScene from "../../../assets/illustrations/quests/water.webp";
   ```

   e a linha `water: waterScene` no `QUEST_SCENES`, que é um `Record` com todas as quests do catálogo: quest nova sem
   linha ali não passa no `pnpm typecheck`. As telas entram do mesmo jeito em `ONBOARDING_SCENES`.
5. Quest nova também ganha uma linha em `QUEST_SCENE_FOCUS`, no mesmo arquivo. Comece em `DEFAULT_SCENE_FOCUS`
   (centro, 30% da altura) e ajuste olhando o card: `x` e `y` vão de 0 a 1 e funcionam como o `background-position` em
   porcentagem do CSS.

## Conferir

1. `pnpm test`: os testes do registro (`src/features/illustrations/__tests__/scenes.test.ts`) apontam o arquivo com
   nome errado, peso acima do limite ou sem linha no registro.
2. `pnpm web`: abra a Hoje e as telas do onboarding em pt-BR e en. O nome da quest tem de ser lido sem esforço sobre
   a cena.
3. Expo Go (`pnpm start` e o QR no iPhone): role a Hoje inteira e confira que a rolagem não engasga. Para ver as telas
   do onboarding, use Ajustes, "Refazer o questionário". Não confirme o plano no fim: volte aos Ajustes e toque em
   "Descartar respostas novas", porque confirmar abre um ciclo novo no Dia 1.

## Ícone do app

`icon.png` (1024 × 1024) e `favicon.png` (48 × 48) saem de `icon.svg`: o quadrado laranja com a chama do streak, sem
texto. O SVG só usa `colors.accent` e `colors.background`, escurece para baixo com o fundo a `APP_MARK_SHADE_OPACITY`
(`src/ui/tokens.ts`) e desenha o mesmo caminho do `FLAME_PATH` (`src/ui/icons/flamePath.ts`). O fundo cobre a área
toda, porque o iOS aplica a máscara de cantos.

Sempre que o SVG mudar, gere os dois PNG de novo, da raiz do repo:

```bash
sips -s format png assets/icon.svg --out assets/icon.png
sips -s format png -z 48 48 assets/icon.svg --out assets/favicon.png
sips -g pixelWidth -g pixelHeight assets/icon.png assets/favicon.png
```

O `sips` só existe no macOS; em outro sistema, use qualquer conversor de SVG para PNG que mantenha o tamanho.
O `pnpm test` (`src/ui/__tests__/appIcon.test.ts`) confere o tamanho dos dois PNG, as cores e a sombra do SVG contra os
tokens, a chama e os caminhos no `app.json`. Ele não compara os PNG com o SVG: esquecer de gerar de novo passa no teste.
