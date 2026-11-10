# Plano: insight-profile (F5, Insight e Perfil)

Spec de origem: [`specs/insight-profile.md`](../../../../specs/insight-profile.md) (`status: approved`, F5). Depende
do épico `rules-engine`, da F2 (`onboarding-questionnaire`), da F3 (`today-screen`) e da F4 (`weekly-review`),
todos no working tree sem commit, revisados e testados (800 testes verdes no `/test` da F4). A spec diz que a
projeção do Dia 66 e a evolução dos atributos "ainda não existem"; isso deixou de ser verdade com a subtarefa 3
do épico (`currentAttributes` e `projectDay66Attributes` em `src/engine/xp/attributes.ts:26` e `:47`). Este plano
parte do código.

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade real,
o menor raio de impacto. Regra sem origem recebe a opção conservadora, fica marcada como **provisória** e vira
pergunta em "Perguntas em aberto". A numeração continua a da F4: regras a partir de R173, decisões a partir de
D147, perguntas a partir de Q67, pendências a partir de P8. Os critérios do `/test` (T1 em diante) são locais a
este plano.

As skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` (conferido
agora com `ls ~/.claude/skills`: só há `humanizer`, `synced` e as `gsd-*`). As duas telas usam só os tokens e os
componentes do repo; a direção visual está na §6.4.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** A aba Insight passa a mostrar os pilares do Dia 1, os atributos (Dia 1, hoje e projeção do Dia 66), a
taxa de conclusão por semana e por pilar e um calendário de conclusões por quest. A aba Perfil passa a mostrar
nível, XP total, tipo de reset, foco, sequência e os hábitos formados com a data da graduação, e mantém o botão
dos Ajustes.

**Objetivos (corte mínimo da spec, todos dentro):**

1. Insight: radar com o Dia 1 e a projeção tracejada; atributos atuais × Dia 1.
2. Taxa de conclusão por semana e por pilar.
3. Perfil: nível, XP total, tipo de reset, foco, streak, hábitos formados com data de graduação.
4. Histórico por quest (calendário simples de conclusões).

**Fora de escopo:**

- Temporadas, ranks e conquistas (v2) e números de benefício por quest, que não têm fonte (`KNOWLEDGE-BASE.md`
  § Números do app sem fonte). Nenhum texto da F5 promete ganho de saúde.
- Marcação diária opcional das quests graduadas (§ Progressão, "Fases dos 66 dias"). O corte da spec só pede a
  lista; fica a Q70.
- Escolha do contrato de streak (Q38 e Q56 continuam abertas; sem contrato, o Perfil não mostra marco).
- Notas de automaticidade e de gosto por semana, energia do check-in no histórico e motivos dos pulos. A §10.9 da
  F4 deixou essas leituras como possibilidade, mas o corte da F5 não as lista (D161).
- Ciclo seguinte depois do Dia 66 (Q44, F7).
- Gráficos com biblioteca nova. Tudo sai de `react-native-svg` (já instalado) e de `View` (D158).

**Corte mínimo de uso no iPhone no dia seguinte:** abrir a aba Insight no Expo Go e ver os 7 pilares iguais aos
do resultado do questionário, os 5 atributos com a projeção tracejada, a taxa da semana e o calendário de uma
quest; abrir o Perfil e ver nível, XP, tipo, foco e sequência.

**Camadas impactadas:** `engine` (módulo novo `src/engine/insight/`: taxas por semana e por pilar, calendário por
quest, atributos para a tela, hábitos formados; tipos novos), `data` (nada: os repositórios atuais bastam),
`health` (nada), `ui` (`RadarChart` ganha camadas de contorno e tracejada; componente novo `CalendarGrid`; tokens),
`app` (`app/(tabs)/insight.tsx`, `app/(tabs)/profile.tsx`, `src/features/insight/*`, `src/features/profile/*`),
`i18n` (`insight.*`, `profile.*`, forma `_zero` das duas chaves de sequência da Hoje).

**Roda no Expo Go?** Sim. Nenhuma dependência nova; a linha tracejada usa `strokeDasharray` do
`react-native-svg` 15.16.0, que já está no `package.json`.

**Depende de:** F0 (`foundation`, `done`), F1 (`rules-engine`, subtarefas com `test = done`, sem commit), F2
(`test = done`, sem commit), F3 (`test = done`, sem commit) e F4 (`weekly-review`: `test = done`,
`review = in-progress`, sem commit). Usa o que elas deixaram: `currentAttributes` (R125),
`projectDay66Attributes` (R128), `levelProgress` (R124), `overallStreak` (R126), `programSummary`,
`ratePercent` (R170), `scheduledOn`, `isDoneOn`, `weekInForce`, `weekDates`, `weekLastDay`, `programWeekOf`,
`lastWeekNumber`, `programQuestOf`, `catalogQuest`, `validateProgramState`; `loadProgramState`,
`ProfileRepository.getLatest`, `XpRepository.total`; `useCurrentDate`, `toErrorCode`, `BootError`, `BootLoading`;
`RadarChart`, `StatTile`, `ProgressBar`, `Card`, `Chip`, `SectionLabel`, `Screen`, `Button`.

**Muda regra do motor?** Não muda nenhum número nem regra existente. Acrescenta agregações de leitura: taxa por
semana e por pilar (R173 a R175), atributos para a tela (R176 e R177, sobre R125 e R128), calendário por quest
(R178) e hábitos formados (R179). Uma parte de R173 e R178 não tem origem ("só dias encerrados") e fica
provisória (Q68).

#### 1.1 Fontes lidas

- Spec `specs/insight-profile.md` inteira (corte, fora do corte, impacto, risco do radar no iPhone SE, sinais de
  pronto).
- `PRODUCT-SPEC.md` § Visão geral (a comparação é com você mesmo; a tabela das gravações: atributos do Dia 1 do
  original com 5 números), § Perfil (7 pilares, foco, tipo de reset; "o radar vira um heptágono"), § Progressão
  (revisão, graduação para "Hábitos formados", fases, marcação diária opcional), § XP, atributos e níveis
  (atributos do Dia 1, projeção do Dia 66 "tracejada no radar, como no original", nível, streaks, contrato),
  § Roadmap (linha F5).
- `KNOWLEDGE-BASE.md` KB-5 (graduação por automaticidade), KB-6 (falta isolada não zera o streak), § Números do
  app sem fonte, "Sem base na pesquisa" (pilares e atributos são camada de jogo).
- `AGENTS.md` § Motor, § Telas, § Design system, § i18n, § Módulos nativos; `docs/ARCHITECTURE.md` (fluxo
  principal até o item 7); `.claude/cycle-policy.md`; `docs/PENDING.md`; `docs/feature-analysis-guide.md`.
- Épico, subtarefa 3: Q38 (marco de streak e contrato), Q41 (projeção repete a semana atual), D46 (data da
  graduação é o último dia da semana revisada), D51 (XP total soma todos os programas), D52 (graduadas fora da
  projeção e dos streaks); ponto de extensão "F5" do `develop/handoff.md` e da §10 do plano.
- F2: D69 (radar de 7 eixos no `src/ui`), ponto de extensão "F5: a projeção tracejada entra como prop nova",
  Q56 (contrato fora do onboarding); `app/(onboarding)/result.tsx` e `useProfileResult.ts`.
- F3: §10.9 ("`programSummary` já devolve nível e fase"), Q58 (pulo conta como falta), Q60 (quest flexível só
  nos dias sugeridos).
- F4: "Fora de escopo" (gráficos e "Hábitos formados" ficam para a F5), D141, §10 (receitas de recuo de datas e
  de semeadura por SQL), §10.9 (pontos de extensão para a F5), §10.10, Q63 a Q66 e a seção "Observações" do
  `test/report.md` ("0 dia" e "0 seguida" em pt-BR, vindo da F3).
- Código: `src/engine/xp/{attributes,streaks,summary,level,index}.ts`,
  `src/engine/progression/{weeks,day,rates,rescue,pending,cards,index}.ts`, `src/engine/types.ts`,
  `src/engine/constants.ts`, `src/engine/__tests__/fixtures/builders.ts`, `src/engine/__tests__/xp.test.ts`
  (descrições R124 a R131); `src/data/repositories/{Program,Profile,Xp,Onboarding}Repository.ts`,
  `src/data/mappers/{profileMapper,programMapper}.ts`, `src/data/migrations/0004_progress.ts`;
  `app/(tabs)/{_layout,insight,profile,today}.tsx`, `app/_layout.tsx`, `app/index.tsx`;
  `src/features/today/{useTodayQuests,loadProgramState,TodayHeader}.ts(x)`,
  `src/features/review/{loadReviewInput,useReviewText}.ts`, `src/features/app/{useCurrentDate,localDate}.ts`;
  `src/ui/index.ts`, `tokens.ts`, `RadarChart`, `ProgressBar`, `StatTile`, `SegmentBar`, `Card`, `Chip`,
  `SectionLabel`, `Screen`, `AppText`; `src/i18n/pt-BR.ts` (`today.*`, `insight`, `profile`, `pillars`,
  `attributes`, `resetTypes`, `onboardingResult`), `src/i18n/index.ts`, `__tests__/{parity,engineKeys}.test.ts`;
  `node_modules/i18next/dist/esm/i18next.js:819` e `:845` (a chave `_zero` é procurada quando `count === 0`).

#### 1.2 Referências não lidas

- Gravações do Life Reset (P1 em `docs/PENDING.md`). Nenhuma tela copia o app de referência: a ordem das
  informações vem do `PRODUCT-SPEC.md` e da spec.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D147 | Pasta plana `docs/features/insight-profile/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D148 | O plano parte do working tree e ignora a frase "a projeção do Dia 66 ... ainda não existe" da spec | Esperar a spec ser corrigida | `projectDay66Attributes` e `currentAttributes` existem e têm teste (R125, R128). O `/spec --sync` corrige a spec. |
| D149 | Dois radares no Insight: o dos 7 pilares do Dia 1 (valores do perfil gravado, foco em dourado, como no resultado da F2) e o dos 5 atributos, com o Dia 1 em contorno, hoje preenchido e a projeção do Dia 66 tracejada. **Provisória** (Q67) | Um radar de 7 eixos com uma "projeção dos pilares" | O § XP define a projeção só para os atributos ("atributo do Dia 1 + soma das conclusões planejadas"); nenhuma regra faz pilar mudar depois do questionário. Projetar pilares seria regra nova sem origem. O sinal de pronto da spec ("o radar mostra os mesmos valores dos pilares gravados no perfil") é atendido pelo radar dos pilares. O original também separava os dois: 5 atributos (47/53/44/58/51) e o radar dos pilares. |
| D150 | Agregações no motor, num módulo novo `src/engine/insight/` (`rates.ts`, `calendar.ts`, `attributes.ts`, `formed.ts`, `index.ts`) | Calcular nos hooks; espalhar em `progression/` e `xp/` | `cycle-policy` § 3: "nenhuma tela antes de a regra que ela mostra estar testada no motor". Módulo próprio separa o diff da F5 do épico, como a F4 fez com `pending`, `cards` e `choices`. |
| D151 | A taxa por semana e por pilar conta os dias encerrados: do Dia 1 até ontem, cortado no Dia 66. Hoje entra amanhã. Semana sem dia encerrado não aparece. **Provisória** (Q68) | Contar hoje; contar hoje só com o que já foi feito | O streak geral já trata hoje como "ainda não é falta" (`streaks.ts:28`). Contar hoje derrubaria a taxa toda manhã; contar só o feito de hoje infla a taxa durante o dia. |
| D152 | A conta da taxa usa `scheduledOn` dia a dia: plano em vigor (`weekInForce`), quest viva no dia (`isQuestLiveOn`), feito = `isDoneOn`. Pulada conta como não feita (Q58) | Somar as linhas de `weekly_reviews` | `weekly_reviews` só tem as semanas revisadas; semanas puladas (Q65) e a semana em andamento ficariam de fora. A conta dia a dia é a mesma do streak geral e do dia completo; para uma semana revisada ela dá o mesmo total da revisão, porque a Hoje só deixa concluir quest agendada no dia. |
| D153 | Porcentagem exibida por `ratePercent` (piso, inteiros) | `Math.round` | R170 da F4: 79,6% não aparece como 80%. Mesma porcentagem na revisão e no Insight. |
| D154 | Taxa por pilar: os 7 pilares sempre, na ordem de `PILLARS`; pilar sem quest agendada mostra "Sem quests deste pilar" (percentual `null`). O foco aparece em dourado | Esconder pilares sem quest | Os 7 eixos já são o vocabulário do app (§ Perfil). Esconder faria a lista mudar de tamanho a cada revisão. |
| D155 | Depois do Dia 66, a projeção some (`projection: null`) e a tela diz que os atributos mostrados são os finais | Mostrar a projeção igual aos atuais | Sem dias restantes, `projectDay66Attributes` devolve os atuais (`attributes.ts:57`); a linha tracejada ficaria em cima do preenchimento e a legenda prometeria algo que já passou. |
| D156 | A projeção usa a semana em vigor hoje (`weekInForce` da semana de hoje) e conta a partir de hoje, como a R128 faz | Simular a rampa (Q41 b) | Q41 continua aberta com (a); a F5 só mostra o número. |
| D157 | Escala do radar dos atributos: o maior valor entre Dia 1, hoje e projeção, arredondado para cima ao múltiplo de `CHART_SCALE_STEP` (10, token de UI). O radar dos pilares usa `PILLAR_SCALE` (100), como a F2 | Escala fixa | Os atributos crescem 1 ponto por conclusão sem teto (§ XP); a projeção pode passar de 150. Escala fixa cortaria a projeção ou achataria o Dia 1. É apresentação, não regra: fica no hook. |
| D158 | Taxas desenhadas como linhas de rótulo + `ProgressBar` + valor (um componente de feature, `RateList`); sem gráfico de colunas nem biblioteca | `victory-native`, gráfico de colunas em SVG | Menor raio, nenhuma dependência e leitura boa no iPhone SE. A `ProgressBar` já tem `accessibilityRole="progressbar"`. |
| D159 | Calendário por quest: uma linha por semana do programa (S1 a S10), uma coluna por dia da semana do programa, começando no dia da semana em que o programa começou; a semana 10 tem 3 dias (64 a 66). Estados: feita, não feita, hoje (agendada e ainda não feita), futuro, sem a quest | Calendário mensal de segunda a domingo | As semanas do programa são a unidade de tudo no app (revisão, rampa, taxa). O mês misturaria semanas e cortaria a semana 1 no meio. |
| D160 | O calendário fica no Insight, com chips para escolher a quest (todas as quests do programa, na ordem de `quests_state`, a primeira já escolhida). Sem rota nova | Rota `app/history/[questId].tsx`; um calendário por quest, todos abertos | Nenhuma mudança de navegação e um calendário de cada vez no iPhone SE. |
| D161 | Pulada aparece como "não feita" no calendário; versão mínima aparece como "feita". Notas por semana, energia e motivos de pulo não entram | Estado "pulada"; ler `skips`, `checkins` e `weekly_reviews` | Fora do corte. Q58 já define pulo como falta; Q69 registra o estado "pulada". |
| D162 | Hábitos formados: quests do programa com `status = 'graduated'`, data = `status_since` (D46: último dia da semana revisada), ordenadas pela data e, no empate, pela ordem do plano. Sem toque nem marcação diária | Ler de todos os programas; marcação diária opcional | Hoje existe um programa só. A marcação opcional não está no corte (Q70). |
| D163 | Perfil: três `StatTile` (nível com barra até o próximo, XP total, sequência), card do tipo de reset, card do foco (dourado), card dos hábitos formados e, no fim, o botão "Ajustes" | Reaproveitar o `TodayHeader` | O cabeçalho da Hoje mostra o Dia N, que o Perfil não pede, e não mostra o XP total. A spec exige o botão dos Ajustes (`profile.tsx:15`). |
| D164 | XP total do Perfil = `XpRepository.total()` (todos os programas, D51); nível por `levelProgress`. Sequência = `overallStreak` via `programSummary`, a mesma da Hoje. Contrato de streak não aparece | Mostrar o contrato | Q38 e Q56 continuam abertas; sem tela de escolha, `streak_contract` é sempre nulo. |
| D165 | Perfil do programa por `ProfileRepository.getLatest()`, como a F4 faz em `loadReviewInput` | Método novo `getById(program.profileId)` | `OnboardingRepository.complete` grava respostas, perfil e programa numa transação, então o último perfil é o do último programa. Nenhuma mudança em `src/data`. |
| D166 | Sem programa: Insight e Perfil mostram o texto de vazio que já existe (`insight.empty`, `profile.empty`); o Perfil mantém "Ajustes". Sem redireção | Redirecionar para `/questions`, como a Hoje | `app/index.tsx` já manda para o questionário; as abas só são alcançáveis sem programa pela URL no navegador. Manter o vazio não mexe em navegação. |
| D167 | Os dois hooks recarregam ao ganhar foco (`useFocusEffect`) e na virada do dia (`useCurrentDate`), com a mesma trava de "só a última leitura vale" de `useTodayQuests` | Ler uma vez ao montar | Concluir uma quest na Hoje e voltar ao Insight precisa mostrar o atributo novo. |
| D168 | Erro de leitura: `BootError` com o `code` traduzido e "Tentar de novo", como a Hoje | Texto de erro solto | Padrão da F3 (`today.tsx:41`). |
| D169 | `RadarChart` ganha a prop opcional `layers` (contorno ou tracejado), desenhada sem pontos. Sem `layers`, nada muda no resultado da F2 | Componente novo só para os atributos | Ponto de extensão da F2 ("a projeção tracejada entra como prop nova"). Um componente só para radares. |
| D170 | Componente novo `CalendarGrid` em `src/ui`, genérico (linhas, colunas, estado por célula), sem importar tipos do motor | Componente dentro de `src/features/insight` | A spec põe "o calendário" no barril da UI (`contends_on: src/ui/index.ts`; Impacto: `ui`). O estado da célula é um tipo próprio do `src/ui` com os mesmos nomes do motor. |
| D171 | A forma `_zero` entra nas chaves de contagem novas e nas duas da F3 que a observação da F4 apontou (`today.header.streakValue`, `today.quest.streak`), em pt-BR e en | Deixar "0 dia" e "0 seguida" | O `Intl.PluralRules` do português põe 0 em `one`. O i18next 27 procura `<chave>_zero` quando `count === 0` (`i18next.js:819`, `:845`). O Perfil mostra a mesma sequência; corrigir só nele deixaria a Hoje e o Perfil diferentes. Mudança só de dicionário. |
| D172 | Sem fixtures `life-reset-run-1/2` | Inventar | P1 aberta. A F5 não muda nenhum resultado do planner nem da progressão. |
| D173 | Testes do motor num arquivo novo, `src/engine/__tests__/insight.test.ts` | Acrescentar em `xp.test.ts` | Separa o diff da F5. Nenhum teste existente muda. |
| D174 | Textos de regra no vazio de "Hábitos formados" interpolam as constantes (`GRADUATION_MIN_AUTOMATICITY`, `GRADUATION_WEEKS`, `ADVANCE_MIN_RATE`) e o da sequência usa `DAY_STREAK_MIN_RATE` | Números escritos no texto | Mesmo padrão da revisão (`useReviewText` importa as constantes). Se a regra mudar, o texto acompanha. |

### 3. Dados (SQLite)

#### 3.1 Tabelas

Nenhuma tabela nem coluna nova. A F5 só lê:

| Tabela | O que a F5 lê | Por qual repositório |
|--------|---------------|----------------------|
| `programs` | início, fim, contrato | `ProgramRepository.getLatest` (via `loadProgramState`) |
| `quests_state` | quests, status, `status_since`, ordem | `ProgramRepository.getQuestStates` |
| `plan_weeks` | semanas gravadas (`weekInForce`) | `ProgramRepository.getWeeks` |
| `completions` | conclusões do Dia 1 ao Dia 66 | `CompletionRepository.listBetween` |
| `profiles` | 7 pilares, foco, tipo de reset, atributos do Dia 1 | `ProfileRepository.getLatest` |
| `xp_ledger` | soma total | `XpRepository.total` |

#### 3.2 Migration

Nenhuma.

#### 3.3 Dados existentes e export

- Programa em andamento: nada muda; a F5 não grava.
- Export (F7): não muda.

#### 3.4 Origem de cada campo da tela

| Campo | Origem |
|-------|--------|
| 7 pilares do Dia 1 e foco | `profiles.pillar_*`, `profiles.focus` |
| Atributos do Dia 1 | `profiles.attribute_*` |
| Atributos de hoje | `currentAttributes(day1, completions)` (R125, R176) |
| Projeção do Dia 66 | `projectDay66Attributes` com a semana em vigor hoje (R128, R177) |
| Taxa por semana e por pilar | `completionHistory` sobre `completions`, `plan_weeks`, `quests_state` (R173 a R175) |
| Calendário da quest | `questCalendar` (R178) |
| Nível e barra até o próximo | `levelProgress(XpRepository.total())` (R124) |
| XP total | `XpRepository.total()` |
| Tipo de reset | `profiles.reset_type` |
| Sequência | `programSummary(...).overallStreak` (R126) |
| Hábitos formados e data | `formedHabits(quests)` sobre `quests_state.status`, `status_since` (R179) |
| Nomes e textos | i18n (`pillars.*`, `attributes.*`, `resetTypes.*`, `quests.<id>.name`, `insight.*`, `profile.*`) |

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts` (detalhe na §10.1.3): `CompletionRate`, `WeekCompletion`,
`PillarCompletion`, `CompletionHistory`, `CALENDAR_DAY_STATUSES` / `CalendarDayStatus`, `CalendarDay`,
`CalendarWeek`, `QuestCalendar`, `AttributeInsight`, `FormedHabit`.

Funções públicas novas em `src/engine/insight/index.ts`: `completionHistory`, `questCalendar`,
`attributeInsight`, `formedHabits`.

Nenhum código de `EngineError` novo: `questId` fora do programa, data inválida e programa inválido lançam o
`INVALID_PROGRESS_INPUT` que já existe (`programQuestOf`, `validateLocalDate`, `validateProgramState`), já
traduzido em `errors.INVALID_PROGRESS_INPUT`.

Nada existente muda de assinatura. Quem usa `RadarChart` (`app/(onboarding)/result.tsx`) não muda: `layers` é
opcional.

### 5. Saúde

N/A. A F5 não lê nem grava no `HealthProvider`.

### 6. Telas

#### 6.1 Rotas

- `app/(tabs)/insight.tsx` (commitado na F0, alterado): fina, compõe `useInsight` e os componentes de
  `src/features/insight`.
- `app/(tabs)/profile.tsx` (commitado na F0, alterado): fina, compõe `useProfileOverview` e os componentes de
  `src/features/profile`; o botão "Ajustes" continua com `router.push("/settings")`.
- `app/(tabs)/_layout.tsx`, `app/_layout.tsx`, `app/index.tsx`: não mudam.

#### 6.2 Hooks e helpers

| Arquivo | Papel |
|---------|-------|
| `src/features/insight/useInsight.ts` | `loadProgramState` + `ProfileRepository.getLatest`; chama `attributeInsight`, `completionHistory` e expõe `calendar(questId)` (chama `questCalendar`). Estados `loading`, `error`, `no_program`, `ready`. Recarrega no foco e na virada do dia (D167). Calcula `attributeMax` (D157). |
| `src/features/insight/useInsightText.ts` | Textos montados: valor da taxa, rótulos das semanas, linha de atributo, rótulo das colunas do calendário (dia da semana curto a partir do início do programa), resumos de acessibilidade dos radares e das linhas do calendário. |
| `src/features/profile/useProfileOverview.ts` | `loadProgramState` + `ProfileRepository.getLatest` + `XpRepository.total`; chama `programSummary` e `formedHabits`. Mesmos estados e recarga. |

Nenhuma escrita: sem transação, sem trava de toque repetido. O único estado de tela é a quest escolhida no
calendário (`useState` em `insight.tsx`).

#### 6.3 Componentes e estados

Componentes novos em `src/features/insight/`:

- `PillarRadarCard.tsx`: `RadarChart` de 7 eixos (escala 100, foco destacado) e rótulo "Pilares do Dia 1".
- `AttributeCard.tsx`: `RadarChart` de 5 eixos com `layers` (Dia 1 em contorno, projeção tracejada), legenda e
  uma linha por atributo: nome, Dia 1, hoje com o ganho ("+12") e a projeção. Depois do Dia 66, sem projeção e
  com a frase "atributos finais".
- `RateList.tsx`: lista de linhas (rótulo, `ProgressBar`, "82% · 18 de 22" ou "Nada agendado"). Usado para
  semanas e pilares.
- `QuestHistory.tsx`: chips das quests (`Chip` com `accessibilityRole="radio"`), `CalendarGrid` da quest
  escolhida, legenda e o resumo "N feitas · M não feitas".
- `ChartLegend.tsx`: amostras de cor e traço por item, só com tokens.

Componentes novos em `src/features/profile/`:

- `ProfileStats.tsx`: linha de 3 `StatTile` (nível com `ProgressBar` e "140/200 XP", XP total, sequência).
- `FormedHabitList.tsx`: lista de hábitos formados com "Formado em 9 de nov." ou o texto de vazio com a regra.

Componente novo em `src/ui/components/`: `CalendarGrid.tsx` (D170). `RadarChart.tsx` ganha `layers` (D169).

| Tela | Carregando | Vazio | Erro | Conteúdo |
|------|-----------|-------|------|----------|
| Insight sem programa | `BootLoading` | `insight.empty` | `BootError` | - |
| Insight Dia 1 | idem | taxas: "As taxas aparecem depois do primeiro dia do programa." | idem | radares (hoje = Dia 1 se nada foi feito), calendário com a célula de hoje |
| Insight com histórico | idem | pilar sem quest: "Sem quests deste pilar" | idem | tudo |
| Insight Dia 67 | idem | - | idem | sem projeção, "atributos finais", 10 semanas sem "em andamento" |
| Perfil sem programa | `BootLoading` | `profile.empty` + "Ajustes" | `BootError` | - |
| Perfil com programa | idem | hábitos: texto com a regra da graduação | idem | estatísticas, tipo, foco, hábitos, "Ajustes" |

Telas pequenas (iPhone SE, 375 × 667): o radar usa `min(largura − 2 × space[4], RADAR_MAX_SIZE)`, como na F2; a
grade do calendário cabe em 311 pt (coluna do rótulo `CALENDAR_ROW_LABEL_WIDTH` 28 + 7 células flexíveis de no
máximo `CALENDAR_CELL_MAX_SIZE` 36 com `space[1]` entre elas); os chips quebram linha; os três `StatTile` usam
`numberOfLines` como na Hoje.

#### 6.4 Direção visual

Sem as skills de design (P de skills continua). Tema escuro único, só tokens:

- Radar dos atributos: Dia 1 em contorno `colors.textMuted` (2 pt, sem preenchimento); hoje em `colors.accent`
  com o preenchimento de `RADAR_FILL_OPACITY`, como na F2; projeção em `colors.gold`, tracejada
  (`RADAR_DASH_PATTERN` "6 4"), sem preenchimento. A legenda repete os três traços.
- Taxas: barra laranja; semana em andamento com o rótulo "em andamento" em `textMuted`; foco em dourado na lista
  dos pilares.
- Calendário: feita = quadrado cheio `colors.success`; não feita = contorno `colors.textMuted`; hoje = contorno
  `colors.accent` de 2 pt; sem a quest = preenchimento `colors.surface` com borda `colors.border`; futuro = vazio.
  Cada estado tem forma diferente (cheio, contorno, sem nada), não só cor. Sem vermelho: faltar um dia não tem
  custo duradouro (KB-6), e a tela não pune.
- Hábitos formados: nome em `bodyStrong` e a data em `label` `textMuted`, com borda `colors.gold` no card.

### 7. Regras do motor

| # | Regra | Origem | Constante | Teste (`insight.test.ts`) |
|---|-------|--------|-----------|---------------------------|
| R173 | Taxa da semana = feitas ÷ agendadas nos dias encerrados da semana (antes de hoje, até o Dia 66), com o plano em vigor e só quests vivas no dia; pulada conta como não feita. Semana sem dia encerrado não aparece; semana com dia de hoje em diante fica `inProgress`. **Provisória** a parte "dias encerrados" | § Progressão (taxa de conclusão da semana); R161 e Q58 (F3); spec, corte; Q68 | - (`ADVANCE_MIN_RATE` não entra) | "conta só os dias antes de hoje", "semana pulada usa o plano em vigor", "quest pausada deixa de contar depois de status_since", "Dia 67 fecha as 10 semanas sem em andamento", "Dia 1 não tem semana" |
| R174 | Taxa por pilar = a mesma conta, somada no programa inteiro pelo pilar da quest no catálogo; os 7 pilares sempre, na ordem de `PILLARS`; pilar sem agendamento tem `percent: null` | spec, corte; § Perfil (7 pilares); catálogo (`Quest.pillar`) | `PILLARS` | "agrupa pelo pilar do catálogo", "pilar sem quest fica nulo", "a soma dos pilares é igual à soma das semanas" |
| R175 | Porcentagem = `ratePercent` (piso em inteiros) | R170 (F4) | - | "39 de 49 mostra 79" |
| R176 | Atributos de hoje = Dia 1 + 1 ponto por conclusão em cada um dos 2 atributos da quest (inclusive a versão mínima) | § XP; R125 | `ATTRIBUTE_POINTS_PER_COMPLETION` | "atributos de hoje somam as conclusões do programa" (sobre `currentAttributes`) |
| R177 | Projeção = `projectDay66Attributes` com a semana em vigor hoje, a partir de hoje; `null` depois do Dia 66 | § XP; R128; Q41 (a) | `PROGRAM_DAYS` | "projeção usa a semana em vigor hoje", "depois do Dia 66 não há projeção", "no Dia 66 a projeção soma só o que falta hoje" |
| R178 | Calendário da quest: para cada dia do programa, `done` se há conclusão; senão `future` se depois de hoje; `off` se a quest não está agendada nem viva naquele dia; `today` se é hoje; `missed` nos demais. Pulada é `missed`. Semana 10 com 3 dias | spec, corte ("calendário simples de conclusões"); Q58; § Progressão (66 dias); Q69 | `PROGRAM_DAYS`, `DAYS_PER_WEEK` | "feita, não feita, hoje, futuro e sem a quest", "quest graduada fica sem a quest depois de status_since", "quest de sugestão começa sem a quest antes do startDate", "a semana 10 tem 3 dias", "quest fora do programa lança INVALID_PROGRESS_INPUT" |
| R179 | Hábitos formados = quests com `status = 'graduated'` e `statusSince`, ordem pela data e depois pela ordem do plano | § Progressão (revisão: "vai para Hábitos formados"); KB-5; D46 | - | "lista só as graduadas, pela data e pela ordem do plano" |

Reaproveitadas sem mudança: R124 (nível), R126 (streak geral). Pureza: nenhuma função lê relógio; `today` chega
como `LocalDate` do `useCurrentDate`. Empates: semanas em ordem crescente, pilares na ordem de `PILLARS`,
hábitos pela data e depois pelo índice em `quests`.

**Casos de referência:** a F5 não afeta `life-reset-run-1/2` (que ainda não existem, P1).

### 8. i18n

Árvore nova em `insight.*` e `profile.*` (pt-BR e en, mesma estrutura; §10.6), mais `_zero` em
`today.header.streakValue` e `today.quest.streak` (D171). Nenhum `errors.<CODE>` novo. O teste
`engineKeys.test.ts` ganha uma checagem: todo `CALENDAR_DAY_STATUSES` tem `insight.history.legend.<status>`.
Nomes de pilar, atributo, tipo de reset e quest reaproveitam `pillars.*`, `attributes.*`, `resetTypes.*` e
`quests.<id>.name`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/insight.test.ts` (novo) | R173 a R179, com `programInfoBuilder`, `programQuestBuilder`, `weekItemBuilder` e `weekPlanBuilder`; cenários: Dia 1, semana pulada (plano repetido por `weekInForce`), quest pausada e graduada no meio, quest de sugestão começando na semana 4, Dia 66 e Dia 67, 0% e 100%, quest flexível, entrada inválida, determinismo (duas chamadas iguais) |
| i18n | `parity.test.ts` (sem mudança) e `engineKeys.test.ts` (uma checagem) | chaves novas nos dois idiomas; legenda de todo estado do calendário |
| Dados | nenhum | nada muda em `src/data` |
| Telas | `/test` (§10) | radares, taxas, calendário, perfil, vazios, erro, idiomas, telas pequenas |

#### 9.1 O que o `/test` vai percorrer

Ver §10 abaixo (receitas e critérios T1 a T20).

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390 × 844 e 375 × 667, em pt-BR e en.

**Chegar a um programa.** Como na §10 da F4: servidor `CI=1 pnpm web`, sessão nova do `agent-browser`, responder o
questionário com um perfil que gere quest com versão mínima e quest de sono (A2 Saúde + Carreira, S2 "Acordar mais
cedo", S3 "7 a 8 h", S9 30 min, S11 Acordar + Café da manhã) e confirmar. Idioma en por locale `en-US` ou
`/settings` → English. Banco pelo console como na F3 (`__r(<id>).openDatabase()`, `db.all`/`db.run`).

**Recuar o programa** (N dias; hoje vira o Dia N + 1):

```sql
UPDATE programs SET start_date = date(start_date, '-21 days'), end_date = date(end_date, '-21 days');
UPDATE quests_state SET start_date = date(start_date, '-21 days');
UPDATE plan_weeks SET start_date = date(start_date, '-21 days');
```

**Semear conclusões das semanas 1 a 3** (100% de todas as quests da semana 1, repetida por `weekInForce`):

```sql
INSERT OR IGNORE INTO completions (program_id, quest_id, date, minimal, created_at)
SELECT w.program_id, json_extract(item.value, '$.questId'),
       date(p.start_date, '+' || (wk.n * 7 + d.value) || ' days'), 0, '2026-01-01T00:00:00.000Z'
FROM plan_weeks w
JOIN programs p ON p.id = w.program_id,
     json_each(w.items) item,
     json_each(json_extract(item.value, '$.days')) d,
     (SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2) wk
WHERE w.week_number = 1;
```

Depois, para ter taxas diferentes, apagar a semana 2 de uma quest
(`DELETE FROM completions WHERE quest_id = 'water' AND date BETWEEN date((SELECT start_date FROM programs), '+7 days') AND date((SELECT start_date FROM programs), '+13 days');`).
Conferir cada porcentagem contra `SELECT COUNT(*)` das conclusões e dos dias agendados (dias de `items.days` por
semana). Com o programa recuado 21 dias, a revisão da semana 3 fica pendente e a Hoje redireciona para `/review`;
abrir `/insight` e `/profile` direto pela URL ou confirmar a revisão antes. As conclusões semeadas não geram XP
(`xp_ledger` fica igual); o XP do Perfil confere com `SELECT SUM(amount) FROM xp_ledger`.

**Quest graduada.** Pela revisão da F4 (receita T8 da F4) ou direto:
`UPDATE quests_state SET status = 'graduated', status_since = date((SELECT start_date FROM programs), '+13 days') WHERE quest_id = 'water';`
(último dia da semana 2).

**Dia 67.** Recuar 66 dias. **Erro de leitura.** `ALTER TABLE profiles RENAME TO profiles_off;` e abrir as abas;
restaurar no fim.

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Sem programa | Contexto novo, abrir `/insight` e `/profile` pela URL: textos de vazio; "Ajustes" abre `/settings` |
| T2 | Pilares iguais ao perfil | Logo depois do onboarding: os 7 valores do radar (rótulo de acessibilidade) iguais a `SELECT pillar_* FROM profiles` e aos do resultado da F2; foco em dourado (sinal de pronto da spec) |
| T3 | Dia 1 sem histórico | Atributos: hoje = Dia 1 (ganho "+0"), projeção maior que o Dia 1 nos atributos das quests do plano; taxas com "As taxas aparecem depois do primeiro dia do programa."; calendário com S1 e a célula de hoje em contorno laranja; demais semanas futuras |
| T4 | Conclusão reflete no Insight | Concluir uma quest na Hoje e voltar ao Insight: os 2 atributos dela sobem 1 em "hoje"; a célula de hoje dessa quest fica cheia (verde); a projeção não muda |
| T5 | Perfil no Dia 1 | Nível 1, XP total igual a `SUM(amount)`, sequência "0 dias" em pt-BR e "0 days" em en, tipo de reset e foco iguais ao resultado da F2, hábitos formados com o texto da regra (8, 2 semanas, 80%) |
| T6 | Várias semanas | Dia 22 com as semanas 1 a 3 semeadas: três linhas, S2 com a porcentagem menor (piso), nenhuma "em andamento"; no Dia 23, a semana 4 aparece "em andamento" |
| T7 | Por pilar | Os 7 pilares; os sem quest com "Sem quests deste pilar"; a soma de feitas/agendadas dos pilares bate com a das semanas |
| T8 | Calendário | Escolher outra quest pelos chips: a grade troca; dias feitos cheios, dias apagados em contorno, dias sem a quest apagados; colunas com os dias da semana a partir do dia de início do programa; resumo "N feitas · M não feitas" igual ao SQL |
| T9 | Quest graduada | Com o `UPDATE` de graduação: Perfil lista "Beber água" com "Formado em" e a data do Dia 14 no formato do idioma; no calendário dela, dias depois do Dia 14 ficam "sem a quest"; as taxas das semanas 3 em diante não contam mais a quest |
| T10 | Graduada pela revisão | (opcional, se a receita T8 da F4 for usada) a quest graduada na revisão aparece em "Hábitos formados" com o último dia da semana revisada |
| T11 | Dia 67 | Recuo de 66: sem linha tracejada nem item "projeção" na legenda, frase "atributos finais"; 10 semanas sem "em andamento"; calendário com a S10 de 3 dias e nenhuma célula "hoje" |
| T12 | Escala do radar | Com as semanas semeadas, a projeção não sai do radar (a escala sobe em múltiplos de 10) |
| T13 | Erro de leitura | Com `profiles` renomeada: as duas abas mostram a tela de erro com "Tentar de novo"; restaurado o nome, "Tentar de novo" carrega |
| T14 | Hoje com zero | pt-BR: cabeçalho da Hoje com "0 dias" e card de quest com "0 seguidas" (antes "0 dia" e "0 seguida"); 1 continua "1 dia" e "1 seguida" |
| T15 | Resultado da F2 | O radar do resultado do questionário continua igual (sem camadas, foco dourado) |
| T16 | iPhone SE | 375 × 667: rótulos dos 7 pilares inteiros (risco da spec), grade do calendário sem rolagem horizontal (`scrollWidth` 375), chips quebrando linha, `StatTile` sem texto cortado |
| T17 | Idiomas | Tudo em en sem chave crua nem português: dias da semana, datas, porcentagens, "in progress", legenda |
| T18 | Acessibilidade | Radares com `accessibilityLabel` listando os valores; cada linha do calendário com "Semana N: feitas X, não feitas Y"; chips com `role=radio` e `aria-checked` |
| T19 | Virada do dia | Com o Insight aberto, relógio levado a 23:59:40 (init script da F3): depois da meia-noite, a célula de ontem não feita vira "não feita" e a de hoje fica em contorno laranja, sem recarregar a página |
| T20 | Toque nos chips | Tocar rápido em vários chips: a grade mostra a última escolhida, sem erro |

Só no iPhone (🔒, roteiro manual P8): linha tracejada e contorno do radar no `react-native-svg` nativo; dias da
semana e datas formatados pelo `Intl` do Hermes; forma `_zero` do plural no Hermes; toque nos chips com o dedo;
rolagem com a barra de abas e a safe area; leitura do VoiceOver nas linhas do calendário.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

#### 10.1.1 Árvore

```
src/engine/
  types.ts                    (M, épico + F2 + F3 + F4) tipos da §10.1.3
  insight/
    index.ts                  (novo) exports públicos
    rates.ts                  (novo) completionHistory
    calendar.ts               (novo) questCalendar
    attributes.ts             (novo) attributeInsight
    formed.ts                 (novo) formedHabits
  __tests__/
    insight.test.ts           (novo)
```

`constants.ts` não muda.

#### 10.1.2 Constantes

Nenhuma constante nova no motor. As regras reaproveitam `PILLARS`, `PROGRAM_DAYS`, `DAYS_PER_WEEK` e
`ATTRIBUTE_POINTS_PER_COMPLETION`. Constantes de UI novas ficam em `src/ui/tokens.ts` (§10.4).

#### 10.1.3 Tipos e assinaturas

```ts
// src/engine/types.ts (acrescentar)
export interface CompletionRate {
  done: number;
  scheduled: number;
  /** Whole percent rounded down; null when nothing was scheduled. */
  percent: number | null;
}

export interface WeekCompletion extends CompletionRate {
  weekNumber: number;
  /** The week still has today or later days in the program. */
  inProgress: boolean;
}

export interface PillarCompletion extends CompletionRate {
  pillar: Pillar;
}

/** Rates over the closed days of the program: Day 1 up to yesterday, capped at Day 66. */
export interface CompletionHistory {
  /** Weeks with at least one closed day, ascending. */
  weeks: readonly WeekCompletion[];
  /** Every pillar, in `PILLARS` order. */
  pillars: readonly PillarCompletion[];
}

export const CALENDAR_DAY_STATUSES = ["done", "missed", "today", "future", "off"] as const;
export type CalendarDayStatus = (typeof CALENDAR_DAY_STATUSES)[number];

export interface CalendarDay {
  date: LocalDate;
  dayNumber: number;
  status: CalendarDayStatus;
}

export interface CalendarWeek {
  weekNumber: number;
  /** Up to 7 days; the last week stops at Day 66. */
  days: readonly CalendarDay[];
  done: number;
  missed: number;
}

export interface QuestCalendar {
  questId: QuestId;
  weeks: readonly CalendarWeek[];
  done: number;
  missed: number;
}

export interface AttributeInsight {
  day1: AttributeScores;
  current: AttributeScores;
  /** null after Day 66. */
  projection: AttributeScores | null;
}

export interface FormedHabit {
  questId: QuestId;
  /** Last day of the reviewed week in which the quest graduated. */
  graduatedOn: LocalDate;
}
```

```ts
// src/engine/insight/rates.ts
import type { ProgramState } from "../progression/day";

export interface InsightInput extends ProgramState {
  completions: readonly CompletionRecord[];
  today: LocalDate;
}

export function completionHistory(input: InsightInput): CompletionHistory {
  validateProgramState(input);
  validateLocalDate(input.today);
  let last = addDays(input.today, -1);
  if (last > input.program.endDate) last = input.program.endDate;
  // acumula por semana (programWeekOf) e por pilar (catalogQuest(questId).pillar)
  for (let date = input.program.startDate; date <= last; date = addDays(date, 1)) {
    for (const { item } of scheduledOn(input, date)) {
      const done = isDoneOn(input.completions, item.questId, date);
      // soma 1 em scheduled e, se done, 1 em done, na semana e no pilar
    }
  }
  // weeks: 1..programWeekOf(start, last) (vazio se last < start), percent = ratePercent(done, scheduled),
  //        inProgress = weekLastDay(program, w) >= input.today
  // pillars: PILLARS.map(pillar => ({ pillar, done, scheduled, percent: ratePercent(...) }))
}
```

```ts
// src/engine/insight/calendar.ts
export interface QuestCalendarInput extends InsightInput {
  questId: QuestId;
}

export function questCalendar(input: QuestCalendarInput): QuestCalendar {
  validateProgramState(input);
  validateLocalDate(input.today);
  programQuestOf(input.quests, input.questId); // INVALID_PROGRESS_INPUT fora do programa
  // para w de 1 a lastWeekNumber(program): days = weekDates(program, w).map(statusOf)
}

function statusOf(input: QuestCalendarInput, date: LocalDate): CalendarDayStatus {
  if (isDoneOn(input.completions, input.questId, date)) return "done";
  if (date > input.today) return "future";
  const scheduled = scheduledOn(input, date).some(({ item }) => item.questId === input.questId);
  if (!scheduled) return "off";
  return date === input.today ? "today" : "missed";
}
```

```ts
// src/engine/insight/attributes.ts
export interface AttributeInsightInput extends InsightInput {
  day1: AttributeScores;
}

export function attributeInsight(input: AttributeInsightInput): AttributeInsight {
  validateProgramState(input);
  validateLocalDate(input.today);
  const current = currentAttributes(input.day1, input.completions);
  if (input.today > input.program.endDate) return { day1: input.day1, current, projection: null };
  const week = weekInForce(input.weeks, programWeekOf(input.program.startDate, input.today));
  const projection = week
    ? projectDay66Attributes({ ...input, week, fromDate: input.today })
    : current;
  return { day1: input.day1, current, projection };
}
```

```ts
// src/engine/insight/formed.ts
export function formedHabits(quests: readonly ProgramQuest[]): FormedHabit[] {
  return quests
    .filter((quest) => quest.status === "graduated" && quest.statusSince !== null)
    .map((quest) => ({ questId: quest.questId, graduatedOn: quest.statusSince as LocalDate }))
    .sort((a, b) => (a.graduatedOn < b.graduatedOn ? -1 : a.graduatedOn > b.graduatedOn ? 1 : 0));
  // sort estável: no empate, fica a ordem de `quests` (ordem do plano)
}
```

```ts
// src/engine/insight/index.ts
export { type AttributeInsightInput, attributeInsight } from "./attributes";
export { type QuestCalendarInput, questCalendar } from "./calendar";
export { formedHabits } from "./formed";
export { completionHistory, type InsightInput } from "./rates";
```

`scheduledOn` e `validateProgramState` vêm de `progression/day.ts`, que já os exporta no arquivo (não pelo
`progression/index.ts`); importar do arquivo, como `xp/streaks.ts` faz.

### 10.2 Data

#### 10.2.1 Migration

Nenhuma.

#### 10.2.2 Repositórios e mappers

Nenhuma mudança. Leituras pela §3.1.

### 10.3 Health

N/A.

### 10.4 UI

Tokens novos em `src/ui/tokens.ts`:

```ts
export const RADAR_DASH_PATTERN = "6 4";
export const RADAR_LAYER_STROKE_WIDTH = 2;
/** Attribute radars round their outer ring up to a multiple of this. */
export const CHART_SCALE_STEP = 10;
export const CALENDAR_CELL_MAX_SIZE = 36;
export const CALENDAR_ROW_LABEL_WIDTH = 28;
export const LEGEND_SWATCH_SIZE = 12;
```

`RadarChart` (pseudo-diff, arquivo da F2 sem commit):

```diff
+export interface RadarLayer {
+  key: string;
+  /** One value per axis, in the order of `axes`. */
+  values: readonly number[];
+  variant: "outline" | "dashed";
+}
 export interface RadarChartProps {
   axes: readonly RadarAxis[];
   max: number;
   size: number;
   accessibilityLabel: string;
+  /** Extra polygons without dots: outlines go under the main shape, dashed ones over it. */
+  layers?: readonly RadarLayer[];
 }
 ...
         {/* anéis e eixos */}
+        {outlineLayers.map((layer) => (
+          <Polygon key={layer.key} points={pointsOf(layer.values)} fill="none"
+            stroke={colors.textMuted} strokeWidth={RADAR_LAYER_STROKE_WIDTH} />
+        ))}
         <Polygon points={toPoints(valuePoints)} fill={colors.accent} ... />
+        {dashedLayers.map((layer) => (
+          <Polygon key={layer.key} points={pointsOf(layer.values)} fill="none"
+            stroke={colors.gold} strokeWidth={RADAR_LAYER_STROKE_WIDTH}
+            strokeDasharray={RADAR_DASH_PATTERN} />
+        ))}
         {/* pontos e rótulos, como hoje */}
```

`CalendarGrid` (novo):

```ts
export type CalendarCellState = "done" | "missed" | "today" | "future" | "off";

export interface CalendarGridRow {
  key: string;
  /** Short label at the start of the row ("W1"). */
  label: string;
  /** Read for the whole row ("Week 1: done 5, not done 1"). */
  accessibilityLabel: string;
  cells: readonly { key: string; state: CalendarCellState }[];
}

export interface CalendarGridProps {
  columnLabels: readonly string[];
  rows: readonly CalendarGridRow[];
}
```

Cada linha é um `View` com `accessible` e o `accessibilityLabel` da linha; as células não são focáveis. Linha
com menos células que colunas (semana 10) completa com espaços vazios para manter o alinhamento. Estilos por
estado conforme §6.4.

`src/ui/index.ts`: `export * from "./components/CalendarGrid";`.

### 10.5 App

#### 10.5.1 Árvore

```
app/(tabs)/
  insight.tsx                 (alterado, commitado na F0)
  profile.tsx                 (alterado, commitado na F0)
src/features/insight/
  useInsight.ts               (novo)
  useInsightText.ts           (novo)
  PillarRadarCard.tsx         (novo)
  AttributeCard.tsx           (novo)
  RateList.tsx                (novo)
  QuestHistory.tsx            (novo)
  ChartLegend.tsx             (novo)
src/features/profile/
  useProfileOverview.ts       (novo)
  ProfileStats.tsx            (novo)
  FormedHabitList.tsx         (novo)
```

#### 10.5.2 `useInsight`

```ts
export interface InsightData {
  profile: Profile;
  attributes: AttributeInsight;
  /** Outer ring of the attribute radar (D157). */
  attributeMax: number;
  history: CompletionHistory;
  /** Program quests in plan order, for the history picker. */
  questIds: readonly QuestId[];
  startDate: LocalDate;
  calendar(questId: QuestId): QuestCalendar;
}

type InsightState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | ({ status: "ready" } & InsightData);

export function useInsight(today: LocalDate): InsightState & { reload(): void };
```

Leitura: `openDatabase()` → `loadProgramState(db)` (null → `no_program`) → `new ProfileRepository(db).getLatest()`
(null → `no_program`). `attributeMax = ceil(max(todos os valores de day1, current, projection) / CHART_SCALE_STEP)
× CHART_SCALE_STEP`. Recarga em `useFocusEffect` e quando `today` muda; trava de "última leitura" como
`useTodayQuests.ts:83`; erro por `toErrorCode`.

#### 10.5.3 `useProfileOverview`

```ts
export interface ProfileOverview {
  profile: Profile;
  summary: ProgramSummary;   // level (LevelProgress) e overallStreak
  totalXp: number;
  formed: readonly FormedHabit[];
}
export function useProfileOverview(today: LocalDate): ProfileState & { reload(): void };
```

Lê `loadProgramState`, `ProfileRepository.getLatest`, `XpRepository.total` em paralelo; `programSummary({ program,
quests, weeks, completions, today, totalXp })`; `formedHabits(quests)`.

#### 10.5.4 Telas (pseudo-código)

```tsx
// app/(tabs)/insight.tsx
export default function InsightScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useInsight(today);
  const [questId, setQuestId] = useState<QuestId | null>(null);
  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program")
    return <Screen title={t("insight.title")}><AppText tone="muted">{t("insight.empty")}</AppText></Screen>;
  const selected = questId ?? data.questIds[0] ?? null;
  return (
    <Screen scroll title={t("insight.title")}>
      <PillarRadarCard profile={data.profile} />
      <AttributeCard attributes={data.attributes} max={data.attributeMax} />
      <RateList kind="weeks" history={data.history} />
      <RateList kind="pillars" history={data.history} focus={data.profile.focus} />
      {selected ? (
        <QuestHistory questIds={data.questIds} selected={selected} onSelect={setQuestId}
          calendar={data.calendar(selected)} startDate={data.startDate} />
      ) : null}
    </Screen>
  );
}
```

```tsx
// app/(tabs)/profile.tsx
export default function ProfileScreen() {
  // loading/error como acima; no_program: texto profile.empty + Button "Ajustes"
  return (
    <Screen scroll title={t("profile.title")}>
      <ProfileStats summary={data.summary} totalXp={data.totalXp} />
      <Card>SectionLabel profile.resetType.label + resetTypes.<tipo></Card>
      <Card style={gold}>SectionLabel profile.focus.label + pillars.<foco></Card>
      <FormedHabitList formed={data.formed} />
      <Button variant="secondary" label={t("profile.openSettings")} onPress={() => router.push("/settings")} />
    </Screen>
  );
}
```

### 10.6 i18n

pt-BR (en ao lado, em comentário; mesma árvore nos dois arquivos):

```ts
today: {
  header: {
    streakValue_zero: "{{count}} dias",               // "{{count}} days"
    // streakValue_one e streakValue_other continuam
  },
  quest: {
    streak_zero: "{{count}} seguidas",                // "{{count}} in a row"
  },
},
insight: {
  title: "Insight",                                    // existe
  empty: "...",                                        // existe
  pillars: {
    label: "Pilares do Dia 1",                         // "Day 1 pillars"
    radarA11y: "Gráfico dos 7 pilares do Dia 1. {{summary}}",   // "Chart of the 7 Day 1 pillars. {{summary}}"
    valueA11y: "{{pillar}}: {{value}} de 100",         // "{{pillar}}: {{value}} out of 100"
  },
  attributes: {
    label: "Atributos",                                // "Attributes"
    radarA11y: "Gráfico dos 5 atributos. {{summary}}", // "Chart of the 5 attributes. {{summary}}"
    legendDay1: "Dia 1",                               // "Day 1"
    legendNow: "Hoje",                                 // "Today"
    legendProjection: "Dia {{day}} (projeção)",        // "Day {{day}} (projection)"
    gain: "+{{gain}}",                                 // "+{{gain}}"
    row: "{{day1}} → {{current}}",                     // "{{day1}} → {{current}}"
    projection: "Dia {{day}}: {{value}}",              // "Day {{day}}: {{value}}"
    rowA11y: "{{attribute}}: Dia 1 {{day1}}, hoje {{current}}, projeção do Dia {{day}} {{projection}}",
    rowFinalA11y: "{{attribute}}: Dia 1 {{day1}}, final {{current}}",
    projectionNote: "A projeção supõe todas as quests da semana atual feitas até o Dia {{day}}.",
    // "The projection assumes every quest of the current week is done until Day {{day}}."
    finished: "O programa terminou. Estes são os atributos finais.",
    // "The program is over. These are your final attributes."
  },
  rates: {
    weeksLabel: "Conclusão por semana",                // "Completion by week"
    pillarsLabel: "Conclusão por pilar",               // "Completion by pillar"
    week: "Semana {{week}}",                           // "Week {{week}}"
    weekInProgress: "Semana {{week}} · em andamento",  // "Week {{week}} · in progress"
    value: "{{percent}}% · {{done}} de {{scheduled}}", // "{{percent}}% · {{done}} of {{scheduled}}"
    valueA11y: "{{label}}: {{done}} de {{scheduled}} feitas, {{percent}}%",
    // "{{label}}: {{done}} of {{scheduled}} done, {{percent}}%"
    nothingScheduled: "Nada agendado",                 // "Nothing scheduled"
    noPillarQuests: "Sem quests deste pilar",          // "No quests in this pillar"
    empty: "As taxas aparecem depois do primeiro dia do programa.",
    // "Rates show up after the first day of the program."
    note: "Contam só os dias que já terminaram.",      // "Only days that are over count."
  },
  history: {
    label: "Histórico por quest",                      // "History by quest"
    pickA11y: "Ver o histórico de {{quest}}",          // "Show the history of {{quest}}"
    weekShort: "S{{week}}",                            // "W{{week}}"
    weekday: "{{date, datetime}}",                     // idem (formatParams: weekday "short")
    rowA11y: "Semana {{week}}: feitas {{done}}, não feitas {{missed}}",
    // "Week {{week}}: done {{done}}, not done {{missed}}"
    summary: "Feitas: {{done}} · Não feitas: {{missed}}",
    // "Done: {{done}} · Not done: {{missed}}"
    legend: {
      done: "Feita",                                   // "Done"
      missed: "Não feita",                             // "Not done"
      today: "Hoje",                                   // "Today"
      future: "Ainda não chegou",                      // "Not yet"
      off: "Sem a quest",                              // "Not scheduled"
    },
  },
},
profile: {
  title: "Perfil",                                     // existe
  empty: "...",                                        // existe
  openSettings: "Ajustes",                             // existe
  level: {
    label: "Nível",                                    // "Level"
    progress: "{{current, number}}/{{next, number}} XP",          // idem
    progressA11y: "Nível {{level}}: {{current}} de {{next}} XP para o próximo",
    // "Level {{level}}: {{current}} of {{next}} XP to the next one"
  },
  totalXp: {
    label: "XP total",                                 // "Total XP"
    value: "{{xp, number}}",                           // idem
  },
  streak: {
    label: "Sequência",                                // "Streak"
    value_zero: "{{count}} dias",                      // "{{count}} days"
    value_one: "{{count}} dia",                        // "{{count}} day"
    value_other: "{{count}} dias",                     // "{{count}} days"
    hint: "Dias seguidos com pelo menos {{percent}}% das quests do dia.",
    // "Days in a row with at least {{percent}}% of the day's quests."
  },
  resetType: { label: "Tipo de reset" },               // "Reset type"
  focus: { label: "Foco do programa" },                // "Program focus"
  formed: {
    label: "Hábitos formados",                         // "Formed habits"
    since: "Formado em {{date, datetime}}",            // "Formed on {{date, datetime}}"
    itemA11y: "{{quest}}, formado em {{date, datetime}}",
    // "{{quest}}, formed on {{date, datetime}}"
    empty: "Nenhum hábito formado ainda. Uma quest se forma com nota de automaticidade {{min}} ou mais por {{weeks}} semanas e pelo menos {{percent}}% de conclusão.",
    // "No formed habits yet. A quest is formed with an automaticity rating of {{min}} or more for {{weeks}} weeks and at least {{percent}}% completion."
  },
},
```

Datas com `formatParams`, como `review.range`: `{ date: { day: "numeric", month: "short" } }` para a graduação e
`{ date: { weekday: "short" } }` para as colunas. `engineKeys.test.ts`: acrescentar
`CALENDAR_DAY_STATUSES.map((status) => \`insight.history.legend.${status}\`)`.

### 10.7 Docs de convenção (mesma entrega)

- `AGENTS.md` § Motor, árvore: linha `insight/  # agregações do Insight e do Perfil: taxas por semana e pilar,
  calendário por quest, atributos, hábitos formados`. § Design system: `RadarChart` passa a "radar de N eixos,
  com camadas de contorno e tracejada"; acrescentar `CalendarGrid`.
- `docs/ARCHITECTURE.md`, fluxo principal: item 8, "Insight e Perfil (`app/(tabs)/insight`, `profile`) só leem:
  o motor (`src/engine/insight`) agrega taxas, calendário, atributos e hábitos formados a partir das conclusões e
  do plano gravados".
- `docs/PENDING.md`: P8 nova; "quando" das skills de design passa de "antes da F5" para "antes da próxima tela
  nova (F7)".

### 10.8 Ordem de implementação e commits

Ordem: engine → ui → app → i18n → docs. Sem `data` e sem `health`.

1. `feat(engine): add completion rates by week and pillar` (`insight/rates.ts`, `insight/index.ts`, tipos, testes
   de R173 a R175)
2. `feat(engine): add per-quest completion calendar` (`insight/calendar.ts`, tipos, testes de R178)
3. `feat(engine): add attribute insight and formed habits` (`insight/attributes.ts`, `insight/formed.ts`, tipos,
   testes de R176, R177 e R179)
4. `feat(ui): add dashed and outline layers to the radar chart` (`RadarChart.tsx`, tokens do radar)
5. `feat(ui): add calendar grid component` (`CalendarGrid.tsx`, tokens do calendário e da legenda,
   `src/ui/index.ts`)
6. `feat(app): show pillars, attributes, rates and quest history on insight` (`src/features/insight/*`,
   `app/(tabs)/insight.tsx`)
7. `feat(app): show level, streak and formed habits on profile` (`src/features/profile/*`,
   `app/(tabs)/profile.tsx`)
8. `feat(i18n): add insight and profile texts` (`pt-BR.ts`, `en.ts`, `engineKeys.test.ts`)
9. `fix(i18n): use the zero form for streak counts in portuguese` (`_zero` das duas chaves da Hoje)
10. `docs(claude): document the insight engine module and calendar grid` (`AGENTS.md`)
11. `docs(docs): add insight and profile to the architecture flow and pending items` (`ARCHITECTURE.md`,
    `PENDING.md`)
12. `docs(features): insight-profile`

Arquivos que já estão alterados sem commit (épico, F2, F3, F4) e que a F5 altera de novo; o revisor separa o
trecho da F5 no plano de commits:

| Arquivo | Estado | De quem | O que a F5 muda |
|---------|--------|---------|-----------------|
| `src/engine/types.ts` | `M` | épico + F2 + F3 + F4 | tipos da §10.1.3 |
| `src/ui/components/RadarChart.tsx` | `??` | F2 | `layers` |
| `src/ui/tokens.ts` | `M` | F2 + F3 + F4 | tokens da §10.4 |
| `src/ui/index.ts` | `M` | F2 + F3 | export do `CalendarGrid` |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `M` | épico + F2 + F3 + F4 | `insight.*`, `profile.*`, `_zero` |
| `src/i18n/__tests__/engineKeys.test.ts` | `M` | épico + F2 + F3 + F4 | uma checagem |
| `AGENTS.md` | `M` | épico + F2 + F3 + F4 | §10.7 |
| `docs/ARCHITECTURE.md` | `M` | épico + F2 + F3 + F4 | item 8 |
| `docs/PENDING.md` | `M` | épico + F2 + F3 + F4 | P8; "quando" das skills |

Arquivos commitados que a F5 altera: `app/(tabs)/insight.tsx`, `app/(tabs)/profile.tsx`.

Arquivos novos da F5: `src/engine/insight/{index,rates,calendar,attributes,formed}.ts`,
`src/engine/__tests__/insight.test.ts`, `src/ui/components/CalendarGrid.tsx`, `src/features/insight/*` (7),
`src/features/profile/*` (3).

`src/data/*`, `src/health/*`, `app/_layout.tsx`, `app/index.tsx` e `app/(tabs)/_layout.tsx` não mudam.

### 10.9 Pontos de extensão para as features seguintes

- Marcação diária opcional das graduadas (Q70): o calendário já desenha qualquer quest do programa; falta a
  quest graduada aparecer na Hoje e o calendário tratar a conclusão dela depois de `status_since` (hoje vira
  `done`, porque `done` vem antes de `off` em `statusOf`).
- Estado "pulada" no calendário (Q69): ler `skips` no hook e passar ao `questCalendar`.
- F7: o ciclo seguinte depois do Dia 66 precisa decidir se o Insight soma programas ou mostra só o atual.
- F8: as ilustrações podem entrar nos cards de "Hábitos formados".

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P8 (nova). Abrir Insight e Perfil no Expo Go.** Quando: depois do merge da F5 (depois da P7). Por quê: a linha
  tracejada e o contorno do radar no `react-native-svg` nativo, os dias da semana e as datas formatados pelo
  `Intl` do Hermes, a forma `_zero` do plural no Hermes, o toque com o dedo nos chips do histórico e a rolagem
  com a barra de abas só existem no aparelho. Como: `pnpm start`, ler o QR com a câmera; na aba Insight, conferir
  o radar dos pilares igual ao do resultado do questionário, o radar dos atributos com o Dia 1 em contorno e a
  projeção tracejada em dourado, as colunas do calendário com os dias da semana no idioma escolhido e trocar de
  quest pelos chips; concluir uma quest na Hoje e voltar ao Insight (o atributo sobe 1); na aba Perfil, conferir
  nível, XP total, sequência ("0 dias" num dia sem sequência), tipo de reset, foco e o botão "Ajustes". Para
  conferir: nenhum texto cortado nos três quadros do Perfil e nenhuma rolagem horizontal no calendário. Não
  precisa de backup nem de reinstalar: a F5 não tem migration e não grava nada.
- **Skills de design (continua).** A F5 seguiu sem `brainstorming`, `frontend-design` e `ui-ux-pro-max`; o
  `/review` muda o "quando" para "antes da próxima tela nova (F7)".
- **P1 (continua).** Transcrição das gravações do Life Reset.

Nada a reinstalar, nenhuma permissão nova do iOS, nenhum backup. Rollback: reverter os commits; a F5 só lê, então
nenhum dado fica órfão.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q67 | O "radar de 7 eixos com o Dia 1 e a projeção tracejada" da spec é dos pilares ou dos atributos? | (a) dois radares: 7 pilares do Dia 1 (sem projeção) e 5 atributos com Dia 1, hoje e projeção tracejada; (b) só o radar dos atributos; (c) um radar de 7 pilares com uma projeção dos pilares | (a). O § XP só define projeção para atributos, e nenhuma regra faz pilar mudar depois do questionário; (c) seria regra nova sem origem. (a) cumpre os dois sinais da spec (pilares iguais ao perfil; atributos × Dia 1). Efeito: o Insight tem dois radares e fica mais longo no iPhone SE. | "No Insight, o radar dos pilares mostra o Dia 1; o radar dos 5 atributos mostra o Dia 1, o valor atual e a projeção do Dia 66 tracejada." |
| Q68 | A taxa por semana e por pilar conta hoje? | (a) só dias encerrados (até ontem); (b) inclui hoje inteiro; (c) inclui hoje só com o que já foi feito | (a). Regra sem origem; é a leitura que não muda ao longo do dia e segue o streak geral, que não conta hoje como falta. Efeito: no Dia 1 não há taxa, e a conclusão de hoje só entra amanhã (o calendário e os atributos já mostram na hora). | "A taxa de conclusão no Insight conta os dias que já terminaram." |
| Q69 | O calendário mostra a quest pulada diferente da não feita? E a versão mínima? | (a) pulada = não feita; mínima = feita; (b) estado "pulada" (lendo `skips`) e "feita na mínima" | (a). Q58 diz que pular conta como falta; o corte pede "calendário simples de conclusões". Efeito: o motivo do pulo não aparece em lugar nenhum fora da Hoje. | Se (b): "O histórico da quest marca à parte os dias pulados e os feitos na versão mínima." |
| Q70 | Quem entrega a "marcação diária opcional" das quests graduadas (§ Progressão, fases)? | (a) fica fora da F5; vira item de uma spec futura; (b) entra na F5 (Hoje mostra as graduadas como opcionais, sem XP ou com XP) | (a). Não está no corte da spec, e (b) mexe na Hoje, no XP e nos streaks (D52 do épico tira as graduadas de tudo isso). Efeito: depois de graduar, a quest some do dia a dia; só a lista do Perfil fica. | Se (b), definir no § XP se a marcação opcional dá XP e se conta no dia completo e no streak. |

Continuam abertas, sem mudança pela F5: Q38 e Q56 (contrato de streak; o Perfil não mostra marco porque o
contrato é sempre nulo), Q41 (projeção repete a semana atual; a F5 só a desenha), Q44 (depois do Dia 66), Q58
(pulo conta como falta, usado em R173 e R178), Q60 (quest flexível só nos dias sugeridos), Q63 a Q66 da F4.

### Constantes provisórias

| Constante ou regra | Valor adotado | Pergunta |
|--------------------|---------------|----------|
| radares do Insight (sem constante) | pilares do Dia 1 + atributos com Dia 1, hoje e projeção | Q67 |
| dias contados na taxa (sem constante) | até ontem, cortado no Dia 66 | Q68 |
| pulada e mínima no calendário (sem constante) | pulada = não feita; mínima = feita | Q69 |
| marcação das graduadas (sem constante) | fora | Q70 |
| `CHART_SCALE_STEP` (token de UI, não é regra) | 10 | (nenhuma; apresentação) |
