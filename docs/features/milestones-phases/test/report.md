# Relatório do `/test`: troca de fase e fim do ciclo (milestones, fatia 2)

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida).
Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua com as 3 renomeações de
spec da auditoria. Critérios em [`criterios-aceite.md`](criterios-aceite.md).

Resultado: 20 critérios ✅, 0 ❌, 3 🔒 (VoiceOver, `0009` no SQLite nativo, relógio real) e 1 fora desta fatia (a
passagem das quests para o ciclo 2, MP-Q1, fatia 2c). Um achado visual de baixa severidade (A1).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 72 passed (72)`, `Tests 1536 passed (1536)`. Confirma o número do handoff |
| `pnpm test` (fim) | `Test Files 72 passed (72)`, `Tests 1536 passed (1536)` |
| `pnpm typecheck` (fim) | saída 0 |

A suíte inclui `phases.test.ts` (20), `cycle.test.ts` (15), `showMilestoneScreen.test.ts` (8) e os testes de dados e
backup desta feature. Nenhum teste existente foi removido, desativado ou afrouxado.

### Testes criados

Nenhum. As regras do motor (MP-R1 a MP-R5, MP-R7, MP-R8) já têm um teste nomeado por regra, com os limites 21/22,
44/45, 66/67 e 70% exato. Migration, repositório e backup têm teste contra o adapter em memória. O que ficava sem teste
são o `useMilestoneScreens` e o `useMilestoneText.dayLabel`, dois hooks; a v1 não tem teste unitário de hook, e os dois
foram medidos no navegador (V1 a V3 e V5).

## Verificar no `/test` (do `review.md`)

| # | Item | Veredito | O que foi medido |
|---|------|----------|------------------|
| 1 | Fila depois da revisão (MP-T1, MP-T5) | Confirmado | Dia 22: revisão da semana 3 primeiro; ao voltar, "Habit formed" (Drink water, +200 XP), "Level up" (Level 4) e "New program phase" por último, uma vez |
| 2 | Não repete (MP-T2) | Confirmado em parte | `phase_shown = 'building'`; recarregar e trocar de aba não reabrem. O efeito duplo não foi reproduzido: o app não usa `StrictMode` e o web roda o efeito uma vez |
| 3 | Mudança no meio da leitura (correção da fila) | Confirmado | Dia 67 com "Agora não", depois "Revisar agora" e confirmar: um único `push /cycle-end`; recarregar `/` não reabre |
| 4 | Fase pulada (MP-T3, MP-T4) | Confirmado | Marca nula no Dia 50: só "Consolidação", "DIA 50 · FASE 3 DE 3", "Seguir para o Dia 50". Dia 45 também conferido |
| 5 | Rótulo do Insight (MP-T6) | Confirmado | Sem rótulo no Dia 0; "Day 14 of 66 · Foundation", "Day 22 of 66 · Building", "Dia 45 de 66 · Consolidação", "Day 66 of 66 · Consolidation", "Ciclo completo" / "Cycle complete". Uma linha a 375 em en. Caixa diferente do artboard (A1) |
| 6 | Fim do ciclo (MP-T7 a MP-T9) | Confirmado | Revisão primeiro; com "Agora não" nada abre e o botão não aparece; depois de visto, "Ver o resumo do ciclo" reabre. Nota nova nos dois idiomas |
| 7 | Guarda da rota e "Voltar para a Hoje" (MP-T11) | Confirmado | Dias 30 e 66 pela URL: `/today`. Dia 67 sem pilha: "Voltar para a Hoje" fez `replace /today` |
| 8 | iPhone SE em inglês (MP-T14) | Confirmado | "CONSOLIDATION" com 101,4 pt numa fatia de 111,7 pt, sem reticências; `CycleEnd` rola até "Back to Today" |
| 9 | Leitor de tela (MP-T15) | Confirmado no navegador, 🔒 no VoiceOver | `dialog` "New program phase"; `image` "Phase 2 of 3, Building: day 1 of 23" |
| 10 | Backup (MP-T13) | Confirmado | Exportação no formato 9 com a coluna; importação devolve `consolidation` e nada reabre; arquivo do formato 8 chega com `NULL` e a tela da fase atual aparece uma vez |

## Achados

### A1. Rótulo do Insight sem caixa alta (baixa)

- Repro: qualquer dia de 1 a 67, aba Insight, 390 × 844 ou 375 × 667, pt-BR ou en.
- Esperado pelo artboard `docs/design/prototype/Insight.dc.html:34`: "DIA 14 DE 66 · SEMANA 2", em caixa alta, como o
  rótulo das celebrações.
- Obtido: "Day 14 of 66 · Foundation" / "Dia 45 de 66 · Consolidação", com `text-transform: none`. Cor, fonte e
  tamanho batem com o artboard (`rgb(252, 106, 0)`, JetBrains Mono 11 px).
- Hipótese, não testada: o `eyebrow` do `Screen` (`src/ui/components/Screen.tsx`) não leva o
  `textTransform: "uppercase"` que o `CelebrationScreen` aplica ao seu (`CelebrationScreen.tsx:190`). Como o estilo é
  do React Native e não do DOM, o Expo Go deve mostrar o mesmo que o navegador. Em caixa alta, "DAY 14 OF 66 ·
  CONSOLIDATION" continua cabendo numa linha a 375.
- Não bloqueia: o conteúdo pedido pelo PRODUCT-SPEC (dia e fase) está certo.

### Observações

- **O1. `/cycle-end` pela URL com a revisão pendente.** O 🟢 do `review.md` sobre a guarda da rota não foi
  percorrido. No iPhone a entrada é sempre a Hoje, que espera a revisão.
- **O2. Questionário.** Na primeira passada pelo resumo da jornada, um clique do meu laço de automação levou a
  `/welcome` e deixou um programa sem contrato (`id = 1`); na segunda, "Start today" levou a `/contract` como
  esperado. Não reproduzi nem atribuo ao app: o laço clicava no primeiro botão cujo nome começava com "Start", e a
  feature `journey-summary` está fora deste escopo. O programa 1 ficou no banco do navegador e não interferiu, porque
  todas as telas leem o programa mais recente.

## Evidências

Screenshots em `docs/features/milestones-phases/test/e2e/`, descartados pelo `.gitignore` (conferido com
`git check-ignore`). O que mostram:

- `01-insight-day0-en-390.png`: Insight sem rótulo, card "66-DAY COMMITMENT" com "It starts counting once Day 1 is
  over.".
- `02-insight-day14-en-390.png`: "Day 14 of 66 · Foundation" acima de "Insight", "0% of the plan · goal 70%".
- `03-phase-building-day22-en-390.png`: "DAY 22 · PHASE 2 OF 3", "Building", linha com fundação verde e 1/23 laranja,
  "Go on to Day 22".
- `04-phase-consolidation-day45-ptbr-375.png`: "DIA 45 · FASE 3 DE 3", "Consolidação", duas fases verdes.
- `05-insight-day45-ptbr-375.png`: "Dia 45 de 66 · Consolidação".
- `06-phase-skipped-day50-ptbr-390.png`: só a consolidação, "Seguir para o Dia 50".
- `07-today-day67-deferred-ptbr-390.png`: Hoje com "Revisar agora" e "Começar um ciclo novo", sem o resumo.
- `08-cycle-end-day67-ptbr-390.png`: "DIA 66 · CICLO COMPLETO", tiles 4, 21 e 1, "Compromisso não cumprido: 14% de 70%",
  três quests em formação.
- `09-today-day67-after-ptbr-390.png`: Hoje com "Ver o resumo do ciclo" e "Começar um ciclo novo".
- `10-cycle-end-scrolled-en-375.png`: `CycleEnd` rolado até "Start a new cycle" e a nota.
- `11-phase-consolidation-en-375.png` e `12-phase-building-en-375.png`: as duas telas em inglês no SE.
- `13-cycle-end-empty-en-375.png`: "No habit has formed yet…", "FORMED 0", sem compromisso, "Every quest of the cycle has
  formed or left the plan.".

Medições feitas pelo console: caixas e cores dos rótulos, largura de cada fatia da linha das fases e do texto dentro
dela, histórico de navegação (`pushState`/`replaceState` instrumentados), um observador de mutação que registrou cada
diálogo na ordem em que apareceu, e `programs.phase_shown` lido depois de cada passo.

## Roteiro manual no iPhone

Corresponde à MP-P1 e à MP-P2 do `docs/PENDING.md`. Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

1. Antes de atualizar, Ajustes → "Exportar backup" → salvar no Arquivos (MP-P1).
2. Abrir no Expo Go a versão com a `0009`. O programa em andamento abre como antes, com o mesmo Dia N, streak e XP.
   Se o programa já passou do Dia 22, a tela da fase atual abre uma vez nessa primeira abertura, com o dia de hoje.
3. No Dia 22 do seu programa, abrir o app: a revisão da semana 3 vem primeiro. Confirmar e voltar à Hoje: as
   celebrações da revisão (se houver) e depois "Construção", com "Seguir para o Dia 22".
4. Fechar o app por completo e reabrir: a tela não volta.
5. Deixar o app em segundo plano antes da meia-noite do Dia 21 e voltar a ele depois da meia-noite: a Hoje passa
   para o Dia 22 e segue o passo 3.
6. Com o VoiceOver ligado, na tela da fase: o modal é anunciado como "Nova fase do programa" e a linha das fases é
   lida como uma frase só ("Fase 2 de 3, Construção: dia 1 de 23"). Desligar o VoiceOver.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Construção em en; consolidação nos dois; Insight nos dois; `CycleEnd` nos dois; Hoje do Dia 67 em pt-BR |
| iPhone SE × padrão | Construção e consolidação nos dois tamanhos; `CycleEnd` a 390 e a 375 com rolagem; Insight nos dois |
| Primeiro uso × programa em andamento | Programa do questionário levado do Dia 1 ao 67 pelo relógio; marca nula no Dia 50 imitando quem atualiza no meio do programa; backup do formato 8 |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador. A `0009` nativa, o relógio real e o VoiceOver estão no roteiro acima |

## Ambiente

- A 8081 estava livre no início e no fim e não foi usada. A 8091 estava livre; subi `CI=1 pnpm exec expo start --web
  --port 8091` e anotei os três processos (`pnpm` 76053, `pnpm exec` 76063, `expo start` 76064). No fim matei os três
  pelo PID; `ps` não achou nenhum, e `lsof -nP -iTCP:8091 -sTCP:LISTEN` e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram
  vazios. Nenhum `pkill` nem `killall`.
- Sessão `mp` do `agent-browser`, fechada (`session list`: "No active sessions"). Perfil, init script e scripts de
  medição em `/tmp/mp-qa`, apagados no fim.
- Banco alterado pelo console com o `openDatabase` achado pelo `verboseName` em `__r.getModules()`. Cada troca de dia
  foi feita com `localStorage` e `reload`, sem `open`, então o `Invalid VFS state` não apareceu.
- Nenhum arquivo de código foi alterado nesta etapa, por isso não houve backup em `.context/milestones-phases/` nem
  restauração. Os únicos arquivos novos no working tree são os desta pasta `test/`.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| `useMilestoneScreens` sem teste unitário (herdada) | Fechada no navegador (V1 a V3). Continua sem teste unitário, como todo hook na v1 |
| `useMilestoneText.dayLabel` sem teste (herdada) | Fechada no navegador (V5), nos Dias 0, 14, 22, 45, 66 e 67 |
| Regras do motor desta fatia (herdada) | Fechada: já estava, e a suíte passou |
| Fixtures `life-reset-run-1/2` (herdada) | Fora de escopo: não existem e a fatia não muda plano nem XP |
| Efeito duplo do React em desenvolvimento | Aberta: não reproduzível no web sem `StrictMode`. A fila e a marca gravada antes cobrem o caso por construção |
| `/cycle-end` pela URL com a revisão pendente (🟢 do review) | Aberta, não percorrida; no iPhone a entrada é a Hoje |
| `0009` nativa, relógio real, VoiceOver | Aberta, 🔒: roteiro acima (MP-P1 e MP-P2, já em `docs/PENDING.md`) |
| Quests para o ciclo 2 | Fora desta fatia (2c), MP-Q1 |

## Estado alterado

Banco do navegador da sessão `mp`, apagado com o perfil: dois programas do questionário começando em 13/11/2026 (o
primeiro sem contrato, ver O2), 21 conclusões fictícias de `water`, duas revisões fictícias e 500 XP fictícios, as
revisões das semanas 3, 6 e 10 feitas pela tela, um backup exportado e dois importados, e um rascunho de questionário
criado pelo "Start a new cycle". Nenhum dado de saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito; é o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`.

## Reteste (rodada 2)

Rodada autônoma do `/cycle`, feita junto com o reteste da `art-milestones` e o `/test` da
`baseline-current-frequency`, na mesma sessão de navegador. Mede só o A1, que a rodada 2 do `review.md` corrigiu no
`eyebrow` do `Screen`.

Resultado: A1 ✅.

### Como cheguei aos Dias 14 e 45

Programa criado pelo questionário em 13/11/2026. O relógio foi deslocado 13 e 44 dias pelo init script
(`hrpgClockOffsetMs` no `localStorage`, com `reload`). A revisão pendente abriu sozinha no Dia 14; troquei para o
Insight pelo `router.replace` do expo-router, sem navegar o documento.

### Medidas

| Dia | Viewport | Idioma | Rótulo mostrado | Largura do texto | Linhas |
|-----|----------|--------|-----------------|------------------|--------|
| 14 | 375 × 667 | pt-BR | "DIA 14 DE 66 · FUNDAÇÃO" | 179,4 pt de 328 | 1 |
| 14 | 390 × 844 | pt-BR | "DIA 14 DE 66 · FUNDAÇÃO" | 179,4 pt de 343 | 1 |
| 14 | 390 × 844 | en | "DAY 14 OF 66 · FOUNDATION" | 195 pt de 343 | 1 |
| 14 | 375 × 667 | en | "DAY 14 OF 66 · FOUNDATION" | 195 pt de 328 | 1 |
| 45 | 390 × 844 | en | "DAY 45 OF 66 · CONSOLIDATION" | 218,4 pt de 343 | 1 |
| 45 | 375 × 667 | en | "DAY 45 OF 66 · CONSOLIDATION" | 218,4 pt de 328 | 1 |
| 45 | 375 × 667 | pt-BR | "DIA 45 DE 66 · CONSOLIDAÇÃO" | 210,6 pt de 328 | 1 |
| 45 | 390 × 844 | pt-BR | "DIA 45 DE 66 · CONSOLIDAÇÃO" | 210,6 pt de 343 | 1 |

Em todos: `text-transform: uppercase`, `JetBrainsMono_500Medium`, 11 px, `rgb(252, 106, 0)`, sem reticências
(`scrollWidth` igual ao `clientWidth`). Cor, fonte e tamanho são os mesmos da primeira passada. O texto no DOM continua
"Day 14 of 66 · Foundation"; a caixa alta vem do estilo.

### Evidências

Screenshots em `test/e2e/`, descartados pelo `.gitignore`: `14-reteste-insight-day14-ptbr-375.png`,
`15-reteste-insight-day14-en-390.png`, `16-reteste-insight-day45-en-375.png` e `17-reteste-insight-day45-ptbr-375.png`,
com o rótulo laranja em caixa alta acima de "Insight".

### Ambiente e estado

- Porta 8091 livre no início; subi `CI=1 pnpm exec expo start --web --port 8091` (PIDs 32835 e 32839) e matei os dois
  pelo PID no fim. `lsof -nP -iTCP:8091 -sTCP:LISTEN` e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saíram vazios.
- Nenhum arquivo do app alterado. `Screen.tsx` com MD5 `ca9b0707efcb11d422892dd81b00c7ad` no início e no fim.
- Banco do navegador apagado com o perfil da sessão `bcf`. Nenhum dado de saúde real.

### Lacunas depois do reteste

| Lacuna | Veredito |
|--------|----------|
| A1 (rótulo do Insight sem caixa alta) | Fechada |
| `0009` nativa, relógio real, VoiceOver | Aberta, 🔒 (MP-P1 e MP-P2) |
| Quests para o ciclo 2 | Fora desta fatia (2c), MP-Q1 |
