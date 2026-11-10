# Plano: rules-engine-progression-xp (F1, subtarefa 3 de 3: progressão e XP)

Spec de origem: [`specs/rules-engine.md`](../../../../specs/rules-engine.md) (`status: in-progress`,
épico de 3 subtarefas). A subtarefa 1 (`rules-engine-profile-catalog`) está em `origin/main` desde
`9dc814c`. A subtarefa 2 (`rules-engine-planner`) está no working tree, sem commit, revisada e testada nesta
mesma rodada (`docs/features/rules-engine-planner/STATE.md`). A §11 do plano da subtarefa 1 recorta o épico:
esta subtarefa entrega rampa, revisão semanal, graduação, resgate, limite do sono, XP, níveis, streaks,
projeção do Dia 66 e a migration 4. A F2 (`onboarding-questionnaire`) vem depois, no mesmo working tree, e
não entra aqui.

Plano feito em rodada autônoma do `/cycle` (2026-11-09), sem perguntas ao usuário. A ordem de decisão foi:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade
real, o menor raio de impacto. Regra sem origem recebe a opção conservadora (rampa mais lenta, menos XP,
menos mudança no plano), fica marcada como **provisória** e vira pergunta em "Perguntas em aberto". A
numeração continua a do épico: regras a partir de R86, decisões a partir de D32, perguntas a partir de Q31.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Criar `src/engine/progression` e `src/engine/xp`, que recebem o programa gravado, as semanas, as
conclusões e as notas da revisão e devolvem o dia, a semana seguinte, o XP, o nível, os streaks, o resgate e a
projeção do Dia 66; e a migration `0004` com `completions`, `weekly_reviews`, `checkins` e `xp_ledger`, mais as
colunas de estado que `programs` e `quests_state` passam a precisar, com os repositórios que gravam tudo isso
em transação.

**Objetivos** (o que falta do corte mínimo da spec):

1. Calendário do programa: Dia N, semana do programa, semana da quest, fases dos 66 dias.
2. Rampa: versão mínima nas semanas 1 a 3 da quest, meta da semana w pela fórmula, horários de sono em passos
   de 15 minutos, frequência de 1 em 1 dia com dias fixos (KB-8).
3. Revisão semanal: faixas de conclusão, graduação por automaticidade (KB-5), limite do sono (KB-14), nota de
   gosto, sugestão de quest nova pelas fases, aceitar sugestão, trocar, pausar, remover.
4. Resgate depois de 2 faltas seguidas (KB-7).
5. XP com bônus (KB-11), dia difícil, níveis `40·n²`, atributos atuais, streak geral e por quest com a falta
   isolada perdoada (KB-6), marco do contrato de streak, projeção do Dia 66.
6. Persistência: migration `0004`, `CompletionRepository`, `CheckinRepository`, `ReviewRepository`,
   `XpRepository` e extensões do `ProgramRepository`.
7. `errors.INVALID_PROGRESS_INPUT` em pt-BR e en.
8. Testes Vitest nomeados pela regra.

**Fora de escopo.**

- Telas: Hoje (F3), revisão semanal (F4), Insight e Perfil (F5). Este plano entrega as funções e os
  repositórios que elas vão chamar.
- Agenda de lembretes e agendamento de notificações (F6). O motor entrega só a regra de resgate e a semana da
  quest, que a F6 lê.
- Conclusão automática pelo Health e as colunas `source` e `value` de `completions` (F9).
- Pular quest com motivo (F3), reativar quest pausada (F4), marcação opcional das quests graduadas (F4/F5).
- Ciclo seguinte depois do Dia 66 e refazer o questionário (F7).
- Fixtures `life-reset-run-1/2`: a P1 continua aberta (§1.2, D48).
- Qualquer tela ou texto da F2.

**Corte mínimo usável no dia seguinte.** Nada muda na tela. O ganho é o `pnpm test` provar cada regra da
progressão e do XP, e o banco ficar pronto para a F3 gravar conclusões e a F4 gravar revisões sem outra
migration.

**Camadas impactadas.** `engine` (dois módulos novos, tipos, constantes, erro novo, `daysBetween` no
calendário), `data` (migration, mappers, quatro repositórios novos, extensão do `ProgramRepository`), `i18n`
(uma chave de erro), `docs/ARCHITECTURE.md` (modelo de dados). `health`, `ui` e `app`: N/A.

**Roda no Expo Go?** Sim. Nenhuma dependência nova. A migration usa `ALTER TABLE ADD COLUMN`, índice parcial e
`INSERT ... ON CONFLICT DO NOTHING`, todos do SQLite que o `expo-sqlite` (nativo e web) e o `node:sqlite` dos
testes já trazem.

**Dependências.** Depende das subtarefas 1 e 2. A 1 está em `main` com o pipeline todo `done`. A 2 tem
`analyze`, `develop` e `test` em `done` e `review` em `in-progress` só por faltar o commit
(`docs/features/rules-engine-planner/STATE.md`). Da 2 esta subtarefa usa: `PlanGoal`, `DoseLevel`,
`LocalDate`, `DayOffset`, `Plan` (`src/engine/types.ts:220` a `:270`), `planGoal`, `roundTowardStart`,
`questMinutes`, `weekFrequency` (`src/engine/planner/goals.ts:22`, `:59`, `:98`, `:111`), `availableDays` e
`spreadDays` (`src/engine/planner/schedule.ts:8`, `:23`), `scoreQuest` (`src/engine/planner/score.ts:17`),
`questAlternatives` (`src/engine/planner/alternatives.ts:14`), `createAnchorPicker`
(`src/engine/planner/anchors.ts:24`), `eligibleQuests` e `questById` (`src/engine/planner/context.ts:32`,
`:43`), `addDays` e `weekdayOf` (`src/engine/calendar.ts:30`, `:37`), as tabelas da `0003`
(`src/data/migrations/0003_program_plan.ts:8`) e o `ProgramRepository`
(`src/data/repositories/ProgramRepository.ts:38`). Depende desta: F3, F4, F5 e F6.

**Muda regra do motor?** Implementa regras que já estão no `PRODUCT-SPEC.md` (§ Progressão semanal e
adaptação, § Recursos extras do motor, § XP, atributos e níveis) e na KB (KB-4 a KB-7, KB-11, KB-14). Onde o
texto não fixa número ou condição, a regra fica provisória (§7). Nenhuma edição no `PRODUCT-SPEC.md` nem na
`KNOWLEDGE-BASE.md`.

#### 1.1 Fontes lidas

- `specs/rules-engine.md` inteiro, com o diff da auditoria no working tree; `specs/today-screen.md`,
  `specs/weekly-review.md`, `specs/insight-profile.md`, `specs/reminders.md` e `specs/onboarding-questionnaire.md`
  (quem consome esta fatia e o que fica para cada uma).
- Plano, handoff, revisão e relatório de teste da subtarefa 2, em especial §7, §10.9 do plano e "Pontos de
  extensão" do handoff. Plano da subtarefa 1, §2 (D1 a D15), §10.3, §11 e as perguntas Q1 a Q11.
- `docs/PRODUCT-SPEC.md` inteiro, com foco em § Visão geral (o que foi mantido do original), § Catálogo
  (metas e frequências inicial → semana 10), § Montagem (tabela do nível de dose, distribuição), § Progressão
  semanal e adaptação, § Recursos extras do motor, § XP, atributos e níveis, § Integração com Apple Health.
- `docs/KNOWLEDGE-BASE.md` inteiro.
- `AGENTS.md` § Motor, § Dados, § Testes; `docs/ARCHITECTURE.md`; `docs/feature-analysis-guide.md`;
  `.claude/cycle-policy.md`; `docs/PENDING.md`.
- Código: `src/engine/**` (tipos, constantes, erros, calendário, catálogo, planner), `src/data/**` (adapter,
  runner, migrations 0001 a 0003, mappers, repositórios, testes), `src/health/types.ts`,
  `src/i18n/__tests__/engineKeys.test.ts`, `src/i18n/pt-BR.ts` (árvore `errors`).

#### 1.2 Referências não lidas

- **Gravações 1 e 2 do Life Reset.** A P1 (`docs/PENDING.md`, "Transcrever as gravações 1 e 2") continua
  aberta e `src/engine/__tests__/fixtures/` só tem `builders.ts`. Não há como saber, por exemplo, como o
  original contava streaks ou quando pagava o marco. Ver D48.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D32 | Layout plano em `docs/features/rules-engine-progression-xp/`, sem `epic.md` | `docs/features/rules-engine/03-progression-xp/` + `epic.md` | Mesmo layout das subtarefas 1 e 2 (D14, D16). O orquestrador fixou o slug. |
| D33 | O motor recebe datas de calendário (`today`, `date`) como `LocalDate`, nunca `now`. Só os repositórios recebem `now: Date`, para `created_at` | Receber `now: Date` no motor | `AGENTS.md` § Motor ("Datas por dia local... Converta na borda") e D18 da subtarefa 2. |
| D34 | Dois módulos, como o `AGENTS.md` desenha: `src/engine/progression/` (calendário do programa, rampa, dia, revisão, resgate) e `src/engine/xp/` (XP, nível, streaks, atributos, projeção) | Um módulo só | `AGENTS.md` § Motor, árvore `progression/` e `xp/`; `docs/feature-analysis-guide.md` §0. |
| D35 | O estado da rampa fica por semana, em `plan_weeks.items`: cada item ganha `rampSteps`. `quests_state` ganha só o que dura: `status`, `status_since` e `origin` | Coluna `ramp_steps` em `quests_state`, como resume o `ARCHITECTURE.md` | O passo pode voltar (faixa < 50%), e a semana seguinte sai da anterior mesmo quando a revisão é pulada (`specs/weekly-review.md`, "Riscos"). Guardar o passo junto da semana mantém o histórico e evita duas fontes para o mesmo número. O `ARCHITECTURE.md` é corrigido na entrega (§10.7). |
| D36 | O `goal` do item da semana continua sendo o valor da rampa (na semana 1, o início da faixa já ajustado pela dose). A fase de versão mínima não é gravada: o motor a calcula pela semana da quest | Gravar a versão mínima no `goal` das semanas 1 a 3 | Não muda a saída do planner, que já foi revisada e testada (`plannedQuestToWeekItem` grava `goal.start`, `src/data/mappers/programMapper.ts:78`). A F3 pede "meta do dia (ou versão mínima nas semanas 1–3)" (`specs/today-screen.md`), e `questsForDay` devolve as duas coisas. |
| D37 | `completions` guarda só a conclusão feita, com `minimal`. Sem `source`, `value` nem "pulada" | Criar já as colunas de origem Health, valor e pulo | Mesma regra de D1 e D24: coluna sem leitor erra fácil. `minimal` tem leitor (XP do dia difícil). F3 (pulo) e F9 (Health) acrescentam o que precisarem com `ALTER TABLE` ou tabela nova. |
| D38 | XP em livro-razão: os lançamentos de uma conclusão (`quest`, `start_bonus`) apontam para `completion_id` com `ON DELETE CASCADE`; os do dia (`full_day`, `streak_milestone`) são recalculados e regravados a cada mudança no dia; os da semana (`week`, `graduation`) entram na revisão. Índices únicos parciais garantem "uma vez só" | Recalcular o XP total sempre a partir das conclusões, sem livro-razão | A spec pede `xp_ledger` e a F3 pede "Desfazer devolve o XP" e "bônus de dia completo uma vez só" (`specs/today-screen.md`, "Sinais de pronto"). O cascade devolve o XP da conclusão sem código extra. |
| D39 | Toque repetido: `INSERT ... ON CONFLICT (program_id, quest_id, date) DO NOTHING`. A segunda gravação do mesmo dia não cria linha nem XP e devolve a conclusão existente | Deixar a `UNIQUE` falhar e virar `DB_WRITE_FAILED` | O guia §9 pede toque repetido coberto. Erro na tela para um toque duplo é pior que ignorar. |
| D40 | Horários de sono andam 15 minutos por passo aprovado, em conta circular (a hora de deitar cruza a meia-noite). Acordar e dormir têm rampas independentes, cada uma com o próprio alvo | Derivar o dormir do acordar a cada semana | § Progressão ("Horários andam 15 minutos por passo"); § Catálogo (acordar e dormir com "−15 min/sem"). Rampas independentes seguem a mesma regra de revisão das outras quests; o limite do sono (R107) segura as duas juntas. |
| D41 | Taxas comparadas como fração exata (`feitas / agendadas`), sem arredondar para porcentagem | Arredondar para inteiro antes de comparar | 4 de 5 é exatamente 80% e avança; 79% mantém, como pede `specs/weekly-review.md`. Arredondar faria 79,5% virar 80%. |
| D42 | Código de erro novo `INVALID_PROGRESS_INPUT`, com `details.field` (`date`, `weekNumber`, `automaticity`, `liking`, `sleepHours`, `quest`) | Reaproveitar `INVALID_PLAN_INPUT` | `AGENTS.md` § Motor, "Erros". A tela da F4 traduz um código que fala de progresso, não de plano. |
| D43 | Repositórios por grupo de escrita: `CompletionRepository` (conclusão + XP dela + XP do dia), `CheckinRepository`, `ReviewRepository` (notas + estado das quests + semana seguinte + XP da semana) e `XpRepository` (leitura). O `ProgramRepository` ganha leitura das semanas, contrato de streak e os campos novos | Um `ProgressRepository` único | `AGENTS.md` § Dados lista repositórios por agregado (`CompletionRepository`) e pede transação para escrita em mais de uma tabela. Cada escrita da F3 e da F4 cabe numa chamada. |
| D44 | O sono medido da semana chega ao motor como número (`sleepHours: number \| null`, média das noites) | O motor receber as sessões de sono do `HealthProvider` | O motor não importa `src/health` (`AGENTS.md`). A F4 lê `getSleep(range)` e tira a média; `null` sem dados. |
| D45 | Nível 1 com 0 XP. Nível n a partir de `40·n²` XP, para n ≥ 2 | Nível 0 abaixo de 40 XP | § XP: "o nível 2 vem com 160 XP" e "10.000 XP dá nível 15". Começar no nível 1 é a leitura em que essas duas frases fecham sem nível 0. |
| D46 | A data de graduação é o último dia da semana revisada | O dia em que a revisão foi feita | Não depende de quando você abre o app; mesma entrada, mesma data (§ Visão geral, princípios). A F5 mostra essa data. |
| D47 | A fase de uma semana nova é a do seu primeiro dia | A fase do dia da revisão | A semana 4 começa no Dia 22, exatamente o início da construção. Quest nova entra no primeiro dia da semana. |
| D48 | Sem fixtures `life-reset-run-1/2`. No lugar, testes que afirmam o que o `PRODUCT-SPEC.md` manteve do original e que esta subtarefa implementa: 25 XP por conclusão, +1 em cada um dos 2 atributos, horários a 15 min por semana ("acordar 9:30 → 7:15 em 9 passos") e abstinência subindo 1 dia por passo | Inventar as gravações | Decisão do orquestrador; mesma razão de D17. |
| D49 | Nenhum texto de UI novo além do erro. Rótulos de energia, de resultado da revisão e de fase ficam para F3, F4 e F5 | Criar `progress.*` agora | Sem tela, a chave não tem leitor e o texto seria escrito sem contexto. |
| D50 | `checkins` tem uma linha por dia (`date` como chave), fora do programa | Check-in por programa | O check-in é sobre o seu dia, não sobre o plano. Refazer o questionário não muda a energia de hoje. |
| D51 | O XP total é a soma do livro-razão inteiro (todos os programas); o nível sai dele | XP por programa | O nível é seu, não do ciclo (§ XP; `specs/insight-profile.md`: "nível, XP total"). Hoje só existe um programa, então as duas leituras dão o mesmo número. |
| D52 | Quests graduadas, pausadas, removidas ou encerradas ficam fora do dia, da taxa, dos streaks, do dia completo, do resgate e da projeção | Contar as graduadas na marcação diária opcional | A marcação opcional das graduadas é da F4/F5; até lá elas não existem no dia. |
| D53 | Revisão da última semana: sem semana seguinte quando ela começaria depois do Dia 66 | Gerar semana 11 | O ciclo seguinte é da F7 ("Refazer o questionário", "ciclo novo"). |

### 3. Dados (SQLite)

#### 3.1 Colunas novas em tabelas existentes

| Tabela | Coluna | Tipo | Default | NULL? | Por quê |
|--------|--------|------|---------|-------|---------|
| `programs` | `streak_contract` | `INTEGER` (7, 14, 30, 50) | | sim | Meta de streak escolhida no início (§ XP, "Contrato"). `NULL` enquanto ninguém escolheu (Q38). Nomes considerados: `streak_goal_days`, `streak_contract`. Fica `streak_contract`, o termo do `PRODUCT-SPEC.md`. |
| `quests_state` | `status` | `TEXT` (`active`, `graduated`, `paused`, `removed`, `finished`) | `'active'` | não | A semana seguinte só leva as ativas; a F5 lista as graduadas. |
| `quests_state` | `status_since` | `TEXT` (`YYYY-MM-DD`) | | sim | Data da última mudança de status; para as graduadas, a data de graduação (D46). Nomes considerados: `graduated_on` (só cobre um status) e `status_since`. |
| `quests_state` | `origin` | `TEXT` (`plan`, `suggestion`, `swap`) | `'plan'` | não | Conta as quests novas da fase de construção ("até 2", R111) sem contar as trocas. Nomes considerados: `added_by`, `origin`. |

Sem `CHECK` nas colunas, como nas migrations 0002 e 0003: o mapper converte e o motor valida.

#### 3.2 Tabela `completions`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | não | Os lançamentos de XP apontam para ela. |
| `program_id` | `INTEGER REFERENCES programs(id) ON DELETE CASCADE` | não | |
| `quest_id` | `TEXT` | não | |
| `date` | `TEXT` (`YYYY-MM-DD`) | não | Dia da conclusão. |
| `minimal` | `INTEGER` 0/1, default 0 | não | Feita na versão mínima do dia difícil (R119). |
| `created_at` | `TEXT` ISO completo | não | |

`UNIQUE (program_id, quest_id, date)`: uma conclusão por quest e dia (D39). Índice
`completions_program_date (program_id, date)` para a consulta principal da Hoje ("o que foi feito neste dia").

#### 3.3 Tabela `weekly_reviews`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | não | |
| `program_id` | `INTEGER REFERENCES programs(id) ON DELETE CASCADE` | não | |
| `week_number` | `INTEGER` | não | Semana revisada. |
| `quest_id` | `TEXT` | não | |
| `done` | `INTEGER` | não | Ocorrências feitas. Guardar os inteiros, e não a taxa, mantém a fração exata (D41) para as regras de 2 semanas. |
| `scheduled` | `INTEGER` | não | Ocorrências agendadas. |
| `automaticity` | `INTEGER` (1 a 10) | sim | `NULL` quando a revisão foi pulada (R110). |
| `liking` | `INTEGER` (1 a 5) | sim | Idem. |
| `outcome` | `TEXT` (`graduate`, `advance`, `hold`, `step_back`, `finished`) | não | Histórico da F5 e leitura da F4. |
| `created_at` | `TEXT` ISO completo | não | |

`UNIQUE (program_id, week_number, quest_id)`. O índice da restrição atende à leitura "revisão da semana
anterior".

#### 3.4 Tabela `checkins`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `date` | `TEXT PRIMARY KEY NOT NULL` | não | Um check-in por dia (D50); trocar a energia no mesmo dia regrava a linha. |
| `energy` | `TEXT` (`low`, `normal`, `high`) | não | § Recursos extras, "Check-in de energia". |
| `updated_at` | `TEXT` ISO completo | não | Mesmo padrão de `settings` (`src/data/migrations/0001_init.ts:8`). |

#### 3.5 Tabela `xp_ledger`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | não | |
| `program_id` | `INTEGER REFERENCES programs(id) ON DELETE CASCADE` | não | |
| `kind` | `TEXT` (`quest`, `start_bonus`, `full_day`, `week`, `graduation`, `streak_milestone`) | não | Os eventos da tabela "XP" do § XP. |
| `amount` | `INTEGER` | não | |
| `date` | `TEXT` (`YYYY-MM-DD`) | não | Dia a que o XP se refere. |
| `quest_id` | `TEXT` | sim | Em `quest`, `start_bonus` e `graduation`. |
| `completion_id` | `INTEGER REFERENCES completions(id) ON DELETE CASCADE` | sim | Em `quest` e `start_bonus`: desfazer a conclusão apaga o XP dela (D38). |
| `week_number` | `INTEGER` | sim | Em `week` e `graduation`. |
| `streak_days` | `INTEGER` | sim | Em `streak_milestone`: o marco pago. |
| `created_at` | `TEXT` ISO completo | não | |

Índices: `xp_ledger_program_date (program_id, date)` para refazer o dia, e cinco únicos parciais para
"uma vez só":

| Índice | Colunas | Condição |
|--------|---------|----------|
| `xp_ledger_once_per_completion` | `(completion_id, kind)` | `completion_id IS NOT NULL` |
| `xp_ledger_once_per_day` | `(program_id, date)` | `kind = 'full_day'` |
| `xp_ledger_once_per_week` | `(program_id, week_number)` | `kind = 'week'` |
| `xp_ledger_once_per_graduation` | `(program_id, quest_id)` | `kind = 'graduation'` |
| `xp_ledger_once_per_milestone` | `(program_id, streak_days)` | `kind = 'streak_milestone'` |

#### 3.6 Item da semana em `plan_weeks.items`

O JSON de cada item ganha `rampSteps` (D35): passos aprovados da meta, 0 na semana 1. O planner passa a gravar
`rampSteps: 0` em `plannedQuestToWeekItem`. Nenhuma linha de `plan_weeks` existe em aparelho algum (§3.8),
então não há JSON antigo a converter.

#### 3.7 Migration

`src/data/migrations/0004_progress.ts`, versão 4, registrada em `MIGRATIONS`. Cria quatro tabelas e acrescenta
quatro colunas com default. Não transforma dado existente, então não pede backup nem plano de reversão.
Reverter o commit deixa as tabelas e colunas sem leitor e o `user_version` em 4; o código anterior não as
consulta e continua funcionando.

#### 3.8 Dados existentes e export

Nenhum aparelho tem programa gravado: só a F2 escreve em `programs`, e ela ainda não existe. As colunas novas
recebem o default nas linhas que existirem. O export JSON é da F7; quando vier, as quatro tabelas novas e as
colunas novas entram nele.

### 4. Contrato: tipos do motor

Tipos completos em §10.1.2. Resumo:

- `types.ts` ganha `Energy`, `QuestStatus`, `QuestOrigin`, `ProgramPhase`, `StreakContract`, `WeekItem`,
  `WeekPlan`, `ProgramInfo`, `ProgramQuest`, `CompletionRecord`, `QuestNotes`, `PastQuestReview`,
  `ReviewOutcome`, `QuestReview`, `XpKind`, `XpEntry`, `WeekReviewResult`, `ReviewChoices` e `DayQuest`.
- `errors.ts` ganha `INVALID_PROGRESS_INPUT` e o tipo `InvalidProgressInputField`.
- `calendar.ts` ganha `daysBetween`.
- **Quem quebra.** `src/i18n/__tests__/engineKeys.test.ts:8` (`Record<EngineErrorCode, true>`) falha no
  typecheck até a chave nova entrar, como na subtarefa 2. `PlanWeekItem` passa a ser o `WeekItem` do motor, com
  `rampSteps`; quebram as asserções de igualdade exata em `src/data/__tests__/ProgramRepository.test.ts`
  (`:100`, `:125`, `:149`), que ganham os campos novos. Os testes de colunas da `0003` em
  `src/data/__tests__/migrations.test.ts` (`:134`, `:164`, `:213`) rodam todas as migrations e passariam a ver
  as colunas da `0004`; passam a aplicar `MIGRATIONS.slice(0, 3)`, que é o que o nome deles descreve (mesmo
  ajuste do desvio 8 do handoff da subtarefa 2). Nenhuma asserção fica mais frouxa.

### 5. Saúde

**N/A no código.** A progressão lê um dado de saúde, por parâmetro: a média de horas de sono da semana revisada
(`sleepHours`), para o limite do sono (R107). Sem dados de sono (`null`), a regra não se aplica, o que bate com
R59 da subtarefa 2: sem Health o acordar já começa no alvo e não tem rampa. O mock já tem o cenário sem sono
(`noSleep`, `src/health/MockHealthProvider.ts:11`); quem liga `getSleep` à revisão é a F4 (D44).

### 6. Telas

**N/A.** F3, F4, F5 e F6 consomem as funções da §10.1.3 e os repositórios da §10.2 (pontos de extensão em
§10.9).

### 7. Regras do motor

"Provisória" quer dizer que o `PRODUCT-SPEC.md` não fixa o número ou a condição. O plano adota a opção
conservadora e a pergunta correspondente está em "Perguntas em aberto". Os testes ficam em
`src/engine/__tests__/progression.test.ts` (7.1 a 7.4) e `src/engine/__tests__/xp.test.ts` (7.5 a 7.8).

#### 7.1 Calendário do programa

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R86 | Dia N = dias desde o início + 1 | § Montagem, "Distribuição" ("Dia 66 = início + 65") | `PROGRAM_DAYS` (existente) | "2026-11-09 é o Dia 1 e 2027-01-13 é o Dia 66 de um programa que começa em 2026-11-09" |
| R87 | A semana k começa no início + 7·(k − 1). A semana 10 tem só os Dias 64 a 66, e nenhuma ocorrência passa do Dia 66 | § Montagem, "Distribuição" ("A semana começa no dia em que o programa começa") | `DAYS_PER_WEEK` (existente) | "o Dia 22 abre a semana 4"; "a semana 10 tem 3 dias"; "nenhuma ocorrência cai depois do Dia 66" |
| R88 | Semana da quest = semana do programa − semana em que a quest entrou + 1 (`quests_state.start_date`) | § Progressão ("semana 4 da quest"); § Recursos, "Lembretes" ("3 primeiras semanas") | (sem constante) | "quest que entrou na semana 4 está na sua semana 1 durante a semana 4 do programa" |
| R89 | Fases: Dias 1 a 21 fundação, 22 a 44 construção, 45 a 66 consolidação, depois disso "após" | § Progressão, "Fases dos 66 dias" | `FOUNDATION_LAST_DAY = 21`, `BUILDING_LAST_DAY = 44` | "Dia 21 é fundação, Dia 22 é construção, Dia 45 é consolidação" |

#### 7.2 Rampa

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R90 | Nas semanas 1 a 3 da quest, o dia pede a versão mínima (`minimalVersion`). Quest com `minimalVersion` `null` pede o valor da semana. Horários de sono não têm fase mínima. Vale para a base universal (água em 0,25 L). **Provisória** para a água (Q33) | KB-4; § Progressão, "Semanas 1–3, só a versão mínima"; `specs/today-screen.md` ("ou versão mínima nas semanas 1–3") | `MINIMAL_VERSION_WEEKS = 3` | "nas semanas 1 a 3 da quest as flexões pedem 1 flexão"; "na semana 4 da quest as flexões pedem a meta da rampa"; "o acordar não tem fase de versão mínima" |
| R91 | A rampa da meta começa na semana 4 da quest com o início da faixa (passo 0). Só a revisão de uma semana da quest ≥ 4 aprova passo. **Provisória** (Q31) | KB-4; § Progressão ("A rampa da meta começa na semana 4 da quest") | `RAMP_START_QUEST_WEEK = 4` | "revisão com 100% na semana 3 da quest não aprova passo"; "revisão com 100% na semana 4 da quest aprova o primeiro passo" |
| R92 | Meta da semana = início + (alvo − início) × min(1, passos / (W − 1)), arredondada para o lado do início (`roundTowardStart`). W pelo nível de dose: 10, 9, 8, 6 | § Progressão, fórmula; § Montagem, tabela do nível, coluna "Rampa" | `RAMP_TARGET_WEEK_BY_DOSE = {1: 10, 2: 9, 3: 8, 4: 6}` | "flexões no nível 2 com 4 passos pedem 20"; "a meta nunca passa do alvo"; "limite de games no nível 4 desce para 60 minutos em 5 passos" |
| R93 | A base universal usa o W do nível 2 em qualquer dose. Com isso, o limite de redes desce 15 minutos por passo, como diz o catálogo. **Provisória** (Q34) | § Catálogo (`redes`: "4 h → 2 h (−15 min/sem)"); Q14 da subtarefa 2 (a base ignora a dose) | `BASE_QUEST_RAMP_DOSE = 2` | "o limite de redes desce 15 minutos por passo em qualquer nível" |
| R94 | Horários de sono andam 15 minutos por passo aprovado em direção ao alvo, desde a semana 1 da quest, sem passar do alvo. A conta é circular, porque a hora de deitar cruza a meia-noite | § Progressão ("Horários andam 15 minutos por passo"; "Horários de sono são a exceção"); KB-14 | `RAMP_STEP_MINUTES = 15` | "acordar que começa às 09:30 fica às 07:15 depois de 9 passos (mantido do original)"; "o acordar para no alvo"; "deitar à 01:30 com alvo 23:00 vai para 01:15 no primeiro passo"; "revisão com 100% na semana 1 já adianta o acordar" |
| R95 | Meta com unidade diferente entre início e alvo (Diário, 3 linhas → 1 página) não anda; meta com início igual ao alvo (3 gratidões, 1 conversa, 1 gesto) também não. **Provisória** para o Diário (Q35) | § Catálogo; Q17 da subtarefa 2 | (sem constante) | "o Diário fica em 3 linhas com qualquer número de passos"; "3 gratidões continuam 3" |
| R96 | Cada passo aprovado também soma 1 dia à frequência, até a frequência alvo do catálogo e o número de dias disponíveis, com a mesma trava da semana 4 da quest. Horários de sono e base universal não mudam de frequência (alvo = início). **Provisória** a trava (Q32) | § Progressão ("A frequência segue a mesma regra, de 1 em 1 dia"); § Catálogo (abstinência "3× → 7× (+1 dia/sem)") | `MIN_WEEKLY_FREQUENCY` (existente) | "Sem álcool sobe de 3× para 4× no primeiro passo aprovado (mantido do original)"; "a frequência para no alvo do catálogo"; "bloco de foco não passa de 5×" |
| R97 | O dia novo entra sem tirar os antigos: entre os dias disponíveis livres, o que fica mais longe do dia ocupado mais próximo, em distância circular na semana; empate vai para o mais cedo. **Provisória** a escolha (Q47) | KB-8; § Montagem, "Dias fixos" | (sem constante) | "o dia novo não tira nenhum dos dias antigos"; "quest nos dias 0, 2 e 4 ganha o dia 5" |
| R98 | No recuo, sai 1 dia (mínimo 1×): o dia cuja saída deixa os restantes mais espaçados; empate tira o mais tarde. **Provisória** a escolha (Q47) | § Progressão ("< 50%: tira 1 dia de frequência, mínimo 1×") | `MIN_WEEKLY_FREQUENCY` | "recuo tira um dia e mantém os outros"; "quest de 1× não perde o último dia" |
| R99 | Quest de `first_week_only` (Ajustar o ambiente) sai do plano depois da revisão da semana 1, com status `finished` e sem XP de graduação. **Provisória** (Q43) | § Catálogo (`ambiente`: "1× na semana 1, depois só conferir") | (lê `scheduleRule`) | "Ajustar o ambiente não aparece na semana 2" |

#### 7.3 Revisão semanal

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R100 | Taxa da quest = feitas / agendadas. Agendadas = dias do item que caem dentro do programa. Quest fixa conta só conclusões nos dias agendados; quest flexível conta qualquer dia da semana até a frequência. Sem ocorrência agendada, a taxa é `null` e a quest mantém. **Provisória** a contagem só nos dias agendados (Q45) | § Progressão; § Montagem ("vale qualquer dia da semana até cumprir N") | (sem constante) | "quest fixa feita fora do dia agendado não conta"; "quest flexível de 3× feita em 3 dias quaisquer dá 100%"; "quest flexível feita 5 vezes conta 3 de 3" |
| R101 | Gradua com automaticidade ≥ 8 nesta semana e na anterior e ≥ 80% de conclusão nas duas. Sai do plano, status `graduated`, `status_since` = último dia da semana revisada (D46). **Provisória** o "nas duas" (Q36) | § Progressão, tabela da revisão; KB-5 | `GRADUATION_MIN_AUTOMATICITY = 8`, `GRADUATION_WEEKS = 2`, `ADVANCE_MIN_RATE = 0.8` | "nota 8 por 2 semanas com 80% gradua"; "nota 8 só nesta semana não gradua"; "nota 9 por 2 semanas com 79% não gradua" |
| R102 | ≥ 95% nesta e na anterior: avança e marca o gatilho de sugestão | § Progressão, tabela | `SUGGEST_MIN_RATE = 0.95`, `SUGGEST_WEEKS = 2` | "95% por 2 semanas avança e pede sugestão" |
| R103 | 80% a 94%: avança um passo | § Progressão, tabela | `ADVANCE_MIN_RATE = 0.8` | "semana com 80% avança" (`specs/weekly-review.md`, "Sinais de pronto") |
| R104 | 50% a 79%: mantém a meta e a frequência | § Progressão, tabela | `HOLD_MIN_RATE = 0.5` | "semana com 79% mantém a meta" |
| R105 | < 50%: volta um passo (mínimo 0) e tira 1 dia (R98) | § Progressão, tabela | `HOLD_MIN_RATE`, `MIN_WEEKLY_FREQUENCY` | "semana com 49% volta um passo e tira um dia"; "passo 0 não fica negativo" |
| R106 | < 25% nesta e na anterior: além do recuo, marca a pergunta de pausar, trocar ou remover. **Provisória** o recuo junto (Q46) | § Progressão, tabela | `ASK_MAX_RATE = 0.25`, `ASK_WEEKS = 2` | "menos de 25% por 2 semanas pergunta se quer pausar, trocar ou remover" |
| R107 | Limite do sono: com média medida abaixo de 7 h na semana revisada, acordar e dormir não avançam naquela revisão (o recuo continua valendo). Sem dado de sono, a regra não se aplica. **Provisória** a duração da trava (Q37) | § Progressão, "Limite do sono"; KB-14 | `SLEEP_RAMP_MIN_HOURS = 7` | "sono medido de 6,5 h segura o acordar mesmo com 100%"; "sem dados de sono o acordar avança com 100%" |
| R108 | Nota de gosto ≤ 2 nesta e na anterior: sugere trocar, com até 2 alternativas do mesmo pilar (`questAlternatives`) | § Recursos extras, "Nota de gosto" | `SWAP_MAX_LIKING = 2`, `SWAP_WEEKS = 2`, `PLAN_ALTERNATIVES` (existente) | "gosto 2 por 2 semanas oferece alternativas do mesmo pilar"; "gosto 3 não oferece troca" |
| R109 | Automaticidade é inteiro de 1 a 10 e gosto de 1 a 5, ou `null`. Fora disso, `INVALID_PROGRESS_INPUT` | § Progressão, "Nota de automaticidade"; § Recursos extras, "Nota de gosto" | `AUTOMATICITY_MIN = 1`, `AUTOMATICITY_MAX = 10`, `LIKING_MIN = 1`, `LIKING_MAX = 5` | "recusa automaticidade 11"; "recusa gosto 2,5" |
| R110 | Revisão pulada (notas `null`) gera a semana seguinte do mesmo jeito. Sem nota não há graduação nem sugestão de troca | `specs/weekly-review.md`, "Riscos" | (sem constante) | "revisão sem notas avança a quest com 90% e não gradua" |
| R111 | Sugestão de quest nova: no máximo 1 por revisão; só quando o primeiro dia da semana seguinte cai entre os Dias 22 e 44 (D47); no máximo 2 quests com `origin = suggestion` por programa; gatilho = alguma quest com R102 ou alguma graduação; candidata = maior pontuação do planner (`scoreQuest`) entre as quests liberadas pelos filtros, fora do programa (em qualquer status) e fora da entrada restrita, que caibam no orçamento de S9 somadas às ativas (mesma conta do passo 6); empate pela ordem do catálogo. **Provisórios** o "1 por revisão" e o orçamento (Q42) | § Progressão, tabela e "Fases dos 66 dias"; § Montagem, "Pontuação" e passo 6 | `MAX_NEW_QUESTS = 2`, `SUGGESTIONS_PER_REVIEW = 1` | "graduação na semana 3 abre sugestão para a semana 4"; "nenhuma sugestão na fundação"; "nenhuma sugestão na consolidação"; "terceira sugestão do programa não aparece"; "sugestão que estoura o orçamento de S9 dá lugar à seguinte" |
| R112 | Quest aceita (sugestão ou troca) entra na semana seguinte: `start_date` = início da semana seguinte, meta inicial e frequência do planner para a dose do programa (`planGoal`, `weekFrequency`), âncora pelo passo 7 com as âncoras já ocupadas, dias espaçados (`spreadDays`), `rampSteps` 0, `origin` `suggestion` ou `swap`. A quest trocada vira `removed` | § Progressão; § Montagem passos 7 e "Distribuição"; § Recursos extras, "Nota de gosto" | (constantes do planner) | "quest aceita começa na semana seguinte com a meta do nível de dose"; "trocar Leitura por Estudo remove a Leitura e não conta como quest nova" |
| R113 | Pausar ou remover (resposta à pergunta de R106) tira a quest da semana seguinte, com `status_since` = último dia da semana revisada | § Progressão, tabela ("pausar, trocar ou remover") | (sem constante) | "quest pausada não aparece na semana seguinte" |
| R114 | A semana seguinte mantém os dias de cada quest (só R97 e R98 mexem) e sai em ordem: as quests que já estavam, na ordem da semana revisada, depois as que entraram | KB-8; R82 da subtarefa 2 (determinismo) | (sem constante) | "a semana 2 repete os dias da semana 1"; "o mesmo input gera a mesma revisão" |

#### 7.4 Resgate

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R116 | Quest ativa cujas 2 últimas ocorrências agendadas antes de hoje ficaram sem conclusão entra no resgate, que mostra a versão mínima. Hoje ainda não é falta. Em quest flexível, as ocorrências são os dias sugeridos | § Progressão, "Resgate"; KB-7 | `RESCUE_AFTER_MISSES = 2` | "duas faltas seguidas disparam o resgate"; "uma falta não dispara"; "a ocorrência de hoje não conta como falta"; "dias sem a quest não contam como falta" |

#### 7.5 XP e nível

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R117 | Conclusão vale 25 XP | § XP, tabela (mantido do original) | `QUEST_XP = 25` | "conclusão vale 25 XP (mantido do original)" |
| R118 | Cada uma das 21 primeiras conclusões de uma quest ganha +10. A contagem usa todo o histórico da quest, em todos os programas. **Provisório** o escopo (Q40) | § XP; KB-11 | `START_BONUS_XP = 10`, `START_BONUS_COMPLETIONS = 21` | "a 21ª conclusão ainda ganha o bônus de início"; "a 22ª conclusão vale só 25" |
| R119 | Conclusão marcada como mínima (dia difícil) vale metade, arredondada para baixo: 12 XP, e bônus de início de 5. Nas semanas 1 a 3 da quest a versão mínima já é a meta, então vale cheio. **Provisórios** o arredondamento e a metade do bônus (Q39) | § Recursos extras, "Modo dia difícil" | `MINIMAL_COMPLETION_XP_DIVISOR = 2` | "versão mínima no dia difícil vale 12 XP"; "versão mínima na semana 2 da quest vale 25 XP" |
| R120 | Dia completo: +25 quando todas as quests ativas agendadas no dia estão concluídas, a mínima incluída. Dia sem quest agendada não ganha. Desfazer uma conclusão do dia tira o bônus | § XP, tabela; `specs/today-screen.md` ("uma vez só") | `FULL_DAY_XP = 25` | "concluir a última quest do dia dá +25"; "dia com uma quest faltando não ganha o bônus"; "desfazer devolve o bônus do dia" |
| R121 | Semana com ≥ 80% (feitas / agendadas somando as quests ativas da semana, inclusive as que se graduaram ou encerraram nela): +100, uma vez por semana | § XP, tabela | `WEEK_BONUS_XP = 100`, `ADVANCE_MIN_RATE` | "semana com 80% no total ganha +100"; "semana com 79% não ganha" |
| R122 | Quest graduada: +200 | § XP, tabela | `GRADUATION_XP = 200` | "graduar dá +200" |
| R123 | Marco de streak: quando o streak geral chega ao contrato escolhido (7, 14, 30 ou 50 dias), +50, +100, +200 ou +300, uma vez por programa. Sem contrato, nenhum marco. **Provisório** (Q38) | § XP, tabela e "Contrato" | `STREAK_CONTRACTS = [7, 14, 30, 50]`, `STREAK_MILESTONE_XP = {7: 50, 14: 100, 30: 200, 50: 300}` | "contrato de 7 dias paga +50 no sétimo dia seguido"; "sem contrato o streak de 7 dias não paga marco"; "contrato de 14 não paga o marco de 7" |
| R124 | XP total para chegar ao nível n = 40·n²; nível 1 com 0 XP (D45) | § XP, "Nível" | `LEVEL_XP_FACTOR = 40`, `LEVEL_MIN = 1` | "160 XP é nível 2"; "159 XP é nível 1"; "10.000 XP é nível 15" |
| R125 | Atributo atual = atributo do Dia 1 + 1 por conclusão em cada um dos 2 atributos da quest (a mínima também conta) | § XP ("+1 ponto em cada um dos seus 2 atributos", mantido do original) | `ATTRIBUTE_POINTS_PER_COMPLETION = 1` | "concluir Leitura soma 1 em WIS e 1 em FOC (mantido do original)" |

#### 7.6 Streaks

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R126 | Streak geral: dias seguidos com pelo menos 80% das quests ativas agendadas no dia. Dia sem quest agendada não conta nem quebra. Hoje entra quando já passou de 80% e não quebra enquanto o dia não acabou | § XP, "Streaks" | `DAY_STREAK_MIN_RATE = 0.8` | "4 de 5 quests mantém o streak geral"; "3 de 5 zera"; "hoje incompleto não quebra o streak" |
| R127 | Streak por quest: ocorrências agendadas concluídas seguidas; dias sem a quest não quebram. Uma falta logo depois de 3 ou mais cumprimentos seguidos é perdoada (o streak fica, sem somar); outra falta antes de 3 cumprimentos novos zera | § XP, "Streaks"; KB-6 | `STREAK_FORGIVE_AFTER = 3` | "uma falta isolada depois de 3 cumprimentos não zera o streak"; "uma falta depois de 2 cumprimentos zera"; "duas faltas seguidas zeram"; "falta perdoada não soma ao streak" |

#### 7.7 Projeção do Dia 66

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R128 | Projeção = atributo do Dia 1 + conclusões já feitas + ocorrências agendadas das quests ativas de `fromDate` até o Dia 66, supondo 100% e repetindo os dias da semana atual, sem crescer a frequência. **Provisória** a frequência fixa (Q41) | § XP, "Projeção do Dia 66" | `ATTRIBUTE_POINTS_PER_COMPLETION` | "projeção no Dia 1 soma todas as ocorrências da semana 1 repetidas até o Dia 66"; "conclusão feita entra na projeção"; "quest graduada para de projetar" |

#### 7.8 Check-in, dia, determinismo e erros

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R129 | Energia baixa marca o dia difícil: `questsForDay` devolve só a versão mínima de cada quest | § Recursos extras, "Check-in de energia" e "Modo dia difícil" | `ENERGY_LEVELS`, `DIFFICULT_DAY_ENERGY = "low"` | "energia baixa mostra a versão mínima de toda quest do dia" |
| R130 | Mesma entrada, mesma saída em `reviewWeek`, `questsForDay`, `overallStreak` e `projectDay66Attributes` | § Visão geral, princípios; `AGENTS.md` § Princípios | (sem constante) | "o mesmo input gera a mesma revisão" |
| R131 | Entrada inválida lança `INVALID_PROGRESS_INPUT` com o campo: data fora do formato (`date`), semana fora do programa (`weekNumber`), notas fora da escala (`automaticity`, `liking`), sono negativo (`sleepHours`), quest fora do programa ou do catálogo (`quest`) | `AGENTS.md` § Motor, "Erros" (D42) | `INVALID_PROGRESS_INPUT` | "recusa a data 2026-02-30"; "recusa a semana 0"; "recusa sono negativo"; "recusa aceitar quest que já está no programa" |

A numeração não usa R115. A próxima feature continua de R132.

#### 7.9 Caso trabalhado W2 (rampa e revisão das flexões)

Serve de teste ponta a ponta e de exemplo para Q31 e Q32.

Programa de nível 2 começando em 2026-11-09 (segunda). `push_ups` entra na semana 1: faixa 10 → 30, frequência
2× (catálogo 2 → 4), dias 0 e 3 (pelo `spreadDays` com deslocamento 0), W = 9 (8 passos).

1. Semanas 1 a 3 da quest: o dia pede 1 flexão (R90). Revisões com 100% não aprovam passo (R91). Item:
   `goal` 10, `frequency` 2, `rampSteps` 0.
2. Semana 4 (Dia 22): o dia pede 10 flexões. Revisão com 100%: passo 1, frequência 3, dia novo 5. Pela R97,
   a distância de cada dia livre ao ocupado mais próximo é 1 → 1, 2 → 1, 4 → 1, 5 → 2 e 6 → 1, então entra o 5.
3. Semana 5: meta 10 + 20 × 1/8 = 12,5 → 12 (para o lado do início), 3×, dias 0, 3, 5.
4. Revisão da semana 5 com 1 de 3 (33%): recua para o passo 0 e tira um dia (R98: sem o 0 sobram 3 e 5,
   gap 2; sem o 3 sobram 0 e 5, gap 2; sem o 5 sobram 0 e 3, gap 3; sai o 5). Semana 6: 10 flexões, 2×, dias
   0 e 3.

Com todas as semanas a 100% a partir da semana 4, a meta chega a 30 só na semana 12, depois do Dia 66. É o efeito
de Q31.

### 8. i18n

Uma chave nova, mesma árvore em pt-BR e en:

| Chave | pt-BR | en |
|-------|-------|----|
| `errors.INVALID_PROGRESS_INPUT` | Não deu para calcular o progresso com esses dados. Tente de novo. | We couldn't work out your progress from this data. Try again. |

Nenhum outro texto (D49). Nomes de quest e versões mínimas já existem (`quests.<id>.name`, `quests.<id>.minimal`).

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/calendar.test.ts` (estender) | `daysBetween`: mesmo dia 0, virada de mês e de ano, data anterior negativa |
| Motor | `src/engine/__tests__/progression.test.ts` (novo) | R86 a R116 e o W2, um `describe` por bloco da §7 |
| Motor | `src/engine/__tests__/xp.test.ts` (novo) | R117 a R131 |
| Motor | `src/engine/__tests__/fixtures/builders.ts` (estender) | `programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder`, `weekPlanBuilder`, `reviewInputBuilder` |
| Dados | `src/data/__tests__/migrations.test.ts` (estender) | a `0004` cria as 4 tabelas com colunas, `NOT NULL`, chaves com `CASCADE`, `UNIQUE` e os índices parciais; acrescenta as 4 colunas com default; aplicada sobre banco v3 com um programa gravado preserva o programa e dá `status = 'active'`, `origin = 'plan'`; os testes da `0003` passam a aplicar `MIGRATIONS.slice(0, 3)` |
| Dados | `src/data/__tests__/CompletionRepository.test.ts` (novo) | conclusão com XP numa transação; toque repetido não duplica linha nem XP; desfazer apaga a conclusão e o XP dela (cascade) e regrava o XP do dia; `full_day` uma vez só por dia (índice parcial); `countBefore` conta em todos os programas; falha no XP desfaz a conclusão |
| Dados | `src/data/__tests__/CheckinRepository.test.ts` (novo) | grava, regrava no mesmo dia, lê por data e por intervalo |
| Dados | `src/data/__tests__/ReviewRepository.test.ts` (novo) | grava notas, status, quest nova, semana seguinte e XP numa transação; segunda revisão da mesma semana falha na `UNIQUE` e não deixa nada; `getWeek` e `getLastReviewedWeek` |
| Dados | `src/data/__tests__/XpRepository.test.ts` (novo) | total de todos os programas; marco já pago |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` (estender) | campos novos com default; `rampSteps: 0` na semana 1; `getWeeks` em ordem; `setStreakContract` |
| i18n | `src/i18n/__tests__/engineKeys.test.ts` (estender) | `INVALID_PROGRESS_INPUT` no `ENGINE_ERROR_CODES` |
| i18n | `src/i18n/__tests__/parity.test.ts` (existente) | paridade da chave nova |

Limites cobertos: Dia 1, Dia 66, semana 10 parcial, virada de semana (Dia 7 → Dia 8), semana com 0% e 100%,
quest graduada, quest que entra no meio do programa, revisão pulada, sem dados de sono, toque repetido.

### 10. Como o `/test` verifica

Não há tela nova. A única superfície de execução é a abertura do app: `openDatabase()`
(`src/data/openDatabase.ts:20`) roda a `0004` no primeiro boot.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| T1 | `pnpm test` | suíte inteira | tudo verde; testes do motor com os nomes da §7 |
| T2 | Boot com armazenamento limpo no `pnpm web` | contexto novo do navegador, 390 × 844, pt-BR | aba Hoje sem a tela de erro de boot; `user_version` 4 |
| T3 | Boot sobre o banco v3 | perfil de navegador que já abriu o working tree da subtarefa 2 (ou um banco v3 semeado pelo próprio `/test` com `MIGRATIONS.slice(0, 3)`), trocar para esta entrega e recarregar | sem `errors.DB_MIGRATION_FAILED`; idioma salvo mantido; `user_version` 4 |

Uma viewport e um idioma bastam: nada de interface muda. iPhone SE e en não acrescentam informação.

🔒 **Só no iPhone:** a `0004` no SQLite nativo (P4 em §10.10). A ausência das fixtures não reprova (D48).

#### 10.0 Critérios que serão verificados

- Cada regra R86 a R131 tem pelo menos um teste em `progression.test.ts` ou `xp.test.ts` com o nome da regra,
  e o W2 passa como teste ponta a ponta.
- O motor continua puro: `src/engine/progression` e `src/engine/xp` só importam de `src/engine`, sem
  `Date.now()`, `Math.random()` nem `new Date()` sem argumento.
- Toda constante nova está em `src/engine/constants.ts` e na tabela de origem da §10.1.6; as provisórias batem
  com a tabela de constantes provisórias.
- A `0004` aplicada em sequência no adapter em memória cria o que a §3 descreve, e a sequência continua de 1 a n
  sem buraco (`migrations.test.ts:53`).
- Conclusão + XP, desfazer e revisão + semana seguinte são atômicos: a falha numa escrita desfaz as outras.
- `errors.INVALID_PROGRESS_INPUT` nos dois idiomas e no `ENGINE_ERROR_CODES`.
- Nenhum teste existente perde asserção; os ajustes da §4 só restringem as migrations aplicadas ou acrescentam
  campos esperados.
- `pnpm gates` limpo. Boot limpo e sobre banco v3 no `pnpm web` (T2, T3).
- 🔒 `0004` no iPhone (P4).

---

## Etapa 2. Blueprint técnico

Ordem de implementação: **engine → data → i18n → docs**. `health`, `ui` e `app` não mudam.

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts               (estender)
  constants.ts           (estender)
  errors.ts              (estender)
  calendar.ts            (estender) daysBetween
  progression/
    weeks.ts             programDayNumber, programWeekOf, weekStartDate, weekDates, questWeekNumber, programPhase
    ramp.ts              rampTargetWeek, goalAt, nextFrequency, addWeekDay, removeWeekDay
    rates.ts             questWeekRate, weekRate
    day.ts               questsForDay, isDifficultDay
    review.ts            reviewWeek, applyReviewChoices
    rescue.ts            questOccurrences, rescueQuests
    validate.ts          validateLocalDate, validateNotes, validateSleepHours (lança INVALID_PROGRESS_INPUT)
    index.ts             reexports
  xp/
    level.ts             xpForLevel, levelForXp, levelProgress
    xp.ts                completionXp, dayBonusXp, weekBonusXp
    streaks.ts           overallStreak, questStreak
    attributes.ts        currentAttributes, projectDay66Attributes
    index.ts             reexports
  __tests__/
    calendar.test.ts     (estender)
    progression.test.ts  (novo)
    xp.test.ts           (novo)
    fixtures/builders.ts (estender)
```

`xp/` importa `weeks.ts`, `day.ts` e `rescue.ts` (`questOccurrences`) de `progression/`. Em `progression/`, só
`review.ts` importa de `xp/` (`weekBonusXp`, `graduationXp`). Não há ciclo porque nada em `xp/` importa
`review.ts`, e `review.ts` importa os módulos de `progression/` diretamente, não pelo `index.ts`.

#### 10.1.2 Tipos

```ts
// src/engine/types.ts (acréscimos)
export const ENERGY_LEVELS = ["low", "normal", "high"] as const;
export type Energy = (typeof ENERGY_LEVELS)[number];

export const QUEST_STATUSES = ["active", "graduated", "paused", "removed", "finished"] as const;
export type QuestStatus = (typeof QUEST_STATUSES)[number];

export const QUEST_ORIGINS = ["plan", "suggestion", "swap"] as const;
export type QuestOrigin = (typeof QUEST_ORIGINS)[number];

export const PROGRAM_PHASES = ["foundation", "building", "consolidation", "after"] as const;
export type ProgramPhase = (typeof PROGRAM_PHASES)[number];

export const STREAK_CONTRACTS = [7, 14, 30, 50] as const;
export type StreakContract = (typeof STREAK_CONTRACTS)[number];

/** One quest in one week of the program. `goal` is the ramp value; the minimal phase is derived, not stored. */
export interface WeekItem {
  questId: QuestId;
  /** Number in the goal's unit or minutes since 00:00; null for yes/no quests. */
  goal: number | null;
  frequency: number;
  /** Ascending offsets from the program's start weekday. */
  days: readonly DayOffset[];
  flexible: boolean;
  /** Approved steps of the goal ramp. */
  rampSteps: number;
}

export interface WeekPlan {
  weekNumber: number;
  startDate: LocalDate;
  items: readonly WeekItem[];
}

export interface ProgramInfo {
  startDate: LocalDate;
  endDate: LocalDate;
  doseLevel: DoseLevel;
  streakContract: StreakContract | null;
}

export interface ProgramQuest {
  questId: QuestId;
  anchor: Anchor;
  goal: PlanGoal;
  substitute: SubstituteAction | null;
  /** First day of the quest's week 1. */
  startDate: LocalDate;
  status: QuestStatus;
  statusSince: LocalDate | null;
  origin: QuestOrigin;
}

export interface CompletionRecord {
  questId: QuestId;
  date: LocalDate;
  /** Done as the minimal version on a difficult day. */
  minimal: boolean;
}

export interface QuestNotes {
  automaticity: number | null;
  liking: number | null;
}

export interface PastQuestReview extends QuestNotes {
  done: number;
  scheduled: number;
}

export const REVIEW_OUTCOMES = ["graduate", "advance", "hold", "step_back", "finished"] as const;
export type ReviewOutcome = (typeof REVIEW_OUTCOMES)[number];

export interface QuestReview extends QuestNotes {
  questId: QuestId;
  done: number;
  scheduled: number;
  /** null when nothing was scheduled. */
  rate: number | null;
  outcome: ReviewOutcome;
  /** Advanced without moving because of the sleep limit. */
  sleepLimited: boolean;
  /** At least 95% for two weeks: triggers a new-quest suggestion. */
  suggestsNewQuest: boolean;
  /** Under 25% for two weeks: ask to pause, swap or remove. */
  askToChange: boolean;
  /** Liking at most 2 for two weeks: same-pillar swap options. */
  swapOptions: readonly QuestId[];
}

export const XP_KINDS = ["quest", "start_bonus", "full_day", "week", "graduation", "streak_milestone"] as const;
export type XpKind = (typeof XP_KINDS)[number];

export interface XpEntry {
  kind: XpKind;
  amount: number;
  date: LocalDate;
  questId: QuestId | null;
  weekNumber: number | null;
  streakDays: number | null;
}

export interface QuestStatusChange {
  questId: QuestId;
  status: Exclude<QuestStatus, "active">;
  date: LocalDate;
}

export interface WeekReviewResult {
  weekNumber: number;
  done: number;
  scheduled: number;
  quests: readonly QuestReview[];
  statusChanges: readonly QuestStatusChange[];
  /** null when the next week would start after Day 66. */
  nextWeek: WeekPlan | null;
  /** At most one per review. */
  suggestion: QuestId | null;
  /** Week bonus and graduation XP. */
  xp: readonly XpEntry[];
  /** Quests that join the program in the next week (empty until choices are applied). */
  addedQuests: readonly ProgramQuest[];
}

export interface ReviewChoices {
  acceptSuggestion: boolean;
  swaps: readonly { from: QuestId; to: QuestId }[];
  pause: readonly QuestId[];
  remove: readonly QuestId[];
}

export interface DayQuest {
  questId: QuestId;
  anchor: Anchor;
  /** Value the day asks for: the minimal version in weeks 1 to 3 and on difficult days, else the week's goal. */
  dayGoal: number | null;
  weekGoal: number | null;
  minimalPhase: boolean;
  /** Week of the quest, from 1. F6 reads it for the three reminder weeks. */
  questWeek: number;
  flexible: boolean;
}
```

```ts
// src/engine/errors.ts
export type EngineErrorCode = "INVALID_ANSWERS" | "INVALID_PLAN_INPUT" | "INVALID_PROGRESS_INPUT";
export type InvalidProgressInputField =
  | "date" | "weekNumber" | "automaticity" | "liking" | "sleepHours" | "quest";
export interface EngineErrorDetails {
  question?: QuestionId;
  reason?: InvalidAnswerReason;
  field?: InvalidPlanInputField | InvalidProgressInputField;
}
```

#### 10.1.3 Assinaturas públicas

```ts
// src/engine/calendar.ts
export function daysBetween(from: LocalDate, to: LocalDate): number; // to − from, em dias; RangeError em data inválida

// src/engine/progression/weeks.ts
export function programDayNumber(startDate: LocalDate, date: LocalDate): number;   // R86
export function programWeekOf(startDate: LocalDate, date: LocalDate): number;      // R87
export function weekStartDate(startDate: LocalDate, weekNumber: number): LocalDate;
export function weekDates(program: ProgramInfo, weekNumber: number): LocalDate[];  // cortada no Dia 66
export function questWeekNumber(program: ProgramInfo, quest: ProgramQuest, weekNumber: number): number; // R88
export function programPhase(dayNumber: number): ProgramPhase;                     // R89

// src/engine/progression/ramp.ts
export function rampTargetWeek(questId: QuestId, dose: DoseLevel): number;          // R92, R93
export function goalAt(quest: Quest, goal: PlanGoal, steps: number, dose: DoseLevel): number | null; // R92 a R95
export function nextFrequency(quest: Quest, current: number, available: number, delta: 1 | -1): number; // R96, R98
export function addWeekDay(days: readonly DayOffset[], available: readonly DayOffset[]): DayOffset[];  // R97
export function removeWeekDay(days: readonly DayOffset[]): DayOffset[];                                // R98

// src/engine/progression/rates.ts
export function questWeekRate(
  program: ProgramInfo, week: WeekPlan, item: WeekItem, completions: readonly CompletionRecord[],
): { done: number; scheduled: number; rate: number | null };                      // R100
export function weekRate(reviews: readonly QuestReview[]): { done: number; scheduled: number }; // R121

// src/engine/progression/day.ts
export interface DayInput {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  quests: readonly ProgramQuest[];
  date: LocalDate;
  energy: Energy | null;
}
export function isDifficultDay(energy: Energy | null): boolean;                    // R129
export function questsForDay(input: DayInput): DayQuest[];                         // R90, R129, D52

// src/engine/progression/review.ts
export interface WeekReviewInput {
  /** Signals, profile and baseline of the program, for suggestions and new quests. */
  planner: PlannerInput;
  program: ProgramInfo;
  week: WeekPlan;
  quests: readonly ProgramQuest[];
  /** Completions inside the reviewed week. */
  completions: readonly CompletionRecord[];
  notes: Readonly<Partial<Record<QuestId, QuestNotes>>>;
  /** Review rows of the week before, by quest. */
  previous: Readonly<Partial<Record<QuestId, PastQuestReview>>>;
  /** Mean nightly sleep of the reviewed week; null without sleep data. */
  sleepHours: number | null;
}
export function reviewWeek(input: WeekReviewInput): WeekReviewResult;               // R99 a R114, R121, R122
export function applyReviewChoices(
  input: WeekReviewInput, result: WeekReviewResult, choices: ReviewChoices,
): WeekReviewResult;                                                                 // R112, R113

// src/engine/progression/rescue.ts
export function questOccurrences(
  program: ProgramInfo, weeks: readonly WeekPlan[], questId: QuestId, until: LocalDate,
): LocalDate[];                                                                      // ordem crescente, até `until` inclusive
export function rescueQuests(input: {
  program: ProgramInfo; weeks: readonly WeekPlan[]; quests: readonly ProgramQuest[];
  completions: readonly CompletionRecord[]; today: LocalDate;
}): QuestId[];                                                                       // R116

// src/engine/xp/level.ts
export function xpForLevel(level: number): number;                                  // R124
export function levelForXp(totalXp: number): number;
export function levelProgress(totalXp: number): { level: number; levelXp: number; nextLevelXp: number };

// src/engine/xp/xp.ts
export function completionXp(input: {
  questId: QuestId; date: LocalDate; minimal: boolean; minimalPhase: boolean;
  /** Completions of this quest recorded before this one, in every program. */
  priorCompletions: number;
}): XpEntry[];                                                                       // R117 a R119
export function dayBonusXp(input: {
  program: ProgramInfo; weeks: readonly WeekPlan[]; quests: readonly ProgramQuest[];
  /** Every completion up to and including `date`. */
  completions: readonly CompletionRecord[];
  date: LocalDate;
  /** Streak days of milestones already paid in this program, other than on `date`. */
  paidMilestones: readonly number[];
}): XpEntry[];                                                                       // R120, R123
export function weekBonusXp(weekNumber: number, lastDay: LocalDate, done: number, scheduled: number): XpEntry[]; // R121
export function graduationXp(questId: QuestId, weekNumber: number, date: LocalDate): XpEntry;                   // R122

// src/engine/xp/streaks.ts
export function overallStreak(input: {
  program: ProgramInfo; weeks: readonly WeekPlan[]; quests: readonly ProgramQuest[];
  completions: readonly CompletionRecord[]; today: LocalDate;
}): number;                                                                          // R126
export function questStreak(input: {
  program: ProgramInfo; weeks: readonly WeekPlan[]; questId: QuestId;
  completions: readonly CompletionRecord[]; today: LocalDate;
}): number;                                                                          // R127

// src/engine/xp/attributes.ts
export function currentAttributes(day1: AttributeScores, completions: readonly CompletionRecord[]): AttributeScores; // R125
export function projectDay66Attributes(input: {
  program: ProgramInfo; day1: AttributeScores; completions: readonly CompletionRecord[];
  week: WeekPlan; quests: readonly ProgramQuest[]; fromDate: LocalDate;
}): AttributeScores;                                                                 // R128
```

`reviewWeek`, `applyReviewChoices`, `questsForDay`, `rescueQuests`, `overallStreak`, `questStreak`,
`dayBonusXp` e `projectDay66Attributes` validam as datas e lançam `INVALID_PROGRESS_INPUT` (R131). Nenhuma
recebe `now`.

#### 10.1.4 Pseudocódigo

```ts
// ramp.ts
function rampTargetWeek(questId, dose) {
  return RAMP_TARGET_WEEK_BY_DOSE[BASE_QUESTS.includes(questId) ? BASE_QUEST_RAMP_DOSE : dose];
}

function goalAt(quest, goal, steps, dose) {
  switch (goal.kind) {
    case "yes_no": return null;
    case "wake_time":
    case "bedtime": {                                     // R94, conta circular
      const distance = mod(goal.start - goal.target, MINUTES_PER_DAY);
      return mod(goal.start - Math.min(steps * RAMP_STEP_MINUTES, distance), MINUTES_PER_DAY);
    }
    case "steps":
      return ramped(goal.start, goal.target, steps, quest.id, dose, "count");
    case "amount":
      if (goal.targetUnit !== undefined || goal.start === goal.target) return goal.start;   // R95
      return ramped(goal.start, goal.target, steps, quest.id, dose, goal.unit);
  }
}
const ramped = (start, target, steps, questId, dose, unit) => {
  const fraction = Math.min(1, steps / (rampTargetWeek(questId, dose) - 1));
  return roundTowardStart(start + (target - start) * fraction, start, target, unit);  // R92
};

function nextFrequency(quest, current, available, delta) {
  const ceiling = Math.min(quest.frequency.target, available);
  return clamp(current + delta, MIN_WEEKLY_FREQUENCY, Math.max(ceiling, MIN_WEEKLY_FREQUENCY));
}

// R97: o livre mais longe do ocupado mais próximo; empate → o mais cedo
function addWeekDay(days, available) {
  const free = available.filter((d) => !days.includes(d));
  if (free.length === 0) return [...days];
  const gap = (d) => days.length === 0 ? DAYS_PER_WEEK : Math.min(...days.map((o) => circular(d, o)));
  return sortAsc([...days, maxBy(free, gap, /* empate */ "first")]);
}
// R98: a saída que deixa o menor intervalo restante maior; empate → tira o mais tarde
function removeWeekDay(days) {
  if (days.length <= MIN_WEEKLY_FREQUENCY) return [...days];
  const spread = (rest) => rest.length < 2 ? DAYS_PER_WEEK : minPairwiseCircular(rest);
  const victim = maxBy(days, (d) => spread(days.filter((x) => x !== d)), /* empate */ "last");
  return days.filter((d) => d !== victim);
}
// circular(a, b) = min(|a − b|, 7 − |a − b|)
```

```ts
// review.ts
function reviewWeek(input) {
  validate(input);
  const { program, week } = input;
  const nextNumber = week.weekNumber + 1;
  const nextStart = weekStartDate(program.startDate, nextNumber);
  const hasNext = daysBetween(nextStart, program.endDate) >= 0;            // D53
  const lastDay = last(weekDates(program, week.weekNumber));
  const reviews = [], nextItems = [], changes = [], xp = [];

  for (const item of week.items) {
    const state = activeQuest(input.quests, item.questId);
    if (!state) continue;                                                   // D52
    const quest = questById(item.questId);
    const { done, scheduled, rate } = questWeekRate(program, week, item, input.completions);
    const notes = input.notes[item.questId] ?? { automaticity: null, liking: null };
    const prev = input.previous[item.questId] ?? null;
    const prevRate = prev && prev.scheduled > 0 ? prev.done / prev.scheduled : null;

    if (quest.scheduleRule === "first_week_only") {                         // R99
      reviews.push(review(item, "finished")); changes.push({ questId, status: "finished", date: lastDay }); continue;
    }
    if (graduates(notes, prev, rate, prevRate)) {                            // R101
      reviews.push(review(item, "graduate"));
      changes.push({ questId, status: "graduated", date: lastDay });
      xp.push(graduationXp(item.questId, week.weekNumber, lastDay));        // R122
      continue;
    }
    const questWeek = questWeekNumber(program, state, week.weekNumber);
    const isSleep = quest.goal.kind === "wake_time" || quest.goal.kind === "bedtime";
    const rampOpen = isSleep || questWeek >= RAMP_START_QUEST_WEEK;          // R91, R94
    const sleepLimited = isSleep && input.sleepHours !== null && input.sleepHours < SLEEP_RAMP_MIN_HOURS; // R107
    const outcome = rate === null ? "hold"
      : rate >= ADVANCE_MIN_RATE ? "advance"
      : rate >= HOLD_MIN_RATE ? "hold" : "step_back";                       // R103 a R105

    let { rampSteps, frequency, days } = item;
    const available = availableDays(quest, program.startDate);
    if (outcome === "advance" && rampOpen && !sleepLimited) {
      rampSteps += 1;
      const nextFreq = nextFrequency(quest, frequency, available.length, 1);   // R96
      if (nextFreq > frequency) { days = addWeekDay(days, available); frequency = nextFreq; } // R97
    }
    if (outcome === "step_back") {
      rampSteps = Math.max(0, rampSteps - 1);
      const nextFreq = nextFrequency(quest, frequency, available.length, -1);
      if (nextFreq < frequency) { days = removeWeekDay(days); frequency = nextFreq; }        // R98
    }
    reviews.push({
      ...review(item, outcome), sleepLimited: outcome === "advance" && sleepLimited,
      suggestsNewQuest: outcome === "advance" && twoWeeks(rate, prevRate, (r) => r >= SUGGEST_MIN_RATE),  // R102
      askToChange: twoWeeks(rate, prevRate, (r) => r < ASK_MAX_RATE),                                     // R106
      swapOptions: likingLow(notes, prev) ? questAlternatives(input.planner, selectionOf(input), item.questId) : [], // R108
    });
    nextItems.push({ ...item, rampSteps, frequency, days, goal: goalAt(quest, state.goal, rampSteps, program.doseLevel) });
  }

  const totals = weekRate(reviews);
  xp.push(...weekBonusXp(week.weekNumber, lastDay, totals.done, totals.scheduled));     // R121
  return {
    weekNumber: week.weekNumber, ...totals, quests: reviews, statusChanges: changes, xp, addedQuests: [],
    nextWeek: hasNext ? { weekNumber: nextNumber, startDate: nextStart, items: nextItems } : null,
    suggestion: hasNext ? pickSuggestion(input, reviews, nextItems, nextStart) : null,   // R111
  };
}

function pickSuggestion(input, reviews, nextItems, nextStart) {
  const triggered = reviews.some((r) => r.suggestsNewQuest || r.outcome === "graduate");
  const phase = programPhase(programDayNumber(input.program.startDate, nextStart));
  const added = input.quests.filter((q) => q.origin === "suggestion").length;
  if (!triggered || phase !== "building" || added >= MAX_NEW_QUESTS) return null;
  const inProgram = new Set(input.quests.map((q) => q.questId));
  const budget = input.planner.signals.dailyMinutes - sum(nextItems.map(minutesOfActive));
  return eligibleQuests(input.planner)
    .filter((q) => !inProgram.has(q.id) && !STEP_RESTRICTED_QUESTS.includes(q.id))
    .filter((q) => questMinutes(planGoal(q, input.program.doseLevel, input.planner)) <= budget)
    .map((q, order) => ({ id: q.id, score: scoreQuest(q, scoreContext(input, nextItems)), order }))
    .sort((a, b) => b.score - a.score || a.order - b.order)[0]?.id ?? null;
}
// minutesOfActive(item) = questMinutes(state.goal) do quests_state, a mesma conta do passo 6 do planner
```

`applyReviewChoices` monta a quest aceita (sugestão ou troca) com `planGoal`, `weekFrequency`,
`availableDays`/`spreadDays` (deslocamento = número de quests não diárias da semana seguinte) e
`createAnchorPicker`, chamando o picker antes com a âncora de cada quest ativa (parâmetro `chosen`) para ocupar
as vagas. Pausar, remover e a quest trocada viram `statusChanges` com a data do último dia da semana revisada e
saem de `nextWeek.items`. Lança `INVALID_PROGRESS_INPUT` (`quest`) para sugestão aceita sem `result.suggestion`,
troca para quest fora de `swapOptions` ou quest que já está no programa.

```ts
// streaks.ts, R127
function questStreak(input) {
  let streak = 0, runSinceMiss = 0;
  for (const date of questOccurrences(input.program, input.weeks, input.questId, input.today)) {
    const done = input.completions.some((c) => c.questId === input.questId && c.date === date);
    if (done) { streak += 1; runSinceMiss += 1; continue; }
    if (date === input.today) continue;                       // hoje ainda não é falta
    streak = runSinceMiss >= STREAK_FORGIVE_AFTER ? streak : 0;
    runSinceMiss = 0;
  }
  return streak;
}

// level.ts, R124
function levelForXp(totalXp) {
  let level = LEVEL_MIN;
  while (LEVEL_XP_FACTOR * (level + 1) ** 2 <= totalXp) level += 1;
  return level;
}

// xp.ts, R117 a R119
function completionXp({ questId, date, minimal, minimalPhase, priorCompletions }) {
  const halve = minimal && !minimalPhase;
  const scale = (amount) => halve ? Math.floor(amount / MINIMAL_COMPLETION_XP_DIVISOR) : amount;
  const entries = [entry("quest", scale(QUEST_XP), date, questId)];
  if (priorCompletions < START_BONUS_COMPLETIONS) entries.push(entry("start_bonus", scale(START_BONUS_XP), date, questId));
  return entries;
}
```

#### 10.1.5 Pontos de atenção

- `roundTowardStart` (`src/engine/planner/goals.ts:22`) arredonda para baixo nas metas que sobem e para cima
  nas de limite. Na rampa isso quer dizer que a meta só chega ao alvo quando a fração chega a 1, o que é o
  comportamento desejado.
- `availableDays` do acordar tira o deslocamento 0 em todas as semanas (`schedule.ts:9`), então o dia da
  semana do Dia 1 nunca entra no acordar. É a Q7 da subtarefa 1, mantida.
- `questAlternatives` recebe uma `QuestSelection[]`; a revisão monta essa lista a partir das quests ativas
  (`step: "area"`, `score: null`). O `step` não muda a pontuação.
- `.sort()` sempre com comparador (§10.1.5 da subtarefa 2).

#### 10.1.6 Constantes

```ts
// src/engine/constants.ts (acréscimos)
export const MINIMAL_VERSION_WEEKS = 3;
export const RAMP_START_QUEST_WEEK = 4;
export const RAMP_TARGET_WEEK_BY_DOSE: Readonly<Record<DoseLevel, number>> = { 1: 10, 2: 9, 3: 8, 4: 6 };
export const BASE_QUEST_RAMP_DOSE: DoseLevel = 2;
export const RAMP_STEP_MINUTES = 15;
export const SLEEP_RAMP_MIN_HOURS = 7;

export const FOUNDATION_LAST_DAY = 21;
export const BUILDING_LAST_DAY = 44;
export const MAX_NEW_QUESTS = 2;
export const SUGGESTIONS_PER_REVIEW = 1;

export const ADVANCE_MIN_RATE = 0.8;
export const HOLD_MIN_RATE = 0.5;
export const SUGGEST_MIN_RATE = 0.95;
export const SUGGEST_WEEKS = 2;
export const ASK_MAX_RATE = 0.25;
export const ASK_WEEKS = 2;
export const GRADUATION_MIN_AUTOMATICITY = 8;
export const GRADUATION_WEEKS = 2;
export const SWAP_MAX_LIKING = 2;
export const SWAP_WEEKS = 2;
export const AUTOMATICITY_MIN = 1;
export const AUTOMATICITY_MAX = 10;
export const LIKING_MIN = 1;
export const LIKING_MAX = 5;

export const RESCUE_AFTER_MISSES = 2;

export const QUEST_XP = 25;
export const START_BONUS_XP = 10;
export const START_BONUS_COMPLETIONS = 21;
export const MINIMAL_COMPLETION_XP_DIVISOR = 2;
export const FULL_DAY_XP = 25;
export const WEEK_BONUS_XP = 100;
export const GRADUATION_XP = 200;
export const STREAK_MILESTONE_XP: Readonly<Record<StreakContract, number>> = { 7: 50, 14: 100, 30: 200, 50: 300 };
export const LEVEL_XP_FACTOR = 40;
export const LEVEL_MIN = 1;
export const ATTRIBUTE_POINTS_PER_COMPLETION = 1;

export const DAY_STREAK_MIN_RATE = 0.8;
export const STREAK_FORGIVE_AFTER = 3;

export const DIFFICULT_DAY_ENERGY: Energy = "low";
```

| Constante | Origem | Provisória? |
|-----------|--------|-------------|
| `MINIMAL_VERSION_WEEKS`, `RAMP_START_QUEST_WEEK` | KB-4; § Progressão, "Semanas 1–3" | não (a leitura "semana 4 = passo 0" é Q31) |
| `RAMP_TARGET_WEEK_BY_DOSE` | § Montagem, tabela do nível, coluna "Rampa"; § Progressão, fórmula | não |
| `BASE_QUEST_RAMP_DOSE` | sem origem direta; reproduz o "−15 min/sem" do § Catálogo | **sim** (Q34) |
| `RAMP_STEP_MINUTES` | § Progressão ("15 minutos por passo"); `AGENTS.md` § Motor cita o nome | não |
| `SLEEP_RAMP_MIN_HOURS` | § Progressão, "Limite do sono"; KB-14 | não (a duração da trava é Q37) |
| `FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY`, `MAX_NEW_QUESTS` | § Progressão, "Fases dos 66 dias" | não |
| `SUGGESTIONS_PER_REVIEW` | § Progressão ("sugere uma quest nova"), sem limite explícito | **sim** (Q42) |
| `ADVANCE_MIN_RATE`, `HOLD_MIN_RATE`, `SUGGEST_MIN_RATE`, `ASK_MAX_RATE`, `SUGGEST_WEEKS`, `ASK_WEEKS` | § Progressão, tabela da revisão | não |
| `GRADUATION_MIN_AUTOMATICITY`, `GRADUATION_WEEKS` | § Progressão, tabela; KB-5 | não (o "nas duas semanas" da conclusão é Q36) |
| `SWAP_MAX_LIKING`, `SWAP_WEEKS`, `LIKING_MIN`, `LIKING_MAX` | § Recursos extras, "Nota de gosto" | não |
| `AUTOMATICITY_MIN`, `AUTOMATICITY_MAX` | § Progressão, "Nota de automaticidade"; KB-5 | não |
| `RESCUE_AFTER_MISSES` | § Progressão, "Resgate"; KB-7 | não |
| `QUEST_XP`, `FULL_DAY_XP`, `WEEK_BONUS_XP`, `GRADUATION_XP` | § XP, tabela | não |
| `START_BONUS_XP`, `START_BONUS_COMPLETIONS` | § XP, tabela; KB-11 | não (o escopo da contagem é Q40) |
| `MINIMAL_COMPLETION_XP_DIVISOR` | § Recursos extras, "Modo dia difícil" | não (o arredondamento e o bônus são Q39) |
| `STREAK_MILESTONE_XP`, `STREAK_CONTRACTS` | § XP, tabela e "Contrato" | não (quando pagar é Q38) |
| `LEVEL_XP_FACTOR` | § XP, "Nível" | não |
| `LEVEL_MIN` | § XP, "Nível" (D45) | não |
| `ATTRIBUTE_POINTS_PER_COMPLETION` | § XP ("+1 ponto em cada um dos seus 2 atributos") | não |
| `DAY_STREAK_MIN_RATE` | § XP, "Streaks" | não |
| `STREAK_FORGIVE_AFTER` | § XP, "Streaks"; KB-6 | não |
| `DIFFICULT_DAY_ENERGY` | § Recursos extras, "Modo dia difícil" | não |

No código, a origem fica neste plano, não em comentário (`.claude/rules/code-comments.md` §3).

### 10.2 Data

```
src/data/
  migrations/0004_progress.ts             (novo)
  migrations/index.ts                     (registrar migration0004)
  mappers/programMapper.ts                (estender: WeekItem com rampSteps, campos novos)
  mappers/progressMapper.ts               (novo: completions, checkins, weekly_reviews, xp_ledger)
  repositories/ProgramRepository.ts       (estender)
  repositories/CompletionRepository.ts    (novo)
  repositories/CheckinRepository.ts       (novo)
  repositories/ReviewRepository.ts        (novo)
  repositories/XpRepository.ts            (novo)
  __tests__/migrations.test.ts            (estender e ajustar os testes da 0003)
  __tests__/ProgramRepository.test.ts     (estender)
  __tests__/CompletionRepository.test.ts  (novo)
  __tests__/CheckinRepository.test.ts     (novo)
  __tests__/ReviewRepository.test.ts      (novo)
  __tests__/XpRepository.test.ts          (novo)
```

```ts
// src/data/migrations/0004_progress.ts
export const migration0004: Migration = {
  version: 4,
  name: "progress",
  up: (db) =>
    db.exec(`
      ALTER TABLE programs ADD COLUMN streak_contract INTEGER;
      ALTER TABLE quests_state ADD COLUMN status TEXT NOT NULL DEFAULT 'active';
      ALTER TABLE quests_state ADD COLUMN status_since TEXT;
      ALTER TABLE quests_state ADD COLUMN origin TEXT NOT NULL DEFAULT 'plan';
      CREATE TABLE completions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        minimal INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date)
      );
      CREATE INDEX completions_program_date ON completions (program_id, date);
      CREATE TABLE weekly_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        week_number INTEGER NOT NULL,
        quest_id TEXT NOT NULL,
        done INTEGER NOT NULL,
        scheduled INTEGER NOT NULL,
        automaticity INTEGER,
        liking INTEGER,
        outcome TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, week_number, quest_id)
      );
      CREATE TABLE checkins (
        date TEXT PRIMARY KEY NOT NULL,
        energy TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE xp_ledger (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        kind TEXT NOT NULL,
        amount INTEGER NOT NULL,
        date TEXT NOT NULL,
        quest_id TEXT,
        completion_id INTEGER REFERENCES completions(id) ON DELETE CASCADE,
        week_number INTEGER,
        streak_days INTEGER,
        created_at TEXT NOT NULL
      );
      CREATE INDEX xp_ledger_program_date ON xp_ledger (program_id, date);
      CREATE UNIQUE INDEX xp_ledger_once_per_completion ON xp_ledger (completion_id, kind) WHERE completion_id IS NOT NULL;
      CREATE UNIQUE INDEX xp_ledger_once_per_day ON xp_ledger (program_id, date) WHERE kind = 'full_day';
      CREATE UNIQUE INDEX xp_ledger_once_per_week ON xp_ledger (program_id, week_number) WHERE kind = 'week';
      CREATE UNIQUE INDEX xp_ledger_once_per_graduation ON xp_ledger (program_id, quest_id) WHERE kind = 'graduation';
      CREATE UNIQUE INDEX xp_ledger_once_per_milestone ON xp_ledger (program_id, streak_days) WHERE kind = 'streak_milestone';
    `),
};
```

```diff
 // src/data/migrations/index.ts
 import { migration0003 } from "./0003_program_plan";
+import { migration0004 } from "./0004_progress";
-export const MIGRATIONS: readonly Migration[] = [migration0001, migration0002, migration0003];
+export const MIGRATIONS: readonly Migration[] = [migration0001, migration0002, migration0003, migration0004];
```

```diff
 // src/data/mappers/programMapper.ts
-export interface PlanWeekItem { questId; goal; frequency; days; flexible }
+export type PlanWeekItem = WeekItem;                       // tipo do motor, com rampSteps
 export interface ProgramRow { ...; streak_contract: number | null }
 export interface QuestStateRow { ...; status: string; status_since: string | null; origin: string }
-export interface StoredProgram { id; profileId; startDate; endDate; doseLevel; createdAt }
+export interface StoredProgram extends ProgramInfo { id: number; profileId: number; createdAt: string }
-export interface StoredQuestState { id; programId; questId; anchor; goal; substitute; startDate }
+export interface StoredQuestState extends ProgramQuest { id: number; programId: number }
+export interface StoredPlanWeek extends WeekPlan { id: number; programId: number; createdAt: string }
 export function plannedQuestToWeekItem(quest: PlannedQuest): PlanWeekItem {
-  return { questId, goal, frequency, days, flexible };
+  return { questId, goal, frequency, days, flexible, rampSteps: 0 };
 }
+export function programQuestToParams(programId: number, quest: ProgramQuest): SqlValue[];
```

```diff
 // src/data/repositories/ProgramRepository.ts
-  "SELECT id, profile_id, start_date, end_date, dose_level, created_at FROM programs ..."
+  "SELECT id, profile_id, start_date, end_date, dose_level, streak_contract, created_at FROM programs ..."
-  `SELECT id, program_id, quest_id, anchor, goal, substitute, start_date FROM quests_state ...`
+  `SELECT id, program_id, quest_id, anchor, goal, substitute, start_date, status, status_since, origin FROM quests_state ...`
+  getWeeks(programId: number): Promise<StoredPlanWeek[]>;                 // ORDER BY week_number
+  setStreakContract(programId: number, contract: StreakContract): Promise<void>; // DB_WRITE_FAILED
```

```ts
// src/data/repositories/CompletionRepository.ts
export interface CompleteQuestInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  minimal: boolean;
  /** completionXp(...) para esta conclusão. */
  questXp: readonly XpEntry[];
  /** dayBonusXp(...) do dia já com esta conclusão. */
  dayXp: readonly XpEntry[];
}
export interface UndoCompletionInput { programId: number; questId: QuestId; date: LocalDate; dayXp: readonly XpEntry[] }
export interface StoredCompletion extends CompletionRecord { id: number; programId: number; createdAt: string }

export class CompletionRepository {
  constructor(private readonly db: DbAdapter) {}
  complete(input: CompleteQuestInput, now: Date): Promise<{ completionId: number; created: boolean }>; // transação
  undo(input: UndoCompletionInput, now: Date): Promise<boolean>;                                      // transação
  listBetween(programId: number, from: LocalDate, to: LocalDate): Promise<StoredCompletion[]>;       // ORDER BY date, id
  countBefore(questId: QuestId, date: LocalDate): Promise<number>;                                   // todos os programas (R118)
}
```

```ts
// complete, em pseudocódigo
async complete(input, now) {
  try {
    return await this.db.transaction(async (tx) => {
      const insert = await tx.run(
        `INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT (program_id, quest_id, date) DO NOTHING`,
        [programId, questId, date, minimal ? 1 : 0, now.toISOString()]);
      if (insert.changes === 0) return { completionId: await existingId(tx, input), created: false };   // D39
      const completionId = insert.lastInsertRowId;
      for (const entry of input.questXp) await insertXp(tx, programId, entry, completionId, now);
      await replaceDayXp(tx, programId, date, input.dayXp, now);
      return { completionId, created: true };
    });
  } catch (cause) { throw new DataError("DB_WRITE_FAILED", { cause }); }
}
// replaceDayXp: DELETE FROM xp_ledger WHERE program_id = ? AND date = ? AND kind IN ('full_day', 'streak_milestone'),
// depois INSERT de cada entrada. undo: DELETE da conclusão (o cascade leva quest e start_bonus) + replaceDayXp.
```

```ts
// src/data/repositories/CheckinRepository.ts
export class CheckinRepository {
  save(date: LocalDate, energy: Energy, now: Date): Promise<void>;     // INSERT ... ON CONFLICT (date) DO UPDATE
  get(date: LocalDate): Promise<Energy | null>;
  listBetween(from: LocalDate, to: LocalDate): Promise<{ date: LocalDate; energy: Energy }[]>;
}

// src/data/repositories/ReviewRepository.ts
export interface SaveReviewInput { programId: number; result: WeekReviewResult }  // já com applyReviewChoices
export interface StoredQuestReview extends PastQuestReview { questId: QuestId; weekNumber: number; outcome: ReviewOutcome }
export class ReviewRepository {
  save(input: SaveReviewInput, now: Date): Promise<void>;
  // transação: INSERT weekly_reviews (1 por quest); UPDATE quests_state SET status, status_since (statusChanges);
  // INSERT quests_state (addedQuests, com origin); INSERT plan_weeks (nextWeek, se houver); INSERT xp_ledger (xp)
  getWeek(programId: number, weekNumber: number): Promise<StoredQuestReview[]>;
  getLastReviewedWeek(programId: number): Promise<number | null>;   // MAX(week_number)
}

// src/data/repositories/XpRepository.ts
export class XpRepository {
  total(): Promise<number>;                                          // SUM(amount) do livro-razão inteiro (D51)
  listByProgram(programId: number): Promise<StoredXpEntry[]>;        // ORDER BY date, id
  paidMilestones(programId: number): Promise<number[]>;              // streak_days já pagos
}
```

`progressMapper.ts` converte `minimal` 0/1 ↔ `boolean`, `energy`, `outcome`, `kind` e `status` por cast,
como os mappers existentes fazem com `quest_id` e `anchor` (`programMapper.ts:103`). `JSON.parse` sem tratamento
segue o padrão do repositório (nit registrado na revisão da subtarefa 2).

### 10.3 Migrations do épico

| Versão | Subtarefa | Tabelas |
|--------|-----------|---------|
| 2 | 1 (em `main`) | `answers`, `profiles` |
| 3 | 2 (working tree) | `programs`, `quests_state`, `plan_weeks` |
| 4 | 3 (esta) | `completions`, `weekly_reviews`, `checkins`, `xp_ledger`; colunas `programs.streak_contract`, `quests_state.status`, `quests_state.status_since`, `quests_state.origin` |

### 10.4 Health, UI e App

N/A.

### 10.5 i18n

```ts
// src/i18n/pt-BR.ts, dentro de errors
INVALID_PROGRESS_INPUT: "Não deu para calcular o progresso com esses dados. Tente de novo.",
// src/i18n/en.ts, dentro de errors
INVALID_PROGRESS_INPUT: "We couldn't work out your progress from this data. Try again.",
```

```diff
 // src/i18n/__tests__/engineKeys.test.ts
 const ENGINE_ERROR_CODES: Record<EngineErrorCode, true> = {
   INVALID_ANSWERS: true,
   INVALID_PLAN_INPUT: true,
+  INVALID_PROGRESS_INPUT: true,
 };
```

Use a skill `/i18n-sync`.

### 10.6 Builders de teste

```ts
// src/engine/__tests__/fixtures/builders.ts (acréscimos)
export function programInfoBuilder(overrides?: Partial<ProgramInfo>): ProgramInfo;
// início 2026-11-09, fim 2027-01-13, nível 2, sem contrato
export function programQuestBuilder(questId: QuestId, overrides?: Partial<ProgramQuest>): ProgramQuest;
// âncora wake_up, goal pelo planGoal do nível 2, início 2026-11-09, active, plan
export function weekItemBuilder(questId: QuestId, overrides?: Partial<WeekItem>): WeekItem;
export function weekPlanBuilder(weekNumber: number, items: WeekItem[]): WeekPlan;
export function reviewInputBuilder(overrides?: Partial<WeekReviewInput>): WeekReviewInput;
// semana 1 do plano W1 da subtarefa 2 (água, redes, leitura), sem conclusões, sem notas, sem sono
```

O W2 (§7.9) monta o programa com `programQuestBuilder("push_ups")` e encadeia `reviewWeek` semana a semana.

### 10.7 Docs de convenção (mesma entrega)

| Arquivo | Mudança |
|---------|---------|
| `docs/ARCHITECTURE.md` § Modelo de dados | `programs`: "contrato de streak" fica, "ciclo atual" sai (não existe coluna); `plan_weeks`: "quests ativas, metas, dias e passo da rampa (JSON)"; `quests_state`: "âncora, faixa da meta, substituto, status (ativa, graduada, pausada, removida, encerrada) e origem"; `completions`: "Uma linha por conclusão (data, quest, versão mínima?)" |

Commit sugerido ao `revisor-codigo`, que decide: `docs(docs)` antes do `docs(features)`.

### 10.8 Ordem de implementação

1. `engine`: `types.ts`, `errors.ts`, `constants.ts`, `calendar.ts` (`daysBetween`) + teste.
2. `engine`: `progression/weeks.ts`, `validate.ts` + R86 a R89, R131.
3. `engine`: `progression/ramp.ts` + R90 a R99.
4. `engine`: `progression/rates.ts`, `day.ts`, `rescue.ts` + R100, R116, R129.
5. `engine`: `xp/level.ts`, `xp/xp.ts`, `xp/streaks.ts`, `xp/attributes.ts` + R117 a R128.
6. `engine`: `progression/review.ts` (`reviewWeek`, `applyReviewChoices`) + R101 a R114, W2, R130.
7. `data`: migration `0004`, ajuste dos testes da `0003`, `programMapper` e `ProgramRepository` estendidos.
8. `data`: `progressMapper`, `CompletionRepository`, `CheckinRepository`, `ReviewRepository`, `XpRepository` +
   testes.
9. `i18n`: `errors.INVALID_PROGRESS_INPUT` + `engineKeys.test.ts`.
10. `docs/ARCHITECTURE.md`.
11. `pnpm gates`.

**Arquivos da subtarefa 2 que esta subtarefa altera** (todos sem commit): `src/engine/types.ts`,
`src/engine/constants.ts`, `src/engine/errors.ts`, `src/engine/calendar.ts`,
`src/engine/__tests__/calendar.test.ts`, `src/engine/__tests__/fixtures/builders.ts`,
`src/data/migrations/index.ts`, `src/data/mappers/programMapper.ts`,
`src/data/repositories/ProgramRepository.ts`, `src/data/__tests__/migrations.test.ts`,
`src/data/__tests__/ProgramRepository.test.ts`, `src/i18n/pt-BR.ts`, `src/i18n/en.ts`,
`src/i18n/__tests__/engineKeys.test.ts`, `docs/ARCHITECTURE.md`. Os novos da subtarefa 2 (`calendar.ts`,
`programMapper.ts`, `ProgramRepository.ts`, seus testes) estão fora do índice; para separar os trechos nos
commits, o `revisor-codigo` usa `git add -N` e depois `git add -p`. Nenhum branch é definido aqui: o dono é o
`revisor-codigo`.

### 10.9 Pontos de extensão para a F2 e as features seguintes

**F2 (questionário, a próxima no working tree):**

- Nada da progressão é chamado na F2. O `ProgramRepository.create` continua com a mesma assinatura e passa a
  gravar `rampSteps: 0`, `status = 'active'` e `origin = 'plan'` sozinho.
- O contrato de streak (§ XP, "Contrato: você escolhe uma meta de 7, 14, 30 ou 50 dias no início") não está no
  corte da F2 (`specs/onboarding-questionnaire.md`). O repositório já tem `setStreakContract`; se o usuário
  responder Q38 pedindo a escolha no onboarding, ela entra na F2 como uma tela a mais.
- Continua valendo o que a §10.9 da subtarefa 2 lista para a F2 (fluxo, revisão, transação, `toErrorCode`,
  ordem de V1, `avgSleepHours`).

**F3 (Hoje):** `questsForDay` (com a energia do `CheckinRepository`), `programDayNumber`,
`completionXp` + `dayBonusXp` + `CompletionRepository.complete/undo`, `XpRepository.total` + `levelProgress`,
`overallStreak`, `questStreak`, `rescueQuests` (card de resgate). Pular quest com motivo é dela.

**F4 (revisão semanal):** `reviewWeek`, `applyReviewChoices`, `ReviewRepository`, a média de sono da semana
pelo `HealthProvider.getSleep` (D44), a escolha de quando mostrar a revisão (`getLastReviewedWeek` contra
`programWeekOf(hoje)`).

**F5 (Insight e Perfil):** `currentAttributes`, `projectDay66Attributes`, `levelProgress`, quests com
`status = 'graduated'` e `status_since`.

**F6 (lembretes):** `questsForDay(...).questWeek` (lembrete diário só nas semanas 1 a 3 da quest, KB-10) e
`rescueQuests`.

### 10.10 Pendências manuais

O `/develop` não satisfaz estes itens e o `/test` não deve reprovar por eles. O `/review` copia para
`docs/PENDING.md`.

- **P1 (continua aberta, origem `rules-engine-profile-catalog`). Transcrever as gravações 1 e 2 do Life
  Reset.** Quando: antes de fechar o épico `rules-engine`. Esta subtarefa fecha o épico em código, mas não o
  primeiro "sinal de pronto" da spec. O `/review` só atualiza o "quando" do item que já existe, dizendo que as
  três subtarefas saíram sem as fixtures.
- **P4 (nova, opcional). Abrir o app no Expo Go depois da progressão.** Por quê: a `0004` roda no primeiro boot
  sobre o banco que a F0, a `0002` e a `0003` criaram no iPhone, e só vai ser medida no `node:sqlite` e no
  `expo-sqlite` do navegador. Ela usa `ALTER TABLE ADD COLUMN` e índice parcial, que as migrations anteriores
  não usavam. Como: `pnpm start`, ler o QR, esperar a aba Hoje. Para conferir: a aba Hoje abre sem a tela de
  erro de boot e o idioma salvo continua aplicado. Pode ser feito junto com os itens das `0002` e `0003`.

Nada a reinstalar, nenhuma permissão nova do iOS. Backup antes da migration não é necessário: a `0004` não
transforma dado existente e nenhum aparelho tem programa gravado.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente pela opção conservadora ou pela leitura literal do `PRODUCT-SPEC.md`. A
coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q31 | Como a rampa convive com "semanas 1–3, só a versão mínima"? O texto diz que a rampa começa na semana 4 da quest, mas a tabela do nível de dose diz que a meta chega ao alvo na semana 10, 9, 8 ou 6, e a fase de consolidação diz que "as metas chegam ao alvo" | (a) semana 4 = início da faixa e os passos só contam a partir da revisão da semana 4; (b) os passos acumulam desde a semana 1 e a semana 4 já mostra o valor acumulado; (c) comprimir a rampa para chegar ao alvo na semana W | (a). É a leitura literal de "a rampa da meta começa na semana 4" e a mais lenta. Efeito: no nível 2 as flexões chegam a 30 só na semana 12, depois do Dia 66 (W2). Em (b), a semana 4 pularia de 1 flexão para 17. | Trocar "Chega à meta na semana 10/9/8/6" por "Passos até a meta: 9/8/7/5, contados a partir da semana 4 da quest", e tirar "as metas chegam ao alvo" da consolidação. |
| Q32 | A frequência também espera a semana 4 da quest para subir? | (a) sim, mesma trava da meta; (b) não, sobe 1 dia por semana aprovada desde a semana 1 | (a). Rampa mais lenta. Efeito: Sem álcool fica 3× nas semanas 1 a 4 e chega a 7× na semana 8. Em (b), chegaria na semana 5, como o "+1 dia/sem" do catálogo sugere. | "A frequência sobe junto com a meta, a partir da semana 4 da quest." |
| Q33 | A água (base universal) também começa pela versão mínima de 0,25 L nas semanas 1 a 3? | (a) sim, "toda quest nova"; (b) não, a base fica em 2 L desde o Dia 1 | (a). Leitura literal de "Toda quest nova começa pela versão mínima" e a meta mais leve. O limite de redes não muda nada, porque a versão mínima dele é o próprio início (4 h). | "A base universal também começa pela versão mínima" ou "a base começa na meta do catálogo". |
| Q34 | Em que ritmo a base universal sobe, já que ela ignora o nível de dose (Q14)? | (a) W do nível 2 em qualquer dose; (b) W do nível do programa; (c) não sobe | (a). Reproduz o "−15 min/sem" que o catálogo dá para redes e mantém a base fora da dose, como a Q14. | "A base universal sobe no ritmo do nível 2." |
| Q35 | Como o Diário vai de 3 linhas para 1 página? | (a) não anda: fica em 3 linhas; (b) converter (por exemplo, 1 página = 20 linhas) e andar em linhas | (a). Não há regra de conversão (Q17). A quest ainda sobe de frequência. | Definir a conversão ou trocar a meta para linhas. |
| Q36 | A graduação pede ≥ 80% de conclusão nas 2 semanas ou só na última? | (a) nas duas; (b) só na última | (a). Gradua menos e mais tarde (menos +200 XP, menos mudança no plano). | "Nota ≥ 8 e ≥ 80% de conclusão nas mesmas 2 semanas." |
| Q37 | O limite do sono para a rampa de vez ou só naquela semana? | (a) segura só a revisão da semana com média < 7 h; (b) para de vez depois da primeira semana assim; (c) para até 2 semanas seguidas ≥ 7 h | (a). Não precisa de estado novo (menor raio) e é a leitura de "por uma semana". (b) seria mais lenta, mas travaria o acordar para sempre por uma semana ruim. | "A semana com sono medido abaixo de 7 h não avança acordar nem dormir." |
| Q38 | Quando o marco de streak paga, e quem escolhe o contrato? | pagar: (a) só o marco do contrato, uma vez por programa; (b) todos os marcos 7, 14, 30 e 50; (c) os marcos até o contrato. Escolha: (d) tela na F2; (e) Ajustes (F7); (f) sem contrato, todos os marcos pagam | (a), com a coluna `streak_contract` nula até alguém escolher. Menos XP. Efeito: sem tela de contrato, nenhum marco paga. A F2 não tem essa tela no corte. | "Ao atingir o contrato, recebe o bônus daquele marco, uma vez por programa", e incluir a escolha no onboarding. |
| Q39 | No dia difícil, como fica a metade do XP? | arredondar: (a) para baixo, 12; (b) para cima, 13. Bônus de início: (c) também pela metade, 5; (d) cheio, 10; (e) não ganha. Dia completo: (f) cheio; (g) pela metade | (a), (c) e (f). Menos XP onde o texto fala em "metade"; o dia completo não é XP da conclusão. Nas semanas 1 a 3 da quest a mínima é a meta e vale cheio. | "No dia difícil, conclusão e bônus de início valem metade, arredondado para baixo." |
| Q40 | As "21 primeiras conclusões" contam por programa ou no histórico todo? | (a) histórico todo da quest; (b) por programa | (a). Menos XP: refazer o questionário não devolve o bônus. Hoje só existe um programa, então as duas dão o mesmo número. | "As 21 primeiras conclusões de cada quest, em todo o histórico." |
| Q41 | A projeção do Dia 66 supõe a frequência subindo? | (a) não: repete os dias da semana atual; (b) sim: simula a rampa com 100% | (a). Projeção menor e conta simples. Ela é recalculada a cada revisão, então sobe junto com o plano. | "A projeção repete a semana atual até o Dia 66." |
| Q42 | Quantas sugestões por revisão, e como escolher a quest? | (a) no máximo 1, a de maior pontuação que caiba no orçamento de S9; (b) uma por gatilho; (c) sem checar o orçamento | (a). Menos quests novas e o mesmo critério do planner. | "No máximo uma sugestão por revisão, escolhida pela pontuação do planner e dentro dos minutos de S9." |
| Q43 | O que é "depois só conferir" no Ajustar o ambiente? | (a) sai do plano depois da semana 1; (b) volta 1× a cada 4 semanas; (c) fica 1× por semana | (a). Menos quests; "conferir" não tem frequência definida. | Definir a frequência de "conferir" ou tirar a expressão. |
| Q44 | O que acontece depois do Dia 66? | (a) a revisão da última semana não gera semana seguinte; o ciclo novo fica para a F7; (b) gerar semanas além do Dia 66 | (a). O § Progressão fala em "ciclo seguinte", que é a F7. Até lá, a Hoje fica sem quests depois do Dia 66. | Descrever o ciclo seguinte. |
| Q45 | Conclusão fora do dia agendado conta para a taxa de uma quest fixa? | (a) não; (b) sim, até a frequência | (a). Dias fixos são regra (KB-8) e a Hoje só mostra a quest nos dias dela. Quests flexíveis contam qualquer dia. | "Em quest de dias fixos, só contam as conclusões nos dias agendados." |
| Q46 | Com < 25% por 2 semanas, a quest também recua? | (a) sim, recua e pergunta; (b) só pergunta | (a). As duas linhas da tabela batem (< 25% também é < 50%), e o recuo alivia a semana enquanto você decide. | "Abaixo de 25% por 2 semanas, recua e pergunta." |
| Q47 | Qual dia entra quando a frequência sobe e qual sai quando desce? | entrar: (a) o livre mais longe dos ocupados, empate no mais cedo; (b) o primeiro livre. Sair: (c) o que deixa os restantes mais espaçados, empate no mais tarde; (d) o último | (a) e (c). Mantém o espaçamento de "≈ 7/N dias" do § Montagem sem mexer nos dias antigos (KB-8). | "O dia novo é o mais distante dos dias atuais; no recuo sai o que deixa os outros mais espaçados." |
| Q48 | Trocar uma quest pela nota de gosto vale em qualquer fase e conta como quest nova? | (a) vale em qualquer fase e não conta para o "até 2"; (b) só na construção e conta | (a). A troca não aumenta o plano, e insistir numa quest de que você não gosta vai contra o motivo da regra (Singh). É uma sugestão: você decide. | "A troca por gosto vale em qualquer fase e não conta como quest nova." |

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| leitura de `RAMP_START_QUEST_WEEK` (semana 4 = passo 0) | passos a partir da revisão da semana 4 da quest | Q31 |
| trava da frequência (sem constante própria) | igual à da meta | Q32 |
| fase mínima na base (sem constante própria) | água em 0,25 L nas semanas 1 a 3 | Q33 |
| `BASE_QUEST_RAMP_DOSE` | 2 | Q34 |
| duração da trava do sono (sem constante própria) | só a semana com média < 7 h | Q37 |
| pagamento do marco (sem constante própria) | só o contrato, uma vez por programa | Q38 |
| arredondamento do dia difícil (sem constante própria) | `Math.floor`, bônus de início também pela metade | Q39 |
| escopo do bônus de início (sem constante própria) | histórico todo | Q40 |
| `SUGGESTIONS_PER_REVIEW` | 1 | Q42 |
| escolha do dia novo e do dia que sai (sem constante própria) | mais espaçado; empate no mais cedo ao entrar e no mais tarde ao sair | Q47 |
