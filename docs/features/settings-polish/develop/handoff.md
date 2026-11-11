# Handoff: settings-polish

Plano: [`analyze/plan.md`](../analyze/plan.md). Implementado sobre o working tree com a auditoria e as features
`quest-card-scenes`, `today-visual`, `quest-detail`, `celebrations`, `onboarding-polish`, `review-polish` e
`insight-profile-polish`, todas sem commit. Nenhum arquivo dessas features foi revertido.

Numeração: antes deste handoff, o `plan.md` e o `STATE.md` passaram por Q140→Q145, Q141→Q146, Q142→Q147, Q143→Q148,
D400→D412 e D401→D413. As D402 a D411 mantiveram o número, como pedido. Como D402 e D403 colidiam com as do plano da
`insight-profile-polish` (`docs/features/insight-profile-polish/analyze/plan.md:117-120`), o `/review` as renumerou para
D414 e D415 no `plan.md`, no `STATE.md` e neste handoff.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| health | `src/health/types.ts` | tipo `HealthSource` e campo `readonly source` na interface `HealthProvider` |
| health | `src/health/HealthProvider.ts` | reexporta `HealthSource` |
| health | `src/health/MockHealthProvider.ts` | `source = "simulated"` |
| health | `src/health/__tests__/MockHealthProvider.test.ts` | 2 casos novos |
| ui | `src/ui/tokens.ts` | `DIALOG_RADIUS = 20`, depois de `SHEET_MAX_HEIGHT_RATIO` |
| ui | `src/ui/components/ConfirmDialog.tsx` | novo |
| ui | `src/ui/index.ts` | export entre `ChoiceList` e `ConsistencyBars` |
| app | `src/features/backup/RedoQuestionnaireCard.tsx` | o botão abre o diálogo; o "Refazer" do diálogo fecha e chama `redo.start()` |
| app | `src/features/settings/useHealthSource.ts` | novo |
| app | `src/features/settings/HealthSourceCard.tsx` | novo |
| app | `app/settings.tsx` | card do Apple Health entre `AnchorTimeList` e `BackupCard` |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `settings.health.*` depois de `anchorTimes`; `settings.redo.confirm.*` |
| docs | `docs/SCREENS.md` | `Settings` diz "Apple Health (fonte dos dados)"; `RedoQuestionnaire` virou "diálogo em `settings` (`ConfirmDialog`)"; o padrão "Diálogo de confirmação" cita o `ConfirmDialog` |
| docs | `AGENTS.md` | § Saúde: campo `source`; § Design system: `ConfirmDialog` ao lado do `Sheet` |
| docs | `docs/PENDING.md` | P25 em "Aberto", antes do item das artes extras |

`useRedoQuestionnaire.ts` e `useReminderSettings.ts` não foram tocados. O `Sheet` também não.

## Regras do motor

Nenhuma. Sem mudança em `src/engine`.

## Saúde

| Comportamento | Onde | Teste |
|---------------|------|-------|
| `source` é `"simulated"` nos 5 cenários do mock | `MockHealthProvider.ts` | "diz que os dados são simulados em todos os cenários" |
| o provider padrão é o simulado | `getHealthProvider()` em `src/health/index.ts` | "o provider padrão é o simulado" |

`pnpm exec vitest run src/health` → 2 arquivos, 27 testes passando. O `HealthKitProvider` da F9 vai ter de declarar
`source = "appleHealth"`; o `typecheck` cobra.

## Schema

Nenhuma migration. Nada muda no dado existente.

## Códigos de erro

Nenhum código novo. As chaves novas (`settings.health.{label,sourceLabel,source.simulated,source.appleHealth,sourceA11y,simulatedHint}`
e `settings.redo.confirm.{title,changes,keeps,untilPlan,confirm,cancel}`) estão nos dois idiomas, com o texto do
§10.7 do plano. Instrumento: `pnpm typecheck` (o `en.ts` é tipado pelo `pt-BR.ts`) e
`pnpm exec vitest run src/i18n src/health` → 9 arquivos, 70 testes passando, paridade incluída.

## Conferência do plano contra o disco

- `useRedoQuestionnaire.start()` já abre `/welcome` (`useRedoQuestionnaire.ts:47`). O destino do "Refazer" é esse.
- Q145 continua valendo. O Perfil virou a ficha do personagem, mas a lista de hábitos formados ainda sai só das quests
  do programa mais recente: `formedHabits(quests)` em `src/features/profile/useProfileOverview.ts:48`, com `quests`
  vindo de `loadProgramState`, que lê `programs.getLatest()`. O texto do diálogo (a lista recomeça) segue certo.
- Q147 continua valendo: `healthRead.noData.body` ainda diz "Dá para conectar o Apple Health depois, em Ajustes."
- O `simulatedHint` foi conferido: só `src/features/onboarding/healthInput.ts` e `src/features/review/loadReviewInput.ts`
  chamam `getHealthProvider()`.
- `AppText variant="heading"` é 18/24 (`tokens.ts:22`); o artboard desenha 20/26. Diferença já prevista no plano (T8).

## Desvios

- **Correção do plano, toque repetido no "Refazer" do diálogo (§5.3).** O plano dizia que o segundo toque sai cedo pelo
  `busyRef` do `useRedoQuestionnaire`. Isso só vale enquanto o `start()` está rodando: o `busyRef` volta a `false`
  logo depois do `router.push`, e um toque que chegue depois disso num diálogo ainda na tela empurraria a tela
  seguinte duas vezes. O `RedoQuestionnaireCard` ganhou a guarda de toque repetido usada no repo
  (`REPEAT_PRESS_GUARD_MS`, mesmo padrão de `welcome.tsx` e `review/index.tsx`). O hook continua sem mudança (D415).
- `ConfirmDialog` usa `role="alertdialog"` e `aria-modal` no `Animated.View`. O plano previa cair para só
  `accessibilityViewIsModal` se o `typecheck` reclamasse; não reclamou, então ficaram os três.
- O export em `src/ui/index.ts` ficou entre `ChoiceList` e `ConsistencyBars` (a `insight-profile-polish` pôs
  `ConsistencyBars` ali depois do plano); a ordem alfabética é a mesma que o plano pedia.

## Decisões em aberto / bloqueios

- Nenhum bloqueio.
- Q145 a Q148 seguem como o plano adotou.
- Numeração: D402 e D403 desta feature colidiam com D402 e D403 da `insight-profile-polish`. Resolvido no `/review`:
  viraram D414 e D415.

## Validação

- `pnpm gates` (Biome + `tsc --noEmit` + Vitest), rodado no fim: saída 0. "Checked 386 files", "Test Files 57 passed
  (57)", "Tests 1230 passed (1230)".
- O primeiro `pnpm gates` falhou no Biome com 2 erros, um deles a ordem de import no teste de saúde;
  `pnpm exec biome check --write` nos arquivos desta feature corrigiu 2 arquivos.

Smoke local, só para seguir adiante (não conta como validação): `CI=1 pnpm web --clear` na 8081, que estava livre, e
`agent-browser` no viewport padrão dele (1280 × 577), em en. Onboarding completo até a Hoje; nos Ajustes o card
"APPLE HEALTH" apareceu com "Simulated"; o diálogo abriu com `role="alertdialog"`, `aria-modal="true"` e
`aria-label="Retake the questionnaire?"`; Cancelar e Esc fecharam sem o texto "You started retaking" (no clique
no véu, o diálogo terminou fechado e sem rascunho, mas não conferi que ele estava aberto antes do clique); dois cliques rápidos no "Retake" levaram a `/welcome` com `history.length` de 4 para 5; o voltar mostrou o
rascunho; "Continue" abriu `/welcome` sem diálogo; "Discard new answers" limpou o rascunho. Servidor derrubado pelo
PID no fim; a 8081 ficou sem listener. Sem screenshot.

Nota para o `/test`: no web, a tela dos Ajustes rola dentro de uma `div`, e o clique do `agent-browser` por ref não
rolou até o botão "Retake the questionnaire" quando ele estava abaixo da dobra (o clique caiu fora e o diálogo não
abriu). Rolar antes com `scrollIntoView` resolveu. É limite da ferramenta, não do app.

## A verificar no `/test`

Todos os T1 a T8 do plano §8, nos viewports 390 × 844 e 375 × 667, pt-BR e en. Em especial:

- T1 com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied`: a linha continua "Simulado".
- T2: Cancelar, véu e Esc não criam rascunho, em pt-BR.
- T4: toque duplo no "Refazer" gera uma navegação só. Repro: abrir o diálogo, dois cliques rápidos no "Refazer",
  conferir `history.length` (+1) e que o voltar leva aos Ajustes.
- T5: no iPhone SE em en, a caixa inteira cabe e os botões ficam visíveis; se o texto passar, rola dentro da caixa.
- T6: sem programa, só o card do Apple Health aparece.
- T7: durante o export, o botão do refazer fica desabilitado e o diálogo não abre.
- T8: diferenças contra os artboards (título 18 pt, caixa centrada, sem coração nem bolinha, "Simulado", frase extra).
- Entrada animada do diálogo (sobe 40 px e aparece) e "reduzir movimento" do navegador: o diálogo aparece parado.

Só no iPhone (🔒, P25): VoiceOver, "Reduzir movimento" do iOS e o `Modal` nativo fechando enquanto a pilha abre as
boas-vindas.

## Pendências manuais novas

- P25, "Ver o diálogo do refazer e o card do Apple Health no Expo Go", já copiada para `docs/PENDING.md` em "Aberto",
  no formato do arquivo.
