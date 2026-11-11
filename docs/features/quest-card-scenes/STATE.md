---
slug: quest-card-scenes
title: Card de quest com a cena inteira
spec: quest-card-scenes
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Card de quest com a cena inteira

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 00:16 | analyze/plan.md | As 32 cenas e as 4 telas do onboarding copiadas de `docs/design/scenes/` e ligadas no registro; card com a cena 3:2 no fundo inteiro, recortada por ponto de foco (`coverFrame` puro e testado), véu medido mais forte que o do protótipo, selo de streak, botão de 48 pt e quest feita dessaturada por `mixBlendMode`; Pular no toque longo; o motor só expõe `frequency` no `DayQuest`. Sem migration e sem dependência nova; 2 chaves de i18n. Decisões D244 a D266, perguntas Q94 a Q98 (3:2 provisório no PRODUCT-SPEC, dificuldade sem origem, Pular, véu, atributos fora do card), pendência P14 (Expo Go) |
| develop | done    | 2026-11-11 00:31 | develop/handoff.md | Motor expõe `frequency` no `DayQuest`; 36 cenas copiadas e ligadas com foco por quest; `QuestCard` reescrito (cena recortada por `coverFrame`, véu, selo, botão de 48 pt, Pular no toque longo); card liso sem cena ou com falha de carga. Desvio: `aria-*` no lugar de `accessibilityState` no botão. `pnpm gates` com saída 0 (995 testes) |
| review  | done    | 2026-11-11 10:29 | review/review.md | Sem achado bloqueante. Corrigidos o tamanho das cenas e o passo do registro no `assets/README.md`; P14 copiada para o `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` com saída 0. Branch atual fora do padrão (proposta: `feat/quest-card-scenes`), sem renomear nesta rodada. Plano de 13 commits aguardando aprovação |
| test    | done    | 2026-11-11 00:56 | test/report.md  | 18 ✅, 1 ❌, 7 🔒. Card percorrido no navegador em 390 e 375, pt-BR e en: recorte igual ao `coverFrame` (`push_ups`, `wake_on_time`, foco padrão), frequência só abaixo de 7×, concluir/desfazer, Pular no toque longo, bloqueio durante a gravação, card liso e dia só leitura. ❌ baixo: o fundo do onboarding some por um quadro em 8 de 15 trocas de pergunta (`questions.tsx:73`, já encaminhado à `onboarding-polish` pelo plano). Teste novo `questText.test.ts` (8); `pnpm test` com 1003 passando. 🔒: blend no iOS, VoiceOver, rolagem, nitidez, fundo no Expo Go e cenas espelháveis |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. A branch fica a cargo do `revisor-codigo`; a
  atual (`guilhermebittelbrunn/cycle-app-delivery`) não é protegida.
- Revisão na mesma rodada autônoma: nada commitado. A branch `guilhermebittelbrunn/cycle-app-delivery` não passa no
  regex de nome; o `revisor-codigo` propõe `feat/quest-card-scenes` e deixa a troca para o usuário.
- Teste na mesma rodada: o `review` continua `in-progress` (plano de commits sem aprovação); o `/test` não mudou o
  status dele.
