# Critérios de Aceite (Checklist)

Feature `art-character-identity` (retratos do personagem: avatar, faixas, classes e boas-vindas). Status de cada
item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre parênteses, o instrumento. T1 a T7
são os itens da §8 do `analyze/plan.md` e do "Verificar no `/test`" do `review/review.md`. Textos de tela aparecem
entre aspas, como o app mostrou.

Ambiente: `expo start --web --port 8091` (com watcher, para as mutações recarregarem), sessão `aci` do
`agent-browser` com perfil em disco temporário, um init script que bloqueia imagens pelo nome
(`hrpgBlockImg` no `localStorage`) e outro que amostra os primeiros quadros por `requestAnimationFrame`. O banco do
navegador foi lido e alterado pelo console (módulo `src/data/openDatabase.ts` do bundle de desenvolvimento): o tipo
de reset do perfil trocado direto na tabela `profiles` e o XP ajustado por uma linha fictícia `kind = 'week'` no
`xp_ledger`. O programa veio do questionário, começando em 12/11/2026.

Reteste da rodada 2 (depois da correção do D1): `CI=1 pnpm exec expo start --web --port 8091`, sem watcher, e
sessões novas do `agent-browser`, com o banco vazio. Sem mutação de código e sem alteração do banco pelo console. O
programa da contraprova veio do questionário respondido pela tela, começando em 13/11/2026.

- [x] ✅ **T1. Boas-vindas com a arte `welcome` de fundo e o rosto no topo** (navegador, reteste da rodada 2, en e pt-BR, 390 e 375)
  Na primeira passada este item falhou (D1): o quadro saía em 3:2, com 1266 × 844 em `left: -438`, e a tela mostrava
  queixo, capuz e mochila ampliados. Com a correção, as boas-vindas passam `ONBOARDING_SCENE_ASPECT_RATIO` ao
  `CelebrationBackdrop`. No reteste, o quadro do `Image` de `onboarding/welcome.webp` (941 × 1672) mediu
  474,75 × 844 em `left: -42.375px`, `top: 0px` a 390 × 844, em en e em pt-BR. A 375 × 667, 375,1875 × 667 em
  `left: -0.09375px`, `top: 0px`, nos dois idiomas. São os números do `sceneFrame.test.ts`. Nas quatro telas, o rosto,
  o cabelo e o céu do pôr do sol ficam no topo, acima do título, sob o véu leve, e a página não rola nem estoura de
  lado (`scrollWidth` e `scrollHeight` iguais à janela). A 390, o título fica entre 532 e 652 pt (en) e entre 550 e
  670 pt (pt-BR), e "Start" / "Começar" entre 724 e 768 pt e entre 742 e 786 pt. A 375, "Start" fica entre 547 e 591
  pt, "Começar" entre 565 e 609 pt, e a legenda termina em 635 pt nos dois idiomas. O seletor de idioma continua no
  canto de cima à direita (y de 16 a 44) e trocou o idioma nas duas direções.

- [x] ✅ **Contraprova: as outras telas de celebração continuam em 3:2** (navegador, reteste da rodada 2, en, 390 e 375)
  Dia completo (`DayCompleteView`), depois de concluir as duas quests do Dia 1 de um programa novo: o quadro da
  `extras/celebration.webp` (757 × 502) mediu 1266 × 844 em `left: -438px`, `top: 0px` a 390 × 844 e 1000,5 × 667 em
  `left: -312.75px`, `top: 0px` a 375 × 667, os mesmos números de antes da correção. A tela mostra o rosto de olhos
  fechados no topo, "Day complete" e os cards abaixo.

- [x] ✅ **T1. Boas-vindas: texto, seletor de idioma e nada recortado por cima** (navegador, en e pt-BR, 390 e 375)
  O eyebrow "66-DAY PROGRAM" / "PROGRAMA DE 66 DIAS", o título, o corpo, "Start" / "Começar" e a legenda ficam na
  faixa escura do véu, legíveis. O seletor de idioma continua no canto de cima à direita e troca o texto na hora. Não
  há figura recortada da folha nem céu de `morning_sunlight`: a única imagem da tela é `onboarding/welcome.webp`. No
  SE, a página tem 667 pt de altura e 375 de largura (sem rolagem e sem estouro lateral); "Começar" ocupa de 547 a 591
  pt e a legenda termina em 635 pt.

- [x] ✅ **T1. Primeiro quadro das boas-vindas no navegador** (navegador, init script de amostragem, 390)
  Em três recargas, o texto apareceu 2 ou 3 quadros antes do fundo: 1012 → 1056 ms, 1097 → 1131 ms e 829 → 863 ms
  (de 34 a 44 ms de tela escura com o texto). É o quadro vazio que a revisão previu (achado 🟢 do `CelebrationBackdrop`
  sem `defaultSource`). Fica como observação O1: o intervalo é curto e o fundo escuro com véu é o mesmo do fallback.
  No reteste, também em três recargas, o fundo entrou de 19 a 38 ms depois do texto (2 ou 3 quadros), e a imagem
  terminou de carregar até 68 ms depois do texto. A O1 continua igual.

- [x] ✅ **T1. Toque duplo em "Começar" abre a primeira pergunta uma vez** (navegador, en, 390)
  Um `dblclick` em "Start" levou a `/questions` com `history.length` passando de 3 para 4, uma navegação só. O
  `back` voltou direto para as boas-vindas.

- [x] ✅ **T2. Resultado como Iniciante com o retrato `starter`** (navegador, pt-BR, 390 e 375)
  Respondendo "Nenhum, ainda não me exercito" na B2, o card "TIPO DE RESET" mostra o retrato `extras/starter.webp`
  num círculo de 56 pt (raio 28) à esquerda e "Iniciante" ao lado, com a frase "Ele define o tom dos textos e ajusta a
  dose inicial." em 2 linhas. A imagem tem 93 × 93 pt deslocada em (−19, −2), o que bate com o recorte
  `{ x: 0.2, y: 0.02, size: 0.6 }`. A coluna de texto começa em x = 101 (16 de margem, 17 de padding, 56 do retrato e
  12 de gap) e tem 256 pt a 390 e 241 pt a 375, sem estouro lateral. É o sinal de pronto da spec.

- [x] ✅ **T2. Resultado como Desafiante com o retrato `challenger`** (navegador, en, 390 e 375)
  Refazendo o questionário com respostas que não batem em nenhuma regra anterior (vida indo bem, saúde e forma
  física, 2 ou 3 dias de exercício, falta de tempo, "I handle the basics, but I need structure", nota 7), o card
  mostra `extras/challenger.webp` no círculo de 56 pt e "RESET TYPE", "Challenger" e "It sets the tone of the texts
  and adjusts the starting dose." em 2 linhas, com a mesma geometria do caso anterior. O nome mais longo dos 16
  (pt-BR e en) é "Reconstrutor", com 153 pt na fonte do título (Unbounded 18 px), dentro dos 241 pt do SE.

- [x] ✅ **T3. Perfil com o retrato da faixa 1 e o selo da classe** (navegador, pt-BR e en, 390 e 375)
  No Nível 1, o anel de 96 pt mostra `extras/tier_1.webp` inteiro. Acima de "Nível 1", o selo tem o retrato
  `starter` num círculo de 24 pt (imagem de 40 pt em (−8, −1)) e "TIPO INICIANTE" / "STARTER TYPE" em
  JetBrains Mono 11 px, numa linha de 14 pt. A largura da página é igual à janela nos dois tamanhos.

- [x] ✅ **T3. Perfil nas 4 faixas** (navegador, XP pelo banco, pt-BR, 390 e 375)
  Com o total em 990 XP (Nível 4), o avatar é `tier_1`; em 1.025 (Nível 5), `tier_2`; em 3.274 (Nível 9), `tier_3`;
  em 7.070 (Nível 13), `tier_4`. Em todos, a imagem inteira no anel de 96 pt e o selo da classe acima do nível. A
  troca veio do XP real, sem editar o `ProfileHeader`.

- [x] ✅ **T4. "Subiu de nível" na faixa nova com o retrato dela** (navegador, en a 390 e pt-BR a 375)
  Total em 990 XP, concluir "Social media limit": a tela "LEVEL UP" / "Level 5" mostrou `extras/tier_2.webp` no anel
  dourado de 220 pt e "New tier: 2 of 4. Your character gets a new look.". Fechando com "Continue", o Perfil mostrou o
  avatar `tier_2`. Em pt-BR no SE, com o total em 3.239 e a conclusão de "Flexões": "SUBIU DE NÍVEL", "Nível 9",
  `tier_3` no anel de 220 pt e "Faixa nova: 3 de 4. O personagem muda de visual.", com "Continuar" entre 591 e 635 pt.
  É o sinal de pronto da spec.

- [x] ✅ **T5. As 8 classes no círculo, com o recorte provisório** (navegador, tipo trocado no banco, pt-BR e en, 375 e 390)
  Trocando `profiles.reset_type` e recarregando o Perfil, cada um dos 8 tipos mostrou o arquivo de mesmo nome no selo
  de 24 pt. Os rótulos ficaram numa linha no SE, o mais longo com 133 pt ("TIPO RECONSTRUTOR" e "TIPO DISCIPLINADO";
  em en, "DISCIPLINED TYPE" com 125 pt). Para ver o recorte em tamanho útil, montei os 8 círculos com a mesma conta do
  app (imagem de tamanho/0,6, deslocada em −0,2 e −0,02) a 56 e a 168 px. Em todos o rosto inteiro fica dentro do
  círculo. No `rebuilder`, ajoelhado, o rosto fica deslocado para a direita, mas inteiro, com olhos, nariz e boca
  visíveis; no `fighter` e no `striver`, o topo do cabelo sai do círculo. Nenhum rosto cortado, então não sugiro
  valor novo para `CLASS_PORTRAIT_CROP` (ACI-Q5). No resultado, o recorte a 56 pt foi medido com `starter` e
  `challenger`.

- [x] ✅ **T6a. Sem os retratos das faixas** (navegador, mutação em `scenes.ts`, pt-BR, 390)
  Com `tier_1` a `tier_4` em `null`, o Perfil mostrou `extras/avatar.webp` inteiro no anel de 96 pt. Com o total em
  999 e a conclusão de "Flexões", "Subiu de nível" mostrou o rosto sorrindo recortado de `character_sheet.webp` e só
  "Faixa nova: 2 de 4.", sem a segunda frase.

- [x] ✅ **T6b. Sem as faixas e sem `avatar`** (navegador, mutação em `scenes.ts`, pt-BR, 390)
  Com `avatar` também em `null`, o Perfil voltou ao rosto calmo da folha: `character_sheet.webp` com 492 pt
  (96/0,195), deslocado para x = −357, no anel de 96 pt.

- [x] ✅ **T6c. Sem os retratos das classes** (navegador, mutação em `scenes.ts`, pt-BR a 390 e en a 390)
  Com as 8 classes em `null`, o selo do Perfil ficou só com "TIPO INICIANTE", começando em x = 132, onde antes ficava
  o círculo, sem círculo vazio. O card do resultado (Desafiante, en) ficou com "RESET TYPE", "Challenger" e a frase
  alinhados em x = 33, como o card "PROGRAM FOCUS" acima, sem espaço reservado para o retrato.

- [x] ✅ **T6d. Sem a arte `welcome`** (navegador, mutação em `scenes.ts`, en, 390 e 375)
  Com `welcome` em `null` no `ONBOARDING_SCENES`, as boas-vindas ficaram sem nenhuma imagem, com o fundo escuro e o
  véu (um `linearGradient` na página), e o texto, o botão e o seletor legíveis nos dois tamanhos.

- [x] ✅ **Falha de carga das artes** (navegador, init script que bloqueia `welcome`, `tier_2`, `starter` e `challenger`, en, 390)
  Nas boas-vindas, a imagem sumiu depois do erro e ficou só o véu sobre o fundo escuro. No Perfil (Nível 5), o anel de
  96 pt e o círculo de 24 pt do selo ficaram lisos em `rgb(26, 22, 19)` (`surface`), sem imagem, com "STARTER TYPE"
  legível. É o comportamento previsto na §5.4 do plano para o `CroppedImage`; diferente do registro com `null`, a
  falha de carga deixa um círculo liso de 24 pt no selo.

- [x] ✅ **T7. Leitor de tela no navegador** (navegador, árvore de acessibilidade, pt-BR e en)
  Todos os retratos (resultado, Perfil, "Subiu de nível") e o fundo das boas-vindas ficam sob `aria-hidden="true"` e
  não aparecem na árvore. O selo vira um texto simples, sem papel, rótulo nem `tabindex` (não é focável no web), lido
  como "TIPO INICIANTE" / "STARTER TYPE" na árvore, por causa do `text-transform`, e como "Tipo Iniciante" / "Starter
  type" no nome do contêiner. O grupo do nível continua com o rótulo de antes, "Nível 1: 0 XP; o nível 2 começa em
  160" / "Level 1: 0 XP; level 2 starts at 160", e a chave `profile.level.a11y` não mudou.

- [x] ✅ **O teste do registro reprova se faltar o retrato de um tipo de reset** (unit, mutação)
  Com `seeker: null` em `EXTRA_ART`, `classArt.test.ts` falhou em "cada um dos 8 tipos de reset tem retrato no
  registro" com `expected [ 'seeker' ] to deeply equal []`. Com `tier_3: null`, o `scenes.test.ts` falhou em "as 4
  faixas de nível têm retrato ligado..." e em "todo arquivo presente está ligado no registro". Arquivo restaurado do
  backup, conferido com `cmp` e MD5.

- [x] ✅ **Textos nos dois idiomas** (unit e navegador)
  `profile.resetType` existe como "Tipo {{type}}" e "{{type}} type", e `welcome.figureA11y` saiu dos dois
  dicionários. A paridade passou no `pnpm test`, e o selo apareceu com os 8 nomes em pt-BR e 4 em en no navegador.

- [ ] 🔒 **Nitidez dos retratos a 3x** (iPhone, roteiro manual)
  O selo de 24 pt usa 72 px a 3x, o retrato do resultado 168 px, o avatar 288 px e "Subiu de nível" 660 px, de artes
  com cerca de 613 px. O último fica um pouco abaixo de 1:1. Só o aparelho mostra se fica borrado. ACI-P1.

- [ ] 🔒 **VoiceOver no Perfil, no resultado e nas boas-vindas** (iPhone, roteiro manual)
  Esperado: nenhum retrato anunciado, o selo lido como "Tipo Iniciante" e o grupo do nível com o rótulo de antes. No
  iOS a `View` do selo tem `accessible`, e o agrupamento real só aparece no VoiceOver. ACI-P1.

- [ ] 🔒 **Fundo das boas-vindas sob a ilha dinâmica e a barra de status** (iPhone, roteiro manual)
  O D1 foi corrigido e, no navegador, o rosto fica no topo desde y = 0. Só o aparelho mostra se a ilha dinâmica e a
  barra de status cobrem parte do cabelo ou do rosto. ACI-P1.
