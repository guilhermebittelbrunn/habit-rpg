# Handoff: Mapa da jornada dos 66 dias (`journey-map`)

Plano: [`analyze/plan.md`](../analyze/plan.md). Feature empilhada sem commit sobre o snapshot `after-vice-shadows`. A
lista de arquivos abaixo saiu de `.context/feature-diff.sh after-vice-shadows --stat` (30 arquivos antes deste
handoff, contando os dois do `/analyze`) e cobre só o que esta feature tocou.

Nenhuma decisão do plano estava errada. Os pesos das artes, as fronteiras das fases e a conta do nível do marcador
bateram com o que o plano previa (ver "Validação"). Os desvios são pequenos e estão na seção própria.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/progression/phases.ts` | `JourneyView` e `journeyView(dayNumber)`, depois de `phaseTimeline` |
| engine | `src/engine/progression/index.ts` | exporta `JourneyView` e `journeyView` |
| engine | `src/engine/__tests__/phases.test.ts` | `describe("mapa da jornada (JM-R1 a JM-R4)")`, 7 testes |
| data | nenhum | sem migration; lê `ProgramRepository.getLatest()` e `XpRepository.total()`, que já existiam |
| health | nenhum | |
| ui | `src/ui/components/SceneBanner.tsx` (novo) | faixa de cena de altura fixa: `SceneImage` + `SceneCardVeil`, camada escura com `tone="dim"`, `badge` no canto de cima à direita, `children` embaixo |
| ui | `src/ui/index.ts` | reexporta `SceneBanner` |
| ui | `src/ui/tokens.ts` | `PORTRAIT_ART_ASPECT_RATIO` (2/3), `JOURNEY_CARD_ART_HEIGHT` (168), `JOURNEY_REGION_ART_HEIGHT` (184), `JOURNEY_MARKER_SIZE` (44), `JOURNEY_LOCKED_DIM_OPACITY` (0,6) |
| assets | `assets/illustrations/journey/map_{foundation,building,consolidation}.webp` (novos) | recomprimidos de `docs/design/scenes/rpg/` com `cwebp` |
| app | `src/features/illustrations/journeyArt.ts` (novo) | `JOURNEY_ART`, `MAX_JOURNEY_ART_BYTES`, `JOURNEY_ART_FOCUS`, `JOURNEY_ART_ASPECT_RATIO`, `journeyRegionArt` |
| app | `src/features/illustrations/__tests__/scenes.test.ts`, `sceneImports.test.ts` | pasta `journey` nos testes de pasta e de import; `describe("artes da jornada")`, 5 testes |
| app | `src/features/journey/loadJourney.ts` (novo) | `JourneyData`, `journeyData(startDate, today, totalXp)`, `loadJourney(db, today)` |
| app | `src/features/journey/useJourney.ts` (novo) | estados `loading`/`error`/`no_program`/`ready`, recarga no foco e na troca de dia, só a última leitura vale |
| app | `src/features/journey/useJourneyText.ts` (novo) | textos do card e das regiões, incluindo os `accessibilityLabel` |
| app | `src/features/journey/JourneyMarker.tsx` (novo) | retrato da faixa de nível num anel laranja |
| app | `src/features/journey/JourneyCard.tsx` (novo) | card do Insight; não desenha nada quando `view.focus` é `null` |
| app | `src/features/journey/JourneyRegion.tsx` (novo) | uma região por status e o `DoneSeal` usado também pelo card |
| app | `src/features/insight/useInsight.ts` | `InsightData.journey`; `XpRepository.total()` entra no `Promise.all` |
| app | `app/(tabs)/insight.tsx` | `JourneyCard` como primeiro card, com o `open()` que já tinha a guarda de toque repetido |
| app | `app/journey.tsx` (novo) | tela com cabeçalho próprio, voltar por `leaveTo("/insight")` |
| app | `app/_layout.tsx` | `Stack.Screen name="journey"` com `headerShown: false` |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | árvore `journeyMap.*`, depois de `journeySummary` |
| docs | `assets/README.md` | linha na tabela de formatos, parágrafo sobre `JOURNEY_ART` com os comandos `cwebp` e os pesos; soma das imagens atualizada |
| docs | `AGENTS.md` | `SceneBanner` na lista de componentes; `journeyArt.ts` em Ilustrações |
| docs | `docs/SCREENS.md` | linha do `Insight` com o card da jornada em primeiro; linha nova `Journey` |
| docs | `docs/PENDING.md` | JM-P1, "Conferir no iPhone o mapa da jornada" |

## Regras do motor implementadas

Nenhuma constante nova no motor: as fronteiras são `FOUNDATION_LAST_DAY` (21), `BUILDING_LAST_DAY` (44) e
`PROGRAM_DAYS` (66), que já existiam.

| Regra | Constante | Teste (`src/engine/__tests__/phases.test.ts`) |
|-------|-----------|-----------------------------------------------|
| JM-R1 progresso dentro da região | `FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY`, `PROGRAM_DAYS` | "Dia 1 está no dia 1 de 21 da fundação (JM-R1)"; "Dia 30 está no dia 9 de 23 da construção (JM-R1)" |
| JM-R2 região em foco, anteriores concluídas, seguintes por vir | idem | "Dia 50: fundação e construção concluídas, consolidação em foco com 6 de 22 (JM-R2)"; "Dia 21 e Dia 22 trocam o foco da fundação para a construção (JM-R2)" (cobre também o Dia 45) |
| JM-R3 Dia 66 ainda em andamento, Dia 67 conclui | `PROGRAM_DAYS` | "Dia 66 mantém a consolidação em foco sem concluir; Dia 67 conclui a jornada (JM-R3)" |
| JM-R4 antes do Dia 1 sem foco | nenhuma | "Dia 0 e Dia −3 não têm região em foco (JM-R4)" |
| determinismo | | "a mesma entrada dá a mesma jornada" |

Os dois sinais de pronto da spec estão nos testes: Dia 30 dá construção com 9 de 23 e Dia 50 dá fundação e construção
concluídas com a consolidação em foco.

## Schema

Nenhuma migration. O banco de quem já usa o app não muda; o card só lê o programa mais recente e o total de XP.

## Códigos de erro novos

Nenhum. Erro de leitura na tela da jornada usa o `BootError` com `toErrorCode`, como o Insight. As chaves
`journeyMap.*` existem nos dois idiomas; o teste de paridade passou (ver "Validação").

## Desvios em relação ao plano

- O plano deixava a chave `journeyMap.status.current` ("Você está aqui") como opcional. Ela entrou e aparece acima
  do nome da região atual na tela da jornada, junto do marcador e da borda laranja, porque a borda sozinha diz pouco. As duas chaves continuam nos dois idiomas.
- O selo "Concluída" lê `text.done` (campo novo do `useJourneyText`) em vez de passar um segmento falso a
  `text.status`. Mesma chave (`journeyMap.status.done`).
- Na tela da jornada, o nome da região usa `heading` (18 pt), e não `title`. O título da tela já é `title`; no card
  do Insight o nome segue em `title`, como o plano pedia.
- O selo "Concluída" usa os tokens `BACKDROP_BUTTON_FILL_OPACITY` e `BACKDROP_BUTTON_BORDER_OPACITY` do
  `IconButton backdrop`, como o plano sugeria, e o `CheckIcon` no tamanho padrão. Nenhum token novo para ele.
- No `assets/README.md`, o parágrafo da soma das imagens dizia "66 imagens, cerca de 3,17 MB", número que já estava
  desatualizado antes desta feature (as 16 sombras da `vice-shadows` não entraram na conta). Medido com `stat` em
  `assets/illustrations/{quests,onboarding,extras,vices,journey}`: 85 arquivos `.webp`, 4 540 480 B. O limite somado
  (32 × 100 + 5 × 250 + 29 × 100 + 16 × 100 + 3 × 250 KB) dá 9,70 MB. O texto agora diz isso.
- A JM-P1 já está no `docs/PENDING.md` porque a política do `/cycle` pede a pendência na mesma rodada.

## Decisões em aberto / bloqueios

Nenhum bloqueio. As perguntas JM-Q1 a JM-Q6 do plano continuam com a recomendação adotada. As alturas
(`JOURNEY_CARD_ART_HEIGHT`, `JOURNEY_REGION_ART_HEIGHT`), a opacidade `JOURNEY_LOCKED_DIM_OPACITY` e os pontos de
`JOURNEY_ART_FOCUS` são provisórios até existir artboard (JM-Q5).

## Artes

Comandos rodados na raiz do repo, com `/opt/homebrew/bin/cwebp` (libwebp 1.6.0):

```bash
mkdir -p assets/illustrations/journey
cwebp -quiet -q 75 -m 6 -resize 800 1200 docs/design/scenes/rpg/map_foundation.webp -o assets/illustrations/journey/map_foundation.webp
cwebp -quiet -q 75 -m 6 -resize 1200 800 docs/design/scenes/rpg/map_building.webp -o assets/illustrations/journey/map_building.webp
cwebp -quiet -q 75 -m 6 -resize 1200 800 docs/design/scenes/rpg/map_consolidation.webp -o assets/illustrations/journey/map_consolidation.webp
```

| Arquivo | Original | Recomprimido (`ls -l`) | Pixels (`sips`) |
|---------|----------|------------------------|-----------------|
| `map_foundation.webp` | 395 770 B | 181 022 B | 800 × 1200 |
| `map_building.webp` | 425 448 B | 199 246 B | 1200 × 800 |
| `map_consolidation.webp` | 359 524 B | 164 346 B | 1200 × 800 |

Os três ficam abaixo de 250 000 B; o teste "todo arquivo presente respeita o limite de bytes" de `scenes.test.ts`
cobre isso com a pasta `journey`. Os pontos de foco do plano foram conferidos olhando cópias PNG das artes reduzidas:
a trilha luminosa fica no centro da fundação e na metade direita das outras duas, dentro da faixa recortada. Isso é
leitura visual, não medida; o recorte na tela fica para o F9 do `/test`.

## Validação

- `pnpm gates` (Biome + `tsc --noEmit` + Vitest), saída 0: Biome "Checked 493 files… No fixes applied", `tsc` sem
  erro, 91 arquivos de teste e 2211 testes passando.
- `pnpm exec vitest run src/engine/__tests__/phases.test.ts -t "mapa da jornada"`: 7 passed (27 no arquivo).
- `pnpm exec vitest run src/features/illustrations -t "artes da jornada"`: 5 passed (58 nos 3 arquivos).
- `pnpm exec vitest run src/features/illustrations src/i18n`: 15 arquivos, 130 testes passando (inclui a paridade).
- Smoke, só para desbloquear: `pnpm web` na porta 8081 (estava livre; o processo subido foi encerrado no fim e a porta
  voltou a ficar livre, conferido com `lsof -ti tcp:8081`). O bundle web compilou (HTTP 200, 6,15 MB) e contém o
  código da jornada e os três `map_*.webp`. Com o `agent-browser`, `/journey` sem programa mostrou o botão de voltar,
  o título e o texto de vazio. Não é validação: os estados com programa não foram percorridos.

## A verificar no `/test`

Relógio deslocado pelo `hrpgClockOffsetMs` no `localStorage` com `reload`, como no `milestones-phases`.

- Card como primeiro do Insight no Dia 1, com a arte da fundação, o marcador e "Dia 1 · 1 de 21 dias da fundação".
  Repro: questionário até o fim no `pnpm web`, abrir o Insight.
- Dia 30: card com a construção e "Dia 30 · 9 de 23 dias da construção" / "Day 30 · 9 of 23 building days". Repro:
  relógio +29 dias.
- Tela no Dia 30: fundação com "Concluída", construção com borda laranja, marcador, "Você está aqui" e barra,
  consolidação escurecida com "Começa no Dia 45". Repro: tocar no card.
- Dia 50: fundação e construção concluídas, consolidação atual com 6 de 22. Repro: relógio +49 dias, `/journey`.
- Depois do Dia 66: card com a consolidação, o selo no canto e "Ciclo completo · 66 de 66 dias", sem marcador; tela
  com as três concluídas e o rótulo "Ciclo completo". Repro: relógio +70 dias.
- Ciclo 2: o card volta à fundação, "Dia 1 · 1 de 21". Repro: começar o próximo ciclo na tela de fim de ciclo.
- Antes do Dia 1: sem card no Insight; `/journey` direto mostra as três escurecidas e nenhum rótulo acima do título.
  Repro: programa com início no futuro, ou relógio para trás.
- Erro ao carregar: `BootError` com "Tentar de novo" na tela da jornada. Repro: difícil de provocar no web; se não der,
  fica como leitura de código (`useJourney` copia o esqueleto do `useInsight`).
- Toque duplo no card empilha uma tela só; voltar retorna ao Insight; `/journey` aberto pela URL volta ao Insight por
  `replace`.
- Recorte das três artes a 390 × 844 e 375 × 667: a trilha aparece em cada faixa e o texto sobre a arte se lê
  (ajustar `JOURNEY_ART_FOCUS` se não aparecer).
- pt-BR e en sem texto cortado; o progresso em en pode quebrar em duas linhas.
- Leitor de tela: o card é um link com rótulo e dica; cada região é lida como um bloco só.

## Pendências manuais novas

- JM-P1, já em `docs/PENDING.md`: conferir no Expo Go do iPhone o peso e o recorte das artes, a rolagem do Insight e
  o VoiceOver no card.
