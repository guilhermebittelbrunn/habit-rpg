# Revisão: sombras dos vícios (`vice-shadows`)

Escopo: só o que a `vice-shadows` mudou, medido contra o snapshot `after-exercise-modality-treadmill` (52 arquivos
antes desta revisão). As quatro features empilhadas antes no mesmo working tree (`health-no-simulated-data`,
`exercise-baseline`, `weekly-availability` e `exercise-modality-treadmill`) já foram revisadas e ficaram de fora.
Rodada autônoma do `/cycle`: nada foi commitado e nenhuma branch foi criada ou renomeada.

A busca de bugs foi feita à mão, lendo o diff da feature. A skill `/code-review` lê o diff inteiro contra `main`, que
aqui soma cinco features, e por isso não foi usada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/exercise-questions-and-vice-shadows`, a partir de `main`; passa no regex |
| Por quê | a branch carrega cinco features de camadas diferentes, então o `project` fica de fora. Substitui `feat/health-baseline-practice-days-and-treadmill`, proposto na revisão anterior. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Onde | Problema | Ação |
|------|----------|------|
| `src/i18n/pt-BR.ts:1505` e `src/i18n/en.ts:1500` (`shadows.how.*`) | "Cada dia sem fumar a enfraquece" promete que qualquer dia conta. O streak conta só as ocorrências agendadas, e cinco das sete quests de vício começam em 3 por semana (`no_porn`, `no_smoking`, `gaming_limit`, `balanced_meal`, `no_alcohol`); `focus_block` é só em dia útil. Quem passa um sábado sem fumar fora do plano não vê a sombra mudar | Corrigido: "Cada dia agendado sem fumar a enfraquece" / "Every scheduled day without smoking weakens it", nas cinco frases de abstinência e limite. As de junk food e procrastinação já diziam "cada dia cumprido" |
| `src/engine/xp/shadow.ts:67` | `viceShadow` só devolvia `null` para quest graduada. Quest removida (ou `finished`) ainda mostrava a sombra na tela da quest, com "Mais N seguidas para enfraquecê-la", mesmo sem ocorrência futura que possa mudar isso. A tela abre para quest removida pelo histórico ou por um dia passado | Corrigido por decisão do orquestrador: só quest `active` ou `paused` tem sombra. Ver "Decisões tomadas" |

### 🟢 Sugestão / nit

- `src/features/review/ReviewQuestCard.tsx:122`: o estilo `weaker` é igual ao `raised` (`colors.success`). Dava para
  reaproveitar o mesmo, mas são dois significados diferentes no card; ficou como está.
- `src/features/today/TodayNotices.tsx:52`: o componente chama `viceOfQuest` do motor direto. É uma busca pura em
  `QUEST_BY_VICE`, e o componente já importa constantes do motor; mover para o `useTodayQuests` seria mais fiel ao
  "hook por caso de uso", sem ganho prático agora.
- `src/ui/components/Scene.tsx:104`: o JSDoc do `SceneThumb` ainda diz "quest scene", e agora ele recebe arte quadrada
  também. Não muda nada no uso.

### ✅ OK

- **Refactor do streak**: `questStreak` passou a ser `lastStreak(questStreakSteps(...))`. Lendo os dois laços, o valor
  final é o mesmo: a ocorrência de hoje sem conclusão não altera o streak nem gera passo, e sem passo o resultado é
  0, como antes. Os dois chamadores (`src/engine/progression/board.ts:84`, `src/engine/insight/quest.ts:137`)
  recebem o mesmo número. O diff de `xp.test.ts` e `questionnaire.test.ts` só acrescenta linhas.
- **Motor puro**: `shadow.ts` não lê relógio nem I/O; recebe `today` e `lastDay`. Os limites 7 e 21 e o "volta um
  estágio" estão em `SHADOW_STAGE_STARTS` e `SHADOW_STAGES_BACK_ON_RESET`, com origem no `PRODUCT-SPEC.md` § XP ›
  Streaks › Sombra do vício. Cada regra VS-R1 a VS-R12 tem teste com o nome dela.
- **`answeredVices` contra `deriveSignals`**: escolhe D1 quando A2 tem `discipline` e V1 sem `none` nos outros casos,
  a mesma lógica de `deriveSignals`. A Hoje e a tela da quest usam a versão tolerante; a revisão usa
  `signals.vices`, como já fazia.
- **Hoje lendo respostas**: uma consulta a mais (`SELECT ... LIMIT 1` em `answers`), dentro do `Promise.all` que já
  existia. Erro de leitura ou de formato vira lista vazia (`loadAnsweredVices.ts:10`), sem derrubar a Hoje nem a
  tela da quest. A sombra é só visual, então engolir o erro aqui é coerente com o `PRODUCT-SPEC.md`.
- **`SceneThumb` com `aspectRatio`**: os outros usos (`ChainCard.tsx:65`, `DecisionSheet.tsx:88`, os avisos de dia
  difícil e de fase em `TodayNotices.tsx`) não passam a prop; o `SceneImage` cai no padrão `QUEST_SCENE_ASPECT_RATIO`.
  O resgate de quest comum devolve `aspectRatio` indefinido e fica igual.
- **Artes**: as 16 são `RIFF/WEBP` (VP8), 612 × 612, idênticas às de `docs/design/scenes/rpg/` (`cmp` sem diferença),
  fora do `.gitignore`. A maior tem 97 664 B, abaixo do teto de 100 000 B (`MAX_VICE_ART_BYTES`, o mesmo de quests e
  extras). O registro `VICE_ART` entrou nos dois testes de pasta (`scenes.test.ts`, `sceneImports.test.ts`), que
  reprovam arquivo sem entrada e entrada sem arquivo.
- **Tokens**: nenhum hex novo. `SHADOW_ART_SIZE`, `SHADOW_FALLBACK_OPACITY` e `SQUARE_ART_ASPECT_RATIO` estão em
  `tokens.ts`; a cor da linha da revisão é `colors.success`.
- **i18n**: chaves novas em pt-BR e en. O nome da sombra funciona como sujeito nos dois idiomas ("A sombra do álcool
  enfraqueceu.", "The alcohol shadow weakened.", "A sombra das redes voltou a crescer."). No card, o
  `SectionLabel` põe o nome em caixa alta, então a minúscula não aparece. "seguida/seguidas" segue o rótulo de streak
  que o app já usa.
- **a11y**: a arte fica escondida do leitor de tela pelo `SceneThumb`; o card e a linha da revisão são só texto. A
  linha verde da revisão diz em palavras se a sombra enfraqueceu ou cresceu, então a cor não carrega a informação
  sozinha.
- **Comentários**: o único comentário novo (`viceArt.ts`, import estático por causa do Metro) é restrição externa e
  não cita o fluxo.
- **Spec**: os cinco itens do corte mínimo de `specs/vice-shadows.md` estão implementados.

### Desvios do handoff

| # | Desvio | Veredito |
|---|--------|----------|
| 1 | `lastStreak(steps)` em vez de `.at(-1)` | Aceito. Não sai pelo `xp/index.ts`; `shadow.ts` importa direto de `streaks.ts` |
| 2 | `rescueArt` com `extras` opcional; foco central na recaída | Aceito. O parâmetro só existe para o teste do caminho sem a arte |
| 3 | Sem `shadows.label` | Aceito. O rótulo é o próprio nome da sombra |
| 4 | `shadowLine: ShadowLine \| null` | Aceito. A cor depende da direção |
| 5 | A linha da sombra aparece também quando a pessoa troca, pausa ou remove a quest na revisão | Aceito. A linha conta o que aconteceu na semana que fechou, e a decisão vale para a semana seguinte. Na revisão, a quest que entra em decisão quase sempre teve faltas, e "A sombra do álcool voltou a crescer" ajuda a decidir; quem vai remover uma quest cuja sombra enfraqueceu também merece saber disso antes de confirmar. Esconder a linha conforme a escolha faria ela piscar enquanto a pessoa troca de opção. Confirmado no código: `useReviewResult.ts` filtra só as graduações (`visibleShadowChanges`) |
| 6 | Teste `shadowText.test.ts` fora do plano | Aceito. Confere as frases montadas com os dicionários reais |

## Correções aplicadas

- `src/engine/xp/shadow.ts` (`viceShadow`): devolve `null` para qualquer status fora de `active` e `paused`, o que
  inclui `removed` e `finished` além de `graduated`. Teste novo em `viceShadow.test.ts`: "VS-R3: quest removida ou
  encerrada não tem sombra; pausada mantém a sombra".

- `src/i18n/pt-BR.ts`, `src/i18n/en.ts`: `shadows.how` de redes, pornografia, cigarro, games e álcool passam a falar
  em dia agendado.
- `AGENTS.md` (§ Design system, item "Ilustrações"): cita o registro `VICE_ART` em `viceArt.ts`, ao lado do
  `scenes.ts`.
- `docs/PENDING.md`: dois itens novos no "Aberto" (ligar as 6 sombras que faltam e conferir no iPhone a sombra da
  pornografia). O primeiro aponta para o item "Gerar a fila de refação", que já existia com origem `vice-shadows` e
  cobre a geração das 6 imagens (itens 1 e 2 do prompt mestre 3), sem repetir o passo de geração.

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `questStreak` (agora sobre `questStreakSteps`) | `progression/board.ts`, `insight/quest.ts`; mesmo resultado |
| `SceneThumb` (`aspectRatio` opcional) | `ChainCard`, `DecisionSheet`, `TodayNotices` (4 avisos), `ViceShadowCard`; só o resgate de vício e a sombra passam a prop |
| `TodayData.vices` | `app/(tabs)/today.tsx` → `TodayNotices` |
| `QuestDetailData.shadow` | `app/quest/[questId]/index.tsx` (`QuestDay`) |
| `LoadedReview.shadowChanges` | `loadReviewInput.ts` (produz), `useReviewResult.ts` (consome); nenhum outro leitor do store |
| `ReviewQuestCardProps.shadowLine` (obrigatória) | só `app/review/result.tsx` |
| `src/engine/types.ts` | só tipos novos no fim do arquivo; nada existente mudou |

## Verificar no `/test`

- F1 a F8 do plano (seção 8), em 390 × 844 e 375 × 667, pt-BR e en. Nada foi percorrido até aqui.
- Card da sombra no iPhone SE (375 × 667): a arte ocupa 112 pt e sobram cerca de 190 pt para o texto. Repro: marcar
  "Álcool" no questionário, abrir a quest "Sem álcool" e conferir que "Cada dia agendado sem beber a enfraquece." e
  "Mais 7 seguidas para enfraquecê-la" quebram sem corte, nos dois idiomas.
- Erro ao ler as respostas (sem teste). Repro: corromper o `payload` da última linha de `answers` no banco do
  navegador (OPFS) e abrir a Hoje e a tela da quest de vício. Esperado: nenhuma sombra, nenhuma tela de erro, o resgate
  com a arte comum.
- Linha da revisão (desvio 5): numa semana em que a sombra mudou de estágio, abrir a decisão da quest de vício,
  escolher trocar, depois remover, depois manter, e conferir que a linha continua no card sem piscar; em verde quando
  enfraquece, em cinza quando cresce.
- Aviso de resgate de quest de vício: `vice_relapse` inteira na miniatura de 56 pt, sem o corte de 3:2.
- Quest de vício removida: depois de remover "Sem álcool" numa revisão, abrir a tela dela pelo histórico (Insight →
  quest) e conferir que a seção da sombra não aparece. Pausar outra quest de vício e conferir que a tela dela continua
  com a sombra, no estágio em que parou.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `loadAnsweredVices` devolvendo `[]` quando a leitura lança | Aberta. A função é um `try/catch` de 4 linhas; o `/test` mede no navegador |
| `viceShadow` com quest `paused`, `removed` ou `finished` | Fechada aqui: "VS-R3: quest removida ou encerrada não tem sombra; pausada mantém a sombra" |
| Casos de referência `life-reset-run-1/2` | Fora de escopo: a sombra é só visual e não mexe em plano nem XP |

## Decisões tomadas

**Sombra só para quest ativa ou pausada (decisão do orquestrador, regra provisória).** A tela de uma quest removida
não pode dizer "Mais N seguidas…" de algo que a pessoa não consegue mais fazer. O `PRODUCT-SPEC.md` § XP › Streaks ›
Sombra do vício só fala em graduação ("Quando a quest gradua, a sombra some"), então a regra para `removed` e
`finished` é provisória até a seção ganhar a frase. A pausada mantém a sombra porque pode voltar ao plano; o streak
para onde estava, já que a semana seguinte não agenda a quest. Alternativa descartada: manter a sombra em qualquer
status menos `graduated`, como estava.

Na revisão, `shadowChanges` e `visibleShadowChanges` ficam como estão. `removed` e `finished` só são gravados pela
própria revisão (`progression/review.ts:241` e `:341`), com data no último dia da semana revisada. Na semana que fechou,
a quest ainda estava ativa, e a linha conta o que aconteceu nela (desvio 5). A regra nova vale para a tela da quest,
que fala do que vem pela frente; salva a revisão, a quest removida some dela. Quem já tinha saído do plano em revisão
anterior não entra na conta, porque `shadowChanges` já pula quest que não está `active` ao carregar.

## Decisões em aberto

1. **Nome da branch** para o conjunto das cinco features (seção Branch).
2. VS-Q1 a VS-Q5 do plano continuam abertas, com as recomendações adotadas.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | Checked 483 files, no fixes applied |
| `pnpm typecheck` | sem erro |
| `pnpm exec vitest run src/engine/__tests__/viceShadow.test.ts src/engine/__tests__/xp.test.ts` | 2 arquivos, 82 testes passando (26 + 56) |
| `pnpm test` | suíte inteira não rodada aqui (é do `/test`). O handoff mediu 90 arquivos e 2194 testes; fora do motor, esta revisão mudou só texto de `shadows.how`, que nenhum teste confere palavra a palavra |

## Plano de commits

Só desta feature, na ordem. Cada commit passa nos gates sozinho: o motor não depende de nada novo; as artes entram
antes do registro que as importa; o i18n entra antes do app porque o `t` é tipado pelas chaves.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `feat(engine): read the marked vices from the answers` | `src/engine/questionnaire/signals.ts`, `src/engine/__tests__/questionnaire.test.ts` |
| 2 | `feat(engine): vice shadow stage from the quest streak` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/xp/streaks.ts`, `src/engine/xp/shadow.ts`, `src/engine/xp/index.ts`, `src/engine/__tests__/viceShadow.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 3 | `feat(ui): square art in SceneThumb and vice shadow tokens` | `src/ui/components/Scene.tsx`, `src/ui/tokens.ts` |
| 4 | `feat(assets): vice shadow art` | `assets/illustrations/vices/` (16 `.webp`), `assets/README.md` |
| 5 | `feat(i18n): vice shadow texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 6 | `feat(app): vice shadow art registry with fallback` | `src/features/illustrations/viceArt.ts`, `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/illustrations/__tests__/sceneImports.test.ts` |
| 7 | `feat(app): vice shadow section on the quest screen` | `src/features/shadows/loadAnsweredVices.ts`, `src/features/shadows/useShadowText.ts`, `src/features/shadows/ViceShadowCard.tsx`, `src/features/shadows/__tests__/shadowText.test.ts`, `src/features/quest/useQuestDetail.ts`, `app/quest/[questId]/index.tsx` |
| 8 | `feat(app): relapse shadow in the rescue notice` | `src/features/today/useTodayQuests.ts`, `src/features/today/TodayNotices.tsx`, `app/(tabs)/today.tsx` |
| 9 | `feat(app): vice shadow line in the weekly review` | `src/state/review.ts`, `src/features/review/loadReviewInput.ts`, `src/features/review/useReviewResult.ts`, `src/features/review/ReviewQuestCard.tsx`, `app/review/result.tsx` |
| 10 | `docs(claude): vice shadow art in the design system guide` | `AGENTS.md` |
| 11 | `docs(docs): vice shadows in the screens map and pending items` | `docs/SCREENS.md`, `docs/PENDING.md` |
| 12 | `docs(features): vice-shadows` | `docs/features/vice-shadows/` |

O artefato de `docs/features/vice-shadows/` não tem token, senha nem dado de saúde real.

Título de PR sugerido (para as cinco features): `feat(engine): honest health baseline, practice weekdays, a home
treadmill quest and vice shadows`. Substitui o da revisão anterior.

Commits realizados:

