# Critérios de Aceite (Checklist)

Feature `today-screen` (F3, tela Hoje). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 só dá para
verificar no iPhone. Entre parênteses, o instrumento usado. T1 a T21 são os critérios da §10.0 do
`analyze/plan.md`; E1 a E7 vêm da lista "Verificar no `/test`" do `review/review.md` e do que a passada no
navegador mostrou; I1 a I4 são o roteiro manual do iPhone (P6). As regras R152 a R164 são as da §7 do plano.
Textos de tela aparecem entre aspas, exatamente como o app mostrou.

Duas rodadas. A primeira achou D1, D2 e D3 (T19, E3 e E7 em ❌). O revisor corrigiu os três e reescreveu o
subtítulo do check-in; a segunda rodada, numa sessão nova `f3r` com o mesmo perfil, re-mediu esses pontos e eles
passaram. Os itens abaixo trazem o estado final.

Sessões do `agent-browser`: `f3` (programa criado pelo questionário, relógio deslocável por init script, en e
pt-BR, 390 × 844 e 375 × 667) e `f3np` (banco vazio, só para o T18). Perfil respondido: A2 Saúde + Carreira,
B1 Força, B2 Iniciante, B3 Sem tempo, B4 e B5 Nenhuma, F1 Concentração, V1 Redes sociais, S1 OK, S2 Acordar mais
cedo, S3 6 a 7 h, S9 30 min, S10 Manhã, S11 Acordar + Café da manhã. O plano saiu com Beber água (7×), Limite
de redes sociais (7×), Acordar no horário (5×) e Ler (4×).

- [x] ✅ **T1. Onboarding abre a Hoje no Dia 1 (R164)** (navegador)
  Confirmar o plano abre `/today` com "1/66", "Level 1", "0/160 XP" e "0 days" (em pt-BR, "DIA", "NÍVEL" e
  "SEQUÊNCIA" com "2 dias" e "22 dias" mais tarde). A aba "To do (2)" mostra as duas quests marcadas para o Dia 1,
  agrupadas em "AFTER I WAKE UP"; Done (0) e Skipped (0). O Dia 1 só tem 2 das 4 quests porque Acordar usa os
  dias 2 a 6 da semana e Ler os dias 2, 3, 5 e 7: a frequência vem do planner, não da Hoje.

- [x] ✅ **T2. Card da quest** (navegador)
  Beber água mostra "After I wake up, I will drink water.", a mesma frase da tela de plano da F2, "Minimal
  version: One glass of water", "Week 1 of 3 on the minimal version", "Confidence +1 · Strength +1" e "0 in a
  row". A quest de sono aparece no Dia 23 com "After breakfast, I will get up at 06:50." (a mesma frase da F2,
  com a âncora gravada pela R76) e "Goal: at 06:50", que bate com `goal = 410` em `plan_weeks`.

- [x] ✅ **T3. Concluir (R157)** (navegador + banco)
  Concluir Beber água leva o card para Done, o XP vai de 0 para "35/160 XP", `completions` ganha 1 linha e o
  `xp_ledger` grava `quest` 25 e `start_bonus` 10.

- [x] ✅ **T4. Desfazer (R159)** (navegador + banco)
  "Undo completing Drink water" volta o card para To do, o XP volta a "0/160 XP", a aba Done mostra "No quests
  done on this day." e `completions` e `xp_ledger` ficam com 0 linhas.

- [x] ✅ **T5. Dia completo (R120, R160)** (navegador + banco)
  Com as 2 quests do Dia 1 feitas, o XP vai a "95/160 XP" (2 × 35 + 25), a sequência a "1 day", To do mostra
  "All done for today." e Done começa com "Full day: +25 XP". No Dia 23, completar as 4 quests leva o total de
  137 a 162 XP e o cabeçalho a "Level 2" com "2/200 XP".

- [x] ✅ **T6. Dia completo paga uma vez (R160)** (navegador + banco)
  Desfazer Limite de redes sociais derruba o XP para 35 e a sequência para 0; concluir de novo devolve "95/160
  XP". `SELECT COUNT(*) FROM xp_ledger WHERE kind='full_day'` dá 1 e a soma do ledger dá 95.

- [x] ✅ **T7. Toque repetido** (navegador + banco)
  Dois `click()` seguidos no DOM em "Complete Drink water" gravam 1 conclusão e 35 XP (`quest` 25 +
  `start_bonus` 10). Um `MutationObserver` registrou o "Complete Social media limit" passando por
  `aria-disabled="true"` durante a gravação e voltando a `false` depois.

- [x] ✅ **T8. Pular com e sem motivo (R161, R162)** (navegador + banco)
  "Skip" abre "WHY SKIP? (OPTIONAL)" com "No time", "Not feeling well", "Out of routine", "Other reason", "Skip
  without a reason" e "Cancel". "No time" leva a quest para Skipped com "Reason: No time" e grava
  `skips.reason = 'no_time'`. "Skip without a reason" grava `NULL` e o card mostra "Skipped". "Undo skip" volta
  para To do e apaga a linha. Com uma quest feita e outra pulada, nenhum `full_day` é gravado e To do mostra
  "Nothing left for this day.".

- [x] ✅ **T9. Check-in e dia difícil (R153, R154)** (navegador + banco)
  Sem check-in, o card pergunta "How is your energy today?". "Low" grava `checkins` com `low`, troca o título
  para "Today's energy: Low", mostra o aviso "Difficult day" e troca as metas pelas versões mínimas ("Minimal
  version: 1 page"). No Dia 23, concluir Ler grava `minimal = 1` e dá `quest` 12 + `start_bonus` 5, e a aba Done
  mostra "Done as the minimal version". Acordar continua pedindo "Goal: at 06:50" e dá 25 + 10. Trocar para
  "Normal" volta as metas ("Goal: up to 240 min") e a soma do ledger fica em 102.

- [x] ✅ **T10. Versão mínima nas semanas 1 a 3 (R90)** (navegador + banco)
  No Dia 1, sem check-in, a meta de Beber água é "Minimal version: One glass of water" e a conclusão vale 35 com
  `minimal = 0`. No Dia 23, a mesma quest pede "Goal: 2 L".

- [x] ✅ **T11. Editar ontem (R152, R158)** (navegador + banco)
  Com o programa recuado 22 dias, "Previous day" mostra "Yesterday · Mon, Nov 9 · Day 22" com os botões de
  Concluir e sem o check-in. Concluir lá grava `completions.date = '2026-11-09'` e o XP do cabeçalho sobe. Com
  ontem completo, a sequência passa de "1 day" para "2 days".

- [x] ✅ **T12. Dias antigos e futuros (R152)** (navegador)
  Anteontem (Day 21) mostra "You can only change today and yesterday." e nenhum botão de ação, só "Previous
  day", "Next day" e "Back to today". Amanhã (Day 24) mostra "Planned. The weekly review may change this day.",
  sem botões e sem check-in. "Previous day" fica desabilitado no Dia 1. Andando para a frente a partir do Dia 23,
  "Next day" desabilita no Dia 66, depois de 43 toques. "Back to today" volta para hoje.

- [x] ✅ **T13. Streak da quest com falta perdoada (KB-6, R127)** (navegador + banco)
  Com 20 conclusões semeadas de Beber água nos Dias 1 a 20, falta no Dia 21 e conclusões no Dia 22 e no Dia 23,
  o card mostra "22 in a row": a falta logo depois de uma sequência de 3 ou mais não zera. Antes de concluir o
  Dia 22, com as duas faltas seguidas, o card mostrava "0 in a row".

- [x] ✅ **T14. Virada de dia** (navegador, relógio deslocado)
  Com o relógio da página em 23:59:40, a Hoje passou de "Day 23" para "Day 24" às 00:00:11 em 375 × 667 e de
  "Day 24" para "Day 25" às 00:00:11 em 390 × 844, dentro dos 30 s de `TODAY_CHECK_INTERVAL_MS`. O check-in
  voltou a perguntar "How is your energy today?" e "Previous day" mostra o dia anterior como "Yesterday" com
  "Complete Read" e "Skip Read".

- [x] ✅ **T15. Depois do Dia 66** (navegador)
  Com o programa recuado mais 44 dias (hoje = Dia 67), o bloco de Dia mostra "66/66" e "Program complete", a
  área das quests mostra "The 66 days are over. The next cycle comes in a future version of the app." e "Next
  day" fica desabilitado. "Previous day" abre o Dia 66 como "Yesterday", com os botões de Concluir e Pular.

- [x] ✅ **T16. Erro de gravação** (navegador + banco)
  Com o trigger `f3_fail` em `completions`, "Complete Read" mostra o alerta "Couldn't save. Try again." e a
  contagem de `completions` (88), a soma do ledger (9145) e as abas ficam iguais. Depois do `DROP TRIGGER`, o
  toque seguinte grava, o alerta some e a aba vai para "Done (3)".

- [x] ✅ **T17. Erro de leitura** (navegador)
  Com `skips` renomeada para `skips_off`, reabrir `/today` mostra "Something went wrong." com "Try again".
  Depois de restaurar a tabela, "Try again" mostra o Dia 23 com o cabeçalho.

- [x] ✅ **T18. Sem programa** (navegador)
  Uma sessão nova abrindo `http://localhost:8081/today` termina em `/questions`, na pergunta "1 of 13".

- [x] ✅ **T19. Telas pequenas** (navegador)
  Em 375 × 667, `scrollWidth` dá 375, o navegador de datas fica numa linha e todos os alvos de toque têm 44 pt
  de altura ou mais: setas 44 × 44, energia 62 a 85 × 44, abas 108 × 44, motivos de pulo 115 a 142 × 44,
  Concluir e Pular 151 × 44, "Skip without a reason" e "Cancel" 309 × 44, "Desfazer pulo" 309 × 44. A aba
  Puladas mostra "Motivo: Sem tempo". Na primeira rodada, a legenda de XP cortava a partir do nível 12
  ("145/1.240…", D2). Com `numberOfLines={2}`, a segunda rodada mediu no nível 15 "145/1,240 XP", "1,105/1,240 XP"
  e "1.105/1.240 XP" inteiros em duas linhas (bloco de 83 × 28 em 375 e 88 × 28 em 390), em pt-BR e en, sem
  nenhum texto do cabeçalho cortado. Os 3 blocos ficam alinhados, com a mesma altura (109 × 120 em 375 e 114 × 120
  em 390) e o mesmo topo. "22 dias" quebra em duas linhas sem perder texto.

- [x] ✅ **T20. Idiomas** (navegador)
  Varrendo hoje, Feitas, Puladas, ontem, anteontem e amanhã, nenhum texto ou `aria-label` traz chave crua, e en
  não traz palavra em português (nem o contrário). Datas: "Tue, Nov 10" e "ter., 10 de nov.". Plurais: "1 day" e
  "22 days", "1 dia" e "22 dias", "1 seguida" e "22 seguidas". Separador decimal com a meta de água em 2,5:
  "Goal: 2.5 L" e "Meta: 2,5 L"; milhar: "1,240" e "1.240".

- [x] ✅ **T21. Volta para a aba** (navegador + banco)
  Perfil → "Settings" → voltar → aba Hoje abre `/today` sem alerta nem erro. Trocar o idioma nos Ajustes e
  voltar mostra a Hoje no idioma novo. Apagar uma conclusão pelo banco com a aba Perfil aberta e voltar para a
  Hoje muda a aba de "Done (3)" para "Done (2)", então a tela relê no foco.

- [x] ✅ **E1. Bônus de início nas 21 primeiras conclusões, pela ordem dos dias (PRODUCT-SPEC § XP, R118)** (unit + navegador + banco)
  Com 20 conclusões de Beber água antes de ontem, concluir hoje grava `quest` 25 + `start_bonus` 10. Concluir ontem
  em seguida grava `quest` 25 + `start_bonus` 10 em ontem (a 21ª pela data) e tira o `start_bonus` de hoje na mesma
  transação: o ledger fica com 60 XP. Desfazer ontem devolve o `start_bonus` a hoje (35 XP). Em `dayEdit.test.ts`,
  o limite está fixado por "concluir ontem como a 21ª tira o bônus de início de hoje", "com 21 conclusões antes
  de ontem, nem ontem nem hoje ganham bônus de início", "concluir ontem depois de hoje ainda paga o bônus quando a
  soma fica em 21" (agora conferindo que hoje mantém o bônus) e "desfazer ontem devolve o bônus de início a hoje".
  Somar a conclusão do dia editado na contagem dos dias seguintes é o que o primeiro deles prova: tirar essa soma
  de `src/engine/xp/edit.ts:79` derruba o teste.

- [x] ✅ **E2. Texto do dia difícil (R154)** (navegador)
  Com energia baixa hoje: "On this day, quests with a minimal version ask only for it. After the quest's first 3
  weeks, the minimal version is worth half the XP." e "Neste dia, as quests com versão mínima pedem só ela.
  Passadas as 3 primeiras semanas da quest, a mínima vale metade do XP.". Com um `checkins` de ontem em `low`,
  Ontem mostra o mesmo aviso nos dois idiomas, sem o card de energia e sem a palavra "Hoje".

- [x] ✅ **E3. Número do dia acompanha a data na troca de dia** (navegador)
  Na primeira rodada, o navegador mostrou a data nova com o número antigo por cerca de 18 ms (D3). Na segunda, o
  mesmo `MutationObserver` no `h1` registrou cinco trocas (para ontem, anteontem, hoje e amanhã, em en e pt-BR) e
  todas passam por um estado só com a data, sem número, antes do número novo: "Yesterday | Mon, Nov 9" →
  "Yesterday | Mon, Nov 9 | Day 22", "dom., 8 de nov." → "dom., 8 de nov. | Dia 21". Nenhum quadro mostra data nova
  com Dia N antigo.

- [x] ✅ **E4. Erro de gravação no check-in** (navegador + banco)
  Com `checkins` renomeada para `checkins_off` e a tela aberta, tocar "Low" mostra "Couldn't save. Try again."
  com `role="alert"` dentro do card de energia, e nenhum nível fica marcado. Depois de restaurar a tabela, o
  toque grava `low` e o alerta some.

- [x] ✅ **E5. "Dia completo" em dourado** (navegador)
  A aba Done do dia completo começa com "Full day: +25 XP" (e "Dia completo: +25 XP" em pt-BR) na cor
  `rgb(217, 164, 63)`, que é o `gold` (`#D9A43F`) de `src/ui/tokens.ts`.

- [x] ✅ **E6. Editar ontem recalcula hoje no banco (R158)** (navegador + banco)
  Com hoje completo (`full_day` id 21 em 2026-11-10), concluir a última quest de ontem grava `full_day` em
  2026-11-09 (id 24) e regrava o de hoje (id 25), um por dia. A sequência vai a "2 days" e a soma do ledger a 222.

- [x] ✅ **E7. Bônus de início sobrevive a desfazer e refazer hoje** (navegador + banco)
  Na primeira rodada, desfazer e refazer hoje depois de concluir ontem perdia o bônus da 21ª conclusão (D1). Na
  segunda, com o mesmo roteiro (20 anteriores, concluir hoje, concluir ontem, desfazer hoje, concluir hoje), o
  ledger termina com `quest` 25 + `start_bonus` 10 em ontem e `quest` 25 em hoje: 60 XP e 22 conclusões.

- [x] ✅ **E8. Subtítulo do check-in segue a R154** (navegador)
  Sem check-in, o card diz "Optional. With low energy, quests with a minimal version ask only for it." e
  "Opcional. Com energia baixa, as quests com versão mínima pedem só ela.". O texto não promete mais versão mínima
  para todas as quests.

- [ ] 🔒 **I1. Migration 0006 no SQLite nativo** (manual, iPhone)
  Abrir o Expo Go com um programa da F2 já gravado: o app tem de subir sem erro, a Hoje tem de abrir com o
  programa e pular uma quest tem de gravar e sobreviver a fechar e abrir o app.

- [ ] 🔒 **I2. Virada de dia com o app em segundo plano** (manual, iPhone)
  Deixar a Hoje aberta, mandar o app para segundo plano antes da meia-noite e voltar de manhã: o `AppState`
  tem de trazer o dia novo como Hoje, com o Dia N mais 1 e o check-in perguntando de novo, e o dia anterior
  como Ontem editável.

- [ ] 🔒 **I3. Plurais e datas no Hermes** (manual, iPhone)
  `Intl.PluralRules` e `Intl.DateTimeFormat` do Hermes têm de produzir "1 dia"/"2 dias", "1 day"/"2 days",
  "ter., 10 de nov." e "Tue, Nov 10", como no navegador.

- [ ] 🔒 **I4. Safe area, toque com o dedo e fontes** (manual, iPhone)
  O cabeçalho não pode ficar sob o notch ou a Dynamic Island, os botões do card têm de responder ao dedo sem
  toque duplo acidental, e os `StatTile` têm de usar Unbounded e JetBrains Mono.
