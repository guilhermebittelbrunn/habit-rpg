---
id: today-screen
title: Tela Hoje
status: done
roadmap: F3
value: alto
effort: M
area: [ui, app, data, i18n]
expo_go: sim
depends_on: [rules-engine, onboarding-questionnaire]
contends_on: [src/ui/index.ts, app/(tabs)/today.tsx]
feature: today-screen
updated: 2026-11-11
---

# Tela Hoje

## Situação

É a tela que você abre todo dia. Precisa mostrar o que fazer agora, deixar concluir com um toque e dar a
sensação de progresso (XP, streak, Dia N de 66).

## Origem

- `PRODUCT-SPEC.md` § Montagem do plano — distribuição na semana, dias fixos, âncoras.
- `PRODUCT-SPEC.md` § Recursos extras do motor — encadeamento, check-in de energia, modo dia difícil.
- `PRODUCT-SPEC.md` § XP, atributos e níveis — XP, bônus, streaks.
- `KNOWLEDGE-BASE.md` KB-4, KB-6, KB-11.

## O que já existe no repo

- F1: plano, XP e streaks vêm das subtarefas `rules-engine-planner` e `rules-engine-progression-xp`, que
  ainda não existem (auditoria de 2026-11-09). F2: programa gravado.
- F0: `app/(tabs)/today.tsx` existe só com o texto de vazio (`today.empty`, linha 9). `ProgressBar` já está no
  barril da UI (`src/ui/index.ts:5`).
- **Lacuna:** a tela e a gravação de conclusão.

## Proposta — corte mínimo

- [x] Cabeçalho: Dia N de 66, nível e barra de XP, streak geral.
- [x] Abas A fazer / Feitas / Puladas; quests agrupadas por âncora (encadeamento).
- [x] Card de quest com frase se–então, meta do dia (ou versão mínima nas semanas 1–3) e atributos.
- [x] Concluir e desfazer, gravando `Completion` + XP numa transação; pular com motivo opcional.
- [x] Navegar para dias anteriores (só leitura além de ontem) e ver o plano dos próximos.
- [x] Check-in de energia opcional e modo dia difícil (só versões mínimas, metade do XP).

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`, PR #2): os seis itens estão no código.
Evidência: cabeçalho em `src/features/today/TodayHeader.tsx:13`, usado em `app/(tabs)/today.tsx:135`;
agrupamento por âncora em `src/engine/progression/board.ts:35`; card em `src/ui/components/QuestCard.tsx:27`;
concluir e desfazer em transação em `src/data/repositories/CompletionRepository.ts:102` e `:139`; pular com
motivo opcional em `src/data/repositories/SkipRepository.ts:25`; dias anteriores em
`src/engine/progression/access.ts:8`; dia difícil com metade do XP em `src/engine/xp/xp.ts:33`. Testes em
`src/engine/__tests__/dayBoard.test.ts`, `dayEdit.test.ts` e `src/data/__tests__/CompletionRepository.test.ts`.

O que o código faz além do que a spec dizia:

- o pulo tem tabela própria, `skips` (migration `0006`), e concluir apaga o pulo do dia;
- no dia difícil, quest que já está na versão mínima (semanas 1 a 3) não perde metade do XP;
- a virada de dia com o app aberto é tratada em `src/features/app/useCurrentDate.ts`;
- a Hoje também mostra os avisos de revisão e de backup e o botão "Novo ciclo" depois do Dia 66.

Os hooks se chamam `useQuestActions` e `useTodayQuests`.

### Fora do corte

- Conclusão automática pelo Health (F9). Ilustrações nos cards (F8).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | `QuestCard`, `StatTile`, `SegmentBar`, cabeçalho |
| `app` | `app/(tabs)/today.tsx`, hooks `useTodayQuests`, `useCompleteQuest`, `useCheckin` |
| `data` | consultas por data; transação de conclusão |
| `i18n` | `today.*` |

## Riscos e trade-offs

- Virada de dia com o app aberto: a tela precisa recalcular o "hoje".
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: `QuestCard`, `StatTile` e `SegmentBar` entram no barril da UI.
- `app/(tabs)/today.tsx` entrou no `contends_on` na auditoria de 2026-11-09: `backup-settings` e o lembrete da
  `weekly-review` também escrevem nessa tela.

## Sinais de pronto

- Concluir todas as quests do dia dá o bônus de dia completo uma vez só.
- Desfazer devolve o XP.
- Uma falta isolada depois de 3 cumprimentos não zera o streak da quest.

## Perguntas em aberto

- Editar conclusão de dias antigos? — **recomendação:** só ontem.
