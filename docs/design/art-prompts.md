# Arte anime

As cenas do app são ilustrações em estilo anime: traço de nanquim limpo, sombreamento cel com pintura suave
por cima, cabelo com mechas marcadas, luz de cinema com contorno laranja e sombras quase pretas e quentes.
O personagem é próprio. Nada do app de referência entra no gerador: nem print, nem personagem, nem
enquadramento. O estilo vai descrito em palavras.

As imagens não são feitas em código. Elas saem de um gerador de imagem que aceita imagem de referência
(ChatGPT ou Gemini, por exemplo). O app e este sistema só definem formato, composição e prompt.

## Ordem de trabalho

1. Gere a folha do personagem (prompt "Personagem" abaixo) até gostar do rosto, do cabelo e da roupa.
2. Em toda cena seguinte, anexe essa folha e comece o pedido com "Use the attached character: same face,
   same hair, same outfit". É isso que mantém o mesmo personagem nas 36 imagens.
3. Gere primeiro 3 cenas de teste (`walk_run`, `push_ups`, `reading`), coloque no app e veja nos cards antes
   de fazer as outras.
4. Recorte, converta para WebP e ligue no app pelo passo a passo do `assets/README.md` do repositório.

## Cenas prontas (2026-11-10)

As 32 cenas de quest estão em `docs/design/scenes/`, junto da folha do personagem (`character-sheet.webp`) e
da cena de celebração (`celebration.webp`). As 4 telas do onboarding estão em `docs/design/scenes/onboarding/`,
em 941 × 1672 (9:16). As cenas saíram de grades 2 × 2 (lotes 1 a 8) e de uma geração avulsa (`walk_run`). Cada
quadro da grade tem cerca de 756 × 502 px e entre 20 e 48 KB em WebP.

| Lote | Cenas | Observação |
|------|-------|------------|
| avulsa | `walk_run` | 1200 × 800 |
| 1 | `wake_on_time`, `morning_sunlight`, `water`, `plan_day` | de camiseta preta, em casa |
| 2 | `push_ups`, `sit_ups`, `stretching`, `meditate` | `stretching` espelhada no card |
| 4 | `in_bed_on_time`, `phone_out_of_bedroom`, `prepare_tomorrow`, `breathing` | `prepare_tomorrow` e `breathing` espelhadas |
| 3 | `steps`, `cycling`, `post_meal_walk`, `strength_training` | na rua e na academia |
| 5 | `journal`, `gratitude`, `reading`, `study` | à noite, em casa |
| 6 | `focus_block`, `social_media`, `gaming_limit`, `no_porn` | `focus_block` tem um relógio com "25:00" à esquerda, que fica sob o véu do card |
| 7 | `no_alcohol`, `no_smoking`, `values_review`, `reach_out` | entardecer |
| 8 | `balanced_meal`, `environment`, `kindness`, `celebration` | `celebration` não é quest: é o fundo das telas de marco |
| avulsas | `onboarding/questionnaire`, `onboarding/health`, `onboarding/result`, `onboarding/plan` | 9:16 |

Faltam só as artes extras: classes (lotes 9 e 10), fases (11), medalhas (12) e faixas de nível (13), na
seção "Artes extras".

O card guarda a cena inteira (3:2) e escolhe o recorte com um ponto de foco, em vez de cortar a imagem em
2,3:1 antes. Assim o mesmo arquivo serve ao card e ao topo da tela da quest.

## Formatos

| O quê | Pedir ao gerador | Recorte final | Limite |
|-------|------------------|---------------|--------|
| Cena de quest (32) | paisagem 3:2 | a imagem inteira em 3:2; o card recorta pelo ponto de foco | 100 KB |
| Tela do onboarding (4) | retrato 9:16 | 1080 × 1920 | 250 KB |
| Folha do personagem (1) | quadrado | 1024 × 1024 | sem limite |

O card de quest coloca véus escuros na esquerda e na base. Por isso a cena precisa do personagem e da ação
na metade direita, com a esquerda e o terço de baixo mais escuros e com pouco detalhe.

## Prompt base

```
Anime illustration, modern Japanese anime key-visual style, crisp clean ink linework, cel shading with
soft painted gradients, detailed expressive hair with sharp strands, dramatic cinematic lighting, warm
orange rim light, glowing city lights and atmospheric haze, deep near-black warm shadows, muted
desaturated colors with orange (#FC6A00) and cream (#EEE4D1) accents, subtle film grain, no text, no
letters, no logos, no watermark.
```

**Negativo:** `text, letters, captions, logo, watermark, signature, chibi, cartoon, 3D render,
photorealistic, bright white background, oversaturated colors, extra fingers, distorted hands`

**Cena de quest**, acrescente: `wide cinematic shot, character and action on the right half, left third
and bottom third darker with little detail, empty space for a title`

**Tela do onboarding**, acrescente: `tall vertical frame, character in the upper half, lower half dark
and calm`

## Personagem

`[PERSONAGEM]` (proposta; troque pela descrição que você quiser):

```
a young adult man in his early twenties, messy jet-black hair with sharp strands falling over the
forehead, calm dark-amber eyes, slim athletic build, black techwear hoodie with orange straps and small
orange details, black joggers, cream sneakers
```

**Folha do personagem:**

```
[PROMPT BASE] Character reference sheet of [PERSONAGEM]: front view, three-quarter view, side view and
back view, full body, neutral standing pose, plus three head close-ups with calm, focused and smiling
expressions, plain near-black background, consistent proportions and outfit, square format.
```

## Cenas de quest

Cada prompt = prompt base + "Use the attached character" + a cena + o complemento de cena de quest.

| id | Cena |
|----|------|
| `water` | filling a tall glass of water at a dark kitchen counter at dawn, orange sunrise through the window behind him |
| `social_media` | lying back on a sofa at night, phone face down on his chest, eyes closed, city lights through the window |
| `wake_on_time` | sitting up on the edge of the bed at sunrise, stretching, orange light cutting through the blinds |
| `in_bed_on_time` | reaching to switch off a small bedside lamp at night, closed book on the nightstand |
| `phone_out_of_bedroom` | placing his phone on a charger on a hallway shelf, bedroom door glowing behind him |
| `morning_sunlight` | standing on a rooftop at sunrise, eyes half closed toward the sun, holding a mug |
| `steps` | walking down a city street at golden hour, hands in hoodie pockets, long shadows |
| `push_ups` | mid push-up on a dark apartment floor, sweat, determined face, orange window light |
| `sit_ups` | doing sit-ups on a mat in a dim bedroom, knees up, focused |
| `strength_training` | gripping a barbell in a gym at night under orange neon lights, chalk dust |
| `walk_run` | running along a riverside path at dusk, hoodie flapping, city skyline glowing |
| `cycling` | riding a bicycle down an empty urban street at sunset, low angle |
| `stretching` | deep stretch on a mat by a window in the morning, calm |
| `balanced_meal` | sitting down to a plate of grilled chicken and vegetables at a small kitchen table, warm pendant light |
| `meditate` | sitting cross-legged on the floor with eyes closed, soft candle glow, dust in the light |
| `journal` | writing in a notebook at a desk at night under a desk lamp, city lights behind |
| `breathing` | sitting by an open window at night, one hand on his chest, slow breath visible in the cold air |
| `gratitude` | writing three short lines in a small notebook beside a steaming mug in the evening |
| `reading` | reading a paperback in an armchair under a warm lamp, rain on the window |
| `focus_block` | working at a desk with headphones on, laptop light on his face, small timer beside him |
| `plan_day` | writing a short list in a paper planner at a morning desk with coffee, sunrise outside |
| `reach_out` | smiling during a phone call on a balcony at dusk, city glowing below |
| `no_porn` | closing a laptop at night and standing up toward a warmly lit hallway |
| `no_alcohol` | holding a glass of sparkling water with lime at a bar counter under orange neon |
| `no_smoking` | on a rooftop at dusk taking a deep breath of fresh air, empty hands, wind in his hair |
| `gaming_limit` | setting down a game controller and switching off the screen in a dim room |
| `environment` | tidying a shelf at home, putting things into a box, late afternoon light |
| `prepare_tomorrow` | laying out clothes and a backpack by the front door in the evening |
| `study` | studying at a desk covered with open books and handwritten notes, lamp light |
| `post_meal_walk` | strolling down a quiet street after dinner under streetlights, hands in pockets |
| `values_review` | sitting on a rooftop ledge at dusk with a notebook, looking over the city |
| `kindness` | helping an elderly neighbor carry grocery bags up a stairway, warm hallway light |

## Telas do onboarding

| Tela | Cena |
|------|------|
| `questionnaire` | standing at a quiet street corner at dusk, looking ahead, city lights coming on |
| `health` | checking a smartwatch by a window at dawn, soft orange light |
| `result` | standing on a rooftop at night, back to the camera, looking at the glowing skyline |
| `plan` | pinning a handwritten plan on a wall above a desk under a warm lamp |

## Grade 2 × 2 (quatro cenas por imagem)

Para gerar mais rápido num gerador com limite de imagens, peça quatro cenas numa imagem só. Anexe sempre a
folha do personagem e peça a imagem em paisagem (1536 × 1024). Cada quadro sai com cerca de 768 × 512 e é
recortado depois, um arquivo por quest.

```
Use the attached character in all four panels: same face, same hair, same outfit.

Create ONE landscape image (3:2) divided into a 2×2 grid of four separate panels of equal size, separated by thin straight black gutters. Each panel is an independent wide cinematic shot with its own background. Do not let panels overlap or bleed into each other.

Style for every panel: anime illustration, modern Japanese anime key-visual style, crisp clean ink linework, cel shading with soft painted gradients, detailed expressive hair with sharp strands, dramatic cinematic lighting, warm orange rim light, atmospheric haze, deep near-black warm shadows, muted desaturated colors with orange (#FC6A00) and cream (#EEE4D1) accents, subtle film grain.

Composition for every panel: the character and the action on the right half of the panel; the left third and the bottom third of the panel darker with little detail.

Panel 1 (top-left): <cena 1>
Panel 2 (top-right): <cena 2>
Panel 3 (bottom-left): <cena 3>
Panel 4 (bottom-right): <cena 4>

No text, no letters, no numbers, no logos, no watermark anywhere. Avoid: chibi, cartoon, 3D render, photorealistic, bright white background, oversaturated colors, extra fingers, distorted hands.
```

Os lotes que faltam juntam cenas de luz e lugar parecidos, o que ajuda o gerador a manter o clima nos quatro
quadros. A cena de cada id está na tabela "Cenas de quest".

| Lote | Quadros 1 a 4 |
|------|---------------|
| 3: fora de casa | `steps`, `cycling`, `post_meal_walk`, `strength_training` |
| 5: mesa e leitura | `journal`, `gratitude`, `reading`, `study` |
| 6: foco e telas | `focus_block`, `social_media`, `gaming_limit`, `no_porn` |
| 7: escolhas e propósito | `no_alcohol`, `no_smoking`, `values_review`, `reach_out` |
| 8: casa e pessoas | `balanced_meal`, `environment`, `kindness`, `celebration` |

O quarto quadro do lote 8 não é quest. É a cena de fundo das telas de celebração (marco de streak, troca de
fase, Dia 66), que hoje reaproveitam cenas de quest:

| id | Cena |
|----|------|
| `celebration` | standing on a rooftop at dawn with arms relaxed, a small proud smile, sunrise breaking over the city behind him |

Se um quadro vier ruim, peça só aquela cena com o prompt de cena única. Se os quadros vierem sem a divisão
preta, peça de novo reforçando `four clearly separated panels with black gutters`.

As 4 telas do onboarding são verticais e não cabem na grade. Gere uma por vez: prompt base, "Use the
attached character: same face, same hair, same outfit", a cena da tabela "Telas do onboarding" e o
complemento de tela do onboarding.

## Artes extras

Além das cenas de quest, quatro conjuntos usam regras que já estão no PRODUCT-SPEC. Ranks, temporadas e conquistas ficam para a v2 (PRODUCT-SPEC § Roadmap) e não têm arte ainda.

| Conjunto | Imagens | Onde entra | Situação |
|----------|---------|------------|----------|
| Classes (tipos de reset) | 8 retratos | `Result`, `Profile` | Regra existe (§ Perfil › Tipo de reset); falta incluir nas specs `insight-profile-polish` e `onboarding-polish` |
| Fases do programa | 4 cenas | `PhaseChange`, `FirstDay`, `CycleEnd` | Regra existe (§ Fases dos 66 dias); spec `milestones` |
| Medalhas de streak | 4 emblemas | `StreakMilestone`, `Profile` | Regra existe (§ XP › marcos); spec `milestones` |
| Visual por faixa de nível | 4 retratos | `LevelUp`, `Profile` | Regra existe (§ XP › Faixas de nível); specs `celebrations` e `insight-profile-polish` |

### Classes: lotes 9 e 10

Imagem quadrada (1024 × 1024), quatro retratos por imagem. É o mesmo personagem; a classe muda a pose, o
gesto e a cor do brilho, não a pessoa.

```
Use the attached character in all four panels: same face, same hair, same base outfit.

Create ONE square image (1:1) divided into a 2×2 grid of four separate portrait panels of equal size, separated by thin straight black gutters. Each panel is a half-body portrait of the character, centered, facing slightly toward the camera, on a plain near-black background with a soft glow behind him. Do not let panels overlap or bleed into each other.

Style for every panel: anime illustration, modern Japanese anime key-visual style, crisp clean ink linework, cel shading with soft painted gradients, detailed expressive hair with sharp strands, dramatic lighting, warm orange rim light, deep near-black warm shadows, muted desaturated colors with orange (#FC6A00) and cream (#EEE4D1) accents, subtle film grain.

Panel 1 (top-left): <classe 1>
Panel 2 (top-right): <classe 2>
Panel 3 (bottom-left): <classe 3>
Panel 4 (bottom-right): <classe 4>

No text, no letters, no numbers, no logos, no watermark anywhere. Avoid: chibi, cartoon, 3D render, photorealistic, bright white background, oversaturated colors, extra fingers, distorted hands.
```

| Lote | id | Retrato |
|------|----|---------|
| 9 | `rebuilder` | rising from one knee, one hand still on the ground, taped knuckles, a small warm ember glowing in his other palm, tired but determined eyes |
| 9 | `starter` | holding both backpack straps, taking a first step forward, gentle hopeful smile, soft dawn-colored glow |
| 9 | `fighter` | hands wrapped in tape, guard up, sweat on his forehead, fierce focused eyes, strong orange glow |
| 9 | `striver` | looking up at a distant light above him, one hand reaching forward, determined but uncertain expression |
| 10 | `disciplined` | standing straight with arms crossed, calm steady gaze, clean upright posture, subtle cream glow |
| 10 | `optimizer` | adjusting a smartwatch on his wrist, slight confident smile, faint thin orange light lines around him |
| 10 | `seeker` | holding an open notebook against his chest, looking into the distance, wind in his hair, faint starlit glow |
| 10 | `challenger` | cracking his knuckles with a competitive grin, flame-like orange aura behind him |

### Fases: lote 11

Grade 2 × 2 em paisagem, com o mesmo modelo das cenas de quest (seção "Grade 2 × 2").

| Quadro | id | Cena |
|--------|----|------|
| 1 | `phase_foundation` | tying his sneakers on the front doorstep at dawn, first light on the street, quiet and calm |
| 2 | `phase_building` | running up a long outdoor city staircase at sunset, mid-stride, strong orange light |
| 3 | `phase_consolidation` | walking relaxed along a familiar street at night, hands in pockets, steady city lights around him |
| 4 | `cycle_end` | sitting on the top step of a long staircase at sunrise, catching his breath, looking at the city below with a calm smile |

### Medalhas de streak: lote 12

Imagem quadrada, sem personagem. O número do marco é desenhado pelo app por cima, então a imagem não
leva número nenhum.

```
Create ONE square image (1:1) divided into a 2×2 grid of four separate panels of equal size, separated by thin straight black gutters. Each panel shows a single centered emblem on a plain near-black background, game achievement badge in anime illustration style, crisp clean linework, cel shading, metallic orange and gold with warm glow, flame motif, subtle film grain.

Panel 1 (top-left): <medalha 1>
Panel 2 (top-right): <medalha 2>
Panel 3 (bottom-left): <medalha 3>
Panel 4 (bottom-right): <medalha 4>

No text, no letters, no numbers, no logos, no watermark anywhere. Avoid: 3D render, photorealistic, bright white background, oversaturated colors.
```

| Quadro | id | Medalha |
|--------|----|---------|
| 1 | `streak_7` | small round bronze-orange medal with a single flame |
| 2 | `streak_14` | round silver and orange medal with two intertwined flames |
| 3 | `streak_30` | gold medal with a tall flame inside a laurel wreath |
| 4 | `streak_50` | ornate gold and orange crest with a large flame, small sparks and a soft glow |

### Visual por faixa de nível: lote 13

Retratos quadrados, mesmo modelo das classes. As faixas abrem nos níveis 1, 5, 9 e 13 (PRODUCT-SPEC § XP,
atributos e níveis › Faixas de nível). Com a fórmula atual, o programa de 66 dias chega perto do nível 15.

| Quadro | id | Retrato |
|--------|----|---------|
| 1 | `tier_1` | plain black hoodie, no straps, neutral calm expression, faint glow |
| 2 | `tier_2` | black hoodie with orange straps and fingerless gloves, small confident smile |
| 3 | `tier_3` | black techwear jacket with thin glowing orange seams, focused expression, stronger rim light |
| 4 | `tier_4` | long black coat with glowing orange accents, calm proud expression, soft orange aura around him |

### Estados da Hoje e retratos: lotes 14, 15 e 16

Estas artes não têm spec ainda. Elas ocupam lugares que hoje reaproveitam cena de quest ou recorte da folha
do personagem. Depois de geradas, viram tarefas pelo `/spec`.

| Lote | Formato | id | Onde entraria | Cena ou retrato |
|------|---------|----|---------------|-----------------|
| 14 | paisagem 2 × 2 | `hard_day` | aviso do modo dia difícil (`HardDay`) | sitting on the edge of his bed on a rainy evening, holding a warm mug with both hands, tired but calm, dim lamp light |
| 14 | paisagem 2 × 2 | `rescue` | aviso de resgate (`TodayStates`) | at night in a quiet hallway, bending down to tie one sneaker, small determined smile, a single warm light above him |
| 14 | paisagem 2 × 2 | `all_done` | Hoje sem nada a fazer (aba A fazer vazia) | sitting on a rooftop ledge at dusk with his hoodie hood down, legs dangling, relaxed, city lights turning on below |
| 14 | paisagem 2 × 2 | `review_intro` | abertura da revisão semanal (`ReviewIntro`) | at a desk on a Sunday evening, looking over a notebook full of checkmarks, warm lamp, window with city lights |
| 15 | quadrado 2 × 2 | `energy_low` | folha do check-in (`EnergyCheckin`) | half-body, slouched shoulders, heavy eyelids, soft dim blue-grey glow behind him |
| 15 | quadrado 2 × 2 | `energy_normal` | folha do check-in | half-body, relaxed upright posture, calm neutral expression, soft cream glow |
| 15 | quadrado 2 × 2 | `energy_high` | folha do check-in | half-body, bright eyes, small energetic grin, one fist lightly raised, strong orange glow |
| 15 | quadrado 2 × 2 | `avatar` | avatar do Perfil, no lugar do recorte da folha | head and shoulders, facing the camera, calm confident expression, soft orange rim light, centered for a circle crop |
| 16 | retrato 9:16, avulsa | `welcome` | boas-vindas do onboarding (`Welcome`) | standing on a quiet street at sunrise, looking toward the camera with a small confident smile, the whole city waking up behind him |

## Fila automática (prompt mestre)

O gerador só deixa fazer poucas imagens por hora. Para não remontar o prompt a cada vez, abra uma conversa
nova no gerador, anexe a folha do personagem (`docs/design/scenes/character-sheet.webp`) e cole o prompt
abaixo uma vez. Depois, a cada vez que o limite liberar, escreva só `próximo`. O gerador diz qual item está
fazendo antes de cada imagem; repasse a imagem com esse nome.

```
You will generate a queue of images for a mobile app, ONE image per message. Do not generate anything until I write "next" (or "próximo"). Each time I write it, generate the next item in the queue and, before the image, write one short line: "Item N — <name>". If I write "redo N", generate item N again. If I write "redo N panel K", generate only that panel as a single image in the same style and aspect of one panel.

CHARACTER: use the attached character sheet in every image that has a person: same face, same hair, same outfit (black techwear hoodie with orange straps, black joggers, cream sneakers). Never change his face or hair.

STYLE for every image: anime illustration, modern Japanese anime key-visual style, crisp clean ink linework, cel shading with soft painted gradients, detailed expressive hair with sharp strands, dramatic cinematic lighting, warm orange rim light, atmospheric haze, deep near-black warm shadows, muted desaturated colors with orange (#FC6A00) and cream (#EEE4D1) accents, subtle film grain.

RULES for every image: no text, no letters, no numbers, no clocks with digits, no logos, no watermark anywhere. Avoid chibi, cartoon, 3D render, photorealistic, bright white background, oversaturated colors, extra fingers, distorted hands.

GRID FORMATS:
- LANDSCAPE GRID: one landscape image 1536x1024 (3:2) split into a 2x2 grid of four equal panels separated by thin straight black gutters; each panel is an independent wide cinematic shot with its own background; character and action on the right half of each panel, left third and bottom third darker with little detail.
- PORTRAIT GRID: one square image 1024x1024 split into a 2x2 grid of four equal panels separated by thin straight black gutters; each panel is a half-body portrait of the character, centered, facing slightly toward the camera, plain near-black background with a soft glow behind him.
- BADGE GRID: one square image 1024x1024 split into a 2x2 grid of four equal panels separated by thin straight black gutters; each panel shows one centered emblem on a plain near-black background, game achievement badge, metallic orange and gold with warm glow, flame motif, no character.
- TALL SINGLE: one vertical image 941x1672 (9:16), character in the upper half, lower half dark and calm.

QUEUE (panels in order: top-left, top-right, bottom-left, bottom-right):

Item 1 — Day states (LANDSCAPE GRID)
1) sitting on the edge of his bed on a rainy evening, holding a warm mug with both hands, tired but calm, dim lamp light
2) at night in a quiet hallway, bending down to tie one sneaker, small determined smile, a single warm light above him
3) sitting on a rooftop ledge at dusk with his hood down, legs dangling, relaxed, city lights turning on below
4) at a desk on a Sunday evening, looking over a notebook full of checkmarks, warm lamp, window with city lights

Item 2 — Energy and avatar (PORTRAIT GRID)
1) slouched shoulders, heavy eyelids, soft dim blue-grey glow behind him
2) relaxed upright posture, calm neutral expression, soft cream glow
3) bright eyes, small energetic grin, one fist lightly raised, strong orange glow
4) head and shoulders only, facing the camera, calm confident expression, soft orange rim light, centered for a circle crop

Item 3 — Classes A (PORTRAIT GRID)
1) rising from one knee, one hand still on the ground, taped knuckles, a small warm ember glowing in his other palm, tired but determined eyes
2) holding both backpack straps, taking a first step forward, gentle hopeful smile, soft dawn-colored glow
3) hands wrapped in tape, guard up, sweat on his forehead, fierce focused eyes, strong orange glow
4) looking up at a distant light above him, one hand reaching forward, determined but uncertain expression

Item 4 — Classes B (PORTRAIT GRID)
1) standing straight with arms crossed, calm steady gaze, clean upright posture, subtle cream glow
2) adjusting a smartwatch on his wrist, slight confident smile, faint thin orange light lines around him
3) holding an open notebook against his chest, looking into the distance, wind in his hair, faint starlit glow
4) cracking his knuckles with a competitive grin, flame-like orange aura behind him

Item 5 — Streak medals (BADGE GRID)
1) small round bronze-orange medal with a single flame
2) round silver and orange medal with two intertwined flames
3) gold medal with a tall flame inside a laurel wreath
4) ornate gold and orange crest with a large flame, small sparks and a soft glow

Item 6 — Program phases (LANDSCAPE GRID)
1) tying his sneakers on the front doorstep at dawn, first light on the street, quiet and calm
2) running up a long outdoor city staircase at sunset, mid-stride, strong orange light
3) walking relaxed along a familiar street at night, hands in pockets, steady city lights around him
4) sitting on the top step of a long staircase at sunrise, catching his breath, looking at the city below with a calm smile

Item 7 — Level tiers (PORTRAIT GRID)
1) plain black hoodie without straps, neutral calm expression, faint glow
2) black hoodie with orange straps and fingerless gloves, small confident smile
3) black techwear jacket with thin glowing orange seams, focused expression, stronger rim light
4) long black coat with glowing orange accents, calm proud expression, soft orange aura around him

Item 8 — Welcome (TALL SINGLE)
standing on a quiet street at sunrise, looking toward the camera with a small confident smile, the whole city waking up behind him

Reply now only with: "Ready. 8 items in the queue. Write next to start."
```

Mapa dos itens para os lotes deste arquivo: item 1 = lote 14, item 2 = lote 15, itens 3 e 4 = lotes 9 e 10,
item 5 = lote 12, item 6 = lote 11, item 7 = lote 13, item 8 = lote 16.
