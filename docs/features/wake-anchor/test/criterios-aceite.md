# Critérios de Aceite (Checklist)

Legenda do status ao fim de cada critério: ✅ verificado e correto · ❌ falha · 🔒 só dá para verificar no iPhone.
O meio de verificação vem junto (unit, navegador ou manual).

- [x] **WA-C1. Acordar no horário fica em Acordar com a âncora cheia**
  Com Acordar marcada em S11 e S2 = "Acordar mais cedo", a quest "Acordar no horário" (`wake_on_time`) recebe a
  âncora Acordar mesmo quando água e limite de redes já ocupam as 2 vagas (`MAX_QUESTS_PER_ANCHOR`). A regra vem da
  spec `wake-anchor`, aprovada pelo usuário em 2026-11-17, e das regras 1 e 2 da KB: o gatilho dessa quest é o
  próprio despertar. Nesses planos a âncora Acordar fica com 3 quests.
  Status: ✅ unit (WA-T1, WA-T5 a WA-T7; os quatro caem sem o `pinned`, medido) e navegador (S11 = Acordar + Café,
  as três primeiras quests do `if-then` começam por "Depois de acordar").

- [x] **WA-C2. As duas frases observadas não aparecem mais**
  Com S11 = Acordar + Café da manhã, o plano não mostra "Depois do café da manhã, eu vou levantar às…"; com S11 =
  Acordar + Almoço + Deitar, não mostra "Depois do almoço, eu vou levantar às…". Nos dois, a frase é "Depois de
  acordar, eu vou levantar às HH:MM." em pt-BR e "After I wake up, I will get up at HH:MM." em en, no `if-then`, no
  `plan-review` e no detalhe da quest.
  Status: ✅ unit (WA-T5, WA-T6) e navegador, 390 × 844, pt-BR e en: "Depois de acordar, eu vou levantar às 07:00." e
  "After I wake up, I will get up at 07:00." nos dois S11.

- [x] **WA-C3. Nenhuma outra quest muda de âncora nos planos observados**
  Nos planos de WA-C2, água e redes continuam em Acordar e a quarta quest continua onde estava: Ler no Café no
  primeiro plano e Ler em Deitar no segundo. Em planos maiores, uma quest que antes transbordava pode ocupar a vaga
  que o acordar deixou de usar, o que segue o passo 7 (ver `WA-Q3` do plano).
  Status: ✅ unit (WA-T5 a WA-T7 afirmam a lista inteira `questId@anchor`) e navegador ("Depois do café da manhã, eu
  vou ler." e "Ao deitar, eu vou ler.").

- [x] **WA-C4. O acordar conta na carga de Acordar**
  Depois que a quest de acordar entra em Acordar, ela ocupa uma vaga como as outras. Com S11 = Acordar + Café e a
  seleção água, acordar e alongamento, o alongamento (padrão Acordar) vai para o Café, porque água e acordar já
  enchem as 2 vagas. A carga não é reservada nem ignorada.
  Status: ✅ unit. O teste novo "o acordar ocupa uma das 2 vagas de Acordar: a quest seguinte de Acordar vai para o
  Café" cai quando o acordar preso deixa de somar na carga (medido numa cópia temporária do picker, depois
  restaurada). WA-T2 não discrimina essa regra, como o revisor apontou.

- [x] **WA-C5. A âncora escolhida pela pessoa vence**
  Ao mudar o momento da quest de acordar no `if-then` para outro momento marcado, a frase passa a usar esse momento.
  Voltar para Acordar restaura a frase. A lista de opções traz só os momentos marcados em S11. A regra nova vale só
  para a quest sem escolha.
  Status: ✅ unit (WA-T4) e navegador: pt-BR com S11 = Acordar + Café ("Depois do café da manhã, eu vou levantar às
  07:00." e de volta a "Depois de acordar…"); en com S11 = Acordar + Almoço + Deitar ("After lunch, I will get up at
  07:00." e de volta a "After I wake up…"). A gravação da âncora escolhida na confirmação não foi conferida em tela;
  está coberta por WA-T4 (o `composePlan` da confirmação respeita a âncora da seleção).

- [x] **WA-C6. Sem Acordar marcada, nada muda**
  Com S11 sem Acordar (Almoço + Jantar), a quest de acordar vai para a âncora marcada com vaga mais próxima, como
  antes: água e redes no Almoço, acordar e leitura no Jantar. A edição de âncora oferece só Almoço e Jantar.
  Status: ✅ unit (WA-T3) e navegador: "Depois do jantar, eu vou levantar às 07:00." / "After dinner, I will get up at
  07:00.", com as opções "Usar Almoço" e "Usar Jantar".

- [ ] **WA-C7. Lembrete diário com a frase nova (🔒 iPhone)**
  Num plano novo com Acordar marcada, o lembrete diário da quest de acordar usa "Depois de acordar". O corpo do
  lembrete monta a mesma chave `ifThen.sentence` com a âncora gravada (`src/features/reminders/reminderRequests.ts`),
  mas a notificação só existe no iPhone.
  Status: 🔒 roteiro manual no `report.md` (pendência WA-P2).

- [x] **WA-C8. Plano em andamento não muda**
  Um plano confirmado antes desta versão, com o acordar gravado em outro momento, continua com a mesma âncora na Hoje,
  na revisão semanal e no ciclo seguinte. Streak, XP e Dia N não mudam. Para ter a frase nova é preciso refazer o
  questionário (Ajustes, "Refazer o questionário"), o que começa um ciclo novo no Dia 1.
  Status: ✅ unit. WA-T9 mostra que a revisão não move o acordar gravado em Almoço; o teste existente de
  `nextCycle.test.ts` (linhas 171 a 180) mostra que o ciclo seguinte copia a âncora gravada. Não percorrido no
  navegador, porque exigiria um banco de versão anterior.

- [x] **WA-C9. Cadeia de Acordar com 3 quests na Hoje**
  Depois de confirmar o plano de WA-C2 (S11 = Acordar + Café), o card de cadeia de Acordar mostra água, redes e
  acordar sem corte nem sobreposição no iPhone padrão e no iPhone SE, em pt-BR e en. A quest de acordar tem 6 dias
  por semana e não cai no Dia 1 (terça), então a cadeia com 3 itens aparece a partir do Dia 2.
  Status: ✅ navegador, Dia 2 pela seta "Próximo dia": "DEPOIS DE ACORDAR · SEQUÊNCIA" / "AFTER I WAKE UP · SEQUENCE"
  com Beber água, Limite de redes sociais e Acordar no horário, em 390 × 844 e 375 × 667, nos dois idiomas.
