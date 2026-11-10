# Critérios de Aceite (Checklist)

Feature `insight-profile` (F5, Insight e Perfil). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 não
verificado (só no iPhone ou fora da passada). Entre parênteses, o instrumento usado. T1 a T20 são os critérios da
§10.0 do `analyze/plan.md`; E1 a E6 vêm da lista "Verificar no `/test`" do `review/review.md` e do que a passada
mostrou; I1 a I6 são o roteiro manual do iPhone (P8). As regras R173 a R179 são as da §7 do plano, com a R178 na
forma da decisão D1 do `/review`. Textos de tela aparecem entre aspas, como o app mostrou.

Sessão `f5` do `agent-browser`, programa criado pelo questionário na tela, em pt-BR: A1 "Nem bem nem mal", A2
Saúde e Carreira, Ganhar força, Iniciante, Sem tempo, sem limitações, sem equipamento, Concentração, nenhum vício,
sono Bem, Acordar mais cedo, 7 a 8 h, alimentação Saudável, dias Muito previsíveis, Preciso de estrutura, confiança
7, Gradual, 30 min, Manhã, Acordar e Café da manhã. O plano saiu com Beber água (7×), Limite de redes sociais (7×),
Acordar no horário (5×, dias 1 a 5 da semana do programa) e Ler (4×, dias 1, 2, 4 e 6): 23 agendamentos por
semana. O perfil saiu com Corpo 40, Mente 60, Sono 60, Alimentação 60, Garra 50, Relações 60, Propósito 60, foco em
Corpo e tipo Iniciante. O banco foi lido e alterado pelo console (`__r(<id>).openDatabase()`).

- [x] ✅ **T1. Sem programa** (navegador)
  Num contexto novo, `/insight` mostra "Your pillars and attributes show up here once the program starts." e
  `/profile` mostra "Your level and formed habits show up here." com o botão "Settings", que abre `/settings`. Em
  pt-BR, os textos são "Seus pilares e atributos aparecem aqui quando o programa começar." e "Seu nível e seus
  hábitos formados aparecem aqui.", com "Ajustes".

- [x] ✅ **T2. Pilares iguais ao perfil** (navegador + banco)
  Logo depois do onboarding, o rótulo do radar diz "Gráfico dos 7 pilares do Dia 1. Corpo: 40 de 100, Mente: 60
  de 100, Sono: 60 de 100, Alimentação: 60 de 100, Garra: 50 de 100, Relações: 60 de 100, Propósito: 60 de 100".
  Os valores batem com `SELECT pillar_* FROM profiles` e com o resultado da F2. O rótulo do eixo Corpo, o foco,
  aparece em dourado.

- [x] ✅ **T3. Dia 1 sem histórico (R173, R176, R177, R178)** (navegador)
  Os cinco atributos mostram hoje igual ao Dia 1 e "+0" (Confiança "50 → 50"). A projeção é maior que o Dia 1 em
  todos: Confiança 116, Foco 199, Disciplina 162, Força 111 e Sabedoria 88, que batem com uma conclusão por dia
  agendado até o Dia 66. Os dois cards de taxa dizem "As taxas aparecem depois do primeiro dia do programa.". No
  calendário de Beber água, a célula do Dia 1 tem contorno laranja de 2 px e as outras 65 têm o contorno fino de
  "Ainda não chegou". Em Acordar no horário, a célula do Dia 1 fica apagada ("Sem a quest").

- [x] ✅ **T4. Conclusão reflete no Insight** (navegador)
  Depois de concluir Beber água na Hoje e voltar ao Insight, Confiança vai de 50 para 51 e Força de 45 para 46
  ("+1"). A projeção continua 116 e 111. A célula do Dia 1 da água fica cheia (verde) e o resumo vira "Feitas: 1 ·
  Não feitas: 0".

- [x] ✅ **T5. Perfil no Dia 1 (R124, R126)** (navegador + banco)
  "NÍVEL 1", barra com "0/160 XP", "XP TOTAL 0" igual a `SUM(amount)` de `xp_ledger`, "SEQUÊNCIA 0 dias", "TIPO DE
  RESET Iniciante" e "FOCO DO PROGRAMA Corpo", iguais ao resultado da F2. Hábitos formados mostra "Nenhum hábito
  formado ainda. Uma quest se forma com nota de automaticidade 8 ou mais por 2 semanas e pelo menos 80% de
  conclusão.". Em en, a sequência é "0 days".

- [x] ✅ **T6. Várias semanas (R173, R175)** (navegador + banco)
  No Dia 22, com as semanas 1 a 3 semeadas e a água da semana 2 apagada: "Semana 1: 23 de 23 feitas, 100%",
  "Semana 2: 16 de 23 feitas, 69%" (16 ÷ 23 = 69,6, piso) e "Semana 3: 23 de 23 feitas, 100%", sem "em andamento"
  e sem semana 4, que ainda não tem dia encerrado. Recuando mais um dia (Dia 23), aparece "Semana 4 · em
  andamento". A legenda do card diz "Contam só os dias que já terminaram.".

- [x] ✅ **T7. Por pilar (R174)** (navegador)
  Os 7 pilares aparecem na ordem de `PILLARS`. Corpo, Mente, Relações e Propósito dizem "Sem quests deste pilar";
  Sono "15 de 15" (100%), Alimentação "14 de 21" (66%) e Garra "33 de 33" (100%). A soma dos pilares (62 de 69) é
  igual à soma das semanas (23 + 16 + 23 de 69). Corpo, o foco, fica em dourado.

- [x] ✅ **T8. Calendário (R178)** (navegador + banco)
  No Dia 22, a água mostra S1 com 7 células cheias, S2 com 7 contornos de "não feita", S3 com 7 cheias, o Dia 22
  cheio e o resto com contorno fino. O resumo "Feitas: 15 · Não feitas: 7" bate com as 15 linhas de `completions`
  da água. Trocar para Ler mostra as células dos dias sem leitura apagadas e "Feitas: 12 · Não feitas: 0", igual
  ao `COUNT(*)`. As colunas começam no dia de início do programa: "ter., qua., …, seg." com início numa terça e
  "sáb., dom., …" quando o início caiu num sábado. A S10 tem 3 células.

- [x] ✅ **T9. Quest graduada (R178 com a D1, R179, R173)** (navegador + banco)
  Com o `UPDATE` de graduação (água, `status_since` no Dia 14, 2026-11-02), o Perfil lista "Beber água" com
  "Formado em 2 de nov." (en: "Formed on Nov 2"). No calendário da água, todo dia depois do Dia 14 sem conclusão
  fica "Sem a quest", inclusive o Dia 21 e os dias 23 a 66. Nenhuma célula fica "Hoje" ou "Ainda não chegou". Os
  dias 15 a 20 e o Dia 22, que têm conclusão, continuam "Feita". As taxas param de contar a água depois do Dia 14:
  a semana 3 passa a ter 16 agendamentos (23 − 7).

- [ ] 🔒 **T10. Graduada pela revisão** (não executado)
  Critério opcional do plano. A passada graduou pelo banco (T9), não pela revisão semanal. A ordenação e o filtro
  dos hábitos formados estão cobertos pelos testes de R179; o caminho da revisão até o Perfil fica sem medição.

- [x] ✅ **T11. Dia 67 (R173, R177, R178)** (navegador)
  Com o programa recuado até o Dia 67, o radar dos atributos não tem traço tracejado; a legenda mostra só "Dia 1" e
  "Final", e o card termina com "O programa terminou. Estes são os atributos finais.". As linhas mostram só "Dia 1
  → final" com o ganho, sem "Dia 66:". As 10 semanas aparecem sem "em andamento", a semana 10 com 7 agendamentos (3
  dias). No calendário de redes sociais, as 66 células são "não feita" (S10 com 3) e nenhuma é "Hoje".

- [x] ✅ **T12. Escala do radar** (navegador)
  No Dia 22, o maior valor exibido é 199 (projeção de Foco) e o anel externo do radar dos atributos fica em 200: o
  raio do anel externo é 91,0 px e o ponto mais distante da linha tracejada fica a 90,5 px (199 ÷ 200 × 91). No Dia
  67, com máximo 74, o anel vai para 80, que também é múltiplo de 10.

- [x] ✅ **T13. Erro de leitura** (navegador + banco)
  Com `profiles` renomeada para `profiles_off` e a página recarregada, Insight e Perfil mostram "Algo deu errado."
  com "Tentar de novo" (`errors.UNKNOWN`). Restaurado o nome, "Tentar de novo" carrega o Perfil e, num segundo
  ciclo, o Insight.

- [x] ✅ **T14. Hoje com zero e com um (D171)** (navegador)
  Em pt-BR, com sequência 0: o cabeçalho da Hoje mostra "0 dias" e o card de Limite de redes sociais mostra "0
  seguidas"; o Perfil também mostra "0 dias". Com sequência 1: "1 dia" no cabeçalho e no Perfil e "1 seguida" no
  card. Em en: "0 days" e "0 in a row"; "1 day" e "1 in a row".

- [x] ✅ **T15. Resultado da F2 sem mudança** (navegador)
  O radar de `/result` tem os mesmos elementos da F2: 4 anéis, 7 eixos, um polígono preenchido laranja com opacidade
  0,25 e traço de 2 px, um ponto dourado no foco e o rótulo do foco em dourado. Não há polígono de contorno nem
  traço tracejado. Comparado com `.context/screens/f2-resultado-radar-ptbr-390.png`, o desenho é o mesmo; os valores
  e o foco mudam porque o perfil é outro.

- [x] ✅ **T16. iPhone SE (375 × 667)** (navegador)
  Em en e pt-BR, os 7 rótulos de pilar e os 5 de atributo ficam dentro do SVG de 311 px (nenhum corte; Alimentação,
  Relações e Propósito inteiros). A grade do calendário termina em 342 px, com células de 36 px, e o
  `scrollWidth` do documento é 375. Os chips quebram em duas linhas em en e em três em pt-BR. Os três `StatTile`
  do Perfil ("NÍVEL", "XP TOTAL", "SEQUÊNCIA" com "1 dia") não têm texto cortado nem elemento saindo da tela.

- [x] ✅ **T17. Idiomas** (navegador)
  Em en, nenhum acento nem chave crua na Insight ou no Perfil: "DAY 1 PILLARS", "ATTRIBUTES", "Day 66
  (projection)", "COMPLETION BY WEEK", "Only days that are over count.", "Week 4 · in progress", "no quests in this
  pillar", colunas "Tue, Wed, …, Mon", linhas "W1" a "W10", legenda "Done, Not done, Today, Not yet, Not
  scheduled", "Formed on Nov 2" e "Starter".

- [x] ✅ **T18. Acessibilidade na web** (navegador)
  Os radares têm `role=image` com rótulo que lista os valores. Cada linha do calendário é um `group` com "Semana N:
  feitas X, não feitas Y". Os chips têm `role=radio` e `aria-checked`. Em cada linha de taxa, a árvore de
  acessibilidade só tem a `progressbar` com o rótulo ("Semana 2: 9 de 23 feitas, 39%"); o cabeçalho visível
  ("Semana 239% · 9 de 23") tem `aria-hidden="true"`. A leitura no VoiceOver fica no I4.

- [x] ✅ **T19. Virada do dia** (navegador, relógio por init script)
  Numa sessão com o relógio em 23:59:40 e o Insight aberto no Dia 1, depois da meia-noite e sem recarregar: a
  célula do Dia 1 de redes sociais passou de "Hoje" para "Não feita", a do Dia 2 virou "Hoje", o resumo foi para
  "Done: 0 · Not done: 1" e as taxas apareceram com "Week 1 · in progress: 0 of 2 done, 0%".

- [x] ✅ **T20. Toque rápido nos chips** (navegador)
  Onze cliques seguidos nos chips em cerca de 300 ms deixaram marcado o último ("Ver o histórico de Ler"), com a
  grade de Ler, sem erro.

- [x] ✅ **E1. Troca de chip não lê o banco** (navegador)
  Com `all` e `get` do adaptador instrumentados, seis trocas de chip fizeram 0 leituras. Ir para a aba Perfil, para
  comparar, fez 6. O mapa de calendários vem pronto do carregamento.

- [x] ✅ **E2. Célula de hoje depois de concluir na Hoje, sem trocar de chip** (navegador)
  Com Limite de redes sociais escolhido no Insight, concluir a quest na Hoje e voltar levou a S1 de "Hoje" para
  "Feita" e o resumo para "Feitas: 1", com o mesmo chip marcado.

- [x] ✅ **E3. Insight recarrega no foco depois de um erro** (navegador)
  Com o Insight em erro e a tabela já restaurada, voltar à aba carregou a tela sem tocar em "Tentar de novo".

- [x] ✅ **E4. Projeção de atributo sem quest ativa** (navegador)
  Com a água graduada (única fonte de Confiança e Força no plano), a projeção desses dois atributos fica igual ao
  valor de hoje (Confiança 64 e 64, Força 59 e 59), e os outros continuam acima.

- [x] ✅ **E5. Limites do Dia 66 no motor (R173, R178)** (unit)
  No Dia 66, a semana 10 aparece "em andamento" com os dias 64 e 65; no calendário, a última célula é "Hoje" e
  nenhuma é "Ainda não chegou". Testes novos em `insight.test.ts`.

- [x] ✅ **E6. Conclusão depois da graduação e taxa da graduada (R178, R173)** (unit)
  Um dia com conclusão depois de `status_since` continua "Feita" e os dias seguintes ficam "Sem a quest", sem "Hoje"
  nem "Ainda não chegou". A graduada sai da conta das semanas depois de `status_since` (14, 14 e 7 agendamentos no
  Dia 22). Testes novos em `insight.test.ts`.

- [ ] 🔒 **I1. Radar no `react-native-svg` nativo** (iPhone, P8)
  No Expo Go, o radar dos atributos mostra o contorno do Dia 1, o polígono de hoje e a projeção tracejada em
  dourado, com a legenda repetindo os três traços.

- [ ] 🔒 **I2. Forma `_zero` no Hermes** (iPhone, P8)
  Em pt-BR, com sequência 0, a Hoje e o Perfil mostram "0 dias" e o card mostra "0 seguidas"; com 1, "1 dia" e "1
  seguida".

- [ ] 🔒 **I3. Datas e dias da semana pelo `Intl` do Hermes** (iPhone, P8)
  As colunas do calendário mostram os dias da semana curtos a partir do dia de início, e o hábito formado mostra
  "Formado em 2 de nov." (ou a data real) no formato do idioma.

- [ ] 🔒 **I4. VoiceOver** (iPhone, P8)
  Cada linha de taxa é lida uma vez só ("Semana 2: 16 de 23 feitas, 69%"), sem repetir o rótulo e o valor
  visíveis. Cada linha do calendário é lida como "Semana N: feitas X, não feitas Y" e os radares leem a lista de
  valores.

- [ ] 🔒 **I5. Toque nos chips com o dedo** (iPhone, P8)
  Tocar nos chips do histórico troca a grade na hora, inclusive em toques rápidos.

- [ ] 🔒 **I6. Rolagem com a barra de abas e a safe area** (iPhone, P8)
  No Insight, o fim do calendário e a legenda ficam acima da barra de abas; no Perfil, "Ajustes" fica visível.
