---
id: app-icon-splash
title: Ícone, abertura e texto das notificações
status: approved
roadmap: F8
value: baixo
effort: P
area: [assets, config, i18n]
expo_go: sim
depends_on: []
contends_on: [app.json]
feature: -
updated: 2026-11-10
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

- `app.json`: `icon` em `./assets/icon.png`, sem configuração de abertura.
- `src/i18n/pt-BR.ts:395` e `en.ts:396`: texto da notificação de resgate.
- `src/features/reminders/reminderRequests.ts:19`: lembrete diário com o nome da quest no título e a
  frase se–então no corpo.
- **Lacuna:** ícone e abertura próprios e a revisão dos textos.

## Proposta — corte mínimo

- [ ] Ícone laranja com a chama do streak, sem texto.
- [ ] Abertura com o ícone e o nome, no fundo do tema.
- [ ] O lembrete diário oferece a versão mínima no corpo ("15 flexões. Ou só 1, se o dia estiver
      corrido.").

### Telas

- `Splash`
- `Notifications`

### Fora do corte

- Ícones alternativos e widgets.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | ícone e imagem de abertura |
| `config` | abertura no `app.json` |
| `i18n` | `notifications.*` |

## Riscos e trade-offs

- No Expo Go, o ícone e a abertura são os do próprio Expo Go. O resultado só aparece no build de
  desenvolvimento (F9). Até lá, a validação é pelo arquivo, não no aparelho.

## Sinais de pronto

- O build de desenvolvimento abre com o ícone e o nome no fundo escuro.
- O lembrete diário de Flexões mostra a meta e a versão mínima.

## Perguntas em aberto

- Nenhuma.
