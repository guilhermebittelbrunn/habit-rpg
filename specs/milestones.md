---
id: milestones
title: Contrato e compromisso dos 66 dias, marcos de streak, fases e Dia 66
status: in-progress
roadmap: F4
value: médio
effort: M
area: [ui, app, data, engine, i18n]
expo_go: sim
depends_on: [celebrations, onboarding-questionnaire]
contends_on: [app/_layout.tsx, app/(tabs)/today.tsx, app/(onboarding)/plan-review.tsx]
feature: milestones
updated: 2026-11-11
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

- `src/engine/types.ts:299`: `STREAK_CONTRACTS`; `src/engine/xp/xp.ts:63`: `dayBonusXp` paga o bônus do
  marco.
- `src/data/repositories/ProgramRepository.ts:129`: `setStreakContract`, que nenhuma tela chama. O
  contrato fica sempre vazio.
- `src/engine/progression/weeks.ts:88`: fase do programa; `FOUNDATION_LAST_DAY` e `BUILDING_LAST_DAY` em
  `src/engine/constants.ts:198`. Hoje a fase só libera sugestões (`src/engine/progression/review.ts:156`).
- `app/(tabs)/today.tsx:83` e `:194`: programa terminado e o botão "Novo ciclo". O fim do ciclo vem de
  `programPhase`, que devolve `after` depois do Dia 66 (`src/engine/progression/weeks.ts:92`), lido em
  `src/engine/xp/summary.ts:30`. O resultado `finished` de `review.ts:230` é outra coisa: fecha as quests de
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

## Proposta — corte mínimo

Entrega em duas fatias, nesta ordem: (1) contrato, compromisso e tela do marco do contrato; (2) troca de
fase e Dia 66. A primeira libera o bônus de marco, que hoje nunca é pago.

### Fatia 1: contrato, compromisso e marco

- [ ] No fim do onboarding, uma tela pede o contrato de streak (7, 14, 30 ou 50 dias), com o bônus de cada
      um, e grava a escolha.
- [ ] Na mesma tela, o compromisso dos 66 dias: "vou cumprir pelo menos 70% do meu plano até <data do Dia
      66>". Você assina na tela (o gesto está nas perguntas em aberto); a data da assinatura fica
      gravada. Não vale XP nem muda o plano.
- [ ] O Insight mostra o andamento do compromisso: a porcentagem do plano cumprida até ontem contra os 70%.
- [ ] Quando o streak geral atinge o marco do contrato, abre a tela do marco com o bônus e os próximos
      marcos, ao fechar o dia, depois de "Dia completo" e "Subiu de nível".

### Fatia 2: fases e Dia 66

- [ ] Na primeira abertura do Dia 22 e do Dia 45, uma tela explica a fase que começa e o que muda nela. A
      fase atual aparece no Insight, ao lado de "Dia N de 66".
- [ ] No Dia 66, uma tela resume o ciclo (nível, conclusões, hábitos formados, compromisso cumprido ou não,
      com a porcentagem), lista as quests que seguem para o ciclo seguinte e oferece começar o ciclo 2 ou
      refazer o questionário.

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
