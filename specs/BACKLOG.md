# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria: 2026-11-09, contra `origin/main` em `9dc814c`. Desde a auditoria anterior (`9bfe226`)
entrou em `main` a PR #1, com a subtarefa 1 do épico `rules-engine` (perfil e catálogo). A spec
`rules-engine` passou para `in-progress` e continua em `specs/`: faltam as subtarefas 2 e 3.

## Contadores

Specs em `specs/`:

| status | quantidade |
|--------|-----------|
| approved | 19 |
| proposed | 0 |
| in-progress | 1 |
| deferred | 0 |
| rejected | 0 |
| superseded | 0 |

Entregues e arquivadas em `docs/features/`: 1 spec (`foundation`). Subtarefas de épico entregues: 1
(`rules-engine-profile-catalog`).

## Ordem recomendada (v1)

| # | id | roadmap | título | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|-------|--------|------------|-------------|---------|
| 1 | [`rules-engine`](rules-engine.md) | F1 | Motor de regras (épico, 1 de 3 entregue) | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim |
| 2 | [`onboarding-questionnaire`](onboarding-questionnaire.md) | F2 | Questionário e montagem do plano | alto | M | rules-engine | `src/ui/index.ts`, `app/_layout.tsx`, `app/index.tsx` | sim |
| 3 | [`today-screen`](today-screen.md) | F3 | Tela Hoje | alto | M | rules-engine, onboarding-questionnaire | `src/ui/index.ts`, `app/(tabs)/today.tsx` | sim |
| 4 | [`weekly-review`](weekly-review.md) | F4 | Revisão semanal | alto | M | today-screen | `src/ui/index.ts`, `src/data/migrations/index.ts`, `app/_layout.tsx` | sim |
| 5 | [`insight-profile`](insight-profile.md) | F5 | Insight e Perfil | médio | M | weekly-review | `src/ui/index.ts` | sim |
| 6 | [`reminders`](reminders.md) | F6 | Lembretes | médio | P | today-screen | `package.json`, `app.json`, `app/settings.tsx` | sim |
| 7 | [`backup-settings`](backup-settings.md) | F7 | Backup e ajustes | alto | M | onboarding-questionnaire, today-screen | `package.json`, `app/settings.tsx`, `app/(tabs)/today.tsx` | sim |
| 8 | [`illustrations`](illustrations.md) | F8 | Ilustrações | médio | M | today-screen | `src/ui/index.ts` | sim |
| 9 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | alto | G | onboarding-questionnaire, today-screen | `app.json`, `package.json` | não |

### Subtarefas do épico `rules-engine`

Slugs definidos na §11 do plano da subtarefa 1
([`docs/features/rules-engine-profile-catalog/analyze/plan.md`](../docs/features/rules-engine-profile-catalog/analyze/plan.md)).

| # | slug | entrega | situação |
|---|------|---------|----------|
| 1 | `rules-engine-profile-catalog` | tipos, constantes, questionário, perfil, catálogo, migration 2 (`answers`, `profiles`) | entregue, `origin/main` em `9dc814c` |
| 2 | `rules-engine-planner` | planner da semana 1 (8 passos), nível de dose, pontuação, distribuição, fixtures `life-reset-run-1/2`, migration 3 | próxima |
| 3 | `rules-engine-progression-xp` | rampa, revisão semanal, graduação, resgate, limite do sono, XP, níveis, streaks, projeção do Dia 66, migration 4 | depois da 2 |

**Próxima:** `rules-engine-planner`. É a única tarefa com dependência satisfeita: as specs `approved`
esperam a `rules-engine` inteira, direta ou indiretamente, e a subtarefa 3 usa o planner. Segue o roadmap
(F1 antes da F2) e desbloqueia a F2, que precisa do plano da semana 1 e da tabela `program`.

### Próximas três tarefas, em ordem

| ordem | tarefa | depends_on | por quê nessa posição |
|-------|--------|------------|-----------------------|
| 1 | `rules-engine-planner` (subtarefa 2) | subtarefa 1 (em `main`) | única com dependência satisfeita; a 3 e a F2 precisam dela |
| 2 | `rules-engine-progression-xp` (subtarefa 3) | subtarefa 2 | fecha a `rules-engine` e satisfaz o `depends_on` literal da F2; mantém as migrations 3 e 4 na numeração do plano |
| 3 | `onboarding-questionnaire` (F2) | rules-engine inteira | primeira tela que usa o motor; o roadmap manda F2 depois da F1 |

Ressalvas para quem roda as três em sequência:

- Nenhuma das três entra em `main` sem você aprovar commit e merge. A segunda e a terceira vão partir de uma
  base que ainda não contém a anterior, a menos que o ciclo empilhe as branches (subtarefa 3 sobre a 2, F2
  sobre a 3). O `TASK-PIPELINE.md` § Épicos prevê a branch do épico `feat/rules-engine` para isso.
- A subtarefa 2 começa sem as fixtures `life-reset-run-1/2` se as gravações não forem transcritas antes
  (pendência aberta em `docs/PENDING.md`). Ela segue sem elas e o primeiro "sinal de pronto" da spec fica
  aberto.
- A F2 poderia vir antes da subtarefa 3, porque só precisa do planner (perfil, plano da semana 1 e
  `program`). A ordem acima mantém o roadmap e o `depends_on` gravado; inverter traria a primeira tela
  um passo mais cedo, ao custo de renumerar a migration 4 do plano do épico.

## Specs do protótipo de telas (approved, 2026-11-10)

Onze specs saíram da prototipação das telas ([`docs/SCREENS.md`](../docs/SCREENS.md) e
[`docs/design/`](../docs/design/README.md)). Elas partem do que este workspace já implementa das F2 a F8
e pedem só o que falta para a tela ficar como o protótipo, ou a regra que nenhuma tela mostrava. Todas
foram aprovadas na triagem de 10/11/2026. As lacunas que deram origem a elas estão em
[`research/screen-gaps.md`](research/screen-gaps.md).

Esta seção não é uma auditoria. As F2 a F8 estão implementadas neste workspace, com o `/review` ainda
aberto, e as specs delas continuam `approved` até o `/spec --sync` conferir o código.

| # | id | roadmap | título | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|-------|--------|------------|-------------|---------|
| 1 | [`quest-card-scenes`](quest-card-scenes.md) | F8 | Card de quest com a cena inteira | alto | M | illustrations | `src/ui/index.ts`, `src/ui/tokens.ts` | sim |
| 2 | [`today-visual`](today-visual.md) | F3 | Hoje no visual do protótipo | alto | M | today-screen, quest-card-scenes | `app/(tabs)/today.tsx`, `src/ui/index.ts` | sim |
| 3 | [`quest-detail`](quest-detail.md) | F3 | Detalhe e histórico da quest | alto | M | today-screen, quest-card-scenes | `app/_layout.tsx`, `app/(tabs)/today.tsx` | sim |
| 4 | [`celebrations`](celebrations.md) | F4 | Celebrações de dia, nível e hábito formado | médio | M | today-screen, weekly-review | `app/_layout.tsx`, `app/(tabs)/today.tsx` | sim |
| 5 | [`milestones`](milestones.md) | F4 | Contrato, marcos de streak, fases e Dia 66 | médio | M | celebrations, onboarding-questionnaire | `app/_layout.tsx`, `app/(tabs)/today.tsx` | sim |
| 6 | [`onboarding-polish`](onboarding-polish.md) | F2 | Boas-vindas e fechamento do onboarding | médio | P | onboarding-questionnaire, reminders | `app/index.tsx` | sim |
| 7 | [`review-polish`](review-polish.md) | F4 | Revisão semanal no visual do protótipo | baixo | P | weekly-review | — | sim |
| 8 | [`insight-profile-polish`](insight-profile-polish.md) | F5 | Insight e Perfil no visual do protótipo | baixo | P | insight-profile, celebrations | `src/ui/index.ts` | sim |
| 9 | [`settings-polish`](settings-polish.md) | F7 | Ajustes com confirmação e status do Apple Health | baixo | P | backup-settings | `app/settings.tsx` | sim |
| 10 | [`quantity-progress`](quantity-progress.md) | F3 | Progresso parcial em quests de quantidade | médio | M | today-screen | `src/engine/types.ts`, `src/data/migrations/index.ts`, `app/(tabs)/today.tsx` | sim |
| 11 | [`app-icon-splash`](app-icon-splash.md) | F8 | Ícone, abertura e texto das notificações | baixo | P | — | `app.json` | sim |

Por que nessa ordem:

- `quest-card-scenes` vem primeiro porque põe as 32 cenas e as 4 telas do onboarding no app e define o card que a Hoje, o
  detalhe e a revisão reaproveitam.
- `today-visual` cria a folha (bottom sheet) que `review-polish` e `onboarding-polish` usam.
- `celebrations` define o padrão de tela cheia que `milestones` repete.
- `milestones` e `quantity-progress` têm regras ainda fora do PRODUCT-SPEC (perguntas em aberto em cada
  spec). Elas só vão para o `/analyze` depois de a regra entrar lá.

Colisões: `today-visual`, `quest-detail`, `celebrations`, `milestones` e `quantity-progress` escrevem em
`app/(tabs)/today.tsx` e não andam juntas. `onboarding-polish`, `review-polish`, `settings-polish` e
`app-icon-splash` têm `contends_on` disjuntos entre si e podem formar um lote.

Mudanças no PRODUCT-SPEC já aplicadas nesta rodada: § Catálogo de quests, a coluna Auto-conclusão passou a
dizer "Manual" nas quests de escrita e de tempo, com a nota de que escrever e cronometrar no app ficam
para a v2; § XP, atributos e níveis ganhou as faixas de nível (visual do personagem nos níveis 1, 5, 9 e
13), usadas pela `celebrations` e pela `insight-profile-polish`. Mudança proposta e ainda não aplicada: § Ilustrações, formato do card de 2,5:1 para cena 3:2
com ponto de foco (pergunta da `quest-card-scenes`).

## Lotes paralelos

Calculado em 2026-11-09 a partir do `contends_on` gravado em cada spec, depois da reconciliação.

| lote | specs | o que toca | por que não colide |
|------|-------|------------|--------------------|
| 1 | `rules-engine` (subtarefa `rules-engine-planner`) | `src/data/migrations/index.ts` | sozinha no lote |

Por que o lote 1 tem uma tarefa só:

- Pela regra do cálculo, nenhuma spec é elegível: a `rules-engine` está `in-progress` e todas as `approved`
  dependem dela. O trabalho executável é a próxima subtarefa do épico, que entra no lote no lugar da spec.
- `onboarding-questionnaire` fica de fora **por `depends_on`, não por colisão**: o `contends_on` dela é
  disjunto do da `rules-engine`. As demais esperam a `onboarding-questionnaire` ou a `today-screen`.
- Dentro do épico, as subtarefas 2 e 3 não andam juntas: a 3 usa o planner e as duas criam migration em
  `src/data/migrations/index.ts`.

Mais adiante, quando as dependências forem caindo:

- `weekly-review`, `insight-profile`, `illustrations` e `onboarding-questionnaire` não andam juntas: todas
  mexem em `src/ui/index.ts`.
- `onboarding-questionnaire` passa a disputar `src/data/migrations/index.ts` se guardar o rascunho na
  tabela `answers`, como a própria spec recomenda. Ela só começa depois do épico, então isso não entrou no
  `contends_on` dela.
- `reminders` não anda junto de `backup-settings` (`package.json` e `app/settings.tsx`) nem de
  `native-healthkit` (`package.json` e `app.json`).
- `backup-settings` não anda junto da `today-screen` nem da `weekly-review` se o lembrete da revisão for para
  a Hoje: as três escrevem em `app/(tabs)/today.tsx`.
- Depois da F3, um lote possível é `reminders` + `illustrations`: `contends_on` disjuntos.

Processo: só um workspace roda a auditoria (`/cycle --audit-only` ou o passo 1 do `/cycle`). Os demais usam
`--no-audit`, senão três agents reescrevem este arquivo ao mesmo tempo.

Ressalva: `contends_on` disjunto reduz conflito, não elimina. Duas features ainda podem brigar num arquivo
que nenhuma das duas previu, como os dicionários de i18n.

## Gates (medidos em 2026-11-09, sobre `9dc814c`)

O workspace estava sem `node_modules`; `pnpm install --frozen-lockfile` antes de medir.

| gate | resultado |
|------|-----------|
| `pnpm check` | 88 arquivos, nenhuma correção, saída 0 |
| `pnpm typecheck` | sem erro, saída 0 |
| `pnpm test` | 12 arquivos, 200 testes passando, saída 0 |

## Pendências e achados sem dono (conferidos em 2026-11-09)

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset (fixtures `life-reset-run-1/2`) | aberta: nenhum arquivo em `docs/`, `specs/` ou `src/` traz as respostas; `src/engine/__tests__/fixtures/` só tem `builders.ts` | você, antes do `/analyze` de `rules-engine-planner` (`docs/PENDING.md`) |
| Abrir o app no Expo Go depois da subtarefa 1 (migration `0002` no SQLite nativo) | aberta, critério 🔒 | você (`docs/PENDING.md`) |
| `Invalid VFS state` ao navegar no web: 2 de 6 navegações com `open` caíram em `errors.DB_OPEN_FAILED` e "Tentar de novo" não recupera | aberta: o `retry` de `src/features/app/useAppBootstrap.ts:52` chama o mesmo `openDatabase` (`src/data/openDatabase.ts:20`) no mesmo worker; nenhuma spec cobre | **sem dono**; afeta todo `/test` no navegador (ver perguntas) |
| Q12: `post_meal_walk` tem meta em minutos e vínculo de passos (`src/engine/catalog/quests.ts:315` e `:319`) | aberta, sem regra no `PRODUCT-SPEC.md` | `rules-engine-progression-xp` e `native-healthkit` |
| Q1 a Q11 do plano da subtarefa 1 (soma Health + resposta, desempate, arredondamento, tabela de âncoras e versões mínimas, filtros de B4, `acordar` 6×, S9 "60+", nomes pt-BR, substituto de games, `avgSleepHours`) | abertas, adotadas como provisórias | você; Q11 passa para a `onboarding-questionnaire` |
| `getLatest` lança `SyntaxError` com JSON corrompido (`src/data/mappers/answersMapper.ts:25`, `profileMapper.ts:105`) | aberta, aceita no review | `backup-settings` (validação do import) |
| `AnswersRepository.save` grava sempre a versão atual do questionário (`src/data/repositories/AnswersRepository.ts:21`) | aberta, aceita no review (D13) | `backup-settings` (restaurar respostas antigas) |
| V2: `A2` malformado vindo do banco | fechada: `Array.isArray` em `src/engine/questionnaire/visibility.ts:7`, testes em `src/engine/__tests__/questionnaire.test.ts:258` e `:267` | — |
| V3: ordem das colunas de `profiles` | fechada: teste com valores distintos em `src/data/__tests__/ProfileRepository.test.ts:67` | — |
| `STATE.md` da subtarefa 1 com nota velha ("O `review` segue `in-progress` até os commits") | aberta: a tabela já marca `review` como `done` e a PR #1 está em `main`; `observe` segue `pending` (opcional) | quem rodar o `/observe` dela |
| Skills globais `brainstorming`, `frontend-design`, `ui-ux-pro-max` | aberta: só `humanizer` em `~/.claude/skills` | você, antes da F2 (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file` ainda mostra `x86_64` (neste shell, `which pnpm` já aponta para `/opt/homebrew/bin/pnpm`) | você (`docs/PENDING.md`) |
| Roteiro da F0 no iPhone (Expo Go, idioma ao reabrir, idioma do primeiro uso) | aberta | você (`docs/PENDING.md`) |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0; coberta pelo navegador | nenhum (fica registrada) |

Fechadas em auditorias anteriores e reconferidas: `getBaseline(days, until)` no `AGENTS.md:88`; `Chip` com
papel `radio` e `aria-checked` (`src/ui/components/Chip.tsx:14`, `:37`); `metro.config.js` sem COOP/COEP;
`getBaseline` com janela de 0 ou menos dias (`src/health/__tests__/MockHealthProvider.test.ts:34`); camada de
dados, `AppText` e cores provisórias no `AGENTS.md` (`:67`, `:111`, `:109`).

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal.

## Entregues

| id | roadmap | título | entregue em | spec arquivada |
|----|---------|--------|-------------|----------------|
| `foundation` | F0 | Fundação do app | 2026-11-09 (`origin/main` em `9bfe226`) | [`docs/features/foundation/spec.md`](../docs/features/foundation/spec.md) |

Subtarefas de épico entregues (a spec do épico continua em `specs/` até a última):

| subtarefa | épico | entregue em | histórico |
|-----------|-------|-------------|-----------|
| `rules-engine-profile-catalog` | `rules-engine` | 2026-11-09 (PR #1, `origin/main` em `9dc814c`) | [`docs/features/rules-engine-profile-catalog/`](../docs/features/rules-engine-profile-catalog/STATE.md) |
