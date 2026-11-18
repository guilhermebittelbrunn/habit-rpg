---
id: native-healthkit
title: Fase nativa com Apple Health
status: approved
roadmap: F9
value: alto
effort: G
area: [config, health, app, i18n]
expo_go: não
depends_on: [onboarding-questionnaire, today-screen]
contends_on: [app.json, package.json, app/settings.tsx]
feature: -
updated: 2026-11-18
---

# Fase nativa com Apple Health

## Situação

Até aqui os dados de saúde são simulados. Para o ponto de partida ser real e as quests de passos, treino,
sono e meditação se concluírem sozinhas, o app precisa sair do Expo Go e ganhar um build próprio com
HealthKit.

## Origem

- `PRODUCT-SPEC.md` § Stack técnica — modos de instalação, limites da conta gratuita.
- `PRODUCT-SPEC.md` § Integração com Apple Health — 6 tipos de dado, regras de auto-conclusão, sem dados.
- `PRODUCT-SPEC.md` § Decisões em aberto — pré-requisitos (Xcode 26.4).

## O que já existe no repo

- F0: interface `HealthProvider` em `src/health/types.ts:42` (o método de mudanças se chama `subscribe`,
  na linha 49; o campo `source`, na linha 43, entrou com a `settings-polish`) e mock em
  `src/health/MockHealthProvider.ts:145`, com `source: "simulated"` (`:146`) e cenários em `:12`.
  A escolha do provider fica em `getHealthProvider()` (`src/health/index.ts:6`), que devolve sempre o mock; desde a
  `health-no-simulated-data` o mock começa em `noData` (`src/health/MockHealthProvider.ts:17`), e os outros cenários
  só valem com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO` (`src/health/index.ts:9`). F2/F3: telas que consomem o provider.
- Nada de HealthKit, Nitro ou `expo-dev-client` no `package.json`, no `app.json` ou em `src/` (conferido em
  2026-11-11). O `app.json` também não tem `ios.bundleIdentifier` nem `locales`, que os textos de permissão em
  pt-BR e en vão pedir.
- O motor só aceita leitura com fonte `appleHealth` (`isMeasuredHealthSource` e `measuredBaseline` em
  `src/engine/health.ts`; `MEASURED_HEALTH_SOURCES` em `src/engine/constants.ts:332`): perfil, treino
  (`currentTrainingDays`, `src/engine/planner/training.ts:7`), elegibilidade e meta de passos, horário de acordar e
  sono da revisão. A fonte chega pelo `healthSource` do planner (`src/features/onboarding/useOnboardingInputs.ts:33`,
  `src/features/review/loadReviewInput.ts:67`) e pelo `sleepSource` da revisão (`loadReviewInput.ts:78`), e o
  baseline do perfil é gravado com a fonte (`src/data/mappers/profileMapper.ts:88`). Quando esta spec trocar o
  provider, tudo isso passa a ler o Apple Health sem outra mudança no motor. Fica em aberto se 0 treino medido deve
  vencer a resposta de B2 (`docs/PENDING.md:387`, item da `engine-baseline-frequency` para a F9).
- Com a fatia 2 da `engine-baseline-frequency` (em `main` desde a PR #5, `0d05e1a`), o número medido vira só a
  sugestão marcada no "Já faço isso" de cada quest de treino (`suggestedCurrentDays`,
  `src/engine/planner/training.ts:21`); se a pessoa mudar a resposta, vale a resposta. Decidir se o treino
  medido vence uma resposta mudada é a BCF-Q4, registrada no `docs/PENDING.md` para a F9.
- A `app-icon-splash` (em `main` desde a PR #5) deixou duas pendências para esta spec: conferir o ícone e
  a abertura no primeiro build de desenvolvimento (AIS-P1) e decidir a abertura nativa, que pede o
  `expo-splash-screen` (AIS-P2). As duas estão no `docs/PENDING.md`.
- A [`health-no-simulated-data`](../docs/features/health-no-simulated-data/spec.md) está em `main` desde a PR #9
  (`fac903a`): sem o provider nativo o app não tem dado de saúde, e a tela `Health` do onboarding fica no estado
  `unavailable`, sem números (`app/(onboarding)/health.tsx:43`; `src/features/onboarding/useHealthRead.ts:36`). Esta
  spec parte desse padrão: o provider nativo substitui o "sem dados", e a tela volta a mostrar a leitura. Nota da
  auditoria de 2026-11-17.
- **Lacuna:** a implementação HealthKit e o build.

## Proposta — corte mínimo

- [ ] `expo-dev-client`, config plugin do `@kingstinct/react-native-healthkit` e `react-native-nitro-modules`;
      entitlements e textos de permissão em pt-BR e en.
- [ ] `HealthKitProvider` com leitura de passos, distância, treinos, sono e água; escrita de mindfulness.
- [ ] Baseline de 30 dias no onboarding com dados reais.
- [ ] Auto-conclusão pelas regras do PRODUCT-SPEC, ao abrir e em segundo plano (`subscribeToChanges` da
      biblioteca, atrás do `subscribe` do provider);
      marcação manual continua possível.
- [ ] Quest concluída pelo Apple Health aparece já marcada na Hoje, com o selo "via Apple Health".
- [ ] Build de desenvolvimento e build Release instalados no iPhone pela conta gratuita, com roteiro em
      `docs/`.

### Telas

Artboards do [`docs/SCREENS.md`](../docs/SCREENS.md):

- `Health` e `HealthEmpty`: leitura dos 30 dias com dados reais, acesso negado e falta de dados.
- `TodayStates`: selo "via Apple Health" no card concluído sozinho.
- `Settings`: linha do Apple Health. Desde a `health-no-simulated-data`, a linha mostra "Nenhuma por enquanto" enquanto a fonte não é `appleHealth` (`src/features/settings/HealthSourceCard.tsx:16` e `:17`); esta spec troca a fonte para Apple Health e decide se a linha ganha status de conexão.

### Fora do corte

- Conta paga, EAS Build/Update, widgets (v2).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `config` | `app.json`/`app.config.ts`, dependências nativas |
| `health` | `HealthKitProvider` |
| `app` | escolha do provider, telas de permissão |
| `i18n` | textos de permissão |

## Riscos e trade-offs

- Exige Xcode 26.4+ (medido em 2026-11-17: 26.2, build 17C52): pendência em `docs/PENDING.md`. Não roda no Expo Go nem
  no `pnpm web`, então o `/cycle` não consegue validar esta spec sozinho.
- O artboard `Health` tem "Permitir acesso" e "Agora não"; hoje a tela só tem "Continuar". O pedido de
  autorização e o que fazer com leitura negada, que o HealthKit não informa, não estão no PRODUCT-SPEC.
- Build da conta gratuita expira em 7 dias; reinstalar preserva o banco se o app não for apagado.
- Daqui em diante o `/test` no navegador continua com o mock; HealthKit só por roteiro manual.

## Sinais de pronto

- No iPhone, o onboarding mostra médias reais de passos e sono.
- Andar até a meta conclui `passos` sem toque.
- Meditação feita no app aparece no app Saúde.

## Perguntas em aberto

- Ler frequência cardíaca em repouso para o pilar Body? Respondida: não. O PRODUCT-SPEC § Integração com
  Apple Health lista 6 tipos, sem frequência cardíaca.
- Como o provider pede autorização e trata leitura negada? — **recomendação:** pedir na tela `Health`
  ("Permitir acesso") e tratar negado como "sem dados", que é o que o HealthKit deixa ver.
