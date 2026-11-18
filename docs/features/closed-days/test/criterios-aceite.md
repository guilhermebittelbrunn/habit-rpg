# Critérios de Aceite (Checklist)

Legenda do status ao fim de cada critério: ✅ verificado e correto · ❌ falha · 🔒 só dá para verificar no iPhone.
O meio de verificação vem junto (unit, navegador ou manual). Datas da passada no navegador: hoje real 17/11/2026 =
Dia 36, ontem = Dia 35 (16/11), anteontem = Dia 34 (15/11).

- [x] **CD-C1. Quest removida na revisão sem "Concluir" no último dia da semana visto como ontem**
  No Dia 36, depois de salvar a revisão da semana 5 removendo uma quest, a Hoje em ontem (Dia 35) mostra essa quest
  em "A fazer" sem o check de concluir, e o toque longo não abre a folha de pular. As outras quests do Dia 35 seguem
  com "Concluir" e "Desfazer", porque ontem continua editável (CD-R1, CD-R5; spec `closed-days`, decisão do usuário
  de 2026-11-17).
  Status: ✅ unit (CD-R1, que cai sem `REVIEW_CLOSED_STATUSES`) e navegador (semente E, en 390 e 375, pt-BR 390 e
  375). "No smoking" sem botão "Complete"; toque longo de 1,2 s abriu a tela da quest em vez da folha de pular, e o
  mesmo gesto em "Read" abriu "Skip Read?"; "Drink water" em "Done" com "Undo completing Drink water"; "Read" com
  "Complete Read".

- [x] **CD-C2. Quest trocada e quest pausada seguem a mesma regra; água fechada sem + e −**
  A quest trocada por outra e a quest pausada também aparecem no Dia 35 sem check e sem pular por toque longo. A
  água removida sem conclusão mostra só a barra, sem os botões de quantidade. A pausa entra pela recomendação da
  spec, adotada por padrão (CD-D1).
  Status: ✅ unit (CD-R1 troca e pausa; CD-R2 água) e navegador: esteira pausada sem check e sem folha de pular (en
  e pt-BR); água removida na semente E com a água baixa nas semanas 4 e 5 aparece como "Beber água 0 de 2 L", sem
  "Adicionar 250 ml". A troca não foi percorrida no navegador; fica coberta só pelo teste do motor.

- [x] **CD-C3. Tela da quest fechada sem ações**
  Aberta no Dia 35 depois da revisão, a tela da quest removida ou pausada não tem rodapé (Concluir, Pular, Desfazer,
  Despular) e não mostra a linha "Só dá para mudar hoje e ontem.", porque o dia é ontem (CD-D5). O link do histórico
  continua funcionando.
  Status: ✅ navegador. "No smoking", "Home treadmill" e "Beber água" fechadas em ontem: só "Back" e o link de
  histórico na árvore de acessibilidade, sem a linha `readOnly`. O link abriu `/quest/no_smoking/history` com as
  semanas 1 a 5.

- [x] **CD-C4. O que foi feito antes da revisão continua contando**
  Com a quest concluída no Dia 35 antes da revisão, depois de removida ela aparece em "Feitas" sem "Desfazer". A taxa
  da semana 5 no histórico é a mesma de antes de salvar, e nenhuma conclusão ou XP dela some (CD-R3). O
  `status_since` gravado é o Dia 35.
  Status: ✅ unit (CD-R3) e navegador (semente F, pt-BR 390). Antes da revisão: FEITAS 23, TAXA 65%, SEQUÊNCIA 1,
  "Semana 5 · 7× · 1/7". Depois: os mesmos quatro valores; só saiu a linha "Semana 6 · em andamento", porque a quest
  deixou o plano. "Sem cigarro" em "Feitas" sem botão de desfazer; a conclusão de 16/11 continua no banco;
  `status_since` = `2026-11-16`.

- [x] **CD-C5. Revisão adiada não fecha nada**
  Com a revisão pendente e adiada, a quest que depois será removida continua com "Concluir" no Dia 35. A regra só vale
  depois que a revisão é salva (CD-R1).
  Status: ✅ unit (CD-R1, revisão adiada) e navegador: depois de "Not now"/"Agora não", o Dia 35 trouxe "Complete No
  smoking" / "Concluir Sem cigarro" e "Concluir Esteira em casa".

- [x] **CD-C6. Card da sessão num dia fechado**
  Na tela da esteira de anteontem, com um registro que atinge a meta e a quest não feita, o card mostra "Atingiu a
  meta do dia, mas o dia fechou sem conclusão" (en: "Reached the day's goal, but the day closed without completion")
  no lugar de "Atinge a meta do dia, mas a quest está a fazer", sem botão de registro, e a linha `readOnly` aparece.
  Status: ✅ navegador. Esteira ativa no Dia 34 (revisão adiada), pt-BR 375: card com "60 min a 8,0 km/h (≈ 8 km)" e
  o texto novo, sem "Editar registro", com "Só dá para mudar hoje e ontem." no fim. Esteira pausada no Dia 34, en 390
  e 375: o texto en e "You can only change today and yesterday.".

- [x] **CD-C7. Card da sessão da quest fechada em ontem**
  Na esteira pausada na revisão, aberta no Dia 35 com registro na meta e sem conclusão, o card mostra o mesmo texto de
  dia fechado e não oferece "Editar registro" (CD-D6).
  Status: ✅ navegador, en 390 e 375, pt-BR 390 e 375: texto de dia fechado, sem botão de registro e sem rodapé.

- [x] **CD-C8. Card da sessão em dia editável não muda**
  Em ontem, com a quest ativa, registro na meta e quest não feita, o card continua com "Atinge a meta do dia, mas a
  quest está a fazer" e o botão "Editar registro".
  Status: ✅ navegador, revisão adiada: en 390 ("Reaches the day's goal, but the quest is still to do", "Edit log",
  "Complete", "Skip") e pt-BR 375 ("Atinge a meta do dia, mas a quest está a fazer", "Editar registro").

- [x] **CD-C9. Motor recusa mudança na quest fechada**
  `planCompletion`, `planUndo`, `planAmountChange`, `planSessionLog` e o pular e despular da tela lançam
  `INVALID_PROGRESS_INPUT` com `details.field = "quest"` para a quest pausada ou removida, mesmo em ontem; em
  anteontem o erro sai com `field = "date"`. Se a revisão for salva com a Hoje aberta, o toque em "Concluir" mostra
  "Não deu para calcular o progresso com esses dados. Tente de novo." e não grava nada.
  Status: ✅ unit (CD-R2, 6 testes; 4 caem quando os planos voltam a `requireEditableDay`) e navegador, pt-BR 375: com
  a Hoje aberta em ontem, `status` de `no_smoking` mudou para `removed` no banco pelo mesmo `UPDATE` da revisão; o
  toque em "Concluir Sem cigarro" mostrou o alerta com o texto acima, e nenhuma conclusão nem XP de `no_smoking` foi
  gravado.

- [x] **CD-C10. Quest graduada na revisão continua como antes (provisório)**
  A quest que graduou na revisão da semana 5 continua editável no Dia 35, como antes desta entrega (CD-R4, pergunta
  CD-Q1).
  Status: ✅ unit (CD-R4). Não percorrido no navegador.

- [x] **CD-C11. Telas pequenas e idiomas**
  Os fluxos F1, F3 e F4 em 390 × 844 e 375 × 667, em pt-BR e en, sem corte no texto `metClosed` e sem botão sobreposto
  ao rodapé.
  Status: ✅ navegador. O texto ocupa 2 linhas (44 px) nas quatro combinações; `scrollWidth` igual a `clientWidth`
  (294 px em 375, 309 px em 390). Sem rodapé nas telas fechadas, então nada a sobrepor.

- [x] **CD-C12. Dia completo no último dia da semana revisada (medição para CD-Q5)**
  Com a quest removida ou pausada sem conclusão no Dia 35, concluir em ontem todas as quests que ainda aceitam
  conclusão não fecha o dia completo: sem bônus `full_day` e sem celebração. Com a quest removida já concluída no Dia
  35, o dia completo continua possível. É o comportamento atual do código; a decisão sobre ele é a pergunta CD-Q5.
  Status: ✅ medido. Unit: dois testes novos `CD-Q5` em `closedDays.test.ts`. Navegador: en 390, semente E depois de
  remover Sem cigarro e pausar a esteira, "Complete Read" em ontem deixou "To do (2)" e "Done (2)", e o `xp_ledger`
  ficou com uma linha só (`quest`, 25, 2026-11-16, `reading`), sem `full_day`. Repetido em pt-BR 375 com a água
  também removida: "A fazer (3)", "Feitas (1)", mesmo resultado.

- [ ] **CD-C13. Dica de acessibilidade do card fechado no VoiceOver**
  No iPhone, com o VoiceOver ligado, o card da quest fechada em ontem é lido com a dica de abrir (`today.quest.openHint`)
  e sem a ação de pular; o card de uma quest editável continua com a dica de abrir ou pular. O navegador não expõe
  `accessibilityHint`, então isso não foi medido.
  Status: 🔒 manual no iPhone (roteiro no `report.md`).
