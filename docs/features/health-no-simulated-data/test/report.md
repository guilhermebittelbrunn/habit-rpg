# Relatório de QA: sem dados simulados do Apple Health

Rodada autônoma do `/cycle`. Branch `guilhermebittelbrunn/cycle-command-v3` (não protegida, sem commit desta feature).
Nada foi commitado; os dois testes novos ficam no working tree para o `/review` incluir.

Resultado: nenhuma falha. Todos os critérios verificáveis fora do iPhone passaram; três ficam 🔒 para o aparelho.
Critérios item a item em [`criterios-aceite.md`](criterios-aceite.md).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 84 arquivos, 1929 testes, todos passando |
| `pnpm test` (depois) | 84 arquivos, 1933 testes, todos passando |
| `pnpm typecheck` | exit 0 |
| `pnpm check` | "Checked 468 files … No fixes applied" |
| `pnpm exec vitest run src/engine/__tests__/progression.test.ts -t "programa antigo"` | 3 passed |
| `pnpm exec vitest run src/data/__tests__/BackupRepository.test.ts -t "fonte do baseline"` | 1 passed |

Testes criados (4):

| Arquivo | Teste | O que fecha |
|---------|-------|-------------|
| `src/engine/__tests__/progression.test.ts` | "a revisão segue com a meta de Caminhar já gravada, igual à do perfil medido" | Revisão de programa com `steps` e perfil simulado não lança erro, e o item da semana seguinte é igual ao do perfil medido |
| idem | "gosto baixo em Caminhar oferece trocas do mesmo pilar, sem Caminhar" | Troca de `steps` com perfil simulado: opções não vazias, todas do pilar `body` |
| idem | "trocar Caminhar por uma das opções tira Caminhar e põe a troca na semana seguinte" | `applyReviewChoices` com a troca: `steps` sai como `removed` e a opção entra na semana seguinte |
| `src/data/__tests__/BackupRepository.test.ts` | "a fonte do baseline sobrevive a exportar e importar de novo em outro aparelho" | Ida e volta do backup com `"source":"appleHealth"` |

Os três do motor estão num describe novo, "programa antigo que já tem Caminhar, com perfil de passos simulados",
dentro do "HS-R8".

## Verificar no `/test` (lista do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | HS-T1/HS-T2, tela de saúde sem números | Confirmado nas duas subidas, pt-BR e en, 390 × 844 e 375 × 667. Texto da página sem dígitos, sem "simulado" e sem "Ajustes"; "Continuar" leva a `/result` |
| 2 | "Lendo o Apple Health…" no carregamento | Confirmado que aparece: entra no DOM na primeira visita a `/health` e some em 9 ms (medido com `MutationObserver`). Na segunda visita da sessão não apareceu. Ver observação O1 |
| 3 | HS-T3, mesmo perfil e plano com e sem simulado | Confirmado. `/result`, `/if-then` e o banco (`quests_state`, `plan_weeks`) idênticos; sem Caminhar; acordar às 07:00 nas duas |
| 4 | HS-T4, Ajustes | Confirmado nas duas subidas e nos dois idiomas, com o rótulo de acessibilidade |
| 5 | HS-T5, `shortSleep` | Confirmado. O acordar com 6 de 6 mostrou "MOVES UP" e "Already at the goal.", sem o texto `sleep_limit` |
| 6 | HS-T6, perfil legado com `steps` | Confirmado pela tela, pelo banco e por teste novo do motor. Ver "HS-T6 em detalhe" |
| 7 | Onboarding completo até confirmar o plano | Confirmado nas duas subidas; a Hoje abriu no Dia 1 |

## Evidências

### Respostas usadas nas duas subidas (HS-T3)

Vida "Vai bem, mas quero evoluir"; áreas "Saúde e forma física" (prioridade 1) e "Disciplina e hábitos" (2);
objetivo "Quero ganhar força e músculo"; B2 "2 ou 3 dias por semana"; obstáculo "Começo bem, mas largo em poucos
dias"; limitações "Nenhuma delas"; equipamentos "Nenhum"; mau hábito "Procrastinação"; recaída "Quando estou
entediado"; sono "Durmo razoável"; S2 "Quero acordar mais cedo"; S3 "Entre 6 e 7 da manhã"; alimentação "Tento comer
bem, mas não consigo manter"; rotina "Quase sempre iguais"; frase "Dou conta do básico"; confiança 7; desafio "Quero
subir aos poucos"; 45 minutos; "De manhã"; momentos Acordar, Café da manhã, Almoço e Deitar. Início hoje, contrato
de 7 dias, lembretes "Agora não".

### Sem a variável

- Provider: `source: "simulated"`, cenário `noData`.
- `/health`: "Seu ponto de partida", card "APPLE HEALTH / A leitura chega na versão nativa / Por enquanto o app não lê o
  Apple Health. Seu perfil, o plano e as metas saem só das suas respostas.", "Continuar". Zero dígitos no texto da
  página. No 375 × 667 o card fica no topo e o botão no rodapé, sem rolagem.
- `/result`: foco Corpo, tipo Lutador; pilares Corpo 45, Mente 60, Sono 60, Alimentação 55, Garra 45, Relações 60,
  Propósito 60.
- `/if-then`: Beber água 7×, Limite de redes sociais 7×, Acordar no horário 6× "levantar às 07:00", Flexões 2× com "Já
  faço isso: 2 dias por semana", Ler 5×.
- Revisão do plano: "Trocar Flexões" oferece "Abdominais" e "Caminhada ou corrida".
- Banco: `profiles.baseline` `NULL`; `wake_on_time` com `start` e `target` 420.
- Ajustes: "Fonte dos dados / Nenhuma por enquanto" e a frase nova; `aria-label` "Fonte dos dados de saúde: Nenhuma
  por enquanto". Em en: "Data source / None yet", `aria-label` "Health data source: None yet".

### Com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=typical`

- Provider, lido no console: `getBaseline(30, "2026-11-16")` devolveu 7.646 passos, 3,3 treinos por semana, 7,4 h de
  sono e mediana de acordar 06:46, com `source: "simulated"`.
- `/health` em pt-BR igual à subida anterior. Em en: "Your starting point / APPLE HEALTH / Reading arrives in the
  native version / For now the app doesn't read Apple Health. Your profile, plan and goals come from your answers
  alone. / Continue".
- `/result`, `/if-then` e as opções de troca de Flexões: texto idêntico ao da subida sem a variável.
- Banco: `profiles.baseline` com `"source":"simulated"` e os números do mock; `quests_state` e os itens da semana 1
  iguais aos da outra subida.
- Ajustes: mesmos textos e rótulos da outra subida; nenhuma ocorrência de "simulado" ou "simulated".

### Com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=shortSleep` (HS-T5)

Reaproveitei o banco da subida `typical`. O provider devolveu 7 noites com média de 5,2 h para 16 a 22/11. Inseri
pelo console 6 conclusões fictícias de `wake_on_time` (17 a 22/11, os dias agendados) e desloquei o relógio 7 dias.
A revisão da semana 1 abriu sozinha; o card "Wake up on time" mostrou "6 OF 6 · 100%", "MOVES UP", "Now: at 07:00 ·
6× per week", "Next week: at 07:00 · 6× per week" e "Already at the goal.". A revisão gravou `outcome = 'advance'`.

### HS-T6 em detalhe

1. Exportei o backup pela tela ("Export backup") e editei o JSON no console: `profiles.baseline` passou a
   `{"avgDailySteps":8000,"workoutsPerWeek":2,"avgSleepHours":7.5}`, sem `source`; entrou `steps` em `quests_state`
   (âncora almoço, meta `{"kind":"steps","start":9000,"target":10000}`) e na semana 1, mais 7 conclusões fictícias
   de `steps`.
2. Importei pela tela ("Import backup" → resumo com "1 cycle", "7 completions" → "Replace everything").
   `ProfileRepository.getLatest()` devolveu `healthSource: "simulated"` com o baseline sem a chave.
3. Dia 8: revisão da semana 1 abriu sem erro. "Walk" com "7 OF 7 · 100%", "MOVES UP", "9,000 steps" agora e na
   semana seguinte. Gosto 1 em Walk.
4. Dia 15: revisão da semana 2, Walk com "0 OF 7", "STEPS BACK", meta ainda "9,000 steps", 7× → 6×. A decisão "Walk
   got a liking of 2 or less for 2 weeks." apareceu; confirmei sem decidir.
5. Dia 22: revisão da semana 3, gosto 1 de novo. A folha "What to do with Walk?" listou "Pause", "Swap for Sit-ups",
   "Swap for Walk or run" e "Remove from the plan". Escolhi Sit-ups. No banco: `steps` `removed`, `sit_ups`
   `active` com `origin = 'swap'` e início em 07/12; a semana 4 tem `sit_ups` e não tem `steps`.

Nenhuma revisão sugeriu quest nova nesse percurso, porque as condições de sugestão não foram atingidas. A parte "nenhuma
sugestão oferece `steps`" fica provada pelo teste HS-R8 e não pela tela.

### Screenshots

Em `test/e2e/`, descartados pelo `.gitignore`: `01`/`02` (saúde pt-BR sem variável, 390 e 375), `03` (perfil), `04`
(se-então), `05` (Hoje), `06` a `09` (card dos Ajustes, pt-BR e en, 390 e 375), `12` a `15` (HS-T6: revisão, Walk e
a folha de decisão), `16` a `19` (saúde com `typical`, pt-BR e en, 390 e 375), `20` (perfil com `typical`), `21`/`22`
(Ajustes com `typical`), `23`/`24` (HS-T5, 390 e 375).

## Contra o protótipo

O plano registra que nenhum artboard cobre a tela de saúde sem números (`docs/SCREENS.md:269`, padrão "hero com
cena"). A tela segue esse padrão: cena de fundo, título, um card e o botão no rodapé. O card dos Ajustes segue o bloco
"APPLE HEALTH" de `Settings.dc.html` (rótulo à esquerda, valor à direita). Nenhuma divergência.

## Observações

- **O1 (🟢), texto de carregamento.** "Lendo o Apple Health…" existe por cerca de 9 ms na primeira entrada em
  `/health` e depois dá lugar ao card que diz que o app não lê o Apple Health. Com o mock, ninguém vê a frase. No
  iPhone, com o mesmo mock, deve ser igual; na F9 a frase volta a ser verdadeira. Recomendo fechar a decisão em aberto
  3 do `review.md` sem mudança agora.
- **O2, ferramenta.** No web, as telas anteriores do onboarding continuam no DOM atrás da atual, e clicar por `ref` do
  `agent-browser` às vezes acerta o elemento escondido. Contornei com clique por `aria-label` filtrando elementos
  visíveis. Não é defeito do app.

## Roteiro manual no iPhone

1. Antes de instalar a versão nova, exporte um backup nos Ajustes.
2. Abra a versão nova no Expo Go com o programa em andamento. Em Ajustes, confira "Fonte dos dados: Nenhuma por
   enquanto" e a frase sobre a versão nativa.
3. Com o VoiceOver ligado, toque no card do Apple Health nos Ajustes. Esperado: "Fonte dos dados de saúde: Nenhuma por
   enquanto".
4. Na próxima revisão semanal, confira que não há sugestão de "Caminhar" e que nenhum card mostra "O sono medido ficou
   abaixo de … h". Se o programa já tiver "Caminhar", a meta continua a gravada e a troca, quando aparecer, oferece
   outras quests de Corpo (HS-P2).
5. Opcional (HS-P1): em Ajustes, "Refazer o questionário". Na tela de saúde, confira o card "A leitura chega na versão
   nativa" e, com o VoiceOver, que ele é lido inteiro. Os pilares do perfil novo saem só das respostas.

## Lacunas herdadas do `review.md`

| Lacuna | Veredito |
|--------|----------|
| `useHealthRead` (estado `unavailable`) e `HealthSourceCard` sem teste unitário | Fora de escopo (tela não tem teste unitário na v1). Coberta pela passada no navegador |
| Revisão com programa que já tem `steps` e perfil `simulated` | Fechada: três testes novos no motor e o percurso HS-T6 no navegador |
| Backup exportado com `source` e importado de volta | Fechada: teste novo em `BackupRepository.test.ts` |
| Casos de referência `life-reset-run-1/2` | Fora de escopo: as fixtures ainda não existem (pendência no `docs/PENDING.md`) |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi o Metro três vezes, sempre com `--clear`:
  sem variável (PIDs 3654 e 3670), `typical` (43741 e 43752) e `shortSleep` (58593 e 58610). Cada par foi encerrado
  com `kill` pelo PID antes da subida seguinte. No fim, `lsof -ti tcp:8081` saiu vazio e nenhum dos seis PIDs existe.
- Sessões `hs`, `hsb` e `hsc` do `agent-browser` fechadas; `agent-browser session list` sem sessões ativas.
- Perfis temporários do navegador (`/tmp/hs-qa/profA` e `profB`) apagados, junto com o banco OPFS de teste.

## Estado alterado

Só no banco do navegador, já apagado: dois programas criados pelo questionário em 16/11/2026, um backup editado com
`steps` e baseline sem fonte, 7 conclusões fictícias de `steps`, 6 de `wake_on_time` e as revisões das semanas 1 a 3
feitas pela tela. Os números de saúde vieram do mock ou foram digitados (8.000 passos, 7,5 h de sono). Nenhum dado de
saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário; marquei só a linha do `test`.
