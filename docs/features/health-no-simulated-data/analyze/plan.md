# Plano: sem dados simulados do Apple Health

Spec de origem: [`specs/health-no-simulated-data.md`](../../../../specs/health-no-simulated-data.md) (status
`approved`, auditada em 2026-11-16). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário:
cada decisão que a spec não fecha está em "Decisões adotadas sem perguntar" e, quando é ambígua de verdade, em
"Perguntas em aberto", com a opção adotada.

Prefixos usados: `HS-D` decisão, `HS-R` regra, `HS-T` fluxo do `/test`, `HS-P` pendência manual, `HS-Q` pergunta.

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Até a F9 o app não lê o Apple Health; o `MockHealthProvider` inventa passos, treinos e sono no
cenário `typical`, e esses números entram no perfil, no plano, nas metas e na revisão. Esta fatia faz o app
trabalhar só com as respostas enquanto não houver leitura real: o mock passa a devolver "sem dados" por padrão e
o motor descarta qualquer leitura cuja fonte não seja `appleHealth`.

**Objetivos (corte mínimo da spec):**

1. Sem a variável de ambiente, o provider devolve "sem dados" (`noData`). O simulado com números continua
   disponível em teste e em desenvolvimento por `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`.
2. Perfil, plano, metas, sugestões, trocas e o limite de sono da revisão só usam leitura com fonte
   `appleHealth`. O descarte mora no motor, que já recebe a fonte (`PlannerInput.healthSource`,
   `src/engine/planner/context.ts:32`).
3. Perfis já gravados com baseline simulado deixam de alimentar a revisão, sem migration.
4. A tela de saúde do onboarding diz que a leitura chega na versão nativa e segue para o perfil, sem números.
5. O texto de "sem dados" (`src/i18n/pt-BR.ts:1009`) deixa de mandar para os Ajustes.
6. O card da fonte de saúde nos Ajustes diz a verdade: nenhum dado de saúde é usado nesta versão.

**Fora de escopo** (spec, "Fora do corte"):

- o `HealthKitProvider` (`native-healthkit`, F9);
- apagar a tela de saúde do onboarding: ela volta a ler dados na F9;
- recalcular os pilares de um perfil antigo já gravado (ver HS-Q2);
- o seletor de idioma no topo da tela de saúde (`language-toggle-fix`, que disputa o mesmo arquivo).

**Corte mínimo usável no iPhone no dia seguinte:** instalar a versão, refazer o questionário (ou instalar do
zero) e ver um perfil e um plano feitos só das respostas; a revisão semanal de um programa antigo para de usar
os passos e o sono inventados.

**Camadas:** `engine` · `data` · `health` · `app`/`features` · `i18n` · `docs` (SCREENS e AGENTS). Nada em `src/ui`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências.** A spec não depende de outra (`depends_on: []`). Usa o que já existe: `HealthDataSource` e
`HEALTH_DATA_SOURCES` (`src/engine/types.ts:120`), `PlannerInput.healthSource` (`context.ts:32`, entregue pela
`engine-baseline-frequency`), o cenário `noData` do mock (`src/health/MockHealthProvider.ts:12`) e a variável
de ambiente (`src/health/index.ts:8`). Disputa `app/(onboarding)/health.tsx` com a `language-toggle-fix`
(`approved`, sem plano ainda): quem entrar depois resolve o conflito, e as duas mudanças não se sobrepõem
(esta troca o conteúdo do corpo; a outra põe o seletor no topo).

**Muda regra do motor?** Sim: a fonte da leitura passa a decidir se ela conta. A regra já está no
`PRODUCT-SPEC.md` § Integração com Apple Health › Antes da fase nativa, então o PRODUCT-SPEC não muda.

### 1.1 Fontes lidas

- `specs/health-no-simulated-data.md` (inteira).
- `docs/PRODUCT-SPEC.md`: § Visão geral (princípio "dados reais antes de respostas", linha 18); § Questionário
  (tela do Apple Health, linha 123); § Perfil (tabela de pilares com Health, linhas 143 a 150); § Montagem do
  plano, passo 2 (horário inicial do sono, linha 224); § Progressão, "Limite do sono" (linha 277);
  § Integração com Apple Health, "Antes da fase nativa" e "Sem dados" (linhas 377 a 379).
- `docs/KNOWLEDGE-BASE.md`: nenhuma regra `KB-n` trata da origem do dado de saúde; a tarefa não toca regra da KB.
- `AGENTS.md` § Saúde; `.claude/cycle-policy.md`; `docs/feature-analysis-guide.md`.
- `docs/SCREENS.md`: linhas 87 e 88 (`Health`, `HealthEmpty`), fluxo das linhas 140 a 144 e a tabela de telas
  sem artboard (linha 269: "Tela de saúde do onboarding sem números", padrão "hero com cena").
- Artboards `docs/design/prototype/Health.dc.html` e `HealthEmpty.dc.html` (lidos como texto). Os dois mostram
  números ou traços por métrica; a spec pede a tela sem números, então nenhum dos dois vale como está (a spec
  vence o protótipo, `docs/design/README.md` § Ordem de autoridade). `Settings.dc.html`: bloco "APPLE HEALTH"
  com `{{healthLabel}}` e `{{healthState}}`, que o card atual já atende.
- Código: `src/health/*`, `src/features/onboarding/{healthInput,useHealthRead,useOnboardingInputs,useConfirmOnboarding,HealthSummaryCard}.ts(x)`,
  `src/state/onboarding.ts`, `src/features/review/loadReviewInput.ts`, `src/features/settings/{HealthSourceCard,useHealthSource}.ts(x)`,
  `src/engine/{types,constants}.ts`, `src/engine/profile/{index,pillars}.ts`,
  `src/engine/planner/{context,goals,training,alternatives,select,compose,edit}.ts`,
  `src/engine/progression/review.ts`, `src/data/mappers/profileMapper.ts`,
  `src/data/repositories/{ProfileRepository,OnboardingRepository}.ts`, `src/data/backup/schema.ts`,
  testes em `src/engine/__tests__`, `src/data/__tests__`, `src/health/__tests__`, `src/i18n/__tests__`.

**Referências não lidas:** nenhuma. As fixtures `life-reset-run-1/2` não existem no repo (pendência aberta em
`docs/PENDING.md`, "Transcrever as gravações 1 e 2 do Life Reset"); ver seção 5.3.

### 2. Decisões adotadas sem perguntar

| id | Decisão | Por quê | Alternativa descartada |
|----|---------|---------|------------------------|
| HS-D1 | Sem a variável, e com valor desconhecido, `parseMockHealthScenario` devolve `noData` | Spec: "a leitura devolve sem dados"; PRODUCT-SPEC § Antes da fase nativa | Criar um `NoHealthProvider` novo: mais código para o mesmo efeito, e o `noData` já existe e já tem teste |
| HS-D2 | O mock continua com `source: "simulated"` em todos os cenários, inclusive `noData` | É um mock; a fonte diz a verdade. O motor descarta pela fonte | Fonte nova `"none"`: mexe no tipo compartilhado e no backup sem ganho |
| HS-D3 | O descarte fica no motor, em um módulo novo `src/engine/health.ts` com acessores (`measuredBaseline`, `measuredWakeTime`, `measuredSleepHours`). Cada regra que lê saúde passa por eles | O motor já recebe a fonte; a defesa fica pura e testável, e vale para onboarding, edição do plano, revisão e ciclo seguinte | Filtrar só na feature (`toBaselineInput`): qualquer chamador novo do motor esqueceria o filtro, e não haveria teste de motor |
| HS-D4 | Acessores nos pontos de leitura, não um "normalizador" na entrada de cada função pública | São quatro pontos de leitura (`hasStepsBaseline`, meta de passos, `wakeWindow`, `currentTrainingDays`) contra mais de dez funções públicas que recebem `PlannerInput` | Normalizar o `PlannerInput` em cada função pública: fácil de esquecer numa função nova |
| HS-D5 | `buildProfile` ganha `healthSource` obrigatório em `ProfileInput`; `computePillars(signals, baseline)` não muda | O TypeScript aponta todo chamador; os testes de pontuação de `computePillars` continuam valendo | Campo opcional: um chamador esquecido continuaria usando o simulado |
| HS-D6 | `WeekReviewInput` ganha `sleepSource: HealthDataSource \| null`, obrigatório. O limite de sono só vale com `appleHealth` | O sono da revisão vem do provider atual, não do baseline do perfil; são fontes diferentes (um perfil antigo simulado pode conviver com o provider nativo na F9) | Reaproveitar `planner.healthSource`: mistura a fonte do baseline gravado com a do sono da semana |
| HS-D7 | O baseline gravado leva a fonte dentro do JSON da coluna `profiles.baseline` (`"source": "appleHealth"`), sem migration | Spec: "sem migration"; a coluna já é `TEXT` JSON e o backup aceita qualquer objeto (`src/data/backup/schema.ts:128`, `kind: "jsonObject"`) | Coluna nova `baseline_source`: exige migration, que a spec descartou |
| HS-D8 | Baseline gravado sem `source` (ou com valor desconhecido) é lido como `simulated` | Antes desta fatia não existia leitura real: todo baseline gravado veio do mock. É a regra decidida na spec ("ignorado na leitura") | Tratar como `null` na leitura: perderia a informação de que houve uma leitura, e o motor já descarta pela fonte |
| HS-D9 | A feature passa ao motor e ao repositório a leitura crua com a fonte; não filtra antes | Um só lugar decide (o motor). Em produção o mock é `noData`, então nada simulado chega ao banco; em desenvolvimento, com a variável ligada, o banco guarda os números marcados como `simulated`, e o motor os ignora | Filtrar também na feature: duas regras para manter iguais |
| HS-D10 | A revisão usa a fonte gravada no perfil (`profile.healthSource`) em vez do palpite `provider.source` (`loadReviewInput.ts:59` a `:60`) | O comentário atual admite que é um palpite; agora a fonte está gravada | Manter o palpite: um perfil antigo seria lido como `appleHealth` depois da F9 |
| HS-D11 | A tela de saúde decide pela fonte da leitura: com fonte diferente de `appleHealth`, mostra o estado novo `unavailable` ("a leitura chega na versão nativa"), sem números, e o botão segue para `/result`. Os estados `ready` (números) e `noData` ficam no código para a F9 | Spec: "fica, curta"; "volta a ler dados na F9". Assim a F9 só precisa trocar o provider | Apagar `HealthSummaryCard` e o estado `noData`: a F9 teria de recriar os dois |
| HS-D12 | O card da fonte nos Ajustes mostra "Nenhuma por enquanto" para qualquer fonte que não seja `appleHealth`, com uma frase dizendo que perfil, plano e revisão saem só das respostas | Com a variável ligada ou não, nenhum dado de saúde é usado; mostrar "Simulado" faria parecer que algo simulado ainda conta | Mostrar "Simulado" quando a variável estiver ligada: expõe um detalhe de desenvolvimento ao usuário e precisaria ler o cenário fora de `src/health` |
| HS-D13 | O corpo de `healthRead.noData.body` perde a frase dos Ajustes e fica só com "As metas começam pelo mínimo e sobem conforme você cumpre." | Menor afirmação possível; o estado só é alcançável na F9 | Apontar para os Ajustes do iPhone (Saúde › Acesso a Dados): talvez certo na F9, mas é afirmação sobre o iOS que ninguém conferiu (HS-Q3) |
| HS-D14 | Os pilares de um perfil antigo não são recalculados | A spec limita o efeito à revisão; recalcular mudaria o Insight e o Perfil de um programa em andamento. Quem quiser o perfil limpo refaz o questionário (HS-P1) | Recalcular na leitura: muda dado mostrado sem pedido e sem regra escrita |

### 3. Dados (SQLite)

#### 3.1 Tabela e colunas

Nenhuma tabela nem coluna nova. Muda o conteúdo da coluna existente `profiles.baseline` (`TEXT`, `NULL`
permitido, criada em `src/data/migrations/0002_answers_profiles.ts:31`):

| Situação | Conteúdo gravado |
|----------|------------------|
| Sem leitura com dado (padrão, `noData`) | `NULL` |
| Leitura com dado, fonte `simulated` (só em desenvolvimento) | `{"avgDailySteps":…,"workoutsPerWeek":…,"avgSleepHours":…,"source":"simulated"}` |
| Leitura com dado, fonte `appleHealth` (F9) | o mesmo objeto com `"source":"appleHealth"` |
| Linha gravada antes desta fatia | objeto sem `source`, lido como `simulated` (HS-D8) |

#### 3.2 Migration

Nenhuma (decisão da spec). Nenhuma migration commitada é editada.

#### 3.3 Dados existentes

- **Programa em andamento:** streak, XP, Dia N, quests e metas gravadas não mudam. A quest `steps` de um
  programa antigo continua no plano com a meta já gravada (`program_quests.goal`); só não volta a ser sugerida
  nem oferecida como troca, porque a elegibilidade agora pede baseline real.
- **Revisão de programa antigo:** o baseline sem `source` é lido como `simulated`, então o motor ignora passos,
  treinos e sono dele nas sugestões, nas trocas e na frequência inicial de quest nova. O limite de sono passa a
  depender de `sleepSource`; com o mock, nunca dispara.
- **Pilares de perfil antigo:** continuam como foram gravados (HS-D14).
- **Export (F7):** o formato não muda de versão. O objeto `baseline` pode ter uma chave a mais (`source`), e o
  validador do backup aceita qualquer objeto nessa coluna. Um backup antigo, sem `source`, importa e é lido como
  `simulated`. `schemaVersion` fica como está.

**Mapa campo → origem (tarefa de ajuste):**

| Campo usado | Origem hoje | Origem depois |
|-------------|-------------|---------------|
| `healthSource` no onboarding | `reading.source` (`useOnboardingInputs.ts:41`) | igual |
| `healthSource` na revisão | `provider.source`, palpite (`loadReviewInput.ts:60`) | `profiles.baseline.source`, via mapper |
| Fonte do sono da revisão | nenhuma | `provider.source` (`loadReviewInput.ts`) |
| Fonte nos Ajustes | `provider.source` (`useHealthSource.ts:5`) | igual, mostrada como "nenhuma" fora de `appleHealth` |

### 4. Contrato: tipos do motor

```ts
// src/engine/profile/index.ts
export interface ProfileInput {
  signals: QuestionnaireSignals;
  baseline: HealthBaselineInput | null;
  /** Source of `baseline`; only a real reading moves the pillars. */
  healthSource: HealthDataSource | null; // novo, obrigatório
}

// src/engine/progression/review.ts
export interface WeekReviewInput {
  // ...campos atuais
  sleepHours: number | null;
  /** Source of `sleepHours`; only a real reading limits the sleep ramp. */
  sleepSource: HealthDataSource | null; // novo, obrigatório
}

// src/engine/health.ts (novo)
export function isMeasuredHealthSource(source: HealthDataSource | null): boolean;
export function measuredBaseline(
  baseline: HealthBaselineInput | null,
  source: HealthDataSource | null,
): HealthBaselineInput | null;
export function measuredWakeTime(input: { medianWakeTime: string | null; healthSource: HealthDataSource | null }): string | null;
export function measuredSleepHours(hours: number | null, source: HealthDataSource | null): number | null;
```

`PlannerInput` não muda de forma; muda o significado: `baseline` e `medianWakeTime` só contam com
`healthSource === "appleHealth"`. Os comentários de `context.ts:29` a `:34` passam a dizer isso.

**Quem quebra (compilação):** os chamadores de `buildProfile` (`useOnboardingInputs.ts:32`,
`OnboardingRepository.test.ts:39`, `planner.test.ts:983/1039/1047`, `profile.test.ts:220/353/364/365/371`) e
os montadores de `WeekReviewInput` (`loadReviewInput.ts`, helpers `reviewCase` em `progression.test.ts:87`,
`cardInput` em `weeklyReview.test.ts:82`, `nextCycle.test.ts:215`). `ReviewBaseInput` (`src/state/review.ts:6`)
herda o campo sozinho.

**Quem quebra (comportamento):** testes que passam `baseline` ou `medianWakeTime` com `healthSource: null` e
esperam o efeito do dado medido. O caso central é `RANGE_INPUT` em
`src/engine/__tests__/fixtures/builders.ts:123`, que monta a meta de `steps` com baseline e fonte nula; com a
regra nova, `planGoal(steps)` lança `INVALID_PLAN_INPUT`. Esses testes ganham `healthSource: "appleHealth"`:
a regra mudou de propósito, e o teste continua provando a mesma coisa sobre dado real. Lista provável (o
`/develop` confirma rodando a suíte): `planner.test.ts` (13 usos de `baselineBuilder`/`medianWakeTime`),
`journey.test.ts`, `currentDays.test.ts`, `profile.test.ts` (só os de `buildProfile`), `OnboardingRepository.test.ts`.

**Códigos de erro novos:** nenhum.

### 5. Motor

#### 5.1 Regras

| id | Regra | Origem | Constante | Teste |
|----|-------|--------|-----------|-------|
| HS-R1 | Só leitura com fonte `appleHealth` conta como medida | PRODUCT-SPEC § Integração › Antes da fase nativa ("Dado simulado nunca entra no perfil, no plano, nas metas nem na revisão") | `MEASURED_HEALTH_SOURCES = ["appleHealth"]` em `constants.ts` | `health.test.ts`: `simulated` e `null` não contam, `appleHealth` conta |
| HS-R2 | Pilares: as regras de passos, treinos e sono só valem com baseline medido | PRODUCT-SPEC § Perfil (tabela, linhas 143 a 150) + § Antes da fase nativa | (HS-R1) | `profile.test.ts`: `buildProfile` com baseline e `simulated` dá o mesmo perfil que com `baseline: null`; com `appleHealth`, Body e Rest mudam como hoje |
| HS-R3 | `steps` só é elegível com média de passos medida | PRODUCT-SPEC § Montagem do plano + § Antes da fase nativa; regra atual em `context.ts:49` a `:57` | (HS-R1) | `planner.test.ts`: baseline `simulated` com 8000 passos não põe `steps` no plano nem nas alternativas |
| HS-R4 | Meta de passos parte só da média medida; sem ela, `steps` na seleção é `INVALID_PLAN_INPUT` | idem; `goals.ts:75` a `:86` | (HS-R1) | `planner.test.ts`: `composePlan` com `steps` e baseline `simulated` lança `INVALID_PLAN_INPUT` com `field: "selection"` |
| HS-R5 | O horário de acordar e o de deitar partem da mediana medida; sem ela, começam no alvo de S3 | PRODUCT-SPEC § Montagem do plano, passo 2 + § Sem dados ("os horários vêm das respostas") | (HS-R1) | `planner.test.ts`: `medianWakeTime: "09:30"` com `simulated` dá `wake_time` com `start = target` do alvo, igual a `medianWakeTime: null` |
| HS-R6 | Dias de treino atuais vêm do Health só com fonte medida (já existe) | regra atual em `training.ts:7`; `engine-baseline-frequency` | (HS-R1) | testes atuais de `currentTrainingDays` (`planner.test.ts:750` a `:835`) continuam passando depois de trocar a comparação pelo acessor |
| HS-R7 | Limite do sono da revisão só com sono medido | PRODUCT-SPEC § Progressão, "Limite do sono" ("sono medido") + § Antes da fase nativa | (HS-R1) | `progression.test.ts`: `sleepHours: 5` com `sleepSource: "simulated"` não segura a rampa; com `appleHealth`, segura (os testes atuais, com o helper passando `appleHealth`) |
| HS-R8 | Sugestão e troca da revisão seguem HS-R3 | PRODUCT-SPEC § Progressão (sugestões) + § Antes da fase nativa; `review.ts:179`, `alternatives.ts:28` | (HS-R1) | `weeklyReview.test.ts` ou `progression.test.ts`: com baseline `simulated`, a sugestão nunca é `steps` mesmo quando ela seria a primeira com baseline `appleHealth` |
| HS-R9 | Invariante do "sinal de pronto": dado simulado não muda nem o perfil nem o plano | spec, "Sinais de pronto" | nenhuma | `health.test.ts` ou `planner.test.ts`: para as mesmas respostas, `buildProfile` + `buildPlan` com baseline `typical`, mediana e `simulated` dão `toEqual` ao resultado com tudo `null` |

Nenhuma regra sem origem. Nenhum número novo: a única constante nova é a lista de fontes medidas.

#### 5.2 Pureza e determinismo

Os acessores são funções puras de entrada para saída. Nada de relógio. A fonte `null` conta como não medida.

#### 5.3 Casos de referência

As fixtures `life-reset-run-1/2` não existem (`docs/PENDING.md`). O caso de referência que existe,
"Saúde e Mente, B2 1 dia, academia" (`currentDays.test.ts:358`), usa `healthSource` explícito; o `/develop`
confere se ele passa `baseline` com fonte nula esperando efeito e, se passar, troca para `appleHealth` com a
justificativa no handoff. As gravações do Life Reset vêm do app de referência, que lia o Apple Health de
verdade: quando as fixtures existirem, elas usam `appleHealth`.

#### 5.4 Catálogo

Nenhuma quest muda.

### 6. Saúde

- O provider lido continua sendo o `MockHealthProvider` (`src/health/index.ts:6`). Só o padrão muda:
  `parseMockHealthScenario(undefined | valor desconhecido)` passa a devolver `noData`.
- Cenários: `typical`, `noSleep`, `noData`, `denied`, `shortSleep`, sem mudança. O "sem dados" já é coberto.
- **Ligar o simulado em desenvolvimento e no `/test`:**
  `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical pnpm web --clear` (o Metro embute a variável na hora do bundle; sem
  `--clear` o cache pode servir o valor antigo, como registrado no `weekly-review/test/report.md:200`). Com a
  variável, o provider devolve números, mas o motor os ignora: o efeito visível é só o `source` e as leituras
  cruas, que nenhuma tela mostra.
- Sem permissão (`denied`) ou sem dados: o fluxo segue igual, a tela mostra o estado `unavailable` (fonte
  `simulated`).
- Nada sai do aparelho.

### 7. Telas

#### 7.1 Rotas

Nenhuma rota nova. `app/(onboarding)/health.tsx` continua entre as perguntas e `/result`. `app/settings.tsx`
não muda; muda o `HealthSourceCard`.

#### 7.2 Hooks

- `useHealthRead` (`src/features/onboarding/useHealthRead.ts`): ganha o estado `unavailable`. Ordem: leitura
  ainda não feita → `loading`; leitura com fonte não medida → `unavailable`; leitura nula ou sem dado →
  `noData`; senão → `ready`.
- `useOnboardingInputs`: passa `healthSource` a `buildProfile` e expõe `healthSource` em `OnboardingInputs`.
- `useConfirmOnboarding`: repassa `inputs.healthSource` ao `OnboardingRepository.complete`.
- `loadReviewInput`: usa `profile.healthSource` e preenche `sleepSource: provider.source`.
- `useHealthSource`: sem mudança.

#### 7.3 Blocos da tela e quem atende

O protótipo não tem artboard da tela sem números (`docs/SCREENS.md:269`); o padrão indicado é "hero com cena",
que a tela já usa (`IllustratedScreen` com `onboardingScene("health")`).

| Bloco | Componente | Existe? |
|-------|-----------|---------|
| Cena e título "Seu ponto de partida" | `IllustratedScreen` + `healthRead.title` | sim |
| Card "chega na versão nativa" (eyebrow, título, corpo) | `Card` + `SectionLabel` + `AppText`, igual ao bloco `noData` atual (`health.tsx:38` a `:44`) | sim, só textos novos |
| Botão "Continuar" | `Button` | sim |
| Números (`HealthSummaryCard`) | não aparece fora de `appleHealth` | sim, fica para a F9 |

Direção visual: sem mudança de estilo; a tela fica mais curta (cena, título, um card, botão). A skill
`brainstorming` não se aplica: não há UI nova, só a remoção de blocos e a troca de texto.

#### 7.4 Estados

| Tela | Estado | Quando | O que mostra |
|------|--------|--------|--------------|
| Health | `loading` | leitura em andamento | indicador + `healthRead.loading` (sem mudança) |
| Health | `unavailable` | fonte não medida (todo o período até a F9) | card `healthRead.unavailable.*`; sem `intro`, sem a linha "simulados", sem números |
| Health | `noData` | fonte medida sem dado (F9) | `intro` + card `noData` com o corpo novo |
| Health | `ready` | fonte medida com dado (F9) | `intro` + `HealthSummaryCard` |
| Settings | card da fonte | sempre | "Fonte dos dados: Nenhuma por enquanto" + frase; com `appleHealth`, "Apple Health" sem frase |

O botão "Continuar" fica desabilitado só em `loading` (como hoje). Toque repetido: navegação simples, sem
gravação.

### 8. i18n

Chaves novas, editadas e removidas (pt-BR é a referência; en é tradução fiel). Texto final na seção 10.6.

```
healthRead
  simulated                      removida
  unavailable.eyebrow            nova
  unavailable.title              nova
  unavailable.body               nova
  noData.body                    editada (sem "em Ajustes")
settings.health
  source.simulated               removida
  source.none                    nova
  simulatedHint                  removida
  notConnectedHint               nova
  sourceA11y                     sem mudança
```

Nenhum `errors.<CODE>` novo.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| motor | `src/engine/__tests__/health.test.ts` (novo) | HS-R1 e os quatro acessores; HS-R9 (perfil e plano iguais com simulado e sem dado) |
| motor | `profile.test.ts` | HS-R2 |
| motor | `planner.test.ts` | HS-R3, HS-R4, HS-R5, HS-R6 (existentes) |
| motor | `progression.test.ts`, `weeklyReview.test.ts` | HS-R7, HS-R8 |
| dados | `src/data/__tests__/ProfileRepository.test.ts` | grava e lê `source`; linha legada (JSON sem `source`, inserida por SQL cru no adapter em memória) volta com `healthSource: "simulated"` e baseline sem a chave; valor desconhecido também vira `simulated`; baseline nulo dá `healthSource: null` |
| dados | `OnboardingRepository.test.ts` | a transação grava a fonte junto do baseline |
| dados | `backupFormat.test.ts` ou `BackupRepository.test.ts` | um backup com baseline sem `source` importa e, lido pelo repositório, sai como `simulated` (se o fixture de backup já tiver baseline, basta uma asserção nele) |
| saúde | `MockHealthProvider.test.ts` | `parseMockHealthScenario(undefined)`, `""` e `"NODATA"` → `noData`; `getHealthProvider().getBaseline` sem variável devolve tudo nulo |
| i18n | `onboardingTexts.test.ts` | `healthRead.noData.body` não cita Ajustes/Settings; `healthRead.unavailable.body` cita a versão nativa |
| i18n | `settingsTexts.test.ts` | leitor de tela lê "Nenhuma por enquanto" / "None yet" e "Apple Health"; os dois nomes são diferentes |
| i18n | `parity.test.ts` | paridade (existente) |

Telas não têm teste unitário; viram a passada da seção 10.

### 10. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en. Instalação do zero = banco do navegador limpo (OPFS apagado).

| id | Fluxo | Como produzir | Esperado |
|----|-------|---------------|----------|
| HS-T1 | Onboarding até a tela de saúde, sem variável | `pnpm web` | Cena, título, um card dizendo que a leitura chega na versão nativa; nenhum número, nenhum "Sem dados" por métrica, nenhuma menção a "simulado" ou a Ajustes; "Continuar" leva ao perfil |
| HS-T2 | Mesma tela com o simulado ligado | `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical pnpm web --clear` | Igual a HS-T1 |
| HS-T3 | Sinal de pronto: perfil e plano iguais com e sem simulado | Responder o questionário com as mesmas respostas (anotar), incluindo S2 = "Acordar mais cedo" e B2 com algum treino, nas duas subidas (HS-T1 e HS-T2) | Pilares, foco e tipo no `Result` idênticos; no `Plan`, a mesma lista de quests, sem `steps`, e o mesmo horário de acordar (no alvo de S3) |
| HS-T4 | Ajustes | abrir Ajustes nas duas subidas | "Fonte dos dados: Nenhuma por enquanto" e a frase nova; leitor de tela (rótulo de acessibilidade) lê a fonte |
| HS-T5 | Revisão semanal sem limite de sono simulado | subida com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=shortSleep --clear`, programa com `acordar`, relógio deslocado até a revisão (`hrpgClockOffsetMs`, como na `milestones-phases`) e semana marcada | A quest de sono avança normalmente; nenhum aviso de limite de sono |
| HS-T6 (opcional) | Perfil antigo | importar um backup cujo `profiles.baseline` não tenha `source` e cujo programa tenha revisão pendente | A revisão abre sem erro e não sugere `steps` |

O estado `ready` e o `noData` da tela de saúde não são alcançáveis antes da F9 (fonte sempre `simulated`); não
há o que percorrer neles. O `/test` não reprova por isso.

**Só no iPhone (🔒):**

- 🔒 Abrir a versão no Expo Go com um programa já em andamento (SQLite nativo com baseline antigo) e ver a
  revisão seguinte sem sugestão de `steps` e sem limite de sono.
- 🔒 Refazer o questionário no iPhone e conferir o perfil novo sem o efeito do simulado (HS-P1).
- 🔒 VoiceOver no card da tela de saúde e no card dos Ajustes.

## Etapa 2. Blueprint técnico

### 10.1 Engine

`src/engine/constants.ts`, junto de `HEALTH_BASELINE_DAYS`:

```ts
// Before the native build the app reads no health data; a simulated reading never counts as a measurement.
export const MEASURED_HEALTH_SOURCES: readonly HealthDataSource[] = ["appleHealth"];
```

`src/engine/health.ts` (novo):

```ts
import { MEASURED_HEALTH_SOURCES } from "./constants";
import type { HealthBaselineInput, HealthDataSource } from "./types";

export function isMeasuredHealthSource(source: HealthDataSource | null): boolean {
  return source !== null && MEASURED_HEALTH_SOURCES.includes(source);
}

export function measuredBaseline(
  baseline: HealthBaselineInput | null,
  source: HealthDataSource | null,
): HealthBaselineInput | null {
  return isMeasuredHealthSource(source) ? baseline : null;
}

export function measuredWakeTime(input: {
  medianWakeTime: string | null;
  healthSource: HealthDataSource | null;
}): string | null {
  return isMeasuredHealthSource(input.healthSource) ? input.medianWakeTime : null;
}

export function measuredSleepHours(hours: number | null, source: HealthDataSource | null): number | null {
  return isMeasuredHealthSource(source) ? hours : null;
}
```

Pseudo-diffs:

```diff
 // src/engine/profile/index.ts
 export interface ProfileInput {
   signals: QuestionnaireSignals;
   baseline: HealthBaselineInput | null;
+  healthSource: HealthDataSource | null;
 }
 export function buildProfile(input: ProfileInput): Profile {
-  const pillars = computePillars(input.signals, input.baseline);
+  const pillars = computePillars(input.signals, measuredBaseline(input.baseline, input.healthSource));
```

```diff
 // src/engine/planner/context.ts
 function hasStepsBaseline(input: PlannerInput): boolean {
-  return (input.baseline?.avgDailySteps ?? null) !== null;
+  return (measuredBaseline(input.baseline, input.healthSource)?.avgDailySteps ?? null) !== null;
 }
```

```diff
 // src/engine/planner/goals.ts
 export function wakeWindow(input: PlannerInput) {
   ...
-  const current = input.medianWakeTime === null ? null : parseClock(input.medianWakeTime);
+  const median = measuredWakeTime(input);
+  const current = median === null ? null : parseClock(median);
 ...
     case "steps_from_baseline": {
-      const baselineSteps = input.baseline?.avgDailySteps;
+      const baselineSteps = measuredBaseline(input.baseline, input.healthSource)?.avgDailySteps;
```

```diff
 // src/engine/planner/training.ts
-  const measured = input.healthSource === "appleHealth" ? (input.baseline?.workoutsPerWeek ?? null) : null;
+  const measured = measuredBaseline(input.baseline, input.healthSource)?.workoutsPerWeek ?? null;
```

```diff
 // src/engine/progression/review.ts
 export interface WeekReviewInput {
   sleepHours: number | null;
+  sleepSource: HealthDataSource | null;
 }
 ...
+    const measuredSleep = measuredSleepHours(input.sleepHours, input.sleepSource);
     const sleepLimited =
       outcome === "advance" &&
       sleepGoal &&
-      input.sleepHours !== null &&
-      input.sleepHours < SLEEP_RAMP_MIN_HOURS;
+      measuredSleep !== null &&
+      measuredSleep < SLEEP_RAMP_MIN_HOURS;
```

`validateSleepHours(input.sleepHours)` continua validando o número cru (um valor negativo segue sendo erro,
com qualquer fonte). `validatePlannerInput` continua validando o formato de `medianWakeTime` com qualquer fonte.

Comentários de `PlannerInput` (`context.ts:29` a `:34`) e de `ProfileInput` atualizados para dizer que
`baseline` e `medianWakeTime` só contam com fonte medida.

Fixture: `RANGE_INPUT` em `fixtures/builders.ts:123` ganha `healthSource: "appleHealth"`. `plannerInputBuilder`
continua com `healthSource: null`. Helpers de revisão (`reviewCase`, `cardInput`) passam
`sleepSource: "appleHealth"` por padrão e aceitam sobrescrever.

### 10.2 Data

```diff
 // src/data/mappers/profileMapper.ts
 export interface StoredProfile {
   baseline: HealthBaselineInput | null;
+  /** Where the baseline came from; null without a baseline. Rows saved before the source existed read as simulated. */
+  healthSource: HealthDataSource | null;
 }

 export function profileToParams(
   answersId: number,
   profile: Profile,
   baseline: HealthBaselineInput | null,
+  healthSource: HealthDataSource | null,
   createdAt: string,
 ): SqlValue[] {
   ...
-    baseline === null ? null : JSON.stringify(baseline),
+    baseline === null ? null : JSON.stringify(healthSource === null ? baseline : { ...baseline, source: healthSource }),
```

Leitura:

```ts
// Every baseline saved before the source was recorded came from the simulated provider.
const LEGACY_BASELINE_SOURCE: HealthDataSource = "simulated";

function parseBaseline(text: string | null): { baseline: HealthBaselineInput | null; healthSource: HealthDataSource | null } {
  if (text === null) return { baseline: null, healthSource: null };
  const { source, ...baseline } = JSON.parse(text) as HealthBaselineInput & { source?: unknown };
  const healthSource = HEALTH_DATA_SOURCES.find((known) => known === source) ?? LEGACY_BASELINE_SOURCE;
  return { baseline, healthSource };
}
```

Repositórios:

- `SaveProfileInput` e `CompleteOnboardingInput` ganham `healthSource: HealthDataSource | null`.
- `ProfileRepository.save` repassa ao mapper; `OnboardingRepository.complete` repassa ao `ProfileRepository`.
- `getLatest` devolve `healthSource` via `rowToStoredProfile`.

Sem SQL novo, sem migration, sem mudança em `src/data/backup/`.

### 10.3 Health

```diff
 // src/health/MockHealthProvider.ts
-/** Scenario named by a build-time variable; anything unknown falls back to `typical`. */
+/** Scenario named by a build-time variable; without it, or with anything unknown, the app has no health data. */
 export function parseMockHealthScenario(value: string | undefined): MockHealthScenario {
-  return MOCK_HEALTH_SCENARIOS.find((scenario) => scenario === value) ?? "typical";
+  return MOCK_HEALTH_SCENARIOS.find((scenario) => scenario === value) ?? "noData";
 }
```

O construtor `new MockHealthProvider()` continua com `typical` como padrão: os testes do provider o usam assim
e ele não é o caminho do app. Comentário de `src/health/index.ts:7` atualizado: a variável liga o simulado em
desenvolvimento e teste; sem ela, o app fica sem dado de saúde. Comentário de `HealthSource` em `types.ts:39`:
"the simulated provider until the HealthKit build; simulated data never counts as a measurement".

### 10.4 UI (`src/ui`)

Nada.

### 10.5 App, features e estado

```diff
 // src/features/onboarding/useHealthRead.ts
 export type HealthRead =
   | { status: "loading" }
+  | { status: "unavailable" }
   | { status: "noData" }
   | { status: "ready"; reading: HealthReading };
 ...
   if (reading === undefined) return { status: "loading" };
+  if (reading !== null && !isMeasuredHealthSource(reading.source)) return { status: "unavailable" };
   return hasHealthData(reading) ? { status: "ready", reading } : { status: "noData" };
```

```diff
 // app/(onboarding)/health.tsx (corpo)
-      <AppText>{t("healthRead.intro")}</AppText>
-      <AppText variant="label" tone="muted">{t("healthRead.simulated")}</AppText>
+      {health.status === "ready" || health.status === "noData" ? <AppText>{t("healthRead.intro")}</AppText> : null}
       {health.status === "loading" ? (...)
+      ) : health.status === "unavailable" ? (
+        <Card>
+          <SectionLabel>{t("healthRead.unavailable.eyebrow")}</SectionLabel>
+          <AppText variant="heading" accessibilityRole="header">{t("healthRead.unavailable.title")}</AppText>
+          <AppText tone="muted">{t("healthRead.unavailable.body")}</AppText>
+        </Card>
       ) : health.status === "noData" ? (...)
```

```diff
 // src/features/onboarding/useOnboardingInputs.ts
 export interface OnboardingInputs {
   baseline: HealthBaselineInput | null;
+  healthSource: HealthDataSource | null;
 }
 function toInputs(...) {
+  const healthSource = reading?.source ?? null;
-  const profile = buildProfile({ signals, baseline });
+  const profile = buildProfile({ signals, baseline, healthSource });
-  return { answers, profile, baseline, planner: { ..., healthSource: reading?.source ?? null, ... } };
+  return { answers, profile, baseline, healthSource, planner: { ..., healthSource, ... } };
```

```diff
 // src/features/onboarding/useConfirmOnboarding.ts
           baseline: inputs.baseline,
+          healthSource: inputs.healthSource,
```

```diff
 // src/features/review/loadReviewInput.ts
         baseline: profile.baseline,
-        // The profile does not keep where its baseline came from; the provider in use is the best guess.
-        healthSource: profile.baseline === null ? null : provider.source,
+        healthSource: profile.healthSource,
 ...
       sleepHours,
+      sleepSource: provider.source,
```

```diff
 // src/features/settings/HealthSourceCard.tsx
-  const value = t(`settings.health.source.${source}`);
+  const measured = isMeasuredHealthSource(source);
+  const value = measured ? t("settings.health.source.appleHealth") : t("settings.health.source.none");
 ...
-      {source === "simulated" ? <AppText tone="muted">{t("settings.health.simulatedHint")}</AppText> : null}
+      {measured ? null : <AppText tone="muted">{t("settings.health.notConnectedHint")}</AppText>}
```

`src/state/onboarding.ts`: sem mudança (`HealthReading.source` já existe).

### 10.6 i18n

| Chave | pt-BR | en |
|-------|-------|----|
| `healthRead.unavailable.eyebrow` | Apple Health | Apple Health |
| `healthRead.unavailable.title` | A leitura chega na versão nativa | Reading arrives in the native version |
| `healthRead.unavailable.body` | Por enquanto o app não lê o Apple Health. Seu perfil, o plano e as metas saem só das suas respostas. | For now the app doesn't read Apple Health. Your profile, plan and goals come from your answers alone. |
| `healthRead.noData.body` | As metas começam pelo mínimo e sobem conforme você cumpre. | Goals start at the minimum and rise as you keep up. |
| `settings.health.source.none` | Nenhuma por enquanto | None yet |
| `settings.health.notConnectedHint` | Nesta versão o app não lê o Apple Health. Perfil, plano, metas e revisão semanal saem só das suas respostas; a leitura chega na versão nativa. | In this version the app doesn't read Apple Health. Profile, plan, goals and the weekly review come from your answers alone; reading arrives in the native version. |

Removidas nos dois idiomas: `healthRead.simulated`, `settings.health.source.simulated`,
`settings.health.simulatedHint`. Usar `/i18n-sync`.

### 10.7 Docs

- `docs/SCREENS.md`: linha de `Health` e de `HealthEmpty` (87 e 88) e o fluxo das linhas 140 a 144 passam a
  dizer que, até a F9, a tela mostra só o estado "a leitura chega na versão nativa"; a linha 269 continua até
  o artboard existir.
- `AGENTS.md` § Saúde: o `MockHealthProvider` começa sem dados; o simulado com números se liga por
  `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` e o motor o ignora pela fonte.
- `docs/PRODUCT-SPEC.md` e `docs/KNOWLEDGE-BASE.md`: sem mudança (a regra já está lá).

### 10.8 Ordem de implementação e commits

1. `feat(engine): count only measured health readings` (constante, `health.ts`, profile, planner, review,
   fixtures e testes).
2. `feat(data): save the health source with the profile baseline` (mapper, repositórios, testes).
3. `feat(health): start the mock provider without health data` (padrão `noData`, testes).
4. `feat(app): health screen and settings card without simulated data` (`useHealthRead`, `health.tsx`,
   `useOnboardingInputs`, `useConfirmOnboarding`, `loadReviewInput`, `HealthSourceCard`).
5. `feat(i18n): texts for the health screen before the native build` (pt-BR, en, testes de texto).
6. `docs(docs): health screen state before the native build` (SCREENS.md) e `docs(claude)` para o AGENTS.md.
7. `docs(features): health-no-simulated-data`.

Os commits 1 a 4 não compilam isolados se o tipo novo for obrigatório e os chamadores ficarem para depois; o
`/review` pode juntar o ajuste mínimo de chamador no commit da camada que muda o tipo, como nas fatias anteriores.

## Pendências manuais

- **HS-P1. Refazer o questionário depois de instalar** (opcional). Por quê: os pilares de um perfil gravado
  antes desta versão saíram do simulado e não são recalculados (HS-D14). Como: Ajustes › Refazer o
  questionário. Vai para `docs/PENDING.md` no `/review`.
- **HS-P2. Conferir no iPhone a revisão de um programa antigo** (🔒). Por quê: o SQLite nativo com baseline sem
  fonte só existe no aparelho. Como: abrir a versão no Expo Go e, na próxima revisão, ver que não há sugestão
  de `steps` nem aviso de limite de sono.

O `/develop` não satisfaz essas pendências e o `/test` não reprova por elas.

## Pós-entrega

- Expo Go pega a mudança sozinho; não há build novo nem permissão nova.
- Sem migration; nada a exportar antes. O rollback é reverter os commits: o baseline gravado com `source`
  continua legível pela versão anterior (o `JSON.parse` antigo ignora a chave a mais).

## Perguntas em aberto

**HS-Q1. Como o `/test` vê telas com dado de saúde?**
Opções: (a) aceitar que, antes da F9, nenhum estado com dado medido é alcançável no navegador e cobrir esses
ramos no Vitest com `appleHealth`; (b) uma variável de desenvolvimento que marque o mock como `appleHealth`.
**Adotada: (a).** A (b) contradiz o PRODUCT-SPEC § Antes da fase nativa ("dado simulado nunca entra no perfil,
no plano, nas metas nem na revisão"). Quem quiser um programa com `steps` no navegador importa um backup que o
tenha.

**HS-Q2. Recalcular os pilares de perfis antigos?**
Opções: (a) não recalcular e deixar o refazer do questionário como saída (HS-P1); (b) recalcular na leitura a
partir das respostas gravadas. **Adotada: (a)**, porque a spec limita o efeito à revisão e a (b) muda o Insight
e o Perfil de um programa em andamento.

**HS-Q3. O que o estado "sem dados" deve sugerir na F9?**
Opções: (a) só "as metas começam pelo mínimo" (adotada agora); (b) apontar os Ajustes do iPhone, em Saúde, para
liberar o acesso. **Adotada: (a)**, a menor afirmação. Decidir no `/analyze` da `native-healthkit`, quando o
comportamento do iOS puder ser conferido.

**HS-Q4. O card dos Ajustes deve mostrar "Simulado" quando a variável estiver ligada?**
Opções: (a) "Nenhuma por enquanto" em qualquer caso fora de `appleHealth`; (b) "Simulado" com a variável.
**Adotada: (a)**, porque nada simulado é usado e a (b) leva um detalhe de desenvolvimento ao usuário.
