# Critérios de Aceite (Checklist)

Feature `exercise-baseline`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone.
Entre parênteses, o meio da verificação.

Ambiente: uma subida de `CI=1 pnpm exec expo start --web --port 8081 --clear`, sem variável de saúde, e três sessões
do `agent-browser`, cada uma com perfil temporário e banco vazio. As respostas de cada percurso estão no `report.md`.
Nenhum dado de saúde aparece aqui: a tela de saúde mostrou o card "A leitura chega na versão nativa" nos três
percursos.

- [x] ✅ **EB-R1. B2 aparece para todos, no começo do bloco base** (unit e navegador)
  B2 ("Quantos dias por semana você se exercita hoje?") deixou o bloco de saúde e não depende de A2 (PRODUCT-SPEC
  § Questionário). Sem Saúde, com Saúde mental e Disciplina, a ordem medida foi C1, C2, D1, D2, B2 e S1 ("7 de 17");
  com só Carreira, F1, V1, B2 e S1 ("5 de 15"). Texto e opções iguais nos dois idiomas ("None, I don't exercise yet",
  "1 day a week", "2 or 3 days a week", "4 days or more"). Testes "EB-R1" em `questionnaire.test.ts` e
  `questionnaireFlow.test.ts`.

- [x] ✅ **EB-T4. Com Saúde, B1, B3, B4 e B5 seguem juntos, e B2 vem só no bloco base** (navegador, en 375 × 667 e
  pt-BR 375 × 667)
  Com Saúde, Saúde mental e Disciplina, a sequência foi B1 (3 de 21), B3, B4, B5 (6 de 21), C1, C2, D1, D2 e B2
  (11 de 21). Com só Saúde: B1, B3, B4, B5, V1 e B2 (8 de 18). Respondendo B2 "2 ou 3 dias por semana", o plano saiu
  com água, redes, Flexões 3× e Abdominais 2×, sem "Caminhar depois de uma refeição" nem "Alongamento ou mobilidade".

- [x] ✅ **EB-T5. O contador mostra 15 perguntas com só Carreira** (navegador, pt-BR e en, 375 × 667)
  Com A2 = Carreira, a A1 mostrou "1 de 15" e, em inglês, "1 of 15". Antes de A2 ser respondida, a A1 mostra
  "1 de 14", que é a conta sem nenhuma área marcada; o número sobe assim que a área entra. O mínimo de 15 também está
  no teste "mostra entre 15 e 23 perguntas" de `questionnaire.test.ts`.

- [x] ✅ **EB-R2. B2 = Nenhum põe "Caminhar depois de uma refeição" numa vaga que não sai no corte** (unit e
  navegador)
  A vaga entra depois do sono, no passo `movement`, com `score: null`, e fica mesmo quando o limite de quests ou o
  orçamento de minutos corta todo o resto (PRODUCT-SPEC § Montagem do plano › Vaga de movimento). No navegador
  (EB-T1, pt-BR 390 × 844), o plano de 4 quests da dose 1 trouxe "Caminhar depois de uma refeição" 2× por semana,
  "Depois do almoço", com "Já faço isso: ainda não". Testes "EB-R2" de `planner.test.ts`, inclusive o de foco e áreas
  que não repetem a quest da vaga.

- [x] ✅ **EB-Q2. Base, sono e vaga somam 5 quests na dose 1 com Dormir mais horas** (unit)
  Com S2 = Dormir mais horas e B2 = Nenhum, as quests protegidas passam do limite de 4 da dose 1 e o plano fica com
  as 5: água, redes, acordar, dormir e caminhada. É a opção adotada em EB-Q2, ainda sem texto no PRODUCT-SPEC. Teste
  "EB-R2" com Dormir mais horas em `planner.test.ts`.

- [x] ✅ **EB-R3 e EB-T3. Joelho ou quadril em B4 trocam a vaga por "Alongamento ou mobilidade"** (unit e navegador)
  Com Joelho em B4 no caso reproduzido, o plano mostrou "Stretching or mobility", 2× por semana, "After breakfast, I
  will stretch." (en, 375 × 667). Quadril e tornozelo ficam no unit: quadril troca, tornozelo mantém a caminhada
  (`LOW_IMPACT_RESTRICTIONS` tem só joelho e quadril). O nome em pt-BR, "Alongamento ou mobilidade", saiu do
  dicionário (`src/i18n/pt-BR.ts:1287`) e não foi visto na tela.

- [x] ✅ **EB-R4. O bônus de atributo novo ignora água e redes** (unit)
  `coveredAttributes` deixa de contar as quests de `BASE_QUESTS` (PRODUCT-SPEC § Montagem do plano › Pontuação). Com
  só a base no plano, Flexões e Bloco de foco ganham os 0,2. O efeito vale para a seleção, as alternativas da
  revisão do plano e a sugestão da revisão semanal; os testes de 9.2 C do plano cobrem as três. Não há sinal direto
  disso na tela.

- [x] ✅ **EB-R5. Sem B2 = Nenhum não existe vaga de movimento** (unit e navegador)
  `days_1`, `days_2_3`, `days_4_plus` e `null` não abrem a vaga (teste "EB-R5" em `it.each`). No navegador, B2 "2 ou
  3 dias por semana" com Saúde deu um plano sem caminhada e sem alongamento (ver EB-T4).

- [x] ✅ **EB-R6 e EB-T2. O caso reproduzido sai com movimento** (unit e navegador)
  Saúde, Saúde mental e Disciplina; B1 Perder peso; B2 Nenhum; B3 Sem tempo; B4 e B5 Nenhum; S8 Leve; S6 Preciso de
  estrutura; S7 5; S9 30 min. O perfil deu foco Corpo (Body 30), tipo Starter, e o plano saiu com "Drink water",
  "Social media limit", "Wake up on time" e "Walk after a meal" (2×, "After lunch"), sem Leitura (en, 375 × 667). Sem
  Saúde (EB-T1), o perfil deu foco Mente, tipo Iniciante, Corpo 45, e o mesmo plano de 4 quests. Os 5 minutos da
  caminhada não aparecem nessa tela e ficam provados pelo teste "EB-R6" de `planner.test.ts`.

- [x] ✅ **EB-T6. A caminhada da vaga pode ser trocada ou removida, e o plano confirma** (navegador, pt-BR 390 × 844 e
  en 390 × 844)
  "Trocar Caminhar depois de uma refeição" ofereceu "Flexões" e "Abdominais", as duas de Corpo; "Cancelar" fechou a
  lista. "Remover" levou o contador a "Quests no plano: 3" e mostrou "Voltar ao plano sugerido", que trouxe a
  caminhada de volta com 4 quests. Removendo de novo, "Continuar", "Começar hoje", a assinatura e "Agora não"
  chegaram à Hoje sem erro, com "A fazer (2)". Em inglês, "Swap Stretching or mobility" ofereceu "Push-ups" e
  "Sit-ups", e o plano com a vaga confirmou até a Hoje.

- [x] ✅ **Voltar no meio do fluxo mantém a ordem nova** (navegador)
  De B2, "Voltar" levou a D2 ("6 de 17") e "Continuar" voltou a B2. Da tela do plano, voltando até B4 e marcando
  Joelho, as respostas seguintes continuaram gravadas (18 toques em "Continuar" chegaram à tela de saúde) e o plano
  remontado trocou a caminhada por alongamento.

- [x] ✅ **A tela `Question` mostra B2 sem quebra de layout no iPhone SE** (navegador, 375 × 667 e 390 × 844)
  Em 375 × 667, o título ocupa duas linhas, as quatro opções cabem sem rolagem e "Voltar"/"Continuar" ficam no
  rodapé, em pt-BR ("5 de 15", só Carreira) e em en ("11 of 21", com Saúde). Em 390 × 844, igual. A tela é a mesma
  das outras perguntas de escolha única.

- [x] ✅ **EB-P1. Rascunho da versão 2 é descartado sem tela de erro** (unit e navegador)
  Com um rascunho da versão 3 até S1, recarregar a página voltou para S2 ("7 de 15"). Com a mesma linha alterada
  para `questionnaire_version = 2` no banco do navegador, o app abriu na boas-vindas, "Começar" levou à A1 com
  "1 de 14" e A2 sem nenhuma área marcada. Ao responder A1, a mesma linha (id 1) voltou a ser da versão 3, com
  `{"A1":"satisfied"}`. O teste novo de `AnswersRepository.test.ts` prova o descarte e a regravação da linha.

- [x] ✅ **EB-R7. Respostas da versão 2 sem Saúde sobem com B2 = Nenhum** (unit)
  O upgrade preenche B2 ausente com `days_0`, não muda B2 já respondido e não mexe no objeto recebido. A revisão
  semanal de um programa da versão 2 fecha a semana com 0 dias de treino (`answersUpgrade.test.ts`). Teste novo de
  dados: `AnswersRepository.getLatest` lê a linha da versão 2 com B2 = Nenhum, ela passa por `deriveSignals` com
  `trainingDays = "days_0"` e a linha gravada não muda. A regra é provisória (EB-Q1).

- [ ] 🔒 **EB-P2. Revisão semanal de um programa antigo no iPhone** (manual)
  O banco real do aparelho, com respostas gravadas na versão 2, nunca passou pela leitura nova. A revisão deve abrir e
  fechar sem erro, sem vaga de movimento e sem mudar o perfil gravado. Roteiro no `report.md`.

- [x] ✅ **EB-R8. Starter mantém o −1 de dose** (unit e navegador)
  Sem mudança de código. O perfil mostrou "Starter" (en) e "Iniciante" (pt-BR) com B2 Nenhum, e os planos saíram com
  4 quests, o limite da dose 1. Coberto pelos testes de dose e pela dose 1 dos testes "EB-R6".

- [x] ✅ **Uma abstinência sobrevive a um corte que roda** (unit)
  Com Disciplina, Álcool, dose 4 e S9 = 30 min, o plano sem corte teria 7 quests; o corte por minutos tira Bloco de
  foco e Ajustar o ambiente (os dois com a menor pontuação, 0,68) e "Sem álcool" fica no passo `vice`. Teste novo em
  `planEdit.test.ts`. O teste vizinho, que não corta nada, passou a dizer "entra no plano" em vez de "passa pelo
  corte".

- [x] ✅ **Nenhum código de erro ou texto novo** (unit)
  A feature não cria `EngineError` nem chave de i18n; B2 usa `onboarding.B2.*` nos dois idiomas. Respostas da versão 3
  sem B2 são `INVALID_ANSWERS` na validação, que é o que obrigou os fixtures a ganhar B2. A paridade pt-BR e en
  passou na suíte.

- [ ] 🔒 **Expo Go no iPhone** (manual)
  Fonte nativa, toque e rolagem da `Question` com B2 e da revisão do plano no aparelho. Roteiro no `report.md`.
