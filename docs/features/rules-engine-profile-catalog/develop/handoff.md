# Handoff: rules-engine-profile-catalog (develop)

Subtarefa 1 de 3 do épico `rules-engine`. Implementação feita em rodada autônoma do `/cycle`, sem
perguntas ao usuário, seguindo `analyze/plan.md`. Nada foi commitado; tudo está no working tree. O índice
continua só com o rename `specs/foundation.md -> docs/features/foundation/spec.md`, que veio da auditoria
de backlog e não é desta etapa.

## Desvios em relação ao plano

Nenhuma decisão do plano estava errada a ponto de exigir correção: tudo compilou, nenhuma regra contradiz
o `PRODUCT-SPEC.md` e nenhuma regra de ouro foi quebrada. Os desvios abaixo são ajustes de forma, sem
efeito no comportamento descrito na §7 do plano.

| # | Desvio | Por quê |
|---|--------|---------|
| V1 | `EngineError.details.reason` é a união `InvalidAnswerReason` (`missing`, `unknown_option`, `too_few`, `too_many`, `duplicate`, `exclusive_combined`, `out_of_range`) em vez de `string` | O teste confere o motivo exato da recusa; com `string` livre o motivo não teria contrato. |
| V2 | `StoredAnswers` e `StoredProfile` moram nos mappers e os repositórios os reexportam | O mapper é quem converte a linha nesse tipo; o import de quem usa o repositório não muda. |
| V3 | `profileMapper` exporta `PROFILE_COLUMNS` e `profileToParams`; o `INSERT` e o `SELECT` de `profiles` montam a lista de colunas a partir dessa constante | Evita manter 17 colunas escritas três vezes. Os valores continuam indo por placeholder. |
| V4 | `questions.ts` exporta `findQuestion` e os subtipos `SingleQuestion`, `MultipleQuestion`, `ScaleQuestion` | `scaleLevel` e `validateAnswers` precisam deles. |
| V5 | `fixtures/builders.ts` ganhou `weightedAreas(...)` e `baselineBuilder(...)` além dos dois builders do plano | Os testes de foco e das regras do Health ficariam com objetos repetidos sem eles. |
| V6 | `validateAnswers` ignora resposta de pergunta oculta (não recusa) | O plano não fixava esse caso. `deriveSignals` poda antes de validar, e a F2 pode chamar `validateAnswers` com respostas antigas de um bloco que saiu de A2. |
| V7 | Testes extras: cascade ao apagar `answers`, `0002` aplicada sobre banco na versão 1 mantendo `settings`, FK `ON DELETE CASCADE` no `PRAGMA foreign_key_list`, S7 nas bordas 1 e 10, V1 com "Nenhum" combinado, pergunta condicional visível sem resposta (S3) | Cobrem regras do plano por outro ângulo; nenhuma regra nova. |

## Blueprint → arquivos

### `src/engine` (novo)

| Arquivo | Conteúdo |
|---------|----------|
| `types.ts` | `PILLARS`, `ATTRIBUTES`, `RESET_TYPES` e os tipos da §10.1.2 (`Answers`, `QuestionnaireSignals`, `HealthBaselineInput`, `Profile`, `Quest`, `QuestGoal`, `QuestId`, `SubstituteAction`…) |
| `constants.ts` | as constantes da §10.1.6, com os mesmos nomes e valores |
| `errors.ts` | `EngineError`, `isEngineError`, `EngineErrorCode = "INVALID_ANSWERS"`, `InvalidAnswerReason` |
| `questionnaire/options.ts` | as 27 listas de opções e os tipos derivados; `NONE_OPTION` |
| `questionnaire/questions.ts` | `QUESTIONNAIRE_VERSION = 1`, `QUESTIONS` (27 perguntas, ordem A → B…H → V1 → S), `findQuestion` |
| `questionnaire/visibility.ts` | `isQuestionVisible`, `visibleQuestions`, `pruneHiddenAnswers` |
| `questionnaire/validate.ts` | `validateAnswers` |
| `questionnaire/signals.ts` | `deriveSignals`, `scaleLevel` |
| `profile/pillars.ts` | `computePillars`, `clampPillar` |
| `profile/focus.ts` | `pickFocus` |
| `profile/resetType.ts` | `classifyResetType` |
| `profile/attributes.ts` | `computeDay1Attributes` |
| `profile/index.ts` | `buildProfile`, `ProfileInput` e reexports |
| `catalog/quests.ts` | `QUEST_CATALOG` com as 32 quests da tabela §10.1.4 |
| `catalog/substitutes.ts` | `SUBSTITUTE_BY_TRIGGER` |
| `catalog/filters.ts` | `isQuestAllowed`, `availableQuests`, `QuestConstraints` |
| `__tests__/fixtures/builders.ts` | `answersBuilder`, `signalsBuilder`, `weightedAreas`, `baselineBuilder` |
| `__tests__/questionnaire.test.ts`, `profile.test.ts`, `catalog.test.ts` | R1–R47 |

Nenhuma função recebe `now`: perfil e catálogo não dependem de data, como o plano previa.

### `src/data`

| Arquivo | Mudança |
|---------|---------|
| `migrations/0002_answers_profiles.ts` | novo: tabelas `answers` e `profiles` e o índice `profiles_answers_id`, igual à §10.2 |
| `migrations/index.ts` | registra `migration0002` |
| `mappers/answersMapper.ts` | novo (a pasta `mappers/` nasce aqui) |
| `mappers/profileMapper.ts` | novo |
| `repositories/AnswersRepository.ts` | novo: `save(answers, now)` e `getLatest()` |
| `repositories/ProfileRepository.ts` | novo: `save({ answersId, profile, baseline }, now)` e `getLatest()` |
| `__tests__/migrations.test.ts` | +3 testes da `0002` |
| `__tests__/AnswersRepository.test.ts`, `ProfileRepository.test.ts` | novos |

### `src/i18n`

`pt-BR.ts` e `en.ts` ganharam `onboarding` (27 perguntas, título e opções; A2 com `hint`), `pillars`,
`attributes`, `resetTypes`, `quests` (32, com `name` e `minimal`; `description` só em `environment`,
`prepare_tomorrow`, `study` e `values_review`), `substitutes` e `errors.INVALID_ANSWERS`. Os textos em
pt-BR das perguntas e das quests são os das tabelas do `PRODUCT-SPEC.md`; os das versões mínimas, pilares,
tipos e substitutos são os da §10.4 e §10.6 do plano. Novo teste: `__tests__/engineKeys.test.ts`.

### Docs de convenção (§10.7)

- `AGENTS.md` § Motor, "Catálogo é dado": `start`/`target`/`unit` trocados por `goal` (união por `kind`),
  com `scheduleRule?` e `minimalVersion` nulo.
- `.claude/skills/new-quest/SKILL.md` §2: exemplo com `goal`, `anchorDefault: "breakfast"`, `health` no
  formato `{ metric }`, `back` no lugar de `ribs` e ids de abstinência em inglês.
- `docs/ARCHITECTURE.md` § Modelo de dados: `profile` → `profiles`.

### `health`, `ui`, `app`

Sem mudança, como o plano define. `src/features/app/toErrorCode.ts` continua reconhecendo só `DataError`
(§10.5: a F2 acrescenta o `EngineError` quando uma tela chamar o motor).

## Regras do motor → constante → teste

Todos os testes abaixo estão nos três arquivos de `src/engine/__tests__` e passam (contagem na seção
Validação).

| Regra | Constante / dado | Teste |
|-------|------------------|-------|
| R1 blocos por área; F1 com Carreira ou Estudo | `QUESTIONS[].visibleWhen` | "mostra o bloco B só quando Saúde está em A2"; "mostra o bloco da área %s só quando ela está em A2" (7 casos); "mostra F1 uma vez quando Carreira e Estudo estão em A2" |
| R2 V1 sem Disciplina | `areaNotSelected` | "mostra V1 só quando Disciplina não está em A2" |
| R3 S3 com S2 ≠ Não | `answerIsNot` | "mostra S3 só quando S2 é diferente de Não" |
| R4 14 a 23 perguntas | consequência de R1–R3 | "mostra entre 14 e 23 perguntas em todas as combinações de A2 e S2" (400 sequências × 3 respostas de S2; mínimo 14 e máximo 23) |
| R5 A2 de 1 a 3, sem repetir | `MAX_AREAS` | "recusa 4 áreas em A2…"; "recusa A2 vazio"; "recusa área repetida" |
| R6 peso 3/2/1 | `AREA_WEIGHTS_BY_RANK` | "dá peso 3, 2 e 1 às áreas na ordem de A2" |
| R7 S7 inteiro de 1 a 10 | `CONFIDENCE_MIN`, `CONFIDENCE_MAX` | "recusa S7 igual a 0 / 11 / 5.5"; "aceita S7 nas bordas 1 e 10" |
| R8 opção "Nenhum" exclusiva; S11 exige 1 | `exclusiveOption`, `minSelections` | "recusa Nenhuma junto de Joelho em B4"; "recusa Nenhum junto de outro vício em V1"; "recusa S11 vazio" |
| R9 sem resposta ou opção inexistente | `INVALID_ANSWERS` | "recusa pergunta visível sem resposta"; "recusa pergunta condicional visível sem resposta"; "recusa opção que não existe" |
| R10 poda de perguntas ocultas | `pruneHiddenAnswers` | "descarta B1 a B5 quando Saúde sai de A2 e mantém S1" |
| R11 vícios de D1 ou V1 | `deriveSignals` | "usa D1 como único vício quando Disciplina está em A2"; "usa V1 como lista…"; "V1 Nenhum gera lista de vícios vazia" |
| R12 restrições e equipamentos | `deriveSignals` | "sem Saúde em A2, restrições e equipamentos ficam vazios"; "B4 Nenhuma e B5 Nenhum viram listas vazias" |
| R13 nível = posição | `scaleLevel` | "S6 Já disciplinado tem nível 3"; "A1 No fundo do poço tem nível 5" |
| R14 S9 em minutos | `DAILY_MINUTES_BY_OPTION` | "converte S9 60+ em 60 minutos" |
| R15 começa em 60, limita em 10–90 no fim | `PILLAR_START`, `PILLAR_MIN`, `PILLAR_MAX` | "pilar sem nenhuma regra aplicada fica em 60"; "Mind com −55 em regras fica em 10"; "limita o pilar entre 10 e 90" |
| R16 áreas −15/−10/−5 | `AREA_RANK_PENALTIES`, `PILLAR_BY_AREA` | "1ª, 2ª e 3ª área tiram 15, 10 e 5…"; "Carreira 1ª e Estudo 2ª tiram 25 de Drive" |
| R17–R21 A1, B2, S1, S4, S6 | `MIND_DELTA_BY_LIFE_STATE`, `BODY_DELTA_BY_FITNESS_LEVEL`, `REST_DELTA_BY_SLEEP_QUALITY`, `FUEL_DELTA_BY_DIET`, `DRIVE_DELTA_BY_DISCIPLINE` | um caso por opção (`it.each`), inclusive as que não mudam o pilar |
| R22 vícios −5 até −15 | `DRIVE_PENALTY_PER_VICE`, `DRIVE_VICE_PENALTY_FLOOR` | "um vício tira 5 de Drive"; "quatro vícios tiram só 15" |
| R23 celular ou substâncias | `MIND_PENALTY_FOR_COPING`, `PENALIZED_COPING` | "lidar com o celular tira 10 de Mind"; "lidar com substâncias…" |
| R24 passos | `STEPS_*` | bordas 4999, 5000, 2999, 3000 |
| R25 treinos | `WORKOUTS_*` | bordas 0.9, 1, 2.9, 3 |
| R26 sono medido | `SLEEP_HOURS_LOW`, `SLEEP_HOURS_LOW_DELTA` | bordas 6.49 e 6.5 |
| R27 dado ausente não aplica a regra | (sem constante) | "baseline nulo não muda Body nem Rest"; "sem dados de sono a regra do sono medido não se aplica e a de passos continua valendo"; "baseline com todos os campos nulos dá o mesmo resultado que baseline ausente"; "monta o perfil sem nenhum dado de saúde" |
| R28 Health e resposta somam (provisória, Q1) | (sem constante) | "S1 Irregular e sono medido de 6 h somam −35 em Rest" |
| R29 mais fraco = foco | (sem constante) | "o pilar mais fraco vira o foco"; R29b "com Body como pilar mais fraco o foco é Body (no original, Body fraco gerava foco em Drive)" |
| R30 empate pela ordem de A2 | ordem de `areas` | "empate entre Body e Drive vai para a área escolhida primeiro"; "empate entre Rest e Drive com Drive em A2 vai para Drive" |
| R31 empate fora de A2 (provisória, Q2) | `PILLAR_TIEBREAK_ORDER` | "empate entre Rest e Fuel fora de A2 vai para Rest"; "empate de todos os pilares sem área vai para Body" |
| R32 tipo de reset, primeira regra vence | `STRIVER_MAX_CONFIDENCE` | 10 casos (um ou dois por tipo) e as precedências "Crise em A2 vence B2 Iniciante", "Alta performance com S7 = 6 e A1 Satisfeito é Optimizer", "Já disciplinado e A1 Satisfeito é Disciplined", "Propósito em A2 sem outra regra é Seeker" |
| R33 atributos do Dia 1 | `ATTRIBUTE_BASE`, `ATTRIBUTE_PILLAR_DIVISOR`, `ATTRIBUTE_SOURCE_PILLARS` | "STR com Body 40 é 45"; "DIS usa a média de Drive e Rest"; R33b "perfis diferentes geram atributos diferentes (o original fixava 47/53/44/58/51 para todos)" |
| R34 arredondamento no fim (provisória, Q3) | (sem constante) | "Drive 45 e Rest 40 dão DIS 46 (45,625 arredondado)" |
| R35–R37 catálogo: 32 ids, 2 atributos, frequência | `QUEST_CATALOG` | "o catálogo tem 32 quests com ids únicos"; "toda quest alimenta exatamente 2 atributos distintos"; "frequência inicial e alvo ficam entre 1 e 7…" |
| R38–R39 restrições (R39 provisória, Q5) | `filters.excludeIf` | "a restrição %s remove %s" (5 casos); "remove Caminhada ou corrida com articulações ou coração e respiração" |
| R40 equipamento | `filters.requiresEquipment` | "sem equipamento ficam 30 quests"; "academia libera o treino de força"; "bicicleta libera Pedalar"; "piscina não libera nenhuma quest" |
| R41–R42 âncora (29 provisórias, Q4) | `anchorDefault` | "toda quest tem anchorDefault entre as âncoras de S11"; "Meditar fica depois do café, Diário ao deitar e Alongamento ao acordar" |
| R43–R44 versão mínima (29 provisórias, Q4) | `minimalVersion` | "a versão mínima não passa da meta inicial"; "quests sim/não e de horário de sono não têm versão mínima numérica"; "a versão mínima é 1 flexão, 1 página e 1 minuto de meditação" |
| R45–R47 substituto (R47 provisória, Q4) | `SUBSTITUTE_BY_TRIGGER` | "toda quest de abstinência tem substituto para os 5 gatilhos de D2"; "só as quests de abstinência têm substituto"; "tarde da noite leva a ler 10 minutos"; "tédio leva a caminhar 5 minutos e estresse à respiração guiada" |

Teste de determinismo: "as mesmas respostas e o mesmo baseline geram sempre o mesmo perfil". Teste ponta a
ponta: "monta pilares, foco, tipo e atributos a partir das respostas e do baseline", com o perfil inteiro
conferido.

### Caminho sem dados de saúde

`computePillars` trata `baseline = null` e cada campo `null` separadamente: o campo ausente não aplica a
sua regra e os outros continuam valendo. Quatro testes cobrem esse caminho (linha R27 acima). Hoje
`avgSleepHours` só chega como `null`, porque `HealthBaseline` não tem duração de sono (Q11, fica para a
F2).

## Schema

- Migration nova `0002_answers_profiles` (versão 2). A `0001` não foi tocada (`git diff
  src/data/migrations/0001_init.ts` vazio).
- Efeito em dado existente: só cria duas tabelas e um índice. O teste "aplica a 0002 sobre um banco que já
  estava na versão 1 sem perder os ajustes" grava `language = en` na versão 1, migra e confere que a linha
  continua lá e que `profiles` existe.
- FK `profiles.answers_id → answers(id) ON DELETE CASCADE`. O adapter em memória tem `foreign_keys`
  ligado: `node -e` com `node:sqlite` em Node v22.13.0 devolveu `{ foreign_keys: 1 }`, e os testes "lança
  DB_WRITE_FAILED quando answers_id não existe" e "apagar as respostas apaga o perfil derivado delas"
  passam.
- Transação entre os dois repositórios: o teste "desfaz as respostas quando a gravação do perfil falha na
  mesma transação" força `NOT NULL` em `focus` e confere que `answers` fica vazia.

## Códigos de erro novos

`INVALID_ANSWERS` (`EngineError`). Chave `errors.INVALID_ANSWERS` em pt-BR e en; o teste "todo código de
EngineError tem mensagem" confere a presença no pt-BR e o `parity.test.ts` confere o en.

Conferi que o `engineKeys.test.ts` pega chave faltando: tirei `quests.kindness.minimal` do pt-BR, o teste
"toda quest tem nome e versão mínima" falhou com `[ 'quests.kindness.minimal' ]`, e o arquivo foi
restaurado (`vitest run src/i18n` → 15 passed).

## Validação

Comandos rodados nesta etapa, no workspace `santiago`:

- Antes de começar: `pnpm gates` → Biome sem erro, `tsc` limpo, 6 arquivos e 32 testes.
- No fim: `pnpm gates` →
  - `biome check .`: "Checked 88 files … No fixes applied."
  - `tsc --noEmit`: sem saída de erro.
  - `vitest run`: 12 arquivos, 194 testes, todos passando.
- Por arquivo (`vitest run --reporter=verbose`): `questionnaire.test.ts` 42, `profile.test.ts` 75,
  `catalog.test.ts` 25, `migrations.test.ts` 8, `AnswersRepository.test.ts` 4,
  `ProfileRepository.test.ts` 7, `engineKeys.test.ts` 6; os demais arquivos não mudaram.
- Pureza do motor: `grep -rnE 'Date\.now|new Date|Math\.random|from "(react|expo|@/data|@/health|@/i18n)'
  src/engine` sem ocorrência fora de `__tests__`; os imports de `src/engine` são todos relativos ao
  próprio motor ou `vitest`.

Não rodei o app (`pnpm web` nem Expo Go). Nada nesta entrega foi visto em execução.

## A verificar no `/test`

- T2: boot com armazenamento limpo no `pnpm web` (390 × 844, pt-BR) abre na aba Hoje, sem a tela de erro
  de boot. A `0002` executa no `expo-sqlite` web pela primeira vez aqui; os testes só a rodaram no
  `node:sqlite`. Repro: contexto novo do navegador, abrir `http://localhost:8081`.
- T3: boot sobre um banco que já está na versão 1 (criado pela F0) abre sem `errors.DB_MIGRATION_FAILED` e
  mantém o idioma salvo. Repro: abrir o `pnpm web` com o código da F0, trocar o idioma para en, trocar para
  o código desta entrega e recarregar.
- T4: Ajustes → en → recarregar; textos em en e nada mudou nas abas.
- `PRAGMA foreign_keys` ligado no `expo-sqlite` (o `openDatabase` liga; o cascade só foi medido no
  `node:sqlite`).

## Decisões em aberto

As Q1–Q11 do plano continuam abertas e o código segue a opção "Adotada" de cada uma. As constantes e dados
provisórios estão marcados no plano (§7 e §10.1.4), não no código:

- Q1 soma entre Health e resposta (R28); Q2 `PILLAR_TIEBREAK_ORDER`; Q3 arredondamento; Q8 S9 "60+" = 60.
- Q4: 29 âncoras, 29 versões mínimas (valor e texto) e os substitutos de "Sozinho" e "Pressão social".
- Q5: "Articulações" e "Coração ou respiração" tiram `walk_run`.
- Q7 `wake_on_time` 6 → 6; Q9 nomes em pt-BR de pilares e tipos ("Garra" para Drive); Q10 `gaming_limit`
  sem substituto; Q11 quem acrescenta `avgSleepHours` ao `HealthBaseline`.

Escolhas de texto feitas aqui, sem origem no spec, que o usuário pode querer revisar junto com a Q9:

- Títulos de B1–B5 e D1 ficaram literais da tabela ("Objetivo de saúde", "Equipamentos"), sem virar
  pergunta e sem dica de "várias".
- S7 tem só o título; não há rótulo para os extremos 1 e 10.
- S9 em pt-BR: "15 min", "30 min", "45 min", "60 min ou mais".

## Pendências manuais

Sem pendência nova além das duas do plano (§10.9), que o `/review` copia para `docs/PENDING.md`:

- P1: transcrever as gravações 1 e 2 do Life Reset antes do `/analyze` da subtarefa 2.
- P2 (opcional): abrir no Expo Go depois da entrega e ver a aba Hoje sem tela de erro (a `0002` sobre o
  banco nativo da F0).
