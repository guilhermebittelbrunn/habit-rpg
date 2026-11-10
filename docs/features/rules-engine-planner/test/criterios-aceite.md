# Critérios de Aceite (Checklist)

Feature `rules-engine-planner` (subtarefa 2 de 3 do épico `rules-engine`). Status de cada item:
✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o instrumento usado.
As regras R48 a R85 e o caso W1 são os da §7 do `analyze/plan.md`; "provisória" quer dizer que o
`PRODUCT-SPEC.md` não fixa o valor e a pergunta segue aberta (Q12 a Q30).

Esta subtarefa não tem tela. Toque repetido, voltar no meio do fluxo, iPhone SE e o idioma inglês não
acrescentam informação aqui (§10 do plano); a única superfície em execução é a abertura do app, que roda a
migration `0003`. As fixtures `life-reset-run-1/2` não existem (D17, pendência P1) e não entram como critério
desta entrega.

- [x] ✅ **Nível de dose a partir de S8, S6, S7 e do tipo de reset (R48 a R51)** (unit)
  A confiança S7 vira a escala 1 a 4 por `1 + (S7 − 1) × 3 / 9`: 1, 7 e 10 dão 1, 3 e 4. Gradual, "Preciso de
  estrutura" e confiança 7 dão nível 2; Rebuilder e Starter tiram 1, Disciplined e Optimizer somam 1, os outros
  tipos não mudam o nível. A média é arredondada antes do ajuste, e o resultado fica sempre entre 1 e 4, mesmo
  com Máximo, "Já disciplinado", confiança 10 e Disciplined, ou com Leve, "Travo no básico", confiança 1 e
  Starter. A conversão linear é provisória (Q12).

- [x] ✅ **Limite de quests da semana 1 por nível (R52)** (unit)
  O nível 1 corta o plano para 4 quests e o nível 4 para 7 (tabela 4, 5, 6, 7 da § Montagem). O corte só
  remove; um plano com poucas candidatas fica abaixo do limite sem ser completado (R73, provisória pela Q30).

- [x] ✅ **Meta inicial pela dose, com arredondamento para o lado do início (R53, R60b, R60c)** (unit)
  Níveis 1 e 2 começam no início da faixa; o nível 3 começa as flexões em 14 (20% da faixa) e o nível 4 começa
  a caminhada em 2,4 km (35%, sem o erro de ponto flutuante de 1 + 4 × 0,35) e o limite de games em 99
  minutos. Metas que sobem arredondam para baixo e limites arredondam para cima, com 1 casa em litros e km. Os
  horários de sono não recebem a fração (o nível 4 não adianta o acordar da semana 1), e metas com unidade
  diferente entre início e alvo (Diário: 3 linhas) ou sem faixa (3 gratidões) ficam no início do catálogo.

- [x] ✅ **Frequência inicial pela dose (R54)** (unit)
  O nível soma −1, 0, +1 ou +2 dias à frequência do catálogo: o nível 1 tira um dia das flexões e o nível 3
  põe um. A frequência nunca fica abaixo de 1×, nunca passa do alvo do catálogo (o nível 4 não leva a leitura
  acima de 5×) e nunca passa dos dias disponíveis. O teto é provisório (Q13).

- [x] ✅ **Base universal em todo plano, 7× e na meta do catálogo (R55, R57)** (unit)
  `water` e `social_media` entram em todo plano, em qualquer perfil testado (padrão, com vícios, com sono),
  ficam 7× e na meta do catálogo mesmo no nível 4, e o corte nunca as remove. Regra mantida do original
  (§ Visão geral).

- [x] ✅ **Abstinência começa em 3× por semana em qualquer nível (R56)** (unit)
  As quests `no_*` começam em 3× nos níveis 1, 2, 3 e 4, sem o ajuste de dose (Q15). Regra mantida do original.

- [x] ✅ **Sono pelo passo 2: acordar e dormir (R58 a R60)** (unit)
  S2 "Acordar mais cedo" põe só `wake_on_time`, "Dormir mais horas" põe também `in_bed_on_time`, e "Não" deixa
  o sono fora. Com mediana 09:30 e alvo 7 a 8 h, o acordar vai de 09:30 a 08:00; sem dado de sono, começa e
  termina no alvo (08:00); quem já acorda às 06:15 com alvo 6 a 7 h fica em 06:15; "8 h ou mais" não puxa quem
  acorda às 09:30. O dormir é sempre o acordar − 8 h (07:00 → 23:00), no início e no alvo.

- [x] ✅ **Pontuação das candidatas (R61, R62)** (unit)
  Pontuação = 0,5 × casa com foco ou áreas + 0,3 × (100 − pilar) / 100 + 0,2 × atributo novo. Quest do foco
  com pilar 40 e atributo novo vale 0,88; fora do foco e das áreas perde os 0,5; com os dois atributos já
  cobertos perde os 0,2. A definição dos termos é provisória (Q20).

- [x] ✅ **Foco e demais áreas (R63, R64)** (unit)
  O passo 3 escolhe as 2 quests do pilar do foco uma a uma (foco Drive: Leitura e depois Bloco de foco);
  com uma candidata só no pilar (Fuel), sai uma quest. O passo 4 põe 1 quest por área de A2 na ordem
  escolhida (Saúde e Relacionamentos depois de Carreira: Body e Connection, nessa ordem) e pula a área cujo
  pilar é o foco.

- [x] ✅ **Vícios e substituto (R65, R66)** (unit)
  Até 2 quests de vício, na ordem de V1: alcohol, porn e smoking geram só `no_alcohol` e `no_porn`. Junk food
  vira `balanced_meal` e procrastinação vira `focus_block`; redes sociais não duplicam a quest da base, e um
  vício cuja quest já entrou pelo foco não ocupa vaga. Sem álcool com gatilho "Tarde da noite" leva "Ler 10
  minutos"; sem D2 o substituto fica `null`; quest que não é de abstinência não leva substituto.

- [x] ✅ **Ajustar o ambiente entra com vício (R67)** (unit)
  Um vício põe `environment` uma vez, fora do limite de 2 quests de vício. Sem vício, ou só com redes
  sociais como vício, o plano não tem `environment`. A condição é provisória (Q24).

- [x] ✅ **Ajustar o ambiente sai junto com a última quest de vício no corte** (unit, mutação)
  Quando o corte do passo 6 tira a última quest de vício, `environment` sai na mesma volta e o laço continua
  medindo os limites sem ele. Foco Drive, pilares em 60, V1 = junk food, nível 2 e S9 = 45 dá
  `["water", "social_media", "reading", "focus_block"]`. Se o corte deixa outra quest de vício (nível 3, V1 =
  junk food e porn, sem limite de minutos), `balanced_meal` sai, `no_porn` fica e `environment` também fica.
  Tirar a chamada de `dropEnvironmentWithoutVice` derruba o primeiro teste; remover a checagem de vício
  restante derruba o segundo.

- [x] ✅ **Entrada restrita por passo (R68)** (unit)
  Sono só entra pelo passo 2; `environment`, abstinências e `gaming_limit` só pelo passo 5. Foco Drive sem
  vícios não sugere "Sem pornografia" nem nenhuma dessas quests, e foco Rest sem ajuda de sono escolhe
  `phone_out_of_bedroom` e `morning_sunlight`, nunca o acordar ou o dormir.

- [x] ✅ **Filtros, passos e catálogo filtrado (R69, R69b)** (unit)
  Joelho em B4 tira "Caminhada ou corrida" do foco Body. Sem média de passos, `steps` não concorre (Q18);
  com média, concorre e começa em média + 1.000, limitado a 10.000: 9.500 passos começam em 10.000, e 4.000
  começam em 5.000 no nível 2 e 6.000 no nível 3. Pilar sem candidata não quebra o plano: o passo pula, e a
  revisão devolve lista vazia de alternativas.

- [x] ✅ **Corte por limite de quests e de minutos (R70, R73)** (unit, mutação)
  Enquanto o plano passa do limite, sai a candidata de menor pontuação; no empate sai a que entrou por
  último. Base e sono ficam mesmo quando o limite corta todo o resto e mesmo com orçamento de 0 minutos.
  Trocar `<=` por `<` no desempate derruba "no empate corta a que entrou por último" e "o nível 1 corta o
  plano para 4 quests".

- [x] ✅ **Minutos de cada quest contra o orçamento de S9 (R71, R72)** (unit, mutação)
  Quest em minutos custa a meta (treino de força nível 2: 30), bloco de foco custa 25 por bloco, limites de
  uso e horários de sono custam 0, e as outras custam 5, inclusive o Diário, que não é limite de uso. A soma
  de todas é comparada com S9: 30 minutos cortam o bloco de foco do perfil padrão, 45 o mantêm. Voltar
  `isUsageLimit` à condição sem `targetUnit` derruba o teste do Diário. Os valores são provisórios (Q25).

- [x] ✅ **Âncora de cada quest (R74 a R76)** (unit)
  Cada quest vai para a `anchorDefault` marcada em S11 com vaga; senão, para a marcada mais próxima dela ou do
  ponto de S10, com no máximo 2 por âncora e empate para a mais cedo. Com uma âncora só marcada, as quests
  passam de 2 nela; "Tanto faz" usa a manhã. Âncora escolhida na revisão é mantida no `composePlan` e ocupa
  vaga. O ponto de S10 e o estouro são provisórios (Q27).

- [x] ✅ **Dia 1 e Dia 66 (R77, R79)** (unit)
  Programa que começa em 2026-11-09 termina em 2027-01-13 (início + 65, com virada de ano). O acordar nunca
  cai no Dia 1 (deslocamento 0), nos níveis 1 e 2.

- [x] ✅ **Distribuição na semana e virada de semana (R78, R80, R81)** (unit)
  Quest de 3× fica nos dias 0, 2 e 4; duas quests de 3× não caem nos mesmos dias; quest diária ocupa os 7
  dias e não desloca as outras. Bloco de foco num programa que começa na quarta fica nos deslocamentos 0, 1,
  2, 5 e 6 (pula sábado e domingo da semana que atravessa). Ritmo Turnos ou Caótico deixa as quests
  flexíveis; "Muito", "Quase sempre" e "Muda toda semana" deixam fixas.

- [x] ✅ **Mesma entrada, mesmo plano (R82)** (unit, grep)
  Duas chamadas com o mesmo input dão o mesmo plano. `src/engine/planner` e `calendar.ts` só importam de
  `src/engine`; fora de teste, o único `new Date` do motor é `new Date(Date.UTC(...))` em `calendar.ts:14`,
  sobre a string recebida, e não há `Date.now`, `Math.random` nem `console`.

- [x] ✅ **Revisão: alternativas e plano recomposto (R83, R84)** (unit)
  Leitura tem duas alternativas de Drive fora do plano; alternativa nunca é quest de vício nem quest barrada
  pelos filtros; pilar sem outra candidata devolve lista vazia. `composePlan` da seleção do próprio planner
  dá o mesmo plano do `buildPlan`, trocar uma quest mantém os dias das outras e remover uma monta o plano sem
  ela.

- [x] ✅ **Entrada inválida gera INVALID_PLAN_INPUT, com mensagem nos 2 idiomas (R85)** (unit, grep)
  `startDate` 2026-02-30, `medianWakeTime` 25:00, quest repetida, "Caminhada ou corrida" com joelho, o acordar
  sem horário-alvo de S3 e o Caminhar sem média de passos lançam `EngineError` com `code`
  `INVALID_PLAN_INPUT` e `details.field` (`startDate`, `medianWakeTime` ou `selection`). A chave
  `errors.INVALID_PLAN_INPUT` existe em pt-BR ("Não deu para montar o plano com esses dados. Revise as
  respostas e tente de novo.") e em en ("We couldn't build the plan from this data. Review your answers and
  try again."), e o código está em `ENGINE_ERROR_CODES`.

- [x] ✅ **Sem dados de saúde** (unit)
  Sem baseline e sem `medianWakeTime`, o plano sai com acordar e dormir no alvo de S3 (07:00 e 23:00 para 6 a
  7 h) e sem `steps`. Com passos e sem sono, `steps` parte da média e o acordar parte do alvo.

- [x] ✅ **Caso trabalhado W1 (perfil padrão do questionário)** (unit)
  Foco Drive, tipo Challenger, nível 2: o plano sai com água, limite de redes e leitura (café da manhã, 5×,
  dias 0, 1, 2, 4 e 5, pontuação 0,865, 10 minutos), o bloco de foco não cabe nos 30 minutos, e o programa vai
  de 2026-11-09 a 2027-01-13.

- [x] ✅ **Funções de calendário** (unit)
  `isLocalDate` aceita `2026-11-09` e recusa `2026-02-30` e `2026-11-9`; `addDays` atravessa mês e ano;
  2026-11-09 é segunda (1); `parseClock("07:15")` dá 435 e recusa `24:00` e `7:5`.

- [x] ✅ **Migration 0003 cria programs, quests_state e plan_weeks** (unit, navegador)
  Contra o adapter em memória, a `0003` cria as 3 tabelas com as colunas e `NOT NULL` da §3, as chaves
  estrangeiras com `CASCADE`, o índice `programs_profile_id` e as duas `UNIQUE`, e a sequência segue de 1 a 3
  sem buraco. No `expo-sqlite` do navegador, `PRAGMA table_info`, `foreign_key_list` e `index_list` mostram o
  mesmo. A `0001` e a `0002` não mudaram.

- [x] ✅ **Gravação do programa é atômica** (unit, mutação, navegador)
  Quest repetida no plano falha na `UNIQUE (program_id, quest_id)`, o repositório lança `DB_WRITE_FAILED` e
  não sobra linha em `programs`, `quests_state` nem `plan_weeks`. Tirar a transação do `create` derruba esse
  teste. No navegador, os mesmos três INSERTs dentro do `transaction` do adapter do app deixaram 0 linhas nas
  três tabelas, e a gravação válida seguinte recebeu o id 1.

- [x] ✅ **Chave estrangeira e cascata do programa** (unit, navegador)
  `profile_id` inexistente gera `DB_WRITE_FAILED` sem gravar nada. Apagar o perfil apaga programa, estados e
  semanas: no navegador, de 1, 3 e 1 linhas para 0, 0 e 0.

- [x] ✅ **Leitura do programa gravado** (unit)
  `create` grava 1 programa, 1 linha por quest e a semana 1; `PlanGoal`, `substitute` `null` e dias voltam
  iguais; `getLatest` devolve o último programa; `getWeek` devolve `null` para semana inexistente.

- [x] ✅ **Boot limpo no navegador chega à versão 3 (T2)** (navegador)
  Sessão nova do `agent-browser`, 390 × 844: o app abre em `/today`, sem tela de erro, e o banco fica em
  `user_version` 3 com `answers`, `plan_weeks`, `profiles`, `programs`, `quests_state`, `settings` e os
  índices `profiles_answers_id` e `programs_profile_id`, todas as tabelas novas vazias. Depois de escolher
  Português nos Ajustes e recarregar: "Hoje", "Suas quests do dia aparecem aqui depois do questionário." e as
  abas Hoje, Insight e Perfil.

- [x] ✅ **Boot sobre o banco v2 do código 9dc814c (T3)** (navegador)
  O banco v2 foi criado pelo próprio código de `9dc814c`, servido na mesma origem `localhost:8081`, com
  idioma Português e uma resposta fictícia em `answers`. Trocando o servidor para esta entrega e recarregando a
  mesma aba, o app abriu em pt-BR sem `errors.DB_MIGRATION_FAILED`, o banco foi de `user_version` 2 para 3, as
  três tabelas novas apareceram, `language = pt-BR` continuou e a resposta id 1 continuou lá.

- [x] ✅ **Abrir de novo não roda a 0003 outra vez** (navegador)
  Com o banco já em 3, um novo recarregamento abriu "Hoje" e manteve `user_version` 3 e `language = pt-BR`. O
  `runMigrations` só aplica versões maiores que a gravada.

- [x] ✅ **Gates limpos** (comando)
  `pnpm check` sem correção em 104 arquivos, `pnpm typecheck` sem erro e `pnpm test` com 15 arquivos e 354
  testes passando (352 de antes mais os 2 testes novos do `environment`).

- [ ] 🔒 **Migration 0003 no SQLite nativo do iPhone (P3)** (roteiro manual)
  A `0003` precisa rodar no `expo-sqlite` nativo do Expo Go sobre o banco que a F0 e a `0002` criaram no
  aparelho. Esperado: o app abre na aba Hoje no idioma salvo, sem "Não foi possível atualizar os dados do app."
  (`errors.DB_MIGRATION_FAILED`). Roteiro no `test/report.md`; fica 🔒 até o usuário confirmar.
