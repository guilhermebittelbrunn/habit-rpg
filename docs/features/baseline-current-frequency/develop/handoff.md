# Handoff: baseline-current-frequency (fatia 2 da engine-baseline-frequency)

Plano: [`analyze/plan.md`](../analyze/plan.md). Rodada autônoma do `/cycle`, sem o usuário na tela. Nada
commitado, nenhuma branch criada.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
| --- | --- | --- |
| engine | `src/engine/types.ts` (compartilhado) | `QuestSelection.currentDays?` e `CurrentDaysQuestion { value, max }`, num bloco próprio logo após `QuestSelection` |
| engine | `src/engine/constants.ts` (compartilhado) | `DEFAULT_CURRENT_DAYS = 0`, logo depois de `TRAINING_QUESTS` |
| engine | `src/engine/planner/training.ts` | `asksCurrentDays`, `suggestedCurrentDays` |
| engine | `src/engine/planner/goals.ts` | `weekFrequency` com o 5º parâmetro opcional `answeredDays`; a sugestão sai de `suggestedCurrentDays` |
| engine | `src/engine/planner/compose.ts` | passa `item.currentDays ?? null` |
| engine | `src/engine/planner/context.ts` | `isValidCurrentDays` (exportada) e a checagem em `validateSelection` |
| engine | `src/engine/planner/edit.ts` | `currentDaysQuestion`, `setQuestCurrentDays` |
| engine | `src/engine/planner/index.ts` | exports novos |
| engine | `src/engine/__tests__/currentDays.test.ts` (novo), `planEdit.test.ts`, `journey.test.ts` | testes das regras |
| app | `src/features/onboarding/usePlanDraft.ts` | `PlanDraftQuest.currentDays` e `ReadyPlanDraft.setCurrentDays` |
| app | `src/features/onboarding/usePlanText.ts` | `currentDaysAnswer`, `currentDaysOption`, `currentDaysOptionA11y` |
| app | `src/features/onboarding/CurrentDaysPicker.tsx` (novo) | fileira de `Chip` rádio de 0 a `max`, no formato do `AnchorPicker` |
| app | `app/(onboarding)/if-then.tsx` | botão secundário com a resposta e o seletor, antes do "Mudar o momento" |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` (compartilhados) | bloco `ifThen.currentDays`, logo depois de `anchorOptionA11y` |
| i18n | `src/i18n/__tests__/currentDaysTexts.test.ts` (novo) | textos e plurais nos dois idiomas |
| docs | `docs/SCREENS.md` (compartilhado) | linha `Plan`, um trecho acrescentado |

Nada em `src/data`, `src/health` nem `src/ui`. Nenhuma dependência nova; continua no Expo Go.

Nos arquivos compartilhados, cada edição foi num bloco contíguo e próprio. `git diff --stat` antes e depois
confirmou que só as linhas desta fatia entraram (`types.ts` foi de 30 para 40 linhas acrescentadas,
`constants.ts` de 3 para 5).

## Regras do motor implementadas

| Regra | Constante | Teste (`currentDays.test.ts`, salvo indicação) |
| --- | --- | --- |
| BCF-R1: pergunta nas 16 quests de frequência variável, menos abstinência | nenhuma (`quest.frequency`, `quest.substitute`) | "pergunta nas quests de frequência variável…", "não pergunta na base, no sono, em leitura nem nas quests de abstinência", "as 16 quests do catálogo que perguntam" |
| BCF-R2: some quando a dose já leva ao teto | `DOSE_FREQUENCY_DELTA` | "flexões no nível 4 começam no alvo e não perguntam" |
| BCF-R3: sugestão = dias de treino no treino, zero nas outras | `DEFAULT_CURRENT_DAYS` (provisória), `TRAINING_QUESTS` | "a sugestão de flexões com 4 dias ou mais em B2 é 4", "a sugestão de meditar é zero", "com o provider simulado a sugestão do treino vem de B2", "sem B2 e com o provider simulado a sugestão do treino é zero" |
| BCF-R4: sem resposta, o plano é o de antes | as mesmas | "sem resposta, a seleção sugerida monta o mesmo plano de antes" (4 entradas, contra a fórmula antiga escrita no teste), "responder a própria sugestão em todas as quests dá o mesmo plano que não responder" |
| BCF-R5: `max(dose, resposta)`, até o alvo e os dias disponíveis | `MIN_WEEKLY_FREQUENCY`, `DAYS_PER_WEEK` | meditar 5 → 5×, 7 → 6×, 0 → 3×; flexões 1 com B2 4+ → 2×; o treino de força segue B2; a resposta vale com o provider simulado |
| BCF-R6: dias pela distribuição de sempre | nenhuma | "meditar com 5 dias ocupa 5 dias espaçados da semana 1", "uma quest respondida em 7× ocupa a semana inteira" |
| BCF-R7: opções de 0 ao teto | nenhuma | "o teto da corrida é 3 e a sugestão de 4 dias aparece como 3", "o teto de uma quest de alvo 7 é 7" |
| BCF-R8: inteiro de 0 a 7, em quest da seleção que pergunta | `DAYS_PER_WEEK` | recusa −1, 2,5, 8 e NaN no `composePlan` e no `setQuestCurrentDays`; recusa em abstinência, na base e fora da seleção |
| BCF-R9: a troca apaga a resposta, a âncora mantém | nenhuma | `planEdit.test.ts`: "a troca leva a quest nova sem resposta", "mudar a âncora mantém a resposta" |
| Resumo da jornada usa a resposta | nenhuma | `journey.test.ts`: "o resumo da jornada usa a resposta: meditar com 5 dias aparece em 5× no plano do resumo" |

O teste de BCF-R4 pega regressão de verdade: com a sugestão trocada à mão para `Math.max(4, …)` em `goals.ts`,
3 dos 5 casos do bloco falharam (`pnpm exec vitest run src/engine/__tests__/currentDays.test.ts -t "BCF-R4"`).
O arquivo foi restaurado logo depois.

`src/engine/__tests__/planner.test.ts` não foi tocado (`git diff --quiet` limpo) e passa com 157 testes, o que
mostra que a regra da fatia 1 continua igual.

## Schema

Nenhuma migration. A resposta vive em `QuestSelection` na sessão do onboarding; o banco recebe só o efeito
(frequência e dias da semana 1), que o `OnboardingRepository.complete` já grava. Formato do backup inalterado.

## Códigos de erro

Nenhum código novo. A resposta inválida lança `INVALID_PLAN_INPUT` com `field: "selection"`, que já tem texto
em `errors.INVALID_PLAN_INPUT` nos dois idiomas e aparece no `if-then` por `draft.editErrorCode`.

Chaves novas em `ifThen.currentDays`, iguais em pt-BR e en: `button_zero/_one/_other`, `buttonAtLeast`,
`buttonA11y`, `question`, `hint`, `option`, `optionAtLeast`, `optionA11y_zero/_one/_other`,
`optionAtLeastA11y`. `parity.test.ts` passa.

## Desvios em relação ao plano

1. **"N+" não aparece quando o teto é 7.** O plano mandava a última opção sempre ler "N+" e "N dias ou mais".
   Numa quest de alvo 7 (sol pela manhã, refeição, diário, limite de jogos, preparar o amanhã, caminhar depois
   da refeição) isso viraria "7+" e "7 dias por semana ou mais", que não existe. Agora o "ou mais" só aparece
   quando o teto é menor que 7 (`meansOrMore` em `usePlanText.ts`, com `DAYS_PER_WEEK`). O BCF-T6 do plano fala
   em "sem cortar o '7+'": no `/test`, o último chip de uma quest de teto 7 lê "7".
2. Os textos do botão e dos chips ficaram em `usePlanText` e não soltos na tela. O plano deixava a escolha ao
   desenvolvedor.
3. As chaves sem plural usam `{{days}}` ou `{{max}}` em vez de `{{count}}` (`buttonAtLeast`, `hint`, `option`,
   `optionAtLeast`, `optionAtLeastA11y`). Com `count`, o i18next procura sufixo de plural sem precisar.
4. `_zero` também no pt-BR: na regra de plural do português, 0 cai em `one`, então sem `_zero` o botão diria
   "0 dia por semana". O plano já listava `_zero`; o registro aqui é só do motivo.
5. Testes além do plano: "sem B2 e com o provider simulado a sugestão do treino é zero", "responder a própria
   sugestão… dá o mesmo plano" e o caso de referência do BCF-T1 no motor.

## Decisões em aberto e bloqueios

Sem bloqueio. Continuam abertas as perguntas do plano, todas implementadas na opção adotada: BCF-Q1
(`DEFAULT_CURRENT_DAYS = 0` e a lista de BCF-R1 são provisórias; o texto ao PRODUCT-SPEC espera aprovação),
BCF-Q2 (16 quests), BCF-Q3 (esconder quando a dose já chega ao teto), BCF-Q4 (a resposta vence o dado
medido), BCF-Q5 (só na sessão) e BCF-Q6 (o deslocamento de distribuição de uma quest em 7×).

Nova, do desvio 1: a opção de teto 7 lê "7" sem "+". Se o produto preferir outro rótulo, é só mudar
`meansOrMore`.

## Validação

| Comando | Resultado medido |
| --- | --- |
| `pnpm gates` (check + typecheck + test) | exit 0. Biome: "Checked 452 files… No fixes applied. Found 1 info" (o info é `useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`, arquivo que esta fatia não toca). `tsc --noEmit` limpo. Vitest: 77 arquivos, 1619 testes passando |
| `pnpm exec vitest run src/engine/__tests__/currentDays.test.ts` | 39 passed |
| `pnpm exec vitest run src/i18n/__tests__/currentDaysTexts.test.ts` | 5 passed |
| `pnpm exec vitest run src/engine/__tests__/planner.test.ts` | 157 passed, arquivo intacto |
| `pnpm exec vitest run src/engine` | 27 arquivos, 1106 passed |

O número total de arquivos de teste variou entre execuções (76 e 77) porque outro agente acrescentou um teste
no working tree durante a rodada.

Smoke local no `pnpm exec expo start --web --port 8093` (porta livre conferida com `lsof`, processo próprio
encerrado no fim, porta devolvida), com `agent-browser` em 390 × 844 e en. Serviu só para seguir: o
questionário com Saúde e Mente, B2 "1 dia", academia, S6 "Preciso de estrutura", S7 7 e S8 Gradual levou a
um `if-then` com o treino de força em 2× e o botão "Already doing it: 1 day a week"; escolher "4+" mudou
para 4× e 4 dias na fileira. Isso não é validação.

## A verificar no `/test`

- BCF-T1 a BCF-T10 do plano, como descritos lá. Com as respostas acima o plano saiu sem meditar (veio a
  respiração guiada, que não pergunta); para ter meditar, ajuste as respostas da Mente.
- Botão no fim da tela fica sob o rodapé fixo "Review the plan": um clique por coordenada nele cai no rodapé e
  navega para a `plan-review`. No smoke, rolar o botão para o centro (`scrollIntoView({ block: "center" })`)
  resolveu. Vale conferir se uma pessoa rolando a tela até o fim alcança o botão (repro: plano com o treino
  de força como 3ª quest, 390 × 844, sem rolar).
- Largura dos chips de um dígito: o `Chip` tem altura mínima de 44 pt, mas não largura mínima. Medir no
  iPhone SE (375 × 667) a caixa do chip "0" (BCF-T6).
- Desvio 1: numa quest de teto 7, o último chip lê "7" e o botão "Already doing it: 7 days a week".
- Textos em pt-BR na tela e o `aria-checked` dos chips (BCF-T10).

## Pendências manuais novas

As três do plano, para o `docs/PENDING.md` no `/review`: BCF-P1 (refazer o questionário, opcional, para o
programa atual usar a resposta), BCF-P2 (texto grande e VoiceOver no seletor, só no iPhone) e BCF-P3 (na F9,
conferir a sugestão vinda dos treinos medidos e decidir a BCF-Q4).
