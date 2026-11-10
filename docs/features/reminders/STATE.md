---
slug: reminders
title: Lembretes
spec: reminders
branch: -
epic: -
updated: 2026-11-10 05:45
---

# Pipeline: Lembretes

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 05:01 | analyze/plan.md | F6: módulo novo `src/engine/reminders/` (R180 a R189: lembrete nas semanas 1 a 3 da quest, nos dias agendados, no horário da âncora; resgate projetado, um por sequência de faltas; corte em 64 com resgates primeiro), porta `NotificationScheduler` em `src/features/reminders/scheduler/` (Expo no iOS, memória no web e no `/test`), sincronização em fila nos gatilhos de mudança, Ajustes com permissão e horário das 8 âncoras (chave `anchor_times`, sem migration); dependência nova `expo-notifications` via `npx expo install`; decisões D175 a D196; 7 perguntas provisórias (Q71 a Q77) |
| develop | done    | 2026-11-10 05:30 | develop/handoff.md | `src/engine/reminders/` com R180 a R189 (29 testes), chave `anchor_times` com mapper, porta `NotificationScheduler` (Expo no iOS, memória no web com 5 cenários), sincronização em fila nos gatilhos, cards de lembretes e horários nos Ajustes; `expo-notifications@58.1.8`; 2 correções do plano no scheduler iOS; `pnpm gates` com 877 testes |
| review  | in-progress | 2026-11-10 07:00 | review/review.md | Sem 🔴; 2 correções no app (leitura antiga de `anchor_times` sobrescrevendo uma gravação, rodada paralela na fila de sincronização) e a frase do limite de 64 no `ARCHITECTURE.md`; P9 no `docs/PENDING.md`; `pnpm check` e `pnpm typecheck` limpos; commits 67 a 76 e correções em 28, 29, 34, 40, 41, 53, 58, 63, 64 e 65; branch proposta `feat/reminders`. Rodada 1 (D1 do `/test`): o `aria-hidden` do horário em `AnchorTimeList.tsx` voltou às props só de iOS e Android, e o horário é lido de novo no web; `reminderTexts.test.ts` do QA entra no commit 73 |
| test    | done    | 2026-11-10 05:45 | test/report.md  | 26 ✅, 0 ❌, 8 🔒 (iPhone, P9); `pnpm test` 882 (877 + 5 novos em `reminderTexts.test.ts`, commit 73); passada no `pnpm web` com `ask`, `refuse`, `denied` e `scheduleError`, 390 e 375, pt-BR e en; D1 (horário fora da árvore de acessibilidade do web com `aria-hidden`) fechado na re-medição depois da reversão do `/review`; `review` ainda `in-progress` (gate do `/review`) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões estão em D175 a D196; as que
  dependem do usuário, em Q71 a Q77, todas com uma opção adotada provisoriamente.
- Base: o épico `rules-engine` e as features F2 a F5 estão no working tree sem commit. A §10.8 do plano lista os
  arquivos deles que a F6 altera de novo e os arquivos commitados que mudam (`package.json`, `pnpm-lock.yaml`,
  `app.json`, `app/settings.tsx`, `useLanguagePreference.ts`, `SettingsRepository.ts` e o teste dele).
- A spec diz que a regra de resgate "ainda não existe"; o código manda (`rescueQuests`, R88). O `/spec --sync`
  corrige.
- A D96 da F3 ("card ou aviso de resgate") fica resolvida como aviso por notificação (D188); o card na Hoje é a Q76.
- `expo-notifications` só funciona em Android e iOS. No `pnpm web` a porta usa a implementação em memória, com o
  cenário de permissão em `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO`, e o `/test` lê a lista calculada pelo console.
- Pendência manual na §10.10: P9 nova (ativar os lembretes no iPhone e conferir a entrega com o app fechado). Sem
  migration, sem backup, sem reinstalar o Expo Go.
- `/test` (2026-11-10): T12 rodou no Dia 15, porque "Pausar" só aparece depois de 2 semanas abaixo de 25%. O teste
  novo `src/i18n/__tests__/reminderTexts.test.ts` entra no commit 73. O D1 foi fechado na re-medição: com
  `importantForAccessibility="no"` e `accessibilityElementsHidden`, cada linha do web tem rótulo, seta, horário e
  seta, com o horário uma vez. VoiceOver continua na P9.
- Rodada 1 do vai-e-volta (2026-11-10): o D1 do `/test` foi regressão do `/review` (`aria-hidden` no horário dos Ajustes). Corrigido no `/review`; a receita do T12 no plano ("Pausar" no Dia 8) está errada, porque a opção só aparece depois de 2 semanas abaixo de 25% (o `/test` mediu no Dia 15).
