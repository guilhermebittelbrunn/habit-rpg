---
id: insight-profile-polish
title: Insight e Perfil no visual do protótipo
status: approved
roadmap: F5
value: baixo
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [insight-profile, celebrations]
contends_on: [src/ui/index.ts]
feature: -
updated: 2026-11-10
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
  `src/engine/insight/attributes.ts:13`), `RateList` por semana e por pilar (`src/engine/insight/rates.ts:36`)
  e `PillarRadarCard`.
- `app/(tabs)/profile.tsx`: `ProfileStats` (nível, XP total, streak), `FormedHabitList` com data, tipo de
  reset e foco.
- **Lacuna:** constância diária de 14 dias, conclusão por quest, avatar, tile do dia e pilares no Perfil.

## Proposta — corte mínimo

- [ ] O Insight mostra barras de conclusão dos últimos 14 dias, com o dia de hoje tracejado enquanto não
      fecha.
- [ ] O Insight lista a conclusão da semana por quest; a quest mais baixa fica destacada e leva ao
      detalhe da quest.
- [ ] O Perfil mostra o avatar da faixa de nível atual (lote 13 do `docs/design/art-prompts.md`); sem a
      arte da faixa, usa o recorte da folha do personagem.
- [ ] O Perfil mostra o nível com a barra, os tiles de sequência, dia e total feito, e os 7 pilares com o
      foco marcado.

### Telas

- `Insight`
- `Profile`

### Fora do corte

- Comparar ciclos.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | folha do personagem em `assets/illustrations/reference/` passa a ser usada no app |
| `ui` | barras de 14 dias, avatar redondo com recorte |
| `app` | Insight e Perfil recompostos |
| `i18n` | `insight.*`, `profile.*` |

## Riscos e trade-offs

- O `assets/README.md` diz que o avatar fica fora do app. Usar a folha do personagem no Perfil muda essa
  regra.
- O link da lista por quest para o detalhe depende da `quest-detail`; sem ela, a lista só mostra.

## Sinais de pronto

- O Insight mostra 14 barras; a de hoje muda ao concluir uma quest.
- O Perfil mostra o rosto do personagem e os 7 pilares com o foco em laranja.

## Perguntas em aberto

- Sem a arte das faixas, o avatar usa a folha do personagem ou uma imagem própria? — **recomendação:** a
  folha, com recorte no rosto; uma imagem própria só se o recorte ficar ruim no tamanho de 96 pt.
