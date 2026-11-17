# Critérios de Aceite (Checklist)

Feature `treadmill-session-log` (fatia 2 da spec `exercise-modality-treadmill`). Status por item: ✅ verificado e
correto, ❌ falha, 🔒 não verificado (só no iPhone ou sem medição nesta rodada). Entre parênteses, o meio da
verificação.

Ambiente: uma subida de `pnpm web` na porta 8081 e uma sessão descartável do `agent-browser`. O navegador informa
`en-US`, então o app abriu em en; troquei para pt-BR pelos Ajustes no meio da passada e voltei. Os números de banco
saem de consultas SQL feitas na página pelo `openDatabase` do próprio app (só `SELECT`, mais as semeaduras e os
gatilhos de falha descritos no `report.md`). Os valores de esteira são fictícios.

- [x] ✅ **Sinal de pronto: 2 km com meta de 15 min a 4,5 km/h conta como feito** (unit e navegador, pt-BR, 375 × 667)
  Com o programa semeado na semana 4, a folha mostrou "Meta do dia: 15 min a 4,5 km/h (≈ 1,1 km)". No modo "Só a
  distância", digitar "2" deu o veredito "Conta como feito: a quest é concluída ao salvar.". Ao salvar, a Hoje voltou
  com uma conclusão (`minimal` 0), 25 XP de quest mais 10 de bônus de início (35, o "+35 XP" do card) e o registro
  gravado como `distance_m` 2000. A tela da quest passou a mostrar "2 km" e "CONTA COMO FEITO". O teste "SL-R1: 2 km
  com meta de 15 min a 4,5 km/h conta" cobre a regra no motor.

- [x] ✅ **Na versão mínima, 0,75 km conta, 0,7 km não, e 10 minutos contam em qualquer velocidade** (unit e navegador, en, 390 × 844)
  No Dia 1, com a meta "10 min at 4.5 km/h (≈ 0.8 km)", digitar "0.75" no modo de distância deu "Counts as done:
  saving completes the quest." e a quest foi concluída. "SL-R2: semanas 1 a 3, 0,75 km conta e 0,7 km não conta" cobre
  o limite de baixo. O teste novo "SL-R1: na versão mínima, 10 min contam a qualquer velocidade e 9 min a 4,5 km/h não"
  confere 10 min a 1,0 km/h (conta pelo tempo), 9 min a 4,5 km/h (0,675 km, não conta) e 9 min a 5,0 km/h (0,75 km,
  conta pela distância).

- [x] ✅ **A distância da meta é a que a tela mostra (SL-R3, provisória)** (unit)
  A comparação usa a menor entre a distância exata e a arredondada a 0,1 km. Os três testes de SL-R3 passam: 1,1 km
  conta contra 1,125 km, 0,75 km conta contra 0,75 km (a tela mostra "≈ 0,8") e 1,09 km não conta. No navegador, 0,8
  km digitado contou contra a meta mínima de "≈ 0,8 km" no dia de energia baixa.

- [x] ✅ **Faixas de digitação e campo decimal (SL-R4, SL-T7)** (unit e navegador, en e pt-BR)
  Velocidade e distância têm `inputmode="decimal"` no DOM; o tempo continua `numeric`. Em en, "4,5" e "4.5" viraram
  "4.5"; "4,55" virou "4.5"; "a5b" virou "5". Em pt-BR, "4.5" virou "4,5" e "6,25" virou "6,2". Velocidade 30, depois
  de sair do campo, deixou a dica "From 1 to 25 km/h, one decimal place" em vermelho (rgb 217, 83, 79), o veredito
  "Preencha os campos para ver se conta." e o Salvar desligado. Campo vazio também desliga o Salvar. Os testes de SL-R4
  cobrem 0 e 301 min, 0,9 e 25,1 km/h, 0,09 e 50,01 km e o `INVALID_PROGRESS_INPUT` com `field: "session"`.

- [x] ✅ **Salvar decide entre concluir, só gravar e desfazer (SL-R5)** (unit e navegador)
  Registro que conta numa quest a fazer concluiu e voltou para a Hoje. Registro que conta numa quest já feita só trocou
  o registro: a conclusão continuou uma só, o XP ficou em 35 e a tela da quest ficou aberta com "10 min at 4.5 km/h
  (≈ 0.8 km)" e "COUNTS AS DONE". Abaixo da meta numa quest a fazer só gravou ("5 min at 4.5 km/h (≈ 0.4 km)", sem
  conclusão e sem XP), e a tela ficou aberta. A quest continuou em "To do" na Hoje.

- [x] ✅ **Abaixo da meta numa quest feita desfaz a conclusão e o XP (SL-T4)** (navegador, en 390 e pt-BR 375)
  Depois de concluir pelo toque com um registro de 5 min a 4,5 km/h gravado, a folha abriu com o aviso "Below the goal:
  saving moves the quest back to do and takes the XP back." em vermelho (pt-BR: "Abaixo da meta: ao salvar, a quest
  volta para a fazer e o XP sai."). Ao salvar, as conclusões foram de 1 para 0 e o XP de 35 para 0, o mesmo valor que
  tinha subido. O registro de 5 min ficou gravado.

- [x] ✅ **O registro não vale XP próprio (SL-R6)** (navegador e leitura)
  Trocar o registro de uma quest feita não criou linha nova em `xp_ledger` nem em `completions`. O `/review` conferiu
  que `planCompletion`, `reviewWeek`, `questStreak` e `carriedGoal` não leem `quest_sessions`.

- [x] ✅ **Em dia difícil, a conclusão pelo registro é mínima, com metade do XP (SL-R7)** (unit e navegador, en)
  Na semana 4 com energia baixa, a folha mostrou a meta "10 min at 4.5 km/h (≈ 0.8 km)" e o card "+17 XP". Salvar 0,8
  km concluiu com `minimal` 1, 12 XP de quest (metade de 25, arredondada para baixo) e 5 de bônus de início. O teste
  "SL-R7: dia difícil, registro de 30 min conclui e planCompletion marca minimal" cobre a regra.

- [x] ✅ **Só hoje e ontem aceitam registro (SL-R8, SL-T9)** (unit e navegador, en)
  No domingo, dois dias antes de hoje, a tela da esteira mostrou o registro semeado ("1.2 km") sem botão de registrar
  ou editar, e sem Concluir nem Pular. Os testes "SL-R8: ontem aceita o registro" e "SL-R8: anteontem lança o erro de
  dia não editável" cobrem o motor. Ontem pela tela não foi percorrido.

- [x] ✅ **O toque único continua concluindo sem registro (SL-R9, SL-T5)** (navegador, en)
  Sem registro, o check da esteira na Hoje concluiu com 35 XP e nenhuma linha em `quest_sessions`. A tela da quest
  mostrou "Nothing logged. Completing counts as the day's goal." e o botão "Log session". Com um registro abaixo da
  meta já gravado, o mesmo toque também concluiu e manteve o registro (SL-D7). A lacuna herdada fica fechada.

- [x] ✅ **Desfazer apaga o registro do dia (SL-R10, SL-T6)** (unit e navegador, en e pt-BR)
  Desfazer pela tela da quest, pela aba "Done" da Hoje e (em pt-BR) pelo rodapé da tela da quest zerou conclusão, XP e
  registro nas três vezes. Depois do desfazer, o card voltou a "Nothing logged" e a folha reabriu no modo de tempo e
  velocidade com a sessão do dia preenchida: 10 e 4.5 no Dia 1, 15 e 4,5 na semana 4.

- [x] ✅ **Card depois de concluir com um toque com registro abaixo da meta (SL-D7)** (navegador, en 390 e pt-BR 375)
  Repro do `review.md` seguido à risca. O card mostrou "Below the goal of 10 min at 4.5 km/h (≈ 0.8 km), but the quest
  is done" em en e "Abaixo da meta de 15 min a 4,5 km/h (≈ 1,1 km), mas a quest está feita" em pt-BR.

- [x] ✅ **Card quando a energia muda a meta do dia** (unit e navegador, en 390 e pt-BR 375)
  Na semana 4, com 0,8 km gravado (abaixo da meta cheia de ≈ 1,1 km), a mudança para energia baixa na Hoje fez o card
  mostrar "Reaches the day's goal, but the quest is still to do" / "Atinge a meta do dia, mas a quest está a fazer". O
  caso inverso também apareceu: com a quest concluída pela mínima e a energia de volta ao normal, o card disse "Below
  the goal of 15 min at 4.5 km/h (≈ 1.1 km), but the quest is done". O teste novo "SL-R2: o mesmo registro de 0,8 km
  passa a contar quando a energia do dia vira baixa" cobre o `met` de `sessionLogView` nos dois casos.

- [x] ✅ **Valores iniciais da folha e troca de modo (SL-D11)** (navegador, en e pt-BR)
  Sem registro, a folha abriu em "Time and speed" com a sessão do dia preenchida e o veredito de conclusão. Com
  registro de distância, abriu em "Distance only" com "0.75". O modo de distância abre vazio quando não há registro
  dele. Trocar de modo manteve o que estava digitado no outro: 5 e 4,5 no tempo, 2 na distância, ida e volta.

- [x] ✅ **Toque duplo no Salvar conclui uma vez só (SL-T10)** (navegador, en 390 e pt-BR 375)
  Um `dblclick` no Salvar, nas duas vezes, gerou uma linha em `completions`, uma linha em `quest_sessions` e 35 XP
  (duas linhas de `xp_ledger`: quest e bônus de início).

- [x] ✅ **Destino depois de salvar** (navegador)
  Salvar um registro que conclui voltou para a Hoje, com a esteira entre as feitas, nas quatro vezes. O "+35 XP" foi lido na
  tela logo depois do Concluir de um toque na tela da quest; depois do Salvar, a leitura veio tarde e o selo já tinha
  sumido. Pelo código, os dois caminhos devolvem o mesmo `kind: "complete"` ao `useQuestDetailActions`. Com `set` ou
  desfazer, a tela da quest ficou aberta e recarregou o card.

- [x] ✅ **Erro ao gravar** (navegador, pt-BR 375)
  Com um gatilho temporário que aborta toda escrita em `quest_sessions`, salvar um registro que conclui fechou a folha
  e a tela mostrou "Não foi possível salvar. Tente de novo.". A transação foi desfeita: nenhuma conclusão, nenhum XP, e o
  registro anterior (0,8 km) continuou como estava. O gatilho foi apagado logo depois.

- [x] ✅ **A `0010` roda sobre um banco na versão 9 e o programa em andamento abre igual** (navegador e unit)
  Com o programa do Dia 1 gravado, apaguei `quest_sessions` e voltei o `user_version` para 9. Ao recarregar, a Hoje
  abriu sem erro de boot, com as mesmas três quests e o check-in "Normal energy" mantido; o `user_version` foi para 10 e
  a tabela e o índice foram criados com o `CHECK` das duas formas. O teste "aplica a 0010 sobre um banco na versão 9
  com programa gravado sem mexer nele" cobre o mesmo caso no adapter em memória.

- [x] ✅ **Backup no formato 10 leva o registro (SL-T11)** (navegador e unit)
  O backup exportado pelos Ajustes saiu com `schemaVersion` 10 e a tabela `quest_sessions` entre `quest_amounts` e
  `xp_ledger`, com a linha de 1200 m. Apaguei o registro no banco, importei o mesmo arquivo com "Replace everything" e
  a linha voltou igual (mesmo `id`, data e `updated_at`). Um arquivo editado para a versão 9, sem a tabela, importou sem
  erro e deixou `quest_sessions` vazia. A recusa de um arquivo da versão 10 por um app anterior
  (`BACKUP_FROM_NEWER_APP`) fica com `backupFormat.test.ts`.

- [x] ✅ **B8 continua inteiro** (navegador, en 390)
  No questionário, digitar "1,75" na altura deixou "175" no campo, com `inputmode="numeric"` na altura e no peso.

- [x] ✅ **`SkipSheet` e `EnergySheet` abrem e fecham como antes** (navegador)
  A folha de energia abriu no primeiro uso, na troca para baixa em en e em pt-BR, e fechou ao escolher. A folha de pular
  da esteira abriu em pt-BR a 375 com "Pular Esteira em casa?", os quatro motivos, "Pular" e "Fazer a versão mínima: 10
  minutos de esteira", e fechou com Escape.

- [x] ✅ **Folha no iPhone SE com o Salvar alcançável (SL-T8)** (navegador, 375 × 667, en e pt-BR)
  No modo de distância a folha cabe sem rolar (Salvar em y 539 a 583, Cancelar em y 591 a 635). No modo de tempo e
  velocidade ela rola: em en, o Salvar fica em y 561 a 605 e o Cancelar aparece inteiro depois de rolar 22 px; em pt-BR
  com o aviso de duas linhas, rola 14 px. Nada fica cortado depois de rolar. A 390 × 844 os dois modos cabem sem rolar
  nos dois idiomas.

- [x] ✅ **Acessibilidade no navegador** (navegador)
  A folha se anuncia como "Log the Home treadmill session" sem registro e "Edit the Home treadmill log" / "Editar o
  registro de Esteira em casa" com registro. Os campos têm rótulo com a unidade por extenso ("Speed, in kilometres per
  hour", "Velocidade, em quilômetros por hora"), a alternância tem o nome de grupo "How to log" / "Forma de registrar" e
  o veredito tem `aria-live`.

- [ ] 🔒 **VoiceOver lendo a folha, a dica de faixa e a edição** (iPhone)
  O `accessibilityHint` com a faixa não aparece no DOM do navegador. A leitura de "Editar o registro de …", do rótulo
  com a unidade e da dica fica para o roteiro manual.

- [ ] 🔒 **Teclado `decimal-pad` com a vírgula da região e a folha subindo com o teclado** (iPhone, SL-P3)
  O navegador não abre teclado virtual. Fica no roteiro manual.

- [ ] 🔒 **A `0010` no SQLite nativo do Expo Go** (iPhone, SL-P2)
  Medido só no `expo-sqlite` do navegador. Fica no roteiro manual, depois do backup pedido no SL-P1.
