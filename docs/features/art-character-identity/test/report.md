# Relatório do `/test`: retratos do personagem (avatar, faixas, classes e boas-vindas)

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida).
Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua com os 3 renames da
auditoria. Critérios em [`criterios-aceite.md`](criterios-aceite.md).

Resultado final: depois da correção na rodada 2 do `/review`, o reteste no fim deste arquivo passou o D1 e nenhum
critério ficou reprovado. O texto abaixo descreve a primeira passada.

Resultado da primeira passada: um critério falhou. As boas-vindas usam a arte `welcome`, mas o enquadramento corta o rosto (D1). Os
outros 17 critérios medidos passaram, e 3 ficam 🔒 (nitidez a 3x, VoiceOver e ilha dinâmica, todos na ACI-P1). O
recorte provisório das classes não cortou nenhum rosto, então `CLASS_PORTRAIT_CROP` fica como está.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 69 passed (69)`, `Tests 1476 passed (1476)`. Confirma o número do handoff |
| `pnpm typecheck` (início e fim) | saída 0 |
| `pnpm exec vitest run src/features/illustrations/__tests__/classArt.test.ts` com `seeker: null` | 1 failed, 3 passed: `tipo de reset sem retrato ligado em EXTRA_ART: expected [ 'seeker' ] to deeply equal []` |
| `pnpm exec vitest run src/features/illustrations/__tests__/scenes.test.ts` com `seeker` e `tier_3` em `null` | 2 failed, 34 passed: a lista das faixas e "todo arquivo presente está ligado no registro" |
| `pnpm test` (fim, com o `scenes.ts` restaurado) | `Test Files 69 passed (69)`, `Tests 1476 passed (1476)` |
| `pnpm check` (fim) | "Checked 428 files in 457ms. No fixes applied. Found 1 info." O info é de `src/engine/questionnaire/upgrade.ts`, fora desta feature |

A suíte inteira inclui a `quantity-progress` e a `art-today-states`, que não foram retestadas.

### Testes criados

Nenhum. As regras desta feature são de apresentação e já têm teste no nível mais barato: a ordem faixa → `avatar` →
folha, as 4 faixas e a lista das classes em `scenes.test.ts`, as 8 classes e o recorte em `classArt.test.ts`, os
imports em `sceneImports.test.ts` e a paridade em `src/i18n`. As mutações acima mostraram que esses testes reprovam
quando a ligação some. O defeito D1 está no enquadramento da tela, e telas não têm teste unitário na v1 (AGENTS.md §
Testes). Nenhum teste existente foi removido, desativado ou afrouxado.

## Verificar no `/test`

| # | Item do `review.md` | Veredito | O que foi medido |
|---|---------------------|----------|------------------|
| 1 | Boas-vindas (T1) | Derrubado em parte | A arte cobre a tela e o texto, o seletor e o toque duplo estão certos, mas o rosto não aparece: a tela mostra queixo, capuz e mochila ampliados (D1). Primeiro quadro: o fundo entra 2 ou 3 quadros depois do texto, de 34 a 44 ms (O1). No SE, texto inteiro sem rolagem |
| 2 | Resultado com tipos diferentes (T2) | Confirmado | `starter` (pt-BR) e `challenger` (en) no círculo de 56 pt, texto com 256 pt a 390 e 241 pt a 375, frase em 2 linhas |
| 3 | Perfil por faixa (T3) | Confirmado, sem mutação de código | As 4 faixas pelo XP real (990, 1.025, 3.274 e 7.070). Selo de 24 pt com o rótulo numa linha a 375 e 390, nos dois idiomas |
| 4 | "Subiu de nível" (T4) | Confirmado | 4 → 5 em en com `tier_2` e "New tier: 2 of 4. Your character gets a new look."; 8 → 9 em pt-BR no SE com `tier_3` e "Faixa nova: 3 de 4. O personagem muda de visual."; Perfil com `tier_2` depois |
| 5 | As 8 classes (T5) | Confirmado, sem mutação de código | Tipo trocado em `profiles.reset_type`; os 8 arquivos certos no selo; montagem a 56 e 168 px com a mesma conta do app; nenhum rosto cortado, `rebuilder` deslocado para a direita mas inteiro |
| 6 | Fallbacks com `null` (T6) | Confirmado | (a) `avatar` no Perfil, rosto sorrindo da folha e só "Faixa nova: 2 de 4."; (b) rosto calmo da folha; (c) selo e card só com texto, sem círculo vazio; (d) fundo escuro com véu |
| 7 | Leitor de tela (T7) | Confirmado no navegador | Retratos e fundo sob `aria-hidden`; selo não focável, sem papel nem rótulo; grupo do nível com o rótulo de antes. VoiceOver fica 🔒 |

Sobre o item 5: em vez de trocar o corpo de `classPortrait`, troquei o tipo de reset no banco. Assim o selo mostra a
arte e o nome de cada classe pelo caminho real, e o rótulo mais longo também foi medido no SE.

## Defeitos

### D1. O fundo das boas-vindas corta o rosto do personagem (❌, alta para a feature)

- Repro: banco limpo (ou Ajustes → "Refazer o questionário" → "Refazer"), abrir as boas-vindas. 390 × 844 ou
  375 × 667, en ou pt-BR.
- Esperado (plano §5.3, §5.5 e T1): a arte `welcome` em `cover` com a proporção real, perdendo uns 40 pt de cada lado
  a 390, com o rosto no topo sob o véu leve.
- Obtido: o quadro da imagem mede 1266 × 844 pt em `left: -438` (1001 × 667 em `left: -313` no SE). A imagem em
  `cover` dentro dele fica com 1266 × 2250 e centralizada, então a tela mostra só x de 0,35 a 0,65 e y de 0,31 a 0,69
  da arte: o queixo, o pescoço, o capuz e a alça laranja da mochila, ampliados umas 2,7 vezes. O rosto (y de 0,18 a
  0,30) fica fora da tela.
- Causa: `SceneImage` (`src/ui/components/Scene.tsx:61`) chama `coverFrame(box, QUEST_SCENE_ASPECT_RATIO, focus)`
  para qualquer imagem. Todos os outros usuários do `CelebrationBackdrop` (revisão, dia completo, marco de sequência,
  hábito formado) passam artes de 3:2; a `welcome` é a primeira de 9:16 (`ONBOARDING_SCENE_ASPECT_RATIO`).
- Evidência da correção: troquei no DOM o estilo do quadro para 474,75 × 844 em `left: -42`, que é o que
  `coverFrame` daria com 9/16. O rosto, o cabelo e o céu apareceram no topo, acima do título, como o plano descreve.
- Correção sugerida (hipótese, não testada no código): o `SceneImage` e o `CelebrationBackdrop` aceitarem a proporção
  da imagem, com `QUEST_SCENE_ASPECT_RATIO` como padrão, e as boas-vindas passarem `ONBOARDING_SCENE_ASPECT_RATIO`.
  Vale aproveitar e dar `defaultSource` à imagem, o que resolve também a O1.
- Web × Expo Go: a conta do quadro é a mesma nas duas plataformas, e o `Image` nativo em `resizeMode="cover"` dentro
  de um quadro de 1266 × 844 corta do mesmo jeito. Hipótese: o defeito aparece também no iPhone.

## Observações

- **O1. Fundo das boas-vindas entra depois do texto no web.** De 34 a 44 ms com o texto sobre o fundo escuro, em três
  recargas. É o achado 🟢 da revisão, agora medido. Não bloqueia; o ajuste sugerido no D1 cobre.
- **O2. Falha de carga deixa um círculo liso no selo.** Com `starter` bloqueado, o selo mostra um círculo de 24 pt
  em `surface` antes do texto, e o avatar um círculo liso de 96 pt. Está previsto na §5.4 do plano e é o mesmo
  comportamento aceito na `art-today-states` (A2). Só acontece se o asset empacotado falhar.
- **O3. Rótulo do selo em caixa alta na árvore do navegador.** O Chrome expõe o texto com o `text-transform`
  ("TIPO INICIANTE"). O conteúdo é "Tipo Iniciante"; como o VoiceOver lê, fica no roteiro manual.
- **O4. Corte do cabelo no `fighter` e no `striver`.** O recorte das classes corta o topo do cabelo nesses dois; os
  rostos ficam inteiros. Não pede ajuste.

### Comparação com o protótipo

O protótipo não desenha retrato de classe (`Result.dc.html` tem um quadrado de 44 px só no card de foco;
`Profile.dc.html` não tem selo) e usa céu com figura nas boas-vindas (`Welcome.dc.html`). A spec pede o que o
protótipo não tem e, pela ordem de autoridade de `docs/design/README.md`, vence. Fora isso, o card do resultado segue
o padrão do card de foco (retrato à esquerda, texto à direita) e o selo segue o eyebrow mono acima do título. A
divergência que importa é o D1, contra o próprio plano.

## Roteiro manual no iPhone (ACI-P1, critérios 🔒)

Depois da correção do D1 e do merge:

1. `pnpm start` e abrir no Expo Go pelo QR, com o programa que já está no aparelho.
2. Abrir o Perfil. Conferir o avatar da faixa atual nítido no anel e o selo com o retrato da classe e "Tipo …" numa
   linha acima do nível.
3. Ligar o VoiceOver e passar pelo topo do Perfil. Ele deve ler "Tipo …" e depois o nível com o mesmo rótulo de
   antes ("Nível N: … XP; o nível N+1 começa em …"), sem parar em nenhuma imagem. Desligar o VoiceOver.
4. Ajustes → "Refazer o questionário" → "Refazer". Nas boas-vindas, conferir o rosto no topo, abaixo da ilha
   dinâmica e da barra de status, e o texto legível na faixa escura. Repetir com o VoiceOver ligado: o fundo não pode
   ser anunciado.
5. Responder até o resultado. Conferir o retrato da classe nítido no card "Tipo de reset". Voltar aos Ajustes e
   descartar as respostas novas, sem confirmar o plano.
6. Na próxima subida de faixa (níveis 5, 9 ou 13), conferir o retrato da faixa nova nítido no anel de 220 pt de
   "Subiu de nível".

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Boas-vindas nos dois; resultado em pt-BR (Iniciante) e en (Desafiante); Perfil com os 8 tipos em pt-BR e 4 em en; "Subiu de nível" em en (faixa 2) e pt-BR (faixa 3); fallbacks em pt-BR, menos (c) no resultado e (d), em en |
| iPhone SE × padrão | Boas-vindas, resultado, Perfil e "Subiu de nível" nos dois tamanhos; largura da página igual à janela em todos |
| Primeiro uso × programa em andamento | Questionário novo; "Refazer o questionário" com programa ativo; Perfil nos níveis 1, 4, 5, 9 e 13 |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador. O iPhone fica no roteiro acima; o D1 deve se repetir lá (hipótese) |

## Ambiente

- A 8081 estava livre no início e no fim e não foi usada. Subi `pnpm exec expo start --web --port 8091` sem `CI=1`,
  para o Metro recompilar a cada mutação. Processos: `pnpm` 70731, `pnpm exec` 70760 e `expo start` 70858. No fim,
  matei os três pelo PID; `lsof -nP -iTCP:8091 -sTCP:LISTEN` e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram vazios.
  Nenhum `pkill` nem `killall`.
- Sessão `aci` do `agent-browser`, fechada (`session list`: "No active sessions"). Perfil, init scripts, PNGs das
  artes e a montagem dos recortes ficaram em `/tmp/aci-qa`.
- Ferramenta: `agent-browser set viewport` precisa dos dois números como argumentos separados; um laço meu passou os
  dois numa string, e a primeira rodada do Perfil em en ficou toda a 375. Refiz a 390 em seguida.
- Screenshots `01-…` a `42-…` em `docs/features/art-character-identity/test/e2e/`, descartados pelo `.gitignore`. O
  `42-welcome-aspect-9x16-simulated-en-390.png` é a simulação do D1 no DOM, não o app como está.

### Arquivos restaurados

Antes de qualquer mutação, copiei os três arquivos que a revisão citava para `.context/art-character-identity/`.
Só o `scenes.ts` foi alterado (tiers, `avatar`, classes, `welcome`, e depois `seeker` e `tier_3` nas mutações de
teste), sempre por `sed` e sempre restaurado com `cp -p` do backup.

| Arquivo | `cmp` | MD5 (atual = backup) |
|---------|-------|----------------------|
| `src/features/illustrations/scenes.ts` | sem diferença | `d533f2922871e21a06710b166fb58bec` |
| `src/features/illustrations/classArt.ts` | sem diferença (não alterado) | `0d8604b4cd8419e3e41fe8fb74289086` |
| `src/features/profile/ProfileHeader.tsx` | sem diferença (não alterado) | `1c221c33de3a36f6fead5134185bd60c` |

`git diff --stat` do `scenes.ts` continua com 106 inserções e 9 remoções. Num índice temporário a partir da `HEAD`,
`.context/art-today-states/tracked.patch` aplica. O `apply --reverse --check` contra o working tree falha em
`assets/README.md` e `scenes.test.ts`, como o handoff já registrava: esta feature mudou duas linhas da
`art-today-states` nesses arquivos. Nenhum dos dois foi tocado nesta etapa. Não mexi em `.context/commit-plan/` nem em
`.context/art-today-states/`.

## Estado alterado

- Nenhum arquivo novo no working tree além dos dois deste relatório e do `STATE.md`. Nenhum arquivo do app ficou
  alterado.
- Durante a rodada apareceu `docs/features/milestones-phases/`, o plano da próxima feature da fila, escrito em
  paralelo pelo orquestrador do `/cycle`. Não é desta etapa.
- Banco do navegador da sessão `aci` (perfil temporário): um programa Iniciante começando em 12/11/2026, duas
  conclusões, uma linha fictícia `week` no `xp_ledger` ajustada de 990 a 7.000, `reset_type` trocado entre os 8 tipos
  e devolvido a `starter`, a marca `level_up_shown` ajustada, um check-in de energia alta e um "Refazer o
  questionário" deixado no resultado, sem confirmar. Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| `ClassPortrait` devolvendo `null` e o card ou o selo só com texto, herdada | Fechada no navegador (T6c). Telas não têm teste unitário na v1 |
| As 8 classes com retrato, herdada | Fechada: `classArt.test.ts` reprovou com `seeker: null`, medido nesta rodada |
| Ordem faixa → `avatar` → folha, herdada | Fechada: testes em `scenes.test.ts` e T6a/T6b no navegador |
| Regras do motor, herdada | Não se aplica: o motor não mudou |
| Fixtures `life-reset-run-1/2` | Fora de escopo: a feature não muda regra |
| Enquadramento de arte 9:16 no `CelebrationBackdrop` | Aberta: D1. Sem teste automatizado possível na v1 (tela) |
| Nitidez, VoiceOver e ilha dinâmica no aparelho | Aberta, 🔒: roteiro acima (ACI-P1, já em `docs/PENDING.md`) |

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nada commitado. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`, como `blocked` pelo
D1.

## Reteste (rodada 2)

Reteste do D1 depois da correção da rodada 2 do `review` (`aspectRatio` no `SceneImage` e no `CelebrationBackdrop`,
com as boas-vindas passando `ONBOARDING_SCENE_ASPECT_RATIO`). Rodada autônoma do `/cycle`, sem o usuário na tela.
Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida). Nenhum arquivo do app alterado, nada commitado e o
índice continua só com os 3 renames da auditoria.

Resultado: o D1 está corrigido. O T1 passou a 390 e a 375, em pt-BR e en, e a contraprova em 3:2 deu os mesmos
números de antes. Com isso, a feature não tem mais critério falhando: os 3 itens 🔒 da ACI-P1 continuam esperando o
iPhone.

### Testes

| Comando | Resultado |
|---------|-----------|
| `pnpm test` | `Test Files 69 passed (69)`, `Tests 1479 passed (1479)`. São 3 a mais que na primeira passada, os casos de 9:16 do `sceneFrame.test.ts`. Nenhuma falha em arquivo da `milestones-phases`, que está sendo escrita em paralelo |
| `pnpm exec vitest run src/ui/__tests__/sceneFrame.test.ts` | 1 arquivo, 9 testes passando |
| `pnpm typecheck` | saída 0 |

Nenhum teste criado. A conta do quadro já tem o teste do `review`; o que faltava era ver a tela recebendo a proporção.

### Medido no navegador

Instrumento: o retângulo e o estilo calculado do contêiner do `Image` do fundo (o elemento com `background-image`
apontando para a arte), lidos no DOM.

| Tela | Janela | Idioma | Arte | Quadro | `left` | `top` |
|------|--------|--------|------|--------|--------|-------|
| Boas-vindas | 390 × 844 | en | `onboarding/welcome.webp` (941 × 1672) | 474,75 × 844 | -42.375px | 0px |
| Boas-vindas | 390 × 844 | pt-BR | `onboarding/welcome.webp` | 474,75 × 844 | -42.375px | 0px |
| Boas-vindas | 375 × 667 | pt-BR | `onboarding/welcome.webp` | 375,1875 × 667 | -0.09375px | 0px |
| Boas-vindas | 375 × 667 | en | `onboarding/welcome.webp` | 375,1875 × 667 | -0.09375px | 0px |
| Dia completo | 390 × 844 | en | `extras/celebration.webp` (757 × 502) | 1266 × 844 | -438px | 0px |
| Dia completo | 375 × 667 | en | `extras/celebration.webp` | 1000,5 × 667 | -312.75px | 0px |

Os quatro quadros das boas-vindas batem com o `sceneFrame.test.ts` e com o que o `review.md` pediu para medir. Nas
quatro telas, o rosto, o cabelo e o céu do pôr do sol ficam no topo, acima do título, sob o véu leve; na primeira
passada, a mesma tela mostrava o queixo e o capuz. A página tem o tamanho exato da janela nos dois tamanhos, sem
rolagem e sem estouro lateral.

Posição do texto, em pt:

| Janela | Idioma | Título | Botão | Fim da legenda |
|--------|--------|--------|-------|----------------|
| 390 × 844 | en | 532 a 652 | "Start", 724 a 768 | não medido, inteira na tela |
| 390 × 844 | pt-BR | 550 a 670 | "Começar", 742 a 786 | não medido, inteira na tela |
| 375 × 667 | pt-BR | 351 a 471 | "Começar", 565 a 609 | 635 |
| 375 × 667 | en | 355 a 475 | "Start", 547 a 591 | 635 |

O seletor de idioma fica no canto de cima à direita (y de 16 a 44, x de 300 a 374 a 390 e de 285 a 359 a 375) e
trocou en → pt-BR a 390 e pt-BR → en a 375, com o texto mudando na hora. O título, o corpo, o botão e a legenda ficam
na faixa escura do véu, legíveis.

A contraprova veio do dia completo, sem mexer no banco: questionário respondido pela tela (programa novo, Dia 1 em
13/11/2026), check-in de energia normal, "Add 250 ml to Drink water" e "Complete Social media limit". A tela "Day
complete" abriu com o rosto de olhos fechados da `celebration` no topo e os mesmos números de quadro de antes da
correção. A abertura da revisão semanal não foi medida, porque um programa novo não tem revisão pendente.

### O1 (primeiro quadro)

Com o mesmo amostrador por `requestAnimationFrame` da primeira passada, em três recargas a 390 × 844:

| Recarga | Texto aparece | Fundo aparece | Imagem carregada |
|---------|---------------|---------------|------------------|
| 1 | 3725 ms | 3763 ms (+38) | 3793 ms (+68) |
| 2 | 4520 ms | 4548 ms (+28) | 4548 ms (+28) |
| 3 | 1584 ms | 1603 ms (+19) | 1620 ms (+36) |

O fundo continua entrando 2 ou 3 quadros depois do texto, de 19 a 38 ms, contra 34 a 44 ms na primeira passada. O
tempo até o texto é maior aqui porque o bundle de desenvolvimento estava sendo servido sem cache. A O1 segue como
observação e não bloqueia.

### Verificar no `/test` da rodada 2

| # | Item | Veredito |
|---|------|----------|
| 1 | T1 a 390 × 844, pt-BR e en | Confirmado: 474,75 × 844, `left: -42.375px`, `top: 0px`; rosto no topo |
| 2 | T1 a 375 × 667, pt-BR e en | Confirmado: 375,1875 × 667, `left: -0.09375px`, `top: 0px`; texto inteiro sem rolar |
| 3 | Contraprova em 3:2 | Confirmado no dia completo: 1266 × 844 em `left: -438px` e 1000,5 × 667 em `left: -312.75px` |
| 4 | O1 | Anotado: de 19 a 38 ms, não bloqueia |

### Ambiente do reteste

- As portas 8081, 8091 e 8092 estavam livres no início. Subi `CI=1 pnpm exec expo start --web --port 8091`, sem
  watcher, para o bundle não mudar durante a passada. Processos: `pnpm exec` 18648, `pnpm` 18717 e `expo start` 18723.
  No fim, matei os três pelo PID; `lsof -nP -iTCP:8091 -sTCP:LISTEN` e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram
  vazios. Nenhum `pkill` nem `killall`.
- O bundle foi gerado com o working tree das 00:12, que já tinha parte da `milestones-phases` (o Hoje mostrava
  "Phase 1 · Foundation · Days 1 to 21"). Nada dela apareceu nas boas-vindas nem mudou o quadro do dia completo.
- Sessões `aci2` e `aci3` do `agent-browser`, as duas fechadas (`session list`: "No active sessions"). Scripts de
  medida em `/tmp/aci-qa-r2`.
- Screenshots `r2-01-…` a `r2-06-…` em `docs/features/art-character-identity/test/e2e/`, descartados pelo `.gitignore`.

### Estado alterado no reteste

Só o banco do navegador das sessões temporárias: um programa novo começando em 13/11/2026, um check-in de energia
normal e duas conclusões no Dia 1. Nenhum dado de saúde real foi lido ou copiado. Nenhum arquivo fora deste
relatório, dos critérios e do `STATE.md` foi alterado.
