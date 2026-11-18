# Plano: quest que saiu na revisão e dia fechado sem "a fazer" (`closed-days`)

Spec de origem: [`specs/closed-days.md`](../../../../specs/closed-days.md) (approved, F4). Base de código: o working
tree da branch `guilhermebittelbrunn/cycle-command-v4`, com a auditoria do backlog e a `wake-anchor` empilhadas antes
desta, sem commit. Depois desta vêm a `findings-sweep` e a `companion`.

Plano escrito numa rodada autônoma do `/cycle`. As decisões tomadas sem perguntar estão na seção 1.4, com a
alternativa descartada; o que depende do usuário está em "Perguntas em aberto".

---

# Etapa 1: Análise

## 1. Contexto

### 1.1 Resumo

Depois que a revisão semanal é salva, a quest removida, trocada ou pausada nela para de aceitar qualquer mudança
(concluir, desfazer, pular, registrar quantidade ou sessão) em todos os dias, inclusive no último dia da semana
revisada, que no dia seguinte ainda aparece como "ontem". O histórico dela fica como estava. À parte disso, o card
"Sessão do dia" da esteira deixa de dizer "a quest está a fazer" num dia que não aceita mais conclusão.

### 1.2 Objetivos

- Motor: uma regra que diz se a quest saiu do plano por escolha na revisão (`status` `paused` ou `removed`), um
  guarda que recusa a mudança nessa quest com `INVALID_PROGRESS_INPUT` (campo `quest`) e um campo `editable` por quest
  no quadro do dia (`BoardQuest`).
- Os quatro planos de mudança do motor (`planCompletion`, `planUndo`, `planAmountChange`, `planSessionLog`) e o pular
  e despular da tela passam pelo guarda novo.
- Hoje (`PastDay`) e tela da quest (`QuestDetail`): a quest fechada aparece no dia, sem check, sem pular por toque
  longo, sem os botões de quantidade e sem o rodapé de ações.
- Card da sessão: com o registro na meta, a quest não feita e o dia (ou a quest) sem edição, mostra a chave nova
  `quest.session.metClosed` no lugar de `quest.session.metTodo`.
- O que já foi feito na quest antes da revisão continua contando: nenhuma data gravada muda.

### 1.3 Fora de escopo

Copiado da spec, sem mudança:

- fechar o último dia da semana revisada para todas as quests;
- mudar quando a revisão abre;
- outros textos de dia fechado além do card da sessão.

Também fora desta fatia:

- a quest graduada ou encerrada (`first_week_only`) na revisão: continua editável no último dia da semana, como hoje
  (CD-D3, pergunta CD-Q1);
- o texto `quest.session.empty` ("Nada registrado. Concluir vale como a meta do dia.") num dia fechado (pergunta
  CD-Q3);
- uma frase na tela da quest explicando que ela saiu na revisão (CD-D5, pergunta CD-Q2);
- o tile de XP da tela da quest, que continua mostrando quanto uma conclusão valeria;
- migration, coluna nova ou mudança no export.

### 1.4 Decisões adotadas sem perguntar

| ID | Decisão | Alternativa descartada | Por quê |
|----|---------|------------------------|---------|
| CD-D1 | A pausa segue a mesma regra da remoção e da troca | Fechar só a removida e a trocada | Recomendação da spec, adotada por padrão. A pausa sai pelo mesmo caminho (`review.ts:345`) e grava `statusSince` = último dia da semana, como a remoção |
| CD-D2 | Regra derivada do `status`, sem migration: a quest com `status` `paused` ou `removed` não aceita mudança em nenhum dia | Gravar a data de fechamento numa coluna nova ou antecipar o `statusSince` em um dia | O `status` só sai de `active` quando a revisão é salva (`ReviewRepository.ts:24`, único `UPDATE` de status fora dos testes), e a revisão só abre depois do último dia da semana (`pending.ts:14`). Então "status pausado ou removido" já quer dizer "a revisão que tirou a quest foi salva". Mudar o `statusSince` mexeria no streak, na sombra, nos hábitos formados e no mapa da jornada, que a spec manda preservar |
| CD-D3 | Graduada e encerrada ficam de fora | Fechar toda quest que saiu de `active` na revisão | A spec e a decisão de 2026-11-17 falam da quest removida ou trocada (mais a pausada, CD-D1). Graduar não é uma escolha da pessoa na revisão, e o "fechar tudo" do último dia está fora do corte. Menor raio. As duas listas ficam numa constante só (`REVIEW_CLOSED_STATUSES`), então incluir a graduada depois é uma linha |
| CD-D4 | Fecham todas as mudanças na quest, não só concluir e pular: desfazer, despular, quantidade e sessão também | Fechar só "Concluir" e "Pular" | O corte manda que o XP, a taxa e o histórico da quest não mudem depois da revisão. Desfazer uma conclusão do Dia 35 depois da revisão mudaria os três |
| CD-D5 | Na tela da quest fechada num dia ainda editável (ontem), a linha `quest.detail.readOnly` não aparece; a tela fica sem ações e sem frase | Mostrar `readOnly` ("Só dá para mudar hoje e ontem."), ou criar uma frase nova | `readOnly` estaria errado, porque o dia é ontem. Frase nova sai do corte ("uma chave nova em `quest.session`"). Pergunta CD-Q2 |
| CD-D6 | O texto `metClosed` também vale para a quest fechada num dia editável, não só para o dia anterior a ontem | Dois textos, um por motivo | O card recebe um `editable` só (`SessionLogCard.tsx:18`), e "o dia fechou sem conclusão" vale para a quest também: aquele dia não aceita mais conclusão dela |
| CD-D7 | O erro da quest fechada reaproveita `INVALID_PROGRESS_INPUT` com `details.field = "quest"`; o dia fechado continua com `field = "date"` e é checado antes | Código novo, como `QUEST_CLOSED` | A tela não oferece a ação, então o erro só chega em corrida (revisão salva em outra tela com a Hoje aberta). O código existente já tem texto nos dois idiomas (`pt-BR.ts:1596`, `en.ts:1591`). Sem chave nova em `errors` |
| CD-D8 | Testes novos num arquivo próprio, `src/engine/__tests__/closedDays.test.ts`, e não em `weeklyReview.test.ts` e `progression.test.ts` como a spec sugere | Seguir a sugestão da spec | A `wake-anchor`, implementada antes no mesmo working tree, mexe nos testes da revisão. Arquivo próprio evita conflito e deixa a regra num lugar só. Os testes não usam `wake_on_time` nem conferem âncora |
| CD-D9 | `BoardQuest.editable` é a soma das duas condições (dia editável e quest não fechada); as listas e a tela da quest combinam com o `editable` do dia que já recebem | Trocar o `editable` do dia pelo da quest em tudo | O `editable` do dia continua decidindo a linha `readOnly` e o check-in. Mexe em menos linhas |

### 1.5 Corte mínimo

No Dia 36, você salva a revisão da semana 5 removendo "Sem cigarro". Na Hoje, ao voltar para ontem (Dia 35), a quest
aparece sem "Concluir" e sem pular, e a tela dela não tem rodapé de ações. O histórico mostra a semana 5 como antes.
Numa esteira de anteontem com registro na meta e sem conclusão, o card diz "Atingiu a meta do dia, mas o dia fechou
sem conclusão". Tudo da seção 1.2 cabe nessa fatia.

### 1.6 Camadas impactadas

| Camada | Impacto |
|--------|---------|
| `engine` | `constants.ts` (`REVIEW_CLOSED_STATUSES`), `progression/access.ts` (`isClosedByReview`, `requireEditableQuest`), `progression/board.ts` e `types.ts` (`BoardQuest.editable`), guardas em `xp/edit.ts`, `progression/amount.ts`, `progression/session.ts`, export em `progression/index.ts`; teste novo `closedDays.test.ts` |
| `data` | Nenhum. Sem migration |
| `health` | N/A |
| `ui` | Nenhum |
| `app`/`features` | `TodayQuestList.tsx`, `app/(tabs)/today.tsx` (folha de pular), `app/quest/[questId]/index.tsx`, `SessionLogCard.tsx`, `useQuestActions.ts` (pular e despular); builders de `BoardQuest` em três testes de feature |
| `i18n` | `quest.session.metClosed` em pt-BR e en |
| `docs` | `docs/SCREENS.md`: linhas `QuestDetail` e `PastDay` |

### 1.7 Expo Go

Roda no Expo Go. Nenhuma dependência nova.

### 1.8 Dependências entre features

- `weekly-review`, `review-polish`, `rules-engine-progression-xp`, `today-screen`, `quest-detail` e
  `treadmill-session-log`: `STATE.md` em `done`. Deixaram `applyReviewChoices`, `isQuestLiveOn`, `dayAccess`,
  `buildDayBoard`, os planos de mudança e o `SessionLogCard`.
- `wake-anchor` (antes, mesmo working tree): mexe em `src/engine/planner/anchors.ts` e nos testes do planner e da
  revisão. Este plano não toca `anchors.ts`, `planner.test.ts` nem `weeklyReview.test.ts` (CD-D8).
- `findings-sweep` e `companion` (depois): não se cruzam com estes arquivos pelo que o brief descreve
  (`journey-summary.tsx`, texto da sombra, nome do companheiro, cena de resgate). `pt-BR.ts`, `en.ts`, `types.ts` e
  `constants.ts` são compartilhados; as adições daqui são linhas novas, sem editar as delas.

### 1.9 Fontes

- `specs/closed-days.md`, com as três recomendações adotadas por padrão.
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação › Revisão no fim de cada semana do programa (tabela:
  pausar, trocar ou remover).
- `docs/KNOWLEDGE-BASE.md`: nenhuma regra `KB-n` trata de editar dias passados nem da saída de uma quest na revisão.
- Achados de origem: O3 em `docs/features/vice-shadows/test/report.md:92`; observação em
  `docs/features/treadmill-session-log/test/report.md:153`.
- `AGENTS.md`, `docs/SCREENS.md` (linhas `QuestDetail` e `PastDay`), `.context/cycle-run.md` (decisão 3).

Referências não lidas: nenhuma. A spec não cita artboard nem print do app de referência; a mudança tira botões e
troca uma frase, sem layout novo.

---

## 2. Dados (SQLite)

N/A para schema. Nenhuma tabela, coluna ou migration nova (CD-D2).

### 2.3 Dados existentes

| Campo exigido | Origem real |
|---------------|-------------|
| A revisão que tirou a quest foi salva | `quests_state.status` em `paused` ou `removed` (`ReviewRepository.ts:24`, só muda dentro do `save` da revisão) |
| Dia em que a quest saiu | `quests_state.status_since` = último dia da semana revisada (`review.ts:341`, `:350`). Não muda |
| Dia editável | `dayAccess` (`access.ts:8`), hoje e ontem |
| Registro da sessão na meta | `sessions` pelo `SessionRepository.listOn` + `sessionLogView` (`session.ts`) |

Programa em andamento: preservado. Quem já salvou revisões com quests removidas ou pausadas não perde nada: o único
dia afetado é o último da semana revisada, que só fica editável no dia seguinte a ele. Conclusões, XP, `status_since`
e o export ficam como estão; `schemaVersion` não sobe.

---

## 3. Contrato: tipos do motor

```ts
// src/engine/types.ts: BoardQuest ganha um campo
export interface BoardQuest extends DayQuest {
  // ...campos atuais
  /** Completing, undoing, skipping and recording are open for this quest on the day. */
  editable: boolean;
}
```

Funções públicas novas (`src/engine/progression/access.ts`, exportadas por `progression/index.ts`):

```ts
export function isClosedByReview(quest: ProgramQuest): boolean;

export interface QuestEditInput {
  program: ProgramInfo;
  quests: readonly ProgramQuest[];
  today: LocalDate;
  date: LocalDate;
  questId: QuestId;
}
/** Throws INVALID_PROGRESS_INPUT: field "date" when the day is closed, field "quest" when the quest left in a review. */
export function requireEditableQuest(input: QuestEditInput): void;
```

Nenhum código de `EngineError` novo (CD-D7).

Quem quebra com o campo novo em `BoardQuest`: só quem monta `BoardQuest` à mão. São três builders de teste de feature,
que ganham `editable: true` no valor padrão:

- `src/features/today/__tests__/questText.test.ts:28`
- `src/features/quest/__tests__/questDetailText.test.ts:31`
- `src/features/today/__tests__/foundationNotice.test.ts:5`

`questScreens.test.ts:92` compara `detail.day` com a quest do quadro; os dois vêm de `buildDayBoard` e continuam
iguais.

---

## 4. Motor

### 4.1 Regras

| ID | Regra | Origem | Constante | Teste (`src/engine/__tests__/closedDays.test.ts`) |
|----|-------|--------|-----------|------------------------------------------------|
| CD-R1 | Depois que a revisão é salva, a quest removida, trocada ou pausada nela não aceita mudança em nenhum dia, inclusive no último dia da semana revisada visto como ontem | Spec, corte mínimo e "Perguntas em aberto" (pausa, recomendação adotada); decisão do usuário de 2026-11-17 (`.context/cycle-run.md`, decisão 3); `PRODUCT-SPEC.md` § Revisão no fim de cada semana (pausar, trocar ou remover). Texto proposto para o PRODUCT-SPEC na spec, sem editar o arquivo | `REVIEW_CLOSED_STATUSES = ["paused", "removed"]` | "CD-R1: no Dia 36, depois de remover Sem cigarro na revisão da semana 5, o Dia 35 (ontem) mostra a quest sem edição e as outras editáveis" (repro do O3); "CD-R1: quest trocada na revisão fecha no Dia 35"; "CD-R1: quest pausada na revisão fecha no Dia 35"; "CD-R1: com a revisão adiada, a quest ativa continua editável no Dia 35" |
| CD-R2 | Os planos de mudança recusam a quest fechada com `INVALID_PROGRESS_INPUT` e `field: "quest"`; dia fechado continua recusado antes, com `field: "date"` | CD-R1; CD-D4; CD-D7 | - | "CD-R2: concluir a quest removida no Dia 35 lança INVALID_PROGRESS_INPUT (quest)"; "CD-R2: desfazer a conclusão da quest removida no Dia 35 lança"; "CD-R2: tocar a água removida no Dia 35 lança"; "CD-R2: registrar a esteira pausada no Dia 35 lança"; "CD-R2: pular a quest removida no Dia 35 lança (requireEditableQuest)"; "CD-R2: quest removida em anteontem lança com field date" |
| CD-R3 | O que já foi feito na quest antes da revisão continua contando: a conclusão do último dia segue `done` no quadro, a taxa da semana revisada e a semana no histórico da quest não mudam | Spec, corte mínimo ("a taxa da semana revisada, o XP e o histórico da quest não mudam"); `isQuestLiveOn` (`weeks.ts:87`) mantém a quest viva até o `statusSince` | - | "CD-R3: com conclusão no Dia 35, a quest removida aparece feita e sem edição"; "CD-R3: a taxa da semana 5 da quest removida é a mesma antes e depois da revisão"; "CD-R3: a semana 5 no histórico da quest removida é a mesma antes e depois da revisão"; "CD-R3: sem conclusão no Dia 35, a quest removida continua a fazer no quadro" |
| CD-R4 (provisória) | Graduada e encerrada (`first_week_only`) na revisão continuam editáveis no último dia da semana | CD-D3; menor raio. Pergunta CD-Q1 | `REVIEW_CLOSED_STATUSES` (não lista `graduated` nem `finished`) | "CD-R4: quest graduada na revisão continua editável no Dia 35 (provisória)" |
| CD-R5 | O dia editável continua sendo hoje e ontem; o campo novo só restringe | Regra existente (`access.ts:20`, `EDITABLE_PAST_DAYS`) | `EDITABLE_PAST_DAYS` (existe) | "CD-R5: quest ativa em anteontem não é editável no quadro"; os testes atuais de `dayEdit.test.ts:188`, `:194` e `:320` passam sem mudança |

CD-R1 a CD-R3 têm origem na spec aprovada e na decisão do usuário. Falta o texto no PRODUCT-SPEC, proposto na
spec (pergunta CD-Q4). CD-R4 é a única provisória.

### 4.2 Pureza e determinismo

- `isClosedByReview` lê só o `status` da `ProgramQuest`. `requireEditableQuest` recebe `today` e `date` por
  parâmetro e chama `requireEditableDay` primeiro, então a ordem dos erros é fixa: dia, depois quest.
- `buildDayBoard` calcula `editable` com o `access` que já tem e a `ProgramQuest` que já busca para o
  `goalDisplay` (`board.ts:83`).
- Sem `Date.now()`. Relógio voltando para antes do último dia da semana revisada: a quest continua fechada, porque a
  regra não depende de data. É o lado conservador.

### 4.3 Catálogo

N/A.

### 4.4 Erros

N/A. Nenhum código novo (CD-D7).

### 4.5 Casos de referência

Não existem `life-reset-run-1/2` em `src/engine/__tests__/fixtures/` (só `builders.ts`). A regra não muda plano, XP,
atributos nem progressão, então nenhum caso de referência muda. Os testes usam `programInfoBuilder`,
`programQuestBuilder`, `weekItemBuilder`, `weekPlanBuilder` e `reviewInputBuilder` (este com `week` e `quests`
sobrescritos, para não depender das âncoras que a `wake-anchor` muda).

---

## 5. Telas

### 5.1 Rotas

Nenhuma rota nova. Mudam `app/(tabs)/today.tsx` (com o seletor em ontem, que é a `PastDay`) e
`app/quest/[questId]/index.tsx`.

### 5.2 Dados na tela

- Os hooks não mudam. `useTodayQuests` e `useQuestDetail` já entregam o quadro; o `editable` da quest vem dentro de
  cada `BoardQuest`.
- `useQuestActions.skip` e `.unskip` trocam `requireEditableDay(program, today, date)` por
  `requireEditableQuest({ program, quests, today, date, questId })`. O `ActionContext` já tem `quests`
  (`useQuestActions.ts:78`).
- Concluir, desfazer, quantidade e sessão já passam pelo motor (`planCompletion`, `planUndo`, `planAmountChange`,
  `planSessionLog`); o guarda novo fica lá dentro.

### 5.3 Componentes e estados

| Tela | Parte | Hoje | Depois |
|------|-------|------|--------|
| `PastDay` (Hoje em ontem) | Card da quest fechada, aba "A fazer" | check "Concluir", toque longo pula, dica "abre ou pula" | sem check, sem toque longo, dica `today.quest.openHint`; toque abre a quest |
| `PastDay` | Card da quest fechada feita (aba "Feitas") | check "Desfazer" | sem check |
| `PastDay` | Água fechada | botões + e - | só a barra de progresso |
| `PastDay` | Outras quests do dia | inalteradas | inalteradas |
| `QuestDetail` em ontem | Rodapé | Concluir + Pular (ou Desfazer, Despular) | sem rodapé |
| `QuestDetail` em ontem | Linha `readOnly` | não aparece | continua sem aparecer (CD-D5) |
| `QuestDetail` | `SessionLogCard` com registro na meta e quest não feita | `metTodo` sempre | `metTodo` se a quest é editável no dia; `metClosed` se não é |
| `QuestDetail` | Botão "Registrar/Editar sessão" | só com dia editável | só com a quest editável no dia |
| `QuestDetail` | Folhas `SkipSheet` e `SessionLogSheet` | abrem com o dia editável | abrem só com a quest editável |

Estados de carregamento, vazio e erro não mudam. Erro de corrida (revisão salva em outra tela) cai na linha de erro
que já existe (`index.tsx:247`), com `errors.INVALID_PROGRESS_INPUT`. Toque repetido: nada muda, o cadeado do
`useQuestActions` continua valendo.

### 5.4 i18n e acessibilidade

- Chave nova: `quest.session.metClosed`, em pt-BR e en.
- Sem `accessibilityLabel` novo. O card sem check perde o botão e a dica de pular sozinho, porque
  `questLongPress` devolve `undefined` (`TodayQuestList.tsx:144`).

---

## 6. Saúde, notificações e privacidade

N/A. A regra não lê nem grava saúde. Lembretes não mudam: a quest pausada ou removida já não entra nos dias
seguintes (`isQuestLiveOn`).

---

## 7. Testes

| Nível | Arquivo | O quê |
|-------|---------|-------|
| Motor | `src/engine/__tests__/closedDays.test.ts` (novo) | CD-R1 a CD-R5, nomes da tabela 4.1 |
| Motor | `dayEdit.test.ts`, `dayBoard.test.ts`, `questScreens.test.ts`, `sessionLog.test.ts`, `amount.test.ts` | Passam sem mudança (a quest ativa não é afetada) |
| Feature | `questText.test.ts`, `questDetailText.test.ts`, `foundationNotice.test.ts` | Só o builder ganha `editable: true` |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade com a chave nova |
| Telas | - | Sem teste unitário na v1; vão para o `/test` (seção 8) |

Montagem do repro (CD-R1, primeiro teste), com `PROGRAM_START = 2026-11-09`: Dia 35 = `2026-12-13`, Dia 36 =
`2026-12-14`, semana 5 = Dias 29 a 35.

```ts
const week5 = weekPlanBuilder(5, [weekItemBuilder("no_smoking"), weekItemBuilder("water")]);
const quests = [programQuestBuilder("no_smoking"), programQuestBuilder("water")];
const input = reviewInputBuilder({ program: PROGRAM, week: week5, quests, completions: [] });
const applied = applyReviewChoices(input, reviewWeek(input), {
  acceptSuggestion: false, swaps: [], pause: [], remove: ["no_smoking"],
});
// a revisão salva grava o status, como o ReviewRepository faz
const after = withStatusChanges(quests, applied.statusChanges);
const board = buildDayBoard({ program: PROGRAM, weeks: [week5], quests: after,
  date: day(35), today: day(36), energy: null, completions: [], skips: [] });

expect(board.access).toBe("yesterday");
expect(boardQuest(board, "no_smoking")).toMatchObject({ status: "todo", editable: false });
expect(boardQuest(board, "water")).toMatchObject({ editable: true });
```

`withStatusChanges` é um helper local do arquivo de teste: aplica `{ status, statusSince: date }` a cada quest de
`statusChanges`, como o `UPDATE_STATUS` do `ReviewRepository`.

Limites cobertos: com e sem conclusão no Dia 35 (o pedido da spec), revisão adiada (quest ativa), dia anterior a
ontem, troca, pausa, graduação.

---

## 8. O que o `/test` vai percorrer

### Semente

Mesma técnica da `vice-shadows` (`docs/features/vice-shadows/test/report.md`, "Sementes"): um backup montado à mão e
importado pelo caminho do "Substituir tudo" (`parseBackup` → `BackupRepository.replaceAll` → `afterDataReplaced`),
chamado pelo registro de módulos do Metro. Sem relógio simulado: o início é calculado a partir do dia real.

Semente E:

- início = hoje real menos 35 dias, então hoje é o Dia 36 e a revisão da semana 5 está pendente;
- semanas 1 a 4 revisadas, com as linhas de revisão da semana 4 gravadas;
- quests com os 7 dias da semana: `no_smoking`, `treadmill`, `water` e mais uma qualquer;
- `no_smoking` e `treadmill` abaixo de 25% nas semanas 4 e 5 (no máximo 1 de 7), para a revisão perguntar por
  elas (`ASK_MAX_RATE`, `ASK_WEEKS`; `choices.ts:26`);
- `no_smoking` sem conclusão no Dia 35;
- `treadmill` sem conclusão no Dia 34 e no Dia 35, com um registro de sessão que atinge a meta em cada um desses dias
  (gravado direto na tabela `sessions`, como na `treadmill-session-log`);
- `water` concluída no Dia 35.

Semente F: igual à E, mas com `no_smoking` concluída no Dia 35 (o caso "com conclusão").

### Fluxos

| Fluxo | Semente | Passos | Esperado |
|-------|---------|--------|----------|
| F1 (repro O3) | E | Abrir o app (cai na revisão), escolher "Remover" em Sem cigarro e "Pausar" na esteira, salvar. Na Hoje, ir para ontem | Dia 35: Sem cigarro e Esteira em "A fazer" sem check; toque longo não abre a folha de pular; Água em "Feitas" com "Desfazer"; a quarta quest a fazer com "Concluir" |
| F2 | E, depois de F1 | Tocar Sem cigarro no Dia 35 | Tela da quest sem rodapé e sem "Só dá para mudar hoje e ontem."; link de histórico funciona |
| F3 | E, depois de F1 | Tocar Esteira no Dia 35 | Card "Sessão do dia" com o registro e "Atingiu a meta do dia, mas o dia fechou sem conclusão"; sem botão "Editar registro"; sem rodapé |
| F4 | E | Ir para anteontem (Dia 34) e abrir a Esteira | Mesmo texto `metClosed`; linha `readOnly` presente; sem botão de registro |
| F5 | E | Antes de salvar a revisão, adiar ("Depois") e ir para ontem | Comportamento anterior preservado: Sem cigarro com "Concluir" no Dia 35; Esteira em ontem com `metTodo` e botão "Editar registro" |
| F6 | F | Revisão removendo Sem cigarro; ir para ontem; abrir o histórico dela | Sem cigarro em "Feitas" sem "Desfazer"; a semana 5 no histórico com a mesma taxa que antes de salvar (anotar antes e depois) |
| F7 | E, depois de F1 | Em ontem, concluir a quarta quest | Conclui normalmente (a regra não fechou o dia) |

Combinações: 390 × 844 e 375 × 667, pt-BR e en. F1, F3 e F4 nos dois idiomas; o texto mais longo (`metClosed` em
pt-BR) também em 375.

Nada aqui é só do iPhone. Sem item 🔒.

---

## 9. Critérios de aceite (rascunho para o `/test`)

# Critérios de Aceite (Checklist)

- [ ] **Quest removida na revisão sem "Concluir" no último dia da semana visto como ontem**
  No Dia 36, depois de salvar a revisão da semana 5 removendo uma quest, a Hoje em ontem (Dia 35) mostra essa quest
  em "A fazer" sem o check de concluir e sem pular por toque longo. As outras quests do Dia 35 continuam com
  "Concluir" e "Desfazer", porque ontem segue editável (CD-R1, CD-R5; spec closed-days, decisão de 2026-11-17).

- [ ] **Quest trocada e quest pausada seguem a mesma regra**
  A quest trocada por outra na revisão e a quest pausada nela também aparecem no Dia 35 sem check, sem toque longo e,
  no caso da água, sem os botões de quantidade. A pausa entra pela recomendação da spec, adotada por padrão (CD-D1).

- [ ] **Tela da quest fechada sem ações**
  Aberta no Dia 35 depois da revisão, a tela da quest removida ou pausada não tem rodapé (Concluir, Pular, Desfazer,
  Despular) e não mostra a linha "Só dá para mudar hoje e ontem.", porque o dia é ontem (CD-D5). O link do histórico
  continua funcionando.

- [ ] **O que foi feito antes da revisão continua contando**
  Com a quest concluída no Dia 35 antes da revisão, depois de removê-la ela aparece em "Feitas" sem "Desfazer". A taxa
  da semana 5 no histórico da quest é a mesma de antes de salvar a revisão, e nenhuma conclusão ou XP da quest some
  (CD-R3). O `status_since` gravado continua sendo o Dia 35.

- [ ] **Revisão adiada não fecha nada**
  Com a revisão pendente e adiada, a quest que depois será removida continua com "Concluir" no Dia 35. A regra só vale
  depois que a revisão é salva (CD-R1).

- [ ] **Card da sessão num dia fechado**
  Na tela da esteira de anteontem, com um registro que atinge a meta e a quest não feita, o card mostra "Atingiu a
  meta do dia, mas o dia fechou sem conclusão" (en: "Reached the day's goal, but the day closed without completion")
  no lugar de "Atinge a meta do dia, mas a quest está a fazer", sem botão de registro.

- [ ] **Card da sessão da quest fechada em ontem**
  Na esteira pausada na revisão, aberta no Dia 35 com registro na meta e sem conclusão, o card mostra o mesmo texto
  de dia fechado e não oferece "Editar registro" (CD-D6).

- [ ] **Card da sessão em dia editável não muda**
  Em hoje ou ontem, com a quest ativa, registro na meta e quest não feita, o card continua mostrando "Atinge a meta do
  dia, mas a quest está a fazer" com o botão "Editar registro".

- [ ] **Motor recusa mudança na quest fechada**
  `planCompletion`, `planUndo`, `planAmountChange`, `planSessionLog` e o pular e despular da tela lançam
  `INVALID_PROGRESS_INPUT` com `details.field = "quest"` para a quest pausada ou removida, mesmo em ontem. Em
  anteontem o erro continua com `field = "date"`. Se a revisão for salva com a Hoje aberta em outra aba, o toque
  mostra "Não deu para calcular o progresso com esses dados. Tente de novo." e não grava nada.

- [ ] **Quest graduada na revisão continua como hoje (provisório)**
  A quest que graduou na revisão da semana 5 continua editável no Dia 35, como antes desta entrega (CD-R4, pergunta
  CD-Q1).

- [ ] **Telas pequenas e idiomas**
  Os fluxos F1, F3 e F4 em 390 × 844 e 375 × 667, em pt-BR e en, sem corte no texto `metClosed` e sem botão
  sobreposto ao rodapé.

---

# Etapa 2: Blueprint técnico

## 10.1 Constantes (`src/engine/constants.ts`, depois de `EDITABLE_PAST_DAYS`)

```ts
/** Statuses a review gives to a quest the person takes out of the plan; such a quest takes no more changes. */
export const REVIEW_CLOSED_STATUSES: readonly QuestStatus[] = ["paused", "removed"];
```

`QuestStatus` entra no `import type` do topo do arquivo.

## 10.2 Motor

`src/engine/progression/access.ts`:

```ts
import { EDITABLE_PAST_DAYS, REVIEW_CLOSED_STATUSES } from "../constants";
import type { DayAccess, Energy, LocalDate, ProgramInfo, ProgramQuest, QuestId } from "../types";
import { programQuestOf } from "./day";

/** The review that took the quest out of the plan was saved. */
export function isClosedByReview(quest: ProgramQuest): boolean {
  return REVIEW_CLOSED_STATUSES.includes(quest.status);
}

export interface QuestEditInput {
  program: ProgramInfo;
  quests: readonly ProgramQuest[];
  today: LocalDate;
  date: LocalDate;
  questId: QuestId;
}

export function requireEditableQuest(input: QuestEditInput): void {
  requireEditableDay(input.program, input.today, input.date);
  if (isClosedByReview(programQuestOf(input.quests, input.questId))) throw invalidProgress("quest");
}
```

Ciclo de import: `day.ts` importa `ramp`, `validate` e `weeks`, não `access`. `pending.ts` já importa os dois. Sem
ciclo.

`src/engine/progression/board.ts` (`buildDayBoard`):

```diff
   const quests = questsForDay(input).map((dayQuest): BoardQuest => {
+    const programQuest = programQuestOf(input.quests, dayQuest.questId);
     ...
     return {
       ...dayQuest,
       status,
       ...
-      goalDisplay: goalDisplay(programQuestOf(input.quests, dayQuest.questId).goal),
+      goalDisplay: goalDisplay(programQuest.goal),
+      editable: isEditableDay(access) && !isClosedByReview(programQuest),
       ...
```

`src/engine/xp/edit.ts`, `src/engine/progression/amount.ts`, `src/engine/progression/session.ts`:

```diff
-  requireEditableDay(input.program, input.today, input.date);
+  requireEditableQuest(input);
```

Em `planCompletion` (`edit.ts:101`), `planUndo` (`:133`), `planAmountChange` (`amount.ts:51`) e `planSessionLog`
(`session.ts:111`). Os quatro inputs já têm `program`, `quests`, `today`, `date` e `questId`.

`src/engine/progression/index.ts`: exportar `isClosedByReview`, `requireEditableQuest` e o tipo `QuestEditInput`
ao lado de `requireEditableDay`.

`src/engine/types.ts`: campo `editable` em `BoardQuest` (seção 3).

`src/engine/__tests__/closedDays.test.ts`: novo, com os testes da tabela 4.1.

## 10.3 Dados

N/A.

## 10.4 Saúde

N/A.

## 10.5 UI (`src/ui`)

N/A.

## 10.6 App e features

`src/features/today/TodayQuestList.tsx`:

```diff
+  const canEdit = (quest: BoardQuest) => editable && quest.editable;
   function questCheck(quest: BoardQuest): QuestCardCheck | undefined {
-    if (!editable) return undefined;
+    if (!canEdit(quest)) return undefined;
   ...
-    if (!editable || quest.status !== "todo" || isCelebrating(quest) || step === null) return { progress };
+    if (!canEdit(quest) || quest.status !== "todo" || isCelebrating(quest) || step === null) return { progress };
   ...
-    if (!editable || quest.status !== "todo" || isCelebrating(quest)) return undefined;
+    if (!canEdit(quest) || quest.status !== "todo" || isCelebrating(quest)) return undefined;
```

`app/(tabs)/today.tsx:98`:

```diff
-  const skipQuest = sheet?.kind === "skip" && editable ? findQuest(board.todo, sheet.questId) : null;
+  const skipCandidate = sheet?.kind === "skip" && editable ? findQuest(board.todo, sheet.questId) : null;
+  const skipQuest = skipCandidate?.editable ? skipCandidate : null;
```

`app/quest/[questId]/index.tsx` (`QuestDay`):

```diff
   const { detail, editable, date, relative } = data;
+  const questEditable = editable && quest.editable;
   ...
   function footer() {
-    if (!editable) return undefined;
+    if (!questEditable) return undefined;
   ...
         <SessionLogCard
           ...
-          editable={editable}
+          editable={questEditable}
   ...
       {editable ? null : <AppText tone="muted">{t("quest.detail.readOnly")}</AppText>}   // sem mudança (CD-D5)
   ...
       <SkipSheet
-        visible={skipOpen && editable && quest.status === "todo"}
+        visible={skipOpen && questEditable && quest.status === "todo"}
   ...
-      {session && sessionOpen && editable ? (
+      {session && sessionOpen && questEditable ? (
```

`src/features/quest/SessionLogCard.tsx:46`:

```diff
           ) : log.met ? (
-            <AppText tone="muted">{t("quest.session.metTodo")}</AppText>
+            <AppText tone="muted">{t(editable ? "quest.session.metTodo" : "quest.session.metClosed")}</AppText>
           ) : (
```

O doc do prop `editable` (`:17`) passa a dizer "The quest still accepts a record on the day: the button shows and
the met text says it is still to do."

`src/features/today/useQuestActions.ts:274-286`:

```diff
-import { amountStepOf, planAmountChange, planSessionLog, requireEditableDay } from "@/engine/progression";
+import { amountStepOf, planAmountChange, planSessionLog, requireEditableQuest } from "@/engine/progression";
   const skip = (questId: QuestId, date: LocalDate, reason: SkipReason | null) =>
-    run(questId, async ({ db, now, today, program }) => {
-      requireEditableDay(program, today, date);
+    run(questId, async ({ db, now, today, program, quests }) => {
+      requireEditableQuest({ program, quests, today, date, questId });
   (o mesmo em unskip)
```

Builders de teste: `editable: true` no objeto padrão de `boardQuest` em `questText.test.ts:28`,
`questDetailText.test.ts:31` e `foundationNotice.test.ts:5`.

## 10.7 i18n

```ts
// src/i18n/pt-BR.ts, quest.session, logo depois de metTodo
metClosed: "Atingiu a meta do dia, mas o dia fechou sem conclusão",
// src/i18n/en.ts, quest.session, logo depois de metTodo
metClosed: "Reached the day's goal, but the day closed without completion",
```

Textos da spec, adotados por padrão. Rodar a skill `i18n-sync`.

## 10.8 Docs

`docs/SCREENS.md`:

- linha `QuestDetail` (`:64`): "Concluir, Pular e registrar só em hoje e ontem" passa a "Concluir, Pular e
  registrar só em hoje e ontem, e nunca na quest que saiu do plano na revisão".
- linha `PastDay` (`:68`): "Ontem ainda editável" passa a "Ontem ainda editável, menos a quest que saiu do plano na
  revisão".

## 10.9 Ordem de implementação e commits

1. `engine`: constante, `access.ts`, `board.ts`, `types.ts`, guardas, `index.ts`, `closedDays.test.ts` e os três
   builders de teste de feature. Os builders entram aqui porque o campo novo em `BoardQuest` quebra o typecheck deles
   (regra "cada commit passa nos gates sozinho" da `.claude/cycle-policy.md`).
2. `i18n`: `quest.session.metClosed`. Vem antes do `app` porque as chaves do `t()` são tipadas.
3. `app`: `TodayQuestList.tsx`, `today.tsx`, `quest/[questId]/index.tsx`, `SessionLogCard.tsx`,
   `useQuestActions.ts`.
4. `docs(docs)`: `docs/SCREENS.md`.
5. `docs(features)`: `docs/features/closed-days/`.

`pnpm gates` no fim.

## 10.10 Pós-entrega (para o `docs/PENDING.md`)

Código: tudo o que está em 10.1 a 10.8.

Pendências manuais criadas pela entrega: nenhuma. Sem migration, sem permissão e sem build novo; o Expo Go pega a
mudança no próximo carregamento. Rollback: reverter os commits basta, nenhum dado novo fica órfão.

Pendência de decisão, fora do código: levar ao `docs/PRODUCT-SPEC.md` o texto da § Revisão proposto na spec
(pergunta CD-Q4). Fica no relatório, não no `PENDING.md`.

---

# Perguntas em aberto

| ID | Pergunta | Opções | Adotada | Por quê |
|----|----------|--------|---------|---------|
| CD-Q1 | A quest graduada (ou encerrada) na revisão também deveria fechar no último dia da semana? | (a) não, como hoje; (b) sim, toda quest que saiu de `active` na revisão | (a), provisória | A spec e a decisão falam de remover e trocar; graduar não é escolha na revisão. Concluir a graduada em ontem depois da revisão soma XP de conclusão e muda a taxa da semana já usada para o bônus, o mesmo problema da removida. Mudar depois é uma linha em `REVIEW_CLOSED_STATUSES`. Recomendação: (b) numa rodada própria, junto da conversa sobre fechar o último dia para todas |
| CD-Q2 | A tela da quest fechada em ontem deveria dizer por que não há ações? | (a) sem frase; (b) frase nova, ex. "Esta quest saiu do plano na revisão da semana." / "This quest left the plan in the weekly review."; (c) reaproveitar "Só dá para mudar hoje e ontem." | (a) | (c) é falsa em ontem; (b) sai do corte, que pede uma chave só. Recomendação: (b) se a tela sem botões parecer quebrada no uso |
| CD-Q3 | O texto do card da sessão sem registro ("Nada registrado. Concluir vale como a meta do dia.") também deveria mudar num dia fechado? | (a) não; (b) sim, ex. "Nada registrado." / "Nothing recorded." | (a) | A spec limita a troca a `metTodo`. Recomendação: (b), pelo mesmo motivo da spec: o texto sugere uma ação que o dia não aceita |
| CD-Q4 | Adicionar ao `PRODUCT-SPEC.md` o parágrafo "Quest que sai na revisão" proposto na spec (§ Revisão no fim de cada semana, depois da tabela)? | (a) sim, com o texto da spec; (b) sim, citando também a pausa; (c) não | Nenhuma (o `/cycle` não edita o PRODUCT-SPEC) | Recomendação: (b), porque a pausa segue a mesma regra (CD-D1). Texto: "A quest removida, trocada ou pausada na revisão sai do plano no último dia da semana revisada. Depois que a revisão é salva, ela não aceita mais conclusão em nenhum dia, nem no último dia da semana, que ainda pode estar aberto como 'ontem'. O que já foi feito nela continua contando." |
