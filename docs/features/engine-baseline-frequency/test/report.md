# Relatório de testes: engine-baseline-frequency

Rodada autônoma do `/cycle` (2026-11-11). Branch `guilhermebittelbrunn/iphone-app-setup`, não protegida. Nenhum
commit, nenhuma branch, índice intocado.

Resultado: 11 ✅, 0 ❌, 3 🔒. Detalhe em `criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes / no fim) | 63 arquivos; 1.399 / 1.402 testes, todos passando |
| `pnpm exec vitest run src/engine/__tests__/weeklyReview.test.ts` | 62 testes passando |
| `pnpm typecheck` / `pnpm check` | limpos |

Teste novo, no working tree: `weeklyReview.test.ts`, "passo da rampa que o arredondamento deixa na mesma meta não
mostra meta nova". `balanced_meal` na semana 5, meta 1, `rampSteps: 1`, 100%: próxima semana com meta 1 e 7×,
`goalRaised: false`, `newDay: null`. Mutação: `goalRaisedOf` olhando só `rampSteps` faz o teste falhar; `cards.ts`
restaurado e conferido com `cmp`.

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| Suíte inteira depois da correção do `goalRaised` | Confirmado |
| BF-T4: com B2 "1 dia" e o `typical`, força em 2×, não 3× | Confirmado: "2 vezes por semana: sexta-feira, segunda-feira" |
| BF-T2: 4× e 4 dias, a fileira começa hoje, 7 células em 375 | Confirmado: células de x 33 a 327, `scrollWidth` 375 |
| Célula cheia lê como "planejado" e não "feito" | Aberto, julgamento de design: célula laranja sólida, igual em todas as fileiras do plano |
| BF-T5: fileira com "Em qualquer dia da semana" | Confirmado, sem contradição; numa quest de 7× a nota repete a fileira |
| BF-T6 a T8: "Um dia a mais", "Meta nova" em verde; nada quando mantém | Confirmado nas semanas 1 e 4; recuo, pausa e troca não percorridos no navegador (cobertos no motor) |
| BF-T9: backup da versão 1 com `B2: "beginner"` | Confirmado |
| BF-T10: iniciais e `aria-label` em en | Confirmado |

## Evidências

- `01-ifthen-en-390.png`: plano se–então em en, fileiras "W T F S S M T", a primeira célula na quarta (hoje).
- `02-ifthen-strength-4x-ptbr-375.png`: "Treino de força (academia)" em 4× com sábado, domingo, terça e quinta.
- `03-ifthen-flexible-ptbr-390.png`: S5 "caos", a nota "Em qualquer dia da semana" sob cada fileira.
- `04-review-one-more-day-en-390.png`: "One more day: Sunday" em verde no card de Push-ups.
- `05-review-week4-day-and-goal-ptbr-390.png`: "Um dia a mais (domingo) e meta nova", "Próxima semana: 12 repetições
  · 3× por semana".

## Achado fora do escopo (pré-existente, R169)

Na revisão da semana 4 do mesmo backup, o card da água mostra "Já está na meta." com "Agora: 2 L" e "Próxima semana:
2 L", enquanto o alvo da quest é 2,5 L. O passo da rampa avançou (`rampSteps` 0 → 1), mas o arredondamento manteve
2 L, e o `advanceHold` compara as metas e devolve `at_target`. O `goalRaised` saiu certo (sem "Meta nova"). O
`review.md` já citava o caso; fica para decidir se o texto deve ser outro quando o passo arredonda para a mesma meta.

## Roteiro manual no iPhone

1. Tamanho de texto do iOS acima do padrão: as 7 células e as iniciais da fileira cabem no `if-then`. (I1)
2. VoiceOver na fileira: lida como um item, "Treino de força, 4 vezes por semana: …". (I2)
3. Depois da F9, com Apple Health real e treinos registrados, o plano parte dos treinos medidos e não do B2. (I3)

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | en no `if-then` e na revisão da semana 1; pt-BR no refazer e na revisão da semana 4 |
| iPhone SE × padrão | 375 e 390 |
| Primeiro uso × programa em andamento | Questionário e dois backups (semana 1 e semana 4) |
| Com × sem dados de saúde | Simulado `typical`; o real fica no I3 |
| Navegador × Expo Go | Só navegador |

## Ambiente

Mesmo da `onboarding-language-toggle`. BF-T2 a T5 com o relógio em 2026-11-20, editando o rascunho e recarregando o
`if-then`. BF-T6 a T9 com backups montados no console (`port.stage`) e importados pelos Ajustes, com o relógio em
2026-11-11.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `goalRaised` falso quando o passo não muda a meta arredondada | Fechada (teste novo, com mutação) |
| `currentTrainingDays` com Apple Health e `workoutsPerWeek: 0` | Aberta, depende da decisão 3 do review |
| Fixtures `life-reset-run-1/2` | Fora de escopo |
| `WeekOneDays` e "o que subiu" sem teste unitário | Fora de escopo; percorridos |

## Estado alterado

Banco do navegador descartável. Backups com valores fictícios. Nenhum dado de saúde real.
