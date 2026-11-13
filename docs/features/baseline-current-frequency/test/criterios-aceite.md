# Critérios de Aceite (Checklist)

Feature `baseline-current-frequency` (fatia 2 da `engine-baseline-frequency`: "Você já faz isso?" por quest no plano).
Status: ✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o instrumento. BCF-T1 a
BCF-T10 vêm da seção 8 do `analyze/plan.md`; os outros itens vêm da seção 9 do plano e do "Verificar no `/test`" do
`review/review.md`. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm exec expo start --web --port 8091`, sessão `bcf` do `agent-browser` com perfil em disco
temporário, saúde simulada (`typical`: 7.692 passos, 3 treinos por semana, 7,5 h de sono). Respostas base: A1 "Vai bem,
mas quero evoluir"; A2 Saúde e Mente; B1 "Ganhar força"; B2 "1 dia por semana"; B3 "Não sei por onde começar"; B4
"Nenhuma"; B5 Academia; C1 só "Vivo estressado e esgotado"; C2 "Não faço nada em especial"; V1 "Nenhum"; S1 "Durmo bem";
S2 "Agora não"; S4 "Como bem"; S5 "Todo dia é parecido"; S6 "Preciso de estrutura"; S7 7; S8 "Quero subir aos poucos";
S9 "Uma hora ou mais"; S10 manhã; S11 acordar, café da manhã e jantar. Dia 1 em sexta-feira, 13/11/2026. As variações
de resposta (diário e abstinência) entraram como rascunho novo gravado pelo console, sem refazer as telas do
questionário.

- [x] ✅ **Sem resposta, o plano é idêntico ao de hoje** (navegador + script contra o motor de `HEAD`)
  Com as respostas base e nenhuma pergunta tocada, o `if-then` mostrou água 7×, limite de redes 7×, treino de força 2×
  (sexta e segunda), caminhar 7× e meditar 3× (sábado, segunda e quarta), em pt-BR e em en. Copiei o rascunho de
  respostas e a leitura de saúde da sessão do navegador e montei o plano com o motor de `HEAD` (`3f0689d`, antes desta
  fatia) e com o do working tree: os dois `Plan` saíram iguais campo a campo (`toEqual`), e os dias batem com os da
  tela. Sem edição, a `plan-review` não mostra "Voltar ao plano sugerido".

- [x] ✅ **BCF-T1. Sugestão marcada** (navegador, pt-BR e en, 390 × 844)
  O treino de força mostra "Já faço isso: 1 dia por semana" / "Already doing it: 1 day a week" e fica em 2×, pela regra
  da dose: os 3 treinos simulados não vencem o B2 (BF-R5). Meditar mostra "Já faço isso: ainda não" / "Already doing
  it: not yet" e fica em 3×, porque `DEFAULT_CURRENT_DAYS = 0` (provisória, BCF-Q1). O plural em pt-BR sai certo: com 0
  o botão lê "ainda não" (chave `_zero`), com 1 lê "1 dia por semana".

- [x] ✅ **BCF-T2. Mudar o treino para "4+"** (navegador, pt-BR 390 × 844 e en 375 × 667)
  Escolher "4+" no treino de força fecha o seletor, muda a legenda para "4× POR SEMANA", marca sexta, sábado, segunda e
  quarta na fileira e troca o botão para "Já faço isso: 4 dias ou mais" / "Already doing it: 4 days or more". O teto
  da pergunta é 4 (alvo da quest), com as opções 0, 1, 2, 3 e "4+". Meditar, que vem depois, manteve os dias.

- [x] ✅ **BCF-T3. Mudar outra quest: meditar com 5, 1 e 0** (navegador, pt-BR 390 × 844)
  Com 5, meditar passa a "5× POR SEMANA" em sábado, domingo, segunda, quarta e quinta, e o botão lê "5 dias por
  semana". Com 1, o botão lê "1 dia por semana" e a frequência volta a 3×, porque a resposta só sobe a frequência
  (BCF-D5). Com 0, o botão volta a "ainda não" e meditar fica em 3× (sábado, segunda e quarta). As opções vão de 0 a
  "6+", porque o alvo de meditar é 6×.

- [x] ✅ **BCF-T4 / BCF-Q6. Quest a 7× e os dias das quests seguintes** (navegador, pt-BR 375 × 667, + script)
  Com A2 Mente e Saúde, nessa ordem, o plano fica água, limite de redes, meditar 3× (sexta, domingo e terça), diário 3×
  (sábado, segunda e quarta) e treino de força 2× (domingo e quarta). Responder 7 no diário leva o diário a 7× (a
  semana inteira, botão "Já faço isso: 7 dias por semana") e muda os dias do treino de força, que vem depois, para
  sábado e terça. A frequência do treino não muda, e meditar, que vem antes, também não. É o efeito do deslocamento
  aceito na BCF-Q6. Numa varredura pelo motor (1.080 combinações de C1, S6, B1, S2, A2 e S9 tentadas), apareceram 126
  casos de quest de teto 7 que pergunta, e em 63 deles responder 7 mudou os dias de alguma quest seguinte. Com A2
  Saúde e Mente, nessa ordem, o diário fica por último nos 12 casos que li, e nada muda.

- [x] ✅ **BCF-T5. Quests sem a pergunta** (navegador, en 375 × 667, e testes do motor)
  Com as respostas base, água, limite de redes sociais e caminhar (`steps`, início igual ao alvo) não têm o botão. Com
  A2 Disciplina e Saúde, V1 e D1 "Álcool", D2 "tédio" e S6 "Quero render no meu máximo", o plano traz água, limite de
  redes, leitura, bloco de foco, "Sem álcool" 3× e preparar o ambiente, e nenhum card tem "Already doing it". Sono e
  flexões no nível 4 (dose já no alvo, BCF-R2) estão cobertos em `currentDays.test.ts`.

- [x] ✅ **BCF-T6. iPhone SE: área de toque dos chips e quebra da fileira** (navegador, 375 × 667, pt-BR e en)
  Todo chip de um dígito mede 44 × 44 pt, inclusive o "0", e "4+" e "6+" medem 53 pt de largura. Meditar (0 a 6+)
  quebra em 5 + 2 a 375 e em 6 + 1 a 390; o diário (teto 7) quebra em 5 + 3 a 375. Na quest de teto 7 o último chip lê
  "7", sem "+" (desvio 1 do `handoff.md`), e o rótulo de acessibilidade é "Diário: 7 dias por semana". A explicação lê
  "A semana 1 parte do que você já faz, até 7× por semana." / "Week 1 starts from what you already do, up to 7× a
  week."

- [x] ✅ **BCF-T7. Revisão do plano: restaurar e trocar** (navegador, pt-BR 390 × 844)
  Depois de responder, a `plan-review` mostra "Voltar ao plano sugerido" (o `review.md` chama de "Restaurar o plano
  sugerido"; o texto da tela é esse). Trocar o treino de força por flexões leva a quest nova sem a resposta "4+": no
  `if-then`, flexões aparecem com a sugestão "1 dia por semana" e 2× (BCF-R9). Tocar em "Voltar ao plano sugerido"
  devolve o treino de força em 2× com "1 dia por semana", meditar em "ainda não", e o botão some da `plan-review`.

- [x] ✅ **BCF-T8. Voltar da revisão mantém as respostas** (navegador, pt-BR 390 × 844)
  Da `plan-review`, o voltar do navegador leva ao `if-then` com o treino em "4 dias ou mais" (4×) e meditar em "ainda
  não" (3×), como estavam. O `useOnboardingSession` guarda a seleção com `currentDays` na memória da sessão.

- [x] ✅ **BCF-T9. Resumo da jornada, plano gravado e Hoje da semana 1** (navegador + banco, en 375 × 667)
  Com o treino em 4+ e meditar em 5, "Your week 1" mostra o treino em 4× (sexta, sábado, segunda e quarta) e meditar em
  5× (sábado, domingo, segunda, quarta e quinta). Depois de "Start today", contrato de 14 dias assinado e lembretes em
  "Not now", o `plan_weeks` da semana 1 ficou com `strength_training 4x [0,1,3,5]` e `meditate 5x [1,2,3,5,6]`. Na Hoje,
  percorrendo os Dias 1 a 7 com "Next day", o treino aparece nos Dias 1, 2, 4 e 6 e meditar nos Dias 2, 3, 4, 6 e 7.

- [x] ✅ **BCF-T10. Inglês e papéis de acessibilidade no navegador** (navegador, en 390 e 375, pt-BR 390 e 375)
  Botão, pergunta, explicação e chips aparecem traduzidos. O botão expõe "Meditate, Already doing it: not yet. Change
  the answer". A fileira é `role="radiogroup"`, cada chip é `role="radio"` com rótulo completo ("Meditate: 1 day a
  week", "Strength training (gym): 4 days a week or more"), e em todas as fileiras abertas só o chip marcado tem
  `aria-checked="true"`; os outros têm `"false"`.

- [x] ✅ **Botão no fim da tela alcançável rolando** (navegador, pt-BR 390 × 844)
  Rolando a tela até o fim com a roda do mouse, sem `scrollIntoView`, o botão de meditar (última quest) fica em y 646 a
  690, acima do limite da área rolável (y 775), onde começa o rodapé. Um clique por coordenada no centro dele abriu o
  seletor e a tela continuou no `if-then`.

- [x] ✅ **O teto da pergunta é o mesmo da montagem do plano** (teste do motor, novo)
  Para as 16 quests que perguntam, nos níveis de dose 1 a 4 e com três datas de início, cada resposta de 0 a 7 dá a
  frequência `min(max(dose, resposta), teto)`, e a opção mais alta oferecida sempre leva a quest ao teto. Quando a
  pergunta some, responder 7 não muda nada. Fecha a lacuna do `review.md` sobre a deriva entre `currentDaysQuestion` e
  `weekFrequency`.

- [x] ✅ **Resposta inválida que chegue ao motor** (navegador, en e pt-BR, 390 × 844; testes do motor)
  Com uma seleção na sessão em que meditar tem `currentDays = 9`, o `composePlan` lança `INVALID_PLAN_INPUT` e a tela
  mostra o erro do onboarding: "We couldn't build the plan from this data. Review your answers and try again." e, em
  pt-BR, "Não deu para montar o plano com esses dados. Revise as respostas e tente de novo.", com o botão "Revisar
  respostas". Os casos −1, 2,5, 8, NaN, abstinência, base e quest fora da seleção estão em `currentDays.test.ts`.

- [x] ✅ **Regras do motor BCF-R1 a BCF-R9** (testes do motor)
  `currentDays.test.ts` (39), `planEdit.test.ts` e `journey.test.ts` passaram na suíte inteira, incluindo corrida com
  opções de 0 a 3 e "3+" (BCF-R7), flexões no nível 4 sem pergunta (BCF-R2), flexões com 1 dia e B2 4+ em 2× e o
  treino de força em 4× (BCF-R5). `planner.test.ts`, da fatia 1, continua intocado e passando.

- [ ] 🔒 **Seletor com o texto grande do iOS** (manual, iPhone)
  O navegador não reproduz o Tipo Dinâmico. Com o texto no maior tamanho, os chips têm de continuar tocáveis, a fileira
  tem de quebrar sem cortar "6+" ou "7", e a pergunta e a explicação têm de caber no card. Roteiro no `report.md`
  (BCF-P2).

- [ ] 🔒 **VoiceOver lendo os chips como rádio** (manual, iPhone)
  No navegador os papéis e o `aria-checked` estão certos, mas quem decide a leitura é o VoiceOver: cada chip deve ser
  anunciado como botão de opção, com "selecionado" só no marcado, e o botão do card com a quest e a resposta. Roteiro
  no `report.md` (BCF-P2).

- [ ] 🔒 **Sugestão do treino vinda do Apple Health** (só na F9)
  Com o provider simulado, a sugestão do treino vem de B2 e o número simulado não entra, como medido no BCF-T1. A
  sugestão a partir dos treinos medidos e a decisão da BCF-Q4 só existem com o HealthKit real (BCF-P3).
