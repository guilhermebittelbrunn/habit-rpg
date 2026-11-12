# Critérios de Aceite (Checklist)

Feature `engine-baseline-frequency`. Status: ✅ verificado e correto, ❌ falha, 🔒 só no iPhone (não verificado).
Entre parênteses, o instrumento. BF-T1 a BF-T10 vêm da §8 do `analyze/plan.md`; U1 é teste Vitest; I1 a I3 são o
roteiro manual. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, sessão `qa5` do `agent-browser`, saúde simulada no cenário `typical` (7.712 passos,
3 treinos por semana, 7,5 h de sono). BF-T2 a BF-T5 foram produzidos no refazer do questionário, editando o rascunho e
recarregando o `if-then`, com o relógio do navegador em 2026-11-20 (sexta). BF-T6 a BF-T9 vieram de backups montados
no console e importados pelos Ajustes, com o relógio em 2026-11-11.

- [x] ✅ **BF-T1. B2 nova** (navegador)
  Título "Quantos dias por semana você se exercita hoje?" com "Nenhum, ainda não me exercito", "1 dia por semana",
  "2 ou 3 dias por semana" e "4 dias ou mais". Escolha única (`radio`): marcar a quarta desmarca a segunda. "Continuar"
  fica desabilitado até marcar.

- [x] ✅ **BF-T2. Treino em 4× com "4 dias ou mais"** (navegador, pt-BR, 390 e 375)
  Saúde só em A2, B1 "Ganhar força", B5 Academia, B4 Nenhuma, S8 aos poucos, S6 preciso de estrutura, S7 7 e S9 uma
  hora: "Treino de força (academia), 4 vezes por semana: sábado, domingo, terça-feira, quinta-feira". A fileira começa
  na sexta, o dia de hoje no relógio. Em 375 as 7 células vão de x 33 a 327 e o `scrollWidth` é 375. Com S9 em 30
  minutos o treino de força não entra: sai no corte de tempo, como manda o planner.

- [x] ✅ **BF-T3. "Nenhum" mantém a frequência de hoje** (navegador + console)
  Com B2 "Nenhum" o treino de força fica em 1× ("sexta-feira"). O console mostra o motivo: com `days_0` o perfil é
  `starter` e a dose é 1, o mesmo que a versão 1 dava com "Iniciante"; com 1, 2 a 3 e 4 ou mais dias o perfil é `challenger` e
  a dose é 2. Bate com o teste "com Nenhum em B2, flexões começam como hoje: 1× no nível 1 e 2× no nível 2".

- [x] ✅ **BF-T4. Dado simulado não vence B2** (navegador)
  Mesmas respostas de BF-T2 com B2 "1 dia por semana" e o cenário `typical` (3 treinos): "2 vezes por semana:
  sexta-feira, segunda-feira", a regra da dose, não 3×.

- [x] ✅ **BF-T5. Quest flexível** (navegador, pt-BR, 390)
  Com S5 "Estão um caos agora", cada fileira ganha a nota "Em qualquer dia da semana" embaixo dos dias sugeridos. A
  leitura não se contradiz; numa quest de 7× a nota repete o que a fileira já mostra.

- [x] ✅ **BF-T6. Revisão da semana 1 com dia novo** (navegador, en)
  Backup com flexões 2× em `[0, 3]`, início 2026-11-03 e as duas flexões feitas. O card de "Push-ups" mostra "2 OF 2 ·
  100%", "MOVES UP", "One more day: Sunday" em verde (`rgb(98, 159, 61)`), "Now: minimal version (1 push-up) · 2× per
  week" e "Next week: minimal version (1 push-up) · 3× per week". Depois de confirmar, a semana 2 ficou com `[0, 3, 5]`
  e a Hoje de domingo, 15 de novembro, mostra "Push-ups" com "3× a week".

- [x] ✅ **BF-T7. Revisão sem nada a subir** (navegador, en)
  No mesmo backup, Beber água já está no alvo de 7×: "MOVES UP" e "The goal starts rising in week 4 of the quest.", sem
  linha "One more day". O plano pedia o caso com treino de força em 4×; o caso da água é o mesmo ramo (frequência no
  alvo, rampa ainda fechada).

- [x] ✅ **BF-T8. Revisão da semana 4** (navegador, pt-BR)
  Backup com início em 2026-10-13, revisões 1 a 3 gravadas mantendo flexões em 2× e 100% na semana 4: "Um dia a mais
  (domingo) e meta nova" em verde, "Agora: 10 repetições · 2× por semana", "Próxima semana: 12 repetições · 3× por
  semana". A semana 5 gravada tem flexões com meta 12, 3× e `rampSteps: 1`.

- [x] ✅ **BF-T9. Programa da versão 1 com `B2: "beginner"`** (navegador + backup)
  O mesmo backup do BF-T6, com respostas da versão 1, abriu o contrato e a revisão da semana 1, que fechou e gravou sem
  erro.

- [x] ✅ **BF-T10. Inglês e leitor de tela** (navegador, en)
  Iniciais "W T F S S M T" na fileira e `aria-label` "Drink water, 7 times a week: Wednesday, Thursday, …"; em pt-BR
  "S S D S T Q Q" e "Treino de força (academia), 4 vezes por semana: sábado, …". O card da revisão em en diz "One more
  day: Sunday".

- [x] ✅ **U1. Meta nova só quando a meta muda** (Vitest)
  Teste novo em `weeklyReview.test.ts`: `balanced_meal` na semana 5, meta 1 e `rampSteps: 1`, com 100%. O passo da
  rampa avança, a meta arredondada continua 1 e o card sai com `goalRaised: false` e `newDay: null`. Voltar o
  `goalRaisedOf` a olhar só `rampSteps` derruba o teste; o arquivo foi restaurado e conferido com `cmp`.

- [ ] 🔒 **I1. Fileira com o texto maior do iOS** (iPhone)
  As 7 células e as iniciais com o tamanho de texto acima do padrão.

- [ ] 🔒 **I2. VoiceOver lê a fileira como um item** (iPhone)
  No navegador a fileira é um `group` com o rótulo inteiro; a leitura em um único item só no aparelho.

- [ ] 🔒 **I3. Apple Health real vence B2** (iPhone, depois da F9)
  O ramo só existe com o HealthKit; até lá está provado só no motor.
