# Handoff do `/develop`: celebrations

Implementação do plano `analyze/plan.md` sobre o working tree da `quest-card-scenes`, da `today-visual` e da
`quest-detail` (sem commit). Rodada autônoma do `/cycle`: nenhuma pergunta ao usuário, nenhuma branch, nenhum commit.

## Blueprint → arquivos

| Bloco do plano | Arquivos |
|----------------|----------|
| §10.1 Engine | `src/engine/constants.ts` (`LEVEL_TIER_START_LEVELS`), `src/engine/xp/level.ts` (`LevelTier`, `levelTier`), `src/engine/xp/xp.ts` (`FullDayInput`, `isFullDay`, `dayBonusXp` passa a usá-la), `src/engine/xp/celebrations.ts` (novo), `src/engine/xp/index.ts`, `src/engine/__tests__/celebrations.test.ts` (novo), `src/engine/__tests__/xp.test.ts` |
| §10.2 Data | `src/data/repositories/SettingsRepository.ts` (duas chaves), `src/data/__tests__/SettingsRepository.test.ts`, `src/data/__tests__/BackupRepository.test.ts` |
| §10.4 Assets | `assets/illustrations/extras/celebration.webp` (40.824 B) e `character_sheet.webp` (78.940 B), copiados de `docs/design/scenes/` sem reprocessar; `assets/README.md` |
| §10.5 UI | `src/ui/tokens.ts`; novos `CelebrationScreen.tsx` (com `CelebrationPortrait`, `portraitSpan` e `CelebrationMedal`), `CelebrationGlow.tsx`, `CroppedImage.tsx`, `LevelBar.tsx` (`LevelBar`, `LevelBadge`), `PopIn.tsx`; alterados `Scene.tsx` (`CelebrationBackdrop`, `useGradientId` exportado), `ProgressBar.tsx` (`tone`), `StatTile.tsx` (`icon`), `Button.tsx` (`gold`), `src/ui/index.ts` |
| §10.6 App, features, estado | `app/_layout.tsx` (monta o `CelebrationHost`), `src/state/celebrations.ts`, `src/features/celebrations/` (`marks.ts`, `celebrateCompletion.ts`, `celebrateReview.ts`, `useCelebrationText.ts`, `CelebrationHost.tsx`, `DayCompleteView.tsx`, `LevelUpView.tsx`, `GraduationView.tsx`, `AttributeRow.tsx`, `__tests__/marks.test.ts`), `src/features/illustrations/scenes.ts` e o teste, `src/features/today/useQuestActions.ts`, `src/features/review/useSaveReview.ts` |
| §10.7 i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` (namespace `celebrate`) |
| §10.8 Docs | `docs/SCREENS.md`, `AGENTS.md` (§ Design system), `assets/README.md`, `docs/PENDING.md` (P17) |

Ficaram fora do diff, como o plano pede: `app/(tabs)/today.tsx`, `useCompletionFeedback.ts`,
`useQuestDetailActions.ts`, `app/quest/[questId]/index.tsx` e `app/review/result.tsx`.

## Regras do motor

Todas em `src/engine/__tests__/celebrations.test.ts`, um `describe` por regra
(`pnpm exec vitest run src/engine/__tests__/celebrations.test.ts` → 36 passed).

| Regra | Constante | Teste |
|-------|-----------|-------|
| R218 faixa de nível | `LEVEL_TIER_START_LEVELS = [1, 5, 9, 13]` | "faixa de nível (R218)": 1→1 … 40→4, abaixo de 1 vale 1, `xpForLevel` 5/9/13 = 1.000/3.240/6.760 |
| R219 subiu de nível | `LEVEL_TIER_START_LEVELS` | "subiu de nível (R219)": sinal de pronto 2.540 → 2.565 dá nível 8, faixa 2, `opensTier: false`; 2.565 → 2.590 não dá; nível 8 já celebrado não repete; 990 → 1.025 abre a faixa 2; 150 → 650 mostra só o 4; marca ausente sem cruzar não dá; marca menor que o nível de antes não muda a base; o evento traz `totalXp`, `levelProgress` e os atributos atuais |
| R220 dia completo (provisória na parte "só hoje", Q114) | nenhuma | "dia completo (R220)": última de hoje dá; não última não dá; ontem não dá; dia já marcado não dá; marca de outro dia não segura; dia sem quest não dá; quest fora da agenda num dia já completo não dá; versão mínima completa o dia |
| R221 ordem | nenhuma | "ordem (R221)": `["day_complete", "level_up"]` |
| R222 revisão (provisória na parte do nível, Q115) | `GRADUATION_XP` (existe) | "revisão (R222)": vaga aberta com 200 XP; sugestão aceita ocupa a vaga com a semana 5 (uma troca `swap` na lista não conta); duas graduações, só a primeira leva a vaga; sem graduação nem nível dá `[]`; graduação e nível na ordem; só o bônus da semana dá só o nível; uma graduação vinda de `reviewWeek` + `applyReviewChoices` reais |
| R223 resumo do dia | `PROGRAM_DAYS` (existe) | "resumo do dia (R223)": 4 quests de 35 + dia completo = 165 (140 + 25), com `week` e `graduation` do mesmo dia e o dia anterior fora; marco de sequência entra no bônus; Dia N, `questCount`, streak igual a `overallStreak` |
| Marcas | nenhuma | "marcas": dia, maior nível, sem evento fica igual |
| Pureza | nenhuma | "determinismo e entrada inválida": mesma saída; `date` e `today` inválidos dão `INVALID_PROGRESS_INPUT` com `field: "date"` |

`isFullDay` igual à presença de `full_day` em `dayBonusXp` em três dias: caso novo em `xp.test.ts`, "isFullDay é a
mesma condição do bônus de dia completo (R120)" (`xp.test.ts` → 51 passed).

Constantes provisórias: nenhuma constante nova é provisória. As duas regras provisórias (R220 "só hoje" e o nível
depois da revisão na R222) não têm número; o texto proposto para o `PRODUCT-SPEC.md` está em Q114 e Q115 do plano.
Os tokens visuais da §10.5 copiam medidas dos artboards; `ATTRIBUTE_TILE_GAP` (6) e `MEDAL_RADIUS` (28) ficam fora da
grade de 4, como o plano já avisa.

## Schema

Nenhuma migration. Duas chaves novas na tabela `settings`, pelo `SETTINGS_KEYS`: `day_complete_shown_on` (dia
`YYYY-MM-DD`) e `level_up_shown` (inteiro em texto). Valor torto vale como ausente (`parseShownDay`,
`parseShownLevel`). Programa em andamento: a primeira conclusão depois da atualização não celebra níveis passados,
porque a marca ausente vale o nível de antes da ação (teste "com a marca ausente, nível 7 antes e 7 depois não dá").

Fora do backup e apagadas pelo import e pelo "apagar tudo", com teste:

- `SettingsRepository.test.ts`: "grava e lê as marcas das celebrações já mostradas sem mexer nos outros ajustes"
  (8 passed no arquivo).
- `BackupRepository.test.ts`: "as marcas das celebrações já mostradas não entram no backup", "importar apaga as
  marcas…", "apagar tudo apaga as marcas…" (22 passed no arquivo).
- `src/features/celebrations/__tests__/marks.test.ts`: leitura dos valores tortos, ida e volta e "grava só a marca que
  mudou" contra o adapter em memória (8 passed).

## Códigos de erro

Nenhum `errors.<CODE>` novo. Falha depois de gravar (ler o total, o extrato, as marcas ou o perfil, ou gravar a
marca) é engolida dentro de `celebrateCompletion` e `celebrateReview`: a conclusão ou a revisão ficam gravadas e só a
celebração some (D335). Na revisão, falha ao ler o total de antes também só tira a celebração. As chaves
`celebrate.*` existem nos dois idiomas (`pnpm typecheck` limpo, `parity.test.ts` → 3 passed).

## Desvios em relação ao plano

Nenhuma decisão do plano estava errada a ponto de ser corrigida. Os desvios abaixo são de implementação.

1. `PopIn` espera dois quadros (`requestAnimationFrame` duas vezes) antes de começar, como a correção recente do
   `Sheet.tsx`. O plano foi escrito antes dela e pedia só `Animated` com `NATIVE_DRIVER`; sem a espera, um `Modal`
   recém-montado pode pintar o primeiro quadro depois de a entrada já ter terminado.
2. `DayCompleteSummary` e `LevelUpCelebration` ganharam o campo `totalXp`. As telas mostram o XP total ("2.575 XP",
   "Nível 9 · 3.240") e o `LevelProgress` só traz o XP dentro do nível. Com o campo no evento, o hook de texto não
   precisa chamar `xpForLevel`.
3. Componentes das telas com nome `DayCompleteView`, `LevelUpView` e `GraduationView`. O plano chamava de
   `LevelUpCelebration`, nome que já é o tipo do motor.
4. `dismiss(id)` no lugar de `dismiss()`. Tirar pelo id faz o segundo toque (ou Esc) no mesmo evento não fazer nada,
   então um toque duplo rápido não pula o próximo da fila. O botão também fica desabilitado depois do toque.
5. Token novo `CELEBRATION_HERO_MIN_HEIGHT = 160`: o herói encolhe até esse mínimo; abaixo disso a tela rola. Sem
   o mínimo, com fonte grande o rosto chegaria a zero. Junto vieram `LEVEL_RING_BORDER = 2` (anel do artboard) e
   `CelebrationPortrait`/`portraitSpan` no `CelebrationScreen.tsx`, para o anel e o halo do rosto.
6. Atributos na ordem de `ATTRIBUTES` (CON, FOC, DIS, STR, WIS), a mesma do Insight, e não na do artboard (STR, FOC,
   DIS, WIS, CON).
7. Número do `LevelBadge` em `typography.heading` (anel, 18) e `typography.title` (disco, 24). O artboard usa 16 e
   30; não há token desses tamanhos.
8. `celebrate.day.streakUnit` e `celebrate.day.streakA11y` com `_zero`, como as outras chaves de sequência do repo:
   no pt-BR o i18next cai em `_one` para 0. Também entrou `streakA11y`, para o tile de sequência ser lido com a
   unidade; o texto da unidade embaixo do número fica escondido do leitor de tela.
9. O `StatTile` só desenha a linha com ícone quando recebe `icon`; os tiles que já existiam mantêm a mesma árvore e
   continuam sem limite de linhas no valor.

## Decisões em aberto

As perguntas Q113 a Q121 do plano continuam como estão. Nenhuma nova.

## Validação

- `pnpm gates`: Biome "Checked 348 files … No fixes applied", `tsc --noEmit` sem erro, Vitest 47 arquivos e
  1139 testes passando.
- Smoke local no `pnpm web` (sem screenshot, porta 8081 livre antes e liberada no fim pelo PID). Serviu só para
  seguir: o questionário até a Hoje do Dia 1, concluir as 2 quests abriu "Dia completo" com +95 (70 + 25), sequência 1,
  nível 1, 95 XP e "65 XP to level 2"; recarregar não abriu nada; desfazer e refazer não abriu de novo; no Dia 2
  (relógio da página deslocado), a segunda conclusão abriu "Subiu de nível" com 165 XP e "Level 3 · 360"; Esc fechou.
  Isso não é validação: o `/test` repete com o instrumento dele.
- Observação para o `/test`: na sessão do agent-browser a aba ficou com `document.visibilityState = "hidden"` até
  `agent-browser tab t1`. Com a aba escondida o `requestAnimationFrame` não roda, a folha de check-in não termina de
  subir e o `PopIn` fica parado em opacidade 0. Ative a aba antes de medir.

## A verificar no `/test`

- T1 a T12 do plano. Repro dos casos que o smoke não cobriu:
  - T4 (dia completo e nível juntos, botão "Ver o nível N"): total a menos de uma quest do próximo nível e concluir a
    última quest do dia.
  - T5 (faixa nova): total em 990 e concluir uma quest de 35; frase "Faixa nova: 2 de 4".
  - T6 (pela tela da quest): abrir a última quest de hoje e tocar em Concluir; a Hoje volta e a celebração abre por
    cima.
  - T7 (ontem): concluir a última quest de ontem; nenhum "Dia completo".
  - T8 (hábito formado): duas revisões seguidas com nota ≥ 8 e ≥ 80%; cena da quest, medalha, regra com 8, 2 e 80%,
    "+200 XP" e a vaga.
  - T9 (reduzir movimento): `agent-browser media reduced-motion` e repetir T1 e T3.
  - T10 (toque duplo no "Continuar" com dois na fila): o segundo continua na tela.
  - T11 (375 × 667, nome longo da quest graduada, en).
  - T12 (imagem bloqueada): `network route` com `--abort` para `celebration.webp` e `character_sheet.webp`.
- O "Dia completo" abre depois do "+XP": o atraso de 700 ms é contado a partir do enfileiramento, alguns
  milissegundos antes de o "+XP" começar.

## Pendências manuais novas

- P17 "Ver as celebrações no Expo Go", copiada do plano para `docs/PENDING.md` em "Aberto", no formato do arquivo.
