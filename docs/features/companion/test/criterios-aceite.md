# Critérios de Aceite (Checklist)

Feature `companion`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre
parênteses, o meio da verificação e onde foi conferido.

Ambiente: uma subida de `CI=1 pnpm web` na porta 8081 e uma sessão do `agent-browser`. O programa veio do questionário
completo no navegador, em en, começando hoje (terça, 17/11/2026), com o vício "Pornografia" marcado e o contrato de 7
dias. Os outros dias saíram do relógio deslocado pelo init script (`hrpgClockOffsetMs` no `localStorage`, com
`reload`). Os casos sem arte, sem medalha e sem programa foram simulados na memória da página, sem tocar em arquivo.

Resultado: 23 ✅, 2 ❌, 2 🔒.

- [x] ✅ **CP-R1 a CP-R5 e CP-R8. O estágio da Brasa sai da fase do programa** (unit)
  `companionStage` devolve filhote na fundação (Dias 1, 10 e 21), jovem na construção (22, 30 e 44) e adulta na
  consolidação (45, 50 e 66). Depois do Dia 66 continua adulta (67 e 140, regra provisória CP-Q2) e antes do Dia 1 é
  filhote (0 e −2). O mapa cobre todas as fases com estágios conhecidos. A regra vem do PRODUCT-SPEC (§ Fases dos 66
  dias › Companheiro) e os limites vêm de `programPhase`, sem número novo. `companion.test.ts` passa dentro da suíte
  inteira.

- [x] ✅ **C1. Perfil na fundação mostra o filhote** (navegador, en 390 nos Dias 1 e 10, en e pt-BR 375 no Dia 2)
  Logo abaixo do cabeçalho aparece um card com o retrato `companion_kit.webp` num círculo de 72 × 72 pt
  (`border-radius: 36px`, `overflow: hidden`), "COMPANION" / "COMPANHEIRO" em caixa alta (JetBrains Mono 11 px),
  "Brasa" (Unbounded 18 px) e "Fox kit" / "Filhote de raposa" (Inter 13 px). O retrato fica dentro de um nó
  `aria-hidden="true"`.

- [x] ✅ **C2. Perfil na construção mostra a raposa jovem** (navegador, en 390, Dia 30)
  Com o relógio em +29 dias, o card troca para `companion_young.webp` e "Young fox". A ponta da cauda em chama encosta
  na borda do círculo e perde um pedaço, como o plano previa; a raposa continua inteira e reconhecível.

- [x] ✅ **C3 e C4. Perfil na consolidação e depois do Dia 66 mostra a adulta** (navegador, en 375 no Dia 50, pt-BR 390
  no Dia 71)
  No Dia 50 o card mostra `companion_adult.webp` e "Adult fox". No Dia 71, com o Perfil marcando "Dia 66/66", o card
  continua com a adulta e "Raposa adulta".

- [x] ✅ **C6. No ciclo seguinte a Brasa volta a filhote** (navegador, pt-BR 390)
  Depois da revisão da semana 10 e de "Começar o próximo ciclo", a Hoje abre no Dia 1 de 66 e o Perfil volta a
  `companion_kit.webp` com "Filhote de raposa". O programa novo começa em 26/01/2027 pelo relógio deslocado.

- [x] ✅ **C5. Perfil sem programa não mostra o card** (navegador, pt-BR 390)
  Com `ProgramRepository.prototype.getLatest` devolvendo `null` na memória da página, o Perfil mostra só "Seu nível e
  seus hábitos formados aparecem aqui." e nenhum card da Brasa. Pelo caminho normal o app nem chega ao Perfil sem
  programa: a Hoje leva às boas-vindas do questionário.

- [x] ✅ **C13. Perfil sem a arte do estágio fica como antes** (navegador, pt-BR 390)
  Com as 7 entradas de `COMPANION_ART` trocadas por `null` na memória, o Perfil volta a mostrar o cabeçalho e logo
  abaixo os tiles de sequência, dia e feitas, sem card e sem espaço vazio entre eles.

- [x] ✅ **Card do Perfil cabe no iPhone SE nos dois idiomas** (navegador, 375 × 667, en e pt-BR)
  O bloco de texto ocupa 70 pt de largura em en ("Adult fox", o texto en mais longo) e 106 pt em pt-BR ("Filhote de
  raposa"), começando em x 117 dentro de uma linha de 294 pt. Nenhum texto quebra linha e `scrollWidth` é igual a
  `clientWidth` em todos.

- [x] ✅ **Textos e rótulo de acessibilidade nos dois idiomas** (unit e navegador)
  A linha do card tem `aria-label` "Companion Brasa. Fox kit." / "Companheiro Brasa. Filhote de raposa.", e o mesmo
  vale para "Young fox"/"Raposa jovem" e "Adult fox"/"Raposa adulta" nas fases certas. O teste novo
  `companionTexts.test.ts` fixa as seis frases exatas, o rótulo e o nome "Brasa" igual nos dois idiomas. O teste de
  paridade passa.

- [ ] 🔒 **VoiceOver lê o card do Perfil como um elemento só** (iPhone, CP-P1)
  No navegador o `aria-label` está no nó da linha, mas o react-native-web não dá papel a esse nó e a árvore de
  acessibilidade do Chrome mostra os três textos soltos. Só o VoiceOver no iPhone confirma a leitura de uma vez.

- [x] ✅ **C7. Resgate de quest comum mostra a raposa puxando o cadarço** (navegador, pt-BR 390 com Beber água, en
  375 com Limite de redes sociais)
  Duas ocorrências perdidas abrem "RESGATE · BEBER ÁGUA" / "RESCUE · SOCIAL MEDIA LIMIT" com `companion_lace.webp`.
  A arte renderiza com 84 × 56 pt e o quadro de 56 × 56 pt mostra de 0,20 a 0,87 da largura: a cabeça da raposa, o
  cadarço na boca e parte do tênis. O botão "Fazer a versão mínima agora" concluiu a água e tirou o aviso.

- [x] ✅ **C8. Resgate de quest de vício continua com a recaída** (navegador, pt-BR 390 e en 375)
  `no_porn`, ligado ao vício marcado, entra em resgate com `vice_relapse.webp` inteira em 56 × 56 pt
  (`background-size: cover` numa arte quadrada). Em en o aviso diz "RESCUE · NO PORN" e manda fazer o substituto.
  No mesmo dia, a quest comum ao lado mostra o laço.

- [x] ✅ **Resgate sem o laço volta à cena de resgate** (navegador, pt-BR 390, ciclo 2)
  Com `COMPANION_ART` em `null`, o resgate de Beber água mostra `rescue.webp`. A cadeia inteira, incluindo a cena da
  quest quando falta também `rescue`, está no Vitest (`scenes.test.ts`, `companionFallback.test.ts`).

- [ ] ❌ **C9. Abertura da revisão com a Brasa visível acima do texto** (navegador, en e pt-BR, 390 e 375)
  O fundo é `companion_notebook.webp` nos quatro casos, mas a raposa só aparece de verdade a 390. A arte preenche a
  tela pela altura, então a janela horizontal (0,45 a 0,76 a 390) inclui a raposa inteira, mas a cabeça dela fica na
  altura do título. A 390 o título "Review time"/"Hora da revisão" ocupa y 472 a 512 e o que fica acima dele são as
  orelhas e o topo da cabeça; os olhos fechados e o focinho ficam atrás do título. A 375 o título sobe para y 295 a
  335 (en) e 255 a 335 (pt-BR, em duas linhas), e só as pontas das orelhas aparecem, sob o véu. No SE ninguém
  reconhece uma raposa dormindo no caderno. O foco y (0,5) não muda nada, porque a cena já ocupa a altura inteira.
  Tiles, "Começar a revisão" e "Agora não" estão iguais.

- [x] ✅ **Revisão sem o caderno volta a `review_intro`** (navegador, pt-BR 390)
  Com `COMPANION_ART` em `null`, "Revisar agora" na Hoje abre a revisão com `review_intro.webp` de fundo.

- [ ] ❌ **C10. Dia completo com a raposa e o punho visíveis** (navegador, en 390 no Dia 1, pt-BR 375 no Dia 8)
  O fundo é `companion_fistbump.webp`. A 390 a janela vai de 0,52 a 0,83 da largura: entram o punho e a raposa
  inteira, e a cauda em chama fica toda de fora. O título "Day complete" (y 422 a 462) passa exatamente sobre o toque
  de punho e sobre o olho e o focinho da raposa, e os tiles e o card de nível cobrem o corpo dela. Acima do texto
  aparecem o céu de chuva, os prédios e as orelhas com o topo da cabeça. A 375 o título fica em y 245 a 285: as
  orelhas aparecem entre o subtítulo e os tiles, e o punho fica atrás do tile "XP DE HOJE". Os números não mudaram:
  "+130", "105 from quests + 25 bonus" no Dia 1 e "+165", "140 das quests + 25 de bônus" no Dia 8.

- [x] ✅ **Dia completo sem o punho volta a `celebration`** (navegador, pt-BR 390, ciclo 2)
  Com `COMPANION_ART` em `null`, concluir a última quest do Dia 1 do ciclo 2 abre "Dia completo" com
  `celebration.webp` de fundo (1266 × 844 em `left: -438`, igual ao de antes da feature).

- [x] ✅ **C11 e D1. Subiu de nível com o espírito acima do selo, sem cobri-lo** (navegador, en 390 e 375, pt-BR 375
  nas faixas 1 e 2)
  Nos três casos o rosto tem 220 pt (`faceSize`). O espírito tem 88 pt de imagem, anel de 94 pt e halo de 110 pt,
  alinhado à direita do retrato. A 390 o halo vai até y 326 e o selo começa em y 326: encostam sem sobrepor, e o anel
  dourado termina 8 pt acima do selo. A 375 os números deslocam juntos (halo até 237,5, selo a partir de 237,5). O
  espírito fica dentro do círculo do retrato, no quadrante de baixo à direita. Na faixa 1 cobre o ombro e o lado
  direito do queixo; na faixa 2, o ombro e a mão. Os olhos do personagem ficam cerca de 30 pt acima do anel. A faixa
  nova em pt-BR ("Faixa nova: 2 de 4. O personagem muda de visual.", em duas linhas) não encolhe o rosto.

- [x] ✅ **D1 em altura menor que a de um iPhone** (navegador, 375 de largura com 647, 600 e 560 de altura)
  A 375 × 647 (SE menos a barra de status) o rosto continua com 220 pt. Ele só encolhe abaixo disso: 186 pt a 600 de
  altura e 146 pt a 560. Com 146 pt o anel do espírito começa logo abaixo do olho direito do personagem e cobre a
  bochecha e a boca. Nenhum iPhone do escopo chega a essa altura, então registro como limite, não como defeito.

- [x] ✅ **C12. Marco com o espírito no canto da medalha** (navegador, pt-BR 375 e en 390)
  A 390 a medalha `streak_7` tem 200 × 200 pt em x 95, y 116, e o espírito tem 80 pt de imagem (halo de 102 pt)
  alinhado ao canto de baixo à direita. Ele cobre o quarto de baixo à direita do aro de bronze e encosta na ponta da
  chama do emblema, que continua legível. O número "7" (Unbounded 36 px) começa em y 320, abaixo do halo (y 316). A
  375 os números são 199 pt de medalha e 79,6 pt de espírito, com o "7" em y 211. As pílulas 7/14/30/50 (7 marcada) e
  o bônus "+50 XP" estão como antes.

- [x] ✅ **Entrada do espírito no marco** (navegador, amostragem a cada 60 ms, pt-BR 375)
  A medalha cresce de 60 a 206 pt e assenta em 199 pt até cerca de 420 ms. Nesse tempo o espírito fica com opacidade
  0. Ele aparece por volta de 480 ms, passa de 62 para 82 pt e assenta em 79,6 pt perto de 1 s. As duas animações não
  se somam na tela, porque o espírito só aparece depois que a medalha termina.

- [x] ✅ **D2. Marco sem a medalha põe o espírito ao lado da chama** (navegador, pt-BR 375 e 390)
  Com `EXTRA_ART.streak_7` em `null`, o herói é a chama com o número (bloco de 52 × 96 pt, centrado: x 161,5 a 213,5
  a 375). O espírito tem 38,4 pt de imagem e 60,4 pt de halo, de x 213,5 a 273,9 a 375 e de 221 a 281,4 a 390, dentro
  da tela, com a base alinhada à do bloco. O centro do herói não muda. Com 38 pt só se vê a chama do espírito, não a
  raposa, e o círculo cai sobre o rosto do personagem no fundo `celebration`.

- [x] ✅ **Nível e marco sem o espírito ficam como antes** (navegador, pt-BR 390)
  Com `COMPANION_ART` em `null`, "Nível 2" mostra o retrato de 220 pt e o selo sem nenhum elemento da Brasa, e
  "7 dias seguidos" mostra a medalha de 200 pt sozinha.

- [x] ✅ **Arte da Brasa nas celebrações é decorativa** (navegador)
  O espírito no nível e no marco, o retrato do card, a miniatura do resgate e os fundos ficam dentro de nós
  `aria-hidden="true"`.

- [x] ✅ **Nada de regra, XP ou plano muda** (unit)
  `pnpm test` passa inteiro: 101 arquivos e 2361 testes, com as quatro features da rodada no mesmo working tree. O
  diff do motor desta feature se limita a `types.ts`, `constants.ts`, `xp/companion.ts` e `xp/index.ts`, sem migration
  e sem mudança de export. As fixtures `life-reset-run-1/2` não existem como arquivo no repositório.

- [ ] 🔒 **Nitidez das artes e borda do círculo no iPhone** (iPhone, CP-P1)
  A nitidez a 3x no Expo Go e a borda do círculo do espírito sobre o fundo liso só dá para ver no aparelho.

- [x] ✅ **Paridade de idiomas** (unit)
  `companion.name`, `companion.stage.*` e `profile.companion.*` têm a mesma árvore em pt-BR e en, e `parity.test.ts`
  passa.
