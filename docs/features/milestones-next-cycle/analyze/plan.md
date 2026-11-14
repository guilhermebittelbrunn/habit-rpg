# Plano: milestones, fatia 2c (começar o ciclo seguinte levando as quests em formação)

Spec: [`specs/milestones.md`](../../../../specs/milestones.md), item 2 da fatia 2 (o que ficou aberto depois da PR #5).
A fatia 2 (troca de fase e resumo do ciclo) está em `main` desde `0d05e1a`, com o histórico em
[`docs/features/milestones-phases/`](../../milestones-phases/STATE.md). Este plano parte da decisão MP-D1, da pergunta
MP-Q1 e da seção 11 daquele plano.

Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada decisão que dependia dele está em
"Perguntas em aberto", com a opção adotada e o motivo.

Ids locais: `NC-D` (decisão), `NC-R` (regra), `NC-Q` (pergunta), `NC-P` (pendência manual), `NC-T` (fluxo do `/test`).

## Etapa 1. Análise

### 1. Contexto

O PRODUCT-SPEC § Progressão semanal e adaptação › Fases dos 66 dias diz: "O Dia 66 não é a linha de chegada: quests
ainda não graduadas seguem para o ciclo seguinte, partindo das metas atingidas" e "Ciclo seguinte: zeram o Dia N, a
fase e o contrato; continuam XP, nível, atributos e hábitos formados". A KB-5 dá a base: um hábito leva de 4 a 335
dias, então o Dia 66 não fecha nada.

Hoje o fim do ciclo (`app/cycle-end.tsx`, `src/features/milestones/CycleEndView.tsx`) mostra o `cycleSummary`
(`src/engine/insight/cycle.ts:44`) e tem uma saída só: refazer o questionário (`useRedoQuestionnaire`,
`src/features/backup/useRedoQuestionnaire.ts:42`). O programa novo nasce do zero pelo planner
(`journeySummary`, `src/engine/planner/journey.ts:75`), então nenhuma quest segue. Duas promessas do § Ciclo seguinte
também não valem hoje:

- Hábitos formados: o Perfil chama `formedHabits(quests)` (`src/features/profile/useProfileOverview.ts:51`) só com as
  quests do programa mais recente (`loadProgramState`, `src/features/today/loadProgramState.ts:19`). Os formados do
  ciclo anterior somem do Perfil quando o ciclo novo começa.
- Atributos: o Insight e as celebrações somam as conclusões do programa mais recente ao Dia 1 do perfil mais recente
  (`src/features/insight/useInsight.ts:55`, `src/features/celebrations/celebrateCompletion.ts:51`,
  `celebrateReview.ts:34`, com `currentAttributes` em `src/engine/xp/attributes.ts:26`). Um ciclo novo com o mesmo
  perfil voltaria os atributos ao Dia 1 do primeiro ciclo.

XP e nível já continuam: `XpRepository.total()` soma todos os programas, e o bônus de início já conta as conclusões
da quest em todos os programas (`CompletionRepository.countBefore`, `src/data/repositories/CompletionRepository.ts:183`,
documentado em `src/engine/xp/xp.ts:29`).

**Objetivos**

- No `CycleEnd`, o botão principal passa a ser "Começar o próximo ciclo": cria o programa seguinte com as quests
  ainda em formação, partindo da meta e da frequência da última semana, nos mesmos dias da semana. Refazer o
  questionário vira a ação secundária ("Refazer o questionário antes"), como no artboard.
- O ciclo novo passa pelo `/contract` (contrato e compromisso zeram) e depois segue o caminho de sempre.
- Formados de todos os ciclos no Perfil.
- Atributos continuam de um ciclo para o outro quando o ciclo novo começa por esse botão.

**Corte mínimo**

1. Função pura `nextCycle` no motor e `createNextCycle` no repositório.
2. Botão "Começar o próximo ciclo" no `CycleEnd`, com o questionário como alternativa.
3. Formados de todos os programas no Perfil.
4. Atributos do Dia 1 do ciclo novo partindo dos do fim do anterior (mesmo perfil).

**Fora de escopo**

- Escolher o Dia 1 do ciclo novo num seletor (NC-D6, NC-Q4).
- Levar as quests em formação para um plano montado pelo questionário ("Refazer o questionário antes" continua
  montando tudo do zero, NC-Q8).
- Número do ciclo nos rótulos ("ciclo 2"), pela mesma razão da MP-D8: refazer o questionário no meio também cria
  programa.
- Marcação diária opcional dos hábitos formados (PRODUCT-SPEC § Fases). Outra fatia.
- Comparar ciclos no Insight, trocar de contrato no meio, aviso de compromisso abaixo de 70% (spec, Fora do corte).
- Artes: o `CycleEnd` continua com a cena da `art-milestones` (`cycleEndScene`, `src/features/milestones/phaseScene.ts`).

**Camadas:** `engine` (ciclo seguinte, formados de vários programas, atributos do Dia 1 do ciclo), `data`
(repositório, sem migration), `app` (`CycleEnd`, ação nova, guarda da rota, Perfil, Insight, celebrações), `i18n`,
`docs` (`SCREENS.md`). Sem `health` e sem `ui`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova, nenhum módulo nativo.

**Dependências**

| Feature | Situação | O que esta usa |
|---------|----------|----------------|
| `milestones-phases` | em `main` (PR #5); `STATE.md` com test `done` | `cycleSummary`, `CycleEndView`, `useCycleEnd`, rota `/cycle-end`, `useMilestoneText`, `phaseScreenDue` (o fim do ciclo só abre sem revisão pendente) |
| `milestones` (fatia 1) | em `main` (PR #4) | Gate do contrato: programa sem contrato vai ao `/contract` até o Dia 66 (`needsContract`, `src/engine/xp/contract.ts:17`; `useOnboardingGate`) |
| `weekly-review` | em `main` | `pendingReview` (`src/engine/progression/pending.ts:34`), `ReviewRepository.getLastReviewedWeek` |
| `reminders` | em `main` | `requestReminderSync`; o agendamento lê `questWeekNumber` (`src/engine/reminders/schedule.ts:90`) |
| `insight-profile` | em `main` | `formedHabits`, `FormedHabitList`, `attributeInsight` |

Working tree: só `specs/` e moves de spec para `docs/features/` (do `/spec --sync`). Nenhum arquivo de código desta
fatia está alterado por outra feature.

**Muda regra do motor?** Acrescenta regras (seção 5). Nenhuma regra existente muda de comportamento para o programa
em andamento. Quatro regras não têm texto que as fixe e entram como provisórias, na opção que muda menos o plano
(NC-R2, NC-R3, NC-R5, NC-R8). Nenhuma constante numérica nova. `COMMITMENT_MIN_RATE = 0.7` segue provisória (MS-Q1,
herdada).

### 1.1 Fontes lidas

- `specs/milestones.md` inteira, incluindo as três notas de auditoria e o texto proposto ao PRODUCT-SPEC.
- `docs/features/milestones-phases/analyze/plan.md` (seções 1, 2, 7, 10 e 11, perguntas MP-Q1 a MP-Q9),
  `STATE.md` e `test/criterios-aceite.md` (como o `/test` chegou ao Dia 67).
- `docs/PRODUCT-SPEC.md` § Montagem do plano (Distribuição na semana), § Progressão semanal e adaptação (rampa,
  semanas 1 a 3, lembretes, fases), § XP, atributos e níveis (tabela de XP, Streaks).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra: KB-4, KB-5, KB-8, KB-10, KB-11.
- `AGENTS.md`, `docs/feature-analysis-guide.md`, `docs/SCREENS.md` (linha `CycleEnd`, "Marcos ao longo dos 66 dias",
  fluxo de backup), `.claude/cycle-policy.md`.
- Artboard `docs/design/prototype/CycleEnd.dc.html`.
- Código: `src/engine/types.ts`, `constants.ts:246-321`, `progression/weeks.ts`, `day.ts`, `ramp.ts`, `pending.ts`,
  `phases.ts`, `review.ts:156-163` e `:248-256`, `cards.ts:57`, `rescue.ts`, `planner/journey.ts`, `planner/schedule.ts`,
  `insight/cycle.ts`, `formed.ts`, `attributes.ts`, `quest.ts:94-120`, `xp/xp.ts`, `xp/attributes.ts`,
  `reminders/schedule.ts:80-100`; `src/data/repositories/ProgramRepository.ts`, `OnboardingRepository.ts`,
  `ReviewRepository.ts:20-34`, `CompletionRepository.ts:183`, `mappers/programMapper.ts`, `backup/upgrade.ts`,
  `backup/validate.ts`, `migrations/0003` e `0004`; `src/features/milestones/*`, `backup/useRedoQuestionnaire.ts`,
  `onboarding/useConfirmOnboarding.ts`, `entryRoute.ts`, `afterOnboarding.ts`, `useOnboardingGate.ts`,
  `profile/useProfileOverview.ts`, `insight/useInsight.ts`, `celebrations/celebrateCompletion.ts`,
  `celebrateReview.ts`; `app/cycle-end.tsx`, `app/(onboarding)/_layout.tsx`, `contract.tsx`, `app/(tabs)/today.tsx:94`
  e `:225`; `src/i18n/pt-BR.ts` (`milestones.cycleEnd`, `today`, `errors`).

**Referências não lidas.** Nenhuma necessária. A spec não cita quadro do app de referência para o ciclo seguinte.

**Artboard `CycleEnd`.** Rótulo dourado "DIA 66 · CICLO 1 COMPLETO", título "Não é a linha de chegada", corpo "3
hábitos formados. As outras quests seguem para o ciclo 2, partindo das metas que você atingiu.", três tiles, card "VÃO
PARA O CICLO 2" com a meta de cada quest, botão dourado "Começar o ciclo 2" e o texto "Refazer o questionário antes".

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| NC-D1 | Seguem as quests com `status = "active"` no fim do programa que estão na última semana em vigor: o mesmo conjunto que o `CycleEnd` já lista. Uma função só (`continuingQuests`) atende a lista e a montagem | Incluir as pausadas | Padrão vigente (MP-D10): pausar ou remover foi escolha de tirar do plano. Usar a mesma função garante que a tela promete exatamente o que o botão faz. MP-Q9 segue aberta |
| NC-D2 | A quest que segue guarda a idade: `ProgramQuest.startDate` continua o primeiro dia da semana 1 dela, no ciclo anterior. Com isso, as regras que contam a semana da quest (`questWeekNumber`) já tratam a quest como antiga: sem versão mínima (KB-4), rampa aberta (`RAMP_START_QUEST_WEEK`), sem lembrete diário (KB-10) | Tratar como quest nova (volta à versão mínima, ao lembrete diário e à espera de 3 semanas da rampa); coluna nova com as semanas já feitas | A quest nova cairia de "30 flexões" para "1 flexão" e voltaria a ter lembrete diário: muda muito o plano. O PRODUCT-SPEC fala de "toda quest nova", e a que segue não é nova. O campo já significa "início da semana 1 da quest", então não precisa de coluna nem de migration. Regra provisória NC-R2, pergunta NC-Q1 |
| NC-D3 | O bônus de início não muda: já conta as conclusões da quest em todos os programas (`countBefore`). A quest que passou de 21 conclusões não volta a ganhar +10 | Recomeçar a contagem por ciclo | Já é o comportamento em `main`, com base na KB-11 (a recompensa ajuda a criar, não a manter). Só fica registrado |
| NC-D4 | Sem valor novo em `QUEST_ORIGINS`. A quest que segue entra com `origin = "plan"`. Quem precisar saber que ela veio de antes compara `startDate < program.startDate` | Valor `"carried"` em `QUEST_ORIGINS` | O valor novo mexe na validação do backup (`schema.ts:160`) e faria a versão anterior recusar o arquivo como inválido. E manter a origem antiga (`"suggestion"`) gastaria uma das 2 vagas de quest nova do ciclo novo (`suggestedSoFar`, `review.ts:161`). Pergunta NC-Q2 |
| NC-D5 | A meta recomeça na atingida: `goal.start` passa a ser a meta da última semana; o alvo não muda; `rampSteps = 0`. A rampa até o alvo segue a regra de sempre, com o `W` do nível de dose | Manter a faixa antiga e levar os passos aprovados | "Partindo das metas atingidas" (PRODUCT-SPEC § Fases). Recontar a faixa a partir da meta atingida dá passos menores: rampa mais lenta, que é a opção conservadora. O tipo `PlanGoal` já é "a faixa da quest neste programa". Regra provisória NC-R3, pergunta NC-Q3 |
| NC-D6 | Dia 1 do ciclo novo é o dia em que você toca "Começar o próximo ciclo". Sem seletor | Seletor de hoje a +14 dias, como no resumo da jornada; o dia seguinte ao Dia 66 (retroativo) | Menor raio: nenhuma tela nova. O retroativo criaria dias passados já perdidos. Regra provisória NC-R5, pergunta NC-Q4 |
| NC-D7 | A quest fica nos mesmos dias da semana: os `days` são deslocados por `daysBetween(início antigo, início novo) mod 7` (KB-8). `acordar` também mantém os dias, mesmo que um deles caia no Dia 1 do ciclo novo | Tirar `acordar` do Dia 1, como no plano do questionário | KB-8 e § Distribuição na semana ("os dias de cada quest se repetem toda semana"). A regra "`acordar` não conta no Dia 1" é do plano montado pelo questionário, em que o Dia 1 começa depois de você acordar. Pergunta NC-Q5 |
| NC-D8 | A semana 1 do ciclo novo repete a última semana em vigor (meta e frequência). O resultado da revisão da semana 10 (avança, mantém, volta) não é aplicado | Aplicar a revisão da semana 10 como se houvesse uma semana 11 | A revisão da semana 10 não gera semana seguinte (`nextWeek` nulo depois do Dia 66). Repetir a última semana muda menos o plano; a revisão da semana 1 do ciclo novo retoma a regra. Regra provisória NC-R8, pergunta NC-Q6 |
| NC-D9 | Nível de dose, âncora, substituto e `flexible` vêm do programa anterior. O perfil é o mesmo (`profile_id` do programa anterior). Nada do questionário é refeito | Recalcular o nível de dose | Sem questionário não há respostas novas para recalcular. Mantém o ritmo da rampa que você já tinha |
| NC-D10 | Nenhuma quest nova entra no início do ciclo; as vagas abertas por graduação só voltam a ser preenchidas na construção, pela revisão | Completar o plano até o número de quests do nível de dose | PRODUCT-SPEC § Fases: "Dias 1-21, fundação: nenhuma quest nova" |
| NC-D11 | Contrato e compromisso zeram: o programa novo nasce sem os dois, e o gate que já existe leva ao `/contract` | Copiar o contrato do ciclo anterior | PRODUCT-SPEC § Ciclo seguinte ("zeram o contrato") e recomendação da spec para o compromisso ("assinado de novo") |
| NC-D12 | Sem quest em formação, o `CycleEnd` mostra só o caminho de hoje: "Começar um ciclo novo" pelo questionário | Criar um programa vazio | Um ciclo sem quest nenhuma não tem o que mostrar na Hoje |
| NC-D13 | Perfil: formados de todos os programas. Se a mesma quest se formou em mais de um, fica a graduação mais recente. O tile "Formados" do `CycleEnd` continua contando só o ciclo que acabou | Só o programa atual (hoje) | PRODUCT-SPEC § Ciclo seguinte ("continuam hábitos formados"). O `CycleEnd` resume o ciclo |
| NC-D14 | Atributos: o Dia 1 de um programa passa a ser o Dia 1 do perfil mais as conclusões dos programas anteriores **do mesmo perfil**. O caminho pelo questionário (perfil novo) continua como hoje | Somar as conclusões de todos os programas, de qualquer perfil | Muda só o caminho novo; o questionário calcula um Dia 1 próprio pelos pilares (PRODUCT-SPEC § Atributos no Dia 1). Pergunta NC-Q7 |
| NC-D15 | As regras de duas semanas da revisão (graduação, sugestão, perguntar se troca, nota de gosto) não olham a semana 10 do ciclo anterior. A revisão lê só o programa (`ReviewRepository.getWeek`) | Ler a última revisão do ciclo anterior | É o comportamento de hoje. A graduação pode atrasar uma semana; é a opção conservadora |
| NC-D16 | A rota `/cycle-end` com revisão pendente redireciona para a Hoje, que abre a revisão | Mostrar o resumo e bloquear só o botão | Fecha o caso de abrir pela URL antes da revisão da semana 10, que ainda pode graduar quests. Mesmo critério da MP-D3 |
| NC-D17 | Criar o ciclo é idempotente: o repositório confere, dentro da transação, que o programa mais recente ainda é o que acabou; se não for, não grava nada e devolve o mais recente. O hook tem trava de toque duplo | Só a trava do hook | Duas abas no navegador ou um toque duplo não criam dois programas |
| NC-D18 | O botão "Começar um ciclo novo" da Hoje (programa terminado) continua abrindo o questionário. O ciclo com as quests só começa pelo `CycleEnd`, que a Hoje abre pelo "Ver o resumo do ciclo" | A Hoje abrir o `/cycle-end` nesse botão | Menor raio. Pergunta NC-Q9 |
| NC-D19 | O rascunho de um questionário refeito, se houver, fica como está. A sessão de revisão é encerrada, como no `useRedoQuestionnaire` | Apagar o rascunho | Apagar dado sem pedir é pior que deixar o rascunho; ele continua descartável em Ajustes |
| NC-D20 | Sem migration e sem mudança no formato do backup (continua 9) | Coluna nova | Tudo cabe nas colunas que existem. A versão anterior lê um backup com o ciclo novo sem erro: `start_date` da quest antes do início do programa é uma data válida |

### 3. Dados (SQLite)

Nenhuma tabela nem coluna nova. Nenhuma migration (a última continua `0009_phase_shown`).

O ciclo novo grava, numa transação:

| Tabela | Linha | Valores |
|--------|-------|---------|
| `programs` | 1 | `profile_id` do programa anterior; `start_date` = hoje; `end_date` = hoje + 65; `dose_level` do anterior; `streak_contract`, `commitment_signed_at`, `phase_shown` nulos; `created_at` = agora |
| `quests_state` | 1 por quest que segue | `quest_id`, `anchor`, `substitute` do anterior; `goal` com `start` = meta atingida (NC-D5); `start_date` = o da quest no programa anterior (NC-D2); `status = 'active'`; `status_since` nulo; `origin = 'plan'` |
| `plan_weeks` | 1 (semana 1) | `start_date` = hoje; `items` = itens da última semana em vigor com `days` deslocados e `rampSteps = 0` |

Programa em andamento: nada muda. As linhas do programa anterior ficam como estão (as quests que seguiram continuam
`active` lá, num programa fechado; ninguém lê `active` fora do programa mais recente).

Leituras novas:

- `ProgramRepository.getGraduatedQuests()`: `quests_state` com `status = 'graduated'` de todos os programas.
- `CompletionRepository.listEarlierInProfile(programId)`: conclusões dos programas anteriores ao `programId` que têm
  o mesmo `profile_id`.

Backup: sem mudança de formato. O teste de ida e volta ganha um caso com dois programas e quest com `start_date`
anterior ao início do programa.

### 4. Contrato: tipos do motor

Tipo novo em `src/engine/types.ts`, depois de `JourneySummary`:

```ts
/** The program that follows a finished one, before it is saved. */
export interface NextCycle {
  program: ProgramInfo;
  /** Quests still in formation: the start of their week 1 is kept and the goal range starts at the goal reached. */
  quests: readonly ProgramQuest[];
  /** Week 1. */
  week: WeekPlan;
}
```

Funções públicas novas (exportadas por `src/engine/progression/index.ts`, salvo indicação):

- `continuingQuests(state: ProgramState): ContinuingItem[]`, com `ContinuingItem = { quest: ProgramQuest; item: WeekItem }`.
- `carriedGoal(goal: PlanGoal, reached: number | null): PlanGoal`.
- `shiftWeekDays(days: readonly DayOffset[], shift: number): DayOffset[]`.
- `nextCycle(input: NextCycleInput): NextCycle`, com `NextCycleInput extends ProgramState { startDate: LocalDate }`.
- `cycleDay1Attributes(profileDay1, earlierCompletions): AttributeScores` em `src/engine/xp/attributes.ts`
  (exportada por `src/engine/xp/index.ts`).
- `formedHabits` muda de contrato só no resultado: sem quest repetida.

Quem quebra: ninguém. `cycleSummary` passa a usar `continuingQuests` sem mudar a saída. `formedHabits` com quests de
um programa só dá o mesmo resultado de hoje (um programa não tem a mesma quest duas vezes, `UNIQUE (program_id,
quest_id)`).

Erro: `startDate` até o Dia 66 do programa anterior lança `INVALID_PROGRESS_INPUT` com `field: "date"` (código que já
existe, com `errors.INVALID_PROGRESS_INPUT` nos dois idiomas).

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| NC-R1 | Seguem as quests ativas no fim que estão na última semana em vigor | PRODUCT-SPEC § Fases ("quests ainda não graduadas seguem"); MP-D10; NC-D1 | - | `nextCycle.test.ts` › "graduada, pausada, removida e de primeira semana não seguem"; `cycle.test.ts` › "a lista do resumo é a do ciclo seguinte" |
| NC-R2 | A quest que segue guarda a semana dela: nada de versão mínima, rampa aberta, sem lembrete diário. **Provisória** | KB-4 e KB-10 contam a semana da quest; PRODUCT-SPEC § Progressão ("toda quest nova"); NC-D2 | `MINIMAL_VERSION_WEEKS`, `RAMP_START_QUEST_WEEK`, `DAILY_REMINDER_WEEKS` (existentes) | `nextCycle.test.ts` › "no Dia 1 do ciclo novo, `questsForDay` pede a meta atingida, sem `minimalPhase`"; "a revisão da semana 1 avança a meta (rampa aberta)"; `reminders.test.ts` › "quest que segue não tem lembrete diário, só resgate" |
| NC-R3 | A meta parte da atingida; o alvo não muda; a rampa recomeça com o `W` do nível de dose. Sim/não e faixa com `targetUnit` ficam como estão. **Provisória** | PRODUCT-SPEC § Fases ("partindo das metas atingidas") e § Progressão (fórmula da meta); NC-D5 | `RAMP_TARGET_WEEK_BY_DOSE` (existente) | `nextCycle.test.ts` › um caso por tipo de meta: `amount`, `steps`, `wake_time`, `bedtime`, `yes_no`, `amount` com `targetUnit`, meta já no alvo |
| NC-R4 | Frequência da última semana; mesmos dias da semana | KB-8; PRODUCT-SPEC § Distribuição na semana ("Dias fixos"); NC-D7 | `DAYS_PER_WEEK` | `nextCycle.test.ts` › deslocamento 0, 3 e 6; quest de dias úteis continua em dias úteis; `acordar` mantém os dias |
| NC-R5 | Dia 1 é a data recebida (hoje, no app); Dia 66 = Dia 1 + 65; a data precisa ser depois do Dia 66 anterior. **Provisória** quanto ao "hoje" | PRODUCT-SPEC § Distribuição ("O Dia 66 é o dia de início + 65"); NC-D6 | `PROGRAM_DAYS` | `nextCycle.test.ts` › datas; "data no Dia 66 lança `INVALID_PROGRESS_INPUT`" |
| NC-R6 | Zeram Dia N, fase, contrato e compromisso | PRODUCT-SPEC § Ciclo seguinte; texto proposto 2 da spec; NC-D11 | - | `nextCycle.test.ts` › `streakContract` nulo; (a fase e o compromisso vêm do programa novo, já testados) |
| NC-R7 | Nenhuma quest nova no início do ciclo | PRODUCT-SPEC § Fases (fundação); NC-D10 | - | `nextCycle.test.ts` › "o ciclo novo tem só as quests que seguem" |
| NC-R8 | A semana 1 repete a última semana em vigor; o resultado da revisão da semana 10 não é aplicado. Nível de dose do programa anterior. **Provisória** | Sem texto; NC-D8, NC-D9 | - | `nextCycle.test.ts` › "semana 10 com passo para trás na revisão: a meta segue a da semana 10" |
| NC-R9 | Formados de todos os ciclos, sem repetir quest, com a graduação mais recente | PRODUCT-SPEC § Ciclo seguinte; NC-D13 | - | `insight.test.ts` › `formedHabits` com dois programas e quest repetida |
| NC-R10 | Atributos do Dia 1 de um ciclo = Dia 1 do perfil + conclusões dos ciclos anteriores do mesmo perfil | PRODUCT-SPEC § Ciclo seguinte ("continuam atributos"); NC-D14 | `ATTRIBUTE_POINTS_PER_COMPLETION` (existente) | `xp.test.ts` › `cycleDay1Attributes` |
| NC-R11 | Bônus de início conta as conclusões da quest em todos os ciclos | KB-11; NC-D3 | `START_BONUS_COMPLETIONS` (existente) | Já coberto (`countBefore` em `CompletionRepository.test.ts`); acrescentar caso com dois programas se não houver |

**Pureza.** `nextCycle` recebe a data do Dia 1; não lê relógio. O app passa `toLocalDate(now)` no toque.

**Casos de referência.** As fixtures `life-reset-run-1/2` não existem no repo (`src/engine/__tests__/fixtures/` tem
outros arquivos; o `/test` da `milestones-phases` registrou o mesmo). A fatia não muda o plano da semana 1 nem o XP
de um programa em andamento, então não há referência a atualizar.

**Catálogo.** Nada muda.

### 6. Saúde

N/A. Nenhuma leitura nova do Apple Health. A meta de `steps` que segue já está gravada no `goal` da quest; o
provider não é chamado na criação do ciclo. O caso "sem dados" não muda.

Notificações: depois de criar o ciclo, `requestReminderSync()`, como no fim do onboarding. As quests que seguem só
geram aviso de resgate (NC-R2).

### 7. Telas

#### 7.1 Rotas e navegação

- `/cycle-end` continua a rota. Guardas: sem programa → `/`; programa não terminado → `/today`; **revisão pendente
  → `/today`** (NC-D16, novo).
- "Começar o próximo ciclo": cria o ciclo e faz `router.dismissAll()` (se `canDismiss`) e `router.replace("/contract")`.
  O layout de onboarding deixa passar porque o programa novo não tem contrato (`app/(onboarding)/_layout.tsx:16`).
  Depois de assinar, `routeAfterContract` leva a `/reminders` ou `/today`, como sempre.
- "Refazer o questionário antes": `useRedoQuestionnaire().start` (vai para `/welcome`), como hoje.
- "Voltar para a Hoje": como hoje.
- Com o ciclo novo criado, o `/cycle-end` pela URL cai em `not_finished` e volta para a Hoje.

#### 7.2 Hooks por caso de uso

| Arquivo | O que faz |
|---------|-----------|
| `src/features/milestones/useStartNextCycle.ts` (novo) | `{ isBusy, errorCode, start() }`. `start`: trava de toque duplo; `openDatabase`; `loadProgramState`; `nextCycle({ ...loaded, startDate: toLocalDate(now) })`; `ProgramRepository.createNextCycle`; `useReviewSession.getState().finish()`; `void requestReminderSync()`; navega. Erro vira `errorCode` (padrão do `useRedoQuestionnaire`) |
| `src/features/milestones/useCycleEnd.ts` | Status novo `review_pending`: lê `ReviewRepository.getLastReviewedWeek` e chama `pendingReview` |
| `src/features/app/loadDay1Attributes.ts` (novo) | `loadDay1Attributes(db, programId, profileDay1)`: lê `listEarlierInProfile` e devolve `cycleDay1Attributes` |
| `src/features/profile/useProfileOverview.ts` | `formed: formedHabits(await programs.getGraduatedQuests())` |
| `src/features/insight/useInsight.ts`, `celebrations/celebrateCompletion.ts`, `celebrateReview.ts` | `day1` passa a vir de `loadDay1Attributes`. Em `celebrateReview`, o `programId` vem de `ProgramRepository.getLatest()` (o contexto não tem programa) |

#### 7.3 Blocos do artboard e quem atende

`CycleEnd` (`CycleEndView`, sobre `CelebrationScreen`):

| Bloco do artboard | Componente |
|-------------------|------------|
| Cena, rótulo, título, corpo, tiles, compromisso | Como hoje |
| Card "Vão para o ciclo 2" | `Card` + `SectionLabel`. Com quest em formação, o rótulo vira `carryLabel` ("Seguem para o próximo ciclo"); sem nenhuma, fica "Ainda em formação" com a frase de lista vazia. Itens como hoje (`inProgressItem`) |
| Botão dourado "Começar o ciclo 2" | `action`: "Começar o próximo ciclo" (`variant="gold"`, `loading` pelo `useStartNextCycle`). Sem quest em formação: "Começar um ciclo novo" pelo questionário, como hoje (NC-D12) |
| Texto "Refazer o questionário antes" | `afterAction`: `Button variant="ghost"` com `accessibilityHint` "Monta um plano novo pelo questionário; as quests acima não seguem". Só aparece quando há quest em formação |
| Nota | `AppText variant="small" tone="muted"`: `nextNote` com quest em formação, `startNote` (texto ajustado) sem |
| "Voltar para a Hoje" | Como hoje |

Props novas do `CycleEndView`: `carrying: boolean` (ocupado criando o ciclo), `carryErrorCode`, `onCarry()`;
`starting`/`errorCode`/`onStart` continuam para o questionário. Enquanto uma das duas ações está ocupada, as duas
ficam desabilitadas.

Nenhum componente novo em `src/ui`. O `Button` já tem `ghost` e o `CelebrationScreen` já tem `action` e `afterAction`.

**Direção visual.** Segue o artboard e os componentes da fatia 2. Não há bloco sem desenho; `brainstorming` não se
aplica.

#### 7.4 Estados

| Tela | Estado | O que aparece |
|------|--------|---------------|
| CycleEnd | com quest em formação | Card "Seguem para o próximo ciclo", botão dourado "Começar o próximo ciclo", nota, "Refazer o questionário antes", "Voltar para a Hoje" |
| CycleEnd | sem quest em formação | Como hoje: "Ainda em formação" com a frase de vazio, "Começar um ciclo novo" (questionário) |
| CycleEnd | criando o ciclo | Botão dourado em `loading`; os outros desabilitados |
| CycleEnd | erro ao criar | `errors.<code>` em `AppText tone="danger"` com `accessibilityRole="alert"`; nada gravado (transação) |
| CycleEnd | revisão pendente (pela URL) | Redireciona para a Hoje, que abre a revisão |
| CycleEnd | toque duplo | Uma criação só (trava no hook e conferência no repositório) |
| Contract | ciclo novo | A tela de sempre, com a data do novo Dia 66 no compromisso |
| Hoje | Dia 1 do ciclo novo | Quests que seguiram, com a meta atingida, sem o selo de versão mínima; sem tela de fase |
| Insight | Dia 1 do ciclo novo | "Dia 1 de 66 · Fundação"; radar com o Dia 1 igual aos atributos do fim do ciclo anterior |
| Perfil | ciclo novo | Nível e XP como antes; formados do ciclo anterior na lista |

### 8. i18n

Mesma árvore em pt-BR e en (pt-BR é a referência; en é tradução fiel, via `/i18n-sync`). Dentro de
`milestones.cycleEnd`:

```ts
carryLabel: "Seguem para o próximo ciclo",
next: "Começar o próximo ciclo",
nextNote:
  "Essas quests continuam com as metas que você atingiu, nos mesmos dias da semana. XP, nível, atributos e hábitos formados continuam; o Dia, a fase, o contrato e o compromisso recomeçam.",
redoFirst: "Refazer o questionário antes",
redoFirstHint: "Monta um plano novo pelo questionário; as quests acima não seguem.",
// texto alterado:
startNote: "O ciclo novo começa pelo questionário. XP, nível e hábitos formados continuam.",
```

- `startNote` muda porque os formados passam a continuar também por esse caminho (NC-D13); os atributos não
  (NC-D14).
- Nenhum `errors.<CODE>` novo: a criação usa `DB_WRITE_FAILED` e `INVALID_PROGRESS_INPUT`, que existem.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/nextCycle.test.ts` (novo) | NC-R1 a NC-R8: conjunto que segue, `startDate` da quest mantido, metas por tipo, `rampSteps = 0`, frequência, deslocamento dos dias, datas do programa, contrato nulo, erro de data; integração com `questsForDay` (Dia 1 sem `minimalPhase`) e `reviewWeek` (semana 1 com rampa aberta) |
| Motor | `src/engine/__tests__/cycle.test.ts` | `inProgress` do resumo igual às quests de `nextCycle` |
| Motor | `src/engine/__tests__/reminders.test.ts` | Quest que segue: só resgate, nenhum lembrete diário |
| Motor | `src/engine/__tests__/insight.test.ts` | `formedHabits` com dois programas e quest repetida; histórico da quest que segue começa na semana 1 do ciclo novo (`questHistory`) |
| Motor | `src/engine/__tests__/xp.test.ts` | `cycleDay1Attributes` |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` | `createNextCycle` grava programa, quests (com `start_date` antigo e `origin = 'plan'`) e semana 1; reaproveita o `profile_id`; segunda chamada não grava; falha no meio não deixa linha; `getGraduatedQuests` de dois programas |
| Dados | `src/data/__tests__/CompletionRepository.test.ts` | `listEarlierInProfile` exclui o programa atual e os de outro perfil; `countBefore` com dois programas |
| Dados | `src/data/__tests__/BackupRepository.test.ts` | Ida e volta com dois programas e quest com `start_date` anterior ao início do programa |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade das chaves novas |

Telas não têm teste unitário na v1: viram passada do `/test`.

### 10. O que o `/test` vai percorrer

**Como chegar ao fim do ciclo no navegador.** Nenhum programa real chega ao Dia 66 antes de janeiro de 2027. O repo
já tem o ferramental, usado no `/test` da `milestones-phases` (`docs/features/milestones-phases/test/criterios-aceite.md`,
"Ambiente"):

- Relógio: init script do `agent-browser` que troca o `Date` pelo `hrpgClockOffsetMs` do `localStorage` (script em
  `docs/features/today-screen/analyze/plan.md`, seção do relógio). Trocar o dia com `localStorage` e `reload`, sem
  `open`, para não cair no `Invalid VFS state`.
- Banco: pelo console, com o `openDatabase` achado pelo `verboseName` em `__r.getModules()`.
- Roteiro: criar o programa pelo questionário com Dia 1 no dia real; deslocar o relógio para o Dia 67 (Dia 1 + 66,
  ao meio-dia); pelo console, inserir uma semana 10 em `plan_weeks` com metas acima do início (por exemplo `push_ups`
  com meta 20 e 3 dias, `water` com 2,5), conclusões em alguns dias e uma quest graduada (`status = 'graduated'`,
  `status_since`); fazer a revisão da semana 10 pela tela. O `CycleEnd` abre ao voltar para a Hoje.
- Porta: `CI=1 pnpm exec expo start --web --port <livre>`, devolvida no fim.

Viewports 390 × 844 e 375 × 667; pt-BR e en.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| NC-T1 | Resumo com quests que seguem | Dia 67, revisão da semana 10 feita | Card "Seguem para o próximo ciclo" com as metas da semana 10; botão dourado "Começar o próximo ciclo"; nota; "Refazer o questionário antes"; "Voltar para a Hoje" |
| NC-T2 | Começar o próximo ciclo | Tocar o botão | Vai para `/contract` com o Dia 66 = hoje + 65; assinar leva a `/reminders` ou `/today`. Banco: programa novo com o mesmo `profile_id`, `start_date` = hoje simulado, contrato e compromisso nulos até assinar; `quests_state` com o `start_date` antigo e `origin = 'plan'`; `plan_weeks` semana 1 com as metas da semana 10, `rampSteps` 0 e dias deslocados |
| NC-T3 | Dia 1 do ciclo novo | Depois do NC-T2 | Hoje com as quests que seguiram, meta atingida ("20 flexões", não "1 flexão"), sem o selo de versão mínima; nenhuma tela de fase; Insight "Dia 1 de 66 · Fundação" |
| NC-T4 | Mesmos dias da semana | Comparar a semana 10 e a semana 1 nova | Cada quest cai nos mesmos dias da semana de antes (calendário da quest ou faixa de dias) |
| NC-T5 | O que continua | Insight e Perfil depois do NC-T2 | Nível e XP iguais; radar com o Dia 1 igual aos atributos do fim do ciclo anterior; Perfil lista o formado do ciclo anterior |
| NC-T6 | Toque duplo | Tocar duas vezes rápido | Um programa novo só (`SELECT COUNT(*) FROM programs`) |
| NC-T7 | Refazer o questionário antes | No `CycleEnd`, tocar o texto | Vai para `/welcome`; nenhum programa criado até confirmar o questionário |
| NC-T8 | Sem quest em formação | Todas as ativas graduadas pelo console | Só "Começar um ciclo novo" (questionário), "Ainda em formação" com a frase de vazio; sem "Refazer o questionário antes" |
| NC-T9 | Revisão pendente pela URL | Dia 67 sem a revisão da semana 10; abrir `/cycle-end` | Vai para a Hoje, que abre a revisão |
| NC-T10 | Depois de começar | Abrir `/cycle-end` pela URL no Dia 1 do ciclo novo | Volta para a Hoje |
| NC-T11 | Rampa aberta | Relógio + 7 dias, semana 1 com 100% pelo console, revisar | A meta da quest que seguiu sobe na revisão da semana 1 (sem "a rampa ainda não começou") |
| NC-T12 | Erro ao criar | Pelo console, `CREATE TRIGGER nc_fail BEFORE INSERT ON plan_weeks BEGIN SELECT RAISE(ABORT, 'simulated'); END;` e tocar o botão | Mensagem de erro de gravação; nenhum programa novo; `DROP TRIGGER nc_fail` e tocar de novo funciona |
| NC-T13 | Backup | Exportar depois do NC-T2 e importar | Importa sem erro; Hoje igual |
| NC-T14 | iPhone SE e inglês | 375 × 667, en | `CycleEnd` rola até o fim; nenhum texto cortado; "Start the next cycle" cabe no botão |

**Só no iPhone (🔒):** a primeira abertura real depois do Dia 66 com o relógio do aparelho; a transação no SQLite
nativo; os lembretes agendados no iOS depois do ciclo novo (quests que seguiram só com resgate); VoiceOver no
`CycleEnd` (o `accessibilityHint` do "Refazer o questionário antes"). Viram a pendência NC-P2.

## Etapa 2. Blueprint técnico

### 10.1 Engine

Árvore:

```
src/engine/
  types.ts                         ← NextCycle
  progression/nextCycle.ts         ← novo: continuingQuests, carriedGoal, shiftWeekDays, nextCycle
  progression/index.ts             ← exports
  insight/cycle.ts                 ← usa continuingQuests
  insight/formed.ts                ← sem quest repetida
  xp/attributes.ts                 ← cycleDay1Attributes
  xp/index.ts                      ← export
  __tests__/nextCycle.test.ts      ← novo
  __tests__/cycle.test.ts, insight.test.ts, reminders.test.ts, xp.test.ts
```

O arquivo fica em `progression/` e não em `planner/`: ele usa `weekInForce` e `lastWeekNumber`, e `progression/ramp.ts`
já importa de `planner/goals.ts`; pôr no planner criaria import circular. O `contends_on` da spec que citava
`src/engine/planner/compose.ts` não se confirma.

**`src/engine/progression/nextCycle.ts`**:

```ts
import { addDays, daysBetween } from "../calendar";
import { DAYS_PER_WEEK, PROGRAM_DAYS } from "../constants";
import type { DayOffset, LocalDate, NextCycle, PlanGoal, ProgramQuest, WeekItem } from "../types";
import { type ProgramState, validateProgramState } from "./day";
import { invalidProgress, validateLocalDate } from "./validate";
import { lastWeekNumber, weekInForce } from "./weeks";

const FIRST_WEEK = 1;

export interface ContinuingItem {
  quest: ProgramQuest;
  /** The quest in the last week in force. */
  item: WeekItem;
}

/** Quests still active at the end, in plan order, with what the last week in force asked of them. */
export function continuingQuests(state: ProgramState): ContinuingItem[] {
  const lastWeek = weekInForce(state.weeks, lastWeekNumber(state.program));
  return state.quests.flatMap((quest) => {
    if (quest.status !== "active") return [];
    const item = lastWeek?.items.find((candidate) => candidate.questId === quest.questId);
    return item ? [{ quest, item }] : [];
  });
}

/** The goal range of the next cycle starts at the goal reached; the target stays. */
export function carriedGoal(goal: PlanGoal, reached: number | null): PlanGoal {
  if (reached === null || goal.kind === "yes_no") return goal;
  // Lines → pages has no conversion, so that range never moves.
  if (goal.kind === "amount" && goal.targetUnit !== undefined) return goal;
  return { ...goal, start: reached };
}

/** Offsets of the same weekdays in a program that starts `shift` days later in the week. */
export function shiftWeekDays(days: readonly DayOffset[], shift: number): DayOffset[] {
  return days
    .map((day) => (((day - shift) % DAYS_PER_WEEK) + DAYS_PER_WEEK) % DAYS_PER_WEEK)
    .sort((a, b) => a - b);
}

export interface NextCycleInput extends ProgramState {
  /** Day 1 of the next cycle, after Day 66 of `program`. */
  startDate: LocalDate;
}

/**
 * The cycle after Day 66: the quests still in formation go on from the goal they reached, on the same weekdays,
 * and keep the weeks they already have, so they are not new quests again.
 */
export function nextCycle(input: NextCycleInput): NextCycle {
  validateProgramState(input);
  validateLocalDate(input.startDate);
  if (input.startDate <= input.program.endDate) throw invalidProgress("date");
  const { startDate } = input;
  const shift = daysBetween(input.program.startDate, startDate) % DAYS_PER_WEEK;
  const carried = continuingQuests(input);
  return {
    program: {
      startDate,
      endDate: addDays(startDate, PROGRAM_DAYS - 1),
      doseLevel: input.program.doseLevel,
      streakContract: null,
    },
    quests: carried.map(({ quest, item }) => ({
      ...quest,
      goal: carriedGoal(quest.goal, item.goal),
      status: "active",
      statusSince: null,
      origin: "plan",
    })),
    week: {
      weekNumber: FIRST_WEEK,
      startDate,
      items: carried.map(({ item }) => ({ ...item, days: shiftWeekDays(item.days, shift), rampSteps: 0 })),
    },
  };
}
```

O `/develop` confere se `addDays`/`daysBetween` vêm de `../calendar` (vêm: `calendar.ts:31`, `:38`).

**`insight/cycle.ts`** (pseudo-diff):

```diff
-import { isInProgram, lastWeekNumber, weekInForce } from "../progression/weeks";
+import { continuingQuests } from "../progression/nextCycle";
+import { isInProgram } from "../progression/weeks";
 …
-  const lastWeek = weekInForce(input.weeks, lastWeekNumber(program));
   return {
 …
-    inProgress: input.quests.flatMap((quest) => {
-      if (quest.status !== "active") return [];
-      const item = lastWeek?.items.find((candidate) => candidate.questId === quest.questId);
-      if (!item) return [];
-      return [ { questId: …, goalDisplay: goalDisplay(quest.goal), goal: item.goal, frequency: item.frequency } ];
-    }),
+    inProgress: continuingQuests(input).map(({ quest, item }) => ({
+      questId: quest.questId,
+      goalDisplay: goalDisplay(quest.goal),
+      goal: item.goal,
+      frequency: item.frequency,
+    })),
```

**`insight/formed.ts`**:

```ts
/** Graduated quests by graduation date, one per quest (its latest graduation); ties keep the input order. */
export function formedHabits(quests: readonly ProgramQuest[]): FormedHabit[] {
  const latest = new Map<QuestId, FormedHabit>();
  for (const quest of quests) {
    if (quest.status !== "graduated" || quest.statusSince === null) continue;
    const known = latest.get(quest.questId);
    if (!known || quest.statusSince > known.graduatedOn)
      latest.set(quest.questId, { questId: quest.questId, graduatedOn: quest.statusSince });
  }
  return [...latest.values()].sort(byGraduation);
}
```

(`byGraduation` é o comparador que já está no arquivo, extraído; a ordem estável dos empates passa a ser a ordem de
inserção no `Map`, que é a ordem de entrada.)

**`xp/attributes.ts`**:

```ts
/** Day 1 of a cycle: the profile's Day 1 plus every completion of the earlier cycles of the same profile. */
export function cycleDay1Attributes(
  profileDay1: AttributeScores,
  earlierCompletions: readonly CompletionRecord[],
): AttributeScores {
  return currentAttributes(profileDay1, earlierCompletions);
}
```

### 10.2 Data

Sem migration. `src/data/repositories/ProgramRepository.ts`:

```ts
export interface CreateNextCycleInput {
  /** The program that just ended; nothing is written when a newer one already exists. */
  fromProgramId: number;
  cycle: NextCycle;
}

const INSERT_FULL_QUEST_STATE = `INSERT INTO quests_state
  (program_id, quest_id, anchor, goal, substitute, start_date, status, status_since, origin)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

/** Program, quests and week 1 of the next cycle in one transaction, for the same profile. */
async createNextCycle(
  { fromProgramId, cycle }: CreateNextCycleInput,
  now: Date,
): Promise<{ programId: number; created: boolean }> {
  try {
    return await this.db.transaction(async (tx) => {
      const latest = await tx.get<{ id: number; profile_id: number }>(
        "SELECT id, profile_id FROM programs ORDER BY id DESC LIMIT 1",
      );
      if (!latest) throw new DataError("DB_WRITE_FAILED");
      if (latest.id !== fromProgramId) return { programId: latest.id, created: false };
      const createdAt = now.toISOString();
      const { lastInsertRowId: programId } = await tx.run(INSERT_PROGRAM, [
        latest.profile_id,
        cycle.program.startDate,
        cycle.program.endDate,
        cycle.program.doseLevel,
        createdAt,
      ]);
      for (const quest of cycle.quests) await tx.run(INSERT_FULL_QUEST_STATE, programQuestToParams(programId, quest));
      await tx.run(INSERT_PLAN_WEEK, [
        programId,
        cycle.week.weekNumber,
        cycle.week.startDate,
        JSON.stringify(cycle.week.items),
        createdAt,
      ]);
      return { programId, created: true };
    });
  } catch (cause) {
    throw isDataError(cause) ? cause : new DataError("DB_WRITE_FAILED", { cause });
  }
}

async getGraduatedQuests(): Promise<StoredQuestState[]> {
  const rows = await this.db.all<QuestStateRow>(
    `SELECT id, program_id, quest_id, anchor, goal, substitute, start_date, status, status_since, origin
      FROM quests_state WHERE status = 'graduated' ORDER BY program_id, id`,
  );
  return rows.map(rowToStoredQuestState);
}
```

O `ReviewRepository` tem o mesmo `INSERT` de nove colunas (`ReviewRepository.ts:26`). O `/develop` pode exportar a
constante de `programMapper.ts` e usar nos dois, se ficar mais simples que duplicar; não é obrigatório.

`src/data/repositories/CompletionRepository.ts`:

```ts
/** Completions of the programs before `programId` that belong to the same profile: they carry the attributes over. */
async listEarlierInProfile(programId: number): Promise<StoredCompletion[]> {
  const rows = await this.db.all<CompletionRow>(
    `SELECT c.id, c.program_id, c.quest_id, c.date, c.minimal, c.created_at
      FROM completions c JOIN programs p ON p.id = c.program_id
      WHERE p.profile_id = (SELECT profile_id FROM programs WHERE id = ?) AND p.id < ?
      ORDER BY c.date, c.id`,
    [programId, programId],
  );
  return rows.map(rowToStoredCompletion);
}
```

Backup: nada muda em `schema.ts`, `upgrade.ts` nem `validate.ts`.

### 10.3 Health

N/A.

### 10.4 UI (`src/ui`)

N/A. Nenhum componente novo nem token novo.

### 10.5 App, features e estado

Árvore:

```
app/
  cycle-end.tsx                          ← useStartNextCycle, guarda review_pending
src/features/
  app/loadDay1Attributes.ts              ← novo
  milestones/useStartNextCycle.ts        ← novo
  milestones/useCycleEnd.ts              ← status review_pending
  milestones/CycleEndView.tsx            ← ação principal, "Refazer o questionário antes", rótulo do card
  milestones/useMilestoneText.ts         ← textos novos
  profile/useProfileOverview.ts          ← formados de todos os programas
  insight/useInsight.ts                  ← day1 do ciclo
  celebrations/celebrateCompletion.ts    ← day1 do ciclo
  celebrations/celebrateReview.ts        ← day1 do ciclo
```

**`useStartNextCycle.ts`**:

```ts
export interface StartNextCycle {
  isBusy: boolean;
  errorCode: ErrorCode | null;
  start(): Promise<void>;
}

export function useStartNextCycle(): StartNextCycle {
  const [isBusy, setIsBusy] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const busyRef = useRef(false);

  async function start(): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setErrorCode(null);
    try {
      const now = new Date();
      const db = await openDatabase();
      const loaded = await loadProgramState(db);
      if (!loaded) return router.replace("/");
      const cycle = nextCycle({ ...loaded, startDate: toLocalDate(now) });
      await new ProgramRepository(db).createNextCycle({ fromProgramId: loaded.program.id, cycle }, now);
      useReviewSession.getState().finish();
      void requestReminderSync();
      if (router.canDismiss()) router.dismissAll();
      router.replace("/contract");
    } catch (error) {
      setErrorCode(toErrorCode(error));
    } finally {
      busyRef.current = false;
      setIsBusy(false);
    }
  }

  return { isBusy, errorCode, start };
}
```

Com `created: false` (outro toque ou outra aba já criou), o caminho é o mesmo: vai ao `/contract`, e o gate leva à
Hoje se o contrato já estiver assinado.

**`useCycleEnd.ts`**:

```diff
 type CycleEndState =
   | …
   | { status: "not_finished" }
+  | { status: "review_pending" }
   | { status: "ready"; summary: CycleSummary };
 …
   const [loaded, totalXp] = await Promise.all([loadProgramState(db), new XpRepository(db).total()]);
   if (!loaded) return { status: "no_program" };
   if (today <= loaded.program.endDate) return { status: "not_finished" };
+  const lastReviewedWeek = await new ReviewRepository(db).getLastReviewedWeek(loaded.program.id);
+  if (pendingReview({ ...loaded, today, lastReviewedWeek }) !== null) return { status: "review_pending" };
```

**`app/cycle-end.tsx`**:

```diff
+  const next = useStartNextCycle();
 …
-  if (data.status === "not_finished") return <Redirect href="/today" />;
+  if (data.status === "not_finished" || data.status === "review_pending") return <Redirect href="/today" />;
 …
     <CycleEndView
       summary={data.summary}
+      carrying={next.isBusy}
+      carryErrorCode={next.errorCode}
+      onCarry={() => void next.start()}
       starting={redo.isBusy}
       errorCode={redo.errorCode}
       onStart={() => void redo.start()}
```

**`CycleEndView.tsx`** (pseudo-diff da parte que muda):

```diff
+  const canCarry = summary.inProgress.length > 0;
+  const busy = carrying || starting;
+  const action = canCarry
+    ? { label: text.next, onPress: onCarry, variant: "gold" as const, disabled: busy, loading: carrying }
+    : { label: text.start, onPress: onStart, variant: "gold" as const, disabled: busy, loading: starting };
 …
-      action={{ label: text.start, onPress: onStart, variant: "gold", disabled: starting, loading: starting }}
+      action={action}
       afterAction={
         <>
-          {errorCode ? (…) : null}
+          {carryErrorCode ?? errorCode ? (… t(`errors.${carryErrorCode ?? errorCode}`) …) : null}
           <AppText variant="small" tone="muted">
-            {text.startNote}
+            {canCarry ? text.nextNote : text.startNote}
           </AppText>
+          {canCarry ? (
+            <Button variant="ghost" label={text.redoFirst} accessibilityHint={text.redoFirstHint}
+              disabled={busy} loading={starting} onPress={onStart} />
+          ) : null}
           <Button variant="ghost" label={text.back} onPress={onBack} />
         </>
       }
 …
-        <SectionLabel>{text.inProgressLabel}</SectionLabel>
+        <SectionLabel>{canCarry ? text.carryLabel : text.inProgressLabel}</SectionLabel>
```

O `/develop` confere se o `Button` aceita `accessibilityHint`; se não aceitar, a dica vira `accessibilityLabel`
completo ou fica de fora, registrando no handoff.

**`loadDay1Attributes.ts`**:

```ts
/** Day 1 attributes of the program: the profile's, plus what the earlier cycles of the same profile added. */
export async function loadDay1Attributes(
  db: DbAdapter,
  programId: number,
  profileDay1: AttributeScores,
): Promise<AttributeScores> {
  const earlier = await new CompletionRepository(db).listEarlierInProfile(programId);
  return cycleDay1Attributes(profileDay1, earlier);
}
```

Chamadas: `useInsight.ts:55` (`loaded.program.id`), `celebrateCompletion.ts:51` (`context.program.id`),
`celebrateReview.ts:34` (`(await new ProgramRepository(context.db).getLatest())?.id`; sem programa, mantém o Dia 1
do perfil).

**`useProfileOverview.ts`**: `formed: formedHabits(await new ProgramRepository(db).getGraduatedQuests())`, lido no
mesmo `Promise.all`.

**`useMilestoneText.ts`**: campos `carryLabel`, `next`, `nextNote`, `redoFirst`, `redoFirstHint` na interface e no
retorno.

### 10.6 i18n

Chaves da seção 8 em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, dentro de `milestones.cycleEnd`, e o `startNote`
alterado nos dois. Usar `/i18n-sync`.

### 10.7 Docs

- `docs/SCREENS.md`: linha `CycleEnd` (`:124`) passa a dizer "as quests em formação seguem para o próximo ciclo pelo
  botão principal; refazer o questionário é a alternativa", e "Sai para" ganha `Contract`. No fluxo (`:228`), acrescentar
  `CycleEnd -- começar o próximo ciclo --> Contract`.
- A spec `specs/milestones.md` é do `/spec --sync`: este plano não a edita.

### 10.8 Ordem de implementação e commits

1. `feat(engine): carry the quests in formation into the next cycle` (`types.ts`, `progression/nextCycle.ts`,
   `progression/index.ts`, `insight/cycle.ts`, `nextCycle.test.ts`, `cycle.test.ts`, `reminders.test.ts`).
2. `feat(engine): keep formed habits and attributes across cycles` (`insight/formed.ts`, `xp/attributes.ts`,
   `xp/index.ts`, `insight.test.ts`, `xp.test.ts`).
3. `feat(data): create the next cycle and read across programs` (`ProgramRepository.ts`, `CompletionRepository.ts`,
   testes de dados).
4. `feat(app): start the next cycle from the end of cycle screen` (`app/cycle-end.tsx`, `useStartNextCycle.ts`,
   `useCycleEnd.ts`, `CycleEndView.tsx`, `useMilestoneText.ts`).
5. `feat(app): carry formed habits and attributes into the next cycle` (`loadDay1Attributes.ts`,
   `useProfileOverview.ts`, `useInsight.ts`, `celebrateCompletion.ts`, `celebrateReview.ts`).
6. `feat(i18n): next cycle texts`.
7. `docs(docs): next cycle in the screen inventory` (`SCREENS.md`).
8. `docs(features): milestones-next-cycle`.

## Pendências manuais

O `/develop` não as satisfaz e o `/test` não reprova por elas: não são código.

- **NC-P1. Exportar um backup antes de tocar "Começar o próximo ciclo" no seu programa** (quando: no fim do seu
  primeiro ciclo, por volta de janeiro de 2027). Por quê: não há como desfazer o ciclo novo dentro do app; o backup é
  a volta. Não há migration nesta fatia. Como: Ajustes → Exportar backup → salvar no Arquivos; depois tocar o botão.
- **NC-P2. Conferir no iPhone o começo do ciclo seguinte com o relógio real** (quando: na primeira abertura depois do
  seu Dia 66). Por quê: o navegador simula o dia por script e não agenda notificação do iOS; a transação no SQLite
  nativo e o VoiceOver também ficam de fora. Como: fazer a revisão da semana 10, ver o resumo, tocar "Começar o
  próximo ciclo", assinar o contrato e conferir na Hoje as quests com as metas atingidas; nos dias seguintes, ver que
  as quests que seguiram só mandam aviso de resgate, sem lembrete diário; com o VoiceOver, ouvir a dica de "Refazer o
  questionário antes".

O `/review` copia as duas para `docs/PENDING.md`.

## Pós-entrega

- O Expo Go pega a mudança sozinho; sem módulo nativo, sem permissão nova, sem reinstalar.
- Sem migration e sem mudança no formato do backup.
- Rollback: reverter os commits deixa no banco o programa do ciclo novo, que a versão anterior lê normalmente (a quest
  com `start_date` antigo só fica sem versão mínima, pela mesma conta de `questWeekNumber`). Os formados do ciclo
  anterior voltam a sumir do Perfil e os atributos voltam ao Dia 1 do perfil.

## Perguntas em aberto

| # | Pergunta | Opções | Adotada | Por quê |
|---|----------|--------|---------|---------|
| NC-Q1 | A quest que segue volta à versão mínima, ao lembrete diário e à espera da rampa, como quest nova? | Guarda as semanas que tem (sem mínima, sem lembrete diário, rampa aberta) · recomeça como quest nova | Guarda as semanas (NC-D2, NC-R2, provisória) | Muda menos o plano: a meta atingida não cai para a versão mínima. KB-4 e KB-10 já contam a semana de cada quest. Texto proposto ao PRODUCT-SPEC § Fases, depois de "O Dia 66 não é a linha de chegada": "A quest que segue guarda as semanas que já tem: não volta à versão mínima nem ao lembrete diário, e o bônus de início conta as conclusões de todos os ciclos." Recomendação: aprovar |
| NC-Q2 | Como marcar a quest que veio do ciclo anterior? | Sem marca nova (`origin = "plan"`, reconhecível por `startDate` antes do início do programa) · valor `"carried"` em `QUEST_ORIGINS` · coluna nova | Sem marca nova (NC-D4) | Nenhuma tela precisa da marca agora; o valor novo mexe no backup. Se alguma tela futura quiser o selo "veio do ciclo anterior", a comparação de datas basta |
| NC-Q3 | Como a meta sobe no ciclo novo? | Faixa recomeça na meta atingida, com o `W` do nível de dose · faixa antiga com os passos aprovados levados | Faixa recomeça (NC-D5, NC-R3, provisória) | Passos menores, rampa mais lenta. Texto proposto ao PRODUCT-SPEC § Fases: "A meta começa na atingida e sobe até o alvo pela rampa do nível de dose, contada de novo a partir dali." Recomendação: aprovar |
| NC-Q4 | Quando é o Dia 1 do ciclo novo? | O dia em que você toca o botão · seletor de hoje a +14 dias, como no resumo da jornada · o dia seguinte ao Dia 66 | O dia do toque (NC-D6, NC-R5, provisória) | Sem tela nova. Efeito colateral: quem começa no Dia 67 deixa de poder corrigir o Dia 66 pela Hoje, porque a Hoje passa a mostrar o programa novo (o mesmo acontece hoje ao refazer o questionário). Recomendação: manter; o seletor pode vir depois se fizer falta |
| NC-Q5 | `acordar` pode cair no Dia 1 do ciclo novo? | Sim, mantém os dias da semana · tira o Dia 1, como no plano do questionário | Sim (NC-D7) | KB-8 (mesmos dias da semana). A regra do Dia 1 existe porque o onboarding acontece depois de você acordar; no ciclo seguinte você já vem fazendo a quest. Recomendação: manter |
| NC-Q6 | A revisão da semana 10 vale para o ciclo novo? | Não: a semana 1 repete a semana 10 · sim: aplica avançar, manter ou voltar, como se houvesse semana 11 | Não (NC-D8, NC-R8, provisória) | Muda menos o plano; a revisão da semana 1 retoma a regra. Recomendação: manter |
| NC-Q7 | Os atributos continuam também quando o ciclo novo começa pelo questionário? | Só pelo botão do ciclo seguinte (mesmo perfil) · em todo programa novo, somando as conclusões de todos os programas ao Dia 1 do perfil novo | Só pelo botão (NC-D14) | O questionário calcula um Dia 1 pelos pilares, e o refazer no meio do programa ("mudança de vida") também cria programa. Somar os dois mistura avaliação nova com pontos antigos. **Pede decisão sua:** o PRODUCT-SPEC diz "continuam atributos" sem dizer o caminho |
| NC-Q8 | "Refazer o questionário antes" leva as quests em formação para o plano novo? | Não, monta do zero (hoje) · sim, já marcadas no plano montado | Não (fora do corte) | Exige mexer no planner e na revisão do plano. Recomendação: manter fora; abrir spec se quiser |
| NC-Q9 | O botão "Começar um ciclo novo" da Hoje (programa terminado) deve abrir o resumo em vez do questionário? | Mantém o questionário · abre o `/cycle-end` | Mantém (NC-D18) | Menor raio. Com a 2c, há dois botões de "começar" com sentidos diferentes (Hoje: questionário; resumo: próximo ciclo). Recomendação: trocar numa fatia de polimento, se o rótulo confundir |
| NC-Q10 | Pausadas seguem para o próximo ciclo? (herdada da MP-Q9) | Não · sim | Não (NC-D1) | Pausar foi escolha de tirar do plano. Recomendação: manter |
| NC-Q11 | Texto do PRODUCT-SPEC § Ciclo seguinte | Hoje: "zeram o Dia N, a fase e o contrato; continuam XP, nível, atributos e hábitos formados." Proposto: "zeram o Dia N, a fase, o contrato e o compromisso; continuam XP, nível, atributos (o Dia 1 do ciclo novo parte dos atributos do fim do anterior) e hábitos formados (de todos os ciclos). O Dia 1 é o dia em que você começa o ciclo, e cada quest fica nos mesmos dias da semana." | Proposto (não aplicado) | Junta o texto proposto 2 da spec com NC-D6, NC-D7, NC-D13 e NC-D14. Recomendação: aprovar junto com NC-Q1 e NC-Q3 |
