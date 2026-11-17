# Handoff: Sombras dos vícios (`vice-shadows`)

Plano: [`analyze/plan.md`](../analyze/plan.md). Feature empilhada sem commit sobre o snapshot
`after-exercise-modality-treadmill`; a lista de arquivos abaixo saiu de
`.context/feature-diff.sh after-exercise-modality-treadmill --stat` (47 arquivos, contando os dois do `/analyze`) e
inclui só o que esta feature tocou.

Nenhuma decisão do plano estava errada. Os desvios são pequenos e estão na seção própria.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/types.ts` | `SHADOW_STAGES`, `ShadowStage`, `ViceShadow`, `ShadowChange` (bloco novo no fim) |
| engine | `src/engine/constants.ts` | `SHADOW_STAGE_STARTS`, `SHADOW_STAGES_BACK_ON_RESET`, depois de `STREAK_FORGIVE_AFTER` |
| engine | `src/engine/xp/streaks.ts` | `StreakStep`, `questStreakSteps`, `lastStreak`; `questStreak` passa a ser o último passo |
| engine | `src/engine/xp/shadow.ts` (novo) | `viceOfQuest`, `shadowStageFor`, `stageAfter` (interno), `viceShadow`, `shadowChanges`, `visibleShadowChanges` |
| engine | `src/engine/xp/index.ts` | exporta o que é novo |
| engine | `src/engine/questionnaire/signals.ts` | `answeredVices` (tolerante, não valida o resto); `deriveSignals` sem mudança |
| engine | `src/engine/__tests__/viceShadow.test.ts` (novo), `xp.test.ts`, `questionnaire.test.ts` | testes por regra |
| data | nenhum | sem migration, sem SQL novo |
| health | nenhum | |
| ui | `src/ui/components/Scene.tsx` | `SceneThumb` aceita `aspectRatio` e repassa ao `SceneImage` |
| ui | `src/ui/tokens.ts` | `SHADOW_ART_SIZE` (112), `SHADOW_FALLBACK_OPACITY` (`weak` 0,7, `fading` 0,45), `SQUARE_ART_ASPECT_RATIO` (1) |
| app | `src/features/illustrations/viceArt.ts` (novo) | `VICE_ART` (22 entradas, 16 ligadas), `MAX_VICE_ART_BYTES`, `VICE_ART_FOCUS`, `viceShadowArt`, `rescueArt` |
| app | `src/features/illustrations/__tests__/scenes.test.ts`, `sceneImports.test.ts` | pasta `vices` nos testes de registro; testes do fallback e do resgate |
| app | `src/features/shadows/loadAnsweredVices.ts` (novo) | respostas mais recentes → vícios; sem respostas ou com erro, lista vazia |
| app | `src/features/shadows/useShadowText.ts` (novo) | nome, estágio, progresso, como enfraquecer e linha da revisão |
| app | `src/features/shadows/ViceShadowCard.tsx` (novo) | seção da sombra na tela da quest |
| app | `src/features/shadows/__tests__/shadowText.test.ts` (novo) | textos em pt-BR e en com os dicionários reais |
| app | `src/features/quest/useQuestDetail.ts`, `app/quest/[questId]/index.tsx` | `QuestDetailData.shadow`; o card entra entre a versão mínima e `RecentDays`, só no `QuestDay` |
| app | `src/features/today/useTodayQuests.ts`, `TodayNotices.tsx`, `app/(tabs)/today.tsx` | `TodayData.vices`; o aviso de resgate usa `rescueArt` com `aspectRatio` |
| app | `src/state/review.ts`, `src/features/review/loadReviewInput.ts`, `useReviewResult.ts`, `ReviewQuestCard.tsx`, `app/review/result.tsx` | `LoadedReview.shadowChanges` calculado no carregamento; `shadowChange(questId)` filtrado com o resultado ao vivo; linha no card |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `shadows.*` e `review.shadow.*` |
| assets | `assets/illustrations/vices/*.webp` (16) | cópia de `docs/design/scenes/rpg/` |
| docs | `assets/README.md` | linha na tabela de formatos e parágrafo sobre `VICE_ART`, o fallback e as 6 artes que faltam |
| docs | `AGENTS.md` | `SceneThumb` com `aspectRatio` |
| docs | `docs/SCREENS.md` | linhas `TodayStates`, `QuestDetail` e `WeeklyReview` citam a sombra |

## Regras do motor implementadas

Todas em `src/engine/__tests__/viceShadow.test.ts` (25 testes), salvo onde está indicado.

| Regra | Constante | Teste |
|-------|-----------|-------|
| VS-R1 estágio pelo streak | `SHADOW_STAGE_STARTS` | "VS-R1: forte de 0 a 6, …" (limites 0, 6, 7, 20, 21, 40), "VS-R1: no Dia 1 sem conclusão…", "VS-R1: 7 seguidas enfraquecem…" |
| VS-R2 só quest de vício marcado | `QUEST_BY_VICE` | três testes "VS-R2: …" (redes sem vício, junk food na refeição equilibrada, quest fora do mapa) |
| VS-R3 graduada não tem sombra | | "VS-R3: quest graduada não tem sombra" |
| VS-R4 volta um estágio quando o streak zera | `SHADOW_STAGES_BACK_ON_RESET` | quatro testes "VS-R4: …", incluindo a falta com o streak já em 0 |
| VS-R5 piso | | dois testes "VS-R5: …" |
| VS-R6 falta perdoada | `STREAK_FORGIVE_AFTER` | "VS-R6: falta isolada depois de 7 seguidas mantém a enfraquecida" |
| VS-R7 hoje pendente não conta | | "VS-R7: hoje sem conclusão…" e "VS-R7: quest que começou no meio do programa…" |
| VS-R8 quanto falta | `SHADOW_STAGE_STARTS` | três testes "VS-R8: …" (4, 18, `null`) |
| VS-R9 mudança na semana | | cinco testes "VS-R9: …", incluindo a última ocorrência sem conclusão contando como falta e quest pausada fora |
| VS-R10 graduação esconde a linha | | "VS-R10: graduação esconde a mudança de estágio" |
| VS-R11 vícios marcados | | `questionnaire.test.ts`, dois testes "VS-R11: …" |
| VS-R12 `questStreak` igual | | `xp.test.ts`, describe "streak por quest (R127)": os 7 testes antigos sem mudança passam, mais "VS-R12: questStreakSteps devolve o streak depois de cada ocorrência…" (`-t R127` → 8 passed) |

Os testes antigos de `xp.test.ts` não foram editados: o diff do arquivo contra o snapshot tem só linhas adicionadas
(+22, 0 removidas). A suíte do motor inteira passa (`pnpm exec vitest run src/engine` → 32 arquivos, 1592 testes),
o que cobre os outros chamadores de `questStreak` (`board.ts`, `insight/quest.ts`).

## Schema

Nenhuma migration. Nada muda em dado existente; o estágio sai do histórico de conclusões. O export (F7) fica igual.

## Códigos de erro novos

Nenhum. As chaves novas (`shadows.name.*`, `shadows.stage.*`, `shadows.toWeak_one/_other`,
`shadows.toFading_one/_other`, `shadows.last`, `shadows.how.*`, `review.shadow.weak/fading/stronger`) existem em
pt-BR e en: `src/i18n/__tests__/parity.test.ts` → 3 passed, e `pnpm typecheck` passa com o `en.ts` tipado pelo
`pt-BR.ts`.

Os nomes das sombras ficam em minúscula e em forma de sujeito ("sombra do álcool" / "alcohol shadow"), para caber no
meio da frase da revisão. O teste `shadowText.test.ts` confere as frases montadas: "A sombra do álcool
enfraqueceu.", "The smoking shadow weakened.", o singular "Mais 1 seguida para enfraquecê-la" e "1 more in a row to
weaken it".

## Artes

- As 16 artes foram copiadas com `cp` e conferidas uma a uma com `cmp` contra `docs/design/scenes/rpg/`, sem
  diferença. Total 822 898 B, maior 97 664 B (`vice_junk_food_strong`), todas 612 × 612 (`sips`).
- Abri as 16 imagens antes de ligar. Nenhuma tem conteúdo impróprio. As três da pornografia mostram um vulto
  encapuzado com uma tela no lugar do rosto e cabos em volta, sem nudez nem conteúdo sexual; foram ligadas.
- As 6 que faltam (`weak` e `fading` de junk food, álcool e procrastinação) ficam em `null` no `VICE_ART`.

## Desvios em relação ao plano

1. `questStreak` usa um helper `lastStreak(steps)` (`steps[steps.length - 1]`) em vez de `.at(-1)`, para não depender
   de `Array.prototype.at` no código que roda no aparelho. O helper não sai pelo `xp/index.ts`.
2. `rescueArt` ganhou um quarto parâmetro opcional (`extras`, padrão `EXTRA_ART`) para o teste do caminho sem a arte
   da recaída. A recaída usa `VICE_ART_FOCUS` (centro, 0,5 × 0,5), que o plano não definia.
3. A chave `shadows.label` do plano não foi criada: o rótulo do card é o próprio nome da sombra, e uma chave sem uso
   ficaria órfã.
4. O `ReviewQuestCard` recebe `shadowLine: ShadowLine | null` (texto e `weaker`) em vez de `string | null`, porque a
   cor depende da direção (verde ao enfraquecer, `textMuted` ao crescer).
5. A linha da sombra aparece também quando a pessoa decide trocar, pausar ou remover a quest na revisão; o plano não
   dizia nada sobre isso, e a mudança de estágio aconteceu na semana do mesmo jeito.
6. Teste novo fora da tabela do plano: `src/features/shadows/__tests__/shadowText.test.ts` (4 testes).

## Caminho degradado

| Caso | Comportamento | Instrumento |
|------|---------------|-------------|
| Vício sem a arte do estágio | arte do estágio anterior com `SHADOW_FALLBACK_OPACITY[stage]`; pula dois estágios quando precisa | `scenes.test.ts`, describe "sombras dos vícios" (8 testes) |
| Vício sem nenhuma arte | `source: null`, miniatura lisa | mesmo describe |
| Sem a arte `vice_relapse` | volta ao `rescueNoticeScene` | mesmo describe |
| Erro ao ler as respostas | `loadAnsweredVices` devolve `[]`: nenhuma sombra e o resgate com a arte comum | sem teste; a verificar no `/test` |
| Sem dado de saúde | a feature não lê saúde | n/a |

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas VS-Q1 a VS-Q5 do plano continuam abertas, com as recomendações adotadas.

## Validação

- `pnpm gates` → Biome "Checked 483 files … No fixes applied", `tsc` sem erro, Vitest 90 arquivos e 2194 testes
  passando.
- Por arquivo: `viceShadow.test.ts` 25, `xp.test.ts` 56, `questionnaire.test.ts` 96, `scenes.test.ts` 48,
  `sceneImports.test.ts` 1, `shadowText.test.ts` 4, `parity.test.ts` 3, todos passando.
- Smoke (não é validação): com a 8081 livre, subi o `pnpm web`, baixei o bundle web completo (`lazy=false`, HTTP 200)
  e conferi que ele resolve as 16 artes de `assets/illustrations/vices/` e inclui o `ViceShadowCard`. Não abri tela
  nenhuma. Matei o processo que subi; a 8081 ficou livre de novo.

## A verificar no `/test`

- F1 a F8 do plano (seção 8), em 390 × 844 e 375 × 667, pt-BR e en. Nada disso foi percorrido.
- O card da sombra na tela da quest: arte de 112 pt nítida, texto quebrando sem corte no iPhone SE.
- Fallback visível no álcool enfraquecido (F2): arte forte com opacidade menor.
- Aviso de resgate com `vice_relapse` inteira, sem o corte de 3:2 (F4).
- Linha da revisão em verde quando enfraquece (F6).
- Erro ao ler respostas: repro sugerido é corromper o `payload` da última linha de `answers` no banco do navegador e
  abrir a Hoje e a tela da quest; o esperado é nenhuma sombra e nenhum erro na tela. A revisão continua dependendo de
  `deriveSignals` e falha como antes nesse caso.
- 🔒 Só no iPhone: nitidez das artes na tela retina, a sombra da pornografia no aparelho e o VoiceOver lendo só o
  texto (a arte fica escondida da acessibilidade pelo `SceneThumb`).

## Pendências manuais novas (para o `docs/PENDING.md` no `/review`)

- Ligar as 6 sombras que faltam quando forem geradas: copiar `vice_{junk_food,alcohol,procrastination}_{weak,fading}.webp`
  para `assets/illustrations/vices/`, trocar o `null` pelo `import` no `VICE_ART` e rodar `pnpm test`.
- Conferir no iPhone a sombra da pornografia na tela da quest "Sem pornografia" e no aviso de resgate. No computador,
  as três artes não têm conteúdo sexual.
