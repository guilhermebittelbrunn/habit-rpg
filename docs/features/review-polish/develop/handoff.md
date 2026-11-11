# Handoff: review-polish

Implementação do plano `analyze/plan.md` sobre o working tree que já tinha a auditoria, a `quest-card-scenes`, a
`today-visual`, a `quest-detail`, a `celebrations` e a `onboarding-polish` sem commit. Nada dessas features foi
revertido. Nenhuma branch criada, nenhum commit feito, índice vazio (`git diff --cached --stat` sem saída).

## Blueprint → arquivos

| Bloco do plano | Arquivos |
|---|---|
| Motor, R224 (§10.1) | `src/engine/progression/choices.ts` (`DecisionReason`, `DecisionPrompt`, `decisionPrompts`), `src/engine/progression/index.ts` (3 exports), `src/engine/__tests__/weeklyReview.test.ts` (bloco "decisões da revisão (R224)") |
| Design system (§10.4) | `src/ui/tokens.ts` (`REVIEW_BAND_HEIGHT`, `SCENE_STRIP_HEIGHT`, `DECISION_THUMB_SIZE`, `DECISION_DOT_SIZE`), `src/ui/components/SceneStrip.tsx` (novo), `StatTile.tsx` (`tone="accent"`), `OptionRow.tsx` (`tone`), `CelebrationScreen.tsx` (`afterAction`), `src/ui/index.ts` |
| Abertura `ReviewIntro` | `app/review/index.tsx` (reescrito), `src/features/review/useWeeklyReview.ts` (`opening`), `src/features/review/reviewScene.ts` (novo) |
| Tela única `WeeklyReview` + folha `LowQuest` | `app/review/result.tsx` (reescrito), `src/features/review/{ReviewBand,ReviewQuestCard,DecisionList,DecisionSheet}.tsx` (novos), `useReviewResult.ts` (`prompts`, `totalWeeks`, `notes`, `setNote`), `useReviewText.ts` |
| Removidos | `src/features/review/ReviewNotesCard.tsx`, `src/features/review/ReviewResultCard.tsx` |
| i18n (§10.6) | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| Docs (§10.7) | `docs/SCREENS.md` § 2, `AGENTS.md` § Design system, `docs/PENDING.md` (P19) |
| Q123 b da `onboarding-polish` | `app/(onboarding)/welcome.tsx` |

`useSaveReview.ts` ficou fora do diff, como pede a D387. Ele já enfileira as celebrações (código da `celebrations`) e a
confirmação continua a mesma.

## Regras do motor

| Regra | Constantes | Teste |
|---|---|---|
| R224: a revisão pede decisão sobre a quest com `askToChange` (motivo `low_rate`) ou com alternativas de troca sem `askToChange` (motivo `low_liking`); uma entrada por quest, na ordem de `result.quests` | `ASK_MAX_RATE`, `ASK_WEEKS`, `SWAP_MAX_LIKING`, `SWAP_WEEKS` (existentes, usadas por `reviewWeek`; `decisionPrompts` só lê o resultado) | `pnpm exec vitest run src/engine/__tests__/weeklyReview.test.ts -t "R224"` → 7 passed (48 skipped) |

Os sete casos são os do §7 do plano: taxa baixa, gosto baixo com alternativa, os dois juntos (uma entrada só, por
taxa), gosto baixo só na semana anterior (nada), gosto baixo na última semana (nada), taxa baixa na última semana
(`low_rate`) e ordem igual à de `result.quests`, com o array invertido provando que a função segue o array.

No caso da última semana, a fixture usa nenhuma conclusão em vez de uma. A semana 10 tem só 3 dias agendados por quest
(medido com um teste descartável: `[["water",3],["social_media",3],["reading",3]]`), então 1 de 3 dá 33% e não pede
decisão. O teste traz essa explicação num comentário.

## Schema

Nenhuma migration, nenhuma tabela ou coluna. As escolhas gravadas são as mesmas de antes (`applyReviewChoices`).

## Códigos de erro e i18n

Nenhum código de erro novo. Chaves novas em pt-BR e en: `review.opening.*`, `review.week.*`, `review.card.*`,
`review.decisions.*` (plural `label_one`/`label_other`), `review.decisionSheet.*`.

Chaves removidas nos dois idiomas, depois de conferir com `rg` que nada mais as usa: `review.title`,
`review.showResult`, `review.rate`, `review.result.title`, `review.result.total`, `review.result.weekXp`,
`review.ask.*`, `review.swap.title`, `review.swap.toTaken`, `review.swap.groupA11y`. `askTitle` e `swapTitle` saíram do
`useReviewText`.

Paridade: `pnpm exec vitest run src/i18n` → 6 arquivos, 40 testes passando. O `en.ts` é tipado pelo `pt-BR.ts`, então
`pnpm typecheck` também cobre chave faltando.

## Desvios do plano

1. **Chaves a mais removidas.** O plano não listava `review.rate`, `review.result.total` e `review.result.weekXp`, mas
   as três ficaram sem uso: a conclusão por quest passou a usar `review.card.rate` ("4 de 4 · 100%") e o total e o
   bônus viraram tiles.
2. **Chaves a mais criadas.** `review.week.percent` ("{{percent}}%") e `review.week.bonusValue` ("+{{xp}}") para não
   montar o valor dos tiles com texto solto.
3. **Token a mais.** `DECISION_DOT_SIZE = 8` para o ponto laranja da linha de decisão, que o plano não nomeou.
4. **`SceneStrip` com `minHeight`.** O plano dava altura fixa de 72. Um nome longo de quest quebra em duas linhas e a
   linha da conclusão seria cortada; com `minHeight` a faixa cresce. Sem nome longo, a faixa fica nos mesmos 72.
5. **Espaço entre o botão e o `afterAction`.** O `CelebrationScreen` agrupa o botão e o `afterAction` numa `View` com
   `gap` de 8, como no artboard `ReviewIntro`, em vez do `gap` de 20 do bloco de baixo. Sem `afterAction` o layout das
   celebrações não muda (a `View` tem um filho só).
6. **`useWeeklyReview` mais enxuto.** Saíram `preview`, `notes` e `setNote`, que só a tela antiga de notas usava. As
   notas agora vêm do `useReviewResult`, e a tela não lê o Zustand direto.
7. **Q123 b aplicada.** A legenda `welcome.caption` das boas-vindas saiu de `children` e foi para `afterAction`, abaixo
   do botão "Começar", como no artboard `Welcome`. O texto não mudou. O smoke confirmou a ordem (ver "Validação").

Nenhuma decisão do plano estava errada. Conferi no disco o que o plano assumia: `CelebrationScreen` com as props
usadas, `CelebrationBackdrop` com `veil="graduation"`, `StatTile` com `icon` e rótulo de uma linha, `OptionRow`,
`Sheet` com "reduzir movimento". As guardas `CELEBRATION_PRESS_GUARD_MS` e `REPEAT_PRESS_GUARD_MS` estão em
`tokens.ts` e ficam no `CelebrationHost` e nas telas do onboarding, fora do `CelebrationScreen`; esta feature não as
toca.

## Caminhos degradados (por leitura do código)

- Revisão sem decisões: `DecisionList` devolve `null` e o bloco some; o tile de decisões da abertura mostra "0" em cor
  neutra.
- Quest sem cena: `SceneStrip` e `SceneThumb` ficam em superfície lisa; `ReviewBand` usa o `SceneHero`, que pinta a
  superfície sob o véu.
- `canDefer` falso: `afterAction` recebe `null`, sem "Agora não" e sem o aviso.
- Reduzir movimento: a folha usa o `Sheet`, que pula a animação com `useReducedMotion()`.
- Salvando: linhas de decisão, escalas e sugestão desabilitadas; a folha não abre porque o `prompt` vira `null` com
  `busy`.

Só o caminho com `canDefer` verdadeiro e o com decisões foram vistos no smoke. O resto fica para o `/test`.

## Decisões em aberto e bloqueios

Sem bloqueio. As perguntas do plano continuam abertas, com a opção adotada no código: Q129 (adiar só no dia seguinte),
Q130 (pausar não promete volta), Q131 (sem tile de XP), Q132 (pausar e remover na folha).

## Validação

- `pnpm gates`: `biome check .` "Checked 372 files … No fixes applied."; `tsc --noEmit` sem erro; Vitest 54 arquivos,
  1184 testes passando.
- Smoke local, só para seguir em frente (não vale como validação): a 8081 estava livre, subi `CI=1 pnpm web`, sessão
  `agent-browser` com perfil temporário e o init script do relógio, questionário respondido com a primeira opção, relógio
  adiantado 7 e depois 14 dias. A abertura da semana 1 mostrou "WEEK 1 CLOSED", tiles 4 / 0% / 0, "Not now" e o aviso;
  a tela da revisão mostrou o cabeçalho "REVIEW · WEEK 1 OF 10", os tiles e um card por quest com as escalas. Na
  semana 2 (0% nas duas semanas) a abertura mostrou 4 decisões e a revisão quatro linhas "Decide about …"; a folha de
  "Drink water" abriu com Pausar, uma troca, Remover e "Keep as is"; escolher Pausar fechou a folha e mostrou "Your
  choice: Pause" na linha e no card, sem a linha da semana seguinte. `agent-browser errors` e o console sem erro. Nas
  boas-vindas, `innerText` mostrou a legenda depois de "Start". No fim: sessão fechada, `pnpm web` e `expo start` mortos
  pelo PID, `lsof -ti tcp:8081` vazio, perfil apagado, nenhum screenshot.

## A verificar no `/test`

- Cor dos tiles: decisões em laranja quando > 0 e neutro com 0; bônus dourado quando > 0. Repro: T1 e T4 do plano,
  lendo o `color` calculado do valor.
- T2: Dia 9 sem "Agora não" e sem o aviso.
- T5: decisão por gosto aparecendo e sumindo ao vivo com a nota de gosto; a folha só com trocas e "Manter como está".
- T6: véu e Esc fecham a folha sem mudar a escolha; "Manter como está" volta para manter.
- T7: troca tomada desabilitada com "Já escolhida em outra troca ou na sugestão."
- T8: corpo de última semana na abertura e folha sem trocas na semana 10.
- T9: linhas, escalas e sugestão desabilitadas durante a gravação.
- T10: graduação continua abrindo "Hábito formado" depois de confirmar.
- T11: 375 × 667 nos dois idiomas, três tiles numa linha, a abertura rolando até "Agora não", a folha rolando até
  "Manter como está"; nome longo de quest na faixa do card (desvio 4).
- Voltar da revisão para a abertura e entrar de novo mantém notas e escolhas.
- pt-BR inteiro (o smoke só viu en).
- Faixa e cena atrás da barra de status, VoiceOver e "Reduzir movimento": só no iPhone (P19).

## Pendências manuais

P19, "Ver a revisão nova no Expo Go", copiada para `docs/PENDING.md` em "Aberto", no formato do arquivo.
