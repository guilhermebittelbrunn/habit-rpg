# Revisão: settings-polish

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o que a `settings-polish`
mudou. Isso inclui o campo `source` na interface `HealthProvider`, o `ConfirmDialog` e o `DIALOG_RADIUS` na ui, o
diálogo do refazer no `RedoQuestionnaireCard`, o card do Apple Health nos Ajustes (`useHealthSource` e
`HealthSourceCard`), as chaves `settings.health.*` e `settings.redo.confirm.*` e os trechos dela em `AGENTS.md`,
`docs/SCREENS.md` e `docs/PENDING.md`. As outras sete features da rodada e a auditoria têm revisão própria em
`docs/features/*/review/review.md`; aqui entram só os arquivos delas que esta feature editou (`tokens.ts`,
`src/ui/index.ts`, os dois dicionários e os três documentos). Nenhum commit foi feito.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`origin/main` no mesmo commit) |
| Proposta | `feat/v1-screens-visual`, mantida. O working tree junta oito features em engine, data, health, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. |
| Ação nesta rodada | nenhuma. Não criei nem renomeei a branch; a troca fica para o usuário, antes do primeiro commit. |

## Achados

Severidades do `docs/review-checklist.md` § 8. Nada bloqueante. A `/code-review` rodou sobre os arquivos da feature e não
achou erro no diff rastreado; os três arquivos novos (`ConfirmDialog.tsx`, `HealthSourceCard.tsx`,
`useHealthSource.ts`) ficaram fora dela por não estarem no índice, e eu os li à mão.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | raiz do repo | Oito capturas do `/test` da `insight-profile-polish` (`01-insight-day1-en-390.png` a `08-insight-day14-pt-375.png`) estavam soltas na raiz, sem `.gitignore` que as pegasse. Um `git add .` as levaria para o histórico. | Corrigido: as sete que faltavam foram para `docs/features/insight-profile-polish/test/e2e/`, que o `.gitignore` descarta; a `08` já existia lá com o mesmo conteúdo (`cmp`), e a cópia da raiz saiu. |
| 🟡 | `analyze/plan.md`, `STATE.md`, `develop/handoff.md` | D402 e D403 tinham dois significados: os deste plano e os da `insight-profile-polish`. | Corrigido: viraram D414 e D415 nos três arquivos. O "D412 a D404" da linha 38 do plano virou "D412 a D415 e D404". |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| 🟢 | `src/ui/components/ConfirmDialog.tsx:129` | A chave de cada parágrafo é o próprio texto; dois parágrafos iguais colidiriam. | Nenhuma: os três textos do refazer são diferentes, e índice como chave cai no lint do Biome. |
| 🟢 | `src/ui/components/ConfirmDialog.tsx:121` | A caixa não soma a área segura: o limite é 90% da altura, centrado. Com texto grande num iPhone com entalhe, o topo pode encostar na barra de status. | Nenhuma no código; item 5 de "Verificar no `/test`" e P25. Com os três parágrafos do refazer a caixa fica longe desse limite. |
| 🟢 | `src/ui/components/ConfirmDialog.tsx:61-92` | A entrada repete umas 30 linhas do `Sheet`. | Nenhuma: decisão D414. Vale extrair se aparecer um terceiro modal. |
| 🟢 | `AGENTS.md:163` | O `ConfirmDialog` está na lista "Componentes da Hoje, reaproveitáveis", e a Hoje não o usa. | Nenhuma: a frase o descreve certo, e mover o item mexe num parágrafo de outra feature. |
| ✅ | camada `health` | A tela não importa `src/health`: `app/settings.tsx` só importa de `@/features/settings`. O `useHealthSource` lê `getHealthProvider().source`, o mesmo caminho do `healthInput.ts` e do `loadReviewInput.ts`; o `HealthSourceCard` importa só o tipo. Nenhum import de HealthKit. A fonte é um campo, não um método, como a spec pede. | - |
| ✅ | `src/health/types.ts:43`, `MockHealthProvider.ts:146` | `source` é obrigatório na interface. Hoje só o mock a implementa (`rg` sem outro `implements` nem objeto literal de provider), e o `typecheck` vai cobrar `"appleHealth"` do `HealthKitProvider` na F9. Dois testes novos em `MockHealthProvider.test.ts`. | - |
| ✅ | texto do diálogo | Cada afirmação bate com o código. O XP fica: `XpRepository.total()` soma o `xp_ledger` inteiro. O nível fica: sai do total (`src/engine/xp/summary.ts:31`). A sequência recomeça: `overallStreak` usa o programa atual (`summary.ts:32`). A lista de hábitos formados recomeça: `formedHabits(quests)` lê só o programa mais recente (`useProfileOverview.ts:48`). | - |
| ✅ | `settings.health.simulatedHint` | "O ponto de partida do plano e o sono da revisão semanal saem deles" confere: além do `useHealthSource`, só `src/features/onboarding/healthInput.ts` e `src/features/review/loadReviewInput.ts` chamam `getHealthProvider()`. | - |
| ✅ | `src/features/backup/RedoQuestionnaireCard.tsx:23-31` | A trava de toque repetido segue o padrão de `welcome.tsx:27` e `review/index.tsx:39`. O `Date.now()` está numa feature, fora do motor. O comentário explica o porquê sem citar o fluxo. Com rascunho, "Continuar" e "Descartar" seguem sem diálogo (D415). | - |
| ✅ | `app/settings.tsx:77`, `:89-91` | Sem programa, o card do Apple Health aparece e o do refazer não (T6). Durante o export, `busy` desabilita o botão que abre o diálogo (T7). | - |
| ✅ | ui e i18n | `DIALOG_RADIUS` em `tokens.ts`, nenhum hex. `ConfirmDialog` reexportado em `src/ui/index.ts`. Chaves novas nos dois idiomas com a mesma árvore; as traduções dizem a mesma coisa. Nenhum texto solto. | - |
| ✅ | `docs/PENDING.md:287` | P25 em "Aberto", no formato do arquivo. | - |
| ✅ | `docs/SCREENS.md`, `AGENTS.md` | `Settings` diz "Apple Health (fonte dos dados)"; `RedoQuestionnaire` aponta o `ConfirmDialog`; o § Saúde descreve o campo `source`. | - |

**Corte mínimo da spec.** Os dois itens entraram, com duas divergências registradas no plano. O diálogo diz que a
lista de hábitos formados recomeça, em vez de dizer que fica (D405, Q145), porque o Perfil lê só o programa atual. A
linha do Apple Health mostra a fonte dos dados ("Simulado") em vez de "conectado/não conectado" (D406, Q146), que é a
recomendação da própria spec. A feature tocou a camada `health`, fora da lista `area` da spec, só com o campo `source`
(D407).

## Correções aplicadas

- Raiz do repo: sete capturas movidas para `docs/features/insight-profile-polish/test/e2e/` e uma cópia idêntica
  apagada.
- `docs/features/settings-polish/analyze/plan.md`, `STATE.md`, `develop/handoff.md`: D402 → D414, D403 → D415.

Nenhuma mudança de código.

## Raio de impacto

- `HealthProvider` (`src/health/types.ts`): campo novo obrigatório. Única implementação hoje: `MockHealthProvider`. O
  `HealthKitProvider` da F9 vai precisar dele.
- `HealthSource`: tipo novo, usado só pelo `useHealthSource` e pelo `HealthSourceCard`.
- `src/ui/index.ts`: um export novo; nenhum componente existente mudou.
- `src/ui/tokens.ts`: uma constante nova.
- `RedoQuestionnaireCard`: o único consumidor é `app/settings.tsx`; as props não mudaram.
- `useRedoQuestionnaire.ts`, `useReminderSettings.ts` e o `Sheet` não foram tocados.

## Verificar no `/test`

Afirmações do handoff que a leitura não confirma. Os repros são os critérios T1 a T8 do plano, em 390 × 844 e
375 × 667, pt-BR e en.

1. T1 com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied`: a linha continua "Simulado", e a frase dos dados simulados
   aparece.
2. T2: "Cancelar", toque no véu e Esc fecham sem criar rascunho (o card continua sem "Continuar"). O smoke do
   `/develop` não confirmou que o diálogo estava aberto antes do clique no véu; abrir, conferir `role="alertdialog"`
   e só então clicar fora.
3. T4: toque duplo no "Refazer" do diálogo gera uma navegação só. Repro: abrir o diálogo, dois cliques com 100 ms de
   intervalo (também 40 e 250 ms); `history.length` sobe 1, e o voltar leva aos Ajustes com "Continuar" e
   "Descartar".
4. T3: "Refazer" abre as boas-vindas sem o diálogo por cima; "Descartar respostas novas" deixa o card como antes.
5. T5: em 375 × 667 e en, a caixa inteira cabe, os dois botões ficam visíveis e, se o texto passar, rola dentro da
   caixa. Anotar a distância do topo da caixa ao topo da janela.
6. T6 (sem programa, só o card do Apple Health) e T7 (export em curso, botão desabilitado e diálogo fechado).
7. T8: diferenças contra os artboards (título 18 pt, caixa centrada, sem coração nem bolinha, "Simulado", frase extra).
8. Entrada animada (sobe 40 px e aparece) e "reduzir movimento" do navegador: com ele ligado, o diálogo aparece parado.
9. pt-BR inteiro: o smoke do `/develop` só viu en.
10. No web, rolar até o botão "Refazer o questionário" antes do clique (`scrollIntoView`); o clique por ref não rola
    a `div` dos Ajustes.

Só no iPhone, na P25 e como 🔒 no `/test`: VoiceOver, "Reduzir movimento" do iOS e o `Modal` nativo fechando enquanto
a pilha abre as boas-vindas.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `source` do mock e do provider padrão | fechada: 2 casos em `MockHealthProvider.test.ts` |
| Paridade das chaves novas | fechada pelos testes existentes (o `/test` roda) |
| Diálogo, trava de toque duplo e card do Apple Health | fora de escopo: telas não têm teste unitário na v1; itens 2 a 6 acima |
| Fixtures `life-reset-run-1/2` | fora de escopo: a feature não toca o motor |

## Decisões em aberto

- **Q145 a Q148** continuam como o plano adotou.
- Renomear a branch para `feat/v1-screens-visual` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.

## Gates

Medidos nesta rodada:

- `pnpm check`: saída 0, "Checked 386 files … No fixes applied." Depois do `/test`, de novo às 10:17: saída 0,
  "Checked 387 files … No fixes applied."
- `pnpm typecheck`: saída 0, nas duas vezes.
- `pnpm test`: não rodado aqui (é do `/test`).

## Depois do `/test`

Conferi só o que entrou depois da primeira passada desta revisão.

- `src/i18n/__tests__/settingsTexts.test.ts` (novo, do `/test`): quatro casos sobre o rótulo de leitor de tela da
  fonte, nomes distintos por fonte, parágrafos distintos no diálogo e o texto que não promete manter os hábitos
  formados. Importa só o tipo `HealthSource` de `@/health`, o que o commit 8 já traz. Vai no commit 39.
- `docs/features/settings-polish/test/criterios-aceite.md` e `report.md`: 22 ✅, 0 ❌, 5 🔒. Vão no commit 54.
- P25 reescrita em `docs/PENDING.md`: confere com o código. O passo 1 ("Perfil, rolar até o fim, Ajustes") bate com o
  botão `profile.openSettings` no fim do Perfil (`app/(tabs)/profile.tsx:26`, `:44`); a Hoje não tem engrenagem,
  como o O5 do relatório apontou. O passo 5 (toque duplo) segue o O2: no navegador o diálogo some no primeiro toque,
  então a trava só pode ser medida no `Modal` nativo. O passo 8 (Texto Maior) cobre o 🟢 da área segura acima. O
  fecho diz "os 8 passos" e "passos 4 e 5", coerente com a lista.
- 🟡 Três arquivos fora das oito features apareceram no working tree às 10:13 e 10:16: `docs/PRODUCT-SPEC.md`,
  `specs/research/screen-gaps.md` e `docs/design/art-prompts.md`. Entraram no plano (43, 44 e 45) com aviso; ver o
  plano. Uma linha nova do `PRODUCT-SPEC.md` diz que, no ciclo seguinte, os hábitos formados continuam. Hoje o Perfil
  lê só o programa mais recente (`useProfileOverview.ts:48`), o mesmo ponto da Q145. Se o ciclo seguinte criar um
  programa novo, o Perfil não vai cumprir essa linha. Fica para a spec que implementar o ciclo seguinte.

## Plano de commits

Plano final da rodada, para o working tree inteiro: auditoria do backlog, `quest-card-scenes`, `today-visual`,
`quest-detail`, `celebrations`, `onboarding-polish`, `review-polish`, `insight-profile-polish` e `settings-polish`.
Substitui o plano de 49 commits da revisão da `insight-profile-polish`. Arquivo que leva mais de uma feature fica num
commit só, o mais cedo que precisa dele, e o corpo da mensagem diz isso; separar exigiria `git add -p`. A coluna
"Arquivos" é a lista exata para o `git add`; os dois globs do commit 19 só casam arquivos `.webp` novos daquelas pastas.

Mudanças em relação ao plano anterior:

- Entram o 8 (`feat(health)`, entre data e ui), o 18 (`ConfirmDialog`) e o 38 (Ajustes).
- O 5 leva o caso de teste que o `/test` da `insight-profile-polish` acrescentou em `insightScreens.test.ts` (o
  arquivo é novo, então vai inteiro).
- O 39 leva `src/i18n/__tests__/settingsTexts.test.ts`, criado pelo `/test` da `settings-polish`.
- O 53 leva os `test/*` da `insight-profile-polish`, e o 54 os da `settings-polish`.
- O provisório `docs(features): settings-polish plan` vira o 54, com plano, handoff, revisão, `STATE.md` e os
  `test/*`.
- Entram o 43 (`docs/PRODUCT-SPEC.md`) e o 44 (`docs/design/art-prompts.md`), e o 45 ganha
  `specs/research/screen-gaps.md`. Os três arquivos mudaram às 10:13 e 10:16, depois desta revisão, e não são de
  nenhuma das oito features. A política do `/cycle` proíbe o ciclo de editar o `PRODUCT-SPEC.md`, então a mudança veio
  de fora dele. Confirme com o usuário antes de commitar; se não forem desta PR, pule o 43 e o 44 e tire o
  `screen-gaps.md` do 45.
- Os demais só mudam de número.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). O `typecheck` fica vermelho do
commit 2 ao 3 (o `index.ts` exporta `decisionPrompts` antes de ele existir), do 4 ao 5 (o `index.ts` exporta
`consistency` e `profile` antes deles) e do 10 ao 39 (props novas, imports de módulos que chegam depois, chaves de
i18n que só chegam no 39); entre o 19 e o 22 o teste do registro de cenas também. O commit 8 fecha sozinho: a
interface e o mock mudam juntos. O estado final é verde.

| # | Mensagem | Corpo | Arquivos |
|---|----------|-------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | - | `src/engine/progression/rescue.ts`, `src/engine/reminders/rescue.ts` (remoção), `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` | `types.ts` também traz os tipos da tela da quest e os do Insight e do Perfil; `index.ts` também exporta as decisões da revisão do commit 3 | `src/engine/__tests__/dayBoard.test.ts`, `src/engine/progression/access.ts`, `src/engine/progression/board.ts`, `src/engine/progression/day.ts`, `src/engine/progression/index.ts`, `src/engine/types.ts` |
| 3 | `feat(engine): list the quests a weekly review asks the person to decide about` | - | `src/engine/__tests__/weeklyReview.test.ts`, `src/engine/progression/choices.ts` |
| 4 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` | `constants.ts` também traz `LEVEL_TIER_START_LEVELS`, usada no commit 6, e `CONSISTENCY_DAYS`; `rates.ts` expõe o último dia fechado e o último dia mostrado; `index.ts` também exporta o commit 5 | `src/engine/__tests__/questScreens.test.ts`, `src/engine/constants.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/index.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/rates.ts` |
| 5 | `feat(engine): daily consistency, week breakdown and program progress for the Insight and the Profile` | - | `src/engine/__tests__/insightScreens.test.ts`, `src/engine/insight/consistency.ts`, `src/engine/insight/profile.ts` |
| 6 | `feat(engine): level tiers and celebration events` | - | `src/engine/__tests__/celebrations.test.ts`, `src/engine/__tests__/xp.test.ts`, `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`, `src/engine/xp/level.ts`, `src/engine/xp/xp.ts` |
| 7 | `feat(data): remember the check-in day and the celebrations already shown` | duas features | `src/data/__tests__/BackupRepository.test.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/repositories/SettingsRepository.ts` |
| 8 | `feat(health): say where the health data comes from` | campo `source` na interface; o mock diz `simulated` | `src/health/HealthProvider.ts`, `src/health/MockHealthProvider.ts`, `src/health/__tests__/MockHealthProvider.test.ts`, `src/health/types.ts` |
| 9 | `feat(ui): crop scenes around a focus point` | - | `src/ui/__tests__/color.test.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/color.ts`, `src/ui/sceneFrame.ts` |
| 10 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` | as oito features; `tokens.ts` leva também o hero da tela da quest, os tokens das celebrações, os das telas de apresentação, a trava de toque repetido, as medidas da revisão, as do Insight e do Perfil e o raio do diálogo de confirmação; `Scene.tsx` leva o fundo das celebrações, o `defaultSource` do `SceneBackdrop` e o `veilStops` exportado | `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/Scene.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx`, `src/ui/motion.ts`, `src/ui/tokens.ts` |
| 11 | `feat(ui): bottom sheet, option row, pill, notice and chain card` | o `ChainCard` já repassa o toque que abre a quest; o `Button` ganha a variante dourada das celebrações; o `OptionRow` ganha o tom de perigo da revisão | `src/ui/components/Button.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/components/Sheet.tsx`, `src/ui/icons/TodayIcons.tsx` |
| 12 | `feat(ui): hero screen, month calendar grid and icon button over a scene` | o `StatTile` ganha o ícone das celebrações e o tom de destaque da revisão; o `index.ts` exporta o que as oito features criaram | `src/ui/components/CalendarGrid.tsx`, `src/ui/components/HeroScreen.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/index.ts` |
| 13 | `feat(ui): celebration screen, glow, pop-in, level bar and cropped image` | o `CelebrationScreen` aceita algo abaixo do botão, usado pela revisão e pelas boas-vindas | `src/ui/components/CelebrationGlow.tsx`, `src/ui/components/CelebrationScreen.tsx`, `src/ui/components/CroppedImage.tsx`, `src/ui/components/LevelBar.tsx`, `src/ui/components/PopIn.tsx`, `src/ui/components/ProgressBar.tsx` |
| 14 | `feat(ui): remount only the screen content on a key change and center short content` | - | `src/ui/components/Screen.tsx` |
| 15 | `feat(ui): sky scene, floating character figure and icon tile for intro screens` | - | `src/ui/components/CharacterFigure.tsx`, `src/ui/components/IconTile.tsx`, `src/ui/components/SceneSky.tsx`, `src/ui/icons/OnboardingIcons.tsx` |
| 16 | `feat(ui): scene strip across the top of a card` | - | `src/ui/components/SceneStrip.tsx` |
| 17 | `feat(ui): meter row and daily consistency bars` | - | `src/ui/__tests__/meter.test.ts`, `src/ui/components/ConsistencyBars.tsx`, `src/ui/components/MeterRow.tsx`, `src/ui/meter.ts` |
| 18 | `feat(ui): centered confirmation dialog` | - | `src/ui/components/ConfirmDialog.tsx` |
| 19 | `feat(assets): add the quest and onboarding scenes` | - | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), `assets/illustrations/onboarding/.gitkeep` (remoção), `assets/illustrations/quests/.gitkeep` (remoção) |
| 20 | `feat(assets): add the celebration scene and the character sheet` | - | `assets/illustrations/extras/celebration.webp`, `assets/illustrations/extras/character_sheet.webp` |
| 21 | `docs(assets): switch quest scenes to 3:2 with a focus point and add the extras folder` | a tela de nível e o Perfil recortam rostos diferentes da folha | `assets/README.md` |
| 22 | `feat(app): link the scenes, their focus points and the celebration art` | três features; o Perfil ganha o próprio recorte da folha | `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/illustrations/scenes.ts` |
| 23 | `feat(app): energy check-in and skip in bottom sheets` | o convite espera a fila de celebrações esvaziar | `src/features/today/EnergyCheckin.tsx` (remoção), `src/features/today/EnergySheet.tsx`, `src/features/today/SkipReasonPicker.tsx` (remoção), `src/features/today/SkipSheet.tsx`, `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts` |
| 24 | `feat(app): celebrate a completion before the quest moves to done` | `useQuestActions` também enfileira as celebrações depois de gravar | `src/features/today/useCompletionFeedback.ts`, `src/features/today/useQuestActions.ts` |
| 25 | `feat(app): Today in the prototype layout with full-scene quest cards` | quatro features; o toque no texto do card abre a tela da quest; sem programa, a Hoje volta pela entrada, que decide entre boas-vindas e pergunta | `app/(tabs)/today.tsx`, `src/features/backup/BackupReminder.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/__tests__/questText.test.ts`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts` |
| 26 | `feat(app): quest screen and quest history` | `app/_layout.tsx` também monta o host das celebrações | `app/_layout.tsx`, `app/quest/[questId]/history.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/_layout.tsx`, `src/features/quest/QuestDetailTiles.tsx`, `src/features/quest/QuestMonthCard.tsx`, `src/features/quest/QuestWeekGoals.tsx`, `src/features/quest/RecentDays.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/quest/leave.ts`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailActions.ts`, `src/features/quest/useQuestDetailText.ts`, `src/features/quest/useQuestHistory.ts`, `src/features/today/useSelectedDate.ts` |
| 27 | `feat(app): Insight with the 14-day consistency, the week by quest and by pillar, and a link to each quest` | duas features; saem o radar dos pilares e a lista por semana; a quest mais baixa abaixo de 80% abre a tela da quest e cada quest abre o histórico; um segundo toque rápido é ignorado | `app/(tabs)/insight.tsx`, `src/features/insight/ConsistencyCard.tsx`, `src/features/insight/PillarRadarCard.tsx` (remoção), `src/features/insight/QuestHistory.tsx` (remoção), `src/features/insight/QuestHistoryLinks.tsx`, `src/features/insight/RateList.tsx` (remoção), `src/features/insight/WeekRatesCard.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts` |
| 28 | `feat(app): turn the Profile into the character sheet` | avatar, nível na barra dourada, tiles de sequência, dia e feitas, os 7 pilares com o foco e o tipo e o foco no cabeçalho dos hábitos formados | `app/(tabs)/profile.tsx`, `src/features/profile/FormedHabitList.tsx`, `src/features/profile/PillarList.tsx`, `src/features/profile/ProfileHeader.tsx`, `src/features/profile/ProfileStats.tsx`, `src/features/profile/useProfileOverview.ts`, `src/features/profile/useProfileText.ts` |
| 29 | `feat(app): queue the celebrations of a completion or a review, once each` | - | `src/features/celebrations/__tests__/celebrate.test.ts`, `src/features/celebrations/__tests__/marks.test.ts`, `src/features/celebrations/celebrateCompletion.ts`, `src/features/celebrations/celebrateReview.ts`, `src/features/celebrations/marks.ts`, `src/features/review/useSaveReview.ts`, `src/state/__tests__/celebrations.test.ts`, `src/state/celebrations.ts` |
| 30 | `feat(app): day complete, level up and habit formed screens` | - | `src/features/celebrations/AttributeRow.tsx`, `src/features/celebrations/CelebrationHost.tsx`, `src/features/celebrations/DayCompleteView.tsx`, `src/features/celebrations/GraduationView.tsx`, `src/features/celebrations/LevelUpView.tsx`, `src/features/celebrations/useCelebrationText.ts` |
| 31 | `refactor(app): share the reminder permission request between Settings and the onboarding` | - | `src/features/reminders/__tests__/askReminderPermission.test.ts`, `src/features/reminders/askReminderPermission.ts`, `src/features/reminders/useReminderSettings.ts` |
| 32 | `feat(app): open the first use and the questionnaire retake on a welcome screen` | com rascunho e sem programa, a entrada retoma a pergunta; um segundo toque rápido em "Começar" é ignorado; a legenda fica abaixo do botão | `app/(onboarding)/welcome.tsx`, `app/index.tsx`, `src/features/backup/useRedoQuestionnaire.ts`, `src/features/onboarding/__tests__/entryRoute.test.ts`, `src/features/onboarding/__tests__/welcomeArt.test.ts`, `src/features/onboarding/entryRoute.ts`, `src/features/onboarding/useOnboardingGate.ts`, `src/features/onboarding/welcomeArt.ts` |
| 33 | `fix(app): keep the onboarding backdrop between questions and while a route loads` | o `plan-review.tsx` usa o mesmo carregamento e entra no commit 34; "Restaurar um backup" ignora o segundo toque de um toque duplo em "Começar" | `app/(onboarding)/if-then.tsx`, `app/(onboarding)/questions.tsx`, `app/(onboarding)/result.tsx`, `src/features/onboarding/OnboardingLoading.tsx` |
| 34 | `feat(app): explain the reminders and ask for them after confirming the plan` | só com a permissão ainda não pedida; `plan-review.tsx` também troca o carregamento pelo do commit 33 | `app/(onboarding)/_layout.tsx`, `app/(onboarding)/plan-review.tsx`, `app/(onboarding)/reminders.tsx`, `src/features/onboarding/__tests__/afterOnboarding.test.ts`, `src/features/onboarding/afterOnboarding.ts`, `src/features/reminders/ReminderIntroCard.tsx`, `src/features/reminders/useReminderPrompt.ts` |
| 35 | `feat(app): say Apple Health can be connected later when there is no data` | - | `app/(onboarding)/health.tsx` |
| 36 | `feat(app): open the weekly review on its own intro screen` | um segundo toque rápido em "Começar a revisão" é ignorado | `app/review/index.tsx`, `src/features/review/reviewScene.ts`, `src/features/review/useWeeklyReview.ts` |
| 37 | `feat(app): rate and decide each quest on a single review screen` | "Confirmar" ignora toques logo depois de a tela abrir | `app/review/result.tsx`, `src/features/review/DecisionList.tsx`, `src/features/review/DecisionSheet.tsx`, `src/features/review/ReviewBand.tsx`, `src/features/review/ReviewNotesCard.tsx` (remoção), `src/features/review/ReviewQuestCard.tsx`, `src/features/review/ReviewResultCard.tsx` (remoção), `src/features/review/useReviewResult.ts`, `src/features/review/useReviewText.ts` |
| 38 | `feat(app): confirm the questionnaire retake and show the health data source in Settings` | o diálogo diz o que muda e o que fica; só "Refazer" abre o questionário, e um segundo toque rápido é ignorado; com rascunho, "Continuar" e "Descartar" seguem sem diálogo | `app/settings.tsx`, `src/features/backup/RedoQuestionnaireCard.tsx`, `src/features/settings/HealthSourceCard.tsx`, `src/features/settings/useHealthSource.ts` |
| 39 | `feat(i18n): Today, sheets, quest card, quest screen, celebration, onboarding, weekly review, Insight, Profile and Settings texts` | as oito features; `welcome.*`, `notifPermission.*` e `healthRead.noData.*` são da `onboarding-polish`; `review.opening`, `week`, `card`, `decisions` e `decisionSheet` são da `review-polish`; `insight.consistency`, `insight.week` e o `profile.*` refeito são da `insight-profile-polish`; `settings.health.*` e `settings.redo.confirm.*` são da `settings-polish`; as chaves sem uso saem; `settingsTexts.test.ts` é o teste do `/test` da `settings-polish` | `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/__tests__/onboardingTexts.test.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/reviewTexts.test.ts`, `src/i18n/__tests__/settingsTexts.test.ts`, `src/i18n/en.ts`, `src/i18n/pt-BR.ts` |
| 40 | `docs(claude): list the scene, Today, quest screen, celebration, intro screen, review, meter, consistency and dialog components and the health data source` | - | `AGENTS.md` |
| 41 | `docs(docs): add the Expo Go checks for the new Today, the quest screen, the celebrations, the welcome, the review, the Insight, the Profile and Settings to pending items` | - | `docs/PENDING.md` |
| 42 | `docs(docs): add the quest screen, its history, the celebrations, the welcome, the reminder prompt, the new review, the Insight, the Profile and the retake dialog to the screen inventory` | - | `docs/SCREENS.md` |
| 43 | `docs(docs): spell out quantity quests, the daily reminder text, the next cycle, phase changes, the contract and the 3:2 quest scene in the product spec` | fora das oito features: apareceu no working tree depois da revisão (10:13); aplica os itens 2, 4, 6 e 7 da nota `specs/research/screen-gaps.md` e o texto do lembrete diário | `docs/PRODUCT-SPEC.md` |
| 44 | `docs(docs): add art prompts for the Today states, the energy portraits and the welcome, and a master prompt for the image queue` | fora das oito features: apareceu no working tree depois da revisão (10:16); lotes 14 a 16 e a fila automática | `docs/design/art-prompts.md` |
| 45 | `docs(specs): audit the backlog after the v1 screens` | `specs/research/screen-gaps.md` registra quais itens do PRODUCT-SPEC foram aplicados (vai com o commit 43) | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/research/screen-gaps.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 46 | `docs(features): archive the delivered v1 specs` | - | `docs/features/backup-settings/spec.md`, `docs/features/insight-profile/spec.md`, `docs/features/onboarding-questionnaire/spec.md`, `docs/features/reminders/spec.md`, `docs/features/today-screen/spec.md`, `docs/features/weekly-review/spec.md`, `specs/backup-settings.md` (remoção), `specs/insight-profile.md` (remoção), `specs/onboarding-questionnaire.md` (remoção), `specs/reminders.md` (remoção), `specs/today-screen.md` (remoção), `specs/weekly-review.md` (remoção) |
| 47 | `docs(features): quest-card-scenes` | - | `docs/features/quest-card-scenes/STATE.md`, `docs/features/quest-card-scenes/analyze/plan.md`, `docs/features/quest-card-scenes/develop/handoff.md`, `docs/features/quest-card-scenes/review/review.md`, `docs/features/quest-card-scenes/test/criterios-aceite.md`, `docs/features/quest-card-scenes/test/report.md` |
| 48 | `docs(features): today-visual` | - | `docs/features/today-visual/STATE.md`, `docs/features/today-visual/analyze/plan.md`, `docs/features/today-visual/develop/handoff.md`, `docs/features/today-visual/review/review.md`, `docs/features/today-visual/test/criterios-aceite.md`, `docs/features/today-visual/test/report.md` |
| 49 | `docs(features): quest-detail` | - | `docs/features/quest-detail/STATE.md`, `docs/features/quest-detail/analyze/plan.md`, `docs/features/quest-detail/develop/handoff.md`, `docs/features/quest-detail/review/review.md`, `docs/features/quest-detail/test/criterios-aceite.md`, `docs/features/quest-detail/test/report.md` |
| 50 | `docs(features): celebrations` | - | `docs/features/celebrations/STATE.md`, `docs/features/celebrations/analyze/plan.md`, `docs/features/celebrations/develop/handoff.md`, `docs/features/celebrations/review/review.md`, `docs/features/celebrations/test/criterios-aceite.md`, `docs/features/celebrations/test/report.md` |
| 51 | `docs(features): onboarding-polish` | - | `docs/features/onboarding-polish/STATE.md`, `docs/features/onboarding-polish/analyze/plan.md`, `docs/features/onboarding-polish/develop/handoff.md`, `docs/features/onboarding-polish/review/review.md`, `docs/features/onboarding-polish/test/criterios-aceite.md`, `docs/features/onboarding-polish/test/report.md` |
| 52 | `docs(features): review-polish` | - | `docs/features/review-polish/STATE.md`, `docs/features/review-polish/analyze/plan.md`, `docs/features/review-polish/develop/handoff.md`, `docs/features/review-polish/review/review.md`, `docs/features/review-polish/test/criterios-aceite.md`, `docs/features/review-polish/test/report.md` |
| 53 | `docs(features): insight-profile-polish` | - | `docs/features/insight-profile-polish/STATE.md`, `docs/features/insight-profile-polish/analyze/plan.md`, `docs/features/insight-profile-polish/develop/handoff.md`, `docs/features/insight-profile-polish/review/review.md`, `docs/features/insight-profile-polish/test/criterios-aceite.md`, `docs/features/insight-profile-polish/test/report.md` |
| 54 | `docs(features): settings-polish` | - | `docs/features/settings-polish/STATE.md`, `docs/features/settings-polish/analyze/plan.md`, `docs/features/settings-polish/develop/handoff.md`, `docs/features/settings-polish/review/review.md`, `docs/features/settings-polish/test/criterios-aceite.md`, `docs/features/settings-polish/test/report.md` |

Conferência, refeita às 10:17: os 306 caminhos de `git status --porcelain -uall` caem cada um em exatamente um
commit, conferido por script com casamento literal para `app/quest/[questId]/…` e `fnmatch` só nos dois globs do
commit 19. Nenhum caminho de `test/e2e/` aparece. As 54 mensagens batem com o regex de `.claude/rules/git-commits.md`.
Varri os artefatos dos commits 46 a 54 e as `spec.md` do 46 (arquivamento): nenhum token, senha ou dado de saúde real.
Se alguém mexer de novo em `specs/*.md` ou nos documentos dos commits 40 a 45 antes de commitar, conferir o diff
desses arquivos.

Título de PR sugerido: `feat(app): Today in the prototype visual, the quest screen, the celebrations, the welcome, the
new weekly review, the Insight, the Profile and Settings`.

Commits realizados: _(o orquestrador preenche)_

## Commits realizados

Os commits saíram em 2026-11-11, na branch `feat/v1-screens-visual` (renomeada a partir de `guilhermebittelbrunn/cycle-app-delivery` antes do primeiro commit), seguindo o plano acima. Cada commit foi conferido com `git show --name-only` contra a lista de arquivos do plano. Os corpos das mensagens ficaram de fora: estavam em português, e mensagem de commit é sempre em inglês.

Os arquivos de fora das oito features (`docs/PRODUCT-SPEC.md`, `docs/design/art-prompts.md` e `specs/research/screen-gaps.md`) entraram nos commits 43, 44 e 45 com a aprovação do usuário.

| hash | mensagem |
|------|----------|
| f8edfc9 | `refactor(engine): move the rescue start rule next to the other rescue rules` |
| a08de39 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` |
| aa10e7f | `feat(engine): list the quests a weekly review asks the person to decide about` |
| 71e5c56 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` |
| 5c6aed1 | `feat(engine): daily consistency, week breakdown and program progress for the Insight and the Profile` |
| 70eb988 | `feat(engine): level tiers and celebration events` |
| 9ed4ab7 | `feat(data): remember the check-in day and the celebrations already shown` |
| b1bdb78 | `feat(health): say where the health data comes from` |
| 538d1f3 | `feat(ui): crop scenes around a focus point` |
| e748d30 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` |
| 5625af1 | `feat(ui): bottom sheet, option row, pill, notice and chain card` |
| 704fbbc | `feat(ui): hero screen, month calendar grid and icon button over a scene` |
| c0aa352 | `feat(ui): celebration screen, glow, pop-in, level bar and cropped image` |
| 73ce398 | `feat(ui): remount only the screen content on a key change and center short content` |
| 7e4e6c1 | `feat(ui): sky scene, floating character figure and icon tile for intro screens` |
| 61fdf98 | `feat(ui): scene strip across the top of a card` |
| d82bcb9 | `feat(ui): meter row and daily consistency bars` |
| 6571474 | `feat(ui): centered confirmation dialog` |
| 6d20032 | `feat(assets): add the quest and onboarding scenes` |
| ab3f551 | `feat(assets): add the celebration scene and the character sheet` |
| 1d20c64 | `docs(assets): switch quest scenes to 3:2 with a focus point and add the extras folder` |
| ef6fe04 | `feat(app): link the scenes, their focus points and the celebration art` |
| dd373f2 | `feat(app): energy check-in and skip in bottom sheets` |
| 229f2bd | `feat(app): celebrate a completion before the quest moves to done` |
| e36f61c | `feat(app): Today in the prototype layout with full-scene quest cards` |
| 4313db0 | `feat(app): quest screen and quest history` |
| dafc2a2 | `feat(app): Insight with the 14-day consistency, the week by quest and by pillar, and a link to each quest` |
| d93bd60 | `feat(app): turn the Profile into the character sheet` |
| f30fb2a | `feat(app): queue the celebrations of a completion or a review, once each` |
| a4b7437 | `feat(app): day complete, level up and habit formed screens` |
| 8c1e33e | `refactor(app): share the reminder permission request between Settings and the onboarding` |
| 30fdfc1 | `feat(app): open the first use and the questionnaire retake on a welcome screen` |
| 7b737eb | `fix(app): keep the onboarding backdrop between questions and while a route loads` |
| 83e30fa | `feat(app): explain the reminders and ask for them after confirming the plan` |
| 8fe4c0d | `feat(app): say Apple Health can be connected later when there is no data` |
| 3d7612b | `feat(app): open the weekly review on its own intro screen` |
| 800b912 | `feat(app): rate and decide each quest on a single review screen` |
| b79df49 | `feat(app): confirm the questionnaire retake and show the health data source in Settings` |
| fb7d91f | `feat(i18n): Today, sheets, quest card, quest screen, celebration, onboarding, weekly review, Insight, Profile and Settings texts` |
| 058eb82 | `docs(claude): list the scene, Today, quest screen, celebration, intro screen, review, meter, consistency and dialog components and the health data source` |
| 1245665 | `docs(docs): add the Expo Go checks for the new Today, the quest screen, the celebrations, the welcome, the review, the Insight, the Profile and Settings to pending items` |
| 9254a24 | `docs(docs): add the quest screen, its history, the celebrations, the welcome, the reminder prompt, the new review, the Insight, the Profile and the retake dialog to the screen inventory` |
| 51e6393 | `docs(docs): spell out quantity quests, the daily reminder text, the next cycle, phase changes, the contract and the 3:2 quest scene in the product spec` |
| 1f30100 | `docs(docs): add art prompts for the Today states, the energy portraits and the welcome, and a master prompt for the image queue` |
| 2dbae3d | `docs(specs): audit the backlog after the v1 screens` |

Depois deles vêm os nove commits `docs(features)` (46 a 54): as specs arquivadas e os artefatos de cada feature, este arquivo incluído.

Push: os 54 commits foram enviados para `origin/feat/v1-screens-visual` em 2026-11-11, com o "sim" do usuário. A PR não foi aberta pelo fluxo.
