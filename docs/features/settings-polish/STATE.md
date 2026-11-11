---
slug: settings-polish
title: Ajustes com confirmação e status do Apple Health
spec: settings-polish
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Ajustes com confirmação e status do Apple Health

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 04:01 | analyze/plan.md | "Refazer o questionário" abre o `ConfirmDialog` novo (caixa centrada sobre véu, artboard `RedoQuestionnaire`) com o que muda, o que fica e "nada muda até você confirmar o plano novo"; só "Refazer" chama `redo.start()`. Card "Apple Health" nos Ajustes mostra a fonte dos dados ("Simulado" até a F9) por um campo `source` na interface `HealthProvider`. Sem motor, sem migration, sem dependência nova. Decisões D404 a D415, perguntas Q145 a Q148, pendência P25 |
| develop | done    | 2026-11-11 07:30 | develop/handoff.md | `ConfirmDialog` novo em `src/ui`, "Refazer o questionário" passa por ele (com guarda de toque repetido), card "Apple Health" com a fonte vinda de `HealthProvider.source` ("simulated" no mock), chaves nos dois idiomas, P25 no `PENDING.md`. `pnpm gates` limpo (1230 testes) |
| review  | done    | 2026-11-11 10:29 | review/review.md | Nada bloqueante e nenhuma mudança de código. A camada `health` respeita a fronteira (a tela lê a fonte pelo `useHealthSource`). Oito capturas soltas na raiz foram para o `test/e2e/` da `insight-profile-polish`; D402 e D403 viraram D414 e D415. `pnpm check` e `pnpm typecheck` limpos. Plano final da rodada com 54 commits (dois deles de arquivos que apareceram depois, com aviso), conferido por script |
| test    | done    | 2026-11-11 09:36 | test/report.md, test/criterios-aceite.md | 22 ✅, 0 ❌, 5 🔒. `pnpm test` com 58 arquivos e 1234 testes passando (teste novo `src/i18n/__tests__/settingsTexts.test.ts`, 4 casos, provado por cinco mutações). Navegador em 390 × 844 e 375 × 667, pt-BR e en: card "Simulado" também com `denied`; Cancelar, véu e Esc sem rascunho; toque duplo a 40/100/250 ms com um `push` só; caixa cabe no SE; T6 e T7 certos; entrada animada e "reduzir movimento". Nenhum defeito; VoiceOver, movimento do iOS, `Modal` nativo, toque duplo nativo e texto grande no roteiro (P25) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes`, da
  `today-visual`, da `quest-detail` e da `celebrations` (sem commit), com a `onboarding-polish` e a `review-polish`
  planejadas. A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-app-delivery`) não é
  protegida.
- O plano começou em D400, Q140 e P25. No `/develop`, para não colidir com a `insight-profile-polish` e a
  `onboarding-polish`, Q140 a Q143 viraram Q145 a Q148 e D400 e D401 viraram D412 e D413.
- Achado ao conferir o texto do diálogo: o Perfil lê os hábitos formados só do programa mais recente
  (`useProfileOverview.ts:42`), então eles não "ficam" depois do refazer como a spec escreve. O diálogo diz que a lista
  recomeça (D405, Q145).
- Não toca em `useRedoQuestionnaire.ts` nem em `useReminderSettings.ts`, que a `onboarding-polish` edita.
- No `/develop`, o §5.3 do plano estava incompleto: o `busyRef` do `useRedoQuestionnaire` não segura um toque que chega
  depois do `router.push`. O `RedoQuestionnaireCard` ganhou a guarda `REPEAT_PRESS_GUARD_MS`.
- No `/review`, D402 e D403 viraram D414 e D415, porque colidiam com as da `insight-profile-polish`. A branch atual
  continua com nome inválido; a proposta é `feat/v1-screens-visual`, a trocar pelo usuário antes do primeiro commit.
- No `/test`, o `review` ainda estava `in-progress` (gate aberto pelo orquestrador do `/review`); não mexi nessa linha. O
  passo 1 da P25 manda abrir os Ajustes "pela engrenagem da Hoje", mas eles abrem pelo botão "Ajustes" no fim do Perfil
  (O5 do `test/report.md`).
