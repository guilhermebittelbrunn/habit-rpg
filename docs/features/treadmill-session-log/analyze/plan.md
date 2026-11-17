# Plano: registro da sessão da esteira (fatia 2)

Spec de origem: [`specs/exercise-modality-treadmill.md`](../../../../specs/exercise-modality-treadmill.md) (status
`approved`). Esta é a fatia 2 da spec. A fatia 1 (`docs/features/exercise-modality-treadmill/`) entregou B5 a B8, a
quest `treadmill` com meta de tempo e velocidade, a rampa, o ponto de partida e o `NumberField`, e deixou de fora o
registro do dia. O esboço no fim do plano da fatia 1 serviu de ponto de partida; este plano o substitui.

Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. A base é o código em disco, com sete features
empilhadas sem commit (snapshot `after-language-toggle-fix`). As linhas citadas valem para esse estado.

Prefixos: `SL-D` decisão, `SL-R` regra, `SL-T` fluxo do `/test`, `SL-P` pendência manual, `SL-Q` pergunta.

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Na tela da esteira você registra a sessão do dia (tempo e velocidade, ou só a distância) e a quest conta
como feita se o registro atinge o tempo ou a distância da meta do dia.

**O que a spec pede nesta fatia** (itens do corte mínimo que a fatia 1 não cobriu):

- "No dia, você registra o que fez (tempo, velocidade ou distância) e a quest conta se cumpriu a meta em tempo ou em
  distância."
- Sinal de pronto: "Registrar 2 km num dia em que a meta era 15 minutos a 4,5 km/h (cerca de 1,1 km) conta como
  feito."
- Decisão de 2026-11-16: "O registro do dia pede tempo e velocidade, com a distância calculada; quem preferir digita
  só a distância."
- Impacto em `data`: registro da sessão por quest e dia, migration nova, e o backup leva o registro.

A regra está no `PRODUCT-SPEC.md` § Progressão semanal › Esteira: "No dia, você registra o que fez (tempo e
velocidade, ou só a distância), e a quest conta se o registro atinge o tempo ou a distância da meta."

**O que existe hoje.**

- A meta do dia da esteira já sai do motor: `DayQuest.session` (`src/engine/types.ts:604`), calculada por
  `weekSession` em `src/engine/progression/day.ts:111`, com a versão mínima (10 min na velocidade de partida) nas
  semanas 1 a 3 e em dia difícil.
- A distância exata da meta sai de `sessionDistanceKm` (`src/engine/planner/goals.ts:75`), e a tela mostra
  arredondada para 0,1 km com "≈" (`src/i18n/pt-BR.ts:170`, chave `today.goal.session`).
- A esteira é concluída com um toque, como as outras quests manuais (decisão MT-D1 da fatia 1;
  `PRODUCT-SPEC.md` § Catálogo: "as quests de escrita ou de tempo [...] são concluídas com um toque").
- O padrão mais próximo é a água em passos (`quantity-progress`): `planAmountChange`
  (`src/engine/progression/amount.ts:50`) decide entre gravar, concluir e desfazer; `quest_amounts` na migration
  `0008` (`src/data/migrations/0008_quest_amounts.ts`); `AmountRepository`; a escrita da quantidade entra na mesma
  transação da conclusão em `CompletionRepository.complete` e `undo` (`src/data/repositories/CompletionRepository.ts:49`
  e `:149`); o backup ganhou a tabela e o passo 7 → 8 (`src/data/backup/upgrade.ts:16`).
- `NumberField` (`src/ui/components/NumberField.tsx`) só aceita inteiros (`parseWholeNumber`,
  `src/ui/numberText.ts:2`).
- `Sheet` (`src/ui/components/Sheet.tsx`) não trata o teclado. `Screen` já tem `avoidKeyboard`
  (`src/ui/components/Screen.tsx:34`).
- A tela da quest (`app/quest/[questId]/index.tsx`) carrega o dia por `useQuestDetail`
  (`src/features/quest/useQuestDetail.ts:37`) e escreve por `useQuestDetailActions`, que reaproveita
  `useQuestActions` da Hoje (`src/features/quest/useQuestDetailActions.ts:54`).
- A última migration é a `0009_phase_shown`; a próxima livre é a `0010`. `CURRENT_SCHEMA_VERSION` do backup é o
  maior número de migration (`src/data/backup/schema.ts:25`), então sobe para 10 sozinho.

**Objetivos.**

1. Registrar a sessão do dia na tela da quest: tempo (min) e velocidade (km/h) com a distância calculada, ou só a
   distância (km).
2. Regra no motor: o registro conta se atinge o tempo ou a distância da meta do dia.
3. Salvar um registro que conta conclui a quest com o XP normal; abaixo da meta, só grava; abaixo da meta numa quest
   já feita, desfaz a conclusão.
4. Tabela `quest_sessions` (migration `0010`), repositório e backup no formato 10 com o passo 9 → 10.
5. Campo numérico com decimais, que aceita vírgula e ponto.

**Fora do escopo.** O "Fora do corte" da spec (inclinação, leitura da esteira pelo Apple Health, natação e halteres,
calorias). Também fica fora desta fatia: mostrar o registro no card da Hoje, no histórico da quest e na revisão
semanal (SL-Q6); apagar um registro sem desfazer a conclusão; registro em outras quests de exercício.

**Corte mínimo.** Uma folha de registro aberta pela tela da quest. Quem não quiser registrar continua concluindo com
um toque. Com isso, no dia seguinte você já registra "2 km" e vê a esteira contar como feita.

**Camadas.** `engine` · `data` · `ui` · `app`/`features` · `i18n`. `health` não muda. `assets` não muda (a cena
`treadmill` continua pendente pela fatia 1, MT-P1).

**Expo Go.** Roda. `TextInput`, `KeyboardAvoidingView` e o teclado `decimal-pad` são do React Native. Nenhuma
dependência nova.

**Dependências.** `exercise-modality-treadmill` (fatia 1): `test` = done, `review` em `in-progress` só pelo gate de
commits do orquestrador (`docs/features/exercise-modality-treadmill/STATE.md`). Ela deixou `SessionGoal`,
`DayQuest.session`, `sessionDistanceKm`, `weekSession`, a quest `treadmill` e o `NumberField`.

**Muda regra do motor?** Sim. A regra central (SL-R1) tem origem no PRODUCT-SPEC. A tolerância de distância (SL-R3),
as faixas de digitação (SL-R4) e o desfazer que apaga o registro (SL-R10) não têm origem e entram como provisórios
(SL-Q2 a SL-Q4).

#### 1.1 Fontes lidas

- `specs/exercise-modality-treadmill.md` inteira.
- `docs/PRODUCT-SPEC.md` § Catálogo (quests de tempo com um toque; quests de quantidade, parcial sem XP), § Progressão
  semanal › Esteira, § Recursos extras (modo dia difícil: a mínima conta com metade do XP), § XP.
- `docs/KNOWLEDGE-BASE.md` KB-4 (versão mínima nas semanas 1 a 3).
- `AGENTS.md`, `docs/feature-analysis-guide.md`, `.claude/cycle-policy.md`, `.context/cycle-night.md`.
- `docs/features/exercise-modality-treadmill/` (plano, com o esboço da fatia 2, e `STATE.md`).
- `docs/features/quantity-progress/STATE.md` (padrão de registro parcial e migration).
- `docs/SCREENS.md` (linha `QuestDetail` e a tabela "Telas e variações propostas em 2026-11-16, ainda sem artboard",
  que lista o registro da esteira sem artboard, padrão "pergunta; card de quest").
- `docs/PENDING.md` (itens de backup antes de migration da `0007` e da `0008`, usados como molde).

**Referências não lidas:** nenhuma. Não há artboard nem print para a folha de registro.

### 2. Dados (SQLite)

#### 2.1 Tabela nova `quest_sessions`

Uma linha por programa, quest e dia, no molde de `quest_amounts`.

| Coluna | Tipo | Default | NULL? | Por quê |
|--------|------|---------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | não | chave do backup (`key: "id"`) |
| `program_id` | `INTEGER` | | não | `REFERENCES programs(id) ON DELETE CASCADE`, como `quest_amounts` |
| `quest_id` | `TEXT` | | não | só `treadmill` hoje; a tabela serve para outras quests de sessão depois |
| `date` | `TEXT` | | não | `YYYY-MM-DD` |
| `minutes` | `INTEGER` | | sim | tempo, em minutos inteiros; nulo no registro só de distância |
| `speed_deci_kmh` | `INTEGER` | | sim | velocidade em décimos de km/h (4,5 → 45); nulo no registro só de distância |
| `distance_m` | `INTEGER` | | sim | distância em metros (2 km → 2000); nulo no registro de tempo e velocidade |
| `updated_at` | `TEXT` | | não | instante ISO da última gravação |

Restrições: `UNIQUE (program_id, quest_id, date)` e um `CHECK` com as duas formas válidas (tempo e velocidade sem
distância, ou só distância). Índice `quest_sessions_program_date (program_id, date)`, para `listOn`.

Nomes considerados: `speed_deci_kmh` ou `speed_tenths_kmh`; `distance_m` ou `distance_meters`. Fica o par do esboço
da fatia 1 (`speed_deci_kmh`, `distance_m`), curto e com a unidade no nome. Inteiros pelo mesmo motivo de
`amount_milli` (`src/data/mappers/amountMapper.ts:4`): o backup guarda números exatos, sem ponto flutuante.

A distância do registro de tempo e velocidade não é gravada: o motor calcula (SL-D4).

#### 2.2 Migration

`src/data/migrations/0010_quest_sessions.ts` (SQL em 10.2) e a entrada em `src/data/migrations/index.ts`. Ela só
cria a tabela e o índice; não reescreve dado. Mesmo assim, a regra do repo pede backup antes de toda migration
(SL-P1), e um backup exportado pela versão nova não abre num app anterior (`BACKUP_FROM_NEWER_APP`,
`src/data/backup/parse.ts:40`).

#### 2.3 Dados existentes

- **Programa em andamento:** continua igual. Nenhuma linha muda; conclusões, XP, streaks e Dia N não são tocados. Sem
  registro, a esteira se comporta como hoje.
- **Desfazer:** `CompletionRepository.undo` passa a apagar o registro do dia da quest (SL-R10). Para as outras
  quests o `DELETE` não encontra linha.
- **Ciclo novo e troca de quest:** o registro fica preso ao `program_id`; apagar o programa leva os registros
  (`ON DELETE CASCADE`, com `PRAGMA foreign_keys = ON` em `src/data/openDatabase.ts:12`). Uma quest trocada no meio
  do programa deixa os registros dos dias em que estava no plano; nada os lê.
- **Backup:** sobe para o formato 10. A tabela `quest_sessions` entra em `BACKUP_TABLES` entre `quest_amounts` e
  `xp_ledger`. O passo `9` em `BACKUP_UPGRADES` acrescenta `quest_sessions: []`, então arquivos dos formatos 6 a 9
  continuam importando, sem registros. Um arquivo do formato 10 aberto no app anterior é recusado com
  `BACKUP_FROM_NEWER_APP`, que já tem texto nos dois idiomas.
- **Reversão do app depois da 0010:** `runMigrations` só roda migrations acima do `user_version`
  (`src/data/db.ts:16`), então um app anterior abre um banco na versão 10 sem erro e ignora a tabela. O que se perde
  nesse caso: os registros não entram no backup exportado pelo app anterior.
- **Dado sensível:** tempo, velocidade e distância de treino ficam no aparelho e no backup que você exporta. Nada vai
  para log. As fixtures usam valores fictícios.

### 3. Contrato: tipos do motor

Tipos novos (texto completo em 10.1):

- `SessionEntry`: união `{ kind: "time_speed"; minutes; speedKmh }` | `{ kind: "distance"; distanceKm }`.
- `SessionRecord`: `{ questId; date; entry: SessionEntry }`.
- `SessionLogView`: `{ entry; distanceKm; met }`, o que a tela da quest mostra do registro.
- `QuestDetail.sessionLog: SessionLogView | null`.
- `InvalidProgressInputField` ganha `"session"`.

Funções públicas novas (em `src/engine/progression/session.ts`, exportadas pelo `index.ts` da pasta):

```ts
export function sessionEntryDistanceKm(entry: SessionEntry): number;
export function sessionGoalDistanceKm(goal: SessionGoal): number;
export function sessionMeetsGoal(goal: SessionGoal, entry: SessionEntry): boolean;
export function isSessionFieldValid(field: SessionLogField, value: number | null): boolean;
export function isSessionEntryValid(entry: SessionEntry): boolean;
export function planSessionLog(input: SessionLogInput): SessionLogChange;
export function sessionLogView(dayQuest: DayQuest | null, date: LocalDate, sessions: readonly SessionRecord[]): SessionLogView | null;
```

Alterada: `questDetail` (`src/engine/insight/quest.ts:53`) aceita `sessions?: readonly SessionRecord[]` em
`QuestDetailInput` e devolve `sessionLog`.

**Quem quebra** (`rg` pelos nomes):

| Mudança | Usos que precisam de ajuste |
|---------|-----------------------------|
| `QuestDetail.sessionLog` | `questDetail` (`insight/quest.ts:76`); testes que comparam o `QuestDetail` inteiro em `questScreens.test.ts` (acrescentar `sessionLog: null`) |
| `QuestDetailInput.sessions` opcional | ninguém; `useQuestDetail.ts:56` passa a enviar |
| `InvalidProgressInputField` com `"session"` | só o tipo; a mensagem `errors.INVALID_PROGRESS_INPUT` já existe (`src/i18n/pt-BR.ts:1553`) |

`BoardQuest`, `DayQuest`, `buildDayBoard`, `planCompletion`, `planUndo` e `reviewWeek` não mudam.

### 4. Motor (`src/engine`)

#### 4.1 Regras

| Id | Regra | Origem | Constante | Teste |
|----|-------|--------|-----------|-------|
| SL-R1 | O registro conta se os minutos atingem os da meta do dia **ou** se a distância atinge a da meta. No registro de tempo e velocidade, a distância é minutos × km/h ÷ 60; no registro só de distância, só a distância vale | PRODUCT-SPEC § Progressão › Esteira; spec, corte mínimo e sinal de pronto | `MINUTES_PER_HOUR` | `sessionLog.test.ts`: "SL-R1: 2 km com meta de 15 min a 4,5 km/h conta"; "SL-R1: 15 min a 3,0 km/h conta pelo tempo"; "SL-R1: 12 min a 6,0 km/h (1,2 km) conta pela distância"; "SL-R1: 12 min a 5,0 km/h (1,0 km) não conta"; "SL-R1: 1,0 km só de distância não conta com meta de 15 min a 4,5 km/h" |
| SL-R2 | A meta comparada é a do dia (`DayQuest.session`): a versão mínima nas semanas 1 a 3 e em dia difícil, a sessão da semana nos outros dias | PRODUCT-SPEC § Esteira ("Versão mínima: 10 minutos na velocidade de partida") e § Recursos extras (dia difícil); KB-4 | sem constante nova | "SL-R2: semana 2, 10 min a 4,5 km/h conta"; "SL-R2: dia difícil na semana 8 aceita 0,75 km com meta cheia de 30 min" |
| SL-R3 | A distância da meta usada na comparação é a menor entre a exata e a arredondada para 0,1 km, que é a que a tela mostra | **Sem origem, provisória** (SL-Q2): evita que "≈ 1,1 km" na tela e 1,1 km digitado não contem | `SESSION_GOAL_DISTANCE_FACTOR = GOAL_DECIMAL_FACTOR` | "SL-R3: 1,1 km conta com meta de 1,125 km"; "SL-R3: 0,75 km conta com meta de 0,75 km (a tela mostra 0,8)"; "SL-R3: 1,09 km não conta com meta de 1,125 km" |
| SL-R4 | Faixas aceitas: minutos inteiros de 1 a 300; velocidade de 1,0 a 25,0 km/h com uma casa; distância de 0,1 a 50 km com até duas casas. Fora disso, `INVALID_PROGRESS_INPUT` com `field: "session"` | As duas formas vêm da spec (decisão de 2026-11-16). **Faixas sem origem, provisórias** (SL-Q3): proteção contra erro de digitação, como as faixas da B8 | `SESSION_LOG_MINUTES_MIN/MAX`, `SESSION_LOG_SPEED_KMH_MIN/MAX`, `SESSION_LOG_DISTANCE_KM_MIN/MAX`, `SESSION_LOG_SPEED_DECIMALS = 1`, `SESSION_LOG_DISTANCE_DECIMALS = 2` | "SL-R4: 0 min é inválido"; "SL-R4: 4,55 km/h é inválido"; "SL-R4: 2,35 km é válido"; "SL-R4: 50,01 km é inválido"; "SL-R4: planSessionLog com registro inválido lança INVALID_PROGRESS_INPUT" |
| SL-R5 | Salvar um registro: atinge a meta e a quest está a fazer (ou pulada) → conclui; atinge e já está feita → só troca o registro; abaixo da meta e a fazer → só grava; abaixo da meta e feita → desfaz a conclusão e o XP dela | Spec ("conta se cumpriu"); PRODUCT-SPEC § Quests de quantidade ("o parcial não vale XP"); padrão `planAmountChange` (`amount.ts:50`) | `SessionLogChange` | `planSessionLog`: "SL-R5: registro que conta conclui a quest a fazer"; "SL-R5: registro que conta numa quest feita só troca o registro"; "SL-R5: registro abaixo da meta numa quest a fazer só grava"; "SL-R5: registro abaixo da meta numa quest feita desfaz" |
| SL-R6 | O registro não vale XP próprio e não mexe na rampa. XP, streak, dia completo, marcos e a revisão semanal continuam contando as conclusões; passar da meta não acelera a progressão | PRODUCT-SPEC § XP ("cada quest concluída vale 25 XP"), § Revisão (taxa por conclusões agendadas) e § Quests de quantidade | sem constante | Garantido pelo contrato: `planCompletion`, `reviewWeek`, `questStreak` e `carriedGoal` não recebem registros. Sem teste novo; o `/review` confere que nenhum deles passou a ler `quest_sessions` |
| SL-R7 | Em dia difícil, a conclusão pelo registro é mínima (metade do XP), como pelo toque, mesmo que o registro passe da meta cheia | PRODUCT-SPEC § Recursos extras ("Cumprir a mínima conta como conclusão, com metade do XP") | `planCompletion` decide `minimal` como hoje | "SL-R7: dia difícil, registro de 30 min conclui e planCompletion marca minimal" |
| SL-R8 | Só dá para registrar em dia editável (hoje e ontem) e numa quest com meta de sessão agendada no dia | Padrão `requireEditableDay` (`progression/access.ts`), o mesmo de `planAmountChange`; SCREENS.md `QuestDetail` ("Concluir e Pular só em hoje e ontem") | sem constante | "SL-R8: anteontem lança o erro de dia não editável"; "SL-R8: quest sem meta de sessão lança INVALID_PROGRESS_INPUT quest" |
| SL-R9 | O toque único continua concluindo a esteira sem registro, valendo como meta do dia cumprida. O registro é opcional | PRODUCT-SPEC § Catálogo (quests de tempo concluídas com um toque) e "As outras quests de quantidade continuam com conclusão única"; SL-D1 | sem constante | Sem mudança no motor; conferido no `/test` (SL-T5) |
| SL-R10 | Desfazer a conclusão apaga o registro do dia | **Sem origem, provisória** (SL-Q4): você está dizendo que não fez; um registro que conta ao lado de uma quest a fazer seria contraditório | sem constante | `CompletionRepository.test.ts`: "SL-R10: undo sem sessão apaga o registro do dia" |

**Casos do sinal de pronto da spec**, com os números exatos:

- Meta 15 min a 4,5 km/h (semana 4 de quem estava parado). Distância exata 1,125 km; distância comparada
  min(1,125; 1,1) = 1,1 km. Registro de 2 km: 2 ≥ 1,1, conta.
- Semanas 1 a 3: meta 10 min a 4,5 km/h, distância exata 0,75 km, tela "≈ 0,8 km"; distância comparada
  min(0,75; 0,8) = 0,75. Registro de 0,75 km conta; 0,7 km não conta; 10 min a qualquer velocidade conta pelo tempo.

#### 4.2 Pureza e determinismo

- Todas as funções novas recebem dados e devolvem dados; nenhuma lê relógio. `planSessionLog` recebe `today` como
  `planAmountChange`.
- Comparações com `GOAL_ROUNDING_TOLERANCE` (`constants.ts:165`), como `reaches` em `amount.ts:44`: 12 min ×
  5,5 km/h ÷ 60 = 1,1 sai 1,0999… em ponto flutuante e precisa contar contra 1,1.
- Arredondamento da meta para 0,1 km: `Math.round(km × 10) / 10` (1,125 → 1,1; 0,75 → 0,8).
- Casas decimais: a velocidade vale se `velocidade × 10` está a menos de `GOAL_ROUNDING_TOLERANCE × 10` de um
  inteiro; a distância, com `× 100`. Os dois testes de SL-R4 cobrem isso.
- `sessionLogView` procura o registro por `questId` e `date`; com dois registros iguais (impossível pelo `UNIQUE`),
  vale o primeiro da lista.

#### 4.3 Catálogo

Sem mudança. A quest `treadmill` continua com `goal: { kind: "session" }`. Não há `AMOUNT_STEP_BY_QUEST` para ela.

#### 4.4 Erros

Nenhum código novo. Registro fora da faixa usa `INVALID_PROGRESS_INPUT` com `field: "session"` (o campo é só
detalhe interno; a mensagem é a que já existe). Na tela, os campos inválidos desligam o Salvar antes de chegar ao
motor, então o erro só aparece se algo escapar da validação da tela.

### 5. Telas (`app/` + `src/features`)

#### 5.1 Rotas

Nenhuma rota nova. `app/quest/[questId]/index.tsx` ganha o card "Sessão do dia" e a folha de registro. A Hoje não
muda: o toque continua concluindo, e tocar no card abre a tela da quest, onde fica o registro.

#### 5.2 Dados na tela

- `useQuestDetail` lê `new SessionRepository(db).listOn(program.id, date)` junto das quantidades e passa `sessions`
  para `questDetail`.
- `useQuestActions` ganha `logSession(questId, date, entry)`. Dentro do mesmo cadeado (`savingRef`), ele chama
  `planSessionLog` e, conforme o resultado: `complete` → `completeQuest` com `session: entry`; `undo` →
  `undoQuest` com `session: entry`; `set` → `SessionRepository.set`. `QuestSaved` ganha `{ kind: "session" }` para
  o `set`.
- `useQuestDetailActions` não muda de lógica: `complete` volta para a Hoje com o "+XP", e `session` e `undo` caem no
  `reload` que já existe (`useQuestDetailActions.ts:51`).
- `useSessionLogDraft` (novo, em `src/features/quest/`): estado do rascunho (modo, minutos, velocidade, distância),
  valor inicial e o que a folha mostra. A validade de cada campo vem de `isSessionFieldValid` e o "conta ou não" vem
  de `sessionMeetsGoal`; o hook só repassa.
- Escrita em mais de uma tabela (registro, conclusão, XP, pulo) roda na transação de `CompletionRepository`.

#### 5.3 Componentes e estados

**`src/ui/components/NumberField.tsx`** ganha duas props opcionais: `decimals` (padrão 0, o comportamento de hoje) e
`decimalSeparator` (padrão `"."`). Com `decimals > 0`:

- o campo guarda o texto digitado em estado local, para "4," não virar "4" no meio da digitação;
- aceita vírgula e ponto em qualquer idioma (o teclado do iPhone mostra o separador da região, que pode não ser o do
  idioma do app) e guarda só o primeiro separador;
- corta as casas além de `decimals` ("4,55" com uma casa vira "4,5");
- mostra o valor vindo de fora com o separador do idioma;
- usa `inputMode="decimal"` e `keyboardType="decimal-pad"`.

Os helpers puros vão para `src/ui/numberText.ts` (`sanitizeDecimalText`, `parseDecimal`, `formatDecimal`), com teste.

**`src/ui/components/Sheet.tsx`** ganha `avoidKeyboard` opcional: envolve a raiz num `KeyboardAvoidingView`
(`behavior="padding"` no iOS) e põe `keyboardShouldPersistTaps="handled"` no `ScrollView`. Sem a prop, nada muda.
É o mesmo desenho do `Screen` (`Screen.tsx:101`).

**`src/features/quest/SessionLogCard.tsx`** (novo): `Card` com `SectionLabel` "Sessão do dia". Com registro: o
registro em texto ("20 min a 6,0 km/h (≈ 2,0 km)" ou "2 km") e "Conta como feito" (`colors.success`) ou "Abaixo da
meta de 15 min a 4,5 km/h (≈ 1,1 km)" (`tone="muted"`). Sem registro: "Nada registrado. Concluir vale como a meta do
dia." Botão secundário "Registrar sessão" ou "Editar registro" quando o dia é editável.

**`src/features/quest/SessionLogSheet.tsx`** (novo): `Sheet` com `avoidKeyboard` e `dismissible={!saving}`.

| Bloco | Componente | Observação |
|-------|------------|------------|
| Título "Como foi a sessão?" e "Meta do dia: 15 min a 4,5 km/h (≈ 1,1 km)" | `AppText` | a meta usa `today.goal.session` |
| Alternância "Tempo e velocidade" / "Só a distância" | `SegmentBar` (`src/ui/components/SegmentBar.tsx`) | existe |
| Tempo (min) e velocidade (km/h) | dois `NumberField`, o segundo com `decimals={1}` | lado a lado não cabe no iPhone SE com unidade e dica; um embaixo do outro |
| Distância calculada "Distância: ≈ 1,5 km" | `AppText tone="muted"` | só no modo de tempo e velocidade, com os dois campos válidos |
| Distância (km) | `NumberField` com `decimals={2}` | só no outro modo |
| Veredito | `AppText` | ver tabela de estados |
| Salvar e Cancelar | `Button` e `Button variant="ghost"` | Salvar desligado sem registro válido ou durante a gravação |

Valor inicial da folha (SL-D11): o registro do dia, se houver, no modo dele; sem registro, o modo de tempo e
velocidade com a sessão do dia já preenchida (então, sem mudar nada, Salvar equivale a concluir). O modo de
distância abre vazio quando não há registro de distância.

Trocar de modo mantém o que foi digitado no outro, até fechar a folha.

Estados da folha:

| Estado | Veredito | Salvar |
|--------|----------|--------|
| Campo vazio ou fora da faixa | "Preencha os campos para ver se conta." Campo inválido fica vermelho depois do `onBlur` | desligado |
| Conta, quest a fazer | "Conta como feito: a quest é concluída ao salvar." | ligado |
| Conta, quest feita | "Conta como feito." | ligado |
| Não conta, quest a fazer | "Abaixo da meta: a quest continua a fazer." | ligado |
| Não conta, quest feita | "Abaixo da meta: ao salvar, a quest volta para a fazer e o XP sai." (`tone="danger"`) | ligado |
| Salvando | campos e alternância desligados; Salvar com `loading` | desligado |
| Erro ao gravar | a folha fecha e a tela mostra `errors.<code>` como hoje (`index.tsx:236`) | |

Na tela da quest, o card aparece quando `quest.session !== null` e o status é `todo` ou `done`. Com a quest pulada, o
card some e fica só "Desfazer pulo", como hoje; o motor aceita registro numa quest pulada (SL-R5), mas a tela não
oferece esse caminho. Fora de hoje e ontem, o card mostra o registro sem botão.

Toque repetido: o cadeado de `useQuestActions` (`savingRef`) ignora o segundo Salvar, e o botão fica desligado com
`busy`.

Teclado e telas pequenas: a folha tem altura máxima de `SHEET_MAX_HEIGHT_RATIO` e já rola. Com `avoidKeyboard`, o
teclado empurra a folha. Conferir no iPhone SE (SL-T8) e no iPhone de verdade (SL-P3).

**Direção visual.** Sem artboard (`docs/SCREENS.md`, tabela de 2026-11-16). A folha segue a `SkipSheet` em título,
espaçamento e botões; os campos seguem a B8 da fatia 1. A skill `brainstorming` não foi usada: é um formulário curto
dentro de padrões que já existem, sem decisão de layout em aberto.

#### 5.4 i18n e acessibilidade

Chaves em 10.6. Cada `NumberField` tem `accessibilityLabel` com a unidade por extenso ("Velocidade, em quilômetros
por hora") e a dica da faixa no `accessibilityHint`. O botão do card tem `accessibilityLabel` com o nome da quest. A
`SegmentBar` já anuncia a seleção. O separador decimal mostrado vem de `common.decimalSeparator` ("," em pt-BR, "."
em en).

### 6. Saúde, notificações e privacidade

- Não lê nem escreve no Apple Health. A leitura do treino de esteira fica para a `native-healthkit`, pela spec.
- Lembretes não mudam: `requestReminderSync` já roda depois de toda escrita em `useQuestActions.ts:71`.
- Privacidade: tempo, velocidade e distância ficam no aparelho e no backup que você exporta.

### 7. Testes (Vitest)

Novos, nomeados pela regra:

- `src/engine/__tests__/sessionLog.test.ts` (novo): SL-R1, SL-R2, SL-R3, SL-R4, SL-R5, SL-R7, SL-R8; mais
  `sessionLogView` ("sem registro é null"; "registro de outro dia não aparece"; "met e distância calculada").
  Fixtures pelo `programBuilder`/`signalsBuilder` de `fixtures/builders.ts`, com a esteira no plano como nos testes
  `MT-R*` de `treadmill.test.ts`.
- `src/engine/__tests__/questScreens.test.ts`: "questDetail devolve o registro da esteira com met"; os literais de
  `QuestDetail` ganham `sessionLog: null`.
- `src/data/__tests__/migrations.test.ts`: "a 0010 cria a tabela quest_sessions com um registro por quest e dia";
  "o CHECK da 0010 recusa tempo sem velocidade e as duas formas juntas"; "aplica a 0010 sobre um banco na versão 9 com
  programa gravado sem mexer nele"; "apagar o programa leva os registros junto".
- `src/data/__tests__/SessionRepository.test.ts` (novo): `set` cria; `set` de novo troca sem criar outra linha e muda
  de forma (tempo e velocidade → distância); `listOn` só do dia e do programa; falha ao gravar lança
  `DB_WRITE_FAILED`; o mapper grava 4,5 km/h como 45 e 2,35 km como 2350 e lê de volta.
- `src/data/__tests__/CompletionRepository.test.ts`: "complete com sessão grava o registro na mesma transação";
  "segundo toque com sessão troca o registro e não duplica a conclusão"; "undo com sessão grava o registro abaixo da
  meta e apaga a conclusão"; "SL-R10: undo sem sessão apaga o registro do dia"; "complete sem sessão não toca o
  registro parcial".
- `src/data/__tests__/backupFormat.test.ts`: "a subida da versão 9 acrescenta a tabela de sessões vazia"; "um arquivo
  da versão 9 importa como versão atual, sem sessões"; "um arquivo da versão atual sem a tabela de sessões é
  recusado"; "sessão com tempo e distância juntos é recusada"; "velocidade fora da faixa é recusada"; "sessão de
  programa que não está no arquivo é recusada".
- `src/data/__tests__/BackupRepository.test.ts`: o backup de ida e volta leva o registro.
- `src/ui/__tests__/numberField.test.ts`: `parseDecimal("4,5")` e `parseDecimal("4.5")` dão 4,5; `"4,"` dá 4;
  `","` e `""` dão `null`; `sanitizeDecimalText("a4,5,5b", 1)` dá `"4,5"`; `sanitizeDecimalText("4,55", 1)` dá
  `"4,5"`; `formatDecimal(4.5, ",")` dá `"4,5"` e `formatDecimal(2, ",")` dá `"2"`.
- Paridade e `engineKeys.test.ts` pegam as chaves novas sem mudança no teste.

**Casos de referência Life Reset:** os arquivos `life-reset-run-{1,2}.ts` não existem (a fatia 1 e a
`weekly-availability` já registraram). Os casos em uso não têm esteira; nenhum muda.

#### 7.1 Testes existentes que mudam, e por quê

Nenhum teste é apagado ou afrouxado.

| Arquivo | Mudança | Por quê |
|---------|---------|---------|
| `src/data/__tests__/backupFixtures.ts` | `quest_sessions` com uma linha de cada forma | tabela nova no backup |
| `backupFormat.test.ts` (testes que listam tabelas ou contam colunas) | incluir `quest_sessions` | idem |
| `questScreens.test.ts` (comparações de `QuestDetail` com `toEqual`) | `sessionLog: null` | campo novo |
| `migrations.test.ts:54` "numera as migrations de 1 a n" | passa sozinho com a 0010 | conferir |

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`. Para ter a esteira no plano: questionário com B2 Nenhum,
B5 Esteira, B7 Caminhar na rua, B8 Parado (como no MT-T3 da fatia 1). Nas semanas 1 a 3, a meta do dia é
10 min a 4,5 km/h (≈ 0,8 km).

| Id | Fluxo | Como produzir | Esperado |
|----|-------|---------------|----------|
| SL-T1 | Registro só de distância que conta, na versão mínima | Dia 1, abrir a esteira pela Hoje, "Registrar sessão", "Só a distância", digitar 0,75 (pt-BR) ou 0.75 (en) | veredito "Conta como feito: a quest é concluída ao salvar."; Salvar volta para a Hoje com o "+XP"; a esteira está em Feitas; reabrir mostra "0,75 km" e "Conta como feito" |
| SL-T2 | Sinal de pronto da spec | semear `plan_weeks` e a data de início para a semana 4 com meta de 15 min a 4,5 km/h (como o MT-T9 da fatia 1); registrar 2 km | conta e conclui; a meta mostrada é "15 min a 4,5 km/h (≈ 1,1 km)" |
| SL-T3 | Abaixo da meta numa quest a fazer | modo de tempo e velocidade, 5 min a 4,5 | veredito "continua a fazer"; Salvar fica na tela da quest, card com "Abaixo da meta…"; a quest continua em A fazer na Hoje, sem XP |
| SL-T4 | Abaixo da meta numa quest feita | concluir pelo toque na Hoje; abrir a quest; registrar 5 min a 4,5 | aviso em vermelho "volta para a fazer e o XP sai"; ao salvar, status a fazer e o XP do cabeçalho cai o mesmo valor que subiu na conclusão |
| SL-T5 | Toque único sem registro | tocar o check da esteira na Hoje | conclui como hoje; na tela da quest, card "Nada registrado…" com "Registrar sessão" |
| SL-T6 | Desfazer apaga o registro | depois do SL-T1, "Desfazer" na tela da quest | status a fazer; card volta a "Nada registrado"; a folha reabre com 10 min a 4,5 km/h preenchidos |
| SL-T7 | Digitação decimal | na folha: "4,5" e "4.5" em pt-BR e en; "4,55" vira "4,5"; letras não entram; velocidade 30 e sair do campo; distância vazia | 30 fica vermelho com a dica "De 1 a 25 km/h"; vazio e inválido desligam Salvar; o texto mostrado usa "," em pt-BR e "." em en; `inputmode="decimal"` no DOM |
| SL-T8 | iPhone SE | folha aberta nos dois modos | título, alternância, campos, veredito e botões visíveis rolando; nada cortado |
| SL-T9 | Dia não editável | Hoje → dia anterior a ontem → tocar a esteira | o card mostra o registro (ou "Nada registrado") sem botão |
| SL-T10 | Toque duplo no Salvar | tocar Salvar duas vezes rápido no SL-T1 | uma conclusão só; XP sobe uma vez |
| SL-T11 | Backup com registro | depois do SL-T1, Ajustes → Exportar e depois Restaurar o mesmo arquivo, se o navegador permitir a escolha de arquivo; senão fica com o Vitest de ida e volta | o registro volta igual |

🔒 Só no iPhone (roteiro manual, SL-P2 e SL-P3): teclado `decimal-pad` com a vírgula da região; a folha sobe com o
teclado sem cobrir o Salvar; VoiceOver lendo "Velocidade, em quilômetros por hora" e a dica; a `0010` no SQLite
nativo.

### 9. Critérios de aceite (resumo para o `/test`)

- Registrar 2 km com meta de 15 min a 4,5 km/h conta como feito e conclui a quest com o XP normal.
- 0,75 km com meta de 10 min a 4,5 km/h conta; 0,7 km não conta; 10 min conta a qualquer velocidade.
- Registro que conta conclui; abaixo da meta só grava; abaixo da meta numa quest feita desfaz a conclusão e o XP.
- Em dia difícil, a conclusão pelo registro é mínima, com metade do XP.
- O toque único continua concluindo sem registro.
- Desfazer apaga o registro do dia.
- Velocidade e distância aceitam vírgula e ponto nos dois idiomas; fora da faixa desliga o Salvar.
- Só hoje e ontem aceitam registro.
- Backup no formato 10 leva o registro; arquivos do formato 9 importam sem registros; um arquivo do formato 10 no app
  anterior é recusado com `BACKUP_FROM_NEWER_APP`.
- Programa em andamento abre igual depois da `0010`.

## Decisões adotadas sem perguntar

| Id | Decisão | Alternativa | Por quê |
|----|---------|-------------|---------|
| SL-D1 | O toque único na Hoje continua concluindo; o registro fica na tela da quest, num card "Sessão do dia" que abre a folha | o check da esteira abrir a folha (dois toques sempre); botão novo no `QuestCard` | o PRODUCT-SPEC mantém as quests de tempo com um toque; `QuestCard` e `ChainCard` são compartilhados por todas as quests; a spec aceita "no card ou na tela da quest"; tocar no card já abre a tela da quest |
| SL-D2 | Tabela própria `quest_sessions` | reaproveitar `quest_amounts` | o registro tem duas formas e três valores; `quest_amounts` guarda um número |
| SL-D3 | Valores inteiros no banco: minutos, décimos de km/h, metros | `REAL` | backup sem ponto flutuante, como `amount_milli` |
| SL-D4 | A forma do registro sai de quais colunas estão preenchidas, garantida por `CHECK`; a distância do registro de tempo e velocidade não é gravada | coluna `mode`; gravar a distância calculada | menos estado; uma linha não consegue ter tempo e distância que discordam |
| SL-D5 | Distância comparada = menor entre a exata e a mostrada (SL-R3) | só a exata; só a arredondada | só a exata: "≈ 1,1 km" na tela e 1,1 digitado não contariam. Só a arredondada: 0,75 km exatos não contariam contra "≈ 0,8" |
| SL-D6 | Desfazer apaga o registro do dia (SL-R10) | manter o registro | a folha reabre limpa e não sobra um registro que conta ao lado de uma quest a fazer |
| SL-D7 | O toque que conclui sem registro não mexe num registro abaixo da meta já gravado | apagar o registro | o toque é a sua declaração de que fez; apagar o que você digitou sem avisar surpreende mais |
| SL-D8 | `NumberField` ganha `decimals` e `decimalSeparator`; aceita vírgula e ponto nos dois idiomas; separador mostrado por `common.decimalSeparator` | componente novo `DecimalField`; separador por `Intl.NumberFormat().formatToParts` | um campo só para a B8 e a folha; a chave de i18n é testável e não depende do suporte de `Intl` do Hermes |
| SL-D9 | `Sheet` ganha `avoidKeyboard` | `KeyboardAvoidingView` dentro da folha nova | mesmo padrão do `Screen`; sem a prop nada muda |
| SL-D10 | O registro aparece só na tela da quest; card da Hoje, histórico e revisão não mudam | mostrar o registro no card da Hoje | fora do corte mínimo e sem artboard; vira SL-Q6 |
| SL-D11 | A folha abre com o registro do dia ou, sem registro, com a sessão do dia no modo de tempo e velocidade | abrir vazia | um toque em Salvar equivale a "fiz a meta"; ajustar é mudar um número |
| SL-D12 | O veredito na folha é calculado ao vivo pelo motor (`sessionMeetsGoal`) | só mostrar depois de salvar | o desfazer por registro abaixo da meta precisa de aviso antes |
| SL-D13 | O backup valida a forma da linha com um `rowCheck` por tabela em `BackupTableSpec` | só o `CHECK` do SQLite | sem o `rowCheck`, um arquivo editado à mão falharia no meio da restauração com `DB_WRITE_FAILED`; com ele, falha antes com `BACKUP_INVALID` |
| SL-D14 | Card de registro só com a quest a fazer ou feita; pulada mostra só "Desfazer pulo" | registrar numa quest pulada | menos estados na tela; o motor aceita, para o caso aparecer depois |

## Etapa 2. Blueprint técnico

Ordem: engine → data → ui → app → i18n. `health` não muda.

### 10.1 Tipos (`src/engine/types.ts`)

```ts
/** What was done in a session: time and speed, with the distance derived, or the distance alone. */
export type SessionEntry =
  | { kind: "time_speed"; minutes: number; speedKmh: number }
  | { kind: "distance"; distanceKm: number };

export const SESSION_ENTRY_KINDS = ["time_speed", "distance"] as const;
export type SessionEntryKind = (typeof SESSION_ENTRY_KINDS)[number];

/** Session recorded by hand for a quest on a day. */
export interface SessionRecord {
  questId: QuestId;
  date: LocalDate;
  entry: SessionEntry;
}

/** The day's record of a session quest, as the quest screen shows it. */
export interface SessionLogView {
  entry: SessionEntry;
  /** Exact distance in km: typed, or derived from time and speed. */
  distanceKm: number;
  /** The record reaches the time or the distance of the day's session. */
  met: boolean;
}

export interface QuestDetail {
  // ...campos atuais
  /** The session recorded on the date; null without a record or for quests without a session goal. */
  sessionLog: SessionLogView | null;
}
```

`src/engine/errors.ts`: `InvalidProgressInputField` ganha `| "session"`.

### 10.2 Constantes (`src/engine/constants.ts`, perto das da esteira)

```ts
// Typing sanity ranges for a session record, not training advice. Provisional, without a source.
export const SESSION_LOG_MINUTES_MIN = 1;
export const SESSION_LOG_MINUTES_MAX = 300;
export const SESSION_LOG_SPEED_KMH_MIN = 1;
export const SESSION_LOG_SPEED_KMH_MAX = 25;
export const SESSION_LOG_SPEED_DECIMALS = 1;
export const SESSION_LOG_DISTANCE_KM_MIN = 0.1;
export const SESSION_LOG_DISTANCE_KM_MAX = 50;
export const SESSION_LOG_DISTANCE_DECIMALS = 2;
// The screens show the goal distance to 0.1 km; typing that number must count. Provisional.
export const SESSION_GOAL_DISTANCE_FACTOR = GOAL_DECIMAL_FACTOR;
```

### 10.3 Motor (`src/engine/progression/session.ts`, novo)

```ts
export type SessionLogField = "minutes" | "speedKmh" | "distanceKm";

export interface SessionLogInput extends ProgramState {
  questId: QuestId;
  date: LocalDate;
  today: LocalDate;
  /** Energy checked in on `date`: a difficult day asks for the minimal session. */
  energy: Energy | null;
  completions: readonly CompletionRecord[];
  entry: SessionEntry;
}

/** complete: the record reaches the goal of a quest to do. undo: it falls short on a done quest. set: only the record changes. */
export type SessionLogChange = { kind: "complete" } | { kind: "undo" } | { kind: "set" };

export function sessionEntryDistanceKm(entry: SessionEntry): number {
  return entry.kind === "distance" ? entry.distanceKm : (entry.minutes * entry.speedKmh) / MINUTES_PER_HOUR;
}

export function sessionGoalDistanceKm(goal: SessionGoal): number {
  const exact = sessionDistanceKm(goal);
  const shown = Math.round(exact * SESSION_GOAL_DISTANCE_FACTOR) / SESSION_GOAL_DISTANCE_FACTOR;
  return Math.min(exact, shown);
}

export function sessionMeetsGoal(goal: SessionGoal, entry: SessionEntry): boolean {
  if (entry.kind === "time_speed" && entry.minutes + GOAL_ROUNDING_TOLERANCE >= goal.minutes) return true;
  return sessionEntryDistanceKm(entry) + GOAL_ROUNDING_TOLERANCE >= sessionGoalDistanceKm(goal);
}

function hasDecimals(value: number, decimals: number): boolean { /* |v·10^d − round(v·10^d)| ≤ tolerância */ }

export function isSessionFieldValid(field: SessionLogField, value: number | null): boolean {
  // null → false; minutes: inteiro na faixa; speedKmh: faixa + 1 casa; distanceKm: faixa + 2 casas
}

export function isSessionEntryValid(entry: SessionEntry): boolean {
  return entry.kind === "distance"
    ? isSessionFieldValid("distanceKm", entry.distanceKm)
    : isSessionFieldValid("minutes", entry.minutes) && isSessionFieldValid("speedKmh", entry.speedKmh);
}

export function planSessionLog(input: SessionLogInput): SessionLogChange {
  requireEditableDay(input.program, input.today, input.date);
  if (!isSessionEntryValid(input.entry)) throw invalidProgress("session");
  const dayQuest = questsForDay(input).find((quest) => quest.questId === input.questId);
  if (!dayQuest || dayQuest.session === null) throw invalidProgress("quest");
  const met = sessionMeetsGoal(dayQuest.session, input.entry);
  const done = isDoneOn(input.completions, input.questId, input.date);
  if (met) return done ? { kind: "set" } : { kind: "complete" };
  return done ? { kind: "undo" } : { kind: "set" };
}

export function sessionLogView(
  dayQuest: DayQuest | null,
  date: LocalDate,
  sessions: readonly SessionRecord[],
): SessionLogView | null {
  if (!dayQuest || dayQuest.session === null) return null;
  const record = sessions.find((candidate) => candidate.questId === dayQuest.questId && candidate.date === date);
  if (!record) return null;
  return {
    entry: record.entry,
    distanceKm: sessionEntryDistanceKm(record.entry),
    met: sessionMeetsGoal(dayQuest.session, record.entry),
  };
}
```

`src/engine/progression/index.ts`: exportar as funções e tipos acima.

`src/engine/insight/quest.ts`:

```diff
 export interface QuestDetailInput extends DayBoardInput {
   questId: QuestId;
   priorCompletions: number;
+  /** Sessions recorded on `date`. */
+  sessions?: readonly SessionRecord[];
 }
 ...
   return {
     questId: input.questId,
     ...
     recentMissed: recent.filter((entry) => entry.status === "missed").length,
+    sessionLog: sessionLogView(day, input.date, input.sessions ?? []),
   };
```

### 10.4 Dados

`src/data/migrations/0010_quest_sessions.ts`:

```ts
export const migration0010: Migration = {
  version: 10,
  name: "quest_sessions",
  up: (db) =>
    db.exec(`
      CREATE TABLE quest_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        minutes INTEGER,
        speed_deci_kmh INTEGER,
        distance_m INTEGER,
        updated_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date),
        CHECK (
          (minutes IS NOT NULL AND speed_deci_kmh IS NOT NULL AND distance_m IS NULL)
          OR (minutes IS NULL AND speed_deci_kmh IS NULL AND distance_m IS NOT NULL)
        )
      );
      CREATE INDEX quest_sessions_program_date ON quest_sessions (program_id, date);
    `),
};
```

`src/data/migrations/index.ts`: `import { migration0010 } from "./0010_quest_sessions";` e a entrada no fim de
`MIGRATIONS`.

`src/data/mappers/sessionMapper.ts` (novo):

```ts
export const SPEED_DECI_PER_KMH = 10;
export const METERS_PER_KM = 1000;

export interface SessionRow {
  quest_id: string;
  date: string;
  minutes: number | null;
  speed_deci_kmh: number | null;
  distance_m: number | null;
}

export function rowToSessionRecord(row: SessionRow): SessionRecord;
// minutes e speed_deci_kmh preenchidos → time_speed (speed / 10); senão distance (distance_m / 1000). O CHECK garante a forma.

export function sessionColumns(entry: SessionEntry): [number | null, number | null, number | null];
// time_speed → [minutes, round(speedKmh × 10), null]; distance → [null, null, round(distanceKm × 1000)]

export const UPSERT_SESSION = `INSERT INTO quest_sessions
    (program_id, quest_id, date, minutes, speed_deci_kmh, distance_m, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT (program_id, quest_id, date) DO UPDATE SET
    minutes = excluded.minutes, speed_deci_kmh = excluded.speed_deci_kmh,
    distance_m = excluded.distance_m, updated_at = excluded.updated_at`;

export const DELETE_SESSION = "DELETE FROM quest_sessions WHERE program_id = ? AND quest_id = ? AND date = ?";

export function sessionParams(
  input: { programId: number; questId: QuestId; date: LocalDate; entry: SessionEntry },
  updatedAt: string,
): SqlValue[];
```

`src/data/repositories/SessionRepository.ts` (novo, no molde do `AmountRepository`):

```ts
export interface SetSessionInput { programId: number; questId: QuestId; date: LocalDate; entry: SessionEntry }

export class SessionRepository {
  constructor(private readonly db: DbAdapter) {}
  /** Sessions recorded on a day of the program. */
  async listOn(programId: number, date: LocalDate): Promise<SessionRecord[]>;
  /** Writes the day's session of a quest, replacing the previous one. Throws DB_WRITE_FAILED. */
  async set(input: SetSessionInput, now: Date): Promise<void>;
}
```

`src/data/repositories/CompletionRepository.ts`:

```diff
 export interface CompleteQuestInput {
   ...
   amount?: number;
+  /** Session to record with the completion; without it, a record already there stays. */
+  session?: SessionEntry;
 }
 export interface UndoCompletionInput {
   ...
   amount?: number;
+  /** Session left after the undo; without it, the day's record goes with the completion. */
+  session?: SessionEntry;
 }
+
+// Written before the completion, like the amount, so the early returns still leave the record right.
+async function writeSession(tx, input, updatedAt, clearWhenAbsent: boolean): Promise<void> {
+  if (input.session) await tx.run(UPSERT_SESSION, sessionParams({ ...input, entry: input.session }, updatedAt));
+  else if (clearWhenAbsent) await tx.run(DELETE_SESSION, [input.programId, input.questId, input.date]);
+}
 ...
   async complete(input, now) {
       return await this.db.transaction(async (tx) => {
         await writeAmount(tx, input, createdAt);
+        await writeSession(tx, input, createdAt, false);
 ...
   async undo(input, now) {
       return await this.db.transaction(async (tx) => {
         await writeAmount(tx, input, now.toISOString());
+        await writeSession(tx, input, now.toISOString(), true);
```

Backup:

- `src/data/backup/schema.ts`: `"quest_sessions"` em `BACKUP_TABLE_NAMES` depois de `"quest_amounts"`; a entrada em
  `BACKUP_TABLES`:

  ```ts
  {
    name: "quest_sessions",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("quest_id", QUEST_ID),
      text("date", LOCAL_DATE),
      nullable(integer("minutes", { kind: "range", min: SESSION_LOG_MINUTES_MIN, max: SESSION_LOG_MINUTES_MAX })),
      nullable(integer("speed_deci_kmh", { kind: "range", min: 10, max: 250 })),   // derivado das constantes × 10
      nullable(integer("distance_m", { kind: "range", min: 100, max: 50000 })),    // derivado das constantes × 1000
      text("updated_at", INSTANT),
    ],
    rowCheck: isSessionRowShape,
  },
  ```

  As faixas em décimos e metros saem das constantes do motor multiplicadas por `SPEED_DECI_PER_KMH` e
  `METERS_PER_KM`, sem número solto. `BackupTableSpec` ganha `rowCheck?: (row: Record<string, unknown>) => boolean`.
- `src/data/backup/validate.ts`: `validateRow` recebe o `spec` e, depois das colunas, `if (spec.rowCheck &&
  !spec.rowCheck(row)) throw invalidBackup(path)`. `isSessionRowShape` mora em `sessionMapper.ts` e repete a regra
  do `CHECK`.
- `src/data/backup/upgrade.ts`: `9: (tables) => ({ ...tables, quest_sessions: [] })`.
- `BackupRepository` não muda: export e restore percorrem `BACKUP_TABLES` (`BackupRepository.ts:45`, `:61`, `:93`).

### 10.5 UI e telas

`src/ui/numberText.ts`:

```ts
/** Digits and the first "," or "." of what was typed, cut to `decimals` places. */
export function sanitizeDecimalText(text: string, decimals: number): string;
/** "4,5" and "4.5" read 4.5; empty or a lone separator is null. */
export function parseDecimal(text: string): number | null;
/** The value with `separator`, without trailing zeros. */
export function formatDecimal(value: number, separator: string): string;
```

`src/ui/components/NumberField.tsx`:

```diff
 export interface NumberFieldProps {
   ...
+  /** Decimal places accepted; 0 (default) keeps whole numbers. */
+  decimals?: number;
+  /** Separator shown in decimal values. Typing accepts "," and ".". */
+  decimalSeparator?: string;
 }
 ...
+  // A decimal field keeps the typed text: "4," must survive until the next digit.
+  const [text, setText] = useState(() => (value === null ? "" : formatDecimal(value, decimalSeparator)));
+  useEffect(() => { if (decimals > 0 && parseDecimal(text) !== value) setText(value === null ? "" : formatDecimal(value, decimalSeparator)); }, [value]);
   <TextInput
-    value={value === null ? "" : String(value)}
-    onChangeText={(text) => onChange(parseWholeNumber(text))}
-    inputMode="numeric"
-    keyboardType="number-pad"
+    value={decimals > 0 ? text : value === null ? "" : String(value)}
+    onChangeText={decimals > 0 ? changeDecimal : (typed) => onChange(parseWholeNumber(typed))}
+    inputMode={decimals > 0 ? "decimal" : "numeric"}
+    keyboardType={decimals > 0 ? "decimal-pad" : "number-pad"}
```

`src/ui/components/Sheet.tsx`: prop `avoidKeyboard?: boolean`; com ela, `KeyboardAvoidingView` com
`behavior={Platform.OS === "ios" ? "padding" : undefined}` em volta do `View` raiz, e
`keyboardShouldPersistTaps="handled"` no `ScrollView`.

`src/ui/index.ts`: nada novo para exportar (as funções novas de `numberText` entram junto das que já são
reexportadas, se forem usadas fora de `src/ui`).

`src/features/today/useQuestActions.ts`:

```diff
 export type QuestSaved =
   | { kind: "complete"; questId: QuestId; xp: number }
   | { kind: "undo" | "skip" | "unskip"; questId: QuestId }
-  | { kind: "amount"; questId: QuestId };
+  | { kind: "amount"; questId: QuestId }
+  /** Only the day's session record changed. */
+  | { kind: "session"; questId: QuestId };

 export interface QuestActions {
   ...
+  /** Records the day's session; a record that reaches the goal completes the quest, one that falls short undoes it. */
+  logSession(questId: QuestId, date: LocalDate, entry: SessionEntry): Promise<void>;
 }

-  async function completeQuest(context, questId, date, amount?: number)
+  async function completeQuest(context, questId, date, written: { amount?: number; session?: SessionEntry } = {})
     ...
-        amount,
+        amount: written.amount,
+        session: written.session,
   (o mesmo em undoQuest; changeAmount passa { amount: change.amount })

+  async function changeSession(context, questId, date, entry): Promise<QuestSaved> {
+    const { db, now, today, program, quests, weeks, completions } = context;
+    const energy = await new CheckinRepository(db).get(date);
+    const change = planSessionLog({ program, quests, weeks, questId, date, today, energy, completions, entry });
+    switch (change.kind) {
+      case "complete": return completeQuest(context, questId, date, { session: entry });
+      case "undo": return undoQuest(context, questId, date, { session: entry });
+      case "set":
+        await new SessionRepository(db).set({ programId: program.id, questId, date, entry }, now);
+        return { kind: "session", questId };
+    }
+  }
+  const logSession = (questId, date, entry) => run(questId, (context) => changeSession(context, questId, date, entry));
```

`src/features/quest/useQuestDetail.ts`: `new SessionRepository(db).listOn(program.id, date)` no `Promise.all` e
`sessions` no `questDetail`.

`src/features/quest/useSessionLogDraft.ts` (novo):

```ts
export interface SessionLogDraft {
  mode: SessionEntryKind;
  minutes: number | null;
  speedKmh: number | null;
  distanceKm: number | null;
  invalid: { minutes: boolean; speedKmh: boolean; distanceKm: boolean };
  /** The record the fields describe; null while a field is empty or out of range. */
  entry: SessionEntry | null;
  /** Derived distance of time and speed; null in distance mode or without both fields. */
  derivedDistanceKm: number | null;
  /** null while `entry` is null. */
  met: boolean | null;
  setMode(mode: SessionEntryKind): void;
  setField(field: SessionLogField, value: number | null): void;
  reset(): void;
}

export function useSessionLogDraft(goal: SessionGoal, logged: SessionEntry | null): SessionLogDraft;
```

`src/features/quest/SessionLogCard.tsx` e `src/features/quest/SessionLogSheet.tsx` (novos), como em 5.3. O texto do
registro sai de um helper em `useQuestDetailText` (`sessionEntry(entry)`): "time_speed" usa `today.goal.session`;
"distance" usa `quest.session.distanceOnly`.

`app/quest/[questId]/index.tsx`, em `QuestDay`:

```diff
+  const [sessionOpen, setSessionOpen] = useState(false);
+  const showSession = quest.session !== null && quest.status !== "skipped";
 ...
       <QuestDetailTiles ... />
+      {showSession && quest.session ? (
+        <SessionLogCard
+          questName={name}
+          goal={quest.session}
+          log={detail.sessionLog}
+          editable={editable}
+          disabled={busy}
+          onOpen={() => setSessionOpen(true)}
+        />
+      ) : null}
       <Card> {/* versão mínima */}
 ...
+      {quest.session ? (
+        <SessionLogSheet
+          visible={sessionOpen && editable && showSession}
+          goal={quest.session}
+          logged={detail.sessionLog?.entry ?? null}
+          done={quest.status === "done"}
+          saving={actions.isSaving}
+          onSave={(entry) => {
+            setSessionOpen(false);
+            void actions.logSession(quest.questId, date, entry);
+          }}
+          onClose={() => setSessionOpen(false)}
+        />
+      ) : null}
```

A folha fecha ao salvar (como a `SkipSheet`); o resultado aparece no card depois do `reload`, ou a tela volta para a
Hoje com o "+XP" quando conclui.

Árvore de arquivos:

```
src/engine/types.ts                         (alterado)
src/engine/errors.ts                        (alterado)
src/engine/constants.ts                     (alterado)
src/engine/progression/session.ts           (novo)
src/engine/progression/index.ts             (alterado)
src/engine/insight/quest.ts                 (alterado)
src/engine/__tests__/sessionLog.test.ts     (novo)
src/engine/__tests__/questScreens.test.ts   (alterado)
src/data/migrations/0010_quest_sessions.ts  (novo)
src/data/migrations/index.ts                (alterado)
src/data/mappers/sessionMapper.ts           (novo)
src/data/repositories/SessionRepository.ts  (novo)
src/data/repositories/CompletionRepository.ts (alterado)
src/data/backup/schema.ts                   (alterado)
src/data/backup/validate.ts                 (alterado)
src/data/backup/upgrade.ts                  (alterado)
src/data/__tests__/SessionRepository.test.ts (novo)
src/data/__tests__/migrations.test.ts       (alterado)
src/data/__tests__/CompletionRepository.test.ts (alterado)
src/data/__tests__/backupFormat.test.ts     (alterado)
src/data/__tests__/BackupRepository.test.ts (alterado)
src/data/__tests__/backupFixtures.ts        (alterado)
src/ui/numberText.ts                        (alterado)
src/ui/components/NumberField.tsx           (alterado)
src/ui/components/Sheet.tsx                 (alterado)
src/ui/__tests__/numberField.test.ts        (alterado)
src/features/today/useQuestActions.ts       (alterado)
src/features/quest/useQuestDetail.ts        (alterado)
src/features/quest/useQuestDetailText.ts    (alterado)
src/features/quest/useSessionLogDraft.ts    (novo)
src/features/quest/SessionLogCard.tsx       (novo)
src/features/quest/SessionLogSheet.tsx      (novo)
app/quest/[questId]/index.tsx               (alterado)
src/i18n/pt-BR.ts, src/i18n/en.ts           (alterados)
docs/SCREENS.md                             (linha QuestDetail e a tabela de 2026-11-16)
docs/PENDING.md                             (SL-P1 a SL-P3)
```

### 10.6 i18n (pela skill `/i18n-sync`)

```ts
// pt-BR
common: {
  decimalSeparator: ",",
},
quest: {
  session: {
    label: "Sessão do dia",
    empty: "Nada registrado. Concluir vale como a meta do dia.",
    distanceOnly: "{{distance, number(maximumFractionDigits: 2)}} km",
    met: "Conta como feito",
    short: "Abaixo da meta de {{goal}}",
    log: "Registrar sessão",
    edit: "Editar registro",
    logA11y: "Registrar sessão de {{quest}}",
    sheet: {
      title: "Como foi a sessão?",
      goal: "Meta do dia: {{goal}}",
      modesA11y: "Forma de registrar",
      modes: { time_speed: "Tempo e velocidade", distance: "Só a distância" },
      minutes: "Tempo",
      minutesUnit: "min",
      minutesA11y: "Tempo, em minutos",
      minutesHint: "De {{min}} a {{max}} min",
      speed: "Velocidade",
      speedUnit: "km/h",
      speedA11y: "Velocidade, em quilômetros por hora",
      speedHint: "De {{min, number}} a {{max, number}} km/h, com uma casa decimal",
      distance: "Distância",
      distanceUnit: "km",
      distanceA11y: "Distância, em quilômetros",
      distanceHint: "De {{min, number}} a {{max, number}} km",
      derived: "Distância: ≈ {{distance, number(maximumFractionDigits: 1)}} km",
      incomplete: "Preencha os campos para ver se conta.",
      willComplete: "Conta como feito: a quest é concluída ao salvar.",
      stillDone: "Conta como feito.",
      stillTodo: "Abaixo da meta: a quest continua a fazer.",
      willUndo: "Abaixo da meta: ao salvar, a quest volta para a fazer e o XP sai.",
      save: "Salvar",
      cancel: "Cancelar",
    },
  },
},

// en
common: {
  decimalSeparator: ".",
},
quest: {
  session: {
    label: "Session of the day",
    empty: "Nothing logged. Completing counts as the day's goal.",
    distanceOnly: "{{distance, number(maximumFractionDigits: 2)}} km",
    met: "Counts as done",
    short: "Below the {{goal}} goal",
    log: "Log session",
    edit: "Edit log",
    logA11y: "Log a {{quest}} session",
    sheet: {
      title: "How did the session go?",
      goal: "Goal for the day: {{goal}}",
      modesA11y: "How to log",
      modes: { time_speed: "Time and speed", distance: "Distance only" },
      minutes: "Time",
      minutesUnit: "min",
      minutesA11y: "Time, in minutes",
      minutesHint: "From {{min}} to {{max}} min",
      speed: "Speed",
      speedUnit: "km/h",
      speedA11y: "Speed, in kilometres per hour",
      speedHint: "From {{min, number}} to {{max, number}} km/h, one decimal place",
      distance: "Distance",
      distanceUnit: "km",
      distanceA11y: "Distance, in kilometres",
      distanceHint: "From {{min, number}} to {{max, number}} km",
      derived: "Distance: ≈ {{distance, number(maximumFractionDigits: 1)}} km",
      incomplete: "Fill in the fields to see whether it counts.",
      willComplete: "Counts as done: saving completes the quest.",
      stillDone: "Counts as done.",
      stillTodo: "Below the goal: the quest stays to do.",
      willUndo: "Below the goal: saving moves the quest back to do and takes the XP back.",
      save: "Save",
      cancel: "Cancel",
    },
  },
},
```

O `{{goal}}` recebe o texto de `today.goal.session`. Os limites das dicas vêm das constantes do motor.

### 10.7 Documentação

- `docs/SCREENS.md`: a linha `QuestDetail` ganha "card Sessão do dia e folha de registro (só na esteira)"; a linha
  `SessionLogSheet` entra na tabela de telas como folha da tela da quest; a linha de `exercise-modality-treadmill` na
  tabela de 2026-11-16 passa a dizer que o registro saiu na fatia 2, ainda sem artboard.
- `docs/PENDING.md`: SL-P1 a SL-P3.

### 10.8 Plano de commits (proposta para o `revisor-codigo`)

1. `feat(engine): treadmill session record counts by time or distance` (tipos, constantes, `session.ts`,
   `questDetail`, testes).
2. `feat(data): quest_sessions table and backup format 10` (migration, mapper, repositório, `CompletionRepository`,
   backup, testes).
3. `feat(ui): decimal number field and keyboard-aware sheet` (`numberText`, `NumberField`, `Sheet`, teste).
4. `feat(app): log the treadmill session on the quest screen` (hooks, card, folha, tela) junto de
   `feat(i18n)` se os gates exigirem as chaves no mesmo commit, como na fatia 1.
5. `feat(i18n): session log texts` (se separável).
6. `docs(docs): session log in screens and pending`.
7. `docs(features): treadmill-session-log`.

### 10.9 Pós-entrega e pendências manuais

| Id | Pendência | Quando |
|----|-----------|--------|
| SL-P1 | Exportar um backup antes de abrir a versão com a migration `0010`. A `0010` só cria a tabela, mas um backup exportado pela versão nova (formato 10) não abre no app anterior (`BACKUP_FROM_NEWER_APP`). Como: Ajustes → Exportar backup → salvar no Arquivos. Conferir: o arquivo aparece com a data do dia | antes de abrir no Expo Go a versão nova |
| SL-P2 | Abrir no Expo Go a versão com o registro: esperar a Hoje carregar sem erro de boot (a `0010` no SQLite nativo), abrir a esteira, registrar uma sessão, fechar o Expo Go por completo e reabrir. Conferir: o card mostra o mesmo registro | depois do merge |
| SL-P3 | Conferir no iPhone a folha: teclado `decimal-pad` com a vírgula da região, a folha subindo com o teclado sem cobrir o Salvar, VoiceOver lendo "Velocidade, em quilômetros por hora" e a dica | depois do `/test` |

Rollback: reverter os commits basta. O banco fica na versão 10 com a tabela `quest_sessions`, que o app anterior
ignora; os registros feitos nesse meio tempo não entram nos backups exportados pelo app anterior.

## Perguntas em aberto

Cada item traz a opção adotada nesta rodada.

1. **SL-Q1. O toque único continua concluindo a esteira?** A spec diz "você registra o que fez e a quest conta se
   cumpriu"; o PRODUCT-SPEC mantém as quests de tempo com um toque. **Adotado:** sim, o toque conclui valendo como a
   meta do dia, e o registro é opcional, na tela da quest (SL-D1). Alternativa: o check da esteira abre a folha
   preenchida com a meta, e concluir passa a pedir dois toques.
2. **SL-Q2. Tolerância de distância.** Sem origem. **Adotado:** a distância comparada é a menor entre a exata e a
   mostrada com 0,1 km (SL-R3), então digitar o número da tela sempre conta. Alternativa: só a distância exata, mais
   rígida (1,1 km não contaria contra 1,125 km). Proposta para o PRODUCT-SPEC § Esteira: "a distância da meta vale
   como a tela mostra, arredondada para 0,1 km".
3. **SL-Q3. Faixas de digitação.** **Adotado:** 1 a 300 min, 1,0 a 25,0 km/h com uma casa, 0,1 a 50 km com até duas
   casas. São limites contra erro de digitação, não regra de treino.
4. **SL-Q4. Desfazer apaga o registro?** Sem origem. **Adotado:** sim (SL-R10). Alternativa: manter o registro e
   deixar a quest a fazer.
5. **SL-Q5. Dia difícil com registro acima da meta cheia.** **Adotado:** a conclusão continua mínima, com metade do
   XP, como pelo toque (SL-R7). Alternativa: XP cheio quando o registro atinge a sessão da semana; mudaria
   `planCompletion` e a regra do modo dia difícil no PRODUCT-SPEC.
6. **SL-Q6. Mostrar o registro fora da tela da quest.** **Adotado:** não nesta fatia. Proposta: uma linha no card da
   Hoje ("Registrado: 2 km") e os registros no histórico da quest, quando houver artboard.
7. **SL-Q7. Status da spec.** Com esta fatia, o corte mínimo da spec fica entregue, exceto a cena `treadmill` (arte
   pendente, MT-P1). **Adotado:** este plano não mexe na spec. Recomendo que o `/spec --sync`, depois do `/test`
   desta fatia, marque a spec como entregue e mova o arquivo para `docs/features/exercise-modality-treadmill/spec.md`,
   com a cena registrada só em `docs/PENDING.md`.
