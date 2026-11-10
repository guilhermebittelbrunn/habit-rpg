# Relatório de teste: today-screen (F3, tela Hoje)

Teste feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário, no workspace `jerusalem`
(`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi commitado e o
índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** Duas rodadas. A primeira fechou com 25 critérios ✅, 3 ❌ e 4 🔒 e achou três defeitos (D1,
D2 e D3). O revisor corrigiu os três e reescreveu o subtítulo do check-in; a re-medição (seção "Rodada 2") passou
em tudo. Estado final: 29 ✅, nenhum ❌ e 4 🔒, que dependem do iPhone (P6). Não corrigi código do app em nenhuma
das rodadas. Todos os itens da lista "Verificar no `/test`" da revisão foram medidos.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 34 a 45 pronto e nenhum commit feito. É
o gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | `Test Files 28 passed (28)`, `Tests 732 passed (732)`: a contagem do handoff, já com a correção de `src/engine/xp/edit.ts` |
| `pnpm exec vitest run src/engine/__tests__/dayEdit.test.ts` | 27 passed (eram 24) |
| `pnpm exec vitest run src/i18n src/engine/__tests__/dayEdit.test.ts` | 4 arquivos, 48 passed (inclui `parity.test.ts` e `engineKeys.test.ts` com `{{weeks}}` nos dois idiomas) |
| `pnpm test` (fim da rodada 1) | `Test Files 28 passed (28)`, `Tests 735 passed (735)` |
| `pnpm typecheck` (fim da rodada 1) | `tsc --noEmit`, saída 0 |
| `pnpm check` (fim da rodada 1) | `Checked 191 files in 74ms. No fixes applied.` |
| `pnpm test` (rodada 2, depois das correções do revisor e dos 2 ajustes de teste) | `Test Files 28 passed (28)`, `Tests 742 passed (742)` |
| `pnpm exec vitest run src/engine/__tests__/dayEdit.test.ts` (rodada 2) | 32 passed |
| `pnpm typecheck` (rodada 2) | `tsc --noEmit`, saída 0 |
| `pnpm check` (rodada 2) | `Checked 191 files in 67ms. No fixes applied.` |

O `node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído.

### Testes criados (3)

Em `src/engine/__tests__/dayEdit.test.ts`, bloco "concluir (R157)". Pertencem ao **commit 35** do plano
(`feat(engine): plan completion and undo with later-day bonus rebuild, and the program summary`), que já leva
esse arquivo e o `edit.ts`.

| Teste | O que prova |
|-------|-------------|
| "concluir ontem depois de hoje não passa das 21 conclusões com bônus" | `priorCompletions: 20`, Beber água feita hoje (Dia 2), concluir ontem (Dia 1): só `quest` 25. É a lacuna que a revisão deixou. |
| "concluir ontem depois de hoje ainda paga o bônus quando a soma fica em 21" | Com 19 anteriores e hoje feita, ontem é a 21ª e ganha 25 + 10. Fixa o limite pelo lado de dentro. |
| "conclusão de outra quest em hoje não conta para o bônus de ontem" | Flexões feitas hoje e 20 anteriores de água: ontem ainda paga 25 + 10. Prova o filtro por `questId`. |

**Mutação.** Trocar `input.priorCompletions + recordedLater` por `input.priorCompletions` em
`src/engine/xp/edit.ts:75` derrubou o primeiro teste. O arquivo foi restaurado da cópia e conferido com `cmp`.
Nenhum teste existente foi removido, desativado ou afrouxado.

**Na rodada 2** o revisor trocou a regra (o bônus segue a ordem dos dias) e removeu o primeiro teste da tabela,
que fixava a regra antiga. Veredito sobre a remoção na seção "Rodada 2". Os outros dois continuam, e o de 19
anteriores ganhou uma checagem a mais.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| Suíte inteira depois da correção em `edit.ts` | Confirmado | 732 antes dos testes novos, 735 depois. |
| Teste da lacuna em `dayEdit.test.ts` | Fechado | 3 testes novos, ver acima. |
| Bônus de início com o limite de 21 no app | Confirmado | Programa recuado 22 dias, 20 conclusões de `water` nos Dias 1 a 20. Hoje: `quest` 25 + `start_bonus` 10. Ontem, em seguida: só `quest` 25. Ver também D1, achado ao desfazer e refazer. |
| Texto do dia difícil em pt-BR, en e em Ontem | Confirmado | Os textos com "3" nos dois idiomas; com `checkins` de ontem em `low`, Ontem mostra o aviso sem o card de energia e sem "Hoje". |
| T7, duplo clique | Confirmado | 1 conclusão, 35 XP; o Concluir do outro card passou por `aria-disabled="true"`. |
| T14, virada de dia nas duas resoluções | Confirmado | Dia 23 → 24 às 00:00:11 em 375 × 667; Dia 24 → 25 às 00:00:11 em 390 × 844. |
| T19, 375 × 667 | Derrubado em parte | Alvos de toque com 44 pt ou mais e `scrollWidth` 375. A legenda de XP corta a partir do nível 12 (D2). |
| Número do dia piscando na troca | Confirmado como defeito | 18 ms com a data nova e o Dia N antigo (D3). |
| Erro de gravação no check-in | Confirmado | "Couldn't save. Try again." dentro do card de energia; depois de restaurar a tabela, grava. |
| "Dia completo: +25 XP" em dourado | Confirmado | `rgb(217, 164, 63)` = `gold` `#D9A43F`. |
| Editar ontem conferindo `xp_ledger` | Confirmado | `full_day` novo em ontem (id 24) e o de hoje regravado (id 25), um por dia. |

## Defeitos

Os três foram corrigidos pelo revisor e passaram na re-medição da rodada 2. A descrição abaixo é a da rodada 1.

### D1. Desfazer e refazer a conclusão de hoje depois de concluir ontem perde o bônus da 21ª conclusão (🟢 baixa)

A correção da revisão (opção a) dá o bônus de início à conclusão de hoje e conta essa conclusão como anterior à
de ontem. Se a pessoa desfaz a de hoje, o bônus some com ela, mas a de ontem continua sem bônus. Ao concluir hoje
de novo, `countBefore(hoje)` já conta ontem e dá 21, então hoje também não ganha.

Repro (navegador, sessão com programa):

1. Recuar o programa 22 dias (SQL do handoff com `-22 days`) e inserir 20 conclusões de `water` nos Dias 1 a 20,
   sem XP.
2. Concluir Beber água hoje: `xp_ledger` com `quest` 25 e `start_bonus` 10.
3. "Previous day" e concluir Beber água ontem: só `quest` 25.
4. "Back to today", aba Done, "Undo completing Drink water", aba To do, "Complete Drink water".

Esperado: 22 conclusões de `water`, com a 21ª (a de ontem, pela data) ou a 22ª levando o `start_bonus` de 10,
como manda o `PRODUCT-SPEC.md` § XP ("cada uma das 21 primeiras conclusões"). Obtido: `quest` 25 em ontem e
`quest` 25 em hoje, nenhum `start_bonus` para as duas, e o cabeçalho com 50 XP em vez de 60.

Severidade baixa: 10 XP uma vez por quest, e só quando a pessoa edita ontem e hoje perto da 21ª conclusão e
depois desfaz hoje.

Correção sugerida (hipótese): ao concluir ou desfazer, recalcular o `start_bonus` das conclusões da quest a partir
da data editada pela ordem de data, dentro da mesma transação, como o `rebuildDayBonuses` já faz com os bônus do
dia. É a opção (b) que a revisão descartou por raio maior. Uma saída menor: no `planUndo`, quando a conclusão
desfeita tinha `start_bonus`, devolver o bônus para a conclusão posterior mais antiga da quest que ficou sem ele.

### D2. A legenda de XP do cabeçalho corta a partir do nível 12 (🟡 média)

`src/features/today/TodayHeader.tsx:41-42` mostra `today.header.xp` com `numberOfLines={1}`. A partir do nível 12
(`xpForLevel(12) = 5760`), o nível custa `40 × (2L + 1)` ≥ 1.000 XP e a legenda fica com 12 caracteres ou mais.

Repro: com o programa no Dia 23, inserir `INSERT INTO xp_ledger (program_id, kind, amount, date, quest_id,
week_number, streak_days, created_at) VALUES (1,'quest',9000,'2026-10-20','reading',NULL,NULL,'2026-01-01T00:00:00.000Z')`
e reabrir `/today`. Nível 15, legenda "145/1.240…" em pt-BR e "145/1,240…" em en; o texto mede 94 px para um bloco
de 83 px (375 × 667) ou 88 px (390 × 844).

Severidade média: quem segue o plano chega ao nível 12 por volta do Dia 40 com 4 ou 5 quests, e a partir daí o
número que falta para o próximo nível some do cabeçalho até o fim do programa, nas duas larguras de iPhone. O T19
pede o cabeçalho sem corte.

Correção sugerida (hipótese): tirar o " XP" da legenda (o rótulo do bloco já diz "NÍVEL" e a barra mostra o
progresso), ou deixar a legenda quebrar em duas linhas (`numberOfLines={2}`), ou reduzir o espaçamento de letras
do `label` nesse bloco. Conferir de novo com "1.105/1.240" no SE.

### D3. Ao trocar de dia, o número do dia pisca com o valor antigo (🟢 baixa)

`app/(tabs)/today.tsx:127` passa `dayNumber={board.dayNumber}` junto com `date={selected.date}`. A data muda na
hora; o número só muda quando a leitura do dia novo chega.

Repro: na Hoje do Dia 23, registrar um `MutationObserver` no `h1` do navegador e tocar "Previous day". Sequência
registrada: "Today | Tue, Nov 10 | Day 23" → "Yesterday | Mon, Nov 9 | Day 23" → "Yesterday | Mon, Nov 9 | Day
22". Indo para anteontem, "Sun, Nov 8 | Day 22" ficou 18 ms antes de "Day 21". Os cards também são os do dia
anterior nesse intervalo.

Severidade baixa: um ou dois quadros no navegador. No iPhone, com o SQLite nativo, a janela pode ser maior, e um
toque nela atinge o card do dia antigo com a data nova (a ação cai em `INVALID_PROGRESS_INPUT` quando a data nova
é anteontem).

Correção sugerida (hipótese): calcular o número do dia a partir de `selected.date` (`programDayNumber` do motor,
que o hook pode devolver junto com `selected`), ou mostrar o quadro só quando `board.date === selected.date` e o
`BootLoading` (ou nada) enquanto a leitura não chega.

## Observações (sem defeito da F3)

- O subtítulo do check-in dizia "Optional. With low energy, the day asks only for the minimal versions." (e o
  equivalente em pt-BR), com a mesma imprecisão que a revisão corrigiu no aviso. O revisor reescreveu os dois na
  rodada 2 (E8).
- Na troca de dia, os cards do dia anterior continuam na tela até a leitura nova chegar. A rodada 2 mediu de hoje
  para amanhã: por cerca de 13 ms o cabeçalho já diz "Amanhã | qua., 11 de nov." e os 3 botões "Concluir …" de hoje
  ainda estão lá. Um toque nessa janela mandaria a data de amanhã e cairia em `INVALID_PROGRESS_INPUT`, com o
  alerta de erro e sem gravar nada. A correção do D3 só tratou o número do dia; esconder o quadro enquanto
  `board.date !== selected.date` fecharia também este caso. Severidade baixa, para registro.
- Os rótulos de acessibilidade do check-in em pt-BR saem "Energia Baixa", "Energia Normal" e "Energia Alta", com
  maiúscula no meio. Em en, "Low energy". Só estilo.
- O streak da quest no card é sempre o de hoje, mesmo olhando outro dia: anteontem (Dia 21, sem a água feita)
  mostrou "1 in a row" porque a água estava feita hoje. O plano não diz qual streak mostrar em dia passado. Fica
  como pergunta para o `/spec --sync`.
- O Dia 1 deste perfil tem só 2 das 4 quests (Acordar e Ler começam no dia 2 da semana). Vem da distribuição de
  dias do planner (F1), não da Hoje.
- No Dia 67, o aviso de dia difícil apareceu porque havia um `checkins` em `low` com a data de hoje, gravado antes
  de eu recuar o programa. No uso real a Hoje não oferece check-in fora do programa, então o caso não acontece.

## Evidências

Sessão `f3`, cenário `typical`, relógio deslocável por `--init-script /tmp/hrpg-clock.js` (deslocamento 0 até o
T14). O banco foi lido e alterado pelo console, pegando `openDatabase()` em `__r.getModules()` pelo `verboseName`.

- **Dia 1 (en, 390 × 844).** "DAY 1/66", "LEVEL 1", "0/160 XP", "STREAK 0 days", "Today · Tue, Nov 10 · Day 1",
  a pergunta de energia com Low/Normal/High, abas "To do (2)", "Done (0)", "Skipped (0)" e o grupo "AFTER I WAKE
  UP" com Beber água e Limite de redes sociais.
- **Dia 23 (en, 390 × 844).** Quatro cards em dois grupos ("AFTER I WAKE UP" com Beber água "Goal: 2 L" e Redes
  "Goal: up to 240 min"; "AFTER BREAKFAST" com Acordar "Goal: at 06:50" e Ler "Goal: 5 pages").
- **XP e nível.** 95 XP no Dia 1 com as duas quests; 102 → 137 → 162 no Dia 23 ("Level 2", "2/200 XP"); 222 com
  ontem completo ("62/200 XP").
- **Dia difícil no Dia 23.** Ler `minimal = 1` com 12 + 5; Acordar 25 + 10; a aba Done mostra "Done as the
  minimal version" em Ler.
- **Tamanhos em 375 × 667** (pt-BR): setas 44 × 44; energia 74, 85 e 62 × 44; abas 108 × 44; motivos 115, 142,
  132 e 126 × 44; "Pular sem motivo" e "Cancelar" 309 × 44; Concluir e Pular 151 × 44; barra de abas do app 125 ×
  48. `scrollWidth` 375.
- **Cabeçalho no nível 15.** "145/1.240…" cortado em 375 e 390; "Program complete" sob "66/66" no Dia 67, sem corte.
- **Navegação até o fim.** 43 toques em "Next day" a partir do Dia 23 chegam a "Wed, Dec 23 | Day 66" com o botão
  desabilitado e "Planned. The weekly review may change this day.".

Screenshots em `docs/features/today-screen/test/e2e/` (descartados pelo `.gitignore`), de `01-today-day1-en-390.png`
a `16-tomorrow-pt-375.png` na rodada 1 e de `20-r2-header-level15-en-390.png` a `23-r2-header-pt-375.png` na
rodada 2. Cópias representativas em `.context/screens/`: `f3-today-quests-en-390.png` e `f3-today-se-en-375.png`
(trocados na rodada 2 pelo cabeçalho novo, nível 15 com a legenda em duas linhas), `f3-full-day-en-390.png` e
`f3-difficult-day-pt-390.png`.

## Roteiro manual no iPhone (critérios 🔒, P6)

Usar a Hoje no Expo Go por dois dias seguidos, com o programa da F2 já gravado no aparelho.

1. Abrir o Expo Go com `pnpm start`. O app sobe sem erro e abre a Hoje com o programa (migration `0006` no
   SQLite nativo, I1).
2. Pular uma quest com "Sem tempo", fechar o app pelo seletor de apps, abrir de novo: a quest continua em
   Puladas com "Motivo: Sem tempo" (I1).
3. Conferir que o cabeçalho não fica sob o notch ou a Dynamic Island e que os títulos usam Unbounded e os rótulos
   JetBrains Mono (I4).
4. Concluir e desfazer duas quests com o dedo; tocar duas vezes rápido em Concluir: a quest entra uma vez só em
   Feitas (I4).
5. Ler "1 dia"/"2 dias" na Sequência e "ter., 10 de nov." no navegador de datas; trocar para English nos Ajustes
   e ler "1 day"/"2 days" e "Tue, Nov 10" (I3).
6. À noite, deixar a Hoje aberta e mandar o app para segundo plano. De manhã, voltar: a Hoje mostra o dia novo
   com o Dia N mais 1, o check-in pergunta de novo e "Dia anterior" abre Ontem com os botões de Concluir (I2).

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador (T20, E2). No iPhone, o passo 5 do roteiro. |
| iPhone SE × padrão | Feito no navegador (T14, T19). D2 vale nas duas larguras. |
| Primeiro uso × programa em andamento | Dia 1 pelo questionário; Dia 23, Dia 66 e Dia 67 recuando datas. |
| Com × sem dados de saúde | A Hoje não lê o `HealthProvider` na F3. Sem diferença a medir. |
| Navegador × Expo Go | Roteiro manual (I1 a I4). |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` em segundo plano (PID do `pnpm`
  61064, do `expo start` 61089).
- No fim, `kill` no PID do `pnpm` deixou o `expo start` (61089) e o `pnpm web` intermediário (61072) vivos. Matei
  os dois pelo PID e `lsof -ti tcp:8081` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessões `f3` e `f3np` do `agent-browser` fechadas.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| A correção do bônus de início não tinha teste (`review.md`). | Fechada: 3 testes em `dayEdit.test.ts`, com mutação. |
| Telas e hooks (`useCurrentDate`, `useSelectedDate`, `useQuestActions`) sem teste unitário. | Fora de escopo (`AGENTS.md` § Testes). Cobertos pela passada no navegador (T7, T14, T21). |
| Fixtures `life-reset-run-1/2`. | Fora de escopo (D109, P1 aberta). |
| Pontos que o smoke do `/develop` tocou de leve (T7, T14, T19, piscar do número, erro do check-in, "Dia completo"). | Fechados, com D2 e D3 abertos como defeitos. |
| D1 (bônus perdido ao desfazer e refazer). | Fechada na rodada 2: corrigido pelo revisor, coberto em `dayEdit.test.ts` e `CompletionRepository.test.ts` e re-medido no navegador. |

## Estado alterado

- `src/engine/__tests__/dayEdit.test.ts`: dos 3 testes da rodada 1, 2 continuam (o terceiro foi removido pelo
  revisor); na rodada 2, 1 teste novo e 1 checagem a mais. Tudo no working tree.
- Bancos OPFS das sessões `f3` e `f3r` do navegador com dados de teste (programa recuado, 9.000 XP inseridos, conclusões
  semeadas). Some com o perfil da sessão; não afeta o iPhone.
- Nenhum dado de saúde real foi usado ou copiado.

## Rodada 2 (re-medição depois das correções do revisor)

Mesmo workspace e mesma branch, índice vazio. O revisor mudou `src/engine/xp/edit.ts` (o bônus de início segue a
ordem dos dias: concluir ou desfazer um dia recalcula `quest` e `start_bonus` das conclusões seguintes da quest,
em `laterQuestXp`), `CompletionRepository.ts` (grava `laterQuestXp` na mesma transação), `useQuestActions.ts`,
`TodayHeader.tsx:41` (`numberOfLines={2}`), `app/(tabs)/today.tsx:128-129` (só passa `dayNumber` e `access` quando
`board.date === selected.date`) e o subtítulo do check-in nos dois idiomas.

### Remoção do teste "concluir ontem depois de hoje não passa das 21 conclusões com bônus"

**Veredito: remoção correta, sem afrouxar a invariante.** O teste dizia que ontem, concluída depois de hoje com
20 anteriores, ficava sem bônus. Pela regra nova, ontem é a 21ª pela data e ganha o bônus, e hoje perde o dele. O
teste afirmava o comportamento antigo e teria de falhar. O que ele protegia, no máximo 21 bônus por quest, está
coberto hoje por:

- "concluir ontem como a 21ª tira o bônus de início de hoje" (do revisor): ontem 25 + 10 e hoje recalculada para
  25. Total de bônus: 21. Tirar de `edit.ts:79` a soma da conclusão do dia editado derruba esse teste (mutação
  feita, arquivo restaurado e conferido com `cmp`).
- "com 21 conclusões antes de ontem, nem ontem nem hoje ganham bônus de início" (novo, desta rodada): fecha o lado
  de fora do limite, também nos dias seguintes.
- "concluir ontem depois de hoje ainda paga o bônus quando a soma fica em 21" (rodada 1, reforçado nesta rodada):
  passa a conferir que hoje, a 21ª, mantém 25 + 10. Fecha o lado de dentro.
- "desfazer ontem devolve o bônus de início a hoje" e "a conclusão mínima de hoje recalculada continua com metade
  do XP" (do revisor), e no banco "laterQuestXp regrava o XP da conclusão seguinte da mesma quest" e "desfazer com
  laterQuestXp devolve o bônus de início à conclusão seguinte" (`CompletionRepository.test.ts`).

Os dois ajustes desta rodada só acrescentam checagens e pertencem ao **commit 35**, junto com o resto de
`dayEdit.test.ts`.

### Re-medição

Servidor `CI=1 pnpm web` na 8081 (livre no início). Sessão nova `f3r` com o relógio por init script, questionário
respondido por script com o mesmo perfil da rodada 1, o que deu as mesmas 4 quests e "Day 1".

| Ponto | Veredito | O que foi medido |
|-------|----------|------------------|
| D1 | Corrigido | Programa recuado 22 dias, 20 conclusões de `water` nos Dias 1 a 20. Concluir hoje: `quest` 25 + `start_bonus` 10 em 2026-11-10. Concluir ontem: `quest` 25 + `start_bonus` 10 em 2026-11-09 e só `quest` 25 em hoje (o `start_bonus` de hoje saiu do ledger), 60 XP. Desfazer ontem: `start_bonus` volta a hoje, 35 XP. Concluir ontem de novo, desfazer hoje (35 XP) e concluir hoje: ontem 25 + 10, hoje 25, soma 60, 22 conclusões. |
| D2 | Corrigido | Ledger com 9145 e depois 10105 XP (nível 15). "145/1,240 XP", "1,105/1,240 XP" e "1.105/1.240 XP" inteiros, em duas linhas (83 × 28 em 375, 88 × 28 em 390), en e pt-BR. Nenhum texto do cabeçalho com `scrollWidth` ou `scrollHeight` maior que o bloco. Os 3 blocos com a mesma altura e o mesmo topo: 109 × 120 em 375 e 114 × 120 em 390. `scrollWidth` 375 e 390. |
| D3 | Corrigido | `MutationObserver` no `h1` em cinco trocas. en: "Today … Day 23" → "Yesterday \| Mon, Nov 9" → "… Day 22". pt-BR: "Hoje … Dia 23" → "Ontem \| seg., 9 de nov." → "… Dia 22"; "dom., 8 de nov." → "… Dia 21"; "Hoje \| ter., 10 de nov." → "… Dia 23"; "Amanhã \| qua., 11 de nov." → "… Dia 24". O estado intermediário não tem número. Resta a observação dos cards antigos na janela (seção "Observações"). |
| Subtítulo do check-in | Corrigido | "Optional. With low energy, quests with a minimal version ask only for it." e "Opcional. Com energia baixa, as quests com versão mínima pedem só ela." |

### Ambiente da rodada 2

Porta 8081 livre no início. `CI=1 pnpm web` com PID 2564 (`pnpm`), filho 2569 e neto 2580 (`expo start`, o dono
da porta). No fim, `kill` nos três pelo PID, de baixo para cima; `lsof -ti tcp:8081` saiu vazio e nenhum dos três
continuou vivo. Sessão `f3r` fechada. Nenhum `pkill` nem `killall`.
