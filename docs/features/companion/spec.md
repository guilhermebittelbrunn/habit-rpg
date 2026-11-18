---
id: companion
title: Companheiro raposa
status: done
roadmap: F8
value: médio
effort: M
area: [assets, ui, app, i18n]
expo_go: sim
depends_on: []
contends_on: [src/features/today/TodayNotices.tsx, src/features/illustrations/viceArt.ts]
feature: companion
updated: 2026-11-18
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
- Desde a PR #9 (`fac903a`), a arte do aviso de resgate vem de `rescueArt` (`src/features/illustrations/viceArt.ts:87`,
  chamada em `src/features/today/TodayNotices.tsx:52`): uma quest de vício em resgate mostra a sombra da recaída
  (`vice_relapse`), e as outras quests, a cena de resgate de sempre. A troca por `companion_lace` passa por essa
  função. Nota da auditoria de 2026-11-17.
- **Lacuna:** o companheiro no app.

## Proposta — corte mínimo

- [x] O Perfil mostra o companheiro no estágio da fase atual: filhote na fundação, jovem na construção,
      adulto na consolidação.
- [x] O aviso de resgate de uma quest que não é de vício usa `companion_lace` no lugar da cena de resgate atual. A
      quest de vício em resgate continua com a sombra da recaída (`vice_relapse`).
- [x] A abertura da revisão usa `companion_notebook`.
- [x] "Dia completo" usa `companion_fistbump`; "Subiu de nível" e a tela do marco mostram `companion_spirit`
      ao lado do personagem.
- [x] Sem as artes do companheiro, cada tela continua como hoje.

### Telas

- `Profile`, `TodayStates` (resgate), `ReviewIntro`, `DayComplete`, `LevelUp`, `StreakMilestone`.

### Fora do corte

- Nome escolhido pela pessoa no app: o nome é fixo.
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
- Disputa o aviso de resgate com outras specs da Hoje. O `contends_on` mudou na auditoria de 2026-11-17: a arte do
  resgate é escolhida em `rescueArt` (`src/features/illustrations/viceArt.ts:87`) e desenhada em
  `src/features/today/TodayNotices.tsx:52`; `app/(tabs)/today.tsx` só repassa o aviso.

## Sinais de pronto

- No Dia 10, o Perfil mostra o filhote; no Dia 30, o jovem.
- O aviso de resgate mostra a raposa puxando o cadarço.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec. A regra do companheiro entrou no PRODUCT-SPEC.

Decidido por você em 2026-11-17, com as recomendações da auditoria:

- Nome do companheiro: **Brasa**, igual em pt-BR e en.
- Resgate de quest de vício: a quest de vício mantém `vice_relapse`, e só as outras quests trocam a cena de resgate
  por `companion_lace`. O corte mínimo acima já reflete isso.

Sem pergunta aberta.

## Entrega

Auditoria de 2026-11-18, contra `main` em `0ac7195` (PR #10). Os cinco itens do corte estão no código:

- O estágio vem da fase (`companionStage`, `src/engine/xp/companion.ts:4`; tabela em `src/engine/constants.ts:414`), e
  o Perfil mostra o `CompanionCard` (`app/(tabs)/profile.tsx:48`; `src/features/profile/CompanionCard.tsx:16`).
- O resgate de quest comum usa `companion_lace`, e a de vício mantém `vice_relapse`
  (`src/features/illustrations/viceArt.ts:99` a `:103`, chamada em `src/features/today/TodayNotices.tsx:52`).
- A abertura da revisão usa `companion_notebook` (`src/features/review/reviewScene.ts:23`).
- O "Dia completo" usa `companion_fistbump` (`src/features/celebrations/dayCompleteScene.ts:15`), e o espírito aparece
  no nível e no marco (`src/features/celebrations/LevelUpView.tsx:56`; `StreakMilestoneView.tsx:50` e `:77`).
- Cada tela tem fallback para a arte anterior, testado em
  `src/features/illustrations/__tests__/companionFallback.test.ts`.

Deriva: entraram 7 das 9 artes; `companion_bed` e `companion_sheet` ficaram fora porque nenhuma tela as usa (CP-Q1). O
card fica num componente próprio abaixo do cabeçalho, e não dentro do `ProfileHeader` (CP-Q5). Depois do Dia 66 a
raposa continua adulta, e no ciclo seguinte volta a filhote (CP-Q2 e CP-Q3, provisórias).

Achado aberto do `/test` (C9 e C10 ❌): na abertura da revisão e no "Dia completo", a cena é paisagem e ocupa a altura
da tela, e o texto cobre a raposa. A 375 × 667 sobram as pontas das orelhas na revisão. O corte está cumprido (as
telas usam as artes), mas a raposa quase não aparece nelas. A PR #10 entrou com a opção 1 do relatório, uma pendência
de arte para refazer as duas cenas na vertical (`docs/PENDING.md:685`).
