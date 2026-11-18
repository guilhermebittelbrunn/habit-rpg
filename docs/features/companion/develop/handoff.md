# Handoff: Companheiro raposa (`companion`)

Implementação do [plano](../analyze/plan.md) no working tree da branch `guilhermebittelbrunn/cycle-command-v4`, em
cima de `wake-anchor`, `closed-days` e `findings-sweep`, sem commit. Diff isolado desta feature:
`.context/feature-diff.sh 05-companion --stat` (34 arquivos, +511 −28, 7 deles são as artes).

## Blueprint → arquivos

| Blueprint | Arquivo | O que mudou |
|-----------|---------|-------------|
| 10.2 | `src/engine/types.ts` | `COMPANION_STAGES` e `CompanionStage`, logo depois de `SHADOW_STAGES` |
| 10.2 | `src/engine/constants.ts` | `COMPANION_STAGE_BY_PHASE`, depois de `SHADOW_STAGES_BACK_ON_RESET`; `CompanionStage` e `ProgramPhase` no import de tipos |
| 10.2 | `src/engine/xp/companion.ts`, `src/engine/xp/index.ts` | `companionStage(phase)` e o export |
| 10.2 | `src/engine/__tests__/companion.test.ts` | novo, 7 testes |
| 10.3 | `assets/illustrations/companion/*.webp` | 7 artes copiadas sem recompressão |
| 10.3 | `assets/README.md` | duas linhas na tabela de formatos, parágrafo da Brasa, soma das imagens refeita |
| 10.4 | `src/ui/tokens.ts` | `PROFILE_COMPANION_SIZE = 72`, `CELEBRATION_COMPANION_SIZE = 88`, `CELEBRATION_COMPANION_HERO_RATIO = 0.4` |
| 10.5 | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `companion.name`, `companion.stage.{kit,young,adult}`, `profile.companion.{label,a11y}` |
| 10.6 | `src/features/illustrations/companionArt.ts` | novo: `COMPANION_ART`, `COMPANION_SCENE_FOCUS`, `MAX_COMPANION_ART_BYTES`, `companionPortrait`, `companionSpirit`, `companionScene` |
| 10.6 | `src/features/illustrations/viceArt.ts` | `rescueArt` com o laço e o parâmetro `companion` |
| 10.6 | `src/features/review/reviewScene.ts` | `reviewIntroScene` com o caderno na frente e o parâmetro `companion` |
| 10.6 | `src/features/celebrations/dayCompleteScene.ts` | novo |
| 10.6 | `src/features/celebrations/DayCompleteView.tsx` | fundo por `dayCompleteScene()` |
| 10.6 | `src/features/celebrations/CompanionSpirit.tsx` | novo, com `bottomInset` e `placement` (ver desvios D1 e D2) |
| 10.6 | `src/features/celebrations/LevelUpView.tsx` | espírito dentro do quadro do retrato, acima do selo |
| 10.6 | `src/features/celebrations/StreakMilestoneView.tsx` | espírito no canto da medalha e ao lado da chama |
| 10.6 | `src/features/profile/CompanionCard.tsx` | novo, no molde do `ContractMedal`; devolve `null` sem a arte |
| 10.6 | `src/features/profile/useProfileOverview.ts` | `companion: companionStage(summary.phase)` |
| 10.6 | `src/features/profile/useProfileText.ts` | `companionLabel`, `companionName`, `companionStage`, `companionA11y` |
| 10.6 | `app/(tabs)/profile.tsx` | `<CompanionCard stage={data.companion} />` logo abaixo do `ProfileHeader` |
| 10.6 | testes de feature | `scenes.test.ts`, `sceneImports.test.ts`, `reviewScene.test.ts`, `celebrations/__tests__/dayCompleteScene.test.ts` (novo), `illustrations/__tests__/companionFallback.test.ts` (novo) |
| 10.7 | `docs/SCREENS.md` | linhas `TodayStates`, `DayComplete`, `LevelUp`, `ReviewIntro`, `Profile` e `StreakMilestone`; a linha `companion` da tabela "sem artboard" ficou |

`TodayNotices.tsx` e `app/review/index.tsx` não mudaram: a troca passa por `rescueArt` e `reviewIntroScene`.

## Regras do motor

| Regra | Constante | Teste (`src/engine/__tests__/companion.test.ts`) |
|-------|-----------|------------------------------------------------|
| CP-R1: fundação (Dias 1 a 21) → filhote | `COMPANION_STAGE_BY_PHASE.foundation` | "CP-R1: filhote na fundação, do Dia 1 ao 21" (Dias 1, 10, 21) |
| CP-R2: construção (22 a 44) → jovem | `.building` | "CP-R2" (Dias 22, 30, 44) |
| CP-R3: consolidação (45 a 66) → adulta | `.consolidation` | "CP-R3" (Dias 45, 50, 66) |
| CP-R4 (provisória, CP-Q2): depois do Dia 66 → adulta | `.after` | "CP-R4" (Dias 67, 140) |
| CP-R5: antes do Dia 1 → filhote | via `programPhase` | "CP-R5" (Dias 0, −2) |
| CP-R6: ciclo seguinte volta ao filhote | via `programPhase` | "CP-R6" (Dia 66 adulta, Dia 1 filhote) |
| CP-R8: o mapa cobre todas as fases com estágios conhecidos, em ordem | `COMPANION_STAGE_BY_PHASE` | "CP-R8" |
| CP-R7: só visual | - | suíte do motor inteira passa (35 arquivos, 1677 testes) e o diff do motor se limita a `types.ts`, `constants.ts`, `xp/companion.ts`, `xp/index.ts` |

Os limites vêm de `FOUNDATION_LAST_DAY` e `BUILDING_LAST_DAY` por meio de `programPhase`. Nenhum número novo.

As fixtures `life-reset-run-1/2` que o plano cita não existem como arquivo neste repo (`src/engine/__tests__/fixtures/`
só tem `builders.ts`). CP-R7 está coberta pela suíte do motor sem mudança e pelo diff acima.

**Mutação no motor** (cópia de `constants.ts` em `/tmp`, restaurada com `cp` e conferida com `cmp`), rodando
`pnpm exec vitest run src/engine/__tests__/companion.test.ts`:

| Mutação | Testes que caíram |
|---------|-------------------|
| `building: "kit"` | CP-R2, CP-R8 |
| `after: "kit"` | CP-R4 |
| `consolidation: "young"` | CP-R3, CP-R6, CP-R8 |
| `foundation: "young"` | CP-R1, CP-R5, CP-R6, CP-R8 |

## Escolha de arte (feature) e caminho degradado

| Regra | Teste |
|-------|-------|
| CP-F1: Perfil, `companion_<estágio>` → sem card | `scenes.test.ts` ("cada estágio mostra o retrato dele", "sem a arte do estágio não há retrato…") |
| CP-F2: resgate, vício com recaída → recaída quadrada; senão laço; senão `rescue`; senão a cena da quest | `scenes.test.ts`, três testes em "sombras dos vícios" |
| CP-F3: revisão, caderno → `review_intro` → `plan_day` | `reviewScene.test.ts`, 3 testes |
| CP-F4: dia completo, punho → `celebration` → sem imagem | `dayCompleteScene.test.ts`, 3 testes |
| CP-F5: nível e marco, espírito → nada | `scenes.test.ts` ("o espírito aparece só com a arte dele") |
| Corte "sem as artes, cada tela como hoje" | `companionFallback.test.ts`: registro com as 7 entradas em `null`; Perfil sem retrato nos três estágios, resgate comum com `EXTRA_ART.rescue`, resgate de `no_porn` com `vice_relapse`, revisão com `review_intro`, dia completo com `celebration`, espírito `null` |

Dois testes existentes mudaram de propósito, porque a arte padrão mudou: "o resgate de quest comum, ou sem a arte da
recaída, mantém a cena de resgate" virou três testes (laço por padrão; laço para vício sem recaída; `rescue` com o
registro do companheiro vazio), e "a abertura da revisão usa a arte própria" virou "mostra a Brasa dormindo no
caderno", com o antigo comportamento testado em "sem o caderno da Brasa…". Nenhuma asserção ficou mais frouxa: o
fallback antigo continua testado com valor exato.

**Mutação nas funções de escolha** (cópia em `/tmp`, restaurada com `cp` e conferida com `cmp`), rodando
`pnpm exec vitest run src/features/illustrations src/features/review src/features/celebrations` (102 testes):

| Mutação | Caíram |
|---------|--------|
| `rescueArt` sem o laço | 2 |
| `rescueArt` com a recaída também para quest comum | 3 |
| `rescueArt` sem o fallback do laço | 2 |
| `reviewIntroScene` sem o caderno | 1 |
| `reviewIntroScene` sem o fallback do caderno | 3 |
| `dayCompleteScene` sem o punho | 1 |
| `dayCompleteScene` sem o fallback do punho | 3 |
| `companionPortrait` sempre `companion_kit` | 2 |
| `companionPortrait` ignorando o registro recebido | 2 |
| `companionSpirit` ignorando o registro recebido | 2 |

Linha de base depois de restaurar: 102 passed.

`CompanionCard` e `CompanionSpirit` devolvem `null` quando `companionPortrait`/`companionSpirit` devolvem `null`. Essa
ligação na tela não tem teste unitário (telas não têm na v1): a verificar no `/test` (C13).

## Artes

`cmp` deu igual para as 7 cópias contra `docs/design/scenes/rpg/`. Pesos (`ls -l`): kit 18 058, young 30 304, adult
34 040, spirit 60 194, lace 49 196, notebook 49 496, fistbump 65 630; total 306 918 B. `file` confirma 612 × 612 nos
quatro retratos e 752/754 × 497 nas três cenas. O teste de pasta (`scenes.test.ts`, `FOLDERS` com `companion`) prova
nome, ligação e peso ≤ 100 000 B; o `sceneImports.test.ts` prova que cada entrada aponta para o arquivo de mesmo nome.
`companion_bed` e `companion_sheet` ficaram fora (CP-D6). Nenhuma dependência nova, nenhum módulo nativo.

`assets/README.md`: as imagens empacotadas passaram de 85 (4 540 480 B) para 92 (4 847 398 B), medidas com
`find assets/illustrations -name "*.webp" -not -path "*/reference/*"` e `stat`.

## Schema

Nenhuma migration. Nada gravado, export sem mudança.

## Códigos de erro novos

Nenhum. Chaves novas nos dois idiomas, com a mesma árvore: `companion.name` ("Brasa" nos dois),
`companion.stage.kit|young|adult` e `profile.companion.label|a11y`. `pnpm typecheck` passa (o `en.ts` é tipado pelo
`pt-BR.ts`) e `src/i18n/__tests__/parity.test.ts` passa (3 testes).

## Desvios do plano

- **D1. Espírito do nível acima do selo, não no canto do quadro.** O plano põe o espírito em `right: 0, bottom: 0` do
  quadro do retrato. Com o rosto de 220 pt, o quadro tem 242 pt, o círculo do espírito ocupa x 132 a 242 e y 132 a 242,
  e o selo (72 pt, centrado, topo em 198) ocupa x 85 a 157 e y 198 a 270: os dois se sobrepõem em 25 × 44 pt. O
  critério de aceite pede "sem cobrir o selo". `CompanionSpirit` ganhou `bottomInset`, e o `LevelHero` passa
  `span - badgeTop` (halo + meio selo), então o espírito termina onde o selo começa. Conta feita à mão sobre os
  tokens; a verificar no `/test` (C11).
- **D2. Espírito ao lado da chama, com tamanho pela altura do bloco.** O plano usa `MEDAL_ICON_SIZE` (52) como herói
  no marco sem medalha. Com a fração de 0,4, o espírito sairia com 21 pt de diâmetro, ilegível, e no canto de um bloco
  de cerca de 52 pt de largura cobriria a chama e o número. Usei a altura do bloco (`FLAME_HERO_HEIGHT` = chama +
  `space[1]` + linha do `display`) e `placement="beside"` (`left: "100%"`), que põe o círculo à direita do bloco sem
  mudar o centro do herói. Esse caminho só aparece sem a medalha do contrato, e as 4 medalhas estão ligadas.
- **D3. Nome do token.** O plano chama a fração de `CELEBRATION_COMPANION_FACE_RATIO` na seção 9.5 e de
  `CELEBRATION_COMPANION_HERO_RATIO` na 10.4. Ficou `CELEBRATION_COMPANION_HERO_RATIO`, porque também vale para a
  medalha.
- **D4. Comentário do motor.** A frase "cresce com a fase e fica adulta até o ciclo seguinte" foi para o JSDoc de
  `COMPANION_STAGE_BY_PHASE`, onde a regra mora, e não para `companionStage`.

Nenhuma decisão do plano estava errada a ponto de exigir correção de regra. D1 corrige uma posição que contrariava o
critério de aceite do próprio plano.

## Decisões em aberto

Sem bloqueio. Continuam as perguntas do plano, com a opção adotada no código: CP-Q1 (só 7 artes), CP-Q2 (`after` →
adulta, provisório), CP-Q3 (ciclo seguinte volta ao filhote), CP-Q4 (punho no dia completo, espírito só no nível e no
marco), CP-Q5 (card logo abaixo do cabeçalho).

## Validação

`pnpm gates` no fim:

- `pnpm check` (Biome): 514 arquivos, nenhum erro. Na primeira rodada acusou formatação em `scenes.test.ts` e
  `companionFallback.test.ts`; corrigido com `pnpm exec biome check --write` nesses dois arquivos.
- `pnpm typecheck`: sem erro.
- `pnpm test`: 100 arquivos, 2357 testes passando (24 novos ou trocados nesta feature, sobre os 2333 de antes).

Não subi o app: nenhum smoke local nesta etapa.

## A verificar no `/test`

- C1 a C4, C6: card do Perfil com o retrato e o texto do estágio nos Dias 1, 10, 30, 50, 71 e no ciclo 2. Repro: relógio
  deslocado (`hrpgClockOffsetMs`), Perfil.
- C5: Perfil sem programa sem o card.
- Card em 375 × 667 com "Companion · Brasa · Adult fox" sem corte; cauda da jovem cortada pelo círculo.
- C7: miniatura do resgate com `companion_lace` em 56 pt, cabeça da raposa no quadro (foco x 0,6).
- C8: resgate de `no_porn` ainda com `vice_relapse` inteira.
- C9: revisão com `companion_notebook`, raposa visível acima do texto (foco x 0,65; pela conta do `coverFrame` em
  390 × 844 a janela vai de 0,45 a 0,76 da largura).
- C10: dia completo com `companion_fistbump`. Pela mesma conta, com foco x 0,75 a janela vai de 0,52 a 0,83: o punho e
  a raposa entram, a ponta da cauda pode ficar fora.
- C11: espírito no nível, à direita e acima do selo, sem sobreposição (D1), também em 375 × 667.
- C12: espírito no canto da medalha do marco; pílulas e bônus como antes.
- C13: com `COMPANION_ART` em `null`, Perfil sem card, nível e marco sem espírito, resgate/revisão/dia completo com as
  artes antigas. A escolha está provada no Vitest; o `null` do componente na tela, não.
- 🔒 VoiceOver lendo o card do Perfil como um elemento só: "Companheiro Brasa. Filhote de raposa."

## Pendências manuais novas

- **CP-P1. Conferir a Brasa no iPhone** (texto no plano, 10.9): Perfil, um aviso de resgate, a próxima revisão, o
  próximo "Dia completo" e "Subiu de nível", e o card com VoiceOver. Vai para `docs/PENDING.md` no `/review`.
