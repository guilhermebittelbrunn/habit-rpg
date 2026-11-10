# Handoff do develop: backup-settings (F7)

Rodada autônoma do `/cycle`, 2026-11-10, sobre o plano `analyze/plan.md` (D197 a D223). Nada foi commitado e
nenhuma branch foi criada. Diretório confirmado com `pwd`:
`/Users/guilhermebittelbrunn/conductor/workspaces/habit-rpg/jerusalem`.

## Dependências instaladas

`npx expo install expo-file-system expo-sharing expo-document-picker` rodou sem erro e instalou
`expo-file-system 58.0.13`, `expo-sharing 58.0.22` e `expo-document-picker 58.0.4` (versões lidas no
`package.json` de cada pacote em `node_modules`). O `package.json` recebeu `~58.0.13`, `~58.0.22` e `~58.0.4`;
o `pnpm-lock.yaml` ganhou 89 linhas.

O install também acrescentou `"expo-sharing"` aos plugins do `app.json`. O plugin só monta uma share extension
quando recebe `ios.enabled: true` (lido em `plugin/build/withShareExtension.js`); sem opções, não faz nada, e a
entrada ficou assim. O install tinha reformatado a entrada do `expo-notifications` em várias linhas; voltei ao
formato de uma linha para o diff mostrar só o plugin novo.

API conferida em `node_modules` antes de escrever a porta:

- `expo-file-system`: `new File(Paths.cache, name)`, `create({ overwrite })`, `write(string): Promise<void>`,
  `text(): Promise<string>`, `uri`, `exists`, `delete()`. O plano estava certo; usei `create({ overwrite: true })`
  no lugar de `exists` + `delete()`.
- `expo-sharing`: `isAvailableAsync()`, `shareAsync(url, { mimeType, UTI })`. O código iOS
  (`SharingModule.swift:134`) só acrescenta extensão quando a do arquivo é diferente da preferida pelo UTI, então
  `habit-rpg-AAAA-MM-DD.habitrpg.json` com `public.json` não vira `.json.json`. Isso só se confirma no aparelho
  (P10).
- `expo-document-picker`: `getDocumentAsync({ type, copyToCacheDirectory, multiple })`, resultado
  `{ canceled, assets }` com `name` e `uri`. Igual ao plano.

## Blueprint para arquivos

Engine:

- `src/engine/constants.ts`: `BACKUP_REMINDER_DAYS = 7`.
- `src/engine/types.ts`: `BackupReminderInput`, `BackupReminder`.
- `src/engine/backup/reminder.ts`, `src/engine/backup/index.ts` (novos): `backupReminder`.
- `src/engine/__tests__/backupReminder.test.ts` (novo).

Data:

- `src/data/errors.ts`: `BACKUP_NOT_JSON`, `BACKUP_INVALID`, `BACKUP_FROM_NEWER_APP`.
- `src/data/backup/{schema,validate,upgrade,parse,serialize,summary,index}.ts` (novos).
- `src/data/repositories/BackupRepository.ts` (novo): `read`, `export`, `replaceAll`, `eraseAll`.
- `src/data/repositories/SettingsRepository.ts`: `SETTINGS_KEYS.lastBackupAt`.
- `src/data/repositories/ProgramRepository.ts`: `getFirstStartDate`.
- `src/data/mappers/lastBackupMapper.ts` (novo): `parseLastBackupAt`.
- Testes: `backupFormat.test.ts`, `BackupRepository.test.ts`, `lastBackupMapper.test.ts`, `backupFixtures.ts`
  (novos); casos novos em `ProgramRepository.test.ts`, `SettingsRepository.test.ts`,
  `OnboardingRepository.test.ts`.

UI:

- `src/ui/components/Button.tsx`: `variant="danger"` (fundo `colors.surface`, borda e texto `colors.danger`).

App:

- `src/features/backup/files/{types,errors,ExpoBackupFiles,MemoryBackupFiles,index,index.web}.ts` (novos).
- `src/features/backup/{afterDataReplaced,backupLock,dateParams}.ts` (novos).
- `src/features/backup/{useBackupStatus,useExportBackup,useImportBackup,useEraseAll,useRedoQuestionnaire,useBackupReminder}.ts` (novos).
- `src/features/backup/{BackupCard,ImportSummary,RedoQuestionnaireCard,EraseAllCard,BackupReminder}.tsx` (novos).
- `src/features/app/applyStoredLanguage.ts` (novo); `useAppBootstrap.ts` passa a usá-lo; `toErrorCode.ts`
  reconhece `BackupFileError`.
- `src/features/onboarding/useOnboardingGate.ts`: devolve `hasDraft`.
- `app/settings.tsx`, `app/(tabs)/today.tsx`, `app/(onboarding)/_layout.tsx`, `app/(onboarding)/questions.tsx`.

i18n: `src/i18n/pt-BR.ts`, `src/i18n/en.ts` e um caso novo em `src/i18n/__tests__/plurals.test.ts`.

Docs: `AGENTS.md` (árvores do motor e dos dados, linha "Backup" de § Dados e a seção nova "Backup") e
`docs/ARCHITECTURE.md` (item 10 do fluxo e `last_backup_at` na linha de `settings`). O `docs/PENDING.md` ficou
para o `/review`, como a §10.10 do plano define.

### Arquivos que já estavam alterados ou novos sem commit e que a F7 mudou

O revisor separa o trecho da F7 do resto:

| Arquivo | Estado antes | Trecho da F7 |
|---------|--------------|--------------|
| `AGENTS.md` | `M` | árvores, linha "Backup", seção "Backup (`src/features/backup`)" |
| `app.json` | `M` | plugin `"expo-sharing"` |
| `package.json`, `pnpm-lock.yaml` | `M` | três dependências |
| `docs/ARCHITECTURE.md` | `M` | item 10; linha `settings` |
| `app/settings.tsx` | `M` | hooks e três cards; navegação depois de importar ou apagar |
| `app/(tabs)/today.tsx` | `M` | `BackupReminder`; botão "Começar um ciclo novo" e erro do refazer |
| `src/engine/constants.ts`, `src/engine/types.ts` | `M` | constante e dois tipos no fim do arquivo |
| `src/data/repositories/SettingsRepository.ts` | `M` | `lastBackupAt` |
| `src/data/__tests__/SettingsRepository.test.ts` | `M` | um caso |
| `src/features/app/toErrorCode.ts` | `M` | `isBackupFileError` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` | árvores novas, `today.empty.finished`, cinco `errors.*` |
| `src/data/repositories/ProgramRepository.ts` | `??` | `getFirstStartDate` e o import de `LocalDate` |
| `src/data/__tests__/ProgramRepository.test.ts` | `??` | um caso |
| `src/data/__tests__/OnboardingRepository.test.ts` | `??` | um caso e o import de `XpRepository` |
| `src/features/onboarding/useOnboardingGate.ts` | `??` | `hasDraft` |
| `app/(onboarding)/_layout.tsx`, `app/(onboarding)/questions.tsx` | `??` | gate do refazer; link "Restaurar um backup" |
| `src/i18n/__tests__/plurals.test.ts` | `??` | `describe("plural do backup")` |

Arquivos commitados que a F7 alterou: `src/data/errors.ts`, `src/ui/components/Button.tsx`,
`src/features/app/useAppBootstrap.ts`.

Não mudaram: `src/health/*`, `src/data/migrations/*`, `app/index.tsx`, `.gitignore`, `specs/`, as pastas de
outras features em `docs/features/` e `.context/`.

## Regras implementadas: regra, constante, teste

| Regra | Constante | Teste |
|-------|-----------|-------|
| R190 lembrete com mais de 7 dias | `BACKUP_REMINDER_DAYS` | `backupReminder.test.ts`: "lembra quando o último backup tem mais de 7 dias", "não lembra com 7 dias exatos", "não lembra com backup de hoje" |
| R191 sem backup, conta do primeiro Dia 1 (provisória, Q78) | `BACKUP_REMINDER_DAYS` | "sem backup, lembra 8 dias depois do primeiro Dia 1", "sem backup, não lembra no Dia 8 do primeiro programa" |
| R192 sem programa, sem lembrete | - | "sem programa não lembra" |
| R193 export das 11 tabelas, sem rascunho, ajustes só idioma e horários | `BACKUP_TABLES`, `BACKUP_SETTINGS_KEYS`, `BACKUP_FORMAT` | `BackupRepository.test.ts`: "exporta todas as tabelas sem o rascunho", "exporta só idioma e horários dos ajustes", "grava a versão do schema e o instante recebido" |
| R194 texto que não é JSON | - | `backupFormat.test.ts`: "arquivo truncado é recusado como corrompido"; `BackupRepository.test.ts`: "import recusado não muda o banco" |
| R195 recusa do que não reconhece (lista do D205) | `BACKUP_TABLES` | `backupFormat.test.ts`: 27 casos em `it.each` (tabela a mais ou faltando, coluna a mais ou faltando, tipos, listas do motor, datas, instantes, JSON interno, `goal` sem `kind`, semana com quest fora do catálogo, chave de ajuste, idioma, rascunho, ids repetidos, três referências), mais envelope e chaves de topo |
| R196 versões | `CURRENT_SCHEMA_VERSION`, `BACKUP_MIN_SCHEMA_VERSION = 6`, `BACKUP_UPGRADES` | "versão futura é recusada", "versão abaixo da mínima é recusada", "versão que não é inteiro é recusada", "toda versão entre a mínima e a atual tem passo de subida", "a subida roda em ordem", "falta de um passo de subida recusa o arquivo" |
| R197 substituir numa transação, `last_backup_at` = agora | - | "exportar, apagar tudo e importar devolve o mesmo banco", "devolve o mesmo Dia N, XP e sequência" (Dia 4, sequência 3, 150 XP), "falha no meio da gravação desfaz tudo" (trigger no `xp_ledger`, última tabela), "tabela que falta no banco desfaz tudo", "importar grava a data do último backup" |
| R198 apagar mantém só o idioma (provisória, Q79) | - | "apagar tudo esvazia as tabelas e mantém o idioma", "falha ao apagar desfaz tudo" |
| R199 ciclo novo mantém o anterior; XP soma | - | `OnboardingRepository.test.ts`: "confirmar com programa existente cria outro e mantém o anterior" |
| R200 resumo | - | `backupFormat.test.ts`: "resumo de um backup com dois ciclos", "resumo sem programa" |
| Deriva do schema | `BACKUP_TABLES` | `BackupRepository.test.ts`: "as colunas de BACKUP_TABLES batem com as tabelas depois de todas as migrations", "toda tabela do banco está no backup" |

As fixtures (`backupFixtures.ts`, `seedHistory`) usam só valores fictícios. O único `baseline` de saúde na
fixture é `{ avgDailySteps: 5000, workoutsPerWeek: 1, avgSleepHours: 7 }`, inventado.

## Schema

Sem migration. `schemaVersion` dos backups = 6. A chave `last_backup_at` passa a existir em `settings`; nenhum
dado existente muda.

## Códigos de erro novos

`BACKUP_NOT_JSON`, `BACKUP_INVALID`, `BACKUP_FROM_NEWER_APP` (em `DataError`) e `BACKUP_EXPORT_FAILED`,
`BACKUP_READ_FAILED` (em `BackupFileError`). As cinco chaves `errors.*` existem em pt-BR e en; o `tsc` garante,
porque `toErrorCode` devolve `ErrorCode` (`keyof Dictionary["errors"]`), e a paridade passou no
`parity.test.ts`.

## Desvios em relação ao plano

1. **Plural errado no texto do plano (corrigido).** Em pt-BR o i18next põe 0 na categoria `one` (regra CLDR do
   português), então `cycles_one: "1 ciclo"` mostraria "1 ciclo" para zero ciclos. O teste novo de plural pegou
   isso. Ficou: `cycles_zero` ("Nenhum ciclo" / "No cycles"), `cycles_one: "{{count}} ciclo"`,
   `completions_one: "{{count}} conclusão"` e `since_one: "Último backup há {{count}} dia."`, nos dois idiomas.
2. Os textos com data usam `{{date, datetime}}`, `{{start, datetime}}` e `{{end, datetime}}` com `formatParams`
   (`{ day, month: "short", year }`), como o resto do app; o XP usa `{{xp, number}}`. O plano tinha `{{date}}`
   puro.
3. "Exportar backup" e "Importar backup" ficam sempre empilhados. Lado a lado, cada botão teria cerca de 151 pt
   no 375 e 159 pt no 390 (tela menos as margens da `Screen` e do `Card`), e o rótulo em pt-BR quebraria em duas
   linhas.
4. A trava contra toque repetido é um lock de módulo compartilhado (`backupLock.ts`) entre exportar, importar e
   apagar, em vez de um `useRef` por hook. Assim um export não começa no meio de um import nem por toque em
   outra card. O refazer usa `useRef` próprio, como no plano.
5. Na segunda confirmação de "Apagar tudo", "Cancelar" vem antes de "Apagar definitivamente". O botão final
   fica onde estava o "Cancelar" do passo 1, e um segundo toque rápido em "Sim, quero apagar" cai em "Cancelar".
6. `BackupValueCheck` ganhou `weekItems`, `setting` e `requiredKey` em `jsonObject`, e perdeu `jsonArray`
   (nenhuma coluna usava). `parseBackup` recebe `upgrades` opcional, para teste.
7. `replaceAll` recusa (`BACKUP_INVALID`) um documento cuja `schemaVersion` difere da do banco, antes de abrir a
   transação.
8. `useRedoQuestionnaire.start()` também chama `useReviewSession.finish()`, para um "agora não" da revisão do
   programa atual não passar para o programa novo.
9. O botão do lembrete de backup na Hoje é `secondary`, para pesar menos que o da revisão.
10. Depois de importar ou apagar, a tela chama `router.dismissAll()` só quando `router.canDismiss()`. Sem isso,
    com os Ajustes abertos direto pela URL, o web registrou o aviso de desenvolvimento
    `The action 'POP_TO_TOP' was not handled by any navigator`.
11. `src/data/backup/validate.ts` importa `isSupportedLanguage` de `@/i18n/languages` (arquivo de constantes
    puras) para validar o idioma. É o único import de `src/i18n` dentro de `src/data`; o revisor decide se
    prefere mover a lista de idiomas.
12. `useBackupStatus` devolve um objeto plano (`lastBackupAt` é `undefined` enquanto carrega) em vez da união
    por `status`, para a tela não repetir a checagem.

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas Q78 a Q85 continuam com a opção adotada no plano. Uma observação para o `/test`:
a receita da T14 (recuar 66 dias) leva à revisão semanal pendente, não à Hoje, porque o programa recuado não tem
revisões. É preciso marcar a última semana como revisada (receita abaixo).

## Validação

`pnpm gates` no fim da rodada:

- `pnpm check`: "Checked 289 files ... No fixes applied."
- `pnpm typecheck`: sem erro.
- `pnpm test`: 39 arquivos, 962 testes, todos passando (882 antes da F7, mais 80 novos: 10 do motor, 46 de
  `backupFormat`, 17 de `BackupRepository`, 3 de `lastBackupMapper`, 1 em `ProgramRepository`, 1 em
  `SettingsRepository`, 1 em `OnboardingRepository` e 1 em `plurals`). Nenhum teste foi desligado ou afrouxado.

## Smoke local (só para me desbloquear, não é validação)

Subi `pnpm web` com a porta 8081 livre (`lsof` sem resultado antes) e reiniciei três vezes para os cenários
`ok`, `shareError` e `pickError`. Matei o processo pelo PID e pelos filhos e liberei a porta no fim (`lsof -ti
tcp:8081` sem resultado). Nenhum screenshot salvo. O que vi, com o instrumento:

- Primeira pergunta em contexto novo mostra "Used the app before? Restore a backup"; os Ajustes abrem sem os
  cards de refazer e apagar (snapshot de acessibilidade).
- Importar um backup fictício preparado com `stage`: o resumo mostrou "1 cycle", "6 completions", "150 XP" e
  "No completions" no app; depois de dois `click()` no DOM em "Replace everything", a Hoje abriu em pt-BR (idioma
  do arquivo) com "4/66", "150/160 XP" e "3 dias"; contagens no banco iguais às do arquivo; 36 lembretes em
  `listScheduled()`.
- Exportar com dois `click()` no DOM: `listShared()` com 1 arquivo, `habit-rpg-2026-11-10.habitrpg.json`, 11
  tabelas, `schemaVersion` 6, `settings` só com `language`.
- Dois `click()` em "Sim, quero apagar" pararam no passo 2; "Cancelar" voltou ao passo 0. Apagar de verdade
  deixou 10 tabelas vazias e `settings` só com `language`, 0 lembretes, app na primeira pergunta.
- Com `skips` renomeada, "Substituir tudo" mostrou "Não foi possível salvar. Tente de novo." e o banco seguiu
  como antes. Depois de restaurar a tabela, o import levou de volta a "4/66", "150/160 XP" e "3 dias".
- Arquivo truncado, `{ format: "other" }`, `program_id` 999 e `schemaVersion` 99 mostraram os três textos de
  erro certos; o banco seguiu com 6 conclusões. Sem arquivo preparado, nada apareceu.
- `shareError` mostrou "Não foi possível exportar o backup..." e `last_backup_at` seguiu nulo; `pickError`
  mostrou "Não foi possível abrir o arquivo...".
- Refazer com dois `click()`: uma linha de rascunho, A1 em branco; voltar pelo navegador mostrou "Você começou a
  refazer o questionário."; "Descartar" apagou o rascunho.
- Lembrete na Hoje com `last_backup_at` de 8 dias: "Último backup há 8 dias."; com 7 dias, sem card.
- Depois do Dia 66 (com a última semana revisada): texto novo e "Começar um ciclo novo", que abriu a A1.
- 375 × 667 nos Ajustes com o passo 1 de apagar aberto: `scrollWidth` 375, menor botão com 44 px.

## A verificar no `/test`

Servidor: `EXPO_PUBLIC_MOCK_BACKUP_SCENARIO=<ok|shareError|pickError> EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=granted CI=1 pnpm web`.
Trocar o cenário exige reiniciar o servidor; nesta rodada o Metro pegou o valor novo sem limpar cache.

Porta pelo console:

```js
const [id] = [...__r.getModules()].find(([, m]) => m.verboseName?.includes("backup/files/index.web"));
const port = __r(id).getBackupFiles();
port.listShared();                 // [{ name, text }] de cada export
port.stage({ name: "x", text });   // próximo "Importar backup" recebe este arquivo
```

Banco pelo console: `verboseName === "src/data/openDatabase.ts"`, `await mod.openDatabase()`, depois
`db.all`/`db.run`/`db.exec`. Para gerar um texto de backup do banco atual sem passar pela tela:
`await new (__r(<id de "src/data/repositories/BackupRepository.ts">).BackupRepository)(db).export(new Date())`.

O `agent-browser click` por ref às vezes não dispara nos botões que estão fora da área visível dos Ajustes. Use
`scrollintoview` antes, ou `click()` no elemento pelo DOM
(`[...document.querySelectorAll('[role=button]')].find(e => e.textContent === "...")`), que também serve para o
toque duplo da T19.

Receitas:

- Dia 8 e Dia 9 (T15, sem backup): `DELETE FROM settings WHERE key = 'last_backup_at'` e recuar 7 e depois 8
  dias com a receita da F4 do plano.
- Dia 67 (T14): recuar 70 dias (programs, quests_state, plan_weeks e também `completions.date` e
  `xp_ledger.date`) e marcar a última semana como revisada:
  `INSERT INTO weekly_reviews (program_id, week_number, quest_id, done, scheduled, automaticity, liking, outcome, created_at) VALUES (<id>, 10, '<quest>', 0, 0, NULL, NULL, 'hold', '<ISO>')`.
  Sem isso, a Hoje redireciona para `/review`.
- Erro de gravação (T10): `ALTER TABLE skips RENAME TO skips_off`, tocar "Substituir tudo", conferir e
  restaurar com `ALTER TABLE skips_off RENAME TO skips`.

Afirmações que não medi e ficam para o `/test`:

- T4 e T13: voltar pelo navegador depois de importar ou de confirmar o ciclo novo não cai nos Ajustes nem no
  questionário. A guarda `canDismiss()` entrou depois do aviso `POP_TO_TOP` e não vi a navegação com os Ajustes
  abertos a partir do Perfil.
- T13 completo: responder o questionário refeito até o fim, `programs` com 2 linhas, Perfil somando o XP,
  Insight só com o programa novo, `listScheduled()` com as quests novas.
- T16: lembretes depois do ciclo novo.
- T17 no sentido do plano (app em pt-BR, arquivo em en). Medi só o inverso: app em en e arquivo em pt-BR.
- T20 completo: o resumo do import e a Hoje com o card de backup no 375 × 667.
- T21: todos os textos novos em en, os plurais 0/1/N na tela e os `accessibilityLabel`.
- T22: revisão pendente no arquivo importado abre a revisão.
- T19 no "Substituir tudo": vi uma importação só, mas importar o mesmo arquivo duas vezes dá o mesmo banco,
  então a contagem não distingue. Quem prova a trava é o lock (`backupLock.ts`); medir pelo DOM se aparece erro.

Só no iPhone (P10, P11, P12, sem mudança): folha de compartilhamento, nome no app Arquivos, seletor de
documentos, ida e volta no SQLite nativo e idioma aplicado no Hermes.

## Pendências manuais novas

P10, P11 e P12 e a regra de uso da §10.10 do plano, sem mudança no texto. O `/review` copia para
`docs/PENDING.md`.
