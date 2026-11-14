# Revisão: milestones-next-cycle

Rodada autônoma do `/cycle`. Li o diff inteiro do working tree contra o `docs/review-checklist.md`, com o plano e o
handoff ao lado. Não rodei a suíte de testes nem subi o app; isso fica com o `/test`.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/6h0o1` |
| Regex | **inválida** (não segue `<project>/<type>/<title>`) |
| Proposta | `feat/milestones-next-cycle` (regex OK). O diff atravessa `engine`, `data`, `ui`, `app` e `i18n` numa feature só, então o `project` fica de fora |
| Base | `main` (`0d05e1a`) |
| Remoto | `origin` existe; a branch atual não está nele |
| Ação | Não renomeei: o `/cycle` não mexe em branch. Na aprovação, `git branch -m feat/milestones-next-cycle` basta, porque a branch não tem remoto nem commit de terceiro |

## Achados

| Sev. | Arquivo:linha | Problema | Ação |
|------|---------------|----------|------|
| 🟢 | `src/i18n/en.ts:1179` | `nextNote` dizia "the Day, the phase, … start again". "the Day" sozinho não diz nada em inglês; em pt-BR, "o Dia" remete ao "Dia N" | Corrigido para "the day count, the phase, the contract and the commitment start over" |
| 🟢 | `src/data/repositories/ProgramRepository.ts:48` | `INSERT_FULL_QUEST_STATE` repete o SQL do `INSERT_QUEST_STATE` de `ReviewRepository.ts:26` | Mantido. Compartilhar a constante mexe no `ReviewRepository`, fora da fatia |
| 🟢 | `specs/milestones.md:167` | A nota da auditoria diz "Nenhuma feature cuida da 2c agora", o que deixou de ser verdade com esta feature | Mantido. É o retrato da auditoria anterior a esta rodada; o `/spec --sync` do fim do ciclo atualiza |
| 🟢 | ordem dos commits | As chaves do i18n são tipadas (`src/i18n/i18next.d.ts:5`), então o commit `app` sozinho não passa no `tsc` até o commit `i18n` entrar | Aceito: é a ordem que `.claude/rules/git-commits.md` manda. A ponta da branch passa |

Nada bloqueante. Nenhum 🔴 nem 🟡.

## O que está conforme (✅)

- Motor puro: nenhum `Date.now()`, `new Date()` sem argumento, `Math.random()` ou `console` em
  `src/engine/progression/nextCycle.ts`, `insight/formed.ts`, `insight/cycle.ts` ou `xp/attributes.ts`.
- Toda regra NC-R1 a NC-R11 tem origem no plano (seção 4) e teste nomeado pela regra. Nenhum número novo: as
  constantes usadas (`DAYS_PER_WEEK`, `PROGRAM_DAYS`) já existiam.
- `nextCycle` valida a data e lança `invalidProgress("date")` (um `EngineError`) quando o Dia 1 não fica depois do
  Dia 66 anterior (`nextCycle.ts:56`).
- `shiftWeekDays` (`nextCycle.ts:38`) é uma bijeção sobre 0 a 6: `(d - shift) mod 7` reproduz o mesmo dia da semana
  com o início novo e não gera dia repetido.
- `cycleSummary` passou a usar `continuingQuests`, então a lista do `CycleEnd` e o botão saem da mesma função
  (NC-D1). A saída do resumo não mudou.
- `createNextCycle` (`ProgramRepository.ts:106`) grava `programs`, `quests_state` e `plan_weeks` numa transação,
  confere dentro dela que o programa que acabou ainda é o mais recente e usa placeholders. O `profile_id` vem da
  linha do programa anterior. `streak_contract`, `commitment_signed_at` e `phase_shown` nascem nulos.
- `listEarlierInProfile` (`CompletionRepository.ts:183`) filtra pelo mesmo perfil e por `id` menor. Como
  `loadProgramState` só lê as conclusões do programa atual, o Dia 1 do ciclo não conta conclusão duas vezes.
- Nenhuma migration nova ou editada, nenhum módulo nativo novo, nenhum SQL fora de `src/data`, nenhum hex solto.
- `app/cycle-end.tsx` continua rota fina: o hook `useStartNextCycle` faz o trabalho, com trava `busyRef`
  (`useStartNextCycle.ts:36`) e `isBusy` repassado ao botão. Os dois botões ficam desabilitados enquanto um deles
  grava (`CycleEndView.tsx`, `busy`).
- O `Button` aceita `accessibilityHint` opcional e o repassa ao `Pressable`, como o `HoldButton`. Sem efeito nos
  usos atuais (`rg` no `src/ui` e no `app`): a prop é nova e opcional.
- Textos novos em pt-BR e en com a mesma árvore; o `tsc` com chaves tipadas confirma a paridade estrutural.
- Comentários: só o de `carriedGoal` ("Lines → pages has no conversion…"), que explica uma regra. Nenhum aponta para
  o fluxo de agents.
- Corte mínimo da spec `milestones` (fatia 2, item 2): o resumo agora leva as quests em formação para o ciclo
  seguinte. Os desvios em relação à spec (Dia 1 no dia do toque, meta partindo da atingida) estão no plano como
  regras provisórias com pergunta.

## Correções aplicadas

- `src/i18n/en.ts:1179`: `nextNote` passa a dizer "the day count, the phase, the contract and the commitment start
  over".

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `NextCycle` (`src/engine/types.ts`) | `nextCycle.ts`, `ProgramRepository.createNextCycle` |
| `continuingQuests` | `nextCycle`, `cycleSummary` (lista do `CycleEnd`) |
| `formedHabits` | `cycleSummary` (só o programa que acabou, sem mudança visível) e `useProfileOverview` (agora com `getGraduatedQuests`, todos os programas e todos os perfis, NC-D13) |
| `cycleDay1Attributes` / `loadDay1Attributes` | `useInsight` (radar e projeção do Dia 66), `celebrateCompletion` e `celebrateReview` (celebração de atributo). No primeiro programa de um perfil a lista de conclusões anteriores sai vazia e o resultado é o mesmo de antes |
| `ButtonProps.accessibilityHint` | Só o "Refazer o questionário antes" do `CycleEndView` |
| `useCycleEnd` (estado `review_pending`) | `app/cycle-end.tsx`. A Hoje abre o `/cycle-end` pelo `useMilestoneScreens` (que já espera a revisão) e pelo botão "Ver o resumo do ciclo" (`app/(tabs)/today.tsx:232`); com revisão pendente, a rota volta para a Hoje, que abre a revisão |
| `ProgramQuest.startDate` antes do início do programa | `questWeekNumber` (versão mínima, rampa, lembrete diário), `questWeekGoals` (histórico), `rescueQuests`/`rescueStartsOn`, backup. Conferido por leitura: o resgate só olha ocorrências do programa novo, e o histórico pula as semanas sem `weekInForce` |

## Verificar no `/test`

O handoff já traz NC-T1 a NC-T14 com repro. Por leitura confirmei a lógica de NC-T1 (rótulos e botões do
`CycleEndView`), NC-T7 (o botão secundário chama `useRedoQuestionnaire.start`, que não cria programa), NC-T8 (sem
quest em formação, `canCarry` é falso e só o questionário aparece) e NC-T9 (`review_pending` redireciona). Mesmo
assim, nenhum desses foi medido no app. Por prioridade de risco:

1. **NC-T2 e NC-T6**: toque, gravação e ida ao `/contract`; toque duplo cria um programa só. Repro: Dia 67 com a
   revisão da semana 10 feita (relógio por `hrpgClockOffsetMs`), tocar duas vezes rápido "Começar o próximo ciclo" e
   conferir `SELECT COUNT(*) FROM programs`, as linhas novas de `quests_state` (com `start_date` antigo) e
   `plan_weeks` (semana 1).
2. **NC-T3 e NC-T11**: no Dia 1 do ciclo novo, a Hoje pede a meta atingida sem selo de versão mínima e sem tela de
   fase; a revisão da semana 1 sobe a meta. Repro: depois do NC-T2, abrir a Hoje; avançar o relógio 7 dias, marcar
   100% pelo console e revisar.
3. **NC-T5**: o radar do Dia 1 do ciclo novo no Insight é igual ao do fim do ciclo anterior, nível e XP iguais, e o
   formado do ciclo anterior aparece no Perfil. Repro: anotar o radar no Dia 67 antes do toque e comparar depois.
4. **NC-T12**: falha no meio desfaz tudo e mostra `errors.DB_WRITE_FAILED`. A reversão está provada só no adapter em
   memória; no OPFS, não. Repro: trigger `nc_fail` em `plan_weeks` pelo console antes do toque.
5. **NC-T4, NC-T10, NC-T13, NC-T14**: mesmos dias da semana, `/cycle-end` pela URL no Dia 1 novo volta à Hoje, backup
   de ida e volta, e iPhone SE em inglês com "Start the next cycle" cabendo no botão e a nota nova (`nextNote`, texto
   corrigido nesta revisão) visível ao rolar.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Dois `createNextCycle` em paralelo na mesma conexão | Fora de escopo: o adapter em memória recusa transação aninhada; a proteção é a trava do hook mais a conferência na transação, provada em sequência (desvio 4 do handoff) |
| `useStartNextCycle` e `useCycleEnd` (`review_pending`) sem teste unitário | Fora de escopo: telas e hooks não têm teste unitário na v1; o `/test` cobre (NC-T2, NC-T9) |
| Fixtures `life-reset-run-1/2` | Fechada: nenhuma regra existente mudou de propósito; `cycleSummary` mantém a saída |

## Decisões em aberto

- **Nome da branch**: renomear `guilhermebittelbrunn/6h0o1` para `feat/milestones-next-cycle` antes do primeiro
  commit. Recomendação: `git branch -m feat/milestones-next-cycle`.
- **Índice já preparado**: os seis `git mv` de `specs/<id>.md` para `docs/features/<id>/spec.md` estão no índice e
  entrariam em silêncio no primeiro commit. Recomendação: antes do commit 1, tirar só esses doze caminhos do índice
  (`git restore --staged`) e prepará-los de novo no commit `docs(specs)`. Os arquivos ficam no disco.
- Perguntas NC-Q1 a NC-Q11 do plano seguem abertas na opção adotada; a NC-Q7 pede decisão do usuário.

## Gates

Medidos nesta rodada, depois da correção:

- `pnpm check`: 458 arquivos, nenhum erro; 1 info já existente em `src/engine/questionnaire/upgrade.ts`
  (`useIndexOf`), fora desta fatia.
- `pnpm typecheck`: sem erro.
- `pnpm test`: não rodado (é do `/test`).

## Plano de commits

Ordem: engine, data, ui, app, i18n, docs, specs, features. Antes do commit 1, `git diff --cached --stat` precisa
sair vazio (ver "Decisões em aberto").

1. `feat(engine): build the next cycle from the quests still in formation`
   - `src/engine/types.ts`
   - `src/engine/progression/nextCycle.ts`
   - `src/engine/progression/index.ts`
   - `src/engine/insight/cycle.ts`
   - `src/engine/__tests__/nextCycle.test.ts`
   - `src/engine/__tests__/reminders.test.ts`
2. `feat(engine): list formed habits across programs`
   - `src/engine/insight/formed.ts`
   - `src/engine/__tests__/insight.test.ts`
3. `feat(engine): start a cycle from the attributes of the earlier cycles`
   - `src/engine/xp/attributes.ts`
   - `src/engine/xp/index.ts`
   - `src/engine/__tests__/xp.test.ts`
4. `feat(data): save the next cycle and list graduated quests of every program`
   - `src/data/repositories/ProgramRepository.ts`
   - `src/data/__tests__/ProgramRepository.test.ts`
   - `src/data/__tests__/BackupRepository.test.ts`
5. `feat(data): list completions of earlier programs in the same profile`
   - `src/data/repositories/CompletionRepository.ts`
   - `src/data/__tests__/CompletionRepository.test.ts`
6. `feat(ui): accept an accessibility hint on Button`
   - `src/ui/components/Button.tsx`
7. `feat(app): start the next cycle from the cycle end screen`
   - `app/cycle-end.tsx`
   - `src/features/milestones/useStartNextCycle.ts`
   - `src/features/milestones/useCycleEnd.ts`
   - `src/features/milestones/CycleEndView.tsx`
   - `src/features/milestones/useMilestoneText.ts`
8. `feat(app): carry attributes and formed habits across cycles`
   - `src/features/app/loadDay1Attributes.ts`
   - `src/features/insight/useInsight.ts`
   - `src/features/celebrations/celebrateCompletion.ts`
   - `src/features/celebrations/celebrateReview.ts`
   - `src/features/profile/useProfileOverview.ts`
9. `feat(i18n): add the next cycle texts to the cycle end`
   - `src/i18n/pt-BR.ts`
   - `src/i18n/en.ts`
10. `docs(docs): document the next cycle flow and its manual checks`
    - `docs/SCREENS.md`
    - `docs/PENDING.md`
11. `docs(specs): reconcile the backlog after PR #5 and archive delivered specs`
    - `specs/BACKLOG.md`
    - `specs/milestones.md`
    - `specs/native-healthkit.md`
    - `specs/rules-engine.md`
    - `specs/screen-time-blocker.md`
    - renomeações, com as edições do working tree: `specs/app-icon-splash.md` → `docs/features/app-icon-splash/spec.md`,
      `specs/art-character-identity.md` → `docs/features/art-character-identity/spec.md`, `specs/art-milestones.md` →
      `docs/features/art-milestones/spec.md`, `specs/art-today-states.md` → `docs/features/art-today-states/spec.md`,
      `specs/engine-baseline-frequency.md` → `docs/features/engine-baseline-frequency/spec.md`,
      `specs/quantity-progress.md` → `docs/features/quantity-progress/spec.md`
12. `docs(features): milestones-next-cycle`
    - `docs/features/milestones-next-cycle/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`,
      `review/review.md` e o que o `/test` acrescentar). Varri por dado sensível: só datas e números fictícios de
      teste, nenhum token nem dado de saúde real.

Título de PR sugerido: `feat(app): start the next cycle with the quests still in formation`.

Commits realizados: _(o orquestrador preenche)_
