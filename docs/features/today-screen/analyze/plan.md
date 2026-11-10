# Plano: today-screen (F3, tela Hoje)

Spec de origem: [`specs/today-screen.md`](../../../../specs/today-screen.md) (`status: approved`, F3). Depende do
épico `rules-engine` e da F2 (`onboarding-questionnaire`), os dois no working tree sem commit, revisados e
testados (654 testes verdes no `/test` da F2). A seção "O que já existe no repo" da spec diz que as subtarefas do
épico "ainda não existem"; isso era verdade na auditoria de 2026-11-09 e deixou de ser. Este plano parte do
código.

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade real,
o menor raio de impacto. Regra sem origem recebe a opção conservadora, fica marcada como **provisória** e vira
pergunta em "Perguntas em aberto". A numeração continua a da F2: regras a partir de R152, decisões a partir de
D81, perguntas a partir de Q58, pendências a partir de P6. Os critérios do `/test` (T1 em diante) são locais a
este plano, como na F2.

As skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` (conferido
agora com `ls ~/.claude/skills`). O desenho da tela usa só os tokens e os componentes do repo; a direção visual
está na §6.4.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** A aba Hoje mostra as quests do dia agrupadas pelo momento do dia (âncora), deixa concluir, desfazer
e pular com um toque, mostra Dia N de 66, nível, barra de XP e streak geral, deixa olhar os outros dias e
registra a energia do dia, que liga o modo dia difícil.

**Objetivos (corte mínimo da spec, todos dentro):**

1. Cabeçalho: Dia N de 66, nível com barra de XP, streak geral.
2. Abas A fazer, Feitas e Puladas, com as quests agrupadas por âncora (encadeamento).
3. Card de quest com a frase se–então, a meta do dia (ou a versão mínima nas semanas 1 a 3) e os atributos.
4. Concluir e desfazer, gravando a conclusão e o XP numa transação; pular com motivo opcional.
5. Navegar para os dias anteriores (só leitura além de ontem) e ver o plano dos próximos.
6. Check-in de energia opcional e modo dia difícil (só versões mínimas, metade do XP).

**Fora de escopo:**

- Conclusão automática pelo Health (F9) e ilustrações nos cards (F8), como diz "Fora do corte" da spec.
- Aviso de resgate (D96). O roadmap do `PRODUCT-SPEC.md` (§ Roadmap, linha F3) não o lista, e a F6 tem o aviso.
- Plano para obstáculos no card e edição de âncora (D99). O § Recursos extras põe o obstáculo na tela de
  revisão, e mudar âncora não está no corte.
- Lembrete de revisão semanal (F4) e de backup (F7) na Hoje.
- Escolha do contrato de streak (Q38 do épico e Q56 da F2 continuam abertas). Sem contrato, nenhum marco de
  streak paga XP.
- Quests flexíveis em dias que não são os sugeridos (Q60).
- Ciclo seguinte depois do Dia 66 (Q44 do épico, F7).

**Corte mínimo de uso no iPhone no dia seguinte:** abrir o Expo Go, ver as quests do dia na aba Hoje, concluir
e desfazer, pular uma, marcar a energia e ver o XP e o streak mudarem. No dia seguinte, a quest esquecida
ontem ainda pode ser marcada.

**Camadas impactadas:** `engine` (acesso ao dia, quadro do dia, plano de conclusão e de desfazer, resumo do
programa, `DayQuest.difficultMinimal`, tipos do pulo, 1 constante), `data` (migration `0006` com a tabela
`skips`, `SkipRepository`, ajustes no `CompletionRepository` e no `XpRepository`), `health` (N/A), `ui`
(`QuestCard`, `StatTile`, `SegmentBar`), `app` (`app/(tabs)/today.tsx`, hooks e componentes em
`src/features/today`, `useCurrentDate` em `src/features/app`), `i18n` (árvore `today.*`).

**Roda no Expo Go?** Sim. Nenhuma dependência nova: a tela usa `react-native`, `expo-router` (`useFocusEffect`)
e os componentes que já existem. `expo-haptics` está na lista do `AGENTS.md`, mas não no `package.json`, e não
entra (D108).

**Depende de:** F0 (`foundation`, `done`), F1 (`rules-engine`: subtarefa 1 commitada; 2 e 3 com `test = done`
e `review = in-progress`, sem commit) e F2 (`onboarding-questionnaire`: `test = done`, `review = in-progress`,
sem commit). Usa o que elas deixaram: `questsForDay`, `programDayNumber`, `programPhase`, `completionXp`,
`dayBonusXp`, `overallStreak`, `questStreak`, `levelProgress`, `ProgramRepository`, `CompletionRepository`,
`CheckinRepository`, `XpRepository`, `usePlanText`, `toLocalDate`, `toErrorCode`, `BootError`, `BootLoading`,
`Screen.footer`.

**Muda regra do motor?** Acrescenta regras de acesso ao dia, quadro do dia, pulo e recálculo do bônus depois de
editar ontem. Não muda número de nenhuma regra existente. Duas regras ficam provisórias (pulo conta como falta;
motivos do pulo) e uma restrição herdada continua (quest flexível só nos dias sugeridos).

#### 1.1 Fontes lidas

- Spec `specs/today-screen.md` inteira, com a pergunta em aberto (editar dias antigos, recomendação: só ontem).
- `PRODUCT-SPEC.md` § Montagem do plano (distribuição na semana, dias fixos, âncoras, "o Dia 66 é o dia de
  início + 65", quest flexível), § Recursos extras do motor (encadeamento, check-in de energia, modo dia
  difícil), § XP, atributos e níveis (tabela de XP, nível `40·n²`, streaks), § Roadmap (linha F3) e
  § Stack (abas da v1). O `PRODUCT-SPEC.md` não tem uma seção "Tela Hoje"; a linha F3 do roadmap é a única
  descrição da tela.
- `KNOWLEDGE-BASE.md` KB-1 (âncora), KB-4 (versão mínima nas semanas 1 a 3), KB-6 (falta isolada não zera o
  streak), KB-7 (resgate), KB-11 (bônus de início nas 21 primeiras conclusões).
- `AGENTS.md` § Motor, § Dados, § Telas, § Design system, § i18n, § Módulos nativos; `docs/ARCHITECTURE.md`
  (fluxo principal, item 6, e modelo de dados); `.claude/cycle-policy.md`; `docs/PENDING.md`.
- Épico, subtarefa 3: "Pontos de extensão" e "Decisões em aberto" do `develop/handoff.md` (incluindo a nota de
  que `rescueQuests` mantém a quest no resgate no dia da conclusão); achados 🟢 e decisões em aberto 2, 4 e 5
  do `review/review.md`; "Observação para a F3 e a F4" do `test/report.md` (mapper sem `rampSteps` vira
  `NaN`); Q38, Q39, Q40, Q44 e Q45 do `analyze/plan.md`.
- F2: §10.9 do `analyze/plan.md` (pontos de extensão para a F3), "Decisões em aberto" e "A verificar no
  `/test`" do `develop/handoff.md`, decisão em aberto 1 do `review/review.md` (R76) e as notas do `STATE.md`.
- Código: `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/*`, `app/(onboarding)/_layout.tsx`,
  `app/(onboarding)/if-then.tsx`, `app/settings.tsx`; `src/features/app/*`; `src/features/onboarding/
  {usePlanText,useConfirmOnboarding,useOnboardingGate,PlanQuestCard,HealthSummaryCard}.ts(x)`; `src/state/*`;
  `src/ui/index.ts`, `tokens.ts` e todos os componentes; `src/engine/{types,constants,errors,calendar}.ts`;
  `src/engine/progression/{day,weeks,rescue,ramp,validate,index}.ts`; `src/engine/xp/*`;
  `src/engine/planner/goals.ts`; `src/engine/questionnaire/options.ts`; `src/data/{adapter,openDatabase,
  errors}.ts`; migrations `0004` e `index.ts`; `ProgramRepository`, `CompletionRepository`,
  `CheckinRepository`, `XpRepository`, `AnswersRepository`, `ProfileRepository`, `OnboardingRepository`;
  `programMapper.ts`, `progressMapper.ts`; `src/data/__tests__/programSeed.ts`; `src/i18n/pt-BR.ts`,
  `src/i18n/index.ts`, `__tests__/parity.test.ts` e `__tests__/engineKeys.test.ts`.
- `agent-browser --help`: aceita `--init-script`, usado na §10 para simular a virada de dia.

#### 1.2 Referências não lidas

- Gravações do Life Reset (P1 em `docs/PENDING.md`). Nenhuma tela é copiada do app de referência; a ordem das
  informações vem do `PRODUCT-SPEC.md` e da spec.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D81 | Pasta plana `docs/features/today-screen/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D82 | O plano parte do working tree (épico + F2) e ignora a frase "as subtarefas ainda não existem" da spec | Esperar a spec ser corrigida | O orquestrador e o código mostram as subtarefas prontas. O `/spec --sync` corrige a spec depois. |
| D83 | Pular grava numa tabela nova, `skips` (migration `0006`): uma linha por programa, quest e dia, com motivo opcional | Coluna `status` em `completions`; Zustand | `completions` quer dizer "feito": `countBefore`, `listBetween`, o XP em cascata e os streaks leem todas as linhas dela. Misturar o pulo ali mudaria todas essas leituras. A D37 do épico já previa que a F3 criaria o que precisasse para o pulo. Zustand perderia o pulo ao fechar o app. |
| D84 | Pular não entra no motor: para streak, taxa da semana e dia completo, a quest pulada é uma quest não feita. **Provisória** (Q58) | Tirar a pulada do denominador | Regra sem origem; a opção conservadora não muda nenhuma regra testada do épico e não dá XP nem streak a mais. |
| D85 | Concluir apaga o pulo da mesma quest e dia, na mesma transação. Pular uma quest já concluída não grava nada | Deixar as duas linhas e resolver na leitura | Uma quest fica em uma aba só. O motor também resolve o conflito (R155: concluída vence pulada), como defesa. |
| D86 | Só hoje e ontem aceitam concluir, desfazer e pular. Dias anteriores ficam só leitura; dias futuros mostram o plano previsto, sem ações | Editar qualquer dia passado | A spec pede "só leitura além de ontem" no corte e recomenda "só ontem" na pergunta em aberto. Constante `EDITABLE_PAST_DAYS = 1`. |
| D87 | Editar ontem recalcula o bônus de ontem e o de hoje na mesma transação: o motor ganha `rebuildDayBonuses`, o `CompletionRepository` aceita `laterDays` e o `XpRepository` ganha `paidMilestonesBefore` | Recalcular só o dia editado | Decisão em aberto 5 do `review.md` do épico: se a F3 deixar editar ontem, os dias seguintes precisam ser recalculados, porque o marco de streak de hoje depende de ontem. Sem contrato escolhido (Q56) o marco nunca paga, mas a regra fica certa para quando houver. |
| D88 | `DayQuest` ganha `difficultMinimal`: verdadeiro quando a versão mínima foi pedida só porque o dia é difícil. A conclusão grava `minimal = difficultMinimal` | Gravar `minimal` sempre que o dia for difícil | Decisão em aberto 4 do `review.md` do épico. Quest sem versão mínima (acordar, passos) pede a meta cheia no dia difícil e não pode perder metade do XP. |
| D89 | Modo dia difícil = check-in de energia "baixa" (`DIFFICULT_DAY_ENERGY`), sem chave separada. A energia pode ser trocada no mesmo dia; as conclusões já gravadas mantêm o XP | Interruptor próprio de dia difícil | § Recursos extras: "Com energia baixa, o dia mostra só as versões mínimas". O `CheckinRepository.save` já regrava a linha do dia. Q61 registra a troca no meio do dia. |
| D90 | O check-in fica só no dia de hoje e é gravado em `checkins` (SQLite), não no Zustand | Zustand, como o exemplo do `AGENTS.md` § Telas | O § Recursos extras pede que a energia "fica no histórico e entra na revisão semanal", e a tabela já existe (D50 do épico). |
| D91 | Encadeamento = quests agrupadas por âncora, na ordem do dia de `ANCHORS` (`src/engine/questionnaire/options.ts:68`); dentro do grupo, a ordem dos itens da semana. Sem passo-gatilho | Card único por âncora com o passo-gatilho | O catálogo não tem passo-gatilho (`Quest` em `src/engine/types.ts:204`), e a spec pede "quests agrupadas por âncora (encadeamento)". Q62 registra. |
| D92 | As regras do quadro do dia ficam no motor, em módulos que já existem: `progression/access.ts`, `progression/board.ts`, `xp/edit.ts` e `xp/summary.ts` | Pasta nova `src/engine/today/`; calcular no hook | Regra de negócio em hook é anti-padrão (`CLAUDE.md`). Nome de tela dentro do motor também não; `AGENTS.md` § Motor organiza por domínio. |
| D93 | Um hook de escrita, `useQuestActions` (concluir, desfazer, pular, desfazer pulo), com uma trava só, e `useCheckin` à parte. A spec cita `useCompleteQuest` | Um hook por ação, cada um com a sua trava | O bônus do dia é calculado com as conclusões lidas antes da gravação. Duas gravações em paralelo gravariam um bônus desatualizado. Uma trava só, com leitura dentro dela, evita isso. |
| D94 | Sem atualização otimista: grava, recarrega o dia e, enquanto grava, desabilita as ações de todos os cards | Atualização otimista com desfazer na falha | SQLite local responde rápido; a trava da D93 já desabilita os botões, o que também cobre o toque repetido. |
| D95 | O "hoje" vem de `useCurrentDate` (`src/features/app/useCurrentDate.ts`): `toLocalDate(new Date())`, revisto a cada 30 s (`TODAY_CHECK_INTERVAL_MS`) e quando o app volta ao primeiro plano (`AppState`). Se a tela mostrava hoje, ela acompanha a virada | Recalcular só ao abrir o app | Risco da spec: "a tela precisa recalcular o 'hoje'". O motor recebe a data; o relógio fica na borda (`AGENTS.md` § Motor). |
| D96 | Sem card de resgate na F3 | Card de resgate com `rescueQuests` | O § Roadmap (linha F3) e o corte da spec não o pedem; o aviso é da F6. A nota do épico ("a quest continua no resgate no dia em que você a conclui") passa para a F6. |
| D97 | Quest flexível aparece só nos dias sugeridos, como `scheduledOn` já faz | Mostrar as flexíveis em qualquer dia até cumprir N | Mudar isso altera o dia completo, o streak geral e o streak por quest, regras testadas do épico. Q60 registra. |
| D98 | O card mostra o streak da quest, calculado com `questStreak` como está | Não mostrar | Torna visível o terceiro sinal de pronto da spec ("uma falta isolada depois de 3 cumprimentos não zera o streak"). A decisão em aberto 2 do épico (flexível no streak) continua na Q60. |
| D99 | A frase do card usa a âncora gravada em `quests_state`; a F3 não edita âncora e não mostra o plano para obstáculos | Recalcular a âncora; mostrar o obstáculo | A R76 continua provisória (decisão em aberto 1 da revisão da F2). A F3 mostra a mesma frase que a pessoa confirmou, sem piorar nem corrigir. |
| D100 | A frase reaproveita `ifThen.*` por um método novo de `usePlanText`, `anchorSentence(questId, anchor, clock)`; nas quests de sono o horário é a meta da semana (`dayGoal`) | Hook novo com as mesmas chaves | Reaproveita o helper da F2 (§10.9 do plano dela). Na semana 1 o horário é o mesmo de `goal.start`; depois da rampa, é o da semana. |
| D101 | A meta é formatada por `goalDisplay` (motor: quantidade, limite, passos, horário ou sim/não) e pelas chaves `today.goal.*`, com plural do i18next (`_one`/`_other`) e `{{count, number}}` | Formatar no componente com número solto | O texto fica no i18n e a classificação (limite de uso) reaproveita `isUsageLimit` do planner. |
| D102 | Sem programa gravado, a rota `/today` redireciona para `/questions` | Mostrar um vazio com botão | Só se chega à Hoje sem programa digitando a URL; o gate do `app/index.tsx` já manda para o questionário. |
| D103 | Depois do Dia 66: o cabeçalho mostra "Programa concluído", o dia não tem quests e a navegação para trás continua. No Dia 67, o Dia 66 ainda é "ontem" e aceita edição | Bloquear a tela | Q44 do épico: a Hoje fica sem quests depois do Dia 66 até a F7. |
| D104 | Navegação entre qualquer dia do programa (início ao Dia 66), com "anterior", "próximo" e "Voltar para hoje" | Limitar o futuro a 7 dias | A spec pede "ver o plano dos próximos" sem limite. O dia futuro é previsão: repete a semana em vigor (`weekInForce`) e avisa que a revisão semanal pode mudar. |
| D105 | Sem o título fixo "Hoje" no `Screen`; o navegador de datas é o cabeçalho da tela | Manter o título | Ao olhar outro dia, "Hoje" no topo seria falso; e a altura economizada importa no iPhone SE. |
| D106 | Erro de leitura vira tela de erro com "Tentar de novo" (`BootError`); erro de gravação vira alerta no topo da lista, com `errors.<code>`, e o dia continua na tela | Tela de erro também na gravação | `AGENTS.md` § Telas pede o `code` traduzido; perder a tela por uma gravação que falhou obrigaria a navegar de novo. |
| D107 | O mapper continua sem tratar `rampSteps` ausente | Corrigir o mapper agora | Nenhuma conta da F3 lê `rampSteps` (`questsForDay` usa `goal`, `days` e `flexible`), e nenhum `plan_weeks` foi gravado antes da `0004` em aparelho: só a F2 grava programa. A observação do `/test` do épico fica para a F4, que chama `reviewWeek`. |
| D108 | Sem vibração ao concluir | `expo-haptics` | Não está no `package.json`; dependência nova sem a spec pedir. |
| D109 | Sem fixtures `life-reset-run-1/2` | Inventar | P1 aberta. A F3 não afeta casos de referência. |
| D110 | A tela recarrega o dia ao ganhar foco (`useFocusEffect` do `expo-router`) e depois de cada gravação | Recarregar só na montagem | A F4 e os Ajustes mudam dados que a Hoje mostra; voltar para a aba precisa refletir isso. |
| D111 | Componentes reaproveitáveis novos em `src/ui`: `QuestCard`, `StatTile` e `SegmentBar` (a spec e o `AGENTS.md` § Design system os listam). `TodayHeader`, `DayNavigator`, `EnergyCheckin` e `SkipReasonPicker` ficam em `src/features/today` | Tudo em `src/ui` | Esses quatro conhecem o domínio da Hoje e não têm outro leitor previsto. |
| D112 | A corrida da meia-noite (tocar em ontem no instante em que ele vira anteontem) reaproveita `INVALID_PROGRESS_INPUT` com `field: "date"` | Código de erro novo | A tela já esconde as ações de dia não editável; a corrida dura no máximo 30 s por dia. Código novo pediria texto, teste de chave e tratamento sem ganho real. |
| D113 | A aba Feitas mostra "Dia completo: +25 XP" quando todas as quests do dia estão feitas | Nada | Torna visível o primeiro sinal de pronto e usa `FULL_DAY_XP`, sem número solto. |
| D114 | `today.title` e o texto `today.empty` (string) saem; `today.empty` vira um grupo com os vazios de cada aba | Manter as chaves sem leitor | A D77 da F2 deixou a troca para a F3; chave sem leitor é ruído. |

### 3. Dados (SQLite)

#### 3.1 Tabela `skips` (nova)

| Coluna | Tipo | Default | `NULL`? | Por quê |
|--------|------|---------|---------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | não | Mesmo padrão de `completions`. |
| `program_id` | `INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE` | | não | O pulo pertence ao programa, como a conclusão. Programa apagado leva os pulos junto. |
| `quest_id` | `TEXT NOT NULL` | | não | Id do catálogo. |
| `date` | `TEXT NOT NULL` | | não | Dia de calendário `YYYY-MM-DD`. |
| `reason` | `TEXT` | `NULL` | sim | Motivo opcional, um de `SKIP_REASONS`. `NULL` = sem motivo. |
| `created_at` | `TEXT NOT NULL` | | não | Instante ISO completo. |

- `UNIQUE (program_id, quest_id, date)`: um pulo por quest e dia; pular de novo regrava o motivo.
- Índice `skips_program_date (program_id, date)` para a leitura do dia (a `UNIQUE` começa por `program_id`,
  mas tem `quest_id` antes de `date`).
- Nomes: tabela `skips` (paralela a `completions`) ou `skipped_quests`; coluna `reason` ou `skip_reason`. Fico
  com `skips` e `reason`, mais curtos e no mesmo estilo das tabelas da `0004`.

#### 3.2 Migration

`0006_skips` (versão 6), nova, sem editar `0001` a `0005`. Só cria tabela e índice: nenhum dado existente é
transformado, então não há backup nem plano de reversão. Teste: aplicar todas as migrations em sequência e
aplicar a `0006` sobre um banco na versão 5 com programa gravado.

#### 3.3 Dados existentes e export

- O programa gravado pela F2 continua válido: a F3 só lê `programs`, `quests_state` e `plan_weeks` e escreve em
  `completions`, `xp_ledger`, `checkins` e `skips`.
- O export (F7) ainda não existe. Quando existir, precisa levar `skips` junto (ponto de extensão na §10.9).

#### 3.4 Origem de cada campo da tela

| Campo | Origem |
|-------|--------|
| Dia N de 66 | `programDayNumber(programs.start_date, hoje)` e `PROGRAM_DAYS` |
| Nível e barra de XP | `XpRepository.total()` (soma de `xp_ledger` de todos os programas, D51 do épico) + `levelProgress` |
| Streak geral | `overallStreak` com `completions` do programa e hoje |
| Quests do dia, meta, versão mínima, semana da quest | `questsForDay` com `programs`, `plan_weeks`, `quests_state` e a energia de `checkins` do dia |
| Âncora | `quests_state.anchor` (gravada pela F2) |
| Atributos | catálogo (`Quest.attributes`) |
| Feita / pulada | `completions` e `skips` do dia |
| Feita na versão mínima | `completions.minimal` |
| Streak da quest | `questStreak` com `completions` e hoje |
| Energia | `checkins.energy` do dia |

Nada vem do Health.

### 4. Contrato: tipos do motor

Acréscimos em `src/engine/types.ts` (nenhum tipo existente muda de forma incompatível):

```ts
export const SKIP_REASONS = ["no_time", "unwell", "away", "other"] as const;
export type SkipReason = (typeof SKIP_REASONS)[number];

export interface SkipRecord {
  questId: QuestId;
  date: LocalDate;
  reason: SkipReason | null;
}

export const DAY_ACCESSES = ["today", "yesterday", "past", "future", "outside"] as const;
export type DayAccess = (typeof DAY_ACCESSES)[number];

export type QuestDayStatus = "todo" | "done" | "skipped";

export type GoalDisplay =
  | { kind: "amount"; unit: AmountUnit; limit: boolean }
  | { kind: "steps" }
  | { kind: "clock" }
  | { kind: "check" };

export interface DayQuest {
  // campos atuais sem mudança, mais:
  /** The minimal version is asked only because the day is difficult; completing it is a minimal completion. */
  difficultMinimal: boolean;
}

export interface BoardQuest extends DayQuest {
  status: QuestDayStatus;
  /** Completed as the minimal version on a difficult day. */
  doneMinimal: boolean;
  skipReason: SkipReason | null;
  attributes: readonly [Attribute, Attribute];
  goalDisplay: GoalDisplay;
  /** Streak of the quest as of today. */
  streak: number;
}

export interface AnchorGroup {
  anchor: Anchor;
  quests: readonly BoardQuest[];
}

export interface DayBoard {
  date: LocalDate;
  /** null outside the program. */
  dayNumber: number | null;
  access: DayAccess;
  difficult: boolean;
  /** Every quest of the day is done. */
  fullDay: boolean;
  todo: readonly AnchorGroup[];
  done: readonly AnchorGroup[];
  skipped: readonly AnchorGroup[];
}

export interface DayXp {
  date: LocalDate;
  entries: readonly XpEntry[];
}
```

Funções públicas novas (assinaturas na §10.1.3): `dayAccess`, `isEditableDay`, `canCheckIn`, `goalDisplay`,
`groupByAnchor`, `buildDayBoard`, `planCompletion`, `planUndo`, `rebuildDayBonuses`, `programSummary`.
`isUsageLimit` passa a ser exportada por `src/engine/planner/goals.ts`.

**Quem quebra:** ninguém. `DayQuest` ganha um campo; os testes que leem `questsForDay` usam
`expect.objectContaining` e `toMatchObject` (`progression.test.ts:171,178,191,207,219,1100`), e nenhum outro
código constrói `DayQuest`. Nenhum código de erro novo (D112).

### 5. Saúde

N/A. A F3 não lê nem escreve no Health; a conclusão automática é da F9. O `MockHealthProvider` não muda, e o
caso "sem dados" não se aplica.

### 6. Telas

#### 6.1 Rotas

- `app/(tabs)/today.tsx` (existente, reescrita). Chega-se por `app/index.tsx` (com programa) ou pela aba.
- Sem rota nova. Sem programa, `<Redirect href="/questions" />` (D102).

#### 6.2 Hooks e helpers (`src/features/today/` e `src/features/app/`)

| Arquivo | Papel |
|---------|-------|
| `src/features/app/useCurrentDate.ts` | `LocalDate` de hoje, revisto a cada `TODAY_CHECK_INTERVAL_MS` e quando o `AppState` volta a `active` (D95). |
| `src/features/today/useSelectedDate.ts` | Dia escolhido, preso entre o início e o Dia 66; acompanha a virada quando mostrava hoje; `previous`, `next`, `backToToday`. |
| `src/features/today/loadProgramState.ts` | Lê programa, quests, semanas e conclusões do programa (usado na leitura e dentro da trava das escritas). |
| `src/features/today/useTodayQuests.ts` | Caso de uso de leitura: devolve `loading`, `error`, `no_program` ou `ready` com `board` (`buildDayBoard`), `summary` (`programSummary`) e `energy`; recarrega no foco e por `reload()`. |
| `src/features/today/useQuestActions.ts` | Concluir, desfazer, pular e desfazer pulo, com uma trava (D93); devolve `pendingQuestId`, `isSaving` e `errorCode`. |
| `src/features/today/useCheckin.ts` | Grava a energia de hoje (só quando `canCheckIn`). |
| `src/features/today/useGoalText.ts` | Texto da meta e da versão mínima a partir de `goalDisplay`, `dayGoal` e `quests.<id>.minimal`. |
| `src/features/onboarding/usePlanText.ts` (F2) | Ganha `anchorSentence(questId, anchor, clock)`; `ifThenSentence` passa a chamá-lo (D100). |

#### 6.3 Componentes e estados

| Componente | Onde | O que mostra |
|------------|------|--------------|
| `StatTile` | `src/ui` | Rótulo em JetBrains Mono, valor em Unbounded e um filho opcional (a barra de XP). |
| `SegmentBar` | `src/ui` | Abas com rótulo e contagem; `accessibilityRole="tablist"`/`"tab"`, `aria-selected`, área ≥ 44 pt. |
| `QuestCard` | `src/ui` | Nome, frase se–então, linha da meta, atributos, streak, rótulo de estado (feita na mínima, motivo do pulo) e um espaço para as ações. |
| `TodayHeader` | `src/features/today` | Três `StatTile`: Dia (N/66 ou "Programa concluído"), Nível (com `ProgressBar` e "40/200 XP"), Sequência. |
| `DayNavigator` | `src/features/today` | "‹ Ontem · ter., 10 de nov. · Dia 2 ›", botão "Voltar para hoje" fora de hoje e o aviso de acesso (só leitura, plano previsto, fora do programa). |
| `EnergyCheckin` | `src/features/today` | Só em hoje: sem check-in, pergunta com 3 `Chip` (rádio); com check-in, a energia marcada e os chips para trocar. Com energia baixa, o aviso de dia difícil. |
| `SkipReasonPicker` | `src/features/today` | Aberto dentro do card ao tocar "Pular": um `Chip` por motivo, "Pular sem motivo" e "Cancelar". |

Estados da tela:

| Estado | Como aparece |
|--------|--------------|
| Carregando | `BootLoading`. |
| Erro de leitura | `BootError` com `errors.<code>` e "Tentar de novo" (D106). |
| Sem programa | Redirect para `/questions`. |
| Conteúdo | Cabeçalho, navegador, check-in (hoje), aviso de dia difícil, abas e grupos por âncora. |
| Aba vazia | `today.empty.todo` (ou `allDone` quando todas estão feitas), `today.empty.done`, `today.empty.skipped`. |
| Dia sem quests | `today.empty.noQuests`; fora do programa, `today.nav.outside`; depois do Dia 66, `today.empty.finished`. |
| Gravando | O card tocado mostra o botão em `loading`; as ações dos outros cards ficam desabilitadas. |
| Erro de gravação | Alerta `errors.<code>` (`accessibilityRole="alert"`) acima das abas; o dia não muda. |
| Dia só leitura ou futuro | Cards sem botões; rótulo de estado; aviso no navegador. |

Ações por estado do card, em dia editável (hoje e ontem):

| Aba | Ações |
|-----|-------|
| A fazer | Concluir (primário) e Pular (secundário) |
| Feitas | Desfazer |
| Puladas | Desfazer pulo |

Toque repetido: `useQuestActions` ignora uma ação enquanto outra grava (ref de trava, como o
`useConfirmOnboarding.ts:22`), e o `CompletionRepository.complete` já é idempotente (`ON CONFLICT DO NOTHING`).
Teclado: não há campo de texto. Safe area: `Screen` com `scroll`, sem `footer` (a tela não tem ação principal
fixa).

#### 6.4 Direção visual

Sem as skills de design, a tela segue o que a F2 já usa: fundo `background`, cards `surface` com borda
`border`, rótulos em JetBrains Mono maiúsculo (`SectionLabel`), títulos em Unbounded, laranja `accent` para a
ação primária e a barra de XP, verde `success` para o rótulo de feita, `textMuted` para atributos e streak,
`gold` para o "Dia completo". Ordem vertical: cabeçalho de 3 blocos, navegador de datas, check-in, aviso de dia
difícil, abas, grupos (rótulo da âncora em `SectionLabel` com o texto de `ifThen.anchors.<anchor>`, depois os
cards). No iPhone SE (375 pt), os três `StatTile` dividem a largura (≈ 109 pt cada) e o valor usa
`typography.heading`. Nenhum hex novo; tokens novos só se o componente precisar de medida (por exemplo,
`STAT_TILE_MIN_HEIGHT`), em `tokens.ts`.

### 7. Regras do motor

| # | Regra | Origem | Constante | Teste (nome no Vitest) |
|---|-------|--------|-----------|------------------------|
| R152 | Acesso ao dia: hoje é `today`; os `EDITABLE_PAST_DAYS` dias antes de hoje são `yesterday`; dias mais antigos são `past`; dias depois de hoje são `future`; dia fora do programa é `outside`, mesmo que seja ontem. Só `today` e `yesterday` aceitam concluir, desfazer e pular | spec `today-screen`, corte ("só leitura além de ontem") e pergunta em aberto (recomendação "só ontem") | `EDITABLE_PAST_DAYS = 1` | `dayBoard.test.ts`: "hoje e ontem aceitam edição", "anteontem é só leitura", "amanhã é plano previsto", "ontem antes do Dia 1 fica fora do programa", "no Dia 67 o Dia 66 ainda é ontem" |
| R153 | O check-in de energia só vale para hoje; energia baixa liga o dia difícil | § Recursos extras (check-in "ao abrir o app"; modo dia difícil) | `DIFFICULT_DAY_ENERGY` (existente) | "o check-in só é aceito em hoje", "energia baixa marca o quadro como dia difícil" |
| R154 | No dia difícil, `difficultMinimal` é verdadeiro só quando a quest tem versão mínima e não está nas semanas 1 a 3; a conclusão grava `minimal = difficultMinimal`, e o XP da conclusão e o bônus de início caem pela metade, arredondados para baixo | § Recursos extras (modo dia difícil); § XP; decisão em aberto 4 do `review.md` do épico; Q39 do épico | `MINIMAL_COMPLETION_XP_DIVISOR` (existente) | "flexões na semana 5 com energia baixa valem 12 + 5 XP", "flexões na semana 2 com energia baixa valem 25 + 10 XP", "acordar com energia baixa pede o horário e vale 25 + 10 XP", "sem check-in nenhuma quest é mínima" |
| R155 | Estado da quest no dia: concluída se há conclusão; pulada se há pulo e não há conclusão; senão a fazer | spec `today-screen` (abas A fazer / Feitas / Puladas) | (sem constante) | "conclusão vence pulo", "quest sem registro fica em A fazer", "a mínima do dia difícil aparece como feita na mínima" |
| R156 | Encadeamento: quests da mesma âncora formam um grupo; os grupos seguem a ordem do dia de `ANCHORS`; dentro do grupo, a ordem dos itens da semana; grupos vazios não aparecem | § Recursos extras (encadeamento: "aparecem juntas"); KB-1 | `ANCHORS` (existente) | "água e acordar ficam no grupo Depois de acordar, antes do grupo do café", "a ordem dentro do grupo é a do plano", "aba sem quest não tem grupo" |
| R157 | Concluir: recusa dia não editável (`INVALID_PROGRESS_INPUT`, `field: "date"`) e quest que não está no dia (`field: "quest"`); o XP da conclusão vem de `completionXp` com a contagem anterior da quest | § XP; KB-11; R117 a R119 do épico | `QUEST_XP`, `START_BONUS_XP`, `START_BONUS_COMPLETIONS` (existentes) | "concluir na semana 1 vale 25 + 10 XP", "a 22ª conclusão vale 25 XP", "concluir anteontem lança INVALID_PROGRESS_INPUT", "concluir quest fora do dia lança INVALID_PROGRESS_INPUT" |
| R158 | Editar um dia recalcula o bônus de dia completo e o marco de streak dele e de cada dia seguinte até hoje (no máximo o Dia 66), em ordem, somando os marcos já recalculados aos pagos antes do dia editado | § XP (dia completo, marco); decisão em aberto 5 do `review.md` do épico | `FULL_DAY_XP`, `STREAK_MILESTONE_XP` (existentes) | "concluir a última quest de ontem dá o dia completo de ontem e recalcula hoje", "com contrato de 7 dias, completar ontem paga o marco em ontem e não em hoje", "editar hoje recalcula só hoje", "no Dia 67 o recálculo para no Dia 66" |
| R159 | Desfazer tira a conclusão (o XP dela sai junto, em cascata) e recalcula os bônus como na R158 | spec `today-screen`, sinal de pronto "Desfazer devolve o XP"; D38 do épico | (sem constante) | "desfazer a última quest tira o dia completo", "desfazer em anteontem lança INVALID_PROGRESS_INPUT" |
| R160 | O dia completo paga uma vez só por dia, mesmo depois de desfazer e concluir de novo | spec `today-screen`, sinal de pronto 1; § XP | `FULL_DAY_XP` | motor: "concluir, desfazer e concluir de novo dá um bônus de dia completo"; dados: `CompletionRepository.test.ts` "concluir tudo, desfazer uma e concluir de novo deixa um full_day no dia" |
| R161 | Pular não muda nada no motor: a quest pulada conta como não feita no streak geral, no streak da quest, na taxa da semana e no dia completo. **Provisória** (Q58) | sem origem | (sem constante) | "dia com uma quest pulada não é dia completo", "pular não muda o streak geral do dia em relação a não fazer" |
| R162 | Motivo do pulo é opcional e, quando existe, é um de `SKIP_REASONS`. **Provisória** (Q59) | sem origem (a spec só diz "motivo opcional") | `SKIP_REASONS` | `engineKeys.test.ts`: "todo motivo de pulo tem texto"; dados: "pular de novo troca o motivo" |
| R163 | Exibição da meta: quantidade com unidade; limite de uso ("até") quando a meta desce sem unidade de alvo (`isUsageLimit`); passos; horário para acordar e deitar; nada para sim/não | `AGENTS.md` § Motor (união de `goal` por `kind`); `planner/goals.ts:101` (`isUsageLimit`) | (sem constante) | "limite de redes é exibido como limite", "Diário em linhas não é limite", "acordar é horário", "sem álcool não tem meta" |
| R164 | Resumo do programa: Dia N = `programDayNumber(início, hoje)`; fase por `programPhase`; nível por `levelProgress(XP total)`; streak geral por `overallStreak` em hoje. Depois do Dia 66, fase `after` | § Montagem (Dia 66 = início + 65); § XP (nível, streaks) | `PROGRAM_DAYS`, `LEVEL_XP_FACTOR` (existentes) | "no Dia 1 o resumo mostra dia 1, nível 1 e streak 0", "com 200 XP o resumo mostra nível 2 com 40 de 200", "no Dia 67 a fase é after" |

Regras herdadas que a tela mostra sem mudar: R90 (versão mínima nas semanas 1 a 3), R126 (streak geral com
80%), R127 (falta perdoada no streak da quest, KB-6), R118 (bônus de início, KB-11), R120 (dia completo),
R124 (nível).

Pureza: nenhuma função nova lê relógio. `today` e `date` chegam por parâmetro; `buildDayBoard` e
`programSummary` são determinísticos (teste "o mesmo input gera o mesmo quadro").

### 8. i18n

Árvore nova em `pt-BR.ts` e `en.ts`, mesma forma (detalhe na §10.6). Áreas: `today.header`, `today.nav`,
`today.tabs`, `today.empty`, `today.fullDay`, `today.quest`, `today.skip`, `today.skipReasons`,
`today.checkin`, `today.difficult`, `today.goal`. Plural com `_one`/`_other` (primeiro uso no repo; i18next 27
usa `Intl.PluralRules`). Nenhum `errors.<CODE>` novo. `accessibilityLabel` de todo `Pressable` traduzido, com o
nome da quest.

`engineKeys.test.ts` ganha três checagens: todo `SkipReason` tem `today.skipReasons.<r>`; todo `Energy` tem
`today.checkin.levels.<e>`; todo `AmountUnit` tem `today.goal.units.<u>_one` e `_other`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/dayBoard.test.ts` (novo) | R152 a R156, R161, R163; `difficultMinimal` em `questsForDay`; determinismo do quadro |
| Motor | `src/engine/__tests__/dayEdit.test.ts` (novo) | R154 (XP), R157 a R160, R164 |
| Dados | `src/data/__tests__/migrations.test.ts` (alterado) | `0006` em sequência; sobre a versão 5 com programa; `skips` com cascata ao apagar o programa |
| Dados | `src/data/__tests__/SkipRepository.test.ts` (novo) | pular grava; pular de novo troca o motivo; pular quest concluída não grava e devolve `false`; desfazer pulo; `listOn` |
| Dados | `src/data/__tests__/CompletionRepository.test.ts` (alterado) | concluir apaga o pulo do dia; `laterDays` regrava o bônus de hoje na mesma transação; concluir tudo, desfazer e concluir de novo deixa um `full_day`; falha no `laterDays` desfaz tudo |
| Dados | `src/data/__tests__/XpRepository.test.ts` (alterado) | `paidMilestonesBefore` devolve só marcos de dias anteriores |
| i18n | `parity.test.ts` | paridade |
| i18n | `engineKeys.test.ts` (alterado, só checagens a mais) | motivos, níveis de energia, unidades |

Os testes do motor usam os builders que já existem (`programInfoBuilder`, `programQuestBuilder`,
`weekItemBuilder`, `weekPlanBuilder`) sem alterar `fixtures/builders.ts`; helpers locais ficam no próprio
arquivo de teste. Os dados reaproveitam `seedProgram` de `programSeed.ts`. Cenários de limite: Dia 1, Dia 22
(semana 4, sai da versão mínima), Dia 66, Dia 67, virada de semana (ontem na semana 1 e hoje na semana 2).

Telas não têm teste unitário (`AGENTS.md` § Testes): viram a passada do `/test` (§10 abaixo). As fixtures
`life-reset-run-1/2` não existem (D109) e esta feature não as afeta.

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390 × 844 e 375 × 667, em pt-BR e en.

**Como chegar à Hoje com programa.** Servidor `CI=1 pnpm web` (cenário `typical`). Sessão nova do
`agent-browser` (banco OPFS vazio) abre `/` e vai para `/questions`. Responder um perfil que gere quest com
versão mínima e quest de sono, por exemplo: A2 Saúde + Carreira, B1 a B5 quaisquer (B4 Nenhuma), S2 "Acordar
mais cedo", S3 "7 a 8 h", S9 30 min, S11 Acordar + Café da manhã. Confirmar o plano abre `/today` no Dia 1. As
armadilhas anotadas no handoff da F2 continuam valendo: telas escondidas da pilha ficam no DOM (usar as refs do
`snapshot` da tela atual) e botão abaixo da dobra pede `scrollintoview` antes do clique.

**Idioma en.** Contexto com locale `en-US` ou `/settings` → English antes de começar.

**Acesso ao banco pelo console.** Como no `/test` da F2: o id do módulo `src/data/openDatabase.ts` sai de
`__r.getModules()` pelo `verboseName`; `const db = await __r(<id>).openDatabase()` dá o adapter, com
`db.all`/`db.run`.

**Simular um programa em andamento (Dia N > 1).** Recuar as datas do programa em N − 1 dias e recarregar:

```sql
UPDATE programs SET start_date = date(start_date, '-21 days'), end_date = date(end_date, '-21 days');
UPDATE quests_state SET start_date = date(start_date, '-21 days');
UPDATE plan_weeks SET start_date = date(start_date, '-21 days');
```

Com 21 dias, hoje vira o Dia 22 (semana 4 da quest: sai a versão mínima). Para histórico, inserir conclusões em
dias passados, sem XP (os streaks só leem `completions`):
`INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (1, 'water', date('now','localtime','-3 days'), 0, '2026-01-01T00:00:00.000Z');`

**Simular a virada de dia.** O app lê o relógio só por `new Date()` na borda. Um init script do
`agent-browser` desloca o relógio da página por um valor guardado no `localStorage`, lido a cada chamada:

```js
// /tmp/hrpg-clock.js; registrar com: agent-browser --init-script /tmp/hrpg-clock.js open http://localhost:8081
(() => {
  const RealDate = Date;
  const offset = () => Number(localStorage.getItem("hrpgClockOffsetMs") ?? 0);
  class ShiftedDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(RealDate.now() + offset());
      else super(...args);
    }
    static now() {
      return RealDate.now() + offset();
    }
  }
  globalThis.Date = ShiftedDate;
})();
```

Para levar o relógio a 23:59:40 de hoje: `localStorage.setItem("hrpgClockOffsetMs", String(alvo - Date.now()))`
pelo `eval`, com `alvo` calculado com `new Date(...)` local. Em até 30 s depois da meia-noite simulada
(`TODAY_CHECK_INTERVAL_MS`), a tela troca de dia. Apagar a chave volta ao relógio real. O mesmo script serve para
abrir o app "amanhã" sem mexer no banco.

**Erro de gravação.** Pelo console: `CREATE TRIGGER f3_fail BEFORE INSERT ON completions BEGIN SELECT
RAISE(ABORT, 'simulated'); END;`, tocar Concluir, conferir o alerta e o banco, `DROP TRIGGER f3_fail` e tocar de
novo.

**Erro de leitura.** `ALTER TABLE skips RENAME TO skips_off;` e recarregar: tela de erro com "Tentar de novo"
(`errors.UNKNOWN`, porque a leitura não embrulha o erro em `DataError`). `ALTER TABLE skips_off RENAME TO
skips;` e tocar "Tentar de novo".

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Onboarding até confirmar | `/today` no Dia 1: "Dia 1/66", "Nível 1", "0/160 XP", "Sequência 0 dias"; aba A fazer com todas as quests, agrupadas por âncora na ordem do dia; Feitas (0) e Puladas (0) |
| T2 | Card no Dia 1 | Nome, frase se–então igual à da F2 (inclusive a do acordar, mesmo com âncora estranha pela R76), "Versão mínima: …" nas quests que têm, horário na quest de sono, dois atributos, streak 0 |
| T3 | Concluir uma quest | Vai para Feitas; XP sobe 35 (25 + 10); `completions` com 1 linha; `xp_ledger` com `quest` 25 e `start_bonus` 10 |
| T4 | Desfazer | Volta para A fazer; XP volta ao valor anterior; `xp_ledger` sem as linhas da conclusão |
| T5 | Dia completo | Concluir todas: "Dia completo: +25 XP" na aba Feitas, A fazer com "Tudo feito por hoje.", streak geral 1; com N quests no Dia 1, o XP é N × 35 + 25 (com 5, 200 XP: "Nível 2" e "40/200 XP") |
| T6 | Dia completo uma vez só | Desfazer uma e concluir de novo: `SELECT COUNT(*) FROM xp_ledger WHERE kind='full_day'` = 1 e o XP volta ao total do T5 |
| T7 | Toque repetido | Dois cliques seguidos em Concluir pelo DOM: 1 conclusão, 35 XP; botões dos outros cards desabilitados durante a gravação |
| T8 | Pular | Pular abre os motivos; escolher "Sem tempo" leva a quest para Puladas com "Motivo: Sem tempo"; `skips.reason = 'no_time'`; "Pular sem motivo" grava `NULL`; "Desfazer pulo" volta para A fazer e apaga a linha; dia com quest pulada não paga dia completo |
| T9 | Check-in e dia difícil | Hoje sem check-in mostra a pergunta; "Baixa" grava em `checkins`, mostra o aviso de dia difícil e troca a meta pelas versões mínimas; no Dia 22 (programa recuado 21 dias), concluir uma quest com versão mínima dá 17 XP (12 + 5) e grava `minimal = 1`; a quest de sono pede o horário e dá 35; trocar para "Normal" volta as metas e não muda o XP já ganho |
| T10 | Versão mínima nas semanas 1 a 3 | No Dia 1 a meta é a versão mínima sem energia baixa e vale 35; no Dia 22, a meta da semana |
| T11 | Navegar para ontem | Com o programa recuado, "‹" mostra Ontem com as ações; concluir lá grava `completions.date` = ontem e o bônus de ontem; o XP e o streak do cabeçalho mudam |
| T12 | Dias antigos e futuros | Anteontem: sem botões e o aviso "Só dá para mudar hoje e ontem."; amanhã: plano previsto, sem botões, sem check-in; "‹" desabilitado no Dia 1 e "›" no Dia 66; "Voltar para hoje" volta |
| T13 | Streak da quest (KB-6) | Com conclusões semeadas em 3 dias seguidos de uma quest diária, falta no dia seguinte e conclusão hoje: o card mostra 4 seguidas, não 1 |
| T14 | Virada de dia | Relógio deslocado para 23:59:40 com a Hoje aberta: em até 30 s depois da meia-noite, o navegador mostra o dia novo como Hoje, o Dia N sobe 1, o check-in volta a perguntar e o dia anterior aparece como Ontem, ainda editável |
| T15 | Depois do Dia 66 | Programa recuado 66 dias: cabeçalho "Programa concluído", dia sem quests com o texto de fim; "‹" leva ao Dia 66 como Ontem |
| T16 | Erro de gravação | Com o trigger, Concluir mostra "Não foi possível salvar. Tente de novo." e nada muda no banco nem na tela; sem o trigger, o toque seguinte grava |
| T17 | Erro de leitura | Tela de erro com "Tentar de novo"; depois de restaurar a tabela, o toque mostra o dia |
| T18 | Sem programa | Sessão nova abrindo `/today` pela URL vai para `/questions` |
| T19 | Telas pequenas | No 375 × 667: cabeçalho de 3 blocos sem corte de texto, navegador numa linha, botões do card com 44 pt ou mais, sem rolagem horizontal (`scrollWidth` 375), aba Puladas com os motivos visíveis |
| T20 | Idiomas | Tudo em en sem chave crua nem texto em português: datas no formato do idioma, plurais ("1 day"/"2 days", "1 dia"/"2 dias"), números com o separador do idioma (0,25 L e 0.25 L) |
| T21 | Volta para a aba | Abrir Perfil → Ajustes, voltar para Hoje: a tela recarrega sem erro |

Só no iPhone (🔒, roteiro manual P6): a `0006` no SQLite nativo; a virada de dia com o app em segundo plano a
noite toda e voltando pelo `AppState`; plural e datas no Hermes (`Intl.PluralRules` e `Intl.DateTimeFormat`);
safe area com notch e Dynamic Island; toque com o dedo nos botões do card; fontes próprias nos `StatTile`.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts                     # + SKIP_REASONS, SkipReason, SkipRecord, DAY_ACCESSES, DayAccess, QuestDayStatus,
                               #   GoalDisplay, BoardQuest, AnchorGroup, DayBoard, DayXp; DayQuest.difficultMinimal
  constants.ts                 # + EDITABLE_PAST_DAYS
  planner/goals.ts             # isUsageLimit passa a ser exportada
  planner/index.ts             # exporta isUsageLimit
  progression/day.ts           # questsForDay preenche difficultMinimal
  progression/access.ts        # novo: dayAccess, isEditableDay, canCheckIn
  progression/board.ts         # novo: goalDisplay, groupByAnchor, buildDayBoard
  progression/index.ts         # exporta os novos
  xp/edit.ts                   # novo: rebuildDayBonuses, planCompletion, planUndo
  xp/summary.ts                # novo: programSummary, ProgramSummary
  xp/index.ts                  # exporta os novos
  __tests__/dayBoard.test.ts   # novo
  __tests__/dayEdit.test.ts    # novo
```

#### 10.1.2 Constantes

| Constante | Valor | Origem | Provisória? |
|-----------|-------|--------|-------------|
| `EDITABLE_PAST_DAYS` | `1` | spec `today-screen` (corte e recomendação da pergunta em aberto) | não |
| `SKIP_REASONS` (em `types.ts`, como `ENERGY_LEVELS`) | `["no_time", "unwell", "away", "other"]` | sem origem | sim (Q59) |

`TODAY_CHECK_INTERVAL_MS = 30_000` não é regra do motor: fica em `src/features/app/useCurrentDate.ts`.

#### 10.1.3 Assinaturas e pseudocódigo

```ts
// progression/access.ts
export function dayAccess(program: ProgramInfo, today: LocalDate, date: LocalDate): DayAccess {
  validateProgram(program); validateLocalDate(today); validateLocalDate(date);
  if (!isInProgram(program, date)) return "outside";
  const diff = daysBetween(date, today);          // positivo = date no passado
  if (diff === 0) return "today";
  if (diff < 0) return "future";
  return diff <= EDITABLE_PAST_DAYS ? "yesterday" : "past";
}
export function isEditableDay(access: DayAccess): boolean { return access === "today" || access === "yesterday"; }
export function canCheckIn(access: DayAccess): boolean { return access === "today"; }
```

```ts
// progression/day.ts (questsForDay, dentro do map)
const asksMinimal = (minimalPhase || difficult) && minimalVersion !== null;
return { ...campos atuais, difficultMinimal: difficult && minimalVersion !== null && !minimalPhase };
```

```ts
// progression/board.ts
export function goalDisplay(goal: PlanGoal): GoalDisplay {
  switch (goal.kind) {
    case "yes_no": return { kind: "check" };
    case "wake_time": case "bedtime": return { kind: "clock" };
    case "steps": return { kind: "steps" };
    case "amount": return { kind: "amount", unit: goal.unit, limit: isUsageLimit(goal) };
  }
}

export function groupByAnchor<T extends { anchor: Anchor }>(quests: readonly T[]): { anchor: Anchor; quests: T[] }[] {
  return ANCHORS.map((anchor) => ({ anchor, quests: quests.filter((quest) => quest.anchor === anchor) }))
    .filter((group) => group.quests.length > 0);
}

export interface DayBoardInput extends ProgramState {
  date: LocalDate;
  today: LocalDate;
  energy: Energy | null;            // energia do `date`
  completions: readonly CompletionRecord[];   // do programa, até hoje
  skips: readonly SkipRecord[];               // do `date`
}

export function buildDayBoard(input: DayBoardInput): DayBoard {
  const access = dayAccess(input.program, input.today, input.date);
  const dayQuests = questsForDay({ ...input, date: input.date, energy: input.energy });
  const quests: BoardQuest[] = dayQuests.map((dayQuest) => {
    const completion = input.completions.find((c) => c.questId === dayQuest.questId && c.date === input.date);
    const skip = input.skips.find((s) => s.questId === dayQuest.questId && s.date === input.date);
    const status = completion ? "done" : skip ? "skipped" : "todo";         // R155
    const programQuest = programQuestOf(input.quests, dayQuest.questId);
    return {
      ...dayQuest,
      status,
      doneMinimal: completion?.minimal ?? false,
      skipReason: status === "skipped" ? (skip?.reason ?? null) : null,
      attributes: catalogQuest(dayQuest.questId).attributes,
      goalDisplay: goalDisplay(programQuest.goal),
      streak: questStreak({ program: input.program, weeks: input.weeks, questId: dayQuest.questId,
                            completions: input.completions, today: input.today }),
    };
  });
  const byStatus = (status: QuestDayStatus) => groupByAnchor(quests.filter((q) => q.status === status));
  return {
    date: input.date,
    dayNumber: access === "outside" ? null : programDayNumber(input.program.startDate, input.date),
    access,
    difficult: isDifficultDay(input.energy),
    fullDay: quests.length > 0 && quests.every((q) => q.status === "done"),
    todo: byStatus("todo"), done: byStatus("done"), skipped: byStatus("skipped"),
  };
}
```

`progression/board.ts` importa `questStreak` de `xp/streaks.ts`. Não forma ciclo: `xp/streaks.ts` importa
`progression/day.ts` e `progression/rescue.ts`, que não importam `board.ts` (o mesmo arranjo de
`progression/review.ts` → `xp/xp.ts`).

```ts
// xp/edit.ts
export interface DayBonusRebuildInput extends ProgramState {
  completions: readonly CompletionRecord[];   // já com a mudança aplicada
  from: LocalDate;
  today: LocalDate;
  /** Streak days of milestones paid on days before `from`. */
  paidMilestones: readonly number[];
}

export function rebuildDayBonuses(input: DayBonusRebuildInput): DayXp[] {
  const last = input.today < input.program.endDate ? input.today : input.program.endDate;
  const paid = [...input.paidMilestones];
  const days: DayXp[] = [];
  for (let date = input.from; date <= last; date = addDays(date, 1)) {
    const entries = dayBonusXp({ ...input, date, paidMilestones: paid });
    for (const entry of entries) if (entry.kind === "streak_milestone" && entry.streakDays !== null) paid.push(entry.streakDays);
    days.push({ date, entries });
  }
  return days;
}

export interface CompletionPlanInput extends ProgramState {
  questId: QuestId;
  date: LocalDate;
  today: LocalDate;
  energy: Energy | null;                      // energia do `date`
  completions: readonly CompletionRecord[];   // do programa, sem a nova
  priorCompletions: number;                   // CompletionRepository.countBefore(questId, date)
  paidMilestones: readonly number[];          // XpRepository.paidMilestonesBefore(programId, date)
}

export interface CompletionPlan {
  minimal: boolean;
  questXp: readonly XpEntry[];
  /** The edited day first, then each later day up to today (capped at Day 66). */
  days: readonly DayXp[];
}

export function planCompletion(input: CompletionPlanInput): CompletionPlan {
  if (!isEditableDay(dayAccess(input.program, input.today, input.date))) throw invalidProgress("date");
  const dayQuest = questsForDay({ ...input }).find((quest) => quest.questId === input.questId);
  if (!dayQuest) throw invalidProgress("quest");
  const minimal = dayQuest.difficultMinimal;                                   // R154
  const questXp = completionXp({ questId: input.questId, date: input.date, minimal,
                                 minimalPhase: dayQuest.minimalPhase, priorCompletions: input.priorCompletions });
  const completions = isDoneOn(input.completions, input.questId, input.date)
    ? input.completions
    : [...input.completions, { questId: input.questId, date: input.date, minimal }];
  return { minimal, questXp, days: rebuildDayBonuses({ ...input, completions, from: input.date }) };
}

export type UndoPlanInput = Omit<CompletionPlanInput, "energy" | "priorCompletions">;

export function planUndo(input: UndoPlanInput): { days: readonly DayXp[] } {
  if (!isEditableDay(dayAccess(input.program, input.today, input.date))) throw invalidProgress("date");
  const completions = input.completions.filter((c) => !(c.questId === input.questId && c.date === input.date));
  return { days: rebuildDayBonuses({ ...input, completions, from: input.date }) };
}
```

```ts
// xp/summary.ts
export interface ProgramSummary {
  dayNumber: number;
  totalDays: number;          // PROGRAM_DAYS
  phase: ProgramPhase;
  level: LevelProgress;
  overallStreak: number;
}

export interface ProgramSummaryInput extends ProgramState {
  completions: readonly CompletionRecord[];
  today: LocalDate;
  totalXp: number;
}

export function programSummary(input: ProgramSummaryInput): ProgramSummary {
  const dayNumber = programDayNumber(input.program.startDate, input.today);
  return {
    dayNumber, totalDays: PROGRAM_DAYS, phase: programPhase(dayNumber),
    level: levelProgress(input.totalXp),
    overallStreak: overallStreak({ ...input, today: input.today }),
  };
}
```

Pular não tem função de motor (R161): o hook confere `isEditableDay` com `dayAccess` e chama o repositório.

### 10.2 Data

#### 10.2.1 Migration `0006`

```ts
// src/data/migrations/0006_skips.ts
export const migration0006: Migration = {
  version: 6,
  name: "skips",
  up: (db) =>
    db.exec(`
      CREATE TABLE skips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        reason TEXT,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date)
      );
      CREATE INDEX skips_program_date ON skips (program_id, date);
    `),
};
```

Registrar em `src/data/migrations/index.ts` depois de `migration0005`.

#### 10.2.2 Mapper

Em `src/data/mappers/progressMapper.ts` (arquivo do épico): `SkipRow { id; program_id; quest_id; date; reason:
string | null; created_at }`, `StoredSkip extends SkipRecord { id; programId; createdAt }` e
`rowToStoredSkip` (`reason` vira `SkipReason | null`). Alternativa com menor conflito de commit:
`src/data/mappers/skipMapper.ts` novo. Fico com o arquivo novo, porque `progressMapper.ts` é do épico e ainda
não foi commitado.

#### 10.2.3 `SkipRepository` (novo)

```ts
export interface SkipQuestInput { programId: number; questId: QuestId; date: LocalDate; reason: SkipReason | null }

export class SkipRepository {
  /** Skips a quest on a day; skipping again replaces the reason. False when the quest is already done that day. */
  async skip(input: SkipQuestInput, now: Date): Promise<boolean>;
  /** False when there was no skip. */
  async unskip(programId: number, questId: QuestId, date: LocalDate): Promise<boolean>;
  async listOn(programId: number, date: LocalDate): Promise<StoredSkip[]>;
}
```

SQL do `skip` (uma instrução, sem transação):

```sql
INSERT INTO skips (program_id, quest_id, date, reason, created_at)
SELECT ?, ?, ?, ?, ?
WHERE NOT EXISTS (SELECT 1 FROM completions WHERE program_id = ? AND quest_id = ? AND date = ?)
ON CONFLICT (program_id, quest_id, date) DO UPDATE SET reason = excluded.reason
```

`changes === 0` → `false`. Escritas embrulham o erro em `DataError("DB_WRITE_FAILED")`, como os outros.

#### 10.2.4 `CompletionRepository` (épico, alterado)

Pseudo-diff:

```diff
 export interface CompleteQuestInput {
   ...
   dayXp: readonly XpEntry[];
+  /** Bonuses of each later day up to today, recomputed because this day changed. */
+  laterDays?: readonly DayXp[];
 }
 export interface UndoCompletionInput {
   ...
   dayXp: readonly XpEntry[];
+  laterDays?: readonly DayXp[];
 }

-async function replaceDayXp(tx, programId, date, dayXp, createdAt) {
-  await tx.run(DELETE_DAY_XP, [programId, date]);
-  for (const entry of dayXp) await tx.run(INSERT_XP_ENTRY, ...);
-}
+// Every day is cleared before any is written: a milestone may move from today to yesterday, and the
+// once-per-milestone index would reject it while today's row still exists.
+async function replaceDaysXp(tx, programId, days: readonly DayXp[], createdAt) {
+  for (const day of days) await tx.run(DELETE_DAY_XP, [programId, day.date]);
+  for (const day of days) for (const entry of day.entries) await tx.run(INSERT_XP_ENTRY, ...);
+}

   // complete(), depois de inserir a conclusão e o XP dela:
+  await tx.run("DELETE FROM skips WHERE program_id = ? AND quest_id = ? AND date = ?", [programId, questId, date]);
-  await replaceDayXp(tx, input.programId, input.date, input.dayXp, createdAt);
+  await replaceDaysXp(tx, input.programId, [{ date: input.date, entries: input.dayXp }, ...(input.laterDays ?? [])], createdAt);

   // undo(): mesma troca
```

Sem `laterDays`, o comportamento é o de hoje: os 11 testes atuais continuam valendo sem mudança.

#### 10.2.5 `XpRepository` (épico, alterado)

```ts
/** Streak milestones paid on days before `date`; every day from `date` on is about to be recomputed. */
async paidMilestonesBefore(programId: number, date: LocalDate): Promise<number[]>
// SELECT streak_days FROM xp_ledger WHERE program_id = ? AND kind = 'streak_milestone' AND date < ? ORDER BY streak_days
```

`paidMilestones(programId, excludingDate)` continua igual e sem leitor novo.

### 10.3 Health

N/A.

### 10.4 UI

```ts
// src/ui/components/StatTile.tsx
export interface StatTileProps { label: string; value: string; accessibilityLabel?: string; children?: ReactNode }

// src/ui/components/SegmentBar.tsx
export interface SegmentBarOption<T extends string> { value: T; label: string; accessibilityLabel?: string }
export interface SegmentBarProps<T extends string> {
  options: readonly SegmentBarOption<T>[]; value: T; onChange(value: T): void;
}

// src/ui/components/QuestCard.tsx
export interface QuestCardProps {
  name: string;
  sentence: string;
  goal?: string;           // "Meta: 2 L" ou "Versão mínima: Um copo de água"
  caption?: string;        // "Semana 2 de 3 com a versão mínima"
  attributes: string;      // "Foco +1 · Disciplina +1"
  streak?: string;         // "3 seguidas"
  status?: { label: string; tone: "success" | "muted" };
  children?: ReactNode;    // ações
}
```

`src/ui/index.ts` reexporta os três. `AGENTS.md` § Design system já lista `QuestCard`, `StatTile` e
`SegmentBar`; não muda. Tokens novos só se o componente pedir medida (ex.: `STAT_TILE_MIN_HEIGHT`), sem hex.

### 10.5 App

```
app/(tabs)/today.tsx                         # reescrita: composição e estados (§6.3)
src/features/app/useCurrentDate.ts           # novo (D95)
src/features/today/
  loadProgramState.ts                        # novo
  useTodayQuests.ts                          # novo
  useQuestActions.ts                         # novo
  useCheckin.ts                              # novo
  useSelectedDate.ts                         # novo
  useGoalText.ts                             # novo
  TodayHeader.tsx                            # novo
  DayNavigator.tsx                           # novo
  EnergyCheckin.tsx                          # novo
  SkipReasonPicker.tsx                       # novo
src/features/onboarding/usePlanText.ts       # F2, + anchorSentence
```

```ts
// src/features/app/useCurrentDate.ts
export const TODAY_CHECK_INTERVAL_MS = 30_000;
export function useCurrentDate(): LocalDate {
  const [today, setToday] = useState(() => toLocalDate(new Date()));
  useEffect(() => {
    const check = () => setToday((current) => { const next = toLocalDate(new Date()); return next === current ? current : next; });
    const timer = setInterval(check, TODAY_CHECK_INTERVAL_MS);
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") check(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  return today;
}

// src/features/today/loadProgramState.ts
export interface LoadedProgram { program: StoredProgram; quests: StoredQuestState[]; weeks: StoredPlanWeek[]; completions: StoredCompletion[] }
export async function loadProgramState(db: DbAdapter): Promise<LoadedProgram | null>;   // completions de start a end

// src/features/today/useTodayQuests.ts
export type TodayQuests =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | { status: "no_program" }
  | { status: "ready"; programId: number; board: DayBoard; summary: ProgramSummary; energy: Energy | null; reload(): void };
export function useTodayQuests(date: LocalDate, today: LocalDate): TodayQuests;
// lê loadProgramState, SkipRepository.listOn(date), CheckinRepository.get(date), XpRepository.total();
// chama buildDayBoard e programSummary; recarrega quando date/today mudam e no useFocusEffect.

// src/features/today/useQuestActions.ts
export interface QuestActions {
  pendingQuestId: QuestId | null;
  isSaving: boolean;
  errorCode: ErrorCode | null;
  complete(questId: QuestId, date: LocalDate): Promise<void>;
  undo(questId: QuestId, date: LocalDate): Promise<void>;
  skip(questId: QuestId, date: LocalDate, reason: SkipReason | null): Promise<void>;
  unskip(questId: QuestId, date: LocalDate): Promise<void>;
}
export function useQuestActions(onSaved: () => void): QuestActions;
// Cada ação: trava (ref); now = new Date(); today = toLocalDate(now); db; loadProgramState (leitura fresca);
// complete: energy = CheckinRepository.get(date); priorCompletions = countBefore(questId, date);
//   paid = XpRepository.paidMilestonesBefore(programId, date); plan = planCompletion(...);
//   CompletionRepository.complete({ ..., minimal: plan.minimal, questXp: plan.questXp,
//     dayXp: plan.days[0].entries, laterDays: plan.days.slice(1) }, now)
// undo: planUndo(...) e CompletionRepository.undo com o mesmo formato
// skip/unskip: isEditableDay(dayAccess(program, today, date)) senão INVALID_PROGRESS_INPUT; SkipRepository
// erro → errorCode = toErrorCode(error); sucesso → onSaved()

// src/features/today/useCheckin.ts
export function useCheckin(onSaved: () => void): { isSaving: boolean; errorCode: ErrorCode | null; save(energy: Energy): Promise<void> };
// grava CheckinRepository.save(toLocalDate(now), energy, now)

// src/features/today/useSelectedDate.ts
export function useSelectedDate(today: LocalDate, bounds: { start: LocalDate; end: LocalDate } | null): {
  date: LocalDate; canGoBack: boolean; canGoForward: boolean; previous(): void; next(): void; backToToday(): void;
};
// guarda o último `today` visto; se `date` era o `today` antigo, passa para o novo (virada de dia)

// src/features/today/useGoalText.ts
export function useGoalText(): {
  goal(quest: BoardQuest): string | null;     // null em sim/não; minimal → "Versão mínima: <quests.<id>.minimal>"
  caption(quest: BoardQuest): string | null;  // fase mínima: "Semana {{week}} de 3 com a versão mínima"
};
```

`app/(tabs)/today.tsx`, em linhas gerais:

```tsx
const today = useCurrentDate();
const [bounds, setBounds] = ...;                       // do programa carregado
const selected = useSelectedDate(today, bounds);
const data = useTodayQuests(selected.date, today);
const actions = useQuestActions(reload);
const checkin = useCheckin(reload);
const [tab, setTab] = useState<QuestDayStatus>("todo");
// loading → <BootLoading/>; error → <BootError/>; no_program → <Redirect href="/questions"/>
// ready → <Screen scroll> TodayHeader, DayNavigator, EnergyCheckin (canCheckIn), aviso de dia difícil,
//   alerta de erro, SegmentBar, grupos (SectionLabel + QuestCard + ações) </Screen>
```

`usePlanText` (F2), pseudo-diff:

```diff
+  function clockAction(questId: QuestId, clock: number): string | null {
+    if (questId === "wake_on_time") return t("quests.wake_on_time.action", { time: formatClock(clock) });
+    if (questId === "in_bed_on_time") return t("quests.in_bed_on_time.action", { time: formatClock(clock) });
+    return null;
+  }
+  anchorSentence: (questId, anchor, clock) => t("ifThen.sentence", {
+    anchor: t(`ifThen.anchors.${anchor}`),
+    action: (clock !== null ? clockAction(questId, clock) : null) ?? t(`quests.${questId}.action`),
+  }),
```

`ifThenSentence(quest)` passa a chamar `anchorSentence(quest.questId, quest.anchor, sleep ? goal.start : null)`;
a saída da F2 não muda.

### 10.6 i18n

`pt-BR.ts` (o `en.ts` tem a mesma árvore; textos en abaixo da tabela):

```ts
today: {
  header: {
    day: "Dia",
    dayValue: "{{day}}/{{total}}",
    dayA11y: "Dia {{day}} de {{total}}",
    finished: "Programa concluído",
    level: "Nível {{level}}",
    xp: "{{current, number}}/{{next, number}} XP",
    xpA11y: "{{current}} de {{next}} XP para o próximo nível",
    streak: "Sequência",
    streakValue_one: "{{count}} dia",
    streakValue_other: "{{count}} dias",
  },
  nav: {
    previous: "Dia anterior",
    next: "Próximo dia",
    backToToday: "Voltar para hoje",
    today: "Hoje",
    yesterday: "Ontem",
    tomorrow: "Amanhã",
    date: "{{date, datetime}}",
    dayNumber: "Dia {{day}}",
    readOnly: "Só dá para mudar hoje e ontem.",
    planned: "Plano previsto. A revisão da semana pode mudar este dia.",
    outside: "Este dia está fora do programa.",
  },
  tabs: { todo: "A fazer", done: "Feitas", skipped: "Puladas", label: "{{tab}} ({{count}})" },
  empty: {
    todo: "Nada pendente neste dia.",
    allDone: "Tudo feito por hoje.",
    done: "Nenhuma quest concluída neste dia.",
    skipped: "Nenhuma quest pulada neste dia.",
    noQuests: "Nenhuma quest neste dia.",
    finished: "Os 66 dias terminaram. O próximo ciclo chega numa versão futura do app.",
  },
  fullDay: "Dia completo: +{{xp}} XP",
  quest: {
    goal: "Meta: {{goal}}",
    minimal: "Versão mínima: {{minimal}}",
    minimalPhase: "Semana {{week}} de 3 com a versão mínima",
    attributes: "{{first}} +1 · {{second}} +1",
    streak_one: "{{count}} seguida",
    streak_other: "{{count}} seguidas",
    doneMinimal: "Feita na versão mínima",
    skipReason: "Motivo: {{reason}}",
    complete: "Concluir",
    completeA11y: "Concluir {{quest}}",
    undo: "Desfazer",
    undoA11y: "Desfazer a conclusão de {{quest}}",
    skip: "Pular",
    skipA11y: "Pular {{quest}}",
    unskip: "Desfazer pulo",
    unskipA11y: "Voltar {{quest}} para A fazer",
  },
  skip: {
    title: "Por que pular? (opcional)",
    withoutReason: "Pular sem motivo",
    reasonA11y: "Pular {{quest}}: {{reason}}",
    cancel: "Cancelar",
  },
  skipReasons: { no_time: "Sem tempo", unwell: "Não estou bem", away: "Fora da rotina", other: "Outro motivo" },
  checkin: {
    title: "Como está sua energia hoje?",
    hint: "Opcional. Com energia baixa, o dia pede só as versões mínimas.",
    levels: { low: "Baixa", normal: "Normal", high: "Alta" },
    levelA11y: "Energia {{level}}",
    current: "Energia de hoje: {{level}}",
  },
  difficult: { title: "Dia difícil", body: "Hoje vale a versão mínima de cada quest, com metade do XP." },
  goal: {
    limit: "até {{value}}",
    clock: "às {{time}}",
    steps: "{{count, number}} passos",
    units: {
      liters_one: "{{count, number}} L", liters_other: "{{count, number}} L",
      minutes_one: "{{count, number}} min", minutes_other: "{{count, number}} min",
      count_one: "{{count}} repetição", count_other: "{{count, number}} repetições",
      km_one: "{{count, number}} km", km_other: "{{count, number}} km",
      meals_one: "{{count}} refeição", meals_other: "{{count}} refeições",
      pages_one: "{{count}} página", pages_other: "{{count}} páginas",
      lines_one: "{{count}} linha", lines_other: "{{count}} linhas",
      focus_blocks_one: "{{count}} bloco de foco", focus_blocks_other: "{{count}} blocos de foco",
      items_one: "{{count}} item", items_other: "{{count}} itens",
      conversations_one: "{{count}} conversa", conversations_other: "{{count}} conversas",
      gestures_one: "{{count}} gesto", gestures_other: "{{count}} gestos",
    },
  },
},
```

en: `header` "Day", "{{day}}/{{total}}", "Day {{day}} of {{total}}", "Program complete", "Level {{level}}",
"{{current, number}}/{{next, number}} XP", "{{current}} of {{next}} XP to the next level", "Streak",
"{{count}} day"/"{{count}} days"; `nav` "Previous day", "Next day", "Back to today", "Today", "Yesterday",
"Tomorrow", "{{date, datetime}}", "Day {{day}}", "You can only change today and yesterday.", "Planned. The
weekly review may change this day.", "This day is outside the program."; `tabs` "To do", "Done", "Skipped",
"{{tab}} ({{count}})"; `empty` "Nothing left for this day.", "All done for today.", "No quests done on this
day.", "No quests skipped on this day.", "No quests on this day.", "The 66 days are over. The next cycle comes
in a future version of the app."; `fullDay` "Full day: +{{xp}} XP"; `quest` "Goal: {{goal}}", "Minimal version:
{{minimal}}", "Week {{week}} of 3 on the minimal version", "{{first}} +1 · {{second}} +1", "{{count}} in a
row" (one e other), "Done as the minimal version", "Reason: {{reason}}", "Complete", "Complete {{quest}}",
"Undo", "Undo completing {{quest}}", "Skip", "Skip {{quest}}", "Undo skip", "Move {{quest}} back to To do";
`skip` "Why skip? (optional)", "Skip without a reason", "Skip {{quest}}: {{reason}}", "Cancel"; `skipReasons`
"No time", "Not feeling well", "Out of routine", "Other reason"; `checkin` "How is your energy today?",
"Optional. With low energy, the day asks only for the minimal versions.", "Low"/"Normal"/"High", "{{level}}
energy", "Today's energy: {{level}}"; `difficult` "Difficult day", "Today the minimal version of each quest
counts, for half the XP."; `goal` "up to {{value}}", "at {{time}}", "{{count, number}} steps" e unidades
("L", "min", "rep"/"reps", "km", "meal"/"meals", "page"/"pages", "line"/"lines", "focus block"/"focus
blocks", "item"/"items", "conversation"/"conversations", "gesture"/"gestures").

A data usa `formatParams: { date: { weekday: "short", day: "numeric", month: "short" } }` no hook, com o idioma
atual. Usar a skill `/i18n-sync`.

### 10.7 Docs de convenção (mesma entrega)

- `docs/ARCHITECTURE.md` § Modelo de dados: linha nova `skips` ("Quests puladas por dia, com motivo opcional;
  pulada conta como não feita"). O item 6 do § Fluxo principal ganha "pular" e o check-in.
- `AGENTS.md`: nada (os componentes já estão na lista).

### 10.8 Ordem de implementação e commits

Ordem: engine → data → health (nada) → ui → app → i18n.

1. `feat(engine)`: `EDITABLE_PAST_DAYS`, tipos, `progression/access.ts`, `difficultMinimal`, `isUsageLimit`
   exportada, `progression/board.ts` + `dayBoard.test.ts`.
2. `feat(engine)`: `xp/edit.ts`, `xp/summary.ts` + `dayEdit.test.ts`.
3. `feat(data)`: `0006_skips` + `skipMapper.ts` + `SkipRepository` + testes de migration e do repositório.
4. `feat(data)`: `laterDays` e limpeza do pulo no `CompletionRepository`; `paidMilestonesBefore` + testes.
5. `feat(ui)`: `StatTile`, `SegmentBar`, `QuestCard`, barril, tokens (se houver).
6. `feat(app)`: `useCurrentDate`, `src/features/today/*`, `usePlanText.anchorSentence`, `app/(tabs)/today.tsx`.
7. `feat(i18n)`: árvore `today.*` + checagens do `engineKeys.test.ts`.
8. `docs(docs)`: `ARCHITECTURE.md`, `PENDING.md`.
9. `docs(features)`: `today-screen`.

**Arquivos já alterados sem commit (épico e F2) que esta feature muda.** O `/review` monta os commits do épico
pelos snapshots de `.context/split-rules-engine/` e os da F2 pelo diff do working tree contra eles. A F3 entra
por cima dos dois. Para separar F2 e F3, o `/develop` grava antes da primeira edição uma cópia dos arquivos da
tabela abaixo em `/tmp/f3-baseline/` (com `shasum`), como a F2 fez em `/tmp/f2-baseline/`, e lista os trechos no
handoff. O `/develop` não regrava os snapshots de `.context/` e não mexe nessa pasta.

| Arquivo | Estado hoje | Dono atual | O que a F3 muda |
|---------|-------------|------------|-----------------|
| `src/engine/types.ts` | `M` | épico + F2 | + tipos da §4; `DayQuest.difficultMinimal` |
| `src/engine/constants.ts` | `M` | épico + F2 | + `EDITABLE_PAST_DAYS` |
| `src/engine/progression/day.ts` | `??` | épico | `difficultMinimal` |
| `src/engine/progression/index.ts` | `??` | épico | exports novos |
| `src/engine/xp/index.ts` | `??` | épico | exports novos |
| `src/engine/planner/goals.ts` | `??` | épico (planner) | `export` em `isUsageLimit` |
| `src/engine/planner/index.ts` | `??` | épico + F2 | exporta `isUsageLimit` |
| `src/data/repositories/CompletionRepository.ts` | `??` | épico | `laterDays`, `replaceDaysXp`, apaga o pulo |
| `src/data/repositories/XpRepository.ts` | `??` | épico | `paidMilestonesBefore` |
| `src/data/__tests__/CompletionRepository.test.ts` | `??` | épico | testes novos |
| `src/data/__tests__/XpRepository.test.ts` | `??` | épico | teste novo |
| `src/data/migrations/index.ts` | `M` | épico + F2 | + `migration0006` |
| `src/data/__tests__/migrations.test.ts` | `M` | épico + F2 | testes da `0006`; os testes que verificam uma migration específica rodam só até ela (`slice`), como a F2 fez |
| `src/ui/index.ts` | `M` | F2 | 3 exports |
| `src/ui/tokens.ts` | `M` | F2 | tokens de medida, se precisar |
| `src/features/onboarding/usePlanText.ts` | `??` | F2 | `anchorSentence` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` | épico + F2 | árvore `today.*`; saem `today.title` e a string `today.empty` |
| `src/i18n/__tests__/engineKeys.test.ts` | `M` | épico + F2 | 3 checagens |
| `docs/ARCHITECTURE.md` | `M` | épico + F2 | linha `skips`, item 6 do fluxo |
| `docs/PENDING.md` | `M` | épico + F2 | P6; "quando" das skills de design |

Arquivos já commitados que a F3 altera: `app/(tabs)/today.tsx`.

Arquivos novos da F3: `src/engine/progression/{access,board}.ts`, `src/engine/xp/{edit,summary}.ts`,
`src/engine/__tests__/{dayBoard,dayEdit}.test.ts`, `src/data/migrations/0006_skips.ts`,
`src/data/mappers/skipMapper.ts`, `src/data/repositories/SkipRepository.ts`,
`src/data/__tests__/SkipRepository.test.ts`, `src/ui/components/{StatTile,SegmentBar,QuestCard}.tsx`,
`src/features/app/useCurrentDate.ts`, `src/features/today/*`.

### 10.9 Pontos de extensão para as features seguintes

- F4: a revisão lê `skips` se quiser mostrar os motivos; a semana com pulos conta os pulos como faltas (R161).
  A observação do mapper sem `rampSteps` (D107) é dela. O lembrete de revisão na Hoje entra entre o navegador
  e as abas.
- F5: `programSummary` já devolve nível e fase; `currentAttributes` continua com ela.
- F6: card ou aviso de resgate com `rescueQuests` (D96), escondendo a quest já concluída hoje; lembretes pelo
  `questWeek` do `DayQuest`.
- F7: o export leva `skips` e `checkins`; o lembrete de backup entra na Hoje; ciclo seguinte depois do Dia 66.
- F9: conclusão automática chama o mesmo `planCompletion` + `CompletionRepository.complete`.

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para
`docs/PENDING.md`.

- **P6 (nova). Usar a Hoje no Expo Go por dois dias seguidos.** Quando: depois do merge da F3 (depois da P5).
  Por quê: a `0006` roda pela primeira vez no SQLite nativo; a virada de dia com o app em segundo plano, o
  plural e as datas no Hermes, a safe area e o toque com o dedo só existem no aparelho. Como: `pnpm start`, ler o
  QR; concluir, desfazer e pular uma quest; marcar energia baixa e conferir as versões mínimas; deixar o app
  aberto em segundo plano até o dia seguinte, voltar a ele e conferir que mostra o dia novo como Hoje e o
  anterior como Ontem, ainda editável. Não precisa de backup: a `0006` só cria uma tabela.
- **Skills de design (continua).** O item de copiar `brainstorming`, `frontend-design` e `ui-ux-pro-max` tinha
  "quando: antes da próxima tela nova (F3)". A F3 seguiu sem elas; o `/review` muda o "quando" para "antes da
  F4".
- **P1 (continua).** Transcrição das gravações do Life Reset.

Nada a reinstalar, nenhuma permissão nova do iOS, nenhum backup. Rollback: reverter os commits; a tabela
`skips` e as linhas de `completions`, `checkins` e `xp_ledger` gravadas pela Hoje ficam sem leitor e não
quebram a F2.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q58 | Uma quest pulada conta como falta? | (a) sim, no streak geral, no streak da quest, na taxa da semana e no dia completo; (b) sai do denominador (pular protege o streak); (c) protege só o streak da quest | (a). Regra sem origem; não muda nenhuma regra testada do épico e não dá XP nem streak a mais. Efeito: pular é só um registro com motivo, e o dia com uma pulada não é dia completo. | "Pular registra o motivo, mas a quest pulada conta como não feita." |
| Q59 | Quais motivos o pulo oferece? | (a) Sem tempo, Não estou bem, Fora da rotina, Outro; (b) os obstáculos de B3; (c) texto livre | (a). Lista curta, sem teclado no iPhone SE; os obstáculos de B3 ("não sei por onde começar", "desisto rápido") não descrevem um dia. | "Motivos do pulo: sem tempo, não estou bem, fora da rotina, outro." |
| Q60 | Quest flexível (S5 Caótico ou Turnos) pode ser feita em qualquer dia da semana na Hoje? E como conta no streak da quest? | (a) só nos dias sugeridos, streak pelos dias sugeridos (como o motor faz hoje); (b) aparece em todo dia até cumprir N, e o streak conta por semana (decisão em aberto 2 do épico) | (a). (b) muda o dia completo, o streak geral e o streak por quest, que são regras testadas do épico, e só afeta quem respondeu Caótico ou Turnos. Efeito: o "vale qualquer dia da semana" do § Montagem não vale na Hoje por enquanto. | Se (b): "Quest flexível aparece todo dia até cumprir N na semana; o streak dela conta semanas cumpridas." |
| Q61 | Trocar a energia no meio do dia muda o XP das quests já concluídas? E no dia difícil dá para marcar a meta cheia? | (a) não muda o que já foi gravado; no dia difícil só existe a mínima; (b) recalcula o XP do dia ao trocar; (c) botão "fiz a meta cheia" no dia difícil | (a). Menor raio: nenhuma escrita além do check-in, e o § Recursos extras diz que o dia difícil "mostra só as versões mínimas". | "A energia vale para as conclusões feitas depois dela." |
| Q62 | O encadeamento precisa do passo-gatilho ("café → abrir o app → meditar")? | (a) só agrupar por âncora, na ordem do plano dentro do grupo; (b) acrescentar um passo-gatilho por quest ao catálogo | (a). O catálogo não tem passo-gatilho, e a spec pede "agrupadas por âncora". (b) é tarefa de catálogo (`/new-quest`) e de i18n para as 32 quests. | Se (a): "Quests com a mesma âncora aparecem juntas, na ordem do plano." |

Continuam abertas, sem mudança pela F3: Q38 e Q56 (contrato de streak; sem ele, nenhum marco paga), Q44 (depois
do Dia 66), a decisão em aberto 1 da revisão da F2 (R76) e as decisões em aberto 1 e 3 da revisão do épico.

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| pulo no motor (sem constante) | conta como não feita | Q58 |
| `SKIP_REASONS` | `["no_time", "unwell", "away", "other"]` | Q59 |
| quest flexível na Hoje (sem constante) | só nos dias sugeridos | Q60 |
| troca de energia no meio do dia (sem constante) | não recalcula o XP já gravado | Q61 |
| encadeamento (sem constante) | grupo por âncora, ordem do plano | Q62 |
