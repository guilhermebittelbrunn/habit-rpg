---
slug: baseline-current-frequency
title: "Você já faz isso?" por quest no plano (fatia 2 da engine-baseline-frequency)
spec: engine-baseline-frequency
branch: -
epic: -
updated: 2026-11-13 17:40
---

# Pipeline: "Você já faz isso?" por quest no plano

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-13 01:52 | analyze/plan.md | Fatia 2: no `if-then`, cada quest de frequência variável (menos abstinência, 16 do catálogo) pergunta quantos dias por semana você já faz, com a sugestão marcada (treino pela fatia 1, os outros em `DEFAULT_CURRENT_DAYS = 0`, provisória). A resposta vive em `QuestSelection.currentDays` na sessão e entra na `weekFrequency` por um 5º parâmetro opcional; só o efeito (semana 1) vai para o banco. Sem migration, sem regra nova, sem dependência nova. Regras BCF-R1 a BCF-R9, decisões BCF-D1 a BCF-D7, perguntas BCF-Q1 a BCF-Q6, pendências BCF-P1 a BCF-P3 |
| develop | done    | 2026-11-13 02:15 | develop/handoff.md | Motor com `asksCurrentDays`, `suggestedCurrentDays`, `currentDaysQuestion`, `setQuestCurrentDays` e o 5º parâmetro de `weekFrequency` (BCF-R1 a BCF-R9 com teste; sem resposta o plano é o de antes, provado contra a fórmula antiga); `CurrentDaysPicker` e o botão no `if-then`; `ifThen.currentDays` em pt-BR e en. Desvio: no teto 7 a última opção lê "7", sem "+". `pnpm gates` exit 0 (1619 testes) |
| review  | in-progress | 2026-11-13 02:30 | review/review.md | Nada bloqueante. Corrigido: largura mínima de 44 pt no `Chip` (o chip "0" media cerca de 43 pt) e o JSDoc de `CurrentDaysQuestion.max`. BCF-P1 a BCF-P3 no `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` exit 0. Branch atual fora do padrão; proposta `feat/baseline-current-frequency`. Plano de 6 commits |
| test    | done    | 2026-11-13 17:40 | test/criterios-aceite.md, test/report.md | 15 critérios ✅, 0 ❌, 3 🔒 (texto grande do iOS, VoiceOver, sugestão pelo HealthKit na F9). Sem resposta o plano sai igual ao de `HEAD` campo a campo; treino 4+ e meditar 5 chegam ao `plan_weeks` e à Hoje da semana 1; chips de 44 × 44 no SE, "7" sem "+" no teto 7, `aria-checked` só no marcado. BCF-Q6 medida: diário em 7× move o treino de força de domingo/quarta para sábado/terça. Duas observações baixas (toque repetido marca edição; seletor do último card abre sob o rodapé). `pnpm test` 78 arquivos, 1822 testes; teste novo `currentDaysCeiling.test.ts`. Porta 8091 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Slug próprio para a fatia 2; a fatia 1 está em `docs/features/engine-baseline-frequency/`. A spec continua
  `in-progress` com `feature: engine-baseline-frequency` e não foi editada.
- `src/engine/types.ts`, `src/engine/constants.ts`, `src/i18n/pt-BR.ts`, `src/i18n/en.ts` e `docs/SCREENS.md` estão
  alterados no working tree por outras features ainda não commitadas. As edições desta fatia nesses arquivos vão em
  blocos próprios.
