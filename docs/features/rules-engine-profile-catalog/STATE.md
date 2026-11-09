---
slug: rules-engine-profile-catalog
title: Motor de regras, perfil e catálogo
spec: rules-engine
branch: engine/feat/rules-engine-profile-catalog
epic: rules-engine
updated: 2026-11-09 17:10
---

# Pipeline: Motor de regras, perfil e catálogo

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-09 16:30 | analyze/plan.md | Subtarefa 1 de 3 do épico: `src/engine` com questionário como dado, perfil (7 pilares, foco, tipo de reset, atributos do Dia 1) e catálogo de 32 quests; migration `0002` com `answers` e `profiles`; i18n pt-BR/en; 11 perguntas resolvidas provisoriamente |
| develop | done    | 2026-11-09 16:48 | develop/handoff.md | `src/engine` (questionário, perfil, catálogo de 32 quests), migration `0002` com `answers` e `profiles` e os dois repositórios, i18n pt-BR/en; `pnpm gates` com 194 testes passando; sem desvio corretivo do plano |
| review  | done    | 2026-11-09 17:20 | review/review.md | Nada bloqueante; 4 correções (guarda de `A2` no motor, texto de `minimalVersion`, guia de análise, `PENDING.md`); `pnpm check` e `pnpm typecheck` limpos; 13 commits aprovados e feitos na branch da subtarefa |
| test    | done    | 2026-11-09 17:10 | test/criterios-aceite.md, test/report.md | 200 testes passando, `pnpm check` e `pnpm typecheck` limpos; V2 e V3 fechados com teste; `0002` medida no `expo-sqlite` web (boot limpo, banco v1, FK e cascade); 32 critérios ✅ e 1 🔒 (`0002` no iPhone, P2) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Decisões adotadas em D1 a D15; as
  que dependem dele estão em Q1 a Q11 do plano.
- Desvio do recorte (D2): as fixtures `life-reset-run-1/2` passam para a subtarefa 2 e dependem da
  pendência P1 (transcrever as gravações).
- Sem `epic.md` nesta rodada (D14); a visão do épico está na §11 do plano.
- Revisão: a branch atual (`guilhermebittelbrunn/cycle-command`) não passa no regex. O nome proposto
  é `engine/feat/rules-engine-profile-catalog`, saindo de `feat/rules-engine`; nenhuma das duas foi criada
  nesta rodada. A correção em `visibility.ts` mexe no motor, então a suíte precisa rodar no `/test`.
- Teste: 6 testes novos em `questionnaire.test.ts`, `ProfileRepository.test.ts` e `catalog.test.ts`, no
  working tree, para entrar nos commits 2, 7 e 4 do plano. No web apareceu uma falha intermitente ao abrir o
  banco (`Invalid VFS state` do `expo-sqlite`, ao navegar na mesma aba), que vem do caminho de boot da F0 e
  não desta entrega; detalhe no `test/report.md`. O `review` segue `in-progress` até os commits.
