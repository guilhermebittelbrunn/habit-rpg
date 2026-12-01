# AGENTS.md — convenções detalhadas

Fonte de verdade das convenções do habit-rpg. O [`CLAUDE.md`](CLAUDE.md) tem o resumo; o
[`docs/review-checklist.md`](docs/review-checklist.md) tem o destilado que a revisão cobra. Se os três
divergirem, este arquivo manda e os outros dois são corrigidos.

## Princípios

- **Uma pessoa, um aparelho.** Não há usuário, conta, servidor nem sincronização. Não crie abstração de
  multiusuário.
- **Determinismo.** A mesma resposta ao questionário e o mesmo histórico geram sempre o mesmo plano.
- **Offline primeiro.** Nada depende de rede. A única fonte externa é o Apple Health, lido pelo provider.
- **Código em inglês, produto em português e inglês.** Identificadores, commits e branches em inglês;
  textos de UI nos dois idiomas via i18n; documentação em português.

## Camadas e dependências

```
app/  →  src/features/*  →  src/engine   (puro)
                         →  src/data     (SQLite)
                         →  src/health   (HealthProvider)
                         →  src/ui, src/i18n, src/state
```

- `src/engine` não importa nada de fora de `src/engine` (exceto bibliotecas puras, como `date-fns`).
- `src/data` importa tipos de `src/engine`, nunca o contrário.
- `app/` não importa `src/data` nem `src/health` diretamente: passa por hooks de `src/features`.
- Dependência circular entre features é bloqueante na revisão.

## Motor (`src/engine`)

Organização:

```
src/engine/
  types.ts              # Answers, Profile, Pillar, Attribute, Quest, Plan, WeekPlan, Completion…
  constants.ts          # números do motor, nomeados (RAMP_STEP_MINUTES = 15, QUEST_XP = 25…)
  questionnaire/        # definição das perguntas, condições de exibição, sinais gerados
  profile/              # pilares (7), foco, tipo de reset, atributos do Dia 1
  catalog/              # catálogo de quests (dados) + filtros por restrição/equipamento
  planner/              # montagem da semana 1: base, sono, foco, áreas, vícios, corte, âncoras
  progression/          # rampa semanal, revisão por taxa de conclusão, graduação, resgate
  xp/                   # XP, níveis, streaks, projeção do Dia 66
  insight/              # agregações do Insight e do Perfil: taxas por semana e pilar, calendário por quest,
                        # atributos, hábitos formados
  reminders/            # agenda de lembretes: dias, horários das âncoras, resgate, limite de 64
  backup/               # lembrete de backup na Hoje
  __tests__/            # Vitest, um arquivo por módulo + fixtures/
```

Regras:

- **Funções puras.** Entrada → saída. Sem I/O, sem `Date.now()`, sem `Math.random()`. O instante atual
  chega como `now: Date` (ou ISO) por parâmetro.
- **Datas por dia local.** O programa trabalha com dias de calendário (`YYYY-MM-DD`) no fuso do aparelho.
  Converta na borda (feature/hook), não dentro do motor.
- **Constantes nomeadas** em `constants.ts`, cada uma com a origem no plano da feature (seção do
  `PRODUCT-SPEC.md` ou regra numerada do `KNOWLEDGE-BASE.md`). Nada de número solto no meio da lógica.
- **Catálogo é dado.** Quests ficam num array tipado (`catalog/quests.ts`), com `id`, `pillar`,
  `attributes` (exatamente 2), `goal` (união por `kind`: `amount` com `unit`/`start`/`target`,
  `steps_from_baseline`, `wake_time`, `bedtime`, `yes_no`), `frequency`, `scheduleRule?`, `anchorDefault`,
  `minimalVersion` (`null` quando a versão mínima não cabe na unidade da meta), `substitute?`, `health?`,
  `filters`. Os textos de nome, descrição e versão mínima ficam no i18n, chaveados pelo `id`.
- **Tipos explícitos** nas fronteiras públicas (`export function buildPlan(input: PlannerInput): Plan`).
- **Erros**: entrada inválida lança `EngineError` com `code` (`INVALID_ANSWERS`, `EMPTY_CATALOG`…). A tela
  traduz o `code` via i18n; nunca mostra `message` cru.

## Dados (`src/data`)

```
src/data/
  db.ts                 # runMigrations e getSchemaVersion (sem import de expo-sqlite, roda no Vitest)
  openDatabase.ts       # abre o banco pelo openAdapter, liga foreign_keys e roda as migrations
  openAdapter.ts        # expo-sqlite (native e web); openAdapter.web.ts só se o web precisar de outro motor
  adapter.ts            # interface DbAdapter (run/all/get/transaction) — permite teste em memória
  migrations/           # 0001_init.ts, 0002_… — numeradas, imutáveis depois de commitadas
  repositories/         # ProfileRepository, PlanRepository, CompletionRepository, …
  mappers/              # linha do banco ↔ tipo do motor
  backup/               # formato do export: tabelas, validação, subida de versão, resumo
  __tests__/            # Vitest com adapter em memória
```

- **Repositório + mapper.** Repositório fala SQL e devolve tipos do motor via mapper. Datas gravadas como
  texto ISO; booleanos como `0/1`, convertidos no mapper.
- **Migration nova para toda mudança de schema.** Nunca edite migration já commitada. Migration que
  transforma dado existente diz no plano como reverter ou exige backup antes (vira pendência em
  `docs/PENDING.md`).
- **Transação** para escrita que toca mais de uma tabela (ex.: concluir quest + somar XP).
- **Backup**: o formato do export JSON é versionado (`schemaVersion` = `PRAGMA user_version`) e espelha as
  tabelas descritas em `BACKUP_TABLES` (`src/data/backup/schema.ts`). O import valida o arquivo inteiro antes de
  gravar e recusa o que não reconhece (`BACKUP_NOT_JSON`, `BACKUP_INVALID`, `BACKUP_FROM_NEWER_APP`). Toda
  migration nova vem junto com a atualização de `BACKUP_TABLES` e um passo em `BACKUP_UPGRADES` (versão n → n+1);
  os testes de deriva do schema e de passos de subida falham se faltar um deles. Para conferir o idioma do
  arquivo, `src/data/backup/validate.ts` lê `src/i18n/languages.ts` (só constantes, sem i18next); é o único
  import de `src/i18n` dentro de `src/data`.

## Saúde (`src/health`)

- `HealthProvider` é uma interface: `getBaseline(days, until)` (a data final vem por parâmetro; o provider não lê relógio), `getDailySummary(date)`, `getSleep(range)`,
  `writeMindfulSession(session)`, `subscribe(onChange)`, e o campo `source`, que diz de onde vêm os dados
  (`simulated` no mock, `appleHealth` no HealthKit). Os Ajustes mostram "Nenhuma por enquanto" para qualquer
  fonte que não seja `appleHealth`.
- `MockHealthProvider` (padrão até a F9) começa **sem dados** (cenário `noData`). Os outros cenários
  (`typical`, `noSleep` e `shortSleep`, com números determinísticos, e `denied`, sem dados e com a escrita
  recusada) se ligam por `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`, só em desenvolvimento e teste
  (`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical pnpm web --clear`).
- O motor só usa leitura com fonte `appleHealth` (`src/engine/health.ts`): perfil, plano, metas, sugestões,
  trocas e o limite de sono da revisão ignoram dado simulado. O baseline gravado no perfil leva a fonte junto,
  e linha antiga sem fonte é lida como `simulated`.
- `HealthKitProvider` (F9) é a única que importa `@kingstinct/react-native-healthkit`.
- Permissão negada ou dado ausente **nunca** quebra o fluxo: a quest fica manual e a tela explica.

## Lembretes (`src/features/reminders`)

- `NotificationScheduler` (`scheduler/types.ts`) é a porta para as notificações locais. Só
  `scheduler/ExpoNotificationScheduler.ts` importa `expo-notifications`; o web usa o
  `MemoryNotificationScheduler`, com a permissão simulada por `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO`
  (`ask`, `granted`, `refuse`, `denied`, `scheduleError`).
- O que agendar vem do motor (`reminderSchedule` em `src/engine/reminders`); a feature só converte para o
  instante do aparelho e monta os textos no idioma atual.
- Toda gravação que muda o plano, as conclusões, os pulos, os horários das âncoras ou o idioma chama
  `requestReminderSync()` depois de gravar, sem esperar. A sincronização roda em fila e nunca lança: um erro
  ao agendar não bloqueia a gravação que o disparou.

## Backup (`src/features/backup`)

- `BackupFiles` (`files/types.ts`) é a porta para os arquivos do aparelho. Só `files/ExpoBackupFiles.ts`
  importa `expo-file-system`, `expo-sharing` e `expo-document-picker`; o web usa o `MemoryBackupFiles`, com a
  falha simulada por `EXPO_PUBLIC_MOCK_BACKUP_SCENARIO` (`ok`, `shareError`, `pickError`).
- Importar e apagar tudo chamam `afterDataReplaced()` depois de gravar: zera as sessões em memória, reaplica o
  idioma gravado e pede `requestReminderSync()`. A tela volta para a rota de entrada. Restaurar a partir do
  onboarding (botão da primeira pergunta) mantém o idioma escolhido no seletor; pelos Ajustes, vale o do arquivo.
- Uma operação de backup por vez (`backupLock.ts`): exportar no meio de uma importação leria um banco pela
  metade.

## Telas (`app/`) e features (`src/features`)

- Rotas finas: a tela compõe componentes e chama hooks da feature. Regra de negócio fica no motor.
- Um hook por caso de uso (`useTodayQuests`, `useCompleteQuest`, `useWeeklyReview`). O hook chama
  repositório e motor; a tela só renderiza.
- Estado de servidor não existe; estado persistente vem do repositório. Zustand só para estado de sessão
  (fila de celebrações, revisão, onboarding). O idioma atual é o do i18next (`i18n.language`); não há cópia
  dele em store.
- Estados de tela obrigatórios: carregando, vazio, erro (com `code` traduzido) e conteúdo.
- Acessibilidade: todo `Pressable` tem `accessibilityRole` e `accessibilityLabel` traduzido; área de toque
  ≥ 44 pt.
- Referência visual: toda tela tem um artboard no [`docs/SCREENS.md`](docs/SCREENS.md), com o desenho em
  `docs/design/prototype/`. Como ler e traduzir para React Native: [`docs/design/README.md`](docs/design/README.md).
  Tela nova ou mudança de fluxo atualiza o `SCREENS.md` no mesmo commit.

## Design system (`src/ui`)

- `tokens.ts`: cores (fundo `#0C0A08`, poço `#080706`, card `#1A1613`, elevado `#241E19`, laranja `#FC6A00`,
  creme `#EEE4D1`, dourado `#D9A43F`, verde `#629F3D`; texto secundário `#A39A8C`, texto apagado `#6E665B` só
  decorativo, borda `#2B241E`, borda forte `#3D342C`, perigo `#E5615B`), tipografia (Unbounded só no `display` e no
  `title`, Inter no resto, inclusive no `label`; JetBrains Mono só em número, no `numeric`), espaçamento em passos de
  4, margem lateral `SCREEN_GUTTER` (20), curvas `EASE_OUT`/`EASE_IN_OUT`/`EASE_SHEET` e durações de movimento.
- Direção visual "Diário de campanha" (`specs/ui-campaign-journal.md` e o contrato em
  `docs/features/ui-campaign-journal/analyze/plan.md`): um elemento vence por tela, a arte é o palco, bloco sem
  borda e sem card dentro de card.
- Movimento e toque: `motion.ts` (`easeOut`, `easeInOut`, `easeSheet`, `enterFrom`, `staggerDelay`,
  `useReducedMotion`), `haptics.ts` (`selection`, `light`, `medium`, `success`, `error`; nada no web),
  `PressableScale` (todo pressionável afunda para 0,97 e volta; com reduzir movimento, só escurece) e `Reveal`
  (entrada escalonada, só em tela rara). Troca de aba e a Hoje não têm entrada animada.
- Componentes base: `AppText`, `Screen` (com `footer` fixo para a ação principal; `eyebrow` para o rótulo acima do
  título; `contentKey` remonta só o conteúdo e zera a rolagem, mantendo fundo e rodapé; `centerContent` centra o
  conteúdo curto), `Card`, `QuestCard` (cena
  de fundo, selo de streak, botão de concluir de 48 pt e o "+XP" que sobe ao concluir), `Chip`, `Button`,
  `ChoiceList` (escolha única ou múltipla), `ScaleSelector` (nota de 1 a 10), `ProgressBar` (preenchimento
  dourado com `tone="gold"`; sem `accessibilityLabel`, some do leitor de tela), `SegmentBar`, `RadarChart` (radar de N eixos, com camadas de contorno e tracejada),
  `StatTile` (valor dourado com `tone="gold"`, laranja com `tone="accent"` para o que pede ação, ícone antes do
  valor com `icon`), `SectionLabel`, `IconButton` (ícone com área de toque de 44 pt; com `backdrop`, fundo escuro e
  borda fraca para ficar sobre uma cena), `CalendarGrid` (grade de dias, por semana ou por mês: um estado
  por célula, número do dia opcional, célula vazia e coluna de rótulo opcional), `SceneImage`, `SceneCardVeil`,
  `SceneHero` e `SceneBackdrop` (`Scene.tsx`: cena recortada por ponto de foco, véu do card, cena do topo da tela
  com véu e fundo da tela), `SceneStrip` (faixa de cena no topo de um card, com o texto por cima à esquerda;
  superfície lisa sem imagem), `SceneBanner` (faixa de cena de altura fixa, recortada pelo ponto de foco, com o véu
  do card, conteúdo embaixo, selo no canto de cima e `tone="dim"` para escurecer o que ainda não chegou),
  `HeroScreen` (tela com cena de 300 pt atrás da barra de status, conteúdo subindo 40 pt sobre ela e rodapé fixo), `IllustratedScreen` (`Screen` com fundo ilustrado), os ícones dos 7 pilares
  (`icons/PillarIcons.tsx`) e os do card de quest (`icons/QuestIcons.tsx`).
- Componentes da Hoje, reaproveitáveis: `Sheet` (folha que sobe de baixo sobre um `Modal`, com véu e alça; fecha
  no toque no véu, ao puxar a alça para baixo, no Esc do navegador e no gesto de escape do VoiceOver), `ConfirmDialog` (caixa centrada sobre
  o mesmo véu, com título, parágrafos, confirmar e cancelar; fecha sem confirmar no véu, no Esc e no escape do
  VoiceOver; serve para ação que apaga ou substitui dado), `OptionRow` (opção de escolha única,
  anunciada como rádio; `tone="danger"` deixa o rótulo vermelho, para a opção que tira algo do plano), `HoldButton`
  (botão que só confirma depois de segurado por `holdMs`, com uma barra que enche; soltar antes cancela, a ação
  `activate` do leitor de tela confirma direto e, com "reduzir movimento", a barra não anima), `Pill`
  (selo do cabeçalho, opcionalmente botão, com `trailing` para um ícone depois do rótulo, como o `ChevronDownIcon`
  de quem abre uma escolha), `Notice` (aviso em bloco sem borda, com o rótulo na cor do tom, faixa de cena
  opcional no topo com `scene` e ação em link ou botão), `ChainCard` (quests da mesma âncora num card só),
  `QuestControls.tsx` (`QuestCheck` com o pop ao concluir, `QuestPressArea`, a área de texto do card: toque abre a
  quest, toque longo abre o Pular, e `QuestAmountBar` e `QuestAmountControls`, a barra e os botões "−" e "+250 ml"
  da quest feita em passos, que entram no `QuestCard` e no `ChainCard` pela prop `amount` no lugar do check), `XpRise` ("+XP" que sobe e some), `SceneThumb` e `SceneFade` (`Scene.tsx`:
  miniatura da cena e camadas da cena apagada; `SceneThumb` aceita `aspectRatio` para arte quadrada, como as sombras
  dos vícios) e os ícones de `icons/TodayIcons.tsx` (troféu, estrela, barras de
  energia).
- Celebrações (dia completo, nível, hábito formado; os marcos usam o mesmo padrão): `CelebrationScreen` (tela
  cheia com a arte atrás, um herói que encolhe para caber no espaço livre de cima, texto embaixo e um único botão,
  com `afterAction` para uma ação em texto ou uma nota logo abaixo dele e `overlay` para controles no canto superior
  direito, que rolam com o conteúdo, e `heroMinHeight` para reservar mais espaço ao herói; no mesmo arquivo, `CelebrationPortrait`, o rosto redondo com anel e halo dourados, e `CelebrationMedal`, a
  medalha com o troféu), `CelebrationBackdrop` (`Scene.tsx`: cena de tela inteira com véu de baixo para cima),
  `ChapterCover` (capa de capítulo na largura do pai, na própria proporção, sem véu nem texto por cima, recortada
  pelo foco só quando passa da altura máxima), `CelebrationGlow` (brilho e raios dourados girando), `CroppedImage` (recorte quadrado de uma imagem quadrada, como
  o rosto na folha do personagem), `PopIn` (entrada em escala, com giro opcional), `LevelBar` e `LevelBadge` (barra
  dourada de nível com dois rótulos e o número do nível em anel ou disco) e `Button variant="gold"`. As telas são
  mostradas pela fila `src/state/celebrations.ts` e pelo `CelebrationHost`, montado em `app/_layout.tsx`.
- Telas de apresentação (boas-vindas e pedido de lembretes): `IconTile` (quadrado com ícone acima do título) e
  `BellIcon` (`icons/OnboardingIcons.tsx`). As boas-vindas montam a própria tela sobre o `CelebrationBackdrop`
  com a arte `welcome`.
- Retratos do personagem: `ClassPortrait` (`src/features/illustrations`, retrato redondo do tipo de reset, recortado
  em cabeça e ombros; sem a arte, não desenha nada) no resultado do questionário e no selo da classe do Perfil.
- Animação: Reanimated 4 (`useSharedValue`, `useAnimatedStyle`, `withTiming`, `withSpring`, `.get()`/`.set()`;
  volta ao JS com `scheduleOnRN` de `react-native-worklets`). `motion.ts` traz `useReducedMotion()` (com "reduzir
  movimento" ligado, sai deslocamento, escala e overshoot e fica só a opacidade) e as curvas `easeOut`, `easeInOut` e
  `easeSheet`. Listas agrupadas (Ajustes, histórico por quest) usam `ListGroup`, `ListRow` e `ListBlock`. Números lado a lado de uma celebração ou resumo ficam no `StatLedger` (um bloco, divisores finos).
- Gráficos e medidores do Insight e do Perfil: `MeterRow` (linha com rótulo que quebra, barra curta, número e,
  opcionais, ícone antes e seta de link depois; lida inteira pelo leitor de tela) e `ConsistencyBars` (uma barra
  por dia crescendo de baixo, o dia aberto tracejado, lida como uma imagem só).
- Funções puras de apoio, com teste em `src/ui/__tests__`: `coverFrame` e `coverHeight` (`sceneFrame.ts`, recorte da
  cena pelo ponto de foco e altura de uma capa limitada pelo espaço), `withOpacity` (`color.ts`, token com canal alfa, no lugar de `rgba` escrito à mão) e `barHeight`
  (`meter.ts`, altura da barra de um dia, com o traço mínimo para 0%).
- Ilustrações: arquivos em `assets/illustrations/` (guia em `assets/README.md`), ligados em
  `src/features/illustrations/scenes.ts` por `import` estático, com o ponto de foco de cada cena em
  `QUEST_SCENE_FOCUS`; sem imagem, o card fica liso e a tela fica sem fundo. As sombras dos vícios ficam à parte, em
  `src/features/illustrations/viceArt.ts` (`VICE_ART`), e as regiões do mapa da jornada em
  `src/features/illustrations/journeyArt.ts` (`JOURNEY_ART`), e as capas dos capítulos em
  `src/features/illustrations/chapterArt.ts` (`CHAPTER_ART`).
- Abertura: `AppMark` (o ícone do app desenhado no app, com a chama de `icons/flamePath.ts` e as medidas
  `APP_MARK_*` do `tokens.ts`), mostrado pelo `AppOpening` (`src/features/app`) enquanto o app abre; as outras
  telas carregam com o `BootLoading`. O ícone e o favicon saem de `assets/icon.svg` (guia em `assets/README.md`).
- Componente novo reaproveitável vai para `src/ui/components` e é reexportado em `src/ui/index.ts`.
- Tema escuro único. Nenhum hex fora de `tokens.ts`.

## i18n (`src/i18n`)

- `pt-BR.ts` e `en.ts` com a mesma árvore de chaves; `pt-BR` é o idioma padrão.
- Chaves por área: `common.*`, `onboarding.*`, `today.*`, `quests.<id>.name`, `errors.<CODE>`…
- O teste `src/i18n/__tests__/parity.test.ts` falha se faltar chave em algum idioma — roda no
  `pnpm test`.
- Troca de idioma por bandeira nos Ajustes e no topo de todas as telas do onboarding (`LanguageToggle`, em
  `src/features/onboarding`, pelo slot `accessory` do `Screen` ou pelo `overlay` do `HeroScreen`); as duas
  gravam pelo `useLanguagePreference`.
- Variável do dicionário com nome descritivo (`todayStrings`), nunca `t`/`d` soltos fora do hook do
  i18next.

## Módulos nativos permitidos (até a F9, Expo Go)

`expo-router`, `expo-sqlite`, `expo-notifications` (locais), `expo-localization`, `expo-file-system`,
`expo-sharing`, `expo-document-picker`, `expo-font`, `expo-haptics`, `react-native-svg`,
`react-native-reanimated` (com o par `react-native-worklets`), `react-native-gesture-handler`,
`react-native-safe-area-context`. Qualquer outro exige a spec pedir e o plano justificar. O `Animated` do
React Native não é usado: movimento é sempre Reanimated. A F9 acrescenta `@kingstinct/react-native-healthkit` e `react-native-nitro-modules`.

Vêm junto por serem peers obrigatórios do `expo-router` (todos no Expo Go): `react-native-screens`,
`expo-linking`, `expo-constants`, `expo-status-bar`. Só web: `react-native-web`, `react-dom`,
`@expo/metro-runtime`.

## Testes

- Vitest, ambiente node. Arquivos em `src/<camada>/__tests__/<assunto>.test.ts`.
- **Motor**: o nível mais importante. Cada regra numerada tem pelo menos um teste com o nome da regra em
  si (`it("adia a rampa quando a conclusão da semana fica abaixo de 50%")`).
- **Dados**: repositórios contra o `DbAdapter` em memória; migrations aplicadas em sequência.
- **i18n**: paridade.
- Telas não têm teste unitário na v1: são validadas pelo `/test` com `agent-browser` no `pnpm web` e, no
  iPhone, por roteiro manual (ou Maestro, quando houver fluxo `e2e/*.yaml`).
- Fixtures de referência: `src/engine/__tests__/fixtures/life-reset-run-1.ts` e `…-run-2.ts`, com as
  respostas e os planos observados nas duas gravações do app de referência.

## Comentários e commits

Ver [`.claude/rules/code-comments.md`](.claude/rules/code-comments.md) e
[`.claude/rules/git-commits.md`](.claude/rules/git-commits.md).
