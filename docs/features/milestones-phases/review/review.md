# Revisão: milestones, fatia 2 (troca de fase e fim do ciclo)

Escopo: só o que é da `milestones-phases`, pela lista de arquivos do `develop/handoff.md`. Nos arquivos que ela divide
com `quantity-progress`, `art-today-states` e `art-character-identity`, revisei só os blocos desta feature. Rodada
autônoma do `/cycle`: nenhuma pergunta ao usuário, nenhuma branch criada ou renomeada, nenhum commit.

## Branch

- Atual: `guilhermebittelbrunn/cycle-command-v2`, sobre `3f0689d` (igual ao `origin/main`). Não passa no regex do
  `.claude/rules/git-commits.md`.
- Nome proposto para esta feature, se ela subir sozinha: `feat/milestones-phases` (diff de várias camadas, sem
  `project`). Passa no regex. O nome da rodada inteira fica com o orquestrador, que junta as quatro features.
- O índice não está vazio: `git diff --cached --stat` mostra três renomeações de spec para `docs/features/*/spec.md`
  (`journey-summary`, `onboarding-language-toggle`, `questionnaire-v2`). Nenhuma é desta feature; o orquestrador
  decide a qual commit elas vão antes do primeiro `git commit`.

## Revisão — milestones-phases

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `src/features/milestones/useMilestoneScreens.ts:41-50` (versão do `/develop`) — o `ref` `running` descartava a
  execução do efeito que chegasse com uma leitura em andamento, sem repetir depois. Se `reviewPending`, `today` ou
  `mustReview` mudassem no meio da leitura (a revisão confirmada, a virada do dia), a mudança só seria conferida na
  próxima troca de dependência, e o fim do ciclo ou a fase podiam não abrir. **Corrigido**: as leituras agora entram
  numa fila (`pending.current.then(check, check)`, linhas 41-48). Cada uma espera a anterior gravar a marca em
  `programs.phase_shown`, então duas execuções não mostram a mesma tela, e nenhuma mudança se perde. O efeito duplo do
  React em modo de desenvolvimento cai no mesmo caminho: a segunda leitura encontra a marca e devolve `null`. Uma
  falha do `router.push` também não trava a fila, porque o `then` recebe `check` nos dois ramos.
- `src/i18n/pt-BR.ts:1150` e `src/i18n/en.ts:1150` — a nota do `CycleEnd` dizia que "XP, nível, atributos e hábitos
  formados continuam". O código não faz isso para os dois últimos: o Perfil lê os formados só do programa mais recente
  (`formedHabits(quests)` em `src/features/profile/useProfileOverview.ts:48`) e os atributos partem do `day1Attributes`
  do perfil mais recente (`src/features/insight/useInsight.ts:55`), que o questionário novo substitui. O XP é a soma do
  `xp_ledger` inteiro (`XpRepository.total`) e nenhuma rotina apaga essa tabela ao criar programa, então XP e nível
  continuam de fato. **Corrigido**: "O ciclo novo começa pelo questionário. Seu XP e seu nível continuam." / "The new
  cycle starts with the questionnaire. Your XP and level carry over." O PRODUCT-SPEC § Ciclo seguinte continua
  prometendo os quatro; a diferença vai para as decisões em aberto.
- Corte mínimo da spec (`specs/milestones.md`, fatia 2, segundo item) **não foi cumprido por inteiro**. O `CycleEnd`
  mostra nível, conclusões, formados e o compromisso com a porcentagem (`CycleEndView.tsx:56-61`), mas:
  - a lista é de quests "ainda em formação" (`CycleEndView.tsx:62-71`); nada passa para o ciclo seguinte, porque o
    questionário monta o plano novo do zero;
  - há uma saída só, "Começar um ciclo novo", que abre o questionário (`CycleEndView.tsx:41`,
    `useRedoQuestionnaire.ts:42-48`). Não existe "começar o ciclo 2" separado de "refazer o questionário".

  O desvio está declarado no plano (MP-D1, MP-Q1) e a tela não promete o que não faz: o rótulo é "Ainda em formação",
  não "Vão para o ciclo 2". Mesmo assim, o sinal de pronto "lista as quests não graduadas que seguem para o ciclo 2"
  continua aberto. A spec precisa ficar `in-progress` até a fatia 2c sair; o `/spec --sync` não deve marcar o segundo
  item como entregue.

### 🟢 Sugestão / nit

- `src/features/milestones/useCycleEnd.ts:24` — a guarda da rota só confere `today <= endDate`. Aberto pela URL no Dia
  67 com a revisão da semana 10 pendente, o `/cycle-end` mostra números que a revisão ainda pode mudar (uma graduação
  move "Formados" e "Ainda em formação"). Pela Hoje isso não acontece: o botão some com a revisão pendente
  (`today.tsx`, ramo `programFinished`) e o hook espera a revisão. Como no iPhone a entrada é sempre pela Hoje, deixei
  como está.
- `CycleEnd` aberto no Dia 66 ou depois mostra o `CommitmentCard` em modo "finished", que já existia; nada novo aqui.
- Os testes do motor levam ids do plano no nome (`phases.test.ts:30`, "tela da troca de fase (MP-R1)"). Segue o
  precedente da fatia 1 em `main` (`contract.test.ts:12`, "(MS-R1)"); não mexi.

### ✅ OK

- Motor puro: `src/engine/progression/phases.ts` e `src/engine/insight/cycle.ts` recebem `today` e não leem relógio,
  aleatório nem I/O. Ordem determinística (`inProgress` na ordem de `quests`; `formed` usa `formedHabits`, estável).
- Regras com origem: Dias 22 e 45 vêm do PRODUCT-SPEC § Fases › Troca de fase visível, com `FOUNDATION_LAST_DAY` (21)
  e `BUILDING_LAST_DAY` (44) já existentes; linha das fases derivada das duas constantes e de `PROGRAM_DAYS`; o fim do
  ciclo "depois do Dia 66" e as fases puladas que não acumulam são decisões MP-D3/MP-D4 com pergunta. Nenhuma
  constante nova; o compromisso continua usando `COMMITMENT_MIN_RATE = 0.7`, provisória.
- `phaseScreenDue` (`phases.ts:70-78`): fundação e Dia ≤ 0 devolvem `null` (porque `programPhase` devolve
  `foundation`), `after` espera `reviewPending`, a comparação por posição em `PHASE_SCREENS` cobre a marca posterior.
  Os textos do corpo batem com o motor: sugestão só na construção e no máximo `MAX_NEW_QUESTS` por programa
  (`review.ts:159-163`).
- Migration `0009_phase_shown.ts` é arquivo novo, só `ALTER TABLE … ADD COLUMN`, sem transformar dado. A `0007`
  commitada não foi tocada. O número 9 depende da `0008` da `quantity-progress`, ainda sem commit.
- Backup 8 → 9: coluna validada por `oneOf PHASE_SCREENS` (`schema.ts:144`), passo `8` põe `phase_shown: null`
  (`upgrade.ts:17-22`), `CURRENT_SCHEMA_VERSION` sobe sozinho. O mapper troca valor fora da lista por `null`
  (`programMapper.ts:98-100`). `markPhaseShown` usa placeholder e converte falha em `DB_WRITE_FAILED`.
- `dueMilestoneScreen` grava a marca antes de devolver a tela e engole falha (`showMilestoneScreen.ts:24-43`):
  perde a tela em vez de repetir, como as outras celebrações.
- `CelebrationEvent` ganhou `phase_change`, e os dois consumidores que caíam em `graduation` tratam o caso novo
  (`CelebrationHost.tsx:55-56`, `useCelebrationText.ts:74`). `markCelebrations` ignora o evento, com teste.
- `Screen.eyebrow` é opcional; os outros 13 usos de `<Screen`, sem a prop, ficam com o mesmo espaçamento (`marginBottom`
  passou do título para o `View` que o envolve). `CelebrationAction.loading` é opcional.
- i18n: chaves novas nos dois idiomas, mesma árvore; números vêm das constantes. Nenhum `errors.<CODE>` novo.
- Telas: rota `app/cycle-end.tsx` fina, com carregando, erro, sem programa e não terminado; toque repetido no "Começar
  um ciclo novo" bloqueado pelo `busyRef` do `useRedoQuestionnaire` e pelo `disabled`. Nenhum módulo nativo novo.

### 👁 Verificar no `/test`

Ambiente sugerido: `CI=1 pnpm web` na 8081, relógio por init script (`hrpgClockOffsetMs` no `localStorage`, como nos
`/test` da `today-visual` e da `milestones`) ou `programs.start_date` recuado pelo console para cair no Dia N
(`start_date = hoje - (N - 1)` dias). Viewports 390 × 844 e 375 × 667, pt-BR e en.

1. **Fila depois da revisão (MP-T1, MP-T5).** Dia 22 com a revisão da semana 3 pendente e uma quest que gradua nela.
   Esperado: a Hoje leva à revisão; ao confirmar e voltar, graduação (e nível, se subir) primeiro e "Construção" por
   último, uma vez. Depende de `reviewPending` virar `false` na volta.
2. **Não repete, inclusive em dev (MP-T2).** Fechar a tela, recarregar `/`, trocar de aba e voltar. Esperado: não
   reabre; `SELECT phase_shown FROM programs` dá `building`. Contar quantas vezes o modal aparece no primeiro carregamento
   com o React em modo de desenvolvimento (efeito duplo): uma só.
3. **Mudança no meio da leitura (correção desta revisão).** Dia 67 com a revisão da semana 10 adiada ("agora não"),
   depois abrir a revisão pelo lembrete e confirmar. Esperado: ao voltar, `/cycle-end` abre uma vez; recarregar `/`
   não reabre.
4. **Fase pulada e consolidação (MP-T3, MP-T4).** `phase_shown` nulo e Dia 50: só "Consolidação", "Dia 50 · fase 3 de
   3", botão "Seguir para o Dia 50".
5. **Rótulo do Insight (MP-T6).** Dias 0, 14, 22, 45 e 67: sem rótulo; "Dia 14 de 66 · Fundação"; "· Construção";
   "· Consolidação"; "Ciclo completo". Em en, "Day 14 of 66 · Foundation" numa linha a 375.
6. **Fim do ciclo (MP-T7 a MP-T9).** Dia 67: revisão primeiro, `/cycle-end` depois. Com "agora não", nem abre nem
   aparece "Ver o resumo do ciclo". Depois de visto, o botão da Hoje reabre. Conferir a nota nova: "Seu XP e seu nível
   continuam." / "Your XP and level carry over."
7. **Guarda da rota e "Voltar para a Hoje" (MP-T11).** `/cycle-end` pela URL no Dia 30 vai para `/today`; no Dia 67
   aberto pela URL (sem pilha), "Voltar para a Hoje" cai na Hoje.
8. **iPhone SE em inglês (MP-T14).** A 375, os rótulos da linha das fases ("FOUNDATION", "BUILDING",
   "CONSOLIDATION") cabem ou cortam com reticências; o `CycleEnd` rola até o botão.
9. **Leitor de tela (MP-T15).** A linha das fases é lida como uma frase ("Fase 2 de 3, Construção: dia 1 de 23") e o
   modal tem o rótulo "Nova fase do programa".
10. **Backup (MP-T13).** Exportar com `phase_shown = 'consolidation'` e importar: a coluna volta e nenhuma tela reabre.
    Importar um arquivo do formato 8: chega com `NULL`.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/milestones/useMilestoneScreens.ts` | O `ref` que descartava a execução concorrente virou uma fila de leituras; nenhuma mudança de dependência se perde e a marca continua impedindo tela dupla |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `milestones.cycleEnd.startNote` fala só de XP e nível, o que o app de fato mantém no ciclo novo |
| `docs/PENDING.md` | MP-P1 (backup antes da `0009`) e MP-P2 (tela da fase no iPhone com o relógio real) no fim de "Aberto" |

## Raio de impacto

| Símbolo | Quem usa | Efeito |
|---------|----------|--------|
| `Screen` (`eyebrow`) | 14 usos em `app/` e `src/features` | Prop opcional. Sem ela, o título fica dentro de um `View` com o mesmo `marginBottom`; só o Insight passa a prop |
| `CelebrationScreen` / `CelebrationAction` (`loading`) | `DayCompleteView`, `LevelUpView`, `GraduationView`, `StreakMilestoneView`, `PhaseChangeView`, `CycleEndView`, `app/(onboarding)/welcome.tsx`, `app/review/index.tsx` | Campo opcional; só o `CycleEndView` usa |
| `CelebrationEvent` / `CelebrationHost` | `CelebrationHost`, `useCelebrationText`, `markCelebrations`, `celebrateCompletion`, `celebrateReview`, fila `src/state/celebrations.ts` | Caso novo tratado nos dois pontos que caíam em `graduation`; o resto só repassa eventos |
| `programMapper` / `ProgramRepository.getLatest` (`phaseShown`) | Todos os leitores de programa via `loadProgramState` (Hoje, Insight, Perfil, revisão, celebrações, contrato) | Campo a mais em `StoredProgram`; o `SELECT` nomeado inclui `phase_shown`. Exige a `0009` aplicada, o que o boot garante |
| Backup formato 9 | `BackupRepository` export/import, `validate.ts` | Formato 8 importa com `NULL`; a versão anterior recusa o 9 com `BACKUP_FROM_NEWER_APP` |
| `InsightData.day` | `app/(tabs)/insight.tsx` | Campo novo, um consumidor |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `useMilestoneScreens` não tem teste unitário (hook com `router` e fila); a ordem da fila e a fila de leituras dependem do `/test` | Aberta, coberta pelos itens 1 a 3 do "Verificar no `/test`". Telas e hooks não têm teste unitário na v1 |
| `useMilestoneText.dayLabel` (Dia ≤ 0, 1 a 66, depois) sem teste | Aberta, coberta pelo item 5. `programDayNumber` e `programPhase` já têm teste no motor |
| Regras do motor desta fatia (MP-R1 a MP-R5, MP-R7, MP-R8) | Fechada: `phases.test.ts` e `cycle.test.ts` têm um teste nomeado por regra, com limites (Dias 21/22, 44/45, 66/67, 70% exato) |
| Fixtures de referência `life-reset-run-1/2` | Fora de escopo: ainda não existem, e esta fatia não muda plano nem XP |

## Decisões em aberto

1. **MP-Q1, passagem das quests para o ciclo 2.** O corte da spec pede "lista as quests que seguem para o ciclo
   seguinte e oferece começar o ciclo 2 ou refazer o questionário"; esta fatia entrega a lista como "ainda em
   formação" e só o caminho do questionário. Recomendação: aceitar a entrega parcial, manter a spec `in-progress` e
   abrir a fatia 2c depois de responder as perguntas da seção 11 do plano. Nenhum programa chega ao Dia 66 antes de
   meados de janeiro de 2027.
2. **"Ciclo seguinte" no PRODUCT-SPEC contra o código.** O § Fases › Ciclo seguinte diz que atributos e hábitos
   formados continuam; hoje o Perfil e o Insight leem só o programa mais recente. Troquei a nota da tela para não
   prometer o que o app não faz. Recomendação: levar a continuidade de formados e atributos para a fatia 2c e devolver
   a frase completa quando ela sair.
3. **MP-Q2 a MP-Q9 do plano** continuam abertas, com a opção adotada já implementada. A mais visível é a MP-Q2: o
   `CycleEnd` abre depois do Dia 66, e não no Dia 66 como o texto da spec diz.
4. **Ordem de commit.** A `0009` e o passo de backup `8 → 9` só valem com a `0008` da `quantity-progress`. Os commits de
   dados desta feature vêm depois dos dela, ou no mesmo commit, já que os arquivos compartilhados entram inteiros.

## Gates

Medidos nesta revisão, depois das correções:

- `pnpm check`: saída 0. "Checked 443 files… No fixes applied. Found 1 info" (o aviso `useIndexOf` em
  `src/engine/questionnaire/upgrade.ts`, fora desta feature).
- `pnpm typecheck`: saída 0.
- Testes: não rodei. As correções foram num hook de app e em valores de i18n (nenhuma chave nova ou removida), sem
  tocar motor nem dados. A suíte é do `/test`.

## Rodada 2 (volta do /test)

Feita junto com a rodada 2 da `art-milestones`, numa rodada autônoma do `/cycle`.

| Achado do `/test` | Decisão | Mudança |
|-------------------|---------|---------|
| A1. Rótulo do Insight sem caixa alta | Corrigido. O `eyebrow` do `Screen` passa a usar `textTransform: "uppercase"`, como o do `CelebrationScreen` (`CelebrationScreen.tsx:190`) e o artboard `Insight.dc.html:34` | `src/ui/components/Screen.tsx:38` (estilo no `AppText` do rótulo) e `:83` (`eyebrow` no `StyleSheet`) |

- Raio de impacto: o único consumidor da prop `eyebrow` do `Screen` é `app/(tabs)/insight.tsx:42`. As boas-vindas e a
  revisão semanal usam o `eyebrow` do `CelebrationScreen`, que já estava em caixa alta.
- A linha nova entra no commit 4 do plano abaixo (`feat(ui)`), que já leva o `Screen.tsx`, sem commit à parte.
- Gates: `pnpm typecheck` com saída 0; `biome check` no arquivo sem achados. O `pnpm check` completo está na rodada 2
  da `art-milestones`.
- Reteste no `/test`: aba Insight, qualquer dia de 1 a 67, 390 × 844 e 375 × 667, pt-BR e en. Esperado: "DIA 14 DE 66
  · FUNDAÇÃO" / "DAY 14 OF 66 · FOUNDATION" em caixa alta, numa linha a 375, com a mesma cor, fonte e tamanho de antes.

## Plano de commits (só desta feature)

Arquivos marcados com (c) são compartilhados com outra feature sem commit e entram inteiros; o orquestrador junta os
commits da camada ou põe o da outra feature antes.

1. `feat(engine): show the phase screens on Day 22 and Day 45`
   - `src/engine/types.ts` (c, `quantity-progress`)
   - `src/engine/progression/phases.ts`
   - `src/engine/progression/index.ts` (c, `quantity-progress`)
   - `src/engine/xp/celebrations.ts`
   - `src/engine/__tests__/phases.test.ts`
   - `src/engine/__tests__/celebrations.test.ts`
2. `feat(engine): summarize the cycle after Day 66`
   - `src/engine/insight/cycle.ts`
   - `src/engine/insight/index.ts`
   - `src/engine/__tests__/cycle.test.ts`
3. `feat(data): record the phase screen already shown`
   - `src/data/migrations/0009_phase_shown.ts`
   - `src/data/migrations/index.ts` (c, `quantity-progress`; depende da `0008`)
   - `src/data/mappers/programMapper.ts`
   - `src/data/repositories/ProgramRepository.ts`
   - `src/data/backup/schema.ts` (c, `quantity-progress`)
   - `src/data/backup/upgrade.ts` (c, `quantity-progress`)
   - `src/data/__tests__/ProgramRepository.test.ts`
   - `src/data/__tests__/migrations.test.ts` (c, `quantity-progress`)
   - `src/data/__tests__/backupFormat.test.ts` (c, `quantity-progress`)
   - `src/data/__tests__/BackupRepository.test.ts` (c, `quantity-progress`)
   - `src/data/__tests__/backupFixtures.ts` (c, `quantity-progress`)
4. `feat(ui): add an eyebrow above the screen title and a loading celebration action`
   - `src/ui/components/Screen.tsx`
   - `src/ui/components/CelebrationScreen.tsx`
5. `feat(app): open the phase change screen from Today`
   - `src/features/milestones/phaseScene.ts`
   - `src/features/milestones/PhaseTimeline.tsx`
   - `src/features/milestones/showMilestoneScreen.ts`
   - `src/features/milestones/useMilestoneScreens.ts`
   - `src/features/milestones/useMilestoneText.ts`
   - `src/features/milestones/__tests__/showMilestoneScreen.test.ts`
   - `src/features/celebrations/PhaseChangeView.tsx`
   - `src/features/celebrations/CelebrationHost.tsx`
   - `src/features/celebrations/useCelebrationText.ts`
   - `app/(tabs)/today.tsx` (c, `art-today-states`)
6. `feat(app): add the end of cycle screen`
   - `app/cycle-end.tsx`
   - `app/_layout.tsx`
   - `src/features/milestones/CycleEndView.tsx`
   - `src/features/milestones/useCycleEnd.ts`
7. `feat(app): show the program day and phase in the Insight`
   - `src/features/insight/useInsight.ts`
   - `app/(tabs)/insight.tsx`
8. `feat(i18n): phase change, end of cycle and Insight day label`
   - `src/i18n/pt-BR.ts` (c, as três)
   - `src/i18n/en.ts` (c, as três)
9. `docs(docs): document the phase screens and the end of cycle`
   - `docs/SCREENS.md` (c, as três)
   - `AGENTS.md` (c, as três; pelo padrão do repo seria `docs(claude)`, o orquestrador decide se separa)
   - `docs/PENDING.md` (c, as três)
10. `docs(features): milestones-phases`
    - `docs/features/milestones-phases/` (plano, handoff, esta revisão, `STATE.md`; sem dado sensível, só datas e
      valores fictícios de teste)

Commits realizados: _(preenchido pelo orquestrador)_
