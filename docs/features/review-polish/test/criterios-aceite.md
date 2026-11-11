# Critérios de Aceite (Checklist)

Feature `review-polish` (abertura da revisão, tela única com notas e decisões, folha de decisão). Status de cada item:
✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre parênteses, o instrumento. T1 a T11 são os
critérios do §8 do `analyze/plan.md`; E1 a E6 vêm da lista "Verificar no `/test`" do `review/review.md`; A1 é a
comparação com os artboards; U1 e U2 são testes Vitest; R1 e R2 são a regressão de Hoje e das celebrações; I1 a I6 são
o roteiro manual da P19 do `docs/PENDING.md`. Textos de tela aparecem entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web --clear` na 8081, subido por mim (a porta estava livre). Sessão `rp` do `agent-browser` com
perfil do Chrome em disco temporário, relógio deslocável por init script (`hrpgClockOffsetMs` no `localStorage`) e o
banco lido e alterado pelo console (`openDatabase()` achado em `__r.getModules()`), com cópia e restauração das tabelas
para repetir cenários. O plano veio do questionário respondido com a primeira opção: `water` (7×), `social_media` (7×),
`wake_on_time` (5×) e `steps` (6×), início em 2026-11-11. Conclusões fictícias inseridas no banco; as revisões foram
confirmadas pelo próprio app. Toques duplos feitos com eventos de ponteiro disparados no mesmo ponto da tela, com o
intervalo medido por `performance.now()`.

- [x] ✅ **T1. Abertura no Dia 8** (navegador, en, 390 × 844)
  Semana 1 com 20 de 25 dias feitos. A abertura mostrou a cena ao fundo, "WEEK 1 CLOSED" em laranja (`#FC6A00`),
  "Review time", "Two ratings per quest, both optional. They set the goals for week 2." e os tiles "QUESTS 4",
  "DONE 80%" e "DECISIONS 0", o zero na cor do texto (`#EEE4D1`). Abaixo de "Start the review" vieram "Not now" e o
  aviso "You can mark what you missed yesterday on Today and review by the end of the day.". "Not now" levou à Hoje
  com o lembrete "Week 1 review pending". A porcentagem bate com `ratePercent(20, 25)`.

- [x] ✅ **T2. Abertura no Dia 9** (navegador, en, 390 × 844)
  Mesma semana, sem revisão, um dia depois: a tela tem só os tiles e "Start the review", o único botão da página. Sem
  "Not now" e sem o aviso. O adiamento vale só no dia seguinte ao fim da semana (`pending.canDefer`).

- [x] ✅ **T3. Tela única** (navegador, en, 390 × 844)
  "Start the review" abriu `/review/result` com a faixa da cena no topo, "REVIEW · WEEK 1 OF 10", "Week closed",
  "Nov 11 to Nov 17", a frase das notas opcionais e os tiles "DONE 80%" e "BONUS +100". Cada uma das 4 quests tem um
  card com a faixa da cena, o nome, "7 OF 7 · 100%" (ou "0 OF 5 · 0%"), o resultado ("MOVES UP", "STEPS BACK"), as
  linhas "Now"/"Next week" e as duas escalas. As notas tocadas ficaram marcadas (`aria-checked`).

- [x] ✅ **T4. Decisão por taxa** (navegador, en, 390 × 844)
  `wake_on_time` com 0 de 5 na semana 1 e 1 de 5 (20%) na semana 2. Revisão da semana 2: a abertura mostrou
  "DECISIONS 1" em laranja; a revisão, "1 DECISION" e a linha "Wake up on time stayed below 25% for 2 weeks.". Tocar
  abriu a folha com a miniatura de 64 × 64 da cena da quest, "BELOW 25% FOR 2 WEEKS", "Pause", duas trocas ("Swap for
  Phone out of the bedroom", "Swap for Morning sunlight"), "Remove from the plan" em vermelho (`#D9534F`) e "Keep as
  is". "Pause" fechou a folha; a linha e o card passaram a mostrar "Your choice: Pause" e o card perdeu a linha "Next
  week". Depois de confirmar, a quest ficou `paused` no banco e a Hoje da semana 3 mostrou só "Social media limit" e
  "Walk" para concluir.

- [x] ✅ **T5. Decisão por gosto, ao vivo** (navegador, en, 390 × 844)
  `social_media` com gosto 2 na revisão da semana 1. Na semana 2, tocar "2" em "How much do you like this?" fez
  aparecer a linha "Social media limit got a liking of 2 or less for 2 weeks." e o rótulo passou a "2 DECISIONS". A
  folha mostrou só "Swap for Read", "Swap for Plan the day (3 priorities)" e "Keep as is". Com "Swap for Read" escolhida,
  trocar a nota para 3 tirou a linha ("1 DECISION") e o card voltou a "Next week: …" sem escolha. Voltar a nota para 2
  trouxe a escolha anterior de volta, visível como "Your choice: Swap for Read" (o 🟢 do `review.md`). A linha nova
  nasce fora da vista: ver O1 no relatório.

- [x] ✅ **T6. Fechar sem decidir** (navegador, en, 390 × 844)
  Com "Swap for Read" escolhida, Esc fechou a folha e a escolha continuou. Um clique real do mouse no véu (y = 60)
  também fechou sem mudar nada. "Keep as is" fechou e voltou a decisão para manter: a linha perdeu o "Your choice".

- [x] ✅ **T7. Troca tomada** (navegador, pt-BR, 390 × 844)
  Revisão da semana 3 com a sugestão "Flexões" e "Caminhar" com gosto 2 por duas semanas (a nota da semana 2 foi
  ajustada no banco). Com a sugestão aceita, a folha de "Caminhar" mostrou "Trocar por Flexões" com opacidade 0,5,
  `aria-disabled="true"` e "Já escolhida em outra troca ou na sugestão."; tocar nela não fechou a folha. "Trocar por
  Abdominais" seguiu livre. No sentido inverso, escolher a troca por Flexões antes deixou a sugestão com "Já escolhida
  numa troca." e "Aceitar" desabilitado.

- [x] ✅ **T8. Última semana** (navegador, en a 375 × 667 e pt-BR a 390 × 844)
  Revisões das semanas 4 a 9 confirmadas pelo app, sem conclusões, até o Dia 67. A abertura disse "This is the last week
  of the program." / "É a última semana do programa." e mostrou "DECISIONS 3". A revisão mostrou "REVIEW · WEEK 10 OF
  10", "Last week of the program. There is no next week.", bônus "—" na cor do texto com "Below 80%: no week bonus.". A
  folha de "Walk" e a de "Flexões" trouxeram só pausar, remover e manter, sem trocas. "Remover do plano" em Flexões
  gravou `removed` e a Hoje passou a "Programa concluído".

- [x] ✅ **T9. Salvando** (navegador, en, 390 × 844, `transaction` do banco atrasada em 4 s)
  Durante a gravação, as duas linhas de decisão tinham `aria-disabled="true"`, as 60 células das escalas também, e o
  "Confirm review" estava desabilitado mostrando o carregamento. Tocar numa linha não abriu a folha e tocar "3" na
  automaticidade de "Drink water" não mudou a nota (continuou em 8). Ao terminar, o app foi para `/today`.

- [x] ✅ **T10. Hábito formado continua** (navegador, en a 390 e pt-BR a 375)
  "Drink water" com automaticidade 8 nas semanas 1 e 2 e 100% nas duas: o card mostrou "GRADUATES" e "Moves to Formed
  habits. +200 XP". Depois de confirmar, a Hoje abriu "HABIT FORMED", depois "LEVEL UP" e só então o check-in. Em
  pt-BR: "HÁBITO FORMADO", "Beber água", "+200 XP".

- [x] ✅ **T11. Telas pequenas e idiomas** (navegador, 375 × 667, en e pt-BR)
  Abertura: os três tiles numa linha, 83 px cada, rótulos sem corte (`scrollWidth` igual a `clientWidth` em
  "CONCLUSÃO" e "DECISÕES"); a tela cabe sem rolar, com o aviso terminando em y = 635. Folha por taxa com 5 opções: cabe
  sem rolar nos dois idiomas, "Manter como está" em y 602 a 624, contêiner com 526 px de conteúdo e 526 de altura.
  Revisão: tiles de 142 px lado a lado, nenhuma largura acima de 375.

- [x] ✅ **E1. Toque duplo em "Começar a revisão"** (navegador, en, 390 × 844, Dia 9)
  O segundo toque caiu em "Confirm review" (y 788 a 832, sob o "Start" em 768 a 812) com 48, 104, 254, 403, 403 e 405
  ms de intervalo: uma navegação só para `/review/result` e nenhuma linha em `weekly_reviews`. Voltar levou à
  abertura. Um toque único em "Confirm review" mais de 0,5 s depois de abrir gravou as 4 linhas. Com 453 ms o segundo
  toque gravou a revisão sem notas: está fora da janela de 400 ms, como esperado (O2 no relatório).

- [x] ✅ **E2. Cor dos tiles** (navegador, cor calculada do valor)
  Decisões: `#EEE4D1` com 0 e `#FC6A00` com 1. Bônus: `#D9A43F` com "+100" e `#EEE4D1` com "—".

- [x] ✅ **E3. Voltar e entrar de novo** (navegador, en, 390 × 844)
  Semana 1: notas 8 e 4 em "Drink water" e 2 em "Social media limit", voltar à abertura e entrar de novo: as três
  notas continuaram marcadas. Semana 2: com "Pause" em "Wake up on time", a volta manteve as notas e "Your choice:
  Pause". A abertura mostrou "DECISIONS 1" enquanto a revisão tinha 2, como a D370 prevê.

- [x] ✅ **E4. pt-BR inteiro** (navegador, 390 × 844 e 375 × 667)
  Abertura, revisão, folha por taxa, folha por gosto, troca tomada, sugestão, última semana, "Hábito formado" e
  boas-vindas em pt-BR, sem texto em inglês. Datas "25 de nov. a 1 de dez." e "13 de jan. a 15 de jan."; plural
  "1 DECISÃO" e "2 DECISÕES" / "3 DECISÕES".

- [x] ✅ **E5. Boas-vindas: legenda e trava** (navegador, 390 × 844 e 375 × 667, en e pt-BR)
  A legenda fica abaixo do botão nos quatro casos: en 390 "Start" 724 a 768 e legenda 776 a 812; pt 390 "Começar"
  753 a 775 e legenda 794 a 812; pt 375 576 a 598 e 617 a 635; en 375 558 a 580 e 599 a 635. Toque duplo em "Start"
  com 42, 104, 252 e 404 ms: um `pushState /questions` por tentativa e nenhuma ida a `/settings`.

- [x] ✅ **E6. Nome longo na faixa** (navegador, en, 375 × 667, texto trocado no DOM)
  Com o nome real "Plan the day (3 priorities)" a faixa tem 72 px e o nome uma linha. Trocando o texto por um nome de
  três linhas, a faixa cresceu para 114 px e a linha "0 of 6 · 0%" ficou dentro dela (377 < 389).

- [x] ✅ **A1. Artboards** (texto do HTML de `ReviewIntro`, `WeeklyReview` e `LowQuest` contra a tela)
  A estrutura bate: cena, sobretítulo laranja, título, três tiles, botão e adiamento embaixo; decisões no topo da
  revisão; folha com miniatura, sobretítulo, opções e "Manter como está". As diferenças de texto e de bloco estão no
  relatório e todas vêm de decisões do plano (D369, D374, D375, D380, D381, D382, D386).

- [x] ✅ **U1. R224 no motor** (Vitest, `weeklyReview.test.ts`)
  Os 7 casos do bloco "decisões da revisão (R224)" passam. Mutação que inverte a ordem dos testes de taxa e gosto em
  `decisionPrompts` derrubou 2 casos; arquivo restaurado e conferido com `cmp`.

- [x] ✅ **U2. Textos das decisões** (Vitest, `src/i18n/__tests__/reviewTexts.test.ts`, novo)
  A linha e o sobretítulo da folha citam 25% e 2 semanas (`ASK_MAX_RATE`, `ASK_WEEKS`) e a nota 2 e 2 semanas
  (`SWAP_MAX_LIKING`, `SWAP_WEEKS`), em pt-BR e en; o rótulo do bloco usa o singular só para 1. Mutação que troca
  `{{percent}}` por `{{weeks}}` na linha em pt-BR derrubou só este teste (a paridade passou).

- [x] ✅ **R1. Hoje** (navegador, en e pt-BR)
  A Hoje abriu nos Dias 8, 9, 16 e 67 com o cabeçalho, as quests do dia e, no Dia 8 adiado, o lembrete da revisão.

- [x] ✅ **R2. Celebrações** (navegador)
  "Hábito formado", "Subiu de nível" e o check-in em sequência depois de confirmar, um de cada vez.

- [ ] 🔒 **I1. Cena da abertura atrás da barra de status** (iPhone, P19 passo 2)
  A cena de `plan_day` deve ir até o topo; texto e tiles legíveis; "Agora não" só no dia seguinte ao fim da semana.

- [ ] 🔒 **I2. Faixa da revisão atrás da barra de status** (iPhone, P19 passo 3)
  A faixa do topo fica atrás da barra sem cobrir o título; as faixas dos cards mostram a cena certa.

- [ ] 🔒 **I3. Folha no `Modal` nativo** (iPhone, P19 passo 4)
  Tocar na linha da decisão abre a folha subindo de baixo.

- [ ] 🔒 **I4. VoiceOver** (iPhone, P19 passo 4)
  A linha é lida como botão ("Decidir sobre …"), cada opção como rádio com o subtítulo; o gesto de escape fecha a
  folha.

- [ ] 🔒 **I5. Reduzir movimento** (iPhone, P19 passo 5)
  Com a preferência ligada, a folha aparece sem subir.

- [ ] 🔒 **I6. Toque duplo no iPhone** (iPhone, P19 passo 6)
  Dois toques rápidos em "Começar a revisão" abrem a revisão e não gravam nada.
