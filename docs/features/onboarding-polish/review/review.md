# Revisão: onboarding-polish

Revisei numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o que a
`onboarding-polish` mudou (rotas `/welcome` e `/reminders`, entrada do app, fim do onboarding, estado sem dados do
Apple Health, correção do T11b, componentes novos de `src/ui`, i18n, `AGENTS.md`, `docs/SCREENS.md`,
`docs/PENDING.md`) e os trechos dela em arquivos que outras features também mexem: `Scene.tsx`, `Screen.tsx`,
`tokens.ts`, `src/ui/index.ts`, `useReminderSettings.ts`, `useRedoQuestionnaire.ts`. A `quest-card-scenes`, a
`today-visual`, a `quest-detail` e a `celebrations` têm revisão própria em `docs/features/*/review/review.md`; a
auditoria do backlog só entra no plano de commits. Nenhum commit foi feito.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (`HEAD` e `origin/main` no mesmo commit) |
| Proposta | `feat/v1-screens-visual`, mantida. O working tree junta cinco features em engine, data, ui, assets, app e i18n, então o `project` fica de fora. Regex conferido: válido. |
| Ação nesta rodada | nenhuma: não criei nem renomeei a branch. A troca fica para o usuário, antes do primeiro commit. |

## Achados

Severidades do `docs/review-checklist.md` § 8. Nada bloqueante. Rodei a `/code-review` sobre os arquivos da feature; os
achados dela que a leitura confirmou estão abaixo, e os que não se sustentaram aparecem como ✅ com o motivo. O E3 e o
O1 vieram do `/test` (rodada 1) e foram corrigidos na volta ao `/review`.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟢 | `src/features/onboarding/useOnboardingGate.ts:16` | O JSDoc dizia "First use goes to the questionnaire". Desde a D349 o primeiro uso vai para as boas-vindas. | Corrigido: "First use goes to the welcome". |
| 🟢 | `src/features/onboarding/entryRoute.ts:8` | O JSDoc dizia que um rascunho só existe depois da primeira resposta. O refazer grava um rascunho vazio antes de qualquer resposta (`useRedoQuestionnaire.ts:44`), mas só quando já há programa, e aí a regra devolve `/today` antes de olhar o rascunho. | Corrigido: "Without a program, a draft only exists after the first answer". A regra não muda. |
| 🟢 | `docs/PENDING.md:242` | No passo 4 da P18, reinstalar o Expo Go apaga o programa criado nos passos 2 e 3, e o texto mandava "confirmar o plano" sem dizer que é preciso responder tudo de novo. | Corrigido: "apague e reinstale o Expo Go e refaça os passos 2 e 3". |
| 🟡 | `app/(tabs)/today.tsx:77` | E3 do `/test`: sem programa, abrir `/today` direto (URL ou `habitrpg://today`) levava a `/questions` e pulava as boas-vindas, enquanto a entrada (`app/index.tsx`) manda o mesmo estado para `/welcome`. Pelo app não é alcançável: o "Apagar tudo" já volta por `/`. | Corrigido: `<Redirect href="/" />`, e a entrada decide com `entryRoute`. Sem risco de laço: a Hoje e o gate leem o programa pelo mesmo `ProgramRepository.getLatest()`. Insight e Perfil mostram um estado vazio sem programa, não redirecionam; ficaram como estão. |
| 🟢 | `src/features/reminders/useReminderSettings.ts:101` | Nos Ajustes, o `setPermission` passou a rodar depois do `requestReminderSync`, e não antes. Durante o reagendamento o card continua em "não pedido", com o botão em `loading`, e só então mostra "permitido". Antes o estado trocava na hora e o reagendamento seguia com o botão travado. | Nenhuma: o botão já ficava travado até o fim do reagendamento, e a função compartilhada (D358) devolve a resposta depois de agendar. Conferir no `/test` (item 6). |
| 🟢 | `src/ui/components/CharacterFigure.tsx:105` | Se a folha do personagem não carregar, o recorte fica transparente e o `accessibilityLabel` descreve uma imagem que não aparece. O `Image` do `react-native-svg` não tem `onError` (desvio registrado no handoff). | Nenhuma: a folha vai no bundle, e sem ela no registro (`EXTRA_ART.character_sheet` nulo) a tela não monta o personagem (`welcome.tsx:25`). |
| 🟢 | `src/features/onboarding/OnboardingLoading.tsx:16` | `accessibilityLabel` numa `View` sem `accessible`; no iOS o VoiceOver pode não anunciar o carregamento. | Nenhuma: é o mesmo padrão do `BootLoading` (`src/features/app/BootLoading.tsx:8`), que esta tela substitui. Corrigir os dois juntos fica fora do escopo. |
| 🟡 | `app/(onboarding)/welcome.tsx:25`, `app/(onboarding)/questions.tsx:32` | O1 do `/test`: no toque duplo em "Começar", o primeiro toque abre a pergunta 1 e o segundo cai em "Restaurar um backup", que fica no mesmo lugar do botão, e abre os Ajustes. As perguntas não empilharam (T4 passou). Uma trava só no "Começar" não resolve, porque o segundo toque já cai na tela nova. | Corrigido nas duas pontas, com `REPEAT_PRESS_GUARD_MS` (400 ms, `src/ui/tokens.ts:293`), o mesmo intervalo do `CELEBRATION_PRESS_GUARD_MS`. "Restaurar um backup" ignora toques nos primeiros 400 ms depois de a tela de perguntas montar. "Começar" ignora um segundo toque dentro de 400 ms do anterior, o que evita empilhar perguntas no iPhone, onde a pilha anima. A trava é por tempo, e não por ref, porque as boas-vindas continuam montadas embaixo da pergunta: uma ref deixaria o "Começar" morto depois de voltar. |
| 🟡 | branch | Nome fora do padrão. | Registrado, sem renomear. |
| ✅ | `app/(onboarding)/reminders.tsx:26` | A `/code-review` apontou que a tela trava se `prompt.enable()` rejeitar. A leitura descarta: `askReminderPermission` transforma falha do pedido em `unavailable` (`askReminderPermission.ts:11`), `requestReminderSync` nunca rejeita (`syncReminders.ts:70-73`) e o `getNotificationScheduler()` só cria o scheduler uma vez, já criado pela revisão do plano antes de abrir a tela. | - |
| ✅ | `src/features/onboarding/{entryRoute,afterOnboarding,welcomeArt}.ts`, `src/features/reminders/askReminderPermission.ts` | Regras da camada de feature, puras ou com a porta por parâmetro, cada uma com teste: entrada (3 casos), destino depois de confirmar (todos os cenários do `MemoryNotificationScheduler` e `getPermission` que rejeita), pedido de permissão (5 casos), altura do personagem (5 casos). Os testes não importam `scheduler/index.ts`. | - |
| ✅ | motor, dados, saúde | Nenhuma regra, migration, tabela ou provider novo. Os números dos textos vêm de `PROGRAM_DAYS`, `DAILY_REMINDER_WEEKS` e `RESCUE_AFTER_MISSES`, que já têm origem e teste. O texto do ponto 01 bate com `reminderSchedule` (`src/engine/reminders/schedule.ts:82`): conta as semanas de cada quest. | - |
| ✅ | `src/ui/components/Screen.tsx:48-58` | `contentKey` vai só no `ScrollView` (ou na `View` de conteúdo); fundo e rodapé ficam fora da subárvore que remonta. `centerContent` usa `flexGrow: 1` no conteúdo rolável, então só centra quando sobra espaço. Props opcionais: as telas que não passam ficam como antes. | - |
| ✅ | `src/ui/components/Scene.tsx:186-188` | `defaultSource` só quando a fonte não é lista, com comentário que explica o porquê sem citar o fluxo. `veilStops` e `VeilStops` passaram a ser exportados sem mudar de comportamento. | - |
| ✅ | `src/ui/tokens.ts:294-334` | Medidas das telas novas como tokens nomeados. `ICON_TILE_RADIUS = 20` fica (Q128 (a)), pelo mesmo critério do `MEDAL_RADIUS`. `MASK_OPAQUE` é o único hex novo, comentado: é o branco da máscara de luminância, nunca pintado. | - |
| ✅ | `app/(onboarding)/plan-review.tsx:31-37`, `reminders.tsx:19-24` | Toque repetido: o confirmar continua travado depois de gravar (`useConfirmOnboarding.ts:50`), então a consulta à permissão roda uma vez; "Ativar" usa ref em `useReminderPrompt`, "Agora não" fica desabilitado durante o pedido e a saída roda uma vez (`leavingRef`). | - |
| ✅ | `app/(onboarding)/_layout.tsx:20` | `/reminders` sem gesto de voltar. O gate do grupo lê o banco só na montagem (`useOnboardingGate.ts:35-37`), então gravar o programa na revisão não redireciona para a Hoje antes da tela de lembretes. | - |
| ✅ | i18n | `welcome.*`, `notifPermission.*` e `healthRead.noData.*` nos dois idiomas, com a mesma estrutura e fora de `onboarding.*` (D364). Traduções conferidas; o en segue o pt-BR. | - |
| ✅ | camadas | Telas sem regra; `welcome.tsx` lê `PROGRAM_DAYS` como a Hoje e o Insight já fazem. Nenhum SQL, HealthKit ou hex fora do lugar. | - |
| ✅ | comentários | Os comentários novos explicam um porquê (fundo do RN Web, pés que somem no texto, trava depois da resposta) e não citam o fluxo. | - |
| ✅ | módulos nativos | Nenhuma dependência nova; `react-native-svg` e `expo-notifications` já estão na lista do `AGENTS.md`. | - |
| ✅ | `docs/PENDING.md:232` | P18 em "Aberto", no formato do arquivo, com o backup como passo 1, antes do "Apagar tudo" do passo 2 e da reinstalação do passo 4, e a importação do backup no passo 7. | - |
| ✅ | `docs/SCREENS.md`, `AGENTS.md` | Rotas de `Welcome`, `HealthEmpty` e `NotifPermission`, nota do fluxo sem `Contract`, componentes novos e props do `Screen` no § Design system. | - |

**Corte mínimo da spec.** Os três itens entraram: boas-vindas no primeiro uso com "Começar" levando à primeira
pergunta; texto de "conectar depois em Ajustes" no estado sem dados, que junta negado e sem dados; tela de lembretes
antes da Hoje com ativar e pular. Divergências registradas no plano: legenda acima do botão (Q123), `HealthEmpty` só
com texto (Q124), "Agora não" não lembrado (Q125), rascunho abre direto a pergunta (Q126). A Q144 veio do `/develop`.

## Correções aplicadas

- `src/features/onboarding/useOnboardingGate.ts`: JSDoc diz que o primeiro uso vai para as boas-vindas.
- `src/features/onboarding/entryRoute.ts`: JSDoc restrito ao caso sem programa.
- `docs/PENDING.md`: passo 4 da P18 manda refazer os passos 2 e 3 depois de reinstalar o Expo Go.
- E3: `app/(tabs)/today.tsx` manda a Hoje sem programa para `/`, e não mais para `/questions`.
- O1: `src/ui/tokens.ts` ganha `REPEAT_PRESS_GUARD_MS = 400`; `app/(onboarding)/welcome.tsx` ignora o segundo toque
  em "Começar" dentro desse intervalo; `app/(onboarding)/questions.tsx` ignora "Restaurar um backup" nesse intervalo
  depois de montar.
- `docs/features/onboarding-polish/develop/handoff.md` e `STATE.md`: a pergunta da faixa escura passou de Q129 para
  Q144, porque a Q129 já é da `review-polish`. A Q144 entrou na tabela de perguntas do `analyze/plan.md`.

## Raio de impacto

- `Screen` (`contentKey`, `centerContent`) é usado por quase toda tela via `Screen` e `IllustratedScreen`. As duas
  props são opcionais; só `questions.tsx` e `reminders.tsx` passam.
- `SceneBackdrop` (`defaultSource`) aparece em todo fundo de onboarding (`IllustratedScreen`). No iOS o `defaultSource`
  é a imagem local mostrada enquanto a fonte carrega; o efeito lá fica 🔒 (P18).
- `useReminderSettings.enable` passa a usar `askReminderPermission`: mesmo pedido, mesma sincronização; muda só o
  momento em que o card mostra "permitido" (achado acima).
- `useRedoQuestionnaire` abre `/welcome`: o refazer dos Ajustes ganha uma tela antes da primeira pergunta. A Hoje
  também usa o hook (`today.tsx:74`, refazer no fim do programa) e passa pelo mesmo caminho.
- `app/index.tsx`: com programa continua indo para a Hoje; sem programa decide entre `/welcome` e `/questions`.
- `plan-review.tsx`: depois de gravar, uma consulta a `getPermission()` antes de navegar.
- `src/ui/index.ts` exporta `SceneSky`, `CharacterFigure`, `IconTile` e `OnboardingIcons`.

## Verificar no `/test`

Afirmações do handoff que a leitura do código não confirma, mais os itens que o próprio handoff deixou para o
`/test`. Os repros são os critérios T1 a T15 do plano.

1. T11b sem quadro sem fundo (handoff: 0 de 6378 quadros contra 7 no controle). Repro: T2 e T3, com o laço de
   `requestAnimationFrame` e o `MutationObserver` do handoff, perfil limpo, ida completa e 3 voltas; incluir 5
   perguntas para trás e para frente.
2. Rolagem zera a cada pergunta com `contentKey`. Repro: T4, pergunta longa no SE, rolar até o fim e avançar; a
   seguinte abre em 0.
3. pt-BR nas três telas, nos dois tamanhos: textos cortados e quebra do título das boas-vindas no SE. Repro: Ajustes →
   Português, refazer o questionário (T14).
4. Toque duplo em "Começar" (T4): voltar uma vez deve levar às boas-vindas. Se empilhar duas perguntas, registrar e
   comparar com `result.tsx`.
5. Linha de 1 px na base do céu no SE, depois do `Math.round` (o handoff não mediu a correção). Repro: `/welcome` a
   375 × 667.
6. Lembretes, ativar (T6) e Ajustes depois de ativar pelos Ajustes: o card passa a "permitido" só quando o
   reagendamento termina. Repro: cenário `ask`, confirmar o plano, "Ativar lembretes" → Hoje; Ajustes mostra
   "Lembretes ativos: N agendados". Num segundo perfil, "Agora não" e ativar pelos Ajustes.
7. "Agora não" (T7), recusa (T8) e permissão já decidida (T9), com `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO`.
8. Refazer (T10): os Ajustes abrem `/welcome`; voltar dali leva aos Ajustes; confirmar com a permissão já decidida
   vai direto para a Hoje; com `ask` de novo, a tela de lembretes volta.
9. Retomar rascunho (T11): 2 respostas, recarregar `/` → pergunta 3 sem boas-vindas.
10. Recarregar em `/reminders` (T12) → Hoje.
11. Toque duplo em "Ativar" (T13): uma navegação só. Contar chamadas de `requestPermission` exige instrumentar o
    `MemoryNotificationScheduler`.
12. Tela de lembretes no SE (T14): rola com os dois botões no rodapé; `centerContent` não corta o topo.
13. Health sem dados (T5) com `noData` e `denied`; com `typical`, o card de resumo sem mudança.
14. Reduzir movimento (T15): personagem parado.
15. Comparação visual com os artboards `Welcome`, `HealthEmpty` e `NotifPermission` (T1), incluindo a faixa escura da
    Q144 e a legenda acima do botão (Q123).
16. E3, depois da correção. Repro: sem programa (perfil limpo ou "Apagar tudo"), abrir `/today` direto pela URL: cai
    em `/welcome`. Com um rascunho de 2 respostas e sem programa, abrir `/today`: cai na pergunta 3.
17. O1, depois da correção. Repro: primeiro uso, 390 × 844, dois cliques em "Começar" com uns 100 ms de intervalo (e
    também a 40, 250 e 400 ms): abre `/questions` uma vez, sem abrir os Ajustes. Voltar leva às boas-vindas, e um
    toque em "Começar" ali abre a pergunta de novo. Meio segundo depois de abrir a pergunta 1, "Restaurar um backup"
    abre os Ajustes normalmente.

O que só existe no iPhone fica na P18 e vira 🔒 no `/test`: máscara e flutuação no iOS, `defaultSource` nativo, pedido
real do iOS, gesto de voltar desligado em `/reminders`, VoiceOver no personagem e nos números.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `entryRoute`, `routeAfterOnboarding`, `askReminderPermission`, `welcomeFigureHeight` | fechada: os quatro arquivos de teste da feature |
| `useReminderPrompt` (trava de um pedido só) | fora de escopo: hook de tela; coberto pelo item 11 |
| `Screen.contentKey`, `OnboardingLoading`, telas novas | fora de escopo: telas não têm teste unitário na v1; cobertas por T1 a T15 |
| Paridade e `engineKeys` com as chaves novas | fechada: testes existentes (o `/test` roda) |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem, e a feature não muda regra |

## Decisões em aberto

- **Q123 (b) tem caminho pronto.** O plano da `review-polish` propõe a prop `afterAction` no `CelebrationScreen`
  (D368 dela), que põe a legenda das boas-vindas abaixo do botão, como no artboard. Recomendação: quando a
  `review-polish` entrar, mover `welcome.caption` para `afterAction`.
- **Q144** (faixa escura atrás do personagem). Recomendação: (a), fica como o artboard até o usuário ver no iPhone.
- **Numeração dos planos seguintes.** A Q140 aparece no plano da `insight-profile-polish` e no da `settings-polish`
  com perguntas diferentes, e o mesmo acontece com a D400 e a D401. Recomendação: o `/develop` da segunda das duas
  renumera.
- Renomear a branch para `feat/v1-screens-visual` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.
- Q122 a Q128 continuam como o plano adotou; a Q128 fica em (a).

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: saída 0, "Checked 368 files … No fixes applied" (depois do E3 e do O1; o arquivo a mais é o teste
  que o `/test` criou).
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Consolidado para o working tree inteiro: auditoria do backlog, `quest-card-scenes`, `today-visual`, `quest-detail`,
`celebrations`, `onboarding-polish` e os planos da `review-polish`, da `insight-profile-polish` e da
`settings-polish`. Parte dos 32 commits da revisão da `celebrations`, com os deltas dela, e substitui aquele plano.
Arquivo que leva mais de uma feature fica num commit só, o mais cedo que precisa dele, e a mensagem diz isso;
separar exigiria `git add -p`.

Mudanças em relação ao plano anterior: entram os commits 11 e 12 (`ui` da `onboarding-polish`), 24 a 28 (`app` da
`onboarding-polish`) e 40 a 42 (planos provisórios). O antigo 32 (`docs(features): onboarding-polish plan`) vira o 39,
com handoff e revisão. Os commits 7 (`tokens.ts`, `Scene.tsx`), 9 (`src/ui/index.ts`), 29 (dicionários), 30
(`AGENTS.md`), 31 (`docs/PENDING.md`) e 32 (`docs/SCREENS.md`) ganham a parte da `onboarding-polish` no corpo da
mensagem. Os demais só mudam de número.

Delta da volta do E3 e do O1: `REPEAT_PRESS_GUARD_MS` fica no commit 7 (`tokens.ts`); `app/(tabs)/today.tsx`
continua no 19, cuja mensagem passa a citar a Hoje sem programa voltando pela entrada; `welcome.tsx` fica no 25 e
`questions.tsx` no 26, que passam a citar a trava. O 29 ganha o `src/i18n/__tests__/onboardingTexts.test.ts` do
`/test`; o 39 ganha `test/criterios-aceite.md` e `test/report.md`. O `afterOnboarding.test.ts` continua no 27.

Antes do primeiro commit: `git diff --cached --stat` vazio (conferido nesta revisão). Do commit 7 ao 29 o
`typecheck` fica vermelho (props novas, imports de módulos que chegam depois, chaves de i18n que só chegam no 29);
entre os commits 13 e 16 o teste do registro de cenas também. O estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, remoção de `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts` |
| 2 | `feat(engine): day quests with the week's frequency, rescue on the board and the check-in prompt` (corpo: `types.ts` também traz os tipos da tela da quest) | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/progression/board.ts`, `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 3 | `feat(engine): quest day, recent days, months, rate and weekly goals for the quest screens` (corpo: `constants.ts` também traz `LEVEL_TIER_START_LEVELS`, usada no commit 4) | `src/engine/constants.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` |
| 4 | `feat(engine): level tiers and celebration events` | `src/engine/xp/level.ts`, `src/engine/xp/xp.ts`, `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/celebrations.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 5 | `feat(data): remember the check-in day and the celebrations already shown` (corpo: duas features) | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 6 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 7 | `feat(ui): full-scene quest card with the check pop, the rising XP and a tap that opens the quest` (corpo: as cinco features; `tokens.ts` leva também o hero da tela da quest, os tokens das celebrações, os das telas de apresentação e a trava de toque repetido; `Scene.tsx` leva o fundo das celebrações, o `defaultSource` do `SceneBackdrop` e o `veilStops` exportado) | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/icons/QuestIcons.tsx` |
| 8 | `feat(ui): bottom sheet, option row, pill, notice and chain card` (corpo: o `ChainCard` já repassa o toque que abre a quest; o `Button` ganha a variante dourada das celebrações) | `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/ChainCard.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/icons/TodayIcons.tsx` |
| 9 | `feat(ui): hero screen, month calendar grid and icon button over a scene` (corpo: o `StatTile` ganha o ícone das celebrações; o `index.ts` exporta o que as cinco features criaram) | `src/ui/components/HeroScreen.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/components/CalendarGrid.tsx`, `src/ui/index.ts` |
| 10 | `feat(ui): celebration screen, glow, pop-in, level bar and cropped image` | `src/ui/components/CelebrationScreen.tsx`, `src/ui/components/CelebrationGlow.tsx`, `src/ui/components/CroppedImage.tsx`, `src/ui/components/LevelBar.tsx`, `src/ui/components/PopIn.tsx`, `src/ui/components/ProgressBar.tsx` |
| 11 | `feat(ui): remount only the screen content on a key change and center short content` | `src/ui/components/Screen.tsx` |
| 12 | `feat(ui): sky scene, floating character figure and icon tile for intro screens` | `src/ui/components/SceneSky.tsx`, `src/ui/components/CharacterFigure.tsx`, `src/ui/components/IconTile.tsx`, `src/ui/icons/OnboardingIcons.tsx` |
| 13 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 14 | `feat(assets): add the celebration scene and the character sheet` | `assets/illustrations/extras/celebration.webp`, `assets/illustrations/extras/character_sheet.webp` |
| 15 | `docs(assets): switch quest scenes to 3:2 with a focus point and add the extras folder` | `assets/README.md` |
| 16 | `feat(app): link the scenes, their focus points and the celebration art` (corpo: duas features) | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 17 | `feat(app): energy check-in and skip in bottom sheets` (corpo: o convite espera a fila de celebrações esvaziar) | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `src/features/today/EnergyCheckin.tsx` e `src/features/today/SkipReasonPicker.tsx` |
| 18 | `feat(app): celebrate a completion before the quest moves to done` (corpo: `useQuestActions` também enfileira as celebrações depois de gravar) | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts` |
| 19 | `feat(app): Today in the prototype layout with full-scene quest cards` (corpo: quatro features; o toque no texto do card abre a tela da quest; sem programa, a Hoje volta pela entrada, que decide entre boas-vindas e pergunta) | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/TodayQuestList.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 20 | `feat(app): quest screen and quest history` (corpo: `app/_layout.tsx` também monta o host das celebrações) | `app/_layout.tsx`, `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailActions.ts`, `src/features/quest/useQuestHistory.ts`, `src/features/quest/useQuestDetailText.ts`, `src/features/quest/leave.ts`, `src/features/quest/QuestDetailTiles.tsx`, `src/features/quest/RecentDays.tsx`, `src/features/quest/QuestMonthCard.tsx`, `src/features/quest/QuestWeekGoals.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` |
| 21 | `feat(app): Insight links each quest to its history` | `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, remoção de `src/features/insight/QuestHistory.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts` |
| 22 | `feat(app): queue the celebrations of a completion or a review, once each` | `src/state/celebrations.ts`, `src/state/__tests__/celebrations.test.ts`, `src/features/celebrations/marks.ts`, `src/features/celebrations/celebrateCompletion.ts`, `src/features/celebrations/celebrateReview.ts`, `src/features/celebrations/__tests__/marks.test.ts`, `src/features/celebrations/__tests__/celebrate.test.ts`, `src/features/review/useSaveReview.ts` |
| 23 | `feat(app): day complete, level up and habit formed screens` | `src/features/celebrations/CelebrationHost.tsx`, `src/features/celebrations/DayCompleteView.tsx`, `src/features/celebrations/LevelUpView.tsx`, `src/features/celebrations/GraduationView.tsx`, `src/features/celebrations/AttributeRow.tsx`, `src/features/celebrations/useCelebrationText.ts` |
| 24 | `refactor(app): share the reminder permission request between Settings and the onboarding` | `src/features/reminders/askReminderPermission.ts`, `src/features/reminders/__tests__/askReminderPermission.test.ts`, `src/features/reminders/useReminderSettings.ts` |
| 25 | `feat(app): open the first use and the questionnaire retake on a welcome screen` (corpo: com rascunho e sem programa, a entrada retoma a pergunta; um segundo toque rápido em "Começar" é ignorado) | `app/(onboarding)/welcome.tsx`, `app/index.tsx`, `src/features/onboarding/entryRoute.ts`, `src/features/onboarding/__tests__/entryRoute.test.ts`, `src/features/onboarding/welcomeArt.ts`, `src/features/onboarding/__tests__/welcomeArt.test.ts`, `src/features/onboarding/useOnboardingGate.ts`, `src/features/backup/useRedoQuestionnaire.ts` |
| 26 | `fix(app): keep the onboarding backdrop between questions and while a route loads` (corpo: o `plan-review.tsx` usa o mesmo carregamento e entra no commit 27; "Restaurar um backup" ignora o segundo toque de um toque duplo em "Começar") | `src/features/onboarding/OnboardingLoading.tsx`, `app/(onboarding)/questions.tsx`, `app/(onboarding)/result.tsx`, `app/(onboarding)/if-then.tsx` |
| 27 | `feat(app): explain the reminders and ask for them after confirming the plan` (corpo: só com a permissão ainda não pedida; `plan-review.tsx` também troca o carregamento pelo do commit 26) | `app/(onboarding)/reminders.tsx`, `app/(onboarding)/_layout.tsx`, `app/(onboarding)/plan-review.tsx`, `src/features/onboarding/afterOnboarding.ts`, `src/features/onboarding/__tests__/afterOnboarding.test.ts`, `src/features/reminders/useReminderPrompt.ts`, `src/features/reminders/ReminderIntroCard.tsx` |
| 28 | `feat(app): say Apple Health can be connected later when there is no data` | `app/(onboarding)/health.tsx` |
| 29 | `feat(i18n): Today, sheets, quest card, quest screen, celebration and onboarding texts` (corpo: as cinco features; `welcome.*`, `notifPermission.*` e `healthRead.noData.*` são da `onboarding-polish`) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/__tests__/onboardingTexts.test.ts` |
| 30 | `docs(claude): list the scene, Today, quest screen, celebration and intro screen components of the design system` | `AGENTS.md` |
| 31 | `docs(docs): add the Expo Go checks for the new Today, the quest screen, the celebrations and the welcome to pending items` | `docs/PENDING.md` |
| 32 | `docs(docs): add the quest screen, its history, the celebrations, the welcome and the reminder prompt to the screen inventory` | `docs/SCREENS.md` |
| 33 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 34 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}.md` + `docs/features/{backup-settings,insight-profile,onboarding-questionnaire,reminders,today-screen,weekly-review}/spec.md` |
| 35 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 36 | `docs(features): today-visual` | `docs/features/today-visual/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 37 | `docs(features): quest-detail` | `docs/features/quest-detail/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 38 | `docs(features): celebrations` | `docs/features/celebrations/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 39 | `docs(features): onboarding-polish` | `docs/features/onboarding-polish/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` |
| 40 | `docs(features): review-polish plan` (provisório: só plano e `STATE.md`) | `docs/features/review-polish/STATE.md`, `docs/features/review-polish/analyze/plan.md` |
| 41 | `docs(features): insight-profile-polish plan` (provisório) | `docs/features/insight-profile-polish/STATE.md`, `docs/features/insight-profile-polish/analyze/plan.md` |
| 42 | `docs(features): settings-polish plan` (provisório) | `docs/features/settings-polish/STATE.md`, `docs/features/settings-polish/analyze/plan.md` |

Conferência: os 247 caminhos de `git status --porcelain -uall` caem cada um em exatamente um commit, conferido por
script depois da correção do E3 e do O1 e com este arquivo já gravado. Nenhum caminho de `test/e2e/` aparece: o `.gitignore`
descarta os screenshots. Se os planejadores de `review-polish`, `insight-profile-polish` ou `settings-polish` mexerem
de novo em `specs/*-polish.md` antes do commit 33, essas mudanças vão junto com a auditoria; conferir o diff desses
arquivos antes de commitar. Varri os artefatos dos commits 34 a 42: nenhum token, senha ou dado de saúde real.

Título de PR sugerido: `feat(app): Today in the prototype visual, the quest screen, the celebrations and the welcome`.

Commits realizados: _(o orquestrador preenche)_
