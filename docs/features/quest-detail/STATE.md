---
slug: quest-detail
title: Detalhe e histórico da quest
spec: quest-detail
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Detalhe e histórico da quest

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 02:24 | analyze/plan.md | Toque no texto do card abre `/quest/<id>?date=` com cena de 300 pt (`HeroScreen` + `SceneHero`), meta do dia, semana, XP real, versão mínima, 7 dias e atributos; Concluir sobe o "+XP" e volta para a Hoje, Pular reusa a `SkipSheet`. Histórico em `/quest/<id>/history` com mês de domingo a sábado, taxa dos dias fechados, sequência e meta por semana. O calendário sai do Insight, que passa a listar links para o histórico. Motor: `questDetail`, `questHistory`, `calendarMonths`, `recentQuestDays`, `questRate` (R211 a R217). Sem migration e sem dependência nova. Decisões D303 a D327, perguntas Q105 a Q112, pendência P16 |
| develop | done    | 2026-11-11 02:46 | develop/handoff.md | Motor `questDetail`/`questHistory`/`calendarMonths`/`recentQuestDays`/`questRate` com R211 a R217 testadas (43 casos); `HeroScreen`, `SceneHero`, `CalendarGrid` mensal, rotas `/quest/[questId]` e `/history`, Insight com links; `pnpm gates` verde (1082 testes). 9 desvios pequenos, nenhum bloqueio |
| review  | done    | 2026-11-11 10:29 | review/review.md | Nada bloqueante. Correções: chave `quest.history.goalWithFrequency`, reflow do `AGENTS.md` e, na volta do `/test`, o D1 (tile do dia numa linha própria, `StatTile` sem limite de linhas), "em andamento" no rótulo lido da semana atual e "See the history" no Insight em en. `pnpm check` e `pnpm typecheck` verdes. Plano de commits consolidado (25 commits, 172 caminhos) aguardando aprovação; branch atual fora do padrão, proposta `feat/v1-screens-visual` |
| test    | done    | 2026-11-11 03:28 | test/report.md  | Rodada 2 (reteste do D1): 23 ✅, 0 ❌, 9 🔒. Tile do dia numa linha própria, sem corte em `water`, `social_media` e `steps` (semanas 1 a 3, semana 4, dia difícil), 375 e 390, pt-BR e en: texto do DOM igual ao exibido, sem clamp nem ellipsis, `scrollWidth` igual à janela; Perfil e histórico sem regressão; semana atual lida "Semana 4, em andamento: …"; link do Insight em en "See the history of". Caso novo do `inProgress` (morde na mutação); `pnpm test` com 1085 passando. Rodada 1: 20 ✅, 1 ❌ (D1), 9 🔒, detalhe e histórico percorridos nos Dias 1 a 5 e 23, 2 testes novos. 🔒: D305 não medida e P16 (I1 a I8) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes` e
  da `today-visual` (sem commit). A branch fica a cargo do `revisor-codigo`; a atual
  (`guilhermebittelbrunn/cycle-app-delivery`) não é protegida.
- O plano não depende do interior da `Sheet`, que o revisor da `today-visual` estava corrigindo durante esta análise;
  usa só as props públicas dela.
