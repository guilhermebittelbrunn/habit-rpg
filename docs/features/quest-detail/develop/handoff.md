# Handoff: quest-detail (develop)

Implementação do plano `analyze/plan.md` numa rodada autônoma do `/cycle` (2026-11-11), sobre o working tree da
`quest-card-scenes` e da `today-visual`, ainda sem commit. Ordem seguida: engine, ui, app, i18n, docs. A feature não
toca `data` nem `health`. Nenhuma dependência nova, nenhuma migration, nenhuma branch criada, nada commitado.

## Blueprint → arquivos

| Bloco do plano | Arquivos |
|----------------|----------|
| 10.1 Engine | `src/engine/constants.ts` (`RECENT_QUEST_DAYS`, `MONTH_FIRST_WEEKDAY`), `src/engine/types.ts` (`RecentQuestDay`, `QuestWeekProgress`, `QuestDetail`, `CalendarMonthDay`, `CalendarMonth`, `QuestWeekGoal`, `QuestHistory`), `src/engine/insight/calendar.ts` (`recentQuestDays`, `calendarMonths`), `src/engine/insight/rates.ts` (`questRate`), `src/engine/insight/quest.ts` (novo: `questDetail`, `questHistory`), `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` (novo) |
| 10.4 UI | `src/ui/tokens.ts` (tokens do hero, do botão sobre cena e do calendário), `src/ui/components/HeroScreen.tsx` (novo), `src/ui/components/Scene.tsx` (`SceneHero`), `src/ui/components/IconButton.tsx` (`backdrop`), `src/ui/components/StatTile.tsx` (`tone="gold"`, valor em até 2 linhas), `src/ui/components/CalendarGrid.tsx` (rótulo de linha opcional, célula `null`, número no dia, `cellMaxSize`, visual do protótipo), `src/ui/components/QuestControls.tsx` (`QuestCardOpen`, toque no `QuestPressArea`), `src/ui/components/QuestCard.tsx` e `ChainCard.tsx` (prop `open`), `src/ui/index.ts` |
| 10.5 App | `app/_layout.tsx` (rota `quest`), `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `app/quest/[questId]/history.tsx`, `src/features/quest/{useQuestDetail,useQuestDetailActions,useQuestHistory,useQuestDetailText,leave}.ts`, `src/features/quest/{QuestDetailTiles,RecentDays,QuestMonthCard,QuestWeekGoals}.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` (export de `relativeDay`), `src/features/today/TodayQuestList.tsx` (`onOpen`), `app/(tabs)/today.tsx` (`openQuest`), `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx` (novo), `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts`, `src/features/insight/QuestHistory.tsx` (removido) |
| 10.6 i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` (legenda do calendário passou para `quest.history.legend`) |
| 10.7 Docs | `docs/SCREENS.md` (rotas de `QuestDetail` e `QuestHistory`, saída do Insight), `AGENTS.md` § Design system, `docs/PENDING.md` (P16 em "Aberto") |

## Regras do motor implementadas

Arquivo de teste: `src/engine/__tests__/questScreens.test.ts`, um `describe` por regra.

| Regra | Constante | Teste (bloco) |
|-------|-----------|---------------|
| R211 quest do dia igual ao quadro | `MINIMAL_VERSION_WEEKS` (existe) | "quest do dia (R211)": 6 casos (igual ao `BoardQuest`, 3× por semana sem a quest, fora do programa, pulada com motivo, feita na mínima, acesso de passado e futuro) |
| R212 semana da quest | `DAYS_PER_WEEK` (existe) | "semana da quest (R212)": 4 casos (2/3, flexível fora da agenda, semana 2 sem revisão, fora do programa) |
| R213 XP da quest no dia | `QUEST_XP`, `START_BONUS_XP`, `START_BONUS_COMPLETIONS`, `MINIMAL_COMPLETION_XP_DIVISOR` (existem) | "XP da quest no dia (R213)": 35/25, 17 no dia difícil fora da fase mínima, 35 dentro dela, 17 feita na mínima, `null` sem a quest |
| R214 últimos dias | `RECENT_QUEST_DAYS = 7` (nova) | "últimos dias (R214)": 6 casos, incluindo 4 `null` no Dia 3, "off" e "missed" na quest de 3×, "today", "future" e dias depois do Dia 66 |
| R215 meses do histórico | `MONTH_FIRST_WEEKDAY = 0` (nova) | "meses do histórico (R215)": 6 casos (3 meses, primeira linha no domingo, 1 a 8 de novembro "off", vazios em dezembro e janeiro, 18 dias depois do Dia 66 "off", cada dia igual ao `questCalendar`) |
| R216 taxa da quest | nenhuma | "taxa da quest (R216)": hoje fora, pulo como não feito (66%), Dia 1 `null`, 3× por semana, soma igual à do `completionHistory` |
| R217 metas por semana | nenhuma | "metas por semana (R217)": 7 casos (semana 2 em andamento, fase mínima nas semanas 1 a 3, plano em vigor, quest trocada começa na semana 3, graduada para no `statusSince`, antes do Dia 1 vazio, depois do Dia 66 sem semana em andamento) |
| streak do histórico | `STREAK_FORGIVE_AFTER` (existe) | "histórico da quest" |
| determinismo e entrada inválida | | 3 casos: mesma saída, `INVALID_PROGRESS_INPUT` com `field: "quest"` e com `field: "date"` |

Medição: `pnpm exec vitest run src/engine/__tests__/questScreens.test.ts` → 43 passed.

`insight/quest.ts` importa `progression` e `xp`; `rg "from \"../insight" src/engine/progression src/engine/xp` não
retorna nada, então não há ciclo de import.

## Schema

Nenhuma migration, tabela ou chave de `settings`. O programa em andamento continua igual: o detalhe e o histórico só
leem `programs`, `plan_weeks`, `program_quests`, `completions`, `skips` e `checkins` pelos repositórios que já existem.

## Códigos de erro e i18n

Nenhum `errors.<CODE>` novo. Chaves novas nos dois idiomas: o namespace `quest.*` (detalhe e histórico) e
`today.quest.{openHint,openSkipHint}`. Saíram `insight.history.{weekShort,weekday,rowA11y,summary,legend}`; ficaram
`insight.history.{label,pickA11y}`. `rg "insight\.history\.(weekShort|weekday|rowA11y|summary|legend)" src app` não
retorna nada. A paridade passa no `pnpm test` (`parity.test.ts`), e o `engineKeys.test.ts` confere a legenda de cada
estado do calendário em `quest.history.legend`.

## Desvios em relação ao plano

Nenhuma decisão do plano estava errada a ponto de precisar de correção. Os ajustes abaixo são pequenos e ficam
registrados para o `/review`:

1. Textos de acessibilidade com contagem (`quest.detail.recentA11y`, `quest.history.rowA11y`) usam "feitas 3, não
   feitas 1" em vez de "3 feitas, 1 não feitas". Com dois números na mesma frase não dá para usar o plural do
   i18next, e a ordem "rótulo, número" evita "1 feitas". É o mesmo formato que o Insight já usava.
2. A seta do link "Ver histórico ›" ficou dentro da chave (`quest.detail.history`), para não haver caractere solto no
   componente. O leitor de tela lê `quest.detail.historyA11y`.
3. Na fase mínima, a linha de "Meta por semana" mostra a versão mínima por extenso seguida da frequência e de
   feitas/agendadas ("1 flexão · 3× · 2/3"). O plano dizia "mínima por extenso na fase mínima, senão meta +
   frequência + feitas/agendadas", o que deixaria a semana mínima sem a contagem. A contagem foi mantida nas duas.
4. `openQuest` na Hoje também chama `feedback.flush()` antes de navegar, como os outros pontos que saem do quadro
   (`leaveDay`). Assim um "+XP" em andamento recarrega o quadro na hora em vez de disparar depois que a tela trocou.
5. `useQuestDetailActions` ignora uma gravação que termina depois de a tela ser desmontada. Sem isso, tocar em
   voltar durante a gravação faria o `leave()` rodar de novo já na Hoje.
6. `questRate` recebe `InsightInput & { questId }` em vez de `QuestCalendarInput`. O tipo é o mesmo, e importar o
   `calendar.ts` em `rates.ts` criaria um ciclo de tipos.
7. Histórico com quest fora do programa: o botão de voltar vai para `/today` quando não há histórico de navegação.
8. O título do mês sai do `Intl` como vem: "novembro de 2026" em pt-BR (minúsculo) e "November 2026" em en.
   `textTransform: "capitalize"` daria "Novembro De 2026", então ficou sem transformação.
9. A amostra da legenda (`CalendarCell` com `size`) continua com `CALENDAR_CELL_RADIUS` (4); a célula da grade usa
   `radius.sm` (8), como o plano pede.

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas Q105 a Q112 do plano continuam como estão, todas implementadas pela opção adotada.

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` (Biome + `tsc --noEmit` + Vitest) | Biome: "Checked 330 files. No fixes applied."; `tsc` sem erro; Vitest: 45 arquivos, 1082 testes passaram |
| `pnpm exec vitest run src/engine/__tests__/questScreens.test.ts` | 43 passed |
| `pnpm exec vitest run src/features/quest` | 14 passed (rótulo do dia, valor do primeiro tile, Vale/Ganho, semana, iniciais dos dias em pt-BR e en, resumo dos 7 dias, linha do mês, meta por semana) |

Smoke local no `pnpm web` (porta 8081 estava livre, servidor derrubado pelo PID no fim, `lsof -ti tcp:8081` vazio),
em en, 390 × 844, só para destravar. Não conta como validação: o toque no texto do card abriu
`/quest/water?date=2026-11-11`, o Concluir voltou para a Hoje com a quest em Feitas, o histórico e a lista do Insight
abriram, e os endereços inválido, sem a quest e sem histórico de navegação mostraram o estado esperado.

## A verificar no `/test`

Nada disto foi medido com instrumento nesta etapa.

- Visual do detalhe contra `QuestDetail.dc.html` (T1): cena de 300 pt, véu, conteúdo subindo 40 pt, tiles, card da
  mínima, faixa de 7 dias. Repro: Hoje → toque no texto de um card.
- Cena ausente ou com falha de carga (hero liso na cor `surface` com o véu): bloquear `*.webp` no navegador antes de
  abrir o detalhe.
- "+XP" sobre o Concluir por cerca de 700 ms, com botões desabilitados, e volta direta com "reduzir movimento" (T3).
- Pular com motivo e "Fazer a versão mínima" pela `SkipSheet` aberta no detalhe; toque no véu fecha sem gravar (T4).
- Desfazer e Desfazer pulo ficam na tela e recarregam (T5).
- Dois toques rápidos em Concluir gravam uma conclusão (T6, contar `completions` pelo console).
- Ontem com "Pular" sem "hoje", anteontem sem rodapé e com "Só dá para mudar hoje e ontem.", amanhã com a meta de
  amanhã (T7).
- Dia difícil fora das semanas 1 a 3 com "Vale +17 XP" (T8).
- Faixa de 7 dias numa quest de 3× ou 4× por semana: dias sem a quest apagados, falta tracejada, feita laranja, hoje
  com borda creme (T9).
- Histórico: setas desabilitadas nas pontas, taxa igual a feitas/agendadas dos dias fechados, semana atual em
  laranja (T10).
- Árvore de acessibilidade (T13): dica do bloco de texto do card, rótulos dos tiles, grupos das linhas do mês, cena
  fora da árvore.
- iPhone SE 375 × 667 e pt-BR (T14): tiles sem corte com valor em até duas linhas, nome longo quebrando linha,
  `scrollWidth` igual à janela, iniciais "D S T Q Q S S".
- Toque longo no texto do card continua abrindo a `SkipSheet` sem navegar (T2).

## Pendências manuais novas

- P16 "Usar a tela da quest no Expo Go", copiada para `docs/PENDING.md` em "Aberto", no formato do arquivo, com os 8
  passos do plano.
