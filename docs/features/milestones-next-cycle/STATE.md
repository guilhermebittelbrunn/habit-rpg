---
slug: milestones-next-cycle
title: Ciclo seguinte com as quests em formação (milestones, fatia 2c)
spec: milestones
branch: feat/milestones-next-cycle
epic: -
updated: 2026-11-13 20:40
---

# Pipeline: Ciclo seguinte com as quests em formação

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-13 19:56 | analyze/plan.md | Fatia 2c da `milestones`: o `CycleEnd` ganha "Começar o próximo ciclo", que cria o programa seguinte com as quests ativas da última semana (meta atingida como novo início da faixa, mesmos dias da semana, `startDate` da quest mantido para ela não voltar à versão mínima nem ao lembrete diário), Dia 1 no dia do toque, contrato e compromisso zerados pelo `/contract`; refazer o questionário vira a ação secundária. Formados de todos os programas no Perfil e atributos do Dia 1 partindo do fim do ciclo anterior (mesmo perfil). Sem migration e sem mudança no backup. Decisões NC-D1 a NC-D20, regras NC-R1 a NC-R11 (quatro provisórias), perguntas NC-Q1 a NC-Q11, pendências NC-P1 e NC-P2 |
| develop | done    | 2026-11-13 20:11 | develop/handoff.md | `nextCycle` no motor (32 testes), `createNextCycle` idempotente numa transação, botão "Começar o próximo ciclo" no `CycleEnd` com o questionário como alternativa, revisão pendente redireciona, formados de todos os programas e atributos do Dia 1 do ciclo. Sem migration. Desvio: `accessibilityHint` no `Button`. `pnpm gates`: 1868 testes passando |
| review  | done        | 2026-11-13 20:40 | review/review.md | Nada bloqueante. Um ajuste de texto em inglês (`nextNote`). `pnpm check` e `pnpm typecheck` passam. Branch proposta `feat/milestones-next-cycle` (a atual não segue o padrão); os seis `git mv` de specs já estão no índice e vão no commit `docs(specs)`. Plano de 12 commits |
| test    | done    | 2026-11-13 20:36 | test/report.md, test/criterios-aceite.md | NC-T1 a NC-T14 percorridos no `pnpm web` (390 e 375, pt-BR e en), nenhuma falha; reversão da transação provada no OPFS. 3 testes novos em `nextCycle.test.ts` (resgate e fase no ciclo novo); `pnpm test` 1871 passando. 🔒 SQLite nativo, lembretes, VoiceOver e relógio real (NC-P2). Pergunta nova: a streak da quest que segue recomeça no ciclo novo |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção adotada.
- O `contends_on` provável da spec (`src/engine/planner/compose.ts`) não se confirma: a função nova fica em
  `src/engine/progression/nextCycle.ts`. Os arquivos disputados são `app/cycle-end.tsx`,
  `src/features/milestones/CycleEndView.tsx`, `useCycleEnd.ts`, `src/engine/insight/cycle.ts` e `formed.ts`.
- Para o `/test` chegar ao fim do ciclo: relógio deslocado pelo `hrpgClockOffsetMs` e banco alterado pelo console,
  como no `/test` da `milestones-phases` (seção 10 do plano).
