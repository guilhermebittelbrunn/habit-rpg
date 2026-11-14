---
id: milestones
title: Contrato e compromisso dos 66 dias, marcos de streak, fases e Dia 66
status: done
roadmap: F4
value: médio
effort: M
area: [ui, app, data, engine, i18n]
expo_go: sim
depends_on: [celebrations, onboarding-questionnaire]
contends_on: [app/cycle-end.tsx, src/features/milestones/CycleEndView.tsx, src/features/milestones/useCycleEnd.ts, src/engine/insight/cycle.ts, src/engine/insight/formed.ts, src/data/repositories/ProgramRepository.ts]
feature: milestones
updated: 2026-11-14
---

# Contrato e compromisso dos 66 dias, marcos de streak, fases e Dia 66

## Situação

O PRODUCT-SPEC promete um contrato de streak escolhido no início (7, 14, 30 ou 50 dias) com bônus ao
atingir a meta escolhida, três fases nos 66 dias e um Dia 66 que não encerra o programa. O motor já calcula
quase tudo, mas nenhuma tela pede o contrato, então o bônus de marco nunca é pago, e as fases só mudam regras
sem avisar. Em 2026-11-11 o usuário pediu mais uma peça para a mesma tela: um compromisso que ele assina de
cumprir pelo menos 70% do plano dos 66 dias, só visual, sem dinheiro, para a jornada começar com mais peso.
Esta fatia liga essas regras a telas.

## Origem

- `PRODUCT-SPEC.md` § XP, atributos e níveis › Streaks: contrato de 7, 14, 30 ou 50 dias e bônus do
  marco.
- `PRODUCT-SPEC.md` § XP › tabela de XP: marco de streak +50, +100, +200 e +300.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias, inclusive "O Dia 66 não é a
  linha de chegada".
- `KNOWLEDGE-BASE.md` KB-5 (o Dia 66 não é a linha de chegada), KB-6 (faltar um dia isolado não atrapalha;
  base para a meta do compromisso ficar abaixo de 100%) e KB-11 (recompensa no começo).
- `specs/research/life-reset-onboarding.md` § Paywall: "complete 70% of your 66-day plan". Aqui fica só o
  compromisso, sem dinheiro.
- Pedido do usuário em 2026-11-11 (ponto 5). O compromisso ainda não está no PRODUCT-SPEC (texto proposto
  no fim da spec).

## O que já existe no repo

- `src/engine/types.ts:347`: `STREAK_CONTRACTS`; `src/engine/xp/xp.ts:64`: `dayBonusXp` paga o bônus do
  marco.
- `src/data/repositories/ProgramRepository.ts:195`: `setStreakContract`, que nenhuma tela chamava antes da fatia 1.
  O contrato ficava sempre vazio.
- `src/engine/progression/weeks.ts:93`: fase do programa; `FOUNDATION_LAST_DAY` e `BUILDING_LAST_DAY` em
  `src/engine/constants.ts:256` e `:257`. Na revisão, a fase só libera sugestões (`src/engine/progression/review.ts:160`).
- `app/(tabs)/today.tsx:94` e `:235`: programa terminado e o botão "Novo ciclo". O fim do ciclo vem de
  `programPhase`, que devolve `after` depois do Dia 66 (`src/engine/progression/weeks.ts:93`), lido em
  `src/engine/xp/summary.ts:30`. O resultado `finished` de `review.ts:234` é outra coisa: fecha as quests de
  primeira semana (`first_week_only`).
- `src/engine/xp/xp.ts:70` a `:77`: o motor paga só o marco do contrato escolhido, uma vez. Marcos fora do
  contrato não rendem XP; é o que diz o PRODUCT-SPEC § XP › Streaks.
- `src/engine/insight/rates.ts:50`: `completionHistory` soma feitas e agendadas por semana nos dias já
  fechados, com a versão mínima contando como feita e o pulo como não feita. É a conta que o compromisso
  usa.
- A `celebrations` foi entregue na PR #3 (`docs/features/celebrations/STATE.md`): `CelebrationScreen` e a
  fila do `CelebrationHost` existem.
- **Lacuna:** a escolha do contrato, a assinatura do compromisso, o andamento do compromisso, a tela do
  marco, a tela de fase e o resumo do Dia 66.

A lista acima é o retrato de antes da fatia 1, que entrou em `main` na PR #4. A evidência atual está na nota
da auditoria, logo abaixo do corte.

## Proposta — corte mínimo

Entrega em duas fatias, nesta ordem: (1) contrato, compromisso e tela do marco do contrato; (2) troca de
fase e Dia 66. A primeira libera o bônus de marco, que hoje nunca é pago.

### Fatia 1: contrato, compromisso e marco

- [x] No fim do onboarding, uma tela pede o contrato de streak (7, 14, 30 ou 50 dias), com o bônus de cada
      um, e grava a escolha.
- [x] Na mesma tela, o compromisso dos 66 dias: "vou cumprir pelo menos 70% do meu plano até <data do Dia
      66>". Você assina na tela (o gesto está nas perguntas em aberto); a data da assinatura fica
      gravada. Não vale XP nem muda o plano.
- [x] O Insight mostra o andamento do compromisso: a porcentagem do plano cumprida até ontem contra os 70%.
- [x] Quando o streak geral atinge o marco do contrato, abre a tela do marco com o bônus e os próximos
      marcos, ao fechar o dia, depois de "Dia completo" e "Subiu de nível".

### Fatia 2: fases e Dia 66

- [x] Na primeira abertura do Dia 22 e do Dia 45, uma tela explica a fase que começa e o que muda nela. A
      fase atual aparece no Insight, ao lado de "Dia N de 66".
- [x] No Dia 66, uma tela resume o ciclo (nível, conclusões, hábitos formados, compromisso cumprido ou não,
      com a porcentagem), lista as quests que seguem para o ciclo seguinte e oferece começar o ciclo 2 ou
      refazer o questionário.

### Nota da auditoria de 2026-11-12

`origin/main` em `3f0689d` (PR #4). A fatia 1 está inteira no código; a fatia 2 não.

- A tela `/contract` (`app/(onboarding)/contract.tsx`) vem depois do resumo da jornada
  (`src/features/onboarding/afterOnboarding.ts:8`). Ela mostra o compromisso em cima
  (`CommitmentPledgeCard`, linha `:70`) e as metas de 7, 14, 30 e 50 dias embaixo (`ContractOptions`, `:71`,
  com `contractOptions` em `src/engine/xp/contract.ts:11`). A assinatura é segurar o `HoldButton` (`:48`) e
  grava o contrato e a data em `programs.commitment_signed_at` de uma vez (`signContract` em
  `src/data/repositories/ProgramRepository.ts:204`; migration `src/data/migrations/0007_commitment.ts`; o
  backup leva a coluna, `src/data/backup/upgrade.ts:13`).
- Programa sem contrato volta ao `/contract` até o Dia 66 (`needsContract` em `contract.ts:17`, usado em
  `src/features/onboarding/entryRoute.ts:12`). Isso não estava no corte; foi decisão do plano.
- O Insight mostra o andamento contra os 70% (`CommitmentCard` em `app/(tabs)/insight.tsx:43`;
  `commitmentProgress` em `src/engine/insight/commitment.ts:12`, com `COMMITMENT_MIN_RATE = 0.7`, provisória,
  em `src/engine/constants.ts:317`).
- O marco do contrato entra na fila depois de "Dia completo" e "Subiu de nível"
  (`src/engine/xp/celebrations.ts:198`) e abre a `StreakMilestoneView`
  (`src/features/celebrations/CelebrationHost.tsx:54`). Testes em `src/engine/__tests__/contract.test.ts`,
  `commitment.test.ts` e `celebrations.test.ts`.

Falta a fatia 2: não há tela de fase nem resumo do Dia 66 em `app/` ou `src/features/`. Nenhuma feature cuida
dela agora, então é entrega parcial órfã; ela precisa de um `/analyze` próprio. Ao abrir `/today` direto pela
URL, um programa sem contrato não é levado ao `/contract`. O review da `milestones` deixou assim de propósito,
porque no iPhone a entrada é sempre o `/`.

Deriva: a spec pedia o texto do compromisso no `PRODUCT-SPEC.md` antes do `/analyze`. Isso não aconteceu. O
código foi para `main` com a constante provisória (pergunta MS-Q1 do plano), e o `PRODUCT-SPEC.md` § XP ›
Streaks não fala do compromisso. O texto proposto continua válido e está no fim desta spec. O resumo do Dia 66
da fatia 2 depende dele.

O `contends_on` passou a listar o que a fatia 2 altera: `app/(onboarding)/plan-review.tsx` saiu, porque só
a fatia 1 mexia nele, e entrou `app/(tabs)/insight.tsx`, onde a fase vai aparecer.

### Nota da auditoria de 2026-11-13

A feature `milestones-phases` implementou parte da fatia 2 no working tree, sem commit nem merge
(`origin/main` continua em `3f0689d`). Os itens não foram marcados porque o código não está em `main`.

- Item 1 da fatia 2, no working tree: a tela `PhaseChange` entra na fila de celebrações na primeira abertura a
  partir do Dia 22 e do Dia 45, e o Insight mostra "Dia N de 66 · fase". A marca de tela vista fica em
  `programs.phase_shown` (migration `0009`, backup no formato 9). O `/test` passou com 20 critérios ✅ e 3 🔒
  (`docs/features/milestones-phases/test/report.md`). A correção do rótulo em caixa alta, feita depois, ainda
  espera reteste.
- Item 2, em parte: a rota `/cycle-end` mostra nível, feitas, formados, o compromisso e as quests ainda em
  formação. A única saída é refazer o questionário. Levar as quests não graduadas para o ciclo 2 ficou para uma
  fatia 2c (pergunta MP-Q1 do plano), que precisa das respostas da seção 11 do
  `docs/features/milestones-phases/analyze/plan.md` antes do `/analyze`: versão mínima, lembrete diário e
  bônus de início da quest que continua, como marcar essa quest, rampa da meta e data do Dia 1 do ciclo 2.
- Deriva a decidir: o `CycleEnd` abre na primeira abertura **depois** do Dia 66, com a última revisão feita, e
  não no Dia 66 (MP-D3). No Dia 66 o compromisso e os formados ainda mudam. Há texto proposto ao PRODUCT-SPEC
  na MP-Q2.
- O PRODUCT-SPEC § Fases › Ciclo seguinte diz que atributos e hábitos formados continuam; o Perfil e o Insight
  leem só o programa mais recente (`formedHabits` em `src/engine/insight/formed.ts:4`, chamado em
  `src/features/profile/useProfileOverview.ts:51`). A nota do `CycleEnd` fala só de XP e nível. Isso entra na
  fatia 2c.

A spec continua `in-progress` depois do merge, com a fatia 2c em aberto. Na 2c, o `contends_on` provável passa a
ser o planner (`src/engine/planner/compose.ts`), `app/cycle-end.tsx` e
`src/features/milestones/CycleEndView.tsx`; o `/analyze` dela confirma.

### Nota da auditoria de 2026-11-13, depois do merge

A fatia 2 da `milestones-phases` entrou em `main` pela PR #5 (`0d05e1a`). O item 1 da fatia 2 está inteiro e foi
marcado; o item 2 continua aberto, porque o resumo não leva as quests para o ciclo seguinte.

- Item 1: `phaseScreenDue` (`src/engine/progression/phases.ts:70`) diz qual tela de fase cabe na abertura;
  `src/features/milestones/showMilestoneScreen.ts:39` põe o evento `phase_change` na fila, e o
  `CelebrationHost` abre a `PhaseChangeView` (`src/features/celebrations/CelebrationHost.tsx:56`). A tela vista fica
  em `programs.phase_shown` (`src/data/migrations/0009_phase_shown.ts:6`, gravada por `markPhaseShown` em
  `src/data/repositories/ProgramRepository.ts:216`). O Insight mostra "Dia N de 66 · fase" no `eyebrow` da tela
  (`app/(tabs)/insight.tsx:42`). O reteste do rótulo em caixa alta passou.
- Item 2, em parte: a rota `/cycle-end` (`app/cycle-end.tsx`) mostra o `cycleSummary`
  (`src/engine/insight/cycle.ts:44`) e oferece só refazer o questionário (`useRedoQuestionnaire`). Abre pela fila da
  Hoje (`src/features/milestones/useMilestoneScreens.ts:28`) e pelo botão do programa terminado
  (`app/(tabs)/today.tsx:232`). Falta a fatia 2c: as quests não graduadas seguirem para o ciclo 2.

Nenhuma feature cuida da 2c agora: é entrega parcial órfã. A spec segue `in-progress` com `feature: milestones`. O
`contends_on` provável da 2c (planner, `app/cycle-end.tsx`, `CycleEndView.tsx`) só fica certo depois do `/analyze`
dela; o gravado acima continua o da fatia 2.

### Nota da auditoria de 2026-11-13, fatia 2c no working tree

A feature `milestones-next-cycle` implementou a fatia 2c no working tree, sem commit nem merge (`origin/main` continua
em `0d05e1a`). O `/develop`, o `/review` e o `/test` terminaram; o `review` segue `in-progress` à espera da sua
aprovação dos commits (`docs/features/milestones-next-cycle/STATE.md`). O item 2 da fatia 2 continua sem marca até o
código chegar a `main`.

- O motor monta o ciclo seguinte em `nextCycle` (`src/engine/progression/nextCycle.ts:53`): as quests ativas da última
  semana seguem com a meta atingida como início da faixa (`carriedGoal`, `:30`) e nos mesmos dias da semana
  (`shiftWeekDays`, `:38`). O `startDate` de cada quest é mantido, então ela não volta à versão mínima nem ao lembrete
  diário (NC-D2, provisória).
- `createNextCycle` (`src/data/repositories/ProgramRepository.ts:106`) grava programa, quests e semana 1 numa
  transação e não cria um segundo programa com toque duplo. Sem migration e sem mudança no backup.
- O `CycleEnd` oferece "Começar o próximo ciclo" como ação principal (`src/features/milestones/CycleEndView.tsx:60`,
  ligado em `app/cycle-end.tsx:14` e `:26` por `useStartNextCycle`), e refazer o questionário vira a alternativa. O
  contrato e o compromisso recomeçam pelo `/contract`.
- Os hábitos formados de todos os programas aparecem no Perfil: `getGraduatedQuests`
  (`ProgramRepository.ts:169`) passa a alimentar `formedHabits` em `src/features/profile/useProfileOverview.ts:42`.
  Os atributos do Dia 1 do ciclo novo partem do fim do anterior, para o mesmo perfil (`loadDay1Attributes` em
  `src/features/app/loadDay1Attributes.ts:7`, usado no Insight e nas celebrações).
- `/test`: NC-T1 a NC-T14 ✅ no `pnpm web` (390 e 375, pt-BR e en), 4 critérios 🔒 para o iPhone (NC-P2 no
  `docs/PENDING.md`). `pnpm test` com 1.871 testes, medido de novo nesta auditoria.

O `contends_on` passou a ser o da 2c, conforme o `STATE.md` e o plano: o `src/engine/planner/compose.ts` que esta spec
previa não se confirma, porque `nextCycle` fica em `src/engine/progression/` para evitar import circular (seção 10.1 do
plano). Entrou `ProgramRepository.ts`, que o diff altera. O campo `feature` aponta para `milestones-next-cycle`.

O plano deixou onze perguntas (NC-Q1 a NC-Q11), cada uma implementada na opção recomendada; a NC-Q7 (atributos
quando o ciclo novo começa pelo questionário) pede decisão sua. O `/test` registrou quatro observações que não são
falha da fatia e ficam como achados no `BACKLOG.md`: a streak recomeça no ciclo novo (O1), o corpo do resumo fala de
quests "ainda em formação" quando nenhuma segue (O2), a dica da fundação aparece no Dia 1 do ciclo novo (O3) e a Hoje
do programa terminado ainda manda refazer o questionário (O6, NC-Q9).

Quando os commits da `milestones-next-cycle` chegarem a `main`, a próxima auditoria marca o item 2 e arquiva a spec.

### Nota da auditoria de 2026-11-14, depois do merge da 2c

A PR #6 (`839285a`) levou a fatia 2c para `main`. O item 2 da fatia 2 foi conferido no código e marcado; com ele, o
corte inteiro está em `main` e a spec passa a `done`.

- `nextCycle` (`src/engine/progression/nextCycle.ts:53`) é chamada por `useStartNextCycle`
  (`src/features/milestones/useStartNextCycle.ts:49`), que grava com `createNextCycle`
  (`src/data/repositories/ProgramRepository.ts:106`, chamada na linha `:50` do hook) e leva ao `/contract`.
- O `CycleEnd` mostra nível, feitas, formados e o `CommitmentCard` (`src/features/milestones/CycleEndView.tsx:88` a
  `:92`), lista as quests que seguem (`:93` a `:102`, a partir de `cycleSummary` em `src/engine/insight/cycle.ts:42`) e
  oferece "Começar o próximo ciclo" (`:60`) ou "Refazer o questionário antes" (`:74` a `:81`).
- Formados de todos os programas no Perfil: `getGraduatedQuests` (`ProgramRepository.ts:169`), lida em
  `src/features/profile/useProfileOverview.ts:42`. Atributos do Dia 1 do ciclo novo: `loadDay1Attributes`
  (`src/features/app/loadDay1Attributes.ts:7`), usada em `useInsight.ts:56`, `celebrateCompletion.ts:35` e
  `celebrateReview.ts:32`.
- Testes: `src/engine/__tests__/nextCycle.test.ts` e os casos novos de `src/data/__tests__/ProgramRepository.test.ts`.
  `pnpm test` desta auditoria: 81 arquivos, 1.889 testes.

As referências de linha que a PR #6 deslocou foram corrigidas acima: `STREAK_CONTRACTS` (`types.ts:347`),
`setStreakContract` (`ProgramRepository.ts:195`), `signContract` (`:204`), `markPhaseShown` (`:216`) e
`useProfileOverview.ts:42`.

A spec foi arquivada em `docs/features/milestones/`, a pasta da fatia 1, como foi feito com a
`engine-baseline-frequency`. As fatias seguintes estão em `docs/features/milestones-phases/` e
`docs/features/milestones-next-cycle/`; os três `STATE.md` trazem `spec: milestones`.

Continua em aberto, fora do corte desta spec: a deriva MP-D3 (o resumo abre depois do Dia 66), o texto proposto ao
PRODUCT-SPEC no fim deste arquivo (MS-Q1, MP-Q2, NC-Q1, NC-Q3 e NC-Q11), a NC-Q7 e as observações O1, O2, O3 e O6 do
`/test` da 2c. Tudo isso fica registrado no `specs/BACKLOG.md`.

### Telas

- `Contract`: o artboard tem só o contrato de streak. O bloco do compromisso e a assinatura não têm desenho;
  ver perguntas em aberto.
- `StreakMilestone`
- `PhaseChange`
- `CycleEnd`: inclui o resultado do compromisso.
- `Insight`: linha do compromisso.

As três telas de celebração usam a cena `celebration` como fundo (`docs/design/scenes/celebration.webp`,
lote 8 do `docs/design/art-prompts.md`, já gerada). As cenas de fase (lote 11) e as medalhas de streak
(lote 12) ainda não existem (`docs/PENDING.md`, "Gerar as artes extras"); sem elas, as telas de fase usam
cenas de quest.

### Fora do corte

- Trocar de contrato ou desfazer o compromisso no meio do programa.
- Comparar ciclos no Insight.
- Qualquer dinheiro, cobrança ou prêmio pelo compromisso.
- Aviso quando o andamento do compromisso cai abaixo de 70%.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | porcentagem do plano cumprida no programa (a partir da conta da conclusão que já existe) e o resultado do compromisso no Dia 66 |
| `data` | gravar o contrato (o repositório já existe) e a data da assinatura do compromisso, que ainda não tem coluna |
| `ui` | reaproveita o padrão de celebração da `celebrations` |
| `app` | passo do contrato e do compromisso no onboarding, linha no Insight, detecção de marco, fase e fim de ciclo ao abrir o app |
| `i18n` | `milestones.*`, `contract.*` (fora de `onboarding.*`, que só aceita ids de pergunta) |

## Riscos e trade-offs

- As regras do contrato, das fases e do ciclo entraram no PRODUCT-SPEC em 2026-11-11 (§ XP › Streaks ›
  Contrato e § Fases › Ciclo seguinte e Troca de fase visível). O compromisso dos 70% ainda não: a fatia 1
  só vai ao `/analyze` depois de o texto proposto entrar no PRODUCT-SPEC.
- A meta de 70% vem do app de referência, não de um estudo. A base que existe é indireta: faltar um dia
  isolado não atrapalha a formação do hábito (KB-6), então a meta não precisa ser 100%.
- O passo do contrato entra no fim do onboarding. Hoje a ordem é `Plan → NotifPermission`; com esta spec
  passa a `Plan → Contract → NotifPermission`, e com a `journey-summary` a `Plan → JourneySummary → Contract
  → NotifPermission`. A que entrar depois ajusta a saída da outra.
- O contrato e o compromisso precisam do programa gravado. Com a `journey-summary`, o programa só é gravado
  ao confirmar o resumo, então o contrato vem depois do resumo.
- O streak que conta para o marco é o geral (dias com pelo menos 80% feito). Um dia difícil cumprido com
  as versões mínimas conta, e a tela precisa deixar isso claro.
- O plano muda ao longo do programa (sugestões, trocas, recuos). O compromisso mede o plano em vigor em cada
  dia, não o plano da semana 1.

## Sinais de pronto

- Quem escolhe 14 dias e chega a 14 dias seguidos ganha +100 XP e vê a tela do marco uma vez.
- Depois de assinar, o Insight mostra, por exemplo, "72% do plano · meta 70%" no Dia 10.
- No Dia 22, a primeira abertura mostra a tela da construção.
- No Dia 66, o resumo diz se os 70% foram cumpridos e lista as quests não graduadas que seguem para o
  ciclo 2.

## Perguntas em aberto

Decidido em 2026-11-11 e escrito no PRODUCT-SPEC (§ XP › Streaks › Contrato; § Fases dos 66 dias):

- Ciclo 2: zeram Dia N, fase e contrato; continuam XP, nível, atributos e hábitos formados.
- A tela do marco aparece ao fechar o dia, depois de "Dia completo" e "Subiu de nível".
- Streak quebrado antes do contrato: nenhum aviso; o contrato vale para o próximo streak.
- A fase atual aparece no Insight, ao lado de "Dia N de 66".
- Só o marco do contrato abre a tela e paga bônus.
- A entrega se divide em duas fatias (contrato e marco; fases e Dia 66).

Em aberto, sobre o compromisso (2026-11-11):

- Aprovar o texto proposto ao `PRODUCT-SPEC.md` § XP › Streaks (texto no fim desta spec)? —
  **recomendação:** sim; sem ele a fatia 1 não vai ao `/analyze`.
- O compromisso fica numa tela separada do contrato? — **recomendação:** não; mesma tela, compromisso em
  cima e a meta de streak embaixo, porque os dois são escolhas de início e a `docs/SCREENS.md` já tem o
  `Contract` nesse ponto do fluxo.
- Como é a assinatura? Não há desenho. — **recomendação:** segurar o botão "Assino" por cerca de 1 segundo,
  com a barra enchendo; sem digitar nome.
- No ciclo 2, o compromisso é assinado de novo? — **recomendação:** sim; o compromisso zera com o
  contrato, como diz o § Ciclo seguinte.
- A meta é fixa em 70% ou dá para escolher? — **recomendação:** fixa; uma escolha a mais no fim do
  onboarding não muda o plano.

### Texto proposto ao PRODUCT-SPEC

Nada disto foi aplicado. Cada item diz a seção, o texto de hoje e o texto proposto.

1. `PRODUCT-SPEC.md` § XP, atributos e níveis › Streaks, item novo depois de "Contrato".
   - Proposto: "**Compromisso dos 66 dias:** na mesma tela do contrato, você assina o compromisso de cumprir
     pelo menos 70% do plano. A conta é a da conclusão do Insight: quests feitas sobre quests agendadas nos
     dias já fechados, com a versão mínima contando como feita e o pulo como não feita. O Insight mostra o
     andamento contra os 70%, e o resumo do Dia 66 diz se o compromisso foi cumprido. Não vale XP nem muda o
     plano."
2. `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias, item "Ciclo seguinte".
   - Hoje: "zeram o Dia N, a fase e o contrato; continuam XP, nível, atributos e hábitos formados."
   - Proposto: "zeram o Dia N, a fase, o contrato e o compromisso; continuam XP, nível, atributos e hábitos
     formados."
