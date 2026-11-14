# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria (`/spec --sync`): 2026-11-13, contra `origin/main` em `0d05e1a` (PR #5). A PR #5 levou para
`main`, num squash, as sete features que a auditoria anterior tinha encontrado só no working tree:
`quantity-progress`, `art-today-states`, `art-character-identity`, `milestones-phases` (fatia 2 da `milestones`),
`art-milestones`, `app-icon-splash` e `baseline-current-frequency` (fatia 2 da `engine-baseline-frequency`). Esta
rodada conferiu no código cada item do corte dessas specs, com `arquivo:linha` na nota de cada uma, e arquivou
seis. A `milestones` continua aberta: falta a fatia 2c. Os gates foram medidos de novo nesta rodada.

Atualização incremental, também em 2026-11-13, contra o mesmo `0d05e1a`: a fatia 2c da `milestones` (feature
`milestones-next-cycle`) foi implementada, revisada e testada no working tree, sem commit. Esta rodada conferiu só o
que mudou com ela (nota em [`milestones.md`](milestones.md)), mediu os gates sobre o working tree e trocou a
recomendação do próximo `/cycle`.

Segunda atualização incremental, em 2026-11-14, ainda contra `0d05e1a` (nada foi commitado desde a anterior): a
`low-findings-sweep` foi implementada, revisada e testada no working tree, sem commit e sem spec (15 ✅, 0 ❌, 4 🔒 no
`test/report.md`). Esta rodada marcou como resolvidos no working tree os cinco achados que ela fechou, com
`arquivo:linha`, registrou a observação O1 do relatório como achado novo, mediu os gates de novo e trocou a
recomendação do próximo `/cycle`.

Auditorias anteriores: a incremental da madrugada de 2026-11-13, contra `3f0689d`, leu os relatórios das sete
features ainda sem merge. A completa de 2026-11-12, contra `3f0689d`, arquivou três specs da PR #4.

## Contadores

Specs em `specs/`, pelo `status` gravado em cada arquivo depois desta auditoria:

| status | quantidade |
|--------|-----------|
| approved | 1 |
| proposed | 0 |
| in-progress | 2 |
| deferred | 1 |
| rejected | 0 |
| superseded | 0 |
| **total** | **4** |

Entregues e arquivadas em `docs/features/`: 25 specs (7 até a PR #2, 9 da PR #3, 3 da PR #4 e 6 da PR #5).
Subtarefas de épico entregues: 3, as três da `rules-engine`. Fatias entregues de specs ainda abertas: 2, as duas da
`milestones`. A terceira fatia da `milestones` (2c) está pronta no working tree, sem commit, ao lado da
`low-findings-sweep` (achados sem spec), também sem commit.

## Em andamento

| id | roadmap | o que falta | situação | quem destrava |
|----|---------|-------------|----------|---------------|
| [`milestones`](milestones.md) | F4 | fatia 2c: as quests não graduadas seguem para o ciclo 2, partindo das metas atingidas; hábitos formados de ciclos anteriores continuam no Perfil | feita no working tree pela `milestones-next-cycle`: `analyze`, `develop` e `test` em `done`, `review` em `in-progress` com o plano de 12 commits. Nada em `main` ainda | você, aprovando os commits da `milestones-next-cycle` no `/review`. Depois do merge, a próxima auditoria marca o item 2 e arquiva a spec |
| [`rules-engine`](rules-engine.md) | F1 | fixtures `life-reset-run-1/2` | entrega parcial órfã: `src/engine/__tests__/fixtures/` só tem `builders.ts`; a transcrição em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md) não traz a resposta escolhida em cada gravação nem a semana 1 de cada uma | você, anotando as respostas e a semana 1 de cada gravação (`docs/PENDING.md`) |

## O texto do PRODUCT-SPEC ficou para trás

O `PRODUCT-SPEC.md` não muda desde a PR #3 (`git log -- docs/PRODUCT-SPEC.md` termina em `f1582d0`), e a
`KNOWLEDGE-BASE.md` não muda desde o bootstrap (14 regras, de KB-1 a KB-14). Tudo o que a tabela abaixo descreve
já está em `main`. Nenhum texto proposto foi aplicado: a política do `/cycle` proíbe editar o PRODUCT-SPEC e a
KNOWLEDGE-BASE. As linhas foram reconferidas nesta rodada.

| trecho do PRODUCT-SPEC | o que diz | o que o código faz | texto proposto em |
|------------------------|-----------|--------------------|-------------------|
| linha 93 (B2), 138 e 155 | B2 é nível físico; Starter com "Iniciante" | B2 em dias por semana; Starter com "Nenhum" | [`engine-baseline-frequency`](../docs/features/engine-baseline-frequency/spec.md), itens 1 e 2 (BF-Q1) |
| linhas 95, 98 e 99 (B4, C2, D1) | B4 sem as três limitações novas; C2 e D1 de escolha única | B4 com mobilidade, gravidez e outra limitação; C2 e D1 múltiplas | [`questionnaire-v2`](../docs/features/questionnaire-v2/spec.md), item 1 |
| linha 143 (C1/C2) | "Lida com celular ou substâncias −10" | penalidade uma vez se qualquer resposta de C2 for celular ou substâncias | `questionnaire-v2`, item 2 |
| linhas 220 e 221 (passos 3 e 4) | maior pontuação | a quest preferida pela resposta da área vence | `questionnaire-v2`, item 5 |
| linha 121 | duas telas finais no questionário | três: o resumo da jornada escolhe o Dia 1 | [`journey-summary`](../docs/features/journey-summary/spec.md), item 1 |
| linha 244 | o programa começa no dia da confirmação | começa no dia escolhido, até 14 dias à frente | `journey-summary`, item 2 |
| § Montagem do plano, depois da tabela do nível de dose | nada sobre frequência de partida | todo hábito de frequência variável, menos os de abstinência, parte da resposta "Já faço isso"; o treino sugere os dias de B2 | `engine-baseline-frequency`, item 3 (BF-Q1), estendido pela BCF-Q1 (`docs/features/baseline-current-frequency/analyze/plan.md`) |
| linhas 261 e 273 | a frequência sobe junto com a meta | os dias sobem desde a 1ª revisão aprovada; a meta só na semana 4 | `engine-baseline-frequency`, item 4 (BF-Q1) |
| § XP › Streaks | não fala do compromisso dos 70% | o contrato tem o compromisso, e o Insight mostra o andamento | [`milestones`](milestones.md), item 1 (MS-Q1) |
| § Fases › Ciclo seguinte | zeram Dia N, fase e contrato | o compromisso também zera. No working tree (2c, sem commit): o Dia 1 é o dia do toque, a quest que segue fica nos mesmos dias da semana, parte da meta atingida, não volta à versão mínima, e os atributos do Dia 1 partem do fim do ciclo anterior | `milestones`, item 2; NC-Q1, NC-Q3 e NC-Q11 (`docs/features/milestones-next-cycle/analyze/plan.md`) |
| § Fases › Troca de fase visível | o resumo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita | MP-Q2 (`docs/features/milestones-phases/analyze/plan.md`) |
| § Catálogo › Quests de quantidade | não diz o que acontece ao desfazer abaixo da meta | desfazer tira um passo; abaixo da meta, a conclusão e o XP saem; concluída, não soma mais | QP-Q6 (`docs/features/quantity-progress/analyze/plan.md`) |
| § Ilustrações › Lista da v1 | 32 cenas, 4 telas de onboarding e 1 avatar | 5 telas de onboarding, avatar, 4 faixas, 8 classes, as artes de estado e de energia, medalhas e cenas de fase | ACI-Q10 (`docs/features/art-character-identity/analyze/plan.md`); não muda regra |

A KB-15 proposta pela `engine-baseline-frequency` não entrou.

Constantes provisórias que esperam essa aprovação, todas em `src/engine/constants.ts`: `MAX_AREA_FOCUS_ANSWERS`
(`:37`), as quatro tabelas `PREFERRED_QUESTS_BY_*` (`:173` a `:193`), `TRAINING_DAYS_PER_WEEK` (`:130`),
`TRAINING_QUESTS` (`:137`), `DEFAULT_CURRENT_DAYS` (`:146`), `START_DATE_MAX_DAYS_AHEAD` (`:149`),
`DAYS_RAMP_START_QUEST_WEEK` (`:250`) e `COMMITMENT_MIN_RATE` (`:317`).

Enquanto o texto não entra, um `/analyze` que leia essas seções do PRODUCT-SPEC parte de regra velha. A 2c entrou
com mais quatro regras provisórias (NC-R2, NC-R3, NC-R5 e NC-R8 do plano da `milestones-next-cycle`); o texto
proposto para elas está nas perguntas NC-Q1, NC-Q3 e NC-Q11.

## Ordem recomendada

| # | id | roadmap | título | status | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|--------|-------|--------|------------|-------------|---------|
| 1 | [`milestones`](milestones.md) (fatia 2c) | F4 | Quests não graduadas seguem para o ciclo 2 | in-progress | médio | M | celebrations, onboarding-questionnaire (entregues) | `app/cycle-end.tsx`, `src/features/milestones/CycleEndView.tsx`, `useCycleEnd.ts`, `src/engine/insight/cycle.ts`, `formed.ts`, `src/data/repositories/ProgramRepository.ts` | sim |
| 2 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | approved | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não |
| - | [`rules-engine`](rules-engine.md) | F1 | Motor de regras (falta só as fixtures) | in-progress | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim |
| - | [`screen-time-blocker`](screen-time-blocker.md) | v2 | Bloqueio de redes sociais pelo Tempo de Uso do iOS | deferred | médio | G | native-healthkit | `app.json`, `package.json` | não |

A 2c já está feita no working tree; o que falta nela são os seus commits, não trabalho do `/cycle`.

### Recomendação para o próximo `/cycle`

Nenhuma spec aberta é executável pelo `/cycle` agora: a 2c espera os seus commits, a `native-healthkit` espera o Xcode
26.4, a `rules-engine` espera a transcrição e a `screen-time-blocker` está `deferred`. Uma spec nova nasceria
`proposed` e precisaria da sua aprovação. A `low-findings-sweep`, recomendada na rodada anterior, já está feita no
working tree. O que sobra executável são achados sem dono, levados ao `/analyze` como descrição livre.

**Tarefa: estender a `low-findings-sweep` (rodada 2) com a O1 do `/test` dela.** Não abre feature nova. O item 2 da
varredura passa de "o seletor do último card aparece" para "o seletor de qualquer card aparece".

| # | item verificável | origem | onde provavelmente mexe |
|---|------------------|--------|-------------------------|
| 2.1 | No plano sugerido, abrir "Já faço isso" ou "Mudar o momento" em qualquer card deixa os chips inteiros acima do rodapé "Revisar o plano", a 390 × 844 e a 375 × 667 | O1 de `docs/features/low-findings-sweep/test/report.md` (treino de força com os chips em y 668 a 712 e a área rolável até 598); LFS-Q2, opção (b), do plano da mesma feature; achado original na O2 de `docs/features/baseline-current-frequency/test/report.md:88` | `app/(onboarding)/if-then.tsx`, `src/features/onboarding/CurrentDaysPicker.tsx`, `src/features/onboarding/AnchorPicker.tsx`; talvez `src/ui/components/Screen.tsx` |
| 2.2 | Abrir o seletor de um card que já cabe na tela não rola nada | regressão medida no `/test` da rodada 1 (`scrollTop` 250 → 250) | os mesmos |
| 2.3 | O último card continua como na rodada 1: a rolagem para no novo máximo | item 2 do `test/report.md` da rodada 1 | os mesmos |

Por que estender em vez de abrir feature nova: os arquivos são os mesmos do commit 4 do plano da varredura
(`fix(app): scroll the last plan card picker into view`), nada está commitado e uma feature nova empilharia hunks
sobre as mesmas linhas de `if-then.tsx`, sem como separar os dois commits com `git add -p`. Estendendo, o commit 4
passa a dizer o que a tela faz no fim (rolar até o seletor aberto) e a história não guarda um caso especial que a
rodada seguinte desfaz. Fica de fora a rolagem do teclado, outras telas e o ajuste da animação.

Custo e risco: effort P, Expo Go, validável no `pnpm web`. A LFS-D2 deixou a rolagem genérica fora da rodada 1 porque
ela depende de medir a posição do seletor dentro do conteúdo do `ScrollView` no react-native-web e no Fabric. Esse é
o risco que o `/analyze` da rodada 2 precisa resolver, com o comportamento do último card como recuo se a medida
falhar. O `review` e o `test` da varredura voltam a rodar, só sobre o item 2 e a regressão dos outros quatro.

Decisão de produto: nenhuma. Não muda regra do motor nem pede texto novo; a tela passa a mostrar o que a pessoa
acabou de abrir. A LFS-Q2 dizia que o caso viraria fatia própria, e o relatório do `/test` deixou a abertura dessa
fatia com você. A leitura desta rodada é que estender a varredura sem commit é a forma mais barata dessa fatia; se
preferir outra branch, o item sai igual numa `fix/plan-picker-scroll` depois dos commits da varredura.

Valor real, sem exagero: aparece quando você refaz o questionário, num iPhone de tela pequena, com um card parado bem
em cima do rodapé. É raro. Se não quiser gastar um `/cycle` nisso, o próximo passo útil é seu: aprovar os commits da
`milestones-next-cycle` e da `low-findings-sweep` e responder a NC-Q7.

Fora do corte, e por quê:

- O2 e O3 do `/test` da `milestones-next-cycle` (corpo do resumo com zero em formação; dica da versão mínima no Dia 1
  do ciclo novo): os dois pedem texto novo ou a escolha entre esconder e reescrever a dica, e a spec `milestones` não
  descreve esses textos. Tocam `useMilestoneText.ts`, a dica da Hoje e os dicionários, e estender a 2c alongaria uma
  PR de 12 commits que já espera revisão. Depois do merge da 2c, viram uma fatia de polimento da `milestones`.
- `rescueQuests` morta (`src/engine/progression/rescue.ts:31`): disputa `src/engine/__tests__/nextCycle.test.ts:12` e
  `:423` e `src/engine/progression/index.ts:60` com a 2c, e não muda nada para você no aparelho. Fica para depois do
  merge, com os testes reescritos sobre `rescueStartsOn`.
- Indicador de cerca de 70 ms antes da Hoje (A2 da `app-icon-splash`): escolha de visual registrada como decisão 2 no
  `review.md` dela.
- Miniatura dos avisos com raio 8 contra 12 do artboard: cosmético, sem dono; cabe numa varredura futura.
- Contorno do `Invalid VFS state` e notas do `agent-browser` na skill do `/test`: mexem em `.claude/`, não no app.
- RV-D1, O1 da 2c (streak no ciclo novo), NC-Q9 e "Já está na meta.": pedem decisão sua.

### O que bloqueia cada spec que sobra

| id | bloqueio | o que destrava |
|----|----------|----------------|
| `milestones` (2c) | commits da `milestones-next-cycle` sem aprovação; NC-Q7 pede decisão; MS-Q1, MP-Q2 e NC-Q11 com texto proposto ao PRODUCT-SPEC | você, no `/review` da `milestones-next-cycle` |
| `native-healthkit` | Xcode 26.4 ou mais novo | você: atualizar o Xcode (`docs/PENDING.md`) |
| `rules-engine` | fixtures `life-reset-run-1/2` sem a transcrição | você: transcrever as gravações 1 e 2 (`docs/PENDING.md`) |
| `screen-time-blocker` | `deferred`; depende da `native-healthkit` e da conta de desenvolvedor | você, depois da F9 |

## Fila sequencial para um workspace

| ordem | id | o que precisa antes |
|-------|----|---------------------|
| 1 | `low-findings-sweep`, rodada 2 (item 2 em qualquer card) | nada; só disputa arquivo com a própria varredura |
| 2 | `milestones` (fatia 2c) e `low-findings-sweep`, commits | sua aprovação no `/review` de cada uma |
| 3 | polimento do fim do ciclo (O2, O3) e limpeza da `rescueQuests` | merge da 2c |
| 4 | `native-healthkit` | Xcode 26.4 |
| 5 | `rules-engine` (fixtures) | transcrição das gravações |

## Lotes paralelos

Calculado em 2026-11-13 a partir do `contends_on` gravado em cada arquivo, para as specs `proposed` e `approved`
com `depends_on` entregue. Teto de 3 specs por lote, por decisão: acima disso, o custo de token e a sua revisão
no dia seguinte deixam de compensar.

| lote | specs | o que toca | por que não colidem |
|------|-------|------------|---------------------|
| 1 | `native-healthkit` | `app.json`, `package.json`, `app/settings.tsx` | é a única elegível |

O lote 1 não é executável no `/cycle`: a `native-healthkit` exige Xcode 26.4 e build de desenvolvimento.

Fora do lote 1, nominalmente:

- `milestones` (2c): `in-progress` e já implementada no working tree. O `contends_on` dela não colide com o da
  `native-healthkit`.
- `low-findings-sweep`: não é spec; feita no working tree. Os arquivos dela (`app/_layout.tsx`,
  `app/(onboarding)/if-then.tsx`, os dois seletores, `usePlanDraft.ts`, `inEffect.ts`, `Screen.tsx`, `EnergySheet.tsx`
  e `upgrade.ts`) não colidem com a 2c nem com a `native-healthkit`; o único arquivo comum com a 2c é o
  `docs/PENDING.md` (LFS-Q3). A rodada 2 recomendada fica dentro desses arquivos.
- `rules-engine`: `in-progress` e bloqueada pela transcrição.
- `screen-time-blocker`: `deferred`, e colidiria com a `native-healthkit` em `app.json` e `package.json`.

Ressalvas:

- Lote disjunto reduz conflito sem eliminar. Os dicionários de i18n ficam fora do `contends_on` por contrato e
  são editados por quase toda spec.
- Processo: só um workspace roda a auditoria (`--audit-only`); os demais usam `--no-audit`. Sem isso, o
  `BACKLOG.md` é reescrito por vários agents ao mesmo tempo.

## Gates

Medidos em 2026-11-14 com `pnpm gates` (saída 0) sobre `0d05e1a` mais o working tree da 2c e da `low-findings-sweep`,
sem commit:

| gate | resultado |
|------|-----------|
| `pnpm check` | saída 0; 460 arquivos; nenhum info (o `useIndexOf` saiu com a varredura) |
| `pnpm typecheck` | saída 0 |
| `pnpm test` | 80 arquivos, 1.880 testes passando |

Na atualização de 2026-11-13, só com a 2c: 458 arquivos no `check` com 1 info, 79 arquivos e 1.871 testes. A diferença
é a varredura: 2 arquivos novos (`inEffect.ts` e o teste dele) e 9 testes a mais (7 no `inEffect.test.ts`, 2 no
`answersUpgrade.test.ts`). Na auditoria completa de 2026-11-13, com o working tree limpo: 454 arquivos, 78 arquivos de
teste e 1.822 testes.

## Deriva registrada nesta auditoria

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `app-icon-splash` | o lembrete diário oferece a versão mínima no corpo ("15 flexões. Ou só 1, se o dia estiver corrido.") | o corpo é a frase se–então com a meta do dia, e nas semanas de versão mínima, com a ação mínima (AIS-Q2) | a spec estava errada: o PRODUCT-SPEC § Lembretes (linha 282) define o corpo. Item 3 reescrito, com nota |
| `milestones` | referências de linha da seção "O que já existe" e da nota de 2026-11-12 | `types.ts:338`, `xp.ts:64`, `ProgramRepository.ts:130` e `:139`, `weeks.ts:93`, `constants.ts:256`, `review.ts:160` e `:234`, `today.tsx:94` e `:235`, `contract.ts:17`, `insight.tsx:43`, `constants.ts:317`, `celebrations.ts:198`, `CelebrationHost.tsx:54` | referências corrigidas. Item 1 da fatia 2 marcado, com nota |
| `native-healthkit` | `currentTrainingDays` em `training.ts:5` em `main`; fatia 2 e `app-icon-splash` "sem merge" | `training.ts:6`; as duas em `main` desde a PR #5 | referências corrigidas |
| `screen-time-blocker` | `isUsageLimit` em `goals.ts:115` em `main` | `goals.ts:119` | referência corrigida |
| `rules-engine` | `rescueStartsOn` em `board.ts:99` e `schedule.ts:89` "no working tree" | as mesmas linhas, agora em `main` | nota corrigida |
| `milestones` (atualização incremental) | `contends_on` provável da 2c no planner (`src/engine/planner/compose.ts`) | `nextCycle` em `src/engine/progression/nextCycle.ts`, para evitar import circular; o diff toca `app/cycle-end.tsx`, `CycleEndView.tsx`, `useCycleEnd.ts`, `insight/cycle.ts`, `insight/formed.ts` e `ProgramRepository.ts` | `contends_on` regravado; `feature` passa a `milestones-next-cycle` |

Registrada em auditorias anteriores e confirmada em `main` nesta rodada:

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `milestones` | o resumo do ciclo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita (MP-D3) | a implementação desviou de propósito. Decisão sua (MP-Q2), com texto proposto ao PRODUCT-SPEC |
| `milestones` | o resumo leva as quests não graduadas para o ciclo 2 | lista as quests "ainda em formação" e oferece só o questionário | entrega parcial; a passagem é a fatia 2c (MP-Q1) |
| `milestones` | o contrato aparece no fim do onboarding | também volta ao `/contract` enquanto o programa não tem contrato, até o Dia 66 (`src/features/onboarding/entryRoute.ts:12`) | capacidade a mais, decidida no plano |
| `engine-baseline-frequency` | "cada quest de frequência variável" pergunta | as de abstinência não perguntam (BCF-D3); a pergunta some quando a dose já chega ao teto (BCF-Q3) | a implementação desviou, com motivo no plano. Decisão sua (BCF-Q2, BCF-Q3) |
| `engine-baseline-frequency` | B2 com Apple Health vencendo quando há dado | só dado real vence; o simulado é ignorado | era a recomendação da própria spec |
| `quantity-progress` | "desfazer tira o último incremento" | o check de uma água feita tira um passo e só desfaz a conclusão abaixo da meta; com a meta caída depois dos toques, foram 5 toques para desfazer | o corte está cumprido; o caso raro pede decisão (RV-D1) |
| `art-today-states`, `art-character-identity` | rótulos de acessibilidade por arte | artes decorativas, escondidas do leitor de tela | a spec estava errada (já corrigida) |
| `art-character-identity` | classe "ao lado do nível" | selo acima de "Nível N" (ACI-Q8) | desviou para caber no iPhone SE |
| `art-milestones` | `phase_consolidation` no Dia 45 | `null` no registro (`src/features/illustrations/scenes.ts:244`); a consolidação usa a `phase_building` | previsto na seção de riscos da spec; arte a refazer no `docs/PENDING.md` |
| `app-icon-splash` | abertura no `app.json` | abertura em JavaScript (`AppOpening`), sem `expo-splash-screen` (AIS-D2) | a implementação seguiu a regra do repo (módulo nativo fora da lista); a nativa fica para a F9 |
| `questionnaire-v2`, `engine-baseline-frequency`, `journey-summary`, `milestones` | texto proposto no PRODUCT-SPEC antes do código | código em `main` com constantes provisórias; PRODUCT-SPEC sem mudança | a implementação desviou do processo, não do conteúdo. Decisão sua (seção "O texto do PRODUCT-SPEC ficou para trás") |

## Pendências e achados

Conferidos em 2026-11-13 sobre `0d05e1a`, um a um. A atualização incremental acrescentou o que veio da 2c no working
tree.

### Decisões com você

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Arquivamento desta auditoria no índice do git | o `git mv` das seis specs deixou seis renames preparados no índice (`git diff --cached --stat`). O plano de commits da `milestones-next-cycle` leva os renames e as edições de `specs/` no commit `docs(specs)`; o `git-commits.md` pede o índice conferido antes do primeiro commit | você, ao aprovar os commits |
| Commits da `milestones-next-cycle` (fatia 2c) | plano de 12 commits no `docs/features/milestones-next-cycle/review/review.md`; nada commitado. A branch atual não segue o padrão, e o `review` propõe `feat/milestones-next-cycle` | você, no `/review` |
| Commits da `low-findings-sweep` | plano de 8 commits no `docs/features/low-findings-sweep/review/review.md`; nada commitado. O `review` recomenda duas branches e duas PRs: os 12 commits da 2c em `feat/milestones-next-cycle` e depois `fix/low-findings-sweep` a partir de `origin/main`. Se a rodada 2 recomendada acima rodar antes, o commit 4 muda de título e de conteúdo | você, no `/review` |
| LFS-Q3: onde ficam os critérios 🔒 LFS-P1 a LFS-P3 | o `docs/PENDING.md` também está no diff da 2c; o `review` da varredura propõe acrescentar o bloco dela no `PENDING.md` só na branch dela, com um conflito simples de "manter os dois blocos" no segundo merge | você |
| NC-Q7: atributos quando o ciclo novo começa pelo questionário | o código soma as conclusões anteriores só no botão do ciclo seguinte (mesmo perfil). O plano marca a pergunta como decisão sua | você |
| O1 do `/test` da 2c: a streak recomeça no ciclo novo | medido: `water` feita nos 66 dias mostrou "0 in a row" no Dia 1 do ciclo 2. O PRODUCT-SPEC § Ciclo seguinte não diz se a streak zera ou continua. Recomendação do `/test`: a streak da quest que segue continua (KB-6 conta a sequência da quest), numa fatia própria se você concordar | você |
| NC-Q9 e O6 da 2c: o botão "Começar um ciclo novo" da Hoje do programa terminado | continua abrindo o questionário, com o texto "para continuar, refaça o questionário", enquanto o resumo oferece o próximo ciclo. Recomendação do plano: trocar numa fatia de polimento se o rótulo confundir | você |
| RV-D1 da `quantity-progress` | aberta: o check de uma água feita só desfaz abaixo da meta; 5 toques medidos no caso raro. Recomendação do `review`: desfazer sempre e tirar um passo | você |
| MP-Q1, as seis decisões da fatia 2c e NC-Q1 a NC-Q11 | o `/analyze` da 2c adotou a opção conservadora em cada uma (NC-D1 a NC-D20); NC-Q1, NC-Q3 e NC-Q11 trazem texto proposto ao PRODUCT-SPEC | você |
| A1 da `art-milestones` (rosto da `cycle_end` atrás do texto) | entrou em `main` como aceito na rodada 2 do `review`. Os critérios AM-T9 e AM-T13 seguem ❌ até a arte nova. Esta auditoria leu o merge como aceite e arquivou a spec; se não for, a spec volta para `specs/` | você |
| Artes a refazer: `phase_consolidation` e `cycle_end`; reexportar as medalhas com fundo `#0C0A08` (opcional) | as três no `docs/PENDING.md` (linhas 323, 333 e 341) | você (gerador de imagem) |
| Textos propostos ao PRODUCT-SPEC e KB-15 | BF-Q1/KB-15, BCF-Q1, MS-Q1, MP-Q2, QP-Q6, ACI-Q10, NC-Q1, NC-Q3 e NC-Q11, nenhum aplicado | você |
| Perguntas dos planos da PR #5 (QP-Q, ATS-Q, ACI-Q, MP-Q, AM-Q, AIS-Q, BCF-Q) | abertas, cada uma implementada na opção recomendada | você |

### Verificação que ainda falta

| item | situação | dono |
|------|----------|------|
| Critérios 🔒 das sete features da PR #5 (QP-P1, ATS-P1, ACI-P1, MP-P1, MP-P2, AM-P1, AIS-P1 a P3, BCF-P1 a P3) | no `docs/PENDING.md`, linhas 400 a 488 | você, no iPhone |
| LFS-P1 a LFS-P3 da `low-findings-sweep`: abertura sem barra de título, rolagem animada até o seletor do último card e VoiceOver na folha de energia | roteiro no `docs/features/low-findings-sweep/test/report.md`; ainda fora do `docs/PENDING.md` (LFS-Q3) | você, no iPhone |
| NC-P1 e NC-P2 da 2c: backup antes de começar o ciclo seguinte e o roteiro com o relógio real | no `docs/PENDING.md`, linhas 494 e 498; só no fim do seu primeiro ciclo, por volta de janeiro de 2027 | você, no iPhone |

### Achados sem dono, reconferidos

| achado | situação medida | dono |
|--------|-----------------|------|
| Links "Spec de origem" dos `analyze/plan.md` | os sete planos da PR #5 apontam para `../../../../specs/<id>.md` na linha 3. O caminho já saía do repositório e, com o arquivamento, o alvo também saiu de `specs/`. O alvo certo é `../spec.md` (na `baseline-current-frequency`, `../../engine-baseline-frequency/spec.md`). A auditoria não edita `docs/features/**` além do arquivamento | quem rodar o `/observe` delas |
| `Invalid VFS state` / `DB_OPEN_FAILED` no web ao abrir a URL de novo | o contorno (`localStorage` e `reload`, sem `open`) funciona; a causa segue sem investigação e nada em `.claude/` registra o contorno (grep vazio). Reapareceu três vezes no `/test` da `low-findings-sweep` (O2: "Couldn't open the app data." numa recarga rápida, resolvido recarregando de novo); só no navegador, disputa do OPFS entre duas páginas | **sem dono**; recomendação: anotar o contorno na skill do `/test` |
| `agent-browser`: clique fora da área visível, `set viewport` com dois argumentos, laços com seletor frouxo | nada disso está em `.claude/` (grep vazio) | **sem dono**; recomendação: anotar na skill do `/test` |
| Achados baixos do `/test` da PR #5: cabeçalho "index" sobre a abertura (`app-icon-splash`); toque repetido no "Já faço isso" marca edição e o seletor do último card abre sob o rodapé (`baseline-current-frequency`) | resolvidos no working tree, feature `low-findings-sweep`, sem commit: `Stack.Screen name="index"` com `headerShown: false` (`app/_layout.tsx:46`); o último card rola até o fim quando o seletor aparece (`app/(onboarding)/if-then.tsx:31`, `:33`, `:53`, `:98` e `:122`, com o `scrollRef` em `src/ui/components/Screen.tsx:63`); o toque no valor em vigor não edita (`src/features/onboarding/usePlanDraft.ts:147` e `:151`, comparação em `src/features/onboarding/inEffect.ts`). Medidos no `pnpm web` a 390 e 375, pt-BR e en, com controle negativo no cabeçalho | `low-findings-sweep`; fecha com o merge |
| Quadro vazio por cerca de 50 ms quando a `all_done` falha; fundo das boas-vindas 19 a 38 ms depois do texto; total antigo durante a celebração (A2 da `quantity-progress`) | só no web ou com falha de asset | **sem dono**; baixo |
| `EnergyIcon` do fallback fora do `aria-hidden`; miniatura dos avisos com raio 8 contra 12 do artboard | o `EnergyIcon` está resolvido no working tree, feature `low-findings-sweep`: o ícone fica dentro de um `View` com `hiddenFromAccessibility` (`src/features/today/EnergySheet.tsx:71`), e o radio "Low energy" perdeu o nó `image` no navegador. A miniatura é anterior à `art-today-states` e segue igual | `low-findings-sweep` para o `EnergyIcon` (fecha com o merge); a miniatura segue **sem dono**, baixo |
| `useIndexOf` do Biome em `src/engine/questionnaire/upgrade.ts:25` | resolvido no working tree, feature `low-findings-sweep`: `levels.indexOf(answers.B2)` em `src/engine/questionnaire/upgrade.ts:26`, com dois casos novos no `answersUpgrade.test.ts`; o `pnpm check` desta rodada saiu sem o info | `low-findings-sweep`; fecha com o merge |
| Indicador de cerca de 70 ms antes da Hoje (A2 da `app-icon-splash`) | segue igual; a troca pela `AppOpening` é escolha de visual (decisão 2 no `review.md` dela) | nenhum |
| O1 do `/test` da `low-findings-sweep`: card do meio colado no rodapé a 375 × 667 abre o seletor escondido | medido: com o "Já faço isso" do treino de força encostado no fim da área rolável (fundo em y 594, área até 598), abrir o seletor não rola, e os chips ficam em y 668 a 712, sob o rodapé. É o caso que a LFS-D2 deixou fora da rodada 1 | `low-findings-sweep`, rodada 2 (recomendação do próximo `/cycle`) |
| O2 do `/test` da 2c: o corpo do `CycleEnd` diz "o resto ainda está em formação" mesmo quando nenhuma quest segue | texto da `milestones-phases`; aparece com hábitos formados e a lista vazia | polimento da `milestones` depois do merge da 2c (o arquivo está no diff) |
| O3 do `/test` da 2c: no Dia 1 do ciclo novo, a dica da fundação fala da versão mínima nas 3 primeiras semanas de cada quest | verdade por quest, mas as que seguiram já pedem a meta cheia | polimento da `milestones` depois do merge da 2c |
| Chrome não expõe o rótulo do `ContractMedal` | o `aria-label` está no DOM; conferir no VoiceOver | você (AM-P1) |
| `/cycle-end` pela URL com a revisão pendente | resolvido no working tree: com a revisão pendente, o `/cycle-end` volta à Hoje (`app/cycle-end.tsx:19`), percorrido no NC-T9 | `milestones-next-cycle` |

### Herdadas e reconferidas

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | aberta: `src/engine/__tests__/fixtures/` só tem `builders.ts` | você (`docs/PENDING.md`) |
| Abrir o app no Expo Go e percorrer F2 a F7, a PR #4 e a PR #5 | abertas, critérios 🔒; "Instalar o Expo Go no iPhone" também segue aberto | você (`docs/PENDING.md`) |
| "Não refazer o questionário entre a `questionnaire-v2` e a `engine-baseline-frequency`" (`docs/PENDING.md:354`) | pode fechar: as duas estão em `main` desde a PR #4 | você (a auditoria não edita o `PENDING.md`) |
| "Terminar o questionário que estiver pela metade" (`docs/PENDING.md:349`) | o `review` da `art-character-identity` recomendava marcar como feito depois dos commits, que já estão em `main` | você |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2 (2026-11-13) | você (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file` mostra `Mach-O 64-bit executable x86_64` | você (`docs/PENDING.md`) |
| Hábitos formados no ciclo seguinte: o PRODUCT-SPEC diz que continuam, o Perfil lê só o programa atual | resolvida no working tree, sem commit: o Perfil lê `getGraduatedQuests` de todos os programas (`src/data/repositories/ProgramRepository.ts:169`, usado em `src/features/profile/useProfileOverview.ts:54`); NC-T5 mostrou o formado do ciclo 1 no Perfil do ciclo 2. Fecha com o merge | `milestones-next-cycle` |
| `rescueQuests` (`src/engine/progression/rescue.ts:31`) só é chamada por teste | aberta: o app usa `rescueStartsOn` (`rescue.ts:55`), chamada em `src/engine/progression/board.ts:99` e `src/engine/reminders/schedule.ts:89`. O `/test` da 2c passou a usá-la em `src/engine/__tests__/nextCycle.test.ts:12` e `:423`, além de `progression.test.ts:23` | **sem dono**; recomendação: depois do merge da 2c, reescrever esses testes sobre `rescueStartsOn` e apagar a função |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos | aberta: `src/engine/catalog/quests.ts:325` e `:329`, sem regra no PRODUCT-SPEC | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 e as perguntas dos planos da PR #4 (LT-Q, QV-Q, BF-Q, JS-Q e MS-Q) | abertas, adotadas pela recomendação de cada plano | você |
| Sinais do questionário que nenhuma regra lê | E1, E2 e G1 (`src/engine/questionnaire/signals.ts:45`, `:46` e `:48`) | você (pergunta em aberto da `questionnaire-v2`) |
| "Já está na meta." quando o passo da rampa arredonda para a mesma meta | a água em 2 L com alvo 2,5 L na revisão da semana 4 (`docs/features/engine-baseline-frequency/test/report.md:45`) | **sem dono**; pede decisão de texto |
| Abrir `/today` direto com programa sem contrato não leva ao `/contract` | o gate só vale na entrada `/` (`app/index.tsx:11`) | nenhum (o review da `milestones` recomendou deixar assim) |
| `getLatest` lança `SyntaxError` com JSON corrompido | aberta: `src/data/mappers/answersMapper.ts:27` e `profileMapper.ts:105` | nenhum (aceita no review) |
| `STATE.md` com `review` em `in-progress` depois do merge | 21 das 31 features (9 da PR #3, 5 da PR #4 e as 7 da PR #5) | quem rodar o `/review` ou o `/observe` delas |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0 | nenhum (fica registrada) |

Fechadas nesta auditoria:

- Commits, nome da branch, plano de commits único, `phaseScene.ts` no commit da `milestones-phases` e ordem de
  `i18n` antes de `app`: resolvidos pelo merge da PR #5.
- `PLAN_PLACEHOLDER` no `review/review.md` da `art-character-identity`: não existe mais (grep vazio).
- `/test` da `app-icon-splash` (sem ❌; 1.622 testes na passada) e da `baseline-current-frequency` (15 ✅, 0 ❌,
  3 🔒; 1.822 testes): feitos.
- Retestes do A2 e do A3 da `art-milestones` e do A1 da `milestones-phases`: ✅ nos dois `test/report.md`.
- Efeito duplo do React no `useMilestoneScreens`: nenhum `StrictMode` em `app/` nem em `src/`; não reproduzível.

Fechadas em auditorias anteriores e não reabertas: V2 (`A2` malformado), V3 (ordem das colunas de `profiles`),
`getBaseline` com janela de 0 dias, Q11 (`avgSleepHours`), versão gravada das respostas no backup, skills
globais, `agent-browser` 0.27.0, abstinência ganhando dias só na semana 4, penalidade de vícios diferente com e
sem Disciplina em A2, artes extras sem registro.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal. O bloqueio de redes sociais já tem spec,
`deferred`: [`screen-time-blocker`](screen-time-blocker.md). A galeria de medalhas também fica para a v2
(fora do corte da [`art-milestones`](../docs/features/art-milestones/spec.md)).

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
| `quantity-progress` | F3 | Progresso parcial em quests de quantidade | 2026-11-13 (PR #5, `0d05e1a`) | [`docs/features/quantity-progress/spec.md`](../docs/features/quantity-progress/spec.md) |
| `art-today-states` | F8 | Arte nos avisos da Hoje, no check-in e na revisão | 2026-11-13 (PR #5, `0d05e1a`) | [`docs/features/art-today-states/spec.md`](../docs/features/art-today-states/spec.md) |
| `art-character-identity` | F8 | Retratos do personagem: avatar, faixas de nível, classes e boas-vindas | 2026-11-13 (PR #5, `0d05e1a`) | [`docs/features/art-character-identity/spec.md`](../docs/features/art-character-identity/spec.md) |
| `art-milestones` | F8 | Medalhas de streak e cenas das fases | 2026-11-13 (PR #5, `0d05e1a`) | [`docs/features/art-milestones/spec.md`](../docs/features/art-milestones/spec.md) |
| `app-icon-splash` | F8 | Ícone, abertura e texto das notificações | 2026-11-13 (PR #5, `0d05e1a`) | [`docs/features/app-icon-splash/spec.md`](../docs/features/app-icon-splash/spec.md) |
| `engine-baseline-frequency` | F1 | Semana 1 a partir do que você já faz, com dias e meta subindo separados | 2026-11-13 (fatia 1 na PR #4, `3f0689d`; fatia 2 na PR #5, `0d05e1a`) | [`docs/features/engine-baseline-frequency/spec.md`](../docs/features/engine-baseline-frequency/spec.md); fatia 2 em [`docs/features/baseline-current-frequency/`](../docs/features/baseline-current-frequency/STATE.md) |

Subtarefas de épico e fatias entregues de specs ainda abertas (a spec continua em `specs/` até o último item):

| entrega | spec | entregue em | histórico |
|---------|------|-------------|-----------|
| `rules-engine-profile-catalog` | `rules-engine` | 2026-11-09 (PR #1, `9dc814c`) | [`docs/features/rules-engine-profile-catalog/`](../docs/features/rules-engine-profile-catalog/STATE.md) |
| `rules-engine-planner` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-planner/`](../docs/features/rules-engine-planner/STATE.md) |
| `rules-engine-progression-xp` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-progression-xp/`](../docs/features/rules-engine-progression-xp/STATE.md) |
| fatia 1: contrato, compromisso e marco | `milestones` | 2026-11-12 (PR #4, `3f0689d`) | [`docs/features/milestones/`](../docs/features/milestones/STATE.md) |
| fatia 2: telas de fase e resumo do ciclo (sem a passagem para o ciclo 2) | `milestones` | 2026-11-13 (PR #5, `0d05e1a`) | [`docs/features/milestones-phases/`](../docs/features/milestones-phases/STATE.md) |
