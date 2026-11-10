# Relatório de teste: weekly-review (F4, revisão semanal)

Teste feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário, no workspace `jerusalem`
(`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi commitado e o
índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** Duas rodadas. A primeira fechou com 31 critérios ✅, 4 ❌ e 5 🔒 e achou quatro defeitos de
exibição (D1 a D4, nenhum gravando dado errado). O revisor corrigiu os quatro; a re-medição (seção "Rodada 2")
passou em tudo e acrescentou um critério para os outros usos do `Chip` (E11). Estado final: 36 ✅, nenhum ❌ e 5
🔒, que dependem do iPhone (P7). Não corrigi código do app em nenhuma das rodadas. A suíte passa inteira (800) e os
13 itens da lista "Verificar no `/test`" foram medidos.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 46 a 56 pronto e nenhum commit feito. É o
gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início, depois da correção em `choices.ts`) | `Test Files 30 passed (30)`, `Tests 793 passed (793)`: a contagem do handoff |
| `pnpm exec vitest run src/engine/__tests__/weeklyReview.test.ts` | 41 → 44 passed com os testes novos |
| `pnpm test` (fim) | `Test Files 30 passed (30)`, `Tests 796 passed (796)` |
| `pnpm typecheck` (fim) | `tsc --noEmit`, saída 0 |
| `pnpm check` (fim) | `Checked 213 files in 87ms. No fixes applied.` |

O `node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído. O bloco "escolhas da revisão (R171)",
com o teste renomeado pela revisão ("duas quests não trocam para a mesma alternativa: fica a que vem antes no
plano") e "escolhas montadas passam no applyReviewChoices", passou nas duas rodadas.

### Testes criados (3)

Em `src/engine/__tests__/weeklyReview.test.ts`. Pertencem ao **commit 46** do plano
(`feat(engine): add the pending weekly review, result cards and review choices, …`), que já leva esse arquivo.

| Bloco | Teste | O que prova |
|-------|-------|-------------|
| adiar a revisão (R167) | "no Dia 64 a revisão da semana 9 pode ser adiada e no Dia 66 já não pode" | O limite do Dia 66 que o guia pede: hoje ainda está na semana 10, a pendente é a 9 (último dia 2027-01-10) e ela só pode esperar até o Dia 64. |
| adiar a revisão (R167) | "depois de revisar a semana 10 nenhuma revisão fica pendente depois do fim do programa" | Sem laço depois do fim: com a semana 10 revisada, `pendingReview` devolve `null` no Dia 67 e no Dia 100. |
| escolhas da revisão (R171) | "decisão de uma quest fora da semana revisada não entra nas escolhas" | Uma troca ou remoção guardada para uma quest que não está no resultado não chega ao `applyReviewChoices`. |

**Mutação.** Trocar `today > program.endDate` por `today >= program.endDate` em `src/engine/progression/pending.ts`
derrubou o primeiro teste (no Dia 66 a pendente virava a semana 10). O arquivo foi restaurado da cópia e conferido
com `cmp`. O terceiro teste é uma guarda: o laço atual já segue `result.quests`, e não há mutação simples que o
derrube sem reescrever a função. Nenhum teste existente foi removido, desativado ou afrouxado.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| 1. Hoje → `/review` uma vez só | Confirmado | Observador de DOM na ida da aba Insight para a Hoje: `/today` sem o quadro e depois `/review`. Na virada da meia-noite: "Today Wed, Nov 11", tela vazia, "Week 1 review". Voltar do navegador em `/review` sai da página, sem mostrar a Hoje. A carga a frio só teve o destino medido (ver E1). |
| 2. "Agora não" e virada do dia | Confirmado | Dia 8, "Not now", relógio da página em 23:59:50: às 00:00:18 a Hoje foi para "Week 1 review", sem "Not now". |
| 3. Erro nas notas | Confirmado | `profiles` renomeada: "Something went wrong.", "Try again" e "Go to Today". "Go to Today" para na Hoje com o lembrete no Dia 8 e no Dia 9. Com a tabela restaurada, o lembrete continua até recarregar (decisão 1). |
| 4. Erro no resultado (correção nova) | Confirmado | `setNote("water", "liking", 9)` com `/review/result` aberto no Dia 9: "We couldn't work out your progress from this data. Try again."; "Go to Today" parou na Hoje com o lembrete. |
| 5. Transação | Confirmado | Trigger em `plan_weeks`: alerta "Couldn't save. Try again." e contagens iguais (0, 1, 4, 0). Trigger em `xp_ledger` com semana de 82%: mesmo resultado. Sem trigger, grava uma vez. |
| 6. Toque repetido | Confirmado | Dois `click()` no botão: 4 linhas em `weekly_reviews`, uma semana 2 em `plan_weeks`, um `week` de 100. |
| 7. Depois de salvar | Confirmado | Hoje com "100/160 XP" e o plano da semana 2 (acordar às 06:35 em Amanhã); voltar no navegador fica em `/today`; a revisão não volta. |
| 8. Semana renumerada | Confirmado | Dia 22 sem revisões: "Week 3 review" com os itens da semana 1; `plan_weeks` com as semanas 1 e 4 (início 2026-11-10). |
| 9. Escolhas | Confirmado | "· already chosen" desabilitado; gosto subido para 4 descarta a troca e a confirmação não deu `INVALID_PROGRESS_INPUT`. Ver a observação sobre a troca que volta. |
| 10. Última semana | Confirmado | Dia 67: "Last week of the program. There is no next week.", sem "Next week" nos cards e sem sugestão; Dia 68 sem "Not now". |
| 11. Sono | Confirmado | `shortSleep` (5,42 h): "Moves up", mesmo horário e a explicação do sono. `noSleep`, `noData` e `denied`: sono `null`, 06:50 → 06:35 sem explicação. |
| 12. 375 × 667 | Derrubado em parte | Escalas em 2 linhas de 5 com 55 × 44, último card acima do rodapé, `scrollWidth` 375. Um chip de troca sai cortado do card (D1). |
| 13. "Próxima semana" com pausar, remover ou trocar | Confirmado que confunde | O card de Ler com "Pause" marcado diz "Next week: 5 pages · 3× per week"; o de redes com a troca marcada diz "Next week: up to 240 min" e a explicação da rampa (D4). |
| Suíte inteira depois de `choices.ts` | Confirmado | 793 no início, 796 com os testes novos. |

O clique do `agent-browser` em elementos do fim da lista falha sem `scrollintoview` porque a ferramenta não rola o
contêiner interno da tela. Medido: com a lista no fim, a última escala de Ler ocupa 672 a 716 numa área que vai
até 775, e o `elementFromPoint` no centro dela devolve a própria escala. Não é o card que fica escondido. Numa
das passadas em 375 × 667, o clique num chip fora da área visível caiu no "Confirm review" do rodapé e gravou a
revisão; refiz o cenário do zero. Um dedo no iPhone não toca o que está fora da tela, então isso fica como cuidado
para a próxima passada com a ferramenta.

## Defeitos

Os quatro foram corrigidos pelo revisor e passaram na re-medição da rodada 2. A descrição abaixo é a da rodada 1.

### D1. Chip de troca longo não quebra linha e sai cortado do card (🟡 média)

`src/ui/components/Chip.tsx` põe o `AppText` numa linha (`flexDirection: "row"`) sem `flexShrink`, e
`ReviewResultCard` usa o chip para rótulos longos como "Trocar por {{quest}} · já escolhida".

Repro (navegador, 390 × 844 ou 375 × 667): Dia 22 com a semana 2 gravada (gosto 2 em Limite de redes sociais, 0 de
4 em Ler) e a semana 3 com Ler em 0%; gosto 1 em redes; no resultado, escolher "Swap for Plan the day (3
priorities)" em redes. O chip igual de Ler mede 401 px num grupo de 309 px (borda direita em 434 para um grupo que
termina em 342) e o texto aparece cortado em "already cho". Em pt-BR: 414 px, e o chip não escolhido "Trocar por
Planejar o dia (3 prioridades)" já encosta na borda em 375 (322 px, termina em 355).

Severidade média: o chip é a única forma de ver qual troca está tomada, e qualquer alternativa com nome longo
cortaria também em pt-BR. O T24 pede chips quebrando linha.

Correção sugerida (hipótese): `flexShrink: 1` no texto do `Chip` e `maxWidth: "100%"` no `Pressable`, deixando o
rótulo quebrar em duas linhas. Se a F4 não deve mexer em `src/ui` (D138), uma saída local é encurtar o rótulo da
troca tomada (por exemplo, só "Já escolhida" com o nome no `accessibilityLabel`), mas o chip não escolhido em
pt-BR continua no limite.

### D2. A sugestão promete versão mínima para quest que não tem (🟡 média)

`src/features/review/SuggestionCard.tsx:40` sempre mostra `review.suggestion.starts` com `quests.<id>.minimal`. O
motor só usa a versão mínima quando o catálogo tem `minimalVersion` (`isMinimalPhase`, `progression/day.ts:82`).
`steps`, `focus_block`, `plan_day` e `prepare_tomorrow` têm `minimalVersion: null` e texto `minimal` no i18n.

Repro: o cenário do D1 com automaticidade 8 na água (gradua e abre vaga). O card diz "Starts with the minimal
version: A 2-minute stroll" (pt-BR: "Começa pela versão mínima: Uma volta de 2 minutos"). "Accept" e confirmar: a
Hoje mostra Caminhar com "Goal: 8,913 steps" ("Meta: 8.913 passos"), sem a linha de versão mínima.

Severidade média: a pessoa aceita uma quest com uma promessa que a Hoje não cumpre, e o salto (2 minutos para 8.913
passos) é grande. Reprova o T10.

Correção sugerida (hipótese): mostrar a linha só quando o motor diria fase mínima para a quest nova. O jeito mais
limpo é o motor devolver a meta da quest sugerida na semana seguinte (um `WeekGoalView` como os dos cards, saindo
de `result.nextWeek` e `isMinimalPhase`), e a tela formatar com `useReviewText` como faz com "Próxima semana".

### D3. "A meta começa a subir na semana 4" aparece quando a próxima semana já é a 4 e sai da versão mínima (🟢 baixa)

`advanceHold` em `src/engine/progression/cards.ts:44` compara só `goal` e `frequency`. Na semana 3 da quest, a
meta guardada é a mesma (2 L) e só `minimalPhase` muda.

Repro: Dia 22 sem revisões e semana 3 com 100%. A água mostra "Now: minimal version (One glass of water)", "Next
week: 2 L · 7× per week" e "The goal starts rising in week 4 of the quest.". O mesmo vale para redes e Ler.

Severidade baixa: as duas linhas de meta estão certas, e a explicação contradiz o que está logo acima. A regra
R169 do plano manda exatamente isso (compara meta e frequência), então é uma lacuna da regra. O teste "na semana 3
a próxima semana sai da versão mínima" não confere `advanceHold`.

Correção sugerida (hipótese): `advanceHold` devolve `null` também quando `next.minimalPhase !== current.minimalPhase`,
com uma checagem `advanceHold: null` nesse teste.

### D4. "Próxima semana" continua no card de quest pausada, removida ou trocada (🟢 baixa)

É a decisão em aberto 2 da revisão. Repro e medição no item 13 acima. A gravação está certa (Ler `paused`, redes
`removed`, `focus_block` `swap`); só o card descreve uma semana que não vai existir para a quest. Veredito: confunde,
porque a linha muda junto com a nota e não muda com a escolha. Recomendação: adotar a opção da revisão e esconder
"Próxima semana" e a explicação de avanço quando `decisionOf(questId)` tira a quest do plano.

## Observações (sem defeito da F4)

- Uma troca descartada por mudança de nota volta marcada quando a opção volta: subir o gosto de redes para 4 e
  depois descer para 1 trouxe "Swap for Plan the day" marcado de novo. Se, no meio, Ler tiver escolhido a mesma
  alternativa, redes ganha pela ordem do plano e Ler volta para "Keep" sem aviso. Tudo fica visível nos chips e
  nada grava errado.
- Ler com 0% mostra "Steps back" e "Next week: 5 pages · 3× per week" depois de "Now: minimal version (1 page)".
  A meta sobe porque a versão mínima acaba na semana 4 da quest (R90, KB-4), mesmo com o recuo. É a regra do
  épico, mas lê estranho; fica para o `/spec --sync`.
- A sequência em pt-BR mostra "0 dia" e "0 seguida" no cabeçalho e nos cards da Hoje: o `Intl.PluralRules` do
  português põe 0 na categoria `one`. Vem da F3.
- "Depois do café da manhã, eu vou levantar às 06:35." é a âncora gravada pelo questionário para o acordar (F2).
- "1 de 1 feitas (100%)" no card de Ajustar o ambiente usa o plural com 1. Só estilo.

## Evidências

- **Notas (en, 390 × 844, Dia 8).** "Week 1 review", "Nov 3 to Nov 9", "Not now", Drink water "7 of 7 done
  (100%)", Social media limit "5 of 7 done (71%)", Wake up on time "5 of 5 done (100%)", Read "1 of 4 done
  (25%)". Rótulos das escalas: "Automaticity 8 of 10 for Drink water", "Liking 2 of 5 for Read".
- **Resultado do Dia 8.** "Week: 18 of 23 (78%)" e "Below 80%: no week bonus."; com uma conclusão a mais,
  "Week: 19 of 23 (82%)" e "+100 XP for the week".
- **Resultado do Dia 22 com notas.** Água "Graduates" e "Moves to Formed habits. +200 XP"; redes com "Low liking
  for 2 weeks. Want to swap?"; Ler com a pergunta e 5 chips; card "New quest suggestion", Walk, "A quest graduated
  and opened a slot.".
- **pt-BR (375 × 667).** "Revisão da semana 3", "3 de nov. a 9 de nov.", "Agora não", "7 de 7 feitas (100%)",
  "Quanto isto já é automático?", "1 · nada", "10 · totalmente"; resultado com "Gradua", "Avança", "Recua",
  "Abaixo de 25% por 2 semanas. O que fazer com esta quest?" e "Sugestão de quest nova".
- **Hoje depois da revisão do Dia 22 (pt-BR).** "NÍVEL 2", "140/200 XP", Caminhar "Meta: 8.913 passos"; Amanhã com
  Acordar "Meta: às 06:35" e "Planejar o dia (3 prioridades)".

Screenshots em `docs/features/weekly-review/test/e2e/` (descartados pelo `.gitignore`), de
`02-review-notes-day8-en-390.png` a `19-today-read-error-en-390.png` (o 01 não foi gravado porque a pasta ainda
não existia). Cópias em `.context/screens/`: `f4-notas-ptbr-375.png`, `f4-resultado-sugestao-en-390.png`,
`f4-pergunta-pausar-trocar-remover-en-390.png` (mostra o chip cortado do D1) e `f4-resultado-se-en-375.png`.

## Roteiro manual no iPhone (critérios 🔒, P7)

Fazer a primeira revisão semanal no Expo Go, no Dia 8 do programa gravado no aparelho.

1. Na noite do Dia 7, deixar o app em segundo plano. No Dia 8, abrir de novo: a revisão da semana 1 aparece antes
   da Hoje (I5).
2. Tocar as escalas com o dedo em todos os cards, rolando até o último; o último card fica inteiro acima do botão
   "Ver resultado", e o botão não fica sob o indicador de início (I1, I2).
3. "Ver resultado", depois deslizar da borda esquerda: volta às notas com as notas marcadas. Deslizar de novo nas
   notas não leva à Hoje (I3).
4. Conferir "3 de nov. a 9 de nov." (com as datas reais) e "N× por semana"; trocar para English nos Ajustes e ler
   "1× per week" ou "3× per week" (I4).
5. Tocar duas vezes rápido em "Confirmar revisão": a Hoje volta com o plano da semana 2 e o XP somado, e a revisão
   não aparece de novo (I1).

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador (T25). D1 é pior em pt-BR. No iPhone, passo 4 do roteiro. |
| iPhone SE × padrão | Feito no navegador (T24). D1 aparece nas duas larguras. |
| Primeiro uso × programa em andamento | Dia 8 (primeira revisão), Dia 22 (semanas puladas e revisões anteriores), Dias 67 e 68. |
| Com × sem dados de saúde | `typical`, `shortSleep`, `noSleep`, `noData` e `denied` (T19, E9). Sono real só na F9. |
| Navegador × Expo Go | Roteiro manual (I1 a I5). |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` (PIDs 79278, 79298 e 79339, o dono
  da porta).
- Para os cenários de sono, reiniciei o servidor cinco vezes com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` e `--clear`
  (`shortSleep`, `noSleep`, `noData`, `denied` e de volta a `typical`), sempre matando a árvore pelo PID antes de
  subir a seguinte. O banco OPFS da sessão `f4` sobreviveu às trocas.
- No fim, sessão `f4` fechada e a última árvore (11416, 11421 e 11432) encerrada pelo PID. `lsof -ti tcp:8081`
  saiu vazio e nenhum `expo start` do workspace continuou vivo. Nenhum `pkill` nem `killall`.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Ordem das decisões em `reviewChoicesOf` | Fechada pela revisão; rodada aqui e passou. |
| Hooks e telas da revisão (`useReviewGate`, `useSaveReview`, `useReviewResult`) | Fora de escopo para teste unitário (telas na v1); cobertos pela passada no navegador (T3, T16 a T18, E1 a E3). |
| `meanSleepHours` com horário em UTC | Fora de escopo até a F9. |
| Fixtures `life-reset-run-1/2` | Aberta, depende da P1 (D142). |
| Limite do Dia 66 no motor | Fechada: teste novo com mutação. |
| Carga a frio da Hoje sem piscar | Aberta em parte: medido só o destino final; a navegação dentro do app e a virada do dia foram medidas quadro a quadro. |
| Decisão em aberto 1 (adiamento por erro dura a sessão) | Comportamento confirmado (E3). Continua decisão do usuário. |
| Decisão em aberto 2 ("Próxima semana" com escolha) | Medida: confunde (D4). |

## Estado alterado

- `src/engine/__tests__/weeklyReview.test.ts`: 3 testes novos, no working tree, para o commit 46.
- Banco OPFS da sessão `f4` com dados de teste (programa recuado, revisões e conclusões semeadas, tabelas
  `qa_plan1` e `qa_quests` de apoio). Some com o perfil da sessão, já fechada; não afeta o iPhone.
- Nenhum dado de saúde real foi usado ou copiado. As horas de sono citadas são do mock.

## Rodada 2 (re-medição depois das correções do revisor)

Mesmo workspace e mesma branch, índice vazio. O revisor mudou `src/ui/components/Chip.tsx` (`maxWidth: "100%"`,
`flexShrink: 1` no texto e `paddingVertical: space[2]`, para os seis usos do componente), acrescentou
`suggestionStart` em `src/engine/progression/cards.ts` (a meta da quest sugerida na primeira semana, saindo de
`applyReviewChoices` com a sugestão aceita) e o `SuggestionCard` passou a dizer "Começa com: {{goal}}"; `advanceHold`
devolve `null` quando a fase mínima muda; `ReviewResultCard` esconde "Próxima semana" e a explicação do avanço quando
a decisão não é Manter.

### Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm test` | `Test Files 30 passed (30)`, `Tests 800 passed (800)` |
| `pnpm typecheck` | `tsc --noEmit`, saída 0 |
| `pnpm check` | `Checked 213 files in 73ms. No fixes applied.` |

### Re-medição

Sessão nova `f4r`, questionário respondido com o mesmo perfil da rodada 1 (o mesmo plano de 4 quests), alvo do
acordar baixado para 06:20 no banco como antes. Todo clique passou por `scrollintoview` antes, por um script que
lê o ref no snapshot.

| Ponto | Veredito | O que foi medido |
|-------|----------|------------------|
| D1 / T24 | Corrigido | O chip da troca tomada quebra em 2 linhas dentro do grupo: en 324 × 62 (390) e 309 × 62 (375); pt-BR 324 × 62 (390) e 309 × 62 (375). Em pt-BR a 375 o chip escolhido "Trocar por Planejar o dia (3 prioridades)" também quebra (309 × 62). Os demais chips da revisão ficam em uma linha com 44 de altura. `scrollWidth` igual à largura nas quatro combinações. |
| Regressão do `Chip` (E11) | Sem regressão | Altura real medida com `getBoundingClientRect`, todos 44 e uma linha: âncora no plano se-então (110 × 44 e 101 × 44, en, 390), idioma nos Ajustes (pt-BR a 375 e en a 390), energia e motivo do pulo na Hoje (pt-BR a 375 e en a 390). A conta "22 + 16 = 38" da revisão não aparece na tela: o `minHeight` de 44 manda enquanto o texto tem uma linha. A âncora ficou sem medição em pt-BR e a 375. |
| D2 / T10 | Corrigido | Caminhar: "Starts with: 8,913 steps · 6× per week" e "Começa com: 8.913 passos · 6× por semana"; aceito, `plan_weeks` da semana 4 tem `steps` com `goal 8913` e `frequency 6`, e a Hoje pede "Goal: 8,913 steps". Push-ups (com `steps` gravado como removido para a sugestão mudar): "Starts with: minimal version (1 push-up) · 1× per week"; aceito, o Dia 24 mostra "Minimal version: 1 push-up" e "Week 1 of 3 on the minimal version". |
| D3 / E7 | Corrigido | Semana 3 com 100%: redes mostra "Now: minimal version (Stay within today's limit)" e "Next week: up to 240 min · 7× per week" sem a frase da semana 4. Na semana 1 a frase continua nos três cards que ficam na versão mínima. |
| D4 / E6 | Corrigido | Em Ler, "Pause", "Remove" e a troca tiram "Next week"; "Keep" devolve "Next week: 5 pages · 3× per week". Com a troca em redes, o card fica só com "Now"; subir o gosto para 4 e voltar traz "Next week: up to 240 min" de volta. Com Ler trocando para Plan the day e redes tomando a mesma alternativa depois, Ler volta para "Keep" e mostra "Next week". |
| T8, T9, T11, T16 | Sem regressão | Dois `click()` seguidos em "Confirm review" com água graduando, redes trocando por Focus block, Ler pausada e Caminhar aceita: 4 linhas da semana 3 em `weekly_reviews`, uma semana 4 em `plan_weeks` (acordar 395, `focus_block`, `steps`), `graduation` 200 e `week` 100 no `xp_ledger`, `water` `graduated`, `social_media` `removed`, `reading` `paused`, `focus_block` `swap`, `steps` `suggestion`. Hoje com "Level 2", "140/200 XP" e Caminhar. |
| T10, T12 | Sem regressão | T10 acima. Dia 8 confirmado sem notas: 4 linhas com `automaticity` e `liking` `NULL`, todas `advance`, um `week` de 100. |

Screenshots da rodada em `docs/features/weekly-review/test/e2e/` (`r2-01-result-ask-chip-en-390.png`,
`r2-02-result-chips-pt-375.png`, `r2-03-result-chips-en-375.png`). Em `.context/screens/`,
`f4-pergunta-pausar-trocar-remover-en-390.png` e `f4-resultado-se-en-375.png` foram trocados pelas versões com o
chip corrigido; `f4-resultado-sugestao-en-390.png` continua com o texto antigo da sugestão.

### Ambiente da rodada 2

Porta 8081 livre no início. `CI=1 pnpm web` com PID 36661 (`pnpm`), filho 36666 e neto 36677 (`expo start`, o
dono da porta). No fim, sessão `f4r` fechada e `kill` nos três pelo PID; `lsof -ti tcp:8081` saiu vazio e nenhum
`expo start` do workspace continuou vivo. Nenhum `pkill` nem `killall`. O banco OPFS da sessão `f4r` (programa
recuado, revisões semeadas, tabelas de apoio `qa_plan1` e `qa_quests`) some com o perfil da sessão.
