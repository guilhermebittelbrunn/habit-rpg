# Revisão: baseline-current-frequency (fatia 2 da engine-baseline-frequency)

Rodada autônoma do `/cycle`, sem o usuário na tela. Nada foi commitado, nenhuma branch foi criada ou renomeada e o
índice não foi tocado. Escopo: os arquivos listados no `develop/handoff.md` e, nos arquivos compartilhados, só os
blocos desta fatia.

## Branch

| Campo | Valor |
| --- | --- |
| Atual | `guilhermebittelbrunn/cycle-command-v2` (reutilizada; o `/cycle` proíbe criar ou renomear) |
| Regex de `.claude/rules/git-commits.md` | **inválida** |
| Proposta | `feat/baseline-current-frequency` (diff em `engine`, `ui`, `app` e `i18n`, então sem `project`) |
| Base | `main` (`3f0689d`) |
| Remoto | `origin` (GitHub) |

O working tree mistura várias features ainda não commitadas. A escolha da branch (uma por feature ou uma do
ciclo) fica em "Decisões em aberto".

## Achados

Nada bloqueante.

| Sev. | Onde | Problema | Ação |
| --- | --- | --- | --- |
| 🟡 | `src/ui/components/Chip.tsx:61` | O `Chip` tinha altura mínima de 44 pt, mas não largura mínima. O chip "0" do seletor mede cerca de 43 pt de largura (16 + 16 de padding, 2 de borda e um dígito de Inter 15) | Corrigido: `minWidth: MIN_TOUCH_SIZE` e `justifyContent: "center"` |
| 🟢 | `src/engine/types.ts:274` | O JSDoc de `CurrentDaysQuestion.max` dizia que a última opção sempre lê "ou mais", o que deixou de valer com o desvio 1 (teto 7 lê "7") | Corrigido: o comentário diz de onde vem o teto |
| 🟢 | `src/engine/planner/edit.ts:75-80` | `currentDaysQuestion` repete o teto de `weekFrequency` (`min(alvo, dias disponíveis)`) e a busca da sugestão do `composePlan`. Se um deles mudar sozinho, a pergunta pode oferecer opções que o plano não usa | Registrado. O teste "responder a própria sugestão em todas as quests dá o mesmo plano" pega a deriva da sugestão; a do teto não tem teste próprio |
| 🟢 | `src/features/onboarding/usePlanText.ts:23` | `meansOrMore` decide no hook se a última opção vale "ou mais". É regra de rótulo, derivada de `max` e `DAYS_PER_WEEK`, e não muda o plano | Registrado. Se crescer, vira um campo `orMore` em `CurrentDaysQuestion` |
| 🟢 | `app/(onboarding)/if-then.tsx:23,63-91` | O seletor de dias e o de âncora abrem ao mesmo tempo no mesmo card, e `answering` não é limpo na troca, remoção ou restauração feitas na `plan-review`. É o mesmo padrão do `editing` da âncora; nada quebra | Registrado |
| 🟢 | `app/(onboarding)/if-then.tsx:66,69` | `text.currentDaysAnswer(currentDays)` é calculado duas vezes por card (rótulo e `accessibilityLabel`) | Registrado; custo desprezível |
| 🟢 | `src/features/onboarding/CurrentDaysPicker.tsx:23` | O `radiogroup` não tem `accessibilityLabel`; a pergunta fica num texto acima. O `AnchorPicker` faz igual | Registrado |
| ✅ | `src/engine/planner/goals.ts:113` | Sem resposta, `max(byDose, DEFAULT_CURRENT_DAYS)` é `byDose`, porque `byDose` nunca fica negativo (início ≥ 1, menor ajuste −1) e o piso `MIN_WEEKLY_FREQUENCY` vem depois. A chamada com 4 argumentos em `src/engine/progression/review.ts:375` dá o mesmo resultado de antes | Nenhuma |
| ✅ | `src/engine/__tests__/planner.test.ts` | Intacto (`git diff --quiet` limpo); os testes da fatia 1 não foram alterados | Nenhuma |
| ✅ | `src/engine/planner/context.ts:86,92-94` | `isValidCurrentDays` exige quest que pergunta (o que já exclui base, sono, abstinência e as de início igual ao alvo), inteiro e 0 a 7. NaN, 2,5, −1 e 8 lançam `INVALID_PLAN_INPUT` com `field: "selection"` nos dois caminhos, com teste | Nenhuma |
| ✅ | `src/engine/planner/edit.ts:84-92` | `setQuestCurrentDays` recusa quest fora da seleção e não altera a seleção recebida | Nenhuma |
| ✅ | `src/features/onboarding/usePlanText.ts:23` | Desvio 1 correto: com teto 7, "7+" e "7 dias por semana ou mais" não existem. O "+" aparece só quando o teto é menor que 7 | Nenhuma |
| ✅ | `src/i18n/pt-BR.ts:1045-1059`, `src/i18n/en.ts:1046-1060` | `_zero` também em pt-BR: na regra de plural do português 0 cai em `one`, e sem `_zero` o botão leria "0 dia por semana". Coberto em `currentDaysTexts.test.ts` | Nenhuma |
| ✅ | `src/ui/components/Chip.tsx:37` | Chips de rádio expõem `aria-checked` (o react-native-web ignora `accessibilityState`); o seletor usa `accessibilityRole="radio"` dentro de `radiogroup` | Nenhuma |
| ✅ | `src/ui/components/Screen.tsx:56-67` | O rodapé fixo é irmão do `ScrollView` numa coluna, não uma camada por cima. O conteúdo rola até acima do rodapé, então quem rola alcança o botão. O clique por coordenada do smoke caiu no rodapé porque o botão estava fora da área visível | Confirmar no `/test` |
| ✅ | Motor | Sem `Date.now()`, `new Date()` ou `Math.random()` em `src/engine/planner/`; nenhum import de fora do motor; sem número solto (`DEFAULT_CURRENT_DAYS`, `DAYS_PER_WEEK`) | Nenhuma |
| ✅ | Dados | `QuestSelection` só circula entre motor, `src/features/onboarding` e `src/state/onboarding.ts` (Zustand em memória). Nenhuma migration, backup no formato de antes | Nenhuma |

Regras novas do motor: nenhuma. A fórmula da fatia 1 (`max(dose, dias atuais)` até o teto) continua a mesma; a
fatia muda de onde vêm os dias atuais. As decisões provisórias (`DEFAULT_CURRENT_DAYS = 0`, a lista de 16 quests,
esconder a pergunta quando a dose já chega ao teto) estão registradas no plano como BCF-Q1 a BCF-Q3.

Corte da spec: o implementado corresponde à fatia 2 de `specs/engine-baseline-frequency.md`. Duas divergências,
registradas no plano: as quests de abstinência não perguntam (BCF-D3) e a pergunta some quando a dose já leva a
quest ao teto (BCF-Q3).

## Correções aplicadas

- `src/ui/components/Chip.tsx`: largura mínima de 44 pt e conteúdo centralizado. Os outros usos do `Chip`
  (`LanguagePicker`, `SkipSheet`, `SuggestionCard`, `StartDatePicker`, `AnchorPicker`) têm rótulos mais largos que
  44 pt e ficam em fileiras ou rolagem horizontal, onde o chip tem a largura do conteúdo; o visual deles não muda.
- `src/engine/types.ts`: JSDoc de `CurrentDaysQuestion.max` sem a afirmação de que a última opção sempre lê
  "ou mais". Só comentário; nenhum teste afetado.
- `docs/PENDING.md`: BCF-P1, BCF-P2 e BCF-P3 num bloco próprio, logo depois das pendências da fatia 1.

## Raio de impacto

| Símbolo | Consumidores |
| --- | --- |
| `QuestSelection.currentDays` (opcional) | `composePlan`, `validateSelection`, `swapQuest` (não leva a resposta), `setQuestAnchor` (mantém), `journeySummary` e `useConfirmOnboarding` (recebem a seleção), `useOnboardingSession` |
| `weekFrequency` (5º parâmetro opcional) | `compose.ts:38` (passa a resposta), `edit.ts:77` (piso da dose), `progression/review.ts:375` (sem mudança) |
| `asksCurrentDays`, `suggestedCurrentDays`, `currentDaysQuestion`, `setQuestCurrentDays` | só o motor, `usePlanDraft` e os testes |
| `CurrentDaysQuestion` | `usePlanDraft`, `usePlanText`, `if-then.tsx` |
| `Chip` (largura mínima) | `AnchorPicker`, `CurrentDaysPicker`, `LanguagePicker`, `SkipSheet`, `SuggestionCard`, `StartDatePicker` |
| `ifThen.currentDays.*` | `usePlanText`, `if-then.tsx` |

## Verificar no `/test`

`pnpm web`, 390 × 844 e 375 × 667, pt-BR e en, saúde simulada `typical`.

Respostas para ter o treino de força **e** meditar: A1/A2 com Saúde e Mente; B1 "Ganhar força"; B2 "1 dia"; B5
Academia; C1 só "Vivo estressado e esgotado" / "I'm stressed and worn out" (`stress` aponta para `meditate` em
`PREFERRED_QUESTS_BY_MIND_ISSUE`; "ansioso" e "irritado" levam à respiração guiada, que não pergunta, e foi o que
o smoke do `/develop` marcou); S6 "Preciso de estrutura"; S7 7; S8 Gradual. Para BCF-T4 e BCF-T6 com uma quest de
teto 7, o diário (`journal`, C1 "desanimado" ou "sozinho") ou o sol pela manhã.

- BCF-T1 a BCF-T10 do plano. Em BCF-T6, o último chip de uma quest de teto 7 lê "7" (desvio 1), não "7+".
- Largura do chip "0": com a correção, a caixa deve medir pelo menos 44 × 44 em 375 × 667. Repro: abrir a pergunta
  de meditar e medir o `getBoundingClientRect()` do chip "0".
- Botão "Já faço isso" sob o rodapé: rolar a tela até o fim, sem `scrollIntoView`, e tocar no botão da última quest.
  Esperado: abre o seletor e não navega para a `plan-review`.
- `aria-checked="true"` só no chip marcado, `role="radio"` em cada chip e `role="radiogroup"` na fileira, nos dois
  idiomas (BCF-T10).
- Plural em pt-BR: o botão de meditar sem resposta lê "Já faço isso: ainda não"; com 1, "1 dia por semana".
- Escolher 0 numa quest com dose acima de 0 (meditar): o botão muda para "ainda não", o plano fica em 3× e a
  `plan-review` passa a mostrar "Restaurar o plano sugerido".

## Lacunas de teste

| Lacuna | Veredito |
| --- | --- |
| Teto de `currentDaysQuestion` contra o teto de `weekFrequency` com dias disponíveis menores que o alvo (quest com dias restritos) | aberta; risco baixo, as duas contas usam `availableDays` com o mesmo `startDate` |
| `Chip` sem teste de componente | fora de escopo (telas e componentes não têm teste unitário na v1) |
| Fixtures `life-reset-run-1/2` | fora de escopo; ainda não existem, e sem resposta o plano não muda (BCF-R4, com teste) |

As regras BCF-R1 a BCF-R9 têm teste nomeado pela regra em `currentDays.test.ts`, `planEdit.test.ts` e
`journey.test.ts`. A revisão não rodou a suíte: só a correção de comentário tocou o motor.

## Decisões em aberto

1. **Branch.** A atual não passa no regex. Recomendação: o orquestrador cria `feat/baseline-current-frequency` a
   partir de `main` antes de commitar esta feature, ou usa a branch que decidir para o ciclo inteiro.
2. **Índice não está vazio.** `git diff --cached --stat` mostra três renomeações preparadas
   (`specs/journey-summary.md`, `specs/onboarding-language-toggle.md`, `specs/questionnaire-v2.md` para
   `docs/features/<slug>/spec.md`). Não são desta feature; vão no commit `docs(specs)` do `/spec --sync`. Resolva
   antes do primeiro commit daqui.
3. **Rótulo do teto 7.** Adotado "7" sem "+". Se o produto quiser outro, muda só `meansOrMore`.
4. BCF-Q1 a BCF-Q6 do plano seguem abertas, todas implementadas na opção adotada.

## Gates

| Comando | Resultado (medido nesta revisão, depois das correções) |
| --- | --- |
| `pnpm check` | exit 0. "Checked 453 files… No fixes applied. Found 1 info" (`useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`, fora desta feature) |
| `pnpm typecheck` | exit 0 |

## Plano de commits

Na ordem. `types.ts`, `constants.ts`, `pt-BR.ts`, `en.ts`, `docs/SCREENS.md` e `docs/PENDING.md` têm mudanças de
outras features não commitadas: adicione só o bloco desta fatia. Nos quatro primeiros, o bloco é um hunk próprio
(`git add -p`). No `docs/SCREENS.md` o hunk `@@ -60,13` junta a linha `Result` (art-character-identity) com a linha
`Plan` desta fatia, então é preciso um patch só com a linha `Plan` aplicado com `git apply --cached`.

Dependências: o commit de `app` precisa do de `engine` (tipos e funções novas) e das chaves do de `i18n` para os
textos aparecerem; o de `ui` não depende de nada.

| # | Mensagem | Arquivos |
| --- | --- | --- |
| 1 | `feat(engine): start each habit from the days already done` | `src/engine/types.ts` (só o hunk de `QuestSelection.currentDays` e `CurrentDaysQuestion`), `src/engine/constants.ts` (só o hunk de `DEFAULT_CURRENT_DAYS`), `src/engine/planner/training.ts`, `src/engine/planner/goals.ts`, `src/engine/planner/compose.ts`, `src/engine/planner/context.ts`, `src/engine/planner/edit.ts`, `src/engine/planner/index.ts`, `src/engine/__tests__/currentDays.test.ts`, `src/engine/__tests__/planEdit.test.ts`, `src/engine/__tests__/journey.test.ts` |
| 2 | `fix(ui): give chips a minimum touch width` | `src/ui/components/Chip.tsx` |
| 3 | `feat(app): ask in the plan how many days each habit is already done` | `src/features/onboarding/usePlanDraft.ts`, `src/features/onboarding/usePlanText.ts`, `src/features/onboarding/CurrentDaysPicker.tsx`, `app/(onboarding)/if-then.tsx` |
| 4 | `feat(i18n): add the current days question to the plan` | `src/i18n/pt-BR.ts` (só o bloco `ifThen.currentDays`), `src/i18n/en.ts` (só o bloco `ifThen.currentDays`), `src/i18n/__tests__/currentDaysTexts.test.ts` |
| 5 | `docs(docs): describe the current days question and its manual checks` | `docs/SCREENS.md` (só a linha `Plan`), `docs/PENDING.md` (só os três itens de origem `baseline-current-frequency`) |
| 6 | `docs(features): baseline-current-frequency` | `docs/features/baseline-current-frequency/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`) |

Varredura do artefato: nenhum token, senha ou dado de saúde real em `docs/features/baseline-current-frequency/`.

Título de PR sugerido: `feat(engine): ask how many days each habit is already done`.

Commits realizados:

| # | Hash | Conferido com `git show --stat` |
| --- | --- | --- |
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
| 6 | | |
