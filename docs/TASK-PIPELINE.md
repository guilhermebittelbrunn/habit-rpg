# Pipeline de tarefas com agents

Como uma tarefa caminha neste repositório, de ponta a ponta, com o Claude Code. Complementa
[`AI-WORKFLOW.md`](AI-WORKFLOW.md) (o que está **instalado**: skills, harness, hooks); aqui está o **fluxo
de trabalho**. Estrutura espelhada do next-boilerplate, adaptada a um app Expo local.

Tudo em português; código, branches e mensagens de commit em inglês.

## O pipeline

```
Descobrir → Planejar  → Desenvolver → Revisar → QA        (+ opcional)
/spec     → /analyze  → /develop    → /review → /test      /observe · /mediate
   ↑                                                  │
   └────────────── /spec --sync fecha o ciclo ────────┘

           /cycle = a linha inteira de uma vez, sem parar para perguntar
```

Cada papel é um **slash command** (interativo, roda no loop principal e **pergunta antes de decidir**)
apoiado por um **subagent** (o motor autônomo que faz o trabalho pesado).

O ciclo é fechado de propósito. O `/spec` alimenta o pipeline a partir do backlog em
[`specs/`](../specs/README.md); no fim, `/spec --sync` **audita o backlog contra o código** e recomeça com
ele limpo.

> Por que comandos e não só agents? Subagents rodam de forma autônoma e **não pausam para perguntar**. Os
> comandos rodam no loop principal, então conseguem usar `AskUserQuestion` (dúvidas de produto, gate de
> commit, confirmação para subir o app).

O estado vive **no disco**, por feature, em `docs/features/<slug>/` — cada etapa lê o que a anterior
deixou, sem depender da conversa.

## Comandos

| Comando | Papel | O que faz |
|---------|-------|-----------|
| `/spec [ideia \| --sync \| --next]` | Estrategista de Produto | Lê o `PRODUCT-SPEC.md`, o `KNOWLEDGE-BASE.md` e o código e escreve/atualiza specs em `specs/`. `--sync` reconcilia o backlog com o código **e arquiva as specs entregues**; `--next` recomenda a próxima. |
| `/analyze <nome-da-spec>` | PO + Tech Lead | O argumento padrão é o id de uma spec (`/analyze rules-engine`). Também aceita descrição livre. Salva **o plano** em `analyze/plan.md` + inicializa o `STATE.md`. |
| `/develop [slug? / --force]` | Desenvolvedor | Lê o plano e **implementa** na ordem engine → data → health → ui → features/telas → i18n; escreve `develop/handoff.md` declarando o instrumento de cada afirmação. Não cria branch nem commita. |
| `/review [foco? / --force]` | Revisor | Revisa o diff contra [`review-checklist.md`](review-checklist.md) **por leitura** + gates estáticos, corrige, deixa a lista "Verificar no `/test`", **resolve a branch**, escreve `review/review.md`, **pede aprovação antes de commitar** e, ao final, pergunta se deve dar **push**. |
| `/test [foco? / manual / --force]` | QA | Gera os critérios de aceite (§9.1) **e** roda `pnpm test`; cria os testes que faltam; dirige o app no navegador com `agent-browser`. **Única etapa que executa o produto.** |
| `/observe [slug?]` | Observador *(opcional)* | Observação final de 2–3 parágrafos em linguagem de produto. Exige só o `/review`. |
| `/mediate [PR?]` | Mediador de PR *(avulso)* | Triagem dos comentários de uma PR aberta → markdown de replies. **Independente** do pipeline. |
| `/cycle [id? / --audit-only / --max-rounds N]` | Orquestrador do ciclo | Roda a linha inteira sem parar para perguntar, acumulando as decisões para um relatório final. |

> ⚠️ **Colisão de nome**: existe um `/review` global (revisão de PR do GitHub); o deste projeto tem
> precedência. Para a revisão genérica de diff, use `/code-review`. Pelo mesmo motivo o ciclo é `/cycle` e
> não `/loop` (comando embutido do Claude Code).

> `/spec` **não** faz parte do gate sequencial: roda antes de existir tarefa. Bug e ajuste pontual vão
> direto ao `/analyze`.

**Gate sequencial:** cada comando exige a etapa anterior concluída (`/develop`←`analyze`,
`/review`←`develop`, `/test`←`review`). Se faltar, ele **para** e manda rodar a etapa anterior. `--force`
(ou `--skip-gate`) pula em casos legítimos — o bypass fica registrado no `STATE.md`.

### Argumentos e foco padrão

O argumento é sempre **opcional**. **Sem foco, todos usam a feature mais recente** (o `STATE.md` mais novo
em `docs/features/`), e `/review`/`/test` focam nas mudanças atuais (`git diff`) à luz dos artefatos dessa
feature. O foco aceita um slug, um caminho de arquivo ou uma descrição.

## Subagents (`.claude/agents/`)

- **`estrategista-produto`** — transforma o `PRODUCT-SPEC.md` e a `KNOWLEDGE-BASE.md` em specs; reconcilia
  o backlog com o código; **não implementa nada**.
- **`planejador-tarefa`** — análise PO + Tech Lead; escreve `analyze/plan.md` + `STATE.md`; devolve
  blueprint + "Perguntas em aberto".
- **`desenvolvedor`** — implementa o plano, escreve `develop/handoff.md`; **não cria branch nem commita**.
- **`revisor-codigo`** — revisa o diff + handoff, corrige, **é o dono da branch**, escreve
  `review/review.md`, devolve o plano de commits (**não commita nem pusha**).
- **`analista-qa`** — roda e cria testes, gera critérios em `test/`, dirige o app com `agent-browser`.
  **Único agent que executa o produto.**
- **`observador-tarefa`** — observação final (`observacao.md`).
- **`mediador-pr`** — triagem de comentários de PR (`pr-review/pr-<n>.md`).
- **`code-reviewer`** — revisor **read-only** avulso, mesmo checklist do `revisor-codigo`.

## Regras que valem para todos

**Convenções de código** — [`CLAUDE.md`](../CLAUDE.md) + [`AGENTS.md`](../AGENTS.md). O destilado
acionável sobre um diff é [`review-checklist.md`](review-checklist.md) — **fonte única** do que uma revisão
cobra.

**Roteiro de análise** — [`feature-analysis-guide.md`](feature-analysis-guide.md): o checklist que o
`/analyze` preenche e do qual o `/test` deriva os critérios de aceite (formato obrigatório na §9.1).

**Rastreabilidade das regras** — toda regra do motor que uma feature cria ou muda cita a origem
(`PRODUCT-SPEC.md` § ou `KNOWLEDGE-BASE.md` regra #) no plano, e ganha teste com o nome da regra.

**Quem executa o produto** — tela só está pronta depois de percorrida com `agent-browser` no `pnpm web`
(viewport de iPhone, pt-BR e en), e isso acontece **uma vez**, no `/test`. O `/develop` faz smoke para se
desbloquear; o `/review` lê código e roda os gates estáticos. **Quem sobe, derruba**: checa a porta 8081
antes, reutiliza o que já estiver de pé e mata só os PIDs que abriu. ⛔ Nunca `pkill -f node`/`killall node`.

**A desconfiança entre etapas tem dono** (§7.1 do checklist): o `/review` derruba por **leitura** o que
conseguir e converte o resto na lista **"Verificar no `/test`"**; o `/test` começa por ela. Afirmação
herdada sem medição própria não vira ✅ — vira 🔒 não verificado.

**Escrita** ([`.claude/rules/writing-skills.md`](../.claude/rules/writing-skills.md)) — o que **fica no
repo** passa pelo **`humanizer`**, em português normal; o que **fica na conversa** sai no estilo
**`caveman`**. Prosa comprimida nunca entra em arquivo, código, chave de i18n ou mensagem de commit.

**Testes: o nível mais barato que prova o comportamento.** O motor é puro e cobre quase tudo em
milissegundos. Repositórios rodam contra o adapter em memória. Teste que exige o app servindo só como
passada do `agent-browser` no `/test`.

**Comentários no código** ([`.claude/rules/code-comments.md`](../.claude/rules/code-comments.md)) — o
padrão é **não comentar**; e **nunca** referenciar o fluxo de agents (`docs/features/**`, `plan.md`, ID de
card).

**Git** ([`.claude/rules/git-commits.md`](../.claude/rules/git-commits.md)):

- **Nenhum commit em `main`/`master`** — exige branch nova + PR. O hook
  `block-protected-branch-write.sh` é a rede de segurança.
- **Só o `revisor-codigo` define e cria branch**, e valida o nome contra o padrão (regex).
- **Commit só com aprovação explícita** do usuário, bloco a bloco, no `/review`.
- **Push** só no fim do `/review`, depois de todos os commits, e **com confirmação**.
- Ordem de commit: **`engine` → `data` → `health` → `ui` → `app` → `i18n` → `docs(features)`**.

## Estrutura por feature (`STATE.md` + etapas)

```
docs/features/<slug>/          ← versionado: o histórico de como a feature foi construída
  STATE.md            ← índice + gate: status por etapa (pending/in-progress/done/blocked)
  spec.md             ← a spec de origem, movida de specs/ na entrega   [/spec --sync]
  analyze/plan.md     ← blueprint (Etapa 1 + Etapa 2)              [/analyze]
  develop/handoff.md  ← blueprint→arquivos, desvios, pendências     [/develop]
  review/review.md    ← achados, correções, branch, commits         [/review]
  test/               ← criterios-aceite.md, report.md, e2e/        [/test]
  observacao.md       ← resumo de produto                           [/observe]
  pr-review/          ← triagem de comentários de PR                [/mediate]
```

O `STATE.md` é a **fonte da ordem** e o **breadcrumb** entre etapas: como o contexto é limpo (`/compact`,
`/clear`) entre comandos, cada um lê esse arquivo pequeno para saber o que já rodou.

### O `STATE.md` tem de fechar

O `revisor-codigo` deixa `review = in-progress` de propósito: quem aprova e commita é o orquestrador do
`/review`, e é ele quem marca `done` depois do último commit aprovado, preenchendo os commits realizados no
`review.md`. O `/test`, se encontrar `review = in-progress` com commits já feitos, registra isso no retorno
em vez de marcar `test = done` por cima.

## Épicos

Quando uma spec é grande demais para um ciclo, o `/analyze` a trata como **épico**: gera
`docs/features/<épico>/epic.md` + `STATE.md` do épico e um plano por subtarefa
(`docs/features/<épico>/<NN>-<subtask>/analyze/plan.md`). Branch do épico `feat/<epic-slug>`; cada
subtarefa é uma sub-branch `<project>/feat/<epic-slug>-<subtask>` com PR **para a branch do épico**.

## Exemplo de ponta a ponta

```text
1. /analyze rules-engine
   → lê specs/rules-engine.md, docs/PRODUCT-SPEC.md e docs/KNOWLEDGE-BASE.md; produz o blueprint em
     docs/features/rules-engine/analyze/plan.md + STATE.md (analyze=done, spec: rules-engine);
     a spec passa a in-progress.
2. /develop
   → implementa src/engine (perfil, catálogo, planner, progressão, XP) + testes; pnpm gates;
     escreve develop/handoff.md; develop=done.
3. /review
   → revisa por leitura, corrige, cria a branch engine/feat/rules-engine, propõe os commits e
     commita bloco a bloco após sua aprovação; pergunta se deve dar push; review=done.
4. /test
   → gera critérios (§9.1), roda pnpm test, cria os testes que faltam; diff sem tela → não sobe app;
     test=done.
5. /spec --sync
   → confere no código que o corte foi entregue; rules-engine vira done e é movida para
     docs/features/rules-engine/spec.md.
```

## Skills usadas pelo pipeline

| Skill | Onde entra |
|-------|-----------|
| `/new-quest` | `/develop` — quest nova no catálogo (dado + i18n + teste) |
| `/i18n-sync` | `/develop` — toda chave de UI e todo `code` de erro novo |
| `/write-tests` | `/develop` e `/test` |
| `agent-browser` | `/test` — passada no navegador (exclusivo do `analista-qa`) |
| `humanizer` · `caveman` | todos — arquivo humanizado, conversa comprimida |
| `/code-review` | `/review` — passada genérica de bugs/simplificação |
| `brainstorming` · `frontend-design` · `ui-ux-pro-max` | antes do `/develop`, quando a tarefa cria tela nova |
| `/spec-audit` | `/spec --sync` |
