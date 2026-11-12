# Handoff: journey-summary

Plano: [`analyze/plan.md`](../analyze/plan.md). Implementado na mesma branch, depois de
`onboarding-language-toggle`, `questionnaire-v2` e `engine-baseline-frequency`. Nada foi commitado; o índice
continua só com os 9 renames que já estavam preparados.

## Pré-condição (§10.0)

1. `composePlan`/`PlannerInput`: a `engine-baseline-frequency` acrescentou `healthSource` ao `PlannerInput`.
   `journeySummary` só repassa o `PlannerInput` com o `startDate` trocado, então o campo novo segue junto.
2. A fileira de dias da semana 1 já existia: `weekOneDays` (motor, `planner/schedule.ts`) e `WeekOneDays`
   (`src/features/onboarding/WeekOneDays.tsx`, usada no `if-then`). O resumo reusa as duas; não há
   `CalendarGrid` novo de uma linha.
3. `plan-review.tsx` não tinha sido alterada pela baseline. A mudança desta feature entrou sobre a versão de
   `main`.

## Blueprint → arquivos

| Camada | Arquivo | Mudança |
|--------|---------|---------|
| engine | `src/engine/constants.ts` | `START_DATE_MAX_DAYS_AHEAD = 14` |
| engine | `src/engine/types.ts` | `JourneySummary` |
| engine | `src/engine/planner/compose.ts` (novo) | `composePlan` e `substituteFor` saíram de `index.ts`, sem mudar comportamento, para `journey.ts` importar sem ciclo |
| engine | `src/engine/planner/journey.ts` (novo) | `startDateOptions`, `clampStartDate`, `plannedWeekItem`, `journeySummary` |
| engine | `src/engine/planner/index.ts` | reexporta `composePlan` de `compose.ts` e as funções de `journey.ts` |
| engine | `src/engine/progression/weeks.ts`, `index.ts` | `daysUntilStart` |
| engine | `src/engine/insight/attributes.ts` | antes do Dia 1 a projeção usa a semana 1 (`Math.max(FIRST_WEEK, programWeekOf(...))`) |
| engine | `src/engine/__tests__/journey.test.ts` (novo), `progression.test.ts`, `insight.test.ts` | testes de R1 a R7 |
| data | `src/data/mappers/programMapper.ts` | `plannedQuestToWeekItem` delega para `plannedWeekItem` do motor |
| app | `src/state/onboarding.ts` | `startDate`, `setStartDate`; `reset()` limpa |
| app | `src/features/onboarding/useJourneySummary.ts` (novo) | estado do resumo: `loading`/`error`/`ready` |
| app | `src/features/onboarding/useConfirmOnboarding.ts` | `confirm(inputs, selection, startDate)` com `clampStartDate` no `now` da gravação |
| app | `src/features/onboarding/usePlanDraft.ts` | compõe o rascunho com o Dia 1 escolhido (ver Desvios) |
| app | `src/features/onboarding/StartDatePicker.tsx`, `WeekOneCard.tsx`, `JourneyAttributesCard.tsx`, `journeyDates.ts` (novos) | blocos do resumo |
| app | `src/features/insight/attributeScale.ts` (novo), `useInsight.ts` | `attributeScale` extraída, sem mudança de comportamento |
| app | `app/(onboarding)/journey-summary.tsx` (novo) | a tela |
| app | `app/(onboarding)/plan-review.tsx` | deixa de gravar; "Continuar" leva a `/journey-summary` |
| app | `src/features/today/useTodayQuests.ts`, `NotStartedNotice.tsx` (novo), `app/(tabs)/today.tsx` | estado "ainda não começou" |
| i18n | `src/i18n/pt-BR.ts`, `en.ts` | `journeySummary.*`, `planReview.continue`, `today.notStarted.*`; `planReview.confirm` removida |
| docs | `docs/SCREENS.md` | rota de `JourneySummary`, fluxo `Plan → JourneySummary`, `NotStarted` sem "proposta" |

## Regras do motor

| Regra | Constante | Teste |
|-------|-----------|-------|
| R1. Dia 1 entre hoje e hoje + 14, nunca no passado; fora da janela é ajustado | `START_DATE_MAX_DAYS_AHEAD` (provisória, ver Decisões em aberto) | `journey.test.ts` › "janela da data de início (R1)": 4 testes |
| R2. Dia 66 = início + 65 | `PROGRAM_DAYS` | "Dia 66 do resumo (R2)": segunda 2026-11-16 → 2027-01-20; hoje 2026-11-11 → 2027-01-15 |
| R3. A semana 1 começa no Dia 1; `focus_block` só cai em dia útil | `WORKING_WEEKDAYS` | "semana 1 do resumo (R3 e R4)": offsets `[0..4]` com início na segunda e `[2..6]` com início no sábado, datas sempre de segunda a sexta; as 7 datas começam no Dia 1 |
| R4. `acordar` não conta no Dia 1 | `WAKE_QUEST` | "na semana 1 do resumo, acordar não está marcado no Dia 1" |
| R5. Projeção = Dia 1 + conclusões planejadas até o Dia 66, a 100% | `ATTRIBUTE_POINTS_PER_COMPLETION` | "a projeção do resumo é a mesma que o Insight mostra no Dia 1 do programa gravado"; "a projeção soma um ponto por dia agendado..." |
| R6. Antes do Dia 1: dias que faltam; nada conta | nenhuma | `progression.test.ts` › "antes do Dia 1 (R6)": 5 testes (`daysUntilStart`, `outside` + `requireEditableDay`, sem revisão, streak 0) |
| R7. Antes do Dia 1 o Insight projeta pela semana 1 | nenhuma | `insight.test.ts` › "antes do Dia 1 o Insight projeta o Dia 66 pela semana 1" |

`plannedWeekItem` tem teste próprio ("item da semana 1").

## Schema

Nenhuma migration. `programs.start_date`, `quests_state.start_date` e `plan_weeks.start_date` já gravam a data
do `Plan`. Programas existentes não mudam.

## Códigos de erro

Nenhum novo. Data fora da janela é ajustada por `clampStartDate`, e data malformada continua em
`INVALID_PLAN_INPUT` (`field: "startDate"`). As chaves novas existem em pt-BR e en; o teste de paridade passa
(medição em Validação).

## Desvios em relação ao plano

- **Tipo `JourneySummary` mais curto.** Saíram `weekDates` e `week` (`JourneyWeekQuest`). Como a semana 1 é
  desenhada pela `WeekOneDays` existente, que recebe `startDate` e `days`, a tela lê `summary.plan.quests`. Os
  testes de R3 e R4 usam `weekOneDays` sobre o plano do resumo.
- **`WeekOneCard` reusa `WeekOneDays`** no lugar de um `CalendarGrid` de uma linha (JS-D12). Com isso o leitor
  de tela da fileira usa `ifThen.daysA11y` ("N vezes por semana: dias"), e a nota de quest flexível usa
  `ifThen.flexible`. As chaves `journeySummary.flexible` e `journeySummary.weekRowA11y` do plano não foram
  criadas.
- **`usePlanDraft` também usa o Dia 1 escolhido.** O plano não previa. Sem isso, quem escolhe sábado no resumo
  e volta ao `if-then` veria os dias da semana 1 contados a partir de hoje, diferentes dos do resumo. A base do
  ajuste é a data em que as entradas foram carregadas.
- **Projeção do Insight antes do Dia 1.** O plano propunha comparar datas (`today < startDate`). O Biome marca a
  comparação de string como `useMathMinMax`; a versão final limita a semana com
  `Math.max(FIRST_WEEK, programWeekOf(...))`, com o mesmo efeito.
- **`programFromPlan` é interna de `journey.ts`.** Não é exportada; `builders.planToProgram` dos testes continua
  com a própria cópia, o que mantém o teste de R5 independente da implementação.
- **Chave `journeySummary.option` não existe.** O rótulo das opções usa `journeySummary.date` com o formato
  curto. `day66Label` virou `endLabel` ("Dia {{day}}"), e `today.notStarted.body` recebe `{{day}}` em vez do 66
  fixo no texto.
- **`SceneHero` usa `DEFAULT_SCENE_FOCUS`.** A cena `plan` não tem foco próprio em `scenes.ts`.

## Decisões em aberto e bloqueios

- **`START_DATE_MAX_DAYS_AHEAD = 14` é provisória.** A janela foi decidida pelo usuário, mas a regra ainda não
  está no `PRODUCT-SPEC.md`. O texto proposto está em JS-Q1 do plano e no fim de `specs/journey-summary.md`.
  O comportamento antes do Dia 1 (R6) tem a mesma situação.
- JS-Q2 a JS-Q8 seguem como no plano, sem mudança.
- O rótulo das opções em en sai como "12 Thu" (formato do `Intl` para `weekday: "short", day: "numeric"`). Em
  pt-BR sai "qui., 12". Se o `/test` achar estranho, a troca é só no `OPTION_DATE_FORMAT`.
- Nenhum bloqueio.

## Validação

- `pnpm gates`: Biome sem erro (`Checked 405 files`, 1 info em `src/engine/questionnaire/upgrade.ts`, arquivo
  da `questionnaire-v2`), `tsc --noEmit` limpo, Vitest `61 files / 1351 tests passed`.
- `pnpm exec vitest run src/engine/__tests__/journey.test.ts` → 12 passed.
- `pnpm exec vitest run src/engine/__tests__/journey.test.ts src/engine/__tests__/progression.test.ts
  src/engine/__tests__/insight.test.ts src/data src/i18n` → 27 files, 440 passed.

## A verificar no `/test`

Um smoke local (Expo web na porta 8082, en, 390 × 844) mostrou que a tela monta, a troca de data muda Dia 1,
Dia 66, a fileira e o botão, que voltar e avançar mantém a data, e que a Hoje e o Insight abrem depois de
confirmar com início futuro. Smoke não é evidência; tudo abaixo continua para o `/test`.

- T1 a T13 do plano (§10), nos dois idiomas e nos dois viewports.
- Recarregar a página no resumo: a data escolhida mora no store de sessão e se perde no reload (volta a "Hoje").
  Repro: escolher sexta, recarregar, conferir a opção marcada. O rascunho das respostas continua no banco.
- `if-then` depois de voltar do resumo com data futura: os dias da semana 1 devem bater com os do resumo.
- iPhone SE: a fileira de 15 opções rola na horizontal e o rodapé com o botão "Começar em ..." cabe em uma linha.
- Leitor de tela: o grupo das duas datas é lido como uma frase só ("Dia 1 em ..., Dia 66 em ...").

## Pendências manuais novas

- **JS-P1** (do plano): no iPhone, terminar o onboarding escolhendo amanhã, ver a Hoje com "Começa amanhã",
  passar da meia-noite com o app aberto (ou abrir na manhã seguinte) e ver o Dia 1 com o check ativo; conferir
  que o primeiro lembrete chega só no Dia 1. Vai para `docs/PENDING.md` no `/review`.
