# Revisão: insight-profile (F5, Insight e Perfil)

Revisão feita em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Escopo: só o diff da F5.
Os arquivos que o épico, a F2, a F3 ou a F4 já tinham mudado foram comparados com
`.context/checkpoints/05-weekly-review/files/` (estado antes da F5); os outros, com o `HEAD`. Resultado: 10
arquivos do checkpoint alterados pela F5 (a mesma lista do handoff), 2 arquivos commitados alterados
(`app/(tabs)/insight.tsx` e `app/(tabs)/profile.tsx`) e 21 arquivos novos (18 de código e os 3 artefatos da
feature). Nada em `src/data` nem em `src/health`.

Não rodei app, `agent-browser` nem a suíte inteira. Os gates medidos aqui são `pnpm check`, `pnpm typecheck` e,
depois da decisão D1, os dois arquivos de teste que esta revisão mudou ou criou.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/insight-profile`. A F5 toca engine, ui, app e i18n; com várias camadas a regra manda omitir o `project`. `app/feat/insight-profile` também passa, se preferir marcar a camada principal. |
| Base | A branch da F4 (`feat/weekly-review`), empilhada sobre a F3, a F2 e o épico. Se a F4 já estiver em `main` quando os commits forem feitos, sai de `main`. |
| Regex | `feat/insight-profile`: OK. `app/feat/insight-profile`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(app): add insight charts and the profile overview`. Há remoto (`origin`, GitHub); o
push só acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `app/(tabs)/insight.tsx:43` (antes da correção) | `data.calendar(selected)` rodava `questCalendar` durante o render. Um `EngineError` ali não passava pelo estado `error` do hook (sem `BootError`, a aba quebrava), e a varredura dos 66 dias se repetia a cada render. | Corrigido: os calendários de todas as quests são calculados em `loadInsight`, dentro da promessa (`useInsight.ts:67`), e a tela só lê o mapa (`insight.tsx:31`). |
| `src/features/insight/RateList.tsx:74` | `importantForAccessibility="no-hide-descendants"` só vale no Android e na web. No VoiceOver do iPhone o rótulo e o valor da linha seriam lidos de novo, além do `accessibilityLabel` da `ProgressBar`. | Corrigido: `aria-hidden` no cabeçalho da linha, como o `CalendarGrid.tsx:43` já faz. |
| `src/engine/insight/calendar.ts:15` (antes da correção) | `future` vinha antes de `off` em `statusOf`. Uma quest graduada, pausada ou removida mostrava os dias depois de hoje como "Ainda não chegou", embora não vá mais ser agendada. O plano se contradizia: a R178 definia essa ordem e o critério T9 esperava "sem a quest" depois do Dia 14. | Corrigido por decisão do orquestrador (D1): quest fora de `active` fica `off` em todo dia depois de `status_since`, inclusive os futuros (`calendar.ts:23`). Dia com conclusão continua `done`. Três testes novos (`insight.test.ts:351`, `:368`, `:384`). |

### 🟢 Sugestão

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `src/features/insight/useInsightText.ts:18`, `src/features/profile/FormedHabitList.tsx:9` | `calendarDate` é a terceira cópia do mesmo conversor `LocalDate` → `Date` (`DayNavigator.tsx:26`, `useReviewText.ts:26`), e o Perfil importa o helper de dentro de um hook do Insight. | Mantido. Juntar em `src/features/app/localDate.ts` mexe em arquivos da F3 e da F4; fica para um `refactor(app)` separado. |
| `src/features/insight/useInsight.ts:77`, `src/features/profile/useProfileOverview.ts:52` | O padrão "só a última leitura vale" + `useFocusEffect` + `retry` agora existe em quatro hooks. | Mantido, fora da tarefa. |
| `src/engine/insight/attributes.ts:28` | Sem semana em vigor (hoje antes do `startDate`, relógio do aparelho atrasado), a projeção cai para `current` e a tela mostra "Dia 66: X" igual ao atual. | Mantido. Caso raro; o banco sempre tem a semana 1 depois do onboarding. |
| `src/ui/components/RadarChart.tsx:118` | O polígono principal usa `strokeWidth={2}` literal (linha da F2), e a amostra "Hoje" da legenda usa `RADAR_LAYER_STROKE_WIDTH`. Hoje os dois valem 2. | Mantido, para não mexer no desenho da F2. |
| `src/features/insight/useInsightText.ts:101`, `:105` | Os resumos de acessibilidade dos radares são unidos com `", "` fixo. | Mantido: mesmo padrão do `app/(onboarding)/result.tsx:47`, e a pontuação serve aos dois idiomas. |
| `src/engine/insight/rates.ts:52`, `calendar.ts:14` | `isDoneOn` percorre todas as conclusões a cada dia e quest. No fim do programa são algumas centenas de milhares de comparações por leitura. | Mantido. Um `Set` por chamada resolve se o `/test` notar demora. |
| Plano de commits | `types.ts`, `tokens.ts` e os dicionários juntam trechos de funcionalidades diferentes, e `git add -p` não roda no Bash dos agents. | Um commit só para o motor; a forma `_zero` da Hoje entra no commit de i18n da F5 (ver o plano). |

### ✅ OK

- Motor puro: `src/engine/insight/*` só importa do motor; nenhum `Date.now()`, `new Date()` ou `Math.random()`.
  `today` chega do `useCurrentDate`.
- R173 conta só dias encerrados: `lastClosedDay` (`rates.ts:26`) vai até ontem e corta no Dia 66. No Dia 1 não há
  semana; no Dia 67 nenhuma semana fica `inProgress` (`weekLastDay >= today`, `rates.ts:67`).
- Semanas puladas e quests fora do ar: a conta usa `scheduledOn` (`day.ts:58`), que aplica `weekInForce` e
  `isQuestLiveOn`. A graduada conta até o dia da graduação, inclusive.
- Achado do `/code-review` sobre quest flexível (a revisão aceita qualquer dia da semana em `questWeekRate`, o
  Insight só os dias sugeridos): não procede na prática. A Hoje só mostra a flexível nos dias sugeridos (D97 e Q60
  da F3), então não existe conclusão fora deles. O plano escolheu essa conta (D152) e o teste "quest flexível conta
  só os dias sugeridos" a fixa.
- Escala do radar dos atributos: `attributeScale` (`useInsight.ts:41`) considera Dia 1, hoje e projeção, arredonda
  para cima em múltiplos de `CHART_SCALE_STEP` e nunca fica abaixo de 10.
- `RadarChart` sem `layers` desenha o mesmo que na F2. A única mudança fora das camadas é a chave dos anéis, agora
  pela posição (`RadarChart.tsx:67`); o comentário explica o porquê sem citar o fluxo. `result.tsx` não mudou.
- `_zero` no i18next 27: com `count === 0` a busca empilha `<chave>_zero` por último e lê a pilha de trás para
  frente (`node_modules/i18next/dist/esm/i18next.js:819`, `:845`, `:864`), então `_zero` vence. Resultado:
  pt-BR 0 "0 dias" e "0 seguidas", 1 "1 dia" e "1 seguida", n no plural; en 0 "0 days" e "0 in a row". Vale para
  `today.header.streakValue` (`TodayHeader.tsx:47`), `today.quest.streak` (`useQuestText.ts:50`) e
  `profile.streak.value` (`ProfileStats.tsx:41`).
- Erro de leitura cai em `errors.UNKNOWN`: aceitável. É o mesmo comportamento da Hoje e da revisão
  (`toErrorCode.ts:5`). Embrulhar o erro cru do SQLite exigiria mexer em todos os repositórios de `src/data`, que a
  F5 não toca.
- Tokens: nenhum hex fora de `tokens.ts`; as constantes visuais novas estão lá.
- i18n: todas as chaves novas existem nos dois idiomas, com as mesmas interpolações; `engineKeys.test.ts` cobre a
  legenda de todo `CALENDAR_DAY_STATUSES`.
- Acessibilidade: radares com `accessibilityRole="image"` e rótulo com os valores; cada linha do calendário é um
  elemento com "Semana N: feitas X, não feitas Y"; o cabeçalho dos dias da semana fica escondido; chips com
  `role=radio` e `aria-checked`; cada hábito formado tem rótulo próprio.
- Comentários: nenhum cita plano, handoff, decisão ou etapa do fluxo.
- Dados: nenhuma migration, nenhuma mudança em `src/data`.
- `docs/PENDING.md`: P8 gravada com o texto da §10.10; o "quando" das skills de design passou para antes da F7; P1
  continua aberta.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/insight/useInsight.ts:29`, `:67` | `calendar(questId)` virou `calendars`, um `ReadonlyMap` calculado em `loadInsight` para todas as quests do programa. |
| `app/(tabs)/insight.tsx:31`, `:39` | A tela lê o calendário do mapa e só mostra o histórico quando há quest e calendário. |
| `src/features/insight/RateList.tsx:74` | `aria-hidden` no cabeçalho de cada linha de taxa. |
| `src/engine/insight/calendar.ts:21`, `:23`, `:34` | `statusOf` recebe a quest e devolve `off` para qualquer dia depois de `status_since` de uma quest que não está `active`, antes de olhar se o dia é futuro (D1). |
| `src/engine/__tests__/insight.test.ts:351`, `:368`, `:384` | R178: graduada sem a quest nos dias futuros; pausada e removida idem, com os dias até `status_since` como não feitos; quest ativa continua com dias futuros. |
| `src/i18n/__tests__/plurals.test.ts` (novo) | `count` 0, 1 e 2 nas três chaves de sequência, em pt-BR e en, com uma instância real do `i18next`. |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `src/engine/types.ts` (só acréscimos) | Os arquivos novos de `src/engine/insight`, `src/features/insight`, `src/features/profile`; `CALENDAR_DAY_STATUSES` também em `engineKeys.test.ts`. Nenhum tipo existente mudou. |
| `RadarChart` (`layers` opcional, chave dos anéis) | `app/(onboarding)/result.tsx` (F2, sem mudança), `PillarRadarCard.tsx`, `AttributeCard.tsx`. |
| `src/ui/index.ts` (`export * from CalendarGrid`) | Barril; o `tsc` passou, então nenhum nome colide. |
| `src/ui/tokens.ts` (7 constantes novas) | Só código da F5. |
| `today.header.streakValue_zero`, `today.quest.streak_zero` | `TodayHeader.tsx:47` e `useQuestText.ts:50` (F3): com sequência 0, o pt-BR passa de "0 dia" e "0 seguida" para "0 dias" e "0 seguidas". |
| `loadProgramState` (F3, sem mudança) | Agora também `useInsight.ts` e `useProfileOverview.ts`. |
| `questCalendar` (regra de dias futuros, D1) | Só `useInsight.ts:67`. Taxas, atributos, streaks e a Hoje não usam `statusOf`. |

## O que a suíte precisa reconfirmar

A D1 mudou o motor (`calendar.ts`). Medi aqui `insight.test.ts` (34 testes, 31 de antes e 3 novos) e o
`plurals.test.ts` novo (2 testes): 36 passando. Nenhum outro módulo chama `questCalendar`, mas o `/test` roda a
suíte inteira e confirma o total: 832 do handoff mais 5 desta revisão, 837.

## Verificar no `/test`

Os critérios T1 a T20 do plano continuam sem medição. Além deles, com prioridade:

- **T8 e T20 depois da correção do calendário.** Trocar de quest pelos chips, inclusive em toques rápidos: a grade
  muda na hora e nenhuma leitura nova acontece (o mapa já vem pronto). Concluir uma quest na Hoje e voltar ao
  Insight: a célula de hoje dessa quest fica cheia (o foco recarrega o mapa).
- **T9 com a D1.** Com o `UPDATE` de graduação no Dia 22: todo dia depois do Dia 14 sem conclusão fica "Sem a
  quest", inclusive os dias 23 a 66, e nenhuma célula da água fica "Hoje" ou "Ainda não chegou". Os dias da semana
  3 com conclusão semeada continuam "Feita" (ressalva do handoff).
- **T13.** `ALTER TABLE profiles RENAME TO profiles_off;` e recarregar: as duas abas mostram "Algo deu errado." com
  "Tentar de novo"; restaurar o nome e tocar no botão carrega a tela.
- **T18 na web.** Em cada linha de taxa, a árvore de acessibilidade tem só a `progressbar` com o rótulo
  ("Semana 2: 16 de 23 feitas, 69%"); o rótulo e o valor visíveis ficam fora (`aria-hidden`). O VoiceOver é 🔒
  (P8).
- **T14 e T5.** pt-BR com sequência 0: "0 dias" no Perfil e no cabeçalho da Hoje, "0 seguidas" no card da quest;
  com 1, "1 dia" e "1 seguida". En com 0: "0 days" e "0 in a row".
- **T12.** Com as semanas semeadas, a linha tracejada não encosta para fora do anel externo, e o anel externo é um
  múltiplo de 10.
- **T15.** O radar do resultado do questionário continua com os mesmos anéis, foco em dourado e sem camadas.
- 🔒 no iPhone (P8): `_zero` no Hermes, tracejado no `react-native-svg` nativo, leitura das linhas de taxa no
  VoiceOver sem repetição.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Nenhum teste unitário resolvia `t(..., { count: 0 })` e conferia "0 dias" em pt-BR. A paridade só confere chaves e interpolações. | Fechada aqui, a pedido do orquestrador: `src/i18n/__tests__/plurals.test.ts`. |
| O teste "quest graduada fica sem a quest depois de status_since" não olhava os dias depois de hoje. | Fechada aqui com a D1: `insight.test.ts:351`, mais pausada e removida (`:368`) e o caso ativo (`:384`). |
| `attributeScale` e a montagem do mapa de calendários estão em hook, sem teste unitário. | Fora de escopo: o `AGENTS.md` deixa hooks e telas para o `/test` (T12, T8). |
| Projeção sem semana em vigor (`attributes.ts:28`). | Fora de escopo: caso de relógio atrasado, sem teste. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo: P1 aberta; a F5 não muda planner nem progressão. |

## Decisões em aberto

| # | Decisão | Recomendação |
|---|---------|--------------|
| D1 | Dias depois de hoje de uma quest graduada, pausada ou removida: "Ainda não chegou" (R178 do plano) ou "Sem a quest" (critério T9)? | Resolvida pelo orquestrador: "Sem a quest". Implementada em `calendar.ts:23`, com testes. A R178 passa a ser: `done` se há conclusão; senão `off` se a quest não está `active` e o dia é depois de `status_since`; senão `future`, `off`, `today` ou `missed` como antes. |
| D2 | Erro de leitura do SQLite aparece como `errors.UNKNOWN`. | Manter. É o comportamento da F3 e da F4; um código de leitura próprio deve ser decisão para todos os repositórios, numa spec própria. |
| D3 | `calendarDate` em três cópias e o padrão de carga em quatro hooks. | `refactor(app)` separado, depois do merge da F5. |
| Q67 a Q70 | Dois radares, só dias encerrados, pulada = não feita e mínima = feita, graduadas sem marcação diária. | Seguem como o plano adotou. |

## Para a próxima `/spec --sync`

Não editei `specs/`. A próxima sincronização deve:

- tirar de `specs/insight-profile.md` a frase de que a projeção do Dia 66 e a evolução dos atributos "ainda não
  existem" (existem desde a subtarefa 3 do épico, D148);
- registrar que o "radar de 7 eixos com a projeção" virou dois radares, pilares do Dia 1 e atributos com Dia 1,
  hoje e projeção (D149, Q67);
- marcar o corte mínimo como entregue depois do `/test` da F5 e mover a spec para
  `docs/features/insight-profile/spec.md`;
- levar para o backlog o que ficou fora: marcação diária das graduadas (Q70), estado "pulada" no calendário (Q69).

## Pendências manuais

`docs/PENDING.md` já tem a P8 ("Abrir Insight e Perfil no Expo Go") com o texto da §10.10, o "quando" das skills de
design em "antes da próxima tela nova (F7)" e a P1 aberta. Nada a acrescentar.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | Biome: "Checked 231 files … No fixes applied" antes da D1; "Checked 232 files … No fixes applied" depois (o arquivo a mais é o `plurals.test.ts`). |
| `pnpm typecheck` | `tsc --noEmit` sem erro, antes e depois das correções. |
| `pnpm exec vitest run src/engine/__tests__/insight.test.ts src/i18n/__tests__/plurals.test.ts` | 2 arquivos, 36 testes passando (liberado pelo orquestrador depois da D1). |
| `pnpm test` (suíte inteira) | Não rodado aqui (é do `/test`). |

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 58 a 66 vêm depois dos 57
anteriores (o plano mais recente está em `docs/features/weekly-review/review/review.md`).

### Correções nos commits anteriores

Dez arquivos que esses commits pegavam do working tree têm agora trechos da F5. Eles passam a entrar pelo
checkpoint da feature dona, com `bash .context/checkpoints/stage.sh <checkpoint> <arquivos>`. Conferido por hash:
`RadarChart.tsx` e `tokens.ts` são iguais nos checkpoints `03`, `04` e `05`; `src/ui/index.ts` e `AGENTS.md`, nos
checkpoints `04` e `05`.

| Commit | Antes | Agora |
|--------|-------|-------|
| 27 (F2) | `git add src/ui/components/RadarChart.tsx src/ui/tokens.ts` (com `ChoiceList.tsx` e `ScaleSelector.tsx`) | `stage.sh 03-onboarding-questionnaire src/ui/components/RadarChart.tsx src/ui/tokens.ts`. O `stage.sh 03-onboarding-questionnaire src/ui/index.ts` continua; `ChoiceList.tsx` e `ScaleSelector.tsx` continuam por `git add`. |
| 38 (F3) | `git add src/ui/index.ts` (com os outros) | `stage.sh 04-today-screen src/ui/index.ts`; o resto por `git add`. |
| 44 (F3) | `git add AGENTS.md` | `stage.sh 04-today-screen AGENTS.md`. |
| 46 (F4) | `git add src/engine/types.ts` (com os outros) | `stage.sh 05-weekly-review src/engine/types.ts`; o resto por `git add`. |
| 55 (F4) | `git add` dos três arquivos de i18n | `stage.sh 05-weekly-review src/i18n/pt-BR.ts src/i18n/en.ts src/i18n/__tests__/engineKeys.test.ts`. |
| 56 (F4) | `git add docs/ARCHITECTURE.md docs/PENDING.md` | `stage.sh 05-weekly-review docs/ARCHITECTURE.md docs/PENDING.md`. |

Os outros commits não mudam. Nenhum commit anterior adiciona uma pasta inteira que inclua arquivos novos da F5.

### Commits da F5

Antes do commit 58: `git diff --cached --stat` vazio. Todos os arquivos da F5 entram pelo working tree com
`git add`, por cima dos commits anteriores.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 58 | `feat(engine): add insight rates by week and pillar, quest calendar, attribute insight and formed habits` | `src/engine/types.ts`, `src/engine/insight/index.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/attributes.ts`, `src/engine/insight/formed.ts`, `src/engine/__tests__/insight.test.ts` |
| 59 | `feat(ui): add outline and dashed layers to the radar chart` | `src/ui/components/RadarChart.tsx`, `src/ui/tokens.ts` |
| 60 | `feat(ui): add calendar grid component` | `src/ui/components/CalendarGrid.tsx`, `src/ui/index.ts` |
| 61 | `feat(app): show pillars, attributes, completion rates and quest history on insight` | `src/features/insight/` (8 arquivos: `AttributeCard.tsx`, `ChartLegend.tsx`, `PillarRadarCard.tsx`, `QuestHistory.tsx`, `RateList.tsx`, `radarSize.ts`, `useInsight.ts`, `useInsightText.ts`), `app/(tabs)/insight.tsx` |
| 62 | `feat(app): show level, total xp, streak, reset type, focus and formed habits on profile` | `src/features/profile/` (3 arquivos: `FormedHabitList.tsx`, `ProfileStats.tsx`, `useProfileOverview.ts`), `app/(tabs)/profile.tsx` |
| 63 | `feat(i18n): add insight and profile texts and the zero form of streak counts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/__tests__/plurals.test.ts` |
| 64 | `docs(docs): add insight and profile to the architecture flow and pending items` | `docs/ARCHITECTURE.md`, `docs/PENDING.md` |
| 65 | `docs(claude): document the insight engine module and calendar grid` | `AGENTS.md` |
| 66 | `docs(features): insight-profile` | `docs/features/insight-profile/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Notas sobre o plano:

- O 58 junta as três funcionalidades do motor que o plano separava (§10.8, itens 1 a 3): os tipos estão todos no
  fim de `types.ts`, e `insight.test.ts` cobre R173 a R179 num arquivo só, importando pelo barril
  `insight/index.ts`.
- O 59 leva também os tokens do calendário e da legenda, porque `tokens.ts` não se divide sem `git add -p`. O
  corpo do commit pode citar a troca da chave dos anéis do radar (chave pela posição, para não repetir quando o
  raio é 0).
- O 63 junta `feat(i18n)` e o `fix(i18n)` da forma `_zero` (itens 8 e 9 do plano) pelo mesmo motivo. Sugestão de
  corpo: "Portuguese plural rules put 0 in the one category; the zero form makes it read 0 dias and 0 seguidas."
- Do 61 ao 62 o código usa chaves que só chegam no 63. É a ordem por camada adotada desde o épico; o `tsc` passa
  no topo da pilha.
- Arquivos que esta revisão alterou ou criou, e o commit de cada um: `src/engine/insight/calendar.ts` e
  `src/engine/__tests__/insight.test.ts` no 58; `src/features/insight/useInsight.ts`,
  `src/features/insight/RateList.tsx` e `app/(tabs)/insight.tsx` no 61; `src/i18n/__tests__/plurals.test.ts`
  (novo) no 63; `review/review.md` e `STATE.md` no 66. Os commits 59, 60, 62, 64 e 65 não mudam.
- O 58 pode citar no corpo a regra dos dias futuros: "A quest that left the plan shows no future days in its
  calendar."
- O 63 leva o teste do plural junto da forma `_zero` que ele cobre.
- Antes do 66, varrer `docs/features/insight-profile/` por dado sensível. O handoff e o plano só têm dados fictícios
  (respostas de questionário de teste, SQL de semeadura); nenhum token, senha ou dado de saúde real.

Commits realizados: _(o orquestrador preenche)_
