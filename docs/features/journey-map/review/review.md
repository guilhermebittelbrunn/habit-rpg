# Revisão: mapa da jornada dos 66 dias (`journey-map`)

Escopo: só o que a `journey-map` mudou, medido contra o snapshot `after-vice-shadows` (31 arquivos antes desta
revisão). As cinco features empilhadas antes no mesmo working tree já foram revisadas e ficaram de fora. Rodada
autônoma do `/cycle`: nada foi commitado e nenhuma branch foi criada ou renomeada.

A busca de bugs foi feita à mão, lendo o diff da feature. A skill `/code-review` lê o diff inteiro contra `main`, que
aqui soma seis features, e por isso não foi usada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/exercise-questions-shadows-and-journey-map`, a partir de `main`; passa no regex |
| Por quê | a branch carrega seis features de camadas diferentes, então o `project` fica de fora. Substitui `feat/exercise-questions-and-vice-shadows`, proposto na revisão da `vice-shadows`. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

Nenhum.

### 🟢 Sugestão / nit

| Onde | Problema | Ação |
|------|----------|------|
| `src/ui/tokens.ts:333`, `src/ui/components/SceneBanner.tsx:64` | O `SceneBanner` é componente genérico do `src/ui`, mas o `tone="dim"` lia `JOURNEY_LOCKED_DIM_OPACITY`, um token com nome de feature. Quem reusar o banner fora da jornada herdaria um nome que não diz nada no novo contexto | Corrigido: o token virou `SCENE_BANNER_DIM_OPACITY` (mesmo valor, 0,6). O plano e o handoff seguem com o nome antigo, como registro do que foi decidido |
| `AGENTS.md:166-168` | A linha nova do `SceneBanner` ficou com 196 caracteres, fora da largura do resto da lista | Corrigido: quebra de linha antes de `HeroScreen` |
| `src/features/insight/useInsight.ts:54` | O Insight passou a depender de `XpRepository.total()` no mesmo `Promise.all`. Se a soma do XP falhar, a tela inteira cai no `BootError`, e não só o card | Mantido. É um `SELECT COALESCE(SUM(amount), 0)` numa tabela local, o mesmo que a Hoje, o Perfil e o fim de ciclo já leem do mesmo jeito |
| `app/(tabs)/insight.tsx:44` e `src/features/journey/JourneyCard.tsx:23` | Guarda dupla: a tela só desenha o card com `view.focus`, e o card também devolve `null` sem ele. O ramo `if (!view.focus) return ""` em `useJourneyText.ts:57` nunca roda | Mantido; é defensivo e barato |

### ✅ OK

- Motor puro: `journeyView` (`src/engine/progression/phases.ts`) só chama `phaseTimeline`, sem relógio, I/O nem
  constante nova. As fronteiras são `FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY` e `PROGRAM_DAYS`.
- Origem das regras no plano: JM-R1 e JM-R2 citam o PRODUCT-SPEC § Fases dos 66 dias. JM-R3 e JM-R4 seguem o padrão
  que o app já usa para o rótulo do dia (`insight.dayLabelAfter` e `dayLabel` indefinido antes do Dia 1). Não criam
  regra de negócio nova, só escolhem qual região mostrar.
- Testes do motor nomeados pela regra, com os limites Dia 0, −3, 1, 21, 22, 45, 66 e 67 e os dois sinais de pronto da
  spec (Dia 30 dá 9 de 23 na construção; Dia 50 dá fundação e construção concluídas).
- Artes: três `.webp` em `assets/illustrations/journey/`, medidos com `stat` em 181 022 B, 199 246 B e 164 346 B,
  todos abaixo de `MAX_JOURNEY_ART_BYTES` (250 000). Pixels conferidos com `sips`: 800 × 1200 e 1200 × 800. Estão no
  registro `JOURNEY_ART` e entram nos testes de pasta, de peso e de import (`scenes.test.ts`, `sceneImports.test.ts`).
- Desvio do `assets/README.md` conferido: 85 arquivos `.webp` nas cinco pastas somam 4 540 480 B (32 + 5 + 29 + 16 + 3),
  e o teto de 32 × 100 + 5 × 250 + 29 × 100 + 16 × 100 + 3 × 250 KB dá 9,70 MB. O texto novo bate.
- `SceneBanner`: cores, raio, espaçamento e opacidade vêm de `tokens.ts`; a imagem e o véu ficam escondidos do leitor
  de tela (`SceneImage` usa `hiddenFromAccessibility`); sem imagem, ou com erro ao carregar, a faixa fica lisa. O
  recorte reaproveita `SceneImage` com `aspectRatio`, o mesmo usado pelas sombras dos vícios.
- Rota `app/journey.tsx` fina: estados `loading`, `error` (com `BootError` e `toErrorCode`), `no_program` e `ready`;
  cabeçalho próprio igual ao do histórico da quest, com voltar por `leaveTo("/insight")` (`app/journey.tsx:29`), que
  faz `replace` quando a URL foi aberta direto. Registrada no `_layout` com `headerShown: false` e título traduzido.
- Toque repetido no card: o `open()` do Insight (`app/(tabs)/insight.tsx:26-31`) ignora toques dentro de
  `REPEAT_PRESS_GUARD_MS`.
- Card como link: `role="link"`, `accessibilityLabel` e `accessibilityHint` traduzidos, como os outros links do app
  (`QuestHistoryLinks`, `MeterRow`). A `ProgressBar` sem rótulo fica escondida do leitor de tela, então o card é lido
  só pelo rótulo. Cada região da tela é um bloco com `accessible` e rótulo próprio.
- i18n: árvore `journeyMap.*` com a mesma estrutura em pt-BR e en; textos fazem sentido nos dois idiomas ("Dia 30 · 9
  de 23 dias da construção" / "Day 30 · 9 of 23 building days"; "Concluída" no feminino, concordando com fase/região).
  Nomes das fases vêm de `milestones.phaseName`, sem duplicar chave.
- Corte mínimo da spec `journey-map` atendido: card no topo do Insight, retrato como marcador, tela com as três
  regiões (atual destacada, passadas com selo, futuras escurecidas) e artes de até 250 KB.
- Desvios do handoff conferidos no código: a chave `journeyMap.status.current` aparece acima do nome da região atual
  (`JourneyRegion.tsx`); o selo lê `text.done`; o nome da região usa `heading` na tela e `title` no card; o selo usa
  `BACKDROP_BUTTON_FILL_OPACITY` e `BACKDROP_BUTTON_BORDER_OPACITY`.
- Sem banco: nenhuma migration; `loadJourney` lê `ProgramRepository.getLatest()` e `XpRepository.total()`, os mesmos
  do `loadProgramState` e do Perfil. Nenhum módulo nativo novo.
- JM-P1 no `docs/PENDING.md` segue o formato: ação, origem, quando, por quê, como (com `pnpm start` copiável), o que
  acontece sem ela e como conferir.

### 👁 Verificar no `/test`

Relógio deslocado pelo `hrpgClockOffsetMs` no `localStorage` com `reload`.

- Recorte das três artes a 390 × 844 e 375 × 667: a trilha luminosa aparece na faixa e o texto por cima se lê. Os
  pontos de `JOURNEY_ART_FOCUS` foram escolhidos olhando as artes, sem medida. Repro: Dia 1 (fundação), +29 dias
  (construção), +49 dias (consolidação), no card e em `/journey`.
- Card no Dia 1 e no Dia 30 com o texto exato, em pt-BR e en. Repro: questionário até o fim; relógio +29 dias.
- Tela no Dia 30: fundação com "Concluída" e "Dias 1 a 21", construção com borda laranja, marcador, "Você está aqui" e
  barra, consolidação escurecida com "Começa no Dia 45". Repro: tocar no card.
- Depois do Dia 66: card com o selo no canto, "Ciclo completo · 66 de 66 dias" e sem marcador; tela com as três
  concluídas e eyebrow "Ciclo completo". Repro: relógio +70 dias.
- Antes do Dia 1: sem card no Insight; `/journey` mostra as três escurecidas e nenhum eyebrow. Repro: programa com
  início no futuro.
- `/journey` aberto pela URL: voltar faz `replace` para o Insight. O `router.canGoBack()` no web, logo depois de um
  carregamento direto, só se confere rodando. Repro: abrir `http://localhost:8081/journey` numa aba nova.
- Toque duplo no card empilha uma tela só. Repro: dois cliques rápidos no card.
- Ciclo 2 volta à fundação, "Dia 1 · 1 de 21". Repro: começar o próximo ciclo na tela de fim de ciclo.
- Texto em en sem corte no card a 375 pt; o progresso pode quebrar em duas linhas.
- Leitor de tela: o card é anunciado como link, com rótulo e dica; cada região é lida como um bloco. No web, conferir o
  `role` e o `aria-label` no DOM; o VoiceOver fica para a JM-P1.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/ui/tokens.ts` | `JOURNEY_LOCKED_DIM_OPACITY` renomeado para `SCENE_BANNER_DIM_OPACITY`, com JSDoc que descreve o banner |
| `src/ui/components/SceneBanner.tsx` | lê `SCENE_BANNER_DIM_OPACITY`; import reordenado pelo Biome |
| `AGENTS.md` | quebra de linha na entrada do `SceneBanner` |

## Raio de impacto

- `journeyView` e `JourneyView` são exportações novas de `@/engine/progression`. Consumidores: `loadJourney.ts` e
  `phases.test.ts`. `phaseTimeline` não mudou.
- `SceneBanner` é novo e só a jornada usa (`JourneyCard`, `JourneyRegion`). Nenhum componente existente mudou.
- `tokens.ts` ganhou cinco constantes; nenhuma existente mudou.
- `InsightData` ganhou o campo `journey`. O único consumidor é `app/(tabs)/insight.tsx`; o `useInsight` passou a ler o
  XP total.
- `_layout.tsx` ganhou a rota `journey`; as outras rotas não mudaram.
- `scenes.test.ts` e `sceneImports.test.ts` ganharam a pasta `journey` nas listas de pastas e registros.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `journeyData` e `loadJourney` sem teste próprio | fora de escopo: só compõem `programDayNumber`, `journeyView` e `levelTier(levelForXp(...))`, todos testados no motor |
| `useJourneyText` e os componentes da jornada sem teste unitário | fora de escopo: telas não têm teste unitário na v1; o texto vai para o `/test` |
| Peso, pasta e import das artes | fechada pelos testes existentes, que agora incluem a pasta `journey` |

## Decisões em aberto

- Nome da branch para o conjunto das seis features (seção Branch). Recomendação: `feat/exercise-questions-shadows-and-journey-map`.
- Alturas das faixas, opacidade do escurecido e pontos de foco seguem provisórios até existir artboard (JM-Q5 do
  plano). Recomendação: ajustar só se o `/test` mostrar a trilha fora do recorte.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | Biome, 493 arquivos, sem correção pendente |
| `pnpm typecheck` | `tsc --noEmit` sem erro |
| `pnpm test` | não rodado aqui (é do `/test`); o handoff registra 2211 testes passando antes da renomeação do token, que não toca teste |

## Plano de commits

Só os arquivos desta feature. Como `src/i18n/*.ts`, `src/ui/tokens.ts`, `AGENTS.md`, `assets/README.md`,
`docs/PENDING.md` e `docs/SCREENS.md` também mudaram em features anteriores, a execução prepara o conteúdo com
`git restore --source=<snapshot-da-feature> --staged <paths>`.

A ordem foge do `engine → data → health → ui → app → i18n` num ponto: o i18n entra antes do app. O
`src/i18n/i18next.d.ts` tipa as chaves do `t()`, e o app usa `journeyMap.*`; com o i18n por último, o commit do app
não passaria no `tsc`. As artes entram antes do app porque `journeyArt.ts` as importa.

1. `feat(engine): journey view over the 66-day phase timeline`
   - `src/engine/progression/phases.ts`
   - `src/engine/progression/index.ts`
   - `src/engine/__tests__/phases.test.ts`
2. `feat(ui): scene banner with fixed height, corner badge and dim tone`
   - `src/ui/components/SceneBanner.tsx`
   - `src/ui/index.ts`
   - `src/ui/tokens.ts`
3. `feat(assets): journey region maps`
   - `assets/illustrations/journey/map_foundation.webp`
   - `assets/illustrations/journey/map_building.webp`
   - `assets/illustrations/journey/map_consolidation.webp`
   - `assets/README.md`
4. `feat(i18n): journey map texts in pt-BR and en`
   - `src/i18n/pt-BR.ts`
   - `src/i18n/en.ts`
5. `feat(app): journey art registry`
   - `src/features/illustrations/journeyArt.ts`
   - `src/features/illustrations/__tests__/scenes.test.ts`
   - `src/features/illustrations/__tests__/sceneImports.test.ts`
6. `feat(app): journey card on the insight and journey screen`
   - `src/features/journey/loadJourney.ts`
   - `src/features/journey/useJourney.ts`
   - `src/features/journey/useJourneyText.ts`
   - `src/features/journey/JourneyMarker.tsx`
   - `src/features/journey/JourneyCard.tsx`
   - `src/features/journey/JourneyRegion.tsx`
   - `src/features/insight/useInsight.ts`
   - `app/(tabs)/insight.tsx`
   - `app/journey.tsx`
   - `app/_layout.tsx`
7. `docs(claude): scene banner and journey art in the agents guide`
   - `AGENTS.md`
8. `docs(docs): journey screen and iPhone check for the journey map`
   - `docs/SCREENS.md`
   - `docs/PENDING.md`
9. `docs(features): journey-map`
   - `docs/features/journey-map/STATE.md`
   - `docs/features/journey-map/analyze/plan.md`
   - `docs/features/journey-map/develop/handoff.md`
   - `docs/features/journey-map/review/review.md`
   - `docs/features/journey-map/test/` (o que o `/test` gravar, menos `test/e2e/`)

Varredura de dado sensível em `docs/features/journey-map/`: só datas do programa fictício, pesos de arquivo e nomes de
fase; nenhum token, senha ou dado de saúde.

Título de PR sugerido (se a feature for para PR própria): `feat(app): 66-day journey map on the insight`.

Commits realizados: _(o orquestrador preenche)_
