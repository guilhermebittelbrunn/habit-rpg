# Relatório do `/test`: onboarding-polish

Rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch `guilhermebittelbrunn/cycle-app-delivery`
(não protegida). Nenhum commit, nenhuma branch criada. O working tree também carrega a `quest-card-scenes`, a
`today-visual`, a `quest-detail` e a `celebrations`, já testadas; delas fiz só a regressão de Hoje, tela da quest e uma
celebração.

## Resumo

As boas-vindas, o texto novo do Apple Health sem dados e a tela de lembretes fazem o que o plano descreve, nos dois
idiomas e nos dois tamanhos. A correção do T11b se sustenta: nenhum quadro sem fundo nas trocas de pergunta nem na
entrada das rotas do onboarding, em 5.771 quadros na primeira medição. Rodada 1: 23 ✅, 1 ❌ e 7 🔒; o ❌ era a Hoje
sem programa indo para `/questions` (`app/(tabs)/today.tsx:77`). Rodada 2, depois das correções do revisor: 26 ✅, 1 ❌
e 7 🔒. O E3 passou; o ❌ que sobra é a borda da trava do toque duplo a exatamente 400 ms (E5), de severidade baixa.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 53 arquivos, 1.172 testes, todos passando |
| `pnpm test` (no fim) | 54 arquivos, 1.177 testes, todos passando |
| `pnpm typecheck` | saída 0, antes e depois |
| `pnpm exec biome check` nos dois arquivos de teste tocados | "No fixes applied" |
| `pnpm exec vitest run src/i18n src/features/onboarding src/features/reminders` | 10 arquivos, 59 testes |

Testes criados:

- `src/i18n/__tests__/onboardingTexts.test.ts` (novo, 4 casos): os textos das boas-vindas, da tela de lembretes e do
  Apple Health sem dados saem com os números de `PROGRAM_DAYS`, `DAILY_REMINDER_WEEKS` e `RESCUE_AFTER_MISSES`, em
  pt-BR e en. A paridade só compara os nomes das interpolações; este teste pega a troca de uma variável pela outra.
- `src/features/onboarding/__tests__/afterOnboarding.test.ts` (1 caso novo): depois de `askReminderPermission` aceitar,
  `routeAfterOnboarding` no mesmo scheduler devolve `/today`. É a regra do T10 no nível da função.

Mutações, cada uma com cópia em `/tmp`, restaurada e conferida com `cmp`:

| Mutação | Resultado |
|---------|-----------|
| `{{weeks}}` → `{{misses}}` no ponto 01 em `pt-BR.ts` e `en.ts` | só `onboardingTexts` falhou (a paridade passou) |
| `askReminderPermission` devolve `"granted"` sem chamar `requestPermission` | o caso novo de `afterOnboarding` e 4 de `askReminderPermission` falharam |

## Critérios

Detalhe em `test/criterios-aceite.md`.

| Critério | Status | Meio |
|----------|--------|------|
| T1 primeiro uso | ✅ | navegador |
| T2 fundo nas trocas de pergunta | ✅ | navegador, rAF + MutationObserver |
| T3 fundo na entrada de rota | ✅ | navegador, rAF + MutationObserver |
| T4 rolagem e toque duplo em "Começar" | ✅ (com o achado O1) | navegador |
| T5 Health sem dados (`noData`, `denied`, `typical`) | ✅ | navegador |
| T6 ativar lembretes | ✅ | navegador |
| T7 agora não | ✅ | navegador |
| T8 recusa | ✅ | navegador |
| T9 permissão já decidida | ✅ | navegador |
| T10 refazer | ✅ | navegador |
| T11 retomar rascunho | ✅ | navegador |
| T12 recarregar em `/reminders` | ✅ | navegador |
| T13 toque repetido em "Ativar" | ✅ | navegador, scheduler instrumentado |
| T14 idiomas e tamanhos | ✅ | navegador |
| T15 reduzir movimento | ✅ | navegador |
| E1 linha na base do céu no SE | ✅ | pixels do screenshot |
| E2 card dos Ajustes durante o reagendamento | ✅ | navegador |
| E3 sem programa, entrada sempre pelas boas-vindas | ❌ | navegador |
| A1 artboards | ✅ | navegador |
| U1, U2 | ✅ | Vitest |
| R1 Hoje, R2 tela da quest, R3 celebração | ✅ | navegador |
| I1 a I7 | 🔒 | iPhone, P18 |

## Verificar no `/test` (itens do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | T11b sem quadro sem fundo | Confirmado. Ida: 0 de 3.891 quadros e 0 de 68 checagens; com 3 voltas, 0 de 5.771 e 0 de 95. Cinco perguntas para trás e para frente pelo botão do app: nenhum quadro sem fundo nas trocas. Os números são desta rodada, nenhum herdado do handoff. |
| 2 | Rolagem volta a 0 | Confirmado na pergunta 19 (a única que rola no SE, 46 px, nos dois idiomas): rolada até 46, volta e avança, abre em 0. |
| 3 | pt-BR nas três telas, 390 e 375 | Confirmado. Título das boas-vindas em 3 linhas no SE, sem corte; nada com `scrollWidth` maior que a largura. |
| 4 | Toque duplo em "Começar" | Confirmado que não empilha com toques a 40, 120, 250 e 400 ms. Achado O1: o segundo toque abre os Ajustes. |
| 5 | Linha de 1 px na base do céu no SE | Risco derrubado: céu com 443 pt e nenhuma linha clara nas margens (brilho 9,7 a 10,2 nas linhas 436 a 451). Densidade 1; 2× e 3× ficam no I7. |
| 6 | Ativar e Ajustes "N agendados" | Confirmado: "Reminders on: 60 scheduled." pelos dois caminhos. Nos Ajustes, o card fica em "not on yet" com o botão carregando até o reagendamento terminar. |
| 7 | Agora não, recusa, já decidida | Confirmado: T7, T8 e T9 (três casos). |
| 8 | Refazer | Confirmado: `/welcome`, voltar leva a `/settings`, `granted` vai direto à Hoje, `ask` depois de recarregar mostra a tela. |
| 9 | Rascunho na pergunta 3 | Confirmado: "3 de 18" sem boas-vindas. |
| 10 | Recarregar em `/reminders` | Confirmado: `/today`. |
| 11 | Toque duplo em "Ativar" | Confirmado com o scheduler instrumentado: 1 `requestPermission`, 1 `replaceAll`, 1 navegação. |
| 12 | `/reminders` no SE rola com os botões no rodapé | Confirmado. A 375 × 667 a tela cabe sem rolar; a 375 × 480 ela rola de 0 a 161 com os botões parados e o ícone visível no topo. |
| 13 | `noData`/`denied` com texto novo, `typical` igual | Confirmado nos três cenários. |
| 14 | Reduzir movimento | Confirmado: 40 valores de `transform` em 2 s sem a preferência, 1 com ela. |
| 15 | Artboards | Confirmado, sem diferença nova (A1). A faixa escura da Q144 também está no artboard `Welcome`. |

## Veredito sobre a Hoje sem programa (`app/(tabs)/today.tsx:77`)

A inconsistência existe: abrir `/today` sem programa leva a `/questions` ("1 de 13") e pula as boas-vindas, enquanto
`app/index.tsx` manda o mesmo estado para `/welcome`.

Pelo app ela não é alcançável. Testei o caso que a revisão citou: com as abas montadas, "Apagar tudo" nos Ajustes
registrou `replaceState /profile`, `replaceState /` e `replaceState /welcome`, e a tela final foi a das boas-vindas.
Os Ajustes só abrem a partir do Perfil, então a aba focada embaixo é o Perfil, não a Hoje, e o `replace("/")` troca a
pilha antes de a Hoje recarregar. Importar backup segue o mesmo caminho. Sobram a URL direta no navegador e um link
`habitrpg://today` no iPhone.

Recomendação: trocar a linha por `<Redirect href="/" />` numa feature que mexa na Hoje, como a revisão sugeriu. Não
bloqueia esta.

## Achados

- **O1. Toque duplo em "Começar" abre os Ajustes no navegador.** Repro: primeiro uso, 390 × 844, dois toques no botão
  com 40 a 400 ms de intervalo. O primeiro abre a pergunta 1; o segundo cai em "Used the app before? Restore a backup",
  que ocupa o mesmo lugar do botão (`y` 768 a 812), e abre `/settings`. Hipótese: no navegador a pergunta aparece sem
  animação e recebe o toque na hora; no iPhone a animação de entrada da pilha costuma segurar toques. Não é ❌ porque o
  critério (não empilhar perguntas) passou; vira I2 no roteiro manual. Se aparecer no iPhone, uma trava no "Começar"
  (`app/(onboarding)/welcome.tsx:55`) resolve.
- **O2. Redimensionar a janela com as boas-vindas abertas não refaz o personagem.** De 390 × 844 para 375 × 667 com a
  tela aberta, o personagem ficou com 500 pt e o texto e o botão saíram da tela. Recarregando já no SE, tudo cabe
  (301 pt). Só acontece no navegador: o app é travado em retrato (`app.json`, `orientation: portrait`).
- **O3. O texto do Apple Health sem dados aponta para uma opção que ainda não existe.** "Dá para conectar o Apple
  Health depois, em Ajustes." está na spec, mas os Ajustes de hoje não têm linha do Apple Health; ela vem com a
  `settings-polish` (`specs/settings-polish.md`). Fica como follow-up: se a `settings-polish` atrasar, rever a frase.
- **Quadros fora do escopo do T2/T3.** Com o servidor `denied`/`refuse`, 2 quadros sem fundo em 5.034, os dois com a
  URL ainda em `/plan-review` no instante de sair: num deles a tela de lembretes já estava visível (ela não tem
  ilustração, por desenho), no outro a Hoje carregava. Voltar dos Ajustes para a pergunta 1 deu 0 quadros e 1 checagem
  do MutationObserver sem fundo por volta (estado intermediário do DOM, sem pintura). Na sessão exploratória do toque
  duplo houve 1 quadro sem fundo em `/questions` que não consegui reproduzir depois.

## Roteiro manual no iPhone

É a P18 do `docs/PENDING.md`, que ganhou nesta etapa dois pontos no passo 2: conferir que não aparece linha clara na
base do céu (I7) e que um toque duplo em "Começar" abre só a primeira pergunta (I2). Ordem resumida:

1. Exportar um backup e conferir no app Arquivos.
2. `pnpm start`, Ajustes → Apagar tudo. Boas-vindas: personagem inteiro, bordas e pés esmaecidos, flutuando; parado
   com "Reduzir movimento"; sem linha clara na base do céu; toque duplo em "Começar" abre só a pergunta 1.
3. Responder as perguntas olhando o fundo ao trocar de pergunta e ao entrar em Apple Health, resultado e plano.
4. Ver a tela de lembretes (pode exigir reinstalar o Expo Go), aceitar o pedido do iOS, chegar à Hoje e ver
   "Lembretes ativos" nos Ajustes.
5. Na tela de lembretes, o gesto da borda esquerda não volta.
6. VoiceOver: o personagem é lido pela descrição; os números 01 a 03 não são lidos.
7. Importar o backup do passo 1.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Boas-vindas, Health sem dados, lembretes, Ajustes, Hoje; T4 nos dois |
| iPhone SE × padrão | As três telas novas nos dois tamanhos; regressão no SE |
| Primeiro uso × programa em andamento | Primeiro uso (T1, T11, "Apagar tudo") e refazer com programa (T10) |
| Com × sem dados de saúde | `typical`, `noData`, `denied` |
| Navegador × Expo Go | Só navegador; Expo Go no roteiro (I1 a I7) |

## Ambiente

- A 8081 estava livre no começo (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web --clear` três vezes, uma por cenário
  (`noData`/`ask`, `denied`/`refuse`, `typical`/`denied`), guardando o PID. Cada troca matou pelo PID o `pnpm`, o
  `pnpm web` intermediário e o `expo start`. No fim, `lsof -ti tcp:8081` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessões `op` e `art` do `agent-browser`, fechadas (`close --all`; `session list` sem sessão). Perfil temporário,
  init script e cópias das mutações apagados de `/tmp`.
- Ferramenta: `history.back()` além da primeira tela da pilha recarregou a página e zerou os contadores uma vez (as
  medições anteriores já estavam lidas). Um `agent-browser wait` de 38 s travou o daemon; depois disso usei esperas de
  até 12 s com consulta. Abrir `/today` logo depois de outra URL deu "Couldn't open the app data." e um `reload`
  resolveu, como os relatórios anteriores registram.
- Screenshots em `docs/features/onboarding-polish/test/e2e/` (descartados pelo `.gitignore`), de
  `01-welcome-en-390.png` a `20-health-typical-pt-390.png`, mais `art-Welcome.png`, `art-NotifPermission.png` e
  `art-HealthEmpty.png`. O que eles mostram está descrito acima e nos critérios.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| `entryRoute`, `routeAfterOnboarding`, `askReminderPermission`, `welcomeFigureHeight` | fechada (testes do `/develop`) |
| Números dos textos novos ligados às constantes do motor | fechada (U1) |
| Refazer depois de ativar pula a tela de lembretes | fechada (U2 e T10) |
| `useReminderPrompt` (um pedido só) | fechada no navegador (T13); hook de tela, sem teste unitário na v1 |
| `Screen.contentKey`, `OnboardingLoading`, telas novas | fechada no navegador (T2 a T4, T14) |
| Comportamento no iPhone | aberta, P18 (I1 a I7) |
| Hoje sem programa pula as boas-vindas | aberta (E3), fora do diff |

## Estado alterado

- Banco do navegador do perfil temporário (apagado): vários programas do questionário, refazeres, um "Apagar tudo",
  duas conclusões no Dia 1 e o idioma trocado entre en e pt-BR. Nenhum dado de saúde real; os cenários são do
  `MockHealthProvider`.
- `docs/PENDING.md`: dois pontos novos no passo 2 da P18 (linha na base do céu e toque duplo em "Começar").
- Testes no working tree: `src/i18n/__tests__/onboardingTexts.test.ts` (novo) e
  `src/features/onboarding/__tests__/afterOnboarding.test.ts` (um caso e um import). Quem commita é o `/review`.
- Nenhum arquivo de produção alterado; as mutações foram desfeitas e conferidas com `cmp`.

## Rodada 2

Reteste dos itens 16 e 17 do "Verificar no `/test`" depois das correções do revisor: `app/(tabs)/today.tsx:77` com
`<Redirect href="/" />` e `REPEAT_PRESS_GUARD_MS = 400` (`src/ui/tokens.ts:293`), usado em "Começar"
(`app/(onboarding)/welcome.tsx:27`, ignora o segundo toque em 400 ms) e em "Restaurar um backup"
(`app/(onboarding)/questions.tsx:34`, ignora toques nos primeiros 400 ms depois de montar).

| Item | Medição | Status |
|------|---------|--------|
| 16, sem programa | Perfil limpo, `/today` pela URL: terminou em `/welcome` ("66-DAY PROGRAM") | ✅ (E3) |
| 16, rascunho de 2 respostas | `/today` pela URL, duas vezes: `/questions` em "3 of 18" ("Health goal") | ✅ (E3) |
| 17, toque duplo a 40, 100, 250 e 350 ms | Só `pushState /questions`; o segundo toque caiu no link de restaurar e foi ignorado | ✅ (E4) |
| 17, voltar e tocar de novo | Voltar levou a `/welcome`; um toque em "Start" abriu a pergunta de novo, em todas as repetições | ✅ (E4) |
| 17, link depois de meio segundo | Link tocado 650 ms depois de abrir a pergunta: `pushState /settings` | ✅ (E4) |
| 17, toque duplo a 400 ms | Intervalos medidos de 405, 403 e cerca de 400 ms: duas das três tentativas abriram `/settings` | ❌ (E5) |
| Regressão | Hoje com programa, `/today` pela URL e recarregada: "Day 1 / 66", fase 1 | ✅ (R4) |

O E5 tem uma causa simples. A trava do link conta a partir da montagem da pergunta (`useRef(Date.now())` na primeira
renderização, `questions.tsx:22`), que acontece alguns milissegundos depois do primeiro toque. Um segundo toque a 400 ms
chega quase exatamente no fim da janela, e o resultado depende do jitter do navegador. A 350 ms a trava segurou; a
450 ms o toque passou, como esperado para um toque fora da janela. Um toque duplo de dedo costuma ficar abaixo de
300 ms, então o efeito prático é pequeno. Se a ideia é cobrir 400 ms com folga, a correção é subir a constante para
500 ms. Não mexi no código. No iPhone, o I2 continua 🔒.

`pnpm test`: 54 arquivos, 1.177 testes passando. `pnpm typecheck`: saída 0.

Ambiente da rodada 2: a 8081 estava livre; subi `CI=1 pnpm web --clear` (cenários padrão, `typical` e `ask`), guardei
o PID e no fim matei o `pnpm`, o `pnpm web` intermediário e o `expo start` pelo PID; `lsof -ti tcp:8081` saiu vazio.
Sessão `op2` do `agent-browser` com perfil temporário em disco, fechada (`session list` sem sessão) e apagada junto com
os scripts de `/tmp`. Banco do navegador com um rascunho e um programa novo do questionário; nenhum dado de saúde real.
Screenshot `r2-01-today-en-390.png` em `test/e2e/` (descartado pelo `.gitignore`). Nenhum arquivo do app foi alterado
nesta rodada.
