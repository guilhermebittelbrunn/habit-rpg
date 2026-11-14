# Relatório de teste: cycle-end-polish

Rodada autônoma do `/cycle`. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida). Nenhum commit, nenhuma
branch criada.

Resultado: nenhuma falha. Os fluxos CEP-T1 a CEP-T9 passaram no navegador, em pt-BR e en, a 390 × 844 e 375 × 667.
14 critérios ✅, 0 ❌, 1 🔒 (CEP-P1). Os critérios estão em `test/criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 83 arquivos, 1900 passaram |
| `pnpm test` (depois do teste novo) | 83 arquivos, 1901 passaram |
| `pnpm typecheck` | exit 0 |
| `pnpm check` | 466 arquivos, nenhuma correção |
| `pnpm exec vitest run src/engine/__tests__/progression.test.ts -t "resgate .R116."` | 5 passaram antes, 6 depois |
| `pnpm exec vitest run src/engine/__tests__/progression.test.ts -t "R131"` | 7 passaram |
| `pnpm exec vitest run src/engine/__tests__/dayBoard.test.ts -t "R209"` | 9 passaram |
| `pnpm exec vitest run src/engine/__tests__/nextCycle.test.ts -t "recomeça o resgate"` | 3 passaram |
| `pnpm exec vitest run src/i18n` | 66 passaram |
| `grep -rn "rescueQuests\|RescueInput" src app \| wc -l` | 0 |

O `-t "resgate (R116)"` do handoff, com os parênteses, não casa com nada (127 pulados), porque o Vitest lê o filtro
como expressão regular. Com `resgate .R116.` o bloco roda.

Teste criado: `src/engine/__tests__/progression.test.ts`, bloco "resgate (R116)", caso "sem revisão, uma falta no fim
da semana 1 e outra no começo da semana 2 disparam o resgate". Só o dia 0 da semana 1 feito; em `dateIn(2, 3)`
(19/11) as duas faltas são 12/11 e 16/11, e a anterior (09/11) foi feita, então `rescueStartsOn` dá `true`. Sem a
repetição dos dias da semana 1 na semana 2, as duas últimas ocorrências seriam 09/11 e 12/11 e o caso falharia.

## Verificar no `/test` (lista do `review.md`)

| # | Item | Veredito | Medido |
|---|------|----------|--------|
| 1 | Suíte: 83 arquivos, 1900 testes; blocos 5, 7, 9, 3; `src/i18n` 66; `foundationNotice` 6; `milestoneText` 5 | Confirmado | Mesmos números antes do caso novo; depois, 1901 e o bloco R116 com 6 |
| 2 | CEP-T1 a T3, `CycleEnd` sem quest em formação | Confirmado | T1 "1 hábito formado. Um hábito leva de 4 a 335 dias para virar automático, e este chegou lá." (e en); T2 com 3 (pt-BR) e 2 (en); T3 `body_zero`; botão "Começar um ciclo novo" / "Start a new cycle" |
| 3 | CEP-T4, controle com quest em formação | Confirmado | "1 hábito formado. O resto ainda está em formação, e tudo bem: …" e "2 habits formed. The rest are still forming, …", com a lista "SEGUEM PARA O PRÓXIMO CICLO" |
| 4 | CEP-T5 e T6, aviso da fundação | Confirmado | T5 com o corpo antigo; T6, com `start_date` 28 dias antes do Dia 1, "None of today's quests is in its first 3 weeks on the minimal version. …" e "Nenhuma quest de hoje está nas 3 primeiras semanas …"; título e rótulo iguais; cards sem rótulo de versão mínima |
| 5 | CEP-T7, quest na mínima concluída | Confirmado | Depois de "+250 ml" em `water`, "Done (1)" e o mesmo corpo da mínima, também depois de recarregar |
| 6 | CEP-T8, dia difícil | Confirmado | "Today the minimum counts" e a fundação com o corpo novo, um embaixo do outro; cards com "Half the XP" |
| 7 | CEP-T9, outro dia e fora da fundação | Confirmado | Some em amanhã e em ontem; aparece no Dia 21; some no Dia 22 |
| 8 | Corpo novo a 375 × 667 nos dois idiomas | Confirmado | Bloco de 245 × 90 px, cinco linhas, `scrollHeight` igual a `clientHeight`, nos dois idiomas |

## Evidências

Os prints ficam em `test/e2e/`, que o `.gitignore` descarta. O que cada um mostrou:

| Print | Estado | O que se viu |
|-------|--------|--------------|
| `01-t5-en-390.png` | T5, en | Aviso com "In each quest's first 3 weeks, the goal is the minimal version, …"; cards "Minimal version: 0 of 0.25 L" e "Minimal version: Stay within today's limit" |
| `02-t7-en-390.png` | T7, en | `water` em "Done (1)", `social_media` com "Goal: up to 240 min", aviso com o corpo da mínima |
| `03-t6-en-390.png`, `04-t6-en-375.png` | T6, en | Corpo novo; cards "0 of 2 L" e "Goal: up to 240 min"; a 375 o aviso ocupa cinco linhas de corpo sem corte |
| `05-t8-en-390.png` | T8, en | Aviso "Today the minimum counts" com "Back to the normal plan", depois a fundação com o corpo novo |
| `06-t6-pt-390.png`, `07-t6-pt-375.png` | T6, pt-BR | "Nenhuma quest de hoje está nas 3 primeiras semanas com a versão mínima. …"; a 375 cabe inteiro no card dourado |
| `08-t5-pt-375.png` | T5, pt-BR | "Nas 3 primeiras semanas de cada quest, …"; card "Versão mínima: 0 de 0,25 L" |
| `09-t4-pt-390.png` | T4, pt-BR | Corpo com "O resto ainda está em formação"; três quests em "SEGUEM PARA O PRÓXIMO CICLO" |
| `10-t1-pt-390.png`, `11-t1-pt-375.png` | T1, pt-BR | Corpo novo com "este chegou lá"; FORMADOS 1; card "AINDA EM FORMAÇÃO" vazio |
| `12-t2-pt-375.png` | T2, pt-BR | "3 hábitos formados. … e estes chegaram lá."; FORMADOS 3; texto em duas linhas e meia sob o título |
| `13-t3-pt-375.png`, `14-t3-en-375.png` | T3 | `body_zero` nos dois idiomas; FORMADOS 0 |
| `15-t1-en-375.png`, `16-t1-en-390.png` | T1, en | "1 habit formed. … and this one got there." |
| `17-t2-en-390.png` | T2, en | "2 habits formed. … and these got there." |
| `18-t4-en-390.png` | T4, en | "2 habits formed. The rest are still forming, …"; duas quests em "GOING ON TO THE NEXT CYCLE" |

Estados sem print, lidos pelo texto da página: quadro vazio (CEP-C7), quest pulada na mínima (CEP-C5), quest pausada
no fim do ciclo (CEP-C4b), zero formados com quest em formação (CEP-C4), e as quatro telas do CEP-T9.

Contra o protótipo: o layout das duas telas não mudou, só o texto do corpo. Os artboards `FirstDay.dc.html` e
`CycleEnd.dc.html` não têm as variantes novas (o plano registra isso) e não os abri nesta passada. Nenhuma diferença de
layout, hierarquia ou estado apareceu nos prints em relação ao que a `milestones-next-cycle` já tinha conferido.

## Roteiro manual no iPhone (CEP-P1, 🔒)

Faz parte do item NC-P2 do `docs/PENDING.md` ("Conferir no iPhone o começo do ciclo seguinte com o relógio real").

1. Chegar ao fim do ciclo atual com pelo menos uma quest ainda ativa e fazer a revisão da semana 10.
2. No `CycleEnd`, conferir que o corpo fala do "resto ainda em formação" e tocar "Começar o próximo ciclo"; assinar o
   contrato.
3. No Dia 1 do ciclo novo, com o relógio real, abrir a Hoje no Expo Go.
4. Conferir que o aviso dourado da fundação mostra "Nenhuma quest de hoje está nas 3 primeiras semanas com a versão
   mínima. Com energia baixa no check-in, fazer só a mínima, quando ela existe, ainda conta." e que nenhum card mostra
   "Versão mínima".
5. Ligar o VoiceOver e passar pelo aviso: ele tem de ler o corpo inteiro. Conferir que a fonte nativa não corta o
   texto no iPhone SE, se houver um à mão.
6. Trocar o idioma para English nos ajustes e repetir o passo 4 com o texto em inglês.

Opcional, se o ciclo terminar sem quest ativa: no passo 2, o corpo tem de ser "N hábitos formados. Um hábito leva de 4
a 335 dias para virar automático, e estes chegaram lá." (ou a forma singular), e o VoiceOver tem de lê-lo inteiro.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Todos os estados novos nos dois idiomas (C1, C2, C3, C5, C6); controles T4 nos dois |
| iPhone SE × padrão | Corpo novo do aviso a 375 e 390 nos dois idiomas; `CycleEnd` T1 a 375 e 390 |
| Primeiro uso × programa em andamento | Dia 1 de programa novo (T5) e programa com quests "antigas" por `start_date` recuado (T6); Dia 2, 21, 22 e 67 pelo relógio |
| Com × sem dados de saúde | Não se aplica: a fatia não lê saúde |
| Navegador × Expo Go | Só navegador; o que depende do aparelho está no roteiro acima |

## Ambiente

- A 8081 estava livre no início (`lsof -nP -iTCP:8081 -sTCP:LISTEN` vazio). Subi `CI=1 pnpm exec expo start --web
  --port 8081` a partir de `/Users/guilhermebittelbrunn/conductor/workspaces/habit-rpg/columbia-v1` (PIDs 88123, o
  `pnpm`, e 88127, o `node` do Expo). No fim, `kill 88127 88123`; `ps` não achou nenhum dos dois e o `lsof` saiu
  vazio. Nenhum `pkill` nem `killall`.
- Sessão `cep` do `agent-browser` fechada (`session list`: "No active sessions"). Perfil, init script e scripts de
  apoio ficaram em `/tmp/cep-qa`, apagado no fim.
- Banco alterado pelo console com o `openDatabase` (módulo achado pelo `verboseName` em `__r.getModules()`); rotas
  trocadas pelo `router` de `expo-router/build/imperative-api.js`. Troca de dia por `localStorage` e `reload`; nenhum
  `Invalid VFS state` apareceu.
- Um tropeço do ambiente, sem relação com a fatia: `find role tab click --name "Profile"` acertou um elemento de uma
  tela escondida da pilha e levou ao Insight. A navegação pelo `router` resolveu.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| Falta da semana 1 seguida de falta da semana 2 sem revisão, no `rescueStartsOn` (herdada do `review.md`, `progression.test.ts:1129`) | Fechada: caso novo no bloco "resgate (R116)" |
| Quest pausada no resgate prova o quadro, não a função (herdada) | Fechada, como no review: é a regra em uso e `rescueStartsOn` não filtra status por decisão (CEP-D7) |
| Telas `CycleEnd` e aviso da fundação (herdada) | Fechada no navegador (CEP-T1 a T9) |
| Fixtures `life-reset-run-1/2` | Fora de escopo: não existem no repo e a fatia não muda plano, XP nem progressão |
| Relógio real, fonte nativa e VoiceOver | Aberta, 🔒: roteiro acima (CEP-P1) |

## Estado alterado

Só o banco OPFS do perfil temporário do navegador, apagado com `/tmp/cep-qa`. No repositório: o caso novo em
`src/engine/__tests__/progression.test.ts` e os arquivos desta pasta `test/`. Nenhum dado de saúde real.
