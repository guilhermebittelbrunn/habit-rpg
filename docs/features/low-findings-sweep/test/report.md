# Relatório do `/test`: varredura de achados baixos (`low-findings-sweep`)

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-outra-tarefa` (não protegida).
Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua só com os seis renames de
`specs/` para `docs/features/`. Não editei arquivos da `milestones-next-cycle`. Critérios em
[`criterios-aceite.md`](criterios-aceite.md).

Resultado: 15 critérios ✅, 0 ❌ e 4 🔒 (LFS-P1 a P3 no iPhone e a limpeza do `editErrorCode`, que não tem repro).
Nenhum defeito. Uma observação prevista pelo plano (O1, card do meio a 375 × 667) e uma do ambiente web (O2).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 80 passed (80)`, `Tests 1879 passed (1879)` |
| `pnpm typecheck` (início) | saída 0 |
| `pnpm check` (início) | "Checked 460 files in 213ms. No fixes applied.", sem "Found 1 info" |
| `pnpm exec vitest run src/engine/__tests__/answersUpgrade.test.ts src/features/onboarding/__tests__/inEffect.test.ts --reporter=verbose` | 25 passed (19 + 6), incluindo "B2 3 que não é texto passa sem mudança" e "B2 ["beginner"] que não é texto passa sem mudança" |
| `pnpm exec vitest run src/features/onboarding/__tests__/inEffect.test.ts` (com o caso novo) | 7 passed |
| `pnpm exec biome check src/features/onboarding/__tests__/inEffect.test.ts` | "Checked 1 file … No fixes applied." |
| `pnpm test` (fim) | `Test Files 80 passed (80)`, `Tests 1880 passed (1880)` |
| `pnpm typecheck` (fim) | saída 0 |
| `pnpm check` (fim) | "Checked 460 files in 149ms. No fixes applied." |

A diferença de um teste entre início e fim é o caso criado aqui. Nenhuma falha em nenhuma rodada, e nenhum teste foi
removido, desativado ou afrouxado. Os casos de referência `life-reset-run-1/2` não existem como arquivo neste repo (a
`baseline-current-frequency` já tinha registrado isso); o diff não toca regra do motor.

### Teste criado

`src/features/onboarding/__tests__/inEffect.test.ts`, um caso novo: "resposta gravada acima do máximo conta como o
máximo, que é o chip marcado". A tela marca `min(resposta, máximo)` e o toque nesse chip não deve marcar edição. Prova
de que o caso pega regressão: troquei a comparação de `isCurrentDaysInEffect` para recusar o valor igual ao máximo, e
só esse caso falhou ("1 failed | 6 passed"). Restaurei o arquivo pela cópia (`cmp` igual) e o arquivo voltou a "7
passed".

## Verificar no `/test` (itens do `review.md`)

| # | Afirmação | Veredito | Valor medido |
|---|-----------|----------|--------------|
| 1 | A abertura não mostra cabeçalho | Confirmado | Linha do tempo do DOM a 6× de CPU: nenhum quadro com "index" ou cabeçalho, no primeiro uso (en) e com programa (en e pt-BR); `document.title` "Habit RPG" em todos; `/` vai para `/welcome` sem programa e para `/today` com programa. Controle com o `_layout.tsx` de `HEAD`: "index" visível por ~125 ms |
| 2 | O seletor do último card aparece sem rolar à mão | Confirmado | "Já faço isso" e "Mudar o momento" de meditar, 390 × 844 e 375 × 667, pt-BR e en: rolagem no máximo, último chip acima do fim da área rolável e do rodapé (números nos critérios) |
| 2 | O `scrollToEnd` roda depois de o conteúdo crescer | Confirmado | Em todos os casos a rolagem parou exatamente no novo máximo (871, 805, 1048, 982, 1070), que já inclui os chips |
| 2 | Abrir o seletor de um card do meio não rola a tela | Confirmado | `scrollTop` 250 → 250; com o último aberto, 571 → 571 |
| 2 | Cards do meio a 375 × 667 (LFS-D2) | Observação O1 | Chips do treino de força em y 668 a 712, sob o fim da área (598), sem rolagem |
| 3 | Toque no valor em vigor não marca edição | Confirmado | Chip marcado e âncora marcada: seletor fecha, `plan-review` sem "Voltar ao plano sugerido"/"Back to the suggested plan". Chip diferente: o botão aparece |
| 4 | O ícone do fallback sai do leitor de tela | Confirmado | `svg` com ancestral `aria-hidden="true"`; radio "Low energy" sem nó `image` (com `HEAD`, o nó aparece); mesma caixa 22 × 22 em x 31, y 529 |
| 5 | Os testes novos passam | Confirmado | `answersUpgrade.test.ts` 19 passed (2 novos); `inEffect.test.ts` 6 passed antes do caso desta etapa, 7 depois |

A limpeza do `editErrorCode` no toque sem efeito segue 🔒: não tem repro no uso normal, como o `review.md` já dizia.

## Evidências

Item 1. Um script em Node falou com o Chrome do `agent-browser` pelo CDP: `Emulation.setCPUThrottlingRate` 6 e um
script injetado antes do carregamento que guardava, a cada quadro e mutação do DOM, o `document.title`, o caminho, a
presença de "index" no texto e a contagem de cabeçalhos. No primeiro uso com a correção, os quadros foram: vazio,
"Habit RPG / 66 DAYS" em `/`, vazio, e o welcome em `/welcome` a ~0,8 s. Com o `app/_layout.tsx` de `HEAD` (edição
descartável, desfeita com a cópia e conferida pelo `shasum`), apareceram "index / Habit RPG / 66 DAYS" a 1265 ms e
"index" a 1321 ms, com um cabeçalho, antes de `/welcome` a 1391 ms. Com programa em andamento, en e pt-BR, o app foi de
`/` para `/today` a ~0,8 s sem "index" em quadro algum.

Item 2. A tela "Seu plano se–então" mostrou cinco cards, com meditar por último. A lista começa com máximo de rolagem
701 a 390 × 844 e 878 a 375 × 667. Os valores de cada abertura estão nos critérios. Em todos os casos do último card,
o `scrollTop` final foi igual ao máximo novo e o último chip ficou inteiro acima do fim da área rolável.

Item 3. Os chips marcados de meditar ("0" pela sugestão) e do treino de força ("1" pela resposta do B2) e a âncora
"Café da manhã" fecharam o seletor sem mudar a legenda. A `plan-review` não teve o botão de restaurar. Trocar o treino
para "3" (pt-BR) e a âncora de meditar para "Waking up" (en) fez o botão aparecer, e tocar nele devolveu o plano
sugerido.

Item 4. Com `energy_low` fora do `EXTRA_ART`, só a opção baixa caiu no fallback; normal e alta seguiram com o retrato
de 80 × 80. A árvore de acessibilidade do radio "Low energy" ficou com um `generic` e os dois textos. Com o
`EnergySheet.tsx` de `HEAD` no lugar, o mesmo radio passou a ter um `image` antes do texto.

Contra o protótipo: o diff não muda layout de nenhuma tela (posição de rolagem, cabeçalho que não existia no desenho e
um `View` sem estilo em volta do ícone, com a caixa medida igual). Não abri os artboards.

Screenshots em `test/e2e/` (descartados pelo `.gitignore`): `01-if-then-ptbr-390.png` a `15-energy-art-ptbr-375.png`.

## Observações

- **O1. Card do meio colado no rodapé a 375 × 667 abre o seletor escondido.** Com o botão "Já faço isso" do treino de
  força encostado no fim da área rolável (fundo em y 594, área até 598), abrir o seletor não rola e os chips ficam em
  y 668 a 712, sob o rodapé. A pessoa precisa rolar à mão. É o caso que a LFS-D2 deixou fora do corte e a LFS-Q2 diz
  que vira fatia própria se aparecer. Apareceu; a decisão de abrir a fatia fica com o usuário.
- **O2. "Couldn't open the app data." ao recarregar logo depois de outra carga, só no navegador.** Aconteceu três
  vezes nesta rodada, sempre numa recarga rápida depois de outra navegação ou de uma atualização do Metro. Recarregar
  de novo resolveu. É a disputa pelo banco OPFS entre duas páginas que o relatório da `onboarding-questionnaire` já
  registrou; não tem relação com este diff e não existe no iPhone. A mesma janela de atualização do Metro deixou no
  console um `ROUTE_NAMES_CHANGED` não tratado, efeito da troca do `_layout.tsx` com o app aberto no controle do item 1.

## Roteiro manual no iPhone

1. LFS-P1. Com um programa em andamento, fechar o Expo Go por completo e abrir o app. Conferir que nenhuma barra de
   título aparece acima da marca durante a abertura.
2. LFS-P2. Fazer um onboarding até "Se… então…" com um plano em que o último card pergunte "Já faço isso" (as respostas
   do `criterios-aceite.md` deixam meditar por último). Rolar até o fim, tocar em "Já faço isso": a tela deve rolar
   sozinha, com animação, até os chips ficarem acima de "Revisar o plano". Repetir com "Mudar o momento" (S11 com dois
   momentos ou mais).
3. LFS-P3. Só se a arte de energia sair do pacote: com o VoiceOver ligado, abrir a folha de energia e passar o dedo
   pelas opções. Cada uma deve ser lida só pelo rótulo, sem "imagem".

Não há fluxo Maestro para estas telas em `e2e/`.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Abertura nos dois; `if-then` e `plan-review` nos dois; folha de energia com arte nos dois e fallback em en |
| iPhone SE × padrão | Seletores do último card a 390 × 844 e 375 × 667; card do meio colado no rodapé a 375 × 667 |
| Primeiro uso × programa em andamento | Abertura nos dois; `if-then` no primeiro uso; folha de energia com programa |
| Com × sem dados de saúde | Só saúde simulada; nada no diff depende de saúde |
| Navegador × Expo Go | Só navegador. Abertura nativa, animação da rolagem e VoiceOver no roteiro acima |

## Ambiente

- Porta 8081 livre no início (`lsof -nP -iTCP:8081 -sTCP:LISTEN` vazio). Subi `CI=1 BROWSER=none pnpm web` (PID
  65241). O modo CI desliga a observação de arquivos, e as edições descartáveis precisavam dela; derrubei pelos PIDs
  (65254, 65243, 65241) e subi `BROWSER=none pnpm web` (PID 67437, Metro 67475).
- No fim, `agent-browser close` na sessão `lfs` e `kill` pelos PIDs 67475, 67442 e 67437. `lsof` na 8081 saiu vazio e
  nenhum dos três processos continuou vivo.
- Scripts auxiliares e cópias de segurança ficaram em `/tmp/lfs-scripts/`, fora do repo. Nenhum arquivo solto na raiz;
  o `.expo/` já existia e é ignorado pelo Git.

### Edições descartáveis, todas desfeitas

| Arquivo | Para quê | Conferência |
|---------|----------|-------------|
| `app/_layout.tsx` | Controle negativo do item 1 (sem a linha da `index`) | `shasum` igual ao de antes (`6a9bced…`); o diff contra `HEAD` voltou a ser só a linha da feature |
| `src/features/illustrations/scenes.ts` | Fallback do item 4 (sem `energy_low` no `EXTRA_ART`) | `git diff -- src/features/illustrations/scenes.ts` vazio; `shasum` igual (`d79b392…`) |
| `src/features/today/EnergySheet.tsx` | Controle negativo do item 4 (versão de `HEAD`) | `shasum` igual ao de antes (`43fdd39…`) |
| `src/features/onboarding/inEffect.ts` | Mutação para provar o caso novo | `cmp` igual à cópia |

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| B2 que não é texto na subida da versão 1 | Fechada: os dois casos novos passam |
| Valor em vigor com sugestão e âncora padrão sem gravação | Fechada, e o caso da resposta acima do máximo entrou nesta etapa |
| Ligação no hook: retorno antecipado | Fechada no navegador (item 3, nos dois idiomas, com a regressão) |
| Ligação no hook: limpeza do `editErrorCode` | Aberta: sem repro em execução, aceita pela leitura. Fora de escopo do Vitest (hooks sem teste unitário na v1) |
| Itens 1, 2 e 4 fora do Vitest | Fechadas no navegador; o que é nativo segue 🔒 (LFS-P1 a P3) |

## Estado alterado

Só o banco OPFS do perfil temporário da sessão `lfs` do `agent-browser`, já fechada: um programa iniciado em
13/11/2026 com água, limite de redes, treino de força, caminhar e meditar, contrato de 7 dias e idioma pt-BR. Saúde
simulada; nenhum dado de saúde real.

## STATE

O `review` ainda está `in-progress` no `STATE.md`, sem commits feitos (`git log origin/main..HEAD` vazio). Marquei o
`test` como `done` na linha dele e não mexi na do `review`.

## Rodada 2

Item 2 estendido: o seletor aberto em qualquer card da `if-then` rola até ficar à vista, pelo `useScrollReveal`. Mesma
branch, nada commitado, índice com os mesmos seis renames. Critérios R2 em [`criterios-aceite.md`](criterios-aceite.md),
seção "Rodada 2".

Resultado: 12 critérios ✅, 0 ❌ e 1 🔒 (LFS-P2 reescrita). Nenhum defeito. O O1 da rodada 1 está fechado.

### Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` | `Test Files 81 passed (81)`, `Tests 1889 passed (1889)` |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | "Checked 463 files in 152ms. No fixes applied.", sem linha "Found" |
| `pnpm exec vitest run src/features/onboarding/__tests__/revealScroll.test.ts --reporter=verbose` | 9 passed: cabe e não rola, caso do O1, margem depois de rolar, borda exata, nunca sobe e quatro medidas inválidas |

Nenhum teste criado nesta rodada. A decisão de rolagem está na função pura e os 9 casos cobrem os limites; o hook e a
tela não têm teste unitário na v1. Nenhum teste foi removido, desativado ou afrouxado.

### Verificar no `/test` da rodada 2

| Ponto | Veredito | Valor medido |
|-------|----------|--------------|
| R2-C5 com o conteúdo encolhendo no fim | Confirmado, com repro ajustado | O repro literal não encolhe: "Mudar o momento" de caminhar abre junto com o seletor de dias de meditar, porque dias e momento são estados separados (máximo 1048 → 1152, rolagem parada em 1048, chips de caminhar em 107 a 203). Para encolher, fechei o seletor de dias de meditar no fim (1048 → 878, o novo máximo) e abri o "Mudar o momento" de meditar: a tela foi a 982 com os chips em 469 a 565. A rolagem guardada acompanhou a queda; com o valor velho, a decisão seria não rolar |
| Toque logo depois de uma rolagem | Confirmado | Rolagem de roda de 257 e toque 19 ms depois, pelo CDP: a tela foi de 257 para 387 e não subiu |
| Aviso do react-native-web | Confirmado | Nenhuma linha com `scrollEventThrottle` no console depois da `if-then`, da `plan-review` e da Hoje |
| Outras telas com `Screen` | Confirmado | `plan-review` rolou com a roda (685 → 385); a Hoje chegou ao máximo dela (21); console sem erro |

### Evidências

O controle negativo é o O1 da rodada 1: a 375 × 667, com o botão "Já faço isso" do treino de força com o fundo em 594
e `scrollTop` 257, os chips ficavam em 668 a 712, sob o fim da área (598). Com a rodada 2, o mesmo repro rolou para
387 em pt-BR e 409 em en, e os chips terminaram em 582, 16 acima do fim da área. A conta do plano dava 387 para
pt-BR; em en o texto de dica ocupa uma linha a mais.

Os outros números de rolagem estão nos critérios: card do meio a 390 × 844 (80 → 210), seletores que já cabem (250 →
250 e 0 → 0), troca de seletor (571 → 571) e último card (871, 1048, 1070, 805, 982, iguais à rodada 1).

No R2-C7, com a leitura do `getInnerViewRef()` trocada por `null`, o último card rolou até o fim e o card do O1 ficou
parado com os chips escondidos (690 a 734 em en), que é o recuo da rodada 1. Com o arquivo restaurado, o mesmo repro
voltou a 409.

Uma medida descartada: na primeira tentativa do R2-C2, o `scrollintoview` do `agent-browser`, chamado antes do clique,
moveu a lista e a tela parou em 582 com os chips em 329 a 425. A rolagem foi da ferramenta, não do app. Refiz com
clique direto (309 → 425) e usei clique direto em todas as outras medidas.

Screenshots em `test/e2e/` (descartados pelo `.gitignore`): `r2-01-strength-days-glued-ptbr-375.png`,
`r2-02-shrink-walk-anchor-ptbr-375.png` e `r2-03-strength-days-glued-en-375.png`.

### Observações

- O2 da rodada 1 apareceu de novo uma vez: "Couldn't open the app data." na gravação da abertura logo depois de outra
  carga. A segunda tentativa abriu normalmente. Continua sendo a disputa pelo banco OPFS, só no navegador.
- A pasta `/tmp/lfs-scripts/` da rodada 1, com as cópias de segurança, sumiu entre as rodadas. As restaurações da
  rodada 1 já tinham sido conferidas por `shasum` naquela rodada, e os arquivos dos itens 1 e 4 seguem com os mesmos
  `shasum` (`app/_layout.tsx` `6a9bced…`, `EnergySheet.tsx` `43fdd39…`). Recriei a pasta nesta rodada.

### Roteiro manual no iPhone

A LFS-P2 passa a ser a do `docs/PENDING.md` (R2.8 do plano):

1. No Expo Go, fazer um onboarding até "Se… então…" com as respostas do `criterios-aceite.md`.
2. Rolar até o botão "Já faço isso" do treino de força ficar logo acima de "Revisar o plano" e tocar nele. A tela deve
   rolar com animação até os chips ficarem acima do rodapé.
3. Rolar até um card cujo seletor caiba na tela e abrir "Mudar o momento". Nada deve rolar.
4. No último card (meditar), abrir "Já faço isso". A tela deve ir até o fim.
5. Com o seletor de meditar aberto no fim, tocar no chip marcado para fechar e abrir "Mudar o momento" de meditar. Os
   chips devem aparecer acima do rodapé. É o caso do R2-C5 em que o nativo pode não avisar a rolagem.

### Ambiente

- Porta 8081 livre no início. Subi `BROWSER=none pnpm web` (pnpm 28817, filho 28821, Metro 28832).
- No fim, `agent-browser close` na sessão `lfs2` e `kill` pelos três PIDs. `lsof` na 8081 saiu vazio e nenhum dos três
  processos continuou vivo. Uma sessão padrão do `agent-browser`, aberta por engano no início, foi fechada antes da
  passada.
- Edição descartável: `src/features/onboarding/useScrollReveal.ts` para o R2-C7, desfeita pela cópia; `shasum`
  `5616a18…` antes e depois.
- Nenhum arquivo solto na raiz do repo; scripts em `/tmp/lfs-scripts/`.

### Lacunas

| Lacuna | Veredito |
|--------|----------|
| O1 da rodada 1 (card do meio sob o rodapé) | Fechada no navegador, nos dois idiomas e nas duas viewports |
| R2-C5 no nativo (rolagem limitada sem `onScroll`) | Aberta, vai para a LFS-P2 (passo 5 do roteiro) |
| Medida por `measureLayout` no Fabric | Aberta, LFS-P2 |
| Hook `useScrollReveal` sem teste unitário | Fora de escopo (hooks sem teste na v1); coberto pelo navegador e pelo `revealScroll.test.ts` |

### Estado alterado

Banco OPFS do perfil temporário da sessão `lfs2`, já fechada: programa iniciado em 14/11/2026 com o mesmo plano da
rodada 1, contrato de 7 dias e idioma en. Saúde simulada; nenhum dado de saúde real.

### STATE

O `review` continua `in-progress` no `STATE.md`, sem commit (`git log origin/main..HEAD` vazio). Marquei o `test` da
rodada 2 como `done` e não mexi na linha do `review`.
