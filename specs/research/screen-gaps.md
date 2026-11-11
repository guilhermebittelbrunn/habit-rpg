# Lacunas de telas e fluxos

Nota de trabalho criada a partir da prototipação das telas, em 10/11/2026. Ela junta o que o protótipo
mostrou que ainda falta definir ou construir. Ainda em 10/11/2026, os blocos viraram as onze specs da
seção "Specs do protótipo de telas" do [`BACKLOG.md`](../BACKLOG.md), aprovadas na mesma data. Esta nota fica
como registro de origem; as decisões pendentes estão nas perguntas em aberto de cada spec.

Referências: [`docs/SCREENS.md`](../../docs/SCREENS.md) (inventário e fluxos) e o protótipo em
[`docs/design/`](../../docs/design/README.md).

## 1. Telas que os specs já pedem, agora desenhadas

A regra destas já está na spec original, e o comportamento já existe no código. O que falta é o visual,
que foi para as specs de polimento: `quest-card-scenes`, `today-visual`, `quest-detail`,
`celebrations`, `review-polish`, `onboarding-polish`, `insight-profile-polish`, `settings-polish` e
`quantity-progress`.

| Spec | Telas e estados desenhados | Observação |
| --- | --- | --- |
| today-screen | `EnergyCheckin`, `HardDay`, `TodayStates` (encadeamento, quantidade parcial), `SkipSheet`, `PastDay`, `FirstDay`, `DayComplete`, `LevelUp` | A spec fala em "navegar para dias anteriores" e "ver o plano dos próximos". O protótipo mostra os dois em `PastDay`; falta decidir se amanhã ganha tela própria. |
| today-screen | Registro parcial de quests de quantidade (água, passos) | A spec não diz como registrar parte da meta. O protótipo usa um botão de +250 ml. Falta decidir os incrementos de cada quest de quantidade. |
| weekly-review | `ReviewIntro`, `LowQuest`, `Graduation` | `LowQuest` cobre o caso < 25% por 2 semanas. O caso "nota de gosto ≤ 2 por 2 semanas" usa a mesma folha com outro título. |
| onboarding-questionnaire | `QuestionScale`, `HealthEmpty`, `AnchorEdit` | `AnchorEdit` também resolve "remover" da revisão do plano. |
| insight-profile | `QuestHistory`, conclusão por pilar no `Insight`, hábitos formados no `Profile` | Sem pendência. |
| backup-settings | `ImportBackup`, `RedoQuestionnaire`, lembrete de backup em `TodayStates` | Sem pendência. |
| reminders | `NotifPermission`, `Notifications` | O texto das notificações precisa entrar no i18n (`notifications.*`). |
| native-healthkit | Selo "via Apple Health" em `TodayStates` | Até a F9, o selo aparece com o provider simulado. |

## 2. Regras do PRODUCT-SPEC sem spec nem fluxo

Estas regras existem no PRODUCT-SPEC, mas nenhuma spec as recorta, e nenhuma tela as mostrava antes do
protótipo. Cada uma deve virar spec própria ou entrar numa existente.

### 2.1 Contrato de streak

- **Origem:** PRODUCT-SPEC § XP, atributos e níveis › Streaks ("você escolhe uma meta de 7, 14, 30 ou 50
  dias no início").
- **Protótipo:** `Contract`, como último passo do onboarding, antes da permissão de lembretes.
- **Falta definir:** se o contrato pode ser trocado depois (em Ajustes ou ao cumprir um), e o que
  acontece quando o streak quebra antes da meta.
- **Spec:** `milestones`.

### 2.2 Marcos de streak

- **Origem:** PRODUCT-SPEC § XP, tabela de XP (marco de 7, 14, 30 e 50 dias: +50, +100, +200 e +300).
- **Protótipo:** `StreakMilestone`.
- **Falta definir:** quando a tela aparece (ao fechar o dia que bate o marco, ou ao abrir o app no dia
  seguinte) e a ordem quando coincide com subir de nível.
- **Spec:** `milestones`.

### 2.3 Troca de fase

- **Origem:** PRODUCT-SPEC § Progressão semanal › Fases dos 66 dias (fundação até o Dia 21, construção
  do 22 ao 44, consolidação do 45 ao 66).
- **Protótipo:** `PhaseChange` (Dia 22) e o aviso de fase em `FirstDay`.
- **Falta definir:** o que a tela da consolidação diz e se a fase atual aparece em algum lugar fixo
  (Insight ou Perfil).
- **Spec:** `milestones`.

### 2.4 Dia 66 e o ciclo seguinte

- **Origem:** PRODUCT-SPEC § Fases ("O Dia 66 não é a linha de chegada: quests ainda não graduadas
  seguem para o ciclo seguinte").
- **Protótipo:** `CycleEnd`.
- **Falta definir:** o que zera no ciclo 2 (Dia N, fase, contrato) e o que continua (XP, nível,
  atributos, hábitos formados); se o Insight compara ciclos.
- **Spec:** `milestones`.

### 2.5 Quests feitas dentro do app

- **Origem:** PRODUCT-SPEC § Catálogo de quests, coluna Auto-conclusão: "Manual (no app)" em diário,
  3 gratidões, planejar o dia e revisão de valores; "Timer do app" em bloco de foco e estudo.
- **Conflito:** o BACKLOG deixa as mini-ferramentas (timer, Pomodoro, respiração) para a v2.
- **Protótipo:** nenhuma tela. Hoje essas quests aparecem como qualquer outra, com check.
- **Decisão (10/11/2026):** na v1, essas quests só têm check, como as outras quests manuais. Escrita
  dentro do app e cronômetro ficam para a v2, junto das mini-ferramentas.
- **Destino:** nenhuma spec nova. A coluna Auto-conclusão do catálogo no PRODUCT-SPEC já foi ajustada
  (item 3 da seção 5).

## 3. Sistema

Superficial de propósito: o app é pessoal e não tem marketing.

| Item | Protótipo | Destino |
| --- | --- | --- |
| Ícone e splash | `Splash` | `app-icon-splash` |
| Texto das notificações | `Notifications` | `app-icon-splash` |
| Dia 1 sem histórico | `FirstDay` | `today-visual` |

## 4. Inconsistências encontradas no caminho

- `Main` mostra Flexões com streak de 12 dias, mas Flexões vale de 2 a 4 vezes por semana. O streak por
  quest conta ocorrências agendadas, então o número de exemplo deveria ser menor. O mesmo vale para o
  "5/7" da semana em `QuestDetail`. Ajustar quando o protótipo for revisado.
- O `illustrations.md` pede 4 telas de onboarding em 9:16. O protótipo usa, por enquanto, a folha do
  personagem e as cenas de quest. As 4 ilustrações próprias ainda não foram geradas.

## 5. Mudanças propostas no PRODUCT-SPEC

Os itens 3 e 8 foram aplicados em 10/11/2026. Os itens 2, 4, 6 e 7 foram aplicados em 11/11/2026, junto do
texto do lembrete diário. Os itens 1 e 5 continuam como proposta.

1. **Fases:** escrever o que o usuário vê na troca de fase (hoje a seção só descreve a regra).
2. **Dia 66:** listar o que continua e o que recomeça no ciclo seguinte.
3. **Catálogo (aplicado):** trocar "Manual (no app)" e "Timer do app" por "Manual" nas seis quests (diario,
   gratidao, foco, planejar, estudo, proposito) e dizer, abaixo da tabela, que escrita e cronômetro
   dentro do app ficam para a v2.
4. **Contrato de streak:** dizer em que momento do onboarding a escolha acontece e se pode mudar
   depois.
5. **Telas:** citar o `docs/SCREENS.md` como inventário de telas, para que os specs apontem para ele em
   vez de repetir a lista.
6. **Ilustrações:** trocar "card de quest 2,5:1" por "cena 3:2, recortada no card por um ponto de
   foco" (pergunta da `quest-card-scenes`).
7. **Quantidade:** dizer se quests de quantidade aceitam registro parcial e com que incremento
   (perguntas da `quantity-progress`).
8. **Faixas de nível (aplicado em 10/11/2026):** acrescentar ao § XP, atributos e níveis, logo depois do
   parágrafo "Nível":

   > **Faixas de nível.** O personagem muda de visual em quatro faixas: níveis 1 a 4, 5 a 8, 9 a 12 e 13
   > em diante. As faixas 2, 3 e 4 abrem com 1.000, 3.240 e 6.760 XP. A faixa só troca a imagem do
   > personagem no Perfil e na tela de nível; não mexe em dose, meta nem XP. Quando um nível abre uma faixa
   > nova, a tela "Subiu de nível" mostra o visual novo. O XP continua de um ciclo para o outro, então a
   > faixa também continua.

   Arte: lote 13 do `docs/design/art-prompts.md`. Spec que usaria: `celebrations` (tela de nível) e
   `insight-profile-polish` (avatar do Perfil).
