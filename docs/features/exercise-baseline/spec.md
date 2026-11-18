---
id: exercise-baseline
title: Movimento garantido para quem é sedentário
status: done
roadmap: F2
value: alto
effort: M
area: [engine, app, i18n]
expo_go: sim
depends_on: []
contends_on: [src/engine/constants.ts]
feature: exercise-baseline
updated: 2026-11-17
---

# Movimento garantido para quem é sedentário

## Situação

Respondendo que não se exercita, o plano pode sair sem nenhuma quest de exercício. Isso aconteceu duas vezes
no teste. Há dois caminhos para isso. Sem "Saúde" entre as áreas de A2, o bloco de saúde não aparece e o app
nunca sabe que você é sedentário. Com "Saúde" e "nenhum dia de exercício", o tipo Starter reduz o plano para 4
quests, três vagas já estão ocupadas pela base e pelo sono, e a pontuação favorece quests de outros pilares.
O resultado, no caso reproduzido, foi água, redes, acordar e leitura. Esta fatia garante uma quest de
movimento para quem é sedentário e pergunta o nível de atividade de todo mundo.

## Origem

- `PRODUCT-SPEC.md` § Questionário (B2 só aparece com Saúde em A2).
- `PRODUCT-SPEC.md` § Montagem do plano (passos 1 a 6, pontuação e corte) e § Nível de dose (Starter −1).
- `PRODUCT-SPEC.md` § Perfil (regra de Body por nível físico).
- `KNOWLEDGE-BASE.md` KB-4 (começar simples) e KB-9 (manhã primeiro).
- `PRODUCT-SPEC.md` § Questionário (B2 no bloco base) e § Montagem do plano › Vaga de movimento e Pontuação
  (regras de 2026-11-16).

## O que já existe no repo

- `src/engine/questionnaire/questions.ts:75` e `:100`: B2 (dias de exercício, com "Nenhum, ainda não me
  exercito") só aparece com Saúde em A2.
- `src/engine/profile/resetType.ts:12`: B2 = nenhum leva ao tipo Starter; `src/engine/planner/dose.ts:30` e
  `src/engine/constants.ts:116` e `:124` baixam a dose e o limite para 4 quests. (A auditoria de 2026-11-16
  corrigiu a linha do Starter: a 115 é a do Rebuilder.)
- `src/engine/planner/select.ts:66` a `:70` e `:117`: base e sono nunca saem no corte; `:95` a `:100`: o corte
  tira a menor pontuação.
- `src/engine/planner/score.ts:20` a `:24`: o bônus de 0,2 por atributo ainda não coberto conta os atributos da
  base. Água e redes cobrem STR, CON, FOC e DIS, os mesmos de toda quest de Body, então exercício nunca ganha
  esse bônus.
- `src/engine/planner/alternatives.ts:31`: na revisão do plano, a troca é só dentro do mesmo pilar, e não
  existe "adicionar".
- **Lacuna:** saber que a pessoa é sedentária sem depender de A2, reservar uma vaga de movimento e corrigir o
  viés da pontuação.

## Proposta — corte mínimo

- [x] A pergunta do nível de atividade ("Quantos dias por semana você se exercita hoje?") sai do bloco de
      saúde e passa para o bloco base, para todo mundo.
- [x] Com "nenhum dia", o plano tem uma vaga de movimento que não sai no corte: a quest de movimento mais
      simples que a pessoa pode fazer, respeitando limitações e equipamentos.
- [x] O bônus de atributo novo não conta os atributos da base universal.
- [x] O caso reproduzido (Saúde, Mental e Disciplina; nenhum dia de exercício; dose 1) sai com uma quest de
      movimento, com teste.
- [x] Sem Saúde em A2 e com "nenhum dia", o plano também sai com a vaga de movimento.

Nota da auditoria incremental de 2026-11-17 (branch `guilhermebittelbrunn/cycle-command-v3`, sem commit; `origin/main` continua em `04d9666`): os cinco itens estão no código do working tree. B2 está no bloco base, para todos
(`src/engine/questionnaire/questions.ts:197`), e respostas antigas sem B2 sobem com Nenhum
(`src/engine/questionnaire/upgrade.ts:43`). Com B2 = Nenhum entra a vaga de movimento no passo `movement`, com pontuação
nula, que o corte não tira (`src/engine/planner/select.ts:78`, `:79` e `:114`). O bônus de atributo usa
`coveredAttributes`, sem a base (`src/engine/planner/select.ts:48`). O caso reproduzido tem teste
(`src/engine/__tests__/planner.test.ts:1488` e `:1504`). A feature passou por analyze, develop, review e test sem falha
(`docs/features/exercise-baseline/STATE.md`). Para fechar falta o merge em `main`. Depois desta spec, a
`exercise-modality-treadmill` subiu o questionário para a versão 5 e trocou a vaga pela esteira quando ela é elegível
(`src/engine/planner/select.ts:118`), como a própria spec previa.

Nota da auditoria de 2026-11-17 contra `main` (`fac903a`, PR #9, com o working tree limpo): conferi de novo os cinco itens no código de `main`, nas mesmas linhas da nota acima (`src/engine/questionnaire/questions.ts:197`, `upgrade.ts:43`, `src/engine/planner/select.ts:48`, `:78`, `:79`, `:114` e `:118`, testes em `planner.test.ts:1488` e `:1504`). A spec passa a `done` e fica arquivada com a feature. O roteiro EB-P2 do iPhone (`docs/PENDING.md:551`) segue aberto e não faz parte do corte.

### Telas

- `Question`: a pergunta muda de bloco; o texto e as opções continuam.

### Fora do corte

- Perguntas novas de modalidade, equipamento e dados do corpo: `exercise-modality-treadmill`.
- Botão "adicionar quest" na revisão do plano.
- Quest de natação para quem marca piscina.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | pergunta no bloco base; vaga de movimento protegida no corte; pontuação sem a base; versão do questionário |
| `app` | nada além da ordem das perguntas |
| `i18n` | texto da pergunta, se mudar |

## Riscos e trade-offs

- A vaga protegida ocupa um dos 4 lugares da dose 1. Sobra menos espaço para o foco e para as áreas.
- Mudar a pontuação mexe em todos os planos, não só nos sedentários. Os testes de referência do planner
  precisam ser revistos com cuidado.

## Sinais de pronto

- Com "nenhum dia de exercício", todo plano tem ao menos uma quest de movimento, com Saúde em A2 ou não.
- Os testes do planner passam com a pontuação nova, e a mudança em cada plano de referência está explicada no
  plano da feature.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- A vaga de movimento é `post_meal_walk`; com limitação de joelho ou quadril, `stretching`. Com esteira em casa
  e preferência por esteira ou caminhar (`exercise-modality-treadmill`), a vaga é a esteira.
- O Starter mantém o −1 de dose.

Sem pergunta aberta. O PRODUCT-SPEC § Perfil (linhas de B2 e do tipo Starter) ainda fala em "Iniciante"; isso
é texto atrasado, listado no `BACKLOG.md`, e não muda esta spec: o código já usa "Nenhum".
