---
id: quest-detail
title: Detalhe e histórico da quest
status: done
roadmap: F3
value: alto
effort: M
area: [ui, app, i18n]
expo_go: sim
depends_on: [today-screen, quest-card-scenes]
contends_on: [app/_layout.tsx, app/(tabs)/today.tsx, app/(tabs)/insight.tsx]
feature: quest-detail
updated: 2026-11-11
---

# Detalhe e histórico da quest

## Situação

Hoje não existe uma tela para uma quest. Para saber a meta de amanhã, a versão mínima ou como foi a
semana, é preciso garimpar a Hoje e o Insight. O protótipo dá a cada quest uma tela própria, aberta pelo
toque no card, com a cena grande no topo, a frase do plano, a meta e o histórico.

## Origem

- `PRODUCT-SPEC.md` § Questionário (plano se–então: "a frase fica no card da quest").
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação: meta da semana, versão mínima, resgate.
- `PRODUCT-SPEC.md` § XP, atributos e níveis: XP por quest e os dois atributos.
- `KNOWLEDGE-BASE.md` KB-2 (frase se–então), KB-4 (versão mínima), KB-8 (mesmos dias da semana).

## O que já existe no repo

- O tipo `BoardQuest` do motor (`src/engine/types.ts:518`) já traz meta do dia, versão mínima, atributos e streak da quest.
- `src/engine/insight/calendar.ts:31`: `questCalendar`, chamado em `src/features/insight/useInsight.ts:68` e
  desenhado por `src/features/insight/QuestHistory.tsx` com `CalendarGrid`, na aba Insight
  (`app/(tabs)/insight.tsx:39`).
- Não há rota de quest: o card só tem Concluir e Pular.
- **Lacuna:** a tela da quest e o histórico ligado a ela.

## Proposta — corte mínimo

- [x] Tocar no nome do card abre a tela da quest.
- [x] A tela mostra a cena no topo, o streak, o nome, a frase "Depois de [âncora], eu vou [ação]", a meta
      de hoje, o progresso da semana, o XP, a versão mínima, os últimos 7 dias e os atributos.
- [x] Concluir e Pular hoje funcionam igual ao card.
- [x] "Ver histórico" abre o calendário do mês com os dias agendados (feita, falta, hoje, sem quest), a
      taxa, a sequência e a meta de cada semana.

### Telas

- `QuestDetail`
- `QuestHistory`

### Fora do corte

- Editar a âncora ou a meta pela tela da quest: muda o plano, então fica para quando a revisão permitir.
- Notas e comentários por quest.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | hero com cena (reusa a cena do card), faixa de 7 dias, `CalendarGrid` com estado "sem quest" |
| `app` | rota da quest e do histórico, hook que monta os dados da quest para uma data |
| `i18n` | `quest.*` |

## Riscos e trade-offs

- O histórico no Insight (`QuestHistory`) passa a repetir o desta tela. Ficar com um só reduz código. Se o
  histórico sair do Insight, a spec mexe em `app/(tabs)/insight.tsx`, que a `insight-profile-polish` também
  recompõe; por isso o arquivo entrou no `contends_on`.
- "Últimos 7 dias" de uma quest 3× por semana precisa mostrar os dias sem agendamento de forma diferente
  de uma falta.

## Sinais de pronto

- Tocar em Flexões na Hoje abre a tela com a meta da semana e a versão mínima.
- No histórico de uma quest 4× por semana, os dias sem a quest aparecem apagados, e não como falta.

## Perguntas em aberto

- O histórico sai do Insight? — **recomendação:** sim. O Insight fica com as visões gerais e a lista por
  quest leva a esta tela.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Tocar no card abre a quest: `app/(tabs)/today.tsx:117`.
- Tela da quest com cena, streak, frase, meta, semana, XP, versão mínima, últimos 7 dias e atributos: `app/quest/[questId]/index.tsx:188` a `:223`.
- Concluir e Pular iguais ao card: `app/quest/[questId]/index.tsx:125` e `:172`.
- Histórico: `app/quest/[questId]/history.tsx:63` (taxa), `:77` (calendário do mês) e `:78` (meta de cada semana).

Diferença de layout sem mudar o corte: os tiles da meta do dia ocupam uma linha inteira, porque a versão mínima por extenso não cabia num terço da largura (`docs/features/quest-detail/review/review.md`, primeiro achado).
