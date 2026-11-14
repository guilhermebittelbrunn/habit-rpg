# Revisão: low-findings-sweep

Revisão do diff desta feature apenas: nove arquivos de código, dois de teste e os artefatos em
`docs/features/low-findings-sweep/`. A `milestones-next-cycle`, a auditoria do backlog (`specs/*`) e os seis renames
preparados no índice ficaram fora. Não editei esses arquivos e não mexi no índice.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-outra-tarefa`, no commit `0d05e1a` (ponta de `origin/main`, PR #5) |
| Regex | Não bate com o padrão de `.claude/rules/git-commits.md` |
| Remoto | `origin` existe; a branch atual não está nele e não tem commit próprio (`git log origin/main..HEAD` vazio) |
| Nome proposto | `fix/low-findings-sweep` (diff em engine, ui e app, então sem `project`). Passa no regex |
| Ação | Nenhuma. O `/cycle` não cria nem renomeia branch; o usuário decide no fim |
| Base | `origin/main` (`0d05e1a`). O `main` local está em `9795a2a`, três commits atrás do remoto, e não serve de base |

### Estratégia proposta: duas branches, duas PRs

As duas features não dividem arquivo de código. Os arquivos desta feature têm o mesmo conteúdo em `origin/main` e na
ponta da branch da milestones depois dos commits dela, então o `git switch` leva as mudanças junto sem conflito. O
único arquivo comum é o `docs/PENDING.md`.

1. `git branch -m feat/milestones-next-cycle` e os 12 commits da milestones, como no plano dela. O commit 10
   (`docs(docs)`) leva o `PENDING.md` **sem** o bloco desta feature.
2. Conferir que `git status --short` mostra só os arquivos desta feature (os nove de código já modificados, os dois
   novos em `src/features/onboarding/` e `docs/features/low-findings-sweep/`).
3. `git fetch origin` e `git switch -c fix/low-findings-sweep origin/main`.
4. Na branch nova, o orquestrador acrescenta o bloco desta feature no fim da seção "Aberto" do `PENDING.md` (texto em
   "Pendências manuais" abaixo) e segue o plano de commits.

Efeito colateral: as duas PRs acrescentam itens no mesmo trecho do `PENDING.md` (logo antes de `## Feito`). Quem
fizer merge depois resolve um conflito de "manter os dois blocos". Para evitar, dá para fazer o passo 4 só depois do
merge da milestones, com a branch rebaseada em `origin/main`.

Alternativa: uma branch só, `feat/milestones-next-cycle`, com os commits desta feature depois do 12º da milestones
(cada feature fecha com o próprio `docs(features)`). Sai mais simples de executar, mas mistura uma varredura de
correções numa PR de feature. Recomendo as duas branches.

## Achados

| Sev. | Local | Problema | Ação |
|------|-------|----------|------|
| 🟢 | `src/features/onboarding/usePlanDraft.ts:146-153` | O toque sem efeito retornava antes de chamar `edit` e deixava na tela o `editErrorCode` de uma edição que falhou antes. Antes desta feature o mesmo toque passava por `edit` e limpava a mensagem. Ponto (a) do handoff | Corrigido: o toque sem efeito chama `setEditErrorCode(null)` e continua sem gravar a seleção |
| 🟢 | `app/(onboarding)/if-then.tsx:53,98,122` | O `onLayout` do seletor do último card volta a rolar até o fim se o seletor mudar de tamanho (rotação, tamanho de fonte). Ponto (b) do handoff | Mantido. Com o seletor aberto no último card, o fim da lista é onde ele está. Mudar de posição dentro do card não dispara o `onLayout` do seletor, porque a moldura dele é relativa ao card. Fica no `/test` |
| ✅ | `src/ui/components/Screen.tsx:21-22,63` | `scrollRef` opcional, ligado só ao `ScrollView`; sem `scroll`, a prop é ignorada, como diz o JSDoc. Ponto (c) do handoff | Raio conferido abaixo; nenhuma outra tela passa a prop |
| ✅ | `src/engine/questionnaire/upgrade.ts:25-26` | `indexOf` sobre `readonly unknown[]` mantém a igualdade estrita do `findIndex`, sem `as`. Motor continua puro, nenhuma regra muda | Nada |
| ✅ | `src/features/onboarding/inEffect.ts` | Comparação com o valor em vigor (`planned.anchor`, `currentDays.value`), como a LFS-D4 pede. Funções puras, tipadas, sem React | Nada |
| ✅ | `src/features/onboarding/__tests__/inEffect.test.ts` | Local bate com o `include` do `vitest.config.ts` (`src/**/__tests__/**/*.test.ts`) e com o vizinho `centeredOffset.test.ts`. A importação de `@/engine/__tests__/fixtures/builders` já tem precedente em `src/data/__tests__/ReviewRepository.test.ts:6` | Nada |
| ✅ | `app/_layout.tsx:46` | `index` com `headerShown: false` e `common.appName`, igual às rotas irmãs. A `settings` segue com o cabeçalho padrão | Nada |
| ✅ | `src/features/today/EnergySheet.tsx:71-73` | `View` com `hiddenFromAccessibility` em volta do `EnergyIcon` do fallback. A linha do `OptionRow` usa `alignItems: "center"` e o `View` sem estilo mede o tamanho do ícone, então o layout não deve mudar | Confirmar a aparência no `/test` |
| ✅ | `app/(onboarding)/if-then.tsx:25,32` | `useRef` antes dos retornos antecipados. O comentário explica o porquê e não cita o fluxo | Nada |

Nada bloqueante. O `/code-review` nativo, rodado sobre os arquivos desta feature, não apontou bug.

Checklist aplicado ao que o diff toca: motor sem `Date.now()`, `new Date()` ou `Math.random()`; nenhuma regra nova
(sem origem a exigir, fixtures `life-reset-run-1/2` intocadas); nenhuma migration; nenhum módulo nativo; nenhuma
string de UI nova; nenhuma cor ou espaçamento solto; nomes em inglês; nenhum comentário aponta para
`docs/features/`.

## Correções aplicadas

- `src/features/onboarding/usePlanDraft.ts:146-153`: `setAnchor` e `setCurrentDays` com valor já em vigor limpam o
  `editErrorCode` em vez de só retornar. Seguem sem chamar `edit`, então `isEdited` não liga.

## Raio de impacto

- `ScreenProps.scrollRef` (prop nova, opcional): `Screen` é usado por 13 telas em `app/` e por `OnboardingError`,
  `OnboardingLoading` e `ReviewError`; `IllustratedScreen` repassa as props. Só a `if-then` passa `scrollRef`. Nas
  outras o `ScrollView` recebe `ref={undefined}`, que não muda nada.
- `CurrentDaysPicker` e `AnchorPicker` (prop `onLayout` opcional): o único consumidor dos dois é a `if-then`.
- `usePlanDraft.setAnchor`/`setCurrentDays`: chamados só pela `if-then` (`:95`, `:119`). O `editErrorCode` também
  aparece na `plan-review`, mas cada tela tem o próprio `useState` dentro do hook.
- `isAnchorInEffect`/`isCurrentDaysInEffect`: arquivo novo, usado só pelo `usePlanDraft`.
- `trainingDaysFromFitnessLevel`: função interna; a saída de `upgradeAnswers` não muda.
- Rota `index` declarada no `Stack`: passa a ser a primeira da lista. A rota inicial continua vindo da URL (`/`), então
  a ordem não deve mudar a abertura. Fica no `/test`.

## Verificar no `/test`

| # | Afirmação | Repro sugerido | Esperado |
|---|-----------|----------------|----------|
| 1 | A abertura não mostra cabeçalho | Recarregar `/` com programa em andamento e com banco limpo, CPU 6× mais lenta, gravando a linha do tempo do DOM | Nenhum cabeçalho nem texto "index" em quadro algum; `document.title` sem "index"; a abertura redireciona para a Hoje ou para o onboarding como antes |
| 2 | O seletor do último card aparece sem rolar à mão | `if-then` com meditar como último card: rolar até o fim, abrir "Já faço isso". Repetir com "Mudar o momento" (S11 com dois momentos ou mais) | O último chip fica acima do rodapé "Revisar o plano"; os chips respondem ao toque |
| 2 | O `scrollToEnd` roda depois de o conteúdo crescer, no react-native-web | Mesmo repro; observar onde a rolagem para | A rolagem chega ao último chip. Se parar antes, o `onLayout` chega cedo demais |
| 2 | Abrir o seletor de um card do meio não rola a tela | Abrir "Já faço isso" num card do meio; depois, com o seletor do último card aberto, abrir o de um card do meio | A tela fica onde estava nos dois casos |
| 2 | Cards do meio a 375 × 667 (LFS-D2) | Abrir o seletor de um card do meio colado no rodapé | Chips escondidos sem pista viram observação, não reprovação |
| 3 | Toque no valor em vigor não marca o plano como editado | Plano sem resposta: abrir "Já faço isso" de meditar, tocar no chip marcado, ir a "Revisar o plano"; repetir com a âncora atual; depois tocar num chip diferente | Chip marcado: o seletor fecha e a `plan-review` não mostra "Voltar ao plano sugerido". Chip diferente: o botão aparece |
| 4 | O ícone do fallback sai do leitor de tela | Edição local descartável tirando `energy_low` do `EXTRA_ART` em `src/features/illustrations/scenes.ts`; abrir a folha de energia; desfazer e conferir `git diff` vazio no arquivo | O `svg` tem ancestral com `aria-hidden="true"` e some do snapshot de acessibilidade; o rótulo da opção continua lido; o ícone fica no mesmo lugar e tamanho de antes |
| 5 | Os testes novos passam | `pnpm test` | `answersUpgrade.test.ts` com os 2 casos novos e `inEffect.test.ts` com 6, verdes |

A limpeza do `editErrorCode` no toque sem efeito não tem repro no uso normal: `setQuestAnchor` e `setQuestCurrentDays`
só falham com entrada inválida, que a tela não produz. Fica aceita pela leitura do código.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| B2 que não é texto na subida da versão 1 | Fechada no `/develop` (`answersUpgrade.test.ts`, caso novo) |
| Valor em vigor com sugestão e âncora padrão sem gravação | Fechada no `/develop` (`inEffect.test.ts`) |
| Ligação no hook: retorno antecipado e limpeza do `editErrorCode` | Fora de escopo: hooks e telas não têm teste unitário na v1 (`AGENTS.md` § Testes). O `/test` cobre o item 3 |
| Itens 1, 2 e 4 | Fora de escopo para o Vitest; vão para o `/test` |

## Decisões em aberto

- **Estratégia de branch**: duas branches (`feat/milestones-next-cycle` e `fix/low-findings-sweep`, esta a partir de
  `origin/main`). Recomendação e passos acima. Alternativa: uma branch só.
- **LFS-Q1 a LFS-Q3** seguem na opção que o plano adotou. Na LFS-Q3, o `git add -p` não roda neste ambiente; com
  duas branches ele não é necessário, porque o bloco desta feature só entra no `PENDING.md` da branch nova.

## Pendências manuais

Ainda não estão no `docs/PENDING.md`; o orquestrador acrescenta o bloco no fim da seção "Aberto", no formato do
arquivo:

```markdown
- [ ] **Conferir no iPhone a abertura sem cabeçalho** — origem: `low-findings-sweep` · quando: na próxima abertura a frio no Expo Go
  Por quê: o navegador não reproduz a abertura nativa. Como: fechar o Expo Go, abrir o app com um programa em
  andamento. Sem isso: a correção fica provada só no navegador. Para conferir: nenhuma barra de título acima da marca.
- [ ] **Conferir no iPhone a rolagem até o seletor do último card** — origem: `low-findings-sweep` · quando: no próximo onboarding no Expo Go
  Por quê: a animação do `scrollToEnd` no iOS não aparece no navegador. Como: na tela "Se… então…", abrir "Já faço
  isso" ou "Mudar o momento" no último card. Sem isso: a rolagem fica provada só no navegador. Para conferir: os
  chips aparecem acima do botão "Revisar o plano", com rolagem suave.
- [ ] **VoiceOver na folha de energia com o ícone de reserva** — origem: `low-findings-sweep` · quando: só se a arte de energia sair do pacote
  Por quê: o ícone de reserva só aparece sem a arte, que vai empacotada. Como: com um build sem a arte, abrir a folha
  de energia com o VoiceOver. Sem isso: fica aceito pela leitura do código e pela passada no navegador. Para
  conferir: o VoiceOver lê só o rótulo de cada opção.
```

## Gates

Medidos nesta rodada, depois da correção:

- `pnpm check`: 460 arquivos, "No fixes applied", código de saída 0, sem o info `useIndexOf`.
- `pnpm typecheck`: código de saída 0.
- `pnpm test`: não rodado (é do `/test`).
- `git diff --cached --stat`: só os seis renames de `specs/` para `docs/features/`, como antes da revisão.

## Plano de commits

Só desta feature, na branch `fix/low-findings-sweep` (ou depois do 12º commit da milestones, se for uma branch só).
Antes do primeiro, `git diff --cached --stat` vazio.

1. `refactor(engine): compare fitness levels with indexOf in the answers upgrade`
   - `src/engine/questionnaire/upgrade.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`
2. `feat(ui): expose the screen scroll view ref`
   - `src/ui/components/Screen.tsx`
3. `fix(app): hide the header over the opening route`
   - `app/_layout.tsx`
4. `fix(app): scroll the last plan card picker into view`
   - `app/(onboarding)/if-then.tsx`
   - `src/features/onboarding/CurrentDaysPicker.tsx`
   - `src/features/onboarding/AnchorPicker.tsx`
5. `fix(app): keep the suggested plan when the picked value is already in effect`
   - `src/features/onboarding/inEffect.ts`
   - `src/features/onboarding/__tests__/inEffect.test.ts`
   - `src/features/onboarding/usePlanDraft.ts`
6. `fix(app): hide the energy fallback icon from screen readers`
   - `src/features/today/EnergySheet.tsx`
7. `docs(docs): add the manual checks of the low findings sweep`
   - `docs/PENDING.md` (só o bloco desta feature)
8. `docs(features): low-findings-sweep`
   - `docs/features/low-findings-sweep/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o
     que o `/test` acrescentar). Varri o conteúdo: nenhum token, senha ou dado de saúde real.

Título de PR sugerido: `fix(app): clear five low findings in onboarding, opening and energy sheet`.

Push: perguntar ao usuário no fim; o remoto `origin` existe.

Commits realizados: _(o orquestrador preenche)_

## Rodada 2

Revisão do diff novo do item 2, que passa a valer para o seletor de qualquer card da `if-then` (plano e handoff,
seções "Rodada 2"). Arquivos: `src/ui/components/Screen.tsx` (`onScroll`), `src/features/onboarding/revealScroll.ts`,
`useScrollReveal.ts` e `__tests__/revealScroll.test.ts` (novos), `CurrentDaysPicker.tsx` e `AnchorPicker.tsx`
(`ref`) e `app/(onboarding)/if-then.tsx`. Os itens 1, 3, 4 e 5 não mudaram nesta rodada; a correção do
`editErrorCode` da rodada 1 continua em `usePlanDraft.ts:146-153`. A `milestones-next-cycle` e o índice ficaram como
estavam.

### Achados

| Sev. | Local | Problema | Ação |
|------|-------|----------|------|
| ✅ | `src/features/onboarding/useScrollReveal.ts:29-47` | Portabilidade da medida. No react-native-web, `measureLayout` usa `getRect`, que soma `offsetTop` e desconta o `scrollTop` de cada `offsetParent` (`node_modules/react-native-web/dist/exports/UIManager/index.js:12-30`). O seletor e o conteúdo têm o nó do `ScrollView` na cadeia, então o `scrollTop` se cancela. `getInnerViewRef` é o `View` do `contentContainerStyle` (`exports/ScrollView/index.js:364-368, 436-447, 546`). No Fabric, as duas pontas ficam abaixo do deslocamento do `ScrollView`, então a medida relativa não depende da rolagem | Nada. A prova no aparelho fica na LFS-P2 |
| ✅ | `useScrollReveal.ts:18-26` | `scrollRef` nulo: retorna sem rolar, inclusive no último card. Sem o nó não há o que rolar, e na `if-then` o `ScrollView` está sempre montado (`scroll` fixo). `getInnerViewRef()` nulo ou seletor sem `ref` caem no recuo da rodada 1 | Nada |
| ✅ | `useScrollReveal.ts:29-47` | Medida depois de desmontar. O hook não cria `setTimeout` nem atualiza estado; o `setTimeout(0)` é do react-native-web e só chama o callback se os dois nós continuam no documento (`UIManager/index.js:35-36`). No nativo, o pior caso é um `scrollTo` ou `scrollToEnd` num `ScrollView` que já saiu, que não faz nada | Nada |
| 🟢 | `useScrollReveal.ts:13-15`, `revealScroll.ts:17-18` | R2-C5: rolagem guardada maior que a real quando o conteúdo encolhe. Só acontece se o `ScrollView` limitou a rolagem ao novo máximo; nesse ponto a área mostra o fim do conteúdo, e todo seletor fica pelo menos 32 acima dele (16 de `padding` do card e 16 do conteúdo). Então o alvo nunca passa do máximo e a decisão "fica" é a certa com o valor velho ou com o real. Cheguei a pôr o máximo do conteúdo na função pura e desfiz: a decisão saía igual em todos os casos | Nada. O R2-C5 continua no `/test` |
| 🟢 | `useScrollReveal.ts:13-15` | Rolagem guardada menor que a real, se o último evento de rolagem não chegou antes do toque. Aí o alvo pode ficar entre o valor guardado e o real e a tela sobe alguns pontos. O react-native-web manda um `onScroll` final 100 ms depois do último `scroll` (`ScrollViewBase.js:92, 115-118`); no nativo, a leitura não fecha | Verificar no `/test` (tocar logo depois de soltar uma rolagem) |
| ✅ | `src/ui/components/Screen.tsx:23-24,66-68` | Raio do `onScroll`. Só a `if-then` passa a prop. Nas outras telas o `ScrollView` recebe `onScroll` e `scrollEventThrottle` indefinidos, como antes, e o aviso do react-native-web (`exports/ScrollView/index.js:427-428`) só aparece com `onScroll` definido e sem throttle | Nada |
| ✅ | `app/(onboarding)/if-then.tsx:26-28,90,101,115,126` | Um `ref` por tipo de seletor basta, porque `answering` e `editing` guardam uma quest cada. Ao trocar de card no mesmo toque, o React solta o `ref` do seletor que fecha antes de ligar o do que abre, e o `onLayout` do novo dispara depois. Hooks antes dos retornos antecipados | Nada |
| ✅ | `revealScroll.ts`, `__tests__/revealScroll.test.ts` | Função pura, margem pelo token `space[4]`, nunca rola para cima por construção. Os 9 casos cobrem o O1 (alvo 387), a borda exata da margem, a rolagem para cima e as medidas inválidas. O teste fica em `src/features/onboarding/__tests__/`, que o `vitest.config.ts` inclui | Nada |
| ✅ | `useScrollReveal.ts:27-28` | O comentário explica por que a medida não usa o `onLayout` do card. Não cita o fluxo | Nada |

Nada bloqueante. Nenhuma correção de código nesta rodada: a única mudança que fiz no código (o máximo do conteúdo na
`revealScroll`) foi desfeita, e os arquivos estão como o `/develop` deixou.

### Pendência manual

`docs/PENDING.md`: troquei a LFS-P2 do bloco da `low-findings-sweep` pelo texto do R2.8 do plano. O item passa a
cobrir o card do meio, o card já à vista e o último card. Os outros dois itens do bloco ficaram como estavam.

### Verificar no `/test`

Os critérios R2-C1 a R2-C8 do plano (§ R2.7), mais estes pontos:

| Ponto | Repro sugerido | Esperado |
|-------|----------------|----------|
| R2-C5 com o conteúdo encolhendo no fim | 375 × 667: abrir "Já faço isso" de meditar (último card), deixar a tela no fim e abrir "Mudar o momento" do card de cima, que já está à vista | O seletor de meditar fecha, a rolagem cai para o novo máximo e não sobe além disso; os chips do card de cima ficam inteiros acima do rodapé |
| Toque logo depois de uma rolagem | Rolar à mão até o botão de um card do meio ficar colado no rodapé e tocar nele logo ao soltar | A tela não sobe; desce só o necessário |
| Aviso do react-native-web | Abrir a `if-then` com o console aberto | Nenhuma linha "You specified `onScroll` on a <ScrollView> but not `scrollEventThrottle`" |
| Outras telas com `Screen` | Rolar a Hoje e a `plan-review` | Rolagem igual à de antes, sem aviso no console |

### Gates

Medidos nesta rodada:

- `pnpm check`: 463 arquivos, "No fixes applied", código de saída 0, nenhuma linha "Found".
- `pnpm typecheck`: código de saída 0.
- `pnpm test`: não rodado (é do `/test`).
- `git diff --cached --stat`: só os seis renames.

### Estratégia de branch: ajuste

O bloco da `low-findings-sweep` já está no `docs/PENDING.md` do working tree, logo depois dos itens da milestones.
Para as duas branches, antes do commit 10 da milestones o orquestrador copia o bloco (os três itens com origem
`low-findings-sweep`) para um arquivo temporário fora do repo e apaga esses itens do `PENDING.md`. Depois do
`git switch -c fix/low-findings-sweep origin/main`, cola o bloco no fim da seção "Aberto". O resto da estratégia
segue como na rodada 1. Na alternativa de uma branch só, o `PENDING.md` vai inteiro no commit 10 da milestones e o
commit 7 desta feature some.

### Plano de commits (substitui o da rodada 1)

Branch `fix/low-findings-sweep`, a partir de `origin/main`, depois dos 12 commits da milestones. Antes do primeiro,
`git diff --cached --stat` vazio.

1. `refactor(engine): compare fitness levels with indexOf in the answers upgrade`
   - `src/engine/questionnaire/upgrade.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`
2. `feat(ui): expose the screen scroll view ref and scroll events`
   - `src/ui/components/Screen.tsx`
3. `fix(app): hide the header over the opening route`
   - `app/_layout.tsx`
4. `fix(app): scroll the open plan card picker into view`
   - `app/(onboarding)/if-then.tsx`
   - `src/features/onboarding/CurrentDaysPicker.tsx`
   - `src/features/onboarding/AnchorPicker.tsx`
   - `src/features/onboarding/useScrollReveal.ts`
   - `src/features/onboarding/revealScroll.ts`
   - `src/features/onboarding/__tests__/revealScroll.test.ts`
5. `fix(app): keep the suggested plan when the picked value is already in effect`
   - `src/features/onboarding/inEffect.ts`
   - `src/features/onboarding/__tests__/inEffect.test.ts`
   - `src/features/onboarding/usePlanDraft.ts`
6. `fix(app): hide the energy fallback icon from screen readers`
   - `src/features/today/EnergySheet.tsx`
7. `docs(docs): add the manual checks of the low findings sweep`
   - `docs/PENDING.md` (só o bloco da `low-findings-sweep`, com a LFS-P2 reescrita)
8. `docs(features): low-findings-sweep`
   - `docs/features/low-findings-sweep/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`,
     `test/` e o que o `/test` da rodada 2 acrescentar). Varrer de novo por dado sensível antes do commit.

Título de PR sugerido: `fix(app): clear five low findings in onboarding, opening and energy sheet`.

Commits realizados: _(o orquestrador preenche)_
