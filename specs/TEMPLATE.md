---
id: <slug-em-ingles>
title: <título curto em português>
status: proposed
roadmap: <F0–F9 | v2>
value: <alto | médio | baixo>
effort: <P | M | G>
area: [<engine>, <data>, <health>, <ui>, <app>, <i18n>, <assets>, <config>]
expo_go: <sim | não>
depends_on: []      # ordem: ids de specs que precisam vir ANTES desta
contends_on: []     # contenção: arquivos EXISTENTES e compartilhados que esta spec ALTERA (0–3)
feature: -
updated: <YYYY-MM-DD>
---

# <Título>

## Situação

O que acontece hoje no seu dia a dia com o app (ou sem ele) e o que esta fatia muda. 3–6 linhas, em
linguagem de uso, sem jargão de implementação.

## Origem

- `PRODUCT-SPEC.md` § <seção> — <o que ela define>
- `KNOWLEDGE-BASE.md` KB-<n> — <regra>

## O que já existe no repo

- `src/...:NN` — <o que já resolve>
- **Lacuna:** <o que falta>

## Proposta — corte mínimo

- [ ] <capacidade 1 — observável no app>
- [ ] <capacidade 2>

### Telas

Artboards do [`docs/SCREENS.md`](../docs/SCREENS.md) que esta spec entrega (desenho em
`docs/design/prototype/`). Tela sem artboard vira pergunta em aberto.

- `<Artboard>`: <o que desta tela entra no corte>

### Fora do corte

- <o que fica para depois, e por quê>

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | <tipos, regras, constantes> |
| `data` | <tabelas, migration> |
| `health` | <tipos de dado, mock> |
| `ui` | <componentes> |
| `app` | <telas, hooks> |
| `i18n` | <áreas de chave> |

## Riscos e trade-offs

- <risco>

## Sinais de pronto

Critérios em nível de produto (o formato §9.1 é gerado pelo `/test`).

- <observável 1>

## Perguntas em aberto

- <decisão> — **recomendação:** <default>
