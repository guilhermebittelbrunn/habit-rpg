# Plano: milestones, fatia 2 (troca de fase e Dia 66)

Spec: [`specs/milestones.md`](../../../../specs/milestones.md), fatia 2. Roadmap F4. A fatia 1 (contrato,
compromisso e marco do contrato) está em `main` desde a PR #4 e tem o histórico em
[`docs/features/milestones/`](../../milestones/STATE.md). Este plano segue o precedente das subtarefas do épico
`rules-engine` (`docs/features/rules-engine-planner/`): slug próprio, `spec: milestones` no `STATE.md`.

Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada decisão que dependia dele está em
"Perguntas em aberto", com a opção adotada e o motivo.

**Numeração.** Ids locais: `MP-D` (decisão), `MP-R` (regra), `MP-Q` (pergunta), `MP-P` (pendência) e `MP-T`
(fluxo do `/test`). O `/review` renumera se precisar.

**Working tree.** Três features implementadas e ainda sem commit dividem arquivos com esta: `quantity-progress`
(migration `0008`, backup, `types.ts`, `progression/index.ts`, `useTodayQuests.ts`, i18n), `art-today-states` e
`art-character-identity` (`today.tsx`, `scenes.ts`, i18n, `AGENTS.md`, `SCREENS.md`, `PENDING.md`). A seção 10.9
lista cada arquivo compartilhado e o que isso obriga no plano de commits.

## Etapa 1. Análise

### 1. Contexto

As fases dos 66 dias já mudam regras no motor: `programPhase` (`src/engine/progression/weeks.ts:93`) devolve
`foundation`, `building`, `consolidation` ou `after`, e a revisão só sugere quest nova na construção
(`src/engine/progression/review.ts:160-163`). Nenhuma tela avisa quando a fase muda. O Insight não mostra nem o
"Dia N de 66" (`app/(tabs)/insight.tsx:40`, só o título). O fim do programa é um parágrafo e um botão na Hoje
(`app/(tabs)/today.tsx:218-222`): o botão "Começar um ciclo novo" abre o questionário de novo
(`useRedoQuestionnaire`, `src/features/backup/useRedoQuestionnaire.ts:42-48`).

O PRODUCT-SPEC § Progressão semanal e adaptação › Fases dos 66 dias pede: "na primeira abertura do Dia 22 e do Dia
45, uma tela explica a fase que começa. A fase atual aparece no Insight, ao lado de 'Dia N de 66'." E diz que "o
Dia 66 não é a linha de chegada" (KB-5).

**Objetivos desta fatia**

- Tela `PhaseChange` na primeira abertura a partir do Dia 22 (construção) e do Dia 45 (consolidação), na fila das
  celebrações, com o que muda na fase e a linha das três fases.
- Fase atual no Insight, num rótulo acima do título: "Dia 14 de 66 · Fundação".
- Tela `CycleEnd` na primeira abertura depois do Dia 66, já com a última revisão salva: nível, quests feitas,
  hábitos formados no ciclo, resultado do compromisso com a porcentagem e as quests ainda em formação com a meta
  atingida.
- Gravar que cada tela já foi vista de um jeito que sobrevive a fechar o app e ao backup.

**Corte mínimo**

1. `PhaseChange` no Dia 22 e no Dia 45, uma vez por programa.
2. Fase no Insight.
3. `CycleEnd` uma vez depois do Dia 66, e de novo por um botão na Hoje.

**Desvio do corte da spec (MP-D1, pergunta MP-Q1).** A spec pede que o `CycleEnd` "liste as quests que seguem
para o ciclo seguinte e ofereça começar o ciclo 2 ou refazer o questionário". Começar o ciclo 2 levando as quests
não graduadas, "partindo das metas atingidas" (PRODUCT-SPEC § Fases), não existe no motor: hoje todo ciclo novo
nasce do questionário e o planner monta tudo do zero (`journeySummary`, `src/engine/planner/journey.ts:74`). Levar
as quests pede uma função nova de montagem e decisões de regra que nenhuma fonte fixa (seção 11). Nesta fatia o
`CycleEnd` mostra essas quests como "ainda em formação" e oferece um único caminho, o que já existe: começar um
ciclo novo pelo questionário. A passagem das quests vira a fatia 2c, com `/analyze` próprio. Nenhum programa chega
ao Dia 66 antes de meados de janeiro de 2027 (o primeiro commit do app é de 2026-11-09, e o Dia 66 cai 65 dias
depois do Dia 1), então o atraso não tira nada do uso real.

**Fora de escopo**

- Fatia 2c: montar o ciclo 2 com as quests não graduadas (seção 11).
- Artes das fases, do fim do ciclo e medalhas de streak: são da spec `art-milestones`, a próxima da fila. Esta
  fatia usa a cena `celebration` e deixa uma função de cena por tela para ela trocar (MP-D9).
- Tela para a fundação: o Dia 1 já tem o onboarding e o aviso da fundação na Hoje
  (`src/features/today/TodayNotices.tsx`, chave `today.notices.foundation`).
- Número do ciclo ("ciclo 1 completo" do artboard): pede contar programas, e o refazer no meio do programa também
  cria programa (MP-D8).
- Comparar ciclos no Insight, trocar de contrato no meio, aviso de compromisso abaixo de 70% (spec, Fora do
  corte).

**Camadas:** `engine` (fases, tela devida, linha das fases, resumo do ciclo, evento novo de celebração), `data`
(migration `0009`, mapper, repositório, backup formato 9), `ui` (`Screen` com rótulo acima do título), `app`
(`src/features/milestones/`, `PhaseChangeView`, rota `/cycle-end`, Hoje, Insight, layout), `i18n`, `docs`
(`SCREENS.md`, `AGENTS.md`, `PENDING.md`). Sem `health`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências**

| Feature | Situação | O que esta usa |
|---------|----------|----------------|
| `milestones` (fatia 1) | em `main` (PR #4); `STATE.md` com test `done` | `commitmentProgress` (`src/engine/insight/commitment.ts:12`), `CommitmentCard` (`src/features/insight/CommitmentCard.tsx`), `COMMITMENT_MIN_RATE` provisória (`src/engine/constants.ts:315`, MS-Q1), gate do contrato para o programa novo (`needsContract`) |
| `celebrations` | `done` (PR #3) | `CelebrationScreen`, `CelebrationBackdrop`, fila `src/state/celebrations.ts`, `CelebrationHost` |
| `weekly-review` | entregue | `pendingReview` (`src/engine/progression/pending.ts:34`) e `useReviewGate`: a revisão da semana 10 abre antes do `CycleEnd` |
| `insight-profile` | entregue | `formedHabits` (`src/engine/insight/formed.ts:4`), `useInsight` |
| `quantity-progress` | implementada, sem commit | Cria a migration `0008`; esta usa o número `0009` e o passo de backup `8 → 9`. Precisa ser commitada antes ou junto |
| `art-today-states`, `art-character-identity` | implementadas, sem commit | Nada direto. Dividem `today.tsx`, i18n e docs |

**Muda regra do motor?** Não muda nenhuma regra que já existe. As regras novas são de quando mostrar uma tela; a
origem de cada uma está na seção 5. Duas não têm texto no PRODUCT-SPEC e entram como decisão com pergunta: o
`CycleEnd` abre depois do Dia 66, e não no Dia 66 (MP-D3, MP-Q2), e fases puladas mostram só a atual (MP-D4,
MP-Q3). Nenhuma constante numérica nova; nenhuma provisória nova. O resultado do compromisso no `CycleEnd` depende
da `COMMITMENT_MIN_RATE = 0.7`, que continua provisória (MS-Q1 da fatia 1).

### 1.1 Fontes lidas

- `specs/milestones.md` inteira (fatia 2, nota da auditoria de 2026-11-12 e texto proposto ao PRODUCT-SPEC).
- `specs/art-milestones.md` (fallback das telas de fase: "sem a arte, cada tela continua com a cena
  `celebration`").
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias (linhas 284-291) e § XP, atributos e
  níveis › Streaks (linhas 336-341).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra: KB-4 (versões mínimas nas semanas 1 a 3), KB-5 (o Dia 66 não é a
  linha de chegada; hábito leva de 4 a 335 dias), KB-10 e KB-11 (citadas na seção 11).
- `AGENTS.md`, `docs/feature-analysis-guide.md`, `docs/SCREENS.md` (seção 5 "Marcos do programa" e "Marcos ao
  longo dos 66 dias"), `docs/design/README.md`, `.claude/cycle-policy.md`, `docs/PENDING.md`.
- `docs/features/milestones/analyze/plan.md` (§11, esboço desta fatia, e MS-Q1 a MS-Q11),
  `docs/features/milestones/review/review.md`, `docs/features/milestones/STATE.md`,
  `docs/features/quantity-progress/STATE.md`.
- Artboards `PhaseChange`, `CycleEnd` e `Insight` em `docs/design/prototype/`.
- Código: `src/engine/progression/weeks.ts`, `pending.ts`, `review.ts:156-163`, `board.ts:23` (`goalDisplay`),
  `index.ts`; `src/engine/xp/celebrations.ts`, `summary.ts`, `index.ts`; `src/engine/insight/commitment.ts`,
  `formed.ts`, `rates.ts`, `index.ts`; `src/engine/types.ts:318-357`; `src/engine/constants.ts:244-256`, `:315`;
  `src/data/repositories/ProgramRepository.ts`, `SettingsRepository.ts`, `BackupRepository.ts:77-98`;
  `src/data/mappers/programMapper.ts`; `src/data/migrations/0007_commitment.ts`, `0008_quest_amounts.ts`,
  `index.ts`; `src/data/backup/schema.ts`, `upgrade.ts`, `validate.ts:95-120`; `src/features/celebrations/`
  (`CelebrationHost.tsx`, `StreakMilestoneView.tsx`, `celebrateCompletion.ts`, `marks.ts`, `useCelebrationText.ts`);
  `src/state/celebrations.ts`; `src/features/illustrations/scenes.ts`; `src/features/insight/useInsight.ts`,
  `CommitmentCard.tsx`; `src/features/today/useTodayQuests.ts`, `loadProgramState.ts`, `useGoalText.ts`;
  `src/features/review/useReviewGate.ts`; `src/features/backup/useRedoQuestionnaire.ts`; `src/ui/components/Screen.tsx`,
  `CelebrationScreen.tsx`, `Scene.tsx:200-229`, `ProgressBar.tsx`; `src/ui/tokens.ts:207-220`;
  `app/_layout.tsx`, `app/(tabs)/today.tsx`, `app/(tabs)/insight.tsx`.

**Referências não lidas.** Nenhuma necessária. Os quadros do app de referência em `.context/` não foram abertos:
a spec não cita nenhum para a fatia 2.

**Artboards.**

- `PhaseChange`: cena no topo (470 pt) com degradê até o fundo; embaixo, rótulo em laranja "DIA 22 · FASE 2 DE 3",
  título "Construção" (34 pt), parágrafo do que muda, linha das três fases (três barras com largura proporcional a
  21, 23 e 22 dias: a passada verde, a atual laranja com o pedaço andado, a próxima vazia; rótulo em mono embaixo de
  cada uma) e o botão laranja "Seguir para o Dia 22".
- `CycleEnd`: cena em tela cheia com degradê; rótulo dourado "DIA 66 · CICLO 1 COMPLETO", título "Não é a linha de
  chegada", parágrafo, três tiles (nível, feitas, formados em dourado), card "VÃO PARA O CICLO 2" com as quests e a
  meta, botão dourado "Começar o ciclo 2" e o texto "Refazer o questionário antes".
- `Insight`: rótulo laranja "DIA 14 DE 66 · SEMANA 2" acima do título. O PRODUCT-SPEC manda a fase nesse lugar.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| MP-D1 | O `CycleEnd` desta fatia mostra as quests ainda em formação e oferece só "Começar um ciclo novo", que abre o questionário (o caminho de hoje). Levar as quests para o ciclo 2 vira a fatia 2c | Implementar a passagem agora, com constantes provisórias | Pede função nova no planner, um valor novo de `origin` e mudanças nas regras da versão mínima (KB-4), dos lembretes (KB-10) e do bônus de início (KB-11), nenhuma com texto que cubra a quest que continua (seção 11). Dobra o tamanho da fatia. O esboço da fatia 1 já recomendava separar (MS-Q11). Pergunta MP-Q1 |
| MP-D2 | A `PhaseChange` é um evento da fila de celebrações (`kind: "phase_change"`), mostrado pelo `CelebrationHost` | Rota própria | O `SCREENS.md` pede modal e põe a fase no fim da ordem "dia completo, nível, streak, fase" (§ Marcos ao longo dos 66 dias). A fila já faz isso e a tela tem uma ação só, como as outras celebrações |
| MP-D3 | O `CycleEnd` abre na primeira abertura **depois** do Dia 66, e só sem revisão pendente | Abrir na primeira abertura do Dia 66 | No Dia 66 o dia ainda está aberto: o compromisso conta só os dias fechados (`lastClosedDay`, `src/engine/insight/rates.ts:40`) e a revisão da semana 10, que pode graduar quests, só vem depois (`lastFinishedWeek`, `pending.ts:14`). Mostrar antes daria números que mudam. Pergunta MP-Q2 |
| MP-D4 | Fases puladas não acumulam: quem abre o app pela primeira vez no Dia 50 vê só a consolidação, e quem abre depois do Dia 66 vê só o `CycleEnd` | Mostrar todas em sequência | Mesmo padrão do nível: níveis pulados viram o último (`levelUp`, `src/engine/xp/celebrations.ts:137-155`). A tela da construção no Dia 50 explicaria uma fase que já passou. Pergunta MP-Q3 |
| MP-D5 | "Já vista" fica numa coluna nova `programs.phase_shown` (migration `0009`), com a última tela mostrada: `building`, `consolidation` ou `after` | Chave em `settings` fora do backup, como as marcas das celebrações; chave em `settings` dentro do backup | A coluna sobrevive a fechar o app e ao backup (a tabela `programs` vai inteira no arquivo), zera sozinha no programa novo (PRODUCT-SPEC § Ciclo seguinte: "zeram o Dia N, a fase") e o formato sobe para 9, então a versão anterior recusa o arquivo com `BACKUP_FROM_NEWER_APP`. A chave fora do backup volta a mostrar as telas depois de importar (`BackupRepository.ts:81` apaga as marcas). A chave dentro do backup não muda o formato, e a versão anterior recusaria o arquivo como inválido. Pergunta MP-Q4 |
| MP-D6 | A marca é gravada antes de mostrar a tela, como nas celebrações | Gravar ao fechar a tela | Mesmo contrato da fila (`src/state/celebrations.ts:20-23`): se o iOS matar o app com a tela na fila, ela se perde em vez de repetir |
| MP-D7 | Sem revisão pendente é condição só do `CycleEnd`. A `PhaseChange` não espera a revisão | Esperar a revisão também na fase | No Dia 22 a revisão da semana 3 abre antes de tudo (`mustReview`) e a fase vem ao voltar para a Hoje. Se a revisão for adiada ("agora não"), a tela da fase não depende de nada que a revisão muda |
| MP-D8 | Rótulo do `CycleEnd` sem número de ciclo: "Dia 66 · ciclo completo" | "Ciclo 1 completo", contando programas | Refazer o questionário no meio do programa também cria programa (`useRedoQuestionnaire.ts:18-21`), então a contagem não bate com "ciclos de 66 dias". Precisaria de regra nova |
| MP-D9 | Fundo das duas telas: a cena `celebration`, com o véu `graduation` (sólido até 45%, como o degradê dos dois artboards). A escolha fica em `src/features/milestones/phaseScene.ts`, uma função por tela, para a `art-milestones` trocar | Cenas de quest (`walk_run`, `morning_sunlight`, como os artboards) | A `art-milestones` fixa o fallback em `celebration` ("Sem a arte, cada tela continua com a cena `celebration`") e o orquestrador pediu o mesmo. Uma cena de quest pode ser de uma quest que não está no plano. O arquivo fica fora do `scenes.ts`, que está alterado por outras features sem commit |
| MP-D10 | "Ainda em formação" lista as quests com `status = "active"` no fim do programa, na ordem do plano, com a meta e a frequência da última semana em vigor. Pausadas, removidas e as de primeira semana (`finished`) ficam fora | Incluir as pausadas | O PRODUCT-SPEC fala de "quests ainda não graduadas" que seguem; pausar ou remover foi escolha de tirar do plano |
| MP-D11 | "Feitas" conta todas as conclusões do programa, inclusive as feitas na versão mínima | Só as conclusões cheias | É a mesma conta do compromisso e do Insight ("a versão mínima vale como feita", texto proposto da spec) |
| MP-D12 | O resultado do compromisso no `CycleEnd` reusa o `CommitmentCard` do Insight, que já mostra "cumprido" ou "não cumprido" com a porcentagem depois do Dia 66 (MS-D14). Sem compromisso assinado, o card não aparece | Componente novo | Reaproveita texto, teste e visual que já existem; os dois números ficam iguais por construção |
| MP-D13 | A Hoje, com o programa terminado e sem revisão pendente, ganha o botão "Ver o resumo do ciclo" ao lado do "Começar um ciclo novo" que já existe | Redirecionar a Hoje para o `/cycle-end` sempre | No Dia 67 o Dia 66 ainda aceita mudança (`EDITABLE_PAST_DAYS = 1`); redirecionar sempre impediria voltar a ele pela Hoje |
| MP-D14 | O `Screen` ganha a prop `eyebrow` (rótulo em `label`/`accent` acima do título). O Insight usa: "Dia N de 66 · {fase}"; depois do Dia 66, "Ciclo completo"; antes do Dia 1, sem rótulo | Montar o rótulo dentro da tela do Insight | O título é desenhado pelo `Screen` antes dos filhos (`Screen.tsx:32-37`); sem a prop, o rótulo ficaria embaixo do título. É o padrão do artboard, reaproveitável por outras abas |
| MP-D15 | A semana do artboard do Insight ("· SEMANA 2") não entra; entra a fase | Mostrar dia, semana e fase | O PRODUCT-SPEC pede a fase ao lado de "Dia N de 66". Três partes não cabem numa linha a 375 pt em inglês |
| MP-D16 | O botão da `PhaseChange` diz "Seguir para o Dia {N}", com o dia de hoje, não o primeiro dia da fase | Sempre "Dia 22" / "Dia 45" | Quem abre no Dia 24 vê "Dia 24" no rótulo e no botão; mostrar 22 seria falso |

### 3. Dados (SQLite)

**Tabela `programs`**, coluna nova:

| Coluna | Tipo | Default | `NULL`? | Por quê |
|--------|------|---------|---------|---------|
| `phase_shown` (alternativas: `last_phase_shown`, `phase_seen`) | `TEXT`: `building`, `consolidation` ou `after` | nenhum | sim; `NULL` = nenhuma tela de fase vista | Uma coluna basta porque as telas vêm em ordem; o motor compara a posição em `PHASE_SCREENS`. `after` é o `CycleEnd`, o mesmo nome que `programPhase` usa depois do Dia 66 |

- **Migration** `src/data/migrations/0009_phase_shown.ts`: `ALTER TABLE programs ADD COLUMN phase_shown TEXT;`. Sem
  `CHECK`, como a `0007` (`commitment_signed_at`); o mapper e o backup validam o valor. Não transforma dado: os
  programas existentes ficam com `NULL`. A regra do repo pede backup antes (MP-P1).
- **Programa em andamento:** continua igual. Na primeira abertura com esta versão, se o programa já passou do Dia
  22, abre a tela da fase atual uma vez (MP-D4). Streak, XP e Dia N não mudam.
- **Backup:** `BACKUP_TABLES.programs` ganha `nullable(text("phase_shown", { kind: "oneOf", values: PHASE_SCREENS }))`;
  `BACKUP_UPGRADES[8]` acrescenta `phase_shown: null` a cada linha de `programs`. O formato sobe para 9 sozinho
  (`CURRENT_SCHEMA_VERSION` é a maior migration, `schema.ts:24`). Arquivo antigo importado chega com `NULL`: a tela
  da fase atual aparece uma vez de novo.
- **Repositório:** `ProgramRepository.markPhaseShown(programId, phase)`, um `UPDATE` com placeholder, convertendo a
  falha em `DB_WRITE_FAILED` (padrão de `signContract`, `ProgramRepository.ts:138`). `getLatest` lê a coluna.
- **Mapper:** `ProgramRow.phase_shown: string | null`; `StoredProgram.phaseShown: PhaseScreen | null`. Valor fora da
  lista vira `null` (mesmo tratamento das marcas em `settings`, `marks.ts:9-12`).
- **Fora do `ProgramInfo` do motor**, como a data do compromisso (MS-D8): as funções do motor recebem `shown` por
  parâmetro e os builders de teste não mudam.

### 4. Contrato: tipos do motor

Em `src/engine/types.ts`, junto de `PROGRAM_PHASES` (linha 318):

```ts
/** Program phases that open a screen the first time the app opens in them; "after" is the end of the cycle. */
export const PHASE_SCREENS = ["building", "consolidation", "after"] as const;
export type PhaseScreen = (typeof PHASE_SCREENS)[number];

/** Phases inside the 66 days. */
export type ActivePhase = Exclude<ProgramPhase, "after">;
```

Módulo novo `src/engine/progression/phases.ts`:

```ts
export interface PhaseSpan {
  phase: ActivePhase;
  firstDay: number;
  lastDay: number;
  days: number;
}

export interface PhaseSegment extends PhaseSpan {
  status: "done" | "current" | "next";
  /** Days of the phase already reached, today included; `days` once it is done, 0 before it starts. */
  daysIn: number;
}

export interface PhaseChangeCelebration {
  phase: Exclude<PhaseScreen, "after">;
  /** Program day the screen opened on. */
  dayNumber: number;
  /** 2 or 3. */
  phaseNumber: number;
  phaseCount: number;
  timeline: readonly PhaseSegment[];
}

export interface PhaseScreenInput {
  program: ProgramInfo;
  today: LocalDate;
  /** Last phase screen shown for this program. */
  shown: PhaseScreen | null;
  /** A week review is waiting, even if deferred. */
  reviewPending: boolean;
}

export function programPhases(): PhaseSpan[];
export function phaseTimeline(dayNumber: number): PhaseSegment[];
export function phaseScreenDue(input: PhaseScreenInput): PhaseScreen | null;
export function phaseChangeCelebration(
  program: ProgramInfo,
  today: LocalDate,
  phase: Exclude<PhaseScreen, "after">,
): PhaseChangeCelebration;
```

Em `src/engine/xp/celebrations.ts`, a união ganha um caso:

```ts
export type CelebrationEvent =
  | { kind: "day_complete"; summary: DayCompleteSummary }
  | ({ kind: "level_up" } & LevelUpCelebration)
  | { kind: "graduation"; questId: QuestId; xp: number; slot: GraduationSlot }
  | ({ kind: "streak_milestone" } & StreakMilestoneCelebration)
  | ({ kind: "phase_change" } & PhaseChangeCelebration);
```

`markCelebrations` não muda: a marca da fase fica no programa, não em `CelebrationMarks`.

Módulo novo `src/engine/insight/cycle.ts`:

```ts
export interface ContinuingQuest {
  questId: QuestId;
  goalDisplay: GoalDisplay;
  /** Goal of the last week in force; null for yes/no quests. */
  goal: number | null;
  frequency: number;
}

export interface CycleSummary {
  endDate: LocalDate;
  totalDays: number;
  level: number;
  /** Completions of the program, minimal ones included. */
  done: number;
  /** Habits formed in this program, by graduation date. */
  formed: readonly FormedHabit[];
  /** null when the commitment was not signed. */
  commitment: CommitmentProgress | null;
  /** Quests still active at the end, in plan order. */
  inProgress: readonly ContinuingQuest[];
}

export interface CycleSummaryInput extends InsightInput {
  /** XP of every program. */
  totalXp: number;
  commitmentSigned: boolean;
}

export function cycleSummary(input: CycleSummaryInput): CycleSummary;
```

**Quem quebra.** `CelebrationEvent` ganha um caso: `CelebrationHost.tsx:47-56` (o último `return` assume
`graduation`) e `useCelebrationText.ts:70-75` (o `a11y` cai em `graduation`) precisam tratar `phase_change`
explicitamente. `StoredProgram` ganha `phaseShown`: quem monta `StoredProgram` à mão nos testes (`rg
"commitmentSignedAt:"` em `src/**/__tests__`) acrescenta o campo. `PHASE_SCREENS` e `ActivePhase` são novos e não
quebram nada. Sem `EngineError` novo: `phaseScreenDue` e `cycleSummary` validam a data com `validateLocalDate` e o
estado com `validateProgramState`, que já lançam `INVALID_PROGRESS`.

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| MP-R1 | Na primeira abertura a partir do Dia 22, a tela da construção; a partir do Dia 45, a da consolidação | PRODUCT-SPEC § Fases › Troca de fase visível | `FOUNDATION_LAST_DAY` (21), `BUILDING_LAST_DAY` (44), já existentes (`constants.ts:254-255`) | `phases.test.ts` › "abre a construção no Dia 22 e a consolidação no Dia 45" |
| MP-R2 | A fundação não tem tela, nem antes do Dia 1 (Dia 1 adiado pelo resumo da jornada) | PRODUCT-SPEC § Troca de fase visível cita só os Dias 22 e 45 | - | "não abre nada na fundação nem antes do Dia 1" |
| MP-R3 | Cada tela abre uma vez por programa; o programa novo começa sem nenhuma vista | PRODUCT-SPEC § Fases › Ciclo seguinte ("zeram o Dia N, a fase") | - | "tela já vista não volta" e, em `ProgramRepository.test.ts`, "programa novo nasce com `phase_shown` nulo" |
| MP-R4 | Fases puladas não acumulam: abre só a tela da fase atual | Decisão MP-D4 (padrão do nível) | - | "primeira abertura no Dia 50 mostra só a consolidação"; "depois do Dia 66 mostra só o fim do ciclo" |
| MP-R5 | O fim do ciclo abre na primeira abertura depois do Dia 66, sem revisão pendente | Spec fatia 2 + KB-5; o "depois" é a decisão MP-D3 | `PROGRAM_DAYS` (66) | "fim do ciclo espera a revisão da semana 10"; "Dia 66 ainda não abre o fim do ciclo" |
| MP-R6 | Na fila, a fase vem depois das celebrações já enfileiradas (dia completo, nível, marco, graduação da revisão) | `docs/SCREENS.md` § Marcos ao longo dos 66 dias | - | A fila acrescenta no fim (`src/state/celebrations.ts:26-31`) e a fase só é enfileirada ao voltar para a Hoje; medido no `/test` (MP-T5) |
| MP-R7 | Linha das fases: três segmentos com 21, 23 e 22 dias; passados cheios, o atual com os dias andados, o próximo vazio | PRODUCT-SPEC § Fases dos 66 dias (Dias 1-21, 22-44, 45-66) | Derivado de `FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY`, `PROGRAM_DAYS` | "linha das fases no Dia 22, no Dia 44 e no Dia 66" |
| MP-R8 | Resumo do ciclo: nível do XP total, conclusões do programa (mínima conta), hábitos formados no programa, compromisso (se assinado) e quests ativas com a meta e a frequência da última semana em vigor | Spec fatia 2; PRODUCT-SPEC § Fases ("quests ainda não graduadas seguem"); MP-D10, MP-D11 | `COMMITMENT_MIN_RATE` (0.7, **provisória**, MS-Q1) | `cycle.test.ts` › um teste por campo, mais "pausada e removida ficam fora" e "sem compromisso assinado, `commitment` nulo" |
| MP-R9 | Insight: "Dia N de 66 · fase" de Dia 1 a 66; "Ciclo completo" depois; nada antes do Dia 1 | PRODUCT-SPEC § Troca de fase visível; MP-D14 | - | Lógica de rótulo no hook de texto, coberta no `/test` (MP-T6); o dia e a fase vêm de `programDayNumber` e `programPhase`, já testados |

Pureza: todas as funções recebem `today` e devolvem dados. Ordenação: `inProgress` segue a ordem de
`quests` (ordem de inserção, `ProgramRepository.getQuestStates` ordena por `id`); `formed` usa `formedHabits`, que
já é estável.

**Pseudocódigo de `phaseScreenDue`:**

```ts
validateLocalDate(input.today);
const phase = programPhase(programDayNumber(input.program.startDate, input.today));
if (phase === "foundation") return null;
if (phase === "after" && input.reviewPending) return null;
if (input.shown !== null && PHASE_SCREENS.indexOf(input.shown) >= PHASE_SCREENS.indexOf(phase)) return null;
return phase;
```

Antes do Dia 1, `programDayNumber` dá 0 ou menos e `programPhase` devolve `foundation` (`weeks.ts:94`), então
não abre nada.

**Fixtures de referência.** `life-reset-run-1/2` ainda não existem (pendência do épico `rules-engine` no
`PENDING.md`). Esta fatia não muda o plano nem o XP, então não as afetaria.

### 6. Saúde

N/A. Nada lê nem grava Apple Health.

### 7. Telas

#### 7.1 Rotas e navegação

- `PhaseChange`: sem rota. Evento `phase_change` na fila, mostrado pelo `CelebrationHost` (`app/_layout.tsx:70`).
- `CycleEnd`: rota nova `app/cycle-end.tsx` (`/cycle-end`), registrada no `Stack` de `app/_layout.tsx` com
  `headerShown: false`. A Hoje faz `router.push("/cycle-end")` uma vez; depois, o botão "Ver o resumo do ciclo"
  abre de novo. Guarda da rota: sem programa → `<Redirect href="/" />`; programa ainda não terminado (hoje ≤ Dia
  66) → `<Redirect href="/today" />`.
- Saídas do `CycleEnd`: "Começar um ciclo novo" chama `useRedoQuestionnaire().start` (vai para `/welcome`; o
  programa novo passa pelo `/contract` pelo gate da fatia 1); "Voltar para a Hoje" faz `router.replace("/today")`.
- Insight: mesma rota, rótulo novo.

**Quando a Hoje dispara.** Hook novo `useMilestoneScreens` chamado em `TodayScreen`, antes dos `return` antecipados
(regra dos hooks). Ele age quando `data.status === "ready"`, `reviewGate.mustReview === false` e o programa da Hoje
é o mais recente. Dependências primitivas: `programId`, `today`, `reviewPending` (`data.review !== null`). Assim:

- Dia 22: a Hoje redireciona para a revisão da semana 3; ao confirmar e voltar, `review` vira `null` e o efeito
  roda; entram graduação e nível (da revisão) e depois a fase.
- Dia 67: a revisão da semana 10 abre antes; ao voltar, `/cycle-end` é empurrado.
- Virada de dia com o app aberto: `today` muda e o efeito roda de novo.
- Um `ref` de "em andamento" evita duas leituras paralelas enfileirarem a mesma tela; a marca gravada antes do
  `enqueue` cobre o resto.

#### 7.2 Hooks e funções por caso de uso

| Arquivo | O que faz |
|---------|-----------|
| `src/features/milestones/showMilestoneScreen.ts` | `dueMilestoneScreen(db, { programId, today, reviewPending })`: lê o programa (`ProgramRepository.getLatest`), chama `phaseScreenDue`, grava `markPhaseShown` e devolve `{ kind: "phase", event }`, `{ kind: "cycle_end" }` ou `null`. Falha vira `null` (como `celebrateCompletion`, `celebrateCompletion.ts:56-58`) |
| `src/features/milestones/useMilestoneScreens.ts` | Hook da Hoje: chama a função acima e faz `useCelebrations.getState().enqueue([event], 0)` ou `router.push("/cycle-end")` |
| `src/features/milestones/useCycleEnd.ts` | Carrega `loadProgramState`, `XpRepository.total()` e monta `cycleSummary`; estados `loading`, `error`, `no_program`, `not_finished`, `ready`; `reload` |
| `src/features/milestones/useMilestoneText.ts` | Textos das duas telas e do rótulo do Insight (nome da fase, rótulo, corpo, linha das fases, a11y) |
| `src/features/milestones/phaseScene.ts` | `phaseChangeScene(phase)` e `cycleEndScene()`, as duas devolvendo `{ source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS }` (MP-D9) |
| `src/features/insight/useInsight.ts` | `InsightData` ganha `day: { dayNumber: number; phase: ProgramPhase }` |

#### 7.3 Blocos de cada tela e o componente que atende

**PhaseChange** (`src/features/celebrations/PhaseChangeView.tsx`, sobre `CelebrationScreen`):

| Bloco do artboard | Componente |
|-------------------|------------|
| Cena com degradê | `CelebrationBackdrop` com `phaseChangeScene(phase)` e `veil="graduation"` |
| Rótulo "Dia 22 · fase 2 de 3" | `eyebrow` do `CelebrationScreen`, `eyebrowTone="accent"` |
| Título "Construção" | `title` |
| Parágrafo do que muda | `body` |
| Linha das três fases | **Falta**: `PhaseTimeline` novo em `src/features/milestones/PhaseTimeline.tsx`. Três `View` em linha com `flex` igual ao número de dias da fase; cada uma tem uma trilha (`colors.border`, altura `PROGRESS_BAR_HEIGHT`, raio `radius.pill`) com o preenchimento (`colors.success` na passada, `colors.accent` na atual com largura `daysIn/days`, nada na próxima) e o nome em `AppText variant="label"` (`accent` na atual, `muted` nas outras). Lido como uma imagem só (`accessibilityRole="image"`, `accessibilityLabel` com fase, número e dias) |
| Botão "Seguir para o Dia N" | `action` (variante `primary`) |
| Herói | nenhum (o artboard não tem) |

O `PhaseTimeline` fica em `src/features` porque só serve às fases. Se outra tela precisar de barra segmentada, ele
sobe para `src/ui`.

**CycleEnd** (`app/cycle-end.tsx` + `src/features/milestones/CycleEndView.tsx`, sobre `CelebrationScreen`):

| Bloco do artboard | Componente |
|-------------------|------------|
| Cena em tela cheia | `CelebrationBackdrop` com `cycleEndScene()` e `veil="graduation"` |
| Rótulo "Dia 66 · ciclo completo" | `eyebrow`, `eyebrowTone="gold"` |
| Título "Não é a linha de chegada" | `title` |
| Parágrafo | `body`, com plural por número de formados (`_zero`, `_one`, `_other`) |
| Tiles nível, feitas, formados | `StatTile` × 3 numa linha (o de formados com `tone="gold"`), como `StreakMilestoneView.tsx:76-82` |
| Resultado do compromisso | `CommitmentCard` do Insight (MP-D12). Não está no artboard; a spec pede |
| Card "ainda em formação" | `Card` + `SectionLabel` + uma `AppText` por quest ("Flexões · 30 · 4× por semana"), com `useGoalText` (`src/features/today/useGoalText.ts`). Lista vazia: frase própria |
| Botão dourado | `action`: "Começar um ciclo novo", `variant="gold"`, `loading`/`disabled` pelo `isBusy` do `useRedoQuestionnaire` |
| Texto "Refazer o questionário antes" | Não entra: nesta fatia é a mesma ação do botão (MP-D1). No lugar, `afterAction` com o botão de texto "Voltar para a Hoje" e uma nota curta: "O ciclo novo começa pelo questionário. XP, nível, atributos e hábitos formados continuam." |

**Hoje** (`app/(tabs)/today.tsx`, ramo `total === 0 && programFinished`, linhas 218-222): acrescenta
`<Button variant="secondary" label={t("today.cycleSummary")} onPress={() => router.push("/cycle-end")} />` quando
`data.review === null`. O texto e o botão "Começar um ciclo novo" ficam.

**Insight** (`app/(tabs)/insight.tsx:40`): `<Screen scroll title={…} eyebrow={text.dayLabel(data.day)}>`.

**Screen** (`src/ui/components/Screen.tsx`): prop `eyebrow?: string`, desenhada antes do título como
`AppText variant="label" tone="accent"`. O espaço entre rótulo e título segue o `gap: 4` do artboard (`space[1]`):
os dois entram numa `View` com esse `gap` quando há rótulo.

#### 7.4 Estados

| Tela | Estado | O que aparece |
|------|--------|---------------|
| PhaseChange | construção | "Dia N · fase 2 de 3", "Construção", corpo da construção, linha com a fundação cheia e a construção com `daysIn` dias |
| PhaseChange | consolidação | "Dia N · fase 3 de 3", "Consolidação", corpo da consolidação, duas cheias e a consolidação andando |
| PhaseChange | sem arte | Só o véu sobre o fundo (`CelebrationBackdrop` já trata `source` nulo e falha de carga, `Scene.tsx:216`) |
| PhaseChange | toque repetido | `CELEBRATION_PRESS_GUARD_MS` do `CelebrationHost` e `disabled: leaving` |
| CycleEnd | carregando / erro | `BootLoading` / `BootError` com `errorCode` traduzido e `reload` |
| CycleEnd | sem programa / não terminado | `Redirect` para `/` / `/today` |
| CycleEnd | sem compromisso assinado | Sem o card do compromisso |
| CycleEnd | nenhum formado | Corpo `_zero`; tile "0" |
| CycleEnd | nenhuma quest ativa | "Todas as quests do ciclo se formaram ou saíram do plano." no lugar da lista |
| CycleEnd | começando o ciclo novo | Botão em `loading`; erro do `useRedoQuestionnaire` em `AppText tone="danger"` com `accessibilityRole="alert"` |
| CycleEnd | iPhone SE | O `CelebrationScreen` rola quando o conteúdo passa da altura (`CelebrationScreen.tsx:83`) |
| Insight | Dia 1 a 66 | "Dia N de 66 · Fundação/Construção/Consolidação" |
| Insight | depois do Dia 66 | "Ciclo completo" |
| Insight | antes do Dia 1 | sem rótulo |
| Hoje | programa terminado, revisão pendente | Como hoje: lembrete da revisão, texto e "Começar um ciclo novo"; sem "Ver o resumo" |

**Direção visual.** Segue os artboards e os componentes de celebração que já existem. Não há tela sem desenho:
`brainstorming` não se aplica.

### 8. i18n

Chaves novas, mesma árvore em pt-BR e en (texto em pt-BR; o en é tradução fiel no `/develop`, via `/i18n-sync`).
Fora de `onboarding.*`, como a spec pede (`milestones.*`).

```ts
milestones: {
  phaseName: {
    foundation: "Fundação",
    building: "Construção",
    consolidation: "Consolidação",
  },
  phase: {
    a11y: "Nova fase do programa",
    eyebrow: "Dia {{day}} · fase {{number}} de {{count}}",
    body: {
      building:
        "Os {{days}} dias de fundação acabaram. A partir de hoje cabem até {{max}} quests novas, por sugestão aceita na revisão ou por vaga aberta quando um hábito se forma. As quests do começo saem da versão mínima e as metas começam a subir.",
      consolidation:
        "Daqui até o Dia {{last}} não entram quests novas. O foco agora é levar cada meta até o alvo.",
    },
    timelineA11y:
      "Fase {{number}} de {{count}}, {{phase}}: dia {{dayIn}} de {{days}}",
    continue: "Seguir para o Dia {{day}}",
  },
  cycleEnd: {
    screenTitle: "Fim do ciclo",
    eyebrow: "Dia {{days}} · ciclo completo",
    title: "Não é a linha de chegada",
    body_zero:
      "Nenhum hábito se formou ainda, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    body_one:
      "{{count}} hábito formado. O resto ainda está em formação, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    body_other:
      "{{count}} hábitos formados. O resto ainda está em formação, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    levelLabel: "Nível",
    doneLabel: "Feitas",
    formedLabel: "Formados",
    inProgressLabel: "Ainda em formação",
    inProgressItem: "{{name}} · {{goal}}",
    inProgressEmpty: "Todas as quests do ciclo se formaram ou saíram do plano.",
    start: "Começar um ciclo novo",
    startNote:
      "O ciclo novo começa pelo questionário. XP, nível, atributos e hábitos formados continuam.",
    back: "Voltar para a Hoje",
  },
},
insight: {
  // dentro do bloco que já existe
  dayLabel: "Dia {{day}} de {{total}} · {{phase}}",
  dayLabelAfter: "Ciclo completo",
},
today: {
  // dentro do bloco que já existe
  cycleSummary: "Ver o resumo do ciclo",
},
```

- `{{days}}`, `{{max}}`, `{{last}}` vêm de `FOUNDATION_LAST_DAY`, `MAX_NEW_QUESTS`, `PROGRAM_DAYS` (nada escrito à
  mão no texto). "4 a 335 dias" é o dado da KB-5; fica no texto porque não é regra do motor.
- `inProgressItem` usa `quests.<id>.name` e o texto de `useGoalText`; para quest sim/não, só o nome e a frequência
  (`review.result.frequency`, que já existe).
- Nenhum `errors.<CODE>` novo.
- "Construção: as versões mínimas saem" vale para as quests do plano inicial, que começam no Dia 1 e chegam à
  semana 4 no Dia 22 (`MINIMAL_VERSION_WEEKS = 3`, `RAMP_START_QUEST_WEEK = 4`). Por isso o texto diz "as quests do
  começo".

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/phases.test.ts` (novo) | MP-R1 a MP-R5 e MP-R7: Dias 21/22, 44/45, 66/67; Dia 1 adiado; já vista; fase pulada; revisão pendente; linha das fases; data inválida lança `INVALID_PROGRESS` |
| Motor | `src/engine/__tests__/cycle.test.ts` (novo) | MP-R8: nível, feitas (com mínima), formados, compromisso assinado e não assinado, cumprido a 70% exato (7 de 10), quests ativas com a meta da última semana em vigor, pausada e removida fora, lista vazia |
| Motor | `src/engine/__tests__/celebrations.test.ts` | `markCelebrations` ignora `phase_change` (as marcas não mudam) |
| Dados | `src/data/__tests__/migrations.test.ts` | `0009` acrescenta `phase_shown` nula a programa existente; sequência inteira até a 9 |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` | `markPhaseShown` grava e `getLatest` lê; valor fora da lista lido como `null`; falha vira `DB_WRITE_FAILED` |
| Dados | `src/data/__tests__/backupFormat.test.ts`, `BackupRepository.test.ts`, `backupFixtures.ts` | Coluna no formato 9; passo `8 → 9` põe `null`; valor fora da lista recusado; exportar e importar preserva `phase_shown` |
| Feature | `src/features/milestones/__tests__/showMilestoneScreen.test.ts` (novo, adapter em memória com `seedProgram`, como `celebrate.test.ts`) | Grava a marca antes de devolver; segunda chamada devolve `null`; programa de outro id não faz nada; falha de gravação devolve `null` |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade das chaves novas |

Telas não têm teste unitário na v1: viram passada do `/test` (seção 10).

### 10. O que o `/test` vai percorrer

Como produzir os estados: relógio por init script no `agent-browser` e banco alterado pelo navegador, como no
`/test` da fatia 1 (`docs/features/milestones/test/criterios-aceite.md:7`). Viewports 390 × 844 e 375 × 667; pt-BR
e en.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| MP-T1 | Construção | Programa com Dia 1 há 21 dias, revisão da semana 3 pendente | Hoje → revisão; confirmar → volta à Hoje → tela "Construção" com "Dia 22 · fase 2 de 3", linha com a fundação cheia e 1 de 23 dias na construção, botão "Seguir para o Dia 22" |
| MP-T2 | Não repete | Fechar a tela, recarregar `/` | Não abre de novo; `programs.phase_shown = 'building'` |
| MP-T3 | Consolidação | Relógio no Dia 45 | Tela "Consolidação", "fase 3 de 3", botão "Seguir para o Dia 45" |
| MP-T4 | Fase pulada | `phase_shown` nulo, relógio no Dia 50 | Só a consolidação, "Dia 50" |
| MP-T5 | Ordem na fila | Dia 22 com uma quest que gradua na revisão da semana 3 e XP perto de subir de nível | Ao voltar da revisão: graduação e nível primeiro, a fase por último |
| MP-T6 | Insight | Dias 0 (Dia 1 adiado), 14, 22, 45, 67 | Sem rótulo; "Dia 14 de 66 · Fundação"; "· Construção"; "· Consolidação"; "Ciclo completo" |
| MP-T7 | Fim do ciclo depois da revisão | Relógio no Dia 67, revisão da semana 10 pendente | Revisão primeiro; ao voltar, `/cycle-end` abre com "Dia 66 · ciclo completo", tiles, compromisso cumprido ou não com a porcentagem, lista "ainda em formação" com metas |
| MP-T8 | Revisão adiada | Dia 67, "agora não" na revisão | Hoje com o lembrete; o fim do ciclo não abre; sem "Ver o resumo do ciclo" |
| MP-T9 | Reabrir o resumo | Depois do MP-T7, voltar para a Hoje | Hoje mostra "Ver o resumo do ciclo" e "Começar um ciclo novo"; o botão abre de novo; recarregar `/` não reabre sozinho |
| MP-T10 | Começar um ciclo novo | No `/cycle-end`, tocar o botão | Vai para `/welcome`; toque duplo não abre duas vezes |
| MP-T11 | Guarda da rota | Abrir `/cycle-end` pela URL no Dia 30 | Redireciona para `/today` |
| MP-T12 | Sem compromisso / sem formados / sem ativas | `commitment_signed_at` nulo; todas graduadas | Sem card do compromisso; corpo `_zero` ou lista vazia com a frase própria |
| MP-T13 | Backup | Exportar com `phase_shown = 'consolidation'`, importar | Coluna preservada; nenhuma tela reabre |
| MP-T14 | iPhone SE e inglês | 375 × 667, en | Linha das fases legível; `CycleEnd` rola até o botão; nenhum texto cortado |
| MP-T15 | Leitor de tela | Inspecionar a árvore de acessibilidade | A linha das fases lida como uma frase; o modal com o rótulo "Nova fase do programa" |

Só no iPhone (🔒, viram MP-P2): a primeira abertura real do Dia 22 com o relógio do aparelho e o app voltando do
segundo plano na virada do dia; a migration `0009` no SQLite nativo.

## Etapa 2. Blueprint técnico

### 10.1 Engine

**`src/engine/types.ts`** (compartilhado com `quantity-progress`): bloco novo logo depois de `ProgramPhase`
(linha 319), com `PHASE_SCREENS`, `PhaseScreen` e `ActivePhase` (seção 4). Não toca as linhas da outra feature.

**`src/engine/progression/phases.ts`** (novo):

```ts
import { BUILDING_LAST_DAY, FOUNDATION_LAST_DAY, PROGRAM_DAYS } from "../constants";
import { type ActivePhase, type LocalDate, PHASE_SCREENS, type PhaseScreen, type ProgramInfo } from "../types";
import { validateLocalDate } from "./validate";
import { programDayNumber, programPhase } from "./weeks";

const SPAN_BOUNDS: readonly [ActivePhase, number, number][] = [
  ["foundation", 1, FOUNDATION_LAST_DAY],
  ["building", FOUNDATION_LAST_DAY + 1, BUILDING_LAST_DAY],
  ["consolidation", BUILDING_LAST_DAY + 1, PROGRAM_DAYS],
];

export function programPhases(): PhaseSpan[] {
  return SPAN_BOUNDS.map(([phase, firstDay, lastDay]) => ({ phase, firstDay, lastDay, days: lastDay - firstDay + 1 }));
}

export function phaseTimeline(dayNumber: number): PhaseSegment[] {
  return programPhases().map((span) => {
    if (dayNumber > span.lastDay) return { ...span, status: "done", daysIn: span.days };
    if (dayNumber < span.firstDay) return { ...span, status: "next", daysIn: 0 };
    return { ...span, status: "current", daysIn: dayNumber - span.firstDay + 1 };
  });
}

export function phaseScreenDue(input: PhaseScreenInput): PhaseScreen | null { /* pseudocódigo da seção 5 */ }

export function phaseChangeCelebration(program, today, phase): PhaseChangeCelebration {
  validateLocalDate(today);
  const dayNumber = programDayNumber(program.startDate, today);
  const spans = programPhases();
  return {
    phase,
    dayNumber,
    phaseNumber: spans.findIndex((span) => span.phase === phase) + 1,
    phaseCount: spans.length,
    timeline: phaseTimeline(dayNumber),
  };
}
```

**`src/engine/progression/index.ts`** (compartilhado com `quantity-progress`): um bloco de export novo, no fim:

```ts
export {
  type PhaseChangeCelebration,
  type PhaseScreenInput,
  type PhaseSegment,
  type PhaseSpan,
  phaseChangeCelebration,
  phaseScreenDue,
  phaseTimeline,
  programPhases,
} from "./phases";
```

**`src/engine/xp/celebrations.ts`**: `import type { PhaseChangeCelebration } from "../progression/phases";` e o caso
novo na união (seção 4). Nada mais muda nesse arquivo. **`src/engine/xp/index.ts`** não muda (o tipo
`PhaseChangeCelebration` sai pelo `@/engine/progression`).

**`src/engine/insight/cycle.ts`** (novo):

```ts
export function cycleSummary(input: CycleSummaryInput): CycleSummary {
  validateProgramState(input);
  validateLocalDate(input.today);
  const { program } = input;
  const lastWeek = weekInForce(input.weeks, lastWeekNumber(program));
  return {
    endDate: program.endDate,
    totalDays: PROGRAM_DAYS,
    level: levelProgress(input.totalXp).level,
    done: input.completions.filter((c) => c.date >= program.startDate && c.date <= program.endDate).length,
    formed: formedHabits(input.quests),
    commitment: input.commitmentSigned ? commitmentProgress(input) : null,
    inProgress: input.quests.flatMap((quest) => {
      if (quest.status !== "active") return [];
      const item = lastWeek?.items.find((candidate) => candidate.questId === quest.questId);
      if (!item) return [];
      return [{ questId: quest.questId, goalDisplay: goalDisplay(quest.goal), goal: item.goal, frequency: item.frequency }];
    }),
  };
}
```

**`src/engine/insight/index.ts`**: `export { type ContinuingQuest, type CycleSummary, type CycleSummaryInput, cycleSummary } from "./cycle";`.

**Testes**: `phases.test.ts`, `cycle.test.ts` (novos), um caso em `celebrations.test.ts`. Builders existentes:
`programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder`, `weekPlanBuilder`
(`src/engine/__tests__/fixtures/builders.ts`).

### 10.2 Data

**`src/data/migrations/0009_phase_shown.ts`** (novo):

```ts
import type { Migration } from "./types";

export const migration0009: Migration = {
  version: 9,
  name: "phase_shown",
  up: (db) => db.exec("ALTER TABLE programs ADD COLUMN phase_shown TEXT;"),
};
```

**`src/data/migrations/index.ts`** (compartilhado: a `quantity-progress` acrescentou a `0008`): import e item
`migration0009` depois de `migration0008`.

**`src/data/mappers/programMapper.ts`**:

```diff
 export interface ProgramRow {
   …
   commitment_signed_at: string | null;
+  phase_shown: string | null;
   created_at: string;
 }
 export interface StoredProgram extends ProgramInfo {
   …
   commitmentSignedAt: string | null;
+  /** Last phase screen shown for this program; null before Day 22. */
+  phaseShown: PhaseScreen | null;
   createdAt: string;
 }
+function parsePhaseShown(value: string | null): PhaseScreen | null {
+  return PHASE_SCREENS.find((phase) => phase === value) ?? null;
+}
 export function rowToStoredProgram(row: ProgramRow): StoredProgram {
   …
+    phaseShown: parsePhaseShown(row.phase_shown),
```

**`src/data/repositories/ProgramRepository.ts`**:

```diff
-      `SELECT id, profile_id, start_date, end_date, dose_level, streak_contract, commitment_signed_at, created_at
+      `SELECT id, profile_id, start_date, end_date, dose_level, streak_contract, commitment_signed_at, phase_shown,
+        created_at
         FROM programs ORDER BY id DESC LIMIT 1`,
+
+  async markPhaseShown(programId: number, phase: PhaseScreen): Promise<void> {
+    try {
+      await this.db.run("UPDATE programs SET phase_shown = ? WHERE id = ?", [phase, programId]);
+    } catch (cause) {
+      throw new DataError("DB_WRITE_FAILED", { cause });
+    }
+  }
```

**`src/data/backup/schema.ts`** (compartilhado): `PHASE_SCREENS` no import de `@/engine/types` e, em `programs`,
depois de `commitment_signed_at`:

```ts
nullable(text("phase_shown", { kind: "oneOf", values: PHASE_SCREENS })),
```

**`src/data/backup/upgrade.ts`** (compartilhado): passo novo depois do `7`:

```ts
8: (tables) => ({
  ...tables,
  programs: Array.isArray(tables.programs)
    ? tables.programs.map((row) => (isPlainObject(row) ? { ...row, phase_shown: null } : row))
    : tables.programs,
}),
```

**Testes** (seção 9): `migrations.test.ts`, `ProgramRepository.test.ts`, `backupFormat.test.ts`,
`BackupRepository.test.ts` e `backupFixtures.ts` (as linhas de `programs` ganham `phase_shown`; os três de backup
são compartilhados com a `quantity-progress`).

### 10.3 Health

N/A.

### 10.4 UI (`src/ui`)

**`src/ui/components/Screen.tsx`**:

```diff
 export interface ScreenProps {
   children?: ReactNode;
   title?: string;
+  /** Short label above the title, in the accent color. */
+  eyebrow?: string;
   …
-      {title ? (
-        <AppText variant="title" accessibilityRole="header" style={styles.title}>
-          {title}
-        </AppText>
-      ) : null}
+      {title ? (
+        <View style={styles.heading}>
+          {eyebrow ? (
+            <AppText variant="label" tone="accent">
+              {eyebrow}
+            </AppText>
+          ) : null}
+          <AppText variant="title" accessibilityRole="header">
+            {title}
+          </AppText>
+        </View>
+      ) : null}
 …
-  title: { marginBottom: space[2] },
+  heading: { gap: space[1], marginBottom: space[2] },
```

Sem token novo. `AGENTS.md` § Design system: acrescentar "`eyebrow` para o rótulo acima do título" na descrição do
`Screen`.

### 10.5 App, features e estado

Árvore:

```
app/
  _layout.tsx                         ← Stack.Screen "cycle-end"
  cycle-end.tsx                       ← novo: guarda + CycleEndView
  (tabs)/today.tsx                    ← useMilestoneScreens + botão "Ver o resumo do ciclo"   (compartilhado)
  (tabs)/insight.tsx                  ← eyebrow do Screen
src/features/
  milestones/
    phaseScene.ts                     ← novo
    PhaseTimeline.tsx                 ← novo
    showMilestoneScreen.ts            ← novo
    useMilestoneScreens.ts            ← novo
    useCycleEnd.ts                    ← novo
    useMilestoneText.ts               ← novo
    CycleEndView.tsx                  ← novo
    __tests__/showMilestoneScreen.test.ts
  celebrations/
    PhaseChangeView.tsx               ← novo
    CelebrationHost.tsx               ← caso phase_change
    useCelebrationText.ts             ← a11y de phase_change
  insight/useInsight.ts               ← InsightData.day
```

**`showMilestoneScreen.ts`**:

```ts
export type MilestoneScreen = { kind: "phase"; event: CelebrationEvent } | { kind: "cycle_end" };

export interface MilestoneScreenContext {
  programId: number;
  today: LocalDate;
  reviewPending: boolean;
}

/** Marks the due screen as shown before returning it; a failure shows nothing rather than risk showing it twice. */
export async function dueMilestoneScreen(db: DbAdapter, context: MilestoneScreenContext): Promise<MilestoneScreen | null> {
  try {
    const programs = new ProgramRepository(db);
    const program = await programs.getLatest();
    if (!program || program.id !== context.programId) return null;
    const due = phaseScreenDue({ program, today: context.today, shown: program.phaseShown, reviewPending: context.reviewPending });
    if (due === null) return null;
    await programs.markPhaseShown(program.id, due);
    if (due === "after") return { kind: "cycle_end" };
    return { kind: "phase", event: { kind: "phase_change", ...phaseChangeCelebration(program, context.today, due) } };
  } catch {
    return null;
  }
}
```

**`useMilestoneScreens.ts`**:

```ts
export interface MilestoneScreensInput {
  /** null until Today has loaded the program. */
  programId: number | null;
  today: LocalDate;
  reviewPending: boolean;
  /** Today is about to hand over to the weekly review. */
  mustReview: boolean;
}

export function useMilestoneScreens({ programId, today, reviewPending, mustReview }: MilestoneScreensInput): void {
  const running = useRef(false);
  useEffect(() => {
    if (programId === null || mustReview || running.current) return;
    running.current = true;
    void (async () => {
      const screen = await dueMilestoneScreen(await openDatabase(), { programId, today, reviewPending });
      running.current = false;
      if (screen?.kind === "phase") useCelebrations.getState().enqueue([screen.event], 0);
      if (screen?.kind === "cycle_end") router.push("/cycle-end");
    })();
  }, [programId, today, reviewPending, mustReview]);
}
```

O `/develop` confere se `openDatabase` pode lançar fora do `try`; se puder, envolve a chamada no mesmo
`try/catch` sem relatar erro (a Hoje já mostra o próprio erro de leitura).

**`app/(tabs)/today.tsx`** (compartilhado com `art-today-states`). Três pontos, nenhum nas linhas da outra feature:

```diff
+import { useMilestoneScreens } from "@/features/milestones/useMilestoneScreens";
 …
   const reviewGate = useReviewGate(ready ? ready.review : null);
   const backupReminder = useBackupReminder(today);
   const redo = useRedoQuestionnaire();
+  useMilestoneScreens({
+    programId: ready ? ready.programId : null,
+    today,
+    reviewPending: ready ? ready.review !== null : true,
+    mustReview: reviewGate.mustReview,
+  });
 …
       ) : total === 0 && programFinished ? (
         <>
           <AppText tone="muted">{t("today.empty.finished", { days: PROGRAM_DAYS })}</AppText>
+          {data.review === null ? (
+            <Button variant="secondary" label={t("today.cycleSummary")} onPress={() => router.push("/cycle-end")} />
+          ) : null}
           <Button label={t("today.newCycle")} loading={redo.isBusy} onPress={redo.start} />
         </>
```

O `Button` já tem a variante `secondary` (`src/ui/components/Button.tsx:5`).

**`app/_layout.tsx`**: `<Stack.Screen name="cycle-end" options={{ headerShown: false, title: t("milestones.cycleEnd.screenTitle") }} />`.

**`app/cycle-end.tsx`** (fino):

```tsx
export default function CycleEndScreen() {
  const today = useCurrentDate();
  const data = useCycleEnd(today);
  const redo = useRedoQuestionnaire();
  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program") return <Redirect href="/" />;
  if (data.status === "not_finished") return <Redirect href="/today" />;
  return (
    <CycleEndView
      summary={data.summary}
      starting={redo.isBusy}
      errorCode={redo.errorCode}
      onStart={() => void redo.start()}
      onBack={() => router.replace("/today")}
    />
  );
}
```

**`useCycleEnd.ts`**: mesmo padrão de leitura do `useInsight` (`useFocusEffect`, `latestRequest`, `retry`).
`not_finished` quando `today <= program.endDate`. Monta `cycleSummary({ program, weeks, quests, completions, today,
totalXp, commitmentSigned: program.commitmentSignedAt !== null })`.

**`PhaseChangeView.tsx`**: props `{ celebration: PhaseChangeCelebration; leaving: boolean; onDone(): void }`, igual
às outras views. `CelebrationScreen` com `backdrop`, `align="start"`, `eyebrow`, `eyebrowTone="accent"`, `title`
(nome da fase), `body` (corpo da fase), `children={<PhaseTimeline segments={celebration.timeline} … />}`, `action`
"Seguir para o Dia N".

**`CelebrationHost.tsx`**:

```diff
   if (event.kind === "streak_milestone")
     return <StreakMilestoneView milestone={event} leaving={leaving} onDone={done} />;
+  if (event.kind === "phase_change")
+    return <PhaseChangeView celebration={event} leaving={leaving} onDone={done} />;
   return (
     <GraduationView … />
```

**`useCelebrationText.ts`**: `if (kind === "phase_change") return t("milestones.phase.a11y");` antes do retorno da
graduação.

**`useInsight.ts`**: `day: { dayNumber: programDayNumber(loaded.program.startDate, today), phase:
programPhase(programDayNumber(...)) }` no `loadInsight`. **`insight.tsx`**: `eyebrow={text.dayLabel(data.day)}`,
com `useMilestoneText` (`null` antes do Dia 1 vira `undefined`).

**`phaseScene.ts`**:

```ts
import { CELEBRATION_SCENE_FOCUS, celebrationScene, type SceneArt } from "../illustrations/scenes";

export function phaseChangeScene(_phase: Exclude<PhaseScreen, "after">): SceneArt {
  return { source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS };
}

export function cycleEndScene(): SceneArt {
  return { source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS };
}
```

O parâmetro `_phase` existe para a `art-milestones` escolher a cena por fase sem mudar quem chama. Se o Biome
reclamar do parâmetro sem uso, o `/develop` tira o parâmetro e a `art-milestones` acrescenta.

### 10.6 i18n

Árvore da seção 8 em `src/i18n/pt-BR.ts` e `src/i18n/en.ts` (compartilhados com as três features sem commit):
bloco novo `milestones` no nível de cima (depois de `contract`), e uma chave nova dentro de `insight` e outra dentro
de `today`. Usar `/i18n-sync`.

### 10.7 Docs

- `docs/SCREENS.md` (compartilhado): linha `PhaseChange` → rota "modal na fila do `CelebrationHost`", "Abre uma vez
  por programa, na primeira abertura a partir do Dia 22 e do Dia 45; fases puladas mostram só a atual"; linha
  `CycleEnd` → rota `cycle-end`, "Primeira abertura depois do Dia 66, com a última revisão salva; resumo, compromisso
  e quests ainda em formação; também pelo botão da Hoje", "Sai para: Hoje, Welcome". Tabela "Marcos ao longo dos 66
  dias": "Dia 66" vira "Primeira abertura depois do Dia 66". Linha do `Insight`: "rótulo com o dia e a fase".
  Fluxo de backup: `CycleEnd -- começar um ciclo novo --> Welcome`.
- `AGENTS.md` (compartilhado): `Screen` com `eyebrow` (seção 10.4).
- `docs/PENDING.md` (compartilhado): MP-P1 e MP-P2 (abaixo). Quem copia é o `/review`.

### 10.8 Ordem de implementação e commits

1. `feat(engine): show the phase screens on Day 22 and Day 45` (`types.ts`, `progression/phases.ts`,
   `progression/index.ts`, `xp/celebrations.ts`, `phases.test.ts`, caso em `celebrations.test.ts`).
2. `feat(engine): summarize the cycle after Day 66` (`insight/cycle.ts`, `insight/index.ts`, `cycle.test.ts`).
3. `feat(data): record the phase screen already shown` (`0009`, `migrations/index.ts`, mapper, repositório,
   backup schema e upgrade, testes de dados).
4. `feat(ui): add an eyebrow above the screen title` (`Screen.tsx`).
5. `feat(app): open the phase change screen from Today` (`src/features/milestones/` menos o `CycleEnd`,
   `PhaseChangeView`, `CelebrationHost`, `useCelebrationText`, `today.tsx`).
6. `feat(app): add the end of cycle screen` (`app/cycle-end.tsx`, `_layout.tsx`, `CycleEndView`, `useCycleEnd`).
7. `feat(app): show the day and phase in the Insight` (`useInsight.ts`, `insight.tsx`).
8. `feat(i18n): phase change, end of cycle and Insight day label`.
9. `docs(docs): screens and design system for the phase screens` (`SCREENS.md`, `AGENTS.md`, `PENDING.md`).
10. `docs(features): milestones-phases`.

### 10.9 Arquivos compartilhados com features sem commit

Nenhuma linha de outra feature precisa mudar. Todas as edições desta são blocos novos. Mesmo assim, sem
`git add -p` (precedente do `review.md` da fatia 1), o arquivo inteiro entra num commit só, e o `/review` precisa
juntar os commits da camada ou ordenar a outra feature antes.

| Arquivo | Outra feature | O que esta acrescenta | Consequência |
|---------|---------------|-----------------------|--------------|
| `src/engine/types.ts` | `quantity-progress` | Bloco depois de `ProgramPhase` | Commit de engine junto ou depois |
| `src/engine/progression/index.ts` | `quantity-progress` | Bloco de export no fim | Idem |
| `src/data/migrations/index.ts` | `quantity-progress` (`0008`) | `migration0009` | **Depende** da `0008`: esta não pode ser commitada antes da `quantity-progress` |
| `src/data/backup/schema.ts`, `upgrade.ts` | `quantity-progress` | Coluna e passo `8` | O passo `8` só existe com o `7` da outra; mesmo commit de data ou depois |
| `src/data/__tests__/migrations.test.ts`, `backupFixtures.ts`, `backupFormat.test.ts`, `BackupRepository.test.ts` | `quantity-progress` | Casos novos e coluna nas fixtures | Idem |
| `app/(tabs)/today.tsx` | `art-today-states` | Import, hook e botão (seção 10.5) | Commit de app junto ou depois |
| `src/i18n/pt-BR.ts`, `en.ts` | as três | Bloco `milestones`, `insight.dayLabel*`, `today.cycleSummary` | Commit de i18n junto |
| `AGENTS.md`, `docs/SCREENS.md`, `docs/PENDING.md` | as três | Linhas próprias | Commit de docs junto |

Arquivos desta fatia sem dono anterior: `Screen.tsx`, `ProgramRepository.ts`, `programMapper.ts`,
`xp/celebrations.ts`, `insight/index.ts`, `CelebrationHost.tsx`, `useCelebrationText.ts`, `useInsight.ts`,
`insight.tsx`, `_layout.tsx` e todos os novos. O `scenes.ts` não é tocado (MP-D9).

## 11. Fatia 2c (esboço, para outra rodada do `/analyze`)

Começar o ciclo 2 levando as quests não graduadas. O que já se sabe:

- **Com origem:** as quests seguem "partindo das metas atingidas" (PRODUCT-SPEC § Fases); XP, nível, atributos e
  hábitos formados continuam e Dia N, fase, contrato e compromisso zeram (§ Ciclo seguinte e texto proposto 2 da
  spec); dias da semana mantidos (KB-8: o mesmo dia da semana ajuda). O novo início cai 66 dias depois, 3 dias
  adiante na semana (66 mod 7), então os `days` precisam ser deslocados para manter os mesmos dias da semana.
- **Sem origem para a quest que continua:**
  - Versão mínima nas semanas 1 a 3: o PRODUCT-SPEC diz "toda quest nova"; a que continua não é nova, mas
    `isMinimalPhase` (`src/engine/progression/day.ts:82`) olha só a semana da quest no programa.
  - Lembrete diário nas 3 primeiras semanas (KB-10): a que continua já passou delas.
  - Bônus de início nas 21 primeiras conclusões (KB-11): conta por programa ou por quest em todos os programas?
  - Como marcar a quest que continua: valor novo em `QUEST_ORIGINS` (o backup valida a lista,
    `schema.ts:162`), ou coluna nova.
  - Rampa: recomeça a contagem `W` da dose a partir da meta atingida, ou guarda os passos aprovados?
  - Dia 1 do ciclo 2: no dia da confirmação, com a janela de 14 dias do resumo da jornada, ou no dia seguinte ao
    Dia 66?
- **Formados de ciclos anteriores:** `formedHabits` lê só as quests do programa (`insight/formed.ts:4`). O Perfil
  e o ciclo 2 precisam ler todos os programas para "continuam hábitos formados". Isso já falta hoje no refazer.
- **Tela:** o `CycleEnd` desta fatia troca o botão por "Começar o ciclo 2" e devolve "Refazer o questionário antes"
  como texto, como o artboard.

## Pendências manuais

- **MP-P1. Exportar um backup antes de abrir a versão com as telas de fase** (origem `milestones-phases`; quando:
  antes de abrir no Expo Go a versão com a migration `0009`). Por quê: a `0009` acrescenta a coluna `phase_shown`
  em `programs`; não reescreve dado, mas a regra do repo pede backup antes de toda migration. Como: Ajustes →
  Exportar backup → salvar no Arquivos; depois abrir a versão nova. Pode ser o mesmo backup do item da `0008`, se
  as duas entrarem juntas.
- **MP-P2. Conferir no iPhone a tela da fase com o relógio real** (origem `milestones-phases`; quando: na primeira
  abertura do Dia 22 do seu programa). Por quê: o navegador simula o dia por script; a primeira abertura real, a
  volta do segundo plano na virada do dia e a `0009` no SQLite nativo não são medidas lá. Como: no Dia 22, abrir o
  app, fazer a revisão da semana 3 e ver a tela "Construção" ao voltar para a Hoje; fechar o app por completo,
  reabrir e ver que ela não volta. Se o seu programa já passou do Dia 22 quando esta versão chegar, a tela aparece
  na primeira abertura, com o dia de hoje.

O `/review` copia para `docs/PENDING.md`.

## Pós-entrega

- O Expo Go pega a mudança sozinho; sem módulo nativo novo.
- Migration `0009`: backup antes (MP-P1).
- Sem permissão nova do iOS.
- Rollback: reverter os commits não desfaz a coluna. A versão anterior lê `programs` com colunas nomeadas
  (`ProgramRepository.ts:86-89`), então a coluna a mais não atrapalha. O backup exportado pela versão nova (formato
  9) não importa na anterior (`BACKUP_FROM_NEWER_APP`); para voltar com dados, usar o backup da MP-P1.

## Perguntas em aberto

| # | Pergunta | Opções | Adotada | Por quê |
|---|----------|--------|---------|---------|
| MP-Q1 | O `CycleEnd` desta fatia leva as quests não graduadas para o ciclo 2? | (a) Não: lista as quests "ainda em formação" e oferece só o ciclo novo pelo questionário; a passagem vira a fatia 2c · (b) Sim, agora, com constantes provisórias para a versão mínima, lembretes, bônus de início e rampa da quest que continua | (a) | A passagem pede função nova no planner e cinco decisões sem origem (seção 11). Nenhum programa chega ao Dia 66 antes de a 2c poder sair. Recomendação: aprovar (a) e responder as perguntas da seção 11 antes do `/analyze` da 2c. **Pede decisão sua:** o artboard e a spec prometem "seguem para o ciclo 2" |
| MP-Q2 | Quando abre o `CycleEnd`? | Primeira abertura depois do Dia 66, com a última revisão salva · Primeira abertura do Dia 66 | Depois do Dia 66 (MP-D3) | No Dia 66 o compromisso e os formados ainda mudam. Texto proposto ao PRODUCT-SPEC § Fases › Troca de fase visível: "Na primeira abertura depois do Dia 66, já com a última revisão feita, uma tela resume o ciclo." Recomendação: aprovar |
| MP-Q3 | Quem abre o app pela primeira vez no Dia 50 vê a construção e a consolidação, ou só a consolidação? | Só a atual · todas em sequência | Só a atual (MP-D4) | Mesma regra dos níveis pulados. Recomendação: manter |
| MP-Q4 | Onde fica a marca de "já vista"? | Coluna `programs.phase_shown` (migration `0009`) · chave em `settings` fora do backup · chave em `settings` dentro do backup | Coluna (MP-D5) | Sobrevive ao backup, zera no programa novo e muda o formato de um jeito que a versão anterior entende. Custo: migration e backup compartilhados com a `quantity-progress`. Recomendação: manter |
| MP-Q5 | O resultado do compromisso no `CycleEnd` usa `COMMITMENT_MIN_RATE = 0.7`, provisória desde a fatia 1 | Aprovar o texto proposto ao PRODUCT-SPEC (fim de `specs/milestones.md`) · mudar o número | Segue com 0,7 provisória | Depende da MS-Q1 da fatia 1, ainda sem resposta. Esta fatia não cria regra nova sobre o compromisso. Recomendação: aprovar o texto proposto |
| MP-Q6 | Fundo das telas de fase e do fim do ciclo antes da `art-milestones` | Cena `celebration` · cena de quest (como os artboards e a spec `milestones`) | `celebration` (MP-D9) | A `art-milestones`, mais nova, fixa esse fallback, e o orquestrador pediu o mesmo. A spec `milestones` dizia "cenas de quest". Recomendação: manter; a `art-milestones` troca pela arte de cada fase |
| MP-Q7 | O rótulo do `CycleEnd` mostra o número do ciclo ("ciclo 1 completo")? | Não · contar programas | Não (MP-D8) | Refazer o questionário no meio também cria programa. Se quiser o número, é regra nova: o que conta como ciclo |
| MP-Q8 | O rótulo do Insight mostra a semana também ("Dia 14 de 66 · Semana 2 · Fundação")? | Só dia e fase · dia, semana e fase | Só dia e fase (MP-D15) | O PRODUCT-SPEC pede a fase ao lado do dia; três partes não cabem a 375 pt em inglês. Recomendação: manter |
| MP-Q9 | Quests pausadas aparecem em "ainda em formação"? | Não · sim | Não (MP-D10) | Pausar foi escolha de tirar do plano. Vale também para a 2c: pausada segue ou não para o ciclo 2? |
