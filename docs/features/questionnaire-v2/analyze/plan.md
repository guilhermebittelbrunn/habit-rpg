# Plano: questionnaire-v2 (opções descritivas e múltipla escolha onde muda o plano)

Spec de origem: [`specs/questionnaire-v2.md`](../../../../specs/questionnaire-v2.md). Roadmap F2, roda no Expo Go,
depende da `onboarding-questionnaire` (entregue: `docs/features/onboarding-questionnaire/STATE.md`, develop e test
`done`).

Decisões de entrada, vindas do orquestrador do `/cycle` e já tomadas pelo usuário:

- A fatia 3 entra: as respostas de B1, C1, F1 e H1 apontam a quest preferida do pilar, e cada uma aceita até 2
  respostas.
- B4 ganha "Mobilidade limitada", "Gravidez ou pós-parto" e "Outra limitação física". Elas tiram só o que a spec
  diz (corrida, flexões e abdominais); força e bike continuam.
- Esta spec e a `engine-baseline-frequency` entram em sequência e dividem **uma só** versão nova do questionário
  (`QUESTIONNAIRE_VERSION = 2`). Este plano não reescreve o B2: pergunta, opções e leitura das respostas antigas de
  B2 são da `engine-baseline-frequency`.
- As opções em frase são escritas para este app. Nenhum texto vem do app de referência.

Numeração: outros planos estão sendo escritos em paralelo e os números globais (R, D, Q, P) já colidiram antes.
Este plano usa identificadores com prefixo `QV-` (`QV-R1`, `QV-D1`, `QV-Q1`, `QV-P1`, `QV-T1`).

A `onboarding-language-toggle` está sendo planejada em paralelo e entra antes desta. Ela mexe na linha do contador
de `app/(onboarding)/questions.tsx` (`:87-95`) e na linha `Question` do `docs/SCREENS.md`. Este plano toca a mesma
tela só nas linhas da dica (`:99-103`) e a mesma linha do `SCREENS.md`; o `/develop` desta spec parte do código já
com o seletor de idioma.

---

## Etapa 1: análise

### 1. Contexto

**Resumo.** As opções do questionário viram frases que dizem o que cada uma quer dizer; D1, C2, B1, C1, F1 e H1
passam a aceitar mais de uma resposta; B4 ganha três limitações; e as respostas de área escolhem a quest do pilar.

**Problema** (spec, § Situação). Hoje as opções são rótulos curtos ("Bem", "Ok", "Ruim", "Irregular" no S1,
`src/i18n/pt-BR.ts:806-814`) e cada pessoa lê de um jeito. D1 aceita um mau hábito só
(`src/engine/questionnaire/questions.ts:114`), então quem escolhe Disciplina em A2 tem no máximo 5 pontos de
penalidade no Drive, e quem não escolhe chega a 15 por V1 (`src/engine/questionnaire/signals.ts:31`,
`src/engine/profile/pillars.ts:84`). E B1, C1, F1 e H1 geram sinais que nenhuma regra lê (`signals.ts:36-49`,
`src/engine/types.ts:92-105`): a pessoa responde e o plano sai igual.

**Objetivos.**

1. Fatia 1: toda opção que hoje é um estado, um nível ou uma preferência vira frase curta na primeira pessoa, em
   pt-BR e en. O id da opção não muda, então as respostas gravadas e as regras continuam as mesmas.
2. Fatia 2: D1 vira múltipla em ordem, C2 vira múltipla com "Nada" exclusivo, B4 ganha três limitações e
   `QUESTIONNAIRE_VERSION` sobe para 2, com a leitura das respostas da versão 1.
3. Fatia 3: B1, C1, F1 e H1 aceitam até 2 respostas em ordem; nos passos 3 e 4 da montagem, a quest preferida pela
   resposta vence as outras do mesmo pilar.

**Fora de escopo** (spec, § Fora do corte, mais as decisões abaixo):

- Perguntas novas da referência ("onde prefere se mexer", "há quanto tempo", "quantas vezes tentou", "valores",
  "tempo livre", idade, gênero, "onde ouviu falar").
- B2: pergunta, opções e frase ficam para a `engine-baseline-frequency`, que reescreve a pergunta inteira.
- Quest preferida fora dos passos 3 e 4: as alternativas da revisão do plano (`planner/alternatives.ts:14`) e as
  sugestões de quest nova da revisão semanal (`progression/review.ts:175`) continuam pela pontuação.
- Regra para G1, E1 e E2 (spec, perguntas em aberto: manter sem regra).
- Mudar os títulos das perguntas além de B1 e D1, que passam a aceitar várias respostas.
- Reescrever as respostas já gravadas no banco: a versão 1 é lida e convertida na leitura, sem migration.

**Corte mínimo.** As três fatias, nesta ordem. A fatia 1 sozinha já é usável no dia seguinte (só texto). As
fatias 2 e 3 dividem a mesma subida de versão; separar as duas pediria duas versões, e a decisão de entrada é uma.

**Camadas impactadas:** `engine` (opções, perguntas, sinais, pilares, catálogo, planner, subida de versão),
`data` (mapper das respostas), `app`/`features` (dica da pergunta), `i18n` (todas as opções de `onboarding.*`,
dicas novas), `docs` (`SCREENS.md`). Sem `health`, sem `ui`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências.** `onboarding-questionnaire` (entregue). `onboarding-language-toggle` (entra antes, mesma tela,
sem dependência de código). `engine-baseline-frequency` (entra depois e estende o mesmo passo de subida de versão,
ver §3.3 e QV-Q4).

**Muda regra do motor?** Sim: D1 em lista, C2 em lista, três limitações novas no filtro e a quest preferida nos
passos 3 e 4. O texto proposto ao `PRODUCT-SPEC.md` está na spec (§ Texto proposto) e é repetido em QV-Q1. Até a
aprovação, as constantes novas ficam marcadas como provisórias.

### 1.1 Fontes lidas

| Fonte | Lida | Uso |
| --- | --- | --- |
| `specs/questionnaire-v2.md` | sim | corte, regras, texto proposto ao PRODUCT-SPEC |
| `specs/research/life-reset-onboarding.md` | sim | tipo de cada pergunta na referência e o estilo das opções (frase na primeira pessoa). Nenhum texto copiado |
| `PRODUCT-SPEC.md` § Questionário, § Perfil, § Catálogo › Filtros, § Montagem do plano | sim | regras atuais |
| `KNOWLEDGE-BASE.md` KB-3, KB-12 | sim | KB-3 sustenta a fatia 3; KB-12 o substituto por D2 (sem mudança) |
| `specs/engine-baseline-frequency.md` | sim | divide a versão 2; reescreve B2 |
| `specs/onboarding-language-toggle.md` e o plano dela | sim | mexe no cabeçalho de `questions.tsx` |
| `docs/SCREENS.md` § Onboarding, `docs/design/prototype/Question.dc.html` | sim | o artboard tem só rótulos curtos e o mesmo componente para única e múltipla |
| Quadros das gravações em `.context/ref/` | não (fora do repositório) | não são necessários: a transcrição basta para o tipo de cada pergunta |

Referências não lidas: os quadros `.context/ref/`. Nada neste plano depende deles.

### 2. Dados (SQLite)

#### 2.1 Tabela e colunas

N/A. Nenhuma coluna nova. As respostas ficam em `answers.payload` (JSON, `src/data/migrations/0002_answers_profiles.ts`)
com `answers.questionnaire_version`. O formato do JSON muda (listas em B1, C1, C2, D1, F1 e H1), não o schema.

#### 2.2 Migration

Nenhuma. A leitura converte a versão 1 na versão 2 (QV-D1). Por isso o `PRAGMA user_version`, o
`BACKUP_TABLES` e o `BACKUP_UPGRADES` (`src/data/backup/upgrade.ts:9`) não mudam.

#### 2.3 Dados existentes

| Dado | Depois da entrega |
| --- | --- |
| Respostas finais da versão 1 (`is_draft = 0`) | Ficam gravadas como estão. `rowToStoredAnswers` passa o payload por `upgradeAnswers(payload, 1)`: B1, C1, C2, D1, F1 e H1 viram listas de um item. A validação da versão 2 aceita (máximo 2, mínimo 1) |
| Revisão semanal do programa em andamento | `loadReviewInput.ts:55` chama `deriveSignals(answers.answers)` com o payload já convertido. Perfil e plano vêm das tabelas próprias (`ProfileRepository`, `ProgramRepository`), então o plano em curso não muda. A penalidade nova de D1 não recalcula o perfil gravado |
| Rascunho da versão 1 (`is_draft = 1`) | Descartado, como hoje: `getDraft` devolve `null` quando a versão é outra (`AnswersRepository.ts:42`). Quem estiver com o questionário pela metade recomeça (pendência QV-P1) |
| Backup exportado na versão 1 | `questionnaire_version` aceita de 1 a `QUESTIONNAIRE_VERSION` (`src/data/backup/schema.ts:106`), agora 1 a 2. A importação grava a linha com a versão 1, e a leitura converte |
| Backup exportado na versão 2 aberto num app antigo | Recusado pelo validador do app antigo (faixa 1 a 1). Não há downgrade no fluxo de um usuário |
| Formato do export | Igual. `schemaVersion` não sobe |

Mapeamento de cada campo à origem real ("ajustar algo que já existe"):

| Campo | Origem hoje | Depois |
| --- | --- | --- |
| Texto de cada opção | `src/i18n/*.ts`, `onboarding.<Q>.options.<id>` | Mesmo lugar, texto novo; ids iguais |
| Tipo da pergunta | `QUESTIONS` (`questions.ts:80`) | Mesmo arquivo, `kind: "multiple"` em B1, C1, C2, D1, F1, H1 |
| Opções de B4 | `RESTRICTIONS` (`options.ts:21`) | 3 ids novos |
| Filtro das quests | `excludeIf` em `catalog/quests.ts:89,99,121` | Mesmos 3 itens, com as limitações novas |
| Quest preferida | não existe | constantes novas em `constants.ts`, função nova em `planner/preferred.ts` |

### 3. Contrato: tipos do motor

#### 3.1 Tipos alterados

```ts
// src/engine/questionnaire/options.ts
export const RESTRICTIONS = [
  "knee", "ankle", "hip", "back", "shoulder", "joints", "heart_breathing",
  "limited_mobility", "pregnancy_postpartum", "other_limitation",
] as const;
export const NO_COPING = "nothing";            // a opção "Nada" de C2, exclusiva

// src/engine/questionnaire/questions.ts
export const QUESTIONNAIRE_VERSION = 2;
export type MultipleQuestion = QuestionBase & {
  kind: "multiple";
  options: readonly string[];
  minSelections: number;
  maxSelections?: number;
  ordered?: boolean;
  exclusiveOption?: NoneOption | typeof NO_COPING;   // era só NoneOption
};

// src/engine/types.ts: Answers
B1?: readonly HealthGoal[];
C1?: readonly MindIssue[];
C2?: readonly Coping[];
D1?: readonly Vice[];
F1?: readonly WorkFocus[];
H1?: readonly PurposeFocus[];

// src/engine/types.ts: QuestionnaireSignals
healthGoals: readonly HealthGoal[];       // era healthGoal: HealthGoal | null
mindIssues: readonly MindIssue[];         // era mindIssue
coping: readonly Coping[];                // era Coping | null
workFocuses: readonly WorkFocus[];        // era workFocus
purposeFocuses: readonly PurposeFocus[];  // era purposeFocus
// socialFocus, crisisPhase, crisisNeed continuam escalares (G1, E1, E2 seguem de escolha única)

// src/engine/errors.ts
export type InvalidAnswerReason = ... | "unknown_version";
```

Os nomes no plural deixam explícito que o sinal agora é uma lista; quem lia o singular quebra no `pnpm typecheck`,
que é o efeito desejado.

#### 3.2 Funções públicas novas

```ts
// src/engine/questionnaire/upgrade.ts
export type AnswersUpgrade = (answers: Readonly<Record<string, unknown>>) => Record<string, unknown>;
export const ANSWERS_UPGRADES: Readonly<Record<number, AnswersUpgrade>>;
/** Runs the steps from `fromVersion` up to QUESTIONNAIRE_VERSION; a missing step throws INVALID_ANSWERS. */
export function upgradeAnswers(answers: Readonly<Record<string, unknown>>, fromVersion: number): Answers;

// src/engine/planner/preferred.ts
/** The quest each area answer points to, in answer order: the first eligible candidate not taken by an earlier answer. */
export function preferredQuests(signals: QuestionnaireSignals, eligible: readonly Quest[]): readonly QuestId[];
```

`upgradeAnswers` não valida: devolve o payload convertido, e `deriveSignals` valida como sempre.

#### 3.3 Passo de subida compartilhado com a `engine-baseline-frequency`

`ANSWERS_UPGRADES[1]` converte a versão 1 na 2. Como as duas specs dividem a versão 2, a
`engine-baseline-frequency` acrescenta a conversão de B2 **dentro do mesmo passo 1** (não cria passo 2). Se alguma
resposta for gravada na versão 2 antes dela entrar (questionário refeito no aparelho), ela precisa subir para a
versão 3 e criar o passo 2 (QV-Q4, pendência QV-P2). O passo é uma função composta para facilitar isso:

```ts
const v1ToV2: AnswersUpgrade = (answers) => wrapSingleAnswers(answers, BECAME_MULTIPLE_IN_V2);
// engine-baseline-frequency: (answers) => mapFitnessLevel(wrapSingleAnswers(answers, ...))
```

#### 3.4 Quem quebra

`rg "healthGoal|mindIssue|coping|workFocus|purposeFocus"` e `rg "B1:|C1:|C2:|D1:|F1:|H1:"` fora do motor:

| Arquivo | Uso | Ajuste |
| --- | --- | --- |
| `src/engine/questionnaire/signals.ts:31-49` | monta os sinais | listas (§10.4) |
| `src/engine/profile/pillars.ts:85` | penalidade de C2 | `.some` |
| `src/engine/__tests__/fixtures/builders.ts:22,52-65` | `answersBuilder` (F1 escalar) e `signalsBuilder` | F1 em lista; campos em lista vazia |
| `src/engine/__tests__/profile.test.ts:37,123-128,316-322` | C2 e B1/C1 escalares | listas |
| `src/engine/__tests__/questionnaire.test.ts:183,193-200,222,238` | D1, B1, H1 escalares | listas; o teste "usa D1 como único vício" passa a "usa a lista de D1" |
| `src/engine/__tests__/questionnaireFlow.test.ts:44,111,118,169` | B1 escalar | lista |
| `src/engine/__tests__/planEdit.test.ts:233,238` | B1 e D1 escalares | listas |
| `src/data/__tests__/AnswersRepository.test.ts:12,17,77,102` | B1 e D1 escalares | listas |
| `src/data/__tests__/OnboardingRepository.test.ts:20-21`, `ProfileRepository.test.ts:14`, `ProgramRepository.test.ts:16,42-55` | respostas e sinais escalares | listas |
| `src/data/mappers/answersMapper.ts:25` | `JSON.parse` do payload | passa por `upgradeAnswers` |

Nenhuma tela lê esses sinais (`rg` em `app/` e `src/features/` só acha `deriveSignals` em
`loadReviewInput.ts:55` e `useOnboardingInputs.ts:30`).

### 4. Motor

#### 4.1 Regras

| # | Regra | Origem | Constante | Teste (nome) |
| --- | --- | --- | --- | --- |
| QV-R1 | As opções aparecem como frase e mantêm o id: o mesmo conjunto de respostas gera o mesmo plano de antes | spec, fatia 1 (itens 1 e 2); PRODUCT-SPEC § Questionário (texto proposto 4, QV-Q1) | nenhuma | i18n `engineKeys.test.ts` (toda opção tem texto, já existe); os testes do planner com `signalsBuilder` sem respostas de área passam sem mudança |
| QV-R2 | D1 aceita vários maus hábitos, em ordem de toque, sem limite; com Disciplina em A2, os vícios são a lista de D1 | spec, fatia 2 item 1; PRODUCT-SPEC § Montagem passo 5 ("na ordem de D1/V1"); texto proposto 1 | sem limite (`maxSelections` ausente, como V1, QV-Q6) | `questionnaire.test.ts`: "com Disciplina em A2, os vícios são os de D1 na ordem marcada" |
| QV-R3 | A penalidade de vícios do Drive é a mesma com D1 ou com V1: −5 por vício, até −15 | PRODUCT-SPEC § Perfil, linha "D1/V1 vícios"; spec, fatia 2 item 1 | `DRIVE_PENALTY_PER_VICE`, `DRIVE_VICE_PENALTY_FLOOR` (existentes, `constants.ts:78-79`) | `profile.test.ts`: "três vícios em D1 tiram 15 do Drive, como em V1" |
| QV-R4 | Com Disciplina em A2, as 2 primeiras quests de abstinência da lista de D1 entram no passo 5 | PRODUCT-SPEC § Montagem passo 5; spec, sinais de pronto | `VICE_QUEST_LIMIT` (existente, `constants.ts:144`) | `planner.test.ts`: "com Disciplina, pornografia e álcool em D1 põem sem pornografia e sem álcool no plano" |
| QV-R5 | C2 aceita várias formas de lidar; "Nada" é exclusiva | spec, fatia 2 item 2; texto proposto 1 | `NO_COPING = "nothing"` (`options.ts`) | `questionnaire.test.ts`: "Nada em C2 não se combina com outra opção" (`exclusive_combined`); `questionnaireFlow.test.ts`: "tocar em Nada em C2 limpa as outras" |
| QV-R6 | Celular ou substâncias entre as respostas de C2 tiram 10 de Mind, uma vez | PRODUCT-SPEC § Perfil, linha "C1/C2"; texto proposto 2 | `MIND_PENALTY_FOR_COPING`, `PENALIZED_COPING` (existentes, `constants.ts:80-81`) | `profile.test.ts`: "celular e substâncias juntos em C2 tiram 10 de Mind uma vez só"; "Nada em C2 não mexe em Mind" |
| QV-R7 | Mobilidade limitada, gravidez ou pós-parto e outra limitação física tiram corrida, flexões e abdominais; força e bike continuam | spec, fatia 2 item 3; PRODUCT-SPEC § Catálogo › Filtros (texto proposto 3). **Provisória**: precaução sem fonte (spec, § Riscos) | `GENERAL_LIMITATIONS: readonly Restriction[]` em `catalog/quests.ts`, somada ao `excludeIf` de `push_ups`, `sit_ups` e `walk_run` | `catalog.test.ts`: "cada limitação geral tira corrida, flexões e abdominais"; "limitação geral não tira força nem bike com o equipamento" |
| QV-R8 | B1, C1, F1 e H1 aceitam de 1 a 2 respostas, em ordem | spec, fatia 3 item 2; texto proposto 5. **Provisória** | `MAX_AREA_FOCUS_ANSWERS = 2` (`constants.ts`, ao lado de `MAX_AREAS`) | `questionnaire.test.ts`: "B1, C1, F1 e H1 recusam a terceira resposta" (`too_many`); `questionnaireFlow.test.ts`: "o terceiro toque em B1 é ignorado" |
| QV-R9 | Nos passos 3 e 4, a quest preferida pela resposta da área, elegível e ainda fora do plano, vence a de maior pontuação do mesmo pilar | spec, fatia 3 item 1; KB-3 (hábito escolhido pela pessoa fica mais forte); texto proposto 5. **Provisória** até o PRODUCT-SPEC mudar | `PREFERRED_QUESTS_BY_HEALTH_GOAL`, `PREFERRED_QUESTS_BY_MIND_ISSUE`, `PREFERRED_QUESTS_BY_WORK_FOCUS`, `PREFERRED_QUESTS_BY_PURPOSE_FOCUS` (`constants.ts`, tabela em §10.2) | `planner.test.ts`: "a quest preferida por F1 vence a de maior pontuação no foco"; "a preferida pela resposta da área vence no passo 4"; "sem resposta de área, os passos 3 e 4 seguem a pontuação" |
| QV-R10 | Com 2 respostas, a preferida da primeira entra antes da segunda; uma resposta cuja preferida já foi tomada por outra fica sem preferida | spec, fatia 3 item 2 | as mesmas | `planner.test.ts`: "a preferida da primeira resposta entra antes da segunda"; "duas respostas com a mesma quest preferida rendem uma preferida só" |
| QV-R11 | A preferida de cada resposta é a primeira candidata elegível da lista dela (ex.: "Ganhar força" → força com academia, flexões sem); sem candidata elegível, vale a pontuação | spec, tabela "Quests preferidas por resposta" (`forca` com academia ou `flexoes`) | as mesmas | `planner.test.ts`: "Ganhar força sem academia prefere flexões"; "Ganhar força com ombro e sem academia volta à pontuação" |
| QV-R12 | Toda quest preferida é do pilar da área da pergunta (B1 → Body, C1 → Mind, F1 → Drive, H1 → Purpose) | `PRODUCT-SPEC.md` § Perfil (pilar de cada área); spec fatia 3 ("dentro do pilar da área") | as mesmas | `catalog.test.ts`: "toda quest preferida é do pilar da área da pergunta" |
| QV-R13 | Respostas gravadas na versão 1 são lidas como versão 2: a resposta única de B1, C1, C2, D1, F1 e H1 vira lista de um item; versão sem passo de subida lança `INVALID_ANSWERS` | spec, fatia 2 item 5 e § Riscos | `QUESTIONNAIRE_VERSION = 2`, `ANSWERS_UPGRADES` | `answersUpgrade.test.ts` (novo): "respostas da versão 1 viram listas de um item"; "respostas da versão 1 convertidas passam na validação da versão 2"; "respostas da versão atual passam sem mudança"; "versão sem passo de subida lança INVALID_ANSWERS" |

Regras que **não** mudam e continuam testadas: B3 escolhe o obstáculo (`planner/obstacles.ts:14`) e o tipo Fighter
(`profile/resetType.ts:13`); D2 escolhe o substituto (`planner/index.ts:35-38`); o corte do passo 6 segue a
pontuação (`planner/select.ts:85-90`), inclusive para a quest preferida (QV-Q9).

#### 4.2 Pureza e determinismo

- `upgradeAnswers` e `preferredQuests` são puras: entrada → saída, sem relógio.
- Ordem: a preferida segue a ordem das respostas (ordem de toque, guardada por `toggleOption`,
  `questionnaire/selection.ts:8`), depois a ordem das candidatas de cada resposta. Sem ordem implícita de objeto:
  as candidatas são arrays.
- Empate entre preferida e não preferida não existe: a preferida vence por regra, antes da pontuação. Entre não
  preferidas, o desempate atual de `pickBest` (a primeira do catálogo com a maior nota) não muda.

#### 4.3 Catálogo

Nenhuma quest nova. Só o `excludeIf` de três quests (QV-R7). Sem `/new-quest`.

#### 4.4 Erros

Nenhum código novo. `INVALID_ANSWERS` ganha o motivo `unknown_version` (só no tipo `InvalidAnswerReason`; o motivo
não aparece na tela). `errors.INVALID_ANSWERS` já existe nos dois idiomas.

### 5. Telas

#### 5.1 Rotas

Sem rota nova. Muda `app/(onboarding)/questions.tsx`, só na dica abaixo do título (`:99-103`).

#### 5.2 Dados na tela

`useQuestionnaire` (`src/features/onboarding/useQuestionnaire.ts:47-54`) já trata múltipla escolha com
`toggleOption` e escolha única com o valor direto; a mudança de `kind` no motor basta. Nada muda no hook.

#### 5.3 Componentes e estados

Bloco a bloco do artboard `Question` (`docs/design/prototype/Question.dc.html`):

| Bloco do artboard | Componente | Muda? |
| --- | --- | --- |
| Contador e barra | `AppText` + `ProgressBar` (`questions.tsx:87-95`) | não (a `onboarding-language-toggle` põe o seletor aqui) |
| Título | `AppText variant="heading"` | só o texto de B1 e D1 |
| Dica ("Até 3, em ordem") | `AppText tone="muted"` (`:99-103`) | sim: a dica sai de uma função por tipo de pergunta (§10.6) |
| Lista de opções com selo de ordem | `ChoiceList` (`src/ui/components/ChoiceList.tsx`) | não. O rótulo já tem `flex: 1` (`:101`) e quebra linha; a altura mínima é `MIN_TOUCH_SIZE` e cresce com o texto. Escolha única já usa o mesmo componente, com um item marcado |
| Rodapé (Voltar, Continuar) | `Button` | não |

Estados: carregando, erro e conteúdo já existem e não mudam. Toque repetido: `toggleOption` ignora o toque além
do limite (`selection.ts:19`), igual à A2. Telas pequenas: frase de duas linhas no iPhone SE é o risco visual,
medido no `/test` (QV-T1).

Direção visual: sem mudança de layout, então a skill `brainstorming` não se aplica. O padrão de frase segue a
referência só no estilo (primeira pessoa, uma ideia por opção).

#### 5.4 i18n e acessibilidade

O `accessibilityLabel` de cada opção já é o rótulo (`ChoiceList.tsx:53`), e o selo de ordem usa
`questionnaire.rankA11y`. A frase nova vira o nome lido pelo VoiceOver sem código novo.

### 6. Saúde, notificações e privacidade

N/A. Nada lê nem escreve no Apple Health. As notificações não dependem das perguntas alteradas.

### 7. Testes

| Nível | Arquivo | O que prova |
| --- | --- | --- |
| Motor | `src/engine/__tests__/answersUpgrade.test.ts` (novo) | QV-R13 |
| Motor | `questionnaire.test.ts` | QV-R2, QV-R5, QV-R8, B4 com as opções novas |
| Motor | `questionnaireFlow.test.ts` | toque em C2 "Nada", terceiro toque em B1 |
| Motor | `profile.test.ts` | QV-R3, QV-R6 |
| Motor | `catalog.test.ts` | QV-R7, QV-R12 |
| Motor | `planner.test.ts` | QV-R4, QV-R9, QV-R10, QV-R11 e a regressão "sem resposta de área" |
| Dados | `AnswersRepository.test.ts` | linha da versão 1 lida como versão 2 e aceita por `deriveSignals`; rascunho da versão 1 descartado (caso explícito com versão 1, além do atual com `VERSION + 1`) |
| Dados | `BackupRepository.test.ts` | backup com `questionnaire_version: 1` e payload escalar importa, e `getLatest` devolve listas |
| Feature | `src/features/onboarding/__tests__/questionHint.test.ts` (novo) | a dica de cada tipo de pergunta |
| i18n | `parity.test.ts`, `engineKeys.test.ts` (existentes) | paridade e texto para as opções novas de B4 |

Casos de referência: as fixtures `life-reset-run-1/2` ainda não existem (`docs/PENDING.md:37-45`); não há o que
atualizar. Quando forem criadas, as respostas de B1, C1, D1, F1 e H1 entram como listas.

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, `pnpm web`, `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical` salvo
indicação.

| # | Fluxo | Como produzir | Esperado |
| --- | --- | --- | --- |
| QV-T1 | Frases nas opções | Questionário do zero, áreas Saúde, Mental e Disciplina | Toda opção de A1, B1, B3, C1, C2, D2, S1 a S6, S8 a S10 aparece como frase; frase de duas linhas cabe no iPhone SE sem cortar nem sobrepor o selo; B2 e S11 com os rótulos de hoje |
| QV-T2 | B1 até 2 | Saúde em A2 | Dica "Até 2, a mais importante primeiro"; selos 1 e 2; o terceiro toque não marca; desmarcar libera |
| QV-T3 | C2 com "Nada" | Mental em A2 | Marcar duas opções; tocar em "Não faço nada em especial" limpa as outras; tocar outra depois tira "Nada" |
| QV-T4 | D1 em ordem | Disciplina em A2; D1 pornografia e álcool; S8 máximo, S9 60 min ou mais, S6 já disciplinado (dose alta, sem corte) | Selos 1 e 2 em D1; no plano se–então, "Sem pornografia" e "Sem álcool" |
| QV-T5 | B4 nova | Saúde como área 1, B2 Iniciante, B4 "Mobilidade limitada", B5 Nenhum | Plano e alternativas da revisão sem "Caminhada ou corrida", "Flexões" e "Abdominais" |
| QV-T6 | Quest preferida | Só Carreira em A2, F1 "Quero ler mais" | "Ler" entra no plano no passo de foco ou de área |
| QV-T7 | Programa da versão 1 | No console, `port.stage({ name, text })` com um backup de `questionnaire_version: 1`, payload com B1, C2, D1 e F1 escalares e início do programa 8 dias antes de hoje (receita em `docs/features/backup-settings/develop/handoff.md:220-224`); Ajustes → Importar | A Hoje abre; a revisão da semana 1 aparece, é concluída e grava sem erro |
| QV-T8 | Rascunho da versão 1 | No console do banco, inserir `answers` com `is_draft = 1`, `questionnaire_version = 1`, sem programa; recarregar | O app abre nas boas-vindas ou na primeira pergunta, sem erro, e o rascunho é sobrescrito ao responder |
| QV-T9 | Troca de idioma numa pergunta em frase | Com a `onboarding-language-toggle` entregue: em B1 com duas respostas, trocar o idioma | Mesma pergunta em en, as duas respostas marcadas na mesma ordem |
| QV-T10 | Leitor de tela | Inspecionar o `aria-label` das opções de D1 marcadas | "<frase>, prioridade 1" |

Só no iPhone (🔒, roteiro manual): frase de duas linhas com o tamanho de texto maior do iOS; VoiceOver lendo a frase
inteira.

### 9. Critérios de aceite (resumo para o `/test`)

- O mesmo conjunto de respostas da versão 1, convertido, gera o mesmo plano que gerava antes, exceto quando B1, C1,
  F1 ou H1 apontam uma quest preferida diferente da escolhida pela pontuação (efeito esperado da fatia 3).
- Com Disciplina em A2, D1 `["porn", "alcohol"]` põe `no_porn` e `no_alcohol` no passo 5. D1 `["social_media",
  "alcohol"]` põe só `no_alcohol` no passo 5, porque `social_media` já é base (`select.ts:70-72`).
- D1 com 3 vícios dá −15 no Drive; com 4, continua −15.
- C2 `["phone", "substances"]` dá −10 em Mind, não −20. C2 `["nothing", "phone"]` lança `INVALID_ANSWERS`
  (`exclusive_combined`).
- B4 `["limited_mobility"]`, `["pregnancy_postpartum"]` ou `["other_limitation"]` tira `walk_run`, `push_ups` e
  `sit_ups`; `strength_training` com academia e `cycling` com bicicleta continuam elegíveis.
- B1 com 3 respostas lança `INVALID_ANSWERS` (`too_many`).
- Uma linha da versão 1 com `D1: "smoking"` é lida como `D1: ["smoking"]`; a revisão semanal do programa em curso
  fecha sem erro.

---

## Etapa 2: blueprint técnico

### 10.1 Árvore de arquivos

```
src/engine/
  questionnaire/options.ts        ← 3 restrições novas, NO_COPING
  questionnaire/questions.ts      ← versão 2; B1, C1, C2, D1, F1, H1 múltiplas
  questionnaire/signals.ts        ← sinais em lista
  questionnaire/upgrade.ts        ← NOVO: ANSWERS_UPGRADES, upgradeAnswers
  questionnaire/index.ts          ← export * from "./upgrade"
  types.ts                        ← Answers e QuestionnaireSignals
  errors.ts                       ← motivo unknown_version
  constants.ts                    ← MAX_AREA_FOCUS_ANSWERS, PREFERRED_QUESTS_BY_*
  profile/pillars.ts              ← C2 com .some
  catalog/quests.ts               ← GENERAL_LIMITATIONS no excludeIf de 3 quests
  planner/preferred.ts            ← NOVO: preferredQuests
  planner/select.ts               ← pickBest com a preferida
  planner/index.ts                ← export { preferredQuests }
  __tests__/answersUpgrade.test.ts  ← NOVO
  __tests__/{questionnaire,questionnaireFlow,profile,catalog,planner,planEdit}.test.ts
  __tests__/fixtures/builders.ts
src/data/
  mappers/answersMapper.ts        ← upgradeAnswers na leitura
  __tests__/{AnswersRepository,BackupRepository,OnboardingRepository,ProfileRepository,ProgramRepository}.test.ts
src/features/onboarding/
  questionOptions.ts              ← questionHint
  __tests__/questionHint.test.ts  ← NOVO
app/(onboarding)/questions.tsx    ← dica por questionHint
src/i18n/pt-BR.ts, en.ts          ← opções em frase, títulos de B1 e D1, B4 novas, questionnaire.hints, sai onboarding.A2.hint
docs/SCREENS.md                   ← linha Question
```

### 10.2 Constantes novas

```ts
// src/engine/constants.ts (ao lado de MAX_AREAS)
export const MAX_AREA_FOCUS_ANSWERS = 2; // provisória: B1, C1, F1 e H1, até a aprovação do PRODUCT-SPEC

// provisórias: quest preferida por resposta de área, candidatas em ordem
export const PREFERRED_QUESTS_BY_HEALTH_GOAL: Readonly<Record<HealthGoal, readonly QuestId[]>> = {
  lose_weight: ["post_meal_walk"],
  gain_strength: ["strength_training", "push_ups"],
  conditioning: ["walk_run"],
  energy_sleep: ["stretching"],
  appearance: ["push_ups"],
};
export const PREFERRED_QUESTS_BY_MIND_ISSUE: Readonly<Record<MindIssue, readonly QuestId[]>> = {
  anxiety: ["breathing"],
  stress: ["meditate"],
  sadness: ["journal"],
  loneliness: ["journal"],
  anger: ["breathing"],
};
export const PREFERRED_QUESTS_BY_WORK_FOCUS: Readonly<Record<WorkFocus, readonly QuestId[]>> = {
  concentration: ["focus_block"],
  organization: ["plan_day"],
  read_more: ["reading"],
  learn_new: ["study"],
};
export const PREFERRED_QUESTS_BY_PURPOSE_FOCUS: Readonly<Record<PurposeFocus, readonly QuestId[]>> = {
  faith: ["gratitude"],
  helping_others: ["kindness"],
  building: ["values_review"],
  family: ["gratitude"],
  still_discovering: ["values_review"],
};
```

Correspondência com a tabela da spec (ids do PRODUCT-SPEC → ids do código): `caminhada_refeicao` →
`post_meal_walk`, `forca` → `strength_training`, `flexoes` → `push_ups`, `corrida` → `walk_run`, `alongar` →
`stretching`, `respirar` → `breathing`, `meditar` → `meditate`, `diario` → `journal`, `foco` → `focus_block`,
`planejar` → `plan_day`, `leitura` → `reading`, `estudo` → `study`, `gratidao` → `gratitude`, `ajudar` →
`kindness`, `proposito` → `values_review`.

```ts
// src/engine/catalog/quests.ts
// Limitations without a specific joint: impact and floor exercises are left out as a precaution.
const GENERAL_LIMITATIONS: readonly Restriction[] = ["limited_mobility", "pregnancy_postpartum", "other_limitation"];
// push_ups:  excludeIf: ["shoulder", ...GENERAL_LIMITATIONS]
// sit_ups:   excludeIf: ["back", ...GENERAL_LIMITATIONS]
// walk_run:  excludeIf: ["knee", "ankle", "hip", "joints", "heart_breathing", ...GENERAL_LIMITATIONS]
```

### 10.3 Perguntas

```ts
// src/engine/questionnaire/questions.ts
const areaFocus = { kind: "multiple", minSelections: 1, maxSelections: MAX_AREA_FOCUS_ANSWERS, ordered: true } as const;

{ id: "B1", block: "health", ...areaFocus, options: HEALTH_GOALS, visibleWhen: healthArea },
{ id: "C1", block: "mental", ...areaFocus, options: MIND_ISSUES, visibleWhen: mentalArea },
{ id: "C2", block: "mental", kind: "multiple", options: COPING, minSelections: 1, exclusiveOption: NO_COPING, visibleWhen: mentalArea },
{ id: "D1", block: "discipline", kind: "multiple", options: VICES, minSelections: 1, ordered: true, visibleWhen: disciplineArea },
{ id: "F1", block: "work", ...areaFocus, options: WORK_FOCUSES, visibleWhen: { kind: "areaSelected", anyOf: ["career", "study"] } },
{ id: "H1", block: "purpose", ...areaFocus, options: PURPOSE_FOCUSES, visibleWhen: { kind: "areaSelected", anyOf: ["purpose"] } },
// B4: options: [...RESTRICTIONS, NONE_OPTION] (lista maior, mesma definição)
```

`validateMultiple` (`validate.ts:10`) e `toggleOption` (`selection.ts:8`) já tratam `exclusiveOption` como
string; só o tipo muda.

### 10.4 Sinais e pilares

```diff
// src/engine/questionnaire/signals.ts
-  const vices = areas.includes("discipline") ? [required(answers.D1, "D1")] : withoutNone(answers.V1);
+  const vices = areas.includes("discipline") ? [...required(answers.D1, "D1")] : withoutNone(answers.V1);
...
-    healthGoal: answers.B1 ?? null,
+    healthGoals: answers.B1 ?? [],
-    mindIssue: answers.C1 ?? null,
-    coping: answers.C2 ?? null,
+    mindIssues: answers.C1 ?? [],
+    coping: answers.C2 ?? [],
...
-    workFocus: answers.F1 ?? null,
+    workFocuses: answers.F1 ?? [],
...
-    purposeFocus: answers.H1 ?? null,
+    purposeFocuses: answers.H1 ?? [],

// src/engine/profile/pillars.ts:85
-  if (signals.coping && PENALIZED_COPING.includes(signals.coping)) deltas.mind += MIND_PENALTY_FOR_COPING;
+  if (signals.coping.some((coping) => PENALIZED_COPING.includes(coping))) deltas.mind += MIND_PENALTY_FOR_COPING;
```

### 10.5 Subida de versão e planner

```ts
// src/engine/questionnaire/upgrade.ts
const BECAME_MULTIPLE_IN_V2: readonly QuestionId[] = ["B1", "C1", "C2", "D1", "F1", "H1"];

function wrapSingleAnswers(answers: Readonly<Record<string, unknown>>, ids: readonly QuestionId[]) {
  const upgraded: Record<string, unknown> = { ...answers };
  for (const id of ids) if (typeof upgraded[id] === "string") upgraded[id] = [upgraded[id]];
  return upgraded;
}

export const ANSWERS_UPGRADES: Readonly<Record<number, AnswersUpgrade>> = {
  1: (answers) => wrapSingleAnswers(answers, BECAME_MULTIPLE_IN_V2),
};

export function upgradeAnswers(answers, fromVersion) {
  let upgraded = { ...answers };
  for (let version = fromVersion; version < QUESTIONNAIRE_VERSION; version += 1) {
    const step = ANSWERS_UPGRADES[version];
    if (!step) throw new EngineError("INVALID_ANSWERS", { reason: "unknown_version" });
    upgraded = step(upgraded);
  }
  return upgraded as Answers;
}
```

```ts
// src/engine/planner/preferred.ts
export function preferredQuests(signals: QuestionnaireSignals, eligible: readonly Quest[]): readonly QuestId[] {
  const candidateLists = [
    ...signals.healthGoals.map((goal) => PREFERRED_QUESTS_BY_HEALTH_GOAL[goal]),
    ...signals.mindIssues.map((issue) => PREFERRED_QUESTS_BY_MIND_ISSUE[issue]),
    ...signals.workFocuses.map((focus) => PREFERRED_QUESTS_BY_WORK_FOCUS[focus]),
    ...signals.purposeFocuses.map((focus) => PREFERRED_QUESTS_BY_PURPOSE_FOCUS[focus]),
  ];
  const preferred: QuestId[] = [];
  for (const candidates of candidateLists) {
    const pick = candidates.find((id) => eligible.some((quest) => quest.id === id) && !preferred.includes(id));
    if (pick) preferred.push(pick);
  }
  return preferred;
}
```

Cada pilar recebe preferidas de uma pergunta só (B1 → Body, C1 → Mind, F1 → Drive, H1 → Purpose), então juntar as
listas não mistura a ordem entre perguntas.

```diff
// src/engine/planner/select.ts
+  const preferred = preferredQuests(signals, eligible);
   const pickBest = (pillar: Pillar, step: "focus" | "area") => {
+    const isCandidate = (quest: Quest) =>
+      quest.pillar === pillar && !isSelected(quest.id) && !STEP_RESTRICTED_QUESTS.includes(quest.id);
+    const favorite = preferred.map(questById).find(isCandidate);
+    if (favorite) {
+      selected.push({ questId: favorite.id, step, score: score(favorite) });
+      return;
+    }
     let best: { quest: Quest; score: number } | null = null;
     for (const quest of eligible) {
-      if (quest.pillar !== pillar || isSelected(quest.id) || STEP_RESTRICTED_QUESTS.includes(quest.id))
-        continue;
+      if (!isCandidate(quest)) continue;
```

A preferida guarda a própria pontuação como `score`, e o corte do passo 6 continua decidindo por ela (QV-Q9).

### 10.6 Dados, feature e tela

```diff
// src/data/mappers/answersMapper.ts
+import { upgradeAnswers } from "@/engine/questionnaire";
 export function rowToStoredAnswers(row: AnswersRow): StoredAnswers {
   return {
     id: row.id,
     questionnaireVersion: row.questionnaire_version,
-    answers: JSON.parse(row.payload) as Answers,
+    answers: upgradeAnswers(JSON.parse(row.payload), row.questionnaire_version),
     createdAt: row.created_at,
   };
 }
```

`getDraft` continua comparando a versão antes de chamar o mapper (`AnswersRepository.ts:42`), então o rascunho da
versão 1 segue descartado. `src/data` já importa de `src/engine` (`AnswersRepository.ts:1`, `backup/schema.ts:1`);
a direção é a permitida pelo `AGENTS.md` § Camadas.

```ts
// src/features/onboarding/questionOptions.ts
/** Hint under the title: how many answers and whether their order counts. Null for single choice and scale. */
export function questionHint(t: TFunction, question: Question): string | null {
  if (question.kind !== "multiple") return null;
  if (question.ordered && question.maxSelections !== undefined) {
    return t("questionnaire.hints.orderedUpTo", { max: question.maxSelections });
  }
  if (question.ordered) return t("questionnaire.hints.ordered");
  return t("questionnaire.multipleHint");
}
```

```diff
// app/(onboarding)/questions.tsx (:99-103)
-      {question.id === "A2" ? (
-        <AppText tone="muted">{t("onboarding.A2.hint")}</AppText>
-      ) : question.kind === "multiple" ? (
-        <AppText tone="muted">{t("questionnaire.multipleHint")}</AppText>
-      ) : null}
+      {hint ? <AppText tone="muted">{hint}</AppText> : null}
// com `const hint = questionHint(t, question);` junto de `counter`
```

A A2 passa a mostrar "Até 3, a mais importante primeiro" em vez de "Até 3, em ordem" (QV-D4), e a chave
`onboarding.A2.hint` sai dos dois dicionários.

`docs/SCREENS.md`, linha `Question`: spec "onboarding-questionnaire → onboarding-language-toggle, questionnaire-v2"
(sem "(propostas)" para esta) e conteúdo "Progresso, opções em frase; até 3 escolhas em ordem (A2), até 2 em B1,
C1, F1 e H1, várias em ordem em D1". Editar depois da `onboarding-language-toggle` entrar, que mexe na mesma linha.

### 10.7 i18n

Chaves novas (mesma árvore nos dois idiomas):

```
questionnaire.hints.ordered       "Uma ou mais, a mais importante primeiro" / "One or more, most important first"
questionnaire.hints.orderedUpTo   "Até {{max}}, a mais importante primeiro" / "Up to {{max}}, most important first"
onboarding.B4.options.limited_mobility
onboarding.B4.options.pregnancy_postpartum
onboarding.B4.options.other_limitation
```

Chave removida: `onboarding.A2.hint`.

Texto de cada opção. Ficam como estão: A2 (nomes de área), B2 (fica para a `engine-baseline-frequency`), B5
(equipamento) e S11 (os rótulos também nomeiam a âncora em `app/(onboarding)/if-then.tsx:63` e
`src/features/reminders/AnchorTimeList.tsx:31`, onde uma frase não cabe). B4, D1 e V1 nomeiam uma coisa (parte do
corpo, hábito) e ganham rótulo mais claro, sem primeira pessoa. As demais viram frase na primeira pessoa (QV-Q3).

| Pergunta · id | pt-BR | en |
| --- | --- | --- |
| A1 · satisfied | Gosto da vida que tenho hoje | I like the life I have today |
| A1 · improving | Vai bem, mas quero evoluir | It's going well, but I want to grow |
| A1 · neutral | Nem bem nem mal, vou levando | Neither good nor bad, just getting by |
| A1 · sad | Ando triste na maior parte dos dias | I feel down most days |
| A1 · rock_bottom | Cheguei no meu pior momento | I've hit my lowest point |
| B1 · título | Quais são seus objetivos de saúde? | What are your health goals? |
| B1 · lose_weight | Quero perder peso | I want to lose weight |
| B1 · gain_strength | Quero ganhar força e músculo | I want to gain strength and muscle |
| B1 · conditioning | Quero ter mais fôlego e resistência | I want more stamina and endurance |
| B1 · energy_sleep | Quero mais energia no dia e um sono melhor | I want more energy during the day and better sleep |
| B1 · appearance | Quero me sentir bem com o meu corpo | I want to feel good about my body |
| B3 · no_time | Não encontro tempo na rotina | I can't find time in my routine |
| B3 · no_motivation | Falta vontade de começar | I lack the will to get started |
| B3 · dont_know_how | Não sei por onde começar | I don't know where to begin |
| B3 · give_up_fast | Começo bem, mas largo em poucos dias | I start well, but drop it within a few days |
| B3 · injury | Tenho uma lesão ou um problema de saúde | I have an injury or a health problem |
| B4 · knee | Joelho (dor ou lesão) | Knee (pain or injury) |
| B4 · ankle | Tornozelo ou pé | Ankle or foot |
| B4 · hip | Quadril ou perna | Hip or leg |
| B4 · back | Costas | Back |
| B4 · shoulder | Ombro | Shoulder |
| B4 · joints | Dor nas articulações ou artrite | Joint pain or arthritis |
| B4 · heart_breathing | Problema no coração ou na respiração | Heart or breathing problem |
| B4 · limited_mobility | Mobilidade limitada | Limited mobility |
| B4 · pregnancy_postpartum | Gravidez ou pós-parto | Pregnancy or postpartum |
| B4 · other_limitation | Outra limitação física | Another physical limitation |
| B4 · none | Nenhuma delas | None of these |
| C1 · anxiety | Fico ansioso, com a cabeça acelerada | I get anxious and my mind races |
| C1 · stress | Vivo estressado e esgotado | I'm stressed and worn out |
| C1 · sadness | Ando desanimado e triste | I've been feeling low and sad |
| C1 · loneliness | Me sinto sozinho e isolado | I feel lonely and cut off |
| C1 · anger | Me irrito fácil e perco a paciência | I get irritated easily and lose my patience |
| C2 · nothing | Não faço nada em especial | I don't do anything in particular |
| C2 · phone | Me distraio no celular e nas redes | I distract myself with my phone and social media |
| C2 · exercise | Me mexo: treino, caminho ou pratico esporte | I move: I work out, walk or play a sport |
| C2 · talking | Converso com alguém | I talk to someone |
| C2 · substances | Bebo, fumo ou uso outra substância | I drink, smoke or use another substance |
| D1 · título | Quais maus hábitos mais te atrapalham? | Which bad habits get in your way the most? |
| D1/V1 · social_media | Redes sociais e celular | Social media and phone |
| D1/V1 · porn | Pornografia | Pornography |
| D1/V1 · smoking | Cigarro ou vape | Cigarettes or vaping |
| D1/V1 · gaming | Jogos e videogame | Video games |
| D1/V1 · junk_food | Fast-food e besteiras | Fast food and junk snacks |
| D1/V1 · alcohol | Álcool | Alcohol |
| D1/V1 · procrastination | Procrastinação: deixar tudo para depois | Procrastination: leaving everything for later |
| V1 · none | Nenhum deles | None of these |
| D2 · stress | Quando estou estressado | When I'm stressed |
| D2 · boredom | Quando estou entediado | When I'm bored |
| D2 · alone | Quando fico sozinho | When I'm on my own |
| D2 · late_night | Tarde da noite | Late at night |
| D2 · social_pressure | Quando as pessoas em volta estão fazendo | When the people around me are doing it |
| E1 · surviving | Estou tentando passar por cada dia | I'm trying to get through each day |
| E1 · stabilizing | Estou começando a me equilibrar | I'm starting to find my balance |
| E1 · ready_to_rebuild | Estou pronto para reconstruir | I'm ready to rebuild |
| E1 · looking_ahead | O pior passou, olho para a frente | The worst is over, I'm looking ahead |
| E2 · structure | Uma rotina que organize meus dias | A routine to organize my days |
| E2 · process_emotions | Entender e lidar com o que sinto | To understand and deal with what I feel |
| E2 · basic_health | Cuidar do básico: comer, dormir, me mexer | To cover the basics: eat, sleep, move |
| E2 · purpose | Um motivo para seguir em frente | A reason to keep going |
| E2 · support | Alguém que me acompanhe e me cobre | Someone to walk with me and keep me on track |
| F1 · concentration | Quero me concentrar sem me distrair | I want to focus without getting distracted |
| F1 · organization | Quero organizar melhor o meu dia | I want to organize my day better |
| F1 · read_more | Quero ler mais | I want to read more |
| F1 · learn_new | Quero aprender algo novo | I want to learn something new |
| G1 · family_friends | Quero falar mais com família e amigos | I want to talk more with family and friends |
| G1 · meet_people | Quero conhecer gente nova | I want to meet new people |
| G1 · partner | Quero cuidar da minha relação a dois | I want to look after my relationship |
| H1 · faith | Minha fé ou espiritualidade | My faith or spirituality |
| H1 · helping_others | Ajudar outras pessoas | Helping other people |
| H1 · building | Construir algo meu | Building something of my own |
| H1 · family | Minha família | My family |
| H1 · still_discovering | Ainda estou descobrindo | I'm still figuring it out |
| S1 · good | Durmo bem e acordo com disposição | I sleep well and wake up full of energy |
| S1 · ok | Durmo razoável, dá para melhorar | I sleep fairly well, there's room to improve |
| S1 · poor | Durmo mal com frequência | I often sleep badly |
| S1 · irregular | Cada dia durmo num horário | I go to sleep at a different time every day |
| S2 · wake_earlier | Quero acordar mais cedo | I want to wake up earlier |
| S2 · sleep_more | Quero dormir mais horas | I want to sleep more hours |
| S2 · no | Agora não, prefiro focar em outra coisa | Not now, I'd rather focus on something else |
| S3 · between_5_6 | Entre 5 e 6 da manhã | Between 5 and 6 a.m. |
| S3 · between_6_7 | Entre 6 e 7 da manhã | Between 6 and 7 a.m. |
| S3 · between_7_8 | Entre 7 e 8 da manhã | Between 7 and 8 a.m. |
| S3 · after_8 | Às 8 ou mais tarde | At 8 a.m. or later |
| S4 · healthy | Como bem na maioria dos dias | I eat well most days |
| S4 · inconsistent | Tento comer bem, mas não consigo manter | I try to eat well, but I can't keep it up |
| S4 · convenience | Como mais o que é rápido e prático | I mostly eat whatever is quick and easy |
| S4 · not_thinking | Nem penso no que como | I don't really think about what I eat |
| S5 · very | Todo dia é parecido | Every day is about the same |
| S5 · mostly | Quase sempre iguais, com uns imprevistos | Mostly the same, with a few surprises |
| S5 · weekly_changes | Mudam de uma semana para a outra | They change from one week to the next |
| S5 · shifts | Trabalho em turnos ou à noite | I work shifts or nights |
| S5 · chaotic | Estão um caos agora | Right now they're chaos |
| S6 · stuck_on_basics | Travo até nos hábitos básicos | I get stuck even on basic habits |
| S6 · need_structure | Dou conta do básico, mas preciso de estrutura | I handle the basics, but I need structure |
| S6 · disciplined | Já sou disciplinado e quero um método melhor | I'm already disciplined and want a better method |
| S6 · high_performance | Quero render no meu máximo | I want to perform at my very best |
| S8 · light | Vá devagar comigo | Go easy on me |
| S8 · gradual | Quero subir aos poucos | I want to build up little by little |
| S8 · hard | Pode puxar, eu aguento | Bring it on, I can take it |
| S8 · max | Quero o máximo | I want the maximum |
| S9 · min_15 | Uns 15 minutos | About 15 minutes |
| S9 · min_30 | Uns 30 minutos | About 30 minutes |
| S9 · min_45 | Uns 45 minutos | About 45 minutes |
| S9 · min_60_plus | Uma hora ou mais | An hour or more |
| S10 · morning | De manhã | In the morning |
| S10 · afternoon | À tarde | In the afternoon |
| S10 · evening | À noite | In the evening |
| S10 · any | Tanto faz para mim | Any time works for me |

Os textos de S6 seguem a regra de cada opção: "Travo até nos hábitos básicos" continua sendo o nível que dá −15 no
Drive e o tipo Starter; "Quero render no meu máximo" continua sendo o "alta performance" do tipo Striver
(`PRODUCT-SPEC.md` § Perfil). Os de S8 seguem a ordem de dose 1 a 4, e os de S9 os minutos de
`DAILY_MINUTES_BY_OPTION`.

### 10.8 Ordem de implementação e de commit

1. `engine`: opções, perguntas, tipos, erros, `upgrade.ts`, sinais, pilares, catálogo, constantes, `preferred.ts`,
   `select.ts`, testes e builders. Sugestão de commits: (a) D1, C2, B4 e versão 2 com a subida e os testes;
   (b) quest preferida nos passos 3 e 4 com os testes.
2. `data`: `answersMapper.ts` e os testes de repositório e backup.
3. `health`: N/A.
4. `ui`: N/A.
5. `app`: `questionHint`, o teste dela e `questions.tsx`.
6. `i18n`: as duas árvores; rodar `/i18n-sync`.
7. `docs`: `SCREENS.md`. Depois `docs(features): questionnaire-v2`.

`pnpm gates` no fim.

### 10.9 Pós-entrega (pendências manuais para o `docs/PENDING.md`)

| # | Pendência | Quando |
| --- | --- | --- |
| QV-P1 | Se estiver com o questionário pela metade, termine antes de abrir a versão nova: o rascunho da versão 1 é descartado e o questionário recomeça | antes de abrir a versão com a `questionnaire-v2` |
| QV-P2 | Não refazer o questionário entre a entrega desta spec e a da `engine-baseline-frequency`. Uma resposta gravada na versão 2 com o B2 antigo obriga a `engine-baseline-frequency` a criar a versão 3 | entre as duas entregas |
| QV-P3 | Conferir no iPhone, com o tamanho de texto maior do iOS, que as opções de duas linhas não cortam (🔒) | depois de abrir no Expo Go |
| QV-P4 | Opcional: refazer o questionário para marcar mais de um mau hábito e as respostas de área. O plano em andamento não muda sozinho | quando quiser, depois da `engine-baseline-frequency` |

Não precisa de backup antes: não há migration e a leitura da versão 1 não reescreve nada. Reverter o commit basta;
nenhum dado fica órfão, porque a versão 2 só é gravada quando o questionário é refeito (e aí o app antigo recusaria a
linha, ver §2.3).

---

## Decisões tomadas neste plano

| # | Decisão | Por quê |
| --- | --- | --- |
| QV-D1 | Converter a versão 1 na leitura (`rowToStoredAnswers`), sem migration | O schema não muda; a conversão é pura e testável no motor; backups antigos continuam valendo sem passo em `BACKUP_UPGRADES`. Menor raio de impacto |
| QV-D2 | Campos de sinal renomeados para o plural (`healthGoals`, `mindIssues`, `workFocuses`, `purposeFocuses`) | O `typecheck` aponta todo uso do valor antigo; o nome diz que é lista |
| QV-D3 | `exclusiveOption` aceita `NO_COPING` além de `none`; o id "nothing" de C2 fica | Trocar o id quebraria as respostas gravadas sem ganho |
| QV-D4 | A dica sai do tipo da pergunta (`questionHint`), e a A2 passa a "Até 3, a mais importante primeiro" | Uma regra para A2, B1, C1, F1, H1 e D1, sem `if` por id na tela |
| QV-D5 | A preferida é aplicada só nos passos 3 e 4 | É o que a spec pede; alternativas e sugestões da revisão ficam pela pontuação |
| QV-D6 | B2 não é tocado | Decisão de entrada; a `engine-baseline-frequency` reescreve a pergunta |

## Perguntas em aberto

Cada item traz a opção adotada para o ciclo seguir sem parar.

- **QV-Q1. Aprovar o texto proposto ao `PRODUCT-SPEC.md`?** São os itens 1 a 5 da spec (§ Texto proposto): tabela do
  questionário com B4, C2 e D1 novos; linha "C2: celular ou substâncias entre as respostas: −10, uma vez" no § Perfil;
  frase "Mobilidade limitada, gravidez ou pós-parto e outra limitação física tiram corrida, flexões e abdominais" no
  § Catálogo › Filtros; frase sobre as opções em frase antes da tabela; passos 3 e 4 com a quest preferida, a tabela
  de quests preferidas e "(até 2)" em B1, C1, F1 e H1. Opções: aprovar como está, aprovar com outra tabela, recusar a
  fatia 3. **Adotada:** implementar como provisório, com as constantes `MAX_AREA_FOCUS_ANSWERS`,
  `PREFERRED_QUESTS_BY_*` e `GENERAL_LIMITATIONS` marcadas como provisórias. Por quê: o usuário já decidiu que a fatia
  3 e as limitações entram; só o texto do PRODUCT-SPEC fica para ele aplicar.
- **QV-Q2. A tabela de quests preferidas da spec vale como está?** A spec a marca "a confirmar". Pontos discutíveis:
  "Aparência" → flexões; "Energia e sono" → alongamento (e não uma quest de sono, que é só do passo 2); "Família" →
  gratidões (e não `reach_out`, que é Connection, fora do pilar Purpose). **Adotada:** a tabela da spec, com
  "Ganhar força" → força com academia ou flexões sem. Por quê: é a única proposta escrita, e cada quest é do pilar da
  área (QV-R12).
- **QV-Q3. Quais opções viram frase?** A spec diz "toda opção". **Adotada:** viram frase na primeira pessoa as
  opções que são estado, nível ou preferência; B4, D1 e V1 ganham rótulo mais claro sem primeira pessoa; A2, B5 e S11
  ficam como estão; B2 fica para a `engine-baseline-frequency`. Por quê: S11 também nomeia a âncora no plano e nos
  lembretes, onde uma frase não cabe; A2, B5 e S11 já nomeiam coisas sem ambiguidade; e a referência também usa nomes
  nessas perguntas.
- **QV-Q4. Uma versão para as duas specs: e se a v2 for usada antes da `engine-baseline-frequency`?** **Adotada:** uma
  versão (2), com a `engine-baseline-frequency` acrescentando a conversão de B2 dentro do passo 1 de
  `ANSWERS_UPGRADES`. Se alguma resposta for gravada na versão 2 antes disso, ela cria a versão 3. Por quê: decisão de
  entrada; a pendência QV-P2 evita o caso.
- **QV-Q5. G1, E1 e E2 continuam sem regra?** **Adotada:** manter, de escolha única. Por quê: recomendação da spec;
  cortar muda o número de perguntas do PRODUCT-SPEC.
- **QV-Q6. D1 tem limite de respostas?** **Adotada:** sem limite, como V1. Por quê: recomendação da spec; o passo 5
  já usa só as 2 primeiras quests.
- **QV-Q7. V1 também mostra o selo de ordem?** D1 passa a mostrar (`ordered: true`); V1 guarda a ordem de toque mas
  não mostra selo. **Adotada:** não mexer em V1. Por quê: a spec não pede; mostrar o selo em V1 é uma linha
  (`ordered: true`) se o usuário quiser a mesma leitura nas duas.
- **QV-Q8. A quest preferida pode sair no corte do passo 6?** **Adotada:** sim, o corte segue a pontuação para
  todas. Por quê: a spec só muda os passos 3 e 4; proteger a preferida no corte seria outra regra sem origem.

---

## Pós-entrega

Ver §10.9. O `/review` copia QV-P1 a QV-P4 para o `docs/PENDING.md`.
