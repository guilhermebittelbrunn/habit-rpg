# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria (`/spec --sync`): 2026-11-13, incremental, no fim de uma madrugada de `/cycle` autônomo.
`origin/main` continua em `3f0689d` (PR #4) e nada entrou em `main` desde a auditoria completa de 2026-11-12.
A madrugada levou sete features ao working tree, todas sem commit nem merge: `quantity-progress`,
`art-today-states`, `art-character-identity`, `milestones-phases` (fatia 2 da `milestones`), `art-milestones`,
`app-icon-splash` e `baseline-current-frequency` (fatia 2 da `engine-baseline-frequency`). Por isso nenhuma spec
virou `done`: uma spec só fecha com o corte no código **e** em `main`. Esta rodada leu os `STATE.md`,
`review/review.md` e `test/report.md` de cada uma, conferiu as referências no código, corrigiu a deriva de
referência em sete specs e regravou a fila para depois do merge.

Auditorias anteriores: a completa de 2026-11-12, contra `3f0689d`, conferiu cada item do corte das cinco
features da PR #4, arquivou três specs e corrigiu referências de linha. A incremental do mesmo dia criou as três
specs de arte (`art-today-states`, `art-character-identity`, `art-milestones`) e corrigiu o `contends_on` delas.

## Contadores

Specs em `specs/`, pelo `status` gravado em cada arquivo depois desta auditoria:

| status | quantidade |
|--------|-----------|
| approved | 1 |
| proposed | 0 |
| in-progress | 8 |
| deferred | 1 |
| rejected | 0 |
| superseded | 0 |
| **total** | **10** |

Entregues e arquivadas em `docs/features/`: 19 specs (7 até a PR #2, 9 da PR #3 e 3 da PR #4). Subtarefas
de épico entregues: 3, as três da `rules-engine`. Fatias entregues de specs ainda abertas: 2.

As sete `in-progress` com feature da madrugada estavam `approved` na auditoria anterior (seis delas) ou já
`in-progress` (`quantity-progress`, e as duas fatias). O `/analyze` de cada uma mudou o status; esta auditoria só
confirmou.

## Em andamento com feature ativa

Todas no working tree, sem commit, na branch `guilhermebittelbrunn/cycle-command-v2`. A coluna `/test` repete o
que o `STATE.md` e o `test/report.md` mostram; onde não há relatório, está escrito.

| id | feature | o que entregou do corte | o que ficou fora | `/test` |
|----|---------|-------------------------|------------------|---------|
| [`quantity-progress`](quantity-progress.md) | `quantity-progress` | água com "+250 ml", "−" e barra no card e na sequência; conclui na meta do dia com o XP normal; desfazer tira um passo. Migration `0008` (`quest_amounts`), backup no formato 8 | passos e outras quests de quantidade (fora do corte da spec) | `done`: nenhum ❌, 1 🔒 (`0008` no iPhone, QP-P1); 1.461 testes. Achados baixos A1 e A2. RV-D1 pede decisão |
| [`art-today-states`](art-today-states.md) | `art-today-states` | as sete artes nos cinco lugares (dia difícil, resgate, dia completo, abertura da revisão, folha de energia), com fallback | rótulos de acessibilidade por arte: as artes ficaram decorativas (ATS-Q4) | `done`: 18 ✅, 3 🔒 (ATS-P1), nenhum ❌; 1.470 testes. Achado baixo A1 |
| [`art-character-identity`](art-character-identity.md) | `art-character-identity` | 14 artes: quatro faixas, `avatar` de fallback, retrato da classe no resultado e no Perfil, `welcome` de fundo | o selo da classe ficou acima de "Nível N", não ao lado (ACI-Q8) | `done` depois do reteste: o D1 (rosto cortado nas boas-vindas) foi corrigido na rodada 2 do `review` e medido a 390 e 375 pt nos dois idiomas; 1.479 testes; 3 🔒 (ACI-P1) |
| [`milestones`](milestones.md), fatia 2 | `milestones-phases` | tela de fase nos Dias 22 e 45, rótulo "Dia N de 66 · fase" no Insight, rota `/cycle-end` com o resumo do ciclo. Migration `0009` (`programs.phase_shown`), backup no formato 9 | levar as quests não graduadas para o ciclo 2 (fatia 2c, MP-Q1); continuidade de formados e atributos entre ciclos | `done`: 20 ✅, 0 ❌, 3 🔒; 1.536 testes. A correção do A1 (rótulo em caixa alta) entrou depois do `/test` e **não foi retestada** |
| [`art-milestones`](art-milestones.md) | `art-milestones` | medalha na tela do marco, contrato cumprido no Perfil, cenas de construção e fim do ciclo, miniatura da fundação | `phase_consolidation` fica `null` (a arte será refeita); a consolidação usa `phase_building` | `done`: 12 ✅, **2 ❌** (rosto da `cycle_end` atrás do texto, A1, aceito no `review` com arte nova pendente), 2 🔒; 1.619 testes. As correções do A2 e do A3 **não foram retestadas**: reteste pendente, vai rodar depois desta auditoria |
| [`app-icon-splash`](app-icon-splash.md) | `app-icon-splash` | ícone e favicon a partir de `assets/icon.svg`; abertura `AppOpening` só no boot; lembrete diário com a ação mínima; resgate com plural | abertura nativa no `app.json` (pede `expo-splash-screen`, fora da lista do `AGENTS.md`; vai para a F9) | **`/test` pendente** (`STATE.md` com `test` em `pending` às 17:04 de 2026-11-13; vai rodar depois desta auditoria). Há capturas da abertura em `test/e2e/`, sem `report.md`. Ícone e abertura nativa só no build de desenvolvimento (🔒) |
| [`engine-baseline-frequency`](engine-baseline-frequency.md), fatia 2 | `baseline-current-frequency` | "Já faço isso" por quest no plano, com a sugestão marcada; a resposta muda a semana 1 | quests de abstinência não perguntam (BCF-D3); a pergunta some quando a dose já chega ao teto (BCF-Q3) | **`/test` pendente** (`STATE.md` com `test` em `pending` às 17:04; vai rodar depois desta auditoria), sem pasta `test/`. O `review` não achou bloqueante |

Dependência entre elas, para os commits (detalhe em cada `review/review.md`):

- A `0009` e o passo de backup `8 → 9` da `milestones-phases` só valem com a `0008` da `quantity-progress`.
- A `art-milestones` depende das duas artes anteriores (registro `scenes.ts`) e da `milestones-phases`
  (`phaseScene.ts`). O commit da `milestones-phases` precisa levar a versão anterior do `phaseScene.ts`, que não
  ficou guardada; o `review` da `art-milestones` reconstruiu o conteúdo (decisão em aberto 1 dele).
- As três de arte, a `app-icon-splash` e a `baseline-current-frequency` dividem `scenes.ts`, `assets/README.md`,
  `src/ui/tokens.ts`, `src/engine/types.ts`, os dicionários e `docs/` por blocos. Os planos separam por hunk.
- Ordem que respeita tudo isso: `quantity-progress` → `art-today-states` → `art-character-identity` →
  `milestones-phases` → `art-milestones`; `app-icon-splash` e `baseline-current-frequency` em qualquer ponto,
  por bloco.

## Em andamento sem feature ativa

| id | roadmap | o que falta | por que não fecha | quem destrava |
|----|---------|-------------|-------------------|---------------|
| [`rules-engine`](rules-engine.md) | F1 | fixtures `life-reset-run-1/2` | `src/engine/__tests__/fixtures/` só tem `builders.ts`; a transcrição em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md) não traz a resposta escolhida em cada gravação nem a semana 1 de cada uma | você, anotando as respostas e a semana 1 de cada gravação (`docs/PENDING.md`) |

Depois do merge, a `milestones` volta para esta tabela: a fatia 2c (quests para o ciclo 2) fica sem feature
ativa até um `/analyze` próprio.

## O que acontece no merge

O que o próximo `/spec --sync` deve fazer quando os commits entrarem em `main`, se os `/test` pendentes passarem:

| id | transição esperada | condição |
|----|--------------------|----------|
| `quantity-progress` | `done` + arquivar em `docs/features/quantity-progress/spec.md` | merge. A RV-D1 não trava: o corte da spec está cumprido |
| `art-today-states` | `done` + arquivar | merge |
| `art-character-identity` | `done` + arquivar | merge |
| `app-icon-splash` | `done` + arquivar | `/test` sem ❌ e merge |
| `engine-baseline-frequency` | `done` + arquivar em `docs/features/engine-baseline-frequency/spec.md` (pasta da fatia 1 e do campo `feature:`) | `/test` da `baseline-current-frequency` sem ❌ e merge |
| `art-milestones` | `done` + arquivar | merge **e** você aceitar o A1 como está, com a arte nova da `cycle_end` no `docs/PENDING.md` (recomendação do `review`). Sem isso, segue `in-progress` até a arte nova |
| `milestones` | continua `in-progress` | a fatia 2c não tem feature |

Ao arquivar, os links `](<id>.md)` das specs que ficam precisam ser corrigidos (`/spec-audit` §4.1, passo 8).

## O texto do PRODUCT-SPEC ficou para trás

O `PRODUCT-SPEC.md` não muda desde a PR #3 (`git log -- docs/PRODUCT-SPEC.md` termina em `f1582d0`). A madrugada
somou textos propostos novos aos da PR #4. Nenhum foi aplicado: a política do `/cycle` proíbe editar o
PRODUCT-SPEC e a KNOWLEDGE-BASE.

| trecho do PRODUCT-SPEC | o que diz | o que o código faz | texto proposto em |
|------------------------|-----------|--------------------|-------------------|
| linha 93 (B2), 138 e 155 | B2 é nível físico; Starter com "Iniciante" | B2 em dias por semana; Starter com "Nenhum" | [`engine-baseline-frequency`](engine-baseline-frequency.md), itens 1 e 2 (BF-Q1) |
| linhas 95, 98 e 99 (B4, C2, D1) | B4 sem as três limitações novas; C2 e D1 de escolha única | B4 com mobilidade, gravidez e outra limitação; C2 e D1 múltiplas | [`questionnaire-v2`](../docs/features/questionnaire-v2/spec.md), item 1 |
| linha 143 (C1/C2) | "Lida com celular ou substâncias −10" | penalidade uma vez se qualquer resposta de C2 for celular ou substâncias | `questionnaire-v2`, item 2 |
| linhas 220 e 221 (passos 3 e 4) | maior pontuação | a quest preferida pela resposta da área vence | `questionnaire-v2`, item 5 |
| linha 121 | duas telas finais no questionário | três: o resumo da jornada escolhe o Dia 1 | [`journey-summary`](../docs/features/journey-summary/spec.md), item 1 |
| linha 244 | o programa começa no dia da confirmação | começa no dia escolhido, até 14 dias à frente | `journey-summary`, item 2 |
| § Montagem do plano, depois da tabela do nível de dose | nada sobre frequência de partida | o treino parte dos dias de treino (fatia 1); no working tree, todo hábito de frequência variável parte da resposta "Já faço isso" | `engine-baseline-frequency`, item 3 (BF-Q1), estendido pela **BCF-Q1** (`docs/features/baseline-current-frequency/analyze/plan.md`) |
| linhas 261 e 273 | a frequência sobe junto com a meta | os dias sobem desde a 1ª revisão aprovada; a meta só na semana 4 | `engine-baseline-frequency`, item 4 (BF-Q1) |
| § XP › Streaks | não fala do compromisso dos 70% | o contrato tem o compromisso, e o Insight mostra o andamento | [`milestones`](milestones.md), item 1 (MS-Q1) |
| § Fases › Ciclo seguinte | zeram Dia N, fase e contrato | o compromisso também zera | `milestones`, item 2 |
| § Fases › Troca de fase visível | o resumo abre no Dia 66 | no working tree, abre na primeira abertura depois do Dia 66, com a última revisão feita | **MP-Q2** (`docs/features/milestones-phases/analyze/plan.md`) |
| § Catálogo › Quests de quantidade | não diz o que acontece ao desfazer abaixo da meta | desfazer tira um passo; abaixo da meta, a conclusão e o XP saem; concluída, não soma mais | **QP-Q6** (`docs/features/quantity-progress/analyze/plan.md`) |
| § Ilustrações › Lista da v1 | 32 cenas, 4 telas de onboarding e 1 avatar | 5 telas de onboarding, avatar, 4 faixas, 8 classes e as artes de estado e de energia | **ACI-Q10** (`docs/features/art-character-identity/analyze/plan.md`); não muda regra |

A `KNOWLEDGE-BASE.md` segue com 14 regras; a KB-15 proposta pela `engine-baseline-frequency` não entrou.

Constantes provisórias que esperam essa aprovação (linhas do working tree; em `main`, as de `:146` em diante ficam
duas linhas acima): `MAX_AREA_FOCUS_ANSWERS` e as quatro tabelas `PREFERRED_QUESTS_BY_*`
(`src/engine/constants.ts:37` e `:173` a `:196`), `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS` e
`DAYS_RAMP_START_QUEST_WEEK` (`:130`, `:137` e `:250`), `DEFAULT_CURRENT_DAYS` (`:146`, nova, da fatia 2),
`START_DATE_MAX_DAYS_AHEAD` (`:149`) e `COMMITMENT_MIN_RATE` (`:317`).

Enquanto o texto não entra, um `/analyze` que leia o `PRODUCT-SPEC.md` nessas seções parte de regra velha. A
fatia 2c da `milestones` lê § Fases › Ciclo seguinte e o compromisso, então depende dele.

## Ordem recomendada

Fila para depois do merge. As sete specs com feature na madrugada saem da fila ao serem arquivadas; enquanto
isso, aparecem no topo só para lembrar que o merge vem primeiro.

| # | id | roadmap | título | status | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|--------|-------|--------|------------|-------------|---------|
| 0 | `quantity-progress`, `art-today-states`, `art-character-identity`, `art-milestones`, `app-icon-splash` e as fatias 2 da `milestones` e da `engine-baseline-frequency` | F1 a F8 | madrugada de 2026-11-13 | in-progress | - | - | - | ver cada spec | sim |
| 1 | [`milestones`](milestones.md) (fatia 2c) | F4 | Quests não graduadas seguem para o ciclo 2 | in-progress | médio | M | celebrations, onboarding-questionnaire (entregues) | provável: `src/engine/planner/compose.ts`, `app/cycle-end.tsx`, `src/features/milestones/CycleEndView.tsx` | sim |
| 2 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | approved | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não |
| - | [`rules-engine`](rules-engine.md) | F1 | Motor de regras (falta só as fixtures) | in-progress | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim |
| - | [`screen-time-blocker`](screen-time-blocker.md) | v2 | Bloqueio de redes sociais pelo Tempo de Uso do iOS | deferred | médio | G | native-healthkit | `app.json`, `package.json` | não |

### Recomendação para o próximo `/cycle`, depois do merge

**#1: `milestones`, fatia 2c**, desde que você responda antes as perguntas que ela pede. Motivos: segue a ordem
do roadmap (F4 antes de F9); é a única promessa da spec que o app ainda não cumpre ("seguem para o ciclo 2",
no artboard `CycleEnd`); roda no Expo Go, então o `/cycle` consegue validar sozinho no navegador; e fecha a
`milestones` inteira. O que ela desbloqueia: arquivar a `milestones` e tirar a última `depends_on` aberta da
`art-milestones`. Nenhum programa chega ao Dia 66 antes de meados de janeiro de 2027, então não há pressa de
calendário.

O que não escolhi e por quê:

- `native-healthkit`: vale mais (alto) e é a próxima do roadmap depois da F4, mas exige Xcode 26.4 (a máquina tem
  26.2, medido de novo em 2026-11-13) e build de desenvolvimento, que o `/cycle` não valida sozinho. Se você
  atualizar o Xcode antes de responder as perguntas da 2c, ela vira a #1.
- `rules-engine`: só faltam as fixtures, e elas dependem da sua transcrição das gravações.
- `screen-time-blocker`: `deferred` até a F9.

Se nenhum dos três bloqueios sair, o próximo `/cycle` não tem spec executável. Nesse caso, o útil é um `/spec`
de descoberta (a lista "Fica para a v2" tem candidatas) ou resolver as decisões da seção "Pendências" abaixo.

### O que bloqueia cada spec que sobra

| id | bloqueio | o que destrava |
|----|----------|----------------|
| `milestones` (2c) | decisões sem origem para a quest que continua: versão mínima nas semanas 1 a 3, lembrete diário, bônus de início, como marcar a quest, rampa da meta e Dia 1 do ciclo 2 (seção 11 do `docs/features/milestones-phases/analyze/plan.md`); MP-Q1; o texto do compromisso e do ciclo seguinte no PRODUCT-SPEC (MS-Q1) | você: responder a seção 11, aprovar a MP-Q1 (a) e o texto proposto; depois, `/analyze` da 2c |
| `native-healthkit` | Xcode 26.4 ou mais novo | você: atualizar o Xcode (`docs/PENDING.md`) |
| `rules-engine` | fixtures `life-reset-run-1/2` sem a transcrição | você: transcrever as gravações 1 e 2 (`docs/PENDING.md`) |
| `screen-time-blocker` | `deferred`; depende da `native-healthkit` e da conta de desenvolvedor | você, depois da F9 |
| as sete da madrugada | sem commit nem merge; `/test` da `app-icon-splash` e da `baseline-current-frequency` em andamento; retestes da `milestones-phases` (A1) e da `art-milestones` (A2, A3) | você: aprovar os commits no `/review`; o `/test` fecha os retestes |

## Fila sequencial para um workspace

| ordem | id | o que precisa antes |
|-------|----|---------------------|
| 1 | as sete da madrugada | `/test` pendentes e retestes, seus commits e o merge |
| 2 | `milestones` (fatia 2c) | respostas da seção 11 e da MP-Q1; texto do compromisso no PRODUCT-SPEC |
| 3 | `native-healthkit` | Xcode 26.4 |
| 4 | `rules-engine` (fixtures) | transcrição das gravações |

## Lotes paralelos

Calculado em 2026-11-13 a partir do `contends_on` gravado em cada arquivo, para as specs `proposed` e `approved`
com `depends_on` entregue. Teto de 3 specs por lote, por decisão: acima disso, o custo de token e a sua revisão
no dia seguinte deixam de compensar.

Só uma spec é elegível: `native-healthkit` (`approved`, dependências entregues). Ela não forma lote útil, porque
exige Xcode 26.4 e build de desenvolvimento. Não há lote 1 executável.

Fora do cálculo, nominalmente:

- As sete specs da madrugada e a `rules-engine`: `in-progress`. Entregue e não mergeado conta como `in-progress`.
- `milestones` (2c): `in-progress` e bloqueada por decisões.
- `screen-time-blocker`: `deferred`.
- A colisão que a auditoria anterior apontava entre a `app-icon-splash` e a `native-healthkit` em `app.json` e
  `package.json` não existe mais: a `app-icon-splash` não mexeu nesses arquivos, e o `contends_on` dela foi
  corrigido.

Ressalvas:

- Lote disjunto reduz conflito sem eliminar. Os dicionários de i18n ficam fora do `contends_on` por contrato e
  são editados por quase toda spec.
- Processo: só um workspace roda a auditoria (`--audit-only`); os demais usam `--no-audit`. Sem isso, o
  `BACKLOG.md` é reescrito por vários agents ao mesmo tempo.

## Gates

Esta auditoria não rodou gates: só mexeu em markdown. Os últimos números medidos
pelas próprias etapas, com o working tree das sete features:

| gate | resultado | onde |
|------|-----------|------|
| `pnpm test` | 77 arquivos, 1.619 testes passando | `docs/features/art-milestones/test/report.md` (fim da passada, 2026-11-13 02:30) |
| `pnpm check` | saída 0, 453 arquivos, 1 info (`useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`) | `docs/features/baseline-current-frequency/review/review.md` |
| `pnpm typecheck` | saída 0 | mesmo `review.md` |

Esses números são anteriores ao `/test` da `app-icon-splash` e da `baseline-current-frequency` e ao reteste da
`art-milestones`, que rodam depois desta auditoria.

## Deriva registrada nesta auditoria

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `milestones` | o resumo do ciclo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita (MP-D3) | a implementação desviou de propósito: no Dia 66 os números ainda mudam. Decisão sua (MP-Q2), com texto proposto ao PRODUCT-SPEC |
| `milestones` | o resumo leva as quests não graduadas para o ciclo 2 | lista as quests "ainda em formação" e oferece só o questionário | entrega parcial; a passagem vira a fatia 2c (MP-Q1). Nota na spec |
| `engine-baseline-frequency` | "cada quest de frequência variável" pergunta | as de abstinência não perguntam (BCF-D3); a pergunta some quando a dose já chega ao teto (BCF-Q3) | a implementação desviou, com motivo no plano. Decisão sua (BCF-Q2, BCF-Q3). Nota na spec |
| `quantity-progress` | "desfazer tira o último incremento" | o check de uma água feita tira um passo e só desfaz a conclusão abaixo da meta; com a meta caída depois dos toques, foram 5 toques para desfazer | o corte está cumprido; o caso raro pede decisão (RV-D1). Nota na spec |
| `art-today-states` | rótulo de acessibilidade por arte no i18n | artes decorativas, escondidas do leitor de tela | a spec estava errada: é o padrão do app. Linha de `i18n` corrigida, com nota |
| `art-character-identity` | rótulos dos retratos no i18n; classe "ao lado do nível" | retratos decorativos e só `profile.resetType` novo; selo acima de "Nível N" (ACI-Q8) | a spec estava errada no i18n (corrigida) e o selo desviou para caber no SE. Nota na spec |
| `art-milestones` | `contends_on` com `ProfileHeader.tsx` | a medalha entrou em `app/(tabs)/profile.tsx`, e as cenas trocam no `phaseScene.ts` da `milestones-phases` | a spec estava errada: `contends_on` corrigido, com nota |
| `app-icon-splash` | abertura no `app.json`; `contends_on` com `app.json` e `package.json` | abertura em JavaScript (`AppOpening`), sem `expo-splash-screen` (AIS-D2); nada mudou no `app.json` nem no `package.json` | a implementação seguiu a regra do repo (módulo nativo fora da lista). Linha de `config` e `contends_on` corrigidos, com nota |
| `native-healthkit` | `currentTrainingDays` em `training.ts:5`; o treino medido define a semana 1 | `:6` no working tree; com a fatia 2, o medido vira só a sugestão do "Já faço isso", e a resposta vence (BCF-Q4) | referência e situação corrigidas na spec; as pendências AIS-P1 e AIS-P2 também entraram nela |
| `screen-time-blocker` | `isUsageLimit` em `goals.ts:115` | `:119` no working tree | referência corrigida |
| `rules-engine` | `rescueStartsOn` chamada em `board.ts:94` e `schedule.ts:82` | `:99` e `:89` no working tree | referência corrigida |

Registrada na auditoria completa de 2026-11-12, sem mudança:

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `questionnaire-v2`, `engine-baseline-frequency`, `journey-summary`, `milestones` | texto proposto no PRODUCT-SPEC antes do código | código em `main` com constantes provisórias; PRODUCT-SPEC sem mudança | a implementação desviou do processo, não do conteúdo. Decisão sua (seção "O texto do PRODUCT-SPEC ficou para trás") |
| `milestones` | o contrato aparece no fim do onboarding | também volta ao `/contract` enquanto o programa não tem contrato, até o Dia 66 (`src/features/onboarding/entryRoute.ts:12`) | capacidade a mais, decidida no plano. Nota na spec |
| `engine-baseline-frequency` | B2 com Apple Health vencendo quando há dado | só dado real vence; o simulado é ignorado | era a recomendação da própria spec. Nota na spec e na `native-healthkit` |

## Pendências e achados

Conferidos em 2026-11-13 sobre o working tree, um a um.

### Decisões que a madrugada deixou com você

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Commits das sete features | nenhum commit. O índice ainda tem os 3 renames da auditoria completa, que vão no commit `docs(specs)` junto com as edições de `specs/` desta auditoria e das anteriores (inclusive as três specs de arte, ainda não rastreadas) | você, no `/review` |
| Plano de commits único | não existe. Cada `review.md` tem o seu plano, mas o da `art-character-identity` está como `PLAN_PLACEHOLDER` à espera de ser regenerado, e o plano consolidado em `.context/commit-plan/PLAN.body.md` (fora do git) é de 2026-11-12 23:31: cobre só as três primeiras features e é anterior à rodada 2 da `art-character-identity` | quem rodar o `/review` final, com a sua aprovação |
| Nome da branch | a atual reprova no regex do `git-commits.md`. Os `review.md` propõem nomes diferentes (um por feature ou um para as artes). Como a `0009` depende da `0008` e a `art-milestones` depende de quatro features, uma branch só para a madrugada evita base sem as dependências | `revisor-codigo`, com a sua aprovação |
| `phaseScene.ts` no commit da `milestones-phases` | o working tree tem a versão da `art-milestones`, que não compila sem o registro dela; a versão anterior foi reconstruída no `review.md` da `art-milestones` (decisão 1) | você, no `/review` |
| `i18n` antes de `app` nos commits | as chaves são tipadas; a `art-character-identity` e a `art-milestones` põem o commit de i18n antes; a `app-icon-splash` mantém a ordem das camadas e aceita typecheck vermelho entre dois commits | você, no `/review` |
| RV-D1 da `quantity-progress` | o check de uma água feita só desfaz abaixo da meta; 5 toques medidos no caso raro. Recomendação do `review`: desfazer sempre e tirar um passo. Resolve junto o A1 dela | você |
| MP-Q1 e fatia 2c da `milestones` | aberta; a spec continua `in-progress` | você (perguntas da seção 11) |
| A1 da `art-milestones` (rosto da `cycle_end` atrás do texto) | aceito no `review` (opção a), com o item "Refazer a cena `cycle_end` com o personagem no terço de baixo" no `docs/PENDING.md`. Os critérios AM-T9 e AM-T13 seguem ❌ até a arte nova | você: aceitar para a spec fechar no merge |
| Artes a refazer: `phase_consolidation` e `cycle_end`; reexportar as medalhas com fundo `#0C0A08` (opcional) | as três no `docs/PENDING.md`; o registro deixa `phase_consolidation` em `null` | você (gerador de imagem) |
| Textos propostos ao PRODUCT-SPEC e KB-15 | BF-Q1/KB-15, BCF-Q1, MS-Q1, MP-Q2, QP-Q6 e ACI-Q10, nenhum aplicado (seção acima) | você |
| Perguntas dos planos da madrugada (QP-Q, ATS-Q, ACI-Q, MP-Q, AM-Q, AIS-Q, BCF-Q) | abertas, cada uma implementada na opção recomendada | você |

### Verificação que ainda falta

| item | situação | dono |
|------|----------|------|
| `/test` da `app-icon-splash` e da `baseline-current-frequency` | pendentes: os dois `STATE.md` mostram `test` em `pending` às 17:04 de 2026-11-13; rodam depois desta auditoria | `analista-qa` |
| Reteste do A2 e do A3 da `art-milestones` e do A1 da `milestones-phases` (rótulo do Insight em caixa alta, corrigido no `Screen` na mesma rodada) | corrigidos na rodada 2 do `review`, depois do `/test`; sem medida na tela. O reteste da `art-milestones` roda depois desta auditoria e cobre o Insight | `analista-qa` |
| Critérios 🔒 das sete features (QP-P1, ATS-P1, ACI-P1, MP-P1, MP-P2, AM-P1, AIS-P1 a P3, BCF-P1 a P3) | no `docs/PENDING.md` | você, no iPhone |

### Achados sem dono, reconferidos

| achado | situação medida | dono |
|--------|-----------------|------|
| `Invalid VFS state` / `DB_OPEN_FAILED` no web ao abrir a URL de novo | não apareceu na `milestones-phases` nem na `art-milestones` porque as duas trocaram o dia com `localStorage` e `reload`, sem `open` (os dois `test/report.md`, seção Ambiente). O contorno funciona; a causa segue sem investigação e sem registro fora dos relatórios | **sem dono**; recomendação: anotar o contorno na skill do `/test` |
| `agent-browser`: clique por nome não chega ao elemento fora da área visível | visto na `quantity-progress` e na `art-today-states` (um clique abriu a aba Insight); `scrollintoview` antes resolve. `set viewport` precisa dos dois números como argumentos separados (`art-character-identity`). Laços com seletor frouxo geraram ações falsas em três passadas (`art-today-states` Dia 5, `milestones-phases` O2, `art-milestones` O4), nenhuma atribuída ao app. Nada disso está em `.claude/` | **sem dono**; recomendação: anotar na skill do `/test` |
| Efeito duplo do React no desenvolvimento (`useMilestoneScreens`) | não reproduzível: nenhum `StrictMode` em `app/` nem em `src/` (grep vazio), e o web roda o efeito uma vez. A fila e a marca gravada antes cobrem o caso | nenhum; pode fechar |
| `/cycle-end` pela URL com a revisão pendente | não percorrido (O1 da `milestones-phases`); no iPhone a entrada é sempre a Hoje, que espera a revisão | nenhum (mesma leitura do `/today` sem contrato) |
| Chrome não expõe o rótulo do `ContractMedal` | o `aria-label` está no DOM, mas a árvore de acessibilidade mostra um nó sem nome; o `StatTile`, com o mesmo padrão, aparece | você, no VoiceOver (AM-P1) |
| `EnergyIcon` do fallback fora do `aria-hidden`; miniatura dos avisos com raio 8 contra 12 do artboard | anteriores à `art-today-states` (O3 dela) | **sem dono**; baixo |
| Quadro vazio por cerca de 50 ms quando a `all_done` falha (A1 da `art-today-states`); fundo das boas-vindas 19 a 38 ms depois do texto (O1 da `art-character-identity`); total antigo durante a celebração (A2 da `quantity-progress`) | só no web ou só com falha de asset; não bloqueiam | **sem dono**; baixo |
| Links de "Spec de origem" com `../../../../`, que sai do repositório | agora também nos sete `analyze/plan.md` da madrugada (linha 3 de cada) | quem rodar o `/observe` delas |

### Herdadas e reconferidas

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | aberta: `src/engine/__tests__/fixtures/` só tem `builders.ts` | você (`docs/PENDING.md`) |
| Abrir o app no Expo Go e percorrer F2 a F7, a rodada da PR #4 e agora as sete features | abertas, critérios 🔒; "Instalar o Expo Go no iPhone" também segue aberto | você (`docs/PENDING.md`) |
| "Não refazer o questionário entre a `questionnaire-v2` e a `engine-baseline-frequency`" (`docs/PENDING.md:354`) | pode fechar: as duas entraram no mesmo merge, `3f0689d` | você (a auditoria não edita o `PENDING.md`) |
| "Terminar o questionário que estiver pela metade" (`docs/PENDING.md:349`) | o `review` da `art-character-identity` recomenda marcar como feito depois dos commits | você |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2 (2026-11-13) | você (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file` mostra `Mach-O 64-bit executable x86_64` | você (`docs/PENDING.md`) |
| Hábitos formados no ciclo seguinte: o PRODUCT-SPEC diz que continuam, o Perfil lê só o programa atual | aberta: `formedHabits(quests)` em `src/features/profile/useProfileOverview.ts:51`; a nota do `CycleEnd` agora fala só de XP e nível | `milestones` (fatia 2c) |
| `rescueQuests` (`src/engine/progression/rescue.ts:31`) só é chamada por teste | aberta: o app usa `rescueStartsOn` (`rescue.ts:55`), chamada em `src/engine/progression/board.ts:99` e `src/engine/reminders/schedule.ts:89` no working tree | **sem dono**; recomendação: apagar a função e o teste dela na próxima spec que mexer em `src/engine/progression/` |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos | aberta: `src/engine/catalog/quests.ts:325` e `:329`, sem regra no PRODUCT-SPEC | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 | abertas, adotadas como provisórias | você |
| Perguntas dos planos da PR #4 (LT-Q, QV-Q, BF-Q, JS-Q e MS-Q) | abertas, adotadas pela recomendação de cada plano | você |
| Sinais do questionário que nenhuma regra lê | E1, E2 e G1 (`src/engine/questionnaire/signals.ts:45`, `:46` e `:48`) | você (pergunta em aberto da `questionnaire-v2`) |
| "Já está na meta." quando o passo da rampa arredonda para a mesma meta | a água em 2 L com alvo 2,5 L na revisão da semana 4 (`docs/features/engine-baseline-frequency/test/report.md:45`) | **sem dono**; pede decisão de texto |
| Abrir `/today` direto com programa sem contrato não leva ao `/contract` | o gate só vale na entrada `/` (`app/index.tsx:11`) | nenhum (o review da `milestones` recomendou deixar assim) |
| `getLatest` lança `SyntaxError` com JSON corrompido | aberta: `src/data/mappers/answersMapper.ts:27` e `profileMapper.ts:105` | nenhum (aceita no review) |
| `STATE.md` com `review` em `in-progress` depois do merge | aberta em 14 features (9 da PR #3 e 5 da PR #4). As sete da madrugada também estão assim, mas por esperarem os commits | quem rodar o `/review` ou o `/observe` delas |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0 | nenhum (fica registrada) |

Fechadas nesta auditoria:

- Artes extras sem registro: as 28 artes e a `welcome` estão em `assets/illustrations/` no working tree, e as
  quatro faixas deixaram de ser `null`. Fica de fora só a `phase_consolidation`, por decisão (arte a refazer).

Fechadas em auditorias anteriores e não reabertas: V2 (`A2` malformado), V3 (ordem das colunas de `profiles`),
`getBaseline` com janela de 0 dias, Q11 (`avgSleepHours`), versão gravada das respostas no backup, skills
globais, `agent-browser` 0.27.0, abstinência ganhando dias só na semana 4, penalidade de vícios diferente com e
sem Disciplina em A2.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal. O bloqueio de redes sociais já tem spec,
`deferred`: [`screen-time-blocker`](screen-time-blocker.md). A galeria de medalhas também fica para a v2
(fora do corte da [`art-milestones`](art-milestones.md)).

## Entregues

| id | roadmap | título | entregue em | spec arquivada |
|----|---------|--------|-------------|----------------|
| `foundation` | F0 | Fundação do app | 2026-11-09 (`origin/main` em `9bfe226`) | [`docs/features/foundation/spec.md`](../docs/features/foundation/spec.md) |
| `onboarding-questionnaire` | F2 | Questionário e montagem do plano | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/onboarding-questionnaire/spec.md`](../docs/features/onboarding-questionnaire/spec.md) |
| `today-screen` | F3 | Tela Hoje | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/today-screen/spec.md`](../docs/features/today-screen/spec.md) |
| `weekly-review` | F4 | Revisão semanal | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/weekly-review/spec.md`](../docs/features/weekly-review/spec.md) |
| `insight-profile` | F5 | Insight e Perfil | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/insight-profile/spec.md`](../docs/features/insight-profile/spec.md) |
| `reminders` | F6 | Lembretes | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/reminders/spec.md`](../docs/features/reminders/spec.md) |
| `backup-settings` | F7 | Backup e ajustes | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/backup-settings/spec.md`](../docs/features/backup-settings/spec.md) |
| `illustrations` | F8 | Ilustrações | 2026-11-11 (PR #3, `f1582d0`; o encaixe veio na PR #2) | [`docs/features/illustrations/spec.md`](../docs/features/illustrations/spec.md) |
| `quest-card-scenes` | F8 | Card de quest com a cena inteira | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/quest-card-scenes/spec.md`](../docs/features/quest-card-scenes/spec.md) |
| `today-visual` | F3 | Hoje no visual do protótipo | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/today-visual/spec.md`](../docs/features/today-visual/spec.md) |
| `quest-detail` | F3 | Detalhe e histórico da quest | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/quest-detail/spec.md`](../docs/features/quest-detail/spec.md) |
| `celebrations` | F4 | Celebrações de dia, nível e hábito formado | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/celebrations/spec.md`](../docs/features/celebrations/spec.md) |
| `onboarding-polish` | F2 | Boas-vindas e fechamento do onboarding | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/onboarding-polish/spec.md`](../docs/features/onboarding-polish/spec.md) |
| `review-polish` | F4 | Revisão semanal no visual do protótipo | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/review-polish/spec.md`](../docs/features/review-polish/spec.md) |
| `insight-profile-polish` | F5 | Insight e Perfil no visual do protótipo | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/insight-profile-polish/spec.md`](../docs/features/insight-profile-polish/spec.md) |
| `settings-polish` | F7 | Ajustes com confirmação e status do Apple Health | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/settings-polish/spec.md`](../docs/features/settings-polish/spec.md) |
| `onboarding-language-toggle` | F2 | Trocar o idioma durante o questionário | 2026-11-12 (PR #4, `3f0689d`) | [`docs/features/onboarding-language-toggle/spec.md`](../docs/features/onboarding-language-toggle/spec.md) |
| `questionnaire-v2` | F2 | Questionário com opções descritivas e múltipla escolha onde muda o plano | 2026-11-12 (PR #4, `3f0689d`) | [`docs/features/questionnaire-v2/spec.md`](../docs/features/questionnaire-v2/spec.md) |
| `journey-summary` | F2 | Resumo da jornada e data de início no fim do onboarding | 2026-11-12 (PR #4, `3f0689d`) | [`docs/features/journey-summary/spec.md`](../docs/features/journey-summary/spec.md) |

Subtarefas de épico e fatias entregues (a spec continua em `specs/` até o último item):

| entrega | spec | entregue em | histórico |
|---------|------|-------------|-----------|
| `rules-engine-profile-catalog` | `rules-engine` | 2026-11-09 (PR #1, `9dc814c`) | [`docs/features/rules-engine-profile-catalog/`](../docs/features/rules-engine-profile-catalog/STATE.md) |
| `rules-engine-planner` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-planner/`](../docs/features/rules-engine-planner/STATE.md) |
| `rules-engine-progression-xp` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-progression-xp/`](../docs/features/rules-engine-progression-xp/STATE.md) |
| fatia 1: treino e a nova regra de subida | `engine-baseline-frequency` | 2026-11-12 (PR #4, `3f0689d`) | [`docs/features/engine-baseline-frequency/`](../docs/features/engine-baseline-frequency/STATE.md) |
| fatia 1: contrato, compromisso e marco | `milestones` | 2026-11-12 (PR #4, `3f0689d`) | [`docs/features/milestones/`](../docs/features/milestones/STATE.md) |
