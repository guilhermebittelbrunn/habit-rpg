# Critérios de Aceite (Checklist)

Feature `celebrations` (F4: dia completo, nível e hábito formado). Status de cada item: ✅ verificado e correto, ❌
falha, 🔒 não verificado (só no iPhone). Entre parênteses, o instrumento. T1 a T12 são os critérios da §10 do
`analyze/plan.md`; E1 e E2 são estados que a lista "Verificar no `/test`" do `review/review.md` pediu à parte ou que
apareceram na passada; U1 a U3 são testes Vitest; R1 e R2 são a regressão da Hoje e da tela da quest; I1 a I9 são o
roteiro manual da P17 do `docs/PENDING.md`. T13, E3 e U4 entraram na rodada 2, o
reteste da correção do E1 e da frase da faixa nova. Textos de tela aparecem entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, subido por mim (a porta estava livre). Sessão `cel` do `agent-browser` com perfil
do Chrome em disco temporário, relógio deslocável por init script (`hrpgClockOffsetMs` no `localStorage`), bloqueio
de imagem pelo mesmo init script (`hrpgBlockImg`, desvia o setter de `HTMLImageElement.prototype.src`) e o banco lido e
alterado pelo console (`openDatabase()` pelo módulo 873; a fila pelo módulo 1180). XP ajustado por uma linha fictícia
`kind = 'week'` no `xp_ledger`, datada do Dia 1. O programa veio do questionário: `water` e `social_media` todos os
dias, `wake_on_time` 5× e `steps` ("Walk"/"Caminhar") 6× por semana, começando em 2026-11-11.

- [x] ✅ **T1. Dia completo pelo card** (navegador, en, 390)
  Dia 1 com 2 quests. Concluir a primeira não abriu nada. Concluir a segunda pelo check: "+35 XP" subiu e, 709 ms
  depois, o `Modal` abriu com "DAY 1 OF 66", "Day complete", "All 2 of today's quests are done.", "+95" e "70 from
  quests + 25 bonus", sequência "1" "day in a row", "LEVEL 1", "95 XP" e "65 XP to level 2.". O extrato do dia somou
  25 + 10 + 25 + 10 + 25 = 95. Ao fechar, o cabeçalho mostrou "1", "Lv 1" e "95 XP", os mesmos números.
  "Continue" voltou para a Hoje.

- [x] ✅ **T2. Uma vez por evento** (navegador, en, 390)
  Depois do T1, recarregar a página e trocar para Insight e de volta para Today: nenhum diálogo no DOM. Desfazer a
  última quest: o XP caiu de 95 para 35 (35 da quest + 25 do bônus) e a linha "Full day: +25 XP" sumiu de Done.
  Concluir de novo: "+35 XP" subiu, o XP voltou a 95 e nenhum diálogo abriu. `day_complete_shown_on` ficou em
  `2026-11-11`.

- [x] ✅ **T3. Subiu de nível sozinho** (navegador, en, 390)
  Dia 2, total em 2.525 XP, concluir "Drink water" (não é a última): "+35 XP" e, 696 ms depois, "LEVEL UP", "Level 8",
  rosto sorrindo da folha num círculo com o selo "8", atributos "CON 52, FOC 46, DIS 49, STR 47, WIS 50" (iguais aos
  valores "hoje" do Insight) e a barra "2,560 XP" / "LEVEL 9 · 3,240", vazia porque 2.560 é o início do nível 8. Os
  raios giraram cerca de 16° em pouco mais de um segundo, perto de uma volta a cada 30 s. Desfazer e concluir de novo
  não abriu nada (`level_up_shown` = 8). O caso de 2.540 com quest de 25 XP ficou com o motor (R219), sem tela.

- [x] ✅ **T4. Dia completo e nível juntos** (navegador, en, 390)
  Total em 3.220 antes da última quest do Dia 2. "Day complete" com "All 4 of today's quests are done.", "+165" e
  "140 from quests + 25 bonus", sequência "2", selo "9", "LEVEL 9 REACHED", "3,280 XP", "720 XP to level 10." e o
  botão "See level 9". O botão abriu "Level 9" com "New tier: 3 of 4. Your character gets a new look."; "Continue"
  voltou para a Hoje, que mostrou "Lv 9" e "3,280 XP".

- [x] ✅ **T5. Faixa nova** (navegador, en, 390)
  Total em 990 (nível 4), concluir uma quest de 35 que não é a última: "Level 5", "New tier: 2 of 4. Your character
  gets a new look.", rosto da folha (a arte da faixa ainda não existe), "1,025 XP" / "LEVEL 6 · 1,440". A segunda
  frase saiu na rodada 2 enquanto a arte não existe (T13).

- [x] ✅ **T6. Pela tela da quest** (navegador, en, 390)
  Dia 4, as outras três feitas pelo card. Toque no texto de "Walk" abriu `/quest/steps?date=2026-11-14`; "Complete
  Walk" fez o "+XP" subir e, 695 ms depois, o diálogo "Day complete" apareceu. Amostragem por quadro: no mesmo quadro
  em que o diálogo entrou, a tela da quest já não estava no DOM; 7 ms depois a rota virou `/today`, com o diálogo
  ainda aberto. Nenhum quadro mostrou a Hoje sem o diálogo. Conteúdo: "+165", sequência "4", "LEVEL 7", "2,130 XP",
  "430 XP to level 8.".

- [x] ✅ **T7. Ontem** (navegador, en, 390)
  No Dia 4, voltar para o Dia 3 ("Yesterday") e concluir as quatro quests, com a última cruzando o nível 7 (1.905 →
  1.965). O `full_day` de 25 entrou em `2026-11-13`, `day_complete_shown_on` ficou em `2026-11-12` e só "Level 7"
  abriu, sem "Day complete".

- [x] ✅ **T8. Hábito formado** (navegador, pt-BR, 390)
  Relógio no Dia 15, uma linha fictícia em `weekly_reviews` (semana 1, `water`, 7 de 7, automaticidade 9) e sete
  conclusões de água na semana 2. A revisão da semana 2 abriu sozinha; com nota 9 para "Beber água" o resultado
  mostrou "Gradua" e "+200 XP". Ao tocar "Confirmar revisão", o diálogo entrou ainda em `/review/result` e continuou
  aberto quando a rota virou `/today` (15 ms depois). Texto: "HÁBITO FORMADO", "Beber água", "Nota 8 ou mais de
  automático por 2 semanas e pelo menos 80% de conclusão. Agora ele fica em Hábitos formados.", "BÔNUS +200 XP",
  "VAGA ABERTA Livre", "Nenhuma quest nova entra agora.", botão dourado "Continuar", cena da água no fundo e a
  medalha com o troféu. Como a revisão foi de 3.100 para 3.300, "Continuar" abriu "Nível 9" com "Faixa nova: 3 de 4".
  Na rodada 1, a folha do check-in cobriu essa tela até ser respondida; corrigido e retestado na rodada 2 (E1).

- [x] ✅ **T9. Reduzir movimento** (navegador, en, 390, `set media dark reduced-motion`)
  Com a emulação ligada, refazer a última quest do Dia 2 com o nível: nenhum "+XP" no DOM e o diálogo "Day complete"
  entrou 85 ms depois do clique, sem a espera de 700 ms. O `Modal` e os pais tinham `animation-name: none`. No "Level
  9", todos os `transform` do diálogo ficaram em `matrix(1, 0, 0, 1, 0, 0)` em duas leituras a 1,5 s de distância:
  raios parados, rosto e selo no tamanho final. Sem a emulação, o `Modal` usa uma animação de 0,25 s.

- [x] ✅ **T10. Saídas** (navegador, en, 390)
  Com "Day complete" e "Level 9" na fila, dois cliques no mesmo ponto do botão com 19 ms de intervalo: o primeiro
  fechou o dia e o segundo caiu no "Continue" do nível, que ficou na tela. Na repetição, Esc fechou o dia e mostrou o
  nível; um segundo Esc fechou o nível e voltou para a Hoje. Cliques no botão depois de meio segundo fecharam
  normalmente em toda a passada.

- [x] ✅ **T11. Telas pequenas e idiomas** (navegador, 375 × 667, en e pt-BR)
  "Day complete" e "Dia completo" sem corte; "Level 8" e "Nível 8" com o rosto de 220 entre y 51 e 271, o selo até
  ~312 e o título em 371, sem sobrepor. pt-BR: "DIA 5 DE 66", "As 4 quests de hoje estão feitas.", "140 das quests +
  25 de bônus", "5 dias seguidos", "NÍVEL 8 ALCANÇADO", "2.585 XP", "Faltam 655 XP para o nível 9.", "Ver o nível 8",
  "SUBIU DE NÍVEL", siglas "CON FOC DIS FOR SAB" com rótulos de acessibilidade "Confiança: 55" a "Sabedoria: 50" e a
  barra lida como "2.585 de 3.240 XP para o nível 9". Nome longo: "Hábito formado" de `kindness` ("Ajudar alguém ou
  um gesto de gentileza", "Help someone or do something kind"), enfileirado pelo console, quebrou em três e quatro
  linhas sem corte, nenhum texto com `scrollWidth` maior que a caixa, sem rolagem. A vaga preenchida mostrou
  "Refeição com proteína e vegetais" / "Meal with protein and vegetables" e "Começa na semana 5." / "Starts in week
  5.". `scrollWidth` 375 em todas. Nenhuma chave crua nos dois idiomas.

- [x] ✅ **T12. Sem imagem** (navegador, en, 390, init script que quebra `celebration` e `character_sheet`)
  "Day complete" com o fundo escuro e o texto legível; "Level 8" com o círculo liso, o anel dourado e o selo, sem
  rosto. O contador do init script registrou as três cargas bloqueadas.

- [x] ✅ **E1. Revisão que gradua no primeiro dia da semana, antes do check-in** (navegador, en, 390; rodada 2)
  Na rodada 1 a folha do check-in abria por cima de "Hábito formado" (❌). Depois da correção do `useCheckinPrompt`,
  repeti no Dia 15 sem check-in: ao confirmar a revisão, o `body` teve um `Modal` só, "Habit formed"; "Continue" levou
  a "Level 9" (a revisão foi de 3.100 a 3.300); "Continue" no nível fechou a fila e a folha "How is your energy
  today?" subiu 2,2 s depois do clique, sozinha no `body`. `checkin_prompted_on` só mudou quando a folha foi
  respondida ("Normal energy" gravou `2026-11-25`); recarregar não reabriu a folha. Controle: no Dia 22, a revisão da
  semana 3 sem graduação nem nível abriu a folha direto na Hoje, 690 ms depois de confirmar, sem celebração.

- [x] ✅ **E3. Conclusão que celebra adia a folha do check-in** (navegador, en, 390; rodada 2)
  Dia 2 sem check-in, app aberto direto na tela da água (`/quest/water?date=2026-11-12`), total em 2.525. "Complete
  Drink water" abriu só "Level up" no `body`, já na Hoje, sem a folha. "Continue" fechou o nível e a folha subiu.
  "Skip" gravou `checkin_prompted_on = 2026-11-12`; recarregar manteve a folha fechada.

- [x] ✅ **T13. Faixa nova sem arte** (navegador, 390, en e pt-BR; rodada 2)
  Total em 990, última quest do Dia 22: "Level 5" com o corpo "New tier: 2 of 4." e, em pt-BR, "Nível 5" com "Faixa
  nova: 2 de 4.", sem a frase do visual novo. Nível que não abre faixa (total em 1.400 antes da quest, nível 6): "Your character keeps
  pace with you." e "O personagem acompanha você.".

- [x] ✅ **E2. Falha depois de gravar** (navegador, en, 390)
  Com a tabela `settings` renomeada pelo console e o total em 1.400 (a última quest cruzaria o nível 6), concluir a
  última quest do Dia 2: "+35 XP" subiu, a quest foi para Done com "Full day: +25 XP", o total foi para 1.460, nenhum
  texto de erro e nenhum diálogo. `level_up_shown` continuou 5. A tabela foi restaurada em seguida.

- [x] ✅ **U1. `celebrateCompletion` e `celebrateReview` engolem a falha sem enfileirar** (Vitest)
  `src/features/celebrations/__tests__/celebrate.test.ts`, 9 casos contra o adapter em memória, com um adapter que
  falha nos comandos que casam com um padrão: controle que enfileira o dia completo e o hábito formado; falha ao ler
  as marcas, o total ou o perfil não enfileira e resolve sem erro; falha ao gravar a marca tira a celebração; a
  conclusão continua gravada. Quatro mutações provaram que os testes pegam a regressão.

- [x] ✅ **U2. Fila** (Vitest)
  `src/state/__tests__/celebrations.test.ts`, 4 casos: `enqueue([])` devolve a mesma fila; ordem e `showAt`;
  ids diferentes; `dismiss` repetido não tira a seguinte. Duas mutações provaram que os testes pegam a regressão.

- [x] ✅ **U3. Suíte inteira** (Vitest)
  `pnpm test`: 49 arquivos e 1.152 testes passando na rodada 1; 1.154 na rodada 2, com os dois casos do U4.
  `pnpm typecheck` e `pnpm check` limpos nas duas.

- [x] ✅ **U4. `hasTierPortrait`** (Vitest; rodada 2)
  Dois casos em `src/features/illustrations/__tests__/scenes.test.ts`: o retrato da própria faixa liga o visual novo,
  retrato nulo, de outra faixa ou registro vazio não liga; no registro atual, cada faixa segue o próprio retrato.
  Duas mutações (sempre `true`; olhar a folha do personagem em vez da faixa) derrubaram os dois casos.

- [x] ✅ **R1. Regressão da Hoje** (navegador, en e pt-BR, 390 e 375)
  Check-in, abas, concluir, desfazer, "+XP", navegação de dias e "Yesterday" funcionaram em toda a passada. Nenhum
  erro no console.

- [x] ✅ **R2. Regressão da tela da quest** (navegador, en, 390)
  Toque no texto do card abriu a tela com "Back", "Complete Walk" e "Skip Walk"; "Complete" voltou para a Hoje (T6).

- [ ] 🔒 **I1. `Modal` em tela cheia no iPhone** (P17, passo 1): cena por trás da barra de status e botão acima do
  indicador de início.
- [ ] 🔒 **I2. Fechar o Expo Go e abrir de novo não repete** (P17, passo 2).
- [ ] 🔒 **I3. Desfazer e refazer não repete no aparelho** (P17, passo 3).
- [ ] 🔒 **I4. Brilho e raios sem engasgo no driver nativo; rosto sem sobrepor o texto** (P17, passo 4).
- [ ] 🔒 **I5. "Reduzir movimento" do iOS** (P17, passo 5).
- [ ] 🔒 **I6. VoiceOver: título primeiro, cena e rosto calados, gesto de escape fecha** (P17, passo 6).
- [ ] 🔒 **I7. Tela da quest volta para a Hoje e a celebração abre sem piscar** (P17, passo 7).
- [ ] 🔒 **I8. "Hábito formado" depois de confirmar a revisão** (P17, passo 8).
- [ ] 🔒 **I9. Revisão que gradua com o check-in ainda pendente** (P17, passo 9): a folha só sobe depois da última
  celebração.
