# Plano: insight-profile-polish (F5, Insight e Perfil no visual do protótipo)

Spec de origem: [`specs/insight-profile-polish.md`](../../../../specs/insight-profile-polish.md) (`status: approved`, F5,
`depends_on: [insight-profile, celebrations]`, `contends_on: [src/ui/index.ts]`). A `insight-profile` está entregue e
arquivada (`docs/features/insight-profile/`). A `celebrations` está no disco sem commit, com o `review` em
`in-progress` (`docs/features/celebrations/STATE.md`). A `quest-card-scenes`, a `today-visual` e a `quest-detail` também
estão no disco sem commit. A `onboarding-polish` e a `review-polish` estão só planejadas; este plano assume as duas
implementadas como os planos delas descrevem e marca na §10.9 os arquivos que todas tocam.

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/design/` ou o padrão do repo e, na ambiguidade
real, o menor raio de impacto. A numeração continua a da `review-polish`: regras a partir de R225, decisões a partir de
D388, perguntas a partir de Q133, pendências a partir de P20. Os critérios do `/test` (T1 em diante) valem só neste
plano.

Daqui o plano reaproveita, sem duplicar: `levelTier` e `LEVEL_TIER_START_LEVELS` (`src/engine/xp/level.ts:31-37`,
R218), o registro `EXTRA_ART` com `tier_1` a `tier_4` em `null` e a folha do personagem
(`src/features/illustrations/scenes.ts:162-195`), o `CroppedImage` (`src/ui/components/CroppedImage.tsx`), o `LevelBar`
(`src/ui/components/LevelBar.tsx:26`), o `StatTile` (`src/ui/components/StatTile.tsx`), o `QuestHistoryLinks` e a rota
`/quest/[questId]` da `quest-detail`. Nada da `settings-polish` entra: o botão "Ajustes" do Perfil fica como está.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** O Insight passa a mostrar a constância dos últimos 14 dias em barras e a conclusão da semana por quest e
por pilar, com a quest mais baixa destacada e levando à tela dela. O Perfil vira a ficha do personagem: rosto
recortado da folha, nível com barra, tiles de sequência, dia e total feito, e os 7 pilares com o foco marcado.

**Objetivos (corte mínimo da spec):**

| Item da spec | Como entra |
|--------------|------------|
| O Insight mostra barras de conclusão dos últimos 14 dias, com o dia de hoje tracejado enquanto não fecha | `dailyConsistency` no motor (R225, R226) devolve 14 dias terminando em hoje (ou no Dia 66), com feitas/agendadas por dia e o dia aberto marcado. `ConsistencyBars` (ui, novo) desenha as barras; `ConsistencyCard` (feature) põe o rótulo, a taxa dos dias fechados e "Dia N" / "Hoje" embaixo. |
| O Insight lista a conclusão da semana por quest; a quest mais baixa fica destacada e leva ao detalhe da quest | `weekBreakdown` no motor (R227 a R229) devolve, para a semana do último dia fechado, uma linha por quest e por pilar e a quest mais baixa abaixo de 80%. `WeekRatesCard` (feature) usa `MeterRow` (ui, novo); a linha destacada vira link para `/quest/<id>` (detalhe de hoje). |
| O Perfil mostra o avatar da faixa de nível atual; sem a arte da faixa, usa o recorte da folha do personagem | `characterAvatar(levelTier(level))` (D392): a arte `tier_<n>` quando existir, senão o rosto calmo do canto superior direito da folha, com o recorte do artboard `Profile` (`AVATAR_FACE_CROP`). `CroppedImage` redondo de 96 pt com anel laranja. |
| O Perfil mostra o nível com a barra, os tiles de sequência, dia e total feito, e os 7 pilares com o foco marcado | `ProfileHeader` (avatar, "Nível N", `LevelBar` dourado); `ProfileStats` com três `StatTile` (sequência, dia `N/66`, feitas) a partir de `profileProgress` (R230); `PillarList` com sete `MeterRow`, o foco em laranja com "· foco". |

Telas da spec atendidas: `Insight` e `Profile`.

**Fora de escopo:**

- Comparar ciclos (Fora do corte da spec).
- Retratos de classe no Perfil (lotes 9 e 10): a spec os deixa fora.
- Gerar a arte das faixas (lote 13): pendência que já existe em `docs/PENDING.md` ("Gerar as artes extras"). Quando um
  `tier_<n>` entrar no `EXTRA_ART`, o Perfil passa a mostrá-lo sem mudar código.
- Faixa de cena no topo do Perfil (`.band` do `Profile.dc.html`, `morning_sunlight` a 55%): o corte não pede (D399, Q140).
- Card "Hábitos formados: 0" no fim do Insight e o rótulo "Dia 14 de 66 · Semana 2" acima do título: o corte não pede;
  os hábitos formados continuam no Perfil (D399).
- Escala "0–200" no cabeçalho do card de atributos e animação de entrada do radar e das barras (`@keyframes grow` e
  `up`): o `AttributeCard` não muda (D399).
- Miniatura da cena, troféu e "marcação opcional" nas linhas de hábito formado: as linhas continuam com nome e data.
- Ajustes e o botão que leva a eles: `settings-polish`.

**Corte mínimo.** É o da spec. No dia seguinte você abre o Insight e vê a barra de ontem fechada e a de hoje tracejada
crescendo a cada quest; a quest que mais falhou na semana aparece em laranja e abre a tela dela. No Perfil você vê o
rosto do personagem, o nível com a barra dourada, quantos dias de sequência, em que dia do programa está, quantas
quests já fez e os 7 pilares com o foco em laranja.

**Camadas impactadas:** `engine` (duas funções novas de agregação, sem regra de progressão nova), `ui` (dois
componentes e tokens), `app`/`features` (Insight e Perfil recompostos, registro de arte), `i18n`, docs. Sem `data`, sem
`health`, sem `assets` (a folha já está em `assets/illustrations/extras/character_sheet.webp`).

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `react-native-svg` não é necessário (barras são `View`), e tudo o
mais já existe.

**Dependências.** `insight-profile`: `done` e arquivada. `celebrations`: `develop` `done`, `review` `in-progress`; dela
vêm `levelTier`, `EXTRA_ART`, `characterPortrait`, `CroppedImage` e `LevelBar`. `quest-detail` (`review` em andamento):
rota `/quest/[questId]` e `QuestHistoryLinks`. Pré-condição do `/develop`: esses símbolos no disco. Sem eles o
`develop` fica `blocked` em vez de recriar o que a `celebrations` entrega.

**Muda regra do motor?** Não muda nenhuma regra de progressão, XP ou nível. Entram regras de agregação para a tela
(R225 a R230), com origem na spec, no artboard e nas regras R170, R173 e R174 da `insight-profile`. Duas partes não têm
origem e entram como provisórias (Q134, Q135).

### 1.1 Fontes lidas

- `specs/insight-profile-polish.md` (inteira, com as duas perguntas em aberto).
- `docs/PRODUCT-SPEC.md` § Perfil (7 pilares de 0 a 100, foco), § XP, atributos e níveis (nível, faixas, streak geral),
  § Progressão (avança com ≥ 80%), § Recursos extras (a mínima conta como conclusão), § Ilustrações (avatar 1:1).
- `docs/SCREENS.md` § 4 (linhas `Insight` e `Profile`) e o diff da `quest-detail` e da `celebrations` nele.
- `docs/design/README.md`, `prototype/Insight.dc.html`, `prototype/Profile.dc.html`, `scenes/character-sheet.webp`
  (1024 × 1024, o mesmo arquivo de `assets/illustrations/extras/character_sheet.webp`, conferido com `cmp`).
- `docs/design/art-prompts.md` § Visual por faixa de nível (lote 13).
- `assets/README.md` (o avatar em `reference/` fica fora do app; a folha entra por `extras/`).
- Planos e handoffs: `docs/features/insight-profile/analyze/plan.md` (R170, R173, R174, D153),
  `docs/features/quest-detail/analyze/plan.md` (D322, Q105, Q106, R216), `docs/features/celebrations/{analyze/plan.md,
  develop/handoff.md,STATE.md}` (D337, §10.10), `docs/features/onboarding-polish/{analyze/plan.md,STATE.md}`,
  `docs/features/review-polish/{analyze/plan.md,STATE.md}`.
- Código: `app/(tabs)/{insight,profile}.tsx`, `src/features/insight/*`, `src/features/profile/*`,
  `src/features/illustrations/scenes.ts`, `src/features/today/loadProgramState.ts`, `src/engine/insight/*`,
  `src/engine/xp/{level,streaks,summary}.ts`, `src/engine/progression/{day,weeks,cards,rates}.ts`,
  `src/engine/constants.ts`, `src/engine/types.ts`, `src/ui/components/{Screen,ProgressBar,StatTile,LevelBar,
  CroppedImage,AppText}.tsx`, `src/ui/tokens.ts`, `src/ui/index.ts`, `src/i18n/pt-BR.ts` (`insight`, `profile`,
  `celebrate`), `src/engine/__tests__/{insight,dayEdit}.test.ts`.

Referências não lidas: nenhuma.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D388 | O Insight fica com: atributos (sem mudança), constância de 14 dias, por quest da semana, por pilar da semana e a lista "Histórico por quest". Saem o radar dos pilares (`PillarRadarCard`) e a lista por semana (`RateList kind="weeks"`) | Manter os dois cards e só acrescentar | A linha `Insight` do `docs/SCREENS.md` (autoridade 3 do `docs/design/README.md`) e o artboard não têm nenhum dos dois, e a spec diz que os pilares vão para o Perfil. A taxa por semana continua na revisão semanal e no histórico de cada quest. `completionHistory` fica no motor, com os testes, porque o `questRate` da `quest-detail` se compara com ele. |
| D389 | A semana dos cards "por quest" e "por pilar" é a do último dia fechado (ontem, no máximo o Dia 66), contando só os dias fechados dela. No Dia 1 os dois cards mostram o texto vazio que já existe | Semana de hoje com o denominador da revisão (`questWeekRate`, dias futuros inclusos); última semana inteira já fechada | O Insight já conta só dias fechados (R173): a taxa não cai toda manhã. No Dia 8 a semana 2 ainda não tem dia fechado, então mostrar a semana 1 inteira faz mais sentido que uma linha vazia. No Dia 14 do artboard dá "Semana 2", como desenhado. Provisória (Q134). |
| D390 | Verde para quem está na faixa de avanço (≥ 80%, `ADVANCE_MIN_RATE`), laranja para a mais baixa, creme para o resto. A mais baixa só existe abaixo de 80%; empate vai para a primeira na ordem do plano. Mesma regra para pilares | Seguir os números do artboard (88% em creme, 92% em verde, o que sugere um corte em 90%); destacar sempre a mais baixa, mesmo com tudo em 100% | 80% tem origem (`PRODUCT-SPEC.md` § Progressão, a revisão avança a meta). 90% não tem. Com tudo acima de 80% não há quest em risco, e pintar uma de laranja seria alarme falso. Provisória (Q135). |
| D391 | Só a linha destacada é link, e vai para o detalhe de hoje (`/quest/<id>` sem `date`), com seta. As outras linhas não tocam. O card "Histórico por quest" continua embaixo | Toda linha vira link para o histórico e o card de links sai; toda linha leva ao detalhe | A spec diz "a quest mais baixa fica destacada e leva ao detalhe da quest". A lista de histórico é da `quest-detail` (D322) e está no `SCREENS.md`. Juntar as duas listas muda o que a `quest-detail` entregou (Q133). A seta é o sinal de toque; o artboard não desenha, mas sem ela a linha não parece tocável. |
| D392 | Avatar: `characterAvatar(tier)` novo em `scenes.ts`, ao lado do `characterPortrait`, com o mesmo fallback mas recortando o rosto calmo do canto superior direito da folha (`AVATAR_FACE_CROP = { x: 0.762, y: 0.024, size: 0.195 }`, do `background: -375px -12px / 492px` num círculo de 96 do artboard). Os dois passam por um helper comum | Usar o `characterPortrait` com o rosto sorrindo da tela de nível; arquivo recortado à parte em `reference/avatar.webp` | A spec manda o recorte do artboard `Profile`. A `celebrations` previu isso (D337: "recortar em código deixa o Perfil usar outro recorte da mesma folha"; §10.10). Nada novo em `assets/`: a cópia para `reference/` que a spec propunha ficou sem objeto depois da D337. |
| D393 | Anel de 2 pt laranja (`accent`) em volta do avatar, como o artboard. A barra de nível é o `LevelBar` dourado da `celebrations`, com "2.400 XP" à esquerda e "Nível 8 · 2.560" à direita | Barra laranja de 8 pt com um só rótulo "2.400/2.560 XP" embaixo, como o artboard | O pedido é reaproveitar o que a `celebrations` fez. O `docs/design/README.md` diz que dourado é a cor de XP e nível, e a tela de nível já usa o `LevelBar` com esses dois rótulos. O artboard em laranja diverge do próprio design system. |
| D394 | Tiles: Sequência (`overallStreak`, a mesma do cabeçalho da Hoje), Dia (`N/66`, preso entre 1 e 66) e Feitas (conclusões do programa atual, mínimas inclusas). O tile "XP total" sai, porque o total aparece no `LevelBar`. A frase "Dias seguidos com pelo menos 80%…" fica embaixo dos tiles | Manter quatro tiles; tirar a frase | Os três tiles são os da spec e do artboard. A frase já existe e explica a regra do streak; tirá-la seria corte que ninguém pediu. |
| D395 | "Feitas" conta só o programa atual | Somar todos os ciclos, como o XP | O dado já carregado (`loadProgramState`, `completions` entre o Dia 1 e o Dia 66) é o do programa atual, e o artboard mostra 96 no Dia 14, número de um ciclo só. Q137. |
| D396 | Pilares no Perfil: os 7, na ordem de `PILLARS`, com o valor do perfil (0 a 100, o mesmo do radar que sai do Insight), ícone do pilar, barra creme e número; o foco em laranja com "· foco". Cabeçalho "Pilares" e "0–100" | Radar dos pilares no Perfil | É o desenho do artboard e o "7 pilares com o foco em laranja" dos sinais de pronto. |
| D397 | Os cards "Tipo de reset" e "Foco do programa" saem; o tipo e o foco vão para o cabeçalho do card de hábitos formados ("Tipo Iniciante · foco Sono"), como no artboard | Manter os dois cards | O foco já aparece marcado na lista de pilares; o artboard junta o tipo ao cabeçalho dos hábitos. O `SCREENS.md` continua certo ("tipo de reset" segue na tela). |
| D398 | Um componente `MeterRow` para as linhas do Insight e do Perfil: rótulo que cresce, barra de 96 pt, número de 40 pt e, opcional, ícone antes e seta depois (quando é link). Nos pilares do Perfil o artboard usa rótulo fixo e barra que cresce; aqui as duas telas usam o mesmo desenho | Dois componentes, um por tela; mudar o `ProgressBar` | Um componente basta, e a diferença no Perfil é pequena. O `ProgressBar` (8 pt, `accent`/`gold`, com `accessibilityRole="progressbar"`) é usado em várias telas; a linha nova é lida inteira pelo leitor de tela, então a barra dentro dela é só desenho. |
| D399 | O que o artboard mostra e a spec não pede fica fora: faixa de cena no Perfil, rótulo do dia acima do título do Insight, card de hábitos formados no Insight, escala "0–200" e animações de entrada. O título "Perfil" continua no topo | Fazer tudo do artboard | `docs/design/README.md` § Ordem de autoridade: o que o protótipo mostra e a spec não pede vai para "Fora do corte". Sem a faixa de cena, o Perfil sem título ficaria sem cabeçalho, então o título fica. Q140. |
| D400 | Barras de constância: 14 colunas fixas terminando em hoje (ou no Dia 66 depois do fim). Dia fora do programa ou sem quest agendada fica vazio; dia fechado com 0% mostra um traço de 4 pt na cor da borda; hoje é contorno tracejado laranja com a altura da conclusão até agora (mínimo de 4 pt); os outros dias são barras laranja. Embaixo, "Dia N" (o dia da primeira coluna, só quando ela está no programa) e "Hoje" (ou "Dia 66") | Começar no Dia 1 enquanto o programa tem menos de 14 dias | A spec pede 14 barras e o artboard põe "Hoje" na ponta direita. Sem o traço, 0% e "nada agendado" ficariam iguais. |
| D401 | A taxa no cabeçalho da constância é feitas ÷ agendadas dos dias fechados das 14 colunas, arredondada para baixo; sem dia fechado, "—" | Média das porcentagens diárias; incluir hoje | Mesma conta e mesmo arredondamento do resto do Insight (R170, R173). No artboard, os 13 dias fechados dão 86%, o número desenhado. |
| D402 | Textos no namespace da tela: `insight.consistency.*`, `insight.week.*`, `profile.level.*` (refeito), `profile.day.*`, `profile.done.*`, `profile.pillars.*`, `profile.formed.meta`. Saem as chaves sem uso: `insight.pillars.*`, `insight.rates.*` (exceto o vazio e a nota, que mudam de lugar), `profile.level.{label,a11y,progress,progressA11y}`, `profile.totalXp.*`, `profile.resetType.*`, `profile.focus.*` | Reusar `celebrate.level.*` no Perfil | As chaves seguem a área da tela (`AGENTS.md` § i18n), como a `quest-detail` fez (D326). O texto do Perfil é parecido com o da tela de nível, mas não igual (o Perfil diz "o nível 8 começa em 2.560"). |
| D403 | `docs/SCREENS.md` (Insight sai também para `QuestDetail`), `AGENTS.md` § Design system (`MeterRow`, `ConsistencyBars`) e `assets/README.md` (o Perfil recorta outro rosto da folha) mudam junto | Deixar para depois | `AGENTS.md` § Telas: mudança de fluxo atualiza o `SCREENS.md` no mesmo commit. A spec pede a mudança do README (pergunta 2 dela). |

### 2.1 Mapa dos campos às origens

Nenhum campo é "só ajustar a tela". Cada um tem fonte conferida:

| Campo | Origem |
|-------|--------|
| Barras de 14 dias, taxa da constância | `dailyConsistency` (novo, R225, R226) sobre `scheduledOn` e `isDoneOn` (`progression/day.ts:58-76`), com `completions`, `plan_weeks` e `quests_state` de `loadProgramState` |
| Por quest e por pilar da semana | `weekBreakdown` (novo, R227 a R229), mesma base; pilar do catálogo (`catalogQuest(id).pillar`) |
| Avatar | `levelTier(levelProgress(totalXp).level)` (`xp/level.ts:34`) + `characterAvatar` (novo) + `EXTRA_ART` |
| Nível, barra, XP total, XP do próximo nível | `programSummary(...).level` (`xp/summary.ts:24`) e `XpRepository.total()` (`useProfileOverview.ts:34`); próximo nível = `totalXp + nextLevelXp − levelXp`, a mesma conta de `useCelebrationText.ts:53-54` |
| Sequência | `programSummary(...).overallStreak` (`xp/streaks.ts:17`) |
| Dia N/66, Feitas | `profileProgress` (novo, R230) |
| Pilares e foco | `ProfileRepository.getLatest().profile.pillars` / `.focus` (já lido em `useProfileOverview.ts:33`) |
| Tipo de reset | `profile.resetType` (já lido) |
| Hábitos formados | `formedHabits(quests)` (sem mudança) |

### 3. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. Nenhuma leitura nova: o Insight e o Perfil usam o que `loadProgramState`,
`ProfileRepository` e `XpRepository` já leem. O programa em andamento não muda (streak, XP e Dia N preservados). O
formato do export não muda.

### 4. Contrato: tipos do motor

Tipos novos em `src/engine/types.ts`, depois de `CompletionHistory`: `ConsistencyDay`, `DailyConsistency`,
`RateStanding`, `QuestRateRow`, `PillarRateRow`, `WeekBreakdown` e `ProfileProgress` (§10.1). O nome `QuestWeekRate`
fica de fora porque já existe em `progression/rates.ts:4`. Funções públicas novas em `src/engine/insight`: `dailyConsistency`, `weekBreakdown`,
`profileProgress`. Constante nova: `CONSISTENCY_DAYS`.

Quem quebra: ninguém. Os tipos existentes não mudam. `rates.ts` passa a exportar `lastClosedDay` (hoje privada); a
assinatura não muda. Nenhum `EngineError` novo: entrada inválida reaproveita `INVALID_PROGRESS_INPUT` via
`validateProgramState` e `validateLocalDate`.

### 5. Motor: regras

| Regra | Descrição | Origem | Constante | Teste (`src/engine/__tests__/insightScreens.test.ts`) |
|-------|-----------|--------|-----------|-------|
| R225 | `dailyConsistency.days` tem `CONSISTENCY_DAYS` dias, do mais antigo ao mais novo, terminando em `min(today, Dia 66)`. Cada dia: `dayNumber` (`null` fora do programa), feitas e agendadas pelas quests agendadas no dia (`scheduledOn`, só quests vivas, plano em vigor), feita só se concluída naquele dia, pulada conta como não feita, mínima conta como feita; `percent` por `ratePercent` (`null` sem nada agendado ou fora do programa); `open` só no dia que é hoje | spec, corte ("barras … dos últimos 14 dias, com o dia de hoje tracejado"; "a de hoje muda ao concluir"); artboard `Insight`; R173 (contagem); R170 (`ratePercent`); `PRODUCT-SPEC.md` § Recursos extras (a mínima conta) | `CONSISTENCY_DAYS = 14` (nova) | bloco "constância diária (R225)": 14 itens e o último é hoje; no Dia 3, 11 primeiros com `dayNumber: null`; hoje com 1 de 4 feita → `percent: 25, open: true`; dia sem quest agendada → `percent: null`; pulo conta como não feito; mínima conta; no Dia 70 o último é o Dia 66 e nenhum está `open`; quest pausada some dos dias depois do `statusSince` |
| R226 | `dailyConsistency.rate` soma feitas e agendadas dos dias fechados da janela (exclui o dia `open`), `ratePercent`; `null` sem dia fechado agendado | R173 (só dias encerrados, **provisória** na `insight-profile`, Q68); R170; artboard (86% = média dos 13 dias fechados) | nenhuma | bloco "taxa da constância (R226)": concluir hoje não muda a taxa; Dia 1 → `percent: null`; 13 dias de 8 quests com 7, 6, 8… feitas batem com a soma |
| R227 | `weekBreakdown` olha a semana do programa que contém o último dia fechado (`lastClosedDay`: ontem, no máximo o Dia 66) e conta só os dias de `weekStartDate` até esse dia. `null` quando não há dia fechado (Dia 1) | R173; artboard ("Por quest · semana 2" no Dia 14). **Provisória** a escolha da semana (Q134) | nenhuma | bloco "semana do Insight (R227)": Dia 1 → `null`; Dia 8 → semana 1 com os 7 dias; Dia 14 → semana 2 com os Dias 8 a 13; Dia 70 → semana 10 até o Dia 66 |
| R228 | Linhas: uma por quest com pelo menos um dia agendado na janela, na ordem de `quests` do programa; uma por pilar com pelo menos um agendamento, na ordem de `PILLARS`, somando as quests pelo pilar do catálogo | spec, corte ("conclusão da semana por quest"); artboard (pilares sem quest não aparecem); R174 (pilar do catálogo) | `PILLARS` | bloco "linhas da semana (R228)": quest 3× por semana sem dia agendado nos dias fechados não aparece; pilar sem quest não aparece; soma das linhas de quest = soma das de pilar |
| R229 | `standing` de cada linha: `advancing` quando feitas ÷ agendadas ≥ `ADVANCE_MIN_RATE`; `lowest` para a linha de menor taxa entre as abaixo de `ADVANCE_MIN_RATE` (empate: a primeira na ordem); `steady` para o resto. No máximo uma `lowest` por lista. `lowestQuestId` repete a quest `lowest` (ou `null`) | `PRODUCT-SPEC.md` § Progressão (≥ 80% avança); spec, corte ("a quest mais baixa fica destacada"); artboard. **Provisória** a parte "só abaixo de 80%" e o empate (Q135) | `ADVANCE_MIN_RATE` (existe) | bloco "destaque da semana (R229)": 80% exato é `advancing`; 79% é `steady` ou `lowest`; duas quests empatadas em 40% → a primeira do plano é `lowest`; tudo ≥ 80% → nenhuma `lowest` e `lowestQuestId: null`; pilares seguem a mesma regra |
| R230 | `profileProgress`: `dayNumber` = dia do programa preso entre 1 e `PROGRAM_DAYS`; `doneCount` = conclusões do programa com data de `startDate` até `min(today, endDate)`, mínimas inclusas | spec, corte ("tiles de sequência, dia e total feito"); artboard `Profile`; `PRODUCT-SPEC.md` § Recursos extras | `PROGRAM_DAYS` (existe) | bloco "progresso do Perfil (R230)": Dia 14 → 14; Dia 70 → 66; 3 conclusões, uma mínima → 3; conclusão fora do programa não conta |

Faixa de nível: sem regra nova. O Perfil chama `levelTier` (R218) da `celebrations`.

Pureza: as três funções recebem `today` e devolvem dados; sem `Date.now()`. Ordem definida em toda lista (dias por
data, quests pela ordem do programa, pilares por `PILLARS`, empate pela ordem). Mais dois testes: determinismo (mesma
entrada, mesma saída) e entrada inválida (`today` torto → `INVALID_PROGRESS_INPUT`).

**Casos de referência.** As fixtures `life-reset-run-1/2` não mudam: nada de questionário, perfil, montagem,
progressão ou XP muda. Elas continuam passando sem edição.

### 6. Saúde

N/A. Nada lê ou escreve no `HealthProvider`.

### 7. Telas

**Rotas.** Nenhuma nova. `app/(tabs)/insight.tsx` e `app/(tabs)/profile.tsx` mudam. O Insight passa a levar também a
`/quest/[questId]` (sem `date`, o detalhe abre em hoje), além de `/quest/[questId]/history`.

**Hooks.**

- `useInsight(today)`: deixa de calcular `completionHistory` e de devolver `profile`; passa a devolver `consistency`
  (`dailyConsistency`) e `week` (`weekBreakdown`). Continua com `attributes`, `attributeMax` e `questIds`. Mesmo
  desenho de hoje: `useFocusEffect(load)`, só a última leitura vale, `reload`.
- `useProfileOverview(today)`: ganha `progress` (`profileProgress`) e `tier` (`levelTier(summary.level.level)`).
- `useInsightText`: perde `pillarRadarA11y` e `rate`; ganha `consistency(c)` (rótulos e leitura) e `weekRow(row,
  label)` (valor e leitura).
- `useProfileText` (novo, `src/features/profile/`): textos do nível, dos tiles, dos pilares e do cabeçalho dos hábitos.

**Insight, bloco a bloco (`Insight.dc.html`):**

| Bloco do artboard | Componente | Existe? |
|-------------------|------------|---------|
| "DIA 14 DE 66 · SEMANA 2" acima do título | fora do corte (D399) | n/a |
| Título "Insight" | `Screen title` | sim |
| Card de atributos (radar, legenda) | `AttributeCard` sem mudança | sim |
| "CONSTÂNCIA · 14 DIAS" e "86%" | `ConsistencyCard` (feature): linha com `SectionLabel` e `AppText variant="heading"` | novo |
| 14 barras, hoje tracejado | `ConsistencyBars` (ui) | novo |
| "DIA 1" / "HOJE" | `AppText variant="label" tone="muted"` em linha | sim |
| "POR QUEST · SEMANA 2", linhas nome/barra/% e a mais baixa em laranja | `WeekRatesCard kind="quests"` (feature) com `MeterRow` (ui); a linha `lowest` com `onPress` e seta | novo |
| "POR PILAR · SEMANA 2" | `WeekRatesCard kind="pillars"` | novo |
| Card "Hábitos formados: 0" | fora do corte (D399) | n/a |
| (não está no artboard) Histórico por quest | `QuestHistoryLinks` sem mudança | sim |

**Perfil, bloco a bloco (`Profile.dc.html`):**

| Bloco do artboard | Componente | Existe? |
|-------------------|------------|---------|
| Faixa de cena no topo | fora do corte (D399) | n/a |
| (não está no artboard) Título "Perfil" | `Screen title` | sim |
| Avatar redondo 96 pt, anel laranja 2 pt | `ProfileHeader` (feature): `View` com borda + `CroppedImage round` com `characterAvatar(tier)` | `CroppedImage` sim; `characterAvatar` novo |
| "Nível 7" | `AppText variant="title"` | sim |
| Barra e "2.400/2.560 XP" | `LevelBar` dourado com "2.400 XP" / "Nível 8 · 2.560" (D393) | sim |
| Tiles SEQUÊNCIA, DIA, FEITAS | `ProfileStats` refeito: três `StatTile` em linha + a frase do streak | `StatTile` sim |
| Card PILARES "0–100" e 7 linhas | `PillarList` (feature): `Card`, cabeçalho, `MeterRow` com `PillarIcon` | `MeterRow` novo |
| Card HÁBITOS FORMADOS com "TIPO … · FOCO …" | `FormedHabitList` com `meta` no cabeçalho (D397) | muda |
| Linha do hábito com cena, "FORMADO NO DIA 14 · MARCAÇÃO OPCIONAL" e troféu | fora do corte; a linha atual com a data fica | sim |
| Botão "Ajustes" (não está no artboard) | sem mudança (`settings-polish`) | sim |

**Estados.**

- Insight: carregando (`BootLoading`), erro (`BootError` com `errorCode` traduzido), sem programa (`insight.empty`),
  conteúdo. Dia 1: constância com só a barra de hoje tracejada e "—" no cabeçalho; os dois cards da semana com
  `insight.week.empty`. Semana em que tudo está ≥ 80%: nenhuma linha laranja, nenhuma linha tocável. Depois do Dia 66:
  sem barra tracejada e "Dia 66" à direita.
- Perfil: carregando, erro, sem programa (texto + "Ajustes", como hoje), conteúdo. Sem arte da faixa ou com a folha
  falhando: o `CroppedImage` fica como círculo liso (`colors.surface`) dentro do anel. Sem hábito formado: o texto vazio
  de hoje, com o cabeçalho de tipo e foco.

**Toque repetido.** A única ação nova é navegar pela linha destacada. Dois toques rápidos poderiam empilhar duas telas
da quest; o `router.push` do Insight hoje não se protege, e o `QuestHistoryLinks` também não. O plano não acrescenta
trava (mesmo comportamento da lista da `quest-detail`); o `/test` mede (T6).

**Acessibilidade.** Cada `MeterRow` é um elemento só, com `accessibilityLabel` completo ("Meditar: 2 de 5 feitas,
40%, a mais baixa da semana"). A linha link tem `role="link"` e altura mínima de 44 pt. As barras de constância são
uma imagem com rótulo (`accessibilityRole="image"`), com a taxa e a conclusão de hoje. Avatar decorativo (o
`CroppedImage` já se esconde do leitor de tela); o bloco do nível é lido como um texto só ("Nível 7: 2.400 XP; o nível
8 começa em 2.560"). Tiles com o `accessibilityLabel` de rótulo e valor.

**Telas pequenas (375 × 667).** Card com 311 pt úteis: 14 colunas com 13 vãos de 4 pt dão cerca de 18 pt por barra.
Na `MeterRow`, barra (96) + número (40) + seta (24) + vãos sobram uns 130 pt para o nome; nome longo ("Celular fora do
quarto") quebra em duas linhas, sem reticências. Tiles com cerca de 98 pt cada; "14 dias", "14/66" e "96" cabem em
`heading`.

**Direção visual.** É a do protótipo, traduzida pelos tokens; não houve sessão de `brainstorming` porque o artboard
já decide layout e hierarquia. As divergências conscientes estão em D393, D398 e D399.

### 8. i18n

Árvore completa na §10.7. Resumo: `insight.consistency.*`, `insight.week.*`; `profile.level.*` refeito,
`profile.day.*`, `profile.done.*` (plural com `_zero`, como as outras contagens do repo), `profile.pillars.*`,
`profile.formed.meta`. Remoções na D402. Nenhum `errors.<CODE>` novo.

### 9. Testes

| Nível | Arquivo | O quê |
|-------|---------|-------|
| Motor | `src/engine/__tests__/insightScreens.test.ts` (novo) | Blocos R225 a R230 da §5, determinismo e entrada inválida. Montagem com `programInfoBuilder`, `weekPlanBuilder`, `weekItemBuilder`, `programQuestBuilder` e as funções `day(n)`/`doneOn` no mesmo formato de `insight.test.ts:31-40`. |
| Motor | `src/engine/__tests__/insight.test.ts` | Sem mudança; continua verde (`completionHistory` não muda). |
| Feature | `src/features/illustrations/__tests__/scenes.test.ts` | `characterAvatar`: devolve `tier_<n>` com o recorte inteiro quando a arte existe; sem ela, `character_sheet` com `AVATAR_FACE_CROP`; o `characterPortrait` continua com `CHARACTER_FACE_CROP` (os casos que já existem passam sem edição). |
| UI | `src/ui/__tests__/meter.test.ts` (novo) | `barHeight` (função pura de `src/ui/meter.ts`): `null` → 0; 0% fechado → mínimo; aberto com 0% → mínimo; 50% → metade; valores fora de 0 a 1 presos. |
| i18n | `src/i18n/__tests__/parity.test.ts` | Paridade com as chaves novas e removidas. |
| Telas | N/A | Sem teste unitário na v1: passada do `/test` (§10). |

Comando: `pnpm test`; no fim, `pnpm gates`.

### 10. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`. Como produzir os estados: questionário até a Hoje do Dia 1
(como nas features anteriores); relógio da página deslocado para outros dias; programa recuado no banco do navegador
(datas de `programs`, `quests_state` e `plan_weeks` voltadas N dias, como a `quest-detail` fez no relatório dela) e
linhas fictícias em `completions` nos dias escolhidos; XP ajustado com uma linha fictícia no `xp_ledger` (`kind =
'week'`, como na `celebrations`) para trocar de nível e de faixa; `EXTRA_ART` não muda (a arte das faixas não existe).

- **T1. Insight no Dia 1.** Logo depois do questionário: atributos como antes; constância com 13 colunas vazias e a de
  hoje tracejada; cabeçalho "—"; "Dia 1" embaixo à esquerda só se a primeira coluna estiver no programa (no Dia 1 não
  está, então só "Hoje"); "Por quest" e "Por pilar" com o texto vazio; "Histórico por quest" lista as quests.
- **T2. Hoje muda ao concluir.** No Dia 1, concluir uma de N quests na Hoje e voltar ao Insight: a barra tracejada sobe
  para 1/N; o cabeçalho continua "—" (hoje não conta). Desfazer: a barra volta.
- **T3. Programa no Dia 14.** Programa recuado 13 dias com conclusões variadas: 14 barras, as 13 fechadas em laranja na
  altura de cada dia, a de hoje tracejada; "Dia 1" / "Hoje"; o número do cabeçalho igual a feitas ÷ agendadas dos 13
  dias, arredondado para baixo. Um dia com 0% mostra o traço; um dia sem quest agendada fica vazio.
- **T4. Por quest e por pilar.** No mesmo programa: "Por quest · semana 2" com as quests dos Dias 8 a 13, verde em quem
  tem ≥ 80%, creme no resto e a mais baixa (abaixo de 80%) em laranja com seta; pilares só os que têm quest, com a
  mesma regra de cor. No Dia 8: "semana 1" com os 7 dias.
- **T5. Sem destaque.** Semana com todas as quests ≥ 80%: nenhuma linha laranja, nenhuma seta.
- **T6. Link da mais baixa.** Tocar na linha laranja abre a tela da quest em hoje (ou o estado "não está no plano deste
  dia", se hoje não a agenda); voltar retorna ao Insight. Dois toques rápidos: anotar se empilha duas telas.
- **T7. Fim do programa.** Relógio no Dia 70: sem barra tracejada, "Dia 57" / "Dia 66" embaixo, semana 10 nos cards.
- **T8. Perfil.** Rosto calmo do canto superior direito da folha num círculo de 96 com anel laranja; "Nível N"; barra
  dourada com "X XP" / "Nível N+1 · Y", iguais ao que a tela "Subiu de nível" mostraria; tiles Sequência igual ao selo
  da Hoje, Dia "14/66", Feitas igual ao número de linhas em `completions` do programa; frase do streak embaixo.
- **T9. Pilares.** 7 linhas na ordem Corpo, Mente, Sono, Alimentação, Garra, Relações, Propósito (en: Body … Purpose),
  valores do perfil, o foco em laranja com "· foco"; cabeçalho "Pilares" / "0–100". Os cards "Tipo de reset" e "Foco do
  programa" não existem mais; o cabeçalho dos hábitos formados diz "Tipo X · foco Y".
- **T10. Troca de faixa.** Total em 1.000 XP (nível 5, faixa 2): o avatar continua o rosto da folha (a arte da faixa
  não existe) e o nível e a barra mudam.
- **T11. Sem imagem.** Desviar o carregamento de `character_sheet.webp` (como a `quest-detail` fez no E1, pelo setter
  de `HTMLImageElement.prototype.src`): círculo liso dentro do anel, resto da tela intacto.
- **T12. Telas pequenas e idiomas.** Em 375 × 667, nada corta: nome longo de quest quebra em duas linhas, os tiles
  cabem, "Alimentação · foco" cabe ou quebra sem reticências; `scrollWidth` igual à janela. Em en, nenhuma chave crua.
- **T13. Leitor de tela (pelo DOM).** As linhas têm o rótulo completo; a linha laranja tem `role="link"`; as barras têm
  um rótulo só com a taxa e a conclusão de hoje.

🔒 Só no iPhone (roteiro da P20, nunca vira ✅): borda tracejada da barra de hoje no iOS, recorte do avatar com a
densidade de tela 3x, VoiceOver lendo as linhas e o link, fonte grande do iOS.

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

`src/engine/constants.ts` (acrescenta, depois de `MONTH_FIRST_WEEKDAY`):

```ts
/** Days in the consistency chart of the Insight, ending today. */
export const CONSISTENCY_DAYS = 14;
```

`src/engine/types.ts` (acrescenta, depois de `CompletionHistory`):

```ts
/** One day of the consistency chart. */
export interface ConsistencyDay extends CompletionRate {
  date: LocalDate;
  /** null before Day 1 or after Day 66. */
  dayNumber: number | null;
  /** Today, still open: its rate can still grow. */
  open: boolean;
}

export interface DailyConsistency {
  /** CONSISTENCY_DAYS days, oldest first, ending today (Day 66 once the program is over). */
  days: readonly ConsistencyDay[];
  /** Closed days of the window only, as the other Insight rates. */
  rate: CompletionRate;
}

export const RATE_STANDINGS = ["advancing", "steady", "lowest"] as const;
export type RateStanding = (typeof RATE_STANDINGS)[number];

export interface QuestRateRow extends CompletionRate {
  questId: QuestId;
  standing: RateStanding;
}

export interface PillarRateRow extends CompletionRate {
  pillar: Pillar;
  standing: RateStanding;
}

/** Rates of the week of the last closed day, counting only its closed days. */
export interface WeekBreakdown {
  weekNumber: number;
  /** Quests scheduled at least once in those days, in plan order. */
  quests: readonly QuestRateRow[];
  /** Pillars with at least one scheduled quest, in `PILLARS` order. */
  pillars: readonly PillarRateRow[];
  /** The quest with the lowest rate under ADVANCE_MIN_RATE; null when none is under it. */
  lowestQuestId: QuestId | null;
}

export interface ProfileProgress {
  /** Day of the program, from 1 to PROGRAM_DAYS. */
  dayNumber: number;
  totalDays: number;
  /** Completions of the program up to today, minimal ones included. */
  doneCount: number;
}
```

`src/engine/insight/rates.ts`: `function lastClosedDay` vira `export function lastClosedDay` (sem outra mudança).

`src/engine/insight/consistency.ts` (novo):

```ts
import { addDays } from "../calendar";
import { ADVANCE_MIN_RATE, CONSISTENCY_DAYS } from "../constants";
import { ratePercent } from "../progression/cards";
import { isDoneOn, scheduledOn, validateProgramState } from "../progression/day";
import { catalogQuest, validateLocalDate } from "../progression/validate";
import { isInProgram, programDayNumber, programWeekOf, weekStartDate } from "../progression/weeks";
import { type InsightInput, lastClosedDay } from "./rates";
import { PILLARS, type QuestId, /* tipos novos */ } from "../types";

export function dailyConsistency(input: InsightInput): DailyConsistency;
export function weekBreakdown(input: InsightInput): WeekBreakdown | null;
```

Pseudo-código:

```ts
function dayTally(input: InsightInput, date: LocalDate): { done: number; scheduled: number; byQuest: [QuestId, boolean][] } {
  const scheduled = scheduledOn(input, date);
  const byQuest = scheduled.map(({ item }) => [item.questId, isDoneOn(input.completions, item.questId, date)] as const);
  return { done: byQuest.filter(([, done]) => done).length, scheduled: byQuest.length, byQuest };
}

export function dailyConsistency(input) {
  validateProgramState(input); validateLocalDate(input.today);
  const until = input.today > input.program.endDate ? input.program.endDate : input.today;
  const days = Array.from({ length: CONSISTENCY_DAYS }, (_, index) => {
    const date = addDays(until, index - (CONSISTENCY_DAYS - 1));
    const inProgram = isInProgram(input.program, date);
    const { done, scheduled } = inProgram ? dayTally(input, date) : { done: 0, scheduled: 0 };
    return { date, dayNumber: inProgram ? programDayNumber(input.program.startDate, date) : null,
             done, scheduled, percent: ratePercent(done, scheduled), open: date === input.today };
  });
  const closed = days.filter((day) => !day.open);
  const done = sum(closed.done); const scheduled = sum(closed.scheduled);
  return { days, rate: { done, scheduled, percent: ratePercent(done, scheduled) } };
}

// done / scheduled >= ADVANCE_MIN_RATE, the same comparison the weekly review makes (review.ts:111).
function withStandings<T extends CompletionRate>(rows: T[]): (T & { standing: RateStanding })[] {
  let lowest: number | null = null;
  rows.forEach((row, index) => {
    if (row.done / row.scheduled >= ADVANCE_MIN_RATE) return;
    if (lowest === null || row.done / row.scheduled < rows[lowest].done / rows[lowest].scheduled) lowest = index;
  });
  return rows.map((row, index) => ({
    ...row,
    standing: row.done / row.scheduled >= ADVANCE_MIN_RATE ? "advancing" : index === lowest ? "lowest" : "steady",
  }));
}

export function weekBreakdown(input) {
  validateProgramState(input); validateLocalDate(input.today);
  const last = lastClosedDay(input);
  if (last < input.program.startDate) return null;
  const weekNumber = programWeekOf(input.program.startDate, last);
  const quests = new Map<QuestId, Tally>(input.quests.map((quest) => [quest.questId, { done: 0, scheduled: 0 }]));
  for (let date = weekStartDate(input.program.startDate, weekNumber); date <= last; date = addDays(date, 1))
    for (const [questId, done] of dayTally(input, date).byQuest) { tally(quests.get(questId)); }
  const questRows = withStandings([...quests].filter(scheduled > 0).map(...ratePercent...));
  const pillarRows = withStandings(PILLARS.map(somar questRows pelo catalogQuest(id).pillar).filter(scheduled > 0));
  return { weekNumber, quests: questRows, pillars: pillarRows,
           lowestQuestId: questRows.find((row) => row.standing === "lowest")?.questId ?? null };
}
```

A comparação usa a razão exata (`done / scheduled`), não o `percent` arredondado: 79,9% não chega à faixa, como na
revisão.

`src/engine/insight/profile.ts` (novo):

```ts
export function profileProgress(input: InsightInput): ProfileProgress {
  validateProgramState(input); validateLocalDate(input.today);
  const last = input.today > input.program.endDate ? input.program.endDate : input.today;
  const dayNumber = Math.min(PROGRAM_DAYS, Math.max(1, programDayNumber(input.program.startDate, input.today)));
  const doneCount = input.completions.filter((c) => c.date >= input.program.startDate && c.date <= last).length;
  return { dayNumber, totalDays: PROGRAM_DAYS, doneCount };
}
```

`src/engine/insight/index.ts` (acrescenta): `export { dailyConsistency, weekBreakdown } from "./consistency";` e
`export { profileProgress } from "./profile";`.

`src/engine/__tests__/insightScreens.test.ts` (novo): blocos da §5.

### 10.2 Data

N/A.

### 10.3 Health

N/A.

### 10.4 Assets

N/A. A folha já está em `assets/illustrations/extras/character_sheet.webp` (D337 da `celebrations`).

### 10.5 UI

`src/ui/tokens.ts` (acrescenta, no fim):

```ts
/** Height of the consistency chart in the Insight. */
export const CONSISTENCY_CHART_HEIGHT = 96;
/** Corner of each consistency bar. */
export const CONSISTENCY_BAR_RADIUS = 4;
/** Height of a closed day with nothing done, and the least an open day shows. */
export const CONSISTENCY_BAR_MIN_HEIGHT = 4;
/** Fixed width of the bar in a meter row. */
export const METER_BAR_WIDTH = 96;
export const METER_BAR_HEIGHT = 6;
/** Column of the number at the end of a meter row. */
export const METER_VALUE_WIDTH = 40;
export const METER_ROW_MIN_HEIGHT = 32;
export const PROFILE_AVATAR_SIZE = 96;
export const PROFILE_AVATAR_RING = 2;
```

`src/ui/meter.ts` (novo, puro, testado em `src/ui/__tests__/meter.test.ts`):

```ts
/** Height of a bar for a share of the day: empty without a share; a sliver for 0% or an open day just started. */
export function barHeight(ratio: number | null, open: boolean, chartHeight: number, minHeight: number): number;
// null → 0; clamp(ratio, 0, 1) * chartHeight; quando o resultado < minHeight e (open || ratio === 0) → minHeight
```

`src/ui/components/ConsistencyBars.tsx` (novo):

```tsx
export interface ConsistencyBar {
  key: string;
  /** Share of the day done, 0 to 1; null leaves the column empty. */
  ratio: number | null;
  /** Still open: a dashed outline instead of a fill. */
  open: boolean;
}

export interface ConsistencyBarsProps {
  bars: readonly ConsistencyBar[];
  accessibilityLabel: string;
}

/** One bar per day, growing from the bottom; read as a single image. */
export function ConsistencyBars({ bars, accessibilityLabel }: ConsistencyBarsProps) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} style={styles.chart}>
      {bars.map((bar) => {
        const height = barHeight(bar.ratio, bar.open, CONSISTENCY_CHART_HEIGHT, CONSISTENCY_BAR_MIN_HEIGHT);
        return (
          <View key={bar.key} style={styles.column}>
            {height > 0 ? (
              <View style={[styles.bar, { height }, bar.open ? styles.open : bar.ratio === 0 ? styles.zero : styles.fill]} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
// chart: { height: CONSISTENCY_CHART_HEIGHT, flexDirection: "row", alignItems: "flex-end", gap: space[1] }
// column: { flex: 1, minWidth: 0, height: "100%", justifyContent: "flex-end" }
// bar: { borderRadius: CONSISTENCY_BAR_RADIUS }
// fill: { backgroundColor: colors.accent }
// zero: { backgroundColor: colors.border }
// open: { borderWidth: 1, borderStyle: "dashed", borderColor: colors.accent }
```

`src/ui/components/MeterRow.tsx` (novo):

```tsx
export interface MeterRowProps {
  label: string;
  /** Fill of the bar, 0 to 1. */
  value: number;
  /** Short text at the end, in mono: "86%", "62". */
  valueText: string;
  /** The whole row is read as one element. */
  accessibilityLabel: string;
  /** Drawn before the label, like a pillar icon. */
  icon?: ReactNode;
  /** `success`: green bar. `accent`: orange label, bar and number. `default`: cream bar. */
  tone?: "default" | "success" | "accent";
  /** Turns the row into a link with a chevron at the end. */
  onPress?(): void;
}
```

Linha: `[icon] label(flex: 1, quebra) | trilho METER_BAR_WIDTH × METER_BAR_HEIGHT (fundo `border`, preenchimento pela
`tone`) | número METER_VALUE_WIDTH (label mono, alinhado à direita) | [ChevronRightIcon]`. Sem `onPress`: `View
accessible` com `minHeight: METER_ROW_MIN_HEIGHT`. Com `onPress`: `Pressable role="link"`, `minHeight:
MIN_TOUCH_SIZE`, opacidade `PRESSED_OPACITY` no toque. Rótulo em `body` (14/15 pt), `bodyStrong` com `accent`. Tom
`accent` também pinta o número.

`src/ui/index.ts`: `export * from "./components/ConsistencyBars";`, `export * from "./components/MeterRow";` e
`export * from "./meter";`, na ordem alfabética.

### 10.6 App e features

`src/features/illustrations/scenes.ts` (acrescenta e refatora o fim do arquivo, sem mudar o comportamento do
`characterPortrait`):

```ts
/** The calm face at the top right of the character sheet, as the profile shows it. */
export const AVATAR_FACE_CROP: ImageCrop = { x: 0.762, y: 0.024, size: 0.195 };

function tierPortraitOr(tier: LevelTier, art: Partial<Record<ExtraArt, SceneSource>>, faceCrop: ImageCrop): CharacterPortrait {
  const portrait = pickScene(art, `tier_${tier}`);
  if (portrait !== null) return { source: portrait, crop: WHOLE_IMAGE };
  return { source: pickScene(art, "character_sheet"), crop: faceCrop };
}

export function characterPortrait(tier, art = EXTRA_ART) { return tierPortraitOr(tier, art, CHARACTER_FACE_CROP); }

/** The profile picture: the tier's portrait when it exists; otherwise the calm face of the character sheet. */
export function characterAvatar(tier, art = EXTRA_ART) { return tierPortraitOr(tier, art, AVATAR_FACE_CROP); }
```

O comentário de `EXTRA_ART` (`scenes.ts:161`) passa a citar o Perfil: "until they are, the level screen and the
profile crop a face off the character sheet".

`src/features/insight/useInsight.ts`:

```diff
-import { attributeInsight, completionHistory } from "@/engine/insight";
+import { attributeInsight, dailyConsistency, weekBreakdown } from "@/engine/insight";
 export interface InsightData {
-  profile: Profile;
   attributes: AttributeInsight;
   attributeMax: number;
-  history: CompletionHistory;
+  consistency: DailyConsistency;
+  /** null on Day 1, before any day is over. */
+  week: WeekBreakdown | null;
   questIds: readonly QuestId[];
 }
 ...
-    profile: stored.profile,
-    history: completionHistory(state),
+    consistency: dailyConsistency(state),
+    week: weekBreakdown(state),
```

`src/features/insight/useInsightText.ts`: tira `pillarRadarA11y`, `rate`, `RateLine` e os imports sem uso (`PILLARS`,
`PILLAR_SCALE`, `Profile`); mantém `calendarDate` (usado por `FormedHabitList`, `useQuestDetailText` e
`backup/dateParams.ts`), `questName`, `attributeLines`, `attributeRadarA11y`. Acrescenta:

```ts
export interface ConsistencyText {
  label: string;               // "Constância · 14 dias"
  rate: string;                // "86%" ou "—"
  firstLabel: string | null;   // "Dia 1"; null quando a primeira coluna está fora do programa
  lastLabel: string;           // "Hoje" ou "Dia 66"
  accessibilityLabel: string;  // taxa + "Hoje em andamento com 25%." quando há dia aberto com quest
}
consistency(consistency: DailyConsistency): ConsistencyText;
/** "40%" and the full sentence for the screen reader; `lowest` adds "the lowest of the week". */
weekRow(label: string, row: CompletionRate & { standing: RateStanding }): { value: string; accessibilityLabel: string };
```

`src/features/insight/ConsistencyCard.tsx` (novo): `Card`; linha de cabeçalho (`SectionLabel` + `AppText
variant="heading"` com a taxa); `ConsistencyBars` com `bars = consistency.days.map((day) => ({ key: day.date, ratio:
day.percent === null ? null : day.done / day.scheduled, open: day.open }))`; linha de rótulos embaixo
(`justifyContent: "space-between"`; sem `firstLabel`, só o da direita, alinhado à direita).

`src/features/insight/WeekRatesCard.tsx` (novo):

```tsx
export type WeekRatesCardProps =
  | { kind: "quests"; week: WeekBreakdown | null; onOpenQuest(questId: QuestId): void }
  | { kind: "pillars"; week: WeekBreakdown | null };
```

`Card` com `SectionLabel` ("Por quest · semana N" / "Por pilar · semana N"; sem semana, "Por quest" / "Por pilar"). Sem
semana ou sem linha: `AppText tone="muted"` com `insight.week.empty`. No card de quests, `insight.week.note` em `label
muted` antes das linhas. Cada linha é um `MeterRow` com `tone` por `standing` (`advancing` → `success`, `lowest` →
`accent`, `steady` → `default`); no card de quests a linha `lowest` recebe `onPress={() =>
props.onOpenQuest(row.questId)}`.

`src/features/insight/RateList.tsx` e `src/features/insight/PillarRadarCard.tsx`: removidos (D388). `radarSize.ts` e
`ChartLegend.tsx` ficam (o `AttributeCard` usa).

`app/(tabs)/insight.tsx`:

```diff
-import { PillarRadarCard } from "@/features/insight/PillarRadarCard";
-import { RateList } from "@/features/insight/RateList";
+import { ConsistencyCard } from "@/features/insight/ConsistencyCard";
+import { WeekRatesCard } from "@/features/insight/WeekRatesCard";
 ...
     <Screen scroll title={t("insight.title")}>
-      <PillarRadarCard profile={data.profile} />
       <AttributeCard attributes={data.attributes} max={data.attributeMax} />
-      <RateList kind="weeks" history={data.history} />
-      <RateList kind="pillars" history={data.history} focus={data.profile.focus} />
+      <ConsistencyCard consistency={data.consistency} />
+      <WeekRatesCard
+        kind="quests"
+        week={data.week}
+        onOpenQuest={(questId) => router.push({ pathname: "/quest/[questId]", params: { questId } })}
+      />
+      <WeekRatesCard kind="pillars" week={data.week} />
       {data.questIds.length > 0 ? ( <QuestHistoryLinks … /> ) : null}
```

`src/features/profile/useProfileOverview.ts`:

```diff
+import { formedHabits, profileProgress } from "@/engine/insight";
+import { type LevelTier, levelTier, type ProgramSummary, programSummary } from "@/engine/xp";
 export interface ProfileOverview {
   profile: Profile;
   summary: ProgramSummary;
   totalXp: number;
+  progress: ProfileProgress;
+  /** The character's look for the current level. */
+  tier: LevelTier;
   formed: readonly FormedHabit[];
 }
 ...
+  const summary = programSummary({ program, quests, weeks, completions, today, totalXp });
   return {
     profile: stored.profile,
-    summary: programSummary({ program, quests, weeks, completions, today, totalXp }),
+    summary,
     totalXp,
+    progress: profileProgress({ program, quests, weeks, completions, today }),
+    tier: levelTier(summary.level.level),
     formed: formedHabits(quests),
   };
```

`src/features/profile/useProfileText.ts` (novo): `levelTitle(level)`, `levelXp(totalXp)` ("2.400 XP"), `levelNext(level,
totalXp, progress)` ("Nível 8 · 2.560"), `levelA11y(...)`, `dayValue(progress)`, `dayA11y(progress)`,
`doneValue(count)`, `doneA11y(count)`, `pillarLabel(pillar, focus)`, `pillarA11y(pillar, value, focus)`,
`formedMeta(profile)`. Próximo nível: `totalXp + nextLevelXp − levelXp` (a mesma conta de `useCelebrationText.ts:54`).

`src/features/profile/ProfileHeader.tsx` (novo):

```tsx
export interface ProfileHeaderProps { summary: ProgramSummary; totalXp: number; tier: LevelTier }
// Linha: View (PROFILE_AVATAR_SIZE + 2 × PROFILE_AVATAR_RING, borda accent, redonda) com
// CroppedImage round size={PROFILE_AVATAR_SIZE} {...characterAvatar(tier)};
// coluna flex: AppText variant="title" "Nível N" + LevelBar(leftLabel=levelXp, rightLabel=levelNext,
// value=levelXp/nextLevelXp, accessibilityLabel=levelA11y). A coluna é `accessible` com o levelA11y.
```

`src/features/profile/ProfileStats.tsx` (refeito): props `{ summary: ProgramSummary; progress: ProfileProgress }`;
três `StatTile` em linha (Sequência com `profile.streak.value`, Dia com `dayValue`, Feitas com `doneValue`), cada um
com o `accessibilityLabel` de `useProfileText`, e a frase `profile.streak.hint` embaixo. Sai o `ProgressBar`.

`src/features/profile/PillarList.tsx` (novo): props `{ profile: Profile }`. `Card` com cabeçalho (`SectionLabel`
"Pilares" + `AppText variant="label" tone="muted"` "0–100") e uma `MeterRow` por pilar de `PILLARS`: `icon={<PillarIcon
pillar={pillar} color={focus ? colors.accent : colors.textMuted} />}`, `value = profile.pillars[pillar] / PILLAR_SCALE`,
`valueText = String(profile.pillars[pillar])`, `tone = focus ? "accent" : "default"`.

`src/features/profile/FormedHabitList.tsx`: ganha `meta?: string`; o `SectionLabel` vira uma linha com o rótulo e o
`meta` em `label muted`, com `flexWrap: "wrap"` para caber no iPhone SE. Resto igual.

`app/(tabs)/profile.tsx`:

```diff
-      <ProfileStats summary={data.summary} totalXp={data.totalXp} />
-      <Card>…resetType…</Card>
-      <Card style={styles.focus}>…focus…</Card>
-      <FormedHabitList formed={data.formed} />
+      <ProfileHeader summary={data.summary} totalXp={data.totalXp} tier={data.tier} />
+      <ProfileStats summary={data.summary} progress={data.progress} />
+      <PillarList profile={profile} />
+      <FormedHabitList formed={data.formed} meta={text.formedMeta(profile)} />
       {settings}
```

Saem `Card`, `SectionLabel`, `colors`, `StyleSheet` e `styles` do arquivo se ficarem sem uso.

### 10.7 i18n

pt-BR (en com a mesma árvore, tradução fiel; en entre parênteses onde o texto muda):

```ts
insight: {
  title, empty,                          // sem mudança
  attributes: { … },                     // sem mudança
  consistency: {
    label: "Constância · {{days}} dias",                 // "Consistency · {{days}} days"
    rate: "{{percent}}%",
    noRate: "—",
    day: "Dia {{day}}",                                  // "Day {{day}}"
    today: "Hoje",                                       // "Today"
    a11y: "Conclusão diária nos últimos {{days}} dias: {{percent}}% nos dias que já terminaram.",
    a11yNoRate: "Conclusão diária nos últimos {{days}} dias: nenhum dia terminou ainda.",
    todayA11y: "Hoje em andamento com {{percent}}%.",   // "Today so far: {{percent}}%."
  },
  week: {
    questsLabel: "Por quest · semana {{week}}",          // "By quest · week {{week}}"
    pillarsLabel: "Por pilar · semana {{week}}",         // "By pillar · week {{week}}"
    questsLabelEmpty: "Por quest",
    pillarsLabelEmpty: "Por pilar",
    percent: "{{percent}}%",
    rowA11y: "{{label}}: {{done}} de {{scheduled}} feitas, {{percent}}%",
    lowestA11y: "{{label}}: {{done}} de {{scheduled}} feitas, {{percent}}%, a mais baixa da semana. Abre a quest.",
    lowestPillarA11y: "{{label}}: {{done}} de {{scheduled}} feitas, {{percent}}%, o mais baixo da semana",
    note: "Contam só os dias que já terminaram.",        // movida de insight.rates.note
    empty: "As taxas aparecem depois do primeiro dia do programa.", // movida de insight.rates.empty
  },
  history: { label, pickA11y },          // sem mudança
},
profile: {
  title, empty, openSettings,            // sem mudança
  level: {
    title: "Nível {{level}}",                            // "Level {{level}}"
    xp: "{{xp, number}} XP",
    next: "Nível {{level}} · {{xp, number}}",            // "Level {{level}} · {{xp, number}}"
    a11y: "Nível {{level}}: {{xp, number}} XP; o nível {{next}} começa em {{nextXp, number}}",
  },
  streak: { label, value_zero, value_one, value_other, hint },   // sem mudança
  day: {
    label: "Dia",                                        // "Day"
    value: "{{day}}/{{total}}",
    a11y: "Dia {{day}} de {{total}}",                    // "Day {{day}} of {{total}}"
  },
  done: {
    label: "Feitas",                                     // "Done"
    value: "{{count, number}}",
    a11y_zero: "Nenhuma quest feita no programa",
    a11y_one: "{{count}} quest feita no programa",
    a11y_other: "{{count}} quests feitas no programa",
  },
  pillars: {
    label: "Pilares",                                    // "Pillars"
    scale: "0–{{max}}",
    focusName: "{{pillar}} · foco",                      // "{{pillar}} · focus"
    rowA11y: "{{pillar}}: {{value}} de {{max}}",
    focusA11y: "{{pillar}}: {{value}} de {{max}}, foco do programa",
  },
  formed: {
    label, since, itemA11y, empty,       // sem mudança
    meta: "Tipo {{type}} · foco {{pillar}}",             // "{{type}} type · {{pillar}} focus"
  },
},
```

Chaves removidas (D402): `insight.pillars.*`; `insight.rates.*` (as duas que ficam mudam para `insight.week`);
`profile.level.{label,a11y,progress,progressA11y}`; `profile.totalXp.*`; `profile.resetType.*`; `profile.focus.*`. Antes
de remover, o `/develop` confere com `rg` que nenhuma outra tela lê essas chaves. Paridade pela skill `/i18n-sync`.

### 10.8 Docs

- `docs/SCREENS.md` § 4: linha `Insight`, coluna "Sai para": "abas, QuestHistory, QuestDetail (a quest mais baixa da
  semana)". Linha `Profile`: "O que mostra" passa a "Avatar (rosto da folha até existir a arte da faixa), nível e XP,
  sequência, dia, total feito, pilares com o foco marcado, hábitos formados com a data, tipo de reset e foco".
- `AGENTS.md` § Design system: `MeterRow` (linha com rótulo, barra curta, número e, opcional, ícone e seta de link) e
  `ConsistencyBars` (barras por dia, com o dia aberto tracejado), e `barHeight` (`meter.ts`) na lista de funções puras
  com teste.
- `assets/README.md`: no parágrafo da folha, "a tela 'Subiu de nível' recorta dela o rosto sorrindo
  (`CHARACTER_FACE_CROP`) e o Perfil, o rosto calmo do canto superior direito (`AVATAR_FACE_CROP`), enquanto os retratos
  de faixa não existem". Responde a pergunta 2 da spec.
- `docs/PENDING.md`: P20 em "Aberto".

### 10.9 Ordem de implementação, commits e colisões

Ordem: engine → ui → app (features e telas) → i18n → docs. Sem data, health e assets.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(engine): add daily consistency, week breakdown and profile progress to the insight` | `src/engine/constants.ts`, `src/engine/types.ts`, `src/engine/insight/{consistency,profile}.ts` (novos), `src/engine/insight/{rates,index}.ts`, `src/engine/__tests__/insightScreens.test.ts` (novo) |
| 2 | `feat(ui): add meter row and consistency bars` | `src/ui/tokens.ts`, `src/ui/meter.ts` (novo), `src/ui/components/{MeterRow,ConsistencyBars}.tsx` (novos), `src/ui/index.ts`, `src/ui/__tests__/meter.test.ts` (novo) |
| 3 | `feat(app): show the last 14 days and the week by quest and pillar in the insight` | `app/(tabs)/insight.tsx`, `src/features/insight/{useInsight,useInsightText}.ts`, `src/features/insight/{ConsistencyCard,WeekRatesCard}.tsx` (novos), remoção de `RateList.tsx` e `PillarRadarCard.tsx` |
| 4 | `feat(app): turn the profile into the character sheet` | `app/(tabs)/profile.tsx`, `src/features/profile/{useProfileOverview,useProfileText}.ts`, `src/features/profile/{ProfileHeader,ProfileStats,PillarList,FormedHabitList}.tsx`, `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 5 | `feat(i18n): add the insight and profile texts of the prototype` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 6 | `docs(docs): document the insight and profile screens` | `docs/SCREENS.md`, `assets/README.md`, `docs/PENDING.md` |
| 7 | `docs(claude): add the meter row and consistency bars to the design system` | `AGENTS.md` |
| 8 | `docs(features): insight-profile-polish` | `docs/features/insight-profile-polish/` |

O commit 5 precisa ir junto dos commits 3 e 4 para o `pnpm typecheck` passar entre commits (as chaves tipadas). Se o
`/review` exigir cada commit verde, junta-se o i18n ao commit 3 e ao 4 por área, como as features anteriores fizeram.

**Colisões de arquivo** (mudanças no disco, sem commit, de outras features; tudo aqui é aditivo, exceto onde dito):

| Arquivo | Quem mais mexe | O que esta feature faz |
|---------|----------------|------------------------|
| `src/engine/constants.ts` | `quest-detail`, `celebrations` | acrescenta `CONSISTENCY_DAYS` no fim |
| `src/engine/types.ts` | `quest-detail`, `celebrations` | acrescenta tipos depois de `CompletionHistory` |
| `src/engine/insight/{index,rates}.ts` | `quest-detail` | dois exports novos; `lastClosedDay` exportada |
| `src/ui/tokens.ts` | `celebrations`, `onboarding-polish`, `review-polish` | tokens no fim |
| `src/ui/index.ts` | `celebrations`, `onboarding-polish`, `review-polish` (e o `contends_on` da spec) | três linhas na ordem alfabética |
| `src/features/illustrations/scenes.ts` e o teste | `celebrations` | refatora `characterPortrait` para um helper comum, sem mudar o que ele devolve; acrescenta `characterAvatar` e `AVATAR_FACE_CROP` |
| `src/features/insight/{useInsight,useInsightText}.ts`, `app/(tabs)/insight.tsx` | `quest-detail` | muda o miolo (não aditivo); mantém o `QuestHistoryLinks` e o `calendarDate` |
| `app/(tabs)/profile.tsx` | `settings-polish` (próxima, pode mexer no botão "Ajustes") | não toca no botão |
| `src/i18n/{pt-BR,en}.ts` | todas | mexe só em `insight.*` e `profile.*` |
| `docs/SCREENS.md`, `AGENTS.md`, `docs/PENDING.md` | todas | trechos próprios |
| `assets/README.md` | `celebrations` | uma frase no parágrafo da folha |

`StatTile.tsx` (que a `review-polish` muda) e `CelebrationScreen.tsx`, `Scene.tsx`, `ProgressBar.tsx` ficam fora do
diff.

### 10.10 Pontos de extensão

- `settings-polish`: o botão "Ajustes" do Perfil continua no fim da tela.
- Lote 13: ao ligar `tier_<n>` no `EXTRA_ART`, o Perfil e a tela de nível passam a mostrar o retrato sem mudar código.
- `milestones`: o card de hábitos formados do Insight (fora do corte) pode voltar junto do `CycleEnd`.

---

## Pendências manuais

Estas pendências não são código. O `/test` marca os pontos abaixo como 🔒 e não reprova a entrega por eles.

- **P20 (nova). Ver o Insight e o Perfil no Expo Go** 🔒. Quando: depois do merge, junto com a P17 da `celebrations`.
  Por quê: o navegador não mostra a borda tracejada nativa do iOS, a densidade 3x do recorte do avatar, a fonte grande
  do iOS nem o VoiceOver. Como:
  1. `pnpm start`, abrir no Expo Go com um programa de pelo menos dois dias.
  2. Insight: a barra de hoje aparece tracejada; concluir uma quest na Hoje e voltar: ela sobe.
  3. Se houver quest abaixo de 80% na semana, a linha laranja abre a tela da quest e o voltar retorna ao Insight.
  4. Perfil: o rosto calmo do personagem aparece nítido e centrado no círculo, sem pedaço de outro rosto na borda.
  5. Ajustes do iPhone → Acessibilidade → Tela e Tamanho do Texto → Texto Maior no máximo: as linhas de quest e de
     pilar quebram sem cortar, e os três tiles do Perfil continuam legíveis.
  6. Com o VoiceOver: cada linha é lida inteira ("Meditar: 2 de 5 feitas, 40%, a mais baixa da semana"), a linha laranja
     é anunciada como link e o gráfico de barras é lido como uma frase só.
  Sem isso: o `/test` só pode marcar esses pontos como 🔒. Não precisa de backup nem de reinstalar o Expo Go: sem
  migration, sem módulo novo, sem imagem nova.
- **Gerar as artes extras (continua).** Os retratos de faixa (lote 13) trocam o rosto da folha no Perfil e na tela de
  nível quando entrarem em `assets/illustrations/extras/tier_<n>.webp` e no `EXTRA_ART`.
- **P17 (continua).**

O `/develop` copia a P20 para `docs/PENDING.md` em "Aberto", no formato do arquivo; o `/review` confere.

**Pós-entrega.** O Expo Go pega a mudança sozinho (só JS). Sem migration, sem permissão nova, sem backup. Rollback:
reverter os commits basta; nada fica gravado.

---

## Perguntas em aberto

Decididas pela recomendação nesta rodada; ficam aqui para você confirmar ou mudar.

| # | Pergunta | Opções | Adotada e por quê | Efeito se mudar |
|---|----------|--------|-------------------|-----------------|
| Q133 | A lista "por quest" e a lista "Histórico por quest" ficam separadas? | (a) separadas: só a mais baixa é link, para o detalhe; o card de histórico continua; (b) uma lista só: toda linha leva ao histórico, e a mais baixa ao detalhe; (c) uma lista só: toda linha leva ao detalhe | (a) (D391). É o texto da spec e não mexe no que a `quest-detail` entregou (D322). O custo é ver as quests duas vezes na tela. | (b) ou (c): o `QuestHistoryLinks` sai do `insight.tsx`; o `MeterRow` já aceita `onPress` em toda linha; o `SCREENS.md` muda a saída do Insight. |
| Q134 | Que semana os cards "por quest" e "por pilar" mostram? | (a) a semana do último dia fechado, só com os dias fechados; (b) a semana de hoje, com o denominador da revisão (dias futuros contam como agendados); (c) a última semana inteira já fechada | (a) (D389, R227, provisória). Mesma regra de dias fechados do resto do Insight, e no Dia 14 dá a semana 2 do artboard. Texto proposto para o `PRODUCT-SPEC.md` § XP, atributos e níveis (ou uma seção de Insight): "O Insight mostra a conclusão por quest e por pilar da semana do último dia encerrado, contando só os dias encerrados." | (b): a taxa começa baixa toda segunda e sobe ao longo da semana. (c): no Dia 13 mostra a semana 1. As duas mudam só `weekBreakdown` e o teste R227. |
| Q135 | Que cor cada linha ganha e quando há destaque? | (a) verde ≥ 80% (`ADVANCE_MIN_RATE`), laranja para a mais baixa só abaixo de 80% (empate: a primeira do plano), creme no resto; (b) verde ≥ 90%, como sugerem os números do artboard; (c) a mais baixa sempre em laranja | (a) (D390, R229, provisória a parte do destaque). 80% tem origem na revisão semanal; 90% não tem. Texto proposto para o `PRODUCT-SPEC.md`: "No Insight, a quest com a menor conclusão da semana, se abaixo de 80%, aparece destacada e abre a tela da quest; empate fica com a primeira do plano." | (b) pede uma constante nova com origem; (c) tira a condição do `withStandings`. |
| Q136 | A barra de nível do Perfil é dourada com dois rótulos (como a tela de nível) ou laranja com um rótulo (como o artboard `Profile`)? | (a) `LevelBar` dourado; (b) barra laranja e "2.400/2.560 XP" | (a) (D393). Reaproveita o componente da `celebrations` e segue o design system (dourado = nível). | (b): `ProgressBar` laranja e uma chave `profile.level.progress` no lugar de `xp`/`next`. |
| Q137 | "Feitas" conta só o programa atual ou todos os ciclos? | (a) programa atual; (b) todos os ciclos, como o XP | (a) (D395, R230). É o dado que o Perfil já carrega, e o artboard mostra um número de um ciclo. | (b): leitura nova no `CompletionRepository` (contagem sem filtro de programa) e `doneCount` vira entrada do hook, não do motor. |
| Q138 | Os cards "Tipo de reset" e "Foco do programa" saem do Perfil? | (a) saem; o tipo e o foco vão para o cabeçalho dos hábitos formados, como no artboard; (b) ficam | (a) (D397). O foco já aparece na lista de pilares. | (b): os dois `Card` voltam ao `profile.tsx` com as chaves `profile.resetType.label` e `profile.focus.label`. |
| Q139 | O radar dos pilares e a lista por semana saem do Insight? | (a) saem, como no `SCREENS.md` e no artboard; (b) ficam junto dos cards novos | (a) (D388). Os pilares passam ao Perfil em barras; a taxa por semana segue na revisão e no histórico de cada quest. | (b): `PillarRadarCard` e `RateList kind="weeks"` voltam; `useInsight` volta a calcular `completionHistory`. |
| Q140 | O que o artboard mostra e a spec não pede entra depois? | Faixa de cena `morning_sunlight` no topo do Perfil; "Dia 14 de 66 · Semana 2" acima do título do Insight; card "Hábitos formados: N" no Insight; animação das barras e do radar; miniatura e troféu nas linhas de hábito formado | Fora desta entrega (D399). | Cada item é pequeno. A faixa pode usar o `SceneSky` da `onboarding-polish` com outra altura e outro véu; dá para juntar numa spec de acabamento. |

Nenhuma regra ficou sem origem fora das partes provisórias de Q134 e Q135. `CONSISTENCY_DAYS` vem da spec e do artboard;
as outras constantes usadas já existem.
