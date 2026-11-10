---
id: onboarding-polish
title: Boas-vindas e fechamento do onboarding
status: approved
roadmap: F2
value: médio
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [onboarding-questionnaire, reminders]
contends_on: [app/index.tsx]
feature: -
updated: 2026-11-10
---

# Boas-vindas e fechamento do onboarding

## Situação

O onboarding abre direto na primeira pergunta e termina direto na Hoje. Falta a tela que apresenta o
programa e o personagem, falta explicar por que os lembretes têm prazo antes do pedido do iOS, e o Apple
Health negado aparece igual a "sem dados". As perguntas, o resultado e o plano já existem e ficam como
estão.

## Origem

- `PRODUCT-SPEC.md` § Questionário (ordem das telas) e § Integração com Apple Health.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Lembretes.
- `PRODUCT-SPEC.md` § Ilustrações: personagem próprio.
- `KNOWLEDGE-BASE.md` KB-10 (lembrete só nas 3 primeiras semanas).

## O que já existe no repo

- `app/(onboarding)/questions.tsx`, `health.tsx`, `result.tsx`, `if-then.tsx` e `plan-review.tsx`:
  perguntas (múltipla, única e escala), Apple Health, resultado, plano se–então e revisão do plano.
- `src/features/onboarding/useHealthRead.ts:31`: acesso negado e falta de dados caem no mesmo estado
  `noData`.
- `src/features/reminders/ReminderPermissionCard.tsx`: pedido de permissão dentro dos Ajustes.
- **Lacuna:** boas-vindas, pré-permissão de lembretes no fim do onboarding e o texto do acesso negado.

## Proposta — corte mínimo

- [ ] O primeiro uso abre uma tela de boas-vindas com o personagem, o que é o programa e o tempo
      estimado. "Começar" leva à primeira pergunta.
- [ ] Sem dados do Apple Health ou com acesso negado, a tela diz que o plano usa as respostas e que dá
      para conectar depois em Ajustes.
- [ ] Antes de ir para a Hoje, uma tela explica os lembretes (só nas 3 primeiras semanas de cada quest,
      tudo local) e oferece ativar ou pular. Ativar dispara o pedido do iOS.

### Telas

- `Welcome`
- `HealthEmpty`
- `NotifPermission`
- Já existentes, sem mudança de comportamento: `Question`, `QuestionScale`, `Health`, `Result`, `Plan`,
  `AnchorEdit`.

### Fora do corte

- Contrato de streak: `milestones`.
- Juntar `if-then` e `plan-review` numa tela só, como no artboard `Plan`.
- Editar a âncora em folha (`AnchorEdit`). Hoje a edição é inline e funciona.
- Ilustrações de 9:16 das telas do onboarding: já existem e entram pela `quest-card-scenes`.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | reusa `IllustratedScreen` com a folha do personagem até haver ilustração própria |
| `app` | tela de boas-vindas na entrada, tela de lembretes no fim, distinção negado × sem dados |
| `i18n` | `onboarding.welcome.*`, `onboarding.notifications.*`, `onboarding.health.denied.*` |

## Riscos e trade-offs

- O `MockHealthProvider` precisa simular acesso negado para o `/test` conseguir ver o estado.
- A folha do personagem é um quadrado com cinco poses. Usar um recorte dela nas boas-vindas exige um
  ponto de foco, como nas cenas.

## Sinais de pronto

- Um primeiro uso começa nas boas-vindas e termina na Hoje do Dia 1, passando pela tela de lembretes.
- Com o Apple Health negado no mock, a tela diz que dá para conectar depois em Ajustes.

## Perguntas em aberto

- O pedido de permissão sai dos Ajustes? — **recomendação:** não; os Ajustes continuam como segundo
  caminho para quem pulou.
