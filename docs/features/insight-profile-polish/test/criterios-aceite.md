# Critérios de Aceite (Checklist)

Feature `insight-profile-polish` (Insight com constância de 14 dias e semana por quest e por pilar; Perfil como ficha
do personagem). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre
parênteses, o instrumento. T1 a T13 são os critérios da §10 do `analyze/plan.md`; E1 e E2 vêm da lista "Verificar no
`/test`" do `review/review.md` (os outros nove itens dela caem em T1 a T13); U1 e U2 são testes Vitest; R1 a R3 são a
regressão curta; A1 é a comparação com os artboards; I1 a I6 são o roteiro manual da P20 do `docs/PENDING.md`. Textos
de tela aparecem entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web --clear` na 8081, subido por mim (a porta estava livre). Sessão `ipp` do `agent-browser` com
perfil do Chrome em disco temporário, relógio deslocável por init script (`hrpgClockOffsetMs` no `localStorage`) e o
banco lido e alterado pelo console (`openDatabase()` achado em `__r.getModules()`). O questionário, respondido com a
segunda opção de cada pergunta, gerou `water` (7×), `social_media` (7×), `wake_on_time` (6×, offsets 1 a 6),
`in_bed_on_time` (7×) e `meditate` (3×, offsets 0, 2 e 4), início em 2026-11-11, foco Mente, tipo Buscador. Para os
outros dias, o programa foi recuado 13 dias (início 2026-10-29, hoje = Dia 14) e recebeu 38 conclusões fictícias nos
Dias 1 a 13, uma delas mínima. Os toques duplos foram eventos de ponteiro e `click` disparados no elemento da linha,
com o `router.push` contado por um invólucro no console.

- [x] ✅ **T1. Insight no Dia 1** (navegador, en e pt-BR, 390 × 844)
  Logo depois do questionário: 14 colunas, as 13 primeiras vazias e a de hoje com contorno tracejado laranja de 4 pt;
  cabeçalho "CONSISTENCY · 14 DAYS" com "—"; embaixo só "TODAY" (a primeira coluna está fora do programa). "BY QUEST" e
  "BY PILLAR" sem número de semana e com "Rates show up after the first day of the program."; "HISTORY BY QUEST" lista
  as 5 quests. Em pt-BR (relógio voltado ao Dia 1 do programa recuado): "CONSTÂNCIA · 14 DIAS", "—", "HOJE" e "As taxas
  aparecem depois do primeiro dia do programa." nos dois cards.

- [x] ✅ **T2. Hoje muda ao concluir** (navegador, en, 390 × 844)
  Dia 1 com 4 quests agendadas. Concluir "Drink water" na Hoje e voltar ao Insight: a coluna tracejada passou de 4 para
  24 pt (96 × 1/4) e o rótulo do gráfico, para "Today so far: 25%."; o cabeçalho continuou "—". "Undo completing Drink
  water" devolveu a coluna a 4 pt e o rótulo a "0%".

- [x] ✅ **T3. Programa no Dia 14** (navegador, en e pt-BR, 390 × 844)
  Alturas medidas, do Dia 1 ao Dia 14: 96, 48, 4, 72, 96, 24, 96, 96, 72, 58, 96, 58, 48 e 4 tracejado. Cada uma bate
  com feitas ÷ agendadas × 96 (4/4, 2/4, 0/5, 3/4, 5/5, 1/4, 4/4, 4/4, 3/4, 3/5, 4/4, 3/5, 2/4). O Dia 3, com 0 de 5,
  mostra o traço de 4 pt na cor da borda (`#2B241E`); as outras fechadas são laranja (`#FC6A00`). Embaixo, "DAY 1" /
  "TODAY". Cabeçalho "67%": 38 feitas ÷ 56 agendadas nos 13 dias fechados dá 67,86%, então o número arredonda para
  baixo. A coluna vazia de um dia do programa sem quest agendada apareceu no cenário do E2 (Dia 8, entre o traço do
  Dia 3 e a coluna tracejada de hoje).

- [x] ✅ **T4. Por quest e por pilar** (navegador, en e pt-BR, 390 × 844)
  Dia 14, "BY QUEST · WEEK 2" com "Only days that are over count." e as linhas na ordem do plano: Drink water 6/6 e
  Social media limit 6/6 em verde (`#629F3D`); Wake up on time 2/5 (40%) e In bed on time 4/6 (66%) em creme
  (`#EEE4D1`); Meditate 1/3 (33%) com rótulo, barra e número em laranja e seta. "BY PILLAR · WEEK 2" só com os pilares
  que têm quest, na ordem de `PILLARS`: Mind 33% em laranja, Rest 6/11 (54%) em creme, Fuel e Drive 100% em verde. Com
  o relógio no Dia 8: "WEEK 1" e as contagens dos 7 dias (Drink water 6/7, Social media limit 5/7, Wake up on time 3/6,
  In bed on time 3/7 em laranja, Meditate 2/3). Em pt-BR: "POR QUEST · SEMANA 2", "Contam só os dias que já
  terminaram.", "Meditar: 1 de 3 feitas, 33%, a mais baixa da semana. Abre a quest." e "Mente: 1 de 3 feitas, 33%, o
  mais baixo da semana".

- [x] ✅ **T5. Sem destaque** (navegador, en, 390 × 844)
  Cinco conclusões a mais na semana 2: Wake up on time 4/5 (80% exato), In bed on time 5/6, Meditate 3/3. As 5 linhas
  de quest e as 4 de pilar ficaram verdes, nenhuma laranja, nenhuma com seta; o único link da tela fora do histórico
  sumiu. As conclusões extras foram apagadas depois.

- [x] ✅ **T6. Link da mais baixa** (navegador, en, 390 × 844)
  A linha "Meditate" tem `role="link"`, 44 pt de altura (as outras têm 32) e a seta. O toque abriu `/quest/meditate`
  sem `date`, ou seja, hoje; como o Dia 14 é offset 6 e Meditar cai nos offsets 0, 2 e 4, a tela mostrou "Meditate is
  not in this day's plan.". Voltar levou ao Insight.

- [x] ✅ **T7. Fim do programa** (navegador, pt-BR, 390 × 844)
  Relógio no Dia 70: nenhuma coluna tracejada, as 14 colunas com o traço de 0% (nenhuma conclusão depois do Dia 13),
  cabeçalho "0%", embaixo "DIA 53" / "DIA 66", cards "POR QUEST · SEMANA 10" e "POR PILAR · SEMANA 10". Com todas em 0%,
  "Beber água", a primeira do plano, ficou como a mais baixa (empate da R229). O plano escreve "Dia 57" neste
  critério, mas 14 colunas terminando no Dia 66 começam no Dia 53, que é o que a R225 e o teste dela pedem. O erro é
  de conta no plano; o app está certo.

- [x] ✅ **T8. Perfil** (navegador, pt-BR, 390 × 844)
  Anel laranja de 2 pt com 100 × 100; dentro, recorte de 96 pt com fundo `#1A1613` e a folha de 492 × 492 deslocada
  375 pt para a esquerda e 12 pt para cima, o mesmo `-375px -12px / 492px` do artboard. Na imagem, um rosto só, de
  expressão calma, sem pedaço de outro rosto na borda. Com 1.220 XP: "Nível 5", "1.220 XP" à esquerda, "NÍVEL 6 ·
  1.440" à direita e a barra dourada (`#D9A43F`) em 50%. Os números batem com `levelProgress(1220)` (220 de 440 no
  nível) e com a conta da tela "Subiu de nível" (total + próximo − atual, mesmas chaves de formato). Tiles "SEQUÊNCIA 0
  dias" (o selo da Hoje também mostrou 0), "DIA 14/66" e "FEITAS 38", igual às 38 linhas de `completions`. A frase
  "Dias seguidos com pelo menos 80% das quests do dia." fica embaixo.

- [x] ✅ **T9. Pilares** (navegador, pt-BR e en, 390 × 844 e 375 × 667)
  "PILARES" / "0–100" e 7 linhas na ordem Corpo 70, Mente · foco 35 (laranja), Sono 60, Alimentação 55, Garra 55,
  Relações 60, Propósito 60, com os valores da tabela `profiles`. Em en: Body, Mind · focus, Rest, Fuel, Drive,
  Connection, Purpose. Os cards "Tipo de reset" e "Foco do programa" não existem mais; o cabeçalho dos hábitos formados
  diz "TIPO BUSCADOR · FOCO MENTE" (en: "SEEKER TYPE · MIND FOCUS").

- [x] ✅ **T10. Troca de faixa** (navegador, pt-BR, 390 × 844)
  Uma linha fictícia `week` de 1.000 XP no `xp_ledger`: "Nível 5", "1.000 XP", "NÍVEL 6 · 1.440", barra em 0%;
  `levelTier(5)` = 2. O avatar continuou o recorte de `character_sheet.webp`, porque `tier_2` não existe.

- [x] ✅ **T11. Sem imagem** (navegador, pt-BR, 390 × 844)
  Init script trocando, no setter de `HTMLImageElement.prototype.src`, o endereço da folha por um que não é imagem. O
  anel laranja ficou com o círculo liso de 96 pt na cor `#1A1613`, sem `img` dentro; nível, barra, tiles, pilares e
  hábitos formados continuaram iguais.

- [x] ✅ **T12. Telas pequenas e idiomas** (navegador, pt-BR e en, 375 × 667)
  `document.documentElement.scrollWidth` = 375 no Insight e no Perfil, nos dois idiomas. Nenhum texto com reticências
  nem estourando a caixa. "Limite de redes sociais" quebra em duas linhas (44 pt) e cabe; em en, todos os nomes cabem
  em uma. Colunas da constância com 18 pt. Os três tiles cabem lado a lado. Com o foco trocado no banco para
  Alimentação: "Alimentação · foco" quebra em duas linhas em 375 e cabe em uma em 390; "Fuel · focus" cabe em uma.
  Nenhuma chave crua em en.

- [x] ✅ **T13. Leitor de tela (pelo DOM)** (navegador, en e pt-BR)
  Cada linha da semana e de pilar é um elemento com o rótulo completo ("Rest: 6 of 11 done, 54%"); a linha laranja é
  `role="link"` com "… the lowest of the week. Opens the quest."; o gráfico é um `role="img"` com uma frase só ("Daily
  completion over the last 14 days: 67% on the days that are over. Today so far: 0%."). No Perfil, os tiles ficam fora
  do grupo do nível. O texto do nível aparece duas vezes na árvore do navegador: no grupo ("Nível 5: 1.220 XP; o nível
  6 começa em 1.440") e no `progressbar` de dentro, com o mesmo rótulo. No iPhone o grupo `accessible` engole o filho;
  a leitura real fica no I6.

- [x] ✅ **E1. Toque duplo nos links do Insight** (navegador + contagem de `router.push`, en, 390 × 844)
  Dois toques na mesma linha com 40, 100 e 250 ms de intervalo: um `router.push` só, uma tela, e um voltar leva ao
  Insight. Vale para a linha laranja (`/quest/meditate`) e para "See the history of Meditate"
  (`/quest/meditate/history`). Controle com 600 ms: dois `push`, duas telas empilhadas, dois voltar até o Insight. O
  controle mostra que o método empilha telas quando a trava não age.

- [x] ✅ **E2. Semana sem nada agendado nos dias fechados** (navegador + banco, en e pt-BR, 390 × 844)
  Plano da semana 2 trocado no banco por só `wake_on_time` (offsets 1 a 6) e relógio no Dia 9: o último dia fechado é
  o Dia 8, offset 0, sem quest. Os dois cards mostraram "BY QUEST · WEEK 2" / "BY PILLAR · WEEK 2" com "No quest was
  scheduled on the days of this week that are over." e, em pt-BR, "POR QUEST · SEMANA 2" com "Nenhuma quest estava
  agendada nos dias desta semana que já terminaram.". O texto do Dia 1 não apareceu. O plano foi restaurado depois.

- [x] ✅ **U1. Suíte inteira** (Vitest)
  `pnpm test`: 57 arquivos, 1228 testes, todos passando, com o teste novo do U2. `pnpm typecheck` e `pnpm check`
  saíram com 0.

- [x] ✅ **U2. Conclusão com data depois de hoje fica fora de "Feitas"** (Vitest + mutação)
  Teste novo em `src/engine/__tests__/insightScreens.test.ts`, bloco R230. Mutação de `profile.ts` contando até o
  Dia 66 em vez de até hoje: só o teste novo falhou, ou seja, a suíte anterior deixava essa mutação passar. Outras três
  mutações, cada uma desfeita e conferida com `cmp`: `>=` virando `>` em `reachesAdvance` (3 falhas, entre elas "80%
  exato avança e 79% não"); o dia aberto entrando na taxa (3 falhas da R226); `barHeight` sem o mínimo (3 falhas em
  `meter.test.ts`). No navegador, o Dia 1 com conclusões fictícias nos Dias 2 a 13 mostrou "4 quests feitas no
  programa".

- [x] ✅ **R1. Hoje** (navegador, pt-BR, 390 × 844)
  Dia 14: "Dia 14 de 66. Hoje · qua., 11 de nov.", o resgate de "Acordar no horário", 4 quests a fazer, selo "Nv 5" com
  "1.220 XP" igual ao Perfil.

- [x] ✅ **R2. Tela da quest pela Hoje** (navegador, pt-BR, 390 × 844)
  O toque no card de "Beber água" abriu `/quest/water?date=2026-11-11` com "10 seguidas", "SEMANA 2" e "6/7"; voltar
  levou à Hoje.

- [x] ✅ **R3. Histórico da quest pelo Insight** (navegador, pt-BR, 390 × 844)
  "Ver o histórico de Beber água" abriu `/quest/water/history` com "novembro de 2026"; voltar levou ao Insight.

- [x] ✅ **A1. Comparação com os artboards** (navegador + `Insight.dc.html` e `Profile.dc.html`)
  A ordem e a hierarquia dos blocos batem com os dois artboards. As diferenças encontradas são todas decisões do plano:
  sem o rótulo do dia acima do título, sem o card de hábitos formados e sem a escala "0–200" no Insight (D399); card
  "Histórico por quest" a mais (D391); barra de nível dourada com dois rótulos em vez da laranja com um (D393); título
  "Perfil" e nenhuma faixa de cena no topo (D399); linhas de hábito formado sem cena nem troféu. A frase "Contam só os
  dias que já terminaram." no card por quest não está no artboard; é a chave `insight.week.note` do plano.

- [ ] 🔒 **I1. Barra tracejada no iOS** (roteiro manual, P20 passo 2)
- [ ] 🔒 **I2. Barra de hoje sobe ao concluir no Expo Go** (roteiro manual, P20 passo 2)
- [ ] 🔒 **I3. Linha laranja abre a quest e o toque duplo abre uma tela só** (roteiro manual, P20 passo 3)
- [ ] 🔒 **I4. Recorte do avatar nítido em tela 3x** (roteiro manual, P20 passo 4)
- [ ] 🔒 **I5. "Texto Maior" no máximo sem corte** (roteiro manual, P20 passo 5)
- [ ] 🔒 **I6. VoiceOver lendo linhas, link, gráfico e o nível uma vez só** (roteiro manual, P20 passo 6)

Total: 21 ✅, 0 ❌, 6 🔒.
