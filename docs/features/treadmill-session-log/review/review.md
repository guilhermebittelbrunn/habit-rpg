# Revisão: registro da sessão da esteira (`treadmill-session-log`)

Escopo: só o que a `treadmill-session-log` mudou, medido contra o snapshot `after-language-toggle-fix` (41 arquivos
antes desta revisão). As sete features empilhadas antes no mesmo working tree já foram revisadas e ficaram de fora.
Rodada autônoma do `/cycle`: nada foi commitado e nenhuma branch foi criada ou renomeada.

A busca de bugs foi feita à mão, lendo o diff da feature e os consumidores de cada símbolo alterado. A skill
`/code-review` lê o diff inteiro contra `main`, que aqui soma oito features, e por isso não foi usada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/exercise-shadows-journey-language-and-treadmill-log`, a partir de `main`; passa no regex |
| Por quê | a branch carrega oito features de camadas diferentes, então o `project` fica de fora. Substitui `feat/exercise-questions-shadows-journey-and-language-toggle`, proposta na revisão da `language-toggle-fix`. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `src/features/quest/SessionLogCard.tsx:32` (antes da correção): a linha de status do card olhava só `log.met` e
  ignorava se a quest estava feita. Dois casos davam texto contraditório:
  1. SL-D7. Um registro abaixo da meta fica gravado, você conclui com um toque e o card mostra "Abaixo da meta de …"
     ao lado da quest feita, sem dizer que a conclusão vale.
  2. Registro abaixo da meta cheia gravado como `set`, e depois o check-in de energia muda para baixa
     (`src/features/today/useCheckin.ts:29` regrava a energia do dia). A meta passa a ser a mínima, `met` vira
     `true` e o card diz "Conta como feito" com a quest ainda a fazer. O caso inverso (conclusão pela meta mínima e
     energia voltando ao normal) cai no caso 1.
  Ação: corrigido só na exibição, sem regra nova (ver "Correções aplicadas").

### 🟢 Sugestão / nit

- `src/features/quest/SessionLogSheet.tsx:102`: a folha se anunciava como "Registrar a sessão de …" também quando
  abria para editar um registro. Corrigido para usar `quest.session.editA11y` quando já há registro.
- Divergência do corte mínimo da spec `exercise-modality-treadmill`, registrada e não tratada como erro: o card da
  Hoje não mostra o registro (SL-D10, SL-Q6) e a cena `treadmill` continua sem arte. O resto do corte (registro por
  tempo e velocidade ou só distância, regra "conta pelo tempo ou pela distância da meta do dia") está entregue.

### ✅ OK

- Motor puro: `src/engine/progression/session.ts` não usa relógio, aleatoriedade nem import de fora do motor. Todo
  limite vem de `constants.ts` (`SESSION_LOG_*`, `SESSION_GOAL_DISTANCE_FACTOR`), e as faixas provisórias dizem isso
  no comentário, sem citar o fluxo. Erro de entrada lança `INVALID_PROGRESS_INPUT` com `field: "session"`.
- Regras SL-R1 a SL-R10 com origem no plano e teste nomeado pela regra em `src/engine/__tests__/sessionLog.test.ts`;
  SL-R10 em `CompletionRepository.test.ts`. SL-R6 confirmado por leitura: `planCompletion`, `reviewWeek`,
  `questStreak` e `carriedGoal` não recebem registro.
- Migration nova `0010_quest_sessions`, nenhuma existente editada: `git diff --stat main -- src/data/migrations`
  mostra só `index.ts` (2 linhas), e contra o snapshot entram só `index.ts` e o arquivo novo. A tabela tem
  `UNIQUE (program_id, quest_id, date)`, `CHECK` das duas formas exclusivas, `ON DELETE CASCADE` para `programs` e
  índice por programa e data. Só cria tabela, sem transformar dado; a pendência de backup está no `PENDING.md`.
- Transação: `CompletionRepository.complete` e `undo` gravam o registro dentro do mesmo `db.transaction`
  (`writeSession`, linhas 143 e 182). O `set` sozinho é uma escrita só. SQL com placeholder em todo lugar.
- Backup no formato 10: `quest_sessions` em `BACKUP_TABLE_NAMES` e `BACKUP_TABLES` entre `quest_amounts` e
  `xp_ledger`; faixas inteiras derivadas das constantes do motor; `rowCheck: isSessionRowShape` repete o `CHECK`; o
  passo `9` de `BACKUP_UPGRADES` acrescenta a tabela vazia; `CURRENT_SCHEMA_VERSION` sai das migrations. Testes de
  ida e volta e de recusa por forma e por faixa existem em `backupFormat.test.ts` e `BackupRepository.test.ts`.
- `NumberField` (B8): o caminho inteiro continua `inputMode="numeric"`, `keyboardType="number-pad"` e
  `parseWholeNumber`. O estado novo (`text`, `textValue`) só é lido quando `decimals > 0`.
- `Sheet`: o `KeyboardAvoidingView` nasce com `enabled={avoidKeyboard}` (padrão `false`) e
  `keyboardShouldPersistTaps` fica `undefined` sem a prop, então `SkipSheet`, `EnergySheet` e as outras folhas
  recebem um `View` equivalente ao de antes.
- Telas: a rota só compõe; a regra vem de `planSessionLog` e `sessionMeetsGoal`. O lock de `run()` em
  `useQuestActions` cobre o Salvar, e a folha fecha antes da gravação. `logSession` com `complete` sai da tela como o
  Concluir; com `set` ou `undo`, recarrega.
- i18n: chaves em pt-BR e en com a mesma estrutura; números pelo formatador `number` do i18next, com vírgula em
  pt-BR; `common.decimalSeparator` alimenta o campo. As traduções fazem sentido nos dois idiomas.
- a11y: botão do card com `accessibilityLabel` traduzido; campos com rótulo e dica; `SegmentBar` com nome de grupo;
  veredito com `accessibilityLiveRegion`.
- `docs/PENDING.md`: SL-P1 a SL-P3 seguem o formato da seção "Aberto". O aviso de backup (SL-P1) diz quando fazer,
  o caminho no app (Ajustes → Exportar backup → app Arquivos) e como conferir.

### 👁 Verificar no `/test`

- Card depois de concluir com um toque (SL-D7). Repro: na tela da esteira, registrar "5 min a 4,5 km/h" (fica a
  fazer), voltar, concluir a esteira com um toque na Hoje e reabrir a tela da quest. Esperado: "Abaixo da meta de …,
  mas a quest está feita" (en: "Below the goal of …, but the quest is done").
- Card com meta que muda pela energia. Repro: semana 4 ou depois, registrar abaixo da meta cheia e acima da mínima
  (por exemplo 0,8 km); na Hoje, mudar o check-in para energia baixa; reabrir a tela da quest. Esperado: "Atinge a
  meta do dia, mas a quest está a fazer".
- SL-T1 a SL-T11 do plano, nos dois viewports e nos dois idiomas (nenhum foi percorrido no `/develop`).
- `inputmode="decimal"` no DOM dos campos de velocidade e distância; o de tempo continua `numeric` (SL-T7).
- B8 continua inteiro. Repro: questionário até B8, digitar "1,75" na altura e ver "175".
- `SkipSheet` e `EnergySheet` abrem e fecham como antes. Repro: Hoje → pular uma quest; Hoje → selo de energia.
- Toque duplo no Salvar conclui uma vez só (SL-T10).
- A `0010` roda no `expo-sqlite` do navegador sobre um banco já na versão 9: a Hoje carrega sem erro de boot.
- Folha no iPhone SE (375 × 667) nos dois modos, com o Salvar alcançável (SL-T8).
- VoiceOver da folha ao editar: "Editar o registro de …".

## Correções aplicadas

- `src/features/quest/SessionLogCard.tsx`: prop nova `done`; a linha de status escolhe entre `met` (meta atingida e
  quest feita), `metTodo`, `short` e `shortDone`.
- `app/quest/[questId]/index.tsx`: passa `done={quest.status === "done"}` ao card.
- `src/i18n/pt-BR.ts` e `src/i18n/en.ts`: chaves `quest.session.metTodo` e `quest.session.shortDone`.
- `src/features/quest/SessionLogSheet.tsx`: `accessibilityLabel` da folha usa `editA11y` quando já há registro.

## Raio de impacto

- `QuestDetail.sessionLog` (campo novo, obrigatório): único produtor é `questDetail`; consumidor é a tela da quest.
  Os testes que montam `QuestDetail` passam por `questDetail`, então não há literal a atualizar.
- `CompleteQuestInput.session` e `UndoCompletionInput.session` (opcionais): `useQuestActions` é o único chamador. O
  `undo` sem `session` agora apaga o registro do dia de qualquer quest, o que para quest sem sessão é um `DELETE`
  sem efeito.
- `QuestSaved` ganhou `kind: "session"`: `useCompletionFeedback` e `useQuestDetailActions` tratam qualquer kind
  diferente de `complete` e `skip` como recarga, então não precisam mudar.
- `NumberField` (`decimals`, `decimalSeparator`), `Sheet` (`avoidKeyboard`) e `SegmentBar` (`accessibilityLabel`):
  props opcionais com padrão igual ao comportamento anterior; os outros usos não passam as props.
- `validateRow` mudou de assinatura (recebe o `BackupTableSpec`); é interno de `validate.ts`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Escolha do texto do card (`met`/`metTodo`/`short`/`shortDone`) | fora de escopo: telas não têm teste unitário na v1; vai para o `/test` |
| `useSessionLogDraft` sem teste próprio | fora de escopo pelo mesmo motivo; a validade e o `met` vêm do motor, que tem teste |
| SL-R9 (toque único continua concluindo) | aberta, como o plano previa; medir no `/test` (SL-T5) |

## Decisões em aberto

- SL-Q1 a SL-Q7 continuam como o plano adotou.
- SL-D7 mantido: o toque que conclui não apaga o registro abaixo da meta. A revisão só mudou o texto do card. Se o
  usuário preferir que o toque apague o registro, isso muda o `complete` e é decisão dele.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | 505 arquivos, nenhum erro, nenhuma correção |
| `pnpm typecheck` | `tsc --noEmit` sem erro |
| `pnpm test` | não rodado nesta etapa (é do `/test`); a correção não toca motor nem dados |

## Plano de commits

Só os arquivos desta feature; a execução separa o conteúdo pelo snapshot. Cada commit compila e passa nos testes com
os anteriores. A migration vai no commit de `data` que a usa, junto do backup, porque ela sobe
`CURRENT_SCHEMA_VERSION` para 10 e o import de arquivos da versão 9 precisa do passo `9` no mesmo commit. O `i18n`
vem antes do `app` porque as chaves do `t()` são tipadas (`src/i18n/i18next.d.ts`) e as telas novas não compilariam
sem elas.

1. `feat(engine): treadmill session log that counts by time or distance`
   `src/engine/types.ts`, `src/engine/errors.ts`, `src/engine/constants.ts`, `src/engine/progression/session.ts`,
   `src/engine/progression/index.ts`, `src/engine/insight/quest.ts`, `src/engine/__tests__/sessionLog.test.ts`,
   `src/engine/__tests__/questScreens.test.ts`
2. `feat(data): quest_sessions table, repository and backup format 10`
   `src/data/migrations/0010_quest_sessions.ts`, `src/data/migrations/index.ts`, `src/data/mappers/sessionMapper.ts`,
   `src/data/repositories/SessionRepository.ts`, `src/data/backup/schema.ts`, `src/data/backup/upgrade.ts`,
   `src/data/backup/validate.ts`, `src/data/__tests__/SessionRepository.test.ts`,
   `src/data/__tests__/migrations.test.ts`, `src/data/__tests__/backupFormat.test.ts`,
   `src/data/__tests__/BackupRepository.test.ts`, `src/data/__tests__/backupFixtures.ts`
3. `feat(data): write the session record with the completion and its undo`
   `src/data/repositories/CompletionRepository.ts`, `src/data/__tests__/CompletionRepository.test.ts`
4. `feat(ui): decimal input in NumberField`
   `src/ui/numberText.ts`, `src/ui/components/NumberField.tsx`, `src/ui/__tests__/numberField.test.ts`
5. `feat(ui): sheet that rises with the keyboard and named segment bar`
   `src/ui/components/Sheet.tsx`, `src/ui/components/SegmentBar.tsx`
6. `feat(i18n): treadmill session log texts`
   `src/i18n/pt-BR.ts`, `src/i18n/en.ts`
7. `feat(app): log the treadmill session from the quest actions`
   `src/features/today/useQuestActions.ts`
8. `feat(app): session card and log sheet on the quest screen`
   `src/features/quest/useQuestDetail.ts`, `src/features/quest/useQuestDetailText.ts`,
   `src/features/quest/useSessionLogDraft.ts`, `src/features/quest/SessionLogCard.tsx`,
   `src/features/quest/SessionLogSheet.tsx`, `app/quest/[questId]/index.tsx`
9. `docs(docs): treadmill session log screens and pending checks`
   `docs/SCREENS.md`, `docs/PENDING.md`
10. `docs(features): treadmill-session-log`
    `docs/features/treadmill-session-log/` (varrido: sem token, senha nem dado de saúde real; os valores de esteira
    são de exemplo)

Título de PR sugerido (se esta feature sair sozinha): `feat(app): log the treadmill session on the quest screen`.

Commits realizados: _(o orquestrador preenche)_
