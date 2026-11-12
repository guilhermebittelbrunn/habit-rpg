---
id: onboarding-polish
title: Boas-vindas e fechamento do onboarding
status: done
roadmap: F2
value: médio
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [onboarding-questionnaire, reminders]
contends_on: [app/index.tsx, app/(onboarding)/plan-review.tsx, app/(onboarding)/health.tsx]
feature: onboarding-polish
updated: 2026-11-11
---

# Boas-vindas e fechamento do onboarding

## Situação

O onboarding abre direto na primeira pergunta e termina direto na Hoje. Falta a tela que apresenta o
programa e o personagem, falta explicar por que os lembretes têm prazo antes do pedido do iOS, e o Apple
Health negado aparece igual a "sem dados". As perguntas, o resultado e o plano já existem e ficam como
estão.

## Origem

- `PRODUCT-SPEC.md` § Questionário e § Integração com Apple Health. O PRODUCT-SPEC não define as telas de
  boas-vindas e de lembretes; a ordem completa (`Welcome → Perguntas → Health → Result → Plan → Contract →
  NotifPermission`) está no fluxo do onboarding do `docs/SCREENS.md`.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Lembretes.
- `PRODUCT-SPEC.md` § Ilustrações: personagem próprio.
- `KNOWLEDGE-BASE.md` KB-10 (lembrete só nas 3 primeiras semanas).

## O que já existe no repo

- `app/(onboarding)/questions.tsx`, `health.tsx`, `result.tsx`, `if-then.tsx` e `plan-review.tsx`:
  perguntas (múltipla, única e escala), Apple Health, resultado, plano se–então e revisão do plano.
- `src/features/onboarding/useHealthRead.ts:31`: acesso negado e falta de dados caem no mesmo estado
  `noData`, mostrado em `app/(onboarding)/health.tsx:36` com o texto `healthRead.noData.*`
  (`src/i18n/pt-BR.ts:703`), que já diz que o plano parte das respostas. Falta "dá para conectar depois em
  Ajustes".
- `src/health/MockHealthProvider.ts:11`: o mock já tem o cenário `denied`
  (`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`), que devolve um baseline vazio, igual ao `noData`.
- Entrada e saída do onboarding: `app/index.tsx:10` manda para `/questions`, a revisão do plano manda para
  `/today` (`app/(onboarding)/plan-review.tsx:33`) e o refazer dos Ajustes abre `/questions`
  (`src/features/backup/useRedoQuestionnaire.ts:46`).
- `src/features/reminders/ReminderPermissionCard.tsx`: pedido de permissão dentro dos Ajustes.
- **Lacuna:** boas-vindas, pré-permissão de lembretes no fim do onboarding e o texto do acesso negado.

## Proposta — corte mínimo

- [x] O primeiro uso abre uma tela de boas-vindas com o personagem, o que é o programa e o tempo
      estimado. "Começar" leva à primeira pergunta.
- [x] Sem dados do Apple Health ou com acesso negado, a tela diz que o plano usa as respostas e que dá
      para conectar depois em Ajustes.
- [x] Antes de ir para a Hoje, uma tela explica os lembretes (só nas 3 primeiras semanas de cada quest,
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
| `app` | tela de boas-vindas na entrada, tela de lembretes no fim, texto único para negado e sem dados |
| `i18n` | `welcome.*`, `notifPermission.*` e o texto novo dentro de `healthRead.noData.*`. Fora de `onboarding.*`: o teste `src/i18n/__tests__/engineKeys.test.ts:139` exige que toda chave de `onboarding` seja um id de pergunta |

## Riscos e trade-offs

- Negado e sem dados ficam no mesmo estado. O artboard `HealthEmpty` e o `docs/SCREENS.md` juntam os dois
  casos numa tela só, e o `HealthProvider` (`src/health/types.ts:39`) não tem como dizer se o acesso foi
  negado. Distinguir os dois exigiria método novo na camada `health`, fora desta spec.
- A folha do personagem (`docs/design/scenes/character-sheet.webp`) tem quatro corpos inteiros e três
  rostos (`docs/design/README.md` § Cenas). O artboard `Welcome` já define o recorte e usa também a cena
  `morning_sunlight`.
- Os retratos de classe no `Result` (`docs/design/art-prompts.md`, lotes 9 e 10) ainda não foram gerados e
  ficam fora deste corte.

## Sinais de pronto

- Um primeiro uso começa nas boas-vindas e termina na Hoje do Dia 1, passando pela tela de lembretes.
- Com o Apple Health negado no mock, a tela diz que dá para conectar depois em Ajustes.

## Perguntas em aberto

- O pedido de permissão sai dos Ajustes? Respondida: não. O artboard `Settings` mantém a linha de lembretes
  e o `docs/SCREENS.md` trata os Ajustes como segundo caminho.
- As boas-vindas aparecem no refazer do questionário? O `docs/SCREENS.md` leva o refazer para `Welcome`. —
  **recomendação:** sim, com o mesmo texto; o refazer passa a abrir `Welcome` em vez de `/questions`.
- A tela de lembretes aparece se a permissão já foi decidida (refazer, ou ativada nos Ajustes)? —
  **recomendação:** não; ela só aparece com a permissão ainda não pedida.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Boas-vindas no primeiro uso: `src/features/onboarding/entryRoute.ts:11` manda para `/welcome`; tela em `app/(onboarding)/welcome.tsx:60` a `:64`.
- Sem dados do Apple Health: estado `noData` em `app/(onboarding)/health.tsx:37` a `:43`.
- Lembretes antes da Hoje: `src/features/onboarding/afterOnboarding.ts:8` só abre `/reminders` com a permissão ainda não pedida; a tela está em `app/(onboarding)/reminders.tsx:26` a `:37`.
