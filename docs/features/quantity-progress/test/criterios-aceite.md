# Critérios de Aceite (Checklist)

Feature `quantity-progress`. Status de cada critério: ✅ verificado e correto, ❌ falha, 🔒 só dá para verificar
no iPhone. O meio de verificação vem no fim de cada item. A passada no navegador rodou em `pnpm web` (porta 8091),
a 390 × 844 e 375 × 667, em pt-BR e en; os valores de água são fictícios.

- [x] **Cada toque soma 0,25 L na água, e só na água** ✅
  A constante `AMOUNT_STEP_BY_QUEST` vale `{ water: 0.25 }` e as outras quests não aceitam quantidade (R1,
  PRODUCT-SPEC § Catálogo › Quests de quantidade). No navegador, na semana 4, sete toques levaram a linha de
  "0,25 de 2 L" a "1,75 de 2 L", e o banco gravou `amount_milli` 1750. A outra quest da mesma sequência (Limite de
  redes sociais) continuou com o check de sempre, sem barra. Meio: unit (`amount.test.ts`, R1) e navegador.

- [x] **A quest se conclui no toque que leva o total à meta do dia** ✅
  Na meta de 2 L, o oitavo toque grava a conclusão; na meta de 2,1 L são nove toques e o total fica em 2,25 L; na
  meta final do catálogo, 2,5 L, são dez (R2, comparação com `GOAL_ROUNDING_TOLERANCE`). No navegador, o oitavo
  toque mostrou o pop do check e "+35 XP" no card, o contador do topo foi de 0 para 35 XP e a água passou para
  Feitas com "2 de 2 L · Feita" e a barra cheia. Meio: unit e navegador.

- [x] **O parcial não vale XP; a conclusão paga o XP normal uma vez** ✅
  Os sete primeiros toques não criam linha em `completions` nem em `xp_ledger` (medido no banco do navegador: 0 e
  0), e o XP do topo ficou em 0 o tempo todo. O toque que bate a meta grava `quest` 25 e `start_bonus` 10 (KB-11,
  a água ainda estava nas 21 primeiras conclusões), e nada mais (R3). Meio: unit e navegador.

- [x] **Nas semanas 1 a 3 um toque cumpre a versão mínima** ✅
  No Dia 1, o card mostra "Versão mínima: 0 de 0,25 L" e um toque conclui: 35 XP no topo, card em Feitas com
  "Versão mínima: 0,25 de 0,25 L · Feita" (R4, KB-4). O Dia 21 ainda conclui com um toque e o Dia 22 já pede a
  meta da semana: esse limite tem teste próprio. Meio: unit e navegador.

- [x] **Dia difícil depois da semana 3: um toque conclui como mínima, com metade do XP** ✅
  Com o check-in de energia baixa no Dia 22, a linha vira "Versão mínima: 0 de 0,25 L · Metade do XP"; um toque
  grava a conclusão com `minimal` 1, `quest` 12 e `start_bonus` 5, e o card mostra "Feita na versão mínima" (R5,
  PRODUCT-SPEC § Recursos extras). Meio: unit e navegador.

- [x] **O "−" tira o último passo e some quando o total é 0** ✅
  O "−" aparece com total maior que 0 e não aparece em 0. No navegador, sete toques de "−" levaram 1,75 L até
  "0 de 2 L", 0,25 L por vez; no último, o botão saiu da tela. Tirar com total 0 e sem conclusão não grava nada; um
  total abaixo de um passo cai para 0, nunca negativo (R6). Meio: unit e navegador.

- [x] **Tirar abaixo da meta desfaz a conclusão e o XP dela** ✅
  Com a água feita em 2 L, o check de Feitas ("Desfazer a conclusão de Beber água") volta a quest para A fazer
  com "1,75 de 2 L", apaga a conclusão e as duas entradas de XP, e o topo cai de 35 para 0 XP (R6). Uma conclusão
  sem quantidade (total 0) também sai com um toque. Meio: unit e navegador.

- [x] **Meta que cai depois dos toques (QP-D6 / RV-D1)** ✅
  Com 1 L registrado e energia baixa marcada depois, o card mostra "Versão mínima: 1 de 0,25 L", barra cheia, a
  quest em A fazer e 0 XP; o próximo "+" conclui como mínima com 1,25 L. A partir daí, o check rotulado
  "Desfazer a conclusão de Beber água" só tira 0,25 L por toque: foram 5 toques (1,25 → 1 → 0,75 → 0,5 → 0,25 → 0)
  até a conclusão sair. É o comportamento decidido no plano e o que o código faz; a decisão RV-D1 continua com o
  usuário. Meio: unit e navegador.

- [x] **Somar numa água feita não muda nada; o "+" some na meta** ✅
  O motor devolve `unchanged` para "+" com a quest feita (R8). Na tela, a água feita não mostra "+250 ml" nem
  "−", só o check. Meio: unit e navegador.

- [x] **Só hoje e ontem aceitam mudança** ✅
  Ontem (Dia 21, semana 3) o card tem "+250 ml" e um toque concluiu a água daquele dia, com 0,25 L gravado em
  2026-11-11. Anteontem (Dia 20) o card mostra "Versão mínima: 0 de 0,25 L" e a barra, sem botões. No motor,
  anteontem, um dia futuro, antes do Dia 1 e o dia seguinte ao Dia 66 lançam `INVALID_PROGRESS_INPUT` com
  `field: "date"`; o Dia 66 aceita somar (R7, `EDITABLE_PAST_DAYS`). Meio: unit e navegador.

- [x] **Antes do Dia 1 o card mostra barra e total, sem botões** ✅
  Com o Dia 1 marcado para amanhã no resumo da jornada, a Hoje mostra "Começa amanhã" e, em "Quests do Dia 1",
  a água com "Versão mínima: 0 de 0,25 L" e a barra vazia, sem "+250 ml" nem "−". Meio: navegador.

- [x] **Quest fora do dia ou sem passo é recusada** ✅
  Somar numa quest que não está agendada no dia, ou numa quest sem passo (`push_ups`), lança
  `INVALID_PROGRESS_INPUT` com `field: "quest"`; total negativo ou `NaN` lança com `field: "amount"` (R9). Meio:
  unit.

- [x] **Toque repetido grava uma vez por toque aceito** ✅
  Cinco cliques no mesmo tique em "+250 ml" gravaram 0,25 L uma vez. Seis cliques com 15 ms de intervalo
  gravaram 0,75 L (três aceitos), e durante cada gravação o botão estava com `aria-disabled` e o spinner. Ao
  tocar o "−", o spinner aparece no "−" e não no "+", e o check da outra quest da lista fica desligado. Meio:
  navegador.

- [x] **Erro ao gravar aparece no topo nos dois idiomas, sem mudar o total** ✅
  Com uma falha de escrita simulada na tabela `quest_amounts`, o toque em "+250 ml" mostrou o alerta "Não foi
  possível salvar. Tente de novo." (en: "Couldn't save. Try again."), código `DB_WRITE_FAILED`, e o total ficou em
  0. Sem a falha, o mesmo toque gravou 0,25 L e o alerta sumiu. No repositório, falha no XP desfaz conclusão e
  quantidade juntas. Meio: navegador e unit (`CompletionRepository.test.ts`).

- [x] **Concluir pelo resgate não grava quantidade (QP-D8)** ✅
  "Fazer a versão mínima de Beber água agora" concluiu a água sem linha em `quest_amounts`, e o card de Feitas
  ficou "0 de 2 L · Feita" com a barra vazia. Medido na semana 4 (o resgate foi provocado com uma conclusão no Dia
  19); na semana 1 a linha seria "0 de 0,25 L". Um toque no check desfez essa conclusão. A pergunta QP-Q1 segue
  aberta. Meio: navegador.

- [x] **Desfazer na tela da quest tira um passo** ✅
  Na tela da água concluída com 2 L, "Desfazer a conclusão de Beber água" voltou a quest para Concluir/Pular e o
  total para 1,75 L; de volta na Hoje, o card mostra "1,75 de 2 L" com "−" e "+250 ml" (QP-D7). Meio: navegador.

- [x] **Backup leva a quantidade no formato 8** ✅
  O arquivo exportado tem `schemaVersion` 8 e a tabela `quest_amounts` com as duas linhas do teste (1750 em
  2026-11-12 e 250 em 2026-11-11). Depois de "Apagar tudo" o banco ficou sem programa e sem quantidade; importar
  o arquivo devolveu as duas linhas iguais e a Hoje voltou com "1,75 de 2 L". Arquivos dos formatos 6 e 7 importam
  sem quantidade; `amount_milli` negativo, fracionário, texto ou nulo é `BACKUP_INVALID`. Meio: navegador e unit.

- [x] **Migration 0008 cria a tabela sem tocar no programa em andamento** ✅
  No navegador, o banco abriu em `user_version` 8 com `quest_amounts` e `quest_amounts_program_date`. Nos testes,
  a 0008 sobre um banco na versão 7 com programa gravado deixa as conclusões iguais, e apagar o programa leva as
  quantidades junto. Meio: unit e navegador (expo-sqlite web).

- [ ] **Migration 0008 e total depois de reabrir no iPhone** 🔒
  No SQLite nativo do Expo Go, a 0008 tem de rodar no primeiro boot sem a tela de erro, e o total registrado tem
  de continuar depois de fechar o app por completo (QP-P1). Meio: roteiro manual no `report.md`.

- [x] **Leitor de tela: a barra da água fica fora, os botões têm rótulo** ✅
  Na árvore de acessibilidade, a única `progressbar` da Hoje é a do dia ("0 of 2 quests done on this day"); a barra
  da água não aparece. Os botões anunciam "Somar 250 ml em Beber água" e "Tirar 250 ml de Beber água" (en: "Add
  250 ml to Drink water" e "Remove 250 ml from Drink water"); o card é lido com a linha de progresso ("Beber água
  1,75 de 2 L"). Meio: navegador.

- [x] **Números formatados por idioma** ✅
  Em pt-BR a linha é "1,75 de 2 L" e "0,25 de 0,25 L"; em en, "1.75 of 2 L" e "0.25 of 2 L". O botão mostra
  "+250 ml" nos dois idiomas. Meio: navegador e unit (`questText.test.ts`).

- [x] **Controles no lugar do check, sem cobrir o selo de streak** ✅
  No card sozinho, a 390 em en, o selo "1 in a row" ocupa x 54 a 132, y 282 a 296, e os botões ficam em y 371 a
  419 ("−" x 224 a 272, "+250 ml" x 280 a 361), embaixo à direita, sem sobreposição. A tela não rola na
  horizontal (`scrollWidth` igual à janela). O artboard `TodayStates` põe o "+250 ML" no canto de cima; a
  posição segue a decisão 5.3 do plano. Meio: navegador.

- [x] **Sequência por âncora no iPhone SE** ✅
  A 375, a linha da água na sequência tem miniatura, nome (112 px), "−" (48 × 44) e "+250 ml" (81 × 44) sem
  corte, em pt-BR e en, e o rótulo do botão não quebra. A linha de progresso quebra quando leva o prefixo "Versão
  mínima" (achado A1 do relatório): "Versão mínima: 0 de 0,25 L" ocupa 2 linhas, e, no caso raro de RV-D1 com o
  "−" visível, "Minimal version: 1.75 of 0.25 L" ocupa 4 linhas numa coluna de 97 px, sem cortar texto. Meio:
  navegador.

- [x] **Paridade pt-BR e en** ✅
  As 6 chaves novas existem nos dois idiomas; `parity.test.ts` passa dentro do `pnpm test`. Meio: unit.
