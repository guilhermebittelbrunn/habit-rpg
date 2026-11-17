# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria (`/spec --sync`): incremental de 2026-11-17, sobre o working tree da branch
`guilhermebittelbrunn/cycle-command-v3`. `origin/main` continua em `04d9666` (PR #8) e a branch não tem commit além
dele. Na madrugada de 16 para 17/11 o `/cycle` levou oito features por analyze, develop, review e test, todas sem
falha, e deixou tudo no working tree, sem commit e sem merge: `health-no-simulated-data`, `exercise-baseline`,
`weekly-availability`, `exercise-modality-treadmill` (fatia 1), `vice-shadows`, `journey-map`, `language-toggle-fix` e
`treadmill-session-log` (fatia 2 da `exercise-modality-treadmill`). Esta atualização conferiu no código em disco o corte
de cada uma das sete specs, passou as sete para `in-progress` (nenhuma vai para `done` nem é arquivada antes do merge),
registrou os achados novos dos relatórios de teste, acrescentou as perguntas que os planos abriram para o PRODUCT-SPEC,
remediu as linhas que as features deslocaram, mediu os gates e refez a recomendação.

A auditoria completa anterior é de 2026-11-16, contra `04d9666` com o working tree limpo: conferiu as doze specs
abertas, fechou os achados O2, O3 e `rescueQuests` (PR #7) e não mudou nenhum status. Antes dela: a completa de
2026-11-14, contra `839285a` (PR #6), arquivou a `milestones`; a de 2026-11-13, contra `0d05e1a` (PR #5), arquivou seis
specs; a de 2026-11-12, contra `3f0689d`, arquivou três specs da PR #4.

## Contadores

Specs em `specs/`, pelo `status` gravado em cada arquivo depois desta atualização:

| status | quantidade |
|--------|-----------|
| approved | 3 |
| proposed | 0 |
| in-progress | 8 |
| deferred | 1 |
| rejected | 0 |
| superseded | 0 |
| **total** | **12** |

Entregues e arquivadas em `docs/features/`: 26 specs (7 até a PR #2, 9 da PR #3, 3 da PR #4, 6 da PR #5 e 1 da PR #6).
Subtarefas de épico entregues: 3, as três da `rules-engine`. Entregas sem spec: 2, a `low-findings-sweep` (PR #6) e a
`cycle-end-polish` (PR #7). Oito features estão prontas no working tree, sem commit; o plano de commits de cada uma está
no `review/review.md` dela, e a ordem de empilhamento, em `.context/cycle-night.md`.

## Em andamento

As sete primeiras estão com o corte no código do working tree e passaram por analyze, develop, review e test sem
falha. Nenhuma está em `main`. Cada spec traz a evidência numa nota de 2026-11-17, logo abaixo do corte mínimo.

| id | roadmap | feature | o que falta | quem destrava |
|----|---------|---------|-------------|---------------|
| [`health-no-simulated-data`](health-no-simulated-data.md) | F2 | `health-no-simulated-data` | commit e merge em `main` | você: aprovar os commits do `/review` e fazer o merge |
| [`exercise-baseline`](exercise-baseline.md) | F2 | `exercise-baseline` | commit e merge | você, como acima |
| [`weekly-availability`](weekly-availability.md) | F2 | `weekly-availability` | commit e merge | você, como acima |
| [`exercise-modality-treadmill`](exercise-modality-treadmill.md) | F2 | `exercise-modality-treadmill` (fatia 1) e `treadmill-session-log` (fatia 2) | commit e merge das duas fatias; a cena `treadmill` segue sem arte, com fallback (MT-P1, `docs/PENDING.md:577`), e não bloqueia | você: merge; a cena, pelo gerador de imagem |
| [`vice-shadows`](vice-shadows.md) | F8 | `vice-shadows` | commit e merge; 6 artes de estágio faltam, com fallback (`docs/PENDING.md:605`), e não bloqueiam | você: merge; as artes, pelo gerador de imagem |
| [`journey-map`](journey-map.md) | F5 | `journey-map` | commit e merge | você, como acima |
| [`language-toggle-fix`](language-toggle-fix.md) | F2 | `language-toggle-fix` | commit, merge e o roteiro do iPhone, que é item do corte (LF-P1, `docs/PENDING.md:628`) | você: merge e o roteiro no iPhone |
| [`rules-engine`](rules-engine.md) | F1 | `rules-engine-progression-xp` | fixtures `life-reset-run-1/2` | entrega parcial órfã: `src/engine/__tests__/fixtures/` só tem `builders.ts` (conferido em 2026-11-17); a transcrição em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md) não traz a resposta escolhida em cada gravação nem a semana 1 de cada uma. Você destrava, anotando as respostas e a semana 1 de cada gravação (`docs/PENDING.md:38`) |

Depois do merge, o próximo `/spec --sync` confere cada uma em `main`, passa seis a `done` e as arquiva. A
`language-toggle-fix` só vai para `done` com o roteiro do iPhone marcado.

## Ordem recomendada

| # | id | roadmap | título | status | value | effort | depends_on | contends_on | Expo Go | executável hoje |
|---|----|---------|--------|--------|-------|--------|------------|-------------|---------|-----------------|
| - | [`health-no-simulated-data`](health-no-simulated-data.md) | F2 | Sem dados simulados do Apple Health | in-progress | alto | M | - | `app/(onboarding)/health.tsx` | sim | feita; espera o merge |
| - | [`language-toggle-fix`](language-toggle-fix.md) | F2 | Seletor de idioma em todo o onboarding | in-progress | alto | P | - | `app/(onboarding)/health.tsx` | sim | feita; espera o merge e o iPhone |
| - | [`exercise-baseline`](exercise-baseline.md) | F2 | Movimento garantido para quem é sedentário | in-progress | alto | M | - | `src/engine/constants.ts` | sim | feita; espera o merge |
| - | [`weekly-availability`](weekly-availability.md) | F2 | Dias da semana disponíveis | in-progress | alto | M | - | `src/engine/types.ts`, `src/engine/constants.ts` | sim | feita; espera o merge |
| - | [`exercise-modality-treadmill`](exercise-modality-treadmill.md) | F2 | Modalidade, equipamento em casa e esteira | in-progress | alto | G | exercise-baseline | `src/engine/types.ts`, `src/engine/constants.ts` | sim | feita; espera o merge |
| - | [`vice-shadows`](vice-shadows.md) | F8 | Sombras dos vícios | in-progress | médio | M | - | `src/engine/constants.ts` | sim | feita; espera o merge |
| - | [`journey-map`](journey-map.md) | F5 | Mapa da jornada dos 66 dias | in-progress | médio | P | - | - | sim | feita; espera o merge |
| 1 | [`companion`](companion.md) | F8 | Companheiro raposa | approved | médio | M | - | `app/(tabs)/today.tsx` | sim | não: espera o nome do companheiro |
| 2 | [`chapter-covers`](chapter-covers.md) | F4 | Capítulos da revisão semanal | approved | baixo | P | companion | - | sim | não: espera a `companion` |
| 3 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | approved | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não | não: Xcode 26.4 |
| - | [`rules-engine`](rules-engine.md) | F1 | Motor de regras (falta só as fixtures) | in-progress | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim | não: transcrição |
| - | [`screen-time-blocker`](screen-time-blocker.md) | v2 | Bloqueio de redes sociais pelo Tempo de Uso do iOS | deferred | médio | G | native-healthkit | `app.json`, `package.json` | não | não |

As sete feitas na madrugada ficam no topo, na ordem que você aprovou em 2026-11-16, até o merge tirá-las da fila. Das
que sobram, a `companion` vem antes da `chapter-covers` porque as capas mostram a raposa, e a `native-healthkit` depende
de ferramenta que você ainda não tem.

### Recomendação para o próximo `/cycle`

**Parar.** Conferido nesta atualização: depois do merge das oito features, nenhuma spec aberta é executável pelo
`/cycle` sem uma decisão sua.

- `companion`: o nome do companheiro continua aberto na spec, e o `/analyze` precisa dele.
- `chapter-covers`: `depends_on: [companion]`.
- `native-healthkit`: `xcodebuild -version` mostra Xcode 26.2, build 17C52 (medido em 2026-11-17); a spec pede 26.4.
- `rules-engine`: as fixtures esperam a transcrição das gravações 1 e 2.
- `screen-time-blocker`: `deferred`.

Uma spec nova nasceria `proposed` e precisaria da sua aprovação. Antes do merge, rodar a `companion` também seria má
ideia mesmo com o nome escolhido: o `contends_on` dela é `app/(tabs)/today.tsx`, que as features da madrugada alteraram,
e quem ramificar de `main` agora parte de uma base sem nenhuma delas.

O próximo passo útil é seu, nesta ordem:

1. Revisar o diff e aprovar os commits das oito features (o plano de cada uma está no `review/review.md` dela; a
   execução por snapshot está em `.context/cycle-night.md`), abrir a PR e fazer o merge.
2. Escolher o nome do companheiro. Com isso a `companion` vira a recomendação.
3. Se quiser uma rodada antes disso, transformar em spec um dos achados novos (seção "Achados novos da rodada
   noturna"). O mais forte é a âncora do acordar.

O que não recomendei: o roteiro LF-P1 e os outros critérios 🔒 não são trabalho do `/cycle`, que não tem o iPhone.

### O que bloqueia cada spec que não está pronta para rodar

| id | bloqueio | o que destrava |
|----|----------|----------------|
| as sete da madrugada | commit e merge; a `language-toggle-fix` também espera o roteiro do iPhone | você |
| `companion` | nome do companheiro (pergunta aberta da spec); antes do merge, colide com o working tree em `app/(tabs)/today.tsx` | você, antes do `/analyze`, e o merge |
| `chapter-covers` | `depends_on: companion` | a `companion` entregue |
| `native-healthkit` | Xcode 26.4 ou mais novo (26.2, build 17C52, em 2026-11-17) | você: atualizar o Xcode (`docs/PENDING.md:15`) |
| `rules-engine` | fixtures `life-reset-run-1/2` sem a transcrição | você: transcrever as gravações 1 e 2 (`docs/PENDING.md:38`) |
| `screen-time-blocker` | `deferred`; depende da `native-healthkit` e da conta de desenvolvedor | você, depois da F9 |

## Fila sequencial para um workspace

| ordem | id | o que precisa antes |
|-------|----|---------------------|
| 1 | commit e merge das oito features da madrugada | você |
| 2 | `companion` | o nome do companheiro e o passo 1 |
| 3 | `chapter-covers` | a `companion` |
| 4 | `native-healthkit` | Xcode 26.4 |
| 5 | `rules-engine` (fixtures) | transcrição das gravações |

## Lotes paralelos

Calculado em 2026-11-17 a partir do `contends_on` gravado em cada arquivo. Pelo algoritmo, entram as specs `approved`
com o `depends_on` entregue: a `companion` e a `native-healthkit`. Ficaram fora as oito `in-progress` (feitas e não
mergeadas, ou a `rules-engine`), a `chapter-covers` (dependência não entregue) e a `screen-time-blocker` (`deferred`).
Teto de 3 specs por lote, por decisão: acima disso, o custo de token e a sua revisão no dia seguinte deixam de
compensar.

| lote | specs | o que toca (`contends_on`) | por que não colidem |
|------|-------|----------------------------|---------------------|
| 1 | `companion`, `native-healthkit` | `app/(tabs)/today.tsx`; `app.json`, `package.json`, `app/settings.tsx` | conjuntos disjuntos |

Nenhuma das duas roda hoje: a `companion` espera o nome, e a `native-healthkit`, o Xcode 26.4 e o build de
desenvolvimento. O lote só serve depois dessas duas decisões.

Fora do lote 1, nominalmente:

- `chapter-covers`: não colide com nenhuma (`contends_on` vazio), mas depende da `companion`.
- As sete da madrugada: já feitas; entram no próximo `--sync` como `done` depois do merge.

Ressalvas:

- Lote disjunto reduz conflito sem eliminar. A `health-no-simulated-data` mudou o padrão de `src/health/index.ts`, que
  a `native-healthkit` também vai mudar, e as duas mexem em `app/(onboarding)/health.tsx` (que não está no
  `contends_on` da `native-healthkit`). Os dicionários de i18n ficam fora do `contends_on` por contrato e são editados
  por quase toda spec.
- Processo: só um workspace roda a auditoria (`--audit-only`); os demais usam `--no-audit`. Sem isso, o `BACKLOG.md` é
  reescrito por vários agents ao mesmo tempo.

## O PRODUCT-SPEC e o código

### Texto atrás do código

O texto atrasado abaixo continua sem aplicar, porque a política do `/cycle` proíbe editar o PRODUCT-SPEC e a
KNOWLEDGE-BASE. A KNOWLEDGE-BASE não muda desde o bootstrap (`d956ec6`). O PRODUCT-SPEC do working tree é o mesmo de
`04d9666`, então as linhas citadas nas treze primeiras entradas da tabela continuam as de 2026-11-16.

As linhas a partir da `exercise-baseline` foram acrescentadas nesta atualização. Valem para o código do working tree,
ainda sem merge; cada uma aponta o plano que traz o texto proposto, e todas foram implementadas na opção adotada pelo
plano.

| trecho do PRODUCT-SPEC | o que diz | o que o código faz | texto proposto em |
|------------------------|-----------|--------------------|-------------------|
| linhas 142 e 159 (§ Perfil, B2 e tipo Starter) | B2 nível físico, com "Iniciante"; Starter com "Iniciante" | B2 em dias por semana; Starter com "Nenhum" | [`engine-baseline-frequency`](../docs/features/engine-baseline-frequency/spec.md), itens 1 e 2 (BF-Q1); texto exato também na EB-Q4 (`docs/features/exercise-baseline/analyze/plan.md:498`). A linha 93, da tabela do questionário, já foi corrigida na PR #8 |
| linhas 95, 101 e 102 (B4, C2, D1) | B4 sem as três limitações novas; C2 e D1 de escolha única | B4 com mobilidade, gravidez e outra limitação; C2 e D1 múltiplas | [`questionnaire-v2`](../docs/features/questionnaire-v2/spec.md), item 1 |
| linha 147 (C1/C2) | "Lida com celular ou substâncias −10" | penalidade uma vez se qualquer resposta de C2 for celular ou substâncias | `questionnaire-v2`, item 2 |
| linhas 225 e 226 (passos 3 e 4) | maior pontuação | a quest preferida pela resposta da área vence | `questionnaire-v2`, item 5 |
| linhas 125 e 230 | duas telas finais no questionário | três: o resumo da jornada escolhe o Dia 1 | [`journey-summary`](../docs/features/journey-summary/spec.md), item 1 |
| linha 253 | o programa começa no dia da confirmação | começa no dia escolhido, até 14 dias à frente | `journey-summary`, item 2 |
| § Montagem do plano, depois da tabela do nível de dose (linhas 244 a 250) | nada sobre frequência de partida | todo hábito de frequência variável, menos os de abstinência, parte da resposta "Já faço isso"; o treino sugere os dias de B2 | `engine-baseline-frequency`, item 3 (BF-Q1), estendido pela BCF-Q1 (`docs/features/baseline-current-frequency/analyze/plan.md`) |
| linhas 271 e 285 | a frequência sobe junto com a meta | os dias sobem desde a 1ª revisão aprovada; a meta só na semana 4 | `engine-baseline-frequency`, item 4 (BF-Q1) |
| § XP › Streaks (linha 350) | não fala do compromisso dos 70% | o contrato tem o compromisso, e o Insight mostra o andamento | [`milestones`](../docs/features/milestones/spec.md), item 1 (MS-Q1) |
| linha 302 (§ Fases › Ciclo seguinte) | zeram Dia N, fase e contrato | o compromisso também zera; o Dia 1 é o dia do toque, a quest que segue fica nos mesmos dias da semana, parte da meta atingida, não volta à versão mínima, e os atributos do Dia 1 partem do fim do ciclo anterior | `milestones`, item 2; NC-Q1, NC-Q3 e NC-Q11 (`docs/features/milestones-next-cycle/analyze/plan.md`) |
| linha 303 (§ Fases › Troca de fase visível) | o resumo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita | MP-Q2 (`docs/features/milestones-phases/analyze/plan.md`) |
| linha 209 (§ Catálogo › Quests de quantidade) | não diz o que acontece ao desfazer abaixo da meta | desfazer tira um passo; abaixo da meta, a conclusão e o XP saem; concluída, não soma mais | QP-Q6 (`docs/features/quantity-progress/analyze/plan.md`) |
| linha 426 (§ Ilustrações › Lista da v1) | 32 cenas, 4 telas de onboarding e 1 avatar | 5 telas de onboarding, avatar, 4 faixas, 8 classes, as artes de estado e de energia, medalhas e cenas de fase | ACI-Q10 (`docs/features/art-character-identity/analyze/plan.md`); não muda regra |
| linha 68 (§ Questionário, primeira frase) e linha 81 (fluxograma, "Base S1–S11") | "São 14 a 23 perguntas"; base de S1 a S11 | com B2 e B5 a B8 no bloco base e a S12, o app mostra de 20 a 27 perguntas; a base vai até S12 | MT-Q10 (`docs/features/exercise-modality-treadmill/analyze/plan.md:1198`), que substitui as contagens intermediárias da EB-Q4 ("15 a 23") e da WA-Q7 ("16 a 24" e "Base S1–S12", `docs/features/weekly-availability/analyze/plan.md:755`) |
| linha 98 (B7) | as opções não incluem "nenhum" | B7 tem a opção exclusiva "Nenhum em especial", que também é o valor das respostas antigas | MT-Q1 (`docs/features/exercise-modality-treadmill/analyze/plan.md:1173`) |
| linha 275 (§ Progressão › Esteira, "peso alto para a altura") | sem número | IMC ≥ 25 (`TREADMILL_HIGH_BMI`, `src/engine/constants.ts:196`), escolhido pelo orquestrador; o plano recomendava 30 | MT-Q2 (`exercise-modality-treadmill/analyze/plan.md:1176`); provisório, decisão sua entre 25 e 30 |
| linha 275 ("Sem B8, vale o nível de B2") e linha 99 (B8, "esteira e caminhada") | sem tabela de B2 para atividade; B8 citado como partida da caminhada | B2 vira atividade pela posição (nenhum → parado, 1 dia → caminhadas leves, 2 ou 3 → algum treino, 4 ou mais → treino regular); só a esteira usa B8 | MT-Q5 e MT-Q8 (`exercise-modality-treadmill/analyze/plan.md:1185` e `:1193`) |
| linha 211 (§ Filtros) | a esteira entra para quem marcou esteira em B5; sem mapa de modalidade para quest; sem limitações da esteira | a esteira pede esteira em B5 e esteira ou caminhar em B7; o mapa de modalidade para quests está em `QUESTS_BY_MODALITY` (`src/engine/constants.ts:274`); a esteira sai com as mesmas limitações da corrida | MT-Q6, MT-Q4 e MT-Q3 (`exercise-modality-treadmill/analyze/plan.md:1188`, `:1182` e `:1179`) |
| linha 275 (§ Esteira, "atinge o tempo ou a distância") | sem tolerância para a distância | a distância conta como a tela mostra, arredondada para 0,1 km; o toque único continua concluindo pela meta; desfazer apaga o registro | SL-Q2, SL-Q1 e SL-Q4 (`docs/features/treadmill-session-log/analyze/plan.md:1058`, `:1054` e `:1064`); texto proposto na SL-Q2: "a distância da meta vale como a tela mostra, arredondada para 0,1 km" |
| linha 354 (§ XP › Streaks › Sombra do vício) | a sombra some quando a quest gradua | também some em quest removida ou encerrada; a pausada mantém a sombra | decisão do orquestrador no review da `vice-shadows` (`docs/features/vice-shadows/review/review.md:143`); VS-Q1 propõe texto só se você quiser que cada falta com o streak em 0 volte outro estágio (`docs/features/vice-shadows/analyze/plan.md:788`) |
| linha 120 (S12) e linha 258 (§ Distribuição na semana) | dias disponíveis para as quests de prática; flexível "vale qualquer dia da semana" | o acordar fica fora da S12; `focus_block` sem dia útil na S12 cai nos dias escolhidos; a quest flexível continua contando nos 7 dias | WA-Q1, WA-Q2 e WA-Q4 (`docs/features/weekly-availability/analyze/plan.md:749`, `:750` e `:752`); a WA-Q2 pede uma linha nova no PRODUCT-SPEC |
| § Montagem do plano, vaga de movimento (linha 232) | base, sono e vaga não saem no corte | na dose 1, com S2 = Dormir mais horas e B2 = Nenhum, o plano fica com 5 quests protegidas, acima do limite de 4; respostas antigas sem B2 sobem com Nenhum | EB-Q2 e EB-Q1 (`docs/features/exercise-baseline/analyze/plan.md:496` e `:495`) |

A KB-15 proposta pela `engine-baseline-frequency` não entrou.

Constantes provisórias que esperam essa aprovação, todas em `src/engine/constants.ts`: as da auditoria de 2026-11-16
(`MAX_AREA_FOCUS_ANSWERS`, as quatro tabelas `PREFERRED_QUESTS_BY_*`, `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS`,
`DEFAULT_CURRENT_DAYS`, `START_DATE_MAX_DAYS_AHEAD`, `DAYS_RAMP_START_QUEST_WEEK` e `COMMITMENT_MIN_RATE`, com as linhas
deslocadas pelas features da madrugada) e as novas da esteira e da sombra: `TREADMILL_START_BY_ACTIVITY` a
`TREADMILL_SPEED_GAIN_KMH` (`:179` a `:201`), `SCORE_WEIGHT_MODALITY` (`:272`) e `QUESTS_BY_MODALITY` (`:274`). Os
números de `SHADOW_STAGE_STARTS` (`:403`) já estão no PRODUCT-SPEC. A 2c acrescentou quatro regras provisórias sem
constante nova (NC-R2, NC-R3, NC-R5 e NC-R8 do plano da `milestones-next-cycle`); o texto proposto para elas está nas
perguntas NC-Q1, NC-Q3 e NC-Q11. As faixas de digitação de B8 e do registro da esteira (MT-Q9 e SL-Q3) são proteção
contra erro de digitação e não pedem texto no PRODUCT-SPEC.

Enquanto o texto não entra, um `/analyze` que leia essas seções do PRODUCT-SPEC parte de regra velha.

### Texto à frente do código

O texto que a PR #8 pôs no PRODUCT-SPEC descreve o que as specs aprovadas fazem. Em `main`, o app ainda diz outra
coisa; no working tree, só o companheiro continua sem código.

| trecho do PRODUCT-SPEC | código em `main` (`04d9666`) | working tree em 2026-11-17 | spec dona |
|------------------------|------------------------------|----------------------------|-----------|
| linhas 86 e 93 (B2 no bloco base) e 232 (vaga de movimento); 240 (pontuação sem a base) | B2 só com Saúde em A2; nenhuma vaga protegida; o bônus conta a base | implementado (`src/engine/questionnaire/questions.ts:197`; `src/engine/planner/select.ts:78`) | `exercise-baseline` |
| linhas 96 a 99 (B5 a B8), 169 (33 quests), 185 (`esteira`) e 275 (rampa da esteira) | equipamentos `gym`, `bike` e `pool`; 32 quests | implementado (`questions.ts:199` a `:223`; `src/engine/catalog/quests.ts:354`) | `exercise-modality-treadmill` |
| linhas 115 (S7 nova), 120 (S12) e 257 (dias disponíveis) | S7 antiga; `availableDays` devolve os 7 dias | implementado (`questions.ts:242`; `src/engine/planner/schedule.ts:22`) | `weekly-availability` |
| linha 377 (antes da fase nativa) | o mock `typical` é o padrão e entra no perfil | implementado (`src/health/index.ts:9`; `src/engine/health.ts:4`) | `health-no-simulated-data` |
| linha 354 (sombra do vício) | nenhum estágio de sombra no motor | implementado (`src/engine/xp/shadow.ts:33`) | `vice-shadows` |
| linha 304 (companheiro) | nenhuma arte do companheiro no app | igual a `main` | `companion` |

## Gates

Medidos nesta atualização com `pnpm gates`, no working tree com as oito features, antes das edições (que só tocam
markdown):

| gate | resultado |
|------|-----------|
| `pnpm check` | saída 0; 505 arquivos; nenhuma correção |
| `pnpm typecheck` | saída 0 |
| `pnpm test` | saída 0; 96 arquivos, 2.304 testes passando |

Contra `04d9666` (466 arquivos no Biome, 83 arquivos de teste, 1.901 testes), a diferença é a soma das oito features.
O número bate com o que o `/test` da `treadmill-session-log`, a última da madrugada, mediu.

## Deriva registrada nesta auditoria

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `exercise-modality-treadmill` | "peso alto para a altura" sem número; o plano recomendava IMC ≥ 30 (MT-Q2) | IMC ≥ 25 (`src/engine/constants.ts:196`) | a implementação desviou do plano por decisão do orquestrador do `/cycle`; os dois números são provisórios. Decisão sua |
| `exercise-modality-treadmill` | uma spec, uma feature | duas fatias: `exercise-modality-treadmill` e `treadmill-session-log`, com o registro e a migration `0010` na segunda | a spec não previa fatias; o `feature:` aponta a primeira, com a segunda num comentário do frontmatter |
| `vice-shadows` | a sombra some quando a quest gradua | também some em quest removida ou encerrada (`src/engine/xp/shadow.ts:66`) | a implementação desviou, com motivo no `review.md`; texto proposto na tabela "Texto atrás do código". Decisão sua |
| `weekly-availability` | "versão 3 do questionário" no impacto por camada | versão 4: a 3 foi usada pela `exercise-baseline`, e a esteira subiu para a 5 (`src/engine/questionnaire/questions.ts:52`) | a spec estava desatualizada pela ordem de execução; sem efeito |
| `exercise-baseline` | a vaga de movimento é `post_meal_walk` ou `stretching` | com esteira elegível, a vaga é a esteira (`src/engine/planner/select.ts:118`) | previsto nas perguntas decididas da spec |
| `journey-map` | card "no topo do Insight, acima do radar" | primeiro card do Insight, acima também do compromisso (JM-Q1) | coerente com a spec |

Registrada em auditorias anteriores e reconferida no working tree nesta rodada:

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `milestones` | o resumo do ciclo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita (MP-D3; `app/cycle-end.tsx:19` volta à Hoje com a revisão pendente) | a implementação desviou de propósito. Decisão sua (MP-Q2), com texto proposto ao PRODUCT-SPEC |
| `milestones` | o contrato aparece no fim do onboarding | também volta ao `/contract` enquanto o programa não tem contrato, até o Dia 66 (`src/features/onboarding/entryRoute.ts:12`) | capacidade a mais, decidida no plano |
| `engine-baseline-frequency` | "cada quest de frequência variável" pergunta | as de abstinência não perguntam (BCF-D3); a pergunta some quando a dose já chega ao teto (BCF-Q3) | a implementação desviou, com motivo no plano. Decisão sua (BCF-Q2, BCF-Q3) |
| `engine-baseline-frequency` | B2 com Apple Health vencendo quando há dado | só dado real vence; o simulado é ignorado (`src/engine/planner/training.ts:8`, agora pela `measuredBaseline` da `health-no-simulated-data`) | era a recomendação da própria spec |
| `quantity-progress` | "desfazer tira o último incremento" | o check de uma água feita tira um passo e só desfaz a conclusão abaixo da meta; com a meta caída depois dos toques, foram 5 toques para desfazer | o corte está cumprido; o caso raro pede decisão (RV-D1) |
| `art-today-states`, `art-character-identity` | rótulos de acessibilidade por arte | artes decorativas, escondidas do leitor de tela | a spec estava errada (já corrigida) |
| `art-character-identity` | classe "ao lado do nível" | selo acima de "Nível N" (ACI-Q8) | desviou para caber no iPhone SE |
| `art-milestones` | `phase_consolidation` no Dia 45 | `null` no registro (`src/features/illustrations/scenes.ts:246`); a consolidação usa a `phase_building` | previsto na seção de riscos da spec; arte a refazer no `docs/PENDING.md:326` |
| `app-icon-splash` | abertura no `app.json` | abertura em JavaScript (`AppOpening`, `app/index.tsx:9`), sem `expo-splash-screen` (AIS-D2) | a implementação seguiu a regra do repo (módulo nativo fora da lista); a nativa fica para a F9 |
| `app-icon-splash` | o lembrete diário oferece a versão mínima no corpo | o corpo é a frase se–então com a meta do dia, e nas semanas de versão mínima, com a ação mínima (AIS-Q2) | a spec estava errada; já corrigida |
| `questionnaire-v2`, `engine-baseline-frequency`, `journey-summary`, `milestones` | texto proposto no PRODUCT-SPEC antes do código | código em `main` com constantes provisórias; o PRODUCT-SPEC continua sem esse texto | a implementação desviou do processo, não do conteúdo. Decisão sua (seção "Texto atrás do código") |

## Pendências e achados

As linhas do `docs/PENDING.md` e do código citadas aqui foram remedidas no working tree em 2026-11-17.

### Decisões com você

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Commit e merge das oito features da madrugada | todas com 0 ❌ no `/test`; nenhum commit (a branch está em `04d9666`); `review` ficou `in-progress` no `STATE.md` de cada uma, esperando a sua aprovação | você |
| Nome do companheiro | aberta na `companion`; é a única pergunta das specs de 2026-11-16 sem decisão | você, antes do `/analyze` da `companion` |
| Perguntas dos planos da madrugada (HS-Q1 a HS-Q4, EB-Q1 a EB-Q5, WA-Q1 a WA-Q7, MT-Q1 a MT-Q10, SL-Q1 a SL-Q7, VS-Q1 a VS-Q5, JM-Q1 a JM-Q6, LF-Q1 a LF-Q5) | abertas, cada uma implementada na opção adotada pelo plano; as que pedem texto no PRODUCT-SPEC estão na tabela "Texto atrás do código" | você |
| IMC 25 contra 30 na partida da esteira | 25 no código (`src/engine/constants.ts:196`), escolhido pelo orquestrador; o plano recomendava 30 | você |
| CEP-Q1 a CEP-Q3 da `cycle-end-polish` | abertas, cada uma implementada na opção recomendada e em `main`: quadro vazio na fundação fica com o corpo antigo; zero formados e nada seguindo fica com `body_zero` (`src/i18n/pt-BR.ts:1310`); o texto das três chaves novas | você |
| O1 da 2c: a streak recomeça no ciclo novo | medido no `/test` da 2c: `water` feita nos 66 dias mostrou "0 in a row" no Dia 1 do ciclo 2. O PRODUCT-SPEC § Ciclo seguinte (linha 302) não diz se a streak zera ou continua. Recomendação do `/test`: a streak da quest que segue continua (KB-6 conta a sequência da quest), numa fatia própria se você concordar. A sombra do vício segue a mesma regra (VS-Q2) | você |
| NC-Q9 e O6 da 2c: o botão "Começar um ciclo novo" da Hoje do programa terminado | continua abrindo o questionário (`app/(tabs)/today.tsx:241`, com `redo.start`), enquanto o resumo oferece o próximo ciclo. Recomendação do plano: trocar numa fatia de polimento se o rótulo confundir | você |
| NC-Q7: atributos quando o ciclo novo começa pelo questionário | o código soma as conclusões anteriores só no botão do ciclo seguinte (mesmo perfil, `loadDay1Attributes`). O plano marca a pergunta como decisão sua | você |
| RV-D1 da `quantity-progress` | aberta: o check de uma água feita só desfaz abaixo da meta; 5 toques medidos no caso raro. Recomendação do `review`: desfazer sempre e tirar um passo | você |
| MP-Q1, NC-Q1 a NC-Q11 e as perguntas dos planos da PR #5 (QP-Q, ATS-Q, ACI-Q, MP-Q, AM-Q, AIS-Q, BCF-Q) | abertas, cada uma implementada na opção recomendada; NC-Q1, NC-Q3 e NC-Q11 trazem texto proposto ao PRODUCT-SPEC | você |
| LFS-Q1 a LFS-Q4 da `low-findings-sweep` | abertas, cada uma implementada na opção recomendada; o bloco das pendências dela está no `docs/PENDING.md` (linhas 516 a 525), o que resolve a LFS-Q3 | você |
| A1 da `art-milestones` (rosto da `cycle_end` atrás do texto) | entrou em `main` como aceito. Os critérios AM-T9 e AM-T13 seguem ❌ até a arte nova | você |
| Artes a gerar ou refazer: sombras de junk food, álcool e procrastinação (as 6 de estágio que faltam) e brasões; cena `treadmill`; `phase_consolidation` e `cycle_end`; reexportar as medalhas com fundo `#0C0A08` (opcional) | no `docs/PENDING.md`, linhas 318, 326, 336 e 344; o passo de ligar cada arte no app, nas linhas 577 (esteira) e 605 (sombras) | você (gerador de imagem) |
| Textos propostos ao PRODUCT-SPEC e KB-15 | BF-Q1/KB-15, BCF-Q1, MS-Q1, MP-Q2, QP-Q6, ACI-Q10, NC-Q1, NC-Q3 e NC-Q11 e as da madrugada (EB-Q4, WA-Q7, MT-Q1 a MT-Q10, SL-Q2, a sombra em quest removida), nenhum aplicado | você |

### Verificação que ainda falta

| item | situação | dono |
|------|----------|------|
| Roteiros 🔒 das features da madrugada: HS-P1 e HS-P2, EB-P2, WA-P1 a WA-P3, MT (B8 no iPhone, teclado), SL (folha de registro, `0010` no SQLite nativo), sombra da pornografia, mapa da jornada e LF-P1 | no `docs/PENDING.md`, linhas 529 a 654; o LF-P1 (linha 628) é item do corte da `language-toggle-fix` | você, no iPhone, depois do merge |
| Critérios 🔒 das features da PR #5 (QP-P1, ATS-P1, ACI-P1, MP-P1, MP-P2, AM-P1, AIS-P1 a P3, BCF-P1 a P3) | no `docs/PENDING.md`, linhas 399 a 493 | você, no iPhone |
| NC-P1 e NC-P2 da 2c, com o roteiro CEP-P1 da `cycle-end-polish` (corpo novo do `CycleEnd` e do aviso da fundação, com VoiceOver) | no `docs/PENDING.md`, linhas 499 e 503; só no fim do seu primeiro ciclo, por volta de janeiro de 2027 | você, no iPhone |
| LFS-P1 a LFS-P3 da `low-findings-sweep`: abertura sem barra de título, rolagem até o seletor aberto e VoiceOver na folha de energia | no `docs/PENDING.md`, linhas 516, 519 e 525 | você, no iPhone |

### Achados novos da rodada noturna

Vindos dos `test/report.md` da madrugada. Cada um foi conferido no código do working tree em 2026-11-17; os seis se
confirmaram. Nenhum é defeito das features da noite: todos vêm de antes ou ficaram fora do corte. Nenhum virou spec,
porque spec nova nasce `proposed` e precisa da sua aprovação.

| achado | situação medida | por que não agora / o que destrava | dono |
|--------|-----------------|------------------------------------|------|
| A âncora do acordar transborda | `createAnchorPicker` (`src/engine/planner/anchors.ts:24`) trata `wake_on_time` como qualquer quest: com Acordar ocupado por água e redes (`MAX_QUESTS_PER_ANCHOR = 2`, `src/engine/constants.ts:301`), ela vai para a âncora marcada mais próxima (`anchors.ts:32` a `:35`). A frase sai "Depois do café da manhã, eu vou levantar às 07:00" (O1 do `/test` da `exercise-baseline`) ou "Depois do almoço, eu vou levantar às 06:00" (`/test` da `language-toggle-fix`) | muda o passo 7 da montagem do plano, regra do motor sem texto no PRODUCT-SPEC; pede decisão entre prender o acordar à âncora Acordar, reservar a vaga para ele ou escrever a frase de outro jeito. **Vale virar spec** (P, `engine`): atinge todo plano com S2 = Acordar mais cedo e as âncoras padrão | **sem dono**; você decide se vira spec |
| Quest removida na revisão aparece com "Concluir" na Hoje do dia já revisado | a remoção grava `statusSince` no último dia da semana (`src/engine/progression/review.ts:350`; a troca, em `:341`), e `isQuestLiveOn` mantém a quest viva até esse dia, inclusive (`src/engine/progression/weeks.ts:90`), pela `scheduledOn` (`src/engine/progression/day.ts:58`). Revisando no Dia 35, a Hoje do Dia 35 ainda ofereceu "Concluir Sem cigarro" (O3 do `/test` da `vice-shadows`; o botão não foi tocado) | pede decisão: a revisão feita no último dia fecha a quest naquele dia, ou concluir ainda vale? Junto com o achado do texto em dia fechado, **pode virar uma spec pequena sobre dias fechados** | **sem dono** |
| Edição do plano no onboarding some ao recarregar | a seleção editada e o Dia 1 escolhido vivem só no store de sessão `useOnboardingSession` (`src/state/onboarding.ts:16`, `:18` e `:25`), lido em `src/features/onboarding/usePlanDraft.ts:109` e `:111`. Medido no `/test` da `language-toggle-fix`: depois do reload na plan-review, a âncora de "Ler" voltou à sugerida. O Dia 1 se perde pelo mesmo caminho (leitura do código, não medido) | no iPhone equivale a fechar o app no meio do onboarding; guardar exigiria rascunho no banco. Baixo | **sem dono** |
| `journey-summary.tsx` chama `router.dismissAll()` sem `router.canDismiss()` | `app/(onboarding)/journey-summary.tsx:42`; as outras telas conferem antes (`app/(onboarding)/contract.tsx:32`, `reminders.tsx:23`, `app/settings.tsx:42`, `src/features/milestones/useStartNextCycle.ts:22`). O `/test` da `language-toggle-fix` viu o aviso `POP_TO_TOP` só depois de mexer no histórico do navegador | aviso só de desenvolvimento, sem caminho conhecido no iPhone; correção de uma linha que cabe numa varredura de achados baixos, sem spec | **sem dono** |
| Frase da sombra × nome da quest | a quest se chama "Refeição com proteína e vegetais" (`src/i18n/pt-BR.ts:1435`; `en.ts:1430`), e a frase da sombra de junk food fala em "A refeição equilibrada" (`pt-BR.ts:1579`; `en.ts:1574`). O2 do `/test` da `vice-shadows` | decisão de texto; cabe na mesma varredura | **sem dono**; você escolhe o texto |
| "A quest está a fazer" num dia fechado | o card da sessão escolhe `quest.session.metTodo` (`src/i18n/pt-BR.ts:452`) quando o registro atinge a meta e a quest não está feita, sem olhar `editable` (`src/features/quest/SessionLogCard.tsx:46` e `:47`). Num dia anterior a ontem, o dia não aceita mais conclusão. Só apareceu com o registro semeado (`/test` da `treadmill-session-log`) | decisão de texto; o caminho pelo app exige gravar abaixo da meta, baixar a energia e deixar o dia passar | **sem dono**; entra junto com o achado da quest removida, se virar spec |

Sugestão de spec, para você aprovar ou não: a âncora do acordar primeiro (regra do motor, visível na frase se–então de
muita gente); depois, se quiser, "dias fechados", juntando a quest removida e o texto do card da sessão. O
`dismissAll` e a frase da sombra cabem numa varredura de achados baixos como a `low-findings-sweep`, sem spec.

### Achados sem dono, reconferidos

| achado | situação medida | dono |
|--------|-----------------|------|
| `docs/SCREENS.md` aponta para seções do `BACKLOG.md` que não existem | as seções "Propostas de 2026-11-16" e "Specs do protótipo de telas" continuam sem existir neste arquivo; as specs de 2026-11-16 estão em "Em andamento" e "Ordem recomendada" | **sem dono**; edição de uma linha em `docs/`, que a auditoria não faz |
| Links "Spec de origem" dos `analyze/plan.md` | 28 planos de features arquivadas apontam para `../../../../specs/<id>.md`, que não existe mais; o alvo certo é `../spec.md` (ou `../../<slug-da-spec>/spec.md` nas fatias). Os planos da madrugada apontam para specs que ainda estão em `specs/` e vão quebrar no arquivamento | **sem dono**; quem rodar o `/observe` de cada feature |
| `Invalid VFS state` / `DB_OPEN_FAILED` no web ao abrir a URL de novo | o `/test` da `vice-shadows` topou com ele de novo; fechar a sessão do `agent-browser` e abrir outra resolveu. A causa segue sem investigação, e nada em `.claude/` registra o contorno | **sem dono**; recomendação: anotar o contorno na skill do `/test` |
| `agent-browser`: clique fora da área visível, `set viewport` com dois argumentos, laços com seletor frouxo; `find role tab click --name` acertando uma tela escondida da pilha; a `Sheet` só anima com um quadro pedido (`/test` da `treadmill-session-log`) | nada disso está em `.claude/` | **sem dono**; recomendação: anotar na skill do `/test` |
| Miniatura dos avisos com raio 8 contra 12 do artboard `TodayStates` | aberta: `SceneThumb` usa `radius.sm` (8, `src/ui/components/Scene.tsx:268`; `src/ui/tokens.ts:34`) em todas. O protótipo desenha 12 na miniatura de 56 dos avisos, 10 na de 40 da sequência (`CHAIN_THUMB_SIZE`, `tokens.ts:172`) e 12 na de 72 do `Plan`; a de 64 do `DecisionSheet` (`DECISION_THUMB_SIZE`, `tokens.ts:336`) não tem artboard | **sem dono**; baixo. Pede decisão sua entre raio fixo e proporcional |
| Quadro vazio por cerca de 50 ms quando a `all_done` falha; fundo das boas-vindas 19 a 38 ms depois do texto; total antigo durante a celebração (A2 da `quantity-progress`) | só no web ou com falha de asset | **sem dono**; baixo |
| Indicador de cerca de 70 ms antes da Hoje (A2 da `app-icon-splash`) | segue igual; a troca pela `AppOpening` é escolha de visual (decisão 2 no `review.md` dela) | nenhum |
| Chrome não expõe o rótulo do `ContractMedal` | o `aria-label` está no DOM; conferir no VoiceOver | você (AM-P1) |

### Herdadas e reconferidas

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | aberta: `ls src/engine/__tests__/fixtures/` mostra só `builders.ts` | você (`docs/PENDING.md:38`) |
| Abrir o app no Expo Go e percorrer F2 a F7 e as PRs #4 a #7 | abertas, critérios 🔒; "Instalar o Expo Go no iPhone" (`docs/PENDING.md:18`) também segue aberto | você (`docs/PENDING.md`) |
| "Não refazer o questionário entre a `questionnaire-v2` e a `engine-baseline-frequency`" (`docs/PENDING.md:357`) | pode fechar: as duas estão em `main` desde a PR #4 | você (o item é seu para marcar) |
| Terminar ou descartar o questionário pela metade antes de abrir a versão nova (`docs/PENDING.md:352`, `:544`, `:565` e `:593`) | volta a valer: a `exercise-baseline`, a `weekly-availability` e a `exercise-modality-treadmill` sobem o questionário para as versões 3, 4 e 5, e um rascunho de versão anterior é descartado | você, antes de abrir a versão com o merge |
| `docs/PENDING.md:387` ("decidir o que fazer com perfis feitos com dado simulado") | resolvido no código pela `health-no-simulated-data`, como registra o próprio item na linha 395: o perfil grava a fonte, e o perfil antigo é lido como simulado | o item pode fechar depois do merge |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2, build 17C52 (2026-11-17) | você (`docs/PENDING.md:15`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta desde 2026-11-16; não remedida nesta atualização | você (`docs/PENDING.md:29`) |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos | aberta: `src/engine/catalog/quests.ts:326` e `:330`, sem regra no PRODUCT-SPEC. A vaga de movimento da `exercise-baseline` usa essa quest | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 e as perguntas dos planos da PR #4 (LT-Q, QV-Q, BF-Q, JS-Q e MS-Q) | abertas, adotadas pela recomendação de cada plano | você |
| Sinais do questionário que nenhuma regra lê | E1, E2 e G1 (`src/engine/questionnaire/signals.ts:60`, `:61` e `:63`) | você (pergunta em aberto da `questionnaire-v2`) |
| "Já está na meta." quando o passo da rampa arredonda para a mesma meta | a água em 2 L com alvo 2,5 L na revisão da semana 4 (`docs/features/engine-baseline-frequency/test/report.md:45`); texto em `src/i18n/pt-BR.ts:300` | **sem dono**; pede decisão de texto |
| Abrir `/today` direto com programa sem contrato não leva ao `/contract` | o gate só vale na entrada `/` (`app/index.tsx:11`) | nenhum (o review da `milestones` recomendou deixar assim) |
| `getLatest` lança `SyntaxError` com JSON corrompido | aberta: `src/data/mappers/answersMapper.ts:27` e `profileMapper.ts:98` | nenhum (aceita no review) |
| `STATE.md` com `review` em `in-progress` depois do merge | 21 das 35 features da tabela anterior; as oito da madrugada também estão com `review` em `in-progress`, mas essas ainda esperam os commits | quem rodar o `/review` ou o `/observe` delas |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0 | nenhum (fica registrada) |

Fechadas em auditorias anteriores e não reabertas: O2, O3 e `rescueQuests` da 2c (PR #7), V2 (`A2` malformado), V3
(ordem das colunas de `profiles`), `getBaseline` com janela de 0 dias, Q11 (`avgSleepHours`), versão gravada das
respostas no backup, skills globais, `agent-browser` 0.27.0, abstinência ganhando dias só na semana 4, penalidade de
vícios diferente com e sem Disciplina em A2, artes extras sem registro, `PLAN_PLACEHOLDER` da
`art-character-identity`, efeito duplo do React no `useMilestoneScreens`, os itens da 2c e da `low-findings-sweep`
fechados em 2026-11-14.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal. O bloqueio de redes sociais já tem spec,
`deferred`: [`screen-time-blocker`](screen-time-blocker.md). A galeria de medalhas também fica para a v2
(fora do corte da [`art-milestones`](../docs/features/art-milestones/spec.md)). Comparar ciclos no Insight ficou fora do
corte da [`milestones`](../docs/features/milestones/spec.md). Aparências alternativas da raposa ficaram fora do corte da
[`companion`](companion.md), e a galeria de capítulos, fora da [`chapter-covers`](chapter-covers.md). O marcador
andando pela trilha do mapa ficou fora da [`journey-map`](journey-map.md) (JM-Q6), e trocar os dias disponíveis
depois do onboarding, fora da [`weekly-availability`](weekly-availability.md).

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

Entregas sem spec:

| entrega | o que fez | entregue em | histórico |
|---------|-----------|-------------|-----------|
| `low-findings-sweep` | achados baixos, rodadas 1 e 2 | 2026-11-14 (PR #6, `839285a`) | [`docs/features/low-findings-sweep/`](../docs/features/low-findings-sweep/STATE.md) |
| `cycle-end-polish` | corpo do `CycleEnd` e do aviso da fundação conforme o dia; `rescueQuests` fora do motor | 2026-11-14 (PR #7, `d61bf33`) | [`docs/features/cycle-end-polish/`](../docs/features/cycle-end-polish/STATE.md) |
