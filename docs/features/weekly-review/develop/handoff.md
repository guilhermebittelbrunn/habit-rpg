# Handoff: weekly-review (F4, revisão semanal)

Implementação do plano `analyze/plan.md` em rodada autônoma do `/cycle` (2026-11-10). Ordem seguida: engine,
data, health, app, i18n, docs. Nenhuma migration, nenhuma dependência nova, nada em `src/ui`. Sem branch e sem
commit.

## Blueprint → arquivos

### Arquivos novos

| Camada | Arquivo | Papel |
|--------|---------|-------|
| engine | `src/engine/progression/pending.ts` | `lastFinishedWeek`, `reviewedWeekPlan`, `pendingReview` (R165 a R167) |
| engine | `src/engine/progression/cards.ts` | `ratePercent` (R170), `reviewCards` com `advanceHold` (R169) |
| engine | `src/engine/progression/choices.ts` | `reviewChoicesOf`, `takenQuestIds`, `swapOptionsFor`, `canAcceptSuggestion` (R171) |
| engine | `src/engine/__tests__/weeklyReview.test.ts` | 41 testes, R165 a R171 |
| health | `src/health/sleep.ts` | `meanSleepHours` (R172) |
| health | `src/health/__tests__/sleep.test.ts` | 3 testes, R172 |
| state | `src/state/review.ts` | store de sessão: entrada carregada, notas, decisões, sugestão aceita, adiamento |
| app | `src/features/review/loadReviewInput.ts` | lê programa, revisão pendente, semana anterior, respostas, perfil e sono |
| app | `src/features/review/useWeeklyReview.ts` | caso de uso "abrir a revisão" (notas) |
| app | `src/features/review/useReviewResult.ts` | caso de uso "ver o resultado" (recalcula a cada nota ou escolha) |
| app | `src/features/review/useSaveReview.ts` | caso de uso "confirmar", com trava contra toque repetido |
| app | `src/features/review/useReviewGate.ts` | decide se a Hoje redireciona para a revisão ou mostra o lembrete |
| app | `src/features/review/useReviewText.ts` | textos do resultado, da meta e das explicações |
| app | `src/features/review/ReviewNotesCard.tsx`, `ReviewResultCard.tsx`, `SuggestionCard.tsx`, `ReviewReminder.tsx`, `ReviewError.tsx` | componentes da feature |
| app | `src/features/today/useGoalText.ts` | formatação da meta, antes interna a `useQuestText` (D145) |
| app | `app/review/_layout.tsx`, `app/review/index.tsx`, `app/review/result.tsx` | rotas `/review` e `/review/result` |

### Arquivos que já estavam alterados ou novos sem commit (épico, F2, F3) e que a F4 mudou

Lista conferida contra `.context/checkpoints/04-today-screen/files/` com `cmp`: são exatamente estes 19 e nenhum
outro arquivo do checkpoint mudou.

| Arquivo | Trecho da F4 |
|---------|--------------|
| `src/engine/types.ts` | `ADVANCE_HOLDS`, `AdvanceHold`, `PendingReview`, `WeekGoalView`, `ReviewCard`, `QuestDecision`; comentário de `QuestReview.swapOptions` |
| `src/engine/progression/weeks.ts` | `weekLastDay` (era `lastDayOf`, privada em `review.ts`) |
| `src/engine/progression/review.ts` | usa `weekLastDay`; `swapOptions` também com `askToChange` (R168) |
| `src/engine/progression/index.ts` | exports de `pending`, `cards`, `choices` e `weekLastDay` |
| `src/data/mappers/programMapper.ts` | `rowToStoredPlanWeek` lê `rampSteps` ausente como 0 (D132) |
| `src/data/__tests__/ProgramRepository.test.ts` | teste "item gravado sem rampSteps volta com rampSteps 0" |
| `src/data/__tests__/ReviewRepository.test.ts` | teste "salvar a revisão da semana 3 montada sobre o plano da semana 1 grava a semana 4" |
| `src/health/MockHealthProvider.ts` | cenário `shortSleep` (`SHORT_SLEEP_DELAY_MINUTES = 120`), deitar depois da meia-noite |
| `src/health/__tests__/MockHealthProvider.test.ts` | 3 testes novos; o nome "aceita os 4 cenários" virou "aceita os 5 cenários" |
| `src/health/index.ts` | export de `meanSleepHours` |
| `app/_layout.tsx` | `Stack.Screen name="review"` |
| `app/(tabs)/today.tsx` | `useReviewGate`, redireção para `/review` e `ReviewReminder` entre o navegador e o check-in |
| `src/features/today/useTodayQuests.ts` | campo `review: PendingReview \| null` (lê `getLastReviewedWeek`) |
| `src/features/today/useQuestText.ts` | usa `useGoalText` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | árvore `review.*` |
| `src/i18n/__tests__/engineKeys.test.ts` | 2 checagens: `review.outcomes.*` e `review.holds.*` |
| `docs/ARCHITECTURE.md` | item 7 do fluxo principal |
| `docs/PENDING.md` | item novo da primeira revisão no Expo Go (P7); "quando" das skills de design passou para antes da F5 |

`app/index.tsx`, `src/ui/*` e `src/data/migrations/*` não mudaram.

## Regras do motor: regra → constante → teste

Todos em `src/engine/__tests__/weeklyReview.test.ts`, salvo indicação.

| Regra | Constante | Testes |
|-------|-----------|--------|
| R165 revisão pendente | `DAYS_PER_WEEK` | "no Dia 7 não há revisão", "no Dia 8 a semana 1 fica pendente", "semana com revisão gravada não fica pendente", "plano da semana seguinte gravado fecha a semana", "semana sem quest ativa não gera revisão", "no Dia 67 a semana 10 fica pendente", "antes do Dia 1 não há revisão", "depois de revisar a semana 1 no Dia 8, a semana 2 só fica pendente no Dia 15" |
| R166 semana revisada | (nenhuma) | "no Dia 22 sem revisões a pendente é a semana 3 com os itens da semana 1", "a revisão da semana 3 montada assim gera a semana 4", "revisão sem notas avança a quest com 100% e não gradua"; em dados, "salvar a revisão da semana 3 montada sobre o plano da semana 1 grava a semana 4" |
| R167 adiar (provisória, Q63) | `EDITABLE_PAST_DAYS` via `dayAccess` | "no Dia 8 … pode ser adiada", "no Dia 9 … não pode ser adiada", "no Dia 67 … pode ser adiada", "no Dia 68 … não pode ser adiada" |
| R168 troca na pergunta | `PLAN_ALTERNATIVES` | "menos de 25% por 2 semanas oferece alternativas do mesmo pilar", "na última semana a pergunta não oferece troca" |
| R169 card de resultado | `RAMP_START_QUEST_WEEK`, `MINIMAL_VERSION_WEEKS` | "flexões na semana 5 com 100% mostram 12 → 15 e 2× → 3×", "redes na semana 2 com 100% avançam sem mexer: a rampa ainda não começou", "acordar com sono de 6,5 h: o sono segurou", "acordar com 100% e sono de 7 h anda 15 minutos, sem explicação", "flexões no alvo com 100%: já está na meta", "na semana 3 a próxima semana sai da versão mínima", "mantém sem explicação de avanço", "quest graduada não tem próxima semana", "Ajustar o ambiente termina sem próxima semana", "na última semana nenhum card tem próxima semana", "o mesmo input gera os mesmos cards" |
| R170 porcentagem | (100 é unidade) | "4 de 5 é 80%", "39 de 49 é 79%", "29 de 100 é 29%, sem erro de ponto flutuante", "sem agendadas não há porcentagem" |
| R171 escolhas | (nenhuma) | "aceitar a sugestão a tira das trocas", "trocar para a sugestão impede aceitá-la", "sem sugestão não há o que aceitar", "duas quests não trocam para a mesma alternativa", "escolhas montadas passam no applyReviewChoices", "pausar e remover só valem quando a revisão pergunta", "manter não gera escolha", "troca que a nota nova deixou de oferecer é descartada", "aceitar a sugestão que já é alvo de troca não entra nas escolhas" |
| R172 sono da semana | `SLEEP_RAMP_MIN_HOURS` (no motor) | `src/health/__tests__/sleep.test.ts`: "duas noites de 7 h e 6 h dão 6,5", "duas sessões na mesma noite somam", "sem sessão é null"; mock: "toda noite do shortSleep fica abaixo de 7 h e termina no dia do acordar", "shortSleep mantém a atividade e o baseline com sono abaixo de 7 h", "a semana do typical tem média de sono a partir de 7 h" |

Nenhuma constante nova no motor. A única constante nova é do mock (`SHORT_SLEEP_DELAY_MINUTES = 120`), que é dado
de teste e não regra.

## Schema

Nenhuma migration. A revisão grava pelo `ReviewRepository.save` que já existia. Efeito em dado existente: item de
`plan_weeks` gravado sem `rampSteps` passa a ser lido como 0; nada é reescrito no banco.

## Códigos de erro

Nenhum novo. A revisão mostra `errors.<code>` que já existem (`DB_WRITE_FAILED`, `UNKNOWN`,
`INVALID_PROGRESS_INPUT`). As chaves `review.*` existem em pt-BR e en: `en.ts` é tipado como `Dictionary`, então
`pnpm typecheck` quebraria com chave faltando, e `parity.test.ts` passou.

## Desvios em relação ao plano

Dois deles corrigem decisões do plano que, como escritas, quebrariam um critério do próprio plano.

1. **Corrigido: `reviewChoicesOf` recebe o resultado e descarta decisão que não vale mais.** O plano previa
   `reviewChoicesOf(acceptSuggestion, decisions)`. Com essa assinatura, uma troca escolhida por gosto baixo
   continua no store depois que a pessoa volta e muda a nota de gosto para 4 (T22). A troca deixa de estar em
   `swapOptions` e `applyReviewChoices` lança `INVALID_PROGRESS_INPUT` na confirmação. A assinatura ficou
   `reviewChoicesOf(result, acceptSuggestion, decisions)`: troca fora das opções, segunda troca para o mesmo alvo,
   pausar ou remover sem `askToChange` e aceitar a sugestão que já é alvo de troca saem das escolhas. A tela marca
   o chip pela escolha que sobrou, então a decisão descartada aparece como "Manter". Testes: "troca que a nota nova
   deixou de oferecer é descartada", "pausar e remover só valem quando a revisão pergunta", "aceitar a sugestão que
   já é alvo de troca não entra nas escolhas".
2. **Corrigido: adiamento por erro de leitura.** O plano previa `deferredWeek` e a condição de redireção
   `!review.canDefer || deferredWeek !== review.weekNumber`. Com ela, o "Ir para Hoje" da D137 não funciona no Dia 9
   em diante (`canDefer` falso): a Hoje manda de volta para a revisão, que falha de novo. O store guarda
   `deferral: { weekNumber, anyDay }`. "Agora não" grava `anyDay: false` e só vale enquanto `canDefer`; "Ir para
   Hoje" na tela de erro grava `anyDay: true` e vale até fechar o app. A regra está em `useReviewGate`.
   `loadReviewInput` avisa a semana pendente (`onPending`) antes de ler respostas e perfil, para o erro saber qual
   semana adiar.
3. O store guarda `loaded` (`programId`, `pending`, `input`), não só `input`. Os tipos `ReviewBaseInput` e
   `LoadedReview` ficaram em `src/state/review.ts`, porque o store é quem os guarda e `src/state` não importa de
   `src/features`.
4. `useSaveReview` expõe `saved`. Depois de gravar, o store é limpo e a tela de resultado mostraria o
   `<Redirect href="/review" />` do estado sem dados; com `saved`, ela mostra o carregando até o
   `router.replace("/today")`.
5. "Revisar agora" usa `router.replace("/review")` em vez de `push`. Todas as saídas da revisão usam `replace` para
   `/today`, e com `push` a pilha ficaria com duas Hoje.
6. `pendingReview` fecha a semana W quando há plano gravado de qualquer semana depois de W (`> W`), não só de
   W + 1. Nos estados alcançáveis é a mesma coisa; o `>` cobre dado inconsistente.
7. O teste do card das flexões chama "12 → 15" e não "12 → 14": o valor medido de `goalAt` no passo 2 do nível 2
   é 15.
8. i18n: os números dos textos vêm de constantes por interpolação (`{{value}}` nas legendas das escalas,
   `{{max}}` no `optionA11y`, `{{weeks}}` em `ask.title`, `swap.title` e `suggestion.reasonStreak`). Chaves a mais
   que o plano: `review.screenTitle` (título da rota no `Stack`), `review.swap.toTaken` (no lugar de
   `swap.taken`, para o chip dizer qual quest já foi escolhida) e `review.swap.groupA11y`.
9. O lembrete da Hoje só mostra "Dá para revisar até o fim de hoje." quando `canDefer`; no adiamento por erro
   aparece só o título e o botão.
10. Na tela de resultado, o erro do motor (só com dado inconsistente) mostra "Tentar de novo", que volta às notas
    (`router.dismissTo("/review")`), e "Ir para Hoje".
11. O teste novo de `ReviewRepository` importa `plannerInputBuilder` de `src/engine/__tests__/fixtures/builders.ts`.
    É o primeiro teste de `src/data` a usar essa fixture.
12. Não gravei cópia em `/tmp/f4-baseline/` com `shasum` como a §10.8 pedia; a referência usada foi o checkpoint
    em `.context/checkpoints/04-today-screen/files/`, como o orquestrador indicou.

## Decisões em aberto e bloqueios

Nenhum bloqueio. Continuam as perguntas Q63 (adiar só no dia seguinte), Q64 (graduação nas semanas 1 a 3), Q65
(semanas sem revisão) e Q66 (notas opcionais), sem mudança.

Ponto novo para o `/review`: o adiamento por erro (`anyDay`) vale para a sessão inteira, mesmo que o erro se
resolva. É o menor raio para não prender a pessoa; reabrir o app mostra a revisão de novo.

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` | Biome "Checked 213 files … No fixes applied"; `tsc --noEmit` sem erro; Vitest 30 arquivos, 793 testes passando |
| `pnpm exec vitest run src/engine` | 13 arquivos, 633 testes |
| `pnpm exec vitest run src/data` | 12 arquivos, 112 testes |
| `pnpm exec vitest run src/health` | 2 arquivos, 25 testes |
| por arquivo | `weeklyReview` 41, `sleep` 3, `MockHealthProvider` 22, `ReviewRepository` 8, `ProgramRepository` 14, `engineKeys` 14 |

A suíte saiu de 742 para 793 testes (+51: 41 do motor, 6 de saúde, 2 de dados, 2 de i18n). Nenhum teste existente
foi removido ou afrouxado; o único teste antigo editado foi o nome "aceita os 4 cenários", que ganhou a checagem
`toHaveLength(5)` e a do `shortSleep`.

### Smoke local (não é validação)

`CI=1 pnpm web` subido por mim (porta 8081 estava livre), sessão `f4dev` do `agent-browser` a 390 × 844, programa
semeado pelo console. Vi a Hoje normal no Dia 7, a redireção para `/review` no Dia 8, o lembrete depois de "Agora
não", o resultado com chips de pausar e trocar, "· already chosen" na segunda quest que oferecia a mesma
alternativa, o alerta "Couldn't save. Try again." com o trigger de falha e as contagens do banco iguais, a gravação
depois de remover o trigger, a tela de erro com `profiles` renomeada e o "Go to Today" sem voltar para a revisão, e
os textos em pt-BR. Nada disso conta como verificado: é o `/test` que mede. Servidor e filhos encerrados pelo PID;
`lsof -ti tcp:8081` vazio no fim. Nenhum screenshot gravado.

## A verificar no `/test`

Todos os critérios T1 a T25 do plano estão sem medição. Receitas e cuidados encontrados no smoke:

**Chegar a um programa.** Pelo questionário, como no plano. Atalho pelo console (mesmos módulos da F3; os ids
saem de `__r.getModules()` pelo `verboseName`): `deriveSignals` de `src/engine/questionnaire/index.ts`,
`buildProfile` de `src/engine/profile/index.ts`, `buildPlan` de `src/engine/planner/index.ts` e
`new OnboardingRepository(db).complete({ answers, profile, baseline, plan }, new Date())`.

**Recarregar a página.** Use `agent-browser reload` (ou `location.reload()`). Abrir a URL de novo com `open` na
mesma sessão deixou o banco OPFS em "Invalid VFS state" (`DB_OPEN_FAILED`, "Couldn't open the app data.") e só
fechar a sessão resolveu, perdendo o banco.

**Forçar o fim de semana.** Com o programa recém-criado (hoje = Dia 1), recuar N − 1 dias para chegar ao Dia N e
recarregar:

```sql
UPDATE programs SET start_date = date(start_date, '-<k> days'), end_date = date(end_date, '-<k> days');
UPDATE quests_state SET start_date = date(start_date, '-<k> days');
UPDATE plan_weeks SET start_date = date(start_date, '-<k> days');
```

| Dia | k a partir do Dia 1 | Espera |
|-----|---------------------|--------|
| 7 | 6 | Hoje normal (T1) |
| 8 | 7 | revisão da semana 1 com "Agora não" (T2, T3) |
| 9 | 8 | revisão da semana 1 sem "Agora não" (T4) |
| 22 | 21 | revisão da semana 3 com os itens da semana 1 (T8, T13) |
| 67 | 66 | revisão da semana 10 com "Agora não" (T21) |

**Semear conclusões depois do último recuo.** No smoke semeei antes de recuar mais um dia e as conclusões ficaram
um dia deslocadas (a água apareceu 6 de 7 com 7 linhas em `completions`). Para 100% na semana W usando o plano
em vigor P (P = W quando a semana W tem plano gravado; senão a última gravada antes dela):

```sql
INSERT OR IGNORE INTO completions (program_id, quest_id, date, minimal, created_at)
SELECT w.program_id, json_extract(item.value, '$.questId'),
       date(p.start_date, '+' || ((<W> - 1) * 7 + d.value) || ' days'), 0, '2026-01-01T00:00:00.000Z'
FROM plan_weeks w
JOIN programs p ON p.id = w.program_id,
     json_each(w.items) item,
     json_each(json_extract(item.value, '$.days')) d
WHERE w.week_number = <P>;
```

Depois apague linhas de uma quest para cada faixa, por exemplo
`DELETE FROM completions WHERE quest_id = 'reading' AND date IN (SELECT date FROM completions WHERE quest_id = 'reading' ORDER BY date LIMIT 2);`.

**Semana anterior (`previous`).** Inserir `weekly_reviews` da semana W − 1 como no plano, ou alterar uma revisão já
gravada (`UPDATE weekly_reviews SET liking = 1 WHERE quest_id = 'water';`) e recarregar. Para T11 basta gosto 1 ou 2
na semana anterior e gosto 1 ou 2 na tela; para T9, `done = 0` na semana anterior e nenhuma conclusão na revisada.

**Erros.** Gravação: `CREATE TRIGGER f4_fail BEFORE INSERT ON plan_weeks BEGIN SELECT RAISE(ABORT, 'simulated'); END;`,
confirmar, contar `weekly_reviews`, `plan_weeks`, `quests_state` e `xp_ledger`, `DROP TRIGGER f4_fail` e confirmar de
novo. Leitura na revisão: `ALTER TABLE profiles RENAME TO profiles_off;` antes de abrir `/review`; restaurar com
`ALTER TABLE profiles_off RENAME TO profiles;`. Leitura na Hoje: `ALTER TABLE weekly_reviews RENAME TO weekly_reviews_off;`.

**Sem quest ativa (T14).** Com hoje no Dia 8:
`UPDATE quests_state SET status = 'removed', status_since = date('now','localtime','-1 day');`. A Hoje não deve
redirecionar nem mostrar o lembrete.

**Sem dados de sono.** Servidor com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=noSleep` (ou `noData`, `denied`): a revisão
abre e o acordar com 100% anda sem a explicação do sono. Com `shortSleep` (T19), mesma semana: "Avança" com a
explicação do sono e o mesmo horário. A média semanal do `typical` é determinística por data; medi 7 h ou mais só
na semana de 2026-11-09 a 2026-11-15. Se o acordar segurar no `typical` (média da semana abaixo de 7 h), confira a
média com `meanSleepHours` antes de reprovar.

**Revisão sem notas (T12).** Confirmar sem tocar em nenhuma escala; `weekly_reviews` com `automaticity` e `liking`
`NULL`.

**Cliques no fim da tela.** No smoke, clicar pelo ref do `agent-browser` em escalas do último card não marcou nada
sem `scrollintoview` antes: o rodapé fixo fica por cima. Com `scrollintoview` o clique funcionou. Vale conferir
em 375 × 667 (T24) se é só a ferramenta ou se o último card fica escondido atrás do rodapé.

**Toque repetido (T16).** Dois `click()` seguidos no botão pelo DOM.

## Pendências manuais novas

- P7, "Fazer a primeira revisão semanal no Expo Go", já gravada em `docs/PENDING.md` (texto da §10.10 do plano).
- O "quando" das skills de design passou para "antes da F5" no mesmo arquivo.
