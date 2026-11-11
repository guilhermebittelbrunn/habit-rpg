---
slug: journey-summary
title: Resumo da jornada e data de início no fim do onboarding
spec: journey-summary
branch: -
epic: -
updated: 2026-11-11
---

# Pipeline: Resumo da jornada e data de início

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 11:54 | analyze/plan.md | Tela `/journey-summary` depois da revisão do plano: Dia 1 e Dia 66, seletor de 15 dias (hoje até hoje + 14, `START_DATE_MAX_DAYS_AHEAD` provisória), semana 1 com N× e dias em `CalendarGrid`, radar do Dia 1 com a projeção do Dia 66 pela regra do Insight. A gravação sai da revisão e vai para o resumo, com a data ajustada por `clampStartDate`. Hoje antes do Dia 1 mostra "Começa em N dias" e as quests do Dia 1 só para leitura; Insight projeta pela semana 1 antes do início. Sem migration, sem dependência nova. Decisões JS-D1 a JS-D15, perguntas JS-Q1 a JS-Q8, pendência JS-P1 |
| develop | done    | 2026-11-11 13:10 | develop/handoff.md | `/journey-summary` grava o programa com o Dia 1 escolhido (hoje até hoje + 14, `START_DATE_MAX_DAYS_AHEAD` provisória); semana 1 reusa `WeekOneDays`; Hoje mostra "Começa em N dias" antes do Dia 1; Insight projeta pela semana 1. Sem migration. `pnpm gates` limpo (1351 testes) |
| review  | in-progress | 2026-11-11 13:20 | review/review.md | Nenhum bloqueante. O rascunho do plano passou a limitar o Dia 1 pelo dia corrente, como o resumo (antes divergia depois da meia-noite); dois nits corrigidos. `composePlan` movido sem mudança além do `trainingDays` da baseline. `pnpm check` e `pnpm typecheck` limpos. JS-P1 no `docs/PENDING.md`. Branch fora do padrão, nome proposto `feat/onboarding-journey`. Plano com 7 commits de código, os ajustes de hunk nos planos anteriores e o `SCREENS.md` movido para depois do código |
| test    | done | 2026-11-11 | test/criterios-aceite.md | 17 ✅, 0 ❌, 4 🔒. Rodada 2 reteste dos dois ❌ da rodada 1, corrigidos pelo revisor: a opção escolhida no fim do seletor aparece sem rolar ao voltar (390 e 375) e o aviso da Hoje saiu sem ponto duplo em pt-BR e en. `pnpm test` 1.405 passando. Fluxo resumo → contrato → Hoje sem regressão |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. A branch fica a cargo do
  `revisor-codigo`; a atual (`guilhermebittelbrunn/iphone-app-setup`) não é protegida.
- Os ids são locais (`JS-D`, `JS-Q`, `JS-P`) porque `onboarding-language-toggle`, `questionnaire-v2` e
  `engine-baseline-frequency` entram antes na mesma branch e podem ocupar a série global. O `/review` renumera.
- Pré-condição do `/develop` (plano, §10.0): conferir `composePlan`/`PlannerInput` e a tela do plano depois da
  `engine-baseline-frequency`, e reusar a fileira de dias da semana 1 se ela já tiver sido criada.
