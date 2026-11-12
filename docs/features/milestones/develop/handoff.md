# Handoff: milestones, fatia 1 (contrato, compromisso, marco do contrato)

Só a fatia 1 do plano. Fases, Dia 66 e ciclo 2 (fatia 2) ficaram de fora. Nada foi commitado e o índice do git não
foi tocado (os 9 renames continuam como estavam).

## Pré-condição (§10.0 do plano), conferida antes de começar

| Ponto | O que achei |
|-------|-------------|
| Chamada de `routeAfterOnboarding` | Só em `app/(onboarding)/journey-summary.tsx:42`, com `getNotificationScheduler()`. O ajuste foi lá, não em `plan-review.tsx` |
| Próxima migration | `ls src/data/migrations` termina na `0006_skips.ts`. A nova é a 0007 |
| `afterOnboarding.ts`, `entryRoute.ts`, `useOnboardingGate.ts` | Sem mudança das features anteriores (fora do `git status`) |
| `app/(tabs)/insight.tsx` | Sem mudança anterior |
| Quem monta `CelebrationMarks` | `grep -rn dayCompleteOn src`: `features/celebrations/marks.ts`, `engine/xp/celebrations.ts` e os testes `engine/__tests__/celebrations.test.ts`, `features/celebrations/__tests__/{marks,celebrate}.test.ts`. Todos atualizados |

## Blueprint → arquivos

| Camada | Arquivos |
|--------|----------|
| engine | `src/engine/constants.ts` (`COMMITMENT_MIN_RATE`), `src/engine/types.ts` (`ContractOption`, `CommitmentProgress`), `src/engine/xp/contract.ts` (novo), `src/engine/xp/celebrations.ts`, `src/engine/xp/index.ts`, `src/engine/insight/commitment.ts` (novo), `src/engine/insight/index.ts`; testes `contract.test.ts` e `commitment.test.ts` (novos), `celebrations.test.ts`, `xp.test.ts` |
| data | `src/data/migrations/0007_commitment.ts` (novo), `migrations/index.ts`, `mappers/programMapper.ts`, `repositories/ProgramRepository.ts` (`signContract`), `repositories/SettingsRepository.ts` (`streakMilestoneShownOn`), `backup/schema.ts`, `backup/upgrade.ts` (passo 6 → 7); testes `migrations.test.ts`, `ProgramRepository.test.ts`, `backupFormat.test.ts`, `BackupRepository.test.ts`, fixture `backupFixtures.ts` |
| health | nada |
| ui | `src/ui/tokens.ts` (`SIGN_HOLD_MS`, `HOLD_BUTTON_TRACK_OPACITY`), `src/ui/components/HoldButton.tsx` (novo), `src/ui/index.ts` |
| app / features | `app/(onboarding)/contract.tsx` (novo), `app/(onboarding)/_layout.tsx`, `app/(onboarding)/journey-summary.tsx`, `app/(tabs)/insight.tsx`; `src/features/onboarding/{afterOnboarding,entryRoute,useOnboardingGate,journeyDates}.ts`, `useContract.ts`, `ContractOptions.tsx`, `CommitmentPledgeCard.tsx` (novos); `src/features/insight/useInsight.ts`, `CommitmentCard.tsx` (novo); `src/features/celebrations/{marks,useCelebrationText}.ts`, `CelebrationHost.tsx`, `StreakMilestoneView.tsx` (novo); testes `entryRoute.test.ts`, `afterOnboarding.test.ts`, `marks.test.ts`, `celebrate.test.ts` |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`: `contract.*`, `celebrate.milestone.*`, `insight.commitment.*` |
| docs | `AGENTS.md` (`HoldButton` na lista do design system), `docs/SCREENS.md` (linhas `Contract`, `StreakMilestone`, `Insight`, o parágrafo do fim do onboarding e a tabela de marcos) |

## Regras do motor

| Regra | Constante | Teste |
|-------|-----------|-------|
| MS-R1, contratos de 7/14/30/50 com 50/100/200/300 XP | `STREAK_CONTRACTS`, `STREAK_MILESTONE_XP` (já existiam) | `contract.test.ts` › "oferece os contratos de 7, 14, 30 e 50 dias…" |
| MS-R2, pede o contrato sem contrato até o Dia 66, inclusive antes do Dia 1 (provisória para programa em andamento) | nenhuma | `contract.test.ts` › "quando pedir o contrato (MS-R2)", 6 casos |
| MS-R3, só o marco do contrato paga, uma vez | existentes | `xp.test.ts` › "com contrato de 14, o streak de 14 paga +100 uma vez e o de 7 não paga nada (R123)" (novo) |
| MS-R4, andamento sobre os dias fechados com o plano de cada dia | nenhuma nova | `commitment.test.ts` › "andamento do compromisso (MS-R4)", 6 casos |
| MS-R5, meta de 70% | `COMMITMENT_MIN_RATE = 0.7`, **provisória** | `commitment.test.ts` › "meta do compromisso (MS-R5)": 7 de 10 cumpre, 6 de 10 e 69 de 100 não cumprem, 72% cumpre |
| MS-R6, depois do Dia 66 o número é final | `PROGRAM_DAYS` | `commitment.test.ts` › "resultado no Dia 66 (MS-R6)" |
| MS-R7, tela do marco na fila depois de dia completo e nível, uma vez por data paga | nenhuma | `celebrations.test.ts` › "marco do contrato (MS-R7)", 8 casos |
| MS-R8, streak geral de 80% | `DAY_STREAK_MIN_RATE` | já coberto; a tela só explica |

`COMMITMENT_MIN_RATE = 0.7` segue provisória até o texto proposto da spec entrar no PRODUCT-SPEC (MS-Q1). O motor
continua puro: `needsContract` e `commitmentProgress` recebem o dia, e o `new Date()` fica em `useOnboardingGate` e
no `useCurrentDate` do Insight.

## Schema

- Migration nova `0007_commitment`: `ALTER TABLE programs ADD COLUMN commitment_signed_at TEXT`. Não reescreve
  nada; os programas existentes ficam com `NULL`. Medido em `migrations.test.ts` › "aplica a 0007 sobre um banco na
  versão 6 e mantém o programa com a assinatura em NULL" (contrato, datas e quests preservados).
- Backup: coluna nova em `BACKUP_TABLES.programs` (instante ou `NULL`) e passo `BACKUP_UPGRADES[6]`, que põe
  `commitment_signed_at: null` em cada programa. `CURRENT_SCHEMA_VERSION` passa a 7 sozinho; o mínimo continua 6.
  Medido em `backupFormat.test.ts` (passo 6, arquivo da versão 6 importando, assinatura que não é instante recusada) e
  `BackupRepository.test.ts` (arquivo da versão 6 grava `NULL`; assinatura volta igual pelo backup).
- A marca `streak_milestone_shown_on` fica em `settings`, fora do backup, como as outras marcas. Import e "apagar
  tudo" já a removem; os dois testes de marcas do `BackupRepository.test.ts` passaram a conferir a chave nova.
- Um backup exportado pela versão nova não importa na anterior (`BACKUP_FROM_NEWER_APP`).

## Códigos de erro

Nenhum novo. A falha ao assinar vira `DB_WRITE_FAILED` (`ProgramRepository.test.ts` › "signContract que falha vira
DB_WRITE_FAILED"), que já tinha texto nos dois idiomas.

## Desvios em relação ao plano

- `LedgerEntry` em `xp/celebrations.ts` não ganhou `streakDays`. O marco é achado pelo `kind === "streak_milestone"`
  e o campo não era usado; deixar o tipo como estava evita mexer no helper `ledger()` dos testes.
- `HoldButton`: quem decide a assinatura é um `setTimeout` de `holdMs`, e a animação só desenha a barra. Assim
  "reduzir movimento" não muda o tempo. O rótulo usa `colors.text` sobre um fundo laranja a 25%
  (`HOLD_BUTTON_TRACK_OPACITY`) em vez de `colors.background` sobre laranja cheio: com o fundo apagado, o texto
  escuro ficaria ilegível. Depois de uma gravação que falha, a barra volta a zero sozinha.
- Pílulas da tela do marco: `pillReachedA11y`/`pillOpenA11y` usam `count` com `_one`/`_other` em vez de `{{days}}`,
  para o plural sair certo nos dois idiomas.
- Alguns textos mudaram de redação em relação ao §10.6: o rótulo da tela do marco virou "Meta de dias seguidos
  cumprida" ("Days-in-a-row goal reached"), sem a palavra "streak", que a tela do contrato também não usa; o vazio
  do Insight virou "A conta começa quando o Dia 1 terminar.". XP passa pelo formatador `number`, como no resto do app.
- A data do Dia 66 no contrato e no Insight usa um formato novo, `LONG_DATE_FORMAT` (dia, mês por extenso e ano), em
  `src/features/onboarding/journeyDates.ts`.
- `migrations.test.ts` › "aplica a 0006 sobre um banco na versão 5…" rodava todas as migrations e esperava a versão
  6. Passou a rodar só até a 0006, que é o que o nome do teste diz. A asserção não mudou.
- Os testes do motor usam o Dia 1 dos builders (`2026-11-09`, Dia 66 em `2027-01-13`), não `2026-11-11`.
- `docs/PENDING.md` não foi editado: MS-P1 e MS-P2 (abaixo) vão para lá no `/review`.

Nenhuma decisão do plano se mostrou errada na implementação.

## Decisões em aberto

Continuam as do plano (MS-Q1 a MS-Q11), sem resposta nova. As que a implementação deixou mais visíveis:

- MS-Q1: `COMMITMENT_MIN_RATE = 0.7` provisória, sem origem no PRODUCT-SPEC.
- MS-Q3: o visual da assinatura (barra que enche segurando 1 s) não tem artboard; precisa de olhar humano.
- O gate do contrato vale na entrada (`/`) e no grupo de onboarding. Abrir `/today` direto (link ou URL no navegador)
  com um programa sem contrato não redireciona. O plano não pedia isso; registro para decidir se vale fechar.

## Validação

- `pnpm gates` (Biome + `tsc --noEmit` + Vitest), saída 0: Biome com 1 info pré-existente em
  `src/engine/questionnaire/upgrade.ts` (não é desta feature), **63 arquivos, 1399 testes passando**.
- Recorte desta feature: `pnpm exec vitest run` em `contract`, `commitment`, `celebrations`, `xp`, `migrations`,
  `ProgramRepository`, `backupFormat`, `BackupRepository`, `src/features/celebrations`, `entryRoute`,
  `afterOnboarding` e `src/i18n`: 20 arquivos, 331 testes passando. `contract.test.ts` + `commitment.test.ts`: 24
  testes; bloco MS-R7 de `celebrations.test.ts`: 8.
- Smoke: subi o Expo web na 8081 (porta estava livre), baixei o bundle web (`entry.bundle`, HTTP 200, 5,9 MB, com os
  módulos novos) e derrubei o processo; a porta ficou livre. Isso só mostra que o bundle compila. Nenhuma tela foi
  percorrida.

## A verificar no `/test`

Nada abaixo foi medido; são os fluxos MS-T1 a MS-T17 do plano. Os que mais dependem do que foi escrito aqui:

- MS-T1/T2: confirmar o resumo abre `/contract`, com as 4 opções desmarcadas, a nota e o botão desabilitado;
  escolher 14 e segurar 1,2 s grava `streak_contract = 14` e `commitment_signed_at` e leva a lembretes ou à Hoje.
- MS-T3/T4: soltar antes de 1 s não grava e esvazia a barra; segurar além de 1 s grava uma vez só. No navegador,
  conferir se o agent-browser segura com `mouse down`/`mouse up`, ou com Espaço/Enter pressionado.
- MS-T5/T6/T7: recarregar `/` com programa sem contrato abre `/contract` (antes do Dia 66) e a Hoje (depois).
- MS-T8: `/contract` com contrato assinado redireciona para a Hoje.
- MS-T9/T10: card do compromisso no topo do Insight, com "A conta começa quando o Dia 1 terminar." no Dia 1 e,
  depois, a porcentagem igual à soma da constância, barra dourada a partir de 70%.
- MS-T11/T12/T13: tela "7 dias seguidos" depois de "Dia completo" (e do nível), +50 XP, pílula 7 marcada; desfazer
  e refazer não reabre.
- MS-T16/T17: leitura das opções como rádio, dica "Segure por 1 segundo…", pílulas com "atingido"; com "reduzir
  movimento" a barra não anima e segurar ainda assina.
- Contraste do rótulo do `HoldButton` sobre o laranja cheio no fim do gesto (texto claro sobre `#FC6A00`).

## Pendências manuais (para `docs/PENDING.md` no `/review`)

- MS-P1. Exportar um backup antes de abrir no iPhone a versão com a migration 0007 (Ajustes → Exportar backup →
  Arquivos).
- MS-P2. No iPhone (Expo Go): abrir o app com o programa atual e ver se abre em "Seu compromisso"; segurar e soltar
  antes de 1 s (não assina), depois segurar até o fim; com o VoiceOver, toque duplo no botão deve assinar; com
  "Reduzir movimento", a barra não anima e segurar ainda assina.
