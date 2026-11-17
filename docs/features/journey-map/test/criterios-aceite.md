# Critérios de Aceite (Checklist)

Feature `journey-map`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone ou sem
medição nesta rodada). Entre parênteses, o meio da verificação.

Ambiente: uma subida de `pnpm web` na porta 8081 e uma sessão do `agent-browser`. O programa veio do questionário
completo no navegador, com início em terça-feira, 17 de novembro de 2026. Os outros dias saíram do relógio deslocado
pelo init script (`hrpgClockOffsetMs` no `localStorage`, com `reload`).

- [x] ✅ **JM-D1 e JM-R1. Card da jornada é o primeiro do Insight no Dia 1** (navegador, en e pt-BR a 390 × 844; en a
  375 × 667 no ciclo 2)
  No Dia 1 o card "JOURNEY" / "JORNADA" aparece acima do compromisso e do radar, com a arte da fundação, o retrato do
  personagem num anel laranja e o nome "Foundation" / "Fundação" sobre a arte. Abaixo vêm "Day 1 · 1 of 21 foundation
  days" / "Dia 1 · 1 de 21 dias da fundação", a barra quase vazia e "See the journey" / "Ver a jornada" com a seta. Os
  números vêm de `journeyView` (teste "Dia 1 está no dia 1 de 21 da fundação (JM-R1)").

- [x] ✅ **JM-R1. Card no Dia 30 mostra a construção com 9 de 23** (unit e navegador, pt-BR 390 e en 375)
  Com o relógio em +29 dias, o card troca para a arte da construção e mostra "Dia 30 · 9 de 23 dias da construção" /
  "Day 30 · 9 of 23 building days", com a barra em cerca de 39%. O rótulo da tela fica "DIA 30 DE 66 · CONSTRUÇÃO".
  Sinal de pronto da spec, também coberto pelo teste "Dia 30 está no dia 9 de 23 da construção (JM-R1)" e pelo teste
  novo de `loadJourney`.

- [x] ✅ **JM-R2. Tela no Dia 30: passada concluída, atual destacada, futura escurecida** (navegador, pt-BR 390 e en
  375)
  Tocar no card abre `/journey` com o rótulo "DIA 30 DE 66 · CONSTRUÇÃO" e o título "Jornada". A fundação tem o selo
  "Concluída" com check verde e "Dias 1 a 21". A construção tem a borda laranja (`rgb(252, 106, 0)`, 1 px), o
  marcador, "VOCÊ ESTÁ AQUI", o nome, "Dia 30 · 9 de 23 dias da construção" e a barra. A consolidação aparece
  escurecida, com "Começa no Dia 45". Em en: "Completed", "YOU ARE HERE", "Starts on Day 45".

- [x] ✅ **JM-R2. Dia 50: fundação e construção concluídas, consolidação com 6 de 22** (unit e navegador, en e pt-BR
  a 375)
  Com +49 dias, o card mostra "Day 50 · 6 of 22 consolidation days" / "Dia 50 · 6 de 22 dias da consolidação". A tela
  mostra as duas primeiras regiões com "Completed" e a consolidação com borda, marcador e "YOU ARE HERE". Sinal de
  pronto da spec, também no teste "Dia 50: fundação e construção concluídas, consolidação em foco com 6 de 22 (JM-R2)".

- [x] ✅ **JM-R3. Dia 66 ainda é consolidação 22 de 22, sem concluir** (unit e navegador, pt-BR 375)
  Com +65 dias, o rótulo é "DIA 66 DE 66 · CONSOLIDAÇÃO" e o card mostra "Dia 66 · 22 de 22 dias da consolidação",
  barra cheia (309 de 309 pt) e o marcador. Não aparece selo.

- [x] ✅ **JM-R3. Depois do Dia 66 a jornada fica concluída** (unit e navegador, pt-BR 390 e en 375)
  Com +70 dias, o card mostra a consolidação, o selo "Concluída" / "Completed" no canto de cima à direita, "Ciclo
  completo · 66 de 66 dias" / "Cycle complete · 66 of 66 days", barra cheia e nenhum marcador (só a imagem da arte no
  card). O rótulo do card para o leitor de tela é "Jornada: ciclo completo, as três regiões concluídas". A tela mostra
  as três regiões com "Concluída" e "Dias 1 a 21", "Dias 22 a 44", "Dias 45 a 66", sem marcador, e o rótulo "CICLO
  COMPLETO".

- [x] ✅ **JM-R4 e JM-D3. Antes do Dia 1 o card some e a tela mostra as três regiões por vir** (unit e navegador,
  pt-BR 390)
  Com o programa do ciclo 2 marcado para começar em três dias (Dia −2), o Insight não tem o card nem o rótulo acima do
  título; o primeiro card é o compromisso. Aberta direto pela URL, `/journey` mostra só "Jornada" no cabeçalho, sem
  rótulo, e as três regiões escurecidas: "Começa no Dia 1", "Começa no Dia 22" e "Começa no Dia 45". Teste "Dia 0 e
  Dia −3 não têm região em foco (JM-R4)" e o teste novo de `loadJourney` com o Dia −2.

- [x] ✅ **JM-D5. O ciclo 2 recomeça a jornada na fundação** (unit e navegador, pt-BR 390 e en 375)
  Depois de confirmar a última revisão, a tela de fim de ciclo ofereceu "Começar o próximo ciclo". Com o novo contrato
  assinado, o card voltou para a fundação com "Dia 1 · 1 de 21 dias da fundação" e o marcador. A tela da jornada voltou
  a ter a fundação atual e as outras duas escurecidas. O teste novo "o ciclo seguinte recomeça a jornada na fundação,
  dia 1 de 21" cobre o mesmo caso contra o banco em memória.

- [x] ✅ **JM-D7. O retrato do marcador segue o nível de todos os ciclos** (unit)
  O marcador usa a faixa de `levelTier(levelForXp(total))`, e o total é o XP de todos os programas. Com 600 XP no
  ciclo 1 e 399 no ciclo 2 o retrato é da faixa 1; com 1 XP a mais (1000, nível 5) passa à faixa 2. Sem XP, faixa 1.
  No navegador o retrato mostrado foi o `tier_1.webp`, coerente com o nível 1 do programa de teste.

- [x] ✅ **F8. Toque duplo no card empilha uma tela só** (navegador, pt-BR 390)
  Dois cliques no card, no mesmo instante, abriram `/journey` uma vez. O botão de voltar levou ao Insight, e o voltar
  do navegador a partir dali foi para outra tela, não para uma segunda jornada.

- [x] ✅ **F8. Voltar pelo botão e pela URL direta** (navegador, pt-BR 390)
  Aberta pelo card, a jornada volta ao Insight pelo botão "Voltar". Carregada direto em `/journey` (reload na própria
  URL, com o estado do roteador zerado), o botão "Voltar" levou ao Insight sem aumentar o `history.length` (8 antes e
  depois), o que indica `replace` e não `push`.

- [x] ✅ **Estado de erro na tela da jornada** (navegador, en 375)
  Com `XpRepository.total()` forçado a lançar na memória da página, `/journey` mostrou o `BootError` com "Something
  went wrong." e "Try again". Desfeita a falha, "Try again" recarregou a tela com as regiões. No Insight a mesma falha
  derruba a tela inteira no `BootError`, como a revisão registrou.

- [x] ✅ **Estado sem programa na tela da jornada** (navegador, en 375)
  Com `ProgramRepository.getLatest()` forçado a devolver `null`, `/journey` mostrou o botão de voltar, o título
  "Journey" e "Your journey shows up here once the program starts.", sem rótulo acima do título.

- [x] ✅ **F9. Recorte das três artes mostra a trilha** (navegador, 390 e 375, mais 390 com densidade 3)
  Nas faixas de 324 × 184 pt da tela (309 a 324 pt de largura no card, 168 pt de altura), a trilha luminosa aparece
  nas três regiões: a fundação mostra o trecho em S do meio da arte (a imagem de 324 × 486 deslocada 166 pt para cima),
  e a construção e a consolidação mostram a trilha na metade direita. O nome da região sobre a arte se lê em todas, e o
  selo "Concluída" fica no canto sem cobrir o nome. Com densidade 3 a arte da fundação continua nítida, mesmo esticada
  1,22 vez (800 px de largura para 978 px físicos).

- [x] ✅ **Textos sem corte em pt-BR e en a 375** (navegador)
  A 375 × 667, medidos com `Range` no DOM: "Consolidation" 211,9 de 225 pt e "Consolidação" 208,9 de 225 pt numa
  linha, ao lado do marcador; "Dia 50 · 6 de 22 dias da consolidação" 288,6 de 309 pt e "Day 50 · 6 of 22
  consolidation days" numa linha; "Cycle complete · 66 of 66 days" 234 de 309 pt. Nenhum texto do card quebrou em duas
  linhas nem ficou com reticências.

- [x] ✅ **Card como link para o leitor de tela no web** (navegador)
  O card é um `div` com `role="link"`, `tabindex="0"` e `aria-label` "Journey: Foundation, day 1 of 21. Day 1 of 66" /
  "Jornada: Construção, dia 9 de 23. Dia 30 de 66". Cada região da tela tem `aria-label` próprio, por exemplo
  "Construção, dias 22 a 44: você está no dia 9 de 23" e "Consolidação, dias 45 a 66: começa no Dia 45".

- [ ] 🔒 **Dica do card e leitura por bloco no VoiceOver** (manual no iPhone)
  O `accessibilityHint` ("Abre as três regiões da jornada") não chega ao DOM no web, porque o react-native-web não
  traduz a dica. Falta ouvir no VoiceOver o card lido como link, com a dica, e cada região lida como um bloco só.

- [x] ✅ **Peso das artes até 250 000 B** (unit)
  `scenes.test.ts` confere a pasta `journey` com o limite `MAX_JOURNEY_ART_BYTES`. Os arquivos têm 181 022, 199 246 e
  164 346 B.

- [ ] 🔒 **Nitidez e rolagem no Expo Go** (manual no iPhone, JM-P1)
  Falta ver no aparelho a nitidez das três artes, a rolagem do Insight com o card novo e a fonte nativa nos nomes
  longos ("Consolidação" ocupa 209 de 225 pt no navegador; a fonte do iOS pode medir diferente).

- [x] ✅ **Paridade pt-BR e en** (unit)
  A árvore `journeyMap.*` existe nos dois idiomas; `parity.test.ts` passa na suíte inteira.
