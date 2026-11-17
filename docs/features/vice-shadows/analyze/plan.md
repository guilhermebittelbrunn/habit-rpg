# Plano: Sombras dos vícios (`vice-shadows`)

Spec de origem: [`specs/vice-shadows.md`](../../../../specs/vice-shadows.md) (approved, F8). Base de código: o
working tree da branch `guilhermebittelbrunn/cycle-command-v3`, com `health-no-simulated-data`,
`exercise-baseline`, `weekly-availability` e `exercise-modality-treadmill` (fatia 1) já empilhadas e sem commit.
Snapshot anterior: `after-exercise-modality-treadmill`.

Plano escrito numa rodada autônoma do `/cycle`. As decisões tomadas sem perguntar estão na seção 1.4, com a
alternativa descartada; o que depende do usuário está em "Perguntas em aberto".

---

# Etapa 1: Análise

## 1. Contexto

### 1.1 Resumo

Cada quest ligada a um vício marcado em D1 ou V1 ganha uma sombra com três estágios, calculados pelo motor a
partir do streak da quest. A tela da quest mostra a sombra e quantas vezes seguidas faltam para o próximo estágio,
o aviso de resgate dessas quests usa a arte da recaída e a revisão semanal ganha uma linha quando a sombra muda de
estágio.

### 1.2 Objetivos

- Motor: estágio da sombra pelo streak (forte 0 a 6, enfraquecida 7 a 20, quase vencida 21 em diante), some quando
  a quest gradua, volta um estágio quando o streak zera. Puro, sem `Date.now()`, com constantes nomeadas e teste.
- Assets: as 16 artes que existem em `docs/design/scenes/rpg/vice_*.webp` entram em
  `assets/illustrations/vices/`, ligadas num registro novo. As 6 que faltam ficam em `null` no registro.
- `QuestDetail`: seção da sombra (arte, nome, estágio, quanto falta).
- `TodayStates`: o aviso de resgate de uma quest de vício mostra `vice_relapse`.
- `WeeklyReview`: linha no card da quest cuja sombra mudou de estágio na semana revisada.
- Fallback: sem a arte de um estágio, a do estágio anterior com opacidade menor.

### 1.3 Fora de escopo

Copiado da spec, sem mudança:

- a sombra no card da Hoje;
- animação de "golpe" ao concluir a quest;
- sombras para quests que não são de vício.

Também fora desta fatia:

- linha de "a sombra sumiu" na revisão quando a quest gradua (o card da graduação já ocupa esse lugar; ver VS-D6);
- sombra no Insight, no Perfil e no histórico da quest (`QuestHistory`);
- notificação de resgate com texto da sombra (a notificação não tem imagem; `notifications.rescue` fica como está);
- geração das 6 artes que faltam (pendência manual que já existe no `docs/PENDING.md`).

### 1.4 Decisões adotadas sem perguntar

| ID | Decisão | Alternativa descartada | Por quê |
|----|---------|------------------------|---------|
| VS-D1 | "Quest de vício" = a quest de `QUEST_BY_VICE` (`constants.ts:246`) cujo vício foi marcado em D1 ou V1 das respostas mais recentes | Qualquer quest presente nos valores de `QUEST_BY_VICE`, sem olhar as respostas | O `PRODUCT-SPEC.md` (§ XP › Streaks › Sombra do vício) diz "cada quest ligada a um vício de D1 ou V1". `social_media` é base universal (`select.ts:79`) e entraria para todo mundo; `balanced_meal` e `focus_block` também chegam pelo foco e pelas áreas, sem vício nenhum |
| VS-D2 | "O streak zera" = o streak passa de maior que 0 para 0. Uma falta com o streak já em 0 não volta outro estágio | Cada falta que deixa o streak em 0 volta um estágio | É a leitura literal da regra, e a que mexe menos no que aparece. Pergunta VS-Q1 |
| VS-D3 | O estágio é recalculado do histórico de conclusões (memória = o "piso" deixado pela última zerada), sem coluna nem migration | Gravar o estágio por quest no banco | O motor já percorre as ocorrências da quest para o streak (`streaks.ts:45`). Recalcular é puro, determinístico e não exige backup nem mudança no export |
| VS-D4 | O estágio da semana anterior, na revisão, vem do mesmo percurso: o estágio na última ocorrência antes do início da semana revisada contra o estágio na última ocorrência até o último dia dela | Guardar o estágio em `weekly_reviews` | Mesmo motivo da VS-D3; a revisão já carrega o programa inteiro (`loadReviewInput.ts`) |
| VS-D5 | Respostas que falham ao carregar deixam a lista de vícios vazia (nenhuma sombra), em vez de derrubar a Hoje ou a tela da quest | Propagar o erro para a tela | A sombra "é só visual; não muda XP nem plano" (`PRODUCT-SPEC.md` § XP › Streaks). Mesmo padrão da leitura de sono em `loadReviewInput.ts:13` |
| VS-D6 | Quest que gradua nesta revisão não ganha linha de sombra | Linha "a sombra sumiu" | "Quando a quest gradua, a sombra some" (`PRODUCT-SPEC.md`); o card já mostra a graduação em dourado. Menor raio |
| VS-D7 | O streak, e com ele a sombra, continua por programa: no ciclo seguinte a sombra recomeça forte | Somar o histórico dos ciclos anteriores | É como `questStreak` funciona hoje (um `ProgramInfo` por chamada). Pergunta VS-Q2 |
| VS-D8 | Opacidade do fallback: 0,7 no enfraquecido e 0,45 no quase vencido, como tokens provisórios | Opacidade única | A spec pede "opacidade menor" sem número; dois valores deixam o quase vencido mais apagado que o enfraquecido mesmo quando os dois usam a arte forte (junk food, álcool e procrastinação). Valor visual, não regra do motor |
| VS-D9 | Artes copiadas sem recompressão para `assets/illustrations/vices/`, com o nome do arquivo de origem (`vice_<vício>_<estágio>.webp`, `vice_relapse.webp`) | Pasta `extras/` ou nomes sem o prefixo `vice_` | As 16 estão abaixo de 100 000 B (maior: `vice_junk_food_strong`, 97 664 B). Mesmo procedimento das features `art-today-states` (ATS-D1) e `art-milestones` (AM-D8). Pasta própria evita inflar `EXTRA_ART_NAMES`; nome igual ao de origem permite conferir com `cmp` |
| VS-D10 | A seção da sombra na tela da quest segue o padrão "card com miniatura à esquerda" do `Notice`, sem artboard | Esperar o artboard | `docs/SCREENS.md` (Telas e variações propostas em 2026-11-16) manda seguir os padrões da página até o artboard existir |

### 1.5 Corte mínimo

O usuário abre a quest "Sem álcool" no iPhone no dia seguinte e vê a sombra forte com "Mais 7 seguidas para
enfraquecê-la". Depois de 7 dias cumpridos, vê a sombra enfraquecida; com duas faltas, o aviso de resgate na Hoje
mostra a sombra da recaída. Tudo o que está em 1.2 cabe nessa fatia; nada fica para depois além do que está em 1.3.

### 1.6 Camadas impactadas

| Camada | Impacto |
|--------|---------|
| `engine` | `xp/shadow.ts` novo (estágio, piso, mudanças na semana); `questStreakSteps` extraído de `questStreak`; `answeredVices` em `questionnaire/signals.ts`; tipos e constantes |
| `data` | Nenhuma mudança. Os hooks usam `AnswersRepository.getLatest()`, que já existe |
| `health` | N/A |
| `ui` | `SceneThumb` aceita `aspectRatio` (repassa ao `SceneImage`, que já aceita); tokens `SHADOW_ART_SIZE` e `SHADOW_FALLBACK_OPACITY` |
| `app`/`features` | Registro `VICE_ART` e resolução da arte com fallback; `ViceShadowCard`; vícios carregados na Hoje e na tela da quest; mudanças de estágio no carregamento da revisão; linha no `ReviewQuestCard` |
| `i18n` | `shadows.*` (nomes, estágios, progresso, como enfraquecer) e `review.shadow.*`, em pt-BR e en |
| `assets` | 16 artes em `assets/illustrations/vices/`; linha nova no `assets/README.md` |
| `docs` | `docs/SCREENS.md`: as três telas citam a sombra |

### 1.7 Expo Go

Roda no Expo Go. Nenhuma dependência nova: imagens estáticas por `import` (o Metro empacota, `scenes.ts:105`),
`Image` do React Native e `react-native-svg` já presente.

### 1.8 Dependências entre features

- `illustrations`, `art-today-states` (aviso de resgate com `rescue`), `quest-detail`, `weekly-review` e
  `review-polish`: todas com `STATE.md` em `done` no repositório. Deixaram `scenes.ts`, `TodayNotices`,
  `ReviewQuestCard`, a tela `quest/[questId]` e os testes de registro de imagem que esta feature estende.
- `rules-engine-progression-xp`: `questStreak` e `rescueStartsOn` (`xp/streaks.ts`, `progression/rescue.ts`).
- Features empilhadas desta noite: nenhuma toca streak, resgate, revisão nem `scenes.ts`. `constants.ts`,
  `types.ts` e os dicionários são compartilhados; as adições vão em blocos novos, sem editar linhas delas.

### 1.9 Fontes

- `specs/vice-shadows.md`.
- `docs/PRODUCT-SPEC.md` § Questionário (D1, V1), § Montagem do plano passo 5, § Progressão semanal › Resgate,
  § XP › Streaks (streak por quest e Sombra do vício), § Ilustrações.
- `docs/KNOWLEDGE-BASE.md` KB-6 (falta isolada não zera o streak), KB-7 (resgate após 2 faltas), KB-12 (o
  substituto é o que vira hábito; motivo do texto de junk food e procrastinação).
- `AGENTS.md`, `docs/SCREENS.md` (linhas `QuestDetail`, `TodayStates`, `WeeklyReview` e a tabela de variações sem
  artboard), `docs/design/README.md`, `assets/README.md`, `docs/design/art-prompts.md` (fila RPG de 2026-11-16).
- Artboards lidos para o padrão: `QuestDetail.dc.html`, `TodayStates.dc.html`, `WeeklyReview.dc.html`. Nenhum
  desenha a sombra.

Referências não lidas: nenhuma. A spec não cita print do app de referência.

---

## 2. Dados (SQLite)

N/A para schema. Nenhuma tabela, coluna ou migration nova (VS-D3).

### 2.3 Dados existentes

| Campo exigido | Origem real |
|---------------|-------------|
| Vícios marcados (D1/V1) | `answers.payload` pela `AnswersRepository.getLatest()` (`AnswersRepository.ts`), já atualizado para a versão corrente pelo mapper (`answersMapper.ts`, `upgradeAnswers`) |
| Streak da quest e histórico de faltas | `completions` + `plan_weeks` pelo `loadProgramState` (`src/features/today/loadProgramState.ts`) |
| Graduação | `quest_states.status = 'graduated'` (`ProgramQuest.status`) |
| Estágio da semana anterior | Recalculado (VS-D4) |

Programa em andamento: preservado. O estágio aparece já calculado na primeira abertura, a partir do histórico.
Export (F7): não muda; `schemaVersion` fica.

---

## 3. Contrato: tipos do motor

Em `src/engine/types.ts`:

```ts
export const SHADOW_STAGES = ["strong", "weak", "fading"] as const;
export type ShadowStage = (typeof SHADOW_STAGES)[number];

/** The shadow of a quest tied to a vice marked in D1 or V1. */
export interface ViceShadow {
  questId: QuestId;
  vice: Vice;
  stage: ShadowStage;
  streak: number;
  /** Occurrences in a row still needed for the next stage; null at the last stage. */
  toNextStage: number | null;
}

/** A shadow that changed stage during a reviewed week. */
export interface ShadowChange {
  questId: QuestId;
  vice: Vice;
  from: ShadowStage;
  to: ShadowStage;
}
```

Em `src/engine/xp/streaks.ts`:

```ts
export interface StreakStep {
  date: LocalDate;
  /** Streak right after this occurrence. */
  streak: number;
}
/** One step per occurrence up to `today`; today's occurrence still undone is left out. */
export function questStreakSteps(input: QuestStreakInput): StreakStep[];
export function questStreak(input: QuestStreakInput): number; // = último step, ou 0
```

Em `src/engine/xp/shadow.ts` (novo):

```ts
export function viceOfQuest(questId: QuestId, vices: readonly Vice[]): Vice | null;
export function shadowStageFor(streak: number): ShadowStage;

export interface ViceShadowInput {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  quest: ProgramQuest;
  completions: readonly CompletionRecord[];
  vices: readonly Vice[];
  today: LocalDate;
}
export function viceShadow(input: ViceShadowInput): ViceShadow | null;

export interface ShadowChangesInput {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  quests: readonly ProgramQuest[];
  completions: readonly CompletionRecord[];
  vices: readonly Vice[];
  /** The reviewed week. */
  week: WeekPlan;
  lastDay: LocalDate;
}
export function shadowChanges(input: ShadowChangesInput): ShadowChange[];

/** Drops the changes of quests that graduate in the review: their shadow is gone. */
export function visibleShadowChanges(
  changes: readonly ShadowChange[],
  result: WeekReviewResult,
): ShadowChange[];
```

Em `src/engine/questionnaire/signals.ts`:

```ts
/** Vices marked in D1 or V1, without validating the rest; empty when A2 is missing. */
export function answeredVices(answers: Answers): Vice[];
```

Exportados por `src/engine/xp/index.ts` e `src/engine/questionnaire/index.ts`.

Quem quebra: ninguém. `questStreak` mantém assinatura e resultado; `QuestStreakInput` não muda. Os tipos novos são
só adições. `EngineError` novo: nenhum (entradas inválidas reaproveitam `validateProgram` e `validateLocalDate`,
como `questStreak`).

---

## 4. Motor

### 4.1 Regras

| ID | Regra | Origem | Constante | Teste (`src/engine/__tests__/viceShadow.test.ts`) |
|----|-------|--------|-----------|-----------------------------------------------|
| VS-R1 | Estágio pelo streak: forte de 0 a 6, enfraquecida de 7 a 20, quase vencida de 21 em diante | `PRODUCT-SPEC.md` § XP › Streaks › Sombra do vício; spec "Perguntas em aberto" (decidido em 2026-11-16) | `SHADOW_STAGE_STARTS = { strong: 0, weak: 7, fading: 21 }` | "VS-R1: forte de 0 a 6, enfraquecida de 7 a 20, quase vencida a partir de 21" (limites 0, 6, 7, 20, 21, 40) |
| VS-R2 | Só tem sombra a quest de `QUEST_BY_VICE` cujo vício foi marcado em D1 ou V1; com dois vícios na mesma quest, vale o primeiro marcado | `PRODUCT-SPEC.md` § XP › Streaks ("ligada a um vício de D1 ou V1"); `constants.ts:246`; VS-D1 | `QUEST_BY_VICE` (existe) | "VS-R2: redes sem o vício marcado não tem sombra"; "VS-R2: refeição equilibrada com junk food marcada tem a sombra da junk food"; "VS-R2: quest fora de QUEST_BY_VICE não tem sombra" |
| VS-R3 | A sombra some quando a quest gradua | `PRODUCT-SPEC.md` § XP › Streaks | — | "VS-R3: quest graduada não tem sombra" |
| VS-R4 | Quando o streak zera (passa de >0 para 0), a sombra volta um estágio a partir do estágio em que estava, e esse estágio vira o piso até a próxima zerada | `PRODUCT-SPEC.md` § XP › Streaks; spec; VS-D2 | `SHADOW_STAGES_BACK_ON_RESET = 1` | "VS-R4: quase vencida volta a enfraquecida quando o streak zera"; "VS-R4: enfraquecida volta a forte"; "VS-R4: forte continua forte"; "VS-R4: falta com o streak já em 0 não volta outro estágio" |
| VS-R5 | Depois de voltar, o estágio é o maior entre o piso e o estágio do streak atual | Consequência de VS-R1 + VS-R4 | — | "VS-R5: com piso enfraquecida e streak 3, continua enfraquecida"; "VS-R5: com piso enfraquecida e streak 21, quase vencida" |
| VS-R6 | Falta perdoada (uma falta depois de 3 seguidas) não mexe na sombra, porque não zera o streak | KB-6; `STREAK_FORGIVE_AFTER` (`constants.ts:388`) | `STREAK_FORGIVE_AFTER` (existe) | "VS-R6: falta isolada depois de 7 seguidas mantém a enfraquecida" |
| VS-R7 | A ocorrência de hoje ainda não feita não conta como falta | Comportamento de `questStreak` (`streaks.ts:53`) | — | "VS-R7: hoje sem conclusão não volta a sombra" |
| VS-R8 | Quanto falta: início do próximo estágio menos o streak; `null` no quase vencido | Spec, corte mínimo ("quantas ocorrências faltam para o próximo") | `SHADOW_STAGE_STARTS` | "VS-R8: streak 3 na forte faltam 4"; "VS-R8: piso enfraquecida e streak 3 faltam 18"; "VS-R8: quase vencida não tem próximo" |
| VS-R9 | Mudança na semana: estágio na última ocorrência antes do início da semana revisada contra o estágio na última ocorrência até o último dia; só quests ativas na semana e com sombra; sem ocorrência antes, o estágio de partida é forte | Spec ("Na revisão semanal… mudou de estágio"); VS-D4 | — | "VS-R9: 7 seguidas na semana 1 dão forte → enfraquecida"; "VS-R9: duas faltas no fim da semana dão quase vencida → enfraquecida"; "VS-R9: sem mudança, sem linha"; "VS-R9: a última ocorrência da semana conta como falta mesmo sem conclusão" |
| VS-R10 | Quest que gradua na revisão não mostra a mudança | `PRODUCT-SPEC.md` § XP › Streaks; VS-D6 | — | "VS-R10: graduação esconde a mudança de estágio" |
| VS-R11 | Vícios marcados: D1 quando A2 tem `discipline`; senão V1 sem "nenhum"; sem A2, lista vazia | `PRODUCT-SPEC.md` § Questionário; `signals.ts:35` | — | `questionnaire.test.ts`: "answeredVices lê D1 com disciplina, V1 sem ela e devolve vazio sem A2" |
| VS-R12 | `questStreak` continua igual depois da extração de `questStreakSteps` | Regra existente (`streaks.ts:45`) | — | os testes atuais de `xp.test.ts:393` e `:428` passam sem mudança; teste novo "questStreakSteps devolve o streak depois de cada ocorrência" |

Nenhuma regra sem origem. Os números 0, 7 e 21 e o "volta um estágio" vêm do `PRODUCT-SPEC.md`. Os valores de
opacidade (VS-D8) e o tamanho da arte são visuais, ficam em `tokens.ts` e não são regra do motor.

### 4.2 Pureza e determinismo

- `viceShadow` e `shadowChanges` recebem `today`/`lastDay` por parâmetro. Nenhum `Date.now()`.
- O piso é calculado percorrendo os `StreakStep` em ordem de data (`questOccurrences` já devolve em ordem crescente,
  `rescue.ts:8`).
- `shadowChanges` chama `questStreakSteps` com `today = addDays(lastDay, 1)` e filtra os passos até `lastDay`.
  Assim a ocorrência do último dia da semana conta como falta quando ficou sem conclusão (a revisão só abre com a
  semana fechada, `pending.ts:37`), sem depender do relógio real.
- Empate em VS-R2: dois vícios mapeados para a mesma quest não existem hoje (o mapa é um para um); mesmo assim vale
  a ordem das respostas, a mesma do planner (`select.ts:89`).

Pseudocódigo do estágio:

```ts
function stageAfter(steps: readonly StreakStep[]): ShadowStage {
  let floor = 0;
  let stage = 0;
  let previous = 0;
  for (const { streak } of steps) {
    if (previous > 0 && streak === 0) floor = Math.max(0, stage - SHADOW_STAGES_BACK_ON_RESET);
    stage = Math.max(stageIndexFor(streak), floor);
    previous = streak;
  }
  return SHADOW_STAGES[stage];
}
```

### 4.3 Catálogo

N/A. Nenhuma quest muda.

### 4.4 Erros

N/A. Nenhum código novo.

### 4.5 Casos de referência

Não existem arquivos `life-reset-run-1/2` em `src/engine/__tests__/fixtures/` (só `builders.ts`). A sombra é só
visual e não mexe em plano, XP nem atributos, então nenhum caso de referência muda. Os testes novos usam
`programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder`, `weekPlanBuilder` e `answersBuilder`.

---

## 5. Telas

### 5.1 Rotas

Nenhuma rota nova. Mudam `app/quest/[questId]/index.tsx` (seção nova), `app/(tabs)/today.tsx` (passa os vícios ao
`TodayNotices`) e `app/review/result.tsx` (passa a mudança ao card).

### 5.2 Dados na tela

| Caso de uso | Hook | O que muda |
|-------------|------|-----------|
| Vícios marcados | `src/features/shadows/loadAnsweredVices.ts` (novo) | `AnswersRepository.getLatest()` → `answeredVices`; sem respostas ou com erro, `[]` (VS-D5) |
| Hoje | `useTodayQuests` | `TodayData.vices: readonly Vice[]`, lido no `Promise.all` de `loadDay` |
| Tela da quest | `useQuestDetail` | `QuestDetailData.shadow: ViceShadow \| null`, de `viceShadow({ program, weeks, quest, completions, vices, today })` |
| Revisão | `loadReviewInput` + `useReviewResult` | `LoadedReview.shadowChanges` calculado no carregamento (precisa de `loaded.weeks`, que não vai no `input` da revisão); `useReviewResult` expõe `shadowChange(questId)` já filtrado por `visibleShadowChanges` com o `result` ao vivo |

Sem escrita nova; nada de transação nem atualização otimista. A sombra se atualiza quando a tela ganha foco de novo
(`useFocusEffect`, como hoje).

### 5.3 Componentes e estados

Mapa por bloco (sem artboard da sombra; padrão do `docs/SCREENS.md` "hero com cena" e do `Notice`):

| Bloco | Atende | Falta |
|-------|--------|-------|
| `QuestDetail` › seção da sombra | `Card` + `SectionLabel` (rótulo), `SceneThumb` (arte quadrada) | `ViceShadowCard` (feature) e o `aspectRatio` no `SceneThumb` |
| `TodayStates` › aviso de resgate | `Notice` + `SceneThumb` (`TodayNotices.tsx:46`) | Arte `vice_relapse` com `aspectRatio` 1 quando a quest é de vício |
| `WeeklyReview` › card da quest | `ReviewQuestCard` | Uma `AppText` a mais, depois do bloco de resultado (`ReviewQuestCard.tsx:68`) |

`ViceShadowCard` (`src/features/shadows/ViceShadowCard.tsx`):

```
┌ Card ───────────────────────────────────────────┐
│ SOMBRA DO ÁLCOOL            (SectionLabel)       │
│ ┌────────┐  Enfraquecida     (bodyStrong)        │
│ │  arte  │  Mais 14 seguidas para deixá-la       │
│ │ 112 pt │  quase vencida    (accent, label)     │
│ └────────┘  Cada dia sem beber a enfraquece.     │
│                              (small, muted)       │
└──────────────────────────────────────────────────┘
```

- A arte é decorativa (`SceneThumb` já esconde da acessibilidade); o texto carrega a informação.
- Fallback: `opacity` aplicada num `View` em volta do `SceneThumb`. Sem nenhuma arte (só possível se o registro
  inteiro do vício ficar `null`), a miniatura fica lisa como hoje.
- Posição na tela: entre o card da versão mínima e `RecentDays` (`index.tsx:222`), só no `QuestDay`. A tela de quest
  ausente no dia (`AbsentQuest`) não mostra a sombra.
- Estados: herdados da tela (carregando, erro, não encontrada). `shadow === null` → a seção não aparece.
- Toque repetido: N/A, a seção não tem ação.
- iPhone SE (375 pt): com margem de 16 e padding do card, sobra perto de 190 pt para o texto ao lado da arte de
  112 pt. O texto quebra em linhas; conferir no `/test`.

Direção visual: sem `brainstorming` nesta rodada. A seção reaproveita o vocabulário que já existe (card, rótulo
mono em caixa alta, miniatura com raio `sm`), porque o artboard ainda vai ser desenhado e um visual novo agora
seria refeito depois.

### 5.4 i18n e acessibilidade

Todo texto novo em pt-BR e en (árvore na Etapa 2). Os nomes de sombra vêm em minúscula e em forma de sujeito
("sombra do álcool") para caberem no meio da frase da revisão ("A sombra do álcool enfraqueceu."); no card, o
`SectionLabel` já põe em caixa alta. A frase "como enfraquecer" de junk food e procrastinação deixa claro que a
quest não é abstinência (risco da spec; KB-12).

---

## 6. Saúde, notificações e privacidade

- Saúde: N/A. Nada lido nem gravado.
- Notificações: N/A. O lembrete de resgate não muda.
- Privacidade: a arte e o estágio ficam no aparelho; nada sai.

---

## 7. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/viceShadow.test.ts` (novo) | VS-R1 a VS-R10, nomeados como na tabela 4.1 |
| Motor | `src/engine/__tests__/xp.test.ts` | `questStreakSteps`; os testes de `questStreak` sem mudança (VS-R12) |
| Motor | `src/engine/__tests__/questionnaire.test.ts` | `answeredVices` (VS-R11) |
| Feature | `src/features/illustrations/__tests__/scenes.test.ts` | Pasta `vices` em `FOLDERS` (nome, ligação, peso ≤ 100 000 B); registro com as 22 entradas (7 × 3 + recaída); `viceShadowArt`: arte própria com opacidade 1, fallback para o estágio anterior com `SHADOW_FALLBACK_OPACITY`, fallback que pula dois estágios (quase vencida → forte), sem arte → `source: null`; `rescueArt` usa a recaída só com vício |
| Feature | `src/features/illustrations/__tests__/sceneImports.test.ts` | `vices` em `REGISTRIES`: cada import aponta para o arquivo de mesmo nome |
| i18n | `src/i18n/__tests__/parity.test.ts` (existe) | Paridade das chaves novas |

Cenários de limite cobertos no motor: Dia 1 sem conclusão (forte, faltam 7), streak exatamente 7 e 21, quest
graduada, quest que começou no meio do programa (`startDate` depois do Dia 1), semana sem ocorrência antes,
ocorrência de hoje pendente.

---

## 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en. Relógio adiantado por init script, como na `art-today-states`.

| Fluxo | Como produzir | Esperado |
|-------|---------------|----------|
| F1 · Sombra forte no Dia 1 | Questionário com A2 sem `discipline` e V1 = álcool (ou A2 com `discipline` e D1 = álcool); abrir "Sem álcool" no Dia 1 | Seção "Sombra do álcool", "Forte", "Mais 7 seguidas para enfraquecê-la", arte `vice_alcohol_strong` nítida |
| F2 · Enfraquecida com fallback | Concluir "Sem álcool" do Dia 1 ao Dia 7 (relógio avançando; cada dia é hoje ou ontem) e abrir a quest no Dia 8 | "Enfraquecida", "Mais 14 seguidas…", arte forte com opacidade menor (o álcool não tem `_weak`) |
| F3 · Arte própria do estágio | Mesmo roteiro com V1 = cigarro e "Sem cigarro" | Enfraquecida com `vice_smoking_weak` em opacidade cheia |
| F4 · Resgate com recaída | Depois de F3, pular ou não concluir duas ocorrências seguidas; abrir a Hoje no dia seguinte | Aviso de resgate com a miniatura `vice_relapse` inteira (quadrada, sem corte de 3:2); a tela da quest mostra a sombra de volta a forte (enfraquecida → forte) e "Mais 7 seguidas" |
| F5 · Resgate de quest comum | Duas faltas numa quest que não é de vício | Aviso com a arte `rescue` de sempre |
| F6 · Revisão com mudança | Semana 1 com "Sem álcool" cumprida 7 de 7; abrir a revisão no Dia 8 | Card da quest com "A sombra do álcool enfraqueceu." |
| F7 · Redes sem vício | Questionário sem redes em D1/V1; abrir a quest "Redes sociais" | Nenhuma seção de sombra |
| F8 · Junk food | V1 = junk food; abrir "Refeição equilibrada" (se entrar no plano) | "Sombra da junk food" e a frase que explica que a refeição equilibrada enfraquece a sombra |

Quase vencida (21 seguidas) e graduação não valem o roteiro no navegador: ficam provadas no motor (VS-R1, VS-R3,
VS-R8) e no teste do fallback que pula dois estágios.

🔒 Só no iPhone: nitidez das artes 612 × 612 na tela retina; a arte da pornografia sem conteúdo sexual (risco da
spec); VoiceOver lendo só o texto da seção e do aviso, sem parar na imagem.

---

## 9. Critérios de aceite (rascunho para o `/test`)

- Sombra forte de 0 a 6, enfraquecida de 7 a 20, quase vencida de 21 em diante (VS-R1), com o número exato de
  "faltam" (VS-R8).
- Duas faltas seguidas depois de 7 conclusões: resgate com `vice_relapse` e sombra de volta a forte (VS-R4).
- Uma falta isolada depois de 7 seguidas: nenhum resgate, sombra continua enfraquecida (VS-R6).
- Quest graduada: nenhuma seção de sombra; revisão em que ela gradua sem linha de sombra (VS-R3, VS-R10).
- Quest de vício sem o vício marcado: sem sombra, resgate com a arte comum (VS-R2).
- Arte que falta: estágio anterior com opacidade menor, sem quadro vazio.
- pt-BR e en, iPhone e iPhone SE, sem texto cortado.
- Programa em andamento: a sombra aparece na primeira abertura depois da atualização, já no estágio do histórico.

---

# Etapa 2: Blueprint

## 10.1 Constantes (`src/engine/constants.ts`, bloco novo depois de `STREAK_FORGIVE_AFTER`)

```ts
/** First streak of each shadow stage: strong from 0, weakened from 7, almost beaten from 21. */
export const SHADOW_STAGE_STARTS: Readonly<Record<ShadowStage, number>> = { strong: 0, weak: 7, fading: 21 };
/** Stages a vice shadow goes back when the quest's streak resets. */
export const SHADOW_STAGES_BACK_ON_RESET = 1;
```

## 10.2 Motor

`src/engine/xp/streaks.ts` (pseudo-diff):

```diff
+export interface StreakStep { date: LocalDate; streak: number }
+
+export function questStreakSteps(input: QuestStreakInput): StreakStep[] {
+  validateProgram(input.program);
+  validateLocalDate(input.today);
+  const steps: StreakStep[] = [];
+  let streak = 0;
+  let runSinceMiss = 0;
+  for (const date of questOccurrences(input.program, input.weeks, input.questId, input.today)) {
+    if (isDoneOn(input.completions, input.questId, date)) {
+      streak += 1;
+      runSinceMiss += 1;
+    } else if (date === input.today) {
+      continue;
+    } else {
+      if (runSinceMiss < STREAK_FORGIVE_AFTER) streak = 0;
+      runSinceMiss = 0;
+    }
+    steps.push({ date, streak });
+  }
+  return steps;
+}
+
 export function questStreak(input: QuestStreakInput): number {
-  ...laço atual...
+  return questStreakSteps(input).at(-1)?.streak ?? 0;
 }
```

`src/engine/xp/shadow.ts` (novo): `viceOfQuest`, `shadowStageFor`, `stageAfter` (interno, pseudocódigo em 4.2),
`viceShadow`, `shadowChanges`, `visibleShadowChanges`.

```ts
export function viceShadow(input: ViceShadowInput): ViceShadow | null {
  if (input.quest.status === "graduated") return null;
  const vice = viceOfQuest(input.quest.questId, input.vices);
  if (vice === null) return null;
  const steps = questStreakSteps({ ...input, questId: input.quest.questId });
  const stage = stageAfter(steps);
  const streak = steps.at(-1)?.streak ?? 0;
  const next = SHADOW_STAGES[SHADOW_STAGES.indexOf(stage) + 1];
  return {
    questId: input.quest.questId,
    vice,
    stage,
    streak,
    toNextStage: next === undefined ? null : SHADOW_STAGE_STARTS[next] - streak,
  };
}

export function shadowChanges(input: ShadowChangesInput): ShadowChange[] {
  const changes: ShadowChange[] = [];
  for (const item of input.week.items) {
    const quest = programQuestOf(input.quests, item.questId);
    if (quest.status !== "active") continue;
    const vice = viceOfQuest(item.questId, input.vices);
    if (vice === null) continue;
    const steps = questStreakSteps({ ...input, questId: item.questId, today: addDays(input.lastDay, 1) })
      .filter((step) => step.date <= input.lastDay);
    const from = stageAfter(steps.filter((step) => step.date < input.week.startDate));
    const to = stageAfter(steps);
    if (from !== to) changes.push({ questId: item.questId, vice, from, to });
  }
  return changes;
}
```

`programQuestOf` vem de `progression/day.ts` (já usado em `pending.ts:43`). Exportar de `src/engine/xp/index.ts`:
`questStreakSteps`, `type StreakStep`, `viceShadow`, `viceOfQuest`, `shadowStageFor`, `shadowChanges`,
`visibleShadowChanges` e os tipos de entrada.

`src/engine/questionnaire/signals.ts`:

```ts
export function answeredVices(answers: Answers): Vice[] {
  const areas = answers.A2 ?? [];
  return areas.includes("discipline") ? [...(answers.D1 ?? [])] : withoutNone(answers.V1);
}
```

`deriveSignals` fica como está (ela valida e lança; `answeredVices` é tolerante de propósito, VS-D5).

## 10.3 Dados

N/A. Sem SQL.

## 10.4 Saúde

N/A.

## 10.5 UI (`src/ui`)

`src/ui/components/Scene.tsx`:

```diff
 export interface SceneThumbProps {
   source?: ImageSourcePropType | null;
   focus: SceneFocus;
   size: number;
   faded?: boolean;
+  /** Width / height of the image file; quest scenes by default. */
+  aspectRatio?: number;
 }
-export function SceneThumb({ source, focus, size, faded = false }: SceneThumbProps) {
+export function SceneThumb({ source, focus, size, faded = false, aspectRatio }: SceneThumbProps) {
 ...
-          <SceneImage source={source} focus={focus} onFailed={() => setFailed(true)} />
+          <SceneImage source={source} focus={focus} aspectRatio={aspectRatio} onFailed={() => setFailed(true)} />
```

`src/ui/tokens.ts` (perto de `NOTICE_THUMB_SIZE`):

```ts
/** Side of a vice shadow's art on the quest screen. */
export const SHADOW_ART_SIZE = 112;
/** Opacity of a shadow drawn with the art of an earlier stage; provisional. */
export const SHADOW_FALLBACK_OPACITY = { weak: 0.7, fading: 0.45 } as const;
/** Width / height of the square art (vice shadows). */
export const SQUARE_ART_ASPECT_RATIO = 1;
```

`AGENTS.md` § Design system: acrescentar que `SceneThumb` aceita `aspectRatio` para arte quadrada.

## 10.6 Assets

Copiar com `cp` e conferir com `cmp`, sem recompressão (VS-D9). Total: 822 898 B.

| Origem (`docs/design/scenes/rpg/`) | Destino (`assets/illustrations/vices/`) | Bytes |
|-----------------------------------|----------------------------------------|-------|
| `vice_social_media_strong.webp` | idem | 55 288 |
| `vice_social_media_weak.webp` | idem | 43 488 |
| `vice_social_media_fading.webp` | idem | 35 320 |
| `vice_porn_strong.webp` | idem | 49 932 |
| `vice_porn_weak.webp` | idem | 37 118 |
| `vice_porn_fading.webp` | idem | 25 362 |
| `vice_smoking_strong.webp` | idem | 74 734 |
| `vice_smoking_weak.webp` | idem | 47 174 |
| `vice_smoking_fading.webp` | idem | 34 892 |
| `vice_gaming_strong.webp` | idem | 61 114 |
| `vice_gaming_weak.webp` | idem | 45 048 |
| `vice_gaming_fading.webp` | idem | 30 950 |
| `vice_junk_food_strong.webp` | idem | 97 664 |
| `vice_alcohol_strong.webp` | idem | 81 354 |
| `vice_procrastination_strong.webp` | idem | 55 716 |
| `vice_relapse.webp` | idem | 47 744 |

Faltam, e ficam `null` no registro: `vice_junk_food_weak`, `vice_junk_food_fading`, `vice_alcohol_weak`,
`vice_alcohol_fading`, `vice_procrastination_weak`, `vice_procrastination_fading`.

Todas são 612 × 612 px, quadradas. `assets/README.md`: uma linha na tabela de formatos ("Sombra de vício (16 de
22) · 1:1 · 612 × 612 px · WebP · 100 KB · `assets/illustrations/vices/vice_<vício>_<estágio>.webp` e
`vice_relapse.webp`") e um parágrafo sobre o registro `VICE_ART`, o fallback e as 6 que faltam.

## 10.7 App e features

Árvore:

```
src/features/illustrations/
  viceArt.ts                    ← novo: VICE_ART, MAX_VICE_ART_BYTES, viceShadowArt, rescueArt
  __tests__/scenes.test.ts      ← FOLDERS + testes do fallback
  __tests__/sceneImports.test.ts← REGISTRIES
src/features/shadows/
  loadAnsweredVices.ts          ← novo
  ViceShadowCard.tsx            ← novo
  useShadowText.ts              ← novo (nome, estágio, progresso, como enfraquecer, linha da revisão)
src/features/today/useTodayQuests.ts, TodayNotices.tsx
src/features/quest/useQuestDetail.ts
src/features/review/loadReviewInput.ts, useReviewResult.ts, ReviewQuestCard.tsx, useReviewText.ts (se a linha ficar lá)
src/state/review.ts             ← LoadedReview.shadowChanges
app/(tabs)/today.tsx, app/quest/[questId]/index.tsx, app/review/result.tsx
```

`src/features/illustrations/viceArt.ts`:

```ts
export type ViceArt = `vice_${Vice}_${ShadowStage}` | "vice_relapse";
export const MAX_VICE_ART_BYTES = 100_000;
// Metro only bundles images imported statically, so every shadow needs its own import.
export const VICE_ART: Record<ViceArt, SceneSource> = {
  vice_social_media_strong: socialMediaStrong,
  ...
  vice_alcohol_weak: null,
  vice_alcohol_fading: null,
  ...
  vice_relapse: relapseArt,
};

export interface ShadowArt { source: SceneSource; opacity: number }

/** The stage's art; without it, the closest earlier stage's art, dimmed. */
export function viceShadowArt(vice: Vice, stage: ShadowStage, art = VICE_ART): ShadowArt;

/** A vice quest in rescue shows the relapse shadow; any other quest keeps the rescue scene. */
export function rescueArt(questId: QuestId, vice: Vice | null, art = VICE_ART): SceneArt & { aspectRatio?: number };
```

`rescueArt` cai no `rescueNoticeScene(questId)` de hoje (`scenes.ts:340`) quando `vice === null` ou quando
`vice_relapse` não existe.

`loadAnsweredVices.ts`:

```ts
/** Vices marked in the latest answers; none when the answers are missing or cannot be read. */
export async function loadAnsweredVices(db: DbAdapter): Promise<readonly Vice[]> {
  try {
    const stored = await new AnswersRepository(db).getLatest();
    return stored ? answeredVices(stored.answers) : [];
  } catch {
    return [];
  }
}
```

`useQuestDetail.ts` (pseudo-diff):

```diff
-  const [skips, amounts, energy, priorCompletions] = await Promise.all([
+  const [skips, amounts, energy, priorCompletions, vices] = await Promise.all([
     ...
+    loadAnsweredVices(db),
   ]);
+  const shadow = viceShadow({ program, weeks, quest, completions, vices, today });
-  return { detail, editable: ..., date, relative: ... };
+  return { detail, editable: ..., date, relative: ..., shadow };
```

`useTodayQuests.ts`: `loadAnsweredVices(db)` no `Promise.all` de `loadDay`; `TodayData.vices`.

`TodayNotices.tsx`:

```diff
+  vices: readonly Vice[];
 ...
-        const scene = rescueNoticeScene(quest.questId);
+        const scene = rescueArt(quest.questId, viceOfQuest(quest.questId, vices));
 ...
-            leading={<SceneThumb source={scene.source} focus={scene.focus} size={NOTICE_THUMB_SIZE} />}
+            leading={<SceneThumb source={scene.source} focus={scene.focus} aspectRatio={scene.aspectRatio} size={NOTICE_THUMB_SIZE} />}
```

`loadReviewInput.ts`:

```diff
+  const signals = deriveSignals(answers.answers);
+  const changes = shadowChanges({
+    program: loaded.program, weeks: loaded.weeks, quests: loaded.quests,
+    completions: loaded.completions, vices: signals.vices, week: pending.week, lastDay: pending.lastDay,
+  });
   return {
     programId: loaded.program.id,
     pending,
+    shadowChanges: changes,
     input: { planner: { signals, ... }, ... },
   };
```

`useReviewResult.ts`: no ramo `ready`,
`shadowChange: (questId) => visibleShadowChanges(loaded.shadowChanges, result).find((change) => change.questId === questId) ?? null`.

`ReviewQuestCard.tsx`: prop `shadowLine: string | null`; renderiza depois de `hold` (`ReviewQuestCard.tsx:68`), em
`colors.success` quando a sombra enfraqueceu e `textMuted` quando voltou a crescer.

`app/quest/[questId]/index.tsx`: `{data.shadow ? <ViceShadowCard shadow={data.shadow} /> : null}` entre o card da
versão mínima e `RecentDays`.

## 10.8 i18n

pt-BR (en com a mesma estrutura):

```ts
shadows: {
  label: "A sombra",                                   // "The shadow"
  name: {
    social_media: "sombra das redes",                  // "social media shadow"
    porn: "sombra da pornografia",                     // "porn shadow"
    smoking: "sombra do cigarro",                      // "smoking shadow"
    gaming: "sombra dos games",                        // "gaming shadow"
    junk_food: "sombra da junk food",                  // "junk food shadow"
    alcohol: "sombra do álcool",                       // "alcohol shadow"
    procrastination: "sombra da procrastinação",       // "procrastination shadow"
  },
  stage: { strong: "Forte", weak: "Enfraquecida", fading: "Quase vencida" },
                                                       // "Strong", "Weakened", "Almost beaten"
  toWeak_one: "Mais {{count}} seguida para enfraquecê-la",
  toWeak_other: "Mais {{count}} seguidas para enfraquecê-la",
                                                       // "{{count}} more in a row to weaken it"
  toFading_one: "Mais {{count}} seguida para deixá-la quase vencida",
  toFading_other: "Mais {{count}} seguidas para deixá-la quase vencida",
                                                       // "{{count}} more in a row to almost beat it"
  last: "Ela some quando a quest virar hábito formado.",
                                                       // "It is gone once the quest becomes a formed habit."
  how: {
    social_media: "Cada dia dentro do limite de redes a enfraquece.",
    porn: "Cada dia sem pornografia a enfraquece.",
    smoking: "Cada dia sem fumar a enfraquece.",
    gaming: "Cada dia dentro do limite de games a enfraquece.",
    junk_food: "A refeição equilibrada toma o lugar da junk food: cada dia cumprido enfraquece a sombra.",
    alcohol: "Cada dia sem beber a enfraquece.",
    procrastination: "O bloco de foco toma o lugar da procrastinação: cada dia cumprido enfraquece a sombra.",
  },
},
review: {
  ...
  shadow: {
    weak: "A {{shadow}} enfraqueceu.",                 // "The {{shadow}} weakened."
    fading: "A {{shadow}} está quase vencida.",        // "The {{shadow}} is almost beaten."
    stronger: "A {{shadow}} voltou a crescer.",        // "The {{shadow}} grew back."
  },
},
```

Regra da linha da revisão: `to` mais fraco que `from` → `weak` ou `fading` conforme o `to`; `to` mais forte →
`stronger`. Nenhum `errors.<CODE>` novo. Rodar `/i18n-sync`.

## 10.9 Docs

- `docs/SCREENS.md`: linhas `QuestDetail`, `TodayStates` e `WeeklyReview` citam a sombra; a linha `vice-shadows` da
  tabela de variações sem artboard continua até o protótipo ganhar a variação.
- `AGENTS.md`: `SceneThumb` com `aspectRatio`.

## 10.10 Ordem de implementação

engine → data (nada) → health (nada) → ui → app → i18n → assets.

Na implementação, copie as artes antes de ligar o `VICE_ART`: o `import` estático quebra o bundle e o
`sceneImports.test.ts` sem o arquivo. Plano de commits proposto (por feature, para o `/review`):

1. `feat(engine): track vice shadow stages from the quest streak`: `types.ts`, `constants.ts`, `xp/streaks.ts`,
   `xp/shadow.ts`, `xp/index.ts`, `questionnaire/signals.ts`, `questionnaire/index.ts`, `viceShadow.test.ts`,
   `xp.test.ts`, `questionnaire.test.ts`
2. `feat(ui): let scene thumbnails show square art`: `Scene.tsx`, `tokens.ts`
3. `feat(assets): add the vice shadow art`: as 16 artes em `assets/illustrations/vices/`
4. `feat(app): show the vice shadow on the quest, rescue and review`: `src/features/illustrations/viceArt.ts` e
   testes, `src/features/shadows/*`, hooks e telas da Hoje, da quest e da revisão, `src/state/review.ts`
5. `feat(i18n): add vice shadow texts`: `pt-BR.ts`, `en.ts`
6. `docs(assets): list the vice shadow art`: `assets/README.md`
7. `docs(claude): note square art in SceneThumb`: `AGENTS.md`
8. `docs(docs): add vice shadows to the screen inventory`: `docs/SCREENS.md`
9. `docs(features): vice-shadows`

## 10.11 Pós-entrega (para o `docs/PENDING.md`)

- O Expo Go pega a mudança sozinho; nada de build novo, permissão nem backup (sem migration).
- **Ligar as 6 sombras que faltam quando chegarem**: depois da fila de refação (pendência que já existe no
  `PENDING.md`, origem `vice-shadows`), copiar `vice_{junk_food,alcohol,procrastination}_{weak,fading}.webp` para
  `assets/illustrations/vices/`, trocar o `null` pelo `import` no `VICE_ART` e rodar `pnpm test`. A fila atual
  pede só o enfraquecido (item 1 do prompt mestre 3); o quase vencido desses três ainda não tem prompt.
- **Conferir a sombra da pornografia no iPhone** (risco da spec): abrir a quest "Sem pornografia" e o aviso de
  resgate e confirmar que a arte não tem conteúdo sexual.
- Rollback: reverter os commits basta; nenhum dado fica órfão.

---

# Perguntas em aberto

| ID | Pergunta | Recomendação default (adotada) |
|----|----------|-------------------------------|
| VS-Q1 | Com o streak já em 0, uma nova falta volta outro estágio? Hoje, uma sombra quase vencida que recai fica enfraquecida enquanto as faltas continuam, até o streak voltar a subir e zerar de novo | Não (VS-D2), leitura literal de "quando o streak zera". Se a resposta for sim, o `PRODUCT-SPEC.md` § XP › Streaks ganha "cada falta com o streak em 0 também volta um estágio" e muda só o `stageAfter` |
| VS-Q2 | No ciclo seguinte, a sombra da quest que continua deve partir do estágio em que terminou o ciclo anterior? | Não por enquanto (VS-D7): segue o streak por programa. Mudar exige passar o histórico do ciclo anterior ao motor e decidir o mesmo para o streak |
| VS-Q3 | Quest de vício que entrou por troca ou sugestão, sem o vício marcado, deve ter sombra? | Não (VS-D1), pelo texto do `PRODUCT-SPEC.md` |
| VS-Q4 | O quase vencido de junk food, álcool e procrastinação precisa de prompt na fila de refação? | Sim: acrescentar um item 2 ao prompt mestre 3 em `docs/design/art-prompts.md`, com os três quase vencidos. Até lá, o fallback mostra a arte forte a 0,45 |
| VS-Q5 | Opacidades 0,7 e 0,45 e arte de 112 pt na tela da quest | Manter até o artboard da seção existir; são tokens e mudam sem tocar no motor |
