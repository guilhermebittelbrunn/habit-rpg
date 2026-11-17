# Revisão: sem dados simulados do Apple Health

Rodada autônoma do `/cycle`. Escopo: o working tree contra `origin/main` (`04d9666`), com o plano
[`analyze/plan.md`](../analyze/plan.md), o handoff [`develop/handoff.md`](../develop/handoff.md) e a spec
`specs/health-no-simulated-data.md`. A revisão leu o código e rodou só os gates estáticos; a suíte e o app ficam
para o `/test`.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3`, sem remoto, não protegida |
| Regex | a atual **não passa** (`BRANCH INVALIDA`) |
| Proposta | `feat/health-no-simulated-data` (passa no regex). O diff toca engine, data, health, app e i18n, então o `project` fica de fora |
| Base | `main` em `04d9666` |
| Criada/renomeada | não. O Conductor pede autorização do usuário para renomear; ficou como decisão em aberto |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

- `AGENTS.md:104`: o texto punha o `denied` entre os cenários com "números determinísticos". O
  `MockHealthProvider` não devolve número nenhum nesse cenário (`hasActivity` é falso,
  `src/health/MockHealthProvider.ts:151`); só a escrita de sessão é recusada (`:198`). Corrigido.
- `docs/PENDING.md:387`: o item "decidir o que fazer com perfis feitos com dado simulado" dizia que o perfil não
  guarda a fonte e que a revisão usa a fonte do provider. As duas afirmações deixaram de valer com esta feature
  (`src/data/mappers/profileMapper.ts:88`, `src/features/review/loadReviewInput.ts:59`). Reescrito: a metade do
  perfil consta como resolvida no código, aguardando merge; a metade do treino (0 treinos medidos vence o B2,
  `workoutsPerWeek` conta treinos) continua aberta para a F9 e foi conferida em
  `src/engine/planner/training.ts:8` e `src/health/MockHealthProvider.ts:177`.
- Programa antigo com a quest `steps` ("Caminhar"): a meta gravada saiu dos passos simulados e continua igual,
  porque nem a revisão nem o `nextCycle` recalculam a meta de quest que já está no programa. Não quebra: a troca
  dessa quest só oferece outras do mesmo pilar (`src/engine/planner/alternatives.ts:28`) e a revisão só chama
  `planGoal` para quest que entra (`src/engine/progression/review.ts:375`), e `steps` não entra mais sem passos
  medidos. O plano previa o efeito nos pilares (HS-D14), mas não citava a meta de passos; foi incluída na
  pendência HS-P1 do `docs/PENDING.md`.

### 🟢 Sugestão / nit

- `app/(onboarding)/health.tsx:34`: o estado `loading` ainda diz "Lendo o Apple Health…" e, logo depois, o card
  `unavailable` diz que o app não lê o Apple Health. Com o mock a leitura resolve quase na hora, então a frase
  talvez nem apareça. Fica como decisão em aberto e como item do `/test`.
- `src/data/mappers/profileMapper.ts:99`: fonte ausente ou desconhecida vira `simulated`. Está no plano e é o
  lado seguro: o pior caso é descartar uma leitura real. Um baseline com `healthSource: null` também volta como
  `simulated`, mas nenhum chamador grava baseline sem fonte (`useOnboardingInputs.ts:33` tira os dois da mesma
  leitura).
- `src/features/review/loadReviewInput.ts:49`: o sono da semana continua sendo lido do provider mesmo quando a
  fonte não conta. Custo desprezível com o mock; não mexi.
- `src/health/MockHealthProvider.ts:149`: o construtor ainda usa `typical` como padrão, enquanto
  `parseMockHealthScenario` cai em `noData`. Só os testes chamam o construtor sem argumento; o app passa sempre
  pelo `parseMockHealthScenario`. Fora do escopo mínimo.
- `src/features/settings/HealthSourceCard.tsx:17`: qualquer fonte medida vira o rótulo "Apple Health". Hoje só
  existe uma fonte medida, então está certo.
- `docs/PRODUCT-SPEC.md:35` e `:383` ainda dizem que F0 a F8 rodam "com dados de saúde simulados". O § Antes da
  fase nativa (`:377`) já diz o contrário. O plano decidiu não mexer no PRODUCT-SPEC; vale ajustar no próximo
  `/spec --sync`.

### ✅ OK

- Motor puro: `src/engine/health.ts` importa só `constants` e `types`; nenhum `Date.now()`, `new Date()` ou
  `Math.random()` no diff do motor.
- Origem: HS-R1 a HS-R9 citam o PRODUCT-SPEC § Integração com Apple Health › Antes da fase nativa (`:377`) e as
  seções de perfil, plano e progressão. A única constante nova é `MEASURED_HEALTH_SOURCES`
  (`src/engine/constants.ts:246`).
- Testes nomeados pela regra: HS-R1 e HS-R9 em `health.test.ts`, HS-R2 em `profile.test.ts:380` e `:389`, HS-R3
  a HS-R5 em `planner.test.ts:970` a `:989`, HS-R7 e HS-R8 em `progression.test.ts:773` a `:809`. HS-R6 segue
  coberta pelos testes de `currentTrainingDays` que já existiam.
- Dados: nenhuma migration nova nem editada. A fonte vai dentro do JSON de `profiles.baseline`; o backup valida
  essa coluna só como objeto JSON (`src/data/backup/validate.ts:103`), então exporta e importa com a chave
  `source` sem mudar o formato.
- Fronteiras: `src/features` importa `@/engine/health` (permitido); nada de SQL ou HealthKit fora da camada.
- i18n: as chaves novas existem em pt-BR e en; as removidas (`healthRead.simulated`,
  `settings.health.source.simulated`, `settings.health.simulatedHint`) não têm mais uso em `src/` nem em `app/`.
  As traduções dizem a mesma coisa nos dois idiomas.
- Comentários: nenhum cita o fluxo de agents nem `docs/features/`.
- Varredura dos artefatos de `docs/features/health-no-simulated-data/`: nenhum token, senha ou dado de saúde
  real. Os números citados (8.000 passos, 5 h de sono) são de fixture de teste.

### 👁 Verificar no `/test`

A lista está na seção "Verificar no `/test`", mais abaixo.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `AGENTS.md` | § Saúde: o `denied` sai da lista de cenários com números e passa a constar como "sem dados e com a escrita recusada" |
| `docs/PENDING.md` | item da `engine-baseline-frequency` (linha 387) reescrito: a parte dos perfis simulados consta como resolvida no código, aguardando merge |
| `docs/PENDING.md` | dois itens novos no fim de "Aberto": HS-P1 (refazer o questionário, opcional) e HS-P2 (revisão de programa antigo no iPhone) |

Nenhuma mudança em código.

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `ProfileInput.healthSource` (obrigatório) | `useOnboardingInputs.ts:34`, `profile.test.ts`, `currentDays.test.ts`, `answersUpgrade.test.ts`, `planEdit.test.ts`, `health.test.ts` |
| `WeekReviewInput.sleepSource` (obrigatório) | `loadReviewInput.ts:70`; nos testes, `builders.ts` (`reviewInputBuilder`), `nextCycle.test.ts`, `ReviewRepository.test.ts`. `useWeeklyReview`, `useReviewResult` e `useSaveReview` repassam o mesmo objeto |
| `measuredBaseline` e `measuredWakeTime` | `hasStepsBaseline` (elegibilidade de `steps` no plano, nas alternativas, na sugestão da revisão e no `validateSelection`), `planGoal`, `wakeWindow`, `currentTrainingDays`, `buildProfile` |
| `StoredProfile.healthSource`, `SaveProfileInput`, `CompleteOnboardingInput`, `profileToParams` | `ProfileRepository`, `OnboardingRepository`, `useConfirmOnboarding.ts:52`, `loadReviewInput.ts:59` |
| `parseMockHealthScenario` | só `src/health/index.ts:9` |
| `HealthRead` (estado `unavailable`) | só `app/(onboarding)/health.tsx` |
| `HealthSourceCard` | só `app/settings.tsx:77` |

O `nextCycle` (`useStartNextCycle.ts`) não monta `PlannerInput` e copia as metas do programa, então não muda.

## Verificar no `/test`

1. **HS-T1/HS-T2, tela de saúde sem números.** O handoff só viu a tela num smoke em en. Repro: `pnpm web` e, numa
   segunda subida, `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical pnpm web --clear`; percorrer o onboarding até
   `/health` em pt-BR e en, nos viewports 390 × 844 e 375 × 667. Esperado: cena, título, um card "A leitura chega
   na versão nativa", sem `intro`, sem números, sem "simulado" nem "Ajustes", e "Continuar" leva a `/result`.
2. **Texto de carregamento.** Na mesma passada, observar se "Lendo o Apple Health…" chega a aparecer antes do
   card. Se aparecer, registrar no relatório (ver a decisão em aberto 3).
3. **HS-T3, perfil e plano iguais com e sem o simulado.** O Vitest prova o motor (HS-R9); a tela, não. Repro:
   mesmas respostas nas duas subidas (S2 "Acordar mais cedo", B2 com algum treino) e comparar pilares, foco e tipo
   em `/result` e a lista de quests e o horário de acordar no plano. Esperado: idênticos, sem a quest "Caminhar"
   de passos.
4. **HS-T4, Ajustes.** Esperado nas duas subidas: "Fonte dos dados: Nenhuma por enquanto" / "None yet", a frase
   `notConnectedHint` e o rótulo de acessibilidade "Fonte dos dados de saúde: Nenhuma por enquanto".
5. **HS-T5, revisão com `shortSleep`.** Repro: `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=shortSleep pnpm web --clear`,
   programa com a quest de acordar, relógio deslocado até a revisão, semana toda marcada. Esperado: a quest sobe e
   não aparece o aviso de limite de sono.
6. **HS-T6, perfil antigo com `steps`.** Esta é a afirmação de maior risco: o handoff não percorreu nenhum
   programa legado. Repro: importar um backup cujo `profiles.baseline` não tenha `source` e cujo programa tenha a
   quest `steps` e revisão pendente. Esperado: a revisão abre sem erro, "Caminhar" segue com a meta gravada,
   nenhuma sugestão ou troca oferece `steps`, e uma nota baixa em "Caminhar" oferece trocas do mesmo pilar sem
   travar.
7. **Onboarding completo até confirmar o plano.** O smoke do handoff abriu `/result` direto e caiu no erro de
   respostas. Repro: do zero, responder tudo, confirmar o plano e assinar o contrato; a gravação passa por
   `OnboardingRepository.complete` com `healthSource: "simulated"` e baseline nulo.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `useHealthRead` (estado `unavailable`) e `HealthSourceCard` sem teste unitário | fora de escopo: tela não tem teste unitário na v1; coberto pela passada do `/test` (itens 1 e 4) |
| Revisão com programa que já tem `steps` e perfil `simulated` | aberta: nenhum teste do motor monta esse caso. O HS-R8 cobre a sugestão e a troca de outras quests, não a de `steps` já no programa. Fica para o `/test` (item 6) |
| Backup exportado com `source` e importado de volta | aberta, risco baixo: a validação aceita qualquer objeto JSON (`validate.ts:103`), mas nenhum teste faz a ida e volta com a chave |
| Casos de referência `life-reset-run-1/2` | fora de escopo: as fixtures ainda não existem (pendência da transcrição no `docs/PENDING.md`) |

## Corte mínimo da spec

Os seis itens do corte estão no código. Dois desvios, ambos decididos no plano:

- A spec pede o descarte "no ponto de entrada"; o plano pôs o descarte no motor (`src/engine/health.ts`), que
  recebe a fonte junto com a leitura. O efeito é o mesmo, e um chamador novo não consegue esquecer o filtro.
- A spec diz que o `/test` continua vendo telas com dados pela variável de ambiente. Não é mais verdade: com
  `typical`, o provider devolve números, mas a tela mostra `unavailable` e o motor ignora tudo (HS-Q1, opção a).

## Decisões em aberto

1. **Nome da branch.** A atual não passa no regex. Recomendação: renomear para `feat/health-no-simulated-data`
   antes do primeiro commit (`git branch -m feat/health-no-simulated-data`); a branch não tem remoto nem commit
   próprio.
2. **Commits que compilam ou commits por camada pura.** Os campos obrigatórios novos amarram o motor, os dados e
   três arquivos de `src/features` num ciclo: o `loadReviewInput.ts` precisa do `sleepSource` do motor e do
   `StoredProfile.healthSource` dos dados, e o `useConfirmOnboarding.ts` precisa do `OnboardingInputs.healthSource`,
   que só compila com o `ProfileInput.healthSource` do motor. As chaves de i18n são tipadas
   (`src/i18n/i18next.d.ts`), então as telas e os dicionários também andam juntos. Medi num worktree temporário:
   só o motor com o `useOnboardingInputs` falha no `tsc` em `loadReviewInput.ts`, `OnboardingRepository.test.ts` e
   `ReviewRepository.test.ts`; o plano abaixo passa no `tsc` em cada passo. Recomendação: o plano abaixo. A
   alternativa é um commit por camada pura com os intermediários quebrando o `tsc`, aceitável só porque o repo
   faz squash no merge.
3. **Texto de carregamento da tela de saúde.** Recomendação: decidir depois do `/test` (item 2). Se a frase
   aparecer, trocar `healthRead.loading` por algo neutro numa tarefa pequena ou esconder o carregamento quando a
   fonte não for medida.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | exit 0, "Checked 468 files … No fixes applied" |
| `pnpm typecheck` | exit 0 |
| `tsc --noEmit` em cada prefixo do plano de commits (worktree temporário, já removido) | exit 0 depois dos commits 2, 3 e 4 |
| `pnpm test` | não rodado aqui (é do `/test`); o handoff registrou 84 arquivos e 1929 testes |

## Plano de commits

Base: `main` em `04d9666`, na branch `feat/health-no-simulated-data`. Antes do primeiro commit,
`git diff --cached --stat` precisa sair vazio (saiu vazio nesta revisão).

1. `docs(specs): backlog audit of 2026-11-16`
   `specs/BACKLOG.md`, `specs/chapter-covers.md`, `specs/exercise-baseline.md`,
   `specs/health-no-simulated-data.md`, `specs/language-toggle-fix.md`, `specs/native-healthkit.md`,
   `specs/rules-engine.md`
2. `feat(engine): count only measured health readings`
   `src/engine/constants.ts`, `src/engine/health.ts`, `src/engine/profile/index.ts`,
   `src/engine/planner/context.ts`, `src/engine/planner/goals.ts`, `src/engine/planner/training.ts`,
   `src/engine/progression/review.ts`, `src/engine/__tests__/health.test.ts`,
   `src/engine/__tests__/answersUpgrade.test.ts`, `src/engine/__tests__/currentDays.test.ts`,
   `src/engine/__tests__/fixtures/builders.ts`, `src/engine/__tests__/journey.test.ts`,
   `src/engine/__tests__/nextCycle.test.ts`, `src/engine/__tests__/planEdit.test.ts`,
   `src/engine/__tests__/planner.test.ts`, `src/engine/__tests__/profile.test.ts`,
   `src/engine/__tests__/progression.test.ts`, `src/data/mappers/profileMapper.ts`,
   `src/data/repositories/ProfileRepository.ts`, `src/data/repositories/OnboardingRepository.ts`,
   `src/data/__tests__/ProfileRepository.test.ts`, `src/data/__tests__/OnboardingRepository.test.ts`,
   `src/data/__tests__/BackupRepository.test.ts`, `src/data/__tests__/ProgramRepository.test.ts`,
   `src/data/__tests__/ReviewRepository.test.ts`, `src/features/onboarding/useOnboardingInputs.ts`,
   `src/features/onboarding/useConfirmOnboarding.ts`, `src/features/review/loadReviewInput.ts`
3. `feat(health): start the mock provider without health data`
   `src/health/MockHealthProvider.ts`, `src/health/index.ts`, `src/health/types.ts`,
   `src/health/__tests__/MockHealthProvider.test.ts`
4. `feat(app): health screen and settings card without simulated data`
   `app/(onboarding)/health.tsx`, `src/features/onboarding/useHealthRead.ts`,
   `src/features/settings/HealthSourceCard.tsx`, `src/i18n/pt-BR.ts`, `src/i18n/en.ts`,
   `src/i18n/__tests__/onboardingTexts.test.ts`, `src/i18n/__tests__/settingsTexts.test.ts`
5. `docs(claude): health provider starts without data and the engine ignores simulated readings`
   `AGENTS.md`
6. `docs(docs): health screen before the native build and its manual checks`
   `docs/SCREENS.md`, `docs/PENDING.md`
7. `docs(features): health-no-simulated-data`
   `docs/features/health-no-simulated-data/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`,
   `review/review.md`)

Título de PR sugerido: `feat(engine): count only measured health readings`.

Commits realizados: _(o orquestrador preenche)_
