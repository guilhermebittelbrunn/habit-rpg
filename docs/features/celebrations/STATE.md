---
slug: celebrations
title: Celebrações de dia, nível e hábito formado
spec: celebrations
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Celebrações de dia, nível e hábito formado

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 03:08 | analyze/plan.md | Concluir a última quest de hoje abre "Dia completo" depois do "+XP"; conclusão ou revisão que cruza um nível abre "Subiu de nível" (rosto da folha do personagem enquanto o lote 13 não existe); quest graduada na revisão abre "Hábito formado" com o bônus e a vaga. O motor decide os eventos e já devolve os dados das telas (`completionCelebrations`, `reviewCelebrations`, `dayCompleteSummary`, `levelTier`); uma fila em Zustand e um `CelebrationHost` no `app/_layout.tsx` mostram tudo num `Modal`, sem mexer na Hoje nem na tela da quest. "Já mostrado" em duas chaves de `settings`, sem migration. Cena `celebration` e folha do personagem em `assets/illustrations/extras/`. Regras R218 a R223, decisões D328 a D347, perguntas Q113 a Q121, pendência P17. Sem dependência nova |
| develop | done    | 2026-11-11 03:55 | develop/handoff.md | Motor com `levelTier`, `isFullDay` e os eventos de celebração (R218 a R223, 36 testes); duas chaves em `settings` fora do backup; fila Zustand e `CelebrationHost` no layout raiz com "Dia completo", "Subiu de nível" e "Hábito formado"; `pnpm gates` com 1139 testes passando. Nove desvios de implementação, nenhuma decisão do plano corrigida |
| review  | done    | 2026-11-11 10:29 | review/review.md | Volta do `/test`: E1 corrigido (o convite de check-in espera a fila de celebrações esvaziar) e "O personagem muda de visual" só com o retrato da faixa no registro; `pnpm check` e `pnpm typecheck` limpos. Antes: motor puro, R218 a R223 com origem e teste nomeado, provisórias Q114/Q115 marcadas, P17 no `PENDING.md`. Três correções: o botão ignora toque nos primeiros 400 ms (toque duplo pulava o segundo da fila), falha ao ler o total de antes não impede mais a conclusão, duas chaves de i18n sem uso removidas. `pnpm check` e `pnpm typecheck` limpos. Plano de commits consolidado em 32 commits; branch atual fora do padrão, proposta `feat/v1-screens-visual` |
| test    | done    | 2026-11-11 05:50 | test/report.md, test/criterios-aceite.md | 22 ✅, 0 ❌, 9 🔒 depois da rodada 2. T1 a T13 percorridos no `pnpm web` a 390 e 375, en e pt-BR: "+XP" e depois a celebração (695 a 709 ms), nada repete, ordem dia → nível, Esc e toque duplo certos, reduzir movimento sem animação, falha em `settings` sem erro e sem celebração. O E1 da rodada 1 (folha do check-in sobre "Hábito formado") foi corrigido e retestado: a folha espera a fila esvaziar, também numa conclusão (E3); faixa nova sem arte só com "Faixa nova: 2 de 4.". 15 testes novos (`celebrate.test.ts`, `state/__tests__/celebrations.test.ts`, 2 em `scenes.test.ts`), com mutação; `pnpm test` 1.154 passando. Passo 9 na P17 |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes`, da
  `today-visual` e da `quest-detail` (sem commit). A branch fica a cargo do `revisor-codigo`; a atual
  (`guilhermebittelbrunn/cycle-app-delivery`) não é protegida e não segue o padrão. Proposta da revisão: `feat/v1-screens-visual`,
  sem renomear nesta rodada.
- Duas regras entraram como provisórias, com o texto proposto para o `PRODUCT-SPEC.md` nas perguntas: "Dia completo" só
  para hoje (Q114) e "Subiu de nível" também depois da revisão (Q115).
- O `/test` rodou com o `review` ainda em `in-progress` (plano de commits esperando aprovação); o status do `review` não
  foi mudado. O E1 da rodada 1 foi corrigido pelo revisor e retestado na rodada 2.
