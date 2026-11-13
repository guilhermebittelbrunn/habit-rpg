# Handoff do `/develop`: progresso parcial em quests de quantidade

Plano: [`analyze/plan.md`](../analyze/plan.md). Rodada autônoma do `/cycle`, sem perguntas ao usuário.
Nenhuma branch criada, nada commitado. O índice continua só com os 3 renames da auditoria
(`git diff --cached --stat` → 3 arquivos, 0 inserções).

## Blueprint → arquivos

| Camada | Arquivos |
|--------|----------|
| engine | `src/engine/constants.ts` (`AMOUNT_STEP_BY_QUEST`), `src/engine/types.ts` (`AmountRecord`, `QuestAmountView`, `BoardQuest.amount`), `src/engine/errors.ts` (campo `amount` em `InvalidProgressInputField`), `src/engine/progression/amount.ts` (novo: `amountStepOf`, `planAmountChange`, `amountView`), `src/engine/progression/board.ts` (`DayBoardInput.amounts?`), `src/engine/progression/index.ts` |
| engine, testes | `src/engine/__tests__/amount.test.ts` (novo, 18 testes), `src/engine/__tests__/dayBoard.test.ts` (6 testes novos) |
| data | `src/data/migrations/0008_quest_amounts.ts` (nova), `src/data/migrations/index.ts`, `src/data/mappers/amountMapper.ts` (novo), `src/data/repositories/AmountRepository.ts` (novo), `src/data/repositories/CompletionRepository.ts` (`amount?` em `complete` e `undo`), `src/data/backup/schema.ts`, `src/data/backup/upgrade.ts` (passo 7 → 8) |
| data, testes | `src/data/__tests__/AmountRepository.test.ts` (novo, 6 testes), `CompletionRepository.test.ts`, `migrations.test.ts`, `backupFormat.test.ts`, `BackupRepository.test.ts`, `backupFixtures.ts` |
| health | não muda |
| ui | `src/ui/icons/QuestIcons.tsx` (`MinusIcon`), `src/ui/components/QuestControls.tsx` (`QuestCardAmount`, `QuestAmountBar`, `QuestAmountControls`), `QuestCard.tsx` e `ChainCard.tsx` (prop `amount`), `ProgressBar.tsx` (rótulo opcional). `src/ui/index.ts` já reexporta `QuestControls` inteiro, então não mudou |
| app | `src/features/today/useQuestActions.ts` (`addAmount`, `removeAmount`, `undo` por passo na água, `QuestSaved` com `kind: "amount"`), `useTodayQuests.ts`, `useQuestText.ts` (`amountStep` e a linha de progresso), `TodayQuestList.tsx`, `src/features/quest/useQuestDetail.ts` |
| app, testes | `src/features/today/__tests__/questText.test.ts` (4 testes novos), `src/features/quest/__tests__/questDetailText.test.ts` (só `amount: null` no builder) |
| i18n | `src/i18n/pt-BR.ts` e `src/i18n/en.ts`: `today.quest.amountProgress`, `amountAdd`, `amountAddA11y`, `amountRemoveA11y`, `today.goal.milliliters_one/_other` |
| docs | `docs/SCREENS.md` (linha `TodayStates`), `AGENTS.md` (§ Design system: `QuestAmountBar`, `QuestAmountControls`, prop `amount`, `ProgressBar` sem rótulo) |

`app/(tabs)/today.tsx` e `app/quest/[questId]/index.tsx` não mudaram, como o plano previa.

## Regras do motor implementadas

Todas em `src/engine/__tests__/amount.test.ts`, com o nome da regra no `describe`.

| Regra | Constante | Teste |
|-------|-----------|-------|
| R1. Só a água tem passo, de 0,25 L | `AMOUNT_STEP_BY_QUEST` | "a água soma 0,25 L por toque e as outras quests não aceitam quantidade" |
| R2. Conclui no toque que bate a meta do dia | `GOAL_ROUNDING_TOLERANCE` | "oito toques de 0,25 L concluem a meta de 2 L"; "uma meta de 2,1 L pede nove toques" |
| R3. Parcial sem XP; a conclusão paga uma vez | `QUEST_XP` | "só o toque que bate a meta grava conclusão; o XP da quest sai uma vez" |
| R4. Um passo cumpre a versão mínima | `minimalVersion` da água, `MINIMAL_VERSION_WEEKS` | "na semana 1 um toque conclui a água"; "na semana 3 ainda basta um toque e na semana 4 não" |
| R5. Dia difícil depois da semana 3: um toque conclui como mínima | `MINIMAL_COMPLETION_XP_DIVISOR` via `planCompletion` | "em dia difícil na semana 4 um toque conclui como mínima" |
| R6. Tirar o último passo; abaixo da meta, a conclusão sai | `AMOUNT_STEP_BY_QUEST` | "tirar um toque de 2 L na meta de 2 L desfaz a conclusão"; "tirar com total 0 e quest feita desfaz a conclusão"; "tirar antes da meta só baixa o total, sem passar de zero" |
| R7. Só hoje e ontem | `EDITABLE_PAST_DAYS` | "antes do Dia 1 e anteontem a mudança é recusada com INVALID_PROGRESS_INPUT"; "ontem aceita somar" |
| R8. Somar em quest feita não muda nada | | "somar numa água já feita devolve unchanged" |
| R9. Quest fora do dia ou sem passo é recusada | | "somar em quest fora do dia ou sem incremento lança INVALID_PROGRESS_INPUT"; "total negativo ou que não é número é recusado" |
| QP-D6. Meta que cai com quantidade registrada | | dois testes em "meta que cai com quantidade já registrada" |

O quadro (`buildDayBoard`) tem 6 testes novos em `dayBoard.test.ts`, no `describe` "quantidade da água no
quadro (R1, R4)": meta de 0,25 L na semana 1, 2 L na semana 4, progresso limitado a 1, registro de outro dia
ignorado, `null` nas outras quests e quantidade que não muda o estado da quest.

## Schema

- Migration nova `0008_quest_amounts`: tabela `quest_amounts` (`id`, `program_id` com `ON DELETE CASCADE`,
  `quest_id`, `date`, `amount_milli INTEGER NOT NULL DEFAULT 0`, `updated_at`), `UNIQUE (program_id,
  quest_id, date)` e índice `quest_amounts_program_date`. Nenhuma migration antiga foi editada.
- Efeito no dado existente: nenhum. A migration só cria tabela e índice. O teste "aplica a 0008 sobre um
  banco na versão 7 com programa gravado sem mexer nele" compara as conclusões antes e depois.
- Backup no formato 8: `quest_amounts` entra em `BACKUP_TABLE_NAMES` e `BACKUP_TABLES` depois de `skips`;
  `BACKUP_UPGRADES[7]` acrescenta `quest_amounts: []`. Arquivos dos formatos 6 e 7 importam (testes "um
  arquivo da versão 7 importa como versão atual, sem quantidades", "backup da versão 7 importa sem quantidade
  parcial registrada" e os de versão 6, que agora também tiram a tabela nova do arquivo). `amount_milli`
  negativo, fracionário, texto ou nulo é `BACKUP_INVALID`.

## Códigos de erro

Nenhum código novo. A entrada inválida usa `INVALID_PROGRESS_INPUT`, que já tem `errors.INVALID_PROGRESS_INPUT`
nos dois idiomas. As 6 chaves de texto novas existem em pt-BR e en: `pnpm typecheck` passa (o `en.ts` é
tipado pelo `pt-BR.ts`) e o `parity.test.ts` passa dentro do `pnpm gates`.

## Desvios em relação ao plano

1. **`ProgressBar` com `accessibilityLabel` opcional.** O plano pedia a barra escondida do leitor de tela,
   mas o componente exigia rótulo. Sem rótulo, ela agora usa `hiddenFromAccessibility`. Os usos atuais
   continuam passando rótulo e não mudam.
2. **Botões "−" e "+250 ml" como `Pressable` próprio em `QuestControls.tsx`**, não `IconButton`. O
   `IconButton` não tem estado de carregando, e o plano pede o spinner no botão tocado. O visual reaproveita
   o preenchimento e a borda do check aberto, sem token novo. Como a ação só sabe a quest que está gravando,
   a `TodayQuestList` guarda qual dos dois botões foi tocado para pôr o spinner no certo.
3. **`useQuestDetail` também lê as quantidades.** O plano dizia que a tela da quest não mudava. Sem essa
   leitura, `QuestDetail.day.amount` sairia sempre com total 0, um dado errado mesmo sem aparecer na tela.
   É uma linha a mais no `Promise.all`; a tela continua igual.
4. **Campo `amount` em `InvalidProgressInputField`.** `planAmountChange` recusa total negativo ou `NaN` com
   `INVALID_PROGRESS_INPUT` e `field: "amount"`. O código de erro é o mesmo; só o detalhe é novo.
5. **`amountView(dayQuest, date, amounts)` filtra pela data** e é exportado. O plano filtrava só pela quest;
   o filtro por data evita que um registro de outro dia entre no quadro se alguém passar mais registros.
6. **Teste da 0007 ajustado.** "aplica a 0007 sobre um banco na versão 6…" rodava todas as migrations e
   esperava a versão 7. Passou a rodar `MIGRATIONS.slice(0, 7)`, que é o que ele quer provar. Nenhum teste
   foi afrouxado ou desligado.

Nenhuma decisão do plano pareceu errada a ponto de ser trocada.

## Decisões em aberto e bloqueios

Nenhum bloqueio. Continuam valendo as perguntas QP-Q1 a QP-Q6 do plano, todas com a opção adotada
implementada. Uma consequência de QP-D8 que o `/test` vai ver: na semana 1 da água, o aviso de resgate
"Fazer a versão mínima agora" conclui a água sem gravar quantidade, então o card fica "0 de 0,25 L · Feita".

## Validação

- `pnpm gates` (check + typecheck + test), última rodada: exit 0. Biome: "Checked 426 files … No fixes
  applied. Found 1 info." (o info é de `src/engine/questionnaire/upgrade.ts`, que esta tarefa não toca).
  Vitest: "Test Files 67 passed (67)", "Tests 1455 passed (1455)".
- `pnpm exec vitest run src/engine/__tests__/amount.test.ts` → 18 passed.
- `pnpm exec vitest run src/data/__tests__/AmountRepository.test.ts` → 6 passed.
- Bundle web: `expo start --web` na porta 8091 (a 8081 estava ocupada por um Expo de outro projeto, que não
  foi tocado). `entry.bundle` respondeu 200 com 5.928.653 bytes, "Web Bundled … (1394 modules)". O servidor
  foi encerrado no fim e a porta 8091 ficou livre (`lsof -ti tcp:8091` vazio).
- Smoke no navegador (só para desbloquear, sem screenshot salvo e sem valor de validação): questionário em
  en até a Hoje do Dia 1; o card mostrou "Minimal version: 0 of 0.25 L" e o botão "Add 250 ml to Drink
  water"; um toque levou a água para Done com "0.25 of 0.25 L Done"; o check "Undo completing Drink water"
  devolveu a água para To do com "0 of 0.25 L".

## A verificar no `/test`

Nada abaixo foi medido nesta etapa.

- F2 a F4 (semana 4, meta de 2 L): sete toques sem XP, o oitavo conclui com o XP normal; "−" aparece com
  total maior que 0 e some em 0; o check em Feitas volta a água para A fazer com "1,75 de 2 L" e o XP do topo
  cai. Repro: programa recuado 22 dias com as revisões das semanas 1 a 3, como no `/test` da `quest-detail`.
- F5: água em sequência por âncora com outra quest, no iPhone SE (375 × 667). A linha tem miniatura, nome,
  "−" e "+250 ml"; não medi se cabe sem cortar.
- F6 e F7: antes do Dia 1 e anteontem, barra e total sem botões; ontem aceita somar.
- F8: check-in de energia baixa na semana 4, um toque conclui como mínima ("Feita na versão mínima").
- F9: toques rápidos repetidos gravam uma vez cada; o spinner aparece no botão tocado.
- F10: exportar, apagar tudo e importar devolve o total parcial (no Vitest, "a quantidade parcial do dia
  volta igual pelo backup" passa; no navegador, a verificar).
- F11: na tela da quest, Desfazer da água concluída por toques volta o total para 0,25 L a menos.
- Leitor de tela: a barra fica escondida e o progresso é lido pela linha mono; os botões têm "Somar 250 ml em
  Beber água" e "Tirar 250 ml de Beber água".
- Posição dos controles: no lugar do check, embaixo à direita. No artboard `TodayStates` o "+250 ML" fica no
  canto de cima; a escolha segue o plano (5.3) e não mexe no selo de streak.

## Pendências manuais

Nenhuma nova além da QP-P1 do plano (abrir no Expo Go depois do merge para a `0008` rodar no SQLite nativo),
que o `/review` copia para `docs/PENDING.md`.
