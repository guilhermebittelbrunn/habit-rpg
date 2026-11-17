# Relatório de testes: treadmill-session-log

Rodada autônoma do `/cycle` (2026-11-17), sem perguntas ao usuário. Branch `guilhermebittelbrunn/cycle-command-v3`,
não protegida. Nenhum commit, nenhuma branch criada, índice do git vazio (`git diff --cached --stat` sem saída). O
working tree tem oito features empilhadas; este relatório trata só desta, medida contra o snapshot
`after-language-toggle-fix`.

Resultado: 23 ✅, 0 ❌, 3 🔒. Detalhe item a item em `criterios-aceite.md`. Nenhum defeito encontrado no código da
feature.

A etapa `review` está `in-progress` no `STATE.md`, com o plano de commits pronto e "Commits realizados" em branco: o
gate é do orquestrador do `/review`. Marquei só a linha do `test`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 96 arquivos, 2302 testes, todos passando |
| `pnpm test` (final) | 96 arquivos, 2304 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | 505 arquivos, nenhum erro, nenhuma correção |
| `pnpm exec vitest run src/engine/__tests__/sessionLog.test.ts` | 39 testes passando |

Testes criados, em `src/engine/__tests__/sessionLog.test.ts`:

- "SL-R1: na versão mínima, 10 min contam a qualquer velocidade e 9 min a 4,5 km/h não". O critério do plano ("10 min
  conta a qualquer velocidade") não tinha teste próprio.
- "SL-R2: o mesmo registro de 0,8 km passa a contar quando a energia do dia vira baixa". Cobre no motor o `met` que o
  card usa para o texto "Atinge a meta do dia, mas a quest está a fazer".

A escolha do texto do card (`met`, `metTodo`, `short`, `shortDone`) e o `useSessionLogDraft` vivem em tela, que não tem
teste unitário na v1; os dois foram medidos no navegador.

## Critérios

| Item | Status | Meio |
|------|--------|------|
| Sinal de pronto: 2 km com meta de 15 min a 4,5 km/h | ✅ | unit e navegador (pt-BR, 375) |
| Versão mínima: 0,75 km conta, 0,7 não, 10 min em qualquer velocidade | ✅ | unit e navegador (en, 390) |
| SL-R3 distância mostrada | ✅ | unit |
| SL-R4 faixas e campo decimal (SL-T7) | ✅ | unit e navegador, en e pt-BR |
| SL-R5 concluir, só gravar, desfazer | ✅ | unit e navegador |
| SL-T4 abaixo da meta numa feita desfaz e tira o XP | ✅ | navegador, en 390 e pt-BR 375 |
| SL-R6 sem XP próprio | ✅ | navegador e leitura |
| SL-R7 dia difícil, metade do XP | ✅ | unit e navegador |
| SL-R8 e SL-T9 só hoje e ontem | ✅ | unit e navegador (en) |
| SL-R9 e SL-T5 toque único | ✅ | navegador |
| SL-R10 e SL-T6 desfazer apaga o registro | ✅ | unit e navegador |
| Card SL-D7 | ✅ | navegador, en e pt-BR |
| Card com a meta mudada pela energia | ✅ | unit e navegador, en e pt-BR |
| Valores iniciais da folha e troca de modo | ✅ | navegador |
| SL-T10 toque duplo | ✅ | navegador, en e pt-BR |
| Destino depois de salvar | ✅ | navegador |
| Erro ao gravar | ✅ | navegador (gatilho de falha) |
| `0010` sobre banco na versão 9 | ✅ | navegador e unit |
| SL-T11 backup formato 10 e importação da versão 9 | ✅ | navegador e unit |
| B8 inteiro | ✅ | navegador |
| `SkipSheet` e `EnergySheet` | ✅ | navegador |
| SL-T8 iPhone SE | ✅ | navegador, en e pt-BR |
| Acessibilidade no DOM | ✅ | navegador |
| VoiceOver | 🔒 | iPhone |
| Teclado decimal e folha com teclado (SL-P3) | 🔒 | iPhone |
| `0010` no SQLite nativo (SL-P2) | 🔒 | iPhone |

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| Card depois de concluir com um toque com registro abaixo da meta: "Abaixo da meta de …, mas a quest está feita" | Confirmado em en ("Below the goal of 10 min at 4.5 km/h (≈ 0.8 km), but the quest is done") e pt-BR ("Abaixo da meta de 15 min a 4,5 km/h (≈ 1,1 km), mas a quest está feita") |
| Card com a meta mudada pela energia: "Atinge a meta do dia, mas a quest está a fazer" | Confirmado com 0,8 km na semana 4 e energia baixa, nos dois idiomas. O caso inverso (feita pela mínima, energia de volta ao normal) mostrou o texto `shortDone` |
| SL-T1 a SL-T11 nos dois viewports e nos dois idiomas | Confirmados. SL-T1, T3, T5, T6 e T9 em en a 390; SL-T2 em pt-BR a 375; SL-T4, T7 e T10 nos dois idiomas; SL-T8 a 375 nos dois idiomas e a 390 em pt-BR; SL-T11 em en a 390 |
| `inputmode="decimal"` em velocidade e distância, `numeric` no tempo | Confirmado no DOM, nos dois idiomas |
| B8: "1,75" vira "175" | Confirmado |
| `SkipSheet` e `EnergySheet` como antes | Confirmado |
| Toque duplo no Salvar conclui uma vez | Confirmado duas vezes: 1 conclusão, 1 registro, 35 XP |
| `0010` sobre banco na versão 9 sem erro de boot | Confirmado no navegador (banco rebaixado à mão, ver Evidências) |
| SE com o Salvar alcançável | Confirmado: Salvar visível sem rolar nos dois modos; Cancelar pede 14 a 22 px de rolagem no modo de tempo |
| A11y de edição: "Editar o registro de …" | Confirmado no `aria-label` da folha; leitura pelo VoiceOver 🔒 |

## Evidências

Os números de banco saem de `SELECT` feitos na página pelo `openDatabase` do app (`__r(<id>)` do Metro). As posições
saem de `getBoundingClientRect`.

**Onboarding (en, 390).** Questionário com A2 Saúde, B2 Nenhum, B5 Esteira, B6 Nenhum, B7 Esteira em casa, B8
sedentário (altura 175, peso 80, fictícios), S12 todos os dias, início hoje. A Hoje do Dia 1 trouxe "Home treadmill /
Minimal version: 10 min at 4.5 km/h (≈ 0.8 km) / 1× a week".

**Migration.** Com o programa gravado, `DROP TABLE quest_sessions` e `PRAGMA user_version = 9`. Ao recarregar, a Hoje
abriu no Dia 1 com as três quests e "Normal energy"; `user_version` 10 e `quest_sessions` com o índice e o `CHECK`.

**Dia 1 (en, 390).** Tela da quest: "SESSION OF THE DAY / Nothing logged. Completing counts as the day's goal. / Log
session". Folha: "Goal for the day: 10 min at 4.5 km/h (≈ 0.8 km)", campos 10 e 4.5, "Distance: ≈ 0.8 km", "Counts as
done: saving completes the quest.". Sequência medida (conclusões, XP, registro):

| Ação | Resultado |
|------|-----------|
| `dblclick` no Salvar com 0.75 km | 1, 35, 750 m; volta à Hoje com a esteira em "Done" |
| Reabrir | "0.75 km / COUNTS AS DONE / Edit log"; folha "Edit the Home treadmill log" em "Distance only" com 0.75 |
| Undo na tela da quest | 0, 0, sem registro; folha reabre com 10 e 4.5 |
| 5 min a 4.5 | 0, 0, 5/45; "Below the goal of 10 min at 4.5 km/h (≈ 0.8 km)"; tela fica aberta |
| Check na Hoje | 1, 35, 5/45 mantido; card com "…, but the quest is done" |
| Salvar 5 min de novo | aviso vermelho; 0, 0, 5/45 |
| 20 min, depois Undo pela Hoje | 1, 35, 20/45; depois 0, 0, sem registro |
| Check na Hoje sem registro | 1, 35, sem registro; card "Nothing logged" |
| Salvar 10 a 4.5 com a quest feita | "Counts as done."; 1, 35, 10/45; tela fica aberta |

**Semana 4 (semeada).** Programa movido para começar em 27 de outubro, `plan_weeks` 1 a 4 com a esteira em
`goal: 15` (semana 3 com a esteira também no domingo, 15/11), revisões das semanas 1 a 3 com `hold` e um registro de
1,2 km em 15/11. Hoje virou o Dia 22, com a tela da fase "Building". Meta: "15 min at 4.5 km/h (≈ 1.1 km)".

- 0,8 km na distância: "Below the goal: the quest stays to do." e o card "Below the goal of 15 min at 4.5 km/h (≈ 1.1
  km)". Energia baixa na Hoje, reabrir: "Reaches the day's goal, but the quest is still to do".
- Salvar com energia baixa: `minimal` 1, `xp_ledger` quest 12 e start_bonus 5. "Back to the normal plan": card "Below
  the goal of 15 min at 4.5 km/h (≈ 1.1 km), but the quest is done".
- Domingo 15/11: "1.2 km" no card, sem botão, sem Concluir e sem Pular.

**Backup.** Export com `schemaVersion` 10 e `quest_sessions` com a linha de 1200 m. Apaguei a linha, importei o mesmo
arquivo, e ela voltou igual. O arquivo editado para a versão 9 sem a tabela mostrou a prévia "1 cycle / Current cycle:
Oct 27, 2026 to Dec 31, 2026" e importou deixando `quest_sessions` vazia.

**pt-BR a 375.** Tela da quest com "SESSÃO DO DIA / Nada registrado. Concluir vale como a meta do dia. / Registrar
sessão" e o botão "Registrar a sessão de Esteira em casa". Digitação "4.5" vira "4,5" e "6,25" vira "6,2", com
"Distância: ≈ 1,6 km". 2 km no modo de distância: conta e conclui (25 + 10 XP, `minimal` 0). Card "2 km / CONTA COMO
FEITO / Editar registro". Os textos de `shortDone`, `willUndo` e `metTodo` saíram como nos critérios.

**Erro.** Gatilhos `BEFORE INSERT` e `BEFORE UPDATE` em `quest_sessions` com `RAISE(ABORT)`. Salvar 0,8 km com energia
baixa (que concluiria) fechou a folha e mostrou "Não foi possível salvar. Tente de novo."; conclusões 0, XP 0, registro
de 800 m intacto. Gatilhos apagados em seguida (`sqlite_master` sem gatilho).

**Layout da folha (y do topo ao fim).**

| Viewport, idioma, modo | Título | Salvar | Cancelar | Rolagem |
|------------------------|--------|--------|----------|---------|
| 375, pt-BR, tempo (veredito de 1 linha) | 107 | 539 a 583 | 591 a 635 | não |
| 375, pt-BR, tempo (aviso de 2 linhas) | 99 | 553 a 597 | 605 a 649 | 14 px |
| 375, pt-BR, distância | 247 | 539 a 583 | 591 a 635 | não |
| 375, en, tempo | 99 | 561 a 605 | 613 a 657 | 22 px; depois de rolar, Cancelar em 591 a 635 |
| 375, en, distância | 217 | 539 a 583 | 591 a 635 | não |
| 390, pt-BR, tempo | 284 | 716 a 760 | 768 a 812 | não |
| 390, pt-BR, distância | 424 | 716 a 760 | 768 a 812 | não |

Screenshots `01-…` a `28-…` em `docs/features/treadmill-session-log/test/e2e/`, descartados pelo `.gitignore`. O que
eles mostram está descrito acima e nos critérios.

## Contra o protótipo

A folha e o card não têm artboard (`docs/SCREENS.md`, tabela de 2026-11-16). A folha segue a `SkipSheet` em título,
espaçamento e botões, e os campos seguem a B8, como o plano pediu.

## Observações (não bloqueiam)

- **Texto "a quest está a fazer" num dia fechado.** Na tela de um dia anterior a ontem, um registro que atinge a meta
  com a quest não feita mostra "Reaches the day's goal, but the quest is still to do", mas o dia não aceita mais
  conclusão. Só apareceu com o registro semeado: pelo app, isso exige gravar abaixo da meta cheia, baixar a energia
  daquele dia e deixar o dia passar sem concluir. Hipótese de ajuste, se valer a pena: usar `short`/`metTodo` só quando
  `editable` e, fora disso, um texto neutro como "Atingiu a meta do dia". Fica como decisão do usuário.
- **Problemas do navegador sem relação com o código.** O `agent-browser` em modo sem tela só avança a animação de
  entrada da `Sheet` quando algo pede um quadro (um screenshot, por exemplo); enquanto isso o painel fica com
  `pointerEvents: "none"` e o clique no Salvar não pega. Na 375, o botão do card fica atrás do rodapé fixo
  (Concluir/Pular, Desfazer) na posição inicial de rolagem, e o clique sem rolar acerta o rodapé; com a rolagem, o botão
  fica livre. Um desses cliques desfez a esteira em pt-BR por engano, o que serviu de mais uma medida do SL-R10.

## Roteiro manual no iPhone

Antes de tudo, o SL-P1 do `docs/PENDING.md`: exporte um backup pela versão atual (Ajustes → Exportar backup → app
Arquivos).

1. Atualize para a versão com a `0010`, abra pelo Expo Go (`pnpm start` e o QR) e confira que a Hoje carrega sem a tela
   de erro de boot e com o programa de antes (SL-P2).
2. Abra a esteira, toque em "Registrar sessão" e confira que o teclado de velocidade mostra a vírgula (ou o ponto) da
   região e que a folha sobe com o teclado sem cobrir o Salvar. Repita no modo "Só a distância" (SL-P3).
3. Com o VoiceOver ligado, ouça os campos ("Velocidade, em quilômetros por hora" e a dica "De 1 a 25 km/h, com uma
   casa decimal"), a alternância "Forma de registrar" e o veredito sendo anunciado ao digitar.
4. Salve um registro, volte, reabra e ouça "Editar o registro de Esteira em casa" no botão e na folha.
5. Exporte um backup e confira no app Arquivos que ele tem `quest_sessions`.

## Cross-check

| Eixo | Coberto |
|------|---------|
| pt-BR × en | os dois, em todas as telas da feature |
| iPhone SE × padrão | 375 × 667 e 390 × 844 |
| Primeiro uso × programa em andamento | Dia 1 recém-criado; programa na semana 4 semeado; banco rebaixado à versão 9 |
| Com × sem dados de saúde | não se aplica: a feature não lê o Apple Health |
| Navegador × Expo Go no iPhone | só navegador; o iPhone fica no roteiro acima |

## Lacunas herdadas

| Lacuna | Veredito |
|--------|----------|
| SL-R9 (toque único continua concluindo) | fechada no navegador (SL-T5 e o toque com registro abaixo da meta) |
| Escolha do texto do card | fechada no navegador; os quatro textos apareceram nos dois idiomas |
| `useSessionLogDraft` sem teste | fechada no navegador (valores iniciais, troca de modo, validade); teste de tela segue fora da v1 |

## Ambiente

- A porta 8081 estava livre. Subi `pnpm web` (PID 80574, com `expo start` no 80589) e derrubei os dois no fim;
  `lsof -ti tcp:8081` saiu vazio.
- Uma sessão `agent-browser` (`slqa`), fechada no fim.

## Estado alterado

Só o banco OPFS da sessão descartável do navegador: um programa de teste movido para 27 de outubro, revisões e registros
fictícios, e dois backups em memória. Arquivos temporários em `/tmp/sl-qa`. Nenhum dado de saúde real foi lido ou
copiado.
