# Critérios de Aceite (Checklist)

Feature `quest-card-scenes` (F8, card de quest com a cena inteira). Status de cada item: ✅ verificado e correto,
❌ falha, 🔒 não verificado (só no iPhone, ou fora do alcance desta passada, com o motivo escrito). Entre parênteses,
o instrumento. T1 a T14 são os critérios da §10 do `analyze/plan.md`; U1 a U5 são testes Vitest; I1 a I6 são o
roteiro manual do iPhone (P14 do `docs/PENDING.md`). Textos de tela aparecem entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, subido por mim (a porta estava livre), sessão `qcs` do `agent-browser` com o
relógio deslocável (`/tmp/hrpg-clock.js`), 390 × 844 e 375 × 667, en e pt-BR. Dois programas criados pelo
questionário: o primeiro com `balanced_meal` (3×), `social_media`, `wake_on_time` (6×), `in_bed_on_time` e `steps`;
o segundo, pelo "Retake the questionnaire", com `water`, `morning_sunlight` (3×), `social_media`, `in_bed_on_time` e
`push_ups` (2×), trocados na revisão do plano. O recorte esperado foi calculado com a fórmula do `coverFrame`
(largura = máx(caixa, altura × 1,5); `top` = −(altura da imagem − altura da caixa) × foco y).

- [x] ✅ **T1. Layout do card na Hoje** (navegador, en e pt-BR, 390)
  Todo card da aba A fazer tem a cena no fundo inteiro (uma `div` com `background-image` de
  `assets/illustrations/quests/<id>.webp` dentro de uma camada `aria-hidden`), o selo "0 in a row" / "0 seguidas" no
  alto à esquerda, nome, frase e linha de metadados embaixo à esquerda, e o botão de 48 × 48 embaixo à direita. A
  altura mínima é 156; com texto mais longo o card cresce (208 em Meal com a frase em duas linhas e a versão mínima
  em duas, 166 em Social media limit). Fundo do card `rgb(26, 22, 19)`, igual ao `#1a1613` do artboard; botão aberto
  em `rgba(238, 228, 209, 0.12)`, igual ao `.done` do `Main.dc.html`.

- [x] ✅ **T2. Card de Flexões** (navegador, en, 390)
  No Dia 2 do segundo programa, o card "Push-ups" mostra a cena `push_ups.webp` com o personagem visível, cabeça e
  ombros um pouco à direita do centro, e o texto "After I wake up, I will do push-ups. | Minimal version: 1 push-up |
  2× a week" legível sobre o véu. O personagem não fica inteiramente na metade direita: o nome passa sobre a cabeça
  dele, como em outras cenas (ver o relatório).

- [x] ✅ **T3. Ponto de foco aplicado no DOM** (navegador, en e pt-BR, 390 e 375)
  Em todos os cards medidos, o tamanho e a posição da imagem batem com o `coverFrame` até a segunda casa decimal.
  `push_ups` (foco y 0,4) em caixa 341 × 154: imagem 341 × 227,33 com `top` −29,33. `wake_on_time` (y 0,28): `top`
  −20,53 em 341 × 154 e −17,72 em 326 × 154. Foco padrão (y 0,3): −22 em 341 × 154, −19 em 341 × 164, −6,39 em
  341 × 206, −2,19 em 326 × 210. Caixa mais alta que 3:2 (Meal em pt-BR a 375, 326 × 228): imagem 342 × 228 com
  `left` −8 e `top` 0, o ramo que escala pela altura. `walk_run` (foco x 0,72) não entrou em nenhum dos planos
  gerados; o ramo horizontal com foco fora do centro está coberto pelo `sceneFrame.test.ts` (390 × 300, x 0,72 dá
  `left` −43,2).

- [x] ✅ **T4. Legibilidade sobre as cenas** (navegador, screenshots a 390 e 375)
  Nome, frase e metadados ficaram legíveis em todas as 9 cenas que apareceram, inclusive `water`,
  `morning_sunlight` e `social_media`, três das nove que falhavam com o véu do artboard. Em `water` e
  `social_media` a área clara (janela, poente) fica no alto à direita, fora do texto. A verificação foi visual, sobre
  screenshot em DPR 1, sem cálculo de contraste por pixel.

- [x] ✅ **T5. Concluir e desfazer** (navegador, en a 390, pt-BR e en a 375)
  Ao tocar no botão, ele passa a `aria-busy="true"` com um `progressbar` dentro, e os outros botões ficam
  `aria-disabled="true"` com opacidade 0,5 até a gravação acabar. A quest vai para Feitas: camada
  `mix-blend-mode: saturation` em `rgb(163, 154, 140)` a 0,7, camada `rgb(12, 10, 8)` a 0,4, grupo com
  `isolation: isolate`, nome em `rgb(163, 154, 140)`, botão `rgb(252, 106, 0)` com `aria-checked="true"` e "Done" /
  "Feita" na linha. O XP do cabeçalho foi de "0/160 XP" para "35/160 XP" e voltou a "0/160 XP" ao desfazer; o selo
  passou a "1 in a row" e voltou.

- [x] ✅ **T6. Frequência só em quest não diária** (navegador e Vitest)
  Com a semana 1 lida do banco (`balanced_meal:3`, `wake_on_time:6`, `morning_sunlight:3`, `push_ups:2`, as demais
  7), os cards mostram "3× a week", "6× a week", "3× a week" e "2× a week"; em pt-BR, "3× por semana" e "6× por
  semana". Nenhum card de quest com 7× mostra frequência. O teste novo `questText.test.ts` prova a regra no hook
  (1×, 2×, 6× aparecem; 7× fica `null`), a tradução em en e a ordem da linha (meta do dia, frequência, estado).

- [x] ✅ **T7. Pular pelo toque longo** (navegador, en a 390, pt-BR e en a 375)
  Segurar o texto do card por 850 ms abre o seletor logo abaixo dele, com "Skip Social media limit: No time" e os
  outros três motivos, "Skip without a reason" e "Cancel". Um toque de 150 ms não abre nada. "Cancel" fecha sem
  gravar (`skips` vazio). "No time" leva a quest para Skipped (1): card dessaturado, "Reason: No time" / "Motivo: Sem
  tempo" na linha, botão "Move Social media limit back to To do" com ícone de desfazer e `aria-checked="false"`. O
  botão devolve a quest para A fazer e apaga a linha de `skips`.

- [x] ✅ **T8. Toque repetido e bloqueio durante a gravação** (navegador, en, 390)
  Um duplo clique em "Complete Walk" gravou uma conclusão só: `completions` com uma linha (`steps`, 2026-11-11),
  "To do (3)", "Done (1)" e 35 XP no `xp_ledger`. Com as escritas do banco atrasadas em 3 s pelo console, os botões
  dos outros cards ficaram desabilitados e um toque longo de 850 ms em outro card não abriu o seletor. Depois da
  gravação o mesmo gesto abriu.

- [x] ✅ **T9. Quest sem cena continua com card liso** (navegador, en, 390)
  Com `balanced_meal` trocado por `{ uri: "missing.webp" }` e `social_media` por `null` no registro, os dois cards
  de A fazer ficaram lisos: fundo `rgb(26, 22, 19)`, nenhuma imagem, nenhum `linearGradient`, nenhuma camada de
  blend ou `aria-hidden`. Altura (208 e 166), texto e botão de 48 × 48 iguais aos da versão com cena. Concluir e
  desfazer no card liso funcionam, sem camada de blend na quest feita. O console não mostrou erro. O registro foi
  restaurado da cópia e conferido com `cmp`.

- [x] ✅ **T10. Dia só leitura** (navegador, en, 390)
  Com o relógio dois dias à frente, o Dia 1 mostra "You can only change today and yesterday.", os cards sem nenhum
  botão e o bloco de texto com 332 de largura num card de 358 (só o recuo interno sobra). O bloco não é focável e um
  toque longo de 900 ms não abre o seletor.

- [x] ✅ **T11a. Fundo nas telas do onboarding** (navegador, en, 390)
  `/questions` mostra `questionnaire.webp`, `/health` mostra `health.webp`, `/result` mostra `result.webp`, e
  `/if-then` e `/plan-review` mostram `plan.webp`, cada um em 390 × 844 atrás do conteúdo, com o véu.

- [ ] ❌ **T11b. Fundo do onboarding sem piscar** (navegador, contador por `requestAnimationFrame`)
  O fundo some por um quadro (cerca de 16 ms) ao trocar de pergunta: em 8 de 15 trocas da segunda passada, e em 2
  quadros de cerca de 2 300 na primeira. Também some um quadro na entrada de `/result`, `/if-then` e `/plan-review`.
  A causa provável é o `key={question.id}` em `app/(onboarding)/questions.tsx:73`, que remonta o `IllustratedScreen`
  e o `Image` do fundo a cada pergunta. O plano (§7) já manda a correção para a `onboarding-polish` se o fundo
  piscasse. Severidade baixa: o véu escurece muito a cena, então o quadro sem fundo quase não difere do fundo liso.

- [x] ✅ **T12. Acessibilidade na árvore do navegador** (navegador, en e pt-BR)
  O botão tem `role="button"` e os rótulos "Complete Walk", "Undo completing Meal with protein and vegetables" e
  "Move Social media limit back to To do"; em pt-BR, "Concluir Acordar no horário", "Desfazer a conclusão de Acordar
  no horário" e "Voltar Caminhar para A fazer". `aria-checked` vale `true` só na quest feita; `aria-busy` vale
  `true` durante a gravação. A cena fica dentro de `aria-hidden="true"` e não aparece no snapshot de acessibilidade.

- [ ] 🔒 **T13. Recorte das três cenas espelháveis**
  `stretching`, `prepare_tomorrow` e `breathing` não entraram em nenhum dos dois planos gerados, então o recorte
  delas não foi visto. Fica para quando uma delas aparecer no plano (a decisão de espelhar continua fora do corte).

- [x] ✅ **T14. iPhone SE e os dois idiomas** (navegador, 375 × 667, pt-BR e en)
  `scrollWidth` 375 nos dois idiomas. Nenhum texto dos cards passa da borda nem fica cortado: a busca por elemento
  com `scrollWidth` maior que a largura, ou com borda direita além do card, voltou vazia em todos. O card cresce
  quando o texto pede (pt-BR: 230, 212 e 156; en: 208, 166 e 156; feita em pt-BR: 170, com "Feita" numa linha
  própria). T1, T5 e T7 repetidos a 375 nos dois idiomas, com o mesmo resultado de 390.

- [x] ✅ **U1. O motor expõe a frequência da semana** (Vitest)
  `dayBoard.test.ts`, "o dia traz a frequência da semana em vigor da quest", passa: `questsForDay` devolve
  `frequency: 7` para a água e `3` para flexões, e `buildDayBoard` repassa o valor.

- [x] ✅ **U2. Regra da frequência e linha de metadados no hook** (Vitest, teste novo)
  `src/features/today/__tests__/questText.test.ts`, 8 testes, com o i18next real carregado com os dicionários pt-BR
  e en. Trocar `<` por `<=` na regra derruba 5 deles (conferido e desfeito).

- [x] ✅ **U3. Recorte e cor com opacidade** (Vitest)
  `sceneFrame.test.ts` (6) e `color.test.ts` (3) passam.

- [x] ✅ **U4. Registro das cenas** (Vitest)
  `scenes.test.ts` passa com os 36 arquivos: as 32 quests com cena, os focos das 13 cenas do README e o padrão
  (0,5; 0,3) nas outras.

- [x] ✅ **U5. Paridade de i18n** (Vitest)
  `parity.test.ts` passa com `frequency_one`, `frequency_other` e `skipHint` nos dois idiomas.

- [ ] 🔒 **I1. Cinza da quest feita no iPhone**
  No navegador a camada de saturação existe e funciona. No iOS ela vira `compositingFilter`, e só no aparelho dá
  para ver se a cena fica cinza e escura ou apenas escura.

- [ ] 🔒 **I2. Ação "Pular" no VoiceOver**
  O navegador não leva `accessibilityHint` nem `accessibilityActions` para o DOM; o bloco de texto aparece só com
  `tabindex="0"`. A ação personalizada "Pular …" e a dica "Toque e segure para pular" precisam do VoiceOver.

- [ ] 🔒 **I3. Rolagem da Hoje com as cenas**
  Fluidez com 4 a 7 cartões com imagem só se mede no aparelho.

- [ ] 🔒 **I4. Nitidez das cenas em tela 3x**
  31 das 32 cenas têm cerca de 760 px de largura para um card de cerca de 1 074 px físicos.

- [ ] 🔒 **I5. Fundo do onboarding ao trocar de pergunta no iPhone**
  O navegador pisca um quadro (T11b). Ver se o mesmo acontece no Expo Go.

- [ ] 🔒 **I6. Recorte no iOS igual ao do navegador**
  O `SceneImage` dá ao `Image` o tamanho exato do `coverFrame`, já em 3:2, com `resizeMode="cover"`; no iOS a área
  desenhada deve ser a mesma do navegador. Comparar o card de Flexões com o que o T2 descreve.
