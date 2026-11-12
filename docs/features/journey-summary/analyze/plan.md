# Plano: journey-summary (resumo da jornada e data de início no fim do onboarding)

Spec: [`specs/journey-summary.md`](../../../../specs/journey-summary.md). Roadmap F2. Plano feito numa rodada
autônoma do `/cycle`, sem perguntas ao usuário. As decisões que dependiam dele estão em "Perguntas em aberto",
cada uma com a opção adotada.

**Numeração.** As features que entram antes desta na mesma branch (`onboarding-language-toggle`,
`questionnaire-v2`, `engine-baseline-frequency`) podem estar sendo planejadas ao mesmo tempo e ocupar os
próximos números da série global (D416+, Q149+, P26+). Para não colidir, este plano usa ids locais: `JS-D1`
(decisão), `JS-Q1` (pergunta) e `JS-P1` (pendência). O `/review` renumera para a série global, como já foi
feito com a Q129 da `onboarding-polish`.

## Etapa 1. Análise

### 1. Contexto

Hoje, confirmar a revisão do plano grava o programa com o Dia 1 em hoje
(`src/features/onboarding/useConfirmOnboarding.ts:33-34`) e sai do onboarding
(`app/(onboarding)/plan-review.tsx:31-38`). Quem termina o questionário às 23h de uma sexta começa o programa
naquela sexta, sem ver quando os 66 dias acabam, em que dias cada quest cai nem para onde os atributos vão.

Esta feature põe uma tela de resumo entre a revisão do plano e a saída do onboarding. Ela mostra a data do
Dia 1 e a do Dia 66, a semana 1 dia a dia e o radar dos atributos com a projeção do Dia 66, e deixa escolher o
Dia 1 entre hoje e 14 dias à frente. O programa só é gravado ao confirmar o resumo. Com o Dia 1 no futuro, a
Hoje mostra quando o programa começa, quantos dias faltam e as quests do Dia 1, só para leitura.

**Objetivos**

- Tela `JourneySummary` em `/journey-summary`, depois de `/plan-review`.
- Seletor de início em fileira com 15 dias (hoje até hoje + 14), sem passado.
- A troca da data recalcula na hora o Dia 66, os dias da semana 1 e a projeção.
- Gravação única ao confirmar o resumo, com a data escolhida.
- Estado "ainda não começou" na Hoje.
- O mesmo resumo no refazer do questionário.

**Corte mínimo** (o da spec, sem acréscimo de produto)

1. Resumo com Dia 1 e Dia 66.
2. Início de hoje a hoje + 14; trocar atualiza Dia 66 e semana 1.
3. "Sua semana 1": cada quest com "N×" e os 7 dias marcados, a partir do Dia 1.
4. Radar dos atributos do Dia 1 com a projeção do Dia 66 tracejada, pela regra do Insight.
5. Gravação só no resumo; voltar ao plano não perde nada.
6. Hoje antes do Dia 1: data de início, dias que faltam e as quests do Dia 1; nada conta.

**Fora de escopo** (da spec e desta análise)

- Projeção dos pilares no Dia 66 (não há regra no PRODUCT-SPEC).
- Curva por hábito até a semana 6 e a comparação "com o app × sem o app" (`KNOWLEDGE-BASE.md` § Números do app
  sem fonte).
- Bloco "Construído a partir das suas respostas".
- Data de início no passado.
- Escolha do início do ciclo 2 (`milestones`).
- A tela `Contract` e o compromisso de 70% (`milestones`). Este plano só deixa o encaixe pronto (§7.1).
- Perfil antes do Dia 1: continua mostrando "Dia 1 de 66" (`src/engine/insight/profile.ts:14` limita o dia a
  no mínimo 1). Ver JS-Q6.
- Qualquer texto, arte ou marca do app de referência.

**Camadas:** `engine` (funções do resumo, dias até o início, um ajuste na projeção do Insight), `data`
(opcional: o mapper passa a usar a função do motor, JS-D6), `app`/`features`/`state`, `i18n`, `docs`
(`SCREENS.md`). Sem `health`, sem `ui` novo (só componentes que já existem), sem migration.

**Roda no Expo Go?** Sim. Nenhuma dependência nova. O seletor é um `ScrollView` horizontal com `Chip`; nada de
date picker nativo.

**Dependências**

| Feature | Situação | O que esta usa |
|---------|----------|----------------|
| `onboarding-polish` | `done` (`docs/features/onboarding-polish/STATE.md`) | `routeAfterOnboarding` (`src/features/onboarding/afterOnboarding.ts`), `/reminders`, o fim do onboarding com `dismissAll` + `replace` |
| `insight-profile` | entregue (PR #2) | `projectDay66Attributes` (`src/engine/xp/attributes.ts:47`), `ChartLegend`/`LineSwatch`, `radarSize`, `attributeScale` |
| `onboarding-language-toggle`, `questionnaire-v2`, `engine-baseline-frequency` | entram antes, na mesma branch | Só o `PlannerInput` e o `composePlan` que elas deixarem. O resumo mostra o que o motor devolver; se a `engine-baseline-frequency` mudar a frequência da semana 1, o "N×" e os dias mudam sozinhos |
| `milestones` | depois desta | Põe `Contract` entre o resumo e os lembretes mudando só `routeAfterOnboarding` (§7.1) |

**Muda regra do motor?** Sim, duas: a janela de escolha do Dia 1 e o comportamento antes do Dia 1. Nenhuma está
no PRODUCT-SPEC ainda. Entram como constante provisória com o texto proposto em JS-Q1. O PRODUCT-SPEC e a KB
não são editados.

### 1.1 Fontes lidas

- `specs/journey-summary.md` (inteira) e `specs/research/life-reset-onboarding.md` § Depois do questionário e
  § Resumo final.
- `docs/PRODUCT-SPEC.md` § Questionário (telas finais, linhas 120-123), § Montagem do plano › Distribuição na
  semana (linhas 241-248), § XP › Atributos no Dia 1 e Projeção do Dia 66 (linhas 324-330), § Fases e Ciclo
  seguinte (linhas 277-283).
- `docs/KNOWLEDGE-BASE.md`: KB-8 (dias fixos na semana) é a única regra que esta feature toca, e não muda. Não
  há regra sobre a escolha do dia de início.
- `AGENTS.md`, `docs/feature-analysis-guide.md`, `docs/SCREENS.md` (com a diferença ainda não commitada que já
  lista `JourneySummary` e `NotStarted` como propostas), `.claude/cycle-policy.md`.
- `specs/engine-baseline-frequency.md` e `specs/milestones.md`, nos trechos que tocam o plano e o fim do
  onboarding.
- Código: `app/(onboarding)/plan-review.tsx`, `if-then.tsx`, `result.tsx`, `_layout.tsx`;
  `src/features/onboarding/useConfirmOnboarding.ts`, `useOnboardingInputs.ts`, `usePlanDraft.ts`,
  `afterOnboarding.ts`, `useOnboardingGate.ts`; `src/state/onboarding.ts`;
  `src/features/backup/useRedoQuestionnaire.ts`; `app/(tabs)/today.tsx`, `src/features/today/useTodayQuests.ts`,
  `useSelectedDate.ts`, `DayNavigator.tsx`, `TodayHeader.tsx`, `TodayQuestList.tsx`;
  `src/engine/planner/index.ts`, `schedule.ts`, `context.ts`; `src/engine/progression/access.ts`, `board.ts`,
  `weeks.ts`, `pending.ts`; `src/engine/xp/attributes.ts`, `summary.ts`, `streaks.ts`;
  `src/engine/insight/attributes.ts`, `profile.ts`, `consistency.ts`; `src/engine/reminders/schedule.ts`;
  `src/engine/backup/reminder.ts`; `src/data/repositories/ProgramRepository.ts`, `OnboardingRepository.ts`,
  `src/data/mappers/programMapper.ts`, `src/data/migrations/0003_program_plan.ts`;
  `src/features/insight/AttributeCard.tsx`, `useInsight.ts`, `ChartLegend.tsx`, `radarSize.ts`;
  `src/ui/components/Chip.tsx`, `CalendarGrid.tsx`, `HeroScreen.tsx`, `StatTile.tsx`, `Notice.tsx`,
  `RadarChart.tsx`.

**Referências não lidas.** Os quadros das gravações em `.context/ref/` (imagens). A transcrição da nota de
pesquisa basta para saber quais informações aparecem no resumo da referência. O visual vem dos tokens e dos
padrões do `SCREENS.md`, e nada é copiado.

**Artboard.** Não há artboard `JourneySummary` nem `NotStarted` em `docs/design/prototype/`. A direção visual
está em §7.3 (JS-D3, JS-Q2).

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| JS-D1 | Rota `app/(onboarding)/journey-summary.tsx` (`/journey-summary`), empilhada depois de `/plan-review` | Seção extra dentro da revisão do plano | A spec pede uma tela entre o plano e o fim. Dentro do grupo, o gate (`app/(onboarding)/_layout.tsx:16`) já trata primeiro uso e refazer. O nome segue o artboard do `SCREENS.md` |
| JS-D2 | A revisão do plano deixa de gravar: o botão vira "Continuar" e faz `router.push("/journey-summary")`. Quem grava é o resumo, pelo `useConfirmOnboarding` | Gravar na revisão e só atualizar a data no resumo | A spec manda gravar só no resumo. Gravar duas vezes exigiria um `UPDATE` de `start_date` em `programs`, `quests_state` e `plan_weeks` |
| JS-D3 | Layout: `HeroScreen` com `SceneHero` da cena `plan` do onboarding; blocos de cima para baixo: título, datas do Dia 1 e Dia 66 em dois `StatTile`, seletor de início, card "Sua semana 1", card do radar; rodapé fixo com o botão de começar | `IllustratedScreen` como a revisão do plano | Recomendação da spec ("padrão Hero com cena: datas no topo, seletor logo abaixo, radar e a semana 1"). Fica pendente de artboard (JS-Q2) |
| JS-D4 | A data escolhida fica no store de sessão do onboarding (`useOnboardingSession.startDate`, `null` = hoje), ao lado de `selection`. `reset()` limpa os dois | Estado local da tela | Voltar para a revisão e retornar não pode perder a data (corte, item 5). O `_layout` do grupo já chama `reset()` ao desmontar (`app/(onboarding)/_layout.tsx:12`) |
| JS-D5 | Data no passado ou depois de hoje + 14 é **ajustada** (`clampStartDate`), nunca rejeitada com erro: passado vira hoje, além do limite vira hoje + 14. O resumo e a gravação usam a data ajustada | `EngineError` novo (`INVALID_START_DATE`) | O único jeito de cair fora da janela é a virada de dia com a tela aberta. Um erro ali só travaria a pessoa. Sem código de erro novo, sem chave `errors.*` nova |
| JS-D6 | A conversão `PlannedQuest → WeekItem` passa a ter uma versão no motor (`plannedWeekItem`, em `src/engine/planner/journey.ts`), usada pela projeção do resumo. O mapper `plannedQuestToWeekItem` (`src/data/mappers/programMapper.ts:70`) passa a chamar essa função | Duas cópias da conversão | O motor não importa `src/data`. Duas cópias divergiriam no dia em que a semana 1 ganhar campo novo (a `engine-baseline-frequency` mexe nisso). Se o desenvolvedor preferir não tocar no mapper, a cópia fica registrada no handoff |
| JS-D7 | Antes do Dia 1, a Hoje continua na data de hoje (fora do programa). No lugar do texto "sem quests", mostra um `Notice` dourado com "Começa em N dias" (ou "Começa amanhã") e as datas do Dia 1 e do Dia 66, e abaixo as quests do Dia 1 pela `TodayQuestList` com `editable={false}` | Selecionar o Dia 1 automaticamente | Selecionar outro dia quebraria o "a Hoje acompanha a meia-noite" do `useSelectedDate.ts:30-33`. A lista só leitura repete o padrão da prévia de amanhã (`PastDay`) |
| JS-D8 | Antes do Dia 1 a Hoje esconde o aviso de fundação. O resto já fica fechado pelo motor: conclusão e pulo (`requireEditableDay` → `outside`, `access.ts:54`), check-in (`canCheckIn` só em `today`), revisão (`lastFinishedWeek` = 0, `pending.ts:16`), streak geral (0, `streaks.ts:23`), lembrete de backup (`daysSince` negativo, `backup/reminder.ts:18`) e lembretes (partem do maior entre hoje e o início, `reminders/schedule.ts:72-73`) | Fase nova `before` em `PROGRAM_PHASES` | `programPhase(dayNumber ≤ 0)` devolve `foundation` (`weeks.ts:88`), o que acenderia o aviso. Uma fase nova mexeria em tipos, i18n e Insight. Basta a Hoje checar `startsIn > 0` |
| JS-D9 | A projeção do Insight antes do Dia 1 usa a semana 1. `attributeInsight` passa a buscar a semana em vigor pelo maior entre hoje e o início | Deixar como está | Hoje, antes do Dia 1, `weekInForce` recebe semana ≤ 0 e devolve `null`, então a projeção vira o valor atual (`insight/attributes.ts:18-28`). O Insight mostraria um radar sem a projeção que o resumo acabou de mostrar |
| JS-D10 | Botão do resumo: "Começar hoje" com o Dia 1 em hoje, "Começar em {data}" com o Dia 1 no futuro | Manter "Começar o programa" | Deixa explícito o que a confirmação faz. A chave `planReview.confirm` sai e entram `planReview.continue`, `journeySummary.startToday` e `journeySummary.startOn` |
| JS-D11 | Seletor: 15 `Chip` com `accessibilityRole="radio"` num `ScrollView` horizontal. O primeiro tem o rótulo "Hoje"; os outros, dia da semana curto e número ("sáb 14"). O leitor de tela lê a data por extenso | Calendário de mês | Decisão já tomada (fileira com 15 dias). `Chip` já anuncia rádio (`Chip.tsx:13-14`) |
| JS-D12 | "Sua semana 1": um bloco por quest com nome, "N×" e um `CalendarGrid` de uma linha. As colunas usam a inicial do dia da semana de cada data, a partir do Dia 1; dia agendado em `done` (cheio) e o resto em `off`. Quest flexível (S5 caótico ou turnos) ganha a nota "dias sugeridos" | Componente novo de fileira | `CalendarGrid` já faz grade de dias com legenda de coluna e rótulo de linha para o leitor de tela (`CalendarGrid.tsx:24-39`). **Antes de criar, o desenvolvedor confere se a `engine-baseline-frequency` já criou a fileira de dias no plano** (a spec dela pede "a mesma da `journey-summary`"). Se criou, reusa a dela |
| JS-D13 | Radar do resumo: `RadarChart` com os atributos do Dia 1 como forma principal e a projeção como camada `dashed`, `ChartLegend` com "Dia 1" e "Dia 66", escala por `attributeScale`. `attributeScale` sai de dentro de `useInsight.ts:38` para `src/features/insight/attributeScale.ts` e é importada pelos dois | `AttributeCard` do Insight | O `AttributeCard` mostra "hoje" e o ganho até agora, que não existem antes do programa. A extração é de uma função de 6 linhas, sem mudar comportamento |
| JS-D14 | No refazer do questionário, o resumo aparece com as mesmas regras. Ao confirmar, o programa novo vira o atual na hora (como hoje). Com o início no futuro, a Hoje passa ao estado "ainda não começou" até o novo Dia 1 | O programa antigo seguir até o novo Dia 1 | Decisão já tomada (o resumo aparece no refazer). É o comportamento atual de `getLatest` (`ProgramRepository.ts:86`). Ver JS-Q5 |
| JS-D15 | Docs no mesmo commit da tela: `docs/SCREENS.md` (rota de `JourneySummary`, linha `NotStarted` sem "proposta", fluxo `Plan → JourneySummary → NotifPermission` até a `milestones`) | Deixar para o `/spec --sync` | `AGENTS.md` § Telas: "Tela nova ou mudança de fluxo atualiza o `SCREENS.md` no mesmo commit" |

### 3. Dados (SQLite)

- **Tabela/colunas:** nenhuma mudança. `programs.start_date`, `quests_state.start_date` e
  `plan_weeks.start_date` já guardam a data que vier no `Plan` (`ProgramRepository.ts:42-72`). Gravar outro dia
  que não hoje não pede coluna nova.
- **Migration:** nenhuma. `BACKUP_TABLES` e `BACKUP_UPGRADES` não mudam; `schemaVersion` fica igual.
- **Programa em andamento:** não muda nada até a pessoa refazer o questionário. Programas já gravados têm o
  início no dia da confirmação, que continua válido.
- **Export:** mesmo formato. Um backup feito antes do Dia 1 tem o programa com `start_date` futuro; o import
  aceita (é só texto `YYYY-MM-DD`).
- **Mapper (JS-D6):** `plannedQuestToWeekItem` passa a delegar para `plannedWeekItem` do motor. O teste do
  mapper que existir continua passando sem alteração.

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts`:

```ts
/** One quest of week 1 as the journey summary shows it. */
export interface JourneyWeekQuest {
  questId: QuestId;
  /** Times in week 1. */
  frequency: number;
  /** One flag per day of week 1, Day 1 first; true when the quest falls on that day. */
  scheduled: readonly boolean[];
  flexible: boolean;
}

export interface JourneySummary {
  /** The plan composed with the chosen Day 1; the one saved on confirmation. */
  plan: Plan;
  startDate: LocalDate;
  /** Day 66. */
  endDate: LocalDate;
  /** The 7 dates of week 1, Day 1 first. */
  weekDates: readonly LocalDate[];
  week: readonly JourneyWeekQuest[];
  day1: AttributeScores;
  /** Day 1 plus every planned completion up to Day 66, at 100%. */
  projection: AttributeScores;
}
```

Funções públicas novas:

```ts
// src/engine/planner/journey.ts
export function startDateOptions(today: LocalDate): LocalDate[];
export function clampStartDate(today: LocalDate, chosen: LocalDate): LocalDate;
export function plannedWeekItem(quest: PlannedQuest): WeekItem;
export interface JourneySummaryInput {
  /** `startDate` is the chosen Day 1. */
  planner: PlannerInput;
  selection: readonly QuestSelection[];
  day1: AttributeScores;
}
export function journeySummary(input: JourneySummaryInput): JourneySummary;

// src/engine/progression/weeks.ts
export function daysUntilStart(program: ProgramInfo, today: LocalDate): number;
```

Alterada (sem mudar a assinatura): `attributeInsight` (`src/engine/insight/attributes.ts:13`), JS-D9.

**Quem quebra:** ninguém. Os tipos são novos; `attributeInsight` só muda o resultado antes do Dia 1, caso que
nenhum teste atual cobre (conferir no `/develop` com `rg "attributeInsight" src/engine/__tests__`).

**Erros:** nenhum código novo (JS-D5). Data malformada continua caindo em `INVALID_PLAN_INPUT` com
`field: "startDate"` (`planner/context.ts:58`), que já tem texto.

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R1 | O Dia 1 vai de hoje até hoje + 14, nunca no passado: 15 opções, a primeira é hoje | Decisão do usuário em 2026-11-11 registrada na spec (§ Origem); texto proposto ao PRODUCT-SPEC § Questionário em JS-Q1. **Provisória** | `START_DATE_MAX_DAYS_AHEAD = 14` (nova, `constants.ts`, marcada provisória no comentário de origem do plano) | `journey.test.ts`: "oferece 15 dias de início, de hoje até 14 dias à frente"; "ajusta para hoje um início que ficou no passado"; "ajusta para o 14º dia um início além do limite"; "mantém um início dentro da janela" |
| R2 | O Dia 66 é o início + 65 | PRODUCT-SPEC § Montagem do plano › Distribuição na semana | `PROGRAM_DAYS` (existe) | "com início na segunda 2026-11-16, o Dia 66 é a quarta 2027-01-20"; "com início hoje, 2026-11-11, o Dia 66 é 2027-01-15" |
| R3 | A semana começa no dia do início; quests só de dias úteis mudam de dia conforme o início | PRODUCT-SPEC § Distribuição na semana; `scheduleRule: "weekdays_only"` do catálogo (`focus_block`) | `WORKING_WEEKDAYS` (existe) | "o bloco de foco muda de dias quando o início passa de segunda para sábado e só cai em dias úteis"; "as 7 datas da semana 1 começam no Dia 1" |
| R4 | `acordar` não conta no Dia 1 | PRODUCT-SPEC § Distribuição na semana | `WAKE_QUEST` (existe) | "na semana 1 do resumo, acordar não está marcado no Dia 1" |
| R5 | Projeção do Dia 66 = atributos do Dia 1 + conclusões planejadas que alimentam cada atributo, supondo 100% | PRODUCT-SPEC § XP › Projeção do Dia 66 | `ATTRIBUTE_POINTS_PER_COMPLETION` (existe) | "a projeção do resumo é a mesma que o Insight mostra no Dia 1 do programa gravado" (monta o `ProgramInfo` e a semana 1 a partir do `Plan` e compara com `attributeInsight` em `today = startDate`); "a projeção não muda quando só a data de início muda, se nenhuma quest é de dias úteis" (opcional) |
| R6 | Antes do Dia 1 a Hoje diz quantos dias faltam; nada conta para conclusão, check-in, streak ou revisão | Texto proposto ao PRODUCT-SPEC § Distribuição na semana (JS-Q1). **Provisória** no texto; a mecânica já existe (`dayAccess` → `outside`) | nenhuma nova | `progression.test.ts`: "faltam 2 dias no sábado para um início na segunda"; "no Dia 1 e depois dele não falta nenhum dia"; "antes do Dia 1 o dia de hoje fica fora do programa e não aceita conclusão" (`requireEditableDay` lança `INVALID_PROGRESS_INPUT`); "antes do Dia 1 não há revisão pendente"; "antes do Dia 1 o streak geral é 0" |
| R7 | Antes do Dia 1, a projeção do Insight usa a semana 1 | PRODUCT-SPEC § XP › Projeção do Dia 66 (a projeção aparece "tracejada no radar"); JS-D9 | nenhuma | `insight.test.ts`: "antes do Dia 1 o Insight projeta o Dia 66 pela semana 1" |

**Pureza.** Todas recebem `today`/`startDate` como `LocalDate`. `toLocalDate(new Date())` só acontece na borda
(`useCurrentDate`, `useConfirmOnboarding`). Datas por `addDays`/`daysBetween`/`weekdayOf` de
`src/engine/calendar.ts`, que trabalham em meia-noite UTC do dia dado, então fuso e horário de verão não deslocam
o cálculo (`calendar.ts:9`).

**Ordem e empate.** `week` segue a ordem de `plan.quests`. `startDateOptions` é crescente.

**Casos de referência.** As fixtures `life-reset-run-1/2` ainda não existem (`src/engine/__tests__/fixtures/`
só tem `builders.ts`; pendência aberta em `docs/PENDING.md`). Nada a ajustar; os testes desta feature usam os
builders.

### 6. Saúde

N/A para leitura nova. A leitura do Apple Health continua no questionário. Com o início até 14 dias depois, a
leitura chega ao Dia 1 com até duas semanas de idade (risco aceito na spec). O mock não ganha cenário novo; o
"sem dados" já é coberto pela `onboarding-questionnaire` e o resumo não depende dele (o perfil e o plano já
vêm prontos).

### 7. Telas

#### 7.1 Rotas e navegação

```
Plan (if-then) → plan-review --Continuar--> journey-summary --Começar--> routeAfterOnboarding() → /reminders | /today
```

- `plan-review.tsx`: sai `useConfirmOnboarding` e `routeAfterOnboarding`; o botão principal vira "Continuar"
  com `router.push("/journey-summary")`. "Voltar ao plano sugerido" continua igual.
- `journey-summary.tsx`: ao confirmar, `confirmation.confirm(inputs, selection, startDate)`; se gravou,
  `routeAfterOnboarding(getNotificationScheduler())`, `router.dismissAll()`, `router.replace(next)` (o mesmo
  trecho de `plan-review.tsx:33-37` hoje).
- **Encaixe da `milestones`:** o `Contract` precisa do programa gravado (`specs/milestones.md:128-129`). Ele
  entra mudando só `routeAfterOnboarding` para devolver a rota do contrato antes dos lembretes. O resumo não
  precisa mudar.
- Voltar do resumo (gesto do iOS ou "voltar" do navegador) leva à revisão com a seleção e a data guardadas no
  store de sessão.
- Refazer: Ajustes → `/welcome` → … → revisão → resumo, com as mesmas regras (JS-D14).

#### 7.2 Hooks e módulos por caso de uso

| Arquivo | Papel |
|---------|-------|
| `src/state/onboarding.ts` | + `startDate: LocalDate \| null`, `setStartDate`, `reset` limpa |
| `src/features/onboarding/useJourneySummary.ts` (novo) | Lê `usePlanDraft()`, `useCurrentDate()` e a data da sessão; calcula `clampStartDate`, `startDateOptions` e `journeySummary`. Devolve `loading` / `error` / `ready` com `summary`, `options`, `selected`, `select(date)`, `scale` |
| `src/features/onboarding/useConfirmOnboarding.ts` | `confirm(inputs, selection, startDate)`: `clampStartDate(toLocalDate(now), startDate)` antes do `composePlan`. O comentário "Day 1 is the day of the confirmation" sai |
| `src/features/today/useTodayQuests.ts` | `TodayData` ganha `startsIn: number` e `firstDay: DayBoard \| null` (o quadro do Dia 1, só quando `startsIn > 0`) |
| `src/features/insight/attributeScale.ts` (novo, extraído) | `attributeScale` sai de `useInsight.ts:38` |

#### 7.3 Blocos de cada tela e o componente que atende

**`JourneySummary`** (sem artboard; JS-D3, JS-Q2)

| Bloco | Componente | Existe? |
|-------|------------|---------|
| Cena no topo | `HeroScreen` + `SceneHero` com `onboardingScene("plan")`; sem cena, o hero fica liso | sim |
| Título "Sua jornada" e frase curta | `AppText` `title` / `muted` | sim |
| Dia 1 e Dia 66 | dois `StatTile` lado a lado, o do Dia 66 em `tone="gold"`; `accessibilityLabel` com as duas datas por extenso | sim |
| "Quando começar" | `SectionLabel` + `ScrollView` horizontal com 15 `Chip` rádio (`StartDatePicker`, novo, em `src/features/onboarding/`) + nota "até 14 dias à frente" | `Chip` sim; o agrupamento é novo, na feature |
| "Sua semana 1" | `Card` + por quest: nome, "N×", `CalendarGrid` de uma linha (`WeekOneCard`, novo, na feature) | `CalendarGrid` sim (JS-D12) |
| Radar | `Card` + `RadarChart` (forma principal = Dia 1, camada `dashed` = projeção) + `ChartLegend` (`JourneyAttributesCard`, novo, na feature) | sim (JS-D13) |
| Rodapé | erro traduzido + `Button` "Começar hoje" / "Começar em {data}", com `loading` | sim |

**`NotStarted`** (estado da Hoje, sem artboard; JS-D7)

| Bloco | Componente |
|-------|------------|
| Cabeçalho (streak, nível, XP) | `TodayHeader`, sem mudança (o check-in já some fora do programa) |
| Navegador de dias | `DayNavigator`, sem mudança: hoje sem "Dia N", dá para avançar até o Dia 1 (fica "Plano previsto") |
| "Começa em N dias" + datas | `Notice` `tone="gold"`, `title` com plural, `body` com Dia 1 e Dia 66 (`NotStartedNotice`, novo, em `src/features/today/`) |
| Quests do Dia 1 | `SectionLabel` "Quests do Dia 1" + `TodayQuestList` com `groups={firstDay.todo}`, `editable={false}`, `date={firstDay.date}` |

O que sai antes do Dia 1: aviso de fundação (`TodayNotices` recebe `foundation` falso), `SegmentBar` e o
texto `today.empty.noQuests`.

#### 7.4 Estados

| Tela | Carregando | Erro | Vazio | Conteúdo |
|------|-----------|------|-------|----------|
| Resumo | `OnboardingLoading scene="plan"` | `OnboardingError` com `retry` (vem do `usePlanDraft`; erro do `journeySummary` vira `errorCode` pelo `toErrorCode`) | não existe: o plano tem pelo menos 1 quest (`MIN_PLAN_QUESTS`) | blocos de §7.3 |
| Resumo, gravando | botão com `loading`; seletor desabilitado | `errors.<CODE>` no rodapé com `accessibilityRole="alert"`; botão volta a responder | — | — |
| Hoje antes do Dia 1 | `BootLoading` (já existe) | `BootError` (já existe) | — | aviso + lista do Dia 1 |

**Toque repetido:** o `savingRef` do `useConfirmOnboarding` já ignora o segundo toque e mantém o botão travado
depois de gravar (`useConfirmOnboarding.ts:26`, `:50-54`). O seletor fica desabilitado durante a gravação.

**Virada de dia com o resumo aberto:** `useCurrentDate` troca `today` à meia-noite. As 15 opções andam um dia,
a escolhida que virou passado passa a ser hoje (`clampStartDate`) e a gravação ajusta de novo com o `now` da
confirmação.

**Teclado, safe area e iPhone SE:** sem teclado. `HeroScreen` cuida da safe area. No SE (375 × 667) o seletor
rola na horizontal e o radar usa `radarSize(width)`.

### 8. i18n

Chaves novas no topo da árvore, fora de `onboarding.*` (o teste `engineKeys.test.ts:135` só aceita id de
pergunta ali; mesmo critério da D364 da `onboarding-polish`). Árvore completa em §10.6.

- `journeySummary.*` (tela nova).
- `planReview.continue` (nova) e remoção de `planReview.confirm`.
- `today.notStarted.*`.
- Nenhum `errors.<CODE>` novo.

Datas pelo formatador `datetime` do i18next, como `today.nav.date` (`DayNavigator.tsx:48`), com
`calendarDate` exportado de `src/features/insight/useInsightText.ts:15`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/journey.test.ts` (novo) | R1 a R5 |
| Motor | `src/engine/__tests__/progression.test.ts` | R6 (`daysUntilStart`, `outside` antes do início, sem revisão, streak 0) |
| Motor | `src/engine/__tests__/insight.test.ts` | R7 |
| Dados | teste do mapper existente | continua passando com a delegação (JS-D6) |
| i18n | `parity.test.ts` | paridade das chaves novas |
| Telas | — | passada do `/test` (§10) |

Use `/write-tests`. Datas fixas nos testes: hoje = `2026-11-11` (quarta); sexta `2026-11-13`; sábado
`2026-11-14`; segunda `2026-11-16` (Dia 66 = `2027-01-20`).

### 10. O que o `/test` vai percorrer

Viewports: iPhone 390 × 844 e iPhone SE 375 × 667. Idiomas: pt-BR e en. App em `pnpm web` (porta 8081).

| # | Fluxo | Como produzir o estado | Resultado esperado |
|---|-------|------------------------|--------------------|
| T1 | Primeiro uso até o resumo | Banco limpo; responder o questionário; Continuar na revisão | Resumo com Dia 1 = hoje e Dia 66 = hoje + 65; 15 opções, a primeira "Hoje" e marcada; botão "Começar hoje" |
| T2 | Trocar a data | Tocar a 5ª opção | Datas, colunas da semana 1 e botão ("Começar em …") mudam na hora; nada gravado (recarregar a página mantém o rascunho e a Hoje não existe) |
| T3 | Bloco de foco muda de dia | Respostas que tragam `focus_block` (área Carreira/Estudo com foco em concentração); escolher uma segunda e depois um sábado | Os dias marcados do bloco de foco mudam e só caem de segunda a sexta |
| T4 | Limites da janela | Rolar o seletor até o fim | Não há opção anterior a hoje nem a 16ª; a última é hoje + 14 |
| T5 | Voltar ao plano | Escolher data futura; "voltar" do navegador; trocar uma quest na revisão; Continuar | A data escolhida continua marcada e a semana 1 mostra a quest trocada |
| T6 | Confirmar com início futuro | Escolher amanhã ou depois; "Começar em …" | Vai para lembretes (permissão `ask`) ou Hoje; a Hoje mostra "Começa em N dias" (ou "amanhã"), Dia 1 e Dia 66, a lista do Dia 1 sem check; sem aviso de fundação, sem check-in, streak 0; avançar até o Dia 1 mostra "Plano previsto" |
| T7 | Toque repetido | Dois toques rápidos em "Começar" | Um programa só (Ajustes → resumo do backup ou uma única Hoje coerente) |
| T8 | Hoje no Dia 1 | Relógio do navegador adiantado até o Dia 1 (script de init que desloca `Date`, ou fuso emulado) | A Hoje abre no "Dia 1 de 66" com as quests da semana 1 e o check ativo |
| T9 | Virada de dia no resumo | Relógio às 23:59 com "Hoje" escolhido; esperar a meia-noite (o `useCurrentDate` checa a cada 30 s) | As opções andam um dia; a escolhida passa a ser o novo hoje; confirmar grava o novo hoje |
| T10 | Fuso | Emular um fuso em que já é amanhã (ex.: `Pacific/Kiritimati`) se o agent-browser permitir | "Hoje" do seletor é o dia local do navegador; Dia 66 = esse dia + 65 |
| T11 | Refazer com programa em andamento | Programa gravado; Ajustes → Refazer; ir até o resumo; escolher data futura; confirmar | Resumo aparece; a Hoje passa a "Começa em N dias"; o XP do cabeçalho é o de antes |
| T12 | Insight antes do Dia 1 | Depois de T6, abrir o Insight | Radar com a projeção tracejada (JS-D9); constância sem dias do programa; nenhuma quebra |
| T13 | Idiomas e leitor de tela | pt-BR e en; inspecionar a árvore de acessibilidade | Datas no formato do idioma; opções anunciadas como rádio com a data por extenso; linha de cada quest lida com os dias; radar com rótulo |

T8 a T10 dependem de controlar o relógio ou o fuso no navegador. Se não der, viram roteiro manual no iPhone (🔒)
e ficam cobertos pelos testes de motor de R1, R2 e R6. Notificação disparando só no Dia 1 também é 🔒.

## Etapa 2. Blueprint técnico

### 10.0 Pré-condição

O `/develop` roda depois de `onboarding-language-toggle`, `questionnaire-v2` e `engine-baseline-frequency` na
mesma branch. Antes de começar, conferir:

1. a assinatura atual de `composePlan` e `PlannerInput` (`src/engine/planner/index.ts`, `context.ts`), porque a
   `engine-baseline-frequency` pode acrescentar campo. `journeySummary` só repassa o `PlannerInput`;
2. se já existe uma fileira de dias da semana 1 em `src/features/onboarding/` ou em `if-then.tsx` (JS-D12);
3. se `plan-review.tsx` mudou (a `engine-baseline-frequency` fatia 2 mexe na tela do plano).

### 10.1 Engine

`src/engine/constants.ts`:

```ts
export const START_DATE_MAX_DAYS_AHEAD = 14;
```

`src/engine/planner/journey.ts` (novo):

```ts
import { addDays, daysBetween } from "../calendar";
import { DAYS_PER_WEEK, START_DATE_MAX_DAYS_AHEAD } from "../constants";
import type { AttributeScores, JourneySummary, PlannedQuest, ProgramQuest, QuestSelection, WeekItem, WeekPlan } from "../types";
import { projectDay66Attributes } from "../xp/attributes";
import type { PlannerInput } from "./context";
import { composePlan } from "./index"; // ou mover composePlan para compose.ts se o import circular incomodar

export function startDateOptions(today: LocalDate): LocalDate[] {
  return Array.from({ length: START_DATE_MAX_DAYS_AHEAD + 1 }, (_, offset) => addDays(today, offset));
}

export function clampStartDate(today: LocalDate, chosen: LocalDate): LocalDate {
  if (chosen < today) return today;
  const last = addDays(today, START_DATE_MAX_DAYS_AHEAD);
  return chosen > last ? last : chosen;
}

export function plannedWeekItem(quest: PlannedQuest): WeekItem {
  return {
    questId: quest.questId,
    goal: quest.goal.kind === "yes_no" ? null : quest.goal.start,
    frequency: quest.frequency,
    days: quest.days,
    flexible: quest.flexible,
    rampSteps: 0,
  };
}

export function journeySummary({ planner, selection, day1 }: JourneySummaryInput): JourneySummary {
  const plan = composePlan(planner, selection);
  const program = { startDate: plan.startDate, endDate: plan.endDate, doseLevel: plan.doseLevel, streakContract: null };
  const week: WeekPlan = { weekNumber: 1, startDate: plan.startDate, items: plan.quests.map(plannedWeekItem) };
  const quests: ProgramQuest[] = plan.quests.map((quest) => ({
    questId: quest.questId, anchor: quest.anchor, goal: quest.goal, substitute: quest.substitute,
    startDate: plan.startDate, status: "active", statusSince: null, origin: "plan",
  }));
  const weekDates = Array.from({ length: DAYS_PER_WEEK }, (_, offset) => addDays(plan.startDate, offset));
  return {
    plan,
    startDate: plan.startDate,
    endDate: plan.endDate,
    weekDates,
    week: plan.quests.map((quest) => ({
      questId: quest.questId,
      frequency: quest.frequency,
      scheduled: weekDates.map((_, offset) => quest.days.includes(offset)),
      flexible: quest.flexible,
    })),
    day1,
    projection: projectDay66Attributes({ program, day1, completions: [], week, quests, fromDate: plan.startDate }),
  };
}
```

`composePlan` mora em `planner/index.ts`. Para evitar `journey.ts → index.ts → journey.ts`, o desenvolvedor
move `composePlan` e `substituteFor` para `planner/compose.ts` e reexporta em `index.ts` (mesmo nome, mesmo
comportamento), ou importa a partir de `index.ts` sem reexportar `journey` de lá. A primeira opção é a
recomendada.

`src/engine/planner/index.ts`: reexporta `startDateOptions`, `clampStartDate`, `plannedWeekItem`,
`journeySummary` e o tipo `JourneySummaryInput`.

`src/engine/progression/weeks.ts`:

```ts
/** Days left before Day 1; 0 on Day 1 and after. */
export function daysUntilStart(program: ProgramInfo, today: LocalDate): number {
  return Math.max(0, daysBetween(today, program.startDate));
}
```

Reexportar em `src/engine/progression/index.ts`.

`src/engine/insight/attributes.ts` (JS-D9):

```diff
-  const week = weekInForce(input.weeks, programWeekOf(input.program.startDate, input.today));
+  const shownDay = input.today < input.program.startDate ? input.program.startDate : input.today;
+  const week = weekInForce(input.weeks, programWeekOf(input.program.startDate, shownDay));
```

`src/engine/types.ts`: `JourneyWeekQuest` e `JourneySummary` (§4).

Testes: §5 e §9.

### 10.2 Data

`src/data/mappers/programMapper.ts` (JS-D6):

```diff
+import { plannedWeekItem } from "@/engine/planner";
 export function plannedQuestToWeekItem(quest: PlannedQuest): PlanWeekItem {
-  return { questId: …, goal: …, frequency: …, days: …, flexible: …, rampSteps: 0 };
+  return plannedWeekItem(quest);
 }
```

Sem migration, sem repositório novo.

### 10.3 Health

N/A.

### 10.4 UI (`src/ui`)

Nenhum componente novo em `src/ui`. Reuso: `HeroScreen`, `SceneHero`, `StatTile`, `Chip`, `CalendarGrid`,
`RadarChart`, `Card`, `SectionLabel`, `Notice`, `Button`, `AppText`. Sem token novo; se o `CalendarGrid` de uma
linha pedir célula menor, usar a prop `cellMaxSize` com um token existente.

### 10.5 App, features e estado

Árvore:

```
app/(onboarding)/journey-summary.tsx            novo
app/(onboarding)/plan-review.tsx                muda (JS-D2)
app/(tabs)/today.tsx                            muda (JS-D7, JS-D8)
src/state/onboarding.ts                         muda (JS-D4)
src/features/onboarding/useJourneySummary.ts    novo
src/features/onboarding/useConfirmOnboarding.ts muda
src/features/onboarding/StartDatePicker.tsx     novo
src/features/onboarding/WeekOneCard.tsx         novo (ou reuso, JS-D12)
src/features/onboarding/JourneyAttributesCard.tsx novo
src/features/today/useTodayQuests.ts            muda
src/features/today/NotStartedNotice.tsx         novo
src/features/insight/attributeScale.ts          novo (extraído de useInsight.ts)
src/features/insight/useInsight.ts              importa attributeScale
```

`src/state/onboarding.ts`:

```diff
   selection: readonly QuestSelection[] | null;
+  /** Day 1 picked in the journey summary; null means today. */
+  startDate: LocalDate | null;
   setBaseline(baseline: HealthReading | null): void;
   setSelection(selection: readonly QuestSelection[] | null): void;
+  setStartDate(startDate: LocalDate | null): void;
   reset(): void;
 …
-  reset: () => set({ baseline: undefined, selection: null }),
+  setStartDate: (startDate) => set({ startDate }),
+  reset: () => set({ baseline: undefined, selection: null, startDate: null }),
```

`src/features/onboarding/useJourneySummary.ts`:

```ts
export type JourneySummaryState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | {
      status: "ready";
      inputs: OnboardingInputs;
      selection: readonly QuestSelection[];
      summary: JourneySummary;
      today: LocalDate;
      options: readonly LocalDate[];
      /** Radar outer ring. */
      scale: number;
      select(date: LocalDate): void;
    };

export function useJourneySummary(): JourneySummaryState {
  const draft = usePlanDraft();
  const today = useCurrentDate();
  const chosen = useOnboardingSession((state) => state.startDate);
  const setStartDate = useOnboardingSession((state) => state.setStartDate);
  // ready: start = clampStartDate(today, chosen ?? today)
  //        summary = useMemo(() => journeySummary({ planner: { ...draft.inputs.planner, startDate: start }, selection: draft.selection, day1: draft.inputs.profile.day1Attributes }))
  //        errors from journeySummary → { status: "error", errorCode: toErrorCode(error), retry: draft.retry ?? noop }
  //        scale = attributeScale({ day1, current: day1, projection })
  //        select(date) → setStartDate(date === today ? null : date)
}
```

`src/features/onboarding/useConfirmOnboarding.ts`:

```diff
-  confirm(inputs: OnboardingInputs, selection: readonly QuestSelection[]): Promise<boolean>;
+  confirm(inputs: OnboardingInputs, selection: readonly QuestSelection[], startDate: LocalDate): Promise<boolean>;
 …
       const now = new Date();
-      // Day 1 is the day of the confirmation, even when the review started before midnight.
-      const plan = composePlan({ ...inputs.planner, startDate: toLocalDate(now) }, selection);
+      // A start picked before midnight may already be in the past; it moves to today.
+      const plan = composePlan({ ...inputs.planner, startDate: clampStartDate(toLocalDate(now), startDate) }, selection);
```

`app/(onboarding)/plan-review.tsx`:

```diff
-import { routeAfterOnboarding } from "@/features/onboarding/afterOnboarding";
-import { useConfirmOnboarding } from "@/features/onboarding/useConfirmOnboarding";
-import { getNotificationScheduler } from "@/features/reminders/scheduler";
 …
-  const confirmation = useConfirmOnboarding();
-  async function handleConfirm() { … }
 …
-      {confirmation.errorCode ? (…) : null}
       {draft.isEdited ? (<Button variant="secondary" label={t("planReview.restore")} onPress={…} />) : null}
-      <Button label={t("planReview.confirm")} loading={confirmation.isSaving} onPress={handleConfirm} />
+      <Button label={t("planReview.continue")} onPress={() => router.push("/journey-summary")} />
```

Os `disabled={confirmation.isSaving}` dos botões de troca/remoção saem junto.

`app/(onboarding)/journey-summary.tsx` (esqueleto):

```tsx
export default function JourneySummaryScreen() {
  const { t } = useTranslation();
  const journey = useJourneySummary();
  const confirmation = useConfirmOnboarding();

  if (journey.status === "loading") return <OnboardingLoading scene="plan" />;
  if (journey.status === "error") return <OnboardingError errorCode={journey.errorCode} onRetry={journey.retry} />;

  const { summary, today } = journey;
  const startsToday = summary.startDate === today;

  async function handleConfirm() {
    if (await confirmation.confirm(journey.inputs, journey.selection, summary.startDate)) {
      const next = await routeAfterOnboarding(getNotificationScheduler());
      router.dismissAll();
      router.replace(next);
    }
  }

  return (
    <HeroScreen
      hero={<SceneHero source={onboardingScene("plan")} focus={…} />}
      footer={<>{error}<Button label={startsToday ? t("journeySummary.startToday") : t("journeySummary.startOn", { date: … })} loading={confirmation.isSaving} onPress={handleConfirm} /></>}
    >
      <AppText variant="title">{t("journeySummary.title")}</AppText>
      <AppText tone="muted">{t("journeySummary.intro", { days: PROGRAM_DAYS })}</AppText>
      {/* StatTile Dia 1 · StatTile Dia 66 */}
      <StartDatePicker options={journey.options} today={today} selected={summary.startDate} disabled={confirmation.isSaving} onSelect={journey.select} />
      <WeekOneCard weekDates={summary.weekDates} week={summary.week} />
      <JourneyAttributesCard day1={summary.day1} projection={summary.projection} max={journey.scale} />
    </HeroScreen>
  );
}
```

Foco do `SceneHero`: usar o mesmo ponto central que o `SceneBackdrop` usa na cena `plan` (o desenvolvedor
confere em `scenes.ts`; sem foco definido, `{ x: 0.5, y: 0.5 }` como constante nomeada na feature).

`StartDatePicker`: `ScrollView horizontal`, `contentContainerStyle={{ gap: space[2] }}`, um `Chip` por opção com
`accessibilityRole="radio"`, `selected={date === selected}`, `label` = `t("journeySummary.today")` para hoje ou
`t("journeySummary.option", { date, formatParams: { date: { weekday: "short", day: "numeric" } } })`,
`accessibilityLabel` = `t("journeySummary.optionA11y", { date: <data por extenso> })` (com "Hoje, " antes quando
for hoje). Abaixo, `AppText muted` com `journeySummary.pickerHint`.

`WeekOneCard`: `Card` + `SectionLabel` "Sua semana 1"; por quest, `View` com nome (`useQuestText` ou
`usePlanText().questName`) e `t("journeySummary.frequency", { count })`, e um `CalendarGrid` com
`columnLabels` = inicial de cada data (`weekday: "narrow"`) e uma linha
`{ key: questId, accessibilityLabel: t("journeySummary.weekRowA11y", { quest, count, days }), cells: scheduled.map((on, i) => ({ key: weekDates[i], state: on ? "done" : "off" })) }`.
Quest flexível: `AppText variant="label" tone="muted"` com `journeySummary.flexible`.

`JourneyAttributesCard`: `Card`, `SectionLabel` "Atributos", `RadarChart` com `axes` = Dia 1,
`layers=[{ key: "projection", values, variant: "dashed" }]`, `size={radarSize(width)}`,
`accessibilityLabel={t("journeySummary.radarA11y", { summary })}` (lista "Força 52 → 80, …"); `ChartLegend` com
`LineSwatch filled` "Dia 1" e `LineSwatch dashed` "Dia 66, cumprindo tudo"; nota `journeySummary.projectionNote`.

`src/features/today/useTodayQuests.ts`:

```diff
 export interface TodayData {
+  /** Days left before Day 1; 0 once the program started. */
+  startsIn: number;
+  /** Day 1 of the program, shown read-only while it has not started. */
+  firstDay: DayBoard | null;
 …
   const board = buildDayBoard({ program, quests, weeks, date, today, energy, completions, skips });
+  const startsIn = daysUntilStart(program, today);
+  const firstDay = startsIn > 0
+    ? buildDayBoard({ program, quests, weeks, date: program.startDate, today, energy: null, completions, skips: [] })
+    : null;
```

`app/(tabs)/today.tsx`:

```diff
+  const notStarted = data.startsIn > 0 && isToday;
 …
       <TodayNotices
 …
-        foundation={boardIsSelected && isToday && data.summary.phase === "foundation"}
+        foundation={boardIsSelected && isToday && data.startsIn === 0 && data.summary.phase === "foundation"}
 …
-      {total === 0 && programFinished ? (
+      {notStarted && data.firstDay ? (
+        <>
+          <NotStartedNotice startsIn={data.startsIn} startDate={data.bounds.start} endDate={data.bounds.end} />
+          <SectionLabel>{t("today.notStarted.firstDayLabel")}</SectionLabel>
+          <TodayQuestList groups={data.firstDay.todo} editable={false} actions={actions} date={data.firstDay.date}
+            celebrating={null} onComplete={() => undefined} onSkip={() => undefined}
+            onOpen={(questId) => router.push({ pathname: "/quest/[questId]", params: { questId, date: data.firstDay.date } })} />
+        </>
+      ) : total === 0 && programFinished ? (
```

`NotStartedNotice`: `Notice tone="gold"`, `title={t("today.notStarted.title", { count: startsIn })}`,
`body={t("today.notStarted.body", { start, end })}`. Sem ação.

### 10.6 i18n

pt-BR (en ao lado, mesma árvore):

```ts
journeySummary: {
  title: "Sua jornada",                                   // "Your journey"
  intro: "São {{days}} dias a partir do Dia 1. Escolha quando começar.", // "{{days}} days from Day 1. Pick when to start."
  day1Label: "Dia 1",                                     // "Day 1"
  day66Label: "Dia {{day}}",                              // "Day {{day}}"
  date: "{{date, datetime}}",
  datesA11y: "Dia 1 em {{start}}, Dia {{day}} em {{end}}", // "Day 1 on {{start}}, Day {{day}} on {{end}}"
  pickerLabel: "Quando começar",                          // "When to start"
  pickerHint: "De hoje até {{days}} dias à frente.",      // "From today up to {{days}} days ahead."
  today: "Hoje",                                          // "Today"
  option: "{{date, datetime}}",
  optionA11y: "Começar em {{date}}",                      // "Start on {{date}}"
  optionTodayA11y: "Começar hoje, {{date}}",              // "Start today, {{date}}"
  weekLabel: "Sua semana 1",                              // "Your week 1"
  frequency: "{{count}}×",
  flexible: "Dias sugeridos: vale qualquer dia até cumprir as vezes da semana.", // "Suggested days: any day counts until you reach this week's times."
  weekRowA11y_one: "{{quest}}, {{count}} vez: {{days}}",  // "{{quest}}, {{count}} time: {{days}}"
  weekRowA11y_other: "{{quest}}, {{count}} vezes: {{days}}", // "{{quest}}, {{count}} times: {{days}}"
  attributesLabel: "Atributos",                           // "Attributes"
  legendDay1: "Dia 1",                                    // "Day 1"
  legendProjection: "Dia {{day}}, cumprindo tudo",        // "Day {{day}}, doing everything"
  radarA11y: "Atributos no Dia 1 e projeção do Dia {{day}}: {{summary}}", // "Attributes on Day 1 and Day {{day}} projection: {{summary}}"
  radarValueA11y: "{{attribute}} {{day1}} para {{projection}}", // "{{attribute}} {{day1}} to {{projection}}"
  projectionNote: "A projeção supõe todas as quests da semana 1 feitas até o Dia {{day}}.", // "The projection assumes every week 1 quest done until Day {{day}}."
  startToday: "Começar hoje",                             // "Start today"
  startOn: "Começar em {{date}}",                         // "Start on {{date}}"
},
planReview: {
  continue: "Continuar",                                  // "Continue"
  // confirm: removida
},
today: {
  notStarted: {
    title_one: "Começa amanhã",                           // "Starts tomorrow"
    title_other: "Começa em {{count}} dias",              // "Starts in {{count}} days"
    body: "Dia 1 em {{start}}, Dia 66 em {{end}}. Até lá nada conta para streak, XP ou revisão.", // "Day 1 on {{start}}, Day 66 on {{end}}. Until then nothing counts toward streak, XP or review."
    firstDayLabel: "Quests do Dia 1",                     // "Day 1 quests"
  },
},
```

Os textos são próprios; nenhum vem do app de referência. Rodar `/i18n-sync` e o `parity.test.ts`.

### 10.7 Docs

- `docs/SCREENS.md`: linha `JourneySummary` com a rota `(onboarding)/journey-summary`, spec `journey-summary`
  (sem "proposta"); linha `NotStarted` sem "proposta"; diagrama do onboarding e do "Primeiro uso" com
  `Plan → JourneySummary`; o parágrafo "Até a `milestones` criar o `Contract`, `Plan` leva direto a
  `NotifPermission`" passa a dizer `JourneySummary`; a frase "O perfil, o programa, a semana 1 e o contrato só
  são gravados no fim do onboarding" ganha "ao confirmar o resumo".
- `AGENTS.md`: sem mudança (nenhum componente novo em `src/ui`).
- `docs/PENDING.md`: JS-P1 (abaixo).
- **Não** editar `docs/PRODUCT-SPEC.md` nem `docs/KNOWLEDGE-BASE.md` (JS-Q1).

### 10.8 Ordem de implementação e commits

1. `feat(engine): add start date window and journey summary`: `constants.ts`, `types.ts`,
   `planner/journey.ts` (+ `compose.ts` se mover), `planner/index.ts`, `journey.test.ts`.
2. `feat(engine): count days until the program starts`: `progression/weeks.ts`, `progression/index.ts`, testes
   de R6.
3. `fix(engine): project Day 66 from week 1 before the program starts`: `insight/attributes.ts`, teste de R7.
4. `refactor(data): build week 1 items with the engine helper`: `programMapper.ts` (JS-D6).
5. `feat(app): pick the start date in a journey summary before saving`: `src/state/onboarding.ts`,
   `useJourneySummary.ts`, `useConfirmOnboarding.ts`, `StartDatePicker.tsx`, `WeekOneCard.tsx`,
   `JourneyAttributesCard.tsx`, `attributeScale.ts`, `useInsight.ts`, `journey-summary.tsx`, `plan-review.tsx`.
6. `feat(app): show when the program starts on Today`: `useTodayQuests.ts`, `NotStartedNotice.tsx`, `today.tsx`.
7. `feat(i18n): add journey summary and not-started texts`: `pt-BR.ts`, `en.ts`.
8. `docs(docs): journey summary in the screen map`: `docs/SCREENS.md`, `docs/PENDING.md`.
9. `docs(features): journey-summary`: `docs/features/journey-summary/`.

O nome da branch e a ordem final são do `revisor-codigo`.

## Pendências manuais

- **JS-P1. Conferir no iPhone o início no futuro e a virada para o Dia 1** (origem `journey-summary`; quando:
  depois do `/test`, no Expo Go). Por quê: relógio real, virada de dia com o app aberto e o primeiro lembrete
  só no Dia 1 não são medidos no navegador. Como: terminar o onboarding escolhendo amanhã; ver a Hoje com
  "Começa amanhã"; deixar o app aberto até depois da meia-noite (ou abrir na manhã seguinte) e ver o Dia 1 com o
  check ativo; conferir que o primeiro lembrete chega no Dia 1, não antes.

O `/review` copia para `docs/PENDING.md`.

## Pós-entrega

- O Expo Go pega a mudança sozinho; não precisa reinstalar nem build novo.
- Sem migration, sem backup prévio.
- Sem permissão nova.
- Rollback: reverter os commits basta. Um programa gravado com início futuro continua legível pela versão
  anterior: ela mostraria a Hoje vazia ("sem quests") até o Dia 1, sem quebrar.

## Perguntas em aberto

| # | Pergunta | Opções | Adotada | Por quê |
|---|----------|--------|---------|---------|
| JS-Q1 | Aprovar o texto proposto ao PRODUCT-SPEC (§ Questionário: terceira tela final "Resumo e início"; § Distribuição na semana: o início é escolhido no resumo e, antes do Dia 1, nada conta)? Texto completo no fim de `specs/journey-summary.md` | Aprovar como está · ajustar · não aprovar | Código segue o texto proposto, com `START_DATE_MAX_DAYS_AHEAD = 14` como constante provisória | Regra sem origem no PRODUCT-SPEC; a política do `/cycle` proíbe editar o arquivo. Recomendação: aprovar |
| JS-Q2 | Como é a tela de resumo, sem artboard? | Desenhar o artboard `JourneySummary` antes · seguir com o `HeroScreen` da JS-D3 e ajustar num polimento | `HeroScreen` + cena do plano, blocos datas → seletor → semana 1 → radar | Recomendação da spec. Recomendação: desenhar o artboard quando o protótipo for atualizado e ajustar numa fatia de polimento |
| JS-Q3 | Como é a Hoje antes do Dia 1? | Aviso + lista do Dia 1 só leitura · selecionar o Dia 1 sozinho · tela própria | Aviso dourado com "Começa em N dias", datas e a lista do Dia 1 sem check (JS-D7) | Recomendação da spec; não quebra o acompanhamento da meia-noite |
| JS-Q4 | O botão da revisão do plano vira "Continuar" e o do resumo "Começar hoje" / "Começar em {data}"? | Esses rótulos · manter "Começar o programa" no resumo | Os rótulos novos (JS-D10) | Dizem o que o toque faz. Recomendação: manter |
| JS-Q5 | No refazer com programa em andamento e início futuro, o programa atual para na hora ou segue até o novo Dia 1? | Para na hora (como hoje) · segue até o novo Dia 1 | Para na hora; até o novo Dia 1 nada conta (JS-D14) | Menor raio: é o comportamento atual de `getLatest`. Seguir com o antigo exigiria escolher o programa por data em toda leitura. Recomendação: manter; rever na `milestones` (ciclo 2) |
| JS-Q6 | O Perfil antes do Dia 1 mostra "Dia 1 de 66" (`insight/profile.ts:14`). Mudar agora? | Deixar · mostrar "começa em N dias" no Perfil | Deixar, fora do corte | O corte da spec só pede a Hoje. Recomendação: tratar na `insight-profile-polish` |
| JS-Q7 | Virada de dia com o resumo aberto: a data escolhida que virou passado passa para hoje sem aviso? | Ajustar sem aviso · avisar na tela | Ajustar sem aviso (JS-D5) | Caso raro (resumo aberto à meia-noite). A tela já mostra a data nova no seletor e no botão. Recomendação: manter |
| JS-Q8 | A leitura do Apple Health pode chegar ao Dia 1 com até 14 dias. Reler no Dia 1? | Aceitar · reler ao abrir o Dia 1 | Aceitar | Risco aceito na spec; reler muda o plano já confirmado. Recomendação: rever na `native-healthkit` |
