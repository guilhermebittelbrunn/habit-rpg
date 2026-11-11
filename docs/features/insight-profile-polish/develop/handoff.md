# Handoff do develop: insight-profile-polish

Implementação do plano em `analyze/plan.md`, em rodada autônoma do `/cycle`. Nada foi commitado e nenhuma branch foi
criada; o índice do git ficou vazio (`git diff --cached --stat` sem saída).

## Pré-condições conferidas no disco

Todos os símbolos que o plano assume existem, então o develop não ficou `blocked`:

| Símbolo | Onde |
|---------|------|
| `levelTier`, `LevelTier`, `LEVEL_TIER_START_LEVELS` | `src/engine/xp/level.ts`, `src/engine/constants.ts` |
| `EXTRA_ART`, `hasTierPortrait`, `characterPortrait`, `CHARACTER_FACE_CROP` | `src/features/illustrations/scenes.ts` |
| `CroppedImage`, `LevelBar`, `StatTile` (com `icon` e `tone="accent"`, sem limite de linhas no valor) | `src/ui/components/` |
| Rota `/quest/[questId]` e `QuestHistoryLinks` | `app/quest/[questId]/index.tsx`, `src/features/insight/QuestHistoryLinks.tsx` |

O plano bate com o disco nesses pontos; não houve conflito a registrar. `StatTile.tsx`, `CelebrationScreen.tsx`,
`Scene.tsx` e `ProgressBar.tsx` ficaram fora do diff.

## Blueprint → arquivos

| Bloco do plano | Arquivos |
|----------------|----------|
| §10.1 Engine | `src/engine/constants.ts` (`CONSISTENCY_DAYS`), `src/engine/types.ts` (tipos novos depois de `CompletionHistory`), `src/engine/insight/consistency.ts` (novo: `dailyConsistency`, `weekBreakdown`), `src/engine/insight/profile.ts` (novo: `profileProgress`), `src/engine/insight/rates.ts` (`lastClosedDay` exportada, `lastShownDay` nova), `src/engine/insight/index.ts`, `src/engine/__tests__/insightScreens.test.ts` (novo) |
| §10.5 UI | `src/ui/tokens.ts` (tokens no fim), `src/ui/meter.ts` (novo: `barHeight`), `src/ui/components/ConsistencyBars.tsx` (novo), `src/ui/components/MeterRow.tsx` (novo), `src/ui/index.ts`, `src/ui/__tests__/meter.test.ts` (novo) |
| §10.6 Insight | `app/(tabs)/insight.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts`, `src/features/insight/ConsistencyCard.tsx` (novo), `src/features/insight/WeekRatesCard.tsx` (novo); removidos `RateList.tsx` e `PillarRadarCard.tsx` (só no working tree, sem `git rm` preparado) |
| §10.6 Perfil | `app/(tabs)/profile.tsx`, `src/features/profile/useProfileOverview.ts`, `src/features/profile/useProfileText.ts` (novo), `src/features/profile/ProfileHeader.tsx` (novo), `src/features/profile/ProfileStats.tsx` (refeito), `src/features/profile/PillarList.tsx` (novo), `src/features/profile/FormedHabitList.tsx` (prop `meta`), `src/features/illustrations/scenes.ts` (`AVATAR_FACE_CROP`, `characterAvatar`, helper `tierPortraitOr`), `src/features/illustrations/__tests__/scenes.test.ts` |
| §10.7 i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| §10.8 Docs | `docs/SCREENS.md` (linhas `Insight` e `Profile`), `AGENTS.md` § Design system (`MeterRow`, `ConsistencyBars`, `barHeight`), `assets/README.md` (o Perfil recorta o rosto calmo), `docs/PENDING.md` (P20 em "Aberto") |

## Regras do motor implementadas

Todas testadas em `src/engine/__tests__/insightScreens.test.ts`, com o bloco nomeado pela regra. As duas regras
provisórias levam a marca no nome do bloco, para achar com `rg "provisória" src/engine/__tests__/insightScreens.test.ts`.

| Regra | Constante | Bloco de teste |
|-------|-----------|----------------|
| R225, constância diária (14 dias terminando em hoje ou no Dia 66; mínima conta; pulo conta como não feito; quest pausada sai depois de `statusSince`) | `CONSISTENCY_DAYS = 14` | "constância diária (R225)", 8 testes |
| R226, taxa da constância só com dias fechados | nenhuma (usa `ratePercent`) | "taxa da constância (R226)", 4 testes |
| R227, semana do último dia fechado (Q134) | nenhuma | "semana do Insight (R227, provisória: semana do último dia fechado)", 4 testes |
| R228, linhas por quest (ordem do plano) e por pilar (ordem de `PILLARS`), só com agendamento | `PILLARS` | "linhas da semana (R228)", 3 testes |
| R229, `advancing` a partir de 80%, `lowest` só abaixo de 80%, empate pela ordem (Q135) | `ADVANCE_MIN_RATE` | "destaque da semana (R229, provisória: só abaixo de 80% e empate pela ordem)", 5 testes |
| R230, dia do programa entre 1 e 66 e conclusões do programa até hoje | `PROGRAM_DAYS` | "progresso do Perfil (R230)", 4 testes |
| Determinismo e `today` inválido → `INVALID_PROGRESS_INPUT` (`field: "date"`) | nenhuma | "telas do Insight e do Perfil: pureza e entrada", 2 testes |

Medido: `pnpm exec vitest run src/engine/__tests__/insightScreens.test.ts` → 30 passed. O `insight.test.ts` existente
continua igual e verde (`pnpm exec vitest run src/engine/__tests__/insight.test.ts` → 38 passed). As fixtures
`life-reset-run-1/2` não foram tocadas.

O motor continua puro: as três funções recebem `today` pelo `InsightInput`, sem `Date.now()` nem `new Date()`.

## Schema

Nenhuma migration, nenhuma leitura nova. O Insight e o Perfil usam o que `loadProgramState`, `ProfileRepository` e
`XpRepository` já liam. Nenhum dado existente muda.

## Códigos de erro e i18n

Nenhum código de erro novo. Chaves novas em pt-BR e en com a mesma árvore: `insight.consistency.*`, `insight.week.*`,
`profile.level.{title,xp,next,a11y}`, `profile.day.*`, `profile.done.*` (com `a11y_zero/_one/_other`),
`profile.pillars.*`, `profile.formed.meta`. Removidas: `insight.pillars.*`, `insight.rates.*`,
`profile.level.{label,progress,progressA11y}`, `profile.totalXp.*`, `profile.resetType.*`, `profile.focus.*`. Antes de
remover, `rg` confirmou que nenhuma outra tela lia essas chaves. Medido: `pnpm exec vitest run src/i18n` → 43 passed, e o
`pnpm typecheck` passa (o `en.ts` é tipado pelo `pt-BR.ts`).

## Correção de decisão do plano

**`insight.empty` não podia ficar "sem mudança".** O texto dizia "Seus pilares e atributos aparecem aqui quando o
programa começar", mas com a D388 os pilares saem do Insight e passam ao Perfil. Mantido como estava, o estado vazio
prometeria uma coisa que a tela não mostra. O texto virou "Seus atributos e sua constância aparecem aqui quando o
programa começar." (en: "Your attributes and consistency show up here once the program starts.").

## Desvios menores

- `barHeight(ratio, chartHeight, minHeight)` não recebe `open`. A regra do plano só aplicava o mínimo de 4 pt a 0% ou ao
  dia aberto, então um dia fechado com uma fatia muito pequena (abaixo de 4/96) ficaria mais baixo que o traço de 0%. A
  versão implementada aplica o mínimo a toda coluna com algo agendado; `null` continua vazio. Os casos de teste da §9 do
  plano passam do mesmo jeito (`src/ui/__tests__/meter.test.ts` → 5 passed), mais um para a fatia pequena.
- `weekRow(label, row, kind)` ganhou o terceiro argumento para escolher entre `lowestA11y` (quest, "Abre a quest.") e
  `lowestPillarA11y` (pilar, que não é link). O plano previa as duas chaves, mas a assinatura com dois argumentos não
  sabia qual usar.
- `profile.done.value` interpola `{{done, number}}` em vez de `{{count, number}}`, para o i18next não procurar plural numa
  chave que não tem.
- O limite "hoje, preso no Dia 66" virou `lastShownDay` em `rates.ts`, ao lado de `lastClosedDay`, e serve a
  `dailyConsistency` e `profileProgress`. O ternário que o plano escrevia nos dois lugares disparava o
  `lint/complexity/useMathMinMax` do Biome, cuja correção (`Math.min` em datas `YYYY-MM-DD`) quebraria a comparação.
- O cabeçalho dos hábitos formados é uma linha com `flexWrap` (rótulo à esquerda, `meta` à direita, os dois em
  maiúsculas como no artboard).

As divergências do artboard são as do plano: barra de nível dourada com dois rótulos (D393), mesmo `MeterRow` nas duas
telas (D398) e o que a spec não pede fora (D399).

## Caminho degradado

| Caso | Como fica | Instrumento |
|------|-----------|-------------|
| Programa no Dia 1, sem dia fechado | `rate.percent` `null` ("—" no cabeçalho), `weekBreakdown` `null` (os dois cards com `insight.week.empty`), só a coluna de hoje no programa | testes R226 "no Dia 1…" e R227 "no Dia 1 não há semana"; smoke abaixo |
| Sem hábito formado | texto vazio de antes, agora com o cabeçalho "Tipo X · foco Y" | smoke abaixo |
| Arte de faixa ausente (`tier_<n>` em `null`, o estado atual) | `characterAvatar` devolve a folha com `AVATAR_FACE_CROP`; sem a folha, `source: null` e o `CroppedImage` fica liso | `scenes.test.ts` "avatar do Perfil" (5 testes) |
| Nenhuma quest abaixo de 80% | nenhuma linha `lowest`, `lowestQuestId: null`, nenhuma linha tocável | teste R229 "com tudo em 80% ou mais…" |
| Depois do Dia 66 | sem coluna aberta, rótulo da direita "Dia 66", semana 10 | testes R225 e R227 do Dia 70 |

## Validação

- `pnpm gates` (Biome + `tsc --noEmit` + Vitest): `Checked 383 files … No fixes applied`, `tsc` sem erro, `Test Files 57
  passed (57)`, `Tests 1227 passed (1227)`.
- Contagens por arquivo: `insightScreens.test.ts` 30, `meter.test.ts` 5, `scenes.test.ts` 23, `src/i18n` 43,
  `insight.test.ts` 38.

Smoke local, só para seguir em frente (não conta como validação): `CI=1 pnpm web --clear` na 8081, que estava livre;
questionário completo no agent-browser até a Hoje do Dia 1. Na árvore de acessibilidade, o Insight mostrou a imagem
"Daily completion over the last 14 days: no day is over yet. Today so far: 0%." e os dois cards com o texto vazio; o
Perfil mostrou "Level 1: 0 XP; level 2 starts at 160", os tiles 0 days, 1/66 e 0, os 7 pilares com "Body · focus" e
"STARTER TYPE · BODY FOCUS". O servidor foi derrubado pelo PID e a 8081 ficou livre (`lsof -ti tcp:8081` sem saída).
Nenhum screenshot.

## A verificar no `/test`

Nada abaixo foi medido nesta rodada.

- Altura e estilo das barras com programa recuado (T3): 13 colunas laranja na altura do dia, traço em 0%, coluna vazia
  sem quest agendada, contorno tracejado na de hoje. Repro: recuar o programa 13 dias no banco do navegador e semear
  `completions`.
- Barra de hoje subindo depois de concluir na Hoje e voltando ao desfazer (T2), com o cabeçalho parado.
- Linha laranja com seta, `role="link"` e altura de 44 pt, abrindo `/quest/<id>` em hoje; dois toques rápidos
  (T6: o plano não acrescenta trava, então pode empilhar duas telas).
- Cores verde, creme e laranja por linha e o card de pilares com a mesma regra (T4, T5).
- Recorte do rosto calmo dentro do anel de 96 pt sem pedaço de outro rosto (T8), e o círculo liso com a folha bloqueada
  (T11).
- 375 × 667: nome longo quebrando em duas linhas, tiles cabendo, "Alimentação · foco" sem reticência, `scrollWidth`
  igual à janela (T12). No smoke, em 1280 px, `scrollWidth` foi 1280, o que não vale para o iPhone SE.
- Agrupamento do leitor de tela no cabeçalho do Perfil: no smoke, a árvore mostrou o grupo do nível; falta conferir se
  os tiles ficam fora dele (T13).
- pt-BR inteiro (o smoke rodou em en).

## Pendências manuais

- P20 "Ver o Insight e o Perfil no Expo Go" copiada para `docs/PENDING.md` em "Aberto", no formato do arquivo.
- "Gerar as artes extras" continua aberta, sem mudança.

## Decisões em aberto

Q133 a Q140 seguem como o plano adotou. Nenhuma nova.
