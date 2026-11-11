# Relatório de testes: celebrations

Rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch `guilhermebittelbrunn/cycle-app-delivery`,
não protegida. Nenhum commit, nenhuma branch criada. O working tree carrega também a `quest-card-scenes`, a
`today-visual` e a `quest-detail`; delas fiz só a regressão da Hoje e da tela da quest.

Resultado depois da rodada 2: 22 ✅, 0 ❌, 9 🔒 (roteiro do iPhone). A rodada 1 terminou com 18 ✅ e 1 ❌ (E1, a
folha do check-in cobria a celebração da revisão); a correção foi retestada na rodada 2, no fim deste arquivo.
Detalhe item a item em `criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 47 arquivos, 1.139 testes, todos passando |
| `pnpm test` (no fim) | 49 arquivos, 1.152 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | "Checked 350 files … No fixes applied." |
| `pnpm exec vitest run src/state/__tests__/celebrations.test.ts src/features/celebrations/__tests__/celebrate.test.ts` | 2 arquivos, 13 testes |

Testes novos, no working tree:

- `src/features/celebrations/__tests__/celebrate.test.ts` (9 casos). Usa o adapter em memória com o `seedProgram`
  e um adapter que lança nos comandos que casam com um padrão (`FROM settings`, `SUM(amount)`, `FROM profiles`,
  `INSERT INTO settings`). Conclusão: o controle enfileira `day_complete` e grava a marca do dia; falha ao ler as
  marcas ou o total não enfileira e resolve sem erro; falha ao gravar a marca tira a celebração e não deixa marca; a
  conclusão continua no banco. Revisão: o controle enfileira `graduation`; falha ao ler as marcas ou o perfil não
  enfileira; falha ao gravar a marca do nível tira as duas celebrações.
- `src/state/__tests__/celebrations.test.ts` (4 casos): `enqueue([])` devolve a mesma fila; a ordem e o `showAt`
  seguem o enfileiramento e o atraso; cada item tem id próprio; `dismiss` repetido não tira a seguinte.

Mutações, cada uma restaurada e conferida com `cmp` contra a cópia:

| Mutação | Testes que falharam |
|---------|---------------------|
| `celebrateCompletion` enfileira antes de gravar a marca | 1 ("falha ao gravar a marca…") |
| `celebrateCompletion` relança a falha | 4 |
| `celebrateReview` enfileira antes de gravar a marca | 1 |
| `celebrateReview` relança a falha | 3 |
| `dismiss` tira o primeiro da fila em vez do id | 1 |
| `enqueue` sem o retorno antecipado da lista vazia | 1 |

## Critérios

| Item | Status | Meio |
|------|--------|------|
| T1 dia completo pelo card | ✅ | navegador |
| T2 uma vez por evento | ✅ | navegador |
| T3 subiu de nível sozinho | ✅ | navegador |
| T4 dia completo e nível juntos | ✅ | navegador |
| T5 faixa nova | ✅ | navegador |
| T6 pela tela da quest | ✅ | navegador (amostragem por quadro) |
| T7 ontem | ✅ | navegador + banco |
| T8 hábito formado | ✅ | navegador + banco |
| T9 reduzir movimento | ✅ | navegador (emulação) |
| T10 saídas | ✅ | navegador |
| T11 telas pequenas e idiomas | ✅ | navegador (nome longo enfileirado pelo console) |
| T12 sem imagem | ✅ | navegador (init script) |
| E1 revisão com check-in pendente | ❌ | navegador |
| E2 falha depois de gravar | ✅ | navegador + banco |
| U1, U2, U3 | ✅ | Vitest |
| R1 Hoje, R2 tela da quest | ✅ | navegador |
| I1 a I9 | 🔒 | iPhone (P17) |

## Verificar no `/test` (lista do `review.md`)

| # | Afirmação | Veredito |
|---|-----------|----------|
| 1 | Não repete: recarregar, trocar aba, desfazer e refazer (dia e nível) | Confirmado (T2, T3). |
| 2 | Ordem: dia completo com "Nível N alcançado" e "Ver o nível N", depois o nível, "Continuar" volta | Confirmado (T4). |
| 3 | 700 ms contra o "+XP"; sem piscar na tela da quest | Confirmado. O diálogo entrou 695 a 709 ms depois do "+XP" nas cinco medições, e o "+XP" saiu do DOM 11 a 28 ms depois disso, com a animação já no fim. Na tela da quest, nenhum quadro mostrou a Hoje sem o diálogo (T6). |
| 4 | Reduzir movimento | Confirmado (T9): 85 ms, sem fade, sem "+XP", `transform` parados. |
| 5 | Toque duplo com dois na fila; Esc um por vez | Confirmado (T10): cliques com 19 ms de intervalo mantiveram o nível; Esc fechou um por vez. |
| 6 | Falha depois de gravar | Confirmado (E2), com a tabela `settings` renomeada. |
| 7 | Revisão enfileira e o `Modal` aparece sobre a Hoje | Confirmado (T8). Achado novo nesse caminho: a folha do check-in cobre a celebração (E1). |
| 8 | Ontem sem "Dia completo" | Confirmado (T7). |
| 9 | Faixa nova 990 → 1.025, SE, en, nome longo, imagem bloqueada | Confirmado (T5, T11, T12). |

## Defeito

**E1 (❌, severidade média).** Na segunda-feira, o primeiro acesso abre a revisão sozinho. Ao confirmar uma revisão
que gradua, a Hoje abre com "Hábito formado" e com a folha do check-in de energia ao mesmo tempo, e a folha fica por
cima. A celebração só aparece depois de a pessoa responder a energia. Nada se perde, mas a tela que a feature quer
mostrar fica escondida no caminho mais comum dela.

- Repro no navegador: programa com uma quest que gradua na revisão da semana N, relógio no primeiro dia da semana
  N+1, check-in do dia ainda não feito. Abrir o app (vai para `/review`), dar a nota e confirmar.
- Medido: duas `Modal` no `body`, "Hábito formado" no índice 4 e "Check-in de energia" no índice 5, sem `z-index`.
- Hipótese: `useCheckinPrompt` (`src/features/today/useCheckinPrompt.ts:66-69`) calcula o `due` sem olhar a fila de
  `useCelebrations`, e a `EnergySheet` (`app/(tabs)/today.tsx:230`) monta depois do `CelebrationHost`.
- Correção sugerida: o `due` espera a fila esvaziar (`useCelebrations((state) => state.queue.length === 0)`), e a
  folha abre depois de "Continuar". A mesma sobreposição pode acontecer numa conclusão se a folha abrir enquanto um
  evento espera os 700 ms; não reproduzi esse caso.
- No iPhone, duas `Modal` do React Native ao mesmo tempo podem se comportar de outro jeito; virou o passo 9 da P17.
- Corrigido depois desta rodada e retestado na rodada 2: ✅.

## Observações (sem status)

- "Faixa nova: 2 de 4. O personagem muda de visual." aparece com o mesmo rosto da folha, porque as artes de faixa
  (lote 13) não existem. O plano prevê isso (D337), mas a frase promete uma mudança que a pessoa não vê. Sugestão:
  até o lote 13, tirar a segunda frase.
- Texto contra o protótipo: o "Dia completo" diz "25 de bônus" onde o `DayComplete.dc.html` diz "25 do dia" (o
  bônus inclui o marco de sequência, então a troca faz sentido); o "Subiu de nível" não tem o "14 dias de constância."
  do `LevelUp.dc.html`; atributos na ordem do Insight (desvio 6 do handoff). As outras diferenças (sem "Fechar a semana
  N", vaga só com o que o motor fez, regra com 80%, títulos em 36) estão nas decisões D339 a D345. A comparação foi
  pelo texto do HTML; o artifact montado do protótipo não foi aberto.
- `CELEBRATION_PRESS_GUARD_MS = 400`: um toque deliberado entre 300 e 400 ms depois da troca de tela não foi medido.

## Roteiro manual no iPhone

É a P17 do `docs/PENDING.md` ("Ver as celebrações no Expo Go"), agora com 9 passos. O passo 9 é novo:

9. No primeiro dia da semana, antes do check-in de energia, confirmar a revisão que gradua uma quest. Anotar qual
   das duas telas fica por cima, a folha do check-in ou "Hábito formado", e se as duas abrem.

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | en no fluxo inteiro a 390; pt-BR em "Dia completo" e "Subiu de nível" a 375 e em "Hábito formado" a 390 e 375; en em "Hábito formado" a 375. |
| iPhone SE × padrão | 390 × 844 e 375 × 667, `scrollWidth` igual à janela. |
| Primeiro uso × programa em andamento | Dia 1 do questionário; Dias 2 a 5 e 15 pelo relógio. Sem migration: a marca ausente vale o nível de antes (T3 partiu de "Lv 7" sem marca). |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde. |
| Navegador × Expo Go | Só navegador. O Expo Go fica na P17 (I1 a I9). |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` em segundo plano e guardei o PID. No fim,
  matei pelo PID o `pnpm web`, o `pnpm` intermediário e o `expo start`; `lsof -ti tcp:8081` saiu vazio. Nenhum `pkill`
  nem `killall`.
- Sessão `cel` do `agent-browser` com perfil em disco temporário, fechada no fim (`session list` sem sessão ativa);
  perfil, init script e cópias das mutações apagados de `/tmp`.
- Ferramenta: o Chrome da sessão reiniciou uma vez e voltou em `about:blank`; o perfil em disco guardou o banco e o
  init script continuou ativo. Depois de cada carga, `tab t1` antes de medir. Um observador por
  `requestAnimationFrame` que varria o DOM inteiro deixou a página lenta; troquei por um `MutationObserver`, e a
  amostragem por quadro ficou só nas medições curtas de T6 e T8.
- Screenshots em `docs/features/celebrations/test/e2e/` (descartados pelo `.gitignore`), de
  `01-day-complete-en-390.png` a `18-graduation-long-name-en-375.png`. O que mostram está descrito acima e nos
  critérios.

## Estado alterado

- Testes novos: `src/features/celebrations/__tests__/celebrate.test.ts` e `src/state/__tests__/celebrations.test.ts`.
- `docs/PENDING.md`: passo 9 na P17 e "os 9 passos".
- Arquivos do app alterados só durante as mutações (`celebrateCompletion.ts`, `celebrateReview.ts`,
  `src/state/celebrations.ts`), restaurados e conferidos com `cmp`.
- Banco do navegador da sessão `cel` (perfil temporário, apagado): um programa do questionário, conclusões feitas e
  desfeitas, uma linha fictícia `week` no `xp_ledger` ajustada várias vezes, marcas apagadas para repetir casos,
  `settings` renomeada e restaurada, 9 conclusões de água inseridas, uma linha fictícia em `weekly_reviews`, uma
  revisão confirmada, relógio até 14 dias à frente. Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna (herdada do `review.md` ou desta passada) | Veredito |
|--------------------------------------------------|----------|
| `celebrateCompletion` e `celebrateReview` engolindo falha sem enfileirar | Fechada: U1, com mutação. |
| Fila: `dismiss` repetido e `enqueue([])` | Fechada: U2, com mutação. |
| `CelebrationHost`, views e guarda de toque | Fora de escopo para Vitest; cobertos por T1 a T12. |
| Fixtures `life-reset-run-1/2` | Fora de escopo: ainda não existem. |
| Folha do check-in sobre a celebração | Fechada na rodada 2 (E1, E3). |
| Toque deliberado entre 300 e 400 ms depois da troca de tela | Aberta: não medida. |
| Celebração enfileirada enquanto a folha do check-in abre por uma conclusão | Fechada na rodada 2 (E3). |

## Etapa anterior

O `STATE.md` tem o `review` em `in-progress`, com o plano de 32 commits esperando aprovação e nada commitado. É o gate
que o orquestrador do `/review` deixou aberto nesta rodada; não mudei o status dele.

## Rodada 2: reteste do E1 e da faixa nova

Pedido depois da correção do revisor (itens 10 e 11 do "Verificar no `/test`" do `review.md`): o `due` do
`useCheckinPrompt` fica falso enquanto a fila de celebrações tem item, e "já oferecido" só grava quando a folha é
respondida ou pulada; a segunda frase da faixa nova depende de `hasTierPortrait` (`scenes.ts`), com as chaves
`celebrate.level.newTier` e `celebrate.level.newTierLook`.

| # | Afirmação | Veredito |
|---|-----------|----------|
| 10 | Revisão que gradua no Dia 15 sem check-in: um `Modal` só; a folha sobe ao fechar a última celebração; pular ou responder e recarregar não reabre; revisão sem celebração abre a folha como antes | Confirmado (E1). Sequência no `body`: "Habit formed", depois "Level 9", depois "Energy check-in", nunca dois ao mesmo tempo além dos 260 ms do fade de saída do nível. `checkin_prompted_on` só mudou ao responder. No controle do Dia 22, a folha subiu 690 ms depois de confirmar. |
| 10 | Conclusão que celebra adia a folha sem perdê-la | Confirmado (E3), com o app aberto direto na tela da quest no Dia 2 e o nível 8 cruzado: só "Level up" no `body`, a folha depois de "Continue", "Skip" gravou o dia e o recarregamento manteve a folha fechada. |
| 11 | Faixa nova sem arte só com "Faixa nova: 2 de 4." / "New tier: 2 of 4."; nível sem faixa com o corpo padrão | Confirmado (T13): total em 990 antes da última quest do Dia 22, nos dois idiomas; total em 1.400 antes dela, chegando ao nível 6, com "Your character keeps pace with you." e "O personagem acompanha você.". |

Teste novo: dois casos de `hasTierPortrait` em `src/features/illustrations/__tests__/scenes.test.ts` (U4). Mutações
em `hasTierPortrait` (sempre `true`; olhar `character_sheet` em vez de `tier_N`) derrubaram os dois casos;
`scenes.ts` restaurado e conferido com `cmp`.

Gates da rodada 2: `pnpm test` com 49 arquivos e 1.154 testes passando; `pnpm typecheck` saída 0; `pnpm check`
"Checked 350 files … No fixes applied.".

Ambiente da rodada 2: a 8081 estava livre; subi `CI=1 pnpm web`, guardei o PID e no fim matei o `pnpm web`, o `pnpm`
intermediário e o `expo start` pelo PID; `lsof -ti tcp:8081` saiu vazio. Sessão `cel2` do `agent-browser` com perfil
em disco temporário e o mesmo init script do relógio, fechada (`session list` sem sessão ativa) e apagada. Um `open`
direto na URL da tela da quest mostrou "Couldn't open the app data." com o banco ainda preso pela página anterior;
`reload` resolveu, como os relatórios anteriores já registravam. Banco do navegador com um programa novo do
questionário, uma linha fictícia `week` no `xp_ledger`, uma linha fictícia em `weekly_reviews`, 7 conclusões de água
inseridas, duas revisões confirmadas e relógio até 21 dias à frente. Nenhum dado de saúde real. Screenshots
`r2-01` a `r2-07` em `test/e2e/` (descartados pelo `.gitignore`). `docs/PENDING.md`: o passo 9 da P17 agora descreve
o comportamento esperado (a folha só sobe depois da última celebração).
