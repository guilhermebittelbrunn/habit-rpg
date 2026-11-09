---
id: onboarding-questionnaire
title: Questionário e montagem do plano
status: approved
roadmap: F2
value: alto
effort: M
area: [ui, app, i18n]
expo_go: sim
depends_on: [rules-engine]
contends_on: [src/ui/index.ts, app/_layout.tsx, app/index.tsx]
feature: -
updated: 2026-11-09
---

# Questionário e montagem do plano

## Situação

No primeiro uso você precisa responder às perguntas, ver o ponto de partida e sair com um plano que
entende e aceitou. Hoje o motor existe, mas não há como alimentá-lo.

## Origem

- `PRODUCT-SPEC.md` § Questionário (fluxo, 8 blocos condicionais, telas finais).
- `PRODUCT-SPEC.md` § Integração com Apple Health (tela que lê 30 dias; aqui com dados simulados).
- `PRODUCT-SPEC.md` § Recursos extras do motor — plano para obstáculos.
- `KNOWLEDGE-BASE.md` KB-1, KB-2, KB-3.

## O que já existe no repo

- F1: definição das perguntas, perfil e planner.
- F0: `app/index.tsx:4` sempre redireciona para `/today`, e o layout raiz (`app/_layout.tsx:43`) só registra
  `(tabs)` e `settings`. O desvio para o onboarding no primeiro uso mexe nos dois arquivos.
- F0: `getHealthProvider()` em `src/health/index.ts:6` devolve o mock; o cenário `noData` cobre o "sem
  dados". `react-native-svg` já está no `package.json:39`, então o radar não traz dependência nova.
- **Lacuna:** as telas.

## Proposta — corte mínimo

- [ ] Fluxo de perguntas com ramificação, uma pergunta por tela, progresso visível, voltar sem perder
      resposta.
- [ ] Tela do Apple Health (simulado): mostra o que foi lido ou "sem dados" e segue.
- [ ] Resultado: pilares, foco e tipo de reset.
- [ ] Plano se–então por quest ("Depois de [âncora], eu vou [ação]"), com âncora editável.
- [ ] Plano para obstáculos (segundo se–então) sugerido a partir de B3/D2.
- [ ] Revisão: trocar por uma de 2 alternativas do mesmo pilar ou remover.
- [ ] Confirmar grava perfil, programa e semana 1 e abre a aba Hoje.

### Fora do corte

- Refazer o questionário depois (F7). Ilustrações das telas (F8).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | componentes de pergunta (opção única, múltipla, escala 1–10), radar simples |
| `app` | `app/(onboarding)/*`, hooks de rascunho de respostas e de confirmação |
| `i18n` | `onboarding.*` restante, `review.*` do onboarding |

## Riscos e trade-offs

- Fechar o app no meio: o rascunho de respostas precisa sobreviver (Zustand persistido ou tabela).
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: componentes de pergunta entram no barril da UI e o grupo de rotas do onboarding se registra no layout raiz.
- `app/index.tsx` entrou no `contends_on` na auditoria de 2026-11-09: é onde o primeiro uso desvia da Hoje.
- O radar do resultado é o mesmo componente que a `insight-profile` (F5) reaproveita. Criar dois radares seria duplicação.

## Sinais de pronto

- Responder as duas sequências das gravações gera os planos esperados nos fixtures.
- Trocar uma quest na revisão grava a troca.
- Voltar uma pergunta não apaga as respostas seguintes que continuam válidas.

## Perguntas em aberto

- Rascunho persistido em tabela ou em armazenamento do Zustand? — **recomendação:** tabela `answers` com
  flag de rascunho, para seguir a regra "estado persistente vem do repositório".
