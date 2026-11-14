# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria (`/spec --sync`): 2026-11-14, contra `origin/main` em `839285a` (PR #6). A PR #6 levou para `main`, num
squash, a fatia 2c da `milestones` (feature `milestones-next-cycle`) e as duas rodadas da `low-findings-sweep`. Esta
rodada conferiu no código o item que faltava da `milestones`, marcou o item, passou a spec a `done` e a arquivou em
[`docs/features/milestones/spec.md`](../docs/features/milestones/spec.md). Também fechou os achados que a varredura
resolveu, corrigiu as referências de linha que a PR #6 deslocou, mediu os gates de novo e escolheu a recomendação do
próximo `/cycle`.

Auditorias anteriores: a completa de 2026-11-13, contra `0d05e1a` (PR #5), arquivou seis specs; as duas incrementais
que vieram depois (2026-11-13 e 2026-11-14) leram a 2c e a `low-findings-sweep` ainda sem commit. A completa de
2026-11-12, contra `3f0689d`, arquivou três specs da PR #4.

## Contadores

Specs em `specs/`, pelo `status` gravado em cada arquivo depois desta auditoria:

| status | quantidade |
|--------|-----------|
| approved | 1 |
| proposed | 0 |
| in-progress | 1 |
| deferred | 1 |
| rejected | 0 |
| superseded | 0 |
| **total** | **3** |

Entregues e arquivadas em `docs/features/`: 26 specs (7 até a PR #2, 9 da PR #3, 3 da PR #4, 6 da PR #5 e 1 da PR #6).
Subtarefas de épico entregues: 3, as três da `rules-engine`. Nenhuma feature tem trabalho sem commit.

## Em andamento

| id | roadmap | o que falta | situação | quem destrava |
|----|---------|-------------|----------|---------------|
| [`rules-engine`](rules-engine.md) | F1 | fixtures `life-reset-run-1/2` | entrega parcial órfã: `src/engine/__tests__/fixtures/` só tem `builders.ts` (conferido em 2026-11-14); a transcrição em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md) não traz a resposta escolhida em cada gravação nem a semana 1 de cada uma | você, anotando as respostas e a semana 1 de cada gravação (`docs/PENDING.md`) |

## O texto do PRODUCT-SPEC ficou para trás

O `PRODUCT-SPEC.md` não muda desde a PR #3 (`git log -- docs/PRODUCT-SPEC.md` termina em `f1582d0`), e a
`KNOWLEDGE-BASE.md` não muda desde o bootstrap (`d956ec6`, 14 regras, de KB-1 a KB-14). Tudo o que a tabela abaixo
descreve está em `main`. Nenhum texto proposto foi aplicado: a política do `/cycle` proíbe editar o PRODUCT-SPEC e a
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
| § XP › Streaks | não fala do compromisso dos 70% | o contrato tem o compromisso, e o Insight mostra o andamento | [`milestones`](../docs/features/milestones/spec.md), item 1 (MS-Q1) |
| linha 290 (§ Fases › Ciclo seguinte) | zeram Dia N, fase e contrato | o compromisso também zera; o Dia 1 é o dia do toque, a quest que segue fica nos mesmos dias da semana, parte da meta atingida, não volta à versão mínima, e os atributos do Dia 1 partem do fim do ciclo anterior | `milestones`, item 2; NC-Q1, NC-Q3 e NC-Q11 (`docs/features/milestones-next-cycle/analyze/plan.md`) |
| § Fases › Troca de fase visível | o resumo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita | MP-Q2 (`docs/features/milestones-phases/analyze/plan.md`) |
| § Catálogo › Quests de quantidade | não diz o que acontece ao desfazer abaixo da meta | desfazer tira um passo; abaixo da meta, a conclusão e o XP saem; concluída, não soma mais | QP-Q6 (`docs/features/quantity-progress/analyze/plan.md`) |
| § Ilustrações › Lista da v1 | 32 cenas, 4 telas de onboarding e 1 avatar | 5 telas de onboarding, avatar, 4 faixas, 8 classes, as artes de estado e de energia, medalhas e cenas de fase | ACI-Q10 (`docs/features/art-character-identity/analyze/plan.md`); não muda regra |

A KB-15 proposta pela `engine-baseline-frequency` não entrou.

Constantes provisórias que esperam essa aprovação, todas em `src/engine/constants.ts`, nas mesmas linhas da auditoria
anterior: `MAX_AREA_FOCUS_ANSWERS` (`:37`), as quatro tabelas `PREFERRED_QUESTS_BY_*` (`:173` a `:193`),
`TRAINING_DAYS_PER_WEEK` (`:130`), `TRAINING_QUESTS` (`:137`), `DEFAULT_CURRENT_DAYS` (`:146`),
`START_DATE_MAX_DAYS_AHEAD` (`:149`), `DAYS_RAMP_START_QUEST_WEEK` (`:250`) e `COMMITMENT_MIN_RATE` (`:317`). A 2c
acrescentou quatro regras provisórias sem constante nova (NC-R2, NC-R3, NC-R5 e NC-R8 do plano da
`milestones-next-cycle`); o texto proposto para elas está nas perguntas NC-Q1, NC-Q3 e NC-Q11.

Enquanto o texto não entra, um `/analyze` que leia essas seções do PRODUCT-SPEC parte de regra velha.

## Ordem recomendada

| # | id | roadmap | título | status | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|--------|-------|--------|------------|-------------|---------|
| 1 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | approved | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não |
| - | [`rules-engine`](rules-engine.md) | F1 | Motor de regras (falta só as fixtures) | in-progress | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim |
| - | [`screen-time-blocker`](screen-time-blocker.md) | v2 | Bloqueio de redes sociais pelo Tempo de Uso do iOS | deferred | médio | G | native-healthkit | `app.json`, `package.json` | não |

### Recomendação para o próximo `/cycle`

Nenhuma spec aberta é executável pelo `/cycle` agora. A `native-healthkit` espera o Xcode 26.4 (`xcodebuild -version`
mostra 26.2 em 2026-11-14), a `rules-engine` espera a transcrição das gravações e a `screen-time-blocker` está
`deferred`. Uma spec nova nasceria `proposed` e precisaria da sua aprovação. Sobram os achados sem dono, levados ao
`/analyze` como descrição livre, como a rodada anterior fez com a `low-findings-sweep`.

**Tarefa: `cycle-end-polish`, polimento do fim do ciclo e limpeza da `rescueQuests`.** A PR #6 tirou o bloqueio que
segurava estes três itens (os arquivos estavam no diff da 2c, sem commit).

| # | item verificável | origem | onde provavelmente mexe |
|---|------------------|--------|-------------------------|
| 1 | No resumo do ciclo com hábitos formados e nenhuma quest seguindo (`summary.inProgress` vazio), o corpo não diz que "o resto ainda está em formação". Com quests seguindo, o corpo continua como hoje. Vale em pt-BR e en, nas formas zero, um e vários | O2 de `docs/features/milestones-next-cycle/test/report.md:67`. O texto está em `src/i18n/pt-BR.ts:1165` e `:1167` e em `src/i18n/en.ts:1165` e `:1167`; o corpo depende só do número de formados (`cycleBody(summary.formed.length)` em `src/features/milestones/CycleEndView.tsx:57`, `useMilestoneText.ts:78`) | `useMilestoneText.ts`, `CycleEndView.tsx`, os dois dicionários |
| 2 | Na Hoje, num dia da fundação em que nenhuma quest do quadro está na fase da versão mínima (`minimalPhase` falso em todas), o aviso da fundação não diz que a meta é a versão mínima. Quando alguma quest está nessa fase, o aviso fica como hoje | O3 de `docs/features/milestones-next-cycle/test/report.md:68`. O corpo é fixo (`today.foundation.body`, `src/i18n/pt-BR.ts:153`), mostrado por `src/features/today/TodayNotices.tsx:86` a `:91` sempre que `foundation` é verdadeiro (`app/(tabs)/today.tsx:198`). Base do texto: PRODUCT-SPEC linha 263 ("Toda quest nova começa pela `versaoMinima`"); as quests que seguem mantêm o `startDate` (`src/engine/progression/nextCycle.ts:72`) | `TodayNotices.tsx`, `app/(tabs)/today.tsx` (só a prop), os dois dicionários |
| 3 | `rescueQuests` sai do motor e do índice; os testes que a usam passam a usar `rescueStartsOn`, sem perder caso | `src/engine/progression/rescue.ts:31`, exportada em `src/engine/progression/index.ts:60`, chamada só em `src/engine/__tests__/progression.test.ts:23`, `:1112` e `:1273` e em `nextCycle.test.ts:12` e `:423`. O app usa `rescueStartsOn` (`rescue.ts:55`) em `board.ts:99` e `reminders/schedule.ts:89` | `rescue.ts`, `progression/index.ts`, os dois testes |

Decisão adotada no item 2, pela política do `/cycle` (menor raio de impacto): reescrever o corpo do aviso, sem
escondê-lo. O título "Proteger o streak vale mais que bater a meta." e o rótulo da fase continuam valendo no ciclo novo.
Se você preferir esconder o aviso, a troca é de uma condição. O item 1 não pede decisão: o texto de hoje afirma algo
falso.

Custo e risco: effort P, Expo Go, validável no `pnpm web` com o relógio deslocado (`hrpgClockOffsetMs`), do jeito que o
`/test` da `milestones-next-cycle` chegou ao fim do ciclo. Texto novo nos dois idiomas, sem migration, sem dependência e
sem regra nova no motor. O item 3 mexe em teste do motor e precisa provar que os casos de resgate continuam cobertos.

Valor real: os itens 1 e 2 aparecem no fim do seu primeiro ciclo, por volta de janeiro de 2027, e no Dia 1 do ciclo 2. O
item 1 é o único texto do app que hoje afirma algo falso numa tela que você vai ver. O item 3 não muda nada no aparelho;
entra porque disputa os mesmos testes da 2c e estava esperando o merge dela.

Fora do corte, e por quê:

- O1 da 2c (a streak da quest que segue recomeça no ciclo novo): o PRODUCT-SPEC § Ciclo seguinte não diz se a streak
  zera ou continua. Pede decisão sua.
- O6 e NC-Q9 (a Hoje do programa terminado oferece "Começar um ciclo novo" pelo questionário,
  `app/(tabs)/today.tsx:235`, enquanto o resumo oferece o próximo ciclo): pede decisão sua sobre o rótulo e a ação.
- NC-Q7, RV-D1 e "Já está na meta." (`src/i18n/pt-BR.ts:289`): pedem decisão sua.
- Miniatura dos avisos com raio 8 contra 12 do artboard: o `SceneThumb` (`src/ui/components/Scene.tsx:261`, `radius.sm`)
  também desenha as miniaturas do `ChainCard` e do `DecisionSheet`, e trocar o raio ali exige conferir os outros
  artboards. Cosmético.
- Contorno do `Invalid VFS state` e notas do `agent-browser` na skill do `/test`: mexem em `.claude/`, não no app.
- Links "Spec de origem" quebrados nos `analyze/plan.md`: mexem em `docs/features/**`, não no app.

### O que bloqueia cada spec que sobra

| id | bloqueio | o que destrava |
|----|----------|----------------|
| `native-healthkit` | Xcode 26.4 ou mais novo (26.2 em 2026-11-14) | você: atualizar o Xcode (`docs/PENDING.md`) |
| `rules-engine` | fixtures `life-reset-run-1/2` sem a transcrição | você: transcrever as gravações 1 e 2 (`docs/PENDING.md`) |
| `screen-time-blocker` | `deferred`; depende da `native-healthkit` e da conta de desenvolvedor | você, depois da F9 |

## Fila sequencial para um workspace

| ordem | id | o que precisa antes |
|-------|----|---------------------|
| 1 | `cycle-end-polish` (descrição livre) | nada |
| 2 | `native-healthkit` | Xcode 26.4 |
| 3 | `rules-engine` (fixtures) | transcrição das gravações |

## Lotes paralelos

Calculado em 2026-11-14 a partir do `contends_on` gravado em cada arquivo, para as specs `proposed` e `approved` com
`depends_on` entregue. Teto de 3 specs por lote, por decisão: acima disso, o custo de token e a sua revisão no dia
seguinte deixam de compensar.

| lote | specs | o que toca | por que não colidem |
|------|-------|------------|---------------------|
| 1 | `native-healthkit` | `app.json`, `package.json`, `app/settings.tsx` | é a única elegível |

O lote 1 não é executável no `/cycle`: a `native-healthkit` exige Xcode 26.4 e build de desenvolvimento.

Fora do lote 1, nominalmente:

- `rules-engine`: `in-progress` e bloqueada pela transcrição.
- `screen-time-blocker`: `deferred`, e colidiria com a `native-healthkit` em `app.json` e `package.json`.
- `cycle-end-polish`: não é spec. Os arquivos dela (`useMilestoneText.ts`, `CycleEndView.tsx`, `TodayNotices.tsx`,
  `app/(tabs)/today.tsx`, `rescue.ts`, `progression/index.ts`, `progression.test.ts`, `nextCycle.test.ts`) não colidem
  com o `contends_on` da `native-healthkit`. As duas poderiam rodar juntas se o Xcode já estivesse atualizado.

Ressalvas:

- Lote disjunto reduz conflito sem eliminar. Os dicionários de i18n ficam fora do `contends_on` por contrato e são
  editados por quase toda spec; a `native-healthkit` e a `cycle-end-polish` mexem os dois neles.
- Processo: só um workspace roda a auditoria (`--audit-only`); os demais usam `--no-audit`. Sem isso, o `BACKLOG.md` é
  reescrito por vários agents ao mesmo tempo.

## Gates

Medidos em 2026-11-14 sobre `839285a` com o working tree limpo, antes das edições desta auditoria (que só tocam
markdown):

| gate | resultado |
|------|-----------|
| `pnpm check` | saída 0; 463 arquivos; nenhum info |
| `pnpm typecheck` | saída 0 |
| `pnpm test` | saída 0; 81 arquivos, 1.889 testes passando |

Na segunda atualização de 2026-11-14 (working tree com a 2c e a rodada 1 da varredura): 460 arquivos, 80 arquivos de
teste e 1.880 testes. A diferença é a rodada 2 da `low-findings-sweep`: `revealScroll.ts`, `useScrollReveal.ts` e o
teste `revealScroll.test.ts` (9 testes).

## Deriva registrada nesta auditoria

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `milestones` | `STREAK_CONTRACTS` em `types.ts:338`; `setStreakContract`, `signContract` e `markPhaseShown` em `ProgramRepository.ts:130`, `:139` e `:151`; `formedHabits` lido em `useProfileOverview.ts:54` | `types.ts:347`; `ProgramRepository.ts:195`, `:204` e `:216`; `useProfileOverview.ts:42` | a PR #6 deslocou as linhas. Referências corrigidas antes do arquivamento |
| `milestones` | `feature: milestones-next-cycle` | arquivada em `docs/features/milestones/`, a pasta da fatia 1, com `feature: milestones` | o mesmo arranjo da `engine-baseline-frequency`. Os três `STATE.md` (`milestones`, `milestones-phases`, `milestones-next-cycle`) trazem `spec: milestones` |
| `rules-engine` | `rescueQuests` usada só em `progression.test.ts` | também em `nextCycle.test.ts:12` e `:423`, desde a PR #6 | nota acrescentada à spec; a limpeza é o item 3 da recomendação |
| `native-healthkit` | Xcode "medido em 2026-11-11: 26.2" | 26.2 (build 17C52) em 2026-11-14 | data atualizada |

Registrada em auditorias anteriores e confirmada em `main` nesta rodada:

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `milestones` | o resumo do ciclo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita (MP-D3; `app/cycle-end.tsx:19` volta à Hoje com a revisão pendente) | a implementação desviou de propósito. Decisão sua (MP-Q2), com texto proposto ao PRODUCT-SPEC |
| `milestones` | o contrato aparece no fim do onboarding | também volta ao `/contract` enquanto o programa não tem contrato, até o Dia 66 (`src/features/onboarding/entryRoute.ts:12`) | capacidade a mais, decidida no plano |
| `engine-baseline-frequency` | "cada quest de frequência variável" pergunta | as de abstinência não perguntam (BCF-D3); a pergunta some quando a dose já chega ao teto (BCF-Q3) | a implementação desviou, com motivo no plano. Decisão sua (BCF-Q2, BCF-Q3) |
| `engine-baseline-frequency` | B2 com Apple Health vencendo quando há dado | só dado real vence; o simulado é ignorado (`src/engine/planner/training.ts:7`) | era a recomendação da própria spec |
| `quantity-progress` | "desfazer tira o último incremento" | o check de uma água feita tira um passo e só desfaz a conclusão abaixo da meta; com a meta caída depois dos toques, foram 5 toques para desfazer | o corte está cumprido; o caso raro pede decisão (RV-D1) |
| `art-today-states`, `art-character-identity` | rótulos de acessibilidade por arte | artes decorativas, escondidas do leitor de tela | a spec estava errada (já corrigida) |
| `art-character-identity` | classe "ao lado do nível" | selo acima de "Nível N" (ACI-Q8) | desviou para caber no iPhone SE |
| `art-milestones` | `phase_consolidation` no Dia 45 | `null` no registro (`src/features/illustrations/scenes.ts:244`); a consolidação usa a `phase_building` | previsto na seção de riscos da spec; arte a refazer no `docs/PENDING.md` |
| `app-icon-splash` | abertura no `app.json` | abertura em JavaScript (`AppOpening`, `app/index.tsx:9`), sem `expo-splash-screen` (AIS-D2) | a implementação seguiu a regra do repo (módulo nativo fora da lista); a nativa fica para a F9 |
| `app-icon-splash` | o lembrete diário oferece a versão mínima no corpo | o corpo é a frase se–então com a meta do dia, e nas semanas de versão mínima, com a ação mínima (AIS-Q2) | a spec estava errada; já corrigida |
| `questionnaire-v2`, `engine-baseline-frequency`, `journey-summary`, `milestones` | texto proposto no PRODUCT-SPEC antes do código | código em `main` com constantes provisórias; PRODUCT-SPEC sem mudança | a implementação desviou do processo, não do conteúdo. Decisão sua (seção "O texto do PRODUCT-SPEC ficou para trás") |

## Pendências e achados

Conferidos em 2026-11-14 sobre `839285a`, um a um.

### Decisões com você

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Arquivamento desta auditoria no índice do git | o `git mv specs/milestones.md docs/features/milestones/spec.md` deixou um rename preparado no índice; `git diff --cached --stat` não sai vazio. O commit de fechamento (`docs(specs)`) leva o rename, as edições de `specs/` e as duas linhas do `docs/PENDING.md`; o `git-commits.md` pede o índice conferido antes do primeiro commit | você, ao aprovar o commit |
| O1 da 2c: a streak recomeça no ciclo novo | medido no `/test` da 2c: `water` feita nos 66 dias mostrou "0 in a row" no Dia 1 do ciclo 2. O PRODUCT-SPEC § Ciclo seguinte (linha 290) não diz se a streak zera ou continua. Recomendação do `/test`: a streak da quest que segue continua (KB-6 conta a sequência da quest), numa fatia própria se você concordar | você |
| NC-Q9 e O6 da 2c: o botão "Começar um ciclo novo" da Hoje do programa terminado | continua abrindo o questionário (`app/(tabs)/today.tsx:235`, com `redo.start`), enquanto o resumo oferece o próximo ciclo. Recomendação do plano: trocar numa fatia de polimento se o rótulo confundir | você |
| NC-Q7: atributos quando o ciclo novo começa pelo questionário | o código soma as conclusões anteriores só no botão do ciclo seguinte (mesmo perfil, `loadDay1Attributes`). O plano marca a pergunta como decisão sua | você |
| RV-D1 da `quantity-progress` | aberta: o check de uma água feita só desfaz abaixo da meta; 5 toques medidos no caso raro. Recomendação do `review`: desfazer sempre e tirar um passo | você |
| MP-Q1, NC-Q1 a NC-Q11 e as perguntas dos planos da PR #5 (QP-Q, ATS-Q, ACI-Q, MP-Q, AM-Q, AIS-Q, BCF-Q) | abertas, cada uma implementada na opção recomendada; NC-Q1, NC-Q3 e NC-Q11 trazem texto proposto ao PRODUCT-SPEC | você |
| LFS-Q1 a LFS-Q4 da `low-findings-sweep` | abertas, cada uma implementada na opção recomendada; o bloco das pendências dela entrou no `docs/PENDING.md` junto com o da 2c (linhas 507 a 520), o que resolve a LFS-Q3 | você |
| A1 da `art-milestones` (rosto da `cycle_end` atrás do texto) | entrou em `main` como aceito. Os critérios AM-T9 e AM-T13 seguem ❌ até a arte nova | você |
| Artes a refazer: `phase_consolidation` e `cycle_end`; reexportar as medalhas com fundo `#0C0A08` (opcional) | as três no `docs/PENDING.md` (linhas 325, 335 e 343) | você (gerador de imagem) |
| Textos propostos ao PRODUCT-SPEC e KB-15 | BF-Q1/KB-15, BCF-Q1, MS-Q1, MP-Q2, QP-Q6, ACI-Q10, NC-Q1, NC-Q3 e NC-Q11, nenhum aplicado | você |

### Verificação que ainda falta

| item | situação | dono |
|------|----------|------|
| Critérios 🔒 das features da PR #5 (QP-P1, ATS-P1, ACI-P1, MP-P1, MP-P2, AM-P1, AIS-P1 a P3, BCF-P1 a P3) | no `docs/PENDING.md`, linhas 402 a 495 | você, no iPhone |
| NC-P1 e NC-P2 da 2c: backup antes de começar o ciclo seguinte e o roteiro com o relógio real | no `docs/PENDING.md`, linhas 496 e 500; só no fim do seu primeiro ciclo, por volta de janeiro de 2027 | você, no iPhone |
| LFS-P1 a LFS-P3 da `low-findings-sweep`: abertura sem barra de título, rolagem até o seletor aberto e VoiceOver na folha de energia | no `docs/PENDING.md`, linhas 507, 510 e 516 | você, no iPhone |

### Achados sem dono, reconferidos

| achado | situação medida | dono |
|--------|-----------------|------|
| O2 do `/test` da 2c: o corpo do `CycleEnd` diz "o resto ainda está em formação" mesmo quando nenhuma quest segue | aberto em `main`: o corpo depende só do número de formados (`CycleEndView.tsx:57`; texto em `src/i18n/pt-BR.ts:1165` e `:1167`) | `cycle-end-polish`, item 1 (recomendação do próximo `/cycle`) |
| O3 do `/test` da 2c: no Dia 1 do ciclo novo, a dica da fundação fala da versão mínima nas 3 primeiras semanas de cada quest | aberto em `main`: corpo fixo (`TodayNotices.tsx:91`, `src/i18n/pt-BR.ts:153`); as quests que seguiram já pedem a meta cheia | `cycle-end-polish`, item 2 |
| `rescueQuests` (`src/engine/progression/rescue.ts:31`) só é chamada por teste | aberta: o app usa `rescueStartsOn` (`rescue.ts:55`) em `board.ts:99` e `schedule.ts:89`; a `rescueQuests` aparece em `progression.test.ts:23`, `:1112` e `:1273`, em `nextCycle.test.ts:12` e `:423` e no export de `progression/index.ts:60` | `cycle-end-polish`, item 3 |
| Links "Spec de origem" dos `analyze/plan.md` | a linha 3 de 32 planos aponta para `../../../../specs/<id>.md`. O caminho é válido (chega a `specs/` na raiz), mas em 29 deles o alvo saiu de `specs/` com o arquivamento; só os três da `rules-engine` resolvem. Com esta auditoria, os planos da `milestones`, `milestones-phases` e `milestones-next-cycle` entram na lista. O alvo certo é `../spec.md` (ou `../../<slug-da-spec>/spec.md` nas fatias). A auditoria anterior dizia que o caminho saía do repositório; medido de novo, não sai. A auditoria não edita `docs/features/**` além do arquivamento | **sem dono**; quem rodar o `/observe` de cada feature |
| `Invalid VFS state` / `DB_OPEN_FAILED` no web ao abrir a URL de novo | o contorno (`localStorage` e `reload`, sem `open`) funciona; a causa segue sem investigação, e nada em `.claude/` registra o contorno (grep vazio em 2026-11-14). Apareceu como O2 no `/test` da `low-findings-sweep`, só no navegador | **sem dono**; recomendação: anotar o contorno na skill do `/test` |
| `agent-browser`: clique fora da área visível, `set viewport` com dois argumentos, laços com seletor frouxo | nada disso está em `.claude/` (grep vazio em 2026-11-14) | **sem dono**; recomendação: anotar na skill do `/test` |
| Miniatura dos avisos com raio 8 contra 12 do artboard `TodayStates` | aberta: `SceneThumb` usa `radius.sm` (8, `src/ui/components/Scene.tsx:261`; `src/ui/tokens.ts:34`) e também desenha as miniaturas do `ChainCard` e do `DecisionSheet` | **sem dono**; baixo |
| Quadro vazio por cerca de 50 ms quando a `all_done` falha; fundo das boas-vindas 19 a 38 ms depois do texto; total antigo durante a celebração (A2 da `quantity-progress`) | só no web ou com falha de asset | **sem dono**; baixo |
| Indicador de cerca de 70 ms antes da Hoje (A2 da `app-icon-splash`) | segue igual; a troca pela `AppOpening` é escolha de visual (decisão 2 no `review.md` dela) | nenhum |
| Chrome não expõe o rótulo do `ContractMedal` | o `aria-label` está no DOM; conferir no VoiceOver | você (AM-P1) |

### Herdadas e reconferidas

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | aberta: `ls src/engine/__tests__/fixtures/` mostra só `builders.ts` | você (`docs/PENDING.md`) |
| Abrir o app no Expo Go e percorrer F2 a F7, a PR #4, a PR #5 e a PR #6 | abertas, critérios 🔒; "Instalar o Expo Go no iPhone" também segue aberto | você (`docs/PENDING.md`) |
| "Não refazer o questionário entre a `questionnaire-v2` e a `engine-baseline-frequency`" (`docs/PENDING.md:356`) | pode fechar: as duas estão em `main` desde a PR #4 | você (o item é seu para marcar) |
| "Terminar o questionário que estiver pela metade" (`docs/PENDING.md:351`) | o `review` da `art-character-identity` recomendava marcar como feito depois dos commits, que estão em `main` | você |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2, build 17C52 (2026-11-14) | você (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file` mostra `Mach-O 64-bit executable x86_64`. No shell dos agents, `which -a pnpm` agora põe `~/.local/bin/pnpm` antes do `/opt/homebrew/bin/pnpm`; o `docs/PENDING.md` dizia o contrário e foi corrigido | você (`docs/PENDING.md`) |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos | aberta: `src/engine/catalog/quests.ts:325` e `:329`, sem regra no PRODUCT-SPEC | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 e as perguntas dos planos da PR #4 (LT-Q, QV-Q, BF-Q, JS-Q e MS-Q) | abertas, adotadas pela recomendação de cada plano | você |
| Sinais do questionário que nenhuma regra lê | E1, E2 e G1 (`src/engine/questionnaire/signals.ts:45`, `:46` e `:48`) | você (pergunta em aberto da `questionnaire-v2`) |
| "Já está na meta." quando o passo da rampa arredonda para a mesma meta | a água em 2 L com alvo 2,5 L na revisão da semana 4 (`docs/features/engine-baseline-frequency/test/report.md:45`); texto em `src/i18n/pt-BR.ts:289` | **sem dono**; pede decisão de texto |
| Abrir `/today` direto com programa sem contrato não leva ao `/contract` | o gate só vale na entrada `/` (`app/index.tsx:11`) | nenhum (o review da `milestones` recomendou deixar assim) |
| `getLatest` lança `SyntaxError` com JSON corrompido | aberta: `src/data/mappers/answersMapper.ts:27` e `profileMapper.ts:105` | nenhum (aceita no review) |
| `STATE.md` com `review` em `in-progress` depois do merge | 21 das 33 features na tabela atual (a `low-findings-sweep` só na tabela da rodada 1); a `milestones-next-cycle` e a `low-findings-sweep` fecharam o `review` | quem rodar o `/review` ou o `/observe` delas |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0 | nenhum (fica registrada) |

Fechadas nesta auditoria, pelo merge da PR #6:

- Fatia 2c da `milestones`: spec `done` e arquivada (nota de 2026-11-14 na spec).
- Hábitos formados no ciclo seguinte: o Perfil lê `getGraduatedQuests` de todos os programas
  (`src/data/repositories/ProgramRepository.ts:169`, lida em `src/features/profile/useProfileOverview.ts:42`).
- `/cycle-end` pela URL com a revisão pendente volta à Hoje (`app/cycle-end.tsx:19`).
- Cabeçalho "index" sobre a abertura: `Stack.Screen name="index"` com `headerShown: false` (`app/_layout.tsx:46`).
- Seletor de qualquer card da `if-then` rola até ficar à vista (rodadas 1 e 2 da `low-findings-sweep`): `useScrollReveal`
  (`src/features/onboarding/useScrollReveal.ts:9`), decisão em `revealScroll` (`src/features/onboarding/revealScroll.ts:13`),
  ligados em `app/(onboarding)/if-then.tsx:26`, `:40`, `:41`, `:101` e `:126`. Inclui a O1 da rodada 1.
- Toque no valor em vigor não marca edição: `isAnchorInEffect` e `isCurrentDaysInEffect`
  (`src/features/onboarding/inEffect.ts:14` e `:23`), usados em `src/features/onboarding/usePlanDraft.ts:32`.
- `EnergyIcon` do fallback fora do leitor de tela: `View` com `hiddenFromAccessibility` (`src/features/today/EnergySheet.tsx:71`).
- `useIndexOf` do Biome: `levels.indexOf(answers.B2)` (`src/engine/questionnaire/upgrade.ts:26`); o `pnpm check` desta
  rodada saiu sem info.
- Commits da `milestones-next-cycle` e da `low-findings-sweep`, nome da branch e LFS-Q3: resolvidos pelo merge.

Fechadas em auditorias anteriores e não reabertas: V2 (`A2` malformado), V3 (ordem das colunas de `profiles`),
`getBaseline` com janela de 0 dias, Q11 (`avgSleepHours`), versão gravada das respostas no backup, skills globais,
`agent-browser` 0.27.0, abstinência ganhando dias só na semana 4, penalidade de vícios diferente com e sem Disciplina em
A2, artes extras sem registro, `PLAN_PLACEHOLDER` da `art-character-identity`, efeito duplo do React no
`useMilestoneScreens`.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal. O bloqueio de redes sociais já tem spec,
`deferred`: [`screen-time-blocker`](screen-time-blocker.md). A galeria de medalhas também fica para a v2
(fora do corte da [`art-milestones`](../docs/features/art-milestones/spec.md)). Comparar ciclos no Insight ficou fora do
corte da [`milestones`](../docs/features/milestones/spec.md).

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
| `milestones` | F4 | Contrato e compromisso dos 66 dias, marcos de streak, fases e Dia 66 | 2026-11-14 (fatia 1 na PR #4, `3f0689d`; fatia 2 na PR #5, `0d05e1a`; fatia 2c na PR #6, `839285a`) | [`docs/features/milestones/spec.md`](../docs/features/milestones/spec.md); fatia 2 em [`docs/features/milestones-phases/`](../docs/features/milestones-phases/STATE.md); fatia 2c em [`docs/features/milestones-next-cycle/`](../docs/features/milestones-next-cycle/STATE.md) |

Subtarefas de épico entregues de specs ainda abertas (a spec continua em `specs/` até o último item):

| entrega | spec | entregue em | histórico |
|---------|------|-------------|-----------|
| `rules-engine-profile-catalog` | `rules-engine` | 2026-11-09 (PR #1, `9dc814c`) | [`docs/features/rules-engine-profile-catalog/`](../docs/features/rules-engine-profile-catalog/STATE.md) |
| `rules-engine-planner` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-planner/`](../docs/features/rules-engine-planner/STATE.md) |
| `rules-engine-progression-xp` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-progression-xp/`](../docs/features/rules-engine-progression-xp/STATE.md) |

Entregas sem spec: a [`low-findings-sweep`](../docs/features/low-findings-sweep/STATE.md) (achados baixos, rodadas 1 e 2)
entrou na PR #6 (`839285a`).
