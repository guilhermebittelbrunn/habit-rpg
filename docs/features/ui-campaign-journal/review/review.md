# Revisão: redesign "Diário de campanha"

Escopo: o working tree inteiro da feature (fundação, quatro frentes, skills de terceiros, README e GIF). A revisão leu
o diff e os arquivos novos, rodou `pnpm check` e `pnpm typecheck` e não executou o app nem a suíte de testes.

## Branch

| Campo | Valor |
|-------|-------|
| Nome | `feat/ui-campaign-journal` |
| Origem | renomeada de `guilhermebittelbrunn/claude-feat-ui-design` com `git branch -m` |
| Por que renomear foi seguro | nenhum commit além de `main` (`git log main..HEAD` vazio), sem upstream, sem branch remota |
| Base | `main` em `f8afa7c` |
| Regex do `.claude/rules/git-commits.md` | passa (`branch OK: feat/ui-campaign-journal`) |
| Prefixo de camada | omitido: o diff toca `ui`, `app`, `i18n`, `config`, `claude`, `specs` e `docs` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção (corrigidos nesta revisão)

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/ui/components/Sheet.tsx:86` | O efeito de entrada dependia de `sheetHeight`. Qualquer mudança de altura com a folha aberta (mensagem de erro que aparece, teclado que aperta a folha com `avoidKeyboard`) jogava a folha para baixo e repetia a mola de entrada. O `Sheet` antigo dependia só de `visible`. | Uma `ref` marca que a entrada já começou nesta abertura; zera quando `visible` volta a `false`. |
| `src/ui/components/Screen.tsx:21` | O degradê do rodapé usava o id fixo `screenFooterFade`. No web a pilha mantém telas anteriores montadas, e `url(#id)` resolve para o primeiro elemento do documento, que pode estar numa tela escondida. O `HeroScreen` e o resto do app já usam `useGradientId` por esse motivo. | Passou a usar `useGradientId("screenFooterFade")`. |
| `src/ui/tokens.ts` | 14 tokens perderam o último uso com o redesign: `RANK_BADGE_SIZE`, `SHEET_ENTER_OFFSET`, `SHEET_ENTER_DURATION_MS`, `SHEET_ENTER_EASING`, `PROFILE_COMPANION_SIZE`, `POP_FROM_SCALE`, `POP_EASING`, `MEDAL_POP_FROM_DEGREES`, `MEDAL_POP_FROM_SCALE`, `JOURNEY_CARD_ART_HEIGHT`, `DECISION_DOT_SIZE`, `ATTRIBUTE_TILE_GAP`, `PROFILE_AVATAR_SIZE`, `CLASS_PORTRAIT_SIZE`. | Removidos. Nenhum arquivo de `src/`, `app/`, testes ou docs fora de `docs/features/` cita esses nomes. |
| `src/ui/motion.ts` | `NATIVE_DRIVER` ficou sem nenhum consumidor depois da saída do `Animated` do React Native, e o `AGENTS.md` já não o descreve. | Removido. |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | Quatro chaves sem uso: `today.foundation.eyebrow` (o rótulo da abertura do dia substituiu), `insight.commitment.value` (virou `percent` + `share`), `insight.attributes.row` e `insight.attributes.projection` (a tabela de atributos lê os números puros). | Removidas nos dois idiomas. |
| `src/features/insight/useInsightText.ts:20` | `AttributeLine.change` e `AttributeLine.projection` continuavam sendo montados só para as duas chaves acima não ficarem órfãs; nenhuma tela lê esses campos. | Campos removidos; `values` passou a documentar que a projeção é `null` depois do Dia 66. |
| `AGENTS.md` § Design system | Ainda descrevia o `Notice` com borda colorida, o `Sheet` sem o arrastar para fechar e as boas-vindas montadas sobre o `CelebrationScreen`; não citava o `ListGroup`. | As quatro linhas foram atualizadas. |
| `docs/design/README.md`, `docs/SCREENS.md` | Pediam JetBrains Mono nos rótulos, margem de 16, raios antigos e "`Animated` ou Reanimated". | Atualizados para a tipografia, as medidas e o movimento atuais. |
| `README.md` § Design | Dizia que o app vibra em quatro momentos; o código também vibra nos botões cheios (`light`), na ação destrutiva (`medium`) e no erro de gravação (`error`). | Frase alinhada ao código. |

### 🟢 Sugestão / nit (não aplicados)

| Arquivo:linha | Observação |
|---------------|------------|
| `src/ui/components/Button.tsx:109` | `goldPressed: { opacity: 0.9 }` não tem efeito: o `animatedStyle` do `PressableScale` vem por último no array e sempre define `opacity`. O botão dourado pressionado só afunda. Um tom dourado escuro em `tokens.ts` resolveria. |
| `src/ui/components/OptionRow.tsx:102`, `ChoiceList.tsx:47`, `ScaleSelector.tsx:50`, `HoldButton.tsx:114`, `src/features/review/DecisionList.tsx:50` | Escalas de toque soltas (0,98 e 0,94), enquanto `PRESS_SCALE`, `QUEST_CARD_PRESS_SCALE`, `CHECK_PRESS_SCALE` e `LARGE_PRESS_SCALE` já são tokens. |
| `src/ui/components/Screen.tsx:154`, `src/ui/components/Sheet.tsx:112` | `maxWidth: 560` e `activeOffsetY: [-8, 8]` sem nome. |
| `src/ui/components/StatLedger.tsx:43` | O rótulo lido pelo VoiceOver junta `label`, `": "` e `value` fora do dicionário. A pontuação é neutra em pt-BR e en, mas foge da regra de texto só pelo `src/i18n`. Os usos atuais podem passar `accessibilityLabel`. |
| `src/ui/components/Card.tsx:27` | `overflow: "hidden"` agora vale para todo `Card`; qualquer filho posicionado fora da borda (selo, sombra) passa a ser cortado. Não achei caso assim lendo o código; fica na lista do `/test`. |

### ✅ OK

- Motor, dados e saúde intactos: nenhum arquivo de `src/engine`, `src/data` ou `src/health` no diff. `usePhaseLabel` lê `programPhases()` do motor num hook, sem regra nova.
- Nenhum `Animated` nem `Easing` do React Native em `src/` ou `app/` (busca em import de uma e de várias linhas).
- Reanimated 4 usado do jeito certo nos arquivos lidos: `.get()`/`.set()`, leitura de shared value só dentro de `useAnimatedStyle`, `scheduleOnRN` em callback de fim de animação e no `onDeactivate` do gesto, nunca por quadro; `'worklet'` explícito nos callbacks do `usePanGesture`; `cancelAnimation` na desmontagem do `CelebrationGlow`, `PopIn` e `QuestCheck`.
- `GestureHandlerRootView` na raiz (`app/_layout.tsx`) e dentro do `Modal` do `Sheet`, como o gesture-handler exige.
- "Reduzir movimento" respeitado em `PressableScale`, `Reveal`/`enterFrom`, `Sheet`, `ConfirmDialog`, `PopIn`, `CelebrationGlow`, `XpRise`, `ChoiceMark`, `HoldButton`, `ProgressBar` e `useQuestPressFeedback`.
- As quatro dependências novas estão na versão que o Expo SDK 58 empacota (`bundledNativeModules.json`: reanimated 4.7.1, worklets 0.13.0, gesture-handler ~3.3.0, expo-haptics ~58.0.7, instalado 58.0.8) e entraram na lista de módulos do `AGENTS.md`.
- Nenhum hex fora de `src/ui/tokens.ts`; cores novas (`sunken`, `raised`, `accentDeep`, `textFaint`, `borderStrong`) e o `danger` mais claro estão no arquivo de tokens.
- Chaves novas de i18n presentes nos dois idiomas, com tradução coerente (`today.header.phase`, `progressCount`, `insight.commitment.percent`/`share`, `insight.attributes.columnProjection`, `profile.streak.statLabel`/`number`).
- `accessibilityRole` e `accessibilityLabel` preservados nos pressionáveis trocados por `PressableScale`. Onde o rótulo saiu de um elemento, ele foi para outro: o progresso do questionário está na barra do `QuestionProgress`, os atributos da celebração no `StatLedger`, o rádio de idioma no `ListRow` com `groupRole="radiogroup"`.
- `Reveal` só aparece em telas raras (onboarding, revisão, fim do ciclo, celebrações). As abas não têm entrada animada e a troca de aba usa `animation: "none"`.
- Comentários de código sem referência ao fluxo de agents, frentes ou plano.
- Skills de terceiros: `biome.json` ignora `.claude/`, então elas não entram nos gates. A busca por chave, token e senha só achou placeholders de exemplo (`Bearer tk_your_key`, `${THINKUI_KEY}`) nos `SKILL.md` do ThinkUI.
- Artefatos da feature, `README.md` e spec sem dado sensível. O GIF foi capturado no `pnpm web`, que usa o provider de saúde simulado; só o primeiro quadro foi conferido a olho.

### Divergências em relação à spec

- A spec pede háptico "em quatro momentos"; o contrato do plano e o código vibram também nos botões cheios, na ação destrutiva e no erro de gravação. O README passou a descrever o comportamento real; a spec fica para o `/spec --sync`.
- `specs/BACKLOG.md` ainda não lista `ui-campaign-journal`.

## Raio de impacto

- `src/ui/tokens.ts`: valores existentes mudaram (`radius` de 8/12/16/24 para 10/14/20/28, tipografia inteira, `PROGRESS_BAR_HEIGHT` de 8 para 6, `SHEET_HANDLE_WIDTH` de 40 para 36, `danger` para `#E5615B`). Afeta toda tela que usa `radius`, `typography` ou `ProgressBar`, ou seja, o app inteiro. O `heading` deixou de ser Unbounded e virou Inter Bold, e o `label` deixou de ser JetBrains Mono.
- `Button`: altura mínima de 44 para 52 (`compact` volta a 44), háptico padrão por variante, rótulo até 2 linhas. Usado em todas as telas com ação; o `HoldButton` passou a importar `BUTTON_HEIGHT` dele.
- `Card`: sem borda por padrão, prop `tone` nova e `overflow: "hidden"`. Todos os chamadores antigos continuam compilando.
- `Screen`: margem lateral de 16 para 20, rodapé sem linha e com degradê, espaçamento entre blocos de 16 para 20.
- `Sheet`: mesma API (`visible`, `onClose`, `dismissible`, `avoidKeyboard`); entrada com mola e arrastar para fechar. Usado por `EnergySheet`, `SkipSheet`, `SessionLogSheet` e `DecisionSheet`.
- `DayNavigator`: as props `access` e `onBackToToday` saíram e foram para `DayAccessNote`; o único chamador era `app/(tabs)/today.tsx`, já ajustado.
- `TodayNotices`: a prop `foundation` saiu; o aviso virou `FoundationNote`, chamado direto em `today.tsx`.
- `radarSize`: a fórmula desconta a margem de 20 e o padding do bloco; o radar do Insight e o do onboarding (`JourneyAttributesCard`) ficam 8 pt menores.
- `XpRise.style` aceita `TextStyle` (superconjunto); `Chip`, `Pill`, `IconButton`, `SectionLabel`, `AppText`, `CelebrationScreen`, `SceneBanner` e `PopIn` só ganharam props opcionais.
- `src/ui/index.ts` passou a exportar `ListGroup`, `PressableScale`, `Reveal`, `StatLedger` e `haptics`.

## Verificar no `/test`

Antes de tudo: segundo os quatro handoffs, o Metro em `localhost:8081` servia um bundle velho, sem as mudanças das
frentes. O `/test` precisa de um Metro que veja o working tree atual; esse servidor é do usuário e não deve ser
derrubado pelo QA sem combinar.

| # | Afirmação ou risco | Repro sugerido |
|---|--------------------|----------------|
| 1 | Folha aberta não repete a entrada quando a altura muda (correção desta revisão) | `SessionLogSheet` com o campo focado a 375 × 667; `SkipSheet` com erro de gravação. A folha fica parada. |
| 2 | Folha fecha ao arrastar a alça por distância (120 pt) ou velocidade, e volta com mola abaixo disso | Abrir o check-in; arrastar devagar 60 pt e soltar (volta); arrastar 150 pt (fecha); peteleco curto (fecha). |
| 3 | Degradê do rodapé visível em toda tela com `footer`, mesmo com outras telas na pilha (correção desta revisão) | Percorrer boas-vindas → perguntas → saúde → resultado e voltar; o rodapé de cada passo tem o degradê sobre o conteúdo rolado. |
| 4 | `Reveal` no web sem sobreposição e com o espaço de baixo do conteúdo | Boas-vindas, lembretes e contrato com movimento ligado, a 390 × 844 e 375 × 667. |
| 5 | `ProgressBar` não anima ao abrir Insight e Perfil; anima ao mudar de valor | Abrir as abas (barra já cheia no valor); marcar uma quest e ver a barra do dia andar. |
| 6 | Hoje em pt-BR a 375 × 667 sem texto cortado (frente A não conseguiu trocar o idioma) | Hoje com o rótulo da fase, "Dia N / 66", data e a linha de streak, nível e XP. |
| 7 | Estados da Hoje preservados | `QuestCard` sozinho (perfil com âncoras diferentes), resgate com faixa e com a sombra quadrada do vício, "Começa em N dias", dia passado só leitura, programa concluído com a arte `cycle_end`. |
| 8 | `SegmentBar` novo e folhas da Hoje | `SkipSheet` por toque longo; `SessionLogSheet` trocando de segmento. |
| 9 | Histórico da quest com `HeroScreen` e botão voltar sobre a cena | Detalhe da quest → "Ver histórico". |
| 10 | "Reduzir movimento" | `agent-browser set media dark reduced-motion` e recarregar a página: cards só escurecem, sem pop, sem "+XP", raios parados, folha e diálogo só com opacidade. |
| 11 | Erro inline do `NumberField` | Pergunta B8: digitar 999 na altura e sair do campo; borda `danger` e texto da faixa. |
| 12 | Contrato vindo do fim do ciclo | `/(onboarding)/contract?from=cycle` mostra só a capa do epílogo. |
| 13 | Insight com dados | Dia 2+ com contrato: porcentagem, traço da meta em 70% da barra e tom dourado quando bate a meta; constância com dias fechados e o ponto de hoje; taxas com a linha da quest mais baixa como link; tabela de atributos sem corte a 375. |
| 14 | Jornada e Insight depois do Dia 22 e do Dia 66 | Relógio deslocado (`hrpgClockOffsetMs`): região passada acinzentada com selo, trilha laranja, "Ciclo completo". |
| 15 | Perfil | Nível de dois e três dígitos no display a 375 pt; hábitos formados com itens; medalha do contrato pago. |
| 16 | Ajustes | Rádio de idioma com `checked` certo; importar backup com o resumo dentro do grupo; no apagar, o "Cancelar" do segundo passo começa na altura do "Sim, quero apagar" do primeiro ou abaixo (medir o `y` dos dois). |
| 17 | `ConfirmDialog` | Abrir e cancelar o refazer questionário: entra em escala e sai mais rápido; com reduzir movimento, só opacidade. |
| 18 | Celebrações (roteiro da frente D) | Dia completo, nível (relógio +1 dia), marco de streak, hábito formado com nome longo, troca de fase, fim do ciclo depois da revisão 10. Ordem herói → números → texto → botão, nada cortado a 375. |
| 19 | Revisão | Semana 1 com capa e semana sem capa; resultado com decisão (taxa abaixo de 25% por duas semanas) para ver o bloco laranja e a folha. |
| 20 | `Card` com `overflow: "hidden"` não corta filhos | Conferir os cards da Hoje, do onboarding (`PlanQuestCard`, `WeekOneCard`) e da revisão. |
| 21 | Paridade de i18n depois da remoção das quatro chaves | `pnpm test` (teste de paridade). |

Háptico, sensação do toque e fluidez em build de release só existem no iPhone; os três itens estão em
`docs/PENDING.md`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `radarSize` mudou de fórmula e não tem teste | aberta: função pura, um teste de dois casos (largura pequena e o teto `RADAR_MAX_SIZE`) basta |
| Lógica de `usePhaseLabel` (qual fase contém o dia) sem teste; vive dentro do hook | aberta: dá para extrair para função pura e testar Dia 1, 21, 22, 66 e 67 |
| `staggerDelay` (índices negativos e além do último degrau) sem teste | aberta, baixa prioridade |
| `dayOpeningScene` | fechada: `src/features/today/__tests__/dayOpeningScene.test.ts`, 5 casos |
| Componentes de `src/ui` e telas | fora de escopo: a v1 não tem teste unitário de tela; cobertura pelo `/test` |
| Motor | fora de escopo: o motor não mudou |

## Decisões em aberto

1. **GIF de 4,5 MB no git** (`docs/media/habit-rpg.gif`). Opções: versionar como está; reduzir antes (menos quadros ou
   paleta menor, mirando abaixo de 2 MB); ou hospedar fora e linkar. Recomendação: reduzir antes do commit, porque o
   binário fica no histórico para sempre.
2. **Skills de terceiros**: 24 pastas, das quais `design-taste-frontend` tem 2 MB (um script de 1 MB) e as 14
   `founder-*` não têm relação com o app. Opções: versionar todas, como pedido; ou versionar só as de design e movimento
   e manter as `founder-*` fora do repo (em `~/.claude/skills/`). Recomendação: seguir o pedido e versionar todas, em
   dois commits separados, para dar para reverter as `founder-*` sozinhas.
3. **Spec x código no háptico**: aceitar o contrato do plano (mais momentos que os quatro da spec) e ajustar a spec no
   `/spec --sync`. Recomendação: aceitar.
4. **Pedido da frente C**: `ReminderPermissionCard` e `AnchorTimeList` ainda são `Card` entre grupos de lista nos
   Ajustes. Recomendação: fatia curta depois, fora deste PR.
5. **Commits intermediários não passam nos gates sozinhos**: tokens removidos e props trocadas só fecham quando todos os
   commits de `ui` e `app` estão aplicados. A ponta da branch passa. Recomendação: aceitar, como nos PRs anteriores
   (merge por squash).

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | 533 arquivos, nenhuma correção, sem erro (antes e depois das correções) |
| `pnpm typecheck` | sem erro (antes e depois das correções) |
| `pnpm test` | não rodado nesta etapa; é do `/test` |

## Plano de commits

Ordem: `config` → `ui` → `app` → `i18n` → `claude` → `specs` → `docs` → `docs(features)`.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `chore(config): add reanimated, worklets, gesture handler and expo-haptics` | `package.json`, `pnpm-lock.yaml` |
| 2 | `chore(config): ignore brag-slim output` | `.gitignore` |
| 3 | `feat(ui): add surface, type scale and motion tokens` | `src/ui/tokens.ts` |
| 4 | `feat(ui): add motion helpers, haptics, PressableScale and Reveal` | `src/ui/motion.ts`, `src/ui/haptics.ts`, `src/ui/components/PressableScale.tsx`, `src/ui/components/Reveal.tsx` |
| 5 | `feat(ui): restyle base components with press feedback` | `src/ui/components/AppText.tsx`, `Button.tsx`, `Card.tsx`, `IconButton.tsx`, `ProgressBar.tsx`, `Screen.tsx`, `SectionLabel.tsx` |
| 6 | `feat(ui): spring the sheet in and drag its handle to dismiss` | `src/ui/components/Sheet.tsx` |
| 7 | `feat(ui): quest card, check pop and xp rise on reanimated` | `src/ui/components/QuestCard.tsx`, `QuestControls.tsx`, `ChainCard.tsx`, `XpRise.tsx` |
| 8 | `feat(ui): chips, pills, segments and notices without borders` | `src/ui/components/Chip.tsx`, `Pill.tsx`, `SegmentBar.tsx`, `Notice.tsx` |
| 9 | `feat(ui): option marks, scale cells and hold button on reanimated` | `src/ui/components/OptionRow.tsx`, `ChoiceList.tsx`, `ScaleSelector.tsx`, `NumberField.tsx`, `HoldButton.tsx` |
| 10 | `feat(ui): add ListGroup grouped list` | `src/ui/components/ListGroup.tsx` |
| 11 | `feat(ui): restyle charts, meters and stat tiles` | `src/ui/components/RadarChart.tsx`, `ConsistencyBars.tsx`, `MeterRow.tsx`, `StatTile.tsx`, `LevelBar.tsx`, `CalendarGrid.tsx` |
| 12 | `feat(ui): add ArtHeader and faded tone to SceneBanner` | `src/ui/components/SceneBanner.tsx` |
| 13 | `feat(ui): scale and fade the confirm dialog on reanimated` | `src/ui/components/ConfirmDialog.tsx` |
| 14 | `feat(ui): celebration pop, glow and staggered entrance` | `src/ui/components/PopIn.tsx`, `CelebrationGlow.tsx`, `CelebrationScreen.tsx` |
| 15 | `feat(ui): footer fade and screen gutter on HeroScreen` | `src/ui/components/HeroScreen.tsx` |
| 16 | `feat(ui): add StatLedger and export the new components` | `src/ui/components/StatLedger.tsx`, `src/ui/index.ts` |
| 17 | `feat(app): gesture root, quiet tab bar and Inter weights` | `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `src/features/app/loadFonts.ts` |
| 18 | `feat(app): open the today screen on the phase art with the day bar` | `app/(tabs)/today.tsx`, `src/features/today/DayNavigator.tsx`, `DayOpening.tsx`, `dayOpeningScene.ts`, `__tests__/dayOpeningScene.test.ts`, `usePhaseLabel.ts`, `TodayHeader.tsx`, `TodayNotices.tsx`, `SkipSheet.tsx` |
| 19 | `feat(app): haptics on quest completion and failed saves` | `src/features/today/useQuestActions.ts`, `src/features/today/useCheckin.ts` |
| 20 | `feat(app): quest detail and history with a stat line and the scene hero` | `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/StatLine.tsx`, `QuestDetailTiles.tsx`, `SessionLogSheet.tsx` |
| 21 | `feat(app): pin the questionnaire progress above the questions` | `app/(onboarding)/questions.tsx`, `src/features/onboarding/QuestionProgress.tsx` |
| 22 | `feat(app): staggered onboarding steps and lighter plan cards` | `app/(onboarding)/welcome.tsx`, `health.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx`, `journey-summary.tsx`, `contract.tsx`, `reminders.tsx`, `src/features/onboarding/CommitmentPledgeCard.tsx`, `HealthSummaryCard.tsx`, `JourneyAttributesCard.tsx`, `PlanQuestCard.tsx`, `StartDatePicker.tsx`, `WeekOneCard.tsx`, `src/features/reminders/ReminderIntroCard.tsx` |
| 23 | `style(app): boot and onboarding errors on the new type scale` | `src/features/app/BootError.tsx`, `src/features/onboarding/OnboardingError.tsx` |
| 24 | `feat(app): insight opens on the region art with a fixed attribute table` | `app/(tabs)/insight.tsx`, `src/features/insight/AttributeCard.tsx`, `CommitmentCard.tsx`, `ConsistencyCard.tsx`, `QuestHistoryLinks.tsx`, `WeekRatesCard.tsx`, `radarSize.ts`, `useInsightText.ts`, `src/features/journey/JourneyCard.tsx` |
| 25 | `feat(app): character sheet profile with the portrait and level` | `app/(tabs)/profile.tsx`, `src/features/profile/CompanionCard.tsx`, `ContractMedal.tsx`, `FormedHabitList.tsx`, `PillarList.tsx`, `ProfileHeader.tsx`, `ProfileStats.tsx` |
| 26 | `feat(app): journey regions joined by a trail` | `app/journey.tsx`, `src/features/journey/JourneyRegion.tsx` |
| 27 | `feat(app): settings and backup as grouped lists` | `app/settings.tsx`, `src/features/settings/HealthSourceCard.tsx`, `LanguagePicker.tsx`, `src/features/backup/BackupCard.tsx`, `BackupReminder.tsx`, `EraseAllCard.tsx`, `ImportSummary.tsx`, `RedoQuestionnaireCard.tsx` |
| 28 | `feat(app): celebrations with stat ledgers and a success haptic` | `src/features/celebrations/AttributeRow.tsx`, `CelebrationHost.tsx`, `DayCompleteView.tsx`, `GraduationView.tsx`, `LevelUpView.tsx`, `PhaseChangeView.tsx`, `StreakMilestoneView.tsx`, `src/features/milestones/PhaseTimeline.tsx` |
| 29 | `feat(app): weekly review with a decision block and stat ledgers` | `app/review/index.tsx`, `app/review/result.tsx`, `src/features/review/DecisionList.tsx`, `ReviewQuestCard.tsx`, `ReviewReminder.tsx`, `SuggestionCard.tsx` |
| 30 | `feat(app): cycle end cover and ledger` | `src/features/milestones/CycleEndView.tsx` |
| 31 | `feat(i18n): add redesign keys and drop the orphaned ones` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 32 | `chore(claude): add design and motion skills from public repos` | `.claude/skills/README.md`, `.claude/skills/{thinkui,thinkui-anti-slop,uizze-ui,anti-ui-slop,design-taste-frontend,emil-design-eng,animate-expo,choreograph,web-design-guidelines,brag-slim}/` |
| 33 | `chore(claude): add founder skills` | `.claude/skills/founder-*/` (14 pastas) |
| 34 | `docs(claude): describe motion, haptics and grouped lists in AGENTS.md` | `AGENTS.md` |
| 35 | `docs(specs): ui campaign journal spec` | `specs/ui-campaign-journal.md` |
| 36 | `docs(docs): add README with a demo gif` | `README.md`, `docs/media/habit-rpg.gif` |
| 37 | `docs(docs): update typography and motion notes for the redesign` | `docs/SCREENS.md`, `docs/design/README.md` |
| 38 | `docs(docs): add pending iPhone checks for the redesign` | `docs/PENDING.md` |
| 39 | `docs(features): ui-campaign-journal` | `docs/features/ui-campaign-journal/` |

Nenhum arquivo do `git status` fica fora. `brag-output/` está no `.gitignore` e não aparece.

## Commits realizados

O usuário aprovou o plano e pediu os 39 commits em sequência, sem parar entre blocos. Cada commit foi conferido com `git show --name-only` contra a lista do plano, sem divergência. Antes do commit, o GIF do README foi regerado em 420 px e 10 fps (1,8 MB), como o usuário escolheu. Os commits foram enviados ao remoto com `git push -u origin feat/ui-campaign-journal`. O último commit recebeu, por emenda antes do push, esta seção e a linha `review` do `STATE.md`, por isso o hash dele difere do registrado na primeira execução.

1. `473c223` chore(config): add reanimated, worklets, gesture handler and expo-haptics
2. `9502d7b` chore(config): ignore brag-slim output
3. `4a5ef10` feat(ui): add surface, type scale and motion tokens
4. `b3db3ff` feat(ui): add motion helpers, haptics, PressableScale and Reveal
5. `8ab4b97` feat(ui): restyle base components with press feedback
6. `0eb43be` feat(ui): spring the sheet in and drag its handle to dismiss
7. `3fe65ac` feat(ui): quest card, check pop and xp rise on reanimated
8. `0301c86` feat(ui): chips, pills, segments and notices without borders
9. `315e637` feat(ui): option marks, scale cells and hold button on reanimated
10. `328e697` feat(ui): add ListGroup grouped list
11. `77302de` feat(ui): restyle charts, meters and stat tiles
12. `f564ef0` feat(ui): add ArtHeader and faded tone to SceneBanner
13. `1a163ee` feat(ui): scale and fade the confirm dialog on reanimated
14. `f54bbc0` feat(ui): celebration pop, glow and staggered entrance
15. `cace321` feat(ui): footer fade and screen gutter on HeroScreen
16. `d5605e0` feat(ui): add StatLedger and export the new components
17. `cafd471` feat(app): gesture root, quiet tab bar and Inter weights
18. `c988071` feat(app): open the today screen on the phase art with the day bar
19. `580ab0b` feat(app): haptics on quest completion and failed saves
20. `d36ee1c` feat(app): quest detail and history with a stat line and the scene hero
21. `6787059` feat(app): pin the questionnaire progress above the questions
22. `e12e45d` feat(app): staggered onboarding steps and lighter plan cards
23. `a851639` style(app): boot and onboarding errors on the new type scale
24. `7cc6df8` feat(app): insight opens on the region art with a fixed attribute table
25. `e6b5f8c` feat(app): character sheet profile with the portrait and level
26. `2f8b585` feat(app): journey regions joined by a trail
27. `c696beb` feat(app): settings and backup as grouped lists
28. `2ac075c` feat(app): celebrations with stat ledgers and a success haptic
29. `d6afcd7` feat(app): weekly review with a decision block and stat ledgers
30. `ef7bc09` feat(app): cycle end cover and ledger
31. `06d734e` feat(i18n): add redesign keys and drop the orphaned ones
32. `517b78f` chore(claude): add design and motion skills from public repos
33. `6a87d21` chore(claude): add founder skills
34. `2c5abf7` docs(claude): describe motion, haptics and grouped lists in AGENTS.md
35. `fc02798` docs(specs): ui campaign journal spec
36. `c7c42e7` docs(docs): add README with a demo gif
37. `fa455f1` docs(docs): update typography and motion notes for the redesign
38. `0f42f17` docs(docs): add pending iPhone checks for the redesign
39. `1e3c4c9` docs(features): ui-campaign-journal

Título de PR sugerido: `feat(app): campaign journal redesign with reanimated motion and haptics`

## Rodada 2

Escopo: só o delta do working tree depois do `/test`. Os 39 commits já enviados a `origin` ficaram fora. O delta tem
as correções do B1 e do B2 feitas no loop principal, os três arquivos de teste criados pelo QA e os artefatos do
`/test`. A revisão leu o diff e os arquivos novos, rodou `pnpm check` e `pnpm typecheck` e não executou o app nem a
suíte.

### Branch

`feat/ui-campaign-journal`, reutilizada, com upstream em `origin/feat/ui-campaign-journal`. O regex do
`.claude/rules/git-commits.md` passa (`branch OK: feat/ui-campaign-journal`). Nada foi renomeado.

### Achados

| Severidade | Onde | Problema | Ação |
|------------|------|----------|------|
| 🟡 | `src/ui/__tests__/motion.test.ts:46` | O teste do `enterFrom` comparava a lista de chamadas da cadeia do Reanimated na ordem exata. Trocar `.delay()` com `.duration()` quebrava o teste sem mudar a animação. | Corrigido: compara o objeto de configuração montado a partir das chamadas, sem ordem. |
| 🟡 | `src/features/insight/__tests__/radarSize.test.ts:6` | Os valores 303 e 318 repetiam a fórmula da linha de cima com o número calculado à mão. Uma mudança em `SCREEN_GUTTER` ou `space[4]` quebraria o teste sem bug no `radarSize`. | Corrigido: as duas larguras usam a fórmula com os tokens. |
| 🟢 | `src/ui/tokens.ts:542` | `DAY_NUMBER_COMPACT_TYPE` não tem JSDoc próprio; o comentário do token anterior explica o uso. | Não aplicado. |
| ✅ | `src/features/celebrations/StreakMilestoneView.tsx:7` | O import de `CelebrationGlow` continua em uso no `MilestoneHero` (linha 40). Sem import órfão. | Nenhuma. |
| ✅ | `src/features/celebrations/StreakMilestoneView.tsx:71` | O comentário diz por que a medalha não tem os raios atrás (a arte não tem transparência). Segue a regra de comentários e não cita o fluxo. | Nenhuma. |
| ✅ | `src/features/today/DayNavigator.tsx:53` | Tamanho, largura de corte e escala mínima vêm de `src/ui/tokens.ts`. `adjustsFontSizeToFit` e `minimumFontScale` chegam ao `Text` pelo `...rest` do `AppText`. O `flexShrink: 1` de `styles.day` limita a largura, que é o que o iOS precisa para encolher a fonte. | Nenhuma. |
| ✅ | `src/features/today/__tests__/usePhaseLabel.test.ts` | Segue o padrão do `questText.test.ts`: `react-i18next` simulado sobre os dicionários reais, sem mexer no hook. O teste depende do texto do rótulo em pt-BR e en, que é o próprio comportamento testado. | Nenhuma. |

### Correções aplicadas

- `src/ui/__tests__/motion.test.ts`: `stepsOf` virou `configOf`, que transforma as chamadas em objeto. As três
  asserções do `enterFrom` comparam objetos.
- `src/features/insight/__tests__/radarSize.test.ts`: saíram os números fixos 303 e 318; a largura de 390 passou a
  usar a mesma fórmula da de 375.
- `docs/PENDING.md`: novo item "Ver o número do dia da Hoje com "Texto Maior" no iPhone". O `/test` mediu a correção
  do B1 só no navegador, que não aplica `adjustsFontSizeToFit` nem o tamanho de texto do sistema.

### Raio de impacto

Os três tokens novos só aparecem no `DayNavigator`, e o `DayNavigator` só é usado em `app/(tabs)/today.tsx`. A
mudança no `StreakMilestoneView` atinge só o ramo com arte de medalha (`MedalHero`). O ramo sem arte
(`MilestoneHero`) continua com os raios. Os testes novos cobrem código já commitado (`radarSize.ts`,
`usePhaseLabel.ts`, `motion.ts`) e não mudam produção.

### Verificar no `/test`

- B2 (critério C32): a medalha do marco de streak aparece sobre o fundo liso, sem quadrado preto e sem raios.
  Repro: questionário completo com o contrato de 7 dias, sete dias seguidos com tudo feito (relógio +1 dia por vez);
  no Dia 7, a segunda celebração depois do dia completo.
- `pnpm test`: esta revisão alterou `motion.test.ts` e `radarSize.test.ts` e não rodou a suíte. A contagem esperada
  continua a do relatório (2406 testes), porque nenhum caso foi criado ou removido.
- B1 no aparelho: fica no item novo do `docs/PENDING.md`. No navegador o `/test` já mediu "Day 66" inteiro a 375 e a
  390.

### Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `radarSize`, `usePhaseLabel`, `staggerDelay` sem teste (rodada 1) | Fechada pelo `/test`, com os ajustes desta rodada |
| Escolha do tamanho compacto do número do dia pela largura | Fora de escopo: é uma comparação na tela, e telas não têm teste unitário na v1 |

### Decisões em aberto

Nenhuma.

### Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | 536 arquivos, nenhuma correção, sem erro |
| `pnpm typecheck` | sem erro |
| `pnpm test` | não rodado nesta etapa |

### Plano de commits

Ordem: `ui` → `app` → `docs` → `docs(features)`. Os testes que cobrem código já commitado entram como `test(...)` na
camada do código.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `fix(ui): add compact day number tokens` | `src/ui/tokens.ts` |
| 2 | `test(ui): cover the staggered entrance helpers` | `src/ui/__tests__/motion.test.ts` |
| 3 | `fix(app): fit the day number beside the total on narrow screens` | `src/features/today/DayNavigator.tsx` |
| 4 | `fix(app): drop the rays behind the streak medal art` | `src/features/celebrations/StreakMilestoneView.tsx` |
| 5 | `test(app): cover the today phase label` | `src/features/today/__tests__/usePhaseLabel.test.ts` |
| 6 | `test(app): cover the insight radar size` | `src/features/insight/__tests__/radarSize.test.ts` |
| 7 | `docs(docs): add the day number check with larger text` | `docs/PENDING.md` |
| 8 | `docs(features): ui-campaign-journal test and fixes` | `docs/features/ui-campaign-journal/STATE.md`, `docs/features/ui-campaign-journal/review/review.md`, `docs/features/ui-campaign-journal/test/criterios-aceite.md`, `docs/features/ui-campaign-journal/test/report.md` |

`docs/features/ui-campaign-journal/test/e2e/` está no `.gitignore` e não entra.

### Commits realizados (rodada 2)

O usuário aprovou o plano e pediu os 8 commits em sequência. Cada um foi conferido com `git show --name-only` contra a lista do plano, sem divergência. Antes dos commits, `pnpm test` rodou com os dois testes ajustados: 108 arquivos e 2406 testes passando. Os commits foram enviados a `origin/feat/ui-campaign-journal` com `git push`. O último recebeu, por emenda antes do push, esta lista e a linha `review` do `STATE.md`, por isso o hash dele difere do registrado aqui.

1. `94c9bf9` fix(ui): add compact day number tokens
2. `6051421` test(ui): cover the staggered entrance helpers
3. `d6b21fd` fix(app): fit the day number beside the total on narrow screens
4. `e93a40f` fix(app): drop the rays behind the streak medal art
5. `18a62b5` test(app): cover the today phase label
6. `8c312c1` test(app): cover the insight radar size
7. `34d0750` docs(docs): add the day number check with larger text
8. `385aba7` docs(features): ui-campaign-journal test and fixes
