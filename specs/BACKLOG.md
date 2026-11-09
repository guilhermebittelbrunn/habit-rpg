# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria: 2026-11-09, contra `main` em `d956ec6` (só o bootstrap; nenhum código de app em `main`).
O projeto Expo da F0 está sendo escrito na branch `feat/foundation` e ainda não conta como entrega.

## Contadores

| status | quantidade |
|--------|-----------|
| approved | 9 |
| proposed | 0 |
| in-progress | 1 |
| deferred | 0 |
| rejected | 0 |
| superseded | 0 |

## Ordem recomendada (v1)

| # | id | roadmap | título | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|-------|--------|------------|-------------|---------|
| 1 | [`foundation`](foundation.md) | F0 | Fundação do app | alto | M | — | — | sim |
| 2 | [`rules-engine`](rules-engine.md) | F1 | Motor de regras | alto | G | foundation | `src/data/migrations/index.ts` | sim |
| 3 | [`onboarding-questionnaire`](onboarding-questionnaire.md) | F2 | Questionário e montagem do plano | alto | M | rules-engine | `src/ui/index.ts`, `app/_layout.tsx` | sim |
| 4 | [`today-screen`](today-screen.md) | F3 | Tela Hoje | alto | M | rules-engine, onboarding-questionnaire | `src/ui/index.ts` | sim |
| 5 | [`weekly-review`](weekly-review.md) | F4 | Revisão semanal | alto | M | today-screen | `src/ui/index.ts`, `src/data/migrations/index.ts`, `app/_layout.tsx` | sim |
| 6 | [`insight-profile`](insight-profile.md) | F5 | Insight e Perfil | médio | M | weekly-review | `src/ui/index.ts` | sim |
| 7 | [`reminders`](reminders.md) | F6 | Lembretes | médio | P | today-screen | `package.json`, `app.json` | sim |
| 8 | [`backup-settings`](backup-settings.md) | F7 | Backup e ajustes | alto | M | foundation | `package.json` | sim |
| 9 | [`illustrations`](illustrations.md) | F8 | Ilustrações | médio | M | today-screen | `src/ui/index.ts` | sim |
| 10 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | alto | G | onboarding-questionnaire, today-screen | `app.json`, `package.json` | não |

**Próxima:** `foundation`, que já está em execução (`/analyze` concluído, `/develop` em andamento).
Continue com `/develop → /review → /test` e faça o merge em `main`. Nenhuma outra spec tem o `depends_on`
satisfeito antes disso. Depois do merge, a próxima é `rules-engine`.

## Lotes paralelos

Calculado em 2026-11-09 a partir do `contends_on` gravado em cada spec.

**Hoje não há lote elegível.** `foundation` está `in-progress` e todas as outras dependem dela, direta ou
indiretamente. Uma dependência só conta como satisfeita depois de mergeada em `main` e arquivada.

Previsão para depois do merge da F0 (recalcular na próxima auditoria):

| lote | specs | o que cada uma toca | por que não colidem |
|------|-------|---------------------|---------------------|
| 1 | `rules-engine`, `backup-settings` | `src/data/migrations/index.ts` · `package.json` | conjuntos de `contends_on` disjuntos |

- Ficam de fora do lote 1 todas as outras specs, **por `depends_on`, não por colisão**: dependem de
  `rules-engine` ou de `today-screen`.
- `backup-settings` só divide lote com `rules-engine` se você quiser adiantar a F7. A ordem do roadmap
  (F1 antes de F7) continua sendo o padrão para uma pessoa só.
- Mais adiante, `weekly-review` não anda junto de `insight-profile`, `illustrations` ou `onboarding-questionnaire`
  (todas mexem em `src/ui/index.ts`), e `reminders` não anda junto de `backup-settings` nem de
  `native-healthkit` (`package.json`).

Processo: só um workspace roda a auditoria (`/cycle --audit-only` ou o passo 1 do `/cycle`). Os demais usam
`--no-audit`, senão três agents reescrevem este arquivo ao mesmo tempo.

Ressalva: `contends_on` disjunto reduz conflito, não elimina. Duas features ainda podem brigar num arquivo
que nenhuma das duas previu, como os dicionários de i18n.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal.

## Entregues

_(nenhuma ainda; specs entregues são movidas para `docs/features/<slug>/spec.md`)_
