# Handoff do develop: sem dados simulados do Apple Health

Plano: [`analyze/plan.md`](../analyze/plan.md). Rodada autônoma do `/cycle`; nada foi commitado nem houve branch
nova. O working tree também traz edições em `specs/` feitas pela auditoria antes desta etapa; elas não fazem
parte desta feature e ficam fora dos commits dela.

## O que mudou, por camada

O blueprint foi seguido na ordem engine, data, health, app, i18n e docs. `src/ui` não mudou.

### engine

| Arquivo | Mudança |
|---------|---------|
| `src/engine/constants.ts` | `MEASURED_HEALTH_SOURCES = ["appleHealth"]`, ao lado de `HEALTH_BASELINE_DAYS` |
| `src/engine/health.ts` (novo) | `isMeasuredHealthSource`, `measuredBaseline`, `measuredWakeTime`, `measuredSleepHours` |
| `src/engine/profile/index.ts` | `ProfileInput.healthSource` obrigatório; `buildProfile` passa só o baseline medido para `computePillars` |
| `src/engine/planner/context.ts` | `hasStepsBaseline` usa `measuredBaseline`; comentários de `PlannerInput` dizem que `baseline` e `medianWakeTime` só contam medidos |
| `src/engine/planner/goals.ts` | `wakeWindow` usa `measuredWakeTime`; a meta de `steps` usa `measuredBaseline` |
| `src/engine/planner/training.ts` | `currentTrainingDays` troca a comparação direta com `"appleHealth"` pelo acessor |
| `src/engine/progression/review.ts` | `WeekReviewInput.sleepSource` obrigatório; o limite de sono usa `measuredSleepHours` |
| `src/engine/__tests__/health.test.ts` (novo) | HS-R1 e HS-R9 |
| `src/engine/__tests__/{profile,planner,progression}.test.ts` | HS-R2 a HS-R5, HS-R7 e HS-R8 |
| `src/engine/__tests__/fixtures/builders.ts` | `RANGE_INPUT` com `healthSource: "appleHealth"`; `reviewInputBuilder` com `sleepSource: "appleHealth"` por padrão |
| `src/engine/__tests__/{answersUpgrade,currentDays,planEdit,nextCycle,journey}.test.ts` | ajuste de chamador (campo novo) ou da fonte, ver "Testes que mudaram de fonte" |

### data

| Arquivo | Mudança |
|---------|---------|
| `src/data/mappers/profileMapper.ts` | `StoredProfile.healthSource`; `profileToParams` grava `source` dentro do JSON de `baseline`; `parseBaseline` lê a fonte e trata ausente ou desconhecida como `simulated` |
| `src/data/repositories/ProfileRepository.ts` | `SaveProfileInput.healthSource` |
| `src/data/repositories/OnboardingRepository.ts` | `CompleteOnboardingInput.healthSource`, repassado ao `ProfileRepository` dentro da mesma transação |
| `src/data/__tests__/ProfileRepository.test.ts` | grava e lê a fonte; linha legada; fonte desconhecida |
| `src/data/__tests__/OnboardingRepository.test.ts` | a transação grava a fonte junto do baseline |
| `src/data/__tests__/BackupRepository.test.ts` | backup com baseline sem fonte importa e sai `simulated` |
| `src/data/__tests__/{ProgramRepository,ReviewRepository}.test.ts` | ajuste de chamador |

### health

| Arquivo | Mudança |
|---------|---------|
| `src/health/MockHealthProvider.ts` | `parseMockHealthScenario` cai em `noData` sem a variável ou com valor desconhecido |
| `src/health/index.ts`, `src/health/types.ts` | comentários atualizados |
| `src/health/__tests__/MockHealthProvider.test.ts` | parsing novo; `getHealthProvider()` sem a variável devolve tudo nulo; com `typical`, devolve números |

### app e features

| Arquivo | Mudança |
|---------|---------|
| `src/features/onboarding/useHealthRead.ts` | estado `unavailable` para leitura com fonte não medida |
| `app/(onboarding)/health.tsx` | card `unavailable`; `intro` só em `ready`/`noData`; a linha "simulados" saiu |
| `src/features/onboarding/useOnboardingInputs.ts` | `healthSource` em `OnboardingInputs` e em `buildProfile` |
| `src/features/onboarding/useConfirmOnboarding.ts` | repassa `healthSource` ao `OnboardingRepository.complete` |
| `src/features/review/loadReviewInput.ts` | `healthSource` vem de `profile.healthSource`; `sleepSource: provider.source` |
| `src/features/settings/HealthSourceCard.tsx` | "Nenhuma por enquanto" fora de `appleHealth`, com `notConnectedHint` |

### i18n

`src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/onboardingTexts.test.ts`,
`src/i18n/__tests__/settingsTexts.test.ts`. Chaves na seção "Textos".

### docs

`AGENTS.md` (§ Saúde) e `docs/SCREENS.md` (linhas de `Health` e `HealthEmpty` e o fluxograma do onboarding).
Pelo `.claude/rules/git-commits.md`, o `AGENTS.md` vai num commit `docs(claude)` e o `SCREENS.md` num
`docs(docs)`.

## Regras do motor

| Regra | Constante / função | Teste |
|-------|--------------------|-------|
| HS-R1 só `appleHealth` conta | `MEASURED_HEALTH_SOURCES`, `isMeasuredHealthSource` e os três acessores | `health.test.ts`, describe "HS-R1" |
| HS-R2 pilares só com baseline medido | `measuredBaseline` em `buildProfile` | `profile.test.ts`: "HS-R2: baseline %s dá o mesmo perfil…" (simulado e sem fonte) e "HS-R2: o mesmo baseline medido… move Body e Rest" |
| HS-R3 `steps` elegível só com passos medidos | `hasStepsBaseline` | `planner.test.ts`: "HS-R3: 8.000 passos simulados não põem Caminhar…" |
| HS-R4 `steps` na seleção sem passos medidos é `INVALID_PLAN_INPUT` | `validateSelection`, `planGoal` | `planner.test.ts`: "HS-R4: …" |
| HS-R5 acordar e deitar partem só da mediana medida | `measuredWakeTime` em `wakeWindow` | `planner.test.ts`: "HS-R5: acordar simulado às 09:30 começa no alvo de S3…" |
| HS-R6 dias de treino do Health só medidos | `measuredBaseline` em `currentTrainingDays` | testes que já existiam: "o número simulado não vence a resposta de B2", "sem B2 e só com dado simulado…", "o número simulado não muda a frequência de partida do treino de força" |
| HS-R7 limite de sono só com sono medido | `measuredSleepHours` em `reviewWeek` | `progression.test.ts`: "HS-R7: sono %s de 5 h não segura…" e "HS-R7: o mesmo sono de 5 h medido… segura" |
| HS-R8 sugestão e troca seguem HS-R3 | `eligibleQuests` (via `hasStepsBaseline`) | `progression.test.ts`, describe "HS-R8": com passos do Apple Health a troca contém `steps` e a sugestão é `steps`; com os mesmos passos simulados, nenhuma das duas |
| HS-R9 simulado não muda perfil nem plano | combinação das anteriores | `health.test.ts`, describe "HS-R9": `toEqual` entre leitura simulada e nenhuma leitura; com `appleHealth`, perfil e plano mudam |

Instrumento: `pnpm exec vitest run -t "HS-R"` deu 20 passed (1909 skipped).

## Schema

Nenhuma migration. A coluna `profiles.baseline` passa a guardar `"source"` dentro do JSON quando há fonte. Uma
linha antiga sem a chave volta como `healthSource: "simulated"` e com o baseline sem a chave
(`ProfileRepository.test.ts`, teste "baseline gravado antes da fonte existir…"). `src/data/backup/` não mudou;
um backup antigo importa e é lido como `simulated` (`BackupRepository.test.ts`, "backup com baseline sem fonte
importa…").

## Códigos de erro e textos

Nenhum código de erro novo.

Chaves, em pt-BR e en (texto da seção 10.6 do plano, sem alteração):

- novas: `healthRead.unavailable.eyebrow`, `.title`, `.body`; `settings.health.source.none`;
  `settings.health.notConnectedHint`;
- editada: `healthRead.noData.body`, sem a frase dos Ajustes;
- removidas: `healthRead.simulated`, `settings.health.source.simulated`, `settings.health.simulatedHint`.

O `pnpm typecheck` (o `en.ts` é tipado pelo `pt-BR.ts`) e o `parity.test.ts` passaram dentro do `pnpm gates`.

## Desvios do plano

Nenhuma decisão do plano se mostrou errada. Os desvios são de detalhe:

1. `reviewInputBuilder` ganhou `sleepSource: "appleHealth"` por padrão. O plano citava os helpers `reviewCase`
   e `cardInput`, mas os dois montam a entrada por esse builder, então o padrão vale para eles. `reviewCase`
   aceita sobrescrever a fonte.
2. Testes que mudaram de fonte além da lista provável do plano (a regra mudou de propósito, e cada um continua
   provando a mesma coisa sobre dado medido):
   - `ProgramRepository.test.ts`: o planner fixo passou a `healthSource: "appleHealth"`, porque as asserções
     dependem da mediana de acordar 07:30;
   - `journey.test.ts`: `healthSource: "appleHealth"`, para manter a mediana de 09:30 com efeito (o teste
     passava sem a troca, mas perderia o sentido);
   - `planner.test.ts`: oito testes que passavam `baseline` ou `medianWakeTime` com fonte nula esperando efeito.
3. Os testes `ReviewRepository.test.ts` e `nextCycle.test.ts` só ganharam o campo obrigatório
   (`sleepSource: null`), sem mudar o que provam.
4. O caso de referência "Saúde e Mente, B2 1 dia, academia" (`currentDays.test.ts`) já usava
   `healthSource: "simulated"` e esperava o dado ignorado; não mudou.
5. O texto do `AGENTS.md` foi além de "o mock começa sem dados": registra também o comando para ligar o
   simulado e onde o motor descarta a leitura.

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas HS-Q1 a HS-Q4 do plano continuam com a opção adotada lá.

## Validação

- `pnpm gates` (Biome, `tsc --noEmit` e Vitest), exit 0: Biome com "Checked 468 files … No fixes applied",
  84 arquivos de teste e 1929 testes passando. Antes desta etapa a suíte tinha 83 arquivos e 1909 testes.
- Arquivos tocados, isolados: `pnpm exec vitest run` nos 11 arquivos de teste de motor, dados, saúde e i18n
  desta feature deu 470 passed.

Smoke local (só para seguir, não conta como validação): subi `pnpm web` sem a variável na porta 8081, que
estava livre, e abri `/health` no `agent-browser`. A tela mostrou o título, o card "Reading arrives in the
native version" e o botão "Continue", que levou a `/result`. Em `/settings`, o card mostrou "None yet" com a
frase nova. O processo foi encerrado no fim e a porta ficou livre.

## A verificar no `/test`

- HS-T1 e HS-T2: a tela de saúde sem números, em pt-BR e en, nos dois viewports, com e sem
  `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical pnpm web --clear`.
- HS-T3: o mesmo perfil e o mesmo plano com e sem o simulado, para as mesmas respostas (S2 = acordar mais cedo,
  B2 com treino). O motor prova isso no Vitest (HS-R9); o percurso pela tela não foi feito.
- HS-T4: o card dos Ajustes nas duas subidas e o rótulo de acessibilidade.
- HS-T5: revisão com `shortSleep` sem limite de sono.
- HS-T6 (opcional): importar um backup com baseline sem fonte e abrir a revisão sem sugestão de `steps`.
- O fluxo completo do onboarding até confirmar o plano (o `/result` do smoke caiu no erro de respostas porque
  abri a rota direto, sem rascunho).

## Pendências manuais

Sem novas além das do plano, que o `/review` leva ao `docs/PENDING.md`:

- HS-P1: refazer o questionário depois de instalar, para tirar o efeito do simulado dos pilares de um perfil
  antigo (opcional).
- HS-P2: conferir no iPhone a revisão de um programa antigo, sem sugestão de `steps` e sem limite de sono (🔒).
