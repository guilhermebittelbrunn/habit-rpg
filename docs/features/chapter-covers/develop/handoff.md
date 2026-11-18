# Handoff do `/develop`: capítulos da revisão semanal (`chapter-covers`)

Plano: `analyze/plan.md`. Rodada autônoma do `/cycle`. Nada foi commitado nem preparado no índice; o índice continua
só com os três `git mv` da auditoria do backlog (`git diff --cached --stat` conferido no fim).

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/types.ts` | `STORY_CHAPTERS`, `StoryChapter`, `StoryCover` |
| engine | `src/engine/constants.ts` | `LAST_STORY_CHAPTER = 10` |
| engine | `src/engine/progression/chapters.ts` (novo) | `storyChapter(weekNumber)` |
| engine | `src/engine/progression/index.ts` | exporta `storyChapter` |
| engine | `src/engine/__tests__/chapters.test.ts` (novo) | CH-R1 a CH-R4 e CH-G1 |
| assets | `assets/illustrations/chapters/chapter_{1..10,epilogue}.webp` (11, novos) | cópia byte a byte de `docs/design/scenes/rpg/` |
| assets | `assets/README.md` | linha na tabela de formatos, parágrafo do `CHAPTER_ART`, total de imagens atualizado |
| ui | `src/ui/sceneFrame.ts` | `coverHeight(width, aspectRatio, maxHeight)` |
| ui | `src/ui/tokens.ts` | `CHAPTER_COVER_HEIGHT = 240` |
| ui | `src/ui/components/ChapterCover.tsx` (novo), `src/ui/index.ts` | capa decorativa na largura do pai |
| ui | `src/ui/components/CelebrationScreen.tsx` | prop opcional `heroMinHeight` |
| ui | `src/ui/__tests__/sceneFrame.test.ts` | 3 casos de `coverHeight` |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | 24 chaves por idioma |
| i18n | `src/i18n/__tests__/chapterTexts.test.ts` (novo) | títulos e frases nos dois idiomas, eyebrows montados |
| app | `src/features/illustrations/chapterArt.ts` (novo) | `CHAPTER_ART`, proporção, foco, `chapterCover`, `chapterCoverOrNull` |
| app | `src/features/illustrations/useChapterText.ts` (novo) | `title(cover)` e `line(cover)` |
| app | `src/features/review/reviewScene.ts` | `reviewChapter(weekNumber)` → `{ chapter, cover }` |
| app | `src/features/milestones/phaseScene.ts` | `cycleEndChapterCover()` |
| app | `src/features/milestones/useMilestoneText.ts` | `cycleChapterEyebrow` |
| app | `src/features/milestones/CycleEndView.tsx` | capa 10 no herói, `heroMinHeight`, eyebrow do capítulo |
| app | `src/features/milestones/useStartNextCycle.ts` | `CONTRACT_FROM_NEXT_CYCLE`, navegação com `from=cycle` |
| app | `app/review/index.tsx` | capa N no herói, eyebrow, título e frase do capítulo, explicação abaixo dos tiles |
| app | `app/(onboarding)/contract.tsx` | epílogo no topo quando `from=cycle` |
| app | `src/features/illustrations/__tests__/chapterArt.test.ts` (novo) | registro, proporções, foco, caminho sem capa |
| app | `src/features/illustrations/__tests__/scenes.test.ts`, `sceneImports.test.ts` | pasta `chapters` em `FOLDERS` e `REGISTRIES` |
| docs | `docs/SCREENS.md` | linhas `ReviewIntro`, `Contract`, `CycleEnd` e a da tabela "sem artboard" |
| docs | `AGENTS.md` | `ChapterCover`, `heroMinHeight`, `coverHeight`, `CHAPTER_ART` |

`data` e `health`: nada, como o plano previa.

## Regras do motor

| Regra | Constante | Teste (`src/engine/__tests__/chapters.test.ts`) |
|-------|-----------|------------------------------------------------|
| CH-R1, semana N → capítulo N | `STORY_CHAPTERS` | "CH-R1: a revisão da semana N abre o capítulo N" |
| CH-R2, 10 capítulos, um por semana dos 66 dias | `LAST_STORY_CHAPTER` | "CH-R2: há um capítulo por semana do programa de 66 dias" (`lastWeekNumber` de um programa de `PROGRAM_DAYS` dias) |
| CH-R3, o Dia 66 mostra o último capítulo | `LAST_STORY_CHAPTER` | "CH-R3: a última semana do programa cai no último capítulo" (o plano dizia "coberto por CH-R2"; ganhou teste próprio) |
| CH-R4, ciclo novo volta ao capítulo 1 | n/a | "CH-R4: o ciclo seguinte recomeça no capítulo 1" |
| CH-G1, guarda de faixa | n/a | "CH-G1: semana fora da faixa cai no capítulo mais próximo" (0, -3, 11, 2,5 e `NaN` → 1, 1, 10, 2, 1) |

`pnpm exec vitest run src/engine/__tests__/chapters.test.ts` → 5 passed. As fixtures `life-reset-run-1/2` não foram
tocadas (`git status` não lista nada em `src/engine/__tests__/fixtures`).

## Schema

Nenhuma migration. O backup e os dados existentes não mudam.

## Códigos de erro

Nenhum código novo. As 24 chaves novas existem nos dois idiomas: `pnpm exec vitest run src/i18n` → 15 arquivos e 82
testes passando, incluindo `parity.test.ts` e o novo `chapterTexts.test.ts`. O typecheck também cobra, porque o `en.ts` é
tipado pelo `pt-BR.ts`.

## Desvios em relação ao plano

1. **A tela não chama o motor; `reviewChapter` devolve o capítulo junto com a capa.** O plano propunha
   `reviewChapterCover(weekNumber)` e `storyChapter` importado direto na tela, e já previa a alternativa. Ficou
   `reviewChapter(weekNumber): { chapter, cover }` em `reviewScene.ts`, que deixa a tela mais fina.
2. **Helper `chapterCoverOrNull` em `chapterArt.ts`.** A revisão, o fim do ciclo e o contrato faziam a mesma checagem
   de `source !== null`; agora as três usam essa função.
3. **Respiro em volta da capa no herói.** No plano o encaixe tinha só `paddingHorizontal` e `maxHeight={space.height}`.
   Assim a capa ocuparia o herói inteiro e a borda de baixo encostaria no eyebrow, sem espaço nenhum (o `CelebrationScreen`
   não tem gap entre o herói e o texto). Usei `padding: space[4]` nos quatro lados e
   `maxHeight = hero.height - 2 × space[4]`. No fim do ciclo, `heroMinHeight = CHAPTER_COVER_HEIGHT + 2 × space[4]`,
   e a capa continua com 240 pt. Efeito na conta do plano (§ 5.1): a 375 × 667, com cerca de 175 pt de espaço livre,
   a capa da abertura fica com cerca de 143 pt em vez de 175. É decisão visual; o `/test` mede.
4. **`storyChapter` sem `as`.** Usei uma busca em `STORY_CHAPTERS`, como o plano permitia. Também cobre `NaN`.
5. **Total de imagens no `assets/README.md`.** O plano não citava a frase "Hoje as 92 imagens somam…". Atualizei com o
   que medi: `find assets/illustrations -name '*.webp' -not -path '*/reference/*' | wc -l` → 103, soma de bytes
   5 392 512 (cerca de 5,39 MB); limite teórico 10,40 MB + 11 × 100 KB = 11,50 MB.
6. **Correção na expectativa do T6 do plano (§ 8).** O T6 diz que um `reload` no contrato do ciclo novo mostra o
   contrato sem epílogo. No web, o `router.replace` leva a `/contract?from=cycle`, e um `reload` mantém a query; a
   tela só perde o parâmetro quando o app é reaberto e a rota de entrada (`src/features/onboarding/entryRoute.ts`,
   que devolve `"/contract"` sem parâmetro) decide para onde ir. Não medi se o `reload` do web passa por essa rota.
   Está na lista "a verificar no `/test`".

Nenhuma decisão consolidada (D1 a D8) foi reaberta.

## Decisões em aberto e bloqueios

Nenhum bloqueio. Seguem valendo as perguntas P1 a P4 do plano, sem mudança. O item 3 dos desvios (respiro de 16 pt)
pode ser revisto se o `/test` achar a capa pequena demais no iPhone SE.

## Validação

- `pnpm gates` (Biome + `tsc --noEmit` + Vitest): saída 0. Biome: "Checked 522 files… No fixes applied". Vitest:
  104 arquivos, 2380 testes passando.
- Testes da feature, rodados juntos com `--reporter=verbose` (`chapters`, `sceneFrame`, `chapterArt`, `scenes`,
  `sceneImports`, `chapterTexts`, `parity`): 7 arquivos, 93 testes passando.
- Cópia sem recompressão: `cmp` de cada um dos 11 arquivos contra `docs/design/scenes/rpg/` não acusou diferença
  (11 de 11 iguais). Maior arquivo: `chapter_10.webp`, 77 328 B, abaixo do `MAX_CHAPTER_ART_BYTES` (100 000).
- Smoke, não validação: subi o `pnpm web` na porta 8081 (estava livre), baixei o bundle web
  (`entry.bundle?platform=web…`, HTTP 200, 6 241 742 B) e conferi que ele contém os caminhos `chapters/chapter_*` e o
  `ChapterCover`. Derrubei os três processos que subi; a porta ficou livre (`lsof -ti tcp:8081` vazio). Não abri tela
  nem guardei screenshot.

## A verificar no `/test`

Nada abaixo foi medido nesta etapa.

- Abertura da revisão com capa (T1 a T3): capa N no alto, "CAPÍTULO N · SEMANA N FECHOU", título e frase do capítulo,
  explicação das notas abaixo dos tiles. Repro: relógio no Dia 1 + 7·N, `reload`.
- Texto nunca por cima da capa, a 390 × 844 e a 375 × 667, e o tamanho real da capa com o respiro de 16 pt (desvio 3).
  Repro: semana 1, 5, 6 (paisagem) e 9 (retrato); medir a base da capa contra o topo do eyebrow.
- Fim do ciclo (T4): capa 10 com 240 pt, "CAPÍTULO 10 · HARMONIA" em dourado, o resto igual, rolagem até o fim.
- Epílogo no contrato (T5): vindo de "Começar o próximo ciclo", capa do epílogo, "EPÍLOGO", frase, contrato abaixo;
  assinar leva à Hoje.
- Contrato sem epílogo (T6): primeiro onboarding. E o `reload` no contrato do ciclo novo, que no web pode manter
  `?from=cycle` e mostrar o epílogo (desvio 6). Registrar o que acontece; no iPhone, reabrir o app passa pela rota de
  entrada sem o parâmetro.
- Ciclo 2, semana 1 → capítulo 1 (T7).
- Sem as capas (T8): com as entradas de `CHAPTER_ART` em `null`, a abertura volta à Brasa no caderno e "Hora da
  revisão", o fim do ciclo a `cycle_end` e "Dia 66 · ciclo completo", o contrato sem epílogo. Nos testes isso está
  coberto só no nível das funções (`chapterArt.test.ts`, "sem as capas, cada tela fica como antes": 3 testes); a
  tela em si não foi exercitada.
- Troca de idioma no contrato com epílogo (T9).
- No iPhone (🔒): capa pelo `Image` nativo no Expo Go, recorte real e ordem do VoiceOver (capa ignorada; eyebrow,
  título, frase).

## Pendências manuais

As do plano, sem acréscimo: conferir os capítulos no iPhone (passos 1 a 5 do plano) e ler as frases dos capítulos
(P2). O `/review` copia a primeira para o `docs/PENDING.md`.
