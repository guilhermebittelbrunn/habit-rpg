# Revisão: today-screen (F3, tela Hoje)

Revisão feita em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Escopo: só o diff da F3.
Os arquivos que o épico ou a F2 já tinham mudado foram comparados com
`.context/checkpoints/03-onboarding-questionnaire/files/` (estado antes da F3); os outros, com o `HEAD`.
Resultado da comparação: 19 arquivos do épico e da F2 alterados pela F3 (a mesma lista do handoff), 1 arquivo
commitado alterado (`app/(tabs)/today.tsx`) e 26 arquivos novos. Esta revisão acrescentou mudanças em
`AGENTS.md` e `docs/PENDING.md`, que também estão no checkpoint.

Não rodei app, `agent-browser` nem a suíte. Os gates medidos aqui são `pnpm check` e `pnpm typecheck`.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/today-screen`. A F3 toca cinco camadas (engine, data, ui, app, i18n), e nesse caso a regra manda omitir o `project`. `app/feat/today-screen` também passa no regex, se preferir marcar a camada principal. |
| Base | A branch da F2 (`feat/onboarding-questionnaire`), que por sua vez sai do épico `feat/rules-engine`. Se a F2 já estiver em `main` quando os commits forem feitos, sai de `main`. |
| Regex | `feat/today-screen`: OK. `app/feat/today-screen`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(app): add the today screen with quest actions, day navigation and energy check-in`.
Há remoto (`origin`, GitHub); o push só acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Severidade | Arquivo:linha | Problema | Ação |
|------------|---------------|----------|------|
| 🟡 | `src/engine/xp/edit.ts:65` | Concluir hoje e depois a mesma quest ontem pagava o bônus de início duas vezes perto do limite. Com 20 conclusões anteriores, hoje recebia o bônus (21ª) e ontem também, porque `countBefore(ontem)` não conta a conclusão de hoje. O `PRODUCT-SPEC.md` § XP limita o bônus às "21 primeiras conclusões de uma quest". Era a decisão em aberto do handoff. | Corrigido em duas etapas. Na primeira volta, `planCompletion` passou a contar como anteriores as conclusões posteriores já gravadas; o `/test` achou que isso perdia um bônus ao desfazer e refazer hoje (D1). Na rodada 1 do vai-e-volta, o bônus passou a seguir a ordem dos dias, com recálculo das conclusões seguintes. Ver "Decisão sobre o bônus de início". |
| 🟡 | `src/i18n/pt-BR.ts:100`, `src/i18n/en.ts:102` | O aviso de dia difícil dizia "Hoje vale a versão mínima de cada quest, com metade do XP". A R154 diz outra coisa: acordar e passos (sem versão mínima) pedem a meta cheia com XP cheio, e nas semanas 1 a 3 da quest a mínima vale XP cheio. O aviso também aparece em ontem quando ontem teve energia baixa, e aí "Hoje" fica errado. O texto veio do plano (§10.6). | Corrigido nos dois idiomas: "Neste dia, as quests com versão mínima pedem só ela. Passadas as {{weeks}} primeiras semanas da quest, a mínima vale metade do XP." `app/(tabs)/today.tsx:146` passa `weeks: MINIMAL_VERSION_WEEKS`. |

### 🟢 Sugestão

| Severidade | Arquivo:linha | Problema | Ação |
|------------|---------------|----------|------|
| 🟢 | `AGENTS.md:113` | `IconButton` entrou em `src/ui` (desvio 5 do handoff) e não aparecia na lista de componentes base. | Corrigido: acrescentado à lista. |
| 🟢 | `src/features/today/useCheckin.ts:29` | O check-in grava em `toLocalDate(now)`, mas a tela decide se mostra o check-in pelo `today` do `useCurrentDate`, que pode estar até 30 s atrasado. Logo depois da meia-noite, tocar uma energia na tela de "hoje" grava no dia novo. | Sem mudança. Janela de no máximo 30 s por dia, como a corrida da D112. |
| 🟢 | `src/features/today/useQuestActions.ts:54` | Na corrida da meia-noite o erro mostrado é `errors.INVALID_PROGRESS_INPUT` ("Tente de novo"), e tentar de novo não resolve: o dia virou anteontem. A tela se corrige sozinha no próximo ciclo de 30 s. | Sem mudança (D112). |
| 🟢 | `app/(tabs)/today.tsx:103` | Enquanto um pulo grava, o botão Concluir da mesma quest mostra o indicador de carregamento, porque `pendingQuestId` não diz qual ação está gravando. Só visual. | Sem mudança. |
| 🟢 | `src/ui/components/StatTile.tsx:16` | Sem `accessibilityLabel`, o rótulo de acessibilidade junta `label` e `value` com um ": " literal. O bloco de Sequência usa esse caminho. As duas partes já vêm traduzidas. | Sem mudança. |

### ✅ OK

- Motor puro: `progression/access.ts`, `progression/board.ts`, `xp/edit.ts` e `xp/summary.ts` não leem relógio,
  não usam `Math.random` e não importam nada de fora do motor. `today` e `date` chegam por parâmetro.
- Origem: R152 a R164 estão na §7 do plano com origem; as sem origem (R161, R162) estão marcadas como
  provisórias (Q58, Q59). Constante nova só `EDITABLE_PAST_DAYS = 1` (`src/engine/constants.ts:241`); nenhum
  número de regra solto.
- Migration: `0006_skips` é nova; `0001` a `0005` não mudaram. Em `migrations/index.ts` a F3 só acrescenta o
  import e o item do array.
- Transação: concluir grava a conclusão, o XP dela, apaga o pulo do dia e regrava os bônus do dia editado e dos
  seguintes numa só `db.transaction` (`src/data/repositories/CompletionRepository.ts:80-103`). `replaceDaysXp`
  (`:50-58`) apaga os bônus de todos os dias antes de inserir, para o marco poder passar de hoje para ontem sem
  bater no índice único.
- Trava de `useQuestActions` (`src/features/today/useQuestActions.ts:43-58`): o `savingRef` é conferido e
  marcado antes do primeiro `await`, então o segundo toque cai fora. Programa, conclusões, `countBefore` e
  `paidMilestonesBefore` são lidos de novo dentro da trava, e por isso um quadro desatualizado na tela não
  gera bônus desatualizado. A tela usa uma instância só do hook (`app/(tabs)/today.tsx:30`).
- Edição de ontem: `planCompletion` e `planUndo` chamam `rebuildDayBonuses` de `date` até `min(today, Dia 66)`
  (`src/engine/xp/edit.ts:21-37`), com os marcos pagos antes de `date` (`XpRepository.paidMilestonesBefore`).
- Virada de dia: `useCurrentDate` limpa o `setInterval` e a assinatura do `AppState` no unmount
  (`src/features/app/useCurrentDate.ts:18-21`). `useTodayQuests` descarta a resposta de uma leitura que não é a
  mais recente (`src/features/today/useTodayQuests.ts:76-87`).
- Acessibilidade: `IconButton`, `SegmentBar`, `Chip` e `Button` têm área mínima de `MIN_TOUCH_SIZE` (44). Os
  `accessibilityLabel` dos botões do card vêm do i18n e levam o nome da quest.
- Tokens: nenhum hex nem tamanho solto nos arquivos novos; cores, raios e espaços vêm de `src/ui/tokens.ts`.
- SQL só em `src/data`, com placeholders. A tela não importa `src/data`.
- Nenhum módulo nativo novo (`react-native-svg` já está na lista do `AGENTS.md`).
- Comentários: nenhum aponta para o fluxo de agents.
- A troca em `usePlanText.action` (de `goal.kind` para `questId`) é equivalente: só `wake_on_time` tem meta
  `wake_time` e só `in_bed_on_time` tem `bedtime` no catálogo.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/engine/xp/edit.ts` | Primeira volta: `planCompletion` contava as conclusões posteriores como anteriores. Substituído na rodada 1 (ver abaixo). |
| `src/i18n/pt-BR.ts:100`, `src/i18n/en.ts:102` | `today.difficult.body` reescrito, com `{{weeks}}`. |
| `app/(tabs)/today.tsx:5,146` | Importa `MINIMAL_VERSION_WEEKS` e passa `weeks` ao texto do dia difícil. |
| `AGENTS.md:113-114` | `IconButton` na lista de componentes base. |
| `docs/PENDING.md:35-38,84-92` | P6 nova (usar a Hoje no Expo Go por dois dias); "quando" das skills de design passa para antes da F4. |

### Rodada 1 do vai-e-volta (defeitos do `/test`)

O `/test` devolveu D1, D2 e D3 (`test/report.md`). As correções sugeridas pelo QA foram tratadas como hipótese:
implementei, medi por leitura, tipos e, no motor e nos dados, pelos arquivos de teste afetados.

| Defeito | Arquivo:linha | O que mudou | Como medi |
|---------|---------------|-------------|-----------|
| D1 (🟢), bônus da 21ª perdido ao desfazer e refazer hoje | `src/engine/types.ts:502`, `src/engine/xp/edit.ts:41-140`, `src/data/repositories/CompletionRepository.ts:27,39,65-86,127,148`, `src/features/today/useQuestActions.ts:65-127` | Tipo novo `CompletionDayXp`. `planCompletion` volta a usar só `priorCompletions` (conclusões antes de `date`) e, como `planUndo`, devolve `laterQuestXp`: o XP das conclusões da mesma quest nos dias seguintes até hoje, recontado na ordem dos dias. `UndoPlanInput` passa a pedir `priorCompletions`. O repositório regrava `quest` e `start_bonus` dessas conclusões na mesma transação (`replaceQuestXp`). O hook lê `countBefore` também no desfazer. | `pnpm exec vitest run src/engine/__tests__/dayEdit.test.ts` (31 passaram) e `src/data/__tests__/CompletionRepository.test.ts` (19 passaram). Testes novos: 5 em "bônus de início na ordem dos dias (R157)" e 2 no repositório ("laterQuestXp regrava o XP da conclusão seguinte da mesma quest", "desfazer com laterQuestXp devolve o bônus de início à conclusão seguinte"). Os 4 `planUndo` antigos ganharam `priorCompletions: 0`. O teste do `/test` "concluir ontem depois de hoje não passa das 21 conclusões com bônus" foi removido: ele fixava a regra da primeira volta, e o caso agora está em "concluir ontem como a 21ª tira o bônus de início de hoje". |
| D2 (🟡), legenda de XP corta do nível 12 em diante | `src/features/today/TodayHeader.tsx:41` | `numberOfLines={2}` na legenda. Mantém "XP" no texto e no `accessibilityLabel`, sem mudar chave de i18n; o bloco cresce uma linha quando o texto não cabe. | Leitura e typecheck. A medida visual é do `/test`. |
| D3 (🟢), Dia N antigo com a data nova por cerca de 18 ms | `app/(tabs)/today.tsx:45,129-130`, `src/features/today/DayNavigator.tsx:15-16,90` | A tela só passa `dayNumber` e `access` ao navegador quando `board.date === selected.date`; enquanto o dia novo carrega, os dois vão como `null` e o número e o aviso de acesso somem. `DayNavigator` aceita `access: DayAccess \| null`. | Leitura e typecheck. |
| Subtítulo do check-in (observação do QA) | `src/i18n/pt-BR.ts:89`, `src/i18n/en.ts:91` | "Com energia baixa, as quests com versão mínima pedem só ela." / "With low energy, quests with a minimal version ask only for it.", alinhado com a R154. | `pnpm exec vitest run src/i18n` (paridade e `engineKeys` passaram). |

O `accessibilityLabel` "Energia Baixa" (maiúscula no meio, observação do QA) ficou como está: o leitor de tela
não lê a caixa, e corrigir pediria três chaves novas por idioma.

### Decisão sobre o bônus de início

Escada seguida: a spec da Hoje não fala do caso; o `PRODUCT-SPEC.md` § XP diz "cada uma das 21 primeiras
conclusões de uma quest" (+10), e o JSDoc de `completionXp` já define `priorCompletions` como "conclusões
gravadas antes desta". O limite de 21 tem origem, então não é regra provisória.

Duas formas de respeitar o limite: (a) contar a conclusão de hoje, já gravada, como anterior à de ontem; (b)
dar o bônus pela ordem dos dias e recalcular as conclusões seguintes da quest quando um dia muda. A primeira
volta adotou (a), de menor raio. O `/test` mostrou que (a) não aguenta desfazer e refazer: com 20 conclusões
anteriores, concluir hoje, concluir ontem, desfazer hoje e concluir hoje de novo deixava 20 bônus (D1).

A rodada 1 adotou (b). As conclusões da quest em `[dia editado + 1, hoje]` (no máximo o Dia 66) são
reprecificadas com a contagem na ordem das datas, e o repositório regrava `quest` e `start_bonus` delas na
mesma transação da conclusão ou do desfazer. Como só hoje e ontem aceitam edição, isso toca no máximo uma
conclusão a mais. O bônus fica nas 21 primeiras conclusões por data, em qualquer ordem de toques. A metade do
XP da versão mínima continua valendo, porque a conclusão guarda `minimal` e esse campo só é verdadeiro fora das
semanas 1 a 3.

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `DayQuest.difficultMinimal` (`src/engine/types.ts:442`) | `progression/day.ts`, `xp/edit.ts`, `useQuestText.ts`. Os testes antigos de `questsForDay` usam `objectContaining`/`toMatchObject`. |
| `isUsageLimit` (agora exportada) | `planner/goals.ts` (uso antigo), `progression/board.ts`. |
| `CompletionRepository.complete/undo` (`laterDays`, `laterQuestXp`, `replaceDaysXp`, `replaceQuestXp`) | Só `useQuestActions.ts`. Os dois campos são opcionais, então chamadas sem eles mantêm o comportamento do épico. |
| `XpRepository.paidMilestonesBefore` | `useQuestActions.ts`. `paidMilestones` (do épico) continua sem leitor fora dos testes. |
| `planCompletion`/`planUndo` (`laterQuestXp`; `UndoPlanInput.priorCompletions` obrigatório) | `useQuestActions.ts`; testes em `dayEdit.test.ts`. |
| `DayNavigatorProps.access` (agora aceita `null`) | Só `app/(tabs)/today.tsx`. |
| `usePlanText.anchorSentence` | `useQuestText.ts`; `ifThenSentence` (F2) passa a chamá-lo. |
| `today.title` e `today.empty` (string), removidas | Nenhum leitor restante (`rg` limpo). |
| `today.difficult.body` | Só `app/(tabs)/today.tsx`. |
| `src/ui/index.ts` (4 exports novos + ícones) | Barril; nenhum nome colide. |

## Verificar no `/test`

A suíte precisa reconfirmar, porque esta revisão mexeu no motor, nos dados e no i18n: o `pnpm test` inteiro
(o handoff mediu 732). Na rodada 1 rodei só `dayEdit.test.ts`, `CompletionRepository.test.ts` e `src/i18n`.

Depois da rodada 1, no navegador:

- 👁 D1: o repro do `/test` (20 conclusões de `water` antes de ontem; concluir hoje; concluir ontem; desfazer
  hoje; concluir hoje) deve terminar com 60 XP de `water` em ontem e hoje: ontem `quest` 25 + `start_bonus` 10,
  hoje só `quest` 25. Conferir também que, logo depois de concluir ontem, o `start_bonus` de hoje sai do
  `xp_ledger`, e que desfazer ontem devolve o `start_bonus` a hoje.
- 👁 D2: com 9000 XP no `xp_ledger`, a legenda "145/1.240 XP" aparece inteira (em duas linhas, se precisar) a
  375 e a 390, em pt-BR e en, e os três blocos do cabeçalho continuam alinhados.
- 👁 D3: ao trocar de dia, nenhum quadro mostra a data nova com o Dia N antigo; o número aparece quando a
  leitura chega.
- 👁 Subtítulo do check-in com o texto novo nos dois idiomas.

Da primeira volta:

- 👁 Bônus de início com o limite de 21. Repro: recuar o programa um dia (SQL do handoff, com `-1 days`),
  inserir 20 conclusões de `water` em datas anteriores a ontem, concluir `water` hoje (espera `quest` 25 +
  `start_bonus` 10 no `xp_ledger`), ir para Ontem e concluir `water` (espera só `quest` 25, sem `start_bonus`).
- 👁 Texto do dia difícil. Repro: marcar energia baixa hoje e ler o aviso em pt-BR e en (com "3"). Depois
  inserir `checkins` de ontem com `low`, ir para Ontem e conferir que o aviso aparece sem dizer "Hoje".
- 👁 T7, toque repetido: dois cliques seguidos pelo DOM em Concluir gravam 1 conclusão e 35 XP.
- 👁 T14, virada de dia nas duas resoluções, com o Dia N subindo (script de relógio do handoff).
- 👁 T19, 375 × 667: botões com 44 pt e corte de texto nos 3 blocos do cabeçalho, em en e pt-BR.
- 👁 Troca de dia: o número do dia no navegador vem do quadro antigo até a leitura nova chegar
  (`app/(tabs)/today.tsx:127`, `dayNumber={board.dayNumber}` com `date={selected.date}`). Medir se pisca.
- 👁 Erro de gravação no check-in: com `ALTER TABLE checkins RENAME TO checkins_off` e a tela já aberta, tocar
  uma energia mostra `errors.DB_WRITE_FAILED` dentro do card de energia.
- 👁 Aba Feitas no dia completo mostra "Dia completo: +25 XP" em dourado.
- 👁 Editar ontem recalcula hoje no banco: concluir a última quest de ontem e conferir no `xp_ledger` um
  `full_day` em ontem e o de hoje intacto (ou criado, se hoje também ficou completo).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Bônus de início na ordem dos dias (D1). | Fechada aqui: 5 testes no motor e 2 no repositório. |
| Telas e hooks (`useCurrentDate`, `useSelectedDate`, `useQuestActions`) sem teste unitário. | Fora de escopo: o `AGENTS.md` § Testes deixa telas para a passada do `/test`. |
| Fixtures `life-reset-run-1/2`. | Fora de escopo (D109, P1 aberta). |

## Decisões em aberto

- Q58 a Q62 do plano continuam provisórias, sem mudança nesta revisão.
- Bônus de início: adotada a opção (b) na rodada 1 (ordem dos dias, com recálculo). Nada em aberto.
- Branch: proposta `feat/today-screen`, a criar pelo orquestrador.

Para o próximo `/spec --sync` (não editei `specs/`):

- `specs/today-screen.md`: marcar os seis itens do corte mínimo depois do `/test`; `feature: today-screen`.
- "O que já existe no repo" ainda diz que as subtarefas do épico "não existem" (D82).
- "Impacto por camada" cita `useCompleteQuest`; o código usa `useQuestActions` (concluir, desfazer, pular,
  desfazer pulo) e `useCheckin` (D93).
- O item do modo dia difícil diz "só versões mínimas, metade do XP"; a regra entregue (R154) vale só para quests
  com versão mínima e só corta o XP depois da semana 3 da quest.

## Gates

Medidos depois da rodada 1:

- `pnpm check`: "Checked 191 files. No fixes applied."
- `pnpm typecheck`: sem erro.
- `pnpm exec vitest run src/i18n src/engine/__tests__/dayEdit.test.ts src/data/__tests__/CompletionRepository.test.ts`:
  5 arquivos, 71 testes passando.
- `pnpm test` inteiro: não rodado aqui (é do `/test`).

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 34 a 45 vêm depois dos 19 do
épico (`docs/features/rules-engine-progression-xp/review/review.md`) e dos 14 da F2
(`docs/features/onboarding-questionnaire/review/review.md`).

### Correções nos commits do épico e da F2

Vários arquivos que esses commits pegavam com `git add` têm agora trechos da F3, e três pastas ganharam arquivos
novos da F3. Esses arquivos passam a entrar pelo checkpoint `03-onboarding-questionnaire`, com
`bash .context/checkpoints/stage.sh 03-onboarding-questionnaire <arquivos>`. Conferido com `cmp`: para os oito
arquivos do épico abaixo, o checkpoint `03` é igual ao `02`, então o conteúdo commitado é o do épico.

| Commit | Antes | Agora |
|--------|-------|-------|
| 2 (épico) | `git add src/engine/planner/goals.ts` | `stage.sh 03-onboarding-questionnaire src/engine/planner/goals.ts`; os outros arquivos continuam como a revisão da F2 deixou. |
| 11 (épico) | `git add src/engine/progression/` e `src/engine/xp/` | `stage.sh 03-onboarding-questionnaire src/engine/progression/day.ts src/engine/progression/index.ts src/engine/xp/index.ts`; `git add src/engine/progression/ramp.ts src/engine/progression/rates.ts src/engine/progression/rescue.ts src/engine/progression/review.ts src/engine/progression/validate.ts src/engine/progression/weeks.ts src/engine/xp/attributes.ts src/engine/xp/level.ts src/engine/xp/streaks.ts src/engine/xp/xp.ts src/engine/__tests__/progression.test.ts src/engine/__tests__/xp.test.ts`. Sem pasta inteira: `access.ts`, `board.ts`, `edit.ts` e `summary.ts` são da F3. |
| 14 (épico) | `git add` dos repositórios e testes | `stage.sh 03-onboarding-questionnaire src/data/repositories/CompletionRepository.ts src/data/repositories/XpRepository.ts src/data/__tests__/CompletionRepository.test.ts src/data/__tests__/XpRepository.test.ts`; `git add src/data/mappers/progressMapper.ts src/data/__tests__/programSeed.ts`. |
| 20 (F2) | `git add src/engine/types.ts` | `stage.sh 03-onboarding-questionnaire src/engine/types.ts`; o resto por `git add`. |
| 21 (F2) | `git add src/engine/constants.ts`, `src/engine/planner/index.ts` | os dois por `stage.sh 03-onboarding-questionnaire`; o resto por `git add`. |
| 23 (F2) | `git add src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts` | os dois por `stage.sh 03-onboarding-questionnaire`; o resto por `git add`. |
| 27 (F2) | `git add src/ui/index.ts` | `stage.sh 03-onboarding-questionnaire src/ui/index.ts`; o resto por `git add`. |
| 29 (F2) | `git add src/features/onboarding/usePlanText.ts` | `stage.sh 03-onboarding-questionnaire src/features/onboarding/usePlanText.ts`; o resto por `git add`. |
| 30 (F2) | `git add` dos três arquivos | `stage.sh 03-onboarding-questionnaire src/i18n/pt-BR.ts src/i18n/en.ts src/i18n/__tests__/engineKeys.test.ts`. |
| 31 (F2) | `git add docs/ARCHITECTURE.md docs/PENDING.md` | os dois por `stage.sh 03-onboarding-questionnaire`. |
| 32 (F2) | `git add AGENTS.md` | `stage.sh 03-onboarding-questionnaire AGENTS.md`. |

Os commits do épico que usam os snapshots de `.context/split-rules-engine/` não mudam.

### Commits da F3

Antes do commit 34: `git diff --cached --stat` vazio. Todos os arquivos da F3 entram pelo working tree com
`git add`, por cima dos commits anteriores.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 34 | `feat(engine): add day access, difficult-day minimal flag and the day board` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/progression/access.ts`, `src/engine/progression/board.ts`, `src/engine/progression/day.ts`, `src/engine/progression/index.ts`, `src/engine/planner/goals.ts`, `src/engine/planner/index.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 35 | `feat(engine): plan completion and undo with later-day bonus rebuild, and the program summary` | `src/engine/xp/edit.ts`, `src/engine/xp/summary.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/dayEdit.test.ts` |
| 36 | `feat(data): add the skips table in migration 0006 and a skip repository` | `src/data/migrations/0006_skips.ts`, `src/data/migrations/index.ts`, `src/data/__tests__/migrations.test.ts`, `src/data/mappers/skipMapper.ts`, `src/data/repositories/SkipRepository.ts`, `src/data/__tests__/SkipRepository.test.ts` |
| 37 | `feat(data): rewrite later days' bonuses and completion XP, and drop the day's skip when completing` | `src/data/repositories/CompletionRepository.ts`, `src/data/repositories/XpRepository.ts`, `src/data/__tests__/CompletionRepository.test.ts`, `src/data/__tests__/XpRepository.test.ts` |
| 38 | `feat(ui): add stat tile, segment bar, quest card and icon button components` | `src/ui/components/StatTile.tsx`, `src/ui/components/SegmentBar.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/icons/ChevronIcons.tsx`, `src/ui/index.ts` |
| 39 | `feat(app): follow today's date across midnight and app resume` | `src/features/app/useCurrentDate.ts` |
| 40 | `feat(app): build the if-then sentence from any quest and anchor` | `src/features/onboarding/usePlanText.ts` |
| 41 | `feat(app): add the today screen with day navigation, energy check-in and quest actions` | `src/features/today/` (10 arquivos: `DayNavigator.tsx`, `EnergyCheckin.tsx`, `SkipReasonPicker.tsx`, `TodayHeader.tsx`, `loadProgramState.ts`, `useCheckin.ts`, `useQuestActions.ts`, `useQuestText.ts`, `useSelectedDate.ts`, `useTodayQuests.ts`), `app/(tabs)/today.tsx` |
| 42 | `feat(i18n): add today screen texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/engineKeys.test.ts` |
| 43 | `docs(docs): describe skips and the today flow, and add today pending items` | `docs/ARCHITECTURE.md`, `docs/PENDING.md` |
| 44 | `docs(claude): list IconButton as a base component` | `AGENTS.md` |
| 45 | `docs(features): today-screen` | `docs/features/today-screen/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Arquivos alterados na rodada 1 e o commit de cada um (a lista de arquivos da tabela não muda):
`src/engine/types.ts` no 34; `src/engine/xp/edit.ts` e `src/engine/__tests__/dayEdit.test.ts` no 35;
`src/data/repositories/CompletionRepository.ts` e `src/data/__tests__/CompletionRepository.test.ts` no 37;
`src/features/today/useQuestActions.ts`, `src/features/today/TodayHeader.tsx`,
`src/features/today/DayNavigator.tsx` e `app/(tabs)/today.tsx` no 41; `src/i18n/pt-BR.ts` e `src/i18n/en.ts`
no 42; `review/review.md` e `STATE.md` no 45.

Dependências e compilação:

- 34 traz `types.ts` inteiro, inclusive `DayXp` e `CompletionDayXp`, que só o 35 e o 37 usam.
- 37 depende do 36: `CompletionRepository` apaga de `skips` e o teste dele importa `SkipRepository`.
- 41 não compila sozinho: as telas usam chaves `today.*` tipadas que só o 42 cria. O 42 fecha o typecheck, como
  o 30 da F2 fazia com o 29.

Varredura de dado sensível em `docs/features/today-screen/`: nenhum token, senha ou dado de saúde real. Os
números citados (minutos de sono, metas, XP) são de exemplo.

Depois de cada commit: `git show --stat --oneline HEAD` contra a lista acima. Ao fim, `git status --short`
mostra só `.context/` (ignorada).

Commits realizados: _(o orquestrador preenche)_
