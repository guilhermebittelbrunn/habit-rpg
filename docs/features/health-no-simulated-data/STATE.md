---
slug: health-no-simulated-data
title: Sem dados simulados do Apple Health
spec: health-no-simulated-data
branch: feat/health-no-simulated-data (proposta; a atual é guilhermebittelbrunn/cycle-command-v3)
epic: -
updated: 2026-11-16 22:50
---

# Pipeline: Sem dados simulados do Apple Health

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-16 21:45 | analyze/plan.md | O mock passa a começar sem dados (`noData`) e o simulado só se liga por `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`. O motor ganha `src/engine/health.ts` e descarta toda leitura cuja fonte não seja `appleHealth` nos pilares, na elegibilidade e na meta de `steps`, no horário de acordar, nos dias de treino e no limite de sono da revisão (`sleepSource` novo). O baseline é gravado com a fonte no JSON de `profiles.baseline`, sem migration; linha antiga sem fonte é lida como `simulated`. A tela de saúde ganha o estado `unavailable`, sem números, e o card dos Ajustes mostra "Nenhuma por enquanto". Decisões HS-D1 a HS-D14, regras HS-R1 a HS-R9, perguntas HS-Q1 a HS-Q4, pendências HS-P1 e HS-P2 |
| develop | done    | 2026-11-16 22:10 | develop/handoff.md | Motor descarta leitura que não seja `appleHealth` (`src/engine/health.ts`, HS-R1 a HS-R9 com teste), baseline grava a fonte no JSON sem migration, mock começa em `noData`, tela de saúde ganha o estado `unavailable` e os Ajustes mostram "Nenhuma por enquanto". `pnpm gates` limpo: 84 arquivos, 1929 testes |
| review  | in-progress | 2026-11-16 22:50 | review/review.md | Nenhum bloqueante. Duas correções de documentação (`AGENTS.md` § Saúde, `docs/PENDING.md` com HS-P1, HS-P2 e o item da `engine-baseline-frequency`); nenhuma mudança em código. `pnpm check` e `pnpm typecheck` limpos. Plano de 7 commits que passam no `tsc` um a um; a branch precisa ser renomeada para `feat/health-no-simulated-data` |
| test    | done    | 2026-11-16 22:44 | test/report.md, test/criterios-aceite.md | Nenhuma falha. `pnpm test` com 84 arquivos e 1933 testes (4 novos: programa antigo com `steps` na revisão e ida e volta do backup com a fonte). Passada no navegador sem variável, com `typical` e com `shortSleep`, em pt-BR e en, 390 × 844 e 375 × 667: tela de saúde sem números, perfil e plano idênticos com e sem simulado, Ajustes com "Nenhuma por enquanto", revisão sem limite de sono e backup legado com Caminhar revisado e trocado sem erro. Três critérios 🔒 para o iPhone |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção adotada.
- `contends_on`: `app/(onboarding)/health.tsx` também muda na `language-toggle-fix` (seletor de idioma no topo).
  As mudanças não se sobrepõem; quem entrar depois resolve o conflito.
- Para o `/test` ligar o simulado: `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical pnpm web --clear`. O resultado
  esperado é o mesmo perfil e o mesmo plano de quando a variável está desligada (seção 10 do plano).
