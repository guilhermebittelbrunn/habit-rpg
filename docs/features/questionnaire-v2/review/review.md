# Review: questionnaire-v2

Revisão de uma rodada autônoma do `/cycle` (2026-11-11), sem o usuário na tela. Escopo: o diff da feature (plano em
`analyze/plan.md`, handoff em `develop/handoff.md`, ids `QV-*`). A `onboarding-language-toggle`, que está no mesmo
working tree e já tem revisão própria, ficou de fora; só separei os arquivos que as duas dividem. Li o código,
apliquei o `docs/review-checklist.md`, rodei o `/code-review` nos arquivos da feature e os gates estáticos. O app não
subiu e a suíte não rodou nesta etapa.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/iphone-app-setup` (não protegida, sem upstream; remoto `origin` configurado) |
| Regex do padrão | **inválida** (fora de `<project>/<type>/<title>`) |
| Ação | nenhuma, por instrução do orquestrador: a branch acumula as features da rodada e o usuário decide o nome no fim |
| Nome proposto | `feat/onboarding-journey` (regex OK). Se esta feature sair sozinha: `engine/feat/questionnaire-v2` (regex OK; o motor é a camada principal) |
| Base | `main` (HEAD em `f1582d0`) |
| Índice | só os 9 renames da auditoria do backlog; esta revisão não mexeu nele |

## Revisão — questionnaire-v2

### 🔴 Bloqueante
- Nenhum.

### 🟡 Atenção
- `src/i18n/en.ts:677` — "Joint pain or arthritis" era idêntico à opção do Life Reset
  (`specs/research/life-reset-onboarding.md`, pergunta 9), e o pt-BR era a tradução literal (regra: nenhum texto
  copiado do app de referência; decisão de entrada do plano). **Corrigido** nos dois idiomas.
- `src/i18n/en.ts:732`, `:754`, `:798`, `:824`, `:834` — outras frases iguais ou quase iguais às da referência: D2
  "Late at night" (idêntica; vinha de antes, mas é opção desta pergunta e destoava das outras de D2, que viraram
  "Quando…"), E1 "I'm ready to rebuild" (referência "Ready to rebuild"), S1 "I sleep well and wake up full of
  energy" (referência "I sleep well and wake up refreshed"), S4 "I eat well most days" (referência "I eat healthy
  most days") e S5 "Mostly the same, with a few surprises" (referência "Mostly predictable with some surprises").
  **Corrigido** (tabela abaixo).
- `src/engine/constants.ts:37`, `:151-178` e `src/engine/catalog/quests.ts:6-11` — `MAX_AREA_FOCUS_ANSWERS`,
  `PREFERRED_QUESTS_BY_*` e `GENERAL_LIMITATIONS` implementam regras que ainda não estão no `PRODUCT-SPEC.md`. A
  origem existe (spec `questionnaire-v2`, § Texto proposto, e KB-3 para a quest preferida), e o usuário decidiu na
  entrada que a fatia 3 e as limitações entram. Pelo checklist, regra sem origem seria 🔴; aqui a origem é uma
  proposta ainda não aprovada (QV-Q1). Registrado, sem remover nada. Ver decisão em aberto 2.
- `src/engine/planner/select.ts:54` — a quest preferida entra com a própria pontuação e o corte do passo 6 decide por
  ela (QV-Q8). Com dose baixa, a quest que a pessoa escolheu é a primeira a sair quando pontua menos que a escolhida
  pela pontuação. É o que o plano decidiu, e o caso W1 do `planner.test.ts` depende disso (o `focus_block` preferido
  sai no corte). Registrado como decisão em aberto 3.

### 🟢 Sugestão / nit
- `src/engine/questionnaire/selection.ts:4-8` — o JSDoc de `toggleOption` falava só do "none" exclusivo e tinha uma
  linha de 139 colunas. **Corrigido**: cita também o "nothing" de C2 e quebra em 110 colunas.
- `src/i18n/en.ts:678-681` — "Heart or breathing problem", "Limited mobility", "Pregnancy or postpartum" e "Another
  physical limitation" ficam perto das opções da referência. São nomes genéricos de condição, e os três últimos são
  os rótulos que o usuário decidiu na entrada ("Mobilidade limitada", "Gravidez ou pós-parto", "Outra limitação
  física"). Ficam. "Pornography", "Alcohol" e "Video games" em D1 e V1 são nomes de uma palavra, sem alternativa
  natural.
- `src/engine/planner/preferred.ts:26` — `eligible.some((quest) => quest.id === id)` repete o `isEligible` de
  `select.ts:38`. Só manutenção; fica.
- `src/engine/catalog/quests.ts:6` — `GENERAL_LIMITATIONS` mora no catálogo, não em `constants.ts`. O plano escolheu
  assim (fica ao lado dos `excludeIf` que a usam) e não é número solto. Fica.
- `src/engine/__tests__/catalog.test.ts` ("a limitação geral %s tira corrida, flexões e abdominais") — o
  `toHaveLength(27)` depende do tamanho do catálogo e quebra quando entrar quest nova. Fica (padrão já usado no
  arquivo).
- `src/data/mappers/answersMapper.ts:27` — `rowToStoredAnswers` passa a lançar `EngineError` (`unknown_version`)
  para versão fora de 1 a 2. Hoje nenhuma linha chega assim: o app grava `QUESTIONNAIRE_VERSION`
  (`AnswersRepository.ts:21`, `:53`, `:58`) e o backup só aceita de 1 a `QUESTIONNAIRE_VERSION`
  (`backup/schema.ts:106`). Fica.

### ✅ OK
- Pureza: `upgrade.ts` e `preferred.ts` não leem relógio, não sorteiam e não importam nada de fora de `src/engine`.
  `upgradeAnswers` copia o objeto e não altera a entrada (teste "a subida não mexe nas outras respostas nem no objeto
  recebido").
- Determinismo: a preferida segue a ordem das respostas e, dentro de cada resposta, a ordem das candidatas (arrays).
  Cada tabela aponta só para quests de um pilar (`catalog.test.ts`, QV-R12), então juntar as listas em
  `preferredQuests` não mistura ordem entre perguntas.
- Compatibilidade da versão 1, por leitura:
  - `rowToStoredAnswers` passa todo payload por `upgradeAnswers(payload, row.questionnaire_version)`
    (`answersMapper.ts:27`); a linha gravada não muda.
  - A revisão semanal pega as respostas por `AnswersRepository.getLatest()` e chama `deriveSignals(answers.answers)`
    (`src/features/review/loadReviewInput.ts:43`, `:55`), então recebe o payload já em lista. Perfil e plano vêm das
    próprias tabelas, e o plano em curso não muda.
  - O rascunho da versão 1 continua descartado antes do mapper (`AnswersRepository.ts:42`).
  - O backup exporta a linha crua (o `src/data/backup` não usa o mapper), então um backup exportado guarda a versão e
    o payload como estão no banco, e a importação da versão 1 cai na mesma leitura.
  - A validação da versão 2 aceita o que a conversão produz: lista de um item cabe em `minSelections: 1` e
    `maxSelections: 2`, e `["nothing"]` sozinho não dispara `exclusive_combined` (`validate.ts:21`).
- Ponto de extensão para a `engine-baseline-frequency`: o passo 1 é a função `v1ToV2` (`upgrade.ts:22`), e a
  conversão de B2 entra compondo dentro dela. O teste "existe um passo de subida para cada versão anterior à atual"
  falha se a versão subir sem passo novo.
- Erros: `INVALID_ANSWERS` com o motivo novo `unknown_version`; nenhum `throw new Error` no motor.
- Fronteiras: `src/data` importa do motor (direção permitida); a tela usa `questionHint` de `src/features`, sem regra
  de negócio. Nenhum módulo nativo novo; roda no Expo Go.
- Comentários: `NO_COPING`, `GENERAL_LIMITATIONS`, as tabelas de preferidas e o `pickBest` explicam o porquê, sem
  apontar para o fluxo.
- i18n: chaves novas (`questionnaire.hints.ordered`, `.orderedUpTo`, `onboarding.B4.options.limited_mobility`,
  `.pregnancy_postpartum`, `.other_limitation`) nos dois idiomas, com a mesma estrutura. `onboarding.A2.hint` saiu dos
  dois e não tem mais uso. Os rótulos de opção só aparecem na tela de pergunta (`questionOptions.ts:13`); o S11, que
  também nomeia a âncora em `if-then.tsx:63` e `AnchorTimeList.tsx:31`, não mudou. As traduções dizem a mesma coisa
  nos dois idiomas.
- Consumidores dos sinais renomeados (`healthGoals`, `mindIssues`, `coping`, `workFocuses`, `purposeFocuses`):
  `signals.ts`, `pillars.ts:85` e `preferred.ts`. Nenhuma tela lê esses campos.
- Corte mínimo da spec: as três fatias estão no código. Divergência registrada (QV-Q3): a spec pede frase na primeira
  pessoa em toda opção; A2, B2, B5 e S11 ficaram como estavam, e B4, D1 e V1 ganharam rótulo mais claro sem primeira
  pessoa. A fatia 3 entrou antes da aprovação do texto do `PRODUCT-SPEC.md`, por decisão de entrada do usuário.

Achados do `/code-review` que descartei ou rebaixei depois de ler o código e o plano:
- "Gravidez ou ombro com Ganhar força e academia forçam `strength_training`": `strength_training` não tem filtro
  hoje, e a decisão de entrada diz que força e bike continuam com as limitações gerais. A preferida só antecipa uma
  quest que a pontuação já podia escolher. Fica com o usuário (decisão em aberto 4).
- "As limitações gerais deixam `cycling`, `steps` e `stretching`": mesmo motivo, decisão de entrada.
- "`getDraft` poderia converter o rascunho da versão 1 em vez de descartar": o plano decidiu descartar (§2.3) e há a
  pendência QV-P1. Mudar é comportamento novo.
- "V1 não mostra ordem, mas a ordem decide os 2 vícios do passo 5": QV-Q7, adotado não mexer em V1.
- "D1 sem limite, e um D2 só para todos os vícios": QV-Q6; o D2 único já valia para V1 antes.

### 👁 Verificar no `/test`
- Suíte inteira, inclusive com as frases que esta revisão trocou: o handoff registrou 1287 testes passando antes da
  revisão. Nenhum teste compara os rótulos alterados (procurei os textos em `src/**/__tests__`), mas a paridade e o
  `engineKeys.test.ts` precisam rodar. Repro: `pnpm test`.
- Caso W1 do `planner.test.ts`: o handoff diz que o `focus_block` entra como preferida no passo 3 e sai no corte de
  30 minutos, deixando água, redes e leitura. Repro: `pnpm exec vitest run src/engine/__tests__/planner.test.ts -t W1`.
- QV-T1: frases em 375 × 667 sem cortar nem encostar no selo de ordem. Repro: questionário do zero com Saúde, Mental e
  Disciplina em A2; olhar A1, B1, B3, C1, C2, D2 e S1 a S10, em pt-BR e en. Conferir também as frases novas desta
  revisão: B4 "Articulações doloridas ou artrite", D2 "Quando fica tarde da noite", E1 "Estou pronto para reconstruir
  minha vida" (E1 só com Crise em A2).
- QV-T2: dica "Até 2, a mais importante primeiro" em B1, selos 1 e 2, terceiro toque sem efeito, desmarcar libera. A2
  com "Até 3, a mais importante primeiro".
- QV-T3: em C2, "Não faço nada em especial" limpa as outras opções, e tocar outra depois tira o "Nada".
- QV-T4: D1 com pornografia e álcool, S8 máximo, S9 uma hora ou mais, S6 já disciplinado → "Sem pornografia" e "Sem
  álcool" no plano se–então.
- QV-T5: B4 "Mobilidade limitada" tira caminhada ou corrida, flexões e abdominais do plano e das alternativas da
  revisão do plano.
- QV-T6: só Carreira em A2 e F1 "Quero ler mais" → "Ler" no plano.
- QV-T7: backup com `questionnaire_version: 1`, payload escalar em B1, C2, D1 e F1, programa começado 8 dias antes;
  Ajustes → Importar; a Hoje abre e a revisão da semana 1 grava sem erro. O motor e o repositório têm teste; a tela
  não.
- QV-T8: rascunho da versão 1 no banco (`is_draft = 1`, `questionnaire_version = 1`, sem programa); recarregar; o app
  abre sem erro e o rascunho é sobrescrito ao responder.
- QV-T9: em B1 com duas respostas, trocar o idioma pelo seletor; as duas continuam marcadas na mesma ordem.
- QV-T10: `aria-label` das opções marcadas de D1 é "<frase>, prioridade 1" (`questionnaire.rankA11y`).

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | B4 `joints`: "Articulações doloridas ou artrite" / "Sore joints or arthritis" |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | D2 `late_night`: "Quando fica tarde da noite" / "When it gets late at night" |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | E1 `ready_to_rebuild`: "Estou pronto para reconstruir minha vida" / "I'm ready to put my life back together" |
| `src/i18n/en.ts` | S1 `good`: "I sleep well and start the day with energy"; S4 `healthy`: "Most of my meals are healthy"; S5 `mostly`: "Almost always the same, with the odd surprise" (o pt-BR já era diferente da referência) |
| `src/engine/questionnaire/selection.ts` | JSDoc de `toggleOption` cita o "nothing" de C2 e quebra em 110 colunas |
| `docs/PENDING.md` | QV-P1 a QV-P4 no fim da seção "Aberto" |

## Raio de impacto

- `Answers` (B1, C1, C2, D1, F1 e H1 em lista): `AnswersRepository` e o mapper; `useQuestionnaire` trata a resposta
  pelo tipo da pergunta; o backup copia o JSON cru.
- `QuestionnaireSignals` (campos no plural): `signals.ts`, `pillars.ts`, `preferred.ts`. `loadReviewInput.ts:55` e
  `useOnboardingInputs.ts:30` só repassam.
- `QUESTIONNAIRE_VERSION = 2`: gravações em `AnswersRepository.ts:21`, `:53`, `:58`; comparação do rascunho em `:42`;
  faixa do backup em `backup/schema.ts:106`.
- `selectQuests` com a preferida: `usePlanDraft.ts:63` (plano do onboarding) e `buildPlan` (`planner/index.ts:75`).
  As alternativas da revisão do plano e as sugestões da revisão semanal não passam por `pickBest` e continuam pela
  pontuação (QV-D5).
- `RESTRICTIONS` com 3 ids: opções de B4, `excludeIf` de `push_ups`, `sit_ups` e `walk_run`, chaves de i18n.
- `questionHint`: só `app/(onboarding)/questions.tsx`.
- Rótulos de opção: só a tela de pergunta.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Payload da versão 1 com C2 `"nothing"` convertido e validado (exclusiva numa lista de um item) | aberta, baixa: a validação já é coberta por "Nada em C2 não se combina com outra opção"; falta só o caso convertido |
| A preferida cortada no passo 6 quando pontua menos (QV-Q8) | coberta só pelo caso W1, de forma indireta; o teste "a preferida guarda a própria pontuação para o corte" confere o tipo, não o corte. Aberta, baixa |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem (`docs/PENDING.md`); quando entrarem, B1, C1, D1, F1 e H1 vão em lista |
| `questions.tsx` sem teste unitário | fora de escopo (tela, v1); a passada do `/test` cobre |
| Rótulos trocados nesta revisão | fechada: paridade e `engineKeys.test.ts` cobrem a existência; o sentido foi conferido aqui |

## Decisões em aberto

1. **Nome da branch.** Recomendação: `feat/onboarding-journey` antes do primeiro commit da rodada (`git branch -m`;
   não há upstream). Se cada feature virar PR própria, esta sai em `engine/feat/questionnaire-v2`.
2. **QV-Q1: texto do `PRODUCT-SPEC.md`.** Itens 1 a 5 do § Texto proposto da spec. Até lá, `MAX_AREA_FOCUS_ANSWERS`,
   `PREFERRED_QUESTS_BY_*` e `GENERAL_LIMITATIONS` são provisórias. Recomendação: aprovar como está, para as regras
   ganharem origem no spec do produto.
3. **Preferida no corte do passo 6 (QV-Q8).** Hoje sai pela pontuação, como qualquer outra. Recomendação: manter até
   a aprovação do QV-Q1 e decidir junto. Se a escolha da pessoa deve sobreviver ao corte, a regra muda no
   `lowestScoreIndex` e no caso W1.
4. **Força e bike com limitação geral ou ombro.** `strength_training` não tem filtro, e Ganhar força com academia a
   coloca na frente. Recomendação: manter a decisão de entrada; rever com o QV-Q2 (tabela de preferidas).
5. **Índice não vazio.** Os 9 renames da auditoria precisam do commit `docs(specs)` próprio, ou de
   `git restore --staged`, antes do primeiro commit de código.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 392 files in 101ms. No fixes applied.` (depois das correções) |
| `pnpm typecheck` | saída 0, sem erro (depois das correções) |
| `pnpm test` | não rodado (é do `/test`); o handoff registrou 1287 passando antes da revisão |

## Plano de commits

Ordem da rodada: os commits da `onboarding-language-toggle` entram antes (plano no `review.md` dela). Antes do
primeiro commit, `git diff --cached --stat` tem de sair vazio (decisão 5).

Arquivos divididos com a `onboarding-language-toggle` (os commits dela vêm primeiro e levam só os hunks dela):

- `app/(onboarding)/questions.tsx`, no commit `feat(app)` da toggle: `git add -p`. Hunk 1 (imports): `s`, aceitar só
  o `+import { LanguageToggle }` e recusar a troca para `questionHint, questionOptions`. Aceitar o hunk do
  `progressRow` (contador com o `<LanguageToggle />`) e o do estilo `progressRow`. Recusar `const hint = …` e
  `{hint ? … : null}`. Conferir com `git diff --cached "app/(onboarding)/questions.tsx"`.
- `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, no commit `feat(i18n)` da toggle: `git add -p`, aceitar só o último hunk
  (`language: { … }`) e recusar todos os outros.
- Depois disso, o que sobra nesses três arquivos é só desta feature, e entra com `git add` do arquivo inteiro.
- `docs/SCREENS.md`: a linha `Question` junta as duas features na mesma linha, e o arquivo também tem linhas da
  `journey-summary` e da `milestones`. Não dá para separar por hunk. Aceito juntar num commit `docs(docs)` só, depois
  do código das duas features e antes dos `docs(features)`.

Commits desta feature:

1. `feat(engine): move the questionnaire to version 2 with multiple answers`
   - `src/engine/questionnaire/options.ts`
   - `src/engine/questionnaire/questions.ts`
   - `src/engine/questionnaire/selection.ts`
   - `src/engine/questionnaire/signals.ts`
   - `src/engine/questionnaire/upgrade.ts`
   - `src/engine/questionnaire/index.ts`
   - `src/engine/types.ts`
   - `src/engine/errors.ts`
   - `src/engine/constants.ts`
   - `src/engine/profile/pillars.ts`
   - `src/engine/catalog/quests.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`
   - `src/engine/__tests__/questionnaire.test.ts`
   - `src/engine/__tests__/questionnaireFlow.test.ts`
   - `src/engine/__tests__/profile.test.ts`
   - `src/engine/__tests__/catalog.test.ts`
   - `src/engine/__tests__/planEdit.test.ts`
   - `src/engine/__tests__/fixtures/builders.ts`

   O `constants.ts` entra inteiro (inclusive as tabelas de preferidas), porque o `catalog.test.ts` testa o pilar
   delas; separar pediria `git add -p` em dois arquivos de teste.
2. `feat(engine): let area answers pick the quest in the focus and area steps`
   - `src/engine/planner/preferred.ts`
   - `src/engine/planner/select.ts`
   - `src/engine/planner/index.ts`
   - `src/engine/__tests__/planner.test.ts`
3. `feat(data): read answers saved by the first questionnaire version`
   - `src/data/mappers/answersMapper.ts`
   - `src/data/__tests__/AnswersRepository.test.ts`
   - `src/data/__tests__/BackupRepository.test.ts`
   - `src/data/__tests__/OnboardingRepository.test.ts`
   - `src/data/__tests__/ProfileRepository.test.ts`
   - `src/data/__tests__/ProgramRepository.test.ts`
4. `feat(app): show the answer limit and order hint under each question`
   - `src/features/onboarding/questionOptions.ts`
   - `src/features/onboarding/__tests__/questionHint.test.ts`
   - `app/(onboarding)/questions.tsx` (o que sobrou depois do commit da toggle)
5. `feat(i18n): write the questionnaire options as short sentences`
   - `src/i18n/pt-BR.ts` (o que sobrou depois do commit da toggle)
   - `src/i18n/en.ts` (idem)
6. `docs(docs): add the questionnaire v2 manual checks to PENDING`
   - `docs/PENDING.md`
7. `docs(docs): update the onboarding rows of the screen inventory` (compartilhado, ver acima)
   - `docs/SCREENS.md`
8. `docs(features): questionnaire-v2`
   - `docs/features/questionnaire-v2/STATE.md`
   - `docs/features/questionnaire-v2/analyze/plan.md`
   - `docs/features/questionnaire-v2/develop/handoff.md`
   - `docs/features/questionnaire-v2/review/review.md`

   Varredura feita: nenhum token, senha ou dado de saúde real nesses arquivos.

Fora desta feature: `specs/questionnaire-v2.md` e `specs/research/life-reset-onboarding.md` (novos, não rastreados)
vão no bloco `docs(specs)` da rodada, junto com o `specs/BACKLOG.md`.

Commits realizados: _(o orquestrador preenche)_

Título de PR sugerido (se sair sozinha): `feat(engine): questionnaire v2 with sentence options and multiple answers`.
