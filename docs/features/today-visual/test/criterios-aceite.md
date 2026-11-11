# Critérios de Aceite (Checklist)

Feature `today-visual` (F3, Hoje no visual do protótipo). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 não
verificado (só no iPhone, ou fora do alcance desta passada, com o motivo escrito). Entre parênteses, o instrumento. T1
a T16 são os critérios da §10 do `analyze/plan.md`; E1 a E3 são estados que a lista "Verificar no `/test`" do
`review/review.md` pediu à parte; U1 a U4 são testes Vitest; R1 e R2 são a checagem de regressão do card da
`quest-card-scenes`; I1 a I6 são o roteiro manual do iPhone (P15 do `docs/PENDING.md`). Textos de tela aparecem entre
aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, subido por mim (a porta estava livre), sessão `tv` do `agent-browser` com o relógio
deslocável por init script (`hrpgClockOffsetMs` no `localStorage`) e o banco lido e alterado pelo console
(`openDatabase()` pelo módulo 873). Viewports 390 × 844 e 375 × 667, en e pt-BR. O plano do programa veio do
questionário: `water`, `social_media`, `in_bed_on_time`, `meditate` (3×) e `wake_on_time` (6×), todas na âncora "Depois
do café da manhã", o que põe a aba A fazer inteira num card de sequência.

- [x] ✅ **T1. Cabeçalho da Hoje** (navegador, en, 390)
  Quatro selos de 28 pt de altura, com borda `rgb(43, 36, 30)`, fundo `rgb(26, 22, 19)` e 10 px de padding lateral,
  os mesmos valores do `.pill` do `Main.dc.html`: "0" (rótulo "0-day streak"), "Lv 1" ("Level 1"), "35 XP" ("35 XP in
  total") e o botão "Check-in". O dia sai em "Day 1" Unbounded 36/40 e "/ 66" Unbounded 18/24, com as setas de 44 × 44 e
  "Today · Wed, Nov 11" abaixo. A barra do dia tem 8 pt e o rótulo "1 of 4 quests done on this day"; a aba marcada fica
  com fundo `rgb(238, 228, 209)` e texto `rgb(12, 10, 8)`. A barra não expõe `aria-valuenow` no navegador, porque o
  `react-native-web` ignora o `accessibilityValue` do `ProgressBar` (componente que esta entrega não mexeu); o número
  chega pelo rótulo.

- [x] ✅ **T2. Check-in aberto sozinho na primeira entrada do dia** (navegador, en, 390)
  Ao terminar o questionário, a Hoje abriu com o `dialog "Energy check-in"` por cima: véu, alça, raio 24 no topo, fundo
  `rgb(26, 22, 19)`, rótulo "CHECK-IN · OPTIONAL", pergunta, três opções com descrição e "Skip". Escolher "Normal energy"
  fechou a folha, gravou `checkins` com `normal` e `checkin_prompted_on = 2026-11-11`, e o selo virou "Normal energy".
  Recarregar a página não reabriu a folha. No Dia 4 (relógio adiantado 3 dias) a folha voltou a abrir sozinha uma vez.

- [x] ✅ **T3. Fechar a folha por Esc, véu e "Pular", e reabrir pelo selo** (navegador, en, 390)
  Com o convite limpo (`DELETE` da chave e sem energia no dia), cada um dos três caminhos fechou a folha, gravou só o
  `checkin_prompted_on` do dia e deixou `checkins` vazio; recarregar não reabriu a folha nos três casos. O Esc foi uma
  tecla de verdade (`agent-browser press Escape`). Tocar dentro da folha, na alça ou no rótulo, não fecha. O selo
  "Normal energy. Tap to change." reabriu a folha com "Normal energy" em `aria-checked="true"` e as outras duas em
  `false`.

- [x] ✅ **T4. Dia difícil** (navegador, en no Dia 1, pt-BR nos Dias 22 e 23, 390)
  "Low energy" deixa o selo com borda e texto `rgb(252, 106, 0)` e põe o aviso "Today the minimum counts" com a ação
  "BACK TO THE NORMAL PLAN" acima das abas. No Dia 1 nenhum card mostra "Metade do XP", porque todas as quests estão nas
  semanas 1 a 3. No Dia 22, Beber água, Limite de redes sociais e Meditar ganham "Versão mínima: …" e "Metade do XP"; Na
  cama no horário, sem versão mínima, continua com "Meta: às 22:46". "Voltar ao plano normal" gravou `normal`, tirou o
  aviso e devolveu as metas ("Meta: até 240 min", "Meta: 10 min"). Vendo Ontem a partir do Dia 23, com o Dia 22 em
  `low`, o aviso aparece sem a ação.

- [x] ✅ **T5. Pop e "+XP" ao concluir** (navegador, amostragem a cada 50 ms, en 390 e pt-BR 375)
  O rótulo "+35 XP" aparece cerca de 270 ms depois do toque, quando a gravação termina, e some antes de 1.000 ms. A
  opacidade vai de 0,19 a 0,92 nos primeiros 100 ms e cai até 0,003; o `translateY` vai de 6,6 a −21,9, o que bate com
  os tokens (8 → −22 em 700 ms, pico aos 25%). O botão faz o pop de 0,90 a 1,12 e volta a 1 em cerca de 300 ms. Durante a
  subida, o card continua em "To do (2)" com o botão "Undo completing In bed on time" em `aria-checked="true"` e
  desabilitado; depois a aba vira "To do (1)". O `xp_ledger` gravou 25 + 10 = 35 e o selo foi de 0 para 35 XP.

- [x] ✅ **T6. "+XP" no dia difícil** (navegador, pt-BR, 390, Dia 22)
  Concluir Beber água em energia baixa mostrou "+17 XP". O banco gravou a conclusão com `minimal = 1` e o ledger com 12
  de quest e 5 de bônus de início, e o selo foi de 105 para 122 XP.

- [x] ✅ **T7. Reduzir movimento** (navegador, `agent-browser set media dark reduced-motion`)
  Com `matchMedia('(prefers-reduced-motion: reduce)')` em `true`, concluir Limite de redes sociais não mostrou "+XP"
  nem pop em nenhum quadro, nenhum quadro teve o card comemorando em A fazer, e a quest saiu da aba em 76 ms. A folha de
  check-in aberta pelo selo já estava em opacidade 1 e `translateY(0)` no primeiro quadro em que existiu.

- [x] ✅ **T8. Toque repetido e troca de aba ou de dia durante a comemoração** (navegador, en, 390)
  Três toques seguidos no check de Read gravaram uma conclusão só (uma linha em `completions`, XP total 165 = 4 × 35 +
  25 do dia completo). Concluir Limite de redes sociais e trocar para Feitas 220 ms depois: a aba já mostrava "Done (3)"
  com a quest. Concluir Na cama no horário e ir para amanhã antes de 700 ms: nenhum erro, nenhum "+XP" no dia novo e
  nenhum card de hoje em amanhã depois da leitura nova. Ficou um quadro só (cerca de 13 ms) com o título de amanhã e o
  quadro antigo de hoje, onde a quest volta a aparecer com "Complete"; é a mesma janela de troca de dia que o relatório
  da `today-screen` já registrou, ver o relatório.

- [x] ✅ **T9. Folha de pular** (navegador, en 390 e pt-BR 375)
  Segurar o texto da linha de Drink water por 900 ms abriu a folha "Skip Drink water?" com "The reason is optional.", os
  4 motivos como `radio` num `radiogroup "Reason"`, a regra "A single miss after 3 in a row doesn't reset the quest's
  streak.", o botão "Skip" com fundo `rgb(238, 228, 209)` e "Do the minimal version: One glass of water" em laranja,
  ambos com 44 pt. Marcar "No time" e tocar de novo desmarcou. "Skip" com "Out of routine" gravou `reason = away` e o
  card mostrou "Reason: Out of routine"; "Skip" sem motivo gravou `null` e "Skipped". O véu fechou sem gravar. "Do the
  minimal version: 1 page" fechou a folha e concluiu Read com o "+XP" e o card comemorando, com `minimal = 0`. Em Ontem,
  pular Acordar no horário com "No time" gravou `date = 2026-11-14`.

- [x] ✅ **T10. Resgate** (navegador, en, 390)
  Água concluída no Dia 1 e relógio no Dia 4: o aviso "RESCUE · DRINK WATER", "2 misses in a row. Today the minimal
  version is enough: One glass of water." apareceu com a miniatura `water.webp` de 56 pt, borda laranja e o botão "Do
  the minimal version now" de 44 pt. O toque gravou a conclusão, o aviso sumiu no mesmo quadro em que o "+XP" apareceu
  (242 ms) e a quest saiu de A fazer em 962 ms. No Dia 5, sem a água de novo, nenhum aviso para ela. Ontem, sem aviso.
  Acordar no horário (Dia 4) e Meditar (Dia 5) também ganharam aviso sem nunca terem sido feitas; é o que o
  `rescueStartsOn` define quando não existe ocorrência antes das duas faltas.

- [x] ✅ **T11. Sequência** (navegador, en 390 e pt-BR 375)
  As quests da mesma âncora na mesma aba ficam num card "AFTER BREAKFAST · SEQUENCE", com miniaturas de 40 pt, o traço
  entre as linhas e botões de 44 × 44 com "Complete …". Concluir Drink water tirou a linha da sequência de A fazer e a
  levou para Feitas. Em Feitas, com Drink water e Read, os nomes ficam com `line-through` em `rgb(163, 154, 140)` e os
  botões laranja `rgb(252, 106, 0)`. Com uma quest só na aba, ela aparece como card de cena. O toque longo numa linha
  abre a folha de pular (T9).

- [x] ✅ **T12. Fundação** (navegador, en e pt-BR)
  Nos Dias 1, 4 e 5 o aviso dourado "PHASE 1 · FOUNDATION · DAYS 1 TO 21" / "FASE 1 · FUNDAÇÃO · DIAS 1 A 21" aparece com
  o título e o texto do plano. No Dia 22 não aparece. Em Ontem e no dia só leitura também não.

- [x] ✅ **T13. Lembrete de backup tracejado** (navegador, en, 390)
  Com `last_backup_at` 9 dias antes, a linha "Last backup 9 days ago." com "BACK UP NOW" aparece depois da lista, com
  borda `dashed` em `rgb(43, 36, 30)`. O link tem papel `link`, rótulo "Back up now" e 44 pt de altura, e o toque abriu
  `/settings`. Em pt-BR: "Último backup há 9 dias." e "FAZER BACKUP". A variante "nunca exportou" não foi produzida
  nesta passada (exigiria um programa com mais de 7 dias sem passar pela revisão); a chave não mudou.

- [x] ✅ **T14. Acessibilidade na árvore do navegador** (DOM)
  A folha de check-in sai com `role="dialog"`, `aria-modal="true"` e `aria-label="Energy check-in"` ("Check-in de
  energia" em pt-BR); a de pular, com `aria-label="Skip Drink water"`. As opções de energia e os motivos são `radio` com
  `aria-checked`, dentro de `radiogroup`. O selo de energia é `button`; os outros selos têm rótulo ("0-day streak" /
  "Sequência de 0 dias", "Level 1" / "Nível 1", "35 XP in total" / "70 XP no total"). O "+XP" fica sob `aria-hidden`. Os
  botões da sequência se chamam "Complete …" / "Concluir …".

- [x] ✅ **T15. iPhone SE 375 × 667, pt-BR e en** (navegador)
  `scrollWidth` 375 nos dois idiomas, nenhum texto cortado (nenhum elemento de texto com `scrollWidth` maior que `clientWidth`). Os
  selos cabem numa linha com "Check-in"; com "Energia normal" o quarto selo desce para a segunda linha (y 52) sem corte.
  As folhas de check-in e de pular têm 452 pt, abaixo do máximo de 600 (90% da tela). "+35 XP" subiu com a mesma curva
  da T5. Sequência, avisos de resgate e de fundação e o lembrete de backup sem quebra estranha.

- [x] ✅ **T16. Dia só leitura** (navegador, en, Dia 3 visto do Dia 5)
  "You can only change today and yesterday." e "Back to today"; nenhum botão de concluir, desfazer ou voltar, nenhum
  bloco com toque longo (0 elementos focáveis nas linhas), e segurar uma linha por 1 s não abriu folha. Sem selo de
  energia, sem aviso de resgate, de fundação ou de dia difícil.

- [x] ✅ **E1. Entrada animada da folha (D269)** (navegador, amostragem a cada 30 ms; reteste da rodada 2)
  O plano pede a folha subindo 40 pt com opacidade em 350 ms. Na rodada 1 ela ficava em opacidade 0 e
  `translateY(40px)` por cerca de 500 ms e saltava para o fim, com o véu invisível já fechando no toque (❌). Depois da
  correção do revisor, nas quatro aberturas pelo selo a folha passou por 10 ou 11 amostras intermediárias (por exemplo,
  opacidade 0,173 com `translateY` 33,07 e opacidade 0,664 com 13,45) e chegou a opacidade 1 e `translateY(0)` entre
  361 e 390 ms depois de aparecer no DOM. A folha de pular, aberta pelo toque longo, fez o mesmo duas vezes (391 e
  367 ms). Durante a entrada a raiz da folha fica com `pointer-events: none`, que vira `auto` quando a entrada termina.
  Na abertura automática, um toque no véu 10 ms e 50 ms depois de a folha aparecer (opacidade 0 e 0,28) não fechou nada
  e o `checkin_prompted_on` continuou ausente; o mesmo toque 900 ms depois fechou a folha e gravou a chave. Um toque de
  mouse real 366 ms depois de a folha aparecer, ainda na entrada, foi ignorado. Com "reduzir movimento", a folha surge
  em opacidade 1, já com `pointer-events: auto`, e um toque no véu 10 ms depois fecha.

- [x] ✅ **E2. Falha na leitura de `checkin_prompted_on`** (navegador, init script que rejeita o `get` dessa chave)
  Controle sem a falha: sem a chave e sem energia, recarregar abriu a folha. Com a falha forçada (1 rejeição
  registrada), recarregar abriu a Hoje inteira, sem folha e sem alerta de erro. O selo "Check-in" continuou abrindo a
  folha, e fechá-la gravou a chave normalmente.

- [x] ✅ **E3. Rolagem interna da folha** (navegador, 375 × 420)
  Com a tela baixa, a folha de check-in fica com `max-height` de 378 pt (90%), o conteúdo de 388 pt rola 74 pt dentro
  dela e o "Skip" fica alcançável. Em 375 × 667 o conteúdo cabe sem rolar.

- [x] ✅ **U1. R209, resgate no quadro** (Vitest, `dayBoard.test.ts`)
  Os 8 casos passam. Mutação 1: trocar `access === "today"` por `access !== "outside"` derruba "fica vazio em ontem e
  amanhã". Mutação 2: aceitar quest feita no filtro de status derruba "sai ao concluir a quest hoje". Arquivo
  restaurado e conferido com `cmp`.

- [x] ✅ **U2. R210, convite ao check-in** (Vitest, `dayBoard.test.ts`)
  Os 6 casos passam. Mutação 3: `todoCount >= 0` derruba "não abre sem quest a fazer". Mutação 4: ignorar `promptedOn`
  derruba "não abre de novo no dia em que já foi oferecido". Arquivo restaurado e conferido com `cmp`.

- [x] ✅ **U3. Chave nova fora do backup e testes de dados** (Vitest)
  `SettingsRepository.test.ts` e `BackupRepository.test.ts` passam, com o caso "o dia do convite ao check-in não entra
  no backup". `reminders.test.ts` continua verde com o `rescueStartsOn` no arquivo novo.

- [x] ✅ **U4. Plural dos avisos de resgate e de pular** (Vitest, teste novo em `plurals.test.ts`)
  `today.rescue.body` com 1 e com `RESCUE_AFTER_MISSES` e `today.skipSheet.rule` com 1 e com `STREAK_FORGIVE_AFTER`, nos
  dois idiomas. Trocar o `rule_one` do pt-BR pelo plural derruba o teste; restaurado e conferido com `cmp`.

- [x] ✅ **R1. Regressão do card de cena da `quest-card-scenes`** (navegador, en, 390)
  Card de quest única em Feitas com `water.webp` atrás de tudo, selo "2 in a row", nome, frase e "Goal: 2 L · Done". O
  recorte bate com o `coverFrame`: imagem 356 × 237 em caixa 356 × 154 com `top` −25 (foco y 0,3: −(237 − 154) × 0,3 =
  −24,9). A feita tem a camada `mix-blend-mode: saturation` em `rgb(163, 154, 140)` a 0,7 e o grupo `isolation:
  isolate`.

- [ ] 🔒 **R2. Card liso sem cena** (não re-medido nesta passada)
  Tentei bloquear o `water.webp` pela rota de rede do `agent-browser` para cair no `sceneFailed`; o navegador serviu a
  imagem do cache e o card continuou com cena. O caminho foi medido no relatório da `quest-card-scenes` (item 4) e, nesta
  entrega, só ganhou o `SceneFade` por cima da imagem, que não renderiza sem cena. Fica para o próximo `/test` que mexer
  no card.

- [ ] 🔒 **I1. Pop e "+XP" com o driver nativo** (iPhone, P15)
  No navegador as animações rodam pelo JS. No Expo Go, com `useNativeDriver: true`, a fluidez e o tempo só se medem no
  aparelho.

- [ ] 🔒 **I2. Folha em `Modal` sobre a barra de abas e a área segura** (iPhone, P15)
  No navegador a folha cobre a barra de abas. No iPhone falta ver a margem de baixo com o indicador de início e o
  teclado de acessibilidade.

- [ ] 🔒 **I3. "Reduzir movimento" do iOS** (iPhone, P15)
  O navegador provou o caminho pelo `matchMedia`. O ajuste do iOS chega por `AccessibilityInfo`, que só existe no
  aparelho.

- [ ] 🔒 **I4. VoiceOver** (iPhone, P15)
  Gesto de escape fechando a folha, opções anunciadas como rádio, ação "Pular …" na linha da sequência e no card.

- [ ] 🔒 **I5. Selos com a fonte do iPhone e área de toque de 44 pt** (iPhone, P15)
  O selo de energia tem 28 pt de altura e `hitSlop` de 8; no navegador o `hitSlop` não vale, então a área de 44 pt só se
  confirma no aparelho, assim como a quebra de linha com a fonte nativa.

- [ ] 🔒 **I6. Entrada da folha no iPhone** (iPhone, P15)
  Ligado ao E1: no navegador a entrada foi corrigida e medida. No iPhone, com o driver nativo, a entrada começa dois
  quadros depois da montagem e a folha não aceita toque nos 350 ms da subida. Ver se ela sobe sem atraso perceptível.
