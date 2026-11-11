---
slug: engine-baseline-frequency
title: Semana 1 a partir do que você já treina, com dias e meta subindo separados
spec: engine-baseline-frequency
branch: -
epic: -
updated: 2026-11-11
---

# Pipeline: Semana 1 a partir do que você já treina

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 12:05 | analyze/plan.md | Fatia 1: B2 em dias por semana (`days_0` a `days_4_plus`, convertido no passo 1 da `questionnaire-v2`); treino parte de max(dose, dias atuais) até o alvo, com Apple Health real vencendo B2 e dado simulado ignorado (`PlannerInput.healthSource`); dias sobem desde a 1ª revisão aprovada e a meta só na semana 4 (`DAYS_RAMP_START_QUEST_WEEK`); card da revisão com `newDay` e `goalRaised`; fileira dos dias da semana 1 no `if-then` (`weekOneDays` + `WeekOneDays`, reaproveitáveis pela `journey-summary`). Sem migration, sem dependência nova. Regras BF-R1 a BF-R13, decisões BF-D1 a BF-D8, perguntas BF-Q1 a BF-Q7, pendências BF-P1 a BF-P4 |
| develop | done    | 2026-11-11 12:32 | develop/handoff.md | B2 em faixas de dias com conversão da versão 1 no passo `v1ToV2`; `currentTrainingDays` (Apple Health real vence B2, simulado não conta) e `weekFrequency` com dias de treino; revisão com `goalUp`/`dayUp` separados e card com `newDay`/`goalRaised`; `WeekOneDays` no `if-then` e linha "o que subiu" na revisão. Três testes de progressão mudaram de propósito (BF-R8). `pnpm gates`: 0 erros no Biome, `tsc` limpo, 60 arquivos e 1333 testes. Constantes provisórias: `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS`, `DAYS_RAMP_START_QUEST_WEEK` |
| review  | in-progress | 2026-11-11 12:40 | review/review.md | Nenhum bloqueante; `goalRaised` passou a exigir que a meta mude (o arredondamento deixava "Meta nova" com a mesma meta); constantes provisórias registradas (BF-Q1); 0 treino medido vencendo B2 depois da F9 virou decisão em aberto; `pnpm check` e `pnpm typecheck` limpos; BF-P1 unido à QV-P2, BF-P2 à QV-P4, BF-P3 e BF-P4 novos no `docs/PENDING.md`; branch fora do padrão, nome proposto `feat/onboarding-journey`; plano com 13 commits que junta o motor com a `questionnaire-v2` |
| test    | done | 2026-11-11 | test/criterios-aceite.md | 11 ✅, 0 ❌, 3 🔒. Teste novo: meta arredondada sem "Meta nova" (`weeklyReview.test.ts`, com mutação). 4× com "4 dias ou mais", simulado sem vencer B2, "Um dia a mais" e "Meta nova" na revisão das semanas 1 e 4 conferidos no navegador. Achado fora do escopo: "Já está na meta." num passo arredondado. O harness bloqueou a gravação do `test/report.md`; o conteúdo foi devolvido ao orquestrador |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Entra depois da `questionnaire-v2`, na mesma branch, e divide com ela a versão 2 do questionário. O `/develop`
  parte do código com `upgradeAnswers` e os sinais em lista já feitos.
- A `journey-summary` entra depois e deve reaproveitar `weekOneDays` (motor) e `WeekOneDays` (feature) no bloco
  "Sua semana 1" (plano, §10.7).
