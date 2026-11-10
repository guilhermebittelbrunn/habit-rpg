# Plano: reminders (F6, Lembretes)

Spec de origem: [`specs/reminders.md`](../../../../specs/reminders.md) (`status: approved`, F6). Depende do épico
`rules-engine`, da F2 (`onboarding-questionnaire`), da F3 (`today-screen`), da F4 (`weekly-review`) e da F5
(`insight-profile`), todos no working tree sem commit, revisados e testados (841 testes verdes no `/test` da F5).
A spec diz que a regra de resgate "ainda não existe"; ela existe desde a subtarefa 3 do épico (`rescueQuests` em
`src/engine/progression/rescue.ts:31`, R88 e `questWeek` em `DayQuest`). Este plano parte do código.

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade real,
o menor raio de impacto. Regra sem origem recebe a opção conservadora (menos notificações), fica marcada como
**provisória** e vira pergunta em "Perguntas em aberto". A numeração continua a da F5: regras a partir de R180,
decisões a partir de D175, perguntas a partir de Q71, pendências a partir de P9. Os critérios do `/test` (T1 em
diante) são locais a este plano.

As skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` (pendência
aberta em `docs/PENDING.md`). A única tela mexida é a de Ajustes, com os componentes e tokens do repo; a direção
visual está na §6.4.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Cada quest ganha uma notificação local nos dias em que está agendada, durante as suas 3 primeiras
semanas, no horário da âncora dela; depois disso só sai o aviso de resgate, quando a quest fica 2 ocorrências
seguidas sem conclusão. Os Ajustes passam a ter o pedido de permissão (com a explicação antes) e o horário de
cada âncora. O app recalcula e reagenda tudo a cada mudança de plano, sem passar de 64 notificações pendentes.

**Objetivos (corte mínimo da spec, todos dentro):**

1. Pedido de permissão de notificação com explicação antes.
2. Lembrete diário por quest só nas suas 3 primeiras semanas, no horário da âncora.
3. Aviso de resgate após 2 faltas seguidas, com a versão mínima.
4. Reagendamento a cada mudança de plano, respeitando o limite de 64 notificações do iOS.
5. Ajuste global de horários nos Ajustes.

**Fora de escopo:**

- Push remoto (exige conta paga; spec, "Fora do corte").
- Notificação de gatilho de recaída ligada à D2 (spec, "Fora do corte").
- Card ou marca de resgate dentro da Hoje. A D96 da F3 deixou "card ou aviso" para a F6; esta entrega fica só com o
  aviso por notificação (D188, Q76).
- Chave liga/desliga dos lembretes dentro do app. Para desligar, a pessoa usa os Ajustes do iPhone (D191).
- Lembrete da revisão semanal e do backup por notificação. A F4 já mostra o lembrete da revisão na Hoje; o backup é
  da F7.
- Abrir uma quest específica ao tocar na notificação (deep link). O toque abre o app na rota de entrada (D196).
- Agrupar as quests da mesma âncora numa notificação só (Q75).
- Seletor nativo de horário (`@react-native-community/datetimepicker` não está na lista do `AGENTS.md`; D181).

**Corte mínimo de uso no iPhone no dia seguinte:** abrir os Ajustes no Expo Go, ler a explicação, ativar os
lembretes, ajustar o horário de "Acordar" e, na manhã seguinte, receber "Beber água: Depois de acordar, eu vou
beber água." com o app fechado.

**Camadas impactadas:** `engine` (módulo novo `src/engine/reminders/`: agenda de lembretes, horários das âncoras,
resgate projetado, corte em 64; constantes, tipos e um código de erro), `data` (chave `anchor_times` na tabela
`settings` e um mapper; sem migration), `health` (nada), `ui` (nada: os componentes atuais bastam), `app`
(`src/features/reminders/*` com a porta `NotificationScheduler`, o serviço de sincronização e os componentes dos
Ajustes; `app/settings.tsx`, `app/_layout.tsx`; gatilhos de reagendamento em quatro hooks existentes), `i18n`
(`settings.reminders.*`, `settings.anchorTimes.*`, `notifications.*`, `errors.INVALID_REMINDER_INPUT`), `config`
(`expo-notifications` no `package.json`, no `pnpm-lock.yaml` e no `app.json`).

**Roda no Expo Go?** Sim. `expo-notifications` está na lista de módulos permitidos do `AGENTS.md` § Módulos nativos
permitidos, como "(locais)". A documentação do SDK 58 (`docs.expo.dev/versions/latest/sdk/notifications/`, lida
nesta rodada, "Reference (v58.0.0)") diz que "Local notifications (in-app notifications) remain available in Expo
Go"; o que saiu do Expo Go foi o push remoto. A mesma página lista `getPermissionsAsync`, `requestPermissionsAsync`,
`scheduleNotificationAsync`, `getAllScheduledNotificationsAsync` e `cancelAllScheduledNotificationsAsync` só para
Android e iOS: no `pnpm web` nada disso existe, e o web usa uma implementação em memória da porta (D177).
Dependência nova: `npx expo install expo-notifications` (versão do SDK 58; a página recomenda `~58.1.8`). Ela não
exige build de desenvolvimento até a F9.

**Depende de:** F0 (`foundation`, `done`), F1 (`rules-engine`, subtarefas com `test = done`, sem commit), F2, F3, F4
e F5 (`test = done`, sem commit). Usa o que elas deixaram: `scheduledOn`, `isDoneOn`, `questOccurrences`,
`questWeekNumber`, `weekInForce`, `validateProgramState`, `isSleepGoal`, `addDays`, `parseClock`, `formatClock`,
`ANCHORS`, `RESCUE_AFTER_MISSES`; `loadProgramState`, `SkipRepository.listOn`, `SettingsRepository`;
`useConfirmOnboarding`, `useSaveReview`, `useQuestActions`, `useLanguagePreference`, `toLocalDate`, `toErrorCode`;
`Card`, `Button`, `IconButton`, `ChevronLeftIcon`, `ChevronRightIcon`, `SectionLabel`, `AppText`, `Screen`; as chaves
`quests.<id>.name`, `quests.<id>.minimal`, `quests.<id>.action`, `ifThen.sentence`, `ifThen.anchors.*` e
`onboarding.S11.options.*`.

**Muda regra do motor?** Não muda número nem regra existente. Acrescenta a agenda de lembretes (R180 a R189).
`RESCUE_AFTER_MISSES` (KB-7) é reaproveitada sem mudança. Os horários padrão das âncoras, o passo de ajuste, a
forma do resgate projetado e a prioridade no corte de 64 não têm origem e ficam provisórios (Q71 a Q73, Q77).

#### 1.1 Fontes lidas

- Spec `specs/reminders.md` inteira (situação, corte, fora do corte, impacto, riscos, sinais de pronto).
- `PRODUCT-SPEC.md` § Stack técnica (linha "Lembretes: `expo-notifications` (locais); push remoto exige conta
  paga"), § Questionário (S10 "horário padrão dos lembretes", S11 âncoras, D2 "horário dos lembretes" do gatilho),
  § Catálogo (`ancoraPadrao`, `versaoMinima` "usada nas semanas 1–3 e no aviso de resgate"), § Montagem do plano
  (passo 7, âncoras; "Manhã primeiro"), § Progressão (semanas 1 a 3, "Resgate", "Lembretes", fases), § Recursos
  extras (encadeamento), § Roadmap (linha F6).
- `KNOWLEDGE-BASE.md` § Teoria complementar (lembretes eletrônicos aumentam a repetição e atrapalham a
  automaticidade), § Do estudo à regra: KB-1 (âncora), KB-4 (versão mínima nas semanas 1 a 3), KB-7 (resgate),
  KB-10 (lembretes só nas 3 primeiras semanas).
- `AGENTS.md` inteiro; `docs/ARCHITECTURE.md` (item 9 do fluxo, tabela `settings` "Idioma, horários preferidos,
  flags"); `docs/feature-analysis-guide.md` (§6: "o reagendamento acontece em toda mudança de plano? Respeita o
  limite de 3 semanas por hábito e o limite de 64 agendadas do iOS?"); `.claude/cycle-policy.md`;
  `docs/PENDING.md`.
- Épico, subtarefa 3: R88 (semana da quest), §10.9 "F6 (lembretes): `questsForDay(...).questWeek` e
  `rescueQuests`"; `develop/handoff.md` ("F6: `DayQuest.questWeek` ... e `rescueQuests`"); subtarefa 2: coluna
  `quests_state.start_date` ("a F6 (lembretes nas 3 primeiras semanas) lê daqui").
- F3: D96 ("Sem card de resgate na F3 ... a nota do épico, 'a quest continua no resgate no dia em que você a
  conclui', passa para a F6"), §10.9 ("F6: card ou aviso de resgate com `rescueQuests`, escondendo a quest já
  concluída hoje; lembretes pelo `questWeek`"), Q58 (pulo conta como falta), Q60 (quest flexível só nos dias
  sugeridos).
- F4: §10.9 ("os lembretes precisam ser reagendados depois do `ReviewRepository.save` (o `useSaveReview` é o
  ponto). Quests novas começam na semana 1 delas e ganham os lembretes das 3 primeiras semanas"), §10 (receitas de
  recuo de datas, semeadura por SQL, relógio deslocado com `/tmp/hrpg-clock.js`).
- F5: STATE.md, D147 a D174, Q67 a Q70, §10.10 (P8).
- Código: `src/engine/progression/{rescue,day,weeks,ramp,index}.ts`, `src/engine/planner/anchors.ts`,
  `src/engine/calendar.ts`, `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/errors.ts`,
  `src/engine/questionnaire/options.ts` (`ANCHORS`), `src/engine/insight/rates.ts` (padrão de import entre módulos
  do motor), `src/engine/__tests__/fixtures/builders.ts`; `src/data/repositories/{Settings,Skip,Program}Repository.ts`,
  `src/data/migrations/0001_init.ts` (tabela `settings`), `src/data/__tests__/SettingsRepository.test.ts`;
  `src/health/{index,types,MockHealthProvider}.ts` (padrão da porta e do cenário por variável de ambiente);
  `app/_layout.tsx`, `app/settings.tsx`, `app/(tabs)/today.tsx`;
  `src/features/app/{useAppBootstrap,useCurrentDate,localDate,toErrorCode}.ts`,
  `src/features/settings/{LanguagePicker.tsx,useLanguagePreference.ts}`, `src/features/today/{useQuestActions,
  useTodayQuests,useQuestText,loadProgramState}.ts`, `src/features/onboarding/{useConfirmOnboarding,usePlanText}.ts`,
  `src/features/review/useSaveReview.ts`; `src/ui/components/{IconButton,Button,AppText}.tsx`,
  `src/ui/icons/ChevronIcons.tsx`, `src/ui/tokens.ts`; `src/i18n/pt-BR.ts` (`settings`, `ifThen`, `quests`,
  `onboarding.S11`, `errors`), `src/i18n/errors.ts`, `src/i18n/__tests__/engineKeys.test.ts`; `package.json`,
  `app.json`.
- Documentação do `expo-notifications` do SDK 58 (página da API, "What you need to know" sobre push e a página de
  migração do Expo Go para build de desenvolvimento), lida por um subagente nesta rodada. Pontos usados: notificação
  local funciona no Expo Go; plataformas da API são Android e iOS; gatilho `{ type:
  SchedulableTriggerInputTypes.DATE, date }`; `setNotificationHandler` com `shouldShowBanner`, `shouldShowList`,
  `shouldPlaySound`, `shouldSetBadge`; `getPermissionsAsync` devolve `status`, `granted`, `canAskAgain` e `ios.status`
  (com `PROVISIONAL`); a opção `enableRemoteNotifications` do plugin, quando `false`, "does not add the APNs
  entitlement, which is useful for apps that use only local notifications".

#### 1.2 Referências não lidas

- O limite de 64 notificações locais pendentes no iOS não aparece na página do Expo (o subagente procurou). O
  número vem da spec ("limite de 64 notificações do iOS") e do `feature-analysis-guide.md` §6; a documentação da
  Apple (`UNUserNotificationCenter`) não foi lida nesta rodada. O plano usa 64 como teto e não depende do que o
  iOS faz com as excedentes.
- Gravações do Life Reset (P1). Nenhum texto de notificação vem do app de referência.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D175 | Pasta plana `docs/features/reminders/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D176 | A porta `NotificationScheduler` e as duas implementações moram em `src/features/reminders/scheduler/`. Só `ExpoNotificationScheduler.ts` importa `expo-notifications`; o `AGENTS.md` ganha a regra (§10.7) | Camada nova `src/notifications/`, igual a `src/health/` | A spec põe o "serviço de agendamento com `expo-notifications`" na camada `app`. Uma camada nova exigiria um `project` novo no regex de commit (`.claude/rules/git-commits.md`) e mudança em `CLAUDE.md`; o isolamento que importa (um arquivo só fala com o módulo nativo) sai igual. |
| D177 | Duas implementações escolhidas pela extensão do arquivo: `scheduler/index.ts` (iOS, `ExpoNotificationScheduler`) e `scheduler/index.web.ts` (web, `MemoryNotificationScheduler`). A de memória simula a permissão por `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO` (`ask`, padrão; `granted`; `refuse`; `denied`) e guarda a lista agendada para o `/test` ler pelo console | Chamar o `expo-notifications` no web; no-op sem lista | A API do `expo-notifications` é só Android e iOS. Sem lista, o `/test` não teria como verificar o que seria agendado. O cenário por variável segue o `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` (`src/health/index.ts:8`). |
| D178 | O que agendar é calculado no motor, num módulo novo `src/engine/reminders/` (`schedule.ts`, `rescue.ts`, `anchorTimes.ts`, `index.ts`), que devolve dias locais e minutos do dia. A borda (`src/features/reminders`) converte para `Date` do aparelho e monta os textos | Calcular no serviço de agendamento | `cycle-policy` § 3 ("motor primeiro, com teste") e regra de ouro 1. O motor não sabe de fuso nem de `Date`. |
| D179 | Lembrete diário só nos dias em que a quest está agendada (`scheduledOn`), com a quest `active` e `questWeek` de 1 a 3. Quest flexível usa os dias sugeridos (Q60) | Todo dia do calendário, inclusive os dias sem a quest | "Lembrete diário por quest" lido junto com o plano: num dia sem a quest o lembrete pediria uma repetição que o plano não pede. É também a opção com menos notificações. |
| D180 | Horário do lembrete = horário da âncora da quest. Os horários são globais por âncora, com um padrão provisório por âncora (`ANCHOR_DEFAULT_TIMES`, Q71). Só os ajustes ficam gravados, na chave `anchor_times` da tabela `settings`, como JSON `{"wake_up":"07:15"}` | Uma chave por âncora; gravar o mapa inteiro | Uma leitura e uma escrita. Guardar só os ajustes deixa o padrão de uma âncora não mexida mudar se a Q71 for respondida com outros números. JSON é aceito quando o campo nunca é filtrado (guia §2.1). A tabela já prevê "horários preferidos" (`ARCHITECTURE.md`). |
| D181 | Os Ajustes mostram as 8 âncoras na ordem de `ANCHORS`, com o rótulo da S11 (`onboarding.S11.options.*`), o horário `HH:mm` e dois `IconButton` com as setas existentes: 15 min mais cedo e 15 min mais tarde, dando a volta na meia-noite (`ANCHOR_TIME_STEP_MINUTES`, Q71) | Só as âncoras em uso pelo plano; seletor nativo de horário | Mostrar as 8 dispensa ler o programa e funciona antes do onboarding. O seletor nativo é módulo fora da lista do `AGENTS.md`. |
| D182 | O pedido de permissão fica num card "Lembretes" nos Ajustes: a explicação vem primeiro e o botão "Ativar lembretes" abre o pedido do sistema. Negada: texto explicando e, no iOS, "Abrir os Ajustes do iPhone" (`Linking.openSettings`) | Convite na Hoje ou no fim do onboarding | Menor raio: não mexe na Hoje (já com o lembrete da revisão e o check-in) nem no fluxo da F2. Q74 registra o convite. |
| D183 | Resgate projetado: o motor trata toda ocorrência de hoje em diante ainda sem conclusão como falta, e agenda o aviso na primeira ocorrência em que a quest entra em resgate. Um aviso por sequência de faltas. **Provisória** (Q72) | Só calcular com os dados reais na hora em que o app abre; avisar em toda ocorrência enquanto durar a sequência | O app não roda em segundo plano. Sem a projeção, as duas faltas só disparariam o aviso depois que a pessoa abrisse o app, e o KB-7 trata justamente de quem está se afastando. Concluir no app reagenda e empurra o resgate para depois. "Disparam um aviso" (§ Progressão) é singular, e um aviso por sequência é o que manda menos notificações. |
| D184 | Hoje: quest já concluída ou pulada não recebe lembrete nem resgate, e horário que já passou não é agendado | Manter o lembrete do dia mesmo depois de feita | Spec, § Situação: "o app precisa lembrar na hora certa e parar de lembrar quando deve". Pular é a pessoa dizendo que hoje não; o lembrete depois disso só insiste. |
| D185 | Corte em 64: resgates primeiro, depois os diários, cada grupo do mais cedo para o mais tarde; empate pela ordem das quests no programa. **Provisória** (Q73) | Os 64 mais cedo, sem prioridade | O resgate continua depois da semana 3 e é o aviso que chega para quem parou de abrir o app; quest de 1× por semana tem o resgate duas semanas à frente e cairia fora do corte. Os diários que sobram para depois são reagendados na próxima abertura. |
| D186 | Uma notificação por quest e dia, sem juntar quests da mesma âncora | Uma notificação por âncora e dia com a lista das quests | A spec diz "lembrete diário por quest". Q75 registra o agrupamento. |
| D187 | Sincronização sempre completa: cancela todas as notificações do app e agenda a lista nova. Roda em fila (nunca duas ao mesmo tempo; um pedido durante a execução gera uma rodada a mais depois) e nunca lança erro para quem chamou. Gatilhos: boot pronto, volta do app ao primeiro plano, permissão concedida, onboarding confirmado, revisão gravada, concluir, desfazer, pular e despular, horário de âncora mudado, idioma mudado | Diff entre o agendado e o calculado; reagendar só na revisão | São no máximo 64 pedidos. Concluir e pular mudam o resgate projetado e o lembrete de hoje, não só a revisão; o idioma muda o texto já agendado. Erro de agendamento nunca bloqueia a gravação que o disparou (mesma regra da saúde no `AGENTS.md`). |
| D188 | O resgate é só a notificação; a Hoje não ganha card nem marca de resgate | Card de resgate na Hoje com `rescueQuests` | O corte pede o aviso. Um card na Hoje pediria decidir se a conclusão na versão mínima durante o resgate vale XP cheio ou metade, regra que não existe (§ Recursos extras só define metade no dia difícil). Q76 registra o card. |
| D189 | Textos: diário com título = nome da quest e corpo = frase se-então (`ifThen.sentence`), com o horário da semana nas quests de sono; resgate com título e corpo novos, citando a versão mínima (`quests.<id>.minimal`). Montados no idioma atual na hora de agendar | Corpo com a meta do dia | A frase se-então já é o texto do card (§ Questionário, "Plano se–então") e a forma recomendada pelo KB-2. O exemplo do resgate no `PRODUCT-SPEC.md` é a versão mínima ("só 1 flexão hoje"). |
| D190 | Código novo `INVALID_REMINDER_INPUT` para entrada inválida da agenda (horário de âncora ou minuto de agora fora do relógio) | Reaproveitar `INVALID_PROGRESS_INPUT` | A mensagem do código existente fala de "progresso", o que confundiria nos Ajustes. |
| D191 | Sem chave liga/desliga no app; com a permissão negada nada é agendado | Chave em `settings` | Não está no corte. O iOS já tem o controle por app. |
| D192 | `app.json` recebe o plugin como `["expo-notifications", { "enableRemoteNotifications": false }]` | Plugin sem opções, ou nenhum | No Expo Go o plugin não faz efeito. Na F9 (build de desenvolvimento), sem essa opção o plugin põe o direito de push (APNs) no app, que a lembrança local não usa. |
| D193 | Com o app aberto, a notificação aparece como banner e na central, sem som e sem badge (`setNotificationHandler`); com o app fechado, sai com o som padrão | Sem banner com o app aberto | Sem o handler, o iOS não mostra a notificação com o app em primeiro plano (página do SDK 58). Som com o app aberto seria redundante. |
| D194 | Horários em 24 h (`formatClock`) nos dois idiomas | 12 h em en | É como as quests de sono já mostram o horário (`usePlanText.ts:22`). |
| D195 | Os Ajustes mostram quantos lembretes estão agendados ("Lembretes ativos: 37 agendados.") | Mostrar o próximo horário | Dá retorno de que a ativação funcionou e deixa o `/test` conferir pela tela. A contagem sai do resultado da sincronização. |
| D196 | Tocar na notificação abre o app na rota de entrada, sem deep link | Abrir a Hoje no dia da quest | Fora do corte; a rota de entrada já leva à Hoje ou à revisão pendente. |

### 3. Dados (SQLite)

#### 3.1 Tabelas

Nenhuma tabela nova, nenhuma coluna nova. A tabela `settings` (`0001_init.ts:8`: `key TEXT PRIMARY KEY`,
`value TEXT NOT NULL`, `updated_at TEXT NOT NULL`) ganha uma chave:

| Chave | Valor | Ausente | Nome alternativo considerado |
|-------|-------|---------|------------------------------|
| `anchor_times` | JSON com os ajustes por âncora em `HH:mm`, ex.: `{"wake_up":"07:15","bedtime":"23:00"}` | todas as âncoras no padrão | `reminder_times` (descartado: o horário é do momento do dia; o lembrete só o lê) |

Valor inválido (JSON quebrado, âncora desconhecida, horário fora de `HH:mm`) é ignorado entrada por entrada no
mapper; a âncora volta ao padrão. A permissão de notificação não é gravada: vem do sistema a cada leitura.

#### 3.2 Migration

**N/A.** A chave nova cabe na tabela `settings`.

#### 3.3 Dados existentes e export

O programa em andamento continua igual: nada no plano, nas conclusões ou no XP muda. As notificações não são
dado do app; o iOS as guarda e a sincronização as recria. O export da F7 leva a tabela `settings` inteira, e a chave
`anchor_times` vai junto sem mudar o `schemaVersion` (a forma da tabela não muda).

#### 3.4 Origem de cada campo da notificação e dos Ajustes

| Campo | Origem |
|-------|--------|
| Quests e dias | `plan_weeks` + `quests_state` via `loadProgramState`; `scheduledOn` com `weekInForce` (semana sem revisão repete a anterior) |
| Semana da quest | `quests_state.start_date` via `questWeekNumber` (R88) |
| Âncora | `quests_state.anchor` |
| Horário da âncora | `settings.anchor_times` + `ANCHOR_DEFAULT_TIMES` |
| Feita hoje / pulada hoje | `completions` (já vem em `loadProgramState`) / `SkipRepository.listOn(programId, hoje)` |
| Faltas para o resgate | `completions` do programa (Dia 1 a Dia 66) |
| Horário das quests de sono | `WeekItem.goal` da semana em vigor no dia |
| Textos | `quests.<id>.name`, `quests.<id>.action`, `quests.<id>.minimal`, `ifThen.*`, `notifications.rescue.*` |
| Permissão | `NotificationScheduler.getPermission()` |
| Quantidade agendada | retorno de `NotificationScheduler.replaceAll` |

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts`: `ReminderKind`, `REMINDER_KINDS`, `AnchorTimes`, `AnchorTimeOverrides`,
`ReminderItem`. Código novo em `src/engine/errors.ts`: `INVALID_REMINDER_INPUT`, com o campo
`InvalidReminderInputField = "nowMinutes" | "anchorTime"`. Funções públicas novas: `reminderSchedule`,
`resolveAnchorTimes`, `shiftAnchorTime` (§10.1.3). Nenhum tipo existente muda de forma, então nada quebra; o
`Record<EngineErrorCode, true>` de `engineKeys.test.ts` precisa do código novo (o `tsc` acusa se faltar).

### 5. Saúde

**N/A.** A F6 não lê nem escreve no Apple Health. O `MockHealthProvider` não muda.

### 6. Telas

#### 6.1 Rotas

Nenhuma rota nova. `app/settings.tsx` (já existe, aberta pelo Perfil) ganha dois cards abaixo do idioma:
"Lembretes" e "Horários dos momentos". `app/_layout.tsx` chama `useReminderSync` depois do boot.

#### 6.2 Hooks e serviço

| Hook ou módulo | Caso de uso |
|----------------|-------------|
| `requestReminderSync()` (`syncReminders.ts`) | Lê o programa, as puladas de hoje e os horários, roda `reminderSchedule`, monta os pedidos e chama `replaceAll`. Em fila, nunca lança |
| `useReminderSync(ready)` | Sincroniza quando o boot fica pronto e quando o app volta ao primeiro plano (`AppState` `active`) |
| `useReminderSettings()` | Permissão, quantidade agendada, erro, horários das 8 âncoras; `enable()`, `openSystemSettings()`, `shift(anchor, direction)` |
| `useQuestActions`, `useSaveReview`, `useConfirmOnboarding`, `useLanguagePreference` (existentes) | Pedem uma sincronização depois de gravar com sucesso, sem esperar |

#### 6.3 Componentes e estados

| Componente | Onde | Estados |
|------------|------|---------|
| `ReminderPermissionCard` | `src/features/reminders/` | carregando (sem botão, texto da explicação visível); `undetermined` (explicação + "Ativar lembretes"); `granted` sem programa ("começam quando o seu plano estiver pronto"); `granted` com N agendados (`_zero`, `_one`, `_other`); `denied` (texto + "Abrir os Ajustes do iPhone" só no iOS); `unavailable`; erro de sincronização (`errors.<code>` em `tone="danger"`, `accessibilityRole="alert"`) |
| `AnchorTimeList` | `src/features/reminders/` | carregando (horários padrão desabilitados até a leitura terminar); conteúdo (8 linhas); gravando (as 2 setas da linha desabilitadas); erro de gravação (`errors.DB_WRITE_FAILED` abaixo da lista) |

Toque repetido: "Ativar lembretes" fica com `loading` enquanto o pedido do sistema está aberto, e um segundo toque
não faz nada (trava em `useRef`, como `useLanguagePreference.ts:23`). As setas de uma âncora ficam desabilitadas
enquanto a gravação dela roda; a sincronização que vem depois não trava a tela. Áreas de toque: `IconButton` tem
44 pt; `Button` também.

#### 6.4 Direção visual

Os dois cards seguem o card de idioma (`Card` + `SectionLabel` + `AppText tone="muted"`). No card de lembretes, a
explicação vem antes do botão, que é o `Button` primário. Cada linha de horário: rótulo da âncora à esquerda
(`flex: 1`), seta para a esquerda, horário em `bodyStrong` com largura fixa para não pular quando o número muda,
seta para a direita. No iPhone SE (375 × 667) as 8 linhas cabem com rolagem vertical do `Screen scroll`, sem
rolagem horizontal. Nenhum token novo.

### 7. Regras do motor

| # | Regra | Origem | Constante | Teste (`reminders.test.ts`) |
|---|-------|--------|-----------|-----------------------------|
| R180 | Lembrete diário só nas semanas 1 a 3 da quest, nos dias em que ela está agendada e ativa | KB-10; § Progressão, "Lembretes"; spec, corte e sinal de pronto; D179 | `DAILY_REMINDER_WEEKS = 3` | "quest na semana 4 não tem lembrete diário", "quest nas semanas 1 a 3 tem lembrete nos dias agendados", "quest de 3× por semana não tem lembrete nos outros dias", "quest que entrou na semana 4 do programa tem lembrete diário na semana 1 dela", "semana sem revisão repete os dias da anterior" |
| R181 | O lembrete sai no horário da âncora da quest | spec, corte ("no horário da âncora"); KB-1 | `anchorTimes` (entrada) | "lembrete sai no horário da âncora", "ajuste do horário da âncora move os lembretes dela" |
| R182 | Horário padrão de cada âncora quando não há ajuste. **Provisória** (Q71) | sem origem | `ANCHOR_DEFAULT_TIMES` | "sem ajuste, cada âncora usa o horário padrão" |
| R183 | Ajuste do horário em passos de 15 min, dando a volta na meia-noite. **Provisória** (Q71) | sem origem; mesmo passo de `RAMP_STEP_MINUTES`, por coerência | `ANCHOR_TIME_STEP_MINUTES = 15` | "o ajuste anda 15 min e dá a volta na meia-noite" |
| R184 | Hoje: quest concluída ou pulada não recebe lembrete nem resgate; horário igual ou anterior ao minuto atual não entra | spec, § Situação ("parar de lembrar quando deve"); D184 | - | "lembrete de hoje some quando a quest foi feita", "lembrete de hoje some quando a quest foi pulada", "horário que já passou hoje não é agendado" |
| R185 | Resgate: a quest ativa entra em resgate na ocorrência cujas 2 ocorrências anteriores (desde o início da quest) ficaram sem conclusão e cuja ocorrência anterior a essas foi feita ou não existe. Pulada conta como falta. O aviso sai nessa ocorrência, no horário da âncora | KB-7; § Progressão, "Resgate"; spec, sinal de pronto; Q58 | `RESCUE_AFTER_MISSES` (existente) | "duas faltas seguidas agendam o resgate para o próximo dia da quest", "a terceira falta seguida não agenda outro resgate", "uma conclusão depois das faltas zera a contagem", "pulo conta como falta para o resgate", "o resgate vale depois da semana 3" |
| R186 | Projeção: ocorrência de hoje em diante sem conclusão conta como falta, então sem conclusão nova o resgate cai 2 ocorrências depois da última feita. **Provisória** (Q72) | KB-7; D183 | - | "sem conclusões futuras, o resgate cai duas ocorrências depois da última feita", "concluir hoje empurra o resgate" |
| R187 | No dia do resgate, o aviso de resgate substitui o lembrete diário da quest | § Progressão, "Lembretes" ("depois, apenas o aviso de resgate"); D183 | - | "no dia do resgate o lembrete diário da quest não sai" |
| R188 | No máximo 64 notificações: resgates primeiro, depois diários, cada grupo do mais cedo para o mais tarde, empate pela ordem das quests no programa; a lista final sai em ordem de horário. **Provisória** a prioridade (Q73) | spec, corte ("limite de 64 notificações do iOS"); guia §6; D185 | `MAX_SCHEDULED_REMINDERS = 64`, `REMINDER_PRIORITY = ["rescue", "daily"]` | "no máximo 64, resgates primeiro", "empate pela ordem das quests no programa", "lista final em ordem de horário" |
| R189 | Nada fora do programa (depois do Dia 66) nem para quest pausada, removida, graduada ou encerrada | § Progressão, fases; `isInProgram`, `isQuestLiveOn` | `PROGRAM_DAYS` (via `program.endDate`) | "nada depois do Dia 66", "quest pausada, removida ou graduada não tem lembrete" |

Além das regras: "quests de sono levam o horário da semana" (`clock` = `WeekItem.goal` quando `isSleepGoal`), "mesma
entrada, mesma lista" e "entrada inválida lança INVALID_REMINDER_INPUT" (horário de âncora fora de 0 a 1439,
`nowMinutes` não inteiro, `today` inválido).

Pureza: `today` chega como `LocalDate` e `nowMinutes` como `ClockMinutes`, ambos calculados na borda a partir do mesmo
`new Date()`. Ordenação explícita por data, minuto e índice da quest em `quests`; nenhuma ordem implícita de objeto.

**Nota herdada da D96.** `rescueQuests` mantém a quest em resgate no dia em que ela é concluída. A agenda não usa
`rescueQuests` para hoje: a R184 tira o aviso de hoje quando a quest já foi feita, e a R185 recalcula a partir das
conclusões. `rescueQuests` continua sem mudança.

**Casos de referência:** a F6 não afeta `life-reset-run-1/2` (que ainda não existem, P1).

### 8. i18n

Árvores novas em pt-BR e en, mesma estrutura (§10.6): `settings.reminders.*`, `settings.anchorTimes.*`,
`notifications.rescue.*` e `errors.INVALID_REMINDER_INPUT`. O lembrete diário reaproveita `quests.<id>.name`,
`quests.<id>.action` e `ifThen.sentence`/`ifThen.anchors.*`; o resgate reaproveita `quests.<id>.minimal`; os
rótulos das âncoras nos Ajustes reaproveitam `onboarding.S11.options.*`. O `engineKeys.test.ts` ganha o código novo
no registro de códigos e uma checagem: todo `ANCHORS` tem `onboarding.S11.options.<anchor>` e `ifThen.anchors.<anchor>`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/reminders.test.ts` (novo) | R180 a R189 com `programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder` e `weekPlanBuilder`; cenários: Dia 1 com horário já passado, quest de 7× e de 3×, quest de sugestão começando na semana 4, semana sem revisão, quest pausada no meio, Dia 66 e Dia 67, quest de sono, plano com mais de 64 candidatas, determinismo, entrada inválida |
| Dados | `src/data/__tests__/anchorTimesMapper.test.ts` (novo); `SettingsRepository.test.ts` (um caso) | mapper: ida e volta, JSON quebrado vira `{}`, âncora desconhecida e horário inválido ignorados; repositório: grava e lê `anchor_times` |
| i18n | `parity.test.ts` (sem mudança), `engineKeys.test.ts` (código novo + checagem das âncoras), `plurals.test.ts` (sem mudança; conferir que o `_zero` novo segue o padrão) | chaves nos dois idiomas |
| Telas e porta | `/test` (§10) | permissão, horários, reagendamento, lista calculada, idiomas, telas pequenas |

Sem teste unitário para `src/features/reminders` (o `AGENTS.md` § Testes só prevê motor, dados e i18n). A fila de
sincronização e a porta de memória são verificadas pelo `/test` no navegador; a de `expo-notifications`, pelo
roteiro manual (P9).

#### 9.1 O que o `/test` vai percorrer

Ver §10 (receitas e critérios T1 a T19).

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390 × 844 e 375 × 667, em pt-BR e en.

**Servidor e cenário de permissão.** `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=<cenário> CI=1 pnpm web`:

| Cenário | Permissão inicial | Ao tocar "Ativar lembretes" |
|---------|-------------------|-----------------------------|
| `ask` (padrão, variável ausente ou desconhecida) | `undetermined` | `granted` |
| `granted` | `granted` | (sem botão) |
| `refuse` | `undetermined` | `denied` |
| `denied` | `denied` | (sem botão) |

A permissão simulada vive na memória da página: recarregar volta ao estado inicial do cenário. Para receitas que
recarregam a página, use `granted`.

**Ler o que foi agendado.** No console, pegar o módulo `src/features/reminders/scheduler/index.web.ts` em
`__r.getModules()` pelo `verboseName` (como a F3 fez com o `openDatabase`) e chamar
`await mod.getNotificationScheduler().listScheduled()`. Cada item tem `identifier` (`daily:<questId>:<YYYY-MM-DD>`
ou `rescue:<questId>:<YYYY-MM-DD>`), `fireAt` (ISO), `title` e `body`. O banco segue pelo console como na F3
(`openDatabase()`, `db.all`/`db.run`).

**Chegar a um programa.** Como na §10 da F4: responder o questionário com A2 Saúde + Carreira, S2 "Acordar mais
cedo", S3 "7 a 8 h", S9 30 min, S11 Acordar + Café da manhã, e confirmar. O plano tem `water` e `social_media` em 7×
por semana e uma quest de sono, o que passa de 64 candidatas nas 3 primeiras semanas.

**Recuar o programa N dias** (receita da F4):

```sql
UPDATE programs SET start_date = date(start_date, '-N days'), end_date = date(end_date, '-N days');
UPDATE quests_state SET start_date = date(start_date, '-N days');
UPDATE plan_weeks SET start_date = date(start_date, '-N days');
```

Com N = 21, hoje é o Dia 22 (semana 4 das quests do plano) e a revisão da semana 3 fica pendente; os Ajustes
continuam abertos por `/settings`. Com N = 66, hoje é o Dia 67.

**Relógio.** O init script da §10 da F3 (`/tmp/hrpg-clock.js`, chave `hrpgClockOffsetMs`) leva o relógio para 06:00
quando o teste precisa de um horário de âncora ainda por vir hoje.

**Reagendamento depois de uma ação.** Cada critério que depende de uma gravação lê `listScheduled()` antes e
depois da ação, sem recarregar.

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Explicação antes (`ask`, com programa) | Ajustes: card "Lembretes" com a explicação (cita "3 primeiras semanas" e "2 vezes seguidas") acima de "Ativar lembretes"; `listScheduled()` vazio |
| T2 | Ativar (`ask`) | Tocar "Ativar lembretes": o botão some, o card diz "Lembretes ativos: N agendados." e `listScheduled()` tem N itens, N ≤ 64 |
| T3 | Recusar (`refuse`) | Tocar "Ativar lembretes": texto "As notificações do app estão desligadas nos Ajustes do iPhone."; sem "Abrir os Ajustes do iPhone" no web; `listScheduled()` vazio |
| T4 | Já negada (`denied`) | O card abre direto com o texto de negada, sem botão; nada agendado |
| T5 | Conteúdo do Dia 1 (`granted`, relógio às 06:00) | Só quests do plano, só nos dias agendados de cada uma, no horário padrão da âncora (Acordar 07:00, Café da manhã 07:30); hoje entra porque 07:00 ainda não passou; títulos = nomes das quests; corpos = frase se-então ("Depois de acordar, eu vou beber água."); a quest de sono traz o horário da semana no corpo |
| T6 | Horário já passou | Sem o relógio deslocado, numa hora depois das âncoras usadas: nenhum item com a data de hoje |
| T7 | Limite de 64 (Dia 1) | Exatamente 64 itens; todo `rescue:*` calculado está presente; nenhum diário cai numa data posterior a um diário excluído (os diários mantidos são os mais cedo); a lista está em ordem de `fireAt` |
| T8 | Semana 4 (recuo de 21) | Nenhum `daily:*` das quests do plano (sinal de pronto da spec); só `rescue:*`, no máximo um por quest ativa |
| T9 | Resgate (recuo de 1, sem conclusão no Dia 1) | Para `water` (7×), o resgate está no Dia 3 ("Duas faltas seguidas agendam o resgate para o próximo dia da quest"), com o título "Beber água: só o mínimo hoje" e a versão mínima no corpo; não há `daily:water` no Dia 3; concluir o Dia 1 pela "Ontem" move o `rescue:water` para o Dia 4 sem recarregar |
| T10 | Concluir e pular hoje (relógio às 06:00) | Concluir `water` hoje tira `daily:water:<hoje>`; pular `social_media` hoje tira `daily:social_media:<hoje>`; desfazer e despular devolvem os dois |
| T11 | Ajustar horário | Seta "mais tarde" em Acordar: 07:15 na tela, itens da âncora `wake_up` às 07:15, `settings.anchor_times` = `{"wake_up":"07:15"}`; recarregar mantém 07:15. Deitar levado a 23:45 e mais uma seta: 00:00 |
| T12 | Revisão muda o plano | Recuo de 7 (Dia 8), revisão com "Pausar" numa quest: depois de confirmar, nenhum item dessa quest, e os itens das outras seguem os dias da semana 2 gravada em `plan_weeks` |
| T13 | Idioma | Ajustes → English: os títulos e corpos de `listScheduled()` passam para inglês sem recarregar; a tela inteira em en |
| T14 | Sem programa (`granted`, contexto novo) | `/settings` direto: "Os lembretes começam quando o seu plano estiver pronto."; nada agendado; a lista de horários funciona e grava |
| T15 | Depois do Dia 66 (recuo de 66) | "Lembretes ativos. Nenhum agendado agora."; `listScheduled()` vazio |
| T16 | Toque repetido | Dois cliques seguidos pelo DOM em "Ativar lembretes": um pedido só (o cenário `refuse` termina em negada, sem erro); dois cliques seguidos numa seta: a tela e `settings.anchor_times` mostram o mesmo horário, sem erro |
| T17 | Erro de gravação e de leitura | `ALTER TABLE settings RENAME TO settings_off;` e tocar numa seta: "Não foi possível salvar. Tente de novo." e o horário volta ao anterior; restaurar. `ALTER TABLE completions RENAME TO completions_off;` e recarregar os Ajustes: o card de lembretes mostra o erro traduzido, e a tela de Ajustes continua usável; restaurar |
| T18 | Telas pequenas | 375 × 667: os três cards com rolagem vertical, sem rolagem horizontal (`scrollWidth` 375), setas com 44 pt ou mais, nenhum texto cortado |
| T19 | Idiomas | Tudo em pt-BR e en sem chave crua nem texto do outro idioma, inclusive `accessibilityLabel` das setas ("Acordar: 15 minutos mais cedo") e o plural do agendado (0, 1 e N) |

**Só no iPhone (🔒, roteiro manual P9):** o pedido de permissão do sistema; a notificação chegando com o app fechado
e com o app aberto (banner sem som); o som padrão com o app fechado; tocar na notificação abre o app; desligar nos
Ajustes do iPhone e voltar ao app (o card passa para negada); "Abrir os Ajustes do iPhone"; reagendar ao voltar do
segundo plano; o horário certo depois da virada de horário de verão, se houver no período.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  constants.ts                (alterado) DAILY_REMINDER_WEEKS, MAX_SCHEDULED_REMINDERS, REMINDER_PRIORITY,
                              ANCHOR_DEFAULT_TIMES, ANCHOR_TIME_STEP_MINUTES
  types.ts                    (alterado) REMINDER_KINDS, ReminderKind, AnchorTimes, AnchorTimeOverrides, ReminderItem
  errors.ts                   (alterado) INVALID_REMINDER_INPUT, InvalidReminderInputField
  reminders/
    anchorTimes.ts            (novo) resolveAnchorTimes, shiftAnchorTime, validateAnchorTimes
    rescue.ts                 (novo) rescueStartsOn (interno ao módulo)
    schedule.ts               (novo) reminderSchedule
    index.ts                  (novo)
  __tests__/reminders.test.ts (novo)
```

#### 10.1.2 Constantes

```ts
// KB-10: daily reminders only in the quest's first weeks.
export const DAILY_REMINDER_WEEKS = 3;
// iOS keeps at most 64 pending local notifications per app.
export const MAX_SCHEDULED_REMINDERS = 64;
export const REMINDER_PRIORITY: readonly ReminderKind[] = ["rescue", "daily"]; // provisória (Q73)
export const ANCHOR_TIME_STEP_MINUTES = 15; // provisória (Q71)
export const ANCHOR_DEFAULT_TIMES: Readonly<Record<Anchor, ClockMinutes>> = { // provisórias (Q71)
  wake_up: 420,            // 07:00
  breakfast: 450,          // 07:30
  arrive_work: 540,        // 09:00
  lunch: 750,              // 12:30
  arrive_home: 1110,       // 18:30
  dinner: 1200,            // 20:00
  brush_teeth_night: 1320, // 22:00
  bedtime: 1350,           // 22:30
};
```

Os comentários de horário no bloco acima são só para este plano; no código, os números ficam sem comentário (regra de
comentários). `RESCUE_AFTER_MISSES = 2` já existe (`constants.ts:217`).

#### 10.1.3 Tipos e assinaturas

```ts
// types.ts
export const REMINDER_KINDS = ["daily", "rescue"] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

export type AnchorTimes = Readonly<Record<Anchor, ClockMinutes>>;
/** Times the person changed; the other anchors use the default. */
export type AnchorTimeOverrides = Readonly<Partial<Record<Anchor, ClockMinutes>>>;

export interface ReminderItem {
  kind: ReminderKind;
  questId: QuestId;
  anchor: Anchor;
  date: LocalDate;
  /** Minutes since 00:00 on `date`. */
  minutes: ClockMinutes;
  /** Time the sleep quests ask for that week; null for the others. */
  clock: ClockMinutes | null;
}

// errors.ts
export type EngineErrorCode =
  | "INVALID_ANSWERS" | "INVALID_PLAN_INPUT" | "INVALID_PROGRESS_INPUT" | "INVALID_REMINDER_INPUT";
export type InvalidReminderInputField = "nowMinutes" | "anchorTime";
// EngineErrorDetails.field passa a aceitar InvalidReminderInputField.

// reminders/anchorTimes.ts
export function resolveAnchorTimes(overrides: AnchorTimeOverrides): AnchorTimes;
/** Moves a time one step earlier (-1) or later (1), wrapping around midnight. */
export function shiftAnchorTime(minutes: ClockMinutes, direction: -1 | 1): ClockMinutes;
export function validateAnchorTimes(times: AnchorTimes): void; // INVALID_REMINDER_INPUT, field "anchorTime"

// reminders/schedule.ts
export interface ReminderScheduleInput extends ProgramState {
  completions: readonly CompletionRecord[];
  /** Skips of today; older skips are misses anyway. */
  skips: readonly SkipRecord[];
  today: LocalDate;
  nowMinutes: ClockMinutes;
  anchorTimes: AnchorTimes;
}
export function reminderSchedule(input: ReminderScheduleInput): ReminderItem[];
```

`resolveAnchorTimes` lança `INVALID_REMINDER_INPUT` se um ajuste não for inteiro de 0 a 1439 (o mapper já filtra; o
erro só aparece por bug). `shiftAnchorTime` usa `((minutes + direction * ANCHOR_TIME_STEP_MINUTES) % MINUTES_PER_DAY
+ MINUTES_PER_DAY) % MINUTES_PER_DAY`.

Pseudo-código de `reminderSchedule`:

```ts
export function reminderSchedule(input: ReminderScheduleInput): ReminderItem[] {
  validateProgramState(input);
  validateLocalDate(input.today);
  validateClockMinutes(input.nowMinutes, "nowMinutes");
  validateAnchorTimes(input.anchorTimes);
  const order = new Map(input.quests.map((quest, index) => [quest.questId, index]));
  const skippedToday = new Set(input.skips.filter((skip) => skip.date === input.today).map((skip) => skip.questId));

  const candidates: ReminderItem[] = [];
  const first = input.today > input.program.startDate ? input.today : input.program.startDate;
  for (let date = first; date <= input.program.endDate; date = addDays(date, 1)) {
    for (const { quest, item, weekNumber } of scheduledOn(input, date)) {
      if (quest.status !== "active") continue;
      const minutes = input.anchorTimes[quest.anchor];
      if (date === input.today) {
        if (minutes <= input.nowMinutes) continue;
        if (isDoneOn(input.completions, quest.questId, date) || skippedToday.has(quest.questId)) continue;
      }
      const rescue = rescueStartsOn(input, quest, date);
      const daily = questWeekNumber(input.program, quest, weekNumber) <= DAILY_REMINDER_WEEKS;
      if (!rescue && !daily) continue;
      candidates.push({
        kind: rescue ? "rescue" : "daily",
        questId: quest.questId,
        anchor: quest.anchor,
        date,
        minutes,
        clock: isSleepGoal(quest.goal) ? item.goal : null,
      });
    }
  }
  return keepWithinLimit(candidates, order);
}
```

`rescueStartsOn` (em `rescue.ts`), com as ocorrências de `questOccurrences` até a véspera, filtradas a partir de
`quest.startDate` (mesmo filtro de `rescueQuests`, `rescue.ts:40`):

```ts
const before = questOccurrences(program, weeks, quest.questId, addDays(date, -1))
  .filter((occurrence) => occurrence >= quest.startDate);
const misses = before.slice(-RESCUE_AFTER_MISSES);
if (misses.length < RESCUE_AFTER_MISSES) return false;
if (misses.some((occurrence) => isDoneOn(completions, quest.questId, occurrence))) return false;
const earlier = before[before.length - RESCUE_AFTER_MISSES - 1];
return earlier === undefined || isDoneOn(completions, quest.questId, earlier);
```

Como não existe conclusão em data futura, a projeção da R186 sai sem código a mais: as ocorrências de hoje (sem
conclusão) em diante contam como faltas. O custo é pequeno (66 dias × até 9 quests × até 10 semanas).

`keepWithinLimit`: separa por `REMINDER_PRIORITY`, ordena cada grupo por `(date, minutes, order)`, concatena, corta
em `MAX_SCHEDULED_REMINDERS` e devolve ordenado por `(date, minutes, prioridade, order)`.

Imports seguem o padrão de `insight/rates.ts`: `../calendar`, `../progression/day`, `../progression/rescue`
(`questOccurrences`), `../progression/weeks`, `../progression/ramp` (`isSleepGoal`), `../progression/validate`.

### 10.2 Data

#### 10.2.1 Migration

**N/A.**

#### 10.2.2 Repositórios e mappers

```ts
// SettingsRepository.ts
export const SETTINGS_KEYS = { language: "language", anchorTimes: "anchor_times" } as const;
// get e set sem mudança.

// mappers/anchorTimesMapper.ts (novo)
export function parseAnchorTimeOverrides(value: string | null): AnchorTimeOverrides;
// JSON.parse em try/catch; para cada ANCHORS presente com string "HH:mm" válida (parseClock), guarda os minutos.
export function serializeAnchorTimeOverrides(overrides: AnchorTimeOverrides): string;
// { anchor: formatClock(minutes) } na ordem de ANCHORS.
```

O hook dos Ajustes guarda o ajuste só quando o horário difere do padrão; voltar ao padrão tira a âncora do JSON.

### 10.3 Health

**N/A.**

### 10.4 UI

**N/A.** Os cards usam `Card`, `SectionLabel`, `AppText`, `Button`, `IconButton`, `ChevronLeftIcon` e
`ChevronRightIcon` sem mudança. Nenhum token novo.

### 10.5 App

#### 10.5.1 Árvore

```
app/
  _layout.tsx                        (alterado) useReminderSync(bootstrap.status === "ready")
  settings.tsx                       (alterado) ReminderPermissionCard + AnchorTimeList
src/features/
  app/localDate.ts                   (alterado) toDeviceDate(date, minutes), minutesOfDay(now)
  reminders/
    scheduler/types.ts               (novo) porta NotificationScheduler e tipos
    scheduler/ExpoNotificationScheduler.ts  (novo) única a importar expo-notifications
    scheduler/MemoryNotificationScheduler.ts (novo) web; cenários de permissão
    scheduler/index.ts               (novo) getNotificationScheduler() → Expo
    scheduler/index.web.ts           (novo) getNotificationScheduler() → Memory, cenário por variável
    reminderRequests.ts              (novo) ReminderItem[] → ReminderRequest[] (identificador, Date, textos)
    syncReminders.ts                 (novo) requestReminderSync, fila, ReminderSyncResult
    useReminderSync.ts               (novo) boot pronto + AppState active
    useReminderSettings.ts           (novo) estado e ações dos dois cards
    ReminderPermissionCard.tsx       (novo)
    AnchorTimeList.tsx               (novo)
  today/useQuestActions.ts           (alterado) requestReminderSync() depois de gravar
  review/useSaveReview.ts            (alterado) idem, depois do save
  onboarding/useConfirmOnboarding.ts (alterado) idem, depois do complete
  settings/useLanguagePreference.ts  (alterado) idem, depois do changeLanguage
```

#### 10.5.2 Porta

```ts
// scheduler/types.ts
export const REMINDER_PERMISSIONS = ["granted", "denied", "undetermined", "unavailable"] as const;
export type ReminderPermission = (typeof REMINDER_PERMISSIONS)[number];

export interface ReminderRequest {
  identifier: string;
  fireAt: Date;
  title: string;
  body: string;
}

export interface ScheduledReminder {
  identifier: string;
  /** ISO instant. */
  fireAt: string;
  title: string;
  body: string;
}

export interface NotificationScheduler {
  getPermission(): Promise<ReminderPermission>;
  /** Shows the system prompt while the permission is undetermined; otherwise resolves the current state. */
  requestPermission(): Promise<ReminderPermission>;
  /** Cancels every reminder of the app and schedules these, skipping the ones not in the future. Resolves how many were scheduled. */
  replaceAll(requests: readonly ReminderRequest[]): Promise<number>;
  listScheduled(): Promise<ScheduledReminder[]>;
}
```

`ExpoNotificationScheduler`:

- No construtor: `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true,
  shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) })` (D193).
- `getPermission`: `getPermissionsAsync()`; `granted` ou `ios.status === IosAuthorizationStatus.PROVISIONAL` →
  `granted`; `status === "denied"` → `denied`; `undetermined` → `undetermined`; exceção → `unavailable`.
- `requestPermission`: `requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } })`,
  mesmo mapeamento.
- `replaceAll`: `cancelAllScheduledNotificationsAsync()`; para cada pedido com `fireAt > new Date()`,
  `scheduleNotificationAsync({ identifier, content: { title, body, sound: "default" }, trigger: { type:
  SchedulableTriggerInputTypes.DATE, date: fireAt } })`. Conferir no `node_modules/expo-notifications` instalado o
  nome exato de `identifier` no `NotificationRequestInput` e o tipo de `sound` (a página lida não mostrou os dois
  por extenso).
- `listScheduled`: `getAllScheduledNotificationsAsync()`, mapeando `identifier`, `content.title`, `content.body` e a
  data do gatilho.

`MemoryNotificationScheduler(scenario)`: guarda `permission` e a lista em campos; `replaceAll` aplica o mesmo filtro de
futuro, ordena por `fireAt` e guarda; `listScheduled` devolve cópias com `fireAt.toISOString()`. Cenários
`MOCK_NOTIFICATION_SCENARIOS = ["ask", "granted", "refuse", "denied"]` e `parseMockNotificationScenario(value)` com
`ask` para valor ausente ou desconhecido, como `parseMockHealthScenario`. `index.web.ts` lê
`process.env.EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO` por acesso literal (o Metro só substitui assim; ver o comentário
de `src/health/index.ts:7`) e guarda uma instância única.

#### 10.5.3 Sincronização

```ts
// syncReminders.ts
export type ReminderSyncResult =
  | { status: "scheduled"; count: number }
  | { status: "no_program" }
  | { status: "not_allowed"; permission: Exclude<ReminderPermission, "granted"> }
  | { status: "error"; errorCode: ErrorCode };

/** Runs one sync after any running one; calls made meanwhile share the next run. Never rejects. */
export function requestReminderSync(): Promise<ReminderSyncResult>;
```

Uma rodada:

1. `scheduler.getPermission()`; diferente de `granted` → `not_allowed`, sem tocar no agendado.
2. `openDatabase()`, `loadProgramState(db)`; sem programa → `replaceAll([])` e `no_program`.
3. `now = new Date()`, `today = toLocalDate(now)`, `nowMinutes = minutesOfDay(now)`; em paralelo
   `SkipRepository.listOn(program.id, today)` e `SettingsRepository.get(SETTINGS_KEYS.anchorTimes)`.
4. `reminderSchedule({ program, weeks, quests, completions, skips, today, nowMinutes, anchorTimes:
   resolveAnchorTimes(parseAnchorTimeOverrides(raw)) })`.
5. `buildReminderRequests(items, i18n.t)` e `replaceAll`; devolve `scheduled` com o número.
6. Qualquer exceção → `error` com `toErrorCode(error)`.

Fila: uma variável de módulo com a rodada em curso e outra com a próxima prometida. Chamada sem nada rodando
inicia uma rodada; chamada durante uma rodada recebe a "próxima", que começa quando a atual termina e é dividida
por todos que chamaram nesse meio tempo.

```ts
// reminderRequests.ts
export function buildReminderRequests(items: readonly ReminderItem[], translate: TFunction): ReminderRequest[];
// daily  → identifier `daily:${questId}:${date}`, title = quests.<id>.name,
//          body = ifThen.sentence com ifThen.anchors.<anchor> e a ação (com {{time}} = formatClock(clock) nas de sono,
//          mesma regra de usePlanText.action)
// rescue → identifier `rescue:${questId}:${date}`,
//          title = notifications.rescue.title { quest }, body = notifications.rescue.body { misses, minimal }
// fireAt = toDeviceDate(date, minutes)
```

A regra da ação das quests de sono hoje mora em `usePlanText` (hook). Para não duplicar, extrair a função
`questAction(translate, questId, clock)` para `src/features/onboarding/questAction.ts` e fazer `usePlanText` e
`buildReminderRequests` usarem a mesma. Mudança mínima: `usePlanText.action` passa a chamar a função extraída.

```ts
// localDate.ts
/** The device instant of a local day and minute; DST gaps follow the platform's Date. */
export function toDeviceDate(date: LocalDate, minutes: ClockMinutes): Date;
export function minutesOfDay(now: Date): ClockMinutes;
```

#### 10.5.4 Hooks

```ts
// useReminderSync.ts
export function useReminderSync(ready: boolean): void;
// useEffect: se ready, requestReminderSync(); AppState "active" → requestReminderSync(). Remove o listener no cleanup.

// useReminderSettings.ts
export interface ReminderSettings {
  permission: ReminderPermission | null;   // null enquanto carrega
  sync: ReminderSyncResult | null;
  isRequesting: boolean;
  canOpenSystemSettings: boolean;          // Platform.OS === "ios"
  anchors: readonly { anchor: Anchor; minutes: ClockMinutes }[]; // ordem de ANCHORS
  savingAnchor: Anchor | null;
  anchorErrorCode: ErrorCode | null;
  enable(): Promise<void>;
  openSystemSettings(): void;              // Linking.openSettings()
  shift(anchor: Anchor, direction: -1 | 1): Promise<void>;
}
```

- Carga: `getPermission()`, `SettingsRepository.get(anchor_times)` e `requestReminderSync()` em paralelo; de novo
  quando a tela ganha foco e quando o app volta ao primeiro plano (a pessoa pode ter mudado a permissão nos Ajustes
  do iPhone).
- `enable`: trava por `useRef`; `requestPermission()`; se `granted`, `requestReminderSync()` e guarda o resultado.
- `shift`: trava por âncora; calcula `shiftAnchorTime`, grava o JSON (só ajustes diferentes do padrão), atualiza o
  estado, depois `requestReminderSync()` sem bloquear as setas; erro de gravação → `anchorErrorCode`, horário
  anterior mantido.

#### 10.5.5 Telas (pseudo-código)

```tsx
// app/settings.tsx
const reminders = useReminderSettings();
<Screen scroll>
  <Card>…idioma (sem mudança)…</Card>
  <ReminderPermissionCard
    permission={reminders.permission}
    sync={reminders.sync}
    isRequesting={reminders.isRequesting}
    canOpenSystemSettings={reminders.canOpenSystemSettings}
    onEnable={reminders.enable}
    onOpenSystemSettings={reminders.openSystemSettings}
  />
  <AnchorTimeList
    anchors={reminders.anchors}
    savingAnchor={reminders.savingAnchor}
    errorCode={reminders.anchorErrorCode}
    onShift={reminders.shift}
  />
</Screen>

// app/_layout.tsx
const bootstrap = useAppBootstrap();
useReminderSync(bootstrap.status === "ready");   // antes dos returns condicionais (regra dos hooks)
```

```tsx
// ReminderPermissionCard (trecho)
<Card>
  <SectionLabel>{t("settings.reminders.label")}</SectionLabel>
  <AppText tone="muted">
    {t("settings.reminders.explanation", { weeks: DAILY_REMINDER_WEEKS, misses: RESCUE_AFTER_MISSES })}
  </AppText>
  {statusText ? <AppText variant="bodyStrong">{statusText}</AppText> : null}
  {permission === "undetermined" ? (
    <Button label={t("settings.reminders.enable")} loading={isRequesting} onPress={onEnable} />
  ) : null}
  {permission === "denied" && canOpenSystemSettings ? (
    <Button variant="secondary" label={t("settings.reminders.openSystemSettings")} onPress={onOpenSystemSettings} />
  ) : null}
  {sync?.status === "error" ? (
    <AppText tone="danger" accessibilityRole="alert">{t(`errors.${sync.errorCode}`)}</AppText>
  ) : null}
</Card>
```

`statusText`: `undetermined` → `status.undetermined`; `denied` → `status.denied`; `unavailable` →
`status.unavailable`; `granted` com `no_program` → `status.noProgram`; `granted` com `scheduled` →
`status.scheduled` com `count`.

```tsx
// AnchorTimeList, uma linha
const label = t(`onboarding.S11.options.${anchor}`);
const time = formatClock(minutes);
<View style={styles.row} accessible={false}>
  <AppText style={styles.label} accessibilityLabel={t("settings.anchorTimes.valueA11y", { anchor: label, time })}>
    {label}
  </AppText>
  <IconButton
    accessibilityLabel={t("settings.anchorTimes.earlierA11y", { anchor: label, minutes: ANCHOR_TIME_STEP_MINUTES })}
    disabled={savingAnchor === anchor}
    onPress={() => onShift(anchor, -1)}
  >
    <ChevronLeftIcon color={colors.text} />
  </IconButton>
  <AppText variant="bodyStrong" style={styles.time}>{time}</AppText>
  <IconButton …laterA11y… onPress={() => onShift(anchor, 1)}>
    <ChevronRightIcon color={colors.text} />
  </IconButton>
</View>
```

#### 10.5.6 Gatilhos nos hooks existentes (pseudo-diff)

```diff
 // useQuestActions.ts, run()
       await work({ ...loaded, db, now, today: toLocalDate(now) });
       onSaved();
+      void requestReminderSync();

 // useSaveReview.ts, confirm()
     if (done) {
       setSaved(true);
       session.finish();
+      void requestReminderSync();
     }

 // useConfirmOnboarding.ts, confirm()
       saved = true;
+      void requestReminderSync();

 // useLanguagePreference.ts, selectLanguage()
       await i18n.changeLanguage(next);
       setLanguage(next);
+      void requestReminderSync();
```

### 10.6 i18n

pt-BR (en com a mesma árvore, valores abaixo):

```ts
settings: {
  // title e language sem mudança
  reminders: {
    label: "Lembretes",
    explanation:
      "Nas {{weeks}} primeiras semanas de cada quest, um lembrete chega nos dias dela, no horário do momento escolhido. Depois disso, quem puxa o hábito é o próprio momento, e o app só avisa quando a quest fica {{misses}} vezes seguidas sem ser feita.",
    enable: "Ativar lembretes",
    openSystemSettings: "Abrir os Ajustes do iPhone",
    status: {
      undetermined: "Os lembretes ainda não foram ativados.",
      denied: "As notificações do app estão desligadas nos Ajustes do iPhone.",
      unavailable: "Este aparelho não aceita lembretes.",
      noProgram: "Os lembretes começam quando o seu plano estiver pronto.",
      scheduled_zero: "Lembretes ativos. Nenhum agendado agora.",
      scheduled_one: "Lembretes ativos: 1 agendado.",
      scheduled_other: "Lembretes ativos: {{count}} agendados.",
    },
  },
  anchorTimes: {
    label: "Horários dos momentos",
    hint: "Os lembretes de cada quest chegam no horário do momento dela.",
    valueA11y: "{{anchor}} às {{time}}",
    earlierA11y: "{{anchor}}: {{minutes}} minutos mais cedo",
    laterA11y: "{{anchor}}: {{minutes}} minutos mais tarde",
  },
},
notifications: {
  rescue: {
    title: "{{quest}}: só o mínimo hoje",
    body: "Ficou {{misses}} vezes seguidas sem fazer. Hoje basta isto: {{minimal}}.",
  },
},
errors: {
  // existentes sem mudança
  INVALID_REMINDER_INPUT: "Não deu para calcular os lembretes. Tente de novo.",
},
```

en:

```ts
reminders: {
  label: "Reminders",
  explanation:
    "For the first {{weeks}} weeks of each quest, a reminder arrives on its days, at the time of the moment you picked. After that, the moment itself should trigger the habit, and the app only nudges you when the quest goes undone {{misses}} times in a row.",
  enable: "Turn on reminders",
  openSystemSettings: "Open iPhone Settings",
  status: {
    undetermined: "Reminders are not on yet.",
    denied: "Notifications for this app are off in iPhone Settings.",
    unavailable: "This device doesn't accept reminders.",
    noProgram: "Reminders start once your plan is ready.",
    scheduled_zero: "Reminders on. None scheduled right now.",
    scheduled_one: "Reminders on: 1 scheduled.",
    scheduled_other: "Reminders on: {{count}} scheduled.",
  },
},
anchorTimes: {
  label: "Times of your moments",
  hint: "Each quest's reminders arrive at the time of its moment.",
  valueA11y: "{{anchor}} at {{time}}",
  earlierA11y: "{{anchor}}: {{minutes}} minutes earlier",
  laterA11y: "{{anchor}}: {{minutes}} minutes later",
},
// notifications.rescue
title: "{{quest}}: just the minimum today",
body: "Missed {{misses}} times in a row. Today this is enough: {{minimal}}.",
// errors
INVALID_REMINDER_INPUT: "Couldn't work out the reminders. Try again.",
```

Rodar `/i18n-sync` no `/develop`. Nenhum texto vem do app de referência.

### 10.7 Docs de convenção (mesma entrega)

- `AGENTS.md`: na árvore do motor, `reminders/  # agenda de lembretes: dias, horários das âncoras, resgate, limite de
  64`; seção nova "Lembretes (`src/features/reminders`)": `NotificationScheduler` é a porta; só
  `ExpoNotificationScheduler.ts` importa `expo-notifications`; web usa `MemoryNotificationScheduler`
  (`EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO`); o que agendar vem de `reminderSchedule` no motor; toda gravação que
  muda o plano, as conclusões, os horários ou o idioma chama `requestReminderSync()`; erro de agendamento nunca
  bloqueia a gravação.
- `docs/ARCHITECTURE.md`: item 9 do fluxo descreve a regra (3 primeiras semanas, resgate projetado, 64, gatilhos);
  linha `settings` da tabela passa a "Idioma e horários das âncoras (`anchor_times`)".

### 10.8 Ordem de implementação e commits

Ordem: engine → data → config → app → i18n → docs. Sem `health` e sem `ui`.

1. `feat(engine): add anchor times for reminders` (`reminders/anchorTimes.ts`, constantes de horário, tipos
   `AnchorTimes`/`AnchorTimeOverrides`, `INVALID_REMINDER_INPUT`, testes de R182 e R183)
2. `feat(engine): schedule daily reminders and rescue alerts` (`reminders/{schedule,rescue,index}.ts`, constantes
   `DAILY_REMINDER_WEEKS`, `MAX_SCHEDULED_REMINDERS`, `REMINDER_PRIORITY`, tipos `ReminderItem`/`ReminderKind`, testes
   de R180, R181 e R184 a R189)
3. `feat(data): store anchor times in settings` (`SettingsRepository.ts`, `mappers/anchorTimesMapper.ts`, testes)
4. `chore(config): add expo-notifications for local reminders` (`package.json`, `pnpm-lock.yaml`, `app.json`)
5. `feat(app): add notification scheduler port with expo and in-memory implementations`
   (`src/features/reminders/scheduler/*`)
6. `feat(app): sync reminders on boot, foreground and plan changes` (`reminderRequests.ts`, `syncReminders.ts`,
   `useReminderSync.ts`, `localDate.ts`, `onboarding/questAction.ts`, `usePlanText.ts`, `app/_layout.tsx` e os quatro
   hooks da §10.5.6)
7. `feat(app): add reminder permission and anchor times to settings` (`useReminderSettings.ts`,
   `ReminderPermissionCard.tsx`, `AnchorTimeList.tsx`, `app/settings.tsx`)
8. `feat(i18n): add reminder settings and notification texts` (`pt-BR.ts`, `en.ts`, `engineKeys.test.ts`)
9. `docs(claude): document the reminders engine module and scheduler port` (`AGENTS.md`)
10. `docs(docs): describe reminders in the architecture and pending items` (`ARCHITECTURE.md`, `PENDING.md`)
11. `docs(features): reminders`

Entre os commits 1 e 8, o `engineKeys.test.ts` não tem o código novo e o `pnpm typecheck` acusa o `Record` incompleto;
se o `/review` quiser cada commit verde, a entrada do registro vai no commit 1 e a chave `errors.*` continua no 8.

Arquivos que já estão alterados sem commit (épico, F2 a F5) e que a F6 altera de novo; o revisor separa o trecho da F6:

| Arquivo | Estado | De quem | O que a F6 muda |
|---------|--------|---------|-----------------|
| `src/engine/constants.ts` | `M` | épico + F2 a F4 | constantes da §10.1.2 |
| `src/engine/types.ts` | `M` | épico + F2 a F5 | tipos da §10.1.3 |
| `src/engine/errors.ts` | `M` | épico + F2 | `INVALID_REMINDER_INPUT` |
| `app/_layout.tsx` | `M` | F2 a F4 | `useReminderSync` |
| `src/features/app/localDate.ts` | `??` | F3 | `toDeviceDate`, `minutesOfDay` |
| `src/features/today/useQuestActions.ts` | `??` | F3 | gatilho |
| `src/features/review/useSaveReview.ts` | `??` | F4 | gatilho |
| `src/features/onboarding/useConfirmOnboarding.ts`, `usePlanText.ts` | `??` | F2 | gatilho; ação extraída para `questAction.ts` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` | épico + F2 a F5 | §10.6 |
| `src/i18n/__tests__/engineKeys.test.ts` | `M` | épico + F2 a F5 | código novo + checagem das âncoras |
| `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/PENDING.md` | `M` | épico + F2 a F5 | §10.7 e P9 |

Arquivos commitados que a F6 altera: `package.json`, `pnpm-lock.yaml`, `app.json`, `app/settings.tsx`,
`src/features/settings/useLanguagePreference.ts`, `src/data/repositories/SettingsRepository.ts`,
`src/data/__tests__/SettingsRepository.test.ts`.

Arquivos novos da F6: `src/engine/reminders/{index,schedule,rescue,anchorTimes}.ts`,
`src/engine/__tests__/reminders.test.ts`, `src/data/mappers/anchorTimesMapper.ts`,
`src/data/__tests__/anchorTimesMapper.test.ts`, `src/features/reminders/*` (11),
`src/features/onboarding/questAction.ts`.

A dependência entra só por `npx expo install expo-notifications`; depois, ajustar a entrada do plugin no `app.json`
para a forma com `enableRemoteNotifications: false` (D192). `src/ui/*`, `src/health/*`, `src/data/migrations/*` e
`app/(tabs)/*` não mudam.

### 10.9 Pontos de extensão para as features seguintes

- F7 (backup): a chave `anchor_times` vai no export com a tabela `settings`; depois de importar, chamar
  `requestReminderSync()`. Um lembrete de backup por notificação teria de entrar no corte de 64 (somar ao
  `REMINDER_PRIORITY`).
- F9 (HealthKit): conclusão automática grava pela mesma `CompletionRepository.complete`; o hook que fizer isso chama
  `requestReminderSync()` para tirar o lembrete do dia. O build de desenvolvimento usa o plugin sem o direito de push
  (D192).
- Gatilho de recaída da D2 (fora do corte): seria um terceiro `ReminderKind`, com horário vindo do gatilho.
- Card de resgate na Hoje (Q76): a agenda já sabe o dia de entrada no resgate; a Hoje precisaria de uma regra de XP
  para a conclusão pela versão mínima.

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P9 (nova). Ativar os lembretes no iPhone e conferir que chegam com o app fechado.** Quando: depois do merge da
  F6 (depois da P8). Por quê: o pedido de permissão do sistema, a entrega com o app fechado, o banner com o app
  aberto, o som e o toque na notificação só existem no aparelho; no navegador a porta é a de memória. Como: `pnpm
  install` (a F6 traz o `expo-notifications`), `pnpm start`, ler o QR com a câmera; Perfil → Ajustes → ler a
  explicação e tocar "Ativar lembretes"; aceitar o pedido do iOS; conferir "Lembretes ativos: N agendados."; levar
  "Acordar", pelas setas, para o primeiro horário de 15 em 15 min que ainda está por vir hoje (ex.: 14:45 se forem
  14:38) e fechar o Expo Go pelo seletor de apps; esperar a notificação "Beber água" (ou outra quest
  da âncora Acordar) com a frase "Depois de acordar, eu vou …"; tocar nela e ver o app abrir; com o app aberto, repetir
  com outra âncora e ver o banner sem som; nos Ajustes do iPhone, desligar as notificações do Expo Go, voltar ao app e
  ver o card dizer que estão desligadas, com "Abrir os Ajustes do iPhone". Para conferir: a notificação chega no
  minuto do horário da âncora, e concluir a quest na Hoje antes desse horário faz o lembrete dela não chegar. Não precisa de backup nem de reinstalar o Expo Go: a F6 não tem migration e o módulo já está no
  Expo Go. Depois, devolver "Acordar" ao horário que você usa.
- **Skills de design (continua).** A F6 seguiu sem `brainstorming`, `frontend-design` e `ui-ux-pro-max`.
- **P1 (continua).** Transcrição das gravações do Life Reset.

Permissão nova do iOS: notificações (P9). Rollback: reverter os commits; as notificações já agendadas no iPhone
continuam até o horário delas ou até a pessoa desligar nos Ajustes do iPhone, e a chave `anchor_times` fica sem uso
na tabela `settings`, sem efeito.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q71 | Qual o horário padrão de cada momento, e de quanto em quanto o ajuste anda? | (a) Acordar 07:00, Café da manhã 07:30, Chegar ao trabalho 09:00, Almoço 12:30, Chegar em casa 18:30, Jantar 20:00, Escovar os dentes à noite 22:00, Deitar 22:30, passo de 15 min; (b) perguntar o horário de cada momento marcado na S11 no fim do questionário; (c) derivar Acordar e Deitar do Apple Health (mediana de 14 dias) | (a). Nenhum número tem origem; (b) muda o onboarding da F2 e (c) mistura saúde nos lembretes. Os Ajustes corrigem em poucos toques. Efeito: até você ajustar, o lembrete pode chegar antes ou depois do momento real. | "Cada momento da S11 tem um horário, ajustável nos Ajustes em passos de 15 min; os padrões são …" |
| Q72 | Como o aviso de resgate é disparado com o app fechado? | (a) projeção: sem conclusão registrada, o aviso sai na 3ª ocorrência depois da última feita; um aviso por sequência de faltas; (b) projeção, com um aviso em toda ocorrência enquanto as faltas continuarem; (c) só com os dados reais, agendado quando o app abre | (a). Regra sem origem na forma; (a) cumpre o sinal da spec com o app fechado e é a que manda menos notificações. Efeito: quem faz a quest e não marca no app recebe o aviso mesmo assim; quem ignora o aviso não recebe outro até concluir de novo. | "Duas ocorrências seguidas sem conclusão registrada disparam um aviso de resgate na ocorrência seguinte, uma vez por sequência." |
| Q73 | Quando passa de 64, o que fica de fora? | (a) resgates primeiro, depois os diários mais cedo; (b) os 64 mais cedo, sem prioridade | (a). O resgate é o único aviso depois da semana 3 e o de quest de 1× por semana pode estar a duas semanas. Efeito: no início do programa os diários cobrem uns 9 a 10 dias à frente; abrir o app reagenda o resto. | "Com mais de 64 lembretes possíveis, o app agenda primeiro os avisos de resgate e depois os lembretes diários mais próximos." |
| Q74 | Onde o app pede a permissão de notificação? | (a) só no card dos Ajustes, com a explicação antes; (b) também um convite na Hoje enquanto a permissão não foi pedida; (c) uma tela no fim do onboarding | (a). Menor raio: não mexe na Hoje nem no fluxo da F2. Efeito: os lembretes só começam depois que você abre os Ajustes (P9 leva até lá). | Se (b) ou (c): "O app convida a ativar os lembretes logo depois de montar o plano, com a explicação antes do pedido do sistema." |
| Q75 | Quests da mesma âncora no mesmo dia viram uma notificação só? | (a) uma por quest; (b) uma por âncora com a lista | (a). É o texto da spec ("lembrete diário por quest"). Efeito: duas quests em Acordar dão duas notificações às 07:00. | Se (b): "Quests com a mesma âncora dividem um lembrete." (combina com o Encadeamento de § Recursos extras) |
| Q76 | O resgate aparece também dentro da Hoje? | (a) só notificação; (b) marca "Resgate: hoje vale o mínimo" no card da quest, com regra de XP para a conclusão pela versão mínima | (a). O corte pede o aviso, e (b) exige uma regra de XP que não existe. Efeito: com a permissão negada, o resgate não aparece em lugar nenhum. | Se (b): definir no § XP se a conclusão pela versão mínima no resgate vale XP cheio ou metade. |
| Q77 | As quests de sono (Acordar no horário, Na cama no horário) seguem o horário da âncora ou o horário da meta? | (a) horário da âncora, como as outras; (b) horário da meta da semana (ex.: 15 min antes de deitar) | (a). Mesma regra para todas e sem número novo. Efeito: "Acordar no horário" chega no horário de Acordar, não serve de despertador. | Se (b): "Os lembretes das quests de sono saem X min antes do horário da meta." |

Continuam abertas, sem mudança pela F6: Q58 (pulo conta como falta, usado na R185), Q60 (quest flexível só nos dias
sugeridos, usado na R180), Q38 e Q56 (contrato de streak), Q41, Q44, Q63 a Q70.

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| `ANCHOR_DEFAULT_TIMES` | 07:00, 07:30, 09:00, 12:30, 18:30, 20:00, 22:00, 22:30 | Q71 |
| `ANCHOR_TIME_STEP_MINUTES` | 15 | Q71 |
| resgate projetado, um por sequência (R185, R186) | 3ª ocorrência depois da última feita | Q72 |
| `REMINDER_PRIORITY` | `["rescue", "daily"]` | Q73 |
| lugar do pedido de permissão (sem constante) | só nos Ajustes | Q74 |
| uma notificação por quest (sem constante) | sim | Q75 |
| resgate só por notificação (sem constante) | sim | Q76 |
| horário das quests de sono (sem constante) | o da âncora | Q77 |
| `DAILY_REMINDER_WEEKS` (não é provisória) | 3 | KB-10 |
| `MAX_SCHEDULED_REMINDERS` (não é provisória) | 64 | spec, limite do iOS |
