# Critérios de Aceite (Checklist)

Feature `illustrations` (F8, Ilustrações, modo degradado). Status de cada item: ✅ verificado e correto, ❌ falha,
🔒 não verificado (só no iPhone). Entre parênteses, o instrumento usado. T1 a T16 são os critérios da §10.0 do
`analyze/plan.md`; E1 a E6 vêm da lista "Verificar no `/test`" do `review/review.md` (V3, V4) e de casos que a
passada acrescentou; I1 a I9 são o roteiro manual do iPhone (P13). Textos de tela aparecem entre aspas, como o app
mostrou.

Servidor `pnpm web` sem `CI=1` (o Metro recarregou cada edição do registro), sessão `f8` do `agent-browser` em
390 × 844 e 375 × 667, en e pt-BR. Imagens de teste: PNG branco liso gerado por um script Node local (1200 × 480 para
o card, 1080 × 1920 para a tela), em `assets/illustrations/__qa__/`, que o `.gitignore` descarta. Ligadas no registro:
`water` e `balanced_meal` ao card, `questionnaire` e `health` à tela. O programa foi criado pelo questionário; como
a troca da revisão só oferece quests do mesmo pilar, `balanced_meal` entrou pelo console (`quests_state` e o item na
semana 1), e as datas foram recuadas 2 dias para haver dia fechado. O contraste foi calculado com a fórmula WCAG
sobre os pixels do screenshot (DPR 1), atrás de cada texto.

- [x] ✅ **T1. Hoje sem imagem** (navegador, en, 390)
  Com o registro como entregue, a Hoje não tem `<img>`, `radialGradient` nem `linearGradient`, e o `scrollWidth` é
  390. Cada card mede 343 de largura, com `padding` 16 px, fundo `rgb(26, 22, 19)`, `overflow: visible`, nome em
  18/24 px creme no topo (17 px abaixo da borda) e botões "Complete"/"Skip" de 151 × 44. O screenshot bate com o
  `f3-today-quests-en-390.png` na ordem dos textos, nas cores e nas ações; as diferenças são dados do dia (Dia 3,
  quests) e o texto de rampa da F4.

- [x] ✅ **T2. Onboarding sem imagem** (navegador, en, 390)
  As 5 rotas (`/questions`, `/health`, `/result`, `/if-then`, `/plan-review`) ficaram sem `<img>` visível e sem
  gradiente, com `scrollWidth` 390. O único `aria-hidden` visto no `/health` era a tela anterior da pilha, com
  `display: none`. Rodapé e rolagem como antes; o resultado a 375 bate com o `f2-resultado-se-en-375.png` na parte
  de cima.

- [x] ✅ **T3. Ícones no resultado** (navegador, en e pt-BR, 390 e 375)
  As 7 linhas de pilar têm um `<svg>` de 20 × 20 à esquerda do nome, com formas diferentes (Corpo `rect+rect+path`,
  Mente 4 `path`, Sono 1 `path`, Alimentação 2 `path`, Garra 1 `path`, Relações `circle+circle`, Propósito
  `path+circle`). O do foco tem traço `#D9A43F` (Drive na primeira passada, Corpo no questionário refeito) e os outros
  `#A39A8C`. Todos ficam dentro de `aria-hidden`; a árvore de acessibilidade continua com "progressbar "Body: 40 of
  100"" e assim por diante, sem nó novo.

- [x] ✅ **T4. Ícones no Insight** (navegador, en e pt-BR, 390 e 375)
  Em "Conclusão por pilar", cada linha tem ícone (Garra em `#D9A43F`, os outros em `#A39A8C`) e o rótulo começa em
  61 px. A lista por semana ("Semana 1 · em andamento", "0% · 0 de 8") não tem ícone e o rótulo começa em 33 px, como
  na F5. Com o programa no Dia 1 (datas adiantadas 2 dias e depois devolvidas), os dois cards mostram "As taxas
  aparecem depois do primeiro dia do programa." sem ícone.

- [x] ✅ **T5. Card com imagem** (navegador, en e pt-BR, 390 e 375)
  A faixa mede 341 × 136,4 a 390 e 326 × 130,4 a 375: proporção 2,500 nos quatro casos (idioma × largura), a 1 px da
  borda do card. O nome fica no véu da base da faixa, sobre `rgb(60, 57, 54)`, com contraste de 9,10:1 contra
  `#EEE4D1`. Frase, meta, rótulos e ações ficam abaixo, no fundo opaco do card. "Concluir" em "Refeição com proteína
  e vegetais" respondeu no primeiro clique (XP 0 → 35, "Feitas (1)") e "Desfazer" (294 × 44) devolveu tudo.

- [x] ✅ **T6. Nome longo** (navegador, en e pt-BR, 390, 375, 240 e 200)
  "Refeição com proteína e vegetais" e "Meal with protein and vegetables" quebram em 2 linhas a 390 e a 375, as duas
  dentro do véu (contraste 9,10:1 na linha de cima). Nessas larguras o nome cabe na altura mínima da faixa, então ela
  não precisa crescer. Para provar o crescimento, estreitei a tela: a 240 o nome ocupa 3 linhas e a faixa vai a 104
  (mínimo 76,4); a 200 são 5 linhas e a faixa vai a 152 (mínimo 60,4). A imagem acompanha a altura e nenhum texto é
  cortado.

- [x] ✅ **T7. Tela com imagem** (navegador, en e pt-BR, 390, 375 × 667 e 375 × 300)
  Na `/health` com a imagem branca, o fundo ocupa a tela inteira (390 × 844, 375 × 667) atrás do conteúdo. Título e
  introdução ficam com 10,61:1 no pior pixel e o rótulo cinza "In this version, health data is simulated." / "Nesta
  versão, os dados de saúde são simulados." com 4,81:1. A tela não rola a 375 × 667; a 375 × 300 o `ScrollView` rolou
  123 px e o fundo ficou em `top: 0`, fora do `ScrollView`. O rodapé tem `rgb(12, 10, 8)` em todo pixel amostrado,
  por cima da imagem. "Continue" respondeu e abriu o `/result`.

- [x] ✅ **T8. Falha ao carregar** (navegador, en, 390)
  Com `water: { uri: "/qa-missing-scene.webp" }`, a requisição saiu (HTML com status 200, a imagem não decodifica) e
  o card de "Drink water" voltou a 343 × 222, `overflow: visible`, sem `<img>` nem `<svg>`, nome a 17 px do topo:
  as mesmas medidas do T1. Nenhum texto de erro na tela e nenhum erro no log do Metro. O card da refeição, ainda
  ligado, seguiu com a faixa.

- [x] ✅ **T9. Guardas do registro** (Vitest)
  Com o registro original: `quests/water.png` (cópia de `assets/icon.png`, 393 493 B) reprova "todo arquivo presente
  tem nome de quest do catálogo e extensão .webp" citando `quests/water.png`; `watr.webp` reprova o mesmo teste
  citando `quests/watr.webp`; `water.webp` reprova "todo arquivo presente está ligado no registro" com "arquivo
  presente, mas a entrada no registro continua null". O de peso também falhou nos três, porque o arquivo tem 393 KB.
  Apagado o arquivo, 7 passed.

- [x] ✅ **T10. Limite de peso** (Vitest)
  `water.webp` de 120 000 B, ligado no registro por `import`: só "todo arquivo presente respeita o limite de bytes"
  falha, com "quests/water.webp: 120000 B, limite 100 KB". Com 100 000 B exatos, 7 passed (o limite é inclusivo).
  Ligado sem arquivo, "toda entrada ligada no registro tem o arquivo na pasta" falha citando `quests/water.webp`.
  Registro restaurado da cópia e conferido com `cmp`.

- [x] ✅ **T11. Idiomas** (navegador)
  Em pt-BR e en, os nomes sobre a faixa ("Beber água", "Refeição com proteína e vegetais", "Drink water", "Meal with
  protein and vegetables") e os nomes de pilar ao lado dos ícones ("Corpo", "Garra", "Relações", "Body", "Drive",
  "Connection") vêm traduzidos. Nenhuma chave crua no texto do resultado (busca por `a.b.c` no `innerText`).

- [x] ✅ **T12. Telas pequenas** (navegador, 375 × 667)
  `scrollWidth` 375 na Hoje com a faixa, no resultado com os ícones, no Insight e nas telas com fundo. Os rótulos de
  pilar no Insight não ficam cortados (`scrollWidth` igual a `clientWidth`) e as linhas do resultado terminam em 327
  px.

- [x] ✅ **T13. Acessibilidade** (navegador)
  A camada de imagem e vinheta do card e o fundo da tela ficam dentro de `aria-hidden="true"`; o nome da quest segue
  como texto na árvore. Com a faixa, todos os botões do card medem 44 de altura (151 × 44 a 390, 143 × 44 a 375,
  "Desfazer" 294 × 44). O `elementFromPoint` no centro de um checkbox do questionário com fundo devolve o próprio
  checkbox, e o clique marca e desmarca "Café da manhã".

- [x] ✅ **T14. Gates** (terminal)
  `pnpm test`: 40 arquivos e 981 testes verdes, no início e depois da limpeza (974 da F7 mais os 7 de
  `scenes.test.ts`). `pnpm exec vitest run src/features/illustrations`: 7 passed. `pnpm typecheck` sem erro e
  `pnpm check` com "Checked 296 files in 89ms. No fixes applied.".

- [x] ✅ **T15. Limpeza** (terminal)
  `cmp` do `scenes.ts` com a cópia em `/tmp` sem diferença; `assets/illustrations/__qa__/` apagada; `quests/`,
  `onboarding/` e `reference/` só com `.gitkeep`. `git status --porcelain -uall assets/` mostra só `assets/README.md`
  e os três `.gitkeep`, e nenhum `.png`/`.webp` novo fora de `docs/features/**/test/e2e/` (ignorada).

- [x] ✅ **T16. README** (script)
  Um teste temporário (apagado depois) comparou o `QUEST_CATALOG` com o `assets/README.md`: os 32 ids aparecem como
  `quests/<id>.webp`, cada um numa linha de tabela com a cena. As 4 telas têm linha com caminho, rota e cena; o
  avatar tem proporção, tamanho e caminho. A busca por "Life Reset", "in the style of", estúdios e artistas conhecidos
  achou só a regra do próprio README que proíbe citá-los.

- [x] ✅ **E1. Fundo do questionário ao trocar de pergunta** (navegador, en, 390)
  Um amostrador por `requestAnimationFrame` acompanhou três trocas de pergunta com `questionnaire` ligado. A imagem
  remonta a cada pergunta (o nó `<img>` muda) e, no web, ficou 1 quadro sem fundo em duas trocas (14 ms e 10 ms) e
  nenhum na terceira. Fica como risco para quando a imagem real chegar; a percepção no iPhone é o I8.

- [x] ✅ **E2. Lista por semana igual à da F5** (navegador)
  A diferença do `RateList.tsx` para o checkpoint da F7 é o `View` em volta do rótulo. A 230 px, com "Semana 1 · em
  andamento" cortado com reticências, a estrutura nova e a antiga (o `View` trocado pelo rótulo direto no DOM) mediram
  igual: rótulo 96 px, cortado, cabeçalho 42 px. Visualmente o card bate com o `f5-insight-taxas-ptbr-390.png`.

- [x] ✅ **E3. Card concluído com faixa** (navegador, pt-BR, 375)
  Na aba "Feitas", o card de "Refeição com proteína e vegetais" mantém a faixa a 2,500, mostra "Feita" e o botão
  "Desfazer" de 294 × 44.

- [x] ✅ **E4. Guardas na pasta do onboarding** (Vitest)
  `onboarding/health.webp` de 260 000 B sem ligar falha em "está ligado no registro" e no limite ("limite 250 KB");
  `onboarding/intro.webp` falha no teste de nome citando `onboarding/intro.webp`. Um `.DS_Store` em `quests/` não
  reprova nada.

- [x] ✅ **E5. Sem aviso no log** (navegador)
  O log do Metro ficou sem `error`, `warn`, `TransformError` ou "does not recognize" durante toda a passada, e o
  console do navegador não mostrou erro.

- [x] ✅ **E6. Imagem de teste fora do versionamento** (terminal)
  `git check-ignore` confirmou que `assets/illustrations/__qa__/white-card.png` cai na linha 51 do `.gitignore`
  enquanto existia.

- [ ] 🔒 **I1. WebP no Expo Go** (iPhone)
  Uma cena `.webp` real ligada no registro aparece no card e no fundo pelo `Image` do React Native no Expo Go. Só dá
  para conferir com a imagem gerada na P13.

- [ ] 🔒 **I2. Gradientes nativos** (iPhone)
  O `LinearGradient` do véu e o `RadialGradient` da vinheta do `react-native-svg` desenham no iOS como no web, sem
  faixa de cor nem borda dura.

- [ ] 🔒 **I3. Rolagem com 7 imagens** (iPhone)
  A Hoje com 7 cards ilustrados rola sem engasgo e sem o app ser encerrado por memória.

- [ ] 🔒 **I4. Nitidez** (iPhone)
  A cena de 1200 px fica nítida na largura do card numa tela 3x.

- [ ] 🔒 **I5. Leitura no iPhone SE** (iPhone)
  O nome da quest sobre a cena se lê no iPhone SE sob luz do dia (sinal de pronto da spec).

- [ ] 🔒 **I6. Faixa no primeiro quadro** (iPhone)
  A faixa nasce sem altura mínima e ganha a altura depois do primeiro `onLayout`; no iPhone, o salto não aparece ao
  abrir a Hoje.

- [ ] 🔒 **I7. Fundo sob a barra de status** (iPhone)
  O fundo da tela do onboarding cobre a área da barra de status (o `SafeAreaView` aplica padding e o fundo é
  absoluto).

- [ ] 🔒 **I8. Piscada do fundo entre perguntas** (iPhone)
  Com a imagem do questionário ligada, trocar de pergunta não deixa o fundo sumir de forma perceptível. No web foram
  até 14 ms (E1); no iPhone a remontagem do `Image` pode levar mais.

- [ ] 🔒 **I9. Carga pela rede local** (iPhone)
  As imagens chegam pelo Metro na rede local sem atraso perceptível ao abrir a Hoje e o onboarding.
