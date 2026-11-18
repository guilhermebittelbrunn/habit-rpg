# Handoff: quest que saiu na revisão e dia fechado sem "a fazer" (`closed-days`)

Implementação do [plano](../analyze/plan.md) no working tree da branch `guilhermebittelbrunn/cycle-command-v4`, em
cima da `wake-anchor`, sem commit. Diff isolado desta feature: `.context/feature-diff.sh 03-closed-days --stat`
(20 arquivos, +419 −28).

## Blueprint → arquivos

| Blueprint | Arquivo | O que mudou |
|-----------|---------|-------------|
| 10.1 | `src/engine/constants.ts` | `REVIEW_CLOSED_STATUSES = ["paused", "removed"]`, `QuestStatus` no import |
| 10.2 | `src/engine/progression/access.ts` | `isClosedByReview`, `QuestEditInput`, `requireEditableQuest` (dia primeiro, depois a quest) |
| 10.2 | `src/engine/progression/board.ts` | `BoardQuest.editable = isEditableDay(access) && !isClosedByReview(programQuest)` |
| 10.2 | `src/engine/types.ts` | campo `editable` em `BoardQuest` |
| 10.2 | `src/engine/xp/edit.ts`, `progression/amount.ts`, `progression/session.ts` | `planCompletion`, `planUndo`, `planAmountChange` e `planSessionLog` chamam `requireEditableQuest(input)` |
| 10.2 | `src/engine/progression/index.ts` | exporta `isClosedByReview`, `QuestEditInput`, `requireEditableQuest` |
| 10.2 | `src/engine/__tests__/closedDays.test.ts` | novo, 17 testes |
| 10.6 | `src/features/today/TodayQuestList.tsx` | `canEdit(quest)` no check, nos botões de quantidade e no toque longo |
| 10.6 | `app/(tabs)/today.tsx` | a folha de pular só abre para quest com `editable` |
| 10.6 | `app/quest/[questId]/index.tsx` | `questEditable` no rodapé, no `SessionLogCard`, na `SkipSheet` e na `SessionLogSheet`; a linha `readOnly` segue o `editable` do dia (CD-D5) |
| 10.6 | `src/features/quest/SessionLogCard.tsx` | `metTodo` só com `editable`; senão `metClosed`. Doc do prop atualizado |
| 10.6 | `src/features/today/useQuestActions.ts` | `skip` e `unskip` com `requireEditableQuest` |
| 10.6 | `questText.test.ts`, `questDetailText.test.ts`, `foundationNotice.test.ts` | `editable: true` no builder de `BoardQuest` |
| 10.7 | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `quest.session.metClosed` |
| 10.8 | `docs/SCREENS.md` | linhas `QuestDetail` e `PastDay` |

## Regras do motor

| Regra | Constante | Testes (`closedDays.test.ts`) |
|-------|-----------|-------------------------------|
| CD-R1: quest pausada, removida ou trocada na revisão salva não aceita mudança, nem no último dia da semana visto como ontem | `REVIEW_CLOSED_STATUSES` | 4 testes: remoção (repro do O3), troca, pausa, revisão adiada |
| CD-R2: os planos de mudança e o pular recusam a quest fechada com `INVALID_PROGRESS_INPUT` `field: "quest"`; anteontem segue com `field: "date"` | - | 6 testes: concluir, desfazer, água (+ e −), esteira, `requireEditableQuest`, anteontem |
| CD-R3: o que foi feito antes da revisão continua contando | - | 4 testes: feita e sem edição, taxa da semana 5 (2 de 7) igual na revisão e no histórico depois, semana 5 e contagem do calendário iguais antes e depois, a fazer sem conclusão |
| CD-R4 (provisória): graduada continua editável no Dia 35 | `REVIEW_CLOSED_STATUSES` não lista `graduated` | 1 teste: graduação real pela revisão (automatismo 8 e 9, 7 de 7), `planUndo` não lança |
| CD-R5: dia editável continua hoje e ontem | `EDITABLE_PAST_DAYS` | 2 testes: anteontem sem edição, hoje com edição |

Os testes montam a revisão de verdade (`reviewWeek` + `applyReviewChoices`) e aplicam os `statusChanges` como o
`ReviewRepository` grava. Para a troca, o teste injeta a opção `reading` no resultado, como o `weeklyReview.test.ts`
já faz.

### Mutação (cópias em `/tmp/cd-mut`, restauradas e conferidas com `cmp`)

| Mutação | Resultado em `pnpm exec vitest run src/engine/__tests__/closedDays.test.ts` |
|---------|------------------------------------------------------------------------------|
| `REVIEW_CLOSED_STATUSES = []` | 10 falham, 7 passam (os que sobram são a revisão adiada, anteontem, taxa e histórico de CD-R3, CD-R4 e CD-R5, que não dependem da regra) |
| `editable` do quadro sem `!isClosedByReview` | 5 falham (CD-R1 ×3, CD-R3 ×2) |
| os quatro planos de volta a `requireEditableDay` | 4 falham (CD-R2 concluir, desfazer, água, esteira) |
| restaurado | 17 passam |

## Schema

Nenhuma migration. Nenhum dado gravado muda: `status`, `status_since`, conclusões e XP ficam como estão.

## Códigos de erro

Nenhum novo. A recusa reaproveita `INVALID_PROGRESS_INPUT` (`details.field = "quest"`), que já tem texto em
pt-BR e en. Chave nova de UI: `quest.session.metClosed` nos dois idiomas; paridade coberta por
`src/i18n/__tests__/parity.test.ts` dentro do `pnpm gates`.

## Desvios em relação ao plano

Nenhuma decisão do plano estava errada. Diferenças pequenas:

- O quadro de teste tem três quests (Sem cigarro, Água, Esteira), não duas, para testar a pausa da esteira e a água
  removida no mesmo cenário da semana 5.
- O teste de histórico compara a entrada da semana 5 e a contagem `done`/`missed` do calendário, não a lista inteira
  de semanas. Antes da revisão a quest ativa já mostra a semana 6 (hoje é o Dia 36), então a lista inteira difere por
  causa do dia de hoje, não da regra.
- Um teste a mais em CD-R5: quest ativa hoje continua editável.
- Efeito colateral: `planUndo` agora lança `INVALID_PROGRESS_INPUT` (`quest`) quando a quest não está em `quests`,
  porque `requireEditableQuest` busca a `ProgramQuest`. Antes ele não conferia. No app a lista sempre traz a quest
  (`loadProgramState`), e a suíte inteira passou sem ajuste.

## Decisões em aberto

As do plano, sem mudança: CD-Q1 (graduada), CD-Q2 (frase na tela da quest fechada), CD-Q3 (texto `quest.session.empty`
em dia fechado) e CD-Q4 (parágrafo no PRODUCT-SPEC). Nenhum bloqueio.

## Validação

- `pnpm gates`: Biome checou 506 arquivos sem erro; `tsc --noEmit` limpo; Vitest com 97 arquivos e 2331 testes
  passando.
- `pnpm exec vitest run src/engine/__tests__/closedDays.test.ts src/i18n src/features`: 38 arquivos, 304 testes
  passando.
- Formatação: `pnpm exec biome check --write` só nos arquivos desta feature.

Não subi o app nem usei agent-browser.

## A verificar no `/test`

Nada abaixo foi medido: são as telas, que não têm teste unitário. Repros pela semente E/F do plano (seção 8).

- Hoje em ontem (Dia 35), depois de salvar a revisão removendo Sem cigarro e pausando a esteira: as duas em "A fazer"
  sem check, toque longo sem folha de pular, dica `today.quest.openHint`; Água feita com "Desfazer"; a quarta quest
  com "Concluir" (F1, F7).
- Água removida no Dia 35: só a barra, sem + e − (critério "trocada e pausada").
- Tela da quest fechada em ontem: sem rodapé, sem a linha "Só dá para mudar hoje e ontem.", link de histórico ok (F2).
- Esteira pausada em ontem com registro na meta: texto `metClosed`, sem "Editar registro" (F3).
- Esteira ativa em anteontem com registro na meta: `metClosed` e linha `readOnly` (F4).
- Revisão adiada: comportamento antigo em ontem, com `metTodo` e "Editar registro" (F5).
- Semente F: Sem cigarro em "Feitas" sem "Desfazer" e taxa da semana 5 no histórico igual antes e depois (F6).
- Erro de corrida (revisão salva com a Hoje aberta): mostra `errors.INVALID_PROGRESS_INPUT` e não grava.
- `metClosed` em pt-BR a 375 × 667 sem corte; F1, F3 e F4 nos dois idiomas.

## Pendências manuais

Nenhuma nova. Sem migration, permissão ou build; o Expo Go pega no próximo carregamento.
