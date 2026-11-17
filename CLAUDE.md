# CLAUDE.md

Guia de entrada para o Claude Code neste repositório. **Curto de propósito**: este arquivo é sempre
carregado (regras de ouro + mapa). Os padrões detalhados vivem em [`AGENTS.md`](AGENTS.md); o produto, em
[`docs/PRODUCT-SPEC.md`](docs/PRODUCT-SPEC.md); a teoria por trás das regras, em
[`docs/KNOWLEDGE-BASE.md`](docs/KNOWLEDGE-BASE.md).

## O que é este repo

**habit-rpg** é um app pessoal de hábitos gamificado (programa de 66 dias, quests, XP, atributos e
pilares), para um único usuário, rodando no iPhone. Tudo roda no aparelho: sem servidor, sem conta, sem
login. Um questionário gera um perfil, o perfil escolhe quests de um catálogo e o motor de regras sobe a
dificuldade semana a semana. O Apple Health define o ponto de partida e conclui quests sozinho (a partir
da feature `native-healthkit`).

Stack: Expo SDK 58 · React Native 0.88 · TypeScript estrito · expo-router · expo-sqlite · Zustand ·
i18next (pt-BR + en) · Biome · Vitest · pnpm. Visão completa em
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

**Anti-padrões a evitar** (sempre): regra de negócio dentro de tela ou hook; `Date.now()` dentro do motor;
SQL fora de `src/data`; HealthKit fora de `src/health`; texto de UI solto sem passar pelo i18n; cor em hex
fora de `src/ui/tokens.ts`. Nomes de código em inglês; mudanças mínimas (não refatore fora da tarefa);
respeite o Biome (`pnpm check` / `pnpm fix`).

## Mapa do repositório

| Caminho | Camada | Papel |
|---------|--------|-------|
| `app/` | Telas | Rotas do expo-router: onboarding, abas (Hoje, Insight, Perfil), revisão semanal, ajustes. Só composição e estado de tela. |
| `src/engine/` | Motor | **TypeScript puro.** Perfil, pilares, catálogo, montagem do plano, progressão, XP e atributos. Sem React, Expo ou SQLite. Relógio injetado. |
| `src/data/` | Dados | SQLite: schema, migrations, repositórios + mappers. A única porta para o banco. |
| `src/health/` | Saúde | `HealthProvider`: implementação simulada (até a F9) e HealthKit (F9). A única porta para dados de saúde. |
| `src/ui/` | Design system | Tokens (cores, tipografia, espaçamento) e componentes (cards, chips, barras, radar). |
| `src/features/<feature>/` | Feature | Hooks e componentes de uma tela, ligando motor + dados + UI. |
| `src/state/` | Estado | Stores Zustand só de sessão (celebrações, revisão, onboarding). O idioma vem do i18next. |
| `src/i18n/` | Idiomas | Dicionários pt-BR e en + teste de paridade. |
| `assets/` | Assets | Fontes, ícones e ilustrações. |
| `specs/` | Backlog | O que ainda falta construir. Entrada do pipeline. |
| `docs/features/<slug>/` | Histórico | Como cada feature foi construída (plano, handoff, review, testes). |

## Comandos essenciais

```bash
pnpm install          # dependências
pnpm start            # Expo dev server (abra no Expo Go do iPhone)
pnpm web              # Expo no navegador, porta 8081 — usado pelo agent-browser no /test
pnpm check            # Biome (lint + format) — rode antes de finalizar
pnpm fix              # auto-fix do Biome
pnpm typecheck        # tsc --noEmit
pnpm test             # Vitest: motor, dados, i18n (paridade pt-BR/en)
pnpm gates            # check + typecheck + test de uma vez
```

Node `22.13` (ver `.nvmrc`), pnpm 10. Até a feature `native-healthkit` (F9) o app roda no **Expo Go**,
sem Xcode; a F9 exige Xcode 26.4+ e build de desenvolvimento.

## Regras de ouro (o essencial — detalhes no `AGENTS.md`)

1. **O motor é puro.** `src/engine` não importa React, Expo, SQLite nem `src/health`. Recebe dados e o
   instante atual (`now`) por parâmetro e devolve dados. Mesma entrada → mesma saída, sempre.
2. **Toda regra do motor tem origem.** Cada regra cita a seção do `PRODUCT-SPEC.md` ou a regra numerada do
   `KNOWLEDGE-BASE.md` de onde vem, no plano da feature. Número mágico vira constante nomeada.
3. **Toda regra do motor tem teste.** Vitest em `src/engine/__tests__`, com fixtures; os dois perfis
   observados no Life Reset são casos de referência.
4. **Banco só por repositório.** Telas e hooks chamam `src/data/repositories/*`; SQL cru só dentro de
   `src/data`. Mudança de schema = migration nova, nunca editar migration antiga.
5. **Saúde só pelo `HealthProvider`.** Nada fora de `src/health` importa HealthKit. Até a F9, o provider
   simulado é o padrão.
6. **Nada de string de UI solta.** Todo texto visível (inclusive `accessibilityLabel`, alertas e nomes de
   quest) vem de `src/i18n`, em pt-BR **e** en. Use a skill [`/i18n-sync`](.claude/skills/i18n-sync/SKILL.md).
7. **Visual só por tokens.** Cores, fontes e espaçamentos vêm de `src/ui/tokens.ts`. Tema escuro único.
8. **Compatível com Expo Go até a F9.** Nenhum módulo nativo novo fora da lista do `AGENTS.md` sem a spec
   pedir.
9. **Mudanças mínimas.** Não refatore fora da tarefa. Rode `pnpm gates` antes de concluir.
10. **Validação em execução no `/test`.** Fluxo que toca tela só está pronto depois de percorrido com
    `agent-browser` no `pnpm web` (viewport de iPhone, pt-BR e en). Isso é do `analista-qa`, uma vez.

## Onde olhar antes de codar

| Vai mexer em… | Leia |
|---------------|------|
| Regras do motor | `AGENTS.md` § Motor + `docs/PRODUCT-SPEC.md` + `docs/KNOWLEDGE-BASE.md` |
| Banco, migrations | `AGENTS.md` § Dados |
| Telas, componentes | `docs/SCREENS.md` (inventário e fluxos) + `docs/design/README.md` (protótipo) + `AGENTS.md` § Telas e § Design system |
| Textos | `AGENTS.md` § i18n + `/i18n-sync` |
| Apple Health | `AGENTS.md` § Saúde |
| Qualquer coisa | este `CLAUDE.md` (sempre carregado) |

## Trabalhando com IA neste repo

O fluxo de tarefas (`/spec → /analyze → /develop → /review → /test`, fechando com `/spec --sync`) está em
[`docs/TASK-PIPELINE.md`](docs/TASK-PIPELINE.md); o ferramental (skills, agents, hooks) em
[`docs/AI-WORKFLOW.md`](docs/AI-WORKFLOW.md). Regras sempre em contexto: [`.claude/rules/`](.claude/rules).
