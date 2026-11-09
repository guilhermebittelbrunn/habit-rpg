# Critérios de Aceite (Checklist)

Feature `rules-engine-profile-catalog` (subtarefa 1 de 3 do épico `rules-engine`). Status de cada item:
✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o instrumento usado.
As regras R1 a R47 são as da §7 do `analyze/plan.md`; "provisória" quer dizer que o `PRODUCT-SPEC.md` não
fixa o valor e a pergunta segue aberta (Q1 a Q12).

Esta subtarefa não tem tela. Toque repetido, voltar no meio do fluxo e estados de tela não se aplicam; a
única superfície em execução é a abertura do app, que roda a migration `0002`.

- [x] ✅ **Blocos condicionais do questionário (R1 a R3)** (unit)
  Os blocos B a H só aparecem quando a área correspondente está em A2, e F1 aparece uma única vez com
  Carreira, Estudo ou os dois. V1 aparece só sem Disciplina em A2, e S3 só com S2 diferente de "Não"; sem S2
  respondido, S3 fica oculto. Origem: § Questionário, coluna "Quando aparece".

- [x] ✅ **O questionário tem de 14 a 23 perguntas (R4)** (unit)
  Percorrendo as 400 sequências de 1 a 3 áreas em A2 com as 3 respostas de S2, o menor questionário tem
  exatamente 14 perguntas e o maior exatamente 23. Origem: § Questionário, 1º parágrafo.

- [x] ✅ **A2 aceita de 1 a 3 áreas, sem repetir (R5, D6)** (unit)
  Quatro áreas geram `INVALID_ANSWERS` com `{ question: "A2", reason: "too_many" }`; A2 vazio gera
  `too_few`; área repetida gera `duplicate`. A ordem das áreas é preservada porque dela sai o peso 3/2/1.

- [x] ✅ **A2 malformado vindo do banco vira INVALID_ANSWERS (correção da revisão)** (unit)
  As respostas voltam do banco por `JSON.parse`, sem checagem de tipo. Com A2 igual a `3` ou igual ao texto
  `"health,mental"`, `deriveSignals` lança `EngineError` `INVALID_ANSWERS` com
  `{ question: "A2", reason: "missing" }`, e não `TypeError`. Com A2 em texto, os blocos B e C não aparecem
  por coincidência de substring e V1 continua visível. Desfazendo a correção em `visibility.ts`, os dois
  testes novos falham.

- [x] ✅ **S7 é inteiro de 1 a 10 (R7)** (unit)
  S7 igual a 0, 11 ou 5,5 gera `INVALID_ANSWERS` com `reason: "out_of_range"`; as bordas 1 e 10 passam.
  Constantes `CONFIDENCE_MIN = 1` e `CONFIDENCE_MAX = 10`.

- [x] ✅ **"Nenhum" não se combina e S11 exige uma âncora (R8)** (unit)
  "Nenhuma" junto de "Joelho" em B4 e "Nenhum" junto de outro vício em V1 geram
  `reason: "exclusive_combined"`. S11 vazio gera `too_few`.

- [x] ✅ **Pergunta visível sem resposta ou com opção inexistente é recusada (R9)** (unit)
  S4 ausente gera `{ question: "S4", reason: "missing" }`; S3 ausente com S2 "Acordar mais cedo" gera
  `missing` em S3; S1 com uma opção que não existe gera `unknown_option`. Resposta de pergunta oculta é
  ignorada pela validação, não recusada.

- [x] ✅ **Respostas de perguntas que saíram de vista são descartadas (R10)** (unit)
  Com Saúde fora de A2, `pruneHiddenAnswers` descarta B1 a B5 e mantém S1 e F1. `deriveSignals` poda antes
  de gerar os sinais: S3 respondido com S2 "Não" vira `wakeTarget = null`.

- [x] ✅ **Sinais do questionário (R6, R11 a R14)** (unit)
  As áreas recebem peso 3, 2 e 1 na ordem de A2. Os vícios vêm de D1 quando Disciplina está em A2, e de V1
  caso contrário; V1 "Nenhum" vira lista vazia. Sem Saúde em A2, restrições e equipamentos ficam vazios, e
  B4 "Nenhuma" e B5 "Nenhum" também. O nível é a posição da opção (S6 "Já disciplinado" = 3, A1 "No fundo do
  poço" = 5). S9 "60+" vale 60 minutos (provisória, Q8).

- [x] ✅ **Pilar começa em 60 e termina entre 10 e 90 (R15)** (unit)
  Um pilar sem regra aplicada fica em 60. Mind com −55 em regras (Mental 1ª, Crise 2ª, "No fundo do poço",
  Substâncias) fica em 10, e o limite só é aplicado depois da soma de todas as regras.

- [x] ✅ **Regras de resposta nos pilares (R16 a R23)** (unit)
  1ª, 2ª e 3ª área tiram 15, 10 e 5 do pilar da área; Carreira 1ª e Estudo 2ª tiram 25 de Drive. A1, B2, S1,
  S4 e S6 têm um caso por opção, inclusive as que não mexem no pilar. Um vício tira 5 de Drive e quatro
  vícios tiram só 15. C2 "Celular" ou "Substâncias" tira 10 de Mind.

- [x] ✅ **Regras do Apple Health nos pilares, nas bordas (R24 a R26)** (unit)
  Passos: 4.999 → −10, 5.000 → 0, 2.999 → −15, 3.000 → −10 em Body. Treinos por semana: 0,9 → −10, 1 → 0,
  2,9 → 0, 3 → +10. Sono medido: 6,49 h → −15 em Rest, 6,5 h → 0.

- [x] ✅ **Sem dados de saúde, a regra correspondente não se aplica (R27)** (unit)
  Baseline nulo não muda Body nem Rest, e um baseline com todos os campos nulos dá o mesmo perfil que
  baseline ausente. Sem sono e com passos medidos, só a regra de passos vale. `buildProfile` monta o perfil
  inteiro sem nenhum dado de saúde.

- [x] ✅ **Regra do Health e regra da resposta somam (R28, provisória Q1)** (unit)
  S1 "Irregular" (−20) com sono medido de 6 h (−15) dá −35 em Rest.

- [x] ✅ **Foco é o pilar mais fraco, com desempate (R29 a R31)** (unit)
  O pilar mais fraco vira o foco, inclusive Body (no original, Body fraco gerava foco em Drive). No empate,
  vence o pilar da área escolhida primeiro em A2, e pilar de área em A2 vence pilar fora dela. Fora de A2,
  vale a ordem Body, Mind, Rest, Fuel, Drive, Connection, Purpose (provisória, Q2): Rest vence Fuel e, com
  todos empatados e nenhuma área, o foco é Body.

- [x] ✅ **Tipo de reset: a primeira regra que bate vence (R32)** (unit)
  Um caso por tipo e as precedências: Crise em A2 vence B2 "Iniciante"; "Alta performance" com S7 = 6 e A1
  "Satisfeito" é Optimizer; "Já disciplinado" com A1 "Satisfeito" é Disciplined; Propósito em A2 sem outra
  regra é Seeker. Constante `STRIVER_MAX_CONFIDENCE = 5`.

- [x] ✅ **Atributos do Dia 1 saem dos pilares (R33, R34 provisória Q3)** (unit)
  Atributo = 50 + (pilar − 60) / 4, com arredondamento só no fim: STR com Body 40 é 45; Drive 45 e Rest 40
  dão DIS 46 (45,625 arredondado). Perfis diferentes geram atributos diferentes; o original fixava
  47/53/44/58/51 para todos.

- [x] ✅ **O perfil é determinístico e fecha ponta a ponta** (unit)
  As mesmas respostas e o mesmo baseline geram sempre o mesmo perfil. O caso ponta a ponta (Body 15, Mind 30,
  foco Body, tipo Seeker, STR 39, FOC 48, DIS 47, WIS 46, CON 46) passa. O motor não chama `Date.now`,
  `new Date()` nem `Math.random`, e nenhuma função desta fatia recebe `now`.

- [x] ✅ **Catálogo com 32 quests coerentes (R35 a R37)** (unit)
  32 ids únicos; cada quest alimenta exatamente 2 atributos distintos; frequência inicial e alvo ficam entre
  1 e 7 e o alvo não é menor que a inicial.

- [x] ✅ **Filtros por restrição e equipamento, e o catálogo filtrado não esvazia (R38 a R40)** (unit)
  Joelho, tornozelo e quadril tiram Caminhada ou corrida; ombro tira Flexões; costas tira Abdominais;
  Articulações e Coração ou respiração também tiram a corrida (provisória, Q5). Sem equipamento ficam 30
  quests; academia libera o treino de força, bicicleta libera Pedalar e piscina não libera nada. Com as 7
  restrições e sem equipamento sobram 27 quests; com as 7 restrições e todo equipamento sobram 29, com
  treino de força e Pedalar liberados. Catálogo vazio devolve lista vazia.

- [x] ✅ **Âncora padrão e versão mínima (R41 a R44, Q4)** (unit)
  Toda quest tem `anchorDefault` entre as âncoras de S11; Meditar fica depois do café, Diário ao deitar e
  Alongamento ao acordar. A versão mínima nunca passa da meta inicial; quests sim/não e de horário de sono
  não têm valor numérico. 1 flexão, 1 página e 1 minuto de meditação.

- [x] ✅ **Substituto só nas abstinências (R45 a R47)** (unit)
  As três quests de abstinência têm substituto para os 5 gatilhos de D2 e nenhuma outra tem. Tarde da noite
  leva a ler 10 minutos; tédio, a caminhar 5 minutos; estresse, à respiração guiada.

- [x] ✅ **Migration 0002 cria `answers` e `profiles` (§3 do plano)** (unit + navegador)
  No `node:sqlite`, a `0002` cria as duas tabelas e o índice `profiles_answers_id`. No `expo-sqlite` web, o
  boot com armazenamento limpo deixa `user_version = 2`, as tabelas `answers`, `profiles`, `settings` e o
  índice; `profiles` tem as 17 colunas do plano, todas `NOT NULL` menos `baseline`. A `0001` não mudou.

- [x] ✅ **Banco da F0 (versão 1) migra sem perder os ajustes (T3)** (unit + navegador)
  No `node:sqlite`, a `0002` sobre um banco na versão 1 mantém `language = en`. No navegador, com o banco
  rebaixado para a versão 1 e `language = en` salvo, recarregar abre em Hoje, em inglês, sem
  `errors.DB_MIGRATION_FAILED`, com `user_version = 2` e `settings` intacto.

- [x] ✅ **AnswersRepository grava e lê respostas versionadas** (unit)
  Ida e volta do mesmo `Answers` com `questionnaire_version = 1` e o `created_at` recebido; `getLatest`
  devolve o último; `null` sem linha; falha de escrita vira `DB_WRITE_FAILED`.

- [x] ✅ **ProfileRepository grava cada valor na própria coluna (V3)** (unit)
  Com 12 valores distintos nos pilares e atributos, a linha gravada tem cada número na coluna certa
  (`pillar_body = 11` … `attribute_wis = 49`) e a leitura devolve o mesmo perfil e baseline. Trocando duas
  colunas no mapper, na escrita e na leitura, o teste antigo de ida e volta passa e este falha. Baseline
  `null` volta `null`; `getLatest` devolve o último perfil.

- [x] ✅ **Chave estrangeira e cascade de `profiles` (FK)** (unit + navegador)
  No `expo-sqlite` web, `PRAGMA foreign_keys` vale 1 depois do boot e `foreign_key_list(profiles)` mostra
  `answers_id → answers(id) ON DELETE CASCADE`. Um perfil com `answers_id = 999` é recusado, a mesma linha
  com um id válido é aceita, e apagar a resposta apaga o perfil. No `node:sqlite`, os testes de
  `DB_WRITE_FAILED` e de cascade passam.

- [x] ✅ **Falha no perfil desfaz as respostas da mesma transação** (unit)
  Com `focus` nulo forçado, a gravação do perfil falha com `DB_WRITE_FAILED` e `answers` fica vazia.

- [x] ✅ **Textos do motor nos dois idiomas, com `errors.INVALID_ANSWERS`** (unit)
  Toda pergunta e opção, pilar, atributo, tipo de reset, quest (`name` e `minimal`), substituto e código do
  `EngineError` tem chave no pt-BR, e a paridade cobre o en. `errors.INVALID_ANSWERS` é "Algumas respostas
  estão faltando ou não valem. Revise o questionário." em pt-BR e "Some answers are missing or invalid.
  Review the questionnaire." em en. Nenhuma tela mostra esses textos ainda.

- [x] ✅ **Boot com armazenamento limpo abre em Hoje (T2)** (navegador, 390 × 844)
  Num contexto novo do navegador, o app vai para `/today` e mostra "Today" com as abas Today, Insight e
  Profile, porque o idioma do navegador é `en-US`. Sem tela de erro e sem erro no console. Depois de escolher
  Português nos Ajustes e recarregar, mostra "Hoje", "Insight" e "Perfil".

- [x] ✅ **Idioma escolhido sobrevive ao recarregar (T4)** (navegador, 375 × 667 e 390 × 844)
  Ajustes → English grava `language = en`; cinco recarregamentos seguidos abrem em `/today` com os textos em
  inglês e as mesmas três abas. O mesmo vale para pt-BR, gravado como `pt-BR`.

- [x] ✅ **iPhone padrão e iPhone SE sem quebra de layout** (navegador)
  Em 390 × 844 e em 375 × 667, `scrollWidth` é igual à largura da janela, em pt-BR e en. Nenhuma tela mudou
  nesta entrega.

- [ ] 🔒 **Migration 0002 no SQLite nativo do iPhone sobre o banco da F0 (P2)** (manual)
  No Expo Go, abrir a versão nova sobre o banco que a F0 criou tem de chegar na aba Hoje sem
  `errors.DB_MIGRATION_FAILED` e com o idioma salvo antes. O navegador usa o `wa-sqlite` em OPFS, e não o
  SQLite nativo, então só o aparelho prova. Roteiro no `report.md`.
