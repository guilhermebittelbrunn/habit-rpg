# Handoff: varredura de achados baixos (`low-findings-sweep`)

Implementação dos cinco itens do `analyze/plan.md`, na ordem engine → ui → app. Sem data, health ou i18n. Nenhum
arquivo do diff da `milestones-next-cycle` foi editado e o índice ficou como estava (os seis renames continuam
preparados; `git diff --cached --stat` mostra só eles).

## Blueprint → arquivos

| Item | Arquivo | Mudança |
|------|---------|---------|
| 5 | `src/engine/questionnaire/upgrade.ts` | `findIndex` trocado por `indexOf` sobre a constante local `levels: readonly unknown[]` (LFS-D6) |
| 5 | `src/engine/__tests__/answersUpgrade.test.ts` | Caso novo: B2 número (`3`) e lista (`["beginner"]`) passam sem mudança |
| 2 | `src/ui/components/Screen.tsx` | Prop opcional `scrollRef?: Ref<ScrollViewInstance>`, ligada ao `ScrollView` quando `scroll` é verdadeiro |
| 1 | `app/_layout.tsx` | `Stack.Screen name="index"` com `headerShown: false` e `title: t("common.appName")` (LFS-D1) |
| 2 | `src/features/onboarding/CurrentDaysPicker.tsx`, `AnchorPicker.tsx` | Prop opcional `onLayout` no `View` raiz |
| 2 | `app/(onboarding)/if-then.tsx` | `useRef` antes dos retornos antecipados; só o seletor do último card recebe `onLayout` que chama `scrollToEnd({ animated: true })` (LFS-D2) |
| 3 | `src/features/onboarding/inEffect.ts` (novo) | Funções puras `isAnchorInEffect` e `isCurrentDaysInEffect`, que comparam com `planned.anchor` e `currentDays.value` (LFS-D4) |
| 3 | `src/features/onboarding/usePlanDraft.ts` | `setAnchor` e `setCurrentDays` retornam sem chamar `edit` quando o valor pedido já está em vigor; JSDoc de uma linha em cada um na `ReadyPlanDraft` |
| 3 | `src/features/onboarding/__tests__/inEffect.test.ts` (novo) | Seis casos montados com o motor real (`composePlan` + `currentDaysQuestion`) |
| 4 | `src/features/today/EnergySheet.tsx` | `EnergyIcon` do fallback dentro de `<View {...hiddenFromAccessibility}>` (LFS-D5) |

## Regras do motor

Nenhuma regra nova nem alterada. O item 5 troca a implementação e mantém a igualdade estrita. Teste:
`pnpm exec vitest run src/engine/__tests__/answersUpgrade.test.ts` → 19 passed (17 que já existiam + os 2 do
`it.each` novo).

## Schema

Nenhuma migration. Nenhum dado gravado muda.

## Códigos de erro e i18n

Nenhum código de erro novo, nenhuma chave nova. O título da rota `index` reaproveita `common.appName`.

## Desvios em relação ao plano

- **Item 3: a comparação saiu do corpo do hook para `src/features/onboarding/inEffect.ts`.** O plano punha um
  `questOf` inline no `usePlanDraft`. Extraí as duas comparações como funções puras para cobrir com Vitest sem
  React, no mesmo padrão do `centeredOffset.ts`. O comportamento é o do pseudo-diff. O teste monta o caso do O1
  (seleção sem `currentDays` nem `anchor` gravados) com o motor real e confirma que a sugestão e a âncora padrão
  contam como em vigor, que é o ponto da LFS-D4.
- Nenhuma decisão do plano contradiz o código. LFS-D1 a D6 foram seguidas como escritas.

## Decisões em aberto e observações

- **Mensagem de erro de edição depois de um toque sem efeito.** Antes, tocar no chip marcado passava por `edit`, que
  limpava o `editErrorCode` quando a gravação dava certo. Agora o toque sem efeito retorna antes e deixa a mensagem
  de um erro anterior na tela. O caso exige uma edição que falhou antes, o que não acontece no uso normal. Não mudei;
  fica como observação para o `/review`.
- **O `onLayout` do seletor do último card dispara de novo se o seletor mudar de tamanho** (rotação, troca de fonte),
  e a tela volta a rolar até o fim. Com o seletor aberto, rolar até o fim é o comportamento pedido, então deixei.
- LFS-Q1 a Q3 seguem como o plano adotou. Os critérios 🔒 LFS-P1 a P3 não foram registrados no
  `docs/PENDING.md` (o orquestrador faz isso).

## Validação

Comandos rodados nesta etapa:

- `pnpm gates` → Biome sem achado, `tsc --noEmit` sem erro, Vitest com 80 arquivos e 1879 testes passando.
- `pnpm check` isolado → "Checked 460 files ... No fixes applied", sem a linha "Found 1 info" do `useIndexOf`.
- `pnpm typecheck` isolado → código de saída 0.
- `pnpm exec vitest run src/features/onboarding/__tests__/inEffect.test.ts` → 6 passed.
- `git diff --cached --stat` → só os seis renames de `specs/` para `docs/features/`.

Não rodei smoke no `pnpm web`. Nenhum comportamento de tela abaixo foi observado nesta etapa.

## A verificar no `/test`

| Item | Repro sugerido | Esperado |
|------|----------------|----------|
| 1 | Recarregar `/` com programa em andamento e com banco limpo, CPU 6× mais lenta, gravando a linha do tempo do DOM | Nenhum cabeçalho nem texto "index" em quadro algum; `document.title` sem "index" |
| 2 | `if-then` com meditar como último card: rolar até o fim e abrir "Já faço isso"; repetir com "Mudar o momento" (S11 com dois momentos ou mais) | O último chip fica acima do rodapé sem rolagem manual; abrir o seletor de um card do meio não rola a tela |
| 2 | O mesmo, a 375 × 667, num card do meio colado no rodapé | Se os chips ficarem escondidos, registrar como observação (LFS-D2) |
| 3 | Plano sem resposta: abrir "Já faço isso" de meditar, tocar no chip marcado, ir a "Revisar o plano"; repetir com a âncora atual; depois tocar num chip diferente | Chip marcado: o seletor fecha e a `plan-review` não mostra "Voltar ao plano sugerido". Chip diferente: o botão aparece |
| 4 | Edição local descartável tirando `energy_low` do `EXTRA_ART` em `src/features/illustrations/scenes.ts`, abrir a folha de energia, desfazer e conferir `git diff` vazio no arquivo | O `svg` tem ancestral com `aria-hidden="true"` e some do snapshot de acessibilidade; o rótulo da opção continua lido |
| 2 | `scrollToEnd` chamado no `onLayout` do seletor no react-native-web | O tamanho do conteúdo já inclui os chips quando a rolagem roda. Se a rolagem parar antes do último chip, o `onLayout` está chegando cedo demais |

## Pendências manuais novas

As mesmas do plano, sem acréscimo: LFS-P1 (abertura a frio sem cabeçalho no Expo Go), LFS-P2 (rolagem animada até o
seletor do último card no Expo Go) e LFS-P3 (VoiceOver na folha de energia com o fallback, que só aparece com build
alterado).

## Rodada 2

Implementação da seção "Rodada 2" do plano (R2.1 a R2.11): o seletor aberto em qualquer card da `if-then` fica acima
do rodapé. Só o item 2 muda. Os itens 1, 3, 4 e 5 ficam como na rodada 1. Ordem ui → app. Nenhum arquivo da
`milestones-next-cycle` foi editado, e o índice continua só com os seis renames (`git diff --cached --stat` → 6
arquivos, 0 inserções).

### Blueprint → arquivos

| Arquivo | Mudança |
|---------|---------|
| `src/ui/components/Screen.tsx` | Prop opcional `onScroll`; `scrollEventThrottle={16}` só quando ela vem (LFS-D13) |
| `src/features/onboarding/revealScroll.ts` (novo) | Função pura: `stay`, `scroll` com o `y` mínimo, ou `unmeasured` para medida não finita ou altura zero |
| `src/features/onboarding/__tests__/revealScroll.test.ts` (novo) | 9 casos (ver Validação) |
| `src/features/onboarding/useScrollReveal.ts` (novo) | `scrollRef`, `onScroll`, que só grava a rolagem num `ref`, e `reveal(target, atEnd)`. A área vem de `measure` do `ScrollView` e a posição de `measureLayout` contra `getInnerViewRef()` (LFS-D7). Usa margem `space[4]`, `scrollToEnd` no último card (LFS-D9) e recuo igual à rodada 1 (LFS-D10) |
| `src/features/onboarding/CurrentDaysPicker.tsx`, `AnchorPicker.tsx` | Prop `ref?: Ref<HostInstance>` no `View` raiz (LFS-D12) |
| `app/(onboarding)/if-then.tsx` | Usa o hook. Um `ref` por tipo de seletor, `onLayout` chama `reveal.reveal(ref.current, isLast)`. O `revealEnd` e o comentário da rodada 1 saíram |

### Desvios em relação ao plano

Nenhum. O `tsc` aceitou `getInnerViewRef()` como argumento do `measureLayout` sem `as` (`pnpm typecheck` com código
de saída 0). Também conferi no react-native-web instalado o que o R2.2 afirma:

- `getInnerViewRef` é anexado ao nó (`exports/ScrollView/index.js:364` e `:447`).
- `measureLayout` roda num `setTimeout(0)` e não chama o `onFail` (`exports/UIManager/index.js:32-47` e `:90-91`).
- O `getRect` desconta o `scrollTop` de cada ancestral (`:12-30`), então ele se cancela entre o seletor e o conteúdo.

Isso é leitura de código, não execução.

Diferenças de texto sem efeito em comportamento: o JSDoc do hook e o do parâmetro `atEnd` estão redigidos de outro
jeito, e o teste do O1 converte coordenadas de tela para coordenadas do conteúdo com um topo de área arbitrário, que se
cancela na conta.

### Validação

- `pnpm exec vitest run src/features/onboarding/__tests__/revealScroll.test.ts` → 9 passed. Cobre:
  - não rola quando cabe;
  - caso do O1 (rolagem 257, área até 598, seletor de 44 com fundo em 712) → `y` 387;
  - depois de rolar, o fundo fica em 582 (598 − 16);
  - fundo exatamente na margem não rola;
  - nunca rola para cima;
  - quatro medidas inválidas → `unmeasured`.
- `pnpm gates` → código de saída 0. Biome: "Checked 463 files ... No fixes applied", sem "Found". `tsc` sem erro.
  Vitest: 81 arquivos e 1889 testes passando (rodada 1: 80 e 1879). Dos 10 testes a mais, 9 são do
  `revealScroll.test.ts`. O outro é um caso do `inEffect.test.ts`, que entrou entre as rodadas e não foi escrito
  nesta etapa: `pnpm exec vitest run src/features/onboarding/__tests__/inEffect.test.ts src/engine/__tests__/answersUpgrade.test.ts`
  → 26 passed (19 + 7, contra 19 + 6 na rodada 1).

Não rodei smoke no `pnpm web` nesta rodada. Nenhum comportamento de tela foi observado.

### A verificar no `/test`

Os critérios R2-C1 a R2-C8 do plano (§ R2.7), sem acréscimo. Pontos em que a leitura do código deixa dúvida:

- **R2-C5 no nativo.** Quando o seletor do último card fecha e o conteúdo encolhe, o `ScrollView` pode reposicionar
  a rolagem sem emitir `onScroll`. Se isso acontecer, o `ref` com a rolagem atual fica maior que a real e o seletor
  seguinte pode decidir "fica" com os chips escondidos. No web, o navegador emite `scroll` quando o `scrollTop` é
  limitado, então o caso deve passar; no iPhone, cai na LFS-P2.
- **R2-C7 (recuo).** O recuo também roda quando `scrollRef.current` existe e o `measureLayout` falha, mas não quando
  o próprio `scrollRef` é nulo (aí nada rola, nem no último card). Na `if-then` o `ScrollView` está sempre montado
  com `scroll`, então o caso nulo não deve ocorrer.
- **Aviso do react-native-web.** Com `scrollEventThrottle={16}`, o console não deve mostrar "You specified `onScroll`
  on a <ScrollView> but not `scrollEventThrottle`".

### Pendências manuais

A LFS-P2 reescrita do § R2.8 substitui a anterior. O texto proposto está no plano; quem edita o `docs/PENDING.md` é o
`/review`.
