# Relatório de teste: rules-engine-progression-xp

Subtarefa 3 de 3 do épico `rules-engine`. Teste feito em rodada autônoma do `/cycle`, sem perguntas ao
usuário, no workspace `jerusalem` (`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas`
(não protegida). Nada foi commitado e o índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** 37 critérios ✅, nenhum ❌ e 1 🔒 (a `0004` no SQLite nativo do iPhone). A lacuna que a
revisão deixou para esta etapa (o avanço parar no fim da rampa) foi fechada com 6 testes, conferidos contra
mutação. Nenhum defeito encontrado no código do app.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits pronto e nenhum commit feito. É o gate do
orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | `Test Files 21 passed (21)`, `Tests 556 passed (556)` |
| `pnpm exec vitest run --reporter=json` (por arquivo, antes) | `progression.test.ts` 113, `xp.test.ts` 50, `calendar.test.ts` 18, `planner.test.ts` 125, `migrations.test.ts` 18, `ProgramRepository.test.ts` 13, `CompletionRepository.test.ts` 11, `CheckinRepository.test.ts` 4, `ReviewRepository.test.ts` 7, `XpRepository.test.ts` 5, `src/i18n` 15 (6 + 6 + 3) |
| `bash .context/split-rules-engine/verify-planner.sh "$PWD"` | `Checked 104 files in 33ms. No fixes applied.`, `tsc OK` |
| `vitest run` no tree só da planner (`/tmp/split-verify-planner`) | `Test Files 15 passed (15)`, `Tests 354 passed (354)` |
| `pnpm check` (final) | `Checked 130 files in 97ms. No fixes applied.` |
| `pnpm typecheck` (final) | sem erro, saída 0 |
| `pnpm test` (final) | `Test Files 21 passed (21)`, `Tests 562 passed (562)` |

A suíte de 556 rodou com a correção do revisor (`rampLength` em `src/engine/progression/ramp.ts`, usado em
`review.ts:130`) já no working tree. Os testes que a revisão pediu para olhar continuam verdes: o W2, "revisão
com 100% na semana 1 já adianta o acordar", os do limite do sono e os de recuo, e o `xp.test.ts` inteiro. O
`node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído.

Conferi também que os 93 nomes de teste citados na tabela de regras do handoff existem em `progression.test.ts`
ou `xp.test.ts`.

### Testes criados (6)

Todos em `src/engine/__tests__/progression.test.ts`, bloco "rampa (R90 a R99)", e pertencem ao commit 11 do
plano (`feat(engine): add weekly progression, XP, levels and streaks to the rules engine`), que já leva esse
arquivo. O import de `rampLength` entrou no mesmo arquivo.

| Teste | O que prova |
|-------|-------------|
| "a rampa tem tantos passos quanto a meta leva para chegar ao alvo" | `rampLength`: flexões 10 a 30 dão 8 no nível 2 e 5 no nível 4; acordar 570 → 480 dá 6 e 577 → 480 dá 7 (arredonda para cima); deitar 90 → 1380 dá 10; passos 8.000 → 10.000 dão 8. |
| "meta que não anda tem rampa de 0 passos: Sem álcool, o Diário e passos já no alvo" | `rampLength` 0 para `no_alcohol` (sim/não), para o Diário (linhas → páginas) e para passos com início igual ao alvo. |
| "o avanço para no fim da rampa: flexões no alvo com 100% ficam no passo 8 e em 30" | Semana 9, `rampSteps` 8, meta 30, 4× nos dias 0, 2, 4 e 6, tudo feito: `advance`, `rampSteps` 8, meta 30, 4×. |
| "no fim da rampa, uma semana abaixo de 50% já baixa a meta das flexões para 27" | O mesmo item com 0%: `step_back`, `rampSteps` 7, meta 27, 3×. |
| "o acordar no alvo das 08:00 com 100% fica no passo 6" | Acordar 09:30 → 08:00, semana 8, `rampSteps` 6, tudo feito: `rampSteps` 6, meta 480. |
| "no alvo das 08:00, uma semana abaixo de 50% devolve o acordar para 08:15" | O mesmo com 0%: `rampSteps` 5, meta 495. |

Nenhum teste existente foi removido, desativado ou afrouxado. Nos arquivos de teste que esta subtarefa divide
com a planner, as únicas linhas removidas são chamadas de `runMigrations` trocadas por
`MIGRATIONS.slice(0, n)` e o import de `calendar.test.ts` ampliado com `daysBetween`.

### Mutações

Cada arquivo de produção foi copiado antes e restaurado depois, com `cmp` sem diferença.

| Mutação | Testes que caíram |
|---------|-------------------|
| `review.ts:130`: avanço sem o limite (`rampSteps + 1`) | "o avanço para no fim da rampa..." e "o acordar no alvo das 08:00 com 100% fica no passo 6" |
| `ramp.ts`, ramo `steps`: `W` no lugar de `W − 1` | "a rampa tem tantos passos..." (antes de eu acrescentar o caso de passos, nenhum teste caía: o ramo não tinha cobertura) |
| `ramp.ts`, ramo `steps`: sem o retorno 0 para início igual ao alvo | "meta que não anda tem rampa de 0 passos..." |
| `ramp.ts`, ramo `amount`: `W` no lugar de `W − 1` | "a rampa tem tantos passos..." e "o avanço para no fim da rampa..." |
| `ramp.ts`, ramo `amount`: sem a condição `targetUnit !== undefined` | "meta que não anda tem rampa de 0 passos..." |
| `ramp.ts`, horários: `Math.floor(...) + 1` no lugar de `Math.ceil` | "a rampa tem tantos passos..." e "o acordar no alvo das 08:00 com 100% fica no passo 6" |
| `ramp.ts`, horários: `Math.floor` no lugar de `Math.ceil` | "a rampa tem tantos passos..." (caso 577 → 480) |

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| Suíte inteira depois da correção da rampa | Confirmado | 556 passando antes dos testes novos, 562 depois. |
| Contagens do handoff (556 em 21 arquivos, 113 em `progression.test.ts`, 50 em `xp.test.ts`) | Confirmado | Os mesmos números, e também os dos outros arquivos que o handoff lista. |
| Teste da lacuna da rampa | Confirmado e fechado | Os números que a revisão previu batem: flexões ficam em 8/30 com 100% e vão a 7/27 com 0%; acordar fica em 6 e volta a 5/495; `rampLength` 0 para `no_alcohol` e Diário. |
| Tree só da planner | Confirmado | Biome 104 arquivos sem correção, `tsc` limpo, 354 testes em 15 arquivos. |
| T2, boot limpo no `pnpm web` | Confirmado | `user_version` 4, sem tela de erro. Ver "Evidências". |
| T3, boot sobre banco v3 | Confirmado | O banco v3 foi criado pelo código da planner sozinha, não por rebaixamento. Ver "Como o banco v3 foi produzido". |
| Cascade `completions` → `xp_ledger` no navegador | Confirmado | Ver "Evidências". |
| 🔒 `0004` no SQLite nativo do iPhone (P4) | 🔒 | Roteiro manual abaixo. |

## Como o banco v3 foi produzido (T3)

A planner não está commitada, então `git archive` não serve. Usei o tree que o `verify-planner.sh` monta:

1. `bash .context/split-rules-engine/verify-planner.sh "$PWD"` montou `/tmp/split-verify-planner` com HEAD, os
   arquivos novos da planner e os snapshots `planner/` dos arquivos compartilhados. Lá, `src/data/migrations`
   tem só `0001` a `0003`. Troquei o symlink de `node_modules` por um clone APFS (`cp -cR`) do workspace.
2. `CI=1 pnpm web` nessa cópia, na porta 8081. Sessão `hrpg-px-t3` do `agent-browser`, 390 × 844. Pelo console,
   o bundle tinha `MIGRATIONS` = `1:init`, `2:answers_profiles`, `3:program_plan`, e o banco ficou em
   `user_version` 3, com as 6 tabelas e os 2 índices da planner e `settings` vazio.
3. Em Perfil → Ajustes, Português; `settings` passou a ter `language = pt-BR`. Pelo console, uma transação
   gravou dados fictícios: resposta id 1, perfil id 1, programa id 1 (início 2026-11-09, nível 2), duas linhas
   em `quests_state` (`water`, `push_ups`) e a semana 1 em `plan_weeks`.
4. Servidor da planner derrubado (`kill` nos três PIDs da árvore dele), nada escutando na 8081. `CI=1 pnpm web`
   no workspace, na mesma porta, e `reload` na mesma aba. A origem continua `localhost:8081`, então o banco OPFS
   é o mesmo.

Depois do `reload`: `MIGRATIONS` com `4:progress`; `user_version` 4; `PRAGMA foreign_keys` 1; 10 tabelas
(`checkins`, `completions`, `weekly_reviews` e `xp_ledger` novas) e 9 índices; `language = pt-BR`; a resposta id
1 intacta; o programa com `streak_contract` nulo; `water` e `push_ups` com `status = 'active'`,
`status_since` nulo e `origin = 'plan'`. A tela abriu em Ajustes, em português, sem tela de erro, e depois em
`/today` com "Hoje" e as abas Hoje, Insight e Perfil.

## Evidências

Screenshots em `docs/features/rules-engine-progression-xp/test/e2e/` (descartados pelo `.gitignore`, conferido
com `git check-ignore`; o texto abaixo é a evidência que fica):

| Arquivo | O que mostra |
|---------|--------------|
| `01-banco-v3-planner-ajustes-390-ptbr.png` | Código da planner, banco v3: Ajustes com o rádio de Português marcado. |
| `02-boot-sobre-v3-hoje-390-ptbr.png` | Esta entrega sobre o banco v3, já em 4: "Hoje", "Suas quests do dia aparecem aqui depois do questionário.", abas Hoje, Insight e Perfil. `innerWidth` 390, `scrollWidth` 390. |
| `03-boot-limpo-hoje-390-ptbr.png` | Boot limpo (sessão `hrpg-px-t2`) depois de escolher Português e recarregar: a mesma tela Hoje. `innerWidth` 390, `scrollWidth` 390. |

**Boot limpo (T2)**, medido pelo console na sessão nova `hrpg-px-t2`: `user_version` 4; `foreign_keys` 1; as 10
tabelas com 0 linhas. Colunas novas: `programs.streak_contract` aceita nulo e não tem default;
`quests_state.status` é `NOT NULL DEFAULT 'active'`, `status_since` aceita nulo, `origin` é
`NOT NULL DEFAULT 'plan'`; `completions.minimal` é `NOT NULL DEFAULT 0`; `xp_ledger.completion_id` aceita nulo.
Os 5 índices únicos parciais existem com a condição certa (`completion_id IS NOT NULL`, `kind = 'full_day'`,
`'week'`, `'graduation'`, `'streak_milestone'`). Chaves de `xp_ledger`: `completion_id → completions.id` e
`program_id → programs.id`, as duas `CASCADE`. O navegador está em `en-US`, então o primeiro boot abriu em
inglês ("Today"); depois de Ajustes → Português e `reload`, "Hoje", com `language = pt-BR`. `agent-browser
errors` saiu vazio e o console só teve o aviso do React DevTools.

**Cascade e índices parciais no `expo-sqlite` do navegador** (sessão `hrpg-px-t3`, banco já em 4, programa
fictício id 1). O `CompletionRepository` não está no bundle, porque nenhuma tela o importa ainda. Por isso
repeti os SQL dele (`INSERT ... ON CONFLICT DO NOTHING`, `INSERT_XP_ENTRY`, `DELETE_DAY_XP`) sobre o
`transaction` do adapter do app, que o boot abriu (`__r(913).openDatabase()`):

- conclusão de `push_ups` em 2026-11-09 com XP `quest` 25, `start_bonus` 10 e `full_day` 25: 1 conclusão, 3
  linhas de XP, 60 XP;
- segundo `INSERT` da mesma conclusão: `changes` 0 (o toque repetido não grava);
- recusados com "Error finalizing statement": segundo `full_day` no mesmo dia, segundo XP `quest` da mesma
  conclusão, segundo bônus de semana 1, segunda graduação de `water`, e XP com `completion_id` 999;
  aceito: `full_day` em 2026-11-10;
- apagar a conclusão: as 2 linhas de XP ligadas a ela foram junto (2 → 0); sobraram só as 3 linhas sem
  conclusão;
- transação com conclusão de `water`, XP dela e um `full_day` repetido: lançou erro e deixou 0 conclusões e o
  XP como estava;
- com uma conclusão, uma linha em `weekly_reviews` e uma em `checkins`, apagar o perfil levou `programs`,
  `quests_state`, `plan_weeks`, `completions`, `weekly_reviews` e `xp_ledger` a 0. Depois apaguei a resposta e
  o check-in à mão (`checkins` não tem chave para o programa, por desenho).

## Roteiro manual no iPhone (P4, critério 🔒)

1. Antes de atualizar, com a versão atual do Expo Go (a de `origin/main`, ou a da planner se ela já estiver
   aberta no aparelho), abra o app, vá em Perfil → Ajustes e escolha English. Feche o app.
2. Na máquina, no workspace com esta entrega, rode `pnpm start` e abra o projeto no Expo Go do mesmo iPhone.
3. O app tem de abrir na aba Today, em inglês, sem a tela "Couldn't update the app data."
   (`errors.DB_MIGRATION_FAILED`) nem "Couldn't open the app data." (`errors.DB_OPEN_FAILED`).
4. Feche o Expo Go por completo e abra de novo: mesma tela, ainda em inglês.
5. Volte para Português nos Ajustes, para deixar o aparelho como estava.

Se aparecer a tela de erro, anote qual das duas mensagens apareceu e se "Tentar de novo" resolve. Uma abertura
depois do merge do épico cobre a P3 e a P4 de uma vez. Não há fluxo Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir | Situação |
|------|---------------|----------|
| pt-BR × en | `errors.INVALID_PROGRESS_INPUT`; boot | A chave existe nos dois idiomas (`engineKeys.test.ts`, `parity.test.ts`). Nenhum texto novo aparece em tela. O boot foi visto em en (primeiro carregamento) e em pt-BR. |
| iPhone SE × padrão | Boot | Só 390 × 844, como o plano pede (§10): nada de interface mudou. |
| Primeiro uso × banco existente | T2 × T3 | Conferido no navegador; no nativo, roteiro P4. |
| Com × sem dados de saúde | `reviewWeek` com e sem `sleepHours` | Coberto em unit (R107). Sem tela. |
| Navegador × Expo Go | Migration `0004` no boot | Navegador conferido; Expo Go 🔒 (P4). |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Ninguém do usuário estava usando a porta.
- Servidor 1 (planner sozinha): `CI=1 pnpm web` em `/tmp/split-verify-planner`, PIDs 45663 (`pnpm`), 45667 e
  45678 (`expo start`, escutando). Derrubado com `kill` nos três antes de subir o servidor 2.
- Servidor 2 (esta entrega): `CI=1 pnpm web` no workspace, PIDs 47183 (`pnpm`), 47189 e 47200 (`expo start`,
  escutando). Derrubado com `kill` nos três no fim.
- No fim, `lsof -ti tcp:8081` saiu vazio e nenhum dos seis PIDs existia. Apaguei `/tmp/split-verify-planner`
  (o `verify-planner.sh` o recria quando preciso) e os logs e arquivos de PID em `/tmp`.
- Navegador: `agent-browser` 0.27.0, sessões isoladas `hrpg-px-t3` e `hrpg-px-t2`, comandos em sequência, as
  duas fechadas com `close`. Na `hrpg-px-t2`, um `find role radio` não achou o rádio de idioma; fechei a sessão,
  reabri e cliquei pelo ref do snapshot. O segundo boot dessa sessão também saiu limpo, em `user_version` 4.
- O aviso "Disconnected from Metro (1006)" no console da `hrpg-px-t3` é da troca de servidor, esperado.

## Estado alterado

Só os bancos OPFS das sessões `hrpg-px-t3` e `hrpg-px-t2` do `agent-browser`, que não são o navegador do
usuário. Ficou `language = pt-BR` nas duas e, na `hrpg-px-t3`, o `sqlite_sequence` dos testes; resposta, perfil,
programa, conclusões e check-in fictícios foram apagados. Nenhum dado de saúde real foi lido ou copiado.

No repositório, o único arquivo alterado por este teste é `src/engine/__tests__/progression.test.ts`, que não
está em `.context/split-rules-engine/SHARED.txt`. Os 16 arquivos compartilhados batem byte a byte com os
snapshots `progression-xp` (conferido com `cmp`), então nenhum snapshot precisou ser regravado.

## Lacunas

| Lacuna (origem) | Veredito |
|-----------------|----------|
| O avanço parar no fim da rampa e o recuo seguinte mexer na meta (review) | Fechada: 6 testes novos, conferidos contra 7 mutações. |
| Ramo `steps` de `rampLength` sem cobertura (este teste) | Fechada: o caso 8.000 → 10.000 e o caso no alvo entraram nos testes novos. |
| Fixtures `life-reset-run-1/2` (review, D48) | Fora de escopo: depende da P1. |
| Revisão sem quest ativa (achado 🟢 do `ReviewRepository`) | Fora de escopo até a F4 (decisão 3 do `review.md`). |
| Repositórios novos no `expo-sqlite` (este teste) | Fechada em parte: transação, `ON CONFLICT`, índices parciais, chaves e cascata foram conferidos no navegador pelo adapter do app; os repositórios em si só rodam contra o adapter em memória até a F3 e a F4 os importarem. No nativo, aberta até o roteiro P4. |

## Observação para a F3 e a F4

O mapper lê `plan_weeks.items` sem converter. Medido com um teste de sonda temporário (apagado depois): um item
sem `rampSteps`, revisado na semana 4 com 100%, sai de `reviewWeek` sem erro, com `rampSteps` e `goal` em
`NaN` (`null` no JSON). O plano assume (§3.6 e §3.8) que nenhuma linha de `plan_weeks` existe em aparelho,
porque só a F2 grava programa, e a F2 vem depois desta entrega. Se algum dia existir item gravado antes da
`0004`, vale tratar o campo ausente como 0 no mapper.
