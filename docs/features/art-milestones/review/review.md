# Revisão: medalhas de streak e cenas das fases

Revisão feita numa rodada autônoma do `/cycle`, sem o usuário na tela. O escopo é só o que pertence a esta feature: os
arquivos do handoff e, nos compartilhados, os blocos dela e as linhas de outras features que o handoff lista. Nada foi
commitado nem preparado no índice.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v2`, reprovada pelo regex do padrão. Não protegida; o remoto `origin` existe |
| Ação | Nenhuma. O orquestrador pediu para não criar nem renomear branch nesta rodada |
| Proposta | Esta feature sai na mesma branch das outras do ciclo (`quantity-progress`, `art-today-states`, `art-character-identity`, `milestones-phases`), porque depende dos commits delas. Se o orquestrador preferir uma branch por feature, o nome é `app/feat/art-milestones` |

## Achados

| Sev. | Onde | Problema | Ação |
|------|------|----------|------|
| ✅ | `src/engine/xp/contract.ts:28-36` | `keptContract` não cria regra: lê o bônus `streak_milestone` que `dayBonusXp` só grava para o contrato do programa (`src/engine/xp/xp.ts:70-77`). A origem é o PRODUCT-SPEC § Streaks › Contrato ("ao atingi-la, recebe o bônus de marco"). Sem número novo, sem `now`, sem impureza. Cinco casos em `contract.test.ts`, nomeados pela regra | nenhuma |
| ✅ | `scenes.ts:244`, `:349-362` | Cada arte nova passa por `pickScene`; `phase_consolidation` está em `null` e o arquivo não foi copiado, então o teste do registro continua valendo. As 7 cópias batem byte a byte com `docs/design/scenes/extras/` (`cmp`) | nenhuma |
| ✅ | `StreakMilestoneView.tsx:85`, `:90`; `TodayNotices.tsx:93`; `ContractMedal.tsx:24-30`; `phaseScene.ts` | Fallback sem arte: a tela do marco volta à chama com a cena `celebration`, o aviso da fundação fica só com texto, o Perfil mostra a chama, e as telas de fase e de fim do ciclo voltam à `celebration` | nenhuma |
| ✅ | `src/features/milestones/phaseScene.ts` | A reescrita parte da versão final da `milestones-phases` (o `/test` dela fechou antes desta revisão e não alterou o arquivo). `PhaseChangeView.tsx:15` e `CycleEndView.tsx:31` só leem `source` e `focus`. A `milestones-phases` não tinha teste de `phaseScene.ts`; o `showMilestoneScreen.test.ts` dela passa | nenhuma |
| 🟡 | `src/features/milestones/phaseScene.ts` (não rastreado) | O arquivo entra no commit 5 da `milestones-phases`, mas o working tree tem a versão desta feature, que importa `phaseArt` e `PhaseArt` de `scenes.ts`. Commitado como está, o commit da `milestones-phases` não compila sem o commit de registro desta feature | Decisão em aberto 1 |
| ✅ | `ContractMedal.tsx:35` | Desvio de `heading` no lugar de `title` aceito: é a variante dos valores do `StatTile` (`StatTile.tsx:27`), na mesma tela, e cabe melhor a 375 pt | nenhuma |
| 👁 | `ContractMedal.tsx:23` | Acessibilidade: `View` com `accessible` e `accessibilityLabel`, o mesmo padrão de `StatTile.tsx:35` e `ProfileHeader.tsx:37`. A medalha fica escondida pelo `CroppedImage` e a chama do fallback por `hiddenFromAccessibility`. No navegador, um `aria-label` em elemento sem papel pode ser ignorado | Verificar no `/test` (V4) |
| 👁 | `StreakMilestoneView.tsx:51-55` | `medalSizeFor` desconta a linha do número, o espaço entre os dois e uma margem. No herói mínimo de 160 pt a medalha fica com cerca de 100 pt | Verificar no `/test` (V1, V8) |
| 🟢 | `useProfileOverview.ts:43` | Leitura do livro de XP depois do `Promise.all`, porque precisa do `program.id`. Lê o livro inteiro do programa, que é pequeno | nenhuma |
| 🟢 | `useProfileOverview.ts:56` | O JSDoc do hook listava o que ele lê e não citava o contrato cumprido | corrigido |

## Correções aplicadas

- `src/features/profile/useProfileOverview.ts`: o JSDoc do `useProfileOverview` passa a citar o contrato cumprido entre
  os dados que o hook lê.
- `docs/PENDING.md`: item novo da AM-P1 no fim de "Aberto" e o passo da AM-P2 no item "Refazer a cena
  `phase_consolidation`" (copiar o arquivo, importar e trocar o `null` na mesma mudança; o "Para conferir" ganhou a tela
  do Dia 45).

## Raio de impacto

- `keptContract` (público em `@/engine/xp`): um consumidor, `useProfileOverview.ts:52`.
- `ProfileOverview.keptContract`: lido só em `app/(tabs)/profile.tsx:48`.
- `WHOLE_IMAGE`, agora exportado: `StreakMilestoneView.tsx` e `ContractMedal.tsx`, além do uso interno em `scenes.ts`.
- `phaseChangeScene` e `cycleEndScene`: mesma assinatura para quem chama (`PhaseChangeView.tsx:15`,
  `CycleEndView.tsx:31`); o parâmetro `art` é opcional. O tipo local `PhaseSceneArt` não tinha outro consumidor.
- `EXTRA_ART_NAMES` ganhou 8 nomes: o teste da lista exata (`scenes.test.ts:186`) foi atualizado; o
  `sceneImports.test.ts` passa.
- Tokens `STREAK_MEDAL_SIZE` e `PROFILE_MEDAL_SIZE`: novos, usados só por esta feature. `src/ui/index.ts` não mudou.
- i18n: bloco novo `profile.contract`, nenhuma chave alterada.
- Nenhuma migration, nenhum tipo de `src/engine/types.ts` alterado, nenhum módulo nativo novo.

## Verificar no `/test`

Ambiente: `pnpm web` numa porta livre, relógio pelo init script (`hrpgClockOffsetMs` no `localStorage`, ao meio-dia
do dia escolhido) e banco alterado pelo console, como no `test/report.md` da `milestones-phases` e no
`test/criterios-aceite.md` da `art-today-states`. Viewports 390 × 844 e 375 × 667; pt-BR e en.

| # | O quê | Repro | Esperado |
|---|-------|-------|----------|
| V1 | Medalha na tela do marco (AM-T1, AM-T2) | Programa com contrato 14; 13 dias anteriores com pelo menos 80% concluído inseridos no banco; concluir o 14º dia pela tela. Repetir com contrato 7 | Depois de "Dia completo" (e "Subiu de nível", se vier), `streak_14` grande e centrada, "14" em Unbounded dourado abaixo, fundo liso sem cena nem brilho; com contrato 7, `streak_7` |
| V2 | Marco sem a arte (AM-T3) | Backup de `scenes.ts` fora do repo; `streak_14: null` no `EXTRA_ART`; repetir V1; restaurar do backup e conferir com `git diff` | Chama vetorial com o número sobre a cena `celebration`, como antes desta feature. O `scenes.test.ts` falha enquanto a entrada estiver em `null`, o que é esperado |
| V3 | Perfil com e sem contrato cumprido (AM-T4, AM-T5) | Depois de V1, abrir o Perfil. Depois, um programa com contrato 30 e streak 10, e um sem contrato | Linha "Contrato cumprido · 14 dias seguidos" com a medalha, entre os tiles e os pilares; nos outros dois casos, nenhuma linha |
| V4 | Leitura da linha do Perfil | Árvore de acessibilidade do `agent-browser` na linha de V3 | Um único nó com "Contrato de 14 dias seguidos cumprido" (en: "14-day streak contract kept"), sem imagem e sem os dois textos soltos. Se o navegador ignorar o rótulo, registrar como limitação do web e deixar o VoiceOver para a AM-P1 |
| V5 | Desfazer o marco (AM-T6) | Desmarcar a quest que fechou o 14º dia; voltar ao Perfil | A linha some |
| V6 | Cenas das fases e do fim do ciclo (AM-T7 a AM-T9) | Relógio no Dia 22 (construção), Dia 45 (consolidação) e Dia 67 com a revisão da semana 10 salva, pelas receitas MP-T1, MP-T3 e MP-T7 | `phase_building` atrás da construção e da consolidação, `cycle_end` no fim do ciclo, com o rosto do personagem visível acima do texto |
| V7 | Fases sem a arte (AM-T10) | `phase_building: null` e `cycle_end: null` no registro, com backup e restauração como em V2 | `celebration` nas três telas |
| V8 | Aviso da fundação (AM-T11) | Relógio nos Dias 1, 21 e 22 | Miniatura `phase_foundation` de 56 pt à esquerda do aviso dourado nos Dias 1 e 21; no Dia 22 o aviso some |
| V9 | iPhone SE e inglês (AM-T12) | 375 × 667, en: V1, V3, V6 e V8 | A medalha cabe no herói sem cortar o número; "14 days in a row" sem corte; rosto visível nas cenas |
| V10 | Foco das cenas (AM-T13) | Durante V6 e V8 | Se o rosto sair do quadro, ajustar `PHASE_SCENE_FOCUS` e registrar o valor. `STREAK_MEDAL_SIZE = 200` também é provisório (AM-Q10) |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Regra AM-R1 (`keptContract`) | Fechada: cinco casos em `contract.test.ts` |
| Cadeia de fallback de `phaseScene.ts` | Fechada: 8 casos em `phaseScene.test.ts`, com registros falsos e com o registro atual |
| `streakMedal` e `phaseArt` | Fechada: bloco novo em `scenes.test.ts` |
| `medalSizeFor`, `ContractMedal`, leitura do Perfil | Aberta: telas e hooks não têm teste unitário na v1. Fica para o `/test` (V1, V3 a V5, V9) |
| Fixtures `life-reset-run-1/2` | Fora de escopo: nenhuma regra do motor mudou |

## Decisões em aberto

1. **`phaseScene.ts` no commit da `milestones-phases`.** O arquivo não é rastreado e entra no commit 5 dela. Para
   esse commit compilar sem o registro desta feature, ele precisa levar a versão anterior do arquivo, e o commit 5
   deste plano troca pela versão atual. A versão anterior não ficou guardada; esta reconstrução segue o plano da
   `milestones-phases` (10.5) e o desvio 2 do handoff dela (tipo local `PhaseSceneArt`, 17 linhas) e só usa nomes
   que já existem no `HEAD`:

   ```ts
   import type { PhaseScreen } from "@/engine/types";
   import type { SceneFocus } from "@/ui/sceneFrame";
   import { CELEBRATION_SCENE_FOCUS, celebrationScene, type SceneSource } from "../illustrations/scenes";

   export interface PhaseSceneArt {
     source: SceneSource;
     focus: SceneFocus;
   }

   export function phaseChangeScene(_phase: Exclude<PhaseScreen, "after">): PhaseSceneArt {
     return { source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS };
   }

   export function cycleEndScene(): PhaseSceneArt {
     return { source: celebrationScene(), focus: CELEBRATION_SCENE_FOCUS };
   }
   ```

   Recomendação: preparar esse conteúdo como blob no índice para o commit da `milestones-phases` (por exemplo
   `git hash-object -w` + `git update-index --cacheinfo`), sem mexer no working tree, e rodar `pnpm typecheck` num
   checkout temporário desse commit se quiser a prova. Alternativa: aceitar um commit intermediário que não compila.
2. **`i18n` antes de `app`.** As chaves são tipadas, e `useProfileText.ts` não compila sem `profile.contract`. O plano
   põe o commit de i18n antes dos de `app`, como fez a `art-character-identity`. Recomendação: aceitar.
3. **Linhas de outra feature em arquivos de docs.** As linhas `PhaseChange` e `CycleEnd` do `docs/SCREENS.md` nasceram
   na `milestones-phases` e agora têm o texto desta feature. O commit de docs da `milestones-phases` precisa levar a
   versão dela dessas duas linhas (cena `celebration`, sem `art-milestones` na coluna Spec), e o commit 11 deste plano
   troca. O mesmo vale para o primeiro parágrafo e a contagem do `assets/README.md`, divididos com a `art-today-states`
   e a `art-character-identity`. Recomendação: separar por hunk, como no plano da `art-today-states`.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | saída 0, 449 arquivos; 1 info em `src/engine/questionnaire/upgrade.ts:25`, que não é desta feature. Medido de novo depois das correções |
| `pnpm typecheck` | 1ª rodada: saída 2, com erros só em arquivos da `app-icon-splash` em andamento (`BootLoading.tsx`, `reminderRequests.ts`, `reminderTexts.test.ts`). Depois de esperar: uma falha ainda em `reminderRequests.ts` e, na rodada seguinte, saída 0. Nenhum erro em arquivo desta feature |
| `pnpm exec vitest run` em `contract.test.ts`, `scenes.test.ts`, `sceneImports.test.ts`, `phaseScene.test.ts`, `showMilestoneScreen.test.ts` | 5 arquivos, 72 testes passando |

## Plano de commits

Esta feature vem depois de todos os commits da `quantity-progress`, da `art-today-states`, da `art-character-identity`
e da `milestones-phases`. Dependências de ordem:

- o commit 5 precisa do 1 (o teste do registro reprova import sem arquivo) e dos commits de `scenes.ts` da
  `art-today-states` e da `art-character-identity`;
- o commit 6 precisa do 5 e do commit 5 da `milestones-phases`, que cria `phaseScene.ts` (decisão em aberto 1);
- o commit 8 precisa de 3 e 5; o 9 precisa de 5 e do commit de `TodayNotices.tsx` da `art-today-states`; o 10
  precisa de 2, 3, 4 e 5 e do commit de `useProfileText.ts` e `profile.tsx` da `art-character-identity`.

Antes do primeiro commit, `git diff --cached --stat` tem de sair vazio (hoje mostra as três renomeações de `specs/`
para `docs/features/`, de outra etapa). Depois de cada commit, `git show --stat --oneline HEAD` contra a lista.

| # | Mensagem | Arquivos | O que entra |
|---|----------|----------|-------------|
| 1 | `feat(assets): add streak medal and phase scene art` | `assets/illustrations/extras/streak_7.webp`, `streak_14.webp`, `streak_30.webp`, `streak_50.webp`, `phase_foundation.webp`, `phase_building.webp`, `cycle_end.webp` | os 7 arquivos novos |
| 2 | `feat(engine): tell when the streak contract was kept` | `src/engine/xp/contract.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/contract.test.ts` | o diff inteiro dos três |
| 3 | `feat(ui): add streak medal sizes` | `src/ui/tokens.ts` | só o hunk de `STREAK_MEDAL_SIZE` e `PROFILE_MEDAL_SIZE`, depois de `MEDAL_HALO_OPACITY` |
| 4 | `feat(i18n): add kept contract texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | só o bloco `profile.contract`, depois de `profile.streak` |
| 5 | `feat(app): register streak medals and phase scenes` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` | `scenes.ts`: `StreakContract` no import de tipos, os 7 imports, os 8 nomes no fim de `EXTRA_ART_NAMES`, as 8 entradas (com o comentário de `phase_consolidation`), `export` em `WHOLE_IMAGE` e o bloco final (`PhaseArt`, `PHASE_SCENE_FOCUS`, `phaseArt`, `streakMedal`). `scenes.test.ts`: `STREAK_CONTRACTS` na linha de import de `@/engine/types` (a mesma em que a `art-today-states` pôs `ENERGY_LEVELS`), `PHASE_SCENE_FOCUS`, `phaseArt` e `streakMedal` no import do registro, o título e os 8 nomes do teste da lista exata e o `describe` "medalhas de streak e cenas das fases" |
| 6 | `feat(app): show phase art behind phase change and cycle end` | `src/features/milestones/phaseScene.ts`, `src/features/milestones/__tests__/phaseScene.test.ts` | a versão atual de `phaseScene.ts` sobre a da `milestones-phases`; o teste novo |
| 7 | `feat(app): show the streak medal on the milestone screen` | `src/features/celebrations/StreakMilestoneView.tsx` | o diff inteiro |
| 8 | `feat(app): add the foundation scene to its notice` | `src/features/today/TodayNotices.tsx` | `phaseArt` no import, `const foundationScene` e o `leading` do aviso da fundação |
| 9 | `feat(app): show the kept contract medal on the profile` | `src/features/profile/useProfileOverview.ts`, `src/features/profile/useProfileText.ts`, `src/features/profile/ContractMedal.tsx`, `app/(tabs)/profile.tsx` | `useProfileOverview.ts`: o diff inteiro. `useProfileText.ts`: `StreakContract` no import de tipos e os três membros `contract*` na interface e no objeto. `ContractMedal.tsx`: arquivo novo. `profile.tsx`: o import de `ContractMedal` e a linha depois de `ProfileStats` |
| 10 | `docs(assets): list streak medals and phase scenes` | `assets/README.md` | "as 4 medalhas de streak e as 3 cenas de fase" na lista do primeiro parágrafo, as duas linhas da tabela de formatos, o parágrafo das medalhas e das fases e a contagem (66 imagens, cerca de 3,17 MB, cerca de 7,35 MB no limite) |
| 11 | `docs(docs): document streak medals and phase scenes` | `docs/SCREENS.md`, `docs/PENDING.md` | `SCREENS.md`: as linhas `FirstDay`, `Profile`, `StreakMilestone`, `PhaseChange` e `CycleEnd` na parte desta feature. `PENDING.md`: o item novo da AM-P1 e o passo da AM-P2 no item `phase_consolidation` |
| 12 | `docs(features): art-milestones` | `docs/features/art-milestones/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`; o `test/` entra se o `/test` rodar antes, sem a pasta `e2e/`) | a pasta inteira. Varri o conteúdo: nenhum token, senha ou dado de saúde real |

Cada mensagem termina com a linha `Co-Authored-By` da sessão. Título de PR sugerido, se esta feature sair sozinha:
`feat(app): streak medals and phase scenes`. Push só depois de todos os commits e com o "sim" do usuário.


## Rodada 2 (volta do /test)

Rodada autônoma do `/cycle`, sem o usuário na tela. Tratei os três achados do `test/report.md` e o A1 da
`milestones-phases`, que mexe no `Screen` (registrado também no `review.md` dela). Nada commitado, índice intocado.

| Achado | Decisão | Medida | Arquivos |
|--------|---------|--------|----------|
| A3. "Contract kept" sem caixa alta | Corrigido. O rótulo do `ContractMedal` recebe `textTransform: "uppercase"`, como o `StatTile` (`StatTile.tsx:64`) e o `SectionLabel` | Leitura do código; a medida na tela fica para o reteste | `src/features/profile/ContractMedal.tsx:32` e `:51` |
| A2. Quadrado escuro da medalha | No Perfil, recorte redondo pela prop `round` que o `CroppedImage` já tem, a mesma que o avatar do `ProfileHeader.tsx:28` usa. Nenhum componente compartilhado mudou. Na tela do marco ficou como está: a diferença é de 5 níveis de cor contra o fundo do app, e o caminho barato que resta é reexportar as medalhas com fundo `#0C0A08`, pendência nova em `docs/PENDING.md` | Medi as quatro medalhas (616 × 616) por script: o pixel claro mais distante do centro (luminância acima de 60) fica a 0,906, 0,972, 1,038 e 0,960 do raio, para 7, 14, 30 e 50. Só 2 pixels de faísca da `streak_30` ficam fora do círculo; o desenho de nenhuma medalha é cortado | `src/features/profile/ContractMedal.tsx:25`; `docs/PENDING.md` |
| A1. Rosto do `cycle_end` atrás do texto | Aceito nesta entrega, com arte nova como pendência (opções (a) e (c) do relatório). A opção (b) mexe no `CelebrationBackdrop`, usado por seis telas ou mais. Dentro do `CycleEndView` não há caminho local: o fundo é o mesmo `CelebrationBackdrop`, e trocar o `align="start"` mudaria o layout da tela inteira, não só o enquadramento | Nenhuma mudança de código, então nada a medir. O AM-T9 e o AM-T13 continuam ❌ até chegar a arte nova | `docs/PENDING.md` (item "Refazer a cena `cycle_end` com o personagem no terço de baixo") |
| `milestones-phases` A1. Rótulo do Insight sem caixa alta | Corrigido no `Screen`, com o mesmo estilo do `CelebrationScreen.tsx:190`. O único consumidor da prop `eyebrow` do `Screen` é `app/(tabs)/insight.tsx:42` | Leitura do código; reteste no `/test` | `src/ui/components/Screen.tsx:38` e `:83`; `docs/features/milestones-phases/review/review.md` |

### Pendências novas em `docs/PENDING.md`

Logo depois do item "Refazer a cena `phase_consolidation`":

- "Refazer a cena `cycle_end` com o personagem no terço de baixo": cena avulsa a partir do quadro 4 do lote 11, com o
  personagem pequeno no terço de baixo, copiada por cima do arquivo atual. O registro já importa o arquivo.
- "Reexportar as medalhas de streak com fundo `#0C0A08`" (opcional): troca só o fundo das quatro medalhas, mantendo o
  tamanho de 616 × 616.

### Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | 1ª rodada: saída 1, por formatação em `src/ui/__tests__/appIcon.test.ts`, arquivo da `app-icon-splash` em edição em paralelo. `biome check` nos dois arquivos desta rodada: sem achados. 2ª rodada: saída 0, 453 arquivos, 1 info em `src/engine/questionnaire/upgrade.ts:25`, que não é desta feature |
| `pnpm typecheck` | saída 0 |
| `pnpm exec vitest run` em `contractTexts.test.ts`, `scenes.test.ts`, `phaseScene.test.ts`, `contract.test.ts` | 4 arquivos, 67 testes passando. Nenhuma tela tem teste unitário na v1, então as três correções não têm teste próprio |

### Reteste no `/test`

| Achado | Repro | Esperado |
|--------|-------|----------|
| A3 | Perfil com contrato cumprido (Dia 14 com contrato 14), 390 × 844 e 375 × 667, pt-BR e en | "CONTRATO CUMPRIDO" / "CONTRACT KEPT" em caixa alta, JetBrains Mono 11 px, cor `muted`; "14 dias seguidos" logo abaixo, numa linha a 375 |
| A2 | Mesmo Perfil; depois a tela do marco do Dia 14 | No Perfil a medalha sai num círculo de 56 pt, sem cantos retos sobre o card e sem cortar o desenho. Na tela do marco nada muda (quadrado de 200 pt quase invisível, pendência de reexportar). No fallback sem arte, a chama continua igual |
| `milestones-phases` A1 | Aba Insight, Dias 14 e 45, 390 e 375, pt-BR e en | "DIA 14 DE 66 · FUNDAÇÃO" / "DAY 45 OF 66 · CONSOLIDATION" em caixa alta, numa linha a 375, mesma cor e fonte |

O A1 desta feature não tem reteste: o código não mudou.

### Plano de commits

Nenhum commit novo. As mudanças desta rodada entram nos commits que já levam os arquivos:

- `ContractMedal.tsx`: commit 9 (`feat(app): show the kept contract medal on the profile`), arquivo novo inteiro.
- `docs/PENDING.md`: commit 11 (`docs(docs): document streak medals and phase scenes`), que passa a levar também os
  dois itens novos.
- `Screen.tsx` e `docs/features/milestones-phases/review/review.md`: commits 4 e 10 da `milestones-phases`.

Commits realizados: (preenchido pelo orquestrador)
