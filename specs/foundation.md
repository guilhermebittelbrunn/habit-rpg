---
id: foundation
title: Fundação do app
status: in-progress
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

- [ ] Projeto Expo SDK 58 com TypeScript estrito, expo-router e pnpm; abre no Expo Go do iPhone e no
      navegador (`pnpm web`).
- [ ] Scripts `check`, `fix`, `typecheck`, `test`, `gates`, `web`, `start` funcionando; Biome e Vitest
      configurados; `.nvmrc` com 22.13.
- [ ] `src/data`: `DbAdapter`, abertura do banco, runner de migrations, migration `0001` com a tabela
      `settings`, adapter em memória para teste. Validado no navegador (se o `expo-sqlite` web não servir,
      o modo web usa o adapter em memória).
- [ ] `src/health`: interface `HealthProvider` + `MockHealthProvider` determinístico (inclui "sem dados").
- [ ] `src/ui`: `tokens.ts` (cores, tipografia, espaçamento) e componentes base `Screen`, `Card`,
      `Button`, `Chip`, `SectionLabel`, `ProgressBar`. Fontes carregadas.
- [ ] `src/i18n`: pt-BR e en com teste de paridade; troca de idioma persistida em `settings`.
- [ ] Esqueleto de navegação: abas Hoje, Insight e Perfil com telas vazias e uma tela de Ajustes com a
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
[`analyze/plan.md`](../docs/features/foundation/analyze/plan.md), seção "Decisões do usuário".

- Os componentes base são sete: os seis acima e `AppText`, que aplica as variantes de tipografia.
- No primeiro uso o idioma segue o aparelho (`expo-localization`): iPhone em inglês abre em en, qualquer
  outro idioma abre em pt-BR.
- No navegador, o plano A é o `expo-sqlite` web. Se ele falhar, há um plano B por arquivo `.web.ts`, com
  `sql.js` como último recurso. O adapter em memória fica só para o Vitest.
- `textMuted`, `border` e `danger` entram como cores provisórias em `tokens.ts`.
