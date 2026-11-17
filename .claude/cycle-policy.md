# Política do `/cycle` — decisões permanentes

Lido pelo [`/cycle`](commands/cycle.md) **antes** de decidir qualquer ambiguidade. Serve para uma coisa:
**transformar pergunta em decisão automática**.

Quando o ciclo roda sozinho, ele decide pela escada `spec → PRODUCT-SPEC/padrão do repo → menor raio de
impacto`. Cada linha escrita aqui é uma pergunta que deixa de aparecer no relatório final.

> **Como usar.** Decisão que você já tomou duas vezes na mesma direção vira uma linha aqui. Decisão que
> muda por contexto **não** entra.
>
> **Precedência**: esta política vence a escada de decisão do `/cycle`, mas **perde** para uma instrução
> direta sua na conversa e para as regras de `.claude/rules/`.

## 1. Inegociáveis

- **Não commitar, não pushar, não abrir PR, não criar branch** no `/cycle`. Rodar o ciclo **não é**
  aprovação de commit.
- **Não editar o `PRODUCT-SPEC.md` nem o `KNOWLEDGE-BASE.md`.** Regra nova ou número novo vira pergunta
  no relatório, com o texto proposto.
- **Não editar migration já commitada.**
- **Não desativar nem afrouxar teste** para a suíte passar. Fixture de referência (`life-reset-run-1/2`)
  só muda quando a regra mudou de propósito e o plano diz por quê.
- **Não aprovar nem rejeitar spec.**
- **Não adicionar módulo nativo** fora da lista do `AGENTS.md` antes da F9.
- **Não tocar em checkout fora do workspace atual.** Confirme com `pwd`.

## 2. Produto e escopo

- **Respeitar o corte mínimo da spec.** O que está em "Fora do corte" fica fora.
- **Regra sem origem → opção conservadora e provisória.** Implementa a que muda menos o plano do usuário
  (ex.: menos quests, rampa mais lenta), marca a constante como provisória no `plan.md` e leva a pergunta
  ao relatório.
- **Nada copiado do app de referência**: arte, ícone, texto de tela, nome de marca.
- **Textos novos nos dois idiomas** na mesma rodada. pt-BR é o texto de referência; en é tradução fiel.

## 3. Implementação

- **Motor primeiro, com teste.** Nenhuma tela antes de a regra que ela mostra estar testada no motor.
- **Mock de saúde cobre o caso "sem dados"** em toda feature que lê saúde.
- **Dependência nova só com `npx expo install`** (versão compatível com o SDK).

## 3.1 Quem executa o produto

- Só o `analista-qa`, no Passo 5, uma passada: iPhone padrão + iPhone SE, pt-BR + en.
- O que só existe no iPhone vira roteiro manual e critério 🔒.

## 4. Medir antes de afirmar

- Afirmação de comportamento sem instrumento é "a verificar no `/test`", nunca "validado".
- Gate citado no relatório é gate **medido nesta rodada**.

## 5. Classificar honestamente

- ✅ verificado e correto · ❌ falha · 🔒 só dá para verificar no iPhone. 🔒 nunca vira ✅ no relatório.

## 6. Commits (o plano, não a execução)

- Um commit por camada, na ordem `engine` → `data` → `health` → `ui` → `app` → `i18n`; depois
  `docs(docs)`/`docs(specs)` se houver; `docs(features): <slug>` por último.
- **Confira o índice antes de commitar**: `git diff --cached --stat` vazio antes do primeiro commit.
- **Cada commit passa nos gates sozinho.** Quando a ordem por camada deixaria um commit vermelho, agrupe o mínimo
  que compila e passa: o i18n vem antes do app (as chaves do `t()` são tipadas), e os testes de `src/data` que
  quebram com a mudança do motor entram no commit do motor. O plano diz qual agrupamento escolheu e por quê.
- **Branch fora do regex não é renomeada no `/cycle`.** O `revisor-codigo` propõe o nome válido no plano de
  commits, ninguém renomeia, e a troca vai para o relatório final como decisão do usuário, antes do primeiro
  commit.

## 7. Higiene

- Pendência manual nova → `docs/PENDING.md`, na mesma rodada.
- Porta 8081 devolvida no fim, inclusive quando falha.
