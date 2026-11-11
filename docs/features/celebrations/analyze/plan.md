# Plano: celebrations (F4, dia completo, nível e hábito formado)

Spec de origem: [`specs/celebrations.md`](../../../../specs/celebrations.md) (`status: approved`, F4,
`depends_on: [today-screen, weekly-review]`). As duas dependências estão entregues e arquivadas
(`docs/features/today-screen/`, `docs/features/weekly-review/`). Este plano parte do working tree, não do `main`: a
`quest-card-scenes`, a `today-visual` e a `quest-detail` estão no disco sem commit, com o `review` em `in-progress`
(`docs/features/{quest-card-scenes,today-visual,quest-detail}/STATE.md`). Daqui o plano usa o `XpRise` e o
`XP_RISE_DURATION_MS` (700 ms), o `useCompletionFeedback` da Hoje, o `useQuestDetailActions` (Concluir na tela da quest
sobe o "+XP" e volta para a Hoje), a `Sheet` sobre `Modal`, o `useReducedMotion` de `src/ui/motion.ts`, o `SceneImage`
com ponto de foco e o padrão de guardar "já mostrado" em `settings` (`checkin_prompted_on`, `useCheckinPrompt.ts`).

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/design/` ou o padrão do repo e, na ambiguidade
real, o menor raio de impacto. A numeração continua a da `quest-detail`: regras a partir de R218, decisões a partir de
D328, perguntas a partir de Q113, pendências a partir de P17. Os critérios do `/test` (T1 em diante) valem só neste
plano.

Esta spec define o padrão de celebração em tela cheia que a `milestones` vai repetir (marco de streak, troca de fase,
Dia 66) e cria a faixa de nível no motor que a `insight-profile-polish` usa no Perfil. Nada da `milestones`, da
`insight-profile-polish`, da `review-polish`, da `onboarding-polish` ou da `settings-polish` entra aqui; a §10.9 diz o
que cada uma pode reaproveitar.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Concluir a última quest do dia abre "Dia completo"; uma conclusão que cruza um nível abre "Subiu de
nível"; uma quest graduada na revisão abre "Hábito formado". As três são telas cheias com a cena ou um brilho no fundo,
o texto embaixo e um botão único, mostradas uma vez por evento.

**Objetivos (corte mínimo da spec):**

| Item da spec | Como entra |
|--------------|------------|
| Concluir a última quest do dia abre "Dia completo" com o XP do dia, o streak e a barra de nível | `useQuestActions.complete` calcula, depois de gravar, os eventos da conclusão pelo motor (`completionCelebrations`, R220) e os põe numa fila (`src/state/celebrations.ts`). Um `CelebrationHost` montado em `app/_layout.tsx` mostra a fila num `Modal` de tela cheia, depois do "+XP" (D331). O resumo do dia vem de `dayCompleteSummary` (R223). |
| Se a conclusão cruzou um nível, "Dia completo" leva a "Subiu de nível" com rosto, nível novo, atributos atuais e barra até o próximo | O motor devolve `[day_complete, level_up]` nessa ordem (R221). O botão do "Dia completo" vira "Ver o nível N" quando o próximo da fila é o nível. Atributos de `currentAttributes`, barra de `levelProgress`. |
| Quando o nível novo abre uma faixa (5, 9, 13), "Subiu de nível" mostra o retrato da faixa; sem a arte, o rosto de sempre | `levelTier` no motor (R218) e `opensTier` no evento (R219). O registro de arte ganha `tier_1` a `tier_4` em `null` (lote 13 ainda não gerado) e o rosto recortado da folha do personagem como reserva (D337). |
| Uma quest graduada na revisão abre "Hábito formado" com o bônus e a vaga aberta | `useSaveReview.confirm` calcula os eventos da revisão confirmada (`reviewCelebrations`, R222) e põe na fila antes de voltar para a Hoje. |
| Cada celebração aparece uma vez por evento; voltar ao app depois não repete | O evento nasce da ação (transição antes → depois, calculada do histórico gravado), nunca da leitura ao abrir. Duas chaves em `settings` impedem a repetição depois de desfazer e refazer (D330, Q113). |
| Com "reduzir movimento", as telas aparecem sem animação | `Modal` sem fade, brilho parado, sem entrada em escala; a fila abre na hora, como o `useCompletionFeedback` já faz com o "+XP" (D334). |

Telas da spec atendidas: `DayComplete`, `LevelUp` e `Graduation`.

**Fora de escopo:**

- Marcos de streak, troca de fase e Dia 66 (`StreakMilestone`, `PhaseChange`, `CycleEnd`): `milestones`. O tipo do
  evento e a fila aceitam tipos novos sem mudar o host (§10.9).
- Som e vibração (Fora do corte da spec).
- Botão secundário "Fechar a semana N" do `DayComplete.dc.html`: a revisão só fica pendente depois que a semana fecha,
  e esse fluxo é da `review-polish` (D343).
- Faíscas caindo do `LevelUp.dc.html` (`.spark`): fica o brilho, os raios girando e a entrada do rosto e do selo
  (D339, Q118).
- Destaque laranja em um atributo (a borda do DIS no artboard): não há regra que diga qual atributo destacar (D340).
- Gerar a arte das faixas (lote 13): pendência que já existe em `docs/PENDING.md` ("Gerar as artes extras").
- Avatar no Perfil e barra de nível no Perfil: `insight-profile-polish`.
- Tirar a linha `today.fullDay` da aba Feitas (`app/(tabs)/today.tsx:209-213`): a spec não pede; ela continua.

**Corte mínimo.** É o da spec. No dia seguinte você conclui a última quest, vê "Dia completo" com o XP do dia e o
streak, e no dia em que passar de nível vê a tela do nível.

**Camadas impactadas:** `engine` (faixa, eventos de celebração, resumo do dia), `data` (duas chaves de `settings`),
`assets` (cena de celebração e folha do personagem no app), `ui`, `app`/`features`/`state`, `i18n` e os docs
`docs/SCREENS.md`, `AGENTS.md`, `assets/README.md` e `docs/PENDING.md`. Sem `health`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `Modal`, `Animated`, `Image` (React Native), `react-native-svg`
15.16.0 e `zustand` 5.1.0 já estão no `package.json`.

**Dependências entre features.** `today-screen` e `weekly-review` entregues. Do working tree:
`useQuestActions` (`src/features/today/useQuestActions.ts:42`), `useCompletionFeedback`
(`src/features/today/useCompletionFeedback.ts:26`), `useQuestDetailActions`
(`src/features/quest/useQuestDetailActions.ts:23`), `useSaveReview` (`src/features/review/useSaveReview.ts:19`),
`levelForXp`/`levelProgress` (`src/engine/xp/level.ts:8`, `:22`), `dayBonusXp` (`src/engine/xp/xp.ts:51`),
`overallStreak` (`src/engine/xp/streaks.ts:17`), `currentAttributes` (`src/engine/xp/attributes.ts:26`),
`SceneImage` (`src/ui/components/Scene.tsx:53`), `StatTile`, `ProgressBar`, `Button`, `TrophyIcon`
(`src/ui/icons/TodayIcons.tsx:12`), `FlameIcon` (`src/ui/icons/QuestIcons.tsx:13`).

**Muda regra do motor?** Não muda XP, nível, streak nem graduação. Entram a faixa de nível (que o `PRODUCT-SPEC.md` já
define e o motor ainda não tinha) e as regras de quando cada celebração aparece. Duas dessas regras não têm origem
escrita e entram como provisórias: dia completo só para hoje (R220, Q114) e nível também depois da revisão (R222,
Q115).

### 1.1 Fontes lidas

- `specs/celebrations.md` (inteira, com a pergunta em aberto), `specs/milestones.md`,
  `specs/insight-profile-polish.md`, `specs/review-polish.md` e `specs/illustrations.md` (para não pisar nos cortes).
- `docs/PRODUCT-SPEC.md` § XP, atributos e níveis (linhas 302-337: tabela de XP, fórmula `40·n²`, faixas de nível 1,
  5, 9 e 13 com 1.000, 3.240 e 6.760 XP, streak geral) e § Progressão semanal e adaptação (linhas 251-288: graduação,
  vaga aberta, fases).
- `docs/KNOWLEDGE-BASE.md`: KB-5 (graduação pela nota, ≥ 8 por 2 semanas e ≥ 80%) e KB-11 (recompensa ajuda a criar o
  hábito).
- `docs/SCREENS.md`: inventário (`DayComplete`, `LevelUp`, `Graduation`, "a criar (modal)"), fluxos "Dia a dia" e
  "Fim de semana", § Marcos (ordem: dia completo, nível, streak, fase) e § Padrões de tela ("Celebração").
- `docs/design/README.md` (ordem de autoridade, cores, animação com "reduzir movimento") e os artboards
  `DayComplete.dc.html`, `LevelUp.dc.html` e `Graduation.dc.html`. Imagens `docs/design/scenes/celebration.webp`
  (757 × 502, 40.824 B) e `character-sheet.webp` (1024 × 1024, 78.940 B), abertas e vistas.
- `docs/design/art-prompts.md` (lote 8: `celebration` é o fundo das telas de celebração; lote 13: `tier_1` a `tier_4`)
  e `assets/README.md` ("o avatar fica fora do app").
- `AGENTS.md` § Motor, § Dados, § Telas, § Design system, § i18n, § Módulos nativos, § Testes.
- `docs/features/{quest-card-scenes,today-visual,quest-detail}/analyze/plan.md` (§10.9 de cada uma: a `quest-detail`
  prevê a `celebrations` depois do `leave` do Concluir) e os `develop/handoff.md` e `review/review.md`.
- Código: `app/_layout.tsx`, `app/(tabs)/today.tsx`, `app/review/result.tsx`, `src/features/today/*`,
  `src/features/quest/useQuestDetailActions.ts`, `src/features/review/{useSaveReview,useReviewResult,ReviewResultCard}.ts(x)`,
  `src/features/illustrations/scenes.ts` e o teste, `src/features/insight/useInsight.ts`,
  `src/features/profile/useProfileOverview.ts`, `src/state/review.ts`, `src/data/repositories/{Settings,Xp}Repository.ts`,
  `src/data/repositories/BackupRepository.ts`, `src/data/backup/schema.ts:42`, `src/data/migrations/0004_progress.ts`,
  `src/engine/xp/*`, `src/engine/progression/{day,review,cards,weeks}.ts`, `src/engine/constants.ts`,
  `src/engine/types.ts`, `src/ui/components/{Sheet,Scene,StatTile,ProgressBar,Button,HeroScreen,XpRise}.tsx`,
  `src/ui/{motion,sceneFrame,tokens}.ts`, `src/i18n/pt-BR.ts`.

Referências não lidas: nenhuma. A spec não cita prints do app de referência.

**Direção visual.** Os três artboards definem a direção e o `docs/design/README.md` manda segui-los, então não houve
rodada de `brainstorming`. Os desvios estão nas decisões.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D328 | A celebração é um evento produzido pela ação que grava XP (concluir ou confirmar a revisão), comparando o estado antes e depois da gravação. Abrir o app, focar a Hoje ou recarregar nunca produz evento | Detectar ao carregar a Hoje (`board.fullDay` e nível do cabeçalho) | A spec pede "voltar ao app depois não repete". Detectar na leitura obrigaria a guardar cada dia e cada nível já vistos e mostraria telas atrasadas depois de importar um backup. A ação já tem os dados antes e depois dentro da trava de gravação (`useQuestActions.ts:38-41`). |
| D329 | O motor decide quais eventos existem e já devolve os dados que cada tela mostra (`completionCelebrations`, `reviewCelebrations`, `dayCompleteSummary`). O hook só lê o banco e entrega | Tela que carrega os próprios dados quando abre | Regra de ouro 1 e `AGENTS.md` § Telas. Com o evento completo, a tela não tem estado de carregando nem de erro, e o motor testa os números com fixture. Custa 3 leituras a mais dentro da trava (total de XP antes e depois, extrato do programa, perfil). |
| D330 | "Já mostrado" fica em duas chaves de `settings`, sem migration: `day_complete_shown_on` (o dia, `YYYY-MM-DD`) e `level_up_shown` (o maior nível celebrado, inteiro em texto). As chaves são gravadas quando o evento nasce, não quando a tela fecha. Não entram no backup | Derivar só do histórico, como a spec recomenda; tabela nova `celebrations` | A transição sai do histórico (D328), como a spec recomenda, mas o histórico sozinho não segura desfazer e refazer: o XP volta e o bônus volta, e a tela apareceria de novo, contra o risco descrito na spec ("a tela já mostrada não volta"). O XP desfeito some do `xp_ledger`, então o maior nível já alcançado não fica gravado em lugar nenhum. Chave em `settings` é o padrão da `today-visual` (`checkin_prompted_on`) e não pede migration. Gravar no nascimento evita evento duplicado na fila. Pergunta Q113. |
| D331 | Uma fila em Zustand (`src/state/celebrations.ts`) e um `CelebrationHost` em `app/_layout.tsx`, que mostra o primeiro da fila num `Modal` de tela cheia. O botão único tira o primeiro; o seguinte aparece em seguida | Rotas `app/celebrate/*` com `presentation: "fullScreenModal"`; `Modal` dentro da Hoje | O evento nasce em três lugares (card da Hoje, tela da quest, revisão) e a tela da quest e a revisão navegam para a Hoje logo depois. Rotas pediriam `router.push` sincronizado com essas navegações. A fila no layout raiz independe de onde a ação aconteceu e já aceita os marcos da `milestones`. A `Sheet` já usa `Modal` no navegador e no iPhone (`Sheet.tsx:90`). `app/_layout.tsx` está no `contends_on` da spec. |
| D332 | A Hoje e a tela da quest não mudam. O evento da conclusão entra pela `useQuestActions`, que as duas usam; o da revisão, pela `useSaveReview` | Ligar a celebração no `useCompletionFeedback` e no `useQuestDetailActions` | Um ponto só para todos os caminhos de conclusão: check do card, "Fazer a versão mínima" da folha de pular, aviso de resgate e Concluir da tela da quest. `app/(tabs)/today.tsx` fica fora do diff, apesar de estar no `contends_on` da spec. |
| D333 | A fila guarda, por evento, o instante a partir do qual ele pode aparecer. A conclusão enfileira para depois de `XP_RISE_DURATION_MS`; com "reduzir movimento", na hora. A revisão enfileira na hora | Abrir a celebração assim que a gravação termina | O "+XP" sobe por 700 ms antes de a quest ir para Feitas (`useCompletionFeedback.ts:56-59`) e antes de a tela da quest voltar (`useQuestDetailActions.ts:44-48`). Abrir antes cobriria a confirmação que as duas features acabaram de entregar. |
| D334 | "Reduzir movimento" (`useReducedMotion`): `Modal` com `animationType="none"`, brilho e raios parados, rosto, selo e medalha já no tamanho final. Sem ele: `animationType="fade"`, raios girando em 30 s, rosto e selo entrando em escala (0,4 → 1) e medalha entrando com giro de −20° | Desligar só os raios | Corte mínimo da spec e o `@media (prefers-reduced-motion)` dos artboards, que desliga `.rays`, `.face`, `.badge` e a medalha. |
| D335 | Uma falha depois de a conclusão ou a revisão já estarem gravadas (ler o total, ler as chaves, gravar a chave) não vira erro na tela: a celebração simplesmente não aparece | Mostrar `errors.<CODE>` | A gravação deu certo e o resultado já aparece na Hoje. Um erro ali faria a pessoa achar que a conclusão falhou. O `useCheckinPrompt` trata a falha de `settings` do mesmo jeito (`useCheckinPrompt.ts:55-57`, `:73`). |
| D336 | "Dia completo" usa a cena `celebration` de tela inteira, recortada pelo foco `{ x: 0.5, y: 0.3 }`, com véu de baixo para cima (fundo cheio até 38%, 55% de opacidade em 62%, 15% no topo). "Hábito formado" usa a cena da quest graduada com o véu do artboard (fundo cheio até 45%, 35% em 75%, 10% no topo) e o foco dela (`questSceneFocus`). "Subiu de nível" usa só o brilho | Cena da última quest concluída no "Dia completo", como o artboard (`morning_sunlight`) | `docs/design/art-prompts.md` (lote 8): `celebration` é "a cena de fundo das telas de celebração"; a `milestones` diz que o protótipo reaproveita cenas de quest só porque ela ainda não existia. Na "Hábito formado", a cena é da própria quest, como no artboard. Sem imagem ou com falha de carga, fica o fundo escuro com o mesmo véu. Pergunta Q116. |
| D337 | A cena `celebration` e a folha do personagem entram no app em `assets/illustrations/extras/` (`celebration.webp`, `character_sheet.webp`), com um registro `EXTRA_ART` em `src/features/illustrations/scenes.ts` que já prevê `tier_1` a `tier_4` em `null`. O retrato do nível é a arte da faixa do nível quando existir; sem ela, o rosto sorrindo da folha, recortado como no artboard (`background: -634px -602px / 860px` num círculo de 220: x 0,737, y 0,70, lado 0,256) | Copiar para `assets/illustrations/reference/` como a `insight-profile-polish` previa; recortar o rosto num arquivo à parte | `reference/` guarda o avatar que fica fora do app (`assets/README.md`). Uma pasta com registro deixa o teste de `scenes.test.ts` conferir nome, peso e ligação, como faz com `quests/` e `onboarding/`. Recortar em código deixa o Perfil usar outro recorte da mesma folha. A `milestones` põe as cenas de fase e as medalhas na mesma pasta. O `assets/README.md` muda junto (a folha passa a entrar no app). |
| D338 | Componente `CelebrationScreen` em `src/ui`: fundo atrás de tudo, área do herói (rosto, selo, medalha) que ocupa o espaço livre acima do texto e recebe o tamanho disponível, bloco de texto colado embaixo (rótulo em mono, título, corpo, conteúdo), botão único, alinhamento à esquerda ("Dia completo") ou centralizado (nível e hábito). Tudo dentro de um `ScrollView` que só rola quando o texto não cabe | Três telas montadas à mão | É o padrão "Celebração" do `docs/SCREENS.md` § Padrões, que a `milestones` repete. No iPhone SE (667 pt), o rosto de 220 pt do `LevelUp` cobriria o texto; com a área do herói medida, o rosto encolhe até caber. |
| D339 | Brilho do nível (`CelebrationGlow`, `src/ui`): gradiente radial laranja (40%) para dourado (12%) em SVG, 24 raios dourados a 10% com o mesmo desbotamento radial, girando uma volta a cada 30 s. Sem as faíscas | Faíscas animadas como no artboard | Brilho, raios e a entrada do rosto já dão o momento. As 9 faíscas seriam 9 animações em laço só nesta tela; ficam como pergunta (Q118). `react-native-svg` não tem gradiente cônico, então cada raio é um setor de 6° com o gradiente radial em `userSpaceOnUse`, sem `Mask`. |
| D340 | Atributos do nível numa linha de 5 tiles com a sigla do idioma (pt-BR FOR, FOC, DIS, SAB, CON; en STR, FOC, DIS, WIS, CON) e o valor atual; `accessibilityLabel` com o nome inteiro. Sem destaque em um atributo | Nome inteiro ("Disciplina") no tile; destacar um atributo | 5 tiles no iPhone SE têm 63 pt; "Disciplina" ou "Confidence" em mono 11 não cabem. Não há regra para escolher o atributo destacado do artboard. |
| D341 | Títulos em `typography.display` (Unbounded 36/40), nome da quest graduada também; corpo em `body`, rótulos em `label` | 40/44 e 30/36 como nos artboards | Não há token de 40 nem de 30. Nomes como "Treino de força (academia)" quebram em três linhas com 40 pt. A diferença é de 4 pt. Pergunta Q119. |
| D342 | Botão único: "Dia completo" → "Ver o nível N" quando o próximo da fila é o nível do mesmo evento, senão "Continuar"; "Subiu de nível" e "Hábito formado" → "Continuar". `Button` ganha a variante `gold` para o "Hábito formado" (artboard `.btn.gold`). O botão de voltar do Android, o Esc do navegador e o gesto de escape do VoiceOver fazem o mesmo que o botão | Botão de fechar no canto | `docs/SCREENS.md`: "um único botão de saída". |
| D343 | Sem o link "Fechar a semana N" do `DayComplete.dc.html` | Mostrar quando houver revisão pendente | No dia da última quest da semana a revisão ainda não está pendente (ela abre no dia seguinte, `pendingReview`). O caminho da revisão é da `review-polish`. |
| D344 | "Vaga aberta" na "Hábito formado" diz só o que o motor fez: com a sugestão aceita na revisão, o nome da quest e "Começa na semana N"; sem sugestão aceita, "Livre" e "Nenhuma quest nova entra agora." Com duas graduações na mesma revisão, a sugestão vai para a primeira | "Uma quest nova pode entrar a partir do Dia 22", como o artboard | O motor só sugere na própria revisão e só na fase de construção (`review.ts:155-159`). Uma graduação na fundação não abre sugestão depois. O texto do artboard prometeria algo que o app não faz (Q117). |
| D345 | Corpo da "Hábito formado" com os números das constantes: "Nota {{min}} ou mais de automático por {{weeks}} semanas e pelo menos {{rate}}% de conclusão. Agora ele fica em Hábitos formados." | "100% de conclusão" e "marcação diária opcional", como o artboard | A regra é ≥ 80% (`ADVANCE_MIN_RATE`, KB-5). A marcação diária de hábito formado não existe no app. |
| D346 | A linha `today.fullDay` na aba Feitas e a linha `review.result.graduated` no resultado da revisão continuam | Tirar as duas | A spec não pede. Elas continuam úteis depois que a celebração fecha. |
| D347 | `docs/SCREENS.md` (as três telas com "modal sobre qualquer tela, pela fila"; `QuestDetail` sai para `DayComplete`; fluxo do nível depois da revisão), `AGENTS.md` § Design system (`CelebrationScreen`, `CelebrationGlow`, `CroppedImage`, `PopIn`, `LevelBar`, `ProgressBar` dourada, `StatTile` com ícone, `Button` dourado) e `assets/README.md` (pasta `extras/`) mudam junto | Deixar para depois | `AGENTS.md` § Telas: tela nova atualiza o `SCREENS.md` no mesmo commit. |

### 3. Dados (SQLite)

**Tabela e colunas.** Nenhuma tabela, nenhuma coluna, nenhuma migration. Duas chaves novas na tabela `settings` que já
existe (`0001_init.ts`), pelo `SettingsRepository`:

| Chave (`SETTINGS_KEYS`) | Valor | Ausente | Alternativas de nome |
|-------------------------|-------|---------|----------------------|
| `dayCompleteShownOn` → `day_complete_shown_on` | dia local `YYYY-MM-DD` do último "Dia completo" mostrado | nenhum dia mostrado | `celebrated_full_day_on`, `full_day_celebrated_on` |
| `levelUpShown` → `level_up_shown` | maior nível já celebrado, inteiro em texto (`"8"`) | usa o nível de antes da ação (R219) | `celebrated_level`, `max_level_shown` |

Valor que não passa na leitura (texto que não é dia ou inteiro positivo) vale como ausente. A leitura e a conversão
ficam em `src/features/celebrations/marks.ts`, com as funções puras `parseShownDay` e `parseShownLevel` testadas.

**Dados existentes.** O programa em andamento não muda: XP, streak, nível e Dia N são lidos como estão. Num aparelho
que já está no nível 7, a primeira conclusão depois da atualização não celebra os níveis 2 a 7, porque a chave ausente
vale o nível de antes da ação (R219).

**Export (F7).** O formato não muda e `schemaVersion` fica igual: o backup leva só `language` e `anchor_times`
(`BACKUP_SETTINGS_KEYS`, `src/data/backup/schema.ts:42`). O import apaga as outras chaves de `settings`
(`BackupRepository.ts:81`) e apagar tudo também (`:104`), então depois deles as duas chaves voltam a ausente. Teste novo
no `BackupRepository.test.ts`, no molde do que a `today-visual` fez para `checkin_prompted_on`.

**Ajuste de algo que já existe.** Cada campo das telas e a origem real:

| Campo | Origem |
|-------|--------|
| XP do dia (total, das quests, de bônus) | `xp_ledger` do programa no dia (`XpRepository.listByProgram`, `XpRepository.ts:18`), somado no motor (R223) |
| Streak | `overallStreak` sobre `completions` (`streaks.ts:17`) |
| Nível, XP total, XP do próximo nível | `XpRepository.total()` (`XpRepository.ts:11`) e `levelProgress`/`xpForLevel` (`level.ts`) |
| Quests do dia | `scheduledOn` (`day.ts:58`) |
| Dia N de 66 | `programDayNumber` (`weeks.ts:14`) e `PROGRAM_DAYS` |
| Atributos atuais | `currentAttributes(day1, completions)` (`attributes.ts:26`); `day1` de `ProfileRepository.getLatest()` (`useInsight.ts:47`) |
| Faixa e retrato | `levelTier` (novo) e `EXTRA_ART` (novo) |
| Quest graduada, bônus, vaga | resultado aplicado da revisão (`applyReviewChoices`, `review.ts:301`): `quests[].outcome === "graduate"`, `xp[]` de `graduation`, `addedQuests[]` com `origin === "suggestion"`, `nextWeek.weekNumber` |

Nenhum campo vem do Health.

### 4. Contrato: tipos do motor

Os tipos novos ficam nos módulos do motor que os produzem, como `ProgramSummary` em `xp/summary.ts` e `LevelProgress`
em `xp/level.ts`. `types.ts` não muda. Código completo na §10.1.

- `LevelTier = 1 | 2 | 3 | 4` e `levelTier(level)` em `xp/level.ts`.
- `CelebrationMarks`, `DayCompleteSummary`, `LevelUpCelebration`, `GraduationSlot`, `CelebrationEvent`,
  `CompletionCelebrationInput`, `ReviewCelebrationInput` em `xp/celebrations.ts`.
- Funções públicas: `levelTier`, `isFullDay` (extraída de `dayBonusXp`), `dayCompleteSummary`, `completionCelebrations`,
  `reviewCelebrations`, `markCelebrations`. Exportadas por `src/engine/xp/index.ts`.
- `EngineError` novo: nenhum. As entradas inválidas usam o que existe (`validateProgramState`, `validateLocalDate`,
  `INVALID_PROGRESS_INPUT`).
- Quebra quem usa? Não. `dayBonusXp` mantém assinatura e comportamento; só passa a chamar `isFullDay`. `QuestSaved`
  (`useQuestActions.ts:16`) não muda.

### 5. Motor: regras

| Regra | O que diz | Origem | Constante | Teste (`src/engine/__tests__/celebrations.test.ts`) |
|-------|-----------|--------|-----------|------------------------------------------------------|
| R218 | Faixa de nível: 1 nos níveis 1 a 4, 2 de 5 a 8, 3 de 9 a 12, 4 do 13 em diante; abaixo de 1 vale 1 | `PRODUCT-SPEC.md` § XP, atributos e níveis › Faixas de nível | `LEVEL_TIER_START_LEVELS = [1, 5, 9, 13]` (nova) | bloco "faixa de nível (R218)": 1→1, 4→1, 5→2, 8→2, 9→3, 12→3, 13→4, 15→4, 40→4; `xpForLevel(5) = 1000`, `xpForLevel(9) = 3240`, `xpForLevel(13) = 6760`, os números do PRODUCT-SPEC |
| R219 | "Subiu de nível" aparece quando o nível depois da ação passa do maior entre o nível antes da ação e o nível já celebrado (`level_up_shown`; ausente não conta). Mostra só o nível final; `opensTier` quando a faixa do nível final passa da faixa dessa base | spec (corte mínimo e sinal de pronto); `docs/SCREENS.md` § Marcos ("primeira conclusão que cruza o XP de um nível"); `PRODUCT-SPEC.md` § Faixas ("quando um nível abre uma faixa nova, a tela mostra o visual novo") | `LEVEL_TIER_START_LEVELS` | bloco "subiu de nível (R219)": 2.540 → 2.565 XP com nada celebrado dá nível 8, faixa 2, `opensTier: false` (sinal de pronto da spec, 40 × 8² = 2.560); 2.565 → 2.590 não dá; 2.540 → 2.565 com `level: 8` celebrado não dá (desfazer e refazer); 990 → 1.025 dá nível 5 com `opensTier: true`; 150 → 650 (níveis 1 a 4) dá só o 4; chave ausente com nível 7 antes e 7 depois não dá; o evento traz `levelProgress` do total depois e os atributos atuais |
| R220 | "Dia completo" aparece quando a conclusão é de hoje, o dia não estava completo antes, fica completo depois (todas as quests agendadas feitas, a mesma condição do bônus de dia completo) e `day_complete_shown_on` não é esse dia. **Provisória** na parte "só hoje" | spec (corte mínimo); `PRODUCT-SPEC.md` § XP (tabela: "Dia completo (todas as quests do dia)"); "só hoje" sem origem (Q114) | nenhuma | bloco "dia completo (R220)": a última quest de hoje dá o evento; uma que não é a última não dá; a última de ontem não dá; com `dayCompleteOn` = hoje não dá; dia sem quest agendada não dá; uma quest flexível concluída fora da agenda num dia já completo não dá (já estava completo antes); a versão mínima no dia difícil dá (R120) |
| R221 | Ordem dos eventos de uma conclusão: dia completo, depois nível | `docs/SCREENS.md` § Marcos ("dia completo, nível, streak, fase") e fluxo `DayComplete -- cruzou um nível --> LevelUp` | nenhuma | bloco "ordem (R221)": a última quest que cruza o nível 8 devolve `["day_complete", "level_up"]` |
| R222 | Revisão confirmada: um "Hábito formado" por quest graduada, na ordem do resultado, com o XP de graduação dela; a sugestão aceita (quest com `origin: "suggestion"` em `addedQuests`) vai para a vaga da primeira graduação, com a semana em que começa; as outras ficam "open". Depois, "Subiu de nível" pela R219 com o total antes e depois da revisão. **Provisória** na parte do nível | spec (corte mínimo); `PRODUCT-SPEC.md` § Progressão (tabela da revisão: "Gradua… abre vaga para uma sugestão nova"); KB-5; nível depois da revisão sem origem (Q115) | `GRADUATION_XP` (existe) | bloco "revisão (R222)": uma graduação sem sugestão → `slot: { kind: "open" }` e `xp: 200`; com sugestão aceita → `{ kind: "filled", questId, weekNumber }`; duas graduações → só a primeira com a vaga; sem graduação e sem nível → `[]`; semana +100 e graduação +200 cruzando um nível → `["graduation", "level_up"]`; revisão que só cruza nível pelo bônus da semana → `["level_up"]` |
| R223 | Resumo do "Dia completo": Dia N, quantas quests agendadas no dia, XP do dia separado em das quests (`quest` + `start_bonus`) e de bônus (`full_day` + `streak_milestone`), streak geral contado até o dia, progresso do nível pelo total | `DayComplete.dc.html` ("XP de hoje: 200 das quests + 25 do dia", "Sequência", barra de nível); `PRODUCT-SPEC.md` § XP (tabela e streak geral) | `PROGRAM_DAYS` (existe) | bloco "resumo do dia (R223)": 4 quests com 35 XP e o dia completo dão `{ total: 165, quests: 140, bonus: 25 }`; entradas de outro dia e de `week`/`graduation` ficam fora; streak igual a `overallStreak` com `today` = o dia; `questCount` = agendadas |
| — | `markCelebrations` grava o dia do "Dia completo" e o maior nível dos eventos; sem evento, devolve as marcas como vieram | D330 | nenhuma | bloco "marcas": `[day_complete(d)]` → `dayCompleteOn: d`; `[level_up(8)]` com `level: 5` → 8; `[]` → igual |
| — | Determinismo e entrada inválida | regra de ouro 1 | — | mesma entrada, mesma saída; `date` inválida → `INVALID_PROGRESS_INPUT` com `field: "date"` |

As fixtures `life-reset-run-1/2` ainda não existem (`docs/PENDING.md`, "Transcrever as gravações 1 e 2"), então a
feature não as afeta. A tarefa que as criar pode conferir quando o primeiro dia completo celebraria.

Pureza: as funções recebem `date`, `today`, os totais de XP e as marcas por parâmetro. Nenhum `Date.now()`. Empate e
ordem: os eventos saem na ordem da R221 e da R222; as graduações na ordem de `result.quests`.

### 6. Saúde

N/A. A feature não lê nem grava no Apple Health. Quando a F9 concluir quests pelo Health, a conclusão automática pode
produzir eventos pelo mesmo `completionCelebrations`; fica para ela.

### 7. Telas

**Rotas.** Nenhuma rota nova. O `CelebrationHost` fica em `app/_layout.tsx`, depois do `Stack`, dentro do
`ThemeProvider`, só quando o boot terminou (D331).

**Hooks e módulos por caso de uso** (`src/features/celebrations/`):

- `celebrateCompletion(context)`: chamado por `useQuestActions.complete` depois de gravar. Lê o total depois, o extrato
  do programa, as marcas e (se houver nível) o perfil; chama `completionCelebrations`; grava as marcas novas; enfileira.
  Tudo num `try`/`catch` que engole a falha (D335).
- `celebrateReview(context)`: o mesmo para `useSaveReview.confirm`, com `reviewCelebrations`.
- `marks.ts`: `readMarks(db)`, `writeMarks(db, before, after, now)` (grava só a chave que mudou), `parseShownDay`,
  `parseShownLevel`.
- `useCelebrationText`: textos e números formatados de cada tela.
- `CelebrationHost`, `DayCompleteCelebration`, `LevelUpCelebration`, `GraduationCelebration`, `AttributeRow`.

**Estado.** `src/state/celebrations.ts` (Zustand): `queue: QueuedCelebration[]`, `enqueue(events, delayMs)`,
`dismiss()`. Não persiste: uma celebração na fila quando o iOS encerra o app se perde, e não volta (a marca já foi
gravada). É o custo de "uma vez por evento" (D330).

**Blocos de cada artboard e o componente que atende:**

`DayComplete.dc.html`, de cima para baixo:

| Bloco | Componente | Falta? |
|-------|------------|--------|
| Cena de fundo com véu de baixo para cima | `CelebrationBackdrop` (novo, em `Scene.tsx`) com `SceneImage` e o véu em SVG | véu novo (tokens `CELEBRATION_SCENE_VEIL`) |
| "DIA 14 DE 66" (mono, laranja) | `CelebrationScreen` (`eyebrow`, `eyebrowTone="accent"`) | novo |
| "Dia completo" | `CelebrationScreen` (`title`, `display`) | novo |
| "As 8 quests de hoje estão feitas." | `CelebrationScreen` (`body`) | novo |
| Tiles "XP de hoje" (+225, "200 das quests + 25 do dia") e "Sequência" (chama, 15, "dias seguidos") | `StatTile` com `tone="gold"` e `children`; `StatTile` com `icon` (prop nova) e `FlameIcon` | prop `icon` |
| Card do nível: anel dourado com o número, "NÍVEL 8 ALCANÇADO"/"2.575 XP", barra dourada, "Faltam 665 XP para o nível 9." | `Card` + `LevelBadge` (anel, em `LevelBar.tsx`) + `LevelBar` (novo) + `AppText small` | `LevelBar`, `ProgressBar tone="gold"` |
| "Ver o nível 8" / "Continuar" | `Button` | não |
| "Fechar a semana 2" | fora (D343) | — |

`LevelUp.dc.html`:

| Bloco | Componente | Falta? |
|-------|------------|--------|
| Brilho radial e raios girando | `CelebrationGlow` (novo) | novo |
| Faíscas | fora (D339) | — |
| Rosto em círculo de 220 com anel dourado e halo, entrando em escala | `PopIn` (novo) + `CroppedImage` (novo) com o retrato de `characterPortrait(tier)` | novos |
| Selo dourado de 72 com o nível, entrando 350 ms depois | `PopIn` + `LevelBadge` (`size="large"`) | novo |
| "SUBIU DE NÍVEL" (dourado), "Nível 8", frase | `CelebrationScreen` centralizado | novo |
| 5 tiles de atributo | `AttributeRow` (feature) | novo |
| "2.575 XP" / "NÍVEL 9 · 3.240" e barra dourada | `LevelBar` | novo |
| "Continuar" | `Button` | não |

`Graduation.dc.html`:

| Bloco | Componente | Falta? |
|-------|------------|--------|
| Cena da quest graduada com véu | `CelebrationBackdrop` com `veil="graduation"` | véu novo |
| Medalha dourada 96 × 96, raio 28, halo, troféu de 52, entrando com giro | `PopIn` (`variant="medal"`) + `CelebrationMedal` (novo, em `CelebrationScreen.tsx`) com `TrophyIcon` | novo |
| "HÁBITO FORMADO" (dourado), nome da quest, regra | `CelebrationScreen` centralizado | novo |
| Tiles "Bônus +200 XP" e "Vaga aberta" | `StatTile tone="gold"`; `StatTile` com `children` | não |
| "Continuar" dourado | `Button variant="gold"` | variante nova |

**Estados.** Sem carregando e sem erro na tela: o evento chega completo (D329). Imagem que não carrega → fundo escuro
com o mesmo véu (cena) ou o círculo em `surface` sem rosto (retrato). Toque repetido no botão: o `dismiss` tira o
primeiro da fila uma vez; o botão fica desabilitado até o próximo aparecer (o host troca a chave do conteúdo). Fila
vazia → `Modal` fechado.

**Teclado, área segura e telas pequenas.** Sem teclado. O conteúdo respeita `insets.bottom + space[8]` embaixo e
`insets.top` em cima (o fundo passa por trás da barra de status). No iPhone SE (375 × 667) o herói encolhe para caber
(D338) e o bloco de texto rola se a fonte do sistema estiver grande.

**Acessibilidade.** `Modal` com `accessibilityViewIsModal` e `accessibilityLabel` (`celebrate.<tipo>.a11y`). Título com
`accessibilityRole="header"`. Fundo, brilho, rosto, selo e medalha escondidos (`hiddenFromAccessibility`). Barra de
nível com `accessibilityRole="progressbar"` e rótulo com os números. Tiles de atributo com o nome inteiro. Botão com
44 pt ou mais. `onRequestClose` e `onAccessibilityEscape` chamam o mesmo `dismiss`.

### 8. i18n

Namespace `celebrate.*` nos dois idiomas, mesma estrutura. pt-BR é a referência; en é tradução fiel. Árvore completa
na §10.7. Nenhum `errors.<CODE>` novo. Plurais com `_one`/`_other` em `day.body` e `day.streakUnit`. Números com
`{{x, number}}`, como `today.header.totalXp`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/celebrations.test.ts` (novo) | R218 a R223, marcas, determinismo, entrada inválida. Usa os construtores de programa de `dayEdit.test.ts`/`xp.test.ts` (copiar o padrão do arquivo, sem exportar helper novo). |
| Motor | `src/engine/__tests__/xp.test.ts` (existente) | continua verde depois de `isFullDay` sair de `dayBonusXp`; um caso novo: `isFullDay` igual à presença de `full_day` em `dayBonusXp` em três dias (completo, um pulado, sem quest) |
| Dados | `src/data/__tests__/SettingsRepository.test.ts` | ida e volta das duas chaves |
| Dados | `src/data/__tests__/BackupRepository.test.ts` | as duas chaves não entram no export; o import as apaga |
| Feature | `src/features/celebrations/__tests__/marks.test.ts` (novo) | `parseShownDay` e `parseShownLevel`: válido, `null`, texto torto, `"0"`, `"-3"`, `"8.5"` |
| Feature | `src/features/illustrations/__tests__/scenes.test.ts` | pasta `extras` no `FOLDERS` com `EXTRA_ART` e `MAX_EXTRA_ART_BYTES`; o registro tem `celebration`, `character_sheet`, `tier_1` a `tier_4`; foco da celebração e recorte do rosto entre 0 e 1 |
| i18n | `src/i18n/__tests__/parity.test.ts` | paridade das chaves `celebrate.*` |

Telas não têm teste unitário na v1; viram a passada da §10 e o roteiro da P17.

### 10. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`. Como produzir os estados: questionário até a Hoje do Dia 1
(como nas features anteriores); relógio do navegador deslocado para outros dias; XP ajustado com uma linha fictícia no
`xp_ledger` do banco do navegador (`kind = 'week'`, `amount` escolhido, `date` = um dia passado do programa, sem
`completion_id`), que soma no total sem mexer no dia de hoje; `day_complete_shown_on` e `level_up_shown` apagados ou
gravados no `settings` para repetir um caso; "reduzir movimento" pela emulação de `prefers-reduced-motion: reduce`.

- **T1. Dia completo pelo card.** Concluir todas as quests de hoje menos uma; concluir a última pelo check. O "+XP"
  sobe, a quest vai para Feitas e, logo depois, "Dia completo" cobre a tela: "Dia N de 66", quantas quests, XP do dia
  igual à soma do extrato do dia (quests + bônus de 25), sequência igual ao selo da Hoje, nível e barra iguais ao
  cabeçalho, "Faltam N XP". "Continuar" volta para a Hoje.
- **T2. Uma vez por evento.** Depois do T1: recarregar a página e trocar de aba, nada abre. Desfazer a última quest: o
  XP do cabeçalho cai pelo XP da quest mais 25 e a linha "Dia completo: +25 XP" some de Feitas. Concluir de novo: o
  "+XP" sobe, o XP volta, e "Dia completo" não abre.
- **T3. Subiu de nível sozinho.** Com o total em 2.525 XP (linha fictícia), concluir uma quest de 35 XP que não é a
  última: "Subiu de nível", "Nível 8", rosto sorrindo da folha em círculo, 5 atributos com a sigla, barra "2.560 XP" /
  "Nível 9 · 3.240". Com 25 XP de quest (21 conclusões anteriores), partir de 2.540, o sinal de pronto da spec.
- **T4. Dia completo e nível juntos.** Com o total a menos de uma quest do próximo nível, concluir a última quest:
  "Dia completo" com "Nível N alcançado" e o botão "Ver o nível N"; ele abre "Subiu de nível"; "Continuar" volta para a
  Hoje.
- **T5. Faixa nova.** Com o total em 990, concluir uma quest de 35: "Nível 5" com a frase da faixa nova e o rosto da
  folha (a arte da faixa ainda não existe).
- **T6. Tela da quest.** Abrir a última quest de hoje pelo card e tocar em Concluir: o "+XP" sobe, a tela volta para a
  Hoje e "Dia completo" abre por cima.
- **T7. Ontem.** Concluir a última quest de ontem: o bônus entra no XP de ontem e nenhuma celebração de dia abre
  (R220, Q114). Se cruzar um nível, "Subiu de nível" abre.
- **T8. Hábito formado.** Programa com uma quest que tenha nota de automático ≥ 8 em duas revisões seguidas e ≥ 80% nas
  duas semanas (relógio deslocado, duas revisões confirmadas). Confirmar a segunda: volta para a Hoje e "Hábito formado"
  abre com a cena da quest, a medalha, o nome, a regra com 8, 2 e 80%, "+200 XP" e a vaga ("Livre" ou a sugestão
  aceita com a semana). Se a revisão cruzou um nível, "Subiu de nível" vem em seguida.
- **T9. Reduzir movimento.** Com a emulação ligada, repetir T1 e T3: a tela abre logo depois da gravação, sem fade, sem
  raios girando e com o rosto já no tamanho final.
- **T10. Saídas.** Esc no navegador fecha a celebração como o botão e, com dois na fila, mostra o próximo. Toque
  repetido rápido no "Continuar" não pula o segundo da fila.
- **T11. Telas pequenas e idiomas.** Em 375 × 667, "Subiu de nível" não sobrepõe rosto e texto; o nome longo da quest
  graduada quebra sem cortar; `scrollWidth` igual à janela. Os quatro textos em en sem chave crua.
- **T12. Sem imagem.** Bloquear `celebration.webp` (ou `character_sheet.webp`) na sessão: fundo escuro com o véu e
  círculo liso, texto legível.

🔒 Só no iPhone (roteiro da P17, nunca vira ✅): `Modal` em tela cheia por cima da barra de status e do recorte; fade e
raios no driver nativo; "Reduzir movimento" do iOS; VoiceOver lendo o título primeiro e o gesto de escape; celebração
abrindo enquanto a tela da quest volta para a Hoje; duas `Modal` ao mesmo tempo (folha aberta quando a celebração
chega).

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

`src/engine/constants.ts`, depois de `LEVEL_MIN`:

```ts
/** First level of each look of the character: tiers 1 to 4. */
export const LEVEL_TIER_START_LEVELS = [1, 5, 9, 13] as const;
```

`src/engine/xp/level.ts`:

```ts
export type LevelTier = 1 | 2 | 3 | 4;

export function levelTier(level: number): LevelTier {
  const opened = LEVEL_TIER_START_LEVELS.filter((start) => start <= level).length;
  return Math.max(1, opened) as LevelTier;
}
```

`src/engine/xp/xp.ts`, extraindo a condição de `dayBonusXp` (comportamento igual):

```diff
+export interface FullDayInput extends ProgramState {
+  completions: readonly CompletionRecord[];
+  date: LocalDate;
+}
+
+/** Every quest scheduled on the day is done; a day with nothing scheduled is never full. */
+export function isFullDay(input: FullDayInput): boolean {
+  const scheduled = scheduledOn(input, input.date);
+  return scheduled.length > 0 && scheduled.every(({ item }) => isDoneOn(input.completions, item.questId, input.date));
+}
+
 export function dayBonusXp(input: DayBonusInput): XpEntry[] {
   validateProgramState(input);
   validateLocalDate(input.date);
   const entries: XpEntry[] = [];
-  const scheduled = scheduledOn(input, input.date);
-  const fullDay =
-    scheduled.length > 0 &&
-    scheduled.every(({ item }) => isDoneOn(input.completions, item.questId, input.date));
-  if (fullDay) entries.push(entry("full_day", FULL_DAY_XP, input.date));
+  if (isFullDay(input)) entries.push(entry("full_day", FULL_DAY_XP, input.date));
```

`src/engine/xp/celebrations.ts` (novo):

```ts
export interface CelebrationMarks {
  /** Day of the last "day complete" shown. */
  dayCompleteOn: LocalDate | null;
  /** Highest level already celebrated. */
  level: number | null;
}

export interface DayCompleteSummary {
  date: LocalDate;
  dayNumber: number;
  totalDays: number;
  /** Quests scheduled on the day, all done. */
  questCount: number;
  xp: { total: number; quests: number; bonus: number };
  /** Overall streak counted up to the day. */
  streak: number;
  level: LevelProgress;
}

export interface LevelUpCelebration {
  level: number;
  tier: LevelTier;
  /** The level opened a tier the person had not reached before this action. */
  opensTier: boolean;
  progress: LevelProgress;
  attributes: AttributeScores;
}

export type GraduationSlot = { kind: "filled"; questId: QuestId; weekNumber: number } | { kind: "open" };

export type CelebrationEvent =
  | { kind: "day_complete"; summary: DayCompleteSummary }
  | ({ kind: "level_up" } & LevelUpCelebration)
  | { kind: "graduation"; questId: QuestId; xp: number; slot: GraduationSlot };

interface LevelInput {
  totalXpBefore: number;
  totalXpAfter: number;
  marks: CelebrationMarks;
  day1: AttributeScores;
  /** Completions of the program after the action. */
  completions: readonly CompletionRecord[];
}

export interface CompletionCelebrationInput extends ProgramState, LevelInput {
  date: LocalDate;
  today: LocalDate;
  completionsBefore: readonly CompletionRecord[];
  /** XP ledger of the program after the action. */
  xpEntries: readonly Pick<XpEntry, "kind" | "amount" | "date">[];
}

export interface ReviewCelebrationInput extends LevelInput {
  /** Review result with the person's choices applied. */
  applied: WeekReviewResult;
}

export function dayCompleteSummary(
  input: ProgramState & {
    date: LocalDate;
    completions: readonly CompletionRecord[];
    xpEntries: readonly Pick<XpEntry, "kind" | "amount" | "date">[];
    totalXp: number;
  },
): DayCompleteSummary;

export function completionCelebrations(input: CompletionCelebrationInput): CelebrationEvent[];
export function reviewCelebrations(input: ReviewCelebrationInput): CelebrationEvent[];
export function markCelebrations(marks: CelebrationMarks, events: readonly CelebrationEvent[]): CelebrationMarks;
```

Esboço das regras:

```ts
const QUEST_XP_KINDS: readonly XpKind[] = ["quest", "start_bonus"];
const DAY_BONUS_XP_KINDS: readonly XpKind[] = ["full_day", "streak_milestone"];

function levelUp(input: LevelInput): LevelUpCelebration | null {
  const base = Math.max(levelForXp(input.totalXpBefore), input.marks.level ?? 0);
  const level = levelForXp(input.totalXpAfter);
  if (level <= base) return null;
  const tier = levelTier(level);
  return {
    level,
    tier,
    opensTier: tier > levelTier(base),
    progress: levelProgress(input.totalXpAfter),
    attributes: currentAttributes(input.day1, input.completions),
  };
}

export function completionCelebrations(input: CompletionCelebrationInput): CelebrationEvent[] {
  validateProgramState(input);
  validateLocalDate(input.date);
  validateLocalDate(input.today);
  const events: CelebrationEvent[] = [];
  const completedToday =
    input.date === input.today &&
    input.marks.dayCompleteOn !== input.date &&
    !isFullDay({ ...input, completions: input.completionsBefore }) &&
    isFullDay(input);
  if (completedToday) {
    events.push({ kind: "day_complete", summary: dayCompleteSummary({ ...input, totalXp: input.totalXpAfter }) });
  }
  const level = levelUp(input);
  if (level) events.push({ kind: "level_up", ...level });
  return events;
}

export function reviewCelebrations(input: ReviewCelebrationInput): CelebrationEvent[] {
  const suggested = input.applied.addedQuests.find((quest) => quest.origin === "suggestion");
  const nextWeek = input.applied.nextWeek;
  const graduated = input.applied.quests.filter((quest) => quest.outcome === "graduate");
  const events: CelebrationEvent[] = graduated.map((quest, index) => ({
    kind: "graduation",
    questId: quest.questId,
    xp: sumXp(input.applied.xp, "graduation", quest.questId),
    slot:
      index === 0 && suggested && nextWeek
        ? { kind: "filled", questId: suggested.questId, weekNumber: nextWeek.weekNumber }
        : { kind: "open" },
  }));
  const level = levelUp(input);
  if (level) events.push({ kind: "level_up", ...level });
  return events;
}
```

`dayCompleteSummary`: `dayNumber = programDayNumber(program.startDate, date)`, `totalDays = PROGRAM_DAYS`,
`questCount = scheduledOn(state, date).length`, as somas das entradas com `date` igual ao dia por tipo,
`streak = overallStreak({ ...state, completions, today: date })`, `level = levelProgress(totalXp)`.

`markCelebrations`: `dayCompleteOn` vira o `summary.date` do evento `day_complete`, se houver; `level` vira o maior
entre a marca e os `level` dos eventos `level_up`.

`src/engine/xp/index.ts`: exporta `levelTier`, `type LevelTier`, `isFullDay`, `type FullDayInput` e tudo de
`celebrations.ts`. O `celebrations.ts` importa `progression/day`, `progression/weeks` e `xp/*`; `progression` não
importa `xp/celebrations`, então não há ciclo (conferir com `rg "celebrations" src/engine/progression`).

### 10.2 Data

`src/data/repositories/SettingsRepository.ts`:

```diff
 export const SETTINGS_KEYS = {
   language: "language",
   anchorTimes: "anchor_times",
   lastBackupAt: "last_backup_at",
   checkinPromptedOn: "checkin_prompted_on",
+  dayCompleteShownOn: "day_complete_shown_on",
+  levelUpShown: "level_up_shown",
 } as const;
```

Sem migration, sem mapper novo. `BACKUP_SETTINGS_KEYS` não muda. Testes da §9.

### 10.3 Health

N/A.

### 10.4 Assets

- Copiar `docs/design/scenes/celebration.webp` → `assets/illustrations/extras/celebration.webp` (40.824 B) e
  `docs/design/scenes/character-sheet.webp` → `assets/illustrations/extras/character_sheet.webp` (78.940 B), sem
  reprocessar. Os dois cabem em 100 KB.
- `assets/README.md`: linha da tabela "Formatos e caminhos" para `extras/` (cena de celebração 3:2, folha do personagem
  1:1, retratos de faixa 1:1, limite 100 KB) e a frase "O avatar fica fora do app" passa a dizer que a referência de
  geração continua em `reference/` e que a folha do personagem entra no app por `extras/character_sheet.webp`, de onde
  as telas recortam o rosto.

### 10.5 UI

`src/ui/tokens.ts` (sem hex novo; tudo sai de `colors` com opacidade):

```ts
/** Bottom-up veil of the day-complete scene: [offset from the bottom, opacity]. */
export const CELEBRATION_SCENE_VEIL = [[0, 1], [0.38, 1], [0.62, 0.55], [1, 0.15]] as const;
/** Bottom-up veil of the graduated quest's scene. */
export const GRADUATION_SCENE_VEIL = [[0, 1], [0.45, 1], [0.75, 0.35], [1, 0.1]] as const;
/** Level-up glow: accent at the center fading to gold, then to nothing. [offset, color, opacity]. */
export const CELEBRATION_GLOW_ACCENT_OPACITY = 0.4;
export const CELEBRATION_GLOW_GOLD_OPACITY = 0.12;
export const CELEBRATION_GLOW_GOLD_AT = 0.35;
export const CELEBRATION_GLOW_END_AT = 0.65;
export const CELEBRATION_GLOW_SIZE = 560;
export const CELEBRATION_RAYS = 24;
export const CELEBRATION_RAY_DEGREES = 6;
export const CELEBRATION_RAY_OPACITY = 0.1;
export const CELEBRATION_RAYS_SIZE = 620;
export const CELEBRATION_RAYS_FADE_AT = 0.6;
export const CELEBRATION_RAYS_TURN_MS = 30_000;
export const CELEBRATION_FACE_SIZE = 220;
export const CELEBRATION_FACE_RING = 3;
export const CELEBRATION_FACE_HALO = 8;
export const CELEBRATION_FACE_HALO_OPACITY = 0.15;
export const LEVEL_BADGE_SIZE = 72;
export const LEVEL_BADGE_BORDER = 4;
/** The badge sits over the bottom of the face, as much as this fraction of its own size. */
export const LEVEL_BADGE_OVERLAP = 0.5;
export const LEVEL_RING_SIZE = 44;
export const MEDAL_SIZE = 96;
export const MEDAL_RADIUS = 28;
export const MEDAL_ICON_SIZE = 52;
export const MEDAL_HALO = 10;
export const MEDAL_HALO_OPACITY = 0.18;
export const POP_FROM_SCALE = 0.4;
export const POP_EASING = [0.2, 1.4, 0.4, 1] as const;
export const FACE_POP_DURATION_MS = 700;
export const BADGE_POP_DURATION_MS = 600;
export const BADGE_POP_DELAY_MS = 350;
export const MEDAL_POP_DURATION_MS = 700;
export const MEDAL_POP_FROM_DEGREES = -20;
export const MEDAL_POP_FROM_SCALE = 0.3;
export const ATTRIBUTE_TILE_GAP = 6;
```

`ATTRIBUTE_TILE_GAP` e `MEDAL_RADIUS` saem da grade de 4 e do `radius` porque são as medidas do artboard; o `/review`
decide se arredonda para `space[1]`/`space[2]` e `radius.xl`, como fez com os espaçamentos da `today-visual`.

Componentes:

- `ProgressBar.tsx`: prop `tone?: "accent" | "gold"` (padrão `accent`), troca só a cor do preenchimento.
- `StatTile.tsx`: prop `icon?: ReactNode`, desenhado antes do valor na mesma linha.
- `Button.tsx`: variante `gold` (`backgroundColor: colors.gold`, texto e spinner `colors.background`).
- `PopIn.tsx` (novo): envolve um filho e o faz entrar em escala e opacidade com `Animated` e `NATIVE_DRIVER`; props
  `durationMs`, `delayMs`, `fromScale`, `fromDegrees?`. Com `useReducedMotion`, desenha o filho parado.
- `CroppedImage.tsx` (novo): recorte quadrado de uma imagem quadrada. Props `source`, `crop: { x; y; size }` em frações
  da imagem, `size` em pt, `round?`. A imagem fica com `width = height = size / crop.size` e
  `left = -crop.x * width`, `top = -crop.y * width`, dentro de uma `View` com `overflow: "hidden"`. Falha de carga
  deixa a `View` em `surface`. Escondida da acessibilidade.
- `LevelBar.tsx` (novo): `LevelBar` (linha de dois rótulos em mono, o da esquerda opcionalmente dourado, e uma
  `ProgressBar tone="gold"`; props `leftLabel`, `rightLabel`, `leftTone`, `value`, `accessibilityLabel`) e
  `LevelBadge` (círculo com o número; `size="ring"`: anel dourado de 44 com número dourado; `size="large"`: disco
  dourado de 72 com borda `background` de 4 e número `background`).
- `CelebrationGlow.tsx` (novo): `Svg` centrado num ponto dado (`centerY`), com o `RadialGradient` do brilho e os
  `CELEBRATION_RAYS` setores numa `Animated.View` que gira em laço (`Animated.loop`, `Easing.linear`,
  `CELEBRATION_RAYS_TURN_MS`). Parado com "reduzir movimento". IDs de gradiente com `useGradientId`, como
  `Scene.tsx:27` (exportar o helper ou repetir a função dentro do arquivo).
- `Scene.tsx`: `CelebrationBackdrop({ source, focus, veil: "day" | "graduation" })` com `SceneImage` (a cena é 3:2,
  então o `QUEST_SCENE_ASPECT_RATIO` serve) e o véu de baixo para cima com os stops do token. Sem `source` ou com
  falha, só o véu sobre `background`.
- `CelebrationScreen.tsx` (novo):

```ts
export interface CelebrationScreenProps {
  /** Fills the whole screen, behind the status bar. */
  backdrop: ReactNode;
  /** Drawn centered in the free space above the text; gets the size of that space. */
  hero?: (space: { width: number; height: number }) => ReactNode;
  align: "start" | "center";
  eyebrow: string;
  eyebrowTone: "accent" | "gold";
  title: string;
  body?: string;
  /** Tiles, level bar and anything else between the text and the button. */
  children?: ReactNode;
  action: { label: string; onPress(): void; variant?: "primary" | "gold" };
}
```

  Layout: `View` em `flex: 1` com o `backdrop` em `absoluteFill`; `ScrollView` com
  `contentContainerStyle={{ flexGrow: 1 }}`; área do herói em `flex: 1` medida por `onLayout`; bloco de baixo com
  `gap: space[5]`, `paddingHorizontal: space[4]`, `paddingBottom: insets.bottom + space[8]`. Título com
  `accessibilityRole="header"`. `CelebrationMedal` no mesmo arquivo: quadrado de `MEDAL_SIZE` em `gold`, raio
  `MEDAL_RADIUS`, halo `MEDAL_HALO` em `gold` a 18% e `TrophyIcon` em `background` com `MEDAL_ICON_SIZE`.
- `src/ui/index.ts`: exporta `CelebrationScreen`, `CelebrationGlow`, `CroppedImage`, `LevelBar`, `PopIn`.

### 10.6 App, features e estado

`src/features/illustrations/scenes.ts`:

```ts
import celebrationScene from "../../../assets/illustrations/extras/celebration.webp";
import characterSheet from "../../../assets/illustrations/extras/character_sheet.webp";

export const EXTRA_ART_NAMES = ["celebration", "character_sheet", "tier_1", "tier_2", "tier_3", "tier_4"] as const;
export type ExtraArt = (typeof EXTRA_ART_NAMES)[number];
export const MAX_EXTRA_ART_BYTES = 100_000;

// The level tier portraits (batch 13) are not drawn yet; until then the level screen uses the character sheet.
export const EXTRA_ART: Record<ExtraArt, SceneSource> = {
  celebration: celebrationScene,
  character_sheet: characterSheet,
  tier_1: null,
  tier_2: null,
  tier_3: null,
  tier_4: null,
};

export const CELEBRATION_SCENE_FOCUS: SceneFocus = { x: 0.5, y: 0.3 };
/** The smiling face at the bottom right of the character sheet. */
export const CHARACTER_FACE_CROP: ImageCrop = { x: 0.737, y: 0.7, size: 0.256 };
const WHOLE_IMAGE: ImageCrop = { x: 0, y: 0, size: 1 };

export function celebrationScene(): SceneSource;
export function characterPortrait(tier: LevelTier): { source: SceneSource; crop: ImageCrop };
```

`characterPortrait`: `tier_<n>` com `WHOLE_IMAGE` quando existe; senão `character_sheet` com `CHARACTER_FACE_CROP`.
`ImageCrop` vem de `src/ui/components/CroppedImage.tsx`. O `scenes.test.ts` ganha a pasta
`assets/illustrations/extras` no `FOLDERS`.

`src/state/celebrations.ts` (novo):

```ts
export interface QueuedCelebration {
  id: number;
  event: CelebrationEvent;
  /** Epoch ms from which it may show; waits for the "+XP" of a completion. */
  showAt: number;
}

interface CelebrationQueueState {
  queue: readonly QueuedCelebration[];
  enqueue(events: readonly CelebrationEvent[], delayMs: number): void;
  dismiss(): void;
}
```

`src/features/celebrations/marks.ts` (novo): `readMarks(db): Promise<CelebrationMarks>`,
`writeMarks(db, before, after, now): Promise<void>` (só as chaves que mudaram), `parseShownDay`, `parseShownLevel`.

`src/features/celebrations/celebrateCompletion.ts` (novo):

```ts
export interface CompletionCelebrationContext extends LoadedProgram {
  db: DbAdapter;
  now: Date;
  date: LocalDate;
  today: LocalDate;
  /** Completions of the program before this one. */
  completionsBefore: readonly CompletionRecord[];
  questId: QuestId;
  minimal: boolean;
  totalXpBefore: number;
  delayMs: number;
}

/** Celebrations of a saved completion; a failure here never undoes nor reports the completion. */
export async function celebrateCompletion(context: CompletionCelebrationContext): Promise<void> {
  try {
    const xp = new XpRepository(context.db);
    const [totalXpAfter, xpEntries, marks, stored] = await Promise.all([
      xp.total(),
      xp.listByProgram(context.program.id),
      readMarks(context.db),
      new ProfileRepository(context.db).getLatest(),
    ]);
    if (!stored) return;
    const completions = [...context.completionsBefore, { questId: context.questId, date: context.date, minimal: context.minimal }];
    const events = completionCelebrations({ ...context, completions, xpEntries, totalXpAfter, marks, day1: stored.profile.day1Attributes });
    if (events.length === 0) return;
    await writeMarks(context.db, marks, markCelebrations(marks, events), context.now);
    useCelebrations.getState().enqueue(events, context.delayMs);
  } catch {
    // The completion is saved and Today shows it; only the celebration is lost.
  }
}
```

O perfil é lido sempre porque `completionCelebrations` precisa do `day1` só quando há nível, e a leitura é uma linha;
o `/develop` pode ler sob demanda se preferir, desde que o motor continue recebendo o `day1`.

`src/features/celebrations/celebrateReview.ts` (novo): mesmo molde, com `reviewCelebrations({ applied, completions,
totalXpBefore, totalXpAfter, marks, day1 })` e `delayMs = 0`. `completions` vem de `loaded.input.completions`
(`WeekReviewInput`).

`src/features/today/useQuestActions.ts`:

```diff
+import { celebrateCompletion } from "../celebrations/celebrateCompletion";
+import { useReducedMotion } from "@/ui/motion";
+import { XP_RISE_DURATION_MS } from "@/ui/tokens";
 ...
 export function useQuestActions(onSaved: (saved: QuestSaved) => void): QuestActions {
+  const reducedMotion = useReducedMotion();
 ...
   const complete = (questId: QuestId, date: LocalDate) =>
-    run(questId, async ({ db, now, today, program, quests, weeks, completions }) => {
+    run(questId, async ({ db, now, today, program, quests, weeks, completions }) => {
       const completionRepository = new CompletionRepository(db);
-      const [energy, priorCompletions, paidMilestones] = await Promise.all([
+      const xpRepository = new XpRepository(db);
+      const [energy, priorCompletions, paidMilestones, totalXpBefore] = await Promise.all([
         new CheckinRepository(db).get(date),
         completionRepository.countBefore(questId, date),
-        new XpRepository(db).paidMilestonesBefore(program.id, date),
+        xpRepository.paidMilestonesBefore(program.id, date),
+        xpRepository.total(),
       ]);
       ...
       await completionRepository.complete(...);
+      await celebrateCompletion({
+        db, now, date, today, questId, minimal: plan.minimal, program, quests, weeks, completions,
+        completionsBefore: completions, totalXpBefore,
+        delayMs: reducedMotion ? 0 : XP_RISE_DURATION_MS,
+      });
       const xp = plan.questXp.reduce((sum, entry) => sum + entry.amount, 0);
       return { kind: "complete", questId, xp };
     });
```

A chamada fica dentro da trava (`run`): a próxima ação não lê o total enquanto esta ainda calcula a celebração.
`undo`, `skip` e `unskip` não mudam.

`src/features/review/useSaveReview.ts`:

```diff
       const applied = applyReviewChoices(input, result, choices);
       const db = await openDatabase();
+      const totalXpBefore = await new XpRepository(db).total().catch(() => null);
       await new ReviewRepository(db).save({ programId: loaded.programId, result: applied }, new Date());
       done = true;
+      if (totalXpBefore !== null) {
+        await celebrateReview({ db, now: new Date(), applied, completions: input.completions, totalXpBefore });
+      }
```

Uma falha ao ler o total de antes não impede a revisão de salvar; ela só fica sem celebração (D335).

`src/features/celebrations/CelebrationHost.tsx` (novo):

```tsx
export function CelebrationHost() {
  const head = useCelebrations((state) => state.queue[0] ?? null);
  const next = useCelebrations((state) => state.queue[1] ?? null);
  const dismiss = useCelebrations((state) => state.dismiss);
  const reducedMotion = useReducedMotion();
  const ready = useShowAt(head?.showAt ?? null); // setTimeout until showAt, then true
  const visible = head !== null && ready;
  return (
    <Modal
      visible={visible}
      animationType={reducedMotion ? "none" : "fade"}
      statusBarTranslucent
      onRequestClose={dismiss}
      aria-label={...}
    >
      {head ? <CelebrationContent key={head.id} event={head.event} next={next?.event ?? null} onDone={dismiss} /> : null}
    </Modal>
  );
}
```

`CelebrationContent` escolhe `DayCompleteCelebration`, `LevelUpCelebration` ou `GraduationCelebration`. Cada uma usa
`CelebrationScreen` e o `useCelebrationText`:

- `DayCompleteCelebration({ summary, levelUp: LevelUpCelebration | null, onDone })`: `levelUp` é o próximo da fila
  quando ele é `level_up`. Card do nível com `LevelBadge` (nível de `summary.level`), rótulo "Nível N alcançado"
  dourado quando `levelUp` existe, senão "Nível N"; à direita o XP total; barra `levelXp / nextLevelXp`; legenda
  "Faltam N XP para o nível N+1". Botão "Ver o nível N" ou "Continuar".
- `LevelUpCelebration({ celebration, onDone })`: `CelebrationGlow` no fundo; herói com `PopIn` do rosto
  (`CroppedImage` de `characterPortrait(tier)`, lado `min(CELEBRATION_FACE_SIZE, altura disponível − metade do selo)`)
  e `PopIn` atrasado do `LevelBadge large`; corpo `celebrate.level.newTier` com `opensTier`, senão
  `celebrate.level.body`; `AttributeRow`; `LevelBar` com "{{xp}} XP" e "Nível {{next}} · {{nextXp}}".
- `GraduationCelebration({ questId, xp, slot, onDone })`: `CelebrationBackdrop` com `questScene(questId)` e
  `questSceneFocus(questId)`; herói com `PopIn` da `CelebrationMedal`; título do nome da quest (`quests.<id>.name`, a
  chave que o `useQuestText` já usa); tiles de bônus e vaga; `Button variant="gold"`.

`app/_layout.tsx`:

```diff
+import { CelebrationHost } from "@/features/celebrations/CelebrationHost";
 ...
       </Stack>
+      <CelebrationHost />
     </ThemeProvider>
```

Arquivos que não mudam: `app/(tabs)/today.tsx`, `src/features/today/useCompletionFeedback.ts`,
`src/features/quest/useQuestDetailActions.ts`, `app/quest/[questId]/index.tsx`, `app/review/result.tsx`.

### 10.7 i18n

pt-BR (en com a mesma estrutura):

```ts
celebrate: {
  continue: "Continuar",
  day: {
    a11y: "Dia completo",
    eyebrow: "Dia {{day}} de {{total}}",
    title: "Dia completo",
    body_one: "A quest de hoje está feita.",
    body_other: "As {{count}} quests de hoje estão feitas.",
    xpLabel: "XP de hoje",
    xpValue: "+{{xp, number}}",
    xpSplit: "{{quests, number}} das quests + {{bonus, number}} de bônus",
    streakLabel: "Sequência",
    streakUnit_one: "dia seguido",
    streakUnit_other: "dias seguidos",
    level: "Nível {{level}}",
    levelReached: "Nível {{level}} alcançado",
    xpTotal: "{{xp, number}} XP",
    toNext: "Faltam {{xp, number}} XP para o nível {{level}}.",
    levelA11y: "{{xp, number}} de {{next, number}} XP para o nível {{level}}",
    seeLevel: "Ver o nível {{level}}",
  },
  level: {
    a11y: "Subiu de nível",
    eyebrow: "Subiu de nível",
    title: "Nível {{level}}",
    body: "O personagem acompanha você.",
    newTier: "Faixa nova: {{tier}} de {{tiers}}. O personagem muda de visual.",
    xpTotal: "{{xp, number}} XP",
    next: "Nível {{level}} · {{xp, number}}",
    barA11y: "{{xp, number}} de {{next, number}} XP para o nível {{level}}",
    attributeShort: { STR: "FOR", FOC: "FOC", DIS: "DIS", WIS: "SAB", CON: "CON" },
    attributeA11y: "{{attribute}}: {{value}}",
  },
  graduation: {
    a11y: "Hábito formado",
    eyebrow: "Hábito formado",
    body: "Nota {{min}} ou mais de automático por {{weeks}} semanas e pelo menos {{rate}}% de conclusão. Agora ele fica em Hábitos formados.",
    bonusLabel: "Bônus",
    bonusValue: "+{{xp, number}} XP",
    slotLabel: "Vaga aberta",
    slotFree: "Livre",
    slotNone: "Nenhuma quest nova entra agora.",
    slotStarts: "Começa na semana {{week}}.",
  },
},
```

en: `continue: "Continue"`; `day.eyebrow: "Day {{day}} of {{total}}"`, `title: "Day complete"`,
`body_one: "Today's quest is done."`, `body_other: "All {{count}} of today's quests are done."`,
`xpLabel: "Today's XP"`, `xpSplit: "{{quests, number}} from quests + {{bonus, number}} bonus"`,
`streakLabel: "Streak"`, `streakUnit_one: "day in a row"`, `streakUnit_other: "days in a row"`,
`levelReached: "Level {{level}} reached"`, `toNext: "{{xp, number}} XP to level {{level}}."`,
`seeLevel: "See level {{level}}"`; `level.eyebrow: "Level up"`, `body: "Your character keeps pace with you."`,
`newTier: "New tier: {{tier}} of {{tiers}}. Your character gets a new look."`,
`attributeShort: { STR: "STR", FOC: "FOC", DIS: "DIS", WIS: "WIS", CON: "CON" }`; `graduation.eyebrow: "Habit formed"`,
`body: "Automaticity of {{min}} or more for {{weeks}} weeks and at least {{rate}}% done. It now lives in Formed habits."`,
`bonusLabel: "Bonus"`, `slotLabel: "Open slot"`, `slotFree: "Free"`, `slotNone: "No new quest joins for now."`,
`slotStarts: "Starts in week {{week}}."`. Os valores de `min`, `weeks` e `rate` vêm de `GRADUATION_MIN_AUTOMATICITY`,
`GRADUATION_WEEKS` e `ADVANCE_MIN_RATE` (em porcentagem, como `useReviewText` faz com `percentOf`). Usar a skill
`/i18n-sync`.

### 10.8 Docs

- `docs/SCREENS.md`: `DayComplete`, `LevelUp` e `Graduation` com a rota "modal sobre qualquer tela, pela fila de
  celebrações (`CelebrationHost` em `app/_layout.tsx`)"; `LevelUp` sai para "Hoje ou a tela de baixo"; `QuestDetail`
  perde "quando a `celebrations` entrar"; fluxo "Fim de semana" com `Graduation -- cruzou um nível --> LevelUp`;
  § Marcos: o nível também abre depois da revisão.
- `AGENTS.md` § Design system: `CelebrationScreen` (padrão de celebração), `CelebrationGlow`, `CelebrationBackdrop`,
  `CroppedImage`, `PopIn`, `LevelBar`/`LevelBadge`, `ProgressBar tone="gold"`, `StatTile` com `icon`, `Button` dourado.
- `assets/README.md`: §10.4.
- `docs/PENDING.md`: P17 em "Aberto".

### 10.9 Ordem de implementação e commits

Ordem: engine → data → assets → ui → app → i18n → docs. Sem `health`.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(engine): level tiers and celebration events` | `src/engine/constants.ts`, `src/engine/xp/{level,xp,celebrations,index}.ts`, `src/engine/__tests__/celebrations.test.ts`, `src/engine/__tests__/xp.test.ts` |
| 2 | `feat(data): settings keys for celebrations already shown` | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/{SettingsRepository,BackupRepository}.test.ts` |
| 3 | `feat(assets): celebration scene and character sheet in the app` | `assets/illustrations/extras/{celebration,character_sheet}.webp`, `assets/README.md` |
| 4 | `feat(ui): celebration screen, glow, level bar and cropped image` | `src/ui/tokens.ts`, `src/ui/components/{CelebrationScreen,CelebrationGlow,CroppedImage,LevelBar,PopIn}.tsx`, `src/ui/components/{Scene,ProgressBar,StatTile,Button}.tsx`, `src/ui/index.ts` |
| 5 | `feat(app): celebrate a complete day, a new level and a formed habit` | `app/_layout.tsx`, `src/state/celebrations.ts`, `src/features/celebrations/*`, `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/today/useQuestActions.ts`, `src/features/review/useSaveReview.ts` |
| 6 | `feat(i18n): celebration texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 7 | `docs(docs): celebration screens in the screen inventory` | `docs/SCREENS.md`, `docs/PENDING.md` (P17) |
| 8 | `docs(claude): celebration pattern in the design system` | `AGENTS.md` |
| 9 | `docs(features): celebrations` | `docs/features/celebrations/` |

Entre os commits 4 e 6 o `typecheck` fica vermelho (chaves novas de i18n). O estado final é verde. `src/ui/tokens.ts`,
`src/ui/index.ts`, `Scene.tsx`, `StatTile.tsx`, `useQuestActions.ts`, `scenes.ts`, `scenes.test.ts`, `app/_layout.tsx`,
`SettingsRepository.ts`, `BackupRepository.test.ts`, `pt-BR.ts`, `en.ts`, `AGENTS.md`, `assets/README.md`,
`docs/SCREENS.md` e `docs/PENDING.md` já têm mudanças das features anteriores sem commit; o `/review` decide como juntar
no plano consolidado. O `pnpm gates` roda no fim do `/develop`.

### 10.10 Pontos de extensão para as próximas specs

- `milestones`: novos tipos em `CelebrationEvent` (`streak_milestone`, `phase_change`, `cycle_end`) produzidos pelo
  motor e enfileirados no mesmo host; `CelebrationScreen` e `CelebrationBackdrop` com a cena `celebration`
  (`EXTRA_ART.celebration`); a ordem de `docs/SCREENS.md` § Marcos continua no motor (dia completo, nível, streak,
  fase). Cenas de fase e medalhas entram em `assets/illustrations/extras/`.
- `insight-profile-polish`: `levelTier` e `characterPortrait(tier)` dão o avatar do Perfil; `CroppedImage` aceita outro
  recorte da folha (96 pt no artboard `Profile`); `LevelBar` e `LevelBadge` servem à barra de nível do Perfil.
- `review-polish`: o link "Fechar a semana N" (D343) pode entrar no `DayCompleteCelebration` quando ela tratar da
  revisão.

---

## Pendências manuais

Estas pendências não são código. O `/test` marca os pontos abaixo como 🔒 e não reprova a entrega por eles.

- **P17 (nova). Ver as celebrações no Expo Go** 🔒. Quando: depois do merge da `celebrations` (dá para fazer junto com
  a P14, a P15 e a P16). Por quê: o navegador não tem barra de status, recorte da tela, "Reduzir movimento" do iOS,
  VoiceOver nem o driver nativo das animações, e duas `Modal` abertas ao mesmo tempo se comportam diferente no iOS.
  Como:
  1. `pnpm start`, ler o QR e abrir a Hoje com uma quest faltando. Concluir a última: o "+XP" sobe e "Dia completo"
     abre cobrindo a tela inteira, com a cena por trás da barra de status e o botão acima do indicador de início.
  2. Tocar em "Continuar", fechar o Expo Go pelo seletor de apps e abrir de novo: nada abre.
  3. Desfazer a última quest e concluir de novo: o XP volta e "Dia completo" não abre.
  4. No dia em que passar de nível: "Subiu de nível" com o brilho e os raios girando sem engasgo, o rosto e o selo
     entrando e o texto sem sobrepor o rosto (num iPhone menor, conferir também).
  5. Ajustes do iPhone → Acessibilidade → Movimento → Reduzir movimento ligado: concluir a última quest de outro dia;
     a tela aparece sem fade e os raios ficam parados. Desligar depois.
  6. Com o VoiceOver: a tela anuncia o título primeiro, a cena e o rosto não são lidos, e o gesto de escape (dois dedos
     em Z) fecha como o botão.
  7. Abrir uma quest pela Hoje e concluir pela tela dela sendo a última do dia: a Hoje volta e "Dia completo" abre por
     cima, sem piscar.
  8. Quando uma revisão graduar uma quest: "Hábito formado" abre depois de confirmar, com a cena da quest.
  Sem isso: as celebrações nunca foram vistas no aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para
  conferir: os 8 passos sem anotação. Não precisa de backup nem de reinstalar o Expo Go: a feature não tem migration
  nem módulo novo, e as duas imagens novas vão no bundle do Metro.
- **Gerar as artes extras (continua).** Os retratos de faixa (lote 13) trocam o rosto da folha na tela de nível quando
  entrarem em `assets/illustrations/extras/tier_<n>.webp` e no `EXTRA_ART`. Nenhum passo novo nesta spec.
- **P14, P15 e P16 (continuam).**

O `/develop` copia a P17 para `docs/PENDING.md` em "Aberto", no formato do arquivo; o `/review` confere.

**Pós-entrega.** O Expo Go pega a mudança sozinho (JS e duas imagens no bundle). Sem migration, sem permissão nova,
sem backup. Rollback: reverter os commits basta; as chaves `day_complete_shown_on` e `level_up_shown` ficam órfãs em
`settings`, sem efeito, e somem no próximo import ou ao apagar tudo.

---

## Perguntas em aberto

Decididas pela recomendação nesta rodada; ficam aqui para você confirmar ou mudar.

| # | Pergunta | Opções | Adotada e por quê | Efeito se mudar |
|---|----------|--------|-------------------|-----------------|
| Q113 | Onde guardar o "já mostrado"? (pergunta da spec) | (a) transição calculada do histórico na hora da ação, mais duas chaves em `settings`; (b) só o histórico, como a spec recomenda; (c) tabela nova | (a) (D328, D330). Segue a recomendação de não criar tabela e de derivar do histórico. Sem as chaves, desfazer e refazer a última quest mostraria "Dia completo" de novo, e o maior nível alcançado não fica gravado no `xp_ledger` depois de um desfazer. | (b): tira as chaves e o `markCelebrations`; desfazer e refazer repete a tela. (c) pede migration. |
| Q114 | "Dia completo" também ao completar o dia de ontem? | (a) só hoje; (b) hoje e ontem | (a) (R220, provisória). O artboard fala de "hoje" ("XP de hoje", "quests de hoje") e o fluxo é `Hoje -- última quest do dia --> DayComplete`. Com ontem, a marca precisaria guardar dois dias. Texto proposto para o `PRODUCT-SPEC.md` § XP: "A tela 'Dia completo' aparece quando a última quest de hoje é concluída, uma vez por dia; completar o dia de ontem paga o bônus sem a tela." | (b): R220 sem a condição `date === today`, a marca vira uma lista dos dias editáveis e os textos perdem "hoje". |
| Q115 | "Subiu de nível" também abre quando o bônus da revisão cruza um nível? | (a) sim, depois da "Hábito formado"; (b) só em conclusões; o nível aparece na próxima conclusão | (a) (R222, provisória). Senão o nível alcançado pela revisão nunca teria tela, porque a próxima conclusão não cruza nada. Texto proposto para o `PRODUCT-SPEC.md` § XP › Faixas: "A tela 'Subiu de nível' aparece na primeira ação que leva o XP total a um nível ainda não celebrado: uma conclusão ou a revisão semanal." | (b): `reviewCelebrations` deixa de chamar `levelUp`; a R219 passaria a celebrar níveis atrasados. |
| Q116 | Fundo do "Dia completo"? | (a) cena `celebration`; (b) cena da última quest concluída, como o artboard; (c) só brilho | (a) (D336). `art-prompts.md` define `celebration` como fundo das telas de celebração; o artboard reaproveita uma cena de quest porque ela não existia. | (b): o evento leva o `questId` da última quest e o fundo usa `questScene`. |
| Q117 | O que a "Vaga aberta" promete quando a quest gradua na fundação (Dias 1 a 21)? | (a) só o que o motor fez: sugestão aceita ou "Nenhuma quest nova entra agora."; (b) "Uma quest nova pode entrar a partir do Dia 22", como o artboard | (a) (D344). O `PRODUCT-SPEC.md` § Fases diz que na construção entram quests "pelas vagas abertas por graduação", mas o motor só sugere na própria revisão (`review.ts:155-159`); uma graduação na fundação não abre sugestão depois. Texto proposto para o `PRODUCT-SPEC.md` § Progressão: "A vaga aberta por graduação só vira sugestão na revisão em que a quest gradua, e só se a semana seguinte já estiver na construção." | (b) pede mudar o motor para guardar vagas e sugerir na primeira revisão da construção; spec à parte. |
| Q118 | As faíscas do `LevelUp.dc.html` entram? | (a) não; (b) sim, 9 faíscas em laço | (a) (D339). Brilho, raios e a entrada do rosto já marcam o momento; menos animação em laço. | (b): `CelebrationGlow` ganha as faíscas, paradas e escondidas com "reduzir movimento". |
| Q119 | Tamanho dos títulos? | (a) `display` 36/40 em todas; (b) 40/44 e 30/36 como os artboards, com tokens novos | (a) (D341). Sem token novo; nome longo de quest cabe em menos linhas. | (b): dois estilos novos em `typography`. |
| Q120 | O retrato da faixa aparece em toda tela de nível ou só quando o nível abre a faixa? | (a) sempre o retrato da faixa do nível, quando a arte existir; (b) só nos níveis 5, 9 e 13, e o rosto nos outros | (a) (D337). O `PRODUCT-SPEC.md` § Faixas diz que a faixa troca a imagem do personagem "no Perfil e na tela de nível". Hoje as duas opções mostram o mesmo rosto, porque o lote 13 não existe. | (b): `characterPortrait` recebe `opensTier` e devolve o rosto quando ele é falso. |
| Q121 | Destacar um atributo no "Subiu de nível", como a borda laranja do DIS no artboard? | (a) não; (b) o que mais cresceu no programa; (c) o do pilar de foco | (a) (D340). Não há regra de qual destacar. | (b) ou (c) pedem uma regra no `PRODUCT-SPEC.md` § XP, atributos e níveis. |

Regras sem origem que entraram como provisórias: R220 ("só hoje", Q114) e a parte do nível na R222 (Q115). Nenhuma tem
número novo; os textos propostos para o `PRODUCT-SPEC.md` estão nas perguntas. Nenhuma mudança no
`KNOWLEDGE-BASE.md` é necessária.
