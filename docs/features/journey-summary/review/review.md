# Review: journey-summary

Revisão de uma rodada autônoma do `/cycle` (2026-11-11), sem o usuário na tela. Escopo: o diff da feature (plano em
`analyze/plan.md`, handoff em `develop/handoff.md`, ids `JS-*`). A `onboarding-language-toggle`, a
`questionnaire-v2` e a `engine-baseline-frequency` estão no mesmo working tree e já têm revisão própria; não revisei
de novo o que é delas, só separei os hunks dos arquivos que as quatro dividem. Li o código, apliquei o
`docs/review-checklist.md`, rodei o `/code-review` nos arquivos da feature e os gates estáticos. O app não subiu e a
suíte não rodou nesta etapa.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/iphone-app-setup` (não protegida, sem upstream; remoto `origin` configurado) |
| Regex do padrão | **inválida** (fora de `<project>/<type>/<title>`) |
| Ação | nenhuma, por instrução do orquestrador: a branch acumula as features da rodada e o usuário decide o nome no fim |
| Nome proposto | `feat/onboarding-journey` (regex OK) |
| Base | `main` (HEAD em `f1582d0`) |
| Índice | só os 9 renames da auditoria do backlog (`git diff --cached --stat`: 9 arquivos, 0 linhas); esta revisão não mexeu nele |

## Revisão — journey-summary

### 🔴 Bloqueante
- Nenhum.

### 🟡 Atenção
- `src/features/onboarding/usePlanDraft.ts:80` (antes da correção) — o rascunho limitava o Dia 1 escolhido pela
  data em que as entradas foram carregadas (`inputs.planner.startDate`), e o `useJourneySummary` limita pelo dia
  corrente (`useCurrentDate`). Depois da meia-noite, com o onboarding aberto, as duas janelas divergiam: escolher a
  última opção no resumo e voltar ao `if-then` mostrava a semana 1 a partir de outro dia, e quests só de dias úteis
  caíam em dias diferentes dos do resumo e do programa gravado. **Corrigido**: o `usePlanDraft` passou a usar o
  `useCurrentDate` (`usePlanDraft.ts:102`), o mesmo "hoje" do resumo e do `useConfirmOnboarding`.
- `src/engine/constants.ts` (`START_DATE_MAX_DAYS_AHEAD = 14`) e o comportamento antes do Dia 1 (R6) — a origem é
  a decisão do usuário registrada em `specs/journey-summary.md` § Origem, com texto proposto ao `PRODUCT-SPEC.md`
  ainda não aprovado (JS-Q1). O plano marca as duas como provisórias. Registrado, sem remover nada.
- Planos de commit das três features anteriores: escritos antes desta feature existir, eles mandam levar inteiros
  arquivos onde agora há hunks da `journey-summary` (`types.ts`, `constants.ts`, `planner/index.ts`,
  `progression.test.ts`, `state/onboarding.ts`, i18n, `docs/PENDING.md`). E a instrução do commit `feat(i18n)` da
  toggle ("aceitar só o último hunk") ficou errada: o último hunk agora é o do `journeySummary`. As instruções novas
  estão no plano de commits abaixo.

### 🟢 Sugestão / nit
- `app/(tabs)/today.tsx:85` — o aviso "Começa em N dias" e a lista do Dia 1 só aparecem com a Hoje no dia de hoje.
  Ao avançar para um dia entre hoje e o Dia 1, a tela mostra "Nenhuma quest neste dia." sem dizer que o programa
  ainda não começou. O plano (JS-D7) só pede a Hoje; não mudei. Decisão 3.
- `src/features/onboarding/useJourneySummary.ts:61` — o "Tentar de novo" do erro só limpa a data. Se o erro não
  vier da data, o botão não muda nada. Na prática o `usePlanDraft` compõe o mesmo plano antes e cai no próprio
  erro (que limpa a seleção), então o caso é improvável. Decisão 4.
- `src/engine/planner/journey.ts:19`, `src/engine/insight/attributes.ts:8` — `FIRST_WEEK = 1` local, como já
  existe em `src/data/repositories/ProgramRepository.ts:29`. São três cópias do mesmo nome; juntar em
  `constants.ts` fica para uma limpeza fora desta feature.
- `src/engine/planner/journey.ts:45` — `programFromPlan` repete os valores que o `insertProgram` grava (quest
  `active`, `origin: "plan"`, `streakContract: null`). Se a gravação mudar, a projeção do resumo deixa de bater com
  a do Insight. O teste de R5 compara com a cópia dos builders, então pega a divergência só se os builders
  acompanharem a gravação.
- Cada troca de data compõe o plano duas vezes (`usePlanDraft` e `journeySummary`), e o `useTodayQuests.ts:69`
  monta o quadro do Dia 1 mesmo quando o dia selecionado não é hoje. Custo pequeno; fica.
- `src/features/today/NotStartedNotice.tsx:6` — `DATE_FORMAT` repete o `SHORT_DATE_FORMAT` de
  `src/features/onboarding/journeyDates.ts`. Importar da feature de onboarding na Hoje seria pior; fica.
- `programSummary` devolve a fase `foundation` antes do Dia 1 (`programPhase` com dia ≤ 0). Só a Hoje usa a fase, e
  ela já filtra por `startsIn === 0` (`today.tsx:189`). O Perfil continua "Dia 1 de 66" antes do início (JS-Q6).
- `src/features/onboarding/StartDatePicker.tsx:23` — o parâmetro `format` escondia a própria função `format`.
  **Corrigido** (virou `options`).
- `src/engine/__tests__/journey.test.ts` — `66` e `7` soltos no teste de R5 e no das 7 datas. **Corrigido** para
  `PROGRAM_DAYS` e `DAYS_PER_WEEK`.

### ✅ OK
- `composePlan` em `planner/compose.ts`: comparei com a versão de `main`. A única diferença é o
  `currentTrainingDays`/`trainingDays` da `engine-baseline-frequency`; o resto é idêntico, e `substituteFor` veio
  junto. Não há ciclo: `journey.ts` importa `compose.ts`, e `index.ts` reexporta os dois.
- Motor puro: `journey.ts`, `weeks.ts` e `insight/attributes.ts` recebem `today`/`startDate` como `LocalDate`,
  usam `addDays`/`daysBetween` e não chamam `Date`. `toLocalDate(new Date())` só existe na borda
  (`useCurrentDate`, `useConfirmOnboarding`).
- `clampStartDate` ajusta em vez de lançar erro (JS-D5); nenhum código de erro novo. A comparação de strings
  `YYYY-MM-DD` vale entre meses e anos.
- Projeção do Insight antes do Dia 1: `Math.max(FIRST_WEEK, programWeekOf(...))` escolhe a semana 1, e o
  `projectDay66Attributes` (`src/engine/xp/attributes.ts`) já começa a contar no início do programa quando
  `fromDate` é anterior. Não conta dias antes do Dia 1.
- Hoje antes do Dia 1: conclusão bloqueada por `dayAccess` → `outside`; aviso de fundação escondido; lembretes
  partem do maior entre hoje e o início (`src/engine/reminders/schedule.ts:73`); `getLatest` ordena por `id`
  (`ProgramRepository.ts:89`), então no refazer o programa novo vira o atual na hora (JS-D14).
- Encaixe da `milestones`: o resumo grava e só então chama `routeAfterOnboarding`; o `Contract` entra mudando só
  essa função.
- `plan-review.tsx` não grava mais; `planReview.confirm` saiu dos dois dicionários e não sobrou referência.
- i18n: chaves novas em pt-BR e en com a mesma árvore; textos próprios, nada da referência; `accessibilityLabel`
  traduzido no seletor (`radio`/`radiogroup`), nas datas e no radar.
- Mapper: `plannedQuestToWeekItem` delega para `plannedWeekItem`, com os mesmos seis campos.
- Sem migration, sem módulo nativo, sem token novo. Comentários dizem a regra, sem citar o fluxo.
- Corte mínimo da spec: os seis itens têm código. Os desvios (tipo `JourneySummary` sem `weekDates`/`week`,
  `WeekOneDays` no lugar de um `CalendarGrid` de uma linha, `usePlanDraft` com o Dia 1 escolhido) estão no handoff.
  O último é coerente: o `if-then` desenha a semana 1 por `draft.plan.startDate`, e sem ele os dias divergiriam do
  resumo.

### 👁 Verificar no `/test`
- T1 a T13 do plano e a lista do handoff (reload no resumo perde a data, `if-then` depois de voltar do resumo,
  iPhone SE, leitor de tela das duas datas).
- Virada de dia com o onboarding aberto, depois da correção do `usePlanDraft` — repro: relógio às 23:59 no
  resumo, escolher a última opção, esperar a meia-noite (o `useCurrentDate` confere a cada 30 s), voltar ao
  `if-then` e comparar os dias da semana 1 com os do resumo; confirmar e ver que o Dia 1 gravado é o mostrado.
- Hoje antes do Dia 1 — repro: confirmar com início em 3 dias; conferir o cabeçalho (streak 0, sem botão de
  energia), que a folha de energia não abre sozinha, e avançar dia a dia: os dias entre hoje e o Dia 1 mostram
  "Nenhuma quest neste dia." e o Dia 1 mostra o plano previsto.
- Detalhe da quest aberto pela lista do Dia 1 (data futura) — repro: tocar numa quest da lista; a tela abre sem
  erro e sem botão de concluir.
- Insight e Perfil antes do Dia 1 — repro: depois de T6, abrir as duas abas; o radar tem a projeção tracejada e o
  Perfil mostra "Dia 1 de 66" (JS-Q6), sem quebra.
- Seletor com a data no fim da fileira — repro: escolher hoje + 14, ir à revisão do plano e voltar; ver se a opção
  marcada aparece sem rolar (o `ScrollView` volta ao começo).
- Rótulo das opções em en ("12 Thu") e em pt-BR ("qui., 12").

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `src/features/onboarding/usePlanDraft.ts` | o rascunho limita o Dia 1 pelo `useCurrentDate`, não pela data em que as entradas foram carregadas |
| `src/features/onboarding/StartDatePicker.tsx` | parâmetro `format` renomeado para `options` |
| `src/engine/__tests__/journey.test.ts` | `PROGRAM_DAYS` e `DAYS_PER_WEEK` no lugar de `66` e `7` |
| `docs/PENDING.md` | JS-P1 copiada para "Aberto", num hunk separado dos da `questionnaire-v2` e da `engine-baseline-frequency` |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `composePlan` (movido) | `planner/index.ts` (`buildPlan`, reexport), `journey.ts`, `usePlanDraft`, `useConfirmOnboarding`, testes do planner |
| `JourneySummary` (tipo novo) | `journey.ts`, `useJourneySummary`, `journey-summary.tsx` |
| `daysUntilStart` | `useTodayQuests`, `progression.test.ts` |
| `attributeInsight` (muda só antes do Dia 1) | `useInsight`, `insight.test.ts`, `journey.test.ts` |
| `plannedQuestToWeekItem` | `ProgramRepository.insertProgram` (mesma saída) |
| `useOnboardingSession` (`startDate`) | `useJourneySummary`, `usePlanDraft`; `reset()` chamado pelo `_layout` do onboarding e por `afterDataReplaced` |
| `ConfirmOnboarding.confirm` (3º parâmetro) | só `journey-summary.tsx` |
| `attributeScale` (extraída) | `useInsight`, `useJourneySummary` |
| `TodayData.startsIn`/`firstDay` | `app/(tabs)/today.tsx` |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| R1 a R7 e `plannedWeekItem` | fechada: 12 testes em `journey.test.ts`, 5 em `progression.test.ts`, 1 em `insight.test.ts` |
| Hooks `useJourneySummary`/`usePlanDraft` (data escolhida, virada de dia) | fora de escopo: telas e hooks não têm teste unitário na v1; vai para o `/test` |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem (pendência aberta) |

## Decisões em aberto

1. **Nome da branch.** Proposto `feat/onboarding-journey`. Fica com o orquestrador, no fim da rodada.
2. **JS-Q1 a JS-Q8.** Seguem como no plano. A principal é a JS-Q1 (aprovar o texto do `PRODUCT-SPEC.md` com a janela
   de 14 dias e o "antes do Dia 1 nada conta"). Recomendação: aprovar.
3. **Aviso nos dias entre hoje e o Dia 1.** Hoje só o dia de hoje mostra o aviso. Recomendação: mostrar também nesses
   dias (`selected.date < data.bounds.start` no lugar de `isToday` em `today.tsx:85`). Pequeno, mas muda o que a tela
   mostra, então não apliquei.
4. **"Tentar de novo" do resumo.** Recomendação: manter só a limpeza da data; limpar a seleção junto apagaria as
   trocas feitas na revisão.
5. **Ordem dos commits compartilhados.** O `composePlan` movido carrega o `trainingDays` da
   `engine-baseline-frequency`; separar exigiria editar hunk à mão. Recomendação: o `compose.ts` entra no commit 2
   da baseline. E o commit `docs(docs)` do `SCREENS.md`, que já leva as linhas desta feature, passa para depois dos
   commits de código dela.
6. **Ids locais.** O plano previa renumerar `JS-*` para a série global. As revisões anteriores da rodada mantiveram
   os ids locais (`BF-*`, `QV-*`), e o `docs/PENDING.md` não usa id. Recomendação: manter.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 405 files. No fixes applied.` e 1 info (o `indexOf` de `upgrade.ts:25`, da `questionnaire-v2`) |
| `pnpm typecheck` | saída 0, sem erro (depois das correções) |
| `pnpm test` | não rodado (é do `/test`); o handoff registrou 1351 passando antes da revisão |

## Rodada 2 (depois da rodada 1 do `/test`)

O `/test` voltou com dois ❌ nesta feature. Os dois foram corrigidos no código; a passada no navegador fica para a
re-verificação.

| Item | Causa | Correção | Medição |
|------|-------|----------|---------|
| V3. A opção marcada no fim do seletor fica fora da tela ao voltar da revisão do plano | o `StartDatePicker` montava a fileira sempre no começo; com hoje + 14 escolhido, o rádio marcado ficava em x 1252 numa janela de 390 | o seletor guarda a largura da fileira e a posição da opção marcada (`onLayout`) e, uma vez por montagem, rola até deixá-la no meio (`centeredOffset`, novo, em `src/features/onboarding/centeredOffset.ts`). Os toques seguintes não mexem na rolagem | `centeredOffset.test.ts` (2 testes: a opção do fim fica centralizada, a do começo não rola). A rolagem em si é do `/test` |
| V4. Ponto final duplo no aviso da Hoje em pt-BR ("26 de jan..") | `today.notStarted.body` punha "." logo depois de `{{end}}`, e o formato curto do pt-BR termina em "." em todo mês abreviado, menos maio | a frase passou a pôr as datas entre parênteses: "Vai do Dia 1 ({{start}}) ao Dia {{day}} ({{end}}). Até lá, …", e o mesmo desenho em en ("Runs from Day 1 (…) to Day {{day}} (…). Until then, …") | `notStartedTexts.test.ts` formata as datas com o mesmo formato da Hoje e confere que o texto tem "26 de jan." e nenhum "..", nos dois idiomas |

**Decisão 3 (aviso nos dias entre hoje e o Dia 1).** Fica como está. O `/test` viu nesses dias "Este dia está fora do
programa." e "Nenhuma quest neste dia.", o que já diz o essencial, e o aviso com a lista do Dia 1 continua na Hoje.

Arquivos novos desta rodada: `src/features/onboarding/centeredOffset.ts`,
`src/features/onboarding/__tests__/centeredOffset.test.ts` e `src/i18n/__tests__/notStartedTexts.test.ts`. Entraram
nos commits 12 e 17 do plano da rodada em `docs/features/milestones/review/review.md`, que substitui o plano desta
página.

Gates da rodada 2: `pnpm check` sem erro (`Checked 420 files`, o mesmo info de `upgrade.ts:25`); `pnpm typecheck`
limpo; `pnpm exec vitest run src/i18n src/features/onboarding` com 75 testes passando, paridade incluída.

Re-verificar no `/test`:
- V3: resumo, escolher hoje + 14, "voltar" do navegador até a revisão do plano, "Continue". O rádio marcado tem de
  aparecer dentro da janela sem rolar (x entre 0 e 390 no viewport de 390, e o mesmo no iPhone SE). Depois, tocar
  em outra opção visível: a fileira não pode pular.
- V4: início futuro, Hoje em pt-BR e en. O aviso diz "Vai do Dia 1 (dom., 22 de nov.) ao Dia 66 (ter., 26 de jan.).
  Até lá, …" sem ponto duplo, e a versão en equivalente.
- Leitor de tela do seletor: cada opção virou filha de uma `View` própria; conferir que as 15 continuam anunciadas
  como rádio dentro do grupo "Quando começar".

## Plano de commits

Ordem da rodada: os planos da `onboarding-language-toggle`, da `questionnaire-v2` e da `engine-baseline-frequency`
valem, com os ajustes abaixo. Antes do primeiro commit, `git diff --cached --stat` tem de sair vazio (os 9 renames
vão para o commit `docs(specs)` deles ou saem do índice com `git restore --staged`).

**Ajustes nos commits já planejados** (para que não levem hunks desta feature):

- Toggle, commit 3 `feat(i18n)`: em `pt-BR.ts` e `en.ts`, aceitar só o hunk `language: { … }` (`@@ -899` em pt-BR,
  `@@ -900` em en), que agora é o **penúltimo**. O último é o do `journeySummary`.
- Baseline, commit 1:
  - `src/engine/types.ts`: recusar também o hunk `@@ -284,6 +294,18 @@ export interface Plan` (`JourneySummary`).
  - `src/engine/constants.ts`: `git add -p`; no hunk `@@ -120,7 +126,25`, `s` e recusar o pedaço do
    `START_DATE_MAX_DAYS_AHEAD`.
- Baseline, commit 2:
  - somar `src/engine/planner/compose.ts`, inteiro (decisão 5);
  - `src/engine/planner/index.ts`: `git add -p`; no segundo hunk, `s` e recusar só o pedaço
    `export { clampStartDate, … } from "./journey"`.
- Baseline, commit 3: `src/engine/__tests__/progression.test.ts` com `git add -p`, recusando os três hunks de
  import (`@@ -6,8`, `@@ -16,6`, `@@ -36,6`) e o último (`@@ -1275,3`, "antes do Dia 1 (R6)").
- Baseline, commit 6: `src/state/onboarding.ts` com `git add -p`, aceitando o hunk 1 (imports e `source`) e
  recusando o hunk 2 (`startDate`). O `LocalDate` do import fica sem uso até o commit J5; o `tsc` não reclama.
- Baseline, commit 9 `feat(i18n)`: em `pt-BR.ts` e `en.ts`, recusar o primeiro hunk (`today.notStarted`, `@@ -63`
  em pt-BR, `@@ -65` em en) e o último (`planReview.continue` e `journeySummary`).
- Baseline, commit 10 (`docs/PENDING.md`): `git add -p`, recusar o primeiro hunk (`@@ -304`, item "Conferir no
  iPhone o início no futuro").
- Baseline, commit 11 (`docs/SCREENS.md`): mover para depois do J7 (decisão 5). Mensagem sugerida:
  `docs(docs): update the onboarding rows and add the journey summary to the screen inventory`.

**Commits desta feature**, depois do commit 10 da baseline:

1. `feat(engine): add the start date window and the journey summary`
   - `src/engine/constants.ts` (o que sobrou)
   - `src/engine/types.ts` (o que sobrou)
   - `src/engine/planner/journey.ts`
   - `src/engine/planner/index.ts` (o que sobrou)
   - `src/engine/__tests__/journey.test.ts`
2. `feat(engine): count the days left before Day 1`
   - `src/engine/progression/weeks.ts`
   - `src/engine/progression/index.ts`
   - `src/engine/__tests__/progression.test.ts` (o que sobrou)
3. `fix(engine): project Day 66 from week 1 before the program starts`
   - `src/engine/insight/attributes.ts`
   - `src/engine/__tests__/insight.test.ts`
4. `refactor(data): build the week 1 item with the engine helper`
   - `src/data/mappers/programMapper.ts`
5. `feat(app): pick Day 1 in a journey summary before saving the program`
   - `src/state/onboarding.ts` (o que sobrou)
   - `src/features/onboarding/useJourneySummary.ts`
   - `src/features/onboarding/useConfirmOnboarding.ts`
   - `src/features/onboarding/usePlanDraft.ts`
   - `src/features/onboarding/StartDatePicker.tsx`
   - `src/features/onboarding/WeekOneCard.tsx`
   - `src/features/onboarding/JourneyAttributesCard.tsx`
   - `src/features/onboarding/journeyDates.ts`
   - `src/features/onboarding/centeredOffset.ts`, `src/features/onboarding/__tests__/centeredOffset.test.ts`
   - `src/features/insight/attributeScale.ts`
   - `src/features/insight/useInsight.ts`
   - `app/(onboarding)/journey-summary.tsx`
   - `app/(onboarding)/plan-review.tsx`
6. `feat(app): show when the program starts on Today`
   - `src/features/today/useTodayQuests.ts`
   - `src/features/today/NotStartedNotice.tsx`
   - `app/(tabs)/today.tsx`
7. `feat(i18n): add the journey summary and not-started texts`
   - `src/i18n/pt-BR.ts` (o que sobrou)
   - `src/i18n/en.ts` (o que sobrou)
   - `src/i18n/__tests__/notStartedTexts.test.ts`
8. Commit 11 da baseline (`docs/SCREENS.md`, compartilhado), movido para cá.
9. `docs(docs): add the start date manual check to PENDING`
   - `docs/PENDING.md` (o que sobrou)
10. Commits 12 e 13 da baseline (`docs(features)` da `questionnaire-v2` e da `engine-baseline-frequency`).
11. `docs(features): journey-summary`
    - `docs/features/journey-summary/STATE.md`
    - `docs/features/journey-summary/analyze/plan.md`
    - `docs/features/journey-summary/develop/handoff.md`
    - `docs/features/journey-summary/review/review.md`

    Varredura feita: nenhum token, senha ou dado de saúde real; as datas são fictícias.

Fora desta feature: `specs/journey-summary.md` (nova, não rastreada) vai no bloco `docs(specs)` da rodada, junto com
o `specs/BACKLOG.md`.

Commits realizados: _(o orquestrador preenche)_

Título de PR sugerido (se sair sozinha): `feat(app): pick the start date in a journey summary at the end of the
onboarding`.
