---
slug: art-milestones
title: Medalhas de streak e cenas das fases
spec: art-milestones
branch: -
epic: -
updated: 2026-11-13 17:30
---

# Pipeline: medalhas de streak e cenas das fases

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-13 00:48 | analyze/plan.md | Corte inteiro da spec. Sete artes copiadas sem recompressão (343 284 B); `phase_consolidation` fica em `null` no registro e a consolidação usa `phase_building`. Tela do marco com a medalha do contrato e o número abaixo, sem cena atrás; telas de fase e fim do ciclo trocam o fundo dentro de `phaseScene.ts`, com fallback para `celebration`; miniatura `phase_foundation` no aviso da fundação; Perfil com `ContractMedal` numa linha própria, lendo o contrato cumprido por `keptContract` (bônus do marco no livro de XP, sem regra nova nem migration). Dois tokens, três chaves de i18n. Decisões AM-D1 a AM-D10, regra AM-R1, perguntas AM-Q1 a AM-Q11, pendência AM-P1 |
| develop | done    | 2026-11-13 01:25 | develop/handoff.md | Sete artes copiadas sem recompressão, `keptContract` no motor com teste (AM-R1), dois tokens, registro e `phaseScene.ts` com fallback para `celebration`, medalha na tela do marco, miniatura da fundação, `ContractMedal` no Perfil, `profile.contract` em pt-BR e en. Quatro desvios pequenos, nenhum de regra. `pnpm gates` com saída 0: 73 arquivos, 1553 testes |
| review  | in-progress | 2026-11-13 02:21 | review/review.md | Nada bloqueante. A regra AM-R1 só lê o bônus do contrato que o motor já grava, com origem no PRODUCT-SPEC; o fallback sem arte está em todas as telas; o desvio para `heading` foi aceito. Correções: JSDoc do `useProfileOverview` e `docs/PENDING.md` (AM-P1 e o passo da AM-P2). `pnpm check` e `pnpm typecheck` com saída 0. Plano com 12 commits, depois das quatro features de que esta depende; `phaseScene.ts` precisa entrar no commit da `milestones-phases` com a versão anterior (decisão em aberto 1). Branch atual fora do padrão, sem ação nesta rodada. Rodada 2 (volta do `/test`): A3 corrigido (rótulo em caixa alta), A2 com recorte redondo no Perfil e reexportação das medalhas como pendência opcional, A1 aceito com a arte nova do `cycle_end` em `docs/PENDING.md`; o `eyebrow` do `Screen` em caixa alta (A1 da `milestones-phases`). `pnpm check` e `pnpm typecheck` com saída 0; reteste de A2, A3 e do Insight pendente |
| test    | done    | 2026-11-13 17:30 | test/report.md, test/criterios-aceite.md | 12 critérios ✅, 2 ❌ e 2 🔒 na primeira passada. Medalha, Perfil, construção, consolidação, fallbacks e miniatura conferidos a 390 e 375, pt-BR e en; `pnpm test` 77 arquivos, 1619 testes; teste novo `contractTexts.test.ts`. Reteste da rodada 2: A3 ✅ ("CONTRATO CUMPRIDO" / "CONTRACT KEPT" em caixa alta, 11 px, `textMuted`, destaque numa linha a 375), A2 ✅ no Perfil (círculo de 56 pt, desenho inteiro a 0,972 do raio) e tela do marco sem mudança ✅. O ❌ continua o mesmo: rosto do `cycle_end` atrás do texto (A1, aceito com arte nova pendente). Nenhum arquivo do app alterado; porta 8091 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção
  adotada e a descartada.
- Depende de quatro features sem commit: `art-today-states` e `art-character-identity` (registro `scenes.ts`),
  `milestones-phases` (`phaseScene.ts`, em revisão) e, pelos dicionários, `quantity-progress`. A seção 10.10 do plano
  lista as linhas de outra feature que esta altera.
