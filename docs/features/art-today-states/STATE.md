---
slug: art-today-states
title: Arte nos avisos da Hoje, no check-in e na revisão
spec: art-today-states
branch: feat/water-amounts-and-character-art (proposta, ainda não criada)
epic: -
updated: 2026-11-12 22:14
---

# Pipeline: Arte nos avisos da Hoje, no check-in e na revisão

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-12 21:34 | analyze/plan.md | Sete artes de `docs/design/scenes/extras/` copiadas sem recompressão para `assets/illustrations/extras/` (277 534 B no total) e ligadas no `EXTRA_ART`: `hard_day` como miniatura de 56 pt no aviso de dia difícil, `rescue` no resgate, `all_done` em 3:2 acima de "Tudo feito por hoje.", `review_intro` no fundo da abertura da revisão e os três retratos de energia em círculo de 56 pt na folha. Sem a arte, cada lugar volta ao visual de antes. Um token novo (`ENERGY_PORTRAIT_SIZE`), um componente de feature (`TodayAllDoneScene`), nenhuma chave de i18n, nada no motor ou no banco. Decisões ATS-D1 a ATS-D8, perguntas ATS-Q1 a ATS-Q6, pendência ATS-P1 (Expo Go) |
| develop | done    | 2026-11-12 21:52 | develop/handoff.md | Sete artes copiadas idênticas (`cmp`) para `assets/illustrations/extras/` e ligadas no `EXTRA_ART`; helpers `extraScene`, `extraSceneOr`, `rescueNoticeScene`, `energyPortrait` e `reviewIntroScene` com fallback testado; `TodayAllDoneScene` novo; `ENERGY_PORTRAIT_SIZE`. Sem desvio do plano. `pnpm gates` com código 0: 68 arquivos e 1469 testes passando |
| review  | in-progress | 2026-11-12 21:52 | review/review.md | Nada bloqueante. Um 🟡 corrigido (JSDoc de `REVIEW_SCENE_QUEST` desatualizado) e um 🟢 corrigido (`ExtraArtSources` exportado e reaproveitado em `reviewScene.ts`); três 🟢 sem ação (falha de carga do retrato e do `rescue`, padrão repetido no `TodayAllDoneScene`). ATS-P1 copiada para `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` com código 0. Diff congelado em `.context/art-today-states/` para separar os commits; plano com 10 commits |
| test    | done    | 2026-11-12 22:14 | test/report.md  | 18 critérios ✅ e 3 🔒 (nitidez a 3x, VoiceOver e rolagem no iPhone, ATS-P1); nenhum ❌. Passada no `pnpm web` (porta 8091) a 390 e 375, pt-BR e en: dia difícil, folha, resgate, dia completo, abertura e resultado da revisão, fallback com as 7 entradas em `null` e falha de carga. Foco e recorte provisórios sem corte de rosto, ficam como estão. Achado A1 de baixa severidade (quadro vazio por cerca de 50 ms quando `all_done` falha). Teste novo `sceneImports.test.ts` pega import trocado no registro. `pnpm test` com 69 arquivos e 1470 testes passando; `scenes.ts` restaurado do backup (`cmp`) e `tracked.patch` continua aplicando |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário; cada pergunta em aberto já traz a opção
  adotada. A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-command-v2`) não é
  protegida.
- Os ids são locais (`ATS-D`, `ATS-Q`, `ATS-P`). O `/review` renumera se precisar.
- A `quantity-progress`, ainda sem commit, não tem nenhum arquivo tocado por este plano.
- A `art-character-identity` vem logo depois e edita o mesmo `scenes.ts` e o mesmo `scenes.test.ts`. O plano
  (§10.1) deixa as entradas desta spec num bloco contíguo depois de `tier_4` e os helpers no fim do arquivo, para
  o `/review` separar os commits com `git add -p`. Os imports não dá para agrupar: o Biome ordena por caminho.
- Como o `git add -p` interativo não está disponível, o `/review` salvou o diff desta feature em
  `.context/art-today-states/tracked.patch` e o hunk da pendência em `pending.patch` (pasta ignorada pelo git). Os
  commits preparam o índice com `git apply --cached`. Se o `/test` mudar algum dos 9 arquivos, gere o patch de novo
  antes de a `art-character-identity` mexer neles.
