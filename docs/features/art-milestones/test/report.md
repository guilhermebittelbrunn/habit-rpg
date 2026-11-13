# Relatório do `/test`: medalhas de streak e cenas das fases

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida).
Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua com as 3 renomeações de
spec de outra etapa. Critérios em [`criterios-aceite.md`](criterios-aceite.md).

Resultado: 12 critérios ✅, 2 ❌ com a mesma causa (o rosto do `cycle_end` fica atrás do texto, achado A1) e 2 🔒
(leitura da linha do Perfil e AM-P1). Dois achados visuais de baixa severidade (A2 e A3).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 74 passed (74)`, `Tests 1568 passed (1568)` |
| `pnpm exec vitest run` em `contract.test.ts`, `scenes.test.ts`, `sceneImports.test.ts`, `phaseScene.test.ts`, `showMilestoneScreen.test.ts` e `src/i18n` | `Test Files 14 passed (14)`, `Tests 129 passed (129)` |
| `pnpm typecheck` (início) | saída 0 |
| `pnpm exec vitest run src/i18n/__tests__/contractTexts.test.ts` | 4 testes passando; `biome check` no arquivo sem achados |
| `pnpm test` (fim) | `Test Files 77 passed (77)`, `Tests 1619 passed (1619)` |
| `pnpm typecheck` (fim) | saída 0 |

A diferença entre início e fim (3 arquivos e 51 testes) é o arquivo criado aqui (4 testes) mais os testes que a
`app-icon-splash` acrescentou em paralelo. Nenhuma falha em nenhuma rodada, inclusive nos arquivos dela. Nenhum teste
foi removido, desativado ou afrouxado.

### Testes criados

- `src/i18n/__tests__/contractTexts.test.ts` (novo, 4 casos): os três textos de `profile.contract` em pt-BR e en com o
  valor exato para 14 dias ("14 dias seguidos", "Contrato de 14 dias seguidos cumprido", "14 days in a row",
  "14-day streak contract kept") e, nos dois idiomas, o número de cada contrato de `STREAK_CONTRACTS` dentro do destaque
  e da frase do leitor de tela. O teste de paridade já garante que os dois idiomas usam as mesmas interpolações, mas não
  que o `{{days}}` existe.

O resto do que ficava sem teste unitário (`medalSizeFor`, `ContractMedal`, a leitura do Perfil) é tela e hook, e a v1
não tem teste de tela. Foi medido no navegador.

## Verificar no `/test` (do `review.md`)

| # | Item | Veredito | O que foi medido |
|---|------|----------|------------------|
| V1 | Medalha na tela do marco | Confirmado | `streak_14` 200 × 200 em x 95 a 390; "14" em Unbounded 36 px dourado, 4 pt abaixo; fundo liso `rgb(12, 10, 8)`, sem cena e sem brilho; ordem "Day complete", "Level 3", marco. Contrato 7: `streak_7` |
| V2 | Marco sem a arte | Confirmado | Chama com o número, brilho e `celebration` em tela cheia |
| V3 | Perfil com e sem contrato cumprido | Confirmado | Card entre os tiles e os pilares; nenhuma linha com contrato 14 e sequência 13, contrato 30 e sequência 7, ou sem contrato |
| V4 | Leitura da linha do Perfil | 🔒 | `aria-label` certo no DOM e medalha `aria-hidden`, mas a árvore do Chrome mostra um nó sem nome com os dois textos. VoiceOver na AM-P1 |
| V5 | Desfazer o marco | Confirmado | `streak_milestone` e `full_day` saem do livro; a linha some; sequência volta a 13 |
| V6 | Cenas das fases e do fim do ciclo | Confirmado em parte | Construção e consolidação com `phase_building` e rosto visível. Fim do ciclo com `cycle_end`, mas o rosto fica atrás do eyebrow e do título (A1) |
| V7 | Fases sem a arte | Confirmado | `celebration` nas três telas; aviso da fundação só com texto |
| V8 | Aviso da fundação | Confirmado | Miniatura 56 × 56 em x 31 nos Dias 1 e 21; aviso ausente no Dia 22 |
| V9 | iPhone SE e inglês | Confirmado | Medalha 199 × 199, número sem corte; "14 days in a row" com 178,2 pt numa linha, de 241 pt livres |
| V10 | Foco das cenas | Derrubado no `cycle_end` | `phase_building` em x 0,55 serve. No `cycle_end` o foco vertical não tem efeito (a arte cobre a altura exata), então não há valor a sugerir. `STREAK_MEDAL_SIZE = 200` fica |

O 👁 de acessibilidade do `ContractMedal.tsx:23` virou o V4; o 👁 do tamanho da medalha no SE virou o V9 (cabe, 199 pt).

## Achados

### A1. O rosto do personagem fica atrás do texto no fim do ciclo (baixa, ❌ no AM-T9 e AM-T13)

- Repro: programa no Dia 67 com a revisão da semana 10 salva, abrir `/cycle-end`, a 390 × 844 ou 375 × 667, pt-BR ou en.
- Esperado (AM-T9): `cycle_end` de fundo com o rosto visível acima do texto.
- Obtido: a arte certa, mas a 390 o rosto fica em y 169 a 236, atrás do eyebrow "Day 66 · cycle complete" (y 160) e do
  título "Not the finish line" (y 182 a 262). Acima do texto só aparece o cabelo. A 375 o eyebrow passa na altura do
  nariz e o título cobre o queixo.
- Por que o foco não resolve: na arte de 756 × 500, o rosto fica entre 20% e 28% da altura. A cena é desenhada em
  `cover` numa tela retrato, então a altura da arte é a altura da tela (844 ou 667) e o `y` do foco não desloca nada.
  O artboard `CycleEnd.dc.html` usa o mesmo layout (cena de fundo inteira, `background-position: 62% center`), mas com
  outra arte, sem rosto no alto.
- Hipótese, não testada: no Expo Go o conteúdo desce pela margem segura do topo (cerca de 47 pt num iPhone padrão) e o
  fundo não, então o título ficaria por volta de y 229 a 309, ainda sobre o queixo e a boca. O resultado no iPhone deve
  ser parecido.
- Opções para quem decide (nenhuma aplicada): (a) aceitar, porque a arte é decorativa e o véu escurece o fundo; (b)
  desenhar a cena com zoom acima do `cover`, para o foco vertical ter efeito, e pôr o rosto no terço de cima; (c) gerar
  uma versão da arte com o personagem mais baixo no quadro, como no artboard. A (b) mexe no `CelebrationBackdrop`, que
  é compartilhado; a (c) é pendência manual de imagem. Recomendação: (a) nesta entrega e (c) junto com o refazer da
  `phase_consolidation`, que já está no `docs/PENDING.md`.

### A2. O quadrado escuro da medalha aparece (baixa)

- Repro: tela do marco (Dia 14) e Perfil com contrato cumprido, qualquer tamanho e idioma.
- Obtido: os cantos de `streak_14.webp` são `rgb(7, 5, 4)`, mais escuros que o fundo do app (`rgb(12, 10, 8)`). Na tela
  do marco aparece um quadrado de 200 pt levemente mais escuro, e as faíscas do desenho terminam na borda reta dele. No
  Perfil, sobre o card (`rgb(26, 22, 19)`), a medalha vira um quadrado escuro de 56 pt com cantos retos, enquanto as
  miniaturas de cena da Hoje têm cantos de 8 px.
- A decisão AM-D2 supunha que o fundo quase preto da medalha sumiria no fundo do app. Sumiu só em parte.
- Hipótese: no iPhone, com tela OLED e brilho alto, o quadrado deve ficar um pouco mais visível que no screenshot. Fica
  para a AM-P1.
- Não bloqueia. Caminhos possíveis: recorte redondo ou com cantos arredondados no `CroppedImage` da medalha, ou
  exportar as medalhas com fundo `#0C0A08`.

### A3. "Contract kept" sem caixa alta (baixa)

- Repro: Perfil com contrato cumprido, qualquer tamanho e idioma.
- Obtido: o rótulo do card sai "Contract kept" / "Contrato cumprido" em JetBrains Mono 11 px, em caixa normal. Os outros
  rótulos da mesma tela ("STREAK", "DAY", "DONE", "PILLARS", "FORMED HABITS") saem em caixa alta, porque o `StatTile` e
  o `SectionLabel` aplicam `textTransform: "uppercase"`.
- Hipótese, não testada: falta o `textTransform` no `AppText variant="label"` do `ContractMedal.tsx`. É estilo do React
  Native, então o Expo Go deve mostrar o mesmo.

### Observações

- **O1. Leitura do Perfil no Chrome.** O `ContractMedal` e o `StatTile` usam o mesmo padrão (`View` com `accessible` e
  `accessibilityLabel`, sem papel, que o React Native Web vira um `div` com `aria-label`). O Chrome expõe o nome do
  `StatTile` e não o do `ContractMedal`. Não encontrei a causa; os dois `div` têm os mesmos atributos. No iOS, o
  `accessible` agrupa os filhos num elemento só com o rótulo, então o VoiceOver é que decide (AM-P1).
- **O2. Contrato cumprido sobrevive à quebra da sequência.** No Dia 21, com "Sequência: 0 dias", o card continua. Bate
  com a AM-R1: o bônus pago fica no livro até alguém desfazer o dia que o pagou.
- **O3. Contra o protótipo.** `StreakMilestone`: o artboard tem a chama com o número por cima e brilho; o app mostra a
  medalha com o número abaixo e fundo liso, como decidido em AM-D1 e AM-D2. `PhaseChange`: mesmo layout. `CycleEnd`:
  mesmo layout, arte diferente (A1). `FirstDay`: o artboard não tem miniatura; a spec pede e vence. `Profile`: o
  artboard não tem a linha do contrato (AM-D5).
- **O4. Clique do laço de automação.** No Dia 7 um clique meu caiu no check-in de energia que estava aberto e gravou
  "Low energy", que liga o modo de dia difícil. Não atribuo ao app e não interferiu no marco.

## Evidências

Screenshots em `docs/features/art-milestones/test/e2e/`, descartados pelo `.gitignore`. O que mostram:

- `01-today-day1-foundation-en-390.png`: aviso dourado com a miniatura do personagem sentado à esquerda.
- `02-profile-day14-before-en-390.png`: Perfil com "Streak 13 days" e sem o card do contrato.
- `03-day-complete-en-390.png`: "Day complete" com o botão "See level 3".
- `04-streak-milestone-14-en-390.png`: medalha de 14 grande e centrada, "14" dourado abaixo, fundo liso.
- `05-profile-contract-kept-en-390.png`: card "Contract kept / 14 days in a row" entre os tiles e os pilares.
- `06-streak-milestone-14-ptbr-375.png` e `08-streak-milestone-14-en-375.png`: a medalha no SE, inteira, com o "14"
  sem corte.
- `07-profile-contract-kept-ptbr-375.png` e `09-profile-contract-kept-en-375.png`: o card no SE, texto numa linha.
- `10-streak-milestone-fallback-en-375.png`: chama com "14" sobre a cena `celebration`.
- `11-profile-fallback-flame-en-375.png`: card do Perfil com a chama no lugar da medalha.
- `12-today-day21-foundation-ptbr-375.png`: aviso da fundação no Dia 21 com a miniatura.
- `13-phase-building-day22-en-390.png` e `15-phase-building-day22-ptbr-375.png`: "Building" / "Construção" com o rosto
  inteiro acima do texto.
- `14-today-day22-no-notice-en-390.png`: Hoje do Dia 22 sem o aviso da fundação.
- `16-phase-consolidation-day45-en-390.png`: "Consolidation" com `phase_building`.
- `17-cycle-end-day67-ptbr-375.png` e `18-cycle-end-day67-en-390.png`: `cycle_end` com o rosto atrás do texto (A1).
- `19` a `21`: construção, consolidação e fim do ciclo com a cena `celebration`.
- `22-today-day21-foundation-fallback-en-390.png`: aviso da fundação só com texto.
- `23-streak-milestone-7-en-390.png`: medalha de 7 com "7" abaixo.

Medições feitas pelo console: caixa de cada imagem (`getBoundingClientRect` do contêiner com `background-image`),
`aria-hidden` dos ancestrais, fonte, tamanho e cor dos textos, largura real dos textos por `Range.getClientRects`, cor
dos cantos das artes lida num `canvas`, e o livro de XP e os `settings` consultados no SQLite depois de cada passo.

## Roteiro manual no iPhone

Corresponde à AM-P1, já no `docs/PENDING.md`. Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

1. Abrir no Expo Go a versão com esta feature. Programa em andamento abre como antes.
2. Num dia da fundação (Dias 1 a 21), abrir a Hoje: o aviso dourado tem a miniatura do personagem sentado, nítida, sem
   serrilhado.
3. No dia em que o streak atingir o contrato, fechar o dia: depois de "Dia completo" (e "Subiu de nível", se vier), a
   tela do marco mostra a medalha grande e nítida, com o número abaixo. Conferir se o quadrado escuro em volta da
   medalha incomoda (A2).
4. Abrir o Perfil: o card "Contrato cumprido · N dias seguidos" aparece entre os tiles e os pilares, com a medalha
   nítida.
5. Ligar o VoiceOver e tocar no card: ele lê só "Contrato de N dias seguidos cumprido", sem anunciar imagem. Tocar no
   tile "Sequência" para comparar. Desligar o VoiceOver.
6. No Dia 22 (construção) e no fim do ciclo, conferir a cena de fundo nítida e se o rosto aparece acima do texto (A1).

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Marco em en (390, 375) e pt-BR (375); Perfil nos dois; construção nos dois; fim do ciclo nos dois; aviso da fundação nos dois |
| iPhone SE × padrão | Marco, Perfil, construção e fim do ciclo nos dois tamanhos; consolidação e fallbacks a 390 |
| Primeiro uso × programa em andamento | Programa do questionário levado do Dia 1 ao 67 pelo relógio; troca de contrato pelo console imitando um programa com outro contrato; contrato nulo com marcos no livro (dado importado) |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador. Nitidez, VoiceOver e margem segura ficam no roteiro acima |

## Ambiente

- Porta 8091 livre no início. Subi `CI=1 pnpm exec expo start --web --port 8091` (sem observar arquivos, para o bundle
  não mudar no meio da passada) e anotei os três processos: `pnpm` 50626, `pnpm exec` 50632 e `expo start` 50641. O
  bundle compilou na primeira tentativa (HTTP 200, 5,99 MB). No fim matei os três pelo PID; `ps` não achou nenhum, e
  `lsof -nP -iTCP:8091 -sTCP:LISTEN` e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram vazios. Nenhum `pkill` nem `killall`.
- A 8092 estava com o `expo start` da `app-icon-splash` (PID 28969) no início. Não toquei nele.
- Sessão `am` do `agent-browser`, separada da sessão do outro agent. Fechei e reabri uma vez, com o mesmo perfil em
  disco, para registrar o segundo init script; o banco sobreviveu e o `Invalid VFS state` não apareceu. No fim,
  `session list` respondeu "No active sessions". Perfil, init scripts e scripts de medição em `/tmp/am-qa`, apagados.
- Toda troca de dia foi feita com `localStorage` e `reload`, sem `open`.

### Nenhum arquivo do app alterado

Os fallbacks (V2, V7 e o aviso só com texto) não editaram o `scenes.ts`. Troquei as entradas do `EXTRA_ART` por `null`
na memória da página: pelo console (`__r(<id do scenes.ts>).EXTRA_ART.streak_14 = null`) quando a tela abria depois da
troca, e por um init script que espera o módulo do registro carregar e aplica a lista guardada no `localStorage` quando
a tela abria sozinha no carregamento. O `streakMedal(14)` passou a devolver `null` e o `phaseArt("phase_building")`
continuou devolvendo a arte, como esperado. Por isso não houve backup em `.context/art-milestones/` nem restauração; a
pasta foi criada vazia no começo e apagada no fim. O registro em disco nunca ficou com `null`, e o `scenes.test.ts` da
outra rodada nunca viu a mutação.

| Arquivo | MD5 no fim | Última modificação |
|---------|------------|--------------------|
| `src/features/illustrations/scenes.ts` | `6e9ddf17fe582effd963f8fd731e12c4` | 01:20:17, antes do início desta etapa (01:40) |
| `src/features/milestones/phaseScene.ts` | `89cdc9ac6df7c1649e59aa672ea7bf55` | 01:20:52 |
| `src/features/celebrations/StreakMilestoneView.tsx` | `69b90b7259d7b0a01713edd353a4d22f` | 01:21:34 |
| `src/features/profile/ContractMedal.tsx` | `d1e08f654cfda448c580402d0539b809` | 01:22:14 |

Não mexi em `.context/commit-plan/`.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| `medalSizeFor`, `ContractMedal`, leitura do Perfil sem teste unitário (herdada) | Fechada no navegador (V1, V3 a V5, V9). Continua sem teste unitário, como toda tela na v1 |
| Regra AM-R1 (herdada) | Fechada: cinco casos em `contract.test.ts`, e a suíte passou. O navegador confirmou o caso do programa sem contrato com marcos no livro |
| Cadeia de fallback de `phaseScene.ts` (herdada) | Fechada: `phaseScene.test.ts`, e no navegador as três telas caíram em `celebration` |
| `streakMedal` e `phaseArt` (herdada) | Fechada: `scenes.test.ts`, e no navegador com `streak_7` e `streak_14` |
| Texto exato de `profile.contract` | Fechada: `contractTexts.test.ts`, novo |
| Fixtures `life-reset-run-1/2` (herdada) | Fora de escopo: nenhuma regra do motor mudou |
| Rosto no fim do ciclo (A1) | Aberta, depende de decisão |
| Leitura do Perfil pelo VoiceOver, nitidez a 3x | Aberta, 🔒: AM-P1 |

## Estado alterado

- Arquivo novo no working tree: `src/i18n/__tests__/contractTexts.test.ts`. Além dele, só esta pasta `test/` e a linha
  `test` do `STATE.md`.
- Banco do navegador da sessão `am`, apagado com o perfil: um programa do questionário começando em 13/11/2026 com
  contrato 14 (trocado pelo console para 7, 30 e nulo, e de volta para 14), 65 conclusões fictícias nos Dias 1 a 13 (uma
  apagada no Dia 7 e refeita pela tela), as revisões das semanas 1, 2, 3, 6 e 10 feitas pela tela, as marcas
  `streak_milestone_shown_on` e `day_complete_shown_on` apagadas três vezes para reabrir o marco, `phase_shown` zerado
  para reabrir as telas de fase, e o check-in "Low energy" do Dia 7 (O4). Nenhum dado de saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`.

## Reteste (rodada 2)

Rodada autônoma do `/cycle`, feita junto com o `/test` da `baseline-current-frequency`, na mesma sessão de navegador.
Medi os dois achados que a rodada 2 do `review.md` corrigiu (A3 e A2). O A1 (`cycle_end`) ficou de fora: foi aceito
com a arte nova como pendência e o código não mudou.

Resultado: A3 ✅ e A2 ✅ no Perfil; tela do marco do Dia 14 sem mudança ✅.

### Como cheguei ao Perfil do Dia 14 com contrato 14

Programa criado pelo questionário em 13/11/2026, com o contrato de 14 dias assinado na tela. Pelo console, inseri no
`xp_ledger` uma entrada fictícia `streak_milestone` de 100 XP com `streak_days = 14` e data 26/11/2026 (Dia 14), e
desloquei o relógio 13 dias pelo init script (`hrpgClockOffsetMs` no `localStorage`, com `reload`). A sequência real
ficou em 0 dias, porque não houve conclusões: o card depende só do bônus pago no livro (`keptContract`), então o
reteste visual vale. Para sair da revisão da semana 1, que abriu sozinha, troquei de rota pelo `router.replace` do
expo-router, sem navegar o documento.

### A3. Rótulo "Contract kept" em caixa alta

| Viewport | Idioma | Rótulo mostrado | Fonte, tamanho, cor | Destaque abaixo |
|----------|--------|-----------------|---------------------|-----------------|
| 375 × 667 | en | "CONTRACT KEPT" (`text-transform: uppercase`) | `JetBrainsMono_500Medium`, 11 px, `rgb(163, 154, 140)` (`colors.textMuted`) | "14 days in a row", 178,2 pt, uma linha |
| 390 × 844 | en | "CONTRACT KEPT" | igual | "14 days in a row", uma linha |
| 390 × 844 | pt-BR | "CONTRATO CUMPRIDO" | igual | "14 dias seguidos", 186,3 pt, uma linha |
| 375 × 667 | pt-BR | "CONTRATO CUMPRIDO" | igual | "14 dias seguidos", 186,3 pt, uma linha, com 294 pt de linha |

O texto no DOM continua "Contract kept" / "Contrato cumprido"; a caixa alta vem do estilo, como no `StatTile`. O
`aria-label` da linha não mudou ("14-day streak contract kept" / "Contrato de 14 dias seguidos cumprido").

### A2. Medalha redonda no Perfil

- Nos quatro casos, a medalha `streak_14` ocupa 56 × 56 pt em x 33. O quadro que recorta tem `border-radius: 28px` e
  `overflow: hidden`, dentro de um nó `aria-hidden="true"`. A imagem dentro dele tem 56 × 56 pt com
  `background-size: 100% 100%`, ou seja, a arte inteira, sem zoom.
- Desenho inteiro: li a `streak_14.webp` (616 × 616) num `canvas` no navegador. O pixel claro mais distante do centro
  (luminância acima de 60) fica a 0,972 do raio, e nenhum pixel claro cai fora do círculo. Os cantos da arte
  (`rgb(7, 5, 4)`) ficam fora do recorte, então o card (`rgb(26, 22, 19)`) aparece em volta e não há mais canto reto.
  O número bate com o da rodada 2 do `review.md`.
- No screenshot, a medalha aparece como um círculo sobre o card, no mesmo estilo do avatar do topo.

### Tela do marco do Dia 14

Abri o `StreakMilestoneView` empurrando um evento `streak_milestone` (contrato 14, sequência 14, marcos 7 e 14) na fila
de celebrações pelo console, sem passar por conclusão. O `StreakMilestoneView.tsx` tem o mesmo MD5 do primeiro `/test`
(`69b90b7259d7b0a01713edd353a4d22f`).

- 375 × 667, en: medalha de 199 × 199 pt em x 88, y 8, com recorte quadrado (`border-radius: 0`). O "14" em
  Unbounded 36 px, `rgb(217, 164, 63)`, começa em y 211. Os mesmos números do AM-T12.
- 390 × 844, en: medalha de 200 × 200 pt em x 95, y 116; o "14" começa em y 320, 4 pt abaixo dela. Os mesmos números
  do AM-T1.
- O quadrado levemente mais escuro em volta da medalha continua lá, como esperado: ficou como pendência opcional
  ("Reexportar as medalhas de streak com fundo `#0C0A08`").

### Evidências

Screenshots em `test/e2e/`, descartados pelo `.gitignore`:

- `24-reteste-profile-contract-en-375.png` e `25-reteste-profile-contract-en-390.png`: card com a medalha redonda,
  "CONTRACT KEPT" e "14 days in a row".
- `26-reteste-profile-contract-ptbr-390.png` e `27-reteste-profile-contract-ptbr-375.png`: "CONTRATO CUMPRIDO" e "14
  dias seguidos", numa linha.
- `28-reteste-streak-milestone-14-en-375.png`: tela do marco com a medalha quadrada, o "14" dourado abaixo e o resto
  igual ao primeiro `/test`.

### Ambiente e estado

- Porta 8091 livre no início. Subi `CI=1 pnpm exec expo start --web --port 8091` (PIDs 32835 do `pnpm exec` e 32839
  do `expo start`), matei os dois pelo PID no fim, e `lsof -nP -iTCP:8091 -sTCP:LISTEN` e
  `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram vazios. Nenhum `pkill` nem `killall`.
- Sessão `bcf` do `agent-browser`, com perfil e init script em `.context/baseline-current-frequency/qa/`, fechada no
  fim (`session list`: "No active sessions") e apagada.
- Nenhum arquivo do app alterado neste reteste. MD5 no fim: `ContractMedal.tsx` `c60ae1c15fdb0ae3cd8ba6fa5d73fb29`,
  `Screen.tsx` `ca9b0707efcb11d422892dd81b00c7ad`, `scenes.ts` `6e9ddf17fe582effd963f8fd731e12c4`,
  `StreakMilestoneView.tsx` `69b90b7259d7b0a01713edd353a4d22f`, os mesmos do início.
- Banco do navegador, apagado com o perfil: o programa do questionário, a entrada fictícia do marco no livro e as
  trocas de idioma. Nenhum dado de saúde real.

### Lacunas depois do reteste

| Lacuna | Veredito |
|--------|----------|
| A3 (rótulo sem caixa alta) | Fechada |
| A2 no Perfil (quadrado escuro) | Fechada |
| A2 na tela do marco | Aberta por decisão: pendência opcional de reexportar as medalhas |
| A1 (`cycle_end`) | Aberta por decisão: arte nova em `docs/PENDING.md`; AM-T9 e AM-T13 continuam ❌ |
| Nitidez a 3x e VoiceOver (AM-P1) | Aberta, 🔒 |
