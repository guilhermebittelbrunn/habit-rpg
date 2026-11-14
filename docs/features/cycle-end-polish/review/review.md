# Revisão: cycle-end-polish

Revisão feita em rodada autônoma do `/cycle`, sem perguntas ao usuário. Escopo: o diff do working tree contra
`origin/main` (`839285a`), o `analyze/plan.md` e o `develop/handoff.md`.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v2` (placeholder do Conductor, nenhum commit próprio, base `839285a`) |
| Regex | a atual **não** bate com `<project>/<type>/<title>` |
| Proposta | `fix/cycle-end-polish` (o diff toca `engine`, `app` e `i18n`, então o `project` fica de fora) |
| Regex da proposta | OK |
| Criada? | Não. O `/cycle` não cria branch; o comando fica para quando o usuário aprovar: `git switch -c fix/cycle-end-polish` (leva o working tree e o índice junto) |

## Revisão: cycle-end-polish

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `docs/PENDING.md:500` a `:512`: a pendência CEP-P1 não estava no arquivo (o handoff deixou para esta etapa, como
  manda a §10.7 do plano). Corrigido aqui: a frase entrou no item "Conferir no iPhone o começo do ciclo seguinte com o
  relógio real" (NC-P2), com o que fazer, o porquê, o que acontece sem ela e como conferir. As edições da auditoria no
  mesmo arquivo (linhas 17 e 35 a 37) ficaram como estavam.
- Índice não vazio: `git diff --cached --stat` mostra o rename `specs/milestones.md` → `docs/features/milestones/spec.md`,
  preparado pela auditoria do backlog. Ele pertence ao commit 6 (`docs(specs)`). Se o índice ficar como está, o
  primeiro `git commit` leva o rename junto com o motor. Ver "Plano de commits".

### 🟢 Sugestão / nit

- `src/engine/progression/rescue.ts:29`: `rescueStartsOn` não olha `quest.status` nem valida a entrada. Com a saída de
  `rescueQuests`, o filtro de status vive só em quem chama: `scheduledOn`/`isQuestLiveOn` no quadro e o
  `quest.status !== "active"` de `schedule.ts:83`. É a CEP-D7 do plano. Pôr o filtro dentro da função mudaria o quadro
  de dias passados (uma quest pausada depois daquele dia ainda aparece nele), então fica como está.
- `src/engine/__tests__/dayBoard.test.ts:345`: o caso "quest pausada não entra no resgate" passa porque a quest
  pausada nem entra no quadro. Prova o comportamento que o usuário vê, que é o que importa; o filtro que o caso antigo
  exercitava saiu junto com `rescueQuests`.
- `src/engine/__tests__/progression.test.ts:1129`: o caso "sem revisão, a semana seguinte repete os dias e as faltas
  continuam contando" olha duas faltas que caem as duas na semana 2 (`2026-11-16` e `2026-11-19`). O caso antigo também
  olhava essas duas datas, então a força é a mesma. Um caso com uma falta na semana 1 e outra na semana 2 (só o dia 0
  feito, `dateIn(2, 3)`, esperado `true`) provaria a virada de semana. Lacuna registrada abaixo.
- `specs/rules-engine.md:128` e `specs/BACKLOG.md:240`: a nota da auditoria diz que `rescueQuests` continua no código.
  É uma foto datada de `839285a` e estava certa quando foi escrita; esta feature a torna velha. Quem fecha é o
  `/spec --sync` do fim do ciclo, que reconcilia o backlog depois do `/test`. Não mexi.

### ✅ OK

- Motor: só remoção. `rescue.ts` perdeu `RescueInput`, `rescueQuests` e os imports que só elas usavam
  (`validateProgramState`, `validateLocalDate`); `index.ts:60` exporta `questOccurrences` e `rescueStartsOn`. Nenhuma
  regra, constante ou relógio novo. `rg "rescueQuests|RescueInput" src app` não acha nada.
- Casos de resgate remapeados conferidos por leitura, data a data, com `PUSH_UPS_WEEK.days = [0, 3]` e início
  `2026-11-09`: os cinco de "resgate (R116)" dão o esperado com `rescueStartsOn` (por exemplo, "sem revisão" em
  `2026-11-20`: faltas em `11-16` e `11-19`, a anterior `11-12` feita, `true`). O caso R131 continua lançando
  `INVALID_PROGRESS_INPUT` com `field: "date"`, porque `questsForDay` chama o mesmo `validateProgramState`
  (`day.ts:92`) que `rescueQuests` chamava. Não duplica o caso "recusa a data 2026-02-30" do mesmo bloco: lá a data é
  inválida, aqui o início do programa.
- `useMilestoneText.ts:79`: `forming || count === 0` leva zero formados ao `body` (forma `_zero`), e o `bodyNoneForming`
  só recebe `count >= 1`, onde `_one` e `_other` bastam nos dois idiomas.
- `CycleEndView.tsx:57`: `canCarry` vem de `summary.inProgress`, que é `continuingQuests` (`nextCycle.ts:20`): quests
  ativas com item na última semana. Pausadas e removidas saíram do plano por escolha e não seguem. O corpo novo
  ("estes chegaram lá") fala só dos formados, então continua verdadeiro com uma quest pausada no fim do ciclo. O
  `/code-review` levantou esse caso; não procede.
- `foundationNotice.ts:9`: olha `todo`, `done` e `skipped` (CEP-D3); quadro vazio fica com o corpo de hoje (CEP-D4).
  `minimalPhase` é `false` também para quest sem versão mínima no catálogo e para meta de sono (`day.ts:82`). Num Dia 1
  de primeiro ciclo só com essas quests o corpo novo aparece, e o texto continua verdadeiro ("quando ela existe").
- `today.tsx:199`: a condição de visibilidade é a mesma de antes; `foundationBody(board)` só roda com
  `boardIsSelected`, então o quadro é o do dia escolhido.
- `TodayNotices.tsx:92`: título, rótulo e miniatura iguais; só o corpo muda. A prop passou de `boolean` para
  `FoundationBody | null`, e `today.tsx` é o único consumidor de `TodayNotices`.
- i18n: as 3 chaves novas existem em pt-BR e en com a mesma interpolação (`{{weeks}}`, `{{count}}`); `en.ts` é tipado
  como `Dictionary`, e o typecheck passou. Li os dois idiomas: a tradução bate com o pt-BR. O texto novo do aviso
  convive com o aviso do dia difícil: os dois dizem que a mínima conta com energia baixa, sem se contradizer.
- Comentários: dois JSDoc novos (`useMilestoneText.ts:24`, `foundationNotice.ts:5`) explicam a regra e não citam o
  fluxo de agents.
- Testes de feature em `src/features/**/__tests__/`, dentro do `include` do `vitest.config.ts`, com o padrão de
  `questText.test.ts`.
- Sem migration, sem dependência, sem módulo nativo. Expo Go continua valendo.

### 👁 Verificar no `/test`

Nada abaixo foi medido nesta etapa. O ambiente é o da §8 do plano: `CI=1 pnpm exec expo start --web --port <livre>`,
init script que aplica o `hrpgClockOffsetMs` do `localStorage` ao `Date`, banco alterado pelo console com o
`openDatabase` achado em `__r.getModules()`, troca de dia por `localStorage` + `reload`. Viewports 390 × 844 e
375 × 667, pt-BR e en.

- **Suíte.** O handoff diz `pnpm gates` com 83 arquivos e 1900 testes (antes 81 e 1889), e as contagens por bloco:
  "resgate (R116)" 5, "R131" 7, "R209" 9, "recomeça o resgate" 3, `src/i18n` 66, `foundationNotice.test.ts` 6,
  `milestoneText.test.ts` 5. Repro: `pnpm test` e os `pnpm exec vitest run <arquivo> -t "<bloco>"` do handoff.
- **CEP-T1 a T3, `CycleEnd` sem quest em formação.** Repro: Dia 67 com a revisão da semana 10 feita (receita do NC-T1);
  pelo console, `UPDATE quests_state SET status = 'graduated', status_since = '<dia do programa>'` em 1 quest (T1) ou
  em 2 a 3 (T2) e `status = 'removed'` nas outras; T3 com todas `removed`. Recarregar `/cycle-end`. Esperado: corpo sem
  "resto"/"rest" em T1 e T2, `body_zero` em T3, botão "Começar um ciclo novo".
- **CEP-T4, controle com quest em formação.** Estado do NC-T1 sem alterar status. Esperado: corpo de hoje, palavra por
  palavra.
- **CEP-T5 e T6, aviso da fundação.** Programa novo pelo questionário (T5: corpo de hoje). Depois
  `UPDATE quests_state SET start_date = '<Dia 1 menos 28 dias>'` em todas as quests e recarregar a Hoje (T6). Esperado:
  corpo novo, nenhum card com "Semana N de 3 com a versão mínima", título e rótulo iguais.
- **CEP-T7.** Recuar o `start_date` de todas menos uma; concluir a que ficou. Esperado: o corpo de hoje continua depois
  da conclusão.
- **CEP-T8.** Estado do T6 e check-in com energia baixa. Esperado: "Hoje vale o mínimo" e a fundação com o corpo novo,
  lado a lado, sem contradição.
- **CEP-T9.** No estado do T6, voltar um dia no navegador de datas; e relógio no Dia 22. Esperado: o aviso some.
- **Corpo novo a 375 × 667** nos dois idiomas: cabe no `Notice` sem corte.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `docs/PENDING.md:507` a `:512` | Frase da CEP-P1 acrescentada ao item NC-P2 (origem `cycle-end-polish`), sem tocar nas edições da auditoria |

Código não precisou de ajuste.

## Raio de impacto

- `rescueQuests` / `RescueInput`: nenhum uso em `src/`, `app/`, `docs/*.md`, `AGENTS.md` ou `.claude/`. As menções
  restantes ficam em `docs/features/**` (histórico) e nas notas datadas de `specs/` (ver 🟢).
- `cycleBody`: um consumidor (`CycleEndView.tsx:57`), mais o teste novo.
- `TodayNotices` prop `foundation`: um consumidor (`app/(tabs)/today.tsx:199`).
- Chaves novas: `today.foundation.bodyNoMinimal`, `milestones.cycleEnd.bodyNoneForming_one/_other`. As antigas não
  mudaram.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Falta da semana 1 seguida de falta da semana 2 sem revisão, no `rescueStartsOn` (caso sugerido no 🟢) | Fora de escopo: o caso remapeado tem a mesma força do antigo. Fica como sugestão para quem mexer no resgate |
| Quest pausada no resgate prova o quadro, não a função | Fechada: é a regra em uso, e `rescueStartsOn` não filtra status por decisão (CEP-D7) |
| Telas (`CycleEnd`, aviso da fundação) | Aberta: é do `/test` (lista acima) |

## Decisões em aberto

Perguntas do plano, todas mantidas:

- **CEP-Q1** (quadro vazio fica com o corpo de hoje): mantida. "Nenhuma quest de hoje…" num dia sem quest não ajuda.
- **CEP-Q2** (`body_zero` quando nada se formou e nada segue): mantida. O "ainda" não é falso, só vago, e o caso pede que
  todas as quests tenham saído do plano antes do Dia 66.
- **CEP-Q3** (textos das chaves novas): mantida. Li os dois idiomas e não vi o que mudar.

Da revisão:

- **Branch.** Adotado: propor `fix/cycle-end-polish` e criá-la com `git switch -c` na hora da aprovação. Recomendação:
  aprovar.
- **Typecheck nos commits intermediários.** Os commits 2 e 3 usam chaves tipadas (`src/i18n/i18next.d.ts`) que só o 4
  cria; entre eles `pnpm typecheck` falha, e o `milestoneText.test.ts` do commit 2 também, porque compara o texto final.
  Adotado: manter a ordem das camadas, como fizeram `app-icon-splash`, `onboarding-questionnaire`, `today-screen` e
  `weekly-review` (nos `review.md` delas). As PRs entram por squash na `main` (`#1` a `#6`), então nenhum commit
  quebrado chega lá.
- **`docs/PENDING.md` com dois assuntos.** As edições da auditoria e a CEP-P1 estão no mesmo arquivo e vão no mesmo
  `docs(docs)`; separá-las exigiria `git add -p`, que não roda aqui. A mensagem cita os dois.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | exit 0 (466 arquivos, nenhuma correção) |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | não rodado (é do `/test`) |

## Plano de commits

Antes do commit 1: `git switch -c fix/cycle-end-polish`, depois tirar o rename do índice com
`git restore --staged specs/milestones.md docs/features/milestones/spec.md` e conferir que `git diff --cached --stat`
sai vazio. O rename volta no commit 6, quando `git add` dos dois caminhos o detecta de novo. Toda mensagem termina com
a linha `Co-Authored-By` de praxe.

1. `refactor(engine): drop rescueQuests in favour of rescueStartsOn`
   - `src/engine/progression/rescue.ts`
   - `src/engine/progression/index.ts`
   - `src/engine/__tests__/progression.test.ts`
   - `src/engine/__tests__/dayBoard.test.ts`
   - `src/engine/__tests__/nextCycle.test.ts`
2. `fix(app): stop the cycle end body from mentioning quests in formation when none is left`
   - `src/features/milestones/useMilestoneText.ts`
   - `src/features/milestones/CycleEndView.tsx`
   - `src/features/milestones/__tests__/milestoneText.test.ts`
3. `fix(app): switch the foundation notice body when no quest is on the minimal version`
   - `src/features/today/foundationNotice.ts`
   - `src/features/today/__tests__/foundationNotice.test.ts`
   - `src/features/today/TodayNotices.tsx`
   - `app/(tabs)/today.tsx`
4. `fix(i18n): add the cycle end and foundation bodies for the new states`
   - `src/i18n/pt-BR.ts`
   - `src/i18n/en.ts`
5. `docs(docs): update manual pending items after the backlog audit and the cycle end polish`
   - `docs/PENDING.md`
6. `docs(specs): reconcile the backlog after PR #6 and archive the milestones spec`
   - `specs/BACKLOG.md`
   - `specs/native-healthkit.md`
   - `specs/rules-engine.md`
   - rename com edições: `specs/milestones.md` → `docs/features/milestones/spec.md`
7. `docs(features): cycle-end-polish`
   - `docs/features/cycle-end-polish/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que
     o `/test` acrescentar). Varri por dado sensível: só datas e números fictícios, nenhum token nem dado de saúde real.

Título de PR sugerido: `fix(app): cycle end and foundation notice texts that match the day`.

Commits realizados: _(o orquestrador preenche)_
