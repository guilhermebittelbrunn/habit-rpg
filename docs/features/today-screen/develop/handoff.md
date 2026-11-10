# Handoff: today-screen (F3, tela Hoje)

Implementação do plano `analyze/plan.md` em rodada autônoma do `/cycle` (2026-11-10). Nada commitado, nenhuma
branch criada. Ordem seguida: engine, data, ui, app, i18n, docs. Health não muda.

## Blueprint → arquivos

### Arquivos novos da F3

| Camada | Arquivo | Papel |
|--------|---------|-------|
| engine | `src/engine/progression/access.ts` | `dayAccess`, `isEditableDay`, `canCheckIn`, `requireEditableDay` |
| engine | `src/engine/progression/board.ts` | `goalDisplay`, `groupByAnchor`, `buildDayBoard` |
| engine | `src/engine/xp/edit.ts` | `rebuildDayBonuses`, `planCompletion`, `planUndo` |
| engine | `src/engine/xp/summary.ts` | `programSummary` |
| engine | `src/engine/__tests__/dayBoard.test.ts` | 34 testes (R152 a R156, R161, R163, determinismo) |
| engine | `src/engine/__tests__/dayEdit.test.ts` | 24 testes (R154 XP, R157 a R160, R164) |
| data | `src/data/migrations/0006_skips.ts` | tabela `skips` e índice `skips_program_date` |
| data | `src/data/mappers/skipMapper.ts` | `SkipRow`, `StoredSkip`, `rowToStoredSkip` |
| data | `src/data/repositories/SkipRepository.ts` | `skip`, `unskip`, `listOn` |
| data | `src/data/__tests__/SkipRepository.test.ts` | 7 testes |
| ui | `src/ui/components/StatTile.tsx`, `SegmentBar.tsx`, `QuestCard.tsx` | componentes da §10.4 |
| ui | `src/ui/components/IconButton.tsx`, `src/ui/icons/ChevronIcons.tsx` | botão de 44 pt com ícone, setas do navegador (fora do plano, ver desvios) |
| app | `src/features/app/useCurrentDate.ts` | "hoje" revisto a cada 30 s e na volta ao primeiro plano |
| app | `src/features/today/loadProgramState.ts` | lê programa, quests, semanas e conclusões |
| app | `src/features/today/useSelectedDate.ts` | dia escolhido, limites, rótulo relativo, segue a virada |
| app | `src/features/today/useTodayQuests.ts` | leitura do dia (quadro, resumo, energia, contagens) |
| app | `src/features/today/useQuestActions.ts` | concluir, desfazer, pular, desfazer pulo, com uma trava |
| app | `src/features/today/useCheckin.ts` | grava a energia de hoje |
| app | `src/features/today/useQuestText.ts` | textos do card (no plano: `useGoalText`) |
| app | `src/features/today/TodayHeader.tsx`, `DayNavigator.tsx`, `EnergyCheckin.tsx`, `SkipReasonPicker.tsx` | componentes da Hoje |

### Arquivo já commitado alterado

- `app/(tabs)/today.tsx`: reescrito (composição e estados da §6.3).

### Arquivos do épico e da F2 alterados pela F3

Lista medida com `cmp` contra `.context/checkpoints/03-onboarding-questionnaire/files/` (estado pré-F3 salvo
pelo orquestrador). São exatamente estes 19; nenhum outro arquivo do épico ou da F2 mudou.

| Arquivo | Trecho da F3 |
|---------|--------------|
| `src/engine/types.ts` | no fim do arquivo: `DayQuest.difficultMinimal`; `SKIP_REASONS`, `SkipReason`, `SkipRecord`, `DAY_ACCESSES`, `DayAccess`, `QUEST_DAY_STATUSES`, `QuestDayStatus`, `GoalDisplay`, `BoardQuest`, `AnchorGroup`, `DayBoard`, `DayXp` |
| `src/engine/constants.ts` | última linha: `EDITABLE_PAST_DAYS = 1` |
| `src/engine/progression/day.ts` | `questsForDay` devolve `difficultMinimal` |
| `src/engine/progression/index.ts` | exports de `access.ts` e `board.ts` (2 linhas no topo) |
| `src/engine/xp/index.ts` | exports de `edit.ts` e `summary.ts` |
| `src/engine/planner/goals.ts` | `isUsageLimit` passa a ser exportada, com JSDoc |
| `src/engine/planner/index.ts` | exporta `isUsageLimit` (o export de `./goals` virou multilinha) |
| `src/data/repositories/CompletionRepository.ts` | `laterDays` nos dois inputs; `replaceDayXp` virou `replaceDaysXp` + `editedDays`; `DELETE_SKIP` dentro de `complete`; JSDoc dos dois métodos |
| `src/data/repositories/XpRepository.ts` | método novo `paidMilestonesBefore` no fim |
| `src/data/migrations/index.ts` | `migration0006` |
| `src/data/__tests__/CompletionRepository.test.ts` | import do `SkipRepository` e de `LocalDate`; helpers `NEXT_DAY`, `fullDayOn`, `milestoneOn`; 6 testes no fim |
| `src/data/__tests__/XpRepository.test.ts` | 1 teste no fim |
| `src/data/__tests__/migrations.test.ts` | o teste "aplica a 0005 sobre um banco na versão 4" roda com `MIGRATIONS.slice(0, 5)` (antes rodava todas e esperava versão 5); 3 testes da `0006` no fim do `describe` |
| `src/features/onboarding/usePlanText.ts` | `anchorSentence(questId, anchor, clock)`; `ifThenSentence` passa a chamá-lo |
| `src/ui/index.ts` | exports de `IconButton`, `QuestCard`, `SegmentBar`, `StatTile`, `ChevronIcons` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `today.title` e `today.empty` (string) saem; árvore `today.*` nova |
| `src/i18n/__tests__/engineKeys.test.ts` | import de `AmountUnit`, `ENERGY_LEVELS`, `SKIP_REASONS`; 3 testes |
| `docs/ARCHITECTURE.md` | item 6 do fluxo principal reescrito; linha `skips` no modelo de dados |

`src/ui/tokens.ts` e `docs/PENDING.md` não mudaram (nenhum token novo foi preciso; a P6 fica para o `/review`).

## Regras do motor → constante → teste

| Regra | Constante | Testes (arquivo: nome) |
|-------|-----------|------------------------|
| R152 acesso ao dia | `EDITABLE_PAST_DAYS` | `dayBoard`: "hoje e ontem aceitam edição", "anteontem é só leitura", "amanhã é plano previsto", "ontem antes do Dia 1 fica fora do programa", "no Dia 67 o Dia 66 ainda é ontem", "pular ou mudar anteontem lança INVALID_PROGRESS_INPUT" |
| R153 check-in só hoje; energia baixa = dia difícil | `DIFFICULT_DAY_ENERGY` | `dayBoard`: "o check-in só é aceito em hoje", "energia baixa marca o quadro como dia difícil" |
| R154 `difficultMinimal` e XP pela metade | `MINIMAL_COMPLETION_XP_DIVISOR` | `dayBoard`: 4 testes em "versão mínima do dia difícil (R154)"; `dayEdit`: "flexões na semana 5 com energia baixa valem 12 + 5 XP", "flexões na semana 2 com energia baixa valem 25 + 10 XP", "acordar com energia baixa pede o horário e vale 25 + 10 XP", "sem check-in nenhuma quest é mínima" |
| R155 estado da quest | (sem constante) | `dayBoard`: "conclusão vence pulo", "quest sem registro fica em A fazer", "a mínima do dia difícil aparece como feita na mínima" e mais 2 |
| R156 encadeamento por âncora | `ANCHORS` | `dayBoard`: "água e acordar ficam no grupo Depois de acordar, antes do grupo do café", "a ordem dentro do grupo é a do plano", "aba sem quest não tem grupo" |
| R157 concluir | `QUEST_XP`, `START_BONUS_XP`, `START_BONUS_COMPLETIONS` | `dayEdit`: "concluir na semana 1 vale 25 + 10 XP", "a 22ª conclusão vale 25 XP", "concluir anteontem lança INVALID_PROGRESS_INPUT", "concluir quest fora do dia lança INVALID_PROGRESS_INPUT" e mais 2 |
| R158 recálculo dos dias seguintes | `FULL_DAY_XP`, `STREAK_MILESTONE_XP` | `dayEdit`: "concluir a última quest de ontem dá o dia completo de ontem e recalcula hoje", "com contrato de 7 dias, completar ontem paga o marco em ontem e não em hoje", "editar hoje recalcula só hoje", "no Dia 67 o recálculo para no Dia 66" e mais 2 |
| R159 desfazer | (sem constante) | `dayEdit`: "desfazer a última quest tira o dia completo", "desfazer ontem recalcula hoje", "desfazer em anteontem lança INVALID_PROGRESS_INPUT" |
| R160 dia completo uma vez | `FULL_DAY_XP` | `dayEdit`: "concluir, desfazer e concluir de novo dá um bônus de dia completo"; `CompletionRepository`: "concluir tudo, desfazer uma e concluir de novo deixa um full_day no dia" |
| R161 pulo = não feita (provisória, Q58) | (sem constante) | `dayBoard`: "dia com uma quest pulada não é dia completo", "pular não muda o streak nem o dia completo em relação a não fazer" |
| R162 motivos do pulo (provisória, Q59) | `SKIP_REASONS` | `engineKeys`: "todo motivo de pulo tem texto"; `SkipRepository`: "pular de novo troca o motivo sem duplicar a linha" |
| R163 exibição da meta | (sem constante) | `dayBoard`: "limite de redes é exibido como limite", "Diário em linhas não é limite", "acordar é horário", "passos são passos", "sem álcool não tem meta" |
| R164 resumo do programa | `PROGRAM_DAYS`, `LEVEL_XP_FACTOR` | `dayEdit`: "no Dia 1 o resumo mostra dia 1, nível 1 e streak 0", "com 200 XP o resumo mostra nível 2 com 40 de 200", "no Dia 67 a fase é after" e mais 1 |

Instrumento: `pnpm exec vitest run src/engine/__tests__/dayBoard.test.ts` (34 passed) e
`pnpm exec vitest run src/engine/__tests__/dayEdit.test.ts` (24 passed). Nenhuma função nova do motor lê o
relógio; `today` e `date` chegam por parâmetro.

## Schema

- Migration nova `0006_skips` (versão 6): cria `skips` e o índice `skips_program_date`. Não transforma dado
  existente; não precisa de backup.
- Testes: "a 0006 cria a tabela skips com motivo opcional e um pulo por quest e dia", "aplica a 0006 sobre um
  banco na versão 5 com programa gravado sem mexer nele", "apagar o programa leva os pulos junto"
  (`pnpm exec vitest run src/data/__tests__/migrations.test.ts`, 24 passed).
- As migrations 0001 a 0005 não foram tocadas.

## Códigos de erro

Nenhum código novo. A corrida da meia-noite usa `INVALID_PROGRESS_INPUT` com `field: "date"` (D112). Paridade
das chaves: `pnpm exec vitest run src/i18n` (21 passed, inclui `parity.test.ts` e as 3 checagens novas do
`engineKeys.test.ts`).

## Desvios em relação ao plano

Nenhuma decisão do plano se mostrou errada. Os desvios abaixo são de forma, sem mudar regra:

1. `useTodayQuests(today)` em vez de `useTodayQuests(date, today)`. O hook chama `useSelectedDate` por dentro e
   devolve `selected`. Os limites do navegador vêm do programa lido, e a leitura depende do dia escolhido; com
   dois hooks irmãos, a tela teria de sincronizar estado entre eles. O hook também devolve `editable`,
   `canCheckIn` e `counts`, para a tela não chamar o motor.
2. `useGoalText` virou `useQuestText`: além da meta e da legenda, monta nome, frase, atributos, streak e o rótulo
   de estado do card.
3. `requireEditableDay` no motor (`progression/access.ts`). `planCompletion`, `planUndo` e o hook de pulo usam a
   mesma checagem; sem ela, o hook teria de montar um `EngineError` por conta própria.
4. `QUEST_DAY_STATUSES` (array) além do tipo `QuestDayStatus`, para as abas.
5. `IconButton` e `ChevronIcons` em `src/ui`: as setas do navegador são ícones SVG em vez dos caracteres "‹" e
   "›", e o botão garante 44 pt.
6. Textos: `today.quest.minimalPhase` usa `{{total}}` (vem de `MINIMAL_VERSION_WEEKS`) e `today.empty.finished`
   usa `{{days}}` (vem de `PROGRAM_DAYS`), em vez do número escrito no texto. Chaves a mais: `today.header.levelLabel`,
   `today.quest.done` e `today.quest.skippedWithoutReason`.
7. O bloco de Nível mostra o rótulo "NÍVEL" e o valor "1"; o texto "Nível 1" do T1 fica no
   `accessibilityLabel` do bloco. No Dia 67 em diante, o bloco de Dia mostra "66/66" com "Programa concluído"
   embaixo, porque "Programa concluído" em Unbounded 18 não cabe no bloco de 109 pt.
8. `docs/PENDING.md` não foi editado: o plano (§10.10) e o agent deixam a P6 para o `/review`.

## Decisões em aberto e bloqueios

Sem bloqueio. Continuam abertas as perguntas do plano (Q58 a Q62) e as herdadas (Q38, Q44, Q56, R76).

Uma observação para o `/review`: o bônus de início de hoje usa a contagem de conclusões anteriores lida no
momento da conclusão. Se a pessoa concluir hoje e depois concluir a mesma quest ontem, o bônus de hoje não é
recalculado. Afeta no máximo um bônus de 10 XP por quest perto da 21ª conclusão; não mexi porque o plano não
pede recálculo do XP da conclusão.

## Validação

`pnpm gates` medido no fim desta rodada:

- `pnpm check`: "Checked 191 files. No fixes applied." sem erro nem aviso.
- `pnpm typecheck`: sem erro.
- `pnpm test`: 28 arquivos, 732 testes passando (eram 654; +78: 34 `dayBoard`, 24 `dayEdit`, 7
  `SkipRepository`, 6 `CompletionRepository`, 1 `XpRepository`, 3 `migrations`, 3 `engineKeys`). Nenhum teste
  existente foi removido, desativado ou afrouxado; o único teste antigo alterado é o da 0005 (passou a rodar só
  até a 0005, como a F2 fez com os outros).

Smoke local (só para me desbloquear; não vale como validação): subi `CI=1 pnpm web` na 8081 (estava livre),
percorri a Hoje com `agent-browser` e derrubei o servidor pelo PID no fim; a porta ficou livre (`lsof -ti
tcp:8081` vazio). Nenhum screenshot ficou no repo.

## A verificar no `/test`

Tudo o que toca a tela, nos critérios T1 a T21 do plano. Pontos que o smoke tocou de leve e precisam de medida:

- T7 (toque repetido): dois cliques seguidos pelo DOM em Concluir gravam 1 conclusão e 35 XP.
- T14 (virada de dia) nas duas resoluções e com o Dia N subindo.
- T19 (375 × 667): no smoke, `document.documentElement.scrollWidth` deu 375; falta medir o tamanho dos botões
  e o corte de texto nos 3 blocos do cabeçalho em en e pt-BR.
- Ao trocar de dia, a tela mantém o quadro anterior até a leitura nova chegar. Conferir se o número do dia no
  navegador pisca com o valor antigo.
- Erro de gravação no check-in: com `ALTER TABLE checkins RENAME TO checkins_off`, tocar uma energia mostra
  `errors.DB_WRITE_FAILED` dentro do card de energia. (A leitura do dia também lê `checkins`, então recarregar
  a página nesse estado cai na tela de erro de leitura; para ver o erro de gravação, renomeie com a tela já
  aberta.)
- Aba Feitas no dia completo mostra "Dia completo: +25 XP" em dourado.

## Passo a passo para o QA

### Chegar à Hoje

1. Confira a porta: `lsof -ti tcp:8081`. Livre: `CI=1 pnpm web` e guarde o PID.
2. Sessão nova do `agent-browser` (banco OPFS vazio): `agent-browser --session qa set viewport 390 844` e
   `agent-browser --session qa open http://localhost:8081/`. Vai para `/questions`.
3. Responda o questionário como na §10 do plano e confirme o plano: abre `/today` no Dia 1.

Atalho sem questionário (o que usei no smoke): abrir `/`, rodar pelo `eval` um script que pega o módulo
`src/data/openDatabase.ts` em `__r.getModules()` pelo `verboseName`, chama `openDatabase()` e insere
`answers`, `profiles`, `programs` (start = hoje, end = `date(hoje, '+65 days')`), `quests_state` e `plan_weeks`
semana 1; depois reabrir `/`. Use quests com versão mínima (`water`, `push_ups`), uma de sono
(`wake_on_time`, `goal` em minutos, ex. 450), uma de limite (`social_media`, 240 → 120) e uma sim/não
(`no_alcohol`).

### Acesso ao banco pelo console

```js
(async () => {
  let id = null;
  for (const [k, m] of __r.getModules()) if (m.verboseName?.endsWith("src/data/openDatabase.ts")) id = k;
  const db = await __r(id).openDatabase();
  return JSON.stringify(await db.all("SELECT kind, amount, date FROM xp_ledger"));
})()
```

`db.all` também executa `UPDATE`, `CREATE TRIGGER` e `ALTER TABLE`. O `window` perde a variável a cada
`open`, então pegue o módulo de novo em cada `eval`.

### Simular Dia N, histórico e Dia 67

- Dia N: recuar N − 1 dias e reabrir `/today`.

  ```sql
  UPDATE programs SET start_date = date(start_date, '-21 days'), end_date = date(end_date, '-21 days');
  UPDATE quests_state SET start_date = date(start_date, '-21 days');
  UPDATE plan_weeks SET start_date = date(start_date, '-21 days');
  ```

  Com 21, hoje vira o Dia 22 (sai a versão mínima). Com mais 45 (66 no total), hoje vira o Dia 67.
- Cuidado: as conclusões já gravadas não andam junto. Elas ficam na mesma data de calendário e passam a
  pertencer a outro Dia N. No smoke, as conclusões do "Dia 21" viraram as do Dia 66 depois do segundo recuo.
- Histórico para o streak da quest (T13), sem XP:
  `INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (1, 'water', date('now','localtime','-3 days'), 0, '2026-01-01T00:00:00.000Z');`

### Simular a virada de dia

1. Grave `/tmp/hrpg-clock.js` com o script da §10 do plano.
2. Abra uma sessão nova com ele: `agent-browser --session qa-clock --init-script /tmp/hrpg-clock.js open http://localhost:8081/`
   (o init script só vale na sessão criada com ele; a sessão nova começa com banco vazio, então refaça o
   onboarding ou o atalho).
3. Leve o relógio a 23:59:40, somando ao deslocamento que já existe:

   ```js
   (() => {
     const n = new Date();
     const target = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 23, 59, 40);
     const current = Number(localStorage.getItem("hrpgClockOffsetMs") ?? 0);
     localStorage.setItem("hrpgClockOffsetMs", String(target.getTime() - Date.now() + current));
     return new Date().toString();
   })()
   ```

4. Reabra `/today` e espere com um laço até o Dia N subir
   (`until agent-browser --session qa-clock snapshot | grep -q "Day 2 of 66"; do sleep 3; done`). No smoke, a
   troca veio 13 s depois da meia-noite simulada.
5. "Dia anterior" mostra Ontem com os botões de Concluir. Apagar `hrpgClockOffsetMs` volta ao relógio real.

### Simular erros

- Gravação: `CREATE TRIGGER f3_fail BEFORE INSERT ON completions BEGIN SELECT RAISE(ABORT, 'simulated'); END`,
  tocar Concluir (alerta "Não foi possível salvar. Tente de novo." / "Couldn't save. Try again."; a contagem em
  `completions` não muda), `DROP TRIGGER f3_fail`, tocar de novo (grava e o alerta some).
- Leitura: `ALTER TABLE skips RENAME TO skips_off`, reabrir `/today` (tela "Algo deu errado." com "Tentar de
  novo"), `ALTER TABLE skips_off RENAME TO skips`, tocar "Tentar de novo".
- Sem programa: sessão nova abrindo `http://localhost:8081/today` vai para `/questions`.

### Armadilhas do `agent-browser`

- Clique por ref em botão abaixo da dobra pode retornar "Done" sem disparar nada. Use `scrollintoview @ref`
  antes, ou um `eval` que faz `scrollIntoView` e `click()` no último elemento com o `aria-label`.
- Os nomes acessíveis dos botões do card incluem o nome da quest ("Complete Drink water", "Concluir Beber
  água", "Undo completing Push-ups", "Move Drink water back to To do").
- As abas são `role="tab"` com a contagem no nome ("To do (5)", "A fazer (5)").

## Pendências manuais novas (para `docs/PENDING.md` no `/review`)

- P6, da §10.10 do plano: usar a Hoje no Expo Go por dois dias seguidos (0006 no SQLite nativo, virada com o
  app em segundo plano, plural e datas no Hermes, safe area, toque com o dedo).
- Skills de design: o "quando" passa para antes da F4.
