---
id: milestones
title: Contrato, marcos de streak, fases e Dia 66
status: approved
roadmap: F4
value: médio
effort: M
area: [ui, app, data, i18n]
expo_go: sim
depends_on: [celebrations, onboarding-questionnaire]
contends_on: [app/_layout.tsx, app/(tabs)/today.tsx, app/(onboarding)/plan-review.tsx]
feature: -
updated: 2026-11-11
---

# Contrato, marcos de streak, fases e Dia 66

## Situação

O PRODUCT-SPEC promete um contrato de streak escolhido no início (7, 14, 30 ou 50 dias) com bônus ao
atingir a meta escolhida, três fases nos 66 dias e um Dia 66 que não encerra o programa. O motor já calcula quase tudo, mas
nenhuma tela pede o contrato, então o bônus de marco nunca é pago, e as fases só mudam regras sem avisar.
Esta fatia liga essas regras a telas.

## Origem

- `PRODUCT-SPEC.md` § XP, atributos e níveis › Streaks: contrato de 7, 14, 30 ou 50 dias e bônus do
  marco.
- `PRODUCT-SPEC.md` § XP › tabela de XP: marco de streak +50, +100, +200 e +300.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias, inclusive "O Dia 66 não é a
  linha de chegada".
- `KNOWLEDGE-BASE.md` KB-5 (o Dia 66 não é a linha de chegada), KB-11 (recompensa no começo).

## O que já existe no repo

- `src/engine/types.ts:299`: `STREAK_CONTRACTS`; `src/engine/xp/xp.ts:61` a `:68`: bônus do marco.
- `src/data/repositories/ProgramRepository.ts:129`: `setStreakContract`, que nenhuma tela chama. O
  contrato fica sempre vazio.
- `src/engine/progression/weeks.ts:88`: fase do programa; `FOUNDATION_LAST_DAY` e `BUILDING_LAST_DAY` em
  `src/engine/constants.ts`. Hoje a fase só libera sugestões (`src/engine/progression/review.ts:156`).
- `app/(tabs)/today.tsx:55` e `:181`: texto de programa terminado e o botão "Novo ciclo". O fim do ciclo vem
  de `programPhase`, que devolve `after` depois do Dia 66 (`src/engine/progression/weeks.ts:92`), lido em
  `src/engine/xp/summary.ts:30`. O resultado `finished` de `review.ts:230` é outra coisa: fecha as quests de
  primeira semana (`first_week_only`).
- `src/engine/xp/xp.ts:62` a `:67`: o motor paga só o marco do contrato escolhido, uma vez. Marcos fora do
  contrato não rendem XP; é o que diz o PRODUCT-SPEC § XP › Streaks.
- **Lacuna:** a escolha do contrato, a tela do marco, a tela de fase e o resumo do Dia 66.

## Proposta — corte mínimo

Entrega em duas fatias, nesta ordem: (1) contrato e tela do marco do contrato; (2) troca de fase e Dia 66.
A primeira libera o bônus de marco, que hoje nunca é pago.

- [ ] No fim do onboarding, uma tela pede o contrato (7, 14, 30 ou 50 dias) com o bônus de cada um e
      grava a escolha.
- [ ] Quando o streak geral atinge o marco do contrato, abre a tela do marco com o bônus e os próximos
      marcos, ao fechar o dia, depois de "Dia completo" e "Subiu de nível".
- [ ] Na primeira abertura do Dia 22 e do Dia 45, uma tela explica a fase que começa e o que muda nela. A
      fase atual aparece no Insight, ao lado de "Dia N de 66".
- [ ] No Dia 66, uma tela resume o ciclo (nível, conclusões, hábitos formados), lista as quests que
      seguem para o ciclo seguinte e oferece começar o ciclo 2 ou refazer o questionário.

### Telas

- `Contract`
- `StreakMilestone`
- `PhaseChange`
- `CycleEnd`

As três telas de celebração usam a cena `celebration` como fundo (`docs/design/scenes/celebration.webp`,
lote 8 do `docs/design/art-prompts.md`, já gerada). O protótipo ainda reaproveita cenas de quest. As cenas
de fase (lote 11) e as medalhas de streak (lote 12) ainda não existem (`docs/PENDING.md`, "Gerar as artes
extras"); sem elas, as telas de fase usam cenas de quest.

### Fora do corte

- Trocar de contrato no meio do programa.
- Comparar ciclos no Insight.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `data` | gravar o contrato no fim do onboarding (o repositório já existe) |
| `ui` | reaproveita o padrão de celebração da `celebrations` |
| `app` | passo do contrato no onboarding, detecção de marco, fase e fim de ciclo ao abrir o app |
| `i18n` | `milestones.*`, `onboarding.contract.*` |

## Riscos e trade-offs

- As regras que faltavam entraram no PRODUCT-SPEC em 2026-11-11 (§ XP › Streaks › Contrato e § Fases ›
  Ciclo seguinte e Troca de fase visível). A spec pode ir ao `/analyze`.
- O passo do contrato entra no fim do onboarding, entre a revisão do plano e a Hoje (`Plan → Contract →
  NotifPermission` no `docs/SCREENS.md`), e disputa esse trecho com a `onboarding-polish`.
- O streak que conta para o marco é o geral (dias com pelo menos 80% feito). Um dia difícil cumprido com
  as versões mínimas conta, e a tela precisa deixar isso claro.

## Sinais de pronto

- Quem escolhe 14 dias e chega a 14 dias seguidos ganha +100 XP e vê a tela do marco uma vez.
- No Dia 22, a primeira abertura mostra a tela da construção.
- No Dia 66, o resumo lista as quests não graduadas que seguem para o ciclo 2.

## Perguntas em aberto

Decidido em 2026-11-11 e escrito no PRODUCT-SPEC (§ XP › Streaks › Contrato; § Fases dos 66 dias):

- Ciclo 2: zeram Dia N, fase e contrato; continuam XP, nível, atributos e hábitos formados.
- A tela do marco aparece ao fechar o dia, depois de "Dia completo" e "Subiu de nível".
- Streak quebrado antes do contrato: nenhum aviso; o contrato vale para o próximo streak.
- A fase atual aparece no Insight, ao lado de "Dia N de 66".
- Só o marco do contrato abre a tela e paga bônus.
- A entrega se divide em duas fatias (contrato e marco; fases e Dia 66).
