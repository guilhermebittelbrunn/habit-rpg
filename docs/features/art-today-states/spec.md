---
id: art-today-states
title: Arte nos avisos da Hoje, no check-in e na revisão
status: done
roadmap: F8
value: médio
effort: P
area: [assets, ui, app]
expo_go: sim
depends_on: [today-visual, review-polish]
contends_on: [src/features/illustrations/scenes.ts, app/(tabs)/today.tsx, src/features/today/TodayNotices.tsx]
feature: art-today-states
updated: 2026-11-13
---

# Arte nos avisos da Hoje, no check-in e na revisão

## Situação

A Hoje já mostra o aviso de dia difícil, o de resgate e o estado de "tudo feito", e a revisão já tem uma
abertura. O dia difícil e o "tudo feito" são só texto; o resgate e a revisão reaproveitam cena de quest. O
check-in de energia mostra as três opções com um ícone vetorial cada. Já existem artes próprias para cada
um desses momentos. Esta fatia coloca essas artes nos lugares delas, para que o dia difícil, o resgate e o
fim do dia tenham uma cara própria.

## Origem

- `PRODUCT-SPEC.md` § Recursos extras do motor: check-in de energia e modo dia difícil.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação: resgate e revisão no fim de cada semana.
- `PRODUCT-SPEC.md` § Ilustrações: estilo e formatos.
- `docs/design/art-prompts.md` § Estados da Hoje e retratos (lotes 14 e 15).

## O que já existe no repo

Conferido no código em 2026-11-12.

- `src/ui/components/Notice.tsx:22`: o aviso já aceita uma miniatura à esquerda (`leading`).
- `src/features/today/TodayNotices.tsx:41` a `:65`: aviso de resgate, já com a miniatura da cena da quest em
  resgate (`SceneThumb` com `questScene`, `:50`, no tamanho `NOTICE_THUMB_SIZE`, 56 pt,
  `src/ui/tokens.ts:171`).
- `src/features/today/TodayNotices.tsx:67` a `:83`: aviso de dia difícil, só texto.
- `src/features/today/EnergySheet.tsx:58`: cada opção da folha de energia leva um `EnergyIcon` vetorial no
  `leading` do `OptionRow`.
- `app/(tabs)/today.tsx:129`: texto `today.empty.allDone` quando a aba A fazer fica vazia depois do dia
  completo, mostrado em `:238`.
- `src/features/review/reviewScene.ts:4`: a revisão usa a cena da quest `plan_day`, como fundo da abertura
  (`app/review/index.tsx:48`) e também na faixa do resultado da revisão
  (`src/features/review/ReviewBand.tsx:4`, usada em `app/review/result.tsx:9`).
- `src/features/illustrations/scenes.ts:54`: registro `EXTRA_ART_NAMES`, onde as artes avulsas entram. O
  teste do registro (`src/features/illustrations/__tests__/scenes.test.ts:176`) fixa a lista exata e reprova
  arquivo em `assets/illustrations/extras/` sem entrada.
- `docs/design/scenes/extras/`: `hard_day`, `rescue`, `all_done` e `review_intro` (3:2, até 46 KB) e
  `energy_low`, `energy_normal` e `energy_high` (quadradas, até 44 KB), abaixo do limite de 100 KB.
- **Lacuna:** as sete artes no app e nos componentes.

## Proposta — corte mínimo

- [x] O aviso de dia difícil mostra a cena `hard_day` ao lado do texto.
- [x] O aviso de resgate mostra a cena `rescue`.
- [x] A aba A fazer vazia, depois do dia completo, mostra a cena `all_done` com o texto atual.
- [x] A abertura da revisão usa `review_intro` como fundo.
- [x] Cada opção da folha de energia mostra o retrato correspondente (`energy_low`, `energy_normal`,
      `energy_high`).
- [x] Sem a arte, cada lugar continua como hoje.

### Telas

- `HardDay`: aviso com a cena.
- `TodayStates`: aviso de resgate com a cena.
- `Main`: aba A fazer vazia com `all_done`.
- `ReviewIntro`: fundo com `review_intro`.
- `EnergyCheckin`: retratos nas opções.

### Fora do corte

- Mudar o texto dos avisos.
- Animação nas artes.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | sete artes em `assets/illustrations/extras/` |
| `ui` | nenhum componente novo: `Notice` e `OptionRow` já têm o espaço `leading` |
| `app` | registro das artes e uso nos avisos, na folha, no estado vazio e na revisão |
| `i18n` | nenhum: as artes são decorativas e ficam escondidas do leitor de tela, como as outras ilustrações do app (nota de 2026-11-13) |

## Riscos e trade-offs

- Disputa `src/features/illustrations/scenes.ts` e o teste dele com a `art-character-identity` e a
  `art-milestones`, e `src/features/today/TodayNotices.tsx` com a `art-milestones` (aviso de fundação).
  `app/(tabs)/today.tsx` também está no `contends_on` da fatia 2 da `milestones`.
- A `quantity-progress`, ainda não commitada, não mexeu em `app/(tabs)/today.tsx` nem nos arquivos acima;
  divide com esta spec só os dicionários de i18n.
- A troca da cena da quest pela arte `rescue` tira da miniatura a pista visual de qual quest está em resgate.
  O nome da quest continua no título do aviso.
- Os retratos de energia são quadrados e pequenos na folha (por volta de 56 pt). Precisam ser legíveis
  nesse tamanho no iPhone SE.

## Sinais de pronto

- Com energia baixa, a Hoje mostra o aviso de dia difícil com a cena `hard_day`.
- O teste do registro de cenas passa com as sete artes novas.

## Perguntas em aberto

- A cena entra no aviso como faixa no topo ou como miniatura ao lado do texto? — **recomendação:**
  miniatura à esquerda no `leading` que o aviso já tem, no tamanho do resgate (`NOTICE_THUMB_SIZE`, 56 pt),
  para não empurrar a lista de quests para baixo.
- A faixa do resultado da revisão (`ReviewBand`) também troca `plan_day` por `review_intro`? —
  **recomendação:** não; o corte fala só da abertura, e a faixa fica como está.

## Notas da auditoria

- 2026-11-12: referências conferidas no código e corrigidas. A spec dizia que o resgate era um card de
  texto e que a folha de energia não tinha imagem; o resgate já tem a cena da quest e cada energia tem um
  ícone. O corte não muda. O `contends_on` ganhou o registro `scenes.ts`, que as três specs de arte editam, e
  o `TodayNotices.tsx`, que a `art-milestones` também edita.
- 2026-11-13: o corte está no working tree (feature `art-today-states`), sem commit nem merge. As sete artes
  estão nos cinco lugares, com fallback quando a entrada do registro é `null`. O `/test` deu 18 critérios ✅ e
  3 🔒 (nitidez a 3x, VoiceOver e rolagem no iPhone, ATS-P1), sem ❌. A spec previa um rótulo de acessibilidade
  por arte; o plano tratou as artes como decorativas (ATS-Q4, ATS-D6), que é o padrão do app, e a linha de
  `i18n` acima foi corrigida. Achado baixo: A1, o quadro vazio aparece por cerca de 50 ms quando a `all_done`
  falha ao carregar. A ATS-Q3 (a mesma arte em todo resgate) segue para você rever no uso.
- 2026-11-13, depois do merge: o corte entrou em `main` pela PR #5 (`0d05e1a`). Conferido no código: as sete artes
  estão em `assets/illustrations/extras/` e no registro (`EXTRA_ART`, `src/features/illustrations/scenes.ts:221` a
  `:227`). O resgate e o dia difícil põem a arte na miniatura do aviso (`src/features/today/TodayNotices.tsx:45` e
  `:71`); a aba A fazer vazia mostra a `all_done` (`app/(tabs)/today.tsx:256`); a abertura da revisão usa
  `reviewIntroScene` (`app/review/index.tsx:35`); a folha de energia usa `energyPortrait`
  (`src/features/today/EnergySheet.tsx:51`). Com a entrada do registro em `null`, cada helper volta ao que havia
  antes (`scenes.ts:323` a `:342`). Spec arquivada.
