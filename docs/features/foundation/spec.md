---
id: foundation
title: Fundação do app
status: done
roadmap: F0
value: alto
effort: M
area: [config, data, health, ui, app, i18n]
expo_go: sim
depends_on: []
contends_on: []
feature: foundation
updated: 2026-11-09
---

# Fundação do app

## Situação

O repositório só tem a camada de IA. Não existe projeto Expo, banco, tema nem idioma. Toda feature seguinte
depende dessas peças, e o `/test` precisa de um `pnpm web` funcionando para percorrer telas.

## Origem

- `PRODUCT-SPEC.md` § Stack técnica — Expo SDK 58, expo-router, expo-sqlite, Zustand, i18next, fontes.
- `PRODUCT-SPEC.md` § Roadmap de features — F0.
- `PRODUCT-SPEC.md` § Ilustrações — paleta (`#FC6A00`, `#EEE4D1`, fundos quase pretos).
- `AGENTS.md` — camadas, módulos nativos permitidos, testes.

## O que já existe no repo

- `CLAUDE.md`, `AGENTS.md`, `docs/`, `.claude/` — convenções e pipeline.
- **Lacuna:** todo o código.

## Proposta — corte mínimo

- [x] Projeto Expo SDK 58 com TypeScript estrito, expo-router e pnpm; abre no Expo Go do iPhone e no
      navegador (`pnpm web`).
- [x] Scripts `check`, `fix`, `typecheck`, `test`, `gates`, `web`, `start` funcionando; Biome e Vitest
      configurados; `.nvmrc` com 22.13.
- [x] `src/data`: `DbAdapter`, abertura do banco, runner de migrations, migration `0001` com a tabela
      `settings`, adapter em memória para teste. Validado no navegador (se o `expo-sqlite` web não servir,
      o modo web usa o adapter em memória).
- [x] `src/health`: interface `HealthProvider` + `MockHealthProvider` determinístico (inclui "sem dados").
- [x] `src/ui`: `tokens.ts` (cores, tipografia, espaçamento) e componentes base `Screen`, `Card`,
      `Button`, `Chip`, `SectionLabel`, `ProgressBar`. Fontes carregadas.
- [x] `src/i18n`: pt-BR e en com teste de paridade; troca de idioma persistida em `settings`.
- [x] Esqueleto de navegação: abas Hoje, Insight e Perfil com telas vazias e uma tela de Ajustes com a
      bandeira de idioma.

### Fora do corte

- Qualquer regra do motor (F1). Ilustrações (F8). HealthKit real (F9).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `config` | `package.json`, `app.json`, `tsconfig`, `biome.json`, `vitest.config.ts`, `.nvmrc` |
| `data` | adapter, runner, `0001_init`, adapter em memória |
| `health` | interface + mock |
| `ui` | tokens + 6 componentes |
| `app` | layout raiz, abas, Ajustes |
| `i18n` | estrutura, `common.*`, `settings.*`, paridade |

## Riscos e trade-offs

- `expo-sqlite` no navegador pode exigir configuração extra (WASM/headers). Mitigação: adapter em memória
  no modo web, usado só pelo `/test`.
- Fontes substitutas (Unbounded, Inter, JetBrains Mono) precisam de licença livre. O plano conferiu: as três são SIL OFL 1.1.

## Sinais de pronto

- `pnpm gates` verde num clone limpo.
- O app abre no Expo Go e no navegador, com as 3 abas.
- Trocar a bandeira muda os textos e o idioma persiste ao reabrir.

## Perguntas em aberto

- Fonte de título: Unbounded ou Archivo Expanded? — **decidido em 2026-11-09:** Unbounded.

## Decisões da análise (2026-11-09)

O `/analyze` refinou o corte sem mudar o escopo. O detalhe está em
[`analyze/plan.md`](analyze/plan.md), seção "Decisões do usuário".

- Os componentes base são sete: os seis acima e `AppText`, que aplica as variantes de tipografia.
- No primeiro uso o idioma segue o aparelho (`expo-localization`): iPhone em inglês abre em en, qualquer
  outro idioma abre em pt-BR.
- No navegador, o plano A é o `expo-sqlite` web. Se ele falhar, há um plano B por arquivo `.web.ts`, com
  `sql.js` como último recurso. O adapter em memória fica só para o Vitest.
- `textMuted`, `border` e `danger` entram como cores provisórias em `tokens.ts`.

## Entrega (auditoria de 2026-11-09)

O `/spec --sync` conferiu o corte no código de `origin/main` em `9bfe226`. A branch `feat/foundation` está
inteira em `main`. Os sete itens estão entregues:

| item | evidência |
|------|-----------|
| Projeto Expo | `package.json:24` (`expo ~58.0.23`), `package.json:29` (`expo-router`), `package.json:6` (`pnpm@10.23.0`), `tsconfig.json:4` (`strict`) |
| Scripts e ferramentas | `package.json:12` (`web`), `package.json:17` (`gates`), `biome.json`, `vitest.config.mts`, `.nvmrc:1` (`22.13`) |
| `src/data` | `src/data/adapter.ts:8` (`DbAdapter`), `src/data/db.ts:11` (`runMigrations`), `src/data/openDatabase.ts:20`, `src/data/migrations/0001_init.ts:8` (tabela `settings`), `src/data/__tests__/memoryAdapter.ts:4` |
| `src/health` | `src/health/types.ts:37` (`HealthProvider`), `src/health/MockHealthProvider.ts:11` (cenário `noData`), `src/health/MockHealthProvider.ts:120` |
| `src/ui` | `src/ui/tokens.ts:1`, `src/ui/tokens.ts:13`, `src/ui/tokens.ts:30`; sete componentes exportados em `src/ui/index.ts:1-7`; fontes em `src/features/app/loadFonts.ts:7` |
| `src/i18n` | `src/i18n/__tests__/parity.test.ts:25`; idioma gravado em `src/features/settings/useLanguagePreference.ts:32` e lido em `src/features/app/useAppBootstrap.ts:27` |
| Navegação | `app/(tabs)/_layout.tsx:22`, `:30`, `:38`; Ajustes com o seletor em `app/settings.tsx:18` |

Gates medidos na auditoria: `pnpm check` com 58 arquivos e nenhuma correção, `pnpm typecheck` com saída 0,
`pnpm test` com 6 arquivos e 32 testes passando.

Diferenças em relação ao corte, todas registradas no plano e sem mudança de regra do produto:

- `AppText` entrou como sétimo componente, e os ícones das abas ficaram em `src/ui/icons/TabIcons.tsx`.
- O navegador usa o próprio `expo-sqlite` (plano A). O `openAdapter.web.ts` do plano B não foi necessário.
- O adapter em memória vive em `src/data/__tests__/` e só o Vitest usa.

Ficam para o iPhone, em `docs/PENDING.md`: abrir no Expo Go, conferir que o idioma sobrevive a fechar o app
e conferir o idioma do primeiro uso.
