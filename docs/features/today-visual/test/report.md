# Relatório de testes: today-visual

Passada do `/test` numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch
`guilhermebittelbrunn/cycle-app-delivery` (não protegida). Nada foi commitado e nenhuma branch foi criada. Critérios
item a item em [`criterios-aceite.md`](criterios-aceite.md).

## Resultado

| Status | Quantidade | Itens |
|--------|-----------|-------|
| ✅ | 24 | T1 a T16, E1, E2, E3, U1 a U4, R1 |
| ❌ | 0 | (E1 falhou na rodada 1 e passou no reteste da rodada 2) |
| 🔒 | 7 | R2 (card liso sem cena, não re-medido), I1 a I6 (só no iPhone) |

No navegador, a Hoje nova faz o que o plano descreve nos dois idiomas e nos dois tamanhos: selos, dia grande, barra,
convite ao check-in uma vez por dia, dia difícil com "+17 XP", resgate que some no toque, sequência, folha de pular,
backup tracejado e dia só leitura. Na rodada 1 a entrada animada da folha (D269) falhou; o revisor corrigiu a
`Sheet` e o reteste da rodada 2 (seção no fim) mediu a folha subindo quadro a quadro e ignorando toques até terminar.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes) | 43 arquivos, 1023 testes, todos passando |
| `pnpm test` (depois) | 43 arquivos, 1025 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | saída 0, "Checked 314 files … No fixes applied" |
| `pnpm exec vitest run src/engine/__tests__/dayBoard.test.ts -t "R209\|R210"` | 14 passed (e 1 falha esperada em cada mutação) |
| `pnpm exec vitest run src/i18n/__tests__/plurals.test.ts` | 6 passed |

Teste criado: um bloco "plural dos avisos de resgate e de pular" em `src/i18n/__tests__/plurals.test.ts`, com 2 casos.
Ele traduz `today.rescue.body` e `today.skipSheet.rule` com 1 e com as constantes reais (`RESCUE_AFTER_MISSES`,
`STREAK_FORGIVE_AFTER`) nos dois idiomas. Se a constante mudar, o texto do aviso tem de ser relido, e o teste avisa.
Para conferir que ele pega regressão, troquei o `rule_one` do pt-BR pela forma plural: o caso falhou. Restaurei o
arquivo e conferi com `cmp`.

Mutações no motor, cada uma restaurada e conferida com `cmp`:

| Mutação | Teste que caiu |
|---------|----------------|
| `board.ts`: `access === "today"` → `access !== "outside"` | "fica vazio em ontem e amanhã" |
| `board.ts`: filtro `status === "todo"` → `status !== "skipped"` | "sai ao concluir a quest hoje" |
| `access.ts`: `todoCount > 0` → `todoCount >= 0` | "não abre sem quest a fazer" |
| `access.ts`: ignorar `promptedOn` | "não abre de novo no dia em que já foi oferecido" |

Os casos de referência `life-reset-run-1/2` ainda não existem (P1 aberta); esta entrega não muda regra de XP, streak
ou progressão.

## Verificar no `/test` (lista do `review.md`)

| # | Afirmação | Veredito |
|---|-----------|----------|
| 1 | Tempo e curva do pop e do "+XP" | Confirmado com a aba em primeiro plano, amostrando a cada 50 ms. "+35 XP" visível de cerca de 270 ms a 980 ms depois do toque; opacidade sobe a 0,92 e cai a 0,003; `translateY` de 6,6 a −21,9; pop de 0,90 a 1,12 e de volta a 1 em cerca de 300 ms. As leituras paradas do smoke do `/develop` vieram da aba em segundo plano, que congela o `requestAnimationFrame` (ver "Ferramenta"). |
| 2 | Folha de check-in uma vez por dia, fechada por véu, Esc e "Pular", sem voltar ao recarregar; selo reabre com a energia marcada | Confirmado nos três caminhos, com o banco conferido a cada passo. Abriu de novo sozinha no Dia 4. |
| 3 | `aria-modal`, rótulo da folha, `role=radio` com `aria-checked` | Confirmado: `role="dialog"`, `aria-modal="true"`, `aria-label="Energy check-in"`, `radiogroup` com três `radio`. |
| 4 | Dia difícil com "Metade do XP", "+17 XP" e "Voltar ao plano normal" | Confirmado no Dia 22. O ledger gravou 12 + 5. |
| 5 | Folha sem deslizar com "reduzir movimento" | Confirmado: opacidade 1 e `translateY(0)` no primeiro quadro. Sem reduzir movimento, a folha também não desliza no navegador (E1). |
| 6 | Dois toques rápidos; trocar de aba ou de dia antes de 700 ms | Confirmado: três toques gravaram uma conclusão; troca de aba aos 220 ms já mostra a quest em Feitas; troca de dia sem erro. Um quadro de 13 ms com o quadro antigo, ver "Observações". |
| 7 | Folha de pular: marcar e desmarcar, versão mínima com animação, pular ontem | Confirmado. |
| 8 | Resgate no Dia 4 some no toque; Dia 5 sem aviso | Confirmado: o aviso sai no mesmo quadro em que o "+XP" aparece. |
| 9 | Sequência: concluída sai para Feitas, riscada em Feitas, toque longo na linha | Confirmado. |
| 10 | Lembrete de backup tracejado | Confirmado com o último backup 9 dias antes. A variante "nunca exportou" não foi produzida. |
| 11 | iPhone SE com os selos quebrando e folha com rolagem interna; dia só leitura | Confirmado. A 375 × 667 as folhas cabem sem rolar; a rolagem interna foi medida a 375 × 420. |
| 12 | Falha na leitura de `checkin_prompted_on` abre a Hoje sem folha | Confirmado com um init script que rejeita o `SettingsRepository.get` dessa chave, contra um controle sem a falha que abriu a folha. |

## Defeito da rodada 1 (corrigido, ver "Rodada 2")

**E1. A folha de baixo não sobe no navegador (❌ na rodada 1, média).**

Repro: `pnpm web`, Hoje, com a aba do navegador em primeiro plano. Num laço de `requestAnimationFrame` instalado pelo
console, registrar a cada quadro a opacidade e o `transform` da `div` com `border-top-left-radius: 24px` dentro do
`[aria-modal=true]`. Tocar no selo de energia. A folha aparece no DOM em opacidade 0 e `translateY(40px)` (175 a 247 ms
depois do toque) e fica parada assim, com quadros a 16 ms e nenhuma tarefa longa no `PerformanceObserver`, até saltar
para opacidade 1 e `translateY(0)` uns 500 ms depois, sem quadro intermediário. Em 3 de 4 amostras foi assim; numa
delas o salto passou de 2 s. O véu está ligado ao mesmo valor, então a tela fica parada nesse intervalo. Como o véu já
recebe toques, um toque na tela durante esse tempo fecha a folha sem que ela tenha aparecido; na abertura automática,
isso grava o convite do dia e a folha não volta.

Hipótese da rodada 1, refutada pelo revisor (o `ModalPortal` cria o nó durante a renderização; a causa é o
`TimingAnimation` saltar para o fim quando o primeiro quadro demora mais que os 350 ms): `src/ui/components/Sheet.tsx:50-67` começa o `Animated.timing` no `useLayoutEffect` da própria `Sheet`, no
commit em que `visible` vira `true`. O `Modal` do `react-native-web` só monta os filhos num portal criado num efeito
(`node_modules/react-native-web/dist/exports/Modal/ModalPortal.js:24`), então os dois `Animated.View` (véu e painel)
nascem depois de a animação ter começado e não recebem as atualizações por quadro, só o valor final. O `XpRise`
(`src/ui/components/XpRise.tsx:25`) começa a animação no efeito do componente já montado e anima normalmente, o que
reforça a hipótese. Correção sugerida: mover a animação para um componente filho, renderizado dentro do `Modal`, que
comece o `timing` no próprio efeito de montagem (como o `XpRise`), ou começar no `onShow` do `Modal`. Com o driver
nativo do iOS o comportamento pode ser outro, por isso o I6 e o passo 9 da P15. Não corrigi.

## Observações (sem falha)

- **Quadro antigo na troca de dia durante a comemoração.** Concluir uma quest e tocar em "Next day" antes de 700 ms
  deixa um quadro só (cerca de 13 ms) com o título "Tomorrow" e o quadro antigo de hoje, onde a quest acabada de
  concluir volta a aparecer com "Complete": o `flush` do `useCompletionFeedback` solta a comemoração antes de o quadro
  novo chegar. É a mesma janela que o relatório da `today-screen` registrou (esconder a lista enquanto
  `board.date !== selected.date` fecharia as duas). Um toque em 13 ms não é realista.
- **Resgate de quest nunca feita.** Acordar no horário (Dia 4) e Meditar (Dia 5) ganharam aviso de resgate sem nenhuma
  conclusão antes, porque o `rescueStartsOn` aceita "não existe ocorrência antes das duas faltas". É a mesma regra das
  notificações, como a spec pede. No Dia 4, dois avisos de resgate e o de fundação empurram as abas para baixo da
  dobra a 390. Fica como dado para a Q101.
- **Textos de "hoje" vistos em Ontem.** O aviso de dia difícil em Ontem diz "Hoje vale o mínimo", e a versão mínima de
  Limite de redes sociais diz "Ficar dentro do limite de hoje" (texto do catálogo). Só estilo.
- **`aria-valuenow` da barra.** O `react-native-web` ignora o `accessibilityValue` do `ProgressBar`, então a barra do dia
  não tem `aria-valuenow` no navegador. O rótulo leva o número ("1 of 4 quests done on this day"); no iOS o
  `accessibilityValue` funciona. Componente anterior a esta entrega.
- **Rótulos de energia em pt-BR.** As opções da folha se anunciam "Energia Baixa", "Energia Normal" e "Energia Alta",
  com maiúscula no meio, como o relatório da `today-screen` já tinha notado. O selo diz "Energia normal".
- **Bônus de início no Dia 22.** O "+17 XP" do Dia 22 inclui 5 de bônus de início (o motor gravou 12 + 5). O número na
  tela bate com o gravado, que é o que esta entrega promete; se o bônus deveria valer no Dia 22 é regra do motor, fora
  daqui.

## Comparação com o protótipo

Comparei pelo código dos artboards `Main`, `EnergyCheckin` e `SkipSheet`. Batem com o medido: selo de 28 pt com 10 px
de padding, borda `#2b241e` e fundo `#1a1613`; aba marcada creme com texto escuro; barra de 8 pt; folha com raio 24,
fundo `#1a1613`, padding de cima de 10 e véu a 0,72. As diferenças que vi já estão no plano: dia em 36/40 em vez de
40/44 (D279), abas com 44 pt de altura em vez de 36 (`MIN_TOUCH_SIZE`), sem engrenagem nem "Faltam N quests" (fora de
escopo), 4 motivos em vez de 5 (D293). Uma diferença que o plano não cita: o protótipo mostra a contagem da aba em
mono pequeno ("A fazer 4"), e o app mostra "A fazer (4)" no mesmo texto; vem da `today-screen`. Os espaçamentos
`space[n] + 2` que o `review.md` deixou em aberto conferem com os artboards nos dois lugares que medi (padding do selo
e topo da folha).

## Roteiro manual no iPhone

É o item "Usar a Hoje nova no Expo Go" (P15) do `docs/PENDING.md`, com um passo 9 acrescentado nesta passada para o
E1:

1. `pnpm start`, ler o QR com a câmera e abrir a Hoje pela primeira vez no dia: a folha de energia sobe de baixo,
   cobre a barra de abas e não encosta no indicador de início (I2).
2. Tocar fora da folha: ela fecha. Fechar o Expo Go por completo e abrir de novo: a folha não volta no mesmo dia.
3. Tocar no selo "Check-in" e escolher "Baixa": selo laranja e aviso "Hoje vale o mínimo". Tocar em "Voltar ao plano
   normal".
4. Concluir uma quest: o botão pula, o "+XP" sobe sem engasgo e o card vai para Feitas (I1).
5. Ajustes do iPhone → Acessibilidade → Movimento → "Reduzir movimento". Concluir outra quest: sem pulo e sem "+XP",
   o card vai direto para Feitas. Desligar depois (I3).
6. Segurar o texto de um card: a folha de pular abre. Escolher um motivo e tocar em "Pular".
7. Com o VoiceOver, abrir a folha de pular e fazer o gesto de escape (dois dedos em Z): a folha fecha. No check-in, as
   opções são anunciadas como botões de opção (I4).
8. Num iPhone pequeno, ou com o texto maior, os selos do topo quebram linha sem corte; tocar logo acima e logo abaixo
   do selo de energia ainda abre a folha (I5).
9. Fechar a folha e reabrir pelo selo algumas vezes: a folha e o véu têm de começar a aparecer logo depois do toque e
   subir. Anotar se ela demora ou aparece pronta (I6).

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | Os dois: en a 390 e a 375, pt-BR a 390 e a 375; folhas, avisos, selos e rótulos de acessibilidade. |
| iPhone SE × padrão | 375 × 667 e 390 × 844, `scrollWidth` igual à janela; 375 × 420 para a rolagem interna da folha. |
| Primeiro uso × programa em andamento | Dia 1 pelo questionário; Dias 4, 5, 22 e 23 pelo relógio, com uma revisão semanal adiada e outra confirmada no caminho. Sem migration, então o programa em andamento não muda de formato. |
| Com × sem dados de saúde | Não se aplica: a entrega não lê saúde. |
| Navegador × Expo Go | Só navegador. O Expo Go fica no roteiro acima (I1 a I6). |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` em segundo plano e guardei o PID. No fim,
  matei pelo PID o `pnpm`, o `pnpm web` intermediário e o `expo start`; `lsof -ti tcp:8081` saiu vazio. Nenhum `pkill`
  nem `killall`.
- Sessão `tv` do `agent-browser`, fechada no fim; `agent-browser session list` sem sessão ativa.
- **Ferramenta.** O Chrome da sessão reiniciou três vezes no meio da passada, voltando em `about:blank` ou em
  `chrome://settings/help` e com um perfil novo, o que apagou o banco do navegador; refiz o questionário e passei a usar
  um perfil em disco (`--profile`, apagado no fim). Depois de cada `reload` a aba ficava em segundo plano
  (`visibilityState = hidden`, `requestAnimationFrame` parado) até um `agent-browser tab t1`. Um `eval` que espera a
  própria promessa também segura as animações do app, então as amostragens que valem foram as instaladas no console e
  lidas depois. `find role … click` em elemento fora da área visível acertou a aba Perfil uma vez; com coordenadas
  depois de `scrollIntoView`, funcionou sempre.
- Arquivos do app alterados só durante as mutações (`src/engine/progression/board.ts`,
  `src/engine/progression/access.ts`, `src/i18n/pt-BR.ts`), com cópia em `/tmp`, restaurados e conferidos com `cmp`.
  Cópias apagadas.
- Screenshots em `docs/features/today-visual/test/e2e/` (descartados pelo `.gitignore`), de `01-checkin-sheet-en-390.png`
  a `21-qcs-plain-card-en-390.png`. O que eles mostram está descrito acima e nos critérios.

## Estado alterado

- `src/i18n/__tests__/plurals.test.ts`: bloco novo com 2 casos, no working tree.
- `docs/PENDING.md`: passo 9 na P15 e a contagem "os 9 passos".
- Banco do navegador da sessão `tv` (perfil temporário, apagado): três programas criados pelo questionário, conclusões,
  pulos, check-ins, `checkin_prompted_on` apagado e regravado, `last_backup_at` fictício, uma revisão adiada e uma
  confirmada, relógio deslocado até 22 dias. Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna (herdada do `review.md` ou desta passada) | Veredito |
|--------------------------------------------------|----------|
| R209 e R210 sem teste | Fechada antes; nesta passada, 4 mutações provaram que os testes pegam regressão. |
| `rescueStartsOn` depois da mudança de arquivo | Fechada: `reminders.test.ts` verde. |
| `useCompletionFeedback` e `useCheckinPrompt` sem teste unitário | Fora de escopo (hooks de tela). Cobertos no navegador por T2, T3, T5, T8 e E2. |
| Componentes novos de `src/ui` sem teste | Fora de escopo. Cobertos pela passada; a `Sheet` falhou no E1. |
| "Metade do XP" e `minimal()` | Fechada antes (`questText.test.ts`) e confirmada na tela no Dia 22. |
| Plural dos textos de resgate e da falta isolada | Fechada nesta passada (U4). |
| Variante "nunca exportou" do lembrete de backup | Aberta: não produzida nesta passada; a chave não mudou. |
| Card liso sem cena depois do `SceneFade` | Aberta (R2): o bloqueio da imagem não pegou por causa do cache. |

## Etapa anterior

O `STATE.md` tem o `review` em `in-progress`, com o plano de 19 commits esperando aprovação e nada commitado. É o gate
que o orquestrador do `/review` deixou aberto nesta rodada autônoma; não mudei o status dele.

## Rodada 2: reteste do E1

Reteste pedido depois da correção do revisor em `src/ui/components/Sheet.tsx`: a entrada começa dois
`requestAnimationFrame` depois da montagem, e a folha fica com `pointerEvents: "none"` até a entrada terminar (com
"reduzir movimento", aceita toque na hora). Mesmo workspace e mesma branch, nada commitado.

| Medida | Resultado |
|--------|-----------|
| `pnpm test` | 43 arquivos, 1025 testes, todos passando |
| Abertura pelo selo, 4 vezes, amostra a cada 30 ms | 11, 11, 10 e 10 amostras intermediárias; estado final 390, 361, 370 e 382 ms depois de a folha aparecer no DOM. Exemplo: 0,173 / 33,07 → 0,664 / 13,45 → 0,937 / 2,51 → 1 / 0 |
| `pointer-events` da raiz da folha | `none` durante a entrada, `auto` no quadro em que ela termina, nas 4 aberturas |
| Abertura automática, toque no véu 10 ms e 50 ms depois de aparecer | Folha continua aberta (opacidade 0 e 0,28 no toque), `checkin_prompted_on` continua ausente |
| Controle: mesmo toque 900 ms depois | Folha fecha em 30 ms e grava `checkin_prompted_on = 2026-11-11` |
| Toque de mouse real (CDP) 366 ms depois de aparecer | Ignorado: `pointer-events: none` ainda; o toque seguinte, depois da entrada, fechou |
| Depois de subir: véu (mouse real), Esc e "Skip" | Os três fecham e gravam a chave; "Skip" não grava energia; recarregar não reabre (T3 mantido) |
| Folha de pular pelo toque longo, 2 vezes | 11 e 10 amostras intermediárias, final em 391 e 367 ms; `pointer-events` `none` até o fim da entrada |
| "Reduzir movimento" (`set media dark reduced-motion`) | Primeira amostra já em opacidade 1 e `translateY(0)` com `pointer-events: auto`; toque no véu 10 ms depois fechou |

O toque "rápido" da abertura automática foi um evento sintético (`pointerdown`, `mousedown`, `pointerup`, `mouseup` e
`click`) disparado no elemento que `document.elementFromPoint(195, 150)` devolve, então ele respeita o
`pointer-events` como um toque de verdade; o controle aos 900 ms prova que o mesmo método fecha a folha quando ela
aceita toque. A latência do `agent-browser` (cerca de 400 ms entre comandos) não deixa um toque CDP cair nos primeiros
100 ms.

Veredito: E1 ✅. O Esc continua fechando a folha durante a entrada (o `onRequestClose` não passa pelo
`pointer-events`), como o revisor descreveu. O comportamento no iPhone continua no I6 e no passo 9 da P15.

Ambiente da rodada 2: a 8081 estava livre; subi `CI=1 pnpm web`, guardei o PID e no fim matei o `pnpm`, o intermediário
e o `expo start` pelo PID (o `expo start` precisou de um segundo `kill`); `lsof -ti tcp:8081` saiu vazio. Sessão `tv`
com perfil em disco temporário, fechada e apagada no fim. Banco do navegador com um programa novo do questionário e
check-ins e convites gravados e apagados; nenhum dado de saúde real. Nenhum arquivo do app foi alterado nesta rodada.
