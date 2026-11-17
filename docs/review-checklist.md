# Checklist de revisão

**Fonte única** das invariantes que uma revisão de código verifica no habit-rpg. Lida pelo agent
`code-reviewer` (read-only) e pelo `revisor-codigo` (pipeline `/review`). Não duplique este conteúdo em
outro lugar; corrija aqui.

A fonte de verdade das convenções é o [`CLAUDE.md`](../CLAUDE.md) + [`AGENTS.md`](../AGENTS.md). Este
arquivo é o destilado **acionável sobre um diff**.

Verifique **apenas o que o diff toca**. Cite sempre `arquivo:linha` e a regra violada.

## O que a máquina já cobre

Não há CI (repo pessoal). A rede de segurança é o `pnpm gates`, que a revisão roda:

| Gate | O que garante |
|---|---|
| `pnpm check` (Biome) | formatação, ordenação de imports, `console.log`, regras de lint |
| `pnpm typecheck` | erro de tipo em qualquer camada |
| `pnpm test` | Vitest do motor, dos dados e a **paridade pt-BR/en** |

A revisão humana se concentra no que nenhum gate enxerga: regra do motor sem origem, número mágico,
fronteira de camada furada, migration editada, texto traduzido **errado** e afirmação de comportamento que
ninguém mediu.

---

## 0. Transversal

- [ ] Fronteiras de camada respeitadas: `src/engine` não importa nada de fora dele; `src/data` não é
      importado por `app/`; HealthKit só em `src/health`.
- [ ] **Mudança mínima**: nada refatorado fora do escopo.
- [ ] Identificadores em inglês, nomes descritivos. Componente em PascalCase, hook em camelCase com `use`.
- [ ] `console.log` não entra (`warn`/`error` permitidos, e só fora do motor).
- [ ] Comentários conforme [`.claude/rules/code-comments.md`](../.claude/rules/code-comments.md): sem
      comentário óbvio, sem código morto comentado, e **nenhuma referência ao fluxo de agents**
      (`docs/features/**`, `plan.md`, `handoff.md`, "pedido no review").
- [ ] Import momentaneamente sem uso: o hook de format **apaga** imports não usados entre edições. O uso
      entra junto com o import.
- [ ] Módulo nativo novo? Está na lista do `AGENTS.md` ou a spec pede e o plano justifica. Fora disso é
      🔴 (quebra o Expo Go).
- [ ] Se a tarefa nasceu de uma spec (`spec: <id>` no `STATE.md`): o implementado **corresponde ao corte
      mínimo** de `specs/<id>.md`. Divergência não é erro, mas é **registrada** no `review.md`.

## 1. Motor (`src/engine`)

- [ ] **Pureza**: nenhum `Date.now()`, `new Date()` sem argumento, `Math.random()`, I/O, `console` ou
      import de React/Expo/SQLite/`src/health`.
- [ ] **Origem**: cada regra implementada ou alterada aponta para seção do `PRODUCT-SPEC.md` ou regra do
      `KNOWLEDGE-BASE.md` no `plan.md`. Regra sem origem é 🔴.
- [ ] **Constantes**: nenhum número de regra solto na lógica; tudo em `constants.ts` com nome que diz o
      que é (`RESCUE_AFTER_MISSES`, não `N2`).
- [ ] **Determinismo**: ordenação e empate explícitos; nada depende da ordem de chaves de objeto.
- [ ] **Datas**: o motor recebe `now` e trabalha com `YYYY-MM-DD`. Conversão de fuso fica na borda.
- [ ] **Catálogo é dado**: quest nova tem todos os campos (`attributes` com exatamente 2,
      `minimalVersion`, `anchorDefault`, `substitute` para abstinência) e textos no i18n pelo `id`.
- [ ] Erro de entrada lança `EngineError` com `code`; nunca `throw new Error("texto")`.
- [ ] Função pública com tipos explícitos de entrada e saída.

## 2. Dados (`src/data`)

- [ ] SQL só aqui. Nenhum `db.exec`/`runAsync` fora de `src/data`.
- [ ] **Migration commitada não foi editada.** Mudança de schema = arquivo novo com número seguinte.
- [ ] Migration que transforma dado existente tem caminho de reversão ou pendência de backup em
      `docs/PENDING.md`.
- [ ] Repositório devolve tipos do motor via mapper; conversões (ISO, `0/1`, JSON) ficam no mapper.
- [ ] Escrita em mais de uma tabela roda em **transação**.
- [ ] Consulta com parâmetro usa placeholder (`?`), nunca interpolação de string.
- [ ] Mudança no formato do export sobe `schemaVersion` e o import aceita a versão anterior.

## 3. Saúde (`src/health`)

- [ ] Só `HealthKitProvider` importa `@kingstinct/react-native-healthkit`.
- [ ] O `MockHealthProvider` cobre o cenário novo, inclusive "sem dados" e "permissão negada".
- [ ] Permissão negada ou dado ausente **não** quebra: a quest fica manual e a tela explica.
- [ ] Nenhum dado de saúde vai para log ou rede.

## 4. Telas (`app/` + `src/features`)

- [ ] Rota fina: sem regra de negócio, sem cálculo de XP/meta/streak na tela.
- [ ] Hook por caso de uso; a tela não chama repositório nem motor direto.
- [ ] Zustand só para estado de sessão; o idioma vem do i18next e dado persistente vem do repositório.
- [ ] Estados: carregando, vazio, erro (com `code` traduzido), conteúdo.
- [ ] Toque repetido bloqueado durante gravação (`isPending` ou equivalente).
- [ ] Safe area, teclado e iPhone SE considerados.
- [ ] `accessibilityRole` + `accessibilityLabel` traduzido em todo `Pressable`; área de toque ≥ 44 pt.

## 5. Design system e i18n

- [ ] Nenhum hex, tamanho de fonte ou espaçamento solto: tudo de `src/ui/tokens.ts`.
- [ ] Componente reaproveitável em `src/ui/components` e reexportado em `src/ui/index.ts`.
- [ ] Nenhuma arte, ícone ou texto copiado do app de referência.
- [ ] **Zero string de UI literal**: título, rótulo, `accessibilityLabel`, alerta, notificação, nome de
      quest.
- [ ] Chave nova em pt-BR **e** en com a mesma estrutura (a paridade roda no `pnpm test`).
- [ ] A tradução **faz sentido** nos dois idiomas (a paridade só confere que a chave existe).
- [ ] Variável do dicionário com nome descritivo, nunca `t`/`d` fora do hook do i18next.

## 6. Testes

- [ ] Toda regra nova ou alterada do motor tem teste **nomeado pela regra**.
- [ ] Os casos de referência (`life-reset-run-1/2`) continuam passando; se a regra mudou de propósito, a
      fixture foi atualizada **e** o `plan.md` diz por quê.
- [ ] Repositório testado contra o adapter em memória; migrations em sequência.
- [ ] Cobre caminho feliz **e** limites (0%, 100%, Dia 1, Dia 66, virada de semana, catálogo vazio).
- [ ] Imports explícitos de `vitest`; arquivos em `src/<camada>/__tests__/`.
- [ ] **Nível certo, custo mínimo**: o teste mais barato que prova o comportamento. Sem teste redundante.

## 7. Execução — quem roda o quê

**A revisão não executa o produto.** Ela lê código, confere invariantes e roda os gates estáticos. Rodar
teste e percorrer telas é do `analista-qa` (`/test`), único dono do `agent-browser` e de screenshot.

| etapa | executa | evidência que persiste |
|-------|---------|------------------------|
| `/develop` | smoke local, só para se desbloquear | nenhuma |
| `/review` | `pnpm check` · `pnpm typecheck` | nenhuma |
| `/test` | `pnpm test` **e** passada no `pnpm web` com `agent-browser` | o **texto** do `test/report.md` |

O screenshot não é evidência que sobrevive: o `.gitignore` descarta `docs/features/**/test/e2e/`. O que
prova comportamento depois é a descrição escrita: o valor medido, o rótulo exato, o número de quests.

No boilerplate de origem, a validação visual dentro do `/review` rendeu quase nada e os achados graves
vieram de **remedir afirmações do handoff**. Essa desconfiança continua obrigatória; só mudou de dono. Ver
§7.1.

### 7.1 Afirmação da etapa anterior não se verifica sozinha

- [ ] **`/develop`**: não declare "validado" o que você não mediu. Afirmação de comportamento vai ao
      handoff com **o instrumento que a produziu** (comando, teste, contagem). Sem instrumento, escreva
      "a verificar no `/test`".
- [ ] **`/review`**: toda afirmação do handoff que você **não consegue confirmar lendo o código** vira
      item de **"Verificar no `/test`"**, com o repro sugerido.
- [ ] **`/test`**: começa por essa lista. Afirmação herdada é **hipótese**: ou o QA mede, ou o critério
      fica 🔒 não verificado.

### Portas: derrube só o que você subiu

Vale para quem sobe processo (na prática, o `analista-qa`). Porta do projeto: **8081** (`pnpm start` e
`pnpm web`, Metro).

- [ ] **Checou a porta antes de subir**: `lsof -ti tcp:8081` (vazio = livre).
- [ ] **Porta ocupada → reutilizou e não derrubou.** Provavelmente é o seu Expo aberto para o iPhone.
- [ ] **Porta livre → subiu em background guardando o PID** e **matou esse PID no final**, confirmando
      que a porta voltou a sair vazia.
- [ ] **Teardown também quando dá errado.**
- [ ] ⛔ **Nunca `pkill -f node`, `pkill -f expo` ou `killall node`.** Mate por PID.

## 8. Formato do relatório

```
## Revisão — <escopo>

### 🔴 Bloqueante
- arquivo:linha — <problema> (regra: <qual>). Sugestão: <correção>

### 🟡 Atenção
- ...

### 🟢 Sugestão / nit
- ...

### ✅ OK
- <o que está conforme as convenções>

### 👁 Verificar no `/test`
- <afirmação do handoff que não dá para confirmar lendo o código> — repro sugerido: <como medir>
```

Se nada for bloqueante, diga claramente. **Não invente problemas**: só reporte o que conseguir confirmar
lendo o código.
