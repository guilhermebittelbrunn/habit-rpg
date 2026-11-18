# Review: varredura de achados baixos (`findings-sweep`)

Revisão do diff isolado da feature (`.context/feature-diff.sh 04-findings-sweep`), feita numa rodada autônoma do
`/cycle`. Ficaram de fora as mudanças da `wake-anchor`, da `closed-days`, de `specs/` e as renomeações já preparadas
no índice.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v4`, reutilizada, sem criar nem renomear (`.claude/cycle-policy.md` § 6) |
| Base | `main` (`fac903a`) |
| Regex | a atual não passa (prefixo `guilhermebittelbrunn/` e `cycle-command-v4` fora do padrão) |
| Nome proposto para a rodada | `feat/companion-closed-days-wake-anchor`, que passa no regex |

O nome proposto continua servindo. A varredura são duas correções de uma linha que vão junto da rodada; um nome que
também citasse a varredura ficaria comprido sem dizer mais. O corpo da PR lista os dois itens. A troca de nome é
decisão do usuário, antes do primeiro commit.

## Achados

| Sev. | Arquivo:linha | Problema | Ação |
|------|---------------|----------|------|
| ✅ | `app/(onboarding)/journey-summary.tsx:42` | A guarda `if (router.canDismiss()) router.dismissAll();` repete a forma de `app/settings.tsx:42`, `app/(onboarding)/contract.tsx:32`, `app/(onboarding)/reminders.tsx:23` e `src/features/milestones/useStartNextCycle.ts:22`. Não sobra `dismissAll` sem guarda em `app/` nem em `src/` | nenhuma |
| ✅ | `src/i18n/pt-BR.ts:1580` | `shadows.how.junk_food` traz "refeição com proteína e vegetais", o nome da quest (`pt-BR.ts:1436`) em minúsculas | nenhuma |
| ✅ | `src/i18n/en.ts:1575` | A frase en traz "meal with protein and vegetables", o nome da quest (`en.ts:1431`), e mantém o "A" da frase anterior (FS-D2). Tradução fiel | nenhuma |
| ✅ | `src/features/shadows/__tests__/shadowText.test.ts:70`, `:84` | As duas asserções comparam a frase com `quests.balanced_meal.name` em minúsculas, uma em pt-BR e outra em en. Pela leitura, a frase antiga não contém o nome, então o teste cai com ela | nenhuma |
| 🟢 | `src/engine/__tests__/viceShadow.test.ts:97` | O título do teste ainda diz "refeição equilibrada" (achado A1 do plano). Não aparece na UI | fora de escopo, como o plano decidiu |

Nada bloqueante. A skill `/code-review` (esforço baixo, só nos hunks desta feature) não apontou nada. O
`docs/review-checklist.md` não acusa nada nos itens que o diff toca: § 0 (mudança mínima, sem comentário, sem módulo nativo), § 4
(rota fina, a guarda fica na tela como nas outras quatro saídas) e § 5 (sem chave nova, as duas traduções fazem
sentido).

## Correções aplicadas

Nenhuma.

## Raio de impacto

- `shadows.how.junk_food` é lida só por `useShadowText.how` (`src/features/shadows/useShadowText.ts:35`), que só o
  `ViceShadowCard` usa (`src/features/shadows/ViceShadowCard.tsx:42`), e o card aparece só em
  `app/quest/[questId]/index.tsx:239`. Nenhuma outra tela mostra a frase.
- `journey-summary.tsx` muda só o `handleConfirm`. Com a pilha de mais de um item, o caminho é o mesmo de antes.
- Varredura `rg -i "equilibrad|balanced meal"` em `app`, `src`, `docs/SCREENS.md`, `docs/PRODUCT-SPEC.md` e `specs`:
  sobram o título do teste do motor (A1) e a linha do achado em `specs/BACKLOG.md:297`, que o `/spec --sync` fecha.

## Afirmações do handoff

| Afirmação | Veredito |
|-----------|----------|
| O diff isolado tem 4 arquivos de código, 7 linhas a mais e 4 a menos | confirmada pelo `feature-diff.sh --stat` |
| `metClosed` segue nos dois dicionários (1 em cada) | confirmada com `grep -c` |
| Não sobra "equilibrad" nem "balanced meal" em texto de UI | confirmada pela varredura acima |
| O teste cai com os dicionários antigos (2 failed) | coerente com a leitura; a execução fica com o `/test` |
| `pnpm gates` exit 0, 2333 testes | não remedido aqui (o review roda só check e typecheck); a suíte fica com o `/test` |
| Com a pilha de um item, `router.canDismiss()` devolve `false` e o aviso some | não dá para confirmar lendo; vai para a lista abaixo |

## Verificar no `/test`

1. **Pilha de um item no resumo da jornada.** No `pnpm web`, faça o questionário até `/journey-summary`, recarregue a
   página e toque em "Começar hoje". Esperado: abre `/contract` e o console não mostra "The action 'POP_TO_TOP' was
   not handled by any navigator". Controle negativo: o mesmo caminho no código do snapshot `04-findings-sweep` mostra o
   aviso. Se o aviso não aparecer nem no snapshot, o repro não montou a pilha de um item; use voltar e avançar do
   navegador antes de confirmar.
2. **Caminho normal.** Questionário, revisão do plano, resumo e confirmar, sem reload, leva ao contrato.
3. **Frase da sombra.** Com `balanced_meal` no plano (por semente de backup, se o questionário não a trouxer), abra
   `/quest/balanced_meal` em pt-BR e en, a 390 × 844 e a 375 × 667. A frase nova aparece inteira, sem corte, e o nome
   bate com o título da tela. `no_alcohol` mantém a frase de antes.
4. **Suíte.** `pnpm test` passa, incluindo `shadowText.test.ts` e a paridade de i18n.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| A guarda do `journey-summary.tsx` não tem teste unitário | fora de escopo: telas não têm teste unitário na v1 (`AGENTS.md` § Testes); o item 1 do `/test` cobre |
| A frase da sombra está presa ao nome da quest | fechada pelo `shadowText.test.ts` nos dois idiomas |

## Decisões em aberto

- **Nome da branch.** Recomendação: `feat/companion-closed-days-wake-anchor` para a rodada inteira, decidido pelo
  usuário antes do primeiro commit.
- FS-Q1 (artigo do en) segue a recomendação do plano, "A meal…". Não precisa de nova decisão.

## Pendências manuais

Nenhuma nova. Nada vai para `docs/PENDING.md`.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | exit 0, 506 arquivos, nenhuma correção |
| `pnpm typecheck` | exit 0 |

Medidos em 2026-11-17 14:56, no working tree com as quatro features empilhadas.

## Plano de commits

Ordem: `app` e depois `i18n`. Cada commit passa nos gates sozinho:

- O commit 1 não depende de chave nova. O teste antigo segue igual e passa com os dicionários antigos.
- O commit 2 junta os dicionários com o `shadowText.test.ts`. O teste é da camada `app`, mas cai sem a frase nova,
  então vai com a mudança que ele cobre. Separar deixaria um commit vermelho.

Os dois dicionários também carregam o hunk `quest.session.metClosed` da `closed-days`, e outras features podem mexer
nos mesmos arquivos. Por isso todos os arquivos de código entram por patch, nunca por `git add <arquivo>`. O índice
tem de estar vazio antes do primeiro commit, ou só com o que já entrou de commits anteriores da rodada. A origem do
patch é o diff do snapshot desta feature até o da próxima:

```bash
# enquanto não existir .context/snaps/05-companion
.context/feature-diff.sh 04-findings-sweep -- <paths> | git apply --cached
# depois que a companion começar
git diff "$(cat .context/snaps/04-findings-sweep)" "$(cat .context/snaps/05-companion)" -- <paths> | git apply --cached
```

`git apply --cached --check` passou nos três caminhos contra o índice atual (offset de -1 linha nos dicionários, que
ainda não têm `metClosed`).

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `fix(app): check canDismiss before dismissAll on the journey summary` | `app/(onboarding)/journey-summary.tsx` (hunk do `handleConfirm`) |
| 2 | `fix(i18n): name the meal quest in the junk food shadow line` | `src/i18n/pt-BR.ts` e `src/i18n/en.ts` (só o hunk de `shadows.how.junk_food`); `src/features/shadows/__tests__/shadowText.test.ts` (os dois hunks) |
| 3 | `docs(features): findings-sweep` | `docs/features/findings-sweep/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar) |

Varredura de dado sensível em `docs/features/findings-sweep/`: nenhum token, senha ou dado de saúde.

Título de PR sugerido para a rodada: o do nome da branch escolhido, ex.: `feat(app): brasa companion, closed days and wake anchor`,
com a varredura citada no corpo.

Commits realizados:

| # | Hash | Conferido com `git show --stat` |
|---|------|---------------------------------|
| 1 | | |
| 2 | | |
| 3 | | |
