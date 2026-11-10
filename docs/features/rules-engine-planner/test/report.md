# Relatório de teste: rules-engine-planner

Subtarefa 2 de 3 do épico `rules-engine`. Teste feito em rodada autônoma do `/cycle`, sem perguntas ao
usuário, no workspace `jerusalem` (`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas`
(não protegida). Nada foi commitado e o índice não foi tocado.

**Veredito: `done`.** 33 critérios ✅, nenhum ❌ e 1 🔒 (a `0003` no SQLite nativo do iPhone). A lacuna que a
revisão deixou para esta etapa (o `environment` sair com a última quest de vício) foi fechada com dois testes,
conferidos contra mutação. Nenhum defeito encontrado no código do app.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits pronto e nenhum commit feito. Isso é o
gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | `Test Files 15 passed (15)`, `Tests 352 passed (352)` |
| `pnpm exec vitest run --reporter=json` (contagem por arquivo, antes) | `planner.test.ts` 123, `calendar.test.ts` 15, `ProgramRepository.test.ts` 10, `migrations.test.ts` 12, `engineKeys.test.ts` 6 |
| `pnpm test` (final) | `Test Files 15 passed (15)`, `Tests 354 passed (354)` |
| `pnpm check` (final) | `Checked 104 files in 572ms. No fixes applied.` |
| `pnpm typecheck` (final) | sem erro, saída 0 |

A suíte de 352 rodou com a correção do revisor em `src/engine/planner/select.ts` (`dropEnvironmentWithoutVice`)
já no working tree. Os testes que a revisão listou como sensíveis ao corte com vícios continuam verdes: "o
nível 1 corta o plano para 4 quests", "o nível 4 corta o plano para 7 quests", "todo plano tem água e limite
de redes (mantido do original)" nos 3 perfis, "composePlan da seleção do próprio planner dá o mesmo plano do
buildPlan" e o plano de referência do `ProgramRepository.test.ts`. O `node:sqlite` imprime um
`ExperimentalWarning` por worker, que é ruído.

### Testes criados (2)

Os dois estão em `src/engine/__tests__/planner.test.ts`, bloco "seleção (passos 1 a 6)" > "corte", e
pertencem ao commit 2 do plano (`feat(engine): build the week 1 plan with dose level, selection, anchors and
schedule`), que já leva esse arquivo.

| Teste | O que prova |
|-------|-------------|
| "o corte tira o Ajustar o ambiente junto com a última quest de vício" | `selectQuests(input({ vices: ["junk_food"], dailyMinutes: 45 }))` dá `["water", "social_media", "reading", "focus_block"]`, sem `environment`. |
| "o Ajustar o ambiente fica quando o corte deixa outra quest de vício" | Com nível 3 (`challenge: "hard"`), V1 = junk food e porn, sem limite de minutos: `balanced_meal` sai, `no_porn` fica e `environment` fica. Controle contra uma correção que tirasse o `environment` sempre. |

Nenhum teste existente foi removido, desativado ou afrouxado. Para escolher as entradas, rodei um arquivo de
exploração temporário (`src/engine/__tests__/zz-explore.test.ts`), apagado logo depois.

### Mutações

Cada arquivo de produção foi copiado antes e restaurado depois, com `cmp` sem diferença.

| Mutação | Testes que caíram |
|---------|-------------------|
| `select.ts`: sem a chamada de `dropEnvironmentWithoutVice` no laço do corte | "o corte tira o Ajustar o ambiente junto com a última quest de vício" |
| `select.ts`: `dropEnvironmentWithoutVice` sem o `return` quando ainda há quest de vício | "o Ajustar o ambiente fica quando o corte deixa outra quest de vício" |
| `select.ts`: `item.score <= lowest` trocado por `<` | "no empate corta a que entrou por último" e "o nível 1 corta o plano para 4 quests" |
| `goals.ts`: `isUsageLimit` sem a condição `targetUnit === undefined` | "o Diário custa 5 minutos e não conta como limite de uso" |
| `ProgramRepository.ts`: `create` executando os INSERTs sem `db.transaction` | "quest repetida no plano falha na UNIQUE e desfaz o programa inteiro" (`getLatest` devolveu o programa em vez de `null`) |

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| Suíte inteira depois da correção em `select.ts` | Confirmado | 352 passando antes dos testes novos, 354 depois. Os cinco testes citados pela revisão passam. |
| Contagem do handoff (352 em 15 arquivos, 123 em `planner.test.ts`) | Confirmado | Os mesmos números, e também 15, 10, 12 e 6 nos outros arquivos novos ou estendidos. |
| Mutações do handoff (`<=` e `isUsageLimit`) | Confirmado | Remedidas; a do `<=` derruba também "o nível 1 corta o plano para 4 quests", além do teste que o handoff citou. |
| Rollback da UNIQUE | Confirmado | O teste passa e cai quando a transação é removida. No `expo-sqlite` do navegador, os mesmos INSERTs com quest repetida dentro do `transaction` do adapter deixaram 0 linhas nas três tabelas. |
| T2, boot limpo no `pnpm web` | Confirmado | Ver "Evidências". `user_version` 3, sem tela de erro. |
| T3, boot sobre o banco v2 do código `9dc814c` | Confirmado | O banco v2 foi criado pelo código de `9dc814c` de verdade, não por rebaixamento. Ver "Como o banco v2 foi produzido". |
| 🔒 `0003` no SQLite nativo do iPhone (P3) | 🔒 | Roteiro manual abaixo. |

## Como o banco v2 foi produzido (T3)

1. `git archive 9dc814c` extraído em `/tmp/hrpg-v2-9dc814c`, com `node_modules` clonado do workspace por
   `cp -cR` (o `package.json` e o `pnpm-lock.yaml` são iguais nos dois). Nada mudou no repositório.
2. `CI=1 pnpm web` nessa cópia, na porta 8081. Sessão `hrpg-t3` do `agent-browser`, 390 × 844. Pelo console,
   o bundle tinha `MIGRATIONS` = `1:init`, `2:answers_profiles`, e o banco ficou em `user_version` 2 com
   `answers`, `profiles`, `settings` e o índice `profiles_answers_id`.
3. Nos Ajustes, Português; `settings` passou a ter `language = pt-BR`. Pelo console, uma resposta fictícia em
   `answers` (id 1, `questionnaire_version` 1, `payload` `{"A2":["career"]}`).
4. Servidor antigo derrubado (`kill` nos três PIDs da árvore dele), `lsof` sem ninguém escutando na 8081.
   `CI=1 pnpm web` no workspace, na mesma porta, e `reload` na mesma aba. A origem continua
   `localhost:8081`, então o banco OPFS é o mesmo.

Depois do `reload`: `MIGRATIONS` = `1:init`, `2:answers_profiles`, `3:program_plan`; `user_version` 3;
`PRAGMA foreign_keys` 1; objetos `answers`, `plan_weeks`, `profiles`, `programs`, `quests_state`, `settings`,
`profiles_answers_id`, `programs_profile_id`; `language = pt-BR` e a resposta id 1 continuam lá. A tela abriu em
Ajustes, em português, sem tela de erro; depois, em `/today`, "Hoje" e as abas Hoje, Insight e Perfil.

### Como o console chegou ao banco

O bundle de desenvolvimento do Metro expõe `__r.getModules()`, com o caminho de cada módulo em
`verboseName`. Nos dois bundles, `src/data/openDatabase.ts` é o módulo 913 e `src/data/migrations/index.ts` o
916; `__r(913).openDatabase()` devolve a conexão já aberta pelo boot. O `ProgramRepository` e o planner não
estão no bundle, porque nenhuma tela os importa ainda. Por isso o teste de transação no navegador repetiu os
três INSERTs do `ProgramRepository.create` sobre o `transaction` do adapter do app, em vez de chamar o
repositório.

## Evidências

Screenshots em `docs/features/rules-engine-planner/test/e2e/` (descartados pelo `.gitignore`, conferido com
`git check-ignore`; o texto abaixo é a evidência que fica):

| Arquivo | O que mostra |
|---------|--------------|
| `01-banco-v2-9dc814c-ajustes-390-ptbr.png` | Código de `9dc814c`, banco v2: Ajustes com "IDIOMA", "Muda todos os textos do app." e o rádio de Português marcado. |
| `02-boot-sobre-v2-hoje-390-ptbr.png` | Esta entrega sobre o banco v2, já em 3: "Hoje", "Suas quests do dia aparecem aqui depois do questionário.", abas Hoje, Insight, Perfil. |
| `03-boot-limpo-hoje-390-ptbr.png` | Boot limpo (sessão `hrpg-t2`) depois de escolher Português: a mesma tela Hoje. `innerWidth` 390, `scrollWidth` 390. |

Boot limpo (T2), medido pelo console na sessão nova `hrpg-t2`: `user_version` 3; as 6 tabelas e os 2
índices; `settings` vazio; `answers`, `profiles`, `programs`, `quests_state` e `plan_weeks` com 0 linhas.
Colunas com `NOT NULL`: `programs` (`profile_id`, `start_date`, `end_date`, `dose_level`, `created_at`),
`quests_state` (`program_id`, `quest_id`, `anchor`, `goal`, `start_date`; `substitute` aceita nulo),
`plan_weeks` (`program_id`, `week_number`, `start_date`, `items`, `created_at`). Como o `navigator.language` é
`en-US`, o primeiro boot abriu em inglês ("Today"); depois de Ajustes → Português e recarregar, "Hoje". Um
segundo `reload` manteve `user_version` 3 e `language = pt-BR`. `agent-browser errors` saiu vazio; no console, só
o aviso do React DevTools.

Chaves e cascata no navegador (sessão `hrpg-t3`, banco já em 3): `foreign_key_list` mostra `profile_id →
profiles.id` e `program_id → programs.id`, todas `CASCADE`; `index_list` mostra uma `UNIQUE` automática em
`quests_state` e outra em `plan_weeks`. Com um perfil fictício (id 1, ligado à resposta id 1):

- transação com `water`, `social_media` e `water` de novo: "Error finalizing statement", e 0 linhas em
  `programs`, `quests_state` e `plan_weeks`;
- `INSERT` em `programs` com `profile_id = 999`: recusado ("Error finalizing statement");
- transação válida com 3 quests: programa id 1 (o `AUTOINCREMENT` também voltou atrás no rollback), 1, 3 e 1
  linhas;
- `DELETE` do perfil: 0, 0 e 0 linhas. Depois apaguei a resposta id 1.

## Roteiro manual no iPhone (P3, critério 🔒)

1. Antes de atualizar, com a versão de `9dc814c` (ou anterior) no Expo Go, abra o app, vá em Perfil → Ajustes
   e escolha English. Feche o app.
2. Na máquina, no workspace com esta entrega, rode `pnpm start` e abra o projeto no Expo Go do mesmo iPhone.
3. O app tem de abrir na aba Today, em inglês, sem a tela "Couldn't update the app data."
   (`errors.DB_MIGRATION_FAILED`) nem "Couldn't open the app data." (`errors.DB_OPEN_FAILED`).
4. Feche o Expo Go por completo e abra de novo: mesma tela, ainda em inglês.
5. Volte para Português nos Ajustes, para deixar o aparelho como estava.

Se aparecer a tela de erro, anote qual das duas mensagens apareceu e se "Tentar de novo" resolve. Não há fluxo
Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir | Situação |
|------|---------------|----------|
| pt-BR × en | `errors.INVALID_PLAN_INPUT`; boot | A chave existe nos dois idiomas (`engineKeys.test.ts`, `parity.test.ts`). Nenhum texto novo aparece em tela. O boot foi visto em en (primeiro carregamento) e em pt-BR. |
| iPhone SE × padrão | Boot | Só 390 × 844, como o plano pediu (§10): nada de interface mudou. |
| Primeiro uso × banco existente | T2 × T3 | Conferido no navegador; no nativo, roteiro P3. |
| Com × sem dados de saúde | `buildPlan` com e sem baseline e `medianWakeTime` | Coberto em unit. Sem tela. |
| Navegador × Expo Go | Migration `0003` no boot | Navegador conferido; Expo Go 🔒 (P3). |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Ninguém do usuário estava usando a porta.
- Servidor 1 (código de `9dc814c`): `CI=1 pnpm web` em `/tmp/hrpg-v2-9dc814c`, PIDs 80622 (`pnpm`), 80626 e
  80637 (`expo start`, escutando). Derrubado com `kill` nos três antes de subir o servidor 2.
- Servidor 2 (esta entrega): `CI=1 pnpm web` no workspace, PIDs 84997 (`pnpm`), 85007 e 85029 (`expo start`,
  escutando). Derrubado com `kill` nos três no fim.
- No fim, `lsof -ti tcp:8081` saiu vazio e nenhum dos seis PIDs existia. A cópia em `/tmp/hrpg-v2-9dc814c` foi
  apagada.
- Navegador: `agent-browser` 0.27.0, sessões isoladas `hrpg-t3` e `hrpg-t2`, uma aba cada, comandos em
  sequência, as duas fechadas com `close`.
- Na sessão `hrpg-t3`, a aba voltou duas vezes para `about:blank` sozinha logo no começo (depois de um
  `wait --load networkidle` e de um clique no rádio de idioma), e o clique não gravou. Reabri a URL e repeti; o
  banco v2 só ganhou dados depois disso. No fim dessa sessão o `scrollWidth` era 500, sinal de que o viewport
  de 390 se perdeu num desses reinícios. Isso não afeta a migration; o critério de largura foi medido na sessão
  `hrpg-t2` (390).

## Estado alterado

Só os bancos OPFS das sessões `hrpg-t3` e `hrpg-t2` do `agent-browser`, que não são o navegador do usuário.
Ficou `language = pt-BR` nas duas e, na `hrpg-t3`, o `sqlite_sequence` do teste de transação; a resposta e o
perfil fictícios foram apagados. Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna (origem) | Veredito |
|-----------------|----------|
| `environment` sair junto com a última quest de vício no corte (review) | Fechada: dois testes novos em `planner.test.ts`, conferidos contra mutação nos dois sentidos. |
| Âncora escolhida na revisão com quests automáticas antes dela passando de 2 na mesma âncora (review) | Fora de escopo até a F2 decidir a regra (decisão 2 do `review.md`). |
| Remover uma quest na revisão e conferir os dias das quests seguintes (review) | Fora de escopo até a F2 decidir a regra (decisão 3 do `review.md`). |
| Fixtures `life-reset-run-1/2` (review, D17) | Fora de escopo: depende da P1. |
| `ProgramRepository.create` no `expo-sqlite` (este teste) | Fechada em parte: a transação, a `UNIQUE`, a chave estrangeira e a cascata foram conferidas no navegador pelo adapter do app; o repositório em si só roda contra o adapter em memória até a F2 importá-lo. No nativo, aberta até o roteiro P3 ou a F2. |

## Observação para a F2

`composePlan` aceita uma seleção editada com `environment` e sem nenhuma quest de vício (a pessoa remove a
última na revisão). O `selectQuests` já não produz esse caso, mas a revisão da F2 pode produzir. Se a regra da
Q24 valer também na revisão, a F2 decide se a tela tira o `environment` junto ou se o `composePlan` recusa.
Não é defeito desta entrega: o plano deixa a edição da seleção para a F2.
