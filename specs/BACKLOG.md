# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria: 2026-11-09, contra `origin/main` em `9bfe226`. A F0 (`foundation`) está inteira em `main`
(a branch `feat/foundation` não tem commit fora dela) e foi arquivada nesta rodada.

## Contadores

Specs em `specs/`:

| status | quantidade |
|--------|-----------|
| approved | 9 |
| proposed | 0 |
| in-progress | 0 |
| deferred | 0 |
| rejected | 0 |
| superseded | 0 |

Entregues e arquivadas em `docs/features/`: 1.

## Ordem recomendada (v1)

| # | id | roadmap | título | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|-------|--------|------------|-------------|---------|
| 1 | [`rules-engine`](rules-engine.md) | F1 | Motor de regras | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim |
| 2 | [`onboarding-questionnaire`](onboarding-questionnaire.md) | F2 | Questionário e montagem do plano | alto | M | rules-engine | `src/ui/index.ts`, `app/_layout.tsx`, `app/index.tsx` | sim |
| 3 | [`today-screen`](today-screen.md) | F3 | Tela Hoje | alto | M | rules-engine, onboarding-questionnaire | `src/ui/index.ts`, `app/(tabs)/today.tsx` | sim |
| 4 | [`weekly-review`](weekly-review.md) | F4 | Revisão semanal | alto | M | today-screen | `src/ui/index.ts`, `src/data/migrations/index.ts`, `app/_layout.tsx` | sim |
| 5 | [`insight-profile`](insight-profile.md) | F5 | Insight e Perfil | médio | M | weekly-review | `src/ui/index.ts` | sim |
| 6 | [`reminders`](reminders.md) | F6 | Lembretes | médio | P | today-screen | `package.json`, `app.json`, `app/settings.tsx` | sim |
| 7 | [`backup-settings`](backup-settings.md) | F7 | Backup e ajustes | alto | M | onboarding-questionnaire, today-screen | `package.json`, `app/settings.tsx`, `app/(tabs)/today.tsx` | sim |
| 8 | [`illustrations`](illustrations.md) | F8 | Ilustrações | médio | M | today-screen | `src/ui/index.ts` | sim |
| 9 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | alto | G | onboarding-questionnaire, today-screen | `app.json`, `package.json` | não |

**Próxima:** `rules-engine`. É a única spec com o `depends_on` satisfeito, segue o roadmap (F1 depois da F0)
e todas as outras dependem dela, direta ou indiretamente. A própria spec recomenda tratá-la como épico com
três subtarefas (perfil e catálogo · planner · progressão e XP), porque o esforço é G.

## Lotes paralelos

Calculado em 2026-11-09 a partir do `contends_on` gravado em cada spec, depois da reconciliação.

| lote | specs | o que toca | por que não colide |
|------|-------|------------|--------------------|
| 1 | `rules-engine` | `src/data/migrations/index.ts` | sozinha no lote |

Por que o lote 1 tem uma spec só:

- Todas as outras ficam de fora **por `depends_on`, não por colisão**. `onboarding-questionnaire` espera a
  `rules-engine`; as demais esperam a `onboarding-questionnaire` ou a `today-screen`.
- `backup-settings` deixou de ser candidata a andar junto da `rules-engine`. Nesta auditoria o `depends_on`
  dela passou de `foundation` para `onboarding-questionnaire, today-screen`: o backup precisa das tabelas
  do motor, o "refazer o questionário" precisa da F2 e o lembrete de backup precisa da Hoje.
- Se a `rules-engine` virar épico, as subtarefas são sequenciais (o planner usa o perfil e o catálogo; a
  progressão usa o planner). Paralelizar dentro dela não compensa.

Mais adiante, quando as dependências forem caindo:

- `weekly-review`, `insight-profile`, `illustrations` e `onboarding-questionnaire` não andam juntas: todas
  mexem em `src/ui/index.ts`.
- `reminders` não anda junto de `backup-settings` (`package.json` e `app/settings.tsx`) nem de
  `native-healthkit` (`package.json` e `app.json`).
- `backup-settings` não anda junto da `today-screen` nem da `weekly-review` se o lembrete da revisão for para
  a Hoje: as três escrevem em `app/(tabs)/today.tsx`.
- Depois da F3, um lote possível é `reminders` + `illustrations`: `contends_on` disjuntos.

Processo: só um workspace roda a auditoria (`/cycle --audit-only` ou o passo 1 do `/cycle`). Os demais usam
`--no-audit`, senão três agents reescrevem este arquivo ao mesmo tempo.

Ressalva: `contends_on` disjunto reduz conflito, não elimina. Duas features ainda podem brigar num arquivo
que nenhuma das duas previu, como os dicionários de i18n.

## Pendências sem dono (conferidas em 2026-11-09)

| pendência | situação medida | dono |
|-----------|-----------------|------|
| `getBaseline(days, until)` desatualizado no `AGENTS.md` | fechada: `AGENTS.md:86` já traz a assinatura nova | — |
| Papel de acessibilidade do chip de idioma | fechada: `Chip` com `radio` e `aria-checked` (`src/ui/components/Chip.tsx:14`, `:37`) | — |
| Headers COOP/COEP no `metro.config.js` | fechada: o arquivo só registra `.wasm` | — |
| `getBaseline` com janela de 0 ou menos dias | fechada: teste em `src/health/__tests__/MockHealthProvider.test.ts:34` | — |
| Diff do `AGENTS.md` (camada de dados, `AppText`, cores provisórias) | fechada: `AGENTS.md:67`, `:107`, `:109` | — |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0; coberta pelo navegador | nenhum (fica registrada) |
| Skills globais `brainstorming`, `frontend-design`, `ui-ux-pro-max` | aberta: nenhuma das três em `~/.claude/skills` | você, antes da F2 (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file` ainda mostra `x86_64` | você (`docs/PENDING.md`) |
| Roteiro da F0 no iPhone (Expo Go, idioma ao reabrir, idioma do primeiro uso) | aberta | você (`docs/PENDING.md`) |

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal.

## Entregues

| id | roadmap | título | entregue em | spec arquivada |
|----|---------|--------|-------------|----------------|
| `foundation` | F0 | Fundação do app | 2026-11-09 (`origin/main` em `9bfe226`) | [`docs/features/foundation/spec.md`](../docs/features/foundation/spec.md) |
