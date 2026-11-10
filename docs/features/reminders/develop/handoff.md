# Handoff: reminders (F6, Lembretes)

Implementação do plano `analyze/plan.md` em rodada autônoma do `/cycle` (2026-11-10). Sem branch e sem commit: tudo
está no working tree, junto com o épico e as F2 a F5. Ordem seguida: engine, data, config, app, i18n, docs.

## Dependência nova

`npx expo install expo-notifications` rodou com pnpm e instalou **`expo-notifications@58.1.8`** (faixa `~58.1.8` no
`package.json`; o `pnpm-lock.yaml` ganhou 52 linhas, nenhuma removida). O install não pôs o plugin no `app.json`;
a entrada `["expo-notifications", { "enableRemoteNotifications": false }]` foi acrescentada à mão (D192) e
`npx expo config --type public` lê o plugin sem erro.

## Blueprint para arquivos

### Arquivos novos

| Camada | Arquivo |
|--------|---------|
| engine | `src/engine/reminders/anchorTimes.ts` (`resolveAnchorTimes`, `shiftAnchorTime`, `withAnchorTime`, `validateAnchorTimes`) |
| engine | `src/engine/reminders/rescue.ts` (`rescueStartsOn`, interno) |
| engine | `src/engine/reminders/schedule.ts` (`reminderSchedule`, corte em 64) |
| engine | `src/engine/reminders/index.ts` |
| engine | `src/engine/__tests__/reminders.test.ts` (29 testes) |
| data | `src/data/mappers/anchorTimesMapper.ts` |
| data | `src/data/__tests__/anchorTimesMapper.test.ts` (4 testes) |
| app | `src/features/reminders/scheduler/types.ts` (porta `NotificationScheduler`) |
| app | `src/features/reminders/scheduler/ExpoNotificationScheduler.ts` (único arquivo que importa `expo-notifications`) |
| app | `src/features/reminders/scheduler/MemoryNotificationScheduler.ts` |
| app | `src/features/reminders/scheduler/index.ts` (iOS) e `index.web.ts` (web) |
| app | `src/features/reminders/reminderRequests.ts`, `syncReminders.ts`, `useReminderSync.ts`, `useReminderSettings.ts` |
| app | `src/features/reminders/ReminderPermissionCard.tsx`, `AnchorTimeList.tsx` |
| app | `src/features/onboarding/questAction.ts` (ação da frase se-então, extraída de `usePlanText`) |
| features | `docs/features/reminders/develop/handoff.md` (este arquivo) |

### Arquivos já alterados antes da F6 (épico e F2 a F5) que a F6 mudou de novo

Conferido por `cmp` contra `.context/checkpoints/06-insight-profile/files/`: estes são os únicos arquivos do
checkpoint que diferem agora. O revisor separa o trecho da F6.

| Arquivo | O que a F6 mudou |
|---------|------------------|
| `src/engine/constants.ts` | import de `ReminderKind`; `DAILY_REMINDER_WEEKS`, `MAX_SCHEDULED_REMINDERS`, `REMINDER_PRIORITY`, `ANCHOR_TIME_STEP_MINUTES`, `ANCHOR_DEFAULT_TIMES` logo depois de `RESCUE_AFTER_MISSES` |
| `src/engine/types.ts` | `REMINDER_KINDS`, `ReminderKind`, `AnchorTimes`, `AnchorTimeOverrides`, `ReminderItem` no fim do arquivo |
| `src/engine/errors.ts` | `INVALID_REMINDER_INPUT` em `EngineErrorCode`; `InvalidReminderInputField`; `field` aceita o tipo novo |
| `app/_layout.tsx` | import e chamada de `useReminderSync(bootstrap.status === "ready")` antes dos returns condicionais |
| `src/features/app/localDate.ts` | `minutesOfDay` e `toDeviceDate` |
| `src/features/today/useQuestActions.ts` | `void requestReminderSync()` depois de `onSaved()` |
| `src/features/review/useSaveReview.ts` | `void requestReminderSync()` depois de `session.finish()` |
| `src/features/onboarding/useConfirmOnboarding.ts` | `void requestReminderSync()` depois de `saved = true` |
| `src/features/onboarding/usePlanText.ts` | a função `action` interna saiu; `anchorSentence` chama `questAction` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `settings.reminders.*`, `settings.anchorTimes.*`, `notifications.rescue.*`, `errors.INVALID_REMINDER_INPUT` |
| `src/i18n/__tests__/engineKeys.test.ts` | código novo no registro e o teste "toda âncora tem o rótulo da S11 usado nos horários dos Ajustes" |
| `src/i18n/__tests__/plurals.test.ts` | o caso "plural dos lembretes agendados" |
| `AGENTS.md` | `reminders/` na árvore do motor e a seção "Lembretes (`src/features/reminders`)" |
| `docs/ARCHITECTURE.md` | item 9 do fluxo e linha `settings` do modelo de dados |

`AGENTS.md` e `docs/ARCHITECTURE.md` estão fora do checkpoint (são docs), mas já estavam `M` antes da F6.

### Arquivos commitados que a F6 alterou

`package.json`, `pnpm-lock.yaml`, `app.json`, `app/settings.tsx`, `src/features/settings/useLanguagePreference.ts`,
`src/data/repositories/SettingsRepository.ts` (`SETTINGS_KEYS.anchorTimes = "anchor_times"`),
`src/data/__tests__/SettingsRepository.test.ts` (um caso).

Não mudaram: `src/ui/*`, `src/health/*`, `src/data/migrations/*`, `app/(tabs)/*`, `specs/*`, `docs/PENDING.md` e as
pastas de outras features em `docs/features/`.

## Regras do motor: regra, constante e teste

Todos os testes estão em `src/engine/__tests__/reminders.test.ts`.

| Regra | Constante | Testes |
|-------|-----------|--------|
| R180 | `DAILY_REMINDER_WEEKS = 3` | "quest nas semanas 1 a 3 tem lembrete nos dias agendados", "quest na semana 4 não tem lembrete diário", "quest de 3× por semana não tem lembrete nos outros dias", "semana sem revisão repete os dias da anterior", "quest que entrou na semana 4 do programa tem lembrete diário na semana 1 dela" |
| R181 | `anchorTimes` (entrada) | "lembrete sai no horário da âncora", "ajuste do horário da âncora move os lembretes dela" |
| R182 (provisória, Q71) | `ANCHOR_DEFAULT_TIMES` | "sem ajuste, cada âncora usa o horário padrão", "ajuste igual ao horário padrão sai dos ajustes gravados" |
| R183 (provisória, Q71) | `ANCHOR_TIME_STEP_MINUTES = 15` | "o ajuste anda 15 min e dá a volta na meia-noite" |
| R184 | - | "lembrete de hoje some quando a quest foi feita", "lembrete de hoje some quando a quest foi pulada", "horário que já passou hoje não é agendado" |
| R185 | `RESCUE_AFTER_MISSES` (existente) | "duas faltas seguidas agendam o resgate para o próximo dia da quest", "a terceira falta seguida não agenda outro resgate", "uma conclusão depois das faltas zera a contagem", "pulo conta como falta para o resgate", "o resgate vale depois da semana 3" |
| R186 (provisória, Q72) | - | "sem conclusões futuras, o resgate cai duas ocorrências depois da última feita", "concluir hoje empurra o resgate" |
| R187 | - | "no dia do resgate o lembrete diário da quest não sai" |
| R188 (prioridade provisória, Q73) | `MAX_SCHEDULED_REMINDERS = 64`, `REMINDER_PRIORITY` | "no máximo 64, resgates primeiro", "empate pela ordem das quests no programa", "lista final em ordem de horário" |
| R189 | `program.endDate` | "nada depois do Dia 66", "quest pausada, removida ou graduada não tem lembrete" |
| extras | - | "quests de sono levam o horário da semana", "mesma entrada, mesma lista", "entrada inválida lança INVALID_REMINDER_INPUT" |

No teste de R188, o plano tem 5 quests de 7× por semana e uma de 1× por semana, todas na âncora Acordar: a lista
fica com 64 itens, os 6 resgates (5 no Dia 3 e o da quest semanal no Dia 15) entram, e o último lembrete diário
cai no Dia 13, só para a primeira quest do programa.

O motor não chama `Date.now()`, `new Date()` nem `Math.random()` (`grep` em `src/engine/reminders` sem resultado).

## Schema

Sem migration. A tabela `settings` ganha a chave `anchor_times`, com JSON só das âncoras ajustadas
(`{"wake_up":"07:15"}`). Dado existente não muda; sem a chave, toda âncora usa o padrão.

## Códigos de erro novos

`INVALID_REMINDER_INPUT`, com `errors.INVALID_REMINDER_INPUT` em pt-BR e en. Instrumento: `engineKeys.test.ts` ("todo
código de EngineError tem mensagem") e `parity.test.ts` passam; o `tsc` exige o código no `Record<EngineErrorCode, true>`.

## Desvios em relação ao plano

1. **Correção: `listScheduled` no iOS não lê a data do gatilho.** O plano mandava mapear "a data do gatilho" de
   `getAllScheduledNotificationsAsync()`. No módulo instalado, o gatilho `date` vira um
   `UNTimeIntervalNotificationTrigger` no iOS (`ios/ExpoNotifications/Notifications/TriggerRecords.swift`,
   `DateTriggerRecord`), e o pedido pendente volta como `{ type: "timeInterval", seconds }`, contado a partir do
   agendamento. Não dá para reconstruir o instante. O `ExpoNotificationScheduler` grava o instante em
   `content.data.fireAt` e o `listScheduled` lê de lá.
2. **Correção: margem de 1 s no agendamento iOS.** O mesmo `DateTriggerRecord` trunca o instante para segundos
   inteiros e cria o intervalo a partir de agora; um intervalo menor que 1 s falha. O `replaceAll` do Expo só
   agenda o que estiver a mais de 1 s (`MIN_LEAD_MS`). O de memória mantém o filtro "no futuro" do plano.
3. API conferida no `node_modules` e igual ao que o plano supôs: `identifier` existe em `NotificationRequestInput`;
   `content.sound` aceita `"default"`; `SchedulableTriggerInputTypes.DATE` com `date: Date | number`;
   `IosAuthorizationStatus.PROVISIONAL` e `PermissionStatus.DENIED` são exportados; `NotificationBehavior` tem
   `shouldShowBanner`, `shouldShowList`, `shouldPlaySound`, `shouldSetBadge`.
4. Cenário a mais no `MemoryNotificationScheduler`: `scheduleError` (permissão concedida e `replaceAll` falhando).
   Serve para o `/test` ver o erro de agendamento no navegador sem mexer no banco.
5. `INVALID_REMINDER_INPUT` aceita também o campo `today` (o plano listava `nowMinutes` e `anchorTime`, mas pedia o
   erro novo para `today` inválido). Estado de programa inválido continua lançando `INVALID_PROGRESS_INPUT`, pela
   `validateProgramState` reaproveitada.
6. A regra "ajuste igual ao padrão sai do JSON" virou a função pura `withAnchorTime` no motor, com teste, em vez de
   ficar no hook.
7. `syncReminders.ts` ganhou `subscribeReminderSync(listener)`: o card dos Ajustes mostra o resultado de qualquer
   sincronização, inclusive as disparadas por outro gatilho (troca de idioma na mesma tela).
8. Uma trava só para as setas de todas as âncoras, em vez de uma por âncora: a gravação lê e reescreve o JSON
   inteiro, e duas âncoras gravando ao mesmo tempo perderiam uma das mudanças. As setas da âncora que está gravando
   ficam desabilitadas; um toque em outra âncora nesse meio tempo não faz nada.
9. `AnchorTimeList` recebe `ready` (`anchorsReady` do hook) para desabilitar as setas até a leitura terminar. O
   horário usa `fontVariant: ["tabular-nums"]` em vez de largura fixa, para não criar token novo.
10. `plurals.test.ts` ganhou um caso para `settings.reminders.status.scheduled` (0, 1 e 37, nos dois idiomas).
11. `docs/PENDING.md` não foi tocado: a P9 fica para o `/review` copiar (§10.10 do plano).

## Decisões em aberto e bloqueios

- Q71 a Q77 seguem provisórias, sem mudança.
- Achado no smoke, para a Q77: com S2 "Acordar mais cedo" e S11 Acordar + Café da manhã, o planner pôs
  `wake_on_time` na âncora Café da manhã. O lembrete sai como "Acordar no horário" com o corpo "After breakfast, I
  will get up at 08:00." (en) e o equivalente em pt-BR. A frase vem da âncora escolhida pelo planner, não da F6,
  mas um lembrete para acordar depois do café da manhã não faz sentido. Fica como pergunta: lembrete de quest de
  sono segue a âncora ou o horário da meta?
- No Expo Go iOS, importar `expo-notifications` emite um `console.warn` ("`expo-notifications` functionality is not
  fully supported in Expo Go", `build/index.js:5`). Não bloqueia; aparece no log da P9.
- Sem bloqueio.

## Validação

| Comando | Resultado medido |
|---------|------------------|
| `pnpm gates` | `biome check .`: 251 arquivos, nenhuma correção; `tsc --noEmit` sem erro; Vitest: 34 arquivos, **877 testes passando** (eram 841) |
| `pnpm exec vitest run src/engine/__tests__/reminders.test.ts src/data/__tests__/anchorTimesMapper.test.ts src/data/__tests__/SettingsRepository.test.ts src/i18n` | 7 arquivos, 66 testes passando |
| `CI=1 npx expo export --platform ios --output-dir /tmp/f6-ios-export` | bundle iOS gerado (3,5 MB), com o `ExpoNotificationScheduler` no grafo; pasta apagada depois |

Os 36 testes novos: 29 do motor, 4 do mapper, 1 do `SettingsRepository`, 1 do `engineKeys` e 1 do `plurals`.

Smoke local (para desbloquear, não é validação): `pnpm web` na 8081, que estava livre, com uma sessão isolada do
agent-browser. Sem programa, o card disse "Reminders start once your plan is ready." depois de ativar. Com um
programa semeado pelo console, ativar deu "Reminders on: 64 scheduled.", `listScheduled()` voltou 64 itens em ordem
de `fireAt` com 4 resgates, trocar para pt-BR traduziu a lista sem recarregar, a seta mudou `anchor_times` e os
horários agendados, e concluir "Beber água" tirou `daily:water:<hoje>`. Com `scheduleError`, o card mostrou "Algo
deu errado." em alerta e as setas continuaram gravando. O servidor foi derrubado pelo PID e pelos filhos, a sessão
do navegador foi fechada e a 8081 ficou livre (`lsof -ti tcp:8081 -sTCP:LISTEN` sem saída). Nenhum screenshot salvo.

## Receitas para o `/test`

**Cenário de permissão.** `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=<ask|granted|refuse|denied|scheduleError> CI=1
pnpm web --clear`. O `--clear` é necessário ao trocar de cenário: o Metro inlina a variável no bundle e o cache
guardaria o valor anterior. Com `ask` e `refuse`, recarregar a página volta a permissão para `undetermined`.

**Helper de console.** Os módulos são achados pelo `verboseName`:

```js
const mods = __r.getModules();
const entries = mods instanceof Map ? [...mods.entries()] : Object.entries(mods);
const find = (name) => __r(Number(entries.find(([, m]) => m && m.verboseName === name)[0]));
const scheduler = find("src/features/reminders/scheduler/index.web.ts").getNotificationScheduler();
await scheduler.listScheduled();      // [{ identifier, fireAt (ISO), title, body }]
await scheduler.requestPermission();  // concede de novo depois de recarregar com `ask`
await find("src/features/reminders/syncReminders.ts").requestReminderSync(); // força uma rodada; devolve o resultado
const db = await find("src/data/openDatabase.ts").openDatabase(); // db.all / db.run, como na F3
```

**Chegar a um programa sem o questionário** (opcional; a §10 do plano usa o questionário):

```js
const answers = { A1: "neutral", A2: ["career"], F1: "concentration", V1: ["none"], S1: "good", S2: "wake_earlier",
  S3: "between_7_8", S4: "healthy", S5: "very", S6: "need_structure", S7: 7, S8: "gradual", S9: "min_30",
  S10: "morning", S11: ["wake_up", "breakfast"] };
const signals = find("src/engine/questionnaire/index.ts").deriveSignals(answers);
const profile = find("src/engine/profile/index.ts").buildProfile({ signals, baseline: null });
const now = new Date();
const plan = find("src/engine/planner/index.ts").buildPlan({ signals, profile, baseline: null, medianWakeTime: null,
  startDate: find("src/features/app/localDate.ts").toLocalDate(now) });
await new (find("src/data/repositories/OnboardingRepository.ts").OnboardingRepository)(db)
  .complete({ answers, profile, baseline: null, plan }, now);
```

Esse plano tem `water`, `social_media`, `wake_on_time` e `reading`, e já passa de 64 candidatas no Dia 1 (o smoke
mediu 64 agendados, 4 deles resgates). É o caso para forçar o corte (T7).

**Dia 3, semana 4, Dia 67.** As três consultas de recuo da §10 do plano, com N = 2 (hoje é o Dia 3, resgate de
`water` hoje se ainda não passou da hora), N = 21 (Dia 22, semana 4) e N = 66 (Dia 67). Depois do recuo, chame
`requestReminderSync()` pelo console ou reabra `/settings`; não precisa recarregar.

**Relógio.** O init script `/tmp/hrpg-clock.js` da F3 para os critérios que pedem uma âncora ainda por vir hoje.

## A verificar no `/test`

Nada abaixo foi medido por instrumento nesta rodada.

- T1 a T19 da §10.0 do plano, nos dois tamanhos e nos dois idiomas.
- T3 e T4 (`refuse`, `denied`): o card sem botão de abrir os Ajustes no web e `listScheduled()` vazio.
- T10: pular e despular hoje mudam `daily:<quest>:<hoje>` (o smoke só mediu concluir).
- T12: a revisão com "Pausar" tira os itens da quest pausada.
- T16: dois cliques seguidos em "Ativar lembretes" com `refuse` e duas setas seguidas.
- T17: `ALTER TABLE settings RENAME TO settings_off;` e tocar numa seta deve mostrar "Não foi possível salvar.";
  `completions_off` deve mostrar o erro no card de lembretes.
- T18: 375 × 667 sem rolagem horizontal; "Escovar os dentes à noite" quebra em duas linhas sem empurrar as setas.
- T19: o smoke mostrou o horário ("07:00") como texto próprio na árvore de acessibilidade do web, apesar de
  `importantForAccessibility="no"`. Conferir se o leitor lê o horário duas vezes; o rótulo da âncora já carrega
  "Acordar às 07:00" em `accessibilityLabel`.
- Cenário `scheduleError`: card com "Algo deu errado." e a Hoje concluindo normalmente (a sincronização nunca lança).

## Pendências manuais novas

- **P9** (texto completo na §10.10 do plano): ativar os lembretes no iPhone pelo Expo Go e conferir a entrega com o
  app fechado, o banner sem som com o app aberto, o toque abrindo o app, o card passando para negada depois de
  desligar nos Ajustes do iPhone e "Abrir os Ajustes do iPhone". Rodar `pnpm install` antes (dependência nova).
  O `console.warn` do `expo-notifications` no Expo Go é esperado.
