# Critérios de Aceite (Checklist)

Feature `chapter-covers`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone). Entre
parênteses, o meio da verificação e onde foi conferido.

Ambiente: uma subida de `CI=1 pnpm web` na porta 8081 e uma sessão do `agent-browser`. O programa veio do questionário
completo no navegador, em en, começando hoje (quarta, 18/11/2026), com o contrato de 7 dias e sem lembretes. Os outros
dias saíram do relógio deslocado por um init script (`hrpgClockOffsetMs` no `localStorage`, com `reload`). Os casos sem
arte e com imagem quebrada foram simulados na memória da página, sem tocar em arquivo do app. Medidas em pt, pelo
`getBoundingClientRect` do DOM.

Resultado depois da rodada 2: 15 ✅, 0 ❌, 1 🔒. Na primeira rodada o T3 falhou (A1); o revisor mudou o foco das
capas 9 e 10 e a remedição passou.

- [x] ✅ **CH-R1 a CH-R4 e CH-G1. A semana N abre o capítulo N, de 1 a 10** (unit)
  `storyChapter` devolve o capítulo N para as semanas 1 a 10, e o 10 é o último (`LAST_STORY_CHAPTER`, igual ao
  `lastWeekNumber` de um programa de 66 dias). Semana fora da faixa cai no capítulo mais próximo: 0, -3 e `NaN` dão 1,
  11 dá 10 e 2,5 dá 2. Três testes novos ligam a regra ao `pendingReview`, que é de onde a tela tira a semana: no Dia
  1 + 7·N a revisão pendente abre o capítulo N (N de 1 a 9); no Dia 66 ainda é a 9, e no dia seguinte, a 10; e a
  primeira revisão do ciclo montado por `nextCycle` é a semana 1, capítulo 1, e não 11. Origem: spec `chapter-covers`
  (corte mínimo) e `PRODUCT-SPEC.md` § Montagem do plano. `src/engine/__tests__/chapters.test.ts`, 8 testes.

- [x] ✅ **T1. Abertura da revisão da semana 3 com a capa 3** (navegador, en e pt-BR, 390 × 844 e 375 × 667)
  No Dia 22 (relógio +21) a revisão abre sozinha com `chapter_3.webp` no alto, "CHAPTER 3 · WEEK 3 CLOSED" /
  "CAPÍTULO 3 · SEMANA 3 FECHOU" em laranja, o título "Breath" / "Respiro", a frase "Three weeks of groundwork. What
  took effort starts to feel lighter." / "Três semanas de base. O que era esforço começa a ficar leve.", os três
  tiles (Quests 4, 0%, Decisões 0), a explicação das notas abaixo dos tiles ("…They set the goals for week 4." /
  "…ajusta as metas da semana 4."), o botão, "Agora não" e a dica. Sem a capa de fundo: a página não tem outra imagem.

- [x] ✅ **T2. Capas em paisagem nunca ficam sob o texto, nos dois iPhones** (navegador, en e pt-BR)
  Medi as semanas 1, 3, 5 e 6, com carga nova em cada viewport. A 390 × 844 as capas saem inteiras: 358 × 209,9 (1 e
  3), 358 × 236 (5) e 358 × 185,2 (6), centradas no espaço livre, a 79 a 104 pt do topo do eyebrow. A 375 × 667 o
  espaço livre tem 217 pt, a capa ganha no máximo 185 pt (217 - 2 × 16) e a base dela fica exatamente 16 pt acima do
  eyebrow: 1, 3 e 5 com 343 × 185 (recorte de 8% da altura nas 1 e 3, de 18,2% na 5), e 6 inteira com 343 × 177,4. Em
  nenhum caso a página rola. A cabeça da raposa e o rosto do personagem ficam visíveis nas quatro. A estimativa de 143
  pt do handoff não se confirmou: a capa tem 185 pt no iPhone SE.

- [x] ✅ **T3. Capa em retrato mostra o rosto do personagem** (navegador, en, rodada 2)
  Na primeira rodada este critério falhou: com o foco em y 0,55 (capa 9) e 0,6 (capa 10), o iPhone SE mostrava só a
  faixa de 31% a 75% da altura da arte e o rosto saía do quadro (A1). O foco mudou para y 0,1 e 0,4, e a remedição deu
  a mesma janela que a conta do revisor. A 375 × 667, a capa 9 (343 × 185) mostra de 5,6% a 49,3% da arte: o rosto
  inteiro, dos olhos ao queixo, com só a ponta do cabelo cortada, e a raposa fora do quadro, no máximo as pontas das
  orelhas na borda de baixo. Isso é decisão registrada no `review.md` (rodada 2): no SE o rosto e a raposa não cabem
  juntos e o rosto ficou. A capa 10 (343 × 207) mostra de 20,4% a 69,3%: o rosto e a cabeça da raposa até o focinho.
  A 390 × 844 as duas têm 358 × 384 e mostram de 1,3% a 88,2% (9) e de 5,2% a 92,2% (10), com rosto e raposa
  inteiros, sem regressão. Nos quatro casos a base da capa fica 16 pt acima do eyebrow e a página não rola.

- [x] ✅ **Explicação das notas abaixo dos tiles, inclusive na última semana** (navegador, pt-BR 390 e 375)
  Com a capa, o corpo do `CelebrationScreen` passa a ser a frase do capítulo e a explicação desce para uma linha
  pequena e apagada depois dos tiles. Na semana 10 (relógio +66) ela usa `bodyLast`: "Duas notas por quest, as duas
  opcionais. É a última semana do programa." Nas outras semanas cita a semana seguinte (2, 4, 6, 7, 10).

- [x] ✅ **T4. Fim do ciclo com a capa 10 e "Capítulo 10 · Harmonia"** (navegador, pt-BR 390 e 375, en 390)
  Depois de confirmar a revisão da semana 10, a tela `cycle-end` abre com `chapter_10.webp` de 240 pt de altura
  (`heroMinHeight` = 272), eyebrow "CAPÍTULO 10 · HARMONIA" / "CHAPTER 10 · HARMONY" na cor `#D9A43F` (dourado), e o
  resto como antes: "Não é a linha de chegada", o corpo, os tiles Nível, Feitas e Formados, o card do compromisso, a
  lista das quatro quests que seguem e os três botões. A tela rola até o fim nos dois tamanhos (302 pt a 390, 523 pt a
  375), e os botões ficam inteiros dentro da tela no fim da rolagem. O rosto e a raposa aparecem com 240 pt. Na
  rodada 2, com o foco da capa 10 em y 0,4, a janela de 240 pt com 343 de largura vai de 17,3% a 74% da arte e mostra o
  rosto e a cabeça da raposa inteiros, com 16 pt até o eyebrow, a 390 e a 375 (en).

- [x] ✅ **T5. "Começar o próximo ciclo" abre o contrato com o epílogo** (navegador, en 390, pt-BR 390 e 375)
  O botão leva a `/contract?from=cycle`. No topo, `chapter_epilogue.webp` com 240 pt (recortada pelo foco), o rótulo
  "EPILOGUE" / "EPÍLOGO" em laranja e caixa alta, a frase "A new cycle starts where you left off: the goals you reached
  come with you." / "Um ciclo novo começa de onde você parou: as metas que você atingiu seguem com você.", e depois o
  contrato com o prazo do ciclo novo (29/03/2027). Os dois rótulos em caixa alta não ficam colados: "EPÍLOGO" em y 300,
  a frase entre os dois e "ÚLTIMO PASSO" em y 382. Assinar leva à tela de lembretes e de lá à Hoje, no Dia 1 do ciclo 2,
  o mesmo caminho do primeiro contrato (`routeAfterContract`).

- [x] ✅ **T6. Contrato sem epílogo fora do ciclo seguinte** (navegador, en 390 e pt-BR 375)
  O contrato do primeiro onboarding (`/contract`, sem parâmetro) não tem imagem nem "Epilogue". No web, um `reload` em
  `/contract?from=cycle` mantém a query e o epílogo, porque a URL guarda o parâmetro. Abrir `/contract` sem a query
  mostra o contrato sem epílogo, e abrir `/` passa pela rota de entrada e cai em `/contract` sem epílogo, que é o que
  acontece no iPhone ao reabrir o app com o contrato pendente.

- [x] ✅ **T7. Ciclo 2, semana 1, abre o capítulo 1** (navegador, pt-BR 375; unit)
  Com o contrato do ciclo 2 assinado e o relógio 7 dias depois, a revisão abre com `chapter_1.webp`, "CAPÍTULO 1 ·
  SEMANA 1 FECHOU" e "Despertar". O teste novo de CH-R4 prova o mesmo no motor.

- [x] ✅ **T8. Sem as capas, cada tela volta ao que era** (navegador, pt-BR 390 e 375)
  Com as 11 entradas de `CHAPTER_ART` trocadas por `null` na memória da página: a abertura da revisão volta a
  `companion_notebook.webp` de fundo, "SEMANA 3 FECHOU", "Hora da revisão" e a explicação como corpo, sem a linha
  repetida abaixo dos tiles; o fim do ciclo volta a `cycle_end.webp`, "DIA 66 · CICLO COMPLETO" e herói de 160 pt; o
  contrato com `?from=cycle` perde a capa e o rótulo e começa em "ÚLTIMO PASSO". Um `reload` desfaz a troca.

- [x] ✅ **Imagem que falha ao carregar deixa a superfície lisa no mesmo lugar** (navegador, pt-BR 390)
  Na revisão da semana 7, troquei a fonte da capa por uma URL que não existe. O `<img>` saiu da página e ficou o quadro
  com `rgb(26, 22, 19)` e cantos arredondados, com o mesmo tamanho de antes (358 × 185,2) e na mesma posição. O eyebrow
  continuou em y 416, sem subir.

- [x] ✅ **T9. Trocar o idioma no contrato com o epílogo** (navegador, 390)
  Pelo seletor do topo, de en para pt-BR: "EPILOGUE" vira "EPÍLOGO", a frase troca junto, a capa continua (240 pt) e a
  URL segue com `?from=cycle`.

- [x] ✅ **Textos dos capítulos nos dois idiomas** (unit)
  As 24 chaves novas existem em pt-BR e en (`parity.test.ts`), e `chapterTexts.test.ts` fixa títulos, frases e os
  eyebrows montados. O typecheck também cobra, porque o `en.ts` é tipado pelo `pt-BR.ts`.

- [x] ✅ **Registro das capas** (unit)
  `scenes.test.ts`, `sceneImports.test.ts` e `chapterArt.test.ts`: as 11 capas ligadas, cada entrada aponta para o
  arquivo do mesmo nome, nenhuma passa de 100 000 bytes, capas 1 a 8 em paisagem e 9, 10 e epílogo em retrato, foco
  entre 0 e 1, e `chapterCoverOrNull` devolve `null` sem a arte.

- [x] ✅ **Programa em andamento e dados intactos** (diff, unit)
  O diff não toca em `src/data` nem em migration, e as fixtures `life-reset-run-1/2` não mudaram. O capítulo sai do
  `pending.weekNumber`, que já existia. `pnpm gates` verde no fim: 104 arquivos e 2383 testes.

- [ ] 🔒 **No iPhone: `Image` nativo, recorte real e VoiceOver** (manual)
  No Expo Go a capa é desenhada pelo `Image` nativo. Falta conferir a nitidez, o recorte com a largura real (sem a
  barra de rolagem do navegador) e a ordem de leitura: a capa ignorada, depois eyebrow, título e frase; no contrato,
  "Epílogo" e a frase antes do título. Roteiro no `report.md`.
