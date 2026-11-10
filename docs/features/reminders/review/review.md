# Revisão: reminders (F6, Lembretes)

Revisão feita em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Escopo: só o diff da F6.
Os arquivos que o épico e as F2 a F5 já tinham mudado foram comparados com
`.context/checkpoints/06-insight-profile/files/` (estado antes da F6); os outros, com o `HEAD`. Resultado: 15
arquivos do checkpoint alterados pela F6 (a mesma lista do handoff; esta revisão acrescentou o `docs/PENDING.md`),
7 arquivos commitados alterados (`package.json`, `pnpm-lock.yaml`, `app.json`, `app/settings.tsx`,
`useLanguagePreference.ts`, `SettingsRepository.ts` e o teste dele) e 19 arquivos novos de código, mais os 3
artefatos da feature. Nada em `src/ui`, `src/health`, `src/data/migrations` ou `app/(tabs)`.

Não rodei app, `agent-browser` nem a suíte. Os gates medidos aqui são `pnpm check` e `pnpm typecheck`.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/reminders`. A F6 toca engine, data, config, app e i18n; com várias camadas a regra manda omitir o `project`. `app/feat/reminders` também passa, se preferir marcar a camada principal. |
| Base | A branch da F5 (`feat/insight-profile`), empilhada sobre a F4, a F3, a F2 e o épico. Se a F5 já estiver em `main` quando os commits forem feitos, sai de `main`. |
| Regex | `feat/reminders`: OK. `app/feat/reminders`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(app): add local reminders and anchor times`. Há remoto (`origin`, GitHub); o push só
acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `src/features/reminders/useReminderSettings.ts:69`, `:76`, `:115` | `load()` roda a cada foco e a cada volta ao primeiro plano, e a leitura de `anchor_times` podia terminar depois de um toque na seta. A leitura antiga sobrescrevia `overridesRef` e a tela voltava ao horário anterior; o toque seguinte partia dele e apagava o ajuste recém-gravado, e os lembretes agendados ficavam diferentes do que a tela mostrava. | Corrigido: um contador de gravações; a leitura que começou antes de uma gravação é descartada. |
| `src/features/reminders/syncReminders.ts:62` | A fila liberava `current` antes de a rodada prometida em `next` começar. Uma chamada nesse intervalo (outro microtask) iniciava uma rodada em paralelo com a de `next`, e duas `replaceAll` intercaladas podiam deixar agendado um pedido da lista antiga. | Corrigido: `current` só fica `null` quando não há `next` esperando. |
| `docs/ARCHITECTURE.md:57` | "A lista passa de 64 itens só com resgates primeiro" dizia o contrário da regra. | Corrigido: "A lista nunca passa de 64 itens: quando sobra, ficam primeiro os resgates e depois os lembretes mais próximos." |

### 🟢 Sugestão

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `src/features/reminders/scheduler/ExpoNotificationScheduler.ts:62` | O gatilho `date` vira `UNTimeIntervalNotificationTrigger` no iOS (`TriggerRecords.swift:107`). Um intervalo não acompanha o relógio de parede: com o app fechado durante uma mudança de horário de verão ou uma troca de fuso, os lembretes depois da mudança chegam 1 h fora (até a próxima abertura reagendar). O Brasil não tem horário de verão desde 2019. | Mantido. Ver decisão em aberto D1. |
| `src/features/reminders/scheduler/ExpoNotificationScheduler.ts:52` | `replaceAll` cancela tudo e agenda até 64 pedidos em sequência. Se um falhar no meio, a rodada para e o aparelho fica só com parte da lista até a próxima sincronização; o card mostra o erro. | Mantido. A falha mais provável (intervalo ≤ 0) está coberta pelo `MIN_LEAD_MS`, e o primeiro pedido é o mais cedo. |
| `src/features/reminders/syncReminders.ts:30` | Sem permissão, a rodada não cancela o que já estava agendado. Quem desliga as notificações nos Ajustes do iPhone e religa sem voltar ao app recebe a lista antiga. | Mantido: é o passo 1 da §10.5.3 do plano ("sem tocar no agendado"). Voltar ao app reagenda tudo. |
| `src/features/reminders/useReminderSettings.ts:113` | Durante a gravação de uma âncora, o toque na seta de outra âncora é ignorado em silêncio, com as setas dela habilitadas. | Mantido: desvio 8 do handoff, registrado. Desabilitar todas as setas a cada toque faria a lista inteira piscar. |
| `src/features/reminders/useReminderSettings.ts:85`, `:90` | Com os Ajustes montados, a volta ao primeiro plano pede duas sincronizações (a do `_layout` e a do `load`). A fila junta a segunda numa rodada só, então são duas rodadas, não uma tempestade. | Mantido. |
| `src/engine/reminders/rescue.ts:18` | `rescueStartsOn` remonta `questOccurrences` desde a semana 1 para cada dia e quest, e `isDoneOn` percorre todas as conclusões. Na conta, são algumas centenas de milhares de comparações por sincronização no fim do programa. | Mantido. Uma passada por quest com a contagem de faltas resolve, se o `/test` notar demora. |
| `src/features/onboarding/questAction.ts:7`, `:10` | Os ids das quests de sono estão fixos, enquanto o motor decide o `clock` por `isSleepGoal`. Uma quest de sono nova no catálogo sairia sem `{{time}}`. | Mantido: a função só foi extraída do `usePlanText` da F2, sem mudar a regra. |
| `src/features/reminders/scheduler/MemoryNotificationScheduler.ts:49` | O de memória aceita qualquer instante no futuro; o do Expo exige mais de 1 s. Um lembrete a menos de 1 s conta no web e não no iPhone. | Mantido: diferença de um segundo, sem efeito no `/test`. |
| `src/features/app/localDate.ts:20` | `toDeviceDate` divide a data sem validar e cai em `0-1-1` se vier vazia. | Mantido: a data vem de `ReminderItem.date`, já validada pelo motor. |

### ✅ OK

- Motor puro: `src/engine/reminders/*` só importa do motor; nenhum `Date.now()`, `new Date()` ou `Math.random()`
  (`rg` sem resultado). `today` e `nowMinutes` chegam calculados na borda (`syncReminders.ts:37`).
- Regras com origem: R180, R181, R184, R185, R187, R188 e R189 citam a spec, o `PRODUCT-SPEC.md` e o KB-7/KB-10 na
  §7 do plano. R182, R183 e R186 e a prioridade da R188 estão marcadas como provisórias (Q71 a Q73).
- Constantes nomeadas em `constants.ts:220` a `:234`; o comentário do limite de 64 explica uma restrição do iOS,
  sem citar o fluxo.
- Determinismo: ordem por data, minuto, tipo (`REMINDER_PRIORITY`) e índice da quest no programa
  (`schedule.ts:39`); o corte em 64 seleciona por tipo e devolve em ordem de horário (`schedule.ts:48`).
- R184 lida no código: hoje sai a quest concluída (`isDoneOn`), a pulada (`skippedToday`) e o horário que já
  passou (`schedule.ts:79`). R187: no dia do resgate só entra o item `rescue` (`schedule.ts:86`). R189:
  `scheduledOn` corta no Dia 66 e `quest.status !== "active"` pula pausada, removida e graduada.
- Os dois sinais de pronto da spec têm teste com o nome: "quest na semana 4 não tem lembrete diário" e "duas
  faltas seguidas agendam o resgate para o próximo dia da quest".
- `expo-notifications@58.1.8` é importado só em `ExpoNotificationScheduler.ts:1` (`rg` em `src` e `app`). O Metro
  resolve `scheduler/index.web.ts` no web e `scheduler/index.ts` no iOS (não há `.ios.ts`). No Vitest, o único
  teste que importa `src/features/reminders` é o `reminderTexts.test.ts` do `/test`, que chega a
  `reminderRequests.ts`; ali o `./scheduler` entra por `import type`, que o TypeScript apaga, então o módulo nativo
  nunca é carregado na suíte.
- Acessibilidade das linhas de horário (`AnchorTimeList.tsx:36` a `:67`), depois do defeito D1 do `/test`: o rótulo
  tem `accessibilityLabel` "Acordar às 07:00" e o horário tem `importantForAccessibility="no"` e
  `accessibilityElementsHidden`. No iOS e no Android o leitor ouve "Acordar às 07:00" uma vez. No web o
  react-native-web 0.21 não repassa essas duas props ao DOM (nenhuma ocorrência em `node_modules/react-native-web/dist`),
  e o Chrome não dá nome acessível ao `div` sem papel que recebe o `aria-label`; a árvore fica com "Acordar" e
  "07:00", cada um uma vez.
- As duas correções do dev sobre o gatilho `date` conferem com o código instalado:
  `node_modules/expo-notifications/ios/ExpoNotifications/Notifications/TriggerRecords.swift:102` trunca o
  `timestamp` para segundos e cria `UNTimeIntervalNotificationTrigger(timeInterval: date.timeIntervalSinceNow)`;
  `NotificationRecords.swift:262` devolve o pedido pendente como `type: "timeInterval"` com os segundos. Então
  `content.data.fireAt` (`ExpoNotificationScheduler.ts:60`) é o único jeito de ler o instante de volta, e
  `MIN_LEAD_MS` evita o intervalo ≤ 0 depois do truncamento.
- `enableRemoteNotifications` é opção válida do plugin nesta versão: `plugin/build/withNotifications.d.ts:46`
  (`enableRemoteNotifications?: boolean`) e `withNotificationsIOS.js:45` (padrão `true`; com `false` o plugin não
  grava o direito `aps-environment`).
- Expo Go: `build/index.js:5` emite o `console.warn` só quando `isRunningInExpoGo()`. Esperado, e a P9 avisa.
- Sincronização nunca lança para quem chamou: `syncOnce` embrulha tudo em `try/catch` e devolve `status: "error"`
  (`syncReminders.ts:55`). Todos os gatilhos usam `void requestReminderSync()` depois de gravar: boot e primeiro
  plano (`useReminderSync.ts:9`, `:11`), permissão concedida (`useReminderSettings.ts:102`), onboarding
  (`useConfirmOnboarding.ts:46`), revisão (`useSaveReview.ts:49`), concluir, desfazer, pular e despular (todos
  por `run`, `useQuestActions.ts:55`), horário de âncora (`useReminderSettings.ts:129`) e idioma (`useLanguagePreference.ts:36`). Nenhum
  listener chama a sincronização de volta, então não há laço.
- i18n: chaves novas nos dois idiomas com as mesmas interpolações; corpo do lembrete diário = frase se-então da
  F2, corpo do resgate = versão mínima da quest. `plurals.test.ts` cobre 0, 1 e 37 do contador.
- Dados: sem migration. A chave `anchor_times` grava só as âncoras ajustadas; o mapper ignora entrada quebrada
  âncora por âncora.
- Comentários: nenhum cita plano, handoff, decisão ou etapa do fluxo.
- `docs/PENDING.md`: P9 gravada nesta revisão.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/reminders/useReminderSettings.ts:56`, `:69`, `:76`, `:115` | `writeCountRef`: a leitura de `anchor_times` iniciada antes de uma gravação não sobrescreve os horários. |
| `src/features/reminders/syncReminders.ts:62` | `current` só volta a `null` quando não há rodada esperando em `next`. |
| `src/features/reminders/AnchorTimeList.tsx:50` a `:57` | Rodada 1 do `/test` (D1): voltou ao `importantForAccessibility="no"` + `accessibilityElementsHidden` do dev, com um comentário de duas linhas explicando por que o horário fica visível só para o leitor do web. A troca anterior por `aria-hidden` tirava o horário da árvore do web. |
| `docs/ARCHITECTURE.md:57` | Frase do limite de 64 reescrita. |
| `docs/PENDING.md:113` | P9 nova, com `pnpm install` depois do merge. |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `src/engine/types.ts` (só acréscimos: `REMINDER_KINDS`, `ReminderKind`, `AnchorTimes`, `AnchorTimeOverrides`, `ReminderItem`) | `src/engine/reminders/*`, `constants.ts`, `reminderRequests.ts`, `useReminderSettings.ts`, o mapper. Nenhum tipo existente mudou. |
| `EngineErrorCode` (`INVALID_REMINDER_INPUT`) | `engineKeys.test.ts` (o `Record` exige o código) e os dicionários. |
| `SETTINGS_KEYS` / `SettingsKey` | `useLanguagePreference.ts`, `syncReminders.ts`, `useReminderSettings.ts`. Ninguém faz `switch` exaustivo na união. |
| `usePlanText` (ação extraída para `questAction`) | Telas do onboarding (`if-then.tsx`, `plan-review.tsx`) e a Hoje (`useQuestText`): a frase sai igual, a função é a mesma. |
| `localDate.ts` (`minutesOfDay`, `toDeviceDate`) | Só código da F6. |
| `useQuestActions`, `useSaveReview`, `useConfirmOnboarding`, `useLanguagePreference` | Uma linha a mais depois da gravação; o fluxo e o erro de cada um não mudam. |
| `app/_layout.tsx` | `useReminderSync` antes dos `return` condicionais; só age com `bootstrap.status === "ready"`. |

## O que a suíte precisa reconfirmar

As correções desta revisão estão só em `src/features` e `docs`; motor e dados não mudaram aqui. A suíte inteira
deve dar o total do handoff, 877 testes, com atenção a `reminders.test.ts` (29), `anchorTimesMapper.test.ts` (4),
`SettingsRepository.test.ts`, `engineKeys.test.ts`, `plurals.test.ts` e `parity.test.ts`.

## Verificar no `/test`

Nada do handoff foi medido por instrumento. Os critérios T1 a T19 do plano continuam abertos. Com prioridade:

- **Corte em 64 (T7).** Com o programa da receita do handoff (water, social_media, wake_on_time, reading),
  `listScheduled()` devolve 64 itens em ordem de `fireAt`, todos os resgates presentes; o último diário cai no
  dia mais distante que coube.
- **Concluir, desfazer, pular e despular (T10).** Cada ação muda `daily:<quest>:<hoje>` na lista sem recarregar.
  O smoke só mediu concluir.
- **Revisão com "Pausar" (T12).** A quest pausada some da lista. A receita do plano (§10.0, T12: "Recuo de 7 (Dia
  8)") está errada: "Pausar" só aparece depois de 2 semanas abaixo de 25%. O `/test` mediu no Dia 15.
- **Toques rápidos (T16), depois das correções.** Dois cliques em "Ativar lembretes" com `refuse`; duas setas
  seguidas na mesma âncora; trocar de aba e voltar aos Ajustes e tocar a seta logo em seguida: o horário da tela
  e o de `listScheduled()` batem e nenhum ajuste se perde.
- **Erro (T17).** `ALTER TABLE settings RENAME TO settings_off;` e tocar uma seta: "Não foi possível salvar.";
  `completions_off`: o erro aparece no card de lembretes. Cenário `scheduleError`: card com "Algo deu errado." e
  a Hoje concluindo normalmente.
- **Acessibilidade no web (T19), depois da rodada 1.** `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=ask CI=1 pnpm web
  --clear`, abrir `/settings` e rodar `agent-browser snapshot`. Esperado em cada linha: `StaticText "Acordar"`, o
  botão "Acordar: 15 minutos mais cedo", `StaticText "07:00"` e o botão "Acordar: 15 minutos mais tarde", sem
  "07:00" repetido. Tocar uma seta e repetir o snapshot: o `StaticText` passa a "07:15".
- **Idioma.** Trocar para en nos Ajustes traduz títulos e corpos de `listScheduled()` sem recarregar.
- **Dia 67 e Dia 3.** Recuo de 66 dias: "Lembretes ativos. Nenhum agendado agora."; recuo de 2 dias: resgate de
  `water` hoje se a âncora ainda não passou.
- **Q77, achado do handoff.** Com S2 "Acordar mais cedo" e S11 Acordar + Café da manhã, `wake_on_time` cai na
  âncora Café da manhã e o lembrete sai "Depois do café da manhã, eu vou levantar às 08:00." Registrar o texto
  exato nos dois idiomas no relatório.
- 🔒 No iPhone (P9): entrega com o app fechado, banner sem som com o app aberto, toque abrindo o app, card de
  negada com "Abrir os Ajustes do iPhone", `listScheduled()` lendo `fireAt` do payload, o `console.warn` do Expo
  Go e a leitura do VoiceOver sem o horário repetido.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Fila de `requestReminderSync` (coalescência, nunca rejeita) sem teste unitário. | Fora de escopo: hook e serviço de tela ficam para o `/test` (T16), como no `AGENTS.md`. |
| `buildReminderRequests` (identificador, `fireAt`, textos) sem teste. | Fechada pelo `/test`: `src/i18n/__tests__/reminderTexts.test.ts`, no commit 73. |
| `toDeviceDate` e `minutesOfDay` sem teste. | Fora de escopo: dependem do fuso do processo; o `/test` mede o `fireAt` no navegador. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo: P1 aberta; a F6 não muda planner nem progressão. |

## Rodada 1 do vai-e-volta (defeito do `/test`)

| Defeito | Causa | Correção |
|---------|-------|----------|
| D1 (🟢, web): no snapshot do `/settings`, cada linha de horário aparecia só como `StaticText "Acordar"` e as duas setas. | Regressão desta revisão. O `aria-hidden` tirou o "07:00" da árvore, e o `aria-label` "Acordar às 07:00" fica num `div` sem papel, que o Chrome não nomeia. O papel `text` não resolve: o react-native-web 0.21 mapeia `text` para `null` e não emite `role` (`modules/AccessibilityUtil/propsToAriaRole.js`). Um papel que aceite nome (`img`, `group`) mudaria o que o VoiceOver anuncia. | Voltei às props do dev (`AnchorTimeList.tsx:50` a `:57`), que só valem no iOS e no Android. iOS e Android leem "Acordar às 07:00" uma vez; o web lê "Acordar" e "07:00", uma vez cada. |

O `/test` também registrou que a receita do T12 no plano ("Pausar" no Dia 8) não funciona: a opção só aparece depois
de 2 semanas abaixo de 25%, e a medição foi no Dia 15. O plano não foi editado; a nota está em "Verificar no
`/test`".

## Decisões em aberto

| # | Decisão | Recomendação |
|---|---------|--------------|
| D1 | Trocar o gatilho `DATE` pelo `CALENDAR` (ano, mês, dia, hora e minuto, sem repetir)? O iOS montaria um `UNCalendarNotificationTrigger`, que segue o relógio de parede em horário de verão e troca de fuso, e o pedido pendente devolveria a data, sem depender de `content.data.fireAt`. | Manter o `DATE` nesta entrega: sem horário de verão no Brasil, o ganho é pequeno e a troca pede nova medição no aparelho. Reavaliar na F9, com build de desenvolvimento. |
| Q77 | Lembrete de quest de sono segue a âncora (adotado) ou o horário da meta? Achado: com S2 "Acordar mais cedo" e S11 Acordar + Café da manhã, o planner põe `wake_on_time` em Café da manhã e o lembrete diz "After breakfast, I will get up at 08:00." | Manter a opção do plano, provisória, e levar ao relatório com a alternativa: lembrete das quests de sono no horário da meta da semana (ex.: `wake_on_time` às 08:00 com o corpo "Levantar às 08:00", sem a âncora). A frase sem sentido vem da âncora escolhida pelo planner da F2; corrigir lá também é opção. |
| Q71 a Q76 | Horários padrão e passo de 15 min, resgate projetado, prioridade no corte, permissão só nos Ajustes, uma notificação por quest, resgate só por notificação. | Seguem como o plano adotou. |

## Para a próxima `/spec --sync`

Não editei `specs/`. A próxima sincronização deve:

- tirar de `specs/reminders.md` a frase de que a regra de resgate "ainda não existe" (`rescueQuests` existe desde
  a subtarefa 3 do épico) e a de que a F3 trouxe "horários das âncoras" (quem trouxe foi a F6, chave
  `anchor_times`);
- acrescentar `data` e `config` em `area` (chave nova em `settings`, `package.json`, `pnpm-lock.yaml`, `app.json`);
- marcar os cinco itens do corte mínimo como entregues depois do `/test` da F6 e mover a spec para
  `docs/features/reminders/spec.md`;
- levar para o backlog o que ficou fora: convite para ativar na Hoje ou no fim do onboarding (Q74), agrupar
  quests da mesma âncora (Q75), card de resgate na Hoje (Q76), lembrete das quests de sono pela meta (Q77) e a
  notificação de gatilho de recaída (D2, já fora do corte).

## Pendências manuais

P9 gravada em `docs/PENDING.md` ("Ativar os lembretes no Expo Go e conferir que chegam com o app fechado"), com
`pnpm install` depois do merge, o porquê, o que acontece sem ela e como conferir. P1 e as skills de design
continuam abertas, sem mudança.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | Biome: "Checked 251 files … No fixes applied", antes e depois das correções. |
| `pnpm typecheck` | `tsc --noEmit` sem erro, antes e depois das correções. |
| `pnpm test` | Não rodado aqui (é do `/test`). |

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 67 a 76 vêm depois dos 66
anteriores (o plano mais recente está em `docs/features/insight-profile/review/review.md`).

### Correções nos commits anteriores

Os arquivos abaixo têm agora trechos da F6. Os commits que os pegavam do working tree passam a pegá-los pelo
checkpoint da feature dona, com `bash .context/checkpoints/stage.sh <checkpoint> <arquivos>`. Conferido por hash:
`constants.ts` e `useQuestActions.ts` são iguais nos checkpoints `04`, `05` e `06`; `localDate.ts` e
`useConfirmOnboarding.ts`, do `03` ao `06`; `usePlanText.ts`, do `04` ao `06`; `app/_layout.tsx` e
`useSaveReview.ts`, no `05` e no `06`. `errors.ts` é o mesmo do `02` ao `06` e só entra pelos snapshots do épico
(commits 2 e 10), que não mudam.

| Commit | Antes | Agora |
|--------|-------|-------|
| 28 (F2) | `git add src/features/app/toErrorCode.ts src/features/app/localDate.ts` | `stage.sh 03-onboarding-questionnaire src/features/app/localDate.ts`; `git add src/features/app/toErrorCode.ts`. |
| 29 (F2) | `git add src/features/onboarding/useConfirmOnboarding.ts` (na lista explícita) | `stage.sh 03-onboarding-questionnaire src/features/onboarding/useConfirmOnboarding.ts`. O `stage.sh 03-onboarding-questionnaire` de `usePlanText.ts` e `app/_layout.tsx` continua; o resto da lista explícita continua por `git add` (sem a pasta: `questAction.ts` é da F6). |
| 34 (F3) | `git add src/engine/constants.ts` (com os outros) | `stage.sh 04-today-screen src/engine/constants.ts`. O `stage.sh 04-today-screen` de `types.ts` e `progression/index.ts` continua; o resto por `git add`. |
| 40 (F3) | `git add src/features/onboarding/usePlanText.ts` | `stage.sh 04-today-screen src/features/onboarding/usePlanText.ts`. |
| 41 (F3) | `git add src/features/today/useQuestActions.ts` (na lista da correção da F4) | `stage.sh 04-today-screen src/features/today/useQuestActions.ts`, junto de `useQuestText.ts`, `useTodayQuests.ts` e `"app/(tabs)/today.tsx"`; os outros sete arquivos de `src/features/today/` continuam por `git add`. |
| 53 (F4) | `git add src/features/review/useSaveReview.ts app/_layout.tsx` (com os outros) | `stage.sh 05-weekly-review src/features/review/useSaveReview.ts app/_layout.tsx`; o resto por `git add`, com a lista explícita. |
| 58 (F5) | `git add src/engine/types.ts` (com os outros) | `stage.sh 06-insight-profile src/engine/types.ts`; o resto por `git add`. |
| 63 (F5) | `git add` dos quatro arquivos de i18n | `stage.sh 06-insight-profile src/i18n/pt-BR.ts src/i18n/en.ts src/i18n/__tests__/engineKeys.test.ts src/i18n/__tests__/plurals.test.ts`. |
| 64 (F5) | `git add docs/ARCHITECTURE.md docs/PENDING.md` | `stage.sh 06-insight-profile docs/ARCHITECTURE.md docs/PENDING.md`. |
| 65 (F5) | `git add AGENTS.md` | `stage.sh 06-insight-profile AGENTS.md`. |

Os outros commits não mudam. Nenhum commit anterior adiciona uma pasta inteira que inclua arquivos novos da F6
(`src/features/onboarding/` e `src/features/today/` já estão em lista explícita; os arquivos de `src/data/mappers/`
entram um a um, sem a pasta).

### Commits da F6

Antes do commit 67: `git diff --cached --stat` vazio. Todos os arquivos da F6 entram pelo working tree com
`git add`, por cima dos commits anteriores.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 67 | `feat(engine): schedule daily reminders and rescue alerts at anchor times` | `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/errors.ts`, `src/engine/reminders/index.ts`, `src/engine/reminders/anchorTimes.ts`, `src/engine/reminders/rescue.ts`, `src/engine/reminders/schedule.ts`, `src/engine/__tests__/reminders.test.ts` |
| 68 | `feat(data): store anchor time overrides in settings` | `src/data/repositories/SettingsRepository.ts`, `src/data/mappers/anchorTimesMapper.ts`, `src/data/__tests__/anchorTimesMapper.test.ts`, `src/data/__tests__/SettingsRepository.test.ts` |
| 69 | `chore(config): add expo-notifications for local reminders` | `package.json`, `pnpm-lock.yaml`, `app.json` |
| 70 | `feat(app): add a notification scheduler port with expo and in-memory implementations` | `src/features/reminders/scheduler/types.ts`, `src/features/reminders/scheduler/ExpoNotificationScheduler.ts`, `src/features/reminders/scheduler/MemoryNotificationScheduler.ts`, `src/features/reminders/scheduler/index.ts`, `src/features/reminders/scheduler/index.web.ts` |
| 71 | `feat(app): sync reminders on boot, foreground and every plan, progress or language change` | `src/features/reminders/reminderRequests.ts`, `src/features/reminders/syncReminders.ts`, `src/features/reminders/useReminderSync.ts`, `src/features/app/localDate.ts`, `src/features/onboarding/questAction.ts`, `src/features/onboarding/usePlanText.ts`, `src/features/onboarding/useConfirmOnboarding.ts`, `src/features/today/useQuestActions.ts`, `src/features/review/useSaveReview.ts`, `src/features/settings/useLanguagePreference.ts`, `app/_layout.tsx` |
| 72 | `feat(app): add reminder permission and anchor times to settings` | `src/features/reminders/useReminderSettings.ts`, `src/features/reminders/ReminderPermissionCard.tsx`, `src/features/reminders/AnchorTimeList.tsx`, `app/settings.tsx` |
| 73 | `feat(i18n): add reminder settings and notification texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/__tests__/plurals.test.ts`, `src/i18n/__tests__/reminderTexts.test.ts` |
| 74 | `docs(docs): describe reminders in the architecture and add their pending item` | `docs/ARCHITECTURE.md`, `docs/PENDING.md` |
| 75 | `docs(claude): document the reminders engine module and the notification scheduler port` | `AGENTS.md` |
| 76 | `docs(features): reminders` | `docs/features/reminders/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Notas sobre o plano:

- O 67 junta os dois commits de motor do plano (§10.8, itens 1 e 2): `constants.ts`, `types.ts` e
  `reminders.test.ts` misturam horários das âncoras e agenda, e `git add -p` não roda no Bash dos agents.
- `config` fica entre `data` e `app` porque o 70 importa `expo-notifications`.
- O 73 leva o `reminderTexts.test.ts`, criado pelo `/test`: ele cobre os textos das notificações, que só ficam
  completos com as chaves desse commit.
- Do 67 ao 72 o `tsc` acusa o `Record<EngineErrorCode, true>` do `engineKeys.test.ts` sem o código novo, e o código
  usa chaves que só chegam no 73. É a ordem por camada adotada desde o épico; o `tsc` passa no topo da pilha.
- Arquivos que esta revisão alterou e o commit de cada um: `syncReminders.ts` no 71; `useReminderSettings.ts` e
  `AnchorTimeList.tsx` no 72; `docs/ARCHITECTURE.md` e `docs/PENDING.md` no 74; `review/review.md` e `STATE.md`
  no 76.
- Depois do merge, `pnpm install` (dependência nova). Está na P9.
- Antes do 76, varrer `docs/features/reminders/` por dado sensível. O plano e o handoff só têm dados fictícios
  (respostas de questionário de teste, horários de exemplo, SQL de recuo de datas); nenhum token, senha ou dado de
  saúde real.

Commits realizados: _(o orquestrador preenche)_
