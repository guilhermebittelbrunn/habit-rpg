# Revisão: quest-card-scenes

Revisão feita numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Escopo: o código da feature, os
assets, o `AGENTS.md` e o `docs/PENDING.md`. A auditoria do backlog (`specs/`, `docs/features/*/spec.md`) está no mesmo
working tree; ela só foi separada no plano de commits, sem revisão de conteúdo. Nada foi commitado.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-app-delivery` (não protegida) |
| Regex | **inválida**: não segue `<project>/<type>/<title>` |
| Base | `main` em `9795a2a` (o `HEAD` é o mesmo commit; `origin/main` também) |
| Proposta | `feat/quest-card-scenes` (o diff toca engine, ui, app, i18n e assets; regex conferido: válido) |
| Ação nesta rodada | nenhuma. O workspace do Conductor não deixa renomear branch sem pedido do usuário, então a troca fica como pendência do relatório final. |

## Achados

Severidades do `docs/review-checklist.md` § 8.

| Sev. | `arquivo:linha` | Problema | Ação |
|------|-----------------|----------|------|
| 🟡 | `assets/README.md:30` | A tabela dizia que as cenas atuais têm cerca de 760 × 506. `walk_run.webp` tem 1200 × 800; as outras 31 vão de 755 × 501 a 763 × 507 (medido com `file`). | Corrigido. |
| 🟡 | `assets/README.md:157` | O passo 4 mandava trocar `water: null` por `water: waterScene`, mas o registro não tem mais nenhuma entrada `null`. | Corrigido: o texto diz que quest nova precisa da linha no `Record`, senão o `typecheck` falha. |
| 🟡 | `docs/PENDING.md` | A P14 do plano não estava no arquivo. | Copiada para "Aberto", com o passo 6 corrigido (só `walk_run` tem 1200 px). |
| 🟡 | branch | Nome fora do padrão. | Registrado; sem renomear (ver acima). |
| 🟢 | `src/ui/components/QuestCard.tsx:113` | `key={item}` na linha de metadados repetiria a chave se dois itens tivessem o mesmo texto. Os textos possíveis (meta, frequência, estado) não coincidem em pt-BR nem em en. | Nenhuma. |
| 🟢 | `src/features/today/useQuestText.ts:9` | `QuestStatusText.tone` é produzido e ninguém lê; `caption()` e `attributes()` também ficaram sem consumidor. | Nenhuma. O plano (D254) mantém as funções para a `quest-detail` e a `today-visual`. |
| 🟢 | `src/i18n/pt-BR.ts:75-83` | `today.quest.complete`, `undo`, `skip` e `unskip` ficaram sem uso no código. | Nenhuma. A §8 do plano diz que a `today-visual` traz esses textos de volta. |
| 🟢 | `src/ui/components/QuestCard.tsx:140` | O `Pressable` do toque longo não tem `accessibilityRole` nem `accessibilityLabel` (checklist § 4). O bloco agrupa o texto do card como rótulo e expõe a ação "Pular …"; papel de botão seria falso, porque o toque simples não faz nada. | Nenhuma. |
| ✅ | `src/engine/progression/day.ts:106`, `src/engine/types.ts:489` | `frequency` é passagem de um valor que o motor já tinha. Nenhuma regra nova, nenhuma impureza, teste nomeado em `dayBoard.test.ts:281`. | - |
| ✅ | `src/ui/sceneFrame.ts`, `src/ui/color.ts` | Funções puras, sem React Native, testadas em `src/ui/__tests__`. Constantes nomeadas em `tokens.ts`; nenhum hex fora dele. | - |
| ✅ | `src/features/illustrations/scenes.ts` | 36 imports estáticos, `QUEST_SCENE_FOCUS` como `Record<QuestId, SceneFocus>`. Os 13 focos do README conferem com o teste. | - |
| ✅ | `app/(tabs)/today.tsx:68-112` | A rota só monta props: sem regra de negócio. Toque repetido bloqueado por `actions.isSaving` no botão e no toque longo. | - |
| ✅ | i18n | `frequency_one/_other` e `skipHint` nos dois idiomas; as traduções fazem sentido. | - |
| ✅ | comentários | Os 5 comentários novos explicam um porquê (Metro, `react-native-web`, `react-native-svg`, blend). Nenhum aponta para o fluxo. | - |
| ✅ | módulos nativos | Nenhuma dependência nova no `package.json`. | - |

A skill `/code-review` (nível baixo) apontou só os dois primeiros 🟢.

**Corte mínimo da spec.** Tudo entrou, menos a dificuldade no card, que ficou de fora por não ter origem (D252, Q95). A
divergência está registrada no plano.

**Assets.** As 32 cenas e as 4 telas são iguais byte a byte às de `docs/design/scenes/` (`cmp`). Maior cena:
`walk_run.webp`, 62 296 B (limite 100 000). Maior tela: `plan.webp`, 187 284 B (limite 250 000). O `.gitkeep` de
`reference/` ficou.

## Correções aplicadas

- `assets/README.md`: tamanho real das cenas atuais na tabela de formatos; passo 4 sem a menção a `null`.
- `docs/PENDING.md`: item "Abrir a Hoje com as cenas no Expo Go" (P14) em "Aberto".

## Raio de impacto

- `DayQuest.frequency` (campo novo e obrigatório): `questsForDay` é o único produtor; `BoardQuest` herda o campo e
  `buildDayBoard` o repassa. O `typecheck` passou, então nenhum outro lugar monta `DayQuest` à mão.
- `QuestCard` (props trocadas): o único consumidor é `app/(tabs)/today.tsx`.
- `SceneBanner`, `SCENE_SCRIM_OPACITY` e `SCENE_FADE_HEIGHT` (removidos): nenhum uso restante no código.
- `QuestCardStatus` (removido): virou `QuestStatusText` em `useQuestText.ts`, sem outro consumidor.
- `QUEST_SCENE_ASPECT_RATIO` (2,5 para 3/2): só o `SceneImage` usa.
- `ONBOARDING_SCENES` agora com imagens: o fundo aparece nas telas do onboarding que já usavam o `SceneBackdrop`.

## Verificar no `/test`

Afirmações do handoff que a leitura do código não confirma:

1. Recorte no DOM bate com o `coverFrame` (smoke: imagem 341 × 227,33, `top` −21 e −18). Repro: T3 com `push_ups`
   (foco 0,5/0,4) e `walk_run` (0,72/0,12), que o smoke não teve.
2. `aria-checked`/`aria-busy` chegam ao DOM no botão de concluir (desvio 1 do handoff). Repro: T12, `getAttribute` no
   botão da quest feita e durante a gravação.
3. Toque longo de cerca de 800 ms abre o seletor e não abre durante uma gravação. Repro: T7 e T8.
4. Card liso com `{ uri: "missing.webp" }` e com `null`, agora com a quest em A fazer. Repro: T9, receita do plano §10.
5. Frequência "2× por semana" só em quest não diária. Repro: T6, trocando uma quest por uma de 2× ou 3× na revisão do
   plano.
6. Camada `mix-blend-mode: saturation` e `isolation: isolate` na quest feita e na pulada. Repro: T5 e T7.
7. Fundo do onboarding nas 4 telas sem piscar. Repro: T11.
8. pt-BR e iPhone SE 375 × 667, com o card crescendo quando o texto pede. Repro: T14 (o smoke rodou só em inglês).
9. Dia só leitura: sem botão, sem toque longo, texto na largura toda. Repro: T10.

O que só existe no iPhone fica na P14 do `docs/PENDING.md` e vira 🔒 no `/test`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Regra "frequência só abaixo de 7×" fica no hook, sem teste unitário | aberta; coberta pelo T6 do `/test` (telas e hooks não têm teste unitário na v1) |
| `QuestCard` e `SceneImage` sem teste | fora de escopo (componente de tela vai para a passada do `/test`) |
| Regra nova do motor sem teste | nenhuma: o motor não ganhou regra, e a passagem de `frequency` tem teste |

## Decisões em aberto

- Q94 a Q98 do plano continuam como estão; o `/review` não abriu pergunta nova.
- Renomear a branch para `feat/quest-card-scenes` antes do primeiro commit (recomendado), ou criar a branch nova a
  partir da atual. Fica para o usuário.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check`: saída 0, "Checked 301 files … No fixes applied".
- `pnpm typecheck`: saída 0.
- `pnpm test`: não rodado aqui (é do `/test`).

## Plano de commits

Antes do primeiro: `git diff --cached --stat` vazio (conferido nesta revisão). Entre os commits 2 e 6 o teste do
registro fica vermelho, e entre 5 e 7 o `typecheck` também; o estado final é verde.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `feat(engine): expose the week's frequency on day quests` | `src/engine/types.ts`, `src/engine/progression/day.ts`, `src/engine/__tests__/dayBoard.test.ts` |
| 2 | `feat(assets): add the quest and onboarding scenes` | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), remoção de `assets/illustrations/quests/.gitkeep` e `assets/illustrations/onboarding/.gitkeep` |
| 3 | `docs(assets): switch quest scenes to 3:2 with a focus point` | `assets/README.md` |
| 4 | `feat(ui): crop scenes around a focus point` | `src/ui/sceneFrame.ts`, `src/ui/color.ts`, `src/ui/__tests__/sceneFrame.test.ts`, `src/ui/__tests__/color.test.ts` |
| 5 | `feat(ui): quest card with the full scene and a square check` | `src/ui/tokens.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx`, `src/ui/icons/QuestIcons.tsx`, `src/ui/index.ts` |
| 6 | `feat(app): link the scenes and their focus points` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 7 | `feat(app): show the full-scene quest card on Today` | `src/features/today/useQuestText.ts`, `app/(tabs)/today.tsx` |
| 8 | `feat(i18n): frequency and skip hint on the quest card` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 9 | `docs(claude): list the scene components of the quest card` | `AGENTS.md` |
| 10 | `docs(docs): add the Expo Go check for quest scenes to pending items` | `docs/PENDING.md` |
| 11 | `docs(specs): audit the backlog after the v1 screens` | `specs/BACKLOG.md`, `specs/app-icon-splash.md`, `specs/celebrations.md`, `specs/illustrations.md`, `specs/insight-profile-polish.md`, `specs/milestones.md`, `specs/native-healthkit.md`, `specs/onboarding-polish.md`, `specs/quantity-progress.md`, `specs/quest-card-scenes.md`, `specs/quest-detail.md`, `specs/review-polish.md`, `specs/rules-engine.md`, `specs/settings-polish.md`, `specs/today-visual.md` |
| 12 | `docs(features): archive the delivered v1 specs` | remoção de `specs/{onboarding-questionnaire,today-screen,weekly-review,insight-profile,reminders,backup-settings}.md` + `docs/features/{onboarding-questionnaire,today-screen,weekly-review,insight-profile,reminders,backup-settings}/spec.md` |
| 13 | `docs(features): quest-card-scenes` | `docs/features/quest-card-scenes/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`) |

O commit 10 leva também as notas "Conferido em 2026-11-11" da auditoria no `docs/PENDING.md`, porque o arquivo não se
divide sem `git add -p`. Os artefatos dos commits 12 e 13 foram varridos: nenhum token, senha ou dado de saúde real.

Título de PR sugerido: `feat(app): quest card with the full scene`.

Commits realizados: _(o orquestrador preenche)_
