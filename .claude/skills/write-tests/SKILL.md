---
name: write-tests
description: Escreve testes Vitest no habit-rpg — regras do motor (src/engine, puro, com now injetado e fixtures de referência), repositórios e migrations (src/data, contra o DbAdapter em memória) e paridade de i18n. Use quando pedir "escrever testes", "cobrir a regra X", "testar o repositório Y". Telas não têm teste unitário na v1.
---

# Escrever testes (Vitest)

Ambiente `node`, sem jsdom. Arquivos em `src/<camada>/__tests__/<assunto>.test.ts`. Imports explícitos de
`vitest` (`globals` desligado). Rode `pnpm test` (tudo, em segundos) ou
`pnpm exec vitest run <arquivo> -t "<nome>"`.

## Ordem de prioridade

1. **Motor** — onde mora quase todo o valor do app. Funções puras: sem mock.
2. **Dados** — repositórios e migrations contra o adapter em memória.
3. **i18n** — paridade (já existe; só rode).

Telas são validadas pelo `/test` (`agent-browser` no `pnpm web`) e por roteiro manual no iPhone.

## 1. Motor

Regras:

- **O nome do teste é a regra.** `it("volta um passo quando a conclusão da semana fica abaixo de 50%")`,
  não `it("works")`. Quando a regra tem origem numerada, o nome pode citá-la no fim (`… (KB-6)`).
- **`now` sempre explícito.** Nada de `vi.useFakeTimers()` para o motor: ele recebe o instante por
  parâmetro.
- **Limites**: para cada faixa da revisão semanal, teste a borda dos dois lados (49% × 50%, 79% × 80%,
  94% × 95%). Dia 1 e Dia 66. Virada de semana. Catálogo filtrado vazio. Empate de pilares.
- **Fixtures de referência**: `fixtures/life-reset-run-1.ts` e `-run-2.ts` guardam as respostas e o plano
  observado nas duas gravações do app de referência. Elas validam o que o PRODUCT-SPEC manteve igual
  (XP por quest, +1 por atributo, base universal, rampa de 15 min). Onde o PRODUCT-SPEC muda o original de
  propósito (atributos do Dia 1, foco), o teste afirma o **nosso** comportamento e diz isso no nome.

```ts
import { describe, expect, it } from "vitest";
import { reviewWeek } from "@/engine/progression";
import { RAMP_STEP_MINUTES } from "@/engine/constants";
import { questState } from "./fixtures/builders";

describe("reviewWeek", () => {
  it("avança um passo com conclusão entre 80% e 94%", () => {
    const result = reviewWeek({ quest: questState({ step: 2 }), completionRate: 0.8, automaticity: 5 });
    expect(result.quest.step).toBe(3);
  });

  it("mantém a meta com conclusão de 79%", () => {
    const result = reviewWeek({ quest: questState({ step: 2 }), completionRate: 0.79, automaticity: 5 });
    expect(result.quest.step).toBe(2);
  });
});

describe("sleep ramp", () => {
  it("adianta o despertar em 15 minutos por semana aprovada", () => {
    expect(RAMP_STEP_MINUTES).toBe(15);
  });
});
```

- Use **builders** (`fixtures/builders.ts`) para montar perfis, quests e históricos com defaults; o teste
  só declara o que importa para a regra.
- Erro: `expect(() => buildPlan(input)).toThrowError(expect.objectContaining({ code: "EMPTY_CATALOG" }))`.

## 2. Dados

- Use o adapter em memória (`src/data/__tests__/memoryAdapter.ts`, criado na F0) e rode **todas** as
  migrations em sequência no `beforeEach`.
- Teste o repositório pelo contrato público: grava, lê, e o tipo devolvido é o do motor (datas ISO viram
  o formato do motor, `0/1` vira booleano).
- Transação: force falha na segunda escrita e confira que a primeira foi desfeita.
- Migration que transforma dado: semeie o formato antigo, aplique, confira o novo.

```ts
import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryAdapter } from "./memoryAdapter";
import { runMigrations } from "@/data/db";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";

describe("CompletionRepository", () => {
  let repo: CompletionRepository;
  beforeEach(async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);
    repo = new CompletionRepository(db);
  });

  it("não grava duas conclusões da mesma quest no mesmo dia", async () => {
    await repo.complete({ questId: "water", date: "2026-11-10", value: 2 });
    await repo.complete({ questId: "water", date: "2026-11-10", value: 2 });
    expect(await repo.listByDate("2026-11-10")).toHaveLength(1);
  });
});
```

## 3. i18n

`src/i18n/__tests__/parity.test.ts` compara recursivamente as chaves de pt-BR e en. Só rode.

## Nível certo, custo mínimo

- O teste mais barato que prova o comportamento.
- Sem teste redundante para o que já tem cobertura e não mudou.
- Sem comentário no teste: o nome é a documentação. Nunca cite `plan.md`, `handoff.md` ou "critério 3".

## Checklist

- [ ] Cada regra nova/alterada do motor tem teste nomeado pela regra.
- [ ] Bordas das faixas cobertas.
- [ ] Fixtures de referência passando (ou atualizadas com motivo no plano).
- [ ] Repositório testado contra o adapter em memória com migrations aplicadas.
- [ ] `pnpm test` verde.
