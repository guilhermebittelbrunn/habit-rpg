# Plano: today-visual (F3, Hoje no visual do protótipo)

Spec de origem: [`specs/today-visual.md`](../../../../specs/today-visual.md) (`status: approved`, F3,
`depends_on: [today-screen, quest-card-scenes]`). A `today-screen` está entregue e arquivada
(`docs/features/today-screen/`). A `quest-card-scenes` está no mesmo working tree, sem commit: `develop` e `test` em
`done`, `review` em `in-progress` com o plano de commits aguardando aprovação
(`docs/features/quest-card-scenes/STATE.md`). Este plano parte do disco, não do `main`: `QuestCard.tsx` com a cena
inteira, `SceneImage`, `SceneCardVeil`, `sceneFrame.ts`, `color.ts`, `QUEST_SCENE_FOCUS` e o Pular no toque longo.

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/design/` ou o padrão do repo e, na
ambiguidade real, o menor raio de impacto. A numeração continua a da `quest-card-scenes`: regras a partir de R209,
decisões a partir de D267, perguntas a partir de Q99, pendências a partir de P15. Os critérios do `/test` (T1 em
diante) valem só neste plano.

Esta feature cria a folha (`Sheet`) que a `review-polish` e a `onboarding-polish` vão reaproveitar, e responde à Q96
(onde fica o Pular). As specs seguintes da rodada (`quest-detail`, `celebrations`, `onboarding-polish`,
`review-polish`, `insight-profile-polish`, `settings-polish`) ficam de fora; os pontos de extensão estão na §10.9.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** A Hoje passa a ter o cabeçalho do protótipo (selos de streak, nível, XP e energia, "Dia N / 66" grande,
barra do dia), o check com pop e "+XP" subindo, o check-in de energia e o Pular em folhas que sobem de baixo, avisos
de dia difícil, resgate e fase de fundação no topo, e as quests de mesma âncora num card de sequência.

**Objetivos (corte mínimo da spec):**

| Item da spec | Como entra |
|--------------|------------|
| Cabeçalho com selos de streak, nível e XP, "Dia N / 66" e a barra de quests feitas no dia | `TodayHeader` reescrito com `Pill` (streak geral, nível, XP total, energia); `DayNavigator` com "Dia N / 66" em `typography.display` e as setas; `ProgressBar` com feitas/total do dia selecionado. |
| O check faz um pop e mostra "+XP" subindo; com "reduzir movimento", só muda de estado; a quest vai para Feitas | `QuestCheck` com pop (`Animated`) e `XpRise`; `useCompletionFeedback` segura o card em A fazer, já com o visual de feita, pelo tempo da subida e depois recarrega. Com "reduzir movimento", recarrega na hora, sem animação. |
| Check-in de energia em folha na primeira entrada do dia, com Pular | `EnergySheet` dentro da `Sheet`; aberta sozinha quando `checkinPromptDue` (motor, R210) diz que sim; o dia do último convite fica em `settings` (D272). Depois, só pelo selo de energia do cabeçalho. |
| Modo dia difícil: aviso no topo com a regra e a saída para o plano normal | `Notice` com borda laranja e a ação "Voltar ao plano normal", que grava a energia `normal` de hoje. |
| Pular abre uma folha com motivo opcional, a regra da falta isolada e o atalho para a versão mínima | `SkipSheet` dentro da `Sheet`, aberta pelo toque longo no card (D268). Troca o `SkipReasonPicker` inline. |
| Quest em resgate ganha aviso no topo com a versão mínima e a ação de fazê-la | `DayBoard.rescue` (motor, R209) com a regra do lembrete (`rescueStartsOn`); `Notice` com miniatura da cena e botão. |
| Quests com a mesma âncora aparecem como sequência num card só, ligadas por uma linha | `ChainCard` novo para grupo de 2 ou mais quests na aba; grupo de uma quest continua com o `QuestCard`. |
| Dias 1 a 21: aviso curto da fase de fundação | `Notice` dourado quando `summary.phase === "foundation"` e o dia selecionado é hoje. |

Telas da spec atendidas: `Main`, `EnergyCheckin`, `HardDay`, `TodayStates` (resgate, sequência e lembrete de backup),
`SkipSheet`, `FirstDay`.

**Fora de escopo:**

- Progresso parcial de água e passos, botão "+250 ml" e barra no pé do card (`quantity-progress`).
- Selo "via Apple Health" (`native-healthkit`).
- Rota própria para dia passado: o `DayNavigator` continua dentro da Hoje.
- Engrenagem de Ajustes no cabeçalho (`Main.dc.html:53`): não está no corte; Ajustes continua pelo Perfil e pelo
  lembrete de backup.
- Frase "Faltam N quests para fechar o dia" abaixo do dia (`Main.dc.html:57`): o protótipo mostra, a spec não pede.
- Selo "DIA DIFÍCIL" separado (`HardDay.dc.html`): o selo de energia do cabeçalho já fica laranja no dia difícil
  (D276).
- Botão ✕ para dispensar o lembrete de backup (`TodayStates.dc.html`): dispensar é regra nova, sem pedido.
- `ReviewReminder` no visual novo: fica para a `review-polish`.
- Tela de dia completo e de nível (`celebrations`); toque no card abrindo a quest (`quest-detail`).
- Arrastar a folha para baixo para fechar: pede gesto que o `Animated` sozinho não entrega bem; a folha fecha pelo
  toque fora, pelo gesto de escape do VoiceOver e pela tecla Esc no navegador (D270).
- Animação de saída da folha: o protótipo só desenha a entrada (`@keyframes slide`).
- Anúncio do "+XP" no VoiceOver: o protótipo esconde o rótulo (`aria-hidden`, `Main.dc.html:79`).

**Corte mínimo.** É o da spec. No dia seguinte você abre a Hoje no iPhone, responde a energia na folha (ou pula),
vê o dia e a barra no topo, toca no check e o card some para Feitas depois do "+XP".

**Camadas impactadas:** `engine` (resgate no quadro, convite ao check-in), `data` (uma chave de `settings`, sem
migration), `ui`, `app`/`features`, `i18n`, e o `AGENTS.md`. Sem `health`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova. `Animated`, `Modal`, `Easing` e `AccessibilityInfo` são do React
Native; o `react-native-web` 0.21 tem os quatro (`node_modules/react-native-web/dist/exports/{Animated,Modal,AccessibilityInfo}`).
O `react-native-reanimated` está na lista do `AGENTS.md` mas não no `package.json`; não entra (D267).

**Dependências entre features.** `today-screen` entregue. `quest-card-scenes` no working tree, com `test` em `done`.
A Hoje, o `useQuestActions`, o `useCheckin`, o `CheckinRepository` e o `SettingsRepository` existem.

**Muda regra do motor?** Duas regras novas de leitura, sem número novo: o quadro do dia passa a dizer quais quests
estão em resgate (R209, mesma regra do lembrete) e quando convidar para o check-in (R210). Nenhuma regra de XP,
streak ou progressão muda.

### 1.1 Fontes lidas

- `specs/today-visual.md` (inteira, com as duas perguntas em aberto).
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação (Resgate, Fases dos 66 dias, linhas 249-288), § Recursos
  extras do motor (Encadeamento, Check-in de energia, Modo dia difícil, linhas 290-300), § XP, atributos e níveis
  (tabela de XP e Streaks, linhas 302-338).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra: KB-4 (versões mínimas nas semanas 1 a 3), KB-6 (falta isolada),
  KB-7 (resgate), KB-11 (bônus de início).
- `docs/SCREENS.md`: inventário (`Main`, `EnergyCheckin`, `HardDay`, `TodayStates`, `SkipSheet`, `FirstDay`, linhas
  60-94), fluxo "Dia normal" (linhas 148-169) e § Padrões de tela ("Folha", linha 224).
- `docs/design/README.md` (ordem de autoridade, medidas, animação) e os artboards `Main`, `EnergyCheckin`, `HardDay`,
  `TodayStates`, `SkipSheet` e `FirstDay` em `docs/design/prototype/`.
- `AGENTS.md` § Telas, § Design system, § i18n, § Módulos nativos, § Testes.
- `docs/features/quest-card-scenes/analyze/plan.md` (§10.9, Q96) e `review/review.md`.
- Código: `app/(tabs)/today.tsx`, `src/features/today/*`, `src/features/backup/BackupReminder.tsx`,
  `src/features/review/ReviewReminder.tsx`, `src/ui/components/*`, `src/ui/tokens.ts`,
  `src/engine/progression/{board,day,access,rescue,weeks}.ts`, `src/engine/reminders/{rescue,schedule}.ts`,
  `src/engine/xp/{xp,edit,summary,streaks,level}.ts`, `src/data/repositories/SettingsRepository.ts`,
  `src/data/backup/schema.ts`.

Referências não lidas: nenhuma. Os prints do app de referência não entram nesta spec.

**Direção visual.** Os seis artboards definem a direção e a spec manda seguir o protótipo, então não houve rodada de
`brainstorming`. Os desvios estão nas decisões.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D267 | Animações com `Animated` do React Native (`useNativeDriver` só fora do web) e "reduzir movimento" por `AccessibilityInfo.isReduceMotionEnabled` + evento `reduceMotionChanged`, num hook `useReducedMotion` em `src/ui/motion.ts` | Instalar `react-native-reanimated` com `npx expo install` | A spec recomenda o `Animated` (§ Riscos). Pop, subida e entrada da folha são `transform` e `opacity`, que o `Animated` resolve com o driver nativo. Evita dependência nova e o plugin do Babel. No web, `useNativeDriver: true` só gera aviso (`react-native-web/.../NativeAnimatedHelper.js:408`), por isso o driver nativo fica desligado lá. |
| D268 | O Pular fica no toque longo do card (e da linha da sequência) e abre a `SkipSheet`. A ação do VoiceOver "Pular …" e a dica "Toque e segure para pular" continuam. A `quest-detail` vai acrescentar "Pular hoje" na tela da quest, abrindo a mesma folha | Botão "Pular" visível no card; Pular só na tela da quest | Resolve a Q96 da `quest-card-scenes`. O artboard `Main` não tem Pular no card, e o fluxo "Dia normal" leva o Pular para o detalhe (`docs/SCREENS.md:158`), que ainda não existe. O toque longo já está entregue e testado; só troca o seletor inline pela folha. Pergunta Q102. |
| D269 | `Sheet` em `src/ui/components/Sheet.tsx` sobre o `Modal` do React Native (`transparent`, `animationType="none"`), com véu, alça, raio 24 no topo e entrada animada (40 pt de baixo para cima e opacidade, 350 ms, `cubic-bezier(.2,.8,.2,1)`) | Folha desenhada em posição absoluta dentro da `Screen`; biblioteca de bottom sheet | O `Modal` cobre a barra de abas, prende o foco no web (`ModalFocusTrap`) e fecha com Esc (`react-native-web/.../Modal/ModalContent.js:26-35`), o que o `/test` precisa. Medidas de `EnergyCheckin.dc.html` (`.scrim`, `.sheet`). Biblioteca de bottom sheet traria `react-native-gesture-handler`, fora da lista do `AGENTS.md`. |
| D270 | A folha fecha pelo toque no véu, por `onRequestClose` (Esc no web) e por `onAccessibilityEscape` (gesto de escape do VoiceOver). Sem botão de fechar e sem arrastar | Botão "Cancelar"; arrastar para fechar | `docs/SCREENS.md` § Padrões: "A ação de cancelar vem como texto, não como botão", e os artboards da folha não desenham cancelar. Arrastar exige gesto contínuo; com o `Animated` sozinho dá para fazer com `PanResponder`, mas aumenta o raio sem pedido. |
| D271 | O check-in abre sozinho quando `checkinPromptDue` devolve `true`: dia selecionado é hoje (`canCheckIn`), sem energia registrada, convite ainda não feito hoje e pelo menos uma quest em A fazer. Fechar, pular ou responder grava o convite do dia. Depois disso, o selo de energia do cabeçalho reabre a folha | Abrir a cada abertura do app; só pelo cabeçalho | Recomendação da spec ("na primeira abertura do dia, com Pular; depois, só pelo cabeçalho"). Sem quest a fazer, a energia não muda nada no dia (o modo dia difícil age sobre as quests). Regra no motor com teste (R210). Pergunta Q100, porque a spec ainda não teve resposta sua. |
| D272 | O dia do último convite fica em `settings`, chave `checkin_prompted_on`, valor `YYYY-MM-DD`. Sem migration: `settings` é chave e valor (`src/data/migrations/0001_init.ts:8`). A chave não entra no backup (`BACKUP_SETTINGS_KEYS`, `src/data/backup/schema.ts:42`) | Guardar só na memória (Zustand) | O iOS fecha o Expo Go em segundo plano com frequência; guardado só na memória, a folha voltaria depois de você já ter pulado. A chave nova não muda o formato do export. Importar um backup apaga as chaves fora da lista (`BackupRepository.ts:81`), e no pior caso a folha aparece de novo naquele dia. |
| D273 | O aviso de resgate segue `rescueStartsOn` (a regra das notificações), como a spec manda: a quest entra no aviso no dia em que começa uma sequência de 2 faltas, uma vez por sequência. Só no dia de hoje e só com a quest em A fazer; some ao concluir ou pular | `rescueQuests` (quest em resgate enquanto as 2 últimas ocorrências seguirem perdidas) | A spec cita `src/engine/reminders/rescue.ts:12` como a regra a seguir; assim o aviso na Hoje e a notificação contam a mesma história. Some ao concluir: recomendação da spec. Pular também tira a quest de A fazer, e o aviso só oferece "fazer a mínima". Pergunta Q101. |
| D274 | `rescueStartsOn` muda de `src/engine/reminders/rescue.ts` para `src/engine/progression/rescue.ts`, ao lado de `rescueQuests`. `reminders/schedule.ts` passa a importar de lá e `reminders/rescue.ts` sai. Comportamento igual | Importar `../reminders/rescue` dentro de `progression/board.ts` | O quadro do dia é progressão; com a mudança, `progression` não passa a depender de `reminders` (hoje é o contrário: `reminders` importa `progression`). Três arquivos, sem mudança de regra; os testes de `reminders.test.ts` cobrem o comportamento. |
| D275 | "Fazer a versão mínima" (folha de pular e aviso de resgate) chama a mesma conclusão do check. Fora do dia difícil, é uma conclusão comum, com o XP que o motor já dá | Gravar como conclusão mínima com metade do XP | O motor só tem conclusão mínima no dia difícil (`edit.ts:102`, `minimal = dayQuest.difficultMinimal`). O PRODUCT-SPEC não diz quanto vale a mínima do resgate. Mudar isso seria regra nova sem origem; o atalho não muda nada no motor. Pergunta Q99. |
| D276 | O cabeçalho tem quatro selos: streak geral (chama), nível ("Nv 7"), XP total ("2.400 XP") e energia. O de energia só aparece no dia de hoje, é botão, mostra "Check-in" sem resposta ou "Energia baixa/normal/alta", e fica laranja no dia difícil. Linha com quebra (`flexWrap`) | Três selos, como no `Main`; selo "DIA DIFÍCIL" à parte, como no `HardDay` | A spec diz "depois, só pelo cabeçalho": o check-in precisa de uma porta no cabeçalho. Um selo de energia que fica laranja no dia difícil cobre também o selo do `HardDay`. No iPhone SE os quatro podem passar de 343 pt; a quebra evita corte. |
| D277 | O cabeçalho perde a barra de XP até o próximo nível e o texto "x/y XP" do `TodayHeader` atual | Manter a barra de nível | O artboard `Main` só tem o selo de nível e o de XP total. A barra do topo passa a ser a do dia, como a spec pede. |
| D278 | XP total vem de `XpRepository.total()`, que o `useTodayQuests` já lê (`useTodayQuests.ts:52`) e hoje só passa ao `programSummary`. `TodayData` ganha `totalXp` | Somar no motor; ler de novo no cabeçalho | O valor já está em memória; é só expor. |
| D279 | `DayNavigator` mostra "Dia N" em `typography.display` (Unbounded 36/40) e "/ 66" em `heading`, alinhados à esquerda, com as duas setas de 44 pt; abaixo, uma linha em `label` com "Hoje · ter., 11 de nov.". Fora do programa, o título é a data (ou "Programa concluído" hoje, depois do Dia 66). Aviso de só leitura e "Voltar para hoje" continuam | Seta só para trás, como no `Main` | A spec manda a navegação de dias ganhar o novo cabeçalho. A prévia de amanhã existe (`useSelectedDate`), então a seta para a frente fica. Unbounded 36/40 é o tamanho de `EnergyCheckin`, `HardDay`, `TodayStates` e `FirstDay` (o `Main` usa 40/44). |
| D280 | A barra do dia é a do dia selecionado: feitas sobre o total (puladas contam como não feitas), com `ProgressBar` de 8 pt. Some quando o dia não tem quest | Barra sempre do dia de hoje | O cabeçalho mostra o dia selecionado; a barra acompanha o dia que está na tela. Puladas como não feitas segue a R161 (pular conta como não feito no dia completo). |
| D281 | O "+XP" mostra o XP da conclusão calculado pelo motor (`plan.questXp`: 25 da quest + 10 do bônus de início nas 21 primeiras; metade no dia difícil), não o "+25" fixo do protótipo | "+25 XP" fixo | O número do protótipo é exemplo (`docs/design/README.md` § Texto: "Número de exemplo … vem do motor"). Nas três primeiras semanas a conta dá 35 (§ XP; KB-11). Mostrar 25 seria mentir. Pergunta Q104, porque o sinal de pronto da spec fala em "+25 XP". |
| D282 | O card concluído fica em A fazer, já com o visual de feito (cena cinza, botão laranja, desabilitado), enquanto o "+XP" sobe (700 ms); depois a Hoje recarrega e ele vai para Feitas. A animação começa quando a gravação termina, não no toque | Mover para Feitas na hora; animar no toque, antes de gravar | É o que o protótipo faz (`Main.dc.html:124-127`, o card fica em A fazer pelo tempo do pop). O XP só existe depois que o motor calcula a conclusão. A gravação local leva poucos milissegundos, então o atraso não aparece. Animar antes e a gravação falhar mostraria um XP que não entrou. |
| D283 | `useQuestActions(onSaved)` passa a chamar `onSaved(saved)` com o que foi gravado (`{ kind: "complete", questId, xp }` ou `{ kind: "undo" \| "skip" \| "unskip", questId }`). Quem decide quando recarregar é a tela, pelo `useCompletionFeedback` | Atrasar o `onSaved` dentro do `useQuestActions` | O hook de gravação continua só gravando; o tempo da animação fica num hook de tela. A trava de gravação (`savingRef`) não muda. |
| D284 | Durante a animação, trocar de dia ou de aba recarrega na hora e cancela a animação (`flush`). Concluir outra quest nesse meio tempo recarrega ao fim da gravação dela | Fila de animações | Evita mostrar um quadro velho noutra aba. Concluir duas quests em menos de 700 ms é raro; o pior caso é o primeiro card sair antes do fim da subida. |
| D285 | Grupo de 2 ou mais quests com a mesma âncora, dentro de cada aba, vira um `ChainCard`: rótulo "Depois de acordar · Sequência", uma linha por quest (miniatura 40 × 40 da cena, nome, linha de metadados, botão de 44 pt) e um traço de 2 × 10 pt entre as linhas. Grupo de uma quest continua com o `QuestCard` de cena | Sequência com todas as quests da âncora, de qualquer estado, na aba A fazer (como no artboard, que mostra uma feita riscada) | O quadro do motor já agrupa por estado e por âncora (`board.ts:86-97`); a mesma quest não aparece em duas abas. Na aba Feitas a linha aparece riscada e com o check laranja, que é o visual do artboard. |
| D286 | Botão de 44 pt na linha da sequência, não 40 | 40 pt, como no artboard | `MIN_TOUCH_SIZE` é 44 (`docs/design/README.md` § Medidas; `AGENTS.md`). |
| D287 | A linha da sequência não mostra a frase se–então nem o streak. O rótulo do card já diz a âncora | Frase e selo em cada linha | O artboard mostra só nome e meta. A frase repetiria a âncora do rótulo em toda linha. A frase continua nos cards de quest única (`PRODUCT-SPEC.md:123`). |
| D288 | Os rótulos de grupo (`SectionLabel` com a âncora, `today.tsx:187`) saem da lista. A âncora aparece na frase do `QuestCard` e no rótulo do `ChainCard` | Manter um rótulo por grupo | O artboard `Main` não tem rótulo de grupo, e com a sequência o rótulo ficaria duplicado. |
| D289 | Avisos ficam entre a barra do dia e as abas, nesta ordem: revisão pendente, resgate (um por quest), dia difícil, fundação. O lembrete de backup vai para o fim da lista, numa linha tracejada | Avisos abaixo das abas | Os avisos são do dia, não de uma aba; acima das abas eles aparecem em qualquer aba. O backup no fim é a posição do `TodayStates`. |
| D290 | Aviso de fundação: só quando o dia selecionado é hoje e `summary.phase === "foundation"` (Dias 1 a 21, `programPhase`, `weeks.ts:88`). Texto ajustado: "Nas 3 primeiras semanas de cada quest, a meta é a versão mínima, quando ela existe. Fazer só ela já conta." | O texto do artboard ("cada quest mostra a meta e a versão mínima") | No app, a meta das semanas 1 a 3 já é a versão mínima (KB-4; `day.ts:82-89`), e quests de sono e sem versão mínima são exceção. O texto do artboard descreve outra tela. |
| D291 | Aviso de dia difícil: "Hoje vale o mínimo" + "As quests com versão mínima pedem só ela, e fazer a mínima conta para o streak. Passadas as 3 primeiras semanas da quest, ela vale metade do XP." + "Voltar ao plano normal", que só aparece quando o check-in está aberto (hoje) | O texto do artboard ("Cada quest mostra só a versão mínima e vale metade do XP") | Metade do XP só vale fora das semanas 1 a 3 e só para quest com versão mínima (`xp.ts:34`, `day.ts:110`). Ontem não aceita check-in (`canCheckIn`), então lá a saída não existe. |
| D292 | Card no dia difícil: a linha de metadados ganha "Metade do XP" depois de "Versão mínima: …" quando `difficultMinimal` e a quest está em A fazer | Trocar o nome da quest pela versão mínima, como no artboard ("1 flexão") | O nome da quest é o que liga o card à cena e ao resto do app. "Metade do XP" é verdade sempre que `difficultMinimal` (`xp.ts:34`). |
| D293 | Folha de pular: título "Pular Flexões?", texto "O motivo é opcional.", motivos como `Chip` de escolha única (os 4 de `SKIP_REASONS`, tocar de novo desmarca), a regra "Uma falta isolada, depois de 3 vezes seguidas, não zera o streak da quest.", botão "Pular" e o texto "Fazer a versão mínima: 1 flexão" | Texto do artboard ("O motivo é opcional e entra na revisão da semana"; 5 motivos; "Pular hoje") | O motivo não entra na revisão semanal (nada em `src/engine/progression/review.ts` lê pulos). Os motivos são os do motor. "Hoje" ficaria errado ao pular ontem. O número vem de `STREAK_FORGIVE_AFTER` (KB-6). |
| D294 | Botão "Pular" com fundo creme (variante `neutral` nova do `Button`) e "Fazer a versão mínima" como texto laranja (variante `ghostAccent`); "Pular" do check-in como texto apagado (variante `ghost`) | Botão laranja para Pular | O artboard põe o Pular em creme e a versão mínima em laranja, para a mínima chamar mais atenção. Variante nova no `Button` evita componente novo. |
| D295 | Check-in em folha: rótulo "Check-in · opcional", pergunta, três opções em lista (`OptionRow`) com ícone de barras e descrição, e "Pular". Baixa: "Só as versões mínimas hoje. Passadas as 3 primeiras semanas da quest, a mínima vale metade do XP."; normal e alta: "O plano do dia, como está." A energia atual aparece marcada quando a folha abre pelo cabeçalho | Descrições do artboard ("com metade do XP"; "Bom dia para as difíceis") | Metade do XP tem a mesma ressalva da D291. Não existe dificuldade de quest (Q95), então "as difíceis" não tem a que se referir. |
| D296 | Responder na folha fecha a folha só se a gravação der certo (`useCheckin.save` passa a devolver `boolean`); com erro, a folha fica aberta com a mensagem de `errors.<code>` | Fechar sempre | Fechar com erro faria a resposta sumir sem aviso. |
| D297 | `QuestCheck` e a área de toque longo saem de `QuestCard.tsx` para `src/ui/components/QuestControls.tsx` (`QuestCheck`, `QuestPressArea` e os tipos `QuestCardCheck`, `QuestCardLongPress`), usados pelo `QuestCard` e pelo `ChainCard`. As camadas de cena apagada viram `SceneFade` e a miniatura vira `SceneThumb`, em `Scene.tsx` | Duplicar no `ChainCard` | Os dois cards têm o mesmo botão, o mesmo pop e o mesmo toque longo. O `QuestCard` é desta rodada (sem commit), então mexer nele não reabre nada entregue. |
| D298 | `Notice` novo em `src/ui/components/Notice.tsx` (borda `accent` ou `gold`, rótulo em mono, título, texto, miniatura opcional à esquerda e ação opcional: link em mono ou botão de largura inteira no pé) para resgate, dia difícil e fundação | Três componentes de feature | Os três artboards usam o mesmo `.card` com borda colorida. A `review-polish` também tem aviso em card. |
| D299 | Lembrete de backup vira uma linha tracejada com o texto ("Último backup há 9 dias.") e o link "Fazer backup" em mono, que abre Ajustes como hoje. O texto "Leva um minuto e protege o seu histórico." sai | Manter o card com botão | Visual do `TodayStates`; a spec pede o lembrete "no novo visual". |
| D300 | `SegmentBar`: aba marcada com fundo creme e texto escuro | Manter o fundo de borda | `.seg.on` do `Main.dc.html:18`. Só a Hoje usa o `SegmentBar` (`rg SegmentBar`). |
| D301 | Tokens novos em `tokens.ts`: `radius.xl = 24`, `typography.display` (Unbounded 36/40), `typography.small` (Inter 13/18), tempos e medidas das animações, da folha, da sequência e dos selos (lista na §10.4) | Valores soltos nos componentes | Regra de ouro 7; `docs/design/README.md` § Medidas já registra a falta do raio 24. O `tokens.ts` está no `contends_on` desta spec. |
| D302 | Chaves que ficam sem uso saem dos dois idiomas: `today.header.{day,dayValue,levelLabel,xp,xpA11y,streak,streakValue_*}`, `today.nav.dayNumber`, `today.skip.*`, `today.checkin.{hint,current}`, `today.backupReminder.body` | Deixar as chaves | Ninguém mais lê essas chaves depois desta feature (o `/develop` confere com `rg`). As chaves `today.quest.{complete,undo,unskip}` e `attributes`/`minimalPhase` ficam: a `quest-detail` usa. `today.quest.skip` volta a ser usada no botão da folha. |

### 3. Dados (SQLite)

Nenhuma tabela, coluna ou migration. `SETTINGS_KEYS` ganha `checkinPromptedOn: "checkin_prompted_on"`, que cabe na
tabela `settings` (chave `TEXT PRIMARY KEY`, valor `TEXT`). O programa em andamento não muda: streak, XP e Dia N
ficam iguais. O formato do export não muda: a chave nova fica fora de `BACKUP_SETTINGS_KEYS`.

Mapa dos campos novos até a origem:

| Campo na tela | Origem |
|---------------|--------|
| Selo de streak | `summary.overallStreak` (motor, `programSummary`) |
| Selo de nível | `summary.level.level` (motor) |
| Selo de XP total | `XpRepository.total()` (tabela `xp_entries`), já lido em `loadDay` → `TodayData.totalXp` (novo) |
| Selo de energia | `TodayData.energy` (tabela `checkins`) e `board.difficult` |
| "Dia N / 66" | `board.dayNumber` e `PROGRAM_DAYS` |
| Barra do dia | `counts.done` e o total de `counts` (quadro do motor) |
| Aviso de resgate | `board.rescue` (motor, **novo**), versão mínima de `quests.<id>.minimal` (i18n), cena de `questScene` |
| Aviso de dia difícil | `board.difficult` + `canCheckIn` |
| Aviso de fundação | `summary.phase` (motor) |
| Convite ao check-in | `settings.checkin_prompted_on` (**nova chave**) + `checkinPromptDue` (motor, **novo**) |
| "+XP" | soma de `plan.questXp` em `planCompletion` (motor) |
| Regra da falta isolada | `STREAK_FORGIVE_AFTER` (constante existente) |

### 4. Contrato: tipos do motor

```ts
// src/engine/types.ts
export interface DayBoard {
  date: LocalDate;
  dayNumber: number | null;
  access: DayAccess;
  difficult: boolean;
  fullDay: boolean;
  todo: readonly AnchorGroup[];
  done: readonly AnchorGroup[];
  skipped: readonly AnchorGroup[];
  /** Quests in A fazer that start a rescue today, in plan order; empty on any other day. */
  rescue: readonly QuestId[]; // novo
}

// src/engine/progression/access.ts
export interface CheckinPromptInput {
  access: DayAccess;
  /** Energy checked in on the day. */
  energy: Energy | null;
  /** Last day the check-in was offered on its own; null when never. */
  promptedOn: LocalDate | null;
  today: LocalDate;
  /** Quests still to do on the day. */
  todoCount: number;
}
export function checkinPromptDue(input: CheckinPromptInput): boolean;

// src/engine/progression/rescue.ts (movida de reminders/rescue.ts, sem mudança)
export function rescueStartsOn(
  state: ProgramState,
  completions: readonly CompletionRecord[],
  quest: ProgramQuest,
  date: LocalDate,
): boolean;
```

Sem `EngineError` novo. Quem usa `DayBoard`: `buildDayBoard` (único produtor), `useTodayQuests.ts:19`,
`dayBoard.test.ts` (compara um quadro com outro, sem literal). Nenhum quebra. `rescueStartsOn`: só
`reminders/schedule.ts:82`, que troca o import.

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R209 | O quadro do dia lista em `rescue` as quests em A fazer para as quais `rescueStartsOn(hoje)` é verdade, só quando o dia é hoje, na ordem do plano | `PRODUCT-SPEC.md` § Progressão semanal (Resgate); KB-7; spec ("é ela que o aviso na Hoje deve seguir") | `RESCUE_AFTER_MISSES = 2` (existe) | `dayBoard.test.ts`, bloco "resgate no quadro (R209)": entra no dia da segunda falta depois de uma feita; não volta na terceira falta seguida; sai ao concluir hoje; sai ao pular hoje; vazio em ontem e amanhã; vazio com menos de 2 ocorrências anteriores; ocorrência pulada conta como falta (R161); bate com `rescueStartsOn` para o mesmo dia |
| R210 | O check-in abre sozinho quando o dia é hoje, não há energia registrada, o convite não foi feito hoje e há pelo menos uma quest em A fazer | `PRODUCT-SPEC.md` § Recursos extras ("um toque opcional ao abrir o app"); spec, pergunta 1 (recomendação); `docs/SCREENS.md` fluxo "Dia normal" | nenhuma | `dayBoard.test.ts`, bloco "convite ao check-in (R210)": `true` no caso base; `false` com energia, com convite de hoje, em ontem, sem quest a fazer; `true` com convite de ontem |
| R161 (sem mudança) | Pular conta como não feito | `today-screen`, provisória (Q58) | - | testes existentes |

Regras de exibição fora do motor, para o `/review` conferir a origem:

| Item | Origem | Constante | Teste |
|------|--------|-----------|-------|
| "+XP" = soma do XP da conclusão (quest + bônus de início; metade no dia difícil) | § XP; KB-11; `completionXp` (`xp.ts:31`) | `QUEST_XP`, `START_BONUS_XP`, `MINIMAL_COMPLETION_XP_DIVISOR` (existem) | `/test` T5 e T6 |
| "Metade do XP" na linha do card só com `difficultMinimal` em A fazer | § Recursos extras (Modo dia difícil) | - | `questText.test.ts` |
| Aviso de fundação nos Dias 1 a 21 | § Fases dos 66 dias; KB-4 | `FOUNDATION_LAST_DAY`, `MINIMAL_VERSION_WEEKS` (existem) | `programPhase` já testado; `/test` T12 |
| Texto da falta isolada com 3 | KB-6; § Streaks | `STREAK_FORGIVE_AFTER` (existe) | `/test` T9 |
| Texto "2 faltas seguidas" no resgate | KB-7 | `RESCUE_AFTER_MISSES` | `/test` T10 |
| Pop e subida do "+XP" com tempos do protótipo | `Main.dc.html:26-33` | `CHECK_POP_*`, `XP_RISE_*` (tokens) | `/test` T5 |

Pureza: `checkinPromptDue` recebe `today` por parâmetro e só compara; nada de `Date.now()`. Casos de referência
`life-reset-run-1/2`: ainda não existem (P1 aberta) e esta spec não os afeta.

### 6. Saúde

N/A. Nada lido nem escrito no Apple Health; o `MockHealthProvider` não muda.

### 7. Telas

**Rotas.** Nenhuma rota nova. Muda `app/(tabs)/today.tsx`. As folhas são `Modal` sobre a Hoje.

**Hooks (`src/features/today`).**

| Hook | Caso de uso | Situação |
|------|-------------|----------|
| `useTodayQuests` | quadro do dia | ganha `totalXp` |
| `useQuestActions` | concluir, desfazer, pular, voltar | `onSaved(saved)` com o XP da conclusão (D283) |
| `useCompletionFeedback` | segurar o card durante o "+XP" e recarregar depois | novo |
| `useCheckin` | gravar energia | `save` devolve `boolean` (D296) |
| `useCheckinPrompt` | ler e gravar o convite do dia; dizer se a folha abre sozinha | novo |
| `useQuestText` | textos do card | ganha `minimal(quest)` e "Metade do XP" na linha |

**Blocos dos artboards → componentes:**

| Artboard e bloco | Componente | Situação |
|------------------|------------|----------|
| `Main` selos (`.pill`, linhas 50-52) | `Pill` + `FlameIcon`, `TrophyIcon`, `StarIcon` em `TodayHeader` | novo |
| `Main` "Dia 14 / 66" + seta (linha 56) | `DayNavigator` | refeito (D279) |
| `Main` barra do dia (linha 59) | `ProgressBar` | existe |
| `Main` abas (linhas 60-64) | `SegmentBar` | estilo da aba marcada (D300) |
| `Main` card (`.qcard`) | `QuestCard` | ganha `celebrate`; usa `QuestControls` e `SceneFade` |
| `Main` `.xp` + `@keyframes rise` | `XpRise` | novo |
| `Main` `.done` + `@keyframes pop` | `QuestCheck` (`QuestControls.tsx`) | movido, ganha pop |
| `EnergyCheckin` `.scrim` + `.sheet` | `Sheet` | novo |
| `EnergyCheckin` `.opt` | `OptionRow` + `EnergyIcon` | novo |
| `EnergyCheckin` "Pular" (`.ghost`) | `Button` variante `ghost` | variante nova |
| `HardDay` card de aviso | `Notice` (tone `accent`, ação link) | novo |
| `TodayStates` resgate | `Notice` (tone `accent`, `SceneThumb` 56 × 56, ação botão) | novo |
| `TodayStates` sequência | `ChainCard` + `SceneThumb` 40 × 40 + `QuestCheck` 44 | novo |
| `TodayStates` backup | `BackupReminder` (linha tracejada) | refeito |
| `SkipSheet` folha | `Sheet` + `Chip` (rádio) + `Button` `neutral` e `ghostAccent` | novo/variantes |
| `FirstDay` aviso | `Notice` (tone `gold`) | novo |

**Estados da Hoje.**

| Estado | O que aparece |
|--------|---------------|
| Carregando, erro, sem programa, revisão obrigatória | como hoje (`BootLoading`, `BootError`, redirects) |
| Hoje, primeira entrada do dia, sem energia, com quest a fazer | folha de check-in por cima da Hoje |
| Hoje, energia baixa | selo de energia laranja, aviso "Hoje vale o mínimo" com "Voltar ao plano normal", cards com "Versão mínima: …" e "Metade do XP" |
| Hoje, quest no dia do resgate | aviso de resgate por quest, acima das abas |
| Hoje, Dias 1 a 21 | aviso de fundação |
| Ontem (editável) | sem selo de energia, sem folha de check-in, sem resgate, sem fundação; aviso de dia difícil sem a saída, se ontem foi difícil |
| Anteontem, amanhã | só leitura, sem botões, sem toque longo; aviso do `DayNavigator` como hoje |
| Dia sem quests / programa terminado | textos de `today.empty.*` e "Começar um ciclo novo" como hoje; sem barra do dia |
| Concluindo (animação) | card em A fazer com visual de feito, pop no botão, "+XP" subindo; depois vai para Feitas |
| Gravando | botões desabilitados como hoje; ação do aviso de resgate com `loading` na quest que grava |
| Erro de gravação | linha `errors.<code>` como hoje (`today.tsx:152-156`) |

**Toque repetido.** O botão do card que está animando fica desabilitado. O lock do `useQuestActions` continua
cobrindo todas as gravações. A folha de pular fecha antes de gravar. Na folha de check-in, as opções ficam
desabilitadas durante a gravação, e a folha não fecha por toque no véu enquanto grava (`dismissible={!isSaving}`).

**Telas pequenas.** No iPhone SE os selos quebram linha; o título "Dia 14 / 66" com as setas cabe em 343 pt
(cerca de 290 pt). A folha tem `ScrollView` interno com altura máxima de 90% da tela.

#### 7.1 Ordem da tela, de cima para baixo

1. `TodayHeader` (selos).
2. `DayNavigator` (dia grande, data, aviso de só leitura, "Voltar para hoje").
3. Barra do dia (se houver quest).
4. Erros de gravação e de "refazer questionário" (como hoje).
5. Avisos: `ReviewReminder` (como está), resgate, dia difícil, fundação (D289).
6. Estado vazio ou terminado, ou: abas, "Dia completo: +25 XP" na aba Feitas (como hoje), lista (`TodayQuestList`).
7. `BackupReminder` (linha tracejada).
8. Folhas (`EnergySheet`, `SkipSheet`) fora do fluxo, em `Modal`.

### 8. i18n

Árvore nova ou alterada. pt-BR é a referência; en é tradução fiel. Use `/i18n-sync`.

```ts
today: {
  header: {
    streakA11y_one: "Sequência de {{count}} dia",        // en: "{{count}}-day streak"
    streakA11y_other: "Sequência de {{count}} dias",     // en: "{{count}}-day streak"
    level: "Nv {{level}}",                               // en: "Lv {{level}}"
    levelA11y: "Nível {{level}}",                        // en: "Level {{level}}"
    totalXp: "{{xp, number}} XP",                        // en: "{{xp, number}} XP"
    totalXpA11y: "{{xp, number}} XP no total",           // en: "{{xp, number}} XP in total"
    energy: {
      low: "Energia baixa",                              // en: "Low energy"
      normal: "Energia normal",                          // en: "Normal energy"
      high: "Energia alta",                              // en: "High energy"
    },
    energyEmpty: "Check-in",                             // en: "Check-in"
    energyA11y: "{{energy}}. Toque para mudar.",         // en: "{{energy}}. Tap to change."
    energyEmptyA11y: "Fazer o check-in de energia",      // en: "Do the energy check-in"
    day: "Dia {{day}}",                                  // en: "Day {{day}}"
    dayTotal: "/ {{total}}",                             // en: "/ {{total}}"
    dayA11y: "Dia {{day}} de {{total}}",                 // existe
    finished: "Programa concluído",                      // existe
    progressA11y: "{{done}} de {{total}} quests feitas neste dia", // en: "{{done}} of {{total}} quests done on this day"
  },
  checkin: {
    eyebrow: "Check-in · opcional",                      // en: "Check-in · optional"
    title: "Como está sua energia hoje?",                // existe
    sheetA11y: "Check-in de energia",                    // en: "Energy check-in"
    descriptions: {
      low: "Só as versões mínimas hoje. Passadas as {{weeks}} primeiras semanas da quest, a mínima vale metade do XP.",
      // en: "Only the minimal versions today. After a quest's first {{weeks}} weeks, the minimal version is worth half the XP."
      full: "O plano do dia, como está.",               // en: "The day's plan, as it is."
    },
    skip: "Pular",                                       // en: "Skip"
    levels: { ... },                                     // existe
    levelA11y: "Energia {{level}}",                      // existe
  },
  difficult: {
    title: "Hoje vale o mínimo",                         // en: "Today the minimum counts"
    body: "As quests com versão mínima pedem só ela, e fazer a mínima conta para o streak. Passadas as {{weeks}} primeiras semanas da quest, ela vale metade do XP.",
    // en: "Quests with a minimal version ask only for it, and doing it counts for the streak. After a quest's first {{weeks}} weeks, it is worth half the XP."
    backToNormal: "Voltar ao plano normal",              // en: "Back to the normal plan"
  },
  rescue: {
    eyebrow: "Resgate · {{quest}}",                      // en: "Rescue · {{quest}}"
    body_one: "{{count}} falta seguida. Hoje a versão mínima já basta: {{minimal}}.",
    body_other: "{{count}} faltas seguidas. Hoje a versão mínima já basta: {{minimal}}.",
    // en: "{{count}} miss in a row. Today the minimal version is enough: {{minimal}}." / "{{count}} misses in a row. …"
    action: "Fazer a versão mínima agora",               // en: "Do the minimal version now"
    actionA11y: "Fazer a versão mínima de {{quest}} agora", // en: "Do the minimal version of {{quest}} now"
  },
  foundation: {
    eyebrow: "Fase 1 · Fundação · Dias 1 a {{last}}",    // en: "Phase 1 · Foundation · Days 1 to {{last}}"
    title: "Proteger o streak vale mais que bater a meta.", // en: "Protecting the streak matters more than hitting the goal."
    body: "Nas {{weeks}} primeiras semanas de cada quest, a meta é a versão mínima, quando ela existe. Fazer só ela já conta.",
    // en: "In each quest's first {{weeks}} weeks, the goal is the minimal version, when there is one. Doing just that counts."
  },
  chain: {
    title: "{{anchor}} · Sequência",                     // en: "{{anchor}} · Sequence"
  },
  skipSheet: {
    title: "Pular {{quest}}?",                           // en: "Skip {{quest}}?"
    body: "O motivo é opcional.",                        // en: "The reason is optional."
    reasonsA11y: "Motivo",                               // en: "Reason"
    rule_one: "Uma falta isolada, depois de {{count}} vez seguida, não zera o streak da quest.",
    rule_other: "Uma falta isolada, depois de {{count}} vezes seguidas, não zera o streak da quest.",
    // en: "A single miss after {{count}} in a row doesn't reset the quest's streak." (one/other iguais)
    doMinimal: "Fazer a versão mínima: {{minimal}}",     // en: "Do the minimal version: {{minimal}}"
  },
  quest: {
    halfXp: "Metade do XP",                              // en: "Half the XP"
    xpGain: "+{{xp, number}} XP",                        // en: "+{{xp, number}} XP"
    skip: "Pular",                                       // existe, volta a ser usada no botão da folha
    skipA11y: "Pular {{quest}}",                         // existe, também rótulo da folha
  },
}
```

Chaves removidas: as da D302. Nenhum `errors.<CODE>` novo. Os rótulos em caixa alta (`eyebrow`, selos, link) ficam em
caixa normal no dicionário e viram maiúsculas por `textTransform`, como o `SectionLabel`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/dayBoard.test.ts` | Bloco "resgate no quadro (R209)", 8 casos da §5. Montagem: `PROGRAM`, `water` diária, conclusão no Dia 1, `today = date = day(4)` → `rescue = ["water"]`; `day(5)` sem conclusão nova → `[]`; conclusão em `day(4)` → `[]`; pulo em `day(4)` → `[]`; `date = day(3)`, `today = day(4)` → `[]`; `today = day(2)` → `[]`; `push_ups` 3×/semana com ocorrência pulada contando como falta; para cada quest do quadro, `rescue.includes(id) === rescueStartsOn(...)`. |
| Motor | `src/engine/__tests__/dayBoard.test.ts` | Bloco "convite ao check-in (R210)", 6 casos da §5. |
| Motor | `src/engine/__tests__/reminders.test.ts` | Sem mudança de conteúdo; continua verde com o import novo (prova da D274). |
| Dados | `src/data/__tests__/SettingsRepository.test.ts` | "grava e lê o dia do convite ao check-in sem mexer nos outros ajustes". |
| Dados | `src/data/__tests__/BackupRepository.test.ts` | "o dia do convite ao check-in não entra no backup": grava a chave, exporta e confere que `settings` do arquivo só tem `language` e `anchor_times`. |
| Feature | `src/features/today/__tests__/questText.test.ts` | "no dia difícil, a linha mostra a versão mínima e Metade do XP"; "a quest feita no dia difícil não mostra Metade do XP"; "`minimal` devolve a versão mínima traduzida" (pt-BR e en). |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade com as chaves novas e as removidas. |

Componentes e telas não têm teste unitário na v1 (o Vitest roda em `node`, `vitest.config.mts`); vão para a passada do
`/test`.

### 10. Como o `/test` verifica

**Como produzir os estados.** Servidor `CI=1 pnpm web` na 8081. Sessão nova do `agent-browser` com o relógio
deslocável por init script, como na `today-screen` (`docs/features/today-screen/test/report.md:156`), e o banco
lido e alterado pelo console (`openDatabase()` via `__r.getModules()`). Questionário no cenário `typical` até a Hoje.
Viewports 390 × 844 e 375 × 667, pt-BR e en.

- Convite ao check-in de novo: `DELETE FROM settings WHERE key = 'checkin_prompted_on'` e `DELETE FROM checkins
  WHERE date = <hoje>`, depois recarregar.
- Dia difícil: responder "Baixa" na folha.
- Resgate: com uma quest diária, concluir no Dia 1, avançar o relógio 3 dias sem concluir (Dia 4). Alternativa: mover
  `programs.start_date` 3 dias para trás e inserir uma conclusão no Dia 1.
- Fundação: qualquer dia de 1 a 21. Fora dela: mover `start_date` 22 dias para trás.
- Sequência: plano com 2 quests na mesma âncora (o `typical` tem "Depois de acordar" com Beber água e Redes,
  `today-screen/test/report.md:163`).
- Reduzir movimento: init script que troca `window.matchMedia('(prefers-reduced-motion: reduce)')` para `matches:
  true` antes do bundle (o `react-native-web` lê na carga do módulo,
  `react-native-web/.../AccessibilityInfo/index.js:17`), ou a emulação de mídia do agent-browser.
- Lembrete de backup: sem backup e com o programa de mais de 7 dias (`BACKUP_REMINDER_DAYS`).

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Hoje, 390 × 844, pt-BR, dia já com check-in | Selos de streak, "Nv N", XP total e energia; "Dia N / 66" grande com as setas; data abaixo; barra do dia com `aria-valuenow` = feitas/total; abas com a marcada em creme. Comparar com o artboard `Main` e registrar diferenças. |
| T2 | Primeira entrada do dia | A folha "Como está sua energia hoje?" sobe sozinha, com véu, alça, raio 24, três opções com descrição e "Pular". Escolher "Normal": folha fecha, selo vira "Energia normal". Recarregar a página: a folha não volta. |
| T3 | Pular e fechar a folha | Com o convite limpo: "Pular" fecha sem gravar energia; recarregar não reabre. Repetir com toque no véu e com Esc. O selo "Check-in" reabre a folha, com a energia atual marcada quando houver. |
| T4 | Dia difícil (sinal de pronto 2) | "Baixa": selo laranja, aviso "Hoje vale o mínimo" acima das abas, cards com "Versão mínima: …" e "Metade do XP" (quest fora das semanas 1 a 3). "Voltar ao plano normal": aviso some, cards voltam à meta. Ontem, se ontem teve energia baixa: aviso sem a saída. |
| T5 | Concluir com animação (sinal de pronto 1) | Tocar no check: o botão faz o pop, "+N XP" dourado sobe e some em cerca de 700 ms, o card fica cinza em A fazer nesse tempo e depois aparece em Feitas. N = XP gravado da conclusão (35 nas 21 primeiras, 25 depois). Amostrar `opacity`/`transform` do rótulo durante a subida. XP total do selo muda. |
| T6 | "+XP" no dia difícil | Quest fora das semanas 1 a 3 com versão mínima: "+17 XP" (12 + 5). |
| T7 | Reduzir movimento | Com a mídia emulada: tocar no check não mostra pop nem "+XP"; o card vai direto para Feitas. A folha abre sem deslizar. |
| T8 | Toque repetido e troca de aba na animação | Dois toques rápidos no check gravam uma conclusão. Concluir e trocar para Feitas antes de 700 ms: a quest já está em Feitas. Concluir e mudar de dia: sem erro, sem card fantasma. |
| T9 | Folha de pular | Segurar o texto do card: folha "Pular Flexões?" com 4 motivos, regra com "3 vezes seguidas", "Pular" em creme e "Fazer a versão mínima: 1 flexão" em laranja. Marcar e desmarcar um motivo. "Pular" com motivo: card em Puladas com "Motivo: …". Outro card, "Pular" sem motivo: "Pulada". Outro, "Fazer a versão mínima": card vai para Feitas com a animação. Toque no véu fecha sem gravar. Ontem: a folha abre e grava em ontem. |
| T10 | Resgate (sinal de pronto 3) | No Dia 4 do roteiro: aviso "Resgate · Beber água", "2 faltas seguidas. Hoje a versão mínima já basta: 1 copo." com miniatura da cena e botão. Botão: conclui (animação no card) e o aviso some. Dia 5 sem concluir (terceira falta): sem aviso. Ontem: sem aviso. |
| T11 | Sequência | Duas quests da mesma âncora na mesma aba aparecem num card "Depois de acordar · Sequência" com miniaturas, traço entre as linhas e botões de 44 × 44. Concluir uma: ela sai para Feitas (onde fica como card único ou sequência), a outra fica. Toque longo numa linha abre a folha de pular. Em Feitas, linha riscada com check laranja. |
| T12 | Fundação | Dias 1 a 21: aviso dourado "Fase 1 · Fundação · Dias 1 a 21". Dia 22: sem aviso. Ontem e amanhã: sem aviso. |
| T13 | Backup | Linha tracejada no fim da lista com "Último backup há N dias." (ou "Você ainda não exportou um backup.") e "Fazer backup", que abre Ajustes. |
| T14 | Acessibilidade (árvore do web) | Folha com `aria-modal` e o rótulo da folha; opções de energia com `role=radio` e `aria-checked`; motivos com `role=radio`; selo de energia com `role=button`; selos com rótulo ("Sequência de N dias", "Nível N", "N XP no total"); "+XP" fora da árvore; botões da sequência com "Concluir …". |
| T15 | iPhone SE 375 × 667 e en | T1, T2, T5, T9 e T11 de novo. Selos quebram linha sem corte; folha cabe com rolagem interna; textos em inglês sem corte; `scrollWidth` 375. |
| T16 | Dia só leitura | Anteontem: sem botões, toque longo não abre folha, sem selo de energia, sem avisos de resgate e fundação. |

🔒 Só no iPhone (roteiro da P15, nunca vira ✅): fluidez do pop e da subida com o driver nativo; folha em `Modal`
sobre a barra de abas e a área segura de baixo; "reduzir movimento" do iOS; VoiceOver (gesto de escape fecha a
folha, opções anunciadas como rádio, ação "Pular" na linha da sequência); quebra dos selos com a fonte do iPhone.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

```ts
// src/engine/progression/rescue.ts: acrescenta (corpo igual ao de reminders/rescue.ts hoje)
/**
 * True on the occurrence where the quest enters rescue: the two occurrences before it went undone and the one
 * before those was done or does not exist, so a run of misses gets one alert. An occurrence without a completion
 * counts as a miss, which projects the alert onto future days while the app stays closed.
 */
export function rescueStartsOn(state, completions, quest, date): boolean { /* sem mudança */ }
```

```diff
// src/engine/reminders/schedule.ts
-import { rescueStartsOn } from "./rescue";
+import { rescueStartsOn } from "../progression/rescue";
// src/engine/reminders/rescue.ts: arquivo removido
```

```diff
// src/engine/progression/board.ts
+import { rescueStartsOn } from "./rescue";
 export function buildDayBoard(input: DayBoardInput): DayBoard {
   const access = dayAccess(input.program, input.today, input.date);
   const quests = questsForDay(input).map(...);
+  const rescue =
+    access === "today"
+      ? quests
+          .filter((quest) => quest.status === "todo")
+          .filter((quest) =>
+            rescueStartsOn(input, input.completions, programQuestOf(input.quests, quest.questId), input.date),
+          )
+          .map((quest) => quest.questId)
+      : [];
   return {
     ...,
+    rescue,
   };
 }
```

```ts
// src/engine/progression/access.ts
export function checkinPromptDue(input: CheckinPromptInput): boolean {
  validateLocalDate(input.today);
  return (
    canCheckIn(input.access) &&
    input.energy === null &&
    input.promptedOn !== input.today &&
    input.todoCount > 0
  );
}
```

```diff
// src/engine/progression/index.ts
-export { canCheckIn, dayAccess, isEditableDay, requireEditableDay } from "./access";
+export { type CheckinPromptInput, canCheckIn, checkinPromptDue, dayAccess, isEditableDay, requireEditableDay } from "./access";
-export { questOccurrences, type RescueInput, rescueQuests } from "./rescue";
+export { questOccurrences, type RescueInput, rescueQuests, rescueStartsOn } from "./rescue";
```

`types.ts`: `DayBoard.rescue` (§4). Testes na §9.

### 10.2 Data

```diff
// src/data/repositories/SettingsRepository.ts
 export const SETTINGS_KEYS = {
   language: "language",
   anchorTimes: "anchor_times",
   lastBackupAt: "last_backup_at",
+  checkinPromptedOn: "checkin_prompted_on",
 } as const;
```

Sem migration, sem mapper (o valor é comparado como texto com `today`; valor estranho só faz a folha abrir). Testes na
§9.

### 10.3 Health

N/A.

### 10.4 UI

Tokens novos em `src/ui/tokens.ts`:

```ts
export const typography = {
  ...,
  display: { fontFamily: fonts.title, fontSize: 36, lineHeight: 40 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
} as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const PILL_HEIGHT = 28;
export const PILL_ICON_SIZE = 13;

/** Pop of the check: scale keyframes and total time; the peak lands at 60% of it. */
export const CHECK_POP_SCALES = [0.85, 1.12, 1] as const;
export const CHECK_POP_DURATION_MS = 300;
export const CHECK_POP_PEAK_AT = 0.6;

/** "+XP" rising over a completed quest: travel in pt (from below to above) and total time. */
export const XP_RISE_FROM = 8;
export const XP_RISE_TO = -22;
export const XP_RISE_DURATION_MS = 700;
export const XP_RISE_VISIBLE_AT = 0.25;

export const SHEET_ENTER_OFFSET = 40;
export const SHEET_ENTER_DURATION_MS = 350;
export const SHEET_ENTER_EASING = [0.2, 0.8, 0.2, 1] as const;
export const SHEET_SCRIM_OPACITY = 0.72;
export const SHEET_HANDLE_WIDTH = 40;
export const SHEET_HANDLE_HEIGHT = 5;
export const SHEET_MAX_HEIGHT_RATIO = 0.9;

export const CHAIN_THUMB_SIZE = 40;
export const CHAIN_CONNECTOR_WIDTH = 2;
export const CHAIN_CONNECTOR_HEIGHT = 10;
export const NOTICE_THUMB_SIZE = 56;
export const ENERGY_ICON_SIZE = 22;
export const OPTION_ROW_MIN_HEIGHT = 52;
```

Arquivos:

```
src/ui/
  motion.ts                      novo: useReducedMotion(), NATIVE_DRIVER (Platform.OS !== "web")
  tokens.ts                      tokens acima
  index.ts                       exporta os novos
  icons/TodayIcons.tsx           novo: TrophyIcon, StarIcon, EnergyIcon({ level })
  components/
    Sheet.tsx                    novo
    OptionRow.tsx                novo
    Pill.tsx                     novo
    Notice.tsx                   novo
    ChainCard.tsx                novo
    QuestControls.tsx            novo: QuestCheck (com pop), QuestPressArea, tipos
    XpRise.tsx                   novo
    QuestCard.tsx                usa QuestControls, SceneFade, XpRise; prop celebrate
    Scene.tsx                    + SceneThumb, SceneFade
    Button.tsx                   + variantes neutral, ghost, ghostAccent
    SegmentBar.tsx               aba marcada em creme
```

```ts
// src/ui/motion.ts
export const NATIVE_DRIVER = Platform.OS !== "web";

/** The person's "reduce motion" setting; false until the first read resolves. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => active && setReduced(value));
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}
```

```ts
// src/ui/components/Sheet.tsx
export interface SheetProps {
  visible: boolean;
  /** Dialog name for assistive tech. */
  accessibilityLabel: string;
  /** Scrim tap, Esc on the web, VoiceOver escape. */
  onClose(): void;
  /** false while a write runs: the sheet stays open. Default true. */
  dismissible?: boolean;
  children: ReactNode;
}
```

- `Modal` com `visible`, `transparent`, `animationType="none"`, `statusBarTranslucent`, `onRequestClose={close}`.
- Véu: `Pressable` em `absoluteFill`, `backgroundColor: withOpacity(colors.background, SHEET_SCRIM_OPACITY)`,
  escondido da acessibilidade (`hiddenFromAccessibility`), `onPress={close}`.
- Folha: `Animated.View` no pé, `backgroundColor: colors.surface`, borda de cima `colors.border`, raio
  `radius.xl` nos dois cantos de cima, `paddingTop: space[2] + 2`, `paddingHorizontal: space[4]`,
  `paddingBottom: space[8] + insets.bottom` (`useSafeAreaInsets`), `maxHeight: SHEET_MAX_HEIGHT_RATIO` da janela;
  `accessibilityViewIsModal`, `accessibilityLabel`, `onAccessibilityEscape={close}`, `role="dialog"` e
  `aria-label` no web.
- Alça `SHEET_HANDLE_WIDTH × SHEET_HANDLE_HEIGHT`, `colors.border`, `radius.pill`, centralizada.
- Conteúdo num `ScrollView` com `gap: space[4]`, `bounces={false}`.
- Entrada: ao ficar visível, `opacity` 0 → 1 e `translateY` `SHEET_ENTER_OFFSET` → 0 em `SHEET_ENTER_DURATION_MS`
  com `Easing.bezier(...SHEET_ENTER_EASING)`; o véu faz só o `opacity`. Com `useReducedMotion()`, valores finais
  direto. `useNativeDriver: NATIVE_DRIVER`.
- `close = () => { if (dismissible) onClose(); }`.

```ts
// src/ui/components/OptionRow.tsx
export interface OptionRowProps {
  label: string;
  description?: string;
  leading?: ReactNode;
  selected: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress(): void;
}
```

`Pressable` com `accessibilityRole="radio"`, `aria-checked={selected}` (mesmo padrão do `Chip`), `minHeight:
OPTION_ROW_MIN_HEIGHT`, `borderRadius: radius.md`, borda `colors.border`, fundo `colors.background`; marcado: borda
`colors.accent` e fundo `withOpacity(colors.accent, 0.12)` (constante `OPTION_SELECTED_FILL_OPACITY = 0.12` em
`tokens.ts`, de `.opt.on`). Rótulo `bodyStrong`, descrição `small` em `textMuted`.

```ts
// src/ui/components/Pill.tsx
export interface PillProps {
  label: string;
  accessibilityLabel: string;
  icon?: ReactNode;
  tone?: "default" | "accent";
  onPress?: () => void;
  accessibilityHint?: string;
}
```

Altura `PILL_HEIGHT`, `paddingHorizontal: space[2] + 2`, `radius.pill`, fundo `surface`, borda `border` (laranja e
texto laranja no `accent`), texto `label`. Com `onPress`: `Pressable` com `accessibilityRole="button"` e `hitSlop`
de `(MIN_TOUCH_SIZE - PILL_HEIGHT) / 2`; sem: `View accessible`.

```ts
// src/ui/components/Notice.tsx
export interface NoticeAction {
  label: string;
  onPress(): void;
  /** link: mono text under the body; button: full-width bar at the foot of the card. */
  kind: "link" | "button";
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}
export interface NoticeProps {
  tone: "accent" | "gold";
  title: string;
  eyebrow?: string;
  body?: string;
  leading?: ReactNode;
  action?: NoticeAction;
}
```

Card `surface`, raio `lg`, borda 1 na cor do tom, `overflow: "hidden"`. Linha de cima com `leading` e coluna (eyebrow
em `label` maiúsculo na cor do tom, título `bodyStrong`, corpo `small` `textMuted`, link em `label` maiúsculo
laranja com área de 44 pt). Botão: `Pressable` `minHeight: MIN_TOUCH_SIZE`, fundo `colors.accent`, texto
`bodyStrong` `colors.background`, `ActivityIndicator` no `loading`.

```ts
// src/ui/components/QuestControls.tsx
export interface QuestCardCheck { /* igual ao de hoje */ }
export interface QuestCardLongPress { /* igual ao de hoje */ }

export interface QuestCheckProps {
  check: QuestCardCheck;
  /** QUEST_CHECK_SIZE on the scene card, MIN_TOUCH_SIZE in a chain row. */
  size?: number;
  /** Plays the pop once when it turns true; skipped with reduce motion. */
  popping?: boolean;
}
export function QuestCheck(props: QuestCheckProps): JSX.Element;

export function QuestPressArea(props: {
  longPress?: QuestCardLongPress;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}): JSX.Element;
```

`QuestCheck` é o `QuestCheck` de hoje (`QuestCard.tsx:153-184`) dentro de um `Animated.View` com `transform: [{
scale }]`. Quando `popping` vira `true` e não há "reduzir movimento": `scale.setValue(CHECK_POP_SCALES[0])`,
`Animated.sequence` até `CHECK_POP_SCALES[1]` em `CHECK_POP_DURATION_MS * CHECK_POP_PEAK_AT` e até `1` no resto, com
`Easing.out(Easing.quad)`. `QuestPressArea` é o `QuestInfo` de hoje, exportado.

```ts
// src/ui/components/XpRise.tsx
export interface XpRiseProps {
  label: string;
  style?: StyleProp<ViewStyle>; // posição absoluta dada pelo card
}
```

Monta e anima uma vez: `progress` 0 → 1 em `XP_RISE_DURATION_MS`, `Easing.out(Easing.quad)`; `opacity` por
`interpolate` `[0, XP_RISE_VISIBLE_AT, 1] → [0, 1, 0]`, `translateY` `[0, 1] → [XP_RISE_FROM, XP_RISE_TO]`. Texto
`heading` com `color: colors.gold`, `pointerEvents: "none"`, `hiddenFromAccessibility`. Com "reduzir movimento",
devolve `null`.

```diff
// src/ui/components/QuestCard.tsx
 export interface QuestCardProps {
   ...
+  /** "+35 XP" while a just-completed quest celebrates; shown with the done look and a pop. */
+  celebrate?: string;
 }
 ...
-          {faded ? (<>desaturate + dim</>) : null}
+          {faded ? <SceneFade /> : null}
 ...
-        <QuestInfo longPress={longPress}>
+        <QuestPressArea longPress={longPress} style={styles.info}>
 ...
-        {check ? <QuestCheck check={check} /> : null}
+        {check ? <QuestCheck check={check} popping={celebrate !== undefined} /> : null}
       </View>
+      {celebrate ? <XpRise label={celebrate} style={styles.xp} /> : null}
```

`styles.xp`: `position: "absolute"`, `right: space[5]`, `bottom: space[3] + QUEST_CHECK_SIZE + space[1]`. O
`QuestCard` não decide o estado: a tela passa `state="done"` e o check de desfazer desabilitado durante a
celebração.

```ts
// src/ui/components/Scene.tsx: acrescenta
/** Grey blend and dark layer over a done or skipped quest's scene. */
export function SceneFade(): JSX.Element; // as duas camadas de QuestCard.tsx:91-96 e os estilos desaturate/dim

export interface SceneThumbProps {
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  size: number;
  faded?: boolean;
}
/** Square crop of a quest scene; plain surface without an image or when it fails to load. */
export function SceneThumb(props: SceneThumbProps): JSX.Element;
```

`SceneThumb`: `View` `size × size`, `borderRadius: radius.sm`, `overflow: "hidden"`, fundo `surface`,
`isolation: "isolate"`, `hiddenFromAccessibility`; dentro, `SceneImage` (o `coverFrame` já recorta caixa mais estreita
que 3:2) e `SceneFade` quando `faded`.

```ts
// src/ui/components/ChainCard.tsx
export interface ChainItem {
  key: string;
  name: string;
  meta: readonly string[];
  state: QuestCardState;
  scene?: ImageSourcePropType | null;
  sceneFocus: SceneFocus;
  check?: QuestCardCheck;
  longPress?: QuestCardLongPress;
  celebrate?: string;
}
export interface ChainCardProps {
  title: string;
  items: readonly ChainItem[];
}
```

Card `surface`, raio `lg`, borda `border`, `paddingVertical: space[3]`, `paddingHorizontal: space[3] + 2`. Rótulo
`label` maiúsculo `textMuted`. Cada linha: `minHeight: space[10] + space[4]` (56), `flexDirection: "row"`, `gap:
space[3]`, `SceneThumb` `CHAIN_THUMB_SIZE` (apagada quando não está em A fazer), `QuestPressArea` com nome
(`bodyStrong`; `textMuted` e `textDecorationLine: "line-through"` quando feita) e a linha de metadados em `label`,
`QuestCheck` com `size={MIN_TOUCH_SIZE}`, `XpRise` sobre o botão quando `celebrate`. Entre linhas, traço
`CHAIN_CONNECTOR_WIDTH × CHAIN_CONNECTOR_HEIGHT` em `colors.border`, `marginLeft: CHAIN_THUMB_SIZE / 2 - 1`,
escondido da acessibilidade.

```diff
// src/ui/components/Button.tsx
-type ButtonVariant = "primary" | "secondary" | "danger";
+type ButtonVariant = "primary" | "secondary" | "danger" | "neutral" | "ghost" | "ghostAccent";
 const CONTENT_COLOR = {
   ...,
+  neutral: { text: colors.background, spinner: colors.background },
+  ghost: { text: colors.textMuted, spinner: colors.textMuted },
+  ghostAccent: { text: colors.accent, spinner: colors.accent },
 };
 styles: {
+  neutral: { backgroundColor: colors.text },
+  ghost: { backgroundColor: "transparent" },
+  ghostAccent: { backgroundColor: "transparent" },
 }
```

`"transparent"` é palavra-chave de CSS, não hex; o `AGENTS.md` só proíbe hex fora de `tokens.ts`.

```diff
// src/ui/components/SegmentBar.tsx
-  selected: { backgroundColor: colors.border },
+  selected: { backgroundColor: colors.text },
 // texto da aba marcada: style={{ color: colors.background }} no lugar de tone "default"
```

Ícones (`icons/TodayIcons.tsx`): `TrophyIcon` e `StarIcon` com os traçados de `Main.dc.html:51-52`; `EnergyIcon({
level: Energy, color, size })` com três barras de alturas crescentes, cheias até o nível (baixa 1, normal 2, alta 3)
e as outras em `colors.border`. `FlameIcon` já existe.

### 10.5 App

```
app/(tabs)/today.tsx                         recomposta
src/features/today/
  TodayHeader.tsx                            selos (reescrito)
  DayNavigator.tsx                           dia grande (refeito)
  TodayNotices.tsx                           novo: resgate, dia difícil, fundação
  TodayQuestList.tsx                         novo: grupos → QuestCard ou ChainCard
  EnergySheet.tsx                            novo (substitui EnergyCheckin.tsx, removido)
  SkipSheet.tsx                              novo (substitui SkipReasonPicker.tsx, removido)
  useCompletionFeedback.ts                   novo
  useCheckinPrompt.ts                        novo
  useQuestActions.ts                         onSaved(saved)
  useCheckin.ts                              save → boolean
  useQuestText.ts                            minimal(), Metade do XP
  useTodayQuests.ts                          totalXp
  __tests__/questText.test.ts                casos novos
src/features/backup/BackupReminder.tsx       linha tracejada
```

```ts
// src/features/today/useQuestActions.ts
export type QuestSaved =
  | { kind: "complete"; questId: QuestId; xp: number }
  | { kind: "undo" | "skip" | "unskip"; questId: QuestId };

export function useQuestActions(onSaved: (saved: QuestSaved) => void): QuestActions;
// run(questId, work) passa a receber work: (context) => Promise<QuestSaved> e chama onSaved(await work(...)).
// complete devolve { kind: "complete", questId, xp: plan.questXp.reduce((sum, entry) => sum + entry.amount, 0) }.
```

```ts
// src/features/today/useCompletionFeedback.ts
export interface Celebration {
  questId: QuestId;
  xp: number;
}
export interface CompletionFeedback {
  celebrating: Celebration | null;
  onSaved(saved: QuestSaved): void;
  /** Reloads now and drops a running celebration (leaving the day or the tab). */
  flush(): void;
}

/** Holds a just-completed quest on screen while its "+XP" rises, then reloads; with reduce motion, reloads at once. */
export function useCompletionFeedback(reload: () => void, board: DayBoard | null): CompletionFeedback;
```

- `onSaved`: se `saved.kind !== "complete"` ou `useReducedMotion()` → limpa o timer, `reload()`. Senão,
  `setCelebrating({ questId, xp })` e `setTimeout(reload, XP_RISE_DURATION_MS)`.
- `useEffect(() => setCelebrating(null), [board])`: o quadro novo encerra a celebração sem piscar o card de volta.
- Timer limpo no desmonte e no `flush`.

```ts
// src/features/today/useCheckinPrompt.ts
export interface CheckinPromptState {
  /** The sheet should open on its own now. */
  due: boolean;
  /** Records today's offer; called when the sheet closes, is skipped or is answered. */
  dismiss(): void;
}
export function useCheckinPrompt(input: {
  today: LocalDate;
  access: DayAccess | null;   // null enquanto carrega
  energy: Energy | null;
  todoCount: number;
}): CheckinPromptState;
```

- Lê `SETTINGS_KEYS.checkinPromptedOn` no foco (`useFocusEffect`), como o `useBackupReminder`. Enquanto não leu,
  `due = false`. Falha na leitura: `due = false` (a Hoje não trava por causa do convite).
- `due = access !== null && checkinPromptDue({ access, energy, promptedOn, today, todoCount })`.
- `dismiss`: guarda `today` no estado local na hora e grava com `SettingsRepository.set(..., today, new Date())`;
  falha na gravação é ignorada (o estado local já evita reabrir nesta sessão).

```ts
// src/features/today/EnergySheet.tsx
export interface EnergySheetProps {
  visible: boolean;
  energy: Energy | null;
  isSaving: boolean;
  errorCode: ErrorCode | null;
  onSelect(energy: Energy): void;
  onSkip(): void;   // também usado no onClose da Sheet
}
```

Conteúdo: eyebrow `today.checkin.eyebrow` (`label` maiúsculo `textMuted`), título `today.checkin.title` (`title`),
grupo `accessibilityRole="radiogroup"` com três `OptionRow` (`EnergyIcon` à esquerda, rótulo `today.checkin.levels.<x>`,
descrição `descriptions.low` com `weeks: MINIMAL_VERSION_WEEKS` ou `descriptions.full`, `selected={level ===
energy}`, `accessibilityLabel={t("today.checkin.levelA11y", …)}`), erro, `Button variant="ghost"` "Pular". `Sheet`
com `dismissible={!isSaving}` e rótulo `today.checkin.sheetA11y`.

```ts
// src/features/today/SkipSheet.tsx
export interface SkipSheetProps {
  visible: boolean;
  questName: string;
  minimal: string;
  disabled: boolean;
  onSkip(reason: SkipReason | null): void;
  onDoMinimal(): void;
  onClose(): void;
}
```

Estado interno `reason: SkipReason | null`, zerado quando a folha abre. Título `today.skipSheet.title` (`title`),
corpo `body` (`textMuted`), `View accessibilityRole="radiogroup"` com rótulo `reasonsA11y` e os `Chip` rádio dos
`SKIP_REASONS` (tocar no marcado desmarca), caixa da regra (`small`, fundo `colors.background`, raio `md`, `padding:
space[3]`) com `rule` e `count: STREAK_FORGIVE_AFTER`, `Button variant="neutral"` com `today.quest.skip`, `Button
variant="ghostAccent"` com `doMinimal`. Rótulo da folha: `today.quest.skipA11y`.

```ts
// src/features/today/TodayNotices.tsx
export interface TodayNoticesProps {
  rescue: readonly BoardQuest[];          // board.rescue resolvido contra board.todo
  difficult: boolean;
  canLeaveDifficult: boolean;             // data.canCheckIn
  leavingDifficult: boolean;              // checkin.isSaving
  foundation: boolean;                    // isToday && summary.phase === "foundation"
  pendingQuestId: QuestId | null;
  isSaving: boolean;
  onDoMinimal(questId: QuestId): void;
  onLeaveDifficult(): void;
}
```

Resgate: `Notice tone="accent"`, `leading={<SceneThumb size={NOTICE_THUMB_SIZE} … />}`, eyebrow
`rescue.eyebrow`, título `rescue.body` com `count: RESCUE_AFTER_MISSES` e `minimal: text.minimal(quest)`, ação botão
`rescue.action` (`loading` quando `pendingQuestId === questId`, `disabled` quando `isSaving`). Dia difícil:
`Notice tone="accent"`, título e corpo de `today.difficult` (`weeks: MINIMAL_VERSION_WEEKS`), ação link
`backToNormal` só com `canLeaveDifficult`. Fundação: `Notice tone="gold"`, eyebrow com `last: FOUNDATION_LAST_DAY`,
corpo com `weeks: MINIMAL_VERSION_WEEKS`.

```ts
// src/features/today/TodayQuestList.tsx
export interface TodayQuestListProps {
  groups: readonly AnchorGroup[];
  editable: boolean;
  actions: Pick<QuestActions, "pendingQuestId" | "isSaving" | "undo" | "unskip">;
  date: LocalDate;
  celebrating: Celebration | null;
  onComplete(questId: QuestId): void;
  onSkip(questId: QuestId): void;         // abre a folha
}
```

Leva `questCheck` e `questLongPress` de `today.tsx:68-112` para cá, com a celebração: quest em `celebrating` → `state
"done"`, check `{ kind: "undo", disabled: true, loading: false, … }`, sem toque longo, `celebrate={t("today.quest.xpGain",
{ xp })}`. Grupo com 1 quest → `QuestCard` (como hoje); com 2 ou mais → `ChainCard` com `title={t("today.chain.title",
{ anchor: t(`ifThen.anchors.${group.anchor}`) })}`.

```diff
// app/(tabs)/today.tsx (essência)
-  const actions = useQuestActions(data.reload);
+  const feedback = useCompletionFeedback(data.reload, data.status === "ready" ? data.board : null);
+  const actions = useQuestActions(feedback.onSaved);
   const checkin = useCheckin(data.reload);
-  const [skipping, setSkipping] = useState<QuestId | null>(null);
+  const [sheet, setSheet] = useState<{ kind: "checkin" } | { kind: "skip"; questId: QuestId } | null>(null);
+  const prompt = useCheckinPrompt({ today, access: ready ? board.access : null, energy, todoCount: counts.todo });
 ...
+  const checkinOpen = sheet?.kind === "checkin" || (sheet === null && prompt.due);
+  const closeCheckin = () => { setSheet(null); prompt.dismiss(); };
+  const selectEnergy = async (energy: Energy) => { if (await checkin.save(energy)) closeCheckin(); };
+  const completeQuest = (questId: QuestId) => { setSheet(null); void actions.complete(questId, board.date); };
+  const skipQuest = sheet?.kind === "skip" ? findTodo(board, sheet.questId) : null; // some se a quest saiu de A fazer
   const leaveDay = (move) => () => {
-    setSkipping(null);
+    setSheet(null);
+    feedback.flush();
     actions.clearError();
     move();
   };
+  const changeTab = (next) => { feedback.flush(); setTab(next); };
 ...
   <Screen scroll>
-    <TodayHeader summary={data.summary} />
+    <TodayHeader summary={data.summary} totalXp={data.totalXp} energy={data.energy}
+      difficult={board.difficult} canCheckIn={data.canCheckIn} onOpenCheckin={() => setSheet({ kind: "checkin" })} />
     <DayNavigator ... totalDays={PROGRAM_DAYS} finished={programFinished} />
+    {total > 0 ? <ProgressBar value={counts.done / total} accessibilityLabel={t("today.header.progressA11y", …)} /> : null}
     erros (como hoje)
     ReviewReminder (como hoje)
-    BackupReminder / EnergyCheckin / bloco difícil
+    <TodayNotices ... onDoMinimal={completeQuest} onLeaveDifficult={() => void checkin.save("normal")} />
     vazio / terminado / abas + "Dia completo" + <TodayQuestList ... onSkip={(id) => setSheet({ kind: "skip", questId: id })} />
+    {backupReminder ? <BackupReminder ... /> : null}
+    <EnergySheet visible={checkinOpen} ... onSelect={selectEnergy} onSkip={closeCheckin} />
+    <SkipSheet visible={skipQuest !== null} ... onSkip={(reason) => { setSheet(null); void actions.skip(id, board.date, reason); }}
+      onDoMinimal={() => completeQuest(id)} onClose={() => setSheet(null)} />
   </Screen>
```

O toque longo continua bloqueado durante gravação (`if (!actions.isSaving)`), como em `today.tsx:109`. A folha de
check-in só abre sozinha quando `reviewGate.mustReview` é falso (a tela já redireciona antes, `today.tsx:48`).

```ts
// src/features/today/TodayHeader.tsx
export interface TodayHeaderProps {
  summary: ProgramSummary;
  totalXp: number;
  energy: Energy | null;
  difficult: boolean;
  /** The energy pill shows only when today's check-in is open. */
  canCheckIn: boolean;
  onOpenCheckin(): void;
}
```

`View` com `flexDirection: "row"`, `flexWrap: "wrap"`, `gap: space[2]`: `Pill` chama + `overallStreak`
(`streakA11y`), `Pill` troféu + `level`, `Pill` estrela + `totalXp`, e, com `canCheckIn`, `Pill` energia com
`onPress`, `tone={difficult ? "accent" : "default"}` e o rótulo da D276.

```diff
// src/features/today/DayNavigator.tsx
 export interface DayNavigatorProps {
   ...
+  totalDays: number;
+  /** Today after Day 66: the title says the program is complete. */
+  finished: boolean;
 }
 // linha: seta ← | bloco (flex 1, alinhado à esquerda, accessible, role header) | seta →
 // bloco: [ "Dia N" display + "/ 66" heading textMuted, em baseline ] ou [ título: finished ? header.finished : relativo ou data, variant title ]
 //        linha label textMuted: relativo · data (só quando há relativo)
 // accessibilityLabel do bloco: dayA11y + relativo + data
 // aviso de só leitura e "Voltar para hoje": como hoje; a linha "Dia N" pequena sai
```

```diff
// src/features/today/useQuestText.ts
 export interface QuestText {
   ...
+  /** The minimal version in words; every catalog quest has one in the dictionary. */
+  minimal(quest: BoardQuest): string;
 }
-    meta: (quest) => [goal(quest), frequency(quest), status(quest)?.label].filter(isPresent),
+    meta: (quest) =>
+      [goal(quest), halfXp(quest), frequency(quest), status(quest)?.label].filter(isPresent),
+  // halfXp: quest.difficultMinimal && quest.status === "todo" ? t("today.quest.halfXp") : null
```

```diff
// src/features/today/useCheckin.ts
-  save(energy: Energy): Promise<void>;
+  /** Saves today's energy; true when it was saved. */
+  save(energy: Energy): Promise<boolean>;
```

```diff
// src/features/today/useTodayQuests.ts
 export interface TodayData {
   ...
+  /** XP of every program, for the header. */
+  totalXp: number;
 }
 // loadDay: totalXp já lido; acrescentar ao objeto devolvido
```

`BackupReminder`: `View` em linha, `borderStyle: "dashed"`, borda 1 `colors.border`, raio `md`, `padding: space[3]`,
`gap: space[2] + 2`; texto `small` `textMuted` com `flex: 1` (`never` ou `since`); `Pressable` com
`backupReminder.open` em `label` maiúsculo, `accessibilityRole="link"`, área de 44 pt, `onPress={onOpen}`.

### 10.6 i18n

As chaves da §8 em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, e a remoção da D302. Paridade no `pnpm test`.

### 10.7 Docs

`AGENTS.md` § Design system: acrescentar `Sheet` (folha sobre `Modal`, com véu e alça), `OptionRow`, `Pill`,
`Notice`, `ChainCard`, `QuestControls` (`QuestCheck` com pop, `QuestPressArea`), `XpRise`, `SceneThumb` e
`SceneFade`, os ícones de `icons/TodayIcons.tsx` e `motion.ts` (`useReducedMotion`; animações com `Animated`, sem
Reanimated). Trocar "`QuestCard` (cena de fundo, selo de streak e botão de concluir de 48 pt)" para incluir o "+XP".

### 10.8 Ordem de implementação e commits

Ordem: engine → data → ui → app → i18n → docs.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `refactor(engine): move the rescue start rule next to the other rescue rules` | `src/engine/progression/rescue.ts`, `src/engine/progression/index.ts`, `src/engine/reminders/schedule.ts`, remoção de `src/engine/reminders/rescue.ts` |
| 2 | `feat(engine): list the quests that start a rescue on today's board` | `src/engine/types.ts`, `src/engine/progression/board.ts`, `src/engine/__tests__/dayBoard.test.ts` (bloco R209) |
| 3 | `feat(engine): decide when to offer the energy check-in` | `src/engine/progression/access.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/dayBoard.test.ts` (bloco R210) |
| 4 | `feat(data): remember the day the check-in was offered` | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 5 | `feat(ui): bottom sheet, option row and motion helpers` | `src/ui/tokens.ts`, `src/ui/motion.ts`, `src/ui/components/Sheet.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/components/Button.tsx`, `src/ui/index.ts` |
| 6 | `feat(ui): pop and rising XP on the quest check` | `src/ui/components/QuestControls.tsx`, `src/ui/components/XpRise.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/Scene.tsx`, `src/ui/index.ts` |
| 7 | `feat(ui): chain card, notice and header pills` | `src/ui/components/ChainCard.tsx`, `src/ui/components/Notice.tsx`, `src/ui/components/Pill.tsx`, `src/ui/icons/TodayIcons.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/index.ts` |
| 8 | `feat(app): celebrate a completion before the quest moves to done` | `src/features/today/useQuestActions.ts`, `src/features/today/useCompletionFeedback.ts`, `src/features/today/TodayQuestList.tsx` |
| 9 | `feat(app): energy check-in and skip in bottom sheets` | `src/features/today/useCheckin.ts`, `src/features/today/useCheckinPrompt.ts`, `src/features/today/EnergySheet.tsx`, `src/features/today/SkipSheet.tsx`, remoção de `EnergyCheckin.tsx` e `SkipReasonPicker.tsx` |
| 10 | `feat(app): Today header, notices and the prototype layout` | `app/(tabs)/today.tsx`, `src/features/today/TodayHeader.tsx`, `src/features/today/DayNavigator.tsx`, `src/features/today/TodayNotices.tsx`, `src/features/today/useQuestText.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/__tests__/questText.test.ts`, `src/features/backup/BackupReminder.tsx` |
| 11 | `feat(i18n): Today header, sheets, rescue and foundation texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 12 | `docs(claude): list the sheet and the Today components` | `AGENTS.md` |
| 13 | `docs(features): today-visual` | `docs/features/today-visual/` |

Entre os commits 5 e 10 o `typecheck` fica vermelho em algum ponto (props e tipos trocados), e entre 10 e 11 o
teste de `questText` falha por falta da chave nova. É o custo de um commit por camada; o estado final é verde. O
`pnpm gates` roda no fim do `/develop`. Os arquivos de `ui`, `app` e `i18n` desta feature se sobrepõem aos da
`quest-card-scenes` (`QuestCard.tsx`, `Scene.tsx`, `tokens.ts`, `index.ts`, `today.tsx`, `useQuestText.ts`,
`pt-BR.ts`, `en.ts`); se as duas forem commitadas em sequência, a `quest-card-scenes` entra primeiro e esta vem por
cima, ou o `/review` junta as duas no mesmo plano.

### 10.9 Pontos de extensão para as próximas specs

- `quest-detail`: "Pular hoje" na tela da quest abre a mesma `SkipSheet` (recebe nome, versão mínima e callbacks);
  "Concluir" usa `useQuestActions` + `useCompletionFeedback`; `text.minimal` serve à seção "versão mínima". O toque no
  card entra como `onPress` no `QuestPressArea` (hoje só tem `onLongPress`).
- `celebrations`: `QuestSaved` traz o XP da conclusão; a tela de dia completo pode reagir ao `onSaved` quando
  `board.fullDay` virar `true` no recarregamento.
- `review-polish`: `Sheet` + `OptionRow` atendem a folha da quest em risco (pausar, trocar, remover, manter); `Notice`
  atende o aviso de revisão pendente no visual novo.
- `onboarding-polish`: `Sheet` para editar a âncora (`AnchorEdit`), se entrar no corte dela.
- `quantity-progress`: a barra de 3 pt no pé do `QuestCard` continua como filha absoluta; o `ChainCard` ganha a mesma
  barra na linha.

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P15 (nova). Usar a Hoje nova no Expo Go** 🔒. Quando: depois do merge da `today-visual`. Por quê: o navegador não
  mostra o driver nativo das animações, o `Modal` do iOS sobre a barra de abas, o "reduzir movimento" do iOS nem o
  VoiceOver. Como:
  1. `pnpm start`, ler o QR com a câmera, abrir a Hoje pela primeira vez no dia: a folha de energia sobe de baixo,
     cobrindo a barra de abas, sem encostar no indicador de início do iPhone.
  2. Tocar fora da folha: ela fecha. Fechar o Expo Go por completo (deslizar para cima no seletor de apps) e abrir de
     novo: a folha não volta no mesmo dia.
  3. Tocar no selo "Check-in", escolher "Baixa": selo laranja e aviso "Hoje vale o mínimo". Tocar em "Voltar ao plano
     normal".
  4. Concluir uma quest: o botão pula, o "+XP" sobe sem engasgo, o card vai para Feitas.
  5. Ajustes do iPhone → Acessibilidade → Movimento → Reduzir movimento ligado. Concluir outra quest: sem pulo nem
     "+XP", o card vai direto para Feitas. Desligar depois.
  6. Segurar o texto de um card: a folha de pular abre. Escolher um motivo e "Pular".
  7. Com o VoiceOver ligado: abrir a folha de pular, fazer o gesto de escape (dois dedos em Z) e ver a folha fechar;
     no check-in, ouvir as opções como botões de opção.
  8. Num iPhone pequeno, ou com o texto maior, conferir que os selos quebram linha sem corte.
  Para conferir: os 8 passos sem anotação. Sem backup e sem reinstalar: não há migration nem módulo novo.
- **P14 (continua).** Abrir a Hoje com as cenas no Expo Go (`quest-card-scenes`). Pode ser feita junto com a P15.
- **P1 (continua).** Transcrição das gravações do Life Reset. Esta spec não toca nas fixtures.

Permissão nova do iOS: nenhuma. Rollback: reverter os commits; a chave `checkin_prompted_on` fica órfã em `settings`,
sem efeito.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q99 | Fazer a versão mínima fora do dia difícil (atalho da folha de pular e aviso de resgate) vale como conclusão cheia? | (a) conclusão comum, XP cheio; (b) conclusão mínima, metade do XP, como no dia difícil | (a) (D275). O motor só conhece conclusão mínima no dia difícil, e o PRODUCT-SPEC não diz quanto vale a mínima do resgate. Efeito: fazer "1 flexão" pelo aviso de resgate rende o mesmo XP que fazer a meta. | Se (b), em § Progressão semanal › Resgate: "Cumprir a versão mínima pelo aviso de resgate conta como conclusão, com metade do XP, como no modo dia difícil." |
| Q100 | O check-in aparece toda manhã ou só quando você toca nele? (pergunta da spec) | (a) sozinho na primeira entrada do dia na Hoje, com Pular; depois só pelo selo do cabeçalho; (b) a cada abertura do app; (c) só pelo cabeçalho | (a), a recomendação da spec (D271, D272), com o dia do convite guardado no aparelho. Efeito: depois de pular ou responder, a folha não volta naquele dia, mesmo se o iOS fechar o app. | Em § Recursos extras, linha do check-in: "Um toque opcional na primeira vez que você abre a Hoje no dia: energia baixa, normal ou alta. Depois, só pelo cabeçalho." |
| Q101 | O aviso de resgate some quando a quest é feita ou fica até o fim do dia? (pergunta da spec) | (a) some ao concluir ou pular; (b) fica até o fim do dia | (a), a recomendação da spec, estendida ao pulo (D273). O aviso aparece só no dia em que a sequência de faltas começa, como a notificação. Efeito: na terceira falta seguida não há aviso novo. | Nenhuma: o § Resgate já diz "disparam um aviso"; a regra de uma vez por sequência vem do código das notificações. |
| Q102 | Depois da `quest-detail`, o toque longo no card continua abrindo a folha de pular? | (a) sim, como atalho, além do "Pular hoje" na tela da quest; (b) não, Pular só na tela da quest | (a) (D268), e responde a Q96: até a `quest-detail`, o toque longo é a única porta. Efeito: quem não sabe do toque longo só acha o Pular quando a tela da quest existir. | Nenhuma. |
| Q103 | A sequência encadeada junta as quests da âncora só dentro de cada aba, ou mostra todas na aba A fazer, com as feitas riscadas, como no artboard? | (a) por aba; (b) todas em A fazer | (a) (D285). O quadro do motor já agrupa por estado, e a mesma quest não aparece em duas abas. Efeito: concluir uma quest da sequência a tira do card; com uma só sobrando na aba, ela volta a ter o card de cena. | Nenhuma. |
| Q104 | O "+XP" do check mostra o XP real da conclusão (35 nas 21 primeiras, 25 depois, metade no dia difícil) ou sempre "+25"? | (a) XP real; (b) "+25" fixo, como no protótipo e no sinal de pronto | (a) (D281). O número sai do motor, e "+25" seria falso nas três primeiras semanas. Efeito: o sinal de pronto "o +25 XP aparece" vira "+35 XP" no começo do programa. | Nenhuma. |

Continuam abertas, sem mudança por esta spec: Q38 e Q56 (contrato de streak), Q41, Q58 (R161, pular), Q60, Q63 a
Q95, Q97 e Q98. A Q96 fica respondida pela D268 e segue como Q102.

### Constantes provisórias

| Constante | Valor adotado | Origem |
|-----------|---------------|--------|
| `CHECK_POP_SCALES`, `CHECK_POP_DURATION_MS`, `CHECK_POP_PEAK_AT` | `[0.85, 1.12, 1]`, 300, 0,6 | `Main.dc.html:26,32` |
| `XP_RISE_FROM`, `XP_RISE_TO`, `XP_RISE_DURATION_MS`, `XP_RISE_VISIBLE_AT` | 8, −22, 700, 0,25 | `Main.dc.html:27,33` |
| `SHEET_ENTER_*`, `SHEET_SCRIM_OPACITY`, `radius.xl` | 40 pt, 350 ms, `(.2,.8,.2,1)`, 0,72, 24 | `EnergyCheckin.dc.html` (`.scrim`, `.sheet`, `@keyframes slide`) |
| `SHEET_MAX_HEIGHT_RATIO` | 0,9 | sem origem; evita a folha cobrir a barra de status no iPhone SE |
| `typography.display` | Unbounded 36/40 | `EnergyCheckin`, `HardDay`, `TodayStates`, `FirstDay` (o `Main` usa 40/44) |

Nenhuma é regra do motor; nenhuma pede resposta sua.
