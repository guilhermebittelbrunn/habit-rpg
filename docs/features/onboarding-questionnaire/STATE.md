---
slug: onboarding-questionnaire
title: Questionário e montagem do plano
spec: onboarding-questionnaire
branch: feat/onboarding-questionnaire (proposta; ainda em guilhermebittelbrunn/cycle-3-tarefas)
epic: -
updated: 2026-11-10 02:10
---

# Pipeline: Questionário e montagem do plano

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 00:12 | analyze/plan.md | F2: 5 telas em `app/(onboarding)` (perguntas, Health simulado, perfil com radar, se–então com âncora editável, revisão com troca, remoção e obstáculo); regras R132 a R151 no motor (navegação, seleção, edição da revisão, plano para obstáculos); migration `0005` com o rascunho em `answers.is_draft`; `OnboardingRepository` grava tudo numa transação; `avgSleepHours` no Health; decisões D54 a D80; 9 perguntas provisórias (Q49 a Q57) |
| develop | done    | 2026-11-10 00:40 | develop/handoff.md | Motor (R132 a R151), migration `0005`, `OnboardingRepository`, `avgSleepHours` e cenário do mock por variável, 3 componentes de UI e 5 telas em `app/(onboarding)`; 2 correções de decisão do plano (remoção que esvaziaria o plano, ambiente casado pelo id); `pnpm gates` com 653 testes verdes |
| review  | in-progress | 2026-11-10 01:10 | review/review.md | Nenhum bloqueante; en `healthRead.wakeTime` corrigido; item de Expo Go da F2 no `PENDING.md`; commit 2 do épico corrigido para não levar arquivos da F2; R76 (quest de sono no Jantar) mantida como provisória; plano de commits 20 a 33; `pnpm check` e `pnpm typecheck` limpos |
| test    | done    | 2026-11-10 02:10 | test/report.md, test/criterios-aceite.md | 26 ✅, 0 ❌, 5 🔒 (iPhone); D1 ("Revisar respostas" deixava a `/result` com erro na pilha) corrigido com `router.dismissTo` e re-medido no navegador; `pnpm test` 654 verdes (1 teste novo em `planEdit.test.ts`, commit 21); passada no `pnpm web` em pt-BR e en, 390 × 844 e 375 × 667, cenários `typical`, `noData`, `noSleep` e `denied`; erro de gravação e toque duplo conferidos no banco |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões do orquestrador (Q11 sim,
  sem as fixtures da P1, sem as skills de design) estão no topo do plano.
- Base: o épico `rules-engine` está no working tree sem commit. A §10.8 do plano lista os arquivos do épico
  que a F2 altera; os snapshots de `.context/split-rules-engine/` não devem ser regravados pela F2.
- Pendências manuais na §10.10 do plano: P5 nova (onboarding no Expo Go, cobre P3 e P4), P1 continua, e o
  "quando" do item das skills de design muda para antes da F3.
- No `/develop`, a F2 alterou 14 arquivos do épico; a lista está no `develop/handoff.md`. Ficou uma decisão
  em aberto para o `/review`: a regra de âncoras do épico pode prender "Acordar no horário" ao jantar.
- No `/review`, a regra de âncoras do épico (R76) ficou como está, provisória, com proposta para o
  `PRODUCT-SPEC.md` na decisão em aberto 1 do `review/review.md`. O T10, o T12 e o T13 pedem perfis
  específicos, listados em "Verificar no `/test`".
- No `/test`, o `review` continuava `in-progress` (gate do orquestrador do `/review`); o teste não o marcou como
  `done`. O D1 do `test/report.md` voltou ao revisor, que trocou `router.navigate` por `router.dismissTo` no
  `OnboardingError.tsx`; a re-medição (rodada 2) passou, com `pnpm test` 654 verdes e `tsc` limpo.
  A medição também mostrou que a decisão em aberto 1 da revisão afeta as âncoras padrão
  (Acordar + Café da manhã): "Depois do café da manhã, eu vou levantar às 08:00.".
- Defeito D1 do `/test` (rodada 1 de 2), devolvido ao `/review`: "Revisar respostas" empilhava uma
  `/questions` nova e deixava a `/result` com erro na pilha. Corrigido em `OnboardingError.tsx:22` com
  `router.dismissTo("/questions")`, conferido pela semântica do `StackRouter` do expo-router 58.0.30; o
  histórico do navegador depois do corte fica para o `/test` re-medir. Medições do QA sobre a R76 registradas
  na decisão em aberto 1 do `review/review.md`; a R76 continua provisória.
