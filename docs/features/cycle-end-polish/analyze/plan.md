# Plano: cycle-end-polish

Tarefa em texto livre, sem spec (`spec: -`). Plano feito em rodada autônoma do `/cycle`: as decisões abaixo foram
tomadas pela escada da `.claude/cycle-policy.md`, e cada ambiguidade real virou pergunta em aberto com a opção
adotada.

## Etapa 1: análise

### 1. Contexto

Três ajustes pequenos que sobraram do `/test` da `milestones-next-cycle` e da leitura do motor:

1. **Corpo do resumo do ciclo sem quest em formação** (O2 em `docs/features/milestones-next-cycle/test/report.md:67`).
   `CycleEndView.tsx:57` passa só `summary.formed.length` para `text.cycleBody`
   (`useMilestoneText.ts:78`), que usa `milestones.cycleEnd.body_one/_other` (`pt-BR.ts:1164` a `:1167`,
   `en.ts:1164` a `:1167`). As duas formas dizem "O resto ainda está em formação" / "The rest are still forming",
   mesmo quando `summary.inProgress` está vazio. A forma `_zero` ("Nenhum hábito se formou ainda, e tudo bem…") não
   fala do resto e já serve aos dois casos.
2. **Aviso da fundação quando nenhuma quest do dia está na versão mínima** (O3 em `report.md:68`). O aviso
   (`TodayNotices.tsx:86` a `:102`) usa sempre `today.foundation.body` (`pt-BR.ts:153`, `en.ts:155`): "Nas 3 primeiras
   semanas de cada quest, a meta é a versão mínima…". No Dia 1 do ciclo seguinte as quests que seguiram mantêm o
   `startDate` antigo (`nextCycle.ts:72`), então `questWeekNumber` (`weeks.ts:82`) passa de 3 e `isMinimalPhase`
   (`day.ts:82`) devolve `false`: o card pede a meta cheia e o aviso fala da versão mínima. A decisão já tomada é
   reescrever o corpo nesse caso, sem esconder o aviso. A visibilidade continua a mesma (`today.tsx:198`).
3. **`rescueQuests` sai do motor.** Nenhum código do app a chama: o quadro (`board.ts:99`) e a agenda de lembretes
   (`schedule.ts:89`) usam `rescueStartsOn` (`rescue.ts:55`). Ela só aparece no índice (`progression/index.ts:60`) e
   nos testes (`progression.test.ts:23`, `:1112`, `:1273`; `nextCycle.test.ts:12`, `:423`). O tipo `RescueInput`
   (`rescue.ts:25`) só existe para ela e sai junto.

**Objetivo:** o texto da tela não contradiz o estado. O resumo não fala de quests em formação que não existem, e o
aviso não diz que a meta é a versão mínima quando nenhum card do dia pede a mínima. O motor perde uma função morta
sem perder caso de teste.

**Corte mínimo:** os três itens acima, e nada além. Abre no Expo Go no dia seguinte sem build novo.

**Fora de escopo:** streak da quest que segue (O1); botão da Hoje que refaz o questionário (NC-Q9/O6); NC-Q7; RV-D1;
"Já está na meta."; raio da miniatura do `SceneThumb`; notas de VFS/agent-browser em `.claude/`; links "Spec de
origem" em `docs/features/**`. Também fica de fora o texto da construção e da consolidação e qualquer outro lugar que
fale de versão mínima (cards, revisão, detalhe da quest): nenhum deles foi apontado como errado.

**Camadas:** `engine` (item 3), `app`/`features` (itens 1 e 2), `i18n` (itens 1 e 2). Sem `data`, `health` nem `ui`.

**Expo Go:** sim. Nenhuma dependência nova, nenhum módulo nativo.

**Dependências:** `milestones-next-cycle` (`STATE.md` com `test` done; commit `839285a` na `main`), que criou o ciclo
seguinte e o `CycleEndView` atual. `milestones-phases` (aviso da fundação). Nenhuma pendente.

**Muda regra do motor?** Não. O item 3 remove uma função sem uso e não muda número, condição nem ordem de nenhuma
regra em uso. Os itens 1 e 2 escolhem texto a partir de dados que o motor já devolve (`summary.inProgress`,
`BoardQuest.minimalPhase`).

#### 1.1 Fontes

- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação: "Semanas 1 a 3, só a versão mínima. Toda quest nova começa
  pela `versaoMinima`…" e § Fases dos 66 dias ("O Dia 66 não é a linha de chegada: quests ainda não graduadas seguem
  para o ciclo seguinte, partindo das metas atingidas"). A quest que segue não é nova, então não volta à mínima.
- `docs/PRODUCT-SPEC.md` § Resgate: duas ocorrências perdidas seguidas disparam o aviso. É a regra que `rescueStartsOn`
  implementa (R209 no quadro, R185 a R187 nos lembretes).
- `docs/SCREENS.md:95` (`FirstDay`) e `:124` (`CycleEnd`): nenhuma das duas linhas cita o texto do corpo; o fluxo não
  muda, então o `SCREENS.md` fica como está.
- Artboards: `docs/design/prototype/FirstDay.dc.html` traz o aviso da fundação com o corpo genérico; `CycleEnd.dc.html`
  só desenha o estado com quests que seguem. Nenhum dos dois tem a variante; o layout não muda.
- Referências não lidas: nenhuma.

### 2. Dados

N/A. Sem tabela, coluna, migration ou mudança no export. O programa em andamento continua igual.

### 3. Contrato: tipos do motor

- Sai `rescueQuests(input: RescueInput): QuestId[]` e sai `RescueInput` (`rescue.ts:25` a `:48`) e os dois nomes do
  `export` em `progression/index.ts:60`.
- Fica `rescueStartsOn(state, completions, quest, date): boolean` sem mudança.
- Quem quebra: só os dois arquivos de teste (`rg rescueQuests` e `rg RescueInput` fora de `docs/features/` só acham
  esses usos). `docs/*.md` e `AGENTS.md` não citam a função.
- Nenhum `EngineError` novo.

### 4. Motor

#### 4.1 Regras

Nenhuma regra nova nem alterada. A tabela abaixo mostra o que o item 3 toca:

| Regra | Origem | Constante | Teste que continua provando |
|-------|--------|-----------|-----------------------------|
| Duas ocorrências perdidas seguidas disparam o resgate | PRODUCT-SPEC § Resgate | `RESCUE_AFTER_MISSES` (já existe) | `progression.test.ts` "resgate (R116)", agora por `rescueStartsOn`; `dayBoard.test.ts` "resgate no quadro (R209)"; `reminders.test.ts` "resgate (R185, R186 e R187)" |
| O ciclo novo recomeça a contagem do resgate | PRODUCT-SPEC § Fases ("Ciclo seguinte") | n/a | `nextCycle.test.ts` "o ciclo novo recomeça o resgate e as fases", agora por `rescueStartsOn` |
| Entrada com programa de início inválido é recusada | R131 | n/a | `progression.test.ts` "entrada inválida (R131)", agora por `questsForDay` |

Diferença de semântica que justifica os ajustes de caso: `rescueQuests` dizia "as duas últimas ocorrências antes de
hoje ficaram sem conclusão", então continuava `true` em toda falta de uma sequência longa. `rescueStartsOn` só é `true`
na ocorrência em que a sequência entra em resgate (a anterior às duas faltas foi feita ou não existe), uma vez por
sequência. Também não filtra status: quem filtra é `scheduledOn` (`isQuestLiveOn`, `day.ts:67`) no quadro e o
`if (quest.status !== "active") continue` em `schedule.ts:83` nos lembretes. E não valida a entrada: as duas funções que
a chamam já validam (`questsForDay` em `day.ts:92`, `reminderSchedule`, por `validateScheduleInput` em `schedule.ts:34`).

#### 4.2 Pureza

Sem mudança. Nada novo lê relógio.

#### 4.3 e 4.4

N/A.

### 5. Telas

#### 5.1 Item 1, `CycleEnd`

- Rota `app/cycle-end.tsx`, sem mudança. Muda o `CycleEndView` e o `useMilestoneText`.
- `cycleBody(formed, forming)`: com `forming = true` usa `milestones.cycleEnd.body` como hoje (formas `_zero`, `_one`,
  `_other`). Com `forming = false` e `formed >= 1` usa a chave nova `milestones.cycleEnd.bodyNoneForming` (`_one`,
  `_other`). Com `forming = false` e `formed = 0` continua `body_zero`, que não fala do resto.
- `CycleEndView.tsx:57` passa `canCarry` (`summary.inProgress.length > 0`, já calculado na linha 49) como `forming`.
- Estados: os da tela não mudam (carregando, erro, `review_pending`, conteúdo).

#### 5.2 Item 2, aviso da fundação na Hoje

- A visibilidade não muda: `boardIsSelected && isToday && data.startsIn === 0 && data.summary.phase === "foundation"`
  (`today.tsx:198`).
- Função pura nova `foundationBody(board: DayBoard): FoundationBody` em `src/features/today/foundationNotice.ts`.
  Devolve `"noMinimal"` quando o quadro tem pelo menos uma quest (em `todo`, `done` ou `skipped`) e nenhuma tem
  `minimalPhase`; senão `"minimal"`.
- A prop `foundation` de `TodayNotices` deixa de ser `boolean` e passa a `FoundationBody | null`. A tela calcula
  `foundationBody(board)` quando a condição de hoje é verdadeira e `null` quando não é.
- `TodayNotices` escolhe `today.foundation.body` (`"minimal"`) ou `today.foundation.bodyNoMinimal` (`"noMinimal"`).
  Título, rótulo e miniatura ficam iguais.
- Toque repetido, carregando e erro: N/A (texto estático).
- Tela pequena: o corpo novo tem tamanho parecido com o atual; conferir a 375 × 667.

#### 5.3 i18n

Chaves novas, mesma forma nos dois idiomas (texto na §10.5). Nenhum `errors.<CODE>` novo. Nenhum
`accessibilityLabel` novo: o `Notice` e o `CelebrationScreen` leem o corpo como texto.

### 6. Saúde, notificações e privacidade

N/A. A agenda de lembretes continua chamando `rescueStartsOn`, sem mudança.

### 7. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/progression.test.ts` | Os casos de `rescueQuests` reescritos com `rescueStartsOn` (mapa na §10.2); "recusa programa com início inválido" por `questsForDay` |
| Motor | `src/engine/__tests__/dayBoard.test.ts` | Caso novo "quest pausada não entra no resgate" em "resgate no quadro (R209)", vindo do `progression.test.ts` |
| Motor | `src/engine/__tests__/nextCycle.test.ts` | Os três `expect` de "o ciclo novo recomeça o resgate" por `rescueStartsOn` |
| Feature | `src/features/milestones/__tests__/milestoneText.test.ts` (novo) | `cycleBody` com e sem quest em formação, formas zero, um e vários, pt-BR e en |
| Feature | `src/features/today/__tests__/foundationNotice.test.ts` (novo) | `foundationBody` nos quadros com mínima em `todo`, em `done`, em `skipped`, sem mínima e vazio |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade e interpolação das chaves novas (sem mudança no teste) |

Os dois testes de feature seguem o padrão de `src/features/today/__tests__/questText.test.ts`: `react-i18next`
mockado, instância do i18next com os dois dicionários, chamada direta do hook (`useMilestoneText` só usa
`useTranslation` e `useGoalText`). São mais baratos que o navegador e provam o texto nos dois idiomas.

Casos de referência `life-reset-run-1/2`: não existem no repo (o `/test` da `milestones-next-cycle` registra o mesmo).
A tarefa não muda plano, XP nem progressão.

### 8. O que o `/test` vai percorrer

Ambiente igual ao do `/test` da `milestones-next-cycle` (`docs/features/milestones-next-cycle/test/criterios-aceite.md`,
"Ambiente"): `CI=1 pnpm exec expo start --web --port <livre>`, sessão do `agent-browser` com init script que troca o
`Date` pelo `hrpgClockOffsetMs` do `localStorage` (script em `docs/features/today-screen/analyze/plan.md`, linha 436),
banco alterado pelo console com o `openDatabase` achado em `__r.getModules()`. Trocar o dia com `localStorage` e
`reload`, sem `open`, para não cair no `Invalid VFS state`. Viewports 390 × 844 e 375 × 667, pt-BR e en.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| CEP-T1 | `CycleEnd` com 1 formado e nada em formação | Chegar ao Dia 67 com a revisão da semana 10 feita (receita do `NC-T1`). Depois, pelo console: uma quest `status = 'graduated'` com `status_since` dentro do programa, as outras `status = 'removed'` com `status_since`. Recarregar `/cycle-end` | Corpo "1 hábito formado. Um hábito leva de 4 a 335 dias para virar automático, e este chegou lá." / "1 habit formed. A habit takes 4 to 335 days to become automatic, and this one got there."; sem "resto"/"rest"; card "Ainda em formação" com a frase vazia; botão "Começar um ciclo novo" |
| CEP-T2 | `CycleEnd` com vários formados e nada em formação | Igual, com 2 ou 3 quests graduadas e as outras removidas | Corpo na forma plural nova, com o número certo |
| CEP-T3 | `CycleEnd` com zero formados e nada em formação | Todas `removed` | Corpo `body_zero` de hoje ("Nenhum hábito se formou ainda…" / "No habit has formed yet…") |
| CEP-T4 | `CycleEnd` com quests em formação (controle) | Uma ou mais `active` (estado do `NC-T1`) | Corpo igual ao de hoje, com "O resto ainda está em formação" / "The rest are still forming" |
| CEP-T5 | Aviso da fundação com alguma quest na versão mínima (controle) | Programa novo pelo questionário, Dia 1 = hoje real | Corpo de hoje: "Nas 3 primeiras semanas de cada quest, a meta é a versão mínima…" |
| CEP-T6 | Aviso da fundação sem nenhuma quest na versão mínima | No mesmo programa, pelo console: `UPDATE quests_state SET start_date = '<Dia 1 menos 28 dias>'` em todas as quests; recarregar a Hoje. Rota mais longa, opcional: Dia 1 do ciclo 2 pela receita do `NC-T3` | Corpo novo: "Nenhuma quest de hoje está nas 3 primeiras semanas com a versão mínima…"; nenhum card com o selo "Semana N de 3 com a versão mínima"; título e rótulo da fase iguais |
| CEP-T7 | Uma quest na mínima, já concluída | Recuar o `start_date` de todas menos uma; concluir a que ficou | O corpo continua o de hoje depois de concluir (a quest feita ainda conta no quadro) |
| CEP-T8 | Dia difícil sem quest na mínima | Estado do CEP-T6 e check-in com energia baixa | Os dois avisos ("Hoje vale o mínimo" e a fundação com o corpo novo) aparecem sem se contradizer |
| CEP-T9 | Outro dia e fora da fundação | No estado do CEP-T6, voltar um dia no navegador de datas; e relógio no Dia 22 | O aviso some, como hoje |

Os itens 3 e o texto em si são provados pela suíte. Nada dos itens 1 e 2 depende de recurso só do iPhone, exceto o que
está em "Pós-entrega".

### 9. Critérios de aceite

Os critérios no formato §9.1 ficam com o `/test`. Base:

- **CEP-C1.** `CycleEnd` com `summary.inProgress` vazio e 1 formado: o corpo é a forma `_one` de `bodyNoneForming`, em
  pt-BR e en, a 390 e 375. Não contém "resto"/"rest".
- **CEP-C2.** Igual com 2 ou mais formados: forma `_other`, com o número.
- **CEP-C3.** Zero formados e nada em formação: `body_zero`, sem mudança.
- **CEP-C4.** Com pelo menos uma quest em formação, nas três formas: o corpo é o de hoje, palavra por palavra.
- **CEP-C5.** Dia da fundação, hoje, com pelo menos uma quest do quadro (`todo`, `done` ou `skipped`) com
  `minimalPhase`: corpo de hoje.
- **CEP-C6.** Dia da fundação, hoje, com quests e nenhuma com `minimalPhase`: corpo `bodyNoMinimal` nos dois idiomas;
  título, rótulo e miniatura iguais.
- **CEP-C7.** Quadro vazio num dia da fundação: corpo de hoje (CEP-Q1).
- **CEP-C8.** O aviso aparece e some nas mesmas condições de antes.
- **CEP-C9.** `rescueQuests` e `RescueInput` não existem em `src/`; `pnpm test` passa com o mesmo número de casos de
  resgate ou mais (mapa na §10.2), e nenhum teste foi desativado.
- **CEP-C10.** `pnpm gates` limpo; paridade de i18n passa com as chaves novas.

---

## Etapa 2: blueprint

### 10.1 Árvore de arquivos

```
src/engine/progression/rescue.ts                      # sai rescueQuests e RescueInput
src/engine/progression/index.ts                       # export sem os dois nomes
src/engine/__tests__/progression.test.ts              # casos por rescueStartsOn; R131 por questsForDay
src/engine/__tests__/dayBoard.test.ts                 # + caso da quest pausada
src/engine/__tests__/nextCycle.test.ts                # rescueOn por rescueStartsOn
src/features/milestones/useMilestoneText.ts           # cycleBody(formed, forming)
src/features/milestones/CycleEndView.tsx              # passa canCarry
src/features/milestones/__tests__/milestoneText.test.ts   # novo
src/features/today/foundationNotice.ts                # novo: foundationBody
src/features/today/__tests__/foundationNotice.test.ts # novo
src/features/today/TodayNotices.tsx                   # prop foundation: FoundationBody | null
app/(tabs)/today.tsx                                  # calcula foundationBody(board)
src/i18n/pt-BR.ts, src/i18n/en.ts                     # 2 chaves (com plural) novas
```

### 10.2 Engine

`rescue.ts`: apagar as linhas 25 a 48 (`RescueInput` e `rescueQuests`). Os imports que só elas usavam saem
(`validateProgramState` de `./day`, `validateLocalDate` de `./validate`). O Biome aponta o que sobrar.

```ts
// progression/index.ts:60
export { questOccurrences, rescueStartsOn } from "./rescue";
```

**Mapa dos casos** (nenhum some):

| Arquivo e caso de hoje | Para onde vai | Entrada | Esperado |
|------------------------|---------------|---------|----------|
| `progression.test.ts` "duas faltas seguidas disparam o resgate" | mesmo lugar, `rescueStartsOn` | `[]`, `2026-11-16` | `true` |
| "uma falta não dispara" | idem | conclusão no dia 0 da semana 1, `2026-11-16` | `false` |
| "a ocorrência de hoje não conta como falta" | idem | `[]`, `dateIn(1, 3)` | `false` |
| "dias sem a quest não contam como falta" | idem | conclusão no dia 3 da semana 1, `dateIn(2, 2)` | `false` |
| "sem revisão, a semana seguinte repete os dias e as faltas continuam contando" | idem, com entrada ajustada | conclusões nos dias 0 **e 3** da semana 1, `dateIn(2, 4)` | `true` |
| "quest pausada não entra no resgate" | `dayBoard.test.ts`, "resgate no quadro (R209)" | `waterOnly` com `water` pausada (`statusSince: day(3)`), `date` e `today` = `day(4)`, conclusão no dia 1 | `rescue` vazio (o controle sem pausa é o primeiro caso do bloco, que dá `["water"]`) |
| "entrada inválida (R131)": "recusa programa com início inválido" | mesmo lugar, `questsForDay` | `program` com `startDate: "09/11/2026"`, `date: START`, `energy: null` | `INVALID_PROGRESS_INPUT` com `field: "date"` |
| `nextCycle.test.ts` "as faltas do fim do ciclo anterior não põem a quest que segue em resgate no Dia 1" | mesmo lugar, `rescueStartsOn` para `push_ups` **e** `water` | `NEXT_START` | `false` nas duas |
| "duas faltas seguidas no ciclo novo põem a quest que segue em resgate" (3 `expect`) | idem, `push_ups` | `NEXT_START + 1`; `NEXT_START + 3`; `NEXT_START + 3` com `everyDay("push_ups", NEXT_START, 3)` | `false`; `true`; `false` |

Por que o caso "sem revisão" muda de entrada: com só o dia 0 feito, a sequência de faltas começa em `2026-11-12` e a
entrada em resgate é `2026-11-16`; em `dateIn(2, 4)` o `rescueStartsOn` dá `false` (a falta de `11-12` já faz parte da
mesma sequência). Concluindo também o dia 3, as faltas de `11-16` e `11-19` (semana 2 sem revisão, repetindo os dias
pelo `weekInForce`) formam a sequência que entra em resgate em `dateIn(2, 4)`. O caso continua provando o que o nome
diz.

Por que o `nextCycle.test.ts` fica com a mesma força: os dias de `push_ups` no ciclo novo são `[0, 2, 4]` (deslocamento
66 mod 7 = 3 sobre `[0, 3, 5]`). Em `NEXT_START + 3` as faltas são `NEXT_START` e `NEXT_START + 2`, sem ocorrência
anterior no programa novo, então `rescueStartsOn` dá `true`, como o `toContain` de hoje. O `water` não era verificado
nesse `expect` e continua não sendo.

Esboço dos helpers:

```ts
// progression.test.ts, describe "resgate (R116)"
const rescue = (
  completions: CompletionRecord[],
  today: LocalDate,
  state = programQuestBuilder("push_ups"),
) => rescueStartsOn({ program: PROGRAM, weeks, quests: [state] }, completions, state, today);

// nextCycle.test.ts, describe "o ciclo novo recomeça o resgate e as fases"
function rescueOn(questId: QuestId, date: LocalDate, completions: readonly CompletionRecord[] = []) {
  const next = nextCycle(input());
  const quest = next.quests.find((candidate) => candidate.questId === questId);
  if (!quest) throw new Error(`missing ${questId}`);
  return rescueStartsOn({ program: next.program, weeks: [next.week], quests: next.quests }, completions, quest, date);
}
```

### 10.3 Data e health

N/A.

### 10.4 UI e app

```ts
// src/features/today/foundationNotice.ts
import type { AnchorGroup, DayBoard } from "@/engine/types";

export type FoundationBody = "minimal" | "noMinimal";

function hasQuest(groups: readonly AnchorGroup[], match: (minimalPhase: boolean) => boolean): boolean {
  return groups.some((group) => group.quests.some((quest) => match(quest.minimalPhase)));
}

/** The foundation notice speaks of the minimal version unless the day has quests and none is in its minimal weeks. */
export function foundationBody(board: DayBoard): FoundationBody {
  const groups = [...board.todo, ...board.done, ...board.skipped];
  const anyQuest = hasQuest(groups, () => true);
  const anyMinimal = hasQuest(groups, (minimalPhase) => minimalPhase);
  return anyQuest && !anyMinimal ? "noMinimal" : "minimal";
}
```

O `desenvolvedor` pode simplificar a forma (um `flatMap` só, por exemplo); o contrato é a assinatura e a regra do
comentário.

```diff
// src/features/today/TodayNotices.tsx
+import type { FoundationBody } from "./foundationNotice";
 ...
-  /** Today is in the foundation phase. */
-  foundation: boolean;
+  /** Body of the foundation notice when today is in the foundation phase; null hides the notice. */
+  foundation: FoundationBody | null;
 ...
-          body={t("today.foundation.body", { weeks: MINIMAL_VERSION_WEEKS })}
+          body={t(foundation === "minimal" ? "today.foundation.body" : "today.foundation.bodyNoMinimal", {
+            weeks: MINIMAL_VERSION_WEEKS,
+          })}
```

```diff
// app/(tabs)/today.tsx
+import { foundationBody } from "@/features/today/foundationNotice";
 ...
-        foundation={boardIsSelected && isToday && data.startsIn === 0 && data.summary.phase === "foundation"}
+        foundation={
+          boardIsSelected && isToday && data.startsIn === 0 && data.summary.phase === "foundation"
+            ? foundationBody(board)
+            : null
+        }
```

```diff
// src/features/milestones/useMilestoneText.ts
-  cycleBody(formed: number): string;
+  /** `forming`: some quest is still forming and goes on to the next cycle. */
+  cycleBody(formed: number, forming: boolean): string;
 ...
-    cycleBody: (count) => t("milestones.cycleEnd.body", { count }),
+    cycleBody: (count, forming) =>
+      t(forming || count === 0 ? "milestones.cycleEnd.body" : "milestones.cycleEnd.bodyNoneForming", { count }),
```

```diff
// src/features/milestones/CycleEndView.tsx:57
-      body={text.cycleBody(summary.formed.length)}
+      body={text.cycleBody(summary.formed.length, canCarry)}
```

### 10.5 i18n

```ts
// pt-BR.ts, today.foundation
bodyNoMinimal:
  "Nenhuma quest de hoje está nas {{weeks}} primeiras semanas com a versão mínima. Com energia baixa no check-in, fazer só a mínima, quando ela existe, ainda conta.",

// en.ts, today.foundation
bodyNoMinimal:
  "None of today's quests is in its first {{weeks}} weeks on the minimal version. With low energy at check-in, doing just the minimal version, when there is one, still counts.",

// pt-BR.ts, milestones.cycleEnd
bodyNoneForming_one:
  "{{count}} hábito formado. Um hábito leva de 4 a 335 dias para virar automático, e este chegou lá.",
bodyNoneForming_other:
  "{{count}} hábitos formados. Um hábito leva de 4 a 335 dias para virar automático, e estes chegaram lá.",

// en.ts, milestones.cycleEnd
bodyNoneForming_one: "{{count}} habit formed. A habit takes 4 to 335 days to become automatic, and this one got there.",
bodyNoneForming_other: "{{count}} habits formed. A habit takes 4 to 335 days to become automatic, and these got there.",
```

Por que esse texto:

- O corpo do aviso conversa com o selo do card ("Semana N de 3 com a versão mínima", `today.quest.minimalPhase`) e
  continua verdadeiro nos três casos em que aparece: quest que seguiu do ciclo anterior, quest sem versão mínima no
  catálogo (11 de 32 têm `minimalVersion: null`) e dia difícil. Por isso não diz "pedem a meta da semana": no dia
  difícil, `difficultMinimal` faz o card pedir a mínima. "Com energia baixa no check-in" aponta o caminho que a tela
  oferece (`today.checkin.descriptions.low`), e "ainda conta" repete o "já conta" do texto de hoje. O fato de a mínima
  contar para o streak no dia difícil vem de `today.difficult.body`.
- O corpo do resumo mantém a frase dos 4 a 335 dias (PRODUCT-SPEC § Progressão, "o tempo real varia de 4 a 335 dias")
  e troca "o resto ainda está em formação, e tudo bem" por um fecho que fala só dos formados. Não repete a frase do
  card vazio ("Todas as quests do ciclo se formaram ou saíram do plano."), que fica logo abaixo.

Rodar `/i18n-sync` ao adicionar.

### 10.6 Ordem de implementação e commits

1. `refactor(engine): drop rescueQuests in favour of rescueStartsOn` (`rescue.ts`, `index.ts`, os 3 testes).
2. `fix(app): cycle end body without quests in formation` (`useMilestoneText.ts`, `CycleEndView.tsx`,
   `milestoneText.test.ts`).
3. `fix(app): foundation notice when no quest is on the minimal version` (`foundationNotice.ts`, o teste,
   `TodayNotices.tsx`, `today.tsx`).
4. `fix(i18n): cycle end and foundation bodies for the new states` (os 2 dicionários).
5. `docs(docs): …` se o `docs/PENDING.md` mudar (CEP-P1).
6. `docs(features): cycle-end-polish`.

Os commits 2 e 3 referenciam chaves que só chegam no 4, e o repo tipa as chaves do i18next (`src/i18n/i18next.d.ts`),
então o `typecheck` dos commits intermediários falha. O `/review` segue o precedente das features anteriores para essa
ordem e registra a escolha.
O working tree tem hoje mudanças de outra tarefa (`docs/PENDING.md`, `specs/*` e um rename no índice): nenhum arquivo
de código deste plano está nelas, mas o `docs/PENDING.md` é ponto de contato.

### 10.7 Pós-entrega e pendências manuais

- Expo Go pega a mudança sozinho. Sem migration, sem backup, sem permissão nova, sem reinstalar.
- Rollback: reverter os commits basta; nada fica gravado.
- **CEP-P1 (🔒, só no iPhone).** No Dia 1 real do ciclo 2 (por volta de janeiro de 2027), conferir na Hoje que o aviso
  da fundação mostra o corpo novo e que o VoiceOver o lê inteiro. O navegador prova o texto; o relógio real, a fonte
  nativa e o VoiceOver ficam de fora. Proposta: acrescentar uma frase ao item "Conferir no iPhone o começo do ciclo
  seguinte com o relógio real" (`docs/PENDING.md:500`, origem `milestones-next-cycle`), que já acontece no mesmo
  momento, em vez de abrir item novo. Quem edita é o `/review`.

## Decisões adotadas

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| CEP-D1 | Chave nova `bodyNoneForming` só com `_one` e `_other`; zero formados sem nada em formação continua no `body_zero` | Variante `_zero` nova; uma frase única para todas as formas | O `body_zero` já não fala do resto; menor mudança de texto |
| CEP-D2 | `cycleBody(formed, forming)` recebe o `canCarry` da view | Passar o `summary` inteiro | A view já calcula `canCarry`; o hook continua recebendo números e booleanos |
| CEP-D3 | O aviso olha `todo`, `done` e `skipped` do quadro | Só `todo` | O aviso fala das quests do dia; concluir a quest na mínima não deve trocar o texto no meio do dia |
| CEP-D4 | Quadro vazio fica com o corpo de hoje | Corpo novo também no quadro vazio (leitura literal do item) | Sem quest, o corpo novo ("Nenhuma quest de hoje…") é verdadeiro mas não diz nada útil, e o corpo genérico já valia antes. Pergunta CEP-Q1 |
| CEP-D5 | A condição usa só `minimalPhase`, como o item pede; o texto novo foi escrito para continuar verdadeiro no dia difícil | Contar também `difficultMinimal` | O item fixa `minimalPhase`; o aviso do dia difícil ("Hoje vale o mínimo") já explica a mínima naquele dia |
| CEP-D6 | Função pura `foundationBody` em `src/features/today/foundationNotice.ts`, com teste, e a prop vira `FoundationBody \| null` | Prop booleana extra; campo novo em `TodayData`; campo novo no `DayBoard` do motor | Uma chamada só, testável sem tela, sem tocar o motor. O motor já entrega `minimalPhase`; escolher o texto é papel da feature |
| CEP-D7 | `rescueStartsOn` não ganha validação de entrada | Validar dentro dela | É chamada por quest e por dia em laço; as duas funções que a chamam já validam |
| CEP-D8 | Caso da quest pausada vai para `dayBoard.test.ts`; caso R131 passa a usar `questsForDay`; caso "sem revisão" ganha a conclusão do dia 3 | Manter `rescueQuests` como helper de teste | A função sai do motor; cada caso vai para quem aplica a regra hoje |
| CEP-D9 | Testes de texto com o padrão do `questText.test.ts` | Provar só no navegador | Mais barato, roda no `pnpm test`, cobre os dois idiomas |
| CEP-D10 | CEP-P1 entra como frase no item NC-P2 do `PENDING.md` | Item novo | Mesmo momento e mesmo roteiro no iPhone |

## Perguntas em aberto

**CEP-Q1. Quadro vazio num dia da fundação: qual corpo?**
Opções: (a) o corpo de hoje, genérico; (b) o corpo novo, pela leitura literal "sem nenhuma quest com `minimalPhase`".
Adotada: (a). É o menor raio (o comportamento de hoje continua onde o achado não apontou erro), e "Nenhuma quest de
hoje está nas 3 primeiras semanas…" num dia sem quest não ajuda. Recomendação: manter (a).

**CEP-Q2. Zero formados e nada em formação: manter "Nenhum hábito se formou ainda, e tudo bem"?**
Acontece quando todas as quests saíram do plano antes do Dia 66. O "ainda" sugere que algo continua, o que não é o caso.
Opções: (a) manter o `body_zero`; (b) criar `bodyNoneForming_zero`, por exemplo "Nenhum hábito se formou neste ciclo,
e tudo bem: um hábito leva de 4 a 335 dias para virar automático." / "No habit formed this cycle, and that's fine: a
habit takes 4 to 335 days to become automatic."
Adotada: (a), menor mudança e caso raro. Recomendação: (a); se o usuário preferir (b), é uma chave a mais e uma linha
no hook.

**CEP-Q3. Texto das duas chaves novas.**
Os textos da §10.5 são proposta. pt-BR é o de referência e en é tradução fiel. Recomendação: aprovar como estão; se o
usuário mudar, só os dicionários mudam.
