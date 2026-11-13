---
slug: milestones-phases
title: Troca de fase e fim do ciclo (milestones, fatia 2)
spec: milestones
branch: -
epic: -
updated: 2026-11-13 17:30
---

# Pipeline: Troca de fase e fim do ciclo

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-12 23:44 | analyze/plan.md | Fatia 2 da `milestones`: tela `PhaseChange` na fila de celebrações na primeira abertura a partir do Dia 22 e do Dia 45 (fase pulada mostra só a atual), rótulo "Dia N de 66 · fase" no Insight (prop `eyebrow` no `Screen`), rota `/cycle-end` na primeira abertura depois do Dia 66 sem revisão pendente (nível, feitas, formados, `CommitmentCard`, quests ainda em formação) e botão na Hoje. Marca em `programs.phase_shown` (migration `0009`, backup formato 9). Sem constante nova; o compromisso segue com `COMMITMENT_MIN_RATE` provisória. A passagem das quests para o ciclo 2 ficou para a fatia 2c (MP-Q1). Decisões MP-D1 a MP-D16, regras MP-R1 a MP-R9, perguntas MP-Q1 a MP-Q9, pendências MP-P1 e MP-P2 |
| develop | done    | 2026-11-13 00:40 | develop/handoff.md | Motor (`phases.ts`, `cycle.ts`, evento `phase_change`), migration `0009` (`programs.phase_shown`) com backup formato 9, `eyebrow` no `Screen`, `PhaseChangeView` na fila, rota `/cycle-end`, rótulo de dia e fase no Insight, botão na Hoje, i18n pt-BR e en. Seis desvios pequenos, nenhum de regra. `pnpm gates` com saída 0: 72 arquivos, 1536 testes |
| review  | in-progress | 2026-11-13 00:46 | review/review.md | Nada bloqueante. Duas correções: o `useMilestoneScreens` enfileira as leituras em vez de descartar a que chega no meio de outra, e a nota do `CycleEnd` fala só de XP e nível, que é o que o ciclo novo mantém. Corte da spec cumprido em parte: as quests aparecem como "ainda em formação" e a única saída é o questionário (MP-Q1, fatia 2c). MP-P1 e MP-P2 em `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` com saída 0. Plano com 10 commits; branch atual fora do padrão, proposta `feat/milestones-phases` |
| test    | done    | 2026-11-13 17:30 | test/report.md, test/criterios-aceite.md | 20 critérios ✅, 0 ❌, 3 🔒 (VoiceOver, `0009` nativa, relógio real) e a passagem das quests para o ciclo 2 fora desta fatia (MP-Q1, 2c). Fila graduação → nível → fase medida no Dia 22; backup 9 e importação do 8 conferidos; `pnpm test` 72 arquivos, 1536 testes, nenhum teste novo. Reteste da rodada 2: A1 ✅, "DIA 14 DE 66 · FUNDAÇÃO" / "DAY 45 OF 66 · CONSOLIDATION" em caixa alta, numa linha a 375, mesma cor e fonte, nos Dias 14 e 45, 390 e 375, pt-BR e en |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto já traz a opção
  adotada.
- A migration `0009` e o passo de backup `8 → 9` dependem da `0008` da `quantity-progress`, ainda sem commit.
  Esta feature não pode ser commitada antes dela. A seção 10.9 do plano lista os arquivos que as duas (e as
  `art-*`) dividem.
- A spec `specs/milestones.md` continua com `feature: milestones` e `in-progress`; o `/spec --sync` decide o campo
  quando a fatia 2 for entregue.
- O fundo das duas telas é a cena `celebration`; a `art-milestones` troca em `src/features/milestones/phaseScene.ts`.
- Rodada 2 do `review` (2026-11-13, junto com a da `art-milestones`): o A1 do `/test` foi corrigido no `eyebrow` do
  `Screen` (caixa alta). Detalhes e reteste na seção "Rodada 2" do `review/review.md`; o reteste foi feito na mesma data (seção "Reteste (rodada 2)" do `test/report.md`).
