---
id: insight-profile
title: Insight e Perfil
status: done
roadmap: F5
value: médio
effort: M
area: [ui, app, i18n]
expo_go: sim
depends_on: [weekly-review]
contends_on: [src/ui/index.ts]
feature: insight-profile
updated: 2026-11-11
---

# Insight e Perfil

## Situação

Você quer ver se está evoluindo: pilares, atributos, nível e o que já virou hábito. Hoje esses números
existem no banco, mas nenhuma tela mostra.

## Origem

- `PRODUCT-SPEC.md` § Perfil: pilares, foco e tipo.
- `PRODUCT-SPEC.md` § XP, atributos e níveis — atributos do Dia 1, projeção do Dia 66.
- `KNOWLEDGE-BASE.md` § Números do app sem fonte — nada de número de benefício sem fonte.

## O que já existe no repo

- F1: pilares e atributos do Dia 1 já existem (`computePillars` em `src/engine/profile/pillars.ts:62`,
  `computeDay1Attributes` em `src/engine/profile/attributes.ts:10`) e o perfil é gravado por
  `ProfileRepository` (`src/data/repositories/ProfileRepository.ts:23`). A projeção do Dia 66 e a evolução
  dos atributos vêm da `rules-engine-progression-xp`, que ainda não existe.
- F4: graduações. F2: radar do resultado do onboarding, que esta spec reaproveita.
- F0: `app/(tabs)/insight.tsx` e `app/(tabs)/profile.tsx` existem só com o texto de vazio. O Perfil tem o
  botão que abre os Ajustes (`app/(tabs)/profile.tsx:15`), e ele precisa continuar lá.
- **Lacuna:** as telas.

## Proposta — corte mínimo

- [x] Insight: radar de 7 eixos com o Dia 1 e a projeção tracejada; atributos atuais × Dia 1.
- [x] Taxa de conclusão por semana e por pilar.
- [x] Perfil: nível, XP total, tipo de reset, foco, streak, hábitos formados com data de graduação.
- [x] Histórico por quest (calendário simples de conclusões).

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`, PR #2): os quatro itens estão no código.
Evidência: radar dos pilares em `src/features/insight/PillarRadarCard.tsx:25`; atributos com o Dia 1 e a
projeção tracejada em `src/features/insight/AttributeCard.tsx:28` e `src/engine/insight/attributes.ts:13`; taxas
em `src/engine/insight/rates.ts:36`; Perfil em `src/features/profile/ProfileStats.tsx:19` e
`app/(tabs)/profile.tsx:40`; histórico por quest em `src/engine/insight/calendar.ts:31`. Testes em
`src/engine/__tests__/insight.test.ts`.

A spec estava imprecisa no primeiro item: o Dia 1 e a projeção do Dia 66 ficam no radar dos 5 atributos, não
no heptágono dos pilares. É o que o PRODUCT-SPEC define (§ XP, atributos e níveis, "Projeção do Dia 66"). O
radar dos pilares mostra uma forma só.

### Fora do corte

- Temporadas, ranks e conquistas (v2). Números de benefício por quest (sem fonte).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | `RadarChart` (react-native-svg, já instalado) vindo da F2, calendário |
| `app` | `app/(tabs)/insight.tsx`, `app/(tabs)/profile.tsx` |
| `i18n` | `insight.*`, `profile.*` |

## Riscos e trade-offs

- Radar com 7 eixos fica apertado em iPhone SE: validar no `/test`.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: o `RadarChart` e o calendário entram no barril da UI.

## Sinais de pronto

- O radar mostra os mesmos valores dos pilares gravados no perfil.
- Uma quest graduada aparece em "Hábitos formados".

## Perguntas em aberto

- Nenhuma.
