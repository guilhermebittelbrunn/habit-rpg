# Critérios de Aceite (Checklist)

Feature `questionnaire-v2`. Status: ✅ verificado e correto, ❌ falha, 🔒 só no iPhone (não verificado). Entre
parênteses, o instrumento. QV-T1 a QV-T10 vêm da §8 do `analyze/plan.md`; U1 a U3 são testes Vitest; E1 é estado
de erro visto na passada; I1 e I2 são o roteiro manual. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, sessão `qa5` do `agent-browser`, data do navegador 2026-11-11. Alguns casos
(QV-T4, QV-T5, QV-T6) foram produzidos editando o rascunho de respostas no banco e recarregando o `if-then` ou a
revisão do plano, para não repetir o questionário inteiro a cada combinação.

- [x] ✅ **QV-T1. Opções em frase cabem no iPhone SE** (navegador, 375, pt-BR; 390, en)
  Questionário em pt-BR a 375 × 667 com Crise, Saúde e Disciplina em A2: em A2, B1, B2, B3, B4, B5, D1, D2, E1, E2 e
  S1 a S11 nenhuma opção corta texto, nenhuma frase passa da borda do cartão, nenhuma encosta no selo de ordem, e o
  `scrollWidth` ficou em 375. As frases chegaram a 2 linhas em B1, B3, D2 e S6. Frases novas da revisão vistas na tela:
  "Articulações doloridas ou artrite" (B4), "Quando fica tarde da noite" (D2) e "Estou pronto para reconstruir minha
  vida" (E1). C1 e C2 foram vistas em en a 390, não em pt-BR a 375.

- [x] ✅ **QV-T2. Até 2 em B1 e até 3 em A2** (navegador)
  B1 mostra "Up to 2, most important first" / "Até 2, a mais importante primeiro" e selos 1 e 2. O terceiro toque não
  marca; desmarcar a segunda libera, e a nova vira prioridade 2. A2 mostra "Até 3, a mais importante primeiro"; a
  quarta área não marca.

- [x] ✅ **QV-T3. "Nada" em C2** (navegador)
  Com "I distract myself with my phone…" e "I talk to someone" marcados, tocar em "I don't do anything in particular"
  desmarca as duas. Tocar no celular depois tira o "Nada".

- [x] ✅ **QV-T4. D1 em ordem com dois vícios** (navegador + rascunho editado)
  Selos "Pornography, priority 1" e "Alcohol, priority 2" na tela. Com só Disciplina em A2, S8 máximo, S9 uma hora ou
  mais e S6 já disciplinado, a revisão do plano lista "Sem pornografia", "Sem álcool" e "Ajustar o ambiente". No fluxo
  completo com Saúde, Mental e Disciplina, o "Sem álcool" saiu no corte pelo limite de quests da dose (6 quests no
  nível 3), que é a regra do planner.

- [x] ✅ **QV-T5. B4 "Mobilidade limitada"** (navegador + rascunho editado)
  Saúde em A2, B2 "Nenhum", B4 `limited_mobility`, B5 "Nenhum": o plano tem Beber água, Limite de redes, Caminhar e
  Alongamento. As trocas oferecidas na revisão são "Caminhar depois de uma refeição", "Refeição com proteína e
  vegetais", "Ler" e "Planejar o dia". Nenhuma Caminhada ou corrida, Flexões ou Abdominais.

- [x] ✅ **QV-T6. Quest preferida por F1** (navegador + rascunho editado)
  Só Carreira em A2 e F1 "Quero ler mais": o plano tem Beber água, Limite de redes e "Ler".

- [x] ✅ **QV-T7. Programa da versão 1 importado** (navegador + backup)
  Backup `schemaVersion: 6` com `questionnaire_version: 1`, B1, C2 e D1 escalares, B2 `beginner` e programa começado
  em 2026-11-03 (8 dias antes). Ajustes → Importar → "Substituir tudo": o app abriu o contrato, depois a revisão da
  semana 1 ("WEEK 1 CLOSED"), que foi concluída e gravou `weekly_reviews` e a semana 2 sem erro.

- [x] ✅ **QV-T8. Rascunho da versão 1** (navegador + banco)
  Banco limpo com um `answers` `is_draft = 1`, `questionnaire_version = 1` e payload escalar: o recarregamento abriu as
  boas-vindas sem erro. Ao responder a pergunta 1, o rascunho virou versão 2 com só `{"A1":"sad"}`.

- [x] ✅ **QV-T9. Troca de idioma em B1 com duas respostas** (navegador)
  Em en com "gain strength" (1) e "stamina" (2), a troca para pt-BR manteve "Quero ganhar força e músculo,
  prioridade 1" e "Quero ter mais fôlego e resistência, prioridade 2".

- [x] ✅ **QV-T10. Rótulo das opções marcadas de D1** (navegador)
  `aria-label` "Pornography, priority 1" e "Alcohol, priority 2".

- [x] ✅ **E1. Rascunho incompleto** (navegador)
  Um rascunho sem a V1 obrigatória (sem Disciplina em A2) abriu a revisão do plano com "Algumas respostas estão
  faltando ou não valem. Revise o questionário." e o botão "Revisar respostas", sem quebrar a tela.

- [x] ✅ **U1. Suíte inteira** (Vitest)
  63 arquivos e 1.402 testes passando no fim, com paridade e `engineKeys.test.ts`.

- [x] ✅ **U2. Caso W1** (Vitest)
  `pnpm exec vitest run src/engine/__tests__/planner.test.ts -t W1`: 4 testes passando. O teste novo prova que o
  `focus_block` preferido por F1 entra no passo 3, pontua menos que a leitura e sai no corte de 30 minutos.

- [x] ✅ **U3. C2 "nada" da versão 1** (Vitest)
  Teste novo em `answersUpgrade.test.ts`: `"nothing"` vira `["nothing"]` e passa na validação da versão 2.

- [ ] 🔒 **I1. VoiceOver lê "<frase>, prioridade 1"** (iPhone)
  No navegador o `aria-label` está certo; a leitura real e a ordem dos selos só no aparelho.

- [ ] 🔒 **I2. Frases com texto maior do iOS** (iPhone)
  Com o tamanho de texto do iOS acima do padrão, as frases de duas linhas não podem cortar nem cobrir o selo.
