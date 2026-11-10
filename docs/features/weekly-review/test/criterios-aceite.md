# Critérios de Aceite (Checklist)

Feature `weekly-review` (F4, revisão semanal). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 só dá
para verificar no iPhone. Entre parênteses, o instrumento usado. T1 a T25 são os critérios da §10.0 do
`analyze/plan.md`; E1 a E11 vêm da lista "Verificar no `/test`" do `review/review.md` e do que a passada no
navegador mostrou; I1 a I5 são o roteiro manual do iPhone (P7). As regras R165 a R172 são as da §7 do plano.
Textos de tela aparecem entre aspas, exatamente como o app mostrou.

Sessão `f4` do `agent-browser`, programa criado pelo questionário (A2 Saúde + Carreira, Força, Iniciante, Sem
tempo, sem limitações, sem equipamento, Concentração, Redes sociais, sono OK, Acordar mais cedo, 6 a 7 h, 30
min, Manhã, Acordar + Café da manhã). O plano saiu com Beber água (7×), Limite de redes sociais (7×), Acordar no
horário (5×, 06:50) e Ler (4×). Para ver o acordar andar, o alvo da quest foi baixado para 06:20 no banco
(`quests_state.goal.target = 380`); o questionário tinha gravado início e alvo iguais. Cada cenário partiu do
mesmo estado: datas recuadas, conclusões semeadas depois do último recuo e a página recarregada com `reload`.

Duas rodadas. A primeira achou D1 a D4 (T10, T24, E6 e E7 em ❌). O revisor corrigiu os quatro; a segunda rodada,
numa sessão nova `f4r` com o mesmo perfil, re-mediu esses pontos e repassou T8 a T12 e T16. Os itens abaixo trazem
o estado final.

- [x] ✅ **T1. Dia 7 abre a Hoje normal (R165)** (navegador)
  Com o programa recuado 6 dias, a Hoje mostra "Today · Tue, Nov 10 · Day 7" e nenhum texto de revisão: nem
  redireção, nem lembrete. A semana 1 ainda não terminou, então `pendingReview` devolve `null`.

- [x] ✅ **T2. Dia 8 abre a revisão da semana 1** (navegador)
  Abrir a Hoje no Dia 8 cai em `/review` com "Week 1 review", "Nov 3 to Nov 9" (Dia 1 ao Dia 7), o parágrafo das
  notas opcionais, "Not now" e um card por quest ativa com "X of Y done (Z%)" e as duas escalas (1 a 10 e 1 a 5),
  com "See result" no rodapé fixo. Num cenário com Ajustar o ambiente no plano, o card dela aparece sem escalas,
  com "Só na semana 1. Sai do plano depois desta revisão." (E8).

- [x] ✅ **T3. "Agora não" e lembrete na Hoje (R167, D139)** (navegador + banco)
  "Not now" leva à Hoje com "Week 1 review pending", "You can review it until the end of today." e "Review now"
  entre o navegador de dias e o check-in. Com a água de ontem apagada no banco, abrir Ontem, concluir Beber água e
  tocar "Review now" mostrou "7 of 7 done (100%)": a taxa sobe com a conclusão feita depois do adiamento.
  Recarregar a página depois de "Not now" abre `/review` de novo, porque o adiamento vive só na sessão.

- [x] ✅ **T4. Dia 9 sem "Agora não" (R167)** (navegador)
  No Dia 9 a revisão da semana 1 abre sem "Not now" e sem o texto de marcar ontem. Medido duas vezes: recuando as
  datas e pela virada da meia-noite com a Hoje aberta depois de "Not now" (E1).

- [x] ✅ **T5. Avança (R103, R169)** (navegador)
  Com 100% na semana 1: Beber água "Moves up", "Now: minimal version (One glass of water) · 7× per week", "Next
  week: minimal version (One glass of water) · 7× per week" e "The goal starts rising in week 4 of the quest.".
  O acordar mostra "Now: at 06:50 · 5× per week" e "Next week: at 06:35 · 5× per week" (15 minutos, sono
  medido de 7,42 h no `typical`). Com início e alvo iguais em 06:50, o card diz "Already at the goal.".

- [x] ✅ **T6. Mantém (R104)** (navegador)
  Limite de redes sociais com 5 de 7 (71%): "Holds", mesma meta e mesma frequência nas duas linhas e nenhuma
  explicação de avanço. A porcentagem é arredondada para baixo (R170).

- [x] ✅ **T7. Recua (R105)** (navegador + banco)
  Ler com 1 de 4 (25%): "Steps back", de "4× per week" para "3× per week"; `plan_weeks` da semana 2 gravou
  `frequency 3` e `days [1,4,6]`. Com 0 de 2, a próxima semana fica em "1× per week" (o mínimo).

- [x] ✅ **T8. Gradua (R101, R122)** (navegador + banco)
  Dia 22 com a semana 2 em `weekly_reviews` (água 7 de 7, automaticidade 9) e a semana 3 com 100%. Sem nota na
  tela, a água "Moves up"; com automaticidade 8, "Graduates" e "Moves to Formed habits. +200 XP". Depois de
  confirmar, `quests_state.status = 'graduated'` e o `xp_ledger` tem `graduation` 200 e `week` 100. O cabeçalho
  da Hoje foi para "Level 2", "140/200 XP".

- [x] ✅ **T9. Pergunta com pausar, remover e trocar (R106, R168)** (navegador + banco)
  Ler com 0 de 4 na semana 2 e 0% na semana 3: "Steps back" e "Below 25% for 2 weeks. What should happen to this
  quest?" com "Keep" marcado, "Pause", "Remove", "Swap for Plan the day (3 priorities)" e "Swap for Prepare for
  tomorrow". "Pause" e confirmar: `status = 'paused'`, `status_since` no último dia da semana 3, e Ler some da
  Hoje e de Amanhã na semana 4.

- [x] ✅ **T10. Sugestão (R111, R112)** (navegador + banco)
  O card "New quest suggestion" aparece com "Skip" marcado, com o motivo certo ("2 weeks above 95%." sem nota e "A
  quest graduated and opened a slot." depois da graduação), e não aparece na revisão da semana 1. Quest sem versão
  mínima: Caminhar mostra "Starts with: 8,913 steps · 6× per week" ("Começa com: 8.913 passos · 6× por semana");
  aceitar grava `steps` com `origin = 'suggestion'`, `goal 8913`, `frequency 6`, e a Hoje pede "Goal: 8,913
  steps". Quest com versão mínima (com `steps` fora do programa): Push-ups mostra "Starts with: minimal version (1
  push-up) · 1× per week"; aceitar e abrir o Dia 24 mostra "Minimal version: 1 push-up" e "Week 1 of 3 on the
  minimal version". Na rodada 1 o card prometia versão mínima para Caminhar (D2, corrigido).

- [x] ✅ **T11. Troca por gosto (R108, R171)** (navegador + banco)
  Gosto 2 na semana anterior e gosto 1 na tela: "Low liking for 2 weeks. Want to swap?" com duas alternativas.
  Escolher "Plan the day" deixa o mesmo chip da outra quest como "· already chosen" e desabilitado. Confirmar com
  a troca por Focus block grava `focus_block` com `origin = 'swap'` e Limite de redes sociais `removed`.

- [x] ✅ **T12. Revisão pulada (R110, D123)** (navegador + banco)
  Confirmar sem tocar em nenhuma escala grava as 4 linhas de `weekly_reviews` com `automaticity` e `liking`
  `NULL`. A água com 100% avança e nenhuma quest gradua.

- [x] ✅ **T13. Semanas sem revisão (R166)** (navegador + banco)
  Dia 22 sem nenhuma revisão: "Week 3 review", "Nov 3 to Nov 9" (Dia 15 ao Dia 21) com os itens da semana 1.
  Depois de confirmar, `plan_weeks` tem as semanas 1 e 4 (início 2026-11-10), `weekly_reviews` só a 3 e o
  `xp_ledger` um `week` da semana 3.

- [x] ✅ **T14. Sem quest ativa (D119)** (navegador)
  No Dia 8 com todas as quests `removed` desde ontem, a Hoje abre sem redirecionar e sem lembrete ("No quests on
  this day."). Abrir `/review` direto nesse estado volta para `/today`.

- [x] ✅ **T15. Hoje com o plano novo (D144)** (navegador + banco)
  Depois de confirmar a semana 1 com 82%, a Hoje volta no Dia 8 com "100/160 XP" e "Week 2 of 3 on the minimal
  version". "Next day" mostra o acordar com "Goal: at 06:35" e Ler na frequência nova. A revisão não aparece de
  novo.

- [x] ✅ **T16. Toque repetido** (navegador + banco)
  Dois `click()` seguidos no "Confirm review" pelo DOM: 4 linhas em `weekly_reviews` (uma por quest), uma linha da
  semana 2 em `plan_weeks`, um `week` de 100 em `xp_ledger` e nenhum erro na tela.

- [x] ✅ **T17. Erro de gravação (D136)** (navegador + banco)
  Com o trigger `f4_fail` em `plan_weeks`, "Confirm review" mostra "Couldn't save. Try again." acima do botão e a
  tela continua. As contagens de `weekly_reviews` (0), `plan_weeks` (1), `quests_state` (4, todas `active`) e
  `xp_ledger` (0) não mudaram. Com um trigger em `xp_ledger` (a última escrita da transação) e semana de 82%, o
  resultado foi o mesmo, o que prova que a semana 2 já inserida também foi desfeita (E4).

- [x] ✅ **T18. Erro de leitura (D137)** (navegador)
  Com `weekly_reviews` renomeada, a Hoje mostra "Something went wrong." e "Try again"; com a tabela de volta,
  "Try again" leva à revisão pendente. Com `profiles` renomeada, a revisão mostra "Something went wrong.", "Try
  again" e "Go to Today"; "Go to Today" para na Hoje com o lembrete e não volta para a revisão, também no Dia 9
  (sem `canDefer`).

- [x] ✅ **T19. Sono curto (R107, R172)** (navegador)
  Servidor com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=shortSleep`: sono da semana 5,42 h, o acordar com 100% "Moves
  up", "Now: at 06:50", "Next week: at 06:50" e "Measured sleep was under 7 h this week, so the time stays where
  it is.". No `typical` (7,42 h) ele vai para 06:35.

- [x] ✅ **T20. Virada da semana com o app aberto** (navegador)
  Dia 7 com a Hoje aberta e o relógio da página levado a 23:59:45: às 00:00:10 a Hoje passou para "Wed, Nov 11"
  e foi para "Week 1 review", com "Not now".

- [x] ✅ **T21. Última semana (D143)** (navegador + banco)
  Dia 67: "Week 10 review", "Nov 7 to Nov 9" (Dias 64 a 66) e "Not now". O resultado diz "Last week of the
  program. There is no next week.", nenhum card tem "Next week" e não há sugestão nem troca. Confirmar leva à
  Hoje com "Program complete" e "The 66 days are over…"; `plan_weeks` não ganha semana 11. No Dia 68 a revisão
  abre sem "Not now".

- [x] ✅ **T22. Voltar entre etapas (D124, D125)** (navegador)
  Dar notas, "See result" e voltar: as notas continuam marcadas. Subir a automaticidade da água para 8 muda o
  card para "Graduates" e a sugestão passa a dar o motivo da graduação. As notas também sobrevivem a "Not now" e
  "Review now" na mesma sessão.

- [x] ✅ **T23. Rotas sem estado** (navegador)
  Carregar `/review/result` direto cai em `/review` ("Week 1 review"). Carregar `/review` sem revisão pendente
  cai em `/today`.

- [x] ✅ **T24. Telas pequenas (375 × 667)** (navegador)
  As escalas ficam em 2 linhas de 5, com alvos de 55 × 44 ou mais; o último card da tela de notas termina em 539,
  acima do rodapé (611) quando a lista está no fim; `scrollWidth` 375. O chip "Trocar por Planejar o dia (3
  prioridades) · já escolhida" quebra em 2 linhas dentro do grupo: 309 × 62 em 375 e 324 × 62 em 390 (pt-BR);
  "Swap for Plan the day (3 priorities) · already chosen", 309 × 62 em 375 e 324 × 62 em 390 (en). Os outros chips
  da revisão ficam em uma linha com 44 de altura. Na rodada 1 o chip saía cortado do card (D1, corrigido).

- [x] ✅ **T25. Idiomas** (navegador)
  Notas, resultado, lembrete e Hoje percorridos em pt-BR e en, sem chave crua nem texto do outro idioma. Datas no
  formato do idioma ("3 de nov. a 9 de nov.", "Nov 3 to Nov 9"), plural da frequência ("1× por semana", "1× per
  week", "3× per week"), porcentagem e XP ("+100 XP pela semana").

- [x] ✅ **E1. A Hoje entrega para a revisão uma vez só (D121)** (navegador)
  Um `MutationObserver` registrou a ida da aba Insight para a Hoje: `/today` sem conteúdo e depois `/review`, sem o
  quadro da Hoje no meio. Na virada da meia-noite, a sequência foi "Today Wed, Nov 11", tela vazia e "Week 1
  review". O voltar do navegador em `/review` saiu da página do app em vez de mostrar a Hoje. O carregamento a
  frio (recarregar a página) só foi medido pelo destino final, porque esta versão do `agent-browser` não aceita
  script de inicialização numa sessão aberta.

- [x] ✅ **E2. Erro no resultado e "Ir para Hoje" (correção da revisão)** (navegador)
  Com `/review/result` aberto no Dia 9, `setNote("water", "liking", 9)` no store mostrou "We couldn't work out your
  progress from this data. Try again." com "Try again" e "Go to Today". "Go to Today" parou na Hoje com o
  lembrete, sem voltar para a revisão.

- [x] ✅ **E3. Adiamento por erro dura a sessão (decisão em aberto 1)** (navegador)
  Depois do "Go to Today" no erro de leitura, restaurar `profiles` não tira o lembrete: trocar de aba e voltar
  mantém a Hoje com "Week 1 review pending". "Review now" abre a revisão normalmente e recarregar a página volta a
  exigir a revisão. É o comportamento que a revisão descreveu.

- [x] ✅ **E4. A transação desfaz tudo** (navegador + banco)
  Ver T17. As duas falhas simuladas (em `plan_weeks` e em `xp_ledger`) deixaram as quatro tabelas como estavam.

- [x] ✅ **E5. Escolha já tomada e escolha descartada (R171)** (navegador)
  Com Limite de redes sociais trocando por Plan the day, o chip igual de Ler fica "· already chosen" e
  desabilitado. Subir o gosto de redes para 4 tira as escolhas desse card e libera o chip em Ler; confirmar não deu
  `INVALID_PROGRESS_INPUT`. Voltar o gosto para 1 traz a troca antiga marcada de novo, porque o store guarda a
  decisão (ver Observações do relatório).

- [x] ✅ **E6. "Próxima semana" de uma quest pausada, removida ou trocada (decisão em aberto 2)** (navegador)
  Em Ler, "Pause", "Remove" e "Swap for Prepare for tomorrow" tiram "Next week" do card; "Keep" traz de volta
  "Next week: 5 pages · 3× per week". Com a troca marcada em redes, o card fica só com "Now". Subir o gosto de redes
  para 4 descarta a troca e "Next week: up to 240 min · 7× per week" volta. Com Ler trocando para Plan the day e
  redes tomando a mesma alternativa depois (redes vem antes no plano), Ler volta para "Keep" e mostra "Next week" de
  novo. Na rodada 1 a linha ficava com qualquer escolha (D4, corrigido).

- [x] ✅ **E7. Explicação do avanço na saída da versão mínima (R169)** (navegador + motor)
  Na semana 3 da quest com 100%, redes mostra "Now: minimal version (Stay within today's limit)" e "Next week: up to
  240 min · 7× per week", sem "The goal starts rising in week 4 of the quest.". Na semana 1 a frase continua nos três
  cards que ficam na versão mínima. Na rodada 1 a frase aparecia também na semana 3 (D3, corrigido).

- [x] ✅ **E8. Card de quest concluída (Ajustar o ambiente)** (navegador)
  Com Ajustar o ambiente no plano da semana 1, a tela de notas mostra "1 de 1 feitas (100%)" e o aviso, sem
  escalas; o resultado mostra "Concluída" sem "Agora" nem "Próxima semana".

- [x] ✅ **E9. Sem dados de sono (D133)** (navegador)
  Com `noSleep`, `noData` e `denied`, o sono da semana chega como `null`, a revisão abre e o acordar com 100% vai
  de 06:50 para 06:35 sem explicação.

- [x] ✅ **E11. Chip compartilhado nos outros usos (rodada 2)** (navegador)
  O `Chip` mudou para todos os usos. Medidos em uma linha e 44 de altura real: momento da âncora no plano se-então
  ("Use Waking up" 110 × 44, "Use Breakfast" 101 × 44; en, 390), idioma nos Ajustes (191 × 44 e 112 × 44 em pt-BR a
  375; 188 × 44 e 114 × 44 em en a 390), energia na Hoje (72, 85 e 62 × 44 em pt-BR a 375) e motivo do pulo (115,
  142, 132 e 126 × 44 em pt-BR a 375; 89, 144, 132 e 126 × 44 em en a 390). `scrollWidth` igual à largura em todas.
  A âncora não foi medida em pt-BR nem a 375, porque isso pediria outro questionário; os rótulos dela são os mais
  curtos dos seis usos.

- [x] ✅ **E10. Limites do adiamento no fim do programa (R165, R167)** (unit)
  No Dia 64 a semana 9 pode ser adiada; no Dia 66 ainda é ela a pendente, sem adiar. Depois de revisar a semana 10,
  nada fica pendente no Dia 67 nem no Dia 100. Testes novos em `weeklyReview.test.ts`.

- [ ] 🔒 **I1. Escalas e chips com o dedo** (manual, P7)
  No Expo Go, tocar as escalas de 1 a 10 e de 1 a 5 e os chips de troca com o dedo, inclusive no último card, que
  precisa rolar acima do rodapé fixo. Tocar duas vezes rápido em "Confirmar revisão" grava uma vez só.

- [ ] 🔒 **I2. Rodapé fixo e safe area** (manual, P7)
  O botão do rodapé não fica sob o indicador de início nem a Dynamic Island, e o último card não fica escondido
  atrás dele.

- [ ] 🔒 **I3. Gesto de voltar do iOS** (manual, P7)
  Deslizar da borda no resultado volta às notas com as notas marcadas; na tela de notas o gesto não leva à Hoje.

- [ ] 🔒 **I4. Datas e plural no Hermes** (manual, P7)
  "3 de nov. a 9 de nov." e "1× por semana" em pt-BR, "Nov 3 to Nov 9" e "1× per week" em en, no aparelho.

- [ ] 🔒 **I5. Revisão ao voltar do segundo plano** (manual, P7)
  Deixar o app em segundo plano no Dia 7 e abrir no Dia 8: a revisão da semana 1 aparece antes da Hoje
  (`AppState` muda o dia em `useCurrentDate`).
