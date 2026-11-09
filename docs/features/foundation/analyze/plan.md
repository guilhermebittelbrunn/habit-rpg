# Plano: foundation (F0, Fundação do app)

Spec de origem: [`specs/foundation.md`](../../../../specs/foundation.md) (status `approved`, sem
`depends_on`). O problema, as regras citadas e o corte mínimo vêm da spec. Este plano define o **como**.

Pesquisa feita em 2026-11-09, em diretório de rascunho fora do repo
(`/private/tmp/claude-501/foundation-research`), com `npm view` e `npm pack` dos pacotes publicados. As
evidências de pacote citam o arquivo dentro do tarball (`<pacote>@<versão>/<caminho>`).

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** Criar o projeto Expo SDK 58 com as camadas vazias mas funcionando (banco com migrations,
provider de saúde simulado, tokens e componentes base, i18n com troca de idioma persistida e três abas),
para que a F1 em diante só acrescente código e o `/test` tenha um `pnpm web` para percorrer.

**Objetivos** (corte mínimo da spec, § Proposta):

1. Projeto Expo SDK 58, TypeScript estrito, expo-router e pnpm; abre no Expo Go e em `pnpm web`.
2. Scripts `check`, `fix`, `typecheck`, `test`, `gates`, `web`, `start`; Biome e Vitest configurados;
   `.nvmrc` com 22.13.
3. `src/data`: `DbAdapter`, abertura do banco, runner de migrations, `0001_init` com `settings`, adapter
   em memória para teste, validado no navegador.
4. `src/health`: `HealthProvider` + `MockHealthProvider` determinístico, com o cenário "sem dados".
5. `src/ui`: `tokens.ts` e `Screen`, `Card`, `Button`, `Chip`, `SectionLabel`, `ProgressBar`; fontes
   carregadas.
6. `src/i18n`: pt-BR e en com teste de paridade; idioma persistido em `settings`.
7. Abas Hoje, Insight e Perfil vazias e tela de Ajustes com a bandeira de idioma.

**Fora de escopo** (spec, § Fora do corte): regras do motor (F1), ilustrações (F8), HealthKit real (F9).
Também fica de fora: onboarding e gate de "primeiro uso" (F2), export/import (F7), ajustes além do idioma
(F7), notificações (F6), `expo-dev-client` (F9).

**Corte mínimo usável no dia seguinte.** Abrir o app no iPhone pelo Expo Go, ver as três abas com o tema
escuro e as fontes próprias, trocar o idioma em Ajustes e encontrá-lo trocado ao reabrir o app.

**Camadas impactadas.** `config`, `data`, `health`, `ui`, `app` (+ `src/features`, `src/state`), `i18n`.
`engine`: **N/A**. A F0 não cria `src/engine`; a F1 cria.

**Roda no Expo Go?** Sim. Todas as dependências estão no Expo Go do SDK 58 ou são JavaScript puro (tabela
na decisão D4).

**Dependências entre features.** Nenhuma anterior. Dependem desta: `rules-engine` (F1) e `backup-settings`
(F7, `specs/backup-settings.md`, `depends_on: [foundation]`).

**Muda regra do motor?** Não.

#### 1.1 Fontes lidas

- `specs/foundation.md` inteiro.
- `docs/PRODUCT-SPEC.md` § Stack técnica, § Roadmap de features (F0), § Ilustrações (paleta), § Integração
  com Apple Health (tipos de dado e o caso "sem dados", para o mock).
- `AGENTS.md` inteiro, em especial § Dados, § Saúde, § Design system, § i18n, § Módulos nativos
  permitidos, § Testes.
- `docs/ARCHITECTURE.md` § Modelo de dados (`settings`) e § Ambientes (adapter em memória no modo web).
- `docs/KNOWLEDGE-BASE.md`: **nenhuma regra `KB-n` toca a F0**. As 14 regras tratam de âncora, rampa,
  graduação, streak, lembretes, XP e substitutos; todas entram a partir da F1.
- `.claude/skills/write-tests/SKILL.md` e `.claude/skills/i18n-sync/SKILL.md`, porque fixam nomes que a F0
  cria (`src/data/__tests__/memoryAdapter.ts`, `runMigrations` exportado de `@/data/db`,
  `export type Dictionary = typeof ptBR`).

Não há prints nem referências externas na spec. **Referências não lidas:** nenhuma.

### 2. Decisões que o usuário pediu fechadas

#### D1. `expo-sqlite` no `pnpm web`

**O que o pacote diz** (`expo-sqlite@58.0.15`, versão do `bundledNativeModules.json` do SDK 58):

- O web usa wa-sqlite compilado para WASM, rodando num Web Worker (`web/worker.ts:23`, importa
  `./wa-sqlite/wa-sqlite.wasm`).
- A persistência usa `AccessHandlePoolVFS`, isto é, OPFS com *sync access handles* (`web/worker.ts:11` e
  `:788`). Bancos `:memory:` usam `MemoryVFS` (`web/worker.ts:421`).
- `SharedArrayBuffer` só aparece no caminho **síncrono** (`web/WorkerChannel.ts:112-114`, dentro da
  função que serve as APIs `*Sync`). O caminho assíncrono (`invokeWorkerAsync`, mesmo arquivo) usa só
  `postMessage`.
- O guia de configuração empacotado (`skills/expo-sqlite/references/web-and-config.md`) manda adicionar
  `wasm` em `resolver.assetExts` do Metro e servir `Cross-Origin-Embedder-Policy: credentialless` e
  `Cross-Origin-Opener-Policy: same-origin` via `server.enhanceMiddleware`. Também avisa que
  `withExclusiveTransactionAsync()` e o parâmetro `directory` não existem no web.
- O CHANGELOG registra erro explícito fora de *secure context* para o `AccessHandlePoolVFS` (linha 190).
  `http://localhost:8081` conta como secure context.

**Decisão: plano A, `expo-sqlite` direto no web**, com estas condições:

1. `metro.config.js` com `wasm` em `assetExts` e os dois headers COOP/COEP (código no blueprint, §10.1).
2. O `DbAdapter` usa **só a API assíncrona** do `expo-sqlite` (`runAsync`, `getAllAsync`, `getFirstAsync`,
   `execAsync`, `withTransactionAsync`). Nenhuma chamada `*Sync` no projeto: assim o web funciona mesmo
   que o `crossOriginIsolated` falhe por algum motivo.
3. Uma aba só por vez no navegador. O `AccessHandlePoolVFS` segura os arquivos do OPFS com acesso
   exclusivo, então uma segunda aba em `localhost:8081` no mesmo navegador tende a falhar ao abrir o banco.
   O `/test` usa uma aba.

**O que o `/develop` mede para escolher** (smoke em `pnpm web`, registrado no `handoff.md` com o
instrumento):

| # | Medida | Como | Passa se |
|---|--------|------|----------|
| M1 | Worker e WASM carregam | console do navegador + aba de rede | nenhum erro do worker; o `.wasm` responde 200 |
| M2 | Isolamento | `eval` de `crossOriginIsolated` | `true` (informativo; o plano A não depende dele) |
| M3 | Migrations rodam | app chega às abas, sem tela de erro `DB_OPEN_FAILED`/`DB_MIGRATION_FAILED` | abas renderizam |
| M4 | Persistência | trocar para en em Ajustes, recarregar a página | continua em en |

M1, M3 e M4 verdes: fica o plano A. M1 e M3 verdes com M4 vermelho: plano B1. M1 ou M3 vermelho depois
dos headers e do `assetExts`: plano B2 (ver pergunta Q3).

**Plano B (descrito por inteiro, mesmo com o A viável).** O Metro resolve `arquivo.web.ts` antes de
`arquivo.ts` quando a plataforma é web. O ponto de troca é um único arquivo:

- `src/data/openAdapter.ts`: native e web no plano A. Abre `habit-rpg.db` pelo `expo-sqlite`.
- `src/data/openAdapter.web.ts`: **só existe no plano B**. Mesma assinatura
  (`openAdapter(): Promise<DbAdapter>`). Nada fora dele muda.
  - **B1** (WASM carrega, OPFS não): `SQLite.openDatabaseAsync(':memory:')` e o mesmo
    `createExpoSqliteAdapter`. Zero dependência nova. O banco some ao recarregar a página.
  - **B2** (nem o worker/WASM sobem): adapter sobre `sql.js@1.15.2` usando o build asm.js
    (`sql.js/dist/sql-asm.js`), que não precisa de WASM nem de worker. É JavaScript puro, entra só no
    bundle web (por estar só no `.web.ts`) e não afeta o Expo Go. Exige dependência nova, por isso é a
    pergunta Q3.
- Em qualquer B, o `/test` valida a persistência do idioma **dentro da sessão** (ir a outra aba e voltar);
  a persistência ao reabrir vira roteiro manual no iPhone.

O teste Vitest nunca importa `openAdapter*`: ele usa o adapter em memória de `src/data/__tests__`.

#### D2. Versões exatas das dependências (Expo SDK 58)

Fonte: `npm view expo dist-tags` (`latest` = `58.0.23`, publicado em 2026-11-03),
`expo@58.0.23/bundledNativeModules.json`, `expo-template-blank-typescript@58.0.32/package.json` (tag
`sdk-58`) e `npm view <pacote> version` para as ferramentas.

**Módulos Expo/RN: instalar com `npx expo install`** (o SDK resolve a faixa):

| Pacote | Faixa do SDK 58 | Origem da faixa | Por quê |
|--------|-----------------|-----------------|---------|
| `expo` | `~58.0.23` | template `sdk-58` | base |
| `react` / `react-dom` | `19.3.0` | `bundledNativeModules.json` | base / web |
| `react-native` | `0.88.1` | idem | base |
| `react-native-web` | `~0.21.4` | idem | `pnpm web` |
| `@expo/metro-runtime` | `~58.0.17` | idem | `pnpm web` (peer do expo-router) |
| `expo-router` | `~58.0.30` | idem | navegação |
| `react-native-screens` | `~4.30.1` | idem | peer obrigatório do expo-router (`Stack` usa native-stack) |
| `react-native-safe-area-context` | `~5.11.1` | idem | peer obrigatório do expo-router; `Screen` |
| `expo-linking` | `~58.0.16` | idem | peer obrigatório do expo-router |
| `expo-constants` | `~58.0.15` | idem | peer obrigatório do expo-router |
| `expo-status-bar` | `~58.0.4` | idem | barra de status clara no tema escuro |
| `expo-sqlite` | `~58.0.15` | idem | banco |
| `expo-localization` | `~58.0.5` | idem | idioma do aparelho no primeiro uso |
| `expo-font` | `~58.0.11` | idem | carregar fontes |
| `react-native-svg` | `15.16.0` | idem | ícones das abas |

Peers do `expo-router@58.0.30` conferidos com `npm view expo-router@58.0.30 peerDependencies
peerDependenciesMeta`: `react-native-screens`, `expo-linking`, `expo-constants`, `@expo/metro-runtime` e
`react-native-safe-area-context` são obrigatórios; `react-native-gesture-handler`,
`react-native-reanimated`, `react-native-worklets`, `@expo/ui`, `expo-symbols` e `react-native-web` são
opcionais. A F0 não instala os opcionais, exceto `react-native-web` (necessário para o `pnpm web`).

**JavaScript puro: `pnpm add`** (dependências de runtime, sem módulo nativo):

| Pacote | Versão | Fonte |
|--------|--------|-------|
| `i18next` | `27.0.1` | `npm view i18next version` |
| `react-i18next` | `18.0.1` | idem; peer `i18next >= 27.0.1`, `typescript ^5 \|\| ^6 \|\| ^7` |
| `zustand` | `5.1.0` | idem; peers `react`, `@types/react` opcionais |
| `@expo-google-fonts/unbounded` | `0.4.1` | licença `MIT AND OFL-1.1` |
| `@expo-google-fonts/inter` | `0.4.2` | idem |
| `@expo-google-fonts/jetbrains-mono` | `0.4.1` | idem |

**Ferramentas: `pnpm add -D`**:

| Pacote | Versão | Observação |
|--------|--------|------------|
| `typescript` | `~6.0.3` | faixa do template `sdk-58`; o `latest` é 7.0.2, mas o template do SDK fixa 6.0 |
| `@types/react` | `~19.3.0` | template `sdk-58` |
| `@types/node` | `^22.20.5` | tipos de `node:sqlite` para o adapter de teste; peer do Vitest `^22 \|\| >=24` |
| `@biomejs/biome` | `2.6.6` | versão exata (`-E`), para o `biome.json` casar com o schema |
| `vitest` | `5.1.0` | `engines.node ^22.12.0` |
| `vite` | `8.3.7` | peer **não opcional** do `vitest@5.1.0` (`^6.4 \|\| ^7 \|\| ^8`) |

**Criação do projeto num diretório que já tem arquivos.** O repo já tem `.claude/`, `docs/`, `specs/`,
`CLAUDE.md`, `AGENTS.md` e `.gitignore`. O `/develop` não roda o `create-expo-app` dentro do repo:

```bash
# 1. gerar o esqueleto fora do repo
SCRATCH=/private/tmp/claude-501/foundation-scaffold
mkdir -p "$SCRATCH" && cd "$SCRATCH"
npx create-expo-app@5.0.0 hrpg --template blank-typescript@sdk-58 --no-install

# 2. copiar só o que serve; App.tsx e index.ts do template não entram (o entry é o expo-router)
cp "$SCRATCH/hrpg/package.json" "$SCRATCH/hrpg/tsconfig.json" "$SCRATCH/hrpg/app.json" ~/habit-rpg/
cp -R "$SCRATCH/hrpg/assets" ~/habit-rpg/assets
# .gitignore do repo já existe e cobre .expo/, dist/, web-build/, expo-env.d.ts: não sobrescrever

# 3. no repo
cd ~/habit-rpg
# editar package.json: name, "main": "expo-router/entry", scripts, packageManager, engines (§10.1)
printf 'node-linker=hoisted\n' > .npmrc
printf '22.13\n' > .nvmrc
pnpm install
npx expo install expo-router react-native-screens react-native-safe-area-context expo-linking \
  expo-constants expo-status-bar react-native-web react-dom @expo/metro-runtime \
  expo-sqlite expo-localization expo-font react-native-svg
pnpm add i18next@27.0.1 react-i18next@18.0.1 zustand@5.1.0 \
  @expo-google-fonts/unbounded@0.4.1 @expo-google-fonts/inter@0.4.2 @expo-google-fonts/jetbrains-mono@0.4.1
pnpm add -D -E @biomejs/biome@2.6.6 vitest@5.1.0 vite@8.3.7
pnpm add -D typescript@~6.0.3 @types/react@~19.3.0 @types/node@^22.20.5
npx expo-doctor
```

Os ícones do template (`assets/icon.png`, `favicon.png`, `android-icon-*`) são do Expo, servem de
provisórios e não vêm do Life Reset. O ícone próprio entra na F8.

`node-linker=hoisted` no `.npmrc`: o Metro e o autolinking do Expo resolvem pacotes pela árvore de
`node_modules`; a árvore achatada evita o caso de um peer não ser encontrado. É a escolha de menor risco
para o Expo Go. Se o `npx expo-doctor` reclamar, o `/develop` registra no handoff.

**Pasta de rotas.** O `@expo/cli@58.1.19` procura primeiro `src/app` e só depois `app`
(`build/src/start/server/metro/router.js:153-160`). Como o repo usa `app/` na raiz e já terá `src/`,
**nunca criar `src/app/`**: ele roubaria as rotas sem aviso além de um log cinza.

#### D3. Fonte de título

| Fonte | Pacote | Licença (arquivo `LICENSE_FONT` do pacote) | Pesos |
|-------|--------|---------------------------------------------|-------|
| Unbounded | `@expo-google-fonts/unbounded@0.4.1` | SIL OFL 1.1, "The Unbounded Project Authors" | 200 a 900 |
| Archivo | `@expo-google-fonts/archivo@0.4.2` | SIL OFL 1.1 | 100 a 900, **só largura normal** |
| Inter | `@expo-google-fonts/inter@0.4.2` | SIL OFL 1.1, "The Inter Project Authors" | 100 a 900 |
| JetBrains Mono | `@expo-google-fonts/jetbrains-mono@0.4.1` | SIL OFL 1.1, "The JetBrains Mono Project Authors" | 100 a 800 |

O pacote `@expo-google-fonts/archivo` exporta só `Archivo_<peso>` (`index.d.ts`), sem a variante
Expanded. Usar Archivo Expanded exigiria baixar os `.ttf` estáticos da largura expandida para
`assets/fonts` à mão, porque o React Native não aplica eixo de largura de fonte variável. Isso reforça a
recomendação da spec: **Unbounded** (pergunta Q1).

Pesos carregados na F0, para manter o bundle pequeno: `Unbounded_700Bold`, `Inter_400Regular`,
`Inter_600SemiBold`, `JetBrainsMono_500Medium`. Os pacotes carregam via `expo-font` (`useFonts.js` importa
`loadAsync` de `expo-font`), que está na lista do Expo Go.

#### D4. Expo Go

Lista de referência: `AGENTS.md` § Módulos nativos permitidos.

| Dependência | Tipo | Na lista do `AGENTS.md`? | No Expo Go SDK 58? |
|-------------|------|--------------------------|--------------------|
| `expo-router` | nativo/JS | sim | sim |
| `expo-sqlite` | nativo | sim | sim |
| `expo-localization` | nativo | sim | sim |
| `expo-font` | nativo | sim | sim |
| `react-native-svg` | nativo | sim | sim |
| `react-native-safe-area-context` | nativo | sim | sim |
| `react-native-screens` | nativo | **não** (peer obrigatório do expo-router) | sim |
| `expo-linking` | nativo | **não** (peer obrigatório do expo-router) | sim |
| `expo-constants` | nativo | **não** (peer obrigatório do expo-router e dependência do `expo`) | sim |
| `expo-status-bar` | nativo | **não** (já é dependência do `expo-router@58.0.30`) | sim |
| `react-native-web`, `react-dom`, `@expo/metro-runtime` | só web | não se aplica | não entram no bundle native |
| `i18next`, `react-i18next`, `zustand` | JS puro | não se aplica | sim |
| `@expo-google-fonts/*` | JS + `.ttf` | não se aplica (usam `expo-font`) | sim |

Os quatro "não" são exigidos pelo `expo-router`, que está na lista, e vêm embutidos no Expo Go. Não há
módulo nativo novo por escolha da F0. A lista do `AGENTS.md` não os cita, então vira a pergunta Q2
(registrar no `AGENTS.md`).

Ficam de fora de propósito: `react-native-gesture-handler`, `react-native-reanimated`,
`react-native-worklets`, `expo-splash-screen`, `expo-system-ui`, `expo-symbols`, `@expo/ui`,
`expo-image`, `@expo/vector-icons`. O template default do SDK 58 traz vários deles; a F0 parte do
`blank-typescript` justamente para não carregá-los.

### 3. Dados (SQLite)

#### 3.1 Tabela `settings`

Origem: `PRODUCT-SPEC.md` § Stack técnica ("`expo-sqlite` para tudo, inclusive preferências (tabela
`settings`)"); `ARCHITECTURE.md` § Modelo de dados (`settings`: idioma, horários preferidos, flags).

| Coluna | Tipo | Default | NULL? | Por quê |
|--------|------|---------|-------|---------|
| `key` | `TEXT` PK | - | não | chave da preferência (`language`; F7 acrescenta horários e flags sem migration) |
| `value` | `TEXT` | - | não | valor serializado como texto; quem lê converte |
| `updated_at` | `TEXT` | - | não | instante ISO completo (`now.toISOString()`), vindo do chamador |

Nome da tabela: `settings` (plural em inglês, já usado no `ARCHITECTURE.md`). Alternativa considerada
para o formato: uma linha com uma coluna por preferência (`language`, `wake_time`...). Rejeitada porque
cada preferência nova da F7 viraria migration; o par chave/valor aguenta as preferências escalares sem
mudar schema. Nenhum índice extra: a PK já cobre a única consulta (`WHERE key = ?`).

Sem linha semeada: na ausência de `language`, o app resolve o idioma pelo aparelho (§5).

#### 3.2 Migration e runner

- Versão do schema em `PRAGMA user_version` (funciona igual no `expo-sqlite` e no `node:sqlite`; não
  precisa de tabela de controle).
- `runMigrations(db, migrations = MIGRATIONS)`: lê `user_version`, aplica em ordem cada migration com
  `version` maior, **cada uma dentro de uma transação** que também grava o novo `user_version`. Falha
  desfaz a migration inteira e lança `DataError('DB_MIGRATION_FAILED')`.
- Na abertura: `PRAGMA foreign_keys = ON` (as tabelas da F1 terão FK). WAL fica de fora: o VFS do web não
  é o mesmo do native e a F0 não tem carga que justifique.
- Migration commitada é imutável (`AGENTS.md` § Dados).

#### 3.3 Dados existentes e export

**N/A.** Não há banco no aparelho ainda; a `0001` cria do zero. O formato do export (F7) ainda não existe.

### 4. Contrato (tipos)

Motor: **N/A**, a F0 não cria tipos do motor.

Tipos públicos que a F0 cria (escritos no blueprint, §10):

- `src/data/adapter.ts`: `SqlValue`, `RunResult`, `DbAdapter`.
- `src/data/migrations/types.ts`: `Migration`.
- `src/data/errors.ts`: `DataErrorCode`, `DataError`.
- `src/health/types.ts`: `LocalDate`, `HealthBaseline`, `DailyHealthSummary`, `SleepSession`,
  `MindfulSession`, `HealthProvider`.
- `src/i18n/languages.ts`: `Language`.

Ninguém quebra: não há código anterior.

Os tipos de saúde moram em `src/health/types.ts` porque o motor não existe e não pode importar
`src/health`. Quando a F1 precisar do baseline, ela define o tipo de entrada no motor e o hook converte;
o plano da F1 decide se move o tipo.

### 4.1 Regras do motor

**N/A.** A F0 não implementa nem altera regra do motor, e nenhuma regra `KB-1` a `KB-14` se aplica.
Os números que aparecem na F0 (paleta, passo de espaçamento 4, área de toque 44 pt) são de design e de
acessibilidade, com origem no `AGENTS.md` § Design system e § Telas; ficam em `src/ui/tokens.ts`, não em
`src/engine/constants.ts`.

Casos de referência (`life-reset-run-1/2`): **não afetados**; as fixtures nascem na F1.

### 5. Saúde

Origem: `AGENTS.md` § Saúde; `PRODUCT-SPEC.md` § Integração com Apple Health.

- Interface com os cinco métodos do `AGENTS.md`. Um desvio: `getBaseline` recebe também `until:
  LocalDate`. Sem a data de referência, o mock teria de ler o relógio para saber "os últimos N dias", e
  deixaria de ser determinístico.
- Ausência de dado é `null` (campo) ou lista vazia, nunca exceção. Permissão negada se comporta como "sem
  dados" (`AGENTS.md`: "Permissão negada ou dado ausente nunca quebra o fluxo"). `writeMindfulSession`
  devolve `false` quando não grava.
- `MockHealthProvider` recebe um cenário no construtor:

| Cenário | Passos/distância/treinos | Sono | Escrita de mindfulness |
|---------|--------------------------|------|------------------------|
| `typical` | valores derivados da data (função pura do `YYYY-MM-DD`) | sessões derivadas da data | `true` |
| `noSleep` | como `typical` | lista vazia; `baseline.sleep = null` | `true` |
| `noData` | tudo `null` / vazio | vazio | `true` |
| `denied` | tudo `null` / vazio | vazio | `false` |

  `noSleep` cobre o caso que o PRODUCT-SPEC descreve: sono só aparece com Apple Watch ou app de sono.
- Os valores do `typical` saem de um hash simples da string da data (sem `Math.random`, sem `Date.now`).
  Mesma data, mesmo resultado.
- `subscribe(onChange)` guarda o listener e devolve a função de cancelar; o mock expõe
  `simulateChange()` para teste. Nada na UI da F0 consome o provider.
- `getHealthProvider()` em `src/health/index.ts` devolve um `MockHealthProvider('typical')`. A F9 troca
  aqui.

### 6. Telas

#### 6.1 Rotas

```
app/
  _layout.tsx           # raiz: bootstrap (fontes, banco, idioma) → loading | erro | Stack
  index.tsx             # <Redirect href="/today" />
  (tabs)/
    _layout.tsx         # Tabs: today, insight, profile
    today.tsx           # Hoje, vazio
    insight.tsx         # Insight, vazio
    profile.tsx         # Perfil, vazio + botão "Ajustes"
  settings.tsx          # Ajustes: seletor de idioma por bandeira (push no Stack raiz)
```

`app/(tabs)/today.tsx` segue o `ARCHITECTURE.md` § Fluxo principal (`app/(tabs)/today`). A F2 troca o
`index.tsx` por um gate de onboarding.

Imports confirmados no `expo-router@58.0.30`: `Stack`, `Redirect`, `router` vêm de `'expo-router'`
(`build/index.d.ts` reexporta `./stack` e `./link`); `Tabs` vem de `'expo-router/tabs'` (export
`"./tabs"` do `package.json`). Não usar `expo-router/native-tabs` (depende de `@expo/ui` e
`expo-glass-effect`).

`typedRoutes` **desligado** na F0: ele gera tipos em `.expo/types`, que o `.gitignore` exclui, e o
`pnpm typecheck` num clone limpo quebraria antes do primeiro `expo start`. Pode ligar depois com um passo
de geração no `gates`.

#### 6.2 Hooks e estado

- `src/features/app/useAppBootstrap.ts`: carrega as fontes, abre o banco (`openDatabase()`), lê o idioma
  salvo, resolve o idioma inicial, chama `i18n.changeLanguage` e preenche o store. Devolve
  `{ status: 'loading' | 'ready' | 'error', errorCode?: string, retry(): void }`.
- `src/features/settings/useLanguagePreference.ts`: `{ language, options, isSaving, errorCode,
  selectLanguage(lang) }`. Ordem: grava no repositório, depois troca no i18next e no store. Falha na
  gravação mantém o idioma anterior e expõe `errors.DB_WRITE_FAILED`. Enquanto `isSaving`, novos toques
  são ignorados.
- `src/state/preferences.ts` (Zustand): `{ language: Language; setLanguage(lang) }`. Só preferência de
  sessão, como o `AGENTS.md` § Telas manda; o dado persistente fica no `settings`.
- Telas não importam `src/data` nem `src/health` (`AGENTS.md` § Camadas).

#### 6.3 Idioma inicial

1. `settings.language` salvo e válido → ele.
2. Senão, o primeiro idioma do aparelho (`getLocales()` do `expo-localization`): começa com `en` → `en`.
3. Qualquer outro caso → `pt-BR` (idioma padrão, `AGENTS.md` § i18n).

A função `resolveInitialLanguage(saved, deviceLanguageTags)` é pura e fica em `src/i18n/languages.ts`.
A detecção pelo aparelho foi aprovada (Q4).

#### 6.4 Componentes e estados

- Base em `src/ui/components`: `Screen`, `Card`, `Button`, `Chip`, `SectionLabel`, `ProgressBar` (spec)
  e **`AppText`** (acréscimo). `AppText` aplica as variantes de tipografia dos tokens (`title`, `body`,
  `label`); sem ele cada tela repetiria `fontFamily` e tamanho. É a única peça além das seis da spec.
- Ícones das abas: `src/ui/icons/TabIcons.tsx` com três desenhos geométricos simples em
  `react-native-svg` (Hoje, Insight, Perfil). Desenhos próprios, sem nada do app de referência.
- Bandeira: emoji 🇧🇷 / 🇺🇸 no `Chip` de cada idioma, com o nome do idioma ao lado.
- Estados:
  - Raiz: carregando (`Screen` com `ActivityIndicator` na cor de destaque), erro (mensagem de
    `errors.<code>` + botão "Tentar de novo"), conteúdo.
  - Abas: só o estado vazio (título + uma frase). Não há dado para carregar.
  - Ajustes: conteúdo, salvando (chips desabilitados), erro (linha com `errors.DB_WRITE_FAILED`).
- Acessibilidade: todo `Pressable` com `accessibilityRole` e `accessibilityLabel` traduzido; altura mínima
  44 (`AGENTS.md` § Telas). `ProgressBar` com `accessibilityRole="progressbar"` e `accessibilityValue`.
  Chip de idioma com `accessibilityState={{ selected }}`.
- Safe area: `Screen` usa `SafeAreaView` do `react-native-safe-area-context`; layout testado no iPhone SE
  pelo `/test`.

### 7. i18n

Árvore de chaves (igual nos dois idiomas; textos no blueprint, §10.7):

```
common.appName · common.loading · common.retry
tabs.today · tabs.insight · tabs.profile
today.title · today.empty
insight.title · insight.empty
profile.title · profile.empty · profile.openSettings
settings.title
settings.language.label · settings.language.hint
settings.language.options.ptBR · settings.language.options.en
settings.language.a11ySelect          ("{{language}}" interpolado)
errors.DB_OPEN_FAILED · errors.DB_MIGRATION_FAILED · errors.DB_WRITE_FAILED · errors.UNKNOWN
```

- `pt-BR.ts` define a árvore e exporta `type Dictionary = typeof ptBR`; `en.ts` é `const en: Dictionary`
  (`.claude/skills/i18n-sync/SKILL.md`). Chave faltando quebra o `pnpm typecheck` e o teste de paridade.
- O nome de cada idioma aparece na própria língua nos dois dicionários ("Português (Brasil)", "English").
- Os emojis de bandeira ficam em `LANGUAGE_FLAGS` em `src/i18n/languages.ts`, junto da lista de idiomas.
- Nenhum texto vem do Life Reset.

### 8. Testes

| Arquivo | Nível | O que prova |
|---------|-------|-------------|
| `src/data/__tests__/migrations.test.ts` | dados | aplica todas as migrations a partir de um banco vazio e chega a `user_version = MIGRATIONS.length`; rodar de novo não faz nada; migration que falha desfaz tudo, mantém o `user_version` e lança `DB_MIGRATION_FAILED`; as versões de `MIGRATIONS` são 1..n contíguas; `0001` cria `settings` com as três colunas |
| `src/data/__tests__/adapter.test.ts` | dados | `transaction` desfaz a primeira escrita quando a segunda falha; `get` devolve `null` sem linha |
| `src/data/__tests__/SettingsRepository.test.ts` | dados | `get` de chave ausente é `null`; `set` + `get` devolve o valor; segundo `set` sobrescreve e atualiza `updated_at` com o `now` passado |
| `src/health/__tests__/MockHealthProvider.test.ts` | saúde | mesma data → mesmo resultado; `noSleep` sem sono e com `baseline.sleep` nulo; `noData` com tudo nulo; `denied` não grava mindfulness; `subscribe` chama e o cancelamento para de chamar |
| `src/i18n/__tests__/parity.test.ts` | i18n | mesmas chaves (recursivo) e mesmas interpolações `{{x}}` em pt-BR e en |
| `src/i18n/__tests__/languages.test.ts` | i18n | `resolveInitialLanguage`: salvo vence o aparelho; salvo inválido é ignorado; `en-US` → `en`; `pt-PT` → `pt-BR`; lista vazia → `pt-BR` |

**Adapter em memória** (`src/data/__tests__/memoryAdapter.ts`): sobre `node:sqlite` (`DatabaseSync`),
embutido no Node 22.13 sem flag. Conferido no rascunho: um teste do `vitest@5.1.0` + `vite@8.3.7` em
Node `v22.13.0` criou tabela, gravou, leu e leu `PRAGMA user_version` pelo `node:sqlite` e passou. O Node
emite um `ExperimentalWarning` (só ruído). É SQLite de verdade (3.47.2), então o mesmo SQL das migrations
roda no teste e no app, sem dependência nova. Plano de fuga, se o `node:sqlite` der problema:
`better-sqlite3@13.0.3` (`-D`), com o mesmo formato de adapter.

Telas não têm teste unitário (`AGENTS.md` § Testes); vão para o `/test`.

### 9. O que o `/test` vai percorrer

Pré-condição: `pnpm web` na porta 8081, **uma aba só**. Para começar do zero, abrir um contexto novo do
navegador ou apagar o OPFS da origem antes (`navigator.storage.getDirectory()` e remover as entradas).

| # | Fluxo | Passos | Esperado |
|---|-------|--------|----------|
| T1 | Abertura | abrir `http://localhost:8081` | carregando e depois a aba Hoje, sem tela de erro e sem erro no console; tema escuro; título em Unbounded |
| T2 | Abas | tocar Hoje, Insight, Perfil | cada uma mostra título e texto vazio do idioma atual; aba ativa em laranja |
| T3 | Ajustes | Perfil → "Ajustes" | tela com os dois chips de idioma, o atual marcado; voltar retorna a Perfil |
| T4 | Troca de idioma | tocar o chip en | textos de Ajustes, abas e títulos mudam para en sem recarregar |
| T5 | Persistência | após T4, recarregar a página | continua em en (só no plano A; no B, ir a outra aba e voltar, e a persistência ao reabrir vai para o roteiro do iPhone) |
| T6 | Volta | tocar o chip pt-BR | tudo volta para pt-BR |
| T7 | Toque repetido | tocar en várias vezes seguidas | uma gravação só; nenhum erro |
| T8 | Acessibilidade | snapshot do agent-browser | todo botão e chip com role e label traduzido nos dois idiomas |

Viewports: 390 × 844 (iPhone) e 375 × 667 (iPhone SE), em pt-BR e en. No SE, a barra de abas e os chips
cabem sem corte.

Estado de erro do banco: não há como produzir no navegador sem mexer no código. Fica coberto pelo teste
do runner (`DB_MIGRATION_FAILED`) e por leitura de código.

**Só no iPhone (roteiro manual 🔒):** abrir no Expo Go pelo QR do `pnpm start`; fontes renderizando;
barra de status clara; trocar para en, fechar o Expo Go por completo, reabrir e conferir en; primeiro uso
com o iPhone em inglês abre em en (Q4 aprovada).

---

## Etapa 2. Blueprint técnico

Ordem de implementação e de commit: **config → data → health → ui → app → i18n**. O `engine` não tem
passo. O i18n precisa existir antes das telas compilarem; o `/develop` pode criar os dicionários cedo e o
`/review` separa os commits por camada.

### 10.1 Config

**`package.json`** (campos que mudam em relação ao template):

```json
{
  "name": "habit-rpg",
  "private": true,
  "main": "expo-router/entry",
  "packageManager": "pnpm@10.15.1",
  "engines": { "node": ">=22.13" },
  "scripts": {
    "start": "expo start",
    "web": "expo start --web --port 8081",
    "check": "biome check .",
    "fix": "biome check --write .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "gates": "pnpm check && pnpm typecheck && pnpm test"
  }
}
```

**`.nvmrc`**: `22.13`. **`.npmrc`**: `node-linker=hoisted`.

**`app.json`**:

```json
{
  "expo": {
    "name": "Habit RPG",
    "slug": "habit-rpg",
    "scheme": "habitrpg",
    "version": "0.1.0",
    "orientation": "portrait",
    "userInterfaceStyle": "dark",
    "icon": "./assets/icon.png",
    "ios": { "supportsTablet": false },
    "web": { "bundler": "metro", "output": "single", "favicon": "./assets/favicon.png" },
    "plugins": ["expo-router"]
  }
}
```

`output: "single"` gera uma SPA servida pelo próprio `expo start --web`, sem servidor de rotas.

**`tsconfig.json`**:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["**/*.ts", "**/*.tsx", "expo-env.d.ts"]
}
```

**`metro.config.js`** (plano A do D1):

```js
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes("wasm")) {
  config.resolver.assetExts.push("wasm");
}

// expo-sqlite on web runs wa-sqlite in a worker; the browser only exposes SharedArrayBuffer
// to cross-origin isolated pages.
const enhanceMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const enhanced = enhanceMiddleware ? enhanceMiddleware(middleware, metroServer) : middleware;
  return (req, res, next) => {
    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    return enhanced(req, res, next);
  };
};

module.exports = config;
```

**`vitest.config.ts`**:

```ts
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "node",
    globals: false,
    include: ["src/**/__tests__/**/*.test.ts"],
  },
});
```

**`biome.json`**: schema `2.6.6`, formatter com indentação de 2 espaços e linha de 110 colunas (a largura
que os docs do repo já usam), linter `recommended`, `files.includes` excluindo `node_modules`, `.expo`,
`dist`, `web-build`, `expo-env.d.ts`, `assets`. O hook `.claude/hooks/format-edited-file.sh` já chama
`pnpm exec biome check --write` por arquivo.

### 10.2 Engine

**N/A.** Nenhum arquivo.

### 10.3 Data

```
src/data/
  adapter.ts                 # DbAdapter
  errors.ts                  # DataError
  db.ts                      # runMigrations, getSchemaVersion (sem import de expo-sqlite)
  openDatabase.ts            # singleton: openAdapter() + PRAGMA foreign_keys + runMigrations
  openAdapter.ts             # expo-sqlite (native e web no plano A)
  openAdapter.web.ts         # só no plano B
  expoSqliteAdapter.ts       # createExpoSqliteAdapter(db)
  migrations/
    types.ts
    0001_init.ts
    index.ts                 # MIGRATIONS
  repositories/
    SettingsRepository.ts
  __tests__/
    memoryAdapter.ts
    adapter.test.ts
    migrations.test.ts
    SettingsRepository.test.ts
```

Desvio do `AGENTS.md` § Dados ("`db.ts` abre o banco e roda as migrations"): a abertura sai do `db.ts`
para `openDatabase.ts`. Motivo: o teste importa `runMigrations` de `@/data/db`
(`.claude/skills/write-tests/SKILL.md`), e um `db.ts` que importasse `expo-sqlite` puxaria o React Native
para dentro do Vitest. Proposta de ajuste no `AGENTS.md`: pergunta Q2.

Não há `mappers/` na F0: `settings` guarda texto e o repositório devolve `string | null`. A validação do
idioma fica no i18n (`isSupportedLanguage`), porque `Language` não é tipo do motor.

```ts
// src/data/adapter.ts
export type SqlValue = string | number | null;

export interface RunResult {
  changes: number;
  lastInsertRowId: number;
}

export interface DbAdapter {
  run(sql: string, params?: readonly SqlValue[]): Promise<RunResult>;
  all<Row>(sql: string, params?: readonly SqlValue[]): Promise<Row[]>;
  get<Row>(sql: string, params?: readonly SqlValue[]): Promise<Row | null>;
  exec(sql: string): Promise<void>;
  transaction<T>(work: (tx: DbAdapter) => Promise<T>): Promise<T>;
}
```

```ts
// src/data/errors.ts
export type DataErrorCode = "DB_OPEN_FAILED" | "DB_MIGRATION_FAILED" | "DB_WRITE_FAILED";

export class DataError extends Error {
  constructor(
    readonly code: DataErrorCode,
    options?: { cause?: unknown },
  ) {
    super(code, options);
    this.name = "DataError";
  }
}
```

```ts
// src/data/migrations/types.ts
import type { DbAdapter } from "../adapter";

export interface Migration {
  version: number;
  name: string;
  up(db: DbAdapter): Promise<void>;
}

// src/data/migrations/0001_init.ts
export const migration0001: Migration = {
  version: 1,
  name: "init",
  up: (db) =>
    db.exec(`
      CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `),
};

// src/data/migrations/index.ts
export const MIGRATIONS: readonly Migration[] = [migration0001];
```

```ts
// src/data/db.ts
export async function getSchemaVersion(db: DbAdapter): Promise<number>;
// lê PRAGMA user_version; para cada migration com version > atual, em ordem:
//   db.transaction(async (tx) => { await m.up(tx); await tx.exec(`PRAGMA user_version = ${m.version}`); })
// erro → throw new DataError("DB_MIGRATION_FAILED", { cause })
export async function runMigrations(db: DbAdapter, migrations?: readonly Migration[]): Promise<number>;
```

```ts
// src/data/expoSqliteAdapter.ts
import type { SQLiteDatabase } from "expo-sqlite";
export function createExpoSqliteAdapter(db: SQLiteDatabase): DbAdapter;
// run → db.runAsync(sql, params) → { changes, lastInsertRowId }
// all → db.getAllAsync, get → db.getFirstAsync (já devolve null), exec → db.execAsync
// transaction → db.withTransactionAsync(() => work(adapter)) e devolve o resultado capturado.
// Só API assíncrona: as chamadas *Sync dependem de SharedArrayBuffer no web.

// src/data/openAdapter.ts
export const DATABASE_NAME = "habit-rpg.db";
export async function openAdapter(): Promise<DbAdapter>; // openDatabaseAsync(DATABASE_NAME)

// src/data/openDatabase.ts
// memoiza a Promise; falha ao abrir → DataError("DB_OPEN_FAILED"); falha no runner propaga
// DB_MIGRATION_FAILED. Em erro, limpa o cache para o "Tentar de novo" funcionar.
export function openDatabase(): Promise<DbAdapter>;
```

`withTransactionAsync` não é exclusiva (outra consulta na mesma conexão pode intercalar). Com um usuário e
escritas curtas isso basta; a variante exclusiva não existe no web (guia empacotado do `expo-sqlite`).

```ts
// src/data/repositories/SettingsRepository.ts
export const SETTINGS_KEYS = { language: "language" } as const;
export type SettingsKey = (typeof SETTINGS_KEYS)[keyof typeof SETTINGS_KEYS];

export class SettingsRepository {
  constructor(private readonly db: DbAdapter) {}
  get(key: SettingsKey): Promise<string | null>;
  // INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
  //   ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  // erro → DataError("DB_WRITE_FAILED")
  set(key: SettingsKey, value: string, now: Date): Promise<void>;
}
```

```ts
// src/data/__tests__/memoryAdapter.ts
import { DatabaseSync } from "node:sqlite";
export function createMemoryAdapter(): DbAdapter;
// run → prepare(sql).run(...params); all → prepare().all(); get → prepare().get() ?? null
// exec → exec(sql); transaction → BEGIN / work / COMMIT, ROLLBACK no catch e relança
// Linhas do node:sqlite têm protótipo nulo; o adapter devolve como estão.
```

### 10.4 Health

```
src/health/
  types.ts
  HealthProvider.ts          # reexporta a interface (nome que o guia, §0, usa)
  MockHealthProvider.ts
  index.ts                   # getHealthProvider()
  __tests__/MockHealthProvider.test.ts
```

```ts
// src/health/types.ts
export type LocalDate = string; // YYYY-MM-DD no fuso do aparelho

export interface HealthBaseline {
  days: number;
  until: LocalDate;
  avgDailySteps: number | null;
  workoutsPerWeek: number | null;
  sleep: { medianBedtime: string; medianWakeTime: string } | null; // HH:mm
}

export interface DailyHealthSummary {
  date: LocalDate;
  steps: number | null;
  distanceKm: number | null;
  waterMl: number | null;
  mindfulMinutes: number | null;
  workouts: { type: string; minutes: number }[];
}

export interface SleepSession {
  start: string; // ISO
  end: string; // ISO
}

export interface MindfulSession {
  start: string; // ISO
  minutes: number;
}

export interface HealthProvider {
  getBaseline(days: number, until: LocalDate): Promise<HealthBaseline>;
  getDailySummary(date: LocalDate): Promise<DailyHealthSummary>;
  getSleep(range: { from: LocalDate; to: LocalDate }): Promise<SleepSession[]>;
  writeMindfulSession(session: MindfulSession): Promise<boolean>;
  subscribe(onChange: () => void): () => void;
}
```

```ts
// src/health/MockHealthProvider.ts
export type MockHealthScenario = "typical" | "noSleep" | "noData" | "denied";

export class MockHealthProvider implements HealthProvider {
  constructor(private readonly scenario: MockHealthScenario = "typical") {}
  simulateChange(): void;
  // ...métodos da interface; valores do "typical" vêm de seededValue(date, salt),
  // um hash da string da data, sem Math.random nem Date.now.
}
```

Os tipos de treino no mock usam ids em inglês (`"strength"`, `"cycling"`), não texto de UI.

### 10.5 UI

```
src/ui/
  tokens.ts
  index.ts
  components/
    AppText.tsx  Screen.tsx  Card.tsx  Button.tsx  Chip.tsx  SectionLabel.tsx  ProgressBar.tsx
  icons/
    TabIcons.tsx
```

```ts
// src/ui/tokens.ts
export const colors = {
  background: "#0C0A08",
  surface: "#1A1613",
  accent: "#FC6A00",
  text: "#EEE4D1",
  gold: "#D9A43F",
  success: "#629F3D",
  textMuted: "#A39A8C",
  border: "#2B241E",
  danger: "#D9534F",
} as const;

export const fonts = {
  title: "Unbounded_700Bold",
  body: "Inter_400Regular",
  bodyStrong: "Inter_600SemiBold",
  label: "JetBrainsMono_500Medium",
} as const;

export const typography = {
  title: { fontFamily: fonts.title, fontSize: 24, lineHeight: 30 },
  heading: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.bodyStrong, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.label, fontSize: 11, lineHeight: 14, letterSpacing: 1.2 },
} as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 } as const;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;
export const MIN_TOUCH_SIZE = 44;
```

Origem dos valores: as seis primeiras cores são do `AGENTS.md` § Design system (`#FC6A00` e `#EEE4D1`
também no `PRODUCT-SPEC.md` § Ilustrações). `textMuted`, `border` e `danger` não têm origem: são proposta
deste plano (creme escurecido, marrom um pouco acima do card e um vermelho legível no fundo escuro) e
podem mudar sem custo. Espaçamento em passos de 4 e `MIN_TOUCH_SIZE` vêm do `AGENTS.md` (§ Design
system e § Telas).

Componentes (props públicas):

```ts
AppText({ variant?: "title" | "heading" | "body" | "bodyStrong" | "label"; tone?: "default" | "muted" | "accent" | "danger"; ...TextProps })
Screen({ children; scroll?: boolean; title?: string })          // SafeAreaView + fundo + padding space[4]
Card({ children; style? })                                       // surface, radius.lg, padding space[4]
Button({ label; onPress; variant?: "primary" | "secondary"; disabled?; loading?; accessibilityLabel? })
Chip({ label; selected?; onPress?; leading?: ReactNode; disabled?; accessibilityLabel? })
SectionLabel({ children })                                       // AppText label, caixa alta, textMuted
ProgressBar({ value: number; accessibilityLabel: string })       // value limitado a [0, 1]
```

`label` e `accessibilityLabel` chegam já traduzidos; nenhum componente de `src/ui` importa o i18n.
`src/ui/index.ts` reexporta tokens e componentes.

### 10.6 App, features e estado

```
app/_layout.tsx  app/index.tsx  app/(tabs)/_layout.tsx  app/(tabs)/today.tsx
app/(tabs)/insight.tsx  app/(tabs)/profile.tsx  app/settings.tsx
src/features/app/useAppBootstrap.ts
src/features/settings/useLanguagePreference.ts
src/features/settings/LanguagePicker.tsx       # Chips com bandeira, usado por app/settings.tsx
src/state/preferences.ts
```

Esboço da raiz:

```tsx
// app/_layout.tsx
export default function RootLayout() {
  const bootstrap = useAppBootstrap();
  const { t } = useTranslation();
  if (bootstrap.status === "loading") return <BootLoading />;
  if (bootstrap.status === "error")
    return <BootError message={t(`errors.${bootstrap.errorCode}`)} onRetry={bootstrap.retry} />;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: t("settings.title") }} />
      </Stack>
    </>
  );
}
```

`BootLoading` e `BootError` são componentes pequenos dentro de `src/features/app/`. O código de erro
desconhecido cai em `errors.UNKNOWN`. Enquanto as fontes não carregam, `BootLoading` usa a fonte do
sistema.

```ts
// src/state/preferences.ts
interface PreferencesState {
  language: Language;
  setLanguage(language: Language): void;
}
export const usePreferences = create<PreferencesState>()(...); // inicial: DEFAULT_LANGUAGE
```

```ts
// src/features/settings/useLanguagePreference.ts
export function useLanguagePreference(): {
  language: Language;
  options: readonly Language[];
  isSaving: boolean;
  errorCode: string | null;
  selectLanguage(language: Language): Promise<void>;
};
// selectLanguage: ignora se isSaving ou se language já é o atual;
// openDatabase() → new SettingsRepository(db).set("language", lang, new Date())
// → i18n.changeLanguage(lang) → usePreferences.setLanguage(lang)
```

`new Date()` no hook está na borda, permitido pelo `AGENTS.md` § Motor ("Converta na borda").

Abas: `Tabs` de `expo-router/tabs` com `tabBarActiveTintColor: colors.accent`,
`tabBarInactiveTintColor: colors.textMuted`, `tabBarStyle` com `colors.surface` e `colors.border`,
`headerShown: false`, `title` e `tabBarAccessibilityLabel` via `t("tabs.<nome>")`, ícone de `TabIcons`.

Perfil: `Screen` com título, texto vazio e `Button` secundário "Ajustes" → `router.push("/settings")`.

### 10.7 i18n

```
src/i18n/
  pt-BR.ts  en.ts  index.ts  languages.ts
  __tests__/parity.test.ts  __tests__/languages.test.ts
```

```ts
// src/i18n/languages.ts
export const SUPPORTED_LANGUAGES = ["pt-BR", "en"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = "pt-BR";
export const LANGUAGE_FLAGS: Record<Language, string> = { "pt-BR": "🇧🇷", en: "🇺🇸" };
export const LANGUAGE_OPTION_KEYS: Record<Language, "ptBR" | "en"> = { "pt-BR": "ptBR", en: "en" };
export function isSupportedLanguage(value: string | null): value is Language;
export function resolveInitialLanguage(saved: string | null, deviceLanguageTags: readonly string[]): Language;

// src/i18n/index.ts
// i18next.use(initReactI18next).init({ resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
//   lng: DEFAULT_LANGUAGE, fallbackLng: DEFAULT_LANGUAGE, interpolation: { escapeValue: false } })
// Init síncrono no import, para a tela de erro do bootstrap já sair traduzida.
```

Textos:

| Chave | pt-BR | en |
|-------|-------|----|
| `common.appName` | Habit RPG | Habit RPG |
| `common.loading` | Carregando… | Loading… |
| `common.retry` | Tentar de novo | Try again |
| `tabs.today` | Hoje | Today |
| `tabs.insight` | Insight | Insight |
| `tabs.profile` | Perfil | Profile |
| `today.title` | Hoje | Today |
| `today.empty` | Suas quests do dia aparecem aqui depois do questionário. | Your quests for the day show up here after the questionnaire. |
| `insight.title` | Insight | Insight |
| `insight.empty` | Seus pilares e atributos aparecem aqui quando o programa começar. | Your pillars and attributes show up here once the program starts. |
| `profile.title` | Perfil | Profile |
| `profile.empty` | Seu nível e seus hábitos formados aparecem aqui. | Your level and formed habits show up here. |
| `profile.openSettings` | Ajustes | Settings |
| `settings.title` | Ajustes | Settings |
| `settings.language.label` | Idioma | Language |
| `settings.language.hint` | Muda todos os textos do app. | Changes every text in the app. |
| `settings.language.options.ptBR` | Português (Brasil) | Português (Brasil) |
| `settings.language.options.en` | English | English |
| `settings.language.a11ySelect` | Mudar o idioma para {{language}} | Change language to {{language}} |
| `errors.DB_OPEN_FAILED` | Não foi possível abrir os dados do app. | Couldn't open the app data. |
| `errors.DB_MIGRATION_FAILED` | Não foi possível atualizar os dados do app. | Couldn't update the app data. |
| `errors.DB_WRITE_FAILED` | Não foi possível salvar. Tente de novo. | Couldn't save. Try again. |
| `errors.UNKNOWN` | Algo deu errado. | Something went wrong. |

### 10.8 Pseudo-diff de arquivos existentes

- `.gitignore`: sem mudança (já cobre `.expo/`, `dist/`, `web-build/`, `expo-env.d.ts`, `node_modules/`).
- `CLAUDE.md`, `AGENTS.md`, `docs/PRODUCT-SPEC.md`, `docs/KNOWLEDGE-BASE.md`: sem mudança nesta etapa
  (propostas em Q2).

### 10.9 Pós-entrega (o `/review` copia para `docs/PENDING.md`)

- **Abrir a F0 no Expo Go** (depende de "Instalar o Expo Go no iPhone", já aberto no `PENDING.md`): `pnpm
  start`, ler o QR com a câmera, conferir as três abas e a troca de idioma; fechar o Expo Go por completo
  e reabrir para ver o idioma mantido.
- Nenhuma migration sobre dado existente, nenhuma permissão nova, nenhum build nativo.
- Rollback: reverter os commits. O banco `habit-rpg.db` que o Expo Go criar fica órfão dentro do Expo Go;
  sem impacto.

---

## Decisões do usuário (2026-11-09)

As seis perguntas da análise foram respondidas. Todas seguiram a recomendação, e o blueprint acima já
estava escrito com elas.

| # | Pergunta | Decisão |
|---|----------|---------|
| Q1 | Fonte de título | **Unbounded** (`@expo-google-fonts/unbounded@0.4.1`, OFL 1.1, peso 700). Archivo fica de fora. |
| Q2 | Ajustes no `AGENTS.md` | **Sim, num commit separado depois da entrega**: (a) dependências obrigatórias do `expo-router` e as de web na lista de módulos; (b) `db.ts` roda as migrations e `openDatabase.ts` abre o banco; (c) `AppText` entre os componentes base. As cores da Q5 entram no mesmo commit. |
| Q3 | `sql.js` no web | **Aceito como plano B2**, só se o `/develop` medir M1 ou M3 em vermelho. Entra apenas por `openAdapter.web.ts`. |
| Q4 | Idioma inicial | **Segue o aparelho**: iPhone em inglês abre em en, qualquer outro idioma abre em pt-BR. `expo-localization` fica na F0. |
| Q5 | Cores sem origem | **Provisórias**: `textMuted #A39A8C`, `border #2B241E`, `danger #D9534F`, só em `tokens.ts`. |
| Q6 | `noUncheckedIndexedAccess` | **Ligado desde a F0**, como no `tsconfig` da §10.1. |
