# Revisão: dias da semana disponíveis para os hábitos

Escopo: só o que a `weekly-availability` mudou, medido contra o snapshot `after-exercise-baseline` (38 arquivos).
A `health-no-simulated-data` e a `exercise-baseline`, empilhadas antes no mesmo working tree, já foram revisadas e
ficaram de fora. Rodada autônoma do `/cycle`: nada foi commitado e nenhuma branch foi criada ou renomeada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/health-baseline-movement-and-practice-days`, a partir de `main`; passa no regex |
| Por quê | a branch carrega três features de camadas diferentes, então o `project` fica de fora. Substitui `feat/no-simulated-health-and-movement-slot`, proposto na revisão da `exercise-baseline`. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Onde | Problema | Ação |
|------|----------|------|
| `app/(onboarding)/questions.tsx:112` e `src/i18n/__tests__/engineKeys.test.ts:44` | O `t` é tipado pelo dicionário (`src/i18n/i18next.d.ts`), então a tela com `questionnaire.shortcutA11y` não passa no `pnpm typecheck` sem o commit do i18n. E o teste de chaves do motor falha enquanto a S12 existir sem rótulos. Na ordem padrão (engine → data → app → i18n), dois commits ficariam vermelhos | O plano de commits põe o i18n primeiro. Ver "Decisões em aberto" |
| `docs/PRODUCT-SPEC.md:68` e `:81` | Ainda dizem "14 a 23 perguntas" e "Base S1–S11". Com B2 para todos e a S12, são 16 a 24 e S1–S12 | Sem edição: o `/cycle` não mexe no PRODUCT-SPEC. A proposta está em WA-Q7 |
| `.context/feature-diff.sh` (ferramenta local da rodada, fora do git) | Com `-- <caminho>`, o script passava os dois trees depois do `--`, e o git os lia como caminhos: o diff mostrava a pilha inteira contra o índice, não só a feature | Corrigido: os trees vêm antes dos argumentos. Conferido com `--stat` (38 arquivos) e com `-- src/engine/constants.ts` (só as 14 linhas desta feature) |

### 🟢 Sugestão / nit

- `src/engine/planner/schedule.ts:40-47`: `startDayLimit` desconta a margem do número de dias marcados na S12, não dos
  dias em que a quest pode cair. Para `focus_block` com S12 de segunda a sábado, o teto fica em 5, os cinco dias
  úteis, e a rampa não tem dia para somar. É o que o PRODUCT-SPEC diz ("o número de dias marcados menos 1"), e o
  `focus_block` já começa no alvo (5×), então nada muda na prática. Mantido.
- `src/features/onboarding/usePlanText.ts:23`: com seg, qua e sex, a maior opção de "você já faz isso?" passa a ser
  2, e o texto dela vira "2 ou mais". Lê bem, porque quem já faz 3 fica em 2 (teste WA-R6 em `currentDays.test.ts`).
  Mantido; vale olhar no `/test`.

### ✅ OK

- Pureza do motor: nenhum `Date.now()`, `new Date()` sem argumento, `Math.random()` nem import de fora do motor.
- Origem das regras: PRODUCT-SPEC § Questionário (S7 em `:115`, S12 em `:120`) e § Distribuição na semana › Dias
  disponíveis (`:257`). Constantes nomeadas: `WEEKDAY_NUMBER` e `AVAILABLE_DAYS_START_MARGIN` em `constants.ts`;
  `WEEKDAYS` e `WEEKDAY_SHORTCUTS` em `questionnaire/options.ts`.
- Os 5 chamadores de `availableDays` passam os dias da S12: `compose.ts:37`, `edit.ts:76`, `review.ts:128`,
  `review.ts:369` e `review.ts:377`. Nenhum chamador fora do motor (busca em `src/features`, `src/data`,
  `src/state` e `app`).
- Com os 7 dias nada muda: para quest que obedece, o alvo é no máximo 6 e o teto novo é 6, então
  `min(alvo, teto)` dá o mesmo valor; as que não obedecem usam `available.length` como antes. O teste "WA-R6: com os
  7 dias, o teto de início não corta nenhuma quest do catálogo" cobre todas as quests, os 7 dias de início e as 4
  doses.
- Lista das 14 quests que obedecem (WA-R4) conferida contra o catálogo, rodando `followsAvailableWeekdays` sobre
  `QUEST_CATALOG`. `post_meal_walk` (alvo 7) e `wake_on_time` ficam de fora, como a regra pede.
- Ciclo seguinte: `nextCycle.ts:58` desloca os dias pelo novo Dia 1 (`shiftWeekDays`) e a revisão do ciclo novo
  recalcula `availableDays` a partir da nova data, então os dias da semana se mantêm.
- Upgrade 3 → 4 (`upgrade.ts:41-43`) só preenche S12 quando falta e não muda o objeto recebido. A leitura não
  reescreve a linha (`answersMapper.ts:23`). O rascunho de outra versão é descartado (`AnswersRepository.ts:42`).
  O "Refazer o questionário" começa com rascunho vazio (`useRedoQuestionnaire.ts:44`), então não herda os 7 dias.
- Backup: `schema.ts:108` aceita versões de 1 a `QUESTIONNAIRE_VERSION` (agora 4). Um payload restaurado com dia
  inválido na S12 cai em `validateAnswers` (`validate.ts:13`) antes de virar sinal.
- `OptionShortcuts.tsx`: só `space[2]` de tokens, nenhuma cor, rótulo e rótulo de acessibilidade vindos do i18n,
  `aria-selected` herdado do `Chip`. A tela não decide nada: o atalho ativo e a seleção saem de
  `matchingShortcut`/`applyShortcut` do motor, chamados pelo hook.
- i18n: as chaves novas existem em pt-BR e en com a mesma árvore; o `en.ts` é tipado pelo `Dictionary`.
- Comentários: os três novos no código explicam regra de negócio, sem citar plano, handoff ou ID.

## Afirmações do handoff

| Afirmação | Veredito |
|-----------|----------|
| Desvio do WA-T4: flexões no nível 2 não mostram "você já faz isso?" com seg, qua e sex | Confirmado por leitura: início 2, teto 2, e `edit.ts:79` devolve `null` quando `max <= byDoseAlone` |
| Na tela, a fileira aparece por `shortcuts.length > 0` | Confirmado em `questions.tsx:107` |
| Só três fixtures literais precisaram mudar | Confirmado: as de `planEdit` usam `answersBuilder` (que já traz a S12), a `ANSWERS` do `AnswersRepository` passa pelo upgrade e a do `ProfileRepository` não deriva sinais |
| 5 testes WA-R3 | Confirmado (contagem em `questionnaire.test.ts`) |
| `pnpm gates` com 2002 testes, smoke do bundle web | Não medido aqui (o brief manda não rodar a suíte nem subir o app) |

## Raio de impacto

- `QuestionnaireSignals.availableWeekdays` é obrigatório: quem monta sinais à mão precisa do campo. No código de
  produção só `deriveSignals` monta; nos testes, `signalsBuilder` e `ProgramRepository.test.ts`.
- `weekFrequency` trocou o nome do 3º parâmetro para `dayLimit`, sem mudar o tipo.
- `QUESTIONNAIRE_VERSION = 4` atinge `AnswersRepository` (rascunho), `answersMapper` (upgrade) e o `schema.ts` do
  backup.
- `MultipleQuestion.shortcuts` é opcional; só a S12 tem. `questionShortcuts` devolve lista vazia para as outras.

## Verificar no `/test`

- WA-T1 a WA-T3: a S12 depois da S5, com os três atalhos e os 7 dias; "Continuar" desabilitado sem dia marcado;
  atalho destacado só quando a seleção bate exatamente; S7 com o texto novo nos dois idiomas.
- WA-T4: com seg, qua e sex e Dia 1 numa segunda, as quests de prática marcam só seg, qua e sex no se–então; água e
  redes, os 7 dias. Procurar "você já faz isso?" em abdominais (ou flexões no nível 1), com máximo "2 ou mais".
- WA-T5 e WA-T6: dias úteis sem fim de semana no se–então e no resumo da jornada; só sábado monta o plano sem erro,
  com as quests de prática em 1×.
- WA-T7: rótulo "Marcar …"/"Select …" e `aria-selected` nos chips; os dias como `checkbox`.
- Fileira de chips em 375 pt nos dois idiomas: "Mon, Wed and Fri" é o rótulo mais longo; deve quebrar de linha
  sem cortar.
- Repro do fallback do `focus_block`: A2 com Carreira, S12 só sábado e domingo; o bloco de foco aparece nesses dois
  dias.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `chooseShortcut` e `activeShortcut` do hook não têm teste unitário | fora de escopo: telas e hooks não têm teste unitário na v1; a lógica está em `applyShortcut`/`matchingShortcut`, cobertos por WA-R3 |
| Restauração de backup com respostas da versão 4 e S12 diferente dos 7 dias | aberta, baixa: o backup só valida o JSON, e `deriveSignals` valida a S12 depois; o caminho é o mesmo das outras perguntas |

## Decisões em aberto

- **Ordem dos commits.** Recomendo i18n → engine (com os dois testes de `src/data` que quebram com o motor) →
  `test(data)` → `test(i18n)` → app → docs → features. Assim cada commit passa no `typecheck` e na suíte, e cada um
  continua numa camada só. O custo é tirar o i18n do fim da ordem padrão. Alternativa: manter engine → data → app →
  i18n e aceitar dois commits vermelhos (o teste de chaves no engine e o `typecheck` no app).
- **Um commit só de engine.** O handoff propunha dois (pergunta e distribuição), mas `constants.ts`, `types.ts`,
  `planner.test.ts` e `questionnaire.test.ts` têm partes dos dois, e o conteúdo de cada commit sai do snapshot por
  arquivo. Recomendo juntar, como na `exercise-baseline`.
- **Nome da branch:** `feat/health-baseline-movement-and-practice-days` para as três features.
- WA-Q1 a WA-Q7 do plano seguem abertas, com a opção adotada já implementada.

## Gates

| Comando | Resultado (medido nesta revisão) |
|---------|----------------------------------|
| `pnpm check` | 469 arquivos, nenhum erro, nenhuma correção |
| `pnpm typecheck` | `tsc --noEmit` sem erro |
| `pnpm test` | não rodado, por instrução do brief; nenhuma mudança minha em código |

A skill `/code-review` não rodou: o diff do working tree soma três features. A busca de bugs foi feita lendo o diff
desta feature arquivo por arquivo.

## Correções aplicadas

- `docs/PENDING.md`: três itens novos (refazer o questionário para usar os dias; rascunho da versão 3 descartado;
  conferência no iPhone dos atalhos, do VoiceOver e dos lembretes).
- `.context/feature-diff.sh` (fora do repo): os trees passam antes dos argumentos do `git diff`.

## Plano de commits

Arquivos também alterados por features anteriores da pilha: `src/engine/constants.ts`, `src/engine/types.ts`,
`src/engine/planner/context.ts`, `src/engine/planner/goals.ts`, `src/engine/progression/review.ts`,
`src/engine/questionnaire/questions.ts`, `src/engine/questionnaire/upgrade.ts`, os testes do motor,
`src/data/__tests__/OnboardingRepository.test.ts`, `src/i18n/*.ts`, `docs/SCREENS.md` e `docs/PENDING.md`. O
conteúdo de cada commit sai do snapshot desta feature.

1. `feat(i18n): practice days question and new confidence text`
   - `src/i18n/pt-BR.ts`
   - `src/i18n/en.ts`
   - `src/i18n/__tests__/onboardingTexts.test.ts`
2. `feat(engine): ask the practice weekdays and keep practice quests on them`
   - `src/engine/questionnaire/options.ts`
   - `src/engine/questionnaire/questions.ts`
   - `src/engine/questionnaire/selection.ts`
   - `src/engine/questionnaire/signals.ts`
   - `src/engine/questionnaire/upgrade.ts`
   - `src/engine/types.ts`
   - `src/engine/constants.ts`
   - `src/engine/errors.ts`
   - `src/engine/planner/schedule.ts`
   - `src/engine/planner/goals.ts`
   - `src/engine/planner/compose.ts`
   - `src/engine/planner/edit.ts`
   - `src/engine/planner/context.ts`
   - `src/engine/planner/index.ts`
   - `src/engine/progression/review.ts`
   - `src/engine/__tests__/fixtures/builders.ts`
   - `src/engine/__tests__/questionnaire.test.ts`
   - `src/engine/__tests__/questionnaireFlow.test.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`
   - `src/engine/__tests__/planner.test.ts`
   - `src/engine/__tests__/currentDays.test.ts`
   - `src/engine/__tests__/weeklyReview.test.ts`
   - `src/engine/__tests__/nextCycle.test.ts`
   - `src/data/__tests__/OnboardingRepository.test.ts` (o rascunho sem S12 deixa de passar em `deriveSignals`)
   - `src/data/__tests__/ProgramRepository.test.ts` (sinais montados à mão precisam de `availableWeekdays`)
3. `test(data): read version 3 answers with every weekday`
   - `src/data/__tests__/AnswersRepository.test.ts`
4. `test(i18n): require a label for every questionnaire shortcut`
   - `src/i18n/__tests__/engineKeys.test.ts`
5. `feat(app): weekday shortcuts in the questionnaire`
   - `src/features/onboarding/OptionShortcuts.tsx`
   - `src/features/onboarding/questionOptions.ts`
   - `src/features/onboarding/useQuestionnaire.ts`
   - `app/(onboarding)/questions.tsx`
6. `docs(docs): practice days in screens and pending items`
   - `docs/SCREENS.md`
   - `docs/PENDING.md`
7. `docs(features): weekly-availability`
   - `docs/features/weekly-availability/STATE.md`
   - `docs/features/weekly-availability/analyze/plan.md`
   - `docs/features/weekly-availability/develop/handoff.md`
   - `docs/features/weekly-availability/review/review.md`
   - (e os artefatos do `/test`, quando existirem)

A suíte não foi medida em cada commit intermediário; a ordem acima foi escolhida pela leitura das dependências
(tipos do dicionário e o teste de chaves do motor). Varri `docs/features/weekly-availability/` por dado sensível:
nada.

Título de PR sugerido (para as três features): `feat(engine): honest health baseline, a movement slot and practice
weekdays`.

Commits realizados: _(o orquestrador preenche)_
