# Relatório do `/test`: "Você já faz isso?" por quest no plano (fatia 2 da engine-baseline-frequency)

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida).
Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua com as 3 renomeações de
spec de outra etapa. Critérios em [`criterios-aceite.md`](criterios-aceite.md).

Resultado: 15 critérios ✅, 0 ❌ e 3 🔒 (texto grande do iOS, VoiceOver e a sugestão vinda do Apple Health, que só
existe na F9). Duas observações de baixa severidade sobre o seletor (O1 e O2) e a medida da BCF-Q6.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 77 passed (77)`, `Tests 1622 passed (1622)` |
| `pnpm typecheck` (início) | saída 0 |
| `pnpm exec vitest run src/engine/__tests__/currentDaysCeiling.test.ts` | `Tests 200 passed (200)` |
| `pnpm exec biome check src/engine/__tests__/currentDaysCeiling.test.ts` | "Checked 1 file… No fixes applied." |
| `pnpm test` (fim) | `Test Files 78 passed (78)`, `Tests 1822 passed (1822)` |
| `pnpm typecheck` (fim) | saída 0 |
| `git diff --quiet -- src/engine/__tests__/planner.test.ts` | limpo: os testes da fatia 1 não foram tocados |

A diferença entre início e fim (1 arquivo, 200 testes) é o arquivo criado aqui. O handoff falava em 1619 testes; no
início desta etapa a suíte já tinha 1622, por testes que outras features do working tree acrescentaram. Nenhuma falha em
nenhuma rodada. Nenhum teste foi removido, desativado ou afrouxado.

### Teste criado

`src/engine/__tests__/currentDaysCeiling.test.ts` (novo, 200 casos), no motor, que é o nível mais barato:

- "o teto da pergunta é o mesmo teto que a montagem do plano usa": 192 casos (16 quests que perguntam × doses 1 a 4 ×
  três datas de início). Para cada resposta de 0 a 7, a frequência é `min(max(dose, resposta), teto)`; a opção mais
  alta oferecida sempre leva a quest ao teto; quando a pergunta some, responder 7 não muda nada. Fecha a lacuna aberta
  do `review.md` sobre a deriva entre `currentDaysQuestion` e `weekFrequency`.
- "responder uma quest só muda a frequência dela": 8 casos com meditar, diário e treino de força. Responder o diário
  com 0, 3, 5 ou 7 não muda a frequência das outras duas, e a quest que vem antes mantém os dias. São as garantias que
  valem nas duas opções da BCF-Q6, então o teste não precisa mudar se a decisão for outra.

Prova de que o primeiro bloco pega regressão: com o teto de `currentDaysQuestion` trocado à mão para
`Math.min(quest.frequency.target, available) - 1` em `src/engine/planner/edit.ts`, 162 dos 200 casos falharam. O
arquivo foi copiado antes para `.context/baseline-current-frequency/backup/edit.ts` e restaurado logo depois:
`cmp` sem diferença e MD5 `64e19c0f65d4e192cde9b683434a85f8` antes e depois.

Tela e componente (`CurrentDaysPicker`, `Chip`, `if-then.tsx`) não têm teste unitário na v1; foram medidos no
navegador.

## Verificar no `/test` (do `review.md`)

| Item | Veredito | O que foi medido |
|------|----------|------------------|
| Respostas para ter treino de força e meditar | Confirmado | Com a receita do `review.md` (C1 só "estressado"), o plano trouxe água, limite de redes, treino de força, caminhar e meditar |
| BCF-T1 a BCF-T10 | Confirmado | Ver os critérios. O BCF-T4 foi medido com o diário, porque o plano da receita não tinha quest de teto 7 que pergunta |
| Último chip "7" numa quest de teto 7 | Confirmado | Diário: chips 0 a 7, o último lê "7"; botão "Já faço isso: 7 dias por semana" / "Already doing it: 7 days a week" |
| Chip "0" com pelo menos 44 × 44 no SE | Confirmado | 44 × 44 a 375 × 667 em meditar, treino de força e diário, pt-BR e en |
| Botão do fim alcançável rolando | Confirmado | Rolando com a roda até o `scrollTop` máximo (745), o botão de meditar fica em y 646 a 690, acima do rodapé (y 775); um clique por coordenada abriu o seletor, sem ir para a `plan-review` |
| `aria-checked`, `role="radio"`, `role="radiogroup"` | Confirmado | Em todas as fileiras abertas, nos dois idiomas, só o chip marcado tem `aria-checked="true"` |
| Plural em pt-BR | Confirmado | "Já faço isso: ainda não" com 0; "Já faço isso: 1 dia por semana" com 1 |
| Escolher 0 em meditar | Confirmado | Botão "ainda não", meditar em 3×, e a `plan-review` mostra "Voltar ao plano sugerido" (o `review.md` chama de "Restaurar o plano sugerido"; o texto do app é o de `restore`) |
| BCF-Q6 | Medido | Ver abaixo |

### BCF-Q6, medido

Com A2 Mente e Saúde, nessa ordem, e o resto das respostas base, a semana 1 fica assim antes e depois de responder 7 no
diário:

| Quest | Antes | Depois de "diário = 7" |
|-------|-------|------------------------|
| Meditar | 3×: sexta, domingo, terça | igual |
| Diário | 3×: sábado, segunda, quarta | 7×: a semana inteira |
| Treino de força | 2×: domingo, quarta | 2×: sábado, terça |

O navegador e o motor deram o mesmo resultado. Só os dias da quest que vem depois mudam; frequências e quests
anteriores ficam iguais, como o plano previa (§4.2). Numa varredura pelo motor com 1.080 combinações de C1, S6, B1, S2,
A2 e S9, apareceram 126 casos com uma quest de teto 7 que pergunta, e em 63 deles responder 7 mudou os dias de alguma
quest seguinte. Com A2 Saúde e Mente, nessa ordem, o diário fica por último e nada muda. A decisão continua com o
usuário; a medida não mostra defeito, só o tamanho do efeito.

## Achados

Nenhum ❌.

### Observações (baixa)

- **O1. Toque repetido marca o plano como editado.** Abrir o seletor de meditar e tocar no "0", que já estava marcado,
  não muda o plano, mas a `plan-review` passa a mostrar "Voltar ao plano sugerido". Repro: plano sem resposta, abrir
  "Já faço isso" de meditar, tocar no chip marcado, "Revisar o plano". É o comportamento que o plano descreve (§5.2,
  "responder marca o plano como editado") e, pelo código, o mesmo da âncora. Hipótese, não testada: o Expo Go mostra o
  mesmo, porque é estado da sessão.
- **O2. O seletor do último card abre embaixo do rodapé.** Na última quest do plano, os chips aparecem abaixo da área
  visível e ficam atrás do rodapé "Revisar o plano" até a pessoa rolar mais. Repro: 390 × 844, rolar até o fim, tocar
  em "Já faço isso" de meditar; os chips ficam em y 786 em diante, e a área rolável termina em y 775. Rolando, eles
  aparecem e respondem ao toque. O seletor de âncora tem o mesmo padrão. Hipótese, não testada: no iPhone a pessoa
  rola naturalmente e o efeito é o mesmo; não bloqueia.

## Evidências

Screenshots em `docs/features/baseline-current-frequency/test/e2e/`, descartados pelo `.gitignore`. O que mostram:

- `01-if-then-suggested-ptbr-390.png`: plano sugerido, treino de força em 2× com "Já faço isso: 1 dia por semana".
- `02-strength-picker-open-ptbr-390.png`: pergunta aberta no treino, chips 0 a "4+", o "1" marcado.
- `03-meditate-picker-scrolled-ptbr-390.png`: tela rolada até o fim com o seletor de meditar aberto.
- `04-meditate-picker-ptbr-375.png`: chips de meditar a 375, em duas linhas.
- `05-strength-picker-en-375.png`: a mesma pergunta em inglês.
- `06-if-then-answered-en-375.png`: treino em 4× e meditar em 5× depois das respostas.
- `07-journey-week1-en-375.png`: "Your journey" com o seletor de data de início.
- `08-today-day1-en-375.png`: Hoje do Dia 1 com o treino de força.
- `09-journal-picker-cap7-ptbr-375.png` e `10-journal-picker-cap7-en-375.png`: diário com chips 0 a 7 em 5 + 3.
- `11-if-then-abstinence-en-375.png`: plano com "No alcohol" e nenhum botão "Already doing it".
- `12-if-then-suggested-en-390.png` e `13-meditate-picker-en-390.png`: caminho sem resposta em inglês; o 13 mostra O2.
- `14-invalid-answer-en-390.png`: tela de erro do `INVALID_PLAN_INPUT`.

Medições feitas pelo console: `aria-label` das fileiras de dias (frequência e dias por extenso), caixa e
`aria-checked` de cada chip, `elementFromPoint` no centro dos chips e do botão, `scrollTop` da área rolável, o
`plan_weeks` gravado no SQLite e a seleção do `useOnboardingSession`. A comparação com o motor de `HEAD` rodou num
`vitest` com configuração própria em `.context/`, lendo o rascunho de respostas e a leitura de saúde copiados da sessão.

## Roteiro manual no iPhone

Corresponde à BCF-P2 do `docs/PENDING.md` (e à BCF-P1, opcional). Não há fluxo Maestro em `e2e/*.yaml` para esta
feature.

1. Abrir no Expo Go a versão com esta feature. O programa em andamento abre como antes; nada muda nele.
2. Ajustes do iPhone → Acessibilidade → Tela e Tamanho do Texto → Texto Maior: ligar e levar ao máximo. Voltar ao app.
3. Ajustes do app → Refazer o questionário (sem confirmar no fim, se não quiser trocar o programa). Responder até o
   plano se–então.
4. Em uma quest com "Já faço isso", tocar no botão. Conferir que a pergunta e a explicação cabem no card, que os chips
   quebram em linhas sem cortar "6+" ou "7" e que cada chip ainda é fácil de tocar.
5. Voltar o texto ao tamanho normal.
6. Ligar o VoiceOver. Tocar no botão "Já faço isso": deve ler a quest e a resposta ("Meditar, Já faço isso: ainda não.
   Mudar a resposta"). Abrir e passar o dedo pelos chips: cada um deve ser anunciado como botão de opção, com o rótulo
   completo, e só o marcado como "selecionado". Escolher um e conferir que o botão passa a ler a resposta nova.
7. Desligar o VoiceOver. Se não for trocar de programa, sair do questionário sem confirmar.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | `if-then` sugerido nos dois; seletores de treino, meditar e diário nos dois; erro `INVALID_PLAN_INPUT` nos dois; resumo, contrato e Hoje em en |
| iPhone SE × padrão | Seletores a 390 e 375; quebra da fileira de meditar e do diário a 375; botão do fim a 390 |
| Primeiro uso × programa em andamento | Primeiro uso pelo questionário até a Hoje; depois, com o programa já criado, um rascunho novo levado ao `if-then` sem confirmar, para o diário e a abstinência |
| Com × sem dados de saúde | Só com o simulado `typical`; a sugestão do treino ignora o número simulado (BCF-T1). `noData` e `denied` dão a mesma sugestão pelo código e pelos testes do motor; não percorri no navegador |
| Navegador × Expo Go | Só navegador. Texto grande e VoiceOver no roteiro acima |

## Ambiente

- Porta 8091 livre no início (`lsof -nP -iTCP:8091 -sTCP:LISTEN` vazio; a 8081 também estava livre e não foi usada).
  Subi `CI=1 pnpm exec expo start --web --port 8091` e anotei os PIDs: 32835 (`pnpm exec`) e 32839 (`expo start`). No
  fim matei os dois pelo PID; `ps` não achou nenhum, e `lsof -nP -iTCP:8091 -sTCP:LISTEN` e
  `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram vazios. Nenhum `pkill` nem `killall`.
- Sessão `bcf` do `agent-browser`, com perfil em disco e o init script do relógio em
  `.context/baseline-current-frequency/qa/`. Fechada no fim (`session list`: "No active sessions") e apagada junto com
  os scripts de medição, a cópia do motor de `HEAD` e o backup.
- Troca de dia por `localStorage` e `reload`, troca de rota pelo `router` do expo-router; nenhuma navegação de documento
  inteiro com `open`. Um `back` no histórico caiu em `about:blank` e o `forward` voltou ao app sem `Invalid VFS state`.
- Idioma trocado pelo console com os mesmos passos do `useLanguagePreference` (setting, `i18n.changeLanguage` e a store),
  porque o `if-then` não tem a bandeira.

### Arquivos do app

Nenhum arquivo do app ficou alterado. A única mutação foi a do `edit.ts` para provar o teste novo, restaurada com `cmp`
e MD5 como descrito acima. MD5 no fim: `Chip.tsx` `cc503cf123b3c071cd72ec7b420ded36`, igual ao do início.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| Teto de `currentDaysQuestion` contra o de `weekFrequency` (herdada do `review.md`) | Fechada: `currentDaysCeiling.test.ts` |
| `Chip` e `CurrentDaysPicker` sem teste de componente (herdada) | Fechada no navegador; continua sem teste unitário, como toda tela na v1 |
| Fixtures `life-reset-run-1/2` (herdada) | Fora de escopo: não existem, e sem resposta o plano não muda (medido contra `HEAD`) |
| BCF-Q6 (deslocamento dos dias) | Medida; a decisão continua aberta, com a opção adotada (aceitar) |
| Cenários de saúde `noData` e `denied` no navegador | Aberta, risco baixo: cobertos pelos testes do motor da fatia 1 e desta |
| Texto grande, VoiceOver | Aberta, 🔒: BCF-P2 |
| Sugestão do treino pelo HealthKit | Aberta, 🔒: BCF-P3, na F9 |

## Estado alterado

- Arquivo novo no working tree: `src/engine/__tests__/currentDaysCeiling.test.ts`. Além dele, esta pasta `test/` e a
  linha `test` do `STATE.md`.
- Banco do navegador da sessão `bcf`, apagado com o perfil: um programa do questionário começando em 13/11/2026 com
  contrato de 14 dias, o treino em 4× e meditar em 5× na semana 1; uma entrada fictícia `streak_milestone` no livro
  (reteste da `art-milestones`); um rascunho de respostas reaproveitado para o diário e a abstinência; trocas de
  idioma. Nenhum dado de saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`. O teste novo precisa
entrar no plano de commits, no commit 1 (`feat(engine)`), junto dos outros testes do motor desta fatia.
