---
id: companion
title: Companheiro raposa
status: approved
roadmap: F8
value: médio
effort: M
area: [assets, ui, app, i18n]
expo_go: sim
depends_on: []
contends_on: [app/(tabs)/today.tsx]
feature: -
updated: 2026-11-16
---

# Companheiro raposa

## Situação

O app tem um só personagem, e as artes repetem o mesmo enquadramento dele. Um companheiro, uma raposa com a
cauda em chama, dá variedade às telas e um rosto para os momentos de cuidado: puxar o cadarço no resgate,
dormir no caderno na revisão, comemorar no dia completo. Ele cresce junto com as fases do programa, então o
avanço nos 66 dias também aparece nele.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias e Resgate.
- `PRODUCT-SPEC.md` § XP, atributos e níveis (celebrações de dia completo e de nível).
- `PRODUCT-SPEC.md` § Fases dos 66 dias › Companheiro (regra de 2026-11-16).

## O que já existe no repo

- Fase do programa no motor (`programPhase`).
- Telas que receberiam o companheiro: aviso de resgate (`src/features/today/TodayNotices.tsx`), abertura da
  revisão (`src/features/review/reviewScene.ts`), celebrações (`src/features/celebrations/`) e Perfil
  (`src/features/profile/ProfileHeader.tsx`).
- `docs/design/scenes/rpg/`: folha da raposa (`companion_sheet`), os estágios (`companion_kit`,
  `companion_young`, `companion_adult`, `companion_spirit`) e quatro cenas com o personagem
  (`companion_lace`, `companion_notebook`, `companion_fistbump`, `companion_bed`).
- **Lacuna:** o companheiro no app.

## Proposta — corte mínimo

- [ ] O Perfil mostra o companheiro no estágio da fase atual: filhote na fundação, jovem na construção,
      adulto na consolidação.
- [ ] O aviso de resgate usa `companion_lace` no lugar da arte atual.
- [ ] A abertura da revisão usa `companion_notebook`.
- [ ] "Dia completo" usa `companion_fistbump`; "Subiu de nível" e a tela do marco mostram `companion_spirit`
      ao lado do personagem.
- [ ] Sem as artes do companheiro, cada tela continua como hoje.

### Telas

- `Profile`, `TodayStates` (resgate), `ReviewIntro`, `DayComplete`, `LevelUp`, `StreakMilestone`.

### Fora do corte

- Nome escolhido pela pessoa.
- Falas do companheiro.
- Aparências alternativas da raposa (conceito em `docs/design/concepts/cosmetics_draft_2.webp`, item de v2).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | 9 artes em `assets/illustrations/` |
| `ui` | retrato do companheiro no Perfil |
| `app` | estágio pela fase e troca das artes nas telas citadas |
| `i18n` | nome do companheiro e rótulos de acessibilidade |

## Riscos e trade-offs

- A arte de resgate atual (`rescue`) e a de abertura da revisão (`review_intro`) deixam de aparecer. Elas
  continuam como fallback.
- Disputa `app/(tabs)/today.tsx` com outras specs da Hoje.

## Sinais de pronto

- No Dia 10, o Perfil mostra o filhote; no Dia 30, o jovem.
- O aviso de resgate mostra a raposa puxando o cadarço.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec. A regra do companheiro entrou no PRODUCT-SPEC.

- Nome do companheiro: **aberta**. Um nome fixo, igual em pt-BR e en, escolhido por você antes do `/analyze`.
