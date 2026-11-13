# Revisão: progresso parcial em quests de quantidade

Rodada autônoma do `/cycle`, sem o usuário na tela. Nenhuma branch criada ou renomeada, nada commitado e o
índice ficou como estava (os 3 renames da auditoria). Escopo: o working tree inteiro, lido contra o
[`docs/review-checklist.md`](../../../review-checklist.md), o plano e o handoff desta feature.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v2` (não protegida, sem remoto, nenhum commit próprio) |
| Regex do padrão | **inválida** |
| Proposta | `feat/quantity-progress` (regex: OK). O diff da feature cobre `engine`, `data`, `ui`, `app` e `i18n`, então o `project` fica de fora |
| Base | `3f0689d` (`origin/main`). O `main` local está atrás, em `9795a2a` |
| Ação | nenhuma nesta rodada, por regra do `/cycle`. Como a branch não tem remoto nem commit de terceiro, basta `git branch -m feat/quantity-progress` antes do primeiro commit |

## Achados

Nada bloqueante.

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `src/engine/progression/amount.ts:69-70` e `src/features/today/useQuestActions.ts:220` — o check de uma
  água feita (rótulo "Desfazer a conclusão de Beber água") e o Desfazer da tela da quest passam por
  `removeAmount`. Quando a meta do dia caiu depois dos toques (energia baixa marcada com 1 L registrado, por
  exemplo), tirar um passo deixa o total ainda acima da meta. O motor devolve `set`, a quest continua feita e a
  tela só baixa o número; para desfazer a conclusão a pessoa precisa tocar várias vezes. É a decisão QP-D6 do
  plano, coberta pelo teste "com a quest feita e o total acima da meta, tirar um toque mantém a conclusão", mas
  o rótulo promete outra coisa. Mudar muda comportamento: virou RV-D1 em "Decisões em aberto".

### 🟢 Sugestão / nit

- `src/features/today/useQuestActions.ts:24` — o JSDoc de `kind: "amount"` dizia "só a quantidade mudou",
  mas o mesmo `kind` volta quando nada foi gravado (`unchanged`). **Corrigido.**
- `src/engine/progression/amount.ts:61-63` — com a meta reduzida no dia, o card pode mostrar "1,75 de 0,25 L"
  com a barra cheia e a quest em A fazer, sem XP, até o próximo "+". Também é QP-D6; fica registrado para o
  `/test` reconhecer o estado.
- `src/features/today/useQuestActions.ts:188-189` e `:88` — o toque que bate a meta lê o check-in duas vezes
  (em `changeAmount` e em `completeQuest`), e `listOn` traz o dia inteiro para achar uma quest. Custo de uma
  leitura local a mais; não mexi, para não refatorar fora da tarefa.
- `specs/BACKLOG.md:77` lista `quantity-progress` como `approved`, e `specs/quantity-progress.md` já está
  `in-progress`. Os três `specs/art-*.md` novos não aparecem no `BACKLOG.md`. É deriva da auditoria; o
  próximo `/spec --sync` resolve.
- QP-D8: a água concluída pelo resgate, pela folha de pular ou pelo Concluir da tela da quest fica
  "0 de 2 L · Feita" com a barra vazia. Já é a pergunta QP-Q1 do plano; não mexi.

### ✅ OK

- Motor puro: `amount.ts` só importa de `src/engine`, sem `Date.now()`, `new Date()` ou `Math.random()`.
  `today` chega por parâmetro.
- Origem: R1 a R9 têm seção do PRODUCT-SPEC, regra KB ou regra vigente no plano (4.1). O número novo
  (`AMOUNT_STEP_BY_QUEST`, `constants.ts:322`) é constante nomeada; a comparação usa `GOAL_ROUNDING_TOLERANCE`.
- Entrada inválida lança `INVALID_PROGRESS_INPUT` com `field` (`amount.ts:53-56`), sem `Error` com texto.
- Migration nova `0008_quest_amounts.ts`; nenhuma antiga editada (`git diff --stat src/data/migrations` só
  mostra o `index.ts`). Ela só cria tabela e índice, então não pede backup nem reversão.
- SQL só em `src/data`, com placeholders. `complete` e `undo` gravam a quantidade dentro da mesma transação
  (`CompletionRepository.ts:120` e `:158`), antes dos retornos antecipados, como o comentário explica.
- Backup: formato 8, `quest_amounts` em `BACKUP_TABLE_NAMES` e `BACKUP_TABLES`, passo `BACKUP_UPGRADES[7]`.
  Importar e apagar tudo limpam a tabela nova porque `BackupRepository.ts:46` percorre `BACKUP_TABLES`.
- i18n: 6 chaves novas em pt-BR e en com a mesma árvore; as traduções fazem sentido ("Somar 250 ml em Beber
  água" / "Add 250 ml to Drink water"). Nenhuma string solta nos componentes.
- Visual só por tokens (`space`, `colors`, `withOpacity` com as opacidades do check). Nenhum hex novo.
- Acessibilidade: os dois botões têm `accessibilityRole="button"` e rótulo traduzido; a barra sem rótulo some
  do leitor de tela (`ProgressBar.tsx:19-26`).
- Toque repetido: o trinco `savingRef` cobre as ações novas, e os botões ficam `disabled` com `isSaving`.
- Nenhum módulo nativo novo. Nenhum comentário cita o fluxo de agents.
- O corte mínimo de `specs/quantity-progress.md` (incremento fixo com barra, conclusão na meta com XP normal,
  desfazer o último incremento) está no código.
- Um achado do `/code-review` foi descartado: ele supunha que `undo` lia conclusões velhas do quadro, mas
  `run` recarrega o programa do banco dentro do trinco (`useQuestActions.ts:66`).

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/today/useQuestActions.ts` | JSDoc de `kind: "amount"` passa a dizer que ele também volta quando o toque não grava nada |
| `docs/PENDING.md` | item QP-P1 (abrir no Expo Go a versão com a `0008`) acrescentado no fim de "Aberto" |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `BoardQuest.amount` (`types.ts`) | `TodayQuestList.tsx`, `useQuestText.ts`; montado por `buildDayBoard`, que serve `useTodayQuests.ts:69` e `:73` e `insight/quest.ts:58` (tela da quest). Construtores literais só nos testes `questText.test.ts` e `questDetailText.test.ts` |
| `DayBoardInput.amounts?` | opcional; o quadro do Dia 1 antes do início não passa e recebe `[]` |
| `ProgressBar.accessibilityLabel` opcional | os 5 usos existentes continuam passando rótulo: `today.tsx:157`, `questions.tsx:96`, `result.tsx:80`, `LevelBar.tsx:43`, `CommitmentCard.tsx:48` |
| `QuestSaved` com `kind: "amount"` | `useCompletionFeedback.ts:50` e `useQuestDetailActions.ts:51` recarregam em todo `kind` que não é `complete` |
| `QuestActions.undo` (água delega a `removeAmount`) | check de Feitas (`TodayQuestList.tsx:73`) e Desfazer da tela da quest (`app/quest/[questId]/index.tsx:140`) |
| `TodayQuestListProps.actions` | `today.tsx:203` e `:239` passam o objeto inteiro |
| `CompletionRepository.complete/undo` com `amount?` | só `useQuestActions.ts:107` e `:164` |
| `BACKUP_TABLES` | `BackupRepository` (exportar, importar, apagar tudo) e os testes de deriva |

## Verificar no `/test`

Nada disto foi medido nesta etapa. Viewports 390 × 844 e 375 × 667, pt-BR e en, salvo indicação.

1. **F1, semana 1** — programa novo pelo questionário com Dia 1 = hoje. Esperado: "Versão mínima: 0 de
   0,25 L", um toque em "+250 ml" conclui, o "+XP" sobe e o card vai para Feitas com "0,25 de 0,25 L".
2. **F2 a F4, semana 4 (meta 2 L)** — programa recuado 22 dias com as revisões das semanas 1 a 3, como no
   `/test` da `quest-detail`. Sete toques chegam a "1,75 de 2 L" sem mudar o XP do topo; o oitavo conclui com
   o XP normal. O "−" aparece com total maior que 0 e some em 0. Em Feitas, o check volta a água para A fazer
   com "1,75 de 2 L" e o XP do topo cai o valor da conclusão.
3. **F5, sequência por âncora no iPhone SE** — água e outra quest na mesma âncora (padrão `wake_up`), 375 ×
   667. Medir se miniatura, nome, "−" e "+250 ml" cabem na linha sem cortar nem quebrar o rótulo.
4. **F6 e F7** — Dia 1 escolhido para amanhã no resumo da jornada: card da água com barra e total, sem botões.
   Pelo seletor de dia: ontem aceita somar, anteontem só mostra.
5. **F8, dia difícil** — check-in de energia baixa na semana 4: a linha vira "Versão mínima: 0 de 0,25 L",
   um toque conclui e o card mostra "Feita na versão mínima".
6. **F9, toque repetido** — tocar "+250 ml" várias vezes rápido: cada toque aceito soma 0,25 L uma vez, o
   spinner aparece no botão tocado (e no "−" quando é ele) e nenhum toque grava durante outro.
7. **F10, backup** — com 0,75 L registrado: Ajustes → exportar, apagar tudo, importar; o total volta igual.
8. **F11, tela da quest** — abrir a água concluída por toques e tocar Desfazer: volta para A fazer com 0,25 L
   a menos.
9. **RV-D1, meta que cai depois dos toques** — semana 4, registrar 1 L, marcar energia baixa. Esperado pelo
   código: "1 de 0,25 L", barra cheia, quest em A fazer; o próximo "+" conclui. Depois, tocar o check em
   Feitas uma vez: a quest continua feita e o total cai para 1 L. Anotar o que aparece, para a decisão RV-D1.
10. **QP-D8** — semana 1, deixar a água sem toque até o aviso de resgate e tocar "Fazer a versão mínima
    agora": o card fica "0 de 0,25 L · Feita" com a barra vazia.
11. **Leitor de tela (web, árvore de acessibilidade)** — a barra do card da água não aparece; os botões
    anunciam "Somar 250 ml em Beber água" e "Tirar 250 ml de Beber água" (en: "Add 250 ml to Drink water",
    "Remove 250 ml from Drink water").
12. **Formatação dos números** — em pt-BR "1,75 de 2 L" e em en "1.75 of 2 L"; o botão "+250 ml" igual nos
    dois idiomas.
13. **Posição dos controles** — no lugar do check, embaixo à direita, sem cobrir o selo de streak. O artboard
    `TodayStates` põe o "+250 ML" no canto de cima; a escolha segue o plano (5.3).

Só no iPhone (🔒): a `0008` no SQLite nativo e o total depois de fechar o app (QP-P1 em `docs/PENDING.md`).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `undo` da água delegando a `removeAmount` (QP-D7) não tem teste unitário; vive num hook | fora de escopo: telas e hooks não têm teste unitário na v1. Coberto pelo item 8 do `/test` |
| Casos de referência `life-reset-run-1/2` | fora de escopo: as fixtures ainda não existem (`docs/PENDING.md`), e a tarefa não muda plano, meta nem XP por conclusão |
| Regras R1 a R9 e QP-D6 | fechada: cada uma tem teste nomeado em `amount.test.ts`; o quadro tem 6 testes em `dayBoard.test.ts` |

Não rodei a suíte (é do `analista-qa`). O handoff relata 1455 testes passando; a contagem é hipótese até o
`/test` medir.

## Decisões em aberto

- **RV-D1. O check de uma água feita deve sempre desfazer a conclusão?** Hoje (QP-D6) ele tira um passo e só
  desfaz quando o total cai abaixo da meta. Isso só diverge do esperado quando a meta caiu depois dos toques.
  Recomendação: em `planAmountChange`, `remove` com a quest feita devolve sempre `undo` com
  `max(0, current - step)`. A quest volta para A fazer com o total acima da meta, estado que QP-D6 já admite, e
  o próximo "+" conclui de novo. Exige trocar o teste "com a quest feita e o total acima da meta, tirar um toque
  mantém a conclusão". Não apliquei porque muda comportamento decidido no plano.
- **Branch.** Renomear para `feat/quantity-progress` com `git branch -m` antes do primeiro commit.
- **`docs/PENDING.md` mistura dois assuntos.** O primeiro trecho do diff é da fila de artes (auditoria de
  artes) e o último é o QP-P1 desta feature. Recomendação: `git add -p docs/PENDING.md`, mandando o trecho das
  artes para o commit das artes e o QP-P1 para o commit de docs da feature. Se não quiser dividir, o arquivo
  inteiro vai no commit das artes.
- **Onde entram os 3 renames do índice.** No commit `docs(specs)` da auditoria, junto com as edições dos
  próprios `spec.md` movidos. O assunto é o backlog (tirar specs entregues de `specs/`), o rename precisa ficar
  inteiro num commit para o `git log --follow` achar a história, e o escopo `features` fica reservado aos
  artefatos da feature que está sendo commitada.

Seguem valendo as perguntas QP-Q1 a QP-Q6 do plano, com a opção adotada implementada.

## Gates

Medidos nesta rodada, depois das correções:

| Gate | Resultado |
|------|-----------|
| `pnpm check` | exit 0. "Checked 426 files … No fixes applied. Found 1 info." O info é de `src/engine/questionnaire/upgrade.ts`, fora desta tarefa |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | não rodado (é do `/test`) |

## Plano de commits

Antes do primeiro commit: `git branch -m feat/quantity-progress`. O índice **não** está vazio: tem os 3 renames
da auditoria. Para começar pelo motor, tire-os do índice sem perder nada (`git restore --staged
specs/journey-summary.md specs/onboarding-language-toggle.md specs/questionnaire-v2.md
docs/features/journey-summary/spec.md docs/features/onboarding-language-toggle/spec.md
docs/features/questionnaire-v2/spec.md`) e confira `git diff --cached --stat` vazio. Eles voltam no commit 9,
com `git add -A` nos seis caminhos (o Git detecta o rename de novo). Depois de cada commit, compare
`git show --stat --oneline HEAD` com a lista.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `feat(engine): add partial water amounts with completion at the day's goal` | `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/errors.ts`, `src/engine/progression/amount.ts`, `src/engine/progression/board.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/amount.test.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 2 | `feat(data): store partial quest amounts with migration 0008` | `src/data/migrations/0008_quest_amounts.ts`, `src/data/migrations/index.ts`, `src/data/mappers/amountMapper.ts`, `src/data/repositories/AmountRepository.ts`, `src/data/repositories/CompletionRepository.ts`, `src/data/__tests__/AmountRepository.test.ts`, `src/data/__tests__/CompletionRepository.test.ts`, `src/data/__tests__/migrations.test.ts` |
| 3 | `feat(data): carry quest amounts in the backup format 8` | `src/data/backup/schema.ts`, `src/data/backup/upgrade.ts`, `src/data/__tests__/backupFormat.test.ts`, `src/data/__tests__/BackupRepository.test.ts`, `src/data/__tests__/backupFixtures.ts` |
| 4 | `feat(ui): add amount bar and add and remove controls to quest cards` | `src/ui/icons/QuestIcons.tsx`, `src/ui/components/ProgressBar.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/ChainCard.tsx` |
| 5 | `feat(app): add and remove water in steps from the today card` | `src/features/today/useQuestActions.ts`, `src/features/today/useTodayQuests.ts`, `src/features/today/useQuestText.ts`, `src/features/today/TodayQuestList.tsx`, `src/features/today/__tests__/questText.test.ts`, `src/features/quest/useQuestDetail.ts`, `src/features/quest/__tests__/questDetailText.test.ts` |
| 6 | `feat(i18n): add water amount texts in pt-BR and en` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 7 | `docs(claude): list the quest amount controls` | `AGENTS.md` |
| 8 | `docs(docs): describe the water amount controls and their manual check` | `docs/SCREENS.md`, `docs/PENDING.md` (só o trecho do QP-P1, via `git add -p`) |
| 9 | `docs(specs): reconcile the backlog and move delivered specs to their features` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/engine-baseline-frequency.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/quantity-progress.md`, `specs/rules-engine.md`, `specs/screen-time-blocker.md`, renames `specs/journey-summary.md` → `docs/features/journey-summary/spec.md`, `specs/onboarding-language-toggle.md` → `docs/features/onboarding-language-toggle/spec.md`, `specs/questionnaire-v2.md` → `docs/features/questionnaire-v2/spec.md` (com as edições do working tree) |
| 10 | `docs(specs): add the art specs for today states, character identity and milestones` | `specs/art-today-states.md`, `specs/art-character-identity.md`, `specs/art-milestones.md` |
| 11 | `docs(docs): add the extra art scenes and the RPG art queue` | `docs/design/README.md`, `docs/design/art-prompts.md`, `docs/design/scenes/onboarding/welcome.webp`, `docs/design/scenes/extras/` (28 `.webp`), `docs/PENDING.md` (o trecho restante, das artes) |
| 12 | `docs(features): quantity-progress` | `docs/features/quantity-progress/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`; o `test/` entra se o `/test` rodar antes) |

O commit 12 foi varrido: nenhum token, senha ou dado de saúde real; os valores de água são fictícios.

Título de PR sugerido: `feat(app): log water in 250 ml steps with a progress bar on the today card`.
Remoto `origin` existe; o push só depois de todos os commits, com o "sim" do usuário.

Commits realizados: (preenchido pelo orquestrador)
