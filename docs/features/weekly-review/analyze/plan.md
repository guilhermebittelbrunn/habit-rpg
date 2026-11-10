# Plano: weekly-review (F4, revisão semanal)

Spec de origem: [`specs/weekly-review.md`](../../../../specs/weekly-review.md) (`status: approved`, F4). Depende
do épico `rules-engine`, da F2 (`onboarding-questionnaire`) e da F3 (`today-screen`), todos no working tree sem
commit, revisados e testados (742 testes verdes no `/test` da F3). A seção "O que já existe no repo" da spec
diz que `reviewWeek` e a graduação "ainda não existem"; isso era verdade na auditoria de 2026-11-09 e deixou de
ser. Este plano parte do código.

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade real,
o menor raio de impacto. Regra sem origem recebe a opção conservadora, fica marcada como **provisória** e vira
pergunta em "Perguntas em aberto". A numeração continua a da F3: regras a partir de R165, decisões a partir de
D115, perguntas a partir de Q63, pendências a partir de P7. Os critérios do `/test` (T1 em diante) são locais a
este plano.

As skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` (conferido
agora com `ls ~/.claude/skills`; só há `humanizer`, `synced` e as `gsd-*`). As duas telas usam só os tokens e os
componentes do repo; a direção visual está na §6.4.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Quando uma semana do programa termina, o app abre a revisão antes da Hoje: para cada quest ativa,
mostra quantas vezes você fez, pergunta a nota de automaticidade (1 a 10) e a de gosto (1 a 5), calcula o
resultado (avança, mantém, recua, gradua ou pergunta se quer pausar, trocar ou remover), oferece uma quest nova
quando cabe e grava tudo junto com a semana seguinte. A Hoje passa a usar o plano novo.

**Objetivos (corte mínimo da spec, todos dentro):**

1. A revisão aparece antes da Hoje ao abrir o app depois do fim da semana.
2. Por quest ativa: taxa de conclusão, nota de automaticidade (1 a 10) e de gosto (1 a 5).
3. Resultado por quest: avança, mantém, recua, gradua ou pergunta (pausar, trocar, remover).
4. Sugestão de quest nova quando cabe (≥ 95% por 2 semanas ou vaga aberta por graduação), respeitando a fase
   dos 66 dias.
5. Grava a revisão e a semana seguinte; a Hoje passa a usar o plano novo.

**Fora de escopo:**

- Gráficos históricos e a lista "Hábitos formados" (F5). A revisão só diz que a quest foi para lá.
- Energia do check-in na revisão. O § Recursos extras diz que ela "entra na revisão semanal", mas o corte da spec
  não a lista (D141).
- Plano para obstáculos (o § Recursos extras o põe na tela de revisão do questionário; D99 da F3).
- Ciclo seguinte depois do Dia 66 (Q44 do épico, F7).
- Lembretes e aviso de resgate (F6).
- Travar a graduação nas semanas 1 a 3 da quest (decisão em aberto 1 do épico, Q64).

**Corte mínimo de uso no iPhone no dia seguinte:** no Dia 8, abrir o Expo Go, ver a revisão da semana 1, dar as
notas, ver o resultado de cada quest e confirmar. A Hoje mostra a semana 2 com as metas novas e o XP da semana
somado.

**Camadas impactadas:** `engine` (revisão pendente e semana revisada, cards de resultado, escolhas, alternativas
na pergunta de troca, porcentagem exibida), `data` (mapper de `plan_weeks` com `rampSteps` ausente; nenhuma
migration), `health` (média de sono da semana e cenário `shortSleep` no mock), `ui` (nada novo: `ScaleSelector`,
`Card`, `Chip` e `Button` já existem), `app` (`app/review/*`, `src/features/review/*`, store de sessão, redireção e
lembrete na Hoje), `i18n` (árvore `review.*`).

**Roda no Expo Go?** Sim. Nenhuma dependência nova.

**Depende de:** F0 (`foundation`, `done`), F1 (`rules-engine`: subtarefas 2 e 3 com `test = done`, sem commit),
F2 (`test = done`, sem commit) e F3 (`today-screen`: `test = done`, `review = in-progress`, sem commit). Usa o que
elas deixaram: `reviewWeek`, `applyReviewChoices`, `weekInForce`, `questWeekNumber`, `isMinimalPhase`,
`goalDisplay`, `dayAccess`, `rampLength`, `ReviewRepository` (`save`, `getWeek`, `getLastReviewedWeek`),
`ProgramRepository`, `AnswersRepository.getLatest`, `ProfileRepository.getLatest`, `loadProgramState`,
`useCurrentDate`, `usePlanText`, `toErrorCode`, `BootError`, `BootLoading`, `Screen.footer`, `ScaleSelector`.

**Muda regra do motor?** Acrescenta: quando a revisão fica pendente, qual semana é revisada e até quando dá para
adiar (R165 a R167); a pergunta de R106 passa a oferecer alternativas de troca (R168, origem no `PRODUCT-SPEC.md`);
regras de exibição do resultado e de coerência das escolhas (R169 a R171); média do sono (R172, na borda). Não muda
número de nenhuma regra existente. Uma regra fica provisória (R167, adiar) e uma consequência do modelo vira
pergunta (Q65, semanas sem revisão).

#### 1.1 Fontes lidas

- Spec `specs/weekly-review.md` inteira, com a pergunta em aberto (revisão obrigatória ou dispensável;
  recomendação: dispensável, com lembrete na Hoje) e o risco "pular a revisão: a semana seguinte precisa ser
  gerada mesmo assim".
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação (tabela da revisão, nota de automaticidade, limite do sono,
  fases dos 66 dias, "semanas 1–3 só a versão mínima"), § Recursos extras do motor (nota de gosto, check-in,
  plano para obstáculos), § XP (semana ≥ 80% +100, graduação +200), § Integração com Apple Health (sono só com
  Apple Watch ou app de sono), § Roadmap (linha F4).
- `KNOWLEDGE-BASE.md` KB-4 (versão mínima nas semanas 1 a 3), KB-5 (graduação por automaticidade), KB-8 (dias
  fixos), KB-14 (limite do sono).
- `AGENTS.md` § Motor, § Dados, § Saúde, § Telas, § Design system, § i18n, § Módulos nativos;
  `docs/ARCHITECTURE.md` (fluxo principal, item 7, e modelo de dados); `.claude/cycle-policy.md`;
  `docs/PENDING.md`; `docs/feature-analysis-guide.md`.
- Épico, subtarefa 3: regras R86 a R131 e perguntas Q31 a Q48 do `analyze/plan.md`; "Pontos de extensão para a
  F2 e as seguintes" do `develop/handoff.md`; achados 🟢 e "Decisões em aberto" 1 e 3 do `review/review.md`
  (graduação nas semanas 1 a 3; revisão sem quest ativa; semana pulada com o número da semana anterior; sugestão
  e troca para a mesma quest; `advance` com a rampa travada); "Observação para a F3 e a F4" do `test/report.md`
  (item sem `rampSteps` vira `NaN`).
- F3: §2 (D81 a D114), §7 (R152 a R164), §10 (receitas do `/test`), §10.9 (pontos de extensão: "O lembrete de
  revisão na Hoje entra entre o navegador e as abas"; mapper sem `rampSteps` é da F4), §10.10, "Perguntas em
  aberto" (Q58: pulo conta como falta) e `STATE.md`.
- Código: `src/engine/progression/{review,weeks,rates,day,access,board,ramp,validate,index}.ts`,
  `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/planner/{context,goals,alternatives}.ts`,
  `src/engine/catalog/filters.ts`, `src/engine/__tests__/progression.test.ts` (graduação, pergunta, troca,
  escolhas), `src/engine/__tests__/fixtures/builders.ts`; `src/data/repositories/{Review,Program,Answers,Profile,
  Completion}Repository.ts`, `src/data/mappers/{programMapper,progressMapper,profileMapper}.ts`, migrations
  `0003`, `0004` e `index.ts`; `src/health/{types,HealthProvider,MockHealthProvider,index}.ts`;
  `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/{_layout,today}.tsx`, `app/(onboarding)/_layout.tsx`;
  `src/features/today/{useTodayQuests,loadProgramState,useQuestActions,useQuestText}.ts`,
  `src/features/onboarding/{useOnboardingGate,useOnboardingInputs,useConfirmOnboarding,usePlanText}.ts`,
  `src/features/app/{useCurrentDate,localDate,toErrorCode}.ts`; `src/state/{onboarding,preferences}.ts`;
  `src/ui/index.ts`, `tokens.ts`, `ScaleSelector`, `Chip`, `QuestCard`; `src/i18n/pt-BR.ts` (`today.*`,
  `errors`), `src/i18n/errors.ts`, `__tests__/engineKeys.test.ts`.

#### 1.2 Referências não lidas

- Gravações do Life Reset (P1 em `docs/PENDING.md`). Nenhuma tela copia o app de referência; a ordem das
  informações vem do `PRODUCT-SPEC.md` e da spec.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D115 | Pasta plana `docs/features/weekly-review/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D116 | O plano parte do working tree (épico, F2 e F3) e ignora a frase "`reviewWeek` ainda não existe" da spec | Esperar a spec ser corrigida | O código tem `reviewWeek`, `applyReviewChoices` e `ReviewRepository.save`. O `/spec --sync` corrige a spec depois. |
| D117 | Nenhuma migration. A revisão grava pelo `ReviewRepository.save` que já existe, em `weekly_reviews`, `quests_state`, `plan_weeks` e `xp_ledger` (`0003`, `0004`) | Tabela nova para "semana fechada" ou "revisão adiada" | As linhas de `weekly_reviews` e de `plan_weeks` bastam para saber se uma semana foi revisada (R165). Adiar é estado de sessão (D122). |
| D118 | A revisão pendente é calculada no motor (`pendingReview`): a semana revisada é a última cujo último dia já passou; ela está pendente se não tem linha em `weekly_reviews` nem plano da semana seguinte gravado | Revisar a semana mais antiga sem revisão, em sequência | Revisar uma semana antiga gravaria o plano de uma semana que já passou e mudaria, depois do fato, o que a Hoje mostrou e o streak desses dias. A semana que a pessoa pulou rodou com o plano anterior (`weekInForce`), e é isso que fica no histórico. Q65 registra o efeito. |
| D119 | Semana sem nenhuma quest ativa no plano em vigor não gera revisão | Mostrar uma revisão vazia; `getLastReviewedWeek` passar a ler `plan_weeks` | Decisão em aberto 3 do épico: uma revisão sem quest ativa grava a semana seguinte, mas nenhuma linha em `weekly_reviews`, e o segundo `save` falharia com `DB_WRITE_FAILED`. Sem revisão, não há o que gravar. Como defesa, `pendingReview` também considera fechada a semana cujo plano seguinte já existe, sem mudar o repositório. |
| D120 | A semana revisada é montada pelo motor (`reviewedWeekPlan`): itens do plano em vigor, número e início da semana revisada | Passar o `WeekPlan` em vigor como está | Achado 🟢 do épico em `review.ts:195`: com uma semana sem revisão, `weekInForce` devolve a semana anterior com o número dela, e `reviewWeek` calcularia taxa, semana da quest e semana seguinte pelo número errado. |
| D121 | A Hoje redireciona para `/review` quando há revisão pendente. `app/index.tsx` não muda | Gate no `app/index.tsx` | A Hoje já recarrega ao abrir, ao ganhar foco e na virada do dia (`useCurrentDate`, D95 e D110 da F3). Um ponto só cobre abrir o app e a semana virar com o app aberto. |
| D122 | "Agora não" só aparece enquanto o último dia da semana revisada ainda é "ontem" (R152); depois disso a revisão abre antes da Hoje sem essa opção. Adiar fica no Zustand da sessão: fechar e abrir o app mostra a revisão de novo. **Provisória** (Q63) | Adiável sempre, com lembrete; obrigatória com notas | A spec recomenda "dispensável, com lembrete na Hoje". No dia seguinte ao fim da semana, ontem ainda aceita conclusões (F3), e revisar antes de marcar ontem daria uma taxa errada. Adiar por mais tempo faria o plano novo valer para dias da semana que já passaram (quest nova aparecendo como falta em dia antigo). A revisão continua dispensável: confirmar sem notas leva dois toques (D123). |
| D123 | Notas opcionais. Sem nota de automaticidade a quest não gradua; sem nota de gosto não há troca por gosto (R110). Confirmar sem nenhuma nota é o "pular" da spec. Sem botão "Pular revisão" separado | Notas obrigatórias; botão "Pular" que grava direto | R110 do épico já define a revisão pulada como "notas `null`, semana seguinte gerada do mesmo jeito". Um botão a menos e nenhum estado de "falta nota" na tela. Q66 registra. |
| D124 | Duas etapas em rotas próprias: notas (`/review`) e resultado com escolhas (`/review/result`), em `app/review/` com `_layout.tsx`. O que passa de uma para a outra fica num store Zustand de sessão (`src/state/review.ts`) | Uma rota com passo interno; parâmetros de rota | O resultado depende das notas (graduação e troca por gosto), então vem depois delas. Rotas próprias deixam o "voltar" do iOS funcionar entre as duas, e o store segue o padrão de `src/state/onboarding.ts`. |
| D125 | O resultado é recalculado pelo motor a cada mudança de nota ou escolha (`reviewWeek`, `reviewCards`, `applyReviewChoices` só na gravação). Nada vai para o banco antes de "Confirmar revisão" | Gravar as notas a cada toque | Uma transação só, no fim (`ReviewRepository.save`). Fechar o app no meio não deixa revisão pela metade. |
| D126 | Cada card de resultado mostra a semana que passou e a próxima (meta e frequência) e explica o avanço que não mexe em nada (`advanceHold`: a rampa ainda não começou, o sono segurou ou já está na meta) | Mostrar só "Avança" | Achado 🟢 do épico em `review.ts:251`: o resultado é `advance` mesmo quando nada anda. Dizer "avança" e repetir a meta confundiria. |
| D127 | A porcentagem exibida é `floor(feitas × 100 / agendadas)` em inteiros (R170) | `Math.round` sobre a fração | Com arredondamento, 39 de 49 apareceria como 80% numa semana que manteve a meta e não ganhou o bônus. A conta em inteiros também evita o erro de ponto flutuante de `0,29 × 100`. |
| D128 | A pergunta de R106 (menos de 25% por 2 semanas) oferece manter, pausar, remover e trocar por uma das alternativas do mesmo pilar. O motor passa a calcular `swapOptions` também quando `askToChange` é verdadeiro (R168) | Pergunta só com pausar e remover | O § Progressão diz "pergunta se quer pausar, trocar ou remover". Hoje `swapOptions` só vem com gosto baixo (`review.ts:270-271`), e a troca da pergunta ficaria sem opção. |
| D129 | Coerência das escolhas no motor (`progression/choices.ts`): uma decisão por quest (manter, trocar, pausar, remover); uma quest já escolhida (sugestão aceita ou alvo de troca) some das outras trocas, e aceitar a sugestão fica indisponível se ela é alvo de uma troca (R171) | A tela esconder as opções por conta própria | Achado 🟢 do épico em `review.ts:320`: sugestão e alternativas saem do mesmo ranking, e aceitar a sugestão e trocar para a mesma quest lança `INVALID_PROGRESS_INPUT`. Duas trocas para a mesma quest também lançam. Regra de negócio fica no motor. |
| D130 | A sugestão começa como "pular"; aceitar é um toque | Começar aceita | O § Progressão fala em "card 'Sugestão', aceitar ou pular". Começar em "pular" não acrescenta quest sem ação da pessoa. |
| D131 | A graduação continua como a R101: pode acontecer nas semanas 1 a 3 da quest | Travar até a semana 4 (recomendação da decisão em aberto 1 do épico) | O § Progressão define a graduação só pela nota e pela taxa, sem trava. Acrescentar a trava seria regra nova sem origem, e o teste "graduação na semana 3 abre sugestão para a semana 4" (`progression.test.ts:805`) teria de mudar. Fica a pergunta Q64. |
| D132 | O mapper trata `rampSteps` ausente como 0 em `rowToStoredPlanWeek` | Deixar como está | "Observação para a F3 e a F4" do `/test` do épico: um item sem `rampSteps` sai de `reviewWeek` com meta `NaN`, gravada como `null` na semana seguinte. A F4 é a primeira a chamar `reviewWeek`; o custo é uma linha e um teste. |
| D133 | Sono da semana: `HealthProvider.getSleep({ from: início da semana, to: último dia })`, com a média por noite calculada em `src/health/sleep.ts` (`meanSleepHours`). Sem sessão ou com erro de leitura, `null`, e o limite do sono não se aplica (R107) | Ler pelo `getBaseline` | O ponto de extensão do épico pede a média da semana revisada. `getBaseline` lê os dias até uma data, não uma semana do programa. Erro do provider não pode travar a revisão (`AGENTS.md` § Saúde). |
| D134 | O `MockHealthProvider` ganha o cenário `shortSleep`: noites sempre abaixo de 7 h. `noSleep` e `noData` continuam cobrindo "sem dados" | Testar o limite do sono só no Vitest | Com o cenário, o `/test` vê o card "o sono segurou o horário" no navegador. No `typical` a média semanal fica perto de 7,5 h. |
| D135 | O `PlannerInput` da revisão sai do que está gravado: sinais de `deriveSignals(AnswersRepository.getLatest())`, perfil e baseline de `ProfileRepository.getLatest()`, `medianWakeTime: null`, `startDate` = início do programa | Ler o Health de novo | Sugestão e alternativas usam sinais, perfil e baseline. Quests de sono nunca são sugeridas nem oferecidas na troca (`STEP_RESTRICTED_QUESTS`, `constants.ts:132`), então a mediana do acordar não faz falta. |
| D136 | Gravação por `useSaveReview`, com uma trava só: `applyReviewChoices` e `ReviewRepository.save`; sucesso limpa o store e faz `router.replace("/today")`; erro mostra `errors.<code>` e a tela continua | Atualização otimista | Mesmo padrão de `useConfirmOnboarding` e `useQuestActions`. A trava cobre o toque repetido (as `UNIQUE` de `weekly_reviews` e `plan_weeks` falhariam no segundo). |
| D137 | Erro de leitura na revisão mostra "Tentar de novo" e "Ir para Hoje"; "Ir para Hoje" adia na sessão mesmo sem `canDefer` | Só "Tentar de novo" | Sem saída, um erro persistente prenderia a pessoa no laço Hoje → revisão → erro. |
| D138 | Componentes novos ficam em `src/features/review`; `src/ui` não muda | Card de resultado em `src/ui` | O card conhece resultado, escolhas e sugestão, e não tem outro leitor previsto (mesmo critério da D111). As escalas da spec já são o `ScaleSelector`. |
| D139 | Com a revisão adiada, a Hoje mostra um lembrete entre o navegador de dias e o check-in, com "Revisar agora" | Lembrete no topo, acima do cabeçalho | §10.9 da F3 reservou esse lugar. |
| D140 | Quest pulada conta como não feita na taxa (Q58 da F3, que continua provisória). A revisão não mostra pulos nem motivos | Mostrar os pulos | Fora do corte; a R161 da F3 já define a conta. |
| D141 | A energia do check-in não aparece na revisão | Mostrar a energia da semana | O corte da spec não a lista. Fica como ponto de extensão para a F5 (histórico). |
| D142 | Sem fixtures `life-reset-run-1/2` | Inventar | P1 aberta. A F4 não afeta casos de referência. |
| D143 | Revisão da última semana (a 10, que termina no Dia 66): sem semana seguinte e sem sugestão; o resultado avisa que é a última. No Dia 67 ela ainda pode ser adiada, porque o Dia 66 é "ontem" | Esconder a revisão depois do Dia 66 | `reviewWeek` já devolve `nextWeek: null` (Q44 do épico). A graduação e o bônus da semana ainda valem. |
| D144 | O XP da revisão (semana e graduação) aparece no cabeçalho da Hoje pelo recarregamento ao ganhar foco | Atualizar o cabeçalho por evento | D110 da F3 já recarrega a Hoje ao voltar para ela. |
| D145 | A formatação da meta da Hoje (`goalValue`, interna a `useQuestText`) passa para um hook pequeno, `useGoalText`, usado pela Hoje e pela revisão | Duplicar a função na revisão | Mesma exibição nos dois lugares, com as chaves `today.goal.*` que já existem. |
| D146 | Os testes do motor desta feature ficam num arquivo novo, `weeklyReview.test.ts`; `progression.test.ts` não muda | Acrescentar em `progression.test.ts` | Nenhum teste existente quebra com R168 (o teste da pergunta usa `toMatchObject` sem `swapOptions`). Arquivo novo separa o diff da F4 do épico. |

### 3. Dados (SQLite)

#### 3.1 Tabelas

Nenhuma tabela nem coluna nova (D117). A revisão usa o que a `0003` e a `0004` criaram:

| Tabela | O que a F4 lê | O que a F4 grava (via `ReviewRepository.save`) |
|--------|---------------|------------------------------------------------|
| `weekly_reviews` | `MAX(week_number)` (revisão pendente); linhas da semana anterior (`previous`) | uma linha por quest ativa revisada |
| `plan_weeks` | todas as semanas (`weekInForce`, semana revisada) | a semana seguinte |
| `quests_state` | quests e status | status das que graduam, terminam, pausam ou saem; linhas novas da sugestão aceita e das trocas |
| `xp_ledger` | total (cabeçalho da Hoje) | bônus da semana e graduação |
| `completions` | conclusões da semana revisada | nada |
| `answers`, `profiles` | sinais, perfil e baseline (D135) | nada |

#### 3.2 Migration

Nenhuma.

#### 3.3 Dados existentes e export

- Programa em andamento: continua válido. A primeira revisão de um programa já em uso aparece na primeira
  abertura depois do fim da semana em que ele está. Semanas anteriores sem revisão ficam sem linha (D118, Q65).
- Item de `plan_weeks` gravado sem `rampSteps`: passa a ser lido como 0 (D132). Nenhum dado é reescrito.
- Export (F7): não muda o formato; as tabelas já existem.

#### 3.4 Origem de cada campo da tela

| Campo | Origem |
|-------|--------|
| Semana N e datas | `pendingReview` (motor) sobre `programs.start_date`, `plan_weeks` e `getLastReviewedWeek` |
| Feitas / agendadas por quest | `reviewWeek` → `questWeekRate` sobre `completions` e o item da semana revisada |
| Porcentagem | `ratePercent` (R170) |
| Notas 1 a 10 e 1 a 5 | toque da pessoa (store de sessão); `previous` vem de `weekly_reviews` da semana anterior |
| Resultado, sugestão, alternativas | `reviewWeek` com as notas; `reviewCards` |
| Meta agora e na próxima semana | item da semana revisada e `result.nextWeek` (`reviewCards`) |
| Sono da semana | `HealthProvider.getSleep` → `meanSleepHours` (D133) |
| XP da semana e da graduação | `result.xp` |
| Nomes, meta formatada, frases | i18n (`quests.*`, `today.goal.*`, `review.*`) |

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts` (detalhe na §10.1.3):

- `PendingReview`: semana revisada, o `WeekPlan` dela (já renumerado), último dia e `canDefer`.
- `ADVANCE_HOLDS` / `AdvanceHold`: `"ramp_not_started" | "sleep_limit" | "at_target"`.
- `WeekGoalView`: meta, frequência e se a semana pede a versão mínima.
- `ReviewCard`: o que o card de resultado mostra por quest.
- `QuestDecision`: `keep`, `swap` (com o alvo), `pause`, `remove`.

Funções públicas novas em `src/engine/progression`: `pendingReview`, `reviewedWeekPlan`, `weekLastDay`,
`reviewCards`, `ratePercent`, `reviewChoicesOf`, `takenQuestIds`, `swapOptionsFor`, `canAcceptSuggestion`.

Mudança de comportamento em função existente: `reviewWeek` passa a preencher `swapOptions` também quando
`askToChange` é verdadeiro (R168). Consumidores: `applyReviewChoices` (valida a troca contra `swapOptions`, segue
correto) e `progression.test.ts` (nenhum teste afirma `swapOptions` vazio com `askToChange`; conferido nas linhas
658 a 681).

`lastDayOf`, privada em `review.ts:95`, vira `weekLastDay` exportada de `progression/weeks.ts` (`pendingReview`
precisa dela). Sem mudança de comportamento.

Nenhum `EngineError` novo: entrada inválida continua `INVALID_PROGRESS_INPUT`.

### 5. Saúde

- Lê `getSleep({ from, to })` para a semana revisada (D133). Contrato que a F9 precisa manter: o intervalo é de
  dias em que a noite **termina** (o mock já faz assim, `MockHealthProvider.ts`, `sleepSession`).
- `meanSleepHours(sessions)`: soma as durações e divide pelo número de noites distintas (data do fim); sem sessão,
  `null`. Mais de uma sessão na mesma noite soma.
- Mock: `typical` (média perto de 7,5 h, o sono não segura), `shortSleep` (novo, toda noite abaixo de 7 h),
  `noSleep`, `noData` e `denied` (sem sessões: `null`, o limite não se aplica). Permissão negada ou erro:
  `null` e a revisão segue.
- Nada é gravado no Health.

### 6. Telas

#### 6.1 Rotas

| Rota | Arquivo | Como se chega |
|------|---------|---------------|
| `/review` | `app/review/index.tsx` | Redireção da Hoje quando há revisão pendente (D121); "Revisar agora" no lembrete |
| `/review/result` | `app/review/result.tsx` | "Ver resultado" nas notas |
| layout | `app/review/_layout.tsx` | `Stack` sem cabeçalho; registrado no `app/_layout.tsx` como `review` |

Saídas: "Confirmar revisão" e "Agora não" fazem `router.replace("/today")`. Abrir `/review` sem revisão pendente
redireciona para `/today`; abrir `/review/result` sem dados no store redireciona para `/review`.

#### 6.2 Hooks e helpers (`src/features/review/`)

| Arquivo | Papel |
|---------|-------|
| `loadReviewInput.ts` | Lê programa (`loadProgramState`), `getLastReviewedWeek`, `pendingReview`, `previous` (`ReviewRepository.getWeek(N − 1)`), `PlannerInput` (D135) e o sono (D133). Devolve `null` sem revisão pendente |
| `useWeeklyReview.ts` | Caso de uso "abrir a revisão": carrega na montagem, guarda a entrada no store e devolve `loading` / `error` / `none` / `ready` com a prévia (`reviewWeek` sem notas: feitas, agendadas, quais quests pedem nota) |
| `useReviewResult.ts` | Caso de uso "ver o resultado": com a entrada e as notas do store, roda `reviewWeek` + `reviewCards` em `useMemo`; devolve cards, totais, XP, sugestão e as funções de escolha (já filtradas por `swapOptionsFor` e `canAcceptSuggestion`) |
| `useSaveReview.ts` | Caso de uso "confirmar": trava, `applyReviewChoices(input, result, reviewChoicesOf(...))`, `ReviewRepository.save(..., now)`, limpa o store |
| `useReviewText.ts` | Textos: resultado, explicação do `advanceHold`, "agora → próxima semana" (usa `useGoalText` e `quests.<id>.minimal`) |
| `ReviewNotesCard.tsx` | Card da etapa 1: nome, taxa, duas `ScaleSelector` |
| `ReviewResultCard.tsx` | Card da etapa 2: resultado, mudança de meta, escolhas (chips) |
| `SuggestionCard.tsx` | Sugestão: nome, motivo, versão mínima inicial, "Aceitar" / "Pular" |
| `ReviewReminder.tsx` | Lembrete da Hoje (D139) |
| `ReviewError.tsx` | Erro de leitura com "Tentar de novo" e "Ir para Hoje" (D137) |

Na F3: `src/features/today/useTodayQuests.ts` passa a devolver `review: PendingReview | null` (lê
`getLastReviewedWeek`); `src/features/today/useGoalText.ts` (novo, D145) recebe `goalValue` de
`useQuestText.ts`.

Store `src/state/review.ts` (Zustand, só sessão):

```ts
interface ReviewSessionState {
  /** Week the person chose to review later in this session. */
  deferredWeek: number | null;
  input: ReviewBaseInput | null; // WeekReviewInput sem `notes`
  notes: Partial<Record<QuestId, QuestNotes>>;
  decisions: Partial<Record<QuestId, QuestDecision>>;
  acceptSuggestion: boolean;
  start(input: ReviewBaseInput): void; // zera notas e escolhas se a semana mudou
  setNote(questId: QuestId, field: keyof QuestNotes, value: number): void;
  decide(questId: QuestId, decision: QuestDecision): void;
  setAcceptSuggestion(value: boolean): void;
  defer(weekNumber: number): void;
  finish(): void; // limpa entrada, notas, escolhas e o adiamento
}
```

#### 6.3 Componentes e estados

**Notas (`/review`)**

- Carregando: `BootLoading`. Erro: `ReviewError`. Sem revisão pendente: `<Redirect href="/today" />`.
- Conteúdo: título "Revisão da semana N", datas (de / a), um parágrafo curto ("As notas são opcionais. Sem a
  nota de automaticidade, a quest não se gradua."), "Agora não" (secundário, só com `canDefer`) e um
  `ReviewNotesCard` por quest revisada, na ordem do plano.
- `ReviewNotesCard`: nome; "4 de 5 feitas (80%)" ou "Nada agendado nesta semana"; "Quanto isto já é automático?"
  com `ScaleSelector` 1 a 10; "Quanto você gosta disto?" com `ScaleSelector` 1 a 5. Tocar de novo no valor
  marcado não desmarca (o `ScaleSelector` não tem isso; nota errada se corrige tocando outro valor).
- Quest `finished` (Ajustar o ambiente, só na semana 1): card sem escalas, com "Só na semana 1. Sai do plano
  depois desta revisão."
- Rodapé fixo (`Screen.footer`): "Ver resultado".

**Resultado (`/review/result`)**

- Topo: "Resultado da semana N", total "34 de 40 (85%)" e "+100 XP pela semana" ou "Abaixo de 80%: sem bônus
  da semana". Na última semana: "Última semana do programa."
- Um `ReviewResultCard` por quest: nome; rótulo do resultado com cor por token (gradua `gold`, avança `success`,
  mantém e concluída `textMuted`, recua `accent`); taxa; "Agora: …" e "Próxima semana: …" (meta formatada ou
  "versão mínima: …", e "N× por semana"); a explicação do `advanceHold` quando houver; na graduação, "Vai para
  Hábitos formados. +200 XP".
- Escolhas no card: com `askToChange`, chips "Manter" (marcado), "Pausar", "Remover" e "Trocar por <quest>" para
  cada alternativa; só com gosto baixo, "Manter" e "Trocar por <quest>". Alternativa já escolhida em outro lugar
  aparece desabilitada com "Já escolhida".
- `SuggestionCard` depois dos cards, só com `result.suggestion`: nome da quest, motivo ("Uma quest se graduou e
  abriu vaga" ou "Duas semanas acima de 95%"), "Começa pela versão mínima: …", chips "Aceitar" e "Pular"
  ("Pular" marcado). Se a sugestão é alvo de uma troca, "Aceitar" fica desabilitado.
- Rodapé fixo: "Confirmar revisão" (`loading` e `disabled` durante a gravação). Erro de gravação: alerta
  `errors.<code>` acima do rodapé, a tela continua e o toque seguinte tenta de novo.
- Toque repetido: a trava do `useSaveReview` ignora o segundo toque; o botão fica desabilitado.

**Hoje**

- Revisão pendente e não adiada nesta sessão (ou `canDefer` falso): `<Redirect href="/review" />` no ramo
  `ready`, antes de desenhar o conteúdo.
- Revisão adiada: `ReviewReminder` entre o `DayNavigator` e o check-in: "Revisão da semana N pendente",
  "Dá para revisar até o fim de hoje.", botão "Revisar agora".

Telas pequenas: as escalas do `ScaleSelector` cabem em 5 colunas de 44 pt a partir de 375 pt de largura
(5 × 44 + 4 × 8 + 2 × 16 + padding do card); o `/test` confirma no 375 × 667. Chips das escolhas quebram linha
(`flexWrap`).

#### 6.4 Direção visual

Sem as skills de design (P1 de workflow). Tema escuro, cards (`Card`) com o mesmo espaçamento da Hoje, uma
quest por card, o número grande da taxa em `bodyStrong`, rótulos em `label`. A cor só aparece no rótulo do
resultado, com tokens que já existem. Nada copiado do app de referência.

### 7. Regras do motor

| # | Regra | Origem | Constante | Teste (nome no Vitest) |
|---|-------|--------|-----------|------------------------|
| R165 | Revisão pendente: a semana revisada W é a última cujo último dia já passou (antes do fim do programa, a semana de hoje − 1; depois do Dia 66, a última semana). Fica pendente se W ≥ 1, não há revisão gravada de W (`lastReviewedWeek < W`), não há plano gravado da semana W + 1 e o plano em vigor em W tem pelo menos uma quest ativa | spec `weekly-review`, corte ("Ao abrir o app depois do fim da semana"); § Progressão ("Revisão no fim de cada semana"); decisão em aberto 3 do épico | `DAYS_PER_WEEK` (existente) | `weeklyReview.test.ts`: "no Dia 7 não há revisão", "no Dia 8 a semana 1 fica pendente", "semana com revisão gravada não fica pendente", "plano da semana seguinte gravado fecha a semana", "semana sem quest ativa não gera revisão", "no Dia 67 a semana 10 fica pendente", "antes do Dia 1 não há revisão" |
| R166 | A semana revisada usa os itens do plano em vigor em W (`weekInForce`) com o número e o início de W. Semanas anteriores sem revisão ficam sem linha e não pagam bônus. **Provisório** o efeito nas semanas sem revisão (Q65) | R110 do épico; achado do épico em `review.ts:195`; § Progressão, "Revisão no fim de cada semana" | (sem constante) | "no Dia 22 sem revisões a pendente é a semana 3 com os itens da semana 1", "a revisão da semana 3 montada assim gera a semana 4", "revisão sem notas avança a quest com 100% e não gradua" (R110 com a semana renumerada) |
| R167 | "Agora não" só enquanto o último dia de W é `yesterday` para `dayAccess` (R152). **Provisória** (Q63) | spec, pergunta em aberto (recomendação "dispensável, com lembrete na Hoje"); R152 da F3 | `EDITABLE_PAST_DAYS` (existente) | "no Dia 8 a revisão da semana 1 pode ser adiada", "no Dia 9 a revisão da semana 1 não pode ser adiada", "no Dia 67 a revisão da semana 10 pode ser adiada" |
| R168 | Quando a pergunta de R106 aparece e há semana seguinte, a quest também recebe até 2 alternativas do mesmo pilar (`questAlternatives`), como na troca por gosto | § Progressão, tabela ("pergunta se quer pausar, trocar ou remover"); Q48 do épico (troca em qualquer fase, não conta como quest nova) | `PLAN_ALTERNATIVES` (existente) | "menos de 25% por 2 semanas oferece alternativas do mesmo pilar", "na última semana a pergunta não oferece troca" |
| R169 | Card de resultado: agora = item da semana revisada; próxima = item da semana seguinte (nenhuma quando a quest sai ou o programa acaba); `minimalPhase` pela regra de `isMinimalPhase` (R90). Com resultado `advance` e meta e frequência iguais nas duas: `sleep_limit` se `sleepLimited`; `ramp_not_started` se não é sono e a semana da quest é menor que `RAMP_START_QUEST_WEEK`; senão `at_target` | § Progressão ("A rampa da meta começa na semana 4", "Limite do sono"); KB-4; KB-14; achado do épico em `review.ts:251` | `RAMP_START_QUEST_WEEK`, `MINIMAL_VERSION_WEEKS` (existentes) | "flexões na semana 5 com 100% mostram 12 → 14", "redes na semana 2 com 100% avançam sem mexer: a rampa ainda não começou", "acordar com sono de 6,5 h: o sono segurou", "flexões no alvo com 100%: já está na meta", "na semana 3 a próxima semana sai da versão mínima", "quest graduada não tem próxima semana", "Ajustar o ambiente termina sem próxima semana" |
| R170 | Porcentagem exibida = `floor(feitas × 100 / agendadas)`, em inteiros; sem agendadas, nenhuma | consistência com R103/R104 e R121 (a faixa e o bônus usam a fração exata) | (sem constante; 100 é unidade) | "4 de 5 é 80%", "39 de 49 é 79%", "sem agendadas não há porcentagem" |
| R171 | Escolhas: uma decisão por quest. A sugestão aceita e os alvos de troca são quests tomadas: somem das alternativas de outras quests, e a sugestão não pode ser aceita se já é alvo de troca. `reviewChoicesOf` monta `ReviewChoices` e o resultado passa em `applyReviewChoices` | achado do épico em `review.ts:320` ("a tela não oferece a mesma quest nos dois lugares"); `applyReviewChoices` (`claim`) | (sem constante) | "aceitar a sugestão a tira das trocas", "trocar para a sugestão impede aceitá-la", "duas quests não trocam para a mesma alternativa", "escolhas montadas passam no applyReviewChoices", "manter não gera escolha" |
| R172 | Sono da semana = soma das sessões ÷ noites distintas (data do fim), em horas, sem arredondar; sem sessão ou com erro, `null` (R107 não se aplica) | § Progressão, "Limite do sono"; KB-14; ponto de extensão do épico (`getSleep`, `null` sem dados) | `SLEEP_RAMP_MIN_HOURS` (existente, usada pelo motor) | `src/health/__tests__/sleep.test.ts`: "duas noites de 7 h e 6 h dão 6,5", "duas sessões na mesma noite somam", "sem sessão é null"; mock: "toda noite do shortSleep fica abaixo de 7 h" |

Regras herdadas que a revisão mostra sem mudar: R100 (taxa), R101 (graduação, Q36 e Q64), R102 a R106 (faixas),
R107 (limite do sono, Q37), R108 (troca por gosto), R109 (escalas), R110 (revisão sem notas), R111 (sugestão:
no máximo 1, fase de construção, no máximo 2 por programa), R112 (quest aceita entra na semana seguinte), R113
(pausar e remover), R114 (dias mantidos), R121 (bônus da semana), R122 (graduação +200).

Sinais de pronto da spec, já cobertos pelo épico e rodados na suíte: "semana com 79% mantém a meta" (R104),
"semana com 80% avança" (R103), "nota 8 por 2 semanas com 80% gradua" (R101). O `/test` os mede de novo pela
tela (T5, T6, T7).

Pureza: nenhuma função nova lê relógio. `today` chega por parâmetro em `pendingReview`; o resto recebe a
entrada da revisão. Teste "o mesmo input gera os mesmos cards".

### 8. i18n

Árvore nova `review.*` em `pt-BR.ts` e `en.ts`, mesma forma (detalhe na §10.6). Plural com `_one`/`_other` na
frequência ("1× por semana"). Datas com `{{date, datetime}}` como no navegador da Hoje. Nenhum `errors.<CODE>`
novo. `accessibilityLabel` de cada opção das escalas e de cada chip traduzido, com o nome da quest.

`engineKeys.test.ts` ganha duas checagens: todo `ReviewOutcome` tem `review.outcomes.<o>`; todo `AdvanceHold`
tem `review.holds.<h>`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/weeklyReview.test.ts` (novo) | R165 a R171; integração "revisão de semana pulada gera a semana seguinte com o número certo"; determinismo dos cards |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` (alterado) | "item gravado sem rampSteps volta com rampSteps 0" |
| Dados | `src/data/__tests__/ReviewRepository.test.ts` (alterado) | "salvar a revisão da semana 3 montada sobre o plano da semana 1 grava a semana 4 e `getLastReviewedWeek` devolve 3" |
| Saúde | `src/health/__tests__/sleep.test.ts` (novo) | R172 |
| Saúde | `src/health/__tests__/MockHealthProvider.test.ts` (alterado) | `shortSleep`: noites abaixo de 7 h; `parseMockHealthScenario("shortSleep")` |
| i18n | `parity.test.ts`; `engineKeys.test.ts` (alterado) | paridade; resultados e explicações |

Os testes do motor usam `reviewInputBuilder`, `programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder` e
`weekPlanBuilder` sem alterar `fixtures/builders.ts`; helpers locais ficam no arquivo de teste. Limites: Dia 7,
Dia 8, Dia 9, Dia 22, Dia 66, Dia 67, semana sem quest ativa, semana com 0% e 100%, quest graduada, última semana.

Telas não têm teste unitário: viram a passada do `/test` (§10). As fixtures `life-reset-run-1/2` não existem
(D142) e esta feature não as afeta.

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390 × 844 e 375 × 667, em pt-BR e en.

**Chegar a um programa.** Como na §10 da F3: servidor `CI=1 pnpm web`, sessão nova do `agent-browser`, responder
o questionário com um perfil que gere quest com versão mínima e quest de sono (A2 Saúde + Carreira, S2 "Acordar
mais cedo", S3 "7 a 8 h", S9 30 min, S11 Acordar + Café da manhã) e confirmar. Idioma en por locale `en-US` ou
`/settings` → English. Acesso ao banco pelo console como na F3 (`__r(<id>).openDatabase()`, `db.all`/`db.run`).

**Forçar o fim da semana.** Recuar as datas do programa e recarregar:

```sql
UPDATE programs SET start_date = date(start_date, '-7 days'), end_date = date(end_date, '-7 days');
UPDATE quests_state SET start_date = date(start_date, '-7 days');
UPDATE plan_weeks SET start_date = date(start_date, '-7 days');
```

Com 7 dias, hoje vira o Dia 8: revisão da semana 1 pendente, com "Agora não". Com 8 dias, Dia 9: sem "Agora
não". Com 21 dias, Dia 22: revisão da semana 3 montada sobre o plano da semana 1 (semanas 1 e 2 puladas), com a
sugestão possível porque a semana 4 começa na fase de construção. Com 66 dias, Dia 67: revisão da semana 10.

**Semear conclusões da semana revisada.** 100% em todas as quests da semana W (trocar `1` pela semana em vigor e
`'+0'` pelo deslocamento da semana W, `(W − 1) × 7`):

```sql
INSERT OR IGNORE INTO completions (program_id, quest_id, date, minimal, created_at)
SELECT w.program_id, json_extract(item.value, '$.questId'),
       date(p.start_date, '+' || (0 + d.value) || ' days'), 0, '2026-01-01T00:00:00.000Z'
FROM plan_weeks w
JOIN programs p ON p.id = w.program_id,
     json_each(w.items) item,
     json_each(json_extract(item.value, '$.days')) d
WHERE w.week_number = 1;
```

Depois apagar linhas de `completions` de quests escolhidas para chegar a cada faixa (por exemplo, 4 de 5 = 80%,
3 de 5 = 60%, 0 de 5 = 0%; 79% pede uma combinação de semana com 39 de 49 no total ou uma quest de 7× com
5 de 7 = 71%). Para a semana anterior (`previous`), semear `weekly_reviews` direto:

```sql
INSERT INTO weekly_reviews (program_id, week_number, quest_id, done, scheduled, automaticity, liking, outcome, created_at)
VALUES (1, 2, 'reading', 5, 5, 9, 2, 'advance', '2026-01-01T00:00:00.000Z');
```

Atenção: com uma linha de `weekly_reviews` da semana 2, `getLastReviewedWeek` passa a ser 2; a revisão pendente
continua a 3 desde que hoje esteja na semana 4.

**Sono curto.** Servidor com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=shortSleep CI=1 pnpm web`, programa com a quest de
acordar, semana 1 com 100%: o acordar avança sem mexer no horário, com a explicação do sono.

**Virada de semana com o app aberto.** O init script de relógio da §10 da F3 (`/tmp/hrpg-clock.js`, chave
`hrpgClockOffsetMs`): com o programa recuado 6 dias (hoje = Dia 7), levar o relógio a 23:59:40 com a Hoje aberta;
em até 30 s depois da meia-noite a Hoje vai para a revisão da semana 1.

**Erro de gravação.** `CREATE TRIGGER f4_fail BEFORE INSERT ON plan_weeks BEGIN SELECT RAISE(ABORT, 'simulated');
END;`, confirmar, conferir o alerta e que `weekly_reviews`, `quests_state`, `xp_ledger` e `plan_weeks` não mudaram
(transação); `DROP TRIGGER f4_fail` e confirmar de novo.

**Erro de leitura.** `ALTER TABLE weekly_reviews RENAME TO weekly_reviews_off;` e recarregar: a Hoje mostra a
tela de erro (lê `getLastReviewedWeek`). Para o erro dentro da revisão: abrir `/review` com a revisão pendente e,
antes, `ALTER TABLE profiles RENAME TO profiles_off;`: `ReviewError` com "Tentar de novo" e "Ir para Hoje".
Restaurar os nomes no fim.

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Dia 7 (recuo de 6 dias) | A Hoje abre normal, sem revisão nem lembrete |
| T2 | Dia 8 (recuo de 7) | Abrir `/` passa pela Hoje e cai em `/review`: "Revisão da semana 1", datas do Dia 1 ao Dia 7, um card por quest ativa com "X de Y feitas (Z%)", escalas 1 a 10 e 1 a 5, "Agora não" e "Ver resultado"; Ajustar o ambiente (se no plano) sem escalas |
| T3 | Adiar | "Agora não" → Hoje com o lembrete "Revisão da semana 1 pendente" entre o navegador e o check-in; marcar uma quest de ontem (Dia 7) e tocar "Revisar agora": a taxa da quest subiu; recarregar a página: a revisão aparece de novo antes da Hoje |
| T4 | Dia 9 (recuo de 8) | Revisão sem "Agora não" |
| T5 | Avança | Quest com 80% a 100% na semana 1: "Avança"; o acordar mostra "Agora: às 07:15" → "Próxima semana: às 07:00" (ou 15 min antes do horário dele); quest com versão mínima mostra "A meta começa a subir na semana 4 da quest" |
| T6 | Mantém | Quest com 50% a 79%: "Mantém", sem mudança de meta nem de frequência |
| T7 | Recua | Quest com menos de 50%: "Recua", próxima semana com 1 dia a menos (mínimo 1×) |
| T8 | Gradua | Dia 22 (recuo de 21), `weekly_reviews` da semana 2 com nota 9 e 5 de 5 para uma quest, semana 3 com 100% e nota 8 dada na tela: "Gradua", "Vai para Hábitos formados. +200 XP"; sem nota (ou nota 7) a mesma quest "Avança" |
| T9 | Pergunta | `weekly_reviews` da semana 2 com 0 de 5 e semana 3 com 0%: "Recua" com chips Manter, Pausar, Remover e "Trocar por …" (até 2); "Pausar" + confirmar: a quest some da Hoje na semana 4 e `quests_state.status = 'paused'` |
| T10 | Sugestão | Na revisão do T8 (ou com 2 semanas acima de 95%): card "Sugestão de quest nova" com "Pular" marcado; "Aceitar" + confirmar: a quest aparece na Hoje da semana 4 com a versão mínima; `quests_state.origin = 'suggestion'`. Na revisão da semana 1 (fundação) não há sugestão |
| T11 | Troca por gosto | `weekly_reviews` da semana anterior com gosto 2 e gosto 1 ou 2 na tela: "Trocar por …"; a alternativa escolhida some das outras quests e, se for a sugestão, "Aceitar" fica desabilitado; confirmar: `origin = 'swap'`, a antiga `removed` |
| T12 | Revisão pulada | Confirmar sem nenhuma nota: grava, as quests com 80% avançam, nenhuma gradua; `weekly_reviews` com `automaticity` e `liking` `NULL` |
| T13 | Semanas sem revisão | Dia 22 sem nenhuma revisão: a revisão é da semana 3 (datas do Dia 15 ao Dia 21); depois de confirmar, `plan_weeks` tem as semanas 1 e 4 e `weekly_reviews` só a 3; nenhuma revisão das semanas 1 e 2 aparece |
| T14 | Sem quest ativa | `UPDATE quests_state SET status = 'removed', status_since = date('now','localtime','-1 day');` com hoje no Dia 8: a Hoje não redireciona nem mostra lembrete |
| T15 | Hoje com o plano novo | Depois de confirmar: a Hoje mostra a semana 2 com as metas e os dias novos; o cabeçalho soma +100 XP quando a semana teve 80% ou mais (e +200 na graduação); "Amanhã" mostra o plano novo |
| T16 | Toque repetido | Dois cliques seguidos em "Confirmar revisão" pelo DOM: uma linha por quest em `weekly_reviews`, uma linha da semana 2 em `plan_weeks`, um `week` em `xp_ledger`, nenhum erro na tela |
| T17 | Erro de gravação | Com o trigger: alerta "Não foi possível salvar. Tente de novo.", nada mudou no banco, a tela continua; sem o trigger, o toque seguinte grava |
| T18 | Erro de leitura | Hoje com `weekly_reviews` renomeada: tela de erro com "Tentar de novo"; revisão com `profiles` renomeada: "Tentar de novo" e "Ir para Hoje", que leva à Hoje sem voltar para a revisão nesta sessão |
| T19 | Sono curto | Cenário `shortSleep`: o acordar com 100% "Avança" com a explicação "o sono medido ficou abaixo de 7 h" e o mesmo horário na próxima semana; no `typical` ele anda 15 min |
| T20 | Virada com o app aberto | Relógio deslocado para 23:59:40 do Dia 7 com a Hoje aberta: em até 30 s depois da meia-noite, a tela vai para a revisão da semana 1 |
| T21 | Última semana | Dia 67 (recuo de 66): revisão da semana 10 com "Agora não", "Última semana do programa", sem sugestão nem troca; depois de confirmar, a Hoje mostra "Programa concluído" |
| T22 | Voltar entre etapas | Dar notas, "Ver resultado", voltar: as notas continuam marcadas; mudar uma nota muda o resultado |
| T23 | Rotas sem estado | Abrir `/review/result` direto: vai para `/review`; abrir `/review` sem revisão pendente: vai para `/today` |
| T24 | Telas pequenas | No 375 × 667: escalas de 1 a 10 em 2 linhas de 5 com 44 pt ou mais, chips quebrando linha, rodapé visível, sem rolagem horizontal (`scrollWidth` 375) |
| T25 | Idiomas | Tudo em en sem chave crua nem texto em português: datas no formato do idioma, plural ("1× per week" / "3× per week"), porcentagem e XP |

Só no iPhone (🔒, roteiro manual P7): escalas e chips tocados com o dedo; safe area do rodapé fixo com notch e
Dynamic Island; gesto de voltar do iOS entre notas e resultado; datas e plural no Hermes; a revisão aparecendo
ao voltar do segundo plano depois da virada da semana (`AppState`). Sono real do Apple Watch só na F9.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts                         (alterado) PendingReview, AdvanceHold, WeekGoalView, ReviewCard, QuestDecision
  progression/
    weeks.ts                       (alterado) weekLastDay (era lastDayOf em review.ts)
    review.ts                      (alterado) usa weekLastDay; swapOptions com askToChange (R168)
    pending.ts                     (novo) lastFinishedWeek, reviewedWeekPlan, pendingReview
    cards.ts                       (novo) ratePercent, reviewCards
    choices.ts                     (novo) reviewChoicesOf, takenQuestIds, swapOptionsFor, canAcceptSuggestion
    index.ts                       (alterado) exports
  __tests__/
    weeklyReview.test.ts           (novo)
```

#### 10.1.2 Constantes

Nenhuma constante nova. Reaproveitadas: `DAYS_PER_WEEK`, `EDITABLE_PAST_DAYS` (R167, provisória por Q63),
`RAMP_START_QUEST_WEEK`, `MINIMAL_VERSION_WEEKS`, `PLAN_ALTERNATIVES`, `SLEEP_RAMP_MIN_HOURS`, `ADVANCE_MIN_RATE`.

#### 10.1.3 Tipos e assinaturas

```ts
// src/engine/types.ts
export interface PendingReview {
  weekNumber: number;
  /** Items in force during the reviewed week, numbered and dated as that week. */
  week: WeekPlan;
  lastDay: LocalDate;
  /** "Not now" is open while the last day of the week still accepts changes. */
  canDefer: boolean;
}

export const ADVANCE_HOLDS = ["ramp_not_started", "sleep_limit", "at_target"] as const;
export type AdvanceHold = (typeof ADVANCE_HOLDS)[number];

export interface WeekGoalView {
  goal: number | null;
  frequency: number;
  /** The week asks for the minimal version (weeks 1 to 3 of the quest). */
  minimalPhase: boolean;
}

export interface ReviewCard {
  questId: QuestId;
  outcome: ReviewOutcome;
  done: number;
  scheduled: number;
  /** Rounded down; null when nothing was scheduled. */
  percent: number | null;
  goalDisplay: GoalDisplay;
  current: WeekGoalView;
  /** null when the quest leaves the plan or the program ends. */
  next: WeekGoalView | null;
  /** Why an advance changed nothing; null otherwise. */
  advanceHold: AdvanceHold | null;
  askToChange: boolean;
  swapOptions: readonly QuestId[];
}

export type QuestDecision =
  | { kind: "keep" }
  | { kind: "swap"; to: QuestId }
  | { kind: "pause" }
  | { kind: "remove" };
```

```ts
// src/engine/progression/weeks.ts
/** Last day of a week, cut at Day 66. */
export function weekLastDay(program: ProgramInfo, weekNumber: number): LocalDate;

// src/engine/progression/pending.ts
export interface PendingReviewInput extends ProgramState {
  today: LocalDate;
  lastReviewedWeek: number | null;
}

/** Latest week whose last day is before today; 0 when none. */
export function lastFinishedWeek(program: ProgramInfo, today: LocalDate): number {
  if (today > program.endDate) return lastWeekNumber(program);
  return Math.max(0, programWeekOf(program.startDate, today) - 1); // antes do Dia 1 dá ≤ 0
}

export function reviewedWeekPlan(state: ProgramState, weekNumber: number): WeekPlan | null {
  const inForce = weekInForce(state.weeks, weekNumber);
  if (!inForce) return null;
  return { weekNumber, startDate: weekStartDate(state.program.startDate, weekNumber), items: inForce.items };
}

export function pendingReview(input: PendingReviewInput): PendingReview | null {
  validateProgramState(input);
  validateLocalDate(input.today);
  const weekNumber = lastFinishedWeek(input.program, input.today);
  if (weekNumber < 1) return null;
  if (input.lastReviewedWeek !== null && input.lastReviewedWeek >= weekNumber) return null;
  if (input.weeks.some((week) => week.weekNumber === weekNumber + 1)) return null;
  const week = reviewedWeekPlan(input, weekNumber);
  if (!week) return null;
  const hasActive = week.items.some(
    (item) => programQuestOf(input.quests, item.questId).status === "active",
  );
  if (!hasActive) return null;
  const lastDay = weekLastDay(input.program, weekNumber);
  return {
    weekNumber,
    week,
    lastDay,
    canDefer: dayAccess(input.program, input.today, lastDay) === "yesterday",
  };
}
```

```ts
// src/engine/progression/review.ts (pseudo-diff)
-    const lastDay = lastDayOf(program, week.weekNumber);
+    const lastDay = weekLastDay(program, week.weekNumber);
 ...
+    const askToChange = sustained(rates, ASK_WEEKS, (value) => value < ASK_MAX_RATE);
     reviews.push({
       ...base,
       outcome,
       sleepLimited,
       suggestsNewQuest: ...,
-      askToChange: sustained(rates, ASK_WEEKS, (value) => value < ASK_MAX_RATE),
-      swapOptions:
-        hasNext && likesLittle ? questAlternatives(input.planner, programSelection, item.questId) : [],
+      askToChange,
+      swapOptions:
+        hasNext && (likesLittle || askToChange)
+          ? questAlternatives(input.planner, programSelection, item.questId)
+          : [],
     });
```

```ts
// src/engine/progression/cards.ts
export function ratePercent(done: number, scheduled: number): number | null {
  return scheduled > 0 ? Math.floor((done * 100) / scheduled) : null;
}

/** What each quest's result card shows: the week that ended, the next one and why an advance held. */
export function reviewCards(input: WeekReviewInput, result: WeekReviewResult): ReviewCard[] {
  // para cada review em result.quests (mesma ordem):
  //   item = input.week.items[questId]; state = programQuestOf(input.quests, questId)
  //   current = view(item, input.week.weekNumber)
  //   nextItem = result.nextWeek?.items[questId] ?? null
  //   next = nextItem ? view(nextItem, input.week.weekNumber + 1) : null
  //   view(item, w) = { goal: item.goal, frequency: item.frequency,
  //                     minimalPhase: isMinimalPhase(input, { item, quest: state, weekNumber: w }) }
  //   advanceHold = review.outcome === "advance" && next !== null &&
  //                 next.goal === current.goal && next.frequency === current.frequency
  //                 ? (review.sleepLimited ? "sleep_limit"
  //                    : !isSleepGoal(state.goal) && questWeekNumber(program, state, w) < RAMP_START_QUEST_WEEK
  //                      ? "ramp_not_started" : "at_target")
  //                 : null
  //   percent = ratePercent(review.done, review.scheduled); goalDisplay = goalDisplay(state.goal)
}
```

```ts
// src/engine/progression/choices.ts
export function reviewChoicesOf(
  acceptSuggestion: boolean,
  decisions: Readonly<Partial<Record<QuestId, QuestDecision>>>,
): ReviewChoices; // swaps, pause e remove na ordem das chaves; "keep" não entra

/** Quests already claimed by the accepted suggestion or by a swap. */
export function takenQuestIds(result: WeekReviewResult, choices: ReviewChoices): ReadonlySet<QuestId>;

/** Swap options of a quest, without the ones another choice already took (its own pick stays). */
export function swapOptionsFor(
  result: WeekReviewResult,
  choices: ReviewChoices,
  questId: QuestId,
): readonly QuestId[];

export function canAcceptSuggestion(result: WeekReviewResult, choices: ReviewChoices): boolean;
// result.suggestion !== null && nenhuma troca tem `to === result.suggestion`
```

Na tela, aceitar a sugestão quando uma troca já a tomou fica desabilitado; trocar para a sugestão já aceita não
aparece como opção (`swapOptionsFor`). Os dois caminhos garantem que `applyReviewChoices` não lança.

### 10.2 Data

#### 10.2.1 Migration

Nenhuma.

#### 10.2.2 Mapper (`programMapper.ts`, épico, alterado)

```ts
 export function rowToStoredPlanWeek(row: PlanWeekRow): StoredPlanWeek {
+  const items = JSON.parse(row.items) as (Omit<PlanWeekItem, "rampSteps"> & { rampSteps?: number })[];
   return {
     ...
-    items: JSON.parse(row.items) as PlanWeekItem[],
+    // Items written before rampSteps existed have no approved ramp steps.
+    items: items.map((item) => ({ ...item, rampSteps: item.rampSteps ?? 0 })),
     ...
   };
 }
```

#### 10.2.3 Repositórios

Nenhum método novo. A F4 chama `ReviewRepository.save`, `getWeek` e `getLastReviewedWeek`;
`ProgramRepository.getLatest`, `getQuestStates` e `getWeeks` (via `loadProgramState`);
`AnswersRepository.getLatest`; `ProfileRepository.getLatest`.

Teste novo em `ReviewRepository.test.ts`: semear o programa com `seedProgram`, montar a semana 3 com
`reviewedWeekPlan` sobre a semana 1, `reviewWeek` + `save`; `plan_weeks` passa a ter as semanas 1 e 4 e
`getLastReviewedWeek` devolve 3.

### 10.3 Health

```ts
// src/health/sleep.ts (novo)
/** Mean hours per night; a night is the date its session ends. null without sessions. */
export function meanSleepHours(sessions: readonly SleepSession[]): number | null;

// src/health/MockHealthProvider.ts (alterado)
export const MOCK_HEALTH_SCENARIOS = ["typical", "noSleep", "noData", "denied", "shortSleep"] as const;
// shortSleep: atividade como o typical; sono com SHORT_SLEEP_DELAY_MINUTES = 120 somados à hora de deitar
// (deitar 00:30 a 01:59, acordar 06:00 a 07:29: toda noite abaixo de 7 h). Hora de deitar depois da meia-noite
// cai no mesmo dia do acordar (sleepSession e bedtimeMinutes precisam tratar a virada). getBaseline do
// shortSleep usa as mesmas noites.

// src/health/index.ts (alterado)
export { meanSleepHours } from "./sleep";
```

Leitura na borda (`loadReviewInput.ts`):

```ts
async function weekSleepHours(provider: HealthProvider, from: LocalDate, to: LocalDate): Promise<number | null> {
  try {
    return meanSleepHours(await provider.getSleep({ from, to }));
  } catch {
    return null;
  }
}
```

### 10.4 UI

Nada em `src/ui`. Reaproveitados: `Screen` (com `footer`), `Card`, `AppText`, `Button`, `Chip`, `ScaleSelector`,
`SectionLabel`, tokens `colors.gold`, `colors.success`, `colors.accent`, `colors.textMuted`.

### 10.5 App

#### 10.5.1 Árvore

```
app/
  _layout.tsx                          (alterado) <Stack.Screen name="review" options={{ headerShown: false }} />
  (tabs)/today.tsx                     (alterado) redireção e lembrete
  review/
    _layout.tsx                        (novo) Stack sem cabeçalho, fundo do tema
    index.tsx                          (novo) notas
    result.tsx                         (novo) resultado e escolhas
src/state/review.ts                    (novo) store de sessão
src/features/review/
  loadReviewInput.ts                   (novo)
  useWeeklyReview.ts                   (novo)
  useReviewResult.ts                   (novo)
  useSaveReview.ts                     (novo)
  useReviewText.ts                     (novo)
  ReviewNotesCard.tsx                  (novo)
  ReviewResultCard.tsx                 (novo)
  SuggestionCard.tsx                   (novo)
  ReviewReminder.tsx                   (novo)
  ReviewError.tsx                      (novo)
src/features/today/
  useTodayQuests.ts                    (alterado) review: PendingReview | null
  useGoalText.ts                       (novo) goalValue saído de useQuestText
  useQuestText.ts                      (alterado) usa useGoalText
```

#### 10.5.2 `loadReviewInput.ts`

```ts
export type ReviewBaseInput = Omit<WeekReviewInput, "notes">;

export interface LoadedReview {
  programId: number;
  pending: PendingReview;
  input: ReviewBaseInput;
}

export async function loadReviewInput(today: LocalDate): Promise<LoadedReview | null> {
  const db = await openDatabase();
  const loaded = await loadProgramState(db);
  if (!loaded) return null;
  const reviews = new ReviewRepository(db);
  const lastReviewedWeek = await reviews.getLastReviewedWeek(loaded.program.id);
  const pending = pendingReview({ ...loaded, today, lastReviewedWeek });
  if (!pending) return null;
  const [answers, profile, previousRows] = await Promise.all([
    new AnswersRepository(db).getLatest(),
    new ProfileRepository(db).getLatest(),
    reviews.getWeek(loaded.program.id, pending.weekNumber - 1),
  ]);
  if (!answers || !profile) throw new Error("No answers or profile for the program");
  const sleepHours = await weekSleepHours(getHealthProvider(), pending.week.startDate, pending.lastDay);
  return {
    programId: loaded.program.id,
    pending,
    input: {
      planner: {
        signals: deriveSignals(answers.answers),
        profile: profile.profile,
        baseline: profile.baseline,
        medianWakeTime: null,
        startDate: loaded.program.startDate,
      },
      program: loaded.program,
      week: pending.week,
      quests: loaded.quests,
      completions: loaded.completions,
      previous: Object.fromEntries(previousRows.map((row) => [row.questId, row])),
      sleepHours,
    },
  };
}
```

`completions` vai inteiro: `questWeekRate` só conta os dias da semana revisada.

#### 10.5.3 `useWeeklyReview`, `useReviewResult`, `useSaveReview`

```ts
type WeeklyReviewState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "none" }
  | { status: "ready"; programId: number; pending: PendingReview; preview: WeekReviewResult };

export function useWeeklyReview(today: LocalDate): WeeklyReviewState & { retry(): void; goToday(): void };
// carrega uma vez por montagem e quando `today` muda; ready → useReviewSession.start(input);
// preview = reviewWeek({ ...input, notes: {} }); goToday() = defer(pending?.weekNumber) + replace("/today")

export function useReviewResult():
  | { status: "missing" }
  | { status: "error"; errorCode: ErrorCode }
  | {
      status: "ready";
      result: WeekReviewResult;
      cards: readonly ReviewCard[];
      choices: ReviewChoices;
      weekXp: number; // soma de result.xp com kind "week"
      swapOptions(questId: QuestId): readonly QuestId[];
      suggestionAvailable: boolean;
    };

export function useSaveReview(): {
  isSaving: boolean;
  errorCode: ErrorCode | null;
  /** Resolves true once saved; a second tap while saving does nothing. */
  confirm(): Promise<boolean>;
};
// confirm: trava → recalcula reviewWeek com as notas do store → applyReviewChoices(input, result,
// reviewChoicesOf(acceptSuggestion, decisions)) → ReviewRepository.save({ programId, result: applied }, new Date())
// → finish() do store. A tela faz router.replace("/today") quando volta true.
```

#### 10.5.4 Hoje (pseudo-diff)

```ts
// src/features/today/useTodayQuests.ts
 export interface TodayData {
   ...
+  /** Weekly review waiting for the person; null when there is none. */
+  review: PendingReview | null;
 }
 async function loadDay(date: LocalDate, today: LocalDate): Promise<TodayData | null> {
   ...
-  const [skips, energy, totalXp] = await Promise.all([
+  const [skips, energy, totalXp, lastReviewedWeek] = await Promise.all([
     new SkipRepository(db).listOn(program.id, date),
     new CheckinRepository(db).get(date),
     new XpRepository(db).total(),
+    new ReviewRepository(db).getLastReviewedWeek(program.id),
   ]);
   ...
+    review: pendingReview({ program, weeks, quests, today, lastReviewedWeek }),
```

```tsx
// app/(tabs)/today.tsx
+  const deferredWeek = useReviewSession((state) => state.deferredWeek);
   ...
   if (data.status === "no_program") return <Redirect href="/questions" />;
+  const { review } = data;
+  if (review && (!review.canDefer || deferredWeek !== review.weekNumber)) return <Redirect href="/review" />;
   ...
       <DayNavigator ... />
+      {review ? <ReviewReminder weekNumber={review.weekNumber} onOpen={() => router.push("/review")} /> : null}
       {data.canCheckIn ? <EnergyCheckin ... /> : null}
```

`useReviewSession` é chamado antes dos retornos antecipados (regra dos hooks).

#### 10.5.5 Telas

`app/review/index.tsx`: `useCurrentDate` → `useWeeklyReview(today)`; `loading` → `BootLoading`; `error` →
`ReviewError` (`retry`, `goToday`); `none` → `<Redirect href="/today" />`; `ready` → `Screen scroll` com título,
datas, parágrafo, "Agora não" (com `canDefer`: `defer(weekNumber)` + `router.replace("/today")`) e os
`ReviewNotesCard`; `footer` com "Ver resultado" (`router.push("/review/result")`).

`app/review/result.tsx`: `useReviewResult`; `missing` → `<Redirect href="/review" />`; `error` → `ReviewError`;
`ready` → `Screen scroll` com o resumo, os `ReviewResultCard`, o `SuggestionCard` e o alerta de erro; `footer` com
"Confirmar revisão" (`useSaveReview.confirm`, depois `router.replace("/today")`).

### 10.6 i18n

Mesma árvore em `pt-BR.ts` e `en.ts`. pt-BR é o texto de referência; en, tradução fiel.

```ts
review: {
  title: "Revisão da semana {{week}}",                         // "Week {{week}} review"
  range: "{{from, datetime}} a {{to, datetime}}",               // "{{from, datetime}} to {{to, datetime}}"
  intro: "As notas são opcionais. Sem a nota de automaticidade, a quest não se gradua.",
                                                                // "Ratings are optional. Without an automaticity rating, a quest can't graduate."
  later: "Agora não",                                           // "Not now"
  laterHint: "Dá para marcar o que faltou de ontem na Hoje e revisar até o fim do dia.",
                                                                // "You can mark what you missed yesterday on Today and review by the end of the day."
  showResult: "Ver resultado",                                  // "See result"
  rate: "{{done}} de {{scheduled}} feitas ({{percent}}%)",      // "{{done}} of {{scheduled}} done ({{percent}}%)"
  rateNone: "Nada agendado nesta semana",                       // "Nothing scheduled this week"
  finishedNote: "Só na semana 1. Sai do plano depois desta revisão.",
                                                                // "Week 1 only. Leaves the plan after this review."
  automaticity: {
    question: "Quanto isto já é automático?",                   // "How automatic is this already?"
    min: "1 · nada",                                            // "1 · not at all"
    max: "10 · totalmente",                                     // "10 · completely"
    optionA11y: "Automaticidade {{value}} de 10 para {{quest}}", // "Automaticity {{value}} of 10 for {{quest}}"
  },
  liking: {
    question: "Quanto você gosta disto?",                       // "How much do you like this?"
    min: "1 · nada",                                            // "1 · not at all"
    max: "5 · muito",                                           // "5 · a lot"
    optionA11y: "Gosto {{value}} de 5 para {{quest}}",          // "Liking {{value}} of 5 for {{quest}}"
  },
  result: {
    title: "Resultado da semana {{week}}",                      // "Week {{week}} result"
    total: "Semana: {{done}} de {{scheduled}} ({{percent}}%)",  // "Week: {{done}} of {{scheduled}} ({{percent}}%)"
    weekXp: "+{{xp}} XP pela semana",                           // "+{{xp}} XP for the week"
    noWeekXp: "Abaixo de {{percent}}%: sem bônus da semana.",   // "Below {{percent}}%: no week bonus."
    lastWeek: "Última semana do programa. Não há semana seguinte.",
                                                                // "Last week of the program. There is no next week."
    confirm: "Confirmar revisão",                               // "Confirm review"
    now: "Agora: {{goal}}",                                     // "Now: {{goal}}"
    next: "Próxima semana: {{goal}}",                           // "Next week: {{goal}}"
    frequency_one: "{{count}}× por semana",                     // "{{count}}× per week"
    frequency_other: "{{count}}× por semana",                   // "{{count}}× per week"
    goalWithFrequency: "{{goal}} · {{frequency}}",              // "{{goal}} · {{frequency}}"
    minimal: "versão mínima ({{minimal}})",                     // "minimal version ({{minimal}})"
    graduated: "Vai para Hábitos formados. +{{xp}} XP",         // "Moves to Formed habits. +{{xp}} XP"
  },
  outcomes: {
    graduate: "Gradua",                                         // "Graduates"
    advance: "Avança",                                          // "Moves up"
    hold: "Mantém",                                             // "Holds"
    step_back: "Recua",                                         // "Steps back"
    finished: "Concluída",                                      // "Done"
  },
  holds: {
    ramp_not_started: "A meta começa a subir na semana {{week}} da quest.",
                                                                // "The goal starts rising in week {{week}} of the quest."
    sleep_limit: "O sono medido ficou abaixo de {{hours}} h nesta semana; o horário fica onde está.",
                                                                // "Measured sleep was under {{hours}} h this week, so the time stays."
    at_target: "Já está na meta.",                              // "Already at the goal."
  },
  ask: {
    title: "Abaixo de {{percent}}% por 2 semanas. O que fazer com esta quest?",
                                                                // "Below {{percent}}% for 2 weeks. What should happen to this quest?"
    keep: "Manter",                                             // "Keep"
    pause: "Pausar",                                            // "Pause"
    remove: "Remover",                                          // "Remove"
  },
  swap: {
    title: "Nota de gosto baixa por 2 semanas. Quer trocar?",   // "Low liking for 2 weeks. Want to swap?"
    to: "Trocar por {{quest}}",                                 // "Swap for {{quest}}"
    taken: "Já escolhida",                                      // "Already chosen"
    choiceA11y: "{{choice}} para {{quest}}",                    // "{{choice}} for {{quest}}"
  },
  suggestion: {
    title: "Sugestão de quest nova",                            // "New quest suggestion"
    reasonGraduation: "Uma quest se graduou e abriu vaga.",     // "A quest graduated and opened a slot."
    reasonStreak: "Duas semanas acima de {{percent}}%.",        // "Two weeks above {{percent}}%."
    starts: "Começa pela versão mínima: {{minimal}}",           // "Starts with the minimal version: {{minimal}}"
    accept: "Aceitar",                                          // "Accept"
    skip: "Pular",                                              // "Skip"
    takenBySwap: "Já escolhida numa troca.",                    // "Already chosen in a swap."
  },
  reminder: {
    title: "Revisão da semana {{week}} pendente",               // "Week {{week}} review pending"
    body: "Dá para revisar até o fim de hoje.",                 // "You can review it until the end of today."
    open: "Revisar agora",                                      // "Review now"
  },
  error: {
    goToday: "Ir para Hoje",                                    // "Go to Today"
  },
},
```

Números nos textos vêm de constantes (`ADVANCE_MIN_RATE × 100`, `ASK_MAX_RATE × 100`, `SUGGEST_MIN_RATE × 100`,
`SLEEP_RAMP_MIN_HOURS`, `RAMP_START_QUEST_WEEK`, `GRADUATION_XP`), nunca soltos na tela. "Tentar de novo" reaproveita
a chave que `BootError` já usa.

### 10.7 Docs de convenção (mesma entrega)

- `docs/ARCHITECTURE.md`, item 7 do fluxo principal: a revisão abre antes da Hoje no dia seguinte ao fim da
  semana, revisa a última semana terminada (as anteriores sem revisão ficam puladas) e grava numa transação.
- `docs/PENDING.md`: P7; "quando" das skills de design passa de "antes da F4" para "antes da F5".

### 10.8 Ordem de implementação e commits

Ordem: engine → data → health → ui (nada) → app → i18n.

1. `feat(engine)`: `weekLastDay`, `pending.ts`, R168 em `review.ts`, tipos + parte de `weeklyReview.test.ts`.
2. `feat(engine)`: `cards.ts` e `choices.ts` + testes.
3. `fix(data)`: `rampSteps` ausente no mapper + teste; teste da revisão de semana pulada no `ReviewRepository`.
4. `feat(health)`: `meanSleepHours` e cenário `shortSleep` + testes.
5. `feat(app)`: `src/state/review.ts`, `src/features/review/*`, `useGoalText`, `useTodayQuests`, `app/review/*`,
   `app/_layout.tsx`, `app/(tabs)/today.tsx`.
6. `feat(i18n)`: árvore `review.*` + checagens do `engineKeys.test.ts`.
7. `docs(docs)`: `ARCHITECTURE.md`, `PENDING.md`.
8. `docs(features)`: `weekly-review`.

**Arquivos já alterados sem commit (épico, F2, F3) que esta feature muda.** A referência do estado anterior à F4
é `.context/checkpoints/04-today-screen/files/` (o `/develop` só lê essa pasta, não grava nela). Antes da
primeira edição, o `/develop` grava uma cópia dos arquivos da tabela em `/tmp/f4-baseline/` (com `shasum`) e lista
os trechos da F4 no handoff.

| Arquivo | Estado hoje | Dono atual | O que a F4 muda |
|---------|-------------|------------|-----------------|
| `src/engine/types.ts` | `M` | épico + F2 + F3 | + tipos da §4 |
| `src/engine/progression/weeks.ts` | `??` | épico | + `weekLastDay` |
| `src/engine/progression/review.ts` | `??` | épico | `weekLastDay`; `swapOptions` com `askToChange` |
| `src/engine/progression/index.ts` | `??` | épico + F3 | exports novos |
| `src/data/mappers/programMapper.ts` | `??` | épico | `rampSteps ?? 0` |
| `src/data/__tests__/ProgramRepository.test.ts` | `??` | épico | 1 teste |
| `src/data/__tests__/ReviewRepository.test.ts` | `??` | épico | 1 teste |
| `src/health/MockHealthProvider.ts` | `M` | F2 | cenário `shortSleep` |
| `src/health/__tests__/MockHealthProvider.test.ts` | `M` | F2 | testes do `shortSleep` |
| `src/health/index.ts` | `M` | F2 | export `meanSleepHours` |
| `app/_layout.tsx` | `M` | F2 | `Stack.Screen` `review` |
| `app/(tabs)/today.tsx` | `M` | F3 | redireção e lembrete |
| `src/features/today/useTodayQuests.ts` | `??` | F3 | campo `review` |
| `src/features/today/useQuestText.ts` | `??` | F3 | usa `useGoalText` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` | épico + F2 + F3 | árvore `review.*` |
| `src/i18n/__tests__/engineKeys.test.ts` | `M` | épico + F2 + F3 | 2 checagens |
| `docs/ARCHITECTURE.md` | `M` | épico + F2 + F3 | item 7 |
| `docs/PENDING.md` | `M` | épico + F2 + F3 | P7; "quando" das skills |

Arquivos novos da F4: `src/engine/progression/{pending,cards,choices}.ts`,
`src/engine/__tests__/weeklyReview.test.ts`, `src/health/sleep.ts`, `src/health/__tests__/sleep.test.ts`,
`src/state/review.ts`, `src/features/review/*` (10 arquivos), `src/features/today/useGoalText.ts`,
`app/review/{_layout,index,result}.tsx`.

`app/index.tsx`, `src/ui/*` e `src/data/migrations/*` não mudam.

### 10.9 Pontos de extensão para as features seguintes

- F5: "Hábitos formados" lê `quests_state` com `status = 'graduated'` e `status_since`; o histórico pode ler
  `weekly_reviews` (notas por semana) e a energia de `checkins` (D141).
- F6: o plano muda a cada revisão; os lembretes precisam ser reagendados depois do `ReviewRepository.save`
  (o `useSaveReview` é o ponto). Quests novas (sugestão, troca) começam na semana 1 delas e ganham os lembretes
  das 3 primeiras semanas.
- F7: o export leva `weekly_reviews`; ciclo seguinte depois do Dia 66 (D143).
- F9: `HealthKitProvider.getSleep(range)` precisa devolver as sessões cujas noites terminam nos dias do intervalo,
  como o mock (§5).

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P7 (nova). Fazer a primeira revisão semanal no Expo Go.** Quando: no Dia 8 do programa no iPhone, depois do
  merge da F4 (depois da P6). Por quê: o toque com o dedo nas escalas e nos chips, o rodapé fixo com a safe area,
  o gesto de voltar do iOS entre notas e resultado, as datas e o plural no Hermes e a revisão aparecendo ao voltar
  do segundo plano depois da virada da semana só existem no aparelho. Como: `pnpm start`, ler o QR; no Dia 8,
  abrir o app e conferir que a revisão da semana 1 aparece antes da Hoje; tocar "Agora não", marcar algo de ontem
  na Hoje e voltar pelo lembrete; dar as notas, ver o resultado, voltar com o gesto do iOS e conferir que as notas
  continuam; confirmar. Para conferir: a Hoje mostra a semana 2 com as metas novas, e o XP do cabeçalho subiu 100
  se a semana teve 80% ou mais. Não precisa de backup nem de reinstalar: a F4 não tem migration.
- **Skills de design (continua).** A F4 seguiu sem `brainstorming`, `frontend-design` e `ui-ux-pro-max`; o
  `/review` muda o "quando" para "antes da F5".
- **P1 (continua).** Transcrição das gravações do Life Reset.

Nada a reinstalar, nenhuma permissão nova do iOS, nenhum backup. Rollback: reverter os commits. As linhas de
`weekly_reviews`, `plan_weeks`, `quests_state` e `xp_ledger` gravadas pela revisão continuam válidas para a F3:
a Hoje já lê `plan_weeks` por `weekInForce` e os status por `isQuestLiveOn`.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q63 | Até quando dá para adiar a revisão? | (a) só no dia seguinte ao fim da semana, enquanto ontem ainda aceita conclusões; depois ela abre antes da Hoje sem "Agora não", mas confirma sem notas em 2 toques; (b) sempre adiável, com lembrete na Hoje; (c) obrigatória, com as notas | (a). É a recomendação da spec ("dispensável, com lembrete na Hoje") com um limite: em (b), o plano novo passaria a valer para dias da semana que já passaram, e uma quest aceita apareceria como falta nesses dias, mexendo no streak. O adiamento de (a) existe para marcar ontem antes de revisar. Efeito: quem adia no Dia 8 e revisa no Dia 9 vê o plano novo valer também para o Dia 8, que ainda é "ontem" e aceita conclusões. | "A revisão aparece no dia seguinte ao fim da semana. Dá para adiar até o fim daquele dia; depois, ela abre antes da Hoje." |
| Q64 | A graduação pode acontecer nas semanas 1 a 3 da quest, ainda na versão mínima? (decisão em aberto 1 do épico) | (a) sim, como a R101 faz hoje; (b) não, só a partir da semana 4 da quest | (a). O § Progressão não trava, e a trava seria regra nova sem origem; o teste "graduação na semana 3 abre sugestão para a semana 4" teria de mudar. A revisão recomendou (b). Efeito: nota 8 nas semanas 1 e 2 com 80% gradua a versão mínima. | Se (b): "A quest só se gradua a partir da semana 4 dela." |
| Q65 | O que acontece com as semanas que ficaram sem revisão (app fechado até a semana seguinte terminar)? | (a) ficam sem revisão e sem bônus da semana; a revisão seguinte usa o plano em vigor e não tem "semana anterior" para as regras de 2 semanas; (b) fechar as semanas atrasadas sozinho, sem notas (paga o bônus, mas grava planos de semanas que já passaram); (c) mostrar uma revisão por semana atrasada, em sequência | (a). Menor raio: nada gravado por conta própria e o histórico fica com o plano que de fato valeu. Efeito: sem o +100 da semana pulada, e graduação, sugestão, pergunta e troca por gosto esperam duas revisões seguidas de novo. | "Semana sem revisão não paga o bônus e não conta para as regras de 2 semanas." |
| Q66 | As notas de automaticidade e de gosto são obrigatórias? | (a) opcionais; sem nota, a quest não gradua nem recebe troca por gosto; (b) automaticidade obrigatória; (c) as duas obrigatórias | (a). A R110 já trata a revisão sem notas, e confirmar sem notas é o jeito de "pular" a revisão. Efeito: quem pular as notas perde a graduação daquela semana. | "As notas são opcionais; sem a nota de automaticidade a quest não se gradua naquela semana." |

Continuam abertas, sem mudança pela F4: Q36 (graduação nas 2 semanas), Q37 (limite do sono só na semana
medida), Q42 (uma sugestão por revisão), Q43 (Ajustar o ambiente sai depois da semana 1), Q44 (depois do Dia 66),
Q46 (recuo junto da pergunta), Q48 (troca em qualquer fase), Q58 (pulo conta como falta) e a decisão em aberto 2
do épico (quest flexível no streak).

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| adiar a revisão (`EDITABLE_PAST_DAYS`, reaproveitada) | só enquanto o último dia da semana é "ontem" | Q63 |
| graduação nas semanas 1 a 3 (sem constante) | permitida, como a R101 | Q64 |
| semanas sem revisão (sem constante) | sem linha, sem bônus, sem "semana anterior" | Q65 |
| notas da revisão (sem constante) | opcionais | Q66 |
| `SHORT_SLEEP_DELAY_MINUTES` (mock, não é regra do motor) | 120 | (nenhuma; só dado de teste) |
