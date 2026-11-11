# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria: 2026-11-11, contra `origin/main` em `9795a2a`. Desde a auditoria anterior (`9dc814c`)
entrou em `main` a PR #2, com as subtarefas 2 e 3 do épico `rules-engine`, as F2 a F8 e as onze specs do
protótipo de telas. O código foi conferido spec a spec: seis specs foram entregues e arquivadas, e duas
ficaram `in-progress` porque falta um item de cada.

## Contadores

Specs em `specs/`:

| status | quantidade |
|--------|-----------|
| approved | 12 |
| proposed | 0 |
| in-progress | 2 |
| deferred | 0 |
| rejected | 0 |
| superseded | 0 |

Entregues e arquivadas em `docs/features/`: 7 specs (`foundation`, `onboarding-questionnaire`,
`today-screen`, `weekly-review`, `insight-profile`, `reminders`, `backup-settings`). Subtarefas de épico
entregues: 3 (as três da `rules-engine`).

## Em andamento sem feature ativa

| id | roadmap | o que falta | por que não fecha | quem destrava |
|----|---------|-------------|-------------------|---------------|
| [`rules-engine`](rules-engine.md) | F1 | fixtures `life-reset-run-1/2` | `src/engine/__tests__/fixtures/` só tem `builders.ts`; as três subtarefas estão em `main` | você, transcrevendo as gravações (`docs/PENDING.md`) |
| [`illustrations`](illustrations.md) | F8 | as 32 cenas e as 4 telas do onboarding no app | as 36 entradas de `src/features/illustrations/scenes.ts:13` estão em `null`; as imagens estão em `docs/design/scenes/` | a `quest-card-scenes`, que fecha junto com ela |

As duas são **entrega parcial sem feature ativa**. Nenhuma tem tarefa de código a rodar sozinha: a
`rules-engine` espera a transcrição, e o que falta da `illustrations` é o primeiro item da
`quest-card-scenes`.

## Ordem recomendada

| # | id | roadmap | título | value | effort | depends_on | contends_on | Expo Go | pode rodar no `/cycle` |
|---|----|---------|--------|-------|--------|------------|-------------|---------|------------------------|
| 1 | [`quest-card-scenes`](quest-card-scenes.md) | F8 | Card de quest com a cena inteira | alto | M | illustrations (ver nota) | `src/ui/index.ts`, `src/ui/tokens.ts`, `app/(tabs)/today.tsx` | sim | sim |
| 2 | [`today-visual`](today-visual.md) | F3 | Hoje no visual do protótipo | alto | M | today-screen (entregue), quest-card-scenes | `app/(tabs)/today.tsx`, `src/ui/index.ts`, `src/ui/tokens.ts` | sim | sim |
| 3 | [`quest-detail`](quest-detail.md) | F3 | Detalhe e histórico da quest | alto | M | today-screen (entregue), quest-card-scenes | `app/_layout.tsx`, `app/(tabs)/today.tsx`, `app/(tabs)/insight.tsx` | sim | sim |
| 4 | [`celebrations`](celebrations.md) | F4 | Celebrações de dia, nível e hábito formado | médio | M | today-screen, weekly-review (entregues) | `app/_layout.tsx`, `app/(tabs)/today.tsx`, `src/ui/index.ts` | sim | sim |
| 5 | [`onboarding-polish`](onboarding-polish.md) | F2 | Boas-vindas e fechamento do onboarding | médio | P | onboarding-questionnaire, reminders (entregues) | `app/index.tsx`, `app/(onboarding)/plan-review.tsx`, `app/(onboarding)/health.tsx` | sim | sim |
| 6 | [`review-polish`](review-polish.md) | F4 | Revisão semanal no visual do protótipo | baixo | P | weekly-review (entregue) | `src/ui/index.ts` | sim | sim |
| 7 | [`insight-profile-polish`](insight-profile-polish.md) | F5 | Insight e Perfil no visual do protótipo | baixo | P | insight-profile (entregue), celebrations | `src/ui/index.ts` | sim | sim |
| 8 | [`settings-polish`](settings-polish.md) | F7 | Ajustes com confirmação e status do Apple Health | baixo | P | backup-settings (entregue) | `app/settings.tsx`, `src/ui/index.ts` | sim | sim |
| 9 | [`app-icon-splash`](app-icon-splash.md) | F8 | Ícone, abertura e texto das notificações | baixo | P | — | `app.json`, `package.json` | sim | com ressalva |
| 10 | [`milestones`](milestones.md) | F4 | Contrato, marcos de streak, fases e Dia 66 | médio | M | celebrations, onboarding-questionnaire (entregue) | `app/_layout.tsx`, `app/(tabs)/today.tsx`, `app/(onboarding)/plan-review.tsx` | sim | sim (regra no PRODUCT-SPEC desde 2026-11-11) |
| 11 | [`quantity-progress`](quantity-progress.md) | F3 | Progresso parcial em quests de quantidade | médio | M | today-screen (entregue) | `src/engine/types.ts`, `src/data/migrations/index.ts`, `app/(tabs)/today.tsx` | sim | sim (regra no PRODUCT-SPEC desde 2026-11-11) |
| 12 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não | não: build nativo e Xcode 26.4 |

Nota sobre a `quest-card-scenes`: o `depends_on` dela aponta para a `illustrations`, que está
`in-progress`. O que ela usa da `illustrations` (`Scene.tsx`, o registro de cenas e o teste do registro) está
em `main` desde a PR #2. O que falta da `illustrations` é justamente o primeiro item do corte da
`quest-card-scenes`. Por isso a dependência não bloqueia, e as duas fecham juntas.

Por que nessa ordem:

- `quest-card-scenes` primeiro: põe no app as 36 imagens que já existem, fecha a `illustrations` e define o
  card que a Hoje, o detalhe e a revisão usam. É a de maior valor com o menor risco: as imagens estão
  prontas e dentro do limite de peso.
- `today-visual` logo depois: cria a folha (bottom sheet) que `review-polish` reaproveita e resolve onde
  fica o Pular depois que o card muda.
- `quest-detail` antes das polish: a lista por quest do Insight (`insight-profile-polish`) leva a ela.
- `celebrations` antes de `insight-profile-polish` e `milestones`: cria a faixa de nível no motor e o padrão
  de tela cheia.
- `onboarding-polish`, `review-polish`, `insight-profile-polish` e `settings-polish` são pequenas e sem
  regra nova.
- `app-icon-splash` por último entre as executáveis: o resultado só aparece no build de desenvolvimento, o
  ícone precisa de arte, e o terceiro item contradiz o PRODUCT-SPEC (pergunta na spec).
- `milestones` e `quantity-progress`: as regras que faltavam entraram no PRODUCT-SPEC em 2026-11-11 (§ XP ›
  Streaks, § Fases dos 66 dias e § Catálogo › Quests de quantidade). A `milestones` entrega em duas fatias:
  contrato e marco primeiro, depois fases e Dia 66. O formato 3:2 da `quest-card-scenes` e o texto do
  lembrete da `app-icon-splash` também foram decididos no mesmo dia.
- `native-healthkit` exige Xcode 26.4 (hoje 26.2) e build de desenvolvimento; não roda no Expo Go nem no
  navegador.

## Fila sequencial para um workspace

Para o `/cycle` rodar uma atrás da outra no mesmo working tree, sem commit entre elas:

| ordem | id | por que nessa posição |
|-------|----|-----------------------|
| 1 | `quest-card-scenes` | sem bloqueio; destrava 2, 3 e 6 e fecha a `illustrations` |
| 2 | `today-visual` | precisa do card novo; cria a folha |
| 3 | `quest-detail` | precisa do card novo; a 7 liga nela |
| 4 | `celebrations` | dependências entregues; a 7 usa a faixa de nível |
| 5 | `onboarding-polish` | dependências entregues; toca só o onboarding |
| 6 | `review-polish` | reaproveita a folha da 2 e as cenas da 1 |
| 7 | `insight-profile-polish` | precisa da 4 (faixa) e da 3 (link) |
| 8 | `settings-polish` | dependência entregue; pequena |
| 9 | `app-icon-splash` | opcional; validação só pelo arquivo, item 3 com pergunta |

Ressalvas para essa fila:

- Da posição 2 em diante, o `depends_on` está satisfeito no working tree, não em `main`. Quem conferir o
  `depends_on` pelo critério "entregue e arquivada" vai ver a dependência aberta; a fila já leva isso em
  conta.
- As posições 1 a 4 mexem em `app/(tabs)/today.tsx`. Em sequência isso não conflita, mas o diff acumulado
  fica grande para revisar de uma vez.
- Cada spec da fila tem uma pergunta em aberto com recomendação. A da `quest-card-scenes` (formato 3:2 no
  lugar de 2,5:1) contradiz o texto atual do PRODUCT-SPEC § Ilustrações: a imagem pronta só existe em 3:2, e
  a mudança é visual, sem regra de motor.

## Lotes paralelos

Calculado em 2026-11-11 a partir do `contends_on` gravado em cada spec, depois da reconciliação. Entram as
specs `approved` com `depends_on` entregue, mais a `quest-card-scenes` pela nota acima. Ficam fora a
`milestones` e a `quantity-progress` (no cálculo, regra fora do PRODUCT-SPEC; entrou em 2026-11-11) e a `native-healthkit` (build nativo).

| lote | specs | o que toca | por que não colidem |
|------|-------|------------|---------------------|
| 1 | `quest-card-scenes`, `onboarding-polish`, `app-icon-splash` | barril e tokens da UI e a Hoje; entrada e fim do onboarding; `app.json` e `package.json` | `contends_on` disjuntos |
| 2 | `celebrations` | `app/_layout.tsx`, a Hoje, `src/ui/index.ts` | sozinha |
| 3 | `review-polish` | `src/ui/index.ts` | sozinha |
| 4 | `settings-polish` | `app/settings.tsx`, `src/ui/index.ts` | sozinha |

Fora do lote 1, nominalmente:

- `celebrations`: colide com a `quest-card-scenes` em `app/(tabs)/today.tsx` e em `src/ui/index.ts`.
- `review-polish` e `settings-polish`: colidem com a `quest-card-scenes` em `src/ui/index.ts`, e uma com a
  outra no mesmo arquivo. O barril da UI é o gargalo: quase toda spec visual acrescenta um componente nele.
- `today-visual`, `quest-detail` e `insight-profile-polish`: fora por `depends_on`, não por colisão.

Processo: só um workspace roda a auditoria (`/cycle --audit-only` ou o passo 1 do `/cycle`). Os demais usam
`--no-audit`, senão vários agents reescrevem este arquivo ao mesmo tempo.

Ressalva: `contends_on` disjunto reduz conflito, não elimina. Duas features ainda podem brigar num arquivo
que nenhuma das duas previu, como os dicionários de i18n.

## Gates (medidos em 2026-11-11, sobre `9795a2a`)

O workspace estava sem `node_modules`; `pnpm install --frozen-lockfile` antes de medir.

| gate | resultado |
|------|-----------|
| `pnpm check` | 296 arquivos, nenhuma correção, saída 0 |
| `pnpm typecheck` | sem erro, saída 0 |
| `pnpm test` | 40 arquivos, 981 testes passando, 4,1 s, saída 0 |

## Pendências e achados sem dono (conferidos em 2026-11-11)

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | aberta: `src/engine/__tests__/fixtures/` só tem `builders.ts` | você (`docs/PENDING.md`) |
| Abrir o app no Expo Go e percorrer F2 a F7 no iPhone (migrations `0002` a `0006`, lembretes, backup) | abertas, critérios 🔒 | você (`docs/PENDING.md`) |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2 | você (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file` mostra `x86_64`; neste shell `/opt/homebrew/bin/pnpm` vem antes no `PATH` | você (`docs/PENDING.md`) |
| Artes extras (classes, fases, medalhas, faixas) | aberta: nenhuma em `docs/design/scenes/` | você (`docs/PENDING.md`); nenhuma spec da fila espera por elas |
| `Invalid VFS state` no web ao abrir a URL de novo na mesma sessão (`DB_OPEN_FAILED`) | aberta: o `openDatabase` limpa a promessa em falha (`src/data/openDatabase.ts:23`), mas o OPFS não volta no mesmo documento. O contorno é `agent-browser reload` em vez de `open` (`docs/features/weekly-review/develop/handoff.md:173`, `docs/features/backup-settings/test/report.md:88`) | **sem dono**; afeta todo `/test` no navegador |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos (`src/engine/catalog/quests.ts:315` e `:319`) | aberta, sem regra no PRODUCT-SPEC | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 | abertas, adotadas como provisórias | você |
| Q11 (`avgSleepHours`) | fechada: `src/health/types.ts:10` | — |
| `getLatest` lança `SyntaxError` com JSON corrompido (`src/data/mappers/answersMapper.ts:25`, `profileMapper.ts:105`) | aberta, risco baixo: a importação valida o arquivo antes de gravar (`src/data/backup/validate.ts`), então só um banco corrompido chega ali | nenhum (aceita no review) |
| `AnswersRepository.save` grava sempre a versão atual do questionário | fechada para o backup: a restauração grava as linhas com a versão original (`src/data/repositories/BackupRepository.ts:76`) e o formato aceita versões de 1 até a atual (`src/data/backup/schema.ts:106`) | — |
| `STATE.md` de nove features (`rules-engine-planner`, `rules-engine-progression-xp`, `onboarding-questionnaire`, `today-screen`, `weekly-review`, `insight-profile`, `reminders`, `backup-settings`, `illustrations`) com `review` em `in-progress` | aberta: a PR #2 já está em `main`; o `/spec --sync` não edita `STATE.md` além do campo `spec:` | quem rodar o `/review` ou o `/observe` delas |
| Link "Spec de origem" no topo dos `analyze/plan.md` aponta para `specs/<id>.md`, que agora está em `docs/features/<slug>/spec.md` | aberta: vale para `foundation` e para as seis arquivadas nesta rodada | ninguém; é histórico (o plano registra a spec do momento) |
| `rescueQuests` (`src/engine/progression/rescue.ts:31`) só é chamada por teste | aberta: a regra do resgate que o app usa é `src/engine/reminders/rescue.ts:12` | `today-visual` (o aviso de resgate na Hoje) |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0; coberta pelo navegador | nenhum (fica registrada) |

Fechadas em auditorias anteriores e não reabertas: V2 (`A2` malformado), V3 (ordem das colunas de
`profiles`), `getBaseline` com janela de 0 dias, skills globais (`brainstorming`, `frontend-design` e
`ui-ux-pro-max` em `~/.claude/skills`, conferido de novo), `agent-browser` 0.27.0.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal.

## Entregues

| id | roadmap | título | entregue em | spec arquivada |
|----|---------|--------|-------------|----------------|
| `foundation` | F0 | Fundação do app | 2026-11-09 (`origin/main` em `9bfe226`) | [`docs/features/foundation/spec.md`](../docs/features/foundation/spec.md) |
| `onboarding-questionnaire` | F2 | Questionário e montagem do plano | 2026-11-10 (PR #2, `origin/main` em `9795a2a`) | [`docs/features/onboarding-questionnaire/spec.md`](../docs/features/onboarding-questionnaire/spec.md) |
| `today-screen` | F3 | Tela Hoje | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/today-screen/spec.md`](../docs/features/today-screen/spec.md) |
| `weekly-review` | F4 | Revisão semanal | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/weekly-review/spec.md`](../docs/features/weekly-review/spec.md) |
| `insight-profile` | F5 | Insight e Perfil | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/insight-profile/spec.md`](../docs/features/insight-profile/spec.md) |
| `reminders` | F6 | Lembretes | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/reminders/spec.md`](../docs/features/reminders/spec.md) |
| `backup-settings` | F7 | Backup e ajustes | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/backup-settings/spec.md`](../docs/features/backup-settings/spec.md) |

Subtarefas de épico entregues (a spec do épico continua em `specs/` até o último item):

| subtarefa | épico | entregue em | histórico |
|-----------|-------|-------------|-----------|
| `rules-engine-profile-catalog` | `rules-engine` | 2026-11-09 (PR #1, `9dc814c`) | [`docs/features/rules-engine-profile-catalog/`](../docs/features/rules-engine-profile-catalog/STATE.md) |
| `rules-engine-planner` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-planner/`](../docs/features/rules-engine-planner/STATE.md) |
| `rules-engine-progression-xp` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-progression-xp/`](../docs/features/rules-engine-progression-xp/STATE.md) |
