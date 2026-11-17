# Handoff: modalidade de exercício, equipamento em casa e quest de esteira (fatia 1)

Implementação da fatia 1 do [`analyze/plan.md`](../analyze/plan.md), numa rodada autônoma do `/cycle`. O código
está no working tree, sem commit, por cima de `health-no-simulated-data`, `exercise-baseline` e
`weekly-availability`. Para ver só esta feature: `.context/feature-diff.sh after-weekly-availability --stat`.
A fatia 2 (registro da sessão no dia, migration `quest_sessions`) não foi tocada.

## Blueprint → arquivos

Motor (`src/engine`):

| Parte do blueprint | Arquivos |
|--------------------|----------|
| Opções de B5 a B8 | `questionnaire/options.ts` (`HOME_EQUIPMENT`, `OUTDOOR_ACCESS`, `EQUIPMENT` como união, `MODALITIES`, `RECENT_ACTIVITIES`, `PREFER_NOT_OPTION`) |
| Perguntas e versão 5 | `questionnaire/questions.ts` (`BodyQuestion`, `MeasureRange`, B5 no bloco base, B6, B7, B8 depois de B2, `QUESTIONNAIRE_VERSION = 5`) |
| Validação de B8 | `questionnaire/validate.ts` (`isBodyMeasureValid`, caso `body`) |
| Seleção de B8 | `questionnaire/selection.ts` (`bodyAnswerOf`, `chooseBodyActivity`, `setBodyMeasure`) |
| Sinais | `questionnaire/signals.ts` (`equipment` = B5 + B6, `modalities`, `recentActivity`, `heightCm`, `weightKg`) |
| Subida 4 → 5 | `questionnaire/upgrade.ts` (`v4ToV5`) |
| Tipos | `types.ts` (`BodyAnswer`, `BodyMeasure`, `SessionGoal`, `SessionPlanGoal`, `session` em `QuestGoal`/`PlanGoal`/`GoalDisplay`, `requiresAnyModality`, `treadmill` em `QuestId`, `session` em `DayQuest` e `WeekGoalView`) |
| Constantes | `constants.ts` |
| Catálogo e filtro | `catalog/quests.ts` (quest `treadmill` no fim), `catalog/filters.ts` (`modalities` obrigatório) |
| Partida, distância e orçamento | `planner/goals.ts` (`treadmillStart`, `sessionDistanceKm`, `roundToTenth`, `initialGoalValue`, casos `session` em `planGoal` e `questMinutes`), `planner/journey.ts`, `planner/index.ts` |
| Pontuação e vaga de movimento | `planner/score.ts`, `planner/select.ts`, `planner/alternatives.ts`, `progression/review.ts` |
| Rampa e sessão da semana | `progression/ramp.ts` (`sessionAt`, `weekSession`, `sameSession`, casos `session` em `goalAt` e `rampLength`), `progression/day.ts`, `progression/board.ts`, `progression/cards.ts`, `progression/index.ts` |
| Próximo ciclo | `progression/nextCycle.ts` (`carriedGoal(goal, item)`) |
| Histórico e fim do ciclo | `insight/quest.ts`, `insight/cycle.ts` (`ContinuingQuest.session`) |

UI (`src/ui`): `components/NumberField.tsx` (novo), `numberText.ts` (novo: `parseWholeNumber`, `digitsFor`),
`components/Screen.tsx` (prop `avoidKeyboard`).

Telas e features: `app/(onboarding)/questions.tsx`, `src/features/onboarding/BodyFields.tsx` (novo),
`useQuestionnaire.ts` (`setMeasure`, `measureInvalid`), `questionOptions.ts` (`selectedOptions`),
`today/useGoalText.ts`, `today/useQuestText.ts`, `quest/useQuestDetailText.ts`, `review/useReviewText.ts`,
`milestones/useMilestoneText.ts`, `illustrations/scenes.ts` (`treadmill: null` e foco padrão).

i18n: `src/i18n/pt-BR.ts` e `src/i18n/en.ts`.

Docs: `docs/SCREENS.md` (linha `Question` e linha da spec na tabela sem artboard).

Dados: nenhum arquivo de produção. Só fixtures de teste em `src/data/__tests__/`.

## Regras do motor implementadas

| Regra | Constante | Teste |
|-------|-----------|-------|
| MT-R1 B5 a B8 depois de B2, para todos | ordem em `QUESTIONS` | `questionnaire.test.ts` "MT-R1: B5 a B8 aparecem depois de B2 sem a área Saúde"; `questionnaireFlow.test.ts` "EB-R1 e MT-R1: …" |
| MT-R2 B5 em casa, B6 fora de casa, "Nenhum" exclusivo | `HOME_EQUIPMENT`, `OUTDOOR_ACCESS` | `questionnaire.test.ts` "MT-R2: B5 lista…", "MT-R2/MT-R3: %s aceita Nenhum só sozinho" |
| MT-R3 B7 com oito modalidades e "Nenhum em especial" | `MODALITIES` | "MT-R3: B7 lista as oito modalidades…", "MT-R3: B7 Nenhum em especial vira lista vazia" |
| MT-R4 B8: atividade obrigatória; altura de 100 a 250 cm e peso de 30 a 300 kg, inteiros e opcionais | `HEIGHT_CM_MIN/MAX`, `WEIGHT_KG_MIN/MAX` | "MT-R4: …" (oito testes, inclusive `out_of_range`, `missing`, `unknown_option` e a regra do Continuar) |
| MT-R5 versão 5 e subida 4 → 5 | `QUESTIONNAIRE_VERSION = 5` | `answersUpgrade.test.ts` "MT-R5: …" (versão 5, três casos de B5 com Saúde, sem Saúde, B5 escondida no rascunho, mesmas quests liberadas, objeto recebido intacto, versão 1 chega à 5, revisão de programa da versão 4) |
| MT-R6 esteira exige esteira em B5 e esteira ou caminhar em B7 | `TREADMILL_MODALITIES`, `requiresAnyModality` | `catalog.test.ts` "MT-R6: …" (três testes) |
| MT-R7 esteira sai com as limitações de `walk_run` | `excludeIf` da `treadmill` | `catalog.test.ts` "MT-R7: a limitação %s tira a esteira" (8 casos) e "MT-R7: costas e ombro não tiram a esteira" |
| MT-R8 partida por atividade | `TREADMILL_START_BY_ACTIVITY` | `treadmill.test.ts` "MT-R8: atividade %s começa em %j" (4 casos) |
| MT-R9 peso alto para a altura começa como parado | `TREADMILL_HIGH_BMI = 25`, `TREADMILL_HIGH_BMI_ACTIVITY` | `treadmill.test.ts` "MT-R9: …" (limiar 25; IMC 34,6; IMC 25,0; IMC 24,9; só altura ou só peso; atividade vinda de B2) |
| MT-R10 sem B8, B2 pela posição; sem os dois, parado | `RECENT_ACTIVITY_BY_TRAINING_DAYS`, `DEFAULT_RECENT_ACTIVITY` | `treadmill.test.ts` "MT-R10: …" |
| MT-R11 semanas 1 a 3 e dias difíceis: 10 min na velocidade de partida | `minimalVersion: 10` | `treadmill.test.ts` "MT-R11: …" (três testes) |
| MT-R12 +5 min até 30, depois +0,3 km/h até +2,0 | `TREADMILL_MINUTES_STEP`, `TREADMILL_TARGET_MINUTES`, `TREADMILL_SPEED_STEP_KMH`, `TREADMILL_SPEED_GAIN_KMH` | `treadmill.test.ts` "MT-R12: …" (tabela de 0 a 11 passos, `rampLength` 10 e 8, revisão da semana 4 → 20 min a 4,5 km/h) |
| MT-R13 abaixo de 50% volta um passo | `rampSteps - 1` | `treadmill.test.ts` "MT-R13: semana com 40% na fase de velocidade volta para 30 min a 4,8 km/h" e "…na fase de tempo tira 5 min" |
| MT-R14 distância = min × km/h ÷ 60 | `MINUTES_PER_HOUR` | `treadmill.test.ts` "MT-R14: 15 min a 4,5 km/h dão 1,125 km" |
| MT-R15 modalidade de B7 soma 0,2 | `SCORE_WEIGHT_MODALITY` | `planner.test.ts` "MT-R15: …" (três testes, um deles na seleção do plano) |
| MT-R16 mapa modalidade → quests | `QUESTS_BY_MODALITY` | `planner.test.ts` "MT-R16: natação não pontua nenhuma quest", "…duas modalidades da mesma quest somam 0,2 uma vez só", "MT-R16: %s favorece %j" (7 casos) |
| MT-R17 vaga de movimento: joelho/quadril → alongamento; senão esteira elegível; senão caminhada | `TREADMILL_QUEST`, `LOW_IMPACT_RESTRICTIONS` | `planner.test.ts` "MT-R17: …" (sete testes, inclusive tornozelo e corte com S9 = 15) |
| MT-R18 próximo ciclo parte da sessão atingida | `carriedGoal` | `nextCycle.test.ts` "MT-R18: esteira em 30 min a 5,4 km/h começa o ciclo 2 nessa sessão com o mesmo alvo" |
| MT-R19 esteira conta os minutos de partida no limite de S9 | `questMinutes` | `planner.test.ts` "MT-R19: esteira de partida 25 min entra com 25 min no orçamento" |
| MT-R20 frequência parte dos dias de treino, de 2× a 4× | `TRAINING_QUESTS` | `currentDays.test.ts` "MT-R20: esteira com B2 %s…" (3 casos) |
| MT-R21 dose não muda a partida | sem constante | `treadmill.test.ts` "MT-R21: dose %i não muda a partida da esteira" (4 casos) |

Medição: `pnpm exec vitest run -t "MT-R"` → 98 passed. Por arquivo (`--reporter=verbose`): `treadmill.test.ts`
43, `questionnaire.test.ts` 94, `answersUpgrade.test.ts` 37, `catalog.test.ts` 52, `planner.test.ts` 210,
`currentDays.test.ts` 44, `nextCycle.test.ts` 37.

Textos com teste: `src/i18n/__tests__/sessionTexts.test.ts` (2: "15 min a 4,5 km/h (≈ 1,1 km)" e o inglês, 5,0
com a casa decimal); `src/features/today/__tests__/questText.test.ts` "useQuestText: sessão da esteira" (4: versão
mínima, meta, 5,0 km/h nos dois idiomas, dia difícil); `src/features/quest/__tests__/questDetailText.test.ts`
"useQuestDetailText: sessão da esteira" (2); `src/ui/__tests__/numberField.test.ts` (4: `"1a7b0"` → 170, vazio →
`null`, zero à esquerda, `digitsFor`). O i18next 27 aceitou `number(minimumFractionDigits: 1; maximumFractionDigits:
1)` sem `formatParams` no código (medido pelo `sessionTexts.test.ts`).

## Schema

Nenhuma migration. `CURRENT_SCHEMA_VERSION` continua 9. Altura, peso, B6 e B7 moram no `payload` JSON de `answers`.
Respostas gravadas nas versões 1 a 4 sobem na leitura pelo `v4ToV5`; a linha gravada não é reescrita (teste "a
leitura … não reescreve a linha gravada" em `AnswersRepository.test.ts`, que continua passando). Rascunho da versão
4 é descartado pelo `getDraft`, como nas versões anteriores: quem estiver no meio do questionário recomeça (MT-P3).

## Códigos de erro

Nenhum código novo. B8 inválida usa `INVALID_ANSWERS` com `missing`, `unknown_option` ou `out_of_range`, sem o
valor digitado nos detalhes. Chaves novas em pt-BR e en: `onboarding.B5` (texto novo) a `onboarding.B8`,
`questionnaire.body.*`, `quests.treadmill.*`, `today.goal.session`. Paridade e `engineKeys.test.ts` passam sem
mudança (dentro dos 2146 testes da suíte).

## Desvios em relação ao plano

1. **Vindo do orquestrador: limiar de IMC 25, não 30 (MT-Q2).** A política do `/cycle` manda, para regra sem
   origem, a opção conservadora, e o próprio plano chama 25 de "mais cautelosa": mais gente começa caminhando.
   `TREADMILL_HIGH_BMI = 25`, provisório. Os testes do MT-R9 usam 34,6 (acima), 25,0 (na borda) e 24,9 (abaixo).
2. `chooseBodyActivity` recebe a pergunta: `chooseBodyActivity(question, current, activity)`. Assim ela recusa
   atividade fora da lista com `INVALID_ANSWERS`, como `toggleOption` já faz.
3. `bodyAnswerOf` é exportado do motor para o hook e o `BodyFields` lerem a resposta de B8 sem regra própria.
4. `TREADMILL_HIGH_BMI_ACTIVITY` e `DEFAULT_RECENT_ACTIVITY` viraram constantes nomeadas, para não deixar o
   `"still"` solto em `treadmillStart`.
5. `Screen` só monta o `KeyboardAvoidingView` com `avoidKeyboard`; sem a prop a árvore é a mesma de antes.
6. `NumberField` fica com o visual do `ChoiceList` (fundo `colors.surface`), não do `OptionRow`: é a lista que
   aparece logo acima dos campos na B8. Na tela da quest, o primeiro tile mostra a sessão sem o prefixo "Versão
   mínima", como já mostrava o texto mínimo por extenso; no card da Hoje o prefixo continua.
7. Testes existentes que mudaram fora da tabela 7.1 do plano (nenhum apagado, nenhum afrouxado):
   - `questionnaire.test.ts` "EB-R1: B2 aparece sem Saúde em A2, antes de S1": a adjacência B2 → S1 virou a
     sequência exata `B2, B5, B6, B7, B8, S1`. "A2 em texto não mostra o bloco…" passou a esperar
     `B2, B5, B6, B7, B8` (as quatro são do bloco base agora).
   - `catalog.test.ts` "quests sim/não e de horário de sono não têm versão mínima numérica": o filtro exclui também
     `session`, porque a esteira tem versão mínima numérica (10 min) e não é sim/não nem sono.
   - `currentDays.test.ts` "as 16 quests do catálogo que perguntam" → 17, com `treadmill`.
   - `currentDaysCeiling.test.ts`: a fixture "todo equipamento" ganhou `treadmill` e `modalities: ["treadmill"]`.
     Sem isso a quest nova entrava nos casos gerados e o plano recusava a seleção.
   - `planner.test.ts` "WA-R4: só as quests de alvo menor que 7 obedecem": a lista ganhou `treadmill` (alvo 4×).
   - `reminderTexts.test.ts`: quests com versão mínima 21 → 22.
   - `AnswersRepository.test.ts`: a versão esperada do rascunho regravado passou de `4` fixo para
     `QUESTIONNAIRE_VERSION` (o teste diz "regrava na versão atual"); as fixtures das versões 1 a 3 usam
     `V4_ANSWERS` (B5 `["gym"]`, sem B6 a B8), e `ANSWERS` virou uma resposta da versão 5.
   - `questionnaireFlow.test.ts`: os números da tabela 7.1 bateram (20/23/24 e posição 11). A faixa de
     `questionnaire.test.ts` saiu 20 a 27, como o plano previa.

Nenhuma decisão do plano pareceu errada a ponto de ser corrigida.

## Decisões em aberto e bloqueios

Sem bloqueio. As perguntas MT-Q1 a MT-Q10 do plano continuam abertas com a opção adotada; MT-Q2 agora com 25.

## Validação

- `pnpm gates` (Biome, `tsc --noEmit`, Vitest): limpo. Vitest: 87 arquivos, 2146 testes passando. Antes da
  feature: 84 arquivos, 2004 testes.
- `pnpm fix` formatou 15 arquivos desta feature (só formatação e ordem de imports).
- Smoke: `pnpm web` na porta 8081 (estava livre), o bundle web compilou (HTTP 200) e contém `NumberField` e
  `BodyFields`. Não abri o app no navegador. O processo foi encerrado e a porta ficou livre (`lsof -ti tcp:8081`
  vazio).

## A verificar no `/test`

Nada abaixo foi medido em execução.

- MT-T1: com A2 = Carreira, B5, B6, B7 e B8 aparecem depois de B2 nos dois idiomas; "Nenhum" limpa as outras
  opções em B5, B6 e B7.
- MT-T2: em B8, escolher "Fiquei parado", digitar 50 na altura e sair do campo mostra "Use um número entre 100 e
  250 cm" em vermelho e desliga o Continuar; 170 libera; apagar libera; letras não entram; o `input` do web tem
  `inputmode="numeric"`.
- MT-T3: B2 Nenhum, B5 Esteira, B7 Caminhar na rua, B8 Parado, sem altura e peso: o plano traz "Esteira em casa";
  no Dia 1, o card mostra "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)" com o fundo padrão; a tela da quest mostra
  "10 min a 4,5 km/h (≈ 0,8 km)".
- MT-T4: B8 "Prefiro não informar", B2 "4 dias ou mais", B5 Esteira, B7 Esteira em casa: se a esteira entrar (ou
  trocada na revisão do plano), a versão mínima mostra 7,5 km/h.
- MT-T5: o caso anterior com B8 "Treino regular", 170 cm e 100 kg mostra 4,5 km/h.
- MT-T6: B5 Esteira e B7 só Musculação: nenhuma esteira no plano nem nas alternativas.
- MT-T7: o toque conclui a esteira, o XP sobe e desfazer funciona.
- MT-T8: programa semeado com respostas da versão 4 (Saúde, B5 `["gym"]`) abre a Hoje e a revisão semanal sem
  `INVALID_ANSWERS`.
- MT-T9 (opcional): `plan_weeks` da esteira com `rampSteps: 4` numa semana ≥ 4 mostra "Meta: 30 min a 4,8 km/h
  (≈ 2,4 km)"; o histórico da quest mostra tempo e velocidade por semana.
- MT-T10: no iPhone SE (375 × 667), a B8 rola e mostra lista, os dois campos lado a lado com a dica e o rodapé,
  sem corte.

## Pendências manuais novas

As três do plano, sem mudança, para o `/review` levar ao `docs/PENDING.md`:

- MT-P1: ligar a cena `treadmill` quando a arte existir (`assets/illustrations/quests/treadmill.webp`, até 100 KB,
  e trocar o `null` em `QUEST_SCENES`).
- MT-P2: no iPhone, conferir o teclado numérico da B8, que o teclado não cubra os campos nem o Continuar
  (`avoidKeyboard`), e o VoiceOver lendo "Altura, em centímetros" com a dica.
- MT-P3: quem estiver no meio do questionário ao instalar a versão nova recomeça (rascunho da versão 4 descartado).
