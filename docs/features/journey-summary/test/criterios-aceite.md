# Critérios de Aceite (Checklist)

Feature `journey-summary`. Status: ✅ verificado e correto, ❌ falha, 🔒 só no iPhone (não verificado). Entre
parênteses, o instrumento. T1 a T13 vêm da §10 do `analyze/plan.md`; V1 a V5 são itens do "Verificar no `/test`" do
`review/review.md`; I1 a I3 são o roteiro manual. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, sessão `qa5` do `agent-browser`, relógio por init script (deslocamento em
`localStorage`), banco lido pelo console. Hoje real no navegador: quarta, 2026-11-11.

- [x] ✅ **T1. Primeiro uso até o resumo** (navegador, en, 390)
  "Your journey", "Day 1 · Wed, Nov 11", "Day 66 · Fri, Jan 15" (hoje + 65). Quinze opções, de "Today" a "25 Wed", a
  primeira marcada, e o botão "Start today".

- [x] ✅ **T2. Trocar a data** (navegador + banco)
  A 5ª opção mudou na hora para "Day 1 · Sun, Nov 15", "Day 66 · Tue, Jan 19", colunas da semana 1 a partir de "S M T
  W…" e o botão "Start on Sun, Nov 15". A tabela `programs` continuou vazia.

- [x] ✅ **T3. Bloco de foco só em dia útil** (navegador)
  Com "Focus block (Pomodoro)" trocado na revisão: início no sábado 14 e na segunda 16 dá "Monday, Tuesday, Wednesday,
  Thursday, Friday"; início na quarta 25 dá "Wednesday, Thursday, Friday, Monday, Tuesday".

- [x] ✅ **T4. Limites da janela** (navegador)
  Nenhuma opção antes de hoje; a última é hoje + 14 ("25 Wed"); não existe a 16ª.

- [x] ✅ **T5. Voltar ao plano** (navegador)
  Com 25 de novembro escolhido, "voltar" do navegador, troca de "Read" por "Focus block (Pomodoro)" e "Continue": a
  data continuou marcada e a semana 1 passou a mostrar o bloco de foco.

- [x] ✅ **T6. Confirmar com início futuro** (navegador, en)
  Início no sábado 14: contrato, lembretes ("Not now") e Hoje com "Starts in 3 days", "Day 1 on Sat, Nov 14, Day 66 on
  Mon, Jan 18. Until then, nothing counts toward streak, XP or review.", "DAY 1 QUESTS" com Beber água, streak "0", sem
  botão de energia e "Previous day" desabilitado. Quinta e sexta mostram "This day is outside the program." e "No quests
  on this day."; sábado mostra "Day 1 / 66" e "Planned. The weekly review may change this day.".

- [x] ✅ **T7. Toque repetido em "Começar"** (navegador + banco)
  Dois `click()` seguidos gravaram um programa só. Numa das três tentativas a navegação terminou em `/questions`
  em vez de `/contract`; nas outras duas, com o mesmo toque duplo e com volta pelo histórico, foi para o contrato.
  Detalhe no relatório: a hipótese mais provável é um clique da ferramenta num botão de tela escondida da pilha.

- [x] ✅ **T8. Hoje no Dia 1** (navegador, relógio)
  Relógio em 2026-11-14: a Hoje abre em "Dia 1 / 66" com o plano da semana 1. O check ativo foi visto no Dia 7 do
  mesmo programa, com "Concluir" nas três quests.

- [x] ✅ **T9. Virada de dia no resumo** (navegador, relógio)
  Relógio às 23:59:39 no resumo, última opção (25 de novembro) marcada. Às 00:00:35, sem recarregar, a primeira opção
  passou a "Começar hoje, quinta-feira, 12 de novembro" e a última a 26 de novembro; a escolhida continuou 25. O
  `if-then`, aberto pelo histórico, mostrou os mesmos dias da semana 1 que o resumo. Confirmar gravou `start_date`
  2026-11-25 e `end_date` 2027-01-29.

- [ ] 🔒 **T10. Fuso** (iPhone)
  O `agent-browser` não emula fuso horário. No iPhone, trocar o fuso para um em que já é amanhã e conferir que "Hoje" é
  o dia local e que o Dia 66 é esse dia + 65.

- [x] ✅ **T11. Refazer com programa em andamento** (navegador, pt-BR, 375)
  Programa no Dia 7 com 145 XP; Ajustes → Refazer → resumo com início no domingo 22 → contrato → Hoje com "Começa em 2
  dias" e o cabeçalho ainda em "145 XP".

- [x] ✅ **T12. Insight antes do Dia 1** (navegador)
  Radar "Day 1 / Today / Day 66 (projection)" com a projeção tracejada e o rótulo "Chart of the 5 attributes…"; na
  constância, "Rates show up after the first day of the program." Nada quebrou.

- [x] ✅ **T13. Idiomas e leitor de tela** (navegador)
  Opções como `radio` com a data por extenso: "Start on Thursday, November 12, 2026" e "Começar em sábado, 21 de
  novembro de 2026". Rótulos curtos "12 Thu" em en e "sáb., 21" em pt-BR. Cada linha da semana 1 é um `group` com os
  dias; o radar tem `image` com os valores do Dia 1 e do Dia 66.

- [x] ✅ **V1. Detalhe da quest pela lista do Dia 1** (navegador)
  Tocar em Beber água antes do início abre `/quest/water?date=2026-11-14` sem erro, com "You can only change today and
  yesterday." e sem botão de concluir.

- [x] ✅ **V2. Perfil antes do Dia 1** (navegador)
  "DAY 1/66", streak 0, nível 1.

- [x] ✅ **V3. Opção escolhida no fim da fileira fica visível ao voltar** (navegador, pt-BR, 390 e 375; rodada 2)
  Rodada 1: com hoje + 14 escolhido, ao voltar ao resumo a opção marcada ficava em x 1252 numa janela de 390. Rodada 2,
  depois da correção: resumo → "Começar em quarta-feira, 25 de novembro" → voltar do navegador até a revisão do plano →
  "Continuar". A opção marcada aparece sem rolar, de x 266 a 359 em 390 × 844 e de x 251 a 344 em 375 × 667
  (`scrollWidth` 375). Tocar em 23 de novembro, visível na tela, não fez a fileira pular: 23, 24 e 25 ficaram em x 75,
  176 e 267 (antes 75, 174 e 266). As 15 opções seguem como `radio` dentro do `radiogroup "Quando começar"`.

- [x] ✅ **V4. Aviso da Hoje sem ponto duplo** (navegador, pt-BR e en; rodada 2)
  Rodada 1: "… Dia 66 em ter., 26 de jan.. Até lá …". Rodada 2, com início em 22 de novembro: "Vai do Dia 1 (dom., 22
  de nov.) ao Dia 66 (ter., 26 de jan.). Até lá, nada conta para sequência, XP ou revisão." e, em en, "Runs from Day 1
  (Sun, Nov 22) to Day 66 (Tue, Jan 26). Until then, nothing counts toward streak, XP or review.". Nenhum ".." no texto
  da página nos dois idiomas.

- [x] ✅ **V5. iPhone SE** (navegador, 375, en e pt-BR)
  Resumo com `scrollWidth` 375 nos dois idiomas; linhas da semana 1 de x 33 a 327.

- [ ] 🔒 **I1. VoiceOver lê as datas** (iPhone)
  As duas datas do topo e as opções do seletor lidas por extenso.

- [ ] 🔒 **I2. Lembrete só a partir do Dia 1** (iPhone)
  Com início futuro, nenhuma notificação antes do Dia 1.

- [ ] 🔒 **I3. Meia-noite real com o app aberto** (iPhone)
  A virada foi feita com relógio deslocado; no aparelho, deixar o resumo aberto na virada.
