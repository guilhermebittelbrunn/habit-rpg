# Relatório do `/test`: review-polish

Rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch `guilhermebittelbrunn/cycle-app-delivery`
(não protegida). Nenhum commit, nenhuma branch criada. O working tree também carrega a `quest-card-scenes`, a
`today-visual`, a `quest-detail`, a `celebrations` e a `onboarding-polish`, já testadas; delas fiz só a regressão de
Hoje, das celebrações (inclusive "Hábito formado" depois da revisão) e das boas-vindas.

## Resumo

A abertura, a tela única e a folha de decisão fazem o que o plano descreve, nos dois idiomas e nos dois tamanhos. A
trava do toque duplo segura o segundo toque até 405 ms medidos, e nada é gravado. Resultado: 22 ✅, 0 ❌ e 6 🔒. Ficam
dois achados sem status: a linha de decisão por gosto nasce fora da vista (O1, o 🟡 do `review.md`, agora medido) e um
toque duplo lento, a 450 ms, ainda grava a revisão sem notas (O2).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | 54 arquivos, 1.184 testes, todos passando |
| `pnpm test` (fim) | 55 arquivos, 1.187 testes, todos passando |
| `pnpm typecheck` | saída 0, no início e no fim |
| `pnpm exec biome check src/i18n/__tests__/reviewTexts.test.ts` | "No fixes applied." |
| `pnpm exec vitest run src/i18n` | 43 testes |

Teste criado: `src/i18n/__tests__/reviewTexts.test.ts` (3 casos). A linha de decisão e o sobretítulo da folha saem com
25% e 2 semanas (`ASK_MAX_RATE`, `ASK_WEEKS`) e com a nota 2 e 2 semanas (`SWAP_MAX_LIKING`, `SWAP_WEEKS`), em pt-BR e
en, e o rótulo "N decisões" usa o singular só para 1. A paridade compara só os nomes das variáveis; este teste pega a
troca de uma pela outra. A R224 já tinha os 7 casos do `/develop`, então não criei teste de motor.

Mutações, cada uma com cópia em `/tmp`, restaurada e conferida com `cmp`:

| Mutação | Resultado |
|---------|-----------|
| `{{percent}}` e `{{weeks}}` trocados em `review.decisions.low_rate` do `pt-BR.ts` | só o teste novo falhou (42 de 43 passaram) |
| `decisionPrompts` testa o gosto antes da taxa | 2 casos da R224 falharam ("abaixo de 25%…" e "taxa e gosto baixos juntos…") |

## Critérios

Detalhe em `test/criterios-aceite.md`.

| Critério | Status | Meio |
|----------|--------|------|
| T1 abertura no Dia 8 | ✅ | navegador |
| T2 abertura no Dia 9 | ✅ | navegador |
| T3 tela única | ✅ | navegador |
| T4 decisão por taxa | ✅ | navegador + banco |
| T5 decisão por gosto ao vivo | ✅ | navegador |
| T6 fechar sem decidir | ✅ | navegador |
| T7 troca tomada | ✅ | navegador |
| T8 última semana | ✅ | navegador |
| T9 salvando | ✅ | navegador, transação atrasada |
| T10 hábito formado | ✅ | navegador |
| T11 SE e idiomas | ✅ | navegador |
| E1 toque duplo em "Começar a revisão" | ✅ | navegador + banco |
| E2 cor dos tiles | ✅ | navegador |
| E3 voltar e entrar de novo | ✅ | navegador |
| E4 pt-BR inteiro | ✅ | navegador |
| E5 boas-vindas: legenda e trava | ✅ | navegador |
| E6 nome longo na faixa | ✅ | navegador, texto trocado no DOM |
| A1 artboards | ✅ | navegador + HTML do protótipo |
| U1 R224, U2 textos | ✅ | Vitest |
| R1 Hoje, R2 celebrações | ✅ | navegador |
| I1 a I6 | 🔒 | iPhone, P19 |

## Verificar no `/test` (itens do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | Toque duplo em "Começar a revisão" | Confirmado. No Dia 9 o segundo toque cai em "Confirm review" (y 788 a 832, abaixo do "Start" em 768 a 812). Com 48, 104, 254, 403, 403 e 405 ms: uma navegação só, 0 linhas em `weekly_reviews`, voltar leva à abertura. Um toque meio segundo depois de abrir gravou as 4 linhas. Com 453 ms gravou (O2). |
| 2 | Cor dos tiles | Confirmado: decisões `#EEE4D1` com 0 e `#FC6A00` com 1; bônus `#D9A43F` com "+100" e `#EEE4D1` com "—". |
| 3 | Dia 9 sem "Agora não" | Confirmado: "Start the review" é o único botão; sem o aviso. |
| 4 | Decisão por gosto ao vivo | Confirmado: a linha aparece com a nota 2 e some com a 3; a folha só tem trocas e "Keep as is". A linha fica fora da vista: O1. |
| 5 | Véu, Esc, "Manter" | Confirmado: Esc e clique no véu fecham sem mudar a escolha; "Keep as is" volta para manter. |
| 6 | Troca tomada desabilitada | Confirmado com a sugestão "Flexões" igual a uma troca de "Caminhar": opacidade 0,5, `aria-disabled`, "Já escolhida em outra troca ou na sugestão.". |
| 7 | Semana 10 | Confirmado: corpo de última semana na abertura, folha sem trocas. |
| 8 | Tudo desabilitado ao salvar | Confirmado: 2 linhas e 60 células com `aria-disabled`, a folha não abriu e a nota não mudou. |
| 9 | "Hábito formado" depois de confirmar | Confirmado em en e pt-BR, seguido de "Subiu de nível" e do check-in. |
| 10 | SE nos 2 idiomas | Confirmado: tiles numa linha sem corte; a abertura e a folha de 5 opções cabem sem rolar a 375 × 667, então não houve rolagem a testar; nome longo na faixa (E6). |
| 11 | Voltar e entrar de novo | Confirmado com notas (semana 1) e com notas e "Pause" (semana 2). |
| 12 | pt-BR inteiro | Confirmado nas telas da feature e nas boas-vindas. |
| 13 | Legenda das boas-vindas e trava O1 | Confirmado nos 2 tamanhos e 2 idiomas. Com a legenda abaixo do botão, o segundo toque em "Começar" agora cai em "Continuar" desabilitado da pergunta 1, não mais no link de restaurar backup. |
| 14 | Artboards | Feito; diferenças abaixo, todas previstas no plano. |

## Achados

- **O1. A linha da decisão por gosto aparece fora da vista.** Repro: revisão da semana 2 a 390 × 844, com gosto 2 em
  "Social media limit" na semana 1. Rolar até o card dessa quest e tocar "2" no gosto (célula em y = 365). A linha
  "Social media limit got a liking of 2 or less for 2 weeks." entra no topo da tela em y = -794, quase uma tela acima;
  o card não muda nada além da nota. O navegador mantém a célula tocada no mesmo lugar, então a pessoa não vê nenhum
  movimento. Confirma o 🟡 do `review.md` (`app/review/result.tsx:99`). A recomendação continua a da revisão: um
  "Decidir ›" no card quando ele tiver decisão pendente. Fica para o usuário, porque muda o layout do artboard.
- **O2. Toque duplo lento grava a revisão sem notas.** Repro: Dia 9, dois toques no centro de "Start the review" com
  450 ms de intervalo. A revisão foi gravada com as 4 quests sem nota e o app foi para a Hoje. A trava conta 400 ms a
  partir da montagem da tela (`app/review/result.tsx:28` e `:48`), e a montagem vem alguns milissegundos depois do
  primeiro toque; por isso 405 ms ainda foram bloqueados. É o comportamento pedido (um toque depois da janela vale), e
  um toque duplo de dedo costuma ficar abaixo de 300 ms. Se o usuário quiser folga, subir `REPEAT_PRESS_GUARD_MS` para
  500 resolve, como já sugerido no E5 da `onboarding-polish`. O efeito no iPhone, onde a animação de entrada da pilha
  pode segurar o toque, virou o passo 6 da P19.
- **Sugestão só a partir da semana 3.** Na semana 2 não houve sugestão mesmo com "Drink water" graduando: o motor só
  sugere quest nova quando a semana seguinte cai na fase de construção (Dia 22 em diante). Por isso a T7 foi feita na
  semana 3. Não é defeito da feature.

## Comparação com o protótipo

Pelo texto do HTML dos artboards e pelos screenshots (o artifact montado do protótipo não foi aberto).

- `ReviewIntro`: mesma ordem (cena, "SEMANA N FECHOU" em laranja, "Hora da revisão", frase, três tiles com decisões
  em laranja, botão, adiamento). Diferem o corpo ("Uns 2 minutos…" no artboard; "Duas notas por quest, as duas
  opcionais…" no app), o rótulo "Depois" contra "Agora não" e o aviso, que no app segue o que o código cumpre (D369).
- `WeeklyReview`: cabeçalho igual, com o intervalo de datas e a frase das notas a mais (D386). Dois tiles em vez de
  três, sem XP (D380). O artboard tem "1 decisão: Meditar ficou…" numa linha só; o app usa o rótulo "1 DECISÃO" e uma
  linha por quest (D372). Escala de automaticidade em duas linhas de 5 com alvo de 44 pt; no artboard, uma linha de 10
  (D381). Card de sugestão e "Confirmar revisão" no visual antigo; o artboard tem faixa, borda dourada e "Começar a
  semana 3" (D382).
- `LowQuest`: miniatura, sobretítulo laranja, opções e "Manter como está" na mesma ordem, "Remover do plano" em
  vermelho. Título "O que fazer com X?" contra "Meditar está pesado"; "Pausar" contra "Pausar 1 semana" e subtítulo sem
  prometer volta (D374, Q130); subtítulo da troca "Outra quest do mesmo pilar." contra "Mesmo pilar (Mind), 2 minutos
  por dia." (D375).

## Roteiro manual no iPhone

É a P19 do `docs/PENDING.md` ("Ver a revisão nova no Expo Go"), que ganhou o passo 6 nesta etapa. Ordem:

1. `pnpm start`, abrir no Expo Go num dia em que a revisão está pendente (Dia 8, 15…).
2. Abertura: a cena vai até o topo, atrás da barra de status; texto e tiles legíveis; "Agora não" só no dia seguinte
   ao fim da semana.
3. Tela da revisão: a faixa do topo fica atrás da barra de status sem cobrir o título; as faixas dos cards mostram a
   cena certa.
4. Com uma quest abaixo de 25% por 2 semanas, tocar na linha abre a folha subindo de baixo. Com o VoiceOver, a linha é
   lida como botão ("Decidir sobre …") e cada opção como rádio; o gesto de escape fecha a folha.
5. Com "Reduzir movimento" ligado, a folha aparece sem subir.
6. Num dia sem "Agora não", dois toques rápidos em "Começar a revisão" abrem a revisão e não gravam nada.

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | en nas semanas 1, 2, 4 e 10; pt-BR nas semanas 2, 3 e 10, em "Hábito formado" e nas boas-vindas |
| iPhone SE × padrão | Abertura, revisão, as duas folhas e as boas-vindas nos dois tamanhos |
| Primeiro uso × programa em andamento | Questionário no Dia 1; revisões das semanas 1 a 10 pelo app; ciclo novo depois do Dia 66 |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde além do que a revisão já lia |
| Navegador × Expo Go | Só navegador; Expo Go na P19 (I1 a I6) |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web --clear` em segundo plano e guardei o PID. No
  fim, matei pelo PID o `pnpm`, o `pnpm web` intermediário e o `expo start`; `lsof -ti tcp:8081` saiu vazio. Nenhum
  `pkill` nem `killall`.
- Sessão `rp` do `agent-browser` com perfil em disco temporário, fechada (`session list`: "No active sessions").
  Perfil, init script e cópias das mutações apagados de `/tmp`.
- Ferramenta: o Chrome da sessão reiniciou uma vez em `about:blank` no meio da semana 3; o perfil em disco guardou o
  banco e o relógio, e refiz a semana 3 do zero. Trocar a URL por `location.href` deu duas vezes "Couldn't open the
  app data." e um `reload` resolveu, como os relatórios anteriores registram.
- Screenshots em `docs/features/review-polish/test/e2e/` (descartados pelo `.gitignore`), de `01-welcome-en-390.png` a
  `28-welcome-en-375.png`. O que eles mostram está descrito acima e nos critérios.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| R224 (`decisionPrompts`) | fechada: 7 casos do `/develop`, agora com mutação |
| Números dos textos de decisão ligados às constantes do motor | fechada: U2 |
| Paridade e `engineKeys` com as chaves novas e removidas | fechada: suíte inteira verde |
| Trava de toque duplo da revisão | fechada no navegador (E1); iPhone no I6 |
| `DecisionList`, `DecisionSheet`, `ReviewQuestCard`, `SceneStrip` | fechada no navegador (T3 a T11); telas sem teste unitário na v1 |
| Decisão por gosto longe do card | aberta (O1), decisão do usuário |
| Fixtures `life-reset-run-1/2` | fora de escopo: ainda não existem e a feature não muda regra |

## Estado alterado

- Teste novo no working tree: `src/i18n/__tests__/reviewTexts.test.ts`. Quem commita é o `/review`; ele cabe no commit
  33 do plano (`feat(i18n)`), junto dos outros testes de `src/i18n/__tests__`.
- `docs/PENDING.md`: passo 6 na P19 e "os 6 passos".
- Nenhum arquivo de produção alterado; as duas mutações foram desfeitas e conferidas com `cmp`.
- Banco do navegador do perfil temporário (apagado): um programa do questionário, conclusões fictícias das semanas 1 a
  3, a nota de gosto da semana 2 de "Caminhar" ajustada para 2, revisões das semanas 1 a 10, cópias e restaurações das
  tabelas para repetir a semana 2 e a semana 10, idioma trocado entre en e pt-BR e relógio até 66 dias à frente.
  Nenhum dado de saúde real.

## Etapa anterior

O `STATE.md` tem o `review` em `in-progress`, com o plano de 46 commits esperando aprovação e nada commitado. É o gate
que o orquestrador do `/review` deixou aberto nesta rodada; não mudei o status dele.
