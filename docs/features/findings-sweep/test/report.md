# Relatório de teste: findings-sweep

Branch: `guilhermebittelbrunn/cycle-command-v4` (fora do regex; ninguém renomeia nesta rodada, ver `review.md`).
Nada commitado. Escopo isolado com `.context/feature-diff.sh 04-findings-sweep`: a guarda `router.canDismiss()` em
`app/(onboarding)/journey-summary.tsx`, a chave `shadows.how.junk_food` nos dois dicionários e
`src/features/shadows/__tests__/shadowText.test.ts`. A `wake-anchor` e a `closed-days`, no mesmo working tree, não
foram tocadas.

Resultado: 9 critérios, 8 ✅, 0 ❌, 1 🔒 (fonte nativa no iPhone). Nenhum defeito no código. O controle negativo do
item 1 reproduziu o aviso `POP_TO_TOP` sem a guarda e o aviso sumiu com ela.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` | 97 arquivos, 2333 testes passando |
| `pnpm typecheck` | exit 0 |
| `pnpm check` | exit 0, 506 arquivos, nenhuma correção |
| `pnpm exec vitest run src/features/shadows/__tests__/shadowText.test.ts src/i18n` | 14 arquivos, 79 testes passando |
| `pnpm exec vitest run src/features/shadows/__tests__/shadowText.test.ts` com as frases antigas nos dicionários | 2 failed, 2 passed (4) |
| o mesmo, com os dicionários restaurados | 4 passed (4) |

As mutações foram feitas nos próprios arquivos, a partir de cópias em `/tmp/fs-qa/orig`. Depois de cada uma, o
arquivo voltou da cópia e `shasum -c` conferiu `pt-BR.ts`, `en.ts` e `journey-summary.tsx` com os originais. No fim
da rodada os três conferem.

Nenhum teste criado. A guarda da tela não tem teste unitário (telas ficam sem unitário na v1) e a frase já está
coberta pelo `shadowText.test.ts`, que cai com o texto antigo.

## Critérios

| Critério | Status | Meio |
|----------|--------|------|
| FS-C1. Guarda antes do `dismissAll` | ✅ | leitura + navegador (bundle servido) |
| FS-C2. Pilha de um item sem aviso | ✅ | navegador, com controle negativo |
| FS-C3. Caminho normal até o contrato | ✅ | navegador |
| FS-C4. Frase em pt-BR com o nome da quest | ✅ | unit + navegador |
| FS-C5. Frase em en | ✅ | unit + navegador |
| FS-C6. Outras frases sem mudança | ✅ | diff + navegador |
| FS-C7. Teste preso ao nome; gates | ✅ | unit, com controle negativo |
| FS-C8. Sem corte no iPhone SE | ✅ | navegador |
| FS-C9. Fonte nativa no iPhone | 🔒 | manual no iPhone |

Detalhe de cada um em `criterios-aceite.md`.

## Verificar no `/test` (itens do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | Pilha de um item no resumo da jornada | Confirmado. Com a guarda, `/journey-summary` aberto por URL (en 390) e recarregado (pt-BR 375) foi para `/contract` com o console vazio. Sem a guarda, o mesmo caminho em en 390 mostrou `[error] The action 'POP_TO_TOP' was not handled by any navigator.` e também abriu `/contract`. Não precisei do voltar e avançar do navegador: o reload já monta a pilha de um item |
| 2 | Caminho normal | Confirmado em en 390: questionário completo, "Your if–then plan", "Review your plan", "Your journey" e "Start today" levaram a `/contract`, console vazio, um programa gravado |
| 3 | Frase da sombra | Confirmado. pt-BR e en, 390 e 375, frase inteira e nome igual ao título da tela. "Sem álcool" / "No alcohol" com a frase de antes |
| 4 | Suíte | Confirmado. 2333 testes, paridade de i18n incluída, e o `shadowText.test.ts` cai com o texto antigo (2 failed) |

## Controle negativo do item 1

1. Guardei `journey-summary.tsx` em `/tmp/fs-qa/orig` e anotei o `shasum`.
2. Troquei a linha 42 por `router.dismissAll();`.
3. Com `CI=1`, o Metro não observa arquivos ("reloads are disabled"), então a edição só entrou depois de reiniciar o
   meu Metro. Conferi no registro de módulos da página que a fábrica de `journey-summary.tsx` não tinha mais
   `canDismiss`.
4. Rascunho restaurado, sem programa, `/journey-summary` recarregado, "Start today": `/contract` e o aviso
   `POP_TO_TOP` no console.
5. Arquivo de volta da cópia (`shasum -c` OK), Metro reiniciado e a fábrica conferida de novo com a guarda. A
   passada de pt-BR 375 (critério FS-C2) rodou depois disso.

A primeira passada com a guarda (en 390) rodou antes da edição, no bundle original.

## Evidências (navegador)

O idioma do navegador abriu o app em en. Respondi o questionário com valores fictícios: área Saúde, emagrecer como
objetivo, vícios junk food e álcool, sem exercício, sem equipamento, caminhada na rua, sem altura e sem peso, todos
os dias da semana, momentos acordar, almoço e jantar. Nenhum dado de saúde: a tela de ponto de partida diz que a
leitura chega na versão nativa.

O questionário montou um plano com Drink water, Social media limit, Walk after a meal e Sit-ups, sem a
`balanced_meal`. Para o item 3, montei uma semente na própria página: as mesmas respostas, `composePlan` com
`balanced_meal`, `no_alcohol` e `water`, `OnboardingRepository.complete`, contrato de 7 dias e as três quests nos sete
dias da semana (para "Sem álcool" estar no plano de hoje).

| Fluxo | Tamanho e idioma | Observado |
|-------|------------------|-----------|
| Caminho normal | 390 en | `/contract` "Your commitment"; console vazio; `programs` com uma linha, início 2026-11-17 |
| Pilha de um item, com a guarda | 390 en | `/contract`; console e erros vazios |
| Pilha de um item, sem a guarda | 390 en | `/contract`; `[error] The action 'POP_TO_TOP' was not handled by any navigator.` |
| Pilha de um item, com a guarda | 375 pt-BR | "Sua jornada" → "Começar hoje" → "Seu compromisso"; console vazio |
| Sombra da junk food | 375 pt-BR | "SOMBRA DA JUNK FOOD", "Forte", "Mais 7 seguidas para enfraquecê-la", "A refeição com proteína e vegetais toma o lugar da junk food: cada dia cumprido enfraquece a sombra." em 5 linhas |
| Sombra da junk food | 390 pt-BR | mesma frase em 4 linhas |
| Sombra do álcool | 390 pt-BR | "SOMBRA DO ÁLCOOL", "Cada dia agendado sem beber a enfraquece." |
| Sombra da junk food | 390 en | "A meal with protein and vegetables takes the place of junk food: every day you do it weakens the shadow." em 4 linhas; título "Meal with protein and vegetables" |
| Sombra da junk food | 375 en | mesma frase em 4 linhas, "JUNK FOOD SHADOW", "Strong", "7 more in a row to weaken it" |
| Sombra do álcool | 375 en | "ALCOHOL SHADOW", "Every scheduled day without drinking weakens it." |

As medidas de corte saem do elemento do texto: sem `line-clamp`, `scrollHeight` igual ao `clientHeight` e borda
direita dentro da tela (327 de 375, 342 de 390).

Screenshots em `docs/features/findings-sweep/test/e2e/` (`01` a `08`), descartados pelo `.gitignore`.

### Contra o protótipo

O plano não cita artboard: o item 1 não muda layout e o card da sombra não tem artboard (VS-D10 da `vice-shadows`).
Com a frase maior, o card em pt-BR 375 ganha uma linha e empurra "ÚLTIMOS 7 DIAS" para baixo, sem sobreposição.

## Roteiro manual no iPhone

1. No Expo Go, com um programa que tenha a quest "Refeição com proteína e vegetais" (junk food marcada no
   questionário), abrir a quest pela Hoje e rolar até "SOMBRA DA JUNK FOOD".
2. Conferir que a frase "A refeição com proteína e vegetais toma o lugar da junk food: cada dia cumprido enfraquece a
   sombra." aparece inteira, sem reticências, ao lado da arte.
3. Trocar para English nos Ajustes, voltar à quest e conferir "A meal with protein and vegetables takes the place of
   junk food: every day you do it weakens the shadow." inteira.

O item 1 não tem roteiro no iPhone: o aviso é só de desenvolvimento e o aparelho não tem reload de página. Não há
fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | resumo da jornada nos dois; frase da sombra nos dois, junk food e álcool |
| iPhone SE × padrão | resumo em 390 (en) e 375 (pt-BR); frase em 390 e 375 nos dois idiomas |
| Primeiro uso × programa em andamento | item 1 é só primeiro uso; item 2 num programa no Dia 1 |
| Com × sem dados de saúde | só sem dados (web); a mudança não lê saúde |
| Navegador × Expo Go | navegador; o iPhone fica com o roteiro acima |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` três vezes, sempre o meu processo
  (original, sem a guarda, restaurado), cada um derrubado pelo PID antes do próximo.
- No fim: sessão `fs` do `agent-browser` fechada, Metro derrubado pelo PID e `lsof -ti tcp:8081` vazio.
- Nenhum arquivo solto na raiz. A pasta `.expo` já existia antes.
- Durante a rodada apareceu `docs/features/companion/` no working tree, de outra etapa do ciclo. Não mexi nela.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| A guarda do `journey-summary.tsx` não tem teste unitário | fora de escopo (telas sem unitário na v1); coberta pelo navegador, com controle negativo |
| A frase da sombra está presa ao nome da quest | fechada: o `shadowText.test.ts` cai com a frase antiga nos dois idiomas |
| Título do teste do motor ainda diz "refeição equilibrada" (A1 do plano, `viceShadow.test.ts:97`) | aberta, fora de escopo por decisão do plano; não aparece na UI |

## Observações

- **O1. Instrumento.** Com `CI=1`, o Metro não recarrega arquivo editado. Para medir uma mutação de tela no
  navegador, é preciso reiniciar o Metro e conferir a fábrica do módulo na página.
- **O2. Fora do diff.** Depois de apagar o programa pela página e abrir a URL de novo, o app mostrou "Couldn't open
  the app data." uma vez; recarregar resolveu. É o mesmo caso do O1 da `closed-days`.
- **O3. Instrumento.** O `click` do `agent-browser` na linha da quest na Hoje e no "Swap" da revisão do plano não
  abriu a tela nem a folha. Abri a quest pela URL `/quest/balanced_meal`. Não é defeito do app; a `closed-days`
  registrou o mesmo problema com toques e animações.

## Estado alterado

O banco do navegador da sessão `fs` ficou com a semente: respostas fictícias, programa no Dia 1 com
`balanced_meal`, `no_alcohol` e `water`, idioma en. Nenhum dado de saúde real. Os scripts da rodada ficaram em
`/tmp/fs-qa`.
