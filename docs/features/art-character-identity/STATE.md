---
slug: art-character-identity
title: Retratos do personagem (avatar, faixas, classes e boas-vindas)
spec: art-character-identity
branch: feat/water-amounts-and-character-art (proposta, ainda não criada)
epic: -
updated: 2026-11-13 00:40
---

# Pipeline: retratos do personagem (avatar, faixas, classes e boas-vindas)

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-12 22:22 | analyze/plan.md | 13 artes de `docs/design/scenes/extras/` e `welcome` copiadas sem recompressão (678 268 B) e ligadas no registro: `tier_1` a `tier_4` nos espaços que já existiam (Perfil e "Subiu de nível" sem mudança de tela), `avatar` como fallback do avatar antes da folha, 8 retratos de classe em `classArt.ts` e `ClassPortrait.tsx` (card do resultado com 56 pt, selo do Perfil com 24 pt) e `welcome` como fundo das boas-vindas no `CelebrationBackdrop`. `SceneSky`, `CharacterFigure`, `welcomeArt.ts` e nove tokens saem. Uma chave nova (`profile.resetType`), uma removida (`welcome.figureA11y`). Perguntas ACI-Q1 a ACI-Q10, pendência ACI-P1 (Expo Go) |
| develop | done    | 2026-11-12 22:35 | develop/handoff.md | 14 artes copiadas e ligadas no registro; faixa → `avatar` → folha no avatar do Perfil; `ClassPortrait` no resultado (56 pt) e no selo do Perfil (24 pt); `welcome` de fundo nas boas-vindas; `SceneSky`, `CharacterFigure`, `welcomeArt.ts` e nove tokens removidos; `profile.resetType` nova e `welcome.figureA11y` removida. `pnpm gates`: 69 arquivos, 1 476 testes passando |
| review  | in-progress | 2026-11-13 00:10 | review/review.md | Rodada 2 (volta do `/test`): D1 corrigido. O `SceneImage` e o `CelebrationBackdrop` aceitam `aspectRatio` (padrão 3:2) e as boas-vindas passam `ONBOARDING_SCENE_ASPECT_RATIO`; `sceneFrame.test.ts` prova 474,75 × 844 em `left: -42,375` a 390 e 375,19 × 667 a 375. Os outros 8 usos seguem em 3:2. `defaultSource` não entrou, e a O1 fica como está. `pnpm check` e `pnpm typecheck` com código 0. Plano de commits a regenerar. Rodada 1: nada bloqueante. Três 🟢 corrigidos: título do teste da lista de `EXTRA_ART_NAMES`, passo antigo do `docs/PENDING.md` que citava `reference/avatar.webp` e a coluna Spec do `docs/SCREENS.md`. A remoção de `SceneSky`, `CharacterFigure`, `welcomeArt.ts` e dos nove tokens não deixa uso em `src` nem em `app`. ACI-P1 entrou no `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` com código 0. Plano consolidado das três features, da auditoria e das artes de outra sessão em 34 commits, provado num índice temporário (`.context/commit-plan/PLAN.md`) |
| test    | done    | 2026-11-13 00:40 | test/report.md  | Reteste da rodada 2: D1 corrigido. O fundo das boas-vindas mede 474,75 × 844 em `left: -42,375` a 390 e 375,19 × 667 em `left: -0,09` a 375, com `top: 0`, em pt-BR e en; o rosto, o cabelo e o céu ficam no topo, acima do título, e o texto cabe sem rolar no SE. Contraprova no dia completo: a `celebration` continua em 1266 × 844 (`left: -438`) e 1000,5 × 667 (`left: -312,75`). O1 anotada (fundo de 19 a 38 ms depois do texto, não bloqueia). `pnpm test`: 69 arquivos, 1 479 testes; `pnpm typecheck` com saída 0. Primeira passada: o resto já tinha passado a 390 e 375, nos dois idiomas. 3 critérios 🔒 na ACI-P1 |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto já traz a opção
  adotada. A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-command-v2`) não é
  protegida.
- Os ids são locais (`ACI-D`, `ACI-Q`, `ACI-P`). O `/review` renumera se precisar.
- A `art-today-states` e a `quantity-progress` estão na árvore sem commit. A §10.1 do plano lista os arquivos
  divididos com elas. Esta feature altera duas linhas que a `art-today-states` escreveu, ambas em
  `assets/README.md` (a frase de abertura e a contagem de imagens). Em `scenes.ts` e `scenes.test.ts`, nenhuma
  linha da ATS muda, mas os hunks ficam encostados; para separar os commits, aplicar
  `.context/art-today-states/tracked.patch` sobre a `HEAD` e commitar a ATS primeiro.
- Rodada 2 do `review` (volta do `/test`): a correção do D1 mexe em `src/ui/components/Scene.tsx`, `src/ui/__tests__/sceneFrame.test.ts` e `app/(onboarding)/welcome.tsx`. O reteste do T1 a 390 e 375, em pt-BR e en, com a contraprova no dia completo, passou, e o `test` ficou `done`. O `review` segue `in-progress`, com o plano de commits a regenerar e à espera da aprovação do usuário.
