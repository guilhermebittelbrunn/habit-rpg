# Critérios de Aceite (Checklist)

Feature `onboarding-questionnaire` (F2). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 só dá
para verificar no iPhone. Entre parênteses, o instrumento usado. T1 a T18 são os critérios da §10.0 do
`analyze/plan.md`; os extras vêm da lista "Verificar no `/test`" do `review/review.md` e do que a passada no
navegador mostrou. As regras R132 a R151 são as da §7 do plano. Textos de tela aparecem entre aspas, exatamente
como o app mostrou.

Sessões do `agent-browser` usadas: `f2pt` (pt-BR, 390 × 844, cenário `typical`), `f2en` (en, 375 × 667,
`typical`), `f2nd` (pt-BR, 375 × 667, `noData`), `f2ns` (en, 390 × 844, `noSleep`) e `f2dn` (en, 390 × 844,
`denied`). Cada sessão começa com o banco OPFS vazio.

- [x] ✅ **T1. Primeiro uso abre a A1 (R132)** (navegador)
  Numa sessão nova, `/` redireciona para `/questions` na A1. O topo mostra "1 de 13" em pt-BR e "1 of 13" em
  en, sem botão Voltar, e o "Continuar" fica desabilitado até uma opção ser marcada. O total muda depois,
  conforme as áreas da A2 e a S2 (ver T3).

- [x] ✅ **T2. Fluxo inteiro com o perfil W1 do planner** (navegador + banco)
  Com A1 "Nem bem nem mal", A2 só Carreira, F1 Concentração, V1 Nenhum, S1 Bem, S2 Não, S4 Saudável, S5 Muito,
  S6 "Preciso de estrutura", S7 7, S8 Gradual, S9 30 min, S10 Manhã e S11 Acordar + Café da manhã, o Health
  `typical` mostra os quatro valores. O resultado tem radar de 7 eixos, foco Garra e tipo Desafiante. O
  se–então traz "Beber água" 7×, "Limite de redes sociais" 7× (os dois depois de acordar) e "Ler" 5× depois do
  café da manhã, o mesmo plano do caso W1 do `planner.test.ts`. Confirmar abre `/today`; recarregar continua em
  `/today`; abrir `/questions` ou `/plan-review` pela URL manda para `/today`.

- [x] ✅ **T3. Ramificação (R132, R134)** (navegador)
  A2 com Saúde, Disciplina e Relacionamentos mostra B1 a B5, D1, D2 e G1, nesta ordem, e não mostra V1 nem F1
  ("2 de 20"). A2 só com Carreira mostra F1 e V1 ("3 de 14"). S2 "Não" pula a S3 e vai direto para a S4; S2
  "Acordar mais cedo" faz a S3 aparecer e o total passa de 19 para 20.

- [x] ✅ **T4. Voltar sem perder respostas (R133)** (navegador)
  Depois de responder B1 a B5, D1, D2 e G1, voltar até a A2 e trocar Saúde por Saúde mental leva à C1 com
  "3 de 17". Voltar de novo e repor Saúde leva à B1 com "3 de 20", e B1 Condicionamento, B2 Iniciante, B3 Sem
  tempo, B4 Nenhuma e B5 Nenhum continuam marcadas.

- [x] ✅ **T5. Múltipla escolha: ordem, limite e opção exclusiva (R136, R137)** (navegador)
  Na A2, marcar Saúde, Disciplina, Relacionamentos e Carreira deixa as três primeiras com os selos 1, 2 e 3 e
  ignora a quarta. Desmarcar Saúde renumera Disciplina para 1 e Relacionamentos para 2; marcar Saúde de novo
  põe ela em 3. Na B4, "Nenhuma" limpa Joelho e Costas, e marcar Joelho tira "Nenhuma"; sem nada marcado o
  "Continuar" fica desabilitado (R138). B5 e V1 se comportam igual com "Nenhum".

- [x] ✅ **T6. Escala da S7** (navegador)
  São 10 botões em 2 linhas de 5. Em 390 × 844 cada um mede 65 × 44 px; em 375 × 667, 62 × 44 px. Os rótulos
  acessíveis são "Nota N de 10" em pt-BR e "Score N of 10" em en. O "Continuar" só habilita depois de uma nota.

- [x] ✅ **T7. Retomada (R135)** (navegador)
  Com respostas até a S4 e o cursor na S5, recarregar a página abre a S5 com "8 de 14", e voltar mostra a S4
  com "Saudável" marcada. Um rascunho gravado até a S1 pelo repositório retoma na S2 ("6 de 14").

- [x] ✅ **T8. Health sem dados (`noData`)** (navegador + banco)
  A tela mostra "Nada encontrado no Apple Health" e "Sem problema: o plano parte só das suas respostas.", com
  "Continuar". Com A2 Relacionamentos, S2 "Acordar mais cedo" e S3 "7–8 h", o plano não tem Caminhar e a frase
  sai "Depois do café da manhã, eu vou levantar às 08:00.". No banco, o perfil grava `baseline` nulo e
  `wake_on_time` grava a meta `{ start: 480, target: 480 }`.

- [x] ✅ **T9. Health `typical`: janelas e formatos por idioma (R139)** (navegador)
  pt-BR: "7.913", "3", "7,5 h", "Costuma acordar" "06:50". en: "7,913", "3", "7.5 h", "Usual wake-up time"
  "06:50". Pelo console, o provedor dá 7.913 passos, 3 treinos e 7,5 h na janela de 30 dias e acordar às
  06:48 na de 30 contra 06:50 na de 14: a tela usa a de 30 para os três primeiros e a de 14 para o horário.

- [x] ✅ **T10. Âncora editável (R148)** (navegador + banco)
  "Mudar o momento" abre só as âncoras marcadas na S11 ("Usar Acordar para Ler", "Usar Café da manhã para Ler").
  Escolher Acordar muda a frase para "Depois de acordar, eu vou ler." e deixa 3 quests em Acordar; o banco
  grava `reading` com `anchor = wake_up`. Com S11 = Acordar + Jantar e S2 "Acordar mais cedo", "Acordar no
  horário" cai em Jantar ("Depois do jantar, eu vou levantar às 08:00." no `noData`), como a decisão em aberto
  1 da revisão previa. Com só Acordar marcado na S11, nenhum card mostra "Mudar o momento".

- [x] ✅ **T11. Troca (R145)** (navegador)
  "Trocar" em Ler mostra "Planejar o dia (3 prioridades)" e "Preparar o amanhã", as duas do pilar Garra, e
  "Cancelar". Escolher a primeira troca o card e a frase ("Depois do café da manhã, eu vou planejar o dia.").
  "Beber água" tem uma alternativa só. "Falar com alguém próximo" (A2 Relacionamentos) mostra "Não há outra
  quest do mesmo pilar para você.".

- [x] ✅ **T12. Remoção (R146, R147)** (navegador)
  Remover até sobrar uma quest deixa o "Remover" desabilitado com o aviso "O plano precisa de pelo menos uma
  quest.". No perfil com Disciplina + Saúde, Álcool, Tarde da noite, "Quero alta performance", Máximo e 60 min,
  o plano tem 7 quests; remover "Sem álcool" leva "Ajustar o ambiente" junto e sobram 5, em pt-BR e en. Trocar
  "Sem álcool" por "Preparar o amanhã" mantém o ambiente.

- [x] ✅ **T13. Plano para obstáculos (R141 a R143)** (navegador)
  No mesmo perfil, "Sem álcool" mostra "Se for tarde da noite, então faço isto no lugar: Ler 10 minutos." e,
  em en, "If it's late at night, then I'll do this instead: Read for 10 minutes.". As outras quests, com B3
  "Sem tempo", mostram a versão mínima ("Se eu estiver sem tempo, então faço só a versão mínima: Um copo de
  água."). No W1, sem B3 nem D2, o obstáculo também é "sem tempo" (R143).

- [x] ✅ **T14. Toque duplo no Confirmar** (navegador + banco)
  Dois `click()` seguidos pelo DOM em "Começar o programa" deixaram 1 linha em `programs`, 1 em `profiles`, 1
  resposta final em `answers` e nenhum rascunho, 2 linhas em `quests_state` (o plano editado tinha 2 quests) e
  a semana 1 em `plan_weeks`. O programa vai de 2026-11-10 a 2027-01-14 e a `user_version` é 5.

- [x] ✅ **T15. Voltar ao plano sugerido** (navegador)
  Depois de trocar Ler, remover Beber água e Limite de redes sociais, "Voltar ao plano sugerido" devolve as 3
  quests do início, com Ler de novo no café da manhã, e o botão some. A âncora editada no se–então também
  volta à sugerida.

- [x] ✅ **T16. iPhone SE (375 × 667)** (navegador)
  Na A2 e na S11, a lista rola e "Voltar"/"Continuar" ficam fixos entre y = 611 e 655. O radar cabe (rótulos de
  x = 16 a 308, `scrollWidth` 375) e a lista de pilares aparece inteira ao rolar. Na revisão, nenhum texto
  passa da largura do elemento e as frases quebram linha sem corte.

- [x] ✅ **T17. Fluxo inteiro em inglês** (navegador)
  As 20 perguntas, o Health, o resultado, o se–então, a revisão e a mensagem de erro de gravação aparecem em
  inglês, sem chave crua e sem texto em português. As frases seguem a gramática do idioma ("After I wake up, I
  will drink water.", "After dinner, I will stay off alcohol.").

- [x] ✅ **T18. Voltar do navegador em `/health`** (navegador)
  De `/plan-review`, o voltar do navegador passa por `/if-then`, `/result` e `/health`, e de `/health` chega à
  S11 com Acordar e Café da manhã marcados. Seguir de novo pelo "Continuar" refaz o caminho sem ler o Health
  outra vez.

- [x] ✅ **Erro de gravação no Confirmar mantém as edições (`DB_WRITE_FAILED`)** (navegador + banco)
  Com o trigger `f2_fail_week` (`RAISE(ABORT,'simulated')` antes de inserir em `plan_weeks`), tocar "Start the
  program" mostra "Couldn't save. Try again." e a revisão continua com 6 quests, sem o "Focus block" removido.
  O banco fica só com o rascunho: nenhuma linha em `profiles`, `programs`, `quests_state` ou `plan_weeks`.
  Depois de `DROP TRIGGER`, o segundo toque grava e abre `/today`.

- [x] ✅ **A revisão não pisca o plano sugerido ao confirmar** (navegador)
  Um `MutationObserver` registrou o texto da tela a cada mudança do DOM durante a confirmação de um plano
  editado (2 quests). Os estados foram dois: a revisão com "Quests no plano: 2" e a tela Hoje. Nenhum estado
  intermediário mostrou o plano sugerido de 3 quests.

- [x] ✅ **"Revisar respostas" não deixa tela velha no caminho** (navegador, re-medido)
  O erro `INVALID_ANSWERS` aparece certo ("Some answers are missing or invalid. Review the questionnaire.").
  Na primeira medição, `router.navigate("/questions")` empilhava uma `/questions` nova e o voltar do navegador
  passava pela `/result` antiga com o erro (D1 do `test/report.md`). Com `router.dismissTo("/questions")`, o
  toque volta à `/questions` que já estava na pilha: o DOM fica com uma tela só. Depois de seguir até `/result`
  sem erro, o voltar mostra `/health` e depois `/questions`, e nenhuma `/result` com erro. Aberta pela URL sem
  `/questions` na pilha, a `/result` com erro é substituída pela `/questions`. A `/questions` reaproveitada
  mostra a S11 marcada da memória, embora o rascunho não tenha a S11; "Continuar" regrava a S11 e segue.

- [x] ✅ **Cenários `noSleep` e `denied`, e falha de leitura (R140)** (navegador)
  `noSleep`: passos "7,913" e treinos "3" aparecem, sono e acordar mostram "No data", e o fluxo segue até o
  se–então ("After breakfast, I will get up at 08:00." com S3 "7–8 am"). `denied`: "Nothing found in Apple
  Health" e o resultado abre normalmente. Com o `getBaseline` do provedor trocado por uma função que lança,
  `readHealth` devolve `null` e `hasHealthData` devolve falso, ou seja, a tela de "sem dados".

- [x] ✅ **Rotas abertas pela URL recalculam a partir do rascunho** (navegador)
  Sem programa, abrir `/plan-review` ou `/if-then` pela URL monta o plano a partir do rascunho salvo. Com o
  rascunho incompleto, `/result` mostra o erro `INVALID_ANSWERS` em vez de quebrar.

- [x] ✅ **Depois de confirmar, o voltar não reabre o onboarding** (navegador)
  Na sessão en, o voltar do navegador logo depois da confirmação sai do app (`about:blank`) em vez de voltar
  para a revisão.

- [x] ✅ **Ajustes continua rolando com o `ScrollView` em `flex: 1`** (navegador)
  Em 375 × 667 o conteúdo de Ajustes cabe na tela e o `ScrollView` ocupa a altura útil. Com a janela reduzida
  a 375 × 200, o `ScrollView` rola 78 px até o fim e o último rádio ("English") fica visível.

- [x] ✅ **Suíte, tipos e lint** (unit)
  `pnpm test` com 25 arquivos e 654 testes verdes (653 do handoff + 1 criado), `pnpm typecheck` e `pnpm check`
  limpos. As contagens por arquivo batem com o handoff.

- [ ] 🔒 **Migration `0005` no SQLite nativo** (manual no iPhone)
  O app atualizado no Expo Go sobre um banco na versão 4 abre a A1 sem "Couldn't update the app data." e o
  questionário grava o rascunho. Roteiro no `test/report.md`.

- [ ] 🔒 **Matar o app no meio do questionário e retomar** (manual no iPhone)
  Fechar o Expo Go por completo na S5 e abrir de novo leva à primeira pergunta sem resposta válida, com as
  anteriores marcadas.

- [ ] 🔒 **Gesto de voltar do iOS entre as telas** (manual no iPhone)
  Deslizar da borda esquerda em `/health`, `/result`, `/if-then` e `/plan-review` volta uma tela e mantém as
  respostas; em `/today` depois de confirmar, o gesto não reabre o onboarding.

- [ ] 🔒 **Safe area com notch e Dynamic Island** (manual no iPhone)
  O progresso e o título não ficam embaixo da ilha nem do relógio, e o rodapé fixo ("Continuar", "Começar o
  programa") fica acima da barra de gestos.

- [ ] 🔒 **Radar no `react-native-svg` nativo e fontes próprias** (manual no iPhone)
  O radar desenha os 7 eixos com o foco em dourado e os rótulos dentro da tela, e os títulos usam a fonte
  Unbounded, como no navegador.
