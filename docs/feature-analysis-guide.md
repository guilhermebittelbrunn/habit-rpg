# Guia de análise e entrega de tarefas

Roteiro de **tech lead** para analisar, planejar e revisar uma tarefa no habit-rpg. É o checklist que o
`planejador-tarefa` (`/analyze`) preenche e que o `analista-qa` (`/test`) usa para derivar critérios de
aceite.

> **Como usar**
>
> - Marque itens não aplicáveis como `N/A`. A maioria das tarefas usa uma fração do guia.
> - **Toda afirmação precisa de evidência**: no código (`arquivo.ts:linha`), no
>   [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md) (seção) ou no [`KNOWLEDGE-BASE.md`](KNOWLEDGE-BASE.md) (regra
>   numerada). Antes de propor estrutura nova, procure o helper ou padrão que já existe.
> - Enquanto não houver código, a referência é o [`AGENTS.md`](../AGENTS.md). Depois da F1, o motor e o
>   primeiro repositório viram o slice de referência (seção 0).
> - A saída de cada etapa é **Markdown estruturado**, salvo em `docs/features/<slug>/` (ver
>   [`TASK-PIPELINE.md`](TASK-PIPELINE.md)).

---

## 0. Onde olhar primeiro

| Camada | Caminho | Existe a partir de |
|--------|---------|--------------------|
| Tipos do domínio | `src/engine/types.ts` | F1 |
| Constantes do motor | `src/engine/constants.ts` | F1 |
| Questionário | `src/engine/questionnaire/` | F1 |
| Perfil e pilares | `src/engine/profile/` | F1 |
| Catálogo | `src/engine/catalog/quests.ts` | F1 |
| Montagem do plano | `src/engine/planner/` | F1 |
| Progressão | `src/engine/progression/` | F1 |
| XP e streaks | `src/engine/xp/` | F1 |
| Fixtures de referência | `src/engine/__tests__/fixtures/life-reset-run-{1,2}.ts` | F1 |
| Banco | `src/data/db.ts`, `adapter.ts`, `migrations/` | F0 |
| Repositório + mapper | `src/data/repositories/`, `src/data/mappers/` | F0/F1 |
| Saúde | `src/health/HealthProvider.ts`, `MockHealthProvider.ts` | F0 |
| Tokens e componentes | `src/ui/tokens.ts`, `src/ui/components/` | F0 |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `__tests__/parity.test.ts` | F0 |
| Telas | `app/(onboarding)/`, `app/(tabs)/` | F2/F3 |
| Referência visual | `docs/SCREENS.md`, `docs/design/` (protótipo, cenas, tokens) | protótipo |

Convenções por camada: [`AGENTS.md`](../AGENTS.md). Regras de produto: [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md).

---

## 1. Contexto da tarefa

- [ ] Resumo objetivo da feature em uma frase.
- [ ] Objetivos explícitos e o que **não** está no escopo.
- [ ] **Corte mínimo**: qual é a menor fatia que você consegue usar no iPhone no dia seguinte? O que fica
      para depois?
- [ ] Camadas impactadas: `engine` · `data` · `health` · `ui` · `app`/`features` · `i18n`.
- [ ] **Roda no Expo Go?** Se a tarefa precisa de módulo nativo fora da lista do `AGENTS.md`, ela é F9 ou
      exige justificativa e passa a depender de build de desenvolvimento.
- [ ] Depende de qual feature anterior (F0–F9)? Ela já está entregue (`docs/features/<slug>/STATE.md`)?
- [ ] Muda alguma **regra do motor** (número, condição, ordem)? Então o `PRODUCT-SPEC.md` muda junto.

### 1.1 Fontes, links e anexos

- [ ] A tarefa aponta para seção do `PRODUCT-SPEC.md`, regra do `KNOWLEDGE-BASE.md`, print das gravações
      do app de referência ou ilustração? **Leia tudo** antes de analisar.
- [ ] Prints do app de referência definem **quais informações aparecem e onde**, não o visual exato: o
      visual vem dos tokens. **Nunca** copie arte, ícone ou texto do app de referência.
- [ ] Tarefa com tela → leia o artboard em `docs/design/prototype/` pelo procedimento do
      `docs/design/README.md`. Ele define layout e hierarquia; a spec e o `PRODUCT-SPEC.md` vencem quando
      discordam.
- [ ] Referência não acessível → registre como **"referência não lida"** e peça. Nunca infira.
- [ ] Em épicos, leia o material do épico inteiro, não só da subtarefa.

---

## 2. Dados (SQLite)

### 2.1 Tabela e colunas

- [ ] Tabela nova ou existente? Nome no **plural** em `snake_case` (`quests_state`, `weekly_reviews`).
- [ ] Para cada coluna nova: nome (dê **≥2 opções** quando não for óbvio), tipo SQLite, default, `NULL`
      permitido? e justificativa.
- [ ] Datas como texto ISO (`YYYY-MM-DD` para dia de calendário, ISO completo para instante); booleanos
      como `INTEGER 0/1`; listas e objetos como `TEXT` JSON **só** quando nunca forem filtrados.
- [ ] Chave primária e chaves estrangeiras. `ON DELETE` definido.
- [ ] Índice necessário para a consulta principal (ex.: `completions(date, quest_id)`).

### 2.2 Migration

- [ ] Migration nova em `src/data/migrations/NNNN_<nome>.ts`. **Nunca** editar migration commitada.
- [ ] A migration transforma dado existente? Então: como reverter, e backup antes (vira item em
      [`PENDING.md`](PENDING.md): "exportar backup antes de instalar a versão X").
- [ ] Teste aplicando todas as migrations em sequência no adapter em memória.

### 2.3 Dados existentes

- [ ] O programa em andamento continua válido depois da mudança? Streak, XP e Dia N preservados?
- [ ] O formato do export (F7) muda? Então `schemaVersion` sobe e o import aceita a versão anterior.
- [ ] **Tarefa de "ajustar algo que já existe"**: mapeie cada campo exigido à sua origem real (já existe
      na tabela? precisa de coluna? vem do Health?). Nunca conclua "é só ajustar a tela" sem checar.

---

## 3. Contrato — tipos do motor

Os tipos em `src/engine/types.ts` são o contrato entre motor, dados e telas. Comece por eles.

- [ ] Tipos novos ou alterados (`Profile`, `Quest`, `WeekPlan`, `Completion`, `ReviewResult`…).
- [ ] Assinatura das funções públicas do motor (`buildPlan(input: PlannerInput): Plan`).
- [ ] Códigos de `EngineError` novos.
- [ ] A mudança **quebra** quem já usa o tipo? Liste os usos (`rg` pelo nome) e a ordem de atualização:
      engine → data → health → ui → app → i18n.

---

## 4. Motor (`src/engine`)

### 4.1 Regras

- [ ] Liste **cada regra** que a tarefa implementa ou altera, com a **origem**: seção do
      `PRODUCT-SPEC.md` ou regra numerada do `KNOWLEDGE-BASE.md` (ex.: "KB-6: falha isolada não zera
      streak").
- [ ] Cada número vira constante nomeada em `constants.ts` (nome proposto + valor + origem).
- [ ] Regra sem origem documentada? **Pare** e registre como decisão em aberto: ou entra no
      `PRODUCT-SPEC.md` primeiro, ou sai do escopo.

### 4.2 Pureza e determinismo

- [ ] Entradas e saídas de cada função. Nenhum `Date.now()`, `Math.random()`, I/O ou import de fora do
      motor.
- [ ] O tempo chega como `now` e os dias são `YYYY-MM-DD` locais. Viradas de dia, semana e fuso tratadas
      na borda.
- [ ] Empate e ordenação definidos (dois pilares com a mesma nota → qual vence?). Sem ordem implícita de
      objeto.

### 4.3 Catálogo

- [ ] Quest nova ou alterada? Use `/new-quest`: `id`, `pillar`, `attributes` (2), `goal` (união por
      `kind`), `frequency`, `scheduleRule?`, `anchorDefault`, `minimalVersion`, `substitute?`, `health?`,
      `filters`.
- [ ] Filtros de restrição física e equipamento conferidos.

### 4.4 Erros

- [ ] `EngineError` com `code` em `SCREAMING_SNAKE`. Liste os códigos novos.
- [ ] ⚠️ Todo código novo exige `errors.<CODE>` em pt-BR **e** en. Use `/i18n-sync`.

---

## 5. Telas (`app/` + `src/features`)

### 5.1 Rotas

- [ ] Onde a rota entra (`app/(onboarding)/…`, `app/(tabs)/…`, modal) e como se chega nela.
- [ ] A tela é fina: compõe componentes de `src/ui` e chama hooks de `src/features/<feature>`.

### 5.2 Dados na tela

- [ ] Um hook por caso de uso (`useTodayQuests`, `useCompleteQuest`). O hook chama repositório e motor.
- [ ] Escrita que toca mais de uma tabela roda em transação no repositório.
- [ ] Estado de sessão/preferência em Zustand; estado persistente vem do repositório.
- [ ] Atualização otimista? Se sim, como desfaz quando a gravação falha.

### 5.3 Componentes e estados

- [ ] Componentes de `src/ui` reaproveitados; componente novo reaproveitável vai para `src/ui/components`.
- [ ] Cores, fontes e espaçamentos só por tokens.
- [ ] Estados: carregando, vazio, erro (com `code` traduzido), conteúdo; toque repetido bloqueado durante
      gravação.
- [ ] Teclado, safe area e telas pequenas (iPhone SE) considerados.

### 5.4 i18n e acessibilidade

- [ ] **Zero string solta**: título, rótulo, `accessibilityLabel`, alerta, nome de quest, notificação.
- [ ] Chave nova em pt-BR **e** en, mesma estrutura. Use `/i18n-sync`.
- [ ] Variável do dicionário com nome descritivo, nunca `t`/`d` fora do hook do i18next.
- [ ] `accessibilityRole` e `accessibilityLabel` em todo `Pressable`; área de toque ≥ 44 pt.

---

## 6. Saúde, notificações e privacidade

- [ ] A tarefa lê ou escreve no Apple Health? Só via `HealthProvider`. Quais tipos de dado?
- [ ] O `MockHealthProvider` cobre o cenário novo (inclusive "sem dados" e "permissão negada")?
- [ ] Permissão negada ou dado ausente mantém o fluxo funcionando, com a quest manual?
- [ ] Notificações: o reagendamento acontece em toda mudança de plano? Respeita o limite de 3 semanas por
      hábito (KB) e o limite de 64 agendadas do iOS?
- [ ] Nenhum dado de saúde sai do aparelho (sem log remoto, sem rede). O export (F7) é iniciado só por
      você.

---

## 7. Testes (Vitest)

- [ ] **Motor**: cada regra listada em 4.1 tem pelo menos um teste nomeado pela regra. Os dois casos de
      referência continuam passando.
- [ ] **Dados**: repositório contra o adapter em memória; migrations em sequência; transação desfeita
      quando uma das escritas falha.
- [ ] **i18n**: paridade.
- [ ] Cenários: caminho feliz + limites (semana com 0% e 100%, Dia 1, Dia 66, virada de semana, quest
      graduada, programa reiniciado).
- [ ] Localização: `src/<camada>/__tests__/<assunto>.test.ts`.
- [ ] Telas não têm teste unitário na v1: viram passada do `/test` (seção 8) ou roteiro manual no
      iPhone.
- [ ] Use a skill `/write-tests`. Comando: `pnpm test`.

---

## 8. O que o `/test` vai ter de percorrer

Regra de ouro 10: tela não está pronta sem ser percorrida com `agent-browser` no `pnpm web`, **uma vez**,
no `/test`. Aqui o plano **encomenda** a passada; quem executa é o `analista-qa`.

- [ ] Fluxos a percorrer, nomeados (qual tela, qual ação, qual resultado esperado).
- [ ] Estados que precisam existir e **como produzir cada um** (fixture de respostas, `now` simulado,
      provider de saúde configurado, banco semeado).
- [ ] Combinações arriscadas: viewport de iPhone (390 × 844) e iPhone SE (375 × 667), pt-BR e en.
- [ ] O que **só existe no iPhone** (HealthKit real, notificação disparando, haptics, widget): marcado
      para virar 🔒 / roteiro manual, em vez de reprovar.

---

## 9. Critérios de aceite

Monte um quadro com casos explícitos, cobrindo:

- [ ] Regras do motor: entrada → saída esperada, com os números exatos.
- [ ] Limites de tempo: Dia 1, Dia 66, virada de semana, fuso, programa reiniciado.
- [ ] Limites de valor: 0, máximo, quest graduada, catálogo filtrado vazio, sem dados de saúde.
- [ ] Toque repetido, voltar no meio do fluxo, fechar o app no meio de uma gravação.
- [ ] Comportamento **anterior × posterior** à mudança (programa em andamento preservado).
- [ ] Erros esperados com o `code` exato e a mensagem nos 2 idiomas.
- [ ] Telas pequenas e grandes.

### 9.1 Formato obrigatório de entrega

Sempre que a IA gerar os critérios de aceite, o output **deve** estar neste formato:

```markdown
# Critérios de Aceite (Checklist)

- [ ] **Título do Critério**
  Descrição detalhada do comportamento esperado (pelo menos 2 frases). Inclua a regra do motor e sua
  origem, estados especiais, `code` de erro esperado e fluxos alternativos.

- [ ] **...**
```

Regras adicionais:
- A lista contém *todos* os critérios relevantes levantados na análise, sem limite máximo.
- Cada critério tem um parágrafo explicativo abaixo do título, com ênfase em limites, estados vazios,
  erros esperados, toques repetidos e viradas de dia/semana.
- Casos específicos (lista vazia, permissão negada, arredondamento de porcentagem) são detalhados
  explicitamente no texto do critério.

---

## 10. Blueprint técnico (Etapa 2)

Depois da análise, produza exemplos concretos para aprovação **antes** de implementar:

- [ ] **Contrato**: os tipos escritos e as assinaturas públicas do motor.
- [ ] **Regras**: tabela regra → origem → constante → teste.
- [ ] **Persistência**: SQL da migration, métodos do repositório e o que o mapper converte.
- [ ] **Telas**: árvore de arquivos (rota, hooks em `src/features`, componentes novos) e os estados de
      cada tela.
- [ ] **i18n**: a árvore de chaves novas (mesma estrutura nos 2 idiomas) + `errors.<CODE>`.
- [ ] **Adaptação de código existente**: arquivos afetados, pseudo-diffs, pontos de atenção.
- [ ] **Ordem de implementação/commit**: engine → data → health → ui → app → i18n.
- [ ] **Pendências manuais** que a entrega cria (reinstalar, permissão, backup) → `PENDING.md`.

> **Objetivo:** um mini blueprint validado antes de codar, para reduzir retrabalho.

---

## 11. Revisão pós-implementação (Etapa 3)

Compare o entregue com a análise e o blueprint. O checklist operacional de revisão é
[`review-checklist.md`](review-checklist.md).

- [ ] Cada item do blueprint foi entregue? Divergências registradas e justificadas?
- [ ] Cada critério de aceite verificado (teste, passada no navegador ou roteiro manual), com evidência.
- [ ] `pnpm gates` limpo.
- [ ] Fluxo percorrido no `/test` (iPhone e iPhone SE, pt-BR e en), com o observado **em texto** no
      `report.md`.
- [ ] Melhorias detectadas documentadas, mesmo fora de escopo.

---

## 12. Pós-entrega

- [ ] Precisa de build novo no iPhone, ou o Expo Go pega a mudança sozinho?
- [ ] Migration que mexe em dado existente: backup exportado antes de abrir a versão nova?
- [ ] Permissão nova do iOS (Saúde, notificações) a conceder no aparelho?
- [ ] Plano de rollback: reverter o commit basta? Há dado gravado que fica órfão?
- [ ] Itens acima registrados em [`PENDING.md`](PENDING.md).
