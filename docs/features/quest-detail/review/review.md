# Revisão: quest-detail

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o código da `quest-detail`
(motor `insight`, `src/ui`, rotas `app/quest`, `src/features/quest`, Insight, i18n, `AGENTS.md`, `docs/SCREENS.md`,
`docs/PENDING.md`) e os pontos em que ela mexeu em arquivos da `quest-card-scenes` e da `today-visual` (`types.ts`,
`tokens.ts`, `Scene.tsx`, `QuestControls.tsx`, `QuestCard.tsx`, `ChainCard.tsx`, `index.ts`, `today.tsx`,
`TodayQuestList.tsx`, `pt-BR.ts`, `en.ts`). As duas features anteriores já têm revisão própria em
`docs/features/{quest-card-scenes,today-visual}/review/review.md`. A auditoria do backlog entra só no plano de
commits. Nenhum commit foi feito.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`HEAD` e `origin/main` no mesmo commit) |
| Proposta | `feat/v1-screens-visual`. O working tree junta três features e toca engine, data, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. Substitui a proposta `feat/today-visual` da revisão anterior, porque agora saem juntas a Hoje nova e a tela da quest. |
| Ação nesta rodada | nenhuma. O Conductor não deixa criar nem renomear branch sem pedido do usuário; a troca fica para o relatório final. |

## Achados

Severidades do `docs/review-checklist.md` § 8. Nada bloqueante. O D1 veio do `/test` (rodada 1) e foi corrigido
na volta ao `/review`, junto com duas observações baixas do QA.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `src/features/quest/QuestDetailTiles.tsx:22`, `src/ui/components/StatTile.tsx:24` | D1 do `/test`: o primeiro tile cortava a meta do dia ("One glass …", "Stay withi…" em en a 390 pt; "Ficar dentr…" em pt-BR a 375 pt; "até 240 …" em pt-BR a 390 pt). O tile tinha cerca de 88 pt de largura, valor em Unbounded 18 limitado a 2 linhas, e a D310 põe a versão mínima por extenso nas semanas 1 a 3. A mais longa tem 46 caracteres ("Escrever em 1 frase o que importa nesta semana"). Na largura de um terço nem tirar o limite resolve: a palavra quebra no meio. | Corrigido: o tile do dia ocupa uma linha inteira, e "Semana N" e "Vale/Ganho" dividem a linha de baixo. O `StatTile` volta a não limitar linhas, como no `main`, então o valor quebra em vez de cortar. Desvio do artboard (três tiles numa linha), que mostra só um número ("15"), algo que a D310 já tinha trocado por texto. `AGENTS.md` atualizado. |
| 🟢 | `src/features/quest/useQuestDetailText.ts:110` | Observação do QA: o rótulo lido da linha da semana atual não dizia "em andamento", que só aparecia na tela. | Corrigido: chave `quest.history.weekA11yInProgress` nos dois idiomas. |
| 🟢 | `src/i18n/en.ts:303` | Observação do QA: en dizia "Show the history of …" no Insight e "See the history of …" no detalhe. | Corrigido: `insight.history.pickA11y` em en passa a "See the history of {{quest}}". pt-BR já era igual nos dois. |
| 🟢 | `app/quest/[questId]/index.tsx:159` | Observação do QA: o "Concluir" tem 44 pt (`MIN_TOUCH_SIZE`, altura de todo `Button`) e o artboard pede 48. | Nenhuma: mudar exige prop nova ou mudar todos os botões do app. Ver "Decisões em aberto". |
| 🟢 | `src/features/quest/useQuestDetailText.ts:112` | O rótulo de acessibilidade da meta por semana juntava meta e frequência com `", "` escrito no código (checklist § 5, nada de texto solto). | Corrigido: chave `quest.history.goalWithFrequency` nos dois idiomas. O texto lido não muda. |
| 🟢 | `AGENTS.md:155-165` | A entrada do `HeroScreen` deixou uma linha curta, e a do `QuestPressArea` passou da largura das outras. | Reflow, sem mudar o texto. |
| 🟡 | `app/quest/[questId]/index.tsx:252` | Mais um `space[1] + 2` (6 pt, gap do título), fora dos passos de 4 do `tokens.ts`. É o mesmo padrão dos oito casos da `today-visual`. | Nenhuma nesta rodada. Entra na decisão em aberto dos espaçamentos, que passa a ter nove lugares. |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| ✅ | `src/engine/insight/quest.ts`, `calendar.ts:81-136`, `rates.ts:85` | Motor puro: sem `Date.now()`, `new Date()` ou `Math.random()`; `today`, `date` e `priorCompletions` chegam por parâmetro. Só importa `progression` e `xp`, que não importam `insight`. | - |
| ✅ | `src/engine/constants.ts:262-265` | `RECENT_QUEST_DAYS` e `MONTH_FIRST_WEEKDAY` com nome e origem no plano (spec e artboard). `DAYS_TO_NEXT_MONTH` em `calendar.ts:74` é aritmética de calendário com o porquê no comentário, não regra de produto. | - |
| ✅ | R211 a R217 | Cada regra tem origem no plano (§ 5) e um `describe` nomeado em `questScreens.test.ts`, com limites (Dia 1, Dia 3, depois do Dia 66, semana sem revisão, quest trocada e graduada) e entrada inválida com `INVALID_PROGRESS_INPUT`. | - |
| ✅ | `src/engine/insight/quest.ts:66-74` | O XP do tile usa a mesma regra do `planCompletion` (`xp/edit.ts:104`): `difficultMinimal` antes de concluir, o `doneMinimal` gravado depois, e `priorCompletions` de `countBefore` do mesmo dia. | - |
| ✅ | `src/engine/insight/calendar.ts:100-102` | `nextMonth` soma 32 dias ao dia 1: cai sempre no mês seguinte, porque nenhum mês passa de 31 dias e o seguinte tem pelo menos 28. Não pula fevereiro. | - |
| ✅ | `src/features/quest/useQuestDetail.ts:33-37` | Data malformada e quest fora do programa viram `not_found` antes de chegar ao motor; o `isLocalDate` é o mesmo do `validateLocalDate`, então `2026-13-40` não cai em `BootError`. | - |
| ✅ | `src/features/quest/useQuestDetailActions.ts:40-53` | Gravação que termina depois de desmontar não navega; o temporizador do "+XP" é limpo ao desmontar. Botões com `busy` (gravando ou comemorando). Dois toques ficam presos no `savingRef` do `useQuestActions`. | - |
| ✅ | `src/features/today/TodayQuestList.tsx:93-99` | Com a Hoje gravando, o card não abre a tela da quest (D305). | - |
| ✅ | rotas `app/quest/**`, `app/(tabs)/insight.tsx` | Rotas finas: nenhum cálculo de XP, meta, taxa ou streak; dados pelos hooks; nada de `src/data` importado em `app/`. Estados de carga, erro (`errors.<code>`), não encontrado e conteúdo. | - |
| ✅ | `Pressable` novos | `HistoryLink`, `QuestHistoryLinks` e o bloco de texto do card com `role`/`accessibilityRole` e rótulo traduzido; altura mínima `MIN_TOUCH_SIZE`. | - |
| ✅ | `src/ui/components/{CalendarGrid,IconButton,StatTile}.tsx` | Cores e medidas por token; o tom de "sem quest" sai de `withOpacity`, sem hex novo. `IconButton` sem `backdrop` e `StatTile` sem `tone` ficam como antes para `DayNavigator`, `AnchorTimeList` e `ProfileStats`. | - |
| ✅ | i18n | Chaves novas nos dois idiomas, traduções conferidas. Nenhuma das chaves removidas de `insight.history.*` é lida (`rg`). | - |
| ✅ | comentários | Os comentários novos explicam um porquê e não citam o fluxo. | - |
| ✅ | módulos nativos | Nenhuma dependência nova. | - |
| ✅ | `docs/PENDING.md:195` | P16 em "Aberto", no formato do arquivo (ação, origem, quando, por quê, como), com os 8 passos do plano. | - |

A skill `/code-review` (nível baixo) não apontou nada. Ela levantou uma dúvida sobre o `nextMonth` pular fevereiro, que
a leitura descarta (linha acima).

**Corte mínimo da spec.** Os quatro itens entraram. Divergências registradas no plano: o toque abre pelo bloco de
texto inteiro e não só pelo nome (D304, Q111); título em 24 pt (D308); selo "N seguidas" em vez de "N dias" (D318);
sem a semana seguinte projetada no histórico (D321, Q110); Insight com lista de links no lugar do calendário (D322).

## Correções aplicadas

- `src/features/quest/useQuestDetailText.ts`: o rótulo de acessibilidade da meta por semana passa pela chave nova.
- `src/i18n/pt-BR.ts` e `src/i18n/en.ts`: `quest.history.goalWithFrequency`.
- `AGENTS.md`: reflow de duas linhas do § Design system.
- D1: `src/features/quest/QuestDetailTiles.tsx` põe o tile do dia numa linha própria; `src/ui/components/StatTile.tsx`
  deixa de limitar o valor a 2 linhas; `AGENTS.md` tira o "valor em até duas linhas" do `StatTile`.
- `src/features/quest/useQuestDetailText.ts` e `src/i18n/{pt-BR,en}.ts`: "em andamento" no rótulo lido da semana atual.
- `src/i18n/en.ts`: "See the history of …" também no Insight.

## Raio de impacto

- `CalendarGrid`: depois da saída do `QuestHistory.tsx` do Insight, só `RecentDays` e `QuestMonthCard` usam a grade.
  `CalendarCell` com `size` segue na legenda (`ChartLegend`), agora com feita laranja e falta tracejada.
- `StatTile` (`tone` opcional; sem limite de linhas, como no `main`): também em `ProfileStats` e no histórico da
  quest, com valores curtos.
- `IconButton` (`backdrop` opcional): também em `DayNavigator` e `AnchorTimeList`, sem mudança visual.
- `QuestPressArea`, `QuestCard` e `ChainCard` com `open` opcional: só a Hoje passa a prop.
- `relativeDay` exportado de `useSelectedDate.ts`: novo consumidor `useQuestDetail`.
- `InsightData` perdeu `startDate` e `calendars`; `InsightText` perdeu `weekdayLabels`, `weekRowLabel` e
  `weekRowA11y`. O `typecheck` passou, então nada mais lia esses campos.
- Tipos novos em `types.ts` sem mudar os existentes.

## Verificar no `/test`

Afirmações do handoff que a leitura do código não confirma. Repro nos critérios T1 a T14 do plano.

1. Toque curto no texto do card abre `/quest/<id>?date=` e toque longo abre só a `SkipSheet`, sem navegar (no web, o
   `Pressable` com `onPress` e `onLongPress` juntos). Repro: T2, nos dois cards e numa linha de `ChainCard`.
2. Concluir: "+XP" sobe sobre o botão por cerca de 700 ms com os botões desabilitados e a Hoje volta com a quest em
   Feitas; com "reduzir movimento", volta na hora. Repro: T3.
3. Tocar em voltar durante o "+XP" não navega duas vezes. Repro: T6.
4. Pular pela folha volta para a Hoje; "Fazer a versão mínima" segue o fluxo do Concluir; toque no véu fecha sem
   gravar. Repro: T4.
5. Desfazer e Desfazer pulo ficam na tela e recarregam. Repro: T5.
6. Ontem com "Pular" sem "hoje"; anteontem e amanhã sem rodapé e com "Só dá para mudar hoje e ontem.". Repro: T7.
7. Dia difícil fora das semanas 1 a 3 com "Vale +17 XP". Repro: T8.
8. Faixa de 7 dias numa quest de 3× ou 4× por semana: sem quest apagado, falta tracejada, feita laranja, hoje com borda
   creme; no Dia 3, quatro colunas vazias. Repro: T9.
9. Histórico: setas desabilitadas nas pontas, taxa igual a feitas/agendadas dos dias fechados, semana atual em
   laranja. Repro: T10.
10. Insight lista as quests e abre o histórico; voltar retorna ao Insight. Repro: T11.
11. Endereço inválido, quest ausente no dia e histórico aberto direto (sem histórico de navegação). Repro: T12.
12. Árvore de acessibilidade: dica no bloco de texto do card, tiles com "rótulo: valor", grupos das linhas do mês,
    cena fora da árvore. Repro: T13.
13. iPhone SE 375 × 667 e en: tiles sem corte, nome longo quebrando linha, `scrollWidth` igual à janela, iniciais
    "D S T Q Q S S" e "S M T W T F S". Repro: T14.
14. Cena ausente ou com falha de carga: topo liso na cor `surface` com o véu. Repro: bloquear `*.webp` antes de abrir.
15. D1, depois da correção: o tile do dia mostra a meta inteira, sem reticências, numa linha própria acima de "Semana
    N" e "Vale". Repro: abrir a tela de `water` e de `screen_time` nas semanas 1 a 3 (versão mínima por extenso) e de
    novo fora delas (meta "até 240 min"), em 375 × 667 e 390 × 844, pt-BR e en; conferir que o texto do valor no DOM é
    igual ao exibido e que nenhum elemento do tile tem `text-overflow: ellipsis` ativo. A linha de baixo continua com
    os dois tiles lado a lado e o `scrollWidth` igual à janela.
16. Linha da semana atual no histórico lida como "Semana N, em andamento: …". Repro: T13 na lista "Meta por semana".

O que só existe no iPhone fica na P16 e vira 🔒 no `/test`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R211 a R217 sem teste | fechada: 43 casos em `questScreens.test.ts`, um `describe` por regra |
| Textos dos tiles, dos dias e da meta por semana | fechada: `questDetailText.test.ts` |
| Rótulo de acessibilidade da meta por semana (`weekGoalA11y`) | fechada: caso "o leitor de tela ouve meta e frequência…" em `questDetailText.test.ts` |
| Rótulo lido da semana em andamento (`weekA11yInProgress`) | aberta, para o `/test`: um caso com `inProgress: true` em `questDetailText.test.ts` |
| Hooks de tela (`useQuestDetail`, `useQuestDetailActions`, `useQuestHistory`) | fora de escopo: hooks de tela não têm teste unitário na v1; cobertos por T3 a T12 |
| Componentes novos de `src/ui` | fora de escopo: vão para a passada do `/test` |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem, e a feature não muda regra de progressão |

## Decisões em aberto

- Espaçamentos `space[n] + 2`: agora nove lugares, com o gap do título da tela da quest. Recomendação: manter até o
  `/test` comparar com os artboards; se a regra dos passos de 4 tiver de valer sem exceção, arredondar numa rodada de
  polimento.
- "Concluir" com 48 pt, como no artboard. Recomendação: prop de altura no `Button` (ou token de botão primário)
  numa rodada de polimento, conferindo os outros artboards; não muda nesta feature.
- Renomear a branch para `feat/v1-screens-visual` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.
- Q105 a Q112 do plano continuam como estão.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: saída 0, "Checked 330 files … No fixes applied".
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Consolidado para o working tree inteiro: auditoria do backlog, `quest-card-scenes`, `today-visual` e `quest-detail`.
Substitui o plano de 19 commits da revisão da `today-visual`. Arquivos que levam mais de uma feature ficam num commit
só, e a mensagem diz isso; separar exigiria `git add -p`.

Mudanças em relação ao plano anterior: entram o commit 3 (motor da tela da quest), o 8 (componentes da tela da quest,
que também leva o `src/ui/index.ts`, antes no commit de sheets), o 15 (telas da quest), o 16 (Insight), o 20
(`docs/SCREENS.md`) e o 25 (artefatos da `quest-detail`). As mensagens dos commits 2, 6, 7, 14, 17, 18 e 19 dizem o
que da `quest-detail` vai junto.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). Do commit 6 ao 17 o `typecheck`
fica vermelho (props novas, imports removidos e chaves de i18n que só chegam no 17); entre os commits 9 e 11 o teste do
registro de cenas também. O estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, remoção de `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` (corpo: `types.ts` também traz os tipos da tela da quest) | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/progression/board.ts`, `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 3 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` | `src/engine/constants.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` |
| 4 | `feat(data): remember the day the check-in was offered` | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 5 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 6 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` (corpo: as três features; `tokens.ts` e `Scene.tsx` levam também o hero da tela da quest) | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx` |
| 7 | `feat(ui): bottom sheet, option row, pill, notice and chain card` (corpo: o `ChainCard` já repassa o toque que abre a quest) | `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/icons/TodayIcons.tsx` |
| 8 | `feat(ui): hero screen, month calendar grid and icon button over a scene` (corpo: o `index.ts` exporta o que as três features criaram) | `src/ui/components/HeroScreen.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/components/CalendarGrid.tsx`, `src/ui/index.ts` |
| 9 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 10 | `docs(assets): switch quest scenes to 3:2 with a focus point` | `assets/README.md` |
| 11 | `feat(app): link the scenes and their focus points` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 12 | `feat(app): energy check-in and skip in bottom sheets` | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `src/features/today/EnergyCheckin.tsx` e `src/features/today/SkipReasonPicker.tsx` |
| 13 | `feat(app): celebrate a completion before the quest moves to done` | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts` |
| 14 | `feat(app): Today in the prototype layout with full-scene quest cards` (corpo: as três features; o toque no texto do card abre a tela da quest) | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 15 | `feat(app): quest screen and quest history` | `app/_layout.tsx`, `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailActions.ts`, `src/features/quest/useQuestHistory.ts`, `src/features/quest/useQuestDetailText.ts`, `src/features/quest/leave.ts`, `src/features/quest/QuestDetailTiles.tsx`, `src/features/quest/RecentDays.tsx`, `src/features/quest/QuestMonthCard.tsx`, `src/features/quest/QuestWeekGoals.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` |
| 16 | `feat(app): Insight links each quest to its history` | `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, remoção de `src/features/insight/QuestHistory.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts` |
| 17 | `feat(i18n): Today, sheets, quest card and quest screen texts` (corpo: as três features) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 18 | `docs(claude): list the scene, Today and quest screen components of the design system` | `AGENTS.md` |
| 19 | `docs(docs): add the Expo Go checks for the new Today and the quest screen to pending items` | `docs/PENDING.md` |
| 20 | `docs(docs): add the quest screen and its history to the screen inventory` | `docs/SCREENS.md` |
| 21 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 22 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}.md` + `docs/features/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}/spec.md` |
| 23 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 24 | `docs(features): today-visual` | `docs/features/today-visual/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 25 | `docs(features): quest-detail` | `docs/features/quest-detail/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |

Conferência: dos 174 caminhos de `git status --porcelain -uall`, 172 caem cada um em exatamente um commit, conferido
por script depois da correção do D1. Os outros dois, `docs/features/celebrations/STATE.md` e
`docs/features/celebrations/analyze/plan.md`, são da próxima feature do ciclo, ainda em análise, e ficam fora deste
lote. O commit 19 leva também as notas "Conferido em 2026-11-11" da
auditoria no `docs/PENDING.md`. Os screenshots de `docs/features/*/test/e2e/` ficam de fora pelo `.gitignore`
(`.gitignore:43`). Varri os artefatos dos commits 22 a 25: nenhum token, senha ou dado de saúde real.

Título de PR sugerido: `feat(app): Today in the prototype visual and the quest screen`.

Commits realizados: _(o orquestrador preenche)_
