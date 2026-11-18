---
id: vice-shadows
title: Sombras dos vícios
status: done
roadmap: F8
value: médio
effort: M
area: [engine, assets, ui, app, i18n]
expo_go: sim
depends_on: []
contends_on: [src/engine/constants.ts]
feature: vice-shadows
updated: 2026-11-17
---

# Sombras dos vícios

## Situação

As quests de abstinência e de limite (redes, pornografia, cigarro, games, junk food, álcool e procrastinação)
aparecem iguais às outras: um card com a cena e um check. Não fazer algo não tem imagem de progresso. Esta
fatia dá a cada vício uma sombra que enfraquece conforme o streak da quest cresce. Assim, cada dia sem recair
vira um golpe visível, e a recaída tem uma cara própria no aviso de resgate.

## Origem

- `PRODUCT-SPEC.md` § Questionário: D1 e V1 (os 7 vícios).
- `PRODUCT-SPEC.md` § Montagem do plano, passo 5 (vícios e substituto).
- `PRODUCT-SPEC.md` § XP › Streaks (streak por quest) e § Progressão › Resgate.
- `KNOWLEDGE-BASE.md` KB-12 (o substituto é o que vira hábito) e KB-7 (resgate após 2 faltas).
- `PRODUCT-SPEC.md` § XP › Streaks › Sombra do vício (estágios pelo streak; regra de 2026-11-16).

## O que já existe no repo

- `src/engine/constants.ts:200`: `QUEST_BY_VICE` liga cada vício à sua quest (`social_media`, `no_porn`,
  `no_smoking`, `gaming_limit`, `balanced_meal`, `no_alcohol`, `focus_block`).
- `src/engine/planner/select.ts:80`: o passo de vícios do planner.
- O streak por quest já é calculado pelo motor e mostrado no selo do card.
- `docs/design/scenes/rpg/`: as 7 sombras fortes (`vice_<vício>_strong`), a sombra da recaída
  (`vice_relapse`) e os estágios enfraquecido (`_weak`) e quase vencido (`_fading`) de redes, pornografia,
  cigarro e games. Quadradas, até 98 KB.
- **Lacuna:** o estágio da sombra no motor, as artes no app e os estágios enfraquecidos de junk food, álcool e
  procrastinação, que ainda não foram gerados.

## Proposta — corte mínimo

- [x] O motor diz o estágio da sombra de cada quest de vício a partir do streak dela: forte, enfraquecida ou
      quase vencida (limites na pergunta abaixo, como constantes nomeadas e com teste).
- [x] A tela da quest de vício mostra a sombra do estágio atual e quantas ocorrências faltam para o próximo.
- [x] O aviso de resgate de uma quest de vício mostra a sombra da recaída.
- [x] Na revisão semanal, a quest de vício cuja sombra mudou de estágio ganha uma linha ("A sombra do álcool
      enfraqueceu").
- [x] Sem a arte de um estágio, o app usa a do estágio anterior com opacidade menor.

Nota da auditoria incremental de 2026-11-17 (branch `guilhermebittelbrunn/cycle-command-v3`, sem commit; `origin/main` continua em `04d9666`): os cinco itens estão no código do working tree. O estágio sai do streak
(`shadowStageFor`, `src/engine/xp/shadow.ts:33`; limites em `SHADOW_STAGE_STARTS`, `src/engine/constants.ts:403`) e
volta um estágio quando o streak zera (`constants.ts:405`). A tela da quest mostra a sombra
(`app/quest/[questId]/index.tsx:238`), o resgate de uma quest de vício usa a arte da recaída
(`src/features/illustrations/viceArt.ts:86` a `:93`), e a revisão ganha a linha da mudança (`app/review/result.tsx:47`).
Sem a arte do estágio, vale a do anterior com opacidade menor (`viceArt.ts:73` a `:77`). A feature passou por analyze,
develop, review e test sem falha (`docs/features/vice-shadows/STATE.md`). Para fechar falta o merge em `main`. Seis
artes ainda faltam, os estágios enfraquecido e quase vencido de junk food, álcool e procrastinação (`null` em
`viceArt.ts:49` a `:56`; `docs/PENDING.md:605`); o fallback cobre e não bloqueia o fechamento.

Deriva: a sombra também some em quest removida ou encerrada, não só na graduada (`viceShadow`,
`src/engine/xp/shadow.ts:66`), por decisão do orquestrador no review. O PRODUCT-SPEC § XP › Streaks (linha 354) só fala
da graduação; o texto proposto está na tabela "Texto atrás do código" do `BACKLOG.md`.

Nota da auditoria de 2026-11-17 contra `main` (`fac903a`, PR #9, com o working tree limpo): conferi de novo os cinco itens no código de `main`. Correção de linhas na nota acima: a escolha da arte com fallback é `viceShadowArt`, em `src/features/illustrations/viceArt.ts:71` a `:79`, e a arte do resgate é `rescueArt`, em `viceArt.ts:87`, chamada em `src/features/today/TodayNotices.tsx:52`; a tela da quest recebe a sombra de `src/features/quest/useQuestDetail.ts:72`. A spec passa a `done` e fica arquivada com a feature. As seis artes que faltam (`docs/PENDING.md:605`) e a conferência da sombra da pornografia (`:613`) seguem abertas e não fazem parte do corte.

### Telas

- `QuestDetail`: seção da sombra. Ainda sem artboard; o protótipo precisa ganhar a variação.
- `TodayStates`: aviso de resgate com `vice_relapse`.
- `WeeklyReview`: linha da mudança de estágio.

### Fora do corte

- A sombra no card da Hoje.
- Animação de "golpe" ao concluir a quest.
- Sombras para quests que não são de vício.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | estágio da sombra pelo streak, com limites nomeados e teste |
| `assets` | até 22 artes em `assets/illustrations/` (limite de 100 KB cada) |
| `ui` | bloco de imagem com legenda de estágio |
| `app` | seção na tela da quest, arte no aviso de resgate, linha na revisão |
| `i18n` | nome de cada sombra, nome dos estágios, texto da mudança de estágio |

## Riscos e trade-offs

- `balanced_meal` (junk food) e `focus_block` (procrastinação) não são quests de abstinência; a sombra
  representa o vício que elas substituem. O texto precisa deixar isso claro.
- A sombra da pornografia foi gerada sem conteúdo sexual (tela no rosto e cabos). Conferir de novo no
  aparelho antes de entregar.
- Faltam 6 artes (`_weak` e `_fading` de junk food, álcool e procrastinação). O fallback cobre, mas o efeito
  fica menor nesses três.

## Sinais de pronto

- Uma quest `no_alcohol` com streak 0 mostra a sombra forte; com o streak no limite do estágio seguinte,
  mostra a enfraquecida.
- Duas faltas seguidas de `no_smoking` mostram o aviso de resgate com a sombra da recaída.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- Estágios: forte de 0 a 6, enfraquecida de 7 a 20, quase vencida de 21 em diante; some quando a quest gradua.
- Quando o streak zera, a sombra volta um estágio.

Sem pergunta aberta.
