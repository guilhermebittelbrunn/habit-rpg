# Plano: wake-anchor (acordar no horário preso à âncora Acordar)

Spec de origem: [`specs/wake-anchor.md`](../../../../specs/wake-anchor.md) (F2, `approved`, esforço P,
`depends_on: []`, `contends_on: [src/engine/planner/anchors.ts]`). O usuário aprovou a regra em 2026-11-17: a quest de
acordar fica presa à âncora Acordar e não transborda para outra âncora quando Acordar está cheia.

Plano escrito numa rodada autônoma do `/cycle` (2026-11-17), sem perguntas ao usuário. Ordem de decisão: a spec, o
`PRODUCT-SPEC.md` e o padrão do repo, e na ambiguidade real o menor raio de impacto. As linhas citadas valem para o
disco de hoje (`main` = `fac903a` mais a auditoria do backlog, que só mexe em `specs/` e `docs/features/*/spec.md`).

Numeração própria com prefixo `WA-`: regras `WA-R`, testes `WA-T`, decisões `WA-D`, pendências `WA-P`, perguntas
`WA-Q`, critérios `WA-C`.

---

## Etapa 1. Análise

### 1. Contexto

Com S2 = "Acordar mais cedo", o plano ganha a quest "Acordar no horário" (`wake_on_time`). A base universal (água e
limite de redes) entra antes dela (`src/engine/planner/select.ts:72` e `:74`) e ocupa as duas vagas da âncora Acordar
(`MAX_QUESTS_PER_ANCHOR = 2`, `src/engine/constants.ts:301`). Quando a quest de acordar chega ao passo 7, o picker
(`src/engine/planner/anchors.ts:32-35`) manda ela para a âncora marcada com vaga mais próxima de Acordar. Daí saem
frases como "Depois do café da manhã, eu vou levantar às 07:00" e "Depois do almoço, eu vou levantar às 06:00", no
card da Hoje, no plano do onboarding e no lembrete diário.

O limite de redes vai para Acordar mesmo sem ter Acordar como padrão: o padrão dele é `arrive_home`
(`src/engine/catalog/quests.ts:32`) e, quando essa âncora não foi marcada, a referência vira a do horário preferido
(`PREFERRED_TIME_ANCHOR.morning = "wake_up"`, `src/engine/constants.ts:302-303`).

Resumo em uma frase: com Acordar marcada em S11, `wake_on_time` sempre recebe a âncora Acordar, mesmo com as duas
vagas ocupadas, e conta na carga dela como qualquer outra quest.

**Objetivos**

- A frase da quest de acordar começa por "Depois de acordar" / "After I wake up" em todo plano novo com Acordar
  marcada.
- A âncora que a pessoa escolhe na edição do plano continua vencendo.
- A regra vale nos dois chamadores do picker (montagem do plano e revisão semanal), porque a mudança fica no próprio
  picker.

**Fora de escopo** (da spec, "Fora do corte")

- Corrigir planos já gravados. A revisão e o ciclo seguinte reaproveitam a âncora gravada.
- Reescrever a frase se–então da quest de acordar ("Depois de acordar, eu vou levantar às 07:00" continua com o verbo
  repetido).
- Reservar a vaga de Acordar e empurrar outra quest para outro momento.

**Corte mínimo**: uma condição no `createAnchorPicker` e os testes do motor. Nenhuma outra camada muda. No dia
seguinte, quem refaz o questionário no iPhone já vê a frase certa.

**Camadas impactadas**: só `engine`. `data`, `health`, `ui`, `app` e `i18n` ficam iguais (as chaves
`ifThen.anchors.wake_up` já existem: `src/i18n/pt-BR.ts:1150`, `src/i18n/en.ts:1151`).

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências entre features**: nenhuma. A spec tem `depends_on: []`. As três features que vêm depois nesta rodada
(`closed-days`, `findings-sweep`, `companion`) não tocam `src/engine/planner/anchors.ts` nem os testes de âncora; este
plano não mexe nos arquivos delas.

**Muda regra do motor?** Sim, o passo 7 do PRODUCT-SPEC ganha uma exceção. O `PRODUCT-SPEC.md` não é editado nesta
rodada: o texto proposto está na spec e vai como `WA-Q2`.

#### 1.1 Fontes lidas

- `specs/wake-anchor.md` (inteira).
- `docs/PRODUCT-SPEC.md` § Montagem do plano, passo 2 (linha 223) e passo 7 (linha 229); § Encadeamento (linha 314).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra, regras 1 (âncora, momento fixo da rotina) e 2 (frase "Depois de
  [âncora], eu vou [ação]").
- Os três `/test` que observaram o defeito: `docs/features/exercise-baseline/test/report.md:108` (O1),
  `docs/features/language-toggle-fix/test/report.md:79` e `docs/features/onboarding-questionnaire/test/report.md:56`
  (T10, "After dinner, I will get up at 06:50").
- Código: `src/engine/planner/anchors.ts`, `compose.ts`, `select.ts`, `edit.ts:51-63`, `alternatives.ts:35`,
  `journey.ts:77`, `src/engine/progression/review.ts:180-190` e `:365-388`, `src/engine/progression/nextCycle.ts:72`,
  `src/engine/catalog/quests.ts:14-46`, `src/engine/constants.ts:213-225` e `:301-307`, os testes
  `src/engine/__tests__/planner.test.ts:623-686` e `:1055-1072`, `progression.test.ts:1055-1095` e
  `src/engine/__tests__/fixtures/builders.ts`.
- Telas que mostram a frase (sem mudança): `app/(onboarding)/if-then.tsx`, `app/(onboarding)/plan-review.tsx`,
  `src/features/onboarding/usePlanText.ts`, `src/features/today/TodayQuestList.tsx`,
  `src/features/reminders/reminderRequests.ts`; artboards `Plan`, `AnchorEdit`, `Main`, `QuestDetail` e
  `Notifications` em `docs/SCREENS.md:91-93`.

**Referências não lidas**: nenhuma. A tarefa não usa print nem artboard novo.

#### 1.2 Quem chama o picker e o que muda em cada um

| Chamador | Linha | O que acontece com `wake_on_time` |
|----------|-------|-----------------------------------|
| `composePlan` (onboarding: rascunho, resumo da jornada e confirmação) | `src/engine/planner/compose.ts:29`, `:50`; usado em `src/features/onboarding/usePlanDraft.ts:88`, `useConfirmOnboarding.ts:42`, `src/engine/planner/journey.ts:77` | Muda: sem âncora escolhida, vai para Acordar. É aqui que a frase errada nascia. |
| `applyReviewChoices` (revisão semanal) | `src/engine/progression/review.ts:365-388` | Na prática, nada. As quests mantidas são reprocessadas com a âncora gravada como `chosen` (`:367`), e o `chosen` vence. A quest de acordar nunca entra pela revisão: sugestão e troca excluem `STEP_RESTRICTED_QUESTS` (`review.ts:189`, `alternatives.ts:35`). A regra fica coberta porque o picker é o mesmo. |
| `nextCycle` (ciclo depois do Dia 66) | `src/engine/progression/nextCycle.ts:72` | Não chama o picker: copia `quest.anchor`. Plano antigo leva a âncora antiga para o ciclo seguinte. |
| `setQuestAnchor` (edição no `if-then`) | `src/engine/planner/edit.ts:59-63` | Grava o `anchor` da seleção, que chega ao picker como `chosen` e vence a regra nova. |

#### 1.3 Medição antes de planejar

Para saber quais expectativas existentes mudariam, rodei a suíte inteira com o `createAnchorPicker` substituído por
um `vi.mock` com a regra nova (config temporária do Vitest, apagada depois; nada ficou no repo).

- Suíte atual: 96 arquivos, 2304 testes, todos passando.
- Com a regra nova: 96 arquivos, 2304 testes, todos passando. **Nenhuma expectativa existente muda.** O risco da spec
  ("planos de referência dos testes do planner com S2 = Acordar mais cedo mudam a âncora do acordar") não se confirma:
  nenhum teste atual afirma a âncora de `wake_on_time` num plano com Acordar cheia.

Planos gerados com `buildPlan` sobre `plannerInputBuilder` (S2 = `wake_earlier`, S3 = `between_6_7`, S10 = manhã,
30 minutos por dia), antes e depois da regra:

| S11 marcado | Antes | Depois |
|-------------|-------|--------|
| Acordar, Café da manhã (O1 da `exercise-baseline`) | água@Acordar, redes@Acordar, **acordar@Café**, leitura@Café | água@Acordar, redes@Acordar, **acordar@Acordar**, leitura@Café |
| Acordar, Almoço, Deitar (observação da `language-toggle-fix`) | água@Acordar, redes@Acordar, **acordar@Almoço**, leitura@Deitar | água@Acordar, redes@Acordar, **acordar@Acordar**, leitura@Deitar |
| Acordar, Jantar (T10 da `onboarding-questionnaire`) | água@Acordar, redes@Acordar, **acordar@Jantar**, leitura@Jantar | água@Acordar, redes@Acordar, **acordar@Acordar**, leitura@Jantar |
| Acordar, Café, sem limite de quests nem de minutos | ..., acordar@Café, leitura@Café, **foco@Acordar** | ..., acordar@Acordar, leitura@Café, **foco@Café** |
| Almoço, Jantar (sem Acordar) | água@Almoço, redes@Almoço, acordar@Jantar, leitura@Jantar | igual |
| Só Acordar | tudo em Acordar | igual |

Nos três planos observados, só a quest de acordar muda de âncora, como pede o sinal de pronto da spec. A quarta linha
mostra um efeito que a spec não descreve: com mais quests, a vaga que o acordar deixa de ocupar no Café é usada por
uma quest que antes transbordava para Acordar (o bloco de foco). É o passo 7 funcionando: a quest seguinte acha
vaga mais perto. Fica registrado em `WA-Q3`.

### 2. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. A âncora já é gravada por quest em `quests_state` na confirmação do plano;
o valor gravado passa a ser `wake_up` nos planos novos. O formato do export não muda.

**Programa em andamento**: continua igual. Streak, XP e Dia N não são tocados. A âncora gravada de um plano antigo não
muda (ver `WA-P1`).

### 3. Contrato (tipos do motor)

Nenhum tipo novo ou alterado. A assinatura de `createAnchorPicker(signals): (quest, chosen?) => Anchor` fica igual.
Nenhum código de `EngineError` novo.

### 4. Motor

#### 4.1 Regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| WA-R1 | Com Acordar (`wake_up`) marcada em S11 e sem âncora escolhida pela pessoa, `wake_on_time` recebe Acordar, mesmo que ela já tenha `MAX_QUESTS_PER_ANCHOR` quests. | Spec `wake-anchor` aprovada pelo usuário em 2026-11-17; PRODUCT-SPEC § Montagem do plano, passo 7 (texto proposto na spec); KB regras 1 e 2 (o gatilho da quest de acordar é o próprio despertar) | `WAKE_QUEST` (existe, `constants.ts:213`); a âncora vem de `quest.anchorDefault` do catálogo (`wake_up`, `quests.ts:42`) | WA-T1, WA-T5, WA-T6, WA-T7 |
| WA-R2 | A quest de acordar presa a Acordar conta na carga de Acordar, como as outras. | Spec, corte mínimo ("A quest conta na carga da âncora, como as outras") | `MAX_QUESTS_PER_ANCHOR` (existe) | WA-T2, WA-T8 |
| WA-R3 | A âncora escolhida pela pessoa vence a regra do acordar. | Spec, corte mínimo; padrão vigente `chosen ?? ...` (`anchors.ts:35`) | nenhuma | WA-T4 |
| WA-R4 | Sem Acordar marcada em S11, a quest de acordar segue a regra geral do passo 7 (âncora marcada com vaga mais próxima). | Recomendação da própria spec ("Perguntas em aberto"), adotada; PRODUCT-SPEC passo 7 | nenhuma | WA-T3 |

Nenhuma regra fica sem origem; nenhuma constante provisória.

#### 4.2 Pureza e determinismo

A mudança é uma condição a mais numa função pura. Não entra `now`, aleatoriedade nem I/O. A ordem continua a do
plano: quem entra antes escolhe antes (`anchors.ts:21-22`).

#### 4.3 Catálogo

Sem mudança. `wake_on_time` já tem `anchorDefault: "wake_up"` (`src/engine/catalog/quests.ts:42`). Os testes da regra
afirmam a âncora literal `"wake_up"`, então uma mudança futura no catálogo quebra o teste em vez de mudar a regra em
silêncio.

#### 4.4 Erros

N/A.

### 5. Telas

Nenhuma tela, hook ou componente muda. A frase nova aparece sozinha onde a âncora já é lida:

| Artboard | Onde | Efeito |
|----------|------|--------|
| `Plan` | `app/(onboarding)/if-then.tsx`, `plan-review.tsx` via `usePlanText.ts` | "Depois de acordar, eu vou levantar às HH:MM." |
| `AnchorEdit` | inline no `if-then` | O momento marcado de partida da quest de acordar passa a ser Acordar; a lista de opções não muda (`anchorOptions`, `edit.ts:52`). |
| `Main` | `src/features/today/TodayQuestList.tsx` | A cadeia de Acordar pode ter 3 quests (água, redes, acordar). Com só Acordar marcada isso já acontecia, então o card de cadeia já lida com mais de 2. A conferir no `/test`. |
| `QuestDetail` | detalhe da quest | Frase com Acordar. |
| `Notifications` | `src/features/reminders/reminderRequests.ts` | Lembrete diário com a âncora gravada. Só no iPhone. |

**Toque repetido, estados**: N/A (sem mudança de interação).

### 6. Saúde, notificações e privacidade

N/A para saúde. O texto do lembrete diário usa a âncora gravada; ele muda só para planos novos e só é conferível no
iPhone (`WA-C7`, 🔒).

### 7. i18n

N/A. Nenhuma chave nova. As chaves usadas já existem em pt-BR e en (`ifThen.sentence`, `ifThen.anchors.wake_up`).

### 8. Testes (Vitest)

Todos no motor, o nível mais barato que prova a regra. Títulos em português, como os vizinhos.

**`src/engine/__tests__/planner.test.ts`, dentro de `describe("âncora (passo 7)")` (linha 623)**, com `composePlan`
e seleção montada à mão (`select(...)`), S2 = `wake_earlier` e S3 = `between_6_7` (sem S3 o composePlan recusa
`wake_on_time`, ver `planner.test.ts:957`):

| # | Título proposto | Entrada | Esperado |
|---|-----------------|---------|----------|
| WA-T1 | "acordar no horário fica em Acordar mesmo com as 2 vagas ocupadas" | S11 = Acordar + Café; seleção água (base), redes (base), acordar (sleep) | âncoras `["wake_up", "wake_up", "wake_up"]` |
| WA-T2 | "acordar no horário conta na carga de Acordar" | S11 = Acordar + Café; água, redes, acordar, alongamento (`stretching`, padrão Acordar) | `["wake_up", "wake_up", "wake_up", "breakfast"]` |
| WA-T3 | "sem Acordar marcada, acordar no horário segue a âncora marcada com vaga mais próxima" | S11 = Almoço + Jantar; água, redes, acordar | `["lunch", "lunch", "dinner"]` (igual a hoje) |
| WA-T4 | "âncora escolhida pela pessoa vence a regra do acordar" | S11 = Acordar + Almoço; água, redes, acordar com `{ anchor: "lunch" }` | `["wake_up", "wake_up", "lunch"]` |

**Mesmo arquivo, novo `describe` de regressão** (por exemplo `"frases observadas no /test com S2 = Acordar mais cedo"`),
com `buildPlan` sobre `input({ sleepHelp: "wake_earlier", wakeTarget: "between_6_7", anchors })`. Cada teste afirma a
lista inteira `questId@anchor`, para provar que só o acordar mudou:

| # | Título proposto | S11 | Esperado (de 1.3) |
|---|-----------------|-----|-------------------|
| WA-T5 | "Acordar e Café marcados: o acordar não vai para depois do café da manhã" | `["wake_up", "breakfast"]` | água@`wake_up`, redes@`wake_up`, acordar@`wake_up`, leitura@`breakfast` |
| WA-T6 | "Acordar, Almoço e Deitar marcados: o acordar não vai para depois do almoço" | `["wake_up", "lunch", "bedtime"]` | água@`wake_up`, redes@`wake_up`, acordar@`wake_up`, leitura@`bedtime` |
| WA-T7 | "Acordar e Jantar marcados: o acordar não vai para depois do jantar" | `["wake_up", "dinner"]` | água@`wake_up`, redes@`wake_up`, acordar@`wake_up`, leitura@`dinner` |

WA-T5 e WA-T6 são os dois casos de regressão que a spec pede (frases "Depois do café da manhã, eu vou levantar às
07:00" e "Depois do almoço, eu vou levantar às 06:00"). WA-T7 cobre o T10 da `onboarding-questionnaire`. Os planos
dos `/test` vieram de respostas completas do questionário que não estão no repo; os testes usam o builder padrão com
as mesmas S2 e S11, que é o que decide a âncora. A frase em si é texto de tela e fica para o `/test`.

**`src/engine/__tests__/progression.test.ts`, perto de `"quest aceita começa na semana seguinte..."` (linha 1055)**:

| # | Título proposto | Entrada | Esperado |
|---|-----------------|---------|----------|
| WA-T8 | "na revisão, a quest aceita não entra em Acordar quando o acordar já completa a âncora" | programa com água, redes e acordar gravados em `wake_up`, S11 = Acordar + Café; aceitar a sugestão | a quest sugerida entra com `anchor: "breakfast"` |
| WA-T9 | "a revisão não move o acordar gravado fora de Acordar" | programa antigo com acordar gravado em `lunch`; aceitar a sugestão | `addedQuests` não traz `wake_on_time`; a âncora gravada não é reescrita |

WA-T8 e WA-T9 passam hoje também (a carga das quests mantidas vem do `chosen`). Ficam como guarda do comportamento da
revisão, que a spec cita como chamador. WA-T9 documenta a escolha de não corrigir planos gravados. O desenvolvedor
monta o programa por `reviewInputBuilder` com `planner` e `quests` sobrescritos; se a sugestão não sair, escolhe uma
troca do mesmo jeito que `progression.test.ts:891`.

**Casos de referência `life-reset-run-1/2`**: as fixtures não existem no repo (`ls src/engine/__tests__/fixtures/`
mostra só `builders.ts`; pendência aberta em `docs/PENDING.md`, origem `rules-engine-profile-catalog`). Nada a
atualizar.

**Testes existentes**: nenhum muda (medido em 1.3). Os de âncora em `planner.test.ts:626-685` continuam valendo.

### 9. O que o `/test` vai percorrer

Há superfície de runtime: o onboarding mostra a frase no `if-then` e no `plan-review`, e a Hoje mostra a cadeia de
Acordar. Nenhum código de tela muda, então a passada é curta e confere o efeito do motor na tela.

| Fluxo | Como produzir | Esperado |
|-------|---------------|----------|
| F1. Plano com Acordar e Café | Questionário com S2 = "Acordar mais cedo", S11 = Acordar + Café da manhã, S10 = Manhã | No `if-then`: "Depois de acordar, eu vou levantar às HH:MM." / "After I wake up, I will get up at HH:MM."; água e redes também em Acordar; nenhuma frase "Depois do café da manhã, eu vou levantar" |
| F2. Plano com Acordar, Almoço e Deitar | Mesmo questionário com S11 = Acordar + Almoço + Deitar | Frase do acordar em Acordar; as outras quests como antes |
| F3. Editar a âncora do acordar | No `if-then`, "Mudar o momento" do acordar → Almoço | Frase passa a "Depois do almoço, eu vou levantar às…"; voltar para Acordar restaura |
| F4. Sem Acordar marcada | S11 = Almoço + Jantar | Frase do acordar num desses momentos, como hoje |
| F5. Hoje depois de confirmar F1 | Confirmar o plano de F1 | Card de cadeia de Acordar com 3 quests, sem corte nem sobreposição |

Viewports: iPhone 390 × 844 e iPhone SE 375 × 667. Idiomas: pt-BR e en (seletor no topo do onboarding).

Só no iPhone (🔒, roteiro manual): o lembrete diário da quest de acordar com "Depois de acordar…" num plano novo.

### 10. Critérios de aceite (rascunho)

# Critérios de Aceite (Checklist)

- [ ] **WA-C1. Acordar no horário fica em Acordar com a âncora cheia**
  Com Acordar marcada em S11 e S2 = "Acordar mais cedo", a quest "Acordar no horário" recebe a âncora Acordar mesmo
  quando água e limite de redes já ocupam as 2 vagas (`MAX_QUESTS_PER_ANCHOR`). A regra vem da spec `wake-anchor`
  aprovada em 2026-11-17 e das regras 1 e 2 da KB. A âncora Acordar fica com 3 quests nesses planos.

- [ ] **WA-C2. As duas frases observadas não aparecem mais**
  Com S11 = Acordar + Café da manhã, o plano não mostra "Depois do café da manhã, eu vou levantar às…"; com S11 =
  Acordar + Almoço + Deitar, não mostra "Depois do almoço, eu vou levantar às…". Nos dois, a frase é "Depois de
  acordar, eu vou levantar às HH:MM." em pt-BR e "After I wake up, I will get up at HH:MM." em en. Provado no motor
  (WA-T5, WA-T6) e na tela do `if-then` no `/test`.

- [ ] **WA-C3. Nenhuma outra quest muda de âncora nos planos observados**
  Nos planos de WA-C2, água e redes continuam em Acordar e a quarta quest continua onde estava (Café no primeiro,
  Deitar no segundo). Em planos maiores, uma quest que antes transbordava pode ocupar a vaga liberada pelo acordar,
  o que segue o passo 7 (ver `WA-Q3`).

- [ ] **WA-C4. O acordar conta na carga de Acordar**
  Depois que a quest de acordar entra em Acordar, uma quest seguinte com padrão Acordar vai para a âncora marcada
  com vaga mais próxima. A carga não é reservada nem ignorada: o acordar ocupa uma vaga como as outras.

- [ ] **WA-C5. A âncora escolhida pela pessoa vence**
  Ao mudar o momento da quest de acordar no `if-then` para outro momento marcado, a frase passa a usar esse momento,
  e o plano confirmado grava essa âncora. Voltar para Acordar restaura a frase. A regra nova só vale para a quest sem
  escolha.

- [ ] **WA-C6. Sem Acordar marcada, nada muda**
  Com S11 sem Acordar (por exemplo Almoço + Jantar), a quest de acordar vai para a âncora marcada com vaga mais
  próxima do horário preferido, como antes. A edição de âncora continua oferecendo só os momentos marcados.

- [ ] **WA-C7. Lembrete diário com a frase nova (🔒 iPhone)**
  Num plano novo com Acordar marcada, o lembrete diário da quest de acordar usa "Depois de acordar". Só dá para ver
  no iPhone, com notificação real; no navegador fica como roteiro manual.

- [ ] **WA-C8. Plano em andamento não muda**
  Um plano confirmado antes desta versão, com o acordar gravado em outro momento, continua com a mesma âncora na Hoje,
  na revisão semanal e no ciclo seguinte. Streak, XP e Dia N não mudam. Para ter a frase nova é preciso refazer o
  questionário (Ajustes → "Refazer o questionário"), o que começa um ciclo novo no Dia 1.

- [ ] **WA-C9. Cadeia de Acordar com 3 quests na Hoje**
  Depois de confirmar o plano de WA-C2, o card de cadeia de Acordar mostra água, redes e acordar sem corte nem
  sobreposição no iPhone padrão e no iPhone SE, em pt-BR e en.

---

## Etapa 2. Blueprint técnico

### 2.1 Contrato

Sem mudança de tipo ou assinatura:

```ts
export function createAnchorPicker(signals: QuestionnaireSignals): (quest: Quest, chosen?: Anchor) => Anchor;
```

### 2.2 Regras → constante → teste

| Regra | Constante | Teste |
|-------|-----------|-------|
| WA-R1 | `WAKE_QUEST` (existente) + `quest.anchorDefault` | WA-T1, WA-T5, WA-T6, WA-T7 |
| WA-R2 | `MAX_QUESTS_PER_ANCHOR` (existente) | WA-T2, WA-T8 |
| WA-R3 | nenhuma | WA-T4 |
| WA-R4 | nenhuma | WA-T3 |

### 2.3 Persistência

N/A.

### 2.4 Pseudo-diff

`src/engine/planner/anchors.ts`:

```diff
-import { MAX_QUESTS_PER_ANCHOR, PREFERRED_TIME_ANCHOR } from "../constants";
+import { MAX_QUESTS_PER_ANCHOR, PREFERRED_TIME_ANCHOR, WAKE_QUEST } from "../constants";
 ...
   return (quest, chosen) => {
     const reference = marked.includes(quest.anchorDefault)
       ? quest.anchorDefault
       : PREFERRED_TIME_ANCHOR[signals.preferredTime];
+    // Waking up is the cue of the wake quest itself, so it stays there even when the anchor is full.
+    const pinned = quest.id === WAKE_QUEST && marked.includes(quest.anchorDefault) ? quest.anchorDefault : undefined;
     const withRoom = marked.filter((anchor) => (load.get(anchor) ?? 0) < MAX_QUESTS_PER_ANCHOR);
     // With every marked anchor full, the quest still gets one: a quest without an anchor has no cue.
     const anchor =
-      chosen ?? nearest(withRoom, reference) ?? nearest(marked, reference) ?? quest.anchorDefault;
+      chosen ?? pinned ?? nearest(withRoom, reference) ?? nearest(marked, reference) ?? quest.anchorDefault;
     load.set(anchor, (load.get(anchor) ?? 0) + 1);
     return anchor;
   };
```

O comentário é a exceção 1 de `.claude/rules/code-comments.md` (regra de negócio que o código não mostra) e não cita
plano nem etapa. O JSDoc de `createAnchorPicker` (`anchors.ts:20-23`) pode ganhar meia linha sobre a exceção, se o
desenvolvedor preferir ao comentário inline; um dos dois, não os dois.

Pontos de atenção:

- A ordem `chosen ?? pinned ?? ...` garante WA-R3.
- `load.set` continua depois da escolha, então WA-R2 sai de graça.
- Linha nova passa de 120 colunas? O Biome decide; `pnpm fix` quebra se precisar.

`src/engine/__tests__/planner.test.ts` e `src/engine/__tests__/progression.test.ts`: testes de 8.

### 2.5 Árvore de arquivos

```
src/engine/planner/anchors.ts                 (edita)
src/engine/__tests__/planner.test.ts          (edita: WA-T1 a WA-T7)
src/engine/__tests__/progression.test.ts      (edita: WA-T8, WA-T9)
docs/features/wake-anchor/                    (artefatos do fluxo)
```

Nenhum arquivo de `app/`, `src/features/`, `src/ui/`, `src/data/`, `src/health/` ou `src/i18n/`.

### 2.6 i18n

N/A.

### 2.7 Ordem de implementação e de commit

1. `engine`: `anchors.ts` + testes do planner e da revisão, num commit (`feat(engine): keep the wake quest on the
   wake-up anchor`).
2. `docs(features): wake-anchor` por último.

Gates: `pnpm gates`.

### 2.8 Pendências manuais (Pós-entrega)

Separadas do código: nada aqui se resolve com commit.

- **WA-P1. Plano atual no iPhone não muda.** Quem já confirmou um plano em que o acordar foi para outro momento
  continua vendo a frase antiga, na Hoje, no lembrete e no ciclo seguinte (`nextCycle.ts:72` copia a âncora). Para
  ter a frase nova: Ajustes → "Refazer o questionário". Custo: começa um ciclo novo no Dia 1, as quests atuais e a
  sequência recomeçam; histórico, XP e nível ficam (`src/i18n/pt-BR.ts:686-696`). Se a frase atual não incomoda, não
  precisa fazer nada. Quando: depois do merge, se quiser.
- **WA-P2. Conferir o lembrete diário no iPhone (opcional).** Num plano novo com Acordar marcada, o lembrete da quest
  de acordar diz "Depois de acordar…". Só aparece com notificação real. Quando: junto com o item acima, se refizer o
  questionário.
- **WA-P3. Texto do passo 7 no PRODUCT-SPEC.** A regra ainda não está no `PRODUCT-SPEC.md`. Ver `WA-Q2`.

Não há build novo (o Expo Go pega a mudança no reload), migration, permissão nem backup.

---

## Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| WA-D1 | Sem Acordar marcada, a quest de acordar segue a regra geral. | Mandar para Acordar mesmo sem ela marcada. | Recomendação da própria spec; a edição de âncora só oferece momentos marcados (`edit.ts:52`), e quem não marcou Acordar disse que acordar não é momento fixo. |
| WA-D2 | Condição direta `quest.id === WAKE_QUEST` no picker, sem constante nova. | Lista `ANCHOR_PINNED_QUESTS = [WAKE_QUEST]`. | A spec limita a exceção ao acordar; uma lista de um item generaliza sem pedido. `WAKE_QUEST` já existe e é usada assim em `select.ts:74`. |
| WA-D3 | Prender à `quest.anchorDefault` do catálogo, com os testes afirmando `"wake_up"` literal. | Literal `"wake_up"` no picker. | O catálogo já é a fonte da âncora padrão; o teste pega qualquer mudança nele. |
| WA-D4 | Não corrigir planos gravados (nem por migration nem na revisão). | Migration que move `wake_on_time` para `wake_up` quando Acordar está marcada. | Fora do corte da spec; o app não distingue a âncora que transbordou da escolhida pela pessoa. |
| WA-D5 | Testes de regressão com o builder padrão e as mesmas S2/S11 dos `/test`. | Reproduzir as respostas completas dos três `/test`. | As respostas completas não estão no repo; S2 e S11 são o que decide a âncora (1.3). |

## Perguntas em aberto

- **WA-Q1. Sem Acordar marcada em S11, a quest de acordar também vai para Acordar?**
  Opções: (a) não, segue a regra geral; (b) sim, sempre Acordar. **Adotada: (a)**, recomendação da spec. Muda o mínimo
  e respeita os momentos que a pessoa marcou.

- **WA-Q2. Adicionar a exceção ao passo 7 do `PRODUCT-SPEC.md`?**
  Texto proposto (da spec, linha 229):
  > 7. **Âncora:** cada quest recebe um momento de S11, de preferência a sua `ancoraPadrao`; se ela não foi marcada, a
  > âncora mais próxima do horário preferido (S10). No máximo 2 quests por âncora. A exceção é `acordar` (acordar no
  > horário): com Acordar marcada em S11, ela fica sempre nessa âncora, mesmo que já tenha 2 quests, porque o gatilho
  > dela é o próprio despertar.

  **Recomendação: sim**, no `/spec --sync` ou numa edição sua. Esta rodada não edita o arquivo.

- **WA-Q3. A vaga liberada pode mudar a âncora de outra quest em planos maiores. Tudo bem?**
  Medido em 1.3: com limite alto de quests e S11 = Acordar + Café, o bloco de foco sai de Acordar (onde transbordava)
  e vai para o Café. A spec diz "nenhuma outra quest muda de âncora nesses planos", o que vale nos planos observados,
  mas não em todo plano. Opções: (a) aceitar, porque é o passo 7 achando vaga mais perto; (b) fazer o acordar não
  contar na carga, o que deixa a quest seguinte em Acordar com 4. **Adotada: (a)**. A spec pede que o acordar conte
  na carga, e (b) contraria isso.

- **WA-Q4. Corrigir o plano que já está no seu iPhone?**
  Opções: (a) não, quem quiser refaz o questionário; (b) spec nova com migration que move o acordar para Acordar
  quando ela estiver marcada. **Adotada: (a)**, fora do corte da spec (`WA-P1`).
