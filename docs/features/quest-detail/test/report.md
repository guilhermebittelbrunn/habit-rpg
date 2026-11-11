# Relatório de testes: quest-detail

Passada do `/test` numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch
`guilhermebittelbrunn/cycle-app-delivery` (não protegida). Nada foi commitado e nenhuma branch foi criada. Critérios
item a item em [`criterios-aceite.md`](criterios-aceite.md).

## Resultado

| Status | Quantidade | Itens |
|--------|-----------|-------|
| ✅ | 23 | T1 a T14, E1, U1 a U5, R1 a R3 |
| ❌ | 0 | (T14 falhou na rodada 1 e passou no reteste da rodada 2) |
| 🔒 | 9 | E2 (não medido), I1 a I8 (só no iPhone) |

Na rodada 1 o placar foi 20 ✅, 1 ❌ (T14, defeito D1) e 9 🔒. A seção "Rodada 2", no fim, traz o reteste.

No navegador, a tela da quest e o histórico fazem o que o plano descreve: abrem pelo toque curto no card, o toque
longo continua abrindo só a folha de pular, Concluir mostra o "+XP" e volta para a Hoje, Pular e Desfazer seguem a
D314, ontem, anteontem e amanhã respeitam a regra de edição, e os endereços inválidos e sem histórico de navegação caem
no estado certo. A falha é de layout: o primeiro tile corta a meta do dia com reticências quando ela passa de uns 8
caracteres, o que acontece com quase toda versão mínima por extenso e com metas como "até 240 min". O revisor
corrigiu, e o reteste da rodada 2 passou.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes) | 45 arquivos, 1082 testes, todos passando |
| `pnpm test` (depois) | 45 arquivos, 1084 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | saída 0, "Checked 330 files … No fixes applied" |
| `pnpm exec vitest run src/features/quest` | 15 passed |
| `pnpm exec vitest run src/engine/__tests__/questScreens.test.ts` | 44 passed |

Testes criados (no working tree):

- `src/features/quest/__tests__/questDetailText.test.ts`: caso "o leitor de tela ouve meta e frequência separadas por
  vírgula, sem o ponto do visual", com a fase mínima, a meta com valor e a quest de marcar, em en. Fecha a lacuna do
  `weekGoalA11y`.
- `src/engine/__tests__/questScreens.test.ts`: caso "no último dia da semana ela ainda está em andamento, e no dia
  seguinte já não", na R217. Antes dele, trocar `>=` por `>` no `inProgress` (`quest.ts:115`) passava nos 43 casos.

Mutações, cada uma com cópia em `/tmp`, restaurada e conferida com `cmp`:

| Mutação | Resultado |
|---------|-----------|
| `en.ts`: `goalWithFrequency` com `·` no lugar da vírgula | caso novo do `weekGoalA11y` caiu |
| `quest.ts:69`: `day.difficultMinimal` → `false` | "17 no dia difícil fora da fase mínima" caiu |
| `rates.ts:94`: todo dia agendado conta como feito | 3 casos da R216 caíram |
| `constants.ts`: `MONTH_FIRST_WEEKDAY = 1` | 3 casos da R215 caíram |
| `calendar.ts`: janela de 7 dias deslocada em um | 6 casos da R214 caíram |
| `quest.ts:115`: `>=` → `>` no `inProgress` | passou nos 43 casos; com o caso novo, 1 falha |

Os casos de referência `life-reset-run-1/2` ainda não existem (P1 aberta); a feature não muda regra de XP, streak ou
progressão.

## Verificar no `/test` (lista do `review.md`)

| # | Afirmação | Veredito |
|---|-----------|----------|
| 1 | Toque curto abre `/quest/<id>?date=`, toque longo só a `SkipSheet` | Confirmado no card solto e na linha do `ChainCard`: toque longo sem `pushState` e com a folha aberta; toque curto com um `pushState` e sem folha. |
| 2 | "+XP" por cerca de 700 ms com botões desabilitados; com reduzir movimento, volta na hora | Confirmado: "+35 XP" visível de 53 a cerca de 720 ms, botão `aria-disabled` de 51 ms até a saída, `/today` em cerca de 776 ms. Com reduzir movimento, saída em cerca de 107 ms sem "+XP". |
| 3 | Voltar durante o "+XP" não navega duas vezes | Confirmado: um `popstate` e nenhuma navegação nos 2 s seguintes. |
| 4 | Pular volta, versão mínima segue o Concluir, véu fecha sem gravar | Confirmado, com `skips` e `completions` conferidos no banco. |
| 5 | Desfazer e Desfazer pulo ficam na tela e recarregam | Confirmado. |
| 6 | Ontem com "Pular"; anteontem e amanhã sem rodapé e com a linha de só leitura | Confirmado em en e pt-BR. |
| 7 | Dia difícil fora das semanas 1 a 3 com "Vale +17 XP" | Confirmado no Dia 23; o ledger gravou 12 + 5. |
| 8 | Faixa de 7 dias de quest 3× por semana | Confirmado com as cores medidas (T9) e quatro colunas vazias no Dia 3. |
| 9 | Setas nas pontas, taxa igual a feitas/agendadas dos dias fechados, semana atual em laranja | Confirmado: 10% = 1 de 10 em `reading`, 4% = 1 de 22 em `water`. |
| 10 | Insight lista as quests e abre o histórico; voltar retorna ao Insight | Confirmado. |
| 11 | Endereço inválido, quest ausente no dia, histórico aberto direto | Confirmado, inclusive `2026-11-31` e data fora do programa. |
| 12 | Árvore de acessibilidade | Confirmado no navegador, menos a dica do card: o `react-native-web` não leva o `accessibilityHint` para o DOM. A dica fica 🔒 (I7). |
| 13 | iPhone SE e en: tiles sem corte, nome longo quebrando, `scrollWidth`, iniciais | Derrubado em parte: tiles cortam o valor (defeito D1). O resto confirmado. |
| 14 | Cena ausente: topo liso na cor `surface` com o véu | Confirmado com o `src` das cenas desviado no próprio navegador. |

## Defeito

**D1. O primeiro tile corta a meta do dia (❌ na rodada 1, média; corrigido, ver "Rodada 2").**

Repro: `pnpm web`, 390 × 844, en. Com uma quest nas semanas 1 a 3 (por exemplo `water` no Dia 1), Hoje → toque em
"Drink water". O tile "TODAY" mostra "One glass …". No Dia 23 com energia baixa, "Social media limit" mostra "Stay
withi…". Em pt-BR a 375, "Ficar dentr…"; em pt-BR a 390, a meta normal de ontem ("até 240 min") sai "até 240 …".
Medido no elemento do valor: 88 pt de largura, `-webkit-line-clamp: 2`, Unbounded 18 px, `scrollHeight` 96 contra
`clientHeight` 48 (o texto pede 4 linhas e o tile mostra 2). Os horários ("at 06:46") e números curtos cabem.

Hipótese: `src/ui/components/StatTile.tsx:24` mostra o valor em `heading` (Unbounded 18/24) com
`numberOfLines={MAX_VALUE_LINES}` (2), num tile que tem um terço da largura; `src/features/quest/QuestDetailTiles.tsx:22`
passa a versão mínima por extenso ou a meta com unidade (D310). Em fonte display cabem uns 8 caracteres por linha, e as
versões mínimas do catálogo passam disso na maioria. O artboard só mostra "15" nesse tile. O texto inteiro continua no
rótulo de acessibilidade e, no caso da mínima, no card "Versão mínima" logo abaixo, então a informação não some. Mesmo
assim a "meta de hoje", que é o motivo da tela, fica cortada justamente nas três primeiras semanas de cada quest.
Correções possíveis: o tile do dia ocupar a linha inteira (com Semana e XP lado a lado abaixo), ou o valor desse tile
usar `bodyStrong` quando o texto for longo. Não corrigi.

## Observações (sem falha)

- **"Em andamento" não é lido (corrigido na rodada 2).** Cada linha de "Meta por semana" é um elemento com `accessibilityLabel` próprio
  (`QuestWeekGoals.tsx:27-28`), e o texto de `useQuestDetailText.ts:108-118` não inclui "em andamento". Quem usa leitor
  de tela ouve "Semana 4: 5 páginas, 3×, 1 de 3 feitas" sem saber que é a semana atual. Severidade baixa.
- **Rótulos do link em en (corrigido na rodada 2).** O link do Insight se anuncia "Show the history of …" (`insight.history.pickA11y`) e o do
  detalhe "See the history of …" (`quest.detail.historyA11y`). Em pt-BR os dois dizem "Ver o histórico de". Só estilo.
- **"Vale" em dia só leitura.** Anteontem e amanhã mostram "WORTH +35 XP", embora o rodapé não exista. O plano não pede
  outra coisa (D309).
- **Mês sem a célula "Hoje".** Quando a quest não está agendada hoje, o dia de hoje aparece como "sem a quest" e a
  legenda "Hoje" fica sem correspondente no mês. É a R178 como está.
- **O voltar rola junto com a cena.** No iPhone SE, ao rolar até o fim da tela da quest, o botão de voltar sai da
  tela com o topo. O artboard não rola, então não há referência.
- **Dado produzido pelo console.** Depois de recuar o programa, a conclusão de `reading` em 11 de nov. caiu num dia sem
  agenda: o mês a pinta de laranja e "Feitas" a conta, mas a taxa não. Pela interface isso não acontece com quest fixa,
  porque o card não aparece fora da agenda.

## Comparação com o protótipo

Comparei pelo código do `QuestDetail.dc.html` e do `QuestHistory.dc.html`. Batem com o medido: hero de 300 com o
conteúdo subindo 40, tiles em três colunas com rótulo em mono 11, valor em Unbounded 18/24 e XP em dourado, card da
versão mínima, faixa com células de 28 e raio 8, feita laranja, falta tracejada `#a39a8c` e hoje com borda creme de
2 pt. Diferenças já decididas no plano: título em 24 pt (D308), selo opaco com "seguidas" (D318), linha de estado do
dia (D311), "Vale" em vez de "Ganho" antes de concluir (D309). Diferenças que o plano não cita: o "Concluir" tem 44 pt
de altura (o artboard pede 48), herdado do `Button`; e o valor do primeiro tile no artboard é um número curto, o que
esconde o problema do D1.

## Roteiro manual no iPhone

É a P16 do `docs/PENDING.md`, sem mudança:

1. `pnpm start`, ler o QR e abrir a Hoje. Tocar no texto de um card: a tela da quest abre com a cena por trás da barra
   de status e o botão de voltar abaixo do relógio, sem encostar no recorte (I1).
2. Rolar até o fim: o rodapé com Concluir e "Pular hoje" fica acima do indicador de início (I2).
3. Arrastar da borda esquerda para a direita: volta para a Hoje (I3).
4. Abrir de novo e tocar em Concluir: o "+XP" sobe sem engasgo e a Hoje volta com a quest em Feitas (I4).
5. Abrir outra quest, tocar em "Pular hoje", escolher um motivo e "Pular": volta para a Hoje com a quest em Puladas
   (I5).
6. "Ver histórico": o mês aparece inteiro, sem corte nas colunas; as setas trocam de mês (I6).
7. Com o VoiceOver: focar o texto de um card, ouvir "Toque para abrir a quest. Toque e segure para pular.", tocar duas
   vezes para abrir, voltar e usar o rotor para achar a ação "Pular …" (I7).
8. Segurar o texto de um card sem VoiceOver: abre a folha de pular, sem abrir a tela da quest (I8).

No passo 1, vale olhar o tile "Hoje" de uma quest nas três primeiras semanas: no navegador ele corta (D1), e no iPhone
a fonte é a mesma.

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | en a 390 em todo o fluxo e a 375 no detalhe; pt-BR a 375 (detalhe, histórico, Insight, Hoje) e a 390 (detalhe de ontem). |
| iPhone SE × padrão | 375 × 667 e 390 × 844, `scrollWidth` igual à janela; D1 aparece nos dois. |
| Primeiro uso × programa em andamento | Dia 1 pelo questionário; Dias 3, 4 e 5 pelo relógio; Dia 23 com o programa recuado e revisões inseridas. Sem migration. |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde. |
| Navegador × Expo Go | Só navegador. O Expo Go fica no roteiro acima (I1 a I8). |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` em segundo plano e guardei o PID. No fim,
  matei pelo PID o `pnpm web`, o `pnpm` intermediário e o `expo start`; `lsof -ti tcp:8081` saiu vazio. Nenhum `pkill`
  nem `killall`.
- Sessão `qd` do `agent-browser` com perfil em disco temporário, fechada no fim (`session list` sem sessão ativa) e o
  perfil apagado.
- Ferramenta: o Chrome da sessão reiniciou duas vezes no meio da passada, voltando em `about:blank` e perdendo a
  viewport; o perfil em disco guardou o banco, então bastou reabrir a URL. Depois de cada carga a aba precisou de
  `tab t1` para ficar em primeiro plano. O `network route` não interceptou os assets do Metro
  (`/assets/?unstable_path=…webp`): a imagem chegou com status 200 nas três tentativas de padrão. Para o E1, desviei o
  setter de `HTMLImageElement.prototype.src` no console e naveguei pelo roteador com `pushstate`, sem recarregar.
- Arquivos do app alterados só durante as mutações (`src/i18n/en.ts`, `src/engine/insight/quest.ts`,
  `src/engine/insight/rates.ts`, `src/engine/constants.ts`, `src/engine/insight/calendar.ts`), restaurados e
  conferidos com `cmp`.
- Screenshots em `docs/features/quest-detail/test/e2e/` (descartados pelo `.gitignore`), de `01-today-en-390.png` a
  `23-detail-yesterday-ptbr-390.png`. O que mostram está descrito acima e nos critérios.

## Estado alterado

- Testes novos no working tree: um caso em `src/features/quest/__tests__/questDetailText.test.ts` e um em
  `src/engine/__tests__/questScreens.test.ts`.
- Banco do navegador da sessão `qd` (perfil temporário, apagado): um programa do questionário, `plan_weeks` com
  `reading` a 3× por semana, duas âncoras trocadas, programa recuado 22 dias com 15 linhas fictícias em
  `weekly_reviews`, check-in `low`, conclusões e pulos feitos e desfeitos, relógio adiantado 3 dias. Nenhum dado de
  saúde real foi lido ou copiado.

## Lacunas

| Lacuna (herdada do `review.md` ou desta passada) | Veredito |
|--------------------------------------------------|----------|
| `weekGoalA11y` sem teste | Fechada: caso novo, com mutação que morde; na rodada 2, mais um caso para a semana em andamento. |
| R211 a R217 | Fechadas antes; nesta passada, 4 mutações provaram que os testes pegam regressão. A borda do `inProgress` não era pega e ganhou caso (fechada). |
| Hooks de tela (`useQuestDetail`, `useQuestDetailActions`, `useQuestHistory`) | Fora de escopo (sem teste unitário na v1); cobertos pela passada (T3 a T12). |
| Componentes novos de `src/ui` | Fora de escopo; cobertos pela passada. O `StatTile` falhou no T14 (D1). |
| Fixtures `life-reset-run-1/2` | Fora de escopo: ainda não existem. |
| "+12 XP" depois de 21 conclusões, na tela | Aberta: não produzida; o motor cobre (R213). |
| D305 (card não abre com a Hoje gravando) | Aberta (E2): não medida. |

## Etapa anterior

O `STATE.md` tem o `review` em `in-progress`, com o plano de 25 commits esperando aprovação e nada commitado. É o gate
que o orquestrador do `/review` deixou aberto nesta rodada autônoma; não mudei o status dele.

## Rodada 2: reteste do D1

Reteste pedido depois da correção do revisor (itens 15 e 16 do "Verificar no `/test`" do `review.md`): o tile do dia
ganhou uma linha própria em `QuestDetailTiles.tsx`, o `StatTile` perdeu o limite de linhas, a semana atual passou a ser
lida com "em andamento" (chave `quest.history.weekA11yInProgress`) e o link do Insight em en virou "See the history of
{{quest}}". Mesmo workspace e mesma branch, nada commitado.

O item 15 pede `water` e `screen_time`. Não existe quest `screen_time` no catálogo (`rg screen_time src` não acha
nada); usei `social_media`, que é a quest de "até 240 min" citada no repro, e `steps` como terceira.

| Medida | Resultado |
|--------|-----------|
| `pnpm test` | 45 arquivos, 1085 testes, todos passando (1084 da rodada 1, mais o caso novo) |
| `pnpm typecheck` e `pnpm check` | saída 0; "Checked 330 files … No fixes applied" |
| Tile do dia, semanas 1 a 3 (Dia 1), 4 combinações de idioma e tamanho | "Um copo de água", "Ficar dentro do limite de hoje", "One glass of water", "Stay within today's limit": texto do DOM igual ao exibido, `-webkit-line-clamp: none`, `text-overflow: clip`, nenhum elemento com `scrollHeight` ou `scrollWidth` maior que o visível. Só "Ficar dentro do limite de hoje" a 375 ocupa 2 linhas, inteiras |
| Tile do dia, semana 4 (programa recuado 22 dias, revisões inseridas) | "2 L", "até 240 min", "up to 240 min", "8.712 passos", sem corte, em 375 e 390 |
| Tile do dia, semana 4 com energia baixa | "Stay within today's limit" e "One glass of water" com "Worth +17 XP", sem corte, em 375 e 390 |
| Disposição | Tile do dia com 317 pt (375) e 332 pt (390) de largura numa linha própria; "Semana N" e "Vale" lado a lado embaixo, com 142 e 149 pt |
| `scrollWidth` | igual à janela em todas as telas medidas (detalhe, histórico, Perfil, Insight) |
| Perfil (`ProfileStats`) | "LEVEL", "TOTAL XP" e "STREAK" com 83 × 42 a 375 e 88 × 42 a 390, sem corte, en e pt-BR |
| Histórico | "Feitas", "Taxa", "Sequência" com as mesmas medidas, sem corte; meta por semana longa ("Stay within today's limit · 7× · 0/7") quebra em duas linhas inteiras |
| Item 16 | Semana atual lida "Semana 4, em andamento: 2 L, 7×, 0 de 7 feitas" e "Week 4, in progress: up to 240 min, 7×, 0 of 7 done"; semanas fechadas "Semana 1: Um copo de água, 7×, 0 de 7 feitas" |
| Link do Insight em en | "See the history of Drink water" (e as outras quatro), igual ao do detalhe |

Teste criado: caso "a semana atual é anunciada como em andamento" em
`src/features/quest/__tests__/questDetailText.test.ts`, nos dois idiomas. Para conferir que ele pega regressão, troquei
o `t(week.inProgress ? "quest.history.weekA11yInProgress" : "quest.history.weekA11y", …)` de `useQuestDetailText.ts`
por `t("quest.history.weekA11y", …)`: o caso falhou ("Semana 4: 15 repetições, …" em vez de "Semana 4, em andamento:
…"). Restaurei o arquivo e conferi com `cmp`.

Veredito: D1 corrigido, T14 ✅. Observação "em andamento" e rótulo do link em en também corrigidos. Os 🔒 continuam os
mesmos (E2 e P16).

Ambiente da rodada 2: a 8081 estava livre; subi `CI=1 pnpm web`, guardei o PID e no fim matei o `pnpm web`, o `pnpm`
intermediário e o `expo start` pelo PID; `lsof -ti tcp:8081` saiu vazio. Sessão `qd2` do `agent-browser` com perfil em
disco temporário, fechada (`session list` sem sessão ativa) e apagada. Banco do navegador com um programa novo do
questionário (`water`, `social_media`, `wake_on_time`, `in_bed_on_time`, `steps`), recuado 22 dias com 15 linhas
fictícias em `weekly_reviews` e um check-in `low`. Nenhum dado de saúde real. Screenshots `r2-*.png` em
`docs/features/quest-detail/test/e2e/`. Arquivo do app alterado só durante a mutação, restaurado.
