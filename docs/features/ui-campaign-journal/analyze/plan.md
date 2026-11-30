# Plano: redesign "Diário de campanha"

Spec: [`specs/ui-campaign-journal.md`](../../../../specs/ui-campaign-journal.md). Direção escolhida pelo usuário em
2026-11-30 entre três propostas (Diário de campanha, Instrumento preciso, HUD de jogo).

## 1. Contrato de design

### Propósito

O app é um diário de uma campanha de 66 dias. Toda tela responde uma pergunta só (o que faço hoje, como estou indo,
quem sou agora) e a arte do mundo é o palco dessa resposta. O usuário abre a Hoje várias vezes por dia: ela tem de ser
calma, rápida de marcar e sem animação de entrada. As telas raras (onboarding, revisão, celebração, marcos) podem ter
momento.

### Hierarquia

Cada tela tem um elemento que vence, e o resto recua por tamanho, peso e espaço, não por mais cor.

| Tela | Elemento que vence |
|------|--------------------|
| Hoje | O dia ("Dia 14") sobre a arte da fase, com a barra do dia logo abaixo |
| Detalhe da quest | A cena no topo com o nome da quest e a ação de concluir |
| Insight | A jornada: arte da região atual com o progresso da fase |
| Perfil | O retrato do personagem com o nível em display |
| Jornada | A região atual |
| Onboarding (pergunta) | A pergunta; as opções vêm logo abaixo |
| Onboarding (resultado, plano, resumo, contrato) | O título do passo com a arte, depois a ação |
| Revisão | A capa do capítulo e as decisões |
| Celebração | O herói (rosto, selo ou medalha) e o número ganho |
| Ajustes | Nenhum: é lista, e a lista é o conteúdo |

### Tipografia

- `display` (Unbounded 44/48): uma vez por tela, no elemento que vence. Número do dia, nível, título de capítulo.
- `title` (Unbounded 26/32): título da tela quando não há display.
- `heading` (Inter Bold 19/25): título de bloco, nome de quest no card grande.
- `body` e `bodyStrong` (Inter 16/23), `small` e `smallStrong` (Inter 13/18).
- `label` (Inter SemiBold 12/16, caixa alta pelo componente, espaçamento 0,8): rótulo acima de bloco. Use pouco:
  um rótulo por bloco no máximo, e nunca para frase.
- `numeric` (JetBrains Mono 13/18, tabular) e `numericLarge` (Unbounded 22, tabular): só números lado a lado (XP,
  contadores, horários, ml).
- Texto de carregamento termina em `…`. Frase longa quebra linha; nome de quest pode ter 2 linhas.

### Cor e superfície

- Fundo `background`. Bloco: `surface` sem borda; a diferença de tom basta. Dentro de um bloco, controle ou linha
  pressionada usa `raised`; poço (trilho de barra, área de lista) usa `sunken`.
- Borda só quando separa algo que a cor não separa: opção não marcada (`borderStrong`), card de destaque (`accent`
  ou `gold`, um por tela no máximo).
- Nada de card dentro de card. Dentro de um bloco, separe com espaço ou com uma linha `border` de espessura
  mínima.
- Laranja `accent` é ação e progresso do dia. Dourado `gold` é XP, nível e conquista. Verde `success` é meta
  cumprida. Cor nunca é o único sinal: junte ícone ou texto.
- `textFaint` só em texto decorativo ou desativado, porque fica abaixo de 4,5:1.

### Espaço e forma

- Margem lateral `SCREEN_GUTTER` (20). Passos de 4 do `space`. Entre blocos de uma tela, `space[5]` a `space[6]`.
- Raios: `md` (14) em botão, `lg` (20) em card, `xl` (28) no topo da folha, `pill` em selo.
- Alvo de toque de 44 pt no mínimo; ícone menor ganha `hitSlop`.

### Arte

- A arte é cheia, não miniatura, sempre que houver espaço: topo da Hoje com a arte da fase, card de quest com a cena
  inteira, topo do Perfil com o retrato, Insight com a região.
- Texto sobre arte sempre com véu (`SceneCardVeil` e as camadas de `Scene.tsx`) para manter 4,5:1.
- Sem a arte (arquivo ausente), a superfície lisa ocupa o mesmo lugar, como hoje.

### Movimento (Emil Kowalski, `animate-expo`, `choreograph`)

| Frequência | Exemplo | Decisão |
|------------|---------|---------|
| Dezenas por dia | Troca de aba, abrir a Hoje, rolar | Sem animação |
| Várias por dia | Toque em botão, opção, card | `PressableScale`: 0,97 em 110 ms, volta em 180 ms, `easeOut` |
| Várias por dia | Concluir quest | Pop do check, "+XP" subindo e `haptics.light` no mesmo quadro |
| Ocasional | Folha, diálogo, barra mudando de valor | Mola `SHEET_SPRING`; barra em 400 ms `easeOut` |
| Rara | Passo do onboarding, revisão, celebração | `Reveal` com escalonamento não uniforme (`STAGGER_DELAYS_MS`) |

- Só `transform` e `opacity`. Exceção: preenchimento de barra, que é absoluto e sem filhos.
- Nunca `scale(0)`: comece de 0,9 a 0,97 com opacidade 0. Nunca `Easing.in` em UI.
- Saída mais rápida que entrada (`EXIT_MS` 180, `ENTER_MS` 280).
- "Reduzir movimento": tira deslocamento, escala e overshoot; mantém opacidade. `useReducedMotion` de
  `src/ui/motion.ts`.
- Reanimated 4: `useSharedValue`, `useAnimatedStyle`, `.get()`/`.set()`, `withTiming`, `withSpring`; chamadas de volta
  ao JS com `scheduleOnRN` de `react-native-worklets`, nunca por quadro. Proibido o `Animated` do React Native.

### Háptico (`src/ui/haptics.ts`)

`selection` ao escolher opção, segmento ou nota; `light` ao concluir quest e nos botões cheios (já no `Button`);
`medium` ao assinar o contrato e em ação que remove algo; `success` ao abrir uma celebração; `error` quando um
salvamento falha. Um por evento, nunca em rolagem nem em entrada que o usuário não causou.

### Acessibilidade e texto (Vercel Web Interface Guidelines, adaptado a React Native)

- Todo botão só de ícone tem `accessibilityLabel`; imagem decorativa usa `hiddenFromAccessibility`.
- Estado vai em `accessibilityState` (selected, checked, disabled, busy).
- Linha com texto variável tem `minWidth: 0`/`flexShrink: 1` e `numberOfLines` onde cortar é aceitável.
- Números lado a lado com `fontVariant: ["tabular-nums"]` (o `label` e o `numeric` já têm).
- Datas e números pelo `Intl`, como hoje. Texto novo só pelo `src/i18n`, em pt-BR e en.

### Estados obrigatórios

Cada tela mantém os estados que o `docs/SCREENS.md` lista (vazio, carregando, erro, sem arte, sem programa, antes do
Dia 1, dia passado só leitura). O redesign não remove nenhum.

### Condição de fim

`pnpm gates` verde; nenhum `Animated` do React Native em `src/` ou `app/`; cada tela renderizada no `pnpm web` a
390 × 844 e 375 × 667, pt-BR e en, sem texto cortado nem sobreposto; o elemento que vence de cada tela bate com a
tabela da hierarquia.

## 2. Fundação (feita antes da divisão)

Já no working tree, e de leitura só para as quatro frentes. Quem precisar mudar algo aqui registra no handoff em vez
de editar:

- `src/ui/tokens.ts`: cores, fontes, tipografia, `space`, `radius`, `SCREEN_GUTTER`, curvas e durações. Token novo
  pode ser **acrescentado** no fim do arquivo; nada existente muda de valor.
- `src/ui/motion.ts` (`easeOut`, `easeInOut`, `easeSheet`, `staggerDelay`, `enterFrom`, `exitFade`,
  `useReducedMotion`), `src/ui/haptics.ts`.
- Componentes: `PressableScale`, `Reveal`, `Button` (com `compact` e `haptic`), `IconButton` (com `filled`),
  `AppText` (tons `faint`, `gold`, `success`), `Card` (tons `plain`, `outline`, `sunken`, `accent`, `gold`),
  `SectionLabel` (com `trailing`), `ProgressBar` (animada, tons e altura), `Screen` (margem de 20 e degradê sobre o
  rodapé), `Sheet` (mola e arrastar para fechar).
- `app/_layout.tsx` (`GestureHandlerRootView`) e `app/(tabs)/_layout.tsx` (barra de abas sem animação na troca).
- `src/features/app/loadFonts.ts` (Inter 500 e 700).

## 3. Frentes

Quatro frentes em paralelo, cada uma dona exclusiva dos arquivos listados. Um arquivo fora da lista só é lido. Os
dois arquivos de idioma (`src/i18n/pt-BR.ts` e `src/i18n/en.ts`) e o `tokens.ts` são compartilhados e só recebem
acréscimo, relendo o arquivo antes de cada edição.

### Frente A: Hoje e quest

- `src/ui/components`: `QuestCard`, `QuestControls`, `ChainCard`, `SegmentBar`, `XpRise`, `Chip`, `Pill`,
  `Notice`, `SceneStrip`.
- `src/features/today/**`, `src/features/quest/**`, `src/features/shadows/**`.
- `app/(tabs)/today.tsx`, `app/quest/**`.

### Frente B: onboarding e abertura

- `src/ui/components`: `ChoiceList`, `OptionRow`, `ScaleSelector`, `NumberField`, `HoldButton`,
  `IllustratedScreen`, `AppMark`.
- `src/features/onboarding/**`, `src/features/reminders/**`, `src/features/app/` (`AppOpening`, `BootLoading`,
  `BootError`).
- `app/(onboarding)/**`, `app/index.tsx`.

### Frente C: Insight, Perfil, Jornada e Ajustes

- `src/ui/components`: `RadarChart`, `ConsistencyBars`, `MeterRow`, `StatTile`, `LevelBar`, `CalendarGrid`,
  `ConfirmDialog`, `SceneBanner`, `IconTile`.
- `src/features/insight/**`, `src/features/profile/**`, `src/features/journey/**`, `src/features/settings/**`,
  `src/features/backup/**`.
- `app/(tabs)/insight.tsx`, `app/(tabs)/profile.tsx`, `app/journey.tsx`, `app/settings.tsx`.

### Frente D: celebrações, revisão e marcos

- `src/ui/components`: `CelebrationScreen`, `CelebrationGlow`, `PopIn`, `ChapterCover`, `CroppedImage`,
  `HeroScreen`, `Scene.tsx` (só acréscimo: as outras frentes importam dele).
- `src/features/celebrations/**`, `src/features/review/**`, `src/features/milestones/**`,
  `src/features/illustrations/**` (só se a tela pedir).
- `app/review/**`, `app/cycle-end.tsx`.

## 4. Ordem de commits prevista

`config` (dependências) → `ui` (fundação, depois um commit por frente) → `app` (um por frente) → `i18n` → `claude`
(skills) → `specs` → `docs(features)`.
