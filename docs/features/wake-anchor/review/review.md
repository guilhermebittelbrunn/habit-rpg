# Revisão: wake-anchor

Escopo: o diff desta feature contra o snapshot `.context/snaps/02-wake-anchor`. Código revisado:
`src/engine/planner/anchors.ts`, `src/engine/__tests__/planner.test.ts` e `src/engine/__tests__/progression.test.ts`.
As renomeações e edições em `specs/` e os planos de `closed-days` e `companion` ficaram de fora.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v4` |
| Regex do repo | não bate (`BRANCH INVALIDA`) |
| Ação nesta rodada | nenhuma; a política do `/cycle` (§ 6) proíbe renomear ou criar branch |
| Nome proposto | `feat/companion-closed-days-wake-anchor` (bate com o regex; sem `project` porque a rodada toca `engine`, `app`, `i18n` e `docs`) |
| Base | `main` (`fac903a`) |
| Remoto | `origin` (GitHub) |

A troca de nome fica para o usuário decidir antes do primeiro commit (ver "Decisões em aberto").

## Achados

| Severidade | Onde | Problema | Ação |
|------------|------|----------|------|
| 🟡 | `src/engine/__tests__/planner.test.ts:700-708` | O teste "acordar no horário conta na carga de Acordar" (WA-T2) não discrimina WA-R2. Água e redes já ocupam as 2 vagas de Acordar antes do acordar, então o alongamento vai para o Café mesmo que o acordar preso não somasse na carga. Ele cai sem a regra WA-R1, mas não cai se só a contagem sumir. | Lacuna registrada abaixo, com a fixture que discrimina. Não editei: escrever teste é do `/test`. |
| 🟢 | `src/engine/__tests__/progression.test.ts:1103-1157` | WA-T8 e WA-T9 passam com ou sem a regra nova (o handoff mediu isso e o plano já os tratava como guarda). As quests mantidas entram no picker com a âncora gravada como `chosen`, então o `pinned` nunca é avaliado ali. | Nenhuma. Ficam como guarda do comportamento da revisão. |
| 🟢 | spec, corte mínimo, item 2 | A spec diz que a regra vale também na revisão semanal. No código ela fica inerte lá: `wake_on_time` está em `STEP_RESTRICTED_QUESTS` (`src/engine/constants.ts:217`), que exclui a quest da sugestão (`src/engine/progression/review.ts:189`) e da troca (`src/engine/planner/alternatives.ts:35`). | Divergência registrada, não é erro. O picker é o mesmo nos dois chamadores. |
| ✅ | `src/engine/planner/anchors.ts:32-38` | A ordem `chosen ?? pinned ?? ...` mantém a âncora escolhida pela pessoa acima da regra (WA-R3). O `pinned` só existe com Acordar marcada (WA-R4) e passa pelo mesmo `load.set`, então soma na carga (WA-R2). | Nenhuma. |
| ✅ | `src/engine/planner/anchors.ts:1` | O motor continua puro: só importa `../constants`, `../questionnaire/options` e `../types`. Sem número solto; a âncora vem de `quest.anchorDefault` do catálogo (`wake_up`, `src/engine/catalog/quests.ts:42`). | Nenhuma. |
| ✅ | `src/engine/planner/anchors.ts:32` | O comentário explica a regra de negócio (o gatilho da quest é o próprio despertar) e não cita plano nem etapa. | Nenhuma. |
| ✅ | regras WA-R1 a WA-R4 | Cada uma tem origem no `analyze/plan.md` § 4.1 (spec aprovada, passo 7 do `PRODUCT-SPEC.md` e regras 1 e 2 da `KNOWLEDGE-BASE.md`). | Nenhuma. |

Nada bloqueante. A skill `/code-review` (esforço baixo, nos três arquivos) não apontou problema.

## Correções aplicadas

Nenhuma no código. Fora dele:

- `docs/PENDING.md`: duas pendências novas desta feature na seção "Aberto" (WA-P1 e WA-P2 do plano).

## Raio de impacto

`createAnchorPicker` tem dois chamadores:

- `composePlan` (`src/engine/planner/compose.ts:29`, `:50`), usado no rascunho do plano, no resumo da jornada e na
  confirmação do onboarding (`src/features/onboarding/usePlanDraft.ts`, `useConfirmOnboarding.ts`,
  `src/engine/planner/journey.ts`). É aqui que a âncora do acordar muda nos planos novos.
- `applyReviewChoices` (`src/engine/progression/review.ts:365-388`). As quests mantidas passam a âncora gravada como
  `chosen`; a quest de acordar nunca entra como sugestão ou troca. Na prática, nada muda.

Não chamam o picker: `nextCycle` (`src/engine/progression/nextCycle.ts:72`, copia a âncora gravada) e `setQuestAnchor`
(`src/engine/planner/edit.ts:59-63`, grava a âncora escolhida, que depois vence como `chosen`). Nenhum tipo público,
tabela, chave de i18n ou componente mudou.

Efeito colateral já registrado no plano (`WA-Q3`): em planos com mais quests, a vaga que o acordar deixa de ocupar em
outra âncora pode ser usada por uma quest que antes transbordava.

## Verificar no `/test`

Afirmações do handoff que não confirmei lendo o código:

1. **Contagem dos testes (2313 no total, 355 nos dois arquivos) e as 5 falhas sem a regra.** Por leitura, WA-T1 e
   WA-T2 caem sem o `pinned` (o acordar iria para o Café). WA-T5 a WA-T7 dependem da seleção que o `buildPlan` monta
   com o builder padrão, e isso não dá para afirmar só lendo. Repro: `pnpm test`; para a prova de discriminação,
   tirar `pinned ??` de `anchors.ts:38` numa cópia e rodar `pnpm exec vitest run src/engine/__tests__/planner.test.ts`.
2. **A sugestão da revisão sair `plan_day` em WA-T8 e WA-T9.** A âncora decorre do picker e confere por leitura
   (`plan_day@lunch` com Acordar cheia; `plan_day@wake_up` com o Almoço cheio). Qual quest é sugerida depende da
   pontuação do `scoreQuest`. Repro: `pnpm exec vitest run src/engine/__tests__/progression.test.ts -t "acordar no horário em Acordar"`.
3. **Frase na tela (WA-C2).** Questionário com S2 = "Acordar mais cedo", S3 = 6h-7h, S11 = Acordar + Café da manhã:
   o plano e o `if-then` mostram "Depois de acordar, eu vou levantar às HH:MM." em pt-BR e "After I wake up, I will get
   up at HH:MM." em en. Repetir com S11 = Acordar + Almoço + Deitar.
4. **Edição de âncora (WA-C5).** "Mudar o momento" do acordar para Almoço e depois de volta para Acordar; nos dois
   casos a frase e o card seguem a escolha.
5. **Sem Acordar marcada (WA-C6).** S11 = Almoço + Jantar: o acordar fica num desses momentos, como antes.
6. **Cadeia de Acordar com 3 quests (WA-C9).** Depois do plano do item 3, o card de cadeia de Acordar na Hoje mostra
   água, redes e acordar sem corte, em 390 × 844 e 375 × 667, nos dois idiomas.
7. **Lembrete diário (WA-C7).** Só no iPhone (🔒), coberto pela pendência WA-P2.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| WA-R2 (o acordar preso soma na carga de Acordar) não tem teste que caia se a contagem sumir. Fixture que discrimina, no mesmo `describe("acordar no horário")`: S11 = Acordar + Café; seleção `water` (base), `wake_on_time` (sleep), `stretching`; esperado `["wake_up", "wake_up", "breakfast"]`. Se o acordar não contasse, o alongamento iria para `wake_up`. | aberta; recomendo que o `/test` troque a seleção do WA-T2 por essa (ou acrescente o caso) |
| Fixtures `life-reset-run-1/2` | fora de escopo; não existem no repo (pendência aberta, origem `rules-engine-profile-catalog`) |

## Decisões em aberto

- **Nome da branch.** `guilhermebittelbrunn/cycle-command-v4` não bate com o regex. Proposta:
  `feat/companion-closed-days-wake-anchor`, cobrindo as quatro features da rodada. Recomendação: renomear com
  `git branch -m feat/companion-closed-days-wake-anchor` antes do primeiro commit, se a branch não tiver sido
  publicada; se já estiver no remoto, criar a nova a partir dela.
- **WA-Q2 (texto do passo 7 no `PRODUCT-SPEC.md`).** Continua com o usuário, com o texto proposto no plano.
  Recomendação do plano: sim, no `/spec --sync`.
- **`specs/wake-anchor.md` está sem rastreio no git.** Ele é da auditoria do backlog, fora deste escopo; o
  orquestrador decide em qual commit de `specs/` ele entra.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | exit 0; Biome em 505 arquivos, nenhum erro |
| `pnpm typecheck` | exit 0; `tsc --noEmit` limpo |

Medidos nesta revisão, com o working tree contendo só o código desta feature em `src/`. A suíte Vitest não rodou aqui.

## Plano de commits

Na ordem:

1. `feat(engine): keep the wake quest on the wake-up anchor`
   - `src/engine/planner/anchors.ts`
   - `src/engine/__tests__/planner.test.ts`
   - `src/engine/__tests__/progression.test.ts`
2. `docs(docs): add wake-anchor manual follow-ups`
   - `docs/PENDING.md` (só os dois itens com origem `wake-anchor`; as outras features da rodada também mexem nesse
     arquivo, então o trecho entra por patch)
3. `docs(features): wake-anchor`
   - `docs/features/wake-anchor/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o `test/`
     que o `/test` gravar). Varredura por dado sensível feita no que existe hoje: nada encontrado.

O commit 1 passa nos gates sozinho: nenhuma outra camada depende da mudança.

Título de PR sugerido para esta feature: `feat(engine): keep the wake quest on the wake-up anchor`.

Commits realizados: _(preenchido pelo orquestrador)_
