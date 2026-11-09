# Review: foundation (F0)

Revisão do working tree da `feat/foundation` contra `docs/review-checklist.md`, `CLAUDE.md` e `AGENTS.md`.
Li o diff inteiro (tudo está untracked), o `develop/handoff.md` e o `analyze/plan.md` (incluindo
"Decisões do usuário"). Não subi o app nem rodei a suíte de testes: isso fica com o `/test`.

## Branch

| Campo | Valor |
|-------|-------|
| Nome | `feat/foundation` |
| Origem | criada nesta etapa com `git switch -c` a partir de `main` (protegida), levando o working tree |
| Por que sem `<project>` | a F0 toca config, data, health, ui, app e i18n; diff de várias camadas omite o prefixo |
| Regex do `/review` | `branch OK: feat/foundation` |
| Remoto | nenhum configurado |

## Revisão

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `metro.config.js:9-19` (antes) | Os headers COOP/COEP não chegam ao HTML (`crossOriginIsolated = false`, medido no `/develop`), então não isolam nada. O comentário dizia que serviam ao `SharedArrayBuffer`, coisa que o app não usa. | Removido. Decisão abaixo. |
| `docs/PENDING.md` (seção "Feito") | Registrava pnpm `10.15.1`. `pnpm -v` dá `10.23.0` nos dois binários do `PATH`. | Corrigido. |
| `docs/ARCHITECTURE.md:72-73` | Dizia que o web usaria um `DbAdapter` em memória. O web usa `expo-sqlite`; o adapter em memória só existe no Vitest. | Corrigido. |
| `AGENTS.md:86` × `src/health/types.ts:38` | O `AGENTS.md` documenta `getBaseline(days)`; a interface tem `getBaseline(days, until)`. O desvio está no plano (§5) e tem motivo (o mock não pode ler o relógio), mas o `AGENTS.md` ficou desatualizado e não entrou no diff aprovado da Q2. | Decisão em aberto. |

### 🟢 Sugestão / nit

| `arquivo:linha` | Problema | Ação |
|-----------------|----------|------|
| `src/ui/components/Chip.tsx:26-29` | Sem `onPress` o chip fica desabilitado, mas o `accessibilityState.disabled` dizia `false`. | Corrigido: os dois usam a mesma condição. |
| `src/ui/components/Button.tsx:50` | Passava `typography.bodyStrong` em `style` por cima da variante `body` do `AppText`. | Corrigido: `variant="bodyStrong"`; o import de `typography` saiu. |
| `src/features/settings/LanguagePicker.tsx:18` + `src/ui/components/Chip.tsx:30` | Chips com `accessibilityRole="button"` e `selected` dentro de um `radiogroup`. No web isso vira `aria-selected` em botão, atributo que o ARIA não prevê para esse papel. O padrão seria `radio` com `checked`. | Não mexi: a leitura em VoiceOver muda e precisa ser medida. Vai para o `/test`. |
| `package.json:51-61` | `pnpm.supportedArchitectures` contorna um problema da máquina: `~/.local/bin/pnpm` é x86_64 e vem antes do pnpm do Homebrew no `PATH`. Num pnpm arm64 o campo não muda nada. | Mantido. Pendência nova no `docs/PENDING.md`. |
| `src/data/repositories/SettingsRepository.ts:10-13` | Falha de leitura não vira `DataError`, então no bootstrap aparece `errors.UNKNOWN` em vez de um código de banco. | Sem ação; não há código de leitura no plano. |
| `specs/foundation.md:68-69` | O risco ainda fala em "adapter em memória no modo web". | Sem ação: `specs/` é da auditoria de backlog. Fica para o `/spec --sync`. |

### ✅ OK

- Fronteiras: `app/` não importa `src/data` nem `src/health` (grep vazio); SQL só em `src/data`; nada de
  HealthKit.
- Nenhuma chamada `*Sync` do `expo-sqlite` fora dos testes (grep vazio). `expoSqliteAdapter.ts` usa só
  `runAsync`, `getAllAsync`, `getFirstAsync`, `execAsync` e `withTransactionAsync`.
- Migration: `db.ts:20-24` aplica cada migration e o `user_version` dentro da mesma transação; falha vira
  `DB_MIGRATION_FAILED`. Consultas com parâmetro usam `?`. O único SQL interpolado é o `PRAGMA
  user_version`, que não aceita parâmetro e recebe um inteiro da lista de migrations.
- `openDatabase.ts:22-24` zera a promessa em falha, então o "Tentar de novo" do `BootError` reabre o banco.
- Idioma: `useLanguagePreference.ts:26-34` grava no banco antes de trocar i18next e store; o `savingRef`
  descarta toques durante a gravação e toques no idioma atual.
- Nenhum hex fora de `src/ui/tokens.ts`, nenhum `console.*`, nenhum número de estilo solto em `app/` ou
  `src/` (grep). As constantes novas de `tokens.ts` (`PRESSED_OPACITY`, `DISABLED_OPACITY`,
  `PROGRESS_BAR_HEIGHT`, `TAB_ICON_SIZE`) não trazem cor nova.
- i18n: nenhum texto de UI literal em JSX; `en.ts` tipado como `Dictionary`; `i18next.d.ts` tipa as chaves;
  `ErrorCode` deriva de `errors.*`. As traduções fazem sentido nos dois idiomas.
- Comentários: os quatro que existem explicam um porquê (PRAGMA sem parâmetro, API assíncrona, init
  síncrono do i18n, fonte que falha não bloqueia). Nenhum aponta para o fluxo de agents.
- Mock de saúde: determinístico (FNV-1a sobre a data), sem `Date.now()` nem `Math.random()`; cobre
  `typical`, `noSleep`, `noData` e `denied`.
- Módulos nativos: `expo-router`, `expo-sqlite`, `expo-localization`, `expo-font`, `react-native-svg` e
  `react-native-safe-area-context` estão na lista do `AGENTS.md`. `react-native-screens`, `expo-linking`,
  `expo-constants` e `expo-status-bar` são peers do `expo-router` aprovados na Q2. `react-native-web`,
  `react-dom` e `@expo/metro-runtime` são só web. Fora disso, só JavaScript puro e fontes.
- Corte mínimo de `specs/foundation.md`: entregue. Divergência registrada: um sétimo componente,
  `AppText`, aprovado no plano.

### Desvios do handoff conferidos

| # | Desvio | Veredito |
|---|--------|----------|
| 1 | `packageManager: pnpm@10.23.0` | Confere com `pnpm -v`. OK. |
| 2 | `pnpm.supportedArchitectures` | Causa confirmada: `file ~/.local/bin/pnpm` dá x86_64, `node -p process.arch` dá arm64. Mantido, com pendência. |
| 3 | `tsconfig` `include` sem `expo-env.d.ts` | OK. Com `typedRoutes` desligado o arquivo não existe. O risco de o `expo start` reescrever o arquivo vai para o `/test`. |
| 4 | `vitest.config.mts` | OK. O `**/*.mts` no `include` cobre o arquivo no `typecheck`. |
| 5 | Biome com `preset` e exclusões de `docs`, `specs`, `.claude`, `**/*.md` | OK. Nenhum `.ts`/`.js` nessas pastas; `.claude` só tem `settings.json` e scripts shell. |
| 6 | Cinco config plugins no `app.json` | OK. Não mudam o Expo Go; só valem num build nativo. |
| 10 | Constantes novas em `tokens.ts` | OK. São de interação, não de cor. |

## Decisão: headers COOP/COEP no `metro.config.js`

**Saem.** O `wasm` em `resolver.assetExts` fica.

- O `/develop` mediu `crossOriginIsolated = false` e `SharedArrayBuffer` indefinido **com** os headers: o
  documento sai de um middleware do Expo CLI que não passa pelo `enhanceMiddleware`. Os headers só iam para
  bundles e para o `.wasm`, onde COOP e COEP não isolam a página.
- No `expo-sqlite@58.0.15`, o `SharedArrayBuffer` só aparece em `invokeWorkerSync`
  (`web/WorkerChannel.ts:98-114`). O projeto não chama API `*Sync`, e M1, M3 e M4 passaram com a página
  sem isolamento. Ou seja, o app já roda hoje sem o efeito que os headers prometiam.
- Manter o trecho deixaria um comentário que descreve algo que não acontece.

Se um dia a API síncrona for necessária no web, o próprio guia do pacote
(`skills/expo-sqlite/references/web-and-config.md`) sugere passar os headers pela opção `headers` do plugin
`expo-router` no `app.json`. Isso precisa ser medido (`crossOriginIsolated` no HTML) antes de ser adotado.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `metro.config.js` | Saiu o `enhanceMiddleware` com COOP/COEP e o comentário; ficou só o `wasm` em `assetExts`. |
| `src/ui/components/Chip.tsx` | `accessibilityState.disabled` segue `disabled \|\| !onPress`, igual ao `disabled` do `Pressable`. |
| `src/ui/components/Button.tsx` | Rótulo com `variant="bodyStrong"` em vez de `typography.bodyStrong` no `style`. |
| `AGENTS.md` | Diff da Q2 e da Q5 do handoff: `db.ts`, `openDatabase.ts`, `openAdapter.ts`; cores provisórias e fontes; `AppText`; peers do `expo-router` e pacotes só web. |
| `docs/ARCHITECTURE.md` | § Ambientes: web usa `expo-sqlite` assíncrono; adapter em memória só no Vitest. |
| `docs/PENDING.md` | pnpm `10.23.0` em "Feito"; três roteiros do iPhone e a troca do pnpm x86_64 em "Aberto". |

## Raio de impacto

Não há código anterior: nenhum consumidor quebra. Dentro da F0, `Chip` é usado só em `LanguagePicker`, e
`Button` em `profile.tsx` e `BootError.tsx`; as duas correções não mudam a aparência. `metro.config.js`
afeta só o servidor de desenvolvimento web. A partir da F1, `src/ui` e `src/data/adapter.ts` passam a ter
vários consumidores.

## Verificar no `/test`

| # | Afirmação | Repro sugerido |
|---|-----------|----------------|
| V1 | O web continua carregando worker e WASM sem os headers COOP/COEP (M1 foi medido com eles). | T1: `agent-browser network requests` mostra `worker.bundle` 200 e `wa-sqlite.wasm` 200 `application/wasm`; `agent-browser errors` vazio. Depois T5 (recarregar e continuar em en). |
| V2 | Toque repetido grava uma vez só (handoff, T7). Pela leitura o guarda existe; a contagem nunca foi medida. | T7: tocar o chip en várias vezes seguidas; a UI não pisca, não aparece erro e o idioma termina em en. |
| V3 | Botão de voltar de Ajustes lido como "Habit RPG, back" (vem de `common.appName` em `app/_layout.tsx:28`). | T3 + T8: snapshot do `agent-browser` em pt-BR e en; registrar o rótulo exato. |
| V4 | O chip selecionado expõe o estado ao leitor de tela (`button` + `selected` dentro de `radiogroup`). | T8: snapshot de Ajustes; conferir se o chip atual aparece como selecionado. Se não aparecer, a correção é `radio` + `checked`. |
| V5 | O `expo start` não reescreve mais o `tsconfig.json`. | Subir `pnpm web`, derrubar pelo PID e rodar `pnpm check`; `git diff tsconfig.json` vazio. |
| V6 | Layout cabe no iPhone SE (375 × 667) nos dois idiomas. | T2 a T4 nessa viewport: abas e chips sem corte. |
| V7 | Fonte que falha cai na fonte do sistema sem bloquear (`useAppBootstrap.ts:22`). Pela leitura não bloqueia; o efeito visual no iOS não foi visto. | Só no iPhone (roteiro manual); no web, opcional bloquear a URL de uma fonte e conferir que o app abre. |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| `openDatabase` (memoização e reset da promessa em falha) sem teste: depende do `expo-sqlite`. | Fora de escopo: exigiria mock do módulo; coberto por leitura e pelo T1. |
| `createExpoSqliteAdapter` sem teste unitário. | Fora de escopo: só roda com `expo-sqlite`; M3 e M4 do `/develop`, T1 e T5 do `/test`. |
| `MockHealthProvider.getBaseline` com `days <= 0`. | Aberta, baixa prioridade: nenhum consumidor na F0. |

Nenhuma regra do motor nesta feature; fixtures de referência não se aplicam.

## Decisões em aberto

1. **`getBaseline(days, until)` no `AGENTS.md`.** Recomendação: corrigir a linha do `AGENTS.md` § Saúde no
   mesmo commit `docs(claude)` da Q2, porque é fato do código e o `AGENTS.md` é a fonte de verdade.
   Não apliquei porque o conteúdo daquele commit foi aprovado fechado.
2. **Papel de acessibilidade do chip de idioma.** Recomendação: decidir depois do V4.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 58 files in 114ms. No fixes applied.` (exit 0) |
| `pnpm typecheck` | `tsc --noEmit` sem saída (exit 0) |

Rodados depois das correções. `pnpm test` não foi rodado aqui; o último resultado é o do handoff
(28/28) e não cobre as mudanças desta etapa, que não tocam código testado.

## Varredura de dado sensível

`docs/features/foundation/` sem token, senha, chave de API, caminho de usuário ou dado de saúde real
(grep por `token|senha|password|secret|api_key|bpm|peso|kg|/Users/`). Os únicos acertos são o nome
`tokens.ts` e a palavra "Pesos" de fonte.

## Plano de commits

Ordem: config e assets primeiro, depois as camadas na ordem do repo, docs, specs e por último os
artefatos. Os commits intermediários de `app` dependem de `i18n`, que entra depois por causa da ordem
fixa das camadas; só o último commit de código passa nos gates sozinho.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `chore(config): scaffold Expo SDK 58 project with pnpm, Biome and Vitest` | `package.json`, `pnpm-lock.yaml`, `.npmrc`, `.nvmrc`, `app.json`, `tsconfig.json`, `metro.config.js`, `vitest.config.mts`, `biome.json` |
| 2 | `chore(assets): add app icon and web favicon` | `assets/icon.png`, `assets/favicon.png` |
| 3 | `feat(data): add DbAdapter, migration runner and settings table` | `src/data/adapter.ts`, `src/data/errors.ts`, `src/data/db.ts`, `src/data/migrations/types.ts`, `src/data/migrations/0001_init.ts`, `src/data/migrations/index.ts`, `src/data/__tests__/memoryAdapter.ts`, `src/data/__tests__/adapter.test.ts`, `src/data/__tests__/migrations.test.ts` |
| 4 | `feat(data): open the expo-sqlite database on native and web` | `src/data/expoSqliteAdapter.ts`, `src/data/openAdapter.ts`, `src/data/openDatabase.ts` |
| 5 | `feat(data): add settings repository` | `src/data/repositories/SettingsRepository.ts`, `src/data/__tests__/SettingsRepository.test.ts` |
| 6 | `feat(health): add HealthProvider interface and deterministic mock` | `src/health/types.ts`, `src/health/HealthProvider.ts`, `src/health/MockHealthProvider.ts`, `src/health/index.ts`, `src/health/__tests__/MockHealthProvider.test.ts` |
| 7 | `feat(ui): add design tokens` | `src/ui/tokens.ts` |
| 8 | `feat(ui): add base components and tab icons` | `src/ui/components/AppText.tsx`, `src/ui/components/Button.tsx`, `src/ui/components/Card.tsx`, `src/ui/components/Chip.tsx`, `src/ui/components/ProgressBar.tsx`, `src/ui/components/Screen.tsx`, `src/ui/components/SectionLabel.tsx`, `src/ui/icons/TabIcons.tsx`, `src/ui/index.ts` |
| 9 | `feat(app): bootstrap fonts, database and initial language` | `app/_layout.tsx`, `app/index.tsx`, `src/features/app/useAppBootstrap.ts`, `src/features/app/loadFonts.ts`, `src/features/app/toErrorCode.ts`, `src/features/app/BootLoading.tsx`, `src/features/app/BootError.tsx`, `src/state/preferences.ts` |
| 10 | `feat(app): add today, insight and profile tabs` | `app/(tabs)/_layout.tsx`, `app/(tabs)/today.tsx`, `app/(tabs)/insight.tsx`, `app/(tabs)/profile.tsx` |
| 11 | `feat(app): add settings screen with language picker` | `app/settings.tsx`, `src/features/settings/useLanguagePreference.ts`, `src/features/settings/LanguagePicker.tsx` |
| 12 | `feat(i18n): add pt-BR and en dictionaries with typed keys` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/index.ts`, `src/i18n/errors.ts`, `src/i18n/i18next.d.ts`, `src/i18n/__tests__/parity.test.ts` |
| 13 | `feat(i18n): resolve the initial language from settings or device` | `src/i18n/languages.ts`, `src/i18n/__tests__/languages.test.ts` |
| 14 | `docs(claude): document data entry points, base components and expo-router peers` | `AGENTS.md` |
| 15 | `docs(docs): fix web database note in architecture` | `docs/ARCHITECTURE.md` |
| 16 | `docs(docs): update manual pending items after foundation` | `docs/PENDING.md` |
| 17 | `docs(specs): audit backlog and record foundation decisions` | `specs/BACKLOG.md`, `specs/foundation.md`, `specs/backup-settings.md`, `specs/illustrations.md`, `specs/insight-profile.md`, `specs/onboarding-questionnaire.md`, `specs/reminders.md`, `specs/rules-engine.md`, `specs/today-screen.md`, `specs/weekly-review.md` |
| 18 | `docs(features): foundation` | `docs/features/foundation/STATE.md`, `docs/features/foundation/analyze/plan.md`, `docs/features/foundation/develop/handoff.md`, `docs/features/foundation/review/review.md` |

Título de PR sugerido: `feat(app): foundation with Expo SDK 58, SQLite, health mock and i18n`. Não há
remoto, então não há push a perguntar.

## Rodada 1 (defeitos do `/test`)

O `/test` reprovou quatro itens (`test/report.md` § Defeitos). As correções abaixo foram medidas só por
leitura e gates; quem confirma o efeito é a próxima passada do `/test`.

| Defeito | Correção | Arquivo |
|---------|----------|---------|
| D1. Rótulo das abas cortado no web ("Todav") | `flexShrink: 0` no `tabBarLabelStyle`, com um comentário curto do porquê (a caixa de linha da Inter é mais alta do que a barra espera). Vale nas duas plataformas: no iOS, se o rótulo já cabe, nada muda. | `app/(tabs)/_layout.tsx` |
| D2. Chip selecionado sem estado acessível | `Chip` ganhou `accessibilityRole?: "button" \| "radio"`. Com `radio`, o estado sai como `checked` em vez de `selected`. O `LanguagePicker` passa `radio`, dentro do `radiogroup` que já existia. O padrão continua `button`. | `src/ui/components/Chip.tsx`, `src/features/settings/LanguagePicker.tsx` |
| D3. Botão de voltar "Habit RPG, back" em inglês fixo | O `expo-router@58` aceita `headerBackTitle`, mas o `HeaderBackButton` do web monta o rótulo como `` `${label}, back` `` (`build/react-navigation/elements/Header/HeaderBackButton.js:85`), então só trocar o título não traduz o ", back". No web, a rota `settings` usa `headerLeft` com `HeaderBackButton` e `accessibilityLabel={t("common.back")}`, e só quando `canGoBack`. No iOS, `headerLeft` fica `undefined` e o botão nativo segue igual. Chave nova `common.back`: "Voltar" / "Back". | `app/_layout.tsx`, `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| D4. Tela de erro do bootstrap sempre em pt-BR | O idioma do aparelho (`resolveInitialLanguage(null, deviceTags)`) é aplicado antes de abrir o banco; depois da leitura do `settings`, troca de novo só se o salvo for diferente. | `src/features/app/useAppBootstrap.ts` |
| Observação: borda clara sob o header de Ajustes | `ThemeProvider` do `expo-router` com o `DarkTheme` montado a partir dos tokens (`background`, `card`, `text`, `border`, `accent`). A borda do header passa a ser `colors.border`. Preferi isso a `headerShadowVisible: false` porque corrige também os outros padrões claros da navegação. | `app/_layout.tsx` |

Não mexi nas outras observações do relatório (`lang` do documento web, bandeira na árvore de
acessibilidade do web, fonte serifada quando o título falha): nenhuma reprovou critério e todas são só
web.

### Gates da rodada 1

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 58 files in 10ms. No fixes applied.` (exit 0) |
| `pnpm typecheck` | sem saída (exit 0) |
| `pnpm test` | `Test Files 6 passed (6)`, `Tests 32 passed (32)` (exit 0; inclui o teste novo do `MockHealthProvider` escrito pelo `/test`) |

### Re-medir no `/test`

| # | O que medir | Repro |
|---|-------------|-------|
| R1 | D1 | 390 × 844 e 375 × 667, pt-BR e en: rótulos "Hoje/Today", "Insight", "Perfil/Profile" inteiros; `scrollHeight` igual a `clientHeight` no rótulo. |
| R2 | D2 | Snapshot de Ajustes: chips como `radio`, o atual com `[checked]`, nos dois idiomas. |
| R3 | D3 | pt-BR e en: snapshot de Ajustes mostra o voltar como "Voltar" / "Back"; tocar volta a Perfil. Abrir `/settings` direto (sem histórico): sem botão de voltar quebrado. |
| R4 | D4 | Navegador novo em `en-US`, `agent-browser network route "*wa-sqlite.wasm" --abort`: "Couldn't open the app data." e "Try again". Liberar e tocar: abre em en. |
| R5 | Tema | Borda sob o header de Ajustes com a cor de `colors.border` (`#2B241E`); abas e telas sem fundo claro em nenhum momento da navegação. |
| R6 | Regressão | T1 a T8 seguem verdes, em especial T4 a T6 (troca de idioma) depois da mudança no bootstrap. |

Só no iPhone (roteiro manual): VoiceOver no chip de idioma (`radio` muda a leitura no iOS), rótulos das
abas com `flexShrink: 0` e o header com o tema escuro.

### Plano de commits revisado

Mudam os commits abaixo; os demais seguem como no plano original.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 6 | `feat(health): add HealthProvider interface and deterministic mock` | sem arquivo novo; `src/health/__tests__/MockHealthProvider.test.ts` agora inclui o teste do `/test` |
| 8 | `feat(ui): add base components and tab icons` | mesmos arquivos; `Chip.tsx` com `accessibilityRole` |
| 9 | `feat(app): bootstrap fonts, database and initial language` | mesmos arquivos; `app/_layout.tsx` com tema escuro e voltar traduzido no web, `useAppBootstrap.ts` com idioma do aparelho antes do banco |
| 10 | `feat(app): add today, insight and profile tabs` | mesmos arquivos; `app/(tabs)/_layout.tsx` com `flexShrink: 0` |
| 11 | `feat(app): add settings screen with language picker` | mesmos arquivos; `LanguagePicker.tsx` com `radio` |
| 12 | `feat(i18n): add pt-BR and en dictionaries with typed keys` | mesmos arquivos; `common.back` em `pt-BR.ts` e `en.ts` |
| 18 | `docs(features): foundation` | `docs/features/foundation/STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/criterios-aceite.md`, `test/report.md` (o `test/e2e/` fica fora pelo `.gitignore`) |

## Rodada 2 (D2 de novo)

Na segunda passada do `/test`, R1 e R3 a R6 passaram. O D2 continuou: os chips já eram `radio`, mas os
dois saíam com `checked=false` e o DOM não tinha `aria-checked`.

**Causa, conferida no `node_modules`:**

- `react-native-web@0.21.4`, `dist/cjs/modules/createDOMProps/index.js:172-174`: o `aria-checked` do DOM sai
  só de `aria-checked` ou `accessibilityChecked`; na linha 323-325, o `aria-selected` sai só de
  `aria-selected` ou `accessibilitySelected`. O `accessibilityState` não é lido. O `Pressable` do RNW repassa
  as props `aria-*` para a `View` (o `_excluded` da linha 26 não as remove) e emite `aria-disabled` a partir
  de `disabled` (linha 130).
- `react-native@0.88.1`, `Libraries/Components/Pressable/Pressable.js:251-260`: o estado nativo é montado
  com `checked: ariaChecked ?? accessibilityState?.checked` e `selected: ariaSelected ??
  accessibilityState?.selected`, e o `disabled` da prop sobrescreve o `disabled` do estado. A prop `aria-*`
  chega ao mesmo estado nativo que o `accessibilityState` alimentava.

**Correção** (`src/ui/components/Chip.tsx`): o `accessibilityState` saiu. O chip passa
`aria-checked={selected}` quando o papel é `radio` e `aria-selected={selected}` quando é `button`. O estado
desabilitado continua vindo da prop `disabled`, que as duas plataformas já traduzem. Assim há uma fonte só
para cada estado e nada contraditório. Um comentário de duas linhas explica por que `aria-*` em vez de
`accessibilityState`.

`Button.tsx` ainda usa `accessibilityState={{ disabled, busy }}`. No web o `busy` não sai pelo mesmo motivo,
mas o `disabled` sai pela prop. Fica como nit, sem critério reprovado.

### Gates da rodada 2

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 58 files in 14ms. No fixes applied.` (exit 0) |
| `pnpm typecheck` | sem saída (exit 0) |

`pnpm test` não rodou: a mudança não toca i18n nem código com teste.

### Re-medir no `/test`

| # | O que medir | Repro |
|---|-------------|-------|
| R2 | D2 | Ajustes, `agent-browser snapshot` em pt-BR e en: dois `radio`, o do idioma atual com `[checked]` e o outro sem. Conferir no DOM `aria-checked="true"` e `"false"`. Trocar o idioma e ver o `checked` mudar de chip. |
| R6 | Regressão | T4 a T7 continuam verdes (o chip mudou de props). |

No iPhone (roteiro manual): VoiceOver no chip lê o estado marcado.

### Achado para o backlog (não corrigido)

- `/settings` aberto direto no web, sem histórico, vira beco sem saída: o voltar não aparece (de propósito,
  `canGoBack` falso) e a rota fica fora das abas. Só acontece com URL digitada ou recarregada; no iPhone não
  há URL. Sugestão para uma spec futura: na falta de histórico, mostrar um voltar que leva a `/profile`.

### Plano de commits

Não muda em relação à rodada 1. `Chip.tsx` segue no commit 8 (`feat(ui): add base components and tab
icons`); o `review.md` e o `test/report.md` atualizados seguem no commit 18.

### Commits realizados

_(preenchido pelo orquestrador)_
