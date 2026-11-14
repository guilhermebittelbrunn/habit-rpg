---
id: engine-baseline-frequency
title: Semana 1 a partir do que você já faz, com dias e meta subindo separados
status: done
roadmap: F1
value: alto
effort: M
area: [engine, app, i18n]
expo_go: sim
depends_on: []
contends_on: [src/engine/constants.ts, src/engine/types.ts, app/(onboarding)/if-then.tsx]
feature: engine-baseline-frequency
updated: 2026-11-13
---

# Semana 1 a partir do que você já faz, com dias e meta subindo separados

## Situação

Quem já treina 3 vezes por semana e quem nunca treinou recebem o treino de força com a mesma frequência se
tiverem o mesmo nível de dose: o motor parte do catálogo e de adjetivos ("Iniciante", "Às vezes", "Puxado").
Depois, numa semana boa, sobem juntos os dias e a meta; nas três primeiras semanas da quest, nenhum dos dois
sobe. A proposta é perguntar quantos dias por semana você já faz, montar a semana 1 a partir desse número e
deixar os dias e a meta subirem cada um pela sua regra, conforme a conclusão real. A referência não pergunta
isso; a ideia é do usuário.

## Origem

- `PRODUCT-SPEC.md` § Visão geral, princípios "Começar pequeno", "Progressão gradual e adaptada à sua taxa
  de conclusão real" e "Dados reais antes de respostas".
- `PRODUCT-SPEC.md` § Montagem do plano › Nível de dose (frequência inicial por nível) e § Progressão
  semanal e adaptação (meta da semana, "a frequência segue a mesma regra", tabela da revisão).
- `PRODUCT-SPEC.md` § Catálogo de quests: abstinência "3× → 7× (+1 dia/sem)".
- `KNOWLEDGE-BASE.md` KB-4 (versão mínima nas semanas 1 a 3, rampa da meta na semana 4) e KB-8 (os dias
  novos entram e os antigos ficam).
- `specs/research/exercise-frequency.md`: constância e baixa complexidade predizem o hábito de exercício;
  4 vezes por semana por 6 semanas foi o mínimo para o hábito de academia (Kaushal e Rhodes, 2015).
- Pedido do usuário em 2026-11-11 (ponto 4).

## O que já existe no repo

- `src/engine/planner/goals.ts:98`: a frequência inicial é a do catálogo mais o ajuste do nível de dose
  (`DOSE_FREQUENCY_DELTA` em `src/engine/constants.ts:120`), entre 1 e o alvo. Base universal fica em 7×;
  abstinência fica na frequência do catálogo.
- `src/engine/planner/schedule.ts:23`: `spreadDays` espalha os dias da semana 1.
- `src/engine/progression/review.ts:115` a `:146`: numa semana aprovada a quest sobe um passo da meta e um
  dia ao mesmo tempo; abaixo de 50%, perde os dois. `:248` e `:274`: nada sobe antes da semana 4 da quest,
  nem os dias (só os horários de sono).
- `src/engine/progression/ramp.ts:81` e `:121`: a frequência sobe de 1 em 1 e o dia novo entra sem trocar
  os antigos (KB-8).
- B2 (`FITNESS_LEVELS` em `src/engine/questionnaire/options.ts:19`) só mexe no pilar Body
  (`src/engine/profile/pillars.ts:80`) e no tipo Starter (`src/engine/profile/resetType.ts:12`). Os treinos
  por semana do Apple Health (`src/health/types.ts:8`) também só mexem no pilar (`pillars.ts:87`).
- `app/(onboarding)/if-then.tsx:47`: o plano mostra "N× por semana" em cada quest; os dias não aparecem.
- Deriva já existente: o PRODUCT-SPEC diz que a abstinência sobe 1 dia por semana desde 3×, mas o motor só
  começa a subir na semana 4 da quest.
- **Lacuna:** a frequência atual como entrada, a regra de partida a partir dela e a subida dos dias
  separada da meta.

A lista acima é o retrato de antes da fatia 1. A fatia 1 entrou em `main` na PR #4 e mudou várias dessas
linhas; a evidência atual está na nota da auditoria, logo abaixo do corte.

## Proposta — corte mínimo

Duas fatias, nesta ordem. A primeira cobre o exemplo do usuário (treino) e a regra de subida para todas as
quests; a segunda estende a frequência atual aos outros hábitos.

### Fatia 1: treino e a nova regra de subida

- [x] B2 passa a perguntar "Quantos dias por semana você se exercita hoje?", com 4 faixas (nenhum, 1, 2 ou
      3, 4 ou mais). As faixas ocupam o lugar dos níveis atuais no pilar Body e no tipo Starter.
- [x] As quests de treino do pilar Body com frequência variável (flexões, abdominais, força, corrida, bike,
      alongamento) começam na maior frequência entre a regra atual (catálogo mais o ajuste da dose) e os dias
      que você já treina, sem passar do alvo da quest. Os dias atuais vêm dos treinos por semana do Apple
      Health quando há dado, e da resposta de B2 quando não há.
- [x] Quem já treina no alvo começa no alvo: a semana 1 não pede mais dias, e só a meta sobe depois.
- [x] Numa semana aprovada (80% ou mais), os dias sobem 1 até o alvo de frequência desde a primeira
      revisão, inclusive nas semanas de versão mínima. A meta continua subindo só a partir da semana 4 da
      quest. Na mesma semana podem subir os dois. Vale também para as quests de abstinência.
- [x] A revisão semanal diz, por quest, o que subiu: o dia novo, a meta nova ou os dois.

### Fatia 2: a frequência atual de cada hábito

- [x] No plano, cada quest de frequência variável pergunta quantos dias por semana você já faz aquilo,
      com o valor sugerido (treino pelo B2 ou pelo Apple Health; os outros em zero). Mudar o valor refaz a
      frequência e os dias da semana 1 pela mesma regra da fatia 1.

### Nota da auditoria de 2026-11-12

`origin/main` em `3f0689d` (PR #4). A fatia 1 está inteira no código; a fatia 2 não.

- B2 pergunta os dias por semana em quatro faixas (`TRAINING_DAYS` em
  `src/engine/questionnaire/options.ts:19`), que valem no pilar Body (`BODY_DELTA_BY_TRAINING_DAYS`,
  `src/engine/constants.ts:66`, lido em `src/engine/profile/pillars.ts:80`) e no tipo Starter
  (`src/engine/profile/resetType.ts:12`). A resposta da versão 1 vira faixa pela posição
  (`src/engine/questionnaire/upgrade.ts:24`).
- O treino parte do maior entre a regra da dose e os dias atuais, sem passar do alvo
  (`weekFrequency` em `src/engine/planner/goals.ts:100`, linha `:109`). Os dias atuais vêm de
  `currentTrainingDays` (`src/engine/planner/training.ts:5`): Apple Health só quando a fonte é real; com o
  provider simulado vale B2, como a spec recomendava.
- Os dias sobem desde a primeira revisão aprovada (`DAYS_RAMP_START_QUEST_WEEK = 1`, `constants.ts:248`, lido
  em `src/engine/progression/review.ts:254` e `:282`), e a meta só a partir da semana 4 (`:253` e `:281`). Vale
  para as quests de abstinência: o teste de `no_alcohol` vai de 3× para 4× na semana 2
  (`src/engine/__tests__/progression.test.ts:437` a `:458`).
- O card da revisão diz o que subiu (`newDay` e `goalRaised` em `src/engine/progression/cards.ts:100`, texto em
  `src/features/review/useReviewText.ts:120` a `:128`).
- A fileira de dias da semana 1 aparece no plano (`app/(onboarding)/if-then.tsx:51`) e no resumo da jornada.

Falta a fatia 2: a pergunta "você já faz isso?" por quest no plano. Não há texto nem tela para ela. Nenhuma
feature cuida dela agora, então é entrega parcial órfã; para continuar, a fatia 2 precisa de um `/analyze`
próprio.

Deriva: a spec pedia o texto proposto no `PRODUCT-SPEC.md` e a KB-15 antes do código. Isso não aconteceu. O
código foi para `main` com `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS` e `DAYS_RAMP_START_QUEST_WEEK` como
constantes provisórias (pergunta BF-Q1 do plano). O `PRODUCT-SPEC.md` ainda descreve B2 como nível físico
(linhas 93, 138 e 155) e a frequência subindo junto com a meta (linhas 261 e 273); a `KNOWLEDGE-BASE.md` ainda
lista 14 regras. O texto proposto continua válido e está no fim desta spec.

### Nota da auditoria de 2026-11-13

A fatia 2 está implementada no working tree pela feature `baseline-current-frequency`, sem commit nem merge.
O item não foi marcado porque o código não está em `main`.

- No `if-then`, cada quest de frequência variável pergunta "Já faço isso" com a sugestão marcada
  (`CurrentDaysPicker`). A resposta entra na `weekFrequency` por um quinto parâmetro opcional
  (`src/engine/planner/goals.ts:113`); sem resposta, o plano é o de antes. A sugestão vem de
  `suggestedCurrentDays` (`src/engine/planner/training.ts:20`): os dias de treino nas quests de treino e
  `DEFAULT_CURRENT_DAYS = 0` nas outras (`src/engine/constants.ts:146`, provisória). Só a semana 1 vai para o
  banco; não há migration.
- Duas divergências do corte, registradas no plano: as quests de abstinência não perguntam (BCF-D3), e a
  pergunta some quando a regra da dose já leva a quest ao teto (BCF-Q3).
- O `review` não achou nada bloqueante. O `/test` está pendente: a linha `test` do
  `docs/features/baseline-current-frequency/STATE.md` está `pending` (lido às 17:04) e roda depois desta auditoria.
- A BCF-Q1 propõe estender o item 3 do texto abaixo a todo hábito de frequência variável. Ela espera a mesma
  aprovação que a BF-Q1 e a KB-15.

Se o `/test` passar e o merge entrar, o corte inteiro estará em `main` e a spec pode ser arquivada. A pasta de
destino recomendada é `docs/features/engine-baseline-frequency/`, a da fatia 1 e do campo `feature:`; a da fatia 2
(`docs/features/baseline-current-frequency/`) aponta para ela pelo `spec:` do `STATE.md`.

### Nota da auditoria de 2026-11-13, depois do merge

A fatia 2 entrou em `main` pela PR #5 (`0d05e1a`), e com ela o corte inteiro. Conferido no código: o `if-then` mostra o
`CurrentDaysPicker` em cada quest que pergunta (`app/(onboarding)/if-then.tsx:80`); a pergunta sai de
`currentDaysQuestion` (`src/engine/planner/edit.ts:67`), a sugestão de `suggestedCurrentDays`
(`src/engine/planner/training.ts:20`), e a resposta entra na `weekFrequency` (`src/engine/planner/goals.ts:113`). O
`/test` da `baseline-current-frequency` deu 15 ✅, 0 ❌ e 3 🔒. As divergências BCF-D3 e BCF-Q3 ficam como descritas
acima. O texto proposto ao PRODUCT-SPEC e a KB-15 (BF-Q1, BCF-Q1) continuam sem aplicar. A spec foi arquivada em
`docs/features/engine-baseline-frequency/spec.md`; a fatia 2 está em `docs/features/baseline-current-frequency/`.

### Telas

- `Question`: B2 com a pergunta nova.
- `Plan`: os dias de cada quest na semana 1 (fatia 1) e a pergunta "você já faz isso?" por quest
  (fatia 2). O artboard mostra só "N×"; ver perguntas em aberto.
- `WeeklyReview`: o resultado de cada quest diz se subiu o dia, a meta ou os dois.

### Fora do corte

- Mudar a regra do recuo: abaixo de 50% a quest continua voltando um passo da meta e perdendo 1 dia.
- Perguntar no questionário a frequência de cada família de hábito (meditação, leitura...). A fatia 2 faz
  isso no plano, só para as quests escolhidas.
- Mudar a semana em que a meta chega ao alvo (`RAMP_TARGET_WEEK_BY_DOSE`).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | B2 em faixas de dias; frequência inicial a partir dos dias atuais; subida dos dias separada da meta na revisão; o que subiu fica no resultado da revisão; versão nova do questionário com a leitura das respostas antigas de B2 |
| `app` | dias da semana 1 no plano; o que subiu na revisão; na fatia 2, a pergunta por quest no plano |
| `i18n` | texto novo de B2 e das faixas; rótulos de "dia novo" e "meta nova" na revisão; na fatia 2, a pergunta por quest |

## Riscos e trade-offs

- Regra nova de motor. Entra no `PRODUCT-SPEC.md` antes do código (texto proposto no fim desta spec).
- O provider simulado devolve treinos por semana inventados (`src/health/MockHealthProvider.ts:177`). Até
  a F9, "o Apple Health vence a resposta" faria um número simulado passar por cima de uma resposta real.
- Dias subindo desde a semana 2 deixam as quests de 2× e 3× chegarem ao alvo de frequência ainda na versão
  mínima. É a intenção (repetir mais antes de dificultar), mas o total de ocorrências na semana cresce mais
  cedo que hoje. A revisão de 50% a 79% segura os dois.
- A faixa "2 ou 3 dias" usa o valor menor, 2, para começar pequeno.
- As respostas antigas de B2 ("Iniciante", "Inconsistente", "Às vezes", "Já ativo") viram as faixas de
  dias pela posição. "Inconsistente" vira "1 dia", o que é uma aproximação.
- A `questionnaire-v2` também muda a versão do questionário. Em sequência e sem instalar no meio, as duas
  podem dividir uma versão só.
- Os casos de teste montados à mão do planner e da progressão mudam de resultado.

## Sinais de pronto

- Quem responde "4 ou mais" em B2 e recebe o treino de força começa em 4× por semana, com a meta na versão
  mínima.
- Quem responde "nenhum" recebe a mesma frequência inicial de hoje.
- Uma quest de flexões em 2× com a semana 1 em 100% passa a 3× na semana 2, com a meta ainda mínima.
- Uma quest sem álcool em 3× com a semana 1 aprovada passa a 4× na semana 2.
- A revisão mostra "um dia a mais" ou "meta nova" em cada quest que avançou.

## Perguntas em aberto

- Aprovar o texto proposto ao `PRODUCT-SPEC.md` e a regra KB-15 (texto no fim desta spec)? —
  **recomendação:** sim.
- Até a F9, o número simulado do Apple Health vence a resposta de B2? — **recomendação:** não; com o
  provider simulado, a resposta vence. A regra "o Apple Health vence" passa a valer com dado real.
- Numa semana aprovada depois da semana 4, sobem os dias e a meta juntos, ou uma coisa por vez (os dias
  primeiro)? — **recomendação:** juntos, como no pedido ("cada um pela conclusão real"). Uma por vez é mais
  suave, mas atrasa a meta das quests com alvo de frequência longe do início (diário, sol, refeição,
  abstinência).
- Como os dias aparecem no plano? O artboard `Plan` não tem. — **recomendação:** a fileira de 7 dias com
  os dias da quest marcados, a mesma da `journey-summary`.
- A fatia 2 entra junto da fatia 1? — **recomendação:** não; a fatia 1 já cobre o treino, que é o caso do
  pedido, e a fatia 2 mexe na tela do plano que a `journey-summary` também altera.

### Texto proposto ao PRODUCT-SPEC e à KNOWLEDGE-BASE

Nada disto foi aplicado. Cada item diz a seção, o texto de hoje e o texto proposto.

1. `PRODUCT-SPEC.md` § Questionário, linha B2 da tabela.
   - Hoje: `| B2 | Nível físico atual | Iniciante · Inconsistente · Às vezes · Já ativo | Área Saúde | nivelFisico 1–4 |`
   - Proposto: `| B2 | Quantos dias por semana você se exercita hoje? | Nenhum · 1 dia · 2 ou 3 dias · 4 ou mais | Área Saúde | diasTreino 0, 1, 2 ou 4; nivelFisico 1–4 pela posição |`
2. `PRODUCT-SPEC.md` § Perfil: pilares, foco e tipo.
   - Hoje: `| B2 nível físico | Iniciante −15 · Inconsistente −10 · Já ativo +10 | Body |` e, na tabela de
     tipos, `Starter | B2 = Iniciante ou S6 = Travo no básico`.
   - Proposto: `| B2 dias de treino | Nenhum −15 · 1 dia −10 · 4 ou mais +10 | Body |` e
     `Starter | B2 = Nenhum ou S6 = Travo no básico`.
3. `PRODUCT-SPEC.md` § Montagem do plano, novo parágrafo depois da tabela do nível de dose.
   - Proposto: "**Frequência de partida.** Nas quests de treino do pilar Body (flexões, abdominais, força,
     corrida, bike e alongamento), a frequência inicial é a maior entre a da tabela acima e os dias de treino
     atuais, sem passar do alvo da quest. Os dias atuais vêm dos treinos por semana do Apple Health (30
     dias, arredondado para baixo) e, sem esse dado, de B2. Quem já treina no alvo começa no alvo."
4. `PRODUCT-SPEC.md` § Progressão semanal e adaptação.
   - Hoje: "Horários andam 15 minutos por passo (acordar 9:30 → 7:15 em 9 passos, como no original). A
     frequência segue a mesma regra, de 1 em 1 dia."
   - Proposto: "Horários andam 15 minutos por passo (acordar 9:30 → 7:15 em 9 passos, como no original). A
     frequência sobe separada da meta: cada semana aprovada (80% ou mais) acrescenta 1 dia até o alvo de
     frequência, desde a primeira revisão, inclusive nas semanas de versão mínima. A meta sobe um passo por
     semana aprovada só a partir da semana 4 da quest. Na mesma semana podem subir os dois."
   - Na tabela da revisão, hoje: `| 80–94% | Avança um passo |`. Proposto: `| 80–94% | Avança: +1 dia até o
     alvo de frequência e, a partir da semana 4 da quest, um passo da meta |`.
5. `KNOWLEDGE-BASE.md` § Do estudo à regra, linha nova (e "14 regras" passa a "15 regras" no parágrafo de
   abertura da seção).
   - Proposto: `| 15 | Constância e baixa complexidade predizem o hábito de exercício; 4 vezes por semana por 6 semanas foi o mínimo para o hábito de academia (Kaushal e Rhodes, 2015) | Os dias de uma quest sobem a cada semana aprovada desde a primeira revisão, enquanto a meta fica na versão mínima até a semana 4. O treino parte dos dias que você já treina. |`
   - Em § Fontes › Complementares: [Kaushal N, Rhodes RE. Exercise habit formation in new gym members: a
     longitudinal study. Journal of Behavioral Medicine, 2015](https://www.uvic.ca/research/labs/bmed/assets/docs/Kaushal,%20Rhodes,%202015.pdf).
