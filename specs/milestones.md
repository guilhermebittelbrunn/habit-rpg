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
contends_on: [app/_layout.tsx, app/(tabs)/today.tsx]
feature: -
updated: 2026-11-10
---

# Contrato, marcos de streak, fases e Dia 66

## Situação

O PRODUCT-SPEC promete um contrato de streak escolhido no início, bônus nos marcos de 7, 14, 30 e 50
dias, três fases nos 66 dias e um Dia 66 que não encerra o programa. O motor já calcula quase tudo, mas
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
- `app/(tabs)/today.tsx:55` e `:181`: texto de programa terminado e o botão "Novo ciclo";
  `src/engine/progression/review.ts:230`: resultado `finished`.
- **Lacuna:** a escolha do contrato, a tela do marco, a tela de fase e o resumo do Dia 66.

## Proposta — corte mínimo

- [ ] No fim do onboarding, uma tela pede o contrato (7, 14, 30 ou 50 dias) com o bônus de cada um e
      grava a escolha.
- [ ] Quando o streak geral atinge um marco, abre a tela do marco com o bônus e os próximos marcos.
- [ ] No Dia 22 e no Dia 45, uma tela explica a fase que começa e o que muda nela.
- [ ] No Dia 66, uma tela resume o ciclo (nível, conclusões, hábitos formados), lista as quests que
      seguem para o ciclo seguinte e oferece começar o ciclo 2 ou refazer o questionário.

### Telas

- `Contract`
- `StreakMilestone`
- `PhaseChange`
- `CycleEnd`

As três telas de celebração usam a cena `celebration` como fundo quando ela existir (lote 8 do
`docs/design/art-prompts.md`). Até lá, reaproveitam cenas de quest, como no protótipo.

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

- Várias regras desta spec não estão escritas no PRODUCT-SPEC (perguntas abaixo). Elas precisam entrar lá
  antes do `/analyze`.
- O streak que conta para o marco é o geral (dias com pelo menos 80% feito). Um dia difícil cumprido com
  as versões mínimas conta, e a tela precisa deixar isso claro.

## Sinais de pronto

- Quem escolhe 14 dias e chega a 14 dias seguidos ganha +100 XP e vê a tela do marco uma vez.
- No Dia 22, a primeira abertura mostra a tela da construção.
- No Dia 66, o resumo lista as quests não graduadas que seguem para o ciclo 2.

## Perguntas em aberto

- O que zera no ciclo 2 e o que continua? — **recomendação:** zeram Dia N, fase e contrato; continuam
  XP, nível, atributos e hábitos formados. Entra no PRODUCT-SPEC § Fases.
- Quando a tela do marco aparece? — **recomendação:** ao fechar o dia que bate o marco, depois de "Dia
  completo" e "Subiu de nível".
- Streak quebrado antes do contrato: algum aviso? — **recomendação:** nenhum; o contrato segue valendo
  para o próximo streak.
- A fase atual aparece em algum lugar fixo? — **recomendação:** no Insight, ao lado de "Dia N de 66".
