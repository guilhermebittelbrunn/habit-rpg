---
id: art-milestones
title: Medalhas de streak e cenas das fases
status: done
roadmap: F8
value: baixo
effort: P
area: [assets, ui, app]
expo_go: sim
depends_on: [milestones]
contends_on: [src/features/illustrations/scenes.ts, src/features/today/TodayNotices.tsx, app/(tabs)/profile.tsx, src/features/milestones/phaseScene.ts]
feature: art-milestones
updated: 2026-11-13
---

# Medalhas de streak e cenas das fases

## Situação

A tela do marco do contrato já existe, e a troca de fase e o Dia 66 são a segunda fatia da `milestones`.
Todas usam a cena genérica de celebração. Já existem uma medalha para cada marco (7, 14, 30 e 50 dias) e
uma cena para cada fase e para o fim do ciclo. Esta fatia põe cada uma no seu momento.

## Origem

- `PRODUCT-SPEC.md` § XP, atributos e níveis › Streaks (contrato e marcos).
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias.
- `docs/design/art-prompts.md` § Fases (lote 11) e § Medalhas de streak (lote 12).

## O que já existe no repo

Conferido no código em 2026-11-12.

- `src/features/celebrations/StreakMilestoneView.tsx:52`: tela do marco, com a cena `celebration` de fundo;
  o destaque é uma chama vetorial com o número do contrato (`MilestoneHero`, `:30` a `:44`).
- `src/features/today/TodayNotices.tsx:84` a `:91`: aviso da fase de fundação nos Dias 1 a 21, só texto.
  É o estado da Hoje do artboard `FirstDay`.
- O Perfil não sabe qual contrato foi escolhido nem se foi cumprido: `ProfileOverview`
  (`src/features/profile/useProfileOverview.ts:13` a `:22`) não traz `streakContract`. O contrato está em
  `program.streakContract` (`src/engine/types.ts:353`), e o motor só sabe se o marco foi pago ao montar a
  celebração (`src/engine/xp/celebrations.ts:163` a `:173`).
- `src/features/illustrations/scenes.ts:54`: registro `EXTRA_ART_NAMES`. O teste do registro
  (`src/features/illustrations/__tests__/scenes.test.ts:176`) fixa a lista exata e reprova arquivo em
  `assets/illustrations/extras/` sem entrada: copiar uma arte obriga a registrá-la.
- `specs/milestones.md`, fatia 2: as telas de troca de fase (`PhaseChange`) e do Dia 66 (`CycleEnd`) ainda
  não existem; no `docs/SCREENS.md` as duas estão "a criar".
- `docs/design/scenes/extras/`: `streak_7`, `streak_14`, `streak_30` e `streak_50` (quadradas, fundo
  quase preto, até 45 KB) e `phase_foundation`, `phase_building`, `phase_consolidation` e `cycle_end`
  (3:2, até 67 KB).
- **Lacuna:** as oito artes no app.

## Proposta — corte mínimo

- [x] A tela do marco mostra a medalha do marco atingido, grande e centrada, com o número desenhado pelo
      app por cima ou logo abaixo.
- [x] O Perfil mostra a medalha do contrato cumprido, se houver.
- [x] As telas de fase usam `phase_building` (Dia 22) e `phase_consolidation` (Dia 45) como fundo, e o aviso
      de fundação nos Dias 1 a 21 usa `phase_foundation`.
- [x] A tela do Dia 66 usa `cycle_end` como fundo.
- [x] Sem a arte, cada tela continua com a cena `celebration`.

### Telas

- `StreakMilestone`: medalha.
- `Profile`: medalha do contrato.
- `PhaseChange` e `FirstDay`: cenas das fases.
- `CycleEnd`: cena do fim do ciclo.

### Fora do corte

- Galeria de medalhas e conquistas (v2).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | oito artes em `assets/illustrations/extras/` |
| `ui` | medalha centrada com o número do marco |
| `app` | registro das artes e uso nas telas de marco, fase e fim de ciclo |

## Riscos e trade-offs

- As telas de fase e do Dia 66 só existem depois da fatia 2 da `milestones`, que espera o texto do
  compromisso no PRODUCT-SPEC. Sem ela dá para fazer hoje: a medalha na tela do marco (item 1), a medalha no
  Perfil (item 2, que pede uma leitura nova do contrato cumprido) e a cena `phase_foundation` no aviso de
  fundação (parte do item 3). `phase_building`, `phase_consolidation` e `cycle_end` ficariam só registradas,
  sem tela que as mostre.
- O item 2 é o maior do corte: o Perfil precisa passar a saber o contrato e se o marco foi atingido, o que
  vai além de registrar arte.
- Disputa `src/features/illustrations/scenes.ts` e o teste dele com a `art-character-identity` e a
  `art-today-states`; `TodayNotices.tsx` com a `art-today-states`; `ProfileHeader.tsx` com a
  `art-character-identity`, se a medalha entrar no cabeçalho do Perfil.
- `phase_consolidation` precisa ser refeita: o personagem saiu com uma faixa escura sobre os olhos
  (`docs/PENDING.md`). Até lá, a tela de consolidação usa `phase_building`.

## Sinais de pronto

- Ao cumprir um contrato de 14 dias, a tela do marco mostra a medalha `streak_14`.

## Perguntas em aberto

- O número do marco vai sobre a medalha ou abaixo dela? — **recomendação:** abaixo, em Unbounded, para
  não brigar com a chama do desenho.
- Esperar a fatia 2 da `milestones` ou partir esta spec e fazer agora os itens que não dependem dela? —
  **recomendação:** esperar. A `depends_on` aponta para a `milestones` inteira, a parte que dá para fazer
  hoje é pequena, e registrar três cenas sem tela é código parado. Se a fatia 2 demorar, a medalha da tela
  do marco pode sair sozinha.

## Notas da auditoria

- 2026-11-12: referências conferidas no código. A `depends_on` (`milestones`) não está entregue: só a fatia
  1 entrou em `main`. O `contends_on` estava vazio e ganhou o registro `scenes.ts`, o `TodayNotices.tsx` (aviso
  de fundação, também editado pela `art-today-states`) e o `ProfileHeader.tsx` (também editado pela
  `art-character-identity`).
- 2026-11-13: o corte está no working tree (feature `art-milestones`), sem commit nem merge. O `/analyze` fez o
  corte inteiro porque a fatia 2 da `milestones` já estava no working tree (AM-Q2). A medalha aparece na tela
  do marco com o número abaixo; o Perfil mostra o contrato cumprido numa linha própria (`ContractMedal`, lido
  por `keptContract` no motor, sem regra nova); as telas de fase e de fim do ciclo trocam o fundo em
  `src/features/milestones/phaseScene.ts`; o aviso da fundação tem a miniatura `phase_foundation`.
  `phase_consolidation` fica `null` no registro, e a consolidação usa `phase_building`, como a spec previa.
  Deriva de referência: a medalha do Perfil não entrou no `ProfileHeader.tsx`, e sim em `app/(tabs)/profile.tsx`,
  e a troca de cena mexe no `phaseScene.ts` da `milestones-phases`. O `contends_on` foi corrigido para esses
  arquivos.
- O `/test` deu 12 ✅, 2 ❌ e 2 🔒. Os dois ❌ têm a mesma causa (A1): no fim do ciclo, o rosto da `cycle_end` fica
  atrás do eyebrow e do título, e o foco vertical não resolve. A rodada 2 do `review` aceitou a arte como está
  (opção a) e pôs no `docs/PENDING.md` o item de refazer a `cycle_end` com o personagem no terço de baixo. Também
  corrigiu o A3 (rótulo em caixa alta) e o A2 no Perfil (medalha com recorte redondo); a tela do marco ficou com
  o quadrado escuro e uma pendência opcional de reexportar as medalhas. O reteste do A2 e do A3 está pendente e roda depois desta auditoria.
- A `depends_on` (`milestones`) segue aberta por causa da fatia 2c. Isso não trava esta spec: as telas que ela
  usa já existem na fatia 2 do working tree.
- 2026-11-13, depois do merge: o corte entrou em `main` pela PR #5 (`0d05e1a`). Conferido no código: a tela do marco
  desenha a medalha (`streakMedal` em `src/features/celebrations/StreakMilestoneView.tsx:80`); o Perfil mostra o
  contrato cumprido (`ContractMedal` em `app/(tabs)/profile.tsx:48`, lido por `keptContract`,
  `src/engine/xp/contract.ts:28`). As telas de fase e de fim do ciclo pegam o fundo em
  `src/features/milestones/phaseScene.ts` (`phaseChangeScene`, usada em
  `src/features/celebrations/PhaseChangeView.tsx:15`, e `cycleEndScene`, em
  `src/features/milestones/CycleEndView.tsx:31`), com a `celebration` quando falta a arte. O aviso de fundação usa a
  `phase_foundation` (`src/features/today/TodayNotices.tsx:39`). A `phase_consolidation` segue `null`
  (`scenes.ts:244`) e a consolidação usa a `phase_building`, como a seção de riscos previa. O A1 (rosto da
  `cycle_end` atrás do texto) foi aceito na rodada 2 do `review` e entrou em `main` assim; refazer a arte está no
  `docs/PENDING.md`. A `depends_on` (`milestones`) segue aberta pela fatia 2c, mas as telas que esta spec usa já
  estão em `main`. Spec arquivada.
