# Plano: quest-detail (F3, detalhe e histórico da quest)

Spec de origem: [`specs/quest-detail.md`](../../../../specs/quest-detail.md) (`status: approved`, F3,
`depends_on: [today-screen, quest-card-scenes]`). A `today-screen` está entregue e arquivada
(`docs/features/today-screen/`). A `quest-card-scenes` e a `today-visual` estão no mesmo working tree, sem commit:
`develop` e `test` em `done`, `review` em `in-progress` com o plano de commits aguardando aprovação
(`docs/features/{quest-card-scenes,today-visual}/STATE.md`). Este plano parte do disco, não do `main`: `QuestCard`
com a cena inteira, `SceneImage`, `QUEST_SCENE_FOCUS`, `QuestControls` (`QuestCheck`, `QuestPressArea`), `Sheet`,
`SkipSheet`, `XpRise`, `Pill`, `Notice`, `ChainCard` e o resgate no quadro (R209).

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/design/` ou o padrão do repo e, na
ambiguidade real, o menor raio de impacto. A numeração continua a da `today-visual`: regras a partir de R211,
decisões a partir de D303, perguntas a partir de Q105, pendências a partir de P16. Os critérios do `/test` (T1 em
diante) valem só neste plano.

O revisor está mexendo na animação de entrada da `Sheet` (`src/ui/components/Sheet.tsx`) enquanto este plano é
escrito. O plano usa só a interface pública dela (`visible`, `accessibilityLabel`, `onClose`, `dismissible`,
`children`) e não muda o arquivo.

Decisões herdadas que este plano cumpre: os atributos e a legenda da fase mínima saíram do card e vêm para a tela da
quest (D254 da `quest-card-scenes`; `attributes()` e `caption()` continuam em `useQuestText.ts:81-89`); o toque longo
no card continua abrindo a `SkipSheet` como atalho, além do "Pular hoje" da tela da quest (D268 e Q102 da
`today-visual`); as chaves `today.quest.{complete,undo,unskip}` ficaram no i18n para esta tela (D302).

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Cada quest ganha uma tela própria, aberta pelo toque no texto do card da Hoje: cena grande no topo,
streak, nome, a frase se–então, meta do dia, progresso da semana, XP, versão mínima, últimos 7 dias e atributos, com
Concluir e Pular. Dela sai o histórico: calendário do mês, taxa, sequência e meta de cada semana.

**Objetivos (corte mínimo da spec):**

| Item da spec | Como entra |
|--------------|------------|
| Tocar no nome do card abre a tela da quest | `QuestPressArea` ganha `onPress` (prop `open`); o `QuestCard` e as linhas do `ChainCard` repassam. A Hoje faz `router.push` para `/quest/<id>?date=<dia do quadro>` (D304). |
| A tela mostra cena no topo, streak, nome, frase, meta de hoje, progresso da semana, XP, versão mínima, últimos 7 dias e atributos | Rota `app/quest/[questId]/index.tsx`, com `HeroScreen` + `SceneHero` novos em `src/ui`, três `StatTile`, um `Card` da versão mínima, faixa de 7 dias no `CalendarGrid` e a linha de atributos. Dados de `questDetail` (motor, R211 a R214). |
| Concluir e Pular hoje funcionam igual ao card | `useQuestActions` (o mesmo da Hoje) por trás de `useQuestDetailActions`; "Pular hoje" abre a mesma `SkipSheet`. Feita mostra "Desfazer", pulada mostra "Desfazer pulo" (D312, D313). |
| "Ver histórico" abre o calendário do mês com os dias agendados (feita, falta, hoje, sem quest), a taxa, a sequência e a meta de cada semana | Rota `app/quest/[questId]/history.tsx`. Dados de `questHistory` (motor, R215 a R217): meses em grade de domingo a sábado, taxa dos dias fechados, `questStreak` e uma linha por semana. |

Telas da spec atendidas: `QuestDetail` e `QuestHistory`.

**Fora de escopo:**

- Editar a âncora ou a meta pela tela da quest; notas e comentários por quest (Fora do corte da spec).
- Tela de dia completo depois do Concluir (`DayComplete.dc.html`, link do botão no artboard): é da `celebrations`. Aqui
  o Concluir volta para a Hoje.
- A linha da semana seguinte com a meta projetada ("Semana 3 · 15 · 4× · depois da revisão", `QuestHistory.dc.html`):
  depende do resultado da revisão, que o motor só conhece depois dela (D321, Q110).
- Contagem "12 sem quest" na legenda do mês: a legenda mostra os estados sem número.
- Âncora em negrito dentro da frase ("**Depois de acordar**, eu vou…"): a frase vem inteira de `ifThen.sentence` e
  partir a chave muda o onboarding e a Hoje (D308).
- Descrição da cena para o VoiceOver (`aria-label` do hero no artboard): as 32 cenas são decorativas no app inteiro e
  não há texto para elas no i18n (D307, Q112).
- Lista de conclusão da semana por quest no Insight, com a mais baixa destacada e link para o detalhe: corte da
  `insight-profile-polish`. Aqui o Insight só troca o calendário por uma lista de links para o histórico (D322).
- Gesto de arrastar para voltar além do que o `Stack` do iOS já dá.

**Corte mínimo.** É o da spec. No dia seguinte você toca em Flexões na Hoje, vê a meta do dia, a semana, a versão
mínima e os últimos 7 dias, conclui por ali e abre o histórico do mês.

**Camadas impactadas:** `engine` (agregações da tela da quest e do histórico), `ui`, `app`/`features`, `i18n` e os
docs `docs/SCREENS.md` e `AGENTS.md`. Sem `data` e sem `health`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova. Rotas do `expo-router` (`useLocalSearchParams`, `router`),
`ScrollView`, `react-native-svg` para o véu do hero e `react-native-safe-area-context` já estão no projeto.

**Dependências entre features.** `today-screen` entregue. `quest-card-scenes` e `today-visual` no working tree, com
`test` em `done`. Existem `questCalendar` (`src/engine/insight/calendar.ts:31`), `questStreak`
(`src/engine/xp/streaks.ts:45`), `questWeekRate` (`src/engine/progression/rates.ts:15`), `completionXp`
(`src/engine/xp/xp.ts:32`), `buildDayBoard` (`src/engine/progression/board.ts:61`), `useQuestActions`,
`useQuestText`, `SkipSheet`, `XpRise`, `CalendarGrid`, `StatTile`, `IconButton`, `Pill` e `ChartLegend`.

**Muda regra do motor?** Não muda nenhuma regra de XP, streak ou progressão. Entram funções de leitura que juntam
regras que já existem para a tela da quest (R211 a R217). Os dois números novos (7 dias e semana começando no domingo)
vêm da spec e do artboard.

### 1.1 Fontes lidas

- `specs/quest-detail.md` (inteira, com a pergunta em aberto) e `specs/insight-profile-polish.md` (para não pisar no
  corte dela).
- `docs/PRODUCT-SPEC.md` § Questionário (plano se–então, linha 123), § Progressão semanal e adaptação (linhas
  249-288: meta da semana, semanas 1 a 3 com a versão mínima, resgate), § XP, atributos e níveis (linhas 302-338: 25
  XP, bônus de início, dois atributos, streak por quest).
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra: KB-2 (frase se–então), KB-4 (versão mínima nas semanas 1 a 3), KB-6
  (falta isolada), KB-8 (mesmos dias da semana), KB-11 (bônus de início).
- `docs/SCREENS.md`: inventário (`QuestDetail`, `SkipSheet`, `QuestHistory`, `Insight`), fluxo "Dia normal" e
  § Padrões de tela ("Hero com cena", "Folha").
- `docs/design/README.md` (ordem de autoridade, medidas, cores) e os artboards `QuestDetail.dc.html`,
  `QuestHistory.dc.html` e `Main.dc.html` (o link do card, linha 71).
- `specs/research/screen-gaps.md` § 4 (o "5/7" de exemplo do `QuestDetail` não bate com a regra do streak).
- `AGENTS.md` § Motor, § Telas, § Design system, § i18n, § Módulos nativos, § Testes.
- `docs/features/quest-card-scenes/analyze/plan.md` (D254, Q98, §10.9) e `docs/features/today-visual/analyze/plan.md`
  (D268, D302, Q102, Q104, §10.9), com os `review.md` e `test/report.md` das duas.
- Código: `app/_layout.tsx`, `app/(tabs)/{today,insight}.tsx`, `app/review/_layout.tsx`, `src/features/today/*`,
  `src/features/insight/*`, `src/features/illustrations/scenes.ts`, `src/ui/components/{QuestCard,QuestControls,ChainCard,Scene,Sheet,CalendarGrid,StatTile,IconButton,Pill,Screen,XpRise,Button,Card}.tsx`,
  `src/ui/tokens.ts`, `src/engine/types.ts`, `src/engine/progression/{board,day,weeks,rates,rescue,access,cards}.ts`,
  `src/engine/insight/{calendar,rates}.ts`, `src/engine/xp/{xp,edit,streaks}.ts`,
  `src/engine/__tests__/insight.test.ts` (R178).

Referências não lidas: nenhuma. A spec não cita prints do app de referência.

**Direção visual.** Os dois artboards definem a direção e a ordem de autoridade do `docs/design/README.md` manda
segui-los, então não houve rodada de `brainstorming`. Os desvios estão nas decisões.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D303 | Rotas `app/quest/_layout.tsx` (`Stack` sem cabeçalho), `app/quest/[questId]/index.tsx` (detalhe, parâmetro `date`) e `app/quest/[questId]/history.tsx`. `app/_layout.tsx` registra `quest` com `headerShown: false` e título traduzido | Modal; rotas soltas `app/quest-detail.tsx` com tudo em parâmetro | `docs/SCREENS.md` chama as duas de "telas empilhadas sobre a aba". O `review` já usa o mesmo desenho (`app/review/_layout.tsx`). O `[questId]` na rota deixa o histórico sair do detalhe e do Insight pelo mesmo endereço. |
| D304 | O toque no bloco de texto do card (nome, frase e metadados, o `QuestPressArea`) abre a tela da quest no dia do quadro. Vale para o `QuestCard` e para cada linha do `ChainCard`, em qualquer aba e em qualquer dia. O toque longo continua abrindo a `SkipSheet` | Só o nome como alvo; o card inteiro, incluindo o check | No `Main.dc.html:71` o link envolve nome e metadados, que é exatamente o `QuestPressArea`. Só o nome daria um alvo pequeno. O check continua separado para não concluir por engano. Pergunta Q111. |
| D305 | Enquanto a Hoje grava uma ação (`actions.isSaving`), o toque no card não abre a tela da quest | Abrir sempre | A trava de gravação (`savingRef`, `useQuestActions.ts:45`) é por instância do hook. A tela da quest tem a sua; abrir no meio de uma gravação da Hoje e concluir logo em seguida rodaria duas gravações juntas, e o bônus do dia sairia de uma leitura velha (comentário em `useQuestActions.ts:38-41`). |
| D306 | Os dados da tela da quest vêm de uma função nova do motor, `questDetail`, que monta o quadro do dia com `buildDayBoard` e pega a quest dele (R211), e soma o progresso da semana (R212), o XP (R213) e os últimos 7 dias (R214) | Montar no hook a partir do quadro e de chamadas soltas | A meta do dia, o estado, o streak e o XP já são regras do motor. Um ponto de entrada puro dá teste com fixture e deixa o hook só lendo o banco (regra de ouro 1; `AGENTS.md` § Telas: "Regra de negócio fica no motor"). |
| D307 | Topo com `HeroScreen` (tela nova em `src/ui`: cena de 300 pt atrás da barra de status, conteúdo subindo 40 pt sobre ela, rodapé fixo) e `SceneHero` (em `Scene.tsx`: `SceneImage` com o foco de `questSceneFocus` e um véu em SVG de baixo para cima e de cima para baixo). A cena continua decorativa, escondida do VoiceOver, e não fica cinza quando a quest está feita. Sem cena, ou com falha de carga, o topo fica na cor `surface` com o mesmo véu | Reaproveitar o `Screen` com um `backdrop`; descrever a cena para o VoiceOver | `docs/SCREENS.md` § Padrões: "Hero com cena: cerca de 300 pt de cena no topo, com degradê até o fundo, e o conteúdo sobe uns 40 pt por cima". O `Screen` respeita a área segura de cima e não deixa a cena passar por trás da barra de status. O `Health` do onboarding usa o mesmo padrão, então o componente fica em `src/ui`. O app não tem descrição de cena em nenhum lugar (Q112). O cinza é padrão do card, não do hero. |
| D308 | Nome em `typography.title` (Unbounded 24/30) e frase em `body` `textMuted`, inteira, sem negrito na âncora | Unbounded 30/34 como no artboard; partir a frase em duas chaves | Nomes como "Treino de força (academia)" quebram em três linhas com 30 pt em 358 pt de largura. A frase vem de `ifThen.sentence` (`usePlanText.ts:21`), usada no onboarding e na Hoje; partir a chave mexe nos dois. |
| D309 | Três tiles (`StatTile`): (1) rótulo do dia ("Hoje", "Ontem", "Amanhã" ou a data curta) com a meta do dia; (2) "Semana N" com feitas/agendadas da semana do programa (R212); (3) "Vale" com o XP da conclusão em dourado, ou "Ganho" quando a quest já está feita (R213) | "HOJE" fixo; "+25 XP" fixo; "GANHO" para tudo | A tela abre em qualquer dia do quadro (D304), então "hoje" estaria errado em ontem e amanhã. A spec cita "para saber a meta de amanhã". O XP real segue a D281 da `today-visual` (35 nas 21 primeiras conclusões, metade no dia difícil). "Ganho" antes de concluir diria que o XP já entrou. |
| D310 | Valor do primeiro tile: a versão mínima por extenso quando o dia pede a mínima (fase mínima ou dia difícil), a meta formatada por `useGoalText` nos outros casos e "Sim ou não" nas quests de marcar | Número solto, como o "15" do artboard | O número sem unidade não diz se são flexões, minutos ou um horário. As regras de "qual meta o dia pede" já estão em `questsForDay` (`day.ts:99-110`) e em `useQuestText.goal` (`useQuestText.ts:42-48`). |
| D311 | Abaixo da frase, uma linha com o estado do dia quando a quest não está em A fazer ("Feita", "Feita na versão mínima", "Motivo: …", "Pulada"), de `useQuestText.status` | Sem estado na tela | Na tela da quest não há abas; sem essa linha não se sabe que a quest já foi feita ou pulada até olhar o rodapé. |
| D312 | Card "Versão mínima": a versão mínima por extenso, "Para os dias difíceis." e, nas semanas 1 a 3, a legenda "Semana N de 3 com a versão mínima" (`useQuestText.caption`). Abaixo dos 7 dias, a linha "FOR +1 · CON +1" (`useQuestText.attributes`) à esquerda e "Ver histórico ›" à direita | Atributos num card à parte | Cumpre a D254 da `quest-card-scenes`: atributos e legenda da fase mínima voltam aqui. A posição é a do artboard. |
| D313 | Rodapé fixo, só em dia editável (hoje e ontem): A fazer → "Concluir" (primário) e "Pular hoje" (texto apagado; "Pular" em ontem); Feita → "Desfazer"; Pulada → "Desfazer pulo". Dia só leitura: sem rodapé e com a linha "Só dá para mudar hoje e ontem." no conteúdo. Botões usam as chaves `today.quest.*` que a D302 guardou | Rodapé também em dia só leitura, com botões desabilitados | Mesma regra do card (`TodayQuestList.tsx:37-76`). "Pular hoje" em ontem estaria errado, mesmo motivo da D293. Botão desabilitado sem motivo confunde. |
| D314 | Concluir: depois da gravação, o "+N XP" (`XpRise`) sobe sobre o botão por `XP_RISE_DURATION_MS` com os botões desabilitados, e a tela volta para a Hoje. Com "reduzir movimento", volta na hora. Pular (pela folha) volta na hora. Desfazer e Desfazer pulo ficam na tela e recarregam. "Fazer a versão mínima" da folha é o Concluir | Ficar na tela depois de concluir; voltar sem "+XP" | O fluxo "Dia normal" do `docs/SCREENS.md` leva Concluir e Pular de volta para a Hoje. O "+XP" mantém a confirmação que o card dá (Q104). A Hoje recarrega no foco (`useTodayQuests.ts:98`), então a quest já aparece em Feitas ou Puladas. Pergunta Q107. |
| D315 | `useQuestDetailActions` (hook novo) envolve o `useQuestActions` e decide o que fazer depois de cada gravação (sair, comemorar e sair, ou recarregar) | Reusar o `useCompletionFeedback` da Hoje | O `useCompletionFeedback` foi feito para segurar um card no quadro e recarregar (`useCompletionFeedback.ts:26`); aqui a saída depende do tipo de gravação. O `useQuestActions` não muda. |
| D316 | "Pular hoje" abre a mesma `SkipSheet` da Hoje, sem mudança no componente | Folha nova | Ponto de extensão previsto na §10.9 da `today-visual`. A folha recebe nome, versão mínima e callbacks (`SkipSheet.tsx:12-21`). |
| D317 | Voltar: `IconButton` redondo sobre a cena (prop nova `backdrop`: fundo `background` com opacidade e borda creme fraca) com `common.back`. Com histórico de navegação, `router.back()`; sem ele (endereço aberto direto no navegador), `router.replace("/today")` no detalhe e `router.replace` para o detalhe de hoje no histórico | Cabeçalho do `Stack` com o botão padrão | O artboard põe o botão sobre a cena. O `Stack` mostraria uma barra por cima do hero. A falta de histórico acontece no `/test` e em link direto; `app/_layout.tsx:47-54` já trata o mesmo caso em Ajustes. |
| D318 | Selo de streak no topo direito com o `Pill` que existe (`FlameIcon` + `today.quest.streak`, "12 seguidas") | Selo translúcido novo; "12 dias" como no artboard | O streak por quest conta ocorrências, não dias (`PRODUCT-SPEC.md:333`; `specs/research/screen-gaps.md` § 4). O texto do card já é "seguidas". O `Pill` tem fundo `surface` opaco, que lê bem sobre a cena. |
| D319 | Últimos 7 dias: `CalendarGrid` de uma linha, sem rótulo de linha, com a inicial do dia da semana em cima (formato `narrow`: "D S T Q Q S S" em pt-BR, "S M T W T F S" em en). A janela termina no dia aberto. Dias antes do Dia 1 ficam vazios, sem célula | Janela sempre terminando hoje; janela só com os dias do programa | "Últimos 7 dias" de um dia passado ou de amanhã faz sentido a partir daquele dia. Coluna vazia mantém o alinhamento de 7 colunas no começo do programa. |
| D320 | `CalendarGrid` muda: rótulo de linha opcional (sem rótulo em nenhuma linha, a coluna some), célula `null` vira espaço vazio em qualquer posição, célula com `label` opcional (o número do dia), `cellMaxSize` opcional, e o visual do protótipo: feita em `accent` com o número em `background`, hoje com borda creme de 2 pt, falta com borda tracejada `textMuted`, futuro com borda fina `border`, sem quest com fundo `border` a 50% e número `textMuted` a 40%; raio `radius.sm` na grade | Componente novo para o mês; manter o verde de feita | Depois da D322 só as duas telas da quest usam o `CalendarGrid`, então mudar o visual não afeta o Insight. O artboard pinta feita de laranja. "#4a4038" do artboard não está no `tokens.ts`; ele é o `textMuted` a cerca de 40% sobre o fundo, então entra por `withOpacity` (`src/ui/color.ts`), sem hex novo. A falta tracejada é a do `QuestDetail.dc.html` e fica diferente do dia sem quest, como a spec pede. |
| D321 | Histórico: cabeçalho com voltar, rótulo "Histórico" e o nome; três tiles (Feitas, Taxa, Sequência); card do mês com setas de 44 pt (desabilitadas nas pontas), o nome do mês, a grade e a legenda (`ChartLegend` do Insight com `CalendarCell`); card "Meta por semana" com uma linha por semana, a atual em laranja e marcada "em andamento". Abre no mês de hoje (ou no primeiro ou último mês do programa, se hoje cair fora). Sem a linha da semana seguinte projetada | Grade por semana do programa, como no Insight; projetar a semana seguinte | A spec pede "calendário do mês". A meta da semana seguinte sai da revisão (`reviewWeek`), e projetar antes dela seria regra nova. Q110. |
| D322 | O histórico sai do Insight, como a spec recomenda. O card `QuestHistory` vira `QuestHistoryLinks`: o rótulo "Histórico por quest" e uma linha por quest do programa (nome e seta), que abre `/quest/<id>/history`. `useInsight` deixa de calcular `calendars` e `startDate`; `QuestHistory.tsx` sai; `useInsightText` perde `weekdayLabels`, `weekRowLabel` e `weekRowA11y` | Deixar o Insight como está até a `insight-profile-polish`; levar para a tela da quest | Recomendação da pergunta da spec ("sim"). O link vai para o histórico, e não para o detalhe, porque o detalhe é de um dia e a quest pode não estar agendada hoje (graduada, pausada, 3× por semana). A lista de conclusão por quest com destaque e link para o detalhe fica para a `insight-profile-polish`, que recompõe o `insight.tsx` (Q105, Q106). |
| D323 | Taxa do histórico: dias fechados do programa (Dia 1 até ontem, limitado ao Dia 66), um agendamento por dia, feita só se concluída naquele dia, pulada conta como não feita, porcentagem arredondada para baixo (R216). Feitas: todas as conclusões da quest no programa (`calendar.done`). Sequência: `questStreak` | Somar o `questWeekRate` de cada semana (conta a quest flexível em qualquer dia) | É a regra que o Insight já usa (`insight/rates.ts:32-35`, R173), aplicada a uma quest. A taxa não cai toda manhã. Pergunta Q108, porque a revisão semanal mede a quest flexível de outro jeito. |
| D324 | Grade do mês: semana de domingo a sábado, os dias do mês fora do programa como "sem quest", e os dias futuros como hoje o `questCalendar` marca (todos "futuro", agendados ou não) | Semana começando no dia de início do programa; projetar os dias futuros agendados | O artboard começa no domingo ("D S T Q Q S S"), que é o calendário de parede em pt-BR e en-US. Os dias futuros seguem a R178 (`insight.test.ts:334-346`), que já tem teste; mudá-la é regra nova. Pergunta Q109. |
| D325 | Endereço inválido: `questId` que não está no programa ou `date` que não é `YYYY-MM-DD` mostram "Esta quest não faz parte do seu plano." com voltar. Quest do programa que não está agendada no dia mostra o topo, o nome, "Flexões não está no plano deste dia." e "Ver histórico" | Tela de erro de boot | Não é falha do banco, então `BootError` com "tentar de novo" não ajuda. O caso "não agendada" aparece em link antigo e no `/test`. |
| D326 | Textos novos num namespace próprio `quest.*` (a spec pede `quest.*`). As chaves de legenda `insight.history.legend.*` passam para `quest.history.legend.*`; `insight.history.{weekShort,weekday,rowA11y,summary}` saem; `insight.history.label` e `pickA11y` ficam para a lista do Insight | Reusar `insight.history.*` nas telas da quest | Depois da D322 nenhum código do Insight lê essas chaves, e as telas da quest não são do Insight. |
| D327 | `docs/SCREENS.md` (rotas do `QuestDetail` e do `QuestHistory`, saída do Insight para o histórico) e `AGENTS.md` § Design system (`HeroScreen`, `SceneHero`, `CalendarGrid` com número no dia, `IconButton` com fundo, `StatTile` dourado) mudam junto | Deixar para depois | `AGENTS.md` § Telas: "Tela nova ou mudança de fluxo atualiza o `SCREENS.md` no mesmo commit". |

### 3. Dados (SQLite)

Nenhuma tabela, coluna, chave de `settings` ou migration. O programa em andamento não muda: streak, XP e Dia N ficam
iguais. O formato do export não muda.

Mapa de cada campo da tela até a origem:

| Campo na tela | Origem |
|---------------|--------|
| Cena e foco | `questScene`, `questSceneFocus` (`src/features/illustrations/scenes.ts:134,142`) |
| Streak da quest | `BoardQuest.streak` (`questStreak`, motor) |
| Nome, frase, versão mínima, atributos, legenda da fase mínima, estado do dia | `useQuestText` sobre o `BoardQuest` (i18n `quests.<id>.*`, `ifThen.*`, `today.quest.*`) |
| Meta do dia | `BoardQuest.dayGoal`, `minimalPhase`, `difficultMinimal`, `goalDisplay` (motor) |
| Semana N e feitas/agendadas | `QuestDetail.week` (**novo**, R212) sobre `plan_weeks` e `completions` |
| XP da conclusão | `QuestDetail.xp` (**novo**, R213); `priorCompletions` de `CompletionRepository.countBefore` (tabela `completions`, todos os programas) |
| Energia do dia (dia difícil) | `CheckinRepository.get(date)` (tabela `checkins`) |
| Pulos do dia | `SkipRepository.listOn(programId, date)` (tabela `skips`) |
| Últimos 7 dias | `QuestDetail.recent` (**novo**, R214) a partir de `questCalendar` |
| Feitas, taxa, sequência | `QuestHistory.calendar.done`, `rate` (R216), `streak` |
| Mês | `QuestHistory.months` (**novo**, R215) |
| Meta por semana | `QuestHistory.weeks` (**novo**, R217) |
| Lista do Insight | `InsightData.questIds` (já existe, `useInsight.ts:27`) |

### 4. Contrato: tipos do motor

```ts
// src/engine/types.ts (novos)

/** One of the last days before a date on the quest screen. */
export interface RecentQuestDay {
  date: LocalDate;
  /** null before Day 1 or after Day 66. */
  status: CalendarDayStatus | null;
}

/** Done and scheduled in the program week of a date, as the weekly review counts them. */
export interface QuestWeekProgress {
  weekNumber: number;
  done: number;
  scheduled: number;
}

export interface QuestDetail {
  questId: QuestId;
  access: DayAccess;
  /** The quest on the date's board; null when the date does not schedule it. */
  day: BoardQuest | null;
  /** null outside the program or when the week's plan has no item for the quest. */
  week: QuestWeekProgress | null;
  /** XP of a completion on the date, or of the one already there; null when `day` is null. */
  xp: number | null;
  /** RECENT_QUEST_DAYS days ending on the date, oldest first. */
  recent: readonly RecentQuestDay[];
  recentDone: number;
  recentMissed: number;
}

export interface CalendarMonthDay {
  date: LocalDate;
  dayOfMonth: number;
  /** Days outside the program are "off". */
  status: CalendarDayStatus;
}

export interface CalendarMonth {
  /** `YYYY-MM`. */
  month: string;
  /** First day of the first row: the Sunday on or before the 1st. */
  firstRowStart: LocalDate;
  /** Rows of 7 days from Sunday; null pads the days of the months around it. */
  weeks: readonly (readonly (CalendarMonthDay | null)[])[];
}

export interface QuestWeekGoal extends WeekGoalView {
  weekNumber: number;
  done: number;
  scheduled: number;
  /** The week still has today or later days. */
  inProgress: boolean;
}

export interface QuestHistory {
  questId: QuestId;
  calendar: QuestCalendar;
  /** Every month the program touches, in order. */
  months: readonly CalendarMonth[];
  /** Closed days only, as the Insight rates. */
  rate: CompletionRate;
  streak: number;
  /** From the quest's first week up to today's week, while the quest was live. */
  weeks: readonly QuestWeekGoal[];
}
```

```ts
// src/engine/insight/quest.ts (novo)
export interface QuestDetailInput extends DayBoardInput {
  questId: QuestId;
  /** Completions of this quest before `date`, in every program. */
  priorCompletions: number;
}
export function questDetail(input: QuestDetailInput): QuestDetail;

export interface QuestHistoryInput extends InsightInput {
  questId: QuestId;
}
export function questHistory(input: QuestHistoryInput): QuestHistory;

// src/engine/insight/calendar.ts (acrescenta)
export function calendarMonths(calendar: QuestCalendar, program: ProgramInfo): CalendarMonth[];
export function recentQuestDays(calendar: QuestCalendar, program: ProgramInfo, until: LocalDate): RecentQuestDay[];

// src/engine/insight/rates.ts (acrescenta)
export function questRate(input: QuestCalendarInput): CompletionRate;
```

Sem `EngineError` novo. Quest fora do programa cai no `invalidProgress("quest")` que já existe (`day.ts:53`,
`INVALID_PROGRESS_INPUT`); o hook confere antes de chamar (D325). Nenhum tipo existente muda, então nada quebra.
`WeekGoalView` (`types.ts:445`) é reaproveitado.

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R211 | `questDetail.day` é a mesma quest do quadro do dia (`buildDayBoard`): meta do dia, fase mínima, dia difícil, estado, motivo, atributos, streak; `null` quando o dia não agenda a quest ou está fora do programa. `access` é o do quadro | spec (corte mínimo: "a meta de hoje"); `PRODUCT-SPEC.md` § Progressão (semanas 1 a 3); KB-4; R161 | `MINIMAL_VERSION_WEEKS` (existe) | `questScreens.test.ts`, bloco "quest do dia (R211)": igual ao `BoardQuest` do quadro; `null` num dia sem a quest de uma 3× por semana; `null` fora do programa; pulada traz o motivo; feita na mínima traz `doneMinimal` |
| R212 | `questDetail.week` conta feitas/agendadas da quest na semana do programa que contém o dia, com o plano em vigor naquela semana e a regra da revisão (quest fixa só nos seus dias; flexível em qualquer dia da semana, até o número agendado) | `PRODUCT-SPEC.md` § Progressão (conclusão da semana); KB-8; `questWeekRate` (`rates.ts:15`) | `DAYS_PER_WEEK` (existe) | bloco "semana da quest (R212)": `push_ups` 3× nos dias 0, 2, 4 com conclusões nos Dias 1 e 3 → `{ weekNumber: 1, done: 2, scheduled: 3 }`; flexível concluída num dia fora da agenda conta; semana 2 sem revisão usa o plano da semana 1 e diz `weekNumber: 2`; `null` fora do programa |
| R213 | `questDetail.xp` é a soma de `completionXp` para o dia: 25 da quest, +10 de bônus de início enquanto houver menos de 21 conclusões anteriores, metade (arredondada para baixo) na conclusão mínima do dia difícil fora das semanas 1 a 3. Para quest feita, usa o `minimal` gravado; para as outras, `difficultMinimal` | `PRODUCT-SPEC.md` § XP; KB-11; § Recursos extras (dia difícil) | `QUEST_XP`, `START_BONUS_XP`, `START_BONUS_COMPLETIONS`, `MINIMAL_COMPLETION_XP_DIVISOR` (existem) | bloco "XP da quest no dia (R213)": 35 com 0 anteriores; 25 com 21 anteriores; 17 no dia difícil fora da fase mínima; 35 no dia difícil dentro da fase mínima; quest feita na mínima → 17; `null` sem a quest no dia |
| R214 | `questDetail.recent` traz os 7 dias que terminam no dia aberto, do mais antigo ao mais novo, com o estado do `questCalendar` (feita, falta, hoje, futuro, sem quest); dia antes do Dia 1 ou depois do Dia 66 tem `status: null`. `recentDone` e `recentMissed` contam feitas e faltas da janela | spec ("os últimos 7 dias"; risco: dias sem agendamento diferentes de falta); R178 | `RECENT_QUEST_DAYS = 7` (nova) | bloco "últimos dias (R214)": 7 itens, último = o dia; Dia 3 com 4 `null` no começo; 3× por semana com "off" nos dias sem agenda e "missed" no agendado sem conclusão; hoje "today"; amanhã aberto termina com "future" |
| R215 | `calendarMonths` devolve um mês por mês que o programa toca, em ordem; cada mês em linhas de domingo a sábado a partir do domingo igual ou anterior ao dia 1, com `null` nos dias de outros meses; dia do mês fora do programa é "off"; dentro, o estado é o do `questCalendar` | spec ("calendário do mês"); artboard `QuestHistory` (colunas D S T Q Q S S) | `MONTH_FIRST_WEEKDAY = 0` (nova, domingo) | bloco "meses do histórico (R215)": programa de 2026-11-09 a 2027-01-13 → `2026-11`, `2026-12`, `2027-01`; novembro começa em 2026-11-01 sem `null` no início; dias 1 a 8 de novembro "off"; janeiro termina com `null` depois do dia 31; cada dia do programa igual ao do calendário |
| R216 | `questRate` conta os dias fechados (Dia 1 até ontem, no máximo o Dia 66): agendada no dia → +1 agendada; concluída naquele dia → +1 feita; pulada conta como não feita; `percent` arredondado para baixo; `null` sem dia fechado agendado | `insight/rates.ts:32-35` (R173, R175) aplicada a uma quest | nenhuma | bloco "taxa da quest (R216)": hoje não entra; pulo conta como não feito; Dia 1 → `percent: null`; com uma quest só no plano, bate com `completionHistory` somado |
| R217 | `questHistory.weeks` tem uma linha por semana do programa, da primeira semana da quest até a semana de hoje (no máximo a última), só nas semanas em que a quest estava viva; meta, frequência e fase mínima do plano em vigor na semana; feitas/agendadas pela R212; `inProgress` quando a semana ainda tem hoje ou dias depois | `PRODUCT-SPEC.md` § Progressão (meta da semana w); KB-4 | nenhuma | bloco "metas por semana (R217)": semanas 1 e 2 com a semana 2 `inProgress`; fase mínima nas semanas 1 a 3 da quest; quest trocada que entra na semana 3 começa na 3; quest graduada para na semana do `statusSince`; antes do Dia 1 → vazio |
| (sem mudança) | `questHistory.streak` = `questStreak` | KB-6; `PRODUCT-SPEC.md` § Streaks | `STREAK_FORGIVE_AFTER` (existe) | bloco "histórico da quest": igual a `questStreak` com os mesmos dados |

Regras de exibição fora do motor, para o `/review` conferir a origem:

| Item | Origem | Teste |
|------|--------|-------|
| Primeiro tile mostra a mínima quando o dia pede a mínima | `useQuestText.goal` (`useQuestText.ts:42`), KB-4 | `questDetailText.test.ts` |
| "Vale" antes de concluir, "Ganho" depois | D309 | `questDetailText.test.ts` |
| "Pular hoje" só em hoje; "Pular" em ontem | D313 | `/test` T7 |
| Meta por semana: mínima por extenso na fase mínima, senão meta + frequência + feitas/agendadas | R217, D321 | `questDetailText.test.ts` |
| "+XP" sobre o Concluir e volta depois de 700 ms | D314; `XP_RISE_DURATION_MS` (token existente) | `/test` T3 |

Pureza: as funções novas recebem `today`, `date` e `priorCompletions` por parâmetro e só leem o que chega; nada de
`Date.now()`. Casos de referência `life-reset-run-1/2`: ainda não existem (pendência aberta no `docs/PENDING.md`) e
esta spec não muda o plano nem a progressão, então não os afetaria.

**Constantes novas em `src/engine/constants.ts`:**

| Nome | Valor | Origem |
|------|-------|--------|
| `RECENT_QUEST_DAYS` | 7 | spec `quest-detail` (corte mínimo: "os últimos 7 dias"); artboard `QuestDetail` |
| `MONTH_FIRST_WEEKDAY` | 0 (domingo, no `weekdayOf` de `calendar.ts:43`) | artboard `QuestHistory` (colunas "D S T Q Q S S") |

### 6. Saúde

N/A. Nada lido nem escrito no Apple Health; o `MockHealthProvider` não muda. A conclusão via Apple Health
(`native-healthkit`) aparece como qualquer conclusão.

### 7. Telas

**Rotas.**

| Rota | Arquivo | Como se chega |
|------|---------|---------------|
| `/quest/<questId>?date=YYYY-MM-DD` | `app/quest/[questId]/index.tsx` | toque no texto de um card ou linha de sequência da Hoje (D304). Sem `date`, usa hoje |
| `/quest/<questId>/history` | `app/quest/[questId]/history.tsx` | "Ver histórico" no detalhe; linha da lista do Insight (D322) |

`app/quest/_layout.tsx`: `Stack` com `headerShown: false` e `contentStyle` no fundo, como `app/review/_layout.tsx`.
`app/_layout.tsx` ganha `<Stack.Screen name="quest" options={{ headerShown: false, title: t("quest.screenTitle") }} />`.
A revisão semanal pendente continua barrando pela Hoje (`today.tsx:78`); as telas da quest não precisam de portão
próprio, porque só se chega nelas pela Hoje ou pelo Insight.

**Hooks (`src/features/quest`, pasta nova).**

| Hook | Caso de uso | Lê |
|------|-------------|----|
| `useQuestDetail(questId, date, today)` | dados da tela da quest; estados `loading`, `error`, `not_found`, `ready`; `reload`; recarrega no foco | `loadProgramState`, `SkipRepository.listOn`, `CheckinRepository.get`, `CompletionRepository.countBefore`; motor `questDetail`, `isEditableDay` |
| `useQuestDetailActions({ reload, leave })` | Concluir, Pular, Desfazer, Desfazer pulo com o comportamento da D314; `celebratingXp` enquanto o "+XP" sobe | `useQuestActions` (sem mudança), `useReducedMotion` |
| `useQuestHistory(questId, today)` | dados do histórico; mês inicial; mesmos estados | `loadProgramState`; motor `questHistory` |
| `useQuestDetailText()` | textos que não estão no `useQuestText`: rótulo e valor dos tiles, rótulos dos dias da semana, rótulo do mês, linha de meta por semana, rótulos de acessibilidade | i18n |

Os hooks seguem o desenho de `useTodayQuests` e `useInsight`: `useFocusEffect(load)`, só a última leitura vale
(`latestRequest`), `retry` volta para `loading`.

**Blocos do artboard `QuestDetail` → componentes:**

| Bloco (de cima para baixo) | Componente | Situação |
|----------------------------|------------|----------|
| `.hero` 300 pt com cena e degradê | `HeroScreen` + `SceneHero` | novos (D307) |
| Voltar redondo sobre a cena | `IconButton` com `backdrop` + `ChevronLeftIcon` | `IconButton` ganha prop (D317) |
| Selo "12 dias" | `Pill` + `FlameIcon` | existe (D318) |
| `h1` nome | `AppText variant="title"` | existe (D308) |
| Frase "Depois de acordar, eu vou…" | `AppText tone="muted"` | existe |
| (novo) estado do dia | `AppText variant="label"` com tom do `status` | existe (D311) |
| Três tiles HOJE / SEMANA 3 / GANHO | `StatTile` ×3 numa linha | `StatTile` ganha `tone="gold"` no valor |
| Card VERSÃO MÍNIMA | `Card` + `SectionLabel` + `AppText` | existe (D312) |
| ÚLTIMOS 7 DIAS + faixa | `SectionLabel` + `CalendarGrid` (1 linha, `cellMaxSize` 28) | `CalendarGrid` muda (D320) |
| "STR +1 · CON +1" e "VER HISTÓRICO ›" | `AppText variant="label"` + `Pressable` com `role="link"` e altura de 44 pt | existe |
| Concluir / Pular hoje | `Button` `primary` e `ghost`; `Button` `secondary` para Desfazer | existe (D313) |
| "+XP" sobre o Concluir | `XpRise` | existe (D314) |
| Folha de pular | `SkipSheet` | existe (D316) |

**Blocos do artboard `QuestHistory` → componentes:**

| Bloco | Componente | Situação |
|-------|------------|----------|
| Voltar + "HISTÓRICO" + nome | `Screen scroll` + linha com `IconButton` e dois `AppText` | existe |
| Tiles FEITAS / TAXA / SEQUÊNCIA | `StatTile` ×3 | existe |
| Card do mês com setas | `Card` + `IconButton` ×2 + `AppText bodyStrong` | existe |
| Grade com o número do dia | `CalendarGrid` com `label` nas células e sem rótulo de linha | muda (D320) |
| Legenda | `ChartLegend` + `CalendarCell size={LEGEND_SWATCH_SIZE}` | existe (importado de `src/features/insight/ChartLegend.tsx`) |
| META POR SEMANA | `Card` + `SectionLabel` + uma linha por semana (`AppText` + `AppText label`) | existe (D321) |

**Estados.**

| Tela | Carregando | Erro | Vazio / não encontrado | Conteúdo |
|------|-----------|------|------------------------|----------|
| Detalhe | `BootLoading` | `BootError` com `errors.<code>` e tentar de novo | quest fora do programa ou `date` inválido: texto `quest.detail.notFound` + voltar; quest não agendada no dia: topo, nome, `quest.detail.absent` e "Ver histórico" | como na tabela de blocos |
| Histórico | `BootLoading` | `BootError` | quest fora do programa: `quest.detail.notFound` + voltar; sem semana ainda (antes do Dia 1): tiles com 0 e "—", grade do mês e `quest.history.weeksEmpty` | como na tabela de blocos |

Erro de gravação no detalhe: `AppText tone="danger" accessibilityRole="alert"` com `errors.<code>` acima do rodapé,
como a Hoje faz (`today.tsx:153-157`).

**Toque repetido.** Botões do rodapé desabilitados com `actions.isSaving` e durante o "+XP"; a trava do
`useQuestActions` cobre dois toques no mesmo quadro. As setas do mês não gravam nada. Voltar durante o "+XP" cancela o
temporizador (limpeza no desmontar do hook).

**Telas pequenas.** iPhone SE (375 × 667): o conteúdo rola dentro do `HeroScreen`; o rodapé fica fixo com a área
segura de baixo. Os tiles quebram o valor em até duas linhas (`numberOfLines={2}` no valor do `StatTile`, que hoje
não limita). Nomes longos quebram linha no título.

**Acessibilidade.** O bloco de texto do card ganha `accessibilityRole="button"` e dica "Toque para abrir a quest."
(ou "Toque para abrir a quest. Toque e segure para pular." quando também pode pular). Voltar com `common.back`. Cada
tile é um elemento com "rótulo: valor" (padrão do `StatTile`). A faixa de 7 dias é um grupo com
`quest.detail.recentA11y` ("Últimos 7 dias: 3 feitas, 1 não feita"). Cada linha do mês é um grupo com
`quest.history.rowA11y`. Setas do mês com "Mês anterior" e "Próximo mês". Links com `role="link"`.

### 8. i18n

pt-BR é a referência; en é tradução fiel. Use `/i18n-sync`. Rótulos em caixa alta (tiles, `SectionLabel`, link) ficam
em caixa normal no dicionário e viram maiúsculas por `textTransform`.

```ts
quest: {
  screenTitle: "Quest",                                      // en: "Quest"
  detail: {
    day: {
      today: "Hoje",                                         // en: "Today"
      yesterday: "Ontem",                                    // en: "Yesterday"
      tomorrow: "Amanhã",                                    // en: "Tomorrow"
      date: "{{date, datetime}}",                            // en: igual (formatParams: day numeric, month short)
    },
    checkGoal: "Sim ou não",                                 // en: "Yes or no"
    week: "Semana {{week}}",                                 // en: "Week {{week}}"
    weekValue: "{{done}}/{{scheduled}}",                     // en: igual
    weekA11y: "Semana {{week}}: {{done}} de {{scheduled}} feitas", // en: "Week {{week}}: {{done}} of {{scheduled}} done"
    xpWorth: "Vale",                                         // en: "Worth"
    xpEarned: "Ganho",                                       // en: "Earned"
    xpValue: "+{{xp, number}} XP",                           // en: igual
    minimalLabel: "Versão mínima",                           // en: "Minimal version"
    minimalBody: "Para os dias difíceis.",                   // en: "For the hard days."
    recentLabel: "Últimos {{days}} dias",                    // en: "Last {{days}} days"
    recentA11y: "Últimos {{days}} dias: {{done}} feitas, {{missed}} não feitas", // en: "Last {{days}} days: {{done}} done, {{missed}} not done"
    weekday: "{{date, datetime}}",                           // en: igual (formatParams: weekday narrow)
    history: "Ver histórico",                                // en: "See history"
    historyA11y: "Ver o histórico de {{quest}}",             // en: "See the history of {{quest}}"
    skipToday: "Pular hoje",                                 // en: "Skip today"
    readOnly: "Só dá para mudar hoje e ontem.",              // en: "You can only change today and yesterday."
    absent: "{{quest}} não está no plano deste dia.",        // en: "{{quest}} is not in this day's plan."
    notFound: "Esta quest não faz parte do seu plano.",      // en: "This quest is not part of your plan."
  },
  history: {
    eyebrow: "Histórico",                                    // en: "History"
    done: "Feitas",                                          // en: "Done"
    rate: "Taxa",                                            // en: "Rate"
    rateValue: "{{percent}}%",                               // en: igual
    rateNone: "—",                                           // en: igual (traço de "sem valor")
    rateA11y: "Taxa: {{percent}}% dos dias que já terminaram", // en: "Rate: {{percent}}% of the days already over"
    rateNoneA11y: "Taxa: ainda sem dia terminado",           // en: "Rate: no day over yet"
    streak: "Sequência",                                     // en: "Streak"
    month: "{{date, datetime}}",                             // en: igual (formatParams: month long, year numeric)
    previousMonth: "Mês anterior",                           // en: "Previous month"
    nextMonth: "Próximo mês",                                // en: "Next month"
    rowA11y: "Semana de {{from}} a {{to}}: {{done}} feitas, {{missed}} não feitas", // en: "Week from {{from}} to {{to}}: {{done}} done, {{missed}} not done"
    legend: {                                                // movida de insight.history.legend
      done: "Feita",                                         // en: "Done"
      missed: "Não feita",                                   // en: "Not done"
      today: "Hoje",                                         // en: "Today"
      future: "Ainda não chegou",                            // en: "Not yet"
      off: "Sem a quest",                                    // en: "Not scheduled"
    },
    weeksLabel: "Meta por semana",                           // en: "Goal per week"
    weekRow: "Semana {{week}}",                              // en: "Week {{week}}"
    weekRowInProgress: "Semana {{week}} · em andamento",     // en: "Week {{week}} · in progress"
    frequency: "{{count}}×",                                 // en: igual
    weekGoal: "{{goal}} · {{frequency}} · {{done}}/{{scheduled}}", // en: igual
    weekGoalNoValue: "{{frequency}} · {{done}}/{{scheduled}}",     // en: igual (quests de marcar)
    weekA11y: "Semana {{week}}: {{goal}}, {{done}} de {{scheduled}} feitas", // en: "Week {{week}}: {{goal}}, {{done}} of {{scheduled}} done"
    weeksEmpty: "As semanas aparecem quando a quest começar.", // en: "The weeks show up once the quest starts."
  },
},
today: {
  quest: {
    openHint: "Toque para abrir a quest.",                   // en: "Tap to open the quest."
    openSkipHint: "Toque para abrir a quest. Toque e segure para pular.", // en: "Tap to open the quest. Touch and hold to skip."
  },
},
```

Chaves removidas (D326): `insight.history.{weekShort,weekday,rowA11y,summary,legend}`. Ficam
`insight.history.label` e `insight.history.pickA11y` (o texto "Ver o histórico de {{quest}}" já serve à lista nova).
Chaves reaproveitadas sem mudança: `common.back`, `today.quest.{complete,undo,unskip,skip,streak,done,doneMinimal,skipReason,skippedWithoutReason,attributes,minimalPhase,minimal,goal}`,
`today.skipSheet.*`, `quests.<id>.*`, `attributes.*`. Nenhum `errors.<CODE>` novo. O `rateNone` usa o traço "—" como
valor de dado, igual ao do protótipo.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/questScreens.test.ts` (novo) | Blocos R211 a R217 da §5 e "histórico da quest" (streak, `calendar` igual ao `questCalendar`). Montagem com `programInfoBuilder`, `weekPlanBuilder`, `weekItemBuilder` e as funções `day(n)`/`doneOn` do `insight.test.ts`. Mais: determinismo (mesma entrada, mesma saída) e entrada inválida (`questId` fora do programa → `INVALID_PROGRESS_INPUT` com `field: "quest"`; data inválida → `INVALID_PROGRESS_INPUT`). |
| Motor | `src/engine/__tests__/insight.test.ts` | Sem mudança; continua verde (R178 não muda). |
| Feature | `src/features/quest/__tests__/questDetailText.test.ts` (novo, no molde de `questText.test.ts`) | Rótulo do dia (hoje, ontem, amanhã, data); valor do primeiro tile (mínima na fase mínima e no dia difícil, meta formatada, "Sim ou não"); "Vale"/"Ganho"; linha de meta por semana (mínima, valor, sem valor); pt-BR e en. |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade com as chaves novas e removidas. |

Telas e componentes não têm teste unitário na v1 (Vitest em `node`); vão para a passada do `/test`.

### 10. O que o `/test` vai percorrer

**Como produzir os estados.** Servidor `CI=1 pnpm web` na 8081. Sessão do `agent-browser` com o relógio deslocável por
init script e o banco lido e alterado pelo console (`openDatabase()` via `__r.getModules()`), como na `today-visual`
(§10 do plano dela). Questionário no cenário `typical` até a Hoje. Viewports 390 × 844 e 375 × 667, pt-BR e en.

- Quest de 3× ou 4× por semana: usar uma do plano `typical` cujo card mostre "N× por semana"; se não houver, trocar o
  `days` de um item em `plan_weeks` pelo console.
- Fora das semanas 1 a 3 (XP e meta normais, "+25 XP"): mover `programs.start_date` 22 dias para trás.
- Dia difícil: responder "Baixa" no check-in.
- Feita e pulada: concluir e pular pela Hoje antes de abrir a tela.
- Faltas no histórico: avançar o relógio 3 a 5 dias sem concluir.
- Reduzir movimento: emulação de mídia antes do bundle, como na `today-visual`.
- Endereço direto: abrir `/quest/push_ups?date=2026-13-40`, `/quest/inexistente` e `/quest/<id>/history` numa aba
  nova, sem histórico de navegação.

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Hoje → toque no texto de Flexões (sinal de pronto 1) | Abre a tela da quest: cena de 300 pt atrás da barra de status, voltar redondo, selo "N seguidas", nome, frase, tiles "Hoje" (meta do dia, "1 flexão" nas semanas 1 a 3), "Semana N" (feitas/agendadas), "Vale +35 XP" em dourado, card "Versão mínima" com "Para os dias difíceis." e a legenda "Semana N de 3 com a versão mínima", faixa de 7 dias, "FOR +1 · CON +1" e "Ver histórico ›", rodapé com Concluir e Pular hoje. Comparar com o artboard e registrar diferenças. |
| T2 | Toque longo no texto do card | Abre a `SkipSheet` na Hoje, sem navegar. Toque curto navega e não abre a folha. Linha de sequência: o mesmo. |
| T3 | Concluir na tela da quest | "+35 XP" sobe sobre o botão, botões desabilitados, e em cerca de 700 ms a Hoje volta com a quest em Feitas e o XP total maior. Com "reduzir movimento": volta na hora, sem "+XP". |
| T4 | Pular hoje | Abre a `SkipSheet` sobre a tela da quest. "Pular" com motivo: volta para a Hoje com a quest em Puladas e "Motivo: …". "Fazer a versão mínima: 1 flexão": mesmo fluxo do T3. Toque no véu: fecha sem gravar. |
| T5 | Quest feita e pulada | Feita: linha "Feita", tile "Ganho +N XP", rodapé "Desfazer"; desfazer fica na tela e o rodapé vira Concluir/Pular hoje. Pulada: "Pulada" ou "Motivo: …", "Desfazer pulo" volta para A fazer. |
| T6 | Toque repetido | Dois toques rápidos em Concluir gravam uma conclusão (conferir `completions` pelo console). Tocar voltar durante o "+XP" não dá erro e não navega duas vezes. |
| T7 | Ontem, anteontem e amanhã | Ontem: tile "Ontem", botão "Pular" (sem "hoje"), ações gravam em ontem e voltam para a Hoje ainda em ontem. Anteontem: sem rodapé e com "Só dá para mudar hoje e ontem.". Amanhã: tile "Amanhã" com a meta de amanhã e sem rodapé. |
| T8 | Dia difícil fora das semanas 1 a 3 | Tile do dia com a versão mínima e "Vale +17 XP" (ou "+12 XP" depois de 21 conclusões); concluir mostra o mesmo número. |
| T9 | Últimos 7 dias numa quest de 3× ou 4× por semana | Dias sem agendamento apagados (fundo fraco, sem borda), falta com borda tracejada, feita laranja, hoje com borda creme. No Dia 3, quatro colunas vazias antes. |
| T10 | Ver histórico (sinal de pronto 2) | Tela com voltar, "Histórico" e o nome; tiles Feitas, Taxa, Sequência; mês de hoje com o número em cada dia; dias sem a quest apagados, e não como falta; setas trocam de mês e ficam desabilitadas no primeiro e no último mês do programa; legenda; "Meta por semana" com a semana atual em laranja e "em andamento". Taxa igual a feitas/agendadas dos dias fechados (conferir pelo console). |
| T11 | Insight | O card "Histórico por quest" lista as quests do programa; o calendário antigo sumiu. Tocar numa quest abre o histórico dela; voltar retorna ao Insight. |
| T12 | Endereços inválidos e sem histórico de navegação | `date` inválido ou quest inexistente: "Esta quest não faz parte do seu plano." e voltar leva à Hoje. Quest do plano num dia sem ela: "… não está no plano deste dia." com "Ver histórico". Voltar do histórico aberto direto leva ao detalhe de hoje. |
| T13 | Acessibilidade (árvore do web) | Bloco de texto do card com `role=button` e a dica; voltar com "Voltar"; tiles com "rótulo: valor"; faixa de 7 dias com o rótulo de resumo; linhas do mês com rótulo; setas com "Mês anterior"/"Próximo mês"; "Ver histórico" com `role=link`; cena fora da árvore. |
| T14 | iPhone SE 375 × 667 e en | T1, T3, T10 e T11 de novo. Tiles sem corte (valor em até 2 linhas), nome longo quebrando linha, rodapé visível, `scrollWidth` 375, textos em inglês sem corte e iniciais dos dias em inglês. |

🔒 Só no iPhone (roteiro da P16, nunca vira ✅): cena atrás da barra de status e do recorte da tela, com o voltar fora
da área do relógio; gesto de arrastar da borda para voltar; rodapé acima do indicador de início; VoiceOver no bloco de
texto do card (abrir com toque duplo e a ação "Pular" no rotor); `XpRise` com o driver nativo.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

```ts
// src/engine/constants.ts (acrescenta)
/** Days in the strip of the quest screen, ending on the day it shows. */
export const RECENT_QUEST_DAYS = 7;
/** First column of the month grid in the quest history: Sunday, as `weekdayOf` counts it. */
export const MONTH_FIRST_WEEKDAY = 0;
```

```ts
// src/engine/insight/calendar.ts (acrescenta)
export function recentQuestDays(
  calendar: QuestCalendar,
  program: ProgramInfo,
  until: LocalDate,
): RecentQuestDay[] {
  // datas de addDays(until, -(RECENT_QUEST_DAYS - 1)) até until
  // status: o do dia em calendar.weeks[].days quando isInProgram, senão null
}

export function calendarMonths(calendar: QuestCalendar, program: ProgramInfo): CalendarMonth[] {
  // para cada mês de program.startDate.slice(0, 7) até program.endDate.slice(0, 7):
  //   first = `${month}-01`; firstRowStart = addDays(first, -((weekdayOf(first) - MONTH_FIRST_WEEKDAY + 7) % 7))
  //   linhas de 7 a partir de firstRowStart até passar do último dia do mês
  //   célula null quando date.slice(0, 7) !== month
  //   status: o do calendário dentro do programa, "off" fora
}
```

```ts
// src/engine/insight/rates.ts (acrescenta)
/** One quest's completion over the closed days, with the same rule as `completionHistory`. */
export function questRate(input: QuestCalendarInput): CompletionRate {
  // validateProgramState, validateLocalDate(today); programQuestOf (lança quest fora do programa)
  // para date de program.startDate até lastClosedDay(input):
  //   se scheduledOn(input, date) tem a quest: scheduled += 1; done += isDoneOn(...) ? 1 : 0
  // return { done, scheduled, percent: ratePercent(done, scheduled) }
}
```

```ts
// src/engine/insight/quest.ts (novo)
import { completionXp } from "../xp/xp";
import { questStreak } from "../xp/streaks";
import { buildDayBoard, type DayBoardInput } from "../progression/board";
import { isMinimalPhase, programQuestOf } from "../progression/day";
import { questWeekRate } from "../progression/rates";
import { isInProgram, isQuestLiveOn, lastWeekNumber, programWeekOf, weekDates, weekInForce, weekLastDay } from "../progression/weeks";

function weekProgress(state, questId, weekNumber, completions): QuestWeekProgress | null {
  const plan = weekInForce(state.weeks, weekNumber);
  const item = plan?.items.find((candidate) => candidate.questId === questId);
  if (!plan || !item) return null;
  // questWeekRate lê só week.weekNumber: passa a semana pedida, não a do plano em vigor
  const { done, scheduled } = questWeekRate(state.program, { ...plan, weekNumber }, item, completions);
  return { weekNumber, done, scheduled };
}

export function questDetail(input: QuestDetailInput): QuestDetail {
  programQuestOf(input.quests, input.questId);
  const board = buildDayBoard(input);
  const day = [...board.todo, ...board.done, ...board.skipped]
    .flatMap((group) => group.quests)
    .find((quest) => quest.questId === input.questId) ?? null;
  const calendar = questCalendar({ ...input, questId: input.questId });
  const recent = recentQuestDays(calendar, input.program, input.date);
  const xp = day
    ? completionXp({
        questId: input.questId,
        date: input.date,
        minimal: day.status === "done" ? day.doneMinimal : day.difficultMinimal,
        minimalPhase: day.minimalPhase,
        priorCompletions: input.priorCompletions,
      }).reduce((sum, entry) => sum + entry.amount, 0)
    : null;
  return {
    questId: input.questId,
    access: board.access,
    day,
    week: isInProgram(input.program, input.date)
      ? weekProgress(input, input.questId, programWeekOf(input.program.startDate, input.date), input.completions)
      : null,
    xp,
    recent,
    recentDone: recent.filter((entry) => entry.status === "done").length,
    recentMissed: recent.filter((entry) => entry.status === "missed").length,
  };
}

export function questHistory(input: QuestHistoryInput): QuestHistory {
  const quest = programQuestOf(input.quests, input.questId);
  const calendar = questCalendar(input);
  // weeks: de programWeekOf(start, quest.startDate) até min(programWeekOf(start, today), lastWeekNumber(program))
  //   pula a semana se nenhum dia de weekDates(program, w) passa em isQuestLiveOn(quest, date)
  //   plan = weekInForce(weeks, w); item da quest; sem item, pula
  //   goal/frequency do item; minimalPhase = isMinimalPhase(input, { item, quest, weekNumber: w })
  //   done/scheduled = weekProgress(...); inProgress = weekLastDay(program, w) >= today
  //   today < program.startDate → []
  return {
    questId: input.questId,
    calendar,
    months: calendarMonths(calendar, input.program),
    rate: questRate(input),
    streak: questStreak({ ...input, questId: input.questId }),
    weeks,
  };
}
```

```diff
// src/engine/insight/index.ts
 export { type AttributeInsightInput, attributeInsight } from "./attributes";
-export { type QuestCalendarInput, questCalendar } from "./calendar";
+export { calendarMonths, type QuestCalendarInput, questCalendar, recentQuestDays } from "./calendar";
 export { formedHabits } from "./formed";
-export { completionHistory, type InsightInput } from "./rates";
+export { completionHistory, type InsightInput, questRate } from "./rates";
+export { questDetail, type QuestDetailInput, questHistory, type QuestHistoryInput } from "./quest";
```

Ponto de atenção: `insight/quest.ts` importa `progression` e `xp`. Nenhum dos dois importa `insight`, então não há
ciclo (`rg "from \"../insight" src/engine/progression src/engine/xp` sem resultado esperado).

### 10.2 Data

Nada. Os repositórios usados (`SkipRepository.listOn`, `CheckinRepository.get`, `CompletionRepository.countBefore`,
`loadProgramState`) já existem.

### 10.3 Health

Nada.

### 10.4 UI

Tokens novos em `src/ui/tokens.ts`:

```ts
/** Scene at the top of the quest screen; the content rises over its bottom edge. */
export const QUEST_HERO_HEIGHT = 300;
export const QUEST_HERO_OVERLAP = 40;
/** Veil stops over the hero scene, [offset, opacity]: from the bottom edge, then from the top edge. */
export const QUEST_HERO_BASE_VEIL = [
  [0, 1],
  [0.4, 0.35],
  [0.7, 0],
] as const;
export const QUEST_HERO_TOP_VEIL = [
  [0, 0.55],
  [0.28, 0],
] as const;
/** Round buttons over a scene. */
export const BACKDROP_BUTTON_FILL_OPACITY = 0.6;
export const BACKDROP_BUTTON_BORDER_OPACITY = 0.2;
export const RECENT_DAY_CELL_SIZE = 28;
export const CALENDAR_MONTH_CELL_MAX_SIZE = 44;
/** A day without the quest: faint fill, faint number. */
export const CALENDAR_OFF_FILL_OPACITY = 0.5;
export const CALENDAR_OFF_TEXT_OPACITY = 0.4;
```

O véu do hero vem do `linear-gradient` do `.hero::after` (`QuestDetail.dc.html:15`). `CALENDAR_CELL_RADIUS` (4)
continua para a amostra da legenda; a célula da grade usa `radius.sm`.

```ts
// src/ui/components/Scene.tsx (acrescenta)
export interface SceneHeroProps {
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
}
/** Quest scene at the top of a screen, darkened toward the content below and toward the status bar above. */
export function SceneHero({ source, focus }: SceneHeroProps);
// View absoluteFill, fundo colors.surface, hiddenFromAccessibility
// SceneImage quando há source e não falhou (estado local, como o SceneThumb)
// Svg com dois LinearGradient: base (y1=1 → y2=0, QUEST_HERO_BASE_VEIL) e topo (y1=0 → y2=1, QUEST_HERO_TOP_VEIL)
// usar veilStops e useGradientId, que já existem no arquivo
```

```ts
// src/ui/components/HeroScreen.tsx (novo)
export interface HeroScreenProps {
  /** Fills the top QUEST_HERO_HEIGHT, behind the status bar. */
  hero: ReactNode;
  /** Controls over the hero, kept below the top safe area. */
  overlay?: ReactNode;
  /** Pinned below the content, above the bottom safe area. */
  footer?: ReactNode;
  children: ReactNode;
}
export function HeroScreen({ hero, overlay, footer, children }: HeroScreenProps);
// View flex 1, fundo colors.background
// ScrollView: [View altura QUEST_HERO_HEIGHT { hero; overlay em position absolute, top insets.top + space[4], left/right space[4] }]
//             [View marginTop -QUEST_HERO_OVERLAP, paddingHorizontal space[4], paddingBottom space[6], gap space[5]] {children}
// footer: View com o estilo do footer do Screen (Screen.tsx:53-60) + paddingBottom insets.bottom
// insets por useSafeAreaInsets (react-native-safe-area-context, já usado na Sheet)
```

```diff
// src/ui/components/IconButton.tsx
 export interface IconButtonProps {
   onPress: () => void;
   accessibilityLabel: string;
   disabled?: boolean;
+  /** Round dark fill and a faint border, for buttons drawn over a scene. */
+  backdrop?: boolean;
   children: ReactNode;
 }
+// estilo: backgroundColor withOpacity(colors.background, BACKDROP_BUTTON_FILL_OPACITY),
+//         borderWidth 1, borderColor withOpacity(colors.text, BACKDROP_BUTTON_BORDER_OPACITY)
```

```diff
// src/ui/components/StatTile.tsx
 export interface StatTileProps {
   label: string;
   value: string;
   accessibilityLabel?: string;
+  tone?: "default" | "gold";
   children?: ReactNode;
 }
-        <AppText variant="heading">{value}</AppText>
+        <AppText variant="heading" numberOfLines={2} style={tone === "gold" && styles.gold}>{value}</AppText>
```

`AppText` não tem tom dourado (`AppText.tsx:4-9`); o estilo `{ color: colors.gold }` fica no `StatTile`, como o
`RateList` já faz (`RateList.tsx:111`).

```diff
// src/ui/components/CalendarGrid.tsx
 export interface CalendarGridRow {
   key: string;
-  /** Short label at the start of the row ("W1"). */
-  label: string;
+  /** Short label at the start of the row; without it in every row, the label column goes away. */
+  label?: string;
   accessibilityLabel: string;
-  cells: readonly { key: string; state: CalendarCellState }[];
+  /** null keeps an empty slot, as the days of another month. */
+  cells: readonly (CalendarGridCell | null)[];
 }
+export interface CalendarGridCell {
+  key: string;
+  state: CalendarCellState;
+  /** Day of the month inside the cell. */
+  label?: string;
+}
 export interface CalendarGridProps {
   columnLabels: readonly string[];
   rows: readonly CalendarGridRow[];
+  /** Largest side of a cell; CALENDAR_CELL_MAX_SIZE by default. */
+  cellMaxSize?: number;
 }
 // linhas com justifyContent "space-between" quando não há coluna de rótulo
 // cellStyles (protótipo):
-  done: { backgroundColor: colors.success },
-  missed: { borderWidth: 1, borderColor: colors.textMuted },
-  today: { borderWidth: 2, borderColor: colors.accent },
-  off: { backgroundColor: colors.border },
+  done: { backgroundColor: colors.accent },                       // número em colors.background
+  missed: { borderWidth: 1, borderStyle: "dashed", borderColor: colors.textMuted },
+  today: { borderWidth: 2, borderColor: colors.text },
+  off: { backgroundColor: withOpacity(colors.border, CALENDAR_OFF_FILL_OPACITY) }, // número a CALENDAR_OFF_TEXT_OPACITY
   future: { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
 // célula da grade: borderRadius radius.sm, número em AppText variant="label" centralizado
 // CalendarCell com size (legenda) continua com CALENDAR_CELL_RADIUS
```

```diff
// src/ui/components/QuestControls.tsx
+export interface QuestCardOpen {
+  /** Read by VoiceOver; mentions the long press when the quest can also be skipped. */
+  accessibilityHint: string;
+  onPress: () => void;
+}
 export interface QuestPressAreaProps {
+  open?: QuestCardOpen;
   longPress?: QuestCardLongPress;
   style?: StyleProp<ViewStyle>;
   children: ReactNode;
 }
-/** Text block of a quest, read as one element; holding it opens the skip, also offered as a VoiceOver action. */
+/** Text block of a quest, read as one element: a tap opens the quest; holding it opens the skip, also a VoiceOver action. */
 export function QuestPressArea({ open, longPress, style, children }: QuestPressAreaProps) {
-  if (!longPress) { return <View accessible style={style}>{children}</View>; }
+  if (!open && !longPress) { return <View accessible style={style}>{children}</View>; }
   ...
   <Pressable
     accessible
+    accessibilityRole={open ? "button" : undefined}
+    onPress={open?.onPress}
-    onLongPress={longPress.onLongPress}
-    accessibilityHint={longPress.accessibilityHint}
+    onLongPress={longPress?.onLongPress}
+    accessibilityHint={open?.accessibilityHint ?? longPress?.accessibilityHint}
+    accessibilityActions={longPress ? [{ name: SKIP_ACTION, label: longPress.accessibilityLabel }] : undefined}
     ...
```

```diff
// src/ui/components/QuestCard.tsx e ChainCard.tsx
+  /** Tapping the text block opens the quest. */
+  open?: QuestCardOpen;            // em QuestCardProps e em ChainItem
-        <QuestPressArea longPress={longPress} style={styles.info}>
+        <QuestPressArea open={open} longPress={longPress} style={styles.info}>
```

`src/ui/index.ts` passa a exportar `./components/HeroScreen`. `SceneHero` sai pelo `./components/Scene`, que já é
exportado.

### 10.5 App

Árvore de arquivos:

```
app/
  _layout.tsx                         (muda: Stack.Screen "quest")
  (tabs)/today.tsx                    (muda: onOpen)
  (tabs)/insight.tsx                  (muda: QuestHistoryLinks)
  quest/
    _layout.tsx                       (novo)
    [questId]/
      index.tsx                       (novo: QuestDetail)
      history.tsx                     (novo: QuestHistory)
src/features/
  quest/                              (nova)
    useQuestDetail.ts
    useQuestDetailActions.ts
    useQuestHistory.ts
    useQuestDetailText.ts
    QuestDetailTiles.tsx              (os três StatTile)
    RecentDays.tsx                    (SectionLabel + CalendarGrid de uma linha)
    QuestMonthCard.tsx                (setas, mês, grade, legenda)
    QuestWeekGoals.tsx                (Meta por semana)
    leave.ts                          (voltar com ou sem histórico)
    __tests__/questDetailText.test.ts
  today/TodayQuestList.tsx            (muda: open)
  insight/
    QuestHistoryLinks.tsx             (novo)
    QuestHistory.tsx                  (removido)
    useInsight.ts                     (muda: sem calendars e startDate)
    useInsightText.ts                 (muda: sem weekdayLabels, weekRowLabel, weekRowA11y)
```

```ts
// src/features/quest/useQuestDetail.ts
export interface QuestDetailData {
  detail: QuestDetail;
  /** Completing, undoing and skipping are open on the date. */
  editable: boolean;
  date: LocalDate;
  relative: "today" | "yesterday" | "tomorrow" | null;
}
type QuestDetailState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "not_found" }
  | ({ status: "ready" } & QuestDetailData);
export type QuestDetailScreen = QuestDetailState & { reload(): void };

/** `questId` and `date` come from the URL as plain strings; anything outside the program is not found. */
export function useQuestDetail(questId: string, date: string | undefined, today: LocalDate): QuestDetailScreen;
// load: openDatabase → loadProgramState (null → not_found)
//   const quest = loaded.quests.find((candidate) => candidate.questId === questId) (sem → not_found)
//   const day = date ?? today; isLocalDate(day) senão not_found
//   Promise.all([SkipRepository.listOn(program.id, day), CheckinRepository.get(day), CompletionRepository.countBefore(quest.questId, day)])
//   questDetail({ program, quests, weeks, completions, skips, energy, date: day, today, questId: quest.questId, priorCompletions })
//   editable = isEditableDay(detail.access)
// relative: mesma conta de relativeDay (useSelectedDate.ts:23); exportar relativeDay de lá em vez de copiar
```

```ts
// src/features/quest/useQuestDetailActions.ts
export interface QuestDetailActions {
  actions: QuestActions;
  /** XP rising over the Complete button before the screen leaves; null otherwise. */
  celebratingXp: number | null;
  /** True from a tap until the screen leaves or reloads. */
  busy: boolean;
}
export function useQuestDetailActions(options: { reload(): void; leave(): void }): QuestDetailActions;
// useQuestActions(onSaved):
//   complete → reducedMotion ? leave() : setCelebratingXp(xp) + setTimeout(leave, XP_RISE_DURATION_MS)
//   skip → leave()
//   undo, unskip → reload()
// limpar o timer no desmontar
```

```ts
// src/features/quest/leave.ts
/** Back to where the screen came from; a URL opened directly has nowhere to go back to. */
export function leaveTo(fallback: Href): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
```

```ts
// src/features/quest/useQuestHistory.ts
export interface QuestHistoryData {
  history: QuestHistory;
  /** Index in `history.months` of the month shown first: today's, or the nearest end of the program. */
  initialMonth: number;
}
export function useQuestHistory(questId: string, today: LocalDate): QuestHistoryScreen; // mesmos estados
```

```ts
// src/features/quest/useQuestDetailText.ts
export interface QuestDetailText {
  dayLabel(relative: RelativeDay | null, date: LocalDate): string;
  /** Minimal version, formatted goal, or "Yes or no". */
  dayValue(quest: BoardQuest): string;
  weekLabel(week: QuestWeekProgress): string;
  weekValue(week: QuestWeekProgress): string;
  weekA11y(week: QuestWeekProgress): string;
  xpLabel(quest: BoardQuest): string; // xpEarned quando done, senão xpWorth
  xpValue(xp: number): string;
  /** Narrow weekday of each date. */
  weekdays(dates: readonly LocalDate[]): string[];
  recentA11y(done: number, missed: number): string;
  monthTitle(month: CalendarMonth): string;
  monthRowA11y(row: readonly (CalendarMonthDay | null)[]): string;
  weekGoalLabel(week: QuestWeekGoal): string;
  weekGoalValue(questId: QuestId, display: GoalDisplay, week: QuestWeekGoal): string;
  weekGoalA11y(questId: QuestId, display: GoalDisplay, week: QuestWeekGoal): string;
}
// usa calendarDate (src/features/insight/useInsightText.ts:18) e useGoalText
// dayValue: quest.minimalPhase || quest.difficultMinimal → t(`quests.${id}.minimal`);
//           dayGoal null → t("quest.detail.checkGoal"); senão goalText(goalDisplay, dayGoal)
// weekGoalValue: minimalPhase → mínima por extenso; goal null → weekGoalNoValue; senão weekGoal
```

`QuestHistory` precisa do `goalDisplay` da quest para formatar as metas da semana: o hook passa
`goalDisplay(programQuest.goal)` (`goalDisplay` exportado por `@/engine/progression`, `board.ts:21`).

```tsx
// app/quest/[questId]/index.tsx (esboço)
export default function QuestDetailScreen() {
  const { questId, date } = useLocalSearchParams<{ questId: string; date?: string }>();
  const today = useCurrentDate();
  const data = useQuestDetail(questId, date, today);
  const text = useQuestText();
  const detailText = useQuestDetailText();
  const leave = () => leaveTo("/today");
  const detailActions = useQuestDetailActions({ reload: data.reload, leave });
  const [skipOpen, setSkipOpen] = useState(false);
  // loading → BootLoading; error → BootError; not_found → Screen com quest.detail.notFound + Button voltar
  // ready + day null → HeroScreen com SceneHero, título e quest.detail.absent + link para o histórico
  // ready + day → HeroScreen:
  //   hero: <SceneHero source={questScene(id)} focus={questSceneFocus(id)} />
  //   overlay: IconButton backdrop (ChevronLeftIcon) | Pill FlameIcon text.streak(day)
  //   children: título, frase, estado (D311), QuestDetailTiles, Card versão mínima, RecentDays,
  //             linha atributos + link "Ver histórico" (router.push(`/quest/${id}/history`)),
  //             readOnly quando !editable, erro de gravação
  //   footer (só editable): conforme D313, XpRise acima do Concluir quando celebratingXp
  //   SkipSheet visible={skipOpen} … onSkip → actions.skip(id, date, reason); onDoMinimal → actions.complete(id, date)
}
```

```tsx
// app/quest/[questId]/history.tsx (esboço)
// Screen scroll; linha de cabeçalho: IconButton voltar (leaveTo(`/quest/${id}`)) + eyebrow + nome
// tiles: Feitas (calendar.done), Taxa (rate.percent ?? rateNone), Sequência (streak)
// QuestMonthCard com useState(initialMonth), setas desabilitadas no índice 0 e no último
// QuestWeekGoals (ou weeksEmpty)
```

```diff
// src/features/today/TodayQuestList.tsx
 export interface TodayQuestListProps {
   ...
+  /** Opens the quest screen. */
+  onOpen(questId: QuestId): void;
 }
+  function questOpen(quest: BoardQuest): QuestCardOpen | undefined {
+    if (actions.isSaving) return undefined;
+    const canSkip = questLongPress(quest) !== undefined;
+    return {
+      accessibilityHint: t(canSkip ? "today.quest.openSkipHint" : "today.quest.openHint"),
+      onPress: () => onOpen(quest.questId),
+    };
+  }
 // QuestCard open={questOpen(only)}; item do ChainCard open: questOpen(quest)
```

```diff
// app/(tabs)/today.tsx
+  const openQuest = (questId: QuestId) => {
+    setSheet(null);
+    router.push({ pathname: "/quest/[questId]", params: { questId, date: board.date } });
+  };
   <TodayQuestList
     ...
+    onOpen={openQuest}
   />
```

```diff
// app/(tabs)/insight.tsx
-import { useState } from "react";
-import type { QuestId } from "@/engine/types";
-import { QuestHistory } from "@/features/insight/QuestHistory";
+import { router } from "expo-router";
+import { QuestHistoryLinks } from "@/features/insight/QuestHistoryLinks";
-  const [questId, setQuestId] = useState<QuestId | null>(null);
-  const selected = …; const calendar = …;
-      {selected && calendar ? (<QuestHistory … />) : null}
+      {data.questIds.length > 0 ? (
+        <QuestHistoryLinks
+          questIds={data.questIds}
+          onOpen={(questId) => router.push({ pathname: "/quest/[questId]/history", params: { questId } })}
+        />
+      ) : null}
```

```ts
// src/features/insight/QuestHistoryLinks.tsx
export interface QuestHistoryLinksProps {
  questIds: readonly QuestId[];
  onOpen(questId: QuestId): void;
}
// Card + SectionLabel insight.history.label; uma linha Pressable por quest (minHeight MIN_TOUCH_SIZE,
// role "link", accessibilityLabel insight.history.pickA11y), nome em body e ChevronRightIcon textMuted
```

```diff
// src/features/insight/useInsight.ts
 export interface InsightData {
   ...
   questIds: readonly QuestId[];
-  startDate: LocalDate;
-  calendars: ReadonlyMap<QuestId, QuestCalendar>;
 }
-import { attributeInsight, completionHistory, questCalendar } from "@/engine/insight";
+import { attributeInsight, completionHistory } from "@/engine/insight";
```

```diff
// app/_layout.tsx
         <Stack.Screen name="review" options={{ headerShown: false, title: t("review.screenTitle") }} />
+        <Stack.Screen name="quest" options={{ headerShown: false, title: t("quest.screenTitle") }} />
```

```tsx
// app/quest/_layout.tsx
export default function QuestLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
  );
}
```

### 10.6 i18n

As chaves da §8 em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, e as remoções da D326. Paridade no `pnpm test`. O
`/develop` confere com `rg "insight\.history\.(weekShort|weekday|rowA11y|summary|legend)"` que nada mais lê as chaves
removidas.

### 10.7 Docs

- `docs/SCREENS.md`: `QuestDetail` com a rota `quest/[questId]` (parâmetro `date`) e saída para DayComplete (quando
  a `celebrations` entrar), SkipSheet e QuestHistory; `QuestHistory` com a rota `quest/[questId]/history`, saída para
  QuestDetail ou Insight; `Insight` sai para "abas, QuestHistory"; fluxo "Dia normal" sem mudança (já tem
  `Hoje -- toque no card --> QuestDetail`).
- `AGENTS.md` § Design system: acrescentar `HeroScreen` (tela com cena no topo e rodapé fixo), `SceneHero`
  (`Scene.tsx`), `IconButton` com `backdrop`, `StatTile` com `tone="gold"` e `CalendarGrid` com número no dia e
  célula vazia; trocar a descrição do `CalendarGrid` ("grade de dias por semana") para "grade de dias, por semana ou
  por mês".

### 10.8 Ordem de implementação e commits

Ordem: engine → ui → app → i18n → docs. Sem `data` e sem `health`.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(engine): quest screen and quest history aggregates` | `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/insight/calendar.ts`, `src/engine/insight/rates.ts`, `src/engine/insight/quest.ts`, `src/engine/insight/index.ts`, `src/engine/__tests__/questScreens.test.ts` |
| 2 | `feat(ui): hero screen with the quest scene` | `src/ui/tokens.ts`, `src/ui/components/HeroScreen.tsx`, `src/ui/components/Scene.tsx`, `src/ui/components/IconButton.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/index.ts` |
| 3 | `feat(ui): month calendar cells and opening a quest from its card` | `src/ui/components/CalendarGrid.tsx`, `src/ui/components/QuestControls.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/components/ChainCard.tsx` |
| 4 | `feat(app): quest screen with complete and skip` | `app/_layout.tsx`, `app/quest/_layout.tsx`, `app/quest/[questId]/index.tsx`, `src/features/quest/{useQuestDetail,useQuestDetailActions,useQuestDetailText,leave}.ts`, `src/features/quest/{QuestDetailTiles,RecentDays}.tsx`, `src/features/quest/__tests__/questDetailText.test.ts`, `src/features/today/useSelectedDate.ts` (export de `relativeDay`), `src/features/today/TodayQuestList.tsx`, `app/(tabs)/today.tsx` |
| 5 | `feat(app): quest history by month and the Insight links to it` | `app/quest/[questId]/history.tsx`, `src/features/quest/useQuestHistory.ts`, `src/features/quest/{QuestMonthCard,QuestWeekGoals}.tsx`, `app/(tabs)/insight.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, `src/features/insight/useInsight.ts`, `src/features/insight/useInsightText.ts`, remoção de `src/features/insight/QuestHistory.tsx` |
| 6 | `feat(i18n): quest screen and history texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 7 | `docs(docs): quest screen and history routes in the screen inventory` | `docs/SCREENS.md`, `docs/PENDING.md` (P16) |
| 8 | `docs(claude): hero screen and month calendar in the design system` | `AGENTS.md` |
| 9 | `docs(features): quest-detail` | `docs/features/quest-detail/` |

Entre os commits 3 e 6 o `typecheck` fica vermelho (chaves de i18n novas, prop `onOpen` obrigatória). É o custo de um
commit por camada; o estado final é verde. Os arquivos `src/ui/tokens.ts`, `src/ui/index.ts`, `QuestControls.tsx`,
`QuestCard.tsx`, `ChainCard.tsx`, `Scene.tsx`, `TodayQuestList.tsx`, `today.tsx`, `pt-BR.ts`, `en.ts`, `AGENTS.md` e
`docs/PENDING.md` já têm mudanças da `quest-card-scenes` e da `today-visual` sem commit; o `/review` decide se junta no
plano consolidado, como fez na `today-visual`. O `pnpm gates` roda no fim do `/develop`.

### 10.9 Pontos de extensão para as próximas specs

- `celebrations`: o Concluir da tela da quest chama `leave` depois do "+XP" (`useQuestDetailActions`); a tela de dia
  completo pode entrar ali ou na Hoje, ao recarregar com `board.fullDay`.
- `insight-profile-polish`: a lista de conclusão por quest pode trocar o `QuestHistoryLinks` e abrir
  `/quest/<id>?date=<hoje>`; o detalhe já trata a quest não agendada no dia (D325).
- `onboarding-polish`: o `HeroScreen` e o `SceneHero` servem ao padrão "Hero com cena" da tela `Health`.
- `quantity-progress`: o primeiro tile pode mostrar o parcial do dia (água, passos) no lugar da meta.

---

## Pendências manuais

Estas pendências não são código. O `/test` marca os pontos abaixo como 🔒 e não reprova a entrega por eles.

- **P16 (nova). Usar a tela da quest no Expo Go** 🔒. Quando: depois do merge da `quest-detail` (dá para fazer junto
  com a P14 e a P15). Por quê: o navegador não tem barra de status, recorte da tela, gesto de voltar do iOS, VoiceOver
  nem o driver nativo do "+XP". Como:
  1. `pnpm start`, ler o QR e abrir a Hoje. Tocar no texto de um card: a tela da quest abre com a cena por trás da
     barra de status e o botão de voltar abaixo do relógio, sem encostar no recorte.
  2. Rolar até o fim: o rodapé com Concluir e "Pular hoje" fica acima do indicador de início.
  3. Arrastar da borda esquerda para a direita: volta para a Hoje.
  4. Abrir de novo e tocar em Concluir: o "+XP" sobe sem engasgo e a Hoje volta com a quest em Feitas.
  5. Abrir outra quest, tocar em "Pular hoje", escolher um motivo e "Pular": volta para a Hoje com a quest em Puladas.
  6. "Ver histórico": o mês aparece inteiro, sem corte nas colunas; as setas trocam de mês.
  7. Com o VoiceOver: focar o texto de um card, ouvir a dica "Toque para abrir a quest. Toque e segure para pular.",
     tocar duas vezes para abrir, voltar e usar o rotor para achar a ação "Pular …".
  8. Segurar o texto de um card sem VoiceOver: abre a folha de pular, sem abrir a tela da quest.
  Sem isso: a tela da quest nunca foi vista no aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para
  conferir: os 8 passos sem anotação. Não precisa de backup nem de reinstalar o Expo Go: a feature não tem migration
  nem módulo novo.
- **P14 e P15 (continuam).** Abrir a Hoje com as cenas e usar a Hoje nova no Expo Go.

O `/develop` copia a P16 para `docs/PENDING.md` em "Aberto", no formato do arquivo; o `/review` confere.

**Pós-entrega.** Expo Go pega a mudança sozinho (só JS e assets já existentes). Sem migration, sem permissão nova, sem
backup. Rollback: reverter os commits basta; nada novo é gravado no banco.

---

## Perguntas em aberto

Decididas pela recomendação nesta rodada; ficam aqui para você confirmar ou mudar.

| # | Pergunta | Opções | Adotada e por quê | Efeito se mudar |
|---|----------|--------|-------------------|-----------------|
| Q105 | O histórico sai do Insight? (pergunta da spec) | (a) sai, e o Insight lista as quests com link para o histórico; (b) fica até a `insight-profile-polish` | (a), recomendação da spec (D322). Evita dois históricos. | (b): o `insight.tsx`, o `useInsight` e as chaves `insight.history.*` não mudam nesta spec. |
| Q106 | A lista do Insight leva ao histórico ou ao detalhe da quest? | (a) histórico; (b) detalhe do dia de hoje | (a) (D322). O detalhe é de um dia, e a quest pode não estar agendada hoje; o histórico vale para qualquer quest, inclusive graduada. O `docs/SCREENS.md` diz "Insight sai para QuestDetail"; a `insight-profile-polish` pode ligar a lista dela ao detalhe. | (b): troca o `pathname` no `insight.tsx` para o detalhe com `date` de hoje; a tela já mostra o estado "não está no plano deste dia". |
| Q107 | Depois de Concluir na tela da quest, volta para a Hoje? | (a) "+XP" sobe e volta; (b) fica na tela com Desfazer | (a) (D314), fluxo "Dia normal" do `docs/SCREENS.md`. | (b): o `useQuestDetailActions` recarrega em vez de sair. |
| Q108 | Como contar a taxa do histórico? | (a) dias fechados, como o Insight; (b) soma do `questWeekRate` das semanas, como a revisão (quest flexível conta em qualquer dia) | (a) (D323, R216). Mesma regra que o Insight já mostra e que não cai toda manhã. | (b): `questRate` passa a somar R212 por semana; a diferença só aparece em quest flexível. Pede texto no `PRODUCT-SPEC.md` § Progressão, se quiser fixar. |
| Q109 | O calendário do mês começa no domingo e mostra todo dia futuro igual? | (a) domingo; futuro sem distinguir agenda (R178 como está); (b) começar no dia de início do programa; (c) projetar os dias futuros agendados pelo plano em vigor | (a) (D324). Domingo vem do artboard; o futuro segue a R178, que já tem teste. | (c) muda a R178 e o teste `insight.test.ts:334`; a projeção pode errar depois da revisão. |
| Q110 | "Meta por semana" mostra a semana seguinte projetada, como o artboard ("depois da revisão")? | (a) não; (b) sim, com a meta que a rampa daria se avançasse | (a) (D321). A meta seguinte depende do resultado da revisão; projetar seria regra nova sem origem. | (b) pede uma regra no `PRODUCT-SPEC.md` § Progressão sobre o que mostrar antes da revisão. |
| Q111 | O toque abre a quest no bloco de texto inteiro do card ou só no nome? | (a) bloco de texto (nome, frase e metadados); (b) só o nome | (a) (D304). É a área do link no `Main.dc.html:71` e já é a área do toque longo; só o nome daria um alvo pequeno. | (b): `QuestPressArea` passa a envolver só o nome. |
| Q112 | A cena do topo ganha descrição para o VoiceOver, como no artboard? | (a) não, decorativa como no resto do app; (b) sim, com 32 descrições nos dois idiomas | (a) (D307). O app não tem texto para nenhuma cena. | (b): chaves `quests.<id>.scene` nos dois idiomas e `accessibilityLabel` no `SceneHero`; dá para fazer junto com a `illustrations`. |

Nenhuma regra do motor ficou sem origem: as constantes novas (`RECENT_QUEST_DAYS`, `MONTH_FIRST_WEEKDAY`) vêm da spec e
do artboard e não mudam plano, XP nem streak. Nenhuma proposta de mudança no `PRODUCT-SPEC.md` ou no
`KNOWLEDGE-BASE.md` é obrigatória para entregar; as Q108 e Q110 só pedem texto novo se você escolher a outra opção.
