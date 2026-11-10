# `specs/` — backlog de funcionalidades

Esta pasta é a **entrada do ciclo de desenvolvimento**. Enquanto `docs/features/<slug>/` guarda o histórico
de *como* uma feature foi construída, `specs/` guarda o que **ainda falta construir**, e por quê.

> **Regra que define a pasta:** `specs/` contém **apenas o que não foi entregue**. Concluída, a spec **sai
> daqui** e passa a viver em `docs/features/<slug>/spec.md`, junto do plano, do handoff, da revisão e dos
> testes. Olhar para `specs/` é ver o que falta.

> **De onde vêm as specs:** do [`docs/PRODUCT-SPEC.md`](../docs/PRODUCT-SPEC.md) (o que o app faz) e da
> [`docs/KNOWLEDGE-BASE.md`](../docs/KNOWLEDGE-BASE.md) (por que as regras são assim). Uma spec recorta
> uma fatia do produto; ela não inventa regra. Regra nova entra primeiro no `PRODUCT-SPEC.md`.

## O ciclo

```
   /spec ──→ /analyze ──→ /develop ──→ /review ──→ /test ──→ /observe ─┐
  recortar    planejar    implementar   revisar     QA      resumir    │
     ▲                                                                 │
     └──────────────────────── /spec --sync ◄──────────────────────────┘
```

1. **`/spec`** escreve ou atualiza specs aqui, a partir do `PRODUCT-SPEC.md` e do que já existe no código.
2. **`/analyze <id>`** transforma a spec em plano técnico; o `STATE.md` da feature aponta de volta para ela.
3. O pipeline segue (`/develop → /review → /test`). A spec fica aqui com `in-progress`.
4. **`/spec --sync`** confere no código o que foi entregue, marca `done` e **move** a spec para
   `docs/features/<slug>/spec.md`.

## Ciclo de vida

```
specs/<id>.md                          docs/features/<slug>/
├── proposed    (escrita pelo /spec)         │
├── approved    (você triou)                 │
├── in-progress (/analyze <id> … /test)      │
└── done ──────── /spec --sync move ────────→ spec.md
```

**Quem move:** só o `/spec --sync`, e só depois de confirmar no código. **Como:**
`git mv specs/<id>.md docs/features/<slug>/spec.md`.

**O que NÃO sai daqui:** `rejected`, `superseded` e `deferred`. São a memória que impede repropor a mesma
coisa.

## Spec × plano — a fronteira

| | `specs/<id>.md` | `docs/features/<slug>/analyze/plan.md` |
|---|---|---|
| Responde | **o quê** e **por quê** | **como** |
| Dono | `estrategista-produto` (`/spec`) | `planejador-tarefa` (`/analyze`) |
| Contém | situação de uso, seções do PRODUCT-SPEC e regras KB citadas, corte mínimo, impacto por camada, riscos | tipos, SQL da migration, árvore de arquivos, pseudo-diffs, ordem de commit |

Spec **não** contém pseudo-diff, nome de arquivo a criar nem assinatura de função.

## Estrutura

```
specs/
  README.md          ← este arquivo
  BACKLOG.md         ← índice priorizado (fonte da ordem)
  TEMPLATE.md        ← esqueleto de uma spec nova
  <id>.md            ← uma spec por arquivo
  research/          ← notas de pesquisa (teoria de hábitos), com fontes e data
```

`id` = nome do arquivo = slug em inglês (igual ao de `docs/features/`). Conteúdo em português.

## Frontmatter (obrigatório)

```yaml
---
id: rules-engine
title: Motor de regras
status: approved
roadmap: F1            # F0–F9 da v1, ou v2
value: alto            # alto | médio | baixo
effort: G              # P (≤1 dia) | M (2–4 dias) | G (>1 semana)
area: [engine, data]   # engine | data | health | ui | app | i18n | assets | config
expo_go: sim           # sim | não — roda no Expo Go?
depends_on: []         # ORDEM: ids que precisam vir antes
contends_on: []        # CONTENÇÃO: arquivos existentes e compartilhados que esta spec altera
feature: -             # slug em docs/features/<slug> quando entra em execução
updated: 2026-11-09
---
```

### `status`

| status | significa | onde vive | quem move |
|--------|-----------|-----------|-----------|
| `proposed` | escrita pelo `/spec`, ainda não triada | `specs/` | `/spec` |
| `approved` | na fila | `specs/` | você (via `/spec`) |
| `in-progress` | feature em andamento em `docs/features/` | `specs/` | `/analyze <id>` |
| `done` | entregue e confirmada no código | `docs/features/<slug>/spec.md` | `/spec --sync` |
| `deferred` | vale, mas não agora (motivo obrigatório) | `specs/` | você |
| `rejected` | não vai acontecer (motivo obrigatório) | `specs/` | você |
| `superseded` | absorvida por outra (aponte qual) | `specs/` | `/spec` |

### `depends_on` × `contends_on`

- `depends_on`: **ordem**. A precisa do que B entrega.
- `contends_on`: **contenção**. A e B editam o mesmo arquivo existente e compartilhado. Lista curta (0–3).
  Candidatos neste repo: `src/engine/types.ts`, `src/engine/constants.ts`, `src/ui/index.ts`,
  `app/_layout.tsx`, `app.json`, `package.json`. Não entram: dicionários de i18n (conflito trivial),
  arquivos em `docs/`, arquivos que a spec só lê ou cria.

Repo de uma pessoa raramente roda duas features em paralelo; o campo existe para quando você quiser usar o
`/cycle` em dois worktrees.

## Regras de qualidade

1. **Origem citada.** Toda spec aponta as seções do `PRODUCT-SPEC.md` e as regras `KB-n` que implementa.
2. **Corte mínimo explícito.** A menor fatia que você consegue usar no iPhone. O resto vai para "Fora do
   corte".
3. **Nada de duplicar o que existe.** Antes de propor, o `/spec` procura no código.
4. **Expo Go declarado.** Se não roda no Expo Go, diz por quê.
5. **Telas apontadas.** Spec com tela lista os artboards do [`docs/SCREENS.md`](../docs/SCREENS.md) na seção
   "Telas". Tela sem desenho vira pergunta em aberto.

## Comandos

```bash
/spec                 # descoberta: o que falta para a v1 (ou puxar da v2)
/spec <ideia>         # escreve/atualiza a spec de uma ideia
/spec --next          # recomenda a próxima
/analyze <id>         # spec → plano técnico
/develop → /review → /test
/spec --sync          # confirma a entrega no código e move a spec para a feature
```

Pipeline: [`docs/TASK-PIPELINE.md`](../docs/TASK-PIPELINE.md). Ferramental:
[`docs/AI-WORKFLOW.md`](../docs/AI-WORKFLOW.md).
