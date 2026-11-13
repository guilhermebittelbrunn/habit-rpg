# Handoff: milestones, fatia 2 (troca de fase e fim do ciclo)

Implementação do [`analyze/plan.md`](../analyze/plan.md), feita numa rodada autônoma do `/cycle`, sem perguntas ao
usuário. Nada foi commitado e nenhuma branch foi criada. O working tree tem também `quantity-progress`,
`art-today-states` e `art-character-identity` sem commit; as edições desta feature em arquivos que elas também
mudaram estão em blocos próprios (lista no fim).

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/types.ts` (compartilhado) | `PHASE_SCREENS`, `PhaseScreen`, `ActivePhase`, logo depois de `ProgramPhase` |
| engine | `src/engine/progression/phases.ts` (novo) | `programPhases`, `phaseTimeline`, `phaseScreenDue`, `phaseChangeCelebration` |
| engine | `src/engine/progression/index.ts` (compartilhado) | bloco de export de `./phases` |
| engine | `src/engine/xp/celebrations.ts` | caso `phase_change` em `CelebrationEvent` |
| engine | `src/engine/insight/cycle.ts` (novo), `insight/index.ts` | `cycleSummary` e tipos |
| engine | `src/engine/__tests__/phases.test.ts`, `cycle.test.ts` (novos), `celebrations.test.ts` | testes |
| data | `src/data/migrations/0009_phase_shown.ts` (novo), `migrations/index.ts` (compartilhado) | coluna `programs.phase_shown` |
| data | `src/data/mappers/programMapper.ts` | `phase_shown` na linha, `phaseShown` no `StoredProgram`, valor fora da lista vira `null` |
| data | `src/data/repositories/ProgramRepository.ts` | `getLatest` lê a coluna; `markPhaseShown` |
| data | `src/data/backup/schema.ts`, `upgrade.ts` (compartilhados) | coluna no formato 9; passo `8 → 9` |
| data | `src/data/__tests__/migrations.test.ts`, `ProgramRepository.test.ts`, `backupFormat.test.ts`, `BackupRepository.test.ts`, `backupFixtures.ts` | testes e fixture (os quatro de backup/migration são compartilhados) |
| ui | `src/ui/components/Screen.tsx` | prop `eyebrow` acima do título |
| ui | `src/ui/components/CelebrationScreen.tsx` | `loading` em `CelebrationAction` (desvio 1) |
| app | `src/features/milestones/` (novos): `phaseScene.ts`, `PhaseTimeline.tsx`, `showMilestoneScreen.ts`, `useMilestoneScreens.ts`, `useCycleEnd.ts`, `useMilestoneText.ts`, `CycleEndView.tsx`, `__tests__/showMilestoneScreen.test.ts` | casos de uso e telas |
| app | `src/features/celebrations/PhaseChangeView.tsx` (novo), `CelebrationHost.tsx`, `useCelebrationText.ts` | tela da fase na fila e o rótulo do modal |
| app | `src/features/insight/useInsight.ts`, `app/(tabs)/insight.tsx` | `InsightData.day` e o rótulo no `Screen` |
| app | `app/cycle-end.tsx` (novo), `app/_layout.tsx` | rota `/cycle-end` |
| app | `app/(tabs)/today.tsx` (compartilhado) | import, chamada de `useMilestoneScreens` e botão "Ver o resumo do ciclo" |
| i18n | `src/i18n/pt-BR.ts`, `en.ts` (compartilhados) | bloco `milestones`, `insight.dayLabel`, `insight.dayLabelAfter`, `today.cycleSummary` |
| docs | `docs/SCREENS.md`, `AGENTS.md` (compartilhados) | linhas de `Insight`, `PhaseChange`, `CycleEnd`, tabela de marcos, fluxo do backup; `eyebrow` no `Screen` |

## Regras do motor implementadas

| Regra | Constante | Teste |
|-------|-----------|-------|
| MP-R1, tela no Dia 22 e no Dia 45 | `FOUNDATION_LAST_DAY`, `BUILDING_LAST_DAY` (já existiam) | `phases.test.ts` › "abre a construção no Dia 22 e a consolidação no Dia 45", "o Dia 21 e o Dia 44 ainda não abrem a fase seguinte" |
| MP-R2, fundação sem tela | - | "não abre nada na fundação nem antes do Dia 1" |
| MP-R3, uma vez por programa | - | "tela já vista não volta"; `ProgramRepository.test.ts` › "programa novo nasce com phase_shown nulo" |
| MP-R4, fase pulada mostra só a atual | - | "primeira abertura no Dia 50 mostra só a consolidação", "depois do Dia 66 mostra só o fim do ciclo" |
| MP-R5, fim do ciclo depois do Dia 66 e sem revisão pendente | `PROGRAM_DAYS` | "Dia 66 ainda não abre o fim do ciclo", "fim do ciclo espera a revisão da semana 10" |
| MP-R6, fase no fim da fila | - | sem teste unitário: a fila acrescenta no fim e a Hoje só enfileira ao voltar da revisão. A verificar no `/test` (MP-T5) |
| MP-R7, linha das fases (21, 23, 22 dias) | derivada das três constantes | "as três fases têm 21, 23 e 22 dias…", "linha das fases no Dia 22, no Dia 44 e no Dia 66" |
| MP-R8, resumo do ciclo | `COMMITMENT_MIN_RATE` (0,7, ainda provisória) | `cycle.test.ts`: um teste por campo, "cumprido a 70% exato (7 de 10)", "pausada, removida, graduada e de primeira semana ficam fora", "sem compromisso assinado, commitment nulo" |
| MP-R9, rótulo do Insight | - | sem teste unitário (lógica de texto em `useMilestoneText.dayLabel`). A verificar no `/test` (MP-T6) |

O motor não lê relógio: `phaseScreenDue`, `phaseChangeCelebration` e `cycleSummary` recebem `today`. Data inválida
lança `INVALID_PROGRESS_INPUT` (testes "recusa hoje fora do formato" nos dois arquivos).

## Schema

- Migration nova `0009_phase_shown`: `ALTER TABLE programs ADD COLUMN phase_shown TEXT;`. Não transforma dado; os
  programas existentes ficam com `NULL`. Teste: "aplica a 0009 sobre um banco na versão 8 e mantém o programa com a
  fase vista em NULL".
- Efeito em quem já usa: se o programa já passou do Dia 22, a tela da fase atual abre uma vez na primeira abertura
  da Hoje com esta versão.
- Backup: formato 9 (`CURRENT_SCHEMA_VERSION` é a maior migration). O passo `8 → 9` põe `phase_shown: null`; valor
  fora de `building`/`consolidation`/`after` é recusado. Arquivo do formato 8 importa com `NULL`. A versão anterior
  recusa o arquivo 9 com `BACKUP_FROM_NEWER_APP` (regra que já existia, não testada de novo aqui).

## Códigos de erro

Nenhum código novo. `markPhaseShown` usa `DB_WRITE_FAILED`, que já tem chave nos dois idiomas. As chaves de texto
novas estão em pt-BR e en com a mesma árvore; o `pnpm typecheck` e o `src/i18n/__tests__/parity.test.ts` passam.

## Desvios em relação ao plano

1. **`loading` no `CelebrationAction`** (`CelebrationScreen.tsx`). O plano pedia o botão "Começar um ciclo novo" em
   `loading` pelo `isBusy` do `useRedoQuestionnaire`, mas a ação do `CelebrationScreen` não aceitava `loading`. Foi
   uma linha no tipo e uma na chamada do `Button`.
2. **`phaseScene.ts` devolve um tipo local** (`PhaseSceneArt`) em vez do `SceneArt` de `illustrations/scenes.ts`. O
   `SceneArt` nasceu numa das features `art-*` ainda sem commit; com o tipo local, o commit de app desta feature não
   depende dele. O formato é o mesmo (`source`, `focus`), então a `art-milestones` pode trocar sem mexer em quem
   chama.
3. **"Voltar para a Hoje" volta na pilha** (`router.back()`) quando há para onde voltar e só usa
   `router.replace("/today")` quando a rota foi aberta direto. O `/cycle-end` entra por `push` a partir da Hoje; o
   `replace` empilharia a Hoje por cima das abas.
4. **`phaseScreenDue` e `phaseChangeCelebration` validam o programa** (`validateProgram`), além da data. Mesma
   validação das outras funções do motor.
5. **`ProgramDay`** (dia e fase) fica em `useMilestoneText.ts` e é importado por `useInsight.ts`, em vez de ser
   declarado no hook do Insight.
6. **`docs/PENDING.md` não foi tocado.** O plano diz que quem copia MP-P1 e MP-P2 é o `/review`.

Nenhuma decisão do plano pareceu errada na implementação.

## Decisões em aberto e bloqueios

Sem bloqueio. As perguntas MP-Q1 a MP-Q9 do plano continuam abertas, com a opção adotada já implementada. A que mais
pesa para o usuário é a MP-Q1: o `CycleEnd` lista as quests "ainda em formação", mas o botão abre o questionário e
nada passa para o ciclo 2 (fatia 2c).

## Validação

- `pnpm gates` (Biome + `tsc --noEmit` + Vitest) com saída 0: "Checked 443 files… No fixes applied. Found 1 info"
  (o aviso `useIndexOf` em `src/engine/questionnaire/upgrade.ts`, arquivo que esta feature não toca);
  "Test Files 72 passed (72)", "Tests 1536 passed (1536)".
- Testes novos desta feature: 43 em `phases.test.ts` (20), `cycle.test.ts` (15) e `showMilestoneScreen.test.ts` (8),
  medidos com `pnpm exec vitest run --reporter=verbose` nesses três arquivos; mais 13 de dados (2 de migration, 5 do
  repositório, 4 de formato do backup, 2 do repositório de backup) e 1 em `celebrations.test.ts`.
- Smoke local (não é validação): `expo start --web --port 8092`, `agent-browser` em sessão própria. O app abriu na
  boas-vindas com o banco novo, e `/cycle-end` sem programa redirecionou para `/welcome`. Servidor e navegador
  encerrados no fim; a 8092 ficou livre.

## A verificar no `/test`

Nada abaixo foi medido nesta etapa. O roteiro é o MP-T1 a MP-T15 do plano; os pontos com mais risco:

- **MP-T1 / MP-T5, ordem na fila.** Programa no Dia 22 com a revisão da semana 3 pendente: confirmar a revisão,
  voltar à Hoje e ver graduação e nível antes da "Construção". O efeito do `useMilestoneScreens` depende de
  `reviewPending` mudar para `false` ao voltar.
- **MP-T2, não repetir.** Fechar a tela, recarregar `/` e conferir `programs.phase_shown = 'building'` e que a tela
  não volta. Em modo de desenvolvimento o React roda o efeito duas vezes; o `ref` e a marca gravada antes do
  `enqueue` deveriam segurar a segunda.
- **MP-T7 / MP-T8 / MP-T9, fim do ciclo.** Dia 67 com a revisão da semana 10 pendente: revisão primeiro; ao voltar,
  `/cycle-end` abre. Com "agora não", não abre nem aparece "Ver o resumo do ciclo". Depois de visto, o botão da Hoje
  reabre e recarregar `/` não reabre sozinho.
- **MP-T6, rótulo do Insight** nos Dias 0, 14, 22, 45 e 67.
- **MP-T11, guarda da rota**: `/cycle-end` no Dia 30 deve ir para `/today`.
- **MP-T14, iPhone SE em inglês**: a linha das fases a 375 pt (rótulos "CONSOLIDATION" numa fatia de 22/66 da
  largura podem cortar; o `numberOfLines={1}` corta com reticências) e o `CycleEnd` rolando até o botão.
- **MP-T15, leitor de tela**: a linha das fases lida como uma frase ("Fase 2 de 3, Construção: dia 1 de 23") e o
  modal com "Nova fase do programa".
- **Botão "Voltar para a Hoje"** com o `/cycle-end` aberto pela URL (sem pilha): deve cair na Hoje.

## Pendências manuais novas

MP-P1 (exportar backup antes de abrir a versão com a `0009`) e MP-P2 (conferir no iPhone a tela da fase com o
relógio real), com o texto da seção "Pendências manuais" do plano. O `/review` copia para `docs/PENDING.md`.

## Arquivos compartilhados com features sem commit

Todas as edições abaixo são blocos novos; nenhuma linha das outras features mudou.

| Arquivo | Outra feature | Bloco desta |
|---------|---------------|-------------|
| `src/engine/types.ts` | `quantity-progress` | três declarações depois de `ProgramPhase` |
| `src/engine/progression/index.ts` | `quantity-progress` | export de `./phases` (o Biome o ordenou depois de `./pending`) |
| `src/data/migrations/index.ts` | `quantity-progress` | import e item `migration0009`; depende da `0008` |
| `src/data/backup/schema.ts`, `upgrade.ts` | `quantity-progress` | coluna `phase_shown` em `programs`; passo `8` |
| `src/data/__tests__/migrations.test.ts`, `backupFormat.test.ts`, `BackupRepository.test.ts`, `backupFixtures.ts` | `quantity-progress` | dois, quatro e dois testes no fim dos blocos; `phase_shown` nas duas linhas de `programs` da fixture |
| `app/(tabs)/today.tsx` | `art-today-states` | import, chamada do hook e botão |
| `src/i18n/pt-BR.ts`, `en.ts` | as três | `today.cycleSummary`, `insight.dayLabel*`, bloco `milestones` depois de `contract` |
| `AGENTS.md`, `docs/SCREENS.md` | as três | `Screen` com `eyebrow`; linhas de `Insight`, `PhaseChange`, `CycleEnd`, marcos e fluxo do backup |

A `0009` e o passo `8 → 9` não podem ser commitados antes da `0008` da `quantity-progress`.
