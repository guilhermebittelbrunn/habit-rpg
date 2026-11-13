---
slug: quantity-progress
title: Progresso parcial em quests de quantidade
spec: quantity-progress
branch: feat/quantity-progress (proposta; atual guilhermebittelbrunn/cycle-command-v2)
epic: -
updated: 2026-11-12 17:55
---

# Pipeline: Progresso parcial em quests de quantidade

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-12 16:46 | analyze/plan.md | Água com "+250 ml", "−" e barra no card da Hoje (também na sequência por âncora); conclui no toque que bate a meta do dia pelo caminho atual de `planCompletion`, e tirar abaixo da meta desfaz a conclusão e o XP. Tabela nova `quest_amounts` (`amount_milli`) na migration `0008`, backup no formato 8 com passo 7 → 8. Constante `AMOUNT_STEP_BY_QUEST` (não provisória). Sem dependência nova. Decisões QP-D1 a QP-D8, perguntas QP-Q1 a QP-Q6, pendência QP-P1 |
| develop | done    | 2026-11-12 17:14 | develop/handoff.md | Motor (`planAmountChange`, `amountView`, `AMOUNT_STEP_BY_QUEST`), migration `0008` com `quest_amounts`, backup formato 8 com passo 7 → 8, "−" e "+250 ml" com barra no `QuestCard` e no `ChainCard`, textos em pt-BR e en. `pnpm gates` limpo (1455 testes). Seis desvios pequenos, listados no handoff |
| review  | in-progress | 2026-11-12 17:40 | review/review.md | Nada bloqueante. Um 🟡 (o check de uma água feita só tira um passo quando a meta caiu, decisão RV-D1) e nits; JSDoc corrigido e QP-P1 copiado para `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` com exit 0. Branch proposta `feat/quantity-progress`; plano de 12 commits, sem commit feito |
| test    | done    | 2026-11-12 17:55 | test/criterios-aceite.md, test/report.md | Nenhum critério falhou; a 0008 no iPhone fica 🔒 (QP-P1). `pnpm test` com 67 arquivos e 1461 testes (1455 + 6 de limite em `amount.test.ts`), typecheck e check com saída 0. Passada no navegador a 390 e 375, pt-BR e en: F1 a F11, RV-D1 (5 toques no check para desfazer) e QP-D8 confirmados. Achados de baixa severidade: A1 (linha "Versão mínima…" quebra na sequência a 375) e A2 (total antigo durante a celebração). Porta 8091 liberada |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário; cada pergunta em aberto já traz a
  opção adotada. A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-command-v2`)
  não é protegida.
- Os ids são locais (`QP-D`, `QP-Q`, `QP-P`). O `/review` renumera se precisar.
- `app/(tabs)/today.tsx` não muda: os controles somem antes do Dia 1 porque a lista já recebe
  `editable={false}` ali.
- No `/review`, a branch não foi criada nem renomeada (regra do `/cycle`). Antes do primeiro commit:
  `git branch -m feat/quantity-progress` e tirar do índice os 3 renames da auditoria, que entram no commit
  `docs(specs)` (passo a passo em `review/review.md`).
