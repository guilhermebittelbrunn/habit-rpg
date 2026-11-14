# Plano: varredura de achados baixos (`low-findings-sweep`)

Sem spec de origem. A entrada são os achados sem dono de `specs/BACKLOG.md` § "Pendências e achados" (linhas 255,
257 e 258), que a auditoria atribuiu a esta tarefa. Tamanho P. Plano feito numa rodada autônoma do `/cycle`, sem
perguntas ao usuário: cada decisão segue a escada plano de origem → padrão do repo → menor raio de impacto e fica
registrada em "Decisões" e "Perguntas em aberto".

## Etapa 1: análise

### 1. Contexto

Cinco achados baixos que os `/test` da PR #5 deixaram sem dono. Nenhum bloqueia o uso, mas cada um aparece em uso
normal ou suja o `pnpm check`.

| # | Achado | Origem | Reproduz pela leitura? |
|---|--------|--------|------------------------|
| 1 | Cabeçalho "index" sobre a abertura | A1 de `docs/features/app-icon-splash/test/report.md:70` | Sim. `app/_layout.tsx:39-76` declara `(tabs)`, `(onboarding)`, `review`, `quest`, `cycle-end` e `settings`, mas não `index`. O `Stack` não define `headerShown` em `screenOptions` (`:39-45`), então a rota `/` (`app/index.tsx`) herda o cabeçalho padrão com o nome da rota. A `index` mostra `AppOpening` enquanto o gate carrega (`app/index.tsx:9`), e é aí que o cabeçalho empurra a marca |
| 2 | Seletor do último card abre embaixo do rodapé | O2 de `docs/features/baseline-current-frequency/test/report.md:88` | Sim. `app/(onboarding)/if-then.tsx:31-36` usa `IllustratedScreen` com `scroll` e `footer`; o `Screen` (`src/ui/components/Screen.tsx:58-70`) fixa o rodapé fora do `ScrollView`. Abrir o seletor do último card aumenta o conteúdo abaixo da área visível e nada rola até ele |
| 3 | Tocar no chip já marcado marca o plano como editado | O1 do mesmo report (`:84`) | Sim. O `onSelect` dos dois seletores (`if-then.tsx:87-90` e `:110-113`) chama `draft.setCurrentDays`/`draft.setAnchor` sempre. Os dois passam pelo `edit` de `usePlanDraft.ts:123-130`, que grava a seleção na sessão; `isEdited` é `edited !== null` (`:139`), e a `plan-review` mostra "Voltar ao plano sugerido" (`app/(onboarding)/plan-review.tsx:29`) |
| 4 | `EnergyIcon` do fallback visível para o leitor de tela | O3 de `docs/features/art-today-states/test/report.md:80` | Sim. `src/features/today/EnergySheet.tsx:70` desenha o `EnergyIcon` solto; o `EnergyIcon` (`src/ui/icons/TodayIcons.tsx:47`) é um `Svg` sem nenhuma prop de acessibilidade. O ramo do retrato usa `CroppedImage`, que aplica `hiddenFromAccessibility` (`src/ui/components/CroppedImage.tsx:30`) |
| 5 | Info `useIndexOf` do Biome | `specs/BACKLOG.md:258` | Sim. `pnpm check` medido nesta análise: "Found 1 info", `lint/complexity/useIndexOf` em `src/engine/questionnaire/upgrade.ts:25:17`, correção marcada como insegura |

**Objetivo.** Os cinco somem: a abertura sem cabeçalho, o seletor do último card à vista quando abre, toque no chip
já marcado sem efeito no plano, o ícone do fallback fora do leitor de tela e o `pnpm check` sem info.

**Corte mínimo.** Os cinco itens acima, nenhum fora. O item 3 é o único com leitura de produto; ficou no corte pela
decisão LFS-D3.

**Fora de escopo** (da instrução do `/cycle`, sem mudança): `rescueQuests`, O2/O3 da `milestones`, indicador de
~70 ms antes da Hoje (A2 da `app-icon-splash`), achados só de web com falha de asset (A1/A2 da `quantity-progress`,
quadro vazio da `all_done`), RV-D1, streak no ciclo novo, NC-Q9. Também ficam fora a miniatura dos avisos com raio 8
(mesma linha 257 do `BACKLOG.md`, sem dono) e qualquer rolagem automática nos cards que não são o último (LFS-D2).

**Valor no dia a dia.** O item 2 é o único que a pessoa sente no primeiro uso: na última quest do plano, "Já faço
isso" parece não responder. Os itens 1 e 3 são ruído visual e um botão "Voltar ao plano sugerido" que não volta a
nada. Os itens 4 e 5 são higiene.

### 2. Camadas, Expo Go e dependências

| Camada | Toca? | O quê |
|--------|-------|-------|
| engine | sim | `src/engine/questionnaire/upgrade.ts` (item 5) e um caso novo em `src/engine/__tests__/answersUpgrade.test.ts` |
| data | não | |
| health | não | |
| ui | sim | `src/ui/components/Screen.tsx`: prop opcional `scrollRef` (item 2) |
| app | sim | `app/_layout.tsx` (1), `app/(onboarding)/if-then.tsx` (2), `src/features/onboarding/CurrentDaysPicker.tsx` e `AnchorPicker.tsx` (2), `src/features/onboarding/usePlanDraft.ts` (3), `src/features/today/EnergySheet.tsx` (4) |
| i18n | não | Nenhuma chave nova. O título da rota `index` reaproveita `common.appName`, já usado em `app/_layout.tsx:46-47` |

Roda no Expo Go: sim, nenhuma dependência nova. Nenhuma migration, nenhum dado gravado muda, export intacto.
Dependências entre features: nenhuma pendente; as features de origem (`app-icon-splash`, `baseline-current-frequency`,
`art-today-states`) estão em `main` (commit `0d05e1a`).

**Disputa de arquivo com o diff atual (`milestones-next-cycle`, sem commit): nenhuma no código.** Conferido contra
`git status --short`: nenhum dos dez arquivos de código deste plano aparece no diff (o diff toca `app/cycle-end.tsx`,
`src/ui/components/Button.tsx`, `src/engine/{types,insight,progression,xp}`, `src/features/{milestones,celebrations,
insight,profile,app}`, `src/data/repositories`, `src/i18n/{pt-BR,en}.ts`, testes do motor e de dados, `specs/*` e
`docs/{PENDING,SCREENS}.md`). O único ponto de contato é documental: `docs/PENDING.md`, se os critérios 🔒 deste plano
forem registrados lá (ver LFS-Q3). `specs/BACKLOG.md` também está no diff, e este plano não o edita (o fechamento dos
achados é do `/spec --sync`). Os seis renames preparados no índice ficam como estão; nenhuma etapa desta tarefa roda
`git add`.

### 3. Dados

N/A.

### 4. Motor

Nenhuma regra nova ou alterada. O item 5 é uma troca de implementação com o mesmo comportamento:

- `findIndex((level) => level === answers.B2)` e `indexOf(answers.B2)` usam a mesma igualdade estrita. A única
  diferença teórica entre os dois é `NaN`, e nos dois casos o resultado é `-1`.
- O `indexOf` direto não compila: `FITNESS_LEVELS_V1` é uma tupla de literais (`src/engine/questionnaire/options.ts:21`)
  e `answers.B2` é `unknown`. Por isso o Biome marca a correção como insegura. A troca à mão alarga o tipo numa
  constante local (`const levels: readonly unknown[] = FITNESS_LEVELS_V1`), sem `as`.
- Cobertura que já existe em `answersUpgrade.test.ts:75-95`: as quatro posições, B2 ausente e B2 texto desconhecido.
  Falta B2 que não é texto (número ou lista), que entra como caso novo para travar o comportamento na troca.

Regras do motor tocadas: nenhuma. Fixtures `life-reset-run-1/2`: não afetadas.

### 5. Telas

#### 5.1 Rotas

Nenhuma rota nova. `index` ganha `Stack.Screen` com `headerShown: false` e `title: t("common.appName")`, como as rotas
irmãs (`app/_layout.tsx:46-47`). O título também passa a ser o do documento no web, no lugar de "index".

#### 5.2 Dados na tela

`usePlanDraft` (item 3): `setCurrentDays` e `setAnchor` deixam de chamar `edit` quando o valor pedido já é o que está
em vigor para a quest. "Em vigor" é o que a tela marca: `currentDays.value` (`src/engine/planner/edit.ts:80-81`, a
resposta ou a sugestão, limitada ao máximo) e `planned.anchor` (âncora escolhida ou a padrão). A comparação usa
`composed.quests`, que o hook já tem. A tela continua fechando o seletor depois do toque.

A comparação fica no hook, não no motor: `setQuestAnchor` e `setQuestCurrentDays` recebem a seleção, e a âncora padrão
não está gravada nela (`QuestSelection.anchor` é opcional, `src/engine/types.ts:265`). Devolver a mesma referência no
motor não bastaria, porque a primeira gravação de uma seleção igual à sugerida já liga `isEdited`.

#### 5.3 Componentes e estados

- **Item 2.** `Screen` aceita `scrollRef?: Ref<ScrollViewInstance>` e passa ao `ScrollView` quando `scroll` é verdadeiro.
  `IllustratedScreen` já repassa as props (`src/ui/components/IllustratedScreen.tsx:9-10`). `CurrentDaysPicker` e
  `AnchorPicker` aceitam `onLayout?` opcional no `View` raiz. Na `if-then`, só o seletor do último card recebe um
  `onLayout` que chama `scrollRef.current?.scrollToEnd({ animated: true })`. O `onLayout` dispara depois que o seletor
  ganha tamanho, então o fim do conteúdo já inclui os chips. O padrão de `ref` em `ScrollView` com rolagem programática
  já existe em `src/features/onboarding/StartDatePicker.tsx:27-41`.
- **Item 4.** O `EnergyIcon` do fallback vai dentro de um `View` com `{...hiddenFromAccessibility}`
  (`src/ui/components/Scene.tsx:21-26`), o mesmo objeto usado em `TodayAllDoneScene.tsx:14` e `ContractMedal.tsx:27`.
  O `OptionRow` já tem rótulo próprio (`OptionRow.tsx:42-44`), então nada se perde para o leitor de tela. O
  `EnergyIcon` da pílula do cabeçalho (`TodayHeader.tsx:51`) fica como está: não foi apontado.
- **Toque repetido.** Item 3 é exatamente o toque repetido no chip marcado: fecha o seletor, não muda o plano, não
  liga `isEdited`. Tocar outro chip continua marcando edição.

Estados de tela: nenhum novo. Sem mudança de fluxo, então o `docs/SCREENS.md` não muda (e ele está no diff da
`milestones-next-cycle`).

#### 5.4 i18n e acessibilidade

Nenhuma chave nova. Acessibilidade: item 4 tira um `svg` decorativo da árvore; item 2 não muda foco (o `scrollToEnd`
não move o foco do VoiceOver).

### 6. Saúde, notificações e privacidade

N/A.

### 7. Testes (Vitest)

| Teste | Nível | Arquivo |
|-------|-------|---------|
| B2 que não é texto (número e lista) passa sem mudança na subida da versão 1 | motor | `src/engine/__tests__/answersUpgrade.test.ts` |
| As quatro posições, B2 ausente e B2 desconhecido seguem passando sem alteração | motor (já existe) | idem, `:75-95` |

Itens 1 a 4 são de tela e hook; pelo `AGENTS.md` § Testes, telas não têm teste unitário na v1. Vão para o `/test`.

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`.

| Item | Como produzir | Esperado |
|------|---------------|----------|
| 1 | Recarregar em `/` com programa em andamento e com primeiro uso (banco limpo), CPU 6× mais lenta como no A1, gravando a linha do tempo do DOM | Nenhum elemento de cabeçalho e nenhum texto "index" em nenhum quadro; `document.title` sem "index" |
| 2 | Onboarding até a `if-then` com um plano cujo último card pergunta "Já faço isso" (o repro do O2 usa meditar por último). Rolar até o fim, tocar em "Já faço isso" do último card. Repetir com "Mudar o momento" (S11 com dois momentos ou mais) | Sem rolar à mão, o último chip fica acima do topo do rodapé "Revisar o plano"; os chips respondem ao toque. Abrir o seletor de um card do meio não rola a tela |
| 3 | Plano sem resposta. Abrir "Já faço isso" de meditar, tocar no chip marcado, ir a "Revisar o plano". Repetir com a âncora atual. Depois tocar num chip diferente | Com o chip marcado: o seletor fecha, a legenda não muda e a `plan-review` não mostra "Voltar ao plano sugerido". Com um chip diferente: o botão aparece, como antes |
| 4 | Edição local descartável em `src/features/illustrations/scenes.ts`: tirar `energy_low` do `EXTRA_ART` para cair no fallback. Abrir a folha de energia. Desfazer a edição no fim e conferir `git diff` vazio no arquivo | O `svg` do ícone tem um ancestral com `aria-hidden="true"` e não aparece no snapshot de acessibilidade; o rótulo da opção continua lido |
| 5 | `pnpm check` e `pnpm test` | `pnpm check` sem "Found 1 info"; `answersUpgrade.test.ts` verde |

Observação para o `/test`: a 375 × 667, abrir o seletor de um card do meio que esteja colado no rodapé. Se os chips
ficarem escondidos sem pista visual, registrar como observação (LFS-D2), sem reprovar.

Só no iPhone (🔒):

- **LFS-P1.** Expo Go, abertura a frio com programa em andamento: nenhuma barra de cabeçalho acima da marca.
- **LFS-P2.** Expo Go, `if-then`, último card: o seletor aparece rolado à vista, com animação suave.
- **LFS-P3.** VoiceOver na folha de energia com o fallback. O fallback só aparece sem a arte, que vai empacotada,
  então no aparelho isso só se verifica com um build alterado. Fica aceito pela leitura do código e pela passada no
  web; registrar como não verificável no iPhone sem edição.

### 9. Critérios de aceite

O `/test` escreve no formato §9.1 a partir da tabela do §8, um critério por item, mais a regressão do item 3 (chip
diferente continua marcando edição) e o caso novo do item 5.

## Etapa 2: blueprint

### 10.1 Contrato

Nenhum tipo do motor muda. Props novas, ambas opcionais:

```ts
// src/ui/components/Screen.tsx
import type { Key, ReactNode, Ref } from "react";
import { ScrollView, type ScrollViewInstance, StyleSheet, View } from "react-native";

export interface ScreenProps {
  // ...
  /** The content ScrollView, when `scroll` is on. */
  scrollRef?: Ref<ScrollViewInstance>;
}

// src/features/onboarding/CurrentDaysPicker.tsx e AnchorPicker.tsx
onLayout?: (event: LayoutChangeEvent) => void;
```

### 10.2 Pseudo-diffs

**engine: `src/engine/questionnaire/upgrade.ts`**

```diff
 function trainingDaysFromFitnessLevel(answers: Readonly<Record<string, unknown>>): Record<string, unknown> {
-  const index = FITNESS_LEVELS_V1.findIndex((level) => level === answers.B2);
+  const levels: readonly unknown[] = FITNESS_LEVELS_V1;
+  const index = levels.indexOf(answers.B2);
   const days = TRAINING_DAYS[index];
```

**engine: `src/engine/__tests__/answersUpgrade.test.ts`**

```ts
it.each([[3], [["beginner"]]])("B2 %j que não é texto passa sem mudança", (b2) => {
  expect(upgradeAnswers({ ...V1_PAYLOAD, B2: b2 }, 1).B2).toEqual(b2);
});
```

**ui: `src/ui/components/Screen.tsx`**

```diff
 export function Screen({
   ...
   centerContent = false,
+  scrollRef,
 }: ScreenProps) {
 ...
         <ScrollView
           key={contentKey}
+          ref={scrollRef}
           style={styles.fill}
```

**app: `app/_layout.tsx`**

```diff
       >
+        <Stack.Screen name="index" options={{ headerShown: false, title: t("common.appName") }} />
         <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t("common.appName") }} />
```

**app: `src/features/onboarding/CurrentDaysPicker.tsx` (e igual no `AnchorPicker.tsx`)**

```diff
+  onLayout?: (event: LayoutChangeEvent) => void;
 ...
-    <View style={styles.row} accessibilityRole="radiogroup">
+    <View style={styles.row} accessibilityRole="radiogroup" onLayout={onLayout}>
```

**app: `app/(onboarding)/if-then.tsx`**

```diff
+  const scrollRef = useRef<ScrollViewInstance>(null);
   if (draft.status === "loading") ...
+  const lastQuestId = draft.quests.at(-1)?.planned.questId;
+  // The last card sits right above the pinned footer: an opened picker there starts out of sight.
+  const revealEnd = () => scrollRef.current?.scrollToEnd({ animated: true });
   ...
     <IllustratedScreen
+      scrollRef={scrollRef}
   ...
+        const revealIfLast = planned.questId === lastQuestId ? revealEnd : undefined;
   ...
                 <CurrentDaysPicker
+                  onLayout={revealIfLast}
   ...
               <AnchorPicker
+                onLayout={revealIfLast}
```

O `useRef` vai antes dos retornos antecipados (regra dos hooks). O comentário é opcional; se ficar, é o do diff, que
diz o porquê.

**app: `src/features/onboarding/usePlanDraft.ts`**

```diff
   const { selection } = composed;
+  const questOf = (questId: QuestId) => composed.quests.find((quest) => quest.planned.questId === questId);
   ...
-    setAnchor: (questId, anchor) =>
-      edit(() => setQuestAnchor(inputs.planner.signals, selection, questId, anchor)),
-    setCurrentDays: (questId, days) => edit(() => setQuestCurrentDays(selection, questId, days)),
+    setAnchor: (questId, anchor) => {
+      if (questOf(questId)?.planned.anchor === anchor) return;
+      edit(() => setQuestAnchor(inputs.planner.signals, selection, questId, anchor));
+    },
+    setCurrentDays: (questId, days) => {
+      if (questOf(questId)?.currentDays?.value === days) return;
+      edit(() => setQuestCurrentDays(selection, questId, days));
+    },
```

Os comentários JSDoc de `setAnchor`/`setCurrentDays` na interface `ReadyPlanDraft` podem ganhar uma linha: "Picking
the value already in effect changes nothing."

**app: `src/features/today/EnergySheet.tsx`**

```diff
+import { hiddenFromAccessibility } from "@/ui/components/Scene";
 ...
                 ) : (
-                  <EnergyIcon level={level} color={colors.accent} />
+                  <View {...hiddenFromAccessibility}>
+                    <EnergyIcon level={level} color={colors.accent} />
+                  </View>
                 )
```

### 10.3 Árvore de arquivos

```
src/engine/questionnaire/upgrade.ts                 (item 5)
src/engine/__tests__/answersUpgrade.test.ts         (item 5)
src/ui/components/Screen.tsx                        (item 2)
app/_layout.tsx                                     (item 1)
app/(onboarding)/if-then.tsx                        (item 2)
src/features/onboarding/CurrentDaysPicker.tsx       (item 2)
src/features/onboarding/AnchorPicker.tsx            (item 2)
src/features/onboarding/usePlanDraft.ts             (item 3)
src/features/today/EnergySheet.tsx                  (item 4)
docs/features/low-findings-sweep/                   (artefatos)
```

### 10.4 Ordem de implementação e commits

1. `refactor(engine): compare fitness levels with indexOf in the answers upgrade` (upgrade + teste)
2. `feat(ui): expose the screen scroll view ref`
3. `fix(app): hide the header over the opening route`
4. `fix(app): scroll the last plan card picker into view`
5. `fix(app): keep the suggested plan when the picked answer is already in effect`
6. `fix(app): hide the energy fallback icon from screen readers`
7. `docs(features): low-findings-sweep`

Sem i18n, data ou health. Os commits saem depois dos da `milestones-next-cycle` ou com o índice limpo, conforme o
`git-commits.md`.

### 10.5 Pós-entrega

- Build novo: não. O Expo Go pega a mudança.
- Migration, backup, permissão: nenhum.
- Rollback: reverter os commits basta; nada gravado muda.
- Critérios 🔒 LFS-P1 a LFS-P3 para o roteiro manual (ver LFS-Q3 sobre onde registrar).

## Decisões

| id | decisão | alternativa descartada | por quê |
|----|---------|------------------------|---------|
| LFS-D1 | Item 1 com `headerShown: false` e `title: t("common.appName")` na `index` | `headerShown: false` em `screenOptions` do `Stack` raiz | Muda só a rota com o problema. A `settings` depende do cabeçalho padrão (`app/_layout.tsx:54-71`) |
| LFS-D2 | Item 2 rola até o fim só no último card | Rolagem genérica até o seletor em qualquer card, com `measureLayout` contra o conteúdo do `ScrollView` | O achado é do último card, o único sem conteúdo abaixo. A medida genérica depende de `measureLayout` no react-native-web e no Fabric, com mais código e mais risco. Cards do meio ficam como observação no `/test` |
| LFS-D3 | Item 3 no corte, com a comparação no `usePlanDraft` | Tirar do corte como decisão de produto; ou comparar na tela | O §5.2 do plano da `baseline-current-frequency` diz "responder marca o plano como editado", e o resumo do mesmo plano (§1) diz "mudar a resposta refaz a frequência". Tocar no valor em vigor não muda o plano, e o "Voltar ao plano sugerido" que aparece depois não volta nada. Na tela, a regra ficaria repetida nos dois seletores; o hook é quem já define `isEdited` |
| LFS-D4 | Item 3 compara com o valor em vigor (`currentDays.value`, `planned.anchor`), não com o gravado na seleção | Comparar com `QuestSelection.currentDays`/`anchor` | A sugestão e a âncora padrão não ficam gravadas na seleção; comparar com ela deixaria o achado intacto no caso do O1 (plano sem resposta) |
| LFS-D5 | Item 4 com `View` + `hiddenFromAccessibility` no `EnergySheet` | Esconder dentro do próprio `EnergyIcon` | O ícone também aparece na pílula do cabeçalho (`TodayHeader.tsx:51`), que ninguém apontou. Mexer no componente muda os dois usos |
| LFS-D6 | Item 5 com constante local `readonly unknown[]` | `as FitnessLevelV1` no argumento; ou `as readonly string[]` com guarda de `typeof` | Alargar o tipo dispensa `as` e mantém a mesma igualdade estrita. O guarda de `typeof` acrescenta um ramo que o `findIndex` não tinha |

## Perguntas em aberto

- **LFS-Q1. Tocar na resposta que já está marcada conta como editar o plano?** Opções: (a) não conta, o plano segue
  "sugerido"; (b) conta, como hoje. Adotada: (a), pela LFS-D3. Efeito colateral raro: quem toca no valor sugerido não
  o "fixa". Se a pessoa depois mudar o Dia 1 na `journey-summary` e o máximo de dias da quest subir, a resposta volta a
  seguir a sugestão em vez de ficar no valor tocado. Mudar respostas do questionário já zera a seleção
  (`useQuestionnaire.ts:105-106`), então o caso só existe pela troca do Dia 1.
- **LFS-Q2. Cards do meio também rolam até o seletor?** Opções: (a) só o último card; (b) todos, com medida da posição.
  Adotada: (a), pela LFS-D2. Se o `/test` mostrar chips escondidos num card do meio a 375 × 667, vira fatia própria.
- **LFS-Q3. Onde registrar os critérios 🔒 LFS-P1 a LFS-P3?** O `docs/PENDING.md` está modificado no diff da
  `milestones-next-cycle`. Opções: (a) o `/review` acrescenta um bloco no fim do `PENDING.md` e commita só esse
  trecho com `git add -p`, depois dos commits da `milestones-next-cycle`; (b) ficam só no `test/report.md` desta
  feature até o merge da 2c. Adotada: (a), porque a política do `/cycle` (§7) pede a pendência no `PENDING.md` na mesma
  rodada; o `/develop` não toca no arquivo.

---

## Rodada 2: o seletor de qualquer card aparece acima do rodapé

Rodada autônoma do `/cycle` em 2026-11-14, sem perguntas ao usuário. A entrada é a recomendação de `specs/BACKLOG.md`
§ "Recomendação para o próximo `/cycle`" (itens 2.1 a 2.3), que nasceu da observação O1 do `test/report.md` desta
feature e da LFS-Q2. Nada da rodada 1 está commitado, então o item 2 muda no mesmo working tree e o commit 4 passa a
descrever o comportamento final. Os itens 1, 3, 4 e 5 não mudam.

### R2.1 Contexto e corte

O1, medido no `/test` da rodada 1 (`test/criterios-aceite.md`, critério "Card do meio colado no rodapé"): a 375 × 667,
com o botão "Já faço isso" do treino de força colado no fim da área rolável (fundo em y 594, área até 598, `scrollTop`
257), abrir o seletor não rola, e os chips ficam em y 668 a 712, sob o rodapé "Revisar o plano". A pessoa precisa
rolar à mão sem pista visual. A rodada 1 só rola no último card (`app/(onboarding)/if-then.tsx:31-33`, `scrollToEnd`
no `onLayout` do seletor), como a LFS-D2 decidiu.

**Corte mínimo.** O item 2 passa a valer para qualquer card:

| # | Comportamento | Origem |
|---|---------------|--------|
| 2.1 | Abrir "Já faço isso" ou "Mudar o momento" em qualquer card deixa os chips inteiros acima do rodapé, a 390 × 844 e a 375 × 667 | `BACKLOG.md:110`; O1 do `test/report.md`; LFS-Q2, opção (b) |
| 2.2 | Abrir o seletor de um card que já cabe na tela não rola nada; a tela nunca rola para cima | `BACKLOG.md:111`; regressão medida na rodada 1 (`scrollTop` 250 → 250) |
| 2.3 | No último card, quando os chips abrem abaixo da área visível, a rolagem para no novo máximo, como na rodada 1 | `BACKLOG.md:112`; item 2 do `test/report.md` |

**Fora de escopo:** rolagem por teclado, outras telas com `ScrollView`, ajuste da animação (fica a padrão de cada
plataforma), seletor mais alto que a área visível (o maior tem duas fileiras de chips) e foco do VoiceOver (a
rolagem não move o foco, como na rodada 1).

Camadas: `ui` (`Screen` ganha `onScroll`) e `app` (tela, seletores, hook e função pura novos). Sem motor, dados,
saúde, i18n, migration ou dependência; roda no Expo Go. O `docs/SCREENS.md` não muda, porque o fluxo é o mesmo. Nenhum
arquivo da `milestones-next-cycle` entra; o índice continua com os seis renames.

### R2.2 Técnica de medida

O risco que segurou a LFS-D2 é saber onde o seletor está dentro do conteúdo do `ScrollView`, no react-native-web e no
Fabric. Conferi as três opções no código instalado (react-native 0.88.1, react-native-web 0.21.4).

1. **Somar `onLayout` do card, da área de ações e do seletor.** O `onLayout` do react-native-web só dispara quando o
   tamanho do elemento muda, porque vem de um `ResizeObserver`
   (`node_modules/react-native-web/dist/modules/useElementLayout/index.js:16-50`). Um card que só desce porque outro
   acima abriu não recebe evento novo, e o `y` guardado fica velho. A soma também depende da estrutura interna do
   `Card` e do `PlanQuestCard` (`Card` → `View` de ações → seletor, `PlanQuestCard.tsx:31-42`). Descartada.
2. **`measureInWindow` do seletor e do `ScrollView`.** Decide sem saber a rolagem atual, mas o alvo do `scrollTo`
   ainda precisa dela. No Fabric, a posição em janela de um nó dentro de `ScrollView` depende do deslocamento que o
   lado nativo sincroniza na árvore de sombra, e isso só se confere no iPhone. Descartada.
3. **`measureLayout` do seletor contra o conteúdo do `ScrollView`** (`scrollRef.current.getInnerViewRef()`). As duas
   pontas ficam dentro do conteúdo, então o resultado não depende da rolagem. No web, `measureLayout` subtrai o
   retângulo de um nó do outro e o `scrollTop` do pai comum se cancela (`exports/UIManager/index.js`, `getRect` e
   `measureLayout`). No nativo, as duas pontas estão na mesma subárvore do conteúdo. `getInnerViewRef` existe nas
   duas: tipado em `ScrollViewImperativeMethods` (`react-native/types_generated/Libraries/Components/ScrollView/ScrollView.d.ts:40`)
   e anexado ao nó no web (`exports/ScrollView/index.js:364-368, 446-447`). A prop `innerViewRef`, que o RN 0.88
   prefere, não existe no react-native-web, por isso o método. **Escolhida.**

Com a opção 3, faltam dois números, e os dois saem de API comum:

- a altura da área visível, por `scrollRef.current.measure` na hora da abertura (o nó do `ScrollView` tem `measure`
  no nativo, por `HostInstance`, e no web, por `usePlatformMethods`);
- a rolagem atual, guardada num `ref` pelo `onScroll` do `ScrollView`, com `scrollEventThrottle={16}`. Sem o throttle,
  o react-native-web avisa no console e manda um evento só (`exports/ScrollView/index.js:427-428`). O handler só grava
  o `ref`; não renderiza nada.

Momento da medida: o `onLayout` do seletor, que dispara quando ele ganha tamanho. A rodada 1 provou no web que nesse
momento o conteúdo já inclui os chips (a rolagem parou no máximo novo em todos os casos do último card). No web, o
`measureLayout` roda num `setTimeout(0)`; no nativo, depois do commit do layout.

**Recuo.** Se a medida não fechar, a tela faz o que a rodada 1 faz: o último card rola até o fim e os outros não
rolam. Conta como falha: `getInnerViewRef()` nulo, seletor sem `ref`, `onFail` do `measureLayout` (só o nativo chama;
o web ignora), valor não finito, altura do seletor ou da área igual a zero. No web, se o seletor sair da árvore antes
do `setTimeout`, o callback não roda e nada acontece, o que está certo, porque o seletor fechou.

### R2.3 Decisão de rolagem

Função pura, no padrão do `centeredOffset.ts` (que já resolve a rolagem do `StartDatePicker`):

- fundo do seletor no conteúdo = `top + height`;
- alvo = fundo + margem − altura da área visível;
- se o alvo for maior que a rolagem atual, rola até ele; senão fica. Por construção, nunca rola para cima;
- margem `REVEAL_MARGIN = space[4]` (16), o mesmo respiro do `padding` do conteúdo (`Screen.tsx`, `styles.content`).

No último card, quando a decisão é rolar, a tela chama `scrollToEnd` em vez do alvo calculado. O fim do conteúdo fica
32 abaixo dos chips (16 de `padding` do card, `Card.tsx`, e 16 do conteúdo), e o alvo com margem 16 pararia 16 antes
do máximo. Com `scrollToEnd`, o 2.3 sai igual à rodada 1 e os números do `criterios-aceite.md` (871, 1048, 1070, 805,
982) continuam valendo.

Conta para o repro do O1, em coordenadas de tela: alvo = 257 + (712 + 16 − 598) = 387. Os chips sobem 130 e o fundo
deles fica em y 582, 16 acima do fim da área.

### R2.4 Decisões

| id | decisão | alternativa descartada | por quê |
|----|---------|------------------------|---------|
| LFS-D7 | Posição do seletor por `measureLayout` contra `getInnerViewRef()`, altura da área por `measure` do `ScrollView` e rolagem atual pelo `onScroll` | Soma de `onLayout`; `measureInWindow`; `measureLayout` contra o `ScrollView` externo | Ver R2.2. As alternativas dependem do `onLayout` por redimensionamento do web ou do deslocamento sincronizado no Fabric. O `measureLayout` contra o `ScrollView` externo cai no mesmo problema do Fabric |
| LFS-D8 | Decisão numa função pura `revealScroll` com teste Vitest, e medida num hook `useScrollReveal` em `src/features/onboarding/` | Tudo inline na `if-then` | `AGENTS.md` § Telas pede rota fina. A função pura cobre a regra sem React, como `centeredOffset` e `inEffect` |
| LFS-D9 | Último card: `scrollToEnd` quando a decisão é rolar; quando já cabe, não rola | `scrollTo` calculado também no último card; ou `scrollToEnd` sempre, como na rodada 1 | O calculado para 16 antes do máximo e quebra o 2.3. Rolar sempre contraria o 2.2 |
| LFS-D10 | Recuo de medida igual à rodada 1: último card até o fim, os outros parados | `scrollToEnd` para qualquer card quando a medida falha | Num card do meio, rolar até o fim tira o próprio seletor de vista por cima |
| LFS-D11 | Margem `space[4]` e `animated: true` | Margem zero | Com zero, os chips encostam na borda do rodapé. O token já é o respiro do conteúdo |
| LFS-D12 | Seletores recebem `ref` como prop (React 19.3, `Ref<HostInstance>`) no `View` raiz; um `ref` por tipo de seletor na tela | `View` extra em volta do seletor; ler o nó pelo evento de layout | Um `View` extra muda a árvore sem motivo. O evento de layout não traz o nó de forma portátil: no web só existe `nativeEvent.target` (o nó DOM), e no Fabric o `target` é um número. Basta um `ref` por tipo porque `answering` e `editing` guardam uma quest cada (`if-then.tsx:23-24`) |
| LFS-D13 | `Screen` ganha `onScroll` opcional e só liga `scrollEventThrottle={16}` quando ele vem | Expor todas as props do `ScrollView` no `Screen` | Mudança mínima, no mesmo molde do `scrollRef` da rodada 1. As outras 15 telas não passam a prop e não mudam |

A LFS-D2 deixa de valer: a LFS-Q2 passa a ter a opção (b) adotada.

### R2.5 Perguntas

- **LFS-Q4. Estender a varredura ou abrir `fix/plan-picker-scroll` depois dela?** Opções: (a) estender, com o commit 4
  renomeado; (b) branch própria depois dos commits da varredura. Adotada: (a), como recomenda o `BACKLOG.md:114-118`.
  Uma feature nova empilharia hunks nas mesmas linhas da `if-then.tsx`, e sem `git add -p` neste ambiente não há como
  separar os dois commits. O conteúdo sai igual nas duas opções.

Nenhuma regra do motor, número de produto ou texto novo depende do usuário.

### R2.6 Testes

| Teste | Nível | Arquivo |
|-------|-------|---------|
| Não rola quando o fundo do seletor mais a margem cabe na área | função pura | `src/features/onboarding/__tests__/revealScroll.test.ts` |
| Rola o mínimo para o fundo ficar a uma margem do fim da área (caso do O1: rolagem 257, área 598, seletor de 44 com fundo em 712 na tela → 387) | função pura | idem |
| Seletor exatamente na margem não rola | função pura | idem |
| Nunca rola para cima (seletor acima da área, rolagem alta) | função pura | idem |
| Medida inválida (`NaN`, área 0, altura 0) devolve "sem medida" | função pura | idem |

O hook e a tela não têm teste unitário (`AGENTS.md` § Testes). O `inEffect.test.ts` e o `answersUpgrade.test.ts`
continuam como estão.

### R2.7 O que o `/test` percorre

Mesmo ambiente e mesmas respostas do `criterios-aceite.md` (plano: água, limite de redes, treino de força, caminhar,
meditar; S11 com três momentos). Medidas por `getBoundingClientRect` depois de 1,2 s, como na rodada 1. Viewports
390 × 844 e 375 × 667; pt-BR e en.

| Critério | Como produzir | Esperado |
|----------|---------------|----------|
| R2-C1 (2.1, repro do O1) | 375 × 667, pt-BR: rolar até o botão "Já faço isso" do treino de força ficar com o fundo colado no fim da área (o O1 usou `scrollTop` 257, fundo 594, área até 598). Tocar | A tela rola sozinha; `scrollTop` perto de 387; chips inteiros acima do fim da área e do topo do rodapé, com o fundo perto de 582. Repetir em en |
| R2-C2 (2.1) | O mesmo com "Mudar o momento" do treino de força, a 375 × 667 | Chips acima do fim da área, com a mesma margem |
| R2-C3 (2.1) | 390 × 844: botão de um card do meio colado no fim da área (775), abrir "Já faço isso" | Chips acima de 775 e do rodapé (788) |
| R2-C4 (2.2) | 390 × 844 com `scrollTop` 250, abrir "Já faço isso" do treino de força (os chips cabem) | `scrollTop` 250 → 250, como na rodada 1. Repetir a 375 × 667 com um card do topo |
| R2-C5 (2.2) | Com o seletor do último card aberto, subir até 571 e abrir o seletor do treino de força | O de meditar fecha e a rolagem fica em 571, ou só desce se os chips do treino ficarem abaixo da área. Nunca sobe além do que o encolhimento do conteúdo força |
| R2-C6 (2.3) | Os casos do último card da rodada 1: "Já faço isso" e "Mudar o momento" de meditar, nas duas viewports | Rolagem para no máximo (871, 1048, 1070, 805, 982), com o último chip acima do rodapé |
| R2-C7 (recuo) | Edição descartável no `useScrollReveal` para `getInnerViewRef()` devolver `null`. Abrir o último card e depois o card do O1. Desfazer e conferir com `shasum` | Último card rola até o fim; card do meio não rola (comportamento da rodada 1) |
| R2-C8 (regressão) | Item 3 em uma viewport e um idioma (mesma tela); `pnpm test`, `pnpm typecheck`, `pnpm check` | Chip marcado não liga "Voltar ao plano sugerido"; gates verdes, sem o info do `useIndexOf`. Os itens 1 e 4 não têm arquivo tocado nesta rodada e ficam com a evidência da rodada 1 |

Controle negativo: o O1 da rodada 1 já é a medida sem a correção (chips em 668 a 712 com área até 598).

### R2.8 Só no iPhone

A LFS-P2 passa a cobrir os dois casos, porque o `measureLayout` contra o conteúdo no Fabric só se confere no aparelho:

- **LFS-P2 (reescrita).** Expo Go, tela "Se… então…". (a) Num card do meio parado logo acima do rodapé (mais fácil
  num iPhone de tela pequena), abrir "Já faço isso": a tela rola com animação até os chips ficarem acima de "Revisar o
  plano". (b) Abrir o seletor de um card que já está à vista: nada rola. (c) No último card, a rolagem vai até o fim,
  como antes.

Texto proposto para trocar o segundo item do bloco da `low-findings-sweep` no `docs/PENDING.md` (quem edita é o
`/review`):

```markdown
- [ ] **Conferir no iPhone a rolagem até o seletor aberto na tela "Se… então…"** — origem: `low-findings-sweep` · quando: no próximo onboarding no Expo Go
  Por quê: a medida da posição do seletor e a animação da rolagem no iOS não aparecem no navegador. Como: abrir "Já
  faço isso" ou "Mudar o momento" num card do meio parado logo acima do rodapé, depois num card já à vista e por fim
  no último card. Sem isso: a rolagem fica provada só no navegador. Para conferir: nos dois primeiros casos os chips
  ficam acima de "Revisar o plano" e a tela não rola quando já estavam à vista; no último card a tela vai até o fim.
```

### R2.9 Blueprint

**ui: `src/ui/components/Screen.tsx`**

```diff
-import { ScrollView, type ScrollViewInstance, StyleSheet, View } from "react-native";
+import { type ScrollEvent, ScrollView, type ScrollViewInstance, StyleSheet, View } from "react-native";
 ...
   scrollRef?: Ref<ScrollViewInstance>;
+  /** Scroll events of the content ScrollView, when `scroll` is on. */
+  onScroll?: (event: ScrollEvent) => void;
 }
 ...
         <ScrollView
           key={contentKey}
           ref={scrollRef}
+          onScroll={onScroll}
+          scrollEventThrottle={onScroll ? 16 : undefined}
```

**app: `src/features/onboarding/revealScroll.ts` (novo)**

```ts
export type RevealStep = { kind: "stay" } | { kind: "scroll"; y: number } | { kind: "unmeasured" };

export interface RevealInput {
  /** Top of the target inside the scroll content. */
  top: number;
  height: number;
  scrollOffset: number;
  viewportHeight: number;
  margin: number;
}

/** Smallest offset that brings the target's bottom `margin` above the end of the viewport. Never scrolls up. */
export function revealScroll({ top, height, scrollOffset, viewportHeight, margin }: RevealInput): RevealStep {
  const measured =
    [top, height, scrollOffset, viewportHeight].every(Number.isFinite) && height > 0 && viewportHeight > 0;
  if (!measured) return { kind: "unmeasured" };
  const y = top + height + margin - viewportHeight;
  return y > scrollOffset ? { kind: "scroll", y } : { kind: "stay" };
}
```

**app: `src/features/onboarding/useScrollReveal.ts` (novo)**

```ts
import { useRef } from "react";
import type { HostInstance, ScrollEvent, ScrollViewInstance } from "react-native";
import { space } from "@/ui/tokens";
import { revealScroll } from "./revealScroll";

const REVEAL_MARGIN = space[4];

export function useScrollReveal() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);

  const onScroll = (event: ScrollEvent) => {
    offset.current = event.nativeEvent.contentOffset.y;
  };

  /** Scrolls just enough to show `target` above the footer; `atEnd` targets sit on the last card. */
  const reveal = (target: HostInstance | null, atEnd: boolean) => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const toEnd = () => scroll.scrollToEnd({ animated: true });
    const fallback = () => {
      if (atEnd) toEnd();
    };
    const content = scroll.getInnerViewRef();
    if (!target || !content) return fallback();
    // On the web, onLayout only fires on resize, so a card pushed down by another keeps a stale y.
    // Measuring against the content view at open time gives the position on both platforms.
    scroll.measure((_x, _y, _width, viewportHeight) => {
      target.measureLayout(
        content,
        (_left, top, _w, height) => {
          const step = revealScroll({ top, height, scrollOffset: offset.current, viewportHeight, margin: REVEAL_MARGIN });
          if (step.kind === "unmeasured") return fallback();
          if (step.kind === "stay") return;
          if (atEnd) toEnd();
          else scroll.scrollTo({ y: step.y, animated: true });
        },
        fallback,
      );
    });
  };

  return { scrollRef, onScroll, reveal };
}
```

Se o `tsc` recusar `getInnerViewRef()` como argumento do `measureLayout` (o tipo é `ComponentRef<typeof View>`), o
`/develop` ajusta o tipo sem `as`, ou registra o desvio no handoff.

**app: `src/features/onboarding/CurrentDaysPicker.tsx` (e igual no `AnchorPicker.tsx`)**

```diff
-import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
+import type { Ref } from "react";
+import { type HostInstance, type LayoutChangeEvent, StyleSheet, View } from "react-native";
 ...
   onLayout?: (event: LayoutChangeEvent) => void;
+  ref?: Ref<HostInstance>;
 }
 ...
-    <View style={styles.row} accessibilityRole="radiogroup" onLayout={onLayout}>
+    <View ref={ref} style={styles.row} accessibilityRole="radiogroup" onLayout={onLayout}>
```

**app: `app/(onboarding)/if-then.tsx`**

```diff
-import type { ScrollViewInstance } from "react-native";
+import type { HostInstance } from "react-native";
+import { useScrollReveal } from "@/features/onboarding/useScrollReveal";
 ...
-  const scrollRef = useRef<ScrollViewInstance>(null);
+  const reveal = useScrollReveal();
+  const daysPickerRef = useRef<HostInstance>(null);
+  const anchorPickerRef = useRef<HostInstance>(null);
 ...
   const lastQuestId = draft.quests.at(-1)?.planned.questId;
-  // The last card sits right above the pinned footer, so a picker opened there starts out of sight.
-  const revealEnd = () => scrollRef.current?.scrollToEnd({ animated: true });
 ...
-      scrollRef={scrollRef}
+      scrollRef={reveal.scrollRef}
+      onScroll={reveal.onScroll}
 ...
-        const revealIfLast = planned.questId === lastQuestId ? revealEnd : undefined;
+        const isLast = planned.questId === lastQuestId;
 ...
                 <CurrentDaysPicker
+                  ref={daysPickerRef}
 ...
-                  onLayout={revealIfLast}
+                  onLayout={() => reveal.reveal(daysPickerRef.current, isLast)}
 ...
               <AnchorPicker
+                ref={anchorPickerRef}
 ...
-                onLayout={revealIfLast}
+                onLayout={() => reveal.reveal(anchorPickerRef.current, isLast)}
```

O `useScrollReveal` e os `useRef` ficam antes dos retornos antecipados, como o `useRef` da rodada 1. O `onLayout` que
dispara de novo quando o seletor muda de tamanho (ponto do `review.md`) agora só rola se os chips estiverem escondidos.

**Árvore de arquivos da rodada 2**

```
src/ui/components/Screen.tsx                          (onScroll)
src/features/onboarding/revealScroll.ts               (novo)
src/features/onboarding/__tests__/revealScroll.test.ts (novo)
src/features/onboarding/useScrollReveal.ts            (novo)
src/features/onboarding/CurrentDaysPicker.tsx         (ref)
src/features/onboarding/AnchorPicker.tsx              (ref)
app/(onboarding)/if-then.tsx                          (usa o hook)
docs/features/low-findings-sweep/                     (artefatos)
```

Ordem: ui → app. Sem i18n.

### R2.10 Ajuste no plano de commits

Os commits 1, 3, 5 e 6 ficam como na rodada 1 (e no `review/review.md`). Mudam dois:

2. `feat(ui): expose the screen scroll view ref and scroll events`
   - `src/ui/components/Screen.tsx`
4. `fix(app): scroll the open plan card picker into view`
   - `app/(onboarding)/if-then.tsx`
   - `src/features/onboarding/CurrentDaysPicker.tsx`
   - `src/features/onboarding/AnchorPicker.tsx`
   - `src/features/onboarding/useScrollReveal.ts`
   - `src/features/onboarding/revealScroll.ts`
   - `src/features/onboarding/__tests__/revealScroll.test.ts`

O commit 7 (`docs(docs)`) leva o bloco do `PENDING.md` com a LFS-P2 reescrita (R2.8). O 8 (`docs(features)`) leva os
artefatos das duas rodadas.

### R2.11 Pós-entrega

Sem build novo, migration, backup ou permissão. Rollback: reverter o commit 4 (e o `onScroll` do commit 2) volta ao
comportamento sem rolagem; nada gravado muda. Pendência manual: a LFS-P2 reescrita, no lugar da anterior.
