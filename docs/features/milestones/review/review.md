# Revisão: milestones, fatia 1 (contrato, compromisso, marco do contrato)

Escopo: o diff da fatia 1 da `milestones` (ids `MS-*` do plano e do handoff). A segunda parte deste arquivo traz o
plano de commits de toda a rodada, que junta as cinco features do working tree.

## Branch

- Atual: `guilhermebittelbrunn/iphone-app-setup`. Não passa no regex do `.claude/rules/git-commits.md`.
- Base: `f1582d0`, igual ao `origin/main`. A branch não existe no remoto, não tem upstream e não tem commit de
  terceiro.
- Nome proposto: `feat/onboarding-journey` (diff de várias camadas, então sem `project`). Passa no regex.
- Esta revisão não renomeou nem criou branch, por pedido do orquestrador. Como não há remoto nem commit de terceiro,
  o caminho é `git branch -m feat/onboarding-journey` antes do primeiro commit.

## Revisão — milestones (fatia 1)

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `src/ui/components/HoldButton.tsx:145` — a barra enchia com `colors.accent` cheio, e o rótulo (`colors.text`)
  passa por cima dela no meio do gesto. Medi o contraste: `#EEE4D1` sobre `#FC6A00` dá 2,31:1, abaixo dos 4,5:1 do
  texto de 15 pt (regra: §4/§5, acessibilidade e tokens). **Corrigido**: a barra usa
  `withOpacity(colors.accent, HOLD_BUTTON_FILL_OPACITY)` com o token novo `HOLD_BUTTON_FILL_OPACITY = 0.5`
  (`src/ui/tokens.ts:383`). Sobre o trilho de 25%, a cor final fica em `#A24603` e o rótulo em 4,88:1. O trilho
  vazio continua em 11,05:1. A barra cheia fica num laranja mais escuro que o do botão primário; isso precisa de
  olhar humano (MS-Q3).

### 🟢 Sugestão / nit

- `app/(tabs)/_layout.tsx` — o gate do contrato não vale para quem abre `/today` direto. Avaliei: o layout das abas
  não tem gate nenhum, nem para "sem programa", e o app não tem tratamento de toque em notificação que abra uma rota
  (`grep` por `addNotificationResponseReceivedListener` e `useLastNotificationResponse` não acha nada). No iPhone o
  app sempre entra pelo `/`, que passa pelo `entryRoute`. O buraco só aparece no navegador, recarregando com a URL
  `/today`. Não mexi: fechar isso pede um gate nas abas, que é mudança de comportamento fora do plano. Fica em
  "Decisões em aberto".
- `src/engine/xp/celebrations.ts:171` — depois de importar um backup, `BackupRepository.ts:81` apaga as marcas de
  `settings`, e o marco do contrato que veio no arquivo volta a abrir uma vez na próxima conclusão, mesmo que tenha
  sido pago semanas antes. O "Dia completo" e o "Subiu de nível" não repetem nesse caso. Efeito pequeno (uma tela a
  mais, uma vez); fica em "Decisões em aberto".
- `app/(onboarding)/contract.tsx:30` — o `/code-review` apontou que, se `routeAfterContract` rejeitar, o botão fica
  girando para sempre. **Não procede**: `routeAfterContract` (`src/features/onboarding/afterOnboarding.ts:12-18`)
  já captura o erro e devolve `/today`, e `getNotificationScheduler()` só cria o objeto. É o mesmo padrão que a
  `plan-review.tsx` usava antes.
- `src/features/onboarding/CommitmentPledgeCard.tsx:7` — importa `calendarDate` de `../insight/useInsightText`.
  Funciona; é um import entre features que o resumo da jornada também faz. Sem ação.

### ✅ OK

- Motor puro: `needsContract(program, today)` e `commitmentProgress(input)` recebem o dia. O `new Date()` fica em
  `useOnboardingGate.ts:36` e no `useCurrentDate` do Insight. Nenhum `Date.now()` nem `Math.random()` no diff do
  motor.
- Regras com origem no plano (MS-R1 a MS-R8, tabela §6) e constante nomeada: `COMMITMENT_MIN_RATE = 0.7`, marcada
  como provisória no próprio JSDoc (`src/engine/constants.ts`), até a MS-Q1 levar o texto ao PRODUCT-SPEC.
- "Cumpre a meta" compara `done / scheduled >= COMMITMENT_MIN_RATE` (`src/engine/insight/commitment.ts`), sem
  arredondar. 7 de 10 cumpre, 69 de 100 não.
- O evento `streak_milestone` entra depois de `day_complete` e `level_up` em `completionCelebrations`, e
  `markCelebrations` guarda a data. Desfazer e refazer mantém a data do lançamento e não repete a tela.
- Migration nova `0007_commitment.ts` (só `ALTER TABLE … ADD COLUMN`, sem reescrever dado). Nenhuma migration
  antiga editada: `git log -- src/data/migrations` mostra a 0006 e anteriores só nos commits já publicados.
- Backup: coluna em `BACKUP_TABLES.programs` com validação de instante e passo `BACKUP_UPGRADES[6]`. O passo
  tolera linha que não é objeto e deixa a recusa para a validação. O teste de `backupFormat.test.ts` cobre a cadeia de
  passos até a versão atual.
- `signContract` grava contrato e assinatura numa só instrução `UPDATE`, com placeholders, e converte a falha em
  `DB_WRITE_FAILED`.
- `HoldButton`: quem decide é o `setTimeout`; a animação só desenha. Com "reduzir movimento" a barra não anima e o
  tempo não muda. A ação `activate` do leitor de tela assina direto. Soltar depois de assinar não esvazia a barra, e
  uma gravação que falha devolve o botão vazio.
- Toque repetido bloqueado: `savingRef` em `useContract.ts` e `inactive` no `HoldButton`.
- Compromisso só visual: `CommitmentPledgeCard` diz que não vale XP, `commitmentProgress` não gera lançamento, e não
  há valor em dinheiro em lugar nenhum do diff.
- Textos novos (`contract.*`, `celebrate.milestone.*`, `insight.commitment.*`) existem em pt-BR e en com a mesma
  estrutura e plural por `count`. Li os dois idiomas; fazem sentido e não copiam a referência (o rótulo usa "Meta de
  dias seguidos", sem "streak").
- Nenhum módulo nativo novo. Componente reaproveitável em `src/ui/components`, reexportado e listado no `AGENTS.md`.
- Corte da spec: só a fatia 1 foi feita. Fases, Dia 66 e ciclo 2 ficaram para a fatia 2, como o plano registra; a
  `specs/milestones.md` continua em `specs/`.

### 👁 Verificar no `/test`

- MS-T1/T2: confirmar o resumo da jornada leva ao `/contract` com as 4 opções desmarcadas, a nota "Escolha uma meta
  para assinar." e o botão desabilitado. Escolher 14 e segurar 1,2 s grava `streak_contract = 14` e
  `commitment_signed_at` e segue para `/reminders` ou `/today`.
- MS-T3/T4: soltar antes de 1 s não grava e a barra volta a zero; segurar além de 1 s grava uma vez só.
- Teclado no navegador: segurar Espaço ou Enter por mais de 1 s. Se a repetição de tecla chamar `onPressIn` de novo,
  `start()` (`HoldButton.tsx:69`) reinicia o timer e a assinatura nunca sai. Medir se assina.
- MS-T5/T6/T7: recarregar `/` com programa sem contrato abre `/contract` antes do Dia 66 e a Hoje depois.
- MS-T8: `/contract` com contrato assinado redireciona para a Hoje.
- Abrir `/today` direto (URL) com programa sem contrato: hoje mostra a Hoje. Registrar o que acontece; não é falha
  enquanto a decisão abaixo estiver aberta.
- MS-T9/T10: card do compromisso no topo do Insight, com "A conta começa quando o Dia 1 terminar." no Dia 1; depois,
  a porcentagem igual à soma da constância e a barra dourada a partir de 70%.
- MS-T11/T12/T13: tela "7 dias seguidos" depois de "Dia completo" (e do nível), +50 XP, pílula 7 marcada; desfazer e
  refazer não reabre.
- MS-T16/T17: opções lidas como rádio, dica "Segure por 1 segundo…", pílulas com "atingido"; com "reduzir
  movimento" a barra não anima e segurar ainda assina.
- Rótulo do `HoldButton` legível com a barra passando por baixo (4,88:1 calculado, não visto) e se o laranja mais
  escuro da barra ainda lê como progresso.

## Correções aplicadas

- `src/ui/tokens.ts`: token novo `HOLD_BUTTON_FILL_OPACITY = 0.5`, com o motivo (contraste do rótulo) no JSDoc.
- `src/ui/components/HoldButton.tsx`: a barra usa o token novo em vez do laranja cheio.
- `docs/PENDING.md`: MS-P1 (backup antes da 0007) e MS-P2 (contrato e gesto no iPhone) na seção "Aberto". A MS-P2
  ganhou a ordem dos passos, porque só existe uma assinatura por programa.

## Raio de impacto

- `CelebrationMarks` ganhou `streakMilestoneOn`, obrigatório. Quem monta ou lê: `src/features/celebrations/marks.ts`,
  `src/engine/xp/celebrations.ts` e os testes `celebrations.test.ts`, `marks.test.ts`, `celebrate.test.ts`. Todos
  atualizados.
- `CelebrationEvent` ganhou `streak_milestone`: `CelebrationHost.tsx` e `useCelebrationText.ts` tratam o tipo novo.
- `routeAfterOnboarding()` perdeu o argumento e devolve sempre `/contract`; a lógica antiga virou
  `routeAfterContract`. Único chamador: `app/(onboarding)/journey-summary.tsx`.
- `EntryState.needsContract` é obrigatório: `app/index.tsx` e `app/(onboarding)/_layout.tsx` usam o gate.
- `StoredProgram.commitmentSignedAt` e `ProgramRow.commitment_signed_at`: `ProgramRepository.getLatest` é o único
  `SELECT` que monta o programa inteiro.
- `src/ui/index.ts` exporta o `HoldButton`; só `app/(onboarding)/contract.tsx` usa.

## Lacunas de teste

- `HoldButton` (timer, cancelamento, `activate`): sem teste unitário. Fora de escopo; o repo não testa componente
  na v1. Coberto pelo `/test` e pela MS-P2.
- `useContract` e `useOnboardingGate`: hooks sem teste, como os outros. Fora de escopo; `entryRoute` e
  `afterOnboarding`, que guardam a regra, têm teste.
- Marco reaberto depois de importar backup: sem teste. Aberta, depende da decisão abaixo.

## Decisões em aberto

- Gate do contrato nas abas: abrir `/today` direto com programa sem contrato não redireciona. Recomendação: deixar
  como está. No iPhone a entrada é sempre o `/`, e um gate nas abas também teria de tratar "sem programa", que hoje
  não trata.
- Marco reaberto depois de importar backup: recomendação, aceitar. Se incomodar, guardar a marca do marco junto com
  o backup ou só celebrar marco pago nos últimos dias.
- Cor da barra do `HoldButton` (laranja a 50% sobre o trilho): recomendação, manter pelo contraste; a MS-Q3 já pede
  olhar humano no visual da assinatura.
- MS-Q1 a MS-Q11 do plano continuam sem resposta nova. A MS-Q1 (`COMMITMENT_MIN_RATE = 0.7` sem origem no
  PRODUCT-SPEC) é a que mais pesa.

## Gates

- `pnpm check`: saída 0. Um info pré-existente em `src/engine/questionnaire/upgrade.ts` (`findIndex` → `indexOf`),
  da `questionnaire-v2`.
- `pnpm typecheck`: saída 0.
- `pnpm test` não rodado aqui (é do `/test`). O handoff mediu 1399 testes passando antes desta revisão; a correção
  mexe só em estilo do `HoldButton`, que não tem teste.

## Plano de commits da rodada

Um plano para as cinco features do working tree (`onboarding-language-toggle`, `questionnaire-v2`,
`engine-baseline-frequency`, `journey-summary`, `milestones`), o bloco das specs e os docs. **Substitui os planos
de commit dos `review.md` anteriores.** Nenhum commit usa `git add -p`: onde o mesmo arquivo carrega várias
features, ele entra inteiro no commit da camada, e a mensagem diz o que vai junto.

Cada mensagem termina com a linha `Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`.

### Antes do primeiro commit

1. Branch: `git branch -m feat/onboarding-journey` (sem remoto, sem upstream, base `f1582d0` = `origin/main`).
   Conferir com `git rev-parse --abbrev-ref HEAD`.
2. `git diff --cached --stat` tem de mostrar **só os 9 renames** `specs/<id>.md → docs/features/<slug>/spec.md`.
   Eles ficam no índice de propósito e entram no commit 1. Se aparecer qualquer outra coisa, pare.
3. Depois de cada commit: `git show --stat --oneline HEAD` contra a lista abaixo, e `git diff --cached --stat`
   vazio antes do próximo. Caminhos com parênteses vão entre aspas (`"app/(onboarding)/contract.tsx"`).

### Commits

1. `docs(specs): add the onboarding round specs and move delivered specs to their features`
   - os 9 renames já no índice, mais as edições de status deles (`git add` em cada destino):
     `docs/features/celebrations/spec.md`, `docs/features/illustrations/spec.md`,
     `docs/features/insight-profile-polish/spec.md`, `docs/features/onboarding-polish/spec.md`,
     `docs/features/quest-card-scenes/spec.md`, `docs/features/quest-detail/spec.md`,
     `docs/features/review-polish/spec.md`, `docs/features/settings-polish/spec.md`,
     `docs/features/today-visual/spec.md`
   - `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/milestones.md`, `specs/native-healthkit.md`,
     `specs/rules-engine.md`
   - novos: `specs/engine-baseline-frequency.md`, `specs/journey-summary.md`, `specs/onboarding-language-toggle.md`,
     `specs/questionnaire-v2.md`, `specs/screen-time-blocker.md`, `specs/research/exercise-frequency.md`,
     `specs/research/life-reset-onboarding.md`
   - `git show --stat` esperado: 21 caminhos (9 renames, 5 specs modificadas, 7 novas).

2. `feat(engine): move the questionnaire to version 2 with multiple answers and training days in B2`
   - corpo: "types.ts and constants.ts also carry the types and constants used by the planner, journey summary
     and streak contract commits that follow."
   - `src/engine/questionnaire/options.ts`, `questions.ts`, `selection.ts`, `signals.ts`, `upgrade.ts`, `index.ts`
   - `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/errors.ts`, `src/engine/catalog/quests.ts`
   - `src/engine/profile/pillars.ts`, `src/engine/profile/resetType.ts`, `src/engine/planner/context.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`, `questionnaire.test.ts`, `questionnaireFlow.test.ts`,
     `profile.test.ts`, `catalog.test.ts`, `planEdit.test.ts`, `fixtures/builders.ts`

3. `feat(engine): plan from the new answers, raise days before goals and start on a chosen day`
   - corpo: "Area answers pick the focus quest, training starts from the days already trained, an approved week
     adds a day from the first review, and the journey summary lets Day 1 be up to 14 days ahead."
   - `src/engine/planner/preferred.ts`, `training.ts`, `goals.ts`, `schedule.ts`, `select.ts`, `compose.ts`,
     `journey.ts`, `index.ts`
   - `src/engine/progression/review.ts`, `cards.ts`, `weeks.ts`, `index.ts`
   - `src/engine/insight/attributes.ts`
   - `src/engine/__tests__/planner.test.ts`, `journey.test.ts`, `progression.test.ts`, `weeklyReview.test.ts`,
     `insight.test.ts`

4. `feat(engine): add the streak contract, the 66-day commitment progress and the milestone celebration`
   - `src/engine/xp/contract.ts`, `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`
   - `src/engine/insight/commitment.ts`, `src/engine/insight/index.ts`
   - `src/engine/__tests__/contract.test.ts`, `commitment.test.ts`, `celebrations.test.ts`, `xp.test.ts`

5. `feat(data): read answers saved by the first questionnaire version`
   - `src/data/mappers/answersMapper.ts`
   - `src/data/__tests__/AnswersRepository.test.ts`, `OnboardingRepository.test.ts`, `ProfileRepository.test.ts`

6. `feat(data): store the commitment signature with migration 0007 and carry it in the backup`
   - corpo: "Also builds the week 1 item with the engine's plannedWeekItem, and updates the program and backup
     tests for the questionnaire v2 answers."
   - `src/data/migrations/0007_commitment.ts`, `src/data/migrations/index.ts`
   - `src/data/mappers/programMapper.ts`
   - `src/data/repositories/ProgramRepository.ts`, `src/data/repositories/SettingsRepository.ts`
   - `src/data/backup/schema.ts`, `src/data/backup/upgrade.ts`
   - `src/data/__tests__/ProgramRepository.test.ts`, `BackupRepository.test.ts`, `backupFixtures.ts`,
     `backupFormat.test.ts`, `migrations.test.ts`

7. `feat(ui): add a trailing slot to Pill, a down chevron and a CelebrationScreen overlay`
   - `src/ui/icons/ChevronIcons.tsx`, `src/ui/components/Pill.tsx`, `src/ui/components/CelebrationScreen.tsx`

8. `feat(ui): add HoldButton`
   - `src/ui/components/HoldButton.tsx`, `src/ui/index.ts`, `src/ui/tokens.ts`

9. `feat(app): switch the language during the onboarding and hint the answer limit per question`
   - `src/features/settings/useLanguagePreference.ts`, `src/features/onboarding/LanguageToggle.tsx`
   - `app/(onboarding)/welcome.tsx`, `app/(onboarding)/questions.tsx`
   - `src/features/onboarding/questionOptions.ts`, `src/features/onboarding/__tests__/questionHint.test.ts`

10. `feat(app): pass the health source to the planner and show the week-1 days on each plan card`
    - corpo: "The onboarding store also gets the start date field used by the journey summary."
    - `src/state/onboarding.ts`
    - `src/features/onboarding/healthInput.ts`, `src/features/onboarding/useOnboardingInputs.ts`,
      `src/features/review/loadReviewInput.ts`
    - `src/features/onboarding/WeekOneDays.tsx`, `src/features/onboarding/PlanQuestCard.tsx`,
      `app/(onboarding)/if-then.tsx`

11. `feat(app): show the new day and the new goal on the review card`
    - `src/features/review/useReviewText.ts`, `src/features/review/ReviewQuestCard.tsx`

12. `feat(app): pick Day 1 in a journey summary before saving the program`
    - corpo: "routeAfterOnboarding now always returns /contract; the reminders choice moves to
      routeAfterContract. The contract screen comes in a later commit."
    - `src/features/onboarding/useJourneySummary.ts`, `useConfirmOnboarding.ts`, `usePlanDraft.ts`,
      `StartDatePicker.tsx`, `WeekOneCard.tsx`, `JourneyAttributesCard.tsx`, `journeyDates.ts`
    - `src/features/onboarding/centeredOffset.ts`, `src/features/onboarding/__tests__/centeredOffset.test.ts`
    - `src/features/insight/attributeScale.ts`
    - `src/features/onboarding/afterOnboarding.ts`, `src/features/onboarding/__tests__/afterOnboarding.test.ts`
    - `app/(onboarding)/journey-summary.tsx`, `app/(onboarding)/plan-review.tsx`

13. `feat(app): show on Today when the program starts`
    - `src/features/today/useTodayQuests.ts`, `src/features/today/NotStartedNotice.tsx`, `app/(tabs)/today.tsx`

14. `feat(app): sign the streak contract and the 66-day commitment after the journey summary`
    - `src/features/onboarding/useContract.ts`, `ContractOptions.tsx`, `CommitmentPledgeCard.tsx`
    - `src/features/onboarding/entryRoute.ts`, `src/features/onboarding/__tests__/entryRoute.test.ts`
    - `src/features/onboarding/useOnboardingGate.ts`
    - `app/(onboarding)/contract.tsx`, `app/(onboarding)/_layout.tsx`

15. `feat(app): show the 66-day commitment at the top of Insight`
    - corpo: "useInsight now imports attributeScale instead of keeping its own copy."
    - `src/features/insight/CommitmentCard.tsx`, `src/features/insight/useInsight.ts`, `app/(tabs)/insight.tsx`

16. `feat(app): celebrate the streak contract milestone after the day and the level`
    - `src/features/celebrations/StreakMilestoneView.tsx`, `CelebrationHost.tsx`, `useCelebrationText.ts`,
      `marks.ts`
    - `src/features/celebrations/__tests__/marks.test.ts`, `src/features/celebrations/__tests__/celebrate.test.ts`

17. `feat(i18n): add the texts for the language toggle, questionnaire v2, journey summary and contract`
    - `src/i18n/pt-BR.ts`, `src/i18n/en.ts`
    - `src/i18n/__tests__/onboardingTexts.test.ts`, `src/i18n/__tests__/reviewTexts.test.ts`,
      `src/i18n/__tests__/notStartedTexts.test.ts`

18. `docs(docs): add the manual checks of the onboarding round to PENDING`
    - `docs/PENDING.md`

19. `docs(docs): update the screen inventory for the new end of the onboarding`
    - `docs/SCREENS.md`

20. `docs(claude): document LanguageToggle, HoldButton and the new Pill and CelebrationScreen props`
    - `AGENTS.md`

21. `docs(features): onboarding-language-toggle`
    - `docs/features/onboarding-language-toggle/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`,
      `review/review.md`)
22. `docs(features): questionnaire-v2`
    - `docs/features/questionnaire-v2/` (os mesmos quatro arquivos)
23. `docs(features): engine-baseline-frequency`
    - `docs/features/engine-baseline-frequency/` (os mesmos quatro arquivos)
24. `docs(features): journey-summary`
    - `docs/features/journey-summary/` (os mesmos quatro arquivos)
25. `docs(features): milestones`
    - `docs/features/milestones/` (os mesmos quatro arquivos)

Varredura dos cinco `docs/features/<slug>/`: nenhum token, senha ou dado de saúde real (busca por `token`,
`senha`, `password`, `secret`, `kg`, `bpm`; só apareceram tokens de design e as próprias notas de varredura).

Conferência de cobertura: a união das listas acima bate, caminho a caminho, com `git status --porcelain -uall`
(nenhum arquivo sobra e nenhum falta).

### `tsc` commit a commit

Medido numa cópia do `HEAD` em `/tmp`, aplicando os arquivos de cada commit em ordem e rodando `tsc --noEmit`
(o índice deste checkout não foi tocado). Erros acumulados depois de cada commit:

| depois do | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |
|-----------|---|---|---|---|---|---|---|---|---|----|----|----|----|----|----|----|----|
| erros     | 0 | 15 | 13 | 18 | 9 | 7 | 7 | 7 | 14 | 14 | 18 | 42 | 45 | 61 | 68 | 72 | 0 |

O `tsc` só fica limpo no commit 1 e do 17 em diante. Os erros intermediários têm duas causas, as duas vindas da
ordem de camadas:

- consumidor numa camada posterior: depois do 2, os testes de `src/data` e `useOnboardingInputs`/`loadReviewInput`
  ainda usam o formato antigo de respostas e sinais (resolvidos no 5, 6 e 10); depois do 4, `marks.ts`,
  `marks.test.ts` e `CelebrationHost.tsx` ainda não conhecem `streakMilestoneOn` (resolvidos no 16);
- chave de i18n: o `src/i18n/i18next.d.ts` tipa o `t()` pelo dicionário pt-BR, então cada tela nova acusa as chaves
  que só entram no commit 17.

Fora o `tsc`, o commit 12 deixa o app mandando para `/contract`, que só existe a partir do 14.

### Push e PR

- Depois de todos os commits aprovados, perguntar ao usuário se deve rodar `git push -u origin feat/onboarding-journey`
  (há remoto `origin`).
- Título de PR sugerido: `feat(app): onboarding with language toggle, questionnaire v2, journey summary and commitment contract`.

Commits realizados: _(o orquestrador preenche)_
