# Plano: milestones (contrato de streak, compromisso dos 66 dias, marcos, fases e Dia 66)

Spec: [`specs/milestones.md`](../../../../specs/milestones.md). Roadmap F4. Plano feito numa rodada autônoma do
`/cycle`, sem perguntas ao usuário. As decisões que dependiam dele estão em "Perguntas em aberto", cada uma com a
opção adotada.

**Numeração.** Na mesma branch entram antes `onboarding-language-toggle` (LT), `questionnaire-v2` (QV),
`engine-baseline-frequency` (BF) e `journey-summary` (JS). Este plano usa ids locais `MS-D` (decisão), `MS-R`
(regra), `MS-Q` (pergunta), `MS-P` (pendência) e `MS-T` (fluxo do `/test`). O `/review` renumera para a série
global.

**Fatia desta rodada.** O `/develop` faz **só a fatia 1** (contrato, compromisso, linha do Insight e tela do marco).
A fatia 2 (troca de fase, Dia 66 e começo do ciclo 2) fica analisada aqui em nível de esboço (§11) e volta ao
`/analyze` numa rodada própria. Motivo: o Dia 66 da spec inclui "começar o ciclo 2", que pede uma função nova no
motor para montar o plano seguinte a partir das metas atingidas, uma gravação em várias tabelas e o reencontro com o
`Contract`. Isso sozinho é do tamanho da fatia 1.

## Etapa 1. Análise

### 1. Contexto

O motor já paga o bônus do marco quando o streak geral chega ao contrato escolhido (`src/engine/xp/xp.ts:70-77`),
e o repositório já sabe gravar o contrato (`src/data/repositories/ProgramRepository.ts:129`). Nenhuma tela chama
esse método, então `programs.streak_contract` fica sempre `NULL` e o bônus nunca sai. As fases mudam regras
(`src/engine/progression/weeks.ts:88-93`) sem nenhuma tela avisar, e o fim do programa é um texto e um botão na Hoje
(`app/(tabs)/today.tsx:84`, `:194-198`).

Em 2026-11-11 o usuário pediu, para a mesma tela do contrato, um compromisso só visual: cumprir pelo menos 70% do
plano até o Dia 66, sem dinheiro e sem XP. A ideia vem do paywall do app de referência
(`specs/research/life-reset-onboarding.md` § Paywall), do qual nada é copiado.

**Objetivos da fatia 1**

- Tela `Contract` no fim do onboarding, depois do resumo da jornada: compromisso dos 70% em cima, meta de streak
  (7, 14, 30 ou 50 dias, com o bônus de cada uma) embaixo, assinatura segurando um botão por 1 segundo.
- Gravação do contrato e da data da assinatura no programa.
- Linha do compromisso no Insight: porcentagem do plano cumprida até ontem contra 70%.
- Tela `StreakMilestone` quando o streak geral atinge o contrato, uma vez, na fila das celebrações, depois de
  "Dia completo" e "Subiu de nível".

**Corte mínimo** (o da spec, fatia 1)

1. Escolher o contrato no fim do onboarding e gravar.
2. Assinar o compromisso na mesma tela e gravar a data.
3. Insight com o andamento do compromisso.
4. Tela do marco do contrato, com o bônus.

**Fora de escopo**

- Toda a fatia 2: `PhaseChange`, fase no Insight, `CycleEnd`, começar o ciclo 2 (esboço em §11).
- Trocar de contrato ou desfazer o compromisso no meio do programa (spec, Fora do corte).
- Aviso quando o andamento cai abaixo de 70% (spec, Fora do corte).
- Dinheiro, cobrança ou prêmio pelo compromisso (spec, Fora do corte).
- Comparar ciclos no Insight (spec, Fora do corte).
- Tela para os marcos que não são o contrato: só o marco do contrato paga e abre tela (PRODUCT-SPEC § XP ›
  Streaks › Contrato).
- Haptics na assinatura: `expo-haptics` está na lista permitida do `AGENTS.md`, mas não está no `package.json`.
  Instalar só para isso foge do corte.
- Qualquer texto, arte ou marca do app de referência.

**Camadas:** `engine` (opções do contrato, quando pedir o contrato, andamento do compromisso, celebração do marco),
`data` (migration 0007, `signContract`, backup, chave da marca), `ui` (`HoldButton`), `app`/`features` (rota
`/contract`, gate de entrada, Insight, celebração), `i18n`, `docs` (`SCREENS.md`, `AGENTS.md`, `PENDING.md`). Sem
`health`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova. O gesto de segurar usa `Pressable` (`onPressIn`/`onPressOut`)
e `Animated` do React Native, como o resto do app (`AGENTS.md` § Design system › Animação).

**Dependências**

| Feature | Situação | O que esta usa |
|---------|----------|----------------|
| `celebrations` | `done` (`docs/features/celebrations/STATE.md`, PR #3) | `CelebrationScreen`, `CelebrationBackdrop`, `CelebrationGlow`, `PopIn`, `StatTile`, a fila `src/state/celebrations.ts`, o `CelebrationHost` e as marcas em `settings` (`src/features/celebrations/marks.ts`) |
| `onboarding-questionnaire`, `onboarding-polish` | entregues | `routeAfterOnboarding` (`src/features/onboarding/afterOnboarding.ts`), o gate do grupo (`app/(onboarding)/_layout.tsx`), `entryRoute`, `/reminders` |
| `insight-profile` | entregue | `completionHistory` (`src/engine/insight/rates.ts:50`), `useInsight`, `calendarDate` (`src/features/insight/useInsightText.ts:15`) |
| `onboarding-language-toggle`, `questionnaire-v2`, `engine-baseline-frequency` | antes, na mesma branch, ainda não no disco | Nada direto. A semana 1 que elas mudam entra no compromisso pelo `scheduledOn`, sem código novo aqui |
| `journey-summary` | antes, na mesma branch, plano pronto, código ainda não no disco | O programa só é gravado ao confirmar o resumo (JS-D2), e o Dia 1 pode estar até 14 dias à frente (JS-R1). O `Contract` entra mudando `routeAfterOnboarding` (JS §7.1) |

**Muda regra do motor?** Uma regra nova sem origem no PRODUCT-SPEC: a meta de 70% do compromisso e a conta dele.
Entra como constante provisória (`COMMITMENT_MIN_RATE = 0.7`), com o texto proposto da spec em MS-Q1. Duas
decisões de produto pequenas também não têm texto no PRODUCT-SPEC: pedir o contrato ao abrir um programa em
andamento sem contrato (MS-D3, MS-Q6) e mostrar o marco pago ao editar ontem (MS-D9, MS-Q9). PRODUCT-SPEC e KB não
são editados.

### 1.1 Fontes lidas

- `specs/milestones.md` (inteira), `specs/research/life-reset-onboarding.md` § Paywall e § Resumo final.
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação › Fases dos 66 dias (linhas 277-283) e § XP, atributos e
  níveis (tabela de XP, linhas 310-320; Streaks, linhas 336-340).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra: KB-5 (o Dia 66 não é a linha de chegada), KB-6 (falta isolada não
  atrapalha; base indireta para a meta ficar abaixo de 100%), KB-11 (recompensa ajuda a criar o hábito).
- `AGENTS.md`, `docs/feature-analysis-guide.md`, `docs/SCREENS.md`, `docs/design/README.md`,
  `.claude/cycle-policy.md`, `docs/PENDING.md` (formato).
- `docs/features/journey-summary/analyze/plan.md` e `STATE.md`; `STATE.md` de `onboarding-language-toggle`,
  `questionnaire-v2` e `engine-baseline-frequency` (nenhuma delas cria migration); `docs/features/celebrations/test/report.md`
  (como o QA controlou o relógio no navegador).
- Artboards `Contract`, `StreakMilestone`, `PhaseChange`, `CycleEnd` e `Insight` em `docs/design/prototype/`.
- Código: `src/engine/types.ts`, `constants.ts`, `xp/xp.ts`, `xp/edit.ts`, `xp/streaks.ts`, `xp/summary.ts`,
  `xp/celebrations.ts`, `progression/day.ts`, `progression/weeks.ts`, `progression/cards.ts`, `insight/rates.ts`,
  `insight/index.ts`; `src/data/repositories/ProgramRepository.ts`, `XpRepository.ts`, `SettingsRepository.ts`,
  `src/data/mappers/programMapper.ts`, `src/data/migrations/0003_program_plan.ts`, `0004` (busca por
  `streak_contract`), `0006_skips.ts`, `index.ts`, `src/data/backup/schema.ts`, `upgrade.ts`;
  `src/features/today/useQuestActions.ts`, `loadProgramState.ts`; `src/features/celebrations/celebrateCompletion.ts`,
  `CelebrationHost.tsx`, `GraduationView.tsx`, `LevelUpView.tsx`, `useCelebrationText.ts`, `marks.ts`;
  `src/state/celebrations.ts`; `src/features/onboarding/afterOnboarding.ts`, `entryRoute.ts`,
  `useOnboardingGate.ts`, `useConfirmOnboarding.ts`; `app/_layout.tsx`, `app/index.tsx`,
  `app/(onboarding)/_layout.tsx`, `plan-review.tsx`, `reminders.tsx`; `app/(tabs)/insight.tsx`, `today.tsx`;
  `src/features/insight/useInsight.ts`; `src/ui/components/OptionRow.tsx`, `ProgressBar.tsx`, `Pill.tsx`,
  `ChoiceList.tsx`; testes `ProgramRepository.test.ts`, `migrations.test.ts`, `backupFixtures.ts`,
  `entryRoute.test.ts`.

**Referências não lidas.** Os quadros das gravações em `.context/ref/` (imagens fora do repo). A nota de pesquisa
diz o que o paywall promete; isso basta para a regra, e o visual vem dos tokens e do protótipo.

**Artboards.** `Contract` desenha só a meta de streak: rótulo "último passo", pergunta, quatro opções com dias e
bônus (`role="radio"`), a frase do compromisso de dias seguidos e o botão. Não desenha o compromisso dos 70% nem a
assinatura. `StreakMilestone`: brilho, chama, o número grande, rótulo do marco, título, explicação dos 80%, pílulas
7/14/30/50 com as atingidas marcadas, tile de bônus e botão. `Insight`: rótulo "Dia 14 de 66 · Semana 2" acima do
título (é onde a fatia 2 põe a fase).

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| MS-D1 | Rota `app/(onboarding)/contract.tsx` (`/contract`), com `gestureEnabled: false` como `/reminders` | Modal fora do grupo | O gate do grupo já trata primeiro uso e refazer (`app/(onboarding)/_layout.tsx:16`); o programa já está gravado, então voltar ao resumo não faz sentido |
| MS-D2 | `routeAfterOnboarding()` passa a devolver sempre `"/contract"`. A lógica atual (lembretes se o iOS nunca perguntou, senão Hoje) vira `routeAfterContract(scheduler)`, chamada pela tela do contrato | Mudar o resumo ou a revisão do plano | É o encaixe combinado no plano da `journey-summary` (JS §7.1). O único ajuste fora de `afterOnboarding.ts` é tirar o argumento `scheduler` da chamada no resumo (ou na revisão, se o resumo ainda não existir) |
| MS-D3 | Programa sem contrato que ainda não terminou abre no `/contract` (`entryRoute` + gate). Vale para quem fechou o app no meio do contrato e para o programa em andamento gravado antes desta feature | Pedir o contrato só no fim do onboarding | Sem isso, fechar o app na tela do contrato deixa o programa sem contrato para sempre, e quem já tem programa só veria a feature no próximo refazer. Programa depois do Dia 66 não pede contrato (não há mais marco a ganhar). Pergunta MS-Q6 |
| MS-D4 | Um único gesto grava as duas escolhas: segurar "Segure para assinar" por `SIGN_HOLD_MS` (1 s) grava contrato e data da assinatura numa só instrução `UPDATE` | Dois botões, ou assinar sem escolher contrato | Recomendação da spec (mesma tela). Uma escrita só evita programa com compromisso e sem contrato |
| MS-D5 | Nenhuma opção de contrato vem marcada. O botão fica desabilitado, com a nota "Escolha uma meta para assinar", até escolher | Marcar 14 como o exemplo do artboard | O exemplo do artboard (`state = { d: 14 }`) é de demonstração (`docs/design/README.md`). Um contrato pede uma escolha explícita. Pergunta MS-Q7 |
| MS-D6 | Sem "pular" nem "decidir depois" na tela do contrato | Botão de pular | Com o gate de MS-D3, pular faria a tela voltar a cada abertura. O compromisso não muda o plano nem cobra nada, então assinar não tem custo |
| MS-D7 | A data da assinatura fica em `programs.commitment_signed_at` (instante ISO, `NULL` = não assinado), via migration 0007 | Chave em `settings` | O compromisso é por programa e zera no ciclo seguinte (texto proposto 2 da spec). A coluna acompanha o programa, inclusive no backup. Precedente: a 0004 acrescentou `streak_contract` do mesmo jeito |
| MS-D8 | A data da assinatura fica fora do `ProgramInfo` do motor; vai só no `StoredProgram` | Campo novo em `ProgramInfo` | O motor não usa a data. Pôr em `ProgramInfo` obrigaria a mexer em todo builder e fixture de teste do motor (`fixtures/builders.ts:116`, `:169`) |
| MS-D9 | A tela do marco abre quando o ledger do programa tem um `streak_milestone` cuja data ainda não foi celebrada (marca `streak_milestone_shown_on` em `settings`), mesmo que o bônus tenha sido pago editando o dia de ontem | Só para o marco pago hoje, como o "Dia completo" | O marco do contrato acontece uma vez por programa e é a recompensa que a pessoa escolheu. Desfazer e refazer no mesmo dia mantém a data, então não repete (mesmo padrão do `dayCompleteOn`). Pergunta MS-Q9 |
| MS-D10 | Na tela do marco, as pílulas 7/14/30/50 mostram quais marcos o streak atual já passou. Não há "próximo marco" | "Próximo marco: 30 dias", como no artboard | Só o marco do contrato paga e abre tela (PRODUCT-SPEC § Streaks). Anunciar o 30 prometeria algo que o app não entrega. O texto diz que o streak continua contando. Pergunta MS-Q8 |
| MS-D11 | No Insight, o compromisso é o primeiro card, acima do radar. Só aparece com o compromisso assinado | Depois da constância | A spec quer o compromisso como algo sério; o topo é onde ele é visto. Pergunta MS-Q10 |
| MS-D12 | O andamento soma `completionHistory().weeks`: feitas sobre agendadas nos dias já fechados, com o plano em vigor em cada dia, versão mínima como feita e pulo como não feita. Hoje só conta amanhã | Conta nova | É a conta do Insight citada no texto proposto. Reaproveitar garante que os dois números batem e já trata quest graduada, trocada, pausada e o plano que muda semana a semana (`scheduledOn`, `isQuestLiveOn`) |
| MS-D13 | "Cumpre a meta" compara `done / scheduled >= COMMITMENT_MIN_RATE`, não a porcentagem arredondada | Comparar o `percent` inteiro | `ratePercent` arredonda para baixo (`progression/cards.ts:20`); 69,9% apareceria como 69 e ficaria fora de qualquer jeito, mas 7 de 10 precisa dar exatamente "na meta". Mesma forma do `weekBonusXp` (`xp/xp.ts:85`) |
| MS-D14 | Depois do Dia 66 a linha do Insight vira o resultado ("cumprido" ou "não cumprido", com a porcentagem). Durante o programa, só números, sem "abaixo da meta" | Rótulo de status durante o programa | "Aviso quando cai abaixo de 70%" está fora do corte. O resultado final já sai da mesma função (`lastClosedDay` limita ao Dia 66), e a fatia 2 só reaproveita |
| MS-D15 | Componente novo `HoldButton` em `src/ui/components`, reexportado em `src/ui/index.ts` e listado no `AGENTS.md` | Lógica de segurar dentro da tela | É um padrão de interação reaproveitável (a fatia 2 pode usar no "começar o ciclo 2"). Com "reduzir movimento", a barra não anima, mas o segurar continua valendo. Com o VoiceOver, a ação `activate` (toque duplo) assina direto, porque segurar com o leitor de tela é difícil |
| MS-D16 | Na tela do contrato, as opções são `OptionRow` (rádio) com rótulo "14 dias" e descrição "+100 XP de bônus" | `ChoiceList` | `OptionRow` já anuncia rádio com `aria-checked` e tem descrição (`OptionRow.tsx:15-24`); `ChoiceList` não tem descrição por opção (`ChoiceList.tsx:13-16`) |

### 3. Dados (SQLite)

**Tabela `programs`**, coluna nova:

| Coluna | Tipo | Default | `NULL`? | Por quê |
|--------|------|---------|---------|---------|
| `commitment_signed_at` (alternativa: `commitment_signed_on` como `YYYY-MM-DD`) | `TEXT`, instante ISO | nenhum | sim; `NULL` = não assinado | A assinatura é um evento (`AGENTS.md` § Dados: instante em ISO completo). O dia sai do instante quando for preciso |

- **Migration** `src/data/migrations/0007_commitment.ts`: `ALTER TABLE programs ADD COLUMN commitment_signed_at TEXT;`.
  Não transforma dado: programas existentes ficam com `NULL`. Mesmo assim pede backup antes (MS-P1), regra da
  política para toda migration.
- **Programa em andamento:** continua igual. Sem contrato e antes do Dia 66, abre no `/contract` na próxima abertura
  (MS-D3). Streak, XP e Dia N não mudam. Se o streak atual já passou do contrato escolhido, o bônus sai na próxima
  conclusão (`dayBonusXp` olha `streak >= contract`, `xp.ts:73`).
- **Backup:** `BACKUP_TABLES.programs` ganha `nullable(text("commitment_signed_at", INSTANT))`; `BACKUP_UPGRADES[6]`
  acrescenta `commitment_signed_at: null` a cada linha de `programs` de um arquivo da versão 6. `schemaVersion` sobe
  para 7 sozinho (`CURRENT_SCHEMA_VERSION` = maior migration). `BACKUP_MIN_SCHEMA_VERSION` continua 6.
- **Marca da celebração:** `SETTINGS_KEYS.streakMilestoneShownOn = "streak_milestone_shown_on"`. Fica fora do backup,
  como as outras marcas (`BACKUP_SETTINGS_KEYS` só tem idioma e âncoras, `backup/schema.ts:41`).
- **Repositório:** `ProgramRepository.signContract(programId, contract, signedAt: Date)`, um `UPDATE` com as duas
  colunas. `getLatest` passa a ler a coluna. `setStreakContract` fica (tem teste e não atrapalha).

### 4. Contrato: tipos do motor

Novos em `src/engine/types.ts`:

```ts
export interface ContractOption {
  days: StreakContract;
  /** Bonus paid when the overall streak reaches `days`. */
  xp: number;
}

export interface CommitmentProgress extends CompletionRate {
  /** Whole percent of the plan the commitment asks for. */
  targetPercent: number;
  /** done / scheduled reached the target; null while no day is closed. */
  meetsTarget: boolean | null;
  /** Day 66 is over: the numbers are final. */
  finished: boolean;
  /** Day 66. */
  endDate: LocalDate;
}
```

Em `src/engine/xp/celebrations.ts`:

```ts
export interface CelebrationMarks {
  dayCompleteOn: LocalDate | null;
  level: number | null;
  /** Day of the streak milestone already shown. */
  streakMilestoneOn: LocalDate | null;
}

export interface StreakMilestoneCelebration {
  /** Day the milestone was paid. */
  date: LocalDate;
  contract: StreakContract;
  xp: number;
  /** Overall streak counted up to `date`. */
  streak: number;
  /** Every milestone the streak has passed, ascending. */
  reached: readonly StreakContract[];
}

export type CelebrationEvent =
  | { kind: "day_complete"; summary: DayCompleteSummary }
  | ({ kind: "level_up" } & LevelUpCelebration)
  | { kind: "graduation"; questId: QuestId; xp: number; slot: GraduationSlot }
  | ({ kind: "streak_milestone" } & StreakMilestoneCelebration);
```

`LedgerEntry` passa de `Pick<XpEntry, "kind" | "amount" | "date">` para incluir `"streakDays"`. `StoredXpEntry`
já tem o campo (`progressMapper.ts:111`).

Funções públicas novas:

```ts
// src/engine/xp/contract.ts
export function contractOptions(): ContractOption[];
export function needsContract(program: ProgramInfo, today: LocalDate): boolean;
export function reachedMilestones(streak: number): StreakContract[];

// src/engine/insight/commitment.ts
export function commitmentProgress(input: InsightInput): CommitmentProgress;
```

**Quem quebra:**

- `CelebrationMarks` ganha campo obrigatório: `readMarks` (`features/celebrations/marks.ts:19`) e os testes que montam
  marcas (`engine/__tests__/celebrations.test.ts`, `features/celebrations/__tests__/*`). Conferir com
  `rg "dayCompleteOn" src`.
- `CelebrationKind` ganha `"streak_milestone"`: `useCelebrationText.a11y` e o `CelebrationHost` precisam do caso novo
  (o `tsc` aponta se o desenvolvedor usar `switch` exaustivo; hoje é `if` com retorno padrão, então conferir à mão).
- `StoredProgram` ganha `commitmentSignedAt`: testes de repositório que comparam o objeto inteiro
  (`ProgramRepository.test.ts:106`) e `programSeed.ts`.

**Erros:** nenhum código novo. Falha de gravação continua `DB_WRITE_FAILED`, que já tem texto.

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| MS-R1 | O contrato é de 7, 14, 30 ou 50 dias, com bônus de 50, 100, 200 e 300 XP | PRODUCT-SPEC § XP › tabela de XP e § Streaks › Contrato | `STREAK_CONTRACTS` (`types.ts:299`), `STREAK_MILESTONE_XP` (`constants.ts:278`), existem | `contract.test.ts`: "oferece os contratos de 7, 14, 30 e 50 dias com bônus de 50, 100, 200 e 300 XP, em ordem" |
| MS-R2 | Pede o contrato enquanto o programa não tem contrato e o Dia 66 não passou (inclusive antes do Dia 1) | PRODUCT-SPEC § Streaks › Contrato ("no fim do onboarding"); MS-D3. **Provisória** quanto ao programa em andamento | nenhuma | "pede o contrato a um programa sem contrato no Dia 1"; "pede antes do Dia 1"; "não pede quando já há contrato"; "não pede depois do Dia 66"; "pede no próprio Dia 66" |
| MS-R3 | Só o marco do contrato paga, uma vez por programa, quando o streak geral chega a ele | PRODUCT-SPEC § Streaks › Contrato | existentes | `xp.test.ts:174-194` já cobre; acrescentar "com contrato de 14, o streak de 14 paga +100 uma vez e o de 7 não paga nada" se faltar |
| MS-R4 | Andamento do compromisso = feitas / agendadas nos dias já fechados do programa (até ontem, no máximo o Dia 66), com o plano em vigor em cada dia, versão mínima como feita e pulo como não feita | Texto proposto 1 da spec (MS-Q1); a conta é a do Insight (`insight/rates.ts:50`). **Provisória** | nenhuma nova | `commitment.test.ts`: "no Dia 1 nada foi fechado e o andamento fica sem porcentagem"; "conta a versão mínima como feita e o pulo como não feita"; "hoje só conta amanhã"; "usa o plano de cada semana quando a frequência muda na semana 2"; "uma quest graduada deixa de contar depois da graduação"; "antes do Dia 1 não há andamento" |
| MS-R5 | A meta do compromisso é 70% do plano | Texto proposto 1 da spec; `specs/research/life-reset-onboarding.md` § Paywall; base indireta em KB-6. **Provisória** | `COMMITMENT_MIN_RATE = 0.7` (nova) | "7 de 10 cumpre a meta de 70%"; "69 de 100 não cumpre"; "72% aparece como 72 e cumpre"; "sem dia fechado, `meetsTarget` é null" |
| MS-R6 | Depois do Dia 66 o andamento é o resultado final do compromisso | PRODUCT-SPEC § Fases ("O Dia 66 não é a linha de chegada"), texto proposto 1 ("o resumo do Dia 66 diz se o compromisso foi cumprido") | `PROGRAM_DAYS` (existe) | "depois do Dia 66 a conta para no Dia 66 e marca `finished`"; "no Dia 66 ainda não está `finished`" |
| MS-R7 | A tela do marco entra na fila depois de "Dia completo" e "Subiu de nível", uma vez por data paga | PRODUCT-SPEC § Streaks › Contrato; `docs/SCREENS.md` § Marcos (ordem dia, nível, streak, fase); MS-D9 | nenhuma | `celebrations.test.ts`: "a conclusão que leva o streak ao contrato de 14 celebra o marco com +100 XP depois do dia completo e do nível"; "não repete o marco já mostrado na mesma data (desfazer e refazer)"; "sem contrato não há marco"; "marco pago ao completar ontem também celebra"; "`markCelebrations` guarda a data do marco"; "`reached` lista 7 e 14 com streak 14" |
| MS-R8 | O streak que conta é o geral: dia com pelo menos 80% das quests, versão mínima incluída | PRODUCT-SPEC § Streaks › Streak geral | `DAY_STREAK_MIN_RATE` (existe) | já coberto em `xp.test.ts`/`dayBoard.test.ts`; a tela só explica |

**Pureza.** `needsContract` e `commitmentProgress` recebem `today: LocalDate`; o `toLocalDate(new Date())` fica na borda
(`useOnboardingGate`, `useInsight` via `useCurrentDate`). Nenhum `Date.now()` no motor.

**Ordem e empate.** `contractOptions` e `reachedMilestones` seguem a ordem de `STREAK_CONTRACTS`. Se o ledger tiver
mais de um `streak_milestone` (não acontece com a regra atual, mas um backup editado à mão poderia trazer), vale o de
data mais recente.

**Casos de referência.** `life-reset-run-1/2` ainda não existem (`src/engine/__tests__/fixtures/` só tem
`builders.ts`; pendência aberta em `docs/PENDING.md`). Nada a ajustar.

### 6. Saúde

N/A. A feature não lê nem grava no Apple Health. Quando a F9 concluir quests sozinha, a conclusão automática passa
pelo mesmo caminho de XP e pode pagar o marco; ver nota em §11.

### 7. Telas

#### 7.1 Rotas e navegação

```
plan-review → journey-summary --Começar--> routeAfterOnboarding() = /contract --assinar--> routeAfterContract() → /reminders | /today
abrir o app com programa sem contrato (antes do fim) → / → entryRoute → /contract
```

- `journey-summary.tsx` (da JS): `router.dismissAll(); router.replace(routeAfterOnboarding())`. Se o resumo ainda não
  existir quando o `/develop` rodar, o mesmo ajuste vai em `plan-review.tsx:33-37`.
- `contract.tsx`: depois de gravar, `const next = await routeAfterContract(getNotificationScheduler())`, depois
  `if (router.canDismiss()) router.dismissAll(); router.replace(next)` (o mesmo padrão de `reminders.tsx:19-23`).
- `app/(onboarding)/_layout.tsx`: o redirect para a Hoje passa a exigir `!gate.needsContract`; acrescenta
  `<Stack.Screen name="contract" options={{ gestureEnabled: false }} />`.
- `entryRoute`: com programa, `needsContract` → `"/contract"`, senão `"/today"`.
- Abrir `/contract` com o contrato já assinado (link direto, voltar do navegador): a tela redireciona para `/today`.
- Refazer o questionário: o programa novo nasce sem contrato, então passa pelo `/contract` de novo. Isso já cumpre
  "o compromisso zera com o contrato" (MS-Q4) para o refazer.

#### 7.2 Hooks por caso de uso

| Arquivo | Papel |
|---------|-------|
| `src/features/onboarding/useContract.ts` (novo) | Lê o programa mais recente. Estados `loading` / `error` / `signed` (já tem contrato) / `ready` com `options` (`contractOptions()`), `endDate`, `selected`, `select(days)`, `sign()`, `isSaving`, `saveErrorCode`. `sign` trava com `savingRef`, grava por `signContract` e devolve `true` |
| `src/features/onboarding/afterOnboarding.ts` | `routeAfterOnboarding(): "/contract"` e `routeAfterContract(scheduler)` |
| `src/features/onboarding/useOnboardingGate.ts` | + `needsContract`, por `needsContract(program, toLocalDate(new Date()))` |
| `src/features/onboarding/entryRoute.ts` | `EntryState` + `needsContract`; `EntryRoute` + `"/contract"` |
| `src/features/insight/useInsight.ts` | `InsightData.commitment: CommitmentProgress \| null` (null sem assinatura) |
| `src/features/celebrations/marks.ts` | Lê e grava `streakMilestoneOn` |
| `src/features/celebrations/celebrateCompletion.ts` | Sem mudança de lógica: passa as marcas e o ledger como hoje |

#### 7.3 Blocos de cada tela e o componente que atende

**`Contract`** (artboard só com a meta de streak; MS-D4, MS-D5, MS-D16)

| Bloco | Componente | Existe? |
|-------|------------|---------|
| Rótulo "Último passo" (laranja) e título "Seu compromisso" | `AppText` `label` tom `accent`, `AppText` `title` com `accessibilityRole="header"` | sim |
| Frase curta: duas escolhas, nenhuma muda o plano | `AppText` `muted` | sim |
| Compromisso: "Vou cumprir pelo menos 70% do meu plano até {Dia 66}", como conta, "não vale XP, acompanhe no Insight" | `Card` + `SectionLabel` + `AppText` (`CommitmentPledgeCard`, novo, em `src/features/onboarding/`) | `Card` sim |
| Meta de dias seguidos, com a explicação dos 80% e da versão mínima | `SectionLabel` + `AppText muted` + 4 `OptionRow` num `View` com `accessibilityRole="radiogroup"` (`ContractOptions`, novo, na feature) | `OptionRow` sim |
| Rodapé | erro traduzido (`accessibilityRole="alert"`), nota "Escolha uma meta para assinar" sem escolha, `HoldButton` "Segure para assinar" | `HoldButton` novo em `src/ui` |

Tela: `Screen scroll` com `footer` (padrão de `reminders.tsx`). Sem cena: o artboard não tem.

**`StreakMilestone`** (artboard; MS-D10)

| Bloco | Componente |
|-------|------------|
| Fundo | `CelebrationBackdrop` com `celebrationScene()` e `CELEBRATION_SCENE_FOCUS`, como o `DayCompleteView` (`DayCompleteView.tsx:35`), `veil="day"` |
| Herói | `CelebrationGlow` + `PopIn` com `FlameIcon` grande e o número do contrato em `AppText` `display` dourado (`StreakMilestoneHero`, no mesmo arquivo) |
| Rótulo "Marco de streak · contrato cumprido" | `eyebrow` do `CelebrationScreen`, `eyebrowTone="gold"` |
| Título "14 dias seguidos" | `title` |
| Corpo: dias com pelo menos 80% feito, versão mínima conta, o streak segue | `body` |
| Pílulas 7/14/30/50, atingidas com ✓ | `Pill` (só leitura) numa linha; `accessibilityLabel` por pílula ("7 dias, atingido") |
| Bônus | `StatTile` `tone="gold"` "Bônus" / "+100 XP" |
| Botão | `action` `variant: "gold"`, "Continuar" |

Arquivo `src/features/celebrations/StreakMilestoneView.tsx`, montado pelo `CelebrationHost`.

**`Insight`** (linha nova; MS-D11, MS-D14)

| Bloco | Componente |
|-------|------------|
| Card do compromisso | `Card` + `SectionLabel` "Compromisso dos 66 dias" + `AppText` `bodyStrong` "72% do plano · meta 70%" + `ProgressBar` (dourada quando `meetsTarget`) + `AppText muted` "Até {Dia 66}" (`CommitmentCard`, novo, em `src/features/insight/`) |
| Sem dia fechado | `AppText muted` "Conta a partir do fim do Dia 1." no lugar do número e da barra |
| Depois do Dia 66 | "Compromisso cumprido: 74% do plano" ou "Compromisso não cumprido: 61% de 70%" |

#### 7.4 Estados

| Tela | Carregando | Erro | Vazio | Conteúdo |
|------|-----------|------|-------|----------|
| Contrato | `BootLoading` | `BootError` com `retry` | não existe: sem programa, o gate manda para as boas-vindas | blocos de §7.3 |
| Contrato, gravando | `HoldButton` com `loading`, opções desabilitadas | `errors.DB_WRITE_FAILED` no rodapé; o botão volta a responder | - | - |
| Contrato já assinado | - | - | - | `<Redirect href="/today" />` |
| Marco | - (vem pronto na fila) | - | - | blocos de §7.3 |
| Insight sem assinatura | - | - | card não aparece | resto do Insight igual |

**Toque repetido.** `useContract.sign` ignora a segunda chamada enquanto grava e mantém o botão travado depois de
gravar, como o `useConfirmOnboarding` (`useConfirmOnboarding.ts:26`, `:50-54`). O `HoldButton` dispara `onComplete`
uma vez por gesto. Soltar antes de 1 s cancela e a barra volta a zero.

**Marco e toque repetido.** O botão da celebração já tem a guarda de `CELEBRATION_PRESS_GUARD_MS`
(`CelebrationHost.tsx:38`).

**Teclado, safe area e iPhone SE.** Sem teclado. `Screen` cuida da safe area. No SE (375 × 667) a tela do contrato
rola; o rodapé com o `HoldButton` fica fixo. O `CelebrationScreen` já encolhe o herói ao espaço livre.

**Direção visual.** Sem artboard para o compromisso e a assinatura. A tela segue o padrão das telas de onboarding sem
cena (`reminders.tsx`): título, cards e ação no rodapé. O compromisso usa o `Card` padrão, com a frase em
`bodyStrong`; o `Card` não tem variante de tom e criar uma foge do corte. A assinatura é a única peça nova: uma barra
laranja enche da esquerda para a direita dentro do botão enquanto ele está pressionado. O `/test` fotografa a tela para a revisão visual do usuário (MS-Q3).

### 8. i18n

Chaves novas no topo da árvore, fora de `onboarding.*` (o teste `engineKeys.test.ts` só aceita id de pergunta ali,
mesmo critério da JS). Árvore completa em §10.6.

- `contract.*` (tela nova).
- `celebrate.milestone.*` (tela do marco).
- `insight.commitment.*` (card).
- Nenhum `errors.<CODE>` novo.

Datas pelo formatador `datetime` do i18next com `calendarDate` (`useInsightText.ts:15`). Porcentagens e dias vêm das
constantes (`COMMITMENT_MIN_RATE`, `DAY_STREAK_MIN_RATE`, `PROGRAM_DAYS`), nunca escritas no texto.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/contract.test.ts` (novo) | MS-R1, MS-R2, `reachedMilestones` |
| Motor | `src/engine/__tests__/commitment.test.ts` (novo) | MS-R4, MS-R5, MS-R6 |
| Motor | `src/engine/__tests__/celebrations.test.ts` | MS-R7 |
| Motor | `src/engine/__tests__/xp.test.ts` | MS-R3, só se faltar o caso de 14 |
| Dados | `src/data/__tests__/migrations.test.ts` | a 0007 acrescenta `commitment_signed_at` anulável; aplicada sobre a versão 6 mantém o programa com `NULL` |
| Dados | `src/data/__tests__/ProgramRepository.test.ts` | `signContract` grava contrato e instante; `getLatest` devolve `commitmentSignedAt`; programa novo vem com `null` |
| Dados | `src/data/__tests__/backupFormat.test.ts`, `BackupRepository.test.ts` | deriva do schema com a coluna nova; passo 6 → 7 põe `null`; arquivo da versão 6 importa |
| Feature | `src/features/onboarding/__tests__/entryRoute.test.ts`, `afterOnboarding.test.ts` | `/contract` com programa sem contrato; `routeAfterOnboarding` devolve `/contract`; `routeAfterContract` mantém a regra de hoje |
| Feature | `src/features/celebrations/__tests__/marks.test.ts`, `celebrate.test.ts` | a marca nova é lida e gravada; valor inválido conta como ausente; a conclusão que paga o marco enfileira `streak_milestone` |
| i18n | `parity.test.ts` | paridade |
| Telas | - | passada do `/test` (§10) |

Use `/write-tests`. Datas fixas: Dia 1 = `2026-11-11` (quarta), Dia 66 = `2027-01-15`.

### 10. O que o `/test` vai percorrer

Viewports: iPhone 390 × 844 e iPhone SE 375 × 667. Idiomas: pt-BR e en. `pnpm web` na 8081. O relógio é controlado
pelo mesmo init script que deslocou `Date` na `celebrations` (`docs/features/celebrations/test/report.md:193`).

| # | Fluxo | Como produzir o estado | Resultado esperado |
|---|-------|------------------------|--------------------|
| MS-T1 | Primeiro uso até o contrato | Banco limpo; questionário; revisão; resumo; "Começar" | Abre `Contract`: compromisso com a data do Dia 66 do resumo, 4 opções sem nenhuma marcada, botão desabilitado com a nota |
| MS-T2 | Escolher e assinar | Tocar 14; segurar o botão 1,2 s (`mouse down`, espera, `mouse up`; se o agent-browser não segurar, tecla Espaço ou Enter pressionada) | A barra enche; vai para lembretes (permissão `ask`) ou Hoje. No banco: `streak_contract = 14` e `commitment_signed_at` preenchido |
| MS-T3 | Soltar antes | Segurar 0,4 s e soltar | Nada grava; a barra volta a zero; dá para tentar de novo |
| MS-T4 | Toque repetido | Segurar até gravar e continuar segurando, ou dois gestos seguidos | Uma gravação só; uma navegação só |
| MS-T5 | Fechar no meio | Chegar ao contrato e recarregar a página na raiz `/` | Abre de novo no `Contract` (programa gravado, sem contrato) |
| MS-T6 | Programa antigo sem contrato | Programa gravado e `streak_contract` em `NULL` (SQL no banco do navegador), relógio no Dia 10 | Abrir o app leva ao `Contract`; assinar leva à Hoje |
| MS-T7 | Programa terminado sem contrato | Mesmo banco do T6, relógio no Dia 70 | Abre direto na Hoje; nada de contrato |
| MS-T8 | Contrato já assinado | Depois do T2, abrir `/contract` | Redireciona para a Hoje |
| MS-T9 | Insight no Dia 1 | Logo depois do T2 | Primeiro card "Compromisso dos 66 dias" com "Conta a partir do fim do Dia 1." |
| MS-T10 | Insight com andamento | Contrato 7; plano reduzido a 1 ou 2 quests na revisão; concluir tudo em alguns dias e pular um, avançando o relógio | Porcentagem igual à soma da constância (conferir com as conclusões por quest do mesmo Insight), barra dourada quando ≥ 70%, data do Dia 66 |
| MS-T11 | Marco do contrato | Contrato 7; concluir as quests de cada dia do Dia 1 ao Dia 7 avançando o relógio | No Dia 7, depois de "Dia completo" (e do nível, se cruzar), abre "7 dias seguidos" com "+50 XP", pílula 7 marcada; "Continuar" volta à Hoje |
| MS-T12 | Marco não repete | No Dia 7, desfazer a última quest e concluir de novo | O XP do marco sai e volta; a tela não abre de novo |
| MS-T13 | Marco com versão mínima | Check-in de energia baixa num dos 7 dias e concluir só as mínimas | O dia conta para o streak e o marco sai no Dia 7 do mesmo jeito |
| MS-T14 | Programa com início futuro (JS) | Escolher início em 3 dias no resumo | `Contract` mostra o Dia 66 certo; Insight sem andamento antes do Dia 1 |
| MS-T15 | Refazer | Ajustes → refazer → até o resumo → confirmar | Passa pelo `Contract` de novo; o Insight do programa novo começa sem andamento |
| MS-T16 | Idiomas e leitor de tela | pt-BR e en; árvore de acessibilidade | Opções anunciadas como rádio com dias e bônus; botão com a dica "segure por 1 segundo"; pílulas do marco com "atingido"; barra do Insight com valor |
| MS-T17 | Reduzir movimento | `prefers-reduced-motion: reduce` emulado | A barra do `HoldButton` não anima; segurar 1 s continua assinando |

Ficam para o iPhone (🔒): o toque longo real, o toque duplo do VoiceOver assinando direto (ação `activate`), e o
programa real do aparelho abrindo no `Contract` depois da migration (MS-P1, MS-P2).

## Etapa 2. Blueprint técnico (fatia 1)

### 10.0 Pré-condição: conferir antes do `/develop`

O código das quatro features anteriores ainda não está todo no disco. Antes de começar:

1. Se `app/(onboarding)/journey-summary.tsx` existe e como chama `routeAfterOnboarding`. Se não existir, o ajuste vai
   em `plan-review.tsx:33-37`.
2. Se `src/features/onboarding/afterOnboarding.ts`, `entryRoute.ts` e `useOnboardingGate.ts` mudaram (a
   `onboarding-language-toggle` e a JS não planejam mexer neles, mas conferir).
3. A última migration em `src/data/migrations/index.ts`. Este plano assume que a próxima é a 0007; nenhuma das quatro
   features planeja migration. Se outra entrou, usar o número seguinte e o passo de backup correspondente.
4. Se `app/(tabs)/insight.tsx` mudou (a JS muda `attributeInsight`, não a tela).
5. `rg "dayCompleteOn" src` para achar todos os lugares que montam `CelebrationMarks`.

### 10.1 Engine

`src/engine/constants.ts`:

```ts
export const COMMITMENT_MIN_RATE = 0.7;
```

`src/engine/types.ts`: `ContractOption` e `CommitmentProgress` (§4).

`src/engine/xp/contract.ts` (novo):

```ts
import { STREAK_MILESTONE_XP } from "../constants";
import { validateLocalDate, validateProgram } from "../progression/validate";
import { type ContractOption, type LocalDate, type ProgramInfo, STREAK_CONTRACTS, type StreakContract } from "../types";

export function contractOptions(): ContractOption[] {
  return STREAK_CONTRACTS.map((days) => ({ days, xp: STREAK_MILESTONE_XP[days] }));
}

/** A program without a contract asks for one until Day 66 is over. */
export function needsContract(program: ProgramInfo, today: LocalDate): boolean {
  validateProgram(program);
  validateLocalDate(today);
  return program.streakContract === null && today <= program.endDate;
}

export function reachedMilestones(streak: number): StreakContract[] {
  return STREAK_CONTRACTS.filter((days) => days <= streak);
}
```

`src/engine/xp/index.ts`: reexporta `contractOptions`, `needsContract`, `reachedMilestones` e o tipo
`StreakMilestoneCelebration`.

`src/engine/insight/commitment.ts` (novo):

```ts
import { COMMITMENT_MIN_RATE } from "../constants";
import { ratePercent } from "../progression/cards";
import type { CommitmentProgress } from "../types";
import { completionHistory, type InsightInput } from "./rates";

const PERCENT = 100;

/** Share of the plan done over the closed days, against the commitment's target. */
export function commitmentProgress(input: InsightInput): CommitmentProgress {
  const { weeks } = completionHistory(input);
  const done = weeks.reduce((sum, week) => sum + week.done, 0);
  const scheduled = weeks.reduce((sum, week) => sum + week.scheduled, 0);
  return {
    done,
    scheduled,
    percent: ratePercent(done, scheduled),
    targetPercent: Math.round(COMMITMENT_MIN_RATE * PERCENT),
    meetsTarget: scheduled === 0 ? null : done / scheduled >= COMMITMENT_MIN_RATE,
    finished: input.today > input.program.endDate,
    endDate: input.program.endDate,
  };
}
```

Antes do Dia 1, `lastClosedDay` é anterior ao início e o laço de `completionHistory` não roda, então `scheduled = 0`
(conferir no teste "antes do Dia 1 não há andamento"). `src/engine/insight/index.ts` reexporta `commitmentProgress`.

`src/engine/xp/celebrations.ts`:

```diff
 export interface CelebrationMarks {
   dayCompleteOn: LocalDate | null;
   level: number | null;
+  streakMilestoneOn: LocalDate | null;
 }
 …
-type LedgerEntry = Pick<XpEntry, "kind" | "amount" | "date">;
+type LedgerEntry = Pick<XpEntry, "kind" | "amount" | "date" | "streakDays">;
 …
+/** The contract milestone paid in the program and not shown yet; the latest one if a file brings more. */
+function streakMilestone(input: CompletionCelebrationInput): StreakMilestoneCelebration | null {
+  const paid = input.xpEntries
+    .filter((entry) => entry.kind === "streak_milestone" && entry.streakDays !== null)
+    .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
+  const contract = input.program.streakContract;
+  if (!paid || contract === null || paid.date === input.marks.streakMilestoneOn) return null;
+  const streak = overallStreak({ ...input, today: paid.date });
+  return { date: paid.date, contract, xp: paid.amount, streak, reached: reachedMilestones(streak) };
+}
 …
 export function completionCelebrations(input: CompletionCelebrationInput): CelebrationEvent[] {
   …
   const level = levelUp(input);
   if (level) events.push({ kind: "level_up", ...level });
+  const milestone = streakMilestone(input);
+  if (milestone) events.push({ kind: "streak_milestone", ...milestone });
   return events;
 }
 …
 export function markCelebrations(…) {
-  let { dayCompleteOn, level } = marks;
+  let { dayCompleteOn, level, streakMilestoneOn } = marks;
   for (const event of events) {
     …
+    if (event.kind === "streak_milestone") streakMilestoneOn = event.date;
   }
-  return { dayCompleteOn, level };
+  return { dayCompleteOn, level, streakMilestoneOn };
 }
```

`reviewCelebrations` não muda: a revisão não altera o streak.

### 10.2 Data

`src/data/migrations/0007_commitment.ts`:

```ts
import type { Migration } from "./types";

export const migration0007: Migration = {
  version: 7,
  name: "commitment",
  up: (db) => db.exec("ALTER TABLE programs ADD COLUMN commitment_signed_at TEXT;"),
};
```

`src/data/migrations/index.ts`: acrescenta `migration0007`.

`src/data/mappers/programMapper.ts`:

```diff
 export interface ProgramRow {
   …
   streak_contract: number | null;
+  commitment_signed_at: string | null;
   created_at: string;
 }
 export interface StoredProgram extends ProgramInfo {
   id: number;
   profileId: number;
+  /** Instant the 66-day commitment was signed; null before signing. */
+  commitmentSignedAt: string | null;
   createdAt: string;
 }
 …rowToStoredProgram: + commitmentSignedAt: row.commitment_signed_at,
```

`src/data/repositories/ProgramRepository.ts`:

```diff
   async getLatest(): Promise<StoredProgram | null> {
     const row = await this.db.get<ProgramRow>(
-      `SELECT id, profile_id, start_date, end_date, dose_level, streak_contract, created_at
+      `SELECT id, profile_id, start_date, end_date, dose_level, streak_contract, commitment_signed_at, created_at
         FROM programs ORDER BY id DESC LIMIT 1`,
 …
+  /** Saves the streak contract and the 66-day commitment together: one choice on one screen. */
+  async signContract(programId: number, contract: StreakContract, signedAt: Date): Promise<void> {
+    try {
+      await this.db.run("UPDATE programs SET streak_contract = ?, commitment_signed_at = ? WHERE id = ?", [
+        contract,
+        signedAt.toISOString(),
+        programId,
+      ]);
+    } catch (cause) {
+      throw new DataError("DB_WRITE_FAILED", { cause });
+    }
+  }
```

`src/data/backup/schema.ts`, tabela `programs`:

```diff
       nullable(integer("streak_contract", { kind: "oneOf", values: STREAK_CONTRACTS })),
+      nullable(text("commitment_signed_at", INSTANT)),
```

`src/data/backup/upgrade.ts`:

```ts
export const BACKUP_UPGRADES: Readonly<Record<number, BackupUpgrade>> = {
  6: (tables) => ({
    ...tables,
    programs: Array.isArray(tables.programs)
      ? tables.programs.map((row) => (isPlainObject(row) ? { ...row, commitment_signed_at: null } : row))
      : tables.programs,
  }),
};
```

O formato exato segue o que `validateTables` espera (linha fora do formato é recusada depois, na validação). O
desenvolvedor confere se já existe um helper de "acrescentar coluna" em `upgrade.ts`/`validate.ts`; se não, escreve
como acima, importando `isPlainObject` de `./validate`.

`src/data/repositories/SettingsRepository.ts`: `streakMilestoneShownOn: "streak_milestone_shown_on"` em
`SETTINGS_KEYS`.

Fixtures: `src/data/__tests__/backupFixtures.ts:73`, `:82` ganham `commitment_signed_at` (um instante fictício e
`null`); `programSeed.ts` confere se monta `StoredProgram`.

### 10.3 Health

N/A.

### 10.4 UI (`src/ui`)

`src/ui/tokens.ts`:

```ts
/** How long the sign button must be held. */
export const SIGN_HOLD_MS = 1000;
```

`src/ui/components/HoldButton.tsx` (novo, reexportado em `src/ui/index.ts`):

```tsx
export interface HoldButtonProps {
  label: string;
  /** Read by screen readers; says how long to hold. */
  accessibilityHint: string;
  holdMs: number;
  disabled?: boolean;
  loading?: boolean;
  onComplete(): void;
}
// Pressable com accessibilityRole="button", aria-disabled, mesma altura e raio do Button primário.
// onPressIn: inicia Animated.timing(progress, { toValue: 1, duration: holdMs, useNativeDriver: false })
//   (largura da faixa de preenchimento; com useReducedMotion(), sem animação: só um setTimeout de holdMs).
// Ao terminar com o dedo ainda no botão: onComplete() uma vez (ref `fired`).
// onPressOut antes do fim: para a animação e volta progress a 0.
// accessibilityActions={[{ name: "activate" }]} + onAccessibilityAction: activate chama onComplete direto,
//   porque segurar com o VoiceOver é difícil; o toque duplo assina.
// loading: ActivityIndicator no lugar do rótulo, sem aceitar gesto.
```

Cores: fundo `colors.accent` com opacidade reduzida (`withOpacity`) e a faixa que enche em `colors.accent` cheio; texto
`colors.background`, como o `Button` primário. Nenhum hex novo.

`AGENTS.md` § Design system: acrescentar `HoldButton` (botão que confirma ao ser segurado por um tempo, com barra que
enche, ação `activate` para o leitor de tela e sem animação com "reduzir movimento").

### 10.5 App, features e estado

Árvore:

```
app/(onboarding)/contract.tsx                         novo
app/(onboarding)/_layout.tsx                          muda (redirect + Stack.Screen contract)
app/(onboarding)/journey-summary.tsx                  muda (uma linha; ou plan-review.tsx, ver 10.0)
app/(tabs)/insight.tsx                                muda (CommitmentCard)
app/index.tsx                                         sem mudança (entryRoute já recebe o gate)
src/features/onboarding/afterOnboarding.ts            muda
src/features/onboarding/entryRoute.ts                 muda
src/features/onboarding/useOnboardingGate.ts          muda
src/features/onboarding/useContract.ts                novo
src/features/onboarding/ContractOptions.tsx           novo
src/features/onboarding/CommitmentPledgeCard.tsx      novo
src/features/insight/useInsight.ts                    muda
src/features/insight/CommitmentCard.tsx               novo
src/features/celebrations/StreakMilestoneView.tsx     novo
src/features/celebrations/CelebrationHost.tsx         muda
src/features/celebrations/useCelebrationText.ts       muda
src/features/celebrations/marks.ts                    muda
```

`src/features/onboarding/afterOnboarding.ts`:

```ts
export type AfterOnboardingRoute = "/contract";
export type AfterContractRoute = "/reminders" | "/today";

/** The program is saved; the contract and the commitment come before anything else. */
export function routeAfterOnboarding(): AfterOnboardingRoute {
  return "/contract";
}

/** Asks about reminders only while iOS has never been asked; any other answer goes straight to Today. */
export async function routeAfterContract(scheduler: NotificationScheduler): Promise<AfterContractRoute> {
  try {
    return (await scheduler.getPermission()) === "undetermined" ? "/reminders" : "/today";
  } catch {
    return "/today";
  }
}
```

`src/features/onboarding/entryRoute.ts`:

```diff
-export type EntryRoute = "/today" | "/questions" | "/welcome";
+export type EntryRoute = "/today" | "/contract" | "/questions" | "/welcome";
 export interface EntryState {
   hasProgram: boolean;
   hasDraft: boolean;
+  /** The latest program has no contract and Day 66 is not over. */
+  needsContract: boolean;
 }
 export function entryRoute({ hasProgram, hasDraft, needsContract }: EntryState): EntryRoute {
-  if (hasProgram) return "/today";
+  if (hasProgram) return needsContract ? "/contract" : "/today";
   return hasDraft ? "/questions" : "/welcome";
 }
```

`src/features/onboarding/useOnboardingGate.ts`: no `then`, `needsContract: program !== null && needsContract(program, toLocalDate(new Date()))`.

`app/(onboarding)/_layout.tsx`:

```diff
-  if (gate.hasProgram && !gate.hasDraft) return <Redirect href="/today" />;
+  if (gate.hasProgram && !gate.hasDraft && !gate.needsContract) return <Redirect href="/today" />;
 …
       <Stack.Screen name="reminders" options={{ gestureEnabled: false }} />
+      <Stack.Screen name="contract" options={{ gestureEnabled: false }} />
```

`src/features/onboarding/useContract.ts` (esqueleto):

```ts
export type ContractState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | { status: "signed" }
  | {
      status: "ready";
      options: readonly ContractOption[];
      endDate: LocalDate;
      selected: StreakContract | null;
      select(days: StreakContract): void;
      isSaving: boolean;
      saveErrorCode: ErrorCode | null;
      /** Resolves true once saved; a second call while saving does nothing. */
      sign(): Promise<boolean>;
    };
// carrega ProgramRepository.getLatest(); sem programa → error genérico não acontece (o gate impede), tratar como "signed"
// para cair na Hoje, que redireciona para "/" se não houver programa.
// sign: savingRef; new ProgramRepository(db).signContract(program.id, selected, new Date()); trava depois de gravar.
```

`app/(onboarding)/contract.tsx` (esqueleto):

```tsx
export default function ContractScreen() {
  const { t } = useTranslation();
  const contract = useContract();

  if (contract.status === "loading") return <BootLoading />;
  if (contract.status === "error") return <BootError errorCode={contract.errorCode} onRetry={contract.retry} />;
  if (contract.status === "signed") return <Redirect href="/today" />;

  async function handleSign() {
    if (contract.status !== "ready") return;
    if (await contract.sign()) {
      const next = await routeAfterContract(getNotificationScheduler());
      if (router.canDismiss()) router.dismissAll();
      router.replace(next);
    }
  }

  const footer = (
    <>
      {contract.saveErrorCode ? <AppText tone="danger" accessibilityRole="alert">{t(`errors.${contract.saveErrorCode}`)}</AppText> : null}
      {contract.selected === null ? <AppText tone="muted" variant="small">{t("contract.pickFirst")}</AppText> : null}
      <HoldButton
        label={t("contract.sign")}
        accessibilityHint={t("contract.signHint", { seconds: SIGN_HOLD_MS / MS_PER_SECOND })}
        holdMs={SIGN_HOLD_MS}
        disabled={contract.selected === null}
        loading={contract.isSaving}
        onComplete={() => void handleSign()}
      />
    </>
  );

  return (
    <Screen scroll footer={footer}>
      {/* eyebrow, título, intro */}
      <CommitmentPledgeCard endDate={contract.endDate} />
      <ContractOptions options={contract.options} selected={contract.selected} disabled={contract.isSaving} onSelect={contract.select} />
    </Screen>
  );
}
```

`MS_PER_SECOND` como constante local nomeada (ou passar os segundos já calculados de um token).

`ContractOptions`: `SectionLabel` "Meta de dias seguidos", `AppText muted` com `contract.streakIntro` (80%, versão
mínima conta), `View accessibilityRole="radiogroup" accessibilityLabel={t("contract.streakLabel")}` com um `OptionRow`
por opção: `label={t("contract.option", { count: days })}`, `description={t("contract.optionBonus", { xp })}`,
`accessibilityLabel={t("contract.optionA11y", { count: days, xp })}`, `selected={days === selected}`.

`CommitmentPledgeCard`: `Card`, `SectionLabel` `contract.commitmentLabel` (`{ days: PROGRAM_DAYS }`), `AppText
bodyStrong` `contract.commitmentText` (`{ percent, date }` com `percent = Math.round(COMMITMENT_MIN_RATE * 100)` e a
data do Dia 66 por extenso), `AppText muted` `contract.commitmentHow`, `AppText muted small` `contract.commitmentNote`.

`src/features/insight/useInsight.ts`:

```diff
 export interface InsightData {
+  /** null when the commitment was not signed. */
+  commitment: CommitmentProgress | null;
 …
   return {
+    commitment: loaded.program.commitmentSignedAt === null ? null : commitmentProgress(state),
```

`app/(tabs)/insight.tsx`: `{data.commitment ? <CommitmentCard commitment={data.commitment} /> : null}` antes do
`AttributeCard`.

`CommitmentCard`: `Card` + `SectionLabel`; `percent === null` → `insight.commitment.empty`; `finished` →
`insight.commitment.kept` ou `.missed`; senão `insight.commitment.value` + `ProgressBar value={percent / 100}
tone={meetsTarget ? "gold" : "accent"} accessibilityLabel={t("insight.commitment.barA11y", { percent, target })}` +
`insight.commitment.until`.

`src/features/celebrations/marks.ts`: `readMarks` lê `SETTINGS_KEYS.streakMilestoneShownOn` com `parseShownDay`;
`writeMarks` grava quando muda, como `dayCompleteOn`.

`src/features/celebrations/CelebrationHost.tsx`:

```diff
   if (event.kind === "level_up") return <LevelUpView celebration={event} leaving={leaving} onDone={done} />;
+  if (event.kind === "streak_milestone") return <StreakMilestoneView milestone={event} leaving={leaving} onDone={done} />;
   return (<GraduationView … />);
```

`useCelebrationText`: `a11y("streak_milestone")` → `celebrate.milestone.a11y`; `milestoneEyebrow`,
`milestoneTitle(count)`, `milestoneBody` (com `DAY_STREAK_MIN_RATE`), `milestonePill(days)`,
`milestonePillA11y(days, reached)`, `milestoneBonusLabel`, `milestoneBonusValue(xp)`.

`StreakMilestoneView`: `CelebrationScreen` com o fundo de §7.3, herói `CelebrationGlow` + `PopIn` + `FlameIcon`
(`colors.gold`) + número; `align="center"`; filhos: a linha de `Pill` e o `StatTile` dourado do bônus. Tamanho do
número e da chama: tokens existentes de celebração; token novo só se o desenvolvedor não achar um que sirva, e aí
entra no `tokens.ts`.

### 10.6 i18n

pt-BR (en ao lado, mesma árvore):

```ts
contract: {
  eyebrow: "Último passo",                                   // "Last step"
  title: "Seu compromisso",                                  // "Your commitment"
  intro: "Duas escolhas antes de começar. Nenhuma delas muda o plano.", // "Two choices before you start. Neither changes the plan."
  commitmentLabel: "Compromisso dos {{days}} dias",          // "{{days}}-day commitment"
  commitmentText: "Vou cumprir pelo menos {{percent}}% do meu plano até {{date}}.", // "I will complete at least {{percent}}% of my plan by {{date}}."
  commitmentHow: "Conta cada quest agendada nos dias que já passaram. A versão mínima vale como feita; pular conta como não feita.", // "Every quest scheduled on past days counts. The minimal version counts as done; a skip counts as not done."
  commitmentNote: "Não vale XP. O andamento fica no Insight.", // "It earns no XP. Track it on Insight."
  streakLabel: "Meta de dias seguidos",                      // "Days-in-a-row goal"
  streakIntro: "Conta todo dia com pelo menos {{percent}}% das quests feitas, mesmo só com as versões mínimas. Ao bater a meta, você ganha o bônus.", // "Every day with at least {{percent}}% of the quests done counts, even with just the minimal versions. Reach the goal to earn the bonus."
  option_one: "{{count}} dia",                               // "{{count}} day"
  option_other: "{{count}} dias",                            // "{{count}} days"
  optionBonus: "+{{xp}} XP de bônus",                        // "+{{xp}} XP bonus"
  optionA11y_one: "{{count}} dia seguido, bônus de {{xp}} XP",   // "{{count}} day in a row, {{xp}} XP bonus"
  optionA11y_other: "{{count}} dias seguidos, bônus de {{xp}} XP", // "{{count}} days in a row, {{xp}} XP bonus"
  pickFirst: "Escolha uma meta para assinar.",               // "Pick a goal to sign."
  sign: "Segure para assinar",                               // "Hold to sign"
  signHint_one: "Segure por {{count}} segundo para assinar o compromisso e a meta.",   // "Hold for {{count}} second to sign the commitment and the goal."
  signHint_other: "Segure por {{count}} segundos para assinar o compromisso e a meta.", // "Hold for {{count}} seconds to sign the commitment and the goal."
},
celebrate: {
  milestone: {
    a11y: "Marco de streak",                                 // "Streak milestone"
    eyebrow: "Marco de streak · contrato cumprido",          // "Streak milestone · contract kept"
    title_one: "{{count}} dia seguido",                      // "{{count}} day in a row"
    title_other: "{{count}} dias seguidos",                  // "{{count}} days in a row"
    body: "Dias com pelo menos {{percent}}% das quests feitas, versões mínimas incluídas. O streak segue contando daqui.", // "Days with at least {{percent}}% of the quests done, minimal versions included. Your streak keeps counting from here."
    pill: "{{days}}",
    pillReachedA11y: "{{days}} dias, atingido",              // "{{days}} days, reached"
    pillOpenA11y: "{{days}} dias",                           // "{{days}} days"
    bonusLabel: "Bônus",                                     // "Bonus"
    bonusValue: "+{{xp}} XP",
  },
},
insight: {
  commitment: {
    label: "Compromisso dos {{days}} dias",                  // "{{days}}-day commitment"
    value: "{{percent}}% do plano · meta {{target}}%",       // "{{percent}}% of the plan · goal {{target}}%"
    until: "Até {{date}}",                                   // "Until {{date}}"
    empty: "Conta a partir do fim do Dia 1.",                // "Counts once Day 1 is over."
    kept: "Compromisso cumprido: {{percent}}% do plano",     // "Commitment kept: {{percent}}% of the plan"
    missed: "Compromisso não cumprido: {{percent}}% de {{target}}%", // "Commitment missed: {{percent}}% of {{target}}%"
    barA11y: "{{percent}}% do plano cumprido, meta de {{target}}%", // "{{percent}}% of the plan done, goal {{target}}%"
  },
},
```

Textos próprios; nenhum vem do app de referência. Rodar `/i18n-sync` e o `parity.test.ts`.

### 10.7 Docs

- `docs/SCREENS.md` (só as linhas desta feature; o arquivo tem mudanças de outras specs no working tree):
  linha `Contract` com rota `(onboarding)/contract` e "assinado segurando o botão"; `StreakMilestone` com "fila do
  `CelebrationHost`" e "só o marco do contrato"; `Insight` com "compromisso dos 66 dias no topo"; diagrama
  "Primeiro uso" com `JourneySummary --> Contract`; o parágrafo "Até a `milestones` criar o `Contract`…" passa a
  descrever `Contract → NotifPermission` e a abertura no `Contract` de um programa sem contrato; tabela "Marcos":
  "Streak geral chega ao contrato escolhido".
- `AGENTS.md` § Design system: `HoldButton`.
- `docs/PENDING.md`: MS-P1 e MS-P2 (abaixo), copiadas pelo `/review`.
- Não editar `PRODUCT-SPEC.md` nem `KNOWLEDGE-BASE.md` (MS-Q1).

### 10.8 Ordem de implementação e commits

1. `feat(engine): add streak contract options and when to ask for one`: `types.ts` (`ContractOption`),
   `xp/contract.ts`, `xp/index.ts`, `contract.test.ts`.
2. `feat(engine): measure the 66-day commitment`: `constants.ts`, `types.ts` (`CommitmentProgress`),
   `insight/commitment.ts`, `insight/index.ts`, `commitment.test.ts`.
3. `feat(engine): celebrate the streak contract milestone`: `xp/celebrations.ts`, `xp/index.ts`,
   `celebrations.test.ts` (e `xp.test.ts` se entrar caso novo).
4. `feat(data): save the streak contract with the commitment signature`: `0007_commitment.ts`, `migrations/index.ts`,
   `programMapper.ts`, `ProgramRepository.ts`, `backup/schema.ts`, `backup/upgrade.ts`, testes e fixtures.
5. `feat(data): add the shown streak milestone setting`: `SettingsRepository.ts`.
6. `feat(ui): add a hold-to-confirm button`: `tokens.ts`, `HoldButton.tsx`, `ui/index.ts`.
7. `feat(app): ask for the streak contract and the commitment after onboarding`: `afterOnboarding.ts`, `entryRoute.ts`,
   `useOnboardingGate.ts`, `useContract.ts`, `ContractOptions.tsx`, `CommitmentPledgeCard.tsx`, `contract.tsx`,
   `(onboarding)/_layout.tsx`, `journey-summary.tsx` (ou `plan-review.tsx`), testes de `entryRoute` e `afterOnboarding`.
8. `feat(app): show the streak milestone celebration`: `marks.ts`, `StreakMilestoneView.tsx`, `CelebrationHost.tsx`,
   `useCelebrationText.ts`, testes de `marks` e `celebrate`.
9. `feat(app): show the commitment progress on Insight`: `useInsight.ts`, `CommitmentCard.tsx`, `insight.tsx`.
10. `feat(i18n): add contract, milestone and commitment texts`: `pt-BR.ts`, `en.ts`.
11. `docs(claude): list the hold button`: `AGENTS.md`. `docs(docs): contract and milestone in the screen map`:
    `docs/SCREENS.md`, `docs/PENDING.md`.
12. `docs(features): milestones`.

O nome da branch e a ordem final são do `revisor-codigo`.

## 11. Fatia 2 (esboço, para outra rodada do `/analyze`)

Não entra nesta rodada. Fica registrado o que a análise já achou, para a próxima não começar do zero.

**2a. Troca de fase (pequena).**

- Regra: na primeira abertura a partir do Dia 22 e do Dia 45, uma tela explica a fase que começa (PRODUCT-SPEC § Fases
  › Troca de fase visível). Motor: `phaseChangeDue(program, today, shown)` devolve `"building"`,
  `"consolidation"` ou `null`, a partir de `programPhase(programDayNumber(...))` (`weeks.ts:88`). Se a pessoa só abre
  no Dia 24, mostra no Dia 24.
- Marca: chave em `settings` com o início do programa e a última fase mostrada (ex.: `"2026-11-11:building"`), para
  zerar no ciclo seguinte.
- Gatilho: ao focar a Hoje (`useFocusEffect`), depois da revisão pendente; entra na mesma fila de celebrações, no fim
  da ordem (dia, nível, streak, fase).
- Insight: rótulo "Dia N de 66 · {fase}" acima do título, como o artboard (`Insight.dc.html`), a partir de
  `programSummary` (`xp/summary.ts:24`).
- Texto de cada fase: o que muda (construção: até `MAX_NEW_QUESTS` quests novas; consolidação: sem quests novas, metas
  chegam ao alvo). Arte: cenas de fase (lote 11) não existem; usa cena de quest, como manda a spec.

**2b. Dia 66 e ciclo 2 (média a grande).**

- `CycleEnd`: nível, total feito, hábitos formados (`formedHabits`, `insight/formed.ts`), compromisso cumprido ou não
  com a porcentagem (`commitmentProgress` com `finished = true`, já entregue na fatia 1), quests que seguem.
- "Começar o ciclo 2" pede função nova no motor: montar o plano seguinte com as quests não graduadas, partindo das
  metas atingidas, âncoras mantidas, Dia 1 no dia da confirmação (ou com a janela da JS). Pede gravação em
  transação (programa novo, `quests_state`, semana 1) e passa pelo `Contract` de novo (MS-R2 já cobre: programa novo
  sem contrato). "Refazer o questionário antes" reaproveita `useRedoQuestionnaire`.
- Hoje: o texto `today.empty.finished` e o botão "Novo ciclo" (`today.tsx:194-198`) dão lugar ao `CycleEnd`.
- Pergunta para a próxima rodada: a rampa das quests que seguem recomeça das versões mínimas (KB-4) ou da meta
  atingida (PRODUCT-SPEC § Fases diz "partindo das metas atingidas")?
- Nota para a F9: a conclusão automática pelo Apple Health também pode pagar o marco do contrato; a celebração
  precisa passar pelo mesmo `completionCelebrations`.

## Pendências manuais

- **MS-P1. Exportar um backup antes de instalar a versão com o contrato** (origem `milestones`; quando: antes de abrir
  a versão nova no iPhone). Por quê: a migration 0007 acrescenta uma coluna em `programs`. Ela não reescreve nada, mas
  é a primeira migration desde a 0006 e a regra do repo pede backup antes de toda migration. Como: Ajustes → Exportar
  backup → salvar no Arquivos; depois abrir a versão nova.
- **MS-P2. Conferir no iPhone o contrato e o gesto de assinar** (origem `milestones`; quando: depois do `/test`, no
  Expo Go). Por quê: o toque longo real, o VoiceOver e o programa já gravado no aparelho não são medidos no navegador.
  Como: abrir o app com o programa atual e ver se abre no "Seu compromisso"; segurar "Segure para assinar" e soltar
  antes de 1 s (não assina), depois segurar até o fim (assina e vai para a Hoje); com o VoiceOver ligado, tocar duas
  vezes no botão e ver que assina; com "Reduzir movimento" ligado, ver que a barra não anima e segurar ainda assina.

O `/review` copia para `docs/PENDING.md`.

## Pós-entrega

- O Expo Go pega a mudança sozinho; sem módulo nativo novo, sem build novo.
- Migration 0007: backup antes (MS-P1).
- Sem permissão nova do iOS.
- Rollback: reverter os commits não desfaz a coluna. A versão anterior lê `programs` com `SELECT` de colunas nomeadas
  (`ProgramRepository.ts:86`), então a coluna a mais não atrapalha. O backup exportado pela versão nova (versão 7)
  não importa na versão antiga (`BACKUP_FROM_NEWER_APP`); para voltar com dados, usar o backup da MS-P1.

## Perguntas em aberto

| # | Pergunta | Opções | Adotada | Por quê |
|---|----------|--------|---------|---------|
| MS-Q1 | Aprovar o texto proposto ao PRODUCT-SPEC § XP › Streaks (item "Compromisso dos 66 dias") e § Fases › Ciclo seguinte ("zeram… o contrato e o compromisso")? Texto completo no fim de `specs/milestones.md` | Aprovar como está · ajustar · não aprovar | Código segue o texto proposto, com `COMMITMENT_MIN_RATE = 0.7` provisória | Regra sem origem no PRODUCT-SPEC; a política proíbe editar o arquivo. A spec pedia o texto aprovado antes do `/analyze`; o orquestrador mandou seguir com a constante provisória. Recomendação: aprovar |
| MS-Q2 | Compromisso na mesma tela do contrato? | Mesma tela · tela separada | Mesma tela, compromisso em cima e meta embaixo | Recomendação da spec; as duas são escolhas de início |
| MS-Q3 | Como é a assinatura, sem desenho? | Segurar ~1 s com barra enchendo · digitar o nome · toque simples | Segurar 1 s (`SIGN_HOLD_MS`), com toque duplo do VoiceOver assinando direto | Recomendação da spec. Recomendação: ver o print do `/test` e, se quiser, desenhar o artboard quando o protótipo for atualizado |
| MS-Q4 | No ciclo 2 o compromisso é assinado de novo? | Sim · não | Sim. No refazer já acontece nesta fatia (programa novo sem contrato passa pelo `Contract`); no ciclo 2, na fatia 2 | Recomendação da spec |
| MS-Q5 | Meta fixa em 70% ou escolhida? | Fixa · escolher | Fixa | Recomendação da spec; uma escolha a mais não muda o plano |
| MS-Q6 | Programa em andamento sem contrato (o seu, gravado antes desta versão): pedir o contrato na próxima abertura? | Pedir ao abrir enquanto o Dia 66 não passou · só no próximo refazer | Pedir ao abrir (MS-D3) | Também cobre quem fecha o app no meio do contrato. Se o streak já passou da meta escolhida, o bônus sai na próxima conclusão. Recomendação: manter |
| MS-Q7 | A tela do contrato vem com uma meta marcada? | Nenhuma · 14 (exemplo do artboard) · 7 | Nenhuma; o botão espera a escolha | Contrato pede escolha explícita. Recomendação: manter |
| MS-Q8 | A tela do marco mostra o "próximo marco"? | Não, só os já passados · "Próximo marco: 30" como o artboard | Só os já passados (MS-D10) | Só o marco do contrato paga; anunciar o próximo prometeria algo que o app não faz. Recomendação: manter; se quiser marcos depois do contrato, é regra nova no PRODUCT-SPEC |
| MS-Q9 | O marco pago ao completar o dia de ontem abre a tela? | Abre · só paga, como o "Dia completo" de ontem | Abre (MS-D9) | É uma vez por programa e é a recompensa escolhida. Recomendação: manter |
| MS-Q10 | Onde fica o compromisso no Insight? | Primeiro card · depois da constância | Primeiro card | Mais visível. Recomendação: manter |
| MS-Q11 | A fatia 2 entra nesta rodada? | Só a fatia 1 · fatia 1 + 2a (fases) · tudo | Só a fatia 1; 2a e 2b voltam ao `/analyze` | O Dia 66 com ciclo 2 tem o tamanho da fatia 1 e uma pergunta de regra aberta (rampa das quests que seguem). Recomendação: próxima rodada com 2a; 2b depois de decidir a rampa |
