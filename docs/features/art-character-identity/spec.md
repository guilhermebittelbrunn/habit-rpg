---
id: art-character-identity
title: Retratos do personagem: avatar, faixas de nível, classes e boas-vindas
status: done
roadmap: F8
value: médio
effort: P
area: [assets, ui, app, i18n]
expo_go: sim
depends_on: [celebrations, insight-profile-polish, onboarding-polish]
contends_on: [src/features/illustrations/scenes.ts, src/features/profile/ProfileHeader.tsx]
feature: art-character-identity
updated: 2026-11-13
---

# Retratos do personagem: avatar, faixas de nível, classes e boas-vindas

## Situação

O app sabe a faixa de nível e o tipo de reset de quem usa, mas mostra sempre o mesmo rosto recortado da
folha do personagem. O tipo de reset aparece só como nome. Os retratos de cada faixa, de cada classe e um
avatar próprio já existem. Com eles, o Perfil passa a mudar conforme você avança, e o resultado do
questionário mostra quem é a sua classe.

## Origem

- `PRODUCT-SPEC.md` § Perfil: pilares, foco e tipo de reset.
- `PRODUCT-SPEC.md` § XP, atributos e níveis › Faixas de nível.
- `PRODUCT-SPEC.md` § Ilustrações: o avatar.
- `docs/design/art-prompts.md` § Classes (lotes 9 e 10), § Visual por faixa de nível (lote 13) e § Estados
  da Hoje e retratos (lotes 15 e 16).

## O que já existe no repo

Conferido no código em 2026-11-12.

- `src/features/illustrations/scenes.ts:54`: `EXTRA_ART_NAMES` já reserva `tier_1` a `tier_4`, e
  `EXTRA_ART` deixa os quatro em `null` (`:166` a `:169`). `characterPortrait` (`:210`) e `characterAvatar`
  (`:218`) usam o retrato da faixa quando ele existe e, senão, um recorte da folha do personagem.
- `src/features/illustrations/__tests__/scenes.test.ts`: o teste do registro reprova arquivo em
  `assets/illustrations/` sem entrada no registro e entrada sem arquivo, e fixa a lista exata de
  `EXTRA_ART_NAMES` (`:176`) e de `ONBOARDING_SCENE_NAMES` (`:77`). Copiar uma arte para `assets/` obriga a
  registrá-la no mesmo passo.
- `src/features/celebrations/LevelUpView.tsx:43` e `:78`: "Subiu de nível" já lê `characterPortrait` e
  `hasTierPortrait`. Com os quatro retratos registrados, a tela passa a mostrá-los sem mudança nela.
- `app/(onboarding)/result.tsx:60` a `:64`: card do tipo de reset, só com texto (`resetTypes.<tipo>`).
- `src/features/profile/ProfileHeader.tsx:20` e `:25`: avatar do Perfil via `characterAvatar(tier)`. O
  cabeçalho não recebe o tipo de reset, mas `useProfileOverview` já carrega o perfil inteiro
  (`src/features/profile/useProfileOverview.ts:14`), e o Perfil lê `profile.resetType` no texto dos
  hábitos formados (`src/features/profile/useProfileText.ts:64`).
- `app/(onboarding)/welcome.tsx:53` e `:39`: as boas-vindas montam o fundo com o céu da cena de quest
  `morning_sunlight` e põem por cima a figura recortada da folha do personagem
  (`src/features/onboarding/welcomeArt.ts:19` e `:23`, recorte em `:12`).
- `docs/design/scenes/extras/`: `avatar`, `tier_1` a `tier_4` e as 8 classes (`rebuilder`, `starter`,
  `fighter`, `striver`, `disciplined`, `optimizer`, `seeker`, `challenger`), todas quadradas e com até
  53 KB, abaixo do limite de 100 KB (`MAX_EXTRA_ART_BYTES`, `scenes.ts:52`).
  `docs/design/scenes/onboarding/welcome.webp`: boas-vindas em 9:16, 148 KB, abaixo do limite de 250 KB
  (`MAX_ONBOARDING_SCENE_BYTES`, `scenes.ts:51`).
- `assets/illustrations/extras/` tem só `celebration` e `character_sheet`.
- **Lacuna:** as 14 artes no app e o retrato da classe nas telas.

## Proposta — corte mínimo

- [x] As quatro faixas de nível usam o próprio retrato no Perfil e em "Subiu de nível" (os espaços
      `tier_1` a `tier_4` já existem).
- [x] Sem retrato de faixa, o avatar usa a arte `avatar` no lugar do recorte da folha.
- [x] O resultado do questionário mostra o retrato da classe junto do nome do tipo de reset.
- [x] O Perfil mostra a classe (retrato pequeno e nome) ao lado do nível.
- [x] As boas-vindas usam a arte `welcome` como fundo.

### Telas

- `Result`: retrato da classe.
- `Profile`: avatar da faixa e classe.
- `LevelUp`: retrato da faixa.
- `Welcome`: fundo novo.

### Fora do corte

- Trocar de classe depois do onboarding: a classe muda só quando o questionário é refeito.
- Texto de descrição por classe além do que o i18n já tem.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | 13 artes em `assets/illustrations/extras/` e `welcome` em `assets/illustrations/onboarding/` |
| `ui` | retrato quadrado com recorte redondo, reaproveitando o avatar |
| `app` | registro das artes, retrato da classe no resultado e no Perfil, fundo das boas-vindas |
| `i18n` | o texto visível do selo da classe no Perfil (`profile.resetType`); os retratos são decorativos e não têm rótulo próprio (nota de 2026-11-13) |

## Riscos e trade-offs

- O tipo de reset tem 8 valores. Cada um precisa de um retrato registrado, e o teste do registro deve
  reprovar se faltar algum.
- `welcome` entra como cena de onboarding nova (`ONBOARDING_SCENE_NAMES`), com o limite de 250 KB. Com ela
  como fundo inteiro, o céu de `morning_sunlight` e a figura recortada saem das boas-vindas.
- Disputa `src/features/illustrations/scenes.ts` e o teste dele com a `art-today-states` e a
  `art-milestones`: as três acrescentam nomes à mesma lista `EXTRA_ART_NAMES` e ao mesmo `EXTRA_ART`. Também
  disputa `src/features/profile/ProfileHeader.tsx` com a `art-milestones` (medalha no Perfil). Nenhuma das
  três anda em paralelo com outra.

## Sinais de pronto

- Um perfil Starter vê o retrato `starter` no resultado do questionário e no Perfil.
- Ao passar do nível 4 para o 5, "Subiu de nível" mostra o retrato `tier_2`.

## Perguntas em aberto

- No Perfil, o retrato grande é a faixa ou a classe? — **recomendação:** a faixa, porque muda com o
  progresso; a classe fica num selo pequeno ao lado do nome.

## Notas da auditoria

- 2026-11-12: referências conferidas no código e corrigidas. O `contends_on` estava vazio, mas o registro
  `scenes.ts` é editado pelas três specs de arte; entrou junto com o `ProfileHeader.tsx`. As boas-vindas não
  eram só um recorte da folha: o fundo vem da cena `morning_sunlight`.
- 2026-11-13: o corte está no working tree (feature `art-character-identity`), sem commit nem merge. As 14
  artes estão ligadas: as quatro faixas no Perfil e em "Subiu de nível", `avatar` como fallback, o retrato da
  classe no resultado (56 pt) e no selo do Perfil (24 pt) e `welcome` como fundo das boas-vindas. Saíram
  `SceneSky`, `CharacterFigure`, `welcomeArt.ts` e nove tokens. O primeiro `/test` reprovou o enquadramento das
  boas-vindas, que cortava o rosto (D1). A rodada 2 do `review` deu ao `SceneImage` e ao `CelebrationBackdrop`
  a proporção da arte (`aspectRatio`), e o reteste passou a 390 e a 375 pt, em pt-BR e en; ficam 3 critérios 🔒
  (ACI-P1). Duas divergências do texto da spec, decididas no plano: o selo da classe fica acima de "Nível N",
  e não ao lado, para caber no iPhone SE (ACI-Q8); os retratos são decorativos (ACI-Q2), e a linha de `i18n`
  acima foi corrigida. O plano de commits do `review/review.md` dela está como `PLAN_PLACEHOLDER`, à espera de
  ser regenerado.
- 2026-11-13, depois do merge: o corte entrou em `main` pela PR #5 (`0d05e1a`). Conferido no código: `tier_1` a
  `tier_4`, `avatar` e as oito classes estão no registro (`src/features/illustrations/scenes.ts:217` a `:236`). O
  avatar do Perfil passa por `characterAvatar` (`src/features/profile/ProfileHeader.tsx:23`), que usa a `avatar`
  quando falta o retrato da faixa (`scenes.ts:298` e `:299`); "Subiu de nível" lê `characterPortrait`
  (`src/features/celebrations/LevelUpView.tsx:43`). O retrato da classe aparece no resultado
  (`app/(onboarding)/result.tsx:62`) e no selo do Perfil (`ProfileHeader.tsx:32`), e as boas-vindas usam a `welcome`
  de fundo (`app/(onboarding)/welcome.tsx:28`). O selo acima de "Nível N" (ACI-Q8) segue como divergência
  registrada. O `review/review.md` não tem mais o `PLAN_PLACEHOLDER`. Spec arquivada.
