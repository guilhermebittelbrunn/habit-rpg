# Critérios de Aceite (Checklist)

Feature `onboarding-polish` (boas-vindas, Apple Health sem dados e tela de lembretes). Status de cada item: ✅
verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre parênteses, o instrumento. T1 a T15 são os
critérios da §10 do `analyze/plan.md`; E1 a E5 vieram da lista "Verificar no `/test`" do `review/review.md` (E4 e E5
são o item 17, da rodada 2); A1 é a comparação com os artboards; U1 e U2 são testes Vitest criados nesta etapa; R1 a
R4 são a regressão de Hoje, tela da quest e celebração (R4 na rodada 2); I1 a I7 são o roteiro manual da P18 do `docs/PENDING.md`. Textos de tela aparecem entre aspas,
como o app mostrou.

Ambiente: `CI=1 pnpm web --clear` na 8081, subido por mim três vezes com cenários diferentes
(`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` / `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO`: `noData`/`ask`, `denied`/`refuse`,
`typical`/`denied`). Sessão `op` do `agent-browser` com perfil do Chrome em disco temporário e um init script que conta,
a cada `requestAnimationFrame` e a cada mutação do DOM, os momentos em `/questions`, `/health`, `/result`, `/if-then`
e `/plan-review` sem nenhum elemento visível (`checkVisibility` com opacidade) com `background-image` de
`illustrations/onboarding`. O scheduler simulado foi lido e instrumentado pelo registro de módulos do Metro.

- [x] ✅ **T1. Primeiro uso** (navegador, en e pt-BR, 390)
  Perfil limpo, abrir `/`: a URL virou `/welcome` com "66-DAY PROGRAM", "One habit at a time becomes a new life", a
  frase do programa, "About 5 minutes. Everything stays on your iPhone, no account." e "Start". O personagem é um
  `svg` com `role="img"`, a descrição traduzida e duas máscaras aplicadas. "Start" abriu `/questions` em "1 of 19";
  voltar levou de novo a `/welcome`. Em pt-BR: "PROGRAMA DE 66 DIAS", "Um hábito por vez vira outra vida",
  "Começar". Diferenças para o artboard no A1.

- [x] ✅ **T2. Fundo nas trocas de pergunta** (navegador, en, 390, laço rAF + MutationObserver)
  Ida completa (boas-vindas, 19 perguntas, health, result, if-then, plan-review): 0 de 3.891 quadros e 0 de 68
  checagens sem fundo. Cinco perguntas para trás e cinco para frente (19 → 14 → 19) pelo botão "Back" do app: 0 quadros
  sem fundo nas trocas. O único quadro sem fundo dessa medição foi aos 315 ms da carga da página, antes de qualquer
  tela montar (o `BootLoading` do grupo, fora do escopo pelo plano).

- [x] ✅ **T3. Fundo na entrada de rota** (navegador, en, 390, mesmo laço)
  Com mais 3 voltas de `/health` até `/plan-review` (voltar três vezes e avançar pelos botões), o acumulado ficou em 0 de
  5.771 quadros e 0 de 95 checagens. Por rota: `/health` 1.853, `/result` 540, `/if-then` 966, `/plan-review` 918
  quadros, nenhum sem fundo.

- [x] ✅ **T4. Rolagem por pergunta e toque duplo em "Começar"** (navegador, en e pt-BR, 375 × 667)
  No SE, só a pergunta 19 rola (46 px nos dois idiomas). Rolada até 46, "Back" para a 18 e "Continue" de volta: a 19
  abriu em 0. Toque duplo com eventos de ponteiro a 40, 120, 250 e 400 ms de intervalo: nenhuma vez empilhou duas
  perguntas (uma só tela de pergunta no DOM). Um `dblclick` do CDP também empilhou uma só. Duas chamadas de `click()` no
  mesmo tick empilham duas, mas isso não acontece com dedo. Achado à parte: o segundo toque cai no link "Used the app
  before? Restore a backup", que fica no mesmo lugar do botão, e abre os Ajustes (relatório, O1; I2 no iPhone).

- [x] ✅ **T5. Health sem dados** (navegador, en e pt-BR, 390 e 375)
  Com `noData` e com `denied`, o card mostra "SEM DADOS DO APPLE HEALTH", "Tudo bem, o plano usa suas respostas" e "As
  metas começam pelo mínimo e sobem conforme você cumpre. Dá para conectar o Apple Health depois, em Ajustes." (en: "NO
  APPLE HEALTH DATA", "That's fine, the plan uses your answers", "...You can connect Apple Health later, in
  Settings."). Com `typical`, o resumo continua com "Passos por dia 7.712", "Treinos por semana 3", "Sono por noite
  7,5 h", "Costuma acordar 06:46"; o diff de `health.tsx` só toca o ramo `noData`.

- [x] ✅ **T6. Lembretes, ativar** (navegador, en, 390, `ask`)
  Confirmar o plano abriu `/reminders` com "only in its first 3 weeks" e "undone 2 times in a row". "Turn on reminders"
  levou à Hoje do Dia 1 ("Day 1 / 66"). Ajustes: "Reminders on: 60 scheduled."

- [x] ✅ **T7. Lembretes, agora não** (navegador, en e pt-BR, `ask`)
  "Not now" levou à Hoje; os Ajustes mostraram "Reminders are not on yet." e o botão "Turn on reminders". Um refazer
  depois disso mostrou a tela de lembretes de novo (D359).

- [x] ✅ **T8. Lembretes, recusa** (navegador, pt-BR, 390, `refuse`)
  "Ativar lembretes" levou à Hoje; Ajustes: "As notificações do app estão desligadas nos Ajustes do iPhone."; a
  permissão do scheduler ficou `denied`.

- [x] ✅ **T9. Permissão já decidida** (navegador)
  Três casos foram direto de "Começar o programa" para `/today`, sem a tela de lembretes: `granted` depois de ativar
  (mesma sessão, `ask`), `denied` depois de recusar (`refuse`) e `denied` desde o início (servidor com `denied`).

- [x] ✅ **T10. Refazer** (navegador, en)
  "Retake the questionnaire" nos Ajustes abriu `/welcome`; voltar dali levou a `/settings`. Com a permissão já
  `granted`, o refazer confirmado foi direto para `/today`. Depois de recarregar (o scheduler simulado volta a
  `undetermined`), o refazer confirmado abriu `/reminders`.

- [x] ✅ **T11. Retomar rascunho** (navegador, pt-BR, primeiro uso depois de "Apagar tudo")
  Duas respostas, reabrir `/` e recarregar: a URL ficou em `/questions` com "3 de 18" ("Objetivo de saúde"), sem passar
  pelas boas-vindas.

- [x] ✅ **T12. Recarregar em `/reminders`** (navegador, en)
  Recarregar na tela de lembretes levou a `/today`, "Day 1 / 66".

- [x] ✅ **T13. Toque repetido em "Ativar"** (navegador, en, 390, scheduler instrumentado)
  Dois toques a 80 ms com `requestPermission` atrasado em 300 ms: 1 chamada de `requestPermission`, 1 de `replaceAll`
  (60 lembretes) e 1 navegação (`replaceState /today`). O segundo toque acertou o spinner do botão em `loading`; "Not
  now" estava com `aria-disabled="true"` nesse momento.

- [x] ✅ **T14. Idiomas e tamanhos** (navegador, en e pt-BR, 390 e 375)
  Boas-vindas, Health sem dados e lembretes vistos nos dois idiomas a 375 × 667 e a 390 × 844 (en nas três; pt-BR nas
  três a 375 e boas-vindas, Health e lembretes a 390). Nenhum texto cortado; nenhum elemento com `scrollWidth` maior que
  a largura. No SE o personagem tem 301 pt (pt-BR) e 305 pt (en), e "Começar" termina em 635 de 667, sem rolagem. A
  tela de lembretes cabe no SE sem rolar nos dois idiomas (botões em 559 a 655, conteúdo até cerca de 515). Para provar
  a rolagem, encolhi a janela para 375 × 480: o conteúdo (520) rola dentro de 359, começa em 0 com o ícone visível em
  35 pt, chega ao fim da última frase e os dois botões ficam parados no rodapé.

- [x] ✅ **T15. Reduzir movimento** (navegador, `prefers-reduced-motion`)
  Sem a preferência, 40 valores de `transform` em 2 s e o topo do personagem foi de 16 a 10,8. Com `reduce`, um valor
  só (`matrix(1, 0, 0, 1, 0, 0)`) e o topo parado em 16.

- [x] ✅ **E1. Linha de 1 px na base do céu no SE** (navegador, 375 × 667, leitura de pixels do screenshot)
  O céu mede 443 pt (arredondado). Nas margens sem texto (x 0 a 15 e 345 a 374), as linhas 436 a 451 ficam todas
  entre 9,7 e 10,2 de brilho médio: não há linha clara. Medido com densidade 1; em 2× e 3× fica para o I7.

- [x] ✅ **E2. Ajustes: "permitido" só depois do reagendamento** (navegador, en, `replaceAll` atrasado 1,5 s)
  Sequência do card: "Reminders are not on yet." com o botão; o mesmo texto com o botão em carregamento; "Reminders on:
  60 scheduled.". É o comportamento que a revisão descreveu, sem efeito para o usuário além da espera.

- [x] ✅ **E3. Sem programa, toda entrada passa pelas boas-vindas** (navegador, en, rodada 2)
  Rodada 1: ❌. "Apagar tudo" já ia para `/welcome`, mas `/today` pela URL, sem programa, ia para `/questions` em "1 de
  13" (`app/(tabs)/today.tsx:77`). Rodada 2, com a linha trocada por `<Redirect href="/" />`: perfil limpo, abrir
  `/today` pela URL terminou em `/welcome` ("66-DAY PROGRAM"). Com um rascunho de 2 respostas e sem programa, abrir
  `/today` pela URL terminou em `/questions` com "3 of 18" ("Health goal"), duas vezes.

- [x] ✅ **E4. Toque duplo em "Começar" não abre os Ajustes** (navegador, en, 390 × 844, rodada 2)
  Primeiro uso, dois toques de ponteiro no mesmo ponto do botão. Com 40, 100, 250 e 350 ms de intervalo, o histórico
  registrou só `pushState /questions` e a tela ficou na pergunta 1; o segundo toque caiu no link "Used the app before?
  Restore a backup" e foi ignorado. Voltar levou às boas-vindas, e um toque em "Start" ali abriu a pergunta de novo,
  em todas as repetições. Com o link tocado 650 ms depois de abrir a pergunta, os Ajustes abriram normalmente
  (`pushState /settings`). A 450 ms o segundo toque abre os Ajustes, o que está fora da janela da trava.

- [ ] ❌ **E5. Toque duplo com 400 ms de intervalo** (navegador, en, 390 × 844, rodada 2)
  O repro da revisão pede que um segundo toque a 400 ms também não abra os Ajustes. Em três tentativas (intervalos
  medidos de 405, 403 e cerca de 400 ms), duas abriram `/settings`. A trava conta 400 ms a partir da montagem da
  pergunta (`app/(onboarding)/questions.tsx:22` e `:34`, `REPEAT_PRESS_GUARD_MS = 400` em `src/ui/tokens.ts:293`), e a
  montagem acontece alguns milissegundos depois do primeiro toque; um segundo toque a 400 ms cai na borda e o
  resultado depende do jitter. Severidade baixa: um toque duplo de dedo costuma ficar abaixo de 300 ms, faixa em que a
  trava segurou todas as vezes. Correção sugerida, se quiser folga: subir a constante para 500 ms.

- [x] ✅ **A1. Comparação com os artboards** (navegador, 390 × 844, artboards abertos no mesmo navegador)
  `Welcome`: mesma estrutura e a mesma faixa escura atrás do personagem (Q144); a legenda fica acima do botão no app e
  abaixo no artboard (Q123, D351). `NotifPermission`: mesma ordem e centralização; o texto dos pontos 01 e 02 é o do app
  (mais preciso que o do artboard) e o rodapé tem a linha divisória do `Screen`. `HealthEmpty`: o app mantém o título
  "Seu ponto de partida", a introdução e a ilustração da tela, e não tem o ícone nem a lista com "—" (D355, Q124).
  Nenhuma diferença nova além das registradas no plano.

- [x] ✅ **U1. Textos com as constantes do motor** (Vitest, `src/i18n/__tests__/onboardingTexts.test.ts`, 4 casos)
  "Programa de 66 dias", "só nas 3 primeiras semanas dela", "2 vezes seguidas" e a frase de conectar depois em Ajustes,
  nos dois idiomas. Mutação: trocar `{{weeks}}` por `{{misses}}` no ponto 01 dos dois idiomas passa na paridade e falha
  só neste teste.

- [x] ✅ **U2. Depois de ativar, o refazer pula a tela de lembretes** (Vitest, `afterOnboarding.test.ts`, 1 caso)
  `askReminderPermission` com `ask` e depois `routeAfterOnboarding` no mesmo scheduler: `/today`. Mutação: pular o
  `requestPermission` em `askReminderPermission` derruba este caso e mais quatro.

- [x] ✅ **R1. Hoje** (navegador, en e pt-BR)
  Dia 1 com "A fazer (2)", "Beber água" e "Limite de redes sociais", fase 1 e a folha do check-in.

- [x] ✅ **R2. Tela da quest** (navegador, pt-BR, 375)
  `/quest/water?date=2026-11-11` com "Beber água", "+35 XP", "Semana 1 de 3 com a versão mínima", "Concluir" e "Pular
  hoje"; voltar levou à Hoje.

- [x] ✅ **R3. Celebração** (navegador, pt-BR, 375)
  Concluir as duas quests abriu "DIA 1 DE 66", "Dia completo", "As 2 quests de hoje estão feitas.", "+95"; o cabeçalho
  ficou com "95 XP". "Continuar" fechou.

- [x] ✅ **R4. Hoje com programa, depois da troca do redirecionamento** (navegador, en, 390, rodada 2)
  Programa novo pelo questionário, "Not now" na tela de lembretes, depois `/today` pela URL e recarregar: a Hoje abriu
  em "Day 1 / 66", fase 1, sem passar pela entrada.

- [ ] 🔒 **I1. Máscara e flutuação do personagem no iOS** (P18, passo 2)
- [ ] 🔒 **I2. Toque duplo em "Começar" no iPhone** (P18, passo 2): abre só a primeira pergunta, sem cair nos Ajustes.
- [ ] 🔒 **I3. Fundo sem piscar no Expo Go** (`defaultSource` nativo; P18, passo 3)
- [ ] 🔒 **I4. Pedido real de notificação do iOS** (P18, passo 4)
- [ ] 🔒 **I5. Gesto de voltar desligado em `/reminders`** (P18, passo 5)
- [ ] 🔒 **I6. VoiceOver no personagem e nos números 01 a 03** (P18, passo 6)
- [ ] 🔒 **I7. Sem linha clara na base do céu em tela 2× e 3×** (P18, passo 2)
