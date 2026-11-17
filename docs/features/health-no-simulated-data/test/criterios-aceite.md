# Critérios de Aceite (Checklist)

Feature `health-no-simulated-data`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no
iPhone. Entre parênteses, o meio da verificação.

Ambiente: três subidas de `CI=1 pnpm exec expo start --web --port 8081 --clear`, uma sem a variável, uma com
`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical` e uma com `shortSleep`. O `agent-browser` rodou com perfil em disco
temporário e relógio deslocado por init script (`hrpgClockOffsetMs` no `localStorage`). As duas primeiras subidas
responderam o questionário com as mesmas respostas, listadas no `report.md`. Todo número de saúde citado aqui é
fictício: sai do mock ou foi digitado no teste.

- [x] ✅ **HS-R1. Só leitura com fonte `appleHealth` conta como medida** (unit)
  `isMeasuredHealthSource` devolve verdadeiro só para `appleHealth`; `simulated` e `null` não contam, e os três
  acessores (`measuredBaseline`, `measuredWakeTime`, `measuredSleepHours`) devolvem `null` nesses casos. A lista vem
  da constante `MEASURED_HEALTH_SOURCES` e a regra, do PRODUCT-SPEC § Integração com Apple Health › Antes da fase
  nativa. Coberto em `src/engine/__tests__/health.test.ts`, describe "HS-R1".

- [x] ✅ **HS-R2. Pilares só mudam com baseline medido** (unit e navegador)
  `buildProfile` com baseline simulado, ou sem fonte, dá o mesmo perfil que `baseline: null`; com o mesmo baseline
  medido pelo Apple Health, Body e Rest mudam. No navegador, as mesmas respostas deram o mesmo perfil nas subidas sem
  variável e com `typical` (7.646 passos, 3,3 treinos e 7,4 h de sono simulados): foco Corpo, tipo Lutador e pilares
  Corpo 45, Mente 60, Sono 60, Alimentação 55, Garra 45, Relações 60 e Propósito 60, idênticos nas duas.

- [x] ✅ **HS-R3. Caminhar (`steps`) só entra no plano com passos medidos** (unit e navegador)
  Com 8.000 passos simulados, `steps` não aparece no plano nem nas alternativas. No navegador, com 7.646 passos
  simulados (`typical`), o plano saiu sem "Caminhar" e a troca de "Flexões" ofereceu só "Abdominais" e "Caminhada ou
  corrida"; a palavra "Caminhar" não aparece em nenhum lugar da tela de revisão do plano.

- [x] ✅ **HS-R4. `steps` na seleção sem passos medidos é `INVALID_PLAN_INPUT`** (unit)
  `composePlan` com `steps` na seleção e baseline simulado lança `EngineError` com `code: "INVALID_PLAN_INPUT"` e
  `field: "selection"`. O erro não chega à tela no fluxo normal, porque `steps` nunca é oferecido sem passos medidos.
  Coberto em `planner.test.ts`, teste "HS-R4".

- [x] ✅ **HS-R5. Acordar parte do alvo de S3 quando não há mediana medida** (unit e navegador)
  Mediana de 09:30 com fonte simulada dá `wake_time` com início igual ao alvo, igual a `medianWakeTime: null`. No
  navegador, S3 "Entre 6 e 7 da manhã" deu "levantar às 07:00" (a borda tardia da janela) nas duas subidas, embora a
  mediana simulada do `typical` fosse 06:46. No banco das duas subidas, `wake_on_time` foi gravado com
  `{"kind":"wake_time","start":420,"target":420}`.

- [x] ✅ **HS-R6. Dias de treino atuais só vêm do Health com fonte medida** (unit e navegador)
  Os testes de `currentTrainingDays` que já existiam passam com o acessor novo. No navegador, B2 "2 ou 3 dias por
  semana" deu "Flexões 2× por semana" e "Já faço isso: 2 dias por semana" nas duas subidas; os 3,3 treinos simulados
  do `typical` não mudaram nada.

- [x] ✅ **HS-R7. Limite do sono da revisão só com sono medido** (unit e navegador)
  Sono de 5 h com fonte `simulated` ou `null` não segura o acordar com 100%; o mesmo sono medido pelo Apple Health
  segura. No navegador, com `shortSleep` (média simulada de 5,2 h na semana) e o acordar feito em 6 de 6 dias, o card
  mostrou "MOVES UP" e "Already at the goal.", não o texto `sleep_limit` ("Measured sleep was under … h this week").
  A revisão foi gravada com `outcome = 'advance'`.

- [x] ✅ **HS-R8. Sugestão e troca da revisão seguem a HS-R3** (unit)
  Com passos do Apple Health, `steps` entra na troca de "Flexões" e é a sugestão da semana de graduação; com os mesmos
  passos simulados, não entra em nenhuma das duas. Coberto em `progression.test.ts`, describe "HS-R8".

- [x] ✅ **HS-R9. Dado simulado não muda perfil nem plano** (unit e navegador)
  Para as mesmas respostas, perfil e plano com leitura simulada são `toEqual` aos de nenhuma leitura. No navegador, as
  duas subidas gravaram as mesmas cinco quests (água, redes sociais, acordar, flexões, ler), com metas, frequências e
  dias da semana 1 idênticos linha a linha no banco.

- [x] ✅ **HS-T1. Tela de saúde sem números, sem a variável** (navegador, pt-BR 390 × 844 e 375 × 667)
  A tela mostrou só "Seu ponto de partida", o card "APPLE HEALTH / A leitura chega na versão nativa / Por enquanto o
  app não lê o Apple Health. Seu perfil, o plano e as metas saem só das suas respostas." e o botão "Continuar". O texto
  da página não tem nenhum dígito nem as palavras "simulado" ou "Ajustes". No iPhone SE o botão fica no rodapé e o
  card cabe sem rolagem. "Continuar" levou a `/result`.

- [x] ✅ **HS-T2. Mesma tela com o simulado ligado** (navegador, pt-BR e en, 390 × 844 e 375 × 667)
  Com `typical`, o provider devolveu números (conferido no console), e a tela ficou igual à do HS-T1. Em en: "Your
  starting point", "Reading arrives in the native version", "For now the app doesn't read Apple Health. Your profile,
  plan and goals come from your answers alone." e "Continue".

- [x] ✅ **Texto de carregamento da tela de saúde** (navegador)
  "Lendo o Apple Health…" entra no DOM na primeira visita a `/health` e sai em seguida. Medido com observer: 9 ms
  entre aparecer e sumir, menos de um quadro de tela. Na segunda visita da mesma sessão, a frase não apareceu. O botão
  fica desabilitado só nesse intervalo. Fica como observação, sem falha (ver o `report.md`).

- [x] ✅ **HS-T3. Perfil e plano iguais com e sem o simulado** (navegador e banco)
  Mesmas respostas nas duas subidas, incluindo S2 "Quero acordar mais cedo" e B2 "2 ou 3 dias". `/result` e
  `/if-then` mostraram o mesmo texto, palavra por palavra. A diferença no banco está só em `profiles.baseline`: `NULL`
  sem a variável e `{"avgDailySteps":7646,"workoutsPerWeek":3.3,"avgSleepHours":7.4,"source":"simulated"}` com
  `typical`.

- [x] ✅ **HS-T4. Card dos Ajustes nas duas subidas** (navegador, pt-BR e en, 390 × 844 e 375 × 667)
  pt-BR: "Fonte dos dados" com "Nenhuma por enquanto" e a frase "Nesta versão o app não lê o Apple Health. Perfil,
  plano, metas e revisão semanal saem só das suas respostas; a leitura chega na versão nativa.". en: "Data source",
  "None yet" e a frase equivalente. Rótulos de acessibilidade: "Fonte dos dados de saúde: Nenhuma por enquanto" e
  "Health data source: None yet". A página não contém "simulado" nem "simulated". No iPhone SE o valor cabe numa linha
  ao lado do rótulo.

- [x] ✅ **HS-T5. Revisão com `shortSleep` sem limite de sono** (navegador, en 390 × 844 e 375 × 667)
  Ver HS-R7. A revisão abriu sozinha no Dia 8 e foi confirmada sem erro. Não há tela em pt-BR nesta medida: o texto
  `sleep_limit` está nos dois dicionários e a regra é a mesma, então o idioma não muda o resultado.

- [x] ✅ **HS-T6. Perfil antigo sem `source` e programa com Caminhar** (navegador, banco e unit)
  Um backup com `profiles.baseline` sem `source` (8.000 passos) e com `steps` no programa (meta 9.000 → 10.000)
  importou pela tela. O repositório leu `healthSource: "simulated"`. As revisões das semanas 1, 2 e 3 abriram sem
  erro, e "Walk" manteve "9,000 steps" em todas. Na semana 3, com gosto 1 por duas semanas, a folha "What to do with
  Walk?" ofereceu "Pause", "Swap for Sit-ups", "Swap for Walk or run" e "Remove", todas do pilar Corpo e sem Walk. A
  troca por Abdominais gravou `steps` como `removed` e `sit_ups` com `origin = 'swap'` na semana 4. O motor cobre o
  mesmo caso em `progression.test.ts`, describe "programa antigo que já tem Caminhar".

- [x] ✅ **Onboarding completo do zero até confirmar o plano** (navegador e banco)
  Do idioma na Welcome até a Hoje: 20 perguntas, saúde, perfil, plano se-então, revisão do plano, jornada, contrato
  assinado segurando o botão e lembretes. A Hoje abriu no Dia 1. Sem a variável, `profiles.baseline` ficou `NULL` (e o
  repositório lê `healthSource: null`); com `typical`, o baseline foi gravado com `"source":"simulated"`.

- [x] ✅ **Backup leva a fonte na ida e na volta** (unit)
  Um baseline com `"source":"appleHealth"` importado, exportado de novo e importado em outro banco volta como
  `healthSource: "appleHealth"`. Um baseline sem fonte volta como `simulated`. Coberto em `BackupRepository.test.ts`.

- [x] ✅ **Paridade e textos** (unit)
  `parity.test.ts`, `onboardingTexts.test.ts` e `settingsTexts.test.ts` passam: `healthRead.noData.body` não cita
  Ajustes, `healthRead.unavailable.body` cita a versão nativa, e os rótulos "Nenhuma por enquanto" / "None yet" e
  "Apple Health" são diferentes.

- [ ] 🔒 **Programa antigo no SQLite nativo** (roteiro manual no iPhone)
  Abrir a versão no Expo Go com o programa em andamento e conferir que a revisão seguinte não sugere Caminhar e não
  mostra o aviso de sono medido. É a pendência HS-P2.

- [ ] 🔒 **Refazer o questionário no iPhone** (roteiro manual no iPhone)
  Refazer o questionário e conferir que o perfil novo sai igual ao das respostas, sem efeito do simulado antigo. É a
  pendência HS-P1, opcional.

- [ ] 🔒 **VoiceOver nos dois cards** (roteiro manual no iPhone)
  O VoiceOver lê o card "A leitura chega na versão nativa" e o card dos Ajustes como "Fonte dos dados de saúde:
  Nenhuma por enquanto". No navegador só o `aria-label` foi conferido.
