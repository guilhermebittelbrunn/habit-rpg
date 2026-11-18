# Revisão: closed-days

Escopo: o diff desta feature contra o snapshot `.context/snaps/03-closed-days` (22 arquivos em `src/engine`,
`src/features`, `app/`, `src/i18n`, `docs/SCREENS.md` e `docs/features/closed-days/`). Ficaram de fora a
`wake-anchor`, as renomeações e edições em `specs/` e os planos de `findings-sweep` e `companion`.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v4` |
| Regex do repo | não bate (`BRANCH INVALIDA`) |
| Ação nesta rodada | nenhuma; a política do `/cycle` (§ 6) proíbe renomear ou criar branch |
| Nome proposto | `feat/companion-closed-days-wake-anchor`, o mesmo da revisão da `wake-anchor`. Bate com o regex e não leva `project` porque a rodada toca `engine`, `app`, `i18n` e `docs` |
| Base | `main` (`fac903a`) |
| Remoto | `origin` (GitHub) |

## Achados

| Severidade | Onde | Problema | Ação |
|------------|------|----------|------|
| 🟡 | `src/engine/xp/xp.ts:48-53` com `src/engine/progression/access.ts:76-79` | A quest removida ou pausada continua agendada no último dia da semana revisada (`isQuestLiveOn` vai até o `statusSince`), e o `isFullDay` exige todas as agendadas feitas. Se ela não foi concluída até a revisão, o Dia 35 não chega mais ao dia completo (bônus `full_day` e celebração), mesmo que a pessoa conclua todas as outras em "ontem". Antes desta entrega dava para concluir a removida e fechar o dia. A spec não fala disso. | Sem mudança no código: tirar a quest da conta do dia completo mexeria no XP já gravado, o que a spec proíbe. Registrado em "Decisões em aberto" (CD-Q5). |
| 🟢 | `src/i18n/pt-BR.ts:453`, `src/i18n/en.ts:455` | `metClosed` diz que "o dia fechou sem conclusão". Na quest fechada pela revisão, vista em ontem, o dia continua aberto para as outras quests; a frase é exata só para a quest. | Nenhuma. É a decisão CD-D6 do plano, com o texto recomendado pela spec. |
| 🟢 | `app/quest/[questId]/index.tsx:247` | Na quest fechada em ontem, a tela fica sem rodapé e sem nenhuma frase que explique o motivo. | Nenhuma. Está fora do corte (CD-D5, pergunta CD-Q2). |
| 🟢 | `src/features/today/TodayQuestList.tsx:50`, `app/quest/[questId]/index.tsx:123` | `editable && quest.editable` repete o dia, que o `BoardQuest.editable` já inclui. | Nenhuma. É a decisão CD-D9, e o `editable` do dia ainda decide a linha `readOnly`. |
| ✅ | `src/engine/progression/access.ts:59-79` | Motor puro: sem relógio, sem I/O. `requireEditableQuest` checa o dia antes da quest, então anteontem continua com `field: "date"`. O import de `programQuestOf` em `./day` não cria ciclo (`day.ts` não importa `access.ts`). | Nenhuma. |
| ✅ | `src/engine/constants.ts:416` | A lista de status fica numa constante nomeada (`REVIEW_CLOSED_STATUSES`). A regra tem origem no plano § 4.1 (spec aprovada, decisão do usuário de 2026-11-17, `PRODUCT-SPEC.md` § Revisão no fim de cada semana). CD-R4 está marcada como provisória. | Nenhuma. |
| ✅ | `src/data/repositories/ReviewRepository.ts:24-25`, `src/engine/progression/review.ts:330-335` | A premissa da regra confere: o único `UPDATE` de status fora dos testes é o do `save` da revisão, e o `claim` recusa trazer de volta uma quest que já está no programa. `paused` e `removed` são definitivos, então derivar a regra do `status` não fecha nada por engano. | Nenhuma. |
| ✅ | `src/engine/progression/board.ts:85` | `editable` só lê o `status`; `status`, `status_since`, conclusões, XP, streak e sombra não mudam. O resgate só existe em `access === "today"` (`board.ts:99`), e a quest fechada não é agendada hoje. | Nenhuma. |
| ✅ | `src/features/today/TodayQuestList.tsx:53`, `:99`, `:132`, `:142` | Sem check, sem botões de quantidade e sem toque longo na quest fechada. A dica de acessibilidade do card cai para `today.quest.openHint`, porque `questOpen` decide pela existência do toque longo. O card continua abrindo a quest. | Nenhuma. |
| ✅ | comentários novos | Explicam regra de negócio e não citam plano, etapa nem ID. | Nenhuma. |

Nada bloqueante. A skill `/code-review` (esforço baixo, nos 10 arquivos de código) não apontou problema. A dúvida
que ela levantou sobre `planAmountChange` não procede: `programQuestOf` lança o mesmo `INVALID_PROGRESS_INPUT`
(`quest`) para quest desconhecida (`src/engine/progression/day.ts:51-55`).

## Correções aplicadas

Nenhuma. `docs/PENDING.md` também não mudou: a feature não deixa pendência manual.

## Raio de impacto

- `BoardQuest.editable` (campo novo e obrigatório). O único produtor é `buildDayBoard` (`board.ts:69`), que também
  alimenta `QuestDetail.day`. Os consumidores são `TodayQuestList`, `app/(tabs)/today.tsx` (folha de pular) e
  `app/quest/[questId]/index.tsx`. Quem monta `BoardQuest` à mão são três builders de teste de feature
  (`questText.test.ts`, `questDetailText.test.ts`, `foundationNotice.test.ts`), todos com `editable: true`.
- `planUndo` passou a lançar `INVALID_PROGRESS_INPUT` (`quest`) quando a quest não está em `quests`. Só um chamador
  em produção: `undoQuest` em `src/features/today/useQuestActions.ts:163`, usado por desfazer, tirar quantidade e
  registrar sessão. O `quests` vem de `loadProgramState` → `ProgramRepository.getQuestStates`
  (`ProgramRepository.ts:159-166`), que lista as quests do programa em qualquer status. Uma conclusão sempre tem a
  quest dela na lista. Mesmo antes, `rebuildDayBonuses` já chamava `programQuestOf` para cada item da semana, então
  o caso novo só aparece com uma quest que não está nem nos itens nem na lista. Não há chamador assim.
- `planCompletion`, `planAmountChange`, `planSessionLog`: o mesmo guarda. Os chamadores são só os de
  `useQuestActions`. Nada no app conclui quest sozinho: não existe caminho do Apple Health que grave conclusão.
- `isClosedByReview`, `requireEditableQuest` e `QuestEditInput` foram exportados por `progression/index.ts`. Fora do
  motor, só `useQuestActions` usa (`skip` e `unskip`).
- `quest.session.metClosed`: chave nova, usada só em `SessionLogCard.tsx:48`.
- Dados gravados: nenhuma migration, nenhuma escrita nova. Histórico, taxa da semana, XP, streak e sombra continuam
  sendo calculados dos mesmos registros.

## Verificar no `/test`

Afirmações do handoff que não confirmei lendo o código:

1. **Contagens e mutação.** "2331 testes passando", "17 testes novos" e a tabela de mutação (10, 5 e 4 falhas). Por
   leitura, os testes de CD-R1 e CD-R2 dependem da regra e os de CD-R3 e CD-R5 não. Repro: `pnpm test`; depois
   `REVIEW_CLOSED_STATUSES = []` numa cópia e `pnpm exec vitest run src/engine/__tests__/closedDays.test.ts`.
2. **F1, repro do O3.** Semente E do plano § 8: salvar a revisão da semana 5 removendo Sem cigarro e pausando a
   esteira, depois ir para ontem. Esperado: as duas em "A fazer", sem check e sem folha de pular no toque longo;
   Água em "Feitas" com "Desfazer"; a quarta quest com "Concluir".
3. **Água removida em ontem.** Só a barra, sem + e −.
4. **F2.** Tela da quest fechada em ontem: sem rodapé, sem "Só dá para mudar hoje e ontem.", e o link do histórico
   funciona.
5. **F3 e F4.** A esteira pausada em ontem e a esteira ativa em anteontem, com registro na meta e sem conclusão,
   mostram `metClosed` sem botão de registro. Em anteontem aparece também a linha `readOnly`.
6. **F5.** Com a revisão adiada, ontem fica como antes: "Concluir" em Sem cigarro e, na esteira, `metTodo` com
   "Editar registro".
7. **F6.** Semente F: Sem cigarro em "Feitas" sem "Desfazer", e a taxa da semana 5 no histórico igual antes e
   depois de salvar.
8. **Dia completo em ontem (CD-Q5).** Semente E, depois da F1: concluir todas as quests de ontem que ainda aceitam
   conclusão. Esperado pelo código atual: o Dia 35 não vira dia completo, sem bônus `full_day` e sem a celebração.
   Anotar o resultado para a decisão.
9. **Erro de corrida.** Revisão salva com a Hoje aberta: tocar "Concluir" na quest removida mostra
   `errors.INVALID_PROGRESS_INPUT` e não grava nada.
10. **Texto e tamanho.** `metClosed` em pt-BR a 375 × 667 sem corte; F1, F3 e F4 nos dois idiomas.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Um teste do motor para o dia completo em ontem depois da revisão (achado 🟡) | aberta; depende da decisão CD-Q5. Se a regra atual ficar, vale um teste "dia com quest removida e não feita não fecha" em `closedDays.test.ts` |
| `planUndo` com quest fora de `quests` | fora de escopo; não há chamador que produza o caso |
| Telas (`TodayQuestList`, `SessionLogCard`, detalhe) | fora de escopo do Vitest na v1; cobertas pelos itens 2 a 10 acima |
| Fixtures `life-reset-run-1/2` | fora de escopo; não existem no repo e a regra não muda plano, XP nem atributos |

Os testes novos seguem a convenção do repo (nome começando pela regra, como `WA-R9`), têm `import` explícito do
`vitest` e ficam em `src/engine/__tests__/`.

## Decisões em aberto

- **Nome da branch.** O mesmo da revisão da `wake-anchor`: renomear para `feat/companion-closed-days-wake-anchor`
  antes do primeiro commit.
- **CD-Q5 (nova): dia completo no último dia da semana revisada.** A quest removida e não feita impede o Dia 35 de
  virar dia completo depois da revisão. Recomendação: aceitar. A pessoa tirou a quest sem tê-la feito, o dia já não
  estava completo quando a revisão abriu, e qualquer saída mexe no XP gravado ou reabre a quest. Se incomodar, o
  caminho é a pergunta de fechar o dia inteiro, que a spec deixou para outra conversa.
- **CD-Q1 a CD-Q4** seguem como no plano: graduada editável no Dia 35 (provisória), frase na tela da quest fechada,
  `quest.session.empty` em dia fechado e o parágrafo proposto para o `PRODUCT-SPEC.md`.
- **`specs/closed-days.md` não está no git.** Ele vem da auditoria do backlog. O orquestrador decide em qual commit
  de `specs/` ele entra.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | exit 0; Biome em 506 arquivos, nenhum erro |
| `pnpm typecheck` | exit 0; `tsc --noEmit` limpo |

Medidos nesta revisão, com o working tree contendo `wake-anchor` e `closed-days`. A suíte Vitest não rodou aqui.

## Plano de commits

Na ordem, depois dos commits da `wake-anchor`. Os arquivos de `src/` desta feature não têm outra mudança desde o
`main`. Algumas features seguintes da rodada vão mexer nos mesmos arquivos (a `companion` em `constants.ts`,
`types.ts`, `docs/SCREENS.md` e i18n; a `findings-sweep` em i18n). Nesses arquivos o commit entra por patch, só com
os trechos listados.

1. `feat(engine): close quests a saved review took out of the plan`
   - `src/engine/constants.ts` (por patch: o `type QuestStatus` no import e `REVIEW_CLOSED_STATUSES`)
   - `src/engine/types.ts` (por patch: o campo `editable` em `BoardQuest`)
   - `src/engine/progression/access.ts`
   - `src/engine/progression/board.ts`
   - `src/engine/progression/amount.ts`
   - `src/engine/progression/session.ts`
   - `src/engine/progression/index.ts`
   - `src/engine/xp/edit.ts`
   - `src/engine/__tests__/closedDays.test.ts`
   - `src/features/today/__tests__/questText.test.ts`
   - `src/features/today/__tests__/foundationNotice.test.ts`
   - `src/features/quest/__tests__/questDetailText.test.ts`

   Os três testes de feature vão aqui porque o campo novo obrigatório em `BoardQuest` quebra o `typecheck` deles.
   A mudança neles é uma linha (`editable: true`) no builder. Sem eles o commit fica vermelho (cycle-policy § 6).
2. `feat(i18n): add the closed-day text of the session card`
   - `src/i18n/pt-BR.ts` e `src/i18n/en.ts` (por patch: só a linha `metClosed` em `quest.session`)

   Entra antes do app porque as chaves do `t()` são tipadas.
3. `feat(app): hide actions of quests closed by the review`
   - `src/features/today/TodayQuestList.tsx`
   - `src/features/today/useQuestActions.ts`
   - `src/features/quest/SessionLogCard.tsx`
   - `app/(tabs)/today.tsx`
   - `app/quest/[questId]/index.tsx`
4. `docs(docs): note quests closed by the review in the screen inventory`
   - `docs/SCREENS.md` (por patch: só as linhas `QuestDetail` e `PastDay`)
5. `docs(features): closed-days`
   - `docs/features/closed-days/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o
     `test/` que o `/test` gravar). Varredura por dado sensível feita no que existe hoje: só sementes fictícias,
     nada encontrado.

`docs/PENDING.md` não entra: esta feature não acrescentou item. Os itens que estão lá são da `wake-anchor`.

Cada commit passa nos gates sozinho: o 1 mantém `requireEditableDay` exportado, que o app ainda usa até o commit 3.

Título de PR sugerido para esta feature: `feat(app): close quests a saved review took out of the plan`.

Commits realizados: _(preenchido pelo orquestrador)_
