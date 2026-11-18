# Teste: Companheiro raposa (`companion`)

Branch `guilhermebittelbrunn/cycle-command-v4` (não é `main`), rodada autônoma do `/cycle`. O working tree tem também
`wake-anchor`, `closed-days` e `findings-sweep`, já testadas; não mexi nelas. Critérios com status em
[`criterios-aceite.md`](criterios-aceite.md).

Resultado: 23 ✅, 2 ❌, 2 🔒. As duas falhas são de enquadramento (C9 e C10): o fundo novo aparece, mas a raposa fica
atrás do título e dos cartões, e no iPhone SE quase some. O D1, que era a prioridade, não é defeito: nos dois iPhones
o rosto tem 220 pt, e o espírito não cobre o selo nem o olho.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | 100 arquivos, 2357 testes passando |
| `pnpm exec vitest run src/i18n/__tests__/companionTexts.test.ts` | 4 testes passando (novo) |
| `pnpm gates` (fim) | Biome com 515 arquivos e nenhum erro; `tsc --noEmit` sem erro; 101 arquivos, 2361 testes passando |

A suíte roda o working tree inteiro, com as quatro features da rodada.

Teste criado: `src/i18n/__tests__/companionTexts.test.ts`. Ele fixa o rótulo "Companheiro"/"Companion", o nome
"Brasa" nos dois idiomas e as seis frases exatas do leitor de tela ("Companheiro Brasa. Filhote de raposa.",
"Companion Brasa. Adult fox." e as outras), e confere que os três estágios têm textos diferentes. Segue o molde do
`contractTexts.test.ts`. A primeira versão passou `string` onde o `t()` tipado pede a chave literal; troquei para
`CompanionStage` e o `typecheck` passou.

Sem teste unitário, como toda tela na v1: a ligação `CompanionCard`/`CompanionSpirit` → `null` e a geometria do
espírito. As duas foram medidas no navegador.

## Verificar no `/test` (lista do `review.md`)

| Item | Veredito |
|------|----------|
| D1, espírito × selo × rosto no "Subiu de nível" | Confirmado sem sobreposição. `faceSize` = 220 pt a 390 × 844 e a 375 × 667, em en e pt-BR, nas faixas 1 e 2 (a faixa nova com texto em duas linhas não encolhe o rosto). Medidas abaixo. O espírito não cobre o selo nem o olho. A hipótese de rosto abaixo de 150 pt no SE caiu: o rosto só encolhe com a tela abaixo de 647 pt de altura |
| D2, espírito ao lado da chama | Confirmado. Cabe à direita da chama no SE (halo até x 273,9 de 375) e a 390 (até 281,4). Com 38,4 pt de imagem só se vê a chama do espírito |
| C9, revisão com `companion_notebook` | Derrubado em parte. A janela de 0,45 a 0,76 está certa e contém a raposa, mas a cabeça dela fica na altura do título. A 390 aparecem orelhas e topo da cabeça; a 375 só as pontas das orelhas. Critério ❌ |
| C10, dia completo com `companion_fistbump` | Confirmada a janela de 0,52 a 0,83 a 390: punho e raposa dentro, cauda inteira fora. Mas o título passa sobre o toque de punho e o focinho, e no SE a raposa fica quase toda atrás do subtítulo e dos tiles. Critério ❌ |
| C7, miniatura do resgate | Confirmado: quadro de 56 pt mostra de 0,20 a 0,87 da arte (imagem de 84 × 56), com cabeça, cadarço e parte do tênis |
| C8, resgate de `no_porn` | Confirmado: `vice_relapse.webp` inteira em 56 × 56 |
| C12, espírito na medalha e entrada | Confirmado. O espírito cobre o quarto de baixo à direita do aro, não o número. A entrada não soma duas animações na tela: o espírito tem opacidade 0 enquanto a medalha cresce e só aparece por volta de 480 ms |
| C1 a C6, C13 | Confirmados (Dias 1, 2, 10, 30, 50, 71 e ciclo 2; sem programa; sem as artes) |
| 🔒 VoiceOver no card | Continua 🔒 (CP-P1) |

### Medidas do D1 (`getBoundingClientRect`, em pt)

| Viewport | Idioma, faixa | Rosto | Espírito (imagem / anel / halo) | Selo |
|----------|---------------|-------|---------------------------------|------|
| 390 × 844 | en, faixa 1 | 220, x 85 a 305, y 139 a 359 | 88 em x 217 a 305, y 227 a 315 / 94 até y 318 / 110 até y 326 | 72, x 159 a 231, y 326 a 398 |
| 375 × 667 | en, faixa 1 | 220, y 50,5 a 270,5 | 88 até y 226,5 / anel até 229,5 / halo até 237,5 | 72, y 237,5 a 309,5 |
| 375 × 667 | pt-BR, faixa 2, texto da faixa nova | 220, y 39,5 a 259,5 | 88 em y 127,5 a 215,5 / halo até 226,5 | 72, y 226,5 a 298,5 |
| 375 × 667 | pt-BR, faixa 1 (nível 3 real) | 220 | igual à linha en | igual |
| 375 × 647 | pt-BR, faixa 2 | 220 | 88 | 72 |
| 375 × 600 | pt-BR, faixa 2 | 186 | 74,4 | 72 |
| 375 × 560 | pt-BR, faixa 2 | 146 | 58,4, anel a partir de y 63,6 | 72 |

O halo do espírito termina exatamente onde o selo começa (y 326 a 390), e o anel dourado fica 8 pt acima. O espírito
fica dentro do círculo do retrato: na faixa 1 cobre o ombro e o lado direito do queixo, na faixa 2 o ombro e a mão. Os
olhos ficam cerca de 30 pt acima do anel. Só na altura de 560, que nenhum iPhone do escopo tem, o anel encosta logo
abaixo do olho direito e cobre bochecha e boca.

## Percurso no navegador

| Estado | Relógio | Tela, tamanho e idioma | Observado |
|--------|---------|------------------------|-----------|
| Dia 1 | 0 | Perfil, en 390 | Card com filhote, "COMPANION · Brasa · Fox kit" |
| Dia 1 | 0 | Dia completo, en 390 | Fundo `companion_fistbump`, "+130", "105 from quests + 25 bonus", nível 1 com 130 XP |
| Dia 2 | +1 | Subiu de nível, en 390 e 375 | Nível 2, rosto 220, espírito acima do selo |
| Dia 2 | +1 | Perfil, en e pt-BR 375 | Card sem quebra de linha |
| Dia 2 | +1 | Nível com faixa nova (fila, pt-BR 375) | Rosto 220 com "Faixa nova: 2 de 4. O personagem muda de visual." em duas linhas |
| Dia 2 | +1 | Marco 7 com e sem medalha (fila), pt-BR 375 e 390 | C12 e D2 |
| Dia 5 | +4 | Hoje, pt-BR 390 e en 375 | Resgate de Beber água e de Limite de redes sociais com o laço; resgate de Sem pornografia com a recaída |
| Dia 8 | +7 | Revisão, en 375 e 390, pt-BR 390 e 375 | Fundo do caderno, raposa atrás do título |
| Dia 8 | +7 | Dia completo e Nível 3, pt-BR 375 | Fundo do punho, "+165", "140 das quests + 25 de bônus"; nível 3 com rosto 220 |
| Dia 8 | +7 | Marco com medalha (fila), en 390 | C12 |
| Dias 10, 30, 50, 71 | +9, +29, +49, +70 | Perfil, en 390, en 390, en 375, pt-BR 390 | Filhote, jovem, adulta, adulta |
| Ciclo 2, Dia 1 | +70 | Perfil, pt-BR 390 | Volta ao filhote |
| Ciclo 2, Dia 1 | +70 | Fallback: Perfil, dia completo, nível e marco (fila) | Sem card, `celebration.webp`, sem espírito |
| Ciclo 2, Dia 8 | +77 | Fallback: resgate e revisão | `rescue.webp` e `review_intro.webp` |
| Sem programa | +77 | Perfil (`getLatest` → `null`) | "Seu nível e seus hábitos formados aparecem aqui.", sem card |

O idioma foi trocado pela bandeira nos Ajustes três vezes (en → pt-BR no Dia 2, pt-BR → en no Dia 5, en → pt-BR no
Dia 50). Para comparar a revisão e o marco nos dois idiomas sem mudar de dia, também usei `changeLanguage` do i18next
na memória da página.

### Como cheguei a cada estado

- **Vício no plano.** O questionário com "Pornografia" marcada montou água, redes sociais, caminhada e alongamento, sem
  `no_porn`. Inseri `no_porn` em `quests_state` e no `items` da semana 1 em `plan_weeks` (7× por semana), pelo
  `openDatabase()` achado no registro de módulos do Metro.
- **Resgate.** `rescueStartsOn` só abre o aviso no dia em que as duas ocorrências anteriores falharam e a de antes foi
  feita ou não existe. Para ter os três resgates no Dia 5, mudei o `start_date` de `no_porn` e `social_media` para o
  Dia 3. A água entrou em resgate sozinha (feita no Dia 2, perdida nos Dias 3 e 4). No ciclo 2, o `start_date` da água
  foi para o Dia 6.
- **Nível, marco e faixa nova.** O nível 2 e o nível 3 vieram de conclusões de verdade. O marco 7 (com e sem medalha) e
  o nível com faixa nova entraram pela fila `useCelebrations.enqueue`, com um evento copiado do nível real.
- **Sem arte.** As 7 entradas de `COMPANION_ART` e a `EXTRA_ART.streak_7` trocadas por `null` na memória da página.
  Um `reload` desfaz a troca. Nenhum arquivo do app foi alterado.
- **Janela crua.** Para C9 e C10, pus por cima uma cópia do fundo com o mesmo tamanho e posição, sem véu, e marquei a
  faixa do título. É assim que se vê o que a janela contém e o que o texto cobre.

### Contra o protótipo

O protótipo não desenha a Brasa (`docs/SCREENS.md`, tabela "sem artboard"). O card segue o `ContractMedal` (cartão,
retrato redondo, rótulo mono em caixa alta, título, linha menor) e as celebrações seguem o `CelebrationScreen`. Não
achei divergência de hierarquia nesses padrões.

## Achados

| Id | Severidade | O que | Repro |
|----|------------|-------|-------|
| A1 (C9) | Média, decisão | Na abertura da revisão, a raposa do caderno fica atrás do título. A 390 sobram as orelhas e o topo da cabeça; a 375 só as pontas das orelhas (en: título em y 295 a 335; pt-BR: duas linhas, y 255 a 335). | Relógio em +7 dias, `reload`; a revisão da semana 1 abre sozinha. Viewport 375 × 667 |
| A2 (C10) | Média, decisão | No "Dia completo", o título passa sobre o toque de punho e o focinho a 390 (título em y 422 a 462, punho em y 410 a 470 na janela). A 375 a raposa fica entre o subtítulo e os tiles e o punho atrás do tile "XP DE HOJE". A cauda em chama fica toda fora nos dois tamanhos. | Concluir todas as quests do dia. Viewport 375 × 667 e 390 × 844 |
| O1 (D2) | Baixa | Sem a medalha, o espírito tem 38,4 pt e mostra só a chama, sem a raposa. O círculo cai sobre o rosto do personagem no fundo `celebration`. O caminho só aparece se faltar a arte da medalha, e as 4 estão ligadas. | `EXTRA_ART.streak_7 = null` e um `streak_milestone` na fila |
| O2 | Baixa | O `aria-label` do card fica num `div` sem papel no react-native-web, e o Chrome mostra os três textos soltos na árvore de acessibilidade. No iOS o `accessible` agrupa; fica para o VoiceOver (CP-P1). | Perfil, `snapshot` do `agent-browser` |

A1 e A2 vêm da mesma causa: a cena é paisagem e preenche a tela pela altura, então o foco y não tem efeito, e o texto
dessas telas ocupa a metade de baixo, onde está a raposa. Com `review_intro` e `celebration` acontecia o mesmo, mas lá
o assunto ficava no alto. Não é bug de código; mexer no foco x não resolve.

Opções para o usuário decidir, com a minha recomendação primeiro:

1. **Aceitar como está e registrar uma pendência de arte**: uma versão vertical de `companion_notebook` e
   `companion_fistbump`, com a raposa no terço de cima, como a `art-milestones` fez com o `cycle_end` (A1 daquela
   feature). Não muda código agora.
2. Voltar ao fundo antigo nessas duas telas e mostrar a Brasa em outro lugar (por exemplo, o espírito no herói, como no
   nível). Muda o corte da spec.
3. Aceitar e reescrever os dois critérios para "fundo com a Brasa", sem exigir a raposa visível.

## Roteiro manual no iPhone (CP-P1)

1. Abrir o app no Expo Go com um programa em andamento e ir ao Perfil. Logo abaixo do cabeçalho deve aparecer o card
   "COMPANHEIRO · Brasa · Filhote de raposa" (ou o estágio da fase). Conferir a nitidez do retrato e se o círculo corta
   a arte de forma limpa.
2. Ligar o VoiceOver e passar pelo card. Ele deve ler numa vez só "Companheiro Brasa. Filhote de raposa." e não parar
   no retrato.
3. No próximo aviso de resgate de uma quest comum, conferir se a miniatura mostra a cabeça da raposa com o cadarço. Num
   resgate da quest de vício, a recaída deve continuar.
4. Na próxima revisão semanal e no próximo "Dia completo", olhar o que aparece acima do texto (A1 e A2) e dizer se a
   raposa faz falta.
5. No próximo "Subiu de nível", conferir a borda dourada do espírito sobre o retrato e se ele não cobre o selo nem o
   rosto. Se houver marco do contrato, conferir o espírito no canto da medalha.

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Perfil, resgate, revisão, nível e marco nos dois; dia completo em en a 390 e pt-BR a 375 |
| iPhone SE × padrão | Todas as telas do diff a 390 × 844 e 375 × 667; nível também a 647, 600 e 560 de altura |
| Primeiro uso × programa em andamento | Dia 1 recém-criado; Dias 2 a 71 do mesmo programa; ciclo 2 |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador; o iPhone fica no roteiro acima |

## Ambiente

- A 8081 estava livre no início (`lsof -nP -iTCP:8081 -sTCP:LISTEN` vazio). Subi `CI=1 pnpm web` e anotei os PIDs
  65172 (`pnpm web`), 65176 (`pnpm`) e 65187 (`expo start --web --port 8081`). No fim matei os três pelo PID; `ps` não
  achou nenhum e o `lsof` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessão `cpqa` do `agent-browser`, com o init script do relógio. Fechada no fim (`session list`: "No active
  sessions").
- Init script e scripts de medição em `/tmp/cp-qa`, fora do repositório. Nenhum arquivo solto na raiz.
- Screenshots `01-…` a `37-…` em `test/e2e/`, descartados pelo `.gitignore`. O que eles mostram está descrito acima.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `CompanionCard`/`CompanionSpirit` devolvendo `null` sem a arte | Fechada no navegador (Perfil sem card, nível e marco sem espírito). Continua sem teste unitário, como toda tela na v1 |
| Geometria do espírito (D1/D2) | Fechada no navegador, com as medidas acima |
| Fixtures `life-reset-run-1/2` | Fora de escopo: não existem no repositório e a regra é só visual; a suíte do motor passou |
| Texto exato do card e do leitor de tela | Fechada: `companionTexts.test.ts`, novo |
| "Concluir o dia de ontem continua sem abrir a tela" | Não refeito nesta passada. A feature não mexe nesse caminho (`DayCompleteView` só trocou o fundo) |
| VoiceOver e nitidez | Aberta, 🔒: CP-P1 |

## Estado alterado

- Arquivo novo no working tree: `src/i18n/__tests__/companionTexts.test.ts`. Além dele, só esta pasta `test/` e a linha
  `test` do `STATE.md`.
- Banco do navegador da sessão `cpqa`, apagado com a sessão: um programa do questionário começando em 17/11/2026 com
  contrato de 7 dias, `no_porn` inserido no plano, `start_date` de `no_porn`, `social_media` e (no ciclo 2) `water`
  mudados, conclusões feitas pela tela nos Dias 1, 2, 5 e 8 e no Dia 1 do ciclo 2, as revisões das semanas 1 e 10 e o
  ciclo 2. Nenhum dado de saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`.
