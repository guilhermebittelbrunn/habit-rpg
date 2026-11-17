---
slug: journey-map
title: Mapa da jornada dos 66 dias
spec: journey-map
branch: -
epic: -
updated: 2026-11-17 03:40
---

# Pipeline: Mapa da jornada dos 66 dias

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 02:57 | analyze/plan.md | Card "Jornada" no topo do Insight (arte da região atual, retrato como marcador, "Dia 30 · 9 de 23 dias da construção") e tela `journey` com as três regiões. Motor ganha `journeyView` sobre o `phaseTimeline` (JM-R1 a JM-R4, sem constante nova); três artes recomprimidas com `cwebp` para 181 a 199 KB em `assets/illustrations/journey/`; `SceneBanner` novo no `src/ui`; árvore `journeyMap.*` em pt-BR e en; sem banco. Decisões JM-D1 a JM-D13, perguntas JM-Q1 a JM-Q6, pendência JM-P1 (Expo Go) |
| develop | done    | 2026-11-17 03:10 | develop/handoff.md | `journeyView` (JM-R1 a JM-R4, 7 testes), `SceneBanner` e 5 tokens, três artes de 164 a 199 KB em `assets/illustrations/journey/`, `JOURNEY_ART`, card no topo do Insight, tela `journey` e `journeyMap.*` em pt-BR e en; `pnpm gates` com 2211 testes passando; JM-P1 no `PENDING.md` |
| review  | in-progress | 2026-11-17 03:25 | review/review.md | Sem 🔴 nem 🟡. Token do escurecido renomeado para `SCENE_BANNER_DIM_OPACITY` e linha do `AGENTS.md` quebrada; `pnpm check` e `pnpm typecheck` limpos; 10 itens para o `/test` (recorte das artes, estados do Dia 1 ao pós-66, voltar pela URL, leitor de tela); plano de 9 commits com o i18n antes do app |
| test    | done    | 2026-11-17 03:40 | test/report.md  | Dia 1, 30, 50, 66, depois do 66, antes do Dia 1 e ciclo 2 percorridos em 390/375, pt-BR/en, sem defeito; erro e sem programa simulados; trilha visível nas três artes; `pnpm test` 92 arquivos e 2217 testes; teste novo `loadJourney.test.ts`; 2 🔒 só no iPhone |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Feature empilhada sem commit sobre `vice-shadows` (snapshot `after-vice-shadows`), numa rodada autônoma do `/cycle`.
- O `/test` gravou `test/criterios-aceite.md`. A gravação do `test/report.md` foi bloqueada no subagent; o conteúdo
  foi devolvido no retorno para o orquestrador gravar.
