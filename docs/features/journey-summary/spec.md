---
id: journey-summary
title: Resumo da jornada e data de início no fim do onboarding
status: done
roadmap: F2
value: alto
effort: M
area: [engine, app, i18n]
expo_go: sim
depends_on: [onboarding-polish]
contends_on: [app/(onboarding)/plan-review.tsx, app/(tabs)/today.tsx]
feature: journey-summary
updated: 2026-11-12
---

# Resumo da jornada e data de início no fim do onboarding

## Situação

Ao confirmar o plano, o programa começa na hora: o Dia 1 é hoje, mesmo que você termine o questionário às
23h de uma sexta. Você não vê antes de começar quando os 66 dias acabam, em que dias da semana cada quest
cai, nem para onde os atributos devem ir. Esta fatia põe uma tela de resumo entre o plano e o fim do
onboarding, com a data de término, a semana 1 dia a dia e a projeção do Dia 66, e deixa escolher o dia de
início entre hoje e 14 dias à frente.

## Origem

- `PRODUCT-SPEC.md` § Montagem do plano › Distribuição na semana: a semana começa no dia em que o programa
  começa; o Dia 66 é o início mais 65.
- `PRODUCT-SPEC.md` § XP, atributos e níveis › Atributos no Dia 1 e Projeção do Dia 66.
- `PRODUCT-SPEC.md` § Questionário: as telas finais depois do plano montado.
- `specs/research/life-reset-onboarding.md` § Resumo final: data de término, "Your week 1" com N× e os dias
  marcados, "If you start today" e o radar do Dia 1 ao Dia 66.
- Pedido do usuário em 2026-11-11 (ponto 6), com a decisão de que o início vai de hoje até 14 dias à
  frente, nunca no passado.

## O que já existe no repo

- `src/features/onboarding/useConfirmOnboarding.ts:34`: o plano é montado e gravado com o início em hoje.
  `src/features/onboarding/useOnboardingInputs.ts:42` também fixa hoje.
- `app/(onboarding)/plan-review.tsx:33`: confirmar grava tudo e sai do onboarding (lembretes ou Hoje,
  `src/features/onboarding/afterOnboarding.ts`).
- `app/(onboarding)/if-then.tsx:47`: cada quest mostra "N× por semana"; os dias não aparecem.
- `src/engine/planner/schedule.ts:8` e `:23`: os dias de cada quest são contados a partir do dia de início;
  o bloco de foco só cai em dias úteis, então o início muda os dias dele.
- `src/engine/xp/attributes.ts:47`: projeção dos atributos no Dia 66, já usada no Insight
  (`src/engine/insight/attributes.ts:13`).
- `app/(onboarding)/result.tsx`: radar dos 7 pilares do Dia 1. Não há projeção dos pilares no Dia 66 em
  nenhuma regra.
- Antes do início, a Hoje trata o dia como fora do programa (`src/engine/progression/access.ts:12`) e não
  tem tela para "ainda não começou". Os lembretes já partem do maior entre hoje e o início
  (`src/engine/reminders/schedule.ts:73`).
- A `onboarding-polish` foi entregue na PR #3 (`docs/features/onboarding-polish/STATE.md`, todas as etapas
  `done`) e criou as boas-vindas e a tela de lembretes. Esta spec não refaz nada dela: entra entre o plano e
  essas telas.
- **Lacuna:** a tela de resumo, a escolha da data de início e o estado da Hoje antes do Dia 1.

## Proposta — corte mínimo

- [x] Depois de confirmar o plano, uma tela de resumo mostra a data do Dia 1 e a do Dia 66.
- [x] A data de início pode ser hoje ou qualquer dia até 14 dias à frente. Mudar a data atualiza na hora o
      Dia 66 e a semana 1.
- [x] "Sua semana 1": cada quest com "N×" e os 7 dias da semana marcados, começando no dia de início.
- [x] Radar dos atributos no Dia 1 com a projeção do Dia 66 tracejada, pela regra que o Insight já usa.
- [x] O programa só é gravado ao confirmar o resumo, com a data escolhida. Voltar do resumo para o plano
      não perde nada.
- [x] Com o início no futuro, a Hoje mostra quando o programa começa, quantos dias faltam e as quests do
      Dia 1. Antes do Dia 1 não há conclusão, check-in, streak nem revisão.

### Telas

- `JourneySummary` (nova, sem artboard): ver perguntas em aberto.
- Estado "ainda não começou" da Hoje (sem artboard): ver perguntas em aberto.
- `Plan`: só deixa de sair direto para os lembretes e a Hoje.

### Fora do corte

- Projeção dos pilares no Dia 66. Não há regra no PRODUCT-SPEC; a projeção que existe é a dos atributos.
- Gráfico por hábito com a curva até a semana 6 e a comparação "com o app × sem o app". Não há dado que
  sustente a curva de "sem o app" (`KNOWLEDGE-BASE.md` § Números do app sem fonte).
- Bloco "construído a partir das suas respostas" (foco, obstáculo, horário de acordar citados de volta).
- Data de início no passado.
- Escolher a data de início do ciclo 2 (`milestones`).

### Nota da auditoria de 2026-11-12

`origin/main` em `3f0689d` (PR #4). Os seis itens estão no código:

- A revisão do plano leva ao resumo (`app/(onboarding)/plan-review.tsx:39`), que mostra o Dia 1 e o Dia 66
  (`app/(onboarding)/journey-summary.tsx:80` e `:88`), calculados por `journeySummary`
  (`src/engine/planner/journey.ts:75`).
- O seletor oferece hoje e mais 14 dias (`startDateOptions` em `journey.ts:22`, com
  `START_DATE_MAX_DAYS_AHEAD = 14`, provisória, em `src/engine/constants.ts:147`), e `clampStartDate`
  (`journey.ts:27`) não deixa a data sair da janela.
- "Sua semana 1" reaproveita a fileira de dias da `engine-baseline-frequency` (`WeekOneCard`, em
  `journey-summary.tsx:99`), e o radar mostra o Dia 1 com a projeção tracejada do Dia 66
  (`src/features/onboarding/JourneyAttributesCard.tsx:36` e `:46`).
- O programa só é gravado ao confirmar o resumo, com a data escolhida
  (`journey-summary.tsx:40`; `src/features/onboarding/useConfirmOnboarding.ts:43`). Depois vem o contrato da
  `milestones` (`src/features/onboarding/afterOnboarding.ts:8`).
- Com o início no futuro, a Hoje mostra `NotStartedNotice` e as quests do Dia 1 sem edição
  (`app/(tabs)/today.tsx:197` a `:206`), a partir de `daysUntilStart`
  (`src/engine/progression/weeks.ts:31`, chamado em `src/features/today/useTodayQuests.ts:68`). Testes em
  `src/engine/__tests__/journey.test.ts` e `progression.test.ts`.

Deriva: a spec pedia o texto proposto no `PRODUCT-SPEC.md` antes do código. Isso não aconteceu. O código foi
para `main` com a constante provisória (pergunta JS-Q1 do plano), e o `PRODUCT-SPEC.md` ainda diz "duas telas
finais" (linha 121) e não fala da escolha do início (linha 244). O texto proposto continua válido e está logo
abaixo.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | o estado do dia antes do início do programa (quantos dias faltam), se a Hoje precisar dele; a montagem do plano já aceita qualquer data de início |
| `app` | tela de resumo entre o plano e os lembretes; a confirmação grava com a data escolhida; Hoje antes do Dia 1 |
| `i18n` | `journeySummary.*` e o texto da Hoje antes do início |

## Riscos e trade-offs

- Regra nova: a data de início deixa de ser sempre o dia da confirmação. Entra no `PRODUCT-SPEC.md` antes do
  código (texto proposto no fim desta spec).
- O app tem várias telas que supõem o programa em andamento: Insight e Perfil contam o Dia N a partir de 1
  (`src/engine/insight/profile.ts:14` limita o Dia N a no mínimo 1), a celebração de dia e a revisão
  dependem de dias passados. Antes do Dia 1 cada uma precisa de um estado coerente, ou fica bloqueada.
- A `milestones` põe o contrato no fim do onboarding. Com esta spec, a ordem passa a ser plano → resumo →
  contrato → lembretes; a que entrar depois ajusta a saída da outra.
- A `engine-baseline-frequency` mostra os dias da semana 1 no plano. Se ela vier antes, a fileira de dias é
  a mesma e esta spec reaproveita.
- O Apple Health é lido no questionário. Com o início 14 dias depois, a leitura tem até duas semanas de
  idade quando o programa começa.

## Sinais de pronto

- Terminando o onboarding numa sexta e escolhendo a segunda seguinte, a tela mostra o Dia 66 em 65 dias
  depois da segunda, e a Hoje de sábado diz que faltam 2 dias.
- Na segunda escolhida, a Hoje abre no Dia 1 com as quests da semana 1.
- O bloco de foco, que só cai em dias úteis, muda de dias quando o início passa de segunda para sábado.
- Não dá para escolher ontem nem o 15º dia à frente.

## Perguntas em aberto

- Aprovar o texto proposto ao `PRODUCT-SPEC.md` (§ Questionário e § Montagem do plano › Distribuição na
  semana, texto no fim desta spec)? — **recomendação:** sim.
- Como é a tela de resumo? Não há artboard. — **recomendação:** um artboard `JourneySummary` antes do
  `/analyze`, no padrão "Hero com cena": datas no topo, seletor de início logo abaixo, radar e a semana 1
  em lista; o `docs/SCREENS.md` já tem a linha.
- Como é a Hoje antes do Dia 1? — **recomendação:** o cabeçalho com "Começa em N dias" e a lista do Dia 1
  só para leitura, como a prévia de amanhã do `PastDay`.
- O seletor de data é um calendário ou uma fileira com os 15 dias? — **recomendação:** fileira rolável com
  os 15 dias (dia da semana e número); cabe na tela e não precisa de módulo novo.
- No refazer do questionário, o resumo e a data de início aparecem também? — **recomendação:** sim, com as
  mesmas regras.

### Texto proposto ao PRODUCT-SPEC

Nada disto foi aplicado. Cada item diz a seção, o texto de hoje e o texto proposto.

1. `PRODUCT-SPEC.md` § Questionário, depois do plano.
   - Hoje: "Depois do plano montado, vêm duas telas finais:" seguido de "Plano se–então" e "Revisão".
   - Proposto: "Depois do plano montado, vêm três telas finais:", com um terceiro item: "**Resumo e
     início:** a data do Dia 1 e a do Dia 66, a semana 1 com os dias de cada quest e o radar dos atributos
     com a projeção do Dia 66. O Dia 1 é escolhido aqui: hoje ou até 14 dias à frente, nunca no passado. O
     programa só é gravado ao confirmar este resumo."
2. `PRODUCT-SPEC.md` § Montagem do plano › Distribuição na semana.
   - Hoje: "A semana começa no dia em que o programa começa. O Dia 66 é o dia de início + 65."
   - Proposto: "A semana começa no dia em que o programa começa, escolhido no resumo do onboarding. O Dia 66
     é o dia de início + 65. Antes do Dia 1, a Hoje mostra quando o programa começa e as quests do Dia 1, e
     nada conta para conclusão, streak, XP ou revisão."
