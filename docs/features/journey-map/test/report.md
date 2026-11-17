# Teste: mapa da jornada dos 66 dias (`journey-map`)

Branch `guilhermebittelbrunn/cycle-command-v3` (não protegida). Rodada autônoma do `/cycle`: nada commitado, nenhuma
branch criada. Escopo medido contra o snapshot `after-vice-shadows`.

Resultado: nenhum defeito encontrado. Os critérios estão em [`criterios-aceite.md`](criterios-aceite.md): 18 ✅ e 2 🔒
(só no iPhone).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 91 arquivos, 2211 testes, todos passando |
| `pnpm test` (final) | 92 arquivos, 2217 testes, todos passando |
| `pnpm typecheck` | `tsc --noEmit`, saída 0 |
| `pnpm check` | "Checked 494 files … No fixes applied" |
| `pnpm exec vitest run src/engine/__tests__/phases.test.ts src/features/illustrations src/i18n src/features/journey` | 17 arquivos, 163 testes passando |

Os 2211 da primeira rodada batem com o handoff. A renomeação do token feita na revisão não mudou nenhum teste.

### Teste criado

`src/features/journey/__tests__/loadJourney.test.ts`, contra o adapter em memória com as migrations e o
`seedProgram` dos testes de dados. Seis testes:

- sem programa não há jornada;
- no Dia 30 do programa o foco é a construção com 9 de 23 dias (e os status `done`, `current`, `next`);
- antes do Dia 1 do programa nenhuma região fica em foco (Dia −2, as três `next`);
- o ciclo seguinte recomeça a jornada na fundação, dia 1 de 21 (dois programas, vale o mais recente);
- o retrato do marcador soma o XP de todos os ciclos e troca de faixa no nível 5 (999 XP dá faixa 1, 1000 dá faixa 2);
- sem XP o marcador usa o retrato da primeira faixa.

Fecha a lacuna herdada de `journeyData` e `loadJourney` sem teste próprio.

## Verificar no `/test` (itens do `review.md`)

| Item | Veredito |
|------|----------|
| Recorte das três artes a 390 × 844 e 375 × 667, com a trilha visível e o texto legível | Confirmado. A trilha aparece nas três faixas, nos dois tamanhos, no card e na tela. Medida da janela na tela a 390: 324 × 184 pt; a fundação (324 × 486) fica deslocada 166 pt para cima, a construção e a consolidação (324 × 216) 14 pt. Conferido também com densidade 3 (iPhone 14 emulado): nítidas |
| Card no Dia 1 e no Dia 30, texto exato em pt-BR e en | Confirmado. "Day 1 · 1 of 21 foundation days" / "Dia 1 · 1 de 21 dias da fundação"; "Dia 30 · 9 de 23 dias da construção" / "Day 30 · 9 of 23 building days" |
| Tela no Dia 30 com passada, atual e futura | Confirmado. Fundação com "Concluída" e "Dias 1 a 21"; construção com borda `rgb(252, 106, 0)`, marcador com anel de 2 px, "VOCÊ ESTÁ AQUI" e barra; consolidação escurecida com "Começa no Dia 45" |
| Depois do Dia 66 | Confirmado. Card com o selo no canto, "Ciclo completo · 66 de 66 dias", barra cheia e sem marcador; tela com as três concluídas e o rótulo "CICLO COMPLETO" |
| Antes do Dia 1 | Confirmado. Sem card no Insight; `/journey` com as três escurecidas e sem rótulo acima do título |
| `/journey` pela URL e voltar | Confirmado com ressalva de ferramenta. A aba nova não abriu o banco (ver Ambiente); usei reload na própria URL `/journey`, que zera o estado do roteador. O "Voltar" levou ao Insight com `history.length` igual antes e depois (8), sinal de `replace` |
| Toque duplo | Confirmado. Dois `click()` no mesmo instante abriram uma jornada só; o voltar do app foi ao Insight |
| Ciclo 2 | Confirmado. Depois de "Começar o próximo ciclo", o card mostrou "Dia 1 · 1 de 21 dias da fundação" |
| en sem corte a 375 | Confirmado. O texto mais longo em en ("Day 50 · 6 of 22 consolidation days") coube numa linha; nenhum texto do card quebrou |
| Card como link para o leitor de tela | Confirmado no web para `role="link"` e `aria-label`; a dica não chega ao DOM (limitação do react-native-web). VoiceOver fica 🔒 |

## Percurso no navegador

Programa criado pelo questionário completo em en, começando "hoje" (17/11/2026), com o contrato de 7 dias e sem
lembretes. Os outros dias vieram do relógio deslocado pelo init script (`hrpgClockOffsetMs` no `localStorage`, com
`reload`).

| Estado | Relógio | Tela, tamanho e idioma | Observado |
|--------|---------|------------------------|-----------|
| Dia 1 | 0 | Insight, en e pt-BR a 390 | Card primeiro, arte da fundação, marcador, "Day 1 · 1 of 21 foundation days" / "Dia 1 · 1 de 21 dias da fundação" |
| Dia 1 | 0 | Jornada, pt-BR 390 | Fundação atual com "VOCÊ ESTÁ AQUI"; construção e consolidação escurecidas com "Começa no Dia 22" e "Começa no Dia 45" |
| Dia 30 | +29 | Insight, pt-BR 390 e en 375 | Construção, 9 de 23; a revisão da semana 4 abriu sozinha e troquei para o Insight pelo `router.replace` |
| Dia 30 | +29 | Jornada, pt-BR 390 e en 375 | Ver tabela acima |
| Dia 50 | +49 | Insight en e pt-BR a 375; Jornada en 375 | "Day 50 · 6 of 22 consolidation days"; fundação e construção com "Completed" |
| Dia 66 | +65 | Insight, pt-BR 375 | "Dia 66 · 22 de 22 dias da consolidação", barra cheia, marcador, sem selo |
| Dia 71 | +70 | Insight e Jornada, pt-BR 390 | Ver tabela acima |
| Ciclo 2, Dia 1 | +70, depois da revisão e do fim de ciclo | Insight pt-BR 390, Insight e Jornada en 375 | Fundação, 1 de 21, marcador `tier_1.webp` |
| Ciclo 2, Dia −2 | +67 | Insight e Jornada (URL direta), pt-BR 390 | Sem card; três regiões por vir |
| Ciclo 2, depois do Dia 66 | +140 | Insight, en 375 | "Cycle complete · 66 of 66 days", selo "Completed" |
| Erro | +140 | Jornada e Insight, en 375 | `BootError` com "Try again"; depois de desfazer a falha, a jornada recarregou |
| Sem programa | +140 | Jornada, en 375 | "Your journey shows up here once the program starts." |

Erro e sem programa foram simulados na memória da página, sem tocar em arquivo: `XpRepository.prototype.total`
trocado por uma função que lança, e `ProgramRepository.prototype.getLatest` por uma que devolve `null`, achados pelo
registro de módulos do Metro e restaurados logo depois.

### Contra o protótipo

Não há artboard da jornada (`docs/design/prototype/` não cita jornada; JM-Q5 do plano). O card segue o padrão
"card" com cena do `docs/SCREENS.md`: rótulo mono em caixa alta, faixa de arte com raio, nome em `title`, progresso
em laranja e a linha "Ver a jornada" com seta. Não achei divergência de hierarquia em relação aos outros cards do
Insight.

## Observações

- **O1. Selo sobre o fim da trilha.** Na região concluída da construção, o selo "Concluída" fica em cima do ponto onde
  a trilha sai da faixa, no alto à direita. A trilha continua visível no resto da faixa. Não é defeito; se o
  artboard vier, dá para mover o foco ou o selo.
- **O2. Tela de erro sem botão de voltar.** O `BootError` da jornada ocupa a tela inteira, sem o cabeçalho com
  "Voltar". No web resta o voltar do navegador; no iPhone, o gesto de voltar da pilha. É o mesmo padrão do histórico
  da quest (`app/quest/[questId]/history.tsx`), então não trato como defeito desta feature.
- **O3. Falha do XP derruba o Insight inteiro.** Confirmei o que a revisão registrou: com `XpRepository.total()`
  lançando, o Insight cai no `BootError`, não só o card. A revisão manteve a decisão.
- **O4. Título da aba no web.** O `title` da rota não muda o título da aba do navegador, que continua "Habit RPG" na
  jornada. Isso só existe no web e vale para as outras rotas também.

## Roteiro manual no iPhone

1. Com o app atualizado no Expo Go e um programa em andamento, abrir o Insight. O primeiro card deve ser "Jornada",
   com a arte da região da fase atual, o retrato no anel laranja e "Dia N · X de Y dias da <fase>".
2. Rolar o Insight de cima a baixo duas ou três vezes. A rolagem não pode engasgar quando o card entra e sai da tela.
3. Tocar no card. A tela "Jornada" abre com as três regiões. Conferir a nitidez das três artes, principalmente a da
   fundação, e se a trilha luminosa aparece em cada faixa.
4. Conferir se o nome "Consolidação" cabe numa linha ao lado do retrato, no card do Insight, quando a fase for a
   consolidação.
5. Voltar pelo botão e pelo gesto de arrastar da borda esquerda. Os dois devem voltar ao Insight.
6. Com o VoiceOver ligado, passar pelo card: deve ler "Jornada: <fase>, dia X de Y. Dia N de 66", dizer que é um link
   e ler a dica "Abre as três regiões da jornada". Na tela da jornada, cada região deve ser lida de uma vez, com nome,
   dias e status.

Esse roteiro é a JM-P1 do `docs/PENDING.md`. Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Card e tela nos Dias 1, 30, 50 e depois do 66 nos dois idiomas; Dia 66 e antes do Dia 1 só em pt-BR |
| iPhone SE × padrão | Card e tela a 390 e 375; textos mais longos medidos a 375 nos dois idiomas |
| Primeiro uso × programa em andamento | Dia 1 recém-criado pelo questionário; Dias 30, 50, 66 e 71 do mesmo programa; ciclo 2 |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador; o iPhone fica no roteiro acima |

## Ambiente

- A 8081 estava livre. Subi `CI=1 pnpm web` (PIDs 72897 `pnpm`, 72900 e 72911 `expo start --web --port 8081`). No fim
  matei os três pelo PID; `ps` não achou nenhum e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saiu vazio. Nenhum `pkill` nem
  `killall`.
- Sessão `jm` do `agent-browser`, com o init script do relógio. Fechada no fim (`session list`: "No active sessions").
- Ferramenta: abrir `/journey` numa aba nova com a primeira aba ainda aberta deu "Couldn't open the app data." (o
  banco OPFS fica preso à primeira aba, como nas rodadas anteriores). Por isso a URL direta foi feita com reload na
  própria aba. Não atribuo isso à feature.
- Scripts auxiliares e recortes ficaram em `/tmp/jm-qa`, fora do repositório, e foram apagados no fim.
- Screenshots `01-…` a `21-…` em `docs/features/journey-map/test/e2e/`, descartados pelo `.gitignore`. O que eles
  mostram está descrito acima.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `journeyData` e `loadJourney` sem teste próprio | Fechada: `loadJourney.test.ts`, 6 testes |
| `useJourneyText` e os componentes sem teste unitário | Fora de escopo (telas sem teste unitário na v1); textos conferidos no navegador nos dois idiomas |
| Peso, pasta e import das artes | Fechada pelos testes de registro, que passam |
| Recorte provisório das artes (JM-Q5) | Fechada no navegador: a trilha aparece nas três faixas; não precisa ajustar o foco |
| Erro ao carregar a jornada | Fechada: provocado no navegador, com recuperação pelo "Try again" |
| VoiceOver e Expo Go | Aberta, 🔒 até o roteiro manual (JM-P1) |

## Estado alterado

Só o banco OPFS do perfil temporário da sessão `jm`, descartado ao fechar. Nada no banco do usuário. Nenhum dado de
saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`.
