---
id: app-icon-splash
title: Ícone, abertura e texto das notificações
status: done
roadmap: F8
value: baixo
effort: P
area: [assets, config, i18n]
expo_go: sim
depends_on: []
contends_on: [app/_layout.tsx, src/engine/types.ts, src/ui/tokens.ts]
feature: app-icon-splash
updated: 2026-11-13
---

# Ícone, abertura e texto das notificações

## Situação

O app usa o ícone padrão e abre numa tela de carregamento genérica. Como o uso é pessoal, basta um ícone
próprio, uma abertura com o nome e textos de notificação no mesmo tom do resto do app. Nada aqui tem
cara de marketing.

## Origem

- `PRODUCT-SPEC.md` § Ilustrações: regras (nada do app de referência).
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Lembretes e resgate.

## O que já existe no repo

- `app.json`: `icon` em `./assets/icon.png` (o ícone padrão do modelo do Expo), sem configuração de
  abertura. O `expo-splash-screen` não está no `package.json` nem na lista de módulos do `AGENTS.md`; se o
  plano precisar dele, a dependência entra por esta spec.
- O artboard `Splash` mostra o ícone em gradiente laranja, o nome e o selo "66 dias".
- `src/i18n/pt-BR.ts:645` e `en.ts:646`: texto da notificação de resgate (`notifications.rescue`).
- `src/features/reminders/reminderRequests.ts:10`: monta o resgate; em `:19`, o lembrete diário, com o nome da
  quest no título e a frase se–então no corpo.
- **Lacuna:** ícone e abertura próprios e a revisão dos textos.

## Proposta — corte mínimo

- [x] Ícone laranja com a chama do streak, sem texto.
- [x] Abertura com o ícone e o nome, no fundo do tema.
- [x] O lembrete diário traz no corpo a frase se–então com a meta do dia; nas semanas de versão mínima, a
      ação mínima ("Depois de acordar, eu vou fazer 1 flexão."). Texto corrigido em 2026-11-13 (nota abaixo).

### Telas

- `Splash`
- `Notifications`

### Fora do corte

- Ícones alternativos e widgets.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | ícone e imagem de abertura |
| `config` | nenhum na v1: sem `expo-splash-screen`, a abertura é uma tela do JavaScript; a nativa fica para a F9 (nota de 2026-11-13) |
| `i18n` | `notifications.*` |

## Riscos e trade-offs

- No Expo Go, o ícone e a abertura são os do próprio Expo Go. O resultado só aparece no build de
  desenvolvimento (F9). Até lá, a validação é pelo arquivo, não no aparelho nem no `pnpm web`.
- O ícone precisa de arte. Sem gerador de imagem no ciclo, ele sai de um desenho vetorial convertido para
  PNG.
- O terceiro item contradiz o PRODUCT-SPEC. O lembrete diário só existe nas semanas 1 a 3 de cada quest
  (`DAILY_REMINDER_WEEKS`, `src/engine/constants.ts:276`), e nessas semanas a meta já é a versão mínima
  (§ Progressão semanal, "Semanas 1–3, só a versão mínima"; `RAMP_START_QUEST_WEEK`, `constants.ts:245`).
  "15 flexões. Ou só 1" nunca acontece; a exceção são os horários de sono.

## Sinais de pronto

- O build de desenvolvimento abre com o ícone e o nome no fundo escuro.
- O lembrete diário de Flexões mostra a meta do dia (pergunta abaixo).

## Perguntas em aberto

Decidido em 2026-11-11 e escrito no PRODUCT-SPEC (§ Progressão semanal › Lembretes):

- O corpo do lembrete diário é a frase se–então com a meta do dia ("Depois de acordar, eu vou fazer 1
  flexão"), sem "ou só 1". O texto do resgate do artboard `Notifications` pode entrar junto, porque é só
  texto.

## Notas da auditoria

- 2026-11-13: o corte está no working tree (feature `app-icon-splash`), sem commit nem merge. O ícone 1024² e o
  favicon saem de `assets/icon.svg`, amarrado aos tokens pelo `src/ui/__tests__/appIcon.test.ts`; a abertura é a
  tela `AppOpening`, mostrada só no boot e na escolha da rota inicial (`app/_layout.tsx`, `app/index.tsx:9`); o
  lembrete diário usa `quests.<id>.minimalAction` nas semanas de versão mínima, e o resgate ganhou plural.
  Deriva, decidida no plano (AIS-D2): nada mudou no `app.json` nem no `package.json`, porque o
  `expo-splash-screen` é módulo nativo fora da lista do `AGENTS.md`. A abertura nativa virou a pendência
  "Decidir a tela de abertura nativa", para a análise da F9. O `contends_on` foi corrigido para os arquivos
  compartilhados que a feature editou, e a colisão com a `native-healthkit` em `app.json` e `package.json`
  deixou de existir.
- O `/test` está pendente: a linha `test` do `STATE.md` está `pending` (lido às 17:04 de 2026-11-13) e roda
  depois desta auditoria. Já há capturas da abertura em `test/e2e/`, sem `report.md`. O ícone na tela inicial e a abertura nativa só aparecem no build de
  desenvolvimento (AIS-P1, AIS-P2).
- 2026-11-13, depois do merge: o corte entrou em `main` pela PR #5 (`0d05e1a`). Conferido no código:
  `assets/icon.svg` gera `icon.png` e `favicon.png`, que o `app.json` usa (linhas 9 e 16). A abertura `AppOpening`
  (`src/features/app/AppOpening.tsx:6`) aparece no boot (`app/_layout.tsx:32`) e na escolha da rota inicial
  (`app/index.tsx:9`). O lembrete diário usa a ação mínima nas semanas de versão mínima
  (`src/features/reminders/reminderRequests.ts:35`, com o `minimal` calculado em
  `src/engine/reminders/schedule.ts:99`). O `/test` terminou sem ❌ (`docs/features/app-icon-splash/test/report.md`);
  o ícone, a abertura nativa e a notificação no iPhone ficam em 🔒 (AIS-P1 a P3). O texto do item 3 foi corrigido: a
  spec pedia "Ou só 1, se o dia estiver corrido.", mas o PRODUCT-SPEC § Lembretes diz que o corpo do lembrete é a
  frase se–então com a meta do dia, e o plano seguiu o PRODUCT-SPEC (AIS-Q2). Spec arquivada.
