# Relatório do `/test`: progresso parcial em quests de quantidade

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não
protegida). Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua com os 3
renames da auditoria. Critérios em [`criterios-aceite.md`](criterios-aceite.md).

Resultado: nenhum critério falhou. Um critério fica 🔒 (a 0008 no iPhone). Há dois achados de baixa severidade
(A1 e A2), que não bloqueiam.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 67 passed (67)`, `Tests 1455 passed (1455)`. Confirma o número do handoff |
| `pnpm typecheck` (início) | saída 0 |
| `pnpm exec vitest run src/engine/__tests__/amount.test.ts` | 24 passed (18 antes) |
| `pnpm test` (fim) | `Test Files 67 passed (67)`, `Tests 1461 passed (1461)` |
| `pnpm typecheck` (fim) | saída 0 |
| `pnpm check` (fim) | "Checked 426 files in 136ms. No fixes applied. Found 1 info." O info é de `src/engine/questionnaire/upgrade.ts`, fora desta tarefa |

O `node:sqlite` imprime um `ExperimentalWarning` por worker; é ruído.

### Testes criados (6)

Todos em `src/engine/__tests__/amount.test.ts`, no `describe` "limites da meta e do calendário". Entram no commit
do motor (`feat(engine): add partial water amounts with completion at the day's goal`).

| Teste | O que prova |
|-------|-------------|
| "sete toques na meta de 2 L deixam 1,75 L sem conclusão" | o limite de baixo da R2: cada um dos sete devolve `set` |
| "a meta final de 2,5 L pede dez toques" | R2 na meta final do catálogo da água |
| "o Dia 21 ainda conclui com um toque e o Dia 22 pede a meta da semana" | virada da semana 3 para a 4 (R4) |
| "na semana 1, tirar o único toque da água feita desfaz a conclusão e zera o total" | R6 com a meta da versão mínima |
| "um dia que ainda não chegou é recusado com INVALID_PROGRESS_INPUT" | R7 para data futura |
| "o Dia 66 aceita somar e o dia seguinte ao fim do programa é recusado" | R7 nos limites do programa |

Mutação: troquei `requireEditableDay(...)` de `planAmountChange` por um `void`. Três testes falharam (o R7 que já
existia e os dois novos de calendário). Restaurei `src/engine/progression/amount.ts` da cópia e conferi com `cmp`.
Nenhum teste existente foi removido, desativado ou afrouxado.

## Verificar no `/test`

| # | Item do `review.md` | Veredito | O que foi medido |
|---|---------------------|----------|------------------|
| 1 | F1, semana 1 | Confirmado | Dia 1 em pt-BR, 390: "Versão mínima: 0 de 0,25 L", só "+250 ml". Um toque: "+35 XP" no card, 35 XP no topo, Feitas com "Versão mínima: 0,25 de 0,25 L · Feita" e barra cheia. Banco: 1 conclusão, `quest` 25 + `start_bonus` 10, `amount_milli` 250 |
| 2 | F2 a F4, semana 4 | Confirmado | Dia 22. Toques 1 a 7: "0,25 de 2 L" até "1,75 de 2 L", 0 XP e 0 linhas em `completions`/`xp_ledger`; "−" presente desde o primeiro. Oitavo toque: 35 XP, "2 de 2 L · Feita". Check em Feitas: A fazer com "1,75 de 2 L", topo em 0 XP, ledger vazio. "−" sete vezes até "0 de 2 L", e o botão some no último |
| 3 | F5, sequência no SE | Confirmado, com o achado A1 | 375 × 667, pt-BR e en: nome 112 px, "−" 48 × 44, "+250 ml" 81 × 44, sem corte, `scrollWidth` 375. A linha "Versão mínima…" quebra (A1) |
| 4 | F6 e F7 | Confirmado | Dia 1 amanhã: "Começa amanhã", água com "Versão mínima: 0 de 0,25 L", barra vazia e nenhum botão. Ontem (Dia 21) com "+250 ml"; um toque concluiu e gravou 250 em 2026-11-11. Anteontem (Dia 20) sem botões |
| 5 | F8, dia difícil | Confirmado | Energia baixa no Dia 22: "Versão mínima: 0 de 0,25 L · Metade do XP"; um toque gravou `minimal` 1, `quest` 12, `start_bonus` 5 (17 XP) e o card mostrou "Feita na versão mínima" |
| 6 | F9, toque repetido | Confirmado | 5 cliques no mesmo tique: +0,25 L uma vez. 6 cliques a cada 15 ms: 3 aceitos, +0,75 L. Durante a gravação, o botão tocado tem `aria-disabled` e spinner; no "−" o spinner vai para o "−", e o check da outra quest fica desligado |
| 7 | F10, backup | Confirmado | Arquivo com `schemaVersion` 8 e `quest_amounts` (1750 e 250). "Apagar tudo": 0 programas, 0 quantidades. Importar: as duas linhas voltam iguais e a Hoje mostra "1,75 de 2 L" |
| 8 | F11, tela da quest | Confirmado | Água feita com 2 L; Desfazer na tela da quest: aparecem Concluir e Pular, `amount_milli` 1750, a Hoje mostra "1,75 de 2 L" com "−" e "+250 ml" |
| 9 | RV-D1 | Confirmado; números para a decisão abaixo | 1 L com energia normal, depois energia baixa: "Versão mínima: 1 de 0,25 L · Metade do XP", barra cheia, A fazer, 0 XP. O "+" seguinte concluiu como mínima com 1,25 L (17 XP). O check "Desfazer a conclusão de Beber água" precisou de **5 toques** para desfazer: 1,25 → 1 → 0,75 → 0,5 → 0,25 continuaram feitos; o quinto (0,25 → 0) tirou a conclusão |
| 10 | QP-D8 | Confirmado, na semana 4 | Resgate provocado com uma conclusão fictícia no Dia 19. "Fazer a versão mínima de Beber água agora" concluiu sem linha em `quest_amounts`; o card ficou "0 de 2 L · Feita" com a barra vazia. Na semana 1 o texto seria "0 de 0,25 L"; não reproduzi na semana 1 porque o caminho de código é o mesmo |
| 11 | Leitor de tela | Confirmado | A barra da água não aparece na árvore; a única `progressbar` da Hoje é a do dia. Rótulos: "Somar 250 ml em Beber água", "Tirar 250 ml de Beber água", "Add 250 ml to Drink water", "Remove 250 ml from Drink water" |
| 12 | Formatação | Confirmado | pt-BR "1,75 de 2 L"; en "1.75 of 2 L"; o botão mostra "+250 ml" nos dois |
| 13 | Posição dos controles | Confirmado | 390, en: selo de streak em y 282 a 296, botões em y 371 a 419, à direita. Sem sobreposição |

Observação do item 10: o resgate na semana 4, com energia normal, gravou `minimal` 0 e 35 XP. Esse comportamento
vem do resgate, que esta feature não muda.

## Achados

### A1. Linha de progresso quebra em várias linhas na sequência (baixa)

- Repro: 375 × 667, en. Dia 22, água com 1,75 L e energia baixa marcada depois dos toques (o estado do item 9).
  Hoje → A fazer, sequência "After I wake up".
- Esperado: a linha de progresso legível, de preferência numa linha, como no artboard ("1,0 DE 2 L").
- Obtido: "Minimal version: 1.75 of 0.25 L" ocupa 4 linhas numa coluna de 97 px ("Minimal / version: / 1.75 of
  0.25 / L"), com a barra da mesma largura embaixo. Nada é cortado. Sem o "−" visível a coluna tem 153 px e
  "Versão mínima: 0 de 0,25 L" ocupa 2 linhas a 375 e a 390, o que acontece em todo Dia 1 a 21.
- Alcance: 4 linhas só no caso raro do RV-D1, porque fora dele a meta mínima é cumprida no primeiro toque e o
  "−" não aparece junto do prefixo.
- Hipótese de correção (hipótese, não testada): no `ChainCard`, pôr a linha de progresso e a barra embaixo dos
  botões, na largura toda da linha, ou encurtar o prefixo nessa linha.
- Plataforma: a medida é do navegador; a fonte nativa do iPhone pode quebrar em outro ponto.

### A2. Total antigo durante a celebração (cosmético)

- Repro: 390, pt-BR, Dia 22, água com 1,75 L. Tocar "+250 ml" e capturar a tela logo depois.
- Obtido: durante o pop do check e o "+35 XP", a linha ainda diz "1,75 de 2 L" e a barra não está cheia; ao fim da
  animação, a água vai para Feitas com "2 de 2 L". A janela dura a animação de subida do XP.
- Hipótese (não testada): a lista só relê o quadro depois da celebração. Recarregar a quantidade antes dela
  mostraria "2 de 2 L" já no pop.

### Comparação com o protótipo (`TodayStates`)

- "+250 ML" no canto de cima no artboard; no app, embaixo à direita, no lugar do check. Segue a decisão 5.3 do plano.
- O artboard troca o botão por "FEITA"; o app usa o check feito, que desfaz um passo.
- O artboard formata com uma casa decimal fixa ("1,0 DE 2 L"); o app mostra "1 de 2 L" em caixa normal, como as
  outras linhas de meta da Hoje.
- O "−" não existe no artboard. Veio da QP-Q3.

## Roteiro manual no iPhone (QP-P1, critério 🔒)

1. Depois do merge, `pnpm start` e abrir no Expo Go pelo QR, com o programa que já está no aparelho.
2. Esperar a Hoje carregar sem a tela de erro de boot. Dia N, XP e sequência têm de estar iguais aos de antes.
3. Na água, tocar "+250 ml" duas vezes: a linha mostra 0,5 L e a barra anda (na semana 1 a 3 o primeiro toque já
   conclui; nesse caso, conferir "0,25 de 0,25 L · Feita").
4. Fechar o Expo Go por completo (deslizar para cima no seletor de apps) e reabrir.
5. O total tem de continuar o mesmo, e o "−" tem de tirar 0,25 L.
6. Olhar a sequência por âncora no aparelho: se a linha "Versão mínima…" quebrar em mais de 2 linhas, anotar
   no A1.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Hoje antes do Dia 1, Dia 1, Dia 22, erro, rótulos de acessibilidade, formatação dos números |
| iPhone SE × padrão | sequência e card sozinho a 375 e 390; erro a 375 |
| Primeiro uso × programa em andamento | Dia 1 pelo questionário; Dia 22 com o programa recuado e revisões fictícias; banco do navegador em `user_version` 8 |
| Com × sem dados de saúde | não se aplica: a feature não lê saúde |
| Navegador × Expo Go | só navegador; o iPhone fica no roteiro acima |

## Ambiente

- A 8081 estava livre no início e no fim; não usei, por instrução. Subi `CI=1 pnpm exec expo start --web --port
  8091` (PIDs 86447, 86458 e 86459, este o que escutava a porta) e matei os três pelo PID no fim.
  `lsof -ti tcp:8091` e `lsof -ti tcp:8081` saíram vazios.
- Sessão `qp` do `agent-browser`, fechada (`session list`: "No active sessions"). Recarga sempre com `reload`.
- Ferramenta: nos Ajustes e no Perfil, alguns cliques do `agent-browser` não chegaram ao botão ("Exportar backup",
  "Apagar tudo", "Ajustes"), sem erro no console. Com `scrollintoview` antes ou com `click()` no DOM, funcionaram.
  Não vi isso nos botões da água e não atribuo à feature.
- Banco lido e alterado pelo console, pegando `openDatabase()` em `__r.getModules()` pelo `verboseName`.
- A falha de escrita foi simulada com dois triggers `RAISE(ABORT)` em `quest_amounts`, apagados logo depois.
- Screenshots `01-…` a `21-…` em `docs/features/quantity-progress/test/e2e/`, descartados pelo `.gitignore`. O que
  eles mostram está descrito acima e nos critérios.

## Estado alterado

- Teste novo no working tree: 6 casos em `src/engine/__tests__/amount.test.ts`. Nenhum arquivo de código do app
  ficou alterado (o `amount.ts` só mudou durante a mutação e foi restaurado).
- Banco do navegador da sessão `qp` (fechada): um programa do questionário (`water`, `social_media`,
  `wake_on_time`, `post_meal_walk`, todas depois de acordar), recuado 22 dias, 12 linhas fictícias em
  `weekly_reviews`, uma conclusão fictícia de água no Dia 19, check-ins, conclusões e quantidades feitas e
  desfeitas, um backup exportado, apagado e importado. Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna (herdada do `review.md` ou desta passada) | Veredito |
|--------------------------------------------------|----------|
| `undo` da água delegando a `removeAmount` (QP-D7), sem teste unitário | Fora de escopo para unit (hooks não têm teste na v1). Coberta pela passada: F11 e o check de Feitas (itens 2, 8 e 9) |
| Casos de referência `life-reset-run-1/2` | Fora de escopo: as fixtures ainda não existem, e a tarefa não muda plano, meta nem XP por conclusão |
| R1 a R9 e QP-D6 | Fechada. Ganharam 6 casos de limite nesta rodada, e a mutação do R7 mostrou que os testes pegam a regressão |
| Linha de progresso na sequência a 375 | Aberta como achado A1, de baixa severidade |
| Total durante a celebração | Aberta como achado A2, cosmético |
| 0008 no SQLite nativo e total depois de reabrir | Aberta, 🔒: roteiro manual acima (QP-P1, já em `docs/PENDING.md`) |

## Etapa anterior

O `STATE.md` tem o `review` em `in-progress`, com o plano de 12 commits esperando aprovação e nada commitado. É o
gate que o orquestrador do `/review` deixou aberto nesta rodada autônoma; não mudei o status dele.

## Decisões em aberto

- **RV-D1.** O item 9 mediu 5 toques no check "Desfazer a conclusão" para desfazer uma água feita com 1,25 L numa
  meta de 0,25 L. Recomendação, a mesma do `review.md`: o check de uma água feita desfaz sempre a conclusão e tira
  um passo. O rótulo passa a dizer a verdade e o caso continua raro.
- **A1.** Recomendação: tratar junto com o RV-D1. Se ele for adotado, o "−" e o prefixo "Versão mínima" quase
  nunca aparecem juntos, e a quebra em 4 linhas some na prática; a quebra em 2 linhas do Dia 1 a 21 pode ficar.
