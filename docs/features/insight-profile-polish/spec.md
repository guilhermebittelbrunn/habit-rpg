---
id: insight-profile-polish
title: Insight e Perfil no visual do protótipo
status: done
roadmap: F5
value: baixo
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [insight-profile, celebrations]
contends_on: [src/ui/index.ts]
feature: insight-profile-polish
updated: 2026-11-11
---

# Insight e Perfil no visual do protótipo

## Situação

O Insight e o Perfil já mostram os números do programa. O protótipo muda a divisão entre os dois: o
Insight fica com a constância dos últimos 14 dias e a conclusão por quest e por pilar; o Perfil ganha o
avatar do personagem, os pilares e os hábitos formados. Com isso o Perfil passa a ser a ficha do
personagem.

## Origem

- `PRODUCT-SPEC.md` § Perfil: pilares, foco e tipo.
- `PRODUCT-SPEC.md` § XP, atributos e níveis: atributos do Dia 1 e projeção do Dia 66.
- `PRODUCT-SPEC.md` § Ilustrações: o avatar.
- `PRODUCT-SPEC.md` § XP, atributos e níveis › Faixas de nível: o visual do avatar por faixa.

## O que já existe no repo

- `app/(tabs)/insight.tsx`: `AttributeCard` (Dia 1, hoje e projeção; motor em
  `src/engine/insight/attributes.ts:13`), `RateList` por semana e por pilar (`src/engine/insight/rates.ts:36`;
  o "por pilar" cobre o programa inteiro, e o artboard mostra a semana), `PillarRadarCard` e `QuestHistory`
  (`insight.tsx:39`).
- `app/(tabs)/profile.tsx`: `ProfileStats` (nível, XP total, streak), cards de tipo de reset e de foco
  (`profile.tsx:41`, o foco em `gold`) e `FormedHabitList` com a data de graduação.
- Folha do personagem: `docs/design/scenes/character-sheet.webp`. A pasta `assets/illustrations/reference/`
  só tem `.gitkeep`; o `assets/README.md` prevê o arquivo como `reference/avatar.webp`. O recorte do rosto
  em 96 pt está no artboard `Profile`.
- **Lacuna:** constância diária de 14 dias, conclusão por quest, avatar, tile do dia e pilares no Perfil.

## Proposta — corte mínimo

- [x] O Insight mostra barras de conclusão dos últimos 14 dias, com o dia de hoje tracejado enquanto não
      fecha.
- [x] O Insight lista a conclusão da semana por quest; a quest mais baixa fica destacada e leva ao
      detalhe da quest.
- [x] O Perfil mostra o avatar da faixa de nível atual (lote 13 do `docs/design/art-prompts.md`); sem a
      arte da faixa, usa o recorte da folha do personagem.
- [x] O Perfil mostra o nível com a barra, os tiles de sequência, dia e total feito, e os 7 pilares com o
      foco marcado.

### Telas

- `Insight`
- `Profile`

### Fora do corte

- Comparar ciclos.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | folha do personagem copiada de `docs/design/scenes/` para `assets/illustrations/reference/` e usada no app |
| `ui` | barras de 14 dias, avatar redondo com recorte |
| `app` | Insight e Perfil recompostos |
| `i18n` | `insight.*`, `profile.*` |

## Riscos e trade-offs

- O `assets/README.md` diz que o avatar fica fora do app. Usar a folha do personagem no Perfil muda essa
  regra.
- O link da lista por quest para o detalhe depende da `quest-detail`; sem ela, a lista só mostra. Na fila
  sequencial da auditoria de 2026-11-11, a `quest-detail` vem antes desta.
- Os retratos de classe no Perfil (`docs/design/art-prompts.md`, lotes 9 e 10) ainda não foram gerados e
  ficam fora deste corte.

## Sinais de pronto

- O Insight mostra 14 barras; a de hoje muda ao concluir uma quest.
- O Perfil mostra o rosto do personagem e os 7 pilares com o foco em laranja.

## Perguntas em aberto

- Sem a arte das faixas, o avatar usa a folha do personagem ou uma imagem própria? Respondida pelo artboard
  `Profile`: a folha, com recorte no rosto.
- O `assets/README.md` diz que o avatar fica fora do app. Esta spec muda essa regra. — **recomendação:**
  mudar o README junto com a spec.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Barras dos últimos 14 dias com hoje tracejado: `CONSISTENCY_DAYS` em `src/engine/constants.ts:270`, borda tracejada em `src/ui/components/ConsistencyBars.tsx:59`.
- Conclusão da semana por quest, a mais baixa levando ao detalhe: `src/features/insight/WeekRatesCard.tsx:39` e `app/(tabs)/insight.tsx:45`.
- Avatar da faixa, com o recorte da folha enquanto a arte da faixa não existe: `src/features/profile/ProfileHeader.tsx:20`.
- Nível com barra, tiles e 7 pilares com o foco: `ProfileHeader.tsx:29`, `src/features/profile/ProfileStats.tsx:25`, `src/features/profile/PillarList.tsx:29`.
