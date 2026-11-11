# Plano: quest-card-scenes (F8, card de quest com a cena inteira)

Spec de origem: [`specs/quest-card-scenes.md`](../../../../specs/quest-card-scenes.md) (`status: approved`, F8,
`depends_on: [illustrations]`). A `illustrations` deixou `Scene.tsx`, o registro `QUEST_SCENES`/`ONBOARDING_SCENES`
e o teste dele (`docs/features/illustrations/STATE.md`, `test` em `done`). As cenas prontas estão em
`docs/design/scenes/`.

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/design/` ou o padrão do repo e, na
ambiguidade real, o menor raio de impacto. A numeração continua a da `illustrations`: decisões a partir de D244,
perguntas a partir de Q94, pendências a partir de P14. Os critérios do `/test` (T1 em diante) valem só neste plano.

Esta é a primeira spec de uma sequência que vai empilhar no mesmo working tree (`today-visual`, `quest-detail`,
`celebrations`). O card sai daqui com pontos de extensão para elas (§10.9), sem implementar nada que seja delas.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** As 32 cenas de quest e as 4 telas do onboarding entram no app, e o card da Hoje passa a ter a cena no
fundo inteiro, recortada por um ponto de foco, com véu escuro na esquerda e na base, o texto embaixo à esquerda, o
streak num selo no alto e um botão quadrado de concluir embaixo à direita.

**Objetivos (corte mínimo da spec):**

| Item da spec | Como entra |
|--------------|------------|
| As 32 cenas aparecem nos cards, dentro do limite de peso | Cópia de `docs/design/scenes/<id>.webp` para `assets/illustrations/quests/` e ligação no `QUEST_SCENES`. Maior arquivo: `walk_run.webp`, 62 296 B (limite 100 000). Soma: 1 080 246 B. |
| As 4 telas do onboarding ganham o fundo | Cópia de `docs/design/scenes/onboarding/*.webp` e ligação no `ONBOARDING_SCENES`. As rotas já usam `onboardingScene(...)` (`app/(onboarding)/questions.tsx:73`, `health.tsx:26`, `result.tsx:35`, `if-then.tsx:29`, `plan-review.tsx:60`). Maior: `plan.webp`, 187 284 B (limite 250 000). Soma: 673 872 B. |
| Cena no fundo inteiro, recortada pelo ponto de foco, com véu da esquerda e da base | `SceneImage` novo (cover com ponto de foco, cálculo puro testado) + `SceneCardVeil` (dois degradês SVG). |
| Nome, âncora, frequência e dificuldade embaixo à esquerda; streak num selo em cima | Nome, frase se–então (que traz a âncora), linha de metadados (meta do dia, frequência quando não é diária, estado do dia). Selo de streak no canto de cima à esquerda, como no artboard. Dificuldade fica de fora: não tem origem (D252, Q95). |
| Concluir vira botão quadrado de 48 pt; quest feita em tons de cinza | Botão de 48 pt com três estados (concluir, desfazer, voltar para A fazer). Quest feita: cena dessaturada e escurecida, nome em `textMuted`, botão laranja. |
| Quest sem cena continua com o card liso | Sem `scene` ou com falha de carga (`onError`), o mesmo layout sobre `colors.surface`, sem imagem nem véu. |

**Fora de escopo** (da spec e do protótipo):

- Animação do check e do "+25 XP" (`today-visual`).
- Espelhar `stretching`, `prepare_tomorrow` e `breathing` (`docs/design/art-prompts.md:31-32`). A spec só pede se o
  recorte ficar ruim; o `/test` olha (T13).
- Barra de progresso parcial no pé do card (`Main.dc.html:81`): `quantity-progress`.
- Ícones de relógio, repetição e barras na linha de metadados (`Main.dc.html:74-76`): a linha sai só com texto.
- Toque no card abrindo a quest: `quest-detail`. O bloco de texto já fica pronto para receber o `onPress` (§10.9).
- Folha de pular: `today-visual`. Até lá, Pular vai para o toque longo (D250).
- Cena de celebração e folha do personagem (`docs/design/scenes/celebration.webp`, `character-sheet.webp`): ficam
  em `docs/design/`, não são copiadas (`celebrations` e avatar).

**Corte mínimo.** É o da spec. No dia seguinte você abre a Hoje no iPhone e cada quest tem a sua cena, com o
personagem à direita e o texto legível à esquerda.

**Camadas impactadas:** `engine` (um campo de passagem), `assets`, `ui`, `app`/`features`, `i18n`. Sem `data`, sem
`health`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `Image` do React Native, `react-native-svg` (já instalado) e os
estilos `mixBlendMode` e `isolation`, do próprio React Native 0.88 na nova arquitetura, que é a do Expo Go do SDK 58.

**Dependências entre features.** `today-screen` (Hoje, `QuestCard`, `useQuestActions`) e `illustrations` (registro,
`Scene.tsx`, teste do registro) estão com `test` em `done`. A `onboarding-questionnaire` deixou as 5 rotas com
`IllustratedScreen`.

**Muda regra do motor?** Não. O motor só passa a expor a frequência da semana em vigor no `DayQuest`, valor que ele
já calcula (`WeekItem.frequency`, `src/engine/types.ts:307`).

### 1.1 Fontes lidas

- `specs/quest-card-scenes.md` (inteira).
- `docs/PRODUCT-SPEC.md` § Ilustrações (linhas 390-406) e § Questionário, item "Plano se–então" (linha 123: "A frase
  fica no card da quest").
- `docs/design/README.md` § Cenas (tabela dos 13 pontos de foco) e § Como transformar em tela React Native.
- `docs/design/prototype/Main.dc.html` (o card `.qcard`, linhas 20-42 e 68-82).
- `docs/design/art-prompts.md` § Formatos (linhas 40-56): cena 3:2, personagem na metade direita, esquerda e terço de
  baixo escuros.
- `docs/SCREENS.md` § Padrões de tela, "Card de quest" (linha 217).
- `assets/README.md` (formatos, composição, conversão).
- `AGENTS.md` § Design system, § Módulos nativos, § Testes.
- `specs/today-visual.md` e `specs/quest-detail.md`, para não pisar no corte delas.
- KNOWLEDGE-BASE: nenhuma regra `KB-n` é tocada. O plano só cita a KB-4 pela versão mínima que já aparece na meta do
  dia.

Referências não lidas: nenhuma. Os prints do app de referência não entram nesta spec.

**Direção visual.** O artboard `Main` define a direção, e a spec manda seguir o protótipo, então não houve rodada de
`brainstorming`. Desvios do artboard estão nas decisões D251 a D256.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D244 | Cena 3:2 recortada por ponto de foco. `QUEST_SCENE_ASPECT_RATIO` passa de 2,5 para `3 / 2` e vira a proporção do arquivo, não do card. **Provisório** até o `PRODUCT-SPEC.md` § Ilustrações mudar (Q94) | Manter 2,5:1 e recortar os arquivos | Decisão do orquestrador desta rodada. É o formato das 32 cenas prontas (medido: 1,501 a 1,513) e o do `docs/design/README.md` § Cenas; o mesmo arquivo serve ao topo da tela da quest. |
| D245 | Ponto de foco por quest em `QUEST_SCENE_FOCUS: Record<QuestId, SceneFocus>` em `src/features/illustrations/scenes.ts`, com as 32 quests escritas. As 13 do README com o valor da tabela; as outras 19 com `DEFAULT_SCENE_FOCUS = { x: 0.5, y: 0.3 }` | Mapa `Partial` só com as 13; foco dentro de `src/ui` | O README manda partir de "centro, 30%" nas 19. O `Record` completo faz o `tsc` acusar quest nova sem foco. O foco é chaveado por `QuestId`, e `src/ui` não importa o motor (mesma razão da D227). |
| D246 | `morning_sunlight` usa `{ x: 0.62, y: 0.3 }` (README), não o `center 25%` do artboard (`Main.dc.html:36`) | O valor do artboard | A spec diz que vale o README. |
| D247 | O recorte é calculado, não delegado ao `resizeMode`: `coverFrame(box, aspect, focus)` em `src/ui/sceneFrame.ts` devolve largura, altura, `left` e `top` da imagem, com a mesma semântica do `background-position` em porcentagem do CSS. A `Image` recebe esse tamanho exato, em posição absoluta, dentro de uma `View` com `overflow: "hidden"` | `expo-image` com `contentPosition`; `Image` com `resizeMode="cover"` (sempre centralizado) | `expo-image` não está na lista do `AGENTS.md` nem no `package.json`. O `Image` do React Native não tem ponto de foco. Com a caixa já em 3:2, o `cover` do web (`backgroundSize: cover` no `react-native-web`, `node_modules/react-native-web/dist/exports/Image/index.js:340`) e o do iOS desenham a imagem inteira, e o recorte fica igual nos dois. A função é pura e ganha teste. |
| D248 | O card tem altura mínima de 156 pt (`QUEST_CARD_MIN_HEIGHT`, `Main.dc.html:20`) e cresce com o texto. Conteúdo em fluxo normal (selo em cima, texto e botão embaixo, `justifyContent: "space-between"`); só a cena e os véus ficam em posição absoluta | Altura fixa de 156 com texto absoluto, como no artboard | Nome longo em inglês ou a frase se–então em duas linhas não cabem em 156 fixos no iPhone SE. A cena se ajusta ao tamanho medido pelo `onLayout`. |
| D249 | Véu mais forte que o do artboard, medido: lateral `[0: 0,85; 0,55: 0,6; 0,85: 0]` e de base `[0: 0,92; 0,7: 0]`, cor `colors.background`. **Provisório** (Q97) | Os valores do artboard (`Main.dc.html:22`: lateral 0,78 / 0,35 / 0 em 0, 45% e 75%; base 0,8 a 0 em 50%) | Medição desta análise (§7.1): com os valores do artboard, 9 das 32 cenas ficam abaixo de 4,5:1 no 5º percentil da área do texto (pior, `steps`, 2,51:1). Com o véu adotado, o pior 5º percentil é 6,06:1. O texto pequeno da linha de metadados precisa de 4,5:1. |
| D250 | Pular sai do card e vai para o toque longo no bloco de texto, como a spec recomenda. O toque longo abre o `SkipReasonPicker` logo abaixo do card. No VoiceOver, a mesma ação aparece como ação personalizada ("Pular Flexões") e o bloco ganha a dica "Toque e segure para pular" | Botão "Pular" pequeno no card; esperar a `quest-detail` | A spec responde a própria pergunta: "no detalhe da quest, se a `quest-detail` vier antes; senão, um toque longo no card". A `quest-detail` vem depois (ela depende desta). A pergunta continua no relatório porque a spec ainda não teve resposta sua (Q96). |
| D251 | O card mantém a frase se–então abaixo do nome. A âncora aparece dentro da frase ("Depois de acordar, eu vou…") e no rótulo do grupo (`today.tsx:206`), sem item de âncora separado na linha de metadados | Só a âncora, como no artboard (`Main.dc.html:74`) | `PRODUCT-SPEC.md` § Questionário, linha 123: "A frase fica no card da quest". O PRODUCT-SPEC vence o protótipo (`docs/design/README.md` § Ordem de autoridade). Repetir a âncora ao lado da frase seria texto duplicado. |
| D252 | Sem indicador de dificuldade no card | Inventar níveis Fácil/Média/Difícil (`Main.dc.html:135`) | Nenhuma quest tem dificuldade no motor, no catálogo ou no PRODUCT-SPEC (`src/engine/types.ts` só tem `DoseLevel`, que é do plano inteiro, § Montagem do plano linha 231). Regra sem origem fica fora (`.claude/cycle-policy.md` § 2). Pergunta em Q95. |
| D253 | A linha de metadados mostra, nesta ordem e quando existirem: a meta do dia (`text.goal`, que já diz "Versão mínima: …" nas semanas 1 a 3 e no dia difícil), a frequência da semana quando ela é menor que 7 e o estado do dia (`text.status`: "Feita", "Feita na versão mínima", "Motivo: …", "Pulada") | Só os itens do artboard (âncora, frequência, dificuldade) | A meta do dia só aparece no card hoje; tirá-la deixaria você sem saber quantas flexões fazer até a `quest-detail`. O estado do dia é o único sinal de "feita" no card liso, que não tem cena para ficar cinza. |
| D254 | Saem do card: os atributos (`text.attributes`) e a legenda da fase mínima (`text.caption`). As funções continuam no `useQuestText` e as chaves continuam no i18n | Manter os dois no card | Não estão no artboard nem no corte da spec, e a `quest-detail` lista "versão mínima" e "atributos" na tela da quest. A meta do dia já diz "Versão mínima: …". Deixar as funções evita apagar e recriar código que a próxima spec do working tree usa. Pergunta em Q98, porque some informação da Hoje até a `quest-detail`. |
| D255 | Frequência visível só quando `quest.frequency < DAYS_PER_WEEK` (7), texto `today.quest.frequency` ("3× por semana") | Mostrar sempre, inclusive "7× por semana" | O artboard só mostra a frequência na quest de 3× (`Main.dc.html:75`, `hasFreq`); quest diária é o caso comum (§ Catálogo de quests, coluna "Frequência inicial"). |
| D256 | O motor expõe `frequency` no `DayQuest` (vem de `item.frequency` em `questsForDay`, `src/engine/progression/day.ts:101`) | Calcular a frequência na feature a partir das semanas | O `BoardQuest` não traz a frequência (`types.ts:483-527`), e a feature não deve reler o plano da semana. É passagem de um valor que o motor já tem; nenhum teste existente quebra, porque os de `DayQuest` usam `objectContaining`/`toMatchObject` (`dayBoard.test.ts:138-165`, `progression.test.ts:178,191`). |
| D257 | Quest feita: camada `colors.textMuted` com `mixBlendMode: "saturation"` a 0,7 de opacidade (dessatura) e camada `colors.background` a 0,4 (escurece), por cima da imagem e por baixo dos véus. A cena e as duas camadas ficam numa `View` com `isolation: "isolate"` | `filter: grayscale(.7) brightness(.6)`, como no artboard | No iOS, o `filter` de cinza só funciona com a flag `enableSwiftUIBasedFilters`, desligada por padrão (`node_modules/react-native/ReactCommon/react/featureflags/ReactNativeFeatureFlagsDefaults.h:212`; `RCTViewComponentView.mm`, o ramo `FilterType::Grayscale` só age com `_swiftUIWrapper`). O `mixBlendMode` vai para `compositingFilter` no iOS (`RCTViewComponentView.mm:637`) e passa direto como CSS no `react-native-web` (`createReactDOMStyle.js`, ramo `else`). Se o blend falhar no iPhone, a cena ainda escurece (🔒, P14). |
| D258 | Quest pulada: mesmo tratamento visual da feita (dessaturada e escurecida, nome em `textMuted`), botão com ícone de desfazer em estilo neutro | Cena colorida; sem botão | O artboard não desenha card pulado. A quest pulada também saiu do "a fazer", e o botão mantém o "Desfazer pulo" que existe hoje (`today.tsx:84-95`). |
| D259 | Botão de 48 pt (`QUEST_CHECK_SIZE`), raio `radius.md`. A fazer: fundo creme a 0,12, borda creme a 0,35, check creme. Feita: fundo e borda `colors.accent`, check `colors.background`, `accessibilityState.checked = true`. Pulada: igual ao "a fazer", com ícone de desfazer. Carregando: `ActivityIndicator` no lugar do ícone. Desabilitado durante qualquer gravação (`actions.isSaving`) | Reaproveitar o `IconButton` (44 pt, redondo, sem fundo) | Spec e `docs/SCREENS.md` § Padrões pedem 48 pt; valores de `Main.dc.html:25,29`. O `IconButton` não tem os três estados. |
| D260 | Cor com opacidade por um helper `withOpacity(color, opacity)` em `src/ui/color.ts`, que devolve `#RRGGBBAA` a partir de um token | Escrever `rgba(...)` ou hex de 8 dígitos à mão nos componentes | Regra de ouro 7 e `docs/design/README.md` § Cores ("os tons translúcidos são as mesmas cores com opacidade"). Arquivo separado em vez de `tokens.ts` porque o `tokens.ts` é disputado com a `today-visual` (`contends_on`); a `today-visual` reaproveita o helper nos selos do cabeçalho. |
| D261 | `SceneBanner`, `Fade` e os tokens `SCENE_FADE_HEIGHT` e `SCENE_SCRIM_OPACITY` saem de `Scene.tsx` e `tokens.ts`. `SceneBackdrop`, `Vignette`, `SCREEN_SCRIM_OPACITY` e `SCENE_VIGNETTE_OPACITY` ficam (o onboarding usa) | Manter o `SceneBanner` sem uso | Depois desta spec ninguém usa a faixa (o único consumidor é o `QuestCard`, `QuestCard.tsx:44`). O topo da tela da quest (`quest-detail`) é outro padrão ("Hero com cena", `docs/SCREENS.md:219`) e vai usar o `SceneImage` desta spec. O `AGENTS.md` § Design system troca a menção. |
| D262 | A cena continua decorativa: escondida da acessibilidade, sem `accessibilityLabel`, sem chave nova para ela | Rótulo descrevendo a cena (a spec cita "se ainda não houver") | Mesma razão da D234: a cena repete o nome da quest. O padrão `hiddenFromAccessibility` de `Scene.tsx:21-26` vale para o `SceneImage`. |
| D263 | Selo do streak no canto de cima à esquerda, com ícone de chama e o texto `today.quest.streak` ("12 seguidas"), sempre visível como hoje (inclusive "0 seguidas") | "14d", como no artboard; esconder com 0 | Reusa a chave que existe nos dois idiomas, com plural. Esconder no 0 seria uma mudança de comportamento sem pedido. |
| D264 | Nome em `typography.heading` (Unbounded 18/24), frase em `body`, metadados em `label` | Unbounded 22/26 do artboard (`Main.dc.html:72`) | Não existe token de 22; token novo de tipografia mexe no design system por um card. |
| D265 | Assets copiados com o mesmo nome, sem recompressão. Os `.gitkeep` de `quests/` e `onboarding/` saem (as pastas deixam de estar vazias); o de `reference/` fica | Recomprimir com `cwebp`; manter os `.gitkeep` | Todos já estão dentro do limite (§1). O teste do registro ignora arquivo que começa com ponto (`scenes.test.ts:40-43`), então os `.gitkeep` não atrapalham, mas não servem mais. |
| D266 | O `assets/README.md` passa para 3:2 (tabela de formatos, composição, complemento do prompt, comando `cwebp -resize 1200 800`) e explica o ponto de foco. O `PRODUCT-SPEC.md` não muda nesta rodada | Mudar também o `PRODUCT-SPEC.md` | A spec pede os três em 3:2, mas a política proíbe editar o PRODUCT-SPEC (Q94 leva o texto proposto). |

### 3. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. O programa em andamento não muda; streak, XP e Dia N ficam iguais. O
formato do export não muda.

Mapa dos campos do card até a origem (tarefa de "ajustar algo que existe"):

| Campo no card | Origem |
|---------------|--------|
| Cena | `QUEST_SCENES[questId]` (registro) → arquivo em `assets/illustrations/quests/` |
| Ponto de foco | `QUEST_SCENE_FOCUS[questId]` (novo, registro) |
| Nome | `planText.questName` → `quests.<id>.name` (i18n) |
| Frase se–então | `planText.anchorSentence` com `quest.anchor` e, no sono, `quest.dayGoal` (motor) |
| Meta do dia | `quest.dayGoal`, `quest.minimalPhase`, `quest.difficultMinimal`, `quest.goalDisplay` (motor) |
| Frequência | `quest.frequency` (motor, **novo campo**, vem de `WeekItem.frequency`, tabela `plan_weeks`) |
| Estado do dia | `quest.status`, `quest.doneMinimal`, `quest.skipReason` (motor, a partir de `completions` e `skips`) |
| Streak | `quest.streak` (motor, `questStreak`) |
| Dificuldade | **sem origem** (D252) |

### 4. Contrato: tipos do motor

```ts
// src/engine/types.ts, interface DayQuest
export interface DayQuest {
  questId: QuestId;
  anchor: Anchor;
  dayGoal: number | null;
  weekGoal: number | null;
  /** Times per week in the week in force. */
  frequency: number;           // novo
  minimalPhase: boolean;
  questWeek: number;
  flexible: boolean;
  difficultMinimal: boolean;
}
```

Sem função pública nova e sem `EngineError` novo. Quem usa `DayQuest`/`BoardQuest` (`rg "DayQuest|BoardQuest"`):
`src/engine/progression/day.ts:91` (produz), `board.ts:62` (espalha), `src/engine/xp/edit.ts:102` (lê `questId`),
`src/features/today/useQuestText.ts`, `app/(tabs)/today.tsx:68`. Nenhum quebra: o campo é só acrescentado.

### 5. Motor: regras

Nenhuma regra nova ou alterada. A tabela abaixo registra a única mudança no motor e as regras de exibição que o plano
introduz fora dele, para o `/review` conferir a origem.

| Item | Origem | Constante | Teste |
|------|--------|-----------|-------|
| `DayQuest.frequency` = frequência do `WeekItem` da semana em vigor | `PRODUCT-SPEC.md` § Catálogo de quests (frequência inicial → alvo) e § Progressão semanal | nenhuma (passagem de valor) | `dayBoard.test.ts`: "o dia traz a frequência da semana em vigor da quest" |
| Frequência só aparece abaixo de 7× | Artboard `Main.dc.html:75` (`hasFreq`) | `DAYS_PER_WEEK` (existe, `src/engine/constants.ts:122`) | passada do `/test` (T6) |
| Recorte da cena pelo ponto de foco | `docs/design/README.md` § Cenas | `QUEST_SCENE_ASPECT_RATIO = 3 / 2` (provisório, Q94) | `src/ui/__tests__/sceneFrame.test.ts` |
| Pontos de foco das 13 cenas do README e padrão das outras 19 | `docs/design/README.md` § Cenas | `QUEST_SCENE_FOCUS`, `DEFAULT_SCENE_FOCUS` | `scenes.test.ts` |

Pureza: o motor continua sem `Date.now()` e sem I/O. Casos de referência `life-reset-run-1/2`: não existem ainda (P1
aberta) e esta spec não os afeta.

### 6. Saúde

N/A. Nada lido nem escrito no Apple Health. O `MockHealthProvider` não muda.

### 7. Telas

**Rotas.** Nenhuma rota nova. Mudam `app/(tabs)/today.tsx` (o card e o lugar do Pular) e, sem mudança de código, as 5
rotas do onboarding, que passam a receber imagem pelo registro.

**Hooks.** `useQuestText` ganha `frequency(quest)` e `meta(quest)`. `useQuestActions` não muda.

**Blocos do artboard `Main` → componentes:**

| Bloco do artboard (`Main.dc.html`) | Componente | Situação |
|------------------------------------|------------|----------|
| `.qcard` (contêiner 156 pt, raio 16, borda, `overflow: hidden`) | `QuestCard` | reescrito |
| `.art` (cena `cover` com `background-position`) | `SceneImage` (`Scene.tsx`) | novo |
| `::before` (dois degradês) | `SceneCardVeil` (`Scene.tsx`) | novo, valores da D249 |
| `.is-done .art` (cinza e escuro) | camadas da D257 dentro do `QuestCard` | novo |
| Selo do streak (linha 70) | `QuestCard` + `FlameIcon` | novo |
| Bloco de texto (`h3` + linha mono, linhas 71-78) | `QuestCard` (nome, frase, metadados) | novo layout |
| `.done` (botão 48 pt, linhas 29 e 80) | `QuestCheck`, interno do `QuestCard`, + `CheckIcon`/`UndoIcon` | novo |
| `.xp` e `@keyframes pop/rise` | fora (`today-visual`) | - |
| Barra de progresso (linha 81) | fora (`quantity-progress`) | - |
| Cabeçalho, abas, lista | já existem (`TodayHeader`, `SegmentBar`) | sem mudança |

**Estados do card.**

| Estado | Visual | Botão | Toque longo |
|--------|--------|-------|-------------|
| A fazer, editável | cena colorida + véus | check translúcido → concluir | abre o motivo de pular |
| Feita, editável | cena dessaturada e escurecida, nome `textMuted`, "Feita" na linha | check laranja → desfazer | não |
| Pulada, editável | igual à feita, "Motivo: …" ou "Pulada" na linha | ícone de desfazer → voltar para A fazer | não |
| Dia só leitura (`editable = false`) | igual ao estado do dia | sem botão; o texto ocupa a largura | não |
| Gravando esta quest | igual ao estado | `ActivityIndicator`, desabilitado | ignorado |
| Gravando outra quest | igual ao estado | desabilitado | ignorado |
| Sem cena ou cena com falha | fundo `colors.surface`, sem véus | igual | igual |

**Toque repetido.** O botão fica desabilitado enquanto `actions.isSaving`. O toque longo não faz nada durante a
gravação. Concluir com o motivo de pular aberto fecha o seletor antes (`setSkipping(null)`).

**Telas pequenas.** No iPhone SE o card tem 343 pt de largura; texto que não cabe em 156 pt faz o card crescer (D248).

**Carregando, vazio, erro.** Sem mudança na Hoje: `BootLoading`, `BootError`, textos de `today.empty.*` e o erro de
gravação (`today.tsx:171-175`) continuam como estão.

**Onboarding.** Nenhum código de tela muda. Risco já registrado pela `illustrations` (V3): `questions.tsx:73` monta o
`IllustratedScreen` com `key={question.id}`, então o fundo remonta a cada pergunta. Com imagem de verdade, o `/test`
mede se pisca (T11). Se piscar, a correção fica para a `onboarding-polish`, sem mexer nesta entrega.

#### 7.1 Medição de contraste do véu

Feita nesta análise sobre os 32 arquivos de `docs/design/scenes/` (decodificados com `dwebp`): recorte do card
(358 × 156 e 343 × 156, mais 343 × 180 para texto em 3 linhas) com o ponto de foco de cada quest; área do texto de
x = 16 até largura − 76 e dos 100 pt acima da margem de baixo (14 pt); cor composta com os dois véus em
`colors.background`; contraste do creme `#EEE4D1` contra cada pixel.

| Véu | Pior 5º percentil | Cenas abaixo de 4,5:1 no 5º percentil | Pior 1º percentil |
|-----|-------------------|---------------------------------------|-------------------|
| Artboard (`Main.dc.html:22`) | 2,51:1 (`steps`, 358 pt) | 9: `water`, `steps`, `morning_sunlight`, `social_media`, `no_smoking`, `kindness`, `reach_out`, `values_review`, `no_alcohol` | 1,40:1 (`water`) |
| Adotado (D249) | 6,06:1 | nenhuma | 2,69:1 (`water`, um reflexo no copo) |

O 1º percentil de `water` vem de um ponto de brilho pequeno; o texto passa por ele em poucos pixels. O `/test` olha
esse card de perto (T4).

### 8. i18n

Chaves novas, mesma árvore nos dois idiomas:

```ts
today: {
  quest: {
    frequency: "{{count}}× por semana",            // en: "{{count}}× a week"
    skipHint: "Toque e segure para pular.",         // en: "Touch and hold to skip."
  },
},
```

Chaves que o card passa a usar e já existem: `today.quest.streak` (selo), `today.quest.completeA11y`,
`today.quest.undoA11y`, `today.quest.unskipA11y` (botão), `today.quest.skipA11y` (ação do VoiceOver).

Chaves que ficam sem uso na Hoje e não saem: `today.quest.complete`, `undo`, `unskip`, `skip`, `attributes`,
`minimalPhase`. A `today-visual` e a `quest-detail` trazem os textos de Concluir, Pular e atributos de volta (D254).
Nenhum `errors.<CODE>` novo. Use `/i18n-sync`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/dayBoard.test.ts` | "o dia traz a frequência da semana em vigor da quest": `weekItemBuilder("push_ups", { frequency: 3, days: [0, 2, 4] })`, o `questsForDay` de um dia agendado devolve `frequency: 3`; e `buildDayBoard` repassa o campo no `BoardQuest`. |
| UI (puro) | `src/ui/__tests__/sceneFrame.test.ts` (novo) | `coverFrame`: caixa mais larga que 3:2 escala pela largura e desloca `top` pelo foco (358 × 156, foco y 0,3 → altura 238,67, `top` −24,8, `left` 0); caixa mais alta que 3:2 escala pela altura e desloca `left` (390 × 300, foco x 0,72 → largura 450, `left` −43,2); foco 0 e 1 encostam nas bordas; caixa de largura 0 devolve `null`. |
| UI (puro) | `src/ui/__tests__/color.test.ts` (novo) | `withOpacity("#0C0A08", 0.7) === "#0C0A08B3"`, 0 → `00`, 1 → `FF`. |
| Feature | `src/features/illustrations/__tests__/scenes.test.ts` | Os 6 testes atuais passam com os 36 arquivos (o "sinal de pronto" da spec). Novos: "o registro de foco tem as 32 quests do catálogo", "todo ponto de foco fica entre 0 e 1", "os pontos de foco das cenas do protótipo seguem o README" (as 13 da tabela). |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade com as 2 chaves novas. |

Os testes de `src/ui/__tests__` importam só `sceneFrame.ts` e `color.ts`, que não importam React Native, porque o
Vitest roda em `node` (`vitest.config.mts`). Telas não têm teste unitário; o card vai para a passada do `/test`.

### 10. Como o `/test` verifica

**Como produzir os estados.** Servidor `CI=1 pnpm web` na 8081. Sessão nova do `agent-browser` com o relógio
deslocável por init script, como na `today-screen` (`docs/features/today-screen/test/report.md:156`). Questionário no
cenário `typical` até a Hoje. Para a quest sem cena: copiar `src/features/illustrations/scenes.ts` para
`/tmp/scenes.ts.qa-backup`, trocar uma entrada por `{ uri: "missing.webp" }` (falha de carga) e depois por `null`,
olhar a Hoje, restaurar e conferir com `cmp` (receita da `illustrations`). Viewports 390 × 844 e 375 × 667, pt-BR e en.
Para segurar o toque longo no navegador: `mouse down` sobre o texto do card, esperar 800 ms, `mouse up`.

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Hoje, aba A fazer, 390 × 844, pt-BR | Todo card tem cena no fundo inteiro, selo de streak em cima à esquerda, nome, frase e metadados embaixo à esquerda, botão de 48 × 48 embaixo à direita. Card com no mínimo 156 de altura. |
| T2 | Card de Flexões (sinal de pronto) | Cena `push_ups` com o personagem visível na metade direita. |
| T3 | Ponto de foco no DOM | Para `push_ups` (foco 0,5/0,4) e uma quest com o padrão (0,5/0,3), o `left`/`top` e o tamanho da imagem batem com `coverFrame` para a largura medida do card. Se `walk_run` ou `morning_sunlight` estiverem no plano, conferir também. |
| T4 | Legibilidade | Nome, frase e metadados legíveis sobre cada cena do plano, inclusive `water` e `morning_sunlight` se estiverem nele. Registrar no relatório qualquer card com texto sobre área clara. |
| T5 | Concluir e desfazer | Tocar no botão: spinner, card vai para Feitas, cena cinza e escura, nome em `textMuted`, botão laranja com "Feita" na linha. Tocar de novo: volta para A fazer, colorido. XP e streak do cabeçalho mudam como hoje. |
| T6 | Frequência | Quest de 2× ou 3× mostra "2× por semana" ("2× a week" em en); quest diária não mostra frequência. |
| T7 | Pular pelo toque longo | Segurar o texto do card abre o seletor de motivo abaixo do card. Escolher "Sem tempo": card vai para Puladas, cinza, "Motivo: Sem tempo", botão com ícone de desfazer. Tocar: volta para A fazer. "Cancelar" fecha o seletor sem gravar. |
| T8 | Toque repetido | Dois toques rápidos no botão gravam uma conclusão só (conferir a contagem das abas e o XP). Durante a gravação, os botões dos outros cards ficam desabilitados e o toque longo não abre o seletor. |
| T9 | Quest sem cena | Com `{ uri: "missing.webp" }` e com `null`: o card daquela quest fica liso (fundo `surface`, sem véu), mesmo layout, sem erro no console além do 404 da imagem. |
| T10 | Dia só leitura | Anteontem (seletor de dia): cards sem botão, toque longo não faz nada, texto ocupa a largura. |
| T11 | Onboarding | Ajustes → "Refazer o questionário": as telas de perguntas, Apple Health, resultado e plano (se–então e revisão) mostram a ilustração de fundo com o véu. Medir se o fundo pisca ao trocar de pergunta. Não confirmar o plano no fim: voltar e descartar. |
| T12 | Acessibilidade (árvore do web) | Botão com `role=button` e rótulo "Concluir Flexões" / "Desfazer a conclusão de Flexões" / "Voltar Flexões para A fazer"; estado marcado na feita. Imagem fora da árvore (`aria-hidden`). |
| T13 | Recorte das 3 cenas espelháveis | Se `stretching`, `prepare_tomorrow` ou `breathing` estiverem no plano, anotar se o personagem fica atrás do texto. Isso decide se o espelhamento (fora do corte) vira spec. |
| T14 | iPhone SE 375 × 667 e en | T1, T5 e T7 de novo; nenhum texto cortado; o card cresce quando o texto em inglês pede. |

🔒 Só no iPhone (roteiro da P14, nunca vira ✅): dessaturação por `mixBlendMode` no card feito; ação personalizada
"Pular" no VoiceOver e a dica de toque longo; rolagem da Hoje com 4 a 7 cenas sem engasgo; nitidez das cenas em tela
3x; fundo do onboarding ao trocar de pergunta.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

`src/engine/types.ts`: campo `frequency: number` no `DayQuest` (§4).

`src/engine/progression/day.ts`, em `questsForDay`:

```diff
     return {
       questId: item.questId,
       anchor: quest.anchor,
       dayGoal: asksMinimal ? minimalVersion : item.goal,
       weekGoal: item.goal,
+      frequency: item.frequency,
       minimalPhase,
```

`src/engine/__tests__/dayBoard.test.ts`: o teste da §9.

### 10.2 Data

N/A.

### 10.3 Health

N/A.

### 10.4 Assets

```
assets/illustrations/
  quests/<id>.webp          # 32 arquivos, cópia de docs/design/scenes/<id>.webp (sem celebration e character-sheet)
  onboarding/<tela>.webp    # 4 arquivos, cópia de docs/design/scenes/onboarding/
  quests/.gitkeep           # sai
  onboarding/.gitkeep       # sai
  reference/.gitkeep        # fica
```

Comando de referência (o `/develop` confere a lista antes):

```bash
cp docs/design/scenes/{balanced_meal,breathing,cycling,environment,focus_block,gaming_limit,gratitude,in_bed_on_time,journal,kindness,meditate,morning_sunlight,no_alcohol,no_porn,no_smoking,phone_out_of_bedroom,plan_day,post_meal_walk,prepare_tomorrow,push_ups,reach_out,reading,sit_ups,social_media,steps,strength_training,stretching,study,values_review,wake_on_time,walk_run,water}.webp assets/illustrations/quests/
cp docs/design/scenes/onboarding/{questionnaire,health,result,plan}.webp assets/illustrations/onboarding/
```

Pesos medidos em 2026-11-11: quests de 19 784 B (`breathing`) a 62 296 B (`walk_run`), total 1 080 246 B; onboarding
de 153 814 B a 187 284 B, total 673 872 B. Bundle de imagens: cerca de 1,75 MB. Dimensões: 31 cenas com cerca de
760 × 506 px e `walk_run` com 1200 × 800; onboarding 941 × 1672.

`assets/README.md` (D266):

- Parágrafo de abertura: as cenas estão ligadas; o card recorta a cena 3:2 pelo ponto de foco em
  `QUEST_SCENE_FOCUS`.
- Tabela de formatos: cena de quest "3:2", "1200 × 800 px (as atuais têm cerca de 760 × 506)", 100 KB.
- § Composição: personagem e ação na metade direita; esquerda e terço de baixo escuros (como em
  `docs/design/art-prompts.md:55`).
- Complemento do formato: `wide 3:2 frame, character and action in the right half, left side and bottom third dark
  and low-detail`.
- Conversão: `cwebp -q 75 -resize 1200 800 entrada.png -o assets/illustrations/quests/<id>.webp` e "recorte antes a
  imagem que o gerador não entregou exatamente em 3:2 ou 9:16".
- Novo passo em "Converter e ligar no app": acrescentar a quest em `QUEST_SCENE_FOCUS` (começar em
  `DEFAULT_SCENE_FOCUS` e ajustar olhando o card).

### 10.5 UI

Árvore:

```
src/ui/
  sceneFrame.ts               # novo: SceneFocus, coverFrame (puro)
  color.ts                    # novo: withOpacity (puro)
  __tests__/sceneFrame.test.ts
  __tests__/color.test.ts
  tokens.ts                   # QUEST_SCENE_ASPECT_RATIO = 3/2; constantes do card; sai SCENE_FADE_HEIGHT e SCENE_SCRIM_OPACITY
  components/Scene.tsx        # + SceneImage, SceneCardVeil; sai SceneBanner e Fade
  components/QuestCard.tsx    # reescrito
  icons/QuestIcons.tsx        # novo: FlameIcon, CheckIcon, UndoIcon
  index.ts                    # + export * from "./icons/QuestIcons", "./sceneFrame", "./color"
```

**`src/ui/sceneFrame.ts`**

```ts
/** Point of the image kept in view when it is cropped, as fractions of its width and height (0 to 1). */
export interface SceneFocus {
  x: number;
  y: number;
}

export interface SceneBox {
  width: number;
  height: number;
}

export interface SceneFrame {
  width: number;
  height: number;
  left: number;
  top: number;
}

/** Scales the image to cover the box and slides it so the focus lines up like CSS background-position. */
export function coverFrame(box: SceneBox, imageAspectRatio: number, focus: SceneFocus): SceneFrame | null;
```

Regra do corpo: `null` se a caixa tiver largura ou altura 0; senão `width = max(box.width, box.height × aspect)`,
`height = width / aspect`, `left = −(width − box.width) × focus.x`, `top = −(height − box.height) × focus.y`.

**`src/ui/color.ts`**

```ts
/** Same token with an alpha channel, as #RRGGBBAA. Expects a #RRGGBB color. */
export function withOpacity(color: string, opacity: number): string;
```

**`src/ui/tokens.ts`**

```diff
-export const QUEST_SCENE_ASPECT_RATIO = 2.5;
+/** Width / height of a quest scene file; cards and the quest screen crop it around a focus point. */
+export const QUEST_SCENE_ASPECT_RATIO = 3 / 2;
@@
-/** Veil behind text laid over an illustration: keeps cream text above 4.5:1 even over a white image. */
-export const SCENE_SCRIM_OPACITY = 0.85;
-
 export const SCREEN_SCRIM_OPACITY = 0.85;
 export const SCENE_VIGNETTE_OPACITY = 0.35;
-
-/** Height of the ramp from the visible image to the veil behind the title. */
-export const SCENE_FADE_HEIGHT = 24;
+
+export const QUEST_CARD_MIN_HEIGHT = 156;
+
+export const QUEST_CHECK_SIZE = 48;
+export const QUEST_CHECK_ICON_SIZE = 22;
+export const QUEST_CHECK_FILL_OPACITY = 0.12;
+export const QUEST_CHECK_BORDER_OPACITY = 0.35;
+
+export const SCENE_BADGE_OPACITY = 0.7;
+export const SCENE_BADGE_ICON_SIZE = 12;
+
+/** Veil stops over a quest scene, [offset, opacity], from the left edge and from the bottom edge.
+ *  Strong enough to keep cream text above 4.5:1 over the brightest scenes. */
+export const QUEST_CARD_SIDE_VEIL = [[0, 0.85], [0.55, 0.6], [0.85, 0]] as const;
+export const QUEST_CARD_BASE_VEIL = [[0, 0.92], [0.7, 0]] as const;
+
+/** A done or skipped quest fades its scene: grey blend on top, then a dark layer. */
+export const DONE_SCENE_DESATURATION = 0.7;
+export const DONE_SCENE_DIM_OPACITY = 0.4;
```

**`src/ui/components/Scene.tsx`**

```ts
export interface SceneImageProps {
  source: ImageSourcePropType;
  focus: SceneFocus;
  onFailed: () => void;
}

/** Quest scene filling its parent, cropped around the focus point; decorative, hidden from assistive tech. */
export function SceneImage({ source, focus, onFailed }: SceneImageProps): JSX.Element;
// View absoluteFill + overflow hidden + onLayout → coverFrame(box, QUEST_SCENE_ASPECT_RATIO, focus)
// → <Image source resizeMode="cover" style={{ position: "absolute", ...frame }} onError={onFailed} accessible={false} />
// Antes do primeiro onLayout (frame null), não desenha a Image.

/** Dark veil of the quest card: from the left edge and from the bottom edge. */
export function SceneCardVeil(): JSX.Element;
// Svg absoluteFill com dois LinearGradient (x1=0→x2=1 e y1=1→y2=0) em colors.background,
// stops de QUEST_CARD_SIDE_VEIL e QUEST_CARD_BASE_VEIL; ids por useGradientId (já existe em Scene.tsx:29).
```

Saem `SceneBanner`, `SceneBannerProps`, `Fade` e os estilos `banner`, `fade`, `titleVeil`, `cardVeil`. Ficam
`SceneBackdrop`, `Vignette`, `hiddenFromAccessibility`, `useGradientId`, `noTouch`, `image`, `screenVeil`.

**`src/ui/icons/QuestIcons.tsx`** (molde de `ChevronIcons.tsx`, `{ color, size }`, `viewBox` 24): `FlameIcon`
(caminho do selo, `Main.dc.html:70`, preenchido), `CheckIcon` (`M5 12.5l4.5 4.5L19 7.5`, traço 2,5), `UndoIcon`
(seta de retorno simples, traço 2; desenho próprio).

**`src/ui/components/QuestCard.tsx`** (reescrito)

```ts
export type QuestCardState = "todo" | "done" | "skipped";

export interface QuestCardCheck {
  /** complete: todo quest; undo: done quest; unskip: skipped quest. */
  kind: "complete" | "undo" | "unskip";
  accessibilityLabel: string;
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
}

export interface QuestCardLongPress {
  /** Name of the custom VoiceOver action. */
  accessibilityLabel: string;
  accessibilityHint: string;
  onLongPress: () => void;
}

export interface QuestCardProps {
  name: string;
  sentence: string;
  /** Short facts in the mono line: the day's goal, the weekly frequency, the day's status. */
  meta: readonly string[];
  streak: string;
  state: QuestCardState;
  /** Without an image, or when it fails to load, the card is plain. */
  scene?: ImageSourcePropType | null;
  sceneFocus?: SceneFocus;
  /** Without it the card has no button, as on days that can no longer change. */
  check?: QuestCardCheck;
  longPress?: QuestCardLongPress;
}
```

Estrutura:

```
View card (radius.lg, borda colors.border hairline, bg colors.surface, overflow hidden,
           minHeight QUEST_CARD_MIN_HEIGHT, padding space[3], justifyContent space-between)
  ├─ [showScene] View absoluteFill isolation:"isolate" noTouch hiddenFromAccessibility
  │     ├─ SceneImage(source, focus ?? centro, onFailed → setSceneFailed(true))
  │     ├─ [state !== "todo"] View absoluteFill bg textMuted, mixBlendMode "saturation", opacity DONE_SCENE_DESATURATION
  │     ├─ [state !== "todo"] View absoluteFill bg background, opacity DONE_SCENE_DIM_OPACITY
  │     └─ SceneCardVeil
  ├─ View badge (alignSelf flex-start, row, gap space[1], padding space[1]/space[2], radius.sm,
  │              bg withOpacity(background, SCENE_BADGE_OPACITY), borda colors.border)
  │     FlameIcon(accent, SCENE_BADGE_ICON_SIZE) + AppText label {streak}
  └─ View bottom row (row, alignItems flex-end, gap space[3])
        ├─ Pressable info (flex 1, gap space[1], paddingLeft space[1])
        │     onLongPress = longPress?.onLongPress; accessible; accessibilityHint;
        │     accessibilityActions=[{ name: "skip", label }]; onAccessibilityAction → onLongPress
        │     AppText heading {name} (tone muted quando state !== "todo")
        │     AppText body {sentence}
        │     [meta.length] View row wrap gap space[3] → AppText label por item
        └─ [check] QuestCheck (interno): Pressable 48×48, radius.md, accessibilityRole "button",
              accessibilityLabel, accessibilityState { disabled, busy: loading, checked: kind === "undo" },
              estilos da D259, ActivityIndicator quando loading
```

O `sceneFailed` é estado local, como hoje (`QuestCard.tsx:37`). Quem chama o card passa `key={questId}`, então o
estado não vaza entre quests.

### 10.6 App

**`src/features/illustrations/scenes.ts`**

```diff
+import type { SceneFocus } from "@/ui/sceneFrame";
+import balancedMealScene from "../../../assets/illustrations/quests/balanced_meal.webp";
+… (um import por arquivo: 32 quests + 4 telas)
@@
-// Metro only bundles images imported statically: import assets/illustrations/quests/<id>.webp and replace null.
+// Metro only bundles images imported statically, so every scene needs its own import.
 export const QUEST_SCENES: Record<QuestId, SceneSource> = {
-  water: null,
+  water: waterScene,
   …
 };
+
+export const DEFAULT_SCENE_FOCUS: SceneFocus = { x: 0.5, y: 0.3 };
+
+/** Where each scene keeps the character in view when the card crops it. */
+export const QUEST_SCENE_FOCUS: Record<QuestId, SceneFocus> = {
+  wake_on_time: { x: 0.5, y: 0.28 },
+  morning_sunlight: { x: 0.62, y: 0.3 },
+  water: { x: 0.5, y: 0.3 },
+  push_ups: { x: 0.5, y: 0.4 },
+  sit_ups: { x: 0.5, y: 0.45 },
+  stretching: { x: 0.5, y: 0.35 },
+  walk_run: { x: 0.72, y: 0.12 },
+  meditate: { x: 0.5, y: 0.18 },
+  breathing: { x: 0.5, y: 0.25 },
+  plan_day: { x: 0.5, y: 0.28 },
+  prepare_tomorrow: { x: 0.5, y: 0.3 },
+  in_bed_on_time: { x: 0.5, y: 0.3 },
+  phone_out_of_bedroom: { x: 0.5, y: 0.3 },
+  social_media: DEFAULT_SCENE_FOCUS,
+  … (as outras 18 com DEFAULT_SCENE_FOCUS)
+};
+
+export function questSceneFocus(id: QuestId): SceneFocus {
+  return QUEST_SCENE_FOCUS[id];
+}
```

O import usa ESM (`import x from "…webp"`), como a D228 da `illustrations` decidiu: o Vitest resolve pelo Vite e o
teste do registro continua rodando em `node`.

**`src/features/today/useQuestText.ts`**

```diff
 export interface QuestText {
   …
+  /** "3× a week" for quests that do not happen every day; null for daily ones. */
+  frequency(quest: BoardQuest): string | null;
+  /** Mono line of the card: goal of the day, weekly frequency and the day's status, when present. */
+  meta(quest: BoardQuest): string[];
 }
@@
+    frequency: (quest) =>
+      quest.frequency < DAYS_PER_WEEK ? t("today.quest.frequency", { count: quest.frequency }) : null,
+    meta: (quest) => [goal(quest), frequency(quest), status(quest)?.label].filter(isPresent),
```

(Para o `meta` chamar as outras funções, o `/develop` extrai `goal`, `frequency` e `status` para constantes locais
dentro do hook antes do `return`.)

**`app/(tabs)/today.tsx`**

```diff
-import { questScene } from "@/features/illustrations/scenes";
+import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
@@
-  function questActions(quest: BoardQuest) {
-    … (Button Concluir/Pular, Desfazer, Desfazer pulo, SkipReasonPicker dentro do card)
-  }
+  function questCheck(quest: BoardQuest): QuestCardCheck | undefined {
+    if (!editable) return undefined;
+    const name = text.name(quest);
+    const loading = actions.pendingQuestId === quest.questId;
+    const disabled = actions.isSaving;
+    if (quest.status === "done") {
+      return { kind: "undo", accessibilityLabel: t("today.quest.undoA11y", { quest: name }), loading, disabled,
+               onPress: () => actions.undo(quest.questId, board.date) };
+    }
+    if (quest.status === "skipped") {
+      return { kind: "unskip", accessibilityLabel: t("today.quest.unskipA11y", { quest: name }), loading, disabled,
+               onPress: () => actions.unskip(quest.questId, board.date) };
+    }
+    return { kind: "complete", accessibilityLabel: t("today.quest.completeA11y", { quest: name }), loading, disabled,
+             onPress: () => { setSkipping(null); actions.complete(quest.questId, board.date); } };
+  }
+
+  function questLongPress(quest: BoardQuest): QuestCardLongPress | undefined {
+    if (!editable || quest.status !== "todo") return undefined;
+    return {
+      accessibilityLabel: t("today.quest.skipA11y", { quest: text.name(quest) }),
+      accessibilityHint: t("today.quest.skipHint"),
+      onLongPress: () => { if (!actions.isSaving) setSkipping(quest.questId); },
+    };
+  }
@@
               {group.quests.map((quest) => (
-                <QuestCard
-                  key={quest.questId}
-                  scene={questScene(quest.questId)}
-                  …
-                  attributes={text.attributes(quest)}
-                  streak={text.streak(quest)}
-                  status={text.status(quest)}
-                >
-                  {questActions(quest)}
-                </QuestCard>
+                <View key={quest.questId} style={styles.quest}>
+                  <QuestCard
+                    scene={questScene(quest.questId)}
+                    sceneFocus={questSceneFocus(quest.questId)}
+                    name={text.name(quest)}
+                    sentence={text.sentence(quest)}
+                    meta={text.meta(quest)}
+                    streak={text.streak(quest)}
+                    state={quest.status}
+                    check={questCheck(quest)}
+                    longPress={questLongPress(quest)}
+                  />
+                  {skipping === quest.questId ? (
+                    <SkipReasonPicker
+                      questName={text.name(quest)}
+                      disabled={actions.isSaving}
+                      onCancel={() => setSkipping(null)}
+                      onPick={(reason) => { setSkipping(null); actions.skip(quest.questId, board.date, reason); }}
+                    />
+                  ) : null}
+                </View>
               ))}
@@
-  actionRow: { flexDirection: "row", gap: space[2] },
-  action: { flex: 1 },
+  quest: { gap: space[2] },
```

O `Button` continua importado (botão "Começar um ciclo novo", `today.tsx:184`). O `group` passa de `gap: space[2]`
para `space[3]` (12 pt entre cards, `Main.dc.html:66`).

**`AGENTS.md` § Design system:** trocar "`SceneBanner` e `SceneBackdrop` (`Scene.tsx`: imagem com véu e vinheta, no
card e no fundo da tela)" por "`SceneImage`, `SceneCardVeil` e `SceneBackdrop` (`Scene.tsx`: cena recortada por ponto
de foco, véu do card e fundo da tela)", e citar o `QuestCard` com a cena de fundo e o botão de 48 pt.

### 10.7 i18n

As 2 chaves da §8 em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, dentro de `today.quest`. Nenhuma removida.

### 10.8 Ordem de implementação e commits

Ordem de implementação: engine → assets → ui → app → i18n → docs. O registro (`app`) importa os arquivos, então os
assets vêm antes.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(engine): expose the week's frequency on day quests` | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 2 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção dos 2 `.gitkeep` |
| 3 | `docs(assets): switch quest scenes to 3:2 with a focus point` | `assets/README.md` |
| 4 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/*`, `src/ui/index.ts` |
| 5 | `feat(ui): quest card with the full scene and a square check` | `src/ui/tokens.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/icons/QuestIcons.tsx`, `src/ui/index.ts` |
| 6 | `feat(app): link the scenes and their focus points` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 7 | `feat(app): show the full-scene quest card on Today` | `src/features/today/useQuestText.ts`, `app/(tabs)/today.tsx` |
| 8 | `feat(i18n): frequency and skip hint on the quest card` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 9 | `docs(claude): list the scene components of the quest card` | `AGENTS.md` |
| 10 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/` |

Entre os commits 2 e 6 o teste "todo arquivo presente está ligado no registro" fica vermelho, e entre 5 e 7 o
`typecheck` fica vermelho (props novas do `QuestCard`). É o custo de um commit por camada; o estado final é verde.
O `pnpm gates` roda no fim do `/develop`.

### 10.9 Pontos de extensão para as próximas specs

- `today-visual`: a animação do check entra no `QuestCheck` (pop) e no `QuestCard` ("+25 XP"); a folha de pular troca
  o `longPress` + `SkipReasonPicker` por uma folha, sem mudar o card; `withOpacity` e `FlameIcon` servem aos selos do
  cabeçalho; a sequência encadeada envolve vários `QuestCard`.
- `quest-detail`: o bloco de texto do card já é um `Pressable`; basta acrescentar `onPress` ao `QuestCardProps`. O
  topo da tela usa `SceneImage` com `questScene` e `questSceneFocus` numa caixa de cerca de 300 pt, que o
  `coverFrame` já recorta (caixa mais alta que 3:2, teste da §9). `text.attributes` e `text.caption` continuam no
  hook.
- `quantity-progress`: a barra de 3 pt entra como filha absoluta no pé do card.
- `celebrations`: `docs/design/scenes/celebration.webp` não foi copiada; entra por aquela spec.

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P14 (nova). Abrir a Hoje com as cenas no Expo Go** 🔒. Quando: depois do merge da `quest-card-scenes`. Por quê: o
  navegador não mostra o blend de cinza do iOS, o VoiceOver nem a fluidez da rolagem com imagens no aparelho. Como:
  1. `pnpm start`, ler o QR com a câmera, abrir a Hoje.
  2. Rolar a lista inteira: todo card com cena, personagem à direita, texto legível, rolagem sem engasgo.
  3. Concluir uma quest: a cena deve ficar cinza e escura. Se ficar só escura (cor ainda visível), anotar: o
     `mixBlendMode` não funcionou no iPhone.
  4. Segurar o texto de um card: o seletor de motivo abre abaixo dele. Escolher um motivo e desfazer pelo botão.
  5. Com o VoiceOver ligado: no texto do card, deslizar para cima ou para baixo até a ação "Pular …" e ativar; ouvir
     a dica "Toque e segure para pular".
  6. Ver de perto se alguma cena parece borrada (os arquivos têm cerca de 760 px de largura para um card de 1074 px
     físicos). Se sim, anotar quais para gerar de novo em 1200 × 800.
  7. Ajustes → "Refazer o questionário": as 4 telas com fundo; trocar de pergunta e ver se o fundo pisca. Não
     confirmar o plano: voltar e tocar em "Descartar respostas novas".
  Para conferir: os 7 passos sem anotação. Não precisa de backup nem de reinstalar o Expo Go: não há migration nem
  módulo novo.
- **P1 (continua).** Transcrição das gravações do Life Reset. Esta spec não toca nas fixtures.

Permissão nova do iOS: nenhuma. Rollback: reverter os commits; nada gravado no banco.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q94 | Mudar o § Ilustrações de "card de quest 2,5:1" para cena 3:2 recortada por ponto de foco? (pergunta da spec) | (a) sim; (b) manter 2,5:1 e recortar os arquivos | (a), provisório (D244). É o formato das 32 cenas prontas, e o mesmo arquivo serve ao card e à tela da quest. Efeito: o código já usa 3:2; só o PRODUCT-SPEC fica desatualizado até você responder. | Trocar "Formatos: card de quest 2,5:1, telas do onboarding 9:16, avatar 1:1." por "Formatos: cena de quest 3:2, recortada no card e no topo da tela da quest por um ponto de foco por cena; telas do onboarding 9:16; avatar 1:1." |
| Q95 | O card deve mostrar a dificuldade da quest, como o artboard (Fácil, Média, Difícil)? | (a) não mostrar; (b) derivar da posição na rampa (passos aprovados sobre o total até a meta da semana 10); (c) campo novo no catálogo, um nível fixo por quest | (a) (D252). Nenhuma das três tem origem no PRODUCT-SPEC. Efeito: a linha do card mostra meta, frequência e estado, sem dificuldade. | Se (b): "O card mostra a dificuldade da semana: Fácil no primeiro terço da rampa, Média no segundo, Difícil no último." Se (c): uma coluna "Dificuldade" na tabela do § Catálogo de quests. |
| Q96 | Onde fica Pular até a `today-visual` entregar a folha? (pergunta da spec) | (a) toque longo no card, com ação no VoiceOver; (b) botão pequeno "Pular" no card; (c) só na tela da quest | (a), a recomendação da spec (D250), porque a `quest-detail` vem depois. Efeito: Pular some da vista; só quem sabe do toque longo acha. | Nenhuma: é provisório até a `today-visual`. |
| Q97 | O véu do card pode ser mais escuro que o do protótipo? | (a) véu medido, mais forte (lateral 0,85/0,6/0; base 0,92/0); (b) véu do protótipo (0,78/0,35/0; 0,8/0); (c) véu do protótipo + sombra no texto | (a), provisório (D249, §7.1). Com o do protótipo, 9 cenas ficam abaixo de 4,5:1 na área do texto. Efeito: a metade esquerda das cenas aparece mais apagada que no protótipo. | Nenhuma. Se preferir (b), o `docs/design/` fica como referência e a legibilidade vira aceite seu no iPhone. |
| Q98 | Atributos (FOR +1 · CON +1) e a legenda "Semana 2 de 3 com a versão mínima" podem sair do card da Hoje? | (a) sair, e voltar na tela da quest; (b) manter no card | (a) (D254). Não estão no artboard nem no corte da spec, e a meta do dia já diz "Versão mínima: …". Efeito: até a `quest-detail`, os atributos que cada quest dá só aparecem no Perfil e no Insight. | Nenhuma. |

Continuam abertas, sem mudança por esta spec: Q38 e Q56 (contrato de streak), Q41, Q58, Q60, Q63 a Q93.

### Constantes provisórias

| Constante | Valor adotado | Pergunta |
|-----------|---------------|----------|
| `QUEST_SCENE_ASPECT_RATIO` | 3 / 2 | Q94 |
| `QUEST_CARD_SIDE_VEIL` | `[[0, 0.85], [0.55, 0.6], [0.85, 0]]` | Q97 |
| `QUEST_CARD_BASE_VEIL` | `[[0, 0.92], [0.7, 0]]` | Q97 |
| `DEFAULT_SCENE_FOCUS` (19 cenas) | `{ x: 0.5, y: 0.3 }` | sem pergunta; o `/test` (T3, T13) e a P14 apontam cena a ajustar |
| `DONE_SCENE_DESATURATION`, `DONE_SCENE_DIM_OPACITY` | 0,7 e 0,4 | sem pergunta (`Main.dc.html:23`) |
| `QUEST_CARD_MIN_HEIGHT`, `QUEST_CHECK_SIZE` (não são provisórias) | 156 e 48 | artboard `Main` e spec |
