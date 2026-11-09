# Plano: rules-engine-profile-catalog (F1, subtarefa 1 de 3: perfil e catálogo)

Spec de origem: [`specs/rules-engine.md`](../../../../specs/rules-engine.md) (status `approved`,
`depends_on: [foundation]`). A spec recomenda tratar a F1 como épico de 3 subtarefas (perfil+catálogo /
planner / progressão+XP), e o `/cycle` adotou a recomendação. Este plano cobre só a subtarefa 1. O problema
e o corte mínimo vêm da spec; aqui fica o **como**.

Plano feito em rodada autônoma do `/cycle` (2026-11-09), sem perguntas ao usuário. As decisões tomadas sem
perguntar estão em "Decisões adotadas"; as que dependem dele, em "Perguntas em aberto".

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Criar `src/engine` com os tipos do domínio, o questionário como dado, o cálculo do perfil
(7 pilares, foco, tipo de reset, atributos do Dia 1) e o catálogo das 32 quests com filtros, mais as
tabelas `answers` e `profiles` com seus repositórios, para que a subtarefa 2 (planner) e a F2
(questionário) partam de um perfil calculado, testado e gravável.

**Objetivos** (fatia da spec, § Proposta, que cabe nesta subtarefa):

1. Tipos do domínio e constantes nomeadas com origem, só as que esta subtarefa usa.
2. Questionário como dado: perguntas, opções, condições de exibição, validação e sinais gerados.
3. Perfil: 7 pilares (60 ± regras, limitado a 10–90), foco com desempate, tipo de reset, atributos do Dia 1.
4. Catálogo das 32 quests com `anchorDefault`, `minimalVersion`, `substitute` e filtros por restrição e
   equipamento.
5. Persistência mínima: migration `0002` e repositórios de `answers` e `profiles`.
6. Textos das perguntas, opções, pilares, atributos, tipos de reset, quests e substitutos em pt-BR e en.
7. Testes Vitest nomeados pela regra.

**Fora de escopo.** Planner da semana 1, nível de dose, pontuação de candidatas, distribuição na semana
(subtarefa 2). Rampa, revisão semanal, graduação, resgate, XP, níveis, streaks e projeção do Dia 66
(subtarefa 3). Telas (F2 em diante). Leitura real do Health (F9). As tabelas `program`, `plan_weeks`,
`quests_state`, `completions`, `weekly_reviews`, `checkins` e `xp_ledger` ficam para as subtarefas 2 e 3
(ver D1).

**Corte mínimo usável no dia seguinte.** Nada muda na tela do iPhone: esta subtarefa não tem interface. O
ganho é `pnpm test` provando, regra por regra, que um conjunto de respostas vira o mesmo perfil, e o banco
pronto para a F2 gravar respostas e perfil. A F2 não começa antes da subtarefa 2, então o primeiro uso
visível vem com ela.

**Camadas impactadas.** `engine` (tudo novo), `data` (migration + 2 repositórios + 2 mappers), `i18n`
(árvores novas + `errors.INVALID_ANSWERS`), docs de convenção (`AGENTS.md`, skill `new-quest`,
`ARCHITECTURE.md`; ver §10.7). `health`, `ui` e `app`: **N/A** (há uma lacuna no `HealthBaseline`
registrada em §5 e na Q11).

**Roda no Expo Go?** Sim. Nenhuma dependência nova: o motor é TypeScript puro e não precisa de `date-fns`
nesta fatia (o perfil não lida com datas).

**Dependências entre features.** Depende de `foundation` (F0), entregue: `docs/features/foundation/STATE.md`
tem `analyze`, `develop`, `review` e `test` em `done`. A F0 deixou o runner de migrations
(`src/data/db.ts:11`), o registro `MIGRATIONS` (`src/data/migrations/index.ts:4`), o repositório de
referência (`src/data/repositories/SettingsRepository.ts:7`), o adapter em memória
(`src/data/__tests__/memoryAdapter.ts:4`), o `DataError` (`src/data/errors.ts:3`), o `HealthBaseline`
(`src/health/types.ts:4`) e o dicionário tipado (`src/i18n/pt-BR.ts:46`, `src/i18n/errors.ts:3`).
Dependem desta: as subtarefas 2 e 3 do épico e, por elas, a F2.

**Muda regra do motor?** Implementa regras que já estão no `PRODUCT-SPEC.md`. Onde o texto não fixa um
número ou condição, o plano adota a opção conservadora, marca como **provisória** e leva a pergunta ao
usuário. Nenhuma edição no `PRODUCT-SPEC.md` nem na `KNOWLEDGE-BASE.md`.

#### 1.1 Fontes lidas

- `specs/rules-engine.md` inteiro (incluindo o diff da auditoria de backlog no working tree).
- `docs/PRODUCT-SPEC.md` § Visão geral (tabela "O que as duas gravações do Life Reset mostraram"),
  § Questionário, § Perfil: pilares, foco e tipo, § Catálogo de quests, § Montagem do plano (para saber o
  que a subtarefa 2 vai consumir), § Progressão semanal (versão mínima), § XP, atributos e níveis
  (atributos do Dia 1), § Integração com Apple Health (dados do baseline).
- `docs/KNOWLEDGE-BASE.md`: KB-1 (âncora), KB-4 (versão mínima), KB-9 (manhã), KB-12 (substituto), KB-13
  (ambiente) tocam o catálogo. A nota "Sem base na pesquisa: tipos de reset, pilares e atributos" vale
  para o perfil inteiro: é camada de jogo, sem estudo por trás.
- `AGENTS.md` inteiro; `docs/ARCHITECTURE.md`; `docs/feature-analysis-guide.md`; `docs/review-checklist.md`
  § 0–2; `.claude/cycle-policy.md`; skills `new-quest`, `write-tests` e `i18n-sync`.
- Código da F0 em `src/data`, `src/health`, `src/i18n`, `src/features/app`.
- Outras specs que consomem esta fatia: `onboarding-questionnaire.md`, `insight-profile.md`,
  `backup-settings.md`.

#### 1.2 Referências não lidas

- **As gravações 1 e 2 do Life Reset** (respostas dadas e plano observado). O repositório guarda só o
  resumo da tabela "O que as duas gravações mostraram" do `PRODUCT-SPEC.md` e o caso "acordar 9:30 → 7:15
  em 9 passos". As respostas de cada gravação não estão em nenhum arquivo, então as fixtures
  `life-reset-run-1/2` não podem ser escritas sem inventar. Ver D2, Q6 e a pendência P1.

### 2. Decisões adotadas sem perguntar

Cada uma cita a alternativa descartada e o motivo.

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D1 | Só `answers` e `profiles` nesta subtarefa | Criar as 9 tabelas da spec agora | O schema de `program`, `plan_weeks`, `quests_state` etc. depende de tipos que só nascem no planner e na progressão. Migration é imutável: criar cedo e errar custa uma migration de correção. Cada subtarefa traz a sua (§10.3). |
| D2 | **Desvio do recorte:** as fixtures `life-reset-run-1/2` ficam para a subtarefa 2 | Escrever as fixtures agora | As respostas das gravações não estão no repo (§1.2). E na parte de perfil o `PRODUCT-SPEC.md` não manteve nada do original: os atributos do Dia 1 e o foco mudam de propósito (§ Visão geral). Esta subtarefa troca as fixtures por dois testes que afirmam o nosso comportamento contra o original (R20b e R16b). |
| D3 | Ids das quests e das opções em inglês, `snake_case` (`water`, `wake_on_time`) | Manter os ids da tabela do `PRODUCT-SPEC.md` (`agua`, `acordar`) | `AGENTS.md` § Princípios: identificadores em inglês; a skill `new-quest` usa `meditate`. O id é chave de banco e de i18n, então precisa ser estável desde já. A tabela do §10.1.4 liga cada id ao do spec. |
| D4 | Meta da quest como união `goal` (`amount`, `steps_from_baseline`, `wake_time`, `bedtime`, `yes_no`) | Campos soltos `start`, `target`, `unit`, como lista o `AGENTS.md` § Motor | 10 das 32 quests não têm meta numérica fixa: `acordar` e `dormir` partem do horário da pessoa, `passos` parte do baseline e 7 são sim/não. Com campos soltos, isso vira `null` e convenção implícita. O `AGENTS.md` e a skill `new-quest` são atualizados na mesma entrega (§10.7). |
| D5 | Sinais do questionário guardam o id da opção; o "nível 1–n" sai de `scaleLevel()` = posição 1-based na lista de opções | Converter tudo para número em `deriveSignals` | As regras do perfil citam opções pelo nome ("S6 = Já disciplinado"); por id ficam legíveis. O número só é preciso onde a regra compara ("S6 ≥ Preciso de estrutura") e na subtarefa 2 (nível de dose). A ordem das opções é a da tabela do § Questionário, e é a única leitura em que "S6 ≥ Preciso de estrutura" faz sentido. |
| D6 | A2 e S11 exigem pelo menos 1 opção; B4, B5 e V1 aceitam "nenhum", que não se combina com outras | Aceitar A2 ou S11 vazios | As perguntas múltiplas em que "nada" é resposta válida têm a opção explícita (B4 "Nenhuma", B5 e V1 "Nenhum"). A2 e S11 não têm, e A2 aparece "Sempre". |
| D7 | Blocos condicionais em ordem fixa: A → B → C → D → E → F → G → H → V1 → S | Blocos na ordem das áreas escolhidas em A2 | O fluxograma do § Questionário desenha essa ordem. Não muda perfil nem plano, só a sequência que a F2 mostra. |
| D8 | "Auto-conclusão" vira só o vínculo com o Health (`health?`). "Timer do app" e "Manual (no app)" ficam como manuais | Campo de modo de conclusão com `timer` e `in_app` | Timer, Pomodoro e respiração guiada são mini-ferramentas da v2 (§ Roadmap, "Fica para a v2"). Modelar agora seria campo sem leitor. |
| D9 | Descrição (`quests.<id>.description`) só nas 4 quests em que o `PRODUCT-SPEC.md` traz texto entre parênteses (`environment`, `prepare_tomorrow`, `study`, `values_review`) | Escrever descrição para as 32 | As outras 28 não têm texto de origem; a F3 decide se o card precisa. `name` e `minimal` existem para todas. |
| D10 | `games` e `redes` são limites, não abstinência: sem `substitute` | Dar substituto a `gaming_limit` | O § Catálogo chama de "Limite" e a regra do substituto é "só nas quests de abstinência" (KB-12). As abstinências são as três `sem_*`. Registrado como Q10. |
| D11 | Tabela `profiles` no plural | `profile`, como no `ARCHITECTURE.md` § Modelo de dados | `feature-analysis-guide.md` §2.1 manda plural. "Refazer o questionário (novo ciclo, histórico mantido)" (`specs/backup-settings.md`) também gera mais de um perfil. O `ARCHITECTURE.md` é corrigido na entrega (§10.7). |
| D12 | `answers` sem coluna de rascunho | Já criar `status` (`draft`/`submitted`) para a F2 | A F2 ainda vai decidir entre tabela e Zustand (`specs/onboarding-questionnaire.md`, Perguntas em aberto). Se escolher tabela, um `ALTER TABLE ADD COLUMN` resolve. |
| D13 | `AnswersRepository` importa a constante `QUESTIONNAIRE_VERSION` de `src/engine` | O chamador passar a versão | O `AGENTS.md` só proíbe o sentido inverso (motor importando dados). A constante é pura e não cria ciclo. |
| D14 | Layout plano `docs/features/rules-engine-profile-catalog/`, sem `epic.md` nesta rodada | `docs/features/rules-engine/01-profile-catalog/` + `epic.md`, como descreve o `TASK-PIPELINE.md` § Épicos | O orquestrador fixou o slug e o escopo (só a subtarefa 1). Os comandos acham a feature pelo `STATE.md` mais recente em `docs/features/*/`, e o layout plano não quebra essa busca. A visão do épico está em §11. |
| D15 | Ajuste de dose do tipo de reset (−1/0/+1) fica para a subtarefa 2 | Criar `RESET_TYPE_DOSE_ADJUSTMENT` já | Quem usa é o nível de dose do planner. A instrução da rodada é criar só as constantes que esta subtarefa usa. |

### 3. Dados (SQLite)

#### 3.1 Tabela `answers`

| Coluna | Tipo | Default | NULL? | Por quê |
|--------|------|---------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | não | Um conjunto de respostas por envio; refazer o questionário (F7) gera outra linha. `AUTOINCREMENT` impede reaproveitar id de linha apagada, e o perfil aponta para ele. |
| `questionnaire_version` | `INTEGER` | | não | Versão das perguntas (`QUESTIONNAIRE_VERSION = 1`). Permite migrar o JSON quando o questionário mudar e validar o import do backup (`AGENTS.md` § Dados, "Backup"). |
| `payload` | `TEXT` (JSON de `Answers`) | | não | Nunca é filtrado por pergunta (guia §2.1); o `ARCHITECTURE.md` já descreve `answers` como "JSON versionado". |
| `created_at` | `TEXT` ISO completo | | não | Instante do envio, vindo de `now`. |

Nome alternativo considerado para `payload`: `answers_json`. Fica `payload` porque a tabela já se chama
`answers`.

#### 3.2 Tabela `profiles`

| Coluna | Tipo | NULL? | Por quê |
|--------|------|-------|---------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | não | |
| `answers_id` | `INTEGER REFERENCES answers(id) ON DELETE CASCADE` | não | O perfil sai de um conjunto de respostas; apagar as respostas apaga o perfil derivado. |
| `pillar_body` … `pillar_purpose` (7) | `INTEGER` | não | Uma coluna por pilar. O radar (F2, F5) lê os 7 juntos. |
| `focus` | `TEXT` (`Pillar`) | não | Gravado, não recalculado: um programa em andamento mantém o foco mesmo que a regra mude depois. |
| `reset_type` | `TEXT` (`ResetType`) | não | Pelo mesmo motivo. |
| `attribute_con` … `attribute_wis` (5) | `INTEGER` | não | Atributos do Dia 1. |
| `baseline` | `TEXT` (JSON de `HealthBaselineInput`) | sim | O baseline usado no cálculo, para que o perfil continue explicável ("regras determinísticas e explicáveis", § Visão geral). `NULL` quando não houve leitura. |
| `created_at` | `TEXT` ISO completo | não | |

Opções consideradas para pilares e atributos: (a) colunas, adotada; (b) dois campos JSON `pillars` e
`attributes`. A opção (a) deixa o tipo claro no banco e no export. Sem `CHECK` de faixa nem de enum: a
faixa 10–90 e a lista de tipos são regras do motor, e mudar um `CHECK` no SQLite exige recriar a tabela.

Índice: `profiles(answers_id)`. A consulta principal é "o perfil mais recente" (`ORDER BY id DESC LIMIT 1`),
que usa a chave primária.

#### 3.3 Migration

`src/data/migrations/0002_answers_profiles.ts`, versão 2, registrada em `MIGRATIONS`. Só cria tabelas: não
transforma dado existente, então não pede backup nem plano de reversão. Reverter o commit deixa duas
tabelas vazias e o `user_version` em 2 num aparelho que já abriu a versão nova; a F0 ignora tabelas que não
conhece.

#### 3.4 Dados existentes e export

Não existe programa em andamento: a F0 só grava `settings`. O export JSON é da F7 e ainda não existe;
quando vier, `answers` e `profiles` entram nele.

### 4. Contrato: tipos do motor

Os tipos completos estão em §10.1. Resumo:

- `types.ts`: `Pillar`, `Attribute`, `ResetType`, `PillarScores`, `AttributeScores`, `Profile`, `Answers`,
  `QuestionId`, `QuestionnaireSignals`, `WeightedArea`, `HealthBaselineInput`, `Quest`, `QuestId`,
  `QuestGoal`, `HealthLink`, `QuestFilters`.
- `errors.ts`: `EngineError` com `code: EngineErrorCode`; o único código novo é `INVALID_ANSWERS`.
- Quem quebra: ninguém. `src/engine` não existe hoje e nenhum arquivo importa dele.

### 5. Saúde

**N/A no código.** O motor não importa `src/health`. A entrada do perfil é um tipo próprio do motor,
`HealthBaselineInput`, que a F2 monta a partir do `HealthBaseline` (`src/health/types.ts:4`).

**Lacuna encontrada.** A regra "Health: sono, média < 6,5 h → Rest −15" (§ Perfil) precisa da duração
média do sono. O `HealthBaseline` da F0 só tem `medianBedtime` e `medianWakeTime`
(`src/health/types.ts:10`). Esta subtarefa define `avgSleepHours: number | null` na entrada do motor e não
mexe em `src/health`. Quem preenche é a F2 (Q11). Sem o dado, o campo é `null` e a regra não se aplica, o
mesmo comportamento do caso "sem dados de sono".

### 6. Telas

**N/A.** Nenhuma rota, hook ou componente. A F2 consome `QUESTIONS`, `visibleQuestions`,
`pruneHiddenAnswers`, `validateAnswers`, `deriveSignals`, `buildProfile` e os dois repositórios.

### 7. Regras do motor

Origem, constante e teste de cada regra. "Provisória" quer dizer que o `PRODUCT-SPEC.md` não fixa o
número ou a condição: o plano adota a opção conservadora e a pergunta correspondente fica em aberto.

#### 7.1 Questionário

| # | Regra | Origem | Constante / dado | Teste (`questionnaire.test.ts`) |
|---|-------|--------|------------------|----------------------------------|
| R1 | Blocos B, C, D, E, F, G, H só aparecem com a área marcada em A2; F1 aparece com Carreira **ou** Estudo | § Questionário, coluna "Quando aparece" | `visibleWhen` de cada pergunta em `QUESTIONS` | "mostra o bloco B só quando Saúde está em A2"; "mostra F1 uma vez quando Carreira e Estudo estão em A2" |
| R2 | V1 aparece quando Disciplina não foi escolhida | § Questionário | `visibleWhen: { kind: "areaNotSelected", area: "discipline" }` | "mostra V1 só quando Disciplina não está em A2" |
| R3 | S3 aparece quando S2 ≠ Não | § Questionário | `visibleWhen: { kind: "answerIsNot", question: "S2", option: "no" }` | "mostra S3 só quando S2 é diferente de Não" |
| R4 | O questionário tem de 14 a 23 perguntas | § Questionário, 1º parágrafo | (consequência de R1–R3) | "mostra entre 14 e 23 perguntas em todas as combinações de A2 e S2" (percorre as 400 sequências de 1 a 3 áreas × 3 respostas de S2; mínimo 14 e máximo 23 exatos) |
| R5 | A2: até 3 áreas, em ordem, sem repetir; pelo menos 1 (D6) | § Questionário (A2) | `MAX_AREAS = 3` | "recusa 4 áreas em A2 com INVALID_ANSWERS"; "recusa A2 vazio"; "recusa área repetida" |
| R6 | Áreas recebem peso 3/2/1 pela ordem | § Questionário, sinal de A2 | `AREA_WEIGHTS_BY_RANK = [3, 2, 1]` | "dá peso 3, 2 e 1 às áreas na ordem de A2" |
| R7 | S7 de 1 a 10, inteiro | § Questionário (S7) | `CONFIDENCE_MIN = 1`, `CONFIDENCE_MAX = 10` | "recusa S7 igual a 0, 11 ou 5,5" |
| R8 | "Nenhum/Nenhuma" não se combina com outra opção (B4, B5, V1); A2 e S11 exigem 1 (D6) | § Questionário, opções; D6 | `exclusiveOption` em `QUESTIONS` | "recusa Nenhuma junto de Joelho em B4"; "recusa S11 vazio" |
| R9 | Pergunta visível sem resposta, ou opção inexistente, é entrada inválida | `AGENTS.md` § Motor, "Erros" | `INVALID_ANSWERS` | "recusa pergunta visível sem resposta"; "recusa opção que não existe" |
| R10 | Respostas de perguntas que deixaram de aparecer são descartadas, e as que seguem válidas ficam | `specs/onboarding-questionnaire.md`, Sinais de pronto ("voltar uma pergunta não apaga as respostas seguintes que continuam válidas") | `pruneHiddenAnswers` | "descarta B1 a B5 quando Saúde sai de A2 e mantém S1" |
| R11 | Vícios vêm de D1 (Disciplina em A2) ou de V1 (sem Disciplina); "Nenhum" vira lista vazia | § Questionário (D1, V1) | `deriveSignals` | "usa D1 como único vício quando Disciplina está em A2"; "V1 Nenhum gera lista de vícios vazia" |
| R12 | Sem a área Saúde, restrições e equipamentos ficam vazios; B4 "Nenhuma" e B5 "Nenhum" também | § Questionário (B4, B5) | `deriveSignals` | "sem Saúde em A2, restrições e equipamentos ficam vazios" |
| R13 | Sinal numérico 1–n = posição da opção na lista | § Questionário, coluna "Sinal gerado"; D5 | `scaleLevel()` | "S6 Já disciplinado tem nível 3"; "A1 No fundo do poço tem nível 5" |
| R14 | S9 vira minutos: 15, 30, 45, 60; "60+" conta como 60 | § Questionário (S9). **Provisória** para "60+" (Q8) | `DAILY_MINUTES_BY_OPTION` | "converte S9 60+ em 60 minutos" |

#### 7.2 Perfil

| # | Regra | Origem | Constante | Teste (`profile.test.ts`) |
|---|-------|--------|-----------|---------------------------|
| R15 | Todo pilar começa em 60 e o resultado final fica entre 10 e 90 (o limite vale depois da soma de todas as regras) | § Perfil, "Cálculo" | `PILLAR_START = 60`, `PILLAR_MIN = 10`, `PILLAR_MAX = 90` | "pilar sem nenhuma regra aplicada fica em 60"; "Mind com −55 em regras fica em 10" (Mental 1ª −15, Crise 2ª −10, No fundo do poço −20, Substâncias −10) |
| R16 | 1ª, 2ª e 3ª área de A2 tiram 15, 10 e 5 do pilar da área; duas áreas no mesmo pilar somam | § Perfil, linha A2 | `AREA_RANK_PENALTIES = [-15, -10, -5]`, `PILLAR_BY_AREA` | "1ª, 2ª e 3ª área tiram 15, 10 e 5 do pilar da área"; "Carreira 1ª e Estudo 2ª tiram 25 de Drive" |
| R17 | A1: Triste −10, No fundo do poço −20 em Mind | § Perfil | `MIND_DELTA_BY_LIFE_STATE` | um caso por opção com efeito |
| R18 | B2: Iniciante −15, Inconsistente −10, Já ativo +10 em Body | § Perfil | `BODY_DELTA_BY_FITNESS_LEVEL` | idem |
| R19 | S1: Ruim −15, Irregular −20 em Rest | § Perfil | `REST_DELTA_BY_SLEEP_QUALITY` | idem |
| R20 | S4: Inconsistente −5, Conveniência −15, Não penso −20 em Fuel | § Perfil | `FUEL_DELTA_BY_DIET` | idem |
| R21 | S6: Travo no básico −15, Já disciplinado +10 em Drive | § Perfil | `DRIVE_DELTA_BY_DISCIPLINE` | idem |
| R22 | Vícios: −5 cada, até −15, em Drive | § Perfil, linha D1/V1 | `DRIVE_PENALTY_PER_VICE = -5`, `DRIVE_VICE_PENALTY_FLOOR = -15` | "um vício tira 5 de Drive"; "quatro vícios tiram só 15" |
| R23 | C2 = Celular ou Substâncias: −10 em Mind | § Perfil, linha C1/C2 | `MIND_PENALTY_FOR_COPING = -10`, `PENALIZED_COPING = ["phone", "substances"]` | "lidar com o celular tira 10 de Mind" |
| R24 | Passos: média < 5.000 → −10; < 3.000 → −15 (faixas, não somam) | § Perfil, linha Health: passos | `STEPS_LOW = 5000`, `STEPS_LOW_DELTA = -10`, `STEPS_VERY_LOW = 3000`, `STEPS_VERY_LOW_DELTA = -15` | bordas: 4.999 → −10; 5.000 → 0; 2.999 → −15; 3.000 → −10 |
| R25 | Treinos: < 1/semana → −10; ≥ 3/semana → +10 | § Perfil, linha Health: treinos | `WORKOUTS_LOW = 1`, `WORKOUTS_LOW_DELTA = -10`, `WORKOUTS_HIGH = 3`, `WORKOUTS_HIGH_DELTA = 10` | bordas: 0,9 → −10; 1 → 0; 2,9 → 0; 3 → +10 |
| R26 | Sono medido < 6,5 h → −15 em Rest | § Perfil, linha Health: sono | `SLEEP_HOURS_LOW = 6.5`, `SLEEP_HOURS_LOW_DELTA = -15` | bordas: 6,49 → −15; 6,5 → 0 |
| R27 | Dado do Health ausente (`null`) não aplica a regra | § Integração com Apple Health, "Sem dados" | (sem constante) | "baseline nulo não muda Body nem Rest" |
| R28 | Regra do Health e regra da resposta **somam** no mesmo pilar. **Provisória** (Q1) | § Perfil, "cada regra abaixo soma ou subtrai" | (sem constante) | "S1 Irregular e sono medido de 6 h somam −35 em Rest" |
| R29 | O pilar mais fraco é o foco, num cálculo só | § Perfil, 1º parágrafo; § Visão geral | (sem constante) | "o pilar mais fraco vira o foco" e R29b: "com Body como pilar mais fraco o foco é Body (no original, Body fraco gerava foco em Drive)" |
| R30 | Empate no mais fraco: vence o pilar da área escolhida primeiro em A2; pilar de área em A2 vence pilar fora de A2 | § Perfil, "Empate" | (ordem de `areas`) | "empate entre Body e Drive vai para a área escolhida primeiro"; "empate entre Rest e Drive com Drive em A2 vai para Drive" |
| R31 | Empate entre pilares que não vêm de nenhuma área de A2 (Rest e Fuel nunca vêm): ordem Body, Mind, Rest, Fuel, Drive, Connection, Purpose. **Provisória** (Q2) | Sem origem; ordem em que o § Perfil lista os pilares | `PILLAR_TIEBREAK_ORDER` | "empate entre Rest e Fuel fora de A2 vai para Rest" |
| R32 | Tipo de reset: a primeira regra que bater vence, na ordem Rebuilder, Starter, Fighter, Striver, Disciplined, Optimizer, Seeker, Challenger | § Perfil, "Tipo de reset" | `STRIVER_MAX_CONFIDENCE = 5` | um teste por tipo, mais precedência: "Crise em A2 vence B2 Iniciante"; "Alta performance com S7 = 6 e A1 Satisfeito é Optimizer"; "Já disciplinado e A1 Satisfeito é Disciplined"; "Propósito em A2 sem outra regra é Seeker" |
| R33 | Atributo do Dia 1 = 50 + (pilar − 60) / 4; STR ← Body; FOC ← Drive; DIS ← média(Drive, Rest); WIS ← média(Mind, Purpose); CON ← média(Mind, Connection) | § XP, atributos e níveis, "Atributos no Dia 1" | `ATTRIBUTE_BASE = 50`, `ATTRIBUTE_PILLAR_DIVISOR = 4`, `ATTRIBUTE_SOURCE_PILLARS` | "STR com Body 40 é 45"; "DIS usa a média de Drive e Rest"; R33b: "perfis diferentes geram atributos diferentes (o original fixava 47/53/44/58/51 para todos)" |
| R34 | Arredondamento do atributo: conta exata e `Math.round` só no fim (0,5 sobe). **Provisória** (Q3) | Sem origem | (sem constante) | "Drive 45 e Rest 40 dão DIS 46 (45,625 arredondado)" |

#### 7.3 Catálogo

| # | Regra | Origem | Dado / constante | Teste (`catalog.test.ts`) |
|---|-------|--------|------------------|---------------------------|
| R35 | 32 quests, ids únicos | § Catálogo | `QUEST_CATALOG` | "o catálogo tem 32 quests com ids únicos" |
| R36 | Cada quest alimenta exatamente 2 atributos distintos | § Catálogo, 1º parágrafo | `attributes: [Attribute, Attribute]` | "toda quest alimenta exatamente 2 atributos distintos" |
| R37 | Frequência entre 1 e 7 por semana, alvo ≥ inicial | § Catálogo, colunas de frequência | `frequency` | "frequência inicial e alvo ficam entre 1 e 7 e o alvo não é menor" |
| R38 | Corrida sai com joelho, tornozelo ou quadril; flexões com ombro; abdominais com costas | § Catálogo, "Filtros" | `filters.excludeIf` | um teste por par restrição → quest |
| R39 | Corrida também sai com "Articulações" e com "Coração ou respiração". **Provisória** (Q5) | Sem origem; extensão conservadora da regra de impacto | `filters.excludeIf` | "remove Caminhada ou corrida com articulações ou coração e respiração" |
| R40 | Treino de força exige academia; Pedalar exige bicicleta; Piscina não libera nada | § Catálogo, "Filtros" (`equipamentos[]` libera força e bike) | `filters.requiresEquipment` | "sem equipamento ficam 30 quests"; "academia libera o treino de força" |
| R41 | Toda quest tem âncora padrão entre os momentos de S11 | KB-1; § Catálogo, `ancoraPadrao` | `anchorDefault: Anchor` | "toda quest tem anchorDefault entre as âncoras de S11" |
| R42 | Meditar → café da manhã; Diário → deitar; Alongamento → acordar (KB-9). As outras 29 âncoras são **provisórias** (Q4) | § Catálogo, `ancoraPadrao` (exemplos); KB-9 para alongamento de manhã | tabela §10.1.4 | coberta por R41 |
| R43 | Versão mínima de 2 minutos: valor numérico na unidade da quest ≤ meta inicial; limites usam a própria meta inicial; sim/não e horários de sono não têm valor (`null`) | § Catálogo, `versaoMinima`; KB-4; § Progressão ("horários de sono são a exceção") | `minimalVersion` | "a versão mínima não passa da meta inicial"; "quests sim/não e de horário de sono não têm versão mínima numérica" |
| R44 | Valores de versão mínima: 1 flexão, 1 página, 1 minuto de meditação. Os outros 29 são **provisórios** (Q4) | § Catálogo, `versaoMinima` (exemplos) | tabela §10.1.4 | coberta por R43 |
| R45 | Toda quest de abstinência (as três `sem_*`) tem substituto para cada gatilho de D2; nenhuma outra tem | KB-12; § Catálogo, `substituto` | `substitute`, `SUBSTITUTE_BY_TRIGGER` | "toda quest de abstinência tem substituto para os 5 gatilhos de D2"; "só as quests de abstinência têm substituto" |
| R46 | Tarde da noite → ler 10 min; tédio → caminhar 5 min; estresse → respiração guiada | § Catálogo, `substituto` (exemplos) | `SUBSTITUTE_BY_TRIGGER` | "tarde da noite leva a ler 10 minutos" |
| R47 | Sozinho → mandar mensagem para alguém próximo; pressão social → recusar com uma frase ensaiada. **Provisórias** (Q4) | Sem origem | `SUBSTITUTE_BY_TRIGGER` | coberta por R45 |

**Casos de referência (`life-reset-run-1/2`).** Esta subtarefa não cria nem altera as fixtures (D2). Na
parte de perfil, o que o `PRODUCT-SPEC.md` mudou de propósito (atributos e foco) vira os testes R29b e
R33b, nomeados como o nosso comportamento. O que ele manteve do original (água e redes para todos, rampa de
15 min, 25 XP, +1 por atributo) é das subtarefas 2 e 3.

### 8. i18n

Áreas novas, mesma árvore em pt-BR e en (detalhe em §10.6): `onboarding.<questionId>` (título e opções das
27 perguntas), `pillars.<pillar>`, `attributes.<ATTR>`, `resetTypes.<type>`, `quests.<questId>` (`name`,
`minimal` e, em 4 quests, `description`), `substitutes.<action>` e `errors.INVALID_ANSWERS`.

O texto em pt-BR das perguntas e opções é o da tabela do § Questionário; o nome das quests é o da tabela
do § Catálogo. O en é tradução fiel. Nenhum texto vem do app de referência.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/questionnaire.test.ts` | R1–R14 |
| Motor | `src/engine/__tests__/profile.test.ts` | R15–R34, incluindo `buildProfile` ponta a ponta com o builder |
| Motor | `src/engine/__tests__/catalog.test.ts` | R35–R47 |
| Motor | `src/engine/__tests__/fixtures/builders.ts` | `answersBuilder(overrides)` (respostas válidas completas) e `signalsBuilder(overrides)` |
| Dados | `src/data/__tests__/migrations.test.ts` (estender) | a `0002` cria `answers` e `profiles` com as colunas da §3 |
| Dados | `src/data/__tests__/AnswersRepository.test.ts` | grava e lê de volta o mesmo `Answers` com a versão e o `created_at` recebido; `getLatest` devolve o último; `null` sem linha; `DB_WRITE_FAILED` |
| Dados | `src/data/__tests__/ProfileRepository.test.ts` | ida e volta de `Profile` e baseline (inclusive `null`); `answers_id` inexistente → `DB_WRITE_FAILED` (o adapter em memória liga `foreign_keys`: conferido com `node:sqlite` 22.13, `PRAGMA foreign_keys` = 1); numa transação, falha ao gravar o perfil desfaz as respostas |
| i18n | `src/i18n/__tests__/parity.test.ts` (existente) | paridade das árvores novas |
| i18n | `src/i18n/__tests__/engineKeys.test.ts` (novo) | toda pergunta e opção de `QUESTIONS`, todo pilar, atributo, tipo de reset, quest (`name` e `minimal`), substituto e `EngineErrorCode` tem chave no pt-BR (a paridade cobre o en) |

O teste de chaves fica em `src/i18n/__tests__` porque cruza i18n e motor; o motor continua sem importar
nada de fora dele.

### 10. Como o `/test` verifica

**Não há tela nova.** A única superfície de execução é a abertura do app: `openDatabase()`
(`src/data/openDatabase.ts:8`) roda as migrations, então a `0002` executa no primeiro boot depois da
entrega.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| T1 | `pnpm test` | suíte inteira | tudo verde; os testes do motor nomeados como nas tabelas da §7 |
| T2 | Boot com armazenamento limpo no `pnpm web` | contexto novo do navegador, 390 × 844, pt-BR | abre na aba Hoje, sem a tela de erro de boot |
| T3 | Boot com o banco da F0 (versão 1) | abrir o `pnpm web` num perfil de navegador que já rodou a F0, ou rodar T2 com o código da F0, depois trocar para o desta entrega e recarregar | abre sem `errors.DB_MIGRATION_FAILED`; o idioma salvo antes continua aplicado |
| T4 | Regressão curta | Ajustes → en → recarregar | textos em en; nada mudou nas abas |

Uma viewport basta: nada de interface muda. iPhone SE e o segundo idioma não acrescentam informação nesta
subtarefa, e o plano registra isso para o `/test` não reprovar por omissão.

🔒 **Só no iPhone:** a `0002` rodando no SQLite nativo sobre o banco que a F0 criou no Expo Go (P2).

---

## Etapa 2. Blueprint técnico

Ordem de implementação: **engine → data → i18n → docs**. `health`, `ui` e `app` não mudam.

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts
  constants.ts
  errors.ts
  questionnaire/
    options.ts          # listas de opções (as const) e os tipos derivados
    questions.ts        # QUESTIONS e QUESTIONNAIRE_VERSION
    visibility.ts       # isQuestionVisible, visibleQuestions, pruneHiddenAnswers
    validate.ts         # validateAnswers
    signals.ts          # deriveSignals, scaleLevel
    index.ts
  profile/
    pillars.ts          # computePillars, clampPillar
    focus.ts            # pickFocus
    resetType.ts        # classifyResetType
    attributes.ts       # computeDay1Attributes
    index.ts            # buildProfile + reexports
  catalog/
    quests.ts           # QUEST_CATALOG
    substitutes.ts      # SUBSTITUTE_BY_TRIGGER
    filters.ts          # isQuestAllowed, availableQuests
    index.ts
  __tests__/
    questionnaire.test.ts
    profile.test.ts
    catalog.test.ts
    fixtures/builders.ts
```

#### 10.1.2 Opções e tipos

```ts
// src/engine/questionnaire/options.ts
export const LIFE_STATES = ["satisfied", "improving", "neutral", "sad", "rock_bottom"] as const; // A1
export const AREAS = ["health", "mental", "discipline", "career", "study", "relationships", "purpose", "crisis"] as const; // A2
export const HEALTH_GOALS = ["lose_weight", "gain_strength", "conditioning", "energy_sleep", "appearance"] as const; // B1
export const FITNESS_LEVELS = ["beginner", "inconsistent", "sometimes", "active"] as const; // B2
export const OBSTACLES = ["no_time", "no_motivation", "dont_know_how", "give_up_fast", "injury"] as const; // B3
export const RESTRICTIONS = ["knee", "ankle", "hip", "back", "shoulder", "joints", "heart_breathing"] as const; // B4 (+ "none")
export const EQUIPMENT = ["gym", "bike", "pool"] as const; // B5 (+ "none")
export const MIND_ISSUES = ["anxiety", "stress", "sadness", "loneliness", "anger"] as const; // C1
export const COPING = ["nothing", "phone", "exercise", "talking", "substances"] as const; // C2
export const VICES = ["social_media", "porn", "smoking", "gaming", "junk_food", "alcohol", "procrastination"] as const; // D1, V1 (+ "none")
export const RELAPSE_TRIGGERS = ["stress", "boredom", "alone", "late_night", "social_pressure"] as const; // D2
export const CRISIS_PHASES = ["surviving", "stabilizing", "ready_to_rebuild", "looking_ahead"] as const; // E1
export const CRISIS_NEEDS = ["structure", "process_emotions", "basic_health", "purpose", "support"] as const; // E2
export const WORK_FOCUSES = ["concentration", "organization", "read_more", "learn_new"] as const; // F1
export const SOCIAL_FOCUSES = ["family_friends", "meet_people", "partner"] as const; // G1
export const PURPOSE_FOCUSES = ["faith", "helping_others", "building", "family", "still_discovering"] as const; // H1
export const SLEEP_QUALITIES = ["good", "ok", "poor", "irregular"] as const; // S1
export const SLEEP_HELP = ["wake_earlier", "sleep_more", "no"] as const; // S2
export const WAKE_TARGETS = ["between_5_6", "between_6_7", "between_7_8", "after_8"] as const; // S3
export const DIETS = ["healthy", "inconsistent", "convenience", "not_thinking"] as const; // S4
export const RHYTHMS = ["very", "mostly", "weekly_changes", "shifts", "chaotic"] as const; // S5
export const DISCIPLINE_LEVELS = ["stuck_on_basics", "need_structure", "disciplined", "high_performance"] as const; // S6
export const CHALLENGE_LEVELS = ["light", "gradual", "hard", "max"] as const; // S8
export const DAILY_MINUTES_OPTIONS = ["min_15", "min_30", "min_45", "min_60_plus"] as const; // S9
export const PREFERRED_TIMES = ["morning", "afternoon", "evening", "any"] as const; // S10
export const ANCHORS = ["wake_up", "breakfast", "arrive_work", "lunch", "arrive_home", "dinner", "brush_teeth_night", "bedtime"] as const; // S11
export const NONE_OPTION = "none";

export type LifeState = (typeof LIFE_STATES)[number];
export type Area = (typeof AREAS)[number];
// … um tipo por lista, no mesmo padrão
```

Os comentários com o id da pergunta no fim de cada linha são só deste plano; o código não precisa deles,
porque `QUESTIONS` liga cada lista à sua pergunta.

```ts
// src/engine/types.ts
export const PILLARS = ["body", "mind", "rest", "fuel", "drive", "connection", "purpose"] as const;
export type Pillar = (typeof PILLARS)[number];

export const ATTRIBUTES = ["CON", "FOC", "DIS", "STR", "WIS"] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

export const RESET_TYPES = [
  "rebuilder", "starter", "fighter", "striver", "disciplined", "optimizer", "seeker", "challenger",
] as const;
export type ResetType = (typeof RESET_TYPES)[number];

export type PillarScores = Readonly<Record<Pillar, number>>;
export type AttributeScores = Readonly<Record<Attribute, number>>;

export interface Answers {
  A1?: LifeState;
  A2?: readonly Area[];
  B1?: HealthGoal;
  B2?: FitnessLevel;
  B3?: Obstacle;
  B4?: readonly (Restriction | typeof NONE_OPTION)[];
  B5?: readonly (Equipment | typeof NONE_OPTION)[];
  C1?: MindIssue;
  C2?: Coping;
  D1?: Vice;
  D2?: RelapseTrigger;
  V1?: readonly (Vice | typeof NONE_OPTION)[];
  E1?: CrisisPhase;
  E2?: CrisisNeed;
  F1?: WorkFocus;
  G1?: SocialFocus;
  H1?: PurposeFocus;
  S1?: SleepQuality;
  S2?: SleepHelp;
  S3?: WakeTarget;
  S4?: Diet;
  S5?: Rhythm;
  S6?: DisciplineLevel;
  S7?: number;
  S8?: ChallengeLevel;
  S9?: DailyMinutesOption;
  S10?: PreferredTime;
  S11?: readonly Anchor[];
}
export type QuestionId = keyof Answers;

export interface WeightedArea {
  area: Area;
  weight: number;
}

export interface QuestionnaireSignals {
  lifeState: LifeState;
  areas: readonly WeightedArea[];
  healthGoal: HealthGoal | null;
  fitnessLevel: FitnessLevel | null;
  obstacle: Obstacle | null;
  restrictions: readonly Restriction[];
  equipment: readonly Equipment[];
  mindIssue: MindIssue | null;
  coping: Coping | null;
  vices: readonly Vice[];
  relapseTrigger: RelapseTrigger | null;
  crisisPhase: CrisisPhase | null;
  crisisNeed: CrisisNeed | null;
  workFocus: WorkFocus | null;
  socialFocus: SocialFocus | null;
  purposeFocus: PurposeFocus | null;
  sleepQuality: SleepQuality;
  sleepHelp: SleepHelp;
  wakeTarget: WakeTarget | null;
  diet: Diet;
  rhythm: Rhythm;
  discipline: DisciplineLevel;
  confidence: number;
  challenge: ChallengeLevel;
  dailyMinutes: number;
  preferredTime: PreferredTime;
  anchors: readonly Anchor[];
}

export interface HealthBaselineInput {
  avgDailySteps: number | null;
  workoutsPerWeek: number | null;
  avgSleepHours: number | null;
}

export interface Profile {
  pillars: PillarScores;
  focus: Pillar;
  resetType: ResetType;
  day1Attributes: AttributeScores;
}

export type AmountUnit =
  | "liters" | "minutes" | "count" | "km" | "meals" | "pages" | "lines"
  | "focus_blocks" | "items" | "conversations" | "gestures";

export type QuestGoal =
  | { kind: "amount"; unit: AmountUnit; start: number; target: number; targetUnit?: AmountUnit }
  | { kind: "steps_from_baseline"; startOffset: number; target: number }
  | { kind: "wake_time" }
  | { kind: "bedtime"; hoursBeforeWake: number }
  | { kind: "yes_no" };

export interface HealthLink {
  metric: "water" | "sleep" | "steps" | "distance" | "workout" | "mindfulness";
  workoutType?: "strength" | "cycling";
}

export interface QuestFilters {
  excludeIf: readonly Restriction[];
  requiresEquipment: readonly Equipment[];
}

export interface Quest {
  id: QuestId;
  pillar: Pillar;
  attributes: readonly [Attribute, Attribute];
  goal: QuestGoal;
  frequency: { start: number; target: number };
  scheduleRule?: "weekdays_only" | "first_week_only";
  anchorDefault: Anchor;
  minimalVersion: number | null;
  substitute?: Readonly<Record<RelapseTrigger, SubstituteAction>>;
  health?: HealthLink;
  filters: QuestFilters;
}

export type QuestId =
  | "water" | "social_media" | "wake_on_time" | "in_bed_on_time" | "phone_out_of_bedroom"
  | "morning_sunlight" | "steps" | "push_ups" | "sit_ups" | "strength_training" | "walk_run"
  | "cycling" | "stretching" | "balanced_meal" | "meditate" | "journal" | "breathing" | "gratitude"
  | "reading" | "focus_block" | "plan_day" | "reach_out" | "no_porn" | "no_alcohol" | "no_smoking"
  | "gaming_limit" | "environment" | "prepare_tomorrow" | "study" | "post_meal_walk"
  | "values_review" | "kindness";

export type SubstituteAction =
  | "read_10_min" | "walk_5_min" | "guided_breathing" | "message_someone" | "rehearsed_refusal";
```

`targetUnit` existe só para o Diário ("3 linhas → 1 página"). `workoutType` usa os mesmos nomes do mock
(`src/health/MockHealthProvider.ts:23`). As metas de limite (`social_media`, `gaming_limit`) têm `target`
menor que `start`; o significado "no máximo" é da subtarefa 3, que trata a conclusão.

#### 10.1.3 Perguntas

```ts
// src/engine/questionnaire/questions.ts
export const QUESTIONNAIRE_VERSION = 1;

export type QuestionBlock =
  | "opening" | "health" | "mental" | "discipline" | "crisis" | "work" | "relationships" | "purpose"
  | "vices" | "base";

export type VisibilityRule =
  | { kind: "areaSelected"; anyOf: readonly Area[] }
  | { kind: "areaNotSelected"; area: Area }
  | { kind: "answerIsNot"; question: "S2"; option: SleepHelp };

interface QuestionBase {
  id: QuestionId;
  block: QuestionBlock;
  visibleWhen?: VisibilityRule; // ausente = sempre
}
export type Question =
  | (QuestionBase & { kind: "single"; options: readonly string[] })
  | (QuestionBase & {
      kind: "multiple";
      options: readonly string[];
      minSelections: number;
      maxSelections?: number;
      ordered?: boolean;
      exclusiveOption?: typeof NONE_OPTION;
    })
  | (QuestionBase & { kind: "scale"; min: number; max: number });

export const QUESTIONS: readonly Question[] = [
  { id: "A1", block: "opening", kind: "single", options: LIFE_STATES },
  { id: "A2", block: "opening", kind: "multiple", options: AREAS, minSelections: 1, maxSelections: MAX_AREAS, ordered: true },
  { id: "B1", block: "health", kind: "single", options: HEALTH_GOALS, visibleWhen: { kind: "areaSelected", anyOf: ["health"] } },
  // B2, B3 idem; B4 e B5: multiple, minSelections 1, exclusiveOption "none"
  // C1, C2: anyOf ["mental"]; D1, D2: ["discipline"]; E1, E2: ["crisis"]; F1: ["career", "study"]
  // G1: ["relationships"]; H1: ["purpose"]
  { id: "V1", block: "vices", kind: "multiple", options: [...VICES, NONE_OPTION], minSelections: 1, exclusiveOption: NONE_OPTION, visibleWhen: { kind: "areaNotSelected", area: "discipline" } },
  // S1, S2 single; S3 single com visibleWhen answerIsNot S2 "no"; S4, S5, S6 single
  { id: "S7", block: "base", kind: "scale", min: CONFIDENCE_MIN, max: CONFIDENCE_MAX },
  // S8, S9, S10 single; S11 multiple, minSelections 1, sem exclusiveOption
];
```

`answerIsNot` só torna a pergunta visível quando a pergunta de referência já tem resposta e ela é diferente
da opção dada.

#### 10.1.4 Catálogo (dado provisório onde marcado com *)

Pilar, atributos, meta e frequência vêm da tabela do § Catálogo. Âncora, versão mínima e o texto da versão
mínima marcados com * são provisórios (Q4).

| id (código) | id do spec | pilar | atributos | `goal` | freq. início → alvo | `anchorDefault` | `minimalVersion` (texto pt-BR) | `health` | `filters` |
|---|---|---|---|---|---|---|---|---|---|
| water | agua | fuel | CON, STR | amount liters 2 → 2,5 | 7 → 7 | wake_up* | 0,25* ("Um copo de água") | water | |
| social_media | redes | drive | FOC, DIS | amount minutes 240 → 120 | 7 → 7 | arrive_home* | 240* ("Ficar dentro do limite de hoje") | | |
| wake_on_time | acordar | rest | FOC, DIS | wake_time | 6 → 6 (Q7) | wake_up* | null ("Levantar quando o alarme tocar"*) | sleep | |
| in_bed_on_time | dormir | rest | CON, DIS | bedtime, 8 h antes do acordar | 7 → 7 | brush_teeth_night* | null ("Deitar no horário, mesmo sem sono"*) | sleep | |
| phone_out_of_bedroom | celular_quarto | rest | DIS, FOC | yes_no | 7 → 7 | brush_teeth_night* | null ("Deixar o carregador fora do quarto"*) | | |
| morning_sunlight | sol | rest | CON, FOC | amount minutes 5 → 15 | 3 → 7 | wake_up* | 2* ("2 minutos na janela ou na rua") | | |
| steps | passos | body | STR, DIS | steps_from_baseline +1.000 → 10.000 | 7 → 7 | lunch* | null ("Uma volta de 2 minutos"*) | steps | |
| push_ups | flexoes | body | STR, CON | amount count 10 → 30 | 2 → 4 | wake_up* | 1 ("1 flexão") | | excludeIf shoulder |
| sit_ups | abdominais | body | STR, DIS | amount count 10 → 30 | 1 → 3 | wake_up* | 1* ("1 abdominal") | | excludeIf back |
| strength_training | forca | body | STR, DIS | amount minutes 30 → 50 | 2 → 4 | arrive_home* | 2* ("Vestir a roupa de treino e fazer 2 minutos") | workout strength | requires gym |
| walk_run | corrida | body | STR, CON | amount km 1 → 5 | 2 → 3 | wake_up* | 0,2* ("Caminhar 200 metros") | distance | excludeIf knee, ankle, hip, joints*, heart_breathing* |
| cycling | bike | body | STR, FOC | amount minutes 20 → 45 | 1 → 3 | arrive_home* | 2* ("Pedalar 2 minutos") | workout cycling | requires bike |
| stretching | alongar | body | STR, FOC | amount minutes 5 → 15 | 3 → 5 | wake_up (KB-9) | 2* ("Alongar 2 minutos") | | |
| balanced_meal | refeicao | fuel | STR, CON | amount meals 1 → 2 | 3 → 7 | lunch* | 1* ("Pôr um vegetal no prato") | | |
| meditate | meditar | mind | CON, WIS | amount minutes 10 → 25 | 3 → 6 | breakfast (spec) | 1 ("1 minuto de meditação") | mindfulness | |
| journal | diario | mind | CON, WIS | amount lines 3 → 1 (targetUnit pages) | 3 → 7 | bedtime (spec) | 1* ("Escrever 1 linha") | | |
| breathing | respirar | mind | FOC, CON | amount minutes 2 → 5 | 7 → 7 | arrive_work* | 1* ("1 minuto de respiração") | mindfulness | |
| gratitude | gratidao | purpose | WIS, CON | amount items 3 → 3 | 7 → 7 | dinner* | 1* ("Anotar 1 gratidão") | | |
| reading | leitura | drive | WIS, FOC | amount pages 5 → 20 | 5 → 5 | bedtime* | 1 ("1 página") | | |
| focus_block | foco | drive | FOC, DIS | amount focus_blocks 1 → 3 | 5 → 5, weekdays_only | arrive_work* | null ("Abrir a tarefa e trabalhar 2 minutos"*) | | |
| plan_day | planejar | drive | FOC, WIS | yes_no | 7 → 7 | breakfast* | null ("Anotar só a prioridade nº 1"*) | | |
| reach_out | contato | connection | CON, WIS | amount conversations 1 → 1 | 2 → 5 | arrive_home* | 1* ("Mandar uma mensagem") | | |
| no_porn | sem_porn | drive | CON, DIS | yes_no | 3 → 7 | brush_teeth_night* | null ("Fazer o substituto quando a vontade vier"*) | | substitute |
| no_alcohol | sem_alcool | drive | CON, DIS | yes_no | 3 → 7 | dinner* | null (idem*) | | substitute |
| no_smoking | sem_cigarro | drive | CON, DIS | yes_no | 3 → 7 | breakfast* | null (idem*) | | substitute |
| gaming_limit | games | drive | FOC, DIS | amount minutes 120 → 60 | 3 → 7 | arrive_home* | 120* ("Ficar dentro do limite de hoje") | | |
| environment | ambiente | drive | DIS, FOC | yes_no | 1 → 1, first_week_only | arrive_home* | null ("Mudar uma coisa só no ambiente"*) | | |
| prepare_tomorrow | preparar | drive | DIS, WIS | yes_no | 5 → 7 | brush_teeth_night* | null ("Separar só a roupa"*) | | |
| study | estudo | drive | WIS, FOC | amount minutes 10 → 30 | 3 → 5 | arrive_home* | 2* ("2 minutos de prática") | | |
| post_meal_walk | caminhada_refeicao | body | STR, CON | amount minutes 5 → 15 | 3 → 7 | lunch* | 2* ("2 minutos de caminhada") | steps | |
| values_review | proposito | purpose | WIS, DIS | amount minutes 5 → 15 | 1 → 1 | breakfast* | 2* ("Escrever em 1 frase o que importa nesta semana") | | |
| kindness | ajudar | purpose | CON, WIS | amount gestures 1 → 1 | 1 → 3 | arrive_work* | 1* ("Um gesto pequeno") | | |

```ts
// src/engine/catalog/substitutes.ts
export const SUBSTITUTE_BY_TRIGGER: Readonly<Record<RelapseTrigger, SubstituteAction>> = {
  late_night: "read_10_min",
  boredom: "walk_5_min",
  stress: "guided_breathing",
  alone: "message_someone",          // provisória
  social_pressure: "rehearsed_refusal", // provisória
};
```

O "provisória" nesse bloco é marcação do plano, não comentário para o código.

`environment` com `first_week_only` modela "1× na semana 1, depois só conferir"; o que "conferir" significa
nas semanas seguintes é da subtarefa 3 (Q9). `wake_on_time` fica 6 → 6 pela leitura literal da tabela (Q7).

#### 10.1.5 Assinaturas públicas

```ts
// src/engine/errors.ts (espelha src/data/errors.ts)
export type EngineErrorCode = "INVALID_ANSWERS";
export class EngineError extends Error {
  constructor(readonly code: EngineErrorCode, readonly details?: { question?: QuestionId; reason?: string }) {
    super(code);
    this.name = "EngineError";
  }
}
export function isEngineError(error: unknown): error is EngineError;

// questionnaire
export function isQuestionVisible(question: Question, answers: Answers): boolean;
export function visibleQuestions(answers: Answers): readonly Question[];
export function pruneHiddenAnswers(answers: Answers): Answers;
export function validateAnswers(answers: Answers): void;            // lança INVALID_ANSWERS
export function deriveSignals(answers: Answers): QuestionnaireSignals; // poda, valida e converte
export function scaleLevel(question: QuestionId, option: string): number; // 1-based; INVALID_ANSWERS se não existe

// profile
export function computePillars(signals: QuestionnaireSignals, baseline: HealthBaselineInput | null): PillarScores;
export function clampPillar(value: number): number;
export function pickFocus(pillars: PillarScores, areas: readonly WeightedArea[]): Pillar;
export function classifyResetType(signals: QuestionnaireSignals): ResetType;
export function computeDay1Attributes(pillars: PillarScores): AttributeScores;
export interface ProfileInput {
  signals: QuestionnaireSignals;
  baseline: HealthBaselineInput | null;
}
export function buildProfile(input: ProfileInput): Profile;

// catalog
export const QUEST_CATALOG: readonly Quest[];
export interface QuestConstraints {
  restrictions: readonly Restriction[];
  equipment: readonly Equipment[];
}
export function isQuestAllowed(quest: Quest, constraints: QuestConstraints): boolean;
export function availableQuests(constraints: QuestConstraints, catalog?: readonly Quest[]): readonly Quest[];
```

Nenhuma função desta fatia recebe `now`: perfil e catálogo não dependem de data. A regra do relógio
injetado vale a partir do planner.

#### 10.1.6 Constantes

```ts
// src/engine/constants.ts — todas usadas nesta subtarefa
export const MAX_AREAS = 3;
export const AREA_WEIGHTS_BY_RANK = [3, 2, 1] as const;
export const CONFIDENCE_MIN = 1;
export const CONFIDENCE_MAX = 10;
export const DAILY_MINUTES_BY_OPTION: Readonly<Record<DailyMinutesOption, number>> = {
  min_15: 15, min_30: 30, min_45: 45, min_60_plus: 60, // 60+ provisório
};

export const PILLAR_START = 60;
export const PILLAR_MIN = 10;
export const PILLAR_MAX = 90;
export const AREA_RANK_PENALTIES = [-15, -10, -5] as const;
export const PILLAR_BY_AREA: Readonly<Record<Area, Pillar>> = {
  health: "body", mental: "mind", crisis: "mind", purpose: "purpose",
  discipline: "drive", career: "drive", study: "drive", relationships: "connection",
};
export const MIND_DELTA_BY_LIFE_STATE: Readonly<Partial<Record<LifeState, number>>> = { sad: -10, rock_bottom: -20 };
export const BODY_DELTA_BY_FITNESS_LEVEL: Readonly<Partial<Record<FitnessLevel, number>>> = {
  beginner: -15, inconsistent: -10, active: 10,
};
export const REST_DELTA_BY_SLEEP_QUALITY: Readonly<Partial<Record<SleepQuality, number>>> = { poor: -15, irregular: -20 };
export const FUEL_DELTA_BY_DIET: Readonly<Partial<Record<Diet, number>>> = {
  inconsistent: -5, convenience: -15, not_thinking: -20,
};
export const DRIVE_DELTA_BY_DISCIPLINE: Readonly<Partial<Record<DisciplineLevel, number>>> = {
  stuck_on_basics: -15, disciplined: 10,
};
export const DRIVE_PENALTY_PER_VICE = -5;
export const DRIVE_VICE_PENALTY_FLOOR = -15;
export const MIND_PENALTY_FOR_COPING = -10;
export const PENALIZED_COPING: readonly Coping[] = ["phone", "substances"];
export const STEPS_LOW = 5000;
export const STEPS_LOW_DELTA = -10;
export const STEPS_VERY_LOW = 3000;
export const STEPS_VERY_LOW_DELTA = -15;
export const WORKOUTS_LOW = 1;
export const WORKOUTS_LOW_DELTA = -10;
export const WORKOUTS_HIGH = 3;
export const WORKOUTS_HIGH_DELTA = 10;
export const SLEEP_HOURS_LOW = 6.5;
export const SLEEP_HOURS_LOW_DELTA = -15;
export const PILLAR_TIEBREAK_ORDER: readonly Pillar[] = PILLARS; // provisório

export const STRIVER_MAX_CONFIDENCE = 5;

export const ATTRIBUTE_BASE = 50;
export const ATTRIBUTE_PILLAR_DIVISOR = 4;
export const ATTRIBUTE_SOURCE_PILLARS: Readonly<Record<Attribute, readonly Pillar[]>> = {
  STR: ["body"], FOC: ["drive"], DIS: ["drive", "rest"], WIS: ["mind", "purpose"], CON: ["mind", "connection"],
};
```

Os "provisório" acima são marcação do plano. No código, a origem de cada constante fica neste plano, não
em comentário (`.claude/rules/code-comments.md` §3).

#### 10.1.7 Pseudocódigo das partes com ordem ou empate

```ts
// computePillars: soma tudo, limita no fim
const deltas = zeroed(PILLARS);
signals.areas.forEach(({ area }, rank) => (deltas[PILLAR_BY_AREA[area]] += AREA_RANK_PENALTIES[rank] ?? 0));
deltas.mind += MIND_DELTA_BY_LIFE_STATE[signals.lifeState] ?? 0;
if (signals.fitnessLevel) deltas.body += BODY_DELTA_BY_FITNESS_LEVEL[signals.fitnessLevel] ?? 0;
deltas.rest += REST_DELTA_BY_SLEEP_QUALITY[signals.sleepQuality] ?? 0;
deltas.fuel += FUEL_DELTA_BY_DIET[signals.diet] ?? 0;
deltas.drive += DRIVE_DELTA_BY_DISCIPLINE[signals.discipline] ?? 0;
deltas.drive += Math.max(DRIVE_VICE_PENALTY_FLOOR, signals.vices.length * DRIVE_PENALTY_PER_VICE);
if (signals.coping && PENALIZED_COPING.includes(signals.coping)) deltas.mind += MIND_PENALTY_FOR_COPING;
deltas.body += stepsDelta(baseline?.avgDailySteps ?? null) + workoutsDelta(baseline?.workoutsPerWeek ?? null);
deltas.rest += sleepDelta(baseline?.avgSleepHours ?? null);
return mapPillars((pillar) => clampPillar(PILLAR_START + deltas[pillar]));

// pickFocus: menor nota; empate → posição em A2; fora de A2 → PILLAR_TIEBREAK_ORDER
const rank = (pillar) => {
  const areaIndex = areas.findIndex(({ area }) => PILLAR_BY_AREA[area] === pillar);
  return areaIndex === -1 ? MAX_AREAS + PILLAR_TIEBREAK_ORDER.indexOf(pillar) : areaIndex;
};
return [...PILLARS].sort((a, b) => pillars[a] - pillars[b] || rank(a) - rank(b))[0];

// classifyResetType: primeira regra que bater
const hasArea = (area) => signals.areas.some((weighted) => weighted.area === area);
const discipline = scaleLevel("S6", signals.discipline);
if (hasArea("crisis") || signals.lifeState === "rock_bottom") return "rebuilder";
if (signals.fitnessLevel === "beginner" || signals.discipline === "stuck_on_basics") return "starter";
if (signals.obstacle === "give_up_fast") return "fighter";
if (signals.discipline === "high_performance" && signals.confidence <= STRIVER_MAX_CONFIDENCE) return "striver";
if (signals.discipline === "disciplined") return "disciplined";
if (signals.lifeState === "satisfied" && discipline >= scaleLevel("S6", "need_structure")) return "optimizer";
if (hasArea("purpose") || hasArea("mental")) return "seeker";
return "challenger";

// computeDay1Attributes: média exata, fórmula, Math.round no fim
const average = (sources) => sources.reduce((sum, p) => sum + pillars[p], 0) / sources.length;
return mapAttributes((attr) =>
  Math.round(ATTRIBUTE_BASE + (average(ATTRIBUTE_SOURCE_PILLARS[attr]) - PILLAR_START) / ATTRIBUTE_PILLAR_DIVISOR));
```

`stepsDelta`: `< STEPS_VERY_LOW` → `STEPS_VERY_LOW_DELTA`; senão `< STEPS_LOW` → `STEPS_LOW_DELTA`; senão 0;
`null` → 0. `workoutsDelta` e `sleepDelta` seguem o mesmo formato.

### 10.2 Data

```
src/data/
  migrations/0002_answers_profiles.ts   (novo)
  migrations/index.ts                   (registrar migration0002)
  mappers/answersMapper.ts              (novo; a pasta mappers/ nasce aqui)
  mappers/profileMapper.ts              (novo)
  repositories/AnswersRepository.ts     (novo)
  repositories/ProfileRepository.ts     (novo)
  __tests__/migrations.test.ts          (estender)
  __tests__/AnswersRepository.test.ts   (novo)
  __tests__/ProfileRepository.test.ts   (novo)
```

```ts
// src/data/migrations/0002_answers_profiles.ts
export const migration0002: Migration = {
  version: 2,
  name: "answers_profiles",
  up: (db) =>
    db.exec(`
      CREATE TABLE answers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        questionnaire_version INTEGER NOT NULL,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        answers_id INTEGER NOT NULL REFERENCES answers(id) ON DELETE CASCADE,
        pillar_body INTEGER NOT NULL,
        pillar_mind INTEGER NOT NULL,
        pillar_rest INTEGER NOT NULL,
        pillar_fuel INTEGER NOT NULL,
        pillar_drive INTEGER NOT NULL,
        pillar_connection INTEGER NOT NULL,
        pillar_purpose INTEGER NOT NULL,
        focus TEXT NOT NULL,
        reset_type TEXT NOT NULL,
        attribute_con INTEGER NOT NULL,
        attribute_foc INTEGER NOT NULL,
        attribute_dis INTEGER NOT NULL,
        attribute_str INTEGER NOT NULL,
        attribute_wis INTEGER NOT NULL,
        baseline TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX profiles_answers_id ON profiles (answers_id);
    `),
};
```

```diff
 // src/data/migrations/index.ts
 import { migration0001 } from "./0001_init";
+import { migration0002 } from "./0002_answers_profiles";
 import type { Migration } from "./types";

-export const MIGRATIONS: readonly Migration[] = [migration0001];
+export const MIGRATIONS: readonly Migration[] = [migration0001, migration0002];
```

```ts
// src/data/repositories/AnswersRepository.ts (mesmo formato do SettingsRepository)
export interface StoredAnswers {
  id: number;
  questionnaireVersion: number;
  answers: Answers;
  createdAt: string;
}
export class AnswersRepository {
  constructor(private readonly db: DbAdapter) {}
  save(answers: Answers, now: Date): Promise<number>;      // grava QUESTIONNAIRE_VERSION; DB_WRITE_FAILED
  getLatest(): Promise<StoredAnswers | null>;              // ORDER BY id DESC LIMIT 1
}

// src/data/repositories/ProfileRepository.ts
export interface StoredProfile {
  id: number;
  answersId: number;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  createdAt: string;
}
export class ProfileRepository {
  constructor(private readonly db: DbAdapter) {}
  save(input: { answersId: number; profile: Profile; baseline: HealthBaselineInput | null }, now: Date): Promise<number>;
  getLatest(): Promise<StoredProfile | null>;
}
```

Mappers: `answersMapper` faz `JSON.stringify`/`JSON.parse` do `payload`; `profileMapper` converte as 12
colunas em `PillarScores` e `AttributeScores` e o `baseline` JSON em `HealthBaselineInput | null`. A
leitura não valida o JSON (o `SettingsRepository.get` também não trata erro de leitura,
`src/data/repositories/SettingsRepository.ts:10`); quem valida respostas é o motor, antes de gravar, na F2.

Gravar respostas e perfil juntos é tarefa da F2, numa transação:
`db.transaction(async (tx) => { const answersId = await new AnswersRepository(tx).save(...); await new ProfileRepository(tx).save({ answersId, ... }, now); })`.
Os repositórios recebem `DbAdapter`, e `tx` é um `DbAdapter` (`src/data/adapter.ts:13`), então não muda
nada no adapter. O teste de transação do `ProfileRepository.test.ts` prova esse caminho.

### 10.3 Migrations do épico

| Versão | Subtarefa | Tabelas |
|--------|-----------|---------|
| 2 | 1 (esta) | `answers`, `profiles` |
| 3 | 2 (planner) | `program`, `plan_weeks`, `quests_state` (proposta) |
| 4 | 3 (progressão+XP) | `completions`, `weekly_reviews`, `checkins`, `xp_ledger` (proposta) |

As subtarefas são sequenciais, então a disputa por `src/data/migrations/index.ts` (o `contends_on` da spec)
não gera conflito.

### 10.4 Health, UI e App

N/A. A lacuna do `avgSleepHours` está na §5 e na Q11.

### 10.5 Ajuste em `toErrorCode`

Fica para a F2. `src/features/app/toErrorCode.ts:5` só reconhece `DataError`; quando uma tela chamar o
motor, ela passa a reconhecer `EngineError` também. Nesta subtarefa nenhuma tela chama o motor.

### 10.6 i18n

Mesma árvore em `pt-BR.ts` e `en.ts`. O `en.ts` é tipado como `Dictionary`, então chave faltando já quebra
o `pnpm typecheck` (`src/i18n/en.ts:3`).

```ts
onboarding: {
  A1: { title: "Como está sua vida agora?", options: { satisfied, improving, neutral, sad, rock_bottom } },
  A2: { title: "Quais áreas precisam de atenção?", hint: "Até 3, em ordem", options: { health, mental, discipline, career, study, relationships, purpose, crisis } },
  B1: { title, options: { lose_weight, gain_strength, conditioning, energy_sleep, appearance } },
  B2: { title, options: { beginner, inconsistent, sometimes, active } },
  B3: { title, options: { no_time, no_motivation, dont_know_how, give_up_fast, injury } },
  B4: { title, options: { knee, ankle, hip, back, shoulder, joints, heart_breathing, none } },
  B5: { title, options: { gym, bike, pool, none } },
  C1: { title, options: { anxiety, stress, sadness, loneliness, anger } },
  C2: { title, options: { nothing, phone, exercise, talking, substances } },
  D1: { title, options: { social_media, porn, smoking, gaming, junk_food, alcohol, procrastination } },
  D2: { title, options: { stress, boredom, alone, late_night, social_pressure } },
  V1: { title, options: { social_media, porn, smoking, gaming, junk_food, alcohol, procrastination, none } },
  E1: { title, options: { surviving, stabilizing, ready_to_rebuild, looking_ahead } },
  E2: { title, options: { structure, process_emotions, basic_health, purpose, support } },
  F1: { title, options: { concentration, organization, read_more, learn_new } },
  G1: { title, options: { family_friends, meet_people, partner } },
  H1: { title, options: { faith, helping_others, building, family, still_discovering } },
  S1: { title, options: { good, ok, poor, irregular } },
  S2: { title, options: { wake_earlier, sleep_more, no } },
  S3: { title, options: { between_5_6, between_6_7, between_7_8, after_8 } },
  S4: { title, options: { healthy, inconsistent, convenience, not_thinking } },
  S5: { title, options: { very, mostly, weekly_changes, shifts, chaotic } },
  S6: { title, options: { stuck_on_basics, need_structure, disciplined, high_performance } },
  S7: { title },
  S8: { title, options: { light, gradual, hard, max } },
  S9: { title, options: { min_15, min_30, min_45, min_60_plus } },
  S10: { title, options: { morning, afternoon, evening, any } },
  S11: { title, options: { wake_up, breakfast, arrive_work, lunch, arrive_home, dinner, brush_teeth_night, bedtime } },
},
pillars: { body, mind, rest, fuel, drive, connection, purpose },
attributes: { CON, FOC, DIS, STR, WIS },
resetTypes: { rebuilder, starter, fighter, striver, disciplined, optimizer, seeker, challenger },
quests: {
  water: { name: "Beber água", minimal: "Um copo de água" },
  // … as 32, com name do § Catálogo e minimal da tabela §10.1.4
  environment: { name: "Ajustar o ambiente", description: "Sem álcool em casa, apps fora da tela inicial, cigarro fora de alcance", minimal },
  prepare_tomorrow: { name: "Preparar o amanhã", description: "Roupa, mochila, primeira tarefa", minimal },
  study: { name: "Estudar ou praticar algo novo", description: "Idioma, curso, instrumento", minimal },
  values_review: { name: "Revisão de valores e metas", description: "O que importa nesta semana", minimal },
},
substitutes: { read_10_min, walk_5_min, guided_breathing, message_someone, rehearsed_refusal },
errors: { …existentes, INVALID_ANSWERS: "Algumas respostas estão faltando ou não valem. Revise o questionário." },
```

Textos propostos (pt-BR / en):

| Chave | pt-BR | en |
|-------|-------|----|
| `pillars` | Corpo · Mente · Sono · Alimentação · Garra · Relações · Propósito | Body · Mind · Rest · Fuel · Drive · Connection · Purpose |
| `attributes` | Confiança · Foco · Disciplina · Força · Sabedoria | Confidence · Focus · Discipline · Strength · Wisdom |
| `resetTypes` | Reconstrutor · Iniciante · Lutador · Batalhador · Disciplinado · Otimizador · Buscador · Desafiante | Rebuilder · Starter · Fighter · Striver · Disciplined · Optimizer · Seeker · Challenger |
| `substitutes` | Ler 10 minutos · Caminhar 5 minutos · Respiração guiada · Mandar mensagem para alguém próximo · Recusar com uma frase já ensaiada | Read for 10 minutes · Walk for 5 minutes · Guided breathing · Text someone close · Say no with a line you rehearsed |
| `errors.INVALID_ANSWERS` | Algumas respostas estão faltando ou não valem. Revise o questionário. | Some answers are missing or invalid. Review the questionnaire. |

"Garra" para Drive evita repetir "Disciplina" (o atributo DIS) e "Foco" (FOC). Os nomes de pilar e de
tipo entram na Q9.

### 10.7 Docs de convenção (mesma entrega)

| Arquivo | Mudança |
|---------|---------|
| `AGENTS.md` § Motor, "Catálogo é dado" (linhas 55–57) | trocar `start`, `target`, `unit` por `goal` (união da §10.1.2) e citar `scheduleRule?` |
| `.claude/skills/new-quest/SKILL.md` §2 | exemplo com `goal`; ids de B4 com `back` no lugar de `ribs`; `anchorDefault` com os ids de S11 (`breakfast`, não `after_coffee`) |
| `docs/ARCHITECTURE.md` § Modelo de dados | `profile` → `profiles` |

Commits sugeridos ao `revisor-codigo`, que decide: `docs(claude)` para os dois primeiros e `docs(docs)`
para o terceiro, antes do `docs(features)`.

### 10.8 Ordem de implementação

1. `engine`: `types.ts`, `questionnaire/options.ts`, `errors.ts`, `constants.ts`.
2. `engine`: questionário (`questions.ts`, `visibility.ts`, `validate.ts`, `signals.ts`) + `builders.ts` +
   `questionnaire.test.ts`.
3. `engine`: perfil (`pillars.ts`, `focus.ts`, `resetType.ts`, `attributes.ts`, `index.ts`) +
   `profile.test.ts`.
4. `engine`: catálogo (`quests.ts`, `substitutes.ts`, `filters.ts`) + `catalog.test.ts`.
5. `data`: migration `0002`, mappers, repositórios e testes.
6. `i18n`: árvores em pt-BR e en + `engineKeys.test.ts`.
7. Docs de convenção (§10.7).
8. `pnpm gates`.

Nenhum branch é definido aqui: o dono é o `revisor-codigo` (regra de épicos em
`.claude/rules/git-commits.md`).

### 10.9 Pendências manuais (o `/review` copia para `docs/PENDING.md`)

- **P1. Transcrever as gravações 1 e 2 do Life Reset**, antes do `/analyze` da subtarefa 2. Por quê: as
  fixtures `life-reset-run-1/2` precisam das respostas dadas em cada gravação e do plano da semana 1
  observado, e nada disso está no repositório. Como: para cada gravação, a resposta de cada pergunta e a
  lista de quests da semana 1 com metas e horários, sem dado de saúde real.
- **P2. Abrir o app no Expo Go depois da entrega** (opcional, confere a 🔒 da §10). Por quê: a migration
  `0002` roda no primeiro boot sobre o banco que a F0 criou no iPhone. Como: `pnpm start`, abrir pelo QR e
  ver a aba Hoje sem tela de erro. Não precisa de backup: a migration só cria tabelas.

---

## 11. Épico `rules-engine`

| # | Subtarefa | Slug proposto | Entrega |
|---|-----------|---------------|---------|
| 1 | Perfil + catálogo | `rules-engine-profile-catalog` | este plano |
| 2 | Planner da semana 1 | `rules-engine-planner` | 8 passos, nível de dose, pontuação, distribuição, fixtures `life-reset-run-1/2`, migration 3 |
| 3 | Progressão + XP | `rules-engine-progression-xp` | rampa, revisão semanal, graduação, resgate, limite do sono, XP, níveis, streaks, projeção do Dia 66, migration 4 |

**Fundações que esta subtarefa deixa para as outras:** `types.ts`, `constants.ts`, `errors.ts`,
`fixtures/builders.ts`, `QuestionnaireSignals`, `scaleLevel`, `QUEST_CATALOG`, `availableQuests` e o padrão
repositório + mapper com a pasta `mappers/`.

**O que a subtarefa 2 herda em aberto:**

- `RESET_TYPE_DOSE_ADJUSTMENT` e a conversão da confiança S7 (1–10) para 1–4 do nível de dose.
- Quest de cada vício no passo 5: `porn` → `no_porn`, `alcohol` → `no_alcohol`, `smoking` → `no_smoking`,
  `gaming` → `gaming_limit`, `junk_food` → `balanced_meal` e `procrastination` → `focus_block`
  (§ Catálogo, "Filtros"); `social_media` já está na base universal.
- Campos do baseline que o planner usa: `medianWakeTime` (horário inicial de `acordar`).
- Conversão de S3 em horário-alvo.
- `steps_from_baseline` quando o baseline + 1.000 passa de 10.000.
- As fixtures (P1).

**O que a subtarefa 3 herda em aberto:** o Diário de "3 linhas" para "1 página" (`targetUnit`); "depois só
conferir" do `environment`; metas de limite com `target` menor que `start`; a convivência entre "semanas
1–3 só versão mínima" e a meta inicial de 20% ou 35% da faixa nos níveis 3 e 4.

---

## Perguntas em aberto

Todas foram resolvidas provisoriamente pela opção conservadora ou pela leitura literal do
`PRODUCT-SPEC.md`. A coluna "Adotada" é o que o código vai fazer até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q1 | Quando o Health e a resposta afetam o mesmo pilar (passos/treinos e B2 em Body; sono medido e S1 em Rest), as duas regras somam ou o Health substitui a resposta? | (a) somam; (b) o Health substitui | (a). O § Perfil diz "cada regra abaixo soma ou subtrai". O princípio "o Apple Health vence o questionário" aparece explicitamente só no horário inicial do sono (§ Montagem, passo 2). | Acrescentar ao § Perfil: "Regras do Health e das respostas somam no mesmo pilar." |
| Q2 | Desempate entre pilares que não vêm de nenhuma área de A2 (Rest e Fuel nunca vêm) | (a) ordem fixa Body, Mind, Rest, Fuel, Drive, Connection, Purpose; (b) outra ordem | (a), provisória. É a ordem em que o § Perfil lista os pilares; sem ela o foco ficaria indefinido. | "Sem área de A2 no empate, vale a ordem Body, Mind, Rest, Fuel, Drive, Connection, Purpose." |
| Q3 | Arredondamento dos atributos do Dia 1 | (a) conta exata e arredondar no fim, 0,5 para cima; (b) truncar; (c) guardar decimal | (a), provisória. O atributo ganha +1 por conclusão, então é inteiro. | "Os atributos do Dia 1 são arredondados para o inteiro mais próximo." |
| Q4 | Revisar a tabela do §10.1.4: 29 âncoras padrão, 29 versões mínimas (valor e texto) e os substitutos de "Sozinho" e "Pressão social" | (a) aprovar como está; (b) ajustar linhas | (a), provisória. O critério é "versão de 2 minutos" e "manhã primeiro" (KB-4, KB-9); o `PRODUCT-SPEC.md` só dá 2 âncoras, 3 versões mínimas e 3 substitutos. Ajuste depois sai barato com `/new-quest`. | Uma coluna "versão mínima" e "âncora padrão" na tabela do § Catálogo. |
| Q5 | "Articulações" e "Coração ou respiração" em B4 filtram alguma quest? | (a) tiram Caminhada ou corrida; (b) não filtram nada; (c) filtram também força e bike | (a), provisória. Estende a regra de impacto do § Catálogo e segue a política de "menos quests" quando falta origem. | Completar a frase de "Filtros". |
| Q6 | Fixtures `life-reset-run-1/2`: você transcreve as duas gravações (P1)? | (a) sim, antes da subtarefa 2; (b) as fixtures saem do escopo da F1 | (a). A spec e o `AGENTS.md` pedem as fixtures; sem a transcrição, elas seriam inventadas. | Nenhuma. |
| Q7 | `acordar` é 6× sempre ou 6× só na semana 1 (por não contar no Dia 1) e 7× depois? | (a) 6 → 6; (b) 6 → 7 | (a), leitura literal da coluna, e coerente com dias fixos (KB-8). | Se for (b), escrever "6× → 7×". |
| Q8 | S9 "60+" vale 60 minutos no limite de minutos do planner? | (a) 60; (b) sem limite | (a), provisória: menos quests. | "60+ conta como 60." |
| Q9 | Nomes em pt-BR dos pilares e dos tipos de reset; os 8 tipos vêm do app de referência? | (a) os propostos na §10.6 ("Garra" para Drive); (b) outros | (a). Se os nomes vierem do app de referência, trocar antes da F2, que é a primeira tela a mostrá-los. | Nenhuma, salvo resposta (b). |
| Q10 | `Limite de games` ganha substituto como as abstinências? | (a) não, é limite; (b) sim | (a). O § Catálogo chama de "Limite" e o substituto é "só nas quests de abstinência". | Nenhuma. |
| Q11 | Quem acrescenta `avgSleepHours` ao `HealthBaseline` (`src/health/types.ts`) e ao mock? | (a) a F2, ao ligar o Health ao perfil; (b) esta subtarefa | (a). Esta subtarefa não toca `src/health`; até lá o campo é `null` e a regra do sono medido não se aplica. | Nenhuma. |
