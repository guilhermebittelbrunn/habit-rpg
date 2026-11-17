# Plano: Mapa da jornada dos 66 dias (`journey-map`)

Spec de origem: [`specs/journey-map.md`](../../../../specs/journey-map.md) (approved, F5, esforço P). Base de código:
o working tree da branch `guilhermebittelbrunn/cycle-command-v3`, com `health-no-simulated-data`,
`exercise-baseline`, `weekly-availability`, `exercise-modality-treadmill` (fatia 1) e `vice-shadows` já
empilhadas e sem commit. Snapshot anterior: `after-vice-shadows`.

Plano escrito numa rodada autônoma do `/cycle`. As decisões tomadas sem perguntar estão na seção 1.4, com a
alternativa descartada; o que depende do usuário está em "Perguntas em aberto".

---

# Etapa 1: Análise

## 1. Contexto

### 1.1 Resumo

O Insight ganha, no topo, um card "Jornada" com a arte da região da fase atual, o retrato do personagem por cima
como marcador e o progresso dentro da fase ("Dia 30 · 9 de 23 dias da construção"). O toque no card abre uma tela
nova, `journey`, com as três regiões em sequência: a atual destacada, as passadas com selo de concluída e as
futuras escurecidas.

### 1.2 Objetivos

- Motor: uma função pura, `journeyView(dayNumber)`, que devolve as três regiões com status e dias dentro de cada
  uma e diz qual região o card mostra. As contas já existem em `phaseTimeline` (`src/engine/progression/phases.ts:58`);
  a função nova só escolhe a região em foco e marca a jornada concluída depois do Dia 66.
- Assets: as três artes `docs/design/scenes/rpg/map_*.webp` entram em `assets/illustrations/journey/`,
  recomprimidas com `cwebp` para menos de 250 000 B cada, num registro próprio com ponto de foco e proporção.
- UI: um componente reaproveitável, `SceneBanner` (faixa de cena com altura fixa, recorte por foco, véu e camada
  escura opcional).
- App: card `JourneyCard` no topo do Insight; tela `app/journey.tsx` com as três regiões (`JourneyRegion`).
- i18n: árvore `journeyMap.*` em pt-BR e en.

### 1.3 Fora de escopo

- Marcador que anda pela trilha desenhada na arte (spec, "Fora do corte").
- Mapa do ciclo 2 com regiões novas (spec, "Fora do corte").
- Refazer o mapa em trechos verticais contínuos (spec, "Perguntas em aberto", decidido em 2026-11-16).
- Artboard no protótipo. A spec registra que o protótipo ainda não tem o card nem a tela; o plano segue os padrões
  "card" e "hero com cena" do `docs/SCREENS.md` (seção "Telas e variações propostas em 2026-11-16").
- Nomes temáticos para as regiões. A região leva o nome da fase (`milestones.phaseName.*`), JM-Q2.
- Animação de entrada do marcador ou de troca de região.
- Linha ligando as regiões na tela da jornada.

### 1.4 Decisões adotadas sem perguntar

| ID | Decisão | Alternativa descartada | Por quê |
|----|---------|------------------------|---------|
| JM-D1 | O card da jornada é o **primeiro** do Insight, acima do card do compromisso e do radar | Entre o compromisso e o radar | A spec decide: "O card fica no topo do Insight, acima do radar". O `SCREENS.md` dizia que o compromisso era o primeiro card; a linha do Insight muda junto |
| JM-D2 | A conta do progresso vem de `phaseTimeline` (já testada em MP-R7); a função nova `journeyView` só escolhe a região em foco | Calcular `dayNumber - firstDay + 1` no hook | Regra de ouro 1: conta no motor. `phaseTimeline(30)` dá construção com `daysIn` 9 e `days` 23; `phaseTimeline(50)` dá fundação e construção `done` e consolidação `current` com 6 de 22. Os dois sinais de pronto da spec batem com as fronteiras reais (`FOUNDATION_LAST_DAY` 21, `BUILDING_LAST_DAY` 44, `PROGRAM_DAYS` 66, `src/engine/constants.ts:160,331-332`) |
| JM-D3 | Antes do Dia 1 (programa marcado para começar depois, `NotStartedNotice`) o card não aparece | Card da fundação com "começa em N dias" | Padrão do repo: `dayLabel` devolve `undefined` antes do Dia 1 (`src/features/milestones/useMilestoneText.ts:56`). Menor raio: nenhuma chave nova para esse estado. A rota aberta direto mostra as três regiões como futuras |
| JM-D4 | Depois do Dia 66 o card mostra a consolidação com o selo de concluída e "Ciclo completo · 66 de 66 dias"; a tela mostra as três concluídas | Esconder o card depois do Dia 66 | Padrão do repo: o rótulo do Insight vira "Ciclo completo" (`insight.dayLabelAfter`) e `currentSegment` cai na última fase quando nenhuma é a atual (`useMilestoneText.ts:43-45`) |
| JM-D5 | Ciclo 2 em diante: o mapa recomeça da fundação no Dia 1 do programa novo, sem número de ciclo | Mostrar "Ciclo 2" ou o mapa do ciclo anterior | PRODUCT-SPEC § Fases dos 66 dias: "Ciclo seguinte: zeram o Dia N, a fase e o contrato". O Insight já lê o programa mais recente (`loadProgramState`, `ProgramRepository.getLatest`); não existe número de ciclo no banco (`ProgramInfo`, `src/engine/types.ts:415`) |
| JM-D6 | Marcador fixo no canto inferior esquerdo da arte da região atual, ao lado do nome da fase | Marcador no ponto de foco da trilha | O marcador na trilha está fora do corte; posição fixa evita sugerir um lugar exato do mapa |
| JM-D7 | Retrato do marcador: `characterAvatar(tier)` com `CroppedImage` redondo e anel laranja, como o Perfil (`src/features/profile/ProfileHeader.tsx:23-28`). O `tier` sai de `levelTier(levelForXp(total))` com `XpRepository.total()` | Ler o nível do Perfil por outro hook | Mesmo cálculo do Perfil (`useProfileOverview.ts:53` usa `programSummary(...).level.level`, que é `levelProgress(totalXp).level` = `levelForXp(totalXp)`, `src/engine/xp/summary.ts:31`, `level.ts:22-23`) |
| JM-D8 | Artes recomprimidas com `cwebp -q 75 -m 6 -resize` para 800 × 1200 (fundação) e 1200 × 800 (construção e consolidação). Pesos medidos nesta análise: 181 022 B, 199 246 B e 164 346 B | Cópia sem recompressão (como `vice-shadows` VS-D9) | As originais têm 395 770 B, 425 448 B e 359 524 B, acima do limite de 250 000 B da spec. Só baixar a qualidade não basta: `-q 70` sem redimensionar ainda dá 331 548 B, 361 150 B e 303 798 B. Redimensionar mantém a proporção (1024/1536 = 800/1200; 1536/1024 = 1200/800) e segue a receita do `assets/README.md` ("Converter e ligar no app", passo 2) |
| JM-D9 | Pasta própria `assets/illustrations/journey/`, arquivos com o nome de origem (`map_foundation.webp` etc.), registro `JOURNEY_ART` em `src/features/illustrations/journeyArt.ts` com `MAX_JOURNEY_ART_BYTES = 250_000` | Entrar em `extras/` (limite de 100 000 B) | Mesmo padrão de `viceArt.ts` (pasta e registro próprios, limite próprio). O limite de 250 000 B é o da spec e igual a `MAX_ONBOARDING_SCENE_BYTES` (`scenes.ts`) |
| JM-D10 | Cada região é recortada por ponto de foco numa faixa de altura fixa (`SceneBanner`), com a proporção do arquivo passada a `SceneImage` (`aspectRatio`) | Mostrar cada arte inteira na proporção original | A spec manda: "Cada região vira um card próprio, recortado por um ponto de foco, como as cenas de quest". A fundação vertical inteira teria mais de 500 pt de altura numa tela de 390 pt |
| JM-D11 | Rota de topo `app/journey.tsx`, com `headerShown: false` e cabeçalho próprio (botão voltar + rótulo + título), como `quest/[questId]/history` | Header nativo como `settings` | O header nativo no web precisa do botão de voltar customizado (`app/_layout.tsx:55-72`); o cabeçalho próprio já resolve isso com `leaveTo` (`src/features/quest/leave.ts`) |
| JM-D12 | Uma função `loadJourney` compartilhada entre o Insight e a tela da jornada; o Insight passa a ler o total de XP | Hook do Insight chamando o hook da jornada | Um hook por caso de uso (AGENTS § Telas). O carregamento comum fica numa função, não num hook dentro de outro |
| JM-D13 | Região futura: camada escura de opacidade `JOURNEY_LOCKED_DIM_OPACITY` (0,6) e o texto "Começa no Dia N"; região passada: cores normais e selo "Concluída" com check verde | Aplicar `SceneFade` (cinza) nas passadas | A spec pede "passadas com selo de concluída e as futuras escurecidas". Cinza nas passadas leria como "pulada" no padrão do card de quest |

### 1.5 Corte mínimo

O corte da spec inteiro: card no Insight com arte, marcador, nome e progresso; tela com as três regiões; as três
artes com até 250 KB. É o que dá para usar no iPhone no dia seguinte sem mudar banco nem regra.

### 1.6 Camadas impactadas

| Camada | Impacto |
|--------|---------|
| `engine` | `journeyView` e o tipo `JourneyView` em `progression/phases.ts`, export no `progression/index.ts`, testes em `phases.test.ts` |
| `data` | N/A. Sem tabela, coluna ou migration; lê `ProgramRepository.getLatest()` e `XpRepository.total()`, que já existem |
| `health` | N/A |
| `ui` | `SceneBanner.tsx` novo, quatro tokens, export no `src/ui/index.ts` |
| `app` | `src/features/illustrations/journeyArt.ts`, `src/features/journey/*`, `useInsight` com a jornada, `app/(tabs)/insight.tsx`, `app/journey.tsx`, `app/_layout.tsx`, testes do registro de ilustrações |
| `i18n` | `journeyMap.*` em pt-BR e en |
| `assets` | `assets/illustrations/journey/map_{foundation,building,consolidation}.webp` |
| docs | `docs/SCREENS.md`, `AGENTS.md` (§ Design system), `assets/README.md` |

### 1.7 Expo Go

Roda no Expo Go. Nenhuma dependência nova: `Image`, `Pressable` e `react-native-svg` (já na lista do `AGENTS.md`).
A recompressão usa `cwebp` do sistema (`/opt/homebrew/bin/cwebp`, libwebp 1.6.0), fora do projeto.

### 1.8 Dependências entre features

- `milestones` / `milestones-phases` (done): `programPhases`, `phaseTimeline`, `PhaseSegment`, rótulo do Insight e
  `milestones.phaseName.*`.
- `insight-profile` / `insight-profile-polish` (done): tela do Insight e `useInsight`.
- `art-character-identity` (done): `characterAvatar`, `CroppedImage`, arte `avatar`.
- `vice-shadows` (empilhada, test done): `SceneThumb` com `aspectRatio` e o padrão de registro próprio (`viceArt.ts`).
  Nada desta feature mexe nos arquivos da sombra, mas `scenes.test.ts`, `sceneImports.test.ts`, `src/ui/index.ts`,
  `src/ui/tokens.ts`, `AGENTS.md` e os dois dicionários são compartilhados com ela.

### 1.9 Fontes

- Spec `specs/journey-map.md` (corte, sinais de pronto, decisões de 2026-11-16).
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias (fronteiras 1 a 21, 22 a 44, 45 a
  66; "A fase atual aparece no Insight, ao lado de 'Dia N de 66'"; "Ciclo seguinte: zeram o Dia N, a fase e o
  contrato").
- `docs/KNOWLEDGE-BASE.md`: nenhuma das regras 1 a 14 trata de visualização de fase; a feature não cria nem muda
  regra do motor.
- `docs/SCREENS.md`: linha do `Insight` (§ 4), "Padrões de tela" (card; hero com cena) e a linha `journey-map` em
  "Telas e variações propostas em 2026-11-16".
- `docs/design/prototype/`: não há artboard da jornada (`grep -rli "journey\|jornada"` vazio). O `Insight.dc.html`
  continua valendo para o resto da tela.
- Artes lidas: `map_foundation` (1024 × 1536, trilha luminosa em S no centro, de cima a baixo), `map_building`
  (1536 × 1024, trilha à direita, do meio para cima), `map_consolidation` (1536 × 1024, trilha à direita subindo até o
  observatório). Medidas com `sips`; leitura visual a partir de cópias PNG em `/tmp`.

Referências não lidas: nenhuma.

## 2. Dados (SQLite)

N/A para tabela, coluna e migration.

### 2.3 Dados existentes

| Campo exibido | Origem real |
|---------------|-------------|
| Dia do programa | `programDayNumber(program.startDate, today)` (`src/engine/progression/weeks.ts:14`), com `program` de `ProgramRepository.getLatest()` |
| Fase e dias dentro dela | `phaseTimeline(dayNumber)` (`phases.ts:58-64`) |
| Retrato do marcador | `characterAvatar(levelTier(levelForXp(XpRepository.total())))` |
| Arte da região | `JOURNEY_ART` (novo) |

Programa em andamento: nada muda no banco; streak, XP e Dia N preservados. Export: formato igual.

## 3. Contrato: tipos do motor

Tipo novo em `src/engine/progression/phases.ts` (perto de `PhaseSegment`, que já mora ali):

```ts
export interface JourneyView {
  /** The three regions in order, with status and days reached. */
  regions: readonly PhaseSegment[];
  /** Region the Insight card shows: the current one; the last once the 66 days are over; null before Day 1. */
  focus: PhaseSegment | null;
  /** Every region is done: the 66 days are over. */
  finished: boolean;
}

export function journeyView(dayNumber: number): JourneyView;
```

Nenhum `EngineError` novo. Nada existente quebra: `phaseTimeline` e `PhaseSegment` não mudam.

## 4. Motor

### 4.1 Regras

| ID | Regra | Origem | Constante | Teste (`src/engine/__tests__/phases.test.ts`) |
|----|-------|--------|-----------|-------|
| JM-R1 | Progresso dentro da região: fundação Dias 1 a 21 (21 dias), construção 22 a 44 (23), consolidação 45 a 66 (22); dias dentro = dia − primeiro dia da fase + 1 | PRODUCT-SPEC § Fases dos 66 dias | `FOUNDATION_LAST_DAY` 21, `BUILDING_LAST_DAY` 44, `PROGRAM_DAYS` 66 (existentes) | "Dia 30 está no dia 9 de 23 da construção (JM-R1)"; "Dia 1 está no dia 1 de 21 da fundação (JM-R1)" |
| JM-R2 | A região em foco é a fase atual; as anteriores ficam concluídas e as seguintes, por vir | PRODUCT-SPEC § Fases dos 66 dias ("A fase atual aparece no Insight") | idem | "Dia 50: fundação e construção concluídas, consolidação em foco com 6 de 22 (JM-R2)"; "Dia 21 e Dia 22 trocam o foco da fundação para a construção (JM-R2)" |
| JM-R3 | Depois do Dia 66, a região em foco é a consolidação e a jornada está concluída; no Dia 66 ainda não | Padrão do repo: `insight.dayLabelAfter` e `currentSegment` (`useMilestoneText.ts:43-45,57`) | `PROGRAM_DAYS` | "Dia 66 mantém a consolidação em foco sem concluir; Dia 67 conclui a jornada (JM-R3)" |
| JM-R4 | Antes do Dia 1, nenhuma região em foco, as três por vir | Padrão do repo: `dayLabel` indefinido antes do Dia 1 (`useMilestoneText.ts:56`) | nenhuma | "Dia 0 e Dia −3 não têm região em foco (JM-R4)" |

Nenhuma regra sem origem. A JM-R5 do ciclo seguinte (o mapa recomeça) não é do motor: sai do programa mais recente
(JM-D5) e vai para a passada do `/test`.

### 4.2 Pureza e determinismo

`journeyView` recebe só `dayNumber` e chama `phaseTimeline`. Sem `Date.now()`, sem I/O. Teste de determinismo: a
mesma entrada dá o mesmo objeto (`toEqual`).

### 4.3 Catálogo

N/A.

### 4.4 Erros

N/A. Erro de leitura do banco segue o `BootError` com `toErrorCode`, como no Insight.

### 4.5 Casos de referência

As fixtures `life-reset-run-1/2` não mudam: a feature não toca em plano, rampa, XP nem atributos.

## 5. Telas

### 5.1 Rotas

- `app/(tabs)/insight.tsx`: `JourneyCard` como primeiro filho do `Screen`, só quando `data.journey.view.focus` não
  é `null`. O toque usa o `open()` que já existe (guarda de `REPEAT_PRESS_GUARD_MS`) com `router.push("/journey")`.
- `app/journey.tsx` (novo), registrado no `Stack` de `app/_layout.tsx` com `headerShown: false` e
  `title: t("journeyMap.title")` (título da aba do navegador). Voltar: `leaveTo("/insight")`.

### 5.2 Dados na tela

- `loadJourney(db, today)` em `src/features/journey/loadJourney.ts`: lê `ProgramRepository.getLatest()` e
  `XpRepository.total()` em paralelo, devolve `null` sem programa.
- `journeyData(startDate, today, totalXp)`: monta `{ day: ProgramDay, view: JourneyView, tier: LevelTier }` com
  `programDayNumber`, `programPhase`, `journeyView`, `levelForXp` e `levelTier`. Fica separada para o `useInsight`,
  que já tem o programa carregado e só precisa somar `XpRepository.total()` ao `Promise.all`.
- `useJourney(today)` em `src/features/journey/useJourney.ts`: mesmo padrão do `useInsight` (estados `loading`,
  `error`, `no_program`, `ready`; recarrega no foco e na troca de dia; só a última leitura vale).
- `useInsight`: `InsightData` ganha `journey: JourneyData`.
- Só leitura. Sem escrita, sem atualização otimista.

### 5.3 Componentes e estados

**Card no Insight (`JourneyCard`)**, padrão "card" com cena:

| Bloco | Componente |
|-------|------------|
| Rótulo "JORNADA" | `SectionLabel` (existe) |
| Arte da região em foco, véu da esquerda e de baixo | `SceneBanner` (novo) com `SceneImage` + `SceneCardVeil` (existem) |
| Marcador sobre a arte, embaixo à esquerda | `JourneyMarker` (novo, feature) = `CroppedImage` redondo dentro de um anel `colors.accent` |
| Nome da região sobre a arte | `AppText variant="title"` |
| "Dia 30 · 9 de 23 dias da construção" | `AppText variant="label" tone="accent"` |
| Barra do progresso dentro da fase | `ProgressBar` (existe), sem `accessibilityLabel` porque o card inteiro é lido de uma vez |
| "Ver a jornada" com seta | `AppText` + `ChevronRightIcon` (existe) |

O card inteiro é um `Pressable` com `role="link"`, `accessibilityLabel` (fase, dia dentro, dia do programa) e
`accessibilityHint`. Área de toque é o card todo, acima de 44 pt.

Estados do card:

| Estado | Como aparece |
|--------|--------------|
| Dia 1 a 66 | Região atual, marcador, progresso e barra |
| Dia 66 | Consolidação, "Dia 66 · 22 de 22 dias da consolidação", barra cheia |
| Depois do Dia 66 | Consolidação com o selo "Concluída" no lugar do marcador, "Ciclo completo · 66 de 66 dias", barra cheia no tom padrão do `ProgressBar` (JM-Q4) |
| Antes do Dia 1 | Card não aparece (JM-D3) |
| Arte que falha ao carregar | Superfície lisa sob o mesmo texto (comportamento do `SceneImage`/`SceneStrip`) |
| Insight `loading`/`error`/`no_program` | Sem mudança: o card só existe no `ready` |

**Tela da jornada (`app/journey.tsx`)**, padrão "card" em lista (o "hero com cena" do `SCREENS.md` vale para a
região atual, que é a mais alta):

| Bloco | Componente |
|-------|------------|
| Voltar | `IconButton` + `ChevronLeftIcon` (existem) |
| Rótulo "Dia 30 de 66 · Construção" / "Ciclo completo" | `milestoneText.dayLabel(day)` (existe) |
| Título "Jornada" | `AppText variant="title" accessibilityRole="header"` |
| Três regiões em sequência | `JourneyRegion` (novo, feature) × 3, na ordem de `view.regions` |

`JourneyRegion` por status:

| Status | Arte | Sobre a arte | Abaixo da arte |
|--------|------|--------------|----------------|
| `current` | `SceneBanner` com altura `JOURNEY_REGION_ART_HEIGHT`, borda `colors.accent` no card | marcador + nome | progresso por extenso + `ProgressBar` |
| `done` | `SceneBanner` normal | selo "Concluída" com `CheckIcon` verde (`colors.success`) + nome | "Dias 1 a 21" |
| `next` | `SceneBanner tone="dim"` | nome | "Começa no Dia 22" |

Cada região é um bloco único para o leitor de tela (`accessible`, `accessibilityLabel` com fase, dias e status).

Estados da tela:

| Estado | Como aparece |
|--------|--------------|
| `loading` | `BootLoading` |
| `error` | `BootError` com `errorCode` traduzido e "Tentar de novo" |
| `no_program` | Cabeçalho + texto `journeyMap.empty` |
| Dia 1 | Fundação atual (1 de 21), construção e consolidação escurecidas |
| Dia 30 | Fundação concluída, construção atual (9 de 23), consolidação escurecida |
| Dia 50 | Fundação e construção concluídas, consolidação atual (6 de 22) |
| Depois do Dia 66 | As três concluídas; rótulo "Ciclo completo" |
| Antes do Dia 1 (só por URL) | As três escurecidas; sem rótulo |
| Ciclo 2+ | Igual ao Dia N do programa novo (JM-D5) |

Telas pequenas: as três regiões cabem na rolagem do `Screen scroll`; a altura da arte é fixa, então o iPhone SE
(375 × 667) só rola mais. Texto do progresso com até 2 linhas em en.

### 5.4 i18n e acessibilidade

Todas as strings em `journeyMap.*` (seção 10.8). Os nomes das regiões reaproveitam `milestones.phaseName.*`.
`accessibilityLabel` e `accessibilityHint` traduzidos. Marcador, arte e selo são decorativos dentro de um bloco
que já tem rótulo.

## 6. Saúde, notificações e privacidade

N/A. Nada lê o Apple Health nem agenda notificação.

## 7. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/phases.test.ts`, `describe("mapa da jornada (JM-R1 a JM-R4)")` | Os testes da seção 4.1 e o determinismo |
| Registro | `src/features/illustrations/__tests__/scenes.test.ts` | Pasta `journey` no `FOLDERS` (nome, ligação, existência, limite de 250 000 B); registro com as três fases; foco entre 0 e 1; `journeyRegionArt(phase)` devolve arte, foco e proporção |
| Registro | `src/features/illustrations/__tests__/sceneImports.test.ts` | `{ label: "journey", registry: JOURNEY_ART }` em `REGISTRIES` (import trocado) |
| i18n | `src/i18n/__tests__/parity.test.ts` (existe) | Paridade das chaves novas |

Dados: N/A (sem repositório novo). Telas: passada do `/test` (seção 8).

## 8. O que o `/test` vai percorrer

Como produzir cada estado: programa criado pelo questionário no `pnpm web` e relógio deslocado pelo init script
`hrpgClockOffsetMs` no `localStorage` com `reload`, como no `milestones-phases` (`test/report.md`, "Programa criado
pelo questionário... O relógio foi deslocado"). Programa futuro: a escolha de início no onboarding, se existir no
fluxo; senão, deslocar o relógio para trás.

| Fluxo | Ação | Esperado |
|-------|------|----------|
| F1 Card no Dia 1 | Abrir Insight | Card é o primeiro, acima do compromisso e do radar; arte da fundação; marcador; "Dia 1 · 1 de 21 dias da fundação" |
| F2 Card no Dia 30 | Relógio +29 dias, abrir Insight | Arte da construção; "Dia 30 · 9 de 23 dias da construção" / "Day 30 · 9 of 23 building days" |
| F3 Tela no Dia 30 | Tocar no card | Fundação com "Concluída", construção destacada com marcador e barra, consolidação escurecida com "Começa no Dia 45" |
| F4 Tela no Dia 50 | Relógio +49 dias, abrir a jornada | Fundação e construção concluídas, consolidação destacada, 6 de 22 |
| F5 Depois do Dia 66 | Relógio +70 dias | Card com a consolidação, selo e "Ciclo completo · 66 de 66 dias"; tela com as três concluídas e rótulo "Ciclo completo" |
| F6 Ciclo 2 | Começar o próximo ciclo no fim do ciclo, abrir Insight | Card volta à fundação, "Dia 1 · 1 de 21" |
| F7 Antes do Dia 1 | Programa que começa depois (ou relógio para trás) | Sem card no Insight; `/journey` direto mostra as três escurecidas |
| F8 Voltar e toque repetido | Tocar duas vezes rápido no card; voltar pelo botão; abrir `/journey` direto na URL e voltar | Uma tela só empilhada; voltar retorna ao Insight; URL direta volta ao Insight por `replace` |
| F9 Recorte das artes | Olhar as três regiões a 390 e 375 | A trilha luminosa aparece em cada recorte; ajustar o foco provisório se não aparecer |

Combinações: 390 × 844 e 375 × 667, pt-BR e en.

🔒 Só no iPhone: peso e nitidez das artes no Expo Go (rolagem do Insight sem engasgo); VoiceOver lendo o card como
link com a dica.

## 9. Critérios de aceite (rascunho para o `/test`)

- Card "Jornada" no topo do Insight com a arte da região atual, o marcador e "Dia N · X de Y dias da <fase>"; os
  números vêm de `journeyView` (JM-R1, JM-R2).
- Dia 30: construção, 9 de 23. Dia 50: fundação e construção concluídas, consolidação destacada (sinais de pronto da
  spec).
- Toque no card abre a tela com as três regiões: atual destacada, passadas com selo, futuras escurecidas.
- Dia 66 ainda é consolidação 22 de 22; depois do Dia 66, jornada concluída (JM-R3).
- Antes do Dia 1 o card some (JM-R4, JM-D3).
- Ciclo 2 recomeça na fundação (JM-D5).
- Cada arte em `assets/illustrations/journey/` com até 250 000 B (teste de registro).
- pt-BR e en, 390 e 375, sem texto cortado; toque repetido não empilha duas telas.

---

# Etapa 2: Blueprint

## 10.1 Constantes

Nenhuma constante nova no motor. As fronteiras são as existentes (`FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY`,
`PROGRAM_DAYS`).

## 10.2 Motor

`src/engine/progression/phases.ts`, depois de `phaseTimeline`:

```ts
export interface JourneyView {
  regions: readonly PhaseSegment[];
  focus: PhaseSegment | null;
  finished: boolean;
}

/** The three regions of the 66 days and the one the Insight card shows. */
export function journeyView(dayNumber: number): JourneyView {
  const regions = phaseTimeline(dayNumber);
  if (dayNumber < 1) return { regions, focus: null, finished: false };
  const current = regions.find((region) => region.status === "current");
  if (current) return { regions, focus: current, finished: false };
  return { regions, focus: regions.at(-1) ?? null, finished: true };
}
```

`src/engine/progression/index.ts`: acrescentar `type JourneyView` e `journeyView` ao bloco `from "./phases"`.

Testes em `src/engine/__tests__/phases.test.ts`:

```ts
describe("mapa da jornada (JM-R1 a JM-R4)", () => {
  const focusOf = (day: number) => {
    const { focus } = journeyView(day);
    return focus && [focus.phase, focus.daysIn, focus.days];
  };

  it("Dia 1 está no dia 1 de 21 da fundação (JM-R1)", () => {
    expect(focusOf(1)).toEqual(["foundation", 1, 21]);
  });
  it("Dia 30 está no dia 9 de 23 da construção (JM-R1)", () => {
    expect(focusOf(30)).toEqual(["building", 9, 23]);
  });
  it("Dia 50: fundação e construção concluídas, consolidação em foco com 6 de 22 (JM-R2)", () => {
    const view = journeyView(50);
    expect(view.regions.map((region) => region.status)).toEqual(["done", "done", "current"]);
    expect(focusOf(50)).toEqual(["consolidation", 6, 22]);
    expect(view.finished).toBe(false);
  });
  it("Dia 21 e Dia 22 trocam o foco da fundação para a construção (JM-R2)", () => { /* 21 → foundation 21/21; 22 → building 1/23 */ });
  it("Dia 66 mantém a consolidação em foco sem concluir; Dia 67 conclui a jornada (JM-R3)", () => { /* 66 → consolidation 22/22, finished false; 67 → consolidation, finished true, todas done */ });
  it("Dia 0 e Dia −3 não têm região em foco (JM-R4)", () => { /* focus null, finished false, todas next */ });
  it("a mesma entrada dá a mesma jornada", () => { /* toEqual entre duas chamadas */ });
});
```

## 10.3 Dados

N/A.

## 10.4 Saúde

N/A.

## 10.5 UI (`src/ui`)

`src/ui/tokens.ts`, bloco novo perto de `SCENE_STRIP_HEIGHT`:

```ts
/** Height of the region art on the Insight journey card. */
export const JOURNEY_CARD_ART_HEIGHT = 168;
/** Height of each region's art on the journey screen. */
export const JOURNEY_REGION_ART_HEIGHT = 184;
/** Side of the character portrait that marks where you are on the journey. */
export const JOURNEY_MARKER_SIZE = 44;
/** Dark layer over a region still ahead. */
export const JOURNEY_LOCKED_DIM_OPACITY = 0.6;
/** Width / height of a portrait art file, like the foundation map. */
export const PORTRAIT_ART_ASPECT_RATIO = 2 / 3;
```

As alturas e a opacidade são provisórias (sem artboard); o `/test` confere a leitura do texto sobre a arte.

`src/ui/components/SceneBanner.tsx` (novo, reexportado em `src/ui/index.ts`):

```tsx
export interface SceneBannerProps {
  /** Without an image, or when it fails to load, the banner is plain surface. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
  height: number;
  /** "dim" darkens the scene, for what is still ahead. */
  tone?: "normal" | "dim";
  /** Drawn over the scene, at the bottom. */
  children?: ReactNode;
  /** Drawn over the scene, at the top right. */
  badge?: ReactNode;
}

/** Scene band of fixed height cropped around the focus point, with the card veil and content over it. */
export function SceneBanner(props: SceneBannerProps): JSX.Element;
```

Implementação: `View` com `height`, `overflow: hidden`, `colors.surface`, `isolation: "isolate"`; dentro,
`SceneImage` (com `onFailed` em estado local, como `SceneStrip`), `SceneCardVeil`, camada
`{ backgroundColor: colors.background, opacity: JOURNEY_LOCKED_DIM_OPACITY }` quando `tone === "dim"`, `badge` em
posição absoluta no topo à direita e `children` num `View` absoluto embaixo com `padding` `space[3]`.

## 10.6 Assets

Comandos (do diretório do repo; a ferramenta é a do sistema, `cwebp` 1.6.0, que lê WebP de entrada):

```bash
mkdir -p assets/illustrations/journey
cwebp -q 75 -m 6 -resize 800 1200 docs/design/scenes/rpg/map_foundation.webp -o assets/illustrations/journey/map_foundation.webp
cwebp -q 75 -m 6 -resize 1200 800 docs/design/scenes/rpg/map_building.webp -o assets/illustrations/journey/map_building.webp
cwebp -q 75 -m 6 -resize 1200 800 docs/design/scenes/rpg/map_consolidation.webp -o assets/illustrations/journey/map_consolidation.webp
ls -l assets/illustrations/journey   # esperado: 181 022, 199 246 e 164 346 B
sips -g pixelWidth -g pixelHeight assets/illustrations/journey/*.webp
```

Medidos nesta análise em `/tmp/jm-probe` com os mesmos comandos. Se algum passar de 250 000 B, repetir com
`-q 65` (receita do `assets/README.md`, passo 3). Plano B sem `cwebp`: `sips` não grava WebP; o caminho seria
`brew install webp` (fora do projeto), e a feature não depende de nenhum pacote npm.

`src/features/illustrations/journeyArt.ts` (novo):

```ts
import type { ActivePhase } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import { PORTRAIT_ART_ASPECT_RATIO, QUEST_SCENE_ASPECT_RATIO } from "@/ui/tokens";
import buildingMap from "../../../assets/illustrations/journey/map_building.webp";
import consolidationMap from "../../../assets/illustrations/journey/map_consolidation.webp";
import foundationMap from "../../../assets/illustrations/journey/map_foundation.webp";
import { pickScene, type SceneArt, type SceneSource } from "./scenes";

export type JourneyArt = `map_${ActivePhase}`;

export const MAX_JOURNEY_ART_BYTES = 250_000;

// Metro only bundles images imported statically, so every region needs its own import.
export const JOURNEY_ART: Record<JourneyArt, SceneSource> = {
  map_foundation: foundationMap,
  map_building: buildingMap,
  map_consolidation: consolidationMap,
};

/** Where each region keeps its glowing trail in view when a banner crops it. */
export const JOURNEY_ART_FOCUS: Record<ActivePhase, SceneFocus> = {
  foundation: { x: 0.5, y: 0.55 },
  building: { x: 0.6, y: 0.45 },
  consolidation: { x: 0.65, y: 0.45 },
};

/** The foundation map is portrait; the other two are landscape. */
export const JOURNEY_ART_ASPECT_RATIO: Record<ActivePhase, number> = {
  foundation: PORTRAIT_ART_ASPECT_RATIO,
  building: QUEST_SCENE_ASPECT_RATIO,
  consolidation: QUEST_SCENE_ASPECT_RATIO,
};

export interface RegionArt extends SceneArt {
  aspectRatio: number;
}

export function journeyRegionArt(
  phase: ActivePhase,
  art: Partial<Record<JourneyArt, SceneSource>> = JOURNEY_ART,
): RegionArt {
  return {
    source: pickScene(art, `map_${phase}`),
    focus: JOURNEY_ART_FOCUS[phase],
    aspectRatio: JOURNEY_ART_ASPECT_RATIO[phase],
  };
}
```

Os pontos de foco são provisórios, lidos das artes (trilha no centro da fundação e à direita nas outras duas); o
`/test` confere no F9.

Testes do registro:

```ts
// scenes.test.ts
const JOURNEY_DIR = fileURLToPath(new URL("../../../../assets/illustrations/journey", import.meta.url));
// FOLDERS += { dir: JOURNEY_DIR, label: "journey", registry: JOURNEY_ART, maxBytes: MAX_JOURNEY_ART_BYTES }
describe("artes da jornada", () => {
  it("o registro tem uma arte para cada uma das três fases", /* keys = map_foundation, map_building, map_consolidation, todas ligadas */);
  it("todo ponto de foco da jornada fica entre 0 e 1", ...);
  it("a fundação é vertical e as outras duas horizontais", /* JOURNEY_ART_ASPECT_RATIO */);
  it("sem a arte, a região fica sem imagem e mantém foco e proporção", /* journeyRegionArt("building", {}) */);
});

// sceneImports.test.ts
// REGISTRIES += { label: "journey", registry: JOURNEY_ART }
```

## 10.7 App e features

Árvore:

```
app/
  _layout.tsx                         (+ Stack.Screen "journey")
  journey.tsx                         (novo)
  (tabs)/insight.tsx                  (+ JourneyCard no topo)
src/features/
  illustrations/journeyArt.ts         (novo, 10.6)
  insight/useInsight.ts               (+ journey)
  journey/
    loadJourney.ts                    (novo)
    useJourney.ts                     (novo)
    useJourneyText.ts                 (novo)
    JourneyMarker.tsx                 (novo)
    JourneyCard.tsx                   (novo)
    JourneyRegion.tsx                 (novo)
```

`src/features/journey/loadJourney.ts`:

```ts
export interface JourneyData {
  day: ProgramDay;
  view: JourneyView;
  /** The character's look for the current level, used as the marker. */
  tier: LevelTier;
}

export function journeyData(startDate: LocalDate, today: LocalDate, totalXp: number): JourneyData {
  const dayNumber = programDayNumber(startDate, today);
  return {
    day: { dayNumber, phase: programPhase(dayNumber) },
    view: journeyView(dayNumber),
    tier: levelTier(levelForXp(totalXp)),
  };
}

/** The latest program's journey; null before the onboarding is confirmed. */
export async function loadJourney(db: DbAdapter, today: LocalDate): Promise<JourneyData | null> {
  const [program, totalXp] = await Promise.all([new ProgramRepository(db).getLatest(), new XpRepository(db).total()]);
  return program ? journeyData(program.startDate, today, totalXp) : null;
}
```

`src/features/journey/useJourney.ts`: cópia do esqueleto do `useInsight` (`latestRequest`, `useFocusEffect`, `retry`)
com `loadJourney(await openDatabase(), today)`. Estados `loading | error | no_program | ready`.

`src/features/insight/useInsight.ts` (pseudo-diff):

```diff
-  const [loaded, stored] = await Promise.all([loadProgramState(db), new ProfileRepository(db).getLatest()]);
+  const [loaded, stored, totalXp] = await Promise.all([
+    loadProgramState(db),
+    new ProfileRepository(db).getLatest(),
+    new XpRepository(db).total(),
+  ]);
 ...
   return {
     day: { dayNumber, phase: programPhase(dayNumber) },
+    journey: journeyData(loaded.program.startDate, today, totalXp),
```

e `InsightData` ganha `journey: JourneyData` com o comentário "Region of today on the 66-day journey."

`src/features/journey/useJourneyText.ts`:

```ts
export interface JourneyText {
  title: string;
  label: string;
  open: string;
  empty: string;
  regionName(phase: ActivePhase): string;            // milestones.phaseName.*
  progress(dayNumber: number, region: PhaseSegment): string; // journeyMap.progress.<phase>
  finished: string;                                   // journeyMap.finished, days = PROGRAM_DAYS
  days(region: PhaseSegment): string;                 // journeyMap.days
  status(region: PhaseSegment): string;               // journeyMap.status.done | current | next (day = firstDay)
  cardA11y(data: JourneyData): string;                // journeyMap.cardA11y | cardFinishedA11y
  cardHint: string;
  regionA11y(region: PhaseSegment): string;           // journeyMap.regionA11y.<status>
}
```

`src/features/journey/JourneyMarker.tsx`:

```tsx
/** The character's portrait in an orange ring, marking where you are on the journey. */
export function JourneyMarker({ tier }: { tier: LevelTier }) {
  const avatar = characterAvatar(tier);
  return (
    <View style={styles.ring}>
      <CroppedImage source={avatar.source} crop={avatar.crop} size={JOURNEY_MARKER_SIZE} round />
    </View>
  );
}
// ring: lado = JOURNEY_MARKER_SIZE + 2 * PROFILE_AVATAR_RING, borderColor colors.accent, como o ProfileHeader
```

`src/features/journey/JourneyCard.tsx`:

```tsx
export interface JourneyCardProps {
  journey: JourneyData; // view.focus !== null garantido pelo chamador
  onOpen(): void;
}

export function JourneyCard({ journey, onOpen }: JourneyCardProps) {
  const text = useJourneyText();
  const region = journey.view.focus;
  if (!region) return null;
  const art = journeyRegionArt(region.phase);
  const done = journey.view.finished;
  return (
    <Pressable role="link" accessibilityLabel={text.cardA11y(journey)} accessibilityHint={text.cardHint}
      onPress={onOpen} style={({ pressed }) => pressed && styles.pressed}>
      <Card>
        <SectionLabel>{text.label}</SectionLabel>
        <SceneBanner source={art.source} focus={art.focus} aspectRatio={art.aspectRatio}
          height={JOURNEY_CARD_ART_HEIGHT} badge={done ? <DoneSeal /> : undefined}>
          <View style={styles.row}>
            {done ? null : <JourneyMarker tier={journey.tier} />}
            <AppText variant="title">{text.regionName(region.phase)}</AppText>
          </View>
        </SceneBanner>
        <AppText variant="label" tone="accent">
          {done ? text.finished : text.progress(journey.day.dayNumber, region)}
        </AppText>
        <ProgressBar value={region.daysIn / region.days} />
        <View style={styles.open}><AppText tone="muted">{text.open}</AppText><ChevronRightIcon color={colors.textMuted} /></View>
      </Card>
    </Pressable>
  );
}
```

`DoneSeal` fica em `JourneyRegion.tsx` e é exportado para o card: pílula com `CheckIcon` em `colors.success` e o
texto `journeyMap.status.done`, fundo `withOpacity(colors.background, …)` para ler sobre a arte (usar o padrão de
`IconButton backdrop` se já houver token para esse fundo).

`src/features/journey/JourneyRegion.tsx`:

```tsx
export interface JourneyRegionProps {
  region: PhaseSegment;
  dayNumber: number;
  tier: LevelTier;
}

/** One region of the journey: the current one marked, past ones sealed, the ones ahead darkened. */
export function JourneyRegion({ region, dayNumber, tier }: JourneyRegionProps) {
  // Card com borderColor colors.accent quando current;
  // SceneBanner height JOURNEY_REGION_ART_HEIGHT, tone "dim" quando next, badge DoneSeal quando done;
  // sobre a arte: JourneyMarker (só current) + nome da região;
  // abaixo: current → text.progress + ProgressBar; done → text.days; next → text.status (Começa no Dia N).
  // View accessible com accessibilityLabel text.regionA11y(region).
}
```

`app/journey.tsx`:

```tsx
export default function JourneyScreen() {
  const today = useCurrentDate();
  const data = useJourney(today);
  const text = useJourneyText();
  const milestoneText = useMilestoneText();
  const { t } = useTranslation();
  const leave = () => leaveTo("/insight");

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  const header = (eyebrow?: string) => (
    <View style={styles.header}>
      <IconButton accessibilityLabel={t("common.back")} onPress={leave}><ChevronLeftIcon color={colors.text} /></IconButton>
      <View style={styles.titles}>
        {eyebrow ? <AppText variant="label" tone="accent" style={styles.upper}>{eyebrow}</AppText> : null}
        <AppText variant="title" accessibilityRole="header">{text.title}</AppText>
      </View>
    </View>
  );
  if (data.status === "no_program") return <Screen>{header()}<AppText tone="muted">{text.empty}</AppText></Screen>;
  return (
    <Screen scroll>
      {header(milestoneText.dayLabel(data.day))}
      {data.view.regions.map((region) => (
        <JourneyRegion key={region.phase} region={region} dayNumber={data.day.dayNumber} tier={data.tier} />
      ))}
    </Screen>
  );
}
```

`app/_layout.tsx`:

```diff
         <Stack.Screen name="quest" options={{ headerShown: false, title: t("quest.screenTitle") }} />
+        <Stack.Screen name="journey" options={{ headerShown: false, title: t("journeyMap.title") }} />
```

`app/(tabs)/insight.tsx`:

```diff
     <Screen scroll title={t("insight.title")} eyebrow={milestoneText.dayLabel(data.day)}>
+      {data.journey.view.focus ? <JourneyCard journey={data.journey} onOpen={() => open("/journey")} /> : null}
       {data.commitment ? <CommitmentCard commitment={data.commitment} /> : null}
```

## 10.8 i18n

`src/i18n/pt-BR.ts`, namespace novo `journeyMap` (depois de `journeySummary`):

```ts
journeyMap: {
  title: "Jornada",
  label: "Jornada",
  open: "Ver a jornada",
  empty: "A jornada aparece aqui quando o programa começar.",
  progress: {
    foundation: "Dia {{day}} · {{dayIn}} de {{days}} dias da fundação",
    building: "Dia {{day}} · {{dayIn}} de {{days}} dias da construção",
    consolidation: "Dia {{day}} · {{dayIn}} de {{days}} dias da consolidação",
  },
  finished: "Ciclo completo · {{days}} de {{days}} dias",
  days: "Dias {{first}} a {{last}}",
  status: {
    done: "Concluída",
    current: "Você está aqui",
    next: "Começa no Dia {{day}}",
  },
  cardA11y: "Jornada: {{phase}}, dia {{dayIn}} de {{days}}. Dia {{day}} de {{total}}",
  cardFinishedA11y: "Jornada: ciclo completo, as três regiões concluídas",
  cardHint: "Abre as três regiões da jornada",
  regionA11y: {
    done: "{{phase}}, dias {{first}} a {{last}}: concluída",
    current: "{{phase}}, dias {{first}} a {{last}}: você está no dia {{dayIn}} de {{days}}",
    next: "{{phase}}, dias {{first}} a {{last}}: começa no Dia {{first}}",
  },
},
```

`src/i18n/en.ts`, mesma árvore:

```ts
journeyMap: {
  title: "Journey",
  label: "Journey",
  open: "See the journey",
  empty: "Your journey shows up here once the program starts.",
  progress: {
    foundation: "Day {{day}} · {{dayIn}} of {{days}} foundation days",
    building: "Day {{day}} · {{dayIn}} of {{days}} building days",
    consolidation: "Day {{day}} · {{dayIn}} of {{days}} consolidation days",
  },
  finished: "Cycle complete · {{days}} of {{days}} days",
  days: "Days {{first}} to {{last}}",
  status: {
    done: "Completed",
    current: "You are here",
    next: "Starts on Day {{day}}",
  },
  cardA11y: "Journey: {{phase}}, day {{dayIn}} of {{days}}. Day {{day}} of {{total}}",
  cardFinishedA11y: "Journey: cycle complete, all three regions done",
  cardHint: "Opens the three regions of the journey",
  regionA11y: {
    done: "{{phase}}, days {{first}} to {{last}}: completed",
    current: "{{phase}}, days {{first}} to {{last}}: you are on day {{dayIn}} of {{days}}",
    next: "{{phase}}, days {{first}} to {{last}}: starts on Day {{first}}",
  },
},
```

Sem `errors.<CODE>` novo. `status.current` fica disponível para o selo da região atual, se o `/test` achar que a
borda laranja sozinha não basta; se não for usado, o desenvolvedor remove dos dois idiomas.

## 10.9 Docs

- `docs/SCREENS.md`: linha do `Insight` (§ 4) passa a dizer que o primeiro card é a jornada (região atual,
  retrato, progresso dentro da fase) e que o compromisso vem logo abaixo; "Sai para" ganha `Journey`. Linha nova
  `Journey` (sem artboard), rota `journey`, spec `journey-map`, com os estados da seção 5.3 e "Sai para: Insight".
  A linha `journey-map` em "Telas e variações propostas" continua (o artboard ainda falta).
- `AGENTS.md` § Design system: `SceneBanner` na lista de componentes; § Ilustrações: as regiões da jornada em
  `src/features/illustrations/journeyArt.ts` (`JOURNEY_ART`).
- `assets/README.md`: seção "Mapa da jornada" com os três arquivos, a origem em `docs/design/scenes/rpg/`, os
  comandos `cwebp` da seção 10.6 e o limite de 250 000 B.

## 10.10 Ordem de implementação e plano de commits

1. `feat(engine): journey view over the three program phases`: `src/engine/progression/phases.ts`,
   `src/engine/progression/index.ts`, `src/engine/__tests__/phases.test.ts`.
2. `feat(ui): scene banner with fixed height and dim tone`: `src/ui/components/SceneBanner.tsx`,
   `src/ui/index.ts`, `src/ui/tokens.ts`.
3. `feat(assets): journey region maps`: `assets/illustrations/journey/*.webp`, `assets/README.md`.
4. `feat(app): journey art registry`: `src/features/illustrations/journeyArt.ts`,
   `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/illustrations/__tests__/sceneImports.test.ts`.
5. `feat(app): journey card on the insight and journey screen`: `src/features/journey/*`,
   `src/features/insight/useInsight.ts`, `app/(tabs)/insight.tsx`, `app/journey.tsx`, `app/_layout.tsx`.
6. `feat(i18n): journey map texts`: `src/i18n/pt-BR.ts`, `src/i18n/en.ts`.
7. `docs(claude): journey map components`: `AGENTS.md`.
8. `docs(docs): journey screen in the screen inventory`: `docs/SCREENS.md`.
9. `docs(features): journey-map`.

O commit 4 depende do 3 (o registro importa os arquivos) e o 5 depende do 6 para rodar, mas a ordem de camadas do
repo manda o `i18n` por último; os gates rodam no fim, com tudo no disco.

## 10.11 Pós-entrega (para o `docs/PENDING.md`)

- JM-P1: abrir no Expo Go do iPhone e conferir o Insight e a tela da jornada (peso das artes, rolagem sem engasgo,
  recorte da trilha em cada região, VoiceOver lendo o card como link com a dica). Não precisa de build novo, backup
  nem permissão.

Rollback: reverter os commits basta; não há dado gravado.

---

# Perguntas em aberto

| ID | Pergunta | Recomendação adotada |
|----|----------|----------------------|
| JM-Q1 | O card da jornada vai acima do card do compromisso (quando assinado) ou entre o compromisso e o radar? A spec diz "no topo, acima do radar"; o `SCREENS.md` dizia que o compromisso era o primeiro | Acima do compromisso, primeiro card do Insight (JM-D1) |
| JM-Q2 | As regiões ganham nomes próprios (ex.: um nome de lugar para cada mapa) ou usam o nome da fase? | Nome da fase, sem texto novo para inventar (seção 1.3) |
| JM-Q3 | Antes do Dia 1, o card some ou mostra a fundação com "começa em N dias"? | Some, como o rótulo do dia (JM-D3) |
| JM-Q4 | Depois do Dia 66, a barra cheia do card fica laranja (padrão do `ProgressBar`) ou verde, como as fases concluídas da `PhaseTimeline`? | Laranja, sem tom novo no `ProgressBar` |
| JM-Q5 | O artboard do card e da tela entra no protótipo (`docs/design/prototype/`)? | Seguir os padrões do `SCREENS.md` até o artboard existir; alturas e opacidade (`JOURNEY_*`) ficam provisórias |
| JM-Q6 | O marcador anda pela trilha num corte futuro (mapear pontos em cada arte)? | Fora do corte; fica para uma spec própria |
