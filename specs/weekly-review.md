---
id: weekly-review
title: Revisão semanal
status: approved
roadmap: F4
value: alto
effort: M
area: [ui, app, data, i18n]
expo_go: sim
depends_on: [today-screen]
contends_on: [src/ui/index.ts, src/data/migrations/index.ts, app/_layout.tsx]
feature: -
updated: 2026-11-09
---

# Revisão semanal

## Situação

No fim de cada semana o plano precisa se ajustar ao que você realmente fez. Sem a revisão, a rampa sobe às
cegas e as quests nunca se graduam.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação (faixas, nota de automaticidade, graduação, fases).
- `PRODUCT-SPEC.md` § Recursos extras do motor — nota de gosto.
- `KNOWLEDGE-BASE.md` KB-5, KB-8, KB-14.

## O que já existe no repo

- F1: `reviewWeek` e regras de graduação vêm da subtarefa `rules-engine-progression-xp`, que ainda não
  existe (auditoria de 2026-11-09). F3: conclusões gravadas.
- F0: a entrada do app é `app/index.tsx`, que hoje redireciona sempre para `/today` (linha 4). Mostrar a
  revisão antes da Hoje passa por ali ou pelo layout raiz; a F2 mexe no mesmo ponto antes.
- **Lacuna:** o fluxo de revisão e a geração da semana seguinte.

## Proposta — corte mínimo

- [ ] Ao abrir o app depois do fim da semana, a revisão aparece antes da Hoje.
- [ ] Por quest ativa: taxa de conclusão, nota de automaticidade (1–10) e de gosto (1–5).
- [ ] Resultado por quest: avança, mantém, recua, gradua ou pergunta (pausar/trocar/remover).
- [ ] Sugestão de quest nova quando cabe (≥95% por 2 semanas ou vaga aberta), respeitando a fase dos 66
      dias.
- [ ] Grava a revisão e a semana seguinte; a Hoje passa a usar o plano novo.

### Fora do corte

- Gráficos históricos (F5).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | escala 1–10, escala 1–5, card de resultado |
| `app` | `app/review/*`, `useWeeklyReview` |
| `data` | `weekly_reviews`, `plan_weeks` |
| `i18n` | `review.*` |

## Riscos e trade-offs

- Pular a revisão: a semana seguinte precisa ser gerada mesmo assim, com as notas da semana anterior.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: escalas no barril da UI, tabelas novas no registro `MIGRATIONS` e as rotas `app/review/*` no layout raiz.

## Sinais de pronto

- Semana com 79% mantém a meta; com 80% avança.
- Nota ≥8 por 2 semanas com ≥80% gradua e a quest vai para "Hábitos formados".

## Perguntas em aberto

- Revisão obrigatória ou dispensável? — **recomendação:** dispensável, com lembrete na Hoje.
