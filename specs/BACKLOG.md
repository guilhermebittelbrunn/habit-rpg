# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria (`/spec --sync`): completa, de 2026-11-18, contra `f8afa7c` (PR #11), com o working tree limpo na
branch `guilhermebittelbrunn/cycle-command-v5`. `origin/main` e `HEAD` estão no mesmo commit. A PR #11 levou a
`chapter-covers` para `main`. Esta auditoria conferiu o corte dela no código, passou a spec para `done` e a arquivou em
`docs/features/chapter-covers/spec.md`. O 🔒 do `/test` (imagem nativa, recorte real e VoiceOver) não segurou a spec,
porque não é item do corte; na `language-toggle-fix` o roteiro do iPhone é item do corte, e por isso ela continua
`in-progress` (LF-P1, `docs/PENDING.md:628`). A auditoria também corrigiu as linhas que a PR #11 deslocou nas specs
abertas e neste arquivo, reconferiu achados e pendências, mediu os gates e refez os lotes. Com a `chapter-covers`
entregue, nenhuma spec do backlog pode ser levada até o fim pelo `/cycle` hoje.

Antes desta: a completa da manhã de 2026-11-18, contra `0ac7195` (PR #10), que arquivou três specs; a completa de
2026-11-17, contra `fac903a` (PR #9), que arquivou seis specs, seguida da atualização da tarde com as suas respostas; a
incremental de 2026-11-17, sobre o working tree da `cycle-command-v3`; a completa de 2026-11-16, contra `04d9666`
(PR #8), que não mudou nenhum status; a de 2026-11-14, contra `839285a` (PR #6), que arquivou a `milestones`; a de
2026-11-13, contra `0d05e1a` (PR #5), que arquivou seis specs; a de 2026-11-12, contra `3f0689d`, que arquivou três
specs da PR #4.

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

Entregues e arquivadas em `docs/features/`: 36 specs (7 até a PR #2, 9 da PR #3, 3 da PR #4, 6 da PR #5, 1 da PR #6,
6 da PR #9, 3 da PR #10 e 1 da PR #11). Subtarefas e fatias entregues sem spec própria: as três subtarefas da
`rules-engine` e a `treadmill-session-log`, fatia 2 da `exercise-modality-treadmill`. Entregas sem spec: 3, a
`low-findings-sweep` (PR #6), a `cycle-end-polish` (PR #7) e a `findings-sweep` (PR #10).

## Em andamento

| id | roadmap | feature | o que falta | quem destrava |
|----|---------|---------|-------------|---------------|
| [`language-toggle-fix`](language-toggle-fix.md) | F2 | `language-toggle-fix` (em `main` desde a PR #9) | o roteiro do iPhone, item do corte (LF-P1, `docs/PENDING.md:628`): sete passos com VoiceOver, Fast Refresh e fechar o Expo Go | você, no iPhone. Com o LF-P1 marcado, o próximo `--sync` fecha e arquiva a spec |
| [`rules-engine`](rules-engine.md) | F1 | `rules-engine-progression-xp` | fixtures `life-reset-run-1/2` | entrega parcial órfã: `src/engine/__tests__/fixtures/` só tem `builders.ts` (conferido em 2026-11-18). A transcrição em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md) não traz a resposta escolhida em cada gravação nem a semana 1 de cada uma. Você destrava anotando as respostas e a semana 1 de cada gravação (`docs/PENDING.md:38`) |

Nenhuma das duas tem trabalho para o `/cycle`: o que falta em cada uma depende de você.

## Ordem recomendada

| # | id | roadmap | título | status | value | effort | depends_on | contends_on | Expo Go | executável hoje |
|---|----|---------|--------|--------|-------|--------|------------|-------------|---------|-----------------|
| 1 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | approved | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não | não: Xcode 26.2 |
| - | [`language-toggle-fix`](language-toggle-fix.md) | F2 | Seletor de idioma em todo o onboarding | in-progress | alto | P | - | `app/(onboarding)/health.tsx` | sim | código em `main`; falta o roteiro do iPhone |
| - | [`rules-engine`](rules-engine.md) | F1 | Motor de regras (falta só as fixtures) | in-progress | alto | G | foundation (entregue) | `src/data/migrations/index.ts` | sim | não: transcrição |
| - | [`screen-time-blocker`](screen-time-blocker.md) | v2 | Bloqueio de redes sociais pelo Tempo de Uso do iOS | deferred | médio | G | native-healthkit | `app.json`, `package.json` | não | não |

### Recomendação para o próximo `/cycle`

Nenhuma spec é executável pelo `/cycle` hoje. A única `approved` é a `native-healthkit`, que pede o Xcode 26.4 ou mais
novo (`xcodebuild -version` mostra 26.2, build 17C52, em 2026-11-18) e não roda no Expo Go nem no navegador. As duas
`in-progress` esperam trabalho seu, e a `screen-time-blocker` está `deferred`.

Para o `/cycle` voltar a ter trabalho, você precisa aprovar uma spec nova. Candidatas, sem spec escrita, na ordem em que
eu as atacaria:

| candidata | de onde vem | value | effort | Expo Go | precisa de você antes |
|-----------|-------------|-------|--------|---------|-----------------------|
| Trocar os dias disponíveis depois do onboarding | fora do corte da [`weekly-availability`](../docs/features/weekly-availability/spec.md); hoje só refazendo o questionário | médio | M | sim | aprovar e desenhar a linha nos Ajustes (não há artboard) |
| Acordar primeiro na cadeia de Acordar da Hoje | deriva da `wake-anchor`: levantar vem depois da água e das redes; o protótipo `Main` põe o acordar primeiro | médio | P | sim | aprovar; a ordem já está no protótipo |
| A streak da quest que segue continua no ciclo novo | O1 da 2c; o PRODUCT-SPEC § Ciclo seguinte (linha 302) não diz | médio | P | sim | decidir a regra e o texto do PRODUCT-SPEC antes de janeiro de 2027, quando o primeiro ciclo acaba |
| Botão "Começar um ciclo novo" da Hoje terminada leva ao próximo ciclo | NC-Q9 e O6 da 2c (`app/(tabs)/today.tsx:242`) | baixo | P | sim | decidir se o rótulo confunde |
| Rascunho do onboarding no banco | achado sem dono (`src/state/onboarding.ts:16`) | baixo | M | sim | aprovar; pode pedir migration nova |
| Varredura de documentação e achados pequenos, sem spec | precedente da `findings-sweep` e da `low-findings-sweep`; itens em "Achados sem dono" | baixo | P | sim | nada de produto |

### O que bloqueia cada spec que não está pronta para rodar

| id | bloqueio | o que destrava |
|----|----------|----------------|
| `native-healthkit` | Xcode 26.4 ou mais novo (26.2, build 17C52, em 2026-11-18) | você: atualizar o Xcode (`docs/PENDING.md:15`) |
| `language-toggle-fix` | roteiro LF-P1 no iPhone | você (`docs/PENDING.md:628`) |
| `rules-engine` | fixtures `life-reset-run-1/2` sem a transcrição | você: transcrever as gravações 1 e 2 (`docs/PENDING.md:38`) |
| `screen-time-blocker` | `deferred`; depende da `native-healthkit` e da conta de desenvolvedor | você, depois da F9 |

## Fila sequencial para um workspace

| ordem | id | o que precisa antes |
|-------|----|---------------------|
| 1 | `native-healthkit` | Xcode 26.4 |
| 2 | `rules-engine` (fixtures) | transcrição das gravações |

A `language-toggle-fix` não entra na fila: o que falta nela não é código.

## Lotes paralelos

Calculado em 2026-11-18, depois da reconciliação, a partir do `contends_on` gravado em cada arquivo. Pelo algoritmo, só
a `native-healthkit` entra: é a única `approved` com o `depends_on` entregue. Ficaram fora as duas `in-progress` e a
`screen-time-blocker` (`deferred`). Teto de 3 specs por lote, por decisão: acima disso, o custo de token e a sua revisão
no dia seguinte deixam de compensar.

| lote | specs | o que toca (`contends_on`) | por que não colidem |
|------|-------|----------------------------|---------------------|
| 1 | `native-healthkit` | `app.json`, `package.json`, `app/settings.tsx` | spec única no lote |

Fora do lote 1, nominalmente:

- `language-toggle-fix` e `rules-engine`: `in-progress`, sem código a fazer.
- `screen-time-blocker`: `deferred`, e depende da `native-healthkit`. Se voltasse à fila, colidiria com ela em
  `app.json` e `package.json`.

Ressalvas:

- Na prática não há lote executável: a `native-healthkit` não roda enquanto o Xcode estiver na 26.2.
- Lote disjunto reduz conflito, mas não o elimina. A `native-healthkit` deve mexer em `src/health/index.ts`,
  `app/(onboarding)/health.tsx` e `src/features/settings/HealthSourceCard.tsx`, que ficam fora do `contends_on` dela. Os
  dicionários de i18n ficam fora do `contends_on` por contrato.
- Processo: só um workspace roda a auditoria (`--audit-only`); os demais usam `--no-audit`. Sem isso, o `BACKLOG.md` é
  reescrito por vários agents ao mesmo tempo.

## O PRODUCT-SPEC e o código

### Texto atrás do código

O texto atrasado abaixo continua sem aplicar, porque a política do `/cycle` proíbe editar o PRODUCT-SPEC e a
KNOWLEDGE-BASE. A KNOWLEDGE-BASE não muda desde o bootstrap (`d956ec6`). O PRODUCT-SPEC não muda desde a PR #8
(`04d9666`), então as linhas citadas na tabela continuam as mesmas. Todas as linhas da tabela descrevem código que está
em `main`; as que citam planos foram implementadas na opção adotada por cada plano. A última linha é nova, da PR #11.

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
| linha 426 (§ Ilustrações › Lista da v1) | 32 cenas, 4 telas de onboarding e 1 avatar | 5 telas de onboarding, avatar, 4 faixas, 8 classes, as artes de estado e de energia, medalhas, cenas de fase, sombras e as 7 artes da Brasa | ACI-Q10 (`docs/features/art-character-identity/analyze/plan.md`); não muda regra |
| linha 68 (§ Questionário, primeira frase) e linha 81 (fluxograma, "Base S1–S11") | "São 14 a 23 perguntas"; base de S1 a S11 | com B2 e B5 a B8 no bloco base e a S12, o app mostra de 20 a 27 perguntas; a base vai até S12 | MT-Q10 (`docs/features/exercise-modality-treadmill/analyze/plan.md:1198`), que substitui as contagens intermediárias da EB-Q4 ("15 a 23") e da WA-Q7 ("16 a 24" e "Base S1–S12", `docs/features/weekly-availability/analyze/plan.md:755`) |
| linha 98 (B7) | as opções não incluem "nenhum" | B7 tem a opção exclusiva "Nenhum em especial", que também é o valor das respostas antigas | MT-Q1 (`docs/features/exercise-modality-treadmill/analyze/plan.md:1173`) |
| linha 275 (§ Progressão › Esteira, "peso alto para a altura") | sem número | IMC ≥ 25 (`TREADMILL_HIGH_BMI`, `src/engine/constants.ts:200`), escolhido pelo orquestrador; o plano recomendava 30 | MT-Q2 (`exercise-modality-treadmill/analyze/plan.md:1176`); provisório, decisão sua entre 25 e 30 |
| linha 275 ("Sem B8, vale o nível de B2") e linha 99 (B8, "esteira e caminhada") | sem tabela de B2 para atividade; B8 citado como partida da caminhada | B2 vira atividade pela posição (nenhum → parado, 1 dia → caminhadas leves, 2 ou 3 → algum treino, 4 ou mais → treino regular); só a esteira usa B8 | MT-Q5 e MT-Q8 (`exercise-modality-treadmill/analyze/plan.md:1185` e `:1193`) |
| linha 211 (§ Filtros) | a esteira entra para quem marcou esteira em B5; sem mapa de modalidade para quest; sem limitações da esteira | a esteira pede esteira em B5 e esteira ou caminhar em B7; o mapa de modalidade para quests está em `QUESTS_BY_MODALITY` (`src/engine/constants.ts:278`); a esteira sai com as mesmas limitações da corrida | MT-Q6, MT-Q4 e MT-Q3 (`exercise-modality-treadmill/analyze/plan.md:1188`, `:1182` e `:1179`) |
| linha 275 (§ Esteira, "atinge o tempo ou a distância") | sem tolerância para a distância | a distância conta como a tela mostra, arredondada para 0,1 km; o toque único continua concluindo pela meta; desfazer apaga o registro | SL-Q2, SL-Q1 e SL-Q4 (`docs/features/treadmill-session-log/analyze/plan.md:1058`, `:1054` e `:1064`); texto proposto na SL-Q2: "a distância da meta vale como a tela mostra, arredondada para 0,1 km" |
| linha 354 (§ XP › Streaks › Sombra do vício) | a sombra some quando a quest gradua | também some em quest removida ou encerrada; a pausada mantém a sombra (`src/engine/xp/shadow.ts:64`) | decisão do orquestrador no review da `vice-shadows` (`docs/features/vice-shadows/review/review.md:143`); VS-Q1 propõe texto só se você quiser que cada falta com o streak em 0 volte outro estágio (`docs/features/vice-shadows/analyze/plan.md:788`) |
| linha 120 (S12) e linha 258 (§ Distribuição na semana) | dias disponíveis para as quests de prática; flexível "vale qualquer dia da semana" | o acordar fica fora da S12; `focus_block` sem dia útil na S12 cai nos dias escolhidos; a quest flexível continua contando nos 7 dias | WA-Q1, WA-Q2 e WA-Q4 (`docs/features/weekly-availability/analyze/plan.md:749`, `:750` e `:752`); a WA-Q2 pede uma linha nova no PRODUCT-SPEC |
| § Montagem do plano, vaga de movimento (linha 232) | base, sono e vaga não saem no corte | na dose 1, com S2 = Dormir mais horas e B2 = Nenhum, o plano fica com 5 quests protegidas, acima do limite de 4; respostas antigas sem B2 sobem com Nenhum | EB-Q2 e EB-Q1 (`docs/features/exercise-baseline/analyze/plan.md:496` e `:495`) |
| linha 229 (§ Montagem do plano, passo 7) | no máximo 2 quests por âncora, sem exceção | com Acordar marcada em S11, `wake_on_time` fica em Acordar mesmo cheia (`src/engine/planner/anchors.ts:33`) | [`wake-anchor`](../docs/features/wake-anchor/spec.md), seção "Origem", e WA-Q2 (`docs/features/wake-anchor/analyze/plan.md:414`) |
| § Revisão no fim de cada semana do programa (linha 279 em diante) | nada sobre a quest que sai na revisão | a quest removida, trocada ou pausada não aceita mudança depois da revisão salva, nem no último dia da semana revisada (`src/engine/progression/access.ts:76`) | CD-Q4 (`docs/features/closed-days/analyze/plan.md:620`), que recomenda citar também a pausa |
| linha 304 (§ Fases › Companheiro) | cresce com a fase; "em forma de chama nas celebrações" | depois do Dia 66 continua adulta (`src/engine/constants.ts:415`); no "Dia completo" aparece a raposa comum, e a chama só no nível e no marco | CP-Q2 e CP-Q4 (`docs/features/companion/analyze/plan.md:750` e `:756`) |
| § Fases dos 66 dias, depois de "Companheiro" (linha 304) | nada sobre capítulos | cada semana é um capítulo com capa, título e frase na abertura da revisão; o fim do ciclo mostra o capítulo 10 e o contrato do ciclo seguinte, o epílogo (`src/engine/progression/chapters.ts:7`) | P1 da `chapter-covers` (`docs/features/chapter-covers/analyze/plan.md:683`), com o texto proposto; só visual, não muda regra |

A KB-15 proposta pela `engine-baseline-frequency` não entrou.

Constantes provisórias que esperam essa aprovação, todas em `src/engine/constants.ts`: as da auditoria de 2026-11-16
(`MAX_AREA_FOCUS_ANSWERS`, as quatro tabelas `PREFERRED_QUESTS_BY_*`, `TRAINING_DAYS_PER_WEEK`, `TRAINING_QUESTS`,
`DEFAULT_CURRENT_DAYS`, `START_DATE_MAX_DAYS_AHEAD`, `DAYS_RAMP_START_QUEST_WEEK` e `COMMITMENT_MIN_RATE`), as da
esteira e da sombra (`TREADMILL_START_BY_ACTIVITY` a `TREADMILL_SPEED_GAIN_KMH`, `:183` a `:205`;
`SCORE_WEIGHT_MODALITY`, `:276`; `QUESTS_BY_MODALITY`, `:278`) e as duas da PR #10: `COMPANION_STAGE_BY_PHASE.after`
(`:419`, CP-Q2) e `REVIEW_CLOSED_STATUSES` (`:433`, que deixa a graduada editável; CD-Q1). Os números de
`SHADOW_STAGE_STARTS` (`:407`) já estão no PRODUCT-SPEC. A 2c acrescentou quatro regras provisórias sem constante nova
(NC-R2, NC-R3, NC-R5 e NC-R8 do plano da `milestones-next-cycle`); o texto proposto para elas está nas perguntas NC-Q1,
NC-Q3 e NC-Q11. As faixas de digitação de B8 e do registro da esteira (MT-Q9 e SL-Q3) protegem contra erro de
digitação e não pedem texto no PRODUCT-SPEC.

Enquanto o texto não entra, um `/analyze` que leia essas seções do PRODUCT-SPEC parte de regra velha.

### Texto à frente do código

Nenhum. O PRODUCT-SPEC não descreve nada que o código de `main` ainda não faça.

## Gates

Medidos nesta auditoria, em `main` (`f8afa7c`) com o working tree limpo, antes das edições (que só tocam markdown e o
`git mv` da `chapter-covers`), com o `pnpm` de `/opt/homebrew/bin`:

| gate | resultado |
|------|-----------|
| `pnpm check` | saída 0; 522 arquivos; nenhuma correção |
| `pnpm typecheck` | saída 0 |
| `pnpm test` | saída 0; 104 arquivos, 2.383 testes passando, 9,3 s |

São os números da rodada 2 do `/test` da `chapter-covers` (2.383 testes). Em relação à auditoria anterior (`0ac7195`):
mais 7 arquivos no Biome, mais 3 arquivos de teste e mais 22 testes.

## Deriva

Registrada nas specs entregues pelas PRs #10 e #11 e conferida em `main`:

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `chapter-covers` | impacto em assets, ui, app e i18n | também no motor: `storyChapter` (`src/engine/progression/chapters.ts:7`), `LAST_STORY_CHAPTER` (`src/engine/constants.ts:423`) e `STORY_CHAPTERS` (`src/engine/types.ts:943`), decisão D7 | a spec estava incompleta; nota na spec arquivada |
| `chapter-covers` | capa na abertura, "recortada pelo ponto de foco, como as cenas de quest" | a capa fica no espaço acima do texto, sem texto por cima (`src/ui/components/ChapterCover.tsx`, D2); no fim do ciclo o capítulo 10 aparece só no rótulo (D5) | resolve o risco do C9 que a spec apontou |
| `chapter-covers` | "o começo do ciclo seguinte mostra o epílogo" | só pelo "Começar o próximo ciclo" (`app/(onboarding)/contract.tsx:28`); refazer o questionário no fim do ciclo não mostra (D1) | decisão sua (P3), recomendação do plano: manter |
| `chapter-covers` | capas paisagem de 580 × 340 e 580 × 300; retrato de 470 × 580 | a 5 tem 455 × 300 e o epílogo 470 × 600 (`src/features/illustrations/chapterArt.ts:40`); no iPhone SE a semana 9 deixa a raposa fora do quadro (foco y 0,1, `:65`) | a spec aproximou as medidas; o enquadramento do SE foi decisão do review |
| `wake-anchor` | "nenhuma outra quest muda de âncora nesses planos" | vale nos dois planos observados; em plano maior, a vaga que o acordar ocupa pode mandar outra quest para outro momento (WA-Q3) | a spec generalizou demais; a implementação seguiu o corte (o acordar conta na carga). Nota na spec arquivada |
| `wake-anchor` | sem ordem na cadeia | na cadeia de Acordar da Hoje, levantar vem depois da água e das redes (ordem de entrada no plano); o protótipo `Main` põe o acordar primeiro | fora do corte; observação do `/test` para uma spec futura |
| `closed-days` | quest "removida ou trocada" | também a pausada (`REVIEW_CLOSED_STATUSES`, `src/engine/constants.ts:433`); a graduada e a encerrada continuam editáveis no último dia (CD-Q1, provisória) | a pausa era a recomendação da spec; a graduada fica com você |
| `closed-days` | o último dia não fecha para as outras quests | com a quest removida e não feita, esse dia não vira dia completo mesmo concluindo as outras (CD-Q5, `src/engine/__tests__/closedDays.test.ts:352`) | efeito colateral aceito pelo review. Decisão sua |
| `companion` | 9 artes; retrato no `ProfileHeader` | 7 artes (sem `companion_bed` e `companion_sheet`, CP-Q1); card próprio abaixo do cabeçalho (CP-Q5) | o corte só usa 7; coerente com a spec |
| `companion` | a revisão e o "Dia completo" com a raposa | as duas telas usam as artes novas, mas o texto cobre a raposa (C9 e C10 ❌ do `/test`). Desde a PR #11, a abertura da revisão mostra a capa do capítulo, e a `companion_notebook` só aparece sem ela | o corte está cumprido; o C9 só volta sem as capas, e o C10 continua no "Dia completo" (`docs/PENDING.md:685`). Decisão sua entre essa pendência e as opções 2 e 3 do relatório |

Registrada em auditorias anteriores e reconferida em `main` nesta rodada:

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `exercise-modality-treadmill` | "peso alto para a altura" sem número; o plano recomendava IMC ≥ 30 (MT-Q2) | IMC ≥ 25 (`src/engine/constants.ts:200`, usado em `src/engine/planner/goals.ts:70`) | a implementação desviou do plano por decisão do orquestrador do `/cycle`; os dois números são provisórios. Decisão sua |
| `exercise-modality-treadmill` | uma spec, uma feature | duas fatias: `exercise-modality-treadmill` e `treadmill-session-log`, com o registro e a migration `0010` na segunda | a spec arquivada fica na pasta da fatia 1, e o `STATE.md` da fatia 2 traz `spec: exercise-modality-treadmill` |
| `vice-shadows` | a sombra some quando a quest gradua | também some em quest removida ou encerrada (`src/engine/xp/shadow.ts:64`) | a implementação desviou, com motivo no `review.md`; texto proposto na tabela "Texto atrás do código". Decisão sua |
| `weekly-availability` | "versão 3 do questionário" no impacto por camada | versão 5 hoje (`src/engine/questionnaire/questions.ts:52`) | a spec estava desatualizada pela ordem de execução; sem efeito |
| `exercise-baseline` | a vaga de movimento é `post_meal_walk` ou `stretching` | com esteira elegível, a vaga é a esteira (`src/engine/planner/select.ts:118`) | previsto nas perguntas decididas da spec |
| `journey-map` | card "no topo do Insight, acima do radar" | primeiro card do Insight, acima também do compromisso (JM-Q1; `app/(tabs)/insight.tsx:45`) | coerente com a spec |
| `milestones` | o resumo do ciclo abre no Dia 66 | abre na primeira abertura depois do Dia 66, com a última revisão feita (MP-D3; `app/cycle-end.tsx:19` volta à Hoje com a revisão pendente) | a implementação desviou de propósito. Decisão sua (MP-Q2), com texto proposto ao PRODUCT-SPEC |
| `milestones` | o contrato aparece no fim do onboarding | também volta ao `/contract` enquanto o programa não tem contrato, até o Dia 66 (`src/features/onboarding/entryRoute.ts:12`) | capacidade a mais, decidida no plano |
| `engine-baseline-frequency` | "cada quest de frequência variável" pergunta | as de abstinência não perguntam (BCF-D3); a pergunta some quando a dose já chega ao teto (BCF-Q3) | a implementação desviou, com motivo no plano. Decisão sua (BCF-Q2, BCF-Q3) |
| `engine-baseline-frequency` | B2 com Apple Health vencendo quando há dado | só dado real vence; o simulado é ignorado (`src/engine/planner/training.ts:8`) | era a recomendação da própria spec |
| `quantity-progress` | "desfazer tira o último incremento" | o check de uma água feita tira um passo e só desfaz a conclusão abaixo da meta; com a meta caída depois dos toques, foram 5 toques para desfazer | o corte está cumprido; o caso raro pede decisão (RV-D1) |
| `art-today-states`, `art-character-identity` | rótulos de acessibilidade por arte | artes decorativas, escondidas do leitor de tela | a spec estava errada (já corrigida) |
| `art-character-identity` | classe "ao lado do nível" | selo acima de "Nível N" (ACI-Q8) | desviou para caber no iPhone SE |
| `art-milestones` | `phase_consolidation` no Dia 45 | `null` no registro (`src/features/illustrations/scenes.ts:246`); a consolidação usa a `phase_building` | previsto na seção de riscos da spec; arte a refazer no `docs/PENDING.md:326` |
| `app-icon-splash` | abertura no `app.json` | abertura em JavaScript (`AppOpening`, `app/index.tsx:9`), sem `expo-splash-screen` (AIS-D2) | a implementação seguiu a regra do repo (módulo nativo fora da lista); a nativa fica para a F9 |
| `app-icon-splash` | o lembrete diário oferece a versão mínima no corpo | o corpo é a frase se–então com a meta do dia, e nas semanas de versão mínima, com a ação mínima (AIS-Q2) | a spec estava errada; já corrigida |
| `questionnaire-v2`, `engine-baseline-frequency`, `journey-summary`, `milestones`, as seis da PR #9, as três da PR #10 e a da PR #11 | texto proposto no PRODUCT-SPEC antes do código | código em `main` com constantes provisórias; o PRODUCT-SPEC continua sem esse texto | a implementação desviou do processo, não do conteúdo. Decisão sua (seção "Texto atrás do código") |

Sem regressão: nenhuma spec arquivada perdeu capacidade no código.

## Pendências e achados

As linhas do `docs/PENDING.md` e do código citadas aqui foram remedidas em `main` (`f8afa7c`) em 2026-11-18. A PR #11
acrescentou quatro linhas ao item da Brasa (depois da linha 697), o que empurrou os dois itens seguintes da 698 e da 706
para a 702 e a 710, e acrescentou dois itens novos (linhas 718 e 727). O `docs/PENDING.md` não cita linha de código, então
não havia referência dele para corrigir.

### Decisões com você

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Perguntas do plano da PR #11 (`chapter-covers`) | P1: acrescentar os capítulos ao PRODUCT-SPEC § Fases, com o texto proposto (`docs/features/chapter-covers/analyze/plan.md:683`), na tabela "Texto atrás do código"; P2: as 11 frases escritas na análise (`chapters` em `src/i18n/pt-BR.ts:1569`; item `docs/PENDING.md:727`); P3: epílogo só pelo "Começar o próximo ciclo". Todas implementadas na opção adotada pelo plano | você |
| Perguntas dos planos da PR #10 | WA-Q1 a WA-Q4, CD-Q1 a CD-Q5, FS-Q1 e CP-Q1 a CP-Q5, todas implementadas na opção adotada pelo plano. As que pedem texto no PRODUCT-SPEC (WA-Q2, CD-Q4, CP-Q2, CP-Q4) estão na tabela "Texto atrás do código" | você |
| Enquadramento da Brasa na revisão e no "Dia completo" (C9 e C10 da `companion`) | o C10 continua: no "Dia completo" o texto cobre a raposa. O C9 só aparece quando falta a capa do capítulo, porque desde a PR #11 a abertura da revisão mostra a capa (a pendência `docs/PENDING.md:685` já registra isso). A PR #10 entrou com a opção 1 (pendência de arte) | você: manter a opção 1 ou escolher a 2 (fundo antigo e Brasa em outro lugar) ou a 3 (reescrever os critérios) |
| CD-Q5: dia completo no último dia da semana revisada | com a quest removida e não feita, esse dia não fecha, mesmo concluindo as outras em "ontem". Recomendação do review: aceitar | você |
| IMC 25 contra 30 na partida da esteira | 25 no código (`src/engine/constants.ts:200`), escolhido pelo orquestrador; o plano recomendava 30 | você |
| Perguntas dos planos da PR #9 (HS-Q1 a HS-Q4, EB-Q1 a EB-Q5, WA-Q1 a WA-Q7, MT-Q1 a MT-Q10, SL-Q1 a SL-Q7, VS-Q1 a VS-Q5, JM-Q1 a JM-Q6, LF-Q1 a LF-Q5) | abertas, cada uma implementada em `main` na opção adotada pelo plano; as que pedem texto no PRODUCT-SPEC estão na tabela "Texto atrás do código" | você |
| CEP-Q1 a CEP-Q3 da `cycle-end-polish` | abertas, cada uma implementada na opção recomendada e em `main`: quadro vazio na fundação fica com o corpo antigo; zero formados e nada seguindo fica com `body_zero` (`src/i18n/pt-BR.ts:1317`); o texto das três chaves novas | você |
| O1 da 2c: a streak recomeça no ciclo novo | medido no `/test` da 2c: `water` feita nos 66 dias mostrou "0 in a row" no Dia 1 do ciclo 2. O PRODUCT-SPEC § Ciclo seguinte (linha 302) não diz se a streak zera ou continua. Recomendação do `/test`: a streak da quest que segue continua (KB-6 conta a sequência da quest), numa fatia própria se você concordar. A sombra do vício segue a mesma regra (VS-Q2) | você |
| NC-Q9 e O6 da 2c: o botão "Começar um ciclo novo" da Hoje do programa terminado | continua abrindo o questionário (`app/(tabs)/today.tsx:242`, com `redo.start`), enquanto o resumo oferece o próximo ciclo. Recomendação do plano: trocar numa fatia de polimento se o rótulo confundir | você |
| NC-Q7: atributos quando o ciclo novo começa pelo questionário | o código soma as conclusões anteriores só no botão do ciclo seguinte (mesmo perfil, `loadDay1Attributes`). O plano marca a pergunta como decisão sua | você |
| RV-D1 da `quantity-progress` | aberta: o check de uma água feita só desfaz abaixo da meta; 5 toques medidos no caso raro. Recomendação do `review`: desfazer sempre e tirar um passo | você |
| MP-Q1, NC-Q1 a NC-Q11 e as perguntas dos planos da PR #5 (QP-Q, ATS-Q, ACI-Q, MP-Q, AM-Q, AIS-Q, BCF-Q) | abertas, cada uma implementada na opção recomendada; NC-Q1, NC-Q3 e NC-Q11 trazem texto proposto ao PRODUCT-SPEC | você |
| LFS-Q1 a LFS-Q4 da `low-findings-sweep` | abertas, cada uma implementada na opção recomendada; o bloco das pendências dela está no `docs/PENDING.md` (linhas 516 a 525), o que resolve a LFS-Q3 | você |
| A1 da `art-milestones` (rosto da `cycle_end` atrás do texto) | entrou em `main` como aceito. Os critérios AM-T9 e AM-T13 seguem ❌ até a arte nova | você |
| Artes a gerar ou refazer: sombras de junk food, álcool e procrastinação (as 6 de estágio que faltam) e brasões; cena `treadmill`; `phase_consolidation` e `cycle_end`; `companion_notebook` e `companion_fistbump` na vertical; reexportar as medalhas com fundo `#0C0A08` (opcional) | no `docs/PENDING.md`, linhas 318, 326, 336, 344 e 685; o passo de ligar cada arte no app, nas linhas 577 (esteira, `treadmill: null` em `src/features/illustrations/scenes.ts:150`) e 605 (sombras, `null` em `src/features/illustrations/viceArt.ts:50` a `:57`). As duas da Brasa só trocam o arquivo, o registro já as importa | você (gerador de imagem) |
| Textos propostos ao PRODUCT-SPEC e KB-15 | BF-Q1/KB-15, BCF-Q1, MS-Q1, MP-Q2, QP-Q6, ACI-Q10, NC-Q1, NC-Q3 e NC-Q11, as da PR #9 (EB-Q4, WA-Q7, MT-Q1 a MT-Q10, SL-Q2, a sombra em quest removida) e as da PR #10 (WA-Q2, CD-Q4, CP-Q2, CP-Q4), nenhum aplicado | você |

### Verificação que ainda falta

| item | situação | dono |
|------|----------|------|
| LF-P1 da `language-toggle-fix` | `docs/PENDING.md:628`, desmarcado; é item do corte e o único motivo de a spec seguir aberta | você, no iPhone |
| Roteiro da PR #11: os capítulos no iPhone, com `Image` nativo, recorte real e VoiceOver (o 🔒 da `chapter-covers`) | `docs/PENDING.md:718`; os passos do Dia 66 e do epílogo só acontecem no fim de um programa real. Não é item de corte | você, no iPhone |
| Roteiros da PR #10: a Brasa no iPhone (CP-P1), o lembrete e o plano novo da quest de acordar, a quest fechada com VoiceOver (CD-C13) e a frase da sombra (FS-C9) | `docs/PENDING.md:661`, `:668`, `:672`, `:702` e `:710`. Nenhum é item de corte | você, no iPhone |
| Roteiros 🔒 das features da PR #9: HS-P1 e HS-P2, EB-P2, WA-P1 a WA-P3, MT (B8 no iPhone, teclado), SL (folha de registro, `0010` no SQLite nativo), sombra da pornografia e mapa da jornada | no `docs/PENDING.md`, linhas 529 a 660; nenhum é item de corte | você, no iPhone |
| Antes de abrir a versão da PR #9 no iPhone: exportar backup (`0010` e formato 10) e terminar ou descartar o questionário pela metade (versões 3, 4 e 5) | `docs/PENDING.md:544`, `:565`, `:593`, `:598` e `:642`. As PRs #10 e #11 não trouxeram migration nem versão nova do questionário | você, antes do primeiro `pnpm start` com `main` |
| Critérios 🔒 das features da PR #5 (QP-P1, ATS-P1, ACI-P1, MP-P1, MP-P2, AM-P1, AIS-P1 a P3, BCF-P1 a P3) | no `docs/PENDING.md`, linhas 399 a 493 | você, no iPhone |
| NC-P1 e NC-P2 da 2c, com o roteiro CEP-P1 da `cycle-end-polish` | no `docs/PENDING.md`, linhas 499 e 503; só no fim do seu primeiro ciclo, por volta de janeiro de 2027 | você, no iPhone |
| LFS-P1 a LFS-P3 da `low-findings-sweep` | no `docs/PENDING.md`, linhas 516, 519 e 525 | você, no iPhone |

### Achados da rodada noturna de 16 para 17/11

Dos seis achados, cinco foram fechados pela PR #10 e conferidos no código de `main`:

| achado | fechado por | evidência |
|--------|-------------|-----------|
| A âncora do acordar transborda | `wake-anchor` | `src/engine/planner/anchors.ts:33` e `:34` |
| Quest removida na revisão aparece com "Concluir" no dia já revisado | `closed-days` | `src/engine/progression/access.ts:76`; `src/engine/progression/board.ts:85` |
| "A quest está a fazer" num dia fechado | `closed-days` | `src/features/quest/SessionLogCard.tsx:48`; `quest.session.metClosed` em `src/i18n/pt-BR.ts:454` |
| `journey-summary.tsx` chama `router.dismissAll()` sem `router.canDismiss()` | `findings-sweep` | `app/(onboarding)/journey-summary.tsx:42` |
| Frase da sombra de junk food × nome da quest | `findings-sweep` | `src/i18n/pt-BR.ts:1641`; `src/features/shadows/__tests__/shadowText.test.ts` compara com `quests.balanced_meal.name` |

Continua sem dono:

| achado | situação medida | dono |
|--------|-----------------|------|
| Edição do plano no onboarding some ao recarregar | a seleção editada e o Dia 1 escolhido vivem só no store de sessão `useOnboardingSession` (`src/state/onboarding.ts:16`, `:18` e `:25`), lido em `src/features/onboarding/usePlanDraft.ts:109` e `:111`. No iPhone equivale a fechar o app no meio do onboarding; guardar exigiria rascunho no banco | **sem dono**; baixo |

### Achados novos da PR #10

Vindos dos `test/report.md` e `review/review.md` das quatro features. Nenhum é defeito no código do app.

| achado | situação medida | dono |
|--------|-----------------|------|
| A troca na revisão não foi percorrida no navegador | a regra cobre a trocada (`closedDays.test.ts:166`), mas o `/test` da `closed-days` só percorreu a remoção | **sem dono**; baixo. Coberta pelo motor |
| Título de teste com o nome antigo da quest | `src/engine/__tests__/viceShadow.test.ts:97` ainda diz "refeição equilibrada" (A1 do plano da `findings-sweep`); não aparece na UI | **sem dono**; baixo, uma linha |
| Espírito sem medalha mostra só a chama | sem a arte da medalha, o espírito fica com 38,4 pt e cai sobre o rosto do personagem (O1 da `companion`). As 4 medalhas estão ligadas, então o caminho não aparece hoje | **sem dono**; baixo |
| Aviso "The action 'GO_BACK' was not handled" ao voltar dos Ajustes | visto uma vez a 375 no `/test` da `closed-days`, depois de mexer no histórico do navegador. O botão de voltar dos Ajustes no web só aparece com `canGoBack` (`app/_layout.tsx:63`); no iOS o botão é o nativo | **sem dono**; só web, não investigado |
| "Couldn't open the app data." no web ao abrir a URL de novo | apareceu no `/test` da `closed-days` (O1) e da `findings-sweep` (O2); recarregar resolveu. É o mesmo `Invalid VFS state` da `vice-shadows`, agora visto três vezes | **sem dono**; recomendação: anotar o contorno na skill do `/test` |

### Achados novos da PR #11

Vindos do `test/report.md` e do `review/review.md` da `chapter-covers`. Nenhum é defeito visível no iPhone.

| achado | situação medida | dono |
|--------|-----------------|------|
| A capa não encolhe ao redimensionar a janela com a revisão aberta (O1 do `/test`) | só no navegador, de 390 × 844 para 375 × 667 sem recarregar; a página passa a rolar 7 pt. No iPhone em retrato a tela não muda de tamanho; trocar o tamanho da fonte com o app aberto talvez faça o mesmo | **sem dono**; baixo |
| `COVER_SLOT_PADDING` e o estilo `coverSlot` repetidos | `app/review/index.tsx:110` e `:113`; `src/features/milestones/CycleEndView.tsx:127` e `:130`. O review manteve, porque extrair seria refatoração fora do corte | **sem dono**; baixo, objetivo |
| A rota do contrato importa a constante do módulo do hook | `app/(onboarding)/contract.tsx:8` importa `CONTRACT_FROM_NEXT_CYCLE` de `src/features/milestones/useStartNextCycle.ts:22`, que carrega `src/data` junto. Não fura camada | **sem dono**; baixo, objetivo |
| O teste CH-R4 repete o CH-R1 | `src/engine/__tests__/chapters.test.ts:37` só chama `storyChapter(10)` e `storyChapter(1)`; quem garante o recomeço é `nextCycle.test.ts:386`, e a rodada 2 acrescentou um CH-R4 de feature (`chapters.test.ts:76`) | **sem dono**; baixo |
| `WIDE_COVER` nomeia só uma das proporções paisagem | `src/features/illustrations/chapterArt.ts:37`; as de 580 × 300 estão escritas direto na tabela (`:45` a `:48`) | **sem dono**; cosmético |
| O plano dizia que assinar o contrato do ciclo novo leva à Hoje (O2 do `/test`) | leva aos lembretes antes, pelo `routeAfterContract` de sempre; a feature não mudou isso | nenhum; informativo |

### Achados sem dono, reconferidos

| achado | situação medida | dono |
|--------|-----------------|------|
| Links "Spec de origem" dos `analyze/plan.md` | 39 planos apontam para `../../../../specs/<id>.md` inexistente; só os quatro da `language-toggle-fix` e da `rules-engine` ainda acham o arquivo. O plano da `chapter-covers` cita `specs/chapter-covers.md` como texto, sem link (`docs/features/chapter-covers/analyze/plan.md:3`), e agora aponta para um caminho que não existe. O alvo certo é `../spec.md`, ou `../../<slug-da-spec>/spec.md` nas fatias e subtarefas. A auditoria não edita `analyze/plan.md` | **sem dono**; quem rodar o `/observe` de cada feature, ou uma varredura de documentação |
| `STATE.md` com `review` em `in-progress` depois do merge | 34 das 47 pastas de `docs/features/`; a `chapter-covers` fechou o `review` em `done` | quem rodar o `/review` ou o `/observe` delas |
| `docs/SCREENS.md` aponta para seções do `BACKLOG.md` que não existem | as seções "Specs do protótipo de telas" e "Propostas de 2026-11-16" (`docs/SCREENS.md:260` e `:265`) continuam sem existir neste arquivo | **sem dono**; edição de uma linha em `docs/`, que a auditoria não faz |
| `agent-browser`: clique fora da área visível, `set viewport` com dois argumentos, laços com seletor frouxo; `find role tab click --name` acertando uma tela escondida da pilha; a `Sheet` só anima com um quadro pedido; clique perto da borda de baixo caindo na barra de abas a 375 (`closed-days`); clique na linha da quest que não abre a tela (`findings-sweep`); com `CI=1` o Metro não recarrega arquivo editado (`findings-sweep`) | nada disso está em `.claude/` (`grep -rn VFS .claude` vazio) | **sem dono**; recomendação: anotar na skill do `/test` |
| Miniatura dos avisos com raio 8 contra 12 do artboard `TodayStates` | aberta: `SceneThumb` usa `radius.sm` (8, `src/ui/components/Scene.tsx:268`; `src/ui/tokens.ts:34`). O protótipo desenha 12 na miniatura de 56 dos avisos, 10 na de 40 da sequência (`CHAIN_THUMB_SIZE`, `tokens.ts:172`) e 12 na de 72 do `Plan`; a de 64 do `DecisionSheet` (`DECISION_THUMB_SIZE`, `tokens.ts:347`) não tem artboard | **sem dono**; baixo. Pede decisão sua entre raio fixo e proporcional |
| Quadro vazio por cerca de 50 ms quando a `all_done` falha; fundo das boas-vindas 19 a 38 ms depois do texto; total antigo durante a celebração (A2 da `quantity-progress`) | só no web ou com falha de asset | **sem dono**; baixo |
| Indicador de cerca de 70 ms antes da Hoje (A2 da `app-icon-splash`) | segue igual; a troca pela `AppOpening` é escolha de visual (decisão 2 no `review.md` dela) | nenhum |
| Chrome não expõe o rótulo do `ContractMedal` nem o do card da Brasa (O2 da `companion`) | o `aria-label` está no DOM; conferir no VoiceOver | você (AM-P1 e CP-P1) |

### Herdadas e reconferidas

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | aberta: `ls src/engine/__tests__/fixtures/` mostra só `builders.ts` | você (`docs/PENDING.md:38`) |
| Abrir o app no Expo Go e percorrer F2 a F7 e as PRs #4 a #11 | abertas, critérios 🔒; "Instalar o Expo Go no iPhone" (`docs/PENDING.md:18`) também segue aberto | você (`docs/PENDING.md`) |
| "Não refazer o questionário entre a `questionnaire-v2` e a `engine-baseline-frequency`" (`docs/PENDING.md:357`) | pode fechar: as duas estão em `main` desde a PR #4 | você (o item é seu para marcar) |
| `docs/PENDING.md:387` ("decidir o que fazer com perfis feitos com dado simulado") | a metade do dado simulado está resolvida em `main` desde a PR #9, como registra o próprio item na linha 395. A outra metade, de onde o treino parte na F9, continua com a `native-healthkit` | você marca a metade resolvida; a outra fica para a F9 |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2, build 17C52 (2026-11-18) | você (`docs/PENDING.md:15`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta: `file ~/.local/bin/pnpm` mostra x86_64 em 2026-11-18; no shell dos agents, `which -a pnpm` põe `/opt/homebrew/bin/pnpm` primeiro, e os gates desta auditoria rodaram com ele | você (`docs/PENDING.md:29`) |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos | aberta: `src/engine/catalog/quests.ts:326` e `:330`, sem regra no PRODUCT-SPEC. A vaga de movimento da `exercise-baseline` usa essa quest | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 e as perguntas dos planos da PR #4 (LT-Q, QV-Q, BF-Q, JS-Q e MS-Q) | abertas, adotadas pela recomendação de cada plano | você |
| Sinais do questionário que nenhuma regra lê | E1, E2 e G1 (`src/engine/questionnaire/signals.ts:60`, `:61` e `:63`) | você (pergunta em aberto da `questionnaire-v2`) |
| "Já está na meta." quando o passo da rampa arredonda para a mesma meta | a água em 2 L com alvo 2,5 L na revisão da semana 4 (`docs/features/engine-baseline-frequency/test/report.md:45`); texto em `src/i18n/pt-BR.ts:301` | **sem dono**; pede decisão de texto |
| Abrir `/today` direto com programa sem contrato não leva ao `/contract` | o gate só vale na entrada `/` (`app/index.tsx:11`) | nenhum (o review da `milestones` recomendou deixar assim) |
| `getLatest` lança `SyntaxError` com JSON corrompido | aberta: `src/data/mappers/answersMapper.ts:27` e `profileMapper.ts:98` | nenhum (aceita no review) |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0 | nenhum (fica registrada) |

Fechado nesta auditoria: o "commit e merge da `chapter-covers`" (PR #11, `f8afa7c`). Fechados na auditoria da manhã de
2026-11-18 e não reabertos: os cinco achados da rodada noturna listados acima e o merge das quatro features da tarde
de 17/11 (PR #10, `0ac7195`). Fechadas em auditorias anteriores e não reabertas: O2, O3 e `rescueQuests` da 2c
(PR #7), V2 (`A2` malformado), V3 (ordem das colunas de `profiles`), `getBaseline` com janela de 0 dias, Q11
(`avgSleepHours`), versão gravada das respostas no backup, skills globais, `agent-browser` 0.27.0, abstinência
ganhando dias só na semana 4, penalidade de vícios diferente com e sem Disciplina em A2, artes extras sem registro,
`PLAN_PLACEHOLDER` da `art-character-identity`, efeito duplo do React no `useMilestoneScreens`, os itens da 2c e da
`low-findings-sweep` fechados em 2026-11-14.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal. O bloqueio de redes sociais já tem spec,
`deferred`: [`screen-time-blocker`](screen-time-blocker.md). A galeria de medalhas também fica para a v2
(fora do corte da [`art-milestones`](../docs/features/art-milestones/spec.md)). Comparar ciclos no Insight ficou fora do
corte da [`milestones`](../docs/features/milestones/spec.md). Aparências alternativas da raposa, nome escolhido pela
pessoa e falas ficaram fora do corte da [`companion`](../docs/features/companion/spec.md), e a galeria de capítulos,
fora da [`chapter-covers`](../docs/features/chapter-covers/spec.md). O marcador andando pela trilha do mapa ficou fora da
[`journey-map`](../docs/features/journey-map/spec.md) (JM-Q6), e trocar os dias disponíveis depois do onboarding, fora
da [`weekly-availability`](../docs/features/weekly-availability/spec.md). Corrigir a âncora do acordar em planos já
gravados ficou fora da [`wake-anchor`](../docs/features/wake-anchor/spec.md) (WA-Q4), e fechar o último dia da semana
revisada para todas as quests, fora da [`closed-days`](../docs/features/closed-days/spec.md).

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
| `health-no-simulated-data` | F2 | Sem dados simulados do Apple Health | 2026-11-17 (PR #9, `fac903a`) | [`docs/features/health-no-simulated-data/spec.md`](../docs/features/health-no-simulated-data/spec.md) |
| `exercise-baseline` | F2 | Movimento garantido para quem é sedentário | 2026-11-17 (PR #9, `fac903a`) | [`docs/features/exercise-baseline/spec.md`](../docs/features/exercise-baseline/spec.md) |
| `weekly-availability` | F2 | Dias da semana disponíveis para os hábitos | 2026-11-17 (PR #9, `fac903a`) | [`docs/features/weekly-availability/spec.md`](../docs/features/weekly-availability/spec.md) |
| `exercise-modality-treadmill` | F2 | Modalidade de exercício, equipamento em casa e quest de esteira | 2026-11-17 (fatias 1 e 2 na PR #9, `fac903a`) | [`docs/features/exercise-modality-treadmill/spec.md`](../docs/features/exercise-modality-treadmill/spec.md); fatia 2 em [`docs/features/treadmill-session-log/`](../docs/features/treadmill-session-log/STATE.md) |
| `vice-shadows` | F8 | Sombras dos vícios | 2026-11-17 (PR #9, `fac903a`) | [`docs/features/vice-shadows/spec.md`](../docs/features/vice-shadows/spec.md) |
| `journey-map` | F5 | Mapa da jornada dos 66 dias | 2026-11-17 (PR #9, `fac903a`) | [`docs/features/journey-map/spec.md`](../docs/features/journey-map/spec.md) |
| `wake-anchor` | F2 | Acordar no horário preso à âncora Acordar | 2026-11-18 (PR #10, `0ac7195`) | [`docs/features/wake-anchor/spec.md`](../docs/features/wake-anchor/spec.md) |
| `closed-days` | F4 | Quest que saiu na revisão e dia fechado sem "a fazer" | 2026-11-18 (PR #10, `0ac7195`) | [`docs/features/closed-days/spec.md`](../docs/features/closed-days/spec.md) |
| `companion` | F8 | Companheiro raposa | 2026-11-18 (PR #10, `0ac7195`) | [`docs/features/companion/spec.md`](../docs/features/companion/spec.md) |
| `chapter-covers` | F4 | Capítulos da revisão semanal | 2026-11-18 (PR #11, `f8afa7c`) | [`docs/features/chapter-covers/spec.md`](../docs/features/chapter-covers/spec.md) |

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
| `findings-sweep` | `router.canDismiss()` antes do `dismissAll` no resumo da jornada; frase da sombra de junk food com o nome da quest | 2026-11-18 (PR #10, `0ac7195`) | [`docs/features/findings-sweep/`](../docs/features/findings-sweep/STATE.md) |
