# Trabalhando com IA neste repo

Este repositório vem integrado com o **Claude Code**, com a mesma camada de IA do next-boilerplate
adaptada a um app Expo local. Este guia é o **hub**: o que está configurado e quando usar cada coisa.

> **Vai executar uma tarefa?** O fluxo (`/spec → /analyze → /develop → /review → /test`, fechando com
> `/spec --sync`) está em [`TASK-PIPELINE.md`](TASK-PIPELINE.md). Este documento cobre o **ferramental**.

## O que está configurado

| Artefato | Caminho | Para quê |
|----------|---------|----------|
| Memória do projeto | [`CLAUDE.md`](../CLAUDE.md) | Lido automaticamente. Mapa, comandos, regras de ouro. **Curto** de propósito. |
| Convenções completas | [`AGENTS.md`](../AGENTS.md) | Fonte de verdade por camada (motor, dados, saúde, telas, UI, i18n). |
| Especificação do produto | [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md) | O que o app faz: questionário, perfil, catálogo, montagem, progressão, XP, roadmap. |
| Base de conhecimento | [`KNOWLEDGE-BASE.md`](KNOWLEDGE-BASE.md) | Pesquisa sobre formação de hábitos e as 14 regras que viraram motor. |
| Regras globais de conduta | `.claude/rules/*.md` | Sempre em contexto: commits/branches, comentários, escrita. |
| Pipeline de tarefas | [`TASK-PIPELINE.md`](TASK-PIPELINE.md) | Comandos, subagents, `STATE.md`, gates, épicos. |
| Backlog | [`specs/`](../specs/README.md) | O que **ainda falta**, F0 a F9. A spec entregue sai daqui e vai para `docs/features/<slug>/spec.md`. |
| Roteiro de análise | [`feature-analysis-guide.md`](feature-analysis-guide.md) | Checklist do `/analyze` + formato dos critérios de aceite (§9.1). |
| Checklist de revisão | [`review-checklist.md`](review-checklist.md) | **Fonte única** das invariantes que uma revisão cobra. |
| Pendências manuais | [`PENDING.md`](PENDING.md) | O que depende de você fora do código (Xcode, reinstalar, permissões). |
| Slash commands | `.claude/commands/*` | `/spec`, `/analyze`, `/develop`, `/review`, `/test`, `/observe`, `/mediate`, `/cycle`, `/commands`. |
| Subagents | `.claude/agents/*` | Os motores do pipeline + o `code-reviewer` read-only. |
| Skills do projeto | `.claude/skills/*` | Procedimentos invocáveis com `/`. |
| Harness | `.claude/settings.json` + `.claude/hooks/` | Permissões, auto-format ao editar, bloqueio de commit em branch protegida. |

## Subagents

| Agent | Papel |
|-------|-------|
| `estrategista-produto` | Transforma produto e pesquisa em specs → `specs/<id>.md` + `specs/BACKLOG.md`. |
| `planejador-tarefa` | Analisa e planeja (PO + Tech Lead) → `analyze/plan.md`. |
| `desenvolvedor` | Implementa → `develop/handoff.md`. |
| `revisor-codigo` | Revisa e corrige por **leitura** + gates estáticos, **dono da branch**, propõe commits → `review/review.md`. |
| `analista-qa` | Testes, critérios de aceite e passada no navegador → `test/`. **Único que executa o produto.** |
| `observador-tarefa` | Observação final em linguagem de produto → `observacao.md`. |
| `mediador-pr` | Triagem de comentários de PR → `pr-review/pr-<n>.md`. |
| `code-reviewer` | Revisão **read-only** avulsa. |

## Skills do projeto

### Criadas para este repo

- **`/new-quest`** — adiciona uma quest ao catálogo do motor: entrada tipada em
  `src/engine/catalog/quests.ts`, nome e descrição nos dois idiomas, filtros, versão mínima, substituto (se
  for abstinência) e teste no motor.
- **`/i18n-sync`** — adiciona/valida chaves em pt-BR e en, com o teste de paridade.
- **`/write-tests`** — testes Vitest do motor, dos repositórios (adapter em memória) e do i18n.
- **`/spec-audit`** — reconcilia `specs/` com o código; é o motor do `/spec --sync`.

### Globais (fora do repo)

Não versionadas aqui: ficam em `~/.claude/skills` ou são instaladas à parte (ver [`PENDING.md`](PENDING.md)).
Se faltarem, o fluxo segue sem elas, exceto o `agent-browser`, sem o qual o `/test` não percorre telas.


- **`agent-browser`** — automação de navegador para percorrer o `pnpm web` e tirar screenshots. **Exclusiva
  do `analista-qa`.** Instalação global: `npm i -g agent-browser && agent-browser install`.
- **`brainstorming`** — design antes de codar, com gate de aprovação. Use ao criar tela nova.
- **`frontend-design`** e **`ui-ux-pro-max`** — direção visual e base de referência de UI.
- **`caveman`** — estilo comprimido para a **conversa**. Par dela é a **`humanizer`** (global, em
  `~/.claude/skills`), obrigatória antes de salvar prosa do fluxo em arquivo.

## Quem executa o produto (uma etapa)

| etapa | executa | evidência que persiste |
|-------|---------|------------------------|
| `/develop` | smoke local, só para se desbloquear | nenhuma |
| `/review` | `pnpm check` · `pnpm typecheck` | nenhuma |
| `/test` | `pnpm test` **e** passada no navegador com `agent-browser` | o **texto** do `test/report.md` |

Operacional da passada, no `/test`:

1. **Cheque a porta** (`lsof -ti tcp:8081`): ocupada = ambiente seu, reutilize e não derrube. Livre = suba
   `pnpm web` guardando o PID.
2. `agent-browser skills get core`.
3. **Viewport de iPhone** (390 × 844), tema escuro (único), **pt-BR e en**. Uma passada cobre os fluxos do
   diff e os cenários dos critérios. Diff sem tela não sobe nada.
4. ⚠️ Comandos do `agent-browser` **estritamente em sequência**.
5. **Devolva a porta**: mate o PID que abriu, inclusive quando falha. ⛔ Nada de `pkill -f node`.
6. **Screenshot é instrumento**, não entregável: o `.gitignore` descarta `docs/features/**/test/e2e/`. O
   que prova é o texto do `report.md`.

O que só existe no iPhone (HealthKit real, notificação disparando, haptics) vira **roteiro manual** no
`report.md`, ou fluxo Maestro em `e2e/*.yaml` quando houver.

## Harness (`.claude/settings.json`)

- **Permissões**: allowlist dos comandos rotineiros (`pnpm check/fix/typecheck/test/gates/web`, `git`
  leitura, `agent-browser`).
- **Hook de formatação** (`PostToolUse`): `biome check --write` só no arquivo editado. ⚠️ Ele apaga import
  não usado — escreva o import e o uso juntos.
- **Hook de proteção de branch** (`PreToolUse`): nega `git commit` em `main`/`master`, `git push` para elas
  e qualquer `git push --force`.
- `.claude/settings.local.json` é pessoal e não vai para o git.

## Regras sempre em contexto (`.claude/rules/`)

- [`git-commits.md`](../.claude/rules/git-commits.md) — branch protegida, padrão de branch/commit, um
  commit por camada, push só com aprovação.
- [`code-comments.md`](../.claude/rules/code-comments.md) — não comentar por padrão; nunca referenciar o
  fluxo de agents no código.
- [`writing-skills.md`](../.claude/rules/writing-skills.md) — `humanizer` no arquivo, `caveman` na conversa.

## Fluxo recomendado

Formal: `/spec → /analyze → /develop → /review → /test` (+ `/observe`), fechando com `/spec --sync`.

Autônomo: **`/cycle`** — roda a linha inteira sem parar, não commita, e deixa um relatório com as decisões
que tomou e a alternativa descartada de cada uma. Regras em
[`.claude/cycle-policy.md`](../.claude/cycle-policy.md).

Informal, para mudanças pequenas: faça a mudança, rode `pnpm gates`, percorra a tela no `pnpm web` se
tocou UI, e passe o `code-reviewer` no diff.

## Mantendo a base de IA saudável

- **Rode `/spec --sync` ao fim de cada entrega.**
- Regra nova do motor → entra no `PRODUCT-SPEC.md` (o quê) e, se vier de pesquisa, no
  `KNOWLEDGE-BASE.md` (por quê), antes do código.
- Invariante nova que a revisão deve cobrar → [`review-checklist.md`](review-checklist.md), num lugar só.
- Padrão reutilizável → skill em `.claude/skills/<nome>/SKILL.md`.
