# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria: 2026-11-09 (criação do repositório; nenhum código ainda).

## Contadores

| status | quantidade |
|--------|-----------|
| approved | 10 |
| proposed | 0 |
| in-progress | 0 |
| deferred | 0 |
| rejected | 0 |
| superseded | 0 |

## Ordem recomendada (v1)

| # | id | roadmap | título | value | effort | depends_on | Expo Go |
|---|----|---------|--------|-------|--------|------------|---------|
| 1 | [`foundation`](foundation.md) | F0 | Fundação do app | alto | M | — | sim |
| 2 | [`rules-engine`](rules-engine.md) | F1 | Motor de regras | alto | G | foundation | sim |
| 3 | [`onboarding-questionnaire`](onboarding-questionnaire.md) | F2 | Questionário e montagem do plano | alto | M | rules-engine | sim |
| 4 | [`today-screen`](today-screen.md) | F3 | Tela Hoje | alto | M | rules-engine, onboarding-questionnaire | sim |
| 5 | [`weekly-review`](weekly-review.md) | F4 | Revisão semanal | alto | M | today-screen | sim |
| 6 | [`insight-profile`](insight-profile.md) | F5 | Insight e Perfil | médio | M | weekly-review | sim |
| 7 | [`reminders`](reminders.md) | F6 | Lembretes | médio | P | today-screen | sim |
| 8 | [`backup-settings`](backup-settings.md) | F7 | Backup e ajustes | alto | M | foundation | sim |
| 9 | [`illustrations`](illustrations.md) | F8 | Ilustrações | médio | M | today-screen | sim |
| 10 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | alto | G | onboarding-questionnaire, today-screen | não |

**Próxima:** `foundation` → `/analyze foundation`.

## Lotes paralelos

Depois da F3, `weekly-review`, `reminders`, `backup-settings` e `illustrations` não disputam arquivo
(`contends_on` vazio) e podem andar em worktrees separados. Num repo de uma pessoa, a ordem acima basta.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal.

## Entregues

_(nenhuma ainda — specs entregues são movidas para `docs/features/<slug>/spec.md`)_
