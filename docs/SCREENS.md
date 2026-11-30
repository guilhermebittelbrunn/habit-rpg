# Telas e fluxos

Este documento lista todas as telas do app, diz como uma leva à outra e aponta onde cada uma está
desenhada e especificada. Antes de criar ou mudar uma tela, comece por aqui. Ele não define regra de
negócio: as regras ficam no [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md), e os recortes de entrega, em
[`specs/`](../specs).

O desenho de cada tela está em [`docs/design/prototype/`](design/README.md), um arquivo por artboard,
com o nome usado na coluna "Artboard" abaixo. O [`docs/design/README.md`](design/README.md) explica
como ler esses arquivos e transformar em tela React Native. O original navegável fica no Claude Design
([protótipo](https://claude.ai/artifact/8v43kUakJNkrJrSjwaSqme) e
[design system](https://claude.ai/artifact/6hFRGYctSyLqSiDwABdunL)), em artifacts privados.

Os números das telas (Dia 14, 2.400 XP, pilares) são de exemplo. Eles seguem as fórmulas do
PRODUCT-SPEC (XP para chegar ao nível n = 40·n², 25 XP por quest, +25 por dia completo) para que a sequência faça sentido no
protótipo, mas não substituem os testes do motor.

## Mapa geral

```mermaid
flowchart LR
  Splash --> Primeira{Primeiro uso?}
  Primeira -- sim --> Onboarding
  Primeira -- não --> Revisao{Semana fechou<br/>sem revisão?}
  Revisao -- sim --> ReviewIntro
  Revisao -- não --> Checkin[Check-in de energia]
  Checkin --> Hoje
  ReviewIntro --> WeeklyReview --> Hoje

  subgraph Onboarding
    Welcome --> Perguntas --> Health --> Result --> Plan --> JourneySummary --> Contract --> NotifPermission
  end
  NotifPermission --> FirstDay[Hoje · Dia 1]

  subgraph Abas
    Hoje --- Insight --- Profile
  end
  Hoje --> QuestDetail
  Hoje --> Settings
  Hoje --> DayComplete --> LevelUp
```

O app tem três abas (Hoje, Insight, Perfil) e uma tela de Ajustes que abre pela engrenagem da Hoje.
O resto é uma de três coisas:

- telas empilhadas sobre a aba, como o detalhe da quest e o histórico;
- folhas que sobem de baixo, como pular quest, editar âncora e o check-in;
- telas de celebração em tela cheia, com um botão único de saída.

## Inventário

A coluna "Rota" mostra onde a tela vive hoje no expo-router. "A criar" marca a tela que ainda não existe;
o arquivo final é decisão do `/analyze`. A coluna "Spec" cita primeiro a spec que entregou o
comportamento e, depois da seta, a spec que leva a tela ao visual do protótipo.

### 1. Dia a dia

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `Main` | Hoje | `(tabs)/today` | today-screen → today-visual, quest-card-scenes | Streak, nível, XP, Dia N de 66, barra do dia, abas A fazer / Feitas / Puladas, cards com cena de fundo, check com +25 XP | QuestDetail, PastDay, Settings, DayComplete |
| `EnergyCheckin` | Check-in de energia | folha na Hoje | today-screen → today-visual | Pergunta opcional ao abrir: energia baixa, normal ou alta | Baixa → HardDay; normal ou alta → Hoje |
| `HardDay` | Hoje no modo dia difícil | estado da Hoje | today-screen → today-visual | Só versões mínimas, metade do XP, aviso com saída para o plano normal | Hoje |
| `TodayStates` | Hoje com avisos | estados da Hoje | today-visual, quantity-progress, native-healthkit, backup-settings, companion | Aviso de resgate (com a sombra da recaída quando a quest é de um vício marcado; nas outras quests, a Brasa puxando o cadarço, e sem essa arte a cena de resgate), sequência encadeada por âncora, água com +250 ml, barra e − para tirar o último incremento, conclusão via Apple Health, lembrete de backup | Settings |
| `QuestDetail` | Detalhe da quest | `quest/[questId]` (parâmetro `date`, padrão hoje) | quest-detail | Cena grande, frase se–então, meta do dia, semana, XP, versão mínima, sombra do vício (só em quest de vício marcado: arte, estágio e quantas seguidas faltam), últimos 7 dias, atributos; na esteira, o card "Sessão do dia" com o registro e se ele conta, e o botão que abre a SessionLogSheet; Concluir, Pular e registrar só em hoje e ontem, e nunca na quest que saiu do plano na revisão | Hoje, SkipSheet, SessionLogSheet, QuestHistory; DayComplete e LevelUp por cima da Hoje |
| `SkipSheet` | Pular quest | folha na Hoje e no detalhe | today-screen → today-visual | Motivo opcional, regra da falta isolada, atalho para a versão mínima | Hoje |
| `SessionLogSheet` | Registrar a sessão | folha no detalhe da quest (só em quest com meta de sessão, como a esteira) | treadmill-session-log | Meta do dia; alternância entre "Tempo e velocidade" (distância calculada) e "Só a distância"; campos com vírgula ou ponto; aviso ao vivo se o registro conta, e em vermelho quando salvar vai desfazer a conclusão; Salvar desligado com campo vazio ou fora da faixa | QuestDetail |
| `QuestHistory` | Histórico da quest | `quest/[questId]/history` | insight-profile → quest-detail | Calendário do mês só com os dias agendados, taxa, sequência, meta por semana | QuestDetail, Insight |
| `PastDay` | Ontem | `(tabs)/today` com o seletor de dia | today-screen | Ontem ainda editável, menos a quest que saiu do plano na revisão; dias anteriores só leitura, prévia de amanhã | Hoje |
| `DayComplete` | Dia completo | modal sobre qualquer tela, pela fila de celebrações (`CelebrationHost` em `app/_layout.tsx`) | celebrations, companion | Fundo com o toque de punho da Brasa (sem ele, a cena de celebração), Dia N de 66, quests do dia, XP do dia (quests + bônus), streak, nível e barra até o próximo | LevelUp, a tela de baixo |
| `LevelUp` | Subiu de nível | modal sobre qualquer tela, pela fila de celebrações | celebrations, art-character-identity, companion | Retrato da faixa (sem ele, o rosto sorrindo da folha do personagem) com o espírito da Brasa num círculo dourado no canto de baixo à direita, acima do selo (sem a arte, sem o espírito), nível novo, atributos, barra para o próximo nível | A tela de baixo |

### 2. Revisão semanal

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `ReviewIntro` | Revisão pendente | `review` (só a abertura) | weekly-review → review-polish, companion, chapter-covers | Capa do capítulo da semana no espaço acima do texto, "Capítulo N · semana N fechou", o título do capítulo e a frase dele, com a explicação das notas em linha pequena abaixo dos números. Sem a capa, como antes: cena ao fundo (a Brasa dormindo no caderno; sem ela, a arte da revisão; sem as duas, a cena de `plan_day`), semana que fechou, quests, conclusão e quantas decisões há (só as por taxa, porque a nota de gosto da semana ainda não foi dada); "Agora não" só quando o app deixa adiar | WeeklyReview, Hoje |
| `WeeklyReview` | Revisão | `review/result` | weekly-review → review-polish, engine-baseline-frequency | Notas, resultado e decisões na mesma tela. Bloco "N decisões" no topo; por quest, faixa da cena com nome e conclusão, resultado (avança, mantém, recua), o que subiu para a semana seguinte (dia novo com o dia da semana, meta nova ou os dois), a escolha feita, a linha da sombra do vício quando ela mudou de estágio na semana, nota de automático de 1 a 10 e nota de gosto de 1 a 5; card de sugestão. O resultado muda ao vivo com as notas | LowQuest, Graduation |
| `LowQuest` | Quest em risco | folha na `review/result` | weekly-review → review-polish | Por taxa (abaixo de 25% por 2 semanas): pausar, trocar, remover ou manter. Por gosto (2 ou menos por 2 semanas): trocar ou manter | WeeklyReview |
| `Graduation` | Hábito formado | modal sobre qualquer tela, pela fila de celebrações | celebrations | Cena da quest graduada, regra da graduação, +200 XP, vaga aberta (a sugestão aceita ou livre) | LevelUp, Hoje |

### 3. Onboarding

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `Welcome` | Boas-vindas | `(onboarding)/welcome` | onboarding-polish, onboarding-language-toggle, art-character-identity | Arte das boas-vindas de fundo, o que é o programa, tempo estimado; seletor de idioma no canto superior direito | Question |
| `Question` | Pergunta de múltipla escolha | `(onboarding)/questions` | onboarding-questionnaire, onboarding-language-toggle, questionnaire-v2, engine-baseline-frequency, exercise-baseline, weekly-availability, exercise-modality-treadmill | Progresso com o seletor de idioma na mesma linha, à direita; opções em frase; até 3 escolhas em ordem (A2), até 2 em B1, C1, F1 e H1, várias em ordem em D1; B2, no começo do bloco base e para todos, pergunta quantos dias por semana você já se exercita; logo depois vêm B5 (o que você tem em casa), B6 (acesso fora de casa), B7 (modalidade preferida) e B8 (atividade dos últimos 3 meses), esta com dois campos numéricos opcionais, altura e peso, embaixo da lista, que ficam vermelhos só depois de sair do campo com valor fora da faixa; S12, logo depois de S5, pergunta em quais dias da semana você consegue praticar, com os atalhos Dias úteis, Seg/Qua/Sex e Todos numa fileira de chips acima da lista | QuestionScale |
| `QuestionScale` | Pergunta de escala | `(onboarding)/questions` | onboarding-questionnaire | Escala de 1 a 10 (S7) | Health |
| `Health` | Apple Health | `(onboarding)/health` | onboarding-questionnaire, native-healthkit, health-no-simulated-data, language-toggle-fix | Até a F9, só o estado `unavailable`: um card dizendo que a leitura chega na versão nativa e que perfil, plano e metas saem das respostas, sem números. Na F9: o que é lido nos 30 dias, permitir ou pular; seletor de idioma no topo, à direita | Result, HealthEmpty |
| `HealthEmpty` | Sem dados do Apple Health | estado `noData` de `(onboarding)/health` | onboarding-polish, health-no-simulated-data, language-toggle-fix | Acesso negado ou sem histórico; o plano usa as respostas. Só alcançável a partir da F9; seletor de idioma no topo, à direita | Result |
| `Result` | Seu perfil | `(onboarding)/result` | onboarding-questionnaire, art-character-identity, language-toggle-fix | Radar dos 7 pilares, tipo de reset com o retrato da classe, foco; seletor de idioma no topo, à direita | Plan |
| `Plan` | Seu plano | `(onboarding)/if-then`, `(onboarding)/plan-review` | onboarding-questionnaire, engine-baseline-frequency, language-toggle-fix | Quests no formato "Depois de X, eu vou Y", com os dias de cada quest na semana 1 (fileira de 7 a partir do Dia 1, só no `if-then`) e, em cada quest de frequência variável, a pergunta "você já faz isso?" com o valor sugerido, que refaz a frequência e os dias da semana 1 (só no `if-then`); plano para obstáculo, troca por alternativa do mesmo pilar; seletor de idioma no topo, à direita | AnchorEdit, JourneySummary |
| `JourneySummary` | Resumo da jornada | `(onboarding)/journey-summary`, sem artboard | journey-summary, language-toggle-fix | Data do Dia 1 (de hoje até 14 dias à frente) e do Dia 66, semana 1 com N× e os dias marcados, radar dos atributos do Dia 1 com a projeção do Dia 66. Grava o programa ao confirmar, também no refazer do questionário; seletor de idioma no topo, à direita | Contract |
| `AnchorEdit` | Editar âncora | inline em `(onboarding)/if-then` | onboarding-questionnaire, language-toggle-fix | Momentos marcados em S11, prévia da frase, remover a quest; seletor de idioma no topo, à direita | Plan |
| `Contract` | Contrato e compromisso | `(onboarding)/contract` | milestones, language-toggle-fix, chapter-covers | Vindo de "Começar o próximo ciclo", o topo mostra a capa do epílogo, "Epílogo" e a frase dele (sem a capa, nada disso). Compromisso de cumprir 70% do plano até o Dia 66 e meta de streak de 7, 14, 30 ou 50 dias com o bônus de cada uma, nenhuma marcada de início. As duas são assinadas juntas segurando o botão por 1 s (o VoiceOver assina no toque duplo); seletor de idioma no topo, à direita | NotifPermission, Hoje |
| `NotifPermission` | Permissão de lembretes | `(onboarding)/reminders`, só com a permissão ainda não pedida | onboarding-polish, language-toggle-fix | Por que os lembretes têm prazo, antes do pedido do iOS; seletor de idioma no topo, à direita | FirstDay |
| `FirstDay` | Hoje no Dia 1 | estado da Hoje | today-visual, art-milestones | Aviso da fase de fundação com a miniatura `phase_foundation`, meta e versão mínima nos cards | Hoje |
| `NotStarted` | Hoje antes do Dia 1 | estado da Hoje, sem artboard | journey-summary | Quando o programa começa, quantos dias faltam e as quests do Dia 1 só para leitura | Hoje |

O fim do onboarding é `Plan → JourneySummary → Contract → NotifPermission`, e a Hoje mostra o estado
`NotStarted` quando o início escolhido é depois de hoje.

O questionário real tem de 16 a 24 perguntas (seção Questionário do PRODUCT-SPEC). O protótipo desenha
só os dois tipos de pergunta que mudam o layout. Escolha única usa o mesmo componente da múltipla, com um
item marcado.

O app separa o plano se–então e a revisão do plano em duas rotas. O protótipo junta as duas numa tela
só; juntar fica fora do corte da `onboarding-polish`.

### 4. Insight, perfil e ajustes

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `Insight` | Insight | `(tabs)/insight` | insight-profile → insight-profile-polish, milestones, journey-map | Rótulo acima do título com o dia e a fase ("Dia 14 de 66 · Fundação"; "Ciclo completo" depois do Dia 66). O primeiro card é a jornada: a arte da região da fase atual, o retrato do personagem como marcador e o progresso dentro da fase ("Dia 30 · 9 de 23 dias da construção"); depois do Dia 66, o selo "Concluída" e "Ciclo completo"; antes do Dia 1, o card não aparece. Com o compromisso assinado, o card logo abaixo mostra quanto do plano foi cumprido até ontem contra a meta de 70%. Depois vêm o radar dos atributos (Dia 1, hoje e projeção do Dia 66), a constância de 14 dias, a conclusão por quest e por pilar e a lista de quests com link para o histórico | abas, Journey, QuestHistory, QuestDetail (a quest mais baixa da semana) |
| `Journey` (sem artboard) | Jornada | `journey` | journey-map | As três regiões dos 66 dias em sequência, cada uma com a arte recortada numa faixa: a atual com borda laranja, marcador, "Você está aqui" e o progresso com barra; as passadas com o selo "Concluída" e "Dias 1 a 21"; as futuras escurecidas, com "Começa no Dia 45". Depois do Dia 66, as três concluídas. Sem programa, só o texto de vazio | Insight |
| `Profile` | Perfil | `(tabs)/profile` | insight-profile → insight-profile-polish, art-character-identity, art-milestones, companion | Avatar da faixa (sem ele, a arte `avatar`; sem as duas, o rosto da folha do personagem), selo da classe acima do nível, nível e XP, card do companheiro logo abaixo do cabeçalho (a Brasa no estágio da fase: filhote, jovem ou adulta; sem a arte, sem o card), sequência, dia, total feito, a medalha do contrato cumprido no programa atual (só quando o bônus do marco foi pago), pilares com o foco marcado, hábitos formados com a data, tipo de reset e foco | abas |
| `Settings` | Ajustes | `settings` | backup-settings → settings-polish | Idioma, horários, lembretes, Apple Health (fonte dos dados), backup, refazer o questionário | ImportBackup, RedoQuestionnaire, Hoje |
| `ImportBackup` | Importar backup | inline em `settings` | backup-settings | Resumo do arquivo e aviso do que vai ser substituído | Hoje, Settings |
| `RedoQuestionnaire` | Refazer questionário | diálogo em `settings` (`ConfirmDialog`) | settings-polish | O que muda e o que fica guardado | Welcome, Settings |

### 5. Marcos do programa

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `StreakMilestone` | Marco de streak | modal na fila do `CelebrationHost` | milestones, art-milestones, companion | Só o marco do contrato escolhido: medalha do contrato com o número abaixo, sobre o fundo liso (sem a medalha, a chama com o número sobre a cena de celebração), com o espírito da Brasa no canto de baixo à direita da medalha ou ao lado da chama (sem a arte, sem o espírito), dias seguidos, bônus e as pílulas 7/14/30/50 com as já atingidas marcadas. Abre uma vez por programa, também quando o bônus sai ao completar ontem | Hoje |
| `PhaseChange` | Nova fase | modal na fila do `CelebrationHost` | milestones, art-milestones | Entrada na construção ou na consolidação sobre a cena `phase_building` (a consolidação ainda não tem arte própria), o que muda e a linha das três fases. Abre uma vez por programa, na primeira abertura da Hoje a partir do Dia 22 e do Dia 45; quem pula uma fase vê só a atual | Hoje |
| `CycleEnd` | Fim do ciclo | `cycle-end` | milestones, art-milestones, chapter-covers | Capa do capítulo 10 no espaço acima do texto e "Capítulo 10 · Harmonia" no rótulo; sem a capa, cena `cycle_end` de fundo e "Dia 66 · ciclo completo". Nível, quests feitas, hábitos formados, compromisso cumprido ou não com a porcentagem e as quests ainda em formação com a meta. Abre sozinha uma vez, na primeira abertura da Hoje depois do Dia 66 e com a última revisão salva; depois, pelo botão "Ver o resumo do ciclo" da Hoje. Com a revisão pendente, volta para a Hoje. O botão principal começa o próximo ciclo hoje com as quests em formação, nas metas atingidas e nos mesmos dias da semana; refazer o questionário é a alternativa. Sem quest em formação, só o questionário | Contract, Hoje, Welcome |

### 6. Sistema

| Artboard | Tela | Spec | O que mostra |
| --- | --- | --- | --- |
| `Splash` | Abertura | app-icon-splash | Marca (o ícone do app desenhado no app), nome e "66 dias" no fundo do tema. Aparece enquanto o app abre (`AppOpening`, no boot e na escolha da rota inicial), antes das boas-vindas ou da Hoje. As outras telas carregam com o `BootLoading` |
| `Notifications` | Notificações | reminders → app-icon-splash | Texto do lembrete diário e do aviso de resgate na tela bloqueada |

## Fluxos

### Primeiro uso

```mermaid
flowchart TD
  Welcome --> Q[Perguntas<br/>16 a 24, conforme as áreas]
  Q --> H{Apple Health}
  H -- antes da F9: sem leitura --> Health
  H -- permitiu --> Health
  H -- negou ou sem dados --> HealthEmpty
  Health --> Result
  HealthEmpty --> Result
  Result --> Plan
  Plan <--> AnchorEdit
  Plan --> JourneySummary --> Contract --> NotifPermission --> FirstDay
```

O perfil, o programa, a semana 1 e o contrato só são gravados no fim do onboarding, ao confirmar o resumo. Até lá,
voltar uma tela não perde as respostas, as trocas da revisão nem a data de início escolhida (onboarding-questionnaire,
journey-summary).

Confirmar o resumo leva sempre ao `Contract`. Assinar leva a `NotifPermission`, que só aparece quando o iOS
nunca perguntou sobre notificações; com a permissão já decidida, a assinatura vai direto para a Hoje. Um programa sem
contrato que ainda não passou do Dia 66 abre no `Contract`: quem fechou o app no meio da tela e quem tinha programa
gravado antes do contrato existir. "Agora não"
não grava nada, então a tela volta no próximo refazer enquanto o iOS não tiver perguntado. Quem abre o app com o
questionário pela metade volta à pergunta onde parou, sem passar pelas boas-vindas.

### Dia normal

```mermaid
flowchart TD
  Abrir --> C{Check-in de energia}
  C -- baixa --> HardDay
  C -- normal, alta ou pular --> Hoje
  Hoje -- check no card --> Hoje
  Hoje -- toque no card --> QuestDetail
  QuestDetail -- Concluir --> Hoje
  QuestDetail -- Pular hoje --> SkipSheet --> Hoje
  QuestDetail --> QuestHistory
  Hoje -- seta para trás --> PastDay
  Hoje -- última quest do dia --> DayComplete
  DayComplete -- cruzou um nível --> LevelUp --> Hoje
```

Avisos que aparecem dentro da Hoje, sem sair dela (artboard `TodayStates`):

- resgate, depois de 2 faltas seguidas na mesma quest;
- lembrete de backup, quando o último tem mais de 7 dias;
- revisão pendente, quando você deixou a revisão para depois.

As quests que o Apple Health conclui chegam já marcadas, com o selo "via Apple Health".

### Fim de semana

```mermaid
flowchart TD
  Abrir -- semana fechou --> ReviewIntro
  ReviewIntro -- depois --> Hoje
  ReviewIntro -- começar --> WeeklyReview
  WeeklyReview -- quest abaixo de 25% por 2 semanas --> LowQuest --> WeeklyReview
  WeeklyReview -- quest graduou --> Graduation
  WeeklyReview -- sugestão aceita ou pulada --> WeeklyReview
  WeeklyReview -- confirmar --> Hoje
  Graduation -- cruzou um nível --> LevelUp --> Hoje
  Graduation --> Hoje
```

Quem decide avançar, manter, recuar ou graduar é o motor (`reviewWeek`). A tela só mostra o resultado e
coleta as duas notas.

### Marcos ao longo dos 66 dias

| Gatilho | Tela |
| --- | --- |
| Primeira conclusão ou revisão que leva o XP total a um nível ainda não celebrado | `LevelUp`, depois do `DayComplete` ou da `Graduation` |
| Streak geral chega ao contrato escolhido (7, 14, 30 ou 50 dias) | `StreakMilestone`, depois do `DayComplete` e do `LevelUp` |
| Primeira abertura da Hoje a partir do Dia 22 e do Dia 45 | `PhaseChange`, depois das celebrações já na fila |
| Quest gradua na revisão | `Graduation`, ao voltar para a Hoje |
| Primeira abertura da Hoje depois do Dia 66, com a revisão da semana 10 salva | `CycleEnd` |

Se dois marcos caírem no mesmo dia, a ordem sugerida é: dia completo, nível, streak, fase.

O "Dia completo" só abre para o dia de hoje: completar o dia de ontem paga o bônus sem a tela. Cada celebração
aparece uma vez: o dia e o maior nível já mostrados ficam guardados, então desfazer e refazer a última quest não
repete a tela.

### Backup e refazer o questionário

```mermaid
flowchart LR
  Settings -- Exportar --> Share[Folha de compartilhamento do iOS]
  Settings -- Importar --> Arquivos[App Arquivos] --> ImportBackup
  ImportBackup -- substituir --> Hoje
  Settings -- Refazer --> RedoQuestionnaire -- confirmar --> Welcome
  CycleEnd -- começar o próximo ciclo --> Contract
  CycleEnd -- refazer o questionário --> Welcome
```

## Padrões de tela

Estes padrões se repetem no protótipo. Uma tela nova deve usar um deles antes de inventar outro.

- **Card de quest:** a cena ocupa o card inteiro, com um véu escuro da esquerda para a direita e de
  baixo para cima. O texto fica embaixo à esquerda e o check, embaixo à direita, com 48 pt. Quest feita
  fica em tons de cinza.
- **Hero com cena:** cerca de 300 pt de cena no topo, com degradê até o fundo, e o conteúdo sobe uns
  40 pt por cima dele (detalhe da quest, Apple Health).
- **Celebração:** a cena ou um brilho ocupa a tela, o texto vai na parte de baixo e há um único botão de
  saída (dia completo, nível, marcos, hábito formado). No código é o `CelebrationScreen`, mostrado pela fila do
  `CelebrationHost`.
- **Folha:** sobe de baixo sobre um véu escuro, com uma alça no topo, uma pergunta curta e opções em
  lista. A ação de cancelar vem como texto, não como botão.
- **Diálogo de confirmação:** só para ação que apaga ou substitui dado (importar, refazer o
  questionário). Diz o que muda e o que fica. No código é o `ConfirmDialog`.
- **Tipografia:** Unbounded no número do dia, no nível e nos títulos; Inter no resto, inclusive nos rótulos curtos
  em caixa alta; JetBrains Mono só em números lado a lado.

Todo texto das telas passa pelo `src/i18n`, em pt-BR e en, inclusive os textos de exemplo do protótipo
quando viram código.

## O que ainda não está decidido

As specs que levam cada tela ao protótipo estão no [`specs/BACKLOG.md`](../specs/BACKLOG.md), seção
"Specs do protótipo de telas". As decisões de produto que ainda faltam estão nas perguntas em aberto de
cada spec e em [`specs/research/screen-gaps.md`](../specs/research/screen-gaps.md).

### Telas e variações propostas em 2026-11-16, ainda sem artboard

As nove specs da seção "Propostas de 2026-11-16" do `BACKLOG.md` pedem telas ou variações que o protótipo não
desenha. O `/analyze` de cada uma registra a falta e segue os padrões desta página até o artboard existir.

| Spec | Tela ou variação | Padrão |
|------|------------------|--------|
| `weekly-availability` | Pergunta dos dias da semana, com atalhos | pergunta de múltipla escolha |
| `exercise-modality-treadmill` | Perguntas de modalidade, equipamento e corpo (campo numérico); meta e registro da esteira no card e na tela da quest. A fatia 1 entregou as perguntas e a meta em tempo, velocidade e distância; a fatia 2 (`treadmill-session-log`) entregou o registro da sessão na tela da quest (card e folha), ainda sem artboard; o card da Hoje não mostra o registro | pergunta; card de quest |
| `health-no-simulated-data` | Tela de saúde do onboarding sem números ("chega na versão nativa") | hero com cena |
| `language-toggle-fix` | Seletor de idioma no topo de todas as telas do onboarding | — |
| `vice-shadows` | Seção da sombra na tela da quest; linha de mudança de estágio na revisão | hero com cena |
| `journey-map` | Card "Jornada" no Insight e a tela da jornada com as três regiões | card; hero com cena |
| `companion` | Companheiro no Perfil e nas celebrações | celebração |
| `chapter-covers` | Capa e título do capítulo na abertura da revisão, no fim do ciclo e o epílogo no contrato do ciclo seguinte | celebração, com a capa no espaço acima do texto |
