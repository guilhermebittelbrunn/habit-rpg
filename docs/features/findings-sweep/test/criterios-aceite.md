# Critérios de Aceite (Checklist)

Legenda do status ao fim de cada critério: ✅ verificado e correto · ❌ falha · 🔒 só dá para verificar no iPhone.
O meio de verificação vem junto (leitura, unit, navegador ou manual). Passada no navegador em 17/11/2026, com
`CI=1 pnpm web` na porta 8081.

- [x] **FS-C1. O resumo da jornada só fecha a pilha quando há o que fechar**
  O `handleConfirm` de `app/(onboarding)/journey-summary.tsx` chama `router.dismissAll()` só quando
  `router.canDismiss()` devolve verdadeiro e, em seguida, troca para `/contract`. É a mesma forma das outras quatro
  saídas de pilha do app (`contract.tsx`, `reminders.tsx`, `settings.tsx` e `useStartNextCycle.ts`). Nenhuma chamada
  de `dismissAll` em `app/` ou `src/` fica sem a guarda.
  Status: ✅ leitura e `grep -rn -e dismissAll -e canDismiss app src`. As cinco chamadas têm a guarda; o navegador
  confirmou que o bundle servido carrega `if (router.canDismiss()) router.dismissAll();`.

- [x] **FS-C2. Confirmar o resumo com a pilha de um item leva ao contrato sem aviso**
  Com um rascunho de respostas salvo e nenhum programa, quem abre `/journey-summary` direto pela URL ou recarrega a
  página fica com uma pilha de um item só. Ao tocar em "Começar hoje" / "Start today", o programa é gravado e a tela
  troca para `/contract`. O console não mostra "The action 'POP_TO_TOP' was not handled by any navigator". O
  rascunho sobrevive ao reload porque fica no SQLite.
  Status: ✅ navegador, em en 390 × 844 e pt-BR 375 × 667: `/contract` aberto ("Your commitment" / "Seu
  compromisso"), programa novo no banco e console vazio. Controle negativo: sem a guarda (edição temporária, conferida
  com `shasum` ao restaurar), o mesmo caminho em en 390 abriu `/contract` e o console mostrou
  `[error] The action 'POP_TO_TOP' was not handled by any navigator.`

- [x] **FS-C3. O caminho normal do onboarding continua igual**
  Questionário, plano se-então, revisão do plano e resumo da jornada, sem reload, terminam no contrato ao confirmar,
  como antes da mudança. O botão continua com `loading` enquanto grava, então um segundo toque não cria outro
  programa.
  Status: ✅ navegador, en 390 × 844: depois do questionário completo, "Start today" abriu `/contract` com o console
  vazio e um único programa no banco (início 17/11/2026). O toque repetido não foi exercitado; a mudança não mexe no
  `loading`.

- [x] **FS-C4. Em pt-BR a sombra da junk food fala da quest pelo nome**
  Na tela da quest `balanced_meal`, o card "SOMBRA DA JUNK FOOD" diz "A refeição com proteína e vegetais toma o lugar
  da junk food: cada dia cumprido enfraquece a sombra." O trecho "refeição com proteína e vegetais" é o nome da quest
  em minúsculas. O vínculo entre vício e quest (`QUEST_BY_VICE`) não muda; só o texto.
  Status: ✅ unit (`shadowText.test.ts`) e navegador em 390 × 844 e 375 × 667, com o título da tela "Refeição com
  proteína e vegetais".

- [x] **FS-C5. Em en a frase é a tradução fiel, com o nome da quest em en**
  O mesmo card, "JUNK FOOD SHADOW", diz "A meal with protein and vegetables takes the place of junk food: every day
  you do it weakens the shadow." Mantém o artigo "A" da frase anterior (FS-D2 do plano) e o nome bate com o título
  "Meal with protein and vegetables".
  Status: ✅ unit e navegador em 390 × 844 e 375 × 667.

- [x] **FS-C6. As outras seis frases de `shadows.how` não mudam**
  Só a chave `shadows.how.junk_food` mudou, nos dois idiomas. As frases de redes sociais, pornografia, cigarro,
  games, álcool e procrastinação continuam como estavam, e a paridade pt-BR × en segue fechada.
  Status: ✅ diff isolado (`.context/feature-diff.sh 04-findings-sweep`, só o hunk de `junk_food` nos dicionários),
  paridade de i18n no `pnpm test` e navegador: "Sem álcool" mostra "Cada dia agendado sem beber a enfraquece." e, em
  en, "Every scheduled day without drinking weakens it."

- [x] **FS-C7. O teste da frase está preso ao nome da quest e os gates passam**
  `shadowText.test.ts` compara `how("junk_food")` com `quests.balanced_meal.name` em minúsculas, em pt-BR e en. Se a
  frase ou o nome mudarem sozinhos, o teste cai. A suíte inteira, o typecheck e o Biome passam.
  Status: ✅ unit. Com as frases antigas de volta nos dois dicionários: 2 failed | 2 passed, com
  `expected 'A refeição equilibrada toma o lugar d…' to contain 'refeição com proteína e vegetais'` e o equivalente
  em en. Restaurados (conferidos com `shasum -c`): 4 passed. `pnpm test` com 97 arquivos e 2333 testes,
  `pnpm typecheck` e `pnpm check` com exit 0.

- [x] **FS-C8. No iPhone SE a frase nova não corta**
  A frase ficou mais longa e pode ganhar uma linha no card da sombra. Em 375 × 667 ela aparece inteira, sem
  reticências e sem passar da borda, nos dois idiomas.
  Status: ✅ navegador, medido no elemento do texto (sem `line-clamp`, `scrollHeight` igual ao `clientHeight`, borda
  direita em 327 de 375). pt-BR: 5 linhas em 375 e 4 em 390. en: 4 linhas em 375 e em 390. O card cresce e o
  "ÚLTIMOS 7 DIAS" desce junto, sem sobreposição.

- [ ] **FS-C9. A frase no iPhone com a fonte nativa**
  No aparelho, a fonte e a quebra de linha vêm do iOS, não do navegador. A frase tem de aparecer inteira no card,
  nos dois idiomas, no iPhone que o usuário tiver à mão.
  Status: 🔒 manual no iPhone (roteiro no `report.md`). O navegador não reproduz a métrica da fonte nativa.
