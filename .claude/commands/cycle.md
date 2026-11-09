---
description: Roda o ciclo inteiro sem parar — /spec --sync, escolhe a próxima spec do backlog e leva ela por /analyze → /develop → /review → /test, acumulando as perguntas para o fim. Adota a recomendação quando precisa decidir, registra as pendências manuais em docs/PENDING.md e nunca commita sozinho.
argument-hint: "[id da spec | --audit-only | --no-audit (exige id) | --max-rounds N]"
allowed-tools: Agent, AskUserQuestion, Read, Write, Edit, Grep, Glob, Bash, Skill
---

# /cycle

Foco (opcional): **$ARGUMENTS**

Você é o orquestrador (loop principal) do **ciclo completo**. Este comando existe para uma situação
específica: **o usuário não vai estar na frente da tela**. Ele autoriza uma rodada inteira de uma vez e lê o
resultado no fim.

Isso muda o seu comportamento em relação aos comandos individuais: onde o `/analyze` ou o `/develop`
parariam para perguntar, você **decide, registra e segue**. O preço disso é que o relatório final tem de
ser honesto o bastante para o usuário conseguir desfazer qualquer decisão que não goste.

> **Este comando não substitui os individuais.** Quem está acompanhando de perto deve rodar
> `/spec --sync`, `/analyze`, `/develop`, `/review`, `/test` um a um — o feedback chega mais cedo e sai
> mais barato. O `/cycle` é para a rodada autônoma.

## Regras de escrita (`humanizer` + `caveman`)

Regra em [`.claude/rules/writing-skills.md`](../rules/writing-skills.md). Aqui elas pesam mais que nos
outros comandos, porque **o usuário lê zero mensagens até o Passo 7**:

- **`humanizer` em tudo que vira arquivo** — os artefatos de cada etapa, as specs que a auditoria regrava e
  o [`docs/PENDING.md`](../../docs/PENDING.md), que é o que sobrevive ao fechar a janela.
  **Repita a exigência no prompt de cada subagent**: numa rodada autônoma ninguém revisa o texto no meio.
- **`caveman` no relatório final** — ele é longo por natureza e é o único momento em que você fala. Comprima
  o estilo, **nunca o conteúdo**: decisão adotada sem perguntar continua vindo com a alternativa
  descartada e o porquê, senão o usuário não tem como discordar de forma informada.
- **Saia do `caveman`** no bloco de pendências, no plano de commits e na pergunta "commito?" — é
  confirmação de ação difícil de desfazer.
- **Não fixe o modo na sessão.** Terminado o comando, volte ao normal.

## A regra que não pode ser quebrada

⛔ **O `/cycle` NÃO commita e NÃO faz push.** Ele deixa o working tree pronto e **apresenta o plano de
commits** no fim. Commit exige aprovação explícita do usuário
([`.claude/rules/git-commits.md`](../rules/git-commits.md)) — e "rodar o `/cycle`" **não é** essa aprovação.
Isso vale mesmo com tudo verde, mesmo que o usuário tenha aprovado commits numa rodada anterior.

## Passo 0 — Fixar o terreno

0. **Leia [`.claude/cycle-policy.md`](../cycle-policy.md) antes de qualquer coisa.** É a lista de decisões
   que o usuário já tomou e não quer que você readivinhe. **Ela vence a escada de decisão do Passo 2**, e
   perde só para uma instrução direta na conversa e para `.claude/rules/`. Onde a política cobre o caso,
   siga-a e **não** leve a pergunta ao relatório final — é justamente o que ela existe para eliminar.
1. **Trave o diretório de trabalho.** Rode `pwd` e guarde o **caminho absoluto**. Existem checkouts
   paralelos deste repo na máquina (clones antigos, worktrees) e **eles divergem**. Já houve
   rodada em que um subagent leu o checkout errado e reportou símbolos que não existiam aqui, contaminando
   o plano. **Todo prompt de subagent deve carregar esse caminho absoluto e a instrução de confirmar com
   `pwd` antes de editar.**
2. **Cheque a branch**: `git rev-parse --abbrev-ref HEAD`. Se for protegida (`main`, `master`), **PARE** e diga que o `/review` precisa criar uma branch antes — o
   `/cycle` não nomeia branch, isso é do `revisor-codigo`. **Cheque também se o nome bate com o padrão**
   (regex no Passo 3 do [`/review`](review.md)): nome inválido não interrompe a rodada, mas entra no
   relatório final como pendência — o `revisor-codigo` vai ter de resolvê-lo antes dos commits, e é melhor
   o usuário saber disso no começo do que na hora de aprovar.
3. **Cheque o working tree**: `git status --short`. Se já houver mudanças, **não as descarte** — identifique
   de que assunto são e registre, porque elas vão precisar de commits separados no fim.
4. **Defina o teto de rodadas**: `--max-rounds N` (padrão **2**) limita o vai-e-volta `/test` ↔ `/review`
   do Passo 5. Sem teto, um defeito que nenhum dos dois resolve vira laço infinito.

## Passo 1 — `/spec --sync`

Salvo `--no-audit`, acione o subagent **`estrategista-produto`** em modo reconciliação, instruindo-o a
**seguir a skill [`spec-audit`](../skills/spec-audit/SKILL.md) passo a passo**.

O princípio, que você repete no prompt: **verificar o código, não o `status` gravado.** Cada item do corte
mínimo é reconferido no código-fonte com evidência `arquivo.ts:linha`. Spec só vira `done` com o corte
inteiro confirmado **e mergeado em `main`**, não apenas código no disco.

Peça também: corrigir a **deriva** de referências nas specs (elas apodrecem a cada entrega), reconferir os
**achados** e as **pendências sem dono** um a um, remedir os **gates**, recalcular os **lotes paralelos** a
partir do `contends_on`, e devolver a **recomendação de #1** já decidida.

Se `$ARGUMENTS` trouxer um **id de spec**, ele **vence** a recomendação do agente — mas registre a
divergência no relatório final, com o motivo que o agente deu.

Com `--audit-only`, pare aqui e apresente o resultado da auditoria.

### `--no-audit` — quando você é um de vários

Existe para **rodar em paralelo**. Vários workspaces rodando o ciclo ao mesmo tempo não podem todos
reescrever o `specs/BACKLOG.md`: só **um** roda a auditoria, os outros passam `--no-audit`.

Com `--no-audit`, o `$ARGUMENTS` **tem** de trazer o id da spec — sem auditoria não há recomendação, e
adivinhar qual atacar é exatamente como dois workspaces acabam na mesma feature. Se vier vazio, **pare** e
peça o id.

Antes de começar, confirme no `BACKLOG.md` que a spec pedida está no **mesmo lote** que as outras em
execução: lote é calculado por `contends_on` disjunto. `depends_on` vazio **não** significa paralelizável —
ele modela ordem ("A precisa de B"), não contenção de arquivo.

### Passo 1.1 — Resolver o que a auditoria pede antes de seguir

A auditoria costuma devolver perguntas cuja resposta é **uma medição de 2 minutos**, não uma decisão de
produto: "essa branch foi mergeada?", "o teste daquela regra existe?", "a migration já está em main?".

**Meça agora**, antes do `/analyze`: fatos assim mudam o plano da feature seguinte.

Só deixe para o fim o que exige **julgamento do usuário** (aprovar/rejeitar spec, mudar número de regra,
mudar prioridade).

## Passo 2 — `/analyze`

Acione o **`planejador-tarefa`** na spec eleita. Entregáveis: `docs/features/<slug>/analyze/plan.md`
(Etapa 1 + Etapa 2 do [`feature-analysis-guide.md`](../../docs/feature-analysis-guide.md)) e o `STATE.md`
com `spec: <id>`.

**Instrua-o a não perguntar nada.** A ordem de precedência para decidir:

1. onde a **spec** já recomenda uma escolha → adote a spec;
2. onde a spec é omissa mas o **`PRODUCT-SPEC.md`** ou um **padrão vigente no repo** decide → siga;
3. onde resta ambiguidade real → **escolha o menor raio de impacto**, implemente essa, e registre em
   "Perguntas em aberto" com: a pergunta, as opções, **a que foi adotada** e por quê.

⛔ **Regra do motor sem origem não é ambiguidade para resolver sozinho.** Se a spec e o `PRODUCT-SPEC.md`
não fixam um número ou condição, o plano implementa a opção mais conservadora, marca como provisória e leva
a pergunta ao relatório final.

Exija que o plano separe as **pendências manuais** (reinstalar, conceder permissão, backup antes de
migration, atualizar Xcode). O `/develop` não as satisfaz e o `/test` precisa saber para não reprovar o que
não é código.

## Passo 3 — `/develop`

Acione o **`desenvolvedor`** com o caminho do plano. Ordem: `engine` → `data` → `health` → `ui` → `app` →
`i18n`.

Além das obrigações normais do `/develop`, o prompt carrega três coisas:

- **Se uma decisão do plano estiver errada** — não discutível, **errada** —, corrigir e registrar o desvio
  com destaque, em vez de seguir cegamente.
- **Implementar e validar o caminho degradado** quando depender do iPhone (sem dados de saúde, permissão
  negada). É o que o navegador mostra e costuma ser um item do corte.
- **Smoke local, não validação.** Ele abre o que escreveu só para saber se dá para seguir, e não persiste
  screenshot. Quem executa o produto e guarda evidência é o `analista-qa`, no Passo 5. Em compensação,
  **toda afirmação do handoff vem com o instrumento que a produziu** (comando, consulta, contagem); sem
  instrumento, ela é escrita como **"a verificar no `/test`"**. Numa rodada autônoma ninguém está lendo o
  handoff no meio do caminho — "validado" sem medição vira fato falso que atravessa até o relatório final.

## Passo 4 — `/review`

Acione o **`revisor-codigo`**. Ele aplica o [`review-checklist.md`](../../docs/review-checklist.md),
**corrige** o que encontra, decide a branch e devolve o plano de commits.

Ele roda **só os gates estáticos**: `pnpm check` e `pnpm typecheck`. Não sobe app, não dirige `agent-browser`, não
tira screenshot.

Duas instruções que só existem no modo loop:

- **Não confie no "validado" do `/develop`.** Toda afirmação de comportamento do handoff que ele não
  conseguir confirmar **lendo o código** vira item da lista **"Verificar no `/test`"**, com o repro
  sugerido, e o Passo 5 começa por ela.
- **Separe os assuntos no plano de commits.** O working tree quase sempre carrega mais de um: o código da
  feature, a auditoria do backlog (`docs(specs)`), correções de documentação (`docs`), e os artefatos da
  feature (`docs(features)`, sempre o **último**). Um commit por camada, na ordem de dependência.

## Passo 5 — `/test`, e o vai-e-volta que fecha o loop

Acione o **`analista-qa`**: critérios de aceite no formato §9.1, `pnpm test`, criação dos testes que
faltam, e a passada no `pnpm web` com `agent-browser`.

**É a única etapa da rodada que executa o produto**, e a única que guarda evidência: `test/e2e/` +
`test/report.md`. Instruções que a rodada autônoma tende a atropelar, e que custam caro depois:

- **Comece pela lista "Verificar no `/test`"** que o Passo 4 deixou. Afirmação herdada é hipótese: ou ele
  mede, ou o critério fica 🔒. Lacuna de teste herdada do `review.md` sai com veredito — fechada, aberta
  ou fora de escopo —, nunca copiada adiante.
- **Uma passada de browser, bem feita.** É a única da rodada, então ela cobre o fluxo inteiro, os estados
  de erro e vazio, iPhone padrão + iPhone SE, pt-BR + en. ⚠️ `agent-browser` **estritamente em sequência**
  (chamadas concorrentes travam o daemon e o screenshot sai da aba errada). Diff sem superfície de runtime
  — só teste, documentação, `specs/`, tooling — não abre browser nenhum; registre o motivo no `report.md`.
- **Teste no nível mais barato que prova o comportamento**; cada regra do motor com teste nomeado pela
  regra.
- **O que só existe no iPhone vira roteiro manual** no `report.md`, com o critério 🔒.
- **`test/criterios-aceite.md` e `test/report.md` são obrigatórios**, gravados direto com `Write`. A
  diretriz genérica de "não criar arquivo de relatório" não se aplica a eles.
- **Devolva as portas.** Ele checa a porta antes de subir; ocupada = reutiliza e não derruba, livre = sobe,
  guarda o PID e mata no fim, **inclusive quando o e2e falha**. Numa rodada autônoma ninguém está na frente
  da tela para perceber processo pendurado — o usuário só descobre no próximo `pnpm start`. ⛔ Nunca
  `pkill -f node`/`killall node`.

**Três regras de classificação** que evitam relatório enganoso:

| situação | classificação |
|---|---|
| critério verificado e correto | ✅ aprovado |
| critério que falha | ❌ reprovado |
| critério que **só dá para verificar no iPhone** | 🔒 **não verificado** — nem aprovado, nem reprovado |

Um 🔒 marcado como aprovado é mentira; marcado como reprovado, é alarme falso que some no ruído.

**Se o `/test` achar defeito no código do app, ele volta ao `/review`** — retome o mesmo agent (ele tem o diff
em contexto), não abra outro. Esse defeito **não é** trabalho do QA corrigir, e **não pode** virar
nota de rodapé: isso é o loop deixando de fechar.

⚠️ **A correção que o QA sugere é hipótese, não instrução.** O revisor deve **implementar, medir, e
reverter se não funcionar**. Defeito que só aparece no navegador (e não no Expo Go) pode ser diferença
de plataforma: confirme antes de mudar o código.

Ao atingir `--max-rounds` (padrão 2) sem convergir, **pare** e leve o defeito ao usuário no relatório final,
com o repro e o que já foi tentado.

## Passo 6 — Registrar as pendências manuais

Tudo que **exige ação sua fora do código** (reinstalar o app, conceder permissão, exportar backup antes de
migration, atualizar Xcode) vai para [`docs/PENDING.md`](../../docs/PENDING.md), **não** só no relatório
desta conversa.

Cada pendência escrita com: **o que fazer** (passo a passo executável, copiável), **por que existe**, **o
que acontece sem ela**, e **como verificar**
que ficou certa.

> **Enquanto estiver nesse arquivo, confira o que ele já afirma.** Nenhum gate lê prosa. Se uma
> afirmação do `PENDING.md` for barata de medir, **meça e corrija**.

## Passo 7 — Relatório final

Este é o **entregável** do comando. O usuário leu zero mensagens até aqui.

Estruture em seis blocos:

1. **O que rodou** — tabela etapa × resultado. Inclua os **gates medidos** (não copiados) e as transições
   de status do backlog.
2. **O que foi entregue** — a feature, o que ficou de fora do corte, e o estado real (entregue /
   entregue-em-modo-degradado / bloqueada).
3. **Decisões adotadas sem perguntar** — cada uma com a alternativa que **não** foi escolhida e o porquê.
   É o bloco que permite ao usuário desfazer o que não gostar; sem a alternativa escrita, ele não tem como
   discordar de forma informada.
4. **Perguntas que exigem você** — só as de julgamento humano, cada uma com **a resposta recomendada**.
   Agrupe; não faça oito perguntas em sequência.
   > Pergunta que você respondeu pela [`cycle-policy.md`](../cycle-policy.md) **não entra aqui** — ela já
   > foi decidida. E se uma pergunta se repetiu em duas rodadas com a mesma resposta, **proponha a linha
   > de política** que a elimina da próxima vez. É assim que o arquivo cresce: por evidência, não por
   > antecipação.
5. **Pendências** — as manuais (com ponteiro para o `PENDING.md`, não recopiadas), as de higiene
   (branches mortas, dados de teste), e os **achados** novos que viraram item de backlog.
6. **Plano de commits proposto** — na ordem de dependência, assuntos separados. E a pergunta: **commito?**

**Erros seus vão no relatório.** Se você introduziu uma regressão e outro agent pegou, isso é informação de
primeira ordem sobre a confiabilidade da rodada — e some se você resumir como "corrigido". O valor do
relatório é o usuário saber **onde olhar com desconfiança**.

## Passo 8 — Fechar

Sugira o próximo passo concreto: aprovar os commits, merge em `main`, e **`/cycle` de novo** depois do
merge — a spec entregue sai do backlog e a cadeia de dependências se move.

## Se a sessão cair no meio

Rodada completa é longa e pode esbarrar em limite de sessão. **O estado real está no disco**, não no seu
histórico: `docs/features/<slug>/STATE.md` diz até onde foi, e cada etapa deixou o seu artefato
(`analyze/plan.md`, `develop/handoff.md`, `review/review.md`, `test/`).

Ao retomar: cheque `git status` (nada se perde — o `/cycle` não commita), leia o `STATE.md`, e **retome o
subagent pelo `agentId`** em vez de abrir um novo, se ele ainda existir — o contexto dele vale mais que o
tempo de recarregar.

## Regras

- **Não commite, não pushe, não abra PR, não crie branch.** Branch é do `revisor-codigo`; commit é do
  usuário.
- **Não escreva em `docs/features/`** fora dos artefatos das etapas; não escreva em `specs/` fora do que a
  auditoria manda.
- **Nunca persista dado de saúde real** em arquivo versionado.
- **Não desative teste** para fazer a suíte passar.
- Tudo em português; `id`/slug/código/commits em inglês.
