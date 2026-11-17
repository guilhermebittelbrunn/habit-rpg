# Handoff: language-toggle-fix

Implementação do plano `analyze/plan.md` numa rodada autônoma do `/cycle`, sobre o working tree com seis features
empilhadas e sem commit. Para ver só esta feature: `.context/feature-diff.sh after-journey-map --stat`.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| data | `src/data/repositories/BackupRepository.ts` | `ReplaceAllOptions.keepLanguage`. Com a opção, o `DELETE` de `settings` preserva `language` além de `last_backup_at` e o laço de inserção pula a linha `language` do arquivo. Sem ela, nada muda |
| data | `src/data/__tests__/BackupRepository.test.ts` | +2 casos no `describe("replaceAll")` |
| ui | `src/ui/components/Screen.tsx` | Prop `accessory`: linha fixa no topo à direita, antes do conteúdo e fora do `ScrollView` e do `KeyboardAvoidingView`. Estilo só com `space[2]` e `space[4]` |
| app | `src/features/settings/languageChoice.ts` (novo) | `currentLanguage(i18n)` e `applyLanguageChoice(next, i18n, save)`, sem React |
| app | `src/features/settings/__tests__/languageChoice.test.ts` (novo) | 7 casos |
| app | `src/features/settings/useLanguagePreference.ts` | Lê `useTranslation().i18n`; guarda e selo usam `currentLanguage`; grava por `applyLanguageChoice`; `requestReminderSync()` só quando o idioma mudou |
| app | `src/features/app/applyStoredLanguage.ts` | Sem o store; JSDoc atualizado |
| app | `src/state/preferences.ts` | Apagado |
| app | `src/features/backup/useImportBackup.ts` | `useImportBackup({ keepLanguage })`, repassado ao `replaceAll` |
| app | `app/settings.tsx` | Lê `from` com `useLocalSearchParams`; `keepLanguage` quando `from === "onboarding"` |
| app | `app/(onboarding)/questions.tsx` | Só o `openRestore`: `router.push({ pathname: "/settings", params: { from: "onboarding" } })` |
| app | `app/(onboarding)/health.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx` | `accessory={<LanguageToggle />}` no `IllustratedScreen` (o Biome quebrou a tag em várias linhas em `health` e `plan-review`) |
| app | `app/(onboarding)/contract.tsx`, `reminders.tsx` | `accessory={<LanguageToggle />}` no `Screen` |
| app | `app/(onboarding)/journey-summary.tsx` | `overlay` do `HeroScreen` com o seletor numa `View` de `marginLeft: "auto"` |
| i18n | `src/i18n/index.ts` | `lng: i18next.isInitialized ? i18next.language : DEFAULT_LANGUAGE`, com comentário do porquê (Fast Refresh) |
| i18n | `src/i18n/__tests__/reinit.test.ts` (novo) | 3 casos |
| docs | `AGENTS.md` | § Backup (restaurar pelo onboarding mantém o idioma), § Telas (Zustand só para sessão; idioma vem do i18next), § i18n (seletor em todo o onboarding) |
| docs | `docs/SCREENS.md` | § 3: `Health`, `HealthEmpty`, `Result`, `Plan`, `JourneySummary`, `AnchorEdit`, `Contract`, `NotifPermission` com "seletor de idioma no topo, à direita" e `language-toggle-fix` na coluna Spec |

`welcome.tsx` e `LanguageToggle.tsx` não mudaram.

### Usos do store antes de apagar

`grep -rn "usePreferences\|state/preferences" app src` antes de apagar: só `useLanguagePreference.ts` (linhas 9, 21,
22, 29) e `applyStoredLanguage.ts` (6, 14), além do próprio arquivo. Nenhuma feature empilhada importava o store.
Depois da mudança o mesmo `grep` volta vazio e o `pnpm typecheck` passa. Nos docs, o store não aparecia por nome.

## Regras e testes

Sem regra de motor. Os comportamentos novos têm teste:

| Comportamento | Teste |
|---------------|-------|
| O idioma atual é o do i18next; valor fora da lista (`cimode`) vira `pt-BR` | `languageChoice.test.ts` › `currentLanguage` (2 casos) |
| Trocar grava `settings.language` e muda o texto | `languageChoice.test.ts` › "trocar grava o idioma e muda o texto" |
| Escolher o idioma já ativo devolve `"unchanged"` e não grava | › "escolher o idioma que já está na tela não grava" |
| Dessincronia do Fast Refresh: `en` gravado, `init` de novo em pt-BR; o atual passa a pt-BR e escolher en troca de fato | › "texto de volta ao padrão com en gravado…" |
| Falha ao gravar propaga o erro e o texto fica no idioma anterior | › "falha ao gravar propaga o erro…" |
| Trocar não mexe no rascunho do questionário | › "trocar o idioma não mexe no rascunho do questionário" |
| `src/i18n/index.ts` executado de novo mantém o idioma e a instância | `reinit.test.ts` (3 casos) |
| `keepLanguage` preserva o idioma do aparelho e importa o resto do arquivo | `BackupRepository.test.ts` › "com keepLanguage, o idioma do aparelho fica…" |
| `keepLanguage` sem idioma gravado não cria a linha | › "com keepLanguage e sem idioma gravado…" |
| Sem a opção, o idioma do arquivo vale | caso existente "troca o conteúdo atual pelo do arquivo, rascunho incluído" |

Medições:

- `pnpm exec vitest run src/features/settings` → 1 arquivo, 7 passed.
- `pnpm exec vitest run src/i18n/__tests__/reinit.test.ts` → 3 passed.
- `pnpm exec vitest run src/data/__tests__/BackupRepository.test.ts` → 36 passed.
- Mutação do `reinit.test.ts`: com `lng: DEFAULT_LANGUAGE` de volta em `src/i18n/index.ts`, o caso "mantém o idioma
  em uso e a mesma instância" falha (1 failed, 2 passed). O arquivo foi restaurado de uma cópia em `/tmp` logo depois,
  e o `grep -n "lng:"` confirmou a linha nova.

## Schema

Nenhuma migration. `BACKUP_SETTINGS_KEYS` e o `schemaVersion` do backup não mudaram. Dado existente não é tocado.

## Códigos de erro e i18n

Nenhum código de erro novo e nenhuma chave nova. O seletor usa `questionnaire.language.*` e `settings.language.*`,
que já existem nos dois idiomas. `parity.test.ts` passa no `pnpm gates`.

## Desvios em relação ao plano

- `languageChoice.test.ts` tem 7 casos, não 6: o caso 1 do plano virou dois (idioma suportado e valor fora da lista).
- `reinit.test.ts` tem 3 casos: além do que o plano pede, um que confirma o idioma padrão no primeiro carregamento e
  outro que troca nos dois sentidos depois de reexecutar.
- `AGENTS.md` § Telas: a frase antiga citava "check-in de energia do dia" como preferência em Zustand. Não existe
  store disso em `src/state` (só `celebrations`, `onboarding` e `review`), então a frase nova lista os três, como o
  plano propõe.

Nenhuma decisão do plano se mostrou errada.

## Decisões em aberto

- `CLAUDE.md`, mapa do repositório: a linha de `src/state/` ainda diz "Stores Zustand (sessão do app, preferências)".
  Ficou como está porque o plano não lista o `CLAUDE.md`. Fica para o `/review` decidir se troca por "sessão do app".
- O valor `"onboarding"` do parâmetro `from` aparece literal em `questions.tsx` e `settings.tsx`, como no plano. Se o
  `/review` preferir uma constante compartilhada, a mudança é pequena.
- LF-Q1 a LF-Q5 seguem com a recomendação do plano.

## Validação

- `pnpm gates` (check + typecheck + test) → exit 0. Biome: "Checked 496 files … No fixes applied". Vitest: 94 arquivos,
  2229 testes passando.
- Antes disso, o `pnpm check` acusou formatação em 5 arquivos desta feature (`health.tsx`, `journey-summary.tsx`
  com ordem de import, `plan-review.tsx`, `BackupRepository.ts`, `useImportBackup.ts`). Corrigi com
  `pnpm exec biome check --write` só nesses arquivos. O diff de `health.tsx` contra o snapshot mostra só o import e a
  prop.
- Smoke, só para destravar: com a porta 8081 livre, subi o `pnpm web`, baixei o bundle web
  (`entry.bundle?platform=web`, HTTP 200, cerca de 6 MB) e `/welcome` respondeu 200. Derrubei o processo que subi, e
  `lsof -ti tcp:8081` voltou vazio. Não abri navegador nem salvei screenshot. Isso mostra que o bundle compila, não
  que as telas funcionam.

## A verificar no `/test`

Nada disto foi medido nesta etapa:

- LF-T1: o seletor aparece no topo à direita em `health`, `result`, `if-then`, `plan-review`, `journey-summary`,
  `contract` e `reminders`, sem cobrir título nem botão, em 390 × 844 e 375 × 667. Repro: percorrer o onboarding do
  zero.
- No SE (375 × 667), se o título da `contract` e da `reminders` continua visível sem rolar com a linha nova do
  `accessory`.
- LF-T2/T3/T5: trocar em cada rota muda a tela inteira e o selo acompanha o texto, nos dois sentidos.
- LF-T4 e LF-T8: trocar na pergunta 5 com resposta marcada e na `if-then` depois de editar uma âncora mantém o estado.
- LF-T6/T7: escolher o idioma ativo não grava; toque duplo grava uma vez.
- LF-T9: restaurar pela primeira pergunta um backup em en com o seletor em pt-BR deixa o app em pt-BR, também depois
  de recarregar. Repro no §8.1 do plano.
- LF-T10: importar pelos Ajustes (abertos pelo Perfil, sem `from`) continua trazendo o idioma do arquivo.
- LF-T11/T12: recarregar em en na `plan-review` volta em en com selo "EN"; o `LanguagePicker` dos Ajustes marca o
  idioma do texto.
- `journey-summary`: o seletor fica à direita no `overlay`, sem o botão de voltar ao lado.

## Pendências manuais

- LF-P1 (iPhone): roteiro I1 a I4 e LF-T13 a LF-T15 do §8.3 do plano, com o Expo Go ligado ao `pnpm start`. A spec só
  fecha depois disso. Vai para o `docs/PENDING.md` no `/review`.
