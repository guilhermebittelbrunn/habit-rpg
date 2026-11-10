# Relatório de teste: insight-profile (F5, Insight e Perfil)

Teste feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário, no workspace `jerusalem`
(`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi commitado e o
índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** 25 critérios ✅, nenhum ❌ e 7 🔒: seis dependem do iPhone (P8) e um é o T10 opcional, que
a passada não executou. Nenhum defeito no código do app. A suíte passa inteira (837 no início, 841 com os 4 testes
novos) e os oito itens da lista "Verificar no `/test`" foram medidos.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 58 a 66 pronto e nenhum commit feito. É o
gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 32 passed (32)`, `Tests 837 passed (837)`: 832 do handoff mais 5 do `/review` |
| `pnpm exec vitest run src/engine/__tests__/insight.test.ts` | 34 → 38 passed com os testes novos |
| `pnpm test` (fim) | `Test Files 32 passed (32)`, `Tests 841 passed (841)` |
| `pnpm typecheck` (fim) | `tsc --noEmit`, saída 0 |
| `pnpm check` (fim) | `Checked 232 files in 103ms. No fixes applied.` |

O `node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído. Os três testes da D1 ("quest graduada
fica sem a quest também nos dias futuros", "quest pausada ou removida não mostra dias futuros", "quest ativa
continua com dias futuros") e o `plurals.test.ts` passaram.

### Testes criados (4)

Em `src/engine/__tests__/insight.test.ts`. Pertencem ao **commit 58** do plano
(`feat(engine): add insight rates by week and pillar, quest calendar, attribute insight and formed habits`), que
já leva esse arquivo.

| Bloco | Teste | O que prova |
|-------|-------|-------------|
| taxa por semana (R173) | "no Dia 66 a semana 10 fica em andamento com os dias 64 e 65" | O último dia do programa: as nove primeiras semanas fechadas e a 10 com 2 agendamentos e `inProgress`. |
| taxa por semana (R173) | "quest graduada deixa de contar nas semanas depois de status_since" | A parte do T9 sobre taxas: água graduada no Dia 14 e Ler ativa dão 14, 14 e 7 agendamentos no Dia 22. |
| calendário da quest (R178) | "dia com conclusão depois da graduação continua feito" | A ressalva do handoff sobre o T9: conclusão depois de `status_since` fica `done`, o resto `off`, sem `today` nem `future`. |
| calendário da quest (R178) | "no Dia 66 a última célula é hoje e nenhuma é futuro" | O limite do Dia 66 no calendário: 65 não feitas e a célula 66 como hoje. |

**Mutação.** Inverter a ordem de `done` e `off` em `statusOf` (`calendar.ts`) derrubou "dia com conclusão depois
da graduação continua feito". Trocar `>=` por `>` em `inProgress` (`rates.ts`) derrubou "no Dia 66 a semana 10 fica
em andamento". Os dois arquivos foram restaurados da cópia e conferidos com `cmp`. Os outros dois testes são
guardas: a graduada segue o mesmo caminho da pausada em `isQuestLiveOn`, e o calendário do Dia 66 não tem mutação
simples que o separe dos testes existentes. Nenhum teste existente foi removido, desativado ou afrouxado.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| T8 e T20: troca de chip | Confirmado | Onze cliques em cerca de 300 ms deixaram marcado o último chip, com a grade dele. Com `all` e `get` do adaptador instrumentados, seis trocas fizeram 0 leituras; ir para o Perfil fez 6. |
| T8 e T20: célula de hoje depois de concluir na Hoje | Confirmado | Com redes sociais escolhida, concluir na Hoje e voltar levou a S1 de "Hoje" para "Feita" e o resumo para "Feitas: 1", sem trocar de chip. |
| T9 com a D1 | Confirmado | Água graduada no Dia 14: dias 15 a 20 e 22 (com conclusão) "Feita"; Dia 21 e dias 23 a 66 "Sem a quest"; nenhuma célula "Hoje" ou "Ainda não chegou". Perfil: "Formado em 2 de nov.". Semana 3 com 16 agendamentos. |
| T13: erro nas duas abas | Confirmado | `profiles` renomeada: "Algo deu errado." e "Tentar de novo" no Insight e no Perfil. Com o nome restaurado, "Tentar de novo" carregou cada aba. |
| T18 na web | Confirmado | Só a `progressbar` com "Semana N: X de Y feitas, Z%" na árvore; o cabeçalho visível tem `aria-hidden="true"`. VoiceOver fica 🔒 (I4). |
| T14 e T5 em pt-BR | Confirmado | "0 dias" no cabeçalho da Hoje e no Perfil, "0 seguidas" no card; "1 dia" e "1 seguida". En: "0 days", "0 in a row", "1 day", "1 in a row". |
| T12: escala do radar | Confirmado | Máximo 199 com anel externo em 200 (raio 91,0 px, tracejado a 90,5 px). No Dia 67, máximo 74 com anel em 80. |
| T15: radar do resultado da F2 | Confirmado | Mesmo desenho do print da F2: 4 anéis, 7 eixos, polígono laranja com opacidade 0,25, foco dourado, sem contorno extra nem tracejado. |

## Defeitos

Nenhum.

## Observações (não são defeitos da F5)

- **Sequência por quest perdoa uma falta.** Depois de apagar as conclusões de ontem, o card da água ainda mostrou
  "7 seguidas": `questStreak` (F3) mantém a sequência quando a falta vem depois de 3 ou mais seguidas
  (`STREAK_FORGIVE_AFTER`). Para chegar a "0 seguidas" ou "1 seguida" é preciso apagar o histórico da quest, não só
  ontem. Vale como receita para a próxima passada.
- **Apagar conclusão pelo banco apaga o XP dela.** Com o `DELETE` da conclusão de hoje de redes sociais, o XP total
  caiu de 95 para 60, igual a `SUM(amount)`. As linhas de `xp_ledger` presas à conclusão saem junto.
- **Resumo do calendário.** O texto é "Feitas: 15 · Não feitas: 7"; o plano escrevia "N feitas · M não feitas". A
  informação é a mesma.
- **Resumo da graduada.** "Feitas: 14" da água graduada inclui as 7 conclusões depois de `status_since`, porque o
  dia feito vence o "sem a quest".
- **Ferramenta.** `find role … click` num botão fora da área visível respondeu "Done" sem efeito; com
  `scrollintoview` antes, funcionou. O `agent-browser` não tem `addinitscript`: o relógio deslocado só entra com
  `--init-script` ao abrir uma sessão nova.

## Evidências

Servidor `CI=1 pnpm web` subido por mim. Sessão `f5` do `agent-browser`, 390 × 844 e depois 375 × 667. O banco foi
lido e alterado pelo console, com o `openDatabase` achado pelo `verboseName` em `__r.getModules()`. O estado das
células veio do estilo calculado de cada uma (verde cheio, contorno claro, contorno laranja de 2 px, fundo de borda
ou contorno fino).

- **Sem programa (en e pt-BR, 390).** Textos de vazio nas duas abas; "Settings" abre `/settings`.
- **Resultado da F2 (pt-BR, 390).** "Seu perfil", radar com "Corpo: 40 de 100, …, Propósito: 60 de 100", foco
  "Corpo" e tipo "Iniciante".
- **Dia 1 (pt-BR, 390).** Hoje com "0 dias", "Beber água" e "Limite de redes sociais" com "0 seguidas". Insight
  com "+0" nos cinco atributos e projeções 116, 199, 162, 111 e 88. Calendário da água com contorno laranja no Dia
  1. Perfil com "0/160 XP", "0", "0 dias", "Iniciante", "Corpo" e o texto da regra da graduação.
- **Concluir na Hoje.** "35/160 XP" na Hoje; no Insight, Confiança "50 → 51" e Força "45 → 46", projeções iguais.
- **Dia 22 (pt-BR, 390).** Atributos "50 → 65", "48 → 97", "49 → 86", "45 → 60" e "50 → 62", com "Dia 66:" 109,
  199, 162, 104 e 88. Semanas 100%, 69% e 100%. Pilares Sono 100%, Alimentação 66%, Garra 100% e quatro "Sem
  quests deste pilar". Perfil com "95/160 XP", XP total 95 igual a `SUM(amount)` e "8 dias".
- **Graduada.** Perfil com "Beber água" e "Formado em 2 de nov."; calendário da água como no T9.
- **Dia 23.** "Semana 4 · em andamento: 0 de 1 feitas, 0%".
- **Dia 67 (pt-BR, 390).** Legenda "Dia 1" e "Final", "O programa terminou. Estes são os atributos finais.", 10
  semanas sem "em andamento", calendário de redes com 66 "não feita" e colunas a partir de "sáb.".
- **En (390).** Insight e Perfil sem português nem chave crua; "Formed on Nov 2", "Starter", "Week 4: done 1, not
  done 0" no calendário.
- **375 × 667 (en e pt-BR).** Rótulos dos radares dentro do SVG de 311 px; grade até 342 px com células de 36 px;
  `scrollWidth` 375; chips em duas linhas (en) e três (pt-BR); `StatTile` sem corte.
- **Virada do dia.** Sessão `f5c` com `--init-script` de relógio deslocado e um programa criado pelo console: às
  00:00:14 o Insight mostrou a célula do Dia 1 como "não feita", a do Dia 2 como "Hoje" e "Week 1 · in progress: 0
  of 2 done, 0%", sem recarregar.

Screenshots em `docs/features/insight-profile/test/e2e/` (descartados pelo `.gitignore`), de
`01-perfil-vazio-en-390.png` a `15-insight-se-ptbr-375-taxas.png`.

## Roteiro manual no iPhone (P8)

Pelo Expo Go, com o programa que já está no aparelho:

1. Abrir a aba Insight. Conferir no radar dos atributos o contorno do Dia 1, o polígono de hoje e a linha
   tracejada dourada da projeção, e a legenda com os três traços (I1).
2. Rolar até o histórico. Conferir as colunas com os dias da semana curtos a partir do dia de início do programa
   (I3) e tocar rápido em vários chips: a grade troca na hora (I5).
3. Rolar até o fim: a legenda do calendário fica acima da barra de abas (I6).
4. Com o VoiceOver ligado, passar pelas linhas de taxa: cada uma é lida uma vez, como "Semana 2: 16 de 23 feitas,
   69%". Passar pelas linhas do calendário ("Semana N: feitas X, não feitas Y") e pelos radares (I4).
5. Abrir o Perfil em pt-BR. Num dia com sequência 0, conferir "0 dias" no Perfil e na Hoje e "0 seguidas" no card
   da quest; com 1, "1 dia" e "1 seguida" (I2). Se houver hábito formado, a data no formato "2 de nov." (I3).
6. Conferir que "Ajustes" fica visível acima da barra de abas (I6).

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador (T17, T14). No iPhone, o I2 e o I3 dependem do Hermes. |
| iPhone SE × padrão | Feito no navegador (T16). No iPhone, o I6. |
| Primeiro uso × programa em andamento | Feito: sem programa, Dia 1, Dia 22, Dia 23 e Dia 67. |
| Com × sem dados de saúde | A F5 não lê saúde. O programa da passada veio do provider simulado, sem efeito nas telas. |
| Navegador × Expo Go | Tudo acima no navegador; o roteiro P8 cobre o aparelho. |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` (PIDs 19319 → 19321 → 19332, o
  último é o `expo start` que escutava a porta).
- No fim, `kill -TERM` nos três PIDs; os três saíram sem precisar de SIGKILL e `lsof -ti tcp:8081` voltou vazio.
- Sessões `f5` e `f5c` do `agent-browser` fechadas com `close`.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `attributeScale` e o mapa de calendários estão em hook, sem teste unitário | Fechada no navegador: T12 (escala em 200 e 80) e E1 (troca de chip sem leitura). Continua sem teste unitário, como o `AGENTS.md` prevê para hooks. |
| Projeção sem semana em vigor (`attributes.ts:28`) | Fora de escopo: caso de relógio atrasado, não reproduzido. |
| Fixtures `life-reset-run-1/2` | Fora de escopo: P1 aberta; a F5 não muda planner nem progressão. |
| Limites do Dia 66 no Insight sem teste | Fechada: dois testes novos (E5). |
| Ressalva do T9 (dia feito depois da graduação) sem teste | Fechada: teste novo (E6) e medição no navegador. |
| T4, T6 no Dia 23, T15, T16 em pt-BR, T19 e T20 sem nenhuma olhada no smoke | Fechadas: todas medidas nesta passada. |
| T10 (graduação pela revisão) | Aberta: opcional e não executada. |
| VoiceOver, Hermes e SVG nativo | Abertas: roteiro P8 (I1 a I6). |

## Estado alterado

Só no banco do navegador das sessões `f5` e `f5c`, descartadas ao fechar. Nenhum dado de saúde real; o ponto de
partida veio do provider simulado. Nenhum arquivo de código do app foi alterado; o único arquivo de código mexido é
`src/engine/__tests__/insight.test.ts`.
