# Plano: movimento garantido para quem é sedentário

Spec de origem: [`specs/exercise-baseline.md`](../../../../specs/exercise-baseline.md) (status `approved`,
2026-11-16). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. A spec já fechou as duas
decisões de produto (a vaga é `post_meal_walk`, ou `stretching` com joelho ou quadril; o Starter mantém o −1).
O que ela não fecha está em "Decisões adotadas sem perguntar" e, quando a dúvida é real, em "Perguntas em
aberto", com a opção adotada.

A base deste plano é o código em disco, que já traz a feature `health-no-simulated-data` (ainda sem commit;
snapshot `after-health-no-simulated-data`). As linhas citadas valem para esse estado.

Prefixos: `EB-D` decisão, `EB-R` regra, `EB-T` fluxo do `/test`, `EB-P` pendência manual, `EB-Q` pergunta.

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Quem responde que não se exercita pode sair com um plano sem nenhuma quest de movimento. Esta fatia
pergunta o nível de atividade (B2) a todo mundo, reserva uma vaga de movimento protegida do corte para quem
respondeu "Nenhum" e tira da conta do bônus de atributo novo os atributos da base universal.

**Por que o plano saía sem movimento hoje** (medido com o motor atual, caso reproduzido da spec):

- B2 só aparece com Saúde em A2 (`src/engine/questionnaire/questions.ts:100`, `visibleWhen: healthArea`). Sem
  Saúde, `signals.trainingDays` fica `null` e o app nunca sabe que a pessoa é sedentária.
- Com Saúde e B2 = Nenhum, o tipo vira Starter (`src/engine/profile/resetType.ts:12`), a dose cai um nível
  (`src/engine/constants.ts:117`) e o limite fica em 4 quests (`constants.ts:125`). Base e sono ocupam 3 vagas
  e nunca saem (`src/engine/planner/select.ts:66` a `:70`, `:117`).
- O bônus de 0,2 por atributo novo (`src/engine/planner/score.ts:20`) usa `coveredAttributes`
  (`src/engine/planner/context.ts:65`), que conta água (CON, STR) e redes (FOC, DIS). Toda quest de Body treina
  STR com CON, DIS ou FOC, então nenhuma ganha o bônus e todas perdem no corte.

Resultado medido para Saúde, Mental e Disciplina, B2 Nenhum, S8 Leve, S6 Preciso de estrutura, S7 5, S2
Acordar mais cedo: foco Body, tipo Starter, dose 1, plano `water`, `social_media`, `wake_on_time`, `reading`.
É o plano descrito na spec.

**Objetivos (corte mínimo da spec):**

1. B2 ("Quantos dias por semana você se exercita hoje?") sai do bloco de saúde e entra no bloco base, para
   todos. Texto e opções ficam iguais.
2. Com B2 = Nenhum, o plano ganha uma vaga de movimento que não sai no corte: `post_meal_walk`; com joelho ou
   quadril em B4, `stretching`.
3. O bônus de atributo novo não conta os atributos da base universal.
4. O caso reproduzido sai com uma quest de movimento, com teste.
5. Sem Saúde em A2 e com B2 = Nenhum, o plano também sai com a vaga de movimento.

**Fora de escopo** (spec, "Fora do corte"):

- perguntas de modalidade, equipamento em casa e dados do corpo (B5 a B8 novos) e a quest de esteira:
  `exercise-modality-treadmill`. O ramo "esteira" da regra da vaga fica para ela (EB-D4);
- botão "adicionar quest" na revisão do plano;
- quest de natação.

**Corte mínimo usável no iPhone no dia seguinte:** refazer o questionário (ou instalar do zero) sem marcar
Saúde, responder "Nenhum" em B2 e ver "Caminhar depois de uma refeição" no plano.

**Camadas impactadas:** `engine` (questionário, upgrade das respostas, seleção, pontuação, tipos). `data` só
em testes (fixtures com B2). `health`, `ui`, `app` e `i18n` sem mudança de código: a tela `Question` é genérica
e segue a ordem de `QUESTIONS` (`app/(onboarding)/questions.tsx:102`, `src/features/onboarding/questionOptions.ts:9`),
e as chaves `onboarding.B2.*` já existem nos dois idiomas (`src/i18n/pt-BR.ts:706`, `src/i18n/en.ts:707`).
`docs` ganha uma linha no `SCREENS.md` e um item no `PENDING.md`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências.** `depends_on: []`. A spec disputa `src/engine/constants.ts` com a `weekly-availability`; quem
entrar depois resolve o conflito. A `exercise-modality-treadmill` depende desta. A `health-no-simulated-data`
(empilhada no working tree) tira `steps` do catálogo sem baseline medido (`context.ts:55`); sem Apple Health,
a vaga de movimento é o que cobre o sedentário.

**Muda regra do motor?** Sim, e o `PRODUCT-SPEC.md` já mudou antes do código (regras de 2026-11-16 em
§ Questionário, § Montagem do plano › Vaga de movimento e › Pontuação). Sobram dois textos atrasados no
PRODUCT-SPEC, levados para as perguntas (EB-Q4).

### 1.1 Fontes lidas

- `specs/exercise-baseline.md` inteira.
- `docs/PRODUCT-SPEC.md` § Questionário (tabela e parágrafo "B2 e B5 a B8 ficam no bloco base"), § Perfil
  (pilares, tipo de reset), § Montagem do plano (passos 1 a 8, Vaga de movimento, Pontuação, Nível de dose).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra, KB-3, KB-4 e KB-9.
- `AGENTS.md` § Motor; `docs/feature-analysis-guide.md`; `.claude/cycle-policy.md`; `.context/cycle-night.md`.
- `docs/features/health-no-simulated-data/STATE.md` e `analyze/plan.md` (estrutura e o que deixou).
- `specs/exercise-modality-treadmill.md` (para alinhar a ordem do bloco base com B5 a B8).
- Código: `src/engine/questionnaire/*`, `src/engine/planner/*`, `src/engine/profile/*`,
  `src/engine/progression/review.ts:157` a `:193`, `src/engine/catalog/*`, `src/data/repositories/AnswersRepository.ts`,
  `src/data/mappers/answersMapper.ts`, `src/data/backup/schema.ts:108`, `src/features/review/loadReviewInput.ts`,
  `src/features/onboarding/*`, `src/features/backup/useRedoQuestionnaire.ts`, testes do motor e dos dados.
- `docs/SCREENS.md` linha da `Question`. Não há artboard novo: a tela não muda de layout.

**Referências não lidas:** nenhuma. As fixtures `life-reset-run-1/2` não existem no repositório (pendência
"Transcrever as gravações 1 e 2" em `docs/PENDING.md`).

**Simulação.** Para medir o efeito antes de escrever o plano, apliquei as três mudanças numa cópia descartável
do repositório em `/tmp` e rodei a suíte. Os números e a lista de testes que mudam (seção 9.2) saem dessa
rodada. Nada foi escrito em `src/`.

### 2. Decisões adotadas sem perguntar

| ID | Decisão | Origem / porquê | Alternativa descartada |
|----|---------|-----------------|------------------------|
| EB-D1 | B2 vai para o começo do bloco base, logo antes de S1, com `block: "base"` e sem `visibleWhen`. | PRODUCT-SPEC § Questionário: o fluxograma põe a Base depois dos blocos por área, e o comentário de `questions.ts:87` manda seguir essa ordem. A `exercise-modality-treadmill` vai pôr B5 a B8 no mesmo bloco, e as perguntas de exercício ficam juntas. | Deixar B2 na posição atual (depois de B1), só sem condição. O fluxo de quem marca Saúde não mudaria, mas uma pergunta do bloco base ficaria no meio dos blocos condicionais, e para quem não marca Saúde ela apareceria logo depois de A2. |
| EB-D2 | `QUESTIONNAIRE_VERSION` sobe de 2 para 3, com um passo de upgrade 2 → 3. | Respostas gravadas na versão 2 sem Saúde não têm B2. Com B2 sempre visível, `validateAnswers` recusaria essas respostas (`validate.ts:56`), e a revisão semanal quebraria, porque `loadReviewInput.ts:56` rederiva os sinais das respostas gravadas. | Não subir a versão e tolerar B2 ausente na validação. Abriria uma exceção na regra "pergunta visível sem resposta é inválida" só por causa de dado antigo. |
| EB-D3 | O upgrade 2 → 3 preenche B2 ausente com `days_0` (provisório, EB-Q1). | É o único valor que deixa a revisão de um programa antigo idêntica: `currentTrainingDays` usa B2 só pelo número de dias (`training.ts:10` a `:11`), e `days_0` vale 0, o mesmo que `null` dava. Pilares e tipo de reset não são recalculados na revisão: vêm do perfil gravado (`loadReviewInput.ts:57`). A vaga de movimento só existe em `selectQuests`, que a revisão não chama. A linha do banco não é reescrita (`answersMapper.ts:22`); o valor existe só em memória. | `days_2_3`: neutro nos pilares, mas conta 2 dias de treino e mudaria a frequência das quests de treino sugeridas na revisão. |
| EB-D4 | O ramo "esteira" da regra (B5 com esteira e B7 com esteira ou caminhar) não entra. | A quest `treadmill`, a opção "esteira" de B5 e a pergunta B7 não existem (`options.ts:35`); são o corte da `exercise-modality-treadmill`. A spec diz que a esteira é dela. | Nenhuma: não há o que escolher sem a quest. |
| EB-D5 | A vaga entra logo depois do sono (passo 2) e antes do foco, com `step: "movement"` e `score: null`. | PRODUCT-SPEC › Vaga de movimento: "não sai no corte, como a base e o sono". Entrando antes do foco, o foco e as áreas não a escolhem de novo (`isCandidate` pula quest já escolhida, `select.ts:48`). `score: null` já é o que protege do corte (`select.ts:117`). | Reaproveitar `step: "base"`. Misturaria a vaga com a base universal, e a regra de pontuação (EB-R4) excluiria os atributos dela por engano. |
| EB-D6 | Joelho ou quadril é lido de `signals.restrictions` (B4). Sem Saúde em A2, B4 não aparece e a vaga é sempre `post_meal_walk`. | A spec só move B2; B4 continua no bloco de saúde (`questions.ts:102`). As duas quests não têm filtro (`catalog/quests.ts`, `NO_FILTERS`), então não há risco de pôr uma quest barrada. | Mover B4 também. Fora do corte e sem regra no PRODUCT-SPEC. |
| EB-D7 | Se a quest escolhida para a vaga não for elegível, o plano sai sem vaga. | Defesa contra um filtro futuro. Hoje nunca acontece (as duas são `NO_FILTERS`). | Lançar `EngineError`. Travaria o onboarding por causa de um caso que a regra não prevê. |
| EB-D8 | A regra da pontuação mora em `coveredAttributes`, não em `scoreQuest`. | `coveredAttributes` alimenta os três lugares que pontuam: seleção (`select.ts:43`), alternativas da revisão do plano (`alternatives.ts:25`) e sugestão da revisão semanal (`review.ts:179`). PRODUCT-SPEC › Pontuação define "atributo ainda não coberto" para toda candidata. `scoreQuest` continua recebendo o conjunto pronto, e os testes unitários dela não mudam. | Filtrar dentro de `scoreQuest`. Exigiria passar a seleção inteira para ela, e a revisão semanal monta a lista de outro jeito. |
| EB-D9 | A vaga pode ser trocada ou removida na revisão do plano (passo 8), como qualquer quest. | PRODUCT-SPEC passo 8 e KB-3 (hábito escolhido pela pessoa fica mais forte). Hoje nem a base é bloqueada (`edit.ts:42`). A troca segue a regra atual: só quests de Body. | Bloquear a remoção. Regra sem origem. |
| EB-D10 | Starter mantém o −1 de dose. | Decisão da spec. | |
| EB-D11 | A vaga vem só de B2, mesmo quando o Apple Health medir treinos. | PRODUCT-SPEC › Vaga de movimento diz "Com B2 = Nenhum". Hoje o Health nunca é medido (Expo Go). Registrado como EB-Q3 para a F9. | Usar `currentTrainingDays` (Health antes de B2). |

### 3. Dados (SQLite)

#### 3.1 Tabela e colunas

N/A. Nenhuma tabela ou coluna nova. `answers.questionnaire_version` (`src/data/migrations/0002_answers_profiles.ts:10`)
passa a receber 3 nas linhas novas; o formato do `payload` não muda (B2 é a mesma chave com as mesmas opções).

#### 3.2 Migration

N/A. O upgrade é feito na leitura (`rowToStoredAnswers`, `answersMapper.ts:23`), como a subida 1 → 2.

#### 3.3 Dados existentes

- **Programa em andamento:** continua igual. Plano, semanas, XP, streak e Dia N não são recalculados. A
  revisão semanal rederiva os sinais das respostas gravadas; com EB-D3 eles dão o mesmo número de dias de
  treino de antes. A vaga de movimento não aparece num programa antigo; só num plano novo (refazer o
  questionário ou ciclo novo pelo questionário).
- **Pontuação na revisão semanal:** a regra nova (EB-R4) vale também para a sugestão de quest nova e para as
  alternativas de troca de um programa antigo. É o efeito pedido pela regra, não um efeito colateral.
- **Rascunho do questionário:** `AnswersRepository.getDraft` descarta rascunho de outra versão
  (`AnswersRepository.ts:42`). Quem estiver no meio do questionário (inclusive refazendo, pelos Ajustes) perde
  as respostas dadas até ali e recomeça. Vira a pendência EB-P1.
- **Backup (F7):** o formato não muda e `schemaVersion` fica igual. A faixa de `questionnaire_version` aceita
  no import é `1..QUESTIONNAIRE_VERSION` (`src/data/backup/schema.ts:108`) e sobe sozinha para 3. Backup antigo
  com respostas da versão 2 entra e passa pelo upgrade na leitura.
- **Campos exigidos x origem real:** B2 já é resposta (`answers.payload`), `trainingDays` já é sinal
  (`types.ts:93`), as duas quests já existem no catálogo com textos nos dois idiomas. Nada vem do Health.

### 4. Contrato: tipos do motor

- `PLAN_STEPS` (`src/engine/types.ts:233`) ganha `"movement"` entre `"sleep"` e `"focus"`. `PlanStep` não é
  gravado no banco nem no backup (procurado em `src/data`) e não aparece na tela (procurado em `app/` e
  `src/features`). Usos: `select.ts`, `edit.ts:31` (a troca herda o passo), `compose.ts:48`, testes.
- `QUESTIONNAIRE_VERSION` 2 → 3 (`questions.ts:37`). Usos: `AnswersRepository.ts` (gravação e rascunho),
  `backup/schema.ts:108`, `upgrade.ts`, testes.
- `ANSWERS_UPGRADES` ganha a chave `2`.
- Nenhuma função pública muda de assinatura. Nenhum `EngineError` novo.
- `QuestionnaireSignals.trainingDays` continua `TrainingDays | null`: respostas que passam pela validação têm
  sempre B2, mas `signalsBuilder` e testes antigos montam sinais sem ele, e o `null` não custa nada.

### 5. Motor

#### 5.1 Regras

| ID | Regra | Origem | Constante | Teste (nome começa pelo ID) |
|----|-------|--------|-----------|-----------------------------|
| EB-R1 | B2 aparece para todos, no começo do bloco base, com o mesmo texto e as mesmas opções. | PRODUCT-SPEC § Questionário (B2 "Sempre (bloco base)") | estrutura de `QUESTIONS` | `questionnaire.test.ts`: "EB-R1: B2 aparece sem Saúde em A2, antes de S1"; `questionnaireFlow.test.ts`: "EB-R1: sem Saúde, V1 leva a B2 e B2 leva a S1" |
| EB-R2 | Com B2 = Nenhum, o plano tem uma vaga de movimento com `post_meal_walk`, que não sai no corte. | PRODUCT-SPEC § Montagem do plano › Vaga de movimento | `MOVEMENT_SLOT_TRAINING_DAYS = "days_0"`, `MOVEMENT_QUEST = "post_meal_walk"` | `planner.test.ts`: "EB-R2: B2 Nenhum põe Caminhar depois de uma refeição no passo de movimento, com pontuação nula"; "EB-R2: a vaga de movimento fica quando o limite de quests corta todo o resto" |
| EB-R3 | Com joelho ou quadril em B4, a vaga é `stretching`. | PRODUCT-SPEC › Vaga de movimento | `LOW_IMPACT_MOVEMENT_QUEST = "stretching"`, `LOW_IMPACT_RESTRICTIONS = ["knee", "hip"]` | `planner.test.ts`: "EB-R3: joelho em B4 troca a vaga por Alongamento"; "EB-R3: quadril em B4 troca a vaga por Alongamento"; "EB-R3: tornozelo em B4 mantém Caminhar depois de uma refeição" |
| EB-R4 | O bônus de atributo novo ignora os atributos da base universal (água e redes). | PRODUCT-SPEC § Montagem do plano › Pontuação (regra de 2026-11-16) | `BASE_QUESTS` (já existe, `constants.ts:155`) | `planner.test.ts`: "EB-R4: com só a base no plano, Flexões ganha os 0,2 de atributo novo"; "EB-R4: Bloco de foco ganha os 0,2 mesmo com Limite de redes no plano" |
| EB-R5 | Sem B2 = Nenhum não há vaga de movimento. | PRODUCT-SPEC › Vaga de movimento (a condição é B2 = Nenhum) | `MOVEMENT_SLOT_TRAINING_DAYS` | `planner.test.ts`: "EB-R5: B2 de 1 dia em diante não abre a vaga de movimento" (`it.each` com `days_1`, `days_2_3`, `days_4_plus` e `null`) |
| EB-R6 | Caso reproduzido: Saúde, Mental e Disciplina; B2 Nenhum; dose 1 sai com movimento. Sem Saúde, também. | spec, sinais de pronto; PRODUCT-SPEC › Vaga de movimento e § Nível de dose (Starter −1) | n/a | `planner.test.ts`, bloco "caso reproduzido sem movimento": "EB-R6: Saúde, Mental e Disciplina com B2 Nenhum na dose 1 sai com água, redes, acordar e Caminhar depois de uma refeição"; "EB-R6: Mental e Disciplina sem Saúde, com B2 Nenhum, também sai com a caminhada" |
| EB-R7 | Respostas da versão 2 sem B2 sobem para a versão 3 com B2 = Nenhum; a revisão semanal de um programa antigo continua com 0 dias de treino. | Sem origem no PRODUCT-SPEC. Regra de compatibilidade, provisória (EB-Q1). | `B2_FOR_UNANSWERED_V2 = "days_0"` (local em `upgrade.ts`) | `answersUpgrade.test.ts`: "EB-R7: respostas da versão 2 sem Saúde ganham B2 Nenhum"; "EB-R7: B2 respondido na versão 2 não muda"; "EB-R7: a revisão semanal de um programa da versão 2 sem Saúde fecha a semana" |
| EB-R8 | Starter continua com −1 de dose (sem mudança de código). | spec, decisão de 2026-11-16; PRODUCT-SPEC § Perfil (tipo) | `RESET_TYPE_DOSE_ADJUSTMENT.starter` | coberto pelos testes de dose existentes e por EB-R6 (dose 1) |

As constantes de EB-R2 e EB-R3 vão para `src/engine/constants.ts`, junto de `BASE_QUESTS`. A de EB-R7 fica em
`upgrade.ts` porque descreve um formato antigo de resposta, como `BECAME_MULTIPLE_IN_V2` (`upgrade.ts:9`).

#### 5.2 Pureza e determinismo

Nada muda: as funções continuam recebendo sinais e devolvendo seleção. A vaga depende só de
`signals.trainingDays`, `signals.restrictions` e da elegibilidade. Ordem: base, sono, movimento, foco, áreas,
vícios, ambiente. O empate no corte continua tirando a última que entrou (`select.ts:112`).

#### 5.3 Casos de referência

As fixtures `life-reset-run-1/2` não existem (pendência aberta no `PENDING.md`); nada a atualizar nelas. O caso
de referência que existe é o "caso trabalhado W1" de `planner.test.ts:1035`, que muda com EB-R4 (seção 9.2).

#### 5.4 Catálogo

N/A. Nenhuma quest nova ou alterada. `post_meal_walk` (Body, STR + CON, 5 → 15 min, 3× → 7×) e `stretching`
(Body, STR + FOC, 5 → 15 min, 3× → 5×) já existem, sem filtros.

#### 5.5 Efeitos de B2 para todos

Mover B2 tem efeitos que já são regra no PRODUCT-SPEC e passam a valer para quem não marca Saúde:

- Body recebe o delta de B2 (`pillars.ts:80`): Nenhum −15, 1 dia −10, 4 ou mais +10. O foco pode passar a ser
  Body para quem não marcou Saúde.
- B2 = Nenhum leva ao tipo Starter (`resetType.ts:12`) e à dose um nível abaixo.
- As quests de treino partem dos dias de B2 (`training.ts:7`).

Medido no caso "Mental e Disciplina, sem Saúde, B2 Nenhum": antes, foco Mind, tipo Seeker, dose 2, plano com
água, redes, acordar, Respiração e Meditar; depois, foco Mind, tipo Starter, dose 1, Body 45, plano com água,
redes, acordar e Caminhar depois de uma refeição.

### 6. Saúde

N/A. Nada lê nem escreve no Apple Health. A vaga não depende do Health (EB-D11). Sem permissão ou sem dados, o
comportamento é o mesmo, porque a vaga vem só de B2.

### 7. Telas

#### 7.1 Rotas

Nenhuma rota nova. `app/(onboarding)/questions.tsx` mostra as perguntas na ordem de `QUESTIONS`; a mudança
chega pela ordem.

#### 7.2 Hooks

Nenhum hook muda. `useQuestionnaire` usa `nextQuestion`, `previousQuestion`, `questionProgress` e
`resumeQuestion` do motor. `usePlanDraft` chama `selectQuests` (`src/features/onboarding/usePlanDraft.ts:87`) e
recebe a vaga pronta.

#### 7.3 Blocos da tela e quem atende

- `Question` (B2): mesmo componente de escolha única, mesmo título e opções. Muda a posição e o total do
  progresso ("1 de 15" no menor questionário, antes 14).
- Revisão do plano (`plan-review.tsx`): a quest da vaga aparece como as outras, com alternativas de Body e o
  botão de remover. Nenhum componente novo.

#### 7.4 Estados

Sem estado novo. O toque repetido continua tratado pelo hook do questionário.

**Direção visual:** nenhuma. A tela não muda de layout, então não usei a skill `brainstorming`.

### 8. i18n

Nenhuma chave nova ou alterada. B2 continua com `onboarding.B2.title` e `onboarding.B2.options.*` nos dois
idiomas, e os nomes das quests já existem ("Caminhar depois de uma refeição" / "Walk after a meal";
"Alongamento ou mobilidade" / "Stretching or mobility"). Nenhum `errors.<CODE>` novo.

### 9. Testes

#### 9.1 Testes novos

Todos no motor (Vitest, o nível mais barato que prova a regra), nomeados pelo ID da tabela 5.1:

- `src/engine/__tests__/questionnaire.test.ts` e `questionnaireFlow.test.ts`: EB-R1.
- `src/engine/__tests__/planner.test.ts`: EB-R2 a EB-R6, num `describe("vaga de movimento")`, num
  `describe` dentro de "pontuação" para EB-R4 e num `describe("caso reproduzido sem movimento")` para EB-R6,
  montado a partir de respostas (`deriveSignals` + `buildProfile` + `buildPlan`), como o caso W1.
- `src/engine/__tests__/answersUpgrade.test.ts`: EB-R7.

Respostas do caso reproduzido (dose 1 medida na simulação): A1 Nem bem nem mal; A2 Saúde, Mental, Disciplina;
B1 Perder peso; B2 Nenhum; B3 Sem tempo; B4 Nenhuma; B5 Nenhum; C1 Ansiedade; C2 Celular; D1 Redes sociais;
D2 Estresse; S1 Ok; S2 Acordar mais cedo; S3 6–7 h; S4 Inconsistente; S5 Quase sempre; S6 Preciso de
estrutura; S7 5; S8 Leve; S9 30; S10 Manhã; S11 Acordar, Café, Almoço, Jantar. Resultado esperado: foco Body,
Starter, dose 1, seleção `water`, `social_media`, `wake_on_time`, `post_meal_walk` (passo `movement`, 2× por
semana, âncora Almoço, 5 min). Com B4 Joelho, a vaga é `stretching`. Para o caso sem Saúde: o mesmo sem
Saúde em A2 e sem B1, B3, B4, B5.

#### 9.2 Testes existentes que mudam, e por quê

Rodando a suíte com as mudanças aplicadas na cópia descartável, 32 testes quebram. Nenhum deve ser apagado ou
afrouxado; cada um muda a expectativa ou o fixture, mantendo a intenção.

**A. Fixtures sem B2 (estrutura, não regra).** `answersBuilder` (`src/engine/__tests__/fixtures/builders.ts:23`)
e o `DRAFT` de `src/data/__tests__/OnboardingRepository.test.ts:17` usam A2 = Carreira e não têm B2; com B2
sempre visível, `deriveSignals` lança `INVALID_ANSWERS`. Os dois ganham `B2: "days_2_3"`, a faixa que não mexe
em pilar nem em tipo de reset. No caso W1 isso não muda nada além da pontuação (W1 não tem quest de treino).
Conserta os 4 testes do `OnboardingRepository` e cerca de 20 do questionário.

**B. Estrutura do questionário (EB-R1).**

| Teste | Muda para | Por quê |
|-------|-----------|---------|
| `questionnaire.test.ts` "mostra o bloco B só quando Saúde está em A2" | B1, B3, B4, B5 só com Saúde; B2 sempre | B2 saiu do bloco de saúde |
| "mostra entre 14 e 23 perguntas…" | mínimo 15, máximo 23 | sem Saúde há uma pergunta a mais; com Saúde o total não muda |
| "descarta B1 a B5 quando Saúde sai de A2 e mantém S1" | descarta B1, B3, B4, B5 e mantém B2 e S1 | B2 está sempre visível |
| "sem Saúde em A2, restrições e equipamentos ficam vazios" | `trainingDays` passa a ser o de B2 | B2 sempre respondido |
| "A2 em texto não mostra o bloco de uma área por coincidência de substring" | lista visível inclui B2 | idem |
| `questionnaireFlow.test.ts` "sem Disciplina, H1 ou S1 vem depois de V1" | V1 → B2 | B2 abre o bloco base |
| "com Disciplina, D2 leva direto para S1…" | D2 → B2 | idem |
| "voltar de S1 sem Disciplina leva a V1…" | S1 ← B2 | idem |
| "a ordem dos blocos segue o questionário…" | `A1, A2, B1, B3, B4, B5, D1, D2, G1, B2, S1` | EB-D1 |
| "o total muda quando A2 muda" | 15 para Carreira | +B2 |
| "o total muda quando S2 deixa S3 visível" | posição e total +1 | +B2 |
| `answersUpgrade.test.ts` "o questionário atual é a versão 2" | versão 3 | EB-D2 |
| "respostas da versão 1 sem B2 passam sem B2" | passam com B2 = Nenhum | a cadeia 1 → 2 → 3 aplica EB-D3 |

**C. Pontuação (EB-R4).** Uma causa só explica quase todos: Bloco de foco (FOC + DIS), Flexões e Caminhada ou
corrida (STR + CON) só tinham os atributos cobertos pela base. Agora ganham os 0,2.

| Teste | Antes | Depois | Explicação |
|-------|-------|--------|------------|
| `planner.test.ts:507` "corta a candidata de menor pontuação" (Carreira, Saúde, Relacionamentos; Body 90; dose 2) | sai Flexões, fica Falar com alguém | sai Falar com alguém, fica Flexões | Flexões sobe de 0,53 para 0,73 (STR deixa de contar como coberto pela água). Falar com alguém (CON + WIS) já tem CON de Flexões e WIS de Leitura e fica com 0,62, a menor. A intenção do teste (sai a menor pontuação) continua; muda o array esperado. |
| `planner.test.ts:880` "Leitura tem como alternativas duas quests de Drive…" | Planejar o dia, Preparar o amanhã | Bloco de foco, Planejar o dia | Bloco de foco passa a valer o bônus e empata com Planejar o dia; o empate vai pela ordem do catálogo. |
| `planner.test.ts:1053` caso W1 "sai com água, limite de redes e leitura…" | água, redes, Leitura; 10 min | água, redes, Bloco de foco (âncora Café, 5×, dias 0, 1, 2, 3, 4); 30 min | Bloco de foco, preferido por F1 = Concentração, entra com 0,865 (antes 0,665) e empata com Leitura (0,865). No corte por minutos (35 > 30), o empate tira a última que entrou: Leitura. 5 + 0 + 25 = 30 cabe. A preferência da pessoa vence, como pede o KB-3. Título passa a dizer "sai com água, limite de redes e bloco de foco; a leitura não cabe nos 30 minutos". |
| `planner.test.ts:1065` W1 "o bloco de foco preferido por F1 entra no passo 3 e sai no corte…" | Bloco de foco 0,665 < Leitura 0,865 | as duas com 0,865; sai Leitura | Mesma causa. O teste passa a provar o empate e a regra de desempate. |
| `planner.test.ts:1116` "a quest preferida por F1 vence a de maior pontuação no foco" (Organização) | Planejar o dia, Leitura | Planejar o dia, Bloco de foco | Com Planejar o dia no plano (FOC + WIS), Leitura não traz atributo novo e Bloco de foco traz DIS. Antes as duas empatavam sem bônus e a ordem do catálogo dava Leitura. A intenção (a preferida entra primeiro) continua. |
| `planEdit.test.ts:241` "respostas → perfil → seleção → troca e remoção…" | troca a Leitura | a Leitura não está mais no plano W1 | Trocar a primeira quest de foco da seleção (`Bloco de foco`) em vez de `reading` fixo. |
| `planEdit.test.ts:257` "com Álcool, Tarde da noite e dose 4… sai com o ambiente" (Disciplina e Saúde) | Caminhada ou corrida sai no corte, Ajustar o ambiente fica | Caminhada ou corrida fica (0,62 → 0,82), Ajustar o ambiente sai | É o efeito que a spec quer: a quest de Body da área Saúde para de perder no corte. Para manter a intenção (o vício passa pelo corte e leva o ambiente junto), o fixture passa a usar só Disciplina em A2. Medido: sai água, redes, acordar, Leitura, Bloco de foco, Sem álcool e Ajustar o ambiente. |
| `progression.test.ts:906` "gosto 2 por 2 semanas oferece alternativas do mesmo pilar" | Planejar o dia, Preparar o amanhã | Bloco de foco, Planejar o dia | Mesma causa da linha 880, na revisão semanal. |
| `progression.test.ts:983`, `:995`, `:1032` (sugestão de quest nova) | sugere Planejar o dia | sugere Bloco de foco | Na sugestão da revisão (`review.ts:179`), Bloco de foco ganha o bônus que redes tirava. |
| `weeklyReview.test.ts:248`, `:587`, `:596`, `:638` (R168 e R171) | Planejar o dia / Preparar o amanhã como trocas | Bloco de foco entra nas trocas; em R171, a troca montada passa a ser para a primeira alternativa nova | Mesma causa. No teste de `applyReviewChoices`, montar a troca a partir de `swapOptionsFor` em vez do id fixo `prepare_tomorrow`. |

Nenhum teste de `scoreQuest` isolado muda (eles passam o conjunto `covered` pronto). Os testes de dose, de
frequência de treino e de "com Nenhum em B2, flexões começam…" passam sem mudança.

#### 9.3 Dados e i18n

- `src/data/__tests__/OnboardingRepository.test.ts`: só o `DRAFT` ganha B2 (9.2 A).
- Nenhum teste novo de dados: não há migration nem método novo. O upgrade é testado no motor; a leitura pela
  `AnswersRepository` já tem teste de versão 1 e continua passando (medido).
- Paridade de i18n: sem mudança.

### 10. O que o `/test` vai percorrer

Passada única do `analista-qa` com `agent-browser` no `pnpm web`, em 390 × 844 e 375 × 667, pt-BR e en. Para
cada fluxo, comece de um banco limpo (Ajustes → apagar tudo, ou armazenamento do navegador limpo).

| ID | Fluxo | Como produzir | Esperado |
|----|-------|---------------|----------|
| EB-T1 | Sem Saúde, B2 Nenhum | A2 = Saúde mental, Disciplina; seguir até V1/D2 | Depois de D2 vem B2 ("Quantos dias por semana você se exercita hoje?"), antes de S1. Respondendo Nenhum, S8 Leve, S6 Preciso de estrutura, S7 5, a revisão do plano mostra "Caminhar depois de uma refeição" / "Walk after a meal". |
| EB-T2 | Caso reproduzido | as respostas de 9.1 | Plano com água, redes, acordar e "Caminhar depois de uma refeição"; sem Leitura. |
| EB-T3 | Joelho | EB-T2 com B4 = Joelho | A vaga vira "Alongamento ou mobilidade" / "Stretching or mobility". |
| EB-T4 | Com Saúde e B2 de 2 ou 3 dias | A2 = Saúde | B1, B3, B4, B5 em sequência, B2 só no começo do bloco base. Nenhuma vaga forçada. |
| EB-T5 | Progresso | A2 = Carreira | O contador mostra 15 perguntas no total ("1 de 15" / "1 of 15"). |
| EB-T6 | Revisão do plano com a vaga | EB-T1 | A caminhada tem alternativas de Body e pode ser removida; o plano confirma sem erro. |

O que só existe no iPhone (🔒, roteiro manual): abrir a versão nova no Expo Go com um programa já em andamento
e passar por uma revisão semanal sem erro (EB-P2). No navegador não dá para produzir respostas gravadas na
versão 2 sem montar o banco à mão; o Vitest cobre isso (EB-R7).

## Etapa 2. Blueprint técnico

### 10.1 Engine

**`src/engine/types.ts`**

```ts
export const PLAN_STEPS = ["base", "sleep", "movement", "focus", "area", "vice", "environment"] as const;
```

**`src/engine/constants.ts`** (perto de `BASE_QUESTS`, linha 155)

```ts
/** B2 answer that opens the movement slot: a person who does not exercise always gets one movement quest. */
export const MOVEMENT_SLOT_TRAINING_DAYS: TrainingDays = "days_0";
export const MOVEMENT_QUEST: QuestId = "post_meal_walk";
export const LOW_IMPACT_MOVEMENT_QUEST: QuestId = "stretching";
/** Limitations that swap the movement slot for the low-impact quest. */
export const LOW_IMPACT_RESTRICTIONS: readonly Restriction[] = ["knee", "hip"];
```

`Restriction` entra no import de `./questionnaire/options` que o arquivo já tem.

**`src/engine/questionnaire/questions.ts`**

```diff
-export const QUESTIONNAIRE_VERSION = 2;
+export const QUESTIONNAIRE_VERSION = 3;
 …
   { id: "B1", block: "health", ...areaFocus, options: HEALTH_GOALS, visibleWhen: healthArea },
-  { id: "B2", block: "health", kind: "single", options: TRAINING_DAYS, visibleWhen: healthArea },
   { id: "B3", block: "health", kind: "single", options: OBSTACLES, visibleWhen: healthArea },
 …
+  { id: "B2", block: "base", kind: "single", options: TRAINING_DAYS },
   { id: "S1", block: "base", kind: "single", options: SLEEP_QUALITIES },
```

**`src/engine/questionnaire/upgrade.ts`**

```ts
/** Version 2 asked B2 only with the health area; answers without it count as no exercise days. */
const B2_FOR_UNANSWERED_V2: TrainingDays = "days_0";

const v2ToV3: AnswersUpgrade = (answers) =>
  answers.B2 === undefined ? { ...answers, B2: B2_FOR_UNANSWERED_V2 } : { ...answers };

export const ANSWERS_UPGRADES: Readonly<Record<number, AnswersUpgrade>> = {
  1: v1ToV2,
  2: v2ToV3,
};
```

O comentário do valor precisa dizer por que `days_0` (conta 0 dias de treino, o mesmo que a resposta ausente
contava), sem citar plano nem processo.

**`src/engine/planner/context.ts`**

```diff
 export function coveredAttributes(questIds: readonly QuestId[]): ReadonlySet<Attribute> {
-  return new Set(questIds.flatMap((id) => questById(id).attributes));
+  // Water and the social media limit train STR, CON, FOC and DIS for everyone; counting them would leave no
+  // Body quest a new attribute.
+  return new Set(
+    questIds.filter((id) => !BASE_QUESTS.includes(id)).flatMap((id) => questById(id).attributes),
+  );
 }
```

**`src/engine/planner/select.ts`**

```ts
function movementQuest(signals: QuestionnaireSignals): QuestId | null {
  if (signals.trainingDays !== MOVEMENT_SLOT_TRAINING_DAYS) return null;
  const lowImpact = signals.restrictions.some((restriction) => LOW_IMPACT_RESTRICTIONS.includes(restriction));
  return lowImpact ? LOW_IMPACT_MOVEMENT_QUEST : MOVEMENT_QUEST;
}
```

```diff
   if (signals.sleepHelp === "sleep_more")
     selected.push({ questId: BEDTIME_QUEST, step: "sleep", score: null });

+  const movement = movementQuest(signals);
+  if (movement && isEligible(movement)) selected.push({ questId: movement, step: "movement", score: null });
+
   for (let pick = 0; pick < FOCUS_QUEST_COUNT; pick++) pickBest(profile.focus, "focus");
```

O docstring de `selectQuests` passa a citar o movimento entre os passos.

`score.ts`, `alternatives.ts`, `compose.ts`, `edit.ts` e `review.ts` não mudam.

### 10.2 Data

Nenhuma mudança em código de produção. Testes: `DRAFT` de `OnboardingRepository.test.ts` ganha
`B2: "days_2_3"`.

### 10.3 Health

N/A.

### 10.4 UI (`src/ui`)

N/A.

### 10.5 App, features e estado

N/A em código. A ordem nova chega pelo motor.

### 10.6 i18n

N/A. Nenhuma chave.

### 10.7 Docs

- `docs/SCREENS.md`, linha da `Question` (linha 85): acrescentar `exercise-baseline` na coluna de features e
  trocar "B2 pergunta quantos dias por semana você já se exercita" por "B2, no começo do bloco base e para
  todos, pergunta quantos dias por semana você já se exercita".
- `docs/PENDING.md`: itens EB-P1 e EB-P2 (seção "Pendências manuais").
- `docs/PRODUCT-SPEC.md` e `docs/KNOWLEDGE-BASE.md`: não editar. Os textos propostos estão em EB-Q4.

### 10.8 Ordem de implementação e commits

Ordem: engine → data (testes) → docs. Plano de commits por feature (a execução fica com o `/review`):

1. `feat(engine): ask every person how many days a week they exercise`: `questions.ts`, `upgrade.ts`,
   `fixtures/builders.ts`, `questionnaire.test.ts`, `questionnaireFlow.test.ts`, `answersUpgrade.test.ts`.
   Este commit precisa levar junto o `DRAFT` de `src/data/__tests__/OnboardingRepository.test.ts`, senão a
   suíte de dados quebra entre commits; como é teste, pode ir num commit `test(data)` logo em seguida (item 2).
2. `test(data): answer B2 in the onboarding draft fixture`: `src/data/__tests__/OnboardingRepository.test.ts`.
3. `feat(engine): leave the base quests out of the new attribute bonus`: `context.ts` e as expectativas de
   9.2 C em `planner.test.ts`, `planEdit.test.ts`, `progression.test.ts`, `weeklyReview.test.ts`, mais os
   testes EB-R4.
4. `feat(engine): keep a movement quest for people who do not exercise`: `types.ts`, `constants.ts`,
   `select.ts` e os testes EB-R2, EB-R3, EB-R5, EB-R6.
5. `docs(docs): question order and pending items for the movement slot`: `docs/SCREENS.md`, `docs/PENDING.md`.
6. `docs(features): exercise-baseline`.

`src/engine/constants.ts`, `planner.test.ts` e `fixtures/builders.ts` também mudaram na
`health-no-simulated-data`; preparar o conteúdo exato pelo snapshot da feature, como manda
`.context/cycle-night.md`.

## Pendências manuais

- EB-P1. **Terminar ou descartar o questionário em andamento antes de atualizar** — origem: `exercise-baseline`
  · quando: antes de abrir a versão nova. Por quê: o questionário passou para a versão 3 e o app descarta o
  rascunho de outra versão, inclusive o de "refazer questionário" dos Ajustes. Como: se houver um questionário
  pela metade, conclua antes de atualizar ou aceite recomeçá-lo.
- EB-P2. **Conferir no iPhone a revisão semanal de um programa antigo** — origem: `exercise-baseline` ·
  quando: na primeira revisão depois de atualizar. Por quê: as respostas gravadas sem Saúde ganham B2 = Nenhum
  na leitura; o Vitest prova o caso, mas o banco real do aparelho nunca passou por isso. Como: abrir a versão
  nova no Expo Go com o programa atual e concluir a próxima revisão semanal; ela deve abrir e fechar sem erro.

## Pós-entrega

- O Expo Go pega a mudança sozinho; não há build novo nem permissão nova.
- Sem migration: reverter os commits basta. As linhas gravadas com `questionnaire_version = 3` têm o mesmo
  formato de payload da 2; uma versão anterior do app leria a versão 3 como desconhecida
  (`upgrade.ts:47` lança `INVALID_ANSWERS`). Se for preciso voltar atrás com dado gravado na versão 3, é
  necessário refazer o questionário.
- Programa em andamento não ganha a vaga; ela aparece no próximo plano montado pelo questionário.

## Perguntas em aberto

| ID | Pergunta | Opções | Adotada | Por quê |
|----|----------|--------|---------|---------|
| EB-Q1 | Que valor de B2 recebem as respostas antigas (versão 2) de quem não marcou Saúde? A regra não tem origem no PRODUCT-SPEC. | (a) `days_0`, Nenhum; (b) `days_2_3`; (c) não subir a versão e aceitar B2 ausente na validação | (a), provisória | É a única que mantém a revisão de um programa antigo igual a hoje (0 dias de treino) e não mexe em perfil gravado. (b) mudaria a frequência das quests de treino sugeridas; (c) abriria exceção na validação. Proposta para o PRODUCT-SPEC § Questionário: "Respostas gravadas antes de B2 ir para o bloco base contam como Nenhum." |
| EB-Q2 | Na dose 1, com S2 = Dormir mais horas e B2 = Nenhum, a base (2), o sono (2) e a vaga (1) somam 5 quests protegidas, acima do limite de 4. | (a) aceitar 5, porque nenhuma das três sai no corte; (b) a vaga cede quando passa do limite; (c) o `dormir` cede | (a) | O PRODUCT-SPEC diz que base, sono e vaga não saem no corte, e o corte atual já para quando só sobra quest protegida (`select.ts:97`). Medido: água, redes, acordar, dormir e caminhada, 10 min. Proposta: acrescentar à § Montagem › Corte "Quando as quests protegidas passam do limite, o plano fica com todas elas." |
| EB-Q3 | A vaga deve olhar o Apple Health quando ele medir treinos (F9)? Hoje B2 = Nenhum abre a vaga mesmo se o Health mostrar 3 treinos por semana. | (a) só B2, como diz a regra; (b) dias de treino do Health antes de B2, como `currentTrainingDays` | (a) | O texto da regra é "Com B2 = Nenhum", e até a F9 não existe leitura medida. Decidir antes da `native-healthkit`. |
| EB-Q4 | Textos atrasados no PRODUCT-SPEC (não editei). | aceitar / ajustar | proposta abaixo | § Questionário, primeira frase: "São 14 a 23 perguntas" passa a "São 15 a 23 perguntas" (medido: 15 com uma área sem Saúde, 23 no máximo). § Perfil, linha de B2 ("Iniciante −15 · Inconsistente −10 · Já ativo +10") e tipo Starter ("B2 = Iniciante"): trocar por "Nenhum −15 · 1 dia −10 · 4 dias ou mais +10" e "B2 = Nenhum", que é o que o código faz (`constants.ts:67`, `resetType.ts:12`). Esse último já está listado no `BACKLOG.md`. |
| EB-Q5 | Mover B2 muda perfil, tipo e dose de quem não marca Saúde (seção 5.5): Body −15 e Starter para quem responde Nenhum. A spec aceita isso? | (a) sim, é a regra do PRODUCT-SPEC § Perfil aplicada a todos; (b) aplicar o delta de Body e o Starter só com Saúde | (a) | O PRODUCT-SPEC não condiciona o delta de B2 à área Saúde, e a spec pede "pergunta o nível de atividade de todo mundo". (b) seria regra nova sem origem. |
