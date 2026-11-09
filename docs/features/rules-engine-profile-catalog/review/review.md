# Revisão: rules-engine-profile-catalog

Subtarefa 1 de 3 do épico `rules-engine`. Revisão feita em rodada autônoma do `/cycle`, sem perguntas ao
usuário. Base do diff: `origin/main` = `HEAD` = `9bfe226`. Tudo está no working tree, sem commit; o índice
tem só o rename `specs/foundation.md -> docs/features/foundation/spec.md`, que veio da auditoria de backlog.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-command` (workspace do Conductor). Não é protegida, mas o regex a recusa: `BRANCH INVALIDA`. |
| Proposta do épico | `feat/rules-engine`, a partir de `main` (`9bfe226`). Regex: `branch OK`. |
| Proposta da subtarefa | `engine/feat/rules-engine-profile-catalog`, a partir de `feat/rules-engine`. Regex: `branch OK`. |
| Criada nesta rodada? | Não. O `/cycle` não cria branch, e o workspace do Conductor não deve ser renomeado sem pedido do usuário. |

`project` = `engine`: o motor é a camada principal e as outras (`data`, `i18n`) existem para ele.

Comandos que o usuário roda antes dos commits. Como `HEAD` é o próprio `9bfe226`, o working tree e o índice
vão junto, sem conflito:

```bash
git branch feat/rules-engine 9bfe226
git switch -c engine/feat/rules-engine-profile-catalog feat/rules-engine
git rev-parse --abbrev-ref HEAD   # engine/feat/rules-engine-profile-catalog
```

Depois dos commits, a sub-branch faz merge (ou PR) em `feat/rules-engine`; o épico vai para `main` quando
as três subtarefas estiverem lá.

## Achados

Nada bloqueante.

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/engine/questionnaire/visibility.ts:7` | `isQuestionVisible` lia `answers.A2 ?? []` e chamava `.includes` sem conferir se era array. As respostas voltam do banco por `JSON.parse(...) as Answers` (`src/data/mappers/answersMapper.ts:25`). Com `A2` numérico, `deriveSignals` lançava `TypeError` em vez de `EngineError`; com `A2` string, `"health,mental".includes("health")` casava por substring e a poda mantinha o bloco B. O resto da validação (`validate.ts:11`) já trata entrada fora do tipo. | Corrigido: `Array.isArray(answers.A2) ? answers.A2 : []`. Entrada malformada agora termina em `INVALID_ANSWERS` com `{ question: "A2", reason: "missing" }`. Entrada válida não muda. |
| `src/engine/catalog/quests.ts:312-321` | `post_meal_walk` tem meta em minutos (5 → 15) e `health.metric: "steps"`. O vínculo segue o `PRODUCT-SPEC.md` (auto-conclusão "Passos"), mas as regras de conclusão automática só dizem como passos concluem `passos` ("a soma do dia atinge a meta"). Não há regra para passos concluírem uma meta em minutos. | Não corrigido. Vira pergunta Q12 em "Decisões em aberto" para a subtarefa 3 e a F9. |
| `src/data/__tests__/ProfileRepository.test.ts:29-32` | O `PROFILE` do teste repete valores (`FOC` e `DIS` = 44; `mind` e `connection` = 60). `profileToParams` (`src/data/mappers/profileMapper.ts:53`) monta os parâmetros por posição, na ordem de `PROFILE_COLUMNS` (`:33`); trocar duas colunas de mesmo valor passaria no teste de ida e volta. Conferi a ordem atual coluna por coluna e ela está certa. | Lacuna de teste, aberta para o `/test`. |
| `docs/feature-analysis-guide.md:129-130` | A lista de campos do catálogo ainda tinha `start`, `target`, `unit`, divergindo do `AGENTS.md` atualizado nesta entrega. | Corrigido: `goal` (união por `kind`) e `scheduleRule?`. |

### 🟢 Sugestão / nit

| Arquivo:linha | Problema | Ação |
|---------------|----------|------|
| `src/engine/types.ts:212`, `AGENTS.md:58`, `.claude/skills/new-quest/SKILL.md:28,38` | O texto dizia que `minimalVersion` é `null` "quando a meta não tem número", mas `focus_block` (`quests.ts:214`) tem meta numérica (blocos) e `minimalVersion: null`, como o plano decidiu (§10.1.4). | Corrigido: `null` quando a versão mínima não cabe na unidade da meta; a skill cita o `focus_block`. |
| `src/engine/catalog/quests.ts:28-37` | `wake_on_time` guarda `6 → 6`, mas o "não no Dia 1" da tabela do § Catálogo não está no dado. | Sem correção. É regra de agenda do planner (subtarefa 2), que herda o ponto junto com a Q7. |
| `src/data/mappers/answersMapper.ts:25`, `profileMapper.ts:105` | `JSON.parse` sem tratamento: payload corrompido faz `getLatest` lançar `SyntaxError` em vez de `DataError`. | Sem correção. É a mesma escolha do `SettingsRepository.get` e do plano (§10.2, "a leitura não valida o JSON"). A F7 valida o import. |
| `src/data/repositories/AnswersRepository.ts:21` | `save` grava sempre o `QUESTIONNAIRE_VERSION` atual. Quando a versão subir, restaurar respostas antigas do backup as marcaria com a versão nova. | Sem correção (D13). Fica para a F7, que define o import. |
| `src/engine/questionnaire/validate.ts:46` | A visibilidade é calculada antes de validar S2. Um S2 inválido torna S3 visível; hoje o erro aponta para S2 porque S2 vem antes de S3 em `QUESTIONS`. | Sem correção; depende da ordem, que o fluxograma fixa. |
| `specs/rules-engine.md:56` | O corte mínimo ainda cita a tabela `profile` no singular. | Sem correção: a spec é do usuário. O `/spec --sync` pode ajustar. |

### ✅ OK

- Pureza do motor: `rg 'Date\.now|new Date\(\)|Math\.random|console\.|from "(react|expo|@/data|@/health|@/i18n)' src/engine` sem ocorrência. Os imports do motor são relativos a ele ou `vitest`. Nenhuma função recebe `now`, e nenhuma precisa.
- Origem: R1 a R47 têm origem na §7 do plano; as provisórias estão marcadas lá e em Q1 a Q11, não no código. `constants.ts` bate com a §10.1.6 em nomes e valores.
- Catálogo: as 32 quests conferidas contra a tabela do § Catálogo (pilar, atributos, meta inicial → semana 10, frequência, auto-conclusão). Filtros iguais ao § Catálogo "Filtros", mais a extensão provisória da Q5.
- Perfil: deltas iguais à tabela do § Perfil; tipo de reset na ordem do spec. Refiz à mão o caso ponta a ponta de `profile.test.ts:332` (Body 15, Mind 30, foco `body`, tipo `seeker`, STR 39, FOC 48, DIS 47, WIS 46, CON 46) e ele fecha.
- Dados: migration nova `0002`; `git diff src/data/migrations/0001_init.ts` vazio. SQL só em `src/data`, com placeholder; o `INSERT` de `profiles` interpola só a constante `PROFILE_COLUMNS`. Os repositórios recebem `DbAdapter`, então funcionam dentro de `db.transaction`.
- `src/data` importa de `src/engine` (tipos e `QUESTIONNAIRE_VERSION`), nunca o contrário (D13).
- i18n: `en.ts` é tipado como `Dictionary`, então a paridade de chave já passa pelo `pnpm typecheck`. Li as traduções em pt-BR e en; batem com a tabela do § Questionário e do § Catálogo. Os textos sem origem (versões mínimas, pilares, tipos, substitutos) estão na Q4 e na Q9.
- Sem módulo nativo novo; `package.json` não mudou.
- Nenhum comentário aponta para o fluxo de agents.
- Corte mínimo da spec: esta subtarefa cobre os itens 1 a 4 e 10 de `specs/rules-engine.md` e parte do 9 (`answers` e `profiles`). Divergências registradas no plano: as fixtures `life-reset-run-1/2` passam para a subtarefa 2 (D2) e a tabela virou `profiles` (D11).

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `src/engine/questionnaire/visibility.ts` | `A2` só conta como lista de áreas quando é array. |
| `src/engine/types.ts` | JSDoc de `minimalVersion` inclui o caso do `focus_block`. |
| `AGENTS.md` | Mesma correção na descrição de `minimalVersion`, com a linha refeita. |
| `.claude/skills/new-quest/SKILL.md` | Mesma correção no exemplo e na regra de `minimalVersion`. |
| `docs/feature-analysis-guide.md` | §4.3 com `goal` e `scheduleRule?` no lugar de `start`, `target`, `unit`. |
| `docs/PENDING.md` | P1 (transcrever as gravações) e P2 (abrir no Expo Go) em "Aberto". |

A primeira é mudança no motor: a suíte precisa rodar no `/test`.

## Raio de impacto

- `src/engine` (novo): fora do motor, quem importa são `src/data/mappers/*`, `src/data/repositories/AnswersRepository.ts`, `src/data/repositories/ProfileRepository.ts`, os testes de `src/data` e `src/i18n/__tests__/engineKeys.test.ts`. Nenhuma tela ou hook.
- `MIGRATIONS` (`src/data/migrations/index.ts`) é lido por `runMigrations` (`src/data/db.ts:13`), chamado por `openDatabase` (`src/data/openDatabase.ts:16`) no boot (`src/features/app/useAppBootstrap.ts`). Uma falha da `0002` aparece como tela de erro `DB_MIGRATION_FAILED`.
- `errors.INVALID_ANSWERS` alarga `ErrorCode` (`src/i18n/errors.ts:3`), usado em `BootError.tsx`, `useAppBootstrap.ts`, `useLanguagePreference.ts` e `toErrorCode.ts`. Nenhum desses faz `switch` exaustivo; a união só cresce.
- Árvores novas do i18n (`onboarding`, `pillars`, `attributes`, `resetTypes`, `quests`, `substitutes`): nenhuma tela lê ainda.

## 👁 Verificar no `/test`

| # | Afirmação | Repro sugerido |
|---|-----------|----------------|
| V1 | A suíte passa (o handoff mediu 194 testes) também depois da correção em `visibility.ts`. | `pnpm test`; conferir os 42 de `questionnaire.test.ts` e os 75 de `profile.test.ts`. |
| V2 | `A2` malformado vira `INVALID_ANSWERS`, não `TypeError`. | Teste ad hoc: `deriveSignals({ ...answersBuilder(), A2: 3 as never })` e `A2: "health,mental" as never` lançam `EngineError` com `{ question: "A2", reason: "missing" }`. |
| V3 | A ordem das colunas de `profiles` não troca valores. | No `ProfileRepository.test.ts`, um `PROFILE` com 12 números diferentes nos pilares e atributos e o mesmo `toEqual` de ida e volta. |
| T2 | Boot com armazenamento limpo no `pnpm web` abre na aba Hoje; a `0002` roda pela primeira vez no `expo-sqlite` web (só rodou no `node:sqlite`). | Contexto novo do navegador, 390 × 844, pt-BR, `http://localhost:8081`. |
| T3 | Boot sobre banco na versão 1 abre sem `errors.DB_MIGRATION_FAILED` e mantém o idioma. | `pnpm web` com o código da F0, trocar para en, voltar ao código desta entrega e recarregar. |
| T4 | Ajustes → en → recarregar: textos em en, abas iguais. | Mesmo navegador do T3. |
| FK | `PRAGMA foreign_keys` ligado no `expo-sqlite`. Pela leitura, `openDatabase.ts:12` executa o pragma; o cascade só foi medido no `node:sqlite`, cujo adapter em memória depende do padrão do Node (chaves estrangeiras ligadas). | Sem tela que grave perfil, só dá para medir no web por console; senão, 🔒 até a F2. |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `PROFILE` do `ProfileRepository.test.ts` com valores repetidos (V3). | Aberta, para o `/test`. |
| `A2` malformado vindo do banco (V2), comportamento novo desta revisão. | Aberta, para o `/test`. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo: subtarefa 2, depende de P1 (D2). |
| `getLatest` com JSON corrompido. | Fora de escopo: decisão do plano (§10.2), a F7 valida o import. |

## Decisões em aberto

- **Branch.** Nome proposto e comandos na seção Branch. Recomendação: criar as duas branches antes do primeiro commit.
- **Rename já no índice.** `specs/foundation.md -> docs/features/foundation/spec.md` está preparado e o arquivo novo tem mais edições no working tree. Ele pertence ao commit 12 (`docs(specs)`), junto com o resto da auditoria; remoção e criação ficam no mesmo commit para o git registrar o rename. Recomendação: tirar do índice antes do commit 1 (`git restore --staged -- specs/foundation.md docs/features/foundation/spec.md`) e adicionar de volta no commit 12.
- **Q12 (nova): como passos concluem `post_meal_walk`?** A meta é em minutos e o vínculo do Health é passos. Opções: (a) a quest fica manual até a regra existir; (b) conclui com uma caminhada registrada no Health com duração ≥ meta; (c) converter passos em minutos por uma cadência fixa. Recomendação: (a) agora, com a decisão na subtarefa 3, e (b) na F9 se o usuário concordar. Proposta para o `PRODUCT-SPEC.md`: uma linha nas "Regras de conclusão automática" para `caminhada_refeicao`.
- Q1 a Q11 do plano seguem abertas, sem mudança nesta revisão.

## Gates

Medidos nesta rodada, no workspace `santiago`, depois das correções:

- `pnpm check`: `Checked 88 files in 52ms. No fixes applied.`, saída 0.
- `pnpm typecheck`: sem erro, saída 0.
- Por commit do plano: copiei `HEAD` para um diretório temporário e apliquei os arquivos dos commits 1 a 8 em sequência; `tsc --noEmit` e `biome check` passaram em cada passo.
- `pnpm test` não rodou aqui: é do `/test`.

## Pendências manuais

P1 e P2 do plano (§10.9) copiadas para `docs/PENDING.md`, seção "Aberto".

## Plano de commits

Todos em inglês, com `Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>` no fim da
mensagem. Antes do commit 1, `git diff --cached --stat` precisa sair vazio (ver "Rename já no índice").

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `feat(engine): add domain types, constants and engine error` | `src/engine/questionnaire/options.ts`, `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/errors.ts` |
| 2 | `feat(engine): model the questionnaire as data with visibility, validation and signals` | `src/engine/questionnaire/questions.ts`, `src/engine/questionnaire/visibility.ts`, `src/engine/questionnaire/validate.ts`, `src/engine/questionnaire/signals.ts`, `src/engine/questionnaire/index.ts`, `src/engine/__tests__/fixtures/builders.ts`, `src/engine/__tests__/questionnaire.test.ts` |
| 3 | `feat(engine): compute pillars, focus, reset type and day 1 attributes` | `src/engine/profile/pillars.ts`, `src/engine/profile/focus.ts`, `src/engine/profile/resetType.ts`, `src/engine/profile/attributes.ts`, `src/engine/profile/index.ts`, `src/engine/__tests__/profile.test.ts` |
| 4 | `feat(engine): add the 32-quest catalog with restriction and equipment filters` | `src/engine/catalog/quests.ts`, `src/engine/catalog/substitutes.ts`, `src/engine/catalog/filters.ts`, `src/engine/catalog/index.ts`, `src/engine/__tests__/catalog.test.ts` |
| 5 | `feat(data): add answers and profiles tables in migration 0002` | `src/data/migrations/0002_answers_profiles.ts`, `src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts` |
| 6 | `feat(data): add answers repository and mapper` | `src/data/mappers/answersMapper.ts`, `src/data/repositories/AnswersRepository.ts`, `src/data/__tests__/AnswersRepository.test.ts` |
| 7 | `feat(data): add profile repository and mapper` | `src/data/mappers/profileMapper.ts`, `src/data/repositories/ProfileRepository.ts`, `src/data/__tests__/ProfileRepository.test.ts` |
| 8 | `feat(i18n): add questionnaire, profile, quest and engine error texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 9 | `docs(claude): describe the quest goal union in conventions and new-quest skill` | `AGENTS.md`, `.claude/skills/new-quest/SKILL.md` |
| 10 | `docs(docs): align architecture and analysis guide with the profile catalog` | `docs/ARCHITECTURE.md`, `docs/feature-analysis-guide.md` |
| 11 | `docs(docs): add manual pending items from the rules engine profile catalog` | `docs/PENDING.md` |
| 12 | `docs(specs): audit backlog and archive the delivered foundation spec` | `specs/BACKLOG.md`, `specs/backup-settings.md`, `specs/insight-profile.md`, `specs/native-healthkit.md`, `specs/onboarding-questionnaire.md`, `specs/reminders.md`, `specs/rules-engine.md`, `specs/today-screen.md`, `specs/weekly-review.md`, `specs/foundation.md` (remoção), `docs/features/foundation/spec.md` |
| 13 | `docs(features): rules-engine-profile-catalog` | `docs/features/rules-engine-profile-catalog/STATE.md`, `docs/features/rules-engine-profile-catalog/analyze/plan.md`, `docs/features/rules-engine-profile-catalog/develop/handoff.md`, `docs/features/rules-engine-profile-catalog/review/review.md` |

Dependências entre commits: 2 usa 1; 3 usa 2 (`scaleLevel`); 4 usa 1; 6 usa 2 (`QUESTIONNAIRE_VERSION`) e 5; 7 usa 6 no teste; 8 usa 2 e 4 no teste.

Varredura de dado sensível em `docs/features/rules-engine-profile-catalog/`: nenhum token, senha ou dado de
saúde real. Os baselines dos testes (4.200 passos, 1,5 treino por semana) são fictícios.

Título de PR sugerido (sub-branch → `feat/rules-engine`): `feat(engine): add profile and quest catalog to the rules engine`.
Há remoto (`origin`, GitHub); o push só com o "sim" do usuário, no fim.

Commits realizados: _(o orquestrador preenche)_
