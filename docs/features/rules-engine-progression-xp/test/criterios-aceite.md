# Critérios de Aceite (Checklist)

Feature `rules-engine-progression-xp` (subtarefa 3 de 3 do épico `rules-engine`). Status de cada item:
✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o instrumento usado.
As regras R86 a R131 e o caso W2 são os da §7 do `analyze/plan.md`; "provisória" quer dizer que o
`PRODUCT-SPEC.md` não fixa o valor e a pergunta segue aberta (Q31 a Q48).

Esta subtarefa não tem tela. Toque repetido na interface, voltar no meio do fluxo, iPhone SE e o idioma inglês
não acrescentam informação (§10 do plano). A única superfície em execução é a abertura do app, que roda a
migration `0004`. As fixtures `life-reset-run-1/2` não existem (D48, pendência P1) e não entram como critério.

- [x] ✅ **Calendário do programa: Dia N, semana, semana da quest e fase (R86 a R89)** (unit)
  2026-11-09 é o Dia 1 e 2027-01-13 é o Dia 66 de um programa que começa em 2026-11-09. O Dia 7 fecha a semana
  1, o Dia 8 abre a 2 e o Dia 22 abre a 4. A semana 10 tem só os Dias 64 a 66, e nenhuma ocorrência cai depois
  do Dia 66. Uma quest que entrou na semana 4 está na sua semana 1 durante a semana 4 do programa. Os Dias 21,
  22 e 45 são fundação, construção e consolidação.

- [x] ✅ **Versão mínima nas semanas 1 a 3 da quest (R90)** (unit)
  Nas semanas 1 a 3 da quest, as flexões pedem 1 flexão e a água pede 0,25 L (provisório para a base, Q33). Na
  semana 4 o dia pede a meta da semana. Uma quest que entrou na semana 4 do programa continua na versão mínima
  até a sua semana 3. O acordar não tem fase mínima e pede o horário da semana desde o Dia 1.

- [x] ✅ **A rampa da meta só começa na semana 4 da quest (R91)** (unit)
  A revisão com 100% na semana 3 da quest devolve `advance`, mas a semana seguinte continua com `rampSteps` 0,
  meta 10 e 2× nos dias 0 e 3. Na semana 4, a mesma revisão aprova o passo 1: meta 12, 3× nos dias 0, 3 e 5.
  A leitura da semana 4 como passo 0 é provisória (Q31).

- [x] ✅ **Meta da semana pela fórmula da rampa e pelo nível de dose (R92, R93)** (unit)
  Flexões no nível 2 (10 a 30, W = 9) pedem 20 com 4 passos e 12 com 1 passo, porque a meta arredonda para o
  lado do início. A meta nunca passa do alvo, mesmo com 20 passos. O nível 4 chega a 30 em 5 passos e o nível
  1 fica em 21. O limite de games no nível 4 sai de 99 e desce a 60 minutos em 5 passos. O limite de redes desce
  15 minutos por passo em qualquer nível, porque a base usa o W do nível 2 (provisório, Q34).

- [x] ✅ **Horários de sono andam 15 minutos por passo, desde a semana 1 (R94)** (unit)
  O acordar das 09:30 com alvo 07:15 vai a 09:15 no primeiro passo e chega a 07:15 em 9 passos. O deitar da
  01:30 com alvo 23:00 vai a 01:15 no primeiro passo e para às 23:00, porque a conta é circular na meia-noite.
  A revisão com 100% na semana 1 já adianta o acordar para 09:15.

- [x] ✅ **Metas que não andam (R95)** (unit)
  O Diário fica em 3 linhas com qualquer número de passos, porque o alvo tem outra unidade (provisório, Q35).
  3 gratidões continuam 3, e uma quest sim/não não tem meta numérica.

- [x] ✅ **O avanço para no fim da rampa, e o recuo seguinte mexe na meta (R92, R94, R105)** (unit, testes novos)
  A rampa tem tantos passos quanto a meta leva até o alvo: 8 para flexões no nível 2, 5 no nível 4, 8 para
  passos de 8.000 a 10.000, 6 para o acordar das 09:30 às 08:00, 7 para o acordar das 09:37 às 08:00 (97
  minutos arredondam para cima) e 10 para o deitar da 01:30 às 23:00. Sem álcool, o Diário e passos já no alvo
  têm rampa de 0 passos. Flexões no passo 8, em 30, com 100% na semana 9 ficam no passo 8 e em 30; com 0% vão
  ao passo 7, meta 27 e 3×. O acordar no passo 6 (08:00) com 100% fica no 6; com 0% volta ao 5 e às 08:15.
  Antes da correção do revisor, uma revisão a mais no alvo levava o contador a 9 e o recuo deixava a meta em 30.

- [x] ✅ **Frequência sobe e desce de 1 em 1 dia, com a trava da semana 4 (R96 a R98)** (unit)
  Sem álcool sobe de 3× para 4× no primeiro passo aprovado e fica em 3× nas semanas 1 a 3 da quest (trava
  provisória, Q32). A frequência para no alvo do catálogo (flexões em 4×), o bloco de foco não passa de 5×, e
  a base universal e os horários de sono não ganham nem perdem dia. O dia novo entra sem tirar os antigos: dias
  0 e 3 ganham o 5, e 0, 2 e 4 ganham o 5; o dia novo só sai dos dias disponíveis. No recuo, 0, 3 e 5 perdem o
  5, o empate tira o dia mais tarde e uma quest de 1× não perde o último dia. A escolha dos dias é provisória
  (Q47).

- [x] ✅ **Ajustar o ambiente sai depois da semana 1 (R99)** (unit)
  Depois da revisão da semana 1, a quest fica com resultado `finished`, status `finished` em 2026-11-15, não
  aparece na semana 2 e não gera XP de graduação. Provisório (Q43).

- [x] ✅ **Taxa da semana por quest (R100)** (unit)
  Quest fixa conta só as conclusões nos dias agendados: feita fora do dia agendado, não conta. Quest flexível
  conta qualquer dia da semana até a frequência: 3 dias quaisquer dão 100%, e 5 conclusões contam 3 de 3. Sem
  ocorrência agendada (dias fora do programa na semana 10), a taxa é `null` e a quest mantém. A contagem só nos
  dias agendados é provisória (Q45).

- [x] ✅ **Graduação com automaticidade 8 e 80% por 2 semanas (R101)** (unit)
  Nota 8 nesta semana e na anterior, com 80% nas duas, gradua: a quest sai do plano com status `graduated` no
  último dia da semana revisada e +200 XP. Nota 8 só nesta semana não gradua, e nota 9 por 2 semanas com 79%
  também não. O "nas duas" é provisório (Q36). A revisão registrou que a graduação pode acontecer já na semana 2
  da quest (decisão 1 do `review.md`, em aberto).

- [x] ✅ **Faixas da revisão: avança, mantém e recua (R102 a R105)** (unit)
  95% nesta e na anterior avança e pede sugestão; 94% na anterior não pede. 80% avança um passo. 75% e 50%
  mantêm meta e frequência. 3 de 7 (43%) volta um passo e tira um dia, e o passo 0 não fica negativo.

- [x] ✅ **Menos de 25% por 2 semanas pergunta se quer pausar, trocar ou remover (R106)** (unit)
  Com menos de 25% nesta semana e na anterior, a quest recua e marca `askToChange`. Com 25% na anterior, não
  pergunta. O recuo junto da pergunta é provisório (Q46).

- [x] ✅ **Limite do sono segura o avanço dos horários (R107)** (unit)
  Com 6,5 h de média medida, o acordar com 100% devolve `advance` com `sleepLimited` e fica no passo 0, às
  09:30. Com 7 h, ou sem dados de sono, avança para 09:15. O limite não segura o recuo (o acordar no passo 2 com
  0% e 5 h de sono vai ao passo 1) e não segura quest que não é de sono. Provisório (Q37).

- [x] ✅ **Gosto baixo oferece troca no mesmo pilar (R108)** (unit)
  Gosto 2 nesta semana e na anterior oferece até 2 alternativas do mesmo pilar; gosto 3 não oferece troca.

- [x] ✅ **Notas fora da escala e revisão sem notas (R109, R110)** (unit)
  Automaticidade 11 e gosto 2,5 lançam `INVALID_PROGRESS_INPUT` com `details.field` `automaticity` e
  `liking`. Revisão pulada (notas `null`) gera a semana seguinte do mesmo jeito: a quest com 86% avança e não
  gradua.

- [x] ✅ **Sugestão de quest nova só na construção, 1 por revisão e 2 por programa (R111)** (unit)
  Uma graduação na semana 3 abre sugestão para a semana 4. Nenhuma sugestão na fundação nem na consolidação, a
  terceira sugestão do programa não aparece e a candidata que estoura o orçamento de S9 dá lugar à seguinte.
  O "1 por revisão" e o orçamento são provisórios (Q42).

- [x] ✅ **Escolhas da revisão e ordem da semana seguinte (R112 a R114)** (unit)
  A quest aceita começa na semana seguinte com a meta do nível de dose, `rampSteps` 0 e origem `suggestion` ou
  `swap`. Trocar Leitura por Estudo remove a Leitura e não conta como quest nova. A quest pausada não aparece na
  semana seguinte. Aceitar uma quest que já está no programa lança `INVALID_PROGRESS_INPUT` com `quest`. A
  semana 2 repete os dias da semana 1.

- [x] ✅ **Resgate depois de 2 faltas seguidas (R116)** (unit)
  Duas faltas seguidas nas ocorrências agendadas antes de hoje disparam o resgate, com a versão mínima. Uma falta
  não dispara, a ocorrência de hoje não conta como falta e dias sem a quest não contam. Na quest flexível, as
  ocorrências são os dias sugeridos.

- [x] ✅ **XP por conclusão e dia difícil (R117 a R119)** (unit)
  A conclusão vale 25 XP. A 21ª conclusão da quest ainda ganha +10 de início; a 22ª vale só 25. A versão mínima
  marcada no dia difícil vale 12 XP (metade arredondada para baixo) e bônus de início de 5; nas semanas 1 a 3
  da quest a versão mínima vale cheio. Arredondamento e escopo do bônus provisórios (Q39, Q40).

- [x] ✅ **Bônus de dia completo, semana, graduação e marco de streak (R120 a R123)** (unit)
  Concluir a última quest agendada do dia dá +25; com uma faltando, nada; desfazer devolve o bônus; dia sem
  quest agendada não ganha. Semana com 80% no total ganha +100, com 79% não, e a quest graduada conta no total.
  Graduar dá +200. Contrato de 7 dias paga +50 no sétimo dia seguido, uma vez por programa; sem contrato não há
  marco, e o contrato de 14 não paga o de 7. Provisório (Q38).

- [x] ✅ **Nível por 40·n² (R124)** (unit)
  159 XP é nível 1, 160 XP é nível 2 e 10.000 XP é nível 15 (o 16 pede 10.240).

- [x] ✅ **Atributos e projeção do Dia 66 (R125, R128)** (unit)
  Concluir Leitura soma 1 em WIS e 1 em FOC. A projeção no Dia 1 soma todas as ocorrências da semana 1 repetidas
  até o Dia 66, a conclusão feita entra na projeção e a quest graduada para de projetar. A frequência fixa na
  projeção é provisória (Q41).

- [x] ✅ **Streak geral e streak por quest (R126, R127)** (unit)
  4 de 5 quests mantêm o streak geral e 3 de 5 zeram; hoje incompleto não quebra; dia sem quest agendada não
  conta nem quebra. No streak por quest, uma falta isolada depois de 3 cumprimentos não zera e não soma, uma
  falta depois de 2 zera e duas faltas seguidas zeram. A revisão deixou em aberto como contar a quest flexível
  no streak (decisão 2 do `review.md`).

- [x] ✅ **Dia difícil pela energia baixa (R129)** (unit)
  Com energia `low`, `questsForDay` devolve a versão mínima de toda quest do dia. Sem check-in, o dia pede a meta
  da semana. Sem a revisão da semana anterior, o dia repete a última semana gravada.

- [x] ✅ **Mesma entrada, mesma saída, e motor puro (R130)** (unit, `grep`)
  O mesmo input gera a mesma revisão, o mesmo dia, o mesmo streak e a mesma projeção. Em `src/engine`, fora dos
  testes, a única ocorrência de `new Date(` é `new Date(Date.UTC(...))` em `calendar.ts:15`, sobre a data
  recebida; não há `Date.now`, `Math.random` nem `console`. Os imports de `progression/` e `xp/` ficam dentro de
  `src/engine`.

- [x] ✅ **Entrada inválida lança `INVALID_PROGRESS_INPUT`, com texto nos 2 idiomas (R131)** (unit)
  A data 2026-02-30, a semana 0, a semana 11, sono negativo e quest fora do programa lançam `EngineError` com
  `INVALID_PROGRESS_INPUT` e o campo em `details.field`. A chave `errors.INVALID_PROGRESS_INPUT` existe em
  pt-BR ("Não deu para calcular o progresso com esses dados. Tente de novo.") e en ("We couldn't work out your
  progress from this data. Try again."), e o código está em `ENGINE_ERROR_CODES`.

- [x] ✅ **Constantes nomeadas e provisórias conferidas** (`grep`)
  As constantes da tabela "Constantes provisórias" do plano batem com `src/engine/constants.ts`:
  `RAMP_START_QUEST_WEEK` 4, `BASE_QUEST_RAMP_DOSE` 2, `SUGGESTIONS_PER_REVIEW` 1, `MINIMAL_VERSION_WEEKS` 3,
  `SLEEP_RAMP_MIN_HOURS` 7, `MINIMAL_COMPLETION_XP_DIVISOR` 2, `STREAK_FORGIVE_AFTER` 3 e
  `RAMP_TARGET_WEEK_BY_DOSE` 10, 9, 8 e 6.

- [x] ✅ **Migration `0004` no adapter em memória** (unit)
  Aplicada em sequência, cria `completions`, `weekly_reviews`, `checkins` e `xp_ledger` com as colunas, as
  chaves com `CASCADE`, as `UNIQUE` e os índices parciais, e acrescenta `programs.streak_contract` e
  `quests_state.status`, `status_since` e `origin` com default. Aplicada sobre um banco v3 com programa, mantém
  o programa e deixa `status = 'active'` e `origin = 'plan'`. A sequência de versões continua sem buraco.

- [x] ✅ **Conclusão, desfazer e revisão são atômicos; toque repetido não duplica** (unit, navegador)
  No adapter em memória, a conclusão grava XP na mesma transação, o segundo toque não duplica linha nem XP,
  desfazer apaga a conclusão e o XP dela e regrava o bônus do dia, e uma falha no XP desfaz a conclusão. A
  segunda revisão da mesma semana falha na `UNIQUE` e não deixa nada, e a mudança de status de quest que não
  está ativa desfaz a revisão inteira. No `expo-sqlite` do navegador, o `ON CONFLICT DO NOTHING` do segundo
  toque devolveu `changes` 0, e um `full_day` repetido dentro da transação desfez a conclusão que vinha antes.

- [x] ✅ **Repositórios de leitura (check-in, XP, programa)** (unit)
  O check-in grava, regrava no mesmo dia e lê por data e por intervalo. O total de XP soma todos os programas,
  e `paidMilestones(programId, excludingDate)` devolve o marco já pago, menos o do dia que está sendo
  recalculado. `getWeeks` sai em ordem, `setStreakContract` grava o contrato e a semana 1 sai com `rampSteps` 0.

- [x] ✅ **Testes existentes sem perder asserção** (`git diff`, comparação com os snapshots)
  Nos arquivos de teste compartilhados com a planner, as únicas linhas removidas são chamadas de
  `runMigrations` trocadas por `MIGRATIONS.slice(0, n)` e um import ampliado com `daysBetween`.

- [x] ✅ **A planner sozinha continua verde** (tree montado por `verify-planner.sh`)
  O tree com HEAD, os arquivos da planner e os snapshots `planner/` passa no Biome (104 arquivos, nenhuma
  correção) e no `tsc`, e o Vitest roda 354 testes em 15 arquivos, todos passando.

- [x] ✅ **Gates limpos** (`pnpm check`, `pnpm typecheck`, `pnpm test`)
  Biome com 130 arquivos e nenhuma correção, `tsc --noEmit` sem erro e 562 testes em 21 arquivos passando.

- [x] ✅ **T2: boot com armazenamento limpo** (navegador, 390 × 844)
  Uma sessão nova abre na aba Today sem a tela de erro de boot, com `user_version` 4, `foreign_keys` 1, as 10
  tabelas vazias e os 5 índices únicos parciais do `xp_ledger`. Depois de escolher Português e recarregar, a
  tela mostra "Hoje" e `settings` tem `language = pt-BR`.

- [x] ✅ **T3: boot sobre um banco v3** (navegador, 390 × 844, pt-BR)
  O banco v3 foi criado pelo código da planner sozinha, com idioma Português e um programa fictício. Depois de
  trocar o servidor para esta entrega e recarregar a mesma aba: `user_version` 4, sem
  `errors.DB_MIGRATION_FAILED`, Ajustes em português com `language = pt-BR`, o programa com `streak_contract`
  nulo e as duas quests com `status = 'active'` e `origin = 'plan'`.

- [x] ✅ **Cascade de `completions` para `xp_ledger` e índices parciais no navegador** (navegador)
  Com `PRAGMA foreign_keys` 1, apagar a conclusão levou as 2 linhas de XP ligadas a ela. O índice parcial recusou
  um segundo `full_day` no mesmo dia, um segundo XP `quest` da mesma conclusão, um segundo bônus de semana e uma
  segunda graduação da mesma quest, e aceitou `full_day` em outro dia. Uma `completion_id` inexistente foi
  recusada. Apagar o perfil levou programa, quests, semanas, conclusões, revisões e XP.

- [ ] 🔒 **`0004` no SQLite nativo do iPhone (P4)** (manual)
  Abrir o app no Expo Go depois desta entrega tem de chegar à aba Hoje sem "Não foi possível atualizar os dados do
  app." (`errors.DB_MIGRATION_FAILED`) e com o idioma salvo. Só o aparelho mostra isso; o roteiro está no
  `test/report.md`.
