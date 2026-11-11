# Revisão: insight-profile-polish

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o que a
`insight-profile-polish` mudou. Isso inclui o motor (R225 a R230 em `consistency.ts` e `profile.ts`, `lastClosedDay`
exportada, `lastShownDay` nova), `barHeight`, `MeterRow` e `ConsistencyBars` na ui, o Insight e o Perfil
recompostos, `characterAvatar` em `scenes.ts`, as chaves `insight.*` e `profile.*` e os trechos dela em `AGENTS.md`,
`docs/SCREENS.md`, `docs/PENDING.md` e `assets/README.md`. A `quest-card-scenes`, a `today-visual`, a `quest-detail`,
a `celebrations`, a `onboarding-polish` e a `review-polish` têm revisão própria em `docs/features/*/review/review.md`.
Delas, só entram aqui os trechos que esta feature editou: o `insight.tsx` e os hooks `useInsight*` da `quest-detail`,
o `scenes.ts` da `celebrations` e o `rates.ts`. Nenhum commit foi feito.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`origin/main` no mesmo commit) |
| Proposta | `feat/v1-screens-visual`, mantida. O working tree junta sete features em engine, data, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. |
| Ação nesta rodada | nenhuma. Não criei nem renomeei a branch; a troca fica para o usuário, antes do primeiro commit. |

## Achados

Severidades do `docs/review-checklist.md` § 8. Nada bloqueante. Rodei a `/code-review` sobre os arquivos da feature.
Os achados que a leitura confirmou estão abaixo; os que não se sustentaram aparecem como ✅ ou 🟢, com o motivo.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `app/(tabs)/insight.tsx:45`, `:51` (antes `:35` e `:41`) | Dois toques rápidos na linha laranja (ou numa linha do "Histórico por quest") chamam `router.push` duas vezes e empilham duas telas da quest. O handoff já apontava o risco no T6. O repo resolve isso com `REPEAT_PRESS_GUARD_MS` nas boas-vindas e na abertura da revisão. | Corrigido: as duas listas passam por um `open(href)` que ignora um segundo toque dentro de 400 ms. |
| 🟡 | `src/features/insight/WeekRatesCard.tsx:51` | Com `week` preenchido e nenhuma linha, o card mostrava "As taxas aparecem depois do primeiro dia do programa." sob o título "Por quest · semana N". O caso acontece no dia seguinte ao primeiro dia de uma semana em que nenhuma quest caiu: `spreadDays` com deslocamento, quest `weekdays_only` ou o acordar, que nunca cai no offset 0 (`planner/schedule.ts:9`). No Dia 15 o texto é falso. | Corrigido: com `week` presente, o card usa `insight.week.noneScheduled` ("Nenhuma quest estava agendada nos dias desta semana que já terminaram." / "No quest was scheduled on the days of this week that are over."). O texto do Dia 1 continua para `week === null`. |
| 🟢 | `src/features/profile/ProfileHeader.tsx:27` | O bloco do nível é `accessible` com `levelA11y`, e o `ProgressBar` do `LevelBar` dentro dele recebe o mesmo rótulo. No iOS o grupo engole o filho e o texto sai uma vez. No navegador, `aria-label` numa `div` sem papel costuma ser ignorado, e o leitor pode chegar ao `progressbar` com o mesmo texto. | Nenhuma no código. Entra no item 9 de "Verificar no `/test`". |
| 🟢 | `src/engine/insight/profile.ts:15` | "Feitas" conta toda linha de `completions` do programa até hoje, inclusive de quest que saiu do plano depois. A constância conta só o que estava agendado. Os dois números podem não bater. | Nenhuma: é a regra R230 do plano ("conclusões do programa", D395). A diferença é de definição, e a constância é uma taxa, não um total. |
| 🟢 | `src/engine/insight/consistency.ts:80` | Em empate, só a primeira linha na ordem do plano vira `lowest` e ganha o link. | Nenhuma: é a R229, provisória (Q135), com teste "empate fica com a primeira na ordem do plano". |
| 🟢 | `src/ui/components/MeterRow.tsx:59` | A barra do `MeterRow` repete o trilho e o preenchimento do `ProgressBar`. | Nenhuma: decisão D398 do plano. O `ProgressBar` tem papel de `progressbar` e altura de 8 pt; aqui a linha inteira é um elemento e a barra é só desenho. |
| 🟢 | `src/engine/insight/consistency.ts:21`, `rates.ts:28` | `Tally` e a montagem de `CompletionRate` aparecem nos dois arquivos; `questRate` recalcula `lastClosedDay` a cada volta do laço. | Nenhuma: refatoração fora do escopo; o `questRate` é da `quest-detail`. |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| ✅ | `src/engine/insight/consistency.ts`, `profile.ts` | Motor puro: `today` vem do `InsightInput`; nenhum `Date.now()`, `new Date()` ou `Math.random()`. Ordem explícita em toda lista (dias por data, quests pela ordem do programa, pilares por `PILLARS`). Entrada validada por `validateProgramState` e `validateLocalDate`. Divisão por zero impossível: as linhas sem agendamento saem antes de `withStandings`. | - |
| ✅ | R225 a R230 | Cada regra tem origem na §5 do plano (spec, artboard, R170, R173, R174, `PRODUCT-SPEC.md` § Progressão e § Recursos extras). Constante nova só `CONSISTENCY_DAYS = 14`, em `constants.ts`; `ADVANCE_MIN_RATE` e `PROGRAM_DAYS` já existiam. | - |
| ✅ | `src/engine/__tests__/insightScreens.test.ts` | Um bloco por regra, com o número no nome: R225 (8 casos), R226 (4), R227 (4), R228 (3), R229 (5), R230 (4), mais pureza e entrada inválida (2). Cobre Dia 1, Dia 8, Dia 14, Dia 70, 80% exato, 79%, empate e tudo acima de 80%. | - |
| ✅ | Q134 e Q135 | As duas provisórias são fáceis de achar: os blocos de R227 e R229 levam "provisória" no nome, e o plano traz o texto proposto para o `PRODUCT-SPEC.md` nas perguntas. A Q134 vive só em `weekBreakdown` (`lastClosedDay` + `programWeekOf`); a Q135 vive só em `withStandings`. | - |
| ✅ | `src/engine/insight/rates.ts` | `lastClosedDay` exportada sem mudar a assinatura; `lastShownDay` nova, usada por `dailyConsistency` e `profileProgress`. O desvio do handoff (ternário trocado por função para não cair no `useMathMinMax` com datas em texto) procede. | - |
| ✅ | `src/ui/meter.ts`, `src/ui/__tests__/meter.test.ts` | `barHeight` aplica o mínimo a toda coluna com algo agendado. O desvio do handoff faz sentido: com a regra do plano, uma fatia abaixo de 4/96 ficaria mais baixa que o traço de 0%. Teste dedicado a esse caso. | - |
| ✅ | `src/ui/components/MeterRow.tsx`, `ConsistencyBars.tsx` | Só tokens (nenhum hex), reexportados em `src/ui/index.ts`. A linha link tem `role="link"`, rótulo traduzido e `minHeight: MIN_TOUCH_SIZE`; as outras são um elemento só com rótulo. As barras são uma imagem com um rótulo. | - |
| ✅ | `src/features/illustrations/scenes.ts:178` | `AVATAR_FACE_CROP` bate com o artboard (`375/492`, `12/492`, `96/492`) numa folha quadrada de 1024 × 1024. `characterPortrait` continua devolvendo `CHARACTER_FACE_CROP`, agora pelo helper comum; os 5 testes novos e os antigos cobrem os dois. | - |
| ✅ | Telas e hooks | `insight.tsx` e `profile.tsx` só compõem. `useInsight` e `useProfileOverview` mantêm o desenho anterior (`useFocusEffect`, só a última leitura vale, `reload`). Os estados carregando, erro, sem programa e conteúdo continuam nas duas telas. | - |
| ✅ | i18n | Chaves novas nos dois idiomas com a mesma árvore; plural com `_zero`, `_one` e `_other` em `profile.done.a11y`. As chaves removidas não têm mais uso (`rg` sem resultado em `app` e `src`). Traduções conferidas, incluindo o gênero ("o mais baixo" para pilar). A troca do `insight.empty` pelo `/develop` está certa: os pilares saíram do Insight. | - |
| ✅ | camadas, comentários, módulos | Nenhuma regra na tela, nenhum SQL ou HealthKit fora do lugar, nenhuma dependência nova. Os comentários novos explicam o porquê sem citar plano, handoff ou ID do fluxo. | - |
| ✅ | `docs/PENDING.md:272` | P20 em "Aberto", no formato do arquivo. Acrescentei ao passo 3 que dois toques rápidos abrem uma tela só. | - |
| ✅ | `docs/SCREENS.md`, `AGENTS.md`, `assets/README.md` | Linhas `Insight` e `Profile` com as saídas novas; `MeterRow`, `ConsistencyBars` e `barHeight` no § Design system; o README diz que o Perfil recorta o rosto calmo. | - |

**Corte mínimo da spec.** Os quatro itens entraram: barras de 14 dias com hoje tracejado; conclusão da semana por
quest com a mais baixa destacada e levando à quest; avatar da faixa com o recorte da folha como reserva; nível com
barra, os três tiles e os 7 pilares com o foco marcado. Divergência da spec registrada no plano: a folha não foi
copiada para `assets/illustrations/reference/`, porque o app já recorta a de `extras/` (D392). As outras divergências
são do artboard (D393, D398, D399).

## Correções aplicadas

- `app/(tabs)/insight.tsx`: a linha laranja e as linhas do histórico passam por `open(href)`, que ignora um segundo
  toque dentro de `REPEAT_PRESS_GUARD_MS`.
- `src/features/insight/WeekRatesCard.tsx`: semana sem nada agendado nos dias fechados usa `insight.week.noneScheduled`.
- `src/i18n/pt-BR.ts`, `src/i18n/en.ts`: chave `insight.week.noneScheduled` nos dois idiomas.
- `docs/PENDING.md`: o passo 3 da P20 confere o toque duplo.

## Raio de impacto

- `src/engine/insight/index.ts`: três exports novos (`dailyConsistency`, `weekBreakdown`, `profileProgress`); nada
  removido. `completionHistory` fica no motor e continua com os testes do `insight.test.ts`.
- `src/engine/insight/rates.ts`: `lastClosedDay` passou a ser pública; os consumidores antigos (`completionHistory`,
  `questRate`) não mudam.
- `src/engine/types.ts`: sete tipos novos depois de `CompletionHistory`; nenhum existente muda.
- `src/features/illustrations/scenes.ts`: `characterPortrait` passa por `tierPortraitOr` com o mesmo retorno. Usado
  pela `LevelUpView`; o teste antigo passa sem edição.
- `FormedHabitList`: prop `meta` opcional; o único consumidor é o Perfil.
- `src/ui/index.ts`: três exports novos; nenhum componente existente mudou.
- `PillarRadarCard` e `RateList` saíram; nenhum outro arquivo os importava.

## Verificar no `/test`

Afirmações do handoff que a leitura não confirma, mais o que o próprio handoff deixou. Os repros são os critérios T1
a T13 do plano.

1. Trava de toque duplo, depois da correção. Repro: semana com uma quest abaixo de 80%, 390 × 844, dois cliques na
   linha laranja com 100 ms de intervalo (também 40 e 250 ms): uma tela da quest só; voltar leva ao Insight. O mesmo
   numa linha do "Histórico por quest".
2. Texto da semana sem agendamento. Repro: programa recuado 14 dias com o acordar como única quest, ou relógio no
   dia seguinte ao primeiro dia de uma semana em que nada caiu: título "Por quest · semana 3" e o texto novo, não o do
   Dia 1.
3. T1 e T2: no Dia 1, 13 colunas vazias e a de hoje tracejada, "—" no cabeçalho; concluir na Hoje sobe a barra de hoje
   e não muda o cabeçalho; desfazer volta.
4. T3: programa recuado 13 dias. Altura de cada coluna, traço em 0%, coluna vazia sem quest agendada, número do
   cabeçalho igual a feitas ÷ agendadas dos 13 dias, arredondado para baixo.
5. T4 e T5: verde, creme e laranja por linha; pilares só com quest; semana 1 no Dia 8; nenhuma linha laranja com tudo
   em 80% ou mais.
6. T6: a linha laranja abre `/quest/<id>` em hoje, com `role="link"` e 44 pt de altura.
7. T7: relógio no Dia 70, sem coluna tracejada, "Dia 57" / "Dia 66", semana 10.
8. T8 a T11: rosto calmo no anel de 96 pt sem pedaço de outro rosto; nível, barra e rótulos iguais aos da tela de
   nível; tiles; 7 pilares com o foco em laranja; círculo liso com a folha bloqueada.
9. T13: leitura do cabeçalho do Perfil. Anotar se o texto do nível aparece duas vezes na árvore (grupo e
   `progressbar`) e se os tiles ficam fora do grupo.
10. T12: 375 × 667 nos dois idiomas, nome longo de quest quebrando, tiles cabendo, "Alimentação · foco" sem
    reticência, `scrollWidth` igual à janela.
11. pt-BR inteiro: o smoke do `/develop` só viu en.

Só no iPhone, na P20 e como 🔒 no `/test`: borda tracejada do iOS, recorte do avatar em 3x, "Texto Maior" e VoiceOver.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R225 a R230 | fechada: 30 casos em `insightScreens.test.ts`, um bloco por regra |
| `barHeight` | fechada: 5 casos em `meter.test.ts` |
| `characterAvatar` e o recorte | fechada: 5 casos em `scenes.test.ts` |
| Paridade com `insight.week.noneScheduled` | fechada pelos testes existentes (o `/test` roda) |
| Texto da semana sem agendamento e trava de toque duplo | fora de escopo: telas não têm teste unitário na v1; cobertos pelos itens 1 e 2 |
| Fixtures `life-reset-run-1/2` | fora de escopo: a feature não muda regra de perfil, montagem ou progressão |

## Decisões em aberto

- **Q133 a Q140** continuam como o plano adotou. Q134 e Q135 seguem provisórias, com texto proposto para o
  `PRODUCT-SPEC.md`.
- **Numeração dos planos seguintes.** A `settings-polish` reusou Q140, D400 e D401. Não é desta feature; a
  recomendação da revisão da `review-polish` vale: o `/develop` da `settings-polish` renumera.
- Renomear a branch para `feat/v1-screens-visual` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: saída 0, "Checked 383 files … No fixes applied."
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Consolidado para o working tree inteiro: auditoria do backlog, `quest-card-scenes`, `today-visual`, `quest-detail`,
`celebrations`, `onboarding-polish`, `review-polish`, `insight-profile-polish` e o plano da `settings-polish`.
Substitui o plano de 46 commits da revisão da `review-polish`. Arquivo que leva mais de uma feature fica num commit
só, o mais cedo que precisa dele, e o corpo da mensagem diz isso; separar exigiria `git add -p`.

Mudanças em relação ao plano anterior:

- Entram o 5 (motor R225 a R230), o 16 (`MeterRow` e `ConsistencyBars`) e o 26 (Perfil).
- O antigo 23 (Insight com links para o histórico) vira o 25 e leva também a constância, a semana por quest e por
  pilar, os dois cards novos e a remoção do `RateList` e do `PillarRadarCard`. Os dois trabalhos dividem o
  `insight.tsx` e os dois hooks.
- O antigo 45 (`docs(features): insight-profile-polish plan`, provisório) vira o 48, com plano, handoff, revisão e
  `STATE.md`.
- O 36 (dicionários) passa a levar `src/i18n/__tests__/reviewTexts.test.ts`, e o 47 os `test/*` da `review-polish`.
- Ganham a parte desta feature no corpo da mensagem: 2 (`types.ts`), 4 (`constants.ts`, `rates.ts`, `index.ts`), 9
  (`tokens.ts`), 11 (`src/ui/index.ts`), 19 (`assets/README.md`), 20 (`scenes.ts`), 36 (dicionários), 37
  (`AGENTS.md`), 38 (`docs/PENDING.md`) e 39 (`docs/SCREENS.md`).
- Os demais só mudam de número.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). O `typecheck` fica vermelho do
commit 2 ao 3 (o `index.ts` exporta `decisionPrompts` antes de ele existir), do 4 ao 5 (o `index.ts` exporta
`consistency` e `profile` antes deles) e do 9 ao 36 (props novas, imports de módulos que chegam depois, chaves de
i18n que só chegam no 36); entre o 17 e o 20 o teste do registro de cenas também. O estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, remoção de `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` (corpo: `types.ts` também traz os tipos da tela da quest e os do Insight e do Perfil; `index.ts` também exporta as decisões da revisão do commit 3) | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/progression/board.ts`, `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 3 | `feat(engine): list the quests a weekly review asks the person to decide about` | `src/engine/progression/choices.ts`, `src/engine/__tests__/weeklyReview.test.ts` |
| 4 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` (corpo: `constants.ts` também traz `LEVEL_TIER_START_LEVELS`, usada no commit 6, e `CONSISTENCY_DAYS`; `rates.ts` expõe o último dia fechado e o último dia mostrado; `index.ts` também exporta o commit 5) | `src/engine/constants.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` |
| 5 | `feat(engine): daily consistency, week breakdown and program progress for the Insight and the Profile` | `src/engine/insight/consistency.ts`, `src/engine/insight/profile.ts`, `src/engine/__tests__/insightScreens.test.ts` |
| 6 | `feat(engine): level tiers and celebration events` | `src/engine/xp/level.ts`, `src/engine/xp/xp.ts`, `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/celebrations.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 7 | `feat(data): remember the check-in day and the celebrations already shown` (corpo: duas features) | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 8 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 9 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` (corpo: as sete features; `tokens.ts` leva também o hero da tela da quest, os tokens das celebrações, os das telas de apresentação, a trava de toque repetido, as medidas da revisão e as do Insight e do Perfil; `Scene.tsx` leva o fundo das celebrações, o `defaultSource` do `SceneBackdrop` e o `veilStops` exportado) | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx` |
| 10 | `feat(ui): bottom sheet, option row, pill, notice and chain card` (corpo: o `ChainCard` já repassa o toque que abre a quest; o `Button` ganha a variante dourada das celebrações; o `OptionRow` ganha o tom de perigo da revisão) | `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/icons/TodayIcons.tsx` |
| 11 | `feat(ui): hero screen, month calendar grid and icon button over a scene` (corpo: o `StatTile` ganha o ícone das celebrações e o tom de destaque da revisão; o `index.ts` exporta o que as sete features criaram) | `src/ui/components/HeroScreen.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/components/CalendarGrid.tsx`, `src/ui/index.ts` |
| 12 | `feat(ui): celebration screen, glow, pop-in, level bar and cropped image` (corpo: o `CelebrationScreen` aceita algo abaixo do botão, usado pela revisão e pelas boas-vindas) | `src/ui/components/CelebrationScreen.tsx`, `src/ui/components/CelebrationGlow.tsx`, `src/ui/components/CroppedImage.tsx`, `src/ui/components/LevelBar.tsx`, `src/ui/components/PopIn.tsx`, `src/ui/components/ProgressBar.tsx` |
| 13 | `feat(ui): remount only the screen content on a key change and center short content` | `src/ui/components/Screen.tsx` |
| 14 | `feat(ui): sky scene, floating character figure and icon tile for intro screens` | `src/ui/components/SceneSky.tsx`, `src/ui/components/CharacterFigure.tsx`, `src/ui/components/IconTile.tsx`, `src/ui/icons/OnboardingIcons.tsx` |
| 15 | `feat(ui): scene strip across the top of a card` | `src/ui/components/SceneStrip.tsx` |
| 16 | `feat(ui): meter row and daily consistency bars` | `src/ui/meter.ts`, `src/ui/components/MeterRow.tsx`, `src/ui/components/ConsistencyBars.tsx`, `src/ui/__tests__/meter.test.ts` |
| 17 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 18 | `feat(assets): add the celebration scene and the character sheet` | `assets/illustrations/extras/celebration.webp`, `assets/illustrations/extras/character_sheet.webp` |
| 19 | `docs(assets): switch quest scenes to 3:2 with a focus point and add the extras folder` (corpo: a tela de nível e o Perfil recortam rostos diferentes da folha) | `assets/README.md` |
| 20 | `feat(app): link the scenes, their focus points and the celebration art` (corpo: três features; o Perfil ganha o próprio recorte da folha) | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 21 | `feat(app): energy check-in and skip in bottom sheets` (corpo: o convite espera a fila de celebrações esvaziar) | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `src/features/today/EnergyCheckin.tsx` e `src/features/today/SkipReasonPicker.tsx` |
| 22 | `feat(app): celebrate a completion before the quest moves to done` (corpo: `useQuestActions` também enfileira as celebrações depois de gravar) | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts` |
| 23 | `feat(app): Today in the prototype layout with full-scene quest cards` (corpo: quatro features; o toque no texto do card abre a tela da quest; sem programa, a Hoje volta pela entrada, que decide entre boas-vindas e pergunta) | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 24 | `feat(app): quest screen and quest history` (corpo: `app/_layout.tsx` também monta o host das celebrações) | `app/_layout.tsx`, `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailActions.ts`, `src/features/quest/useQuestHistory.ts`, `src/features/quest/useQuestDetailText.ts`, `src/features/quest/leave.ts`, `src/features/quest/QuestDetailTiles.tsx`, `src/features/quest/RecentDays.tsx`, `src/features/quest/QuestMonthCard.tsx`, `src/features/quest/QuestWeekGoals.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` |
| 25 | `feat(app): Insight with the 14-day consistency, the week by quest and by pillar, and a link to each quest` (corpo: duas features; saem o radar dos pilares e a lista por semana; a quest mais baixa abaixo de 80% abre a tela da quest e cada quest abre o histórico; um segundo toque rápido é ignorado) | `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, remoção de `src/features/insight/QuestHistory.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts`, `src/features/insight/ConsistencyCard.tsx`, `src/features/insight/WeekRatesCard.tsx`, remoção de `src/features/insight/RateList.tsx` e `src/features/insight/PillarRadarCard.tsx` |
| 26 | `feat(app): turn the Profile into the character sheet` (corpo: avatar, nível na barra dourada, tiles de sequência, dia e feitas, os 7 pilares com o foco e o tipo e o foco no cabeçalho dos hábitos formados) | `app/(tabs)/profile.tsx`, `src/features/profile/useProfileOverview.ts`, `src/features/profile/useProfileText.ts`, `src/features/profile/ProfileHeader.tsx`, `src/features/profile/ProfileStats.tsx`, `src/features/profile/PillarList.tsx`, `src/features/profile/FormedHabitList.tsx` |
| 27 | `feat(app): queue the celebrations of a completion or a review, once each` | `src/state/celebrations.ts`, `src/state/__tests__/celebrations.test.ts`, `src/features/celebrations/marks.ts`, `src/features/celebrations/celebrateCompletion.ts`, `src/features/celebrations/celebrateReview.ts`, `src/features/celebrations/__tests__/marks.test.ts`, `src/features/celebrations/__tests__/celebrate.test.ts`, `src/features/review/useSaveReview.ts` |
| 28 | `feat(app): day complete, level up and habit formed screens` | `src/features/celebrations/CelebrationHost.tsx`, `src/features/celebrations/DayCompleteView.tsx`, `src/features/celebrations/LevelUpView.tsx`, `src/features/celebrations/GraduationView.tsx`, `src/features/celebrations/AttributeRow.tsx`, `src/features/celebrations/useCelebrationText.ts` |
| 29 | `refactor(app): share the reminder permission request between Settings and the onboarding` | `src/features/reminders/askReminderPermission.ts`, `src/features/reminders/__tests__/askReminderPermission.test.ts`, `src/features/reminders/useReminderSettings.ts` |
| 30 | `feat(app): open the first use and the questionnaire retake on a welcome screen` (corpo: com rascunho e sem programa, a entrada retoma a pergunta; um segundo toque rápido em "Começar" é ignorado; a legenda fica abaixo do botão) | `app/(onboarding)/welcome.tsx`, `app/index.tsx`, `src/features/onboarding/entryRoute.ts`, `src/features/onboarding/__tests__/entryRoute.test.ts`, `src/features/onboarding/welcomeArt.ts`, `src/features/onboarding/__tests__/welcomeArt.test.ts`, `src/features/onboarding/useOnboardingGate.ts`, `src/features/backup/useRedoQuestionnaire.ts` |
| 31 | `fix(app): keep the onboarding backdrop between questions and while a route loads` (corpo: o `plan-review.tsx` usa o mesmo carregamento e entra no commit 32; "Restaurar um backup" ignora o segundo toque de um toque duplo em "Começar") | `src/features/onboarding/OnboardingLoading.tsx`, `app/(onboarding)/questions.tsx`, `app/(onboarding)/result.tsx`, `app/(onboarding)/if-then.tsx` |
| 32 | `feat(app): explain the reminders and ask for them after confirming the plan` (corpo: só com a permissão ainda não pedida; `plan-review.tsx` também troca o carregamento pelo do commit 31) | `app/(onboarding)/reminders.tsx`, `app/(onboarding)/_layout.tsx`, `app/(onboarding)/plan-review.tsx`, `src/features/onboarding/afterOnboarding.ts`, `src/features/onboarding/__tests__/afterOnboarding.test.ts`, `src/features/reminders/useReminderPrompt.ts`, `src/features/reminders/ReminderIntroCard.tsx` |
| 33 | `feat(app): say Apple Health can be connected later when there is no data` | `app/(onboarding)/health.tsx` |
| 34 | `feat(app): open the weekly review on its own intro screen` (corpo: um segundo toque rápido em "Começar a revisão" é ignorado) | `app/review/index.tsx`, `src/features/review/useWeeklyReview.ts`, `src/features/review/reviewScene.ts` |
| 35 | `feat(app): rate and decide each quest on a single review screen` (corpo: "Confirmar" ignora toques logo depois de a tela abrir) | `app/review/result.tsx`, `src/features/review/ReviewBand.tsx`, `src/features/review/ReviewQuestCard.tsx`, `src/features/review/DecisionList.tsx`, `src/features/review/DecisionSheet.tsx`, `src/features/review/useReviewResult.ts`, `src/features/review/useReviewText.ts`, remoção de `src/features/review/ReviewNotesCard.tsx` e `src/features/review/ReviewResultCard.tsx` |
| 36 | `feat(i18n): Today, sheets, quest card, quest screen, celebration, onboarding, weekly review, Insight and Profile texts` (corpo: as sete features; `welcome.*`, `notifPermission.*` e `healthRead.noData.*` são da `onboarding-polish`; `review.opening`, `week`, `card`, `decisions` e `decisionSheet` são da `review-polish`; `insight.consistency`, `insight.week` e o `profile.*` refeito são da `insight-profile-polish`; as duas últimas também tiram as chaves sem uso) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/__tests__/onboardingTexts.test.ts`, `src/i18n/__tests__/reviewTexts.test.ts` |
| 37 | `docs(claude): list the scene, Today, quest screen, celebration, intro screen, review, meter and consistency components of the design system` | `AGENTS.md` |
| 38 | `docs(docs): add the Expo Go checks for the new Today, the quest screen, the celebrations, the welcome, the review, the Insight and the Profile to pending items` | `docs/PENDING.md` |
| 39 | `docs(docs): add the quest screen, its history, the celebrations, the welcome, the reminder prompt, the new review, the Insight and the Profile to the screen inventory` | `docs/SCREENS.md` |
| 40 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 41 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}.md` + `docs/features/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}/spec.md` |
| 42 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 43 | `docs(features): today-visual` | `docs/features/today-visual/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 44 | `docs(features): quest-detail` | `docs/features/quest-detail/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 45 | `docs(features): celebrations` | `docs/features/celebrations/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 46 | `docs(features): onboarding-polish` | `docs/features/onboarding-polish/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 47 | `docs(features): review-polish` | `docs/features/review-polish/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 48 | `docs(features): insight-profile-polish` | `docs/features/insight-profile-polish/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` (e `test/criterios-aceite.md` e `test/report.md`, se o `/test` rodar antes do commit) |
| 49 | `docs(features): settings-polish plan` (provisório) | `docs/features/settings-polish/STATE.md`, `docs/features/settings-polish/analyze/plan.md` |

Conferência: os 287 caminhos de `git status --porcelain -uall` (286 antes deste arquivo, mais ele) caem cada um em
exatamente um commit, conferido por script com casamento literal para `app/quest/[questId]/…` e `fnmatch` só nos
dois padrões com `*` do commit 17. Nenhum caminho de `test/e2e/` aparece. As mensagens batem com o regex de
`.claude/rules/git-commits.md`. Se algum planejador mexer de novo em `specs/*-polish.md` antes do commit 40, essas
mudanças vão junto com a auditoria; conferir o diff desses arquivos antes de commitar. Varri os artefatos dos commits
48 e 49: nenhum token, senha ou dado de saúde real.

Título de PR sugerido: `feat(app): Today in the prototype visual, the quest screen, the celebrations, the welcome, the
new weekly review, the Insight and the Profile`.

Commits realizados: _(o orquestrador preenche)_
