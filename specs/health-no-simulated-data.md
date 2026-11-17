---
id: health-no-simulated-data
title: Sem dados simulados do Apple Health
status: approved
roadmap: F2
value: alto
effort: M
area: [health, engine, data, app, i18n]
expo_go: sim
depends_on: []
contends_on: []
feature: -
updated: 2026-11-16
---

# Sem dados simulados do Apple Health

## Situação

Até a fase nativa, o app não lê o Apple Health de verdade, mas usa um provider simulado que inventa passos,
treinos e sono. Esses números falsos entram no perfil (pilares, foco, atributos), na meta de passos, no
horário de acordar e deitar, nas sugestões e no limite de sono da revisão. A tela de saúde mostra os números
como se fossem seus. O resultado é um perfil e um plano feitos sobre dado que não existe. Esta fatia tira o
simulado do app: sem dado real, o motor trabalha só com as respostas.

## Origem

- `PRODUCT-SPEC.md` § Visão geral, princípio "dados reais antes de respostas".
- `PRODUCT-SPEC.md` § Integração com Apple Health › Sem dados.
- `PRODUCT-SPEC.md` § Perfil (regras de pilar com passos, treinos e sono) e § Montagem do plano (passo 2,
  horário do sono).
- `AGENTS.md` § Saúde: o provider simulado é o padrão até a F9.

## O que já existe no repo

- `src/health/index.ts:6` a `:9`: o app usa sempre o `MockHealthProvider`, no cenário `typical`
  (`src/health/MockHealthProvider.ts:15` a `:18`), com a fonte marcada como `simulated` (`:146`).
- `src/features/onboarding/healthInput.ts:33` a `:38`: `toBaselineInput` não olha a fonte; o simulado segue
  para o perfil e o plano (`src/features/onboarding/useOnboardingInputs.ts:31`).
- O simulado pesa em: pilares (`src/engine/profile/pillars.ts:88` a `:90`); elegibilidade de `steps`
  (`src/engine/planner/context.ts:49` a `:58`); meta de passos (`src/engine/planner/goals.ts:75` a `:86`);
  horários de sono (`goals.ts:44` a `:54`); sugestões e trocas (`src/engine/progression/review.ts:179`,
  `src/engine/planner/alternatives.ts:28`); limite de sono da revisão
  (`src/features/review/loadReviewInput.ts:49`).
- O baseline é gravado no perfil sem a fonte (`src/features/onboarding/useConfirmOnboarding.ts:47` a `:53`) e
  reaproveitado na revisão (`loadReviewInput.ts:58` a `:60`).
- Só uma regra já ignora o simulado: `currentTrainingDays` (`src/engine/planner/training.ts:7`).
- O motor já funciona sem baseline: com `null`, a regra de pilar é pulada, `steps` sai e o acordar começa no
  alvo (teste em `src/engine/__tests__/planner.test.ts:950`).
- `app/(onboarding)/health.tsx:46` e `src/features/onboarding/HealthSummaryCard.tsx:14` mostram os números
  como reais; `src/i18n/pt-BR.ts:1009` manda "conectar o Apple Health em Ajustes", o que não existe.
- **Lacuna:** o padrão "sem dados", o descarte de leitura não real e a limpeza dos perfis já gravados.

## Proposta — corte mínimo

- [ ] Sem o provider nativo, o app não tem dado de saúde: a leitura devolve "sem dados", e o simulado fica só
      em teste e em desenvolvimento, ligado por variável de ambiente.
- [ ] Perfil, plano, metas, sugestões e revisão só usam leitura com fonte real. Leitura simulada é descartada
      no ponto de entrada.
- [ ] Perfis já gravados com baseline simulado deixam de alimentar a revisão.
- [ ] A tela de saúde do onboarding diz que a leitura do Apple Health chega na versão nativa e segue para o
      perfil, sem mostrar números.
- [ ] O texto de "sem dados" não manda para um lugar que não existe.
- [ ] Os Ajustes continuam mostrando a fonte de forma honesta.

### Telas

- `Health` e `HealthEmpty`: viram uma tela só de "ainda não disponível" até a F9.
- `Settings`: card da fonte de saúde.

### Fora do corte

- O provider nativo: `native-healthkit`.
- Apagar a tela de saúde do onboarding: ela volta a ler dados na F9.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `health` | padrão "sem dados"; simulado só com variável de ambiente |
| `engine` | defesa: a entrada do perfil e do plano sabe a fonte e ignora o simulado |
| `data` | baseline gravado com a fonte; leitura de perfis antigos ignora o simulado |
| `app` | tela de saúde sem números; revisão sem baseline simulado |
| `i18n` | textos da tela de saúde e do "sem dados" |

## Riscos e trade-offs

- Sem dado, `steps` sai do catálogo elegível e Body perde as regras de pilar ligadas ao Health. Quem é
  sedentário depende ainda mais das respostas; a `exercise-baseline` cobre isso.
- O `/test` no navegador usa o simulado para ver telas com dados. Ele continua possível pela variável de
  ambiente.

## Sinais de pronto

- Com o app instalado do zero, o perfil gerado é o mesmo com o simulado ligado ou desligado, porque o
  simulado não entra.
- A tela de saúde do onboarding não mostra nenhum número.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec. A regra entrou no PRODUCT-SPEC § Integração com Apple Health ›
Antes da fase nativa.

- A tela de saúde do onboarding fica, curta, dizendo que a leitura chega na versão nativa.
- Perfis antigos: o baseline simulado é ignorado na leitura, sem migration.
