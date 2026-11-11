# Relatório de testes: insight-profile-polish

Rodada autônoma do `/cycle` em 2026-11-11, na branch `guilhermebittelbrunn/cycle-app-delivery` (não protegida).
Nenhum commit, nenhuma branch criada. Critérios item a item em `criterios-aceite.md`.

**Resultado:** 21 ✅, 0 ❌, 6 🔒. Nenhum defeito no código do app. Um teste novo no working tree.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 57 arquivos, 1227 testes, todos passando |
| `pnpm test` (depois) | 57 arquivos, 1228 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | "Checked 383 files … No fixes applied." |
| `pnpm exec vitest run src/engine/__tests__/insightScreens.test.ts` | 31 passando (30 do `/develop` + 1 novo) |

O `node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído.

**Teste criado:** "conclusão com data depois de hoje não conta", no bloco "progresso do Perfil (R230)" de
`src/engine/__tests__/insightScreens.test.ts`. Os testes da R230 só tinham conclusões até hoje ou fora do programa,
então trocar o limite de `lastShownDay` pelo Dia 66 em `profile.ts` passava na suíte. Com o teste novo, essa mutação
derruba exatamente um caso.

**Mutações** (cada uma desfeita e conferida com `cmp` contra a cópia original):

| Mutação | Arquivo | Falhas |
|---------|---------|--------|
| "Feitas" conta até o Dia 66 em vez de até hoje | `src/engine/insight/profile.ts` | 1 (o teste novo) |
| `reachesAdvance` com `>` no lugar de `>=` | `src/engine/insight/consistency.ts` | 3 ("80% exato avança e 79% não", "a mais baixa abaixo de 80%…", "com tudo em 80% ou mais…") |
| O dia aberto entra na taxa da constância | `src/engine/insight/consistency.ts` | 3 (os três primeiros da R226) |
| `barHeight` sem a altura mínima | `src/ui/meter.ts` | 3 (`meter.test.ts`) |

Fixtures `life-reset-run-1/2`: a feature não muda regra de perfil, montagem, progressão nem XP.

## Verificar no `/test`

| # | Item do `review.md` | Veredito |
|---|---------------------|----------|
| 1 | Trava de toque duplo na linha laranja e no histórico (40, 100, 250 ms) | Confirmado (E1). Um `router.push` por par de toques; um voltar leva ao Insight. Controle a 600 ms empilhou duas telas. |
| 2 | Texto da semana sem nada agendado | Confirmado (E2), en e pt-BR, com "semana 2" no título. |
| 3 | T1 e T2: Dia 1 vazio, hoje tracejado, "—", barra de hoje sobe e volta | Confirmado: 4 → 24 → 4 pt, cabeçalho parado em "—". |
| 4 | T3: alturas, traço em 0%, arredondamento para baixo | Confirmado: 13 alturas iguais a feitas ÷ agendadas × 96; 38/56 = 67,86% mostrado como "67%". |
| 5 | T4 e T5: cores, pilares só com quest, semana 1 no Dia 8, nenhum laranja com tudo ≥ 80% | Confirmado, incluindo 4/5 = 80% exato em verde. |
| 6 | T6: link para `/quest/<id>` em hoje, `role="link"`, 44 pt | Confirmado: `/quest/meditate` sem `date`, 44 pt contra 32 das outras linhas. |
| 7 | T7: Dia 70, "Dia 57" / "Dia 66", semana 10 | Derrubado só no número do plano: o app mostra "DIA 53" / "DIA 66", que é o certo (14 colunas terminando no Dia 66 começam no 53, como a R225 e o teste dela pedem). Sem coluna tracejada e semana 10, como previsto. |
| 8 | T8 a T11: avatar, nível, tiles, pilares, círculo liso | Confirmado: deslocamento medido de 375 e 12 pt numa folha de 492, um rosto só no círculo; com a folha bloqueada, círculo liso `#1A1613`. |
| 9 | T13: nível duplicado na árvore? tiles fora do grupo? | Medido: o texto do nível aparece duas vezes na árvore do navegador (grupo e `progressbar`, mesmo rótulo); os tiles ficam fora do grupo. No iOS o grupo deve engolir o filho; fica no I6. |
| 10 | T12: 375 × 667 nos dois idiomas | Confirmado: `scrollWidth` 375, sem reticências; "Limite de redes sociais" e "Alimentação · foco" quebram em duas linhas e cabem. |
| 11 | pt-BR inteiro | Confirmado: Insight nos Dias 1, 9, 14 e 70 e Perfil nos Dias 1, 14 e 70 em pt-BR. |

## Evidências

Ambiente e dados descritos no topo de `criterios-aceite.md`. O que o app mostrou, em resumo:

- **Dia 1 (en).** Gráfico com 14 colunas, 13 vazias e a de hoje tracejada com 4 pt; "CONSISTENCY · 14 DAYS" e "—";
  só "TODAY" embaixo; os dois cards da semana com "Rates show up after the first day of the program.".
- **Dia 14 (en e pt-BR).** Constância "67%", "DAY 1" / "TODAY". Por quest, semana 2: Drink water e Social media limit
  100% em verde, Wake up on time 40% e In bed on time 66% em creme, Meditate 33% em laranja com seta. Por pilar: Mind
  33% em laranja, Rest 54% em creme, Fuel e Drive 100% em verde.
- **Dia 8 (en).** "WEEK 1"; In bed on time 3/7 (42%) é a mais baixa; constância "63%" (19/30 dos 7 dias fechados).
- **Dia 70 (pt-BR).** 14 traços de 0%, "DIA 53" / "DIA 66", "SEMANA 10", "Beber água" como mais baixa no empate em 0%.
- **Perfil (pt-BR, Dia 14).** Anel laranja de 100 pt, recorte calmo, "Nível 5", "1.220 XP", "NÍVEL 6 · 1.440", barra
  dourada em 50%, "SEQUÊNCIA 0 dias", "DIA 14/66", "FEITAS 38", 7 pilares com "Mente · foco" em laranja, "TIPO BUSCADOR
  · FOCO MENTE". No Dia 70, "Dia 66 de 66". No Dia 1 do programa recuado, "4 quests feitas no programa": as conclusões
  com data posterior a hoje ficaram de fora.
- **Toques duplos.** Linha laranja e "See the history of Meditate", 40/100/250 ms: 1 `push`. Controle a 600 ms: 2.

Screenshots em `docs/features/insight-profile-polish/test/e2e/` (descartados pelo `.gitignore`), de
`08-insight-day14-pt-375.png` a `16-insight-day1-pt-390.png`: Insight pt-BR nos Dias 1, 14 e 70, Insight en em 375,
Perfil pt-BR em 390 com e sem a folha, Perfil en em 375 e o foco em Alimentação em 375. As capturas de 01 a 07 (Dias
1, 8 e 14 em en, tudo em 80% ou mais, semana sem agendamento em en e pt-BR) não foram gravadas porque usei caminho
relativo; o que elas mostravam está descrito acima, a partir da árvore de acessibilidade e das medidas do DOM.

## Observações (sem ação no código)

- **O1. Número do T7 no plano.** O `analyze/plan.md` (§10, T7) e o item 7 do `review.md` pedem "Dia 57" / "Dia 66". A
  conta certa é 66 − 13 = 53. O app e o teste da R225 estão certos. Se o plano for corrigido, troque para "Dia 53".
- **O2. Barra e número arredondam diferente.** No `MeterRow`, a largura da barra usa `Math.round` (66,7% vira 67%) e o
  número usa `ratePercent`, que arredonda para baixo ("66%"). A diferença é de no máximo 1 ponto na largura, invisível
  numa barra de 96 pt.
- **O3. Nível lido duas vezes no navegador.** É o 🟢 do `review.md`, agora medido (T13). Só importa se o VoiceOver
  repetir o texto; ver I6.
- **O4. Ferramenta.** O clique do `agent-browser` numa linha abaixo da dobra, dentro da `ScrollView`, não navegou. Com
  `scrollintoview` antes, ou com `element.click()`, navegou. É limitação do clique por CDP durante a rolagem, já
  registrada no relatório da `insight-profile`. O `network route --abort` também não bloqueou a folha; o bloqueio do
  T11 foi por init script.

## Roteiro manual no iPhone (P20)

Os passos estão na P20 de `docs/PENDING.md`, que já inclui o toque duplo. Resumo, na ordem:

1. `pnpm start`, abrir no Expo Go com um programa de pelo menos dois dias.
2. Insight: a barra de hoje aparece tracejada (I1). Concluir uma quest na Hoje e voltar: a barra sobe (I2).
3. Com uma quest abaixo de 80% na semana, tocar a linha laranja: abre a tela da quest e o voltar retorna ao Insight.
   Dois toques rápidos abrem uma tela só (I3).
4. Perfil: o rosto calmo aparece nítido e centrado no círculo, sem pedaço de outro rosto na borda (I4).
5. Ajustes do iPhone, Acessibilidade, Tela e Tamanho do Texto, Texto Maior no máximo: linhas de quest e de pilar
   quebram sem cortar; os três tiles continuam legíveis (I5).
6. VoiceOver: cada linha lida inteira, a linha laranja anunciada como link, o gráfico lido como uma frase só e o nível
   lido uma vez (I6).

Não há fluxo Maestro para estas telas.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Insight e Perfil nos dois idiomas; textos novos `insight.week.noneScheduled` e `profile.*` nos dois |
| iPhone SE × padrão | 375 × 667 e 390 × 844 no Insight e no Perfil |
| Primeiro uso × programa em andamento | Dia 1 do questionário; Dias 8, 9, 14 e 70 do programa recuado |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador; Expo Go na P20 (I1 a I6) |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web --clear` em segundo plano e guardei o PID. No
  fim, matei pelo PID o `pnpm`, o `pnpm web` intermediário e o `expo start`; `lsof -ti tcp:8081` saiu vazio. Nenhum
  `pkill` nem `killall`.
- Sessão `ipp` do `agent-browser` com perfil em disco temporário. Fechei e reabri a sessão uma vez, no mesmo perfil,
  para registrar o init script que bloqueia a folha; o banco e o relógio continuaram. No fim, `session list` mostrou
  "No active sessions". Perfil, init scripts e cópias das mutações apagados de `/tmp`.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| R225 a R230 | fechada: 31 casos, agora com o limite "até hoje" da R230 e quatro mutações |
| `barHeight` | fechada: `meter.test.ts`, com mutação |
| `characterAvatar` e o recorte | fechada: `scenes.test.ts` e medida no navegador (T8) |
| Paridade com `insight.week.noneScheduled` | fechada: suíte inteira verde |
| Trava de toque duplo e texto da semana sem agendamento | fechada no navegador (E1, E2); iPhone no I3 |
| Rótulos "Dia N" / "Hoje" do `useInsightText` | fechada no navegador (T1, T3, T7); hooks de texto sem teste unitário na v1 |
| Borda tracejada iOS, avatar 3x, Texto Maior, VoiceOver | aberta: 🔒 na P20 |

## Estado alterado

- Teste novo no working tree: um caso em `src/engine/__tests__/insightScreens.test.ts`. Entra no commit 5 do plano do
  `review.md` (`feat(engine): daily consistency, week breakdown and program progress…`), que já leva esse arquivo.
- Nenhum arquivo de produção alterado; as quatro mutações foram desfeitas e conferidas com `cmp`.
- Banco do navegador do perfil temporário (apagado): um programa do questionário recuado 13 dias, 38 conclusões
  fictícias, uma cópia do plano da semana 1 como semana 2 (para a Hoje não abrir a revisão), uma linha fictícia
  `week` no `xp_ledger`, o foco trocado e devolvido, o plano da semana 2 trocado e devolvido, idioma alternado e
  relógio entre 13 dias atrás e 56 dias à frente. Os números de saúde do perfil vêm do provider simulado. Nenhum dado
  de saúde real.

## Etapa anterior

O `STATE.md` tem o `review` em `in-progress`, com o plano de 49 commits esperando aprovação e nada commitado. É o gate
que o orquestrador do `/review` deixou aberto nesta rodada; não mudei o status dele.
