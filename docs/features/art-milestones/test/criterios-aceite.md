# Critérios de Aceite (Checklist)

Feature `art-milestones` (medalhas de streak e cenas das fases). Status: ✅ verificado e correto, ❌ falha, 🔒 só dá
para verificar no iPhone. Entre parênteses, o instrumento. AM-T1 a AM-T13 vêm da seção 10 do `analyze/plan.md`; V1 a
V10 são os itens do "Verificar no `/test`" do `review/review.md`. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm exec expo start --web --port 8091`, sessão `am` do `agent-browser` com perfil em disco temporário
e relógio deslocado por init script (`hrpgClockOffsetMs` no `localStorage`, ao meio-dia do dia escolhido). Programa
criado pelo questionário em 13/11/2026 (Dia 1) com `water`, `social_media`, `wake_on_time`, `in_bed_on_time` e
`meditate`, contrato de 14 dias assinado na tela. Para chegar ao Dia 14, o console inseriu 65 conclusões fictícias
(as cinco quests nos Dias 1 a 13); o 14º dia foi fechado pela tela. As revisões das semanas 1, 2, 3, 6 e 10 foram
feitas pela tela. O fallback sem arte foi produzido trocando entradas do `EXTRA_ART` por `null` na memória da página,
sem editar arquivo (detalhes no `report.md`).

- [x] ✅ **AM-T1 / V1. Medalha do contrato de 14 na tela do marco** (navegador, en 390 × 844, pt-BR e en 375 × 667)
  Ao concluir a última quest do Dia 14, a fila mostrou "Day complete", depois "Level 3" e por último o modal "Days-in-a-row
  milestone" com a arte `streak_14`. A 390 a medalha tem 200 × 200 pt em x 95 (centrada numa largura de 390), e o "14"
  fica 4 pt abaixo dela, em Unbounded 36 px, cor `rgb(217, 164, 63)` (`colors.gold`). O fundo do modal é liso
  (`rgb(12, 10, 8)`): nenhuma cena `celebration` e nenhum brilho no DOM. Eyebrow, título "14 days in a row", pílulas 7
  e 14 marcadas e o tile "BONUS +100 XP" seguem como antes. A medalha está dentro de um nó `aria-hidden`.

- [x] ✅ **AM-T2. Medalha do contrato de 7** (navegador, en 390 × 844)
  Com o contrato trocado para 7 pelo console e o Dia 7 fechado pela tela, o modal mostrou `streak_7` com 200 × 200 pt e
  o "7" abaixo, no mesmo dourado. O livro de XP ganhou `streak_milestone` com `streak_days = 7`, porque o 7 ainda não
  estava entre os marcos pagos do programa (regra `dayBonusXp`).

- [x] ✅ **AM-T3 / V2. Marco sem a arte** (navegador, en 375 × 667)
  Com `streak_14` em `null` no registro, o modal voltou ao visual anterior: chama vetorial dourada com o "14" por cima,
  brilho radial e a cena `celebration` cobrindo a tela inteira (375 × 667). Textos, pílulas e bônus iguais.

- [x] ✅ **AM-T4 / V3. Perfil com o contrato cumprido** (navegador, en 390 e 375, pt-BR 375)
  Depois do marco, o Perfil mostra um card entre os tiles (Streak, Day, Done) e o card dos pilares, com a medalha
  `streak_14` de 56 × 56 pt à esquerda, "Contract kept" e "14 days in a row" (pt-BR: "Contrato cumprido" e "14 dias
  seguidos"). Com `streak_14` em `null`, o mesmo espaço de 56 pt mostra a chama vetorial de 28 pt, também escondida do
  leitor de tela. No Dia 21, com a sequência zerada, a linha continua: o contrato foi cumprido e o bônus segue no livro
  (AM-R1).

- [x] ✅ **AM-T5 / V3. Perfil sem contrato cumprido** (navegador + banco, en 390)
  Três casos sem a linha: contrato 14 com sequência de 13 (antes de fechar o Dia 14); contrato 30 com sequência de 7 e
  marcos de 7 e 14 no livro; e programa sem contrato (`streak_contract = NULL`) com esses mesmos dois marcos no livro.
  A receita do `review.md` pedia sequência de 10 com contrato 30; o caso medido (7) cobre a mesma regra.

- [ ] 🔒 **V4. Leitura da linha do Perfil pelo leitor de tela** (navegador; VoiceOver no iPhone)
  No DOM, o `View` da linha tem `aria-label="14-day streak contract kept"` (pt-BR: "Contrato de 14 dias seguidos
  cumprido") e a medalha fica dentro de um nó `aria-hidden="true"`, então a imagem não aparece na árvore. A árvore de
  acessibilidade do Chrome, porém, mostra um `generic` sem nome com os dois textos soltos ("Contract kept" e "14 days in
  a row"). O `StatTile` da mesma tela usa o mesmo padrão (`accessible` + `accessibilityLabel`, sem papel) e aparece com
  nome ("Streak: 14 days"); a diferença não foi explicada. Fica como limitação do web, e a leitura de uma frase só fica
  para o VoiceOver (AM-P1).

- [x] ✅ **AM-T6 / V5. Desfazer o marco** (navegador + banco, en 390)
  Desfazer "In bed on time" no Dia 14 tirou do livro as entradas `full_day` e `streak_milestone`. O tile voltou para
  "Streak: 13 days" e o card do contrato sumiu do Perfil. Concluir de novo devolveu as duas entradas e a linha.

- [x] ✅ **AM-T7. Construção com `phase_building`** (navegador, en 390 × 844, pt-BR 375 × 667)
  No Dia 22, depois da revisão da semana 3, o modal "Building" / "Construção" usa `phase_building` de fundo, escondida do
  leitor de tela. O rosto do personagem fica inteiro acima de "DAY 22 · PHASE 2 OF 3" (texto em y 518 a 390 e em y 341 a
  375). O centro visível da arte fica em x 0,535 a 390 e 0,53 a 375, perto do foco 0,55.

- [x] ✅ **AM-T8. Consolidação com `phase_building`** (navegador, en 390 × 844)
  No Dia 45, depois da revisão da semana 6, o modal "Consolidation" usa `phase_building`, porque `phase_consolidation`
  está em `null`. O texto começa em y 562, abaixo do rosto.

- [ ] ❌ **AM-T9 / V6. Fim do ciclo com `cycle_end` e o rosto visível** (navegador, pt-BR 375 × 667, en 390 × 844)
  A arte certa aparece: no Dia 67, depois da revisão da semana 10, `/cycle-end` tem `cycle_end` de fundo, escondida do
  leitor de tela. O rosto, porém, fica atrás do texto nos dois tamanhos. Na arte, o rosto ocupa de 20% a 28% da altura;
  a 390 × 844 isso dá y 169 a 236, e o eyebrow "Day 66 · cycle complete" está em y 160 e o título "Not the finish line"
  em y 182 a 262. Sobra o cabelo acima do texto. A 375 × 667 o eyebrow corta o rosto na altura do nariz. Ver achado A1
  no `report.md`.

- [x] ✅ **AM-T10 / V7. Fases e fim do ciclo sem a arte** (navegador, en 390 × 844)
  Com `phase_building` e `cycle_end` em `null`, a construção (Dia 22), a consolidação (Dia 45) e o fim do ciclo (Dia 67)
  usam a cena `celebration`. Com `phase_foundation` em `null`, o aviso da fundação do Dia 21 fica só com texto, sem
  espaço vazio à esquerda.

- [x] ✅ **AM-T11 / V8. Miniatura no aviso da fundação** (navegador, en 390 no Dia 1, pt-BR 375 no Dia 21)
  Nos Dias 1 e 21, o aviso dourado "PHASE 1 · FOUNDATION · DAYS 1 TO 21" / "FASE 1 · FUNDAÇÃO · DIAS 1 A 21" tem a
  miniatura `phase_foundation` de 56 × 56 pt, com cantos de 8 px, em x 31, à esquerda do texto, escondida do leitor de
  tela. O personagem sentado aparece dentro do quadro. No Dia 22 o aviso não está na Hoje.

- [x] ✅ **AM-T12 / V9. iPhone SE e inglês** (navegador, 375 × 667, en e pt-BR)
  A medalha encolhe para 199 × 199 pt (o limite pela altura do herói) e começa em y 8. O "14" ocupa y 211 a 251, sem
  corte, e o eyebrow vem logo abaixo. No Perfil, "14 days in a row" mede 178,2 pt numa linha, com 241 pt livres ao lado
  da medalha; "14 dias seguidos" mede 186,3 pt, também numa linha. O rosto aparece nas telas de construção e
  consolidação; o fim do ciclo é o ❌ do AM-T9.

- [ ] ❌ **AM-T13 / V10. Foco das cenas** (navegador)
  `phase_building` em x 0,55 deixa o rosto centrado nos dois tamanhos, e `phase_foundation` no centro funciona na
  miniatura. No `cycle_end`, o foco não resolve: a arte cobre a altura exata da tela, então mudar o `y` de
  `PHASE_SCENE_FOCUS.cycle_end` não move nada. Não há valor de foco a sugerir; o caminho está no achado A1.
  `STREAK_MEDAL_SIZE = 200` cabe a 390 e encolhe sozinho no SE, e não há motivo para mudar.

- [ ] 🔒 **AM-P1. Nitidez a 3x e VoiceOver** (manual, iPhone)
  O navegador não mede a nitidez da medalha de 616 px nem das cenas de 756 × 500 px numa tela 3x, nem o VoiceOver
  lendo só "Contrato de 14 dias seguidos cumprido" sem anunciar imagem. Roteiro no `report.md`.

## Reteste (rodada 2)

Critérios medidos de novo depois da rodada 2 do `review.md`, na mesma sessão de navegador do `/test` da
`baseline-current-frequency`. Detalhes e números no `report.md`, seção "Reteste (rodada 2)".

- [x] ✅ **A3. Rótulo do card do contrato em caixa alta** (navegador, 390 × 844 e 375 × 667, pt-BR e en)
  No Perfil do Dia 14 com o contrato de 14 dias cumprido, o rótulo sai "CONTRATO CUMPRIDO" / "CONTRACT KEPT", com
  `text-transform: uppercase`, JetBrains Mono 11 px e `rgb(163, 154, 140)` (`colors.textMuted`), igual aos rótulos dos
  tiles da mesma tela. Logo abaixo, "14 dias seguidos" (186,3 pt) e "14 days in a row" (178,2 pt) cabem numa linha
  também a 375. O `aria-label` da linha não mudou.

- [x] ✅ **A2. Medalha redonda no Perfil, com o desenho inteiro** (navegador + `canvas`, 390 e 375, pt-BR e en)
  A medalha `streak_14` ocupa um círculo de 56 pt (`border-radius: 28px`, `overflow: hidden`) e a arte entra inteira
  no quadro, sem zoom. Na arte de 616 × 616, o pixel claro mais distante do centro fica a 0,972 do raio e nenhum cai
  fora do círculo, então nada do desenho é cortado. Os cantos escuros da arte ficam fora do recorte e não aparece mais
  canto reto sobre o card.

- [x] ✅ **Tela do marco do Dia 14 sem mudança** (navegador, en 390 × 844 e 375 × 667)
  O `StreakMilestoneView.tsx` tem o mesmo MD5 do primeiro `/test`. Aberta pela fila de celebrações, a tela mostra a
  medalha de 200 × 200 pt em x 95 a 390 e de 199 × 199 pt a 375, com o "14" dourado logo abaixo, nas mesmas posições
  do AM-T1 e do AM-T12. O quadrado levemente mais escuro em volta continua, como decidido (pendência opcional de
  reexportar as medalhas).
