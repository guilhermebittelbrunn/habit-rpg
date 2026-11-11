# Revisão: review-polish

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o que a `review-polish`
mudou (motor R224, `SceneStrip`, tons novos do `StatTile` e do `OptionRow`, `afterAction` do `CelebrationScreen`, as
duas rotas de `app/review`, os componentes e hooks de `src/features/review`, i18n `review.*`, `AGENTS.md`,
`docs/SCREENS.md`, `docs/PENDING.md`) e a legenda das boas-vindas, que ela moveu para baixo do botão. A
`quest-card-scenes`, a `today-visual`, a `quest-detail`, a `celebrations` e a `onboarding-polish` têm revisão própria
em `docs/features/*/review/review.md`; aqui só entram os trechos delas que esta feature editou. A auditoria do backlog
só aparece no plano de commits. Nenhum commit foi feito.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`origin/main` no mesmo commit) |
| Proposta | `feat/v1-screens-visual`, mantida. O working tree junta seis features em engine, data, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. |
| Ação nesta rodada | nenhuma: não criei nem renomeei a branch. A troca fica para o usuário, antes do primeiro commit. |

## Achados

Severidades do `docs/review-checklist.md` § 8. Nada bloqueante. Rodei a `/code-review` sobre os arquivos da feature; os
achados que a leitura confirmou estão abaixo, e os que não se sustentaram aparecem como ✅ ou 🟢 com o motivo.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `app/review/index.tsx:37`, `app/review/result.tsx:46` | Toque duplo em "Começar a revisão". O primeiro toque empilha `/review/result`; no navegador, onde a troca de tela é imediata, o segundo pode cair em "Confirmar revisão", que fica no rodapé, perto do botão da abertura. Isso gravaria a revisão sem nenhuma nota, e a gravação não tem volta. É o mesmo padrão do O1 da `onboarding-polish`. | Corrigido nas duas pontas com `REPEAT_PRESS_GUARD_MS` (400 ms), como nas boas-vindas: a abertura ignora um segundo toque em "Começar" dentro de 400 ms; a tela da revisão ignora "Confirmar" nos primeiros 400 ms depois de montar. Ver item 1 de "Verificar no `/test`". |
| 🟡 | `app/review/result.tsx:99` | A decisão por gosto só aparece depois que a pessoa dá a nota de gosto, mas a linha nova entra no bloco "N decisões" no topo da tela, longe do card onde ela tocou. O card não mostra nada nem abre a folha. Antes, os chips de troca apareciam dentro do card. A pessoa pode confirmar sem ver a troca. | Nenhuma no código: o plano pôs as decisões no topo (D372) e o T5 espera a linha lá. Fica em "Decisões em aberto". |
| 🟢 | `src/features/review/useWeeklyReview.ts:30` | O tile "Decisões" da abertura conta só as decisões por taxa, porque a prévia usa notas vazias. Ao voltar da revisão para a abertura com gosto baixo já marcado, a abertura mostra um número menor que o bloco da revisão. | Nenhuma: é a D370, registrada na spec e no `docs/SCREENS.md`. |
| 🟢 | `src/engine/progression/choices.ts:80` | Uma troca escolhida e depois descartada (a nota de gosto subiu e a decisão sumiu) continua na sessão e volta se a nota baixar de novo. | Nenhuma: o comportamento já existia com os chips (`reviewChoicesOf` descarta a decisão que o resultado não oferece). Na tela nova o card mostra "Sua escolha: …" quando ela volta, então a pessoa vê. |
| 🟢 | `app/review/result.tsx:146`, `src/features/review/DecisionList.tsx:78`, `ReviewQuestCard.tsx:107`, `SceneStrip.tsx:39` | Espaçamentos como `space[1] + 2` (6) e `space[3] + 2` (14) fogem dos passos de 4 do `AGENTS.md`. | Nenhuma: o repo já usa esse padrão em 10 lugares (`OptionRow`, `QuestCard` e outros), e as medidas seguem o artboard. Trocar só aqui deixaria a revisão diferente do resto. |
| 🟢 | `src/ui/components/CelebrationScreen.tsx:85` | O `onLayout` do hero roda e guarda o tamanho mesmo sem `hero` (é o caso da abertura da revisão). Uma renderização a mais por layout. | Nenhuma: código da `celebrations`, custo desprezível. |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| ✅ | `src/engine/progression/choices.ts:21-30` | R224 pura: percorre `result.quests` em ordem, sem relógio nem ordem de chave de objeto. `low_liking` só sai quando há `swapOptions` sem `askToChange`; pela leitura de `review.ts:253-270`, `swapOptions` só fica preenchido com `likesLittle` ou `askToChange`, então o motivo bate com a regra. Origem no plano (§4.1): `PRODUCT-SPEC.md` § Progressão e § Recursos extras, R106 e R168. Sem constante nova. | - |
| ✅ | `src/engine/__tests__/weeklyReview.test.ts:586` | Bloco "decisões da revisão (R224)" com os 7 casos do §7 do plano, nomeado pela regra. O comentário do caso da última semana explica a fixture sem citar o fluxo. | - |
| ✅ | Q129 a Q132 | Nenhuma entrou como regra nova no motor. As quatro estão em "Perguntas em aberto" do plano, com a opção adotada, e cada uma tem um ponto único no código: Q129 em `pending.canDefer` (`app/review/index.tsx`), Q130 em `review.decisionSheet.pauseDetail`, Q131 na ausência do tile de XP (`result.tsx`), Q132 nas opções de `DecisionSheet.tsx:63-76`. | - |
| ✅ | `src/ui/components/{StatTile,OptionRow,CelebrationScreen}.tsx` | Props novas opcionais e aditivas. Sem `afterAction`, o `CelebrationScreen` põe o botão sozinho numa `View`, e as três celebrações ficam como estavam. `tone` padrão `"default"` nos dois componentes. | - |
| ✅ | `src/ui/components/SceneStrip.tsx` | Faixa com `minHeight` (desvio 4 do handoff, com comentário que explica o porquê), superfície lisa sem imagem ou com falha, reexportada em `src/ui/index.ts`. | - |
| ✅ | `src/features/review/DecisionSheet.tsx` | As opções seguem o que o motor aceita: pausar e remover só em `low_rate` (`choices.ts:83-86`); troca tomada desabilitada via `swapOptionsFor`, que mantém a escolha da própria quest (`choices.ts:50-52`), então a troca já escolhida continua marcável. | - |
| ✅ | `app/review/result.tsx:43` | Com `busy` o `prompt` vira `null` e a folha fecha; linhas, escalas e sugestão recebem `disabled`. | - |
| ✅ | `src/features/review/useWeeklyReview.ts`, `useReviewResult.ts` | A tela não lê o Zustand: notas e `setNote` vêm do `useReviewResult`. `start()` mantém notas e escolhas na mesma semana (`state/review.ts:46-52`), então voltar para a abertura e entrar de novo preserva tudo. | - |
| ✅ | i18n | Chaves novas nos dois idiomas, com a mesma estrutura; plural `label_one`/`label_other`. As removidas não têm mais uso (`rg` sem resultado em `src` e `app`). Traduções conferidas. | - |
| ✅ | `app/(onboarding)/welcome.tsx:65` | A legenda passou para `afterAction`, abaixo de "Começar", como pedia a Q123 (b). Texto igual. | - |
| ✅ | camadas, comentários, módulos nativos | Nenhuma regra na tela, nenhum SQL, HealthKit ou hex fora do lugar. Nenhum comentário novo cita plano, handoff ou ID do fluxo. Nenhuma dependência nova. | - |
| ✅ | `docs/PENDING.md:254` | P19 em "Aberto", no formato do arquivo (ação, origem, quando, por quê, como, passos numerados), sem backup nem reinstalação, como os vizinhos. | - |
| ✅ | `docs/SCREENS.md`, `AGENTS.md` | `ReviewIntro`, `WeeklyReview` e `LowQuest` com as rotas novas; `SceneStrip`, `tone="accent"`, `tone="danger"` e `afterAction` no § Design system. | - |
| ✅ | `src/features/review/useSaveReview.ts:47` | A `/code-review` apontou erro na tela se `celebrateReview` falhar depois de gravar. A leitura descarta: `celebrateReview` engole a própria falha (revisão da `celebrations`, linha 43). O arquivo fica fora do diff desta feature (D387). | - |

**Corte mínimo da spec.** Os quatro itens entraram: abertura com semana, conclusão e decisões; quest com faixa,
conclusão, resultado e notas; decisão no topo abrindo a folha; escolha visível no card. Divergências do artboard
registradas no plano: adiar só no dia seguinte (Q129), pausa sem volta prometida (Q130), sem tile de XP (Q131),
pausar e remover lado a lado (Q132).

## Correções aplicadas

- `app/review/index.tsx`: "Começar a revisão" ignora um segundo toque dentro de `REPEAT_PRESS_GUARD_MS`.
- `app/review/result.tsx`: "Confirmar revisão" ignora toques nos primeiros `REPEAT_PRESS_GUARD_MS` depois de a tela
  montar, com um comentário que explica o porquê.

## Raio de impacto

- `CelebrationScreen` (`afterAction`): usado por `DayCompleteView`, `LevelUpView`, `GraduationView`, boas-vindas e
  abertura da revisão. Só as duas últimas passam a prop.
- `StatTile` (`tone="accent"`): usado na tela da quest, no histórico, nas celebrações e na revisão. Só a abertura da
  revisão usa o tom novo.
- `OptionRow` (`tone`): usado no `EnergySheet`, no `SkipSheet` e na `DecisionSheet`. Só "Remover do plano" usa
  `danger`.
- `src/engine/progression/index.ts`: três exports novos, nada removido.
- `useWeeklyReview` perdeu `notes` e `setNote`; o único consumidor é `app/review/index.tsx`.
- `review.*` do i18n: chaves removidas sem consumidor; `engineKeys` e paridade rodam no `/test`.

## Verificar no `/test`

Afirmações do handoff que a leitura não confirma, mais o que o próprio handoff deixou para o `/test`. Os repros são os
critérios T1 a T11 do plano.

1. Trava de toque duplo, depois da correção. Repro: revisão pendente no Dia 9 (sem "Agora não"), 390 × 844, dois
   cliques em "Começar a revisão" com 100 ms de intervalo (também 40, 250 e 400 ms): abre a revisão uma vez e nada é
   gravado; voltar leva à abertura. Meio segundo depois de abrir, "Confirmar revisão" grava normalmente.
2. Cor dos tiles: decisões em laranja com valor maior que 0 e neutro com 0; bônus dourado quando há bônus. Repro: T1 e
   T4, lendo o `color` calculado do valor.
3. T2: no Dia 9, sem "Agora não" e sem o aviso.
4. T5: a decisão por gosto aparece e some ao vivo com a nota; a folha mostra só trocas e "Manter como está". Anotar
   se a linha nova no topo fica fora da vista quando a nota é dada num card mais abaixo (achado 🟡 acima).
5. T6: véu e Esc fecham a folha sem mudar a escolha; "Manter como está" volta para manter.
6. T7: troca tomada desabilitada com "Já escolhida em outra troca ou na sugestão."
7. T8: corpo de última semana na abertura e folha sem trocas na semana 10.
8. T9: linhas, escalas e sugestão desabilitadas durante a gravação; a folha não abre.
9. T10: a graduação continua abrindo "Hábito formado" depois de confirmar.
10. T11: 375 × 667 nos dois idiomas, três tiles numa linha, a abertura rolando até "Agora não", a folha rolando até
    "Manter como está"; nome longo de quest na faixa do card (desvio 4).
11. Voltar da revisão para a abertura e entrar de novo mantém notas e escolhas.
12. pt-BR inteiro (o smoke do `/develop` só viu en).
13. Boas-vindas: a legenda aparece abaixo de "Começar" nos dois tamanhos, e a trava do O1 continua valendo.
14. Comparação visual com os artboards `ReviewIntro`, `WeeklyReview` e `LowQuest`, com as diferenças em texto no
    `report.md`.

Só no iPhone, na P19 e como 🔒 no `/test`: faixa e cena atrás da barra de status, `Modal` nativo da folha, VoiceOver
nas linhas e nas opções, "Reduzir movimento" na entrada da folha.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R224 (`decisionPrompts`) | fechada: 7 casos em `weeklyReview.test.ts` |
| Paridade e `engineKeys` com as chaves novas e removidas | fechada: testes existentes (o `/test` roda) |
| Trava de toque duplo da revisão | fora de escopo: telas não têm teste unitário na v1; coberta pelo item 1 |
| `DecisionList`, `DecisionSheet`, `ReviewQuestCard`, `SceneStrip` | fora de escopo: componentes de tela; cobertos por T1 a T11 |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem, e a feature não muda regra |

## Decisões em aberto

- **Decisão por gosto longe do card.** Recomendação: no `ReviewQuestCard`, quando a quest tiver decisão pendente e a
  escolha for "manter", mostrar uma linha "Decidir ›" que abre a mesma folha. Muda o layout do artboard, então fica
  para o usuário depois do `/test`.
- **Q129 a Q132** continuam como o plano adotou: (a), (a), (a), (a).
- **Q123 da `onboarding-polish`** resolvida pela (b) nesta feature; a revisão dela recomendava isso.
- **Numeração dos planos seguintes.** A Q140, a D400 e a D401 aparecem com sentidos diferentes nos planos da
  `insight-profile-polish` e da `settings-polish`. Recomendação: o `/develop` da segunda das duas renumera.
- Renomear a branch para `feat/v1-screens-visual` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: saída 0, "Checked 372 files … No fixes applied."
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Consolidado para o working tree inteiro: auditoria do backlog, `quest-card-scenes`, `today-visual`, `quest-detail`,
`celebrations`, `onboarding-polish`, `review-polish` e os planos da `insight-profile-polish` e da `settings-polish`.
Substitui o plano de 42 commits da revisão da `onboarding-polish`. Arquivo que leva mais de uma feature fica num
commit só, o mais cedo que precisa dele, e a mensagem diz isso; separar exigiria `git add -p`.

Mudanças em relação ao plano anterior:

- Entram o 3 (motor R224), o 14 (`SceneStrip`), o 31 (abertura da revisão) e o 32 (tela única da revisão).
- O antigo 40 (`docs(features): review-polish plan`) vira o 44, com plano, handoff, revisão e `STATE.md`.
- Ganham a parte da `review-polish` no corpo da mensagem: 2 (`progression/index.ts`), 8 (`tokens.ts`), 9
  (`OptionRow`), 10 (`StatTile`, `src/ui/index.ts`), 11 (`CelebrationScreen`), 26 (`welcome.tsx`), 33 (dicionários),
  34 (`AGENTS.md`), 35 (`docs/PENDING.md`) e 36 (`docs/SCREENS.md`).
- Os demais só mudam de número.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). O `typecheck` fica vermelho do
commit 2 ao 3 (o `index.ts` exporta `decisionPrompts` antes de ele existir) e do 8 ao 33 (props novas, imports de
módulos que chegam depois, chaves de i18n que só chegam no 33); entre o 15 e o 18 o teste do registro de cenas também.
O estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, remoção de `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` (corpo: `types.ts` também traz os tipos da tela da quest; `index.ts` também exporta as decisões da revisão do commit 3) | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/progression/board.ts`, `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 3 | `feat(engine): list the quests a weekly review asks the person to decide about` | `src/engine/progression/choices.ts`, `src/engine/__tests__/weeklyReview.test.ts` |
| 4 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` (corpo: `constants.ts` também traz `LEVEL_TIER_START_LEVELS`, usada no commit 5) | `src/engine/constants.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` |
| 5 | `feat(engine): level tiers and celebration events` | `src/engine/xp/level.ts`, `src/engine/xp/xp.ts`, `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/celebrations.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 6 | `feat(data): remember the check-in day and the celebrations already shown` (corpo: duas features) | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 7 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 8 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` (corpo: as seis features; `tokens.ts` leva também o hero da tela da quest, os tokens das celebrações, os das telas de apresentação, a trava de toque repetido e as medidas da revisão; `Scene.tsx` leva o fundo das celebrações, o `defaultSource` do `SceneBackdrop` e o `veilStops` exportado) | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx` |
| 9 | `feat(ui): bottom sheet, option row, pill, notice and chain card` (corpo: o `ChainCard` já repassa o toque que abre a quest; o `Button` ganha a variante dourada das celebrações; o `OptionRow` ganha o tom de perigo da revisão) | `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/icons/TodayIcons.tsx` |
| 10 | `feat(ui): hero screen, month calendar grid and icon button over a scene` (corpo: o `StatTile` ganha o ícone das celebrações e o tom de destaque da revisão; o `index.ts` exporta o que as seis features criaram) | `src/ui/components/HeroScreen.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/components/CalendarGrid.tsx`, `src/ui/index.ts` |
| 11 | `feat(ui): celebration screen, glow, pop-in, level bar and cropped image` (corpo: o `CelebrationScreen` aceita algo abaixo do botão, usado pela revisão e pelas boas-vindas) | `src/ui/components/CelebrationScreen.tsx`, `src/ui/components/CelebrationGlow.tsx`, `src/ui/components/CroppedImage.tsx`, `src/ui/components/LevelBar.tsx`, `src/ui/components/PopIn.tsx`, `src/ui/components/ProgressBar.tsx` |
| 12 | `feat(ui): remount only the screen content on a key change and center short content` | `src/ui/components/Screen.tsx` |
| 13 | `feat(ui): sky scene, floating character figure and icon tile for intro screens` | `src/ui/components/SceneSky.tsx`, `src/ui/components/CharacterFigure.tsx`, `src/ui/components/IconTile.tsx`, `src/ui/icons/OnboardingIcons.tsx` |
| 14 | `feat(ui): scene strip across the top of a card` | `src/ui/components/SceneStrip.tsx` |
| 15 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 16 | `feat(assets): add the celebration scene and the character sheet` | `assets/illustrations/extras/celebration.webp`, `assets/illustrations/extras/character_sheet.webp` |
| 17 | `docs(assets): switch quest scenes to 3:2 with a focus point and add the extras folder` | `assets/README.md` |
| 18 | `feat(app): link the scenes, their focus points and the celebration art` (corpo: duas features) | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 19 | `feat(app): energy check-in and skip in bottom sheets` (corpo: o convite espera a fila de celebrações esvaziar) | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `src/features/today/EnergyCheckin.tsx` e `src/features/today/SkipReasonPicker.tsx` |
| 20 | `feat(app): celebrate a completion before the quest moves to done` (corpo: `useQuestActions` também enfileira as celebrações depois de gravar) | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts` |
| 21 | `feat(app): Today in the prototype layout with full-scene quest cards` (corpo: quatro features; o toque no texto do card abre a tela da quest; sem programa, a Hoje volta pela entrada, que decide entre boas-vindas e pergunta) | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 22 | `feat(app): quest screen and quest history` (corpo: `app/_layout.tsx` também monta o host das celebrações) | `app/_layout.tsx`, `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailActions.ts`, `src/features/quest/useQuestHistory.ts`, `src/features/quest/useQuestDetailText.ts`, `src/features/quest/leave.ts`, `src/features/quest/QuestDetailTiles.tsx`, `src/features/quest/RecentDays.tsx`, `src/features/quest/QuestMonthCard.tsx`, `src/features/quest/QuestWeekGoals.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` |
| 23 | `feat(app): Insight links each quest to its history` | `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, remoção de `src/features/insight/QuestHistory.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts` |
| 24 | `feat(app): queue the celebrations of a completion or a review, once each` | `src/state/celebrations.ts`, `src/state/__tests__/celebrations.test.ts`, `src/features/celebrations/marks.ts`, `src/features/celebrations/celebrateCompletion.ts`, `src/features/celebrations/celebrateReview.ts`, `src/features/celebrations/__tests__/marks.test.ts`, `src/features/celebrations/__tests__/celebrate.test.ts`, `src/features/review/useSaveReview.ts` |
| 25 | `feat(app): day complete, level up and habit formed screens` | `src/features/celebrations/CelebrationHost.tsx`, `src/features/celebrations/DayCompleteView.tsx`, `src/features/celebrations/LevelUpView.tsx`, `src/features/celebrations/GraduationView.tsx`, `src/features/celebrations/AttributeRow.tsx`, `src/features/celebrations/useCelebrationText.ts` |
| 26 | `refactor(app): share the reminder permission request between Settings and the onboarding` | `src/features/reminders/askReminderPermission.ts`, `src/features/reminders/__tests__/askReminderPermission.test.ts`, `src/features/reminders/useReminderSettings.ts` |
| 27 | `feat(app): open the first use and the questionnaire retake on a welcome screen` (corpo: com rascunho e sem programa, a entrada retoma a pergunta; um segundo toque rápido em "Começar" é ignorado; a legenda fica abaixo do botão) | `app/(onboarding)/welcome.tsx`, `app/index.tsx`, `src/features/onboarding/entryRoute.ts`, `src/features/onboarding/__tests__/entryRoute.test.ts`, `src/features/onboarding/welcomeArt.ts`, `src/features/onboarding/__tests__/welcomeArt.test.ts`, `src/features/onboarding/useOnboardingGate.ts`, `src/features/backup/useRedoQuestionnaire.ts` |
| 28 | `fix(app): keep the onboarding backdrop between questions and while a route loads` (corpo: o `plan-review.tsx` usa o mesmo carregamento e entra no commit 29; "Restaurar um backup" ignora o segundo toque de um toque duplo em "Começar") | `src/features/onboarding/OnboardingLoading.tsx`, `app/(onboarding)/questions.tsx`, `app/(onboarding)/result.tsx`, `app/(onboarding)/if-then.tsx` |
| 29 | `feat(app): explain the reminders and ask for them after confirming the plan` (corpo: só com a permissão ainda não pedida; `plan-review.tsx` também troca o carregamento pelo do commit 28) | `app/(onboarding)/reminders.tsx`, `app/(onboarding)/_layout.tsx`, `app/(onboarding)/plan-review.tsx`, `src/features/onboarding/afterOnboarding.ts`, `src/features/onboarding/__tests__/afterOnboarding.test.ts`, `src/features/reminders/useReminderPrompt.ts`, `src/features/reminders/ReminderIntroCard.tsx` |
| 30 | `feat(app): say Apple Health can be connected later when there is no data` | `app/(onboarding)/health.tsx` |
| 31 | `feat(app): open the weekly review on its own intro screen` (corpo: um segundo toque rápido em "Começar a revisão" é ignorado) | `app/review/index.tsx`, `src/features/review/useWeeklyReview.ts`, `src/features/review/reviewScene.ts` |
| 32 | `feat(app): rate and decide each quest on a single review screen` (corpo: "Confirmar" ignora toques logo depois de a tela abrir) | `app/review/result.tsx`, `src/features/review/ReviewBand.tsx`, `src/features/review/ReviewQuestCard.tsx`, `src/features/review/DecisionList.tsx`, `src/features/review/DecisionSheet.tsx`, `src/features/review/useReviewResult.ts`, `src/features/review/useReviewText.ts`, remoção de `src/features/review/ReviewNotesCard.tsx` e `src/features/review/ReviewResultCard.tsx` |
| 33 | `feat(i18n): Today, sheets, quest card, quest screen, celebration, onboarding and weekly review texts` (corpo: as seis features; `welcome.*`, `notifPermission.*` e `healthRead.noData.*` são da `onboarding-polish`; `review.opening`, `week`, `card`, `decisions` e `decisionSheet` são da `review-polish`, que também tira as chaves sem uso) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/__tests__/onboardingTexts.test.ts` |
| 34 | `docs(claude): list the scene, Today, quest screen, celebration, intro screen and review components of the design system` | `AGENTS.md` |
| 35 | `docs(docs): add the Expo Go checks for the new Today, the quest screen, the celebrations, the welcome and the review to pending items` | `docs/PENDING.md` |
| 36 | `docs(docs): add the quest screen, its history, the celebrations, the welcome, the reminder prompt and the new review to the screen inventory` | `docs/SCREENS.md` |
| 37 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 38 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}.md` + `docs/features/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}/spec.md` |
| 39 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 40 | `docs(features): today-visual` | `docs/features/today-visual/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 41 | `docs(features): quest-detail` | `docs/features/quest-detail/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 42 | `docs(features): celebrations` | `docs/features/celebrations/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 43 | `docs(features): onboarding-polish` | `docs/features/onboarding-polish/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 44 | `docs(features): review-polish` | `docs/features/review-polish/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` (e `test/criterios-aceite.md` e `test/report.md`, se o `/test` rodar antes do commit) |
| 45 | `docs(features): insight-profile-polish plan` (provisório) | `docs/features/insight-profile-polish/STATE.md`, `docs/features/insight-profile-polish/analyze/plan.md` |
| 46 | `docs(features): settings-polish plan` (provisório) | `docs/features/settings-polish/STATE.md`, `docs/features/settings-polish/analyze/plan.md` |

Conferência: os 264 caminhos de `git status --porcelain -uall` caem cada um em exatamente um commit, conferido por
script com este arquivo já gravado. Nenhum caminho de `test/e2e/` aparece: o `.gitignore` descarta os screenshots. Se
algum planejador mexer de novo em `specs/*-polish.md` antes do commit 37, essas mudanças vão junto com a auditoria;
conferir o diff desses arquivos antes de commitar. Varri os artefatos dos commits 38 a 46: nenhum token, senha ou dado
de saúde real.

Título de PR sugerido: `feat(app): Today in the prototype visual, the quest screen, the celebrations, the welcome and
the new weekly review`.

Commits realizados: _(o orquestrador preenche)_
