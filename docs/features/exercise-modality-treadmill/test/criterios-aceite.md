# Critérios de Aceite (Checklist)

Feature `exercise-modality-treadmill`, fatia 1. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado
(só no iPhone ou sem medição nesta rodada). Entre parênteses, o meio da verificação.

Ambiente: uma subida de `pnpm web` na porta 8081 e uma sessão do `agent-browser` com banco vazio. Hoje no navegador era
terça-feira, 17 de novembro de 2026. Altura e peso usados: 170 cm e 100 kg, valores fictícios. As respostas de cada
percurso estão no `report.md`.

- [x] ✅ **MT-R1 e MT-T1. B5, B6, B7 e B8 aparecem para todos, logo depois de B2** (unit e navegador, en e pt-BR)
  Só com Carreira em A2, o caminho foi F1, V1, B2, B5 ("What do you have at home to exercise with?"), B6, B7, B8 e S1,
  com B8 em "9 of 20". Só com Saúde, o bloco de saúde ficou B1, B3, B4 (sem a B5 antiga) e a sequência seguiu com V1,
  B2 ("7 de 22"), B5 ("8 de 22"), B6, B7 ("10 de 22") e B8 ("11 de 22"). O "Voltar" da S1 levou de volta à B8 com a
  atividade marcada. Testes "MT-R1" em `questionnaire.test.ts` e `questionnaireFlow.test.ts`.

- [x] ✅ **MT-R2. B5 lista o que há em casa e B6 o acesso fora de casa, com "Nenhum" exclusivo** (unit e navegador)
  B5 mostra Esteira, Bicicleta ou ergométrica, Halteres ou kettlebell, Elástico, Barra fixa e Nenhum; B6 mostra
  Academia, Piscina, Parque ou rua e Nenhum, nos dois idiomas. Em B5, com Esteira e Bicicleta marcadas, tocar "None"
  desmarcou as duas, e tocar Esteira de novo desmarcou "None". Em B6, Academia e Parque viraram só "None" do mesmo
  jeito. Sem nada marcado, o Continuar fica desligado.

- [x] ✅ **MT-R3. B7 lista as oito modalidades, com "Nenhum em especial" exclusivo** (unit e navegador)
  B7 mostra Caminhar na rua, Correr, Esteira em casa, Bicicleta, Musculação, Treino em casa com o peso do corpo, Natação,
  Alongamento ou yoga e Nenhum em especial (en: "No preference"). Com Running marcado, "No preference" desmarcou
  Running; Walking outside desmarcou "No preference". Em 375 × 667 a lista rola e o rodapé fica fixo.

- [x] ✅ **MT-R4 e MT-T2. B8 exige a atividade; altura e peso são opcionais e só aceitam faixa válida** (unit e
  navegador, en 390 × 844)
  Sem atividade o Continuar fica desligado. Com "Mostly inactive" e os campos vazios, ele liga. Digitar "1" na altura
  não pintou o campo de vermelho (`aria-invalid="false"`, dica "Optional · 100 to 250 cm" mantida), mas desligou o
  Continuar. Com "50" e saindo do campo, apareceu "Use a number from 100 to 250 cm" em vermelho, `aria-invalid="true"`
  e Continuar desligado. Digitar "1a7b0" deixou "170" e religou o Continuar. Peso "400" mostrou "Use a number from 30 to
  300 kg"; "4000" parou em "400" pelo `maxLength` 3. Apagar os dois campos com Backspace voltou as dicas e religou o
  Continuar. No motor, valor fora da faixa ou não inteiro é `INVALID_ANSWERS` com `out_of_range`, sem atividade é
  `missing` e atividade desconhecida é `unknown_option`.

- [x] ✅ **MT-T2. O campo do web tem teclado numérico** (navegador)
  Os dois `input` têm `inputmode="numeric"`, `maxlength="3"`, `type="text"` e `aria-label` "Height, in centimeters" e
  "Weight, in kilograms" (pt-BR: "Altura, em centímetros" e "Peso, em quilos").

- [x] ✅ **MT-T2. "Prefiro não informar" pula a B8 sem altura nem peso** (navegador, en 375 × 667)
  Com "I'd rather not say" e os dois campos vazios, o Continuar ligou e o questionário seguiu para S1. O plano usou B2
  para a partida (ver MT-T4).

- [x] ✅ **MT-R5. Questionário versão 5, com subida das respostas da versão 4** (unit e navegador)
  As respostas salvas pelo questionário novo foram gravadas com `questionnaire_version` 5, com B5 `["treadmill"]`, B6,
  B7 e B8 no `payload`. Respostas da versão 4 (Saúde em A2, B5 `["gym"]`) importadas por backup abriram a Hoje e a
  revisão sem erro, e a linha continuou na versão 4 depois da leitura (ver MT-T8). Testes "MT-R5" em
  `answersUpgrade.test.ts` e `AnswersRepository.test.ts`.

- [x] ✅ **MT-R6 e MT-T6. A esteira só é elegível com esteira em B5 e esteira ou caminhar em B7** (unit e navegador,
  pt-BR 390 × 844)
  Com B2 Nenhum, B5 Esteira, B6 Nenhum e B7 só Musculação, a vaga de movimento ficou com "Caminhar depois de uma
  refeição" e a troca dela ofereceu só Flexões e Abdominais. Nenhuma tela do plano citou a esteira. Com B7 "Esteira em
  casa" ou "Caminhar na rua", a esteira apareceu no plano ou nas alternativas.

- [x] ✅ **MT-R7. A esteira sai com as limitações da caminhada ou corrida** (unit)
  Joelho, tornozelo, quadril, articulações, coração ou respiração e as limitações gerais tiram a esteira; costas e ombro
  não. Testes "MT-R7" em `catalog.test.ts`. Não percorrido no navegador.

- [x] ✅ **MT-R8 e MT-R10. Partida pela atividade de B8 e, sem ela, por B2** (unit e navegador)
  B8 "Fiquei parado" sem altura e peso deu 15 min a 4,5 km/h no plano e "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)"
  no card. B8 "I'd rather not say" com B2 "4 days or more" deu "Minimal version: 10 min at 7.5 km/h (≈ 1.3 km)", a
  partida de treino regular. Testes "MT-R8" e "MT-R10" em `treadmill.test.ts`.

- [x] ✅ **MT-R9 e MT-T5. Peso alto para a altura começa como parado (IMC ≥ 25)** (unit e navegador, pt-BR 375 × 667)
  B8 "Treino regular" com 170 cm e 100 kg (IMC 34,6) gravou a meta `{"start":{"minutes":15,"speedKmh":4.5},"target":
  {"minutes":30,"speedKmh":6.5}}` e o card mostrou "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)". O limiar de 25 é o
  do código (decisão do orquestrador; o plano dizia 30). Testes "MT-R9" cobrem 34,6, 25,0, 24,9 e só um dos dois campos.

- [x] ✅ **MT-R11. Semanas 1 a 3 e dias difíceis pedem 10 min na velocidade de partida** (unit e navegador)
  No Dia 1, o card da esteira mostrou "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)" e a tela da quest "Semana 1 de 3 com
  a versão mínima". No Dia 29 (semana 5, meta de 30 min a 5,1 km/h), o check-in de energia baixa trocou o card para
  "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)" com "Metade do XP" (en: "Minimal version: 10 min at 4.5 km/h (≈ 0.8
  km)", "Half the XP").

- [x] ✅ **MT-R12 e MT-T9. Rampa de +5 min até 30 e depois +0,3 km/h até +2,0** (unit e navegador)
  Com a semana 4 semeada em `rampSteps: 4` e 100% de conclusão, a revisão mostrou "Agora: 30 min a 4,8 km/h (≈ 2,4 km) ·
  1× por semana" e "Próxima semana: 30 min a 5,1 km/h (≈ 2,6 km) · 2× por semana", com o motivo "Um dia a mais
  (sexta-feira) e meta nova". Depois de confirmar, a Hoje mostrou "Meta: 30 min a 5,1 km/h (≈ 2,6 km)". A tabela de 0 a
  11 passos, o teto de 6,5 km/h e `rampLength` 10 e 8 estão em `treadmill.test.ts`.

- [x] ✅ **MT-R13. Semana abaixo de 50% volta um passo da sessão** (unit)
  Na fase de velocidade, 40% volta para 30 min a 4,8 km/h; na fase de tempo, tira 5 min. Testes "MT-R13" em
  `treadmill.test.ts`. Não percorrido no navegador.

- [x] ✅ **MT-R14. Distância = minutos × km/h ÷ 60, mostrada com uma casa e "≈"** (unit e navegador)
  Os valores vistos batem com a conta: 10 min a 4,5 dá 0,8 km; 10 min a 7,5 dá 1,3 km; 30 min a 4,8 dá 2,4 km; 30 min a
  5,1 dá 2,6 km. A casa decimal vem com vírgula em pt-BR e ponto em en; 5,0 km/h sai com o zero nos dois idiomas
  (`sessionTexts.test.ts`, `questText.test.ts` e o novo `reviewText.test.ts`).

- [x] ✅ **MT-R15 e MT-R16. A modalidade marcada em B7 soma 0,2 às quests dela** (unit)
  Testes "MT-R15" e "MT-R16" em `planner.test.ts`, inclusive natação sem quest e duas modalidades da mesma quest
  somando uma vez só. No navegador, a regra não muda nada visível sozinha.

- [x] ✅ **MT-R17 e MT-T3. Vaga de movimento: esteira quando elegível, senão caminhada** (unit e navegador, en 390 ×
  844)
  Com B2 Nenhum, B5 Esteira, B7 Caminhar na rua e B8 Parado, o plano trouxe "Home treadmill" ("After I wake up, I will
  walk on the treadmill.") no lugar da caminhada. A quest não tem cena e a tela mostra o fundo padrão. Com B7 só
  Musculação, a vaga ficou com a caminhada (MT-T6). Joelho ou quadril levando ao alongamento está nos testes "MT-R17".

- [x] ✅ **MT-R18. O ciclo seguinte parte da sessão atingida** (unit)
  Teste "MT-R18" em `nextCycle.test.ts`. O texto do fim do ciclo com a sessão ("Esteira em casa · 30 min a 5,4 km/h (≈
  2,7 km) · 4× por semana") ganhou teste nesta etapa, em `milestoneText.test.ts`. Não percorrido no navegador.

- [x] ✅ **MT-R19. A esteira conta os minutos de partida no limite de S9** (unit)
  Teste "MT-R19" em `planner.test.ts`.

- [x] ✅ **MT-R20. A frequência parte dos dias que a pessoa já treina** (unit e navegador)
  Com B2 "4 dias ou mais", a esteira entrou com 4× por semana nos dois percursos. Com B2 Nenhum, S6 "preciso de
  estrutura" e S8 "subir aos poucos", ela entrou com 1×: o nível de dose tira um da partida de 2×, como já faz com as
  outras quests. O `MT-R20` de `currentDays.test.ts` mede o nível de dose padrão (2×). Ver a observação O2 do relatório.

- [x] ✅ **MT-R21. O nível de dose não muda o tempo e a velocidade de partida** (unit)
  Testes "MT-R21" em `treadmill.test.ts`.

- [x] ✅ **MT-T4. Esteira trocada na revisão do plano** (navegador, en 375 × 667)
  Com Saúde em A2 e B2 "4 days or more", o plano trouxe "Walk or run" e "Sit-ups". "Swap Walk or run" ofereceu "Home
  treadmill" e "Push-ups"; a troca entrou na jornada como "Home treadmill 4×" e na Hoje com 7.5 km/h.

- [x] ✅ **MT-T7. O toque conclui a esteira e desfazer volta tudo** (navegador, en 390 × 844)
  O toque em "Complete Home treadmill" levou o XP de 0 a 35, moveu o card para "Done (1)" com "1 in a row", e "Undo
  completing Home treadmill" voltou para 0 XP e "To do (3)", com a aba Done mostrando "No quests done on this day."

- [x] ✅ **MT-T8. Programa com respostas da versão 4 abre a Hoje e a revisão sem `INVALID_ANSWERS`** (navegador, pt-BR
  375 × 667)
  O backup semeado tinha respostas da versão 4 com Saúde e B5 `["gym"]`, treino de força no plano e a semana 4 fechada.
  A revisão abriu ("Semana 4 fechou"), mostrou "Treino de força (academia)" com "Agora: 30 min" e "Próxima semana: 32
  min", sugeriu "Flexões" e confirmou sem erro. A Hoje abriu no Dia 29 com "Meta: 32 min". O backup exportado depois
  mostrou a linha de respostas ainda na versão 4 com B5 `["gym"]`.

- [x] ✅ **Meta da esteira escrita com tempo, velocidade e distância em toda tela que mostra meta** (navegador e unit)
  Card da Hoje, tela da quest ("HOJE 10 min a 4,5 km/h (≈ 0,8 km)"), histórico ("Semana 4 / 30 min a 4,8 km/h (≈ 2,4
  km) · 1× · 1/1"), revisão e jornada, nos dois idiomas. O fim do ciclo foi medido só por teste. No plano se-então, na
  revisão do plano e no bloco "Versão mínima" da tela da quest, a versão mínima continua com o texto genérico "10
  minutos de esteira", como nas outras quests.

- [x] ✅ **MT-T10. B8 cabe no iPhone SE** (navegador, pt-BR e en 375 × 667)
  A lista de atividades, a frase de privacidade, os dois campos lado a lado e o rodapé ficam visíveis rolando. A dica
  "Opcional · de 100 a 250 cm" quebra em duas linhas sem corte.

- [ ] 🔒 **Toque repetido no Continuar da B8** (sem medição)
  O `savingRef` do `useQuestionnaire` já protege o Continuar de todas as perguntas. Não houve medição de toque duplo
  nesta rodada.

- [ ] 🔒 **Teclado numérico nativo, recuo do teclado e VoiceOver na B8** (iPhone)
  No iPhone, o teclado deve ser o numérico, não pode cobrir os campos nem o Continuar (`avoidKeyboard`), e o VoiceOver
  deve ler "Altura, em centímetros" com a dica e, depois de um valor inválido, o erro. Roteiro no `report.md` (MT-P2).

- [ ] 🔒 **Expo Go abre a versão 5 com o programa em andamento** (iPhone)
  O programa atual deve abrir igual. Quem estiver no meio do questionário recomeça (MT-P3). Roteiro no `report.md`.
