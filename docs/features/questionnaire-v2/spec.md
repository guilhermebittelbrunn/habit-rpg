---
id: questionnaire-v2
title: Questionário com opções descritivas e múltipla escolha onde muda o plano
status: done
roadmap: F2
value: alto
effort: M
area: [engine, data, app, i18n]
expo_go: sim
depends_on: [onboarding-questionnaire]
contends_on: [src/engine/types.ts, src/engine/constants.ts]
feature: questionnaire-v2
updated: 2026-11-12
---

# Questionário com opções descritivas e múltipla escolha onde muda o plano

## Situação

Responder o questionário hoje é escolher entre rótulos curtos: no sono, "Bem", "Ok", "Ruim" ou
"Irregular". Cada um lê o rótulo de um jeito, e a resposta perde precisão. Algumas perguntas obrigam a uma
só resposta quando a vida tem duas (quem tem dois maus hábitos escolhe só um no bloco de disciplina, mas
marca vários quando não escolheu essa área). E sete perguntas geram um sinal que nenhuma regra do motor lê:
a pessoa responde e o plano sai igual. Esta spec troca os rótulos por frases, ajusta o tipo de cada pergunta
pelo efeito no plano e acrescenta só o que o motor usa.

## Origem

- `PRODUCT-SPEC.md` § Questionário (tabela das perguntas e sinais), § Catálogo de quests › Filtros,
  § Montagem do plano (passos 3 a 5) e § Perfil: pilares (D1/V1 e C1/C2).
- `KNOWLEDGE-BASE.md` KB-3 (hábito escolhido pela pessoa fica mais forte) e KB-12 (substituto ligado ao
  gatilho de recaída).
- `specs/research/life-reset-onboarding.md`: opções em frase na primeira pessoa e as perguntas a mais da
  referência.
- Pedidos do usuário em 2026-11-11 (pontos 2 e 3).

## O que já existe no repo

- `src/engine/questionnaire/questions.ts:80`: as perguntas como dado. São múltiplas só A2, B4, B5, V1 e S11;
  `QUESTIONNAIRE_VERSION = 1` em `:36`.
- `src/i18n/pt-BR.ts:615` (`onboarding.*`): título e rótulo de cada opção. As opções são ids
  (`src/engine/questionnaire/options.ts`), então o texto muda sem mexer nas respostas gravadas.
- `src/engine/questionnaire/signals.ts:31`: com Disciplina em A2, os vícios são só `[D1]`; sem ela, todos
  os de V1. A penalidade do Drive conta 5 pontos por vício até 15 (`src/engine/profile/pillars.ts:84`), então
  quem escolheu Disciplina como área tem no máximo 5 pontos de penalidade, e quem não escolheu chega a 15.
- Sinais que nenhuma regra lê: `healthGoal` (B1), `mindIssue` (C1), `crisisPhase` (E1), `crisisNeed` (E2),
  `workFocus` (F1), `socialFocus` (G1) e `purposeFocus` (H1). Só aparecem em `signals.ts:36` a `:49` e em
  `src/engine/types.ts:92` a `:105`.
- Sinais que o motor lê: B3 vira o obstáculo do plano se–então (`src/engine/planner/obstacles.ts:14`) e o
  tipo Fighter (`src/engine/profile/resetType.ts:13`); C2 tira 10 pontos de Mind com celular ou substâncias
  (`pillars.ts:85`); D2 escolhe o substituto de cada quest de abstinência (`obstacles.ts:11`,
  `src/engine/planner/index.ts:36`).
- Filtros de limitação física: `src/engine/catalog/filters.ts:10`; flexões saem com ombro, abdominais com
  costas, corrida com joelho, tornozelo, quadril, articulações ou coração (`src/engine/catalog/quests.ts:89`,
  `:99`, `:121`).
- A revisão semanal recalcula os sinais a partir das respostas gravadas
  (`src/features/review/loadReviewInput.ts:55`). O rascunho com outra versão é descartado
  (`src/data/repositories/AnswersRepository.ts:42`), e o backup aceita da versão 1 até a atual
  (`src/data/backup/schema.ts:106`).
- **Lacuna:** opções em frase, múltipla escolha em D1 e C2, as limitações que faltam em B4 e uma regra que
  use as respostas de área.

## Proposta — corte mínimo

Entrega em três fatias, nesta ordem. A primeira só mexe em texto; as outras mudam a forma das respostas e
pedem a versão 2 do questionário.

### Fatia 1: opções descritivas

- [x] Toda opção de escolha única ou múltipla vira uma frase curta na primeira pessoa, em pt-BR e en,
      escrita para este app. Exemplos em pt-BR: S1 "Durmo bem e acordo com disposição", "Durmo razoável,
      dá para melhorar", "Durmo mal com frequência", "Cada dia durmo num horário"; S8 "Vá devagar comigo",
      "Quero subir aos poucos", "Pode puxar, eu aguento", "Quero o máximo".
- [x] A frase não muda o que a opção significa para o motor. Onde o rótulo atual é ambíguo, a frase segue a
      regra que a opção alimenta (ex.: S6 "Travo no básico" continua sendo o nível que dá −15 no Drive e o
      tipo Starter).

### Fatia 2: tipo de cada pergunta e as limitações que faltam

- [x] D1 passa a aceitar vários maus hábitos, em ordem de importância, como V1. As 2 primeiras viram quests
      de abstinência (passo 5 da montagem) e a penalidade do Drive passa a ser igual com ou sem Disciplina
      em A2.
- [x] C2 passa a aceitar várias formas de lidar, com "Nada" exclusivo. A penalidade de Mind vale uma vez
      se qualquer escolha for celular ou substâncias.
- [x] B4 ganha "Mobilidade limitada", "Gravidez ou pós-parto" e "Outra limitação física". Qualquer uma
      delas tira as quests que hoje saem por alguma limitação: corrida, flexões e abdominais.
- [x] Ficam de escolha única, com o motivo: B3 e D2 (o plano usa um obstáculo e um substituto por quest, o
      mais provável); E1 e S1 a S10 (uma posição numa escala ou um padrão do dia); B1, C1, E2, F1, G1 e H1
      (nenhuma regra lê, então a múltipla escolha não mudaria nada; ver a fatia 3).
- [x] Respostas gravadas na versão 1 continuam valendo: a resposta única de D1 e C2 vira uma lista de um
      item, o programa em andamento continua com a revisão semanal funcionando e um backup da versão 1
      importa sem erro.

### Fatia 3: as respostas de área escolhem a quest (pede mudança no PRODUCT-SPEC)

- [x] As respostas de B1, C1, F1 e H1 apontam quests preferidas dentro do pilar da área. Nos passos 3 e 4
      da montagem, uma quest preferida e elegível vence as outras do mesmo pilar. Exemplos: F1 "Ler mais"
      → `leitura`, "Concentração" → `foco`, "Organização" → `planejar`, "Aprender algo novo" → `estudo`;
      C1 "Ansiedade" → `respirar`, "Estresse" → `meditar`, "Tristeza" → `diario`.
- [x] Com a regra aprovada, B1, C1, F1 e H1 passam a aceitar até 2 respostas, e a primeira quest preferida
      entra antes da segunda.

### Telas

- `Question`: o layout aceita frases de uma ou duas linhas; a escolha única usa o mesmo componente da
  múltipla, com um item marcado (`docs/SCREENS.md` § Onboarding).

### Fora do corte

Perguntas da referência avaliadas e deixadas de fora porque nenhuma regra do motor as usaria:

- "Onde prefere se mexer" (dentro, fora, tanto faz): mudaria só a pontuação entre quests de Body, e a troca
  por alternativa na revisão do plano (KB-3) já resolve.
- "Há quanto tempo lida com isso", "Quantas vezes tentou mudar", "Última vez que sentiu orgulho",
  "Identidade × resultado", "Onde passa o tempo livre" e "O que te trouxe até aqui": viram tom de texto,
  não plano. Tentar mudar várias vezes e confiança baixa já entram pelo S7 e pelo B3 ("Desisto rápido").
- "Valores, até 3": sobrepõe H1, que nem é lido hoje.
- Idade, gênero e "onde ouviu falar", por decisão do usuário.
- A frequência atual de cada hábito: fica na spec `engine-baseline-frequency`, que também reescreve o B2.

### Nota da auditoria de 2026-11-12

`origin/main` em `3f0689d` (PR #4). As três fatias estão no código:

- Fatia 1: as opções viraram frases nos dois idiomas, com os mesmos ids (ex.: S1 e S8 em
  `src/i18n/pt-BR.ts:829` e `:886`).
- Fatia 2: `QUESTIONNAIRE_VERSION = 2` (`src/engine/questionnaire/questions.ts:37`). D1 é múltipla e ordenada,
  sem limite (`questions.ts:131`), e com Disciplina em A2 os vícios são a lista inteira de D1
  (`src/engine/questionnaire/signals.ts:31`), então a penalidade do Drive conta igual nos dois caminhos
  (`src/engine/profile/pillars.ts:84`). C2 é múltipla com "Nada" exclusiva (`questions.ts:122`) e a
  penalidade de Mind vale uma vez (`pillars.ts:85`). B4 ganhou as três limitações novas
  (`src/engine/questionnaire/options.ts:31` a `:33`), que tiram flexões, abdominais e corrida
  (`GENERAL_LIMITATIONS` em `src/engine/catalog/quests.ts:7`, usado em `:96`, `:106` e `:129`). As respostas
  da versão 1 são convertidas na leitura por `upgradeAnswers` (`src/engine/questionnaire/upgrade.ts:42`),
  chamado em `src/data/mappers/answersMapper.ts:27`; o backup aceita a versão 1
  (`src/data/backup/schema.ts:106`). Teste em `src/engine/__tests__/answersUpgrade.test.ts`.
- Fatia 3: B1, C1, F1 e H1 aceitam até 2 respostas (`MAX_AREA_FOCUS_ANSWERS`,
  `src/engine/constants.ts:37`). A tabela de quests preferidas proposta abaixo está em `constants.ts:171` a
  `:196`, sem diferença, e `preferredQuests` (`src/engine/planner/preferred.ts:13`) faz a preferida vencer nos
  passos 3 e 4 (`src/engine/planner/select.ts:52`).

Deriva: a spec pedia que o texto proposto entrasse no `PRODUCT-SPEC.md` antes do código. Isso não
aconteceu. O código foi para `main` com as constantes marcadas como provisórias (pergunta QV-Q1 do plano), e o
`PRODUCT-SPEC.md` ainda descreve a versão 1 (B4, C2 e D1 nas linhas 95, 98 e 99; C1/C2 na 143; passos 3 e 4 nas
linhas 220 e 221). O texto proposto continua válido e está logo abaixo. G1, E1 e E2 seguem sem regra que os leia
(`signals.ts:45`, `:46` e `:48`).

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | tipo de D1 e C2, opções novas de B4 e seus filtros, versão 2 do questionário com a leitura das respostas da versão 1; na fatia 3, quests preferidas por resposta de área |
| `data` | respostas e backup da versão 1 lidos como versão 2; o rascunho da versão 1 continua descartado |
| `app` | nada além do que o componente de escolha já faz; conferir frases de duas linhas |
| `i18n` | todas as opções de `onboarding.*` reescritas em pt-BR e en; opções novas de B4 |

## Riscos e trade-offs

- A revisão semanal deriva os sinais das respostas gravadas. Se as respostas da versão 1 deixarem de passar
  na validação, a revisão do programa em andamento quebra. A leitura da versão 1 precisa ter teste com um
  programa real em curso.
- O rascunho da versão 1 é descartado ao abrir a versão 2: quem estiver com o questionário pela metade
  recomeça. Para um usuário só, o custo é baixo.
- A `engine-baseline-frequency` também muda o questionário (B2). Se as duas entrarem em sequência, sem
  instalar uma versão no meio, dá para usar uma só versão nova em vez de duas.
- A fatia 3 é regra nova de montagem e muda o plano de quem já tem respostas gravadas, quando refizer o
  questionário. Os testes do planner com casos montados à mão vão mudar de resultado.
- "Gravidez ou pós-parto" e "Outra limitação" tiram quests por precaução, sem fonte. É escolha
  conservadora de produto.

## Sinais de pronto

- Cada opção do questionário aparece como frase nos dois idiomas, e o mesmo conjunto de respostas gera o
  mesmo plano de antes da fatia 1.
- Com Disciplina em A2, marcar redes sociais e álcool em D1 põe as duas quests de abstinência no plano.
- Marcar "Mobilidade limitada" em B4 tira corrida, flexões e abdominais das candidatas.
- O programa criado com respostas da versão 1 fecha a revisão da semana seguinte sem erro depois da
  atualização.

## Perguntas em aberto

- Aprovar a fatia 3 (texto proposto ao `PRODUCT-SPEC.md` § Montagem do plano no fim desta spec)? —
  **recomendação:** sim. Sem ela, B1, C1, F1 e H1 continuam perguntas sem efeito; a alternativa é cortá-las.
- G1, E1 e E2 continuam sem regra mesmo com a fatia 3: G1 cai num pilar de uma quest só (`contato`), e E1 e
  E2 não têm quest natural no pilar Mind. Cortar as três ou manter para o tom? — **recomendação:** manter
  nesta spec e decidir quando o catálogo crescer; cortar muda o número de perguntas citado no PRODUCT-SPEC.
- "Mobilidade limitada" e as outras duas limitações novas tiram também o treino de força e a bike? —
  **recomendação:** não; força e bike dependem de equipamento e o filtro atual não as tira por limitação.
- D1 com várias respostas: limite de quantas? — **recomendação:** sem limite, como V1; o motor já usa só as
  2 primeiras para as quests.

### Texto proposto ao PRODUCT-SPEC

Nada disto foi aplicado. Cada item diz a seção, o texto de hoje e o texto proposto.

Fatia 2:

1. `PRODUCT-SPEC.md` § Questionário, tabela.
   - Hoje: `| B4 | Limitações físicas (várias) | Joelho · Tornozelo · Quadril · Costas · Ombro · Articulações · Coração ou respiração · Nenhuma | ...`
   - Proposto: `| B4 | Limitações físicas (várias) | Joelho · Tornozelo · Quadril · Costas · Ombro · Articulações · Coração ou respiração · Mobilidade limitada · Gravidez ou pós-parto · Outra limitação física · Nenhuma | ...`
   - Hoje: `| C2 | Como você lida hoje? | Nada · Celular · Exercício · Conversar · Substâncias | Área Mental | enfrentamento |`
   - Proposto: `| C2 | Como você lida hoje? (várias) | Nada · Celular · Exercício · Conversar · Substâncias | Área Mental | enfrentamento[] |`
   - Hoje: `| D1 | Mau hábito principal | Redes sociais · ... · Procrastinação | Área Disciplina | vicios[0] |`
   - Proposto: `| D1 | Maus hábitos (vários, em ordem de importância) | Redes sociais · ... · Procrastinação | Área Disciplina | vicios[] |`
2. `PRODUCT-SPEC.md` § Perfil, tabela dos pilares.
   - Hoje: `| C1/C2 | Lida com celular ou substâncias −10 | Mind |`
   - Proposto: `| C2 | Celular ou substâncias entre as respostas: −10, uma vez | Mind |`
3. `PRODUCT-SPEC.md` § Catálogo de quests › Filtros, frase nova no fim do parágrafo.
   - Proposto: "Mobilidade limitada, gravidez ou pós-parto e outra limitação física tiram corrida, flexões e
     abdominais."
4. `PRODUCT-SPEC.md` § Questionário, frase das opções, antes da tabela.
   - Proposto: "As opções aparecem como frases curtas na primeira pessoa; a tabela traz o rótulo curto de
     cada uma."

Fatia 3:

5. `PRODUCT-SPEC.md` § Montagem do plano, passos 3 e 4.
   - Hoje: "3. **Foco:** as 2 quests do pilar mais fraco com maior pontuação." e "4. **Demais áreas:** 1
     quest por área restante de A2, na ordem escolhida."
   - Proposto: "3. **Foco:** as 2 quests do pilar mais fraco. Primeiro as preferidas pelas respostas da
     área (tabela abaixo), depois as de maior pontuação." e "4. **Demais áreas:** 1 quest por área
     restante de A2, na ordem escolhida; a preferida pela resposta da área vence a de maior pontuação."
   - Tabela nova, "Quests preferidas por resposta" (a confirmar com você):

     | Resposta | Quest preferida |
     | --- | --- |
     | B1 Perder peso | `caminhada_refeicao` |
     | B1 Ganhar força | `forca` (com academia) ou `flexoes` |
     | B1 Condicionamento | `corrida` |
     | B1 Energia e sono | `alongar` |
     | B1 Aparência | `flexoes` |
     | C1 Ansiedade · Raiva | `respirar` |
     | C1 Estresse | `meditar` |
     | C1 Tristeza · Solidão | `diario` |
     | F1 Concentração | `foco` |
     | F1 Organização | `planejar` |
     | F1 Ler mais | `leitura` |
     | F1 Aprender algo novo | `estudo` |
     | H1 Fé · Família | `gratidao` |
     | H1 Ajudar outras pessoas | `ajudar` |
     | H1 Construir algo · Ainda descobrindo | `proposito` |

   - Na tabela do questionário, B1, C1, F1 e H1 ganham "(até 2)" no texto da pergunta.
