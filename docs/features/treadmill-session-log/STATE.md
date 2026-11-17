---
slug: treadmill-session-log
title: Registro da sessão da esteira
spec: exercise-modality-treadmill
branch: guilhermebittelbrunn/cycle-command-v3 (proposta: feat/exercise-shadows-journey-language-and-treadmill-log)
epic: -
updated: 2026-11-17 05:13
---

# Pipeline: registro da sessão da esteira

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 04:18 | analyze/plan.md | Fatia 2 da spec `exercise-modality-treadmill`: folha de registro na tela da quest (tempo e velocidade, ou só distância) e regra "conta se atinge o tempo ou a distância da meta do dia" no motor (`planSessionLog`); registro que conta conclui, abaixo da meta numa quest feita desfaz; toque único mantido; desfazer apaga o registro. Migration `0010_quest_sessions`, backup no formato 10 com passo 9 → 10 e `rowCheck`; `NumberField` com decimais (vírgula e ponto); `Sheet` com `avoidKeyboard`. Decisões SL-D1 a SL-D14, regras SL-R1 a SL-R10 (R3, R4 e R10 provisórias), perguntas SL-Q1 a SL-Q7, pendências SL-P1 a SL-P3 |
| develop | done    | 2026-11-17 04:37 | develop/handoff.md | Motor `session.ts` (SL-R1 a SL-R10, 37 testes, sinal de pronto "2 km com meta de 15 min a 4,5 km/h" coberto), migration `0010_quest_sessions`, `SessionRepository`, sessão na transação de conclusão e desfazer, backup formato 10 com passo 9 → 10 e `rowCheck`; `NumberField` com decimais, `Sheet` com `avoidKeyboard`; card e folha na tela da quest; chaves pt-BR e en. `pnpm gates`: 2302 testes passando. Sem desvio de regra; 7 desvios de forma no handoff |
| review  | in-progress | 2026-11-17 04:55 | review/review.md | Sem 🔴. Um 🟡 corrigido: o card "Sessão do dia" passa a considerar se a quest está feita (`shortDone` para o SL-D7, `metTodo` quando a energia muda a meta); a folha se anuncia como edição quando já há registro. Migration `0010` nova, nenhuma editada; transação, backup 10 e `NumberField` inteiro conferidos. `pnpm check` e `pnpm typecheck` sem erro. Plano de 10 commits; branch atual fora do padrão, proposta `feat/exercise-shadows-journey-language-and-treadmill-log` |
| test    | done    | 2026-11-17 05:13 | test/report.md  | 23 ✅, 0 ❌, 3 🔒 (VoiceOver, teclado decimal, `0010` no SQLite nativo). `pnpm test` com 2304 testes passando, 2 novos no motor (10 min em qualquer velocidade na mínima; o mesmo 0,8 km passa a contar com energia baixa). Navegador a 390 e 375, en e pt-BR: sinal de pronto (2 km contra 15 min a 4,5 km/h), SL-T1 a SL-T11, os dois textos novos do card, `0010` sobre banco na versão 9, erro de gravação com rollback, backup formato 10 e importação da versão 9. Nenhum defeito; uma observação de texto num dia fechado |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Esta é a fatia 2 da spec `exercise-modality-treadmill`. A fatia 1 está em `docs/features/exercise-modality-treadmill/`
  e entregou o questionário, a quest, a rampa e o `NumberField`. A spec continua `approved` e não foi editada.
- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção adotada.
- Base: o working tree com sete features empilhadas sem commit (snapshot `after-language-toggle-fix`).
- Migration nova: `0010` (a última existente é a `0009_phase_shown`). Exportar backup antes de abrir a versão nova
  (SL-P1).
