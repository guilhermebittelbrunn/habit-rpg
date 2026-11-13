# Plano: arte nos avisos da Hoje, no check-in e na revisão

Spec de origem: [`specs/art-today-states.md`](../../../../specs/art-today-states.md) (status `approved`, roadmap
F8). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões que dependiam dele estão
em "Perguntas em aberto", cada uma com a opção adotada.

IDs locais deste plano: `ATS-D` (decisão), `ATS-Q` (pergunta), `ATS-P` (pendência manual).

---

# Etapa 1: análise

## 1. Contexto

### 1.1 Resumo

Sete artes que já existem em `docs/design/scenes/extras/` entram no app: `hard_day` no aviso de dia difícil,
`rescue` no aviso de resgate, `all_done` na aba A fazer vazia depois do dia completo, `review_intro` no fundo da
abertura da revisão e `energy_low`, `energy_normal` e `energy_high` nas opções da folha de check-in. Sem a arte,
cada lugar fica como está hoje.

### 1.2 Objetivos

- Copiar as sete artes para `assets/illustrations/extras/` sem recompressão e ligá-las no registro `EXTRA_ART`.
- Aviso de dia difícil com a miniatura `hard_day` de 56 pt no `leading` do `Notice`.
- Aviso de resgate com a miniatura `rescue` no lugar da cena da quest.
- Aba A fazer vazia, no dia completo de hoje, com a cena `all_done` acima do texto atual.
- Abertura da revisão com `review_intro` como fundo, no lugar da cena de `plan_day`.
- Cada opção da folha de energia com o retrato do nível, no lugar do ícone vetorial.
- Em todos os lugares, registro sem a arte devolve o visual de hoje.

### 1.3 Fora de escopo

- Mudar o texto dos avisos (spec, "Fora do corte").
- Animação nas artes (spec, "Fora do corte").
- A faixa do resultado da revisão (`ReviewBand`, `src/features/review/ReviewBand.tsx:10`): continua com
  `plan_day` (spec, pergunta em aberto 2, ATS-Q2).
- O selo de energia do cabeçalho da Hoje (`src/features/today/TodayHeader.tsx:51`): continua com o
  `EnergyIcon` de 13 pt. A spec pede o retrato só na folha.
- As outras artes de `docs/design/scenes/extras/` (classes, faixas, avatar, medalhas, fases): são das specs
  `art-character-identity` e `art-milestones`.
- Rótulo de acessibilidade próprio para cada arte (ATS-Q4).

### 1.4 Corte mínimo

É o corte da spec inteiro: as sete artes nos cinco lugares, com o fallback. A fatia é pequena (sete arquivos,
um bloco no registro e cinco trocas de `source`), e cortar mais deixaria arte copiada sem uso, o que o teste do
registro reprova (`scenes.test.ts:100`).

### 1.5 Camadas, Expo Go e dependências

| Camada | Impacto |
|--------|---------|
| `engine` | N/A. Só lê o tipo `Energy` (`src/engine/types.ts:310`) |
| `data` | N/A |
| `health` | N/A |
| `assets` | sete `.webp` em `assets/illustrations/extras/` |
| `ui` | um token novo, `ENERGY_PORTRAIT_SIZE`. Nenhum componente novo nem alterado: `Notice` (`leading`, `src/ui/components/Notice.tsx:22`), `OptionRow` (`leading`, `src/ui/components/OptionRow.tsx:20`), `SceneThumb`, `SceneImage` e `CroppedImage` já atendem |
| `app` | registro das artes e helpers em `scenes.ts`; `reviewIntroScene` em `reviewScene.ts`; `TodayNotices`, `EnergySheet`, um componente novo `TodayAllDoneScene`, `app/(tabs)/today.tsx` e `app/review/index.tsx` |
| `i18n` | N/A (ATS-Q4) |
| docs | `assets/README.md` (tabela de formatos e contagem) |

- **Roda no Expo Go?** Sim. Nenhuma dependência nova: `Image` do React Native e `react-native-svg`, já usados.
- **Depende de** `today-visual` e `review-polish`, as duas com todas as etapas `done`
  (`docs/features/today-visual/STATE.md`, `docs/features/review-polish/STATE.md`).
- **Regra do motor:** nenhuma muda. O `PRODUCT-SPEC.md` não muda.
- **`quantity-progress` (não commitada):** nenhum arquivo dela é tocado. Esta spec não mexe em
  `TodayQuestList.tsx`, `useQuestActions.ts`, `useTodayQuests.ts`, `useQuestText.ts`, `QuestCard.tsx`,
  `ChainCard.tsx`, `QuestControls.tsx`, `ProgressBar.tsx` nem nos dicionários de `src/i18n`.

### 1.6 Fontes lidas

- `specs/art-today-states.md`, inteira, com as notas da auditoria de 2026-11-12.
- `docs/PRODUCT-SPEC.md` § Ilustrações (linhas 394 a 410): estilo, formatos 3:2 e 1:1.
- `docs/design/art-prompts.md` § Estados da Hoje e retratos (lotes 14 e 15) e a tabela de lotes chegados em
  2026-11-12.
- `docs/SCREENS.md`: linhas de `Main`, `EnergyCheckin`, `HardDay`, `TodayStates` e `ReviewIntro`; fluxos "Dia
  normal" e "Fim de semana".
- Protótipo: `HardDay.dc.html` (aviso com ícone de 22 pt, sem imagem), `TodayStates.dc.html` (resgate com
  miniatura de 56 px e raio 12 usando a cena da quest), `EnergyCheckin.dc.html` (opções com um glifo de
  22 px), `ReviewIntro.dc.html` (fundo `plan_day`) e `Main.dc.html` ("Tudo feito por hoje." só em texto). A spec
  pede arte onde o protótipo não desenha; pela ordem de autoridade de `docs/design/README.md`, a spec vence.
- `assets/README.md` e os planos de `illustrations` e `quest-card-scenes` (cópia sem recompressão, D265; limites
  de peso, D238).
- Código: `src/features/illustrations/scenes.ts`, `__tests__/scenes.test.ts`, `src/features/today/TodayNotices.tsx`,
  `EnergySheet.tsx`, `app/(tabs)/today.tsx`, `app/review/index.tsx`, `src/features/review/reviewScene.ts`,
  `ReviewBand.tsx`, `src/ui/components/{Notice,OptionRow,Scene,CroppedImage,SceneStrip}.tsx`,
  `src/ui/sceneFrame.ts`, `src/ui/tokens.ts`, `biome.json`, `vitest.config.ts`.
- `specs/art-character-identity.md`, para planejar o registro junto com ela.

Referências não lidas: nenhuma.

## 2. Dados (SQLite)

N/A. Nenhuma tabela, coluna, migration ou mudança no formato do backup. O programa em andamento não muda.

## 3. Contrato: tipos do motor

N/A. Nenhum tipo do motor muda; `Energy` e `QuestId` só são lidos.

## 4. Motor (`src/engine`)

### 4.1 Regras

Nenhuma regra do motor entra ou muda. A única regra da fatia é de apresentação e vem da spec:

| Regra | Origem | Constante | Teste |
|-------|--------|-----------|-------|
| Sem a arte, cada lugar continua como hoje | spec, corte mínimo, último item | - | `scenes.test.ts` (bloco novo) e `reviewScene.test.ts` |
| Artes extras até 100 KB, `.webp`, com entrada no registro | `scenes.ts:52` (`MAX_EXTRA_ART_BYTES`), plano `illustrations` D238 | `MAX_EXTRA_ART_BYTES` (existe) | `scenes.test.ts:90`, `:100`, `:112`, `:122` (existem) |

### 4.2 Casos de referência

As fixtures `life-reset-run-1/2` não são afetadas: nada no motor muda.

## 5. Telas (`app/` + `src/features`)

### 5.1 Rotas

Nenhuma rota nova. Mudam `app/(tabs)/today.tsx` (estado vazio) e `app/review/index.tsx` (fundo).

### 5.2 Origem das artes

As sete vêm de `docs/design/scenes/extras/`, medidas em 2026-11-12:

| Arte | Dimensão | Bytes | Limite | Lugar |
|------|----------|-------|--------|-------|
| `hard_day.webp` | 753 × 500 (3:2) | 40 476 | 100 000 | aviso de dia difícil |
| `rescue.webp` | 755 × 500 (3:2) | 30 318 | 100 000 | aviso de resgate |
| `all_done.webp` | 753 × 499 (3:2) | 45 356 | 100 000 | aba A fazer vazia, dia completo |
| `review_intro.webp` | 755 × 499 (3:2) | 44 726 | 100 000 | fundo da abertura da revisão |
| `energy_low.webp` | 613 × 612 (1:1) | 34 132 | 100 000 | opção "Baixa" |
| `energy_normal.webp` | 613 × 612 (1:1) | 38 822 | 100 000 | opção "Normal" |
| `energy_high.webp` | 613 × 613 (1:1) | 43 704 | 100 000 | opção "Alta" |

Soma: 277 534 B. Todas abaixo de `MAX_EXTRA_ART_BYTES`, então entram como estão, sem `cwebp` (mesmo critério
da D265 em `quest-card-scenes`). Os nomes já são os ids do registro. O bundle de ilustrações passa de 38 arquivos
e 1 873 882 B para 45 arquivos e 2 151 416 B.

### 5.3 Componentes por bloco do artboard

**`HardDay`** (aviso no topo da lista):

| Bloco | Hoje | Depois |
|-------|------|--------|
| Card com borda laranja | `Notice tone="accent"` (`TodayNotices.tsx:68`) | igual |
| Imagem à esquerda | nenhuma | `SceneThumb` com `hard_day`, 56 pt (`NOTICE_THUMB_SIZE`, `tokens.ts:171`), no `leading`. Sem a arte no registro, `leading` fica `undefined` e o card volta a ser só texto |
| Título, corpo, link "Voltar ao plano normal" | `Notice` | igual |

**`TodayStates`** (aviso de resgate):

| Bloco | Hoje | Depois |
|-------|------|--------|
| Miniatura de 56 pt | `SceneThumb` com `questScene(questId)` (`TodayNotices.tsx:50`) | `SceneThumb` com `rescue`. Sem a arte, volta à cena e ao foco da quest |
| Eyebrow "RESGATE · <quest>", corpo, botão | `Notice` | igual; o nome da quest continua no eyebrow |

**`Main`** (aba A fazer vazia depois do dia completo, `today.tsx:129` e `:238`):

| Bloco | Hoje | Depois |
|-------|------|--------|
| Cena | nenhuma | `TodayAllDoneScene` (novo, em `src/features/today`): a cena 3:2 inteira, largura total, raio `lg`, fundo `surface`. Sem a arte ou se a imagem falhar ao carregar, não desenha nada |
| Texto "Tudo feito por hoje." | `AppText tone="muted"` | igual, logo abaixo da cena |

A cena aparece só quando o texto mostrado é `today.empty.allDone`: aba A fazer, `board.fullDay` e o dia
selecionado é hoje. Aba vazia por outros motivos (tudo pulado, dia passado completo) continua só com texto.

**`EnergyCheckin`** (folha):

| Bloco | Hoje | Depois |
|-------|------|--------|
| Ícone de cada opção | `EnergyIcon` de 22 pt (`EnergySheet.tsx:58`) | `CroppedImage` redondo de 56 pt (`ENERGY_PORTRAIT_SIZE`, novo) com o recorte de cabeça e ombros (`ENERGY_PORTRAIT_CROP`). Sem o retrato no registro, volta ao `EnergyIcon` |
| Rótulo, descrição, estado marcado, desabilitado durante a gravação | `OptionRow` | igual |

**`ReviewIntro`**:

| Bloco | Hoje | Depois |
|-------|------|--------|
| Fundo | `CelebrationBackdrop` com `plan_day` e véu `graduation` (`app/review/index.tsx:47`) | `CelebrationBackdrop` com `review_intro` e o mesmo véu. Sem a arte, volta a `plan_day` |
| Eyebrow, título, tiles, botões | `CelebrationScreen` | igual |

### 5.4 Estados

Nenhum estado de carregamento, erro ou gravação novo. As artes são estáticas, empacotadas pelo Metro. O
toque repetido continua bloqueado como hoje (`disabled={isSaving}` na folha e no resgate). Falha ao carregar a
imagem: `SceneThumb` e `CroppedImage` mostram o quadrado liso de `surface` (`Scene.tsx:96`,
`CroppedImage.tsx:32`), e `TodayAllDoneScene` some, deixando só o texto.

### 5.5 iPhone SE (375 × 667)

- Avisos: miniatura de 56 pt, igual ao resgate de hoje; o texto ao lado tem cerca de 249 pt de largura. A 3x, a
  miniatura usa 168 px de uma imagem com 500 px de altura, então fica nítida.
- Folha de energia: cada linha passa de 52 pt (`OPTION_ROW_MIN_HEIGHT`) para cerca de 74 pt (56 pt de retrato
  mais 8 pt de margem em cima e embaixo). As três opções, o título e o "Pular" somam perto de 420 pt, abaixo do
  teto da folha (`SHEET_MAX_HEIGHT_RATIO` de 0,9, cerca de 600 pt no SE). O recorte de 70% do lado dá 429 px de
  fonte para 168 px de tela, e o rosto ocupa a maior parte do círculo.
- Cena do dia completo: 343 × 229 pt no SE. A tela rola e a aba está vazia, então nada fica escondido.
- Fundo da revisão: igual ao de hoje (mesma proporção e resolução da cena `plan_day`).

### 5.6 Acessibilidade

As artes são decorativas, como todas as ilustrações do app: `SceneThumb`, `SceneImage` e `CroppedImage` já
aplicam `hiddenFromAccessibility` (`Scene.tsx:21`). O texto ao lado diz o mesmo que a imagem (o título do
aviso, o rótulo da opção, "Tudo feito por hoje."), e o `OptionRow` já tem `accessibilityLabel` próprio. Por isso
nenhuma chave de i18n entra (ATS-Q4).

### 5.7 i18n

N/A. Nenhum texto novo nem alterado.

## 6. Saúde, notificações e privacidade

N/A.

## 7. Testes (Vitest)

| Arquivo | Nível | O que prova |
|---------|-------|-------------|
| `src/features/illustrations/__tests__/scenes.test.ts` | unidade + arquivos | lista exata de `EXTRA_ART_NAMES` com as sete artes; os testes de pasta que já existem pegam nome errado, arquivo sem entrada, entrada sem arquivo e peso; bloco novo para `extraScene`, `extraSceneOr`, `rescueNoticeScene`, `energyPortrait`, `EXTRA_SCENE_FOCUS` e `ENERGY_PORTRAIT_CROP` |
| `src/features/review/__tests__/reviewScene.test.ts` (novo) | unidade | a abertura usa `review_intro`; sem ela, a cena e o foco de `plan_day` |

Telas não têm teste unitário (AGENTS.md § Testes): o resto vai para a passada do `/test` (§8).

## 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`. Estados produzidos como na `today-visual` e na
`review-polish`: onboarding no Dia 1, relógio da página adiantado, conclusões marcadas na própria Hoje.

- **T1. Dia difícil.** Abrir a Hoje, escolher "Baixa" na folha. Esperado: aviso "Hoje vale o mínimo" com a
  miniatura `hard_day` de 56 pt à esquerda (personagem com a caneca visível no recorte); "Voltar ao plano
  normal" tira o aviso.
- **T2. Folha de energia.** Abrir a folha pelo selo do cabeçalho. Esperado: três retratos redondos de 56 pt,
  um por nível, com o rosto inteiro no círculo; a opção marcada mantém a borda laranja; no SE, as descrições
  quebram sem cortar e a folha cabe sem rolar.
- **T3. Resgate.** Água concluída no Dia 1 e relógio no Dia 4 (como a T10 da `today-visual`). Esperado: aviso
  "RESGATE · BEBER ÁGUA" com a miniatura `rescue`; o botão grava a versão mínima e o aviso some.
- **T4. Dia completo.** Concluir todas as quests de hoje e fechar a celebração. Esperado: aba A fazer com a cena
  `all_done` inteira e "Tudo feito por hoje." embaixo. Na aba Feitas, a linha do bônus do dia, sem a cena. Ontem
  completo, aba A fazer: só "Nada pendente neste dia.", sem cena. Hoje com tudo pulado: o mesmo texto, sem
  cena.
- **T5. Abertura da revisão.** Relógio no Dia 8 com a semana 1 sem revisão. Esperado: fundo `review_intro` com o
  véu de sempre e o texto legível. "Começar a revisão": a faixa do resultado continua com `plan_day`.
- **T6. Fallback.** Copiar `src/features/illustrations/scenes.ts` para `/tmp/scenes.ts.qa-backup`, trocar as sete
  entradas novas de `EXTRA_ART` por `null` e recarregar. Esperado: aviso de dia difícil só com texto, resgate com
  a cena da quest, aba A fazer só com o texto, revisão com `plan_day` e a folha com os ícones vetoriais. Restaurar
  o arquivo no fim da passada, mesmo se algo falhar.
- **T7. Leitor de tela.** No navegador, conferir que as imagens ficam com `aria-hidden` e fora da árvore de
  acessibilidade, e que cada opção da folha continua anunciada pelo rótulo dela.

Só no iPhone (vira 🔒 e ATS-P1): nitidez real dos retratos e miniaturas na tela 3x, VoiceOver e rolagem da Hoje
com a cena do dia completo.

## 9. Critérios de aceite (rascunho para o `/test`)

- Com energia baixa, a Hoje mostra o aviso de dia difícil com a cena `hard_day` (sinal de pronto da spec).
- O aviso de resgate mostra a cena `rescue` e mantém o nome da quest no eyebrow.
- A aba A fazer vazia, no dia completo de hoje, mostra a cena `all_done` acima de "Tudo feito por hoje.".
  Nenhum outro estado vazio ganha a cena.
- A abertura da revisão usa `review_intro`; o resultado da revisão continua com `plan_day`.
- Cada opção da folha de energia mostra o retrato do nível dela.
- Com as sete entradas em `null`, cada lugar volta ao visual anterior.
- O teste do registro passa com as sete artes novas (sinal de pronto da spec).
- As imagens ficam fora do leitor de tela.
- Tudo acima a 390 e 375, em pt-BR e en.

---

# Etapa 2: blueprint técnico

## 10.1 Ordem de implementação e de commit

`assets` → `ui` → `app` → docs. Engine, data, health e i18n: nada.

Os arquivos e o registro precisam chegar juntos para o `pnpm test` ficar verde: arquivo sem entrada reprova
`scenes.test.ts:100`, e entrada sem arquivo quebra o import. O precedente da `quest-card-scenes` separa os
commits mesmo assim (`feat(assets)` antes do `feat(app)` do registro); o verde vale no topo da série.

Plano de commits sugerido (quem decide e executa é o `/review`):

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(assets): add the Today state and energy art` | as sete `assets/illustrations/extras/*.webp` |
| 2 | `feat(ui): energy portrait size token` | `src/ui/tokens.ts` |
| 3 | `feat(app): link the Today state and energy art` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/review/reviewScene.ts`, `src/features/review/__tests__/reviewScene.test.ts` |
| 4 | `feat(app): show the art in the Today notices, check-in and all-done state` | `src/features/today/TodayNotices.tsx`, `src/features/today/EnergySheet.tsx`, `src/features/today/TodayAllDoneScene.tsx`, `app/(tabs)/today.tsx` |
| 5 | `feat(app): weekly review opening with its own art` | `app/review/index.tsx` |
| 6 | `docs(assets): list the Today state and energy art` | `assets/README.md` |
| 7 | `docs(features): art-today-states` | `docs/features/art-today-states/` |

### Registro dividido com a `art-character-identity`

A próxima spec do ciclo edita o mesmo `scenes.ts` e o mesmo `scenes.test.ts` sem commit no meio. Para o `/review`
conseguir separar os commits por hunk (`git add -p`):

- **Array `EXTRA_ART_NAMES` e `Record` `EXTRA_ART`:** as sete entradas entram num bloco contíguo logo depois de
  `tier_4`, na ordem `hard_day`, `rescue`, `all_done`, `review_intro`, `energy_low`, `energy_normal`,
  `energy_high`. A `art-character-identity` deve acrescentar o bloco dela depois deste e trocar os `null` de
  `tier_1` a `tier_4` no lugar.
- **Imports:** o Biome ordena os imports por caminho (`assist.actions.source.organizeImports` em `biome.json`),
  então os sete imports ficam intercalados com os de `celebration` e `character_sheet` e com os que a outra
  spec trouxer. Não dá para agrupá-los; o `git add -p` separa linha a linha.
- **Helpers e tipos novos:** num bloco só, no fim do arquivo, depois de `characterAvatar` (`scenes.ts:218`).
- **Teste:** a única linha compartilhada é a lista esperada em `scenes.test.ts:178`. O bloco `describe` novo vai
  no fim do arquivo. O teste da revisão fica num arquivo próprio.

## 10.2 Engine, data, health

N/A.

## 10.3 Assets

```bash
cp docs/design/scenes/extras/{hard_day,rescue,all_done,review_intro,energy_low,energy_normal,energy_high}.webp \
  assets/illustrations/extras/
ls -l assets/illustrations/extras/
```

Conferir com `ls -l` que nenhum arquivo passa de 100 000 B (pesos na §5.2). Não recomprimir.

## 10.4 UI

`src/ui/tokens.ts`, logo depois de `ENERGY_ICON_SIZE` (`:163`):

```ts
/** Character portrait on each option of the energy check-in. */
export const ENERGY_PORTRAIT_SIZE = 56;
```

Nenhum componente muda. `CroppedImage` com `round` já desenha o círculo (`CroppedImage.tsx:29`), e `SceneThumb`
e `SceneImage` já escondem a imagem do leitor de tela.

## 10.5 App

### `src/features/illustrations/scenes.ts`

```ts
// imports novos (o Biome reordena por caminho)
import type { Energy, QuestId } from "@/engine/types";
import allDoneArt from "../../../assets/illustrations/extras/all_done.webp";
import energyHighArt from "../../../assets/illustrations/extras/energy_high.webp";
import energyLowArt from "../../../assets/illustrations/extras/energy_low.webp";
import energyNormalArt from "../../../assets/illustrations/extras/energy_normal.webp";
import hardDayArt from "../../../assets/illustrations/extras/hard_day.webp";
import rescueArt from "../../../assets/illustrations/extras/rescue.webp";
import reviewIntroArt from "../../../assets/illustrations/extras/review_intro.webp";

export const EXTRA_ART_NAMES = [
  "celebration",
  "character_sheet",
  "tier_1",
  "tier_2",
  "tier_3",
  "tier_4",
  "hard_day",
  "rescue",
  "all_done",
  "review_intro",
  "energy_low",
  "energy_normal",
  "energy_high",
] as const;

export const EXTRA_ART: Record<ExtraArt, SceneSource> = {
  celebration: celebrationArt,
  character_sheet: characterSheetArt,
  tier_1: null,
  tier_2: null,
  tier_3: null,
  tier_4: null,
  hard_day: hardDayArt,
  rescue: rescueArt,
  all_done: allDoneArt,
  review_intro: reviewIntroArt,
  energy_low: energyLowArt,
  energy_normal: energyNormalArt,
  energy_high: energyHighArt,
};

// bloco novo no fim do arquivo
type ExtraArtSources = Partial<Record<ExtraArt, SceneSource>>;

export type ExtraScene = "hard_day" | "rescue" | "all_done" | "review_intro";

/** Where each landscape extra keeps the character in view when a thumbnail or a full screen crops it. */
export const EXTRA_SCENE_FOCUS: Record<ExtraScene, SceneFocus> = {
  hard_day: { x: 0.6, y: 0.3 },
  rescue: DEFAULT_SCENE_FOCUS,
  all_done: DEFAULT_SCENE_FOCUS,
  review_intro: DEFAULT_SCENE_FOCUS,
};

/** Head and shoulders of the energy portraits, so the face stays readable in a small circle. */
export const ENERGY_PORTRAIT_CROP: ImageCrop = { x: 0.15, y: 0, size: 0.7 };

export interface SceneArt {
  source: SceneSource;
  focus: SceneFocus;
}

export function extraScene(name: ExtraScene, art: ExtraArtSources = EXTRA_ART): SceneArt {
  return { source: pickScene(art, name), focus: EXTRA_SCENE_FOCUS[name] };
}

/** The extra scene when it is drawn; otherwise the fallback scene. */
export function extraSceneOr(name: ExtraScene, fallback: SceneArt, art: ExtraArtSources = EXTRA_ART): SceneArt {
  const scene = extraScene(name, art);
  return scene.source !== null ? scene : fallback;
}

/** The rescue art; without it, the scene of the quest in rescue. */
export function rescueNoticeScene(questId: QuestId, art: ExtraArtSources = EXTRA_ART): SceneArt {
  return extraSceneOr("rescue", { source: questScene(questId), focus: questSceneFocus(questId) }, art);
}

export function energyPortrait(level: Energy, art: ExtraArtSources = EXTRA_ART): SceneSource {
  return pickScene(art, `energy_${level}`);
}
```

Notas:

- O tipo `ExtraArtSources` pode substituir o `Partial<Record<ExtraArt, SceneSource>>` repetido só nas funções
  novas. As existentes (`hasTierPortrait`, `characterPortrait`, `characterAvatar`) ficam como estão, para não
  refatorar fora da tarefa.
- Na miniatura quadrada, o `coverFrame` de uma imagem 3:2 só desliza na horizontal, então só o `x` do foco conta.
  `hard_day` usa `x: 0.6` para centralizar o rosto e a caneca (o rosto fica em cerca de 60% da largura); as
  outras começam no foco padrão. Os quatro valores são ponto de partida, ajustados olhando a tela (ATS-D5).
- `ENERGY_PORTRAIT_CROP` é provisório pelo mesmo motivo: nos três retratos o rosto fica entre 30% e 75% da
  largura e entre 15% e 55% da altura.

### `src/features/review/reviewScene.ts`

```ts
import type { QuestId } from "@/engine/types";
import {
  EXTRA_ART,
  type ExtraArt,
  extraSceneOr,
  questScene,
  questSceneFocus,
  type SceneArt,
  type SceneSource,
} from "../illustrations/scenes";

/** The weekly review is about planning the next week, so it borrows the scene of the day-planning quest. */
export const REVIEW_SCENE_QUEST: QuestId = "plan_day";

/** The review's own opening art; without it, the day-planning scene. */
export function reviewIntroScene(art: Partial<Record<ExtraArt, SceneSource>> = EXTRA_ART): SceneArt {
  return extraSceneOr(
    "review_intro",
    { source: questScene(REVIEW_SCENE_QUEST), focus: questSceneFocus(REVIEW_SCENE_QUEST) },
    art,
  );
}
```

`REVIEW_SCENE_QUEST` continua exportado: o `ReviewBand` usa (`ReviewBand.tsx:4`).

### `src/features/today/TodayNotices.tsx`

```diff
-import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
+import { extraScene, rescueNoticeScene } from "@/features/illustrations/scenes";
 ...
   const text = useQuestText();
+  const hardDay = extraScene("hard_day");

       {rescue.map((quest) => {
         const name = text.name(quest);
+        const scene = rescueNoticeScene(quest.questId);
         return (
           <Notice
 ...
             leading={
-              <SceneThumb
-                source={questScene(quest.questId)}
-                focus={questSceneFocus(quest.questId)}
-                size={NOTICE_THUMB_SIZE}
-              />
+              <SceneThumb source={scene.source} focus={scene.focus} size={NOTICE_THUMB_SIZE} />
             }
 ...
       {difficult ? (
         <Notice
           tone="accent"
           title={t("today.difficult.title")}
           body={t("today.difficult.body", { weeks: MINIMAL_VERSION_WEEKS })}
+          leading={
+            hardDay.source !== null ? (
+              <SceneThumb source={hardDay.source} focus={hardDay.focus} size={NOTICE_THUMB_SIZE} />
+            ) : undefined
+          }
           action={
```

O aviso de fundação (`:84`) não muda; ele é da `art-milestones`.

### `src/features/today/EnergySheet.tsx`

```diff
+import { ENERGY_PORTRAIT_CROP, energyPortrait } from "@/features/illustrations/scenes";
+import { CroppedImage } from "@/ui/components/CroppedImage";
-import { colors, space } from "@/ui/tokens";
+import { colors, ENERGY_PORTRAIT_SIZE, space } from "@/ui/tokens";
 ...
         {ENERGY_LEVELS.map((level) => {
           const label = t(`today.checkin.levels.${level}`);
+          const portrait = energyPortrait(level);
           return (
             <OptionRow
 ...
-              leading={<EnergyIcon level={level} color={colors.accent} />}
+              leading={
+                portrait !== null ? (
+                  <CroppedImage source={portrait} crop={ENERGY_PORTRAIT_CROP} size={ENERGY_PORTRAIT_SIZE} round />
+                ) : (
+                  <EnergyIcon level={level} color={colors.accent} />
+                )
+              }
```

### `src/features/today/TodayAllDoneScene.tsx` (novo)

```tsx
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { extraScene } from "@/features/illustrations/scenes";
import { hiddenFromAccessibility, SceneImage } from "@/ui/components/Scene";
import { colors, QUEST_SCENE_ASPECT_RATIO, radius } from "@/ui/tokens";

/** The whole all-done scene above the empty to-do list; nothing when the art is missing or fails to load. */
export function TodayAllDoneScene() {
  const [failed, setFailed] = useState(false);
  const scene = extraScene("all_done");
  if (scene.source === null || failed) return null;

  return (
    <View style={styles.frame} {...hiddenFromAccessibility}>
      <SceneImage source={scene.source} focus={scene.focus} onFailed={() => setFailed(true)} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    aspectRatio: QUEST_SCENE_ASPECT_RATIO,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
});
```

Fica em `src/features/today` e não em `src/ui` porque a spec não pede componente novo de design system e só
este lugar usa (ATS-D3). Se a `art-milestones` precisar do mesmo formato, ela promove para `src/ui`.

### `app/(tabs)/today.tsx`

```diff
+import { TodayAllDoneScene } from "@/features/today/TodayAllDoneScene";
 ...
   const programFinished = board.access === "outside" && isToday && data.summary.phase === "after";
+  const allDone = tab === "todo" && board.fullDay && isToday;
 ...
   function emptyText(): string {
-    if (tab === "todo") return t(board.fullDay && isToday ? "today.empty.allDone" : "today.empty.todo");
+    if (tab === "todo") return t(allDone ? "today.empty.allDone" : "today.empty.todo");
     return t(tab === "done" ? "today.empty.done" : "today.empty.skipped");
   }
 ...
-          {board[tab].length === 0 ? <AppText tone="muted">{emptyText()}</AppText> : null}
+          {board[tab].length === 0 ? (
+            <>
+              {allDone ? <TodayAllDoneScene /> : null}
+              <AppText tone="muted">{emptyText()}</AppText>
+            </>
+          ) : null}
```

### `app/review/index.tsx`

```diff
-import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
 import { ReviewError } from "@/features/review/ReviewError";
-import { REVIEW_SCENE_QUEST } from "@/features/review/reviewScene";
+import { reviewIntroScene } from "@/features/review/reviewScene";
 ...
   const { pending, opening } = review;
+  const scene = reviewIntroScene();
 ...
       backdrop={
-        <CelebrationBackdrop
-          source={questScene(REVIEW_SCENE_QUEST)}
-          focus={questSceneFocus(REVIEW_SCENE_QUEST)}
-          veil="graduation"
-        />
+        <CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" />
       }
```

### Testes

`src/features/illustrations/__tests__/scenes.test.ts`:

- `:176`: título passa a citar as artes dos estados da Hoje e da energia; a lista esperada em `:178` ganha as
  sete entradas na ordem do registro.
- Bloco novo no fim, `describe("artes dos estados da Hoje e do check-in")`:
  - "a cena extra devolve a arte e o foco dela": `extraScene("hard_day")` é `{ source: EXTRA_ART.hard_day,
    focus: EXTRA_SCENE_FOCUS.hard_day }`; `extraScene("hard_day", {}).source` é `null`.
  - "sem a arte, cada lugar volta à cena de antes": `extraSceneOr("all_done", fallback, { all_done: null })`
    devolve o `fallback`; com `{ all_done: fake }`, devolve `fake` e o foco de `all_done`.
  - "o resgate usa a arte de resgate": `rescueNoticeScene("water", { rescue: fake })` →
    `{ source: fake, focus: EXTRA_SCENE_FOCUS.rescue }`.
  - "sem a arte de resgate, o aviso mostra a cena e o foco da quest": `rescueNoticeScene("walk_run", {})` →
    `{ source: QUEST_SCENES.walk_run, focus: QUEST_SCENE_FOCUS.walk_run }`.
  - "cada nível de energia tem o retrato dele": `ENERGY_LEVELS.map((level) => energyPortrait(level))` igual a
    `[EXTRA_ART.energy_low, EXTRA_ART.energy_normal, EXTRA_ART.energy_high]`; `energyPortrait("low", {})` é
    `null`.
  - "o foco das cenas extras e o recorte do retrato de energia ficam dentro da imagem": valores entre 0 e 1 e
    `x + size ≤ 1`, `y + size ≤ 1`.

`src/features/review/__tests__/reviewScene.test.ts` (novo):

- "a abertura da revisão usa a arte própria": `reviewIntroScene()` →
  `{ source: EXTRA_ART.review_intro, focus: EXTRA_SCENE_FOCUS.review_intro }`.
- "sem a arte própria, a abertura usa a cena de planejar o dia": `reviewIntroScene({})` →
  `{ source: QUEST_SCENES.plan_day, focus: QUEST_SCENE_FOCUS.plan_day }`.

Os testes de pasta que já existem (`scenes.test.ts:90` a `:131`) cobrem nome, ligação, arquivo presente e peso
das sete artes sem mudança.

## 10.6 i18n

N/A (ATS-Q4).

## 10.7 Docs

`assets/README.md`:

- Primeiro parágrafo: as artes de `extras/` passam a incluir os quatro estados (dia difícil, resgate, dia
  completo, abertura da revisão) e os três retratos de energia.
- Tabela "Formatos e caminhos": duas linhas novas.

  | O quê | Proporção | Tamanho | Formato | Limite | Caminho |
  |-------|-----------|---------|---------|--------|---------|
  | Estado da Hoje e abertura da revisão (4) | 3:2 | cerca de 755 × 500 px | WebP | 100 KB | `assets/illustrations/extras/{hard_day,rescue,all_done,review_intro}.webp` |
  | Retrato de energia (3) | 1:1 | cerca de 613 × 613 px | WebP | 100 KB | `assets/illustrations/extras/energy_{low,normal,high}.webp` |

- Parágrafo do `EXTRA_ART`: sem uma dessas artes (entrada em `null`), o lugar volta ao visual anterior.
- Contagem: 45 imagens, cerca de 2,15 MB; o pior caso no limite de peso sobe 0,7 MB.

`docs/SCREENS.md`, `AGENTS.md` e `docs/design/art-prompts.md` ficam como estão: não há tela nova, fluxo novo nem
componente novo em `src/ui`.

## 10.8 Arquivos tocados

| Arquivo | Mudança |
|---------|---------|
| `assets/illustrations/extras/{hard_day,rescue,all_done,review_intro,energy_low,energy_normal,energy_high}.webp` | novos (cópia) |
| `src/ui/tokens.ts` | `ENERGY_PORTRAIT_SIZE` |
| `src/features/illustrations/scenes.ts` | sete imports, sete nomes, sete entradas; bloco de helpers no fim |
| `src/features/illustrations/__tests__/scenes.test.ts` | lista esperada e bloco novo |
| `src/features/review/reviewScene.ts` | `reviewIntroScene` |
| `src/features/review/__tests__/reviewScene.test.ts` | novo |
| `src/features/today/TodayNotices.tsx` | miniatura no dia difícil; arte no resgate |
| `src/features/today/EnergySheet.tsx` | retrato no `leading` |
| `src/features/today/TodayAllDoneScene.tsx` | novo |
| `app/(tabs)/today.tsx` | `allDone` e a cena no estado vazio |
| `app/review/index.tsx` | fundo pela `reviewIntroScene` |
| `assets/README.md` | tabela e contagem |

## 10.9 Constantes novas

| Constante | Valor | Onde | Provisória? |
|-----------|-------|------|-------------|
| `ENERGY_PORTRAIT_SIZE` | 56 | `src/ui/tokens.ts` | não (spec, "por volta de 56 pt") |
| `EXTRA_SCENE_FOCUS` | `hard_day` `{0.6, 0.3}`; as outras no foco padrão | `scenes.ts` | sim, ajuste visual no `/test` |
| `ENERGY_PORTRAIT_CROP` | `{ x: 0.15, y: 0, size: 0.7 }` | `scenes.ts` | sim, ajuste visual no `/test` |

---

## Decisões tomadas

| ID | Decisão | Por quê |
|----|---------|---------|
| ATS-D1 | Artes copiadas sem recompressão | todas abaixo de 100 KB; mesmo critério da D265 |
| ATS-D2 | Miniatura de 56 pt no `leading` do aviso de dia difícil | recomendação da spec (ATS-Q1) |
| ATS-D3 | `TodayAllDoneScene` em `src/features/today`, com a cena 3:2 inteira acima do texto | a spec não pede componente de UI novo; a imagem inteira dispensa recorte; o texto fica fora da arte e legível (ATS-Q5) |
| ATS-D4 | Retrato de energia em círculo, recortado em cabeça e ombros, pelo `CroppedImage` existente | rosto legível a 56 pt; nenhum componente muda (ATS-Q6) |
| ATS-D5 | Foco e recorte provisórios, ajustados no `/test` | mesmo procedimento do `QUEST_SCENE_FOCUS` (`assets/README.md`, passo 5) |
| ATS-D6 | Artes decorativas, sem chave de i18n | padrão de todas as ilustrações do app (ATS-Q4) |
| ATS-D7 | Fallback por arte: sem a entrada, cada lugar volta ao visual de antes; falha de carga segue o comportamento de cada componente | spec, corte mínimo; `SceneThumb` e `CroppedImage` já tratam falha |
| ATS-D8 | Helpers em `scenes.ts`, exceto `reviewIntroScene`, que fica em `reviewScene.ts` | `scenes.ts` não importa nada da revisão; a revisão já depende do registro |

---

## Pós-entrega: pendências manuais

O `/develop` não resolve estes itens e o `/test` não deve reprová-los: eles dependem do aparelho. O `/review` copia
para `docs/PENDING.md`.

- **ATS-P1. Conferir as artes novas no Expo Go** · quando: depois do merge (opcional). Por quê: o `/test` mede no
  navegador; nitidez na tela 3x, VoiceOver e rolagem só no iPhone. Como: `pnpm start` e o QR. Na Hoje, abrir a
  folha de energia pelo selo do cabeçalho e ver se os três rostos são reconhecíveis no círculo de 56 pt (no iPhone
  SE, se tiver); escolher "Baixa" e ver a miniatura do aviso; voltar ao plano normal. Concluir as quests do dia
  e ver a cena no fim da aba A fazer, rolando a Hoje até o fim. Com o VoiceOver ligado, conferir que as imagens
  não são anunciadas. A abertura da revisão só aparece no Dia 8, 15 e seguintes; dá para conferir quando chegar.
- **Backup, migration, reinstalar:** não se aplica. Nenhum dado muda.

Plano de rollback: reverter os commits basta. Não há dado gravado.

---

## Riscos

- **Disputa de arquivos.** `scenes.ts` e `scenes.test.ts` com a `art-character-identity` e a `art-milestones`;
  `TodayNotices.tsx` com a `art-milestones` (aviso de fundação); `app/(tabs)/today.tsx` com a fatia 2 da
  `milestones`. Mitigação na §10.1.
- **Pista da quest no resgate.** A arte `rescue` é a mesma para toda quest; a miniatura deixa de dizer qual
  quest está em resgate. O nome continua no eyebrow (spec, Riscos).
- **Recorte do retrato.** Se `ENERGY_PORTRAIT_CROP` cortar cabelo ou queixo em algum dos três, o ajuste é
  numérico e fica no `/test`.
- **Nitidez do fundo da revisão.** `review_intro` tem 755 × 499 px e cobre a tela inteira, ampliada como a
  `plan_day` de hoje. Não piora, mas também não melhora; o véu `graduation` disfarça.
- **Cena do dia completo no SE.** 229 pt de altura. A aba está vazia e a tela rola, então não esconde conteúdo.

---

## Perguntas em aberto

Nenhuma bloqueia o `/develop`: cada uma já tem a opção adotada.

**ATS-Q1. A cena entra no aviso como faixa no topo ou como miniatura ao lado do texto?**
- (a) Miniatura de 56 pt no `leading`, como o resgate (adotada, ATS-D2). Recomendação da spec; não empurra a
  lista para baixo.
- (b) Faixa no topo do card. Descartada: aumenta a altura do aviso e afasta as quests.

**ATS-Q2. A faixa do resultado da revisão (`ReviewBand`) também troca `plan_day` por `review_intro`?**
- (a) Não (adotada). Recomendação da spec; o corte fala só da abertura.
- (b) Sim. Seria uma linha no `ReviewBand`, se a repetição de `plan_day` incomodar no uso.

**ATS-Q3. O resgate troca a cena da quest pela arte `rescue`?**
- (a) Sim, para toda quest em resgate (adotada). É o corte da spec; o nome da quest continua no eyebrow.
- (b) Manter a cena da quest e usar `rescue` só quando a quest não tem cena. Descartada: todas as 32 quests têm
  cena, então a arte nunca apareceria.

**ATS-Q4. Cada arte ganha rótulo de acessibilidade em pt-BR e en?** A tabela de impacto da spec diz "rótulo de
acessibilidade de cada arte".
- (a) Não: as artes são decorativas e ficam escondidas do leitor de tela (adotada, ATS-D6). É o padrão de todas
  as ilustrações do app (`Scene.tsx:21`, `CroppedImage.tsx:30`), o texto ao lado já diz o mesmo e a
  `quantity-progress` não commitada fica sem disputa nos dicionários.
- (b) Rótulo por arte. Exigiria mudar `SceneThumb` e `CroppedImage` para aceitar rótulo, e o VoiceOver leria a
  mesma ideia duas vezes ("pessoa cansada com uma caneca", "Hoje vale o mínimo").

**ATS-Q5. Como a cena `all_done` aparece na aba vazia?**
- (a) A imagem 3:2 inteira, largura total, acima do texto atual (adotada, ATS-D3). Mostra a arte como foi
  desenhada, sem recorte nem foco para ajustar.
- (b) `SceneStrip` de 72 pt com o texto por cima. Descartada: a faixa mostra só 30% da altura da arte, e o véu da
  esquerda escurece o personagem, que está do lado esquerdo.
- (c) Altura fixa menor com recorte por foco. Fica como ajuste se a cena ocupar espaço demais no uso.

**ATS-Q6. Formato do retrato na folha de energia.**
- (a) Círculo de 56 pt com recorte de cabeça e ombros (adotada, ATS-D4). Combina com o avatar do Perfil e mantém
  o rosto grande o bastante no SE.
- (b) Quadrado com a imagem inteira. Descartada: o rosto ocuparia cerca de um terço do quadro, pequeno demais a
  56 pt.
