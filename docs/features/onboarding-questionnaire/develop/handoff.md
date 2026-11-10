# Handoff: onboarding-questionnaire (F2)

Implementação do `analyze/plan.md` em rodada autônoma do `/cycle`, sem commit e sem branch. Ordem seguida:
engine, data, health, ui, app, i18n. O motor e os testes dele ficaram prontos antes de qualquer tela.

## Blueprint → arquivos

| Blueprint | Arquivos |
|-----------|----------|
| 10.1 Engine | `src/engine/questionnaire/navigation.ts` e `selection.ts` (novos), `validate.ts` (`isAnswerValid`), `index.ts`; `src/engine/planner/edit.ts` e `obstacles.ts` (novos), `index.ts`, `context.ts` (seleção vazia), `select.ts` (`dropEnvironmentWithoutVice` exportado); `src/engine/types.ts` (+3 tipos); `src/engine/constants.ts` (+4 constantes); `src/engine/calendar.ts` (`formatClock`) |
| 10.1 Testes do motor | `src/engine/__tests__/questionnaireFlow.test.ts`, `obstacles.test.ts`, `planEdit.test.ts` (novos); `calendar.test.ts` (+R151) |
| 10.2 Data | `src/data/migrations/0005_answers_draft.ts` (novo), `migrations/index.ts`; `AnswersRepository.ts` (`getDraft`, `saveDraft`, `deleteDraft`, `getLatest` filtra o rascunho); `ProgramRepository.ts` (`insertProgram`); `OnboardingRepository.ts` (novo) |
| 10.2 Testes de dados | `OnboardingRepository.test.ts` (novo); `AnswersRepository.test.ts` e `migrations.test.ts` (acréscimos) |
| 10.3 Health | `src/health/types.ts` (`avgSleepHours`), `MockHealthProvider.ts` (média de sono, `MOCK_HEALTH_SCENARIOS`, `parseMockHealthScenario`), `index.ts` (lê `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`); teste alterado |
| 10.4 UI | `src/ui/components/ChoiceList.tsx`, `ScaleSelector.tsx`, `RadarChart.tsx` (novos); `Screen.tsx` (`footer`); `src/ui/index.ts`; `src/ui/tokens.ts` |
| 10.5 App | `app/(onboarding)/_layout.tsx`, `questions.tsx`, `health.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx` (novos); `app/index.tsx` (gate); `app/_layout.tsx` (registra o grupo); `src/features/app/localDate.ts` (novo), `toErrorCode.ts` (`isEngineError`); `src/features/onboarding/*` (14 arquivos novos); `src/state/onboarding.ts` (novo) |
| 10.6 i18n | `src/i18n/pt-BR.ts`, `en.ts`; `src/i18n/__tests__/engineKeys.test.ts` (+3 checagens) |
| 10.7 Docs | `docs/ARCHITECTURE.md` (linha da `answers`); `AGENTS.md` (`ChoiceList`, `ScaleSelector` e o `footer` do `Screen` na lista de componentes base) |

Arquivos de `src/features/onboarding/`: `useOnboardingGate.ts`, `useQuestionnaire.ts`, `useHealthRead.ts`,
`useOnboardingInputs.ts`, `useProfileResult.ts`, `usePlanDraft.ts`, `useConfirmOnboarding.ts`, `usePlanText.ts`,
`healthInput.ts`, `questionOptions.ts`, `PlanQuestCard.tsx`, `AnchorPicker.tsx`, `HealthSummaryCard.tsx`,
`OnboardingError.tsx`.

### Arquivos do épico `rules-engine` que a F2 alterou (para separar commits)

Estes 14 arquivos já estavam modificados ou não rastreados pelo épico antes da F2. Conferi com `shasum`
contra uma foto do working tree tirada antes da primeira edição (`/tmp/f2-baseline/hashes.txt`): só estes
mudaram. O `/review` monta os commits do épico pelos snapshots de `.context/split-rules-engine/`, que não
foram tocados, e os da F2 pelo diff destes arquivos contra eles.

| Arquivo | O que a F2 mudou |
|---------|------------------|
| `src/engine/types.ts` | + `ObstacleCue`, `ObstaclePlan`, `QuestionProgress` |
| `src/engine/constants.ts` | + `MIN_PLAN_QUESTS`, `DEFAULT_OBSTACLE_CUE`, `HEALTH_BASELINE_DAYS`, `SLEEP_MEDIAN_DAYS`; `Obstacle` no import de tipos |
| `src/engine/calendar.ts` | + `formatClock`; import de `MINUTES_PER_DAY` |
| `src/engine/__tests__/calendar.test.ts` | + 3 testes da R151 |
| `src/engine/planner/index.ts` | exporta `edit` e `obstacles` |
| `src/engine/planner/context.ts` | `validateSelection` recusa seleção vazia (R150) |
| `src/engine/planner/select.ts` | `dropEnvironmentWithoutVice` exportado e casando pelo id da quest (ver desvio 2) |
| `src/data/migrations/index.ts` | + `migration0005` |
| `src/data/__tests__/migrations.test.ts` | + 3 testes da `0005`; 2 testes existentes passam a rodar só até a migration que verificam (ver desvio 4) |
| `src/data/repositories/ProgramRepository.ts` | corpo do `create` extraído para `insertProgram(tx, input, createdAt)` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | árvores `questionnaire`, `healthRead`, `onboardingResult`, `ifThen`, `planReview`; `quests.<id>.action` nas 32 quests |
| `src/i18n/__tests__/engineKeys.test.ts` | + 3 checagens (ação de quest, âncoras, obstáculos e gatilhos) |
| `docs/ARCHITECTURE.md` | linha da tabela `answers` |

Nada em `specs/`, `docs/features/rules-engine-*` ou `.context/` mudou (mesma conferência por `shasum`).

## Regras do motor implementadas

| Regra | Constante | Teste (nome no Vitest) |
|-------|-----------|------------------------|
| R132 fluxo só pelas visíveis | (sem constante) | `questionnaireFlow.test.ts`: "Saúde em A2 leva de A2 para B1", "sem Disciplina, H1 ou S1 vem depois de V1", "S2 Não pula S3", "A1 não tem anterior e S11 não tem próxima", "nenhuma pergunta depende de pergunta posterior…" |
| R133 voltar não apaga | (sem constante) | "tirar Saúde de A2 e pôr de volta devolve B1 a B5 respondidas"; dados: "guarda até as respostas de perguntas que ficaram ocultas", "grava as respostas podadas…" |
| R134 progresso | (sem constante) | "com Saúde e Carreira, B1 é a 3ª de 19 antes de S2 ser respondida", "o total muda quando A2 muda", "o total muda quando S2 deixa S3 visível" |
| R135 retomada | (sem constante) | "rascunho até S4 retoma em S5", "rascunho completo retoma em S11", "rascunho vazio começa em A1" |
| R136 ordem dos toques | (sem constante) | "A2 marcada como Carreira, Saúde dá peso 3 para Carreira", "desmarcar e marcar de novo põe a área no fim" |
| R137 exclusiva e limite | `MAX_AREAS` | "Nenhuma em B4 limpa Joelho", "Joelho tira Nenhuma", "a 4ª área é ignorada" |
| R138 Continuar só com resposta válida | (sem constante) | "S7 sem nota não vale", "B4 com Nenhuma e Joelho não vale" |
| R139 janelas de 30 e 14 dias | `HEALTH_BASELINE_DAYS`, `SLEEP_MEDIAN_DAYS` | uso em `src/features/onboarding/healthInput.ts`; a verificar no `/test` (T9) |
| R140 `avgSleepHours` | constantes locais do mock | `MockHealthProvider.test.ts`: "R140: a média de sono fica entre 6 e 10 h…", "R140: a média de sono de 1 dia é a duração da sessão daquela noite", "R140: %s devolve avgSleepHours nulo" |
| R141 abstinência com D2 | `SUBSTITUTE_BY_TRIGGER` | `obstacles.test.ts`: "Sem álcool com Tarde da noite: se for tarde da noite, ler 10 minutos" |
| R142 B3, depois D2 (provisória) | (sem constante) | "com B3 Sem tempo, Flexões responde com a versão mínima", "sem B3 e com D2 Tédio, Ler usa o tédio", "abstinência sem D2 cai em B3" |
| R143 padrão "sem tempo" (provisória) | `DEFAULT_OBSTACLE_CUE` | "sem B3 nem D2 o obstáculo é falta de tempo" |
| R144 Lesão (provisória) | (sem constante) | "Lesão responde com a versão mínima" |
| R145 troca | `PLAN_ALTERNATIVES` | `planEdit.test.ts`: "trocar Ler por Planejar o dia mantém o passo focus e zera a pontuação", "trocar por quest que não é alternativa lança INVALID_PLAN_INPUT" |
| R146 mínimo de 1 (provisória) | `MIN_PLAN_QUESTS` | "remover a água vale", "remover a última quest lança INVALID_PLAN_INPUT", "canRemoveQuest é falso com 1 quest" |
| R147 ambiente na edição (provisória) | `ENVIRONMENT_QUEST` | "remover Sem álcool, a única de vício, tira Ajustar o ambiente", "trocar Sem álcool mantém Ajustar o ambiente", "a quest que entrou no lugar do ambiente não sai junto com o último vício" |
| R148 âncora de S11 | `MAX_QUESTS_PER_ANCHOR` | "âncora fora de S11 é recusada", "anchorOptions segue a ordem do dia", "a âncora escolhida vai para o plano e pode passar de 2 na mesma âncora"; os testes de âncora do `planner.test.ts` continuam verdes |
| R149 remover recalcula dias | (sem constante) | "remover uma quest de 3× desloca os dias da seguinte" |
| R150 seleção vazia | `INVALID_PLAN_INPUT` | "recusa seleção vazia" |
| R151 `formatClock` | `MINUTES_PER_HOUR` | `calendar.test.ts`: "R151: formata 420 como 07:00", "R151: parseClock(formatClock(x)) devolve x" |

Caso de ponta a ponta: `planEdit.test.ts` "respostas → perfil → seleção → troca e remoção → plano válido".

## Schema

- `0005_answers_draft` (versão 5): `answers.is_draft INTEGER NOT NULL DEFAULT 0` e o índice único parcial
  `answers_single_draft`. Não transforma dado; linhas existentes ficam com `is_draft = 0`. Instrumento:
  `migrations.test.ts` "aplica a 0005 sobre um banco na versão 4 e marca as respostas existentes como
  finais" e "o índice da 0005 aceita uma resposta final ao lado do rascunho e recusa um segundo rascunho".
- Nenhuma migration antiga foi editada.

## Códigos de erro

Nenhum código novo. `toErrorCode` passou a devolver o `code` de `EngineError`, e as mensagens
`errors.INVALID_*` já existiam nos dois idiomas. Paridade conferida por `parity.test.ts` (3 testes verdes) e
pelas checagens novas do `engineKeys.test.ts` (9 testes verdes).

## Desvios em relação ao plano

1. **Correção de decisão errada: `canRemoveQuest(selection, questId)`.** O plano previa
   `canRemoveQuest(selection)`, que só olha o tamanho. Com a seleção `[Sem álcool, Ajustar o ambiente]`,
   remover Sem álcool tira o ambiente junto (R147) e o plano fica vazio, o que a R146 proíbe. A função passou a
   receber a quest e simula a remoção. Teste: "canRemoveQuest é falso quando a saída do vício levaria o
   ambiente junto e esvaziaria o plano".
2. **Correção de decisão errada: `dropEnvironmentWithoutVice` casa pelo id.** Ele achava o ambiente pelo
   passo `environment`. Uma quest trocada no lugar do ambiente herda esse passo (R145) e sumiria quando o
   último vício saísse. Agora casa por `ENVIRONMENT_QUEST`. No planner o resultado é o mesmo, porque só o
   ambiente entra com esse passo: os 125 testes do `planner.test.ts` seguem verdes. Teste: "a quest que entrou
   no lugar do ambiente não sai junto com o último vício".
3. **Número errado no plano (R134).** O plano dizia "B1 é a 3ª de 21" com Saúde e Carreira. A conta dá 19
   (A1, A2, B1 a B5, F1, V1 e S1 a S11 sem S3, que só aparece depois de S2). O teste usa 19 e outro teste
   cobre a passagem para 20 quando S2 mostra S3.
4. **Dois testes de migration existentes** ("cria a tabela answers…" e "aplica a 0004 sobre um banco na
   versão 3…") rodavam todas as migrations e passaram a rodar só até a versão que verificam
   (`MIGRATIONS.slice(0, 2)` e `slice(0, 4)`). As asserções não mudaram. É o mesmo ajuste que o épico fez no
   teste da 0002.
5. **Tokens.** `RADAR_MAX_SIZE` ficou em 360 (o plano dizia 320) para o radar ocupar a largura útil do
   iPhone padrão. Entraram também `RADAR_LABEL_SPACE`, `RADAR_LABEL_GAP`, `RADAR_DOT_RADIUS` e
   `SCALE_COLUMNS`, para não ter número solto no componente.
6. **i18n.** Chaves a mais: `healthRead.stepsValue`, `workoutsValue` e `rowA11y` (o rótulo acessível da
   linha). `onboardingResult.radarA11y` ganhou `{{summary}}` com os 7 valores, porque o leitor de tela não lê
   o SVG. `questionnaire.scale.min` e `max` levam o número (`"{{value}}: nenhuma"`), para o componente não
   montar texto.
7. **Navegação fora do hook.** `useQuestionnaire.next()` devolve `"moved" | "finished" | "failed"` e a tela
   chama `router.push("/health")`. O plano punha o `router` no hook.
8. **Limpeza da sessão.** O store de sessão é zerado quando o layout do onboarding desmonta, não dentro do
   `confirm`. Zerar no `confirm` fazia a revisão piscar com o plano sugerido antes de sair.
9. **Health sem dado nenhum vira baseline `null`.** `toBaselineInput` devolve `null` quando os três campos
   são nulos, e o perfil grava `baseline` nulo nesse caso.
10. **`saveDraft`** regrava também a `questionnaire_version`, para um rascunho de versão antiga ser
    substituído pelo atual.
11. **Arquivos a mais em `src/features/onboarding`:** `usePlanText.ts` (frases se-então e de obstáculo) e
    `OnboardingError.tsx` (erro com "Revisar respostas" ou "Tentar de novo"). O `questionOptions.ts` usa um
    `as never` na chave dinâmica da opção, porque as opções do motor são `string`; o `engineKeys.test.ts`
    garante que toda opção tem texto.
12. **Módulo nativo.** Nenhum novo. O radar usa `react-native-svg` 15.16.0, que está no `package.json` e na
    lista do `AGENTS.md`.

## Decisões em aberto

- **Quest de sono presa a uma âncora sem sentido.** Com S11 = Acordar + Jantar, água e redes sociais ocupam as
  2 vagas de Acordar e "Acordar no horário" cai em Jantar. A frase sai "Depois do jantar, eu vou levantar às
  08:00." É a regra de âncoras do épico (R76, `createAnchorPicker`), que a F2 não alterou. Observado no smoke
  (sessão `f2se`, cenário `noData`, A2 Disciplina). A pessoa consegue corrigir com "Mudar o momento".
  Proposta para decidir no `/review`: as quests de sono ficam na âncora padrão delas (`wake_up` e
  `brush_teeth_night`) antes das outras escolherem, ou entram fora do limite de 2.
- **Vício cortado pela dose.** No mesmo perfil (dose 2, limite de 5 quests), o corte do planner tirou Sem
  álcool e Ajustar o ambiente. Não é bug da F2, mas os critérios T12 e T13 precisam de um perfil em que o vício
  sobreviva ao corte (por exemplo S6 "Quero alta performance", S8 "Máximo", S9 "60 min ou mais").
- Q49 a Q57 continuam como o plano deixou.

## Validação

`pnpm gates` no fim da rodada: `biome check` com 165 arquivos e nenhum problema, `tsc --noEmit` limpo,
Vitest com **25 arquivos e 653 testes verdes** (eram 21 arquivos e 562 testes antes da F2, medido com
`pnpm test` no início). Nenhum teste foi desativado ou afrouxado.

Contagem por arquivo (`pnpm exec vitest run <arquivos> --reporter=verbose`): `questionnaireFlow` 32,
`planEdit` 21, `obstacles` 7, `calendar` 24, `planner` 125, `migrations` 21, `AnswersRepository` 13,
`OnboardingRepository` 3, `ProgramRepository` 13, `MockHealthProvider` 19, `engineKeys` 9, `parity` 3.

## A verificar no `/test`

O smoke abaixo serviu só para destravar a implementação. Nada dele conta como validado.

- **T1 a T18** do plano. Como subir: `CI=1 pnpm web` (cenário `typical`) ou
  `CI=1 EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=noData pnpm web --clear` (também `noSleep` e `denied`). A
  variável entra no bundle, então trocar de cenário pede reiniciar o servidor com `--clear`. Rota de entrada:
  `/` numa sessão nova do `agent-browser` (banco OPFS vazio) leva a `/questions`.
- **Erro de gravação no Confirmar.** Dá para produzir no navegador: pegar o id do módulo
  `src/data/openDatabase.ts` em `__r.getModules()` (pelo `verboseName`), criar
  `CREATE TRIGGER f2_fail_week BEFORE INSERT ON plan_weeks BEGIN SELECT RAISE(ABORT,'simulated'); END;` e
  tocar "Começar o programa". No smoke apareceu "Não foi possível salvar. Tente de novo.", o banco ficou só
  com o rascunho e as edições da revisão continuaram na tela. Depois de `DROP TRIGGER f2_fail_week`, o
  segundo toque gravou e abriu `/today`.
- **Toque duplo no Confirmar (T14).** No smoke, dois `click()` seguidos pelo DOM deixaram 1 programa, 1
  resposta final e nenhum rascunho. Repetir.
- **Telas pequenas (T16).** No smoke em 375 × 667, o "Continuar" da S11 ficou entre y = 611 e 655 e os
  rótulos do radar couberam (o mais à esquerda começa em x = 28, `scrollWidth` 375). Repetir com print.
- **Armadilhas do `agent-browser` no web.** A pilha do expo-router deixa as telas anteriores no DOM,
  escondidas: `find role button --name "Continue"` pode acertar o botão de uma tela oculta. Use as refs do
  `snapshot` da tela atual ou filtre por elemento visível. Botão abaixo da dobra dentro do `ScrollView`
  interno não recebeu o clique por ref; `scrollintoview` antes resolve, ou `click()` pelo DOM.
- **Rótulo de S11 em inglês** é "Waking up", não "Wake up" (vale para roteiros em en).

## Pendências manuais novas

As do §10.10 do plano, sem mudança: P5 (fazer o onboarding no Expo Go, que cobre também P3 e P4), P1
continua, e o "quando" do item das skills de design passa para antes da F3. A F2 não criou outra.

## Smoke local

Porta 8081 livre no início (`lsof -ti tcp:8081` sem saída). Subi `CI=1 pnpm web` e depois a variante
`noData`, guardando o PID. No fim encerrei o `pnpm` e o `expo start` pelos PIDs e fechei as sessões
`f2dev` e `f2se` do `agent-browser`. `lsof -ti tcp:8081` voltou sem saída. Nenhum screenshot salvo.
