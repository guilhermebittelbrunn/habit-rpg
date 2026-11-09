# Handoff: foundation (F0)

Implementação de `analyze/plan.md`. Nada foi commitado; tudo está no working tree da `feat/foundation`.
`src/engine` não foi criado (a F1 cria).

## Desvios do plano (ler primeiro)

| # | O plano dizia | O que ficou | Por quê |
|---|---------------|-------------|---------|
| 1 | `"packageManager": "pnpm@10.15.1"` | `pnpm@10.23.0` | É a versão instalada na máquina (`pnpm -v` → `10.23.0`). |
| 2 | Nada sobre arquitetura | `package.json` ganhou `"pnpm": { "supportedArchitectures": { "os": ["current"], "cpu": ["current", "arm64"] } }` | **Correção necessária.** O binário do pnpm em `~/.local/bin/pnpm` é x86_64 (`file` → `Mach-O 64-bit executable x86_64`), roda sob Rosetta e instalava só os binários `darwin-x64`. O Node é arm64, então `pnpm check` quebrava com `Cannot find module '@biomejs/cli-darwin-arm64/biome'`. Com o campo, os dois binários entram (Biome, rolldown, lightningcss). |
| 3 | `tsconfig.json` com `"include": [..., "expo-env.d.ts"]` | `"include": ["**/*.ts", "**/*.tsx", "**/*.mts"]` | **Correção necessária.** O `expo start` reescreveu o `tsconfig.json` e tirou `expo-env.d.ts` (com `typedRoutes` desligado ele não gera esse arquivo). Mantive a forma que o Expo grava, para ele não reescrever a cada start. |
| 4 | `vitest.config.ts` com `__dirname` | `vitest.config.mts` com `fileURLToPath(new URL("./src", import.meta.url))` | O Vite 8 avisava "ESM syntax in a file loaded as CommonJS". `.mts` some com o aviso. Por isso o `**/*.mts` no `include` do tsconfig. |
| 5 | `biome.json` com `"recommended": true` | `"preset": "recommended"` e `**/*.md`, `docs`, `specs`, `.claude` fora do `files.includes` | O Biome 2.6.6 marca `recommended` como obsoleto (`biome migrate` trocou). Sem excluir markdown, ele reformatava `CLAUDE.md` e falhava o `check`. |
| 6 | `app.json` com `"plugins": ["expo-router"]` | `["expo-router", "expo-status-bar", "expo-sqlite", "expo-localization", "expo-font"]` | O `npx expo install` acrescentou os config plugins. São inofensivos no Expo Go e servem para a F9. |
| 7 | `cp -R assets` | Só `assets/icon.png` e `assets/favicon.png` | São os únicos que o `app.json` usa. Os `android-icon-*` e `splash-icon.png` ficaram de fora. |
| 8 | `react-native-web ~0.21.4` | `^0.21.4` | Faixa escrita pelo `npx expo install`. |
| 9 | Falha ao carregar fonte (não especificado) | Fonte que não carrega cai na fonte do sistema e não bloqueia o app | Degradar é melhor que mostrar tela de erro por causa de tipografia. |
| 10 | `Chip`/`Button` | Acrescentei `PRESSED_OPACITY`, `DISABLED_OPACITY`, `PROGRESS_BAR_HEIGHT`, `TAB_ICON_SIZE` em `tokens.ts` | Evita número solto nos componentes. Nenhuma cor nova. |
| 11 | Erro de bootstrap (`errorCode?: string`) | `ErrorCode = keyof Dictionary["errors"]` em `src/i18n/errors.ts` | `t(\`errors.${code}\`)` fica tipado e um código sem tradução quebra o `typecheck`. |
| 12 | Tipagem de chaves | `src/i18n/i18next.d.ts` com `CustomTypeOptions` | `t("chave.inexistente")` vira erro de compilação. |

Q2 (`AGENTS.md`): **o diff proposto está só neste handoff** (seção abaixo), não no working tree, para sair num commit `docs`/`claude` separado como o usuário decidiu.

## Blueprint → arquivos

| Camada | Arquivos |
|--------|----------|
| config | `package.json`, `pnpm-lock.yaml`, `.npmrc` (`node-linker=hoisted`), `.nvmrc` (`22.13`), `app.json`, `tsconfig.json`, `metro.config.js`, `vitest.config.mts`, `biome.json`, `assets/icon.png`, `assets/favicon.png` |
| data | `src/data/adapter.ts`, `errors.ts`, `db.ts`, `openDatabase.ts`, `openAdapter.ts`, `expoSqliteAdapter.ts`, `migrations/{types,0001_init,index}.ts`, `repositories/SettingsRepository.ts`, `__tests__/{memoryAdapter.ts,adapter.test.ts,migrations.test.ts,SettingsRepository.test.ts}` |
| health | `src/health/types.ts`, `HealthProvider.ts`, `MockHealthProvider.ts`, `index.ts`, `__tests__/MockHealthProvider.test.ts` |
| ui | `src/ui/tokens.ts`, `index.ts`, `components/{AppText,Screen,Card,Button,Chip,SectionLabel,ProgressBar}.tsx`, `icons/TabIcons.tsx` |
| app | `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/{_layout,today,insight,profile}.tsx`, `app/settings.tsx`, `src/features/app/{useAppBootstrap.ts,loadFonts.ts,toErrorCode.ts,BootLoading.tsx,BootError.tsx}`, `src/features/settings/{useLanguagePreference.ts,LanguagePicker.tsx}`, `src/state/preferences.ts` |
| i18n | `src/i18n/{pt-BR,en,index,languages,errors}.ts`, `src/i18n/i18next.d.ts`, `__tests__/{parity,languages}.test.ts` |

`openAdapter.web.ts` não existe: o plano A passou (ver M1 a M4).

## Dependências instaladas

- `npx expo install`: `expo-router ~58.0.30`, `react-native-screens ~4.30.1`, `react-native-safe-area-context ~5.11.1`, `expo-linking ~58.0.16`, `expo-constants ~58.0.15`, `expo-status-bar ~58.0.4`, `react-native-web ^0.21.4`, `react-dom 19.3.0`, `@expo/metro-runtime ~58.0.17`, `expo-sqlite ~58.0.15`, `expo-localization ~58.0.5`, `expo-font ~58.0.11`, `react-native-svg 15.16.0`.
- `pnpm add -E`: `i18next 27.0.1`, `react-i18next 18.0.1`, `zustand 5.1.0`, `@expo-google-fonts/unbounded 0.4.1`, `@expo-google-fonts/inter 0.4.2`, `@expo-google-fonts/jetbrains-mono 0.4.1`.
- `pnpm add -D`: `@biomejs/biome 2.6.6`, `vitest 5.1.0`, `vite 8.3.7` (exatos), `typescript ~6.0.3`, `@types/react ~19.3.0`, `@types/node ^22.20.5`.
- Nenhum módulo nativo além da lista do `AGENTS.md` e dos peers obrigatórios do `expo-router` (Q2).
- `npx expo-doctor` → `20/20 checks passed. No issues detected!`

## Regras do motor implementadas

Nenhuma. A F0 não toca regra do motor.

## Schema

- `0001_init`: cria `settings (key TEXT PK NOT NULL, value TEXT NOT NULL, updated_at TEXT NOT NULL)`. Versão em `PRAGMA user_version`; cada migration roda numa transação junto com a gravação do `user_version`.
- Dado existente: nenhum (banco novo).

## Códigos de erro

`DB_OPEN_FAILED`, `DB_MIGRATION_FAILED`, `DB_WRITE_FAILED` (`DataError`) e `UNKNOWN` (fallback). As quatro chaves `errors.*` existem em pt-BR e en; o instrumento é `src/i18n/__tests__/parity.test.ts` (3/3) e o `pnpm typecheck` (o `en.ts` é tipado como `Dictionary`).

## Medição do expo-sqlite no `pnpm web` (D1)

Instrumento: `pnpm web` (porta 8081 estava livre, `lsof -i :8081` sem saída), `agent-browser` 0.27.0 e `curl`. Processo derrubado no fim pelo PID guardado; `lsof -i :8081` depois saiu vazio.

| # | Resultado | Evidência |
|---|-----------|-----------|
| M1 | verde | `agent-browser network requests` mostra `GET .../expo-sqlite/web/worker.bundle?...` com 200; `curl` do `wa-sqlite.wasm` (`/assets/?unstable_path=.%2Fnode_modules%2Fexpo-sqlite%2Fweb%2Fwa-sqlite/wa-sqlite.wasm`) → `200 application/wasm 641254` bytes; `agent-browser errors` vazio; console só com o aviso do React DevTools. |
| M2 | vermelho (informativo) | `crossOriginIsolated` → `false`, `typeof SharedArrayBuffer` → `"undefined"`. Os headers COOP/COEP do `metro.config.js` saem nos bundles e no `.wasm` (`curl -sI`), mas **não no HTML** de `/`: o documento é servido por um middleware do Expo CLI que não passa pelo `enhanceMiddleware`. Sem efeito prático, porque o adapter usa só a API assíncrona. |
| M3 | verde | O app chegou à aba Today sem tela de erro (`document.body.innerText` → `"Today\nYour quests for the day show up here after the questionnaire.\nToday\nInsight\nProfile"`). |
| M4 | verde | Navegador em en-US abriu em en. Troquei para pt-BR em Ajustes e recarreguei: continuou em pt-BR (`"Ajustes\nIDIOMA\nMuda todos os textos do app...."`). Como o aparelho continuava em en, o pt-BR só pode ter vindo do banco. O OPFS da origem tinha `expo-sqlite/` com 6 arquivos. |

**Escolha: plano A.** `sql.js` não foi instalado.

Também visto no smoke (instrumento: `agent-browser eval` sobre `document.fonts`): as quatro fontes com status `loaded` e o título da aba com `fontFamily` `Unbounded_700Bold`. Não vale como validação de layout, isso é do `/test`.

## Validação

`pnpm gates` (check + typecheck + test), última execução:

```
> biome check .
Checked 58 files in 9ms. No fixes applied.
> tsc --noEmit
> vitest run
 Test Files  6 passed (6)
      Tests  28 passed (28)
```

Por arquivo (`vitest run --reporter=json`): `SettingsRepository.test.ts` 4/4, `adapter.test.ts` 2/2, `migrations.test.ts` 5/5, `MockHealthProvider.test.ts` 8/8, `languages.test.ts` 6/6, `parity.test.ts` 3/3. O `node:sqlite` imprime `ExperimentalWarning` em cada worker; é só ruído.

O que os testes cobrem: runner aplica tudo, é idempotente, desfaz migration quebrada mantendo `user_version = 0` e lança `DB_MIGRATION_FAILED`; versões contíguas; colunas de `settings`; transação do adapter desfaz a primeira escrita; `get` sem linha devolve `null`; repositório grava, sobrescreve com o `updated_at` recebido e lança `DB_WRITE_FAILED`; mock determinístico nos cenários `typical`, `noSleep`, `noData`, `denied` e `subscribe`/cancelamento; `resolveInitialLanguage` (salvo vence aparelho, salvo inválido ignorado, `en-US` → en, `pt-PT` e `es-ES` → pt-BR, lista vazia → pt-BR); paridade de chaves, de interpolação e nenhum texto vazio.

## A verificar no `/test`

- T1 a T8 do plano, nas viewports 390 × 844 e 375 × 667, em pt-BR e en. O smoke acima não substitui isso.
- T7 (toque repetido em en): o hook ignora toques enquanto grava (`savingRef`) e quando o idioma já é o atual. Não medi a contagem de gravações. Repro: em Ajustes, clicar o chip en várias vezes seguidas e conferir que a UI não pisca nem mostra erro.
- O botão de voltar de Ajustes tem o rótulo `"Habit RPG, back"` (o título da rota `(tabs)` é `common.appName`). Conferir se o leitor de tela lê isso bem nos dois idiomas.
- Os chips de idioma usam `accessibilityRole="button"` com `accessibilityState.selected`, dentro de um container `radiogroup`. Conferir no snapshot se o estado selecionado aparece.
- Se o `expo start` voltar a reescrever o `tsconfig.json` (formato JSON diferente), o `pnpm check` falha. Repro: subir `pnpm web`, derrubar e rodar `pnpm check`.
- O estado de erro do banco (`BootError`) não tem como ser produzido no navegador; fica coberto pelo teste do runner e por leitura de código.

## Pendências manuais (para o `docs/PENDING.md`)

- 🔒 Abrir a F0 no Expo Go do iPhone (`pnpm start`, ler o QR): três abas, tema escuro, fontes próprias, barra de status clara.
- 🔒 Trocar para en, fechar o Expo Go por completo, reabrir e conferir en (persistência no SQLite nativo nunca foi medida).
- 🔒 Primeiro uso com o iPhone em inglês abre em en; em outro idioma, em pt-BR.

## Decisões em aberto

- M2: se um dia a API síncrona do `expo-sqlite` for necessária no web, os headers COOP/COEP precisam chegar ao HTML. O `enhanceMiddleware` do Metro não cobre o documento no `expo start` do SDK 58. Hoje nada depende disso; o `/review` decide se o trecho de headers fica no `metro.config.js` ou sai.

## Diff proposto para o `AGENTS.md` (Q2 + Q5, commit separado)

```diff
 ## Dados (`src/data`)
 
 ```
 src/data/
-  db.ts                 # abre o banco (expo-sqlite) e roda as migrations
+  db.ts                 # runMigrations e getSchemaVersion (sem import de expo-sqlite, roda no Vitest)
+  openDatabase.ts       # abre o banco pelo openAdapter, liga foreign_keys e roda as migrations
+  openAdapter.ts        # expo-sqlite (native e web); openAdapter.web.ts só se o web precisar de outro motor
   adapter.ts            # interface DbAdapter (run/all/get/transaction) — permite teste em memória
@@ Design system
-- `tokens.ts`: cores (fundo `#0C0A08`, card `#1A1613`, laranja `#FC6A00`, creme `#EEE4D1`, dourado
-  `#D9A43F`, verde `#629F3D`), tipografia (títulos largos, corpo, rótulos monoespaçados), espaçamento em
-  passos de 4.
-- Componentes base: `Screen`, `Card`, `QuestCard`, `Chip`, `Button`, `ProgressBar`, `SegmentBar`,
+- `tokens.ts`: cores (fundo `#0C0A08`, card `#1A1613`, laranja `#FC6A00`, creme `#EEE4D1`, dourado
+  `#D9A43F`, verde `#629F3D`; provisórias: texto secundário `#A39A8C`, borda `#2B241E`, perigo `#D9534F`),
+  tipografia (Unbounded nos títulos, Inter no corpo, JetBrains Mono nos rótulos), espaçamento em passos de 4.
+- Componentes base: `AppText`, `Screen`, `Card`, `QuestCard`, `Chip`, `Button`, `ProgressBar`, `SegmentBar`,
@@ Módulos nativos permitidos
 `expo-sharing`, `expo-document-picker`, `expo-font`, `expo-haptics`, `react-native-svg`,
 `react-native-reanimated`, `react-native-safe-area-context`. Qualquer outro exige a spec pedir e o plano
 justificar. A F9 acrescenta `@kingstinct/react-native-healthkit` e `react-native-nitro-modules`.
+
+Vêm junto por serem peers obrigatórios do `expo-router` (todos no Expo Go): `react-native-screens`,
+`expo-linking`, `expo-constants`, `expo-status-bar`. Só web: `react-native-web`, `react-dom`,
+`@expo/metro-runtime`.
```
