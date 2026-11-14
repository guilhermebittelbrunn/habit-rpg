# Critérios de Aceite (Checklist)

Feature `low-findings-sweep` (cinco achados baixos: cabeçalho "index" na abertura, seletor do último card da `if-then`
sob o rodapé, toque no chip já marcado marcando edição, `EnergyIcon` do fallback no leitor de tela e info
`useIndexOf` do Biome). Status: ✅ verificado e correto, ❌ falha, 🔒 não verificado em execução (só no iPhone ou sem
repro). Entre parênteses, o instrumento. Os critérios vêm do §8 do `analyze/plan.md` e do "Verificar no `/test`" do
`review/review.md`. Textos de tela entre aspas, como o app mostrou.

Ambiente: `pnpm web` na porta 8081, sessão `lfs` do `agent-browser` com perfil temporário, saúde simulada. Respostas
para ter meditar como último card: A1 "Vai bem, mas quero evoluir"; Saúde e Mente; "Quero ganhar força e músculo";
"1 dia por semana"; "Não sei por onde começar"; "Nenhuma delas"; Academia; só "Vivo estressado e esgotado"; "Não faço
nada em especial"; "Redes sociais e celular"; "Durmo bem"; "Agora não"; "Como bem"; "Todo dia é parecido"; "Preciso de
estrutura"; nota 7; "Quero subir aos poucos"; "Uma hora ou mais"; manhã; S11 acordar, café da manhã e chegar em casa.
Plano resultante, nesta ordem: beber água, limite de redes sociais, treino de força (academia), caminhar, meditar. Dia 1
em sexta-feira, 13/11/2026.

Medidas de rolagem: `scrollTop` e máximo do `ScrollView`, fim da área rolável, topo do botão do rodapé e caixa do último
chip, lidas por `getBoundingClientRect` depois de 1,2 s.

- [x] ✅ **Abertura no primeiro uso sem cabeçalho "index"** (navegador, CPU 6× mais lenta, en, 390 × 844)
  Gravei a linha do tempo do DOM da rota `/` a cada quadro e a cada mutação, com o banco limpo. Com a correção, nenhum
  quadro teve o texto "index" nem elemento de cabeçalho: a marca "Habit RPG / 66 DAYS" aparece em ~0,5 s e a rota vai
  para `/welcome` em ~0,75 s, como antes. Controle negativo com o `app/_layout.tsx` de `HEAD`: quadros com "index /
  Habit RPG / 66 DAYS" e depois só "index", com um cabeçalho, por cerca de 125 ms antes do redirecionamento. O
  instrumento enxerga o defeito, e a correção remove o cabeçalho.

- [x] ✅ **Abertura com programa em andamento sem cabeçalho "index"** (navegador, CPU 6× mais lenta, en e pt-BR, 390 × 844)
  Com o programa iniciado, a rota `/` mostra a marca ("66 DAYS" em en, "66 DIAS" em pt-BR) e redireciona para
  `/today` em ~0,8 s. Nenhum quadro teve "index" ou cabeçalho nos dois idiomas. O redirecionamento de `/` continua o
  mesmo: Hoje com programa, onboarding sem programa.

- [x] ✅ **Título do documento e cabeçalho dos ajustes** (navegador, en e pt-BR)
  O `document.title` ficou "Habit RPG" em todos os quadros gravados, nos dois idiomas, sem "index". A rota `settings`,
  que a LFS-D1 manteve com o cabeçalho padrão, continua com o link "Back"/"Voltar" e o título "Settings"/"Ajustes".

- [x] ✅ **Seletor "Já faço isso" do último card aparece à vista** (navegador, pt-BR 390 × 844 e 375 × 667, en 375 × 667)
  Com a lista rolada à mão até o fim, tocar em "Já faço isso: ainda não" de meditar rola sozinho até o novo fim. A
  390 × 844 em pt-BR, o `scrollTop` foi de 701 para 871 (o máximo), e o último chip ("6+") ficou em y 646 a 690, acima
  do fim da área rolável (775) e do topo do botão "Revisar o plano" (788). A 375 × 667, em pt-BR e em en, a rolagem
  parou no máximo (1048 e 1070) com o último chip em y 469 a 513, acima do fim da área (598) e do rodapé (611). O
  `scrollToEnd` rodou depois de o conteúdo crescer: a rolagem sempre parou no máximo já com os sete chips.

- [x] ✅ **Seletor "Mudar o momento" do último card aparece à vista** (navegador, pt-BR 390 × 844 e 375 × 667, en 390 × 844)
  S11 com três momentos, então o card de meditar oferece três chips (acordar, café da manhã, chegar em casa). A
  390 × 844, nos dois idiomas, a rolagem parou no máximo (805) com o último chip em y 698 a 742, acima do fim da área
  (775). A 375 × 667 em pt-BR, parou em 982 (máximo) com o último chip em y 521 a 565, acima do fim da área (598). Os
  chips respondem ao toque: o chip marcado fecha o seletor e o chip "Acordar" trocou a frase para "After I wake up, I
  will meditate.".

- [x] ✅ **Abrir o seletor de um card do meio não rola a tela** (navegador, pt-BR 390 × 844)
  Com o `scrollTop` em 250, abrir "Já faço isso" do treino de força deixou a rolagem em 250, com os cinco chips à
  vista (y 675 a 719). No segundo caso, com o seletor do último card aberto e a rolagem em 871, subi até 571 e abri o
  seletor do treino de força: o de meditar fechou e a rolagem ficou em 571.

- [x] ✅ **Card do meio colado no rodapé fica fora do corte (LFS-D2)** (navegador, pt-BR 375 × 667)
  Posicionei o botão "Já faço isso" do treino de força com o fundo em y 594, colado no fim da área rolável (598).
  Abrir o seletor não rolou nada (`scrollTop` 257 antes e depois), e os chips ficaram em y 668 a 712, escondidos sob o
  rodapé, sem pista visual além do botão aberto. É o comportamento que a LFS-D2 previu e aceitou; vira a observação O1
  do relatório, sem reprovar.

- [x] ✅ **Tocar no chip de dias já marcado não marca o plano como editado** (navegador, pt-BR 390 × 844 e en 375 × 667)
  Plano sem resposta. Em meditar, o chip "0" vinha marcado pela sugestão; tocar nele fechou o seletor, a legenda
  continuou "Já faço isso: ainda não" e a `plan-review` não mostrou "Voltar ao plano sugerido". O mesmo valeu para o
  treino de força, com o chip "1" marcado pela resposta do B2, e para meditar em en ("not yet"; sem "Back to the
  suggested plan").

- [x] ✅ **Tocar na âncora já marcada não marca o plano como editado** (navegador, pt-BR 390 × 844 e en 375 × 667)
  Em meditar, "Café da manhã"/"Breakfast" vinha marcada como âncora padrão, sem escolha gravada. Tocar nela fechou o
  seletor sem mudar a frase, e a `plan-review` seguiu sem o botão de restaurar nos dois idiomas.

- [x] ✅ **Tocar num valor diferente continua marcando edição** (navegador, pt-BR 390 × 844 e en 390 × 844)
  Regressão do item 3. Em pt-BR, trocar o treino de força para "3" mudou o botão para "Já faço isso: 3 dias por
  semana" e a `plan-review` passou a mostrar "Voltar ao plano sugerido". Em en, trocar a âncora de meditar para
  "Waking up" fez aparecer "Back to the suggested plan". Nos dois casos, o botão de restaurar devolveu o plano
  sugerido (treino de volta a "1 dia por semana") e sumiu.

- [ ] 🔒 **Toque sem efeito limpa a mensagem de erro de edição** (leitura de código)
  O `usePlanDraft` chama `setEditErrorCode(null)` quando o valor tocado já está em vigor. Para ver isso na tela, uma
  edição anterior teria de falhar, e `setQuestAnchor`/`setQuestCurrentDays` só falham com entrada que a tela não
  produz. Não houve repro em execução; fica aceito só pela leitura, como o `review.md` registrou.

- [x] ✅ **Ícone do fallback da folha de energia fora do leitor de tela** (navegador, en 390 × 844, edição descartável)
  Tirei `energy_low` do `EXTRA_ART` em `src/features/illustrations/scenes.ts` para cair no fallback. Na opção "Low
  energy", o `svg` (22 × 22, em x 31, y 529) tem um `div` ancestral com `aria-hidden="true"`. Na árvore de
  acessibilidade, o radio "Low energy" só tem os textos "Low" e "Only the minimal versions today. After a quest's first
  3 weeks, the minimal version is worth half the XP.". Controle negativo com o `EnergySheet.tsx` de `HEAD`: o mesmo
  radio ganha um nó `image`, sem ancestral escondido. O ícone ficou no mesmo lugar e tamanho (22 × 22 em x 31, y 529;
  linha de 96 px nas duas versões). As duas edições foram desfeitas e o `git diff` do `scenes.ts` saiu vazio.

- [x] ✅ **Retratos de energia sem mudança** (navegador, en 390 × 844 e pt-BR 375 × 667)
  Com a arte empacotada, as três opções mostram o retrato de 80 × 80 em x 19, sem `svg`, em en ("Low/Normal/High
  energy") e em pt-BR ("Energia Baixa/Normal/Alta"). O ramo do `CroppedImage` não mudou.

- [x] ✅ **`pnpm check` sem o info `useIndexOf` e subida do B2 com a mesma igualdade** (Vitest, Biome)
  `pnpm check`: "Checked 460 files … No fixes applied.", sem "Found 1 info". O `answersUpgrade.test.ts` passa com
  19 casos, entre eles os dois novos: B2 `3` e B2 `["beginner"]` passam sem mudança. As quatro posições, o B2 ausente e
  o B2 desconhecido seguem verdes.

- [x] ✅ **Valor em vigor calculado como a tela marca** (Vitest)
  `inEffect.test.ts` com 7 casos: sugestão de dias e âncora padrão sem gravação contam como em vigor; outro valor não
  conta; a resposta gravada passa a ser a em vigor; quest que não pergunta os dias e quest fora do plano nunca têm
  valor em vigor. O caso novo cobre a resposta gravada acima do máximo, que conta como o máximo (o chip que a tela
  marca). Com a comparação alterada para recusar o máximo, só esse caso falhou, e os outros seis passaram.

- [ ] 🔒 **LFS-P1. Abertura a frio no Expo Go sem barra de título** (iPhone)
  O navegador não reproduz a abertura nativa. Com um programa em andamento, fechar o Expo Go e abrir o app: nenhuma
  barra de título acima da marca.

- [ ] 🔒 **LFS-P2. Rolagem animada até o seletor do último card no iOS** (iPhone)
  A animação do `scrollToEnd` no iOS não aparece no navegador. Na "Se… então…", abrir "Já faço isso" ou "Mudar o
  momento" no último card: os chips aparecem acima de "Revisar o plano", com rolagem suave.

- [ ] 🔒 **LFS-P3. VoiceOver na folha de energia com o fallback** (iPhone, só com build alterado)
  O fallback só aparece sem a arte, que vai empacotada. Com um build sem a arte, o VoiceOver deve ler só o rótulo de
  cada opção. Fica aceito pela leitura do código e pela árvore de acessibilidade do navegador.

## Rodada 2: seletor de qualquer card à vista

O item 2 passou a valer para o seletor de qualquer card, pelo `useScrollReveal` (posição por `measureLayout` contra o
`getInnerViewRef()`). O critério "Card do meio colado no rodapé fica fora do corte (LFS-D2)" da rodada 1 deixa de
valer e vira o controle negativo do R2-C1. Critérios R2-C1 a R2-C8 do §R2.7 do plano, mais os pontos do "Verificar no
`/test`" da rodada 2 do `review.md`. Mesmo plano e mesmas respostas da rodada 1, sessão nova `lfs2`, Dia 1 em sábado,
14/11/2026. Todas as aberturas foram feitas com clique direto no botão, sem rolagem prévia da ferramenta.

- [x] ✅ **R2-C1. Card do meio colado no rodapé: "Já faço isso" rola até os chips** (navegador, 375 × 667, pt-BR e en)
  Repro do O1: botão do treino de força com o fundo em y 594, área rolável até 598, `scrollTop` 257. Em pt-BR, a tela
  rolou sozinha para 387 (o valor que o plano calculou), com os chips em y 538 a 582, 16 acima do fim da área e abaixo
  do topo do rodapé (611). Em en, rolou para 409 e os chips também terminaram em 582; os 22 a mais vêm do texto de
  dica mais longo em inglês. Controle negativo: na rodada 1 os chips ficavam em 668 a 712 sem rolagem, e no R2-C7
  abaixo, sem a medida, ficaram em 690 a 734 em en.

- [x] ✅ **R2-C2. Card do meio colado no rodapé: "Mudar o momento" rola até os chips** (navegador, 375 × 667, pt-BR e en)
  Botão "Mudar o momento" do treino de força com o fundo em 594 (`scrollTop` 309). Nos dois idiomas a tela rolou para
  425, e os três chips, em duas fileiras, ficaram em y 486 a 582, com a mesma margem de 16.

- [x] ✅ **R2-C3. Card do meio colado no rodapé a 390 × 844** (navegador, pt-BR)
  Botão "Já faço isso" do treino de força com o fundo em 771 (`scrollTop` 80), área até 775 e rodapé em 788. A tela
  rolou para 210, com os chips em y 715 a 759.

- [x] ✅ **R2-C4. Seletor que já cabe na tela não rola** (navegador, 390 × 844 e 375 × 667, pt-BR)
  A 390 × 844, com `scrollTop` 250, abrir "Já faço isso" do treino de força deixou a rolagem em 250, com os chips em
  675 a 719, igual à rodada 1. A 375 × 667, com a lista no topo, abrir "Mudar o momento" de beber água deixou a
  rolagem em 0, com os chips em 349 a 445.

- [x] ✅ **R2-C5. Trocar de seletor com o conteúdo mudando de tamanho** (navegador, 390 × 844 e 375 × 667, pt-BR e en)
  A 390 × 844, com o seletor de meditar aberto (871), subi até 571 e abri "Já faço isso" do treino de força: o de
  meditar fechou e a rolagem ficou em 571, com os chips em 354 a 398. Conteúdo encolhendo no fim, a 375 × 667: com o
  seletor de dias de meditar aberto em 1048, tocar no "0" fechou o seletor e a rolagem caiu para o novo máximo, 878.
  Abrir em seguida "Mudar o momento" de meditar levou a tela a 982 (o máximo), com os chips em 469 a 565. A rolagem
  guardada acompanhou a queda, porque um valor velho (1048) teria decidido não rolar. Em en, o mesmo caminho saiu de
  1070 e chegou a 982. O repro literal do `review.md` (abrir "Mudar o momento" de caminhar com o de meditar aberto)
  não encolhe o conteúdo: dias e momento são estados separados, os dois seletores ficam abertos, o máximo sobe para
  1152 e a rolagem fica em 1048, com os chips de caminhar em 107 a 203.

- [x] ✅ **Toque logo depois de rolar não faz a tela subir** (navegador, CDP, 375 × 667, pt-BR)
  Com a lista no topo, mandei uma rolagem de roda de 257 e o toque no botão do treino de força 19 ms depois, antes do
  evento final de rolagem do react-native-web. No toque, o `scrollTop` já era 257. A tela desceu para 387, com os
  chips em 538 a 582, e não subiu.

- [x] ✅ **R2-C6. Último card continua indo até o fim** (navegador, 390 × 844 e 375 × 667, pt-BR e en)
  "Já faço isso" de meditar: 871 a 390 × 844 (último chip até 690), 1048 a 375 × 667 em pt-BR e 1070 em en (até
  513), sempre o máximo. "Mudar o momento" de meditar: 805 a 390 × 844 (até 742) e 982 a 375 × 667 nos dois idiomas
  (até 565). São os mesmos números da rodada 1.

- [x] ✅ **R2-C7. Sem a medida, a tela volta ao comportamento da rodada 1** (navegador, edição descartável, 375 × 667, en)
  Troquei no `useScrollReveal.ts` a leitura do `getInnerViewRef()` por `null`. O último card ("Já faço isso" de
  meditar) rolou até o fim (1070), e o card do O1 não rolou (257 → 257, chips escondidos em 690 a 734). Desfiz pela
  cópia e o `shasum` voltou a `5616a18…`. Com o arquivo restaurado, o mesmo repro voltou a rolar para 409.

- [x] ✅ **R2-C8. Regressão do item 3 e gates** (navegador pt-BR 390 × 844 e en 375 × 667; Vitest, `tsc`, Biome)
  Depois de tocar nos chips e nas âncoras já marcados, a `plan-review` não mostrou "Voltar ao plano sugerido" em
  pt-BR nem "Back to the suggested plan" em en. `pnpm test`: 81 arquivos e 1889 testes, com os 9 do
  `revealScroll.test.ts`. `pnpm typecheck` saiu 0. `pnpm check`: 463 arquivos, "No fixes applied", sem linha "Found".

- [x] ✅ **Sem aviso do `scrollEventThrottle` e sem regressão nas outras telas com `Screen`** (navegador, console)
  Depois da passada na `if-then`, na `plan-review` e na Hoje, o console não teve "You specified `onScroll` on a
  <ScrollView> but not `scrollEventThrottle`" nem erro. A `plan-review` rolou com a roda (685 → 385), e a Hoje chegou
  ao máximo dela (21).

- [x] ✅ **Regressão rápida dos itens 1 e 4** (navegador, en 390 × 844)
  O `app/_layout.tsx` e o `EnergySheet.tsx` estão com o mesmo `shasum` da rodada 1. A abertura com programa em
  andamento, a 6× de CPU, foi de `/` para `/today` sem "index" em quadro algum e com o título "Habit RPG". Na folha de
  energia com a arte, o radio "Low energy" tem só os textos na árvore de acessibilidade.

- [ ] 🔒 **LFS-P2 (reescrita). Rolagem até o seletor aberto no iPhone** (iPhone)
  O `measureLayout` contra o conteúdo no Fabric e a animação do iOS só se conferem no aparelho. Na "Se… então…": num
  card do meio parado logo acima do rodapé, os chips sobem até ficar acima de "Revisar o plano"; num card já à vista,
  nada rola; no último card, a tela vai até o fim. Vale também conferir o R2-C5 no nativo: fechar o seletor de meditar
  no fim da lista e abrir em seguida o "Mudar o momento" de meditar.
