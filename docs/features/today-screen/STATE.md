---
slug: today-screen
title: Tela Hoje
spec: today-screen
branch: -
epic: -
updated: 2026-11-10 02:28
---

# Pipeline: Tela Hoje

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 01:27 | analyze/plan.md | F3: aba Hoje com cabeçalho (Dia N/66, nível e XP, streak), navegador de dias (edição só em hoje e ontem), check-in de energia e dia difícil, abas A fazer / Feitas / Puladas agrupadas por âncora; motor com R152 a R164 (`dayAccess`, `buildDayBoard`, `planCompletion`, `planUndo`, `rebuildDayBonuses`, `programSummary`, `DayQuest.difficultMinimal`); migration `0006` com a tabela `skips` e `SkipRepository`; `laterDays` no `CompletionRepository`; `QuestCard`, `StatTile` e `SegmentBar`; decisões D81 a D114; 5 perguntas provisórias (Q58 a Q62) |
| develop | done    | 2026-11-10 01:52 | develop/handoff.md | Motor R152 a R164 (`access`, `board`, `edit`, `summary`) com 58 testes; migration `0006` e `SkipRepository`; `laterDays` e `paidMilestonesBefore`; `StatTile`, `SegmentBar`, `QuestCard`, `IconButton`; tela Hoje com hooks em `src/features/today`; `pnpm gates` com 732 testes |
| review  | in-progress | 2026-11-10 02:25 | review/review.md | Sem 🔴. Primeira volta: bônus de início acima de 21, texto do dia difícil, `IconButton` no `AGENTS.md`, P6. Rodada 1 do vai-e-volta: D1 (bônus na ordem dos dias, com `laterQuestXp` no motor e no `CompletionRepository`, 7 testes), D2 (legenda de XP em até 2 linhas), D3 (navegador sem o Dia N antigo), subtítulo do check-in; check, typecheck e 71 testes dos arquivos afetados verdes; commits 34 a 45 |
| test    | done    | 2026-11-10 02:28 | test/report.md  | Rodada 2 (re-medição): 29 ✅, 0 ❌, 4 🔒; D1 (bônus pela ordem dos dias), D2 (legenda de XP em 2 linhas) e D3 (sem Dia N antigo na troca) corrigidos e re-medidos; subtítulo do check-in novo nos 2 idiomas; `pnpm test` 742; remoção do teste da regra antiga aprovada, invariante de 21 bônus coberta por 3 testes; porta 8081 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões estão em D81 a D114; as que
  dependem do usuário, em Q58 a Q62.
- Base: o épico `rules-engine` e a F2 estão no working tree sem commit. A §10.8 do plano lista os 21 arquivos
  deles que a F3 altera e pede ao `/develop` uma cópia de referência em `/tmp/f3-baseline/` antes da primeira
  edição. Os snapshots de `.context/split-rules-engine/` não devem ser regravados.
- A spec ainda diz que as subtarefas do épico "não existem"; o código manda (D82). O `/spec --sync` corrige.
- Fica de fora: aviso de resgate (F6, D96), plano para obstáculos e edição de âncora no card (D99), quest
  flexível fora dos dias sugeridos (Q60). A R76 da F2 continua provisória e a Hoje mostra a âncora gravada.
- Pendências manuais na §10.10 do plano: P6 nova (usar a Hoje no Expo Go por dois dias seguidos), P1 continua e
  o "quando" das skills de design passa para antes da F4.
- Develop: nenhuma decisão do plano foi corrigida; os desvios de forma estão no `develop/handoff.md` (assinatura
  de `useTodayQuests`, `useQuestText`, `requireEditableDay`, `IconButton`). A lista dos 19 arquivos do épico e da
  F2 alterados pela F3 também está lá, medida contra `.context/checkpoints/03-onboarding-questionnaire/`.
- Review: a correção do bônus de início não tem teste; o `/test` escreve o caso em `dayEdit.test.ts` e roda a
  suíte inteira. Os commits 2, 11 e 14 do épico e 20, 21, 23, 27, 29, 30, 31 e 32 da F2 passam a usar o
  checkpoint `03-onboarding-questionnaire` para os arquivos que a F3 alterou (tabela no `review/review.md`).
- Test: o `review` continua `in-progress` (gate do orquestrador do `/review`); este teste não o marcou como `done`.
  Os três defeitos têm repro e correção sugerida no `test/report.md`; nenhum código do app foi alterado. Os 4 🔒
  (0006 nativa, virada em segundo plano, Hermes Intl, safe area e toque) ficam no roteiro manual da P6.
- Review, rodada 1: o `/test` precisa remedir D1, D2 e D3 no navegador e rodar o `pnpm test` inteiro. O teste
  "concluir ontem depois de hoje não passa das 21 conclusões com bônus", escrito pelo `/test`, saiu de
  `dayEdit.test.ts` porque fixava a regra da primeira volta.
- Test, rodada 2: o revisor corrigiu D1, D2 e D3 e reescreveu o subtítulo do check-in; tudo re-medido no navegador.
  Sobra uma observação de severidade baixa: os cards do dia anterior ficam na tela por cerca de 13 ms na troca de
  dia (detalhe no `test/report.md`). O `review` segue `in-progress`, gate do orquestrador.
