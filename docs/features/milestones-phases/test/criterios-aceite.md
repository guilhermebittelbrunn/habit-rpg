# Critérios de Aceite (Checklist)

Feature `milestones-phases` (fatia 2 da spec `milestones`: troca de fase e fim do ciclo). Status: ✅ verificado e
correto, ❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o instrumento. MP-T1 a MP-T15 vêm da seção 10
do `analyze/plan.md`; V1 a V10 são os itens do "Verificar no `/test`" do `review/review.md`. Textos de tela entre aspas,
como o app mostrou.

Ambiente: `CI=1 pnpm exec expo start --web --port 8091`, sessão `mp` do `agent-browser` com perfil em disco temporário
e relógio deslocado por init script (`hrpgClockOffsetMs` no `localStorage`, fixado ao meio-dia do dia escolhido).
Programa criado pelo questionário em 13/11/2026 (Dia 1), com `water`, `social_media`, `wake_on_time` e
`post_meal_walk`, contrato de 7 dias assinado. Para o Dia 22, o console inseriu 21 conclusões de `water` (Dias 1 a 21),
revisões fictícias das semanas 1 e 2 (automaticidade 9 na semana 2) e 500 XP fictícios. As revisões das semanas 3, 6
e 10 foram feitas pela tela.

- [x] ✅ **MP-T1 / V1. Construção depois da revisão da semana 3** (navegador, en, 390 × 844)
  No Dia 22 (04/12/2026), abrir `/` levou direto à revisão "WEEK 3 CLOSED" e `programs.phase_shown` continuou `NULL`
  enquanto a revisão estava aberta. Depois de "Confirm review", a volta para a Hoje mostrou o modal "New program phase"
  com "DAY 22 · PHASE 2 OF 3", o título "Building", o corpo com "21 foundation days" e "up to 2 new quests" e o botão
  "Go on to Day 22". A linha das fases tinha a fundação cheia em verde e a construção com 1 de 23 dias em laranja.

- [x] ✅ **MP-T5 / MP-R6. Fase no fim da fila** (navegador, observador de DOM nos diálogos)
  Na mesma revisão, `water` graduou (automaticidade 9 em duas semanas seguidas e 100% de conclusão) e o XP foi de 500
  para 700. A ordem registrada foi "Habit formed" (Drink water, +200 XP), depois "Level up" (Level 4) e só então "New
  program phase". A fase apareceu uma vez.

- [x] ✅ **MP-T2 / V2. A tela da fase não repete** (navegador e banco)
  Depois de "Go on to Day 22", `SELECT phase_shown FROM programs` deu `building`. Recarregar `/today` e trocar de aba
  (Insight e de volta para Today) não reabriu o modal; o observador registrou só a folha de check-in. A parte do efeito
  duplo do React não foi reproduzida: o app não usa `StrictMode` e o bundle web roda o efeito uma vez. O que cobre esse
  caso é a fila de leituras e o teste "segunda chamada no mesmo dia devolve null" de `showMilestoneScreen.test.ts`.

- [x] ✅ **MP-T3. Consolidação no Dia 45** (navegador, pt-BR, 375 × 667)
  No Dia 45 (27/12/2026), depois da revisão da semana 6, abriu "Nova fase do programa" com "DIA 45 · FASE 3 DE 3",
  "Consolidação", "Daqui até o Dia 66 não entram quests novas. O foco agora é levar cada meta até o alvo." e o botão
  "Seguir para o Dia 45". A marca passou a `consolidation`. Fundação e construção cheias em verde; consolidação com 1
  de 22 dias.

- [x] ✅ **MP-T4 / V4 / MP-R4. Fase pulada mostra só a atual** (navegador, pt-BR, 390 × 844)
  Com `phase_shown` posto em `NULL` pelo console e o relógio no Dia 50 (01/01/2027), abriu um único modal: "DIA 50 ·
  FASE 3 DE 3", "Consolidação", botão "Seguir para o Dia 50", linha com "dia 6 de 22". A construção não apareceu. A
  revisão da semana 7 estava pendente e foi adiada com "Agora não": a fase abriu mesmo assim, como a MP-D7 pede.

- [x] ✅ **MP-R2. A fundação não tem tela** (unit)
  `phases.test.ts` cobre o Dia 21, o Dia 1 e o Dia 0, e `showMilestoneScreen.test.ts` confere que nada é gravado na
  fundação. No navegador, a marca continuava `NULL` no Dia 22 antes da revisão, depois de a Hoje ter sido aberta no Dia
  1 e o Insight nos Dias 0 e 14. A Hoje não foi percorrida nos Dias 2 a 21.

- [x] ✅ **MP-T6 / V5 / MP-R9. Rótulo de dia e fase no Insight** (navegador, en e pt-BR, 390 e 375)
  Dia 0 (12/11/2026): só o título "Insight", sem rótulo. Dia 14: "Day 14 of 66 · Foundation". Dia 22: "Day 22 of 66 ·
  Building". Dia 45: "Dia 45 de 66 · Consolidação". Dia 66: "Day 66 of 66 · Consolidation". Dia 67: "Ciclo completo" e
  "Cycle complete". Em todos os casos o rótulo tem 14 pt de altura, uma linha só, em `rgb(252, 106, 0)` e
  JetBrains Mono 11 px, inclusive "Day 14 of 66 · Foundation" a 375. Na primeira passada a caixa divergia do artboard
  (achado A1 do `report.md`); a rodada 2 corrigiu, e o reteste abaixo confirma a caixa alta.

- [x] ✅ **MP-T7 / V6. Fim do ciclo depois da revisão da semana 10** (navegador, pt-BR, 390 × 844)
  No Dia 67 (18/01/2027), `/` levou à revisão "SEMANA 10 FECHOU", com "É a última semana do programa.". Depois de
  confirmar, a Hoje fez um único `push /cycle-end` e a marca foi para `after`. A tela mostrou "DIA 66 · CICLO
  COMPLETO", "Não é a linha de chegada", "1 hábito formado. O resto ainda está em formação…", os tiles "NÍVEL 4",
  "FEITAS 21" e "FORMADOS 1", o card "Compromisso não cumprido: 14% de 70%" e a lista "AINDA EM FORMAÇÃO" com "Limite
  de redes sociais · até 240 min · 7× por semana", "Acordar no horário · às 06:46 · 5× por semana" e "Caminhar depois de
  uma refeição · 5 min · 1× por semana". Os números batem com o banco: 700 XP dão nível 4, há 21 conclusões e uma quest
  graduada. O Insight do mesmo dia mostra os mesmos 14%.

- [x] ✅ **MP-T8. Revisão adiada no Dia 67** (navegador, pt-BR, 390 × 844)
  Com "Agora não" na revisão da semana 10, a Hoje ficou com "Revisar agora" e "Começar um ciclo novo", sem "Ver o
  resumo do ciclo". O `/cycle-end` não abriu e a marca continuou `consolidation`.

- [x] ✅ **V3. Mudança no meio da leitura (fila do `useMilestoneScreens`)** (navegador, histórico instrumentado)
  Partindo do Dia 67 com a revisão adiada, "Revisar agora", "Começar a revisão" e "Confirmar revisão" produziram a
  sequência `replace /review`, `push /review/result`, `replace /today`, `push /cycle-end`: um único `push` para o fim do
  ciclo. Recarregar `/` depois disso deixou o app em `/today`, sem `push` novo.

- [x] ✅ **MP-T9. Reabrir o resumo pela Hoje** (navegador, pt-BR, 390 × 844)
  Depois de visto o fim do ciclo, a Hoje mostrou "Ver o resumo do ciclo" acima de "Começar um ciclo novo". O botão abriu
  `/cycle-end` de novo. Recarregar a Hoje e abrir `/` não reabriram a tela sozinhos.

- [x] ✅ **MP-T11 / V7. Guarda da rota e "Voltar para a Hoje"** (navegador)
  `/cycle-end` aberto pela URL no Dia 30 (12/12/2026) e no Dia 66 (17/01/2027) terminou em `/today`. No Dia 67, com o
  `/cycle-end` recarregado (sem pilha no roteador), "Voltar para a Hoje" fez `replace /today` e caiu na Hoje com
  "Programa concluído". Aberto a partir da Hoje, o mesmo botão voltou pela pilha.

- [x] ✅ **MP-R5. O Dia 66 ainda não abre o fim do ciclo** (navegador e unit)
  No Dia 66, abrir `/` deixou o app em `/today`, a marca continuou `consolidation` e o Insight mostrou "Day 66 of 66 ·
  Consolidation". `phases.test.ts` cobre o limite 66/67.

- [x] ✅ **MP-T10. Começar um ciclo novo, com toque duplo** (navegador, en, 375 × 667)
  Um `dblclick` em "Start a new cycle" gerou um único `push /welcome` e um único rascunho novo em `answers`
  (`is_draft = 1`). O programa atual continuou no banco.

- [x] ✅ **MP-T12. Sem compromisso, sem formados e sem quests ativas** (navegador, en, 375 × 667)
  Com `commitment_signed_at` nulo e todas as quests em `removed` pelo console, a tela mostrou "No habit has formed yet,
  and that's fine…", o tile "FORMED 0", nenhum card de compromisso e "Every quest of the cycle has formed or left the
  plan." no lugar da lista. O banco foi restaurado logo depois.

- [x] ✅ **V6. Nota do ciclo novo** (navegador, pt-BR e en)
  "O ciclo novo começa pelo questionário. Seu XP e seu nível continuam." e "The new cycle starts with the
  questionnaire. Your XP and level carry over.", embaixo do botão dourado.

- [x] ✅ **MP-T13 / V10. Backup no formato 9 e importação do formato 8** (navegador, Ajustes e porta de arquivos do web)
  Com `phase_shown = 'consolidation'`, "Export backup" gerou `habit-rpg-2027-01-01.habitrpg.json` com
  `schemaVersion` 9 e `phase_shown` nas duas linhas de `programs` (`null` no programa 1, `consolidation` no 2). Com a
  marca zerada pelo console, "Import backup" e "Replace everything" devolveram `consolidation`, e a Hoje no Dia 50 não
  abriu tela nenhuma, nem depois de recarregar. Um arquivo montado com `schemaVersion` 8 e sem a coluna importou sem
  erro; a marca chegou nula e a Hoje do Dia 50 mostrou a consolidação uma vez, como o plano prevê para arquivo antigo.

- [x] ✅ **MP-T14 / V8. iPhone SE em inglês** (navegador, 375 × 667)
  A linha das fases cabe: "CONSOLIDATION" ocupa 101,4 pt numa fatia de 111,7 pt, sem reticências; "FOUNDATION" e
  "BUILDING" sobram folga. Fatias de 106,6, 116,7 e 111,7 pt, na proporção 21:23:22. O botão da construção fica em
  y = 591, dentro dos 667. No `CycleEnd`, o botão "Start a new cycle" começa em y = 722, abaixo da dobra, e a rolagem
  com a roda do mouse traz "Back to Today" para y = 591. Nenhum texto estoura a largura nas duas telas.

- [x] ✅ **MP-T15 / V9. Árvore de acessibilidade** (navegador)
  O modal é um `dialog` com o rótulo "New program phase" / "Nova fase do programa". A linha das fases é uma `image`
  só, com "Phase 2 of 3, Building: day 1 of 23", "Fase 3 de 3, Consolidação: dia 1 de 22" e "dia 6 de 22" no Dia 50.

- [ ] 🔒 **MP-T15 no VoiceOver** (iPhone)
  O navegador mostra os rótulos, mas não prova como o VoiceOver lê a linha das fases e o modal no iPhone. Passo 6 do
  roteiro manual do `report.md`.

- [ ] 🔒 **Migration `0009` no SQLite nativo** (iPhone)
  No web, o banco abriu com `user_version` 9 e a coluna `phase_shown TEXT` nula. Falta abrir no Expo Go um banco real
  na versão 8 com programa em andamento e conferir que o programa continua e a coluna nasce nula. Exige o backup antes
  (MP-P1). Passos 1 e 2 do roteiro.

- [ ] 🔒 **MP-P2. Primeira abertura real do Dia 22 e virada do dia com o app em segundo plano** (iPhone)
  O relógio do navegador é simulado por script e cada dia foi aberto com `reload`. A volta do segundo plano na virada do
  dia (`AppState` + `useCurrentDate`) e o relógio real ficam para o aparelho. Passos 3 a 5 do roteiro.

- [ ] Fora desta fatia (2c). **Quests que seguem para o ciclo 2 e escolha entre "começar o ciclo 2" e "refazer o
  questionário"**
  O corte de `specs/milestones.md` (fatia 2, segundo item) pede a lista das quests que seguem e duas saídas. Esta fatia
  mostra as quests como "Still forming" / "Ainda em formação" e oferece só o ciclo novo pelo questionário, por decisão
  registrada (MP-D1, MP-Q1 do plano; "Decisões em aberto" 1 do `review.md`). Não é defeito desta entrega. A spec fica
  `in-progress` até a fatia 2c.

- [x] ✅ **Comparação com o protótipo** (navegador e `docs/design/prototype/`)
  `PhaseChange` segue o artboard: rótulo laranja em caixa alta, título, parágrafo, linha das três fases e botão
  laranja. `CycleEnd` usa dourado `rgb(217, 164, 63)` no rótulo, no tile de formados e no botão. As diferenças
  esperadas vêm de decisões do plano: rótulo sem número do ciclo (MP-D8), "Ainda em formação" no lugar de "Vão para o
  ciclo 2" e sem "Refazer o questionário antes" (MP-D1), card do compromisso a mais (MP-D12) e fase no lugar da semana
  no Insight (MP-D15). A diferença sem decisão por trás era o achado A1 (rótulo do Insight sem caixa alta), corrigido na rodada 2 e
  conferido no reteste abaixo.

## Reteste (rodada 2)

- [x] ✅ **A1. Rótulo do Insight em caixa alta** (navegador, 390 × 844 e 375 × 667, pt-BR e en)
  O `eyebrow` do `Screen` agora sai em caixa alta (`text-transform: uppercase`), com a mesma cor `rgb(252, 106, 0)` e
  JetBrains Mono 11 px de antes. Dia 14: "DIA 14 DE 66 · FUNDAÇÃO" (179,4 pt) e "DAY 14 OF 66 · FOUNDATION" (195 pt).
  Dia 45: "DIA 45 DE 66 · CONSOLIDAÇÃO" (210,6 pt) e "DAY 45 OF 66 · CONSOLIDATION" (218,4 pt). Nos oito casos o
  rótulo ocupa uma linha só, sem reticências, inclusive a 375, onde a caixa tem 328 pt. O texto no DOM continua em
  caixa normal; a caixa alta vem do estilo.
