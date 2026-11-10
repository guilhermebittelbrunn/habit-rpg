# Revisão: backup-settings (F7, Backup e ajustes)

Revisão feita em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Escopo: só o diff da F7. Os
arquivos que o épico e as F2 a F6 já tinham mudado foram comparados com `.context/checkpoints/07-reminders/files/`
(estado antes da F7); os outros, com o `HEAD`. Resultado: 21 arquivos do checkpoint alterados pela F7 (a lista do
handoff), mais o `docs/PENDING.md` desta revisão; 3 arquivos commitados alterados (`src/data/errors.ts`,
`src/features/app/useAppBootstrap.ts`, `src/ui/components/Button.tsx`) e 37 arquivos novos de código, mais os
artefatos da feature. Nada em `src/health`, `src/data/migrations`, `app/index.tsx`, `.gitignore` ou `specs/`.

Não rodei app, `agent-browser` nem a suíte. Os gates medidos aqui são `pnpm check` e `pnpm typecheck`.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/backup-settings`. A F7 toca engine, data, config, ui, app e i18n; com várias camadas a regra manda omitir o `project`. `app/feat/backup-settings` também passa, se preferir marcar a camada principal. |
| Base | A branch da F6 (`feat/reminders`), empilhada sobre as F5 a F2 e o épico. Se a F6 já estiver em `main` quando os commits forem feitos, sai de `main`. |
| Regex | `feat/backup-settings`: OK. `app/feat/backup-settings`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(app): add backup export and import, erase all and questionnaire retake`. Há remoto
(`origin`, GitHub); o push só acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `src/features/backup/EraseAllCard.tsx:29` a `:47` | A proteção contra toque duplo dependia de o "Cancelar" do passo 2 cair no lugar do "Sim, quero apagar" do passo 1. Os dois blocos de texto têm alturas diferentes: no 375, com 311 pt de largura útil e corpo de 15/22, `firstBody` ("Se você não exportou um backup, o histórico se perde.") ocupa duas linhas e `secondBody` ("Isto não dá para desfazer."), uma. O "Cancelar" subia uns 22 pt e o "Apagar definitivamente" começava uns 30 pt abaixo do topo do "Sim". Um segundo toque rápido no terço de baixo do "Sim" caía no botão final e apagava tudo. Em en acontece o mesmo. | Corrigido: o passo 2 repete o `firstBody` antes do `secondBody`. O bloco de texto do passo 2 fica pelo menos tão alto quanto o do passo 1, então o "Cancelar" começa no topo do "Sim" ou abaixo dele, e o botão final fica fora do alcance do segundo toque em qualquer quebra de linha. Nenhuma chave de i18n mudou. |
| `src/data/backup/validate.ts:55` a `:90` | O import aceitava qualquer item de semana com `questId` do catálogo (sem `days`, sem `frequency`, com chave a mais) e qualquer objeto em `anchor_times`. Um arquivo assim passava na validação, substituía tudo e deixava a Hoje sem conseguir montar o dia; os dados anteriores já teriam sido apagados. Isso contraria o D205 ("recusa tudo o que não reconhece"). | Corrigido: cada item tem as chaves exatas de `WeekItem` (`rampSteps` opcional, porque o mapper aceita semanas gravadas antes da rampa), `goal` número ou nulo, `frequency` inteiro de 0 a 7, `days` inteiros de 0 a 6, `flexible` booleano. `anchor_times` só aceita âncoras de `ANCHORS` com horário que `parseClock` lê. Os dois únicos escritores de `plan_weeks.items` (`ProgramRepository` pelo `plannedQuestToWeekItem` e `ReviewRepository` pelo `nextWeek.items`) gravam exatamente essas chaves. |

### 🟢 Sugestão

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `src/features/backup/useEraseAll.ts:30` | `advance` usava `setStep((current) => ...)`. Duas chamadas no mesmo render levavam de 0 a 2 e pulavam a primeira confirmação. | Corrigido: lê o `step` do render e não faz nada no passo 2. Cada confirmação pede o seu próprio render. |
| `src/data/backup/validate.ts:5` | Desvio 6 do handoff: `src/data` importa `isSupportedLanguage` de `src/i18n/languages.ts`. O arquivo só tem constantes e funções puras (não importa i18next), e o `AGENTS.md` não proíbe a direção. Mover a lista de idiomas mexeria em seis importadores; injetar a lista mudaria a assinatura de `parseBackup` e os testes. | Aceito, com menor raio: uma frase na linha "Backup" de § Dados do `AGENTS.md` registra a exceção e diz que é o único import de `src/i18n` em `src/data`. |
| `src/data/backup/schema.ts:151`, `:107`, `:126` | `quests_state.goal` só confere que `kind` é texto; `answers.payload` e `profiles.baseline` só conferem que são objetos. Os mappers fazem `JSON.parse` com cast. | Mantido. Os três vêm do próprio app; validar a união `PlanGoal` pediria uma lista de tipos de meta que o motor não exporta. Fica para o `/spec --sync` decidir se vale um `GOAL_KINDS` no motor. |
| `src/data/repositories/BackupRepository.ts:76` | As restrições `UNIQUE` (por exemplo `completions (program_id, quest_id, date)`) não são conferidas antes da transação. Um arquivo que as viola falha com `DB_WRITE_FAILED` em vez de `BACKUP_INVALID`. | Mantido: a transação desfaz tudo, então o banco não muda; só o texto do erro é menos preciso. |
| `src/features/backup/useExportBackup.ts:35` | Se a folha fecha sem erro e a gravação de `last_backup_at` falha, a tela mostra "Não foi possível salvar." mesmo com o arquivo exportado. | Mantido: caso raro, e o próximo export grava a data. |
| `src/features/backup/backupLock.ts:7` | A trava fica presa se a folha ou o seletor nunca resolverem a promessa. | Mantido: as duas APIs resolvem ao fechar (`canceled` no seletor). Reabrir o app solta a trava. |
| `src/data/expoSqliteAdapter.ts:16` | `withTransactionAsync` inclui na transação qualquer consulta assíncrona que rode no meio. Durante o import só há leituras de outras telas; as escritas de backup passam pela `backupLock`. | Mantido, sem mudança de código. |
| `src/features/backup/dateParams.ts:2` | Importa `calendarDate` de `../insight/useInsightText`, um arquivo de hook de outra feature. Não há ciclo. | Mantido. |
| `src/i18n/pt-BR.ts`, `today.backupReminder.since_one` | Em pt-BR o 0 cai em `one` ("Último backup há 0 dia."). O card só aparece com mais de 7 dias, então 0 e 1 nunca chegam à tela. | Mantido. |

### ✅ OK

- Import numa transação só (`BackupRepository.ts:79`): apaga as filhas primeiro, insere os pais primeiro, grava
  `last_backup_at` e desfaz tudo em qualquer falha. `replaceAll` recusa documento com `schemaVersion` diferente da
  do banco antes de abrir a transação (`:77`). Testes: "falha no meio da gravação desfaz tudo", "tabela que falta no
  banco desfaz tudo", "import recusado não muda o banco".
- Validação antes de gravar: tabela e coluna a mais ou faltando, tipo, nulo, listas do motor, dia, instante, JSON
  interno, chave de ajuste, idioma, `is_draft` diferente de 0, chave repetida e as cinco chaves estrangeiras do
  schema (todas as `REFERENCES` das migrations 0002 a 0006 estão cobertas por `references`). Nomes de tabela e coluna
  no SQL vêm só de `BACKUP_TABLES`, nunca do arquivo (`BackupRepository.ts:20`).
- Versões: `schemaVersion` exportado = `PRAGMA user_version` (`getSchemaVersion`); `CURRENT_SCHEMA_VERSION` = maior
  versão de `MIGRATIONS`, e um teste confere que é a da última migration. Versão futura dá `BACKUP_FROM_NEWER_APP`,
  abaixo de 6 dá `BACKUP_INVALID`. "toda versão entre a mínima e a atual tem passo de subida" falha assim que entrar a
  migration 0007 sem `BACKUP_UPGRADES[6]`. "as colunas de BACKUP_TABLES batem com as tabelas depois de todas as
  migrations" compara nome, tipo e nulo com `PRAGMA table_info`; "toda tabela do banco está no backup" compara com
  `sqlite_master`.
- Export sem rascunho (`is_draft = 0`) e com só `language` e `anchor_times` de `settings`; `last_backup_at` fica fora.
- "Apagar tudo": `confirm` só age no passo 2 (`useEraseAll.ts:42`); `advance` nunca apaga. Mantém só `language`.
- Trava única `backupLock` entre exportar, escolher arquivo, substituir e apagar; o segundo toque em "Substituir tudo"
  volta sem fazer nada porque a trava está tomada. As três cards ficam desabilitadas com `busy`.
- Refazer o questionário: `saveDraft({})` e `/questions`. O gate do onboarding libera o fluxo só com programa e
  rascunho (`app/(onboarding)/_layout.tsx:16`); a rota de entrada continua mandando para a Hoje quem tem programa
  (`app/index.tsx:10` ignora `hasDraft`), então reabrir o app no meio do refazer não prende ninguém no questionário.
  `OnboardingRepository.complete` cria outro programa e mantém o anterior (teste novo em
  `OnboardingRepository.test.ts`).
- Fixtures fictícias: `backupFixtures.ts` e `seedHistory` não trazem dado de saúde real; o único baseline é inventado.
  O `.gitignore` do `HEAD` já ignora `*.habitrpg.json` e `backups/`.
- `expo-file-system`, `expo-sharing` e `expo-document-picker` estão na lista do `AGENTS.md` (§ Módulos nativos) e só
  `src/features/backup/files/ExpoBackupFiles.ts` os importa (`rg` em `src` e `app`). O web resolve `files/index.web.ts`
  e usa o `MemoryBackupFiles`.
- Plugin `expo-sharing` no `app.json`: sem opções o plugin não faz nada
  (`node_modules/expo-sharing/plugin/build/withShareExtension.js:35`, `ios.enabled` padrão `false`). Pode ficar.
- Motor puro: `src/engine/backup/reminder.ts` não tem `Date.now()`, `new Date()` nem `Math.random()`; recebe
  `LocalDate`; `BACKUP_REMINDER_DAYS` em `constants.ts`. R190 a R192 têm teste com o nome da regra.
- Comentários: explicam o porquê e não citam plano, handoff, decisão ou etapa do fluxo.
- i18n: chaves novas nos dois idiomas com as mesmas interpolações; os cinco `errors.BACKUP_*` existem nos dois, e o
  `tsc` garante porque `toErrorCode` devolve `ErrorCode`.
- Corte mínimo da spec: os quatro itens estão no código. Divergências estão em "Para a próxima `/spec --sync`".

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/backup/EraseAllCard.tsx:29` a `:35` | O passo 2 mostra `firstBody` antes de `secondBody`; o comentário explica a regra de posição. |
| `src/features/backup/useEraseAll.ts:30` a `:34` | `advance` usa o `step` do render e ignora o passo 2. |
| `src/data/backup/validate.ts:1` a `:23`, `:51` a `:90` | Forma exata dos itens de semana e âncoras e horários válidos em `anchor_times`. |
| `AGENTS.md`, linha "Backup" de § Dados | Registra o import de `src/i18n/languages.ts` pela validação do backup. |
| `docs/PENDING.md` | P10, P11 e P12 (com a regra de uso dentro da P10); o "quando" das skills de design passou para "antes da F8". |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `DataErrorCode` (+3 códigos) | `toErrorCode`, dicionários (`errors.*`). Nenhum `switch` exaustivo. |
| `Button` (`variant` ganhou `danger`) | 22 arquivos usam `Button`; o padrão continua `primary`, e `primary`/`secondary` mantêm as mesmas cores (`CONTENT_COLOR`). |
| `SETTINGS_KEYS` (+`lastBackupAt`) | `useLanguagePreference`, `syncReminders`, `useReminderSettings`, `applyStoredLanguage` e os arquivos novos do backup. |
| `useOnboardingGate` (+`hasDraft`) | `app/index.tsx` (não usa o campo) e `app/(onboarding)/_layout.tsx`. |
| `useAppBootstrap` | Passa a chamar `applyStoredLanguage`, com a mesma sequência de antes (idioma do aparelho, banco, idioma gravado, preferências). |
| `toErrorCode` | Reconhece `BackupFileError`; nenhum outro erro muda de código. |
| `today.empty.finished` | Texto novo depois do Dia 66, nos dois idiomas, com o botão "Começar um ciclo novo". |
| `src/engine/types.ts`, `constants.ts` | Só acréscimos (`BackupReminderInput`, `BackupReminder`, `BACKUP_REMINDER_DAYS`). |
| `ProgramRepository.getFirstStartDate` | Novo; usado só por `useBackupReminder`. |

## O que a suíte precisa reconfirmar

Esta revisão mudou dados (`validate.ts`) e app; o motor não mudou aqui. A suíte inteira deve dar os 962 testes do
handoff. Com atenção a:

- `backupFormat.test.ts` (46): o `it.each` de recusas, "aceita nulo nas colunas opcionais" e "validateTables devolve
  as mesmas tabelas" com a validação mais estrita;
- `BackupRepository.test.ts` (17): "o que o app exporta passa na validação do import", "exportar, apagar tudo e
  importar devolve o mesmo banco" e "devolve o mesmo Dia N, XP e sequência";
- `OnboardingRepository.test.ts`, `ProgramRepository.test.ts`, `SettingsRepository.test.ts`, `plurals.test.ts`,
  `parity.test.ts`, `backupReminder.test.ts`.

## Verificar no `/test`

Nada do smoke do handoff conta como medição. Com prioridade:

- **Toque duplo em "Apagar tudo" (T19), depois da correção.** No 375 × 667 e no 390, em pt-BR e en, medir pelo DOM
  (`getBoundingClientRect`) o "Sim, quero apagar" no passo 1 e, no passo 2, o "Cancelar" e o "Apagar definitivamente".
  Esperado: topo do "Cancelar" ≥ topo do "Sim"; topo do "Apagar definitivamente" > base do "Sim". Depois, três
  `click()` seguidos no "Apagar tudo" e dois no "Sim": o banco continua igual.
- **Validação mais estrita.** Com um programa que já passou por uma revisão semanal (semana 2 gravada pelo
  `ReviewRepository`), exportar e importar o próprio arquivo: o resumo abre e "Substituir tudo" funciona. Com
  `port.stage`, importar o mesmo texto com um item de `plan_weeks.items` sem `days`, com `"days":[7]` e com uma chave
  `"note"`; e com `anchor_times` `{"lunch":"12:00"}` e `{"wake_up":"7h"}`: os cinco mostram o texto de
  `BACKUP_INVALID` e o banco não muda.
- **Navegação depois de importar, apagar e confirmar o ciclo novo (T4, T13).** Abrir os Ajustes pelo Perfil, importar e
  voltar pelo navegador: não cai nos Ajustes nem no questionário. Repetir a partir de "Já usou o app? Restaurar um
  backup" na primeira pergunta.
- **T13 completo.** Refazer até o fim: `programs` com 2 linhas, Perfil somando o XP, Insight só com o programa novo,
  `listScheduled()` com as quests novas (T16).
- **Trava entre cards.** Com o resumo do import aberto, exportar e depois "Substituir tudo"; tocar "Exportar" e
  "Apagar tudo" no mesmo instante: só uma operação roda.
- **T17** no sentido do plano (app em pt-BR, arquivo em en); **T20** no 375 × 667 (resumo e card na Hoje); **T21**
  (textos em en, plurais 0/1/N na tela, `accessibilityLabel`); **T22** (revisão pendente no arquivo importado abre a
  revisão). Receitas no handoff.
- 🔒 No iPhone (P10 a P12): folha de compartilhamento, nome no Arquivos sem `.json.json`, seletor de documentos,
  `File.write`/`text` do `expo-file-system`, ida e volta no SQLite nativo e idioma aplicado no Hermes.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Casos de recusa das checagens novas (item sem chave, chave a mais, dia 7, frequência 8, âncora desconhecida, horário que não abre) e o aceite de item sem `rampSteps`. | Aberta. Entram no `it.each` de `backupFormat.test.ts`; o `/test` mede pelo navegador enquanto isso. |
| Ida e volta com semanas gravadas pelo `ReviewRepository`. | Aberta. Um caso em `BackupRepository.test.ts` com `seedProgram` + `ReviewRepository.save` fecharia. |
| `useEraseAll` (passos), `backupLock`, `useImportBackup` (fluxo). | Fora de escopo: hooks ficam para o `/test` (T19), como no `AGENTS.md`. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo: P1 aberta; a F7 não muda planner nem progressão. |

## Decisões em aberto

| # | Decisão | Recomendação |
|---|---------|--------------|
| D1 | Validar a união `PlanGoal` por inteiro no import (exige um `GOAL_KINDS` exportado pelo motor). | Deixar para uma rodada do motor; hoje só o app escreve `goal`. |
| Q78 a Q85 | Lembrete sem backup, o que "Apagar tudo" mantém, ciclo seguinte automático, questionário em branco, lembrete sem dispensar, "último backup" ao fechar a folha, Dia N e sequência no ciclo novo, ajustes no backup. | Seguem como o plano adotou. |

## Para a próxima `/spec --sync`

Não editei `specs/`. A próxima sincronização deve:

- acrescentar `engine`, `ui` e `config` em `area` (`src/engine/backup`, `Button` com `danger`, três dependências e o
  plugin no `app.json`);
- corrigir "O que já existe" (os Ajustes têm lembretes e horários desde a F6) e o impacto de `app`: os hooks e cards
  estão em `src/features/backup/`, não em `src/features/settings/`; as chaves ficaram em `settings.backup.*`,
  `settings.redo.*`, `settings.erase.*`, `today.backupReminder.*`, `today.newCycle`, `questionnaire.restoreBackup` e
  `errors.BACKUP_*`;
- acrescentar ao `contends_on` `app/(onboarding)/_layout.tsx` e `app/(onboarding)/questions.tsx`;
- marcar os quatro itens do corte mínimo como entregues depois do `/test` e mover a spec para
  `docs/features/backup-settings/spec.md`;
- levar para o backlog o que ficou fora: ciclo seguinte automático depois do Dia 66 (Q80, com a Q44), adiar o lembrete
  (Q82), confirmar "Salvou o arquivo?" (Q83) e o Insight somando programas (D215).

## Pendências manuais

P10, P11 e P12 gravadas em `docs/PENDING.md`, no formato do arquivo, com a regra de uso (exportar antes de apagar o
app, de reinstalar build vencido e de instalar versão com migration; nunca versionar backup real) dentro da P10. O
item das skills de design passou a "antes da F8 (ilustrações)". P1 continua aberta.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | Biome: "Checked 289 files in 149ms. No fixes applied." depois das correções. |
| `pnpm typecheck` | `tsc --noEmit` sem erro, depois das correções. |
| `pnpm test` | Não rodado aqui (é do `/test`). |

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 77 a 91 vêm depois dos 76
anteriores (o plano mais recente está em `docs/features/reminders/review/review.md`).

### Correções nos commits anteriores

Os arquivos abaixo têm agora trechos da F7. Os commits que os pegavam do working tree passam a pegá-los pelo
checkpoint da feature dona, com `bash .context/checkpoints/stage.sh <checkpoint> <arquivos>`. Conferido por hash:
`app/(onboarding)/_layout.tsx`, `app/(onboarding)/questions.tsx`, `useOnboardingGate.ts`, `toErrorCode.ts`,
`ProgramRepository.ts` e `OnboardingRepository.test.ts` são iguais do `03` ao `07`; `app/(tabs)/today.tsx` e
`ProgramRepository.test.ts`, do `05` ao `07`. Os outros só existem no `07` com o conteúdo da F6.

| Commit | Antes | Agora |
|--------|-------|-------|
| 24 (F2) | `git add` dos três arquivos | `stage.sh 03-onboarding-questionnaire src/data/repositories/ProgramRepository.ts src/data/__tests__/OnboardingRepository.test.ts`; `git add src/data/repositories/OnboardingRepository.ts`. |
| 28 (F2) | `stage.sh 03-onboarding-questionnaire src/features/app/localDate.ts`; `git add src/features/app/toErrorCode.ts` | os dois por `stage.sh 03-onboarding-questionnaire`. |
| 29 (F2) | `git add` de `useOnboardingGate.ts`, `app/(onboarding)/_layout.tsx` e `app/(onboarding)/questions.tsx` (na lista explícita) | os três por `stage.sh 03-onboarding-questionnaire`, junto de `usePlanText.ts`, `useConfirmOnboarding.ts` e `app/_layout.tsx`; o resto da lista explícita continua por `git add`. |
| 47 (F4) | `git add src/data/mappers/programMapper.ts src/data/__tests__/ProgramRepository.test.ts` | `stage.sh 05-weekly-review src/data/__tests__/ProgramRepository.test.ts`; `git add src/data/mappers/programMapper.ts`. |
| 54 (F4) | `git add` dos quatro arquivos | `stage.sh 05-weekly-review "app/(tabs)/today.tsx"`; o resto por `git add`. |
| 67 (F6) | `git add src/engine/constants.ts src/engine/types.ts` (com os outros) | os dois por `stage.sh 07-reminders`; o resto por `git add`. |
| 68 (F6) | `git add src/data/repositories/SettingsRepository.ts src/data/__tests__/SettingsRepository.test.ts` (com os outros) | os dois por `stage.sh 07-reminders`; o mapper e o teste dele por `git add`. |
| 69 (F6) | `git add package.json pnpm-lock.yaml app.json` | os três por `stage.sh 07-reminders`. |
| 72 (F6) | `git add app/settings.tsx` (com os outros) | `stage.sh 07-reminders app/settings.tsx`; o resto por `git add`. |
| 73 (F6) | `git add src/i18n/pt-BR.ts src/i18n/en.ts src/i18n/__tests__/plurals.test.ts` (com os outros) | os três por `stage.sh 07-reminders`; `engineKeys.test.ts` e `reminderTexts.test.ts` por `git add`. |
| 74 (F6) | `git add docs/ARCHITECTURE.md docs/PENDING.md` | os dois por `stage.sh 07-reminders`. |
| 75 (F6) | `git add AGENTS.md` | `stage.sh 07-reminders AGENTS.md`. |

Os outros commits não mudam. Nenhum commit anterior adiciona uma pasta inteira que inclua arquivos novos da F7 (as
pastas `src/engine/backup/`, `src/data/backup/` e `src/features/backup/` são novas; `src/data/__tests__/`,
`src/data/mappers/`, `src/data/repositories/`, `src/engine/__tests__/` e `src/features/app/` sempre entraram por
lista explícita). `src/data/errors.ts`, `useAppBootstrap.ts` e `Button.tsx` não aparecem em nenhum dos commits 1 a 76.

### Commits da F7

Antes do commit 77: `git diff --cached --stat` vazio. Todos os arquivos da F7 entram pelo working tree com
`git add`, por cima dos commits anteriores.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 77 | `feat(engine): remind to back up after seven days without a backup` | `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/backup/index.ts`, `src/engine/backup/reminder.ts`, `src/engine/__tests__/backupReminder.test.ts` |
| 78 | `feat(data): define the versioned backup format with strict validation and upgrade steps` | `src/data/errors.ts`, `src/data/backup/schema.ts`, `src/data/backup/validate.ts`, `src/data/backup/upgrade.ts`, `src/data/backup/parse.ts`, `src/data/backup/serialize.ts`, `src/data/backup/summary.ts`, `src/data/backup/index.ts`, `src/data/__tests__/backupFixtures.ts`, `src/data/__tests__/backupFormat.test.ts` |
| 79 | `feat(data): store the last backup instant in settings` | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts`, `src/data/mappers/lastBackupMapper.ts`, `src/data/__tests__/lastBackupMapper.test.ts` |
| 80 | `feat(data): export, replace and erase every table in one transaction` | `src/data/repositories/BackupRepository.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| 81 | `feat(data): read the first program start date and keep earlier programs on a new cycle` | `src/data/repositories/ProgramRepository.ts`, `src/data/__tests__/ProgramRepository.test.ts`, `src/data/__tests__/OnboardingRepository.test.ts` |
| 82 | `chore(config): add expo-file-system, expo-sharing and expo-document-picker for backups` | `package.json`, `pnpm-lock.yaml`, `app.json` |
| 83 | `feat(ui): add a danger button variant` | `src/ui/components/Button.tsx` |
| 84 | `feat(app): add a backup files port with expo and in-memory implementations` | `src/features/backup/files/types.ts`, `src/features/backup/files/errors.ts`, `src/features/backup/files/ExpoBackupFiles.ts`, `src/features/backup/files/MemoryBackupFiles.ts`, `src/features/backup/files/index.ts`, `src/features/backup/files/index.web.ts`, `src/features/app/toErrorCode.ts` |
| 85 | `feat(app): retake the questionnaire as a new cycle` | `src/features/backup/useRedoQuestionnaire.ts`, `src/features/backup/RedoQuestionnaireCard.tsx`, `src/features/onboarding/useOnboardingGate.ts`, `"app/(onboarding)/_layout.tsx"` |
| 86 | `feat(app): export, import and erase all data from settings` | `src/features/app/applyStoredLanguage.ts`, `src/features/app/useAppBootstrap.ts`, `src/features/backup/afterDataReplaced.ts`, `src/features/backup/backupLock.ts`, `src/features/backup/dateParams.ts`, `src/features/backup/useBackupStatus.ts`, `src/features/backup/useExportBackup.ts`, `src/features/backup/useImportBackup.ts`, `src/features/backup/useEraseAll.ts`, `src/features/backup/BackupCard.tsx`, `src/features/backup/ImportSummary.tsx`, `src/features/backup/EraseAllCard.tsx`, `app/settings.tsx`, `"app/(onboarding)/questions.tsx"` |
| 87 | `feat(app): show the backup reminder and a new cycle button on today` | `src/features/backup/useBackupReminder.ts`, `src/features/backup/BackupReminder.tsx`, `"app/(tabs)/today.tsx"` |
| 88 | `feat(i18n): add backup, retake and erase texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/plurals.test.ts` |
| 89 | `docs(docs): describe backup in the architecture and add its pending items` | `docs/ARCHITECTURE.md`, `docs/PENDING.md` |
| 90 | `docs(claude): document the backup format and the backup files port` | `AGENTS.md` |
| 91 | `docs(features): backup-settings` | `docs/features/backup-settings/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Notas sobre o plano:

- `config` fica entre `data` e `ui`/`app` porque o 84 importa os três módulos.
- `app/settings.tsx` importa as cards do refazer e do backup juntas; por isso o 85 (refazer) vem antes do 86, e o 86
  leva o arquivo inteiro (`git add -p` não roda no Bash dos agents).
- Do 77 ao 87 o `tsc` acusa chaves de i18n que só chegam no 88. É a ordem por camada adotada desde o épico; o `tsc`
  passa no topo da pilha.
- Arquivos que esta revisão alterou e o commit de cada um: `validate.ts` no 78; `useEraseAll.ts` e `EraseAllCard.tsx`
  no 86; `docs/PENDING.md` no 89; `AGENTS.md` no 90; `review/review.md` e `STATE.md` no 91.
- Depois do merge, `pnpm install` (três dependências novas). Está na P10.
- Antes do 91, varrer `docs/features/backup-settings/` por dado sensível. Varredura feita nesta revisão (`rg` por
  token, senha, peso, frequência cardíaca, e-mail): só o baseline inventado da fixture, citado no handoff.

Commits realizados: _(o orquestrador preenche)_
