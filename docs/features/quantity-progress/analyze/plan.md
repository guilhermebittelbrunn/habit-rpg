# Plano: progresso parcial em quests de quantidade

Spec de origem: [`specs/quantity-progress.md`](../../../../specs/quantity-progress.md) (status `approved`,
roadmap F3). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões que
dependiam dele estão em "Perguntas em aberto", cada uma com a opção adotada.

IDs locais deste plano: `QP-D` (decisão), `QP-Q` (pergunta), `QP-P` (pendência manual).

---

# Etapa 1: análise

## 1. Contexto

### 1.1 Resumo

A quest de água passa a aceitar registro parcial: cada toque no card soma 250 ml, a barra mostra quanto
falta e a quest se conclui sozinha quando o total do dia chega à meta, com o XP normal. Desfazer tira o
último incremento.

### 1.2 Objetivos

- Somar 0,25 L por toque na água, em hoje e ontem (os dias que já aceitam conclusão).
- Concluir a água no toque que leva o total à meta do dia, pelo mesmo caminho de gravação da conclusão
  atual (XP da quest, bônus de início, bônus do dia, celebrações, lembretes).
- Mostrar no card o total, a meta e uma barra.
- Desfazer o último incremento, tanto antes de bater a meta quanto depois. Se o total cair abaixo da meta,
  a conclusão e o XP dela saem.
- Levar a quantidade no backup (formato 8), aceitando importar arquivos dos formatos 6 e 7.

### 1.3 Fora de escopo

- Passos (`steps`): quem preenche é o Apple Health, na `native-healthkit` (spec, "Fora do corte").
- Outras quests de quantidade (páginas, minutos, refeições): continuam com conclusão única
  (PRODUCT-SPEC § Catálogo de quests › Quests de quantidade).
- Ler a água do Apple Health e aplicar "vale o maior entre o marcado à mão e o lido": é da F9. Este plano só
  guarda o total manual num formato que a F9 consegue comparar com o lido.
- Controle de quantidade na tela da quest (`QuestDetail`): a spec pede só o card da Hoje (ver QP-Q2).
- Haptics no toque.

### 1.4 Corte mínimo

O card de água na Hoje com "+250 ml", um botão para tirar o último incremento, a barra e a conclusão
automática. É o que dá para usar no iPhone no dia seguinte. A tela da quest, a leitura do Health e as outras
quests ficam para depois.

### 1.5 Camadas, Expo Go e dependências

| Camada | Impacto |
|--------|---------|
| `engine` | constante do incremento, regra de mudança de quantidade, quantidade no `BoardQuest` |
| `data` | migration `0008` com a tabela `quest_amounts`, repositório, mapper, backup no formato 8 |
| `health` | N/A |
| `ui` | `QuestCard` e `ChainCard` aceitam barra e controles de quantidade; ícone de menos |
| `app` | `useQuestActions` ganha somar e tirar; `TodayQuestList` e `useQuestText` mostram a quantidade |
| `i18n` | textos do botão, do progresso e da unidade em ml, em pt-BR e en |

- **Roda no Expo Go?** Sim. Nenhuma dependência nova; o ícone usa `react-native-svg`, que já está na lista
  do `AGENTS.md`.
- **Depende de** `today-screen` (entregue: `docs/features/today-screen/STATE.md`, todas as etapas `done`).
  Usa também o que `today-visual`, `quest-card-scenes` e `backup-settings` deixaram (`QuestCard`, `ChainCard`,
  `BACKUP_TABLES`, `BACKUP_UPGRADES`), já em `main`.
- **Muda regra do motor?** Acrescenta regras que o PRODUCT-SPEC já descreve desde 2026-11-11 (§ Catálogo de
  quests › Quests de quantidade). Não altera número existente.

### 1.6 Fontes lidas

- `specs/quantity-progress.md`, inteira.
- `docs/PRODUCT-SPEC.md` § Catálogo de quests (inclusive "Quests de quantidade"), § Progressão semanal
  ("Semanas 1–3, só a versão mínima"), § Recursos extras (modo dia difícil) e § XP, atributos e níveis.
- `docs/KNOWLEDGE-BASE.md`, tabela "Do estudo à regra": KB-4 (versão mínima nas semanas 1 a 3), KB-7
  (resgate), KB-10 (lembretes), KB-11 (bônus de início).
- `docs/SCREENS.md`, linha `TodayStates` ("água com +250 ml") e `NotStarted` (Dia 1 só leitura).
- Artboard `docs/design/prototype/TodayStates.dc.html`, lido pelo procedimento do `docs/design/README.md`
  (blocos na seção 5.3).
- Código: `src/engine/types.ts`, `constants.ts`, `catalog/quests.ts`, `progression/{day,board,access}.ts`,
  `xp/edit.ts`; `src/data/migrations/*`, `repositories/CompletionRepository.ts`,
  `mappers/progressMapper.ts`, `backup/{schema,upgrade,validate}.ts`; `src/features/today/*`;
  `app/(tabs)/today.tsx`; `app/quest/[questId]/index.tsx`; `src/ui/components/{QuestCard,ChainCard,QuestControls,ProgressBar}.tsx`.

Referências não lidas: nenhuma. A spec não cita print do app de referência.

---

## 2. Dados (SQLite)

### 2.1 Tabela nova `quest_amounts`

A quantidade fica numa tabela própria, separada de `completions`. A conclusão continua binária e todos os
leitores de `completions` (revisão semanal, streaks, resgate, lembretes, Insight, backup) ficam como estão:
o parcial não conta como conclusão, e é exatamente o que a regra pede ("o parcial não vale XP; só a meta
cheia conta").

A alternativa, uma coluna de quantidade em `completions`, obrigaria a existir uma linha de conclusão para
uma quest não concluída, e cada leitor teria de filtrar por quantidade. Foi descartada.

| Coluna | Tipo | Default | `NULL`? | Por quê |
|--------|------|---------|---------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | não | mesmo padrão de `skips`; é a chave do backup |
| `program_id` | `INTEGER` | | não | `REFERENCES programs(id) ON DELETE CASCADE`, como `completions` e `skips` |
| `quest_id` | `TEXT` | | não | id do catálogo |
| `date` | `TEXT` | | não | dia local `YYYY-MM-DD` |
| `amount_milli` | `INTEGER` | `0` | não | total do dia em milésimos da unidade da meta (água: ml) |
| `updated_at` | `TEXT` | | não | instante ISO da última mudança |

Restrição `UNIQUE (program_id, quest_id, date)` e índice `quest_amounts_program_date (program_id, date)`,
igual ao par de `skips` (`0006_skips.ts`).

Nome da coluna da quantidade (QP-D3, ver QP-Q5):

1. `amount_milli INTEGER` (adotada). Inteiro, então o backup valida com o tipo `integer` que já existe em
   `BackupColumn` (`src/data/backup/schema.ts:57`). Continua com sentido se o tamanho do incremento mudar.
2. `steps INTEGER` (número de toques). Mais simples, mas o valor gravado depende da constante do
   incremento: mudar a constante muda o significado de dados antigos e de backups.
3. `amount REAL`. Exige um tipo `real` novo no validador do backup (`validate.ts:125` só aceita inteiro e
   texto).

### 2.2 Migration

`src/data/migrations/0008_quest_amounts.ts`, registrada em `migrations/index.ts`. Só cria a tabela e o
índice; não transforma dado existente. Nenhuma migration antiga é editada.

Teste: em `src/data/__tests__/migrations.test.ts`, "a 0008 cria a tabela quest_amounts com uma quantidade
por quest e dia", "aplica a 0008 sobre um banco na versão 7 com programa gravado sem mexer nele" e "apagar o
programa leva as quantidades junto".

### 2.3 Dados existentes

- O programa em andamento continua igual: Dia N, XP, streaks e conclusões não mudam. A água já concluída em
  dias anteriores aparece com total 0 na barra desses dias, porque não havia registro parcial (ver 5.3,
  estado "concluída sem quantidade").
- **Backup**: o formato sobe de 7 para 8 (`CURRENT_SCHEMA_VERSION` sai da última migration). Entram:
  - `quest_amounts` em `BACKUP_TABLE_NAMES` e em `BACKUP_TABLES`, depois de `skips` (o pai `programs` vem
    antes);
  - `BACKUP_UPGRADES[7]`, que acrescenta `quest_amounts: []` às tabelas de um arquivo do formato 7. O
    validador exige o conjunto exato de tabelas (`hasExactKeys` em `validate.ts:172`), então sem esse passo
    um arquivo 7 seria recusado com `BACKUP_INVALID`;
  - um arquivo do formato 6 sobe 6 → 7 → 8 pelos dois passos; `BACKUP_MIN_SCHEMA_VERSION` continua 6.
  - Um arquivo do formato 8 aberto por uma versão anterior do app é recusado com `BACKUP_FROM_NEWER_APP`
    (comportamento atual de `parse.ts:41`).
  - O resumo do arquivo (`summary.ts`) não muda: ele conta conclusões, e quantidade parcial não é conclusão.
- Os testes de deriva já existentes ("as colunas de BACKUP_TABLES batem com as tabelas depois de todas as
  migrations", "toda tabela do banco está no backup", "toda versão entre a mínima e a atual tem passo de
  subida") falham até `BACKUP_TABLES` e `BACKUP_UPGRADES[7]` entrarem. Eles são a rede que garante esta parte.

### 2.4 Origem de cada campo pedido

| O que a tela mostra | Origem |
|---------------------|--------|
| total do dia | `quest_amounts.amount_milli` (novo) |
| meta do dia | `DayQuest.dayGoal` do motor (`progression/day.ts:104`): versão mínima (0,25 L) nas semanas 1 a 3 e em dia difícil, meta da semana nas outras |
| tamanho do toque | `AMOUNT_STEP_BY_QUEST` (constante nova) |
| feita ou não | `completions` (existente) |
| XP da conclusão | `planCompletion` (`xp/edit.ts:100`), sem mudança |

---

## 3. Contrato: tipos do motor

Em `src/engine/types.ts`:

```ts
/** Amount recorded by hand for a quest on a day, in the goal's unit. */
export interface AmountRecord {
  questId: QuestId;
  date: LocalDate;
  amount: number;
}

/** Progress of a quest that accepts partial amounts. */
export interface QuestAmountView {
  /** Recorded today, in the goal's unit. */
  amount: number;
  /** The day's goal: the minimal version in weeks 1 to 3 and on difficult days. */
  goal: number;
  /** One tap. */
  step: number;
  /** amount / goal, from 0 to 1. */
  progress: number;
}

export interface BoardQuest extends DayQuest {
  // ...campos atuais
  /** null for quests without partial amounts. */
  amount: QuestAmountView | null;
}
```

Em `src/engine/progression/amount.ts` (novo, reexportado por `progression/index.ts`):

```ts
export function amountStepOf(questId: QuestId): number | null;

export interface AmountChangeInput extends ProgramState {
  questId: QuestId;
  date: LocalDate;
  today: LocalDate;
  /** Energy checked in on `date`. */
  energy: Energy | null;
  /** Amount already recorded for the quest on `date`; 0 without a record. */
  current: number;
  completions: readonly CompletionRecord[];
  direction: "add" | "remove";
}

export type AmountChange =
  | { kind: "set"; amount: number }
  | { kind: "complete"; amount: number }
  | { kind: "undo"; amount: number }
  | { kind: "unchanged" };

export function planAmountChange(input: AmountChangeInput): AmountChange;
```

`DayBoardInput` (`progression/board.ts:45`) ganha `amounts?: readonly AmountRecord[]` (registros do dia
`date`). O campo é opcional com padrão `[]`, então `questDetail` (`insight/quest.ts:58`) e os testes atuais
seguem compilando sem mudança.

Quem quebra com o campo novo `BoardQuest.amount`: só os construtores literais de `BoardQuest` nos testes
`src/features/today/__tests__/questText.test.ts:28` e `src/features/quest/__tests__/questDetailText.test.ts`,
que passam a pôr `amount: null` no builder. Nenhum código de produção monta `BoardQuest` à mão
(`rg doneMinimal` em `src` e `app`).

Erros: nenhum código novo. Entrada inválida usa o `INVALID_PROGRESS_INPUT` que já existe
(`progression/validate.ts:8`, traduzido em `errors.INVALID_PROGRESS_INPUT`).

---

## 4. Motor (`src/engine`)

### 4.1 Regras

| # | Regra | Origem | Constante | Teste (`src/engine/__tests__/amount.test.ts`) |
|---|-------|--------|-----------|------|
| R1 | Só a água aceita quantidade, em passos de 0,25 L | PRODUCT-SPEC § Catálogo › Quests de quantidade ("passos de 250 ml"; "as outras quests de quantidade continuam com conclusão única") | `AMOUNT_STEP_BY_QUEST = { water: 0.25 }` (nova) | "a água soma 0,25 L por toque e as outras quests não aceitam quantidade" |
| R2 | A quest se conclui no toque que leva o total à meta do dia | PRODUCT-SPEC § Catálogo › Quests de quantidade ("conta como concluída quando o total do dia chega à meta") | reusa `GOAL_ROUNDING_TOLERANCE` | "oito toques de 0,25 L concluem a meta de 2 L"; "uma meta de 2,1 L pede nove toques" |
| R3 | O parcial não vale XP; a conclusão paga o XP normal uma vez | PRODUCT-SPEC § Catálogo › Quests de quantidade + § XP ("Quest concluída: 25") | reusa `QUEST_XP`; o bônus de início segue KB-11 (`START_BONUS_XP`) | "só o toque que bate a meta grava conclusão; o XP da quest sai uma vez" |
| R4 | Um passo de 0,25 L cumpre a versão mínima | PRODUCT-SPEC § Catálogo › Quests de quantidade + § Progressão ("Semanas 1–3, só a versão mínima"), KB-4 | reusa `minimalVersion` da água (`catalog/quests.ts:21`) e `MINIMAL_VERSION_WEEKS` | "na semana 1 um toque conclui a água" |
| R5 | Em dia difícil, depois da semana 3 da quest, um toque conclui com metade do XP | PRODUCT-SPEC § Recursos extras (modo dia difícil) | reusa `MINIMAL_COMPLETION_XP_DIVISOR` via `planCompletion` | "em dia difícil na semana 4 um toque conclui como mínima" |
| R6 | Tirar o último incremento; se o total cair abaixo da meta, a conclusão sai junto com o XP | spec, corte mínimo ("Desfazer tira o último incremento") + R3 | `AMOUNT_STEP_BY_QUEST` | "tirar um toque de 2 L na meta de 2 L desfaz a conclusão"; "tirar com total 0 e quest feita desfaz a conclusão" |
| R7 | Só hoje e ontem aceitam mudança de quantidade | regra vigente da conclusão (`requireEditableDay`, `progression/access.ts:54`; `EDITABLE_PAST_DAYS`) | reusa `EDITABLE_PAST_DAYS` | "antes do Dia 1 e anteontem a mudança é recusada com INVALID_PROGRESS_INPUT" |
| R8 | Somar numa quest já feita não muda nada | protótipo `TodayStates` (o botão vira "FEITA" e o total para na meta) | | "somar numa água já feita devolve unchanged" |
| R9 | Quest não agendada no dia ou sem incremento é recusada | mesmo contrato de `planCompletion` (`xp/edit.ts:103`) | | "somar em quest fora do dia ou sem incremento lança INVALID_PROGRESS_INPUT" |

R8 vem do protótipo, que é referência de layout e não de regra (ordem de autoridade do
`docs/design/README.md`). Ela não muda número do plano e é a opção que menos mexe no XP, por isso entra sem
pergunta; o caso fica registrado em QP-D5.

### 4.2 Algoritmo de `planAmountChange`

```
requireEditableDay(program, today, date)            // R7
step = amountStepOf(questId) ?? throw invalidProgress("quest")       // R9
dayQuest = questsForDay({...input, date, energy}).find(questId) ?? throw invalidProgress("quest")
goal = dayQuest.dayGoal                              // R4, R5 já resolvidos por questsForDay
done = isDoneOn(completions, questId, date)
reached(x) = x + GOAL_ROUNDING_TOLERANCE >= goal

add:
  if done → unchanged                                // R8
  next = current + step
  reached(next) ? complete(next) : set(next)          // R2

remove:
  if current <= GOAL_ROUNDING_TOLERANCE:
    done ? undo(0) : unchanged                        // R6, conclusão que veio sem quantidade
  next = max(0, current - step)
  done && !reached(next) ? undo(next) : set(next)     // R6
```

O motor não arredonda os totais: eles são somas de múltiplos de 0,25, exatas em ponto flutuante binário, e o
mapper grava em inteiro (`amount_milli`). A comparação com a meta usa a tolerância que o motor já tem para
metas.

Pureza: sem `Date.now()`, sem I/O. O `today` vem por parâmetro, como em `planCompletion`.

Caso de borda (QP-D6): se a meta do dia cai depois de registrada a quantidade (a pessoa marca energia baixa
com 0,5 L já registrados), o total fica acima da nova meta sem conclusão. O próximo "+" conclui, porque
`reached(next)` vale. Se a quest já está feita e o total ficou acima da meta, tirar um toque mantém a
conclusão até o total cair abaixo dela.

### 4.3 Board

`buildDayBoard` calcula `amount` para cada quest:

```
step = amountStepOf(questId)
amount = step === null || dayGoal === null ? null : {
  amount: amounts.find(questId)?.amount ?? 0,
  goal: dayGoal,
  step,
  progress: min(1, amount / dayGoal),
}
```

Os outros campos do board não mudam: o status continua vindo só de `completions`, e o resgate, o dia
completo e o streak continuam lendo conclusões.

### 4.4 Catálogo

Nenhuma quest muda; `/new-quest` não é usado. O incremento fica numa constante, não num campo do `Quest`
(QP-D2): é a mudança com menor alcance, e a regra diz que só a água tem incremento.

### 4.5 Casos de referência

As fixtures `life-reset-run-1/2` ainda não existem (`docs/PENDING.md`, item da transcrição das gravações).
A tarefa não muda plano, meta nem XP por conclusão, então não as afetaria.

---

## 5. Telas (`app/` + `src/features`)

### 5.1 Rotas

Nenhuma rota nova. A mudança vive no card da água em `app/(tabs)/today.tsx`, por meio de
`TodayQuestList`. O arquivo da tela não precisa mudar: ele já passa `actions` e `editable` para a lista, e o
Dia 1 antes do início usa `editable={false}` (`today.tsx:205`), o que esconde os controles.

### 5.2 Dados na tela

- `useTodayQuests.loadDay` lê `AmountRepository.listOn(program.id, date)` junto com pulos e check-in e passa
  `amounts` para `buildDayBoard`. O board do Dia 1 antes do início segue com `amounts: []`.
- `useQuestActions` ganha `addAmount(questId, date)` e `removeAmount(questId, date)`, dentro do mesmo trinco
  (`savingRef`) das outras ações. Um toque enquanto outra gravação roda não faz nada, como hoje.
  - `addAmount`: lê o total atual e o check-in, chama `planAmountChange`. Em `complete`, segue o caminho de
    `complete` atual (planCompletion, `CompletionRepository.complete` com `amount`, celebrações) e devolve
    `{ kind: "complete", xp }`, o que dispara o "+XP" e o pop do check que já existem. Em `set`, grava só a
    quantidade e devolve `{ kind: "amount" }`. Em `unchanged`, devolve `{ kind: "amount" }` sem gravar.
  - `removeAmount`: em `undo`, segue o caminho de `undo` atual (planUndo, `CompletionRepository.undo` com
    `amount`). Em `set`, grava só a quantidade.
  - `undo(questId, date)` passa a chamar `removeAmount` quando `amountStepOf(questId) !== null`. Assim o
    "Desfazer" da tela da quest também tira o último incremento, sem tela nova (QP-D7).
  - O corpo atual de `complete` vira um helper interno reaproveitado pelos dois caminhos, sem mudar o que ele
    faz.
- `QuestSaved` ganha `{ kind: "amount"; questId }`. `useCompletionFeedback` já recarrega em todo `kind`
  diferente de `complete` (`useCompletionFeedback.ts:50`), e `useQuestDetailActions` recarrega em `undo`,
  `unskip` e no novo `amount` (`useQuestDetailActions.ts:51`).
- Toda ação já chama `requestReminderSync()` no fim (`useQuestActions.ts:63`). O lembrete diário olha só
  conclusões (`reminders/schedule.ts:80`), então a água parcial continua avisando, e a água concluída por
  toque sai da agenda como qualquer conclusão.
- Atualização otimista: nenhuma. A gravação é local e curta; o botão mostra carregando, como o check.

### 5.3 Componentes e estados

Blocos do artboard `TodayStates` que esta tarefa toca, de cima para baixo:

| Bloco do artboard | Componente | Situação |
|-------------------|------------|----------|
| Card da água com cena, selo de streak, nome, linha mono "1,0 DE 2 L" | `QuestCard` | existe |
| Barra fina sob a linha mono, laranja | `ProgressBar` (`tone` padrão `accent`) | existe; entra no `QuestCard` por uma prop nova |
| Botão "+250 ML" no canto, fundo escuro translúcido, borda creme fraca, texto mono | botão novo `AmountAddButton` em `QuestControls.tsx` | falta. O protótipo usa 36 pt de altura; no app fica com `MIN_TOUCH_SIZE` (44) |
| "FEITA" no lugar do botão quando bate a meta | o check feito do `QuestCard` (`QuestCheck` com `kind: "undo"`) | existe |
| Água dentro da sequência por âncora ("Copo de água" com check) | `ChainCard` | existe; a linha ganha a mesma barra e os mesmos controles |
| Botão de tirar o último incremento | `IconButton` com `MinusIcon` | falta no protótipo; a spec pede o desfazer (QP-Q3) |

Visual só por tokens: o botão de somar reaproveita o preenchimento e a borda do check aberto
(`QUEST_CHECK_FILL_OPACITY`, `QUEST_CHECK_BORDER_OPACITY` com `withOpacity(colors.text, …)`), o texto usa
`AppText variant="label"`. Nenhum hex novo, nenhum token novo.

Estados do card da água:

| Estado | O que aparece |
|--------|---------------|
| a fazer, total 0 | linha mono "0 de 2 L", barra vazia, "+250 ml"; sem botão de menos |
| a fazer, parcial | "1 de 2 L", barra pela metade, "−" e "+250 ml" |
| semanas 1 a 3 ou dia difícil | "Versão mínima: 0 de 0,25 L"; um toque conclui |
| salvando | o botão tocado mostra `ActivityIndicator`; os outros controles da lista ficam desligados (`actions.isSaving`) |
| concluída por toque | celebração atual (pop do check e "+XP"), card vai para Feitas com "2 de 2 L · Feita" e barra cheia; o check desfaz o último toque |
| concluída sem quantidade (pelo resgate, pela folha de pular ou pela tela da quest) | "0 de 2 L · Feita", barra vazia; o check desfaz a conclusão (R6) |
| pulada | estado atual de pulada, com a barra mostrando o total registrado; sem controles de quantidade |
| antes do Dia 1, anteontem ou antes | barra e total, sem controles (`editable` falso) |
| erro | o aviso `errors.<code>` que a Hoje já mostra no topo |

Toque repetido: o trinco de `useQuestActions` bloqueia; o botão fica `disabled` enquanto `isSaving`.
Toque longo continua abrindo o Pular na área de texto, que não muda.

iPhone SE (375 × 667): na linha da sequência, nome + "−" (44) + "+250 ml" (cerca de 80) + miniatura (40)
cabem em 343 pt de largura útil, mas é o ponto a medir no `/test`.

### 5.4 i18n e acessibilidade

- O botão de somar tem `accessibilityRole="button"` e `accessibilityLabel` "Somar 250 ml em Beber água".
- O de menos, "Tirar 250 ml de Beber água".
- A barra fica dentro da área de texto, que já é lida como um elemento só (`QuestPressArea`); o leitor de
  tela lê o progresso pela linha mono.
- Área de toque de 44 pt nos dois botões.

---

## 6. Saúde, notificações e privacidade

- Saúde: N/A nesta tarefa. A água no Health (`health: { metric: "water" }` em `catalog/quests.ts:22`) é da
  F9; o `MockHealthProvider` não muda.
- Notificações: nenhuma mudança de código; o comportamento está em 5.2.
- Privacidade: a quantidade de água fica no aparelho e só sai no backup que a pessoa exporta.

---

## 7. Testes (Vitest)

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| motor | `src/engine/__tests__/amount.test.ts` (novo) | R1 a R9, pelo nome da regra; o caso de borda QP-D6 |
| motor | `src/engine/__tests__/dayBoard.test.ts` | `amount` do board: total, meta do dia (0,25 L na semana 1, 2 L na semana 4), progresso limitado a 1, `null` nas outras quests |
| dados | `src/data/__tests__/migrations.test.ts` | os três casos da seção 2.2 |
| dados | `src/data/__tests__/AmountRepository.test.ts` (novo) | `set` cria e atualiza a linha do dia; `listOn` devolve só o dia pedido; a conversão de `amount_milli` |
| dados | `src/data/__tests__/CompletionRepository.test.ts` | `complete` com `amount` grava conclusão, XP e quantidade na mesma transação; `undo` com `amount` apaga a conclusão e grava o total; falha no meio desfaz as três |
| dados | `src/data/__tests__/backupFormat.test.ts` | passo 7 → 8 acrescenta `quest_amounts: []`; um arquivo do formato 7 importa como formato atual; `amount_milli` negativo ou não inteiro é `BACKUP_INVALID` |
| dados | `src/data/__tests__/BackupRepository.test.ts` | a quantidade volta igual pelo backup; os testes de deriva passam |
| app | `src/features/today/__tests__/questText.test.ts` | linha mono do progresso em pt-BR e en, rótulo do botão em ml |
| i18n | `parity.test.ts` | paridade das chaves novas |

Fixtures: `backupFixtures.ts` ganha uma linha de `quest_amounts`.

Cenários de limite: Dia 1 (meta 0,25 L), semana 4 (2 L), meta com uma casa decimal (2,1 L, nove toques),
ontem editável, anteontem só leitura, dia difícil, total 0 com a quest feita.

---

## 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, em pt-BR e en.

| Fluxo | Como produzir o estado | Esperado |
|-------|------------------------|----------|
| F1. Água na semana 1 | programa novo pelo questionário, Dia 1 = hoje | card mostra "Versão mínima: 0 de 0,25 L"; um toque em "+250 ml" conclui, mostra o "+XP" e leva o card para Feitas |
| F2. Água na semana 4 | programa recuado 22 dias com as revisões das semanas 1 a 3 inseridas (mesma técnica do `/test` da `quest-detail`) | "0 de 2 L"; sete toques deixam "1,75 de 2 L" sem XP; o oitavo conclui com o XP normal |
| F3. Tirar antes da meta | a partir de F2 com 1 L | "−" leva a "0,75 de 2 L"; o "−" some em 0 |
| F4. Desfazer depois da meta | a partir de F2 concluída | o check em Feitas volta a água para A fazer com "1,75 de 2 L"; o XP total do topo cai o valor da conclusão |
| F5. Água em sequência | plano com água e outra quest na mesma âncora (padrão: `wake_up`) | a linha da sequência mostra barra, "−" e "+250 ml" sem cortar no SE |
| F6. Hoje antes do Dia 1 | Dia 1 escolhido para amanhã no resumo da jornada | card da água com barra e total, sem botões |
| F7. Ontem e anteontem | seletor de dia | ontem aceita somar; anteontem só mostra |
| F8. Dia difícil | check-in de energia baixa na semana 4 | um toque conclui como mínima, linha "Feita na versão mínima" |
| F9. Toque repetido | tocar "+250 ml" várias vezes rápido | cada toque grava uma vez; nenhum toque a mais durante a gravação |
| F10. Backup | Ajustes → exportar, apagar tudo, importar | o total parcial do dia volta igual |
| F11. Tela da quest | abrir a água concluída e tocar Desfazer | volta para a fazer com o total menos 0,25 L |

Só no iPhone (vira roteiro manual e 🔒): a migration `0008` no SQLite nativo e a leitura do total depois de
fechar o app. Haptics e Health não fazem parte desta tarefa.

---

## 9. Critérios de aceite (rascunho para o `/test`)

O `/test` monta o quadro no formato §9.1 a partir destes casos:

- 8 toques de 0,25 L na meta de 2 L geram uma linha em `completions` e uma entrada `quest` de 25 XP no
  `xp_ledger` (mais o bônus de início de 10 XP se a água ainda estiver nas 21 primeiras conclusões, KB-11).
- 7 toques não geram conclusão nem XP; o streak e a taxa da semana não mudam.
- Na semana 1 da quest, 1 toque conclui (meta 0,25 L).
- Tirar um toque com 2 L feitos apaga a conclusão e o XP dela; o bônus de dia completo é recalculado.
- Antes do Dia 1 e anteontem, a mudança é recusada (`INVALID_PROGRESS_INPUT`) e a tela não oferece o botão.
- Um backup do formato 7 importa; um do formato 8 com `amount_milli` negativo é recusado com
  `BACKUP_INVALID`.
- O programa em andamento antes da atualização abre com Dia N, XP e streaks iguais.

---

# Etapa 2: blueprint técnico

## 10.1 Ordem de implementação e de commit

`engine` → `data` → `ui` → `app` → `i18n` → `docs` (SCREENS) → `docs(features)`. `health`: N/A.

## 10.2 Engine

`src/engine/constants.ts`:

```ts
/** Size of one tap for quests that accept partial amounts, in the goal's unit. Only water has one. */
export const AMOUNT_STEP_BY_QUEST: Readonly<Partial<Record<QuestId, number>>> = { water: 0.25 };
```

`src/engine/types.ts`: `AmountRecord`, `QuestAmountView` e `BoardQuest.amount`, como na seção 3.

`src/engine/progression/amount.ts` (novo): `amountStepOf`, `AmountChangeInput`, `AmountChange`,
`planAmountChange` (seção 4.2).

`src/engine/progression/board.ts`, pseudo-diff:

```diff
 export interface DayBoardInput extends ProgramState {
   ...
   skips: readonly SkipRecord[];
+  /** Amounts recorded on `date`. */
+  amounts?: readonly AmountRecord[];
 }
 ...
   const quests = questsForDay(input).map((dayQuest): BoardQuest => {
     ...
     return {
       ...dayQuest,
       status,
+      amount: amountView(dayQuest, input.amounts ?? []),
       ...
```

`src/engine/progression/index.ts`: exporta `amountStepOf`, `planAmountChange` e os tipos.

Testes: `amount.test.ts` (novo) e casos novos em `dayBoard.test.ts`.

Commit: `feat(engine): add partial amounts for water with completion at the day's goal`.

## 10.3 Data

`src/data/migrations/0008_quest_amounts.ts`:

```ts
import type { Migration } from "./types";

export const migration0008: Migration = {
  version: 8,
  name: "quest_amounts",
  up: (db) =>
    db.exec(`
      CREATE TABLE quest_amounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        amount_milli INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date)
      );
      CREATE INDEX quest_amounts_program_date ON quest_amounts (program_id, date);
    `),
};
```

`src/data/mappers/amountMapper.ts` (novo):

```ts
/** Amounts are stored in thousandths of the goal's unit, so the backup keeps them as integers. */
export const AMOUNT_MILLI_PER_UNIT = 1000;

export interface AmountRow { quest_id: string; date: string; amount_milli: number }
export function rowToAmountRecord(row: AmountRow): AmountRecord;
export function amountToMilli(amount: number): number; // Math.round(amount * AMOUNT_MILLI_PER_UNIT)

export const UPSERT_AMOUNT = `INSERT INTO quest_amounts (program_id, quest_id, date, amount_milli, updated_at)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (program_id, quest_id, date)
  DO UPDATE SET amount_milli = excluded.amount_milli, updated_at = excluded.updated_at`;
```

`src/data/repositories/AmountRepository.ts` (novo):

```ts
export interface SetAmountInput { programId: number; questId: QuestId; date: LocalDate; amount: number }

export class AmountRepository {
  constructor(private readonly db: DbAdapter) {}
  /** Amounts recorded on a day of the program. */
  listOn(programId: number, date: LocalDate): Promise<AmountRecord[]>;
  /** Writes the day's total; DataError("DB_WRITE_FAILED") on failure. */
  set(input: SetAmountInput, now: Date): Promise<void>;
}
```

`src/data/repositories/CompletionRepository.ts`, pseudo-diff:

```diff
 export interface CompleteQuestInput {
   ...
+  /** Day's total to record with the completion, for quests that accept partial amounts. */
+  amount?: number;
 }
 export interface UndoCompletionInput {
   ...
+  /** Day's total left after the undo, for quests that accept partial amounts. */
+  amount?: number;
 }
 ...
   async complete(input, now) {
     ...transaction(async (tx) => {
+      if (input.amount !== undefined) await tx.run(UPSERT_AMOUNT, amountParams(input, createdAt));
       const inserted = await tx.run(INSERT_COMPLETION, ...);
       ...
   async undo(input, now) {
     ...transaction(async (tx) => {
+      if (input.amount !== undefined) await tx.run(UPSERT_AMOUNT, amountParams(input, now.toISOString()));
       const deleted = await tx.run("DELETE FROM completions ...");
```

A quantidade é gravada antes da conclusão para que o retorno antecipado de `complete` (segundo toque no
mesmo dia, `created: false`) e de `undo` (sem conclusão, `false`) ainda deixem o total certo.

`src/data/backup/schema.ts`:

```diff
 export const BACKUP_TABLE_NAMES = [
   ...
   "skips",
+  "quest_amounts",
   "xp_ledger",
 ] as const;
 ...
+  {
+    name: "quest_amounts",
+    key: "id",
+    columns: [
+      ID,
+      PROGRAM_ID,
+      text("quest_id", QUEST_ID),
+      text("date", LOCAL_DATE),
+      integer("amount_milli", { kind: "range", min: 0 }),
+      text("updated_at", INSTANT),
+    ],
+  },
```

`src/data/backup/upgrade.ts`:

```diff
 export const BACKUP_UPGRADES = {
   6: ...,
+  7: (tables) => ({ ...tables, quest_amounts: [] }),
 };
```

Testes: seção 7, linhas de dados. `backupFixtures.ts` ganha uma linha de `quest_amounts`.

Commits: `feat(data): store partial quest amounts with migration 0008` e
`feat(data): carry quest amounts in the backup format 8`.

## 10.4 UI

`src/ui/icons/QuestIcons.tsx`: `MinusIcon` (traço horizontal em SVG, mesmo tamanho e cor do `CheckIcon`).

`src/ui/components/QuestControls.tsx`:

```ts
export interface QuestCardAmount {
  /** 0 to 1. */
  progress: number;
  /** Visible label of the add button, as "+250 ml"; without it the card shows only the bar. */
  add?: { label: string; accessibilityLabel: string; onPress: () => void; loading: boolean; disabled: boolean };
  remove?: { accessibilityLabel: string; onPress: () => void; loading: boolean; disabled: boolean };
}

export function QuestAmountControls(props: { amount: QuestCardAmount }): JSX.Element | null;
```

`QuestCard` e `ChainItem` ganham `amount?: QuestCardAmount`. Com `amount`, a barra (`ProgressBar`, rótulo de
acessibilidade escondido porque a área de texto já lê a linha mono) aparece abaixo da linha mono; com
`amount.add`, os controles ocupam o lugar do check. `check` e `amount.add` não aparecem juntos: quem decide é
`TodayQuestList`.

`src/ui/index.ts`: reexporta `QuestAmountControls` e `QuestCardAmount`.

Commit: `feat(ui): add amount bar and add and remove controls to quest cards`.

## 10.5 App

`src/features/today/useQuestActions.ts`: `addAmount`, `removeAmount`, `undo` delegando para quests com
incremento, `QuestSaved` com `kind: "amount"` (seção 5.2).

`src/features/today/useTodayQuests.ts`:

```diff
-  const [skips, energy, totalXp, lastReviewedWeek] = await Promise.all([
+  const [skips, amounts, energy, totalXp, lastReviewedWeek] = await Promise.all([
     new SkipRepository(db).listOn(program.id, date),
+    new AmountRepository(db).listOn(program.id, date),
     ...
-  const board = buildDayBoard({ program, quests, weeks, date, today, energy, completions, skips });
+  const board = buildDayBoard({ program, quests, weeks, date, today, energy, completions, skips, amounts });
```

`src/features/today/useQuestText.ts`:

```ts
/** Display factor for liters shown in milliliters on the add button. */
const MILLILITERS_PER_LITER = 1000;

// goal(quest): com quest.amount, a linha é o progresso:
//   progress = t("today.quest.amountProgress", { amount: quest.amount.amount, goal: goalText(display, quest.amount.goal) })
//   minimal ? t("today.quest.minimal", { minimal: progress }) : progress
// step(quest): "250 ml" para litros; null sem incremento
```

`src/features/today/TodayQuestList.tsx`:

```
questAmount(quest):
  if !quest.amount → undefined
  if !editable || quest.status !== "todo" || isCelebrating(quest) → { progress }
  return {
    progress,
    add: { label: t("today.quest.amountAdd", { step }), accessibilityLabel: t("today.quest.amountAddA11y", …),
           onPress: () => actions.addAmount(questId, date), loading, disabled: actions.isSaving },
    remove: quest.amount.amount > 0 ? { … onPress: () => actions.removeAmount(questId, date) } : undefined,
  }
questCheck(quest): quest com amount e status "todo" → undefined (os controles ocupam o lugar)
```

`actions` passa a incluir `addAmount` e `removeAmount` no `Pick` de `TodayQuestListProps`.

`app/(tabs)/today.tsx` e `app/quest/[questId]/index.tsx`: sem mudança de código.

Commit: `feat(app): add and remove water in steps from the today card`.

## 10.6 i18n

Chaves novas, mesma árvore em `pt-BR.ts` e `en.ts`, pela skill `/i18n-sync`:

```
today.quest.amountProgress    "{{amount, number}} de {{goal}}"        | "{{amount, number}} of {{goal}}"
today.quest.amountAdd         "+{{step}}"                             | "+{{step}}"
today.quest.amountAddA11y     "Somar {{step}} em {{quest}}"           | "Add {{step}} to {{quest}}"
today.quest.amountRemoveA11y  "Tirar {{step}} de {{quest}}"           | "Remove {{step}} from {{quest}}"
today.goal.milliliters_one    "{{count, number}} ml"                  | "{{count, number}} ml"
today.goal.milliliters_other  "{{count, number}} ml"                  | "{{count, number}} ml"
```

Nenhum `errors.<CODE>` novo.

Commit: `feat(i18n): add water amount texts in pt-BR and en`.

## 10.7 Docs

`docs/SCREENS.md`, linha `TodayStates`: "água com +250 ml" passa a "água com +250 ml, barra e − para tirar o
último incremento". Commit `docs(docs): describe the water amount controls on the today states`.

`AGENTS.md` § Design system: acrescentar `QuestAmountControls` e a prop `amount` de `QuestCard`/`ChainCard`
à lista de componentes. Commit `docs(claude): list the quest amount controls`.

## 10.8 Arquivos tocados

```
src/engine/constants.ts
src/engine/types.ts
src/engine/progression/amount.ts            (novo)
src/engine/progression/board.ts
src/engine/progression/index.ts
src/engine/__tests__/amount.test.ts         (novo)
src/engine/__tests__/dayBoard.test.ts
src/data/migrations/0008_quest_amounts.ts   (novo)
src/data/migrations/index.ts
src/data/mappers/amountMapper.ts            (novo)
src/data/repositories/AmountRepository.ts   (novo)
src/data/repositories/CompletionRepository.ts
src/data/backup/schema.ts
src/data/backup/upgrade.ts
src/data/__tests__/migrations.test.ts
src/data/__tests__/AmountRepository.test.ts (novo)
src/data/__tests__/CompletionRepository.test.ts
src/data/__tests__/backupFormat.test.ts
src/data/__tests__/BackupRepository.test.ts
src/data/__tests__/backupFixtures.ts
src/ui/icons/QuestIcons.tsx
src/ui/components/QuestControls.tsx
src/ui/components/QuestCard.tsx
src/ui/components/ChainCard.tsx
src/ui/index.ts
src/features/today/useQuestActions.ts
src/features/today/useTodayQuests.ts
src/features/today/useQuestText.ts
src/features/today/TodayQuestList.tsx
src/features/today/__tests__/questText.test.ts
src/features/quest/__tests__/questDetailText.test.ts   (só amount: null no builder)
src/i18n/pt-BR.ts
src/i18n/en.ts
docs/SCREENS.md
AGENTS.md
```

## 10.9 Constantes novas

| Constante | Valor | Onde | Origem | Provisória? |
|-----------|-------|------|--------|-------------|
| `AMOUNT_STEP_BY_QUEST` | `{ water: 0.25 }` | `src/engine/constants.ts` | PRODUCT-SPEC § Catálogo › Quests de quantidade | não |
| `AMOUNT_MILLI_PER_UNIT` | `1000` | `src/data/mappers/amountMapper.ts` | formato de gravação (QP-D3), não é regra do motor | não |
| `MILLILITERS_PER_LITER` | `1000` | `src/features/today/useQuestText.ts` | conversão de exibição | não |

Nenhuma regra do motor ficou sem origem, então nenhuma constante é provisória. R8 vem do protótipo e está
registrada em QP-D5.

---

## Decisões tomadas

| ID | Decisão | Por quê |
|----|---------|---------|
| QP-D1 | Quantidade numa tabela nova, `quest_amounts`; `completions` não muda | nenhum leitor de conclusão muda; o parcial já fica fora de streak, revisão e lembrete |
| QP-D2 | Incremento numa constante (`AMOUNT_STEP_BY_QUEST`), não num campo novo do `Quest` | menor alcance; só a água tem incremento pela regra |
| QP-D3 | `amount_milli INTEGER` | ver 2.1 e QP-Q5 |
| QP-D4 | A conclusão por toque reaproveita `planCompletion` e `CompletionRepository.complete` | XP, bônus de início, dia completo, celebrações e lembretes seguem iguais |
| QP-D5 | Somar numa quest feita não faz nada; o "+" some depois da meta | protótipo `TodayStates`; não muda XP |
| QP-D6 | Se a meta do dia cair com quantidade já registrada, a conclusão espera o próximo "+" | a conclusão só nasce de uma gravação; o motor não grava ao ler o board |
| QP-D7 | "Desfazer" da tela da quest, para a água, tira o último incremento | uma regra só para desfazer em todo o app |
| QP-D8 | Concluir pelo resgate, pela folha de pular ou pela tela da quest não grava quantidade | é o caminho atual, sem mudança; ver QP-Q1 |

---

## Pós-entrega: pendências manuais

O `/develop` não resolve estes itens e o `/test` não deve reprová-los: eles dependem do aparelho. O `/review`
copia para `docs/PENDING.md`.

- **QP-P1. Abrir o app no Expo Go depois do merge para rodar a migration `0008`** · quando: depois do merge
  (opcional; uma abertura cobre também os itens parecidos das migrations anteriores). Por quê: a `0008` cria a
  tabela `quest_amounts` no primeiro boot sobre o banco do iPhone; o `/test` mede no `node:sqlite` e no
  `expo-sqlite` do navegador, não no SQLite nativo. Como: `pnpm start`, ler o QR, esperar a Hoje carregar
  sem a tela de erro de boot, tocar "+250 ml" na água, fechar o Expo Go por completo e reabrir: o total tem de
  continuar lá.
- **Backup antes de abrir a versão nova: não é necessário.** A `0008` só cria uma tabela e não toca dado
  existente. Um backup exportado pela versão nova (formato 8) não abre numa versão anterior do app
  (`BACKUP_FROM_NEWER_APP`); isso só importa num rollback.

Plano de rollback: reverter os commits basta. O banco do aparelho fica em `user_version` 8 com a tabela
`quest_amounts` órfã; a versão anterior não roda migration nenhuma sobre ele (`runMigrations` só aplica
versões maiores) e ignora a tabela. As quantidades parciais registradas se perdem para a tela; as conclusões
e o XP continuam.

---

## Perguntas em aberto

Nenhuma bloqueia o `/develop`: cada uma já tem a opção adotada no plano.

**QP-Q1. Concluir a água por outro caminho grava quantidade?** O resgate ("Fazer a versão mínima agora"), a
folha de pular e o botão Concluir da tela da quest criam a conclusão sem passar pelo "+".
- (a) Não gravar quantidade; a barra mostra o que foi registrado de fato (adotada, QP-D8). Menor alcance e não
  inventa consumo. O card fica "0 de 2 L · Feita".
- (b) Somar um incremento (o copo da versão mínima) e concluir. Fica mais coerente com "um passo de 250 ml
  cumpre a versão mínima", mas muda três caminhos que hoje funcionam.
- (c) Gravar a meta cheia. Descartada: registraria água que não foi bebida, e na F9 isso entraria na conta
  "vale o maior entre o manual e o lido".

**QP-Q2. A tela da quest deve ganhar o "+250 ml"?** A spec pede só o card da Hoje.
- (a) Não; ela mantém Concluir e passa a desfazer por incremento (adotada, QP-D7).
- (b) Trocar o Concluir da água pelo "+250 ml" e pela barra. Fica para uma spec própria se fizer falta no uso.

**QP-Q3. Como desfazer antes de bater a meta?** O protótipo só desenha o "+250 ML".
- (a) Botão "−" de 44 pt ao lado do "+", visível com total maior que 0 (adotada). Explícito e acessível.
- (b) Só desfazer depois de concluir, pelo check. Descartada: um toque errado em 1 L não teria correção.
- (c) Toque longo no "+". Descartada: o toque longo do card já abre o Pular.

**QP-Q4. A barra para na meta ou deixa registrar além dela?**
- (a) Para na meta: depois de concluída, o "+" some (adotada, QP-D5, como no protótipo).
- (b) Continuar somando depois da meta, sem XP. Útil na F9 para comparar com o Health e nas semanas 1 a 3,
  quando a meta é 0,25 L e a pessoa bebe bem mais. Se for desejado, vale decidir junto com a F9.

**QP-Q5. Nome e unidade da coluna da quantidade.**
- (a) `amount_milli INTEGER`, milésimos da unidade da meta (adotada, QP-D3).
- (b) `steps INTEGER`, número de toques. Descartada: o significado dependeria da constante do incremento.

**QP-Q6. PRODUCT-SPEC.** O texto de § Catálogo › Quests de quantidade não diz o que acontece ao desfazer
abaixo da meta nem se o total passa da meta. Proposta de acréscimo, se quiser registrar: "Desfazer tira o
último passo; se o total cair abaixo da meta, a conclusão e o XP dela saem. Depois de concluída, a quest não
soma mais passos." Adotado no plano sem editar o PRODUCT-SPEC.
