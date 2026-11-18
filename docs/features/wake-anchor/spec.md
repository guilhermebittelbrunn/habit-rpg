---
id: wake-anchor
title: Acordar no horário preso à âncora Acordar
status: done
roadmap: F2
value: médio
effort: P
area: [engine]
expo_go: sim
depends_on: []
contends_on: [src/engine/planner/anchors.ts]
feature: wake-anchor
updated: 2026-11-18
---

# Acordar no horário preso à âncora Acordar

## Situação

Quem escolhe "Acordar mais cedo" recebe a quest "Acordar no horário", e a frase se–então dela pode sair sem
sentido: "Depois do café da manhã, eu vou levantar às 07:00" ou "Depois do almoço, eu vou levantar às 06:00". Isso
acontece quando água e redes sociais já ocupam as duas vagas da âncora Acordar: a quest de acordar vai para o
próximo momento marcado. A frase aparece no card da Hoje, no plano do onboarding e no lembrete diário. Esta fatia
deixa a quest de acordar sempre na âncora Acordar.

## Origem

- Achado da auditoria do backlog de 2026-11-17 ("A âncora do acordar transborda"), vindo de dois `/test`:
  - O1 da `exercise-baseline` (`docs/features/exercise-baseline/test/report.md:108`): "Depois do café da manhã, eu
    vou levantar às 07:00", nos três planos com S2 = Acordar mais cedo;
  - observação da `language-toggle-fix` (`docs/features/language-toggle-fix/test/report.md:79`): "Depois do almoço,
    eu vou levantar às 06:00", com Acordar, Almoço e Deitar marcados em S11.
  - O mesmo caso já aparecia no `/test` da `onboarding-questionnaire` (T10, "After dinner, I will get up at 06:50",
    `docs/features/onboarding-questionnaire/test/report.md:56`).
- `PRODUCT-SPEC.md` § Montagem do plano, passo 7 (linha 229): "cada quest recebe um momento de S11, de preferência a
  sua `ancoraPadrao` [...] No máximo 2 quests por âncora."
- `KNOWLEDGE-BASE.md` KB-1 (cada quest tem uma âncora, um momento fixo da rotina) e KB-2 (a frase "Depois de
  \[âncora\], eu vou \[ação\]").
- Decisão sua em 2026-11-17: a quest de acordar fica presa à âncora Acordar e não transborda.

A regra ainda não está no PRODUCT-SPEC. Texto proposto para o passo 7 (linha 229), sem editar o arquivo:

> 7. **Âncora:** cada quest recebe um momento de S11, de preferência a sua `ancoraPadrao`; se ela não foi marcada, a
> âncora mais próxima do horário preferido (S10). No máximo 2 quests por âncora. A exceção é `acordar` (acordar no
> horário): com Acordar marcada em S11, ela fica sempre nessa âncora, mesmo que já tenha 2 quests, porque o gatilho
> dela é o próprio despertar.

## O que já existe no repo

- `src/engine/planner/anchors.ts:24`: `createAnchorPicker`, o passo 7. Escolhe a âncora com vaga mais próxima da
  `anchorDefault` (`:32` a `:35`) e conta a carga de cada âncora.
- `src/engine/constants.ts:301`: `MAX_QUESTS_PER_ANCHOR = 2`.
- `src/engine/catalog/quests.ts:37` e `:42`: `wake_on_time`, com `anchorDefault: "wake_up"`; água também tem
  `wake_up` como padrão (`:21`).
- `src/engine/planner/select.ts:74`: a quest de acordar entra no passo do sono, depois da base, então chega ao
  passo 7 com Acordar já ocupada por água e por outra quest.
- Quem chama o picker: a montagem do plano (`src/engine/planner/compose.ts:29` e `:50`) e a revisão semanal, que
  reescolhe as âncoras ao montar a semana seguinte (`src/engine/progression/review.ts:365`, `:367` e `:388`). A âncora
  escolhida pela pessoa (o argumento `chosen`) sempre vence.
- `WAKE_QUEST` já existe (`src/engine/constants.ts:213`).
- **Lacuna:** uma exceção no passo 7 para a quest de acordar.

## Proposta — corte mínimo

- [x] Com Acordar marcada em S11, `wake_on_time` recebe a âncora Acordar mesmo quando ela já tem
      `MAX_QUESTS_PER_ANCHOR` quests. A quest conta na carga da âncora, como as outras.
- [x] A regra vale na montagem do plano e na revisão semanal (os dois chamadores do picker).
- [x] A âncora escolhida pela pessoa na edição do plano continua vencendo.
- [x] Teste do motor com os dois casos observados: Acordar e Café da manhã marcados, e Acordar, Almoço e Deitar
      marcados, ambos com S2 = Acordar mais cedo. A frase passa a sair "Depois de acordar, eu vou levantar às …".

### Telas

Nenhuma tela muda. A frase nova aparece nos artboards que já existem: `Plan` e `AnchorEdit` (onboarding), `Main` e
`QuestDetail` (card e detalhe) e `Notifications` (lembrete diário).

### Fora do corte

- Corrigir planos já gravados. A revisão passa a âncora gravada como escolhida, e o app não distingue a âncora que
  transbordou da que você escolheu. Quem quiser a frase nova refaz o questionário.
- Reescrever a frase se–então da quest de acordar ("Depois de acordar, eu vou levantar às 07:00" continua com o verbo
  repetido).
- Reservar a vaga da âncora Acordar e mandar outra quest para outro momento.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | exceção no picker de âncoras para `WAKE_QUEST`; testes em `src/engine/__tests__/planner.test.ts` e na revisão |
| `data` | nenhum |
| `health` | nenhum |
| `ui` | nenhum |
| `app` | nenhum |
| `i18n` | nenhum |

## Riscos e trade-offs

- A âncora Acordar pode ficar com 3 quests. A sequência da âncora (encadeamento, PRODUCT-SPEC linha 314) fica mais
  longa nesses planos.
- Planos de referência dos testes do planner com S2 = Acordar mais cedo mudam a âncora do acordar. Cada expectativa
  alterada precisa de explicação no plano da feature.

## Sinais de pronto

- No questionário com Acordar e Almoço marcados e S2 = Acordar mais cedo, a frase da quest de acordar começa por
  "Depois de acordar", em pt-BR e en.
- Nenhuma outra quest muda de âncora nesses planos.

## Perguntas em aberto

- Sem Acordar marcada em S11, a quest de acordar também vai para Acordar? **Recomendação:** não. Ela continua na
  âncora marcada mais próxima, como hoje. A edição de âncora do onboarding só oferece os momentos marcados, e quem não
  marcou Acordar disse que acordar não é um momento fixo da rotina. Adotada se ninguém decidir diferente.

## Entrega

Auditoria de 2026-11-18, contra `main` em `0ac7195` (PR #10). Os quatro itens do corte estão no código:

- A exceção está em `createAnchorPicker` (`src/engine/planner/anchors.ts:33` e `:34`): com Acordar marcada,
  `WAKE_QUEST` fica nela mesmo cheia, e a escolha soma na carga (`:39`).
- A montagem do plano (`src/engine/planner/compose.ts:29` e `:50`) e a revisão (`src/engine/progression/review.ts:365`,
  `:367` e `:388`) usam o mesmo picker.
- A âncora escolhida vence porque `chosen` vem antes de `pinned` (`anchors.ts:38`).
- Os dois casos observados têm teste em `src/engine/__tests__/planner.test.ts:745` e `:754`, e a regra tem o bloco
  "acordar no horário" (`:687` a `:735`). A revisão tem os casos em `src/engine/__tests__/progression.test.ts:1103`.

O `/test` conferiu a frase no navegador em pt-BR e en (8 critérios ✅). O lembrete diário ficou 🔒, sem ser item do
corte (`docs/PENDING.md:668`). O texto do passo 7 continua fora do PRODUCT-SPEC (WA-Q2).

Deriva: em plano com mais quests, a vaga que o acordar ocupa pode mandar outra quest para outro momento (WA-Q3,
adotada). O sinal de pronto "nenhuma outra quest muda de âncora" vale nos planos observados, não em todo plano. Na
cadeia de Acordar da Hoje, levantar aparece depois da água e das redes, porque a cadeia segue a ordem de entrada no
plano; o protótipo põe o acordar primeiro. A ordem não era do corte.
