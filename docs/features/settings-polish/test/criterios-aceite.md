# Critérios de Aceite (Checklist)

Feature `settings-polish` (diálogo de confirmação no "Refazer o questionário" e card "Apple Health" com a fonte dos
dados nos Ajustes). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre
parênteses, o instrumento. T1 a T8 são os critérios do `analyze/plan.md` §8; A1 a A5 cobrem os itens 8 e 9 da lista
"Verificar no `/test`" do `review/review.md` e a acessibilidade; C1 é o "Continuar" com rascunho; U1 a U3 são testes
Vitest; R1 a R3 são a regressão curta; I1 a I5 são o roteiro manual no iPhone (P25 do `docs/PENDING.md`). Textos de
tela aparecem entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web --clear` na 8081, subido por mim (a porta estava livre), e uma segunda subida com
`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied` para o T1. Sessão `sp` do `agent-browser` com perfil do Chrome em disco
temporário. O questionário foi respondido com a primeira opção de cada pergunta e gerou um programa no Dia 1 com
"Drink water" e "Social media limit" para hoje. Os toques duplos foram `click()` disparados no elemento que estava sob
o centro do botão "Refazer" em cada instante, com o `history.pushState` contado por um invólucro no console.

- [x] ✅ **T1. Card do Apple Health com a fonte dos dados** (navegador, en 390 × 844, pt-BR 375 × 667)
  Nos Ajustes, o card "APPLE HEALTH" fica entre "TIMES OF YOUR MOMENTS" e "BACKUP", na ordem do artboard. A linha mostra
  "Data source" à esquerda (Inter 15 px, creme) e "Simulated" à direita (JetBrains Mono 11 px, `textMuted`), seguida da
  frase "In this version, health data is simulated. Your plan's starting point and the sleep in the weekly review come
  from it; reading real Apple Health data comes in a later version.". Em pt-BR: "Fonte dos dados", "Simulado" e "Nesta
  versão, os dados de saúde são simulados. O ponto de partida do plano e o sono da revisão semanal saem deles; a
  leitura do Apple Health de verdade vem numa versão futura.". A linha é um bloco só para o leitor de tela, com o
  rótulo "Health data source: Simulated" / "Fonte dos dados de saúde: Simulado".

- [x] ✅ **T1b. A fonte não muda com o cenário `denied`** (navegador, pt-BR 390 × 844, segunda subida)
  Com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied`, a linha continua "Simulado" e a frase dos dados simulados aparece. Para
  provar que o cenário estava ativo, percorri o questionário até "Seu ponto de partida": a tela mostrou "SEM DADOS DO
  APPLE HEALTH" e "Tudo bem, o plano usa suas respostas". O teste U1 cobre os cinco cenários do mock.

- [x] ✅ **T2. Cancelar por qualquer caminho não cria rascunho** (navegador, en 390 × 844 e pt-BR 375 × 667)
  Antes de cada fechamento conferi que havia um `[role="alertdialog"]` aberto. "Cancel"/"Cancelar", o clique no véu
  (fora da caixa, em 195,100 e 187,60) e o Esc fecharam o diálogo, e o card continuou com "Retake the questionnaire" /
  "Refazer o questionário", sem "You started retaking the questionnaire." / "Você começou a refazer o questionário.".
  Depois de recarregar a página, o card seguiu sem rascunho, então nada foi gravado no banco. O véu tem
  `aria-hidden="true"` e cor `rgba(12, 10, 8, 0.72)`, a mesma do artboard.

- [x] ✅ **T3. "Refazer" abre as boas-vindas sem o diálogo por cima** (navegador, en 390 × 844 e pt-BR 375 × 667)
  O toque em "Retake"/"Refazer" fechou o diálogo e abriu `/welcome` ("One habit at a time becomes a new life" /
  "Um hábito por vez vira outra vida"), com zero `alertdialog` na página. Voltar levou aos Ajustes com "You started
  retaking the questionnaire.", "Continue" e "Discard new answers" (em pt-BR, "Continuar" e "Descartar respostas
  novas"). "Descartar" deixou o card como antes, com o botão "Refazer o questionário" e sem a frase do rascunho.

- [x] ✅ **C1. "Continuar" com rascunho não pede confirmação** (navegador, en 390 × 844)
  Com o rascunho criado no T3, "Continue" abriu `/welcome` direto. 300 ms e 2 s depois do toque, a página não tinha
  nenhum `alertdialog`.

- [x] ✅ **T4. Toque duplo no "Refazer" gera uma navegação só** (navegador, en 390 × 844 a 40, 100 e 250 ms; pt-BR
  375 × 667 a 100 ms)
  Em cada intervalo houve um único `pushState` para `/welcome`. O segundo toque caiu no que estava sob o dedo naquele
  instante: um `DIV` dos Ajustes a 40 e 100 ms e o `H1` das boas-vindas a 250 ms, nenhum deles clicável. Voltar levou
  aos Ajustes com "Continuar" e "Descartar", sem uma segunda cópia das boas-vindas na pilha. No navegador o diálogo
  some no mesmo evento do primeiro toque, então a trava `REPEAT_PRESS_GUARD_MS` do card não chega a ser exercitada; no
  `Modal` nativo isso fica para o I4.

- [x] ✅ **T5. iPhone SE em en: a caixa cabe inteira** (navegador, 375 × 667)
  A caixa ficou com 327 × 428 pt, de y 119,5 a 547,5: 119,5 pt do topo da janela e 119,5 pt da base. O título quebrou em
  duas linhas, os três parágrafos aparecem inteiros e os dois botões ficam visíveis ("Retake" de y 435 a 479, "Cancel"
  de 483 a 527) sem rolar nada. O conteúdo da caixa não rola (`scrollHeight` 386 = `clientHeight` 386). Em pt-BR, na
  mesma tela, a caixa tem 404 pt de altura e começa em y 131,5.

- [x] ✅ **T5b. Texto maior que a janela rola dentro da caixa** (navegador, en 375 × 400)
  Numa janela de 400 pt, a caixa ficou com 360 pt de altura (90% da janela, `SHEET_MAX_HEIGHT_RATIO`), de y 20 a 380.
  O conteúdo passou a rolar dentro dela (`scrollHeight` 408, `clientHeight` 318, `overflow-y: auto`) e, rolado até o
  fim, mostrou "Retake" e "Cancel" inteiros dentro da caixa.

- [x] ✅ **T6. Sem programa, só o card do Apple Health** (navegador, pt-BR 390 × 844)
  Depois de "Apagar tudo" com as duas confirmações, o app foi para as boas-vindas. Abrindo `/settings` pela URL, a tela
  mostrou "APPLE HEALTH" com "Simulado" e "BACKUP" com "Nenhum backup exportado ainda.", sem os cards "REFAZER O
  QUESTIONÁRIO" e "APAGAR TUDO".

- [x] ✅ **T7. Durante o export, o botão do refazer fica desabilitado** (navegador, pt-BR 375 × 667)
  Disparei "Exportar backup" e observei o botão "Refazer o questionário" por um `MutationObserver`. Durante os cerca de
  190 ms do export ele ficou com `aria-disabled="true"`. Um clique nele nesse intervalo não abriu o diálogo, e 2 s
  depois a página continuava sem `alertdialog`. No fim, o card do backup mostrou "Último backup exportado em 11 de nov.
  de 2026.".

- [x] ✅ **T8. Diferenças contra os artboards** (navegador × `RedoQuestionnaire.dc.html` e o grupo "APPLE HEALTH" do
  `Settings.dc.html`)
  Iguais ao artboard: caixa com 24 pt das bordas, raio 20, padding 20, borda `rgb(43, 36, 30)`, fundo `rgb(26, 22,
  19)`, véu `rgba(12, 10, 8, .72)`, "Refazer" laranja e "Cancelar" sem fundo. Diferenças previstas no plano: título em
  Unbounded 18/24 (artboard 20/26); caixa centrada na vertical, com o topo em y 220 numa tela de 844 (artboard em
  `top: 250`); três parágrafos no lugar de um; card sem coração e sem bolinha verde, "Simulado" no lugar de
  "Conectado" e a frase dos dados simulados a mais. Diferenças que o plano não lista: corpo em Inter 15/22 (artboard
  14/20), espaço de 12 pt entre os blocos (artboard 14), 4 pt entre os botões (artboard 6) e "Refazer" com 44 pt de
  altura (artboard `min-height: 48px`). Nenhuma muda a hierarquia ou o estado da tela.

- [x] ✅ **A1. Entrada animada** (navegador, en 390 × 844 e pt-BR 375 × 667)
  Medido quadro a quadro: a caixa aparece com opacidade 0 e `translateY(40px)`, passa por 0,54/18 px e 0,89/4 px e
  chega a 1/0 em cerca de 400 ms. É a mesma entrada do `Sheet` (`SHEET_ENTER_OFFSET` 40, `SHEET_ENTER_DURATION_MS`
  350).

- [x] ✅ **A2. "Reduzir movimento" do navegador** (navegador, pt-BR 375 × 667, `prefers-reduced-motion: reduce`)
  Com a preferência ligada, o primeiro quadro em que o diálogo existe já tem opacidade 1 e `translateY(0)`, e assim
  fica até o fim. Desligada, a entrada animada volta.

- [x] ✅ **A3. Toques bloqueados durante a entrada** (navegador, pt-BR 375 × 667)
  O contêiner do diálogo fica com `pointer-events: none` enquanto a opacidade é 0 e passa a `auto` quando a entrada
  termina (cerca de 430 ms depois do primeiro quadro).

- [x] ✅ **A4. Acessibilidade do diálogo** (navegador, árvore de acessibilidade)
  O diálogo tem `role="alertdialog"`, `aria-modal="true"` e `aria-label` igual ao título ("Retake the questionnaire?" /
  "Refazer o questionário?"), e o título é lido como cabeçalho. Botões com 44 pt de altura. O anúncio pelo VoiceOver e
  o gesto de escape ficam no I1.

- [x] ✅ **A5. pt-BR inteiro** (navegador, pt-BR 375 × 667 e 390 × 844)
  Card: "APPLE HEALTH", "Fonte dos dados", "Simulado" e a frase dos dados simulados. Diálogo: "Refazer o
  questionário?", "Muda: perfil e plano novos, num ciclo que começa no Dia 1. As quests atuais e os momentos delas
  saem do plano, e a sequência e a lista de hábitos formados recomeçam.", "Fica: o histórico de conclusões, o XP e o
  nível.", "Nada muda até você confirmar o plano novo.", "Refazer" e "Cancelar". Nenhum texto em inglês nem chave crua
  nas telas da feature.

- [x] ✅ **U1. O mock diz que os dados são simulados** (Vitest, `src/health/__tests__/MockHealthProvider.test.ts`)
  `source` é `"simulated"` nos cinco cenários do mock, e o provider padrão (`getHealthProvider()`) também. Trocar o
  valor do mock para `"appleHealth"` derrubou os dois casos.

- [x] ✅ **U2. Textos dos Ajustes** (Vitest, `src/i18n/__tests__/settingsTexts.test.ts`, novo)
  A frase do leitor de tela leva o nome da fonte nos dois idiomas e para as duas fontes; cada fonte tem nome próprio;
  os três parágrafos do diálogo são diferentes entre si (o `ConfirmDialog` usa o texto como chave); e o "Fica" não
  promete a lista de hábitos formados, que o "Muda" diz que recomeça (D405). Quatro mutações nos dicionários, cada uma
  derrubando pelo menos um caso.

- [x] ✅ **U3. Paridade pt-BR/en** (Vitest, `src/i18n/__tests__/parity.test.ts`)
  As chaves `settings.health.*` e `settings.redo.confirm.*` existem nos dois idiomas. A suíte inteira passou.

- [x] ✅ **R1. Hoje** (navegador, en e pt-BR 390 × 844)
  Depois de todos os cancelamentos e dos refazeres descartados, a Hoje continuou no "Dia 1 / 66" com "A fazer (2)":
  "Beber água" e "Limite de redes sociais", como logo depois do questionário.

- [x] ✅ **R2. Perfil** (navegador, en e pt-BR 390 × 844)
  "Nível 1", "0 XP", "NÍVEL 2 · 160", "DIA 1/66", os sete pilares e "TIPO INICIANTE · FOCO CORPO". O botão "Ajustes" no
  fim da ficha abre os Ajustes.

- [x] ✅ **R3. Boas-vindas pelo "Refazer"** (navegador, en 390 × 844 e pt-BR 375 × 667)
  O "Refazer" do diálogo e o "Continuar" com rascunho abrem `/welcome` com "PROGRAMA DE 66 DIAS", "Começar" e "Uns 5
  minutos. Tudo fica no seu iPhone, sem conta.".

- [ ] 🔒 **I1. VoiceOver** (iPhone, P25 passo 5)
  O diálogo deve ser anunciado pelo título, o foco não pode sair dele e o gesto de escape (dois dedos em Z) deve fechar
  sem criar rascunho. O navegador não tem VoiceOver.

- [ ] 🔒 **I2. "Reduzir movimento" do iOS** (iPhone, P25 passo 6)
  Com a opção ligada, o diálogo aparece parado. O A2 prova o caminho do código no navegador, mas não a leitura da
  preferência do iOS.

- [ ] 🔒 **I3. `Modal` nativo fechando enquanto as boas-vindas abrem** (iPhone, P25 passo 4)
  Depois do "Refazer", as boas-vindas não podem ficar com o diálogo ou o véu por cima. No navegador isso passou (T3),
  mas o `Modal` do iOS fecha por outro caminho.

- [ ] 🔒 **I4. Toque duplo no "Refazer" com o `Modal` nativo** (iPhone, roteiro do `test/report.md`)
  Dois toques rápidos no "Refazer" devem abrir uma tela de boas-vindas só, e o voltar deve levar aos Ajustes. No iOS o
  diálogo pode continuar na tela por alguns quadros depois do primeiro toque, que é o caso da trava
  `REPEAT_PRESS_GUARD_MS`.

- [ ] 🔒 **I5. Texto grande num iPhone com entalhe** (iPhone, roteiro do `test/report.md`)
  Com "Texto Maior" no máximo, a caixa não pode encostar na barra de status (o limite é 90% da altura, sem somar a
  área segura) e o texto que passar deve rolar dentro dela, com os dois botões alcançáveis.
