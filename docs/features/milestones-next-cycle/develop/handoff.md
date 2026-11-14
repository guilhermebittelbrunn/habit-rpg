# Handoff do develop: milestones-next-cycle

Plano: [`analyze/plan.md`](../analyze/plan.md). Rodada autônoma do `/cycle`, sem perguntas ao usuário. Nada foi
commitado nem preparado no índice; as mudanças de spec que já estavam no working tree (`specs/*`, os seis `git mv`
para `docs/features/*/spec.md`) ficaram como estavam.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/types.ts` | Tipo `NextCycle` |
| engine | `src/engine/progression/nextCycle.ts` (novo) | `continuingQuests`, `carriedGoal`, `shiftWeekDays`, `nextCycle` |
| engine | `src/engine/progression/index.ts` | Exports |
| engine | `src/engine/insight/cycle.ts` | `inProgress` passa a sair de `continuingQuests`; a saída não muda |
| engine | `src/engine/insight/formed.ts` | Uma linha por quest, com a graduação mais recente |
| engine | `src/engine/xp/attributes.ts`, `xp/index.ts` | `cycleDay1Attributes` |
| engine | `src/engine/__tests__/nextCycle.test.ts` (novo), `reminders.test.ts`, `insight.test.ts`, `xp.test.ts` | Testes das regras NC-R1 a NC-R10 |
| data | `src/data/repositories/ProgramRepository.ts` | `createNextCycle` (idempotente, numa transação) e `getGraduatedQuests` |
| data | `src/data/repositories/CompletionRepository.ts` | `listEarlierInProfile` |
| data | `src/data/__tests__/ProgramRepository.test.ts`, `CompletionRepository.test.ts`, `BackupRepository.test.ts` | Testes contra o adapter em memória |
| ui | `src/ui/components/Button.tsx` | Prop opcional `accessibilityHint` (desvio 1) |
| app | `app/cycle-end.tsx` | `useStartNextCycle`; `review_pending` redireciona para a Hoje |
| app | `src/features/milestones/useStartNextCycle.ts` (novo) | Cria o ciclo e vai ao `/contract` |
| app | `src/features/milestones/useCycleEnd.ts` | Status `review_pending` |
| app | `src/features/milestones/CycleEndView.tsx` | Ação principal "Começar o próximo ciclo", "Refazer o questionário antes", rótulo do card |
| app | `src/features/milestones/useMilestoneText.ts` | Textos novos |
| app | `src/features/app/loadDay1Attributes.ts` (novo) | Dia 1 do ciclo a partir das conclusões anteriores do mesmo perfil |
| app | `src/features/insight/useInsight.ts`, `celebrations/celebrateCompletion.ts`, `celebrations/celebrateReview.ts` | `day1` vem de `loadDay1Attributes` |
| app | `src/features/profile/useProfileOverview.ts` | Formados de todos os programas |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `carryLabel`, `next`, `nextNote`, `redoFirst`, `redoFirstHint`; `startNote` alterado |
| docs | `docs/SCREENS.md` | Linha `CycleEnd` e fluxo `CycleEnd → Contract` |
| docs | `docs/PENDING.md` | NC-P1 e NC-P2 |

## Regras do motor implementadas

| Regra | Constante | Teste (`src/engine/__tests__/`) |
|-------|-----------|----------------------------------|
| NC-R1 quests ativas na última semana em vigor seguem | - | `nextCycle.test.ts` › "graduada, pausada, removida e de primeira semana não seguem", "quest ativa fora da última semana em vigor não segue", "a lista do resumo do ciclo é a das quests do ciclo seguinte"; `cycle.test.ts` (sem mudança, continua verde) |
| NC-R2 a quest guarda a semana dela (provisória) | `MINIMAL_VERSION_WEEKS`, `RAMP_START_QUEST_WEEK`, `DAILY_REMINDER_WEEKS` | `nextCycle.test.ts` › "no Dia 1 do ciclo novo, questsForDay pede a meta atingida, sem minimalPhase", "a revisão da semana 1 avança a meta, porque a rampa da quest já está aberta", "o histórico da quest que segue começa na semana 1 do ciclo novo"; `reminders.test.ts` › "quest que segue não tem lembrete diário, só resgate" |
| NC-R3 a meta parte da atingida (provisória) | `RAMP_TARGET_WEEK_BY_DOSE` | `nextCycle.test.ts` › um caso por tipo: quantidade, passos, acordar, deitar passando da meia-noite, sim/não, linhas para páginas, meta já no alvo |
| NC-R4 frequência da última semana, mesmos dias da semana | `DAYS_PER_WEEK` | `nextCycle.test.ts` › deslocamento 0, 3 e 6; dias úteis; acordar mantém os dias |
| NC-R5 Dia 1 = data recebida, depois do Dia 66 (provisória) | `PROGRAM_DAYS` | `nextCycle.test.ts` › datas; "começar no Dia 66 do ciclo anterior lança INVALID_PROGRESS_INPUT"; data fora do formato |
| NC-R6 contrato zera | - | `nextCycle.test.ts` › "o contrato zera e o nível de dose continua" |
| NC-R7 nenhuma quest nova | - | `nextCycle.test.ts` › "o ciclo novo tem só as quests que seguem, sem quest nova" |
| NC-R8 semana 1 repete a última em vigor (provisória) | - | `nextCycle.test.ts` › "semana 10 que voltou um passo na revisão…", "sem revisão da semana 10, segue a última semana gravada" |
| NC-R9 formados de todos os ciclos | - | `insight.test.ts` › "formados de todos os ciclos, sem repetir quest e com a graduação mais recente (NC-R9)" |
| NC-R10 atributos do Dia 1 do ciclo | `ATTRIBUTE_POINTS_PER_COMPLETION` | `xp.test.ts` › "atributos do Dia 1 de um ciclo (NC-R10)", três casos |
| NC-R11 bônus de início conta todos os ciclos | `START_BONUS_COMPLETIONS` | Já coberto: `CompletionRepository.test.ts` › "countBefore conta as conclusões anteriores da quest em todos os programas" (usa dois programas) |

Medido: `pnpm exec vitest run src/engine/__tests__/nextCycle.test.ts` → 32 passed. Os oito arquivos tocados
(`nextCycle`, `reminders`, `xp`, `insight`, `cycle`, `ProgramRepository`, `CompletionRepository`,
`BackupRepository`) juntos → 262 passed.

## Schema

Nenhuma migration (a última continua `0009_phase_shown`). Nenhuma mudança no formato do backup. O dado existente
não muda: `createNextCycle` só insere linhas novas (`programs`, `quests_state`, `plan_weeks`) e não toca no programa
que acabou (teste "não mexe no programa que acabou"). O backup com dois programas e quest com `start_date` anterior
ao início do programa volta igual (`BackupRepository.test.ts` › "o ciclo seguinte, com quest que começou antes do
programa, volta igual pelo backup").

## Códigos de erro

Nenhum código novo. A criação usa `DB_WRITE_FAILED` e `INVALID_PROGRESS_INPUT`, que já têm `errors.<CODE>` nos dois
idiomas. As cinco chaves novas e o `startNote` alterado estão em pt-BR e en; `pnpm exec vitest run src/i18n` → 66
passed (inclui a paridade), e o `pnpm typecheck` passa, o que confirma a mesma árvore nos dois idiomas.

## Desvios em relação ao plano

1. **`Button` ganhou `accessibilityHint` (camada `ui`).** O plano dizia "sem `ui`" e deixava a dica cair para o
   `accessibilityLabel` ou sair se o `Button` não aceitasse. Não aceitava. Somei a prop opcional (três linhas,
   repassada ao `Pressable`), como o `HoldButton` já faz, para o VoiceOver ler o rótulo curto e a dica separada. Vira
   um commit `feat(ui)` próprio.
2. **`nextCycle` monta cada quest e cada item campo a campo**, em vez de `{ ...quest, … }`. O app passa
   `StoredQuestState`, que traz `id` e `programId`; o espalhamento levava esses campos para o `NextCycle`. O SQL não
   usava, mas o tipo mentia. Teste: "leva âncora e substituto, e nenhum campo de fora da quest".
3. **`useStartNextCycle` confere o estado antes de criar.** Além do que o plano pedia: programa ainda não terminado
   (outra aba já começou o ciclo) vai ao `/contract`, que leva à Hoje se o contrato já estiver assinado; revisão
   pendente vai à Hoje. Sem a primeira guarda, o toque numa aba atrasada mostraria `INVALID_PROGRESS_INPUT` em vez de
   seguir.
4. **Sem teste de dois `createNextCycle` em paralelo no mesmo adapter.** Tentei e o adapter em memória recusa
   (`cannot start a transaction within a transaction`); o `withTransactionAsync` do expo-sqlite também não serializa
   duas transações na mesma conexão. A proteção contra toque duplo é a trava síncrona do hook (`busyRef`) mais a
   conferência dentro da transação, provada em sequência pelo teste "segunda chamada para o mesmo programa não grava
   outro ciclo".
5. **O teste do histórico (`questHistory`) ficou em `nextCycle.test.ts`**, junto dos outros testes de integração da
   quest que segue, e não em `insight.test.ts`.

Nenhuma decisão do plano se mostrou errada. Conferi em particular três pontos:

- `questWeekNumber` com `startDate` da quest antes do início do programa dá semana maior que 10 (teste do Dia 1).
- `questWeekGoals` pula as semanas negativas: o histórico começa na semana 1.
- `rescueQuests` e `rescueStartsOn` só contam ocorrências a partir do Dia 1 do programa novo.

## Decisões em aberto e bloqueios

Sem bloqueio. As perguntas NC-Q1 a NC-Q11 do plano continuam abertas, na opção adotada. A NC-Q7 (atributos só pelo
botão do ciclo seguinte) pede decisão do usuário.

Uma observação para a NC-Q5: a quest de acordar nunca cai no deslocamento 0 num plano montado pelo questionário
(`availableDays` tira o Dia 1 de toda semana). No ciclo seguinte ela pode cair (teste "acordar mantém os dias da
semana, mesmo caindo no Dia 1"). Como a frequência dela é fixa, a revisão nunca mexe nesses dias, e nada quebra.

## Validação

`pnpm gates` no fim da rodada:

- `biome check .`: 458 arquivos, nenhum erro; 1 info já existente em `src/engine/questionnaire/upgrade.ts`
  (`useIndexOf`), fora desta fatia.
- `tsc --noEmit`: sem erro.
- `vitest run`: 79 arquivos, 1868 testes passando.

Não subi o `pnpm web`: nenhum smoke no navegador nesta rodada.

## A verificar no `/test`

Nada abaixo foi medido no app. Repro sugerido entre parênteses, com o roteiro da seção 10 do plano (relógio por
`hrpgClockOffsetMs`, banco pelo console).

- NC-T1: o `CycleEnd` mostra "Seguem para o próximo ciclo", o botão dourado "Começar o próximo ciclo", a nota, "Refazer
  o questionário antes" e "Voltar para a Hoje" (Dia 67 com a revisão da semana 10 feita).
- NC-T2: o toque grava o programa novo e vai ao `/contract` com o Dia 66 = hoje + 65; assinar leva a `/reminders` ou
  `/today` (conferir `programs`, `quests_state` e `plan_weeks` pelo console).
- NC-T3: a Hoje do Dia 1 mostra a meta atingida sem o selo de versão mínima e sem tela de fase; o Insight mostra "Dia 1
  de 66 · Fundação".
- NC-T4: mesmos dias da semana na faixa de dias da quest.
- NC-T5: nível e XP iguais, radar do Dia 1 igual aos atributos do fim do ciclo anterior, formado do ciclo anterior no
  Perfil.
- NC-T6: toque duplo cria um programa só (`SELECT COUNT(*) FROM programs`).
- NC-T7: "Refazer o questionário antes" vai ao `/welcome` sem criar programa.
- NC-T8: sem quest em formação, só "Começar um ciclo novo" e "Ainda em formação" com a frase de vazio (graduar todas
  as ativas pelo console).
- NC-T9: `/cycle-end` pela URL com a revisão da semana 10 pendente volta para a Hoje.
- NC-T10: `/cycle-end` pela URL no Dia 1 do ciclo novo volta para a Hoje.
- NC-T11: a meta da quest que seguiu sobe na revisão da semana 1 (relógio + 7 dias, 100% pelo console).
- NC-T12: o erro de gravação aparece em `errors.DB_WRITE_FAILED` e nenhum programa novo fica no banco (trigger
  `nc_fail` em `plan_weeks`). A reversão da transação está provada no adapter em memória; no OPFS, não.
- NC-T13: exportar e importar depois do ciclo novo.
- NC-T14: iPhone SE em inglês, "Start the next cycle" cabe no botão e a tela rola até o fim.

## Pendências manuais

NC-P1 (exportar backup antes do botão) e NC-P2 (conferir no iPhone com o relógio real, lembretes e VoiceOver) já
estão em `docs/PENDING.md`, na seção "Aberto".
