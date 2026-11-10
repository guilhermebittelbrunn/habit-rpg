# Plano: backup-settings (F7, Backup e ajustes)

Spec de origem: [`specs/backup-settings.md`](../../../../specs/backup-settings.md) (`status: approved`, F7). Depende do
épico `rules-engine`, da F2 (`onboarding-questionnaire`) e da F3 (`today-screen`); usa também o que a F4, a F5 e a F6
deixaram. Tudo isso está no working tree sem commit, revisado e testado (882 testes verdes no `/test` da F6). A spec
diz que `getSchemaVersion` está em `src/data/db.ts:6`, e está; o resto da seção "O que já existe" envelheceu (a
tela de Ajustes já tem lembretes e horários desde a F6). Este plano parte do código.

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade real, o
menor raio de impacto. Regra sem origem recebe a opção conservadora (nunca apagar dado sem confirmação; o import
recusa o que não reconhece), fica marcada como **provisória** e vira pergunta em "Perguntas em aberto". A numeração
continua a da F6: regras a partir de R190, decisões a partir de D197, perguntas a partir de Q78, pendências a partir
de P10. Os critérios do `/test` (T1 em diante) são locais a este plano.

As skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` (pendência aberta
em `docs/PENDING.md`). A F7 não cria rota nova: acrescenta cards aos Ajustes e à Hoje e um link na primeira pergunta,
com os componentes e tokens do repo. A direção visual está na §6.4.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** O app passa a exportar tudo o que guarda num arquivo JSON versionado, entregue pela folha de
compartilhamento do iOS (de onde vai para o app Arquivos), e a importar esse arquivo de volta: valida, mostra um
resumo e só então substitui o conteúdo do app numa transação. A Hoje ganha um lembrete discreto quando o último
backup tem mais de 7 dias. Os Ajustes ganham "Refazer o questionário", que abre um ciclo novo e mantém o histórico, e
"Apagar tudo", com confirmação dupla.

**Objetivos (corte mínimo da spec, todos dentro):**

1. Exportar tudo em JSON versionado (`schemaVersion`) pela folha de compartilhamento.
2. Importar um JSON: validar, mostrar o resumo (datas e número de conclusões) e só então substituir.
3. Lembrete de backup discreto na Hoje quando o último tem mais de 7 dias.
4. Refazer o questionário (ciclo novo, histórico mantido).
5. Apagar tudo, com confirmação dupla.

**Fora de escopo:**

- Backup automático em nuvem (spec, "Fora do corte"; iCloud não existe na conta gratuita, `PRODUCT-SPEC.md` § Stack
  técnica).
- Idioma (entregue na F0) e horários preferidos (entregues na F6 como "Horários dos momentos"), como a spec diz.
- Ciclo seguinte automático depois do Dia 66 levando as quests não graduadas "partindo das metas atingidas"
  (`PRODUCT-SPEC.md` § Progressão). A F7 resolve o depois do Dia 66 com o ciclo novo por questionário (D213); a
  continuação automática é a Q80.
- Lembrete de backup por notificação. Teria de disputar o corte de 64 da F6 (§10.9 da F6); a spec pede o lembrete
  na Hoje.
- Somar programas anteriores no Insight. O Insight continua mostrando só o programa atual (D215).
- Abrir o app a partir de um arquivo tocado no app Arquivos ("Abrir com"). Pede config plugin e build nativo.
- Criptografar o arquivo.

**Corte mínimo de uso no iPhone no dia seguinte:** Perfil → Ajustes → "Exportar backup", salvar no app Arquivos e
ver o arquivo `habit-rpg-AAAA-MM-DD.habitrpg.json` lá; dias depois, "Importar backup" com esse arquivo devolve o mesmo
Dia N, XP e sequência.

**Camadas impactadas:**

- `engine`: módulo novo `src/engine/backup/` com a regra do lembrete (R190 a R192), uma constante e dois tipos.
- `data`: pasta nova `src/data/backup/` (formato, validação, subida de versão, resumo, serialização, tudo puro);
  `BackupRepository` (ler tudo, substituir tudo, apagar tudo); chave `last_backup_at` em `settings`;
  `ProgramRepository.getFirstStartDate`; três códigos novos em `DataError`. Sem migration.
- `health`: nada.
- `ui`: variante `danger` no `Button`.
- `app`: porta `BackupFiles` em `src/features/backup/files/` (Expo no iOS, memória no web e no `/test`); hooks de
  exportar, importar, apagar, refazer e do lembrete; cards dos Ajustes e da Hoje; gate do onboarding aceitando o
  questionário refeito; link "Restaurar um backup" na primeira pergunta.
- `i18n`: `settings.backup.*`, `settings.redo.*`, `settings.erase.*`, `today.backupReminder.*`, `today.newCycle`,
  texto novo de `today.empty.finished`, `questionnaire.restoreBackup` e cinco `errors.<CODE>`.
- `config`: `expo-file-system`, `expo-sharing` e `expo-document-picker` no `package.json` e no `pnpm-lock.yaml`.

**Roda no Expo Go?** Sim. Os três módulos estão na lista de módulos permitidos do `AGENTS.md` § Módulos nativos
permitidos e as páginas do SDK 58 (lidas nesta rodada) os marcam como "Included in Expo Go". Versões indicadas
nas páginas: `expo-file-system ~58.0.13`, `expo-sharing ~58.0.22`, `expo-document-picker ~58.0.4`. Entram só por
`npx expo install expo-file-system expo-sharing expo-document-picker` (`cycle-policy` § 3). Nenhum precisa de
config plugin para o que a F7 usa: o plugin do `expo-file-system` só liga `UIFileSharingEnabled` e
`LSSupportsOpeningDocumentsInPlace`, e o do `expo-document-picker` só serve para iCloud. Se o `npx expo install`
acrescentar entradas de plugin no `app.json`, elas ficam sem opções (sem iCloud). Nenhum exige build de
desenvolvimento antes da F9.

No navegador: o `expo-file-system` não lista web entre as plataformas, e a página do `expo-sharing` diz que
compartilhar arquivo local por URI não funciona no web. Por isso o `pnpm web` usa uma implementação em memória da
porta (D199), no mesmo molde do `MemoryNotificationScheduler` da F6.

**Depende de:** F0 (`foundation`, `done`), F1 (`rules-engine`, subtarefas com `test = done`, sem commit), F2 a F6
(`test = done`, sem commit). Usa o que elas deixaram: `getSchemaVersion`, `MIGRATIONS`, `DbAdapter.transaction`,
`DataError`, `SettingsRepository` e `SETTINGS_KEYS`, `AnswersRepository.saveDraft`/`getDraft`/`deleteDraft`,
`OnboardingRepository.complete`, `ProgramRepository`, `XpRepository.total` ("the level belongs to the person, not to
the cycle", `XpRepository.ts:10`), `loadProgramState`, `useOnboardingGate`, `useQuestionnaire`, `useConfirmOnboarding`,
`requestReminderSync`, `resolveInitialLanguage`, `toLocalDate`, `toErrorCode`, `useCurrentDate`, `useReviewSession`,
`useOnboardingSession`, `usePreferences`; `Card`, `Button`, `SectionLabel`, `AppText`, `Screen`; as listas
`PILLARS`, `RESET_TYPES`, `DOSE_LEVELS`, `STREAK_CONTRACTS`, `QUEST_STATUSES`, `QUEST_ORIGINS`, `REVIEW_OUTCOMES`,
`ENERGY_LEVELS`, `SKIP_REASONS`, `XP_KINDS`, `ANCHORS`, `QUEST_CATALOG` e `isLocalDate`.

**Muda regra do motor?** Não muda número nem regra existente. Acrescenta o lembrete de backup (R190 a R192), com
`BACKUP_REMINDER_DAYS = 7` vindo da spec. A contagem quando nunca houve backup não tem origem e fica provisória
(Q78).

#### 1.1 Fontes lidas

- Spec `specs/backup-settings.md` inteira (situação, origem, corte, fora do corte, riscos, sinais de pronto).
- `PRODUCT-SPEC.md` § Visão geral, § Stack técnica ("Sem iCloud: uma exportação em JSON para o app Arquivos serve de
  backup"; "O banco SQLite sobrevive a atualizações e reinstalações, desde que o app não seja apagado"; modos de
  instalação), § Progressão semanal (fases, "O Dia 66 não é a linha de chegada", "Mudança de vida ... o app sugere
  refazer o questionário. As âncoras antigas somem"), § Roadmap (linha F7).
- `KNOWLEDGE-BASE.md`: KB-13 ("Mudanças de vida (casa, emprego) disparam a sugestão de reiniciar o plano"); as demais
  regras não tocam a F7.
- `AGENTS.md` inteiro, em especial § Dados ("**Backup**: o formato do export JSON (F7) é versionado
  (`schemaVersion`); import valida antes de gravar") e § Lembretes ("toda gravação que muda o plano ... chama
  `requestReminderSync()`").
- `docs/ARCHITECTURE.md` (modelo de dados: `programs` "um por questionário confirmado ou ciclo novo"; ambientes; web
  com `expo-sqlite` em OPFS); `docs/feature-analysis-guide.md`; `.claude/cycle-policy.md`; `docs/PENDING.md`.
- O que as features anteriores deixaram para a F7:
  - `rules-engine-profile-catalog/review/review.md:53-54`: `JSON.parse` sem tratamento em `answersMapper.ts:25` e
    `profileMapper.ts:105` ("A F7 valida o import"); `AnswersRepository.save` grava sempre o `QUESTIONNAIRE_VERSION`
    atual ("Fica para a F7, que define o import").
  - `rules-engine-progression-xp/analyze/plan.md`: D53 e Q44 ("a revisão da última semana não gera semana seguinte;
    o ciclo novo fica para a F7").
  - `onboarding-questionnaire/analyze/plan.md:155` ("Quando existir, o rascunho fica de fora (`WHERE is_draft = 0`)")
    e `:1005` ("refazer o questionário reaproveita `useQuestionnaire` e o `OnboardingRepository.complete`").
  - `today-screen/analyze/plan.md:179` e `:1141` (o export leva `skips` e `checkins`; o lembrete de backup entra na
    Hoje; ciclo seguinte depois do Dia 66), D103.
  - `weekly-review/analyze/plan.md:1055` (o export leva `weekly_reviews`).
  - `insight-profile/analyze/plan.md:951` ("a F7 precisa decidir se o Insight soma programas ou mostra só o atual").
  - `reminders/analyze/plan.md:190` e §10.9 (a chave `anchor_times` vai no export; depois de importar, chamar
    `requestReminderSync()`).
- Código: `src/data/{adapter,db,errors,openDatabase,openAdapter}.ts`, `src/data/migrations/0001` a `0006` e
  `index.ts`, `src/data/repositories/{Program,Onboarding,Answers,Settings,Xp}Repository.ts`,
  `src/data/mappers/{programMapper,answersMapper}.ts`, `src/data/__tests__/{memoryAdapter,programSeed}.ts`;
  `src/engine/{types,calendar,errors}.ts`, `src/engine/questionnaire/{options,questions}.ts`,
  `src/engine/catalog/index.ts`; `app/index.tsx`, `app/_layout.tsx`, `app/(onboarding)/{_layout,questions}.tsx`,
  `app/(onboarding)/plan-review.tsx` (navegação depois de confirmar), `app/settings.tsx`, `app/(tabs)/today.tsx`;
  `src/features/app/{useAppBootstrap,localDate,toErrorCode,useCurrentDate}.ts`,
  `src/features/onboarding/{useOnboardingGate,useQuestionnaire,useConfirmOnboarding}.ts`,
  `src/features/today/{useTodayQuests,loadProgramState}.ts`, `src/features/profile/useProfileOverview.ts`,
  `src/features/review/ReviewReminder.tsx`, `src/features/settings/useLanguagePreference.ts`,
  `src/features/reminders/{syncReminders,useReminderSettings}.ts` e `scheduler/*`; `src/health/index.ts`;
  `src/state/{onboarding,preferences,review}.ts`; `src/ui/components/Button.tsx`, `src/ui/tokens.ts`;
  `src/i18n/pt-BR.ts` (`settings`, `today.empty`, `errors`), `src/i18n/errors.ts`; `.gitignore` (já tem `backups/` e
  `*.habitrpg.json`, "backups exportados pelo app (F7)"); `app.json`; `package.json`.
- Documentação do SDK 58, lida por um subagente nesta rodada: páginas do `expo-file-system` (API de objetos `File`,
  `Directory`, `Paths`; `new File(Paths.cache, name)`, `create()`, `write()`, `text()`; plataformas Android, iOS,
  tvOS e Expo Go, sem web), do `expo-sharing` (`shareAsync(url, { mimeType, UTI })` resolve `Promise<void>` e não diz
  se a pessoa salvou; `isAvailableAsync`; no web, arquivo local não se compartilha) e do `expo-document-picker`
  (`getDocumentAsync({ type, copyToCacheDirectory, multiple })`, resultado `{ canceled, assets }`, com `uri`, `name`,
  `size`).

#### 1.2 Referências não lidas

- A página do `expo-file-system` é longa e o subagente leu `write()` e `text()` por resumo, não literalmente. O
  `/develop` confere as duas assinaturas e se existem `exists` e `delete()` no `File` antes de escrever o
  `ExpoBackupFiles` (§10.5.2).
- A página do `expo-document-picker` não diz se `type: "application/json"` filtra arquivos JSON no iOS. O plano usa
  `"*/*"` (D201) e deixa a filtragem para a validação.
- Gravações do Life Reset (P1). A F7 não usa nada delas.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D197 | Pasta plana `docs/features/backup-settings/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D198 | Sem migration. O formato do backup espelha as 11 tabelas do schema 6 e `schemaVersion` = `PRAGMA user_version` (`getSchemaVersion`, `db.ts:6`). Os dois ajustes novos ficam em `settings`: `last_backup_at` (instante ISO do último export) e nada mais | Versão própria do formato, separada do schema; tabela nova `backups` | A spec manda gravar a versão do schema ("já informa a versão do schema que o backup precisa gravar"). Uma linha em `settings` basta para a data do último backup, como `anchor_times` na F6. |
| D199 | Porta `BackupFiles` em `src/features/backup/files/`, escolhida pela extensão do arquivo: `index.ts` (iOS, `ExpoBackupFiles`) e `index.web.ts` (web, `MemoryBackupFiles`). Só `ExpoBackupFiles.ts` importa `expo-file-system`, `expo-sharing` e `expo-document-picker`. A de memória guarda os arquivos "compartilhados" e devolve no `pick` um arquivo preparado pelo `/test`; o cenário vem de `EXPO_PUBLIC_MOCK_BACKUP_SCENARIO` (`ok`, padrão; `shareError`; `pickError`) | Chamar os módulos no web; baixar o arquivo pelo navegador | Os três módulos não funcionam no web (§1). É o mesmo molde da F6 (D176, D177): a porta mora na feature, o `/test` lê a lista pelo console e escolhe o cenário por variável. Download e seletor de arquivo do navegador não são automatizáveis com segurança pelo `agent-browser`. |
| D200 | Exportar: grava o JSON em `Paths.cache` com o nome `habit-rpg-AAAA-MM-DD.habitrpg.json` (dia local) e abre a folha de compartilhamento com `mimeType: "application/json"` e `UTI: "public.json"`. Depois que a folha fecha sem erro, grava `last_backup_at` | Gravar em `Paths.document` com `UIFileSharingEnabled`; escolher pasta | A spec pede a folha de compartilhamento. O sufixo `.habitrpg.json` já está no `.gitignore` ("backups exportados pelo app (F7)"), o que impede versionar um backup real com dado de saúde. `shareAsync` resolve `void` e não diz se a pessoa salvou (página do SDK 58), então "último backup" quer dizer "última vez que a folha fechou sem erro" (Q83). |
| D201 | Importar: `getDocumentAsync({ type: "*/*", copyToCacheDirectory: true, multiple: false })` e leitura do texto pelo `File`. Cancelar não é erro | Filtrar por `application/json` | A página não garante o filtro por MIME no iOS. A validação recusa qualquer arquivo que não seja backup. |
| D202 | Formato: `{ "format": "habit-rpg-backup", "schemaVersion": 6, "exportedAt": "<ISO>", "tables": { "<tabela>": [ { "<coluna>": valor } ] } }`, com JSON indentado em 2 espaços. Uma linha do banco vira um objeto por coluna; as colunas de texto com JSON dentro (`answers.payload`, `profiles.baseline`, `quests_state.goal`, `plan_weeks.items`, `settings.value`) seguem como texto | Linhas como arrays; JSON aninhado já decodificado | Objeto por coluna resiste a mudança de ordem de coluna e se lê no app Arquivos. Manter o texto cru garante que exportar e importar devolve exatamente o mesmo banco. |
| D203 | O export leva as 11 tabelas inteiras, com estas exceções: `answers` só com `is_draft = 0` (nota da F2) e `settings` só com `language` e `anchor_times`. `last_backup_at` não vai no arquivo | Levar `settings` inteira | O rascunho é estado de uma tela em andamento. `last_backup_at` descreve este aparelho, não os dados. |
| D204 | Ler e validar são funções puras em `src/data/backup/` (dependem do schema): `parseBackup(text)` faz JSON, envelope, versão, subida de versão e validação das tabelas; `summarizeBackup(tables)` faz o resumo. O SQL fica em `BackupRepository`. O motor não conhece o backup | Validação no motor; no hook | O pedido do ciclo: "em `src/data` se dependem do schema". O schema (colunas, tipos, chaves) é assunto do `src/data`, e assim a validação roda no Vitest sem banco. |
| D205 | O import recusa tudo o que não reconhece (R195): `format` diferente, chave de topo a mais ou a menos, tabela a mais ou faltando, coluna a mais ou faltando, tipo errado (inteiro × texto × nulo), valor fora das listas do motor, data ou instante inválido, JSON interno que não abre, chave de `settings` desconhecida, `is_draft` diferente de 0, id repetido e referência a linha que não existe no próprio arquivo. A recusa nunca toca no banco | Aceitar o que der e ignorar o resto | Regra conservadora do ciclo ("import rejeita o que não reconhece") e `AGENTS.md` § Dados ("import valida antes de gravar"). Validar as referências antes da transação separa "arquivo inválido" (`BACKUP_INVALID`) de "falha ao gravar" (`DB_WRITE_FAILED`). |
| D206 | Versões: `schemaVersion` maior que a do app é recusado com `BACKUP_FROM_NEWER_APP`; menor que `BACKUP_MIN_SCHEMA_VERSION = 6` é `BACKUP_INVALID`; entre os dois, sobe passo a passo por `BACKUP_UPGRADES[n]` (n → n+1) antes de validar. Hoje a tabela de passos está vazia, e um teste obriga um passo novo a cada migration nova | Rodar as migrations do banco sobre um banco temporário | A spec pede migração do JSON ("Import de versão antiga precisa de migração do JSON"). Nenhum backup existe antes da F7, então 6 é a primeira versão. O teste (`backupFormat.test.ts`) e uma linha no `AGENTS.md` impedem que uma migration futura esqueça o backup. |
| D207 | Códigos novos em `DataError`: `BACKUP_NOT_JSON` (arquivo corrompido, o texto não é JSON), `BACKUP_INVALID` (JSON que não é um backup reconhecido), `BACKUP_FROM_NEWER_APP` (versão futura). Erros da porta: `BackupFileError` com `BACKUP_EXPORT_FAILED` e `BACKUP_READ_FAILED`, reconhecido pelo `toErrorCode` | Um código só para tudo | Os três casos pedem ações diferentes da pessoa: escolher outro arquivo, conferir que é um backup do app, atualizar o app. O pedido do ciclo lista os três casos para o `/test`. |
| D208 | Import em dois passos na mesma card: escolher o arquivo valida e mostra o resumo do arquivo e do que está no app agora (§6.3); "Substituir tudo" grava. Gravar = uma transação que apaga as 11 tabelas (filhas primeiro, exceto `settings.last_backup_at`), insere as linhas do arquivo com os ids originais (pais primeiro) e grava `last_backup_at = agora`. Qualquer falha desfaz tudo | Substituir sem resumo; mesclar com o que existe | A spec: "valida, mostra o resumo ... e só então substitui". Manter os ids preserva as chaves estrangeiras entre as tabelas. Gravar `last_backup_at` agora evita pedir um backup de dados que acabaram de sair de um backup; os 7 dias contam a partir da importação. |
| D209 | Depois de importar ou apagar: aplicar o idioma gravado (`applyStoredLanguage`, extraído do `useAppBootstrap`), zerar as sessões em memória (`useReviewSession.finish()`, `useOnboardingSession.reset()`), chamar `requestReminderSync()` sem esperar e levar o app para a rota de entrada (`router.dismissAll()` + `router.replace("/")`) | Pedir para reabrir o app | O idioma pode mudar com o import (Q85). A sessão da revisão guarda a semana adiada sem o id do programa (`state/review.ts:18`) e valeria para o programa importado. A F6 pede a sincronização depois de importar (§10.9 da F6). A rota de entrada decide entre Hoje, revisão e questionário. |
| D210 | Apagar tudo: card no fim dos Ajustes, com duas confirmações em sequência na própria card ("Sim, quero apagar" e depois "Apagar definitivamente"); "Cancelar" volta ao começo nas duas. Apaga as 11 tabelas, inclusive o rascunho e `settings`, menos a linha `language`. **Provisória** a exceção do idioma (Q79) | `Alert.alert` do sistema; apagar também o idioma | O `Alert.alert` do React Native não faz nada no `react-native-web`, e o `/test` roda no web. A confirmação na card segue o padrão do `SkipReasonPicker` da F3. Manter o idioma é a opção que apaga menos e evita a tela trocar de língua no meio do fluxo. |
| D211 | Refazer o questionário reaproveita o rascunho da F2 como marca de "questionário novo em andamento": o botão grava um rascunho vazio (`saveDraft({})`) e abre `/questions`. O gate do onboarding passa a liberar o fluxo quando há programa **e** rascunho (hoje manda para a Hoje sempre que há programa, `app/(onboarding)/_layout.tsx:16`). Ao confirmar, `OnboardingRepository.complete` grava respostas, perfil e programa novos e apaga o rascunho, como no primeiro uso | Flag nova em `settings`; estado em Zustand | Sem coluna e sem chave nova. O rascunho já sobrevive a fechar o app e já é apagado no fim (`OnboardingRepository.ts:30`). Zustand se perderia ao fechar o app no meio. |
| D212 | Ciclo novo = programa novo. O programa anterior fica como estava (quests, semanas, conclusões, revisões, XP); a Hoje, a revisão, os lembretes, o Insight e o Perfil leem o programa mais recente (`ProgramRepository.getLatest`, `ORDER BY id DESC`), como já fazem. XP total e nível continuam, porque `XpRepository.total` soma todos os programas; o Dia N e a sequência recomeçam (Q84) | Marcar o programa anterior como encerrado; mudar `end_date` | "Histórico mantido" (spec) sem mexer em linha antiga. O `ARCHITECTURE.md` já descreve `programs` como "um por questionário confirmado ou ciclo novo". |
| D213 | Depois do Dia 66, a Hoje troca "O próximo ciclo chega numa versão futura do app" (`today.empty.finished`) por um texto que convida a refazer o questionário e um botão "Começar um ciclo novo", que roda o mesmo fluxo do D211. Responde a Q44 do épico no que cabe no corte | Ciclo seguinte automático a partir das metas atingidas | O PRODUCT-SPEC descreve a continuação automática, mas a spec da F7 só pede o ciclo novo por questionário. A continuação muda o motor e fica como Q80. |
| D214 | O questionário refeito começa em branco, na A1 | Pré-preenchido com as respostas anteriores | `PRODUCT-SPEC.md` § Progressão: na mudança de vida "as âncoras antigas somem". Pré-preencher faria o `resumeQuestion` pular para o fim. Q81 registra a outra opção. |
| D215 | O Insight e o Perfil continuam mostrando só o programa atual; o XP total e o nível do Perfil já somam todos | Somar os programas no Insight | Responde a nota da F5 (§10.9 da F5) com o menor raio: nada muda na F5. |
| D216 | Lembrete de backup na Hoje: um card discreto (borda e fundo do card de revisão, sem cor de alerta) acima do check-in, com o título e um botão "Fazer backup" que abre os Ajustes. Aparece com programa e quando `backupReminder` (motor) devolve algo. Some quando o export grava `last_backup_at`. Sem "Agora não" (Q82) | Exportar direto da Hoje; botão de dispensar | Um caminho só para exportar, com o erro e o "último backup" num lugar só (Ajustes). Sem dispensar é a opção que mais protege o dado. |
| D217 | A primeira pergunta do questionário (sem pergunta anterior) mostra o link "Já usou o app? Restaurar um backup", que abre os Ajustes | Restaurar só pelos Ajustes | Sem isso, quem apagou o app ou trocou de aparelho não chega aos Ajustes: sem programa, a rota de entrada leva ao questionário (`app/index.tsx:10`) e os Ajustes só abrem pelo Perfil. Os Ajustes funcionam sem programa (o card de lembretes já trata `noProgram`). |
| D218 | Cards novos nos Ajustes, nesta ordem, abaixo dos atuais: "Backup" (exportar, importar, último backup, resumo), "Refazer o questionário" (só com programa) e "Apagar tudo" (só com algum dado: programa ou rascunho) | Uma tela nova `app/backup.tsx` | A spec põe tudo em `app/settings.tsx`. O `Screen scroll` já acomoda a lista. |
| D219 | `Button` ganha `variant="danger"`: contorno e texto na cor `colors.danger`, fundo `colors.surface`. Usado em "Substituir tudo", "Sim, quero apagar" e "Apagar definitivamente" | Botão primário laranja; só texto vermelho ao lado | Ação destrutiva com a mesma cara da ação principal convida ao toque errado. `colors.danger` já existe (`tokens.ts:10`). |
| D220 | O lembrete de backup vira regra do motor, `backupReminder(input)` em `src/engine/backup/` | Calcular no hook | É regra de produto com número (spec, 7 dias); `cycle-policy` § 3 ("motor primeiro, com teste"). Datas chegam como `LocalDate`, convertidas na borda (`toLocalDate`). |
| D221 | Entrada inválida do `backupReminder` (dia que não é `YYYY-MM-DD`) lança `EngineError("INVALID_PROGRESS_INPUT", { field: "date" })` | Código novo `INVALID_BACKUP_INPUT` | O hook nunca mostra esse erro: esconde o card. Um código novo pediria texto em dois idiomas para algo que ninguém lê. |
| D222 | As duas pontas soltas deixadas para a F7 ficam resolvidas pelo próprio import, sem mudar `AnswersRepository` nem os mappers: o import grava as linhas cruas, com a `questionnaire_version` de cada uma, e valida o JSON das colunas antes de gravar | Mudar `AnswersRepository.save` para receber a versão; validar o JSON em `getLatest` | O import não passa por `save`. Com a validação na entrada, JSON quebrado só chegaria ao banco por um repositório do próprio app. |
| D223 | Toque repetido: cada hook trava em `useRef` (padrão de `useLanguagePreference.ts:23`). Enquanto exporta, importa ou apaga, os botões das três cards ficam desabilitados | Travar só o botão tocado | Exportar no meio de um import leria um banco pela metade. |

### 3. Dados (SQLite)

#### 3.1 Tabelas

Nenhuma tabela nova, nenhuma coluna nova. A tabela `settings` (`0001_init.ts:8`) ganha uma chave:

| Chave | Valor | Ausente | Nome alternativo considerado |
|-------|-------|---------|------------------------------|
| `last_backup_at` | instante ISO do último export cuja folha fechou sem erro, ou da última importação | nunca houve backup neste aparelho | `backup_exported_at` (descartado: a importação também grava) |

Valor que não abre como data é tratado como ausente (`parseLastBackupAt`).

#### 3.2 Migration

**N/A.** `schemaVersion` dos backups da F7 = 6.

#### 3.3 Dados existentes e export

O programa em andamento não muda. Este é o primeiro formato de export do app. Quem mexer no schema a partir daqui
cria uma migration **e** um passo em `BACKUP_UPGRADES`, e atualiza `BACKUP_TABLES`; dois testes falham se faltar
um deles (§9).

Colunas por tabela, na ordem em que o import insere (pais primeiro; o apagar segue a ordem inversa):

| Tabela | Colunas e verificação (além de inteiro/texto/nulo) |
|--------|----------------------------------------------------|
| `settings` | `key` ∈ {`language`, `anchor_times`}; `value` texto (para `language`, ∈ `SUPPORTED_LANGUAGES`; para `anchor_times`, JSON objeto); `updated_at` instante |
| `answers` | `id` único; `questionnaire_version` inteiro de 1 a `QUESTIONNAIRE_VERSION`; `payload` JSON objeto; `created_at` instante; `is_draft` = 0 |
| `profiles` | `id`; `answers_id` → `answers.id`; `pillar_*` (7) inteiros; `focus` ∈ `PILLARS`; `reset_type` ∈ `RESET_TYPES`; `attribute_*` (5) inteiros; `baseline` nulo ou JSON objeto; `created_at` instante |
| `programs` | `id`; `profile_id` → `profiles.id`; `start_date`, `end_date` dia; `dose_level` ∈ `DOSE_LEVELS`; `streak_contract` nulo ou ∈ `STREAK_CONTRACTS`; `created_at` instante |
| `quests_state` | `id`; `program_id` → `programs.id`; `quest_id` ∈ catálogo; `anchor` ∈ `ANCHORS`; `goal` JSON objeto com `kind`; `substitute` nulo ou texto; `start_date` dia; `status` ∈ `QUEST_STATUSES`; `status_since` nulo ou dia; `origin` ∈ `QUEST_ORIGINS` |
| `plan_weeks` | `id`; `program_id` → `programs.id`; `week_number` inteiro ≥ 1; `start_date` dia; `items` JSON array de objetos com `questId` do catálogo; `created_at` instante |
| `completions` | `id`; `program_id`; `quest_id` ∈ catálogo; `date` dia; `minimal` 0 ou 1; `created_at` instante |
| `weekly_reviews` | `id`; `program_id`; `week_number` ≥ 1; `quest_id` ∈ catálogo; `done`, `scheduled` inteiros ≥ 0; `automaticity`, `liking` nulo ou inteiro; `outcome` ∈ `REVIEW_OUTCOMES`; `created_at` instante |
| `checkins` | `date` dia, único; `energy` ∈ `ENERGY_LEVELS`; `updated_at` instante |
| `skips` | `id`; `program_id`; `quest_id` ∈ catálogo; `date` dia; `reason` nulo ou ∈ `SKIP_REASONS`; `created_at` instante |
| `xp_ledger` | `id`; `program_id`; `kind` ∈ `XP_KINDS`; `amount` inteiro; `date` dia; `quest_id` nulo ou catálogo; `completion_id` nulo ou → `completions.id`; `week_number`, `streak_days` nulo ou inteiro; `created_at` instante |

O `/develop` confere no `ReviewRepository` se `status_since` é dia ou instante e ajusta a verificação; o resto sai das
migrations e dos mappers lidos. As restrições `UNIQUE` compostas (`program_id, quest_id, date` etc.) e os índices
parciais do `xp_ledger` ficam com o SQLite: violação dentro da transação desfaz tudo e vira `DB_WRITE_FAILED`.

O arquivo carrega o `baseline` de saúde do perfil (passos, sono). Ele sai do aparelho só quando você toca em
"Exportar" (`feature-analysis-guide.md` §6). As fixtures de teste usam valores fictícios.

#### 3.4 Origem de cada campo do resumo e do lembrete

| Campo | Origem |
|-------|--------|
| Data do backup | `exportedAt` do arquivo |
| Ciclos | linhas de `programs` no arquivo |
| Ciclo atual (Dia 1 e Dia 66) | `programs` de maior `id` no arquivo: `start_date`, `end_date` |
| Conclusões e última conclusão | `completions` do arquivo (todas, de todos os ciclos); maior `date` |
| XP | soma de `xp_ledger.amount` do arquivo |
| "No app agora" | a mesma função sobre `BackupRepository.read()` |
| Último backup (Ajustes e Hoje) | `settings.last_backup_at` convertido para o dia local na borda |
| Primeiro Dia 1 do aparelho | `ProgramRepository.getFirstStartDate()` (`programs` de menor `id`) |
| Questionário novo em andamento | `AnswersRepository.getDraft()` com programa existente |

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts`: `BackupReminderInput` e `BackupReminder`. Função pública nova:
`backupReminder` (§10.1.3). Nenhum tipo existente muda; nada quebra.

Tipos novos em `src/data/backup/schema.ts` (não são do motor): `BackupTable`, `BackupRow`, `BackupTables`,
`BackupDocument`, `BackupColumn`, `BackupContentSummary`. Códigos novos em `DataErrorCode` (D207).

### 5. Saúde

**N/A.** A F7 não lê nem escreve no Apple Health; o `baseline` já gravado vai no arquivo como as outras colunas.

### 6. Telas

#### 6.1 Rotas

Nenhuma rota nova. Mudam:

- `app/settings.tsx`: três cards novos (D218).
- `app/(tabs)/today.tsx`: card do lembrete de backup; botão "Começar um ciclo novo" depois do Dia 66.
- `app/(onboarding)/_layout.tsx`: libera o fluxo com programa e rascunho (D211).
- `app/(onboarding)/questions.tsx`: link "Restaurar um backup" na primeira pergunta (D217).

`app/index.tsx` não muda: com programa vai para a Hoje, mesmo com um questionário refeito pela metade (ele continua
pelos Ajustes).

#### 6.2 Hooks

| Hook | Caso de uso |
|------|-------------|
| `useBackupStatus()` | Lê `last_backup_at`, se há programa e se há questionário novo em andamento; relê ao ganhar foco |
| `useExportBackup(onDone)` | `BackupRepository.export(now)` → `serializeBackup` → `files.share` → grava `last_backup_at`; erro traduzido; trava |
| `useImportBackup()` | `files.pick()` → `parseBackup` → resumo do arquivo e do app; `confirm()` → `BackupRepository.replaceAll` → `afterDataReplaced`; `cancel()`; trava |
| `useEraseAll()` | Passo 0 → 1 → 2; `confirm()` no passo 2 → `BackupRepository.eraseAll` → `afterDataReplaced`; `cancel()`; trava |
| `useRedoQuestionnaire()` | `start()`: grava o rascunho vazio se não houver e abre `/questions`; `discard()`: apaga o rascunho; trava |
| `useBackupReminder(today)` | Lê `last_backup_at` e o primeiro Dia 1 e roda `backupReminder`; erro esconde o card; relê ao ganhar foco |
| `useOnboardingGate()` (existente) | Passa a devolver `hasDraft` além de `hasProgram` |

`afterDataReplaced()` (`src/features/backup/afterDataReplaced.ts`) faz o D209, menos a navegação, que fica na tela.

#### 6.3 Componentes e estados

| Componente | Onde | Estados |
|------------|------|---------|
| `BackupCard` | `src/features/backup/` | carregando (botões desabilitados); sem backup ("Nenhum backup exportado ainda."); com backup ("Último backup exportado em 10 nov."); exportando (`loading` no botão); erro de export (`errors.<code>`, `tone="danger"`, `accessibilityRole="alert"`); escolhendo/validando (`loading` em "Importar"); erro de import (texto traduzido, nada mais muda); resumo (`ImportSummary`); substituindo (`loading` em "Substituir tudo", "Cancelar" desabilitado); erro ao substituir (`DB_WRITE_FAILED`, o resumo continua) |
| `ImportSummary` | `src/features/backup/` | bloco "No arquivo": data do backup, ciclos, ciclo atual de/até (ou "Sem programa"), conclusões (`_zero`/`_one`/`_other`) e a última, XP; bloco "No app agora": conclusões e a última; aviso; "Substituir tudo" (`danger`) e "Cancelar" |
| `RedoQuestionnaireCard` | `src/features/backup/` | sem rascunho (explicação + "Refazer o questionário"); com rascunho ("Você começou a refazer o questionário." + "Continuar" + "Descartar respostas novas"); salvando; erro |
| `EraseAllCard` | `src/features/backup/` | passo 0 (explicação + "Apagar tudo" `danger`); passo 1 ("Apagar tudo?" + "Sim, quero apagar" + "Cancelar"); passo 2 ("Última confirmação" + "Apagar definitivamente" + "Cancelar"); apagando; erro (volta ao passo 0 com o texto) |
| `BackupReminder` | `src/features/backup/` | título "Você ainda não exportou um backup." ou "Último backup há N dias." (`_one`/`_other`), texto curto e "Fazer backup" |

Toque repetido: D223. O passo 1 → 2 da confirmação dupla não tem gravação; um segundo toque rápido em "Sim, quero
apagar" só leva ao passo 2, nunca apaga (o apagar exige o botão do passo 2, que aparece em outra posição).

Áreas de toque: `Button` tem `MIN_TOUCH_SIZE`; o link da primeira pergunta é um `Button variant="secondary"`.

#### 6.4 Direção visual

Os três cards dos Ajustes seguem os atuais (`Card` + `SectionLabel` + `AppText tone="muted"`). No card de backup,
"Exportar backup" é o botão primário e "Importar backup" o secundário, lado a lado em telas largas e empilhados
abaixo de 360 pt (o `/test` mede no 375). O resumo do import usa linhas `AppText` simples, com os dois blocos
separados por `SectionLabel`. "Apagar tudo" fica por último, sozinho, com o botão `danger`. O lembrete da Hoje copia
o `ReviewReminder` com a borda `colors.border` em vez de `colors.accent`, para ficar abaixo da revisão em peso
visual. Nenhum token novo.

### 7. Regras

#### 7.1 Regras do motor

| # | Regra | Origem | Constante | Teste (`backupReminder.test.ts`) |
|---|-------|--------|-----------|----------------------------------|
| R190 | Lembrete de backup quando o último backup tem mais de 7 dias | spec, corte ("se o último tiver mais de 7 dias") | `BACKUP_REMINDER_DAYS = 7` | "lembra quando o último backup tem mais de 7 dias", "não lembra com 7 dias exatos", "não lembra com backup de hoje" |
| R191 | Sem backup nenhum, conta a partir do Dia 1 do primeiro programa do aparelho. **Provisória** (Q78) | sem origem | `BACKUP_REMINDER_DAYS` | "sem backup, lembra 8 dias depois do primeiro Dia 1", "sem backup, não lembra no Dia 8 do primeiro programa" |
| R192 | Sem programa, sem lembrete | spec, § Situação (o backup protege o histórico) | - | "sem programa não lembra" |

Além das regras: "devolve os dias desde a referência" (para o título), "mesma entrada, mesma saída" e "dia inválido
lança INVALID_PROGRESS_INPUT".

#### 7.2 Regras do backup (`src/data`)

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R193 | O export leva as 11 tabelas, sem rascunho, com `settings` só de `language` e `anchor_times`, e grava `schemaVersion` = `user_version` | spec, corte; `AGENTS.md` § Dados; nota da F2; D203 | `BACKUP_FORMAT`, `BACKUP_SETTINGS_KEYS`, `BACKUP_TABLES` | `BackupRepository.test.ts`: "exporta todas as tabelas sem o rascunho", "exporta só idioma e horários dos ajustes", "grava a versão do schema" |
| R194 | Texto que não é JSON é recusado com `BACKUP_NOT_JSON`, sem tocar no banco | spec, sinal de pronto | - | `backupFormat.test.ts`: "arquivo truncado é recusado como corrompido"; `BackupRepository.test.ts`: "import recusado não muda o banco" |
| R195 | JSON que não é backup reconhecido é recusado com `BACKUP_INVALID` (lista do D205) | spec, sinal de pronto; `AGENTS.md` § Dados; regra conservadora do ciclo | `BACKUP_TABLES` | um teste por item do D205 |
| R196 | Versão maior que a do app é recusada com `BACKUP_FROM_NEWER_APP`; abaixo da mínima, `BACKUP_INVALID`; entre as duas, sobe passo a passo | spec, riscos ("Import de versão antiga precisa de migração do JSON"); D206 | `CURRENT_SCHEMA_VERSION`, `BACKUP_MIN_SCHEMA_VERSION = 6`, `BACKUP_UPGRADES` | "versão futura é recusada", "versão abaixo da mínima é recusada", "toda versão entre a mínima e a atual tem passo de subida", "a subida roda em ordem" (com um passo de teste injetado) |
| R197 | Importar substitui tudo numa transação, depois do resumo; falha no meio desfaz tudo; `last_backup_at` = agora | spec, corte; `AGENTS.md` § Dados (transação); D208 | - | "exportar, apagar tudo e importar devolve o mesmo banco", "devolve o mesmo Dia N, XP e sequência" (sinal de pronto), "falha no meio da gravação desfaz tudo", "importar grava a data do último backup" |
| R198 | Apagar tudo exige duas confirmações e mantém só o idioma. **Provisória** a exceção (Q79) | spec, corte; regra conservadora do ciclo | - | "apagar tudo esvazia as tabelas e mantém o idioma" (dados); duas confirmações no `/test` (T11) |
| R199 | Refazer o questionário cria um programa novo e mantém os anteriores intactos; o XP total soma todos | spec, corte; `PRODUCT-SPEC.md` § Progressão ("Mudança de vida"); KB-13; D212 | - | `OnboardingRepository.test.ts`: "confirmar com programa existente cria outro e mantém o anterior"; `XpRepository.test.ts` já cobre a soma |
| R200 | O resumo conta ciclos, conclusões, a última conclusão, o XP e as datas do ciclo atual | spec, corte ("datas, nº de conclusões") | - | `backupFormat.test.ts`: "resumo de um backup com dois ciclos", "resumo sem programa" |

Pureza: `parseBackup`, `validateTables`, `upgradeTables` e `summarizeBackup` não leem relógio; o instante do export
chega por parâmetro. Ordenação explícita: as tabelas seguem `BACKUP_TABLE_NAMES`; as linhas, a chave primária
(`ORDER BY id`, `ORDER BY key`, `ORDER BY date`).

**Casos de referência:** a F7 não afeta `life-reset-run-1/2` (que ainda não existem, P1).

### 8. i18n

Árvores novas em pt-BR e en, mesma estrutura (§10.6): `settings.backup.*` (com `summary.*`), `settings.redo.*`,
`settings.erase.*`, `today.backupReminder.*`, `today.newCycle`, `questionnaire.restoreBackup` e
`errors.{BACKUP_NOT_JSON,BACKUP_INVALID,BACKUP_FROM_NEWER_APP,BACKUP_EXPORT_FAILED,BACKUP_READ_FAILED}`. Muda o texto de
`today.empty.finished` nos dois idiomas. Datas pelo `Intl.DateTimeFormat` com `{ day: "numeric", month: "short",
year: "numeric" }` no idioma atual, como `FormedHabitList.tsx:12` (com o ano, porque um backup pode ter mais de um ano).

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/backupReminder.test.ts` (novo) | R190 a R192, determinismo, entrada inválida |
| Dados, puro | `src/data/__tests__/backupFormat.test.ts` (novo) | R194 a R196 e R200: envelope, cada recusa do D205 com o código certo, versão futura e abaixo da mínima, passos de subida (com uma tabela injetada), resumo, nome do arquivo, `serializeBackup` → `parseBackup` devolve o mesmo documento |
| Dados, banco | `src/data/__tests__/BackupRepository.test.ts` (novo) | R193, R197, R198: export com rascunho e `last_backup_at` de fora; ida e volta (exportar, apagar, importar e exportar de novo dá as mesmas tabelas); `programSummary` igual antes e depois (Dia N, XP, sequência); falha forçada no meio (tabela renomeada) desfaz tudo; apagar mantém só `language`; **deriva do schema**: as colunas de `BACKUP_TABLES` batem com `PRAGMA table_info` depois de todas as migrations |
| Dados | `ProgramRepository.test.ts`, `SettingsRepository.test.ts`, `OnboardingRepository.test.ts`, `lastBackupMapper.test.ts` (novo) | `getFirstStartDate`; chave `last_backup_at`; R199; data inválida vira nulo |
| Fixture | `src/data/__tests__/backupFixtures.ts` (novo) | Backup fictício com dois ciclos, sobre o `seedProgram`; nenhum dado real de saúde |
| i18n | `parity.test.ts`, `plurals.test.ts` (sem mudança) | chaves e plurais novos nos dois idiomas |
| Telas e porta | `/test` (§10) | exportar, importar, recusas, apagar, refazer, lembrete, idiomas, telas pequenas |

Sem teste unitário em `src/features/backup` (o `AGENTS.md` § Testes só prevê motor, dados e i18n). A porta de memória
é verificada no navegador; a do Expo, no roteiro manual (P10).

#### 9.1 O que o `/test` vai percorrer

Ver §10 (receitas e critérios T1 a T22).

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390 × 844 e 375 × 667, em pt-BR e en.

**Servidor.** `EXPO_PUBLIC_MOCK_BACKUP_SCENARIO=<cenário> EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=granted CI=1 pnpm web`.

| Cenário | `share` | `pick` |
|---------|---------|--------|
| `ok` (padrão, variável ausente ou desconhecida) | guarda o arquivo na lista | devolve o arquivo preparado e o tira da fila; sem arquivo preparado, devolve `null` (como cancelar) |
| `shareError` | lança `BACKUP_EXPORT_FAILED` | como `ok` |
| `pickError` | como `ok` | lança `BACKUP_READ_FAILED` |

**Porta pelo console.** Pegar o módulo `src/features/backup/files/index.web.ts` em `__r.getModules()` pelo
`verboseName` (como a F6 fez com o scheduler) e usar `mod.getBackupFiles()`: `listShared()` devolve `{ name, text }`
de cada export; `stage({ name, text })` prepara o próximo `pick`. O banco segue pelo console como na F3
(`openDatabase()`, `db.all`/`db.run`); os lembretes, pelo `listScheduled()` da F6.

**Chegar a um programa.** Como na §10 da F6 (questionário com A2 Saúde + Carreira, S11 Acordar + Café da manhã).
Concluir duas quests no Dia 1 para ter conclusões e XP.

**Recuar o programa N dias** (receita da F4):

```sql
UPDATE programs SET start_date = date(start_date, '-N days'), end_date = date(end_date, '-N days');
UPDATE quests_state SET start_date = date(start_date, '-N days');
UPDATE plan_weeks SET start_date = date(start_date, '-N days');
```

**Data do último backup:** `UPDATE settings SET value = '<ISO de N dias atrás>' WHERE key = 'last_backup_at'`, ou
`DELETE` da linha para "nunca".

**Arquivos de teste**, montados no console a partir do texto de um export (`listShared()[0].text`):

| Caso | Como montar |
|------|-------------|
| válido | o texto como está |
| corrompido | `text.slice(0, 200)` |
| inválido | `JSON.stringify({ format: "other" })`; e um segundo com `completions[0].program_id = 999` |
| versão futura | `JSON.parse(text)` com `schemaVersion: 99`, de novo em texto |

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Exportar (`ok`) | Ajustes → "Exportar backup": `listShared()` com 1 arquivo `habit-rpg-<hoje>.habitrpg.json`; o texto abre como JSON com `format` `habit-rpg-backup`, `schemaVersion` 6 e as 11 tabelas; as contagens batem com `SELECT COUNT(*)` de cada tabela (`answers` sem rascunho; `settings` só `language` e `anchor_times`); o card passa a "Último backup exportado em <hoje>"; `settings.last_backup_at` gravado |
| T2 | Exportar com erro (`shareError`) | "Não foi possível exportar o backup. Tente de novo."; `last_backup_at` igual ao de antes |
| T3 | Importar válido, cancelar | Exportar, concluir mais uma quest, preparar o texto exportado e tocar "Importar backup": o resumo mostra a data do backup, 1 ciclo, o ciclo atual de/até, N conclusões e o XP do arquivo, e "No app agora" com N+1; "Cancelar" fecha o resumo e o banco continua com N+1 |
| T4 | Importar válido, substituir | Repetir e tocar "Substituir tudo": o app volta para a Hoje; o banco tem N conclusões; o cabeçalho mostra o mesmo Dia N, XP e sequência de antes do export (sinal de pronto da spec); voltar pelo navegador não cai nos Ajustes com o resumo aberto nem no questionário |
| T5 | Apagar e importar (sinal de pronto) | Exportar; apagar tudo (T11); na A1, "Já usou o app? Restaurar um backup" abre os Ajustes; importar o arquivo: a Hoje volta com o mesmo Dia N, XP e sequência |
| T6 | Corrompido | Arquivo truncado: "Este arquivo está corrompido ou não é um backup do app."; sem resumo; contagens iguais |
| T7 | Inválido | `{ "format": "other" }` e o de `program_id` 999: "Este arquivo não é um backup do app que dê para restaurar. Nada foi alterado."; contagens iguais |
| T8 | Versão futura | `schemaVersion` 99: "Este backup veio de uma versão mais nova do app. Atualize o app e tente de novo."; contagens iguais |
| T9 | Cancelar e erro ao ler | Sem arquivo preparado (`ok`): nada acontece e nenhum erro aparece. `pickError`: "Não foi possível abrir o arquivo. Tente de novo." |
| T10 | Erro ao gravar | Preparar um válido; `ALTER TABLE skips RENAME TO skips_off;`; "Substituir tudo": "Não foi possível salvar. Tente de novo."; todas as contagens iguais às de antes (transação desfeita); restaurar a tabela |
| T11 | Apagar tudo | "Apagar tudo" → "Sim, quero apagar" → "Apagar definitivamente": o app abre a A1; as 11 tabelas vazias menos `settings.language`; o idioma escolhido continua; `listScheduled()` vazio. "Cancelar" no passo 1 e no passo 2 volta ao passo 0 e não apaga nada |
| T12 | Refazer e descartar | Ajustes → "Refazer o questionário": A1 em branco; voltar pelo navegador: os Ajustes mostram "Você começou a refazer o questionário." com "Continuar" e "Descartar respostas novas"; a Hoje continua com o programa de antes; "Descartar" apaga o rascunho (`answers` sem `is_draft = 1`) |
| T13 | Refazer até o fim | "Continuar", responder e confirmar: a Hoje abre no Dia 1 do programa novo; `programs` tem 2 linhas e as conclusões e o XP do primeiro continuam no banco; o Perfil mostra o XP total somando os dois; o Insight mostra só o programa novo; `listScheduled()` tem as quests novas; voltar não cai no questionário |
| T14 | Depois do Dia 66 | Recuar 66: a Hoje diz que os 66 dias terminaram, convida a refazer o questionário e mostra "Começar um ciclo novo", que abre a A1 |
| T15 | Lembrete de backup | Sem `last_backup_at`: recuar 7 (Dia 8), sem card; recuar mais 1 (Dia 9), card "Você ainda não exportou um backup."; "Fazer backup" abre os Ajustes; exportar e voltar: o card some. Com `last_backup_at` de 8 dias atrás: "Último backup há 8 dias."; com 7 dias, sem card |
| T16 | Lembretes depois de cada operação | `listScheduled()` antes e depois: depois do import, os itens seguem o programa importado; depois de apagar, vazio; depois do ciclo novo, as quests novas |
| T17 | Idioma do arquivo | App em pt-BR, importar um backup exportado com o app em en: depois de substituir, o app inteiro está em en e o seletor de idioma marca English |
| T18 | Primeiro uso | Contexto novo do navegador (sem banco): a A1 mostra "Já usou o app? Restaurar um backup"; os Ajustes abrem sem os cards de refazer e apagar; importar um válido leva à Hoje |
| T19 | Toque repetido | Dois cliques seguidos pelo DOM em "Exportar backup": um arquivo só na lista; em "Substituir tudo": uma importação, sem erro; em "Apagar definitivamente": sem erro e banco vazio uma vez; em "Refazer o questionário": um rascunho só |
| T20 | Telas pequenas | 375 × 667: os cards dos Ajustes, o resumo e as duas confirmações sem rolagem horizontal (`scrollWidth` 375), botões com 44 pt ou mais, nenhum texto cortado; o card da Hoje sem empurrar a revisão para fora |
| T21 | Idiomas | Tudo em pt-BR e en, sem chave crua: títulos, resumo com plural de conclusões (0, 1 e N) e de dias, datas formatadas no idioma, os cinco `errors.*`, `accessibilityLabel` dos botões |
| T22 | Revisão pendente no arquivo | Exportar com o programa recuado 7 dias e a revisão da semana 1 por fazer, importar no Dia 1 de outro programa: depois de substituir, o app abre a revisão da semana 1 |

**Só no iPhone (🔒, roteiro manual P10 e P11):** a folha de compartilhamento do iOS; salvar no app Arquivos e o nome
do arquivo lá (sem `.json.json`); abrir o arquivo no Arquivos e ler o JSON; o seletor de documentos do iOS
(Arquivos e iCloud Drive) e a leitura do arquivo escolhido; cancelar o seletor; a ida e volta exportar → apagar →
importar no SQLite nativo; o idioma aplicado depois do import no Hermes; levar os dados do Expo Go para o build de
desenvolvimento da F9 (P12).

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  constants.ts                     (alterado) BACKUP_REMINDER_DAYS
  types.ts                         (alterado) BackupReminderInput, BackupReminder
  backup/
    reminder.ts                    (novo) backupReminder
    index.ts                       (novo)
  __tests__/backupReminder.test.ts (novo)
```

#### 10.1.2 Constantes

```ts
// The spec asks for a weekly backup reminder once the last one is older than this.
export const BACKUP_REMINDER_DAYS = 7;
```

#### 10.1.3 Tipos e assinaturas

```ts
// types.ts
export interface BackupReminderInput {
  /** Local day of the last export or import; null when this device never had one. */
  lastBackupOn: LocalDate | null;
  /** Day 1 of the first program on the device; null before any program. */
  firstProgramStart: LocalDate | null;
  today: LocalDate;
}

export interface BackupReminder {
  lastBackupOn: LocalDate | null;
  /** Days from the last backup (or the first Day 1) to today. */
  daysSince: number;
}

// backup/reminder.ts
/** The reminder to show on Today, or null when the last backup is recent enough. */
export function backupReminder(input: BackupReminderInput): BackupReminder | null;
```

Lógica: sem `firstProgramStart`, `null`; `reference = lastBackupOn ?? firstProgramStart`; `daysSince =
daysBetween(reference, today)`; devolve `{ lastBackupOn, daysSince }` só quando `daysSince > BACKUP_REMINDER_DAYS`.
Dia que não passa em `isLocalDate` lança `EngineError("INVALID_PROGRESS_INPUT", { field: "date" })`.

### 10.2 Data

#### 10.2.1 Migration

**N/A** (D198).

#### 10.2.2 Árvore

```
src/data/
  errors.ts                         (alterado) BACKUP_NOT_JSON, BACKUP_INVALID, BACKUP_FROM_NEWER_APP
  backup/
    schema.ts                       (novo) formato, tabelas, colunas, versões
    validate.ts                     (novo) validateTables
    upgrade.ts                      (novo) BACKUP_UPGRADES, upgradeTables
    parse.ts                        (novo) parseBackup
    serialize.ts                    (novo) serializeBackup, backupFileName
    summary.ts                      (novo) summarizeBackup
    index.ts                        (novo)
  mappers/lastBackupMapper.ts       (novo) parseLastBackupAt
  repositories/
    BackupRepository.ts             (novo) export, read, replaceAll, eraseAll
    SettingsRepository.ts           (alterado) SETTINGS_KEYS.lastBackupAt
    ProgramRepository.ts            (alterado) getFirstStartDate
  __tests__/
    backupFormat.test.ts            (novo)
    BackupRepository.test.ts        (novo)
    backupFixtures.ts               (novo)
    lastBackupMapper.test.ts        (novo)
    ProgramRepository.test.ts       (alterado)
    SettingsRepository.test.ts      (alterado)
    OnboardingRepository.test.ts    (alterado)
```

#### 10.2.3 Tipos e assinaturas

```ts
// backup/schema.ts
export const BACKUP_FORMAT = "habit-rpg-backup";
export const BACKUP_FILE_PREFIX = "habit-rpg-";
export const BACKUP_FILE_SUFFIX = ".habitrpg.json";
export const BACKUP_MIN_SCHEMA_VERSION = 6;
export const CURRENT_SCHEMA_VERSION = Math.max(...MIGRATIONS.map((migration) => migration.version));

export const BACKUP_TABLE_NAMES = [
  "settings", "answers", "profiles", "programs", "quests_state", "plan_weeks",
  "completions", "weekly_reviews", "checkins", "skips", "xp_ledger",
] as const;
export type BackupTable = (typeof BACKUP_TABLE_NAMES)[number];

export const BACKUP_SETTINGS_KEYS = [SETTINGS_KEYS.language, SETTINGS_KEYS.anchorTimes] as const;

export type BackupValueCheck =
  | { kind: "localDate" }
  | { kind: "instant" }
  | { kind: "oneOf"; values: readonly (string | number)[] }
  | { kind: "questId" }
  | { kind: "jsonObject" }
  | { kind: "jsonArray" }
  | { kind: "range"; min: number; max?: number }
  | { kind: "references"; table: BackupTable; column: string };

export interface BackupColumn {
  name: string;
  type: "integer" | "text";
  nullable: boolean;
  checks?: readonly BackupValueCheck[];
}

export interface BackupTableSpec {
  name: BackupTable;
  /** Column used to order rows on export and to find duplicates. */
  key: string;
  columns: readonly BackupColumn[];
}

/** One entry per table, in insert order (parents first). */
export const BACKUP_TABLES: readonly BackupTableSpec[];

export type BackupRow = Readonly<Record<string, SqlValue>>;
export type BackupTables = Readonly<Record<BackupTable, readonly BackupRow[]>>;

export interface BackupDocument {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  /** ISO instant. */
  exportedAt: string;
  tables: BackupTables;
}

export interface BackupContentSummary {
  cycles: number;
  current: { startDate: LocalDate; endDate: LocalDate } | null;
  completions: number;
  lastCompletionOn: LocalDate | null;
  totalXp: number;
}

// backup/validate.ts: throws DataError("BACKUP_INVALID")
export function validateTables(tables: unknown): BackupTables;

// backup/upgrade.ts
export type BackupUpgrade = (tables: Record<string, unknown>) => Record<string, unknown>;
/** Key n turns a version n backup into version n + 1. */
export const BACKUP_UPGRADES: Readonly<Record<number, BackupUpgrade>> = {};
export function upgradeTables(
  tables: Record<string, unknown>,
  from: number,
  to: number,
  upgrades?: Readonly<Record<number, BackupUpgrade>>,
): Record<string, unknown>;

// backup/parse.ts: throws BACKUP_NOT_JSON, BACKUP_INVALID or BACKUP_FROM_NEWER_APP
export function parseBackup(text: string): BackupDocument;

// backup/serialize.ts
export function serializeBackup(document: BackupDocument): string; // JSON.stringify(document, null, 2)
export function backupFileName(day: LocalDate): string; // habit-rpg-2026-11-10.habitrpg.json

// backup/summary.ts
export function summarizeBackup(tables: BackupTables): BackupContentSummary;

// mappers/lastBackupMapper.ts
export function parseLastBackupAt(value: string | null): Date | null;
```

`parseBackup`, passo a passo: `JSON.parse` (falha → `BACKUP_NOT_JSON`); objeto com exatamente `format`,
`schemaVersion`, `exportedAt`, `tables` e `format === BACKUP_FORMAT` (senão `BACKUP_INVALID`); `schemaVersion`
inteiro (senão `BACKUP_INVALID`); maior que `CURRENT_SCHEMA_VERSION` → `BACKUP_FROM_NEWER_APP`; menor que
`BACKUP_MIN_SCHEMA_VERSION` → `BACKUP_INVALID`; `exportedAt` instante válido; `upgradeTables` até a versão atual;
`validateTables`. Devolve o documento com `schemaVersion = CURRENT_SCHEMA_VERSION`.

`validateTables`: chaves = `BACKUP_TABLE_NAMES` exatas; cada tabela é array de objetos; cada objeto tem exatamente as
colunas da spec; tipo e nulo conferidos (`Number.isInteger` para inteiro, nada de booleano); checks; ids únicos pela
`key`; referências conferidas depois de ler todas as tabelas. A mensagem do `DataError` não leva detalhe para a
tela; o `cause` leva `"<tabela>[<linha>].<coluna>"` para o console do `/develop`.

#### 10.2.4 Repositório

```ts
export class BackupRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Every table as the backup carries it, ordered by key; no draft answers, only the backed-up settings. */
  async read(): Promise<BackupTables>;

  async export(now: Date): Promise<BackupDocument>; // getSchemaVersion + read + exportedAt = now.toISOString()

  /** Deletes every table (children first) and writes the document's rows, then last_backup_at = now. All or nothing. */
  async replaceAll(document: BackupDocument, now: Date): Promise<void>;

  /** Deletes every table and every setting except the language. All or nothing. */
  async eraseAll(): Promise<void>;
}
```

SQL montado só a partir de `BACKUP_TABLES` (nomes de tabela e coluna vêm da constante, nunca do arquivo):

```sql
SELECT key, value, updated_at FROM settings WHERE key IN (?, ?) ORDER BY key;
SELECT id, questionnaire_version, payload, created_at, is_draft FROM answers WHERE is_draft = 0 ORDER BY id;
SELECT <colunas> FROM <tabela> ORDER BY <key>;            -- demais tabelas
DELETE FROM <tabela>;                                       -- ordem inversa de BACKUP_TABLES
DELETE FROM settings WHERE key <> 'last_backup_at';         -- no replaceAll
DELETE FROM settings WHERE key <> 'language';               -- no eraseAll
INSERT INTO <tabela> (<colunas>) VALUES (?, …);             -- ordem de BACKUP_TABLES, uma linha por vez
INSERT INTO settings (key, value, updated_at) VALUES ('last_backup_at', ?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;
```

Falhas de escrita viram `DataError("DB_WRITE_FAILED")`, como nos outros repositórios. `sqlite_sequence` não precisa
de ajuste: o SQLite sobe o contador quando a linha inserida tem id maior.

Outras mudanças:

```ts
// SettingsRepository.ts
export const SETTINGS_KEYS = {
  language: "language",
  anchorTimes: "anchor_times",
  lastBackupAt: "last_backup_at",
} as const;

// ProgramRepository.ts
/** Day 1 of the first program saved on the device; null before any program. */
async getFirstStartDate(): Promise<LocalDate | null>; // SELECT start_date FROM programs ORDER BY id LIMIT 1

// errors.ts
export type DataErrorCode =
  | "DB_OPEN_FAILED" | "DB_MIGRATION_FAILED" | "DB_WRITE_FAILED"
  | "BACKUP_NOT_JSON" | "BACKUP_INVALID" | "BACKUP_FROM_NEWER_APP";
```

### 10.3 Health

**N/A.**

### 10.4 UI

`src/ui/components/Button.tsx`: `variant?: "primary" | "secondary" | "danger"`. `danger` = fundo `colors.surface`,
borda 1 e texto `colors.danger`, indicador de carregamento em `colors.danger`. Sem token novo.

### 10.5 App

#### 10.5.1 Árvore

```
src/features/backup/
  files/
    types.ts                  (novo) BackupFile, BackupFiles
    errors.ts                 (novo) BackupFileError, isBackupFileError
    ExpoBackupFiles.ts        (novo) única que importa expo-file-system, expo-sharing, expo-document-picker
    MemoryBackupFiles.ts      (novo) web e /test, cenário por EXPO_PUBLIC_MOCK_BACKUP_SCENARIO
    index.ts                  (novo) getBackupFiles (iOS)
    index.web.ts              (novo) getBackupFiles (web)
  afterDataReplaced.ts        (novo)
  useBackupStatus.ts          (novo)
  useExportBackup.ts          (novo)
  useImportBackup.ts          (novo)
  useEraseAll.ts              (novo)
  useRedoQuestionnaire.ts     (novo)
  useBackupReminder.ts        (novo)
  BackupCard.tsx              (novo)
  ImportSummary.tsx           (novo)
  RedoQuestionnaireCard.tsx   (novo)
  EraseAllCard.tsx            (novo)
  BackupReminder.tsx          (novo)
src/features/app/
  applyStoredLanguage.ts      (novo) extraído do useAppBootstrap
  useAppBootstrap.ts          (alterado) usa applyStoredLanguage
  toErrorCode.ts              (alterado) reconhece BackupFileError
src/features/onboarding/useOnboardingGate.ts (alterado) hasDraft
app/settings.tsx              (alterado)
app/(tabs)/today.tsx          (alterado)
app/(onboarding)/_layout.tsx  (alterado)
app/(onboarding)/questions.tsx (alterado)
```

#### 10.5.2 Porta

```ts
// files/types.ts
export interface BackupFile {
  name: string;
  text: string;
}

/** The only door to the device's files for backups. */
export interface BackupFiles {
  /** Writes the file and opens the system share sheet; resolves when the sheet closes. */
  share(file: BackupFile): Promise<void>;
  /** Lets the person choose a file; null when they cancel. */
  pick(): Promise<BackupFile | null>;
}

// files/errors.ts
export type BackupFileErrorCode = "BACKUP_EXPORT_FAILED" | "BACKUP_READ_FAILED";
export class BackupFileError extends Error { constructor(readonly code: BackupFileErrorCode, options?: { cause?: unknown }) }
export function isBackupFileError(error: unknown): error is BackupFileError;
```

`ExpoBackupFiles` (pseudo-código; o `/develop` confere `exists`, `delete`, `write` e `text` na página do SDK 58):

```ts
async share({ name, text }) {
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing unavailable");
    const file = new File(Paths.cache, name);
    if (file.exists) file.delete();
    file.create();
    await file.write(text);
    await Sharing.shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" });
  } catch (cause) {
    throw new BackupFileError("BACKUP_EXPORT_FAILED", { cause });
  }
}

async pick() {
  try {
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true, multiple: false });
    if (result.canceled) return null;
    const asset = result.assets[0];
    return { name: asset.name, text: await new File(asset.uri).text() };
  } catch (cause) {
    throw new BackupFileError("BACKUP_READ_FAILED", { cause });
  }
}
```

`MemoryBackupFiles(scenario)`: `shared: BackupFile[]`, `staged: BackupFile | null`; `share` lança no `shareError` e
senão guarda; `pick` lança no `pickError`, senão devolve e limpa `staged`; métodos extras `stage(file)` e
`listShared()`. `parseMockBackupScenario(value)` com fallback para `ok`, como `parseMockNotificationScenario`.
`index.web.ts` lê `process.env.EXPO_PUBLIC_MOCK_BACKUP_SCENARIO` por acesso literal (Metro só injeta assim).

#### 10.5.3 Hooks (pseudo-código)

```ts
// useExportBackup.ts
async function exportBackup() {
  if (busyRef.current) return;
  lock();
  try {
    const now = new Date();
    const db = await openDatabase();
    const document = await new BackupRepository(db).export(now);
    await getBackupFiles().share({ name: backupFileName(toLocalDate(now)), text: serializeBackup(document) });
    await new SettingsRepository(db).set(SETTINGS_KEYS.lastBackupAt, now.toISOString(), now);
    onDone();
  } catch (error) {
    setErrorCode(toErrorCode(error));
  } finally {
    unlock();
  }
}

// useImportBackup.ts
type ImportState =
  | { step: "idle" }
  | { step: "picking" }
  | { step: "summary"; document: BackupDocument; file: BackupContentSummary; device: BackupContentSummary }
  | { step: "replacing"; ... }
  | { step: "done" };
// choose(): pick → null: idle | parseBackup → summarizeBackup(document.tables) + summarizeBackup(await repo.read())
// confirm(): replaceAll(document, new Date()) → afterDataReplaced() → step "done" (a tela navega)
// cancel(): idle; errorCode limpo

// useEraseAll.ts: step 0 | 1 | 2; advance(); cancel(); confirm() só no passo 2 → eraseAll → afterDataReplaced

// useRedoQuestionnaire.ts
async function start() {
  if (busyRef.current) return;
  lock();
  try {
    const answers = new AnswersRepository(await openDatabase());
    if ((await answers.getDraft()) === null) await answers.saveDraft({}, new Date());
    router.push("/questions");
  } catch (error) { setErrorCode(toErrorCode(error)); } finally { unlock(); }
}
async function discard() { /* deleteDraft, depois reload do status */ }

// useBackupReminder.ts
// lê parseLastBackupAt(settings.get(lastBackupAt)) e programs.getFirstStartDate(); roda backupReminder;
// qualquer erro → null (o card some); relê no useFocusEffect

// afterDataReplaced.ts
export async function afterDataReplaced(): Promise<void> {
  useReviewSession.getState().finish();
  useOnboardingSession.getState().reset();
  await applyStoredLanguage(await openDatabase());
  void requestReminderSync();
}

// applyStoredLanguage.ts (o mesmo trecho de useAppBootstrap.ts:23-30)
export async function applyStoredLanguage(db: DbAdapter): Promise<Language>;
```

`useRedoQuestionnaire` chama `router.push` dentro do hook para o botão dos Ajustes e o da Hoje usarem o mesmo
caminho; os outros hooks devolvem o estado e a tela navega.

#### 10.5.4 Telas (pseudo-diff)

```tsx
// app/settings.tsx: depois de <AnchorTimeList …/>
const status = useBackupStatus();
<BackupCard status={status} exporter={useExportBackup(status.reload)} importer={importer} />
{status.hasProgram ? <RedoQuestionnaireCard redo={redo} hasDraft={status.hasDraft} /> : null}
{status.hasData ? <EraseAllCard erase={erase} /> : null}
// importer.step === "done" || erase.done → router.dismissAll(); router.replace("/")
```

```tsx
// app/(tabs)/today.tsx
const backup = useBackupReminder(today);
…
{backup ? <BackupReminder reminder={backup} onOpen={() => router.push("/settings")} /> : null}  // depois do ReviewReminder
…
{board.access === "outside" && isToday && data.summary.phase === "after" ? (
  <>
    <AppText tone="muted">{t("today.empty.finished", { days: PROGRAM_DAYS })}</AppText>
    <Button label={t("today.newCycle")} loading={redo.isBusy} onPress={redo.start} />
  </>
) : …}
```

```tsx
// app/(onboarding)/_layout.tsx
- if (gate.hasProgram) return <Redirect href="/today" />;
+ if (gate.hasProgram && !gate.hasDraft) return <Redirect href="/today" />;
```

```tsx
// app/(onboarding)/questions.tsx: no rodapé, quando !step.canGoBack
<Button variant="secondary" label={t("questionnaire.restoreBackup")} disabled={questionnaire.isSaving}
  onPress={() => router.push("/settings")} />
```

```ts
// useOnboardingGate.ts
type GateState = … | { status: "ready"; hasProgram: boolean; hasDraft: boolean } | …;
// Promise.all([ProgramRepository.getLatest(), AnswersRepository.getDraft()])
```

```ts
// toErrorCode.ts
if (isDataError(error) || isEngineError(error) || isBackupFileError(error)) return error.code;
```

Pontos de atenção para o `/develop` e o `/test`:

- A navegação depois de importar, apagar e confirmar o ciclo novo: com os Ajustes abertos por cima das abas (ou do
  onboarding), `router.dismissAll()` + `router.replace("/")` precisa deixar a pilha sem os Ajustes e sem o
  questionário. O `plan-review.tsx:31-32` já faz `dismissAll` + `replace("/today")`; o T4, o T5 e o T13 medem a
  volta.
- O `(onboarding)/_layout.tsx` lê o gate uma vez ao montar. No refazer, o rascunho é gravado antes do `push`, então o
  gate já vê `hasDraft`.

### 10.6 i18n

pt-BR (en com a mesma árvore):

```ts
settings: {
  backup: {
    label: "Backup",
    explanation: "Tudo o que o app guarda fica só neste iPhone. Exporte um backup e salve no app Arquivos: se o app for apagado, é com esse arquivo que você recupera o histórico.",
    never: "Nenhum backup exportado ainda.",
    last: "Último backup exportado em {{date}}.",
    export: "Exportar backup",
    import: "Importar backup",
    importHint: "Importar troca tudo o que está no app pelo conteúdo do arquivo. Antes, o app mostra o que tem nele.",
    summary: {
      fileTitle: "No arquivo",
      exportedAt: "Backup de {{date}}",
      cycles_one: "1 ciclo",
      cycles_other: "{{count}} ciclos",
      current: "Ciclo atual: de {{start}} a {{end}}",
      noProgram: "Sem programa",
      completions_zero: "Nenhuma conclusão",
      completions_one: "1 conclusão",
      completions_other: "{{count}} conclusões",
      lastCompletion: "Última conclusão em {{date}}",
      xp: "{{xp}} XP",
      deviceTitle: "No app agora",
      warning: "Substituir apaga o que está no app agora e põe o conteúdo do arquivo no lugar. Não dá para desfazer.",
      confirm: "Substituir tudo",
      cancel: "Cancelar",
    },
  },
  redo: {
    label: "Refazer o questionário",
    explanation: "Mudou de casa, de emprego ou de rotina? Refaça o questionário para montar um plano novo. Ao confirmar, começa um ciclo novo no Dia 1; o histórico, o XP e o nível continuam.",
    start: "Refazer o questionário",
    pending: "Você começou a refazer o questionário.",
    continue: "Continuar",
    discard: "Descartar respostas novas",
  },
  erase: {
    label: "Apagar tudo",
    explanation: "Apaga deste iPhone o programa, o histórico, o XP e os horários dos momentos. O idioma continua.",
    start: "Apagar tudo",
    firstTitle: "Apagar tudo?",
    firstBody: "Se você não exportou um backup, o histórico se perde.",
    firstConfirm: "Sim, quero apagar",
    secondTitle: "Última confirmação",
    secondBody: "Isto não dá para desfazer.",
    secondConfirm: "Apagar definitivamente",
    cancel: "Cancelar",
  },
},
today: {
  empty: {
    finished: "Os {{days}} dias terminaram. Para seguir, refaça o questionário e comece um ciclo novo; o histórico, o XP e o nível continuam.",
  },
  newCycle: "Começar um ciclo novo",
  backupReminder: {
    never: "Você ainda não exportou um backup.",
    since_one: "Último backup há 1 dia.",
    since_other: "Último backup há {{count}} dias.",
    body: "Leva um minuto e protege o seu histórico.",
    open: "Fazer backup",
  },
},
questionnaire: {
  restoreBackup: "Já usou o app? Restaurar um backup",
},
errors: {
  BACKUP_NOT_JSON: "Este arquivo está corrompido ou não é um backup do app.",
  BACKUP_INVALID: "Este arquivo não é um backup do app que dê para restaurar. Nada foi alterado.",
  BACKUP_FROM_NEWER_APP: "Este backup veio de uma versão mais nova do app. Atualize o app e tente de novo.",
  BACKUP_EXPORT_FAILED: "Não foi possível exportar o backup. Tente de novo.",
  BACKUP_READ_FAILED: "Não foi possível abrir o arquivo. Tente de novo.",
},
```

en:

```ts
settings.backup: {
  label: "Backup",
  explanation: "Everything the app keeps lives only on this iPhone. Export a backup and save it in the Files app: if the app is deleted, that file is how you get your history back.",
  never: "No backup exported yet.",
  last: "Last backup exported on {{date}}.",
  export: "Export backup",
  import: "Import backup",
  importHint: "Importing replaces everything in the app with the file's content. The app shows what's in it first.",
  summary: {
    fileTitle: "In the file",
    exportedAt: "Backup from {{date}}",
    cycles_one: "1 cycle",
    cycles_other: "{{count}} cycles",
    current: "Current cycle: {{start}} to {{end}}",
    noProgram: "No program",
    completions_zero: "No completions",
    completions_one: "1 completion",
    completions_other: "{{count}} completions",
    lastCompletion: "Last completion on {{date}}",
    xp: "{{xp}} XP",
    deviceTitle: "In the app now",
    warning: "Replacing deletes what's in the app now and puts the file's content in its place. This can't be undone.",
    confirm: "Replace everything",
    cancel: "Cancel",
  },
},
settings.redo: {
  label: "Retake the questionnaire",
  explanation: "Moved, changed jobs or changed your routine? Retake the questionnaire to build a new plan. When you confirm, a new cycle starts on Day 1; your history, XP and level stay.",
  start: "Retake the questionnaire",
  pending: "You started retaking the questionnaire.",
  continue: "Continue",
  discard: "Discard new answers",
},
settings.erase: {
  label: "Erase everything",
  explanation: "Erases the program, history, XP and moment times from this iPhone. The language stays.",
  start: "Erase everything",
  firstTitle: "Erase everything?",
  firstBody: "If you haven't exported a backup, your history will be lost.",
  firstConfirm: "Yes, erase it",
  secondTitle: "Last confirmation",
  secondBody: "This can't be undone.",
  secondConfirm: "Erase for good",
  cancel: "Cancel",
},
today.empty.finished: "The {{days}} days are over. To keep going, retake the questionnaire and start a new cycle; your history, XP and level stay.",
today.newCycle: "Start a new cycle",
today.backupReminder: {
  never: "You haven't exported a backup yet.",
  since_one: "Last backup 1 day ago.",
  since_other: "Last backup {{count}} days ago.",
  body: "It takes a minute and protects your history.",
  open: "Back up now",
},
questionnaire.restoreBackup: "Used the app before? Restore a backup",
errors: {
  BACKUP_NOT_JSON: "This file is damaged or isn't a backup from the app.",
  BACKUP_INVALID: "This file isn't an app backup that can be restored. Nothing was changed.",
  BACKUP_FROM_NEWER_APP: "This backup comes from a newer version of the app. Update the app and try again.",
  BACKUP_EXPORT_FAILED: "Couldn't export the backup. Try again.",
  BACKUP_READ_FAILED: "Couldn't open the file. Try again.",
},
```

Rodar `/i18n-sync` no `/develop`. Nenhum texto vem do app de referência.

### 10.7 Docs de convenção (mesma entrega)

- `AGENTS.md`: na árvore do motor, `backup/  # lembrete de backup`; na árvore de dados, `backup/  # formato do
  export: tabelas, validação, subida de versão, resumo`; em § Dados, a linha "Backup" passa a dizer que toda
  migration nova vem com um passo em `BACKUP_UPGRADES` e a atualização de `BACKUP_TABLES`, e que o import recusa o
  que não reconhece; seção nova "Backup (`src/features/backup`)": `BackupFiles` é a porta; só `ExpoBackupFiles.ts`
  importa `expo-file-system`, `expo-sharing` e `expo-document-picker`; o web usa `MemoryBackupFiles`
  (`EXPO_PUBLIC_MOCK_BACKUP_SCENARIO`); importar e apagar chamam `afterDataReplaced()`.
- `docs/ARCHITECTURE.md`: item 10 do fluxo (backup: export pela folha de compartilhamento, import com resumo e
  transação, apagar tudo, ciclo novo); linha `settings` com `last_backup_at`.

### 10.8 Ordem de implementação e commits

Ordem: engine → data → ui → config → app → i18n → docs. Sem `health`.

1. `feat(engine): add backup reminder rule` (`backup/{reminder,index}.ts`, `BACKUP_REMINDER_DAYS`, tipos, teste)
2. `feat(data): add backup format with validation and version upgrades` (`src/data/backup/*`, códigos em `errors.ts`,
   `backupFormat.test.ts`, `backupFixtures.ts`)
3. `feat(data): export, replace and erase all data in one transaction` (`BackupRepository.ts`, `SETTINGS_KEYS.lastBackupAt`,
   `lastBackupMapper.ts`, `ProgramRepository.getFirstStartDate`, testes de repositório e o caso novo do
   `OnboardingRepository.test.ts`)
4. `feat(ui): add danger button variant` (`Button.tsx`)
5. `chore(config): add file system, sharing and document picker modules` (`package.json`, `pnpm-lock.yaml` e `app.json`
   se o `npx expo install` mexer nele)
6. `feat(app): add backup files port with expo and in-memory implementations` (`src/features/backup/files/*`,
   `toErrorCode.ts`)
7. `feat(app): export and import backups from settings` (`useBackupStatus`, `useExportBackup`, `useImportBackup`,
   `afterDataReplaced`, `applyStoredLanguage`, `useAppBootstrap`, `BackupCard`, `ImportSummary`, `app/settings.tsx`,
   `app/(onboarding)/questions.tsx`)
8. `feat(app): retake the questionnaire as a new cycle and erase everything` (`useRedoQuestionnaire`, `useEraseAll`,
   `RedoQuestionnaireCard`, `EraseAllCard`, `useOnboardingGate`, `app/(onboarding)/_layout.tsx`, trechos de
   `app/settings.tsx` e `app/(tabs)/today.tsx` do ciclo novo)
9. `feat(app): remind about backups on today` (`useBackupReminder`, `BackupReminder`, trecho de `today.tsx`)
10. `feat(i18n): add backup, retake and erase texts` (`pt-BR.ts`, `en.ts`)
11. `docs(claude): document the backup format and files port` (`AGENTS.md`)
12. `docs(docs): describe backup in the architecture and pending items` (`ARCHITECTURE.md`, `PENDING.md`)
13. `docs(features): backup-settings`

Entre os commits 2 e 10, o `ErrorCode` (chaves de `errors`) não tem os códigos novos e o `tsc` acusa em
`toErrorCode.ts`. Se o `/review` quiser cada commit verde, as cinco chaves `errors.*` sobem para o commit 2.
`app/settings.tsx` e `today.tsx` entram em mais de um commit; o revisor separa por trecho.

Arquivos já alterados sem commit (épico, F2 a F6) que a F7 altera de novo; o revisor separa o trecho da F7:

| Arquivo | Estado | De quem | O que a F7 muda |
|---------|--------|---------|-----------------|
| `src/engine/constants.ts` | `M` | épico + F2 a F6 | `BACKUP_REMINDER_DAYS` |
| `src/engine/types.ts` | `M` | épico + F2 a F6 | `BackupReminderInput`, `BackupReminder` |
| `src/data/repositories/SettingsRepository.ts` | `M` | F6 | `lastBackupAt` |
| `src/data/__tests__/SettingsRepository.test.ts` | `M` | F6 | caso de `last_backup_at` |
| `src/data/repositories/ProgramRepository.ts` | `??` | épico | `getFirstStartDate` |
| `src/data/__tests__/ProgramRepository.test.ts`, `OnboardingRepository.test.ts` | `??` | épico, F2 | casos novos |
| `src/features/app/toErrorCode.ts` | `M` | épico | `isBackupFileError` |
| `src/features/onboarding/useOnboardingGate.ts` | `??` | F2 | `hasDraft` |
| `app/(onboarding)/_layout.tsx`, `questions.tsx` | `??` | F2 | gate do refazer; link de restaurar |
| `app/settings.tsx` | `M` | F6 | três cards |
| `app/(tabs)/today.tsx` | `M` | F3 a F5 | lembrete; ciclo novo |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` | épico + F2 a F6 | §10.6 |
| `package.json`, `pnpm-lock.yaml`, `app.json` | `M` | F6 | três dependências |
| `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/PENDING.md` | `M` | épico + F2 a F6 | §10.7 e P10 a P12 |

Arquivos commitados que a F7 altera: `src/data/errors.ts`, `src/ui/components/Button.tsx`,
`src/features/app/useAppBootstrap.ts`.

Arquivos novos da F7: `src/engine/backup/{index,reminder}.ts`, `src/engine/__tests__/backupReminder.test.ts`,
`src/data/backup/*` (7), `src/data/repositories/BackupRepository.ts`, `src/data/mappers/lastBackupMapper.ts`,
`src/data/__tests__/{backupFormat,BackupRepository,lastBackupMapper}.test.ts`, `src/data/__tests__/backupFixtures.ts`,
`src/features/backup/*` (16), `src/features/app/applyStoredLanguage.ts`.

Não mudam: `src/health/*`, `src/data/migrations/*`, `src/features/today/useTodayQuests.ts`, `app/index.tsx`,
`.gitignore` (já cobre `*.habitrpg.json`).

### 10.9 Pontos de extensão para as features seguintes

- Toda migration nova (F8, F9 ou depois): passo em `BACKUP_UPGRADES`, colunas em `BACKUP_TABLES`, teste da subida.
  Os dois testes da §9 falham se faltar.
- F9 (HealthKit): a troca do Expo Go para o build de desenvolvimento muda o app que guarda o banco; o backup é o
  caminho para levar os dados (P12). Colunas novas de `completions` (origem e valor do Health) entram pelo passo 6 → 7.
- Ciclo seguinte automático depois do Dia 66 (Q80): o botão da Hoje (D213) é o ponto de entrada; mudaria de
  "refazer" para "continuar".
- Abrir um backup tocado no app Arquivos: pediria o config plugin do `expo-file-system`
  (`supportsOpeningDocumentsInPlace`) e build nativo.

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P10 (nova). Exportar um backup no iPhone e conferir o arquivo no app Arquivos** 🔒. Quando: depois do merge da
  F7 (depois da P9). Por quê: a folha de compartilhamento, o nome com que o iOS salva o arquivo e o conteúdo gravado
  pelo `expo-file-system` só existem no aparelho; no navegador a porta é a de memória. Como: `pnpm install` (a F7 traz
  três dependências), `pnpm start`, ler o QR com a câmera; Perfil → Ajustes → "Exportar backup"; na folha, "Salvar em
  Arquivos" → "No Meu iPhone"; abrir o app Arquivos e conferir o nome `habit-rpg-AAAA-MM-DD.habitrpg.json` (sem
  `.json.json`); tocar no arquivo e ver o JSON com `"format": "habit-rpg-backup"`; voltar ao app e ver "Último backup
  exportado em <hoje>". Não precisa de backup nem de migration.
- **P11 (nova). Importar o backup no iPhone, depois de apagar tudo** 🔒. Quando: logo depois da P10, com o arquivo
  salvo. Por quê: o seletor do iOS, a leitura do arquivo escolhido e a gravação no SQLite nativo só existem no
  aparelho. Como: anotar o Dia N, o XP e a sequência do cabeçalho da Hoje; Ajustes → "Apagar tudo" → "Sim, quero
  apagar" → "Apagar definitivamente"; na primeira pergunta, "Já usou o app? Restaurar um backup"; "Importar backup",
  escolher o arquivo da P10 no Arquivos; conferir o resumo; "Substituir tudo". Para conferir: a Hoje volta com o
  mesmo Dia N, XP e sequência, e os lembretes da F6 voltam a aparecer nos Ajustes ("Lembretes ativos: N agendados.").
  Só faça depois de ver o arquivo no Arquivos na P10.
- **P12 (nova). Exportar o backup no Expo Go antes da F9 e importar no build de desenvolvimento**. Quando: antes de
  abrir pela primeira vez o build da F9. Por quê: o banco do Expo Go fica dentro do Expo Go; o build de
  desenvolvimento é outro app no iPhone e começa vazio. Como: no Expo Go, Ajustes → "Exportar backup" → salvar no
  Arquivos; instalar o build da F9; na primeira pergunta, "Restaurar um backup" e importar o arquivo. Para conferir:
  o mesmo Dia N, XP e sequência.
- **Regra de uso (texto para o `PENDING.md` junto da P10):** exportar um backup antes de apagar o app, antes de
  reinstalar um build vencido (7 dias na conta gratuita) e antes de instalar uma versão com migration nova. Nunca
  colocar um backup real no repositório: ele carrega o baseline de saúde (o `.gitignore` já ignora
  `*.habitrpg.json` e `backups/`).
- **Skills de design (continua).** A F7 seguiu sem `brainstorming`, `frontend-design` e `ui-ux-pro-max`; não criou
  tela nova, só cards. O "quando" passa para "antes da F8 (ilustrações)".
- **P1 (continua).** Transcrição das gravações do Life Reset.

Permissão nova do iOS: nenhuma (a folha e o seletor não pedem permissão). Reinstalar o Expo Go: não. Rollback:
reverter os commits; a chave `last_backup_at` fica sem uso em `settings`, e um rascunho de questionário refeito
pela metade passaria a ser ignorado enquanto houver programa (o gate antigo manda para a Hoje).

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q78 | Sem nenhum backup, quando aparece o lembrete na Hoje? | (a) 7 dias depois do Dia 1 do primeiro programa; (b) desde o Dia 1; (c) nunca, até o primeiro export | (a). Mesma régua de 7 dias da spec, contada do primeiro dado que pode se perder. (b) cobra backup de um programa vazio; (c) deixa sem aviso justamente quem nunca fez backup. Efeito: o card aparece no Dia 9. | "Sem backup nenhum, o lembrete aparece 7 dias depois do Dia 1 do primeiro programa." |
| Q79 | O que "Apagar tudo" mantém? | (a) só o idioma; (b) nada; (c) idioma e horários dos momentos | (a). Apaga o máximo do que é histórico e evita a tela trocar de língua no meio. Efeito: os horários dos momentos voltam ao padrão. | "Apagar tudo mantém só o idioma." |
| Q80 | Depois do Dia 66, o ciclo seguinte carrega as quests não graduadas a partir das metas atingidas (§ Progressão), ou começa por um questionário novo? | (a) ciclo novo pelo questionário, sem carregar metas; (b) ciclo seguinte automático com as quests não graduadas e as metas da última semana; (c) as duas opções na Hoje | (a). A spec da F7 só pede o ciclo novo por questionário; (b) é regra nova do motor (fases, rampa e XP de um segundo ciclo). Efeito: depois do Dia 66 o plano recomeça pela semana 1 do questionário, sem aproveitar a meta atingida. Responde em parte a Q44. | Se (b): descrever quais quests passam, de que meta partem, se a semana 1 do ciclo seguinte tem versão mínima e se as fases recomeçam. |
| Q81 | O questionário refeito começa em branco ou com as respostas anteriores? | (a) em branco; (b) pré-preenchido, revisando pergunta a pergunta | (a). Na mudança de vida "as âncoras antigas somem" (§ Progressão). Efeito: responder tudo de novo (o mesmo tempo do primeiro uso). | Se (b): "Refazer o questionário parte das respostas anteriores." |
| Q82 | O lembrete de backup na Hoje pode ser dispensado? | (a) não, some só depois de exportar; (b) "Agora não" esconde até o dia seguinte | (a). Opção que mais protege o dado. Efeito: quem não quer fazer backup convive com o card. | Se (b): "O lembrete de backup pode ser adiado por um dia." |
| Q83 | O "último backup" conta quando a folha de compartilhamento fecha, mesmo que você tenha cancelado? | (a) sim; (b) perguntar "Salvou o arquivo?" depois que a folha fecha | (a). O iOS não diz se o arquivo foi salvo (`shareAsync` resolve `void`). Efeito: cancelar a folha também zera o lembrete por 7 dias; o texto diz "exportado", não "salvo". | Se (b): "Depois de exportar, o app pergunta se o arquivo foi salvo antes de contar o backup." |
| Q84 | No ciclo novo, a sequência e o Dia N recomeçam? | (a) Dia N e sequência recomeçam; XP total e nível continuam; (b) a sequência continua do ciclo anterior | (a). É o que o código já faz: a sequência é calculada por programa e o XP total soma todos (`XpRepository.ts:10`). Efeito: refazer o questionário no meio de uma sequência longa a zera. | "No ciclo novo, o Dia N e a sequência recomeçam; XP e nível continuam." |
| Q85 | Importar substitui também os ajustes (idioma e horários dos momentos)? | (a) sim, o arquivo leva e devolve os dois; (b) só os dados do programa | (a). A spec pede "exportar tudo" e a F6 previu `anchor_times` no export. Efeito: importar um backup feito em en muda o app para en. | "O backup leva o idioma e os horários dos momentos." |

Continuam abertas, sem mudança pela F7: Q38 e Q56 (contrato de streak), Q41, Q58, Q60, Q63 a Q77. A Q44 fica
respondida em parte pela D213 e pela Q80.

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| referência sem backup (R191) | Dia 1 do primeiro programa | Q78 |
| o que "Apagar tudo" mantém (R198, sem constante) | `settings.language` | Q79 |
| ciclo seguinte depois do Dia 66 (sem constante) | por questionário, sem carregar metas | Q80 |
| questionário refeito (sem constante) | em branco | Q81 |
| lembrete sem dispensar (sem constante) | sim | Q82 |
| "último backup" ao fechar a folha (sem constante) | sim | Q83 |
| `BACKUP_REMINDER_DAYS` (não é provisória) | 7 | spec |
| `BACKUP_MIN_SCHEMA_VERSION` (não é provisória) | 6 | primeiro schema exportado |
