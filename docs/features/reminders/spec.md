---
id: reminders
title: Lembretes
status: done
roadmap: F6
value: médio
effort: P
area: [engine, app, i18n]
expo_go: sim
depends_on: [today-screen]
contends_on: [package.json, app.json, app/settings.tsx]
feature: reminders
updated: 2026-11-11
---

# Lembretes

## Situação

Nas primeiras semanas de uma quest, um lembrete ajuda a repetir. Depois disso, quem deve disparar o hábito
é a âncora, não o celular. O app precisa lembrar na hora certa e parar de lembrar quando deve.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação — lembretes e resgate.
- `KNOWLEDGE-BASE.md` KB-7, KB-10.

## O que já existe no repo

- F1: a regra de resgate vem da `rules-engine-progression-xp`, que ainda não existe. As âncoras padrão de
  cada quest já estão no catálogo (`anchorDefault`, `src/engine/types.ts:211`). F3: horários das âncoras.
- F0: tela de Ajustes em `app/settings.tsx`, hoje só com o idioma. `expo-notifications` (local) está na lista
  de módulos permitidos do `AGENTS.md` § Módulos nativos permitidos.
- **Lacuna:** agendamento local.

## Proposta — corte mínimo

- [x] Pedido de permissão de notificação com explicação antes.
- [x] Lembrete diário por quest só nas suas 3 primeiras semanas, no horário da âncora.
- [x] Aviso de resgate após 2 faltas seguidas, com a versão mínima.
- [x] Reagendamento a cada mudança de plano, respeitando o limite de 64 notificações do iOS.
- [x] Ajuste global de horários nos Ajustes.

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`, PR #2): os cinco itens estão no código.
Evidência: explicação e pedido de permissão em `src/features/reminders/ReminderPermissionCard.tsx:45`, nos
Ajustes; lembrete diário nas 3 primeiras semanas em `src/engine/reminders/schedule.ts:83`; resgate em
`src/engine/reminders/rescue.ts:12`; limite de 64 em `schedule.ts:55`, com reagendamento em
`src/features/reminders/syncReminders.ts:74`; horários em `src/engine/reminders/anchorTimes.ts`. Testes em
`src/engine/__tests__/reminders.test.ts`.

Diferenças em relação à spec:

- o "ajuste global de horários" virou um horário por âncora, em passos de 15 minutos;
- o pedido de permissão só existe nos Ajustes (o pedido no fim do onboarding é da `onboarding-polish`);
- o resgate continua depois da semana 3 e, no dia dele, substitui o lembrete diário da quest;
- o corpo do lembrete diário usa a frase se–então; `notifications.*` só tem o texto do resgate.

`rescueQuests` (`src/engine/progression/rescue.ts:31`) ficou sem uso fora dos testes: a regra que vale é a
de `src/engine/reminders/rescue.ts`.

### Fora do corte

- Push remoto (exige conta paga). Notificação de gatilho de recaída (D2) — pode entrar depois.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | função pura que calcula a agenda de lembretes |
| `app` | serviço de agendamento com `expo-notifications`, tela de permissão |
| `i18n` | `notifications.*` |

## Riscos e trade-offs

- Notificação local no Expo Go tem limitações; o disparo real é validado por roteiro manual no iPhone.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: `expo-notifications` entra nas dependências e no `app.json` (plugin e permissão).
- `app/settings.tsx` entrou no `contends_on` na auditoria de 2026-11-09: o ajuste global de horários fica nos
  Ajustes, que a `backup-settings` também altera.

## Sinais de pronto

- Quest na semana 4 não tem lembrete diário.
- Duas faltas seguidas agendam o resgate para o próximo dia da quest.

## Perguntas em aberto

- Nenhuma.
