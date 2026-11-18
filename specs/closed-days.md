---
id: closed-days
title: Quest que saiu na revisão e dia fechado sem "a fazer"
status: approved
roadmap: F4
value: baixo
effort: P
area: [engine, app, i18n]
expo_go: sim
depends_on: []
contends_on: [src/engine/progression/review.ts, src/engine/progression/weeks.ts]
feature: -
updated: 2026-11-17
---

# Quest que saiu na revisão e dia fechado sem "a fazer"

## Situação

Dois textos do app dizem que dá para fazer algo que já não faz sentido. Primeiro: você remove uma quest na revisão
semanal e, no último dia da semana revisada (que no dia seguinte ainda é "ontem", aberto para edição), a quest
removida continua com o botão "Concluir". Concluir ali daria XP a uma quest que você acabou de tirar do plano.
Segundo: na tela da esteira, num dia que já não aceita conclusão, o card da sessão diz "Atinge a meta do dia, mas a
quest está a fazer", como se ainda desse para concluir. Esta fatia fecha a quest removida a partir da revisão e
troca o texto do card nos dias fechados.

## Origem

- Achados da auditoria do backlog de 2026-11-17, vindos de dois `/test`:
  - O3 da `vice-shadows` (`docs/features/vice-shadows/test/report.md:92`): "No Dia 35, já revisado, a Hoje ofereceu
    'Concluir Sem cigarro' para a quest que a revisão tinha acabado de remover";
  - observação da `treadmill-session-log` (`docs/features/treadmill-session-log/test/report.md:153`): "a quest está a
    fazer" num dia anterior a ontem.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Revisão no fim de cada semana do programa (linhas 279 a 288):
  pausar, trocar ou remover a quest na revisão.
- Decisão sua em 2026-11-17: a remoção feita na revisão fecha a quest no dia da revisão, e o card da sessão não mostra
  "a fazer" num dia que não aceita mais conclusão.

A regra ainda não está no PRODUCT-SPEC. Texto proposto para a § Revisão no fim de cada semana do programa, depois da
tabela (linha 288), sem editar o arquivo:

> **Quest que sai na revisão.** A quest removida ou trocada na revisão sai do plano no último dia da semana revisada.
> Depois que a revisão é salva, ela não aceita mais conclusão em nenhum dia, nem no último dia da semana, que ainda
> pode estar aberto como "ontem". O que já foi feito nela continua contando.

## O que já existe no repo

- `src/engine/progression/pending.ts:14` e `:34`: a revisão da semana N só abre depois do último dia dela; no dia
  seguinte, esse último dia ainda é "ontem" (`canDefer`, `pending.ts:50`).
- `src/engine/progression/access.ts:8` e `:20`: hoje e ontem aceitam concluir, desfazer e pular.
- `src/engine/progression/review.ts:341` (troca) e `:350` (pausa e remoção): a quest que sai recebe
  `statusSince` = último dia da semana revisada.
- `src/engine/progression/weeks.ts:90`: `isQuestLiveOn` mantém a quest viva até `statusSince`, inclusive, e
  `scheduledOn` (`src/engine/progression/day.ts:58`) a põe no dia. Por isso o último dia da semana revisada ainda
  oferece "Concluir" para a quest removida.
- `src/features/quest/SessionLogCard.tsx:46` e `:47`: com o registro na meta e a quest não feita, o card mostra
  `quest.session.metTodo` (`src/i18n/pt-BR.ts:452`) sem olhar `editable`, que já chega ao card (`:18`; preenchido em
  `src/features/quest/useQuestDetail.ts:69`).
- **Lacuna:** a quest que saiu na revisão aceitar conclusão depois dela, e um texto do card para o dia fechado.

## Proposta — corte mínimo

- [ ] Depois que a revisão é salva, a quest removida ou trocada nela não oferece "Concluir" (nem pular) em nenhum
      dia: nem no último dia da semana revisada, quando ele ainda é "ontem", nem na tela da quest.
- [ ] O que já foi feito nessa quest antes da revisão continua contando: a taxa da semana revisada, o XP e o
      histórico da quest não mudam.
- [ ] Num dia que não aceita mais conclusão, com o registro na meta e a quest não feita, o card da sessão mostra um
      texto de dia fechado, em pt-BR e en, no lugar de `quest.session.metTodo`.
- [ ] Teste do motor: quest removida na revisão feita no dia seguinte ao último dia da semana, com e sem conclusão
      nesse último dia.

### Telas

- `PastDay`: o último dia da semana revisada, visto como "ontem", sem "Concluir" na quest removida.
- `QuestDetail`: a quest removida, aberta nesse dia, sem ação de concluir; o card da sessão com o texto de dia
  fechado.

### Fora do corte

- Fechar o último dia da semana revisada para todas as quests (ver pergunta abaixo).
- Mudar quando a revisão abre.
- Outros textos de dia fechado além do card da sessão.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | a quest que saiu na revisão deixa de aceitar conclusão depois dela; testes em `weeklyReview.test.ts` e `progression.test.ts` |
| `data` | nenhum (sem migration) |
| `health` | nenhum |
| `ui` | nenhum |
| `app` | o card da sessão escolhe o texto pelo `editable`; a Hoje e a tela da quest seguem o que o motor diz |
| `i18n` | uma chave nova em `quest.session`, em pt-BR e en |

## Riscos e trade-offs

- `statusSince` é lido por várias regras (streak, sombra do vício, hábitos formados, mapa da jornada). Mudar a data
  gravada mexe no histórico de todas. O corte pede o contrário: o histórico fica igual, e só a conclusão depois da
  revisão fecha.
- O `contends_on` é uma estimativa: o `/analyze` pode concluir que a regra mora em `day.ts` ou `access.ts`, e não em
  `weeks.ts`.

## Sinais de pronto

- Revisando a semana 5 no Dia 36 e removendo uma quest, a tela de ontem (Dia 35) não oferece "Concluir" nela, e o
  histórico da quest mostra a semana 5 como antes da revisão.
- Na tela da esteira de um dia anterior a ontem, com o registro na meta e a quest não feita, o card não diz "a fazer".

## Perguntas em aberto

- A quest pausada na revisão segue a mesma regra? **Recomendação:** sim. A pausa sai pelo mesmo caminho da remoção
  (`review.ts:350`) e "Concluir" numa quest pausada tem o mesmo problema. Adotada se ninguém decidir diferente.
- Texto do card no dia fechado. **Recomendação:** pt-BR "Atingiu a meta do dia, mas o dia fechou sem conclusão"; en
  "Reached the day's goal, but the day closed without completion". Adotada se ninguém decidir diferente.
- Depois da revisão salva, o último dia da semana revisada deveria fechar para todas as quests, já que a taxa e o
  bônus da semana foram calculados com ele? **Recomendação:** fica fora deste corte, que segue a sua decisão de
  2026-11-17. Vale uma conversa à parte se concluir outra quest em "ontem" depois da revisão incomodar.
