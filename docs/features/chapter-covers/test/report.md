# Teste: capítulos da revisão semanal (`chapter-covers`)

Branch `guilhermebittelbrunn/process-cycle` (não é `main`), rodada autônoma do `/cycle`. Critérios com status em
[`criterios-aceite.md`](criterios-aceite.md).

Resultado: 14 ✅, 1 ❌, 1 🔒. A falha é de enquadramento (A1): no iPhone SE as capas em retrato do capítulo 9 e do 10
cortam o rosto do personagem na abertura da revisão. O texto nunca fica por cima da capa, em nenhum dos dois tamanhos.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | 104 arquivos, 2380 testes passando |
| `pnpm exec vitest run src/engine/__tests__/chapters.test.ts --reporter=verbose` | 8 testes passando (5 antigos e 3 novos) |
| `pnpm gates` (fim) | Biome com 522 arquivos, sem correção; `tsc --noEmit` sem erro; 104 arquivos, 2383 testes passando |

Testes criados, no `src/engine/__tests__/chapters.test.ts`, bloco "capítulo da revisão pendente":

- "CH-R1: no Dia 1 + 7·N a revisão pendente abre o capítulo N", com `pendingReview` nas semanas 1 a 9;
- "CH-R3: a revisão que fecha os 66 dias, no dia seguinte ao Dia 66, abre o capítulo 10": o Dia 66 ainda dá 9, o
  Dia 67 dá 10;
- "CH-R4: a primeira revisão do ciclo seguinte abre o capítulo 1, não o 11", com o programa montado por `nextCycle`.

Os três ligam a regra ao `pendingReview`, que é de onde a tela tira a semana. O CH-R4 antigo só repetia o CH-R1; o novo
fecha a lacuna sem depender de composição.

Sem teste unitário, como toda tela na v1: o herói com a capa, o fallback de cada tela e a superfície lisa quando a
imagem falha. Os três foram medidos no navegador.

## Verificar no `/test` (lista do `review.md`)

| Item | Veredito |
|------|----------|
| 1. T1, semana 3 | Confirmado em en e pt-BR, a 390 e a 375. Textos exatos no critério T1 |
| 2. T2/T3, respiro de 16 pt e altura da capa no SE | Respiro confirmado: a 375 × 667 a base da capa fica 16 pt acima do eyebrow. A altura de cerca de 143 pt do handoff foi derrubada: o espaço livre tem 217 pt e a capa, 185 (o plano estimava 175). A raposa aparece nas semanas 1, 5, 6 e 9. O rosto some na 9 e na 10 no SE (A1) |
| 3. T4, semana 10 e fim do ciclo | Confirmado: `bodyLast` na abertura; fim do ciclo com capa de 240 pt, "CAPÍTULO 10 · HARMONIA" em `#D9A43F`, resto igual, rolagem até o fim |
| 4. T5, epílogo | Confirmado. "EPÍLOGO" em y 300 e "ÚLTIMO PASSO" em y 382, com a frase entre os dois. Assinar leva aos lembretes e depois à Hoje (o mesmo caminho do primeiro contrato) |
| 5. T6 e `reload` | No web o `reload` mantém `?from=cycle` e o epílogo. `/contract` sem query e `/` (rota de entrada) mostram o contrato sem epílogo |
| 6. T7, ciclo 2 | Confirmado: capítulo 1, "Despertar" |
| 7. T8, sem capas | Confirmado nas três telas |
| 8. T9, idioma no contrato | Confirmado: rótulo e frase trocam, capa e query ficam |
| 9. Imagem quebrada | Confirmado: superfície lisa de 358 × 185,2 no mesmo lugar, eyebrow parado em y 416 |
| 10. iPhone | Continua 🔒 (roteiro abaixo) |

## Percurso no navegador

Programa criado pelo questionário completo em en, começando "hoje" (18/11/2026), com o contrato de 7 dias e sem
lembretes. As quests foram água, redes sociais, acordar no horário e alongamento. Nenhuma conclusão foi marcada. Os
outros dias vieram do relógio deslocado pelo init script (`hrpgClockOffsetMs` no `localStorage`, com `reload`). Como
nenhuma revisão foi salva até a semana 10, cada salto de relógio abriu a revisão da última semana fechada.

### Medidas da abertura da revisão (carga nova em cada viewport)

| Semana | Capa | 390 × 844 | 375 × 667 |
|--------|------|-----------|-----------|
| 1 | 580 × 340 | 358 × 209,9, inteira, a 92 pt do eyebrow | 343 × 185, recorte de 8%, 16 pt |
| 3 | 580 × 340 | 358 × 209,9, inteira, 92 pt | 343 × 185, recorte de 8%, 16 pt |
| 5 | 455 × 300 | 358 × 236, inteira, 79 pt | 343 × 185, recorte de 18,2%, 16 pt |
| 6 | 580 × 300 | 358 × 185,2, inteira, 104 pt | 343 × 177,4, inteira, 19,8 pt |
| 9 | 470 × 580 | 358 × 384, recorte de 13,1%, 16 pt | 343 × 185, recorte de 56,3%, 16 pt |
| 10 | 470 × 580 | 358 × 384, recorte de 13,1%, 16 pt | 343 × 207, recorte de 51,1%, 16 pt |

Nenhuma dessas telas rola. O eyebrow fica em y 394 a 390 (y 416 na semana 9, cuja frase cabe numa linha) e em y 217 a
375.

### Outras telas

| Estado | Relógio | Tela, tamanho e idioma | Observado |
|--------|---------|------------------------|-----------|
| Primeiro contrato | 0 | en 390 | Sem imagem e sem "Epilogue"; prazo 22/01/2027 |
| Fim do ciclo | +66, revisão 10 salva | pt-BR 390 e 375, en 390 | Capa 10 com 240 pt; a tela rola 302 pt (390) e 523 pt (375) |
| Contrato do ciclo 2 | +66 | en 390, pt-BR 390 e 375 | Epílogo com 240 pt, rótulo, frase, contrato até 29/03/2027 |
| Ciclo 2, Dia 8 | +73 | pt-BR 375 | Revisão da semana 1 com o capítulo 1 |

O idioma foi trocado de en para pt-BR pela bandeira dos Ajustes e, no contrato, pelo seletor do topo. Para comparar o
fim do ciclo em en sem sair da tela, usei `changeLanguage` do i18next na memória da página.

### Como cheguei a cada estado

- **Sem arte.** As 11 entradas de `CHAPTER_ART` trocadas por `null` pelo registro de módulos do Metro, seguido de uma
  troca de idioma de ida e volta para a tela renderizar de novo. Um `reload` desfaz a troca.
- **Imagem quebrada.** O bloqueio de rede do `agent-browser` não pegou a URL da capa, que já estava em cache (o pedido
  voltou 200). Troquei então a fonte de `chapter_7` por uma URL inexistente na memória da página, o que passa pelo
  `onError` do `<img>` e pelo `onFailed` do `SceneImage`.
- Nenhum arquivo do app foi alterado para produzir esses estados.

### Contra o protótipo

O artboard `ReviewIntro.dc.html` tem eyebrow, título, corpo, tiles, botão, "Depois" e dica. Com a capa, o título e o
corpo passam a ser os do capítulo e a explicação desce para baixo dos tiles, como o plano decidiu (D2). A ordem do
resto não muda. Não há artboard de capítulo nem de epílogo.

## Achados

| Id | Severidade | O que | Repro |
|----|------------|-------|-------|
| A1 (T3) | Média, decisão | No iPhone SE, a abertura das semanas 9 e 10 corta o rosto do personagem. A capa fica com 185 e 207 pt e mostra só a faixa de cerca de 31% a 75% da altura da arte; a raposa aparece inteira, mas da 9 sobram braço e relógio, e da 10, o queixo. A 390 × 844 e no fim do ciclo (240 pt) o rosto aparece | Relógio +63 ou +66, `reload`, viewport 375 × 667 |
| O1 | Baixa, web | Ao redimensionar a janela de 390 × 844 para 375 × 667 com a revisão aberta, a capa não encolhe: o herói continua com a altura do conteúdo, a página passa a rolar 7 pt e a folga até o eyebrow fica menor. Com carga nova a 375 a medida sai certa. No iPhone em retrato a tela não muda de tamanho; uma troca de tamanho de fonte com o app aberto talvez faça o mesmo | Revisão aberta a 390 × 844, `set viewport 375 667` sem `reload` |
| O2 | Informativo | Assinar o contrato do ciclo novo leva à tela de lembretes antes da Hoje. É o caminho de sempre (`routeAfterContract`), não muda com a feature; o T5 do plano dizia "leva à Hoje" | Assinar o contrato com os lembretes desligados |

Hipótese para A1: a causa é o foco em `CHAPTER_ART_FOCUS` (`chapter_9` com y 0,55 e `chapter_10` com y 0,6), escolhido
para manter a raposa. No SE cabe menos da metade da altura da arte, e o rosto fica entre 5% e 30% dela. Não é bug de
layout: o recorte segue o foco como o plano pediu.

Opções, com a minha recomendação primeiro:

1. Baixar o foco y da `chapter_10` para cerca de 0,3, o que mostra rosto e raposa no SE pela conta acima, e aceitar a
   `chapter_9` como está (com 185 pt não cabem os dois inteiros). Muda só a tabela de foco.
2. Baixar o foco das duas para cerca de 0,2 a 0,3 e aceitar a raposa cortada na 9.
3. Aceitar como está e reescrever o T3 para "raposa à vista no SE".

## Roteiro manual no iPhone

1. Abrir o app no Expo Go com um programa em andamento. Na próxima revisão semanal, conferir a capa do capítulo no alto,
   inteira ou recortada sem borda estranha, com os cantos arredondados, e 16 pt de folga até o rótulo laranja.
2. Na revisão da semana 9 ou 10 (num iPhone pequeno), olhar se o rosto do personagem faz falta (A1).
3. Ligar o VoiceOver na abertura da revisão. Ele deve pular a capa e ler o rótulo ("Capítulo N · semana N fechou"), o
   título como cabeçalho e a frase.
4. No Dia 66, depois da última revisão, conferir a capa do capítulo 10 no fim do ciclo e o rótulo dourado.
5. Tocar "Começar o próximo ciclo": o contrato deve abrir com a capa do epílogo, "EPÍLOGO" e a frase. Com o VoiceOver,
   "Epílogo" e a frase vêm antes do título do contrato. Fechar e reabrir o app nesse ponto deve mostrar o contrato
   sem o epílogo.

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Revisão da semana 3 nos dois idiomas e dois tamanhos; semanas 1, 5, 6 e 9 em en; semana 10 em pt-BR; fim do ciclo nos dois; contrato com epílogo nos dois |
| iPhone SE × padrão | Todas as telas do diff a 390 × 844 e 375 × 667 |
| Primeiro uso × programa em andamento | Primeiro contrato no Dia 1; revisões das semanas 1 a 10 do mesmo programa; ciclo 2 |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador. A 375 a página rola no fim do ciclo e no contrato, e a barra de rolagem do Chrome tira 15 pt de largura (capa de 328 em vez de 343). No iPhone a barra não ocupa espaço |

## Ambiente

- A 8081 estava livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` e anotei os PIDs 67518 (`pnpm web`),
  67524 (`pnpm`) e 67536 (`expo start --web --port 8081`). No fim matei os três pelo PID; `ps` não achou nenhum e o
  `lsof` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessão `ccqa` do `agent-browser`, com perfil em disco e o init script do relógio, fechada no fim (não aparece mais
  em `session list`). A sessão `gestao`, que já existia, não foi tocada.
- Init script, scripts de medição e perfil em `/tmp/cc-qa`, fora do repositório, apagados no fim.
- Screenshots `01-…` a `27-…` em `test/e2e/`, descartados pelo `.gitignore`. O que eles mostram está descrito acima.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| CH-R4 só repetia o CH-R1 | Fechada: teste novo com `nextCycle` e `pendingReview` |
| As três telas sem capa só cobertas no nível das funções | Fechada no navegador (T8). Continua sem teste de tela, como toda tela na v1 |
| `ChapterCover` sem teste de componente | Fora de escopo, mesmo motivo. A superfície lisa e a altura foram medidas no navegador |
| Toque repetido em "Começar a revisão" | Não refeito: a feature não muda o `REPEAT_PRESS_GUARD_MS` nem o `start()` |
| VoiceOver, `Image` nativo e recorte real | Aberta, 🔒 |

## Estado alterado

- Arquivo alterado no working tree: `src/engine/__tests__/chapters.test.ts` (3 testes e os imports). Além dele, só
  esta pasta `test/` e a linha `test` do `STATE.md`. O índice do git não foi tocado.
- Banco do navegador da sessão `ccqa`, apagado com o perfil: um programa do questionário começando em 18/11/2026 com
  contrato de 7 dias, a revisão da semana 10 salva e o ciclo 2 com contrato de 7 dias assinado. Nenhum dado de saúde
  real foi lido ou copiado.

## Rodada 2

Remedição do A1 depois da mudança do revisor em `src/features/illustrations/chapterArt.ts:64-66`: `chapter_9` com foco
y 0,1 (era 0,55) e `chapter_10` com y 0,4 (era 0,6). Nenhum outro arquivo do app mudou.

Resultado: T3 passa a ✅. Total do `criterios-aceite.md`: 15 ✅, 0 ❌, 1 🔒.

### Cobertura

`pnpm test`: 104 arquivos, 2383 testes passando.

### Medidas

Programa novo pelo questionário em en, começando em 18/11/2026, e o mesmo init script do relógio. A janela é a faixa da
altura da arte que fica dentro do quadro da capa, medida pelo DOM (topo e base do quadro contra o `<img>`).

| Tela | Viewport | Quadro | Janela medida | O que aparece |
|------|----------|--------|---------------|---------------|
| Revisão, semana 9 (+63) | 375 × 667 | 343 × 185 | 0,056 a 0,493 | Rosto inteiro, dos olhos ao queixo, com a ponta do cabelo cortada; a raposa fica fora, no máximo as pontas das orelhas na borda de baixo |
| Revisão, semana 10 (+66) | 375 × 667 | 343 × 207 | 0,204 a 0,693 | Rosto inteiro e a cabeça da raposa até o focinho |
| Revisão, semana 9 | 390 × 844 | 358 × 384 | 0,013 a 0,882 | Rosto e raposa inteiros |
| Revisão, semana 10 | 390 × 844 | 358 × 384 | 0,052 a 0,922 | Rosto e raposa inteiros |
| Fim do ciclo | 390 × 844 | 343 × 240 | 0,173 a 0,740 | Rosto e cabeça da raposa inteiros |
| Fim do ciclo | 375 × 667 | 328 × 240 | 0,163 a 0,756 | Rosto e cabeça da raposa inteiros |

As quatro janelas da revisão batem com a conta do `review.md` (rodada 2) até a terceira casa. No fim do ciclo a tela
rola, e a barra de rolagem do Chrome tira 15 pt de largura: o quadro fica com 343 a 390 e 328 a 375, contra 358 e 343
no iPhone. A 343 a janela medida (0,173 a 0,740) é a mesma da conta do revisor para o iPhone SE; a 358, pela mesma
conta, vai de 0,183 a 0,726, e o rosto (olhos em 0,26, queixo em 0,33) e o focinho da raposa (0,68) continuam dentro.

Em todas as medidas a base da capa fica 16 pt acima do eyebrow, inclusive no SE, e as aberturas da revisão não rolam.

### Veredito do A1

Fechado. A raposa fora do quadro na semana 9 do iPhone SE não é falha: é a decisão registrada no `review.md` (rodada 2),
porque a 185 pt o rosto e a raposa não cabem juntos e o rosto ficou. A 390 × 844 os dois aparecem inteiros. O passo 2
do roteiro manual continua valendo para conferir isso na tela real.

### Ambiente

- A 8081 estava livre. Subi `CI=1 pnpm web` e anotei os PIDs 17275 (`pnpm web`), 17292 (`pnpm`) e 17303
  (`expo start --web --port 8081`). No fim matei os três pelo PID; `ps` não achou nenhum e `lsof -ti tcp:8081` saiu
  vazio. Nenhum `pkill` nem `killall`.
- Sessão `ccqa2` do `agent-browser`, fechada no fim; a sessão `gestao` não foi tocada. Perfil, init script e scripts
  em `/tmp/cc-qa2`, apagados.
- Screenshots `r2-review-w9-en-375.png`, `r2-review-w10-en-375.png`, `r2-review-w9-en-390.png`,
  `r2-review-w10-en-390.png`, `r2-cycle-end-en-390.png` e `r2-cycle-end-en-375.png` em `test/e2e/`, descartados pelo
  `.gitignore`.
- Banco do navegador da sessão `ccqa2`, apagado com o perfil: um programa do questionário com contrato de 7 dias e a
  revisão da semana 10 salva. Nenhum dado de saúde real.
