---
id: reminders
title: Lembretes
status: approved
roadmap: F6
value: médio
effort: P
area: [engine, app, i18n]
expo_go: sim
depends_on: [today-screen]
contends_on: [package.json, app.json, app/settings.tsx]
feature: -
updated: 2026-11-09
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

- [ ] Pedido de permissão de notificação com explicação antes.
- [ ] Lembrete diário por quest só nas suas 3 primeiras semanas, no horário da âncora.
- [ ] Aviso de resgate após 2 faltas seguidas, com a versão mínima.
- [ ] Reagendamento a cada mudança de plano, respeitando o limite de 64 notificações do iOS.
- [ ] Ajuste global de horários nos Ajustes.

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
