# Relatório de teste: reminders (F6, Lembretes)

Teste feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário, no workspace `jerusalem`
(`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi commitado e o
índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** 26 critérios ✅, nenhum ❌ e 8 🔒 (todos do iPhone, P9). A primeira passada achou o D1 (o
horário da âncora fora da árvore de acessibilidade do web); a revisão reverteu a correção que o causou, e a
segunda medição, descrita em "Re-medição do D1", fechou o E1. A suíte passa inteira (877 no início, 882 com os 5
testes novos) e os itens da lista "Verificar no `/test`" foram medidos.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 67 a 76 pronto e nenhum commit feito. É o
gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 34 passed (34)`, `Tests 877 passed (877)`, o total do handoff |
| `pnpm typecheck` (início) | `tsc --noEmit`, saída 0 |
| `pnpm exec vitest run src/i18n/__tests__/reminderTexts.test.ts` | 5 passed |
| `pnpm test` (fim) | `Test Files 35 passed (35)`, `Tests 882 passed (882)` |
| `pnpm typecheck` (fim) | saída 0 |
| `pnpm check` (fim) | `Checked 252 files in 79ms. No fixes applied.` |

O `node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído. `reminders.test.ts` (29),
`anchorTimesMapper.test.ts` (4), `SettingsRepository.test.ts`, `engineKeys.test.ts`, `plurals.test.ts` e
`parity.test.ts` passaram.

### Testes criados (5)

Arquivo novo `src/i18n/__tests__/reminderTexts.test.ts`, com uma instância do `i18next` por idioma, como o
`plurals.test.ts`. Fecha a lacuna "`buildReminderRequests` sem teste" do `review.md`. Pertence ao **commit 73**
(`feat(i18n): add reminder settings and notification texts`): acrescentar o arquivo à lista de `git add` dele. O
teste importa `src/features/reminders/reminderRequests.ts`, que entra no commit 71, antes.

| Teste | O que prova |
|-------|-------------|
| "lembrete diário leva o nome da quest no título e a frase se-então no corpo" | "Beber água" e "Depois de acordar, eu vou beber água." |
| "lembrete de quest de sono traz o horário da semana na frase" | "Acordar no horário" e "Depois do café da manhã, eu vou levantar às 08:00." (o texto da Q77) |
| "resgate pede só a versão mínima e cita as 2 faltas seguidas" | "Beber água: só o mínimo hoje" e "Ficou 2 vezes seguidas sem fazer. Hoje basta isto: Um copo de água." |
| "identificador junta tipo, quest e dia, e o disparo cai no horário local da âncora" | `daily:water:2026-11-10`, `rescue:water:2026-11-12` e `fireAt` igual a `new Date(2026, 10, 10, 7, 0)` (cobre `toDeviceDate`) |
| "em inglês, os mesmos lembretes saem traduzidos" | Os três pares título e corpo em en |

**Mutação.** Trocar `quests.<id>.minimal` por `quests.<id>.name` no corpo do resgate derrubou 2 testes; somar 1 min
ao `fireAt` derrubou 1. O arquivo foi restaurado da cópia e conferido com `cmp`. Nenhum teste existente foi
removido, desativado ou afrouxado, e nenhum arquivo de código do app foi alterado.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| Corte em 64 (T7) | Confirmado | 64 itens em ordem de `fireAt`, os 4 resgates presentes, diários de 10/11 a 27/11 sem buraco; o próximo candidato (água em 28/11) ficou de fora. |
| Concluir, desfazer, pular e despular (T10) | Confirmado | Cada ação tirou ou devolveu `daily:<quest>:2026-11-10` sem recarregar. |
| Revisão com "Pausar" (T12) | Confirmado, com outra receita | "Pausar" só aparece depois de 2 semanas abaixo de 25%: revisão da semana 2 no Dia 15. Ler pausada some da lista. |
| Toques rápidos (T16) depois das correções | Confirmado | Um só pedido de permissão em dois cliques com `refuse`; segundo clique na seta ignorado; cinco rodadas de "voltar aos Ajustes e tocar a seta em 0 a 12 ms" sem perder ajuste. Tela, `anchor_times` e lista sempre iguais. |
| Erro (T17 e `scheduleError`) | Confirmado | `settings_off`: "Não foi possível salvar. Tente de novo." e o horário mantido. `completions_off`: "Algo deu errado." no card. `scheduleError`: "Something went wrong." no card e a Hoje concluindo normalmente. |
| Acessibilidade no web (T19) depois da correção | Derrubado, depois confirmado com o código revertido | Com `aria-hidden`, a árvore ficou só com `StaticText "Acordar"` e os dois botões (D1). Com `importantForAccessibility="no"` e `accessibilityElementsHidden`, cada linha tem rótulo, seta, horário e seta, com o horário uma vez só. |
| Idioma | Confirmado | en para pt-BR e de volta traduziu títulos e corpos de `listScheduled()` sem recarregar. |
| Dia 67 e Dia 3 | Confirmado | Dia 67: "Lembretes ativos. Nenhum agendado agora." e lista vazia. Dia 3 às 05:33: `rescue:water` hoje às 07:15. |
| Q77, texto exato | Registrado | pt-BR "Depois do café da manhã, eu vou levantar às 08:00."; en "After breakfast, I will get up at 08:00.", título "Acordar no horário" / "Wake up on time". |
| Itens só do iPhone | 🔒 | Roteiro abaixo (I1 a I8). |

## Defeitos

Nenhum aberto. O D1 abaixo foi achado na primeira passada e fechado na re-medição.

### D1. O horário da âncora não chega ao leitor de tela no web (🟢 baixa, só no web; fechado)

**Repro.** `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=ask CI=1 pnpm web --clear`, abrir `/settings` e tirar a árvore
de acessibilidade (`agent-browser snapshot`). Cada linha de "Horários dos momentos" aparece como:

```
- generic
  - StaticText "Acordar"
  - button "Acordar: 15 minutos mais cedo"
  - button "Acordar: 15 minutos mais tarde"
```

No DOM, o rótulo é `<div dir="auto" aria-label="Acordar às 07:00">Acordar</div>`, sem `role`, e o horário é
`<div aria-hidden="true">07:00</div>`. O Chrome não usa `aria-label` em elemento genérico, então o nome com o
horário não entra na árvore, e o `aria-hidden` tira o "07:00". Antes do `aria-hidden`, o leitor ouvia
"Acordar" e "07:00" em sequência; com ele, não ouvia o horário. Vale em pt-BR e en.

**Impacto.** O produto roda no iPhone, onde `accessibilityLabel` num `Text` é lido pelo VoiceOver e
`aria-hidden` vira `accessibilityElementsHidden`. Lá a leitura deve ser "Acordar às 07:00" uma vez, o que ainda
precisa de conferência no aparelho (I7). No web, que só serve ao `/test`, o horário fica inacessível.

**Correção.** A revisão voltou o horário para `importantForAccessibility="no"` e `accessibilityElementsHidden`. No
iOS, essas props escondem o horário do VoiceOver, que lê o rótulo "Acordar às 07:00"; no web, o react-native-web
0.21 não as passa ao DOM e o horário fica legível. A medição está na seção seguinte.

### Re-medição do D1

A revisão trocou o `aria-hidden` do horário em `src/features/reminders/AnchorTimeList.tsx` de volta para
`importantForAccessibility="no"` e `accessibilityElementsHidden`, com um comentário dizendo que o rótulo já lê o
horário no iOS e no Android e que essas props não chegam ao DOM no web. Servidor novo com
`EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=ask CI=1 pnpm web --clear` (PIDs 49164 → 49166 → 49177) e sessão nova
`f6r` em 390 × 844, `/settings`:

- en: cada linha sai como `StaticText "Waking up"`, button "Waking up: 15 minutes earlier", `StaticText "07:00"`,
  button "Waking up: 15 minutes later". "07:00" aparece uma vez no snapshot inteiro. Tocar "mais tarde" levou o
  texto a "07:15", também uma vez.
- pt-BR: `StaticText "Acordar"`, "Acordar: 15 minutos mais cedo", `StaticText "07:15"`, "Acordar: 15 minutos mais
  tarde"; outro toque levou a "07:30". Os 8 horários aparecem um por linha (07:30, 07:30, 09:00, 12:30, 18:30,
  20:00, 22:00, 22:30), e o DOM não tem nenhum elemento com `aria-hidden`; o horário é um `div dir="auto"` simples.

No web, o leitor ouve "Acordar", a seta, "07:15" e a outra seta, sem repetir o horário. A leitura no iPhone
continua 🔒 (I7). Depois da re-medição: `pnpm test` com 35 arquivos e 882 testes passando, `pnpm typecheck` saída
0 e `pnpm check` com 252 arquivos e nenhuma correção.

## Observações (não são defeitos da F6)

- **Receita do T12.** O plano mandava revisar no Dia 8 com "Pausar", mas a pergunta com pausar, remover e trocar
  só aparece quando a quest fica 2 semanas abaixo de 25% (R106 da F4). A passada confirmou a semana 1 e revisou a
  semana 2 no Dia 15.
- **Resgate perdido quando o app sincroniza depois do horário.** No Dia 3 com o relógio em 08:00, o resgate de
  hoje sai (R184) e não reaparece em outro dia, porque a R185 marca só o início da sequência. No iPhone isso só
  acontece se o app não tiver sincronizado antes: pela projeção da R186, o resgate já estava agendado desde o Dia
  1 e é entregue mesmo com o app fechado.
- **Ferramenta.** Depois que o botão "Turn on reminders" sumiu, a referência `@e7` de um snapshot anterior acertou
  a seta vizinha (Café da manhã mais cedo). É deslocamento de referência do `agent-browser`, não do app: a tela e o
  banco ficaram iguais. A passada voltou a tirar snapshot depois de cada mudança e passou a clicar pelo
  `aria-label`. `find role … click` também respondeu "Done" sem efeito num radio, como na F5.
- **Pilha de telas.** `router.push("/settings")` por cima dos Ajustes deixa a instância anterior montada e
  escondida, com os horários da última leitura. É artefato da navegação pelo console; pela interface, os Ajustes
  abrem a partir do Perfil, e a tela relê os horários ao ganhar foco.

## Evidências

Servidor `CI=1 pnpm web --clear` subido por mim, uma vez por cenário. Sessão `f6` do `agent-browser`, com o init
script de relógio, em 390 × 844 e depois 375 × 667. O banco foi lido e alterado pelo console, com os módulos
achados pelo `verboseName` em `__r.getModules()`. As datas do programa foram recuadas pelas três consultas da §10
do plano.

- **Sem programa (en, 390).** "Reminders are not on yet." e "Turn on reminders"; depois do toque, "Reminders start
  once your plan is ready." e lista vazia.
- **Dia 1 (en e pt-BR, 390).** Explicação acima do botão; depois de ativar, "Reminders on: 64 scheduled." e a
  lista descrita nos T5 e T7.
- **Hoje.** Concluir, pular com "Sem tempo", desfazer e "Voltar para A fazer", cada um mudando a lista na hora.
- **Horários.** Acordar 07:15 gravado e mantido depois de recarregar; Deitar dando a volta para 00:00.
- **Dias 2, 3, 8, 15, 22 e 67.** Resgates nos dias calculados, revisão com "Pausar" no Dia 15, só resgate no Dia 22
  e nada no Dia 67.
- **Cenários `refuse`, `denied` e `scheduleError`.** Card de negada sem botão no web e alerta de erro no card.
- **375 × 667 (en e pt-BR).** Sem rolagem horizontal, setas de 44 px alinhadas, rótulo longo em duas linhas.

Screenshots em `docs/features/reminders/test/e2e/` (descartados pelo `.gitignore`), de `01-ajustes-ask-en-390.png`
a `08-erro-agendamento-en-390.png`.

## Roteiro manual no iPhone (P9)

Depois do merge, `pnpm install` (dependência nova `expo-notifications`) e `pnpm start`. No Expo Go, com o programa
que já está no aparelho:

1. Abrir Perfil → Ajustes. Conferir a explicação acima de "Ativar lembretes" e tocar no botão. O iOS mostra o
   pedido de permissão; tocar "Permitir". O card passa para "Lembretes ativos: N agendados." (I1). O log do Metro
   mostra o `console.warn` do `expo-notifications` no Expo Go, que é esperado (I8).
2. Em "Horários dos momentos", levar a âncora de uma quest de hoje para 2 ou 3 minutos à frente do relógio (passos
   de 15 min; escolha a âncora cujo horário fique mais perto). Fechar o app (deslizar para cima no seletor de apps)
   e esperar: o lembrete chega com o som padrão (I2).
3. Repetir o passo 2 com o app aberto na Hoje: aparece o banner, sem som (I3).
4. Tocar numa notificação entregue: o app abre (I4).
5. Ajustar outra âncora, mandar o app para o segundo plano e voltar: o lembrete chega no horário novo (I6).
6. Com o VoiceOver ligado, passar pelas linhas de horário: cada uma é lida como "Acordar às 07:00", uma vez, e as
   setas como "Acordar: 15 minutos mais cedo" (I7).
7. Nos Ajustes do iPhone, desligar as notificações do Expo Go e voltar ao app: o card diz "As notificações do app
   estão desligadas nos Ajustes do iPhone." e "Abrir os Ajustes do iPhone" abre a tela de notificações (I5).
   Religar e voltar ao app para reagendar.
8. Devolver as âncoras aos horários de antes.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador (T13, T19, E2). No iPhone, os textos chegam pela mesma `buildReminderRequests`. |
| iPhone SE × padrão | Feito no navegador (T18). No iPhone, a lista de horários no SE fica para o roteiro. |
| Primeiro uso × programa em andamento | Feito: sem programa, Dias 1, 2, 3, 8, 15, 22 e 67. |
| Com × sem dados de saúde | A F6 não lê saúde. O programa veio sem ponto de partida (`baseline: null`). |
| Navegador × Expo Go | Tudo acima com o agendador em memória. Entrega, som, toque e permissão real só no roteiro P9. |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio).
- Subi `CI=1 pnpm web --clear` quatro vezes, uma por cenário: `ask` (PIDs 17330 → 17363 → 17400), `refuse`
  (36064 → 36069 → 36080), `denied` (37338 → 37342 → 37392) e `scheduleError` (38665 → 38667 → 38678). Antes de
  cada troca e no fim, `kill -TERM` no PID raiz e nos filhos; todos saíram sem SIGKILL e a porta ficou livre a
  cada vez.
- No fim, `lsof -ti tcp:8081` vazio e nenhum processo `expo start` ou `pnpm web` vivo. Sessão `f6` fechada com
  `close`.
- Re-medição do D1: porta livre antes, `ask` subido de novo (PIDs 49164 → 49166 → 49177), sessão `f6r` fechada,
  `kill -TERM` na árvore sem SIGKILL e `lsof -ti tcp:8081` vazio no fim.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `buildReminderRequests` sem teste | Fechada: 5 testes novos (E7). |
| Fila de `requestReminderSync` sem teste unitário | Fechada no navegador: T16, E5 e E6 (coalescência, nenhuma rodada paralela visível, nunca rejeita). Continua sem teste unitário, como o `AGENTS.md` prevê para serviço de tela. |
| `toDeviceDate` e `minutesOfDay` sem teste | Fechada em parte: o teste novo confere `fireAt` no horário local, e o navegador mediu 07:00 local como `10:00Z` (UTC−3). `minutesOfDay` segue só com a medida do navegador (T6). |
| Fixtures `life-reset-run-1/2` | Fora de escopo: P1 aberta; a F6 não muda planner nem progressão. |
| Entrega real, som, toque, VoiceOver, horário de verão | Abertas: roteiro P9 (I1 a I8). |

## Estado alterado

Só no banco do navegador das sessões `f6` e `f6r`, descartados ao fechar. Nenhum dado de saúde real. O único arquivo novo
fora de `docs/` é `src/i18n/__tests__/reminderTexts.test.ts`.
