---
slug: weekly-review
title: Revisão semanal
spec: weekly-review
branch: feat/weekly-review (proposta; checkout atual guilhermebittelbrunn/cycle-3-tarefas)
epic: -
updated: 2026-11-10 05:10
---

# Pipeline: Revisão semanal

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 02:40 | analyze/plan.md | F4: revisão antes da Hoje no dia seguinte ao fim da semana, com notas opcionais (1 a 10 e 1 a 5), resultado por quest com a meta de agora e da próxima semana, pergunta com pausar/trocar/remover, sugestão e gravação numa transação pelo `ReviewRepository.save`; motor com R165 a R171 (`pendingReview`, `reviewedWeekPlan`, `reviewCards`, `ratePercent`, escolhas, alternativas na pergunta), R172 na saúde (`meanSleepHours`, cenário `shortSleep`); mapper com `rampSteps` ausente; sem migration; decisões D115 a D146; 4 perguntas provisórias (Q63 a Q66) |
| develop | done    | 2026-11-10 03:20 | develop/handoff.md | Motor (`pending`, `cards`, `choices`, R168), mapper com `rampSteps` 0, `meanSleepHours` e cenário `shortSleep`, telas `/review` e `/review/result`, lembrete na Hoje e `review.*` em pt-BR e en; 2 decisões do plano corrigidas (escolhas obsoletas descartadas no motor; adiamento por erro sem laço); `pnpm gates` com 793 testes |
| review  | in-progress | 2026-11-10 05:10 | review/review.md | Nenhum 🔴; 2 🟡 corrigidos (`reviewChoicesOf` seguia a ordem das chaves de `decisions`; "Ir para Hoje" no erro do resultado voltava para a revisão). Rodada 1: D1 a D4 do `/test` corrigidos (`Chip` quebra rótulo longo; `suggestionStart` no motor e "Começa com:" no card da sugestão; `advanceHold` nulo quando a mínima muda; "Próxima semana" some quando a quest sai do plano); `weeklyReview.test.ts` com 48 testes; `pnpm check` e `pnpm typecheck` limpos; plano de commits 46 a 57 (commit `ui` novo no 51) e correções nos commits 11, 15, 25, 29, 34, 41, 42 e 43 |
| test    | done    | 2026-11-10 05:30 | test/report.md, test/criterios-aceite.md | Duas rodadas: a 1ª achou D1 a D4 (chip cortado, sugestão prometendo versão mínima, frase da semana 4 na saída da mínima, "Próxima semana" com pausar/remover/trocar); a 2ª re-mediu as correções do revisor e passou. Final: 36 ✅, 0 ❌, 5 🔒 (iPhone, P7); suíte 800 (3 testes novos do /test no commit 46); porta 8081 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões estão em D115 a D146; as que
  dependem do usuário, em Q63 a Q66.
- Base: o épico `rules-engine`, a F2 e a F3 estão no working tree sem commit. A §10.8 do plano lista os 19
  arquivos deles que a F4 altera. O estado anterior à F4 está em `.context/checkpoints/04-today-screen/files/`,
  que o `/develop` só leu; o handoff lista o trecho da F4 em cada um.
- A spec diz que `reviewWeek` "ainda não existe"; o código manda (D116). O `/spec --sync` corrige.
- Pontos herdados do épico resolvidos aqui: revisão sem quest ativa não é oferecida (D119); semana pulada é
  revisada com o número dela (D120); sugestão e troca não podem apontar para a mesma quest (D129); avanço sem
  movimento explicado no card (D126); `rampSteps` ausente vira 0 no mapper (D132). A graduação nas semanas 1 a 3
  continua permitida e virou a Q64.
- Fica de fora: gráficos e a lista "Hábitos formados" (F5), energia na revisão (D141), plano para obstáculos,
  ciclo depois do Dia 66 (D143) e lembretes (F6).
- Pendências manuais na §10.10 do plano: P7 nova (primeira revisão no Expo Go no Dia 8), P1 continua e o "quando"
  das skills de design passa para antes da F5. Sem migration, sem backup, sem reinstalar.
- `/test` em `done` depois de duas rodadas: os defeitos D1 a D4 da primeira foram corrigidos pelo revisor e
  re-medidos na segunda (`test/report.md`, seção "Rodada 2"). O `review` continua `in-progress` (gate do
  orquestrador do `/review`); o `/test` não o fechou.
