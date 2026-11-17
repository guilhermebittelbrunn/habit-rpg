# Handoff do develop: movimento garantido para quem é sedentário

Plano: [`analyze/plan.md`](../analyze/plan.md). Rodada autônoma do `/cycle`; nada foi commitado e nenhuma branch
foi criada. O working tree também traz a `health-no-simulated-data`, sem commit. A lista abaixo é só desta
feature, medida com `.context/feature-diff.sh after-health-no-simulated-data --stat`.

## O que mudou, por camada

O blueprint foi seguido na ordem engine, data (só teste), docs. `src/health`, `src/ui`, `app/`,
`src/features` e `src/i18n` não mudaram, como o plano previa.

### engine

| Arquivo | Mudança |
|---------|---------|
| `src/engine/types.ts` | `PLAN_STEPS` ganha `"movement"` entre `"sleep"` e `"focus"` |
| `src/engine/constants.ts` | `MOVEMENT_SLOT_TRAINING_DAYS = "days_0"`, `MOVEMENT_QUEST = "post_meal_walk"`, `LOW_IMPACT_MOVEMENT_QUEST = "stretching"`, `LOW_IMPACT_RESTRICTIONS = ["knee", "hip"]`, ao lado de `BASE_QUESTS`; import de `Restriction` |
| `src/engine/questionnaire/questions.ts` | `QUESTIONNAIRE_VERSION` 2 → 3; B2 sai do bloco de saúde e entra no começo do bloco base, sem `visibleWhen`; o comentário da ordem dos blocos passa a citar o bloco base a partir de B2 |
| `src/engine/questionnaire/upgrade.ts` | passo `2: v2ToV3`, que preenche B2 ausente com `B2_FOR_UNANSWERED_V2 = "days_0"` (constante local, com o porquê no comentário) |
| `src/engine/planner/context.ts` | `coveredAttributes` ignora as quests de `BASE_QUESTS` |
| `src/engine/planner/select.ts` | `movementQuest(signals)` e a vaga logo depois do sono, com `step: "movement"` e `score: null`, só se a quest for elegível; docstring cita o passo de movimento |

### Testes do motor

| Arquivo | Mudança |
|---------|---------|
| `src/engine/__tests__/fixtures/builders.ts` | `answersBuilder` ganha `B2: "days_2_3"` |
| `src/engine/__tests__/questionnaire.test.ts` | EB-R1 novo; 5 testes ajustados (seção 9.2 B) |
| `src/engine/__tests__/questionnaireFlow.test.ts` | EB-R1 novo; 6 testes ajustados (9.2 B) |
| `src/engine/__tests__/answersUpgrade.test.ts` | 4 testes EB-R7 novos; 2 ajustados (9.2 B) |
| `src/engine/__tests__/planner.test.ts` | 17 testes novos (EB-R2 a EB-R6); 5 ajustados (9.2 C) |
| `src/engine/__tests__/planEdit.test.ts` | 2 ajustados (9.2 C), um deles além do previsto (ver "Desvios") |
| `src/engine/__tests__/progression.test.ts` | 4 ajustados (9.2 C) |
| `src/engine/__tests__/weeklyReview.test.ts` | 4 ajustados (9.2 C) |

### data

Nenhum código de produção. `src/data/__tests__/OnboardingRepository.test.ts`: o `DRAFT` ganha `B2: "days_2_3"` e
o helper `onboardingInput` passa a trocar a primeira quest de foco da sugestão em vez de `reading` fixo (ver
"Desvios").

### docs

`docs/SCREENS.md`, linha da `Question`: `exercise-baseline` na coluna de features e "B2, no começo do bloco base e
para todos, pergunta quantos dias por semana você já se exercita".

`docs/PENDING.md` não foi editado aqui. Seguindo o que a `health-no-simulated-data` fez, os itens EB-P1 e EB-P2
ficam para o `/review` (texto em "Pendências manuais").

## Regras do motor implementadas

| Regra | Constante | Teste (nome começa pelo ID) |
|-------|-----------|-----------------------------|
| EB-R1: B2 para todos, antes de S1 | estrutura de `QUESTIONS` | `questionnaire.test.ts` "EB-R1: B2 aparece sem Saúde em A2, antes de S1"; `questionnaireFlow.test.ts` "EB-R1: sem Saúde, V1 leva a B2 e B2 leva a S1" |
| EB-R2: B2 Nenhum abre a vaga com `post_meal_walk`, fora do corte | `MOVEMENT_SLOT_TRAINING_DAYS`, `MOVEMENT_QUEST` | `planner.test.ts` › "vaga de movimento": passo de movimento com pontuação nula; fica quando o limite corta o resto; fica acima do orçamento de minutos; com Dormir mais horas na dose 1 ficam 5 quests (EB-Q2); foco e áreas não repetem a quest da vaga |
| EB-R3: joelho ou quadril trocam por `stretching` | `LOW_IMPACT_MOVEMENT_QUEST`, `LOW_IMPACT_RESTRICTIONS` | "EB-R3: joelho/quadril em B4 troca a vaga por Alongamento" (`it.each`); "EB-R3: tornozelo em B4 mantém Caminhar depois de uma refeição" |
| EB-R4: o bônus de atributo novo ignora a base | `BASE_QUESTS` | `planner.test.ts` › "EB-R4: o bônus de atributo novo ignora a base universal": Flexões e Bloco de foco ganham os 0,2 |
| EB-R5: sem B2 Nenhum não há vaga | `MOVEMENT_SLOT_TRAINING_DAYS` | "EB-R5: B2 %s não abre a vaga de movimento" (`days_1`, `days_2_3`, `days_4_plus`, `null`) |
| EB-R6: caso reproduzido | n/a | `planner.test.ts` › "caso reproduzido sem movimento": com Saúde (foco Body, Starter, dose 1, `water`, `social_media`, `wake_on_time`, `post_meal_walk` no passo `movement`, âncora Almoço, 2×, 5 min); com Joelho vira `stretching`; sem Saúde (Starter, Body 45, dose 1, mesma seleção) |
| EB-R7: respostas da versão 2 sem B2 sobem com Nenhum | `B2_FOR_UNANSWERED_V2` | `answersUpgrade.test.ts` › "respostas gravadas na versão 2": B2 Nenhum; B2 respondido não muda; o objeto recebido não muda; a revisão semanal de um programa da versão 2 sem Saúde fecha a semana com 0 dias de treino |
| EB-R8: Starter mantém o −1 | `RESET_TYPE_DOSE_ADJUSTMENT.starter` | sem código novo; coberto pelos testes de dose existentes e pela dose 1 dos testes EB-R6 |

Os números do caso reproduzido batem com os da simulação do plano. Conferi isso num teste descartável antes de
fixá-los nos testes, e o arquivo foi apagado depois.

Contraprova: revertendo à mão o filtro de `coveredAttributes`, os 2 testes EB-R4 e os 5 testes de 9.2 C do
`planner.test.ts` falham; desligando a vaga em `select.ts`, os 11 testes EB-R2, EB-R3 e EB-R6 falham. As duas
reversões foram desfeitas em seguida (`planner.test.ts` → 177 passed).

## Schema

Nenhuma migration. As linhas novas de `answers` gravam `questionnaire_version = 3`; o formato do payload não muda.
Respostas da versão 2 sem B2 ganham B2 = Nenhum só em memória, na leitura (`rowToStoredAnswers`), e a linha não é
reescrita. Rascunho da versão 2 é descartado pelo `getDraft` (EB-P1).

Conferi quem rederiva sinais das respostas gravadas: só `src/features/review/loadReviewInput.ts`. O
`useOnboardingInputs` lê o rascunho, que já é da versão atual, e o `useStartNextCycle` não lê respostas. Um programa
antigo, portanto, não ganha a vaga nem muda de perfil.

## Códigos de erro e i18n

Nenhum `EngineError` novo e nenhuma chave nova. B2 continua com `onboarding.B2.title` e
`onboarding.B2.options.*` nos dois idiomas (`src/i18n/pt-BR.ts:706`, `src/i18n/en.ts:707`); os nomes de
`post_meal_walk` e `stretching` já existiam. Não houve texto para sincronizar com o `i18n-sync`; a paridade
continua coberta pelos testes de `src/i18n` dentro do `pnpm test`.

## Desvios em relação ao plano

1. **Os 4 testes do `OnboardingRepository` não se consertaram só com B2 no `DRAFT`.** O plano (9.2 A) dizia que
   bastava o `DRAFT` ganhar B2. Com B2, as respostas passam na validação, mas o helper `onboardingInput` trocava
   `reading` fixo, e `reading` saiu da sugestão: o `DRAFT` é o caso W1 (Carreira, F1 Concentração) e agora sai com
   `water`, `social_media`, `focus_block` (medido: `focus_block` 0,865; alternativas `reading`, `plan_day`). A
   causa é EB-R4, a mesma do `planEdit.test.ts:241`, e apliquei a mesma correção que o plano dá para ele: trocar
   a primeira quest de foco da sugestão. A asserção "a quest que saiu não está no programa" passou a usar essa
   quest em vez de `"reading"`. A intenção (a troca feita na revisão é gravada com origem `plan`) continua. O
   total de testes quebrados bate com os 32 do plano; o que errou foi o motivo atribuído a estes 4.
2. **`planEdit.test.ts` "com Álcool, Tarde da noite e dose 4…": a âncora de obstáculo da água mudou.** Segui a
   decisão do plano de deixar só Disciplina em A2 e tirei as respostas B1, B3, B4 e B5, que ficariam ocultas. O
   plano não previu que o teste também conferia `obstaclePlan("water")` com `cue: "no_time"`, que vem de B3. Sem
   Saúde não existe B3, e a regra cai no gatilho de recaída (D2): a asserção passou a esperar
   `cue: "late_night"`. É outro ramo da mesma regra de `obstaclePlan`, e o ramo B3 continua coberto em
   `obstacles.test.ts:24`. Outra diferença que o plano não citou: com só Disciplina o plano tem 7 quests no limite
   de 7 da dose 4, então o corte não roda nesse teste (antes cortava a Caminhada ou corrida). O teste continua
   provando que Sem álcool e Ajustar o ambiente ficam e saem juntos.
3. **`planner.test.ts` "corta a candidata de menor pontuação".** Além de trocar o array esperado (sai
   `reach_out`, fica `push_ups`), o teste agora confere que `reach_out` tem a menor pontuação da seleção sem
   limite. Sem isso o array esperado ficaria igual ao do teste de empate logo abaixo, e o teste deixaria de
   provar o próprio nome.
4. Testes a mais do que a 9.1 listava, todos da mesma regra: EB-R2 "acima do orçamento de minutos", EB-R2 "Dormir
   mais horas na dose 1" (fixa a opção adotada em EB-Q2), EB-R2 "o foco e as áreas não escolhem a quest da vaga de
   novo", EB-R6 com Joelho e EB-R7 "não mexe no objeto recebido".

Nenhuma decisão do plano estava errada a ponto de ser trocada.

## Decisões em aberto e bloqueios

Sem bloqueio. Continuam abertas as perguntas do plano, com a opção adotada já implementada:

- EB-Q1: B2 das respostas antigas sem Saúde = Nenhum (provisória).
- EB-Q2: base, sono e vaga somam 5 quests na dose 1 com Dormir mais horas, acima do limite de 4. Medido no teste
  EB-R2 correspondente.
- EB-Q3: a vaga olha só B2, mesmo quando o Apple Health medir treinos (decidir antes da F9).
- EB-Q4: textos atrasados no `PRODUCT-SPEC.md` (14 → 15 perguntas no mínimo; nomes das faixas de B2 no § Perfil).
  Não editei. Notei mais um: a tabela do § Questionário já marca B5 como "Sempre (bloco base)", mas no código B5
  continua no bloco de saúde. Isso é da `exercise-modality-treadmill` e fica fora deste corte.
- EB-Q5: B2 para todos muda pilares, tipo e dose de quem não marca Saúde.

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm test` antes da feature | 84 arquivos, 1933 passed |
| `pnpm test` só com as mudanças de produção e B2 nos fixtures | 32 failed, 1901 passed |
| `pnpm gates` (check + typecheck + test) no fim | Biome: 468 arquivos, nenhum erro; `tsc --noEmit` sem erro; 84 arquivos, 1956 passed |
| `pnpm exec vitest run src/engine -t "EB-R"` | 23 passed |
| `pnpm exec vitest run src/engine/__tests__/planner.test.ts` | 177 passed |
| `pnpm exec vitest run src/engine/__tests__/questionnaire.test.ts` | 57 passed |
| `pnpm exec vitest run src/engine/__tests__/questionnaireFlow.test.ts` | 38 passed |
| `pnpm exec vitest run src/engine/__tests__/answersUpgrade.test.ts` | 23 passed |
| `pnpm exec vitest run src/data/__tests__/OnboardingRepository.test.ts` | 4 passed |

1956 = 1933 + 23 testes novos. Nenhum teste foi apagado nem pulado.

O caminho sem dado de saúde é o dos testes EB-R2 a EB-R6: todos montam o plano com `baseline: null` e
`healthSource: null`. A vaga não lê o Health.

Smoke local: com a porta 8081 livre, subi o `pnpm web`, baixei o bundle web (HTTP 200, 1284 módulos, contém
`QUESTIONNAIRE_VERSION = 3`) e derrubei o processo que eu tinha subido; a porta ficou livre de novo. Isso mostra
só que o app compila. Não percorri a tela.

## A verificar no `/test`

- EB-T1: sem Saúde, B2 aparece depois de D2 (ou de V1) e antes de S1, e com Nenhum a revisão do plano mostra
  "Caminhar depois de uma refeição" / "Walk after a meal". Repro: A2 = Saúde mental e Disciplina; B2 Nenhum; S8
  Leve; S6 Preciso de estrutura; S7 5.
- EB-T2 e EB-T3: o caso reproduzido sai com água, redes, acordar e a caminhada; com B4 Joelho, "Alongamento ou
  mobilidade" / "Stretching or mobility".
- EB-T4: com Saúde, B1, B3, B4 e B5 seguidos, e B2 só no começo do bloco base.
- EB-T5: com A2 = Carreira o contador mostra 15 no total ("1 de 15" / "1 of 15").
- EB-T6: a caminhada da vaga tem alternativas de Body na revisão do plano, pode ser removida e o plano confirma
  sem erro.
- Que a tela `Question` não depende do `block` da pergunta: procurei `.block` e `QuestionBlock` em `app/` e
  `src/features` e não há uso, mas não abri a tela.

## Pendências manuais (para o `/review` levar ao `docs/PENDING.md`)

- EB-P1. Terminar ou descartar o questionário em andamento antes de atualizar. O questionário passou para a
  versão 3 e o app descarta rascunho de outra versão, inclusive o de "Refazer o questionário" dos Ajustes.
- EB-P2. Conferir no iPhone a revisão semanal de um programa antigo. As respostas gravadas sem Saúde ganham
  B2 = Nenhum na leitura; o Vitest prova o caso, mas o banco real do aparelho nunca passou por isso. Abrir a versão
  nova no Expo Go com o programa atual e concluir a próxima revisão semanal, que deve abrir e fechar sem erro.

## Plano de commits desta feature (para o `/review`)

1. `feat(engine): ask every person how many days a week they exercise`: `questions.ts`, `upgrade.ts`,
   `fixtures/builders.ts`, `questionnaire.test.ts`, `questionnaireFlow.test.ts`, `answersUpgrade.test.ts`.
2. `test(data): answer B2 in the onboarding draft fixture`: `src/data/__tests__/OnboardingRepository.test.ts`
   (o `DRAFT` com B2 e o helper que troca a primeira quest de foco, desvio 1). Sem ele, a suíte de dados quebra
   depois do commit 1. O helper não depende de qual quest de foco sai, mas não medi a suíte em cada commit
   intermediário: fica para quem preparar os commits.
3. `feat(engine): leave the base quests out of the new attribute bonus`: `context.ts` e os ajustes de
   `planner.test.ts`, `planEdit.test.ts`, `progression.test.ts`, `weeklyReview.test.ts`, mais os testes EB-R4.
4. `feat(engine): keep a movement quest for people who do not exercise`: `types.ts`, `constants.ts`, `select.ts`
   e os testes EB-R2, EB-R3, EB-R5, EB-R6.
5. `docs(docs): question order and pending items for the movement slot`: `docs/SCREENS.md` e o `docs/PENDING.md`
   que o `/review` editar.
6. `docs(features): exercise-baseline`.

`planner.test.ts` recebe testes de dois commits (3 e 4), e `constants.ts`, `planner.test.ts`, `builders.ts` e
`OnboardingRepository.test.ts` também mudaram na `health-no-simulated-data`. O conteúdo exato de cada commit sai do
snapshot desta feature, como manda `.context/cycle-night.md`.
