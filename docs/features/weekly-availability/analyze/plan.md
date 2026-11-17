# Plano: dias da semana disponíveis para os hábitos

Spec de origem: [`specs/weekly-availability.md`](../../../../specs/weekly-availability.md) (status `approved`,
2026-11-16). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. A spec fecha três
decisões de produto: só as quests de frequência menor que 7 no catálogo obedecem aos dias escolhidos; a
frequência inicial é no máximo o número de dias escolhidos menos 1 (mínimo 1); a S7 ganha texto novo. O que ela
não fecha está em "Decisões adotadas sem perguntar" e, quando a dúvida é real, em "Perguntas em aberto", com a
opção adotada.

A base deste plano é o código em disco, que já traz duas features sem commit: `health-no-simulated-data` e
`exercise-baseline` (snapshot `after-exercise-baseline`). As linhas citadas valem para esse estado. A
`exercise-baseline` já usou a versão 3 do questionário (`src/engine/questionnaire/questions.ts:37`); esta
feature sobe para a 4, com o passo de subida 3 → 4 encadeado aos que existem.

Prefixos: `WA-D` decisão, `WA-R` regra, `WA-T` fluxo do `/test`, `WA-P` pendência manual, `WA-Q` pergunta.

## Etapa 1. Análise

### 1. Contexto

**Resumo.** O questionário ganha a pergunta S12 ("Em quais dias da semana você consegue praticar seus
hábitos?"), com os sete dias e três atalhos. As quests de prática passam a cair só nesses dias, começam com
pelo menos um dia livre para a rampa e sobem sem sair deles. As quests diárias continuam todos os dias.

**Como os dias saem hoje.** `availableDays` (`src/engine/planner/schedule.ts:8` a `:17`) devolve os 7 deslocamentos da
semana a partir do Dia 1, com duas exceções: `wake_on_time` sem o deslocamento 0 e `focus_block`
(`scheduleRule: "weekdays_only"`, `src/engine/catalog/quests.ts:222`) só em dias úteis. `spreadDays`
(`schedule.ts:23`) espaça os N dias da quest sobre essa lista. Ninguém pergunta quais dias a pessoa tem livres.

**Objetivos (corte mínimo da spec):**

1. Pergunta S12 no bloco base, múltipla escolha, com os atalhos "Dias úteis", "Seg, qua e sex" e "Todos".
2. Quests de frequência-alvo menor que 7 no catálogo só caem nos dias de S12. As de 7× (água, redes, sono,
   abstinência e as demais diárias) seguem todos os dias.
3. Frequência inicial no máximo `dias de S12 − 1` (mínimo 1); a rampa só soma dias dentro de S12.
4. Os dias de cada quest continuam fixos de semana a semana (KB-8).
5. Respostas antigas, sem S12, valem como "todos os dias".
6. Testes do motor com "seg, qua e sex", "dias úteis" e "todos".
7. Texto novo da S7: "Qual a sua confiança de cumprir o plano nos dias que você escolheu?".

**Fora de escopo** (spec, "Fora do corte"): dias diferentes por quest; trocar os dias depois do onboarding
(Ajustes, spec própria). Também fica fora, por decisão deste plano: mudar a contagem das quests flexíveis
(WA-Q4), redistribuir o orçamento de minutos por dia (WA-Q6) e texto de ajuda sob a S12 (WA-Q5).

**Corte mínimo usável no iPhone no dia seguinte.** Refazer o questionário, marcar "Seg, qua e sex" e ver no
plano se–então e no resumo da jornada as quests de prática só nesses dias, com água todos os dias.

**Camadas impactadas.** `engine` (pergunta, sinal, filtro em `availableDays`, teto inicial, versão 4 e subida
3 → 4); `data` só em testes (as respostas ficam em JSON, sem migration); `ui` nenhuma mudança de componente
base (o `Chip` já existe); `app` (fileira de atalhos na tela de perguntas, ação no hook do questionário);
`i18n` (S12, dias, atalhos, rótulo de acessibilidade, texto novo da S7). `docs`: uma linha no `SCREENS.md` e
os itens do `PENDING.md`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Dependências.** `depends_on: []`. Disputa `src/engine/types.ts` e `src/engine/constants.ts` com a
`exercise-baseline`, já empilhada no disco; este plano parte do estado dela. A `exercise-baseline` deixou a
vaga de movimento (`post_meal_walk` ou `stretching`, passo `movement`, `src/engine/planner/select.ts`), B2 no
começo do bloco base e a versão 3.

**Muda regra do motor?** Sim, e o `PRODUCT-SPEC.md` já mudou antes do código: § Questionário (linha da S7 e
linha da S12) e § Montagem do plano › Distribuição na semana › Dias disponíveis (regras de 2026-11-16).

#### 1.1 Fontes lidas

- Spec `specs/weekly-availability.md`.
- `docs/PRODUCT-SPEC.md` § Questionário (tabela, S5, S7, S12), § Montagem do plano › Nível de dose e
  Distribuição na semana, § Progressão semanal e adaptação (frequência "de 1 em 1 dia"; revisão; ciclo
  seguinte).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra: KB-8 (mesmos dias da semana; a rampa acrescenta sem trocar) e
  KB-4 (começar simples).
- `AGENTS.md` § Motor, § Telas, § Design system; `docs/feature-analysis-guide.md`.
- `docs/SCREENS.md` linha `Question` (`:85`) e a tabela "Telas e variações propostas em 2026-11-16, ainda sem
  artboard" (`:261`), que já registra a S12 com atalhos sob o padrão "pergunta de múltipla escolha".
- `docs/design/README.md` (procedimento) e o artboard `docs/design/prototype/Question.dc.html`, que desenha a
  lista de opções e não tem atalhos.
- `docs/features/exercise-baseline/` (plano e STATE), para o padrão de subida de versão e o estado empilhado.

**Referências não lidas:** nenhuma. Não há print do app de referência nesta spec.

### 2. Dados (SQLite)

**N/A para schema.** Nenhuma tabela, coluna ou migration nova.

- **Onde o sinal fica guardado.** As respostas vivem em `answers.payload` como JSON, com
  `questionnaire_version` (`src/data/migrations/0002_answers_profiles.ts:10`). A S12 entra nesse JSON. Quem
  precisa dos dias depois do onboarding rederiva os sinais das respostas: a revisão semanal monta
  `planner.signals` com `deriveSignals(answers.answers)` (`src/features/review/loadReviewInput.ts:56`), depois de
  `AnswersRepository.getLatest` subir a versão no mapper (`src/data/mappers/answersMapper.ts:27`). O ciclo
  seguinte não precisa do sinal: ele copia os dias da última semana e só desloca o deslocamento para manter o
  mesmo dia da semana (`src/engine/progression/nextCycle.ts:38` a `:42`, `:84`). O perfil não guarda sinais.
- **Programa em andamento.** Respostas gravadas na versão 3 sobem com S12 = os 7 dias (WA-R9). Com os 7 dias o
  plano, a rampa e a revisão dão exatamente o mesmo resultado de hoje (WA-R6, prova na seção 7). Streak, XP e
  Dia N não mudam.
- **Rascunho do questionário.** `AnswersRepository.getDraft` devolve `null` para rascunho de outra versão
  (`src/data/repositories/AnswersRepository.ts:42`). Um rascunho da versão 3 em andamento é descartado ao abrir a
  versão nova, como já acontece hoje (WA-P2).
- **Export/backup.** O formato não muda. O schema do backup aceita `questionnaire_version` de 1 até
  `QUESTIONNAIRE_VERSION` (`src/data/backup/schema.ts:108`), então passa a aceitar a 4 sem edição. Um backup da
  versão 3 importado sobe pelo mesmo mapper. `schemaVersion` do backup fica igual.

### 3. Contrato: tipos do motor

Tipos alterados (`src/engine/types.ts`):

- `Answers` (`:52`) ganha `S12?: readonly Weekday[]`. `QuestionId` (`:82`) ganha `"S12"` por ser `keyof Answers`.
- `QuestionnaireSignals` (`:89`) ganha `availableWeekdays: readonly number[]` (0 = domingo … 6 = sábado, a
  mesma contagem de `weekdayOf`, `src/engine/calendar.ts:43`), em ordem crescente.

Tipos novos (`src/engine/questionnaire/options.ts` e `questions.ts`):

- `WEEKDAYS` (ids das opções, de segunda a domingo) e `type Weekday`.
- `WEEKDAY_SHORTCUTS` e `interface OptionShortcut { id: string; options: readonly string[] }`.
- `MultipleQuestion` ganha `shortcuts?: readonly OptionShortcut[]`.

Erro: `InvalidPlanInputField` (`src/engine/errors.ts:20`) ganha `"availableWeekdays"`. Nenhum `EngineErrorCode`
novo, então nenhuma chave `errors.<CODE>` nova.

Funções públicas alteradas ou novas:

| Função | Antes | Depois |
|--------|-------|--------|
| `availableDays` (`planner/schedule.ts:8`) | `(quest, startDate)` | `(quest, startDate, weekdays)` |
| `followsAvailableWeekdays` | não existe | `(quest): boolean` |
| `startDayLimit` | não existe | `(quest, available, weekdays): number` |
| `weekFrequency` (`planner/goals.ts:105`) | 3º parâmetro `availableDays` | mesmo lugar, renomeado `dayLimit`; o chamador passa `startDayLimit(...)` |
| `applyShortcut` | não existe | `(question: MultipleQuestion, shortcutId: string): string[]` |
| `matchingShortcut` | não existe | `(question: MultipleQuestion, selected: readonly string[]): string \| null` |

**Quem quebra com a assinatura nova de `availableDays`** (o parâmetro é obrigatório de propósito: o
`pnpm typecheck` aponta cada chamador esquecido):

| Chamador | Linha | De onde vêm os dias |
|----------|-------|---------------------|
| `composePlan` (planner, plano da semana 1 e plano editado na revisão do onboarding) | `planner/compose.ts:37` | `input.signals.availableWeekdays` |
| `currentDaysQuestion` (pergunta "você já faz isso?" no se–então) | `planner/edit.ts:75` | `input.signals.availableWeekdays` |
| `nextItemFor` (rampa: sobe ou tira dia na revisão semanal) | `progression/review.ts:128` | `input.planner.signals.availableWeekdays` |
| `applyReviewChoices`, contagem do deslocamento | `progression/review.ts:368` | `planner.signals.availableWeekdays` |
| `applyReviewChoices`, quest nova por sugestão ou troca | `progression/review.ts:376` | `planner.signals.availableWeekdays` |
| `nextCycle` | `progression/nextCycle.ts` | não chama; os dias seguem pelo dia da semana (`shiftWeekDays`) |
| teste `frequencyBeforeAnswers` | `__tests__/currentDays.test.ts:183` | `planInput.signals.availableWeekdays` |

`weekFrequency` mantém a assinatura posicional; muda só o que o chamador passa no 3º argumento em
`compose.ts:38`, `edit.ts:77` e `review.ts:377`. Os testes que chamam `weekFrequency` direto com `7`
(`planner.test.ts:173` a `:203`, `:825` a `:844`) seguem válidos sem mudança.

Ordem de atualização: engine → data (testes) → app → i18n.

### 4. Motor (`src/engine`)

#### 4.1 Regras

| Id | Regra | Origem | Constante / símbolo | Teste |
|----|-------|--------|---------------------|-------|
| WA-R1 | S12 é múltipla escolha, no bloco base, para todos, depois de S5 e antes de S6; sete opções de segunda a domingo; pelo menos 1 dia. | PRODUCT-SPEC § Questionário (linha S12) | `WEEKDAYS`; entrada em `QUESTIONS` | `questionnaire.test.ts`: "WA-R1: S12 aparece para todos, depois de S5 e antes de S6"; "WA-R1: S12 sem nenhum dia não vale (too_few)"; "WA-R1: dia desconhecido em S12 não vale (unknown_option)" |
| WA-R2 | O sinal `availableWeekdays` é a S12 convertida para o número do dia (0 = domingo), em ordem crescente. | PRODUCT-SPEC § Questionário (S12, sinal `diasDisponiveis[]`) | `WEEKDAY_NUMBER` | `questionnaire.test.ts`: "WA-R2: S12 seg, qua e sex vira availableWeekdays [1, 3, 5]"; "WA-R2: a ordem dos toques não muda o sinal" |
| WA-R3 | Os atalhos trocam a seleção inteira: "Dias úteis" = seg a sex; "Seg, qua e sex"; "Todos" = os 7. Uma seleção igual a um atalho o deixa ativo. | PRODUCT-SPEC § Questionário (S12, "com os atalhos Dias úteis, Seg/Qua/Sex e Todos") | `WEEKDAY_SHORTCUTS`; `applyShortcut`, `matchingShortcut` | `questionnaire.test.ts`: "WA-R3: cada atalho marca exatamente os seus dias, na ordem da pergunta"; "WA-R3: atalho substitui a seleção anterior"; "WA-R3: seleção igual a um atalho o deixa ativo, e tirar um dia o desliga"; "WA-R3: atalho desconhecido lança INVALID_ANSWERS" |
| WA-R4 | Obedecem à S12 as quests com `frequency.target < 7` no catálogo, exceto `wake_on_time`. As de alvo 7 ficam nos 7 dias. | PRODUCT-SPEC § Distribuição na semana › Dias disponíveis. A exceção do `wake_on_time` é provisória (WA-Q1) | `followsAvailableWeekdays`; `DAYS_PER_WEEK`, `WAKE_QUEST` | `planner.test.ts`: "WA-R4: com seg, qua e sex, água, redes, dormir e abstinência ficam nos 7 dias"; "WA-R4: acordar no horário segue sem o Dia 1, fora da S12"; "WA-R4: só as quests de alvo menor que 7 obedecem" (varre o catálogo) |
| WA-R5 | Os dias disponíveis de uma quest que obedece são os deslocamentos cujo dia da semana está na S12, cruzados com a regra própria (`weekdays_only`). Se o cruzamento ficar vazio, valem os dias da S12. | PRODUCT-SPEC § Dias disponíveis; o recuo para a S12 é provisório (WA-Q2) | `availableDays` | `planner.test.ts`: "WA-R5: com dias úteis, nada de prática cai no sábado ou no domingo"; "WA-R5: com seg, qua e sex, os dias de prática ficam em seg, qua e sex qualquer que seja o Dia 1"; "WA-R5: focus_block com dias úteis e sábado fica só nos dias úteis"; "WA-R5: focus_block só com sábado e domingo cai nos dias da S12" |
| WA-R6 | Frequência da semana 1 de quem obedece: no máximo `max(1, dias da S12 − 1)`, além dos tetos de hoje (alvo do catálogo e dias disponíveis). Vale também para a resposta "você já faz isso?". | PRODUCT-SPEC § Dias disponíveis ("no máximo o número de dias marcados menos 1, mínimo 1"); KB-4 | `AVAILABLE_DAYS_START_MARGIN = 1`, `MIN_WEEKLY_FREQUENCY`; `startDayLimit` | `planner.test.ts`: "WA-R6: com seg, qua e sex, um treino 2× cai em dois desses dias"; "WA-R6: com seg, qua e sex, dose 4 não passa de 2×"; "WA-R6: com dias úteis, leitura começa em 4×"; "WA-R6: com 1 dia só, toda quest de prática começa em 1×"; "WA-R6: com os 7 dias, o teto de início não corta nenhuma quest do catálogo"; `currentDays.test.ts`: "WA-R6: com seg, qua e sex, a pergunta 'você já faz isso?' vai até 2 e a resposta 3 fica em 2" |
| WA-R7 | A rampa só soma dias da S12, até todos eles (o −1 vale só na semana 1). | PRODUCT-SPEC § Dias disponíveis ("a rampa só soma dias dentro deles") e § Progressão ("de 1 em 1 dia") | `nextFrequency` e `addWeekDay` sem mudança: recebem a lista filtrada | `weeklyReview.test.ts`: "WA-R7: com seg, qua e sex, um treino 2× aprovado sobe para 3× na sexta e para em 3×"; "WA-R7: com dias úteis, a rampa nunca põe prática no sábado ou domingo" |
| WA-R8 | Os dias antigos ficam quando a frequência sobe; ao recuar, sai um dia e os outros ficam. | KB-8; PRODUCT-SPEC § Distribuição na semana › Dias fixos | sem mudança | coberto pelo teste do WA-R7 (os dias da semana 1 continuam na semana 2) e pelos de `addWeekDay`/`removeWeekDay` em `progression.test.ts:503` a `:519` |
| WA-R9 | Respostas sem S12 (versão 3 ou anterior) sobem para a versão 4 com os 7 dias. | PRODUCT-SPEC § Dias disponíveis ("Sem resposta, valem os 7 dias") | `QUESTIONNAIRE_VERSION = 4`; passo `3: v3ToV4` em `ANSWERS_UPGRADES` | `answersUpgrade.test.ts`: "WA-R9: o questionário atual é a versão 4"; "WA-R9: respostas da versão 3 sem S12 sobem com os 7 dias"; "WA-R9: respostas da versão 1 chegam à 4 com S12 e passam por deriveSignals"; "WA-R9: S12 já presente passa sem mudança"; `AnswersRepository.test.ts`: "WA-R9: getLatest lê a linha da versão 3 com os 7 dias"; "WA-R9: getDraft descarta o rascunho da versão 3" |
| WA-R10 | A quest que entra pela revisão (sugestão aceita ou troca) também obedece à S12 e ao teto da semana 1. | PRODUCT-SPEC § Dias disponíveis (vale para toda quest de prática) | `applyReviewChoices` passa os dias | `weeklyReview.test.ts`: "WA-R10: sugestão aceita com seg, qua e sex cai só nesses dias" |
| WA-R11 | O ciclo seguinte mantém os mesmos dias da semana, logo continua dentro da S12. | PRODUCT-SPEC § Progressão › Ciclo seguinte; KB-8 | sem mudança em `nextCycle` | `nextCycle.test.ts`: "WA-R11: com seg, qua e sex, o próximo ciclo começando numa quinta mantém seg, qua e sex" |
| WA-R12 | A S7 pergunta "Qual a sua confiança de cumprir o plano nos dias que você escolheu?". | PRODUCT-SPEC § Questionário (linha S7) | só texto | `onboardingTexts.test.ts`: "WA-R12: a S7 fala dos dias escolhidos nos dois idiomas" |
| WA-R13 | Plano sem nenhum dia na S12 é entrada inválida. | Invariante de WA-R1 (mínimo 1) | `INVALID_PLAN_INPUT` com `field: "availableWeekdays"` | `planner.test.ts`: "WA-R13: availableWeekdays vazio lança INVALID_PLAN_INPUT" |

Números novos e onde ficam (`src/engine/constants.ts`):

```ts
/** Calendar weekday of each S12 option, as `weekdayOf` counts it (0 = Sunday). */
export const WEEKDAY_NUMBER: Readonly<Record<Weekday, number>> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};
/** Week 1 leaves this many S12 days free, so the ramp has a day to add. */
export const AVAILABLE_DAYS_START_MARGIN = 1;
```

#### 4.2 Pureza e determinismo

Tudo continua puro: `availableDays` recebe `startDate` e os dias da semana; o dia da semana do deslocamento
sai de `weekdayOf(startDate)` como já sai para o `weekdays_only` (`schedule.ts:11`). Sem `now`. O sinal é
ordenado em `deriveSignals`, então a ordem dos toques não muda nada. `matchingShortcut` compara conjuntos; com
dois atalhos iguais (não existe) venceria o primeiro da lista.

#### 4.3 Catálogo

Nenhuma quest muda. Quem obedece à S12 (alvo menor que 7, sem `wake_on_time`): `push_ups` 2→4, `sit_ups` 1→3,
`strength_training` 2→4, `walk_run` 2→3, `cycling` 1→3, `stretching` 3→5, `meditate` 3→6, `reading` 5→5,
`focus_block` 5→5 (`weekdays_only`), `reach_out` 2→5, `study` 3→5, `values_review` 1→1, `kindness` 1→3 e
`environment` 1→1 (`first_week_only`).

Ficam nos 7 dias (alvo 7): `water`, `social_media`, `in_bed_on_time`, `phone_out_of_bedroom`, `steps`,
`breathing`, `gratitude`, `plan_day`, as abstinências (`no_porn`, `no_alcohol`, `no_smoking`), `gaming_limit`
e as de início menor que 7 com alvo 7: `morning_sunlight`, `balanced_meal`, `journal`, `prepare_tomorrow` e
`post_meal_walk` (WA-Q3).

**Interação com a vaga de movimento (`exercise-baseline`).** `post_meal_walk` tem alvo 7
(`catalog/quests.ts:326`), então não obedece à S12: o caso de referência da `exercise-baseline` (dose 1,
`post_meal_walk` 2×) continua com os dois dias espaçados nos 7. Com joelho ou quadril a vaga é `stretching`
(3→5), que obedece: com seg, qua e sex e dose 1 ela começa em `min(3 − 1, 3 − 1) = 2`, em dois desses dias.

**Interação com `focus_block`.** Com "Todos", a lista dele é seg a sex como hoje, e o teto de início é
`min(5, 7 − 1) = 6`, que não corta: continua 5×. Com "Dias úteis", começa em 4× e sobe para 5×. Com "Seg, qua
e sex", fica nesses três dias, começa em 2× e sobe até 3×. Só com sábado e domingo o cruzamento fica vazio e
ele cai nos dias da S12 (WA-Q2).

**Um dia só.** Teto de início `max(1, 1 − 1) = 1`; toda quest de prática fica 1× nesse dia e a rampa não tem
para onde subir (`nextFrequency` limita ao número de dias disponíveis, `ramp.ts:81`). Nenhuma quest fica sem
dia.

#### 4.4 Erros

Nenhum código novo. `INVALID_ANSWERS` cobre S12 inválida (`too_few`, `unknown_option`, `duplicate`) pela
validação genérica de múltipla escolha (`questionnaire/validate.ts:10`). `INVALID_PLAN_INPUT` ganha o campo
`availableWeekdays` (WA-R13), traduzido pela chave `errors.INVALID_PLAN_INPUT` que já existe.

### 5. Telas (`app/` + `src/features`)

#### 5.1 Rotas

Nenhuma rota nova. A S12 aparece na rota `(onboarding)/questions`, que já desenha qualquer pergunta de
múltipla escolha pelo `ChoiceList` (`app/(onboarding)/questions.tsx:117`). Ordem no fluxo: ... S5 → S12 → S6 →
S7 ... (WA-D3).

#### 5.2 Dados na tela

- `useQuestionnaire` (`src/features/onboarding/useQuestionnaire.ts`) ganha `chooseShortcut(shortcutId)`, que
  troca a resposta da pergunta atual por `applyShortcut(question, shortcutId)`, com a mesma trava de
  gravação de `choose` (`savingRef`, `:93`). O `QuestionnaireStep` ganha `activeShortcut: string | null`
  calculado no hook com `matchingShortcut`, para a tela só renderizar.
- O rascunho é gravado como hoje, no "Continuar"/"Voltar".

#### 5.3 Componentes e estados

- **Artboard.** `Question.dc.html` desenha a lista de opções; os atalhos não têm artboard
  (`docs/SCREENS.md:261`). Padrão seguido: pergunta de múltipla escolha, com uma fileira de `Chip`s
  (`src/ui/components/Chip.tsx`) acima da lista, no mesmo arranjo do `CurrentDaysPicker`
  (`src/features/onboarding/CurrentDaysPicker.tsx:44`: linha com quebra e `gap: space[2]`).
- **Bloco a bloco:** progresso e idioma (sem mudança); título `onboarding.S12.title` (sem mudança no
  componente); dica "Escolha uma ou mais" (já sai de `questionHint`, `questionOptions.ts:20`); fileira de
  atalhos (componente novo de feature `OptionShortcuts`); lista dos 7 dias (`ChoiceList` modo `multiple`);
  rodapé com Voltar/Continuar (sem mudança).
- `OptionShortcuts` fica em `src/features/onboarding/` (não em `src/ui`): é uma fileira de `Chip`s com papel
  `button`, `selected` no atalho ativo, rótulo de acessibilidade `questionnaire.shortcutA11y`. Toque num
  atalho troca a seleção; toque no atalho já ativo mantém a seleção (WA-D8).
- **Estados:** carregando, erro de leitura e erro de gravação já existem na tela. Sem seleção, "Continuar"
  fica desabilitado (`isAnswerValid`, `minSelections: 1`). Durante a gravação, atalhos e opções ficam
  desabilitados (`disabled={questionnaire.isSaving}`).
- **iPhone SE (375 pt):** três chips curtos ("Dias úteis", "Seg, qua e sex", "Todos") cabem numa linha ou
  quebram para a segunda pela `flexWrap`; a lista de 7 dias rola dentro do `IllustratedScreen scroll`.
- **Direção visual (brainstorming).** Sem tela nova: a fileira usa o `Chip` existente e os tokens. Nenhuma
  cor, fonte ou espaço novo.

Telas que mostram os dias e mudam sozinhas, sem edição: `WeekOneDays`/`WeekOneCard` no se–então e o resumo da
jornada (leem `plan.quests[].days`), a Hoje (`scheduledOn`, `progression/day.ts:58`) e os lembretes (leem os
dias da semana em vigor).

#### 5.4 i18n e acessibilidade

Chaves novas na seção 10.6. Cada chip tem `accessibilityRole="button"` e `accessibilityLabel` traduzido; área
de toque de 44 pt já vem do `Chip` (`MIN_TOUCH_SIZE`).

### 6. Saúde, notificações e privacidade

**N/A** para saúde: nada lido ou escrito no Apple Health. Lembretes: o agendamento usa os dias da semana em
vigor, que já saem filtrados. Nenhum limite novo. Nenhum dado sai do aparelho.

### 7. Testes (Vitest)

Os testes novos estão nomeados pela regra na tabela da seção 4.1. Notas de montagem:

- **Builders** (`src/engine/__tests__/fixtures/builders.ts`): `answersBuilder` ganha
  `S12: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]`; `signalsBuilder` ganha
  `availableWeekdays: [0, 1, 2, 3, 4, 5, 6]`. Com isso toda a suíte existente vira o caso "todos" e prova que os
  7 dias não mudam nenhum plano, rampa ou revisão.
- **Por que "todos" não muda nada:** com os 7 dias, o cruzamento de `availableDays` com a S12 devolve a lista
  de hoje, e o teto de início é `7 − 1 = 6`. Toda quest que obedece tem alvo de no máximo 6 (`meditate`, 3→6),
  então o teto nunca corta. O teste "WA-R6: com os 7 dias, o teto de início não corta nenhuma quest do
  catálogo" varre o catálogo e afirma isso.
- **Datas fixas:** 2026-11-16 é segunda; 2026-11-18 é quarta; 2026-11-19 é quinta. Exemplo medido à mão para o
  teste do WA-R6/WA-R7: Dia 1 em 2026-11-16, S12 seg/qua/sex, dose 2, `push_ups` → disponíveis `[0, 2, 4]`,
  2× em `[0, 2]` (seg e qua); semana aprovada na fase de dias → `[0, 2, 4]`; nova aprovação → continua 3×.
  Dia 1 em 2026-11-18, "Dias úteis", dose 2, `reading` → disponíveis `[0, 1, 2, 5, 6]`, 4× em `[0, 1, 2, 5]`
  (qua, qui, sex, seg), nada nos deslocamentos 3 e 4 (sáb e dom).
- **Casos de referência Life Reset:** os arquivos `life-reset-run-{1,2}.ts` citados no guia não existem no
  repositório (`src/engine/__tests__/fixtures/` só tem `builders.ts`). Os casos de referência em uso
  (`currentDays.test.ts:194`, `:361`) usam `signalsBuilder`, então ficam com os 7 dias e não mudam.

#### 7.1 Testes existentes que mudam, e por quê

Nenhum teste é apagado ou afrouxado.

| Arquivo | Mudança | Por quê |
|---------|---------|---------|
| `fixtures/builders.ts` | `S12` e `availableWeekdays` com os 7 dias | S12 vira obrigatória (WA-R1) e o sinal novo é campo obrigatório de `QuestionnaireSignals` |
| `answersUpgrade.test.ts:50` | "o questionário atual é a versão 3" → versão 4 | WA-R9 |
| `answersUpgrade.test.ts:84` | título "chegam à versão 3" → "chegam à versão atual" (a expectativa de B2 fica) | a subida agora vai até a 4 |
| `questionnaire.test.ts:96` a `:101` | "entre 15 e 23" → "entre 16 e 24" | S12 aparece sempre |
| `questionnaireFlow.test.ts:132` a `:143` | totais +1 (15 → 16, 19 → 20, 20 → 21; `{position: 7, total: 15}` → `total: 16`, `16` → `17`) | S12 depois de S5 não muda posições até S5 |
| `currentDays.test.ts:183` | `availableDays(item, plan.startDate, planInput.signals.availableWeekdays)` | assinatura nova |
| fixtures literais de respostas da versão atual em `src/data/__tests__/` (`AnswersRepository`, `OnboardingRepository`, `ProfileRepository`, `ProgramRepository`) e `planner.test.ts`/`planEdit.test.ts`/`questionnaire.test.ts` que montam `Answers` sem o builder | acrescentar `S12` onde a resposta passa por `deriveSignals` ou `validateAnswers` na versão 4 | sem S12 a validação lança `INVALID_ANSWERS` `missing`. O `desenvolvedor` confirma a lista rodando a suíte; onde a resposta só é gravada e relida, nada muda |
| `engineKeys.test.ts` | o teste "toda pergunta tem título e toda opção tem texto" ganha os atalhos (`onboarding.<id>.shortcuts.<shortcut>`) | atalho sem texto apareceria como chave crua |

Os testes de `weekFrequency` com `7` (`planner.test.ts`) e de `nextFrequency`/`addWeekDay`
(`progression.test.ts:442` a `:519`) não mudam.

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en. Estado de partida: banco limpo no `pnpm web` (questionário do
começo) ou Ajustes → Refazer o questionário.

| Id | Fluxo | Resultado esperado |
|----|-------|--------------------|
| WA-T1 | Responder até S5 e continuar | Aparece a S12: título, dica "Escolha uma ou mais", fileira com 3 atalhos e a lista de segunda a domingo; "Continuar" desabilitado |
| WA-T2 | Tocar "Dias úteis", depois "Seg, qua e sex", depois "Todos" | Cada toque troca a seleção inteira; o chip do atalho correspondente fica destacado; desmarcar um dia na lista apaga o destaque |
| WA-T3 | Com "Seg, qua e sex", continuar, voltar | A seleção persiste (rascunho); S6 vem depois da S12 e a S7 mostra o texto novo |
| WA-T4 | Terminar com "Seg, qua e sex", Dia 1 numa segunda | No se–então, a fileira de 7 dias de cada quest de prática marca só seg, qua e sex; água e redes marcam os 7; "você já faz isso?" de um treino vai até 2 |
| WA-T5 | Refazer com "Dias úteis" | Nenhuma quest de prática marca sábado ou domingo no se–então e no resumo da jornada |
| WA-T6 | Refazer com um dia só (sábado) | Toda quest de prática aparece 1× no sábado; o plano monta sem erro |
| WA-T7 | Leitor de tela (rótulos no DOM) | Cada chip tem rótulo "Marcar …"/"Select …" e estado selecionado; cada dia é `checkbox` |

Programa em andamento (versão 3 → 4) e rascunho da versão 3: cobertos pelos testes de `AnswersRepository`.
Se quiser a prova na tela, semeie no banco do navegador uma linha `answers` da versão 3 e confirme que a
revisão semanal abre sem erro.

🔒 Só no iPhone (roteiro manual): a fileira de chips no Expo Go (fonte nativa, quebra de linha), o VoiceOver
anunciando o chip selecionado e lembretes disparando só nos dias escolhidos.

### 9. Critérios de aceite (resumo para o `/test`)

- Com seg, qua e sex, um treino 2× cai em dois desses três dias, sobe para 3× sem sair deles e para em 3×;
  água continua todos os dias (WA-R5 a WA-R7).
- Com dias úteis, nenhuma quest de prática cai no sábado ou domingo, nem depois da rampa (WA-R5, WA-R7).
- Com todos os dias, plano, rampa e revisão saem iguais aos de antes (WA-R6, suíte existente).
- Com um dia só, toda quest de prática fica 1× nesse dia (WA-R6).
- Respostas antigas sobem com os 7 dias e o programa em andamento não muda (WA-R9).
- Atalhos trocam a seleção; S12 vazia não deixa continuar (WA-R1, WA-R3).
- S7 com o texto novo, nos dois idiomas (WA-R12).

## Decisões adotadas sem perguntar

| Id | Decisão | Por quê | Alternativa descartada |
|----|---------|---------|------------------------|
| WA-D1 | Versão 4 do questionário, com o passo `3: v3ToV4` que preenche S12 com os 7 dias quando ela falta. | A 3 já foi usada pela `exercise-baseline`; o padrão de subida encadeada está em `upgrade.ts:41`. | Reaproveitar a 3: quebraria quem gravou respostas na 3 desta noite. |
| WA-D2 | Ids das opções `mon`…`sun`, na ordem de segunda a domingo (a do PRODUCT-SPEC). O sinal guarda números de 0 a 6 na contagem de `weekdayOf`. | O motor já compara dias da semana por número (`WORKING_WEEKDAYS`, `constants.ts:245`). | Guardar os ids no sinal: obrigaria converter em todo chamador. |
| WA-D3 | S12 depois de S5 e antes de S6. | O texto novo da S7 fala "nos dias que você escolheu", então a S12 precisa vir antes; S5 (previsibilidade) é a pergunta vizinha no assunto. | Depois de S11, na ordem dos ids: a S7 citaria dias ainda não escolhidos. |
| WA-D4 | "7× no catálogo" é `frequency.target`. | O PRODUCT-SPEC lista as abstinências entre as de 7×, e elas têm início 3 e alvo 7 (`quests.ts:252`). | `frequency.start`: poria as abstinências na S12, contra o texto. |
| WA-D5 | O teto de início usa o número de dias da S12 (`max(1, n − 1)`), não os dias disponíveis da quest menos 1. | É o texto do PRODUCT-SPEC e mantém o `focus_block` em 5× com "Todos", sem mexer no plano de quem não restringe nada. | Dias disponíveis − 1: derrubaria o `focus_block` de 5× para 4× para todo mundo. |
| WA-D6 | `availableDays` recebe os dias como parâmetro obrigatório. | O typecheck aponta cada chamador; não sobra chamador lendo os 7 dias por esquecimento. | Parâmetro com padrão "todos": esconderia o erro. |
| WA-D7 | Os atalhos ficam na definição da pergunta (`MultipleQuestion.shortcuts`), com `applyShortcut`/`matchingShortcut` no motor e o estado ativo calculado no hook. | A lista de opções já vem do motor; tela só renderiza (`AGENTS.md` § Telas). | Atalhos fixos na tela: regra de seleção fora do motor e sem teste. |
| WA-D8 | Tocar o atalho já ativo não desmarca nada. | Desmarcar tudo deixaria a pergunta inválida sem aviso; a lista já serve para tirar dias. | Atalho como alternância. |
| WA-D9 | Sem migration. A S12 fica no JSON das respostas e a revisão rederiva os sinais. | `loadReviewInput.ts:56` já faz isso; o ciclo seguinte não precisa do sinal. | Coluna nova no perfil ou no programa: duplicaria dado que já está nas respostas. |
| WA-D10 | `nextCycle` sem mudança. | `shiftWeekDays` mantém o dia da semana, logo os dias continuam dentro da S12 (WA-R11). | Recalcular os dias do zero no ciclo seguinte: trocaria dias antigos, contra a KB-8. |
| WA-D11 | `weekFrequency` mantém a assinatura; o 3º parâmetro passa a ser o limite de dias que o chamador calcula com `startDayLimit`. | Menor diff e os testes diretos com `7` seguem válidos. | Passar os sinais para dentro de `weekFrequency`. |
| WA-D12 | `validatePlannerInput` recusa `availableWeekdays` vazio (`INVALID_PLAN_INPUT`, campo `availableWeekdays`). | Garante que nenhuma quest fique sem dia, mesmo com entrada montada à mão. | Confiar só na validação das respostas. |

## Etapa 2. Blueprint técnico

### 10.1 Contrato

```ts
// src/engine/questionnaire/options.ts
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export const WEEKDAY_SHORTCUTS = [
  { id: "work_days", options: ["mon", "tue", "wed", "thu", "fri"] },
  { id: "mon_wed_fri", options: ["mon", "wed", "fri"] },
  { id: "every_day", options: WEEKDAYS },
] as const satisfies readonly { id: string; options: readonly Weekday[] }[];

// src/engine/questionnaire/questions.ts
export const QUESTIONNAIRE_VERSION = 4;
export interface OptionShortcut {
  id: string;
  options: readonly string[];
}
export type MultipleQuestion = QuestionBase & {
  kind: "multiple";
  options: readonly string[];
  minSelections: number;
  maxSelections?: number;
  ordered?: boolean;
  exclusiveOption?: NoneOption | typeof NO_COPING;
  /** Presets that replace the whole selection. */
  shortcuts?: readonly OptionShortcut[];
};

// src/engine/types.ts
export interface Answers {
  // ...
  S11?: readonly Anchor[];
  S12?: readonly Weekday[];
}
export interface QuestionnaireSignals {
  // ...
  anchors: readonly Anchor[];
  /** S12 days, as `weekdayOf` counts them (0 = Sunday), ascending. */
  availableWeekdays: readonly number[];
}

// src/engine/errors.ts
export type InvalidPlanInputField = "startDate" | "medianWakeTime" | "selection" | "availableWeekdays";
```

Assinaturas:

```ts
// src/engine/planner/schedule.ts
export function followsAvailableWeekdays(quest: Quest): boolean;
export function availableDays(quest: Quest, startDate: LocalDate, weekdays: readonly number[]): readonly DayOffset[];
export function startDayLimit(quest: Quest, available: readonly DayOffset[], weekdays: readonly number[]): number;

// src/engine/questionnaire/selection.ts
export function applyShortcut(question: MultipleQuestion, shortcutId: string): string[];
export function matchingShortcut(question: MultipleQuestion, selected: readonly string[]): string | null;
```

### 10.2 Regras

Tabela da seção 4.1 (regra → origem → constante → teste).

### 10.3 Persistência

Sem SQL. Sem migration. Sem método novo de repositório. O mapper de respostas já sobe a versão
(`answersMapper.ts:27`). Testes novos em `src/data/__tests__/AnswersRepository.test.ts`, no molde do bloco
"respostas gravadas na versão 2" da `exercise-baseline`: uma linha da versão 3 sem S12 lida por `getLatest`
volta com os 7 dias e passa por `deriveSignals`; a leitura não reescreve a linha; um rascunho da versão 3 é
descartado e o próximo `saveDraft` regrava na versão 4.

### 10.4 Pseudo-diffs do motor

`src/engine/constants.ts`: acrescentar `WEEKDAY_NUMBER` e `AVAILABLE_DAYS_START_MARGIN` (seção 4.1), perto de
`WORKING_WEEKDAYS` (`:245`).

`src/engine/questionnaire/questions.ts`:

```diff
-export const QUESTIONNAIRE_VERSION = 3;
+export const QUESTIONNAIRE_VERSION = 4;
 ...
   { id: "S5", block: "base", kind: "single", options: RHYTHMS },
+  {
+    id: "S12",
+    block: "base",
+    kind: "multiple",
+    options: WEEKDAYS,
+    minSelections: 1,
+    shortcuts: WEEKDAY_SHORTCUTS,
+  },
   { id: "S6", block: "base", kind: "single", options: DISCIPLINE_LEVELS },
```

`src/engine/questionnaire/upgrade.ts`:

```diff
+// Version 3 did not ask for the practice days; a missing answer counts as every day of the week.
+const v3ToV4: AnswersUpgrade = (answers) =>
+  answers.S12 === undefined ? { ...answers, S12: [...WEEKDAYS] } : { ...answers };
+
 export const ANSWERS_UPGRADES: Readonly<Record<number, AnswersUpgrade>> = {
   1: v1ToV2,
   2: v2ToV3,
+  3: v3ToV4,
 };
```

`src/engine/questionnaire/signals.ts` (`:60`):

```diff
     anchors: required(answers.S11, "S11"),
+    availableWeekdays: required(answers.S12, "S12")
+      .map((day) => WEEKDAY_NUMBER[day])
+      .sort((a, b) => a - b),
```

`src/engine/questionnaire/selection.ts`:

```ts
function shortcutOf(question: MultipleQuestion, shortcutId: string): OptionShortcut {
  const shortcut = question.shortcuts?.find((candidate) => candidate.id === shortcutId);
  if (!shortcut) throw new EngineError("INVALID_ANSWERS", { question: question.id, reason: "unknown_option" });
  return shortcut;
}

export function applyShortcut(question: MultipleQuestion, shortcutId: string): string[] {
  const { options } = shortcutOf(question, shortcutId);
  return question.options.filter((option) => options.includes(option));
}

export function matchingShortcut(question: MultipleQuestion, selected: readonly string[]): string | null {
  const chosen = new Set(selected);
  const match = question.shortcuts?.find(
    ({ options }) => options.length === chosen.size && options.every((option) => chosen.has(option)),
  );
  return match?.id ?? null;
}
```

Exportar `applyShortcut`, `matchingShortcut`, `WEEKDAYS`, `WEEKDAY_SHORTCUTS` e os tipos pelo
`src/engine/questionnaire/index.ts`.

`src/engine/planner/schedule.ts`:

```diff
-export function availableDays(quest: Quest, startDate: LocalDate): readonly DayOffset[] {
-  if (quest.id === WAKE_QUEST) return WEEK_OFFSETS.filter((offset) => offset !== 0);
-  if (quest.scheduleRule === "weekdays_only") {
-    const startWeekday = weekdayOf(startDate);
-    return WEEK_OFFSETS.filter((offset) =>
-      WORKING_WEEKDAYS.includes((startWeekday + offset) % DAYS_PER_WEEK),
-    );
-  }
-  return WEEK_OFFSETS;
-}
+/** Quests below 7× in the catalog fall only on the S12 days; the daily ones and the wake time run every day. */
+export function followsAvailableWeekdays(quest: Quest): boolean {
+  return quest.frequency.target < DAYS_PER_WEEK && quest.id !== WAKE_QUEST;
+}
+
+/** Offsets of the first week where the quest may fall. */
+export function availableDays(
+  quest: Quest,
+  startDate: LocalDate,
+  weekdays: readonly number[],
+): readonly DayOffset[] {
+  if (quest.id === WAKE_QUEST) return WEEK_OFFSETS.filter((offset) => offset !== 0);
+  const startWeekday = weekdayOf(startDate);
+  const onWeekdays = (days: readonly number[]) =>
+    WEEK_OFFSETS.filter((offset) => days.includes((startWeekday + offset) % DAYS_PER_WEEK));
+  const byRule = quest.scheduleRule === "weekdays_only" ? onWeekdays(WORKING_WEEKDAYS) : WEEK_OFFSETS;
+  if (!followsAvailableWeekdays(quest)) return byRule;
+  const chosen = onWeekdays(weekdays);
+  const both = byRule.filter((offset) => chosen.includes(offset));
+  // A person who can only practice on weekend days still gets the work-days quest, on the days they have.
+  return both.length > 0 ? both : chosen;
+}
+
+/** Most days week 1 may ask: practice quests keep one S12 day free for the ramp to add. */
+export function startDayLimit(
+  quest: Quest,
+  available: readonly DayOffset[],
+  weekdays: readonly number[],
+): number {
+  if (!followsAvailableWeekdays(quest)) return available.length;
+  const byWeekdays = Math.max(MIN_WEEKLY_FREQUENCY, weekdays.length - AVAILABLE_DAYS_START_MARGIN);
+  return Math.min(available.length, byWeekdays);
+}
```

Exportar `followsAvailableWeekdays` e `startDayLimit` pelo `planner/index.ts:36`.

`src/engine/planner/goals.ts` (`:105` a `:118`): renomear o parâmetro `availableDays` para `dayLimit` e
`ceiling = Math.min(quest.frequency.target, dayLimit)`. Atualizar o JSDoc ("raised to the days the person already
does the quest, within `dayLimit`").

`src/engine/planner/compose.ts` (`:37` a `:45`):

```diff
-    const available = availableDays(quest, startDate);
+    const available = availableDays(quest, startDate, signals.availableWeekdays);
     const frequency = weekFrequency(
       quest,
       doseLevel,
-      available.length,
+      startDayLimit(quest, available, signals.availableWeekdays),
       trainingDays,
       item.currentDays ?? null,
     );
```

`src/engine/planner/edit.ts` (`:75` a `:77`):

```diff
-  const available = availableDays(quest, plan.startDate).length;
-  const max = Math.min(quest.frequency.target, available);
-  const byDoseAlone = weekFrequency(quest, plan.doseLevel, available, 0, 0);
+  const weekdays = input.signals.availableWeekdays;
+  const limit = startDayLimit(quest, availableDays(quest, plan.startDate, weekdays), weekdays);
+  const max = Math.min(quest.frequency.target, limit);
+  const byDoseAlone = weekFrequency(quest, plan.doseLevel, limit, 0, 0);
```

`src/engine/planner/context.ts` (`validatePlannerInput`, `:74`):

```diff
+  if (input.signals.availableWeekdays.length === 0) {
+    throw new EngineError("INVALID_PLAN_INPUT", { field: "availableWeekdays" });
+  }
```

`src/engine/progression/review.ts`:

```diff
@@ nextItemFor (:128)
-  const available = availableDays(quest, input.program.startDate);
+  const available = availableDays(quest, input.program.startDate, input.planner.signals.availableWeekdays);
@@ applyReviewChoices (:367 a :378)
+  const weekdays = planner.signals.availableWeekdays;
   let spreadShift = kept.filter(
-    (item) => item.frequency < availableDays(catalogQuest(item.questId), program.startDate).length,
+    (item) => item.frequency < availableDays(catalogQuest(item.questId), program.startDate, weekdays).length,
   ).length;
 ...
-    const available = availableDays(quest, program.startDate);
-    const frequency = weekFrequency(quest, program.doseLevel, available.length, trainingDays);
+    const available = availableDays(quest, program.startDate, weekdays);
+    const frequency = weekFrequency(
+      quest,
+      program.doseLevel,
+      startDayLimit(quest, available, weekdays),
+      trainingDays,
+    );
```

`nextFrequency` e `addWeekDay` (`ramp.ts:81`, `:121`) não mudam: o teto e o dia novo já vêm da lista filtrada.

### 10.5 Telas: árvore de arquivos

```
app/(onboarding)/questions.tsx                 ← renderiza OptionShortcuts acima do ChoiceList
src/features/onboarding/useQuestionnaire.ts     ← chooseShortcut + step.activeShortcut
src/features/onboarding/questionOptions.ts      ← questionShortcuts(t, question)
src/features/onboarding/OptionShortcuts.tsx     ← novo: fileira de Chips
```

```tsx
// src/features/onboarding/OptionShortcuts.tsx
export interface OptionShortcutsProps {
  shortcuts: readonly ChoiceOption[];   // { value: id, label }
  activeId: string | null;
  disabled?: boolean;
  accessibilityLabelOf: (label: string) => string;
  onSelect: (id: string) => void;
}
// <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
//   {shortcuts.map((s) => <Chip key={s.value} label={s.label} selected={s.value === activeId}
//      disabled={disabled} accessibilityLabel={accessibilityLabelOf(s.label)} onPress={() => onSelect(s.value)} />)}
// </View>
```

```diff
// app/(onboarding)/questions.tsx (entre a dica e o ChoiceList)
       {hint ? <AppText tone="muted">{hint}</AppText> : null}
+      {question.kind === "multiple" && question.shortcuts ? (
+        <OptionShortcuts
+          shortcuts={questionShortcuts(t, question)}
+          activeId={step.activeShortcut}
+          disabled={questionnaire.isSaving}
+          accessibilityLabelOf={(shortcut) => t("questionnaire.shortcutA11y", { shortcut })}
+          onSelect={questionnaire.chooseShortcut}
+        />
+      ) : null}
```

```diff
// src/features/onboarding/useQuestionnaire.ts
+  function chooseShortcut(shortcutId: string): void {
+    if (!ready || question?.kind !== "multiple" || savingRef.current) return;
+    setSaveErrorCode(null);
+    setState({ ...ready, answers: { ...ready.answers, [question.id]: applyShortcut(question, shortcutId) } });
+  }
```

`QuestionnaireStep.activeShortcut` = `question.kind === "multiple" ? matchingShortcut(question, Array.isArray(value) ? value : []) : null`.

### 10.6 i18n

Mesma árvore nos dois idiomas. Use `/i18n-sync`.

```ts
// pt-BR
onboarding: {
  S7: { title: "Qual a sua confiança de cumprir o plano nos dias que você escolheu?" },
  S12: {
    title: "Em quais dias da semana você consegue praticar seus hábitos?",
    options: {
      mon: "Segunda", tue: "Terça", wed: "Quarta", thu: "Quinta",
      fri: "Sexta", sat: "Sábado", sun: "Domingo",
    },
    shortcuts: { work_days: "Dias úteis", mon_wed_fri: "Seg, qua e sex", every_day: "Todos" },
  },
},
questionnaire: { shortcutA11y: "Marcar {{shortcut}}" },

// en
onboarding: {
  S7: { title: "How confident are you that you'll follow the plan on the days you picked?" },
  S12: {
    title: "On which days of the week can you practice your habits?",
    options: {
      mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday",
      fri: "Friday", sat: "Saturday", sun: "Sunday",
    },
    shortcuts: { work_days: "Weekdays", mon_wed_fri: "Mon, Wed and Fri", every_day: "Every day" },
  },
},
questionnaire: { shortcutA11y: "Select {{shortcut}}" },
```

Sem `errors.<CODE>` novo.

### 10.7 Docs

- `docs/SCREENS.md:85` (linha `Question`): acrescentar "S12, depois de S5, pergunta os dias da semana para
  praticar, com atalhos Dias úteis, Seg/Qua/Sex e Todos" e `weekly-availability` na coluna Spec.
- `docs/SCREENS.md:101` e `:139`: "15 a 23" → "16 a 24".
- `docs/PENDING.md`: itens WA-P1 a WA-P3.

### 10.8 Ordem de implementação e commits

1. `feat(engine): ask the weekly practice days in the questionnaire`: `options.ts`, `questions.ts`
   (versão 4, S12), `upgrade.ts` (3 → 4), `signals.ts`, `selection.ts`, `index.ts`, `types.ts`, `constants.ts`
   (`WEEKDAY_NUMBER`), builders e testes WA-R1 a WA-R3, WA-R9 (motor), ajustes de `questionnaire*.test.ts` e
   `answersUpgrade.test.ts`.
2. `feat(engine): keep practice quests on the chosen weekdays`: `schedule.ts`, `goals.ts`, `compose.ts`,
   `edit.ts`, `context.ts`, `errors.ts`, `review.ts`, `planner/index.ts`, `constants.ts`
   (`AVAILABLE_DAYS_START_MARGIN`), testes WA-R4 a WA-R8, WA-R10, WA-R11, WA-R13 e `currentDays.test.ts`.
3. `test(data): read version 3 answers with every weekday`: `AnswersRepository.test.ts` e as fixtures de
   `src/data/__tests__/` que precisarem de S12.
4. `feat(app): weekday shortcuts in the questionnaire`: `OptionShortcuts.tsx`, `useQuestionnaire.ts`,
   `questionOptions.ts`, `app/(onboarding)/questions.tsx`.
5. `feat(i18n): practice days question and new confidence text`: `pt-BR.ts`, `en.ts`,
   `engineKeys.test.ts`, `onboardingTexts.test.ts`.
6. `docs(docs): weekly availability in screens and pending`: `SCREENS.md`, `PENDING.md`.
7. `docs(features): weekly-availability`.

Sem mudança em `health` nem em `ui`.

### 10.9 Pós-entrega e pendências manuais

| Id | Pendência | Quando | Onde |
|----|-----------|--------|------|
| WA-P1 | Quem já tem programa em andamento continua com os 7 dias. Para usar os dias escolhidos, refazer o questionário (Ajustes → Refazer o questionário), o que começa um programa novo. Exportar backup antes, se quiser guardar o atual. | depois de instalar a versão | `PENDING.md` |
| WA-P2 | Um questionário pela metade (rascunho da versão 3) é descartado ao abrir a versão nova; é preciso responder de novo desde a A1. | ao abrir a versão nova | `PENDING.md` |
| WA-P3 | 🔒 No iPhone (Expo Go): conferir a fileira de atalhos na tela da S12 (quebra de linha, fonte nativa), o VoiceOver anunciando o atalho selecionado e, ao longo de uma semana, os lembretes das quests de prática só nos dias escolhidos. | depois do merge | `PENDING.md` |

Não precisa de build novo: o Expo Go pega a mudança. Sem permissão nova do iOS. Rollback: reverter os commits
basta; respostas gravadas na versão 4 ficariam com um campo a mais e uma versão que o código antigo recusa
(`upgradeAnswers` lança `unknown_version`), então reverter depois de responder exige refazer o questionário.

## Perguntas em aberto

Nenhuma bloqueia a implementação: cada uma traz a opção adotada.

| Id | Pergunta | Opções | Adotada | Por quê |
|----|----------|---------|---------|---------|
| WA-Q1 | `wake_on_time` tem alvo 6 (`quests.ts:40`), então a regra literal "alvo menor que 7" o poria na S12, mas o PRODUCT-SPEC lista o sono entre as diárias. | (a) acordar fica fora da S12, todos os dias menos o Dia 1; (b) acordar obedece à S12 | (a), provisória | O 6 vem da exclusão do Dia 1 (`schedule.ts:9`), não de ser prática; o texto do PRODUCT-SPEC põe o sono entre as de 7×. Proposta para o PRODUCT-SPEC: "as de 7× (e `acordar`, que só pula o Dia 1)". |
| WA-Q2 | `focus_block` (só dias úteis) quando a S12 não tem dia útil. | (a) cai nos dias da S12; (b) sai das candidatas; (c) ignora a S12 e fica em dias úteis | (a), provisória | Menor raio: a seleção do plano não muda e nenhuma quest fica sem dia; começa em 1× ou 2×, a opção que pede menos da pessoa. Regra sem origem: precisa de linha no PRODUCT-SPEC. |
| WA-Q3 | Quests de início menor que 7 e alvo 7 (`post_meal_walk` da vaga de movimento, `morning_sunlight`, `balanced_meal`, `journal`, `prepare_tomorrow`, `gaming_limit`) seguem nos 7 dias, mesmo sendo prática nas primeiras semanas. | (a) seguem nos 7 dias, pelo alvo; (b) obedecem à S12 enquanto a frequência for menor que 7 | (a) | É o texto do PRODUCT-SPEC ("frequência menor que 7× no catálogo" e as abstinências entre as de 7×). (b) mudaria a vaga de movimento da `exercise-baseline`. |
| WA-Q4 | Quest flexível (S5 = Turnos ou Caótico) continua contando conclusão em qualquer dia da semana (`progression/rates.ts:30`). A spec diz que "a flexibilidade continua dentro" da S12. | (a) mantém a contagem nos 7 dias; (b) só conta dias da S12 (exige passar a S12 à taxa da revisão) | (a) | O PRODUCT-SPEC § Distribuição na semana ainda diz "vale qualquer dia da semana até cumprir N", e o corte mínimo não pede mudança na taxa. |
| WA-Q5 | Uma linha de ajuda sob a S12 ("Água, sono e limites continuam todos os dias")? | (a) sem linha; (b) com linha | (a) | Fora do corte da spec; evita texto novo sem artboard. Vale rever depois do `/test` se o plano parecer contraditório. |
| WA-Q6 | Com um dia só, todas as quests de prática caem no mesmo dia e o orçamento de S9 (por plano, não por dia) pode passar naquele dia. | (a) aceitar; (b) cortar pelo dia mais cheio | (a) | Regra nova sem origem; fica como observação. |
| WA-Q7 | O PRODUCT-SPEC § Questionário ainda diz "14 a 23 perguntas" e o fluxograma "Base S1–S11". | propor "16 a 24" e "Base S1–S12" | proposta registrada | O `/cycle` não edita o PRODUCT-SPEC. O `SCREENS.md` muda neste pacote. |
