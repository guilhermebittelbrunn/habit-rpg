---
id: celebrations
title: Celebrações de dia, nível e hábito formado
status: done
roadmap: F4
value: médio
effort: M
area: [engine, ui, app, i18n]
expo_go: sim
depends_on: [today-screen, weekly-review]
contends_on: [app/_layout.tsx, app/(tabs)/today.tsx, src/ui/index.ts]
feature: celebrations
updated: 2026-11-11
---

# Celebrações de dia, nível e hábito formado

## Situação

O motor já paga o bônus do dia completo, sobe o nível e gradua quests, mas o app só registra isso numa
linha de texto. O protótipo marca esses momentos com uma tela cheia, a cena ou um brilho no fundo e um
único botão de saída. É o retorno que faz valer o esforço do dia.

## Origem

- `PRODUCT-SPEC.md` § XP, atributos e níveis: tabela de XP (dia completo +25, quest graduada +200),
  fórmula do nível e faixas de nível.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação: graduação por automaticidade.
- `KNOWLEDGE-BASE.md` KB-5 (graduação pela nota, não pelo calendário), KB-11 (recompensa ajuda a criar o
  hábito).

## O que já existe no repo

- `src/engine/xp/xp.ts:51`: bônus do dia completo; `:83`: bônus de graduação.
- `src/engine/xp/level.ts:8` e `:22`: nível e progresso a partir do XP total.
- `app/(tabs)/today.tsx:198` a `:202`: texto `today.fullDay` na aba Feitas.
- `src/features/review/ReviewResultCard.tsx:79`: graduação como uma linha dourada no card do resultado.
- **Lacuna:** as três telas de celebração e a regra de quando cada uma aparece.

## Proposta — corte mínimo

- [x] Ao concluir a última quest do dia, abre "Dia completo" com o XP do dia, o streak e a barra de
      nível.
- [x] Se a conclusão cruzou um nível, "Dia completo" leva a "Subiu de nível": rosto do personagem, nível
      novo, atributos atuais e a barra até o próximo.
- [x] Quando o nível novo abre uma faixa (níveis 5, 9 e 13), "Subiu de nível" mostra o retrato da faixa
      nova; sem a arte da faixa, mostra o rosto de sempre.
- [x] Uma quest graduada na revisão abre "Hábito formado" com o bônus e a vaga aberta.
- [x] Cada celebração aparece uma vez por evento; voltar ao app depois não repete.
- [x] Com "reduzir movimento" ligado, as telas aparecem sem animação.

### Telas

- `DayComplete`
- `LevelUp`
- `Graduation`

### Fora do corte

- Marcos de streak, troca de fase e Dia 66: `milestones`, que reaproveita o padrão de celebração daqui.
- Som e vibração.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | faixa de nível a partir do nível (níveis 1, 5, 9 e 13), com teste; constantes nomeadas |
| `ui` | padrão de tela de celebração (fundo, texto embaixo, botão único), brilho animado com fallback |
| `app` | apresentação em modal, controle de "já mostrado" por evento |
| `i18n` | `celebrate.*` |

## Riscos e trade-offs

- Desfazer a última quest depois de ver "Dia completo" tira o bônus. A tela já mostrada não volta, mas o
  XP precisa voltar certo.
- Saber se a conclusão cruzou um nível exige comparar o nível antes e depois. Se o motor ainda não expõe
  isso, a comparação entra lá, com teste. Medido em 2026-11-11: não expõe, e também não há função de faixa
  de nível em `src/engine`.
- A arte das faixas (lote 13 de `docs/design/art-prompts.md`) ainda não foi gerada (`docs/PENDING.md`); o
  artboard `LevelUp` usa a folha do personagem, que é o fallback deste corte.

## Sinais de pronto

- Concluir a última quest abre "Dia completo" uma vez; reabrir o app não mostra de novo.
- Com 2.540 XP no nível 7, concluir uma quest de +25 XP leva a "Subiu de nível" no nível 8
  (40 × 8² = 2.560).

## Perguntas em aberto

- Onde guardar o "já mostrado"? — **recomendação:** derivar do histórico gravado (o dia já tem o bônus, o
  nível já foi alcançado) em vez de criar tabela nova.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Host global: `CelebrationHost` em `app/_layout.tsx:70`.
- Disparo ao concluir: `celebrateCompletion` em `src/features/today/useQuestActions.ts:110`; ao salvar a revisão: `celebrateReview` em `src/features/review/useSaveReview.ts:48`.
- "Dia completo": `src/features/celebrations/DayCompleteView.tsx:27`. "Subiu de nível" com retrato da faixa ou rosto de sempre: `src/features/celebrations/LevelUpView.tsx:43` e `hasTierPortrait` em `src/features/illustrations/scenes.ts:192`. As artes das faixas ainda são `null` (`scenes.ts:166` a `:169`), então hoje aparece o rosto.
- "Hábito formado" com bônus e vaga: `src/features/celebrations/GraduationView.tsx:56` e `:57`.
- Uma vez por evento: marcas gravadas em `src/features/celebrations/marks.ts:19` e `:29`, com teste em `src/features/celebrations/__tests__/marks.test.ts`.
- Sem animação com "reduzir movimento": `src/ui/components/PopIn.tsx:27` e `CelebrationGlow.tsx:40`.
