# Revisão: celebrations

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o código da `celebrations`
(motor `xp`, `SettingsRepository`, componentes novos de `src/ui`, `src/features/celebrations`, `src/state/celebrations.ts`,
`useQuestActions`, `useSaveReview`, registro de cenas, i18n, `AGENTS.md`, `docs/SCREENS.md`, `docs/PENDING.md`,
`assets/README.md`) e os pontos em que ela mexeu em arquivos da `quest-card-scenes`, da `today-visual` e da
`quest-detail` (`constants.ts`, `tokens.ts`, `Scene.tsx`, `Button.tsx`, `StatTile.tsx`, `src/ui/index.ts`,
`app/_layout.tsx`, `useQuestActions.ts`, `scenes.ts`). As três features anteriores têm revisão própria em
`docs/features/{quest-card-scenes,today-visual,quest-detail}/review/review.md`. A auditoria do backlog entra só no
plano de commits. Nenhum commit foi feito. Os arquivos de `docs/features/review-polish/`, que outro planejador escrevia
durante esta revisão, ficaram fora.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`HEAD` e `origin/main` no mesmo commit) |
| Proposta | `feat/v1-screens-visual`, mantida. O working tree junta quatro features em engine, data, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. |
| Ação nesta rodada | nenhuma. O Conductor não deixa criar nem renomear branch sem pedido do usuário; a troca fica para o relatório final. |

## Achados

Severidades do `docs/review-checklist.md` § 8. Nada bloqueante. O E1 veio do `/test` (rodada 1) e foi corrigido na
volta ao `/review`, junto com a frase da faixa nova, que o QA levantou como observação.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `src/features/today/useCheckinPrompt.ts:49`, `:70` | E1 do `/test`: depois de confirmar uma revisão que gradua, num dia ainda sem check-in, a folha de energia abria por cima de "Hábito formado", e a celebração só aparecia depois de responder a energia. É o caminho normal da segunda-feira. O `due` do convite não olhava a fila, e a `EnergySheet` (`app/(tabs)/today.tsx:230`) monta depois do host, então o `Modal` dela ficava em cima. | Corrigido: o `due` fica falso enquanto `useCelebrations` tiver item na fila (inclusive no intervalo antes de aparecer). O convite só é gravado como oferecido no `dismiss`, quando a folha fecha ou é respondida, então ele abre depois da última celebração no mesmo dia. Hook de feature lendo o store da sessão segue o padrão do `useSaveReview` com `useReviewSession`. |
| 🟢 | `src/features/celebrations/useCelebrationText.ts:93`, `src/features/celebrations/LevelUpView.tsx:78` | Observação do QA: "Faixa nova: N de 4. O personagem muda de visual." aparecia com o mesmo rosto da folha, porque os retratos de faixa (lote 13) não existem. | Corrigido: a segunda frase só entra quando `hasTierPortrait(tier)` (`src/features/illustrations/scenes.ts:188`) acha o retrato da faixa no `EXTRA_ART`. Chaves `celebrate.level.newTier` (só a primeira frase) e `celebrate.level.newTierLook` (as duas) nos dois idiomas. Com o lote 13 no registro, a frase volta sem mudar código. |
| 🟡 | `src/features/celebrations/CelebrationHost.tsx:36-44` | Toque duplo rápido no botão com dois eventos na fila fechava os dois. O `dismiss(id)` só ignora a segunda chamada do mesmo fechamento; entre dois toques o React já trocou a tela (a `key` muda e o `leaving` some com o componente antigo), e o botão da tela seguinte fica no mesmo lugar. O T10 do plano pede o contrário. | Corrigido: a tela ignora o próprio botão por `CELEBRATION_PRESS_GUARD_MS` (400 ms, `src/ui/tokens.ts:290`) depois de montar. Sem mudança visual: o botão não fica apagado nesse intervalo. O Esc e o gesto de escape continuam fechando na hora. |
| 🟡 | `src/features/today/useQuestActions.ts:81` | O total de XP de antes, que só a celebração usa, era lido no mesmo `Promise.all` das leituras da conclusão, sem tratamento de falha. Uma falha nessa leitura impedia a conclusão, contra a D335. A revisão já tratava o mesmo caso com `.catch(() => null)`. | Corrigido: `.catch(() => null)` e a celebração só roda com o total lido (`:109`). |
| 🟢 | `src/i18n/pt-BR.ts:389`, `src/i18n/en.ts:391` | `celebrate.level.xpTotal` e `celebrate.level.barA11y` não eram lidas: as duas telas usam `celebrate.day.xpTotal` e `celebrate.day.levelA11y`. | Corrigido: as duas chaves saíram dos dois idiomas. |
| 🟢 | `src/features/celebrations/useCelebrationText.ts:53-54` | O hook de texto calcula quanto falta e o XP do próximo nível a partir do `LevelProgress`. É aritmética de exibição sobre dados do motor, sem regra nova. | Nenhuma. Se a `insight-profile-polish` precisar do mesmo número no Perfil, vale um campo `nextLevelTotalXp` no `LevelProgress`. |
| 🟢 | `src/engine/xp/level.ts:36` | `Math.max(1, opened)` usa o 1 como faixa mínima, sem nome. | Nenhuma: é o piso do tipo `LevelTier`, não um número de regra. |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| ✅ | `src/engine/xp/celebrations.ts`, `level.ts`, `xp.ts` | Motor puro: sem `Date.now()`, `new Date()` ou `Math.random()`; `date`, `today`, totais e marcas chegam por parâmetro. Só importa `progression`, `constants` e o próprio `xp`. `dayBonusXp` mantém assinatura e passa a chamar `isFullDay`. | - |
| ✅ | R218 a R223 | Cada regra tem origem no plano (§ 5) e um `describe` nomeado pela regra em `celebrations.test.ts`. As partes provisórias aparecem nos nomes dos testes ("provisória: só hoje" na R220, "(provisória)" no nível depois da revisão na R222) e nas perguntas Q114 e Q115, com o texto proposto para o `PRODUCT-SPEC.md`. `LEVEL_TIER_START_LEVELS` é a única constante nova e vem do `PRODUCT-SPEC.md` § Faixas de nível. Nenhuma outra regra entrou no motor. | - |
| ✅ | `src/engine/xp/celebrations.ts:126-139` | A regra de não repetir o nível está no motor: a base é o maior entre o nível de antes e a marca `level`; desfazer e refazer não passa da marca. Teste "desfazer e refazer não repete". | - |
| ✅ | `src/engine/xp/celebrations.ts:147-151` | A regra de não repetir o dia completo também: dia de hoje, marca diferente do dia, incompleto antes e completo depois. | - |
| ✅ | `src/engine/xp/celebrations.ts:142-188` | Ordem da fila numa conclusão: `day_complete` antes de `level_up`; na revisão, as graduações antes do nível. O host mostra `queue[0]` e, no "Dia completo", passa o nível seguinte para o botão "Ver o nível N". | - |
| ✅ | `src/features/celebrations/celebrateCompletion.ts`, `celebrateReview.ts` | Tudo depois da gravação fica num `try/catch` que engole a falha, então a conclusão ou a revisão gravada nunca vira erro na tela (D335). A `/code-review` apontou o contrário para as duas chamadas; a leitura descarta. As marcas são gravadas antes de enfileirar, então uma falha ao gravar a marca tira a celebração em vez de repeti-la. | - |
| ✅ | `src/features/celebrations/marks.ts` | Valor torto nas chaves vale como ausente; só a marca que mudou é gravada. As duas chaves ficam fora do `BACKUP_SETTINGS_KEYS` e são apagadas pelo import e pelo "apagar tudo", com teste. Nenhuma migration. | - |
| ✅ | `src/state/celebrations.ts` | Zustand guarda só a fila da sessão; o dado persistente (as marcas) vem do repositório. `Date.now()` fica fora do motor. | - |
| ✅ | `src/ui/components/*Celebration*`, `PopIn.tsx`, `CroppedImage.tsx`, `LevelBar.tsx` | Cores e medidas por token; ouro de `colors.gold`, sem hex novo. Arte, rosto, selo e brilho fora da árvore de acessibilidade. `PopIn` e `CelebrationGlow` param com "reduzir movimento". | - |
| ✅ | `Button.tsx`, `ProgressBar.tsx`, `StatTile.tsx` | `variant="gold"`, `tone="gold"` e `icon` são opcionais; quem não passa fica como antes. | - |
| ✅ | i18n | Namespace `celebrate` nos dois idiomas, com `_zero` nas chaves de sequência como no resto do repo. Traduções conferidas; "Formed habits" e "Hábitos formados" batem com o rótulo da seção do Perfil (`profile.formed.label`). | - |
| ✅ | `docs/PENDING.md:211` | P17 "Ver as celebrações no Expo Go" em "Aberto", no formato do arquivo (ação, origem, quando, por quê, como, os 8 passos do plano, "sem isso", "para conferir"). | - |
| ✅ | `docs/SCREENS.md`, `AGENTS.md`, `assets/README.md` | As três telas com a rota "modal sobre qualquer tela, pela fila"; padrão de celebração e componentes novos no § Design system; pasta `extras/` e o recorte do rosto no guia de assets. | - |
| ✅ | comentários | Os comentários novos explicam um porquê e não citam o fluxo. | - |
| ✅ | módulos nativos | Nenhuma dependência nova. | - |

**Corte mínimo da spec.** Os três eventos entraram, com "uma vez por evento" e "reduzir movimento". Divergências
registradas no plano: "Dia completo" só para hoje (Q114); nível também depois da revisão (Q115); fundo do "Dia
completo" com a cena `celebration` (Q116); vaga aberta só com o que o motor fez (Q117); sem faíscas (Q118); títulos em
36 pt (Q119).

## Correções aplicadas

- E1: `src/features/today/useCheckinPrompt.ts` segura o convite de check-in enquanto houver celebração na fila.
- `src/features/illustrations/scenes.ts` (`hasTierPortrait`), `src/features/celebrations/useCelebrationText.ts`,
  `src/features/celebrations/LevelUpView.tsx` e `src/i18n/{pt-BR,en}.ts`: "O personagem muda de visual" só com o
  retrato da faixa no registro.
- `src/features/celebrations/CelebrationHost.tsx`: a tela ignora o botão nos primeiros `CELEBRATION_PRESS_GUARD_MS`
  depois de montar.
- `src/ui/tokens.ts`: token `CELEBRATION_PRESS_GUARD_MS = 400`.
- `src/features/today/useQuestActions.ts`: falha ao ler o total de antes tira só a celebração, não a conclusão.
- `src/i18n/pt-BR.ts` e `src/i18n/en.ts`: saem `celebrate.level.xpTotal` e `celebrate.level.barA11y`, sem uso.

## Raio de impacto

- `useQuestActions` é o ponto único de conclusão: check do card, "Fazer a versão mínima" da folha, aviso de resgate e
  Concluir da tela da quest. A conclusão agora espera, dentro da trava, quatro leituras e até duas gravações em
  `settings` antes de chamar `onSaved`, o que atrasa o "+XP" pelo tempo dessas operações.
- `useSaveReview`: uma leitura antes de salvar e a celebração depois; a navegação para a Hoje espera essas operações.
- `app/_layout.tsx` monta o `CelebrationHost` sobre todas as rotas.
- `Button` (`gold`), `ProgressBar` (`tone`), `StatTile` (`icon`): props opcionais. Os usos existentes (Hoje, Perfil,
  Insight, revisão, tela da quest) não passam as props novas e não mudam.
- `Scene.tsx`: `useGradientId` passa a ser exportado e entra `CelebrationBackdrop`; os componentes de cena que já
  existiam não mudam.
- `dayBonusXp` passa a usar `isFullDay`; teste novo em `xp.test.ts` confere a mesma condição em três dias.
- `SETTINGS_KEYS` com duas chaves a mais; o backup não muda de formato.
- `useCheckinPrompt` passa a depender da fila de celebrações: além da revisão, uma conclusão que celebra adia a folha
  de energia até a fila esvaziar. Na prática a folha raramente coincide com a conclusão, porque ela abre ao entrar na
  Hoje.

## Verificar no `/test`

Afirmações do handoff que a leitura do código não confirma. Repro nos critérios T1 a T12 do plano.

1. Não repetir celebração. Repro: T2. Concluir a última quest de hoje, fechar o "Dia completo", recarregar a página e
   trocar de aba (nada abre); desfazer a última e concluir de novo (nada abre). Repetir com o nível: T3, desfazer a
   quest que cruzou o nível e concluir de novo.
2. Ordem da fila com dia completo e nível juntos. Repro: T4. O "Dia completo" mostra "Nível N alcançado" e o botão
   "Ver o nível N"; tocar abre o "Subiu de nível"; "Continuar" volta para a Hoje.
3. Atraso de 700 ms contra o "+XP". O `showAt` é contado no enfileiramento (`src/state/celebrations.ts:28`), antes de
   `onSaved` disparar o "+XP", que começa alguns milissegundos depois. Repro: T1 e T6, gravando a tela ou medindo pelo
   DOM o instante em que o "+XP" some e o `Modal` aparece. Na tela da quest, a volta para a Hoje e a abertura do
   `Modal` caem quase no mesmo instante; conferir que não pisca.
4. Reduzir movimento. Repro: T9. Com a emulação, a tela abre logo depois da gravação, sem fade, raios parados, rosto e
   selo já no tamanho final. Na tela da quest, a volta e o `Modal` acontecem juntos.
5. Toque duplo depois da correção. Repro: T10. Com dois na fila (T4), dois cliques rápidos (menos de 400 ms) no botão
   do "Dia completo": o "Subiu de nível" continua na tela. Um clique depois de meio segundo fecha normalmente. Esc
   fecha um por vez.
6. Falha depois de gravar. Repro: com a página aberta, fazer o `settings` falhar (por exemplo, apagar a tabela
   `settings` do banco do navegador) e concluir a última quest: a quest vai para Feitas, nenhum erro aparece e nenhuma
   celebração abre. Restaurar o banco depois.
7. Hábito formado e nível depois da revisão. Repro: T8. A celebração é enfileirada antes de a revisão navegar para a
   Hoje; conferir que o `Modal` aparece por cima da Hoje, e não preso à tela da revisão que sai.
8. Ontem não abre "Dia completo". Repro: T7.
9. Faixa nova, telas pequenas, en e imagem bloqueada. Repro: T5, T11 e T12.

10. E1, depois da correção. Repro: Dia 15 sem check-in, confirmar a revisão que gradua. "Hábito formado" (e o nível,
    se houver) abre sozinho, com um `Modal` só no `body`; ao fechar a última celebração, a folha de energia sobe. Pular
    ou responder a folha e recarregar: ela não volta no mesmo dia. Repetir com uma revisão que não celebra nada: a
    folha sobe como antes.
11. Faixa nova sem arte. Repro: T5, nos dois idiomas. O corpo diz só "Faixa nova: 2 de 4." / "New tier: 2 of 4.";
    num nível que não abre faixa, continua "O personagem acompanha você.".

O que só existe no iPhone fica na P17 e vira 🔒 no `/test`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R218 a R223 sem teste | fechada: um `describe` por regra em `celebrations.test.ts` |
| `isFullDay` diferente do bônus de dia completo | fechada: caso em `xp.test.ts` |
| Marcas tortas, ida e volta, "grava só a que mudou" | fechada: `marks.test.ts` |
| Chaves fora do backup e apagadas pelo import e pelo "apagar tudo" | fechada: `BackupRepository.test.ts` |
| `celebrateCompletion` e `celebrateReview` engolindo falha sem enfileirar | fechada pelo `/test`: `src/features/celebrations/__tests__/celebrate.test.ts` |
| Fila: `dismiss(id)` repetido não tira o seguinte; `enqueue([])` não muda nada | fechada pelo `/test`: `src/state/__tests__/celebrations.test.ts` |
| Convite de check-in segurado pela fila (E1) | fora de escopo: hook de tela; coberto pelo item 10 de "Verificar no `/test`" |
| Frase da faixa nova com e sem retrato | aberta, para o `/test`: `hasTierPortrait` aceita um registro por parâmetro, como `characterPortrait`; um caso em `scenes.test.ts` basta |
| `CelebrationHost`, views e guarda de toque | fora de escopo: telas não têm teste unitário na v1; cobertos por T1 a T12 |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem, e a feature não muda regra de progressão |

## Decisões em aberto

- `CELEBRATION_PRESS_GUARD_MS = 400`: valor escolhido nesta revisão, acima de um toque duplo comum. Recomendação:
  manter; se o `/test` ou o iPhone mostrarem que um toque deliberado logo depois do anterior é ignorado, baixar para
  300.
- Renomear a branch para `feat/v1-screens-visual` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.
- Q113 a Q121 do plano continuam como estão.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: saída 0, "Checked 350 files … No fixes applied" (depois do E1; os dois arquivos a mais são os testes
  que o `/test` criou).
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Consolidado para o working tree inteiro: auditoria do backlog, `quest-card-scenes`, `today-visual`, `quest-detail`,
`celebrations` e o plano da `onboarding-polish`. Substitui o plano de 25 commits da revisão da `quest-detail`. Arquivo
que leva mais de uma feature fica num commit só, o mais cedo que precisa dele, e a mensagem diz isso; separar exigiria
`git add -p`.

Mudanças em relação ao plano anterior: entram os commits 4 (motor das celebrações), 10 (componentes de celebração),
12 (artes extras), 20 e 21 (fila e telas das celebrações), 31 (`docs(features): celebrations`) e 32
(`docs(features): onboarding-polish`, provisório). O `src/ui/index.ts` continua no commit 9. As mensagens dos commits
3, 5, 7, 8, 9, 13, 14, 16, 18, 22 a 25 dizem o que da `celebrations` vai junto. `src/state/celebrations.ts` entra no
commit 20, de escopo `app`, porque a tabela de `.claude/rules/git-commits.md` põe `src/state/` em `app`.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). Do commit 7 ao 22 o `typecheck`
fica vermelho (props novas, imports de módulos que chegam depois, chaves de i18n que só chegam no 22); entre os
commits 11 e 14 o teste do registro de cenas também. O estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, remoção de `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` (corpo: `types.ts` também traz os tipos da tela da quest) | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/progression/board.ts`, `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 3 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` (corpo: `constants.ts` também traz `LEVEL_TIER_START_LEVELS`, usada no commit 4) | `src/engine/constants.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` |
| 4 | `feat(engine): level tiers and celebration events` | `src/engine/xp/level.ts`, `src/engine/xp/xp.ts`, `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/celebrations.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 5 | `feat(data): remember the check-in day and the celebrations already shown` (corpo: duas features) | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 6 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 7 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` (corpo: as quatro features; `tokens.ts` e `Scene.tsx` levam também o hero da tela da quest, o fundo e os tokens das celebrações) | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx` |
| 8 | `feat(ui): bottom sheet, option row, pill, notice and chain card` (corpo: o `ChainCard` já repassa o toque que abre a quest; o `Button` ganha a variante dourada das celebrações) | `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/icons/TodayIcons.tsx` |
| 9 | `feat(ui): hero screen, month calendar grid and icon button over a scene` (corpo: o `StatTile` ganha o ícone das celebrações; o `index.ts` exporta o que as quatro features criaram) | `src/ui/components/HeroScreen.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/components/CalendarGrid.tsx`, `src/ui/index.ts` |
| 10 | `feat(ui): celebration screen, glow, pop-in, level bar and cropped image` | `src/ui/components/CelebrationScreen.tsx`, `src/ui/components/CelebrationGlow.tsx`, `src/ui/components/CroppedImage.tsx`, `src/ui/components/LevelBar.tsx`, `src/ui/components/PopIn.tsx`, `src/ui/components/ProgressBar.tsx` |
| 11 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 12 | `feat(assets): add the celebration scene and the character sheet` | `assets/illustrations/extras/celebration.webp`, `assets/illustrations/extras/character_sheet.webp` |
| 13 | `docs(assets): switch quest scenes to 3:2 with a focus point and add the extras folder` | `assets/README.md` |
| 14 | `feat(app): link the scenes, their focus points and the celebration art` (corpo: duas features) | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 15 | `feat(app): energy check-in and skip in bottom sheets` (corpo: o convite espera a fila de celebrações esvaziar) | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `src/features/today/EnergyCheckin.tsx` e `src/features/today/SkipReasonPicker.tsx` |
| 16 | `feat(app): celebrate a completion before the quest moves to done` (corpo: `useQuestActions` também enfileira as celebrações depois de gravar) | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts` |
| 17 | `feat(app): Today in the prototype layout with full-scene quest cards` (corpo: três features; o toque no texto do card abre a tela da quest) | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 18 | `feat(app): quest screen and quest history` (corpo: `app/_layout.tsx` também monta o host das celebrações) | `app/_layout.tsx`, `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailActions.ts`, `src/features/quest/useQuestHistory.ts`, `src/features/quest/useQuestDetailText.ts`, `src/features/quest/leave.ts`, `src/features/quest/QuestDetailTiles.tsx`, `src/features/quest/RecentDays.tsx`, `src/features/quest/QuestMonthCard.tsx`, `src/features/quest/QuestWeekGoals.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` |
| 19 | `feat(app): Insight links each quest to its history` | `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, remoção de `src/features/insight/QuestHistory.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts` |
| 20 | `feat(app): queue the celebrations of a completion or a review, once each` | `src/state/celebrations.ts`, `src/state/__tests__/celebrations.test.ts`, `src/features/celebrations/marks.ts`, `src/features/celebrations/celebrateCompletion.ts`, `src/features/celebrations/celebrateReview.ts`, `src/features/celebrations/__tests__/marks.test.ts`, `src/features/celebrations/__tests__/celebrate.test.ts`, `src/features/review/useSaveReview.ts` |
| 21 | `feat(app): day complete, level up and habit formed screens` | `src/features/celebrations/CelebrationHost.tsx`, `src/features/celebrations/DayCompleteView.tsx`, `src/features/celebrations/LevelUpView.tsx`, `src/features/celebrations/GraduationView.tsx`, `src/features/celebrations/AttributeRow.tsx`, `src/features/celebrations/useCelebrationText.ts` |
| 22 | `feat(i18n): Today, sheets, quest card, quest screen and celebration texts` (corpo: as quatro features) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 23 | `docs(claude): list the scene, Today, quest screen and celebration components of the design system` | `AGENTS.md` |
| 24 | `docs(docs): add the Expo Go checks for the new Today, the quest screen and the celebrations to pending items` | `docs/PENDING.md` |
| 25 | `docs(docs): add the quest screen, its history and the celebrations to the screen inventory` | `docs/SCREENS.md` |
| 26 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 27 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}.md` + `docs/features/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}/spec.md` |
| 28 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 29 | `docs(features): today-visual` | `docs/features/today-visual/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 30 | `docs(features): quest-detail` | `docs/features/quest-detail/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 31 | `docs(features): celebrations` | `docs/features/celebrations/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 32 | `docs(features): onboarding-polish plan` (provisório: plano só, a feature ainda não foi implementada) | `docs/features/onboarding-polish/STATE.md`, `docs/features/onboarding-polish/analyze/plan.md` |

Delta da volta do E1: `useCheckinPrompt.ts` fica no commit 15, o primeiro que precisa dele, e a mensagem passa a
citar a espera pela fila (o import do store só resolve no 20, dentro da faixa vermelha do `typecheck`); o 20 ganha os
dois testes que o `/test` criou; o 31 ganha os arquivos de `test/`. `scenes.ts` (commit 14), `useCelebrationText.ts` e `LevelUpView.tsx` (21) e os dicionários
(22) não mudam de commit.

Conferência: os 208 caminhos de `git status --porcelain -uall`, sem os planos em andamento de
`docs/features/{review-polish,insight-profile-polish,settings-polish}/`, caem cada um em exatamente um commit,
conferido por script depois da correção do E1 e com este arquivo já gravado. Se os planejadores dessas features
mexerem de novo em `specs/*-polish.md` antes do commit 26, essas mudanças vão junto com a auditoria; conferir o diff
desses arquivos antes de commitar. Nenhum caminho de
`test/e2e/` aparece: o `.gitignore:43` descarta os screenshots. Varri os artefatos dos commits 27 a 32: nenhum token,
senha ou dado de saúde real.

Título de PR sugerido: `feat(app): Today in the prototype visual, the quest screen and the celebrations`.

Commits realizados: _(o orquestrador preenche)_
