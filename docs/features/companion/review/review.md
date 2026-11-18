# Revisão: Companheiro raposa (`companion`)

Escopo: só o diff desta feature, `.context/feature-diff.sh 05-companion` (34 arquivos de código, artes e docs, mais
os artefatos em `docs/features/companion/`). O que veio antes no mesmo working tree (`wake-anchor`, `closed-days`,
`findings-sweep`, as renomeações de `specs/` já no índice) ficou fora.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v4`, reutilizada, base `main` (`fac903a`) |
| Regex | **inválida** (não segue `<project>/<type>/<title>`) |
| Ação | nenhuma: no `/cycle` a branch não é renomeada nem criada (`.claude/cycle-policy.md` § 6) |
| Nome proposto da rodada | `feat/companion-closed-days-wake-anchor`, que passa no regex. A troca é decisão do usuário antes do primeiro commit |

## Achados

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `src/features/celebrations/LevelUpView.tsx:56`, `src/features/celebrations/CompanionSpirit.tsx:28` | O desvio D1 tira o espírito de cima do selo, mas o recuo é fixo (`span - badgeTop` = halo 8 + meio selo 36 = 44 pt) e o espírito encolhe com o rosto (0,4). Quanto menor o rosto, mais o espírito sobe para dentro dele. Pela conta sobre os tokens, com rosto de 220 pt o círculo do espírito fica no ombro e no queixo do retrato `tier_1`; abaixo de cerca de 150 pt ele passa a cobrir o olho direito do personagem. Com 220 pt, o selo e o espírito só se tocam (y 198), sem sobrepor | Não corrigido: a saída muda o visual e depende do tamanho real do rosto no iPhone SE. Vai para "Verificar no `/test`" e para "Decisões em aberto" |
| 🟡 | `src/features/illustrations/companionArt.ts:33` | Com foco x 0,75 em 390 × 844, o "Dia completo" mostra de 0,52 a 0,83 da largura de `companion_fistbump`. Olhando a arte, o punho fica perto de 0,60 e a raposa entre 0,62 e 0,84, mas a cauda em chama (cerca de 0,84 a 0,97) fica inteira de fora, não só a ponta como diz o handoff. Punho, raposa e cauda não cabem juntos numa janela de 31% | Não corrigido (escolha de enquadramento). Vai para "Verificar no `/test`" |
| 🟢 | `src/engine/constants.ts:410` | `COMPANION_STAGE_BY_PHASE.after = "adult"` é provisório (CP-Q2, sem regra no PRODUCT-SPEC), mas o JSDoc não dizia isso, ao contrário de `COMMITMENT_MIN_RATE` | Corrigido |
| 🟢 | `assets/README.md:110` | O parágrafo da Brasa punha o espírito "no canto de baixo à direita do retrato" em todos os casos; depois de D1 e D2 ele fica acima do selo no nível e ao lado da chama no marco sem medalha | Corrigido |
| 🟢 | `src/features/celebrations/StreakMilestoneView.tsx:77` | No `MedalHero`, o espírito fica dentro do `PopIn` da medalha e tem o próprio `PopIn`: a entrada dele soma as duas animações | Só registrado; a ver na passada do `/test` |

Nada bloqueante.

## O que está conforme

- Motor puro: `src/engine/xp/companion.ts` só lê `COMPANION_STAGE_BY_PHASE`; sem relógio, sem I/O, sem import de fora
  do motor. A regra vem do PRODUCT-SPEC § Fases dos 66 dias › Companheiro (linha 304), e os limites das fases vêm de
  `programPhase`, sem número novo.
- Testes do motor nomeados pela regra (CP-R1 a CP-R8 em `src/engine/__tests__/companion.test.ts`), no padrão das
  outras features (`SL-R`, `MT-R`, `WA-R`).
- Telas finas: o estágio sai de `useProfileOverview` (`companionStage(summary.phase)`), e a escolha de arte fica em
  funções puras testadas (`companionPortrait`, `companionSpirit`, `companionScene`, `rescueArt`, `reviewIntroScene`,
  `dayCompleteScene`). `app/(tabs)/profile.tsx` só ganhou o `<CompanionCard>`.
- Tokens: `PROFILE_COMPANION_SIZE`, `CELEBRATION_COMPANION_SIZE` e `CELEBRATION_COMPANION_HERO_RATIO` em
  `src/ui/tokens.ts`; `FLAME_HERO_HEIGHT` é derivado de tokens. Nenhum hex novo.
- i18n: `companion.name`, `companion.stage.*` e `profile.companion.*` nos dois idiomas, com a mesma árvore; "Brasa"
  igual em pt-BR e en, como o usuário decidiu. A tradução en é fiel.
- Acessibilidade: o card do Perfil é um elemento só, com `accessibilityLabel` traduzido ("Companheiro Brasa. Filhote de
  raposa."), no molde do `ContractMedal`; o retrato (`CroppedImage`) e o espírito (`CelebrationPortrait`) são
  decorativos e ficam escondidos do leitor de tela.
- Sem arte: `CompanionCard` e `CompanionSpirit` devolvem `null`; resgate, revisão e dia completo voltam às artes
  antigas, com teste em `companionFallback.test.ts`. `CroppedImage` também cobre a falha de carga.
- Resgate: quest de vício com `vice_relapse` continua com a recaída quadrada (`viceArt.ts:99`); o laço só entra nas
  outras quests e na de vício sem a arte da recaída.
- Assets: as 7 artes são iguais byte a byte às de `docs/design/scenes/rpg/` (conferido com `cmp`), de 18 058 a
  65 630 B, abaixo do limite de 100 KB. As 92 imagens empacotadas somam 4 847 398 B, como diz o README. São `require`
  estáticos de WebP: nenhum módulo nativo, compatível com o Expo Go.
- Nada copiado de app de referência: as artes vêm da pasta de cenas do próprio projeto (`docs/design/art-prompts.md`),
  e os textos são novos.
- O `/code-review` (esforço baixo, 13 arquivos de código) não achou bug. A dúvida que ele deixou, se o
  `left: "100%"` do `MilestoneHero` jogaria o espírito para fora da tela, não procede: `styles.hero` não tem largura e
  o pai centraliza, então o bloco tem a largura da chama e do número.

## Divergências da spec

- A spec fala em 9 artes; entraram 7 (`companion_bed` e `companion_sheet` ficaram fora, CP-Q1).
- O espírito no nível fica acima do selo, sobre o canto do retrato, e não "ao lado do personagem" no sentido literal
  (D1). No marco sem medalha ele fica ao lado da chama (D2).

## Correções aplicadas

- `src/engine/constants.ts`: o JSDoc de `COMPANION_STAGE_BY_PHASE` diz que a adulta depois do Dia 66 é provisória.
- `assets/README.md`: posição do espírito descrita por tela (nível, marco com medalha, marco sem medalha).
- `docs/PENDING.md`: pendência CP-P1 ("Conferir a Brasa no iPhone") na seção "Aberto".

## Raio de impacto

- `src/engine/types.ts` e `constants.ts`: só acréscimos (`COMPANION_STAGES`, `CompanionStage`,
  `COMPANION_STAGE_BY_PHASE`). Consumidores: `xp/companion.ts`, `useProfileOverview.ts`, `useProfileText.ts`,
  `CompanionCard.tsx` e testes.
- `rescueArt` ganhou o parâmetro opcional `companion`; o único consumidor de produção é
  `src/features/today/TodayNotices.tsx:52`, que não mudou.
- `reviewIntroScene` ganhou o parâmetro opcional `companion`; o consumidor (`app/review/index.tsx`) não mudou.
- `DayCompleteView` troca `celebrationScene()` por `dayCompleteScene()`. `celebrationScene` continua usado no
  `StreakMilestoneView`.
- Nenhum componente de `src/ui` mudou, só tokens novos.

## Verificar no `/test`

- **D1, espírito × selo × rosto no "Subiu de nível".** A conta do handoff (sem sobrepor o selo) é hipótese. Repro:
  forçar uma subida de nível e medir com `getBoundingClientRect` o círculo do espírito, o selo e o rosto em 390 × 844
  e em 375 × 667. Anotar o tamanho do rosto (`faceSize`) no SE: abaixo de cerca de 150 pt, conferir se o espírito
  cobre o olho direito do personagem.
- **D2, espírito ao lado da chama.** Só aparece sem a medalha do contrato. Repro: no navegador, com `streakMedal`
  devolvendo `null` (registro de medalhas vazio só na sessão de teste), ver se o círculo cabe à direita da chama sem
  sair da tela no SE.
- **C9, revisão com `companion_notebook`.** Pela conta do `coverFrame` (`left = foco × (1 − visível)`), em 390 × 844
  a janela vai de 0,45 a 0,76 da largura; na arte, a cabeça da raposa fica entre 0,50 e 0,70. Repro: abrir a revisão
  pendente e ver se a raposa aparece acima do texto, nos dois idiomas.
- **C10, dia completo com `companion_fistbump`.** Janela de 0,52 a 0,83: punho e raposa dentro, cauda em chama fora.
  Repro: completar o dia e conferir o que sobra visível acima do texto; se a cauda fizer falta, registrar para decidir
  o foco.
- **C7, miniatura do resgate.** Quadrado de 56 pt com foco x 0,6 mostra de 0,20 a 0,86 da arte (cabeça, cadarço e
  parte do tênis). Repro: forçar um resgate de quest comum (`water`) com o relógio deslocado.
- **C8.** Resgate de `no_porn` ainda com `vice_relapse` inteira.
- **C12.** Espírito de 80 pt no canto de baixo à direita da medalha de 200 pt: conferir se cobre o número ou o
  desenho da medalha, e a entrada com duas animações somadas.
- **C1 a C6, C13** como no handoff: card do Perfil por fase (Dias 1, 10, 30, 50, 71 e ciclo 2), sem card sem
  programa, card em 375 × 667 sem corte, e o caminho sem as artes (`null` no componente, sem teste unitário).
- 🔒 VoiceOver lendo o card do Perfil de uma vez (CP-P1).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `CompanionCard`/`CompanionSpirit` devolvendo `null` sem a arte (ligação na tela) | aberta: telas não têm teste unitário na v1; cobre o `/test` (C13) |
| Geometria do espírito (D1/D2) | aberta: só dá para medir com layout real; cobre o `/test` |
| Fixtures `life-reset-run-1/2` | fora de escopo: não existem no repo (pendência antiga do `PENDING.md`); a regra é só visual e a suíte do motor não mudou |

## Decisões em aberto

- **Espírito sobre o rosto em heróis pequenos (D1).** Recomendação: esperar a medida do `/test` no SE. Se o rosto
  ficar abaixo de cerca de 150 pt e o espírito cobrir o olho, esconder o espírito abaixo de um tamanho mínimo de rosto
  (token novo) é a saída com menos mudança visual.
- **Cauda fora do "Dia completo" (C10).** Recomendação: manter o foco 0,75 (punho e raposa são o assunto) e só mudar
  se a passada mostrar a raposa cortada.
- **Nome da branch.** Recomendação: renomear para `feat/companion-closed-days-wake-anchor` antes do primeiro commit.
- Continuam as perguntas do plano, com a opção adotada no código: CP-Q1 a CP-Q5.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: 514 arquivos, nenhum erro.
- `pnpm typecheck`: sem erro.

Também simulei os commits 1 a 7 do plano num índice temporário sobre o snapshot `05-companion` (o índice real não foi
tocado): os patches dos arquivos compartilhados aplicam sem conflito, a árvore final é igual ao working tree fora de
`docs/features/`, e `tsc --noEmit` passa nas árvores dos commits 1, 4, 5 e 6 (Biome também nas dos commits 1 e 5).
`pnpm test` não rodou aqui; é do `/test`.

## Plano de commits

Supõe que os commits de `wake-anchor`, `closed-days` e `findings-sweep` entram antes, deixando o índice desses arquivos
igual ao snapshot `05-companion`. Antes do primeiro commit, `git diff --cached --stat` precisa sair vazio (hoje estão no
índice as 6 renomeações de `specs/`, que pertencem a outro commit).

Arquivos com trechos de outras features vão por patch, nunca com `git add` inteiro:
`.context/feature-diff.sh 05-companion -- <arquivos> | git apply --cached`. São eles `src/engine/types.ts`,
`src/engine/constants.ts`, `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `docs/SCREENS.md` e `docs/PENDING.md`.

| # | Mensagem | Arquivos | Como |
|---|----------|----------|------|
| 1 | `feat(engine): fox companion stage by program phase` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/xp/companion.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/companion.test.ts` | patch nos dois primeiros; `git add` nos outros |
| 2 | `feat(assets): fox companion art` | `assets/illustrations/companion/*.webp` (7), `assets/README.md` | `git add` |
| 3 | `feat(ui): companion portrait and spirit sizes` | `src/ui/tokens.ts` | `git add` |
| 4 | `feat(i18n): companion name and stages` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | patch |
| 5 | `feat(app): companion art registry and scene choices` | `src/features/illustrations/companionArt.ts`, `src/features/illustrations/viceArt.ts`, `src/features/review/reviewScene.ts`, `src/features/celebrations/dayCompleteScene.ts`, `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/illustrations/__tests__/sceneImports.test.ts`, `src/features/illustrations/__tests__/companionFallback.test.ts`, `src/features/review/__tests__/reviewScene.test.ts`, `src/features/celebrations/__tests__/dayCompleteScene.test.ts` | `git add` |
| 6 | `feat(app): companion on the profile and in celebrations` | `src/features/celebrations/CompanionSpirit.tsx`, `src/features/celebrations/DayCompleteView.tsx`, `src/features/celebrations/LevelUpView.tsx`, `src/features/celebrations/StreakMilestoneView.tsx`, `src/features/profile/CompanionCard.tsx`, `src/features/profile/useProfileOverview.ts`, `src/features/profile/useProfileText.ts`, `app/(tabs)/profile.tsx` | `git add` |
| 7 | `docs(docs): companion in the screen inventory and pending checks` | `docs/SCREENS.md`, `docs/PENDING.md` | patch |
| 8 | `docs(features): companion` | `docs/features/companion/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`) | `git add`; varrido, sem dado sensível |

O i18n entra antes do app porque as chaves do `t()` são tipadas; o commit 5 depende das artes (2) e dos tipos (1), e o
6, dos tokens (3), das chaves (4) e das funções do 5. Título de PR sugerido:
`feat(app): fox companion that grows with the program phase`.

Commits realizados:

| # | Hash | Conferido com `git show --stat` |
|---|------|---------------------------------|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
| 6 | | |
| 7 | | |
| 8 | | |
