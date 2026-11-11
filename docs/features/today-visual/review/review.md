# Revisão: today-visual

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o código da
`today-visual` (motor, dados, `src/ui`, Hoje, i18n, `AGENTS.md`) e os pontos em que ela mexeu em arquivos da
`quest-card-scenes` (`QuestCard.tsx`, `Scene.tsx`, `tokens.ts`, `index.ts`, `today.tsx`, `useQuestText.ts`, `pt-BR.ts`,
`en.ts`). O resto da `quest-card-scenes` já tem revisão própria em `docs/features/quest-card-scenes/review/review.md`.
A auditoria do backlog (`specs/`, `docs/features/*/spec.md`) entra só no plano de commits. Nenhum commit foi feito.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`HEAD` e `origin/main` no mesmo commit) |
| Proposta | `feat/today-visual`. O working tree junta as duas features e toca engine, data, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. Substitui a proposta `feat/quest-card-scenes` da revisão anterior, porque os commits das duas features saem juntos. |
| Ação nesta rodada | nenhuma. O Conductor não deixa criar nem renomear branch sem pedido do usuário; a troca fica para o relatório final. |

## Achados

Severidades do `docs/review-checklist.md` § 8.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `app/(tabs)/today.tsx:86` | Durante os 700 ms da subida do "+XP", o botão "Fazer a versão mínima agora" do aviso de resgate continuava ativo: a gravação já tinha terminado e o quadro só recarrega no fim da animação. Um segundo toque rodava `complete` de novo; o repositório trata o conflito, mas a animação era cortada e a Hoje recarregava na hora. O check do card já ficava desabilitado nesse intervalo. | Corrigido: a quest que está comemorando sai da lista de resgate, então o aviso some no toque. |
| 🟡 | `src/ui/components/Sheet.tsx:50-80` | Achado E1 do `/test` (rodada 1): no navegador a folha não animava a entrada. Ela ficava em opacidade 0 e `translateY(40px)` por cerca de 500 ms e saltava para o fim, sem quadro intermediário (3 de 4 amostras). Nesse intervalo o véu, invisível, já recebia toques: na abertura automática, um toque gravava o convite do dia e a folha não voltava. Causa, pela leitura de `react-native-web`: o `Animated.timing` marca o início com `Date.now()` no `start()` e, a cada quadro, salta para o fim quando o tempo passou da duração (`TimingAnimation.js`, `onUpdate`). A folha chamava `start()` no `useLayoutEffect`, antes do primeiro quadro da folha recém-montada; esse quadro demorou mais que os 350 ms da entrada. A hipótese do QA, de que o portal do `Modal` monta os filhos num efeito, não se confirma: `ModalPortal.js` cria o nó durante a renderização, e o `Animated.View` se liga ao valor no próprio `useLayoutEffect`, antes do da folha. No iOS a leitura não confirma o defeito: o driver nativo roda a animação com relógio próprio, então o salto pode ser só do navegador. A correção vale nas duas plataformas mesmo assim, porque toque em véu ou botão ainda invisível é risco em qualquer uma. | Corrigido: a entrada começa dois quadros depois da montagem, quando o primeiro quadro já está na tela, e a folha inteira ignora toques (`pointerEvents: "none"`) até a entrada terminar. Esc e o gesto de escape do VoiceOver continuam fechando. Com "reduzir movimento", a folha aceita toques na hora. No iOS o custo são cerca de 33 ms a mais antes de começar e 350 ms sem aceitar toque. |
| 🟡 | `docs/PENDING.md` | A P15 do plano não estava no arquivo. O passo 4 da P14 descrevia o seletor de motivo embaixo do card, que esta feature trocou pela folha. | P15 copiada para "Aberto"; passo 4 da P14 reescrito para a folha. |
| 🟡 | `src/ui/components/Sheet.tsx:120`, `Pill.tsx:68`, `Notice.tsx:98`, `OptionRow.tsx:71`, `ChainCard.tsx:86`, `src/features/today/EnergySheet.tsx:78`, `SkipSheet.tsx:91`, `src/features/backup/BackupReminder.tsx:40` | Oito espaçamentos `space[n] + 2` (6, 10 e 14 pt), fora dos passos de 4 do `tokens.ts`. São medidas do protótipo e não existiam no `main`. | Nenhuma nesta rodada: levar para a grade muda o visual que o `/test` vai comparar com os artboards. Ver "Decisões em aberto". |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| 🟢 | `src/features/backup/BackupReminder.tsx:22` | `Pressable` do link "Fazer backup" sem `accessibilityLabel` (checklist § 4). | Corrigido: rótulo traduzido `today.backupReminder.open`. |
| 🟢 | `src/ui/components/QuestCard.tsx:20` | Reexportava `QuestCardCheck` e `QuestCardLongPress` de `QuestControls`. Ninguém importava esses tipos dali, e o `src/ui/index.ts` já exporta `QuestControls`. | Linha removida. |
| 🟢 | `AGENTS.md:147` | Uma linha do § Design system passava da largura das outras. | Reflow, sem mudar o texto. |
| 🟢 | `src/features/today/TodayHeader.tsx:36` | O selo de streak mostra `String(overallStreak)` sem formatar o número. O valor não passa de 66, então nunca precisa de separador. | Nenhuma. |
| ✅ | `src/engine/progression/board.ts:89-97` | R209: só em hoje (`access === "today"`), só quests em A fazer, na ordem do plano, com a mesma `rescueStartsOn` dos lembretes. Origem no plano (§ Resgate, KB-7), constante `RESCUE_AFTER_MISSES`, 8 testes nomeados. | - |
| ✅ | `src/engine/progression/access.ts:43-51` | R210: compara `today` recebido por parâmetro, sem relógio. 6 testes nomeados. | - |
| ✅ | `src/engine/progression/rescue.ts:55` | `rescueStartsOn` mudou de arquivo com o corpo idêntico (diff conferido linha a linha). `progression` não passa a importar `reminders`. | - |
| ✅ | `src/data/repositories/SettingsRepository.ts:8` | Chave nova sem migration; fora de `BACKUP_SETTINGS_KEYS` (`src/data/backup/schema.ts:42`), o que o teste novo do backup confirma. | - |
| ✅ | `src/features/today/useCheckinPrompt.ts:56` | Falha na leitura trata o convite como feito: a folha não abre sozinha. O dia dispensado fica também no estado local. | - |
| ✅ | `src/features/today/useQuestActions.ts:102` | O "+XP" é a soma de `plan.questXp`, o mesmo valor gravado. | - |
| ✅ | `src/ui/components/XpRise.tsx:37`, `QuestControls.tsx:66`, `Sheet.tsx:55`, `src/features/today/useCompletionFeedback.ts:50` | Com "reduzir movimento": sem "+XP", sem pop, folha sem deslizar e recarga imediata. | - |
| ✅ | `src/features/today/TodayQuestList.tsx:40-48` | Quest comemorando: check desabilitado e sem toque longo. Toque repetido coberto pelo `savingRef` do `useQuestActions`. | - |
| ✅ | `app/(tabs)/today.tsx` | A rota só monta props e liga hooks; nenhum cálculo de XP, meta ou streak. Avisos de resgate, dia difícil e fundação só com o quadro do dia selecionado. | - |
| ✅ | i18n | Chaves novas nos dois idiomas; traduções conferidas. `streakA11y_zero` evita "Sequência de 0 dia". Nenhuma chave removida pela D302 continua sendo lida (`rg`). | - |
| ✅ | comentários | Os comentários novos (`motion.ts`, `OptionRow.tsx`, `QuestControls.tsx`, `useCompletionFeedback.ts`, `useCheckinPrompt.ts`) explicam um porquê e não citam o fluxo. | - |
| ✅ | módulos nativos | Nenhuma dependência nova. `Animated`, `Modal` e `AccessibilityInfo` são do React Native. | - |

A skill `/code-review` (nível baixo) não apontou nada. Ela citou um caso de borda que não procede: com o convite
pendente, a folha de energia já cobre a tela, então a folha de pular não abre por cima dela.

**Corte mínimo da spec.** Os oito itens entraram. Divergências registradas no plano: "+XP" com o valor real em vez de
"+25" (D281, Q104) e sequência agrupada por aba (D285, Q103).

## Correções aplicadas

- `src/ui/components/Sheet.tsx` (E1 do `/test`): a entrada começa dois quadros depois da montagem, e a folha só aceita toques depois de subir.
- `app/(tabs)/today.tsx`: a quest que está comemorando sai da lista de resgate.
- `src/features/backup/BackupReminder.tsx`: `accessibilityLabel` no link.
- `src/ui/components/QuestCard.tsx`: sem a reexportação dos tipos de `QuestControls`.
- `AGENTS.md`: reflow de uma linha do § Design system.
- `docs/PENDING.md`: P15 em "Aberto" e passo 4 da P14 com a folha de pular.

## Raio de impacto

- `DayBoard.rescue` (campo novo, obrigatório): `buildDayBoard` é o único produtor; o `typecheck` passou, então nada
  monta `DayBoard` à mão. Consumidores: `useTodayQuests` e `today.tsx`.
- `rescueStartsOn` (mudou de arquivo): único consumidor `src/engine/reminders/schedule.ts:82`, que troca o import.
- `checkinPromptDue`: só `useCheckinPrompt`.
- `useQuestActions(onSaved)` agora recebe `QuestSaved`: único consumidor `today.tsx` (via `useCompletionFeedback`).
- `useCheckin.save` devolve `boolean`: único consumidor `today.tsx`.
- `Sheet` (entrada adiada e toques bloqueados até subir): usada pela `EnergySheet` e pela `SkipSheet`.
- `Button` com três variantes novas e `SegmentBar` com a aba marcada em creme: o `SegmentBar` só aparece na Hoje; as
  variantes antigas do `Button` não mudaram.
- `Scene.tsx` exporta `hiddenFromAccessibility`, `SceneFade` e `SceneThumb`; `src/ui/index.ts` passa a exportar
  `color`, `motion`, `sceneFrame`, `QuestIcons` e os componentes novos.
- `EnergyCheckin.tsx` e `SkipReasonPicker.tsx` removidos: nenhum import restante.

## Verificar no `/test`

Afirmações do handoff que a leitura do código não confirma:

1. Tempo e curva do pop e da subida do "+XP" (o smoke leu a mesma opacidade duas vezes). Repro: T5 com a aba em
   primeiro plano, amostrando `opacity`/`transform` do "+N XP" a cada 50 ms.
2. Folha de check-in aberta sozinha uma vez por dia e fechada pelo véu, pelo Esc e pelo "Pular", sem voltar depois de
   recarregar; o selo reabre com a energia marcada. Repro: T2 e T3.
3. `aria-modal`, o rótulo da folha e `role=radio` com `aria-checked` chegam ao DOM. Repro: T14.
4. Dia difícil: "Metade do XP" e "+17 XP" numa quest fora das semanas 1 a 3, e "Voltar ao plano normal". Repro: T4 e
   T6.
5. Folha sem deslizar com "reduzir movimento". Repro: T7, com a mídia emulada antes do bundle.
6. Dois toques rápidos no check; concluir e trocar de aba ou de dia antes de 700 ms. Repro: T8.
7. Folha de pular: motivo marcar e desmarcar, "Fazer a versão mínima" com animação, pular ontem. Repro: T9.
8. Resgate no Dia 4: o aviso aparece, o botão conclui e o aviso **some no toque** (correção desta revisão); Dia 5 sem
   aviso. Repro: T10.
9. Sequência: quest concluída sai para Feitas, linha riscada em Feitas, toque longo numa linha. Repro: T11.
10. Lembrete de backup tracejado com o programa de mais de 7 dias. Repro: T13.
11. iPhone SE 375 × 667 com os selos quebrando linha e a folha com rolagem interna; dia só leitura sem botões, sem
    toque longo e sem avisos. Repro: T15 e T16.
12. Falha na leitura de `checkin_prompted_on`: a Hoje abre sem a folha. Repro: forçar erro no `SettingsRepository.get`
    pelo console.
13. E1, depois da correção: a folha sobe com quadros intermediários e não aceita toque antes de subir. Repro: tocar no
    selo de energia e amostrar `opacity` e `transform` da div de raio 24 dentro de `[aria-modal]` a cada 30 ms por 1 s,
    4 vezes; esperado opacidade entre 0 e 1 e `translateY` entre 40 e 0 em pelo menos uma amostra, chegando a 1 e 0 em
    até cerca de 450 ms depois do toque. Na abertura automática (convite limpo, recarregar), clicar no véu nos primeiros
    100 ms: a folha continua aberta e `checkin_prompted_on` não muda. Depois de subir, o véu fecha como antes (T3).

O que só existe no iPhone fica na P15 do `docs/PENDING.md` e vira 🔒 no `/test`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R209 e R210 sem teste | fechada: 14 testes nomeados em `dayBoard.test.ts` |
| `rescueStartsOn` depois da mudança de arquivo | fechada: `reminders.test.ts` continua cobrindo, sem mudança |
| Tempo da comemoração e convite ao check-in (`useCompletionFeedback`, `useCheckinPrompt`) sem teste unitário | fora de escopo: hooks de tela não têm teste unitário na v1; cobertos por T2, T3, T5 e T8 |
| Componentes novos de `src/ui` sem teste | fora de escopo: vão para a passada do `/test` |
| "Metade do XP" e `minimal()` | fechada: 4 casos em `questText.test.ts` |

## Decisões em aberto

- Espaçamentos `space[n] + 2` (6, 10 e 14 pt) em oito lugares. Recomendação: manter até a `/test` comparar com os
  artboards. Se a regra dos passos de 4 tiver de valer sem exceção, a saída é arredondar para `space[1]`, `space[2]` e
  `space[3]` (ou `space[4]`) numa rodada de polimento.
- Renomear a branch para `feat/today-visual` antes do primeiro commit (recomendado), ou criar a branch nova a partir da
  atual. Fica para o usuário.
- Q99 a Q104 do plano continuam como estão.

## Gates

Medidos nesta rodada, depois das correções (de novo depois da correção do E1):

- `pnpm check`: saída 0, "Checked 314 files … No fixes applied".
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Consolidado para o working tree inteiro: auditoria do backlog, `quest-card-scenes` e `today-visual`. As duas features
dividem arquivos (`types.ts`, `dayBoard.test.ts`, `tokens.ts`, `Scene.tsx`, `QuestCard.tsx`, `index.ts`, `today.tsx`,
`useQuestText.ts`, `pt-BR.ts`, `en.ts`), e separar por feature exigiria `git add -p`. Por isso o plano segue camada e
unidade funcional, e a mensagem diz quando um commit leva as duas. Este plano substitui o da revisão da
`quest-card-scenes`.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). Do commit 6 ao 15 o `typecheck`
fica vermelho (props do `QuestCard`, imports removidos e chaves de i18n novas); entre os commits 9 e 11 o teste do
registro de cenas também. O estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, remoção de `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` (as duas features: `types.ts` e o teste carregam as três regras) | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/progression/board.ts`, `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 3 | `feat(data): remember the day the check-in was offered` | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 4 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 5 | `feat(ui): full-scene quest card with the check pop and the rising XP` (as duas features: `tokens.ts`, `Scene.tsx` e `QuestCard.tsx`) | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx` |
| 6 | `feat(ui): bottom sheet, option row, pill, notice and chain card` (o `index.ts` exporta o que as duas features criaram) | `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/icons/TodayIcons.tsx`, `src/ui/index.ts` |
| 7 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 8 | `docs(assets): switch quest scenes to 3:2 with a focus point` | `assets/README.md` |
| 9 | `feat(app): link the scenes and their focus points` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 10 | `feat(app): energy check-in and skip in bottom sheets` | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `src/features/today/EnergyCheckin.tsx` e `src/features/today/SkipReasonPicker.tsx` |
| 11 | `feat(app): celebrate a completion before the quest moves to done` | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts` |
| 12 | `feat(app): Today in the prototype layout with full-scene quest cards` (as duas features: `today.tsx` e `useQuestText.ts`) | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 13 | `feat(i18n): Today header, sheets, notices and quest card texts` (as duas features) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts` |
| 14 | `docs(claude): list the scene and Today components of the design system` | `AGENTS.md` |
| 15 | `docs(docs): add the Expo Go checks for the new Today to pending items` | `docs/PENDING.md` |
| 16 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 17 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}.md` + `docs/features/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}/spec.md` |
| 18 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 19 | `docs(features): today-visual` | `docs/features/today-visual/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |

Conferência: os 134 caminhos de `git status --short -uall` (131 antes desta revisão, mais este `review.md` e os dois
arquivos do `/test` da `today-visual`) caem cada um em exatamente um commit. O commit 15 leva também as notas "Conferido em 2026-11-11" da auditoria no
`docs/PENDING.md`, porque o arquivo não se divide sem `git add -p`. Os screenshots de
`docs/features/quest-card-scenes/test/e2e/` ficam de fora pelo `.gitignore`. Varri os artefatos dos commits 17 a 19:
nenhum token, senha ou dado de saúde real.

Título de PR sugerido: `feat(app): Today in the prototype visual with full-scene quest cards`.

Commits realizados: _(o orquestrador preenche)_
