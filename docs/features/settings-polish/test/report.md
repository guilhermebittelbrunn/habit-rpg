# Relatório de testes: settings-polish

Rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch `guilhermebittelbrunn/cycle-app-delivery`
(não protegida). Nenhum commit, nenhuma branch criada. O `review` ainda está `in-progress` no `STATE.md`: o gate
ficou aberto pelo orquestrador do `/review`, e eu não marquei essa etapa.

Resultado: 22 critérios ✅, 0 ❌, 5 🔒 (só no iPhone). Nenhum defeito no código do app. Critérios item a item em
[`criterios-aceite.md`](criterios-aceite.md).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 57 arquivos, 1.230 testes passando |
| `pnpm test` (depois do teste novo) | 58 arquivos, 1.234 testes passando |
| `pnpm typecheck` | saída 0, antes e depois |
| `pnpm exec biome check src/i18n/__tests__/settingsTexts.test.ts` | "No fixes applied." |
| `pnpm exec vitest run src/i18n/__tests__/settingsTexts.test.ts` | 4 testes passando |

Teste criado: `src/i18n/__tests__/settingsTexts.test.ts`, com 4 casos:

- "o leitor de tela lê a fonte dos dados com o nome dela": `settings.health.sourceA11y` com o nome de cada fonte, nos
  dois idiomas ("Fonte dos dados de saúde: Simulado", "Health data source: Apple Health" etc.);
- "cada fonte dos dados tem um nome próprio nos dois idiomas";
- "os três parágrafos do diálogo do refazer são diferentes entre si": o `ConfirmDialog` usa o texto do parágrafo como
  chave do React (o 🟢 do `review.md`), então dois parágrafos iguais colidiriam;
- "o diálogo do refazer não promete que a lista de hábitos formados fica": guarda a D405 (o Perfil lê só o programa
  mais recente).

É o nível mais barato que prova o texto: o card e o diálogo são telas, sem teste unitário na v1.

### Mutações

Cada mutação foi aplicada sobre uma cópia salva em `/tmp`, rodada e desfeita. No fim, `cmp` contra as cópias saiu
igual para `src/i18n/pt-BR.ts`, `src/i18n/en.ts` e `src/health/MockHealthProvider.ts`.

| Mutação | Arquivo | Casos que falharam |
|---------|---------|--------------------|
| `sourceA11y` sem `{{source}}` | `pt-BR.ts` | 1 (leitor de tela) |
| `untilPlan` igual ao `keeps` | `en.ts` | 1 (parágrafos diferentes) |
| `keeps` promete "os hábitos formados" | `pt-BR.ts` | 1 (hábitos formados) |
| `source.appleHealth` = "Simulated" | `en.ts` | 2 (leitor de tela, nome próprio) |
| `source = "appleHealth"` no mock | `MockHealthProvider.ts` | 2 (os casos do `/develop` em `MockHealthProvider.test.ts`) |

Os casos de referência `life-reset-run-1/2` passaram dentro da suíte; a feature não toca o motor.

## Verificar no `/test` (lista do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | T1 com `denied` continua "Simulado" | Confirmado. Segunda subida com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied`: "Simulado" e a frase dos dados simulados. O cenário estava ativo: a tela do ponto de partida mostrou "SEM DADOS DO APPLE HEALTH". |
| 2 | Cancelar, véu e Esc sem rascunho, com o diálogo aberto antes do véu | Confirmado em en e pt-BR. Antes de cada fechamento, um `[role="alertdialog"]` na página; depois, zero, e o card sem a frase do rascunho, também depois de recarregar. |
| 3 | Toque duplo no "Refazer" a 40, 100 e 250 ms | Confirmado: um `pushState` por par de toques; voltar mostra "Continue"/"Discard new answers". O `history.length` subiu 1 na primeira medida (4 para 5); nas seguintes ficou em 5, porque o `push` depois de um voltar troca a entrada da frente em vez de somar. Ver O2. |
| 4 | "Refazer" abre as boas-vindas sem diálogo; "Descartar" volta ao card | Confirmado em en e pt-BR. |
| 5 | 375 × 667 en: caixa cabe, botões visíveis, distância do topo | Confirmado: caixa de 327 × 428, topo em y 119,5 (119,5 pt da janela), botões em 435-479 e 483-527, sem rolagem. Numa janela de 400 pt o conteúdo rola dentro da caixa. |
| 6 | T6 sem programa; T7 export em curso | Confirmados. T6: só "APPLE HEALTH" e "BACKUP". T7: `aria-disabled="true"` durante os cerca de 190 ms do export, e o clique nesse intervalo não abriu o diálogo. |
| 7 | T8 contra os artboards | Confirmado, com quatro diferenças pequenas que o plano não lista (O1). |
| 8 | Entrada animada e "reduzir movimento" | Confirmado: de opacidade 0 e 40 px a 1 e 0 em cerca de 400 ms; com `prefers-reduced-motion: reduce`, parado desde o primeiro quadro. |
| 9 | pt-BR inteiro | Confirmado (A5). |
| 10 | `scrollIntoView` antes do clique nos Ajustes | Confirmado como limite da ferramenta, e vale também para o botão "Ajustes" do Perfil (O4). |

## Evidências

- **Card, en, 390 × 844.** Ordem dos rótulos: "TIMES OF YOUR MOMENTS", "APPLE HEALTH", "BACKUP", "RETAKE THE
  QUESTIONNAIRE", "ERASE EVERYTHING". Linha com "Data source" em Inter 15 px creme e "Simulated" em JetBrains Mono 11
  px `rgb(163, 154, 140)`.
- **Diálogo, en, 390 × 844.** Caixa em x 24, y 220, 342 × 404, a 220 pt do topo e da base. Raio 20 px, borda 1 px
  `rgb(43, 36, 30)`, fundo `rgb(26, 22, 19)`, padding 20 px. Título "Retake the questionnaire?" em Unbounded 700 18/24.
  "Retake" laranja `rgb(252, 106, 0)` com 44 pt; "Cancel" sem fundo com 44 pt.
- **Diálogo, pt-BR, 375 × 667.** Caixa de 327 × 404, topo em y 131,5, sem rolagem. Em 390 × 844, 342 × 404 em y 220.
- **Toques duplos.** 40 ms: alvos "Retake" e um `DIV`; 100 ms: "Retake" e um `DIV`; 250 ms: "Retake" e o `H1` das
  boas-vindas; pt-BR a 100 ms: "Refazer" e o `H1`. Um `pushState` em cada caso.
- **Regressão.** Hoje no "Dia 1 / 66" com "Beber água" e "Limite de redes sociais" a fazer; Perfil com "Nível 1",
  "0 XP", "DIA 1/66"; boas-vindas com "PROGRAMA DE 66 DIAS" e "Começar".

Screenshots em `docs/features/settings-polish/test/e2e/` (descartados pelo `.gitignore`), de `01-today-en-390.png` a
`15-health-denied-pt-390.png`: Hoje e Perfil nos dois idiomas, o card em en 390 e pt-BR 375, o diálogo em en 390, en
375, en 375 × 400 rolado, pt-BR 375 e pt-BR 390, as boas-vindas depois do "Refazer" em en e pt-BR, os Ajustes sem
programa e o card no cenário `denied`. O que eles mostram está descrito acima.

## Observações (sem ação no código)

- **O1. Medidas do diálogo fora do plano.** Além das diferenças que o T8 já previa (título 18 pt, caixa centrada, três
  parágrafos, card sem coração nem bolinha), o corpo sai em Inter 15/22 (artboard 14/20), o espaço entre os blocos é
  12 pt (artboard 14), o espaço entre os botões é 4 pt (artboard 6) e o "Refazer" tem 44 pt (artboard 48). São os
  padrões do `AppText` e do `Button` do repo; nenhuma muda a hierarquia. Fica para o `/review` decidir se vale um
  ajuste.
- **O2. A trava de toque duplo do card não age no navegador.** O diálogo some no mesmo evento do primeiro toque, então
  o segundo cai no que está por baixo (um `DIV` dos Ajustes ou o título das boas-vindas, nenhum clicável nas posições
  medidas). O resultado está certo, mas a trava `REPEAT_PRESS_GUARD_MS` do `RedoQuestionnaireCard.tsx:25-31` só pode
  ser exercitada no `Modal` nativo (I4).
- **O3. Texto do onboarding promete conexão nos Ajustes.** Com saúde sem dados, a tela do ponto de partida diz "Dá
  para conectar o Apple Health depois, em Ajustes.", e o card novo não tem ação de conectar (diz que a leitura real
  vem numa versão futura). É a Q147 do plano, ainda aberta.
- **O4. Ferramenta.** No Perfil em 390 × 844, o botão "Ajustes" fica em y 788 a 832, atrás da barra de abas; o clique
  do `agent-browser` por ref sem rolar caiu na aba "Insight". Com `scrollintoview` antes, abriu os Ajustes. Uma pessoa
  rola a ficha antes de tocar, então não é defeito do app.
- **O5. Passo 1 da P25.** O `docs/PENDING.md` diz para abrir os Ajustes "pela engrenagem da Hoje"; a Hoje não tem
  engrenagem, e os Ajustes abrem pelo botão "Ajustes" no fim do Perfil. Recomendo corrigir o passo antes de o usuário
  seguir o roteiro.

## Roteiro manual no iPhone (P25)

Com `pnpm start` e o Expo Go, num programa em andamento:

1. Perfil, rolar até o fim, "Ajustes". Conferir o card "Apple Health" com "Simulado" e a frase dos dados simulados.
2. "Refazer o questionário": o diálogo sobe e aparece sobre o véu. "Cancelar" fecha, e o card continua sem "Você
   começou a refazer o questionário." (T2 no aparelho).
3. Abrir de novo e tocar uma vez em "Refazer": o diálogo some e abrem as boas-vindas, sem diálogo nem véu por cima
   (I3). Voltar e tocar em "Descartar respostas novas".
4. Abrir de novo e dar dois toques rápidos no "Refazer": uma tela de boas-vindas só; um voltar leva aos Ajustes (I4).
   Tocar em "Descartar respostas novas".
5. VoiceOver ligado: o diálogo é anunciado pelo título, o foco não sai dele, e o gesto de escape (dois dedos em Z)
   fecha sem criar rascunho (I1).
6. Ajustes do iPhone, Acessibilidade, Movimento, "Reduzir movimento" ligado: o diálogo aparece parado (I2).
7. Ajustes do iPhone, Acessibilidade, Tela e Tamanho do Texto, "Texto Maior" no máximo: a caixa não encosta na barra
   de status, o texto que passar rola dentro dela e os dois botões são alcançáveis (I5).

Os passos 4 e 7 não estão na P25 do `docs/PENDING.md`. Não há fluxo Maestro para estas telas.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Card e diálogo nos dois idiomas; Cancelar, véu, Esc, Refazer e toque duplo nos dois |
| iPhone SE × padrão | 375 × 667 e 390 × 844 no diálogo e no card; 375 × 400 para a rolagem dentro da caixa |
| Primeiro uso × programa em andamento | Programa no Dia 1 (T2 a T5, T7) e sem programa depois de "Apagar tudo" (T6) |
| Com × sem dados de saúde | Cenário padrão (`typical`) e `denied`; a linha diz "Simulado" nos dois |
| Navegador × Expo Go | Só navegador; Expo Go no roteiro acima (I1 a I5) |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web --clear` em segundo plano e guardei o PID. Para o
  T1 com `denied`, matei pelo PID o `pnpm`, o `pnpm web` intermediário e o `expo start` e subi de novo com
  `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied`. No fim, matei os três processos da segunda subida pelo PID;
  `lsof -nP -iTCP:8081` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessão `sp` do `agent-browser` com perfil do Chrome em disco temporário, fechada com `close --all`; `session list`
  mostrou "No active sessions". Perfil e cópias das mutações apagados de `/tmp`.
- `git status --porcelain | grep '\.png'` saiu vazio: os 15 prints estão em `test/e2e/`, que o `.gitignore` descarta.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| `source` do mock e do provider padrão | fechada (U1, com mutação) |
| Paridade das chaves novas | fechada (U3) |
| Frase do leitor de tela, parágrafos distintos, D405 no texto | fechada (U2, novo, com quatro mutações) |
| Diálogo, trava de toque duplo e card do Apple Health | fechada no navegador (T1 a T8, A1 a A5); trava no `Modal` nativo aberta (I4) |
| VoiceOver, "Reduzir movimento" do iOS, `Modal` nativo, texto grande | aberta, P25 (I1 a I5) |
| Fixtures `life-reset-run-1/2` | fora de escopo: a feature não toca o motor; passaram na suíte |

## Estado alterado

- Banco do navegador do perfil temporário (apagado no fim): um programa do questionário, três refazeres descartados,
  um export em memória, um "Apagar tudo" e um rascunho novo do questionário na segunda subida. Um clique meu por ref
  vencida abriu o primeiro passo do "Apagar tudo" antes do T6; cancelei e conferi que o card voltou ao normal.
- Nenhum dado de saúde real; os cenários são do `MockHealthProvider`.
- Arquivo novo no working tree: `src/i18n/__tests__/settingsTexts.test.ts`. Pertence ao commit dos dicionários (39 no
  plano do `review.md`). Nenhum arquivo do app foi alterado.
