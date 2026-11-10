# Relatório de teste: illustrations (F8, Ilustrações, modo degradado)

Teste feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário, no workspace `jerusalem`
(`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi commitado e o
índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** 22 critérios ✅, nenhum ❌ e 9 🔒 (todos do iPhone, P13). Nenhum defeito no código do app. A
suíte passa inteira (981), e os nove itens da lista "Verificar no `/test`" foram medidos. Com o registro vazio, a
Hoje, o onboarding e o Insight ficam como antes, com os ícones dos pilares a mais. Uma observação de visual (o véu
sobre imagem clara) e o risco da remontagem do fundo do questionário ficam registrados abaixo para a P13.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 92 a 102 pronto e nenhum commit feito. É o
gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 40 passed (40)`, `Tests 981 passed (981)` |
| `pnpm exec vitest run src/features/illustrations` | `Tests 7 passed (7)` |
| `pnpm typecheck` | `tsc --noEmit`, saída 0 |
| `pnpm check` | `Checked 296 files in 89ms. No fixes applied.` |
| `vitest run src/features/illustrations` com arquivos temporários | ver T9, T10 e E4 nos critérios |
| `pnpm test` (fim, depois da limpeza) | `Test Files 40 passed (40)`, `Tests 981 passed (981)` |

### Testes criados

Nenhum. Os 7 testes de `scenes.test.ts` cobrem as regras do registro (R202, R204, R206, R208), e a passada com
arquivos temporários mostrou que cada guarda reprova o caso certo com a mensagem certa. Componentes e ícones não têm
teste unitário na v1 (`AGENTS.md` § Testes). A comparação do README com o catálogo (T16) rodou como teste temporário,
apagado em seguida: ela prenderia um arquivo de documentação ao `pnpm test`, e a regra R207 continua sendo da revisão.
Nenhum teste existente foi removido, desativado ou afrouxado.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| V1. Suíte 981, 7 em illustrations | Confirmado | 40 arquivos, 981 testes; `src/features/illustrations` com 7. |
| V2. Guardas de arquivo (T9, T10) | Confirmado | `water.png`, `watr.webp`, `water.webp` sem ligar, 120 000 B ligado e ligado sem arquivo: cada um reprova o teste esperado citando o arquivo. 100 000 B passa. Também na pasta do onboarding (E4). |
| V3. Fundo piscando entre perguntas | Confirmado em parte | O fundo remonta a cada pergunta (o `<img>` muda). No web, 1 quadro sem fundo em duas de três trocas (14 ms e 10 ms) e nenhum na terceira. A percepção no iPhone fica 🔒 (I8). Recomendação abaixo. |
| V4. Lista por semana igual à da F5 | Confirmado | Sem ícone, rótulo em 33 px, `nowrap` com reticências. A 230 px, a estrutura nova e a antiga mediram igual com o rótulo cortado (E2). |
| V5. Faixa 2,5:1 e contraste do nome | Confirmado | 2,500 a 390 e 375, pt-BR e en; nome sobre `rgb(60, 57, 54)` com 9,10:1. |
| V6. Fundo parado e rodapé opaco | Confirmado | A 375 × 300 a tela rolou 123 px e o fundo ficou em `top: 0`; rodapé `rgb(12, 10, 8)`. |
| V7. `uri` inexistente no card | Confirmado | "Drink water" voltou ao card liso com as medidas do T1. |
| V8. Botões com 44 pt ou mais | Confirmado | Todos os botões dos cards com faixa medem 44 de altura. |
| V9. Limpeza | Confirmado | `cmp` sem diferença, `__qa__/` apagada, `assets/` só com README e `.gitkeep`. |
| Requisito central: registro vazio igual ao de antes | Confirmado | Nenhum `<img>` nem gradiente na Hoje e nas 5 rotas do onboarding; cards com as medidas da F3; screenshots comparados com `f2-resultado-se-en-375`, `f3-today-quests-en-390` e `f5-insight-taxas-ptbr-390`. |
| Só no iPhone | 🔒 | Roteiro abaixo (I1 a I9). |

## Defeitos

Nenhum.

## Observações (não são defeitos)

- **Véu claro sobre imagem branca.** Com a imagem branca lisa, o véu de `SCENE_SCRIM_OPACITY` 0,85 vira uma faixa
  cinza `rgb(60, 57, 54)` atrás do nome, mais clara que o resto do card (`rgb(26, 22, 19)`). A base da faixa fica
  com uma borda visível onde começa a frase. O contraste do nome passa com folga (9,10:1), e a imagem branca é o pior
  caso artificial: o README pede os 40% de baixo da cena escuros. Severidade 🟢. Vale olhar de novo na P13, com
  arte real; se a borda incomodar, a hipótese de correção é levar a última parada do `Fade` e o véu a opacidade 1
  (ou subir a constante, que é provisória pela Q90).
- **Remontagem do fundo do questionário (V3).** O `key={question.id}` remonta o `SceneBackdrop` a cada pergunta.
  No web a imagem volta em até um quadro porque está em cache; no iPhone pode demorar mais. Recomendo seguir a R1 do
  `review.md` só se o I8 mostrar a piscada: tirar o `key` da `IllustratedScreen` e pô-lo num `View` dentro dela,
  voltando a rolagem ao topo de outro jeito. Hoje o registro vai vazio e nada pisca.
- **Contraste do texto cinza com fundo.** O rótulo cinza `#A39A8C` sobre o fundo de tela com a imagem branca ficou
  em 4,81:1 no pior pixel ("simulated" na saúde, "Escolha uma ou mais" no questionário). Passa com pouca margem. Como
  nenhuma imagem é mais clara que o branco, o véu de 0,85 garante esse piso para qualquer arte.
- **Receita do `balanced_meal`.** A troca na revisão do plano só oferece quests do mesmo pilar, e mudar "How do you
  eat?" não pôs a refeição no plano. Ela entrou pelo console. Vale como receita para a próxima passada.
- **Ferramenta.** `find role button click --name "Continue"` na `/health` acertou o botão da tela anterior, escondida
  na pilha; com o ref do snapshot funcionou. Um `history.back()` na primeira pergunta saiu do app para `about:blank`;
  `agent-browser forward` voltou.

## Evidências

Os números estão nos critérios; em resumo:

- **Registro vazio.** `/questions`, `/health`, `/result`, `/if-then` e `/plan-review` sem `<img>` visível nem
  gradiente, `scrollWidth` 390. Hoje com 5 cards de 343 de largura, `padding` 16, nome a 17 px do topo, botões
  151 × 44.
- **Ícones.** 7 por tela no resultado e no Insight, 20 × 20, foco em `#D9A43F`, os outros em `#A39A8C`, todos em
  `aria-hidden`. Na lista por semana, nenhum. No Dia 1, "As taxas aparecem depois do primeiro dia do programa." nos
  dois cards, sem ícone.
- **Card com imagem.** Faixa de 341 × 136,4 (390) e 326 × 130,4 (375); nome sobre `rgb(60, 57, 54)`, 9,10:1. A 240 e
  200 px a faixa cresceu para 104 e 152 com 3 e 5 linhas. "Concluir" levou o XP a 35 e "Desfazer" de volta a 0.
- **Falha de carga.** `GET /qa-missing-scene.webp` com 200 (HTML); card liso de 343 × 222.
- **Tela com imagem.** Fundo de 390 × 844 e 375 × 667, `pointer-events: none`; título e introdução com 10,61:1, cinza
  com 4,81:1; rodapé opaco; checkbox clicável através do fundo.

Screenshots em `docs/features/illustrations/test/e2e/` (descartados pelo `.gitignore`), de
`01-questionario-vazio-en-390.png` a `27-insight-vazio-ptbr-375.png`. Cópias em `.context/screens/`:
`f8-resultado-icones-pilares-en-390.png`, `f8-hoje-faixa-teste-ptbr-375.png` (card com a imagem de teste) e
`f8-insight-icones-ptbr-390.png`.

## Roteiro manual no iPhone (P13)

Depois de gerar as imagens da P13 e ligá-las no registro (passo a passo no `assets/README.md`), rodar `pnpm start` e
abrir no Expo Go:

1. Abrir a Hoje. Cada card com cena mostra a imagem no topo, inteira, com o nome legível embaixo (I1, I2). O card
   não dá um salto de altura ao aparecer (I6).
2. Rolar a Hoje de cima a baixo duas vezes, com 7 cards ilustrados. A rolagem não engasga e o app não fecha (I3).
3. Olhar um card de perto: a cena não fica borrada nem serrilhada (I4).
4. No iPhone SE, ao ar livre, ler o nome de cada quest sobre a cena (I5).
5. Ajustes → "Refazer o questionário". Na primeira pergunta, o fundo cobre a área da barra de status (I7). Responder
   5 perguntas seguidas olhando o fundo: ele não some nem pisca entre uma e outra (I8). Se piscar, anotar e seguir a
   R1 do `review.md`.
6. Seguir até a tela de saúde e o resultado: as imagens aparecem logo ao abrir cada tela (I9). Não confirmar o plano
   no fim, porque isso abre um ciclo novo; sair pelo "voltar".

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador nas faixas, no resultado, na saúde, no questionário e no Insight. |
| iPhone SE × padrão | Feito no navegador (375 × 667 e 390 × 844), mais 240, 230 e 200 px para os limites. No aparelho, I5. |
| Primeiro uso × programa em andamento | Primeiro uso no onboarding; programa no Dia 3 e no Dia 1 (Insight vazio); questionário refeito com programa em andamento. |
| Com × sem dados de saúde | A F8 não lê saúde; a tela de saúde mostrou os dados simulados com e sem fundo. |
| Navegador × Expo Go | Tudo acima no navegador com PNG; WebP, gradientes nativos e desempenho só no roteiro (I1 a I9). |

## Ambiente

- Porta 8081 livre no início (`lsof -nP -iTCP:8081 -sTCP:LISTEN` vazio).
- Subi `pnpm web` sem `CI=1`, para o Metro recarregar as edições do registro: PID 94571, filho 94599, servidor 94624
  escutando na 8081. No fim, `kill -TERM` nos três; o `ps` não achou nenhum e `lsof -nP -iTCP:8081 -sTCP:LISTEN`
  saiu vazio. Sessão `f8` do `agent-browser` fechada.
- Imagens de teste geradas por um script Node local (PNG branco liso, sem download), em
  `assets/illustrations/__qa__/`. Registro copiado para `/tmp/scenes.ts.qa-backup` antes de editar, restaurado,
  conferido com `cmp` e a cópia apagada. `__qa__/` apagada.
- `git status --porcelain -uall assets/`: `assets/README.md` e os três `.gitkeep`. Nenhum arquivo de imagem novo fora
  de `docs/features/**/test/e2e/`.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Componentes de cena e ícones sem teste unitário | Fora de escopo (v1 sem teste de componente); coberta no navegador (T1 a T8, T13). |
| Nenhum teste confere a proporção da imagem | Aberta. A faixa mede 2,5:1 no navegador; o arquivo em si só pode ser conferido quando a P13 trouxer imagens. |
| T1 e T2 pixel a pixel | Fechada no nível de DOM e medidas, com comparação visual aos screenshots da F2, F3 e F5. |
| T4 com dia fechado | Fechada: Insight no Dia 3 com ícones e no Dia 1 com o texto vazio. |
| T5 a T7 contraste, T6 crescimento, T8 no card, T13 botões | Fechadas (critérios). |
| Itens só do iPhone do handoff | Abertas: roteiro I1 a I9 (P13). |
| Fixtures `life-reset-run-1/2` | Fora de escopo: P1 aberta; a F8 não muda o motor. |

## Estado alterado

Só no banco do navegador da sessão `f8`, descartado ao fechar: um programa com `balanced_meal` acrescentado pelo
console e as datas recuadas 2 dias, e um rascunho do questionário refeito. Nenhum dado de saúde real. Os únicos
arquivos do repositório alterados por este teste são os de `docs/features/illustrations/test/` e o `STATE.md`.
