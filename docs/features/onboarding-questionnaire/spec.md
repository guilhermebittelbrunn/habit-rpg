---
id: onboarding-questionnaire
title: Questionário e montagem do plano
status: done
roadmap: F2
value: alto
effort: M
area: [health, ui, app, i18n]
expo_go: sim
depends_on: [rules-engine]
contends_on: [src/ui/index.ts, app/_layout.tsx, app/index.tsx]
feature: onboarding-questionnaire
updated: 2026-11-11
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

- F1, subtarefa 1 (em `origin/main` desde `9dc814c`): perguntas como dado em
  `src/engine/questionnaire/questions.ts:80`, com `visibleQuestions` e `pruneHiddenAnswers`
  (`src/engine/questionnaire/visibility.ts:20` e `:24`) para o "voltar sem perder resposta" e
  `validateAnswers` (`src/engine/questionnaire/validate.ts:45`). Perfil em `buildProfile`
  (`src/engine/profile/index.ts:18`). Gravação em `AnswersRepository` e `ProfileRepository`
  (`src/data/repositories/AnswersRepository.ts:14`, `src/data/repositories/ProfileRepository.ts:23`).
  Textos das perguntas, opções, pilares e tipos de reset já estão em `onboarding.*`, `pillars.*` e
  `resetTypes.*` (`src/i18n/pt-BR.ts:38`, `:313`, `:329`).
- F1, subtarefas 2 e 3: **ainda não existem**. Sem o planner (`rules-engine-planner`) não há plano da
  semana 1 para revisar nem tabela `program` para gravar.
- O `HealthBaselineInput` do motor (`src/engine/types.ts:120`) pede `avgSleepHours`, que o `HealthBaseline`
  (`src/health/types.ts:4`) e o mock ainda não têm. A Q11 do plano da subtarefa 1 deixou para esta spec
  acrescentar o campo (por isso `health` entrou em `area` na auditoria de 2026-11-09).
- F0: `app/index.tsx:4` sempre redireciona para `/today`, e o layout raiz (`app/_layout.tsx:43`) só registra
  `(tabs)` e `settings`. O desvio para o onboarding no primeiro uso mexe nos dois arquivos.
- F0: `getHealthProvider()` em `src/health/index.ts:6` devolve o mock; o cenário `noData` cobre o "sem
  dados". `react-native-svg` já está no `package.json:39`, então o radar não traz dependência nova.
- **Lacuna:** as telas.

## Proposta — corte mínimo

- [x] Fluxo de perguntas com ramificação, uma pergunta por tela, progresso visível, voltar sem perder
      resposta.
- [x] Tela do Apple Health (simulado): mostra o que foi lido ou "sem dados" e segue.
- [x] Resultado: pilares, foco e tipo de reset.
- [x] Plano se–então por quest ("Depois de [âncora], eu vou [ação]"), com âncora editável.
- [x] Plano para obstáculos (segundo se–então) sugerido a partir de B3/D2.
- [x] Revisão: trocar por uma de 2 alternativas do mesmo pilar ou remover.
- [x] Confirmar grava perfil, programa e semana 1 e abre a aba Hoje.

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`, PR #2): os sete itens estão no código.
Evidência: fluxo em `src/features/onboarding/useQuestionnaire.ts:56` e `app/(onboarding)/questions.tsx:19`;
Health simulado com o ramo "sem dados" em `app/(onboarding)/health.tsx:36`; resultado em
`app/(onboarding)/result.tsx:21`; âncora editável em `src/features/onboarding/usePlanDraft.ts:114`; obstáculos
em `src/engine/planner/obstacles.ts:9`; trocar e remover em `src/engine/planner/alternatives.ts:14`; confirmação
numa transação em `src/data/repositories/OnboardingRepository.ts:20`. Testes em
`src/engine/__tests__/questionnaireFlow.test.ts` e `src/data/__tests__/OnboardingRepository.test.ts`.

A spec estava desatualizada em alguns pontos, e a implementação seguiu o plano:

- os textos da revisão do plano ficam em `planReview.*`, porque `review.*` é da revisão semanal;
- o rascunho é a coluna `answers.is_draft` (migration `0005`), como a pergunta em aberto recomendava;
- a primeira pergunta ganhou o atalho "Restaurar um backup", que veio da F7;
- o plano para obstáculos aparece na revisão do plano, não na tela se–então.

Sinal de pronto ainda aberto: "as sequências das gravações geram os planos dos fixtures". Depende da
transcrição das gravações (`docs/PENDING.md`).

### Fora do corte

- Refazer o questionário depois (F7). Ilustrações das telas (F8).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `health` | `avgSleepHours` no `HealthBaseline` e no mock, com o cenário sem dados |
| `ui` | componentes de pergunta (opção única, múltipla, escala 1–10), radar simples |
| `app` | `app/(onboarding)/*`, hooks de rascunho de respostas e de confirmação |
| `i18n` | `onboarding.*` restante, `review.*` do onboarding |

## Riscos e trade-offs

- Fechar o app no meio: o rascunho de respostas precisa sobreviver (Zustand persistido ou tabela).
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: componentes de pergunta entram no barril da UI e o grupo de rotas do onboarding se registra no layout raiz.
- `app/index.tsx` entrou no `contends_on` na auditoria de 2026-11-09: é onde o primeiro uso desvia da Hoje.
- O radar do resultado é o mesmo componente que a `insight-profile` (F5) reaproveita. Criar dois radares seria duplicação.
- Se o rascunho for para a tabela `answers` (recomendação abaixo), a spec ganha uma migration e passa a
  disputar `src/data/migrations/index.ts` com as subtarefas do motor. Como ela só começa depois do épico, não
  entrou no `contends_on`.

## Sinais de pronto

- Responder as duas sequências das gravações gera os planos esperados nos fixtures.
- Trocar uma quest na revisão grava a troca.
- Voltar uma pergunta não apaga as respostas seguintes que continuam válidas.

## Perguntas em aberto

- Rascunho persistido em tabela ou em armazenamento do Zustand? — **recomendação:** tabela `answers` com
  flag de rascunho, para seguir a regra "estado persistente vem do repositório". A tabela já existe sem
  essa coluna (`src/data/migrations/0002_answers_profiles.ts:8`); a D12 do plano da subtarefa 1 prevê um
  `ALTER TABLE ADD COLUMN` se esta spec escolher a tabela.
