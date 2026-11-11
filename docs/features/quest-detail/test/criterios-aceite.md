# Critérios de Aceite (Checklist)

Feature `quest-detail` (F3, detalhe e histórico da quest). Rodada 2 (reteste do D1) no fim de cada item alterado e nos itens U5 e R3. Status de cada item: ✅ verificado e correto, ❌ falha, 🔒
não verificado (só no iPhone, ou fora do alcance desta passada, com o motivo escrito). Entre parênteses, o instrumento.
T1 a T14 são os critérios da §10 do `analyze/plan.md`; E1 e E2 são estados que a lista "Verificar no `/test`" do
`review/review.md` pediu à parte; U1 a U4 são testes Vitest; R1 e R2 são a checagem de regressão da Hoje e do Insight;
I1 a I8 são o roteiro manual do iPhone (P16 do `docs/PENDING.md`). Textos de tela aparecem entre aspas, como o app
mostrou.

Ambiente: `CI=1 pnpm web` na 8081, subido por mim (a porta estava livre), sessão `qd` do `agent-browser` com perfil do
Chrome em disco, relógio deslocável por init script (`hrpgClockOffsetMs` no `localStorage`) e o banco lido e alterado
pelo console (`openDatabase()` achado em `__r.getModules()`). Viewports 390 × 844 e 375 × 667, en e pt-BR. O plano veio
do questionário: `water`, `social_media`, `wake_on_time` (6×), `in_bed_on_time` e `reading`. Pelo console, `reading`
passou a 3× por semana (dias 0, 2 e 4 do programa) e duas âncoras mudaram (`reading` para o almoço, `in_bed_on_time`
para a hora de deitar), para a Hoje ter um card de sequência e dois cards soltos. Mais adiante o programa foi recuado
22 dias, com revisões das semanas 1 a 3 inseridas no banco, para chegar ao Dia 23 (semana 4).

- [x] ✅ **T1. Tela da quest aberta pelo card** (navegador, en, 390)
  Toque no texto de "Read" na Hoje (Dia 1) abriu `/quest/reading?date=2026-11-11`. A cena ocupa 390 × 300 a partir do
  topo, com `aria-hidden="true"`, e o título "Read" começa em y = 260, ou seja, sobe 40 pt sobre a cena. Por cima da
  cena ficam o botão redondo "Back" e o selo "0 in a row". Abaixo: a frase "After lunch, I will read.", três tiles
  ("TODAY 1 page", "WEEK 1 0/3", "WORTH +35 XP" em dourado), o card "MINIMAL VERSION" com "1 page", "For the hard days."
  e "Week 1 of 3 on the minimal version" em laranja, "LAST 7 DAYS" com as iniciais "T F S S M T W" e só a última
  coluna preenchida (hoje, borda creme), "WISDOM +1 · FOCUS +1" e "SEE HISTORY ›", e o rodapé "Complete" e "Skip
  today". As diferenças para o `QuestDetail.dc.html` estão no relatório (seção "Comparação com o protótipo").

- [x] ✅ **T2. Toque curto navega, toque longo só abre a folha** (navegador, en, 390)
  Toque longo (botão do mouse preso por 1 s) no texto do card solto de "Read" e na linha "Drink water" do card de
  sequência abriu o `dialog` "Skip Read" e "Skip Drink water", com a URL ainda em `/today` e nenhum `pushState`
  registrado. Toque curto na mesma linha de sequência e no card solto abriu a tela da quest com exatamente um
  `pushState` e nenhuma folha aberta. Em pt-BR a 375 o toque longo em "Limite de redes sociais" abriu "Pular Limite de
  redes sociais" sem sair da Hoje.

- [x] ✅ **T3. Concluir pela tela da quest** (navegador, en a 390 e pt-BR a 375)
  Amostrando a cada 50 ms a partir do clique: o botão de concluir da tela fica `aria-disabled="true"` de 51 ms até a
  saída; o "+35 XP" aparece em 53 ms, chega a opacidade 0,98 por volta de 150 ms e some perto de 720 ms; a URL vira
  `/today` em cerca de 776 ms. A Hoje voltou com "Done (2)" e o XP total de 35 para 70. A 375 em pt-BR, num dia
  difícil, "+17 XP" do mesmo jeito, com saída em cerca de 837 ms. Com "reduzir movimento" (`set media dark
  reduced-motion` e recarga), a saída aconteceu em cerca de 107 ms, sem nenhum "+XP" na tela.

- [x] ✅ **T4. Pular pela tela da quest** (navegador, en, 390)
  "Skip today" abriu a folha "Skip Read?" sobre a tela da quest, com os quatro motivos, "Skip" e "Do the minimal
  version: 1 page". Toque no véu fechou a folha sem gravar (`skips` e `completions` de `reading` vazios). "No time" +
  "Skip" gravou `skips` com `reason = no_time` e voltou para a Hoje com "Skipped (1)" e "Reason: No time" no card.
  "Do the minimal version" seguiu o fluxo do Concluir: "+35 XP" por cerca de 730 ms com o botão desabilitado e volta
  para `/today`.

- [x] ✅ **T5. Quest feita e quest pulada** (navegador, en, 390)
  Feita: linha "DONE" abaixo da frase, tile "EARNED +35 XP", "WEEK 1 1/3", selo "1 in a row" e só o botão "Undo". O
  "Undo" apagou a conclusão, ficou na tela e recarregou: "WORTH +35 XP", "0/3", "0 in a row" e o rodapé "Complete" /
  "Skip today". Pulada: linha "REASON: NO TIME" e só "Undo skip" (rótulo "Move Read back to To do"); o toque apagou o
  pulo, ficou na tela e voltou para "Complete" / "Skip today".

- [x] ✅ **T6. Toque repetido e voltar durante o "+XP"** (navegador, en, 390)
  Duplo clique em "Complete" de "Social media limit" gravou uma conclusão só (conferido em `completions`). Tocar em
  "Back" uns 230 ms depois, com o "+35 XP" ainda subindo, levou para `/today` com um único `popstate`; a amostragem
  seguiu por 2 s depois e não houve segunda navegação.

- [x] ✅ **T7. Ontem, anteontem e amanhã** (navegador, en a 390 e pt-BR a 390)
  Com o relógio no Dia 4: em Ontem, "Read" mostrou o tile "YESTERDAY" e os botões "Complete" e "Skip" (sem "today");
  concluir gravou `reading` em 2026-11-13 e voltou para a Hoje ainda em "Yesterday · Fri, Nov 13", com "Done (1)". Em
  pt-BR, ontem mostra "Pular". Anteontem ("Drink water", 12 de nov.): tile "NOV 12", nenhum botão além de "Back" e a
  linha "You can only change today and yesterday.". Amanhã ("Read", Dia 5): tile "TOMORROW" com "1 page", sem rodapé
  e com a mesma linha de só leitura.

- [x] ✅ **T8. Dia difícil fora das semanas 1 a 3** (navegador, en, 390)
  No Dia 23 (semana 4), com `checkins` em `low`, "Drink water" mostrou "TODAY One glass of water", "WEEK 4 0/7",
  "WORTH +17 XP" e nenhuma legenda de fase mínima. Concluir mostrou "+17 XP" subindo e gravou `minimal = 1` com o
  ledger `quest` 12 + `start_bonus` 5. A variante "+12 XP" (com 21 conclusões anteriores) não foi produzida na tela; o
  motor cobre esse número em `questScreens.test.ts` (R213).

- [x] ✅ **T9. Faixa de 7 dias numa quest de 3× por semana** (navegador, en, 390)
  "Read" em Ontem (Dia 3): quatro colunas vazias (S S M T), Dia 1 feito com fundo `rgb(252, 106, 0)`, Dia 2 sem a quest
  com fundo `rgba(43, 36, 30, 0.5)` e sem borda, Dia 3 como falta com borda de 1 px tracejada `rgb(163, 154, 140)`;
  células de 28 × 28. Rótulo do grupo: "Last 7 days: done 1, not done 1". No Dia 1, a coluna de hoje aparece só com a
  borda creme. Em Amanhã, o dia futuro tem borda fina.

- [x] ✅ **T10. Histórico** (navegador, en a 390 e pt-BR a 375)
  "SEE HISTORY ›" abriu `/quest/reading/history` com "HISTORY", "Read", tiles "DONE 2", "RATE 10%" e "STREAK 1", o mês
  "November 2026" com o número em cada dia, legenda e "GOAL PER WEEK" com "Week 4 · in progress" em laranja. A taxa
  confere com a conta feita à mão: no programa recuado, `reading` teve 10 dias agendados entre o Dia 1 e ontem e 1 feito
  (13 de nov.); a conclusão de 11 de nov. caiu num dia sem agenda e não entra. Para `water`, "RATE 4%" = 1 de 22,
  arredondado para baixo. "Previous month" levou a "October 2026" (dias 1 a 22 apagados, 23 tracejado) e ficou
  desabilitado; "Next month" duas vezes levou a "December 2026" e ficou desabilitado. Dias futuros com borda fina,
  agendados ou não (R178). Voltar levou de novo ao detalhe (um `popstate`).

- [x] ✅ **T11. Insight** (navegador, en a 390 e pt-BR a 375)
  O Insight não tem mais o calendário. O card "HISTORY BY QUEST" lista as cinco quests do programa, cada uma um
  `link` de 44 pt de altura ("Show the history of Wake up on time"; em pt-BR, "Ver o histórico de Ler"). O toque abriu
  `/quest/wake_on_time/history` e "Back" voltou para `/insight`.

- [x] ✅ **T12. Endereços inválidos e sem histórico de navegação** (navegador, en, 390)
  `/quest/water?date=2026-13-40`, `/quest/water?date=2026-11-31`, `/quest/inexistente` e `/quest/inexistente/history`
  mostraram "This quest is not part of your plan." com "Back", que levou a `/today` por `replace`. `/quest/reading` num
  dia sem leitura e `/quest/water?date=2027-03-01` (fora do programa) mostraram o topo, o nome, "Read is not in this
  day's plan." e "SEE HISTORY ›"; "Back" aberto direto levou a `/today`. `/quest/water/history` aberto direto: "Back"
  fez `replace` para `/quest/water`, o detalhe de hoje.

- [x] ✅ **T13. Árvore de acessibilidade no navegador** (navegador, en e pt-BR)
  Bloco de texto do card como `button` com nome e metadados no rótulo; voltar "Back"/"Voltar"; tiles como "Today: 1
  page", "Week 1: 0 of 3 done", "Worth: +35 XP", "Rate: 10% of the days already over"; faixa de 7 dias como `group`
  "Last 7 days: done 0, not done 0"; cada linha do mês como `group` ("Semana de 8 de nov. a 14 de nov.: feitas 2, não
  feitas 2"); setas "Previous month"/"Next month"; "SEE HISTORY ›" como `link` "See the history of Read"; a cena com
  `aria-hidden="true"`. A dica "Tap to open the quest. Touch and hold to skip." não aparece no navegador, porque o
  `react-native-web` não leva o `accessibilityHint` para o DOM; fica no I7.

- [x] ✅ **T14. iPhone SE 375 × 667 e en** (navegador, en e pt-BR, 375 e 390; rodada 2)
  Na rodada 1 falhou: o valor do primeiro tile cortava com reticências ("One glass …", "Stay withi…", "Ficar dentr…",
  "até 240 …"), em 88 pt de largura e limite de 2 linhas. Na rodada 2, depois da correção do revisor, o tile do dia
  ocupa uma linha própria (317 pt a 375 e 332 pt a 390) e "Semana N" e "Vale" ficam lado a lado embaixo (142 e 149 pt).
  Medido em `water`, `social_media` e `steps`, nas semanas 1 a 3 (Dia 1) e na semana 4 (programa recuado), com e sem dia
  difícil, em 375 e 390, pt-BR e en: o texto do valor no DOM é igual ao exibido ("Um copo de água", "Ficar dentro do
  limite de hoje", "Stay within today's limit", "One glass of water", "até 240 min", "up to 240 min", "8.712 passos",
  "2 L"), sem `-webkit-line-clamp`, `text-overflow: clip`, `scrollHeight` igual ao `clientHeight` em todos os tiles e
  `scrollWidth` igual à janela. O único valor que quebra é "Ficar dentro do limite de hoje" a 375, em duas linhas
  inteiras. O resto do critério (título quebrando, rodapé fixo, iniciais, mês) já tinha passado na rodada 1.

- [x] ✅ **E1. Topo sem cena** (navegador, en, 390)
  Com o `src` das imagens de `illustrations` desviado para um endereço inexistente (o `network route` do
  `agent-browser` não interceptou os assets do Metro), a tela de "Read" abriu com o topo de 390 × 300 em
  `rgb(26, 22, 19)` (a cor `surface`), um `svg` do véu, nenhum `background-image` e o resto da tela igual.

- [ ] 🔒 **E2. Toque no card enquanto a Hoje grava não abre a quest** (não medido)
  A regra D305 está no código (`TodayQuestList.tsx:94`), mas a janela de gravação no navegador dura poucos
  milissegundos e não tentei acertá-la nesta passada.

- [x] ✅ **U1. Suíte inteira** (Vitest)
  `pnpm test`: 45 arquivos, 1084 testes passando (1082 antes, mais os 2 desta passada). `pnpm typecheck` e
  `pnpm check` com saída 0.

- [x] ✅ **U2. Rótulo de acessibilidade da meta por semana** (Vitest)
  Caso novo em `src/features/quest/__tests__/questDetailText.test.ts`: em en, fase mínima ("Week 2: 1 push-up, 3×, 2 of
  3 done"), meta com valor ("Week 4: 15 reps, 3×, 2 of 3 done") e quest de marcar ("Week 4: 7×, 5 of 7 done"). Trocar o
  `goalWithFrequency` do en por `"{{goal}} · {{frequency}}"` derrubou o caso; arquivo restaurado e conferido com `cmp`.

- [x] ✅ **U3. Semana em andamento no último dia dela** (Vitest)
  Caso novo em "metas por semana (R217)" de `src/engine/__tests__/questScreens.test.ts`: no Dia 7 a semana 1 está em
  andamento; no Dia 8 não está, e a semana 2 está. Trocar `>=` por `>` em `quest.ts` passava antes nos 43 casos; com o
  caso novo, falha. Restaurado e conferido com `cmp`.

- [x] ✅ **U4. Os testes do motor pegam regressão** (Vitest, mutações)
  Cada mutação foi restaurada e conferida com `cmp`. XP ignorando o dia difícil derrubou "17 no dia difícil fora da
  fase mínima"; taxa contando todo dia agendado como feito derrubou 3 casos da R216; semana começando na segunda
  derrubou 3 casos da R215; janela de 7 dias deslocada em um derrubou 6 casos da R214.

- [x] ✅ **U5. Semana atual lida como em andamento** (Vitest, rodada 2)
  Caso novo "a semana atual é anunciada como em andamento" em `src/features/quest/__tests__/questDetailText.test.ts`:
  "Semana 4, em andamento: 15 repetições, 3×, 1 de 3 feitas" e "Week 4, in progress: 15 reps, 3×, 1 of 3 done". Trocar
  o `t(week.inProgress ? … : …)` de `useQuestDetailText.ts` por `t("quest.history.weekA11y")` derrubou o caso; arquivo
  restaurado e conferido com `cmp`. No navegador, a linha da semana atual se anuncia "Semana 4, em andamento: 2 L, 7×,
  0 de 7 feitas" e "Week 4, in progress: up to 240 min, 7×, 0 of 7 done"; as semanas fechadas seguem "Semana 1: Um
  copo de água, 7×, 0 de 7 feitas".

- [x] ✅ **R1. Regressão da Hoje** (navegador, en a 390 e pt-BR a 375)
  Cards com cena, card de sequência, abas, avisos de resgate e "Hoje vale o mínimo" aparecem como antes. O selo
  "Energia baixa. Toque para mudar." abriu o `dialog` "Check-in de energia" com "Energia Baixa" marcada; Esc fechou. O
  toque longo abriu a folha de pular. Concluir pelo check do card mostrou "+35 XP" e passou a quest para Feitas (de
  "2/2" para "1/3" nas abas), com o ledger 25 + 10.

- [x] ✅ **R2. Regressão do Insight** (navegador, en a 390 e pt-BR a 375)
  Pilares, atributos, conclusão por semana e por pilar continuam na tela; só o calendário saiu e entrou a lista de
  links (T11). `scrollWidth` 375.

- [x] ✅ **R3. `StatTile` sem limite de linhas no Perfil e no histórico** (navegador, rodada 2)
  No Perfil, os tiles "LEVEL", "TOTAL XP" e "STREAK" ("XP total: 0", "Sequência: 0 dias") seguem com 83 × 42 a 375 e
  88 × 42 a 390, sem corte. No histórico, "Feitas", "Taxa" e "Sequência" com as mesmas medidas, sem corte, nos dois
  idiomas. O link do Insight em en agora diz "See the history of …", igual ao do detalhe.

- [ ] 🔒 **I1. Cena atrás da barra de status e voltar fora do relógio** (iPhone, P16 passo 1)
  O navegador não tem barra de status nem recorte de tela.

- [ ] 🔒 **I2. Rodapé acima do indicador de início** (iPhone, P16 passo 2)
  Depende da área segura de baixo do aparelho.

- [ ] 🔒 **I3. Gesto de arrastar da borda para voltar** (iPhone, P16 passo 3)
  Só existe no `Stack` do iOS.

- [ ] 🔒 **I4. "+XP" com o driver nativo** (iPhone, P16 passo 4)
  O navegador anima em JS; no aparelho o `Animated` usa o driver nativo.

- [ ] 🔒 **I5. Pular pela tela da quest no aparelho** (iPhone, P16 passo 5)
  A folha usa o `Modal` do iOS.

- [ ] 🔒 **I6. Mês inteiro sem corte nas colunas** (iPhone, P16 passo 6)
  Fonte e largura reais do aparelho.

- [ ] 🔒 **I7. VoiceOver no texto do card** (iPhone, P16 passo 7)
  A dica "Toque para abrir a quest. Toque e segure para pular." e a ação "Pular" no rotor não chegam ao DOM do
  navegador.

- [ ] 🔒 **I8. Toque longo no aparelho** (iPhone, P16 passo 8)
  O tempo do toque longo e o retorno tátil são do iOS.
