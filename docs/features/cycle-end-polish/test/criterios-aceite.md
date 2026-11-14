# Critérios de Aceite (Checklist)

Feature `cycle-end-polish`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 só dá para verificar no iPhone.
Entre parênteses, o meio da verificação.

Ambiente: `CI=1 pnpm exec expo start --web --port 8081`, sessão `cep` do `agent-browser` com perfil em disco
temporário e o init script do relógio (`hrpgClockOffsetMs` no `localStorage`). Programa criado pelo questionário em
14/11/2026 (sábado, Dia 1), com `water`, `social_media`, `wake_on_time` e `post_meal_walk`; no sábado o quadro tem
`water` e `social_media`. Banco alterado pelo console com o `openDatabase` achado em `__r.getModules()`. Para o
`CycleEnd`, relógio em +66 dias (19/01/2027, Dia 67), uma linha de `weekly_reviews` da semana 10 inserida pelo console
e `phase_shown = 'consolidation'`; os `status` das quests foram trocados pelo console a cada estado.

- [x] ✅ **CEP-C1. Resumo do ciclo com 1 formado e nada em formação** (navegador; pt-BR 390 × 844 e 375 × 667; en
  375 × 667 e 390 × 844)
  Com `water` graduada e as outras três `removed`, o `CycleEnd` mostrou "1 hábito formado. Um hábito leva de 4 a 335
  dias para virar automático, e este chegou lá." e, em inglês, "1 habit formed. A habit takes 4 to 335 days to become
  automatic, and this one got there.". Nenhuma das duas versões fala de "resto" ou "rest". Abaixo vieram o card
  "AINDA EM FORMAÇÃO" / "STILL FORMING" com "Todas as quests do ciclo se formaram ou saíram do plano." e o botão
  "Começar um ciclo novo" / "Start a new cycle". O tile "FORMADOS" mostrou 1.

- [x] ✅ **CEP-C2. Resumo do ciclo com vários formados e nada em formação** (navegador; pt-BR 375 × 667; en 390 × 844)
  Com três quests graduadas e uma removida, o corpo em pt-BR foi "3 hábitos formados. Um hábito leva de 4 a 335 dias
  para virar automático, e estes chegaram lá.", e o tile "FORMADOS" mostrou 3. Em inglês, com duas graduadas e duas
  removidas, o corpo foi "2 habits formed. A habit takes 4 to 335 days to become automatic, and these got there.". O
  número do corpo bate com o tile nos dois casos. A 375 × 667 o corpo ocupa duas linhas e meia, sem corte.

- [x] ✅ **CEP-C3. Zero formados e nada em formação** (navegador; pt-BR e en 375 × 667)
  Com as quatro quests `removed`, o corpo ficou o `body_zero` de antes: "Nenhum hábito se formou ainda, e tudo bem: um
  hábito leva de 4 a 335 dias para virar automático." / "No habit has formed yet, and that's fine: a habit takes 4 to
  335 days to become automatic.". O tile "FORMADOS" mostrou 0 e o botão foi "Começar um ciclo novo". A pergunta CEP-Q2
  (manter o "ainda") continua com a opção adotada.

- [x] ✅ **CEP-C4. Com quest em formação, o corpo é o de antes** (navegador; pt-BR e en 390 × 844)
  Controle. Com `water` graduada e as outras três ativas, o corpo em pt-BR foi "1 hábito formado. O resto ainda está
  em formação, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.", com "SEGUEM PARA O PRÓXIMO CICLO"
  listando as três quests e o botão "Começar o próximo ciclo". Em inglês, com duas graduadas e duas ativas: "2 habits
  formed. The rest are still forming, and that's fine: …" e "GOING ON TO THE NEXT CYCLE" com as duas. Com zero
  graduadas e duas ativas, o corpo foi o `body_zero` ("No habit has formed yet, …") e a lista de quests que seguem
  continuou aparecendo. As três formas antigas não mudaram, palavra por palavra.

- [x] ✅ **CEP-C4b. Quest pausada no fim do ciclo não conta como "em formação"** (navegador; en 390 × 844)
  Com `water` graduada e as outras três `paused`, o corpo foi "1 habit formed. A habit takes 4 to 335 days to become
  automatic, and this one got there." e o card "STILL FORMING" ficou com a frase de vazio. Pausadas e removidas não
  seguem para o ciclo seguinte (`continuingQuests` só leva quests ativas), então o corpo novo é o certo. Com duas
  pausadas, duas removidas e nenhuma graduada, o corpo foi o `body_zero`.

- [x] ✅ **CEP-C5. Aviso da fundação com alguma quest na versão mínima** (navegador; en 390 × 844, pt-BR 375 × 667)
  Controle. No Dia 1 de um programa novo, com `water` e `social_media` nas semanas da mínima, o aviso mostrou "In each
  quest's first 3 weeks, the goal is the minimal version, when there is one. Doing just that counts." e, em pt-BR,
  "Nas 3 primeiras semanas de cada quest, a meta é a versão mínima, quando ela existe. Fazer só ela já conta.". Com só
  `water` na mínima e pulada pelo detalhe da quest (motivo "Sem tempo"), o corpo continuou esse, com "Puladas (1)"
  (CEP-D3: quest pulada conta).

- [x] ✅ **CEP-C6. Aviso da fundação sem nenhuma quest na versão mínima** (navegador; en e pt-BR, 390 × 844 e
  375 × 667)
  Com o `start_date` das quatro quests recuado para 17/10/2026 (28 dias antes do Dia 1), o aviso mostrou "None of
  today's quests is in its first 3 weeks on the minimal version. With low energy at check-in, doing just the minimal
  version, when there is one, still counts." e, em pt-BR, "Nenhuma quest de hoje está nas 3 primeiras semanas com a
  versão mínima. Com energia baixa no check-in, fazer só a mínima, quando ela existe, ainda conta.". O rótulo "FASE 1 ·
  FUNDAÇÃO · DIAS 1 A 21", o título "Proteger o streak vale mais que bater a meta." e a miniatura ficaram iguais. Os
  cards pediram a meta cheia ("0 of 2 L", "Goal: up to 240 min"), sem o rótulo de versão mínima. A 375 × 667, nos dois
  idiomas, o corpo ocupa cinco linhas num bloco de 245 × 90 px com `scrollHeight` igual ao `clientHeight`: nada
  cortado.

- [x] ✅ **CEP-C7. Quadro vazio num dia da fundação fica com o corpo de antes** (navegador; pt-BR 375 × 667)
  Com as quatro quests pausadas desde 13/11/2026, a Hoje do Dia 1 mostrou "Nenhuma quest neste dia." e o aviso com o
  corpo genérico ("Nas 3 primeiras semanas de cada quest, …"). É a opção adotada na CEP-Q1.

- [x] ✅ **CEP-C8 / CEP-T9. O aviso aparece e some nas mesmas condições de antes** (navegador; en 390 × 844)
  No estado do CEP-C6, "Next day" levou ao Dia 2 ("Tomorrow · Sun, Nov 15") sem o aviso. Com o relógio no Dia 2, a Hoje
  mostrou o aviso com o corpo novo; "Previous day" levou ao Dia 1 ("Yesterday · Sat, Nov 14") sem o aviso. Com o
  relógio no Dia 21 (04/12/2026), depois da revisão da semana 2, o aviso apareceu (último dia da fundação). No Dia 22
  (05/12/2026), com a revisão da semana 3 adiada por "Not now", o aviso sumiu e a tela da fase "Building" abriu.

- [x] ✅ **CEP-T7. Quest na mínima concluída mantém o corpo** (navegador; en 390 × 844)
  Com o `start_date` de todas recuado menos o de `water`, o aviso mostrou o corpo da versão mínima. Um toque em
  "+250 ml" concluiu `water` (0,25 L, a mínima), que passou para "Done (1)", e o corpo continuou "In each quest's
  first 3 weeks, …". Depois de recarregar a página, o mesmo corpo. O teste unitário "continua falando da mínima depois
  que a quest na mínima foi concluída" cobre a mesma regra.

- [x] ✅ **CEP-T8. Dia difícil sem quest na mínima** (navegador; en 390 × 844)
  No estado do CEP-C6, o check-in com "Low energy" mostrou os dois avisos em sequência: "Today the minimum counts" /
  "Quests with a minimal version ask only for it, and doing it counts for the streak. After a quest's first 3 weeks,
  it is worth half the XP." e, abaixo, a fundação com o corpo novo ("None of today's quests … With low energy at
  check-in, doing just the minimal version, when there is one, still counts."). Os cards passaram a pedir a mínima com
  "Half the XP". Os textos não se contradizem: o da fundação diz que, com energia baixa, a mínima conta, e é isso que
  o dia difícil faz.

- [x] ✅ **CEP-C9. `rescueQuests` e `RescueInput` saíram do motor sem perder caso** (unitário e busca)
  `grep -rn "rescueQuests\|RescueInput" src app` não acha nada. Os blocos medidos: "resgate (R116)" com 6 casos (5
  remapeados para `rescueStartsOn` e 1 criado nesta etapa), "entrada inválida (R131)" com 7, "resgate no quadro
  (R209)" com 9 (inclui "quest pausada não entra no resgate") e "o ciclo novo recomeça o resgate" com 3. Nenhum teste
  foi desativado.

- [x] ✅ **CEP-C11. Resgate na virada de semana sem revisão** (unitário)
  Caso novo em `progression.test.ts`: com só o dia 0 da semana 1 feito, as faltas de 12/11 (fim da semana 1) e 16/11
  (começo da semana 2, que repete os dias da semana 1 por falta de revisão) disparam o resgate em 19/11
  (`dateIn(2, 3)`). Se a semana 2 não repetisse os dias, as duas últimas ocorrências seriam 09/11 (feita) e 12/11, e o
  caso daria `false`; ele prova a virada.

- [x] ✅ **CEP-C10. Gates e paridade de i18n** (Vitest, tsc, Biome)
  `pnpm test`: 83 arquivos, 1901 testes, todos passando. `pnpm exec vitest run src/i18n`: 66 passando, com as 3 chaves
  novas (`today.foundation.bodyNoMinimal`, `milestones.cycleEnd.bodyNoneForming_one/_other`) nos dois idiomas.
  `pnpm typecheck` exit 0; `pnpm check` com 466 arquivos e nenhuma correção.

- [ ] 🔒 **CEP-P1. Dia 1 real do ciclo 2 no iPhone** (manual, roteiro no `report.md`)
  No Dia 1 de verdade do ciclo seguinte (por volta de janeiro de 2027), a Hoje no Expo Go deve mostrar o aviso da
  fundação com o corpo novo, já que as quests que seguiram passaram das semanas da mínima. O VoiceOver tem de ler o
  corpo inteiro, e a fonte nativa não pode cortar o texto. O navegador provou o texto e o layout a 375 e 390; relógio
  real, fonte nativa e VoiceOver ficam para o aparelho. A conferência está no item NC-P2 do `docs/PENDING.md`.
