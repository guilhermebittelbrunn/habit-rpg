# Critérios de Aceite (Checklist)

Feature `weekly-availability`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone.
Entre parênteses, o meio da verificação.

Ambiente: uma subida de `CI=1 pnpm exec expo start --web --port 8081 --clear`, sem variável de saúde, e duas sessões
do `agent-browser`, cada uma com perfil temporário e banco vazio. A segunda sessão também passou por "Refazer o
questionário" duas vezes. Hoje no navegador era terça-feira, 17 de novembro de 2026. As respostas de cada percurso estão
no `report.md`.

- [x] ✅ **WA-R1. S12 aparece para todos, logo depois da S5 e antes da S6** (unit e navegador)
  A pergunta "Em quais dias da semana você consegue praticar seus hábitos?" ("On which days of the week can you
  practice your habits?") veio logo depois de "O quanto seus dias são previsíveis?" em quatro percursos com áreas
  diferentes (Saúde e Estudo; só Saúde; só Carreira; só Estudo). O "Voltar" da S6 levou de volta à S12. O contador
  mostrou "14 de 20" com Saúde e Estudo e "13 of 19" com só Saúde. Testes "WA-R1" em `questionnaire.test.ts`.

- [x] ✅ **WA-T1. A S12 abre vazia, com dica, três atalhos e os sete dias** (navegador, pt-BR 390 × 844 e 375 × 667, en
  375 × 667 e 390 × 844)
  A tela mostra a dica "Escolha uma ou mais" ("Pick one or more"), a fileira "Dias úteis", "Seg, qua e sex", "Todos"
  ("Weekdays", "Mon, Wed and Fri", "Every day") e a lista de Segunda a Domingo, nada marcado. Pelo "Refazer o
  questionário" a S12 também abriu vazia, sem herdar os 7 dias do programa anterior.

- [x] ✅ **WA-R1. Sem nenhum dia marcado, "Continuar" fica desabilitado** (unit e navegador)
  Desmarcando os sete dias um por um, o "Continuar" passou a `aria-disabled="true"` e o toque nele deixou a tela na S12.
  Na validação do motor, S12 vazia lança `INVALID_ANSWERS` com `too_few`, e dia desconhecido lança `unknown_option`.

- [x] ✅ **WA-R3 e WA-T2. Cada atalho troca a seleção inteira e fica destacado só quando a seleção bate** (unit e
  navegador, pt-BR e en)
  "Dias úteis" marcou de segunda a sexta; "Seg, qua e sex" trocou para segunda, quarta e sexta; "Todos" marcou os
  sete. Em cada toque só o atalho correspondente ficou com `aria-selected="true"`. Tocar "Todos" já ativo não mudou
  nada. Desmarcar Domingo com "Todos" ativo tirou o destaque de todos os atalhos. Desmarcar Sexta com "Mon, Wed and Fri"
  ativo tirou o destaque, e marcá-la de novo à mão devolveu o destaque ao atalho.

- [x] ✅ **WA-T3. A seleção sobrevive ao continuar e voltar** (navegador, pt-BR 390 × 844 e en 375 × 667)
  Com "Seg, qua e sex", "Continuar" levou à S6 e "Voltar" trouxe a S12 com segunda, quarta e sexta marcadas e o atalho
  destacado. Na sessão em inglês voltei da tela do plano até a S12 pelo histórico e pelos "Back": a seleção estava lá.

- [x] ✅ **WA-R12. A S7 tem o texto novo nos dois idiomas** (unit e navegador)
  pt-BR: "Qual a sua confiança de cumprir o plano nos dias que você escolheu?". en: "How confident are you that you'll
  follow the plan on the days you picked?". Teste "WA-R12" em `onboardingTexts.test.ts`.

- [x] ✅ **WA-R2. O sinal `availableWeekdays` sai em número do dia e ordenado** (unit)
  S12 com seg, qua e sex vira `[1, 3, 5]` (0 = domingo), qualquer que seja a ordem dos toques. Testes "WA-R2" em
  `questionnaire.test.ts`; o teste novo de backup restaura `["fri", "mon", "wed"]` e confere `[1, 3, 5]`.

- [x] ✅ **WA-R4 e WA-T4. Com seg, qua e sex, as quests de prática ficam nesses dias e as de alvo 7 ficam nos sete** (unit
  e navegador)
  Em pt-BR 390 × 844 com Dia 1 numa segunda (23 de novembro, escolhido no resumo da jornada): Beber água e Limite de
  redes sociais 7×; Flexões 2× segunda e quarta; Abdominais 2× quarta e sexta; Ler 2× segunda e sexta. Com Dia 1 numa
  terça, os mesmos dias da semana com outra ordem: Flexões quarta e sexta, Abdominais sexta e segunda, Ler quarta e
  segunda. Caminhar depois de uma refeição (alvo 7, vaga de movimento) ficou em terça e sexta, fora da S12, como a
  regra pede para alvo 7 (WA-Q3). Testes "WA-R4" em `planner.test.ts`.

- [x] ✅ **WA-R6. A semana 1 começa em no máximo `dias da S12 − 1`, mínimo 1** (unit e navegador)
  Com seg, qua e sex e "Pode puxar, eu aguento", Flexões, Abdominais e Ler começaram em 2×, não acima. Com dias úteis,
  Flexões com "Já faço isso: 4 dias ou mais" ficou em 4× (terça a sexta). Com só sábado, toda quest de prática ficou
  1×. Com os 7 dias, o teste "WA-R6: com os 7 dias, o teto de início não corta nenhuma quest do catálogo" prova que nada
  muda.

- [x] ✅ **WA-R6. "Você já faz isso?" respeita o teto, com máximo "2 ou mais"** (unit e navegador, en 375 × 667)
  Com seg, qua e sex, B2 "1 day a week" e "Go easy on me", Abdominais começou em 1× com o botão "Already doing it: 1 day
  a week". A pergunta abriu com a dica "Week 1 starts from what you already do, up to 2× a week." e as opções 0, 1 e
  "2+" ("Sit-ups: 2 days a week or more"). Escolhendo "2+", Abdominais passou a 2× sexta e segunda e o botão virou
  "Already doing it: 2 days or more". Quando a quest já começa no teto (as três do percurso pt-BR), o botão não aparece,
  como o handoff registrou.

- [x] ✅ **WA-R5 e WA-T5. Com dias úteis, nenhuma prática cai no sábado ou domingo** (unit e navegador, en 375 × 667)
  No se-então: Flexões 2× terça e quinta, Abdominais 1× quarta. Depois de "4 days or more", Flexões 4× terça a sexta.
  No resumo da jornada com Dia 1 num sábado: Flexões 4× segunda a quinta, Abdominais 1× terça; água e redes nos sete
  dias. A Hoje na terça mostrou "To do (3)": água, redes e Flexões "4× a week".

- [x] ✅ **WA-R7. A rampa só soma dias da S12** (unit)
  Com seg, qua e sex, um treino 2× aprovado sobe para 3× na sexta e para em 3×; com dias úteis, seis revisões seguidas
  não põem prática no fim de semana. Testes "WA-R7" em `weeklyReview.test.ts`. No navegador não dá para virar a semana
  sem mexer no relógio.

- [x] ✅ **WA-R8. Os dias antigos ficam quando a frequência sobe** (unit)
  Os dias da semana 1 continuam na semana 2. Teste "WA-R8" em `weeklyReview.test.ts`.

- [x] ✅ **WA-T6. Só sábado monta o plano sem erro, com as práticas em 1×** (navegador, pt-BR 375 × 667)
  Só Carreira, F1 concentração e ler mais, S12 só Sábado: Bloco de foco (Pomodoro) 1× sábado e Ler 1× sábado; água e
  redes 7×. O plano foi do se-então à Hoje sem mensagem de erro.

- [x] ✅ **WA-R5 (recuo do `focus_block`). Com Carreira e só sábado e domingo, o bloco de foco cai nesses dias**
  (unit e navegador, pt-BR 375 × 667)
  Mesmas respostas, S12 sábado e domingo: Bloco de foco 1× sábado, Ler 1× domingo. O teto da semana 1 é `2 − 1 = 1`,
  então o bloco aparece em um dos dois dias, não nos dois. Na Hoje, navegando pelos dias: sexta 20 com "A fazer (2)";
  sábado 21 com Bloco de foco "1× por semana"; domingo 22 com Ler. Teste "WA-R5: focus_block só com sábado e domingo cai
  nos dias da S12".

- [x] ✅ **WA-T7. Acessibilidade dos chips e dos dias** (navegador, DOM, pt-BR e en)
  Cada atalho tem `role="button"`, rótulo "Marcar Dias úteis", "Marcar Seg, qua e sex", "Marcar Todos" ("Select
  Weekdays", "Select Mon, Wed and Fri", "Select Every day") e `aria-selected` que acompanha a seleção. Cada dia é
  `role="checkbox"` com `aria-checked`. Altura medida de cada chip: 44 pt.

- [ ] 🔒 **WA-T7 no VoiceOver** (manual)
  Falta ouvir, no iPhone, o VoiceOver anunciar o atalho como selecionado. O DOM do navegador mostra o atributo, mas o
  anúncio depende do leitor nativo.

- [x] ✅ **Fileira de atalhos no iPhone SE sem corte** (navegador, 375 × 667 e 390 × 844)
  Em 375 pt, inglês: "Weekdays" (107 pt) e "Mon, Wed and Fri" (159 pt) na primeira linha, "Every day" na segunda; em
  português, "Dias úteis" e "Seg, qua e sex" na primeira, "Todos" na segunda. Em 390 pt, pt-BR cabe numa linha só e en
  quebra igual ao 375. Nenhum texto com `scrollWidth` maior que a largura, nenhum chip além da borda.

- [ ] 🔒 **Fileira de atalhos com a fonte nativa do Expo Go** (manual)
  A medida acima é da fonte web. A quebra de linha com a fonte do iPhone fica para o roteiro manual (WA-P3).

- [x] ✅ **WA-R9. Respostas antigas sobem com os 7 dias e o programa em andamento não muda** (unit)
  A versão 3 sem S12 sobe para a 4 com os sete dias; a leitura não reescreve a linha; o rascunho da versão 3 é
  descartado e o próximo `saveDraft` grava na 4. Testes "WA-R9" em `answersUpgrade.test.ts` e
  `AnswersRepository.test.ts`.

- [ ] 🔒 **WA-R9 no aparelho com o programa atual** (manual)
  Abrir a versão nova no iPhone com o programa em andamento e conferir que a Hoje e a revisão semanal seguem iguais.

- [x] ✅ **WA-R9. Backup da versão 4 com dias diferentes dos sete volta igual** (unit, teste novo)
  Um backup com S12 `["fri", "mon", "wed"]` restaurado pelo `BackupRepository` devolve a mesma S12 e o sinal `[1, 3,
  5]`, sem cair nos sete dias do upgrade. Um backup com S12 vazia importa, e `deriveSignals` recusa a resposta com
  `INVALID_ANSWERS`.

- [x] ✅ **WA-R10. Quest que entra pela revisão também obedece à S12** (unit)
  A sugestão aceita com seg, qua e sex entra em 2× e só nesses dias. Teste "WA-R10" em `weeklyReview.test.ts`.

- [x] ✅ **WA-R11. O ciclo seguinte mantém os mesmos dias da semana** (unit)
  Com seg, qua e sex, o ciclo novo começando numa quinta mantém seg, qua e sex. Teste "WA-R11" em `nextCycle.test.ts`.

- [x] ✅ **WA-R13. Plano sem dia na S12 é entrada inválida** (unit)
  `availableWeekdays` vazio lança `INVALID_PLAN_INPUT` com `field: "availableWeekdays"`, traduzido por
  `errors.INVALID_PLAN_INPUT` nos dois idiomas. Pela tela não dá para chegar aqui, porque o "Continuar" da S12 fica
  desabilitado.

- [ ] 🔒 **Lembretes só nos dias escolhidos** (manual)
  Com lembretes ligados e seg, qua e sex, as notificações das quests de prática devem disparar só nesses dias, ao longo
  de uma semana. O navegador não dispara notificação.
