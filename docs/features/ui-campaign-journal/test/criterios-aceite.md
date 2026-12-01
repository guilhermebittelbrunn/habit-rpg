# Critérios de Aceite (Checklist)

Feature `ui-campaign-journal`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só existe no
iPhone ou não deu para produzir no navegador). Entre parênteses, o meio da verificação e onde foi conferido.

Ambiente: o Metro do orquestrador na 8081 (`expo start --web --port 8081`, PID 79195), reutilizado e não derrubado.
Duas sessões do `agent-browser`: `qa-ucj` (perfil em disco e init script do relógio, programa em pt-BR a 375 × 667 e
depois en a 390 × 844 e 375 × 667) e `qa-ucj2` (sem relógio, questionário em en a 390 × 844). Os dias depois do Dia 1
vieram de `hrpgClockOffsetMs` no `localStorage` com `reload`. Medidas em pt, pelo `getBoundingClientRect` e pelo
`getComputedStyle` do DOM.

Resultado: 32 ✅, 0 ❌, 6 🔒 (na primeira passada: 31 ✅, 2 ❌, 5 🔒; o C12 passou depois da correção do B1 e o
C32 ficou 🔒 até ser remedido).

- [x] ✅ **C1. Suíte inteira verde, com os testes novos das lacunas** (unit)
  `pnpm test` roda 108 arquivos e 2406 testes, todos passando; antes dos testes novos eram 105 e 2388. `pnpm
  typecheck` e `pnpm check` (536 arquivos) saem sem erro. O motor, os dados e a saúde não mudaram no diff, e a paridade
  pt-BR × en passa depois da remoção das quatro chaves órfãs.

- [x] ✅ **C2. `radarSize` desconta margem e padding e para no teto** (unit)
  A largura do radar é a da janela menos 2 × `SCREEN_GUTTER` (20) e 2 × `space[4]` (16), com teto em `RADAR_MAX_SIZE`
  (360). Dá 303 a 375 pt, 318 a 390 pt, 360 a 1024 pt, e chega ao teto exatamente na largura que o comporta (432),
  com 359 um ponto antes. `src/features/insight/__tests__/radarSize.test.ts`, 3 testes.

- [x] ✅ **C3. Rótulo da fase na abertura da Hoje** (unit)
  Dias 1 e 21 dão "Fase 1 · Fundação · Dias 1 a 21"; Dia 22 dá "Fase 2 · Construção · Dias 22 a 44"; Dias 45 e 66 dão
  "Fase 3 · Consolidação · Dias 45 a 66". Dia 0, Dia 67 e dia ainda carregando (`null`) não têm rótulo. Em en, o Dia 22
  dá "Phase 2 · Building · Days 22 to 44". O teste chama o hook com o `react-i18next` simulado sobre os dicionários
  reais, sem extrair código de produção. `src/features/today/__tests__/usePhaseLabel.test.ts`, 7 testes.

- [x] ✅ **C4. Escalonamento e entrada dos blocos** (unit)
  `staggerDelay` devolve o degrau de `STAGGER_DELAYS_MS` para cada índice; índice negativo conta como o primeiro (0 ms)
  e índice além do último usa o último atraso (170 ms). Os intervalos entre degraus nunca crescem. `enterFrom` no iPhone
  sobe `ENTER_RISE` com fade em `ENTER_MS` e o atraso do índice; com reduzir movimento e no navegador fica só o fade, com
  o mesmo atraso. `src/ui/__tests__/motion.test.ts`, 8 testes, com `react-native` e Reanimated simulados.

- [x] ✅ **C5. Boas-vindas com a arte e o título** (navegador, en 390 × 844, pt-BR 375 × 667)
  A arte do personagem ocupa o topo, o rótulo "Programa de 66 dias" vem acima do título e o botão "Começar" fica no
  rodapé. Nada cortado nos dois idiomas. A troca de idioma pela bandeira abre a folha com os dois rádios e o marcado
  muda junto com os textos.

- [x] ✅ **C6. Pergunta do questionário: a pergunta vence e as opções vêm logo abaixo** (navegador, pt-BR 375, en 390)
  O progresso ("1 de 19", "11 de 22") fica preso no topo, a pergunta em `title`, as opções em lista e "Continuar"
  desligado até haver resposta. O questionário inteiro foi percorrido duas vezes (pt-BR com a primeira opção, en com a
  segunda). A arte do questionário aparece esmaecida atrás das opções, como o `IllustratedScreen` pede.

- [x] ✅ **C7. Erro inline do campo numérico (B8)** (navegador, pt-BR 375, en 390)
  Altura 999 e saída do campo: a borda do campo fica `rgb(229, 97, 91)` (o `danger` novo) e aparece "Use um número entre
  100 e 250 cm" logo abaixo. Com 175 o erro some. Em en, peso 999 mostra "Use a number from 30 to 300 kg". "Continuar"
  fica desligado enquanto há erro.

- [x] ✅ **C8. Degradê do rodapé em cada passo, inclusive voltando pela pilha** (navegador, pt-BR 375)
  Em saúde, resultado, se-então e revisão do plano, indo e voltando, existe um `screenFooterFade` visível de y 567 a 595
  logo acima do botão, cada um com id próprio (`_r_a_`, `_r_d_`, `_r_g_`, `_r_p_`) e nenhum id repetido no documento.

- [x] ✅ **C9. Passos raros com `Reveal` sem sobreposição** (navegador, pt-BR 375, en 390)
  Boas-vindas, lembretes, contrato, se-então e revisão do plano: os blocos ficam empilhados, sem um sobre o outro, e o
  último bloco rola até acima do rodapé. No navegador o `Reveal` usa só o fade (C4), então o deslocamento só existe no
  iPhone.

- [x] ✅ **C10. Contrato: escolher a meta e segurar para assinar** (navegador, pt-BR 375, en 390)
  Sem meta, o botão diz "Segure para assinar" e fica desligado, com "Escolha uma meta para assinar." acima. Com a meta
  de 7 (pt-BR) ou 14 dias (en), segurar 1,6 s assina e leva aos lembretes; aos 0,5 s o preenchimento do botão aparece.

- [x] ✅ **C11. Contrato vindo do fim do ciclo mostra só a capa do epílogo** (navegador, en 375)
  "Start the next cycle" leva a `/contract?from=cycle`, que abre com a arte do epílogo, o rótulo "EPILOGUE" e a frase do
  novo ciclo, seguidos do contrato. Nenhuma outra arte na tela.

- [x] ✅ **C12. Hoje: o dia vence sobre a arte da fase, sem corte** (navegador, en 375 × 667 e 390 × 844; reprovado na
  primeira passada, aprovado depois da correção do B1)
  O rótulo da fase, o número do dia em `display`, "/ 66", a data, a barra do dia e a linha de streak, nível e XP estão
  na ordem do plano. Na primeira passada o número do dia cortava com reticências: em en, "Day 22" e "Day 66" aparecem como "Day … /…" a
  375 pt. O texto pede 191 a 196 pt e a caixa tem 172 no navegador; descontando a barra de rolagem de 15 pt do
  navegador, sobram 187 no iPhone SE, então os Dias 20 a 66 em en (41 dias) cortam no aparelho. Em pt-BR ("Dia 66", 177
  pt) e a 390 pt cabia no aparelho. Depois da correção, com "Day 66" no lugar do número: a 375 pt a fonte cai para 36 px
  e o texto ocupa 158 pt de 158; a 390 pt fica em 44 px e ocupa 193 de 193. Ver bug B1 no relatório.

- [x] ✅ **C13. Estados da Hoje preservados** (navegador, pt-BR 375 e en 390/375)
  Dia futuro com "Plano previsto. A revisão da semana pode mudar este dia." e "Voltar para hoje"; ontem ainda editável;
  Dia 13 visto no Dia 15 sem botões de ação e com "You can only change today and yesterday."; resgate no Dia 10 com a
  faixa do companheiro (água) e com a sombra quadrada do vício (redes sociais), cada um com o botão laranja colado à
  base do card; programa concluído com a arte `cycle_end`, "Program complete", "See the cycle summary" e "Start a new
  cycle". Folha de energia abre sozinha no começo do dia e "Pular" fecha.

- [ ] 🔒 **C14. `QuestCard` sozinho, com a cena inteira** (não reproduzido)
  Os dois planos gerados (pt-BR e en) puseram todas as quests na mesma âncora ("depois de acordar" e "after
  breakfast"), então a Hoje só mostrou a cadeia. Fica para quando houver um perfil com âncoras diferentes.

- [x] ✅ **C15. Concluir quest: barra anda, pop do check e "+XP" sobem** (navegador, pt-BR 375 e en 375)
  Ao concluir a primeira quest do Dia 1, a barra do dia vai de 0 a 95 pt (um terço de 285) em cerca de 340 ms com
  desaceleração. No Dia 22 o check escala de 0,97 para 1 e um "+35 XP" aparece e some em cerca de 200 ms. "+250 ml" na
  água conclui a versão mínima.

- [x] ✅ **C16. Pular por toque longo abre a `SkipSheet`** (navegador, pt-BR 375)
  Segurar 0,9 s no card de "Alongamento ou mobilidade" abre "Pular Alongamento ou mobilidade?" com os quatro motivos em
  chips, a nota sobre o streak, "Pular" e "Fazer a versão mínima: Alongar 2 minutos". Tocar no véu fecha sem pular.

- [x] ✅ **C17. Folha: arrastar a alça fecha por distância ou peteleco e volta abaixo do limite** (navegador, pt-BR 375)
  Na folha de energia, arrastar devagar 50 pt e soltar volta a folha para o lugar; 110 pt também volta (limite de 120);
  160 pt fecha; um peteleco de 60 pt em poucos milissegundos fecha pela velocidade.

- [x] ✅ **C18. Folha aberta não repete a entrada quando a altura muda** (navegador, en 390)
  Com a folha de energia aberta, um bloco de 120 pt acrescentado ao conteúdo faz o título subir de y 361 para 235 num
  quadro só, sem a folha descer e subir de novo; ao tirar o bloco, volta a 361. Os casos reais (teclado no
  `SessionLogSheet`, erro de gravação no `SkipSheet`) não foram produzidos.

- [ ] 🔒 **C19. `SessionLogSheet` com o `SegmentBar` novo** (não reproduzido)
  Nenhum dos dois planos tinha quest com registro de sessão. O `SegmentBar` das abas da Hoje (A fazer, Feitas,
  Puladas) foi visto e funciona.

- [x] ✅ **C20. Detalhe e histórico da quest com a cena no topo** (navegador, pt-BR 375)
  O detalhe de "Alongamento ou mobilidade" abre com a cena, o nome em `display`, "Feita", a meta de hoje, a linha de
  semana e ganho e o botão "Desfazer" no rodapé. "Ver histórico" abre o `HeroScreen` com o botão voltar sobre a cena, o
  título, Feitas, Taxa e Sequência e o calendário do mês. O mesmo histórico abre pelos links do Insight.

- [x] ✅ **C21. Insight: a região atual vence, com compromisso, atributos, constância e taxas** (navegador, pt-BR 375,
  en 375)
  No Dia 8 o compromisso marca "100% do plano · meta 70%" em dourado (`rgb(217, 164, 63)`), com o traço da meta a
  70,0% do trilho de 288 pt. No Dia 22 marca 33% em laranja. A constância mostra 7 barras cheias e a coluna de hoje
  tracejada com o ponto; no Dia 22, os dias com 0% viram tocos. Por quest, a mais baixa ("Drink water", 0%) vira link
  laranja com seta. A tabela de atributos não corta a 375 pt no iPhone (ver C30 sobre o navegador).

- [x] ✅ **C22. `ProgressBar` não anima ao abrir a aba e anima ao mudar de valor** (navegador, pt-BR 375)
  Carga nova do Perfil: a barra de nível vai de 0 a 260 pt num quadro. Primeira abertura do Insight no Dia 8: a barra do
  compromisso vai de 0 a 288 pt num quadro. Quando o Perfil já estava montado com 0 XP e o dia fechou com 130 XP, a
  barra anima de 0 a 260 pt em cerca de 350 ms ao voltar para a aba, porque o valor mudou.

- [x] ✅ **C23. Jornada depois do Dia 22 e do Dia 66** (navegador, en 375)
  No Dia 22 a Fundação aparece acinzentada com o selo "COMPLETED", a trilha entre Fundação e Construção é laranja e a
  Construção tem a borda de destaque com "YOU ARE HERE". Depois do Dia 66 as três regiões têm o selo e o rótulo diz
  "CYCLE COMPLETE".

- [x] ✅ **C24. Insight depois do Dia 66** (navegador, en 375)
  O selo "COMPLETED" fica no canto da arte, a barra da jornada é verde e o texto diz "Cycle complete · 66 of 66 days".

- [x] ✅ **C25. Perfil: o retrato com o nível vence** (navegador, pt-BR 375)
  O retrato ocupa o topo, "Nível 5" em `display`, a barra de XP, o companheiro, os três números (dias seguidos, dia,
  feitas), a medalha "CONTRATO CUMPRIDO · 7 dias seguidos" com borda dourada, os pilares e o estado vazio dos hábitos
  formados. Trocando o texto no DOM, "Nível 42" ocupa 217 pt e "Nível 100" 246 pt de uma caixa de 320, numa linha só.

- [ ] 🔒 **C26. Hábitos formados com itens** (não reproduzido)
  Nenhuma quest se formou no percurso (pede automaticidade 8 ou mais por duas semanas e 80% de conclusão). Só o estado
  vazio foi visto.

- [x] ✅ **C27. Ajustes como listas agrupadas** (navegador, pt-BR 375, en 390)
  O grupo de idioma é um `radiogroup` com o rádio certo marcado, que troca ao escolher English. Exportar grava "Último
  backup exportado em 7 de dez. de 2026."; importar mostra o resumo "No arquivo" e "No app agora" dentro do grupo de
  backup, com "Substituir tudo" e "Cancelar"; cancelar fecha sem trocar nada.

- [x] ✅ **C28. Apagar tudo em dois passos, sem o segundo toque cair na ação destrutiva** (navegador, pt-BR 375)
  No primeiro passo "Sim, quero apagar" começa em y 636; no segundo, "Cancelar" começa em y 671 e "Apagar
  definitivamente" em y 731. Um segundo toque no lugar do primeiro botão não alcança a ação destrutiva. Cancelado, nada
  foi apagado.

- [x] ✅ **C29. `ConfirmDialog` entra em escala e sai mais rápido** (navegador, pt-BR 375 e en 390)
  "Refazer o questionário?" entra de 0,96 para 1 com fade em cerca de 240 ms e sai em cerca de 130 ms. Com reduzir
  movimento, só a opacidade muda, nos dois sentidos.

- [x] ✅ **C30. Telas sem texto cortado nos dois iPhones, fora o C12** (navegador, pt-BR 375, en 390 e 375)
  A busca por texto cortado (caixa com `overflow` menor que o conteúdo) não achou nada nas telas do onboarding, Perfil,
  Ajustes, Jornada, detalhe, histórico, revisão, celebrações e fim do ciclo. Duas ocorrências são da barra de rolagem
  de 15 pt que só o navegador tem: "Confide…" na tabela de atributos a 375 em en (pede 88 pt, tem 80 no navegador e 95 no
  aparelho) e os 3 pt a mais da fonte `display` em "Dia 1" e "Nível 5", que não cortam nenhum glifo.

- [x] ✅ **C31. Celebrações: dia completo, nível e marco de streak** (navegador, pt-BR 375, en 390)
  Dia completo mostra a arte, "DIA N DE 66", o título, a frase, o bloco de XP e streak com o nível embaixo e o botão.
  Nível 2, 3 e 4 mostram o rosto com o selo do número, "Nível N", a linha dos cinco atributos e a barra. Nada cortado a
  375. No Dia 3 o botão do dia completo vira "Ver o nível 3" e leva à tela de nível.

- [ ] 🔒 **C32. Medalha do marco de streak sem fundo quadrado** (navegador, pt-BR 375; reprovado na primeira passada,
  corrigido sem remedição)
  No Dia 7 a tela "7 dias seguidos" mostra a medalha dentro de um quadrado preto de 616 × 616 px reduzido, recortado
  sobre os raios dourados. A arte `streak_7.webp` é VP8 sem canal alfa, e o redesign pôs o `CelebrationGlow` atrás do
  `MedalHero`, que antes ficava sobre o fundo liso. A correção tirou o brilho de trás da medalha; a tela não foi aberta
  de novo porque exige sete dias seguidos com o relógio deslocado. Ver bug B2 no relatório.

- [x] ✅ **C33. Troca de fase** (navegador, en 390 e 375)
  No Dia 22, depois da revisão, abre "Building" com a arte, "DAY 22 · PHASE 2 OF 3", o texto, a linha das três fases
  com a atual destacada e "Go on to Day 22". No Dia 66 abre "Consolidation". Nada cortado a 375.

- [x] ✅ **C34. Revisão semanal com capa e com decisões** (navegador, pt-BR 375, en 390 e 375)
  As semanas 1, 2, 3, 9 e 10 abriram com capa, o título do capítulo e o resumo em três números. O resultado da semana 1
  mostra cada quest com a cena, a decisão "AVANÇA" e as escalas de nota (a nota 9 fica laranja ao escolher). Na semana 3,
  com 0% por duas semanas, o bloco laranja "4 DECISIONS" lista as quatro quests e cada uma abre a folha "What to do
  with Drink water?" com pausar, trocar e remover (em vermelho) e "Keep as is". Nenhuma semana sem capa apareceu.

- [x] ✅ **C35. Fim do ciclo** (navegador, en 375)
  Depois da revisão 10, o fim do ciclo abre com a arte do capítulo 10, "Not the finish line", os três números, o
  compromisso perdido e a lista das quests que seguem, separadas por linhas. "Back to Today" volta à Hoje concluída.

- [x] ✅ **C36. Reduzir movimento** (navegador, en 375 e 390)
  Com `prefers-reduced-motion: reduce`, concluir uma quest não mostra "+XP" (com movimento, aparece; C15). A folha de
  energia aparece no lugar num quadro, sem deslizar. O diálogo só muda a opacidade (C29). A folha também não faz fade,
  ao contrário do que o `review.md` esperava ("só com opacidade"); aparece direto.

- [ ] 🔒 **C37. Raios da celebração parados e entrada das celebrações com reduzir movimento** (não reproduzido)
  Cada celebração aparece uma vez por dia, e desfazer e refazer a última quest não abriu o dia completo de novo. O
  `enterFrom` com reduzir movimento está coberto pelo C4.

- [ ] 🔒 **C38. Toque, háptico e fluidez no iPhone** (só no aparelho)
  A sensação do `PressableScale`, os hápticos (`selection`, `light`, `medium`, `success`, `error`) e a fluidez num build
  de release não existem no navegador. Estão em `docs/PENDING.md` (três itens de `ui-campaign-journal`).
