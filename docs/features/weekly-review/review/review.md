# Revisão: weekly-review (F4, revisão semanal)

Revisão feita em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Escopo: só o diff da F4.
Os arquivos que o épico, a F2 ou a F3 já tinham mudado foram comparados com
`.context/checkpoints/04-today-screen/files/` (estado antes da F4); os outros, com o `HEAD`. Resultado: 19
arquivos do checkpoint alterados pela F4 (a mesma lista do handoff), nenhum arquivo commitado alterado fora do
checkpoint e 25 arquivos novos (incluindo os três artefatos da feature).

Não rodei app, `agent-browser` nem a suíte. Os gates medidos aqui são `pnpm check` e `pnpm typecheck`.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/weekly-review`. A F4 toca engine, data, health, app e i18n; com várias camadas a regra manda omitir o `project`. `app/feat/weekly-review` também passa, se preferir marcar a camada principal. |
| Base | A branch da F3 (`feat/today-screen`), empilhada sobre a F2 e o épico. Se a F3 já estiver em `main` quando os commits forem feitos, sai de `main`. |
| Regex | `feat/weekly-review`: OK. `app/feat/weekly-review`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(app): add the weekly review with notes, result cards and next week plan`. Há
remoto (`origin`, GitHub); o push só acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Severidade | Arquivo:linha | Problema | Ação |
|------------|---------------|----------|------|
| 🟡 | `src/engine/progression/choices.ts:55` | `reviewChoicesOf` percorria `Object.entries(decisions)`, então a ordem em que a pessoa tocou nos chips decidia o resultado: qual de duas trocas para a mesma quest ficava, e a ordem de `swaps`. Essa ordem chega a `applyReviewChoices`, que usa a posição de cada quest nova para escolher a âncora e o deslocamento dos dias (`spreadShift`). Mesmas decisões, plano diferente. Fere o checklist §1 ("nada depende da ordem de chaves de objeto"). | Corrigido: o laço segue `result.quests` (a ordem do plano) e lê `decisions[questId]`. Entre duas trocas para a mesma quest, fica a da quest que vem antes no plano. O teste "duas quests não trocam para a mesma alternativa: fica a que vem antes no plano" (`weeklyReview.test.ts`) agora monta as decisões nas duas ordens e exige o mesmo resultado. |
| 🟡 | `app/review/result.tsx:26`, `src/features/review/useReviewResult.ts:94` | "Ir para Hoje" na tela de erro do resultado fazia só `router.replace("/today")`, sem adiar. A Hoje via a revisão pendente sem adiamento e redirecionava para `/review` na hora: o botão nunca levava à Hoje. Na tela de notas o mesmo botão adia com `anyDay: true` (D137). | Corrigido: o estado `error` de `useReviewResult` ganhou `goToday()`, que grava `defer({ weekNumber, anyDay: true })` com a semana carregada e depois navega. A tela passa `review.goToday`. |

### 🟢 Sugestão

| Severidade | Arquivo:linha | Problema | Ação |
|------------|---------------|----------|------|
| 🟢 | `src/features/review/useReviewGate.ts:14` | O adiamento por erro (`anyDay`) vale até fechar o app, mesmo que o erro passe. Nesse meio tempo a pessoa usa a Hoje em dias em que a revisão já não podia esperar (a D122 queria evitar o plano novo valendo para dias passados). O lembrete continua visível. | Aberto, ver decisão 1. |
| 🟢 | `src/features/review/useWeeklyReview.ts:77` | Se a leitura falha antes de `onPending` (no `loadProgramState` ou no `getLastReviewedWeek`), "Ir para Hoje" não sabe a semana e não adia. A Hoje lê as mesmas tabelas, então na prática ela também cai em `BootError`; só uma falha que atinja a revisão e poupe a Hoje faria a pessoa voltar para a revisão. | Mantido. Registrado para o `/test` (item 4). |
| 🟢 | `src/features/review/ReviewResultCard.tsx:83` | O card mostra "Próxima semana: …" da quest mesmo quando a pessoa escolheu pausar, remover ou trocar. Os cards saem do `reviewWeek` sem as escolhas. O chip marcado deixa a escolha clara, mas a linha da próxima semana fica sem sentido. | Corrigido na rodada 1 (D4 do `/test`). |
| 🟢 | `src/state/review.ts:58` | `acceptSuggestion` é um booleano, não o id da quest. Se uma nota nova muda a sugestão de X para Y, "Aceitar" continua marcado e passa a valer para Y. O card mostra o nome novo com "Aceitar" marcado, então nada acontece sem a pessoa ver. | Mantido. |
| 🟢 | `src/health/sleep.ts:6`, `src/health/sleep.ts:14` | `nightOf` corta os 10 primeiros caracteres do fim da sessão e `Date.parse` lê a hora local. Com as strings locais do mock está certo. Se o `HealthKitProvider` (F9) devolver horários em UTC com `Z`, a noite passa a ser a data UTC e uma noite que cruza a troca de horário de verão ganha ou perde 1 h. | Ponto para a F9: o contrato de `getSleep` (§10.9 do plano) precisa dizer que `start` e `end` vêm em hora local sem fuso. |

### ✅ OK

- Motor puro: `pending.ts`, `cards.ts` e `choices.ts` não leem relógio nem importam nada de fora de `src/engine`.
  `today` chega por parâmetro em `pendingReview`.
- Origem: R165 a R172 têm origem na §7 do plano, com as provisórias ligadas a Q63 a Q66. Nenhuma constante nova
  no motor; `SHORT_SLEEP_DELAY_MINUTES` é dado do mock.
- Toda regra nova tem teste nomeado pela regra (`weeklyReview.test.ts`, `sleep.test.ts`, mock).
- Nenhuma migration. `rowToStoredPlanWeek` só lê `rampSteps` ausente como 0, sem reescrever o banco.
- Transação: `ReviewRepository.save` (épico, sem mudança) grava revisão, mudanças de status, quests novas, semana
  seguinte e XP dentro de `db.transaction`. Um status que não está mais `active` lança e desfaz tudo.
- Idempotência: `useSaveReview` trava pelo `savingRef` e o botão fica desabilitado com `isSaving` ou `saved`.
  Depois de salvar, `finish()` limpa o store e o `getLastReviewedWeek` passa a fechar a semana. Um segundo `save`
  da mesma semana bateria nas `UNIQUE` de `weekly_reviews`, `plan_weeks` e `xp_ledger_once_per_week` e cairia em
  `DB_WRITE_FAILED` sem gravar nada.
- Renumeração (D118, D120): `reviewedWeekPlan` usa os itens de `weekInForce` com o número e o início da semana
  revisada; `pendingReview` fecha a semana quando existe plano de semana posterior. O teste de dados novo prova
  semana 3 sobre o plano da semana 1 gravando a semana 4.
- Gate da Hoje sem laço automático: a Hoje e `loadReviewInput` calculam `pendingReview` com as mesmas leituras e
  o mesmo `useCurrentDate`. `/review` sem pendência redireciona para `/today`, e a Hoje sem pendência não volta.
  Toda saída da revisão usa `replace` e a Hoje remonta com `loading`, sem dado velho.
- Virada de semana com o app aberto: `useTodayQuests` recarrega quando `today` muda (`useFocusEffect` com
  `load` dependente de `today`), e `useReviewGate` volta a exigir a revisão quando `canDefer` cai à meia-noite.
- Desvios corretivos do handoff conferidos no código: `reviewChoicesOf(result, acceptSuggestion, decisions)`
  descarta troca fora das opções, troca repetida, pausar/remover sem `askToChange` e sugestão já tomada; o gate
  usa `deferral { weekNumber, anyDay }`.
- i18n: árvore `review.*` igual em pt-BR e en, números por interpolação a partir das constantes, plural de
  frequência com `_one`/`_other`, `engineKeys.test.ts` cobre `REVIEW_OUTCOMES` e `ADVANCE_HOLDS`. As traduções
  fazem sentido nos dois idiomas.
- Tokens e acessibilidade: cores, espaços e raios vêm de `src/ui/tokens.ts`; chips com `accessibilityRole="radio"`,
  rótulo traduzido com o nome da quest e `MIN_TOUCH_SIZE`; títulos com `accessibilityRole="header"`; erro de
  gravação com `accessibilityRole="alert"`.
- Comentários: os novos explicam porquês (sono na sugestão, `rampSteps` ausente, botão travado depois de salvar)
  e nenhum cita o fluxo de agents.
- `app/index.tsx`, `AGENTS.md` e `src/data/migrations` não mudaram. `src/ui` só mudou na rodada 1 (`Chip`, D1). Nenhum módulo nativo novo.

## Correções aplicadas

- `src/engine/progression/choices.ts`: `reviewChoicesOf` percorre `result.quests` em vez de `Object.entries`;
  docstring diz que vale a ordem do plano.
- `src/engine/__tests__/weeklyReview.test.ts`: o teste da troca repetida passa as decisões nas duas ordens e
  exige o mesmo resultado, com a quest que vem antes no plano.
- `src/features/review/useReviewResult.ts`: estado `error` com `goToday()`, que adia com `anyDay: true` antes de
  ir para a Hoje.
- `app/review/result.tsx`: "Ir para Hoje" usa `review.goToday`.

## Raio de impacto

- `reviewChoicesOf`: usado por `useReviewResult` e `useSaveReview`. A mudança só afeta a ordem de `swaps` e qual
  troca repetida fica. Pela tela, a troca repetida não acontece (o chip já tomado fica desabilitado); a ordem de
  `swaps` passa a seguir o plano.
- `ReviewResult` (`useReviewResult`): só `app/review/result.tsx` consome.
- `review.ts` (`swapOptions` com `askToChange`, R168): `reviewWeek` é usado por `useWeeklyReview`,
  `useReviewResult`, `useSaveReview` e pelos testes do épico. O teste da pergunta em `progression.test.ts` usa
  `toMatchObject` sem `swapOptions` (D146).
- `weekLastDay` saiu de `review.ts` para `weeks.ts`, com o mesmo corpo; consumidores: `review.ts` e `pending.ts`.
- `rowToStoredPlanWeek`: todo leitor de `plan_weeks` (Hoje, revisão, onboarding). Item com `rampSteps` já
  gravado não muda.
- `useTodayQuests` ganhou o campo `review`; só `app/(tabs)/today.tsx` lê.
- `useQuestText` passou a usar `useGoalText`, com o mesmo corpo da função antiga.
- Mock de saúde: o cenário novo `shortSleep` não muda os outros quatro; `bedtimeMinutes` com `delay = 0` dá o
  mesmo valor de antes.

## O que a suíte precisa reconfirmar

Mexi no motor (`choices.ts`) e num teste do motor. O `/test` roda a suíte inteira; o esperado é 793 testes, os
mesmos do handoff, com atenção a `src/engine/__tests__/weeklyReview.test.ts` ("escolhas da revisão (R171)", em
especial o teste renomeado e "escolhas montadas passam no applyReviewChoices").

## Verificar no `/test`

Afirmações do handoff que não dá para confirmar lendo o código, com o repro. As receitas de semear programa,
recuar dias e semear conclusões estão no `develop/handoff.md`.

1. **Gate Hoje → `/review`, uma vez só.** Dia 8: abrir a Hoje, conferir que vai para `/review` sem piscar a Hoje
   e sem voltar sozinho. Gesto/botão de voltar do navegador em `/review` não deve levar à Hoje.
2. **"Agora não" e virada do dia com o app aberto.** Dia 8: "Agora não" mostra o lembrete; recuar mais 1 dia no
   banco e forçar a virada (ou esperar `useCurrentDate` com relógio adiantado) e conferir que a Hoje redireciona
   e "Agora não" some.
3. **Erro na tela de notas.** `ALTER TABLE profiles RENAME TO profiles_off;`, abrir `/review`, "Ir para Hoje":
   Hoje com lembrete e sem redirecionar. Restaurar a tabela e conferir que o lembrete continua até recarregar
   (comportamento atual, decisão 1).
4. **Erro na tela de resultado (corrigido nesta revisão).** Pelo console, com a revisão aberta em
   `/review/result`, gravar uma nota fora da faixa no store (`useReviewSession.getState().setNote("water",
   "liking", 9)`, módulo `src/state/review.ts` via `__r`): a tela mostra o erro; "Ir para Hoje" deve parar na
   Hoje com o lembrete, sem voltar para `/review`.
5. **Transação.** Trigger `f4_fail` em `plan_weeks`, confirmar: alerta "Não foi possível salvar" e contagens de
   `weekly_reviews`, `plan_weeks`, `quests_state` e `xp_ledger` iguais às de antes. `DROP TRIGGER`, confirmar de
   novo: grava uma vez.
6. **Toque repetido.** Dois `click()` seguidos no "Confirmar revisão": uma linha por quest em `weekly_reviews`,
   um plano novo, no máximo um `week` em `xp_ledger`.
7. **Depois de salvar.** Volta para a Hoje com o plano da semana seguinte e o XP do cabeçalho somado; voltar no
   navegador não reabre o resultado; a Hoje não pede a revisão de novo.
8. **Semana renumerada.** Dia 22 sem revisões: revisão da semana 3 com os itens da semana 1; salvar grava a
   semana 4 (`SELECT week_number, start_date FROM plan_weeks`).
9. **Escolhas.** Gosto 1 ou 2 em duas semanas seguidas em duas quests com a mesma alternativa: a segunda mostra
   "· já escolhida" e desabilitada. Trocar, voltar às notas, subir o gosto para 4 e voltar: o chip volta para
   "Manter" e a confirmação não dá `INVALID_PROGRESS_INPUT`.
10. **Última semana.** Dia 67: "Última semana do programa", sem "Próxima semana" nos cards e sem sugestão; Dia 68
    sem "Agora não".
11. **Sono.** `shortSleep`: acordar com 100% mostra "Avança" com a explicação do sono e o mesmo horário.
    `noSleep`/`noData`/`denied`: a revisão abre e anda sem explicação.
12. **Tela pequena.** 375 × 667 nos dois idiomas: o último card não fica escondido atrás do rodapé fixo e as
    escalas de 1 a 10 cabem.
13. **Card com pausar/remover/trocar.** Conferir como fica a linha "Próxima semana" quando a escolha tira a quest
    do plano (decisão 2).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Ordem das decisões em `reviewChoicesOf` | Fechada aqui (teste com as duas ordens). |
| Hooks e telas da revisão (`useReviewGate`, `useSaveReview`, `useReviewResult`) | Fora de escopo: telas não têm teste unitário na v1; vão para a passada do `/test` (itens 1 a 7). |
| `meanSleepHours` com horário em UTC | Fora de escopo até a F9. |
| Fixtures `life-reset-run-1/2` | Aberta, depende da P1 (D142). A F4 não afeta casos de referência. |

## Decisões em aberto

1. **Adiamento por erro até fechar o app.** Hoje um erro que passa deixa a revisão adiada pelo resto da sessão.
   Opção: limpar o `deferral` com `anyDay` quando `useWeeklyReview` carrega com sucesso a mesma semana. Assim,
   tocar em "Revisar agora" depois que o erro passou volta à regra normal (sem "Agora não" se `canDefer` é
   falso). Recomendação: manter como está até a P7 mostrar se o caso aparece; é o menor raio e o lembrete fica
   visível.
2. **"Próxima semana" no card de quest pausada, removida ou trocada.** Resolvida na rodada 1: o `/test`
   confirmou a confusão (D4) e o card esconde a linha quando a decisão tira a quest do plano.
3. Continuam do plano, sem mudança: Q63 (adiar só no dia seguinte), Q64 (graduação nas semanas 1 a 3), Q65
   (semanas sem revisão) e Q66 (notas opcionais).

## Para a próxima `/spec --sync`

Não editei `specs/`. Pontos para a spec `weekly-review`:

- O corte mínimo está entregue: revisão antes da Hoje, notas 1 a 10 e 1 a 5, resultado por quest com pergunta,
  sugestão e gravação da semana seguinte. Status pode ir para entregue quando o `/test` passar.
- "O que já existe no repo" diz que `reviewWeek` e a graduação não existem; existem desde o épico (D116).
- O gate não fica em `app/index.tsx` nem no layout raiz, e sim na Hoje (D121).
- "Riscos": a spec fala em gerar a semana seguinte "com as notas da semana anterior" ao pular; o código trata
  pular como confirmar sem notas (D123, Q66).
- `area` cita `ui`, mas a F4 não mexeu em `src/ui` (D138). `contends_on` cita `src/ui/index.ts` e
  `src/data/migrations/index.ts`, que a F4 não tocou.
- Pergunta "obrigatória ou dispensável": resolvida provisoriamente pela Q63.

## Pendências manuais

Conferidas em `docs/PENDING.md`, seção "Aberto": a P7 ("Fazer a primeira revisão semanal no Expo Go") está lá,
no formato do arquivo; o "quando" das skills de design já diz "antes da F5"; a transcrição do Life Reset (P1)
continua. Nada a acrescentar.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | Biome: "Checked 213 files in 55ms. No fixes applied." |
| `pnpm typecheck` | `tsc --noEmit` sem erro |

Medidos depois das correções. A suíte não rodou aqui (é do `/test`).

## Rodada 1 do vai-e-volta

O `/test` voltou com quatro defeitos (D1 e D2 🟡, D3 e D4 🟢). Tratei cada correção sugerida pelo QA como
hipótese: implementei e medi com leitura, tipos e, no motor, com teste rodado por arquivo.

| Defeito | O que mudou | Como medi |
|---------|-------------|-----------|
| D1 🟡: chip de troca longo ("Swap for Plan the day (3 priorities) · already chosen", 401 px num grupo de 309 px a 390) saía cortado do card | `src/ui/components/Chip.tsx:61`: `maxWidth: "100%"` no chip; `:72`: `flexShrink: 1` no texto; `paddingVertical: space[2]` para o texto quebrado não encostar na borda. Escolhi corrigir o componente em vez de encurtar o texto: o "· já escolhida" é informação, e qualquer rótulo longo em outro uso do `Chip` teria o mesmo corte. Isso contraria a D138 ("a F4 não mexe em `src/ui`"), mas é a menor mudança que resolve. | Leitura dos 6 usos do `Chip` (`LanguagePicker`, `SkipReasonPicker`, `EnergyCheckin`, `AnchorPicker`, `ReviewResultCard`, `SuggestionCard`): todos em linha com `flexWrap` ou com rótulo curto. Com uma linha, a altura continua 44 pt (`lineHeight` 22 + 2 × 8 = 38, abaixo do `MIN_TOUCH_SIZE`); o `leading` do idioma é um `AppText` com o mesmo `lineHeight`. Só o chip que não cabe na linha muda: o texto quebra e o chip cresce na altura. `pnpm typecheck` aceita `maxWidth: "100%"`. A aparência no navegador fica para o `/test`. |
| D2 🟡: `SuggestionCard.tsx:40` prometia "Começa pela versão mínima" para quest sem mínima (`steps`, `focus_block`, `plan_day`, `prepare_tomorrow`) | Motor: `suggestionStart(input, result)` em `src/engine/progression/cards.ts:89`, com o tipo `SuggestionStart` em `types.ts`. A função roda `applyReviewChoices` com a sugestão aceita e devolve meta, frequência e `minimalPhase` do item que seria gravado, pela mesma `isMinimalPhase` da Hoje. App: `useReviewResult.ts:94` expõe `suggestionStart`; `useReviewText.ts:100` formata com o mesmo `weekGoal` dos cards; o `SuggestionCard` recebe o texto pronto (`start`); `app/review/result.tsx:85` só mostra o card quando há `suggestionStart`. i18n: `review.suggestion.starts` virou "Começa com: {{goal}}" / "Starts with: {{goal}}" (`pt-BR.ts:199`, `en.ts:201`). Quest com mínima mostra "versão mínima (…) · N× por semana"; sem mínima, a meta cheia e a frequência. | Testes novos em `weeklyReview.test.ts`, bloco "início da quest sugerida (R169)": "planejar o dia, sem versão mínima, começa pela meta cheia", "flexões começam pela versão mínima", "o início é o mesmo item que aceitar a sugestão grava", "sem sugestão não há início". |
| D3 🟢: na semana 3 da quest, o card dizia "a meta começa a subir na semana 4" logo abaixo da troca da mínima pela meta | `cards.ts:48`: `advanceHold` também devolve `null` quando `minimalPhase` muda entre agora e a próxima semana. | O teste "na semana 3 a próxima semana sai da versão mínima" ganhou `expect(card.advanceHold).toBeNull()`. Sem a correção ele falha com `expected 'ramp_not_started' to be null` (medido trocando a condição por `false` e restaurando o arquivo). |
| D4 🟢: "Próxima semana" aparecia em quest pausada, removida ou trocada | `ReviewResultCard.tsx:45`: com decisão diferente de "Manter" (`decisionOf`, já filtrada pelo `reviewChoicesOf`), o card esconde "Próxima semana" e a explicação do avanço, que também fala da semana seguinte. Era a decisão em aberto 2. | Leitura: decisão descartada pelo motor volta como `keep`, então a linha reaparece quando a troca deixa de valer. |

Medição desta rodada:

| Comando | Resultado |
|---------|-----------|
| `pnpm exec vitest run src/engine/__tests__/weeklyReview.test.ts` | 48 testes passando |
| `pnpm exec vitest run src/engine/__tests__/weeklyReview.test.ts src/engine/__tests__/progression.test.ts src/i18n` | 5 arquivos, 190 testes passando |
| `pnpm check` | "Checked 213 files … No fixes applied." |
| `pnpm typecheck` | `tsc --noEmit` sem erro |

Dados e saúde não mudaram nesta rodada. A suíte inteira fica para o `/test`; o esperado é 800 testes (os 796 do
`/test` mais os 4 novos de "início da quest sugerida").

O `/test` precisa medir de novo:

- **T24 / D1**: a 390 e a 375 × 667, nos dois idiomas, o chip "Trocar por Planejar o dia (3 prioridades) · já
  escolhida" quebra em duas linhas dentro do card. Os chips curtos (energia na Hoje, motivo do pulo, idioma em
  Ajustes, âncora no questionário) continuam iguais: uma linha, 44 pt de altura.
- **T10 / D2**: sugestão de `plan_day` (ou `steps`, `focus_block`, `prepare_tomorrow`) mostra "Começa com:" e a
  meta cheia com a frequência; sugestão de quest com mínima mostra "Começa com: versão mínima (…)". Aceitar e
  conferir que a Hoje da semana seguinte pede a mesma coisa.
- **E6 / D3**: quest na semana 3 com 100%: o card mostra a mudança da mínima para a meta sem "A meta começa a
  subir na semana 4".
- **E7 / D4**: escolher Pausar, Remover e Trocar e ver "Próxima semana" sumir; voltar para Manter e ver a linha
  voltar. Trocar, subir a nota de gosto nas notas e voltar: a linha reaparece com "Manter" marcado.
- Regressão: T9 a T12 (resultado e sugestão) e T16 (gravação), porque `useReviewResult` e `result.tsx` mudaram.

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 46 a 57 vêm depois dos 19 do
épico, dos 14 da F2 e dos 12 da F3 (`docs/features/today-screen/review/review.md`).

### Correções nos commits anteriores

Dezenove arquivos que esses commits pegavam do working tree têm agora trechos da F4, e a pasta
`src/features/today/` ganhou `useGoalText.ts`. Esses arquivos passam a entrar pelo checkpoint da feature dona, com
`bash .context/checkpoints/stage.sh <checkpoint> <arquivos>`. Conferido com `cmp`: `review.ts`, `weeks.ts`,
`ReviewRepository.test.ts`, `programMapper.ts` e `ProgramRepository.test.ts` são iguais nos checkpoints `02`,
`03` e `04`; os três arquivos de saúde e `app/_layout.tsx` são iguais no `03` e no `04`. Os snapshots
`progression-xp` de `.context/split-rules-engine/` usados nos commits 10 e 13 são iguais ao checkpoint `02` e não
mudam.

| Commit | Antes | Agora |
|--------|-------|-------|
| 11 (épico) | `git add src/engine/progression/review.ts src/engine/progression/weeks.ts` (junto dos outros) | `stage.sh 02-rules-engine-progression-xp src/engine/progression/review.ts src/engine/progression/weeks.ts`. O `stage.sh 03-onboarding-questionnaire` de `day.ts`, `index.ts` e `xp/index.ts` continua; o resto continua por `git add`: `ramp.ts`, `rates.ts`, `rescue.ts`, `validate.ts`, `xp/attributes.ts`, `xp/level.ts`, `xp/streaks.ts`, `xp/xp.ts`, `progression.test.ts`, `xp.test.ts`. |
| 15 (épico) | `git add src/data/__tests__/ReviewRepository.test.ts` | `stage.sh 02-rules-engine-progression-xp src/data/__tests__/ReviewRepository.test.ts`; `git add src/data/repositories/CheckinRepository.ts src/data/repositories/ReviewRepository.ts src/data/__tests__/CheckinRepository.test.ts`. |
| 25 (F2) | `git add` dos quatro arquivos de saúde | `stage.sh 03-onboarding-questionnaire src/health/MockHealthProvider.ts src/health/index.ts src/health/__tests__/MockHealthProvider.test.ts`; `git add src/health/types.ts`. |
| 29 (F2) | `git add app/_layout.tsx` (junto dos outros) | `stage.sh 03-onboarding-questionnaire app/_layout.tsx`; o resto por `git add`, com a lista explícita do commit. |
| 34 (F3) | `git add src/engine/types.ts src/engine/progression/index.ts` | os dois por `stage.sh 04-today-screen`; o resto por `git add`. |
| 41 (F3) | `src/features/today/` (10 arquivos) e `app/(tabs)/today.tsx` | `stage.sh 04-today-screen src/features/today/useQuestText.ts src/features/today/useTodayQuests.ts "app/(tabs)/today.tsx"`; `git add src/features/today/DayNavigator.tsx src/features/today/EnergyCheckin.tsx src/features/today/SkipReasonPicker.tsx src/features/today/TodayHeader.tsx src/features/today/loadProgramState.ts src/features/today/useCheckin.ts src/features/today/useQuestActions.ts src/features/today/useSelectedDate.ts`. Sem a pasta: `useGoalText.ts` é da F4. |
| 42 (F3) | `git add` dos três arquivos de i18n | `stage.sh 04-today-screen src/i18n/pt-BR.ts src/i18n/en.ts src/i18n/__tests__/engineKeys.test.ts`. |
| 43 (F3) | `git add docs/ARCHITECTURE.md docs/PENDING.md` | os dois por `stage.sh 04-today-screen`. |

Os outros commits do épico, da F2 e da F3 não mudam.

### Commits da F4

Antes do commit 46: `git diff --cached --stat` vazio. Todos os arquivos da F4 entram pelo working tree com
`git add`, por cima dos commits anteriores.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 46 | `feat(engine): add the pending weekly review, result cards and review choices, and offer swaps in the change prompt` | `src/engine/types.ts`, `src/engine/progression/weeks.ts`, `src/engine/progression/review.ts`, `src/engine/progression/pending.ts`, `src/engine/progression/cards.ts`, `src/engine/progression/choices.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/weeklyReview.test.ts` |
| 47 | `fix(data): read plan items saved without rampSteps as zero` | `src/data/mappers/programMapper.ts`, `src/data/__tests__/ProgramRepository.test.ts` |
| 48 | `test(data): save the review of a week reviewed over an earlier plan` | `src/data/__tests__/ReviewRepository.test.ts` |
| 49 | `feat(health): average the reviewed week's sleep per night` | `src/health/sleep.ts`, `src/health/__tests__/sleep.test.ts`, `src/health/index.ts` |
| 50 | `feat(health): add a short sleep scenario to the mock provider` | `src/health/MockHealthProvider.ts`, `src/health/__tests__/MockHealthProvider.test.ts` |
| 51 | `fix(ui): wrap long chip labels inside their row` | `src/ui/components/Chip.tsx` |
| 52 | `refactor(app): share goal formatting between today and the review` | `src/features/today/useGoalText.ts`, `src/features/today/useQuestText.ts` |
| 53 | `feat(app): add the weekly review screens with ratings, result cards, choices and save` | `src/state/review.ts`, `src/features/review/` (9 arquivos: `ReviewError.tsx`, `ReviewNotesCard.tsx`, `ReviewResultCard.tsx`, `SuggestionCard.tsx`, `loadReviewInput.ts`, `useReviewResult.ts`, `useReviewText.ts`, `useSaveReview.ts`, `useWeeklyReview.ts`), `app/review/_layout.tsx`, `app/review/index.tsx`, `app/review/result.tsx`, `app/_layout.tsx` |
| 54 | `feat(app): open the pending review before today and remind when deferred` | `src/features/review/useReviewGate.ts`, `src/features/review/ReviewReminder.tsx`, `src/features/today/useTodayQuests.ts`, `app/(tabs)/today.tsx` |
| 55 | `feat(i18n): add weekly review texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 56 | `docs(docs): describe the weekly review flow and add its pending item` | `docs/ARCHITECTURE.md`, `docs/PENDING.md` |
| 57 | `docs(features): weekly-review` | `docs/features/weekly-review/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Arquivos que esta revisão alterou e o commit de cada um (primeira volta e rodada 1): `choices.ts`, `cards.ts`,
`types.ts`, `progression/index.ts` e `weeklyReview.test.ts` no 46; `Chip.tsx` no 51 (novo); `useReviewResult.ts`,
`useReviewText.ts`, `SuggestionCard.tsx`, `ReviewResultCard.tsx` e `app/review/result.tsx` no 53; `pt-BR.ts` e
`en.ts` no 55; `review/review.md` e `STATE.md` no 57.

O commit `ui` (51) entra pelo working tree com `git add`. `Chip.tsx` está commitado desde a foundation
(`fa53eae`) e nenhum commit do épico, da F2 ou da F3 o leva, então não há correção em commit anterior.

Dependências e compilação:

- 46 é um commit só para o motor: `weeklyReview.test.ts` cobre R165 a R171 num arquivo e importa tudo pelo barril
  `progression/index.ts`, e `git add -p` não roda no Bash dos agents. Separar em dois exigiria snapshots
  parciais desses dois arquivos.
- 48 usa `pendingReview` e `reviewWeek` do 46 e `plannerInputBuilder` das fixtures do épico.
- 50 depende do 49: o teste do mock importa `meanSleepHours`.
- 51 compila sozinho e não depende da F4.
- 53 não compila sozinho: as telas usam chaves `review.*` tipadas que só o 55 cria. O 55 fecha o typecheck, como
  o 42 da F3 fazia com o 41. O 53 usa `suggestionStart` do 46.
- 54 usa o store do 53 (`useReviewSession`) e `pendingReview` do 46.

Varredura de dado sensível em `docs/features/weekly-review/`: nenhum token, senha ou dado de saúde real. As horas
de sono (6,5 h, 7 h), as datas e as contagens citadas são de exemplo ou do mock.

Depois de cada commit: `git show --stat --oneline HEAD` contra a lista acima. Ao fim, `git status --short`
mostra só `.context/` (ignorada).

Commits realizados: _(o orquestrador preenche)_
