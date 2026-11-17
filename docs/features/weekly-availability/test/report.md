# Relatório de testes: dias da semana disponíveis para os hábitos

Branch: `guilhermebittelbrunn/cycle-command-v3` (não protegida). Rodada autônoma do `/cycle`: nada foi commitado e
nenhuma branch foi criada. O working tree também traz a `health-no-simulated-data` e a `exercise-baseline`, já
testadas. Critérios com status em [`criterios-aceite.md`](criterios-aceite.md).

O `/review` desta feature ainda está `in-progress` no `STATE.md`, à espera da aprovação dos commits pelo usuário.
Esta etapa não muda aquele status.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 84 arquivos, 2002 passed |
| `pnpm test` (depois) | 84 arquivos, 2004 passed, 0 failed, nenhum pulado |
| `pnpm exec vitest run -t "WA-R"` | 44 passed (42 do `/develop` e 2 novos) |
| `pnpm exec vitest run src/data/__tests__/BackupRepository.test.ts` | 34 passed |
| `pnpm typecheck` | `tsc --noEmit`, saída 0 |
| `pnpm check` | 469 arquivos, nenhum erro, nenhuma correção |

### Testes criados

| Arquivo | Teste | Por quê |
|---------|-------|---------|
| `src/data/__tests__/BackupRepository.test.ts` | "WA-R9: backup da versão 4 com S12 seg, qua e sex volta com os mesmos dias, sem virar os 7" | fecha a lacuna do review: o backup restaurado devolve `S12 = ["fri", "mon", "wed"]` e o sinal `[1, 3, 5]`. Se o upgrade preenchesse a S12 de uma linha da versão 4, o teste veria os sete dias |
| `src/data/__tests__/BackupRepository.test.ts` | "WA-R13: backup da versão 4 com S12 vazia importa, mas a resposta não vira sinal" | prova que o backup só valida o JSON e que a S12 vazia para em `deriveSignals` com `INVALID_ANSWERS` |

Os dois usam `answersBuilder` do motor, como o `ReviewRepository.test.ts` já faz. Para o plano de commits do `/review`:
o arquivo entra no commit 3 (`test(data)`), ao lado do `AnswersRepository.test.ts`.

## Verificar no `/test` (itens do `review.md`)

| Item | Veredito |
|------|----------|
| WA-T1 a WA-T3: S12 depois da S5, três atalhos e sete dias; "Continuar" desabilitado sem dia; atalho destacado só com seleção exata; S7 com texto novo nos dois idiomas | confirmado (pt-BR 390 × 844, en 375 × 667) |
| WA-T4: seg, qua e sex com Dia 1 numa segunda; prática só nesses dias, água e redes nos sete | confirmado (pt-BR 390 × 844): Flexões seg e qua, Abdominais qua e sex, Ler seg e sex |
| WA-T4: "você já faz isso?" em abdominais com máximo "2 ou mais" | confirmado (en 375 × 667): opções 0, 1 e "2+", dica "up to 2× a week", botão "Already doing it: 2 days or more" |
| WA-T5: dias úteis sem fim de semana no se-então e no resumo da jornada | confirmado (en 375 × 667), também com Dia 1 num sábado |
| WA-T6: só sábado monta o plano sem erro, práticas em 1× | confirmado (pt-BR 375 × 667) |
| WA-T7: rótulo "Marcar …"/"Select …", `aria-selected` nos chips, dias como `checkbox` | confirmado no DOM; anúncio do VoiceOver 🔒 |
| Fileira em 375 pt nos dois idiomas sem corte | confirmado: quebra para a segunda linha, nenhum texto cortado |
| `focus_block` com Carreira e só sábado e domingo | confirmado: Bloco de foco 1× no sábado. O review diz "aparece nesses dois dias"; a lista de dias possíveis é sábado e domingo, mas a semana 1 começa em `2 − 1 = 1`, então aparece só num deles. É o que a regra WA-R6 pede |

## Evidências

### Sessão 1: pt-BR, 390 × 844, seg, qua e sex

Respostas: A1 "Vai bem, mas quero evoluir"; A2 Saúde e forma física e Estudo; B1 ganhar força; B3 "Não encontro tempo na
rotina"; B4 Nenhuma delas; B5 Nenhum; F1 ler mais e aprender algo novo; V1 Nenhum deles; B2 "2 ou 3 dias por semana";
S1 "Durmo bem"; S2 "Agora não"; S4 "Como bem"; S5 "Todo dia é parecido"; S12 "Seg, qua e sex"; S6 "Dou conta do
básico"; S7 nota 7; S8 "Pode puxar, eu aguento"; S9 "Uma hora ou mais"; S10 "De manhã"; S11 Acordar, Café da manhã,
Almoço, Jantar, Deitar.

- S12 com "14 de 20". Atalhos: "Dias úteis" marcou Segunda a Sexta; "Seg, qua e sex" trocou para Segunda, Quarta e
  Sexta; "Todos" marcou os sete. Tocar "Todos" de novo não mudou nada. Desmarcar Domingo apagou o destaque. Com os sete
  desmarcados, "Continuar" ficou desabilitado e não saiu da tela.
- Com "Seg, qua e sex": "Continuar" foi para "Qual frase te descreve?"; "Voltar" trouxe a S12 com os três dias e o
  atalho destacado. A S7 veio como "16 de 20" com o texto novo.
- Plano se-então (Dia 1 hoje, terça): Beber água e Limite de redes sociais 7×; Flexões 2× quarta e sexta; Abdominais 2×
  sexta e segunda; Ler 2× quarta e segunda. Nenhum botão "Já faço isso", porque as três já começam no teto de 2.
- Resumo da jornada com "Começar em segunda-feira, 23 de novembro de 2026": Flexões segunda e quarta; Abdominais quarta
  e sexta; Ler segunda e sexta; água e redes de segunda a domingo.
- Voltando para "Começar hoje", assinatura e "Agora não": Hoje com "Dia 1 / 66", "A fazer (2)": Beber água e Limite de
  redes sociais. Na terça não há prática.

### Sessão 2: en, 375 × 667, seg, qua e sex, depois dias úteis

Respostas: A1 "It's going well, but I want to grow"; A2 Health and fitness; B1 gain strength; B3 "I can't find time in
my routine"; B4 None of these; B5 None; V1 None of these; B2 "1 day a week"; S1 "I sleep well and start the day with
energy"; S2 "Not now"; S4 "Most of my meals are healthy"; S5 "Every day is about the same"; S12 "Mon, Wed and Fri"; S6
"I handle the basics, but I need structure"; S7 5; S8 "Go easy on me"; S9 30 min; S10 morning; S11 Waking up,
Breakfast, Lunch, Dinner.

- S12 com "13 of 19". Chips medidos: "Weekdays" 107 × 44 e "Mon, Wed and Fri" 159 × 44 na primeira linha, "Every
  day" 104 × 44 na segunda, nenhum texto cortado.
- S7: "How confident are you that you'll follow the plan on the days you picked?"
- Plano: Drink water e Social media limit 7×; Push-ups 2× Wednesday e Friday; Sit-ups 1× Friday, "Already doing it: 1
  day a week". A pergunta mostrou "Week 1 starts from what you already do, up to 2× a week." com 0, 1 e 2+. Com "2+",
  Sit-ups 2× Friday e Monday, "Already doing it: 2 days or more".
- Voltei pelo histórico até a S12 (a seleção estava lá) e troquei para "Weekdays". Plano: Push-ups 2× Tuesday e
  Thursday, "Already doing it: 1 day a week"; Sit-ups 1× Wednesday. A pergunta de Push-ups foi até "4 days a week or
  more"; escolhida, Push-ups 4× Tuesday a Friday.
- Resumo da jornada com Dia 1 no sábado, 21 de novembro: Push-ups 4× Monday a Thursday; Sit-ups 1× Tuesday. Com
  "Start today", a Hoje mostrou "To do (3)": água, redes e Push-ups "4× a week".

### Sessão 2, continuação: pt-BR, 375 × 667, só sábado e depois sábado e domingo

Ajustes → idioma pt-BR → "Refazer o questionário" → "Refazer". Respostas: A1 "Vai bem"; A2 Carreira e produtividade; F1
concentrar e ler mais; V1 Nenhum; B2 "2 ou 3 dias"; S1 "Durmo bem"; S2 "Agora não"; S4 "Como bem"; S5 "Todo dia é
parecido"; S12 Sábado; S6 "Dou conta do básico"; S7 6; S8 "Quero subir aos poucos"; S9 uma hora; S10 manhã; S11 Acordar,
Café da manhã, Chegar ao trabalho, Almoço, Deitar.

- A S12 do questionário refeito abriu sem nenhum dia marcado. Chips em 375 pt: "Dias úteis" 103 pt e "Seg, qua e sex"
  138 pt na primeira linha, "Todos" na segunda.
- Só sábado: Bloco de foco (Pomodoro) 1× sábado; Ler 1× sábado; água e redes 7×. Nenhuma mensagem de erro.
- Sábado e domingo: Bloco de foco 1× sábado; Ler 1× domingo. Plano confirmado até a Hoje: terça "A fazer (2)"; sexta,
  20, "A fazer (2)"; sábado, 21, "A fazer (3)" com Bloco de foco "1× por semana"; domingo, 22, com Ler.

### Sessão 2, final: en, 390 × 844, só Estudo, seg, qua e sex

Ajustes → English → "Retake the questionnaire". A2 Study, F1 "I want to learn something new", B2 "None, I don't exercise
yet", S12 "Mon, Wed and Fri".

- Em 390 pt os chips em inglês quebram igual ao 375 ("Every day" na segunda linha), sem corte. Em pt-BR 390 os três
  cabem numa linha.
- Plano: Walk after a meal 2× Tuesday e Friday, "Already doing it: not yet"; Study or practice something new 2× Friday
  e Monday. A caminhada tem alvo 7 e fica fora da S12, como pede a decisão WA-Q3.

### Estados

- Vazio: a S12 sem dia marcado, com "Continuar" desabilitado.
- Erro: ao abrir `http://localhost:8081/settings` logo depois de navegar dentro do app, a tela mostrou "Couldn't open
  the app data." com "Try again"; carregar a raiz e esperar alguns segundos resolveu. É o estado genérico de erro de
  leitura do banco, com texto traduzido. Não depende desta feature (ver observações).
- O erro do motor desta feature (`INVALID_PLAN_INPUT` com `availableWeekdays`) não é alcançável pela tela e fica no unit.

### Screenshots

Em `test/e2e/`, descartados pelo `.gitignore`: `01` (S12 vazia, pt-BR 390), `02` (S12 com seg, qua e sex), `03` (plano
seg, qua e sex), `04` (jornada com Dia 1 numa segunda), `05` (Hoje na terça), `06` (S12 vazia, en 375), `07` (S12 seg,
qua e sex, en 375), `08` (pergunta "already doing it" de Sit-ups), `09` (jornada com dias úteis e Dia 1 no sábado), `10`
(Today com dias úteis), `11` (S12 do questionário refeito, pt-BR 375), `12` (plano só sábado), `13` (plano sábado e
domingo), `14` (S12 vazia, en 390).

## Contra o protótipo

A fileira de atalhos não tem artboard (`docs/SCREENS.md` registra a S12 como variação sem artboard). Comparei com o
`Question.dc.html`: título, dica, lista de opções e rodapé seguem o mesmo arranjo da pergunta de múltipla escolha. Os
chips usam o `Chip` existente, com o destaque laranja do selecionado igual ao dos dias marcados. Não achei divergência
de layout, hierarquia ou estado.

## Defeitos

Nenhum na feature.

## Observações fora de escopo

- **O1, toque do harness em itens sob o rodapé fixo.** Em 375 × 667, `agent-browser click` num item da lista que fica
  atrás do rodapé (por exemplo "None of these" em Limitações físicas) cai no rodapé e não marca o item. Rolar antes
  resolve. É limitação da automação; no toque real o item precisa estar visível de qualquer jeito. O mesmo vale para os
  rádios de "Quando começar", que só responderam ao clique por JavaScript.
- **O2, "Couldn't open the app data" ao recarregar rápido.** Abrir uma URL nova logo depois de outra carga da mesma
  aba mostrou o erro de leitura do banco; uma nova carga alguns segundos depois abriu normalmente. Parece o arquivo do
  OPFS ainda preso pela página anterior. Só existe no navegador e não depende desta feature.
- **O3, bloco de foco no sábado.** Com sábado e domingo, o texto fica "Ao chegar ao trabalho, eu vou fazer um bloco de
  foco." num sábado. É a consequência esperada de WA-Q2 (cair nos dias da S12 quando não sobra dia útil), mas a âncora
  "Chegar ao trabalho" soa estranha no fim de semana. Vale citar quando WA-Q2 for decidida.

## Roteiro manual no iPhone

1. Antes de atualizar: se houver questionário pela metade, termine ou aceite recomeçar da A1 (WA-P2).
2. Abra a versão nova no Expo Go com o programa atual. A Hoje e as quests seguem iguais, nos mesmos dias (WA-P1, WA-R9).
3. Se quiser usar os dias: exporte o backup, vá em Ajustes → "Refazer o questionário" e, na S12, toque "Seg, qua e
   sex". Confira com a fonte nativa que a fileira de atalhos quebra de linha sem cortar texto.
4. Com o VoiceOver ligado na S12, toque um atalho e confira que ele é anunciado como selecionado; os dias devem soar como
   caixa de seleção.
5. No se-então, confira que as quests de prática marcam só segunda, quarta e sexta, e água e redes os sete dias.
6. Com lembretes ligados, acompanhe uma semana: os lembretes das quests de prática devem chegar só nos dias escolhidos
   (WA-P3).

Não há fluxo Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | S12, atalhos, S7, plano e Hoje: verificados nos dois |
| iPhone SE × padrão | S12 em 375 × 667 e 390 × 844 nos dois idiomas; plano e Hoje nos dois tamanhos |
| Primeiro uso × programa em andamento | primeiro uso e "Refazer o questionário" no navegador; programa da versão 3 no unit e no roteiro manual (🔒) |
| Com × sem dados de saúde | sem dados (o app não lê saúde fora da F9); a feature não usa saúde |
| Navegador × Expo Go | navegador feito; Expo Go no roteiro acima |

## Lacunas herdadas do `review.md`

| Lacuna | Veredito |
|--------|----------|
| Restauração de backup com respostas da versão 4 e S12 diferente dos 7 dias | fechada: dois testes novos em `BackupRepository.test.ts` |
| `chooseShortcut` e `activeShortcut` do hook sem teste unitário | fora de escopo (hooks sem teste na v1); o comportamento foi medido no navegador (WA-T2) |
| `pnpm gates` com 2002 testes (afirmação do handoff) | confirmado: 2002 antes do teste novo, 2004 depois |

## Ambiente

- Porta 8081 livre no início. Subi `CI=1 pnpm exec expo start --web --port 8081 --clear` e guardei o PID. No fim matei
  os três processos dessa subida (o `pnpm exec`, o `pnpm` filho e o `expo start`). `lsof -ti tcp:8081` saiu vazio.
- Duas sessões do `agent-browser` com perfil temporário em `/tmp`, fechadas no fim.

## Estado alterado

Só os bancos OPFS dos perfis temporários do navegador, com programas de teste. Nenhum dado de saúde real foi lido ou
copiado.
