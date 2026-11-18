# Plano: varredura de achados baixos (`findings-sweep`)

Sem spec de origem, como a [`low-findings-sweep`](../../low-findings-sweep/analyze/plan.md). A entrada são duas linhas
da tabela de achados de `specs/BACKLOG.md` (as que apontam `findings-sweep` como destino), aprovadas pelo usuário em
2026-11-17. Tamanho P. Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário: na dúvida, vale o menor
raio de impacto, e cada escolha fica em "Decisões" com a alternativa.

Os números de linha citados valem para o working tree antes da `wake-anchor` e da `closed-days`, que rodam antes desta
no mesmo working tree. A `closed-days` acrescenta uma chave em `quest.session` (`specs/closed-days.md`, tabela de
camadas), o que desloca as linhas de `src/i18n/*.ts` abaixo dela. O `desenvolvedor` deve localizar pelo caminho da chave
(`shadows.how.junk_food`), não pelo número.

## Etapa 1: análise

### 1. Contexto

| # | Achado | Origem | Reproduz pela leitura? |
|---|--------|--------|------------------------|
| 1 | O resumo da jornada chama `router.dismissAll()` sem conferir `router.canDismiss()` | `docs/features/language-toggle-fix/test/report.md:87-91`; `specs/BACKLOG.md`, tabela de achados | Sim. `app/(onboarding)/journey-summary.tsx:42` chama `router.dismissAll()` direto. As outras saídas de pilha conferem antes: `app/(onboarding)/contract.tsx:32`, `app/(onboarding)/reminders.tsx:23`, `app/settings.tsx:42` e `src/features/milestones/useStartNextCycle.ts:22`. Com a pilha de um só item, o `dismissAll` despacha `POP_TO_TOP` sem navegador que o trate, e o React Navigation avisa no console em desenvolvimento |
| 2 | A frase da sombra de junk food não usa o nome da quest | O2 de `docs/features/vice-shadows/test/report.md:89-90`; `specs/BACKLOG.md`, tabela de achados | Sim. `shadows.how.junk_food` diz "A refeição equilibrada…" (`src/i18n/pt-BR.ts:1579`) e "A balanced meal…" (`src/i18n/en.ts:1574`). A quest que substitui a junk food é a `balanced_meal` (`QUEST_BY_VICE`, `src/engine/constants.ts:263`), chamada "Refeição com proteína e vegetais" (`pt-BR.ts:1435`) e "Meal with protein and vegetables" (`en.ts:1430`) |

**Objetivo.** O item 1 alinha o resumo da jornada às outras telas e tira o aviso do console. O item 2 faz o card da
sombra, na tela da quest, falar da quest pelo mesmo nome que a pessoa vê no plano e na Hoje.

**Fora de escopo.**
- Extrair um helper para o par `canDismiss` + `dismissAll` + `replace`. São quatro chamadas iguais escritas à mão, e
  juntar tudo seria refatorar fora da tarefa (D1).
- As chamadas `router.dismissTo(...)` em `app/review/result.tsx:37` e `src/features/onboarding/OnboardingError.tsx:22`.
  O achado fala só de `dismissAll`.
- O título do teste do motor "VS-R2: refeição equilibrada com junk food marcada…"
  (`src/engine/__tests__/viceShadow.test.ts:97`). É descrição de teste, não texto de UI (A1 em "Achados extras").
- As outras frases de `shadows.how`. Conferi as sete (ver §5.4): só a de junk food tem o desencontro.

**Corte mínimo.** Os dois itens. Cada um cabe numa linha de código ou num par de chaves.

### 2. Camadas, Expo Go e dependências

| Camada | Toca? | O quê |
|--------|-------|-------|
| `engine` | não | |
| `data` | não | |
| `health` | não | |
| `ui` | não | |
| `app` | sim | `app/(onboarding)/journey-summary.tsx` (item 1); `src/features/shadows/__tests__/shadowText.test.ts` (item 2) |
| `i18n` | sim | `shadows.how.junk_food` em pt-BR e en (item 2) |

- Expo Go: nenhuma dependência nova.
- Dependências entre features: nenhuma de código. A `closed-days` mexe em `src/i18n/*.ts` (outra chave) e a `companion`,
  que vem depois, também pode mexer nos dicionários. Nenhuma das três toca `shadows.how` nem
  `app/(onboarding)/journey-summary.tsx`, pelo que dizem `specs/closed-days.md`, `specs/wake-anchor.md` e
  `specs/companion.md`. O risco é só de linha deslocada, coberto pela nota do topo.

### 3. Dados

N/A. Sem tabela, migration nem mudança no export.

### 4. Motor

N/A. Nenhuma regra nova ou alterada. A ligação vício → quest (`QUEST_BY_VICE`) não muda; o item 2 mexe só no texto.

### 5. Telas

#### 5.1 Rotas

Nenhuma rota nova. Tocadas: `/journey-summary` (item 1) e `/quest/[questId]` com `questId = balanced_meal` (item 2, o
`ViceShadowCard` em `app/quest/[questId]/index.tsx:238`).

#### 5.2 Dados na tela

Sem mudança. O card da sombra lê `text.how(shadow.vice)` (`src/features/shadows/ViceShadowCard.tsx:42`), que resolve
`shadows.how.<vice>` (`src/features/shadows/useShadowText.ts:35`).

#### 5.3 Componentes e estados

- Item 1: o botão de confirmar continua igual. Com pilha de mais de um item, o comportamento não muda: fecha a pilha e
  troca para `/contract` (`routeAfterOnboarding`, `src/features/onboarding/afterOnboarding.ts:7`). Com pilha de um item
  (resumo aberto direto pela URL ou depois de recarregar), pula o `dismissAll` e faz só o `replace`. Esse é o caso que
  hoje gera o aviso.
- Toque repetido: o `Button` já recebe `loading={confirmation.isSaving}` (`journey-summary.tsx:60`); a mudança não mexe
  nisso.
- Item 2: a frase fica mais longa. Em 375 × 667 ela já ocupava quatro linhas sem corte
  (`docs/features/vice-shadows/test/report.md:39`). Com o nome da quest, pode passar a cinco. O `/test` confere que não
  corta.

#### 5.4 i18n e acessibilidade

Chave alterada, sem chave nova:

```
shadows.how.junk_food
  pt-BR: "A refeição com proteína e vegetais toma o lugar da junk food: cada dia cumprido enfraquece a sombra."
  en:    "A meal with protein and vegetables takes the place of junk food: every day you do it weakens the shadow."
```

O pt-BR troca só "refeição equilibrada" por "refeição com proteína e vegetais", que é o nome da quest em minúsculas
dentro da frase. O en troca "balanced meal" por "meal with protein and vegetables", o nome da quest em en, e mantém o
artigo "A" da frase de hoje (D2).

Varredura das outras frases de `shadows.how` (`pt-BR.ts:1574-1583`, `en.ts:1569-1578`):

| Vício | Cita a quest pelo nome? | Desencontro? |
|-------|-------------------------|--------------|
| `social_media`, `porn`, `smoking`, `gaming`, `alcohol` | não; falam do comportamento ("sem fumar", "dentro do limite de games") | não |
| `procrastination` | "O bloco de foco" / "A focus block" | não. A quest é "Bloco de foco (Pomodoro)" / "Focus block (Pomodoro)" (`pt-BR.ts:1466`, `en.ts:1461`); a frase usa o nome sem o parêntese |
| `junk_food` | "A refeição equilibrada" / "A balanced meal" | sim, é o item 2 |

`grep -i "equilibrad\|balanced"` em `src/i18n`, `app`, `src/features` e `src/ui` (fora a chave `balanced_meal`) só
acha as duas frases e a asserção do teste. Nenhum outro texto repete o nome antigo.

Acessibilidade: sem mudança. O card não tem `accessibilityLabel` próprio para a frase.

### 6. Saúde, notificações e privacidade

N/A.

### 7. Testes (Vitest)

| Item | Teste | Nível | Por quê |
|------|-------|-------|---------|
| 1 | nenhum | | Telas não têm teste unitário na v1 (`AGENTS.md` § Testes). A guarda é uma linha que repete o padrão das outras quatro. A prova vai para o `/test` (§8) |
| 2 | `src/features/shadows/__tests__/shadowText.test.ts`: a asserção `toContain("refeição equilibrada")` (`:70`) passa a comparar a frase com o nome da quest `balanced_meal`, em pt-BR e en | unidade, sobre o dicionário real | A asserção de hoje quebra com o texto novo. Comparar com `quests.balanced_meal.name` em vez de outro literal faz o teste falhar se o nome da quest ou a frase mudarem sozinhos (D3) |

O teste de paridade de i18n já cobre a existência da chave nos dois idiomas; nada muda nele.

### 8. O que o `/test` vai percorrer

Há superfície de runtime nos dois itens.

**Item 1: confirmar o resumo da jornada com a pilha de um item.**
- Estado: um rascunho de respostas gravado e nenhum programa. O rascunho fica no SQLite
  (`AnswersRepository.getDraft`, `src/features/onboarding/useOnboardingInputs.ts:65`), então sobrevive a um reload. Faça
  o questionário até o resumo da jornada no `pnpm web` e recarregue a página em `/journey-summary`, ou abra a URL
  direto. O grupo `(onboarding)` não declara rota inicial (`app/(onboarding)/_layout.tsx:19-22`), então a pilha fica só
  com o resumo e `router.canDismiss()` devolve `false`. Isso fica a verificar no `/test`.
- Ação: tocar em "Começar hoje" / "Start today".
- Esperado: abre o contrato (`/contract`) e o console não mostra "The action 'POP_TO_TOP' was not handled by any
  navigator".
- Controle negativo: no código anterior (snapshot da feature), o mesmo caminho mostra o aviso. Se o aviso não aparecer
  nem antes, o repro não pegou a pilha de um item; registrar e cair no caminho do relatório da `language-toggle-fix`
  (voltar e avançar do navegador antes de confirmar).
- Caminho normal: questionário → revisão do plano → resumo → confirmar, sem reload. Esperado: contrato, como hoje.
- Viewport 390 × 844 basta; o item não muda layout. Um idioma basta para o aviso; o rótulo do botão nos dois idiomas
  não muda.

**Item 2: frase da sombra de junk food.**
- Estado: respostas com junk food marcada em V1 ou D1 e a quest `balanced_meal` no plano. A quest pode não entrar pelo
  questionário (`docs/features/vice-shadows/analyze/plan.md:390`, "se entrar no plano"). Nesse caso, use uma semente por
  backup como a B da `vice-shadows` (`docs/features/vice-shadows/test/report.md:61-71`).
- Ação: abrir a quest pela Hoje (`/quest/balanced_meal`).
- Esperado: o card "SOMBRA DA JUNK FOOD" diz "A refeição com proteína e vegetais toma o lugar da junk food: cada dia
  cumprido enfraquece a sombra."; em en, "A meal with protein and vegetables takes the place of junk food: every day you
  do it weakens the shadow." O nome no título da tela e na frase batem.
- Combinações: 390 × 844 e 375 × 667, pt-BR e en. Em 375 a frase não pode cortar.
- Uma quest de outro vício (ex.: `no_alcohol`) mantém a frase de antes.

Só no iPhone: nada. O aviso do item 1 é de desenvolvimento e o iPhone não tem histórico de navegador; a guarda não
muda o que a pessoa vê lá.

### 9. Critérios de aceite

1. O resumo da jornada só chama `router.dismissAll()` quando `router.canDismiss()` é verdadeiro, como as outras quatro
   saídas de pilha.
2. Confirmar o resumo com a pilha de um item leva ao contrato sem o aviso `POP_TO_TOP` no console.
3. Confirmar o resumo pelo caminho normal leva ao contrato, como antes.
4. Em pt-BR, o card da sombra de junk food diz "A refeição com proteína e vegetais toma o lugar da junk food: cada dia
   cumprido enfraquece a sombra."
5. Em en, diz "A meal with protein and vegetables takes the place of junk food: every day you do it weakens the shadow."
6. As outras seis frases de `shadows.how` não mudam.
7. `shadowText.test.ts` compara a frase com o nome da quest nos dois idiomas, e `pnpm gates` passa.
8. Em 375 × 667 a frase nova não corta, nos dois idiomas.

O `analista-qa` reescreve esta lista no formato §9.1 do guia.

## Etapa 2: blueprint

### 10.1 Contrato

Nenhum tipo, assinatura ou chave nova.

### 10.2 Pseudo-diffs

**`app/(onboarding)/journey-summary.tsx`** (item 1)

```diff
   async function handleConfirm() {
     if (journey.status !== "ready") return;
     if (await confirmation.confirm(journey.inputs, journey.selection, summary.startDate)) {
-      router.dismissAll();
+      if (router.canDismiss()) router.dismissAll();
       router.replace(routeAfterOnboarding());
     }
   }
```

**`src/i18n/pt-BR.ts`**, em `shadows.how` (item 2)

```diff
-      junk_food: "A refeição equilibrada toma o lugar da junk food: cada dia cumprido enfraquece a sombra.",
+      junk_food:
+        "A refeição com proteína e vegetais toma o lugar da junk food: cada dia cumprido enfraquece a sombra.",
```

**`src/i18n/en.ts`**, em `shadows.how` (item 2)

```diff
-      junk_food: "A balanced meal takes the place of junk food: every day you do it weakens the shadow.",
+      junk_food:
+        "A meal with protein and vegetables takes the place of junk food: every day you do it weakens the shadow.",
```

As duas linhas novas passam dos 110 caracteres do Biome (`biome.json:27`); a quebra acima é a mesma que o `pnpm fix`
aplica, igual à da chave `procrastination` logo abaixo.

**`src/features/shadows/__tests__/shadowText.test.ts`** (item 2)

```diff
   it("junk food e procrastinação explicam que a quest substitui o vício", () => {
     const text = useShadowText();

-    expect(text.how("junk_food")).toContain("refeição equilibrada");
+    expect(text.how("junk_food")).toContain(instance.t("quests.balanced_meal.name").toLowerCase());
     expect(text.how("procrastination")).toContain("bloco de foco");
   });
```

E, no caso "em en os mesmos textos saem traduzidos", uma asserção a mais:

```diff
+    expect(text.how("junk_food")).toContain(instance.t("quests.balanced_meal.name").toLowerCase());
```

Em pt-BR, `"Refeição com proteína e vegetais".toLowerCase()` dá `"refeição com proteína e vegetais"`, que está na frase
nova. Em en, `"meal with protein and vegetables"` também. Com a frase antiga, as duas asserções falham, que é o
controle negativo do teste.

### 10.3 Árvore de arquivos

```
app/(onboarding)/journey-summary.tsx                      (editado, 1 linha)
src/i18n/pt-BR.ts                                         (editado, shadows.how.junk_food)
src/i18n/en.ts                                            (editado, shadows.how.junk_food)
src/features/shadows/__tests__/shadowText.test.ts         (editado, 2 asserções)
```

### 10.4 Ordem de implementação e commits

Ordem: `app` (item 1) → `i18n` + teste (item 2). Sugestão de commits para o `/review`:

1. `fix(app): check canDismiss before dismissAll on the journey summary`: `journey-summary.tsx`.
2. `fix(i18n): name the meal quest in the junk food shadow line`: `pt-BR.ts`, `en.ts` e `shadowText.test.ts`. O teste
   fica junto da mudança que ele cobre; se o `/review` preferir separar `app` de `i18n` à risca, o teste vai num
   `test(app)` logo depois.
3. `docs(features): findings-sweep`.

Os dicionários também vão carregar a chave da `closed-days` (e talvez texto da `companion`) no mesmo working tree. O
commit 2 pega só as linhas de `shadows.how.junk_food`; separar por hunk é com o `/review`
(`.context/feature-diff.sh <snapshot> -- src/i18n` mostra só o diff desta feature).

### 10.5 Pós-entrega

Nada. Sem migration, permissão ou reinstalação.

## Decisões

| ID | Decisão | Alternativa | Por quê |
|----|---------|-------------|---------|
| FS-D1 | Guarda em linha, `if (router.canDismiss()) router.dismissAll();`, igual às outras quatro chamadas | Extrair um helper (ex.: `leaveOnboarding(href)`) e trocar as cinco chamadas | Menor raio de impacto. O helper mexeria em quatro arquivos fora do achado |
| FS-D2 | en: "A meal with protein and vegetables takes the place of junk food…", com o artigo indefinido | "The meal with protein and vegetables…", espelhando o artigo definido do pt-BR | A frase en de hoje já usa "A balanced meal"; trocar só o nome deixa o resto como está, que foi o pedido. Com "A", a frase também soa natural em inglês |
| FS-D3 | A asserção do teste compara com `quests.balanced_meal.name` em minúsculas, nos dois idiomas | Trocar o literal por `"refeição com proteína e vegetais"` | Prende a frase ao nome da quest, que é o que o achado pede. Continua no mesmo arquivo de teste e não toca código de produção |

## Perguntas em aberto

Nenhuma bloqueante. As três decisões acima seguem a recomendação e podem ser revistas no `/review`:

- **FS-Q1 (FS-D2).** Em en, "A meal with protein and vegetables…" ou "The meal with protein and vegetables…"?
  Recomendação: "A meal…", que muda só o nome e mantém o artigo da frase atual.

## Achados extras (não corrigidos)

- **A1.** O título do teste do motor `src/engine/__tests__/viceShadow.test.ts:97` diz "VS-R2: refeição equilibrada com
  junk food marcada tem a sombra da junk food". Não é texto de UI e não aparece para a pessoa. Fica como está; se um dia
  alguém renomear testes da `vice-shadows`, vale trocar para o nome da quest.
- **A2.** A frase de procrastinação usa "O bloco de foco" / "A focus block", e a quest se chama "Bloco de foco
  (Pomodoro)" / "Focus block (Pomodoro)". O nome base bate e o parêntese é só um esclarecimento. Não entra como
  desencontro.
