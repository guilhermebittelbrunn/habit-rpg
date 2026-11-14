# Relatório de teste: milestones-next-cycle

Rodada autônoma do `/cycle`. Branch `guilhermebittelbrunn/6h0o1` (não protegida). Nada foi commitado nem preparado
no índice; os seis renames de spec que já estavam no índice continuam lá, intactos.

Resultado: nenhuma falha. Todos os fluxos NC-T1 a NC-T14 passaram no navegador; quatro itens ficam 🔒 para o iPhone.
Critérios item a item em [`criterios-aceite.md`](criterios-aceite.md).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 79 arquivos, 1868 testes, todos passando |
| `pnpm exec vitest run src/engine/__tests__/nextCycle.test.ts` | 35 passando (32 do `/develop` + 3 novos) |
| `pnpm test` (no fim) | 79 arquivos, 1871 testes, todos passando |
| `pnpm typecheck` | sem erro (saída 0) |
| `pnpm check` | 458 arquivos, nenhum erro; 1 info já existente em `src/engine/questionnaire/upgrade.ts` |

Testes criados, em `src/engine/__tests__/nextCycle.test.ts`, no `describe` "o ciclo novo recomeça o resgate e as
fases":

- "as faltas do fim do ciclo anterior não põem a quest que segue em resgate no Dia 1";
- "duas faltas seguidas no ciclo novo põem a quest que segue em resgate";
- "o Dia 1 do ciclo novo não abre tela de fase e a construção abre no Dia 22".

Cobrem duas afirmações que o handoff conferiu só por leitura: o resgate conta ocorrências apenas a partir do Dia 1 do
programa novo, e o ciclo novo recomeça as fases. Nenhum teste foi desativado nem afrouxado.

Os casos de referência `life-reset-run-1/2` não existem no repo (o plano e o `/test` da `milestones-phases` registram
o mesmo). A fatia não muda plano nem XP de programa em andamento.

## Verificar no `/test` (lista do `review.md`)

| # | Item | Veredito | Valor medido |
|---|------|----------|--------------|
| 1 | NC-T2 e NC-T6: toque, gravação, `/contract`, toque duplo | Confirmado | `programs` de 1 para 2 com `dblclick`; programa 2 com `profile_id` 1, 2027-01-18 a 2027-03-24, contrato e compromisso nulos; quests com `start_date` 2026-11-13 e `origin = 'plan'`; semana 1 com `rampSteps` 0; contrato "by March 24, 2027" |
| 2 | NC-T3 e NC-T11: Dia 1 com meta atingida; rampa depois de revisar | Confirmado | Hoje com "0 of 2.5 L" e sem selo de versão mínima nem tela de fase; revisão da semana 1 levou `reading` a `rampSteps` 1 (meta 15 por arredondamento), e a da semana 2 mostrou "15 pages → 16 pages" |
| 3 | NC-T5: radar, nível, XP, formado no Perfil | Confirmado | Radar do Dia 1 novo igual ao final anterior (116, 62, 49, 115, 65); "Level 5 · 1,300 XP" antes e depois; "Social media limit · Formed on Jan 11" no Perfil do ciclo novo |
| 4 | NC-T12: falha com reversão no OPFS | Confirmado | Com `nc_fail` em `plan_weeks`: "Não foi possível salvar. Tente de novo." / "Couldn't save. Try again." e contagens inalteradas (1, 4, 2); sem o trigger, o toque seguinte criou o ciclo |
| 5 | NC-T4, NC-T10, NC-T13, NC-T14 | Confirmado | Dias da semana iguais; `/cycle-end` no Dia 1 novo volta à Hoje; backup com "2 cycles" volta igual; no SE em inglês tudo cabe numa linha e a tela rola até "Back to Today" |

Os itens que o review conferiu só por leitura também foram medidos: NC-T1 (rótulos e botões), NC-T7 (`/welcome` sem
programa novo), NC-T8 (só o questionário quando nada segue) e NC-T9 (revisão pendente pela URL volta à Hoje, que abre
a revisão).

## Evidências

Screenshots em `test/e2e/` (descartados pelo `.gitignore`). O que eles mostram está descrito abaixo e nos critérios.

- `01-t9-review-pending-en-390.png`: `/cycle-end` recarregado no Dia 67 caiu em "Week 10 closed / Review time".
- `02-t1-cycle-end-en-390.png`: `CycleEnd` com "GOING ON TO THE NEXT CYCLE", três quests e o botão dourado.
- `03`/`04-t14-cycle-end-en-375-*.png` e `05-t14-cycle-end-ptbr-375-bottom.png`: SE em inglês e pt-BR; a parte de baixo
  mostra o botão dourado, a nota de 4 linhas, "Retake the questionnaire first" e "Back to Today".
- `06-t12-db-write-failed-ptbr-375.png`: mensagem de erro em vermelho abaixo do botão.
- `07-t2-contract-en-390.png`: contrato com a data de 24/03/2027.
- `08-t3-today-day1-en-390.png`: Hoje no Dia 1 do ciclo 2 (a folha do check-in cobre parte dos cards; o texto foi lido
  do DOM).
- `09-t5-insight-day1-en-390.png` e `10-t5-profile-day1-en-390.png`: radar e Perfil no Dia 1 do ciclo 2.
- `11-t11-review-week2-result-en-390.png`: "Now: 15 pages · Next week: 16 pages".
- `12`/`13`/`14-t8-no-carry-*.png`: `CycleEnd` sem quest em formação, en e pt-BR.

## Observações (nenhuma é falha desta fatia)

| # | Observação | Sugestão |
|---|------------|----------|
| O1 | A streak de cada quest e a geral recomeçam no ciclo novo: no Dia 1, `water` mostrou "0 in a row", embora tenha sido feita em todos os 66 dias do ciclo anterior, até a véspera. O PRODUCT-SPEC § Ciclo seguinte não cita streak nem como coisa que zera nem como coisa que continua, e o plano não trata do assunto | Pergunta nova para o usuário: a streak da quest que segue continua? Recomendação: continuar a streak da quest (KB-6 conta a sequência da quest, e a quest não é nova); abrir fatia se ele concordar |
| O2 | O corpo do `CycleEnd` diz "The rest are still forming, and that's fine" mesmo quando nenhuma quest segue ("3 habits formed" e lista vazia). O texto é da `milestones-phases` | Variante do `cycleBody` para zero em formação, numa fatia de polimento |
| O3 | No Dia 1 do ciclo novo, a dica da fase diz "In each quest's first 3 weeks, the goal is the minimal version". É verdade por quest, mas as quests que seguiram já passaram das 3 semanas e pedem a meta cheia | Ajuste de texto quando todas as quests do dia já passaram da versão mínima; polimento |
| O4 | Diferenças em relação ao artboard `CycleEnd.dc.html`: a nota fica entre o botão dourado e "Refazer o questionário antes" (o artboard não tem nota); o rótulo e o botão não têm o número do ciclo (decisão MP-D8 e fora de escopo do plano); as quests aparecem uma por linha, e não numa linha só | Nenhuma ação; as duas primeiras são decisões do plano |
| O5 | A revisão da semana 1 aprova um passo da rampa, mas a meta de leitura não muda (15,625 arredondado para 15). Na prática, a primeira subida visível vem na semana 2. É o efeito da faixa recontada a partir da meta atingida (NC-R3, provisória) | Levar à NC-Q3 como exemplo concreto |
| O6 | A Hoje de um programa terminado continua dizendo "To keep going, retake the questionnaire and start a new cycle" e oferece "Start a new cycle" pelo questionário, enquanto o resumo oferece o próximo ciclo | Já registrado na NC-Q9 |

## Roteiro manual no iPhone

Pendência NC-P2, já em `docs/PENDING.md`. Antes do passo 4, exporte um backup (NC-P1).

1. Na primeira abertura depois do seu Dia 66, faça a revisão da semana 10 quando a Hoje pedir.
2. No resumo do ciclo, confira o card "Seguem para o próximo ciclo" com as metas da semana 10.
3. Com o VoiceOver ligado, foque "Refazer o questionário antes" e confirme que ele lê a dica "Monta um plano novo pelo
   questionário; as quests acima não seguem."
4. Toque "Começar o próximo ciclo" uma vez. Confirme que abre o contrato com o Dia 66 = hoje + 65 dias.
5. Assine o contrato. Na Hoje, confirme "Dia 1 / 66" e as quests com a meta atingida, sem "Versão mínima".
6. No Insight, confirme que o "Dia 1" de cada atributo é igual ao valor final do ciclo anterior; no Perfil, que nível,
   XP e os formados do ciclo anterior continuam.
7. Nos dias seguintes, confirme que as quests que seguiram não mandam lembrete diário e só avisam depois de duas faltas
   seguidas.

## Cross-check

| Eixo | Coberto |
|------|---------|
| pt-BR × en | `CycleEnd` com e sem quest em formação nos dois idiomas; erro de gravação nos dois; Hoje, Insight e Perfil do Dia 1 só em en (textos já existentes) |
| iPhone SE × padrão | `CycleEnd` com quests a 390 (en) e 375 (en e pt-BR); sem quests a 375 (en e pt-BR) e 390 (pt-BR) |
| Primeiro uso × programa em andamento | Primeiro ciclo criado pelo questionário; o ciclo 2 nasce do botão; o programa anterior ficou como estava (`phase_shown = 'after'`, contrato e quests sem mudança) |
| Com × sem dados de saúde | Não se aplica: a fatia não lê saúde. A revisão usou o provider simulado ("Measured sleep was under 7 h this week") |
| Navegador × Expo Go | Só navegador; o que depende do aparelho está no roteiro acima |

## Ambiente

- A 8081 estava livre no início. Subi `CI=1 pnpm exec expo start --web --port 8081` (PIDs 8558, 8562 e 8563) e matei os
  três pelo PID no fim. `ps` não achou nenhum, e `lsof -nP -iTCP:8081 -sTCP:LISTEN` saiu vazio. Nenhum `pkill` nem
  `killall`.
- Sessão `nc` do `agent-browser` fechada (`session list`: "No active sessions"). Perfil, init script e scripts de
  medição em `/tmp/nc-qa`, apagados no fim. A raiz do repo tem os mesmos arquivos do início.
- Banco alterado pelo console com o `openDatabase` achado pelo `verboseName` em `__r.getModules()`; rotas trocadas
  pelo `router` do expo-router achado do mesmo jeito; backup do navegador lido e preparado pelo `MemoryBackupFiles`
  (`listShared` e `stage`).
- Dois tropeços do ambiente, sem relação com a fatia. Navegar com `location.assign` mostrou "Couldn't open the app data"
  e "Try again" não resolveu; o `reload` resolveu, como no `/test` da `milestones-phases` (`Invalid VFS state` do OPFS).
  E o clique do `agent-browser` num botão fora da área visível não chega ao botão; rolar até ele antes resolve.
- O comando `download` do `agent-browser` ficou esperando um arquivo que a versão web não baixa (o backup fica em
  memória); matei o processo do cliente pelo PID. Ele deixou quatro exportações em memória, o que não afeta o teste.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| Dois `createNextCycle` em paralelo na mesma conexão (herdada) | Fora de escopo, como no review. O toque duplo no navegador gravou um programa só |
| `useStartNextCycle` e `useCycleEnd` (`review_pending`) sem teste unitário (herdada) | Fechada no navegador (NC-T2, NC-T6, NC-T9). Continuam sem teste unitário, como todo hook na v1 |
| Fixtures `life-reset-run-1/2` (herdada) | Fora de escopo: não existem e a fatia não muda plano nem XP de programa em andamento |
| Reversão da transação só provada no adapter em memória (herdada) | Fechada no OPFS (NC-T12). No SQLite nativo, 🔒 |
| Resgate e fase no ciclo novo, conferidos só por leitura no handoff | Fechada: três testes novos |
| Guarda do `useStartNextCycle` para programa ainda não terminado (aba atrasada, desvio 3 do handoff) | Aberta: não reproduzi duas abas. O caminho de `created: false` no repositório está no teste unitário |
| Lembretes, VoiceOver, relógio real | Aberta, 🔒: roteiro acima (NC-P2) |

## Estado alterado

Banco do navegador da sessão `nc`, apagado com o perfil: um programa do questionário (13/11/2026) e o ciclo 2 criado
pelo botão (18/01/2027), 82 conclusões, 1.200 XP fictícios e uma semana 10 inseridos pelo console, conclusões de 100%
das semanas 1 e 2 do ciclo 2 inseridas pelo console, as revisões das semanas 10, 1 e 2 feitas pela tela, um rascunho
de questionário criado pelo "Refazer o questionário antes", quatro exportações e uma importação de backup, e as quests
do ciclo 2 graduadas pelo console para o NC-T8. Nenhum dado de saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito. É o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`.
