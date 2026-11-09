---
id: foundation
title: Fundação do app
status: approved
roadmap: F0
value: alto
effort: M
area: [config, data, health, ui, app, i18n]
expo_go: sim
depends_on: []
contends_on: []
feature: -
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
- Fontes substitutas (Unbounded/Archivo Expanded, Inter, JetBrains Mono) precisam de licença livre.

## Sinais de pronto

- `pnpm gates` verde num clone limpo.
- O app abre no Expo Go e no navegador, com as 3 abas.
- Trocar a bandeira muda os textos e o idioma persiste ao reabrir.

## Perguntas em aberto

- Fonte de título: Unbounded ou Archivo Expanded? — **recomendação:** Unbounded.
