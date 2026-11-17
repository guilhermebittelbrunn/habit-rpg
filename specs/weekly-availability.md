---
id: weekly-availability
title: Dias da semana disponíveis para os hábitos
status: approved
roadmap: F2
value: alto
effort: M
area: [engine, data, app, i18n]
expo_go: sim
depends_on: []
contends_on: [src/engine/types.ts, src/engine/constants.ts]
feature: -
updated: 2026-11-16
---

# Dias da semana disponíveis para os hábitos

## Situação

O questionário pergunta a confiança de manter uma rotina por 7 dias, mas nunca pergunta em quais dias você
consegue praticar. Os dias de cada quest saem só da data de início: quem só tem segunda, quarta e sexta, ou
só os dias úteis, recebe quests em dias que não funcionam e começa falhando. Esta fatia pergunta os dias
disponíveis, encaixa as quests de prática só neles e deixa a rampa do motor somar dias dentro desse limite,
no ritmo de cada um.

## Origem

- `PRODUCT-SPEC.md` § Questionário: S5 (previsibilidade), S7 (confiança), S9 (minutos), S11 (momentos fixos).
- `PRODUCT-SPEC.md` § Montagem do plano › Nível de dose e Distribuição na semana (dias fixos, espaçamento).
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação (a rampa soma um dia por vez).
- `KNOWLEDGE-BASE.md` KB-8 (mesmos dias da semana) e KB-4 (começar simples).
- `PRODUCT-SPEC.md` § Questionário (S12 e o texto novo de S7) e § Distribuição na semana › Dias disponíveis
  (regras de 2026-11-16).

## O que já existe no repo

- `src/engine/planner/schedule.ts:8` a `:17`: `availableDays` devolve os 7 dias, com duas exceções (acordar
  sem o Dia 1; `focus_block` só em dias úteis, no padrão `weekdays_only`).
- `src/engine/planner/schedule.ts:23` a `:32`: `spreadDays` espaça os dias de cada quest a partir da data de
  início.
- `src/engine/planner/goals.ts:103` a `:116`: `weekFrequency` limita a frequência ao número de dias
  disponíveis.
- `src/engine/progression/ramp.ts:121` a `:129`: `addWeekDay` soma o dia livre mais distante sem trocar os
  antigos; `:132` a `:144` tira um dia no recuo.
- `src/engine/progression/nextCycle.ts:38` a `:42`: o ciclo seguinte mantém os dias da semana.
- `src/engine/questionnaire/questions.ts:37` (versão do questionário) e `upgrade.ts:35` (atualização de
  respostas antigas). As respostas ficam em JSON, sem migration.
- **Lacuna:** a pergunta, o sinal derivado e o filtro por dia da semana no planner e na rampa.

## Proposta — corte mínimo

- [ ] Uma pergunta nova no bloco base: "Em quais dias da semana você consegue praticar seus hábitos?", com os
      sete dias e atalhos "Dias úteis", "Seg, qua e sex" e "Todos".
- [ ] As quests de prática (treino, estudo, leitura, meditação e as demais com frequência menor que 7)
      só caem nos dias escolhidos. As quests de rotina diária (água, sono, limites e abstinência) continuam
      todos os dias.
- [ ] A frequência inicial respeita o número de dias escolhidos, e a rampa só soma dias dentro deles.
- [ ] Os dias de cada quest continuam fixos de semana a semana (KB-8).
- [ ] Respostas antigas, sem a pergunta, valem como "todos os dias".
- [ ] Teste do motor com os casos "seg, qua e sex", "dias úteis" e "todos".

### Telas

- `Question`: a pergunta nova usa o componente de múltipla escolha que já existe. Ainda sem artboard para
  os atalhos.

### Fora do corte

- Dias diferentes por quest.
- Trocar os dias depois do onboarding (fica para os Ajustes, numa spec própria).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | opção nova, sinal derivado, filtro por dia da semana em `availableDays` e na rampa; versão 3 do questionário |
| `data` | backup aceita a versão nova; rascunho v2 em andamento é descartado, como hoje |
| `app` | a pergunta no fluxo; atalhos de seleção |
| `i18n` | texto da pergunta, dos dias e dos atalhos |

## Riscos e trade-offs

- `availableDays` tem vários chamadores (planner, edição do plano, revisão). A assinatura muda em todos.
- Com S5 = Turnos ou Caótico, a quest já vale em qualquer dia da semana. A pergunta nova limita a semana; a
  flexibilidade continua dentro dela.
- A S7 continua perguntando sobre 7 dias. O texto dela pode passar a falar "nos dias que você escolheu".

## Sinais de pronto

- Com "seg, qua e sex", uma quest de treino 2× por semana cai em dois desses três dias e sobe para 3× sem
  sair deles; água continua todos os dias.
- Com "dias úteis", nada de prática cai no sábado ou no domingo.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- Obedecem aos dias escolhidos as quests de frequência menor que 7 no catálogo; as de 7× ficam todos os dias.
- A frequência inicial é no máximo o número de dias escolhidos menos 1 (mínimo 1).
- A S7 passa a perguntar "Qual a sua confiança de cumprir o plano nos dias que você escolheu?".

Sem pergunta aberta.
