# Relatório de testes: movimento garantido para quem é sedentário

Branch: `guilhermebittelbrunn/cycle-command-v3` (não protegida). Rodada autônoma do `/cycle`: nada foi commitado e
nenhuma branch foi criada. O working tree também traz a `health-no-simulated-data`, já testada. Critérios com status
em [`criterios-aceite.md`](criterios-aceite.md).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 84 arquivos, 1956 passed |
| `pnpm test` (depois) | 84 arquivos, 1960 passed, 0 failed, nenhum pulado |
| `pnpm typecheck` | `tsc --noEmit`, saída 0 |
| `pnpm check` | 468 arquivos, nenhum erro |
| `pnpm exec vitest run src/engine/__tests__/planEdit.test.ts` | 25 passed |
| `pnpm exec vitest run src/data/__tests__/AnswersRepository.test.ts` | 21 passed |

### Testes criados ou alterados

| Arquivo | Teste | Por quê |
|---------|-------|---------|
| `src/engine/__tests__/planEdit.test.ts` | novo: "com 30 minutos por dia o corte roda, tira Bloco de foco e Ajustar o ambiente, e Sem álcool fica" | fecha a lacuna do review: o mesmo perfil com S9 = 1 hora tem 7 quests; com S9 = 30 min o corte por minutos tira as duas de 0,68 e mantém `no_alcohol` no passo `vice` |
| `src/engine/__tests__/planEdit.test.ts` | renomeado: "…Sem álcool passa pelo corte…" virou "…Sem álcool entra no plano…" | com só Disciplina o plano tem 7 quests no limite de 7, e o corte não roda; o nome dizia o que o teste não prova. As asserções não mudaram |
| `src/data/__tests__/AnswersRepository.test.ts` | novo describe "respostas gravadas na versão 2": `getLatest` lê a linha sem Saúde com B2 = Nenhum e ela passa por `deriveSignals` (`trainingDays = "days_0"`); a leitura não reescreve a linha | fecha a lacuna "leitura da versão 2 pela `AnswersRepository`" (EB-R7) |
| `src/data/__tests__/AnswersRepository.test.ts` | novo: "getDraft descarta o rascunho da versão 2, e o próximo saveDraft regrava a mesma linha na versão atual" | prova EB-P1 na camada de dados |

Contraprova do teste do corte: as respostas foram escolhidas medindo `selectQuests` numa cópia descartável do teste
(apagada). Com S9 = 1 hora o corte não roda; com 45 min também não; com 30 e 15 min roda e `no_alcohol` fica. Não
achei combinação em que o corte rode e Ajustar o ambiente sobreviva: ele empata com a menor quest de foco (0,68 ou
0,71) e, no empate, sai a que entrou por último. Isso segue a regra de desempate atual e não é defeito.

## Verificar no `/test` (itens do `review.md`)

| Item | Veredito |
|------|----------|
| EB-T1: sem Saúde, B2 depois de D2 e antes de S1; com Nenhum, a caminhada na revisão | confirmado (pt-BR, 390 × 844): D2 "6 de 17", B2 "7 de 17", S1 "8 de 17"; plano com "Caminhar depois de uma refeição" |
| EB-T2 e EB-T3: caso reproduzido com caminhada (Almoço, 2×, 5 min); com Joelho, alongamento | confirmado (en, 375 × 667): "Walk after a meal", 2×, "After lunch"; com Joelho, "Stretching or mobility". Os 5 min não aparecem na tela e ficam no unit |
| EB-T4: com Saúde, B1, B3, B4, B5 seguidos e B2 só no bloco base | confirmado (en e pt-BR, 375 × 667) |
| EB-T5: só Carreira dá "1 de 15" / "1 of 15" | confirmado nos dois idiomas, depois de A2 respondida. Antes disso a A1 mostra "1 de 14" (sem área marcada) |
| EB-T6: alternativas de Body, remoção e confirmação até a Hoje | confirmado: "Flexões" e "Abdominais"; remoção para 3 quests; Hoje sem erro |
| `Question` com B2 no iPhone SE | confirmado em 375 × 667, pt-BR e en: título em 2 linhas, 4 opções sem rolagem, rodapé visível |
| Rascunho da versão 2 ignorado | confirmado no navegador, com a linha semeada no banco (ver "Evidências") |

## Evidências

### EB-T1 e EB-T6 (pt-BR, 390 × 844, sessão 1)

Respostas: A1 "Nem bem nem mal, vou levando"; A2 Saúde mental (1) e Disciplina e hábitos (2), contador de 14 para
17; C1 ansiedade; C2 celular e redes; D1 Redes sociais e celular; D2 estresse; B2 "Nenhum, ainda não me exercito";
S1 razoável; S2 acordar mais cedo (contador para 18); S3 entre 6 e 7; S4 tento comer bem; S5 quase sempre iguais;
S6 preciso de estrutura; S7 nota 5; S8 "Vá devagar comigo"; S9 30 min; S10 manhã; S11 Acordar, Café da manhã,
Almoço e Jantar.

- Em B2, "Voltar" mostrou D2 ("6 de 17") e "Continuar" voltou para B2 ("7 de 17").
- Perfil: foco Mente, tipo Iniciante; Corpo 45, Mente 35, Sono 60, Alimentação 55, Garra 45, Relações 60, Propósito 60.
- Plano se-então: Beber água 7×, Limite de redes sociais 7×, Acordar no horário 5×, Caminhar depois de uma refeição
  2× ("Depois do almoço, eu vou caminhar depois da refeição.", "Já faço isso: ainda não").
- Revisão: "Quests no plano: 4"; a caminhada no pilar Corpo, versão mínima "2 minutos de caminhada". Trocar ofereceu
  Flexões e Abdominais. Remover: "Quests no plano: 3" e "Voltar ao plano sugerido", que restaurou as 4. Removida de
  novo, a jornada listou 3 quests, e assinatura e "Agora não" chegaram à Hoje: "Dia 1 / 66", "A fazer (2)".

### EB-T2, EB-T3 e EB-T4 (en, 375 × 667, sessão 2)

Respostas: A1 "Neither good nor bad"; A2 Health, Mental health, Discipline (contador "3 of 21"); B1 lose weight; B3
"I can't find time"; B4 "None of these"; B5 "None"; C1 anxious; C2 phone; D1 social media; D2 stressed; B2 "None,
I don't exercise yet" ("11 of 21"); S1 fairly well; S2 wake earlier ("14 of 22"); S3 6 to 7; S4 try to eat well; S5
almost always the same; S6 need structure; S7 5; S8 "Go easy on me"; S9 30 min; S10 morning; S11 Waking up,
Breakfast, Lunch, Dinner.

- Perfil: foco Body, tipo Starter; Body 30, Mind 40, Rest 60, Fuel 55, Drive 50, Connection 60, Purpose 60.
- Plano: Drink water 7×, Social media limit 7×, Wake up on time 5×, Walk after a meal 2× ("After lunch"). Sem
  Reading.
- Voltando até B4 e trocando para "Knee (pain or injury)": mesmo perfil; a vaga virou "Stretching or mobility" 2×,
  "After breakfast, I will stretch." Na revisão, "Swap Stretching or mobility" ofereceu Push-ups e Sit-ups. Em
  390 × 844 a revisão ficou igual. O plano confirmou até a Hoje ("Day 1 / 66", "To do (2)").

### EB-T5, EB-T4 e rascunho (pt-BR, 375 × 667, sessão 3)

- Só Carreira: "2 de 15" na A2 e "1 de 15" ao voltar para a A1; em inglês, "2 of 15" e "1 of 15". Ordem: F1, V1
  ("Algum vício?"), B2 ("5 de 15"), S1.
- Rascunho: respondi até S1 (B2 "2 ou 3 dias", S1 "Durmo bem"). Recarregar voltou para S2, "7 de 15". Fechei o app
  abrindo um arquivo estático na mesma origem, copiei o banco do OPFS, troquei `questionnaire_version` de 3 para 2
  na linha `is_draft = 1` com `node:sqlite` e devolvi o arquivo. Payload da linha antes da troca:
  `{"A1":"improving","A2":["career"],"F1":["concentration"],"V1":["none"],"B2":"days_2_3","S1":"good"}`.
  Reabrindo o app: tela de boas-vindas, "Começar" foi para "1 de 14" sem nada marcado em A1 e A2, sem erro na tela.
  Depois de responder A1, a mesma linha (id 1) estava na versão 3 com `{"A1":"satisfied"}`.
- Só Saúde, B2 "2 ou 3 dias": B1, B3, B4, B5 ("6 de 18"), V1, B2 ("8 de 18"). Perfil foco Corpo, tipo Otimizador.
  Plano: água 7×, redes 7×, Flexões 3× e Abdominais 2× ("Já faço isso: 2 dias por semana"). Sem vaga.

### Screenshots

Em `test/e2e/`, descartados pelo `.gitignore`: `01` (B2 sem Saúde, pt-BR 390), `02` (plano EB-T1), `03` (troca da
caminhada), `04` (Hoje), `05` (B2 com Saúde, en 375), `06` (plano EB-T2), `07` (plano com Joelho), `08` (troca do
alongamento, en 375), `09` (revisão en 390), `10` (contador "1 de 15"), `11` (B2 só Carreira, pt-BR 375), `12`
(boas-vindas depois do rascunho da versão 2), `13` (plano EB-T4).

## Contra o protótipo

A feature não muda tela. B2 usa a mesma `Question` de escolha única das outras perguntas e a caminhada usa os cards
existentes do plano e da revisão. Não encontrei divergência de layout, hierarquia ou estado.

## Defeitos

Nenhum na feature.

## Observações fora de escopo

- **O1 (🟢), âncora do acordar.** Nos três planos com S2 = Acordar mais cedo, o texto ficou "Depois do café da
  manhã, eu vou levantar às 07:00" ("After breakfast, I will get up at 07:00"). Água e redes ocupam as 2 vagas de
  "Acordar" (`MAX_QUESTS_PER_ANCHOR = 2`), e `wake_on_time` cai para o próximo momento marcado. Já acontecia antes
  desta feature. Sugestão para uma spec futura: reservar "Acordar" para `wake_on_time` ou escrever a frase de outro
  jeito quando ele cai em outro momento.
- **O2, contador antes de A2.** A A1 mostra "1 de 14" até A2 ser respondida, porque a conta sai das perguntas
  visíveis sem área marcada. Ao marcar qualquer área o total sobe para 15 ou mais. Não é defeito, mas o total inicial
  é sempre menor que o real.

## Roteiro manual no iPhone

1. Antes de atualizar, se houver questionário pela metade (inclusive "Refazer o questionário"), termine ou aceite
   recomeçar (EB-P1).
2. Abra a versão nova no Expo Go com o programa atual. A Hoje abre igual, sem caminhada nova.
3. Na próxima revisão semanal (EB-P2), confira que ela abre e fecha sem erro e que o perfil não mudou.
4. Opcional: em Ajustes, "Refazer o questionário" sem marcar Saúde. Confira B2 depois do bloco da última área, antes
   de "Como é seu sono?", e que, respondendo "Nenhum", a revisão do plano mostra "Caminhar depois de uma refeição".
   Com Joelho em B4 (só com Saúde), "Alongamento ou mobilidade".
5. Na `Question` de B2, confira com a fonte nativa que o título não corta e que as quatro opções cabem na tela.

Não há fluxo Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | B2 e o plano com a vaga: verificados nos dois |
| iPhone SE × padrão | `Question` com B2 e revisão do plano: verificados em 375 × 667 e 390 × 844 |
| Primeiro uso × programa em andamento | primeiro uso no navegador; programa antigo só no iPhone (EB-P2, 🔒) |
| Com × sem dados de saúde | sem dados (o app não lê saúde fora da F9); a vaga só olha B2 (EB-Q3) |
| Navegador × Expo Go | navegador feito; Expo Go no roteiro acima |

## Lacunas herdadas do `review.md`

| Lacuna | Veredito |
|--------|----------|
| Nenhum teste prova uma abstinência sobrevivendo a um corte que roda | fechada: teste novo em `planEdit.test.ts`, e o nome do teste antigo corrigido |
| Leitura de respostas da versão 2 pela `AnswersRepository` | fechada: dois testes novos em `AnswersRepository.test.ts` |
| Fixtures `life-reset-run-1/2` | fora de escopo: não existem (pendência no `docs/PENDING.md`) |

Para o plano de commits do `/review`: `planEdit.test.ts` entra no commit 2 (`engine`) e `AnswersRepository.test.ts`
no commit 3 (`data`), que passa a ter dois arquivos de teste.

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm exec expo start --web --port 8081
  --clear` (PIDs 83190 e 83195) e encerrei os dois com `kill` no fim. Depois, `lsof -ti tcp:8081` saiu vazio e
  nenhum processo `expo start` ficou de pé.
- Sessões `eb`, `eb2` e `eb3` do `agent-browser` fechadas; `agent-browser session list` sem sessões ativas.
- Perfis temporários (`/tmp/eb-qa/prof*`) e as cópias do banco apagados.

## Estado alterado

Só nos bancos dos perfis temporários, já apagados: dois programas criados pelo questionário em 16/11/2026 e um
rascunho com a versão trocada à mão. Nenhum dado de saúde foi lido ou copiado.
