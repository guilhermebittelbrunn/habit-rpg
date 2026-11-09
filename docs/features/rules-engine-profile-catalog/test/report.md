# Relatório de teste: rules-engine-profile-catalog

Subtarefa 1 de 3 do épico `rules-engine`. Teste feito em rodada autônoma do `/cycle`, sem perguntas ao
usuário, no workspace `santiago`. Branch atual: `guilhermebittelbrunn/cycle-command` (não protegida). Nada
foi commitado e o índice não foi tocado: continua só com o rename `specs/foundation.md ->
docs/features/foundation/spec.md` que veio da auditoria de backlog.

**Veredito: `done`.** Nenhum critério falha. 32 critérios ✅ e 1 🔒 (a `0002` no SQLite nativo do iPhone).
As duas lacunas abertas pela revisão (V2 e V3) foram fechadas com teste. A passada no navegador achou uma
falha intermitente de abertura do banco no web (`Invalid VFS state`), que vem da biblioteca e do caminho de
boot da F0, não desta entrega; está em "Achado fora do escopo".

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | `Test Files 12 passed (12)`, `Tests 194 passed (194)` |
| `pnpm check` (antes) | `Checked 88 files in 106ms. No fixes applied.` |
| `pnpm typecheck` (antes) | sem erro, saída 0 |
| `pnpm test` (final) | `Test Files 12 passed (12)`, `Tests 200 passed (200)` |
| `pnpm check` (final) | `Checked 88 files in 16ms. No fixes applied.` |
| `pnpm typecheck` (final) | sem erro, saída 0 |

Contagem final por arquivo (`pnpm exec vitest run --reporter=verbose`): `questionnaire.test.ts` 45,
`profile.test.ts` 75, `catalog.test.ts` 27, `migrations.test.ts` 8, `AnswersRepository.test.ts` 4,
`ProfileRepository.test.ts` 8, `engineKeys.test.ts` 6; os outros cinco arquivos não mudaram (32 testes). O
`node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído.

A suíte de 194 rodou depois da correção do revisor em `src/engine/questionnaire/visibility.ts`, então a
medição vale para o código atual. Os casos de referência `life-reset-run-1/2` não existem ainda: ficam para
a subtarefa 2 (D2 do plano, pendência P1).

### Testes criados (6)

| Arquivo | Teste | Lacuna |
|---------|-------|--------|
| `src/engine/__tests__/questionnaire.test.ts` | "A2 que não é lista (número) gera INVALID_ANSWERS em A2, não TypeError" e o mesmo para "texto com áreas separadas por vírgula" (`it.each`) | V2 |
| `src/engine/__tests__/questionnaire.test.ts` | "A2 em texto não mostra o bloco de uma área por coincidência de substring" | V2 |
| `src/data/__tests__/ProfileRepository.test.ts` | "grava cada pilar e atributo na própria coluna, sem trocar valores" | V3 |
| `src/engine/__tests__/catalog.test.ts` | "com todas as restrições e sem equipamento o catálogo filtrado ainda tem 27 quests" | catálogo filtrado vazio (guia §9) |
| `src/engine/__tests__/catalog.test.ts` | "com todas as restrições e todo equipamento o treino de força e Pedalar continuam liberados" | idem |

Nenhum teste existente foi removido, desativado ou afrouxado. O `catalog.test.ts` passou a importar
`EQUIPMENT` e `RESTRICTIONS` de `@/engine/questionnaire`.

Os testes novos foram conferidos contra mutação, com o arquivo de produção copiado antes e restaurado
depois (`cmp` sem diferença):

- Com `visibility.ts` voltando a ler `answers.A2 ?? []` sem `Array.isArray`, falham "A2 que não é lista
  (número)" e "A2 em texto não mostra o bloco…". O caso do texto passa pelo `deriveSignals` mesmo sem a
  correção, porque A2 vem primeiro em `QUESTIONS` e a validação recusa antes; o que o pega é o teste de
  visibilidade.
- Com `profileMapper.ts` trocando `pillar_body` e `pillar_mind` na escrita e na leitura, o teste antigo de
  ida e volta continua passando e o novo falha. Isso confirma a lacuna que a revisão apontou.

## Verificar no `/test`

| # | Veredito | O que foi medido |
|---|----------|------------------|
| V1 | Confirmado | 194 testes passando com a correção do revisor; `questionnaire.test.ts` 42 e `profile.test.ts` 75, como o handoff mediu. Com os testes novos, 200. |
| V2 | Confirmado | `deriveSignals(answersBuilder({ A2: 3 }))` e `A2: "health,mental"` lançam `EngineError` `INVALID_ANSWERS` com `{ question: "A2", reason: "missing" }`. Com A2 em texto, `visibleQuestions` não mostra B nem C e mostra V1. |
| V3 | Confirmado, lacuna fechada | Perfil com 12 valores distintos (pilares 11, 22, 33, 44, 55, 66, 77; atributos CON 41, FOC 42, DIS 43, STR 47, WIS 49): `SELECT * FROM profiles` traz cada número na sua coluna e `getLatest` devolve o mesmo perfil e o baseline `{ 3100, 2.5, 6.2 }`. A ordem atual de `PROFILE_COLUMNS` está certa. |
| T2 | Confirmado | Contexto novo do navegador (sessão isolada do `agent-browser`), 390 × 844: o app vai para `/today` com "Today", "Your quests for the day show up here after the questionnaire." e as abas Today, Insight e Profile. `navigator.language` é `en-US`, por isso abriu em inglês; depois de escolher Português e recarregar, "Hoje", "Suas quests do dia aparecem aqui depois do questionário." e as abas Hoje, Insight e Perfil. `agent-browser errors` vazio; no console, só o aviso do React DevTools. Banco: `user_version = 2`, tabelas `answers`, `profiles`, `settings`, índice `profiles_answers_id`. |
| T3 | Confirmado (banco v1 produzido por rebaixamento) | Ver "Como o banco v1 foi produzido". Com `user_version = 1`, só `settings` e `language = en`, um recarregamento abriu em `/today` em inglês, sem tela de erro, e o banco ficou com `user_version = 2`, `answers`, `profiles`, o índice e `settings` com `language = en`. |
| T4 | Confirmado | Em 375 × 667: Ajustes → English grava `language = en`; cinco `reload` seguidos abriram em `/today`, em inglês, com as mesmas três abas. Em 390 × 844, Português grava `pt-BR` e sobrevive ao recarregar. Houve uma falha de abertura ao navegar com `open`; não é desta entrega (ver "Achado fora do escopo"). |
| FK | Confirmado no web | Pelo console, na conexão do próprio app: `PRAGMA foreign_keys` = 1; `foreign_key_list(profiles)` = `answers_id → answers(id)`, `on_delete: CASCADE`. `INSERT` em `profiles` com `answers_id = 999` recusado ("Error finalizing statement"); a mesma linha com um id válido foi aceita; `DELETE` da resposta levou `profiles` de 1 para 0 linhas. O SQLite nativo do iPhone fica no roteiro manual. |

### Como o banco v1 foi produzido (T3)

O repro sugerido (subir o código da F0, trocar o idioma, voltar ao código novo) exigiria um segundo
checkout e um segundo `node_modules`. O banco do navegador foi rebaixado pela própria conexão do app:
`DROP TABLE profiles; DROP TABLE answers; PRAGMA user_version = 1;`, com `language = en` já salvo.

Esse banco é equivalente ao da F0 para o que importa aqui. `git diff HEAD` sai vazio para
`src/data/db.ts`, `openDatabase.ts`, `openAdapter.ts`, `expoSqliteAdapter.ts`, `migrations/0001_init.ts`,
`app/`, `src/features` e `src/state`, então o caminho de boot e a `0001` são os da F0. A única diferença
de estado é a tabela interna `sqlite_sequence`, que sobrou do teste de FK (o `DROP TABLE` apaga as linhas
dela das tabelas removidas); a `0002` cria tabelas `AUTOINCREMENT` com ou sem ela.

### Como o console chegou ao banco

O bundle de desenvolvimento do Metro expõe `__r`. Os ids dos módulos saíram do próprio bundle
(`src/data/openDatabase.ts` = 913, `src/data/migrations/index.ts` = 916), e `__r(913).openDatabase()`
devolve a conexão já aberta pelo boot (a promessa é memorizada), com o `PRAGMA foreign_keys` que o app
executou. `__r(916).MIGRATIONS` lista `1:init` e `2:answers_profiles`. Os ids valem só para aquele bundle.

## Achado fora do escopo: `Invalid VFS state` ao navegar no web

Não é defeito desta entrega e não bloqueia. Fica registrado porque afeta qualquer `/test` futuro no
navegador.

- **Repro:** `pnpm web`, uma única aba, app aberto em `/today`. Rodar `agent-browser open
  http://localhost:8081` (navegação na mesma aba) várias vezes.
- **Medido:** 2 de 6 navegações com `open` e 1 logo depois de trocar para English terminaram na tela
  "Couldn't open the app data." (`errors.DB_OPEN_FAILED`). "Try again" não recupera na mesma página. Pelo
  console, `openDatabase()` falha com causa `Error: Invalid VFS state`. Cinco `reload` seguidos não
  falharam, e o próximo carregamento depois da falha sempre abriu.
- **Causa provável (hipótese):** `node_modules/expo-sqlite/web/worker.ts:780-805`. Quando
  `AccessHandlePoolVFS.create` falha (o worker da página anterior ainda segura os arquivos do OPFS), o
  worker já guardou `_sqlite3` e fica com `_vfs` nulo. Toda tentativa seguinte no mesmo worker cai no
  `throw new Error('Invalid VFS state')`, e o retry do app reusa o mesmo worker.
- **Por que não é desta entrega:** a falha acontece dentro de `openDatabaseAsync`, antes de
  `runMigrations`, e nenhum arquivo desse caminho mudou. Num banco já na versão 2 o boot não roda migration
  nenhuma, o mesmo caminho da F0. A F0 já previa conflito de OPFS entre duas abas
  (`docs/features/foundation/analyze/plan.md`, item 3 das restrições do web); aqui acontece com uma aba só,
  na troca de documento.
- **No iPhone:** não se aplica. O nativo não usa OPFS.
- **Sugestão (hipótese, para a spec da F0 ou um ajuste em `src/data`):** no web, o "Tentar de novo" poderia
  recarregar a página em vez de reusar o worker, ou o adapter poderia fechar o banco no `pagehide`. Medir
  antes de adotar.

## Evidências

Screenshots em `docs/features/rules-engine-profile-catalog/test/e2e/` (descartados pelo `.gitignore`; o
texto abaixo é a evidência que fica):

| Arquivo | O que mostra |
|---------|--------------|
| `01-boot-limpo-390-en.png` | Primeiro boot, 390 × 844: "Today" e a frase de estado vazio, abas Today, Insight, Profile. |
| `02-hoje-390-ptbr.png` | Depois de Ajustes → Português e recarregar: "Hoje", abas Hoje, Insight, Perfil. |
| `03-hoje-375-ptbr.png` | A mesma tela em 375 × 667; `scrollWidth` 375. |
| `04-ajustes-375-en.png` | Ajustes depois de escolher English: rádio de English marcado (`checked=true`). |
| `05-erro-vfs-375-en.png` | A tela "Couldn't open the app data." do achado fora do escopo. |
| `06-boot-sobre-v1-390-en.png` | Boot sobre o banco v1: "Today" em inglês, sem tela de erro; `scrollWidth` 390. |

## Roteiro manual no iPhone (P2, critério 🔒)

1. Antes de atualizar: com a versão da F0 no Expo Go, abra o app, vá em Perfil → Ajustes e escolha
   English. Feche o app.
2. Na máquina, no workspace com esta entrega, rode `pnpm start` e abra o projeto no Expo Go do mesmo iPhone.
3. O app tem de abrir na aba Today, em inglês, sem a tela "Couldn't update the app data."
   (`errors.DB_MIGRATION_FAILED`) nem "Couldn't open the app data." (`errors.DB_OPEN_FAILED`).
4. Feche o Expo Go por completo e abra de novo: mesma tela, ainda em inglês.
5. Volte para Português nos Ajustes, para deixar o aparelho como estava.

Se aparecer a tela de erro, anote qual das duas mensagens apareceu e se "Tentar de novo" resolve. Não há
fluxo Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir | Situação |
|------|---------------|----------|
| pt-BR × en | Hoje e Ajustes depois do boot | Conferido no navegador nos dois idiomas. Os textos novos do motor não aparecem em tela; a paridade é do `engineKeys.test.ts` e do `parity.test.ts`. |
| iPhone SE × padrão | Hoje e Ajustes | Conferido em 375 × 667 e 390 × 844. |
| Primeiro uso × banco existente | Boot limpo (T2) × banco v1 (T3) | Conferido no web; no nativo, roteiro P2. |
| Com × sem dados de saúde | `buildProfile` com e sem baseline | Coberto em unit (R27). Sem tela. |
| Navegador × Expo Go | Migration `0002` no boot | Navegador conferido; Expo Go 🔒 (P2). |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` (PID 97545, filho `expo
  start` 97558 escutando na 8081). Metro em modo CI, sem recarga por arquivo.
- Navegador: sessão isolada `repc-test` do `agent-browser` 0.27.0, uma aba, comandos em sequência.
- No fim: `agent-browser close`, `kill 97545`; o filho saiu junto, e `lsof -ti tcp:8081` voltou vazio.
- `tsconfig.json` com o mesmo `shasum` de antes de subir; `expo-env.d.ts` não foi criado.

## Estado alterado

Só o banco OPFS da sessão `repc-test` do `agent-browser`, que não é o navegador do usuário. Ali ficaram
`language = en` e o `sqlite_sequence` do teste de FK; a resposta e o perfil de teste foram apagados pelo
próprio cascade. Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna (origem) | Veredito |
|-----------------|----------|
| `PROFILE` do `ProfileRepository.test.ts` com valores repetidos (review, V3) | Fechada: teste novo com 12 valores distintos e checagem coluna a coluna. O `PROFILE` antigo continua igual. |
| `A2` malformado vindo do banco (review, V2) | Fechada: três testes novos em `questionnaire.test.ts`, conferidos contra mutação. |
| `PRAGMA foreign_keys` no `expo-sqlite` (review, FK) | Fechada no web pelo console. No nativo, aberta até o roteiro P2 ou a F2. |
| Catálogo filtrado vazio (guia §9) | Fechada: com todas as restrições sobram 27 quests, e 29 com todo equipamento. |
| Fixtures `life-reset-run-1/2` (review) | Fora de escopo: subtarefa 2, depende da P1. |
| `getLatest` com JSON corrompido (review) | Fora de escopo: decisão do plano (§10.2); a F7 valida o import. |
| `openDatabase` no web com `Invalid VFS state` (este teste) | Aberta, fora do escopo desta entrega; ver "Achado fora do escopo". |
