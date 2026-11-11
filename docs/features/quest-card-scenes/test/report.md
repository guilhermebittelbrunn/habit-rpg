# Relatório de testes: quest-card-scenes

Passada do `/test` numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch
`guilhermebittelbrunn/cycle-app-delivery` (não protegida). Nada foi commitado e nenhuma branch foi criada. Critérios
item a item em [`criterios-aceite.md`](criterios-aceite.md).

## Resultado

| Status | Quantidade | Itens |
|--------|-----------|-------|
| ✅ | 18 | T1 a T10, T11a, T12, T14, U1 a U5 |
| ❌ | 1 | T11b (o fundo do onboarding some por um quadro ao trocar de pergunta; severidade baixa) |
| 🔒 | 7 | T13 (cenas espelháveis fora dos planos gerados), I1 a I6 (só no iPhone) |

No navegador, o card novo funciona como o plano descreve, nos dois idiomas e nos dois tamanhos. A única falha vem de
um código que esta entrega não tocou (o `key` da tela de perguntas) e só ficou visível agora que o fundo tem imagem;
o plano já a encaminha para a `onboarding-polish`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes) | 42 arquivos, 995 testes, todos passando |
| `pnpm test` (depois) | 43 arquivos, 1003 testes, todos passando, saída 0 |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | saída 0, "Checked 302 files … No fixes applied" |
| `pnpm exec vitest run src/features/today/__tests__/questText.test.ts` | 8 passed |

Teste criado: `src/features/today/__tests__/questText.test.ts`. Ele substitui o `react-i18next` por uma instância
do i18next carregada com os dicionários reais e chama o `useQuestText` como função (o hook e os que ele usa só
chamam `useTranslation`). Prova a regra "frequência só abaixo de 7×" (1×, 2× e 6× aparecem; 7× não), o texto em
en e a linha de metadados: ordem meta do dia, frequência, estado; versão mínima no lugar da meta; motivo do pulo ou
"Pulada"; quest de sim ou não só com o estado. Para conferir que o teste pega regressão, troquei `<` por `<=` na
regra: 5 dos 8 falharam. Restaurei o arquivo e conferi com `cmp`.

Os casos de referência `life-reset-run-1/2` ainda não existem (P1 aberta); esta entrega não mexe em regra do motor.

## Verificar no `/test` (lista do `review.md`)

| # | Afirmação | Veredito |
|---|-----------|----------|
| 1 | Recorte no DOM bate com o `coverFrame` | Confirmado. `push_ups` (y 0,4): `top` −29,33 em 341 × 154, igual ao calculado. `wake_on_time` (y 0,28): −20,53 e −17,72. Caixa mais alta que 3:2: `left` −8 com 342 × 228. `walk_run` não apareceu em nenhum plano; o foco x 0,72 só tem a prova do teste unitário. |
| 2 | `aria-checked` e `aria-busy` chegam ao DOM | Confirmado. `aria-checked="true"` só na feita, `"false"` em A fazer e na pulada; `aria-busy="true"` durante a gravação, registrado por `MutationObserver`. |
| 3 | Toque longo de cerca de 800 ms abre o seletor e não abre durante uma gravação | Confirmado. 850 ms abre, 150 ms não. Com as escritas atrasadas em 3 s, o toque longo em outro card não abriu. |
| 4 | Card liso com `missing.webp` e com `null`, em A fazer | Confirmado. Fundo `rgb(26, 22, 19)`, sem imagem, sem véu, mesmo layout; concluir e desfazer funcionam. |
| 5 | Frequência só em quest não diária | Confirmado. "3× a week", "6× a week", "2× a week" e "3× por semana"; nada nas de 7×. |
| 6 | `mix-blend-mode: saturation` e `isolation: isolate` na feita e na pulada | Confirmado no navegador: saturação 0,7 em `rgb(163, 154, 140)`, escurecimento 0,4, grupo isolado; nada disso em A fazer. O efeito no iOS fica 🔒 (I1). |
| 7 | Fundo do onboarding nas 4 telas sem piscar | Derrubado em parte. O fundo está nas 4 telas, mas some por um quadro em 8 de 15 trocas de pergunta e na entrada de cada rota nova (T11b). |
| 8 | pt-BR e iPhone SE, com o card crescendo | Confirmado. Nenhum texto cortado; cards de 230, 212 e 156 em pt-BR a 375. |
| 9 | Dia só leitura sem botão, sem toque longo, texto na largura toda | Confirmado no Dia 1 visto a partir do Dia 3. |

## Defeito

**T11b, fundo do onboarding pisca um quadro (❌, baixa).**

Repro: Ajustes, "Retake the questionnaire". No console, um laço de `requestAnimationFrame` que conta os quadros em
que nenhuma `div` visível tem `background-image` de `assets/illustrations/onboarding/`. Responder as perguntas. Na
segunda passada, 8 das 15 trocas tiveram um quadro sem fundo, sempre o primeiro quadro da pergunta nova. Entrar em
`/result`, `/if-then` e `/plan-review` também deu um quadro sem fundo cada.

Hipótese: `app/(onboarding)/questions.tsx:73` monta `<IllustratedScreen key={question.id} …>`, então cada pergunta
remonta o `SceneBackdrop` (`src/ui/components/Scene.tsx:105`), e o `Image` do `react-native-web` só pinta o
`background-image` depois de resolver a fonte. Tirar o fundo da subárvore com `key` resolveria as trocas de pergunta.
O plano (§7, "Onboarding") já decidiu que a correção vai para a `onboarding-polish`, sem mexer nesta entrega. Não
corrigi.

## Observações (sem falha)

- **Personagem atrás do nome.** Em `social_media`, `wake_on_time`, `in_bed_on_time` e `push_ups`, o personagem fica
  perto do centro e o nome passa sobre a cabeça dele, mais ainda a 375. O texto continua legível por causa do véu.
  A spec fala em personagem na metade direita; a arte atual nem sempre segue isso.
- **Seletor de pular abaixo da dobra.** No iPhone SE, o toque longo no último card abre o seletor abaixo dele, já
  fora da tela; é preciso rolar para ver os motivos. A lista não rola sozinha até o seletor.
- **Bloco de texto focável sem papel no navegador.** O bloco com toque longo vira um elemento com `tabindex="0"`,
  sem `role` nem rótulo, e o teclado não tem como pular a quest. O `review.md` já registrou o mesmo ponto (🟢). No
  navegador isso não pesa; no iPhone, o que vale é a ação do VoiceOver (I2).
- **A cena do card também espera o primeiro layout.** O `SceneImage` só desenha a imagem depois do `onLayout`
  (`frame` nulo antes), então um card recém-montado deve passar um quadro sem cena, como o fundo do onboarding. Não
  medi isso no card. Vale olhar no iPhone ao trocar de aba (I3).
- **Card feito cresce.** Em pt-BR a 375, "Feita" vai para uma linha própria e o card de Acordar passa de 156 para 170.
- **Ferramenta.** `find role … click` em elemento fora da área visível às vezes não faz nada, e uma vez acertou a
  aba Perfil. Com `scrollintoview` antes do clique por ref, funcionou sempre.

## Comparação com o protótipo

Comparei com o card `.qcard` do `docs/design/prototype/Main.dc.html` (linhas 20 a 42 e 68 a 82), pelo código do
artboard. Fundo `#1a1613`, botão aberto creme a 0,12 com borda a 0,35, botão feito `#fc6a00`, selo no alto à
esquerda e botão de 48 embaixo à direita batem com o medido. As diferenças que vi já estão no plano: altura que
cresce com o texto (D248), frase se–então abaixo do nome (D251), sem dificuldade (D252), linha de metadados só com
texto e sem ícones (fora de escopo), nome em 18/24 em vez de 22/26 (D264), véu mais forte (D249) e quest feita por
blend em vez de `filter` (D257). Não achei divergência fora do plano.

## Roteiro manual no iPhone

É o item "Abrir a Hoje com as cenas no Expo Go" (P14) do `docs/PENDING.md`, com dois acréscimos desta passada (o
fim do passo 2 e o passo 7):

1. `pnpm start`, ler o QR com a câmera e abrir a Hoje.
2. Rolar a lista inteira: todo card com cena, texto legível e rolagem sem engasgo (I3). Trocar entre A fazer e
   Feitas e ver se o card pisca sem cena ao aparecer.
3. Concluir uma quest: a cena deve ficar cinza e escura. Se ficar só escura, com a cor ainda visível, o
   `mixBlendMode` não funcionou no iOS (I1).
4. Segurar o texto de um card: o seletor abre logo abaixo. No último card, ver se o seletor fica visível sem rolar.
   Escolher um motivo e desfazer pelo botão.
5. Com o VoiceOver ligado, focar o texto do card, deslizar para cima ou para baixo até a ação "Pular …" e ativar;
   a dica lida deve ser "Toque e segure para pular" (I2).
6. Olhar de perto se alguma cena parece borrada (I4). Só `walk_run` tem 1200 px de largura.
7. Comparar o card de Flexões, se estiver no plano, com o T2: personagem um pouco à direita do centro, nome sobre a
   cabeça (I6).
8. Ajustes, "Refazer o questionário": as 4 telas com fundo; trocar de pergunta e ver se o fundo pisca (I5). Não
   confirmar o plano no fim: voltar e tocar em "Descartar respostas novas".

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | Os dois, a 390 e a 375: rótulos, frequência, motivo, estado e acessibilidade. |
| iPhone SE × padrão | 375 × 667 e 390 × 844; `scrollWidth` igual à janela nos dois. |
| Primeiro uso × programa em andamento | Programa novo no Dia 1, Dia 2 e Dia 3 com conclusões anteriores; questionário refeito por cima de um programa em andamento. Não houve migration, então dado antigo não muda de formato. |
| Com × sem dados de saúde | Não se aplica: a entrega não lê saúde. O onboarding usou o provider simulado. |
| Navegador × Expo Go | Só navegador. O Expo Go fica no roteiro acima (I1 a I6). |

## Ambiente

- A 8081 estava livre (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` em segundo plano e guardei o PID.
- Com `CI=1` o Metro não observa arquivos, então para o T9 derrubei o servidor pelo PID e pelos filhos e subi de
  novo com `CI=1 pnpm web --clear`; repeti depois de restaurar o registro. Três subidas no total.
- No fim, fechei o `agent-browser` (sessão `qcs`), matei o servidor pelo PID e pelos filhos, e `lsof -ti tcp:8081`
  saiu vazio.
- `src/features/illustrations/scenes.ts` foi alterado só durante o T9, com cópia em `/tmp/scenes.ts.qa-backup`;
  restaurado, conferido com `cmp` e com as linhas 52 e 64 de volta a `socialMediaScene` e `balancedMealScene`.
  Cópia apagada. `src/features/today/useQuestText.ts` foi alterado por segundos no teste de mutação e restaurado da
  mesma forma.
- Screenshots em `docs/features/quest-card-scenes/test/e2e/` (descartados pelo `.gitignore`), de
  `01-onb-q1-en-390.png` a `23-pushups-en-390.png`. O que eles provam está descrito acima.

## Estado alterado

Só no banco do navegador da sessão `qcs` (perfil temporário do Chrome, descartado ao fechar): dois programas criados
pelo questionário, o segundo por cima do primeiro; conclusões e pulos feitos e desfeitos; relógio deslocado por
`localStorage` (`hrpgClockOffsetMs`, até 3 dias). Nenhum dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna (herdada do `review.md` ou desta passada) | Veredito |
|--------------------------------------------------|----------|
| Regra "frequência só abaixo de 7×" no hook, sem teste | Fechada: `questText.test.ts`, 8 testes. |
| `QuestCard` e `SceneImage` sem teste unitário | Fora de escopo: cobertos pela passada no navegador (T1 a T14). |
| Regra nova do motor sem teste | Não existe regra nova; a passagem de `frequency` tem teste (U1). |
| Recorte de `walk_run` (foco x 0,72) no DOM | Aberta: a cena não entrou nos planos gerados. A fórmula está coberta pelo teste unitário. |
| Cenas espelháveis (T13) | Aberta: nenhuma entrou nos planos gerados. |
| Contraste medido por pixel no card | Aberta: a passada só olhou os screenshots; a medição do plano (§7.1) continua sendo a referência. |

## Etapa anterior

O `STATE.md` ainda tem o `review` em `in-progress`, com o plano de 13 commits esperando aprovação e nada commitado.
É o gate que o orquestrador do `/review` deixou aberto nesta rodada autônoma; não mudei o status dele.
