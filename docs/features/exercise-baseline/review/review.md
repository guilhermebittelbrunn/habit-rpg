# Revisão: movimento garantido para quem é sedentário

Escopo: só o que a `exercise-baseline` mudou, medido contra o snapshot `after-health-no-simulated-data`
(`.context/feature-diff.sh after-health-no-simulated-data --stat`). A `health-no-simulated-data`, empilhada antes
no mesmo working tree, já foi revisada e ficou de fora. Rodada autônoma do `/cycle`: nada foi commitado e nenhuma
branch foi criada ou renomeada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/no-simulated-health-and-movement-slot`, a partir de `main`; passa no regex |
| Por quê | a branch carrega duas features de camadas diferentes (`health-no-simulated-data` e `exercise-baseline`), então o `project` fica de fora. Substitui o `feat/health-no-simulated-data` proposto na rodada anterior. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Revisão: exercise-baseline

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `docs/SCREENS.md:101` e `:139`: a contagem de perguntas continuava "14 a 23". Com B2 para todos, o mínimo é 15
  (teste `questionnaire.test.ts` "mostra entre 15 e 23 perguntas…"). Corrigido para "15 a 23". O
  `docs/PRODUCT-SPEC.md:68` também diz 14 e fica como está, porque o `/cycle` não edita o PRODUCT-SPEC; o texto
  proposto já está em EB-Q4.
- `src/engine/__tests__/planEdit.test.ts:259`: o nome do teste diz "Sem álcool passa pelo corte", mas com só
  Disciplina em A2 o plano tem 7 quests no limite de 7 da dose 4, e o corte não roda (o handoff declara isso no
  desvio 2). A parte "passa pelo corte" ficou sem prova nesse teste. O resto do teste (gatilho, substituto, o
  ambiente saindo junto com o vício) continua valendo. O corte com vícios segue coberto em `planner.test.ts`
  ("o corte tira o Ajustar o ambiente junto com a última quest de vício" e "o Ajustar o ambiente fica quando o
  corte deixa outra quest de vício"), mas nenhum teste prova uma abstinência sobrevivendo a um corte que roda.
  Não corrigi porque criar ou reescrever teste é do `/test`. Ver "Lacunas de teste".

### 🟢 Sugestão / nit

- `src/engine/planner/score.ts:13`: o docstring de `ScoreContext.covered` dizia "atributos treinados pelas quests
  escolhidas até aqui", o que deixou de ser verdade com EB-R4. Ajustado para dizer que a base universal fica de
  fora e apontar `coveredAttributes`.
- `src/engine/__tests__/weeklyReview.test.ts:628` ("escolhas montadas passam no applyReviewChoices"): o destino da
  troca saiu do id fixo `prepare_tomorrow` e passou a vir de `swapOptionsFor`. O teste prova o mesmo contrato
  (a troca montada chega ao `applyReviewChoices` com origem `swap`), e as listas exatas de troca continuam fixadas
  nos testes vizinhos (`:248`, `:587`, `:596`). Mantido.
- `src/engine/constants.ts:162`: `LOW_IMPACT_RESTRICTIONS` tem só joelho e quadril, como diz o PRODUCT-SPEC
  › Vaga de movimento. "Articulações", "Tornozelo" e "Coração ou respiração" mantêm `post_meal_walk`. Está
  conforme a regra; registro só para quem for mexer na lista.

### ✅ OK

- Pureza do motor: nenhum `Date.now()`, `new Date()` sem argumento, `Math.random()` ou import de fora do motor nas
  mudanças.
- Origem das regras: EB-R1 a EB-R6 apontam para PRODUCT-SPEC § Questionário e § Montagem do plano (Vaga de
  movimento e Pontuação, `docs/PRODUCT-SPEC.md:93` e `:228-238`). EB-R7 não tem origem no PRODUCT-SPEC e está
  marcada como provisória (EB-Q1), como manda a política do `/cycle`.
- Constantes nomeadas: `MOVEMENT_SLOT_TRAINING_DAYS`, `MOVEMENT_QUEST`, `LOW_IMPACT_MOVEMENT_QUEST`,
  `LOW_IMPACT_RESTRICTIONS` em `constants.ts`; `B2_FOR_UNANSWERED_V2` local em `upgrade.ts:36`, ao lado de
  `BECAME_MULTIPLE_IN_V2`.
- Vaga de movimento (`select.ts:76-77`, `:111`): entra depois do sono, com `score: null`, então
  `lowestScoreIndex` nunca a escolhe; foco, áreas e vícios pulam a quest porque já está selecionada. As duas
  quests são `NO_FILTERS`, então `isEligible` sempre passa hoje (EB-D7 é só defesa).
- `coveredAttributes` (`context.ts:66`): o filtro da base vale para seleção, alternativas do passo 8
  (`alternatives.ts:25`) e sugestão da revisão semanal (`review.ts:179`). Conferi no catálogo que água (CON, STR)
  e redes (FOC, DIS) cobrem os dois atributos de toda quest de Body, o que confirma o comentário do porquê.
- `PlanStep` ganhou `"movement"`, e nenhum lugar grava, valida ou mostra o passo: procurei em `src/data`,
  `src/features`, `src/state` e `app/`. `edit.ts:31` herda o passo na troca.
- Upgrade v2 → v3 (`upgrade.ts:39`): devolve objeto novo e não toca no recebido; B2 respondido passa igual. A
  cadeia v1 → v3 também preenche B2 ausente.
- Revisão semanal de programa antigo: `loadReviewInput.ts:56` rederiva só os sinais; perfil, baseline e fonte
  vêm do perfil gravado. `trainingDays` só é lido por `currentTrainingDays` (`training.ts:10`), e `days_0` dá 0,
  como o `null` de antes. Pilares e tipo de reset não são recalculados. A vaga só existe em `selectQuests`, que
  a revisão não chama.
- Backup: `backup/schema.ts:108` aceita `questionnaire_version` de 1 até `QUESTIONNAIRE_VERSION`, então sobe
  para 3 sozinho, e a linha importada passa pelo upgrade na leitura (`answersMapper.ts:27`). O formato do
  payload não mudou, e `schemaVersion` também não precisava subir.
- Rascunho: `AnswersRepository.ts:42` ignora rascunho de outra versão, e `saveDraft` sobrescreve a linha velha
  (UPDATE antes do INSERT). O "Refazer o questionário" grava `{}` quando `getDraft` volta `null`
  (`useRedoQuestionnaire.ts:44`). Sem perda além do que EB-P1 avisa.
- Nenhum outro consumidor rederiva sinais de respostas gravadas: `deriveSignals` fora do motor só aparece em
  `loadReviewInput.ts` e `useOnboardingInputs.ts` (este lê o rascunho da versão atual).
- Nenhuma migration, nenhum módulo nativo, nenhuma chave de i18n. B2 continua com `onboarding.B2.*` nos dois
  idiomas, e nada na tela lê `question.block`.
- Corte mínimo da spec: B2 no bloco base, vaga protegida, pontuação sem a base e o caso reproduzido com teste.
  O ramo da esteira ficou fora, como a spec manda (é da `exercise-modality-treadmill`).
- Testes alterados (32): cada mudança de expectativa bate com a explicação da seção 9.2 do plano. Nenhum foi
  apagado ou pulado. "corta a candidata de menor pontuação" (`planner.test.ts:509`) ficou mais forte: agora
  também confere que a quest cortada tem a menor pontuação.
- Desvios do handoff:
  1. `OnboardingRepository.test.ts`: a causa real era EB-R4 (`reading` saiu da sugestão W1), não só a falta de
     B2. O helper passou a trocar a primeira quest de foco e a asserção usa essa quest. A intenção (troca gravada
     com origem `plan`) continua. Procede.
  2. `planEdit.test.ts:259`: com só Disciplina não existe B3, e `obstaclePlan` cai no D2 (`obstacles.ts:14`), o
     que justifica `cue: "late_night"`. O ramo B3 continua coberto em `obstacles.test.ts`. Procede, com a
     ressalva do 🟡 acima sobre o corte que não roda.
  3. `planner.test.ts` "corta a candidata de menor pontuação": a asserção extra impede que o teste fique igual ao
     de empate. Procede.

### 👁 Verificar no `/test`

- EB-T1: sem Saúde, B2 aparece depois de D2 ou V1 e antes de S1, e com Nenhum a revisão do plano mostra
  "Caminhar depois de uma refeição" / "Walk after a meal". Repro: A2 = Saúde mental e Disciplina; B2 Nenhum;
  S8 Leve; S6 Preciso de estrutura; S7 5.
- EB-T2 e EB-T3: o caso reproduzido sai com água, redes, acordar e a caminhada (âncora Almoço, 2×, 5 min); com B4
  Joelho, "Alongamento ou mobilidade" / "Stretching or mobility".
- EB-T4: com Saúde, B1, B3, B4 e B5 seguidos, e B2 só depois, no começo do bloco base.
- EB-T5: com A2 = só Carreira, o contador mostra 15 no total ("1 de 15" / "1 of 15").
- EB-T6: na revisão do plano, a caminhada da vaga oferece alternativas de Body, pode ser removida, e o plano
  confirma sem erro até a Hoje.
- A tela `Question` renderiza B2 no meio do bloco base sem quebra de layout no iPhone SE (a leitura do código só
  confirma que ela não depende de `block`).
- Rascunho da versão 2 (EB-P1): um rascunho gravado com `questionnaire_version = 2` deve ser ignorado, e o app
  começa na A1 sem tela de erro. Repro: no `pnpm web`, responder até S1, trocar a versão da linha `is_draft = 1`
  para 2 no banco do navegador e recarregar. Se não der para semear essa linha, o ponto fica 🔒 e vai para o
  EB-P1 no aparelho.

## Raio de impacto

- `coveredAttributes` muda a pontuação de toda candidata em três lugares: seleção do plano, alternativas da revisão
  do plano e sugestão da revisão semanal. Efeito medido nos testes: Bloco de foco, Flexões, Caminhada ou corrida e
  as demais quests de Body e Drive cujos atributos a base cobria passam a ganhar os 0,2. O caso W1 troca Leitura
  por Bloco de foco; as trocas sugeridas para Leitura passam a ser Bloco de foco e Planejar o dia. Programas em
  andamento veem isso na revisão semanal (sugestão e trocas), sem mudar o plano gravado.
- B2 para todos muda o perfil de quem não marca Saúde: delta de Body (`pillars.ts:80`), tipo Starter com Nenhum
  (`resetType.ts:12`) e dose um nível abaixo. Só vale para questionário novo ou refeito (EB-Q5).
- `QUESTIONNAIRE_VERSION` 3: lido por `AnswersRepository` (gravação e rascunho) e `backup/schema.ts:108`.
- `PLAN_STEPS` com `"movement"`: só o motor e os testes usam.
- Consumidores na tela: nenhum arquivo de `app/`, `src/features` ou `src/i18n` mudou.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `docs/SCREENS.md:101`, `:139` | "14 a 23" virou "15 a 23" perguntas |
| `src/engine/planner/score.ts:13` | docstring de `ScoreContext.covered` diz que a base universal fica de fora |
| `docs/PENDING.md` (seção Aberto) | itens EB-P1 (rascunho da versão 2 descartado) e EB-P2 (revisão semanal de programa antigo com B2 lido como Nenhum) |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Nenhum teste prova uma abstinência sobrevivendo a um corte que roda; o de `planEdit.test.ts:259` deixou de cortar | aberta, para o `/test`: renomear o teste ou ajustar S9 até o corte rodar e conferir que `no_alcohol` fica |
| Fixtures `life-reset-run-1/2` | fora de escopo: não existem (pendência no `PENDING.md`) |
| Leitura de respostas da versão 2 pela `AnswersRepository` (só o upgrade puro é testado na versão 2) | aberta, baixa: os testes de versão 1 em `AnswersRepository.test.ts:76` já passam pela cadeia inteira até a 3; EB-P2 cobre no aparelho |

## Decisões em aberto

- Nome da branch: `feat/no-simulated-health-and-movement-slot` (recomendado) para as duas features.
- Commits do motor: o handoff propunha três (B2 para todos, pontuação sem a base, vaga de movimento). Como o
  conteúdo de cada commit sai do snapshot por arquivo e `planner.test.ts` tem testes da pontuação e da vaga, os
  dois últimos viram um só. Alternativa: manter separados com `planner.test.ts` inteiro no da vaga, deixando o
  commit da pontuação com a suíte vermelha. Recomendo juntar.
- EB-Q1 a EB-Q5 do plano seguem abertas, com a opção adotada já implementada.

## Gates

| Comando | Resultado (medido nesta revisão) |
|---------|----------------------------------|
| `pnpm check` | 468 arquivos, nenhum erro, nenhuma correção |
| `pnpm typecheck` | `tsc --noEmit` sem erro |
| `pnpm test` | não rodado aqui, por instrução do brief; o handoff mediu 1956 passed antes das minhas mudanças, que só tocam docstring e docs |

A skill `/code-review` não rodou: o diff do working tree soma duas features. A busca de bugs foi feita lendo o
diff desta feature arquivo por arquivo.

## Plano de commits

Arquivos também alterados pela `health-no-simulated-data`: `src/engine/constants.ts`,
`src/engine/planner/context.ts`, `src/engine/__tests__/fixtures/builders.ts`, `src/engine/__tests__/planner.test.ts`,
`src/engine/__tests__/planEdit.test.ts`, `src/engine/__tests__/progression.test.ts`,
`src/engine/__tests__/answersUpgrade.test.ts`, `src/data/__tests__/OnboardingRepository.test.ts`,
`docs/SCREENS.md` e `docs/PENDING.md`. O conteúdo de cada commit sai do snapshot desta feature.

1. `feat(engine): ask every person how many days a week they exercise`
   - `src/engine/questionnaire/questions.ts`
   - `src/engine/questionnaire/upgrade.ts`
   - `src/engine/__tests__/fixtures/builders.ts`
   - `src/engine/__tests__/questionnaire.test.ts`
   - `src/engine/__tests__/questionnaireFlow.test.ts`
   - `src/engine/__tests__/answersUpgrade.test.ts`
2. `feat(engine): keep a movement quest and leave the base out of the new attribute bonus`
   - `src/engine/types.ts`
   - `src/engine/constants.ts`
   - `src/engine/planner/context.ts`
   - `src/engine/planner/score.ts`
   - `src/engine/planner/select.ts`
   - `src/engine/__tests__/planner.test.ts`
   - `src/engine/__tests__/planEdit.test.ts`
   - `src/engine/__tests__/progression.test.ts`
   - `src/engine/__tests__/weeklyReview.test.ts`
3. `test(data): answer B2 in the onboarding draft fixture`
   - `src/data/__tests__/OnboardingRepository.test.ts`
4. `docs(docs): question count and pending items for the movement slot`
   - `docs/SCREENS.md`
   - `docs/PENDING.md`
5. `docs(features): exercise-baseline`
   - `docs/features/exercise-baseline/STATE.md`
   - `docs/features/exercise-baseline/analyze/plan.md`
   - `docs/features/exercise-baseline/develop/handoff.md`
   - `docs/features/exercise-baseline/review/review.md`
   - (e os artefatos do `/test`, quando existirem)

A suíte não foi medida em cada commit intermediário: entre o 1 e o 3 os testes de dados podem falhar, porque o
`DRAFT` sem B2 deixa de passar na validação. Varri `docs/features/exercise-baseline/` por dado sensível: nada.

Título de PR sugerido (para as duas features): `feat(engine): honest health baseline and a movement slot for
people who do not exercise`.

Commits realizados: _(o orquestrador preenche)_
