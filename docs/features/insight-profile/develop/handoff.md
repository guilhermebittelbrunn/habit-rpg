# Handoff: insight-profile (F5, Insight e Perfil)

Implementação do plano `analyze/plan.md` em rodada autônoma do `/cycle` (2026-11-10). Ordem seguida: engine, ui,
app, i18n, docs. Nada em `src/data` nem em `src/health`, nenhuma migration, nenhuma dependência nova. Sem branch e
sem commit.

## Blueprint → arquivos

### Arquivos novos

| Camada | Arquivo | Papel |
|--------|---------|-------|
| engine | `src/engine/insight/rates.ts` | `completionHistory` e o tipo `InsightInput` (R173 a R175) |
| engine | `src/engine/insight/calendar.ts` | `questCalendar` (R178) |
| engine | `src/engine/insight/attributes.ts` | `attributeInsight` (R176, R177) |
| engine | `src/engine/insight/formed.ts` | `formedHabits` (R179) |
| engine | `src/engine/insight/index.ts` | exports públicos |
| engine | `src/engine/__tests__/insight.test.ts` | 31 testes, R173 a R179, determinismo e entrada inválida |
| ui | `src/ui/components/CalendarGrid.tsx` | `CalendarGrid` e `CalendarCell` (a célula também serve de amostra na legenda) |
| app | `src/features/insight/useInsight.ts` | caso de uso "ver o Insight": programa, perfil, taxas, atributos, escala do radar, `calendar(questId)` |
| app | `src/features/insight/useInsightText.ts` | textos montados (taxa, linha de atributo, dias da semana, rótulos de acessibilidade) e `calendarDate` |
| app | `src/features/insight/PillarRadarCard.tsx`, `AttributeCard.tsx`, `RateList.tsx`, `QuestHistory.tsx`, `ChartLegend.tsx` | componentes da tela |
| app | `src/features/insight/radarSize.ts` | largura do radar dentro de um card (não estava no plano, ver desvios) |
| app | `src/features/profile/useProfileOverview.ts` | caso de uso "ver o Perfil": nível, XP total, sequência, hábitos formados |
| app | `src/features/profile/ProfileStats.tsx`, `FormedHabitList.tsx` | componentes da tela |

### Arquivos commitados que a F5 mudou

| Arquivo | Trecho da F5 |
|---------|--------------|
| `app/(tabs)/insight.tsx` | tela inteira: estados carregando, erro, sem programa e conteúdo; chip escolhido em `useState` |
| `app/(tabs)/profile.tsx` | tela inteira: mesmos estados; "Ajustes" no vazio e no conteúdo |

### Arquivos que já estavam alterados ou novos sem commit (épico, F2, F3, F4) e que a F5 mudou

Lista conferida com `cmp` contra `.context/checkpoints/05-weekly-review/files/` (loop sobre `FILES.txt`): são
exatamente estes 10 e nenhum outro arquivo do checkpoint mudou.

| Arquivo | Trecho da F5 |
|---------|--------------|
| `src/engine/types.ts` | no fim do arquivo: `CompletionRate`, `WeekCompletion`, `PillarCompletion`, `CompletionHistory`, `CALENDAR_DAY_STATUSES`, `CalendarDayStatus`, `CalendarDay`, `CalendarWeek`, `QuestCalendar`, `AttributeInsight`, `FormedHabit` |
| `src/ui/components/RadarChart.tsx` | prop `layers` (`RadarLayer`, contorno embaixo e tracejado em cima, sem pontos); anéis com chave pela posição |
| `src/ui/tokens.ts` | `RADAR_DASH_PATTERN`, `RADAR_LAYER_STROKE_WIDTH`, `CHART_SCALE_STEP`, `CALENDAR_CELL_MAX_SIZE`, `CALENDAR_ROW_LABEL_WIDTH`, `CALENDAR_CELL_RADIUS`, `LEGEND_SWATCH_SIZE` |
| `src/ui/index.ts` | export de `CalendarGrid` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | árvores `insight.*` e `profile.*` (as chaves antigas `title`, `empty`, `openSettings` ficaram iguais); `today.header.streakValue_zero` e `today.quest.streak_zero` |
| `src/i18n/__tests__/engineKeys.test.ts` | import de `CALENDAR_DAY_STATUSES` e o teste "todo estado do calendário de quest tem legenda" |
| `AGENTS.md` | linha `insight/` na árvore do motor; `RadarChart` com camadas e `CalendarGrid` no design system |
| `docs/ARCHITECTURE.md` | item 8 do fluxo principal (Insight e Perfil); "Lembretes" passou a ser o item 9 |
| `docs/PENDING.md` | item novo "Abrir Insight e Perfil no Expo Go" (P8); "quando" das skills de design passou para "antes da próxima tela nova (F7)" e a F5 entrou na lista das telas feitas sem elas |

`src/data/*`, `src/health/*`, `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/_layout.tsx` e
`app/(onboarding)/result.tsx` não mudaram.

## Regras do motor: regra → constante → teste

Todos em `src/engine/__tests__/insight.test.ts`.

| Regra | Constante | Testes |
|-------|-----------|--------|
| R173 taxa da semana nos dias encerrados (provisória, Q68) | nenhuma | "conta só os dias antes de hoje", "Dia 1 não tem semana", "semana pulada usa o plano em vigor", "semana revisada passa a usar o próprio plano", "quest pausada deixa de contar depois de status_since", "pulada conta como não feita", "quest flexível conta só os dias sugeridos", "semana toda feita é 100% e semana sem conclusão é 0%", "Dia 67 fecha as 10 semanas sem em andamento", "depois do Dia 66 nenhum dia fora do programa entra" |
| R174 taxa por pilar | `PILLARS` | "agrupa pelo pilar do catálogo", "os 7 pilares aparecem na ordem de PILLARS e pilar sem quest fica nulo", "a soma dos pilares é igual à soma das semanas" |
| R175 porcentagem por `ratePercent` | nenhuma | "39 de 49 mostra 79" |
| R176 atributos de hoje | `ATTRIBUTE_POINTS_PER_COMPLETION` (via `currentAttributes`) | "atributos de hoje somam as conclusões do programa" |
| R177 projeção com a semana em vigor; `null` depois do Dia 66 | `PROGRAM_DAYS` (via `projectDay66Attributes`) | "projeção usa a semana em vigor hoje", "semana sem revisão projeta o plano da última semana gravada", "no Dia 66 a projeção soma só o que falta hoje", "depois do Dia 66 não há projeção" |
| R178 calendário da quest | `PROGRAM_DAYS`, `DAYS_PER_WEEK` (via `weekDates`, `lastWeekNumber`) | "feita, não feita, hoje, futuro e sem a quest", "a versão mínima conta como feita", "quest graduada fica sem a quest depois de status_since", "quest de sugestão começa sem a quest antes do startDate", "a semana 10 tem 3 dias", "no Dia 67 nenhuma célula é hoje nem futuro", "quest fora do programa lança INVALID_PROGRESS_INPUT" |
| R179 hábitos formados | nenhuma | "lista só as graduadas, pela data e pela ordem do plano", "sem graduada a lista fica vazia" |

Mais três testes de determinismo e entrada inválida (hoje `2026-02-30` nas três funções, programa com fim antes do
início). Nenhuma função lê relógio: `today` chega do `useCurrentDate` pelo hook.

## Schema

Nenhuma migration. A F5 só lê `programs`, `quests_state`, `plan_weeks`, `completions`, `profiles` e `xp_ledger`
pelos repositórios que já existiam. Dado existente não muda.

## Códigos de erro

Nenhum código novo. Quest fora do programa, data inválida e programa inválido lançam `INVALID_PROGRESS_INPUT`, que
já tem `errors.INVALID_PROGRESS_INPUT` nos dois idiomas. Com a tabela `profiles` renomeada, `getLatest` lança erro
cru do SQLite e a tela mostra `errors.UNKNOWN` ("Algo deu errado."), igual à F4.

Chaves novas nos dois idiomas: medido por `parity.test.ts` (mesmas chaves e mesmas interpolações) e pelo teste novo
de `engineKeys.test.ts`.

## Desvios em relação ao plano

Nenhuma decisão do plano estava errada a ponto de exigir correção. Os desvios são de detalhe:

1. **Anéis do `RadarChart` com chave pela posição.** A chave era o raio do anel; quando a largura não deixa espaço
   para o radar, os quatro anéis têm raio 0 e o React acusa "two children with the same key". No smoke, o erro
   aparecia ao mudar o viewport para 120 px de largura (e no `screenshot --full` do `agent-browser`) e sumiu depois
   da troca. O desenho não muda. Era um defeito latente da F2, num arquivo que a F5 já alterava.
2. **Visual de duas células do calendário.** O plano pedia "futuro = vazio" e "sem a quest = `surface` com borda
   `border`". Dentro de um `Card` (fundo `surface`), "sem a quest" ficaria com a mesma forma de "não feita"
   (contorno), e a amostra "futuro" da legenda ficaria invisível. Ficou: sem a quest = quadrado preenchido com
   `colors.border` (apagado); futuro = contorno fino `colors.border`. Feita, não feita e hoje seguem o plano. Token
   novo `CALENDAR_CELL_RADIUS` (4) para o canto das células.
3. **Radares dentro de cards.** A largura é `min(janela − 4 × space[4], RADAR_MAX_SIZE)` (padding da tela e do
   card), num helper `src/features/insight/radarSize.ts` usado pelos dois cards. O espaço dos rótulos
   (`RADAR_LABEL_SPACE`) não muda; só o raio fica menor.
4. **Chaves de i18n a mais que a §10.6:** `insight.pillars.valueA11y` com `{{max}}` (vem de `PILLAR_SCALE`, em vez
   do 100 escrito no texto), `insight.attributes.legendFinal` (legenda "Final" depois do Dia 66),
   `insight.rates.nothingScheduledA11y`, `insight.rates.noPillarQuestsA11y` e `profile.level.a11y`.
5. **Taxas sem dia encerrado.** No Dia 1 os dois cards (semana e pilar) mostram "As taxas aparecem depois do
   primeiro dia do programa.", em vez de 7 pilares com "Sem quests deste pilar", que seria falso.
6. **`profile.streak.hint`** aparece embaixo dos três quadros do Perfil, com `DAY_STREAK_MIN_RATE` interpolado.

Para o `/test`: o critério T9 diz que, no calendário da quest graduada, "dias depois do Dia 14 ficam sem a quest".
Com a receita da §10, a água já tem conclusões semeadas na semana 3, e `done` vem antes de `off` em `statusOf`
(como o próprio plano diz na §10.9). Nesses dias a célula fica "feita"; só os dias sem conclusão depois do Dia 14
ficam "sem a quest". Não é defeito do código; o critério precisa dessa ressalva.

## Decisões em aberto e bloqueios

Nenhum bloqueio. Seguem abertas, sem mudança: Q67 (dois radares), Q68 (só dias encerrados), Q69 (pulada = não
feita, mínima = feita), Q70 (marcação diária das graduadas fora), e as herdadas Q38, Q41, Q44, Q56, Q58, Q60, Q63 a
Q66.

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` | Biome "Checked 231 files … No fixes applied"; `tsc --noEmit` sem erro; Vitest 31 arquivos, 832 testes passando |
| `pnpm exec vitest run src/engine` | 14 arquivos, 671 testes |
| `pnpm exec vitest run src/engine/__tests__/insight.test.ts src/i18n` | 4 arquivos, 55 testes (31 do Insight, 24 de i18n) |

A suíte saiu de 800 para 832 testes (+32: 31 do motor, 1 de i18n). Nenhum teste existente foi removido, editado
ou afrouxado.

### Smoke local (não é validação)

`CI=1 pnpm web` subido por mim (porta 8081 estava livre), sessão `f5dev` do `agent-browser`, programa criado pelo
console. Vi, em en e pt-BR: Insight e Perfil sem programa com o texto de vazio; Dia 1 com "+0", projeção maior que
o Dia 1 e taxas com o texto de vazio; Dia 22 com as semanas 1 a 3 semeadas (23/23, 16/23 = 69%, 23/23) e pilares
somando 62 de 69, igual às 62 linhas de `completions`; Perfil com XP 0 igual a `SUM(amount)`, "7 days", "0 dias"
depois de apagar o Dia 21, "Formado em 2 de nov." depois do `UPDATE` de graduação; Dia 67 com "Final", sem
projeção e 10 semanas sem "em andamento"; tela de erro com `profiles` renomeada e "Tentar de novo" carregando
depois de restaurar; calendário a 375 × 667 sem rolagem horizontal (`scrollWidth` 375). Nada disso conta como
verificado. Servidor encerrado pelo PID (o processo `expo start` ignorou o SIGTERM e saiu com SIGKILL, só ele,
conferido pela linha de comando); `lsof -ti tcp:8081` vazio no fim. Screenshots só em `/tmp`, apagados.

## A verificar no `/test`

Os critérios T1 a T20 do plano estão todos sem medição. Receitas e cuidados encontrados no smoke:

**Servidor.** Com `CI=1` o Metro não observa arquivos: mudança de código só entra reiniciando o `pnpm web`.

**Chegar a um programa pelo console.** Os ids dos módulos mudam a cada bundle; ache pelo `verboseName`:

```js
(() => { const out = {}; for (const [id, m] of __r.getModules()) { const n = m.verboseName || "";
  if (/src\/(data\/openDatabase|engine\/questionnaire\/index|engine\/profile\/index|engine\/planner\/index|data\/repositories\/OnboardingRepository)\.ts$/.test(n)) out[n] = id; }
  return JSON.stringify(out); })()
```

Depois, com os ids no lugar de `<db>`, `<q>`, `<p>`, `<pl>`, `<repo>`:

```js
(async () => {
  const db = await __r(<db>).openDatabase();
  const answers = { A1: "neutral", A2: ["health", "career"], B1: "gain_strength", B2: "beginner", B3: "no_time",
    B4: ["none"], B5: ["none"], F1: "concentration", V1: ["none"], S1: "good", S2: "wake_earlier", S3: "between_7_8",
    S4: "healthy", S5: "very", S6: "need_structure", S7: 7, S8: "gradual", S9: "min_30", S10: "morning",
    S11: ["wake_up", "breakfast"] };
  const now = new Date(); const pad = (n) => String(n).padStart(2, "0");
  const startDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const signals = __r(<q>).deriveSignals(answers);
  const profile = __r(<p>).buildProfile({ signals, baseline: null });
  const plan = __r(<pl>).buildPlan({ signals, profile, baseline: null, medianWakeTime: null, startDate });
  return JSON.stringify(await new (__r(<repo>).OnboardingRepository)(db).complete({ answers, profile, baseline: null, plan }, now));
})()
```

Esse perfil gera `water`, `social_media`, `wake_on_time` (dias 1 a 5, então o Dia 1 é "sem a quest") e `reading`,
foco em Corpo e nenhuma quest de Corpo (bom para T7). SQL pelo mesmo console:
`(await __r(<db>).openDatabase()).run(sql, [])` e `.all(sql, [])`.

**Semanas 1 a 3 (Dia 22).** Com o programa recém-criado, rode as três linhas de recuo de 21 dias da §10 do plano,
o `INSERT` das semanas 1 a 3 e o `DELETE` da água na semana 2. Valores esperados com esse perfil: semanas 23/23
(100%), 16/23 (69%), 23/23 (100%); pilares Sono 15/15, Alimentação 14/21 (66%), Garra 33/33, os outros quatro com
"Sem quests deste pilar". Para T6 no Dia 23, recue mais 1 dia nas três tabelas e desloque as conclusões junto
(`UPDATE completions SET date = date(date, '-1 day')`), senão elas ficam um dia fora do lugar.

**Graduada (T9).** O `UPDATE` da §10. Lembrete do desvio acima: dias da semana 3 com conclusão semeada continuam
"feita".

**Dia 67 (T11).** Recue 66 dias a partir do Dia 1. Partindo do Dia 22, recue mais 45 nas três tabelas, em
`quests_state.status_since` (quando não nulo) e em `completions.date`.

**Erro de leitura (T13).** `ALTER TABLE profiles RENAME TO profiles_off;`, recarregar, conferir a tela de erro;
`ALTER TABLE profiles_off RENAME TO profiles;` e tocar em "Tentar de novo". A mensagem esperada é a de
`errors.UNKNOWN`.

**Zero da sequência (T14 e T5).** Apagar as conclusões de ontem
(`DELETE FROM completions WHERE date = date('now','localtime','-1 day')`) leva a sequência a 0.

**Cuidados com a ferramenta.**
- Recarregue com `agent-browser reload`. Abrir outra URL com `open` na mesma sessão deu `DB_OPEN_FAILED` ("Couldn't
  open the app data.") uma vez; navegar pelas abas não.
- Clique nos chips do histórico só depois de `scrollintoview`: sem isso o clique não marcou o chip.
- `screenshot --full` muda o viewport por um instante e re-renderiza a tela; não use o print cheio como medida de
  layout em 375 × 667.

Ficaram sem nenhuma olhada no smoke: T4 (conclusão na Hoje refletindo no Insight), T6 no Dia 23, T15 (radar do
resultado da F2), T16 com os `StatTile` em pt-BR a 375 × 667, T18 no VoiceOver, T19 (virada do dia) e T20 (toques
rápidos nos chips).

## Pendências manuais novas

- P8, "Abrir Insight e Perfil no Expo Go", já gravada em `docs/PENDING.md` com o texto da §10.10 do plano.
- O item das skills de design continua aberto, com o "quando" atualizado para antes da F7.
