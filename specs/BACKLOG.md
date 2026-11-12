# Backlog

Índice priorizado das specs em `specs/`. Fonte da **ordem**; o conteúdo está em cada arquivo. Regravado
pelo `/spec`. Contrato em [`README.md`](README.md).

Última auditoria (`/spec --sync`): 2026-11-11, contra `origin/main` em `f1582d0` (PR #3 mergeada). Esta
rodada conferiu no código as nove specs que a PR #3 entregou, arquivou as nove em `docs/features/<slug>/spec.md`
e corrigiu referências que a PR #3 deixou desatualizadas em `rules-engine`, `native-healthkit` e
`app-icon-splash`.

## Contadores

Specs em `specs/`, pelo `status` gravado em cada arquivo depois desta auditoria:

| status | quantidade |
|--------|-----------|
| approved | 4 |
| proposed | 4 |
| in-progress | 1 |
| deferred | 1 |
| rejected | 0 |
| superseded | 0 |
| **total** | **10** |

Entregues e arquivadas em `docs/features/`: 16 specs (7 até a PR #2 e 9 da PR #3). Subtarefas de épico
entregues: 3, as três da `rules-engine`.

## Em andamento sem feature ativa

| id | roadmap | o que falta | por que não fecha | quem destrava |
|----|---------|-------------|-------------------|---------------|
| [`rules-engine`](rules-engine.md) | F1 | fixtures `life-reset-run-1/2` | `src/engine/__tests__/fixtures/` só tem `builders.ts`. A transcrição em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md) lista perguntas e opções, mas não a resposta escolhida em cada gravação nem o plano da semana 1 de cada uma | você, anotando as respostas e a semana 1 de cada gravação a partir dos quadros em `.context/ref/` (`docs/PENDING.md`) |

É uma entrega parcial órfã: nove dos dez itens estão no código e nenhuma feature ativa cuida do décimo.

## Ordem recomendada

As cinco primeiras seguem a ordem que você pediu em 2026-11-11.

| # | id | roadmap | título | status | value | effort | depends_on | contends_on | Expo Go |
|---|----|---------|--------|--------|-------|--------|------------|-------------|---------|
| 1 | [`onboarding-language-toggle`](onboarding-language-toggle.md) | F2 | Trocar o idioma durante o questionário | proposed | médio | P | onboarding-polish (entregue) | - | sim |
| 2 | [`questionnaire-v2`](questionnaire-v2.md) | F2 | Questionário com opções descritivas e múltipla escolha onde muda o plano | proposed | alto | M | onboarding-questionnaire (entregue) | `src/engine/types.ts`, `src/engine/constants.ts` | sim |
| 3 | [`engine-baseline-frequency`](engine-baseline-frequency.md) | F1 | Semana 1 a partir do que você já faz, com dias e meta subindo separados | proposed | alto | M | - | `src/engine/constants.ts`, `src/engine/types.ts`, `app/(onboarding)/if-then.tsx` | sim |
| 4 | [`journey-summary`](journey-summary.md) | F2 | Resumo da jornada e data de início no fim do onboarding | proposed | alto | M | onboarding-polish (entregue) | `app/(onboarding)/plan-review.tsx`, `app/(tabs)/today.tsx` | sim |
| 5 | [`milestones`](milestones.md) | F4 | Contrato e compromisso dos 66 dias, marcos de streak, fases e Dia 66 | approved | médio | M | celebrations, onboarding-questionnaire (entregues) | `app/_layout.tsx`, `app/(tabs)/today.tsx`, `app/(onboarding)/plan-review.tsx` | sim |
| 6 | [`quantity-progress`](quantity-progress.md) | F3 | Progresso parcial em quests de quantidade | approved | médio | M | today-screen (entregue) | `src/engine/types.ts`, `src/data/migrations/index.ts`, `app/(tabs)/today.tsx` | sim |
| 7 | [`app-icon-splash`](app-icon-splash.md) | F8 | Ícone, abertura e texto das notificações | approved | baixo | P | - | `app.json`, `package.json` | sim |
| 8 | [`native-healthkit`](native-healthkit.md) | F9 | Fase nativa com Apple Health | approved | alto | G | onboarding-questionnaire, today-screen (entregues) | `app.json`, `package.json`, `app/settings.tsx` | não |
| - | [`screen-time-blocker`](screen-time-blocker.md) | v2 | Bloqueio de redes sociais pelo Tempo de Uso do iOS | deferred | médio | G | native-healthkit | `app.json`, `package.json` | não |

Todas as `depends_on` das oito primeiras estão entregues e arquivadas. Por que nessa ordem:

- As quatro `proposed` vêm antes das `approved` que sobraram porque mexem no que se decide no Dia 1: as
  respostas, a frequência de partida e a data de início. Mudar isso com um programa de 66 dias em andamento
  custa mais (respostas da versão 1 a converter, revisão semanal que recalcula os sinais, plano que só muda
  ao refazer o questionário). `quantity-progress` e `app-icon-splash` podem entrar a qualquer momento.
- `onboarding-language-toggle` primeiro: é pequena, não muda regra do motor e não tem texto proposto ao
  PRODUCT-SPEC. É a única das cinco que pode ir ao `/analyze` sem decisão sua antes.
- `questionnaire-v2` antes da `engine-baseline-frequency`: as duas mudam a versão do questionário e o B2.
  Em sequência, sem instalar no meio, dividem uma versão nova só.
- `engine-baseline-frequency` antes da `journey-summary`: o resumo mostra a semana 1 dia a dia, e os dias
  saem da regra nova.
- `journey-summary` antes da `milestones`: o contrato precisa do programa gravado, e com o resumo o
  programa só é gravado depois dele. Fazer o resumo primeiro evita mexer duas vezes no fim do onboarding.
- `questionnaire-v2`, `engine-baseline-frequency`, `journey-summary` e `milestones` trazem texto proposto
  ao PRODUCT-SPEC. Cada uma só vai ao `/analyze` depois de o texto entrar lá.
- `native-healthkit` exige Xcode 26.4 (a máquina tem 26.2) e build de desenvolvimento.
  `screen-time-blocker` depende dela e provavelmente da conta paga.

## Fila sequencial para um workspace

| ordem | id | o que precisa antes |
|-------|----|---------------------|
| 1 | `onboarding-language-toggle` | aprovação da spec |
| 2 | `questionnaire-v2` | aprovação da spec e do texto proposto ao PRODUCT-SPEC |
| 3 | `engine-baseline-frequency` | aprovação da spec e do texto proposto ao PRODUCT-SPEC |
| 4 | `journey-summary` | aprovação da spec e do texto proposto ao PRODUCT-SPEC |
| 5 | `milestones` | aprovação do texto do compromisso ao PRODUCT-SPEC (a spec já é `approved`) |
| 6 | `quantity-progress` | nada |
| 7 | `app-icon-splash` | nada; o item 3 tem pergunta em aberto |

## Lotes paralelos

Calculado em 2026-11-11 a partir do `contends_on` gravado em cada arquivo, para as specs `proposed` e
`approved` com `depends_on` entregue, na ordem acima. A `native-healthkit` fica fora: as dependências estão
entregues, mas ela exige Xcode 26.4 e build de desenvolvimento. Teto de 3 specs por lote, por decisão: acima
disso, o custo de token e a sua revisão no dia seguinte deixam de compensar.

| lote | specs | o que cada uma toca | por que não colidem |
|------|-------|---------------------|---------------------|
| 1 | `onboarding-language-toggle`, `questionnaire-v2`, `journey-summary` | topo das boas-vindas e das perguntas; tipos e constantes do motor; revisão do plano e Hoje | `contends_on` disjuntos (a primeira declara lista vazia) |
| 2 | `engine-baseline-frequency`, `milestones`, `app-icon-splash` | constantes, tipos e `if-then`; `_layout`, Hoje e revisão do plano; `app.json` e `package.json` | `contends_on` disjuntos |
| 3 | `quantity-progress` | tipos, migrations e Hoje | sozinha |

Fora do lote 1, nominalmente:

- `engine-baseline-frequency` não entra com `questionnaire-v2`: as duas alteram `src/engine/constants.ts` e
  `src/engine/types.ts`.
- `milestones` não entra com `journey-summary`: as duas alteram `app/(tabs)/today.tsx` e
  `app/(onboarding)/plan-review.tsx`.
- `quantity-progress` não entra com `questionnaire-v2` (`src/engine/types.ts`) nem com `journey-summary`
  (`app/(tabs)/today.tsx`). No lote 2 também colide, com `engine-baseline-frequency` (`src/engine/types.ts`)
  e com `milestones` (`app/(tabs)/today.tsx`).
- `app-icon-splash` não colide com nada do lote 1. Ficou de fora só pelo teto de 3.

Ressalvas:

- O lote 1 contraria a ordem recomendada: a `journey-summary` iria depois da `engine-baseline-frequency`.
  Em paralelo, o resumo mostra os dias pela regra atual e passa a mostrar a nova quando a outra entrar.
- `journey-summary` e `milestones` mudam o fim do onboarding, e `questionnaire-v2` e
  `engine-baseline-frequency` mudam a versão do questionário. O `contends_on` não lista
  `src/engine/questionnaire/questions.ts` nem a confirmação do onboarding, então lote disjunto reduz conflito
  sem eliminar. Duas features ainda podem brigar num arquivo que nenhuma das duas previu.
- Processo: só um workspace roda a auditoria (`--audit-only`); os demais usam `--no-audit`. Sem isso, o
  `BACKLOG.md` é reescrito por vários agents ao mesmo tempo.

## Gates

Medidos em 2026-11-11 sobre `f1582d0`, com o working tree desta rodada (só `specs/` e `docs/` alterados):

| gate | resultado |
|------|-----------|
| `pnpm check` | saída 0, 387 arquivos, nenhuma correção |
| `pnpm typecheck` | saída 0 |
| `pnpm test` | saída 0, 58 arquivos, 1.234 testes passando |

## Deriva registrada nesta auditoria

| id | especificado | implementado | leitura |
|----|--------------|--------------|---------|
| `quest-card-scenes` | card mostra a dificuldade | card mostra meta, XP, frequência e estado, sem dificuldade (`src/features/today/useQuestText.ts:93`) | a spec estava errada: nenhuma regra do PRODUCT-SPEC define dificuldade de quest. Nota na spec arquivada |
| `settings-polish` | linha do Apple Health com "conectado/não conectado" | linha com a fonte dos dados, "Simulado" (`src/features/settings/HealthSourceCard.tsx:15`) | a spec estava errada; era a recomendação dela mesma. Nota na spec arquivada e na `native-healthkit` |
| `settings-polish` | o diálogo do refazer diz que os hábitos formados ficam | diz que a lista recomeça, porque o Perfil lê só o programa atual (`src/features/profile/useProfileOverview.ts:48`) | o texto diz a verdade sobre o código. A divergência com o PRODUCT-SPEC está nas pendências |
| `rules-engine` | resgate em `src/engine/reminders/rescue.ts` | a PR #3 moveu a regra para `rescueStartsOn` (`src/engine/progression/rescue.ts:55`), usada pela Hoje e pelos lembretes | referência corrigida na spec |

## Pendências e achados sem dono

Conferidos em 2026-11-11 sobre `f1582d0`.

| pendência | situação medida | dono |
|-----------|-----------------|------|
| Transcrever as gravações 1 e 2 do Life Reset | parcial: a transcrição está em [`research/life-reset-onboarding.md`](research/life-reset-onboarding.md), sem as respostas escolhidas e sem a semana 1 de cada gravação; `src/engine/__tests__/fixtures/` só tem `builders.ts` | você (`docs/PENDING.md`) |
| Abrir o app no Expo Go e percorrer F2 a F7 no iPhone (migrations `0002` a `0006`, lembretes, backup) | abertas, critérios 🔒 | você (`docs/PENDING.md`) |
| Xcode 26.4 para a F9 | aberta: `xcodebuild -version` mostra 26.2 | você (`docs/PENDING.md`) |
| `pnpm` x86_64 em `~/.local/bin` | aberta | você (`docs/PENDING.md`) |
| Artes extras (classes, fases, medalhas, faixas) | aberta: as quatro artes de faixa seguem `null` em `src/features/illustrations/scenes.ts:166` a `:169`, e "Subiu de nível" e o Perfil usam o recorte da folha do personagem | você (`docs/PENDING.md`); a `milestones` usa as de fase e de medalha, com cena de quest no lugar |
| Hábitos formados no ciclo seguinte: o PRODUCT-SPEC diz que continuam (`docs/PRODUCT-SPEC.md:290`), o Perfil lê só o programa atual (`src/features/profile/useProfileOverview.ts:48`) | achado em 2026-11-11, vindo do review da `settings-polish` | `milestones` (fatia 2, ciclo 2) |
| `Invalid VFS state` no web ao abrir a URL de novo na mesma sessão (`DB_OPEN_FAILED`) | aberta; o contorno é `agent-browser reload` em vez de `open` | **sem dono**; afeta todo `/test` no navegador |
| `rescueQuests` (`src/engine/progression/rescue.ts:31`) só é chamada por teste | confirmado: o app usa `rescueStartsOn` (`rescue.ts:55`), chamada em `src/engine/progression/board.ts:94` e `src/engine/reminders/schedule.ts:82` | **sem dono**; recomendação: apagar a função e o teste dela na próxima spec que mexer em `src/engine/progression/` |
| Q12: `post_meal_walk` com meta em minutos e vínculo de passos (`src/engine/catalog/quests.ts:315` e `:319`) | aberta, sem regra no PRODUCT-SPEC | `native-healthkit` |
| Q1 a Q10 do plano da subtarefa 1 | abertas, adotadas como provisórias | você |
| Sete sinais do questionário que nenhuma regra lê (B1, C1, E1, E2, F1, G1, H1) | confirmado: só aparecem em `src/engine/questionnaire/signals.ts:36` a `:49` | `questionnaire-v2` (fatia 3 e pergunta em aberto) |
| Abstinência só começa a ganhar dias na semana 4 da quest; o PRODUCT-SPEC diz "+1 dia/sem" desde 3× | confirmado: `src/engine/progression/review.ts:248` e `:274` | `engine-baseline-frequency` |
| Penalidade de vícios no Drive diferente com e sem Disciplina em A2 (D1 único × V1 múltiplo) | confirmado: `src/engine/questionnaire/signals.ts:31` | `questionnaire-v2` (fatia 2) |
| `getLatest` lança `SyntaxError` com JSON corrompido (`src/data/mappers/answersMapper.ts:25`, `profileMapper.ts:105`) | aberta, risco baixo | nenhum (aceita no review) |
| `STATE.md` com `review` em `in-progress` depois do merge | aberta em 9 features: `onboarding-questionnaire`, `today-screen`, `weekly-review`, `insight-profile`, `reminders`, `backup-settings`, `rules-engine-planner`, `rules-engine-progression-xp` e `illustrations` | quem rodar o `/review` ou o `/observe` delas |
| Links de "Spec de origem" no `analyze/plan.md` das nove features da PR #3 apontam para `specs/<id>.md` com `../../../../`, que sai do repositório | quebrados desde a escrita; agora a spec mora em `docs/features/<slug>/spec.md` | quem rodar o `/observe` delas (a auditoria não edita `docs/features/` além do `spec.md`) |
| `openDatabase` e `createExpoSqliteAdapter` sem teste unitário | aceita no review da F0 | nenhum (fica registrada) |

Fechadas em auditorias anteriores e não reabertas: V2 (`A2` malformado), V3 (ordem das colunas de
`profiles`), `getBaseline` com janela de 0 dias, Q11 (`avgSleepHours`), versão gravada das respostas no
backup, skills globais, `agent-browser` 0.27.0.

## Fica para a v2 (sem spec ainda)

Temporadas e ranks · conquistas · mini-ferramentas (timer de meditação, Pomodoro, respiração) · widgets ·
conta paga + EAS Build/Update · automação da reinstalação semanal. O bloqueio de redes sociais já tem spec,
`deferred`: [`screen-time-blocker`](screen-time-blocker.md).

## Entregues

| id | roadmap | título | entregue em | spec arquivada |
|----|---------|--------|-------------|----------------|
| `foundation` | F0 | Fundação do app | 2026-11-09 (`origin/main` em `9bfe226`) | [`docs/features/foundation/spec.md`](../docs/features/foundation/spec.md) |
| `onboarding-questionnaire` | F2 | Questionário e montagem do plano | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/onboarding-questionnaire/spec.md`](../docs/features/onboarding-questionnaire/spec.md) |
| `today-screen` | F3 | Tela Hoje | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/today-screen/spec.md`](../docs/features/today-screen/spec.md) |
| `weekly-review` | F4 | Revisão semanal | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/weekly-review/spec.md`](../docs/features/weekly-review/spec.md) |
| `insight-profile` | F5 | Insight e Perfil | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/insight-profile/spec.md`](../docs/features/insight-profile/spec.md) |
| `reminders` | F6 | Lembretes | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/reminders/spec.md`](../docs/features/reminders/spec.md) |
| `backup-settings` | F7 | Backup e ajustes | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/backup-settings/spec.md`](../docs/features/backup-settings/spec.md) |
| `illustrations` | F8 | Ilustrações | 2026-11-11 (PR #3, `f1582d0`; o encaixe veio na PR #2) | [`docs/features/illustrations/spec.md`](../docs/features/illustrations/spec.md) |
| `quest-card-scenes` | F8 | Card de quest com a cena inteira | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/quest-card-scenes/spec.md`](../docs/features/quest-card-scenes/spec.md) |
| `today-visual` | F3 | Hoje no visual do protótipo | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/today-visual/spec.md`](../docs/features/today-visual/spec.md) |
| `quest-detail` | F3 | Detalhe e histórico da quest | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/quest-detail/spec.md`](../docs/features/quest-detail/spec.md) |
| `celebrations` | F4 | Celebrações de dia, nível e hábito formado | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/celebrations/spec.md`](../docs/features/celebrations/spec.md) |
| `onboarding-polish` | F2 | Boas-vindas e fechamento do onboarding | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/onboarding-polish/spec.md`](../docs/features/onboarding-polish/spec.md) |
| `review-polish` | F4 | Revisão semanal no visual do protótipo | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/review-polish/spec.md`](../docs/features/review-polish/spec.md) |
| `insight-profile-polish` | F5 | Insight e Perfil no visual do protótipo | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/insight-profile-polish/spec.md`](../docs/features/insight-profile-polish/spec.md) |
| `settings-polish` | F7 | Ajustes com confirmação e status do Apple Health | 2026-11-11 (PR #3, `f1582d0`) | [`docs/features/settings-polish/spec.md`](../docs/features/settings-polish/spec.md) |

Subtarefas de épico entregues (a spec do épico continua em `specs/` até o último item):

| subtarefa | épico | entregue em | histórico |
|-----------|-------|-------------|-----------|
| `rules-engine-profile-catalog` | `rules-engine` | 2026-11-09 (PR #1, `9dc814c`) | [`docs/features/rules-engine-profile-catalog/`](../docs/features/rules-engine-profile-catalog/STATE.md) |
| `rules-engine-planner` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-planner/`](../docs/features/rules-engine-planner/STATE.md) |
| `rules-engine-progression-xp` | `rules-engine` | 2026-11-10 (PR #2, `9795a2a`) | [`docs/features/rules-engine-progression-xp/`](../docs/features/rules-engine-progression-xp/STATE.md) |
