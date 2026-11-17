# Handoff: dias da semana disponíveis para os hábitos

Implementação do plano `analyze/plan.md`, feita numa rodada autônoma do `/cycle`, por cima do working tree que já
traz `health-no-simulated-data` e `exercise-baseline` sem commit. A lista de arquivos abaixo é só desta feature,
medida com `.context/feature-diff.sh after-exercise-baseline --stat` (36 arquivos, contando os dois do `/analyze`,
mais `docs/SCREENS.md`, que entrou depois da medição).

Nada foi commitado e nenhuma branch foi criada.

## Desvio que muda uma expectativa do `/test`

O plano diz, no WA-R6 e no WA-T4, que com seg, qua e sex a pergunta "você já faz isso?" de um treino "vai até 2".
Com flexões no nível de dose 2 a pergunta não aparece: o teto de início é 2 e a dose já começa em 2, e
`currentDaysQuestion` devolve `null` quando nenhuma resposta muda a frequência (regra que já existia). O teste do
WA-R6 em `currentDays.test.ts` usa abdominais (`sit_ups`, início 1 no catálogo), que mostra a pergunta com máximo 2
e prende a resposta 3 em 2. Um segundo teste afirma que flexões no nível 2 ficam sem pergunta. No WA-T4, o
`analista-qa` deve procurar a pergunta numa quest que comece abaixo do teto (abdominais, ou flexões no nível 1).

## Blueprint para arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/questionnaire/options.ts` | `WEEKDAYS`, `WEEKDAY_SHORTCUTS`, tipo `Weekday` |
| engine | `src/engine/questionnaire/questions.ts` | `QUESTIONNAIRE_VERSION = 4`, `OptionShortcut`, `MultipleQuestion.shortcuts`, S12 entre S5 e S6 |
| engine | `src/engine/questionnaire/upgrade.ts` | passo `3: v3ToV4`, que preenche S12 com os 7 dias quando falta |
| engine | `src/engine/questionnaire/signals.ts` | sinal `availableWeekdays`, convertido e ordenado |
| engine | `src/engine/questionnaire/selection.ts` | `applyShortcut`, `matchingShortcut` |
| engine | `src/engine/types.ts` | `Answers.S12`, `QuestionnaireSignals.availableWeekdays` |
| engine | `src/engine/constants.ts` | `WEEKDAY_NUMBER`, `AVAILABLE_DAYS_START_MARGIN` |
| engine | `src/engine/errors.ts` | campo `availableWeekdays` em `InvalidPlanInputField` |
| engine | `src/engine/planner/schedule.ts` | `followsAvailableWeekdays`, `availableDays(quest, startDate, weekdays)`, `startDayLimit` |
| engine | `src/engine/planner/goals.ts` | 3º parâmetro de `weekFrequency` renomeado para `dayLimit` |
| engine | `src/engine/planner/compose.ts`, `edit.ts` | passam os dias da S12 e o teto de início |
| engine | `src/engine/planner/context.ts` | `validatePlannerInput` recusa `availableWeekdays` vazio |
| engine | `src/engine/planner/index.ts` | exporta `followsAvailableWeekdays` e `startDayLimit` |
| engine | `src/engine/progression/review.ts` | `nextItemFor` e `applyReviewChoices` passam os dias da S12 e o teto |
| engine (testes) | `fixtures/builders.ts`, `questionnaire.test.ts`, `questionnaireFlow.test.ts`, `answersUpgrade.test.ts`, `planner.test.ts`, `currentDays.test.ts`, `weeklyReview.test.ts`, `nextCycle.test.ts` | testes WA-R1 a WA-R13 e ajustes da seção 7.1 do plano |
| data (testes) | `AnswersRepository.test.ts`, `OnboardingRepository.test.ts`, `ProgramRepository.test.ts` | bloco "versão 3"; S12 e `availableWeekdays` nas fixtures literais que precisaram |
| app | `src/features/onboarding/OptionShortcuts.tsx` (novo) | fileira de `Chip`s com `flexWrap` e `gap: space[2]`, no arranjo do `CurrentDaysPicker`; só tokens |
| app | `src/features/onboarding/useQuestionnaire.ts` | `chooseShortcut` e `step.activeShortcut` |
| app | `src/features/onboarding/questionOptions.ts` | `questionShortcuts(t, question)` |
| app | `app/(onboarding)/questions.tsx` | `OptionShortcuts` entre a dica e o `ChoiceList` |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `onboarding.S12` (título, 7 dias, 3 atalhos), `questionnaire.shortcutA11y`, texto novo de `onboarding.S7.title` |
| i18n (testes) | `engineKeys.test.ts`, `onboardingTexts.test.ts` | chaves dos atalhos; WA-R12; rótulo do atalho |
| docs | `docs/SCREENS.md` | linha `Question` com a S12 e a spec; "15 a 23" virou "16 a 24" (texto e fluxograma) |

`health` e `ui`: sem mudança, como o plano previa. Nenhuma dependência nova.

## Regras do motor: regra, constante, teste

Contagem medida com `pnpm exec vitest run -t "WA-R"`: 42 testes passam (os nomes começam pela regra).

| Regra | Constante ou símbolo | Testes |
|-------|----------------------|--------|
| WA-R1 | `WEEKDAYS`, S12 em `QUESTIONS` | 5 em `questionnaire.test.ts` (posição para todas as combinações de A2 com até 2 áreas e S2; opções; `too_few`; `unknown_option`; `missing`) |
| WA-R2 | `WEEKDAY_NUMBER` | 2 em `questionnaire.test.ts` |
| WA-R3 | `WEEKDAY_SHORTCUTS`, `applyShortcut`, `matchingShortcut` | 5 em `questionnaire.test.ts` |
| WA-R4 | `followsAvailableWeekdays` | 3 em `planner.test.ts`; um deles compara a lista de quests que obedecem com as 14 da seção 4.3 do plano |
| WA-R5 | `availableDays` | 4 em `planner.test.ts`, com os 7 dias da semana como Dia 1 |
| WA-R6 | `AVAILABLE_DAYS_START_MARGIN`, `MIN_WEEKLY_FREQUENCY`, `startDayLimit` | 5 em `planner.test.ts` e 2 em `currentDays.test.ts` |
| WA-R7 | sem constante nova | 2 em `weeklyReview.test.ts` (seg/qua/sex: 2×, 3× na sexta, para em 3×; dias úteis por 6 revisões) |
| WA-R8 | sem mudança | 1 em `weeklyReview.test.ts` (os 4 dias da semana 1 continuam na semana 2) |
| WA-R9 | `QUESTIONNAIRE_VERSION = 4`, `v3ToV4` | 6 em `answersUpgrade.test.ts` e 3 em `AnswersRepository.test.ts` |
| WA-R10 | `applyReviewChoices` | 1 em `weeklyReview.test.ts` (sugestão de flexões a quem treina 4 dias, com seg/qua/sex: 2× e só nesses dias) |
| WA-R11 | `nextCycle` sem mudança | 1 em `nextCycle.test.ts` |
| WA-R12 | só texto | 1 em `onboardingTexts.test.ts` |
| WA-R13 | `INVALID_PLAN_INPUT` com `field: "availableWeekdays"` | 1 em `planner.test.ts` |

O caso "todos os dias não muda nada" tem prova direta: o teste "WA-R6: com os 7 dias, o teto de início não corta
nenhuma quest do catálogo" compara `weekFrequency` com o teto novo e com o antigo para todas as quests, os 7 dias
de início, as 4 doses e de 0 a 7 dias já feitos. Além disso, os 1960 testes que já existiam usam
`signalsBuilder` e `answersBuilder` com os 7 dias e continuam passando.

## Schema

Nenhuma migration. A S12 fica no JSON de `answers.payload`. Uma linha gravada na versão 3 é lida com S12 = os 7
dias, e a leitura não reescreve a linha (teste "WA-R9: a leitura da versão 3 não reescreve a linha gravada"). Um
rascunho da versão 3 é descartado, e o próximo `saveDraft` grava na versão 4 (teste "WA-R9: getDraft descarta o
rascunho da versão 3...").

## Códigos de erro

Nenhum código novo. `INVALID_PLAN_INPUT` ganhou o campo `availableWeekdays` e usa a chave `errors.INVALID_PLAN_INPUT`,
que já existe nos dois idiomas. Chaves novas em pt-BR e en com a mesma árvore: `onboarding.S12.title`,
`onboarding.S12.options.{mon..sun}`, `onboarding.S12.shortcuts.{work_days, mon_wed_fri, every_day}`,
`questionnaire.shortcutA11y`. `onboarding.S7.title` mudou nos dois. A paridade passa em `src/i18n/__tests__`
(70 testes) e o `pnpm typecheck` passa, que também confere a árvore do `en.ts`.

## Desvios menores

- `currentDays.test.ts`: além da linha 183 citada no plano, a chamada da linha 300 (teste BCF-R6) também
  precisou do 3º argumento de `availableDays`. Mudança só de assinatura.
- Fixtures literais: só três precisaram de mudança. `planner.test.ts` (caso reproduzido da `exercise-baseline`) e
  `OnboardingRepository.test.ts` ganharam S12 com os 7 dias, porque passam por `deriveSignals`.
  `ProgramRepository.test.ts` ganhou `availableWeekdays` nos sinais montados à mão. As fixtures de
  `AnswersRepository`, `ProfileRepository`, `planEdit` e a `V1_PAYLOAD` do `answersUpgrade` ficaram como estavam:
  só são gravadas e relidas, ou já sobem pelo upgrade. A `ANSWERS` do `AnswersRepository.test.ts` serve de payload
  da versão 3 no bloco novo.
- Testes além dos que o plano nomeia: S12 sem resposta (`missing`), pergunta sem atalhos, WA-R8 com teste próprio,
  a subida 3 → 4 sem mexer no objeto recebido, a revisão semanal de um programa da versão 3 e o texto do
  `questionnaire.shortcutA11y`.
- Na tela, o teste para desenhar a fileira é `shortcuts.length > 0` (vindo de `questionShortcuts`), e não
  `question.kind === "multiple" && question.shortcuts`. O resultado é o mesmo e a tela não lê a definição da
  pergunta.
- `docs/PENDING.md` não foi editado aqui. Segui o que a `exercise-baseline` fez: WA-P1 a WA-P3 ficam para o
  `/review`, abaixo.

Nenhum teste existente foi apagado ou afrouxado. Os que mudaram de expectativa estão na seção 7.1 do plano: versão 3
para 4, "15 e 23" para "16 e 24" e os totais do progresso com um a mais.

## Decisões em aberto

As perguntas WA-Q1 a WA-Q7 do plano continuam como estão, com a opção adotada implementada: acordar fora da S12
(WA-Q1), `focus_block` caindo nos dias da S12 quando não sobra dia útil (WA-Q2), quests de alvo 7 nos 7 dias
(WA-Q3), contagem das flexíveis sem mudança (WA-Q4), sem linha de ajuda (WA-Q5), orçamento de minutos por plano
(WA-Q6) e a proposta de texto para o PRODUCT-SPEC (WA-Q7). Nada bloqueou a implementação.

## Validação

- `pnpm gates` (Biome em 469 arquivos sem erro, `tsc --noEmit` limpo, Vitest): 84 arquivos, 2002 testes passando.
  Antes da feature: 84 arquivos, 1960 testes. Os 42 a mais são os 41 testes novos com prefixo WA-R e o do rótulo do
  atalho; o "WA-R9: o questionário atual é a versão 4" é o teste da versão 3 renomeado.
- Smoke local, que não conta como validação: a porta 8081 estava livre, subi `pnpm web`, o bundle web
  compilou (1298 módulos, HTTP 200) com as chaves novas dentro, e derrubei o processo que subi. A porta ficou
  livre de novo. Não abri a tela no navegador e não salvei screenshot.

## A verificar no `/test`

- WA-T1: depois da S5 aparece a S12 com título, dica "Escolha uma ou mais", três chips e os 7 dias; "Continuar"
  desabilitado sem dia marcado.
- WA-T2: cada atalho troca a seleção inteira e fica destacado; desmarcar um dia na lista tira o destaque; tocar o
  atalho já ativo não muda nada.
- WA-T3: a seleção persiste ao continuar e voltar; S6 vem depois da S12; a S7 mostra o texto novo nos dois idiomas.
- WA-T4: com seg, qua e sex e Dia 1 numa segunda, as quests de prática marcam só seg, qua e sex no se–então; água e
  redes marcam os 7. A pergunta "você já faz isso?" aparece com máximo 2 só em quest que começa abaixo do teto (ver
  o desvio no topo).
- WA-T5 e WA-T6: dias úteis sem fim de semana no se–então e no resumo da jornada; um dia só (sábado) monta o plano
  sem erro, com as quests de prática em 1×.
- WA-T7: cada chip com rótulo "Marcar …"/"Select …" e `aria-selected`; os dias como `checkbox`.
- Fileira de chips no iPhone SE (375 pt): espero que quebre para a segunda linha sem cortar texto, mas não medi.

## Pendências manuais (para o `/review` levar ao `docs/PENDING.md`)

- WA-P1: quem já tem programa em andamento continua com os 7 dias. Para usar os dias escolhidos é preciso refazer
  o questionário (Ajustes → Refazer o questionário), o que começa um programa novo. Exportar backup antes, se
  quiser guardar o atual.
- WA-P2: um questionário pela metade (rascunho da versão 3) é descartado ao abrir a versão nova, e é preciso
  responder de novo desde a A1.
- WA-P3: no iPhone (Expo Go), conferir a fileira de atalhos na S12 (quebra de linha, fonte nativa), o VoiceOver
  anunciando o atalho selecionado e, ao longo de uma semana, os lembretes das quests de prática só nos dias
  escolhidos.

## Plano de commits sugerido

Segue a seção 10.8 do plano, com o conteúdo de cada arquivo tirado do snapshot desta feature:

1. `feat(engine): ask the weekly practice days in the questionnaire`
2. `feat(engine): keep practice quests on the chosen weekdays`
3. `test(data): read version 3 answers with every weekday`
4. `feat(app): weekday shortcuts in the questionnaire`
5. `feat(i18n): practice days question and new confidence text`
6. `docs(docs): weekly availability in screens and pending`
7. `docs(features): weekly-availability`

`src/engine/constants.ts`, `src/engine/types.ts` e os testes de `planner`/`questionnaire` são divididos entre os
commits 1 e 2. Se a divisão por hunk der trabalho demais no `/review`, juntar 1 e 2 num commit só de `engine`
também respeita a regra de um commit por camada.
