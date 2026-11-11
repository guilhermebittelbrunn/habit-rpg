# Plano: review-polish (revisão semanal no visual do protótipo)

Spec de origem: [`specs/review-polish.md`](../../../../specs/review-polish.md) (F4, `depends_on: [weekly-review]`). A
`weekly-review` está entregue e arquivada (`docs/features/weekly-review/`). Este plano parte do working tree, não do
`main`: a `quest-card-scenes`, a `today-visual` e a `quest-detail` estão no disco sem commit; a `celebrations` está em
`/develop` agora (já há `CelebrationScreen`, `CelebrationBackdrop` e `celebrateReview` no disco); a `onboarding-polish`
está planejada e entra depois da `celebrations`. O plano assume as duas implementadas como os planos delas descrevem.

Numeração: decisões a partir de D367, regras a partir de R224, perguntas a partir de Q129, pendências a partir de P19.
Os critérios do `/test` (T1 em diante) são locais a esta feature.

Nada da `insight-profile-polish`, da `settings-polish` ou da `milestones` entra aqui. O link "Fechar a semana N" do
artboard `DayComplete` também fica fora (D383).

---

## Etapa 1: análise

### 1. Contexto

**Resumo.** A revisão semanal ganha uma abertura própria (semana que fechou, conclusão, quantas decisões há), uma tela
única em que cada quest mostra a faixa da cena, a conclusão, o resultado e as duas notas, e uma folha para decidir o que
fazer com a quest em risco.

**Situação hoje.** `app/review/index.tsx` junta abertura e notas (título, intervalo, "Agora não" em `:41-46`, um
`ReviewNotesCard` por quest em `:47-56`). `app/review/result.tsx` mostra o resultado e decide com chips dentro do card
(`ReviewResultCard.tsx:50-65`, `:89-110`). O resultado depende das notas (graduação por automaticidade, troca por
gosto), e o `useReviewResult` já recalcula tudo a partir das notas da sessão a cada mudança
(`useReviewResult.ts:72-109`), então resultado e notas podem ficar na mesma tela sem mexer no motor de revisão.

**Objetivos (corte mínimo da spec).**

| Item da spec | Como entra |
|---|---|
| A revisão abre numa tela de abertura com a semana que fechou, a conclusão e quantas decisões há | `/review` vira a abertura (artboard `ReviewIntro`): cena de fundo, "Semana N fechou", três tiles (quests, conclusão, decisões), "Começar a revisão" e, só quando o app deixa adiar, "Agora não" com o aviso que o código cumpre (D368, D369). |
| Cada quest aparece com a faixa da cena, a conclusão da semana, o resultado e as duas notas | `/review/result` vira a tela `WeeklyReview`: um `ReviewQuestCard` por quest, com `SceneStrip` (nome e conclusão sobre a cena), resultado, linhas de meta e as duas escalas. O resultado muda ao vivo com as notas (D367, D377, D378). |
| Quest abaixo de 25% por 2 semanas, ou com gosto ≤ 2 por 2 semanas, aparece como decisão no topo; tocar abre a folha com pausar, trocar, remover ou manter | Bloco "N decisões" no topo da `WeeklyReview`, uma linha por quest; tocar abre o `DecisionSheet` (artboard `LowQuest`). As opções seguem o motor: por taxa, pausar, trocar, remover e manter; por gosto, trocar e manter (D371 a D376). |
| Sinal de pronto: 20% em duas semanas seguidas abre a folha, e a escolha aparece no resultado | O card da quest mostra "Sua escolha: …" e esconde as linhas da semana seguinte quando a quest sai do plano (D377). |

**Fora de escopo.**

- Tela de hábito formado: é da `celebrations` (spec, "Fora do corte").
- Link "Fechar a semana N" no `DayComplete` (D383).
- Tile "XP" da semana no topo da `WeeklyReview` (D380, Q131).
- Visual novo do card de sugestão (faixa da cena, borda dourada, botões lado a lado) e o rótulo "Começar a semana N" no
  botão de confirmar (D382).
- Adiamento até revisar, com aviso na Hoje, como diz o artboard `ReviewIntro` (D369, Q129).
- Pausa que volta sozinha depois de uma semana, como diz o artboard `LowQuest` (D374, Q130).
- Meta da primeira semana da alternativa no texto da troca (D375).

**Camadas.** `engine` (uma função pura e teste), `ui` (um componente novo, três props novas), `app`/`features`, `i18n`.
Sem `data`, sem `health`, sem migration.

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `react-native-svg`, `Modal` e `Image` já são usados
(`Scene.tsx:3`, `Sheet.tsx:5`).

**Dependências entre features.**

| Feature | Estado | O que esta usa |
|---|---|---|
| `weekly-review` | entregue | rotas `app/review/*`, `useWeeklyReview`, `useReviewResult`, `useSaveReview`, `state/review.ts`, motor `reviewWeek`, `reviewCards`, `reviewChoicesOf`, `swapOptionsFor` |
| `quest-card-scenes` | `review` em `in-progress`, no disco | `questScene`, `questSceneFocus` (`scenes.ts:149`, `:157`), `SceneImage`, `SceneCardVeil`, `SceneHero`, `SceneThumb` (`Scene.tsx`) |
| `today-visual` | no disco | `Sheet`, `OptionRow` |
| `quest-detail` | no disco | `StatTile` |
| `celebrations` | `develop` em andamento | `CelebrationScreen`, `CelebrationBackdrop` com `veil="graduation"`; `useSaveReview.confirm` passa a enfileirar a celebração (esta feature não toca nesse arquivo) |
| `onboarding-polish` | planejada | nada; só divide arquivos (§10.9) |

**Muda regra do motor?** Não muda número, condição nem ordem. A R224 move para o motor uma condição que hoje está na
tela (`ReviewResultCard.tsx:48`, `hasChoices`) e dá nome ao motivo da decisão. Origem já documentada (§4).

### 1.1 Fontes lidas

- Spec `specs/review-polish.md` inteira, inclusive "Riscos" e "Perguntas em aberto".
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação (tabela da revisão, linha "< 25% por 2 semanas"; nota de
  automaticidade) e § Recursos extras do motor (nota de gosto: "≤ 2 por 2 semanas sugere trocar por uma alternativa do
  mesmo pilar").
- `docs/KNOWLEDGE-BASE.md` § Do estudo à regra, KB-5 (graduação por automaticidade) e KB-7 (tempo desde a última vez).
- `AGENTS.md` § Telas e § Design system; `docs/SCREENS.md` § 2 Revisão semanal, § Fim de semana, § Padrões de tela;
  `docs/design/README.md`.
- Artboards `ReviewIntro.dc.html`, `WeeklyReview.dc.html` e `LowQuest.dc.html`.
- Planos e `STATE.md` da `celebrations` (D331, D332, D343, §10.6 "Arquivos que não mudam") e da `onboarding-polish`
  (D351, D360, D361, Q123, §10.9); plano da `weekly-review` (D122, D128, D129, R167, R168, Q63).
- Código: `app/review/*`, `src/features/review/*`, `src/state/review.ts`, `src/engine/progression/{review,cards,choices,pending}.ts`,
  `src/ui/components/{Sheet,OptionRow,Notice,StatTile,SectionLabel,Scene,HeroScreen,Screen,ScaleSelector,Card,Pill,Button,CelebrationScreen}.tsx`,
  `src/ui/tokens.ts`, `src/features/illustrations/scenes.ts`, `src/features/today/SkipSheet.tsx`,
  `src/features/celebrations/GraduationView.tsx`, `src/i18n/pt-BR.ts` (`review.*`).

**Referências não lidas.** Os dois artifacts privados do claude.ai citados no `docs/design/README.md` (protótipo e
design system). As cópias locais em `docs/design/` bastaram; nada foi inferido deles.

### 1.2 Mapa campo a campo

| O que a tela mostra | Origem real |
|---|---|
| Semana que fechou, intervalo | `pending.weekNumber`, `pending.week.startDate`, `pending.lastDay` (`pending.ts:46-51`) |
| Total de semanas ("semana 2 de 10") | `lastWeekNumber(loaded.input.program)` (`weeks.ts:26`) |
| Quantas quests | `preview.quests.length` (`useWeeklyReview.ts:43`, revisão com notas vazias) |
| Conclusão da semana | `ratePercent(result.done, result.scheduled)` (`cards.ts:20`); `null` sem nada agendado |
| Decisões na abertura | `decisionPrompts(preview).length`, só taxa (R224, D370) |
| Decisões na `WeeklyReview` | `decisionPrompts(result)`, ao vivo |
| Bônus da semana | `weekXp` (`useReviewResult.ts:89`) |
| Faixa da cena por quest | `questScene(questId)`, `questSceneFocus(questId)`; os 32 registros estão preenchidos no disco (`scenes.ts:65-98`) |
| Conclusão por quest | `card.done`, `card.scheduled`, `card.percent` (`cards.ts:75-77`) |
| Resultado e metas | `card.outcome`, `text.now`, `text.next`, `text.hold`, `graduationXp` (`useReviewText.ts:82-99`) |
| Notas | `review.notes[questId]` e `setNote` do `useReviewSession` (`state/review.ts:52-55`) |
| Escolha feita | `decisionOf(questId)` (`useReviewResult.ts:91`) |
| Alternativas livres | `swapOptions(questId)` (`choices.ts:24-33`) |
| Pode adiar | `pending.canDefer` (`pending.ts:50`) |

Nenhum campo pede coluna nova, leitura nova do banco ou dado do Health.

---

### 2. Dados (SQLite)

N/A. Sem tabela, coluna ou migration. O programa em andamento não muda: as escolhas gravadas são as mesmas de hoje
(`applyReviewChoices`, `review.ts:301`), só a tela que as coleta muda. O formato do export não muda.

### 3. Contrato: tipos do motor

Tipos novos em `src/engine/progression/choices.ts`, ao lado de `ReviewDecisions` (`choices.ts:10`), que já é o lugar dos
tipos das escolhas da revisão:

- `DecisionReason = "low_rate" | "low_liking"`.
- `DecisionPrompt { questId: QuestId; reason: DecisionReason }`.
- `decisionPrompts(result: Pick<WeekReviewResult, "quests">): DecisionPrompt[]`.

Exportados por `src/engine/progression/index.ts`. Nada existente muda de assinatura; ninguém quebra. Sem `EngineError`
novo.

### 4. Motor

#### 4.1 Regras

| # | Regra | Origem | Constante | Teste |
|---|---|---|---|---|
| R224 | A revisão pede decisão sobre uma quest quando o motor pergunta por ela (taxa abaixo de 25% por 2 semanas, motivo `low_rate`) ou quando oferece troca sem perguntar (gosto ≤ 2 por 2 semanas com alternativa disponível, motivo `low_liking`). Uma quest entra uma vez só, com `low_rate` quando os dois valem. Ordem: a do resultado (ordem do plano) | `PRODUCT-SPEC.md` § Progressão (tabela: "< 25% por 2 semanas: pergunta se quer pausar, trocar ou remover"); § Recursos extras (nota de gosto); spec (corte mínimo, item 3); R106 e R168 da `weekly-review` | `ASK_MAX_RATE`, `ASK_WEEKS`, `SWAP_MAX_LIKING`, `SWAP_WEEKS` (existentes, `constants.ts:207-212`), usadas por `reviewWeek`; a função nova só lê `askToChange` e `swapOptions` | bloco "decisões da revisão (R224)", §7 |

Consequência que a spec já registra: com as notas vazias, a parte do gosto nunca vale (ela depende da nota desta semana,
`review.ts:254-256`), então a mesma função aplicada à prévia da abertura conta só as quests abaixo de 25% (D370).

As opções da folha não são regra nova. Pausar e remover só passam quando o motor perguntou (`choices.ts:63-66`); trocar
só para as alternativas que o motor ofereceu (`choices.ts:60`). A folha mostra o que essas regras aceitam (D373).

#### 4.2 Pureza

`decisionPrompts` lê o resultado e devolve uma lista nova. Sem relógio, sem I/O, sem ordem implícita de objeto (percorre
o array `quests`).

#### 4.3 Catálogo

N/A.

#### 4.4 Erros

N/A. Nenhum código novo.

---

### 5. Telas

#### 5.1 Rotas e navegação

| Rota | Artboard | Antes | Depois |
|---|---|---|---|
| `/review` | `ReviewIntro` | abertura + notas | só a abertura |
| `/review/result` | `WeeklyReview` (+ `LowQuest` como folha) | resultado + chips + sugestão | notas + resultado + decisões + sugestão + confirmar |

O nome da rota `/review/result` fica, porque o `docs/SCREENS.md` já liga `WeeklyReview` a `review` e `review/result`, e
porque o `ReviewError` volta com `router.dismissTo("/review")` (`result.tsx:25`) e o estado `missing` redireciona para
`/review` (`result.tsx:20`). As duas continuam certas (D367).

Fluxo: Hoje (`mustReview`) → `/review` → "Começar a revisão" (`router.push("/review/result")`) → confirmar →
`router.replace("/today")` (como hoje, `result.tsx:35`) → a `celebrations` abre "Hábito formado"/"Subiu de nível" pela
fila. "Agora não" → `review.later()` (`useWeeklyReview.ts:71-74`), sem mudança. Voltar por gesto de `/review/result`
para `/review` mantém notas e escolhas (estão no Zustand da sessão).

#### 5.2 Dados na tela

- `useWeeklyReview(today)`: no estado `ready`, acrescenta `opening: ReviewOpening` com `questCount`, `percent`,
  `decisionCount` e `nextWeekNumber`, calculados a partir da prévia que ele já monta (`useWeeklyReview.ts:43`).
- `useReviewResult()`: acrescenta `prompts: readonly DecisionPrompt[]` e `totalWeeks: number`.
- Estado de tela: qual quest está com a folha aberta (`useState<QuestId | null>` na rota). Nada novo no Zustand.
- Escrita: nenhuma nova. `useSaveReview` não muda (D387).

#### 5.3 Componentes, bloco a bloco

**`ReviewIntro`** (`app/review/index.tsx`):

| Bloco do artboard | Componente | Existe? |
|---|---|---|
| Cena `plan_day` em tela cheia com degradê de baixo para cima | `CelebrationBackdrop` com `questScene(REVIEW_SCENE_QUEST)`, `veil="graduation"` | sim (D368, D384) |
| "SEMANA 2 FECHOU" (mono, laranja) | `CelebrationScreen` `eyebrow`, `eyebrowTone="accent"` | sim |
| "Hora da revisão" | `CelebrationScreen` `title` | sim |
| Frase da revisão | `CelebrationScreen` `body` | sim |
| Tiles QUESTS, CONCLUSÃO, DECISÕES (laranja) | três `StatTile` em linha, como `children`; o de decisões com `tone="accent"` quando > 0 | `tone="accent"` é novo |
| "Começar a revisão" | `CelebrationScreen` `action` | sim |
| "Depois" + aviso | `Button variant="ghost"` e `AppText variant="small"` centralizado, na prop nova `afterAction`, só com `pending.canDefer` | prop nova (D368) |

**`WeeklyReview`** (`app/review/result.tsx`):

| Bloco do artboard | Componente | Existe? |
|---|---|---|
| Faixa de 240 pt com a cena `plan_day` atrás do topo | `ReviewBand` (feature): `View` de `REVIEW_BAND_HEIGHT` com `SceneHero`, passado como `backdrop` do `Screen` | `SceneHero` sim; `ReviewBand` e o token são novos (D379) |
| "REVISÃO · SEMANA 2 DE 10" e "Semana fechada" | `AppText variant="label" tone="accent"` em caixa alta e `AppText variant="title"`; intervalo e `review.intro` em `muted` logo abaixo | sim (D386) |
| Tiles CONCLUSÃO, XP, BÔNUS | dois `StatTile`: conclusão e bônus (`tone="gold"` quando > 0); sem bônus, o tile mostra "—" e a linha `review.result.noWeekXp` como `children` | sim; XP fora (D380) |
| Linha "1 decisão: Meditar ficou abaixo de 25% por 2 semanas ›" | `DecisionList` (feature): rótulo "N decisões" e uma `DecisionRow` por quest (ponto laranja, texto, `ChevronRightIcon`), `Pressable` com `accessibilityRole="button"` | novo (D372) |
| Card da quest: faixa com a cena, nome e "4 DE 4 · 100%" | `ReviewQuestCard` (feature) com `SceneStrip` (ui) | `SceneStrip` novo (D378) |
| Resultado ("↑ AVANÇA: 10 → 15") | rótulo do resultado na cor de `OUTCOME_COLORS` + `text.now`/`text.next`/`text.hold`, como no card atual (`ReviewResultCard.tsx:69-88`) | sim, movido |
| "Quanto isto já é automático?" 1 a 10, "Quanto você gosta?" 1 a 5 | `ScaleSelector`, como no `ReviewNotesCard.tsx:28-49` | sim (D381) |
| Card de sugestão | `SuggestionCard`, sem mudança | sim (D382) |
| Botão do rodapé | `Button` no `footer` do `Screen`, como hoje | sim |

**`LowQuest`** (folha na `WeeklyReview`):

| Bloco do artboard | Componente | Existe? |
|---|---|---|
| Véu, alça, folha | `Sheet` | sim |
| Miniatura 64 pt da cena | `SceneThumb size={DECISION_THUMB_SIZE}` | `SceneThumb` sim; token novo |
| "ABAIXO DE 25% POR 2 SEMANAS" (laranja) | `AppText variant="label" tone="accent"` em caixa alta | sim |
| Título | `AppText variant="title"` (`accessibilityRole="header"`) | sim |
| Frase | `AppText tone="muted"` | sim |
| Pausar / Trocar por X / Remover (vermelho), com subtítulo | `OptionRow` com `description`; remover com `tone="danger"`; troca tomada com `disabled` | `tone` é novo |
| "Manter como está" (texto) | `Button variant="ghost"` | sim |

#### 5.4 Estados

| Tela | Estado | Como fica |
|---|---|---|
| `/review` | carregando | `BootLoading` (sem mudança) |
| `/review` | erro | `ReviewError` com `errors.<CODE>` (sem mudança) |
| `/review` | nenhuma revisão | `Redirect` para `/today` (sem mudança) |
| `/review` | sem nada agendado | tile de conclusão com "—" |
| `/review` | não pode adiar | sem "Agora não" e sem o aviso |
| `/review` | última semana do programa | corpo `review.opening.bodyLast` (sem "semana seguinte") |
| `/review` | cena não carrega | só o véu sobre o fundo escuro (`CelebrationBackdrop`, `Scene.tsx:213-215`) |
| `/review/result` | sem decisões | o bloco de decisões some |
| `/review/result` | decisão escolhida | linha da decisão e card com "Sua escolha: …"; linhas da semana seguinte somem quando a quest sai (`ReviewResultCard.tsx:45-47`) |
| `/review/result` | nota muda o resultado | resultado e decisões recalculados ao vivo; escolha que o motor deixa de oferecer cai (`choices.ts:40-44`) e o card volta a "manter" |
| `/review/result` | salvando | linhas de decisão, escalas e sugestão desabilitadas (`busy`, `result.tsx:32`); a folha não abre |
| `/review/result` | quest concluída na semana 1 | sem escalas, sem decisão, com `review.finishedNote` (sem mudança de regra) |
| `/review/result` | faixa sem cena | superfície lisa sob o nome |
| folha | troca para quest já escolhida noutra troca ou na sugestão | opção desabilitada com o subtítulo `review.decisionSheet.swapTaken` |
| folha | última semana | sem trocas (o motor não oferece, `review.ts:267-270`); pausar, remover e manter continuam |

**Toque repetido.** Decidir é síncrono e só grava no Zustand; tocar duas vezes na mesma opção dá o mesmo estado. A folha
fecha na primeira escolha. O botão de confirmar já trava (`useSaveReview.ts:28`).

**Teclado, safe area, iPhone SE.** Sem campo de texto. A abertura rola quando não cabe (`CelebrationScreen` usa
`ScrollView`). Três tiles em 343 pt dão cerca de 108 pt por tile; os rótulos são curtos e o `StatTile` corta em uma linha
(`StatTile.tsx:33`). A `ScaleSelector` fica em duas linhas de 5 com alvo de 44 pt.

#### 5.5 i18n e acessibilidade

Chaves em §10.6. `accessibilityLabel` em toda `DecisionRow` ("Decidir sobre {{quest}}") e em cada `OptionRow` (rótulo +
quest, via `review.swap.choiceA11y`, que já existe). A folha tem `accessibilityLabel` próprio. Os tiles usam o
`accessibilityLabel` padrão do `StatTile` ("rótulo: valor").

### 6. Saúde, notificações e privacidade

N/A. A revisão continua lendo o sono como hoje (`loadReviewInput.ts:13-23`); nada muda nisso. Sem notificação nova.

### 7. Testes

| Nível | Arquivo | O que prova |
|---|---|---|
| Motor | `src/engine/__tests__/weeklyReview.test.ts`, bloco novo "decisões da revisão (R224)" | (1) quest com 1 de 5 em duas semanas seguidas → `[{ reason: "low_rate" }]`; (2) gosto 2 nesta semana e 2 na anterior, taxa boa, com alternativas → `low_liking`; (3) taxa baixa e gosto baixo juntos → uma entrada só, `low_rate`; (4) sem notas nesta semana e gosto 1 na anterior → nada (o caso da abertura); (5) gosto baixo na última semana do programa → nada (sem alternativas); (6) taxa baixa na última semana → `low_rate`; (7) ordem igual à de `result.quests` |
| i18n | `src/i18n/__tests__/parity.test.ts` (existente) | paridade das chaves novas e das removidas |

Telas não têm teste unitário (AGENTS.md § Testes). As fixtures `life-reset-run-1/2` não existem como arquivo no disco
(`src/engine/__tests__/fixtures/` só tem `builders.ts`); como nenhuma regra muda, nenhum caso de referência muda.

### 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en. Estados produzidos como na `weekly-review`: onboarding no Dia 1, relógio da
página adiantado, conclusões marcadas na Hoje e revisões confirmadas pelo próprio app (ou linhas de `weekly_reviews`
inseridas no banco do navegador, se for mais rápido).

- **T1. Abertura no Dia 8.** Programa com algumas quests feitas na semana 1. Esperado: cena ao fundo, "Semana 1 fechou",
  tiles com o número de quests, a conclusão (igual à de `ratePercent`) e "0" decisões em cor neutra; "Agora não" e o
  aviso "Dá para marcar o que faltou de ontem…" presentes. "Agora não" leva à Hoje com o lembrete.
- **T2. Abertura no Dia 9.** Mesma semana sem revisão. Esperado: sem "Agora não" e sem o aviso.
- **T3. Tela única.** "Começar a revisão" abre a `WeeklyReview`: faixa no topo, "Revisão · semana 1 de 10", "Semana
  fechada", tiles de conclusão e bônus, um card por quest com a faixa da cena, nome, "X de Y · Z%", resultado, metas e
  as duas escalas. Tocar uma nota marca o valor; voltar para a abertura e entrar de novo mantém as notas.
- **T4. Decisão por taxa (sinal de pronto da spec).** Uma quest de 5× por semana com 1 de 5 na semana 1 e 1 de 5 na
  semana 2 (20%). Revisão da semana 2: a abertura mostra "1" decisão em laranja; a `WeeklyReview` mostra "1 decisão" e a
  linha da quest; tocar abre a folha com a cena, "Abaixo de 25% por 2 semanas", Pausar, Trocar por cada alternativa,
  Remover em vermelho e "Manter como está". Escolher "Pausar": a folha fecha, a linha e o card mostram "Sua escolha:
  Pausar" e as linhas da semana seguinte somem. Confirmar: a quest não aparece na Hoje da semana 3.
- **T5. Decisão por gosto, ao vivo.** Quest com gosto 2 na revisão da semana 1 e taxa boa. Na semana 2, tocar 2 em
  "Quanto você gosta?": a linha da decisão aparece com o motivo do gosto; a folha mostra só as trocas e "Manter como
  está". Escolher uma troca e depois mudar a nota para 3: a linha some e o card volta ao resultado sem escolha.
- **T6. Fechar sem decidir.** Folha aberta: toque no véu e Esc fecham sem mudar a escolha; "Manter como está" volta a
  escolha para manter.
- **T7. Troca tomada.** Duas quests em risco com a mesma alternativa, ou a sugestão aceita igual a uma alternativa: a
  opção tomada aparece desabilitada com "Já escolhida…". Se o estado não sair em tempo razoável, registrar como "a
  verificar" por leitura de `swapOptionsFor`.
- **T8. Última semana.** Revisão da semana 10 com uma quest em risco: corpo da abertura de última semana, folha sem
  trocas.
- **T9. Salvando.** Confirmar com a rede lenta (ou observador de DOM): durante a gravação, linhas de decisão e escalas
  desabilitadas e a folha não abre.
- **T10. Hábito formado continua.** Automaticidade 8 em duas revisões com ≥ 80%: o card mostra "Gradua" ao tocar 8, e a
  celebração da `celebrations` abre depois de confirmar.
- **T11. Telas pequenas e idiomas.** No 375 × 667, os três tiles da abertura cabem numa linha nos dois idiomas, a
  abertura rola até "Agora não" e a folha rola até "Manter como está". Comparar cada tela com o artboard e anotar as
  diferenças em texto no `report.md`.

Só no iPhone (🔒, P19): `Modal` da folha no iOS, VoiceOver nas linhas e na folha, faixa e cena atrás da barra de status e
do recorte da tela, "Reduzir movimento" na entrada da folha.

### 9. Critérios de aceite (rascunho para o `/test`)

O `/test` escreve os critérios no formato §9.1 a partir de T1 a T11 e da R224, com os números exatos: 25% (`ASK_MAX_RATE`),
2 semanas (`ASK_WEEKS`, `SWAP_WEEKS`), gosto ≤ 2 (`SWAP_MAX_LIKING`), porcentagem arredondada para baixo
(`ratePercent`, R170). Comportamento anterior × posterior: a mesma revisão grava as mesmas escolhas que a tela antiga
gravaria (só a coleta mudou).

---

## Decisões tomadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---|---|---|
| D367 | `/review` vira a abertura; `/review/result` vira a `WeeklyReview` com notas, resultado, decisões, sugestão e confirmar | Três telas (abertura → notas → resultado); renomear a rota para `/review/week` | A spec pede, por quest, "a faixa da cena, a conclusão da semana, o resultado e as duas notas" juntos, como o artboard. O `useReviewResult` já recalcula ao vivo. Manter o nome da rota evita mexer nos redirecionamentos (`result.tsx:20`, `:25`), e o `SCREENS.md` já liga `WeeklyReview` a `review/result`. |
| D368 | A abertura usa o `CelebrationScreen` com `CelebrationBackdrop` e ganha uma prop opcional `afterAction?: ReactNode`, desenhada abaixo do botão | Layout próprio na feature; pôr "Agora não" como `children`, acima do botão | O artboard `ReviewIntro` é o layout do padrão "Celebração" (cena atrás, texto e botão embaixo). Copiar o layout duplicaria umas 40 linhas. "Agora não" acima de "Começar" inverteria a hierarquia do artboard. A prop é aditiva e serve à Q123 da `onboarding-polish` (legenda abaixo do botão). |
| D369 | "Agora não" e o aviso só com `pending.canDefer`; o aviso reusa `review.laterHint` ("Dá para marcar o que faltou de ontem na Hoje e revisar até o fim do dia") | Texto do artboard ("um aviso fica na Hoje até você revisar") | A spec manda o texto seguir o código até a Q63 ser decidida. O adiamento só vale no dia seguinte ao fim da semana e só na sessão (`pending.ts:50`, `useReviewGate.ts:13-14`). |
| D370 | A contagem de decisões da abertura é `decisionPrompts(preview)`, com as notas vazias | Contar também o gosto da semana anterior | A spec registra que a regra do gosto depende da nota desta semana. Com notas vazias, a função conta só a taxa, e é a mesma função da `WeeklyReview`. |
| D371 | A condição "esta quest pede decisão" e o motivo vão para o motor (`decisionPrompts`, R224) | Contar no hook ou manter o `hasChoices` no componente (`ReviewResultCard.tsx:48`) | Regra de ouro 1: a abertura, o bloco de decisões e a folha precisam da mesma condição, e ela decide o que a pessoa vê. No motor ela ganha teste. |
| D372 | Bloco de decisões no topo: rótulo "N decisões" (plural pelo i18n) e uma linha por quest, cada uma abrindo a sua folha | Uma linha única "N decisões" que abre a primeira; o texto "1 decisão: …" do artboard em cada linha | Com duas quests em risco, cada uma precisa de entrada própria. Para uma decisão, o resultado fica igual ao artboard: "1 decisão" e a linha da quest. |
| D373 | Opções por motivo: `low_rate` → Pausar, Trocar por cada alternativa, Remover, Manter; `low_liking` → Trocar por cada alternativa, Manter | Pausar e remover também no gosto baixo | O motor só aceita pausar e remover quando perguntou (`choices.ts:63-66`), e o § Recursos extras diz que gosto baixo "sugere trocar". A lista da spec ("pausar, trocar, remover ou manter") descreve o caso dos 25%. A tela antiga fazia igual (`ReviewResultCard.tsx:50-65`). |
| D374 | Subtítulo de Pausar: "Sai da Hoje depois desta revisão e fica como pausada." Sem prometer volta | "A quest some da Hoje e volta na semana 4", como o artboard | Nenhum código reativa uma quest pausada (`paused` só aparece em `types.ts:290` e `review.ts:334`). Prometer a volta seria mentir. Q130. |
| D375 | Subtítulo da troca: "Outra quest do mesmo pilar." | Pilar e meta da primeira semana da alternativa ("Mesmo pilar (Mind), 2 minutos por dia") | Não existe função que monte a primeira semana de uma troca (só a da sugestão, `cards.ts:89-113`). Criar uma seria motor novo fora do corte. As alternativas são sempre do mesmo pilar (`questAlternatives`, R168 da `weekly-review`). |
| D376 | Tocar numa opção decide e fecha a folha; "Manter como está" decide `keep` e fecha; véu, Esc e escape do VoiceOver fecham sem mudar | Confirmar dentro da folha | É o comportamento do artboard (cada opção volta à `WeeklyReview`). Decidir não grava nada até o "Confirmar revisão". |
| D377 | `ReviewQuestCard` novo junta o `ReviewNotesCard` e o `ReviewResultCard` sem os chips; os dois arquivos antigos saem. Com escolha diferente de manter, o card mostra "Sua escolha: …" em laranja | Editar o `ReviewResultCard` mantendo o nome | O card passa a ter as notas; o nome antigo enganaria. Os chips saem porque a decisão foi para a folha. |
| D378 | `SceneStrip` novo em `src/ui/components/SceneStrip.tsx`: faixa de `SCENE_STRIP_HEIGHT` (72) com `SceneImage` e `SceneCardVeil`, conteúdo por cima no canto superior esquerdo; sem imagem ou com falha, superfície lisa | Componente dentro do `Scene.tsx`; faixa só na feature | Arquivo próprio não toca no `Scene.tsx`, que a `celebrations` e a `onboarding-polish` editam. É reaproveitável (a sugestão e a `insight-profile-polish` podem usar). O véu do card de quest está perto do véu do artboard (esquerda escura, direita clara). |
| D379 | Faixa do topo da `WeeklyReview`: `ReviewBand` com `SceneHero` em `REVIEW_BAND_HEIGHT` (240), como `backdrop` do `Screen` | `HeroScreen` (300 pt, conteúdo sobe 40 pt) | No artboard o conteúdo começa a 96 pt, sobre a faixa, e ela não rola. O `HeroScreen` empurraria o título para 260 pt. O `backdrop` do `Screen` fica parado atrás da rolagem (`Screen.tsx:34`). |
| D380 | Tiles da `WeeklyReview`: conclusão e bônus. O tile "XP" da semana fica fora | Somar o XP ganho na semana | O corte não pede os tiles, e o XP da semana não está na entrada da revisão (`LoadedReview`); exigiria ler o extrato de XP. Q131. |
| D381 | `ScaleSelector` sem mudança (células de 44 pt, duas linhas de 5) | Uma linha de 10 com 32 pt, como o artboard | Alvo de toque mínimo de 44 pt (AGENTS.md § Telas). |
| D382 | `SuggestionCard` e o rótulo "Confirmar revisão" sem mudança | Visual do artboard (faixa, borda dourada, "Começar a semana 3") | Fora do corte da spec, que fala das quests, da abertura e da folha. |
| D383 | Sem o link "Fechar a semana N" do `DayComplete` | Ligar o link quando houver revisão pendente | A spec não pede. A `celebrations` registrou o mesmo (D343): no dia da última quest da semana a revisão ainda não está pendente. |
| D384 | A cena da revisão é a de `plan_day`, por uma constante `REVIEW_SCENE_QUEST` em `src/features/review/` | Entrada nova em `scenes.ts` | É a cena dos dois artboards. Evita mexer em `scenes.ts`, que está no commit da `celebrations`. |
| D385 | Tokens novos: `REVIEW_BAND_HEIGHT = 240`, `SCENE_STRIP_HEIGHT = 72`, `DECISION_THUMB_SIZE = 64`. O fundo da linha de decisão reusa `OPTION_SELECTED_FILL_OPACITY` (0,12; o artboard usa 0,08). `StatTile` ganha `tone="accent"`; `OptionRow` ganha `tone?: "default" \| "danger"` (cor do rótulo) | Token novo para 0,08; deixar o "Remover" sem cor | Medidas do artboard viram token nomeado (critério da `celebrations`, D341). A diferença de opacidade é pequena e evita mais um token. O vermelho marca a ação que tira a quest do plano, como no artboard. |
| D386 | Cabeçalho da `WeeklyReview`: "Revisão · semana N de M" (laranja, caixa alta), "Semana fechada", o intervalo de datas e `review.intro` (notas opcionais) em `muted` | Tirar o intervalo e a frase das notas opcionais | O artboard não tem as duas linhas, mas elas existem hoje e dizem algo que a pessoa precisa: que datas estão em revisão e que sem nota a quest não se gradua. |
| D387 | `useSaveReview.ts` fica fora do diff | Ajustar a confirmação | A `celebrations` está mexendo nele agora. A confirmação não muda. |

## Etapa 2: blueprint

### 10.1 Contrato (motor)

`src/engine/progression/choices.ts`:

```ts
/** Why the review asks the person to decide about a quest. */
export type DecisionReason = "low_rate" | "low_liking";

export interface DecisionPrompt {
  questId: QuestId;
  reason: DecisionReason;
}

/**
 * Quests the review asks about, in plan order: below the rate band for two weeks (pause, swap or remove), or a
 * low liking for two weeks with an alternative to swap to.
 */
export function decisionPrompts(result: Pick<WeekReviewResult, "quests">): DecisionPrompt[] {
  return result.quests.flatMap((review): DecisionPrompt[] => {
    if (review.askToChange) return [{ questId: review.questId, reason: "low_rate" }];
    if (review.swapOptions.length > 0) return [{ questId: review.questId, reason: "low_liking" }];
    return [];
  });
}
```

`src/engine/progression/index.ts`:

```diff
 export {
   canAcceptSuggestion,
+  type DecisionPrompt,
+  type DecisionReason,
+  decisionPrompts,
   type ReviewDecisions,
   reviewChoicesOf,
   swapOptionsFor,
   takenQuestIds,
 } from "./choices";
```

### 10.2 Regras → teste

| Regra | Teste em `weeklyReview.test.ts` |
|---|---|
| R224 | "quest abaixo de 25% por 2 semanas pede decisão por taxa"; "gosto 2 ou menos por 2 semanas com alternativa pede decisão por gosto"; "taxa e gosto baixos juntos pedem uma decisão só, por taxa"; "sem a nota desta semana o gosto baixo da anterior não pede decisão"; "gosto baixo na última semana não pede decisão"; "taxa baixa na última semana pede decisão"; "decisões seguem a ordem do plano" |

Os testes montam a entrada com os `builders.ts` existentes, como os blocos R168 e R171 (`weeklyReview.test.ts:231`,
`:456`).

### 10.3 Persistência

N/A.

### 10.4 Design system (`src/ui`)

`src/ui/tokens.ts` (acrescentar, sem mudar o que existe):

```ts
/** Scene band behind the top of the weekly review. */
export const REVIEW_BAND_HEIGHT = 240;
/** Scene strip across the top of a card. */
export const SCENE_STRIP_HEIGHT = 72;
/** Scene thumbnail at the head of the review decision sheet. */
export const DECISION_THUMB_SIZE = 64;
```

`src/ui/components/SceneStrip.tsx` (novo):

```tsx
export interface SceneStripProps {
  /** Without an image, or when it fails to load, the strip is plain surface. */
  source?: ImageSourcePropType | null;
  focus: SceneFocus;
  children?: ReactNode;
}

/** Scene band across the top of a card, darkened at the left so the text over it stays readable. */
export function SceneStrip({ source, focus, children }: SceneStripProps) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={styles.strip}>
      {source != null && !failed ? (
        <>
          <SceneImage source={source} focus={focus} onFailed={() => setFailed(true)} />
          <SceneCardVeil />
        </>
      ) : null}
      <View style={styles.content}>{children}</View>
    </View>
  );
}
// strip: { height: SCENE_STRIP_HEIGHT, backgroundColor: colors.surface, overflow: "hidden" }
// content: { paddingHorizontal: space[3] + 2, paddingTop: space[3], gap: space[1] }
```

`src/ui/components/StatTile.tsx`:

```diff
-  tone?: "default" | "gold";
+  /** Gold for XP, accent for something that asks for action. */
+  tone?: "default" | "gold" | "accent";
 ...
-    <AppText variant="heading" style={[styles.value, tone === "gold" && styles.gold]}>
+    <AppText variant="heading" style={[styles.value, tone === "gold" && styles.gold, tone === "accent" && styles.accent]}>
 ...
+  accent: { color: colors.accent },
```

`src/ui/components/OptionRow.tsx`:

```diff
 export interface OptionRowProps {
   label: string;
+  /** danger: the label in red, for a choice that takes something out of the plan. */
+  tone?: "default" | "danger";
 ...
-        <AppText variant="bodyStrong">{label}</AppText>
+        <AppText variant="bodyStrong" tone={tone === "danger" ? "danger" : "default"}>{label}</AppText>
```

(`AppText` já tem `tone="danger"`, usado em `result.tsx:44`.)

`src/ui/components/CelebrationScreen.tsx`:

```diff
   action: CelebrationAction;
+  /** Drawn under the button: a text action or a short note. */
+  afterAction?: ReactNode;
 }
 ...
           <Button … />
+          {afterAction}
         </View>
```

`src/ui/index.ts`: `export * from "./components/SceneStrip";` na ordem alfabética.

### 10.5 Telas e features

Árvore:

```
app/review/
  index.tsx                 ← reescrito: abertura (ReviewIntro)
  result.tsx                ← reescrito: WeeklyReview + folha
src/features/review/
  reviewScene.ts            ← novo: REVIEW_SCENE_QUEST = "plan_day"
  ReviewBand.tsx            ← novo: faixa do topo (SceneHero em REVIEW_BAND_HEIGHT)
  ReviewQuestCard.tsx       ← novo: faixa + resultado + escolha + notas
  DecisionList.tsx          ← novo: rótulo "N decisões" + DecisionRow por quest
  DecisionSheet.tsx         ← novo: folha LowQuest
  useWeeklyReview.ts        ← + opening
  useReviewResult.ts        ← + prompts, totalWeeks
  useReviewText.ts          ← + textos da abertura, das decisões e da folha
  ReviewNotesCard.tsx       ← removido
  ReviewResultCard.tsx      ← removido (OUTCOME_COLORS e sameDecision vão para ReviewQuestCard/DecisionSheet)
```

`useWeeklyReview.ts`:

```diff
+export interface ReviewOpening {
+  questCount: number;
+  /** Whole-week percent; null when nothing was scheduled. */
+  percent: number | null;
+  /** Quests below the rate band: the liking part needs this week's rating, which comes later. */
+  decisionCount: number;
+  /** null in the last week of the program. */
+  nextWeekNumber: number | null;
+}
 type LoadState =
   …
-  | { status: "ready"; pending: PendingReview; preview: WeekReviewResult };
+  | { status: "ready"; pending: PendingReview; preview: WeekReviewResult; opening: ReviewOpening };
 …
-        setState({ status: "ready", pending: data.loaded.pending, preview: data.preview });
+        setState({
+          status: "ready",
+          pending: data.loaded.pending,
+          preview: data.preview,
+          opening: {
+            questCount: data.preview.quests.length,
+            percent: ratePercent(data.preview.done, data.preview.scheduled),
+            decisionCount: decisionPrompts(data.preview).length,
+            nextWeekNumber: data.preview.nextWeek?.weekNumber ?? null,
+          },
+        });
```

Se nada mais usar `preview` depois da troca, o `/develop` pode tirá-lo do estado.

`useReviewResult.ts`:

```diff
+      /** Quests the person is asked about, live with the ratings. */
+      prompts: readonly DecisionPrompt[];
+      /** Weeks in the program, for "week N of M". */
+      totalWeeks: number;
 …
+        prompts: decisionPrompts(result),
+        totalWeeks: lastWeekNumber(loaded.input.program),
```

`useReviewText.ts` ganha (nomes indicativos):

- `percentValue(percent: number | null): string`: "86%" ou "—".
- `cardRate(done, scheduled)`: "4 de 4 · 100%" ou `review.rateNone`.
- `decisionLine(prompt)`: frase da linha, com `ASK_MAX_RATE` e `ASK_WEEKS` (`low_rate`) ou `SWAP_MAX_LIKING` e
  `SWAP_WEEKS` (`low_liking`), como `askTitle` e `swapTitle` fazem hoje (`useReviewText.ts:102-103`).
- `decisionEyebrow(reason)`, `decisionBody(reason)`.
- `choice(decision)`: "Pausar", "Remover", "Trocar por X", "Manter como está".

`app/review/index.tsx` (esboço):

```tsx
const { pending, opening } = review;
return (
  <CelebrationScreen
    backdrop={<CelebrationBackdrop source={questScene(REVIEW_SCENE_QUEST)} focus={questSceneFocus(REVIEW_SCENE_QUEST)} veil="graduation" />}
    align="start"
    eyebrow={t("review.opening.eyebrow", { week: pending.weekNumber })}
    eyebrowTone="accent"
    title={t("review.opening.title")}
    body={opening.nextWeekNumber === null ? t("review.opening.bodyLast") : t("review.opening.body", { week: opening.nextWeekNumber })}
    action={{ label: t("review.opening.start"), onPress: () => router.push("/review/result") }}
    afterAction={pending.canDefer ? (
      <>
        <Button variant="ghost" label={t("review.later")} onPress={review.later} />
        <AppText variant="small" tone="muted" style={centered}>{t("review.laterHint")}</AppText>
      </>
    ) : null}
  >
    <View style={styles.tiles}>
      <StatTile label={t("review.opening.quests")} value={String(opening.questCount)} />
      <StatTile label={t("review.opening.rate")} value={text.percentValue(opening.percent)} />
      <StatTile label={t("review.opening.decisions")} value={String(opening.decisionCount)} tone={opening.decisionCount > 0 ? "accent" : "default"} />
    </View>
  </CelebrationScreen>
);
```

Os ramos `loading`, `error` e `none` continuam como hoje (`index.tsx:21-25`).

`app/review/result.tsx` (esboço):

```tsx
const [deciding, setDeciding] = useState<QuestId | null>(null);
const prompt = review.prompts.find((candidate) => candidate.questId === deciding) ?? null;
…
<Screen scroll backdrop={<ReviewBand />} footer={/* igual a hoje */}>
  <View style={styles.heading}>
    <AppText variant="label" tone="accent" style={styles.upper}>{t("review.week.eyebrow", { week, total: review.totalWeeks })}</AppText>
    <AppText variant="title" accessibilityRole="header">{t("review.week.title")}</AppText>
    <AppText variant="label" tone="muted">{text.range(pending.week.startDate, pending.lastDay)}</AppText>
    <AppText tone="muted">{t("review.intro")}</AppText>
  </View>
  <View style={styles.tiles}>
    <StatTile label={t("review.week.rate")} value={text.percentValue(totalPercent)} />
    <StatTile label={t("review.week.bonus")} value={…} tone={review.weekXp > 0 ? "gold" : "default"}>
      {review.weekXp > 0 ? null : <AppText variant="small" tone="muted">{text.noWeekXp()}</AppText>}
    </StatTile>
  </View>
  {result.nextWeek === null ? <AppText tone="muted">{t("review.result.lastWeek")}</AppText> : null}
  <DecisionList prompts={review.prompts} text={text} decisionOf={review.decisionOf} disabled={busy} onOpen={setDeciding} />
  {cards.map((card) => (
    <ReviewQuestCard key={card.questId} card={card} text={text} graduationXp={…} decision={review.decisionOf(card.questId)}
      notes={notes[card.questId] ?? NO_NOTES} disabled={busy} onNote={(field, value) => setNote(card.questId, field, value)} />
  ))}
  {/* SuggestionCard como hoje */}
  <DecisionSheet visible={prompt !== null && !busy} prompt={prompt} text={text}
    decision={prompt ? review.decisionOf(prompt.questId) : KEEP}
    swapOptions={prompt ? review.cards… swapOptions : []} freeSwaps={prompt ? review.swapOptions(prompt.questId) : []}
    onDecide={(decision) => { if (prompt) review.decide(prompt.questId, decision); setDeciding(null); }}
    onClose={() => setDeciding(null)} />
</Screen>
```

As notas vêm do `useReviewSession` (`notes`, `setNote`), como o `useWeeklyReview` faz hoje (`useWeeklyReview.ts:31-32`).
Se ficar mais limpo, o `useReviewResult` pode devolver `notes` e `setNote` junto; a regra é a tela não ler o Zustand
direto.

`DecisionSheet` (esboço das opções, na ordem do artboard):

```ts
const options = [
  ...(prompt.reason === "low_rate" ? [{ decision: { kind: "pause" }, label: …, description: … }] : []),
  ...card.swapOptions.map((to) => ({ decision: { kind: "swap", to }, label: t("review.swap.to", { quest }), description: free ? swapDetail : swapTaken, disabled: !free })),
  ...(prompt.reason === "low_rate" ? [{ decision: { kind: "remove" }, label: …, description: …, tone: "danger" }] : []),
];
// cada uma vira <OptionRow selected={sameDecision(option.decision, decision)} …/>; embaixo, <Button variant="ghost" label={keep} />
```

`OUTCOME_COLORS` e `sameDecision` saem do `ReviewResultCard.tsx:21-32` para os arquivos que os usam, sem mudança.

### 10.6 i18n

pt-BR (en com a mesma estrutura). Chaves novas dentro de `review`:

```ts
review: {
  opening: {
    eyebrow: "Semana {{week}} fechou",
    title: "Hora da revisão",
    body: "Duas notas por quest, as duas opcionais. Com elas o app ajusta as metas da semana {{week}}.",
    bodyLast: "Duas notas por quest, as duas opcionais. É a última semana do programa.",
    quests: "Quests",
    rate: "Conclusão",
    decisions: "Decisões",
    start: "Começar a revisão",
  },
  week: {
    eyebrow: "Revisão · semana {{week}} de {{total}}",
    title: "Semana fechada",
    rate: "Conclusão",
    bonus: "Bônus",
    bonusValue: "+{{xp}}",
    noValue: "—",
  },
  card: {
    rate: "{{done}} de {{scheduled}} · {{percent}}%",
    choice: "Sua escolha: {{choice}}",
  },
  decisions: {
    label_one: "{{count}} decisão",
    label_other: "{{count}} decisões",
    low_rate: "{{quest}} ficou abaixo de {{percent}}% por {{weeks}} semanas.",
    low_liking: "{{quest}} teve nota de gosto {{max}} ou menos por {{weeks}} semanas.",
    rowA11y: "Decidir sobre {{quest}}",
  },
  decisionSheet: {
    a11y: "Decidir sobre {{quest}}",
    eyebrow: {
      low_rate: "Abaixo de {{percent}}% por {{weeks}} semanas",
      low_liking: "Gosto {{max}} ou menos por {{weeks}} semanas",
    },
    title: "O que fazer com {{quest}}?",
    body: {
      low_rate: "Do jeito que está, a quest não vem acontecendo. Escolha um caminho:",
      low_liking: "Dá para trocar por outra quest do mesmo pilar:",
    },
    pause: "Pausar",
    pauseDetail: "Sai da Hoje depois desta revisão e fica como pausada.",
    swapDetail: "Outra quest do mesmo pilar.",
    swapTaken: "Já escolhida em outra troca ou na sugestão.",
    remove: "Remover do plano",
    removeDetail: "Sai do plano de vez. O histórico fica guardado.",
    keep: "Manter como está",
  },
}
```

en (referência de tradução): `opening.eyebrow` "Week {{week}} closed", `title` "Review time", `body` "Two ratings per
quest, both optional. They set the goals for week {{week}}.", `bodyLast` "Two ratings per quest, both optional. This is
the last week of the program.", `quests` "Quests", `rate` "Done", `decisions` "Decisions", `start` "Start the review";
`week.eyebrow` "Review · week {{week}} of {{total}}", `title` "Week closed", `rate` "Done", `bonus` "Bonus";
`card.choice` "Your choice: {{choice}}"; `decisions.label_one` "{{count}} decision", `label_other` "{{count}}
decisions"; `decisionSheet.title` "What to do with {{quest}}?", `keep` "Keep as is", `remove` "Remove from the plan".
O `/develop` completa o resto com a skill `/i18n-sync`.

Chaves existentes que continuam: `review.later`, `review.laterHint`, `review.intro`, `review.range`, `review.rateNone`,
`review.finishedNote`, `review.automaticity.*`, `review.liking.*`, `review.result.*` (menos `title`), `review.outcomes.*`,
`review.holds.*`, `review.swap.to`, `review.swap.choiceA11y`, `review.suggestion.*`, `review.reminder.*`,
`review.error.*`.

Chaves que ficam sem uso e saem nos dois idiomas (o `/develop` confirma com `rg` antes de tirar): `review.title`,
`review.showResult`, `review.result.title`, `review.ask.*` (os textos passam para `decisionSheet`), `review.swap.title`,
`review.swap.toTaken`, `review.swap.groupA11y`. Se `askTitle` e `swapTitle` do `useReviewText` ficarem sem uso, saem
junto.

O eyebrow é escrito em caixa normal; a tela põe em caixa alta pelo estilo, como o `CelebrationScreen` faz
(`CelebrationScreen.tsx:88-92`).

### 10.7 Documentação no mesmo diff

- `docs/SCREENS.md` § 2: `ReviewIntro` → rota `review` (só a abertura); `WeeklyReview` → rota `review/result`, "notas,
  resultado e decisões na mesma tela"; `LowQuest` → "folha na `review/result`; por taxa: pausar, trocar, remover ou
  manter; por gosto: trocar ou manter". Nenhum fluxo novo.
- `AGENTS.md` § Design system: `SceneStrip` na lista de componentes base; `StatTile` com `tone="accent"`; `OptionRow`
  com `tone="danger"`; `CelebrationScreen` com `afterAction`.
- `docs/PENDING.md`: P19 em "Aberto".

### 10.8 Ordem de implementação e commits

Pré-condição: o `/develop` da `celebrations` terminou e o `CelebrationScreen` e o `CelebrationBackdrop` estão no disco
com as props que este plano usa (`backdrop`, `align`, `eyebrow`, `eyebrowTone`, `title`, `body`, `children`, `action`,
`veil="graduation"`). Se o `/review` dela tiver mudado essas props, adaptar sem duplicar o componente.

| # | Commit | Arquivos |
|---|---|---|
| 1 | `feat(engine): list the quests a weekly review asks the person to decide about` | `src/engine/progression/choices.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/weeklyReview.test.ts` |
| 2 | `feat(ui): add a scene strip and accent and danger tones to tiles and options` | `src/ui/components/SceneStrip.tsx`, `src/ui/components/StatTile.tsx`, `src/ui/components/OptionRow.tsx`, `src/ui/tokens.ts`, `src/ui/index.ts` |
| 3 | `feat(ui): let the celebration layout show something under its button` | `src/ui/components/CelebrationScreen.tsx` |
| 4 | `feat(app): open the weekly review on its own intro screen` | `app/review/index.tsx`, `src/features/review/useWeeklyReview.ts`, `src/features/review/reviewScene.ts` |
| 5 | `feat(app): rate and decide each quest on a single review screen` | `app/review/result.tsx`, `src/features/review/{ReviewBand,ReviewQuestCard,DecisionList,DecisionSheet}.tsx`, `src/features/review/{useReviewResult,useReviewText}.ts`, remoção de `ReviewNotesCard.tsx` e `ReviewResultCard.tsx` |
| 6 | `feat(i18n): add the review intro, decision and sheet texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 7 | `docs(docs): document the review intro, the decision sheet and the scene strip` | `docs/SCREENS.md`, `AGENTS.md` (o `project` do AGENTS.md é `claude`: separar em `docs(claude)` se o `/review` preferir), `docs/PENDING.md` |
| 8 | `docs(features): review-polish` | `docs/features/review-polish/` |

`pnpm gates` no fim do `/develop`.

### 10.9 Arquivos compartilhados com outras features

| Arquivo | `celebrations` | `onboarding-polish` | Esta feature |
|---|---|---|---|
| `src/ui/components/CelebrationScreen.tsx` | cria | só lê (D351 dela) | prop opcional `afterAction` (colisão: editar depois do `/develop` da `celebrations`) |
| `src/ui/components/StatTile.tsx` | acrescentou `icon` | não | `tone="accent"` (colisão leve, aditiva) |
| `src/ui/tokens.ts` | tokens da celebração | tokens do céu e do personagem | 3 tokens (colisão aditiva) |
| `src/ui/index.ts` | exporta componentes novos | exporta componentes novos | 1 linha (colisão aditiva; `contends_on` da spec) |
| `src/i18n/pt-BR.ts`, `en.ts` | `celebrate.*` | `onboarding.*` | `review.*` (colisão aditiva, áreas distintas) |
| `docs/SCREENS.md`, `AGENTS.md`, `docs/PENDING.md` | sim | sim | sim (colisão aditiva) |
| `src/engine/progression/index.ts` | não | não | 3 exports (já modificado no working tree pela auditoria) |
| `src/ui/components/OptionRow.tsx` | não | não | `tone` (arquivo da `today-visual`, sem commit) |
| `src/features/review/useSaveReview.ts` | edita (`celebrateReview`) | não | **não toca** (D387) |
| `app/review/result.tsx` | "não muda" (§10.6 dela) | não | reescreve (sem colisão) |
| `src/ui/components/Screen.tsx`, `Scene.tsx` | `Scene.tsx` sim | os dois | só lê (sem colisão) |
| `app/(onboarding)/plan-review.tsx` | não | edita | não toca |

### 10.10 Pontos de extensão

- `insight-profile-polish`: `SceneStrip` serve a cards com faixa de cena.
- `onboarding-polish` (Q123 b): `afterAction` do `CelebrationScreen` resolve a legenda abaixo do botão das boas-vindas.
- Se a Q130 decidir que pausar volta sozinho, só o texto `pauseDetail` muda aqui; a volta é motor.

---

## Pendências manuais

Estas pendências não são código. O `/test` marca os pontos abaixo como 🔒 e não reprova a entrega por eles.

- **P19 (nova). Ver a revisão nova no Expo Go** 🔒. Quando: depois do merge, junto com a P17 da `celebrations` (a
  revisão abre as celebrações ao confirmar). Por quê: o navegador não tem barra de status, recorte da tela, VoiceOver,
  "Reduzir movimento" do iOS nem o `Modal` nativo da folha. Como:
  1. `pnpm start`, abrir no Expo Go num dia em que a revisão está pendente (Dia 8, 15…).
  2. Abertura: a cena de `plan_day` vai até o topo, atrás da barra de status; o texto e os tiles ficam legíveis; "Agora
     não" só no dia seguinte ao fim da semana.
  3. `WeeklyReview`: a faixa do topo fica atrás da barra de status sem cobrir o título; as faixas dos cards mostram a
     cena certa.
  4. Com uma quest abaixo de 25% por 2 semanas: tocar na linha da decisão abre a folha subindo de baixo; com VoiceOver,
     a linha é anunciada como botão ("Decidir sobre …") e cada opção como rádio, com o subtítulo como dica; o gesto de
     escape fecha a folha.
  5. Com "Reduzir movimento" ligado, a folha aparece sem subir.

Sem reinstalação, sem permissão nova, sem migration, sem backup antes de abrir a versão nova. Rollback: reverter os
commits basta; nenhum dado novo é gravado.

## Perguntas em aberto

| # | Pergunta | Opções | Adotada (e por quê) | Se mudar |
|---|---|---|---|---|
| Q129 | A revisão pode ser adiada até você revisar, com aviso na Hoje, como no artboard `ReviewIntro`? (é a Q63 da `weekly-review`, repetida pela spec) | (a) manter a regra atual: adiar só no dia seguinte ao fim da semana, na sessão; (b) adiar sempre, com aviso na Hoje até revisar | (a), recomendação da spec. É regra do motor sem origem no `PRODUCT-SPEC.md`; o texto da abertura segue o código (D369). | (b) muda `pendingReview`/`useReviewGate` e o texto `review.laterHint`; spec à parte, com a regra escrita no `PRODUCT-SPEC.md` § Progressão. |
| Q130 | "Pausar" deveria trazer a quest de volta sozinha depois de uma semana, como diz o artboard `LowQuest`? | (a) não: a pausa só tira a quest da Hoje, e o texto não promete volta; (b) sim: o motor reativa a quest pausada na revisão seguinte | (a) (D374). Hoje nenhum código reativa uma quest pausada; prometer a volta seria um texto falso. Regra sem origem fica conservadora. | (b) pede regra nova no `PRODUCT-SPEC.md` § Progressão (texto proposto: "Pausar tira a quest do plano por uma semana; na revisão seguinte ela volta com a meta em que parou") e mudança no motor; o `pauseDetail` muda junto. |
| Q131 | O topo da `WeeklyReview` mostra o tile "XP" com o XP ganho na semana, como o artboard? | (a) não, só conclusão e bônus; (b) sim, somando o extrato de XP da semana | (a) (D380). O corte não pede, e a entrada da revisão não tem esse número. | (b): ler o total de XP do intervalo da semana no `loadReviewInput` (repositório de XP) e um terceiro `StatTile` dourado. |
| Q132 | Pausar e remover ficam quase iguais para quem usa o app (os dois tiram a quest; nenhum volta). Vale manter as duas opções na folha? | (a) manter as duas, como a tabela do `PRODUCT-SPEC.md` § Progressão pede; (b) mostrar só remover até a Q130 ser decidida | (a). O `PRODUCT-SPEC.md` lista as duas, e o status gravado é diferente (`paused` × `removed`). | (b): tirar a opção da folha; o motor continua aceitando. |
