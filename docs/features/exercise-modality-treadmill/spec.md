---
id: exercise-modality-treadmill
title: Modalidade de exercício, equipamento em casa e quest de esteira
status: done
roadmap: F2
value: alto
effort: G
area: [engine, data, ui, app, i18n, assets]
expo_go: sim
depends_on: [exercise-baseline]
contends_on: [src/engine/types.ts, src/engine/constants.ts]
feature: exercise-modality-treadmill  # fatia 2 em docs/features/treadmill-session-log
updated: 2026-11-17
---

# Modalidade de exercício, equipamento em casa e quest de esteira

## Situação

As perguntas de exercício são vagas: um objetivo, um nível, limitações e equipamentos (academia, bicicleta,
piscina ou nenhum). Não dá para dizer que você prefere caminhar, nem que tem uma esteira elétrica em casa, e a
piscina não leva a quest nenhuma. As quests de exercício também medem uma coisa só: minutos ou quilômetros.
Para a esteira faz sentido medir tempo, velocidade e distância, com liberdade para escolher no dia, e subir
aos poucos. Esta fatia pergunta a modalidade e o equipamento de casa, cria a quest de esteira com essas
métricas e usa dados do corpo, quando você os informar, para escolher um ponto de partida seguro.

## Origem

- `PRODUCT-SPEC.md` § Questionário (B1 a B5) e § Catálogo de quests (quests de Body, filtros por equipamento
  e restrição).
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação (meta da semana e rampa).
- `PRODUCT-SPEC.md` § Questionário, abertura: idade e gênero ficaram de fora de propósito.
- `KNOWLEDGE-BASE.md` KB-4 (versão mínima nas semanas 1 a 3) e KB-5 (exercício leva mais tempo para virar
  hábito).
- `PRODUCT-SPEC.md` § Questionário (B5 a B8 no bloco base), § Catálogo (`esteira`) e § Progressão › Esteira
  (regras de 2026-11-16). Os números da esteira não têm fonte e estão marcados como provisórios no PRODUCT-SPEC.

## O que já existe no repo

- `src/engine/questionnaire/options.ts:35`: equipamentos (academia, bicicleta, piscina, nenhum). `pool` não
  leva a nenhuma quest.
- `src/engine/catalog/quests.ts`: quests de Body com uma meta de uma unidade cada (`walk_run` em km,
  `cycling` e `strength_training` em minutos, `push_ups` e `sit_ups` em contagem).
- `src/engine/types.ts:136` a `:155`: o modelo de meta tem uma unidade só. Velocidade, ou tempo, velocidade e
  distância juntos, não cabem. A rampa e o arredondamento só tratam litros e km como decimais
  (`src/engine/constants.ts:150`).
- `src/engine/types.ts:157` a `:160`: o vínculo com o Health aceita só os treinos `strength` e `cycling`.
- `docs/design/scenes/`: nenhuma cena de esteira.
- **Lacuna:** a pergunta de modalidade, o equipamento de casa, os dados do corpo, o tipo de meta com várias
  métricas e a quest de esteira.

## Proposta — corte mínimo

- [x] As perguntas de exercício (B5 a B8) ficam no bloco base, para todos.
- [x] Uma pergunta de modalidade preferida (várias): caminhar na rua, correr, esteira em casa, bicicleta,
      musculação, treino em casa com o peso do corpo, natação, alongamento ou yoga.
- [x] A pergunta de equipamentos separa o que você tem em casa (esteira, bicicleta ergométrica, halteres,
      elástico, barra fixa, nenhum) do que você tem acesso (academia, piscina, parque ou rua).
- [x] Perguntas opcionais de corpo: altura, peso e "como foi sua atividade nos últimos 3 meses" (parado,
      caminhadas leves, algum treino, treino regular). Pular não muda nada além do ponto de partida.
- [x] Quest nova `treadmill` (Body, STR e CON), elegível para quem tem esteira e marcou esteira ou caminhar.
      A meta da sessão tem tempo e velocidade, e a distância é calculada. No dia, você registra o que fez
      (tempo, velocidade ou distância) e a quest conta se cumpriu a meta em tempo ou em distância.
- [x] A rampa da esteira sobe primeiro o tempo e depois a velocidade, um passo por semana aprovada.
- [x] O ponto de partida sai do nível de atividade e, se houver, dos dados do corpo: quem está parado ou tem
      peso alto para a altura começa caminhando.
- [x] A modalidade escolhida aumenta a pontuação das quests dela.

Nota da auditoria incremental de 2026-11-17 (branch `guilhermebittelbrunn/cycle-command-v3`, sem commit; `origin/main` continua em `04d9666`): os oito itens estão no código do working tree, entregues em duas fatias: a
`exercise-modality-treadmill` (perguntas, quest, rampa e pontuação) e a `treadmill-session-log` (registro do dia). O
campo `feature` aponta a primeira; a segunda está no comentário do frontmatter e no `STATE.md` dela, que traz
`spec: exercise-modality-treadmill`. Evidência: B5 a B8 no bloco base (`src/engine/questionnaire/questions.ts:199`,
`:207`, `:215` e `:223`; questionário na versão 5, `:52`), com o que há em casa separado do acesso fora de casa
(`src/engine/questionnaire/options.ts:36` e `:38`) e as modalidades em `options.ts:42`; a quest `treadmill`
(`src/engine/catalog/quests.ts:354`); a partida por atividade e IMC e a rampa de tempo e velocidade
(`src/engine/constants.ts:179` a `:201`); +0,2 pela modalidade (`constants.ts:272` e `:274`); o registro que conta pelo
tempo ou pela distância (`planSessionLog`, `src/engine/progression/session.ts:110`, chamado em
`src/features/today/useQuestActions.ts:236`), gravado na migration `0010_quest_sessions`
(`src/data/repositories/SessionRepository.ts:19`). As duas features passaram por analyze, develop, review e test sem
falha. Para fechar falta o merge em `main`. A cena `treadmill` continua sem arte (`treadmill: null` em
`src/features/illustrations/scenes.ts:150`; MT-P1, `docs/PENDING.md:577`), com fallback; não bloqueia o fechamento.

Deriva: o "peso alto para a altura" ficou em IMC ≥ 25 (`TREADMILL_HIGH_BMI`, `src/engine/constants.ts:196`), por
decisão do orquestrador do `/cycle`. O plano recomendava 30 (MT-Q2). Os dois números são provisórios; a escolha é sua.

Nota da auditoria de 2026-11-17 contra `main` (`fac903a`, PR #9, com o working tree limpo): conferi de novo os oito itens no código de `main`, nas mesmas linhas da nota acima. A partida da esteira usa `TREADMILL_HIGH_BMI` e `TREADMILL_START_BY_ACTIVITY` em `src/engine/planner/goals.ts:70` e `:71`, e o bônus da modalidade está em `src/engine/planner/score.ts:26` e `:33`. A spec passa a `done` e fica arquivada com a fatia 1 (`docs/features/exercise-modality-treadmill/`); a fatia 2 continua em `docs/features/treadmill-session-log/`, com `spec: exercise-modality-treadmill` no `STATE.md`. A cena `treadmill` segue sem arte (`docs/PENDING.md:577`), e o IMC 25 contra 30 continua decisão sua.

### Telas

- `Question`: as perguntas novas usam os componentes de escolha que já existem; altura e peso precisam de
  campo numérico (componente novo).
- `QuestDetail` e card da Hoje: meta da esteira com tempo e velocidade; registro no dia. Ainda sem artboard.

### Fora do corte

- Inclinação da esteira.
- Leitura automática do treino de esteira pelo Apple Health (fica para a `native-healthkit`).
- Quest de natação e de treino com halteres: entram depois, usando o mesmo modelo.
- Cálculo de calorias.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | perguntas e sinais novos; tipo de meta com tempo, velocidade e distância; quest `treadmill`; rampa em duas etapas; ponto de partida pelo nível e pelo corpo; pontuação pela modalidade |
| `data` | registro da sessão (tempo, velocidade, distância) por quest e dia (migration nova); backup leva o registro |
| `ui` | campo numérico; registro da sessão no card ou na tela da quest |
| `app` | perguntas novas e registro da esteira na Hoje |
| `i18n` | perguntas, opções, unidades (km/h, km, min) |
| `assets` | cena da esteira (falta gerar) |

## Riscos e trade-offs

- Altura e peso são dados sensíveis. Ficam só no aparelho, entram no backup e são opcionais. O PRODUCT-SPEC
  hoje diz que idade e gênero ficaram de fora; esta fatia abre uma exceção que precisa ser decidida.
- O tipo de meta novo toca a rampa, o arredondamento, a conclusão, o backup e a tela da quest. É a mais cara
  das specs desta leva; pode virar épico com duas subtarefas (motor e telas).
- Os números da esteira (velocidades e passos da rampa) não têm fonte. Entram como provisórios e
  conservadores.

## Sinais de pronto

- Quem marca "esteira em casa" e "caminhar", parado nos últimos 3 meses, recebe a esteira com a versão mínima
  (10 minutos a 4,5 km/h) nas semanas 1 a 3 e 15 minutos a 4,5 km/h na semana 4.
- Da semana 4 em diante, cada semana aprovada soma 5 minutos até 30; depois, 0,3 km/h por semana.
- Registrar 2 km num dia em que a meta era 15 minutos a 4,5 km/h (cerca de 1,1 km) conta como feito.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- Altura e peso entram, opcionais, só para o ponto de partida; nunca aparecem como avaliação. O PRODUCT-SPEC
  registra a exceção à regra de não perguntar dados pessoais.
- Ponto de partida, versão mínima e rampa: os números do PRODUCT-SPEC § Progressão › Esteira, provisórios.
- O registro do dia pede tempo e velocidade, com a distância calculada; quem preferir digita só a distância.
- A modalidade marcada em B7 soma 0,2 à pontuação das quests dela (provisório).

Sem pergunta aberta. A cena `treadmill` ainda precisa ser gerada (`docs/PENDING.md`).
