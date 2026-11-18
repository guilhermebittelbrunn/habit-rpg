# Plano: capítulos da revisão semanal (`chapter-covers`)

Spec de origem: `specs/chapter-covers.md` (status `approved`, atualizada em 2026-11-18). Rodada autônoma do `/cycle`:
as decisões que a spec não fixa foram tomadas pela escada da `.claude/cycle-policy.md` e estão em "Decisões tomadas
sem perguntar" e em "Perguntas em aberto".

## Etapa 1. Análise

### 1. Contexto

Cada semana do programa vira um capítulo com capa e título próprios. A abertura da revisão da semana N mostra a capa N
com "Capítulo N", o título e uma frase; o fim do ciclo (Dia 66) mostra o capítulo 10; o começo do ciclo seguinte mostra
o epílogo.

Hoje a abertura da revisão (`app/review/index.tsx:35`) usa sempre a mesma cena: a Brasa dormindo no caderno
(`companion_notebook`), depois `review_intro`, depois `plan_day` (`src/features/review/reviewScene.ts:19`). O fim do
ciclo usa `cycle_end` com fallback para `celebration` (`src/features/milestones/phaseScene.ts:31`).

Objetivos:

- abertura da revisão da semana N com a capa N, "Capítulo N", título e frase;
- tela do Dia 66 (`CycleEnd`) com a capa e o título do capítulo 10;
- epílogo no começo do ciclo seguinte (ver decisão D1);
- 11 títulos e 11 frases no i18n, em pt-BR e en;
- sem a capa, cada tela fica exatamente como hoje.

Fora de escopo (da spec): galeria de capítulos já vividos; capítulos próprios para o ciclo 2 em diante. O ciclo 2
repete os capítulos do ciclo 1, porque o número da semana recomeça em 1 (`FIRST_WEEK`,
`src/engine/progression/nextCycle.ts:81`).

Também fora: refazer a arte de qualquer capa; mudar o fluxo da revisão (`review/result`); mudar a cena da Brasa no
"Dia completo".

**Corte mínimo.** É o corte da spec inteiro. Ele já é pequeno: um registro de arte, um componente de capa, três telas
ajustadas e 24 chaves de i18n por idioma.

**Camadas:** `engine` (função de capítulo, tipo e teste) · `assets` (11 capas) · `ui` (`ChapterCover`, `coverHeight`,
prop `heroMinHeight` no `CelebrationScreen`, um token) · `app` (registro `CHAPTER_ART`, abertura da revisão, fim do
ciclo, contrato) · `i18n` · docs (`SCREENS.md`, `AGENTS.md`, `assets/README.md`). `data` e `health`: N/A.

**Expo Go:** roda. Nenhuma dependência nova; só `Image` do React Native e `expo-router`, que já estão na lista do
`AGENTS.md`.

**Dependências:** `companion` (PR #10, `0ac7195`, já em `main`). Ela deixou o encadeamento de fallback da abertura
(`reviewIntroScene`) e o padrão de registro por pasta (`companionArt.ts`, `FOLDERS` em
`src/features/illustrations/__tests__/scenes.test.ts:78`). `milestones` e `cycle-end-polish` deixaram o `CycleEndView`
e o `useStartNextCycle`.

**Regra do motor:** nenhuma regra de plano, XP ou progressão muda. A tarefa só acrescenta o mapeamento semana →
capítulo, que é visual. O `PRODUCT-SPEC.md` ainda não fala de capítulos (pergunta P1).

### 1.1 Fontes lidas

- `specs/chapter-covers.md`, inteira.
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação › Revisão no fim de cada semana do programa; § Fases dos 66
  dias (Dia 66, ciclo seguinte, companheiro); § Montagem do plano ("O Dia 66 é o dia de início + 65", linha 253).
- `docs/KNOWLEDGE-BASE.md`: nenhuma regra `KB-n` trata de capítulo ou arte. A KB-5 (o Dia 66 não é a linha de
  chegada) orienta a frase do epílogo.
- `docs/SCREENS.md`: `ReviewIntro`, `CycleEnd`, `Contract`, fluxo "Backup e refazer o questionário"
  (`CycleEnd -- começar o próximo ciclo --> Contract`) e a tabela "sem artboard", onde `chapter-covers` segue o padrão
  "celebração".
- `docs/design/prototype/ReviewIntro.dc.html`. Blocos de cima para baixo: eyebrow "SEMANA 2 FECHOU", h1 "Hora da
  revisão", corpo, três tiles, botão, "Depois", dica. Não há artboard de capítulo.
- As 11 capas em `docs/design/scenes/rpg/`, abertas uma a uma. Nenhuma tem texto embutido. Medidas com `sips`:

  | Arquivo | Pixels | Proporção | Bytes | Onde estão o personagem e a Brasa |
  |---------|--------|-----------|-------|-----------------------------------|
  | `chapter_1` | 580 × 340 | 1,706 | 36 058 | rosto à esquerda no alto; raposa no centro-direita, metade de baixo |
  | `chapter_2` | 580 × 340 | 1,706 | 35 504 | personagem em flexão à esquerda; raposa no canto de baixo à direita |
  | `chapter_3` | 580 × 340 | 1,706 | 40 868 | os dois de costas, do alto até a base |
  | `chapter_4` | 580 × 340 | 1,706 | 37 690 | punho erguido no alto; raposa sentada no centro, metade de baixo |
  | `chapter_5` | 455 × 300 | 1,517 | 37 806 | rosto à esquerda; raposa à direita, do meio para baixo |
  | `chapter_6` | 580 × 300 | 1,933 | 46 958 | os dois de costas diante do lago, do meio para baixo |
  | `chapter_7` | 580 × 300 | 1,933 | 46 828 | rostos olhando para cima, à esquerda e no centro |
  | `chapter_8` | 580 × 300 | 1,933 | 46 842 | como a 4, com anéis de luz |
  | `chapter_9` | 470 × 580 | 0,810 | 64 696 | rosto no alto à esquerda; raposa do meio para baixo |
  | `chapter_10` | 470 × 580 | 0,810 | 77 328 | personagem meditando no centro; raposa embaixo |
  | `chapter_epilogue` | 470 × 600 | 0,783 | 74 536 | os dois de costas sobre a rocha, do meio para baixo |

- Achado C9 da `companion` (`docs/features/companion/test/report.md:111`) e a pendência `docs/PENDING.md:685`: a cena
  em paisagem como fundo de tela cheia ocupa a altura da tela, o foco y perde efeito e o texto da metade de baixo cobre
  a raposa.

Referências não lidas: nenhuma.

### 2. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. O formato do backup não muda. O programa em andamento não é afetado: o
capítulo sai do número da semana pendente (`pending.weekNumber`), que já existe.

### 3. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts`:

```ts
export const STORY_CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type StoryChapter = (typeof STORY_CHAPTERS)[number];
/** A chapter of the 66 days, or the epilogue shown when the next cycle starts. */
export type StoryCover = StoryChapter | "epilogue";
```

Função pública nova, `src/engine/progression/chapters.ts`, exportada por `src/engine/progression/index.ts`:

```ts
export function storyChapter(weekNumber: number): StoryChapter;
```

Constante nova em `src/engine/constants.ts`: `LAST_STORY_CHAPTER: StoryChapter = 10`. Nenhum `EngineError` novo. Nada
quebra: os tipos são novos e ninguém usa ainda.

### 4. Motor

#### 4.1 Regras

| Id | Regra | Origem | Constante | Teste |
|----|-------|--------|-----------|-------|
| CH-R1 | A revisão da semana N mostra o capítulo N, de 1 a 10 | Spec `chapter-covers`, corte mínimo item 1; `PRODUCT-SPEC.md` § Revisão no fim de cada semana do programa (uma revisão por semana) | `STORY_CHAPTERS` | `chapters.test.ts`: "a revisão da semana N abre o capítulo N" |
| CH-R2 | São 10 capítulos, um por semana do programa de 66 dias; o último é o 10 | `PRODUCT-SPEC.md` § Montagem do plano (Dia 66 = início + 65) e `DAYS_PER_WEEK`; `docs/SCREENS.md:215` (10 revisões por ciclo) | `LAST_STORY_CHAPTER = 10` | "há um capítulo por semana do programa": `LAST_STORY_CHAPTER === lastWeekNumber(programa de 66 dias)` e `STORY_CHAPTERS.length === LAST_STORY_CHAPTER` |
| CH-R3 | A tela do Dia 66 mostra o último capítulo | Spec, corte mínimo item 2 | `LAST_STORY_CHAPTER` | coberto por CH-R2; o `CycleEndView` usa a constante |
| CH-R4 | A semana 1 de um ciclo novo volta ao capítulo 1 | Spec, "Fora do corte" (o ciclo 2 repete os capítulos do ciclo 1) | n/a | "o ciclo seguinte recomeça no capítulo 1": `storyChapter(1)` depois de `storyChapter(10)` |
| CH-G1 | Guarda: semana abaixo de 1 vira 1; acima de 10, 10; fração arredonda para baixo | Sem origem de produto; o `pendingReview` só devolve semanas de 1 a 10. É proteção contra quebra de tela, sem efeito em plano ou XP | n/a | "semana fora da faixa cai no capítulo mais próximo": 0 → 1, 11 → 10 |

CH-G1 é a opção conservadora: a tela nunca fica sem capítulo nem lança erro. Não muda nada no plano do usuário.

#### 4.2 Pureza

`storyChapter` recebe um número e devolve um número. Sem relógio, sem I/O. A semana chega de `useWeeklyReview`, que já
calcula `pending.weekNumber` com o `now` na borda.

#### 4.3 e 4.4

Catálogo: N/A. Erros: nenhum código novo.

### 5. Telas

#### 5.1 Como evitar o texto por cima da capa (decisão D2)

As capas não vão para o fundo de tela cheia (`CelebrationBackdrop`). Elas vão para o espaço livre acima do texto, o slot
`hero` do `CelebrationScreen` (`src/ui/components/CelebrationScreen.tsx`, "Drawn centered in the free space above the
text; gets the size of that space"). O componente novo `ChapterCover` desenha a capa na largura disponível, na própria
proporção, com cantos arredondados, e nunca passa da altura do espaço livre. Quando o espaço é menor que a capa, ela é
recortada pelo ponto de foco (`coverFrame`, `src/ui/sceneFrame.ts`). Como a capa mora no espaço acima do texto, o texto
nunca fica por cima dela, em nenhum tamanho de tela.

Conta para a abertura da revisão, com os textos novos (estimativa; o `/test` mede):

| Viewport | Espaço livre estimado | Capa paisagem 580 × 340 (largura 358 ou 343) | Capa retrato 470 × 580 |
|----------|-----------------------|-----------------------------------------------|------------------------|
| 390 × 844 | cerca de 290 pt | 210 pt de altura, inteira | 290 pt, recortada pelo foco (natural 442) |
| 375 × 667 | cerca de 175 pt | 175 pt, recorte de cerca de 13% na altura | 175 pt, recortada pelo foco |

No fim do ciclo o conteúdo é longo e o espaço livre cai para o mínimo do `CelebrationScreen` (160 pt). Por isso a tela
passa `heroMinHeight={CHAPTER_COVER_HEIGHT}` (240 pt, provisório): a capa ganha 240 pt e a tela, que já rola, rola um
pouco mais.

#### 5.2 Abertura da revisão (`app/review/index.tsx`)

Com a capa do capítulo:

| Bloco do artboard `ReviewIntro` | Hoje | Com o capítulo | Componente |
|---------------------------------|------|----------------|------------|
| Fundo | `companion_notebook` → `review_intro` → `plan_day` | sem imagem de fundo (`backdrop={null}`, fundo do tema) | `CelebrationScreen` |
| Herói (espaço livre de cima) | vazio | capa N, inteira ou recortada pelo foco | `ChapterCover` (novo) |
| Eyebrow | "Semana N fechou" | "Capítulo N · semana N fechou" | `CelebrationScreen.eyebrow` |
| Título | "Hora da revisão" | título do capítulo ("Respiro") | `CelebrationScreen.title` |
| Corpo | "Duas notas por quest…" | frase do capítulo | `CelebrationScreen.body` |
| Tiles | Quests, Conclusão, Decisões | sem mudança | `StatTile` |
| Explicação das notas | era o corpo | linha pequena e apagada abaixo dos tiles, com o mesmo texto (`review.opening.body`/`bodyLast`) | `AppText variant="small" tone="muted"` |
| Botão, "Agora não", dica | sem mudança | sem mudança | `Button` |

Sem a capa (`chapterCover(...).source === null`), a tela inteira fica como hoje: mesmo fundo, mesmos textos, sem
herói (decisão D4).

Estados: carregando (`BootLoading`), erro (`ReviewError`), sem revisão (redirect), conteúdo. Nada muda neles. O toque
repetido continua guardado por `REPEAT_PRESS_GUARD_MS`.

#### 5.3 Fim do ciclo (`src/features/milestones/CycleEndView.tsx`)

Com a capa 10: `backdrop={null}`, `hero` com `ChapterCover` e `heroMinHeight={CHAPTER_COVER_HEIGHT}`; eyebrow
"Capítulo 10 · Harmonia" (dourado, como hoje). Título, corpo, tiles, cards e botões não mudam. A frase do capítulo 10
não aparece aqui: ela já aparece na revisão da semana 10, que abre logo antes, e o corpo do fim do ciclo já tem o texto
dele.

Sem a capa 10: a tela fica como hoje (`cycleEndScene()`, eyebrow "Dia 66 · ciclo completo").

#### 5.4 Contrato do ciclo seguinte (`app/(onboarding)/contract.tsx`), decisão D1

O `useStartNextCycle` passa a navegar para `/contract` com o parâmetro `from=cycle` (constante
`CONTRACT_FROM_NEXT_CYCLE = "cycle"`, no mesmo padrão de `SETTINGS_FROM_ONBOARDING`,
`src/features/backup/useImportBackup.ts:34`, lido com `useLocalSearchParams` como em `app/settings.tsx:26`). Com esse
parâmetro e a arte do epílogo presente, o topo do conteúdo do contrato mostra:

1. `ChapterCover` do epílogo com `maxHeight={CHAPTER_COVER_HEIGHT}`;
2. rótulo mono "EPÍLOGO" (`AppText variant="label" tone="accent"`, caixa alta);
3. a frase do epílogo (`AppText tone="muted"`).

Depois vem o contrato como hoje. Sem o parâmetro (primeiro onboarding, refazer o questionário, abrir o app com o
contrato pendente) ou sem a arte, o contrato fica igual ao de hoje.

#### 5.5 Componentes

- `ChapterCover` (novo, `src/ui/components/ChapterCover.tsx`, reexportado em `src/ui/index.ts`): capa decorativa,
  escondida do leitor de tela (`hiddenFromAccessibility`), cantos `radius.lg`, superfície lisa (`colors.surface`)
  quando a imagem falta ou falha. Mede a própria largura (`onLayout`) e calcula a altura por `coverHeight`. Usa
  `SceneImage` por dentro.
- `coverHeight` (novo, em `src/ui/sceneFrame.ts`): `min(largura / proporção, maxHeight)`, 0 sem largura.
- `CelebrationScreen`: prop opcional `heroMinHeight` (padrão `CELEBRATION_HERO_MIN_HEIGHT`, então as outras
  celebrações não mudam).
- Token novo `CHAPTER_COVER_HEIGHT = 240` em `src/ui/tokens.ts`, provisório.

Não reaproveitei o `SceneBanner` porque ele sempre aplica o véu do card (`SceneCardVeil`), que escurece a esquerda e a
base, justo onde ficam o rosto e a raposa em várias capas; e porque tem altura fixa, sem respeitar a proporção da capa.

#### 5.6 Acessibilidade

A capa é decorativa e fica fora do leitor de tela. O VoiceOver lê o eyebrow ("Capítulo 3 · semana 3 fechou"), o título
como cabeçalho e a frase. No contrato, lê "Epílogo" e a frase antes do título do contrato. Nenhum `Pressable` novo.

#### 5.7 Direção visual

A capa entra como uma ilustração de livro: inteira sempre que couber, com o fundo do tema em volta, sem véu nem texto
por cima. Não usei a skill `brainstorming` porque a rodada é autônoma e não há escolha estética aberta além da que a
spec e o achado C9 já fecham.

### 6. Saúde, notificações e privacidade

N/A. Nada lê nem escreve no Apple Health, nada agenda lembrete, nenhum dado sai do aparelho.

### 7. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/chapters.test.ts` (novo) | CH-R1, CH-R2, CH-R4 e CH-G1 |
| UI pura | `src/ui/__tests__/sceneFrame.test.ts` (acrescentar) | `coverHeight`: capa inteira quando cabe (358 × 1,706 → 209,85); limitada pelo `maxHeight` (retrato 343 / 0,81 → 240); largura 0 → 0 |
| Registro | `src/features/illustrations/__tests__/scenes.test.ts` (acrescentar a pasta `chapters` em `FOLDERS`) | todo arquivo da pasta está ligado, toda entrada tem arquivo, limite de 100 KB |
| Registro | `src/features/illustrations/__tests__/sceneImports.test.ts` (acrescentar `chapters` em `REGISTRIES`) | cada entrada aponta para o arquivo de mesmo nome |
| Registro | `src/features/illustrations/__tests__/chapterArt.test.ts` (novo) | as 11 capas ligadas; foco entre 0 e 1; capas 1 a 8 em paisagem (proporção > 1) e 9, 10 e epílogo em retrato (< 1); `chapterCover(n, {})` devolve `source: null` |
| Fallback | `src/features/illustrations/__tests__/chapterArt.test.ts` | `reviewChapterCover(3, {})` → `null`, e a abertura cai em `reviewIntroScene()` como hoje; `cycleEndChapterCover({})` → `null` |
| i18n | `src/i18n/__tests__/parity.test.ts` (existente) | as 24 chaves novas nos dois idiomas |

Fixtures `life-reset-run-1/2`: não mudam e não são afetadas (nenhuma regra de plano muda).

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en. Relógio pelo init script do `agent-browser`, como no `/test` da
`companion` (`docs/features/companion/test/report.md:160`): Dia 1 + 7·N dias abre a revisão da semana N (o
`pendingReview` pega a última semana fechada, `src/engine/progression/pending.ts:37`). É preciso um programa com quests
ativas.

| Id | Fluxo | Como produzir | Esperado |
|----|-------|---------------|----------|
| T1 | Revisão da semana 3 (sinal de pronto da spec) | relógio Dia 1 + 21 dias, `reload` | capa 3 no alto; "CAPÍTULO 3 · SEMANA 3 FECHOU"; título "Respiro" (en "Breath"); frase; tiles; explicação abaixo dos tiles; botões |
| T2 | Revisões das semanas 1, 5 e 6 (as três proporções de paisagem) | Dia 1 + 7, + 35, + 42 | a 390 a capa aparece inteira; a 375 recorte só na altura. Medir: base da capa acima do topo do eyebrow, e a cabeça da raposa visível |
| T3 | Revisão da semana 9 (retrato) | Dia 1 + 63 | capa recortada pelo foco, com o rosto e a raposa à vista; texto abaixo da capa |
| T4 | Revisão da semana 10 e fim do ciclo | Dia 1 + 66; salvar a revisão; voltar à Hoje | revisão com a capa 10 e a explicação `bodyLast`; depois o `CycleEnd` com a capa 10 de 240 pt, "CAPÍTULO 10 · HARMONIA", o resto como antes, rolagem até o fim |
| T5 | Epílogo no contrato | no `CycleEnd` com quest em formação, "Começar o próximo ciclo" | contrato com a capa do epílogo, "EPÍLOGO", a frase e o contrato abaixo; assinar leva à Hoje |
| T6 | Contrato sem epílogo | primeiro onboarding; e `reload` no contrato do ciclo novo | contrato igual ao de hoje |
| T7 | Ciclo 2, semana 1 | depois de T5, relógio + 7 dias | capítulo 1 de novo |
| T8 | Sem as capas | trocar as entradas de `CHAPTER_ART` por `null` na memória da página, como no C-fallback da `companion` | abertura com a Brasa no caderno e "Hora da revisão"; fim do ciclo com `cycle_end` e "Dia 66 · ciclo completo"; contrato sem epílogo |
| T9 | Troca de idioma no contrato com epílogo | seletor no topo | "EPÍLOGO"/"EPILOGUE" e a frase trocam junto |

Só no iPhone (vira 🔒 e roteiro manual): a capa desenhada pelo `Image` nativo no Expo Go, o recorte na tela real do
iPhone, a ordem de leitura do VoiceOver (capa ignorada, eyebrow, título, frase) e o T4/T5 com o relógio real, que só
acontecem no Dia 66 de um programa de verdade.

### 9. Critérios de aceite (resumo para o `/test`)

- A revisão da semana N (1 a 10) mostra a capa N e "Capítulo N" com o título do capítulo, nos dois idiomas.
- Em nenhum dos dois viewports o texto da abertura fica por cima da capa.
- O fim do ciclo mostra a capa 10 e "Capítulo 10 · Harmonia"; tiles, cards e botões continuam iguais.
- "Começar o próximo ciclo" leva ao contrato com o epílogo; o contrato do primeiro onboarding não mostra o epílogo.
- Sem a arte, cada uma das três telas fica como hoje.
- Ciclo 2, semana 1: capítulo 1.
- `pnpm gates` verde.

## Etapa 2. Blueprint técnico

### 10.1 Motor

`src/engine/types.ts` (acrescentar perto de `COMPANION_STAGES`):

```ts
export const STORY_CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type StoryChapter = (typeof STORY_CHAPTERS)[number];
export type StoryCover = StoryChapter | "epilogue";
```

`src/engine/constants.ts`:

```ts
/** One chapter per week of the 66-day program; the cycle end shows the last one. */
export const LAST_STORY_CHAPTER: StoryChapter = 10;
```

`src/engine/progression/chapters.ts` (novo):

```ts
import { LAST_STORY_CHAPTER } from "../constants";
import { STORY_CHAPTERS, type StoryChapter } from "../types";

const FIRST_STORY_CHAPTER: StoryChapter = STORY_CHAPTERS[0];

/** The chapter of a program week; out-of-range weeks fall on the nearest chapter. */
export function storyChapter(weekNumber: number): StoryChapter {
  const week = Math.floor(weekNumber);
  if (!(week > FIRST_STORY_CHAPTER)) return FIRST_STORY_CHAPTER;
  if (week >= LAST_STORY_CHAPTER) return LAST_STORY_CHAPTER;
  return week as StoryChapter;
}
```

(`!(week > 1)` também cobre `NaN`. O `desenvolvedor` pode trocar o `as` por uma busca em `STORY_CHAPTERS`, se o Biome
reclamar.)

`src/engine/progression/index.ts`: `export { storyChapter } from "./chapters";`.

`src/engine/__tests__/chapters.test.ts`, nomes dos testes:

- "CH-R1: a revisão da semana N abre o capítulo N" (1 a 10);
- "CH-R2: há um capítulo por semana do programa de 66 dias" (`lastWeekNumber` de um `ProgramInfo` com `endDate =
  addDays(startDate, PROGRAM_DAYS - 1)` igual a `LAST_STORY_CHAPTER` e a `STORY_CHAPTERS.length`);
- "CH-R4: o ciclo seguinte recomeça no capítulo 1";
- "CH-G1: semana fora da faixa cai no capítulo mais próximo" (0, -3, 11, 2,5 → 1, 1, 10, 2).

### 10.2 Assets

Copiar sem recompressão (como a `companion`, `assets/README.md:104`) de `docs/design/scenes/rpg/` para a pasta nova
`assets/illustrations/chapters/`:

```
assets/illustrations/chapters/
  chapter_1.webp … chapter_10.webp
  chapter_epilogue.webp
```

`assets/README.md`: uma linha na tabela de formatos ("Capa de capítulo (11) | paisagem 1 a 8, retrato 9, 10 e
epílogo | 455 × 300 a 580 × 340 e 470 × 580 a 470 × 600 px | WebP | 100 KB |
`assets/illustrations/chapters/chapter_{1..10,epilogue}.webp`") e um parágrafo curto: registro `CHAPTER_ART` em
`src/features/illustrations/chapterArt.ts`, proporção e foco de cada capa no mesmo arquivo, cópias sem recompressão.

### 10.3 UI

`src/ui/sceneFrame.ts`:

```ts
/** Height of an image as wide as `width`, at its own proportions, never taller than `maxHeight`. */
export function coverHeight(width: number, aspectRatio: number, maxHeight: number): number {
  if (width <= 0 || aspectRatio <= 0) return 0;
  return Math.min(width / aspectRatio, Math.max(0, maxHeight));
}
```

`src/ui/tokens.ts`:

```ts
/** Height a chapter cover gets on a screen that scrolls (cycle end, contract); provisional. */
export const CHAPTER_COVER_HEIGHT = 240;
```

`src/ui/components/ChapterCover.tsx` (novo):

```tsx
export interface ChapterCoverProps {
  /** Without an image, or when it fails to load, a plain surface of the same size. */
  source: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file. */
  aspectRatio: number;
  /** The cover keeps its proportions up to this height; past it, it is cropped around the focus. */
  maxHeight: number;
}

export function ChapterCover({ source, focus, aspectRatio, maxHeight }: ChapterCoverProps) {
  const [width, setWidth] = useState(0);
  const [failed, setFailed] = useState(false);
  const height = coverHeight(width, aspectRatio, maxHeight);
  return (
    <View
      style={[styles.cover, { height }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      {...hiddenFromAccessibility}
    >
      {source != null && !failed ? (
        <SceneImage source={source} focus={focus} aspectRatio={aspectRatio} onFailed={() => setFailed(true)} />
      ) : null}
    </View>
  );
}

// styles.cover: { alignSelf: "stretch", borderRadius: radius.lg, overflow: "hidden",
//                 backgroundColor: colors.surface, isolation: "isolate" }
```

`src/ui/components/CelebrationScreen.tsx` (pseudo-diff):

```diff
 export interface CelebrationScreenProps {
   backdrop: ReactNode;
+  /** Free space kept for the hero; the celebration minimum by default. */
+  heroMinHeight?: number;
 …
-        <View style={styles.hero} onLayout={onHeroLayout}>
+        <View style={[styles.hero, heroMinHeight !== undefined && { minHeight: heroMinHeight }]} onLayout={onHeroLayout}>
```

`src/ui/index.ts`: `export * from "./components/ChapterCover";`.

`src/ui/__tests__/sceneFrame.test.ts`: três casos de `coverHeight` listados na seção 7.

### 10.4 App

`src/features/illustrations/chapterArt.ts` (novo, no molde de `journeyArt.ts`):

```ts
export type ChapterArt = `chapter_${StoryCover}`;
export type ChapterArtSources = Partial<Record<ChapterArt, SceneSource>>;

export const MAX_CHAPTER_ART_BYTES = 100_000;

// Metro only bundles images imported statically, so every cover needs its own import.
export const CHAPTER_ART: Record<ChapterArt, SceneSource> = { chapter_1: chapter1Art, …, chapter_epilogue: epilogueArt };

/** Width / height of each cover file: 1 to 8 are landscape, 9, 10 and the epilogue portrait. */
export const CHAPTER_ART_ASPECT_RATIO: Record<ChapterArt, number> = {
  chapter_1: 580 / 340, chapter_2: 580 / 340, chapter_3: 580 / 340, chapter_4: 580 / 340,
  chapter_5: 455 / 300,
  chapter_6: 580 / 300, chapter_7: 580 / 300, chapter_8: 580 / 300,
  chapter_9: 470 / 580, chapter_10: 470 / 580,
  chapter_epilogue: 470 / 600,
};

/** Where each cover keeps the hero and the fox in view when it is cropped; provisional, set by eye. */
export const CHAPTER_ART_FOCUS: Record<ChapterArt, SceneFocus> = {
  chapter_1: { x: 0.5, y: 0.5 }, chapter_2: { x: 0.5, y: 0.7 }, chapter_3: { x: 0.5, y: 0.5 },
  chapter_4: { x: 0.5, y: 0.5 }, chapter_5: { x: 0.5, y: 0.5 }, chapter_6: { x: 0.5, y: 0.6 },
  chapter_7: { x: 0.5, y: 0.5 }, chapter_8: { x: 0.5, y: 0.5 }, chapter_9: { x: 0.5, y: 0.55 },
  chapter_10: { x: 0.5, y: 0.6 }, chapter_epilogue: { x: 0.5, y: 0.6 },
};

export interface CoverArt extends SceneArt {
  aspectRatio: number;
}

export function chapterCover(cover: StoryCover, art: ChapterArtSources = CHAPTER_ART): CoverArt {
  const key: ChapterArt = `chapter_${cover}`;
  return { source: pickScene(art, key), focus: CHAPTER_ART_FOCUS[key], aspectRatio: CHAPTER_ART_ASPECT_RATIO[key] };
}
```

`src/features/review/reviewScene.ts` (acrescentar):

```ts
/** The cover of the week's chapter; null when the art is missing, and the opening stays as before. */
export function reviewChapterCover(weekNumber: number, art: ChapterArtSources = CHAPTER_ART): CoverArt | null {
  const cover = chapterCover(storyChapter(weekNumber), art);
  return cover.source !== null ? cover : null;
}
```

`src/features/milestones/phaseScene.ts` (acrescentar):

```ts
export function cycleEndChapterCover(art: ChapterArtSources = CHAPTER_ART): CoverArt | null {
  const cover = chapterCover(LAST_STORY_CHAPTER, art);
  return cover.source !== null ? cover : null;
}
```

`src/features/illustrations/useChapterText.ts` (novo): `label(chapter)`, `title(cover)` e `line(cover)` sobre as chaves
`chapters.chapter_<n>.title` e `.line`, para as três telas não repetirem a chave montada.

`app/review/index.tsx` (pseudo-diff):

```diff
-  const scene = reviewIntroScene();
+  const cover = reviewChapterCover(pending.weekNumber);
+  const chapter = storyChapter(pending.weekNumber);
+  const scene = cover === null ? reviewIntroScene() : null;
+  const explanation = opening.nextWeekNumber === null
+    ? t("review.opening.bodyLast")
+    : t("review.opening.body", { week: opening.nextWeekNumber });
 …
   <CelebrationScreen
-      backdrop={<CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" />}
+      backdrop={scene ? <CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" /> : null}
+      hero={cover ? (space) => (
+        <View style={styles.coverSlot}>
+          <ChapterCover source={cover.source} focus={cover.focus} aspectRatio={cover.aspectRatio} maxHeight={space.height} />
+        </View>
+      ) : undefined}
-      eyebrow={t("review.opening.eyebrow", { week: pending.weekNumber })}
-      title={t("review.opening.title")}
-      body={…}
+      eyebrow={cover ? t("review.opening.chapterEyebrow", { chapter, week: pending.weekNumber })
+                     : t("review.opening.eyebrow", { week: pending.weekNumber })}
+      title={cover ? chapterText.title(chapter) : t("review.opening.title")}
+      body={cover ? chapterText.line(chapter) : explanation}
 …
       <View style={styles.tiles}>…</View>
+      {cover ? <AppText variant="small" tone="muted">{explanation}</AppText> : null}
```

`styles.coverSlot`: `{ alignSelf: "stretch", paddingHorizontal: space[4] }`. O `storyChapter` vem de
`@/engine/progression`, como os outros imports do motor nas telas e hooks; se a tela não puder importar o motor
direto, o `reviewChapterCover` devolve também o número do capítulo.

`src/features/milestones/CycleEndView.tsx` (pseudo-diff):

```diff
-  const scene = cycleEndScene();
+  const cover = cycleEndChapterCover();
+  const scene = cover === null ? cycleEndScene() : null;
 …
-      backdrop={<CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" />}
+      backdrop={scene ? <CelebrationBackdrop … /> : null}
+      heroMinHeight={cover ? CHAPTER_COVER_HEIGHT : undefined}
+      hero={cover ? (space) => <View style={styles.coverSlot}><ChapterCover … maxHeight={space.height} /></View> : undefined}
-      eyebrow={text.cycleEyebrow}
+      eyebrow={cover ? text.cycleChapterEyebrow : text.cycleEyebrow}
```

`useMilestoneText` ganha `cycleChapterEyebrow`: `t("milestones.cycleEnd.chapterEyebrow", { chapter:
LAST_STORY_CHAPTER, title: <título do capítulo 10> })`.

`src/features/milestones/useStartNextCycle.ts` (pseudo-diff):

```diff
-function leaveTo(href: "/" | "/today" | "/contract"): void {
+function leaveTo(href: "/" | "/today" | typeof NEXT_CYCLE_CONTRACT): void {
 …
-      if (today <= loaded.program.endDate) return leaveTo("/contract");
+      if (today <= loaded.program.endDate) return leaveTo(NEXT_CYCLE_CONTRACT);
 …
-      leaveTo("/contract");
+      leaveTo(NEXT_CYCLE_CONTRACT);
```

com `export const CONTRACT_FROM_NEXT_CYCLE = "cycle"` e `NEXT_CYCLE_CONTRACT = { pathname: "/contract", params: {
from: CONTRACT_FROM_NEXT_CYCLE } }` no mesmo arquivo (o tipo exato de `Href` fica com o `desenvolvedor`).

`app/(onboarding)/contract.tsx` (pseudo-diff):

```diff
+  const { from } = useLocalSearchParams<{ from?: string }>();
+  const epilogue = from === CONTRACT_FROM_NEXT_CYCLE ? chapterCover("epilogue") : null;
 …
     <Screen scroll accessory={<LanguageToggle />} footer={footer}>
+      {epilogue?.source ? (
+        <View style={styles.epilogue}>
+          <ChapterCover source={epilogue.source} focus={epilogue.focus} aspectRatio={epilogue.aspectRatio} maxHeight={CHAPTER_COVER_HEIGHT} />
+          <AppText variant="label" tone="accent" style={styles.eyebrow}>{chapterText.title("epilogue")}</AppText>
+          <AppText tone="muted">{chapterText.line("epilogue")}</AppText>
+        </View>
+      ) : null}
       <View style={styles.heading}>…
```

Testes do `src/features/illustrations/__tests__/`: ver seção 7.

### 10.5 i18n

Mesma árvore em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, pela skill `/i18n-sync`. Os títulos vêm da decisão de
2026-11-16 registrada na spec; as frases saem deste plano (a spec delegou ao `/analyze`). Nenhuma foi copiada do app de
referência.

```
review.opening.chapterEyebrow   "Capítulo {{chapter}} · semana {{week}} fechou" | "Chapter {{chapter}} · week {{week}} closed"
milestones.cycleEnd.chapterEyebrow "Capítulo {{chapter}} · {{title}}" | "Chapter {{chapter}} · {{title}}"
chapters.chapter_1.title   "Despertar"      | "Awakening"
chapters.chapter_1.line    "A primeira semana foi feita de começos pequenos. Eles contam."
                           | "The first week was made of small starts. They count."
chapters.chapter_2.title   "Força"          | "Strength"
chapters.chapter_2.line    "A força vem de repetir, não de exagerar."
                           | "Strength comes from repeating, not from overdoing it."
chapters.chapter_3.title   "Respiro"        | "Breath"
chapters.chapter_3.line    "Três semanas de base. O que era esforço começa a ficar leve."
                           | "Three weeks of groundwork. What took effort starts to feel lighter."
chapters.chapter_4.title   "Liberdade"      | "Freedom"
chapters.chapter_4.line    "Com a base firme, sobra espaço para crescer."
                           | "With solid ground under you, there is room to grow."
chapters.chapter_5.title   "Disciplina"     | "Discipline"
chapters.chapter_5.line    "Nos dias sem vontade, a âncora faz o trabalho."
                           | "On the days you don't feel like it, the anchor does the work."
chapters.chapter_6.title   "Equilíbrio"     | "Balance"
chapters.chapter_6.line    "As metas sobem e o ritmo se mantém. Você achou o seu passo."
                           | "The goals go up and the pace holds. You found your stride."
chapters.chapter_7.title   "Propósito"      | "Purpose"
chapters.chapter_7.line    "Seus hábitos já contam quem você está virando."
                           | "Your habits already tell who you are becoming."
chapters.chapter_8.title   "Transformação"  | "Transformation"
chapters.chapter_8.line    "O que pedia esforço agora acontece quase sozinho."
                           | "What used to take effort now almost happens on its own."
chapters.chapter_9.title   "Conquista"      | "Achievement"
chapters.chapter_9.line    "As metas chegam ao alvo. Falta pouco."
                           | "The goals are reaching their targets. Almost there."
chapters.chapter_10.title  "Harmonia"       | "Harmony"
chapters.chapter_10.line   "Sessenta e seis dias depois, a rotina é sua."
                           | "Sixty-six days in, the routine is yours."
chapters.chapter_epilogue.title "Epílogo"   | "Epilogue"
chapters.chapter_epilogue.line  "Um ciclo novo começa de onde você parou: as metas que você atingiu seguem com você."
                                | "A new cycle starts where you left off: the goals you reached come with you."
```

São 24 chaves por idioma. Nenhum `errors.<CODE>` novo. O risco da spec sobre os títulos do gerador ("Construção" e
"Consolidação" nos capítulos 2 e 3) não existe com os títulos decididos, que não usam nome de fase. A frase do epílogo
segue o `PRODUCT-SPEC.md` § Fases dos 66 dias (as quests em formação seguem para o ciclo seguinte partindo das metas
atingidas), e o epílogo só aparece no caminho que leva essas quests.

### 10.6 Docs

- `docs/SCREENS.md`: linha `ReviewIntro` (capa do capítulo da semana no alto, "Capítulo N" e o título, a frase; sem a
  capa, como antes); linha `CycleEnd` (capa e título do capítulo 10; sem ela, `cycle_end`); linha `Contract` (epílogo no
  topo quando vem de "Começar o próximo ciclo"); coluna Spec com `chapter-covers`; a linha da tabela "sem artboard"
  passa a dizer "capa no espaço acima do texto, padrão celebração". O `AGENTS.md` pede o `SCREENS.md` no mesmo commit da
  mudança de tela; aqui ele vai no commit `docs(docs)` logo depois do app, como nas features anteriores.
- `AGENTS.md` § Design system: `ChapterCover`, `coverHeight` na lista das funções puras, `heroMinHeight` do
  `CelebrationScreen`; § Ilustrações: registro `CHAPTER_ART` em `src/features/illustrations/chapterArt.ts`.

### 10.7 Árvore de arquivos

```
assets/illustrations/chapters/chapter_{1..10,epilogue}.webp   novo (11)
assets/README.md                                              editar
src/engine/types.ts                                           editar
src/engine/constants.ts                                       editar
src/engine/progression/chapters.ts                            novo
src/engine/progression/index.ts                               editar
src/engine/__tests__/chapters.test.ts                         novo
src/ui/sceneFrame.ts                                          editar
src/ui/tokens.ts                                              editar
src/ui/components/ChapterCover.tsx                            novo
src/ui/components/CelebrationScreen.tsx                       editar
src/ui/index.ts                                               editar
src/ui/__tests__/sceneFrame.test.ts                           editar
src/i18n/pt-BR.ts, src/i18n/en.ts                             editar
src/features/illustrations/chapterArt.ts                      novo
src/features/illustrations/useChapterText.ts                  novo
src/features/illustrations/__tests__/chapterArt.test.ts       novo
src/features/illustrations/__tests__/scenes.test.ts           editar
src/features/illustrations/__tests__/sceneImports.test.ts     editar
src/features/review/reviewScene.ts                            editar
src/features/milestones/phaseScene.ts                         editar
src/features/milestones/CycleEndView.tsx                      editar
src/features/milestones/useMilestoneText.ts                   editar
src/features/milestones/useStartNextCycle.ts                  editar
app/review/index.tsx                                          editar
app/(onboarding)/contract.tsx                                 editar
docs/SCREENS.md                                               editar
AGENTS.md                                                     editar
```

### 10.8 Ordem de implementação e de commit

1. `feat(engine): story chapter of each program week`: tipos, constante, `chapters.ts`, teste.
2. `feat(assets): chapter covers`: 11 capas e `assets/README.md`. Passa sozinho: o `scenes.test.ts` ainda não conhece a
   pasta.
3. `feat(ui): chapter cover and hero minimum height`: `ChapterCover`, `coverHeight`, token, prop, teste.
4. `feat(i18n): chapter titles and lines`: vem antes do app porque as chaves do `t()` são tipadas
   (`.claude/cycle-policy.md` § 6).
5. `feat(app): chapter covers on the review opening, cycle end and next-cycle contract`: registro, testes do registro,
   telas.
6. `docs(docs): chapter covers in the screen inventory` (`docs/SCREENS.md`) e `docs(claude): chapter cover in the
   design system` (`AGENTS.md`).
7. `docs(features): chapter-covers`.

## Decisões tomadas sem perguntar

| Id | Decisão adotada | Alternativa descartada | Por quê |
|----|-----------------|------------------------|---------|
| D1 | Epílogo no topo do `Contract`, só quando a navegação vem de "Começar o próximo ciclo" (parâmetro `from=cycle`) | (a) tirar o epílogo do corte; (b) descobrir pelo banco se o programa é continuação de outro já terminado (consulta nova no `ProgramRepository`); (c) mostrar no aviso de fundação do Dia 1 da Hoje | A spec põe o epílogo no corte, então (a) contraria o degrau 1. O `SCREENS.md` (fluxo "Backup e refazer o questionário") manda "começar o próximo ciclo" para o `Contract`, que é a primeira tela do ciclo novo. O parâmetro mexe só no app, segue o padrão `from` dos Ajustes e não toca a camada de dados, então tem o menor raio. Custo: quem fecha o app no contrato e volta não vê o epílogo de novo, e quem refaz o questionário no fim do ciclo também não vê |
| D2 | A capa vai no espaço livre acima do texto (slot `hero`), na própria proporção, recortada pelo foco só quando não cabe | (a) capa como fundo de tela cheia, ajustando só o foco; (b) "Capítulo N" e o título escritos sobre a base da capa; (c) esperar versões verticais das capas | (a) repete o C9: na paisagem, o foco y perde efeito e o texto da metade de baixo cobre a raposa. (b) cobre a raposa, que fica na metade de baixo em quase todas as capas. (c) depende de arte que não existe. O slot `hero` já existe e já encolhe para caber, então não há texto sobre a arte em tamanho nenhum |
| D3 | Na abertura com capa: eyebrow "Capítulo N · semana N fechou", título do capítulo, frase como corpo, e a explicação das notas em linha pequena abaixo dos tiles | Manter "Hora da revisão" como título e pôr o capítulo só no eyebrow; ou mostrar dois títulos | A spec pede "Capítulo N" e o título desenhados pelo app e quer que a semana pareça um marco. O botão "Começar a revisão" continua dizendo o que a tela faz, e nenhum texto atual some |
| D4 | Sem a capa, a tela inteira volta ao que é hoje (fundo, eyebrow, título e corpo atuais) | Manter o texto do capítulo e trocar só a arte | A spec liga "Capítulo N" e o título à capa (corte, item 1) e diz que sem ela a abertura usa a arte atual. É o mesmo padrão do fallback da `companion` ("sem nenhuma arte do companheiro, cada tela fica como antes") |
| D5 | No fim do ciclo, eyebrow "Capítulo 10 · Harmonia" no lugar de "Dia 66 · ciclo completo"; título e corpo ficam | Juntar os três ("Capítulo 10 · Harmonia · ciclo completo") ou mostrar também a frase do capítulo 10 | O rótulo de três partes quebra em duas linhas no iPhone SE. A frase do capítulo 10 já aparece na revisão da semana 10, que abre logo antes. O título "Não é a linha de chegada" continua dizendo que o ciclo acabou |
| D6 | Capas numa pasta e num registro próprios (`assets/illustrations/chapters/`, `CHAPTER_ART`), copiadas sem recompressão | Pôr as capas em `extras/` e no `EXTRA_ART` | O `scenes.test.ts` amarra uma pasta por registro (`FOLDERS`), e a `companion` e a `journey-map` fizeram assim. As 11 têm menos de 100 KB (a maior, 77 328 B) |
| D7 | Mapeamento semana → capítulo no motor (`storyChapter`), com teste | Fazer a conta na feature | A semana do programa é dado do motor, a `companion` fez o mesmo com `companionStage`, e a política manda o motor primeiro, com teste |
| D8 | Token `CHAPTER_COVER_HEIGHT = 240` e focos por capa, ambos provisórios e visuais | Altura igual ao mínimo da celebração (160) | Com 160 pt a capa retrato do capítulo 10 mostraria só 38% da altura. O `/test` mede e ajusta |

## Perguntas em aberto

Nenhuma bloqueia o `/develop`. As marcadas "levar ao relatório" vão para o relatório final do `/cycle`.

1. **P1, levar ao relatório.** O `PRODUCT-SPEC.md` não fala de capítulos. Acrescentar em § Fases dos 66 dias, logo
   depois de "Companheiro"? Texto proposto: "**Capítulos:** cada semana do programa é um capítulo, com capa, título e
   uma frase, mostrado na abertura da revisão daquela semana. O fim do ciclo mostra o capítulo 10, e o começo do ciclo
   seguinte, o epílogo. O ciclo seguinte repete os mesmos capítulos. É só visual; não mexe em regra, XP nem plano."
   Opções: acrescentar como está; acrescentar com outro texto; não acrescentar. Adotado no código: a regra da spec
   (CH-R1 a CH-R4), sem editar o `PRODUCT-SPEC.md`, que a política proíbe. Recomendação: acrescentar.
2. **P2, levar ao relatório.** As 11 frases (seção 10.5) foram escritas nesta análise, porque a spec delegou ao
   `/analyze`. Quer reescrever alguma? Adotado: as da tabela. Recomendação: ler as duas colunas no `/test` (T1 a T5) e
   trocar só o que soar estranho.
3. **P3, levar ao relatório.** Epílogo (D1): o caminho "refazer o questionário" no fim do ciclo também começa um ciclo
   novo, mas não mostra o epílogo. Quer que mostre? Opções: deixar só no "Começar o próximo ciclo" (adotado, menor
   raio); detectar pelo banco que o programa novo veio depois de um ciclo terminado (consulta nova no
   `ProgramRepository`, sem migration). Recomendação: manter o adotado; o refazer é um recomeço do zero.
4. **P4.** Com as capas ligadas, a Brasa dormindo no caderno (`companion_notebook`) deixa de aparecer na abertura da
   revisão e vira só fallback; a raposa continua presente, porque está em todas as capas. A pendência
   `docs/PENDING.md:685` (refazer `companion_notebook` e `companion_fistbump`) perde metade do motivo. Adotado: seguir a
   spec, que já trata essa cadeia como "a arte atual". Recomendação: o `/review` anota na pendência que a cena do
   caderno agora só aparece sem as capas.

## Pendências manuais

O que exige ação sua fora do código. O `/develop` não tenta resolver e o `/test` não reprova por isso.

- **Conferir os capítulos no iPhone.** Depois do merge, no Expo Go, sem build novo, sem backup e sem permissão. (1)
  `pnpm start` e ler o QR; (2) na próxima revisão semanal, ver a capa do capítulo da semana no alto, inteira, com o
  texto abaixo dela e a raposa à vista; (3) com o VoiceOver ligado, conferir que ele pula a capa e lê "Capítulo N ·
  semana N fechou", o título e a frase; (4) no Dia 66, depois da revisão da semana 10, ver o fim do ciclo com a capa 10;
  (5) em "Começar o próximo ciclo", ver o epílogo no topo do contrato. Os passos 4 e 5 só acontecem no fim de um
  programa real. O `/review` copia este item para o `docs/PENDING.md`.
- **Ler as frases dos capítulos** (P2) e dizer se alguma deve mudar.

Nada a reinstalar. Nenhuma migration, então nenhum backup antes. Rollback: reverter os commits basta, e nenhum dado fica
órfão.

## Só verificável no iPhone (vira 🔒)

- Capa desenhada pelo `Image` nativo no Expo Go e o recorte na tela real.
- Ordem de leitura do VoiceOver nas três telas.
- Fim do ciclo e epílogo com o relógio real, no Dia 66 de um programa de verdade.
