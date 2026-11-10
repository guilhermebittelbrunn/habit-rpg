# Critérios de Aceite (Checklist)

Feature `reminders` (F6, Lembretes). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só
no iPhone ou fora da passada). Entre parênteses, o instrumento usado. T1 a T19 são os critérios da §10.0 do
`analyze/plan.md`; E1 a E7 vêm da lista "Verificar no `/test`" do `review/review.md` e da lacuna de teste herdada;
I1 a I8 são o roteiro manual do iPhone (P9). As regras R180 a R189 são as da §7 do plano. Textos de tela e de
notificação aparecem entre aspas, como o app mostrou.

Sessão `f6` do `agent-browser` com o init script de relógio `/tmp/hrpg-clock.js` (deslocamento 0, salvo no T6).
O relógio real marcava 05:30 do dia 10/11/2026, antes das âncoras usadas pelo plano. O programa foi criado pela
receita de console do handoff, com S2 "Acordar mais cedo" e S11 Acordar + Café da manhã. O plano saiu com Beber
água (7×, Acordar), Limite de redes sociais (7×, Acordar), Acordar no horário (6×, dias 1 a 6 da semana do
programa, meta 08:00, âncora Café da manhã) e Ler (5×, dias 0, 1, 2, 4 e 5, Café da manhã). A lista agendada foi
lida por `listScheduled()` no console, e o banco por `openDatabase()`. O servidor subiu quatro vezes, uma por
cenário de permissão (`ask`, `refuse`, `denied`, `scheduleError`), sempre com `--clear`.

- [x] ✅ **T1. Explicação antes do pedido** (navegador)
  Com `ask` e programa, o card "Lembretes" mostra "Nas 3 primeiras semanas de cada quest, um lembrete chega nos
  dias dela, no horário do momento escolhido. Depois disso, quem puxa o hábito é o próprio momento, e o app só
  avisa quando a quest fica 2 vezes seguidas sem ser feita.", depois "Os lembretes ainda não foram ativados." e o
  botão "Ativar lembretes". A explicação termina em y = 397 px e o botão começa em y = 435 px. `listScheduled()`
  vazio. Em en, "For the first 3 weeks of each quest…" e "Turn on reminders".

- [x] ✅ **T2. Ativar** (navegador)
  Tocar "Turn on reminders": o botão some, o card diz "Reminders on: 64 scheduled." e `listScheduled()` devolve
  64 itens.

- [x] ✅ **T3. Recusar** (navegador)
  Com `refuse`, depois do toque o card diz "As notificações do app estão desligadas nos Ajustes do iPhone.", sem
  "Abrir os Ajustes do iPhone" e sem "Ativar lembretes". `listScheduled()` vazio, sem alerta de erro.

- [x] ✅ **T4. Já negada** (navegador)
  Com `denied`, o card abre direto com o texto de negada (en: "Notifications for this app are off in iPhone
  Settings."). Nenhum botão de texto no card; nada agendado.

- [x] ✅ **T5. Conteúdo do Dia 1 (R180, R181, R182)** (navegador)
  Só as quatro quests do plano. Água e redes às 07:00, Ler e Acordar no horário às 07:30. Acordar no horário não
  aparece nos dias de offset 0 (10, 17 e 24/11) e Ler não aparece nos offsets 3 e 6. Hoje entra (05:30 é antes de
  07:00). Títulos iguais aos nomes das quests; corpos com a frase se-então: "Depois de acordar, eu vou beber
  água.", "Depois do café da manhã, eu vou ler.". A quest de sono traz o horário da semana: "Depois do café da
  manhã, eu vou levantar às 08:00.".

- [x] ✅ **T6. Horário já passou (R184)** (navegador)
  Com o relógio deslocado para 08:00 de hoje e uma sincronização forçada, nenhum item tem a data de hoje; o
  primeiro é `daily:water:2026-11-11`. Com o deslocamento de volta a 0, os quatro itens de hoje voltaram.

- [x] ✅ **T7. Limite de 64 (R188)** (navegador)
  Exatamente 64 itens, em ordem crescente de `fireAt`. Os quatro resgates calculados à mão estão presentes:
  `rescue:water`, `rescue:social_media` e `rescue:reading` em 12/11 e `rescue:wake_on_time` em 13/11. Os diários vão
  de 10/11 a 27/11 sem buraco; o último é `daily:wake_on_time:2026-11-27` às 07:30, e o próximo candidato (água em
  28/11 às 07:00) fica de fora. No empate de 07:30 em 12/11, o resgate de Ler vem antes do diário de Acordar no
  horário.

- [x] ✅ **T8. Semana 4 (R180, R185)** (navegador)
  No Dia 22, sem conclusões, a sincronização agenda 0 itens. Depois de concluir Beber água na Hoje, a lista fica
  só com `rescue:water:2026-11-13` (Dia 25), às 07:15, "Beber água: só o mínimo hoje". Nenhum `daily:*`.

- [x] ✅ **T9. Resgate e conclusão retroativa (R185, R186, R187)** (navegador)
  No Dia 2 sem conclusões, `rescue:water:2026-11-11` (Dia 3) com "Beber água: só o mínimo hoje" e "Ficou 2 vezes
  seguidas sem fazer. Hoje basta isto: Um copo de água."; não há `daily:water` no Dia 3. Concluir a água do Dia 1
  pela "Ontem" moveu o resgate para `rescue:water:2026-11-12` (Dia 4) sem recarregar.

- [x] ✅ **T10. Concluir, desfazer, pular e despular hoje** (navegador)
  Hoje tinha `daily:water`, `daily:social_media` e `daily:reading`. Concluir Beber água tirou `daily:water:<hoje>`;
  pular Limite de redes sociais ("Sem tempo") tirou `daily:social_media:<hoje>`; desfazer em "Feitas" devolveu a
  água e "Voltar para A fazer" em "Puladas" devolveu redes. Tudo sem recarregar.

- [x] ✅ **T11. Ajustar horário (R183)** (navegador + banco)
  Seta "mais tarde" em Acordar: 07:15 na tela, água e redes às 07:15 na lista, `anchor_times` =
  `{"wake_up":"07:15"}`; depois de recarregar, a tela continua em 07:15. Deitar de 22:30 com seis toques: 22:45,
  23:00, 23:15, 23:30, 23:45 e 00:00, gravado como `"bedtime":"00:00"`. Voltar Café da manhã ao padrão tirou a
  âncora do JSON (`{}`).

- [x] ✅ **T12. Revisão com "Pausar" (R189)** (navegador + banco)
  A pergunta com "Pausar" só aparece depois de 2 semanas abaixo de 25%, então a revisão foi feita no Dia 15
  (semana 2), não no Dia 8 da receita. "Pausar para Ler" e "Confirmar revisão": `quests_state` de Ler com
  `paused` desde 09/11, e nenhum item de Ler na lista. Os outros seguem os dias da semana 3 gravada em
  `plan_weeks`: água e redes de 10 a 16/11, Acordar no horário de 11 a 16/11 (sem o offset 0).

- [x] ✅ **T13. Idioma** (navegador)
  Trocar para Português nos Ajustes passou a lista de "Drink water" / "After I wake up, I will drink water." para
  "Beber água" / "Depois de acordar, eu vou beber água." sem recarregar, com a tela inteira em pt-BR. A volta para
  English também traduziu o resgate.

- [x] ✅ **T14. Sem programa** (navegador)
  Num banco sem programa, ativar dá "Reminders start once your plan is ready." e nada agendado. A lista de
  horários grava normalmente (`anchor_times` atualizado).

- [x] ✅ **T15. Depois do Dia 66 (R189)** (navegador)
  No Dia 67, "Reminders on. None scheduled right now." e "Lembretes ativos. Nenhum agendado agora.";
  `listScheduled()` vazio.

- [x] ✅ **T16. Toque repetido** (navegador + banco)
  Dois `click()` seguidos em "Ativar lembretes" com `refuse` e o pedido atrasado em 300 ms: uma chamada a
  `requestPermission`, card em negada, sem erro. Dois cliques seguidos na mesma seta: o segundo foi ignorado;
  tela, `anchor_times` e lista em 07:30.

- [x] ✅ **T17. Erro de gravação e de leitura** (navegador + banco)
  `settings` renomeada para `settings_off` e uma seta tocada: "Não foi possível salvar. Tente de novo." e o
  horário ficou em 07:15. Com `completions_off`, ao voltar aos Ajustes o card mostra "Algo deu errado." em
  alerta, e as setas continuam gravando. Com os nomes restaurados, a sincronização seguinte limpou o alerta.

- [x] ✅ **T18. Telas pequenas** (navegador)
  Em 375 × 667, `scrollWidth` 375 nos dois idiomas, as 16 setas com 44 × 44 px, alinhadas em x = 203 e 298 px em
  todas as linhas. "Escovar os dentes à noite" quebra em duas linhas (44 px) sem empurrar as setas; em en,
  "Brushing teeth at night" cabe numa linha.

- [x] ✅ **T19. Textos nos dois idiomas** (navegador)
  Nenhuma chave crua, `{{` ou palavra do outro idioma na tela em pt-BR e en. Setas com "Acordar: 15 minutos mais
  cedo" e "Waking up: 15 minutes later". Plural do agendado: "Lembretes ativos. Nenhum agendado agora.",
  "Lembretes ativos: 1 agendado.", "Lembretes ativos: 64 agendados." e "Reminders on. None scheduled right now.",
  "Reminders on: 1 scheduled.", "Reminders on: 64 scheduled.".

- [x] ✅ **E1. Horário de cada âncora na árvore de acessibilidade do web** (navegador)
  Na primeira medição, com `aria-hidden` no horário, a árvore mostrava só `StaticText "Acordar"` e os dois botões:
  o rótulo `aria-label="Acordar às 07:00"` fica num `div` sem `role`, que o Chrome não nomeia, e o horário sumia
  (D1). Depois que a revisão voltou para `importantForAccessibility="no"` e `accessibilityElementsHidden`, que o
  react-native-web 0.21 não passa ao DOM, cada linha sai na ordem `StaticText "Acordar"`, "Acordar: 15 minutos
  mais cedo", `StaticText "07:00"`, "Acordar: 15 minutos mais tarde". O DOM não tem nenhum `aria-hidden`, e cada
  um dos 8 horários aparece uma vez. Tocar "mais tarde" levou o texto a "07:15" (en) e depois a "07:30" (pt-BR).
  Em en, "Waking up", "Waking up: 15 minutes earlier", "07:00", "Waking up: 15 minutes later". A leitura no
  VoiceOver continua no I7.

- [x] ✅ **E2. Q77: texto exato do lembrete de Acordar no horário** (navegador + unitário)
  pt-BR: título "Acordar no horário", corpo "Depois do café da manhã, eu vou levantar às 08:00.". en: "Wake up on
  time", "After breakfast, I will get up at 08:00.". O texto é o que o plano adotou; a pergunta de produto continua
  aberta.

- [x] ✅ **E3. Dia 3 com resgate hoje** (navegador)
  Recuo de 2 dias, às 05:33: `rescue:water`, `rescue:social_media` (07:15) e `rescue:reading` (07:30) com a data de
  hoje, mais `daily:wake_on_time` às 07:30.

- [x] ✅ **E4. Cenário `scheduleError`** (navegador + banco)
  Card com "Something went wrong." em alerta; as setas gravam (`lunch` 12:45 e volta). Na Hoje, concluir Limite de
  redes sociais gravou a conclusão, sem alerta. `requestReminderSync()` devolve `{ status: "error", errorCode:
  "UNKNOWN" }` sem rejeitar.

- [x] ✅ **E5. Voltar aos Ajustes e tocar a seta logo em seguida** (navegador + banco)
  Cinco rodadas de "ir para a Hoje, voltar e tocar a seta de Acordar entre 0 e 12 ms depois": 07:45, 07:30, 07:15,
  07:00 (`{}`) e 06:45. Em todas, tela, `anchor_times` e horário da água na lista iguais. Antes, dois toques logo
  depois da volta levaram 07:30 a 08:00 com os três iguais.

- [x] ✅ **E6. Fila de sincronização nunca rejeita** (navegador)
  Com `completions_off` e com `scheduleError`, `requestReminderSync()` resolveu com `status: "error"`. Nenhuma ação
  da Hoje, da revisão, do idioma ou das setas mostrou erro de lembrete fora do card.

- [x] ✅ **E7. Textos e instantes das notificações** (unitário)
  Cinco testes novos em `src/i18n/__tests__/reminderTexts.test.ts` cobrem `buildReminderRequests`: título e corpo
  do diário, quest de sono com o horário, resgate com a versão mínima, identificador e `fireAt` no horário local, e
  os mesmos textos em en. Duas mutações (resgate com o nome no lugar da versão mínima; disparo 1 min depois)
  derrubaram 2 e 1 testes.

- [ ] 🔒 **I1. Pedido de permissão do sistema** (manual, iPhone)
  "Ativar lembretes" abre o alerta do iOS; "Permitir" leva o card a "Lembretes ativos: N agendados.".

- [ ] 🔒 **I2. Entrega com o app fechado** (manual, iPhone)
  O lembrete chega no horário da âncora, com o som padrão.

- [ ] 🔒 **I3. Entrega com o app aberto** (manual, iPhone)
  Aparece o banner, sem som.

- [ ] 🔒 **I4. Toque na notificação** (manual, iPhone)
  Abre o app.

- [ ] 🔒 **I5. Permissão desligada nos Ajustes do iPhone** (manual, iPhone)
  Ao voltar ao app, o card passa para negada e "Abrir os Ajustes do iPhone" abre a tela do app nos Ajustes.

- [ ] 🔒 **I6. Reagendar ao voltar do segundo plano e ler `fireAt` do payload** (manual, iPhone)
  Depois de ajustar uma âncora e voltar do segundo plano, os lembretes chegam no horário novo.

- [ ] 🔒 **I7. VoiceOver nas linhas de horário** (manual, iPhone)
  Cada linha é lida como "Acordar às 07:00", uma vez, sem o horário repetido.

- [ ] 🔒 **I8. Expo Go e horário de verão** (manual, iPhone)
  O `console.warn` do `expo-notifications` no Expo Go é esperado. Mudança de fuso ou de horário de verão com o app
  fechado pode atrasar os lembretes em 1 h até a próxima abertura (D1 do `review.md`).
