# Habit RPG — Especificação do produto

> Fonte de verdade do que o app faz. Nasceu no Claude Doc de 08/11/2026 e agora vive aqui: mudança de
> regra entra neste arquivo **antes** do código (ver [`AI-WORKFLOW.md`](AI-WORKFLOW.md)). A teoria por trás
> das regras está em [`KNOWLEDGE-BASE.md`](KNOWLEDGE-BASE.md); as regras numeradas de lá são citadas como
> `KB-n`.

## Visão geral

O app é um rastreador de hábitos gamificado de 66 dias, de uso pessoal, com o visual do Life Reset e um motor de regras próprio. Tudo roda no aparelho, sem servidor: um questionário gera um perfil, o perfil escolhe quests de um catálogo, e as quests sobem de dificuldade semana a semana. O Apple Health define o ponto de partida e conclui quests sozinho quando há dados.

**Princípios**

- Regras determinísticas e explicáveis: a mesma resposta sempre gera o mesmo plano.
- Começar pequeno: 4 a 7 quests na semana 1, com dose mínima.
- Progressão gradual e adaptada à sua taxa de conclusão real.
- Tudo editável depois: quests, metas e dias.
- Dados reais antes de respostas: o Apple Health vence o questionário quando os dois existem.
- Regras de formação de hábito vindas da pesquisa, não do Life Reset: âncora fixa, versão mínima, graduação por automaticidade e substituto para maus hábitos (aba Base de conhecimento).

**O que as duas gravações do Life Reset mostraram, e o que muda aqui**

| No Life Reset | Neste app |
| --- | --- |
| Atributos do Dia 1 fixos para todos (47/53/44/58/51) | Base ajustada pelos pilares do perfil |
| Cada quest alimenta 2 atributos; 25 XP por conclusão | Mantido |
| Água e limite de redes para todos | Mantido como base universal |
| Cada área escolhida abre um bloco de perguntas | Mantido, sem perguntas de marketing |
| Pilar mais fraco e foco calculados separadamente (Body vs Drive) | Um único cálculo: o pilar mais fraco é o foco |
| Horários mudam 15 min por semana; abstinência começa em 3× por semana | Mantido como regra de rampa |
| Ranking e "pessoas como você" fictícios | Fora; a comparação é com você mesmo |

## Stack técnica

React Native com Expo. As features F0 a F8 rodam no **Expo Go**, sem Xcode, com dados de saúde simulados; a F9 passa para *dev build* instalado pelo Mac com conta Apple gratuita. HealthKit, App Groups e Background Modes funcionam nessa conta; push remoto e iCloud não.

| Peça | Escolha | Observação |
| --- | --- | --- |
| Base | Expo SDK 58 (React Native 0.88); `expo-dev-client` a partir da F9 | O Expo Go não carrega HealthKit |
| Saúde | `@kingstinct/react-native-healthkit` 16.x + `react-native-nitro-modules` | Config plugin para Expo; leitura, escrita e assinaturas de mudanças |
| Dados | `expo-sqlite` para tudo, inclusive preferências (tabela `settings`) | Tudo local; MMKV ficou de fora por não rodar no Expo Go |
| Estado | Zustand | Simples e sem boilerplate |
| Navegação | `expo-router` | Abas da v1: Hoje, Insight, Perfil (Temporada fica para a v2) |
| Lembretes | `expo-notifications` (locais) | Push remoto exige conta paga |
| Widgets (v2) | `@bacons/apple-targets` + extensão WidgetKit | A validar; depende de App Groups |
| Fontes | Unbounded ou Archivo Expanded, Inter, JetBrains Mono | Substitutas gratuitas das originais |
| Idiomas | expo-localization + i18next, pt-BR e en | Troca por bandeira nas configurações; perguntas, quests e textos do motor nos dois idiomas |

**Limites da conta gratuita**

- O app expira 7 dias depois de cada build; basta rodar `npx expo run:ios --device` de novo pelo Mac.
- No máximo 3 apps de desenvolvimento por aparelho.
- Sem iCloud: uma exportação em JSON para o app Arquivos serve de backup.

**Modos de instalação**

| Modo | Como instala | Dura | Depende do Mac |
| --- | --- | --- | --- |
| Interface e motor (agora) | Expo Go, o app do Expo baixado da App Store; sem Xcode e sem build | Sem prazo | Sim, durante o uso. Sem HealthKit: usa dados de saúde simulados |
| Desenvolvimento nativo (com HealthKit) | Build de desenvolvimento via `npx expo run:ios --device`, conta gratuita | 7 dias | Sim: busca o código no Mac a cada abertura |
| Uso diário, fase de testes | Build Release (`--configuration Release`), conta gratuita | 7 dias | Só para reinstalar |
| Uso diário, app validado | Build na nuvem pelo EAS + Apple Developer Program (US$ 99/ano); mudanças chegam pelo EAS Update | 1 ano | Não |

O banco SQLite sobrevive a atualizações e reinstalações, desde que o app não seja apagado. Automatizar a renovação semanal (por exemplo, com AltStore) fica para depois.

## Questionário

São 14 a 23 perguntas, conforme as áreas escolhidas, contra 29 do original. Ficaram de fora idade, gênero e origem do download. Altura e peso entram só como resposta opcional (B8), usada apenas no ponto de partida do exercício e nunca mostrada como avaliação. Entraram três perguntas novas: minutos livres por dia (S9), preferência de horário (S10) e momentos fixos da rotina (S11). As duas primeiras limitam o plano ao tempo real disponível; a terceira dá a cada quest uma âncora.

```mermaid
flowchart LR
  A["Abertura<br/>A1 estado · A2 áreas"] --> BL{"Blocos por área<br/>marcada em A2"}
  BL --> B["B Saúde"]
  BL --> C["C Mental"]
  BL --> D["D Disciplina"]
  BL --> E["E Crise"]
  BL --> F["F Carreira / Estudo"]
  BL --> G["G Relacionamentos"]
  BL --> H["H Propósito"]
  BL --> V["V1 Vícios<br/>(sem Disciplina)"]
  B & C & D & E & F & G & H & V --> S["Base<br/>S1–S11"]
  S --> AH["Apple Health<br/>30 dias"]
  AH --> P["Plano se–então<br/>+ revisão"]
```

B2 e B5 a B8 ficam no bloco base: aparecem para todos, porque movimento entra no plano mesmo sem a área Saúde. Só aparecem os blocos das áreas marcadas em A2; o bloco de vícios (V1) entra quando Disciplina não foi escolhida.

| ID | Pergunta | Opções | Quando aparece | Sinal gerado |
| --- | --- | --- | --- | --- |
| A1 | Como está sua vida agora? | Satisfeito · Bem, quero melhorar · Nem bem nem mal · Triste · No fundo do poço | Sempre | `estado` 1–5 |
| A2 | Quais áreas precisam de atenção? (até 3, em ordem) | Saúde e forma física · Saúde mental · Disciplina e hábitos · Carreira e produtividade · Estudo · Relacionamentos · Propósito · Crise e reconstrução | Sempre | `areas[]` com peso 3/2/1 |
| B1 | Objetivo de saúde | Perder peso · Ganhar força · Condicionamento · Energia e sono · Aparência | Área Saúde | `objetivo` |
| B2 | Quantos dias por semana você se exercita hoje? | Nenhum · 1 dia · 2 ou 3 dias · 4 dias ou mais | Sempre (bloco base) | `diasTreino`; "Nenhum" liga a vaga de movimento |
| B3 | Maior obstáculo | Sem tempo · Sem motivação · Não sei começar · Desisto rápido · Lesão | Área Saúde | `bloqueio` |
| B4 | Limitações físicas (várias) | Joelho · Tornozelo · Quadril · Costas · Ombro · Articulações · Coração ou respiração · Nenhuma | Área Saúde | `restricoes[]` (filtra quests) |
| B5 | O que você tem em casa para se exercitar? (vários) | Esteira · Bicicleta ou ergométrica · Halteres ou kettlebell · Elástico · Barra fixa · Nenhum | Sempre (bloco base) | `equipamentosCasa[]` |
| B6 | A que você tem acesso fora de casa? (vários) | Academia · Piscina · Parque ou rua · Nenhum | Sempre (bloco base) | `acessos[]` |
| B7 | Que tipo de exercício você prefere? (vários) | Caminhar na rua · Correr · Esteira em casa · Bicicleta · Musculação · Treino em casa com o peso do corpo · Natação · Alongamento ou yoga | Sempre (bloco base) | `modalidades[]` |
| B8 | Altura, peso e atividade nos últimos 3 meses (opcional) | altura (cm) · peso (kg) · Parado · Caminhadas leves · Algum treino · Treino regular · Prefiro não informar | Sempre (bloco base) | ponto de partida da esteira e da caminhada |
| C1 | O que mais afeta sua mente? | Ansiedade · Estresse · Tristeza · Solidão · Raiva | Área Mental | `mente` |
| C2 | Como você lida hoje? | Nada · Celular · Exercício · Conversar · Substâncias | Área Mental | `enfrentamento` |
| D1 | Mau hábito principal | Redes sociais · Pornografia · Cigarro · Games · Junk food · Álcool · Procrastinação | Área Disciplina | `vicios[0]` |
| D2 | O que te faz recair? | Estresse · Tédio · Sozinho · Tarde da noite · Pressão social | Área Disciplina | `gatilho` (horário dos lembretes) |
| V1 | Algum vício? (vários) | Mesmas opções de D1 · Nenhum | Disciplina não escolhida | `vicios[]` |
| E1 | Em que fase você está? | Sobrevivendo · Estabilizando · Pronto para reconstruir · Olhando pra frente | Área Crise | `fase` |
| E2 | Do que mais precisa? | Estrutura · Processar emoções · Saúde básica · Propósito · Apoio | Área Crise | `necessidade` |
| F1 | O que quer melhorar no trabalho ou estudo? | Concentração · Organização · Ler mais · Aprender algo novo | Área Carreira ou Estudo | `foco_trabalho` |
| G1 | O que quer nas relações? | Falar mais com família e amigos · Conhecer pessoas · Relação a dois | Área Relacionamentos | `foco_social` |
| S1 | Como é seu sono? | Bem · Ok · Ruim · Irregular | Sempre | `sono` 1–4 |
| S2 | Quer ajuda com o sono? | Acordar mais cedo · Dormir mais horas · Não | Sempre | liga quests de sono |
| S3 | A que horas quer acordar? | 5–6 h · 6–7 h · 7–8 h · 8 h ou mais | S2 ≠ Não | `acordarAlvo` |
| S4 | Como é sua alimentação? | Saudável · Inconsistente · Conveniência · Não penso nisso | Sempre | `alimentacao` 1–4 |
| S5 | O quanto seus dias são previsíveis? | Muito · Quase sempre · Muda toda semana · Turnos · Caótico | Sempre | `ritmo` (espalha ou concentra dias) |
| S6 | Qual frase te descreve? | Travo no básico · Preciso de estrutura · Já sou disciplinado · Quero alta performance | Sempre | `disciplina` 1–4 |
| S7 | Qual a sua confiança de cumprir o plano nos dias que você escolheu? | 1 a 10 | Sempre | `confianca` |
| S8 | Como gosta de ser desafiado? | Leve · Gradual · Puxado · Máximo | Sempre | `desafio` 1–4 |
| S9 | Quantos minutos por dia você tem para hábitos? | 15 · 30 · 45 · 60+ | Sempre | `orcamentoMin` |
| S10 | Quando prefere fazer as quests? | Manhã · Tarde · Noite · Tanto faz | Sempre | horário padrão dos lembretes |
| S11 | Quais destes momentos acontecem todo dia, mais ou menos no mesmo horário? (vários) | Acordar · Café da manhã · Chegar ao trabalho · Almoço · Chegar em casa · Jantar · Escovar os dentes à noite · Deitar | Sempre | ancoras\[\] (gatilho de cada quest) |
| S12 | Em quais dias da semana você consegue praticar seus hábitos? (vários) | Seg · Ter · Qua · Qui · Sex · Sáb · Dom, com os atalhos Dias úteis, Seg/Qua/Sex e Todos | Sempre | `diasDisponiveis[]` (teto das quests de prática) |
| H1 | O que dá sentido aos seus dias? | Fé ou espiritualidade · Ajudar outras pessoas · Construir algo · Família · Ainda estou descobrindo | Área Propósito | foco\_proposito |

Depois das perguntas vem a tela do Apple Health, que lê 30 dias de passos, distância, treinos e sono (seção Integração com Apple Health).

Depois do plano montado, vêm duas telas finais:

- **Plano se–então:** cada quest aparece como "Depois de \[âncora\], eu vou \[ação\]", com a âncora sugerida a partir de S11 e editável. A frase fica no card da quest.
- **Revisão:** cada quest mostra 2 alternativas do mesmo pilar para trocar, e pode ser removida. Hábitos escolhidos pela própria pessoa ficam mais fortes (Singh, 2024).

## Perfil: pilares, foco e tipo

O perfil tem 7 pilares de 0 a 100. O mais fraco vira o foco do programa, num cálculo só, sem a contradição do original (Body fraco, foco em Drive). Os 6 pilares do Life Reset ficam, e entra um sétimo, Drive, para medir disciplina, foco e produtividade, que no original não tinham pilar próprio. O radar vira um heptágono.

**Pilares:** Body (corpo) · Mind (mente) · Rest (sono) · Fuel (alimentação e hidratação) · Drive (disciplina e foco) · Connection (relações) · Purpose (propósito, valores e espiritualidade).

**Cálculo:** todos começam em 60; cada regra abaixo soma ou subtrai; o resultado fica entre 10 e 90.

| Sinal | Regra | Pilar afetado |
| --- | --- | --- |
| A2 áreas | 1ª área −15, 2ª −10, 3ª −5 no pilar da área | Saúde → Body · Mental e Crise → Mind · Propósito → Purpose · Disciplina, Carreira e Estudo → Drive · Relacionamentos → Connection |
| A1 estado | Triste −10 · No fundo do poço −20 | Mind |
| B2 nível físico | Iniciante −15 · Inconsistente −10 · Já ativo +10 | Body |
| S1 sono | Ruim −15 · Irregular −20 | Rest |
| S4 alimentação | Inconsistente −5 · Conveniência −15 · Não penso −20 | Fuel |
| S6 disciplina | Travo no básico −15 · Já disciplinado +10 | Drive |
| D1/V1 vícios | −5 por vício, até −15 | Drive |
| C1/C2 | Lida com celular ou substâncias −10 | Mind |
| Health: passos | Média < 5.000 −10 · < 3.000 −15 | Body |
| Health: treinos | < 1 por semana −10 · ≥ 3 por semana +10 | Body |
| Health: sono | Média < 6,5 h −15 | Rest |

Empate no pilar mais fraco: vence o pilar da área escolhida primeiro em A2.

**Tipo de reset.** Define só o tom dos textos e um ajuste de dose. A primeira regra que bater vence.

| Ordem | Tipo | Regra | Ajuste de dose |
| --- | --- | --- | --- |
| 1 | Rebuilder | Área Crise ou A1 = No fundo do poço | −1 nível |
| 2 | Starter | B2 = Iniciante ou S6 = Travo no básico | −1 nível |
| 3 | Fighter | B3 = Desisto rápido | 0 |
| 4 | Striver | S6 = Alta performance e S7 ≤ 5 | 0 |
| 5 | Disciplined | S6 = Já disciplinado | +1 nível |
| 6 | Optimizer | A1 = Satisfeito e S6 ≥ Preciso de estrutura | +1 nível |
| 7 | Seeker | Área Propósito ou Mental em A2 | 0 |
| 8 | Challenger | Nenhuma das anteriores | 0 |

## Catálogo de quests

O catálogo inicial tem 33 quests. Cada uma alimenta exatamente 2 atributos, tem uma meta inicial e uma meta da semana 10, e pode ser concluída pelo Apple Health quando houver dados. Os atributos são CON (confiança), FOC (foco), DIS (disciplina), STR (força) e WIS (sabedoria).

| ID | Quest | Pilar | Atributos | Meta inicial → semana 10 | Frequência inicial | Auto-conclusão |
| --- | --- | --- | --- | --- | --- | --- |
| agua | Beber água | Fuel | CON + STR | 2 L → 2,5 L | 7× | Opcional (água no Health) |
| redes | Limite de redes sociais | Drive | FOC + DIS | 4 h → 2 h (−15 min/sem) | 7× | Manual |
| acordar | Acordar no horário | Rest | FOC + DIS | Horário atual → alvo (−15 min/sem) | 6× (não no Dia 1) | Sono |
| dormir | Na cama no horário | Rest | CON + DIS | Acordar − 8 h, recuando 15 min/sem | 7× | Sono |
| celular\_quarto | Celular fora do quarto | Rest | DIS + FOC | Sim/não | 7× | Manual |
| sol | Luz do sol pela manhã | Rest | CON + FOC | 5 → 15 min | 3× → 7× | Manual |
| passos | Caminhar | Body | STR + DIS | Baseline + 1.000 → 10.000 passos | 7× | Passos |
| flexoes | Flexões | Body | STR + CON | 10 → 30 | 2× → 4× | Manual |
| abdominais | Abdominais | Body | STR + DIS | 10 → 30 | 1× → 3× | Manual |
| forca | Treino de força (academia) | Body | STR + DIS | 30 → 50 min | 2× → 4× | Treinos |
| corrida | Caminhada ou corrida | Body | STR + CON | 1 → 5 km | 2× → 3× | Distância |
| bike | Pedalar | Body | STR + FOC | 20 → 45 min | 1× → 3× | Treinos |
| esteira | Esteira em casa | Body | STR + CON | Sessão de tempo e velocidade: ponto de partida por B8 → 30 min e +2,0 km/h | 2× → 4× | Manual |
| alongar | Alongamento ou mobilidade | Body | STR + FOC | 5 → 15 min | 3× → 5× | Manual |
| refeicao | Refeição com proteína e vegetais | Fuel | STR + CON | 1 → 2 refeições | 3× → 7× | Manual |
| meditar | Meditar | Mind | CON + WIS | 10 → 25 min | 3× → 6× | Mindfulness |
| diario | Diário | Mind | CON + WIS | 3 linhas → 1 página | 3× → 7× | Manual |
| respirar | Respiração guiada | Mind | FOC + CON | 2 → 5 min | 7× | Mindfulness |
| gratidao | 3 gratidões | Purpose | WIS + CON | 3 itens | 7× | Manual |
| leitura | Ler | Drive | WIS + FOC | 5 → 20 páginas | 5× | Manual |
| foco | Bloco de foco (Pomodoro) | Drive | FOC + DIS | 1 → 3 blocos de 25 min | 5× (dias úteis) | Manual |
| planejar | Planejar o dia (3 prioridades) | Drive | FOC + WIS | Sim/não | 7× | Manual |
| contato | Falar com alguém próximo | Connection | CON + WIS | 1 conversa | 2× → 5× | Manual |
| sem\_porn | Sem pornografia | Drive | CON + DIS | Sim/não | 3× → 7× (+1 dia/sem) | Manual |
| sem\_alcool | Sem álcool | Drive | CON + DIS | Sim/não | 3× → 7× (+1 dia/sem) | Manual |
| sem\_cigarro | Sem cigarro | Drive | CON + DIS | Sim/não | 3× → 7× (+1 dia/sem) | Manual |
| games | Limite de games | Drive | FOC + DIS | 2 h → 1 h | 3× → 7× | Manual |
| ambiente | Ajustar o ambiente (sem álcool em casa, apps fora da tela inicial, cigarro fora de alcance) | Drive | DIS + FOC | Sim/não | 1× na semana 1, depois só conferir | Manual |
| preparar | Preparar o amanhã (roupa, mochila, primeira tarefa) | Drive | DIS + WIS | Sim/não | 5× → 7× | Manual |
| estudo | Estudar ou praticar algo novo (idioma, curso, instrumento) | Drive | WIS + FOC | 10 → 30 min | 3× → 5× | Manual |
| caminhada\_refeicao | Caminhar depois de uma refeição | Body | STR + CON | 5 → 15 min | 3× → 7× | Passos |
| proposito | Revisão de valores e metas (o que importa nesta semana) | Purpose | WIS + DIS | 5 → 15 min | 1× | Manual |
| ajudar | Ajudar alguém ou um gesto de gentileza | Purpose | CON + WIS | 1 gesto | 1× → 3× | Manual |

Na v1, as quests de escrita ou de tempo (diário, gratidões, planejar, revisão de valores, foco e estudo) são concluídas com um toque, como as outras quests manuais. Escrever dentro do app e cronometrar ficam para a v2, junto das mini-ferramentas.

**Quests de quantidade.** A água aceita registro parcial, em passos de 250 ml. A quest conta como concluída quando o total do dia chega à meta, com o XP normal; o parcial não vale XP. Um passo de 250 ml cumpre a versão mínima. Quando o Apple Health também informar a água (F9), vale o maior entre o total marcado à mão e o lido, para o mesmo copo não contar duas vezes. As outras quests de quantidade continuam com conclusão única.

**Filtros:** `restricoes[]` remove quests de impacto (corrida com joelho, tornozelo ou quadril; flexões com ombro; abdominais com costas). `equipamentos[]` libera força e bike. Junk food e procrastinação não viram abstinência: entram como `refeicao` e `foco`. A esteira só entra para quem marcou esteira em B5. Quests da modalidade marcada em B7 somam 0,2 à pontuação (número provisório, sem fonte).

**Campos extras de cada quest** (vindos da Base de conhecimento)

- `ancoraPadrao`: o momento da rotina sugerido como gatilho ("depois do café" para `meditar`, "ao deitar" para `diario`). O app escolhe entre as âncoras marcadas em S11.
- `versaoMinima`: a versão de 2 minutos usada nas semanas 1–3 e no aviso de resgate ("1 flexão", "1 página", "1 minuto de meditação").
- `substituto` (só nas quests de abstinência): a ação feita no lugar, ligada ao gatilho de recaída D2. Exemplos: tarde da noite → ler 10 min; tédio → caminhar 5 min; estresse → respiração guiada. Não existe hábito de *não* fazer algo; o substituto é o que vira hábito.

## Montagem do plano

O plano da semana 1 sai de oito passos fixos, aplicados em ordem, e respeita dois limites: o número de quests do nível de dose e os minutos livres de S9.

1. **Base universal:** `agua` e `redes`, todos os dias, como no original.
2. **Sono:** se S2 ≠ Não, entra `acordar`; se a resposta foi "Dormir mais horas", entra também `dormir`. O horário inicial é a mediana de 14 dias do Apple Health, ou o horário respondido.
3. **Foco:** as 2 quests do pilar mais fraco com maior pontuação.
4. **Demais áreas:** 1 quest por área restante de A2, na ordem escolhida.
5. **Vícios:** até 2 quests de abstinência, na ordem de D1/V1, cada uma com seu `substituto` ligado ao gatilho D2. Entra também 1 quest `ambiente` na semana 1.
6. **Corte:** enquanto passar do limite de quests ou de minutos, sai a candidata de menor pontuação. A base universal e a quest de sono nunca saem.
7. **Âncora:** cada quest recebe um momento de S11, de preferência a sua `ancoraPadrao`; se ela não foi marcada, a âncora mais próxima do horário preferido (S10). No máximo 2 quests por âncora.
8. **Plano se–então e revisão:** as duas telas finais do questionário, onde você confirma, troca ou remove cada quest.

**Vaga de movimento.** Com B2 = Nenhum, entra uma quest de movimento que não sai no corte, como a base e o sono: a esteira, se B5 tem esteira e B7 tem esteira ou caminhar; senão `post_meal_walk`; com limitação de joelho ou quadril, `stretching`.

**Pontuação de cada candidata**

```latex
\text{score} = 0{,}5 \cdot \text{casa com foco ou áreas} + 0{,}3 \cdot \frac{100 - \text{pilar da quest}}{100} + 0{,}2 \cdot \text{atributo ainda não coberto}
```

O "atributo ainda não coberto" não conta os atributos da base universal (passo 1). Sem isso, água e redes cobrem STR, CON, FOC e DIS, e nenhuma quest de Body ganha esse bônus.

**Nível de dose.** Sai da média de S8 (desafio), S6 (disciplina) e da confiança S7 convertida para 1–4, arredondada, mais o ajuste do tipo de reset. O resultado fica entre 1 e 4.

| Nível | Quests na semana 1 | Meta inicial | Frequência inicial | Rampa |
| --- | --- | --- | --- | --- |
| 1 · Leve | 4 | Início da faixa | −1 dia em relação ao catálogo (mín. 1) | Chega à meta na semana 10 |
| 2 · Gradual | 5 | Início da faixa | Como no catálogo | Semana 9 |
| 3 · Puxado | 6 | 20% da faixa | +1 dia | Semana 8 |
| 4 · Máximo | 7 | 35% da faixa | +2 dias | Semana 6 |

**Distribuição na semana**

- A semana começa no dia em que o programa começa. O Dia 66 é o dia de início + 65.
- Uma quest de N× por semana fica em dias espaçados (≈ 7/N dias de intervalo). Cada quest tem um deslocamento diferente, para que as de 3× não caiam todas nos mesmos dias.
- **Dias fixos:** os dias de cada quest se repetem toda semana. Quando a frequência sobe, entra um dia novo e os antigos ficam (69% das pessoas iam à academia nos mesmos dias da semana; Buyalskaya, 2023).
- **Manhã primeiro:** com S10 = Tanto faz, quests novas vão para âncoras da manhã (alongamento virou hábito em 106 dias de manhã contra 154 à noite; Singh, 2024).
- **Dias disponíveis (S12):** as quests de frequência menor que 7× no catálogo só caem nos dias marcados em S12; as de 7× (água, sono, redes, abstinência e as demais diárias) seguem todos os dias. A frequência inicial é no máximo o número de dias marcados menos 1 (mínimo 1), e a rampa só soma dias dentro deles. Sem resposta, valem os 7 dias.
- Com S5 = Caótico ou Turnos, o app sugere os dias, mas a quest fica flexível: vale qualquer dia da semana até cumprir N.
- `acordar` não conta no Dia 1.

## Progressão semanal e adaptação

Toda semana, cada quest sobe um passo em direção à meta, e só avança se você concluiu pelo menos 80% na semana anterior. Assim o plano acompanha o seu ritmo real, não o planejado.

**Meta da semana w** (W = semana em que a meta é atingida, conforme o nível de dose; o passo só conta nas semanas aprovadas):

```latex
\text{meta}(w) = \text{início} + (\text{alvo} - \text{início}) \cdot \min\left(1, \frac{\text{passos aprovados}}{W - 1}\right)
```

Horários andam 15 minutos por passo (acordar 9:30 → 7:15 em 9 passos, como no original). A frequência segue a mesma regra, de 1 em 1 dia.

**Semanas 1–3, só a versão mínima.** Toda quest nova começa pela `versaoMinima`, porque ações simples se automatizam mais rápido. A rampa da meta começa na semana 4 da quest. Horários de sono são a exceção: andam 15 min por semana desde o início.

**Esteira.** A meta é uma sessão de tempo e velocidade; a distância é calculada. No dia, você registra o que fez (tempo e velocidade, ou só a distância), e a quest conta se o registro atinge o tempo ou a distância da meta. Versão mínima: 10 minutos na velocidade de partida. Ponto de partida pela atividade de B8, ou "parado" se B8 indicar peso alto para a altura: parado, 15 min a 4,5 km/h; caminhadas leves, 20 min a 5,0 km/h; algum treino, 20 min a 6,0 km/h; treino regular, 25 min a 7,5 km/h. Sem B8, vale o nível de B2. Da semana 4 em diante, cada semana aprovada soma 5 minutos até 30; depois, 0,3 km/h por semana até +2,0 km/h sobre a velocidade de partida. Números provisórios, sem fonte.

**Limite do sono:** a rampa de `acordar` e `dormir` para quando o sono medido fica abaixo de 7 h por uma semana, e nunca leva o horário para antes do que você precisa. O cronotipo é em parte genético; forçar demais dá errado.

**Revisão no fim de cada semana do programa**

| Situação da quest | O que acontece |
| --- | --- |
| Nota de automaticidade ≥ 8 por 2 semanas e ≥ 80% de conclusão | **Gradua**: sai do plano ativo e vai para "Hábitos formados"; abre vaga para uma sugestão nova |
| ≥ 95% por 2 semanas seguidas | Avança e sugere uma quest nova (card "Sugestão", aceitar ou pular) |
| 80–94% | Avança um passo |
| 50–79% | Mantém a meta da semana |
| < 50% | Volta um passo e tira 1 dia de frequência (mínimo 1×) |
| < 25% por 2 semanas | Pergunta se quer pausar, trocar ou remover a quest |

**Nota de automaticidade.** No fim de cada semana, o app pergunta para cada quest ativa: "Quanto isto já é automático?", de 1 (nada) a 10 (totalmente). É a mesma pergunta da ficha de 10 semanas de Gardner (2012). O hábito é dado como formado por essa nota, não pelo calendário, porque o tempo real varia de 4 a 335 dias.

**Resgate.** Duas ocorrências perdidas seguidas de uma mesma quest disparam um aviso com a versão mínima ("só 1 flexão hoje"). O tempo desde a última vez foi o melhor preditor de abandono em 76% das pessoas (Buyalskaya, 2023).

**Lembretes.** Cada quest tem lembrete diário só nas suas 3 primeiras semanas; depois, apenas o aviso de resgate. Lembretes aumentam a repetição, mas atrapalham a automaticidade (Wood e Rünger, 2016); quem passa a disparar a quest é a âncora. O corpo do lembrete diário é a frase se–então com a meta do dia ("Depois de acordar, eu vou fazer 1 flexão").

**Fases dos 66 dias**

- **Dias 1–21, fundação:** nenhuma quest nova; versões mínimas; a meta é proteger o streak.
- **Dias 22–44, construção:** até 2 quests novas, pelas sugestões aceitas ou pelas vagas abertas por graduação.
- **Dias 45–66, consolidação:** sem quests novas; as metas chegam ao alvo.
- **O Dia 66 não é a linha de chegada:** quests ainda não graduadas seguem para o ciclo seguinte, partindo das metas atingidas. As graduadas ficam em "Hábitos formados", com marcação diária opcional.
- **Ciclo seguinte:** zeram o Dia N, a fase e o contrato; continuam XP, nível, atributos e hábitos formados.
- **Troca de fase visível:** na primeira abertura do Dia 22 e do Dia 45, uma tela explica a fase que começa. A fase atual aparece no Insight, ao lado de "Dia N de 66".
- **Companheiro:** uma raposa com a cauda em chama acompanha o personagem. Ela cresce com a fase (filhote na fundação, jovem na construção, adulta na consolidação) e aparece em forma de chama nas celebrações. É só visual; não mexe em regra, XP nem plano.
- **Mudança de vida** (casa nova, emprego novo, viagem longa): o app sugere refazer o questionário. As âncoras antigas somem, e é também uma janela para largar maus hábitos (Wood e Rünger, 2016).

## Recursos extras do motor

Cinco recursos completam o motor. Três têm alguma base nas fontes lidas; o check-in de energia e o modo dia difícil são decisões de design, sem estudo por trás.

| Recurso | Como funciona | Base |
| --- | --- | --- |
| Plano para obstáculos | Na tela de revisão, cada quest ganha um segundo "se–então" para o obstáculo mais provável: "Se eu chegar tarde, então faço a versão mínima". O app sugere o obstáculo a partir de B3 e D2. | Planos se–então tiveram efeito d = 0,77 para não sair dos trilhos (Gollwitzer e Sheeran) |
| Encadeamento | Quests com a mesma âncora viram uma sequência: âncora → passo-gatilho → hábito ("café → abrir o app de meditação → meditar"). Aparecem juntas no card. | Modelo de encadeamento de Michael Kim (NIH Record); fonte de mercado |
| Check-in de energia | Um toque opcional ao abrir o app: energia baixa, normal ou alta. Fica no histórico e entra na revisão semanal. | Design |
| Modo dia difícil | Com energia baixa, o dia mostra só as versões mínimas. Cumprir a mínima conta como conclusão, com metade do XP. | Design; apoiado pelo achado de que faltar um dia não tem custo duradouro (Lally) |
| Nota de gosto | Na revisão semanal, além da automaticidade, a pergunta "quanto você gosta disto?" (1 a 5). Nota ≤ 2 por 2 semanas sugere trocar por uma alternativa do mesmo pilar. | Gostar da atividade apareceu como mediador do hábito de exercício (Singh, 2024; só na parte lida em resumo) |

## XP, atributos e níveis

Cada quest concluída vale 25 XP e +1 ponto em cada um dos seus 2 atributos, a mesma regra observada no original. Com cerca de 6 quests por dia, os 66 dias rendem perto de 10.000 XP.

**XP**

| Evento | XP |
| --- | --- |
| Quest concluída | 25 |
| Bônus de início: cada uma das 21 primeiras conclusões de uma quest | +10 |
| Dia completo (todas as quests do dia) | +25 |
| Semana com ≥ 80% de conclusão | +100 |
| Quest graduada | +200 |
| Marco de streak (7, 14, 30, 50 dias) | +50 / +100 / +200 / +300 |

**Nível:** o XP total para chegar ao nível n segue a fórmula abaixo. 10.000 XP dá nível 15; o nível 2 vem com 160 XP, no primeiro ou segundo dia.

```latex
\text{XP}_{\text{total}}(n) = 40 \cdot n^2
```

**Faixas de nível.** O personagem muda de visual em quatro faixas: níveis 1 a 4, 5 a 8, 9 a 12 e 13 em diante. As faixas 2, 3 e 4 abrem com 1.000, 3.240 e 6.760 XP. A faixa só troca a imagem do personagem no Perfil e na tela de nível; não mexe em dose, meta nem XP. Quando um nível abre uma faixa nova, a tela "Subiu de nível" mostra o visual novo. O XP continua de um ciclo para o outro, então a faixa também continua.

**Atributos no Dia 1.** O original usa os mesmos números para todos. Aqui cada atributo parte de 50, ajustado pelos pilares: STR ← Body; FOC ← Drive; DIS ← média de Drive e Rest; WIS ← média de Mind e Purpose; CON ← média de Mind e Connection.

```latex
\text{atributo}_{\text{dia 1}} = 50 + \frac{\text{pilar} - 60}{4}
```

**Projeção do Dia 66** = atributo do Dia 1 + soma das conclusões planejadas que alimentam esse atributo, supondo 100%. Ela é recalculada a cada revisão semanal e aparece tracejada no radar, como no original.

**Streaks**

- **Streak geral:** dias seguidos com pelo menos 80% das quests do dia.
- **Streak por quest:** ocorrências agendadas seguidas concluídas (dias sem a quest não quebram). Uma falta isolada, depois de 3 cumprimentos seguidos, não zera o streak: faltar um dia não teve custo duradouro na formação do hábito (Lally, 2010).
- **Sombra do vício:** cada quest ligada a um vício de D1 ou V1 tem uma sombra com três estágios pelo streak da quest: forte de 0 a 6, enfraquecida de 7 a 20, quase vencida de 21 em diante. Quando a quest gradua, a sombra some. Quando o streak zera, a sombra volta um estágio. É só visual; não muda XP nem plano.
- **Contrato:** você escolhe uma meta de 7, 14, 30 ou 50 dias no fim do onboarding; ao atingi-la, recebe o bônus de marco. Só o marco do contrato paga bônus e abre a tela do marco, que aparece ao fechar o dia, depois de "Dia completo" e "Subiu de nível". Se o streak quebrar antes da meta, o app não avisa: o contrato continua valendo para o próximo streak.

## Integração com Apple Health

O app lê 6 tipos de dado para montar o ponto de partida e concluir quests sozinho. Grava um só, os minutos de meditação. O original só lia; gravar mindfulness é opcional e pede permissão separada.

| Dado (identificador HealthKit) | Uso | Acesso |
| --- | --- | --- |
| Passos (`HKQuantityTypeIdentifierStepCount`) | Baseline de 30 dias; conclui `passos` | Leitura |
| Distância caminhada + corrida (`HKQuantityTypeIdentifierDistanceWalkingRunning`) | Conclui `corrida` | Leitura |
| Treinos (`HKWorkoutType`) | Treinos por semana; conclui `forca` e `bike` pelo tipo e duração mínima | Leitura |
| Sono (`HKCategoryTypeIdentifierSleepAnalysis`) | Horários reais (mediana de 14 dias); conclui `acordar` e `dormir` | Leitura |
| Mindfulness (`HKCategoryTypeIdentifierMindfulSession`) | Grava a meditação feita no app; conclui `meditar` e `respirar` feitos em outros apps | Leitura e escrita |
| Água (`HKQuantityTypeIdentifierDietaryWater`) | Conclui `agua`, se você registrar água em algum app | Leitura |

**Regras de conclusão automática**

- `acordar`: o fim do sono fica até 15 min depois do alvo. `dormir`: o início do sono fica até 15 min depois do alvo.
- `passos` e `corrida`: a soma do dia atinge a meta.
- `forca` e `bike`: um treino do tipo certo com pelo menos 80% da duração-alvo.
- O app confere ao abrir e em segundo plano (`subscribeToChanges`); você sempre pode marcar ou desmarcar à mão.

**Antes da fase nativa:** até a F9 o app não lê dados de saúde. Sem dado real, perfil, plano e metas saem só das respostas. Dado simulado nunca entra no perfil, no plano, nas metas nem na revisão; ele existe só em teste e em desenvolvimento. A tela de saúde do onboarding diz que a leitura chega na versão nativa.

**Sem dados:** sono só aparece com Apple Watch ou app de sono. Sem ele, os horários vêm das respostas e as quests de sono ficam manuais, como o original faz ("Not in Apple Health. Your answers cover this.").

## Roadmap de features

A v1 sai em 10 features, cada uma com sua spec, desenvolvidas nesta ordem. F0 a F8 rodam no Expo Go, sem Xcode, com dados de saúde simulados; só a F9 exige o Xcode 26.4 e o build nativo.

| Ordem | Feature | O que entrega | Depende de |
| --- | --- | --- | --- |
| F0 | Fundação | Projeto Expo SDK 58 com expo-router, tokens de design (cores, tipografia, cards), idiomas pt-BR/en com bandeira, SQLite com migrações | — |
| F1 | Motor de regras | TypeScript puro com testes: perfil, catálogo, montagem, progressão, XP. As duas gravações do Life Reset viram casos de teste | F0 |
| F2 | Questionário | Perguntas com ramificação, tela do Apple Health simulada, plano se–então, plano para obstáculos e revisão | F1 |
| F3 | Tela Hoje | Quests do dia, conclusão, abas A fazer / Feitas / Puladas, navegação entre dias, cabeçalho com streak e XP, check-in e modo dia difícil | F1, F2 |
| F4 | Revisão semanal | Notas de automaticidade e de gosto, adaptação das metas, graduação, sugestões | F3 |
| F5 | Insight e Perfil | Radar dos pilares, atributos do Dia 1 e projeção, nível, hábitos formados, histórico | F4 |
| F6 | Lembretes | Notificações locais nas 3 primeiras semanas de cada quest e aviso de resgate | F3 |
| F7 | Backup e ajustes | Exportar e importar JSON, idioma, horários, refazer o questionário | F0 |
| F8 | Ilustrações | Imagens geradas aplicadas nos cards e no onboarding (pode começar em paralelo, desde a F3) | F3 |
| F9 | Fase nativa | Atualizar o Xcode, build de desenvolvimento, HealthKit real (baseline, conclusão automática, mindfulness) e instalação Release no iPhone | F2, F3 |

**Fica para a v2:** temporadas e ranks, conquistas, mini-ferramentas (timer de meditação, Pomodoro, respiração), widgets e o fluxo com conta paga e EAS.

## Workflow de desenvolvimento

O repositório copia só a camada de IA do next-boilerplate (papéis, comandos e pipeline por feature, com o
disco como memória entre as etapas). O código do boilerplate (Next.js, Firebase, Stripe) não entra.

O fluxo está em [`TASK-PIPELINE.md`](TASK-PIPELINE.md) e o ferramental em [`AI-WORKFLOW.md`](AI-WORKFLOW.md).
O backlog das features F0 a F9 está em [`specs/BACKLOG.md`](../specs/BACKLOG.md).

**Slugs das features:** F0 `foundation` · F1 `rules-engine` · F2 `onboarding-questionnaire` · F3 `today-screen` · F4 `weekly-review` · F5 `insight-profile` · F6 `reminders` · F7 `backup-settings` · F8 `illustrations` · F9 `native-healthkit`.

## Ilustrações

As imagens serão geradas por IA, originais, num estilo próximo ao do app de referência: ilustração de anime semi-realista, cenas do dia a dia e o mesmo clima escuro com laranja. Um estilo não é protegido; as obras e os personagens, sim.

**Guia de estilo**

- Traço limpo, sombreamento suave, luz de fim de tarde ou de neon laranja, fundos urbanos e internos (quarto, rua, academia, cozinha).
- Paleta: fundos quase pretos e quentes, destaques em laranja (`#FC6A00`) e creme (`#EEE4D1`).
- Um personagem próprio, o seu avatar, criado primeiro numa folha de referência e reutilizado em todas as cenas para manter a consistência.
- Composição com espaço vazio do lado do texto; o app aplica gradiente e vinheta por cima para manter a leitura.

**Regras**

- Nunca usar imagens do Life Reset como referência direta, nem citar nos prompts obras, personagens, estúdios ou artistas.
- Formatos: cena de quest 3:2 (o card e o topo da tela da quest recortam o mesmo arquivo por um ponto de foco), telas do onboarding 9:16, avatar 1:1.

**Lista da v1:** 32 cenas de quest (uma por quest do catálogo), 4 telas de onboarding e 1 avatar. Os ícones dos 7 pilares são vetoriais. Até a F8, os cards usam um gradiente escuro com o ícone da quest.

## Decisões em aberto e próximos passos

Escopo da v1, idiomas, ilustrações, pilares e workflow estão decididos. O repositório existe; o próximo passo é o `/analyze foundation`. Pendências fora do código ficam em [`PENDING.md`](PENDING.md).

- [x] Pilares: 7, mantendo Purpose e acrescentando Drive (opção 3)
- [x] Revisar o questionário: cortar, mudar ou incluir perguntas
- [x] Revisar o catálogo: quais hábitos seus faltam e quais metas mudar
- [x] Escolher o que entra na v1: Hoje, Questionário, Insight (radar e atributos), Perfil; Temporadas, conquistas e mini-ferramentas ficam para a v2?
- [x] Decidir as ilustrações: as do Life Reset não podem ser copiadas; usar arte própria gerada, fotos suas ou um visual só tipográfico
- [ ] Confirmar o ambiente: Mac com Xcode, iPhone em Modo de Desenvolvedor, Apple Watch para dados de sono
- [x] Escolher o idioma do app: português, inglês ou os dois
- [x] Enviar o link do repositório de referência (estrutura de agents e workflow spec-driven)
- [ ] Atualizar o Xcode para 26.4 antes da F9

**Pré-requisitos para começar** (conferido no Mac em 09/11; versões mínimas da [documentação do Expo SDK 58](https://docs.expo.dev/versions/latest/))

| Item | Mínimo | Situação |
| --- | --- | --- |
| Xcode | 26.4 | 26.2 instalado; atualizar para 26.4 antes da fase nativa (F9) |
| Node.js | 22.13 | 22.13.0, ok (exatamente o mínimo) |
| CocoaPods | — | Pasta de configuração presente |
| Expo CLI | — | Pasta `.expo` presente (já usado antes) |
| iPhone | iOS 16.4 | Modo de Desenvolvedor a ativar |
| Apple ID no Xcode | Conta gratuita | A confirmar em Xcode → Settings → Accounts |
| Apple Watch | Opcional | Necessário só para os dados de sono |

Teoria por trás das regras e fontes: [`KNOWLEDGE-BASE.md`](KNOWLEDGE-BASE.md).
