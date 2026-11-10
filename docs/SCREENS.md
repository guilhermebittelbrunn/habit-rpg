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
    Welcome --> Perguntas --> Health --> Result --> Plan --> Contract --> NotifPermission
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
| `TodayStates` | Hoje com avisos | estados da Hoje | today-visual, quantity-progress, native-healthkit, backup-settings | Aviso de resgate, sequência encadeada por âncora, água com +250 ml, conclusão via Apple Health, lembrete de backup | Settings |
| `QuestDetail` | Detalhe da quest | a criar | quest-detail | Cena grande, frase se–então, meta de hoje, semana, XP, versão mínima, últimos 7 dias, atributos | DayComplete, SkipSheet, QuestHistory |
| `SkipSheet` | Pular quest | folha na Hoje e no detalhe | today-screen → today-visual | Motivo opcional, regra da falta isolada, atalho para a versão mínima | Hoje |
| `QuestHistory` | Histórico da quest | hoje dentro de `(tabs)/insight` | insight-profile → quest-detail | Calendário do mês só com os dias agendados, taxa, sequência, meta por semana | QuestDetail |
| `PastDay` | Ontem | `(tabs)/today` com o seletor de dia | today-screen | Ontem ainda editável, dias anteriores só leitura, prévia de amanhã | Hoje |
| `DayComplete` | Dia completo | a criar (modal) | celebrations | XP do dia, streak, nível | LevelUp, ReviewIntro |
| `LevelUp` | Subiu de nível | a criar (modal) | celebrations | Rosto do personagem, nível novo, atributos, barra para o próximo nível | Hoje |

### 2. Revisão semanal

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `ReviewIntro` | Revisão pendente | `review` | weekly-review → review-polish | Semana que fechou, número de decisões, opção de deixar para depois | WeeklyReview, Hoje |
| `WeeklyReview` | Revisão | `review`, `review/result` | weekly-review → review-polish | Por quest: conclusão, resultado (avança, mantém, recua), nota de automático de 1 a 10, nota de gosto de 1 a 5; card de sugestão | LowQuest, Graduation |
| `LowQuest` | Quest em risco | folha na revisão | weekly-review → review-polish | Quest abaixo de 25% por 2 semanas: pausar, trocar, remover ou manter | WeeklyReview |
| `Graduation` | Hábito formado | a criar (modal) | celebrations | Quest graduada, +200 XP, vaga aberta para quest nova | Hoje |

### 3. Onboarding

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `Welcome` | Boas-vindas | a criar | onboarding-polish | Personagem, o que é o programa, tempo estimado | Question |
| `Question` | Pergunta de múltipla escolha | `(onboarding)/questions` | onboarding-questionnaire | Progresso, até 3 escolhas em ordem (A2) | QuestionScale |
| `QuestionScale` | Pergunta de escala | `(onboarding)/questions` | onboarding-questionnaire | Escala de 1 a 10 (S7) | Health |
| `Health` | Apple Health | `(onboarding)/health` | onboarding-questionnaire, native-healthkit | O que é lido nos 30 dias, permitir ou pular | Result, HealthEmpty |
| `HealthEmpty` | Sem dados do Apple Health | `(onboarding)/health` | onboarding-questionnaire → onboarding-polish | Acesso negado ou sem histórico; o plano usa as respostas | Result |
| `Result` | Seu perfil | `(onboarding)/result` | onboarding-questionnaire | Radar dos 7 pilares, tipo de reset, foco | Plan |
| `Plan` | Seu plano | `(onboarding)/if-then`, `(onboarding)/plan-review` | onboarding-questionnaire | Quests no formato "Depois de X, eu vou Y", plano para obstáculo, troca por alternativa do mesmo pilar | AnchorEdit, Contract |
| `AnchorEdit` | Editar âncora | inline em `(onboarding)/if-then` | onboarding-questionnaire | Momentos marcados em S11, prévia da frase, remover a quest | Plan |
| `Contract` | Contrato de streak | a criar | milestones | Meta de 7, 14, 30 ou 50 dias com o bônus de cada uma | NotifPermission |
| `NotifPermission` | Permissão de lembretes | a criar (hoje só nos Ajustes) | reminders → onboarding-polish | Por que os lembretes têm prazo, antes do pedido do iOS | FirstDay |
| `FirstDay` | Hoje no Dia 1 | estado da Hoje | today-visual | Aviso da fase de fundação, meta e versão mínima nos cards | Hoje |

O questionário real tem de 14 a 23 perguntas (seção Questionário do PRODUCT-SPEC). O protótipo desenha
só os dois tipos de pergunta que mudam o layout. Escolha única usa o mesmo componente da múltipla, com um
item marcado.

O app separa o plano se–então e a revisão do plano em duas rotas. O protótipo junta as duas numa tela
só; juntar fica fora do corte da `onboarding-polish`.

### 4. Insight, perfil e ajustes

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `Insight` | Insight | `(tabs)/insight` | insight-profile → insight-profile-polish | Radar dos atributos (Dia 1, hoje e projeção do Dia 66), constância de 14 dias, conclusão por quest e por pilar | abas, QuestDetail |
| `Profile` | Perfil | `(tabs)/profile` | insight-profile → insight-profile-polish | Avatar, nível e XP, sequência, dia, total feito, pilares com o foco marcado, hábitos formados com a data, tipo de reset | abas |
| `Settings` | Ajustes | `settings` | backup-settings → settings-polish | Idioma, horários, lembretes, Apple Health, backup, refazer o questionário | ImportBackup, RedoQuestionnaire, Hoje |
| `ImportBackup` | Importar backup | inline em `settings` | backup-settings | Resumo do arquivo e aviso do que vai ser substituído | Hoje, Settings |
| `RedoQuestionnaire` | Refazer questionário | a criar (diálogo) | settings-polish | O que muda e o que fica guardado | Welcome, Settings |

### 5. Marcos do programa

| Artboard | Tela | Rota | Spec | O que mostra | Sai para |
| --- | --- | --- | --- | --- | --- |
| `StreakMilestone` | Marco de streak | a criar (modal) | milestones | Marco atingido (7, 14, 30 ou 50 dias), bônus, próximos marcos | Hoje |
| `PhaseChange` | Nova fase | a criar (modal) | milestones | Entrada na construção (Dia 22) ou na consolidação (Dia 45) e o que muda | Hoje |
| `CycleEnd` | Dia 66 | a criar (modal; hoje há só um texto na Hoje) | milestones | Resumo do ciclo, hábitos formados, quests que seguem para o ciclo 2 | Hoje, RedoQuestionnaire |

### 6. Sistema

| Artboard | Tela | Spec | O que mostra |
| --- | --- | --- | --- |
| `Splash` | Abertura | app-icon-splash | Ícone e nome |
| `Notifications` | Notificações | reminders → app-icon-splash | Texto do lembrete diário e do aviso de resgate na tela bloqueada |

## Fluxos

### Primeiro uso

```mermaid
flowchart TD
  Welcome --> Q[Perguntas<br/>14 a 23, conforme as áreas]
  Q --> H{Apple Health}
  H -- permitiu --> Health
  H -- negou ou sem dados --> HealthEmpty
  Health --> Result
  HealthEmpty --> Result
  Result --> Plan
  Plan <--> AnchorEdit
  Plan --> Contract --> NotifPermission --> FirstDay
```

O perfil, o programa, a semana 1 e o contrato só são gravados no fim do onboarding. Até lá, voltar
uma tela não perde as respostas (onboarding-questionnaire).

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
  Graduation --> Hoje
```

Quem decide avançar, manter, recuar ou graduar é o motor (`reviewWeek`). A tela só mostra o resultado e
coleta as duas notas.

### Marcos ao longo dos 66 dias

| Gatilho | Tela |
| --- | --- |
| Primeira conclusão que cruza o XP de um nível | `LevelUp`, depois do `DayComplete` |
| Streak geral chega a 7, 14, 30 ou 50 dias | `StreakMilestone` |
| Dia 22 e Dia 45 | `PhaseChange` |
| Quest gradua na revisão | `Graduation` |
| Dia 66 | `CycleEnd` |

Se dois marcos caírem no mesmo dia, a ordem sugerida é: dia completo, nível, streak, fase.

### Backup e refazer o questionário

```mermaid
flowchart LR
  Settings -- Exportar --> Share[Folha de compartilhamento do iOS]
  Settings -- Importar --> Arquivos[App Arquivos] --> ImportBackup
  ImportBackup -- substituir --> Hoje
  Settings -- Refazer --> RedoQuestionnaire -- confirmar --> Welcome
  CycleEnd -- refazer antes --> RedoQuestionnaire
```

## Padrões de tela

Estes padrões se repetem no protótipo. Uma tela nova deve usar um deles antes de inventar outro.

- **Card de quest:** a cena ocupa o card inteiro, com um véu escuro da esquerda para a direita e de
  baixo para cima. O texto fica embaixo à esquerda e o check, embaixo à direita, com 48 pt. Quest feita
  fica em tons de cinza.
- **Hero com cena:** cerca de 300 pt de cena no topo, com degradê até o fundo, e o conteúdo sobe uns
  40 pt por cima dele (detalhe da quest, Apple Health).
- **Celebração:** a cena ou um brilho ocupa a tela, o texto vai na parte de baixo e há um único botão de
  saída (dia completo, nível, marcos, hábito formado).
- **Folha:** sobe de baixo sobre um véu escuro, com uma alça no topo, uma pergunta curta e opções em
  lista. A ação de cancelar vem como texto, não como botão.
- **Diálogo de confirmação:** só para ação que apaga ou substitui dado (importar, refazer o
  questionário). Diz o que muda e o que fica.
- **Rótulos em mono:** JetBrains Mono em caixa alta para números e rótulos curtos; Unbounded para
  títulos; Inter para o resto.

Todo texto das telas passa pelo `src/i18n`, em pt-BR e en, inclusive os textos de exemplo do protótipo
quando viram código.

## O que ainda não está decidido

As specs que levam cada tela ao protótipo estão no [`specs/BACKLOG.md`](../specs/BACKLOG.md), seção
"Specs do protótipo de telas". As decisões de produto que ainda faltam estão nas perguntas em aberto de
cada spec e em [`specs/research/screen-gaps.md`](../specs/research/screen-gaps.md).
