# Critérios de Aceite (Checklist)

Feature `milestones-next-cycle` (fatia 2c da spec `milestones`). Status por item: ✅ verificado e correto,
❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o meio da verificação.

Ambiente: `CI=1 pnpm exec expo start --web --port 8081`, sessão `nc` do `agent-browser` com perfil em disco
temporário e relógio deslocado por init script (`hrpgClockOffsetMs` no `localStorage`, meio-dia do dia escolhido).
Programa criado pelo questionário em 13/11/2026 (sexta-feira), com `water`, `social_media`, `wake_on_time` e
`reading`, contrato de 7 dias. Para chegar ao Dia 67 (18/01/2027, segunda-feira), o console inseriu uma semana 10
(`water` 2,5 L, `social_media` 150 min, `wake_on_time` 06:46 em 6 dias, `reading` 15 páginas nos dias 0, 1, 2, 4 e 5),
graduou `social_media` em 11/01/2027, marcou `phase_shown = 'consolidation'`, somou 82 conclusões fictícias e
1.200 XP fictícios. A revisão da semana 10 foi feita pela tela.

- [x] ✅ **NC-T1. Resumo do ciclo com quests que seguem** (navegador, en 390 × 844, en e pt-BR 375 × 667)
  Depois da revisão da semana 10, o `CycleEnd` abriu sozinho com "GOING ON TO THE NEXT CYCLE" e as três quests em
  formação com a meta da semana 10: "Drink water · 2.5 L · 7× per week", "Wake up on time · at 06:46 · 6× per week" e
  "Read · 15 pages · 5× per week". A graduada (`social_media`) não aparece. Abaixo vêm o botão dourado "Start the next
  cycle", a nota `nextNote` ("…the day count, the phase, the contract and the commitment start over."), "Retake the
  questionnaire first" e "Back to Today". Em pt-BR: "SEGUEM PARA O PRÓXIMO CICLO", "Começar o próximo ciclo", a nota
  em português e "Refazer o questionário antes".

- [x] ✅ **NC-T2. Começar o próximo ciclo grava o ciclo e passa pelo contrato** (navegador e banco)
  O toque levou ao `/contract` com "I will complete at least 70% of my plan by March 24, 2027", ou seja, Dia 66 =
  18/01/2027 + 65. No banco: programa 2 com `profile_id` 1 (o mesmo), `start_date` 2027-01-18, `end_date` 2027-03-24,
  `dose_level` 2, e `streak_contract`, `commitment_signed_at` e `phase_shown` nulos até assinar. As três quests
  entraram com `start_date` 2026-11-13 (o antigo), `status = 'active'`, `status_since` nulo, `origin = 'plan'`, âncora
  do ciclo anterior e `goal.start` igual à meta atingida (`water` 2 → 2,5; `reading` 5 → 15; `wake_on_time` 406). A
  semana 1 tem `rampSteps` 0 em todos os itens. Assinar o contrato de 14 dias levou a `/reminders`, e "Not now" à Hoje.

- [x] ✅ **NC-T6. Toque duplo cria um programa só** (navegador e banco)
  Com `dblclick` no botão dourado, `programs` passou de 1 para 2 linhas, nunca 3. O hook trava o segundo toque
  (`busyRef`), e o repositório confere dentro da transação se o programa que acabou ainda é o mais recente. A
  conferência em sequência está no teste "segunda chamada para o mesmo programa não grava outro ciclo"; duas
  transações em paralelo na mesma conexão não são reproduzíveis no adapter em memória.

- [x] ✅ **NC-T3. Dia 1 do ciclo novo pede a meta atingida** (navegador, en 390 × 844)
  A Hoje mostrou "Day 1 / 66", "Lv 5", "1,300 XP" e "Drink water … 0 of 2.5 L" (a meta atingida, não a versão mínima
  de 0,25 L do primeiro ciclo), sem o selo de versão mínima. "Wake up on time · Goal: at 06:46" aparece no Dia 1, que
  é uma segunda-feira: a quest manteve os dias da semana mesmo caindo no Dia 1 (NC-Q5). `reading` não aparece porque
  segunda não é dia dela. Nenhuma tela de fase abriu; a única folha foi a do check-in. O Insight mostrou "DAY 1 OF 66 ·
  FOUNDATION" e o compromisso zerado ("It starts counting once Day 1 is over").

- [x] ✅ **NC-T4 / NC-R4. Mesmos dias da semana** (banco e unitário)
  O ciclo anterior começou numa sexta e o novo numa segunda (deslocamento 66 mod 7 = 3). `reading` tinha os dias 0, 1,
  2, 4 e 5 (sexta, sábado, domingo, terça, quarta) e passou para 1, 2, 4, 5 e 6 (terça, quarta, sexta, sábado,
  domingo). `wake_on_time` tinha 1 a 6 (sem sexta) e passou para 0, 1, 2, 3, 5 e 6 (sem o 4, que é sexta). `water`
  continua todos os dias. Os casos de deslocamento 0, 3 e 6 e os dias úteis estão em `nextCycle.test.ts`.

- [x] ✅ **NC-T5 / NC-R10. Atributos, nível e XP continuam** (navegador)
  No Dia 67, antes do toque, o Insight mostrou os atributos finais Confidence 116, Focus 62, Discipline 49, Strength
  115 e Wisdom 65 (Dia 1 do perfil: 50, 46, 48, 49, 50). No Dia 1 do ciclo novo, o radar mostrou "116 → 116",
  "62 → 62", "49 → 49", "115 → 115" e "65 → 65": o Dia 1 do ciclo é o fim do anterior. O Perfil mostrou "Level 5" e
  "1,300 XP" antes e depois. Na revisão da semana 2, o "Level up" mostrou CON 130, FOC 84, DIS 61, STR 129 e WIS 75,
  valores acima do Dia 1 do ciclo, coerentes com a celebração partindo dele; a conta exata não foi refeita à mão.

- [x] ✅ **NC-R9. Formados de todos os ciclos no Perfil** (navegador e unitário)
  No Dia 1 do ciclo novo, o Perfil listou "Social media limit · Formed on Jan 11", graduada no ciclo anterior. Depois
  de graduar as três quests do ciclo 2 pelo console, a lista mostrou as quatro, em ordem de graduação. O tile
  "FORMED" do `CycleEnd` do ciclo 2 contou 3, só as do ciclo que acabou (NC-D13). A regra de não repetir a quest e
  guardar a graduação mais recente está em `insight.test.ts`.

- [x] ✅ **NC-T7. "Refazer o questionário antes" não cria programa** (navegador e banco)
  O toque levou ao `/welcome` ("Um hábito por vez vira outra vida") e `programs` continuou com 1 linha. O rascunho
  criado ficou guardado (NC-D19). Voltar pelo navegador devolveu o `CycleEnd`, e "Começar o próximo ciclo" funcionou
  com o rascunho presente: depois do contrato, a Hoje abriu normalmente, sem cair no questionário.

- [x] ✅ **NC-T8 / NC-D12. Sem quest em formação, só o questionário** (navegador, en 375 × 667, pt-BR 375 × 667 e
  390 × 844)
  Com as três quests do ciclo 2 graduadas e o relógio no Dia 67 dele (25/03/2027), o `CycleEnd` abriu com "STILL
  FORMING" / "AINDA EM FORMAÇÃO" e a frase "Every quest of the cycle has formed or left the plan." / "Todas as quests
  do ciclo se formaram ou saíram do plano.", o botão "Start a new cycle" / "Começar um ciclo novo" e a nota `startNote`
  nova ("XP, level and formed habits carry over."). "Retake the questionnaire first" não aparece.

- [x] ✅ **NC-T9 / NC-D16. `/cycle-end` com a revisão da semana 10 pendente volta para a Hoje** (navegador)
  No Dia 67, sem a revisão da semana 10, carregar `/cycle-end` levou à Hoje, que abriu "Week 10 closed / Review time".
  O resumo não apareceu antes da revisão.

- [x] ✅ **NC-T10. `/cycle-end` no Dia 1 do ciclo novo volta para a Hoje** (navegador)
  Pelo `router.push("/cycle-end")` e também recarregando a página nessa URL, o app foi para `/today` com "Day 1 / 66".

- [x] ✅ **NC-T11 / NC-R2. A rampa da quest que segue já está aberta** (navegador e banco)
  Com 100% na semana 1 (inserido pelo console) e o relógio no Dia 8, a revisão da semana 1 deu `advance` às três
  quests, e `reading` foi para `rampSteps` 1. A meta continuou 15 páginas porque a faixa recomeça em 15 com alvo 20 e
  passo de 5/8 de página, arredondado para baixo (15,625 → 15). Na revisão da semana 2, a tela mostrou "MOVES UP · New
  goal · Now: 15 pages · Next week: 16 pages". Uma quest nova ficaria com `rampSteps` 0 nas três primeiras semanas
  (teste "a revisão da semana 1 avança a meta, porque a rampa da quest já está aberta").

- [x] ✅ **NC-T12. Falha de gravação desfaz tudo e mostra `DB_WRITE_FAILED`** (navegador sobre OPFS e banco)
  Com o trigger `nc_fail` (`RAISE(ABORT)` antes de inserir em `plan_weeks`), o toque mostrou "Não foi possível salvar.
  Tente de novo." em pt-BR e "Couldn't save. Try again." em en, num `role="alert"`, e a tela ficou no `CycleEnd`. As
  contagens continuaram `programs` 1, `quests_state` 4 e `plan_weeks` 2: o programa e as quests inseridos antes da
  falha foram desfeitos no SQLite do navegador. Depois de `DROP TRIGGER nc_fail`, o toque seguinte criou o ciclo.

- [x] ✅ **NC-T13. Backup de ida e volta com dois ciclos** (navegador e banco)
  Exportei no Dia 15 do ciclo 2, inseri uma conclusão a mais e importei o arquivo. O resumo mostrou "2 cycles", "Current
  cycle: Jan 18, 2027 to Mar 24, 2027", "118 completions" e "1,500 XP", contra 119 conclusões no app. Depois de
  "Replace everything", as contagens voltaram às da exportação (2 programas, 7 quests, 5 semanas, 118 conclusões,
  1.500 XP, 9 revisões), as quests do ciclo 2 mantiveram `start_date` 2026-11-13, e a Hoje mostrou "Day 15 / 66".

- [x] ✅ **NC-T14. iPhone SE em inglês** (navegador, 375 × 667)
  "Start the next cycle", "Retake the questionnaire first" e "Back to Today" ocupam 328 × 44 pt, numa linha, sem texto
  cortado. A nota tem 4 linhas (72 pt de altura) e cabe na largura. A tela rola até o fim: "Back to Today" fica em
  y = 591, dentro dos 667 pt. Em pt-BR, "Começar o próximo ciclo" e "Refazer o questionário antes" também cabem numa
  linha.

- [x] ✅ **NC-R1, NC-R3, NC-R5 a NC-R8. Regras do motor** (unitário)
  `nextCycle.test.ts` cobre o conjunto que segue (graduada, pausada, removida e quest fora da última semana ficam de
  fora), a meta partindo da atingida para cada tipo de meta, as datas (Dia 66 = Dia 1 + 65), o contrato zerado, o
  nível de dose mantido, nenhuma quest nova e a semana 1 repetindo a última semana em vigor. Começar no Dia 66 do
  ciclo anterior ou com data fora do formato lança `INVALID_PROGRESS_INPUT` com `field: "date"`.

- [x] ✅ **Resgate e fase recomeçam no ciclo novo** (unitário, testes novos)
  As faltas do fim do ciclo anterior não põem a quest que segue em resgate no Dia 1; duas faltas seguidas no ciclo
  novo põem. O Dia 1 e o Dia 21 do ciclo novo não abrem tela de fase, e a construção abre no Dia 22.

- [x] ✅ **NC-R11. Bônus de início conta todos os ciclos** (unitário)
  O teste "countBefore conta as conclusões anteriores da quest em todos os programas" usa dois programas.

- [ ] 🔒 **Transação no SQLite nativo** (iPhone)
  A reversão foi provada no adapter em memória e no SQLite do navegador (NC-T12). No `expo-sqlite` do iPhone, não.

- [ ] 🔒 **Lembretes depois do ciclo novo** (iPhone)
  As quests que seguem não devem ter lembrete diário, só aviso de resgate (`reminders.test.ts` › "quest que segue não
  tem lembrete diário, só resgate"). O navegador não agenda notificação do iOS.

- [ ] 🔒 **VoiceOver no "Refazer o questionário antes"** (iPhone)
  O React Native Web descarta o `accessibilityHint`: o botão no DOM só tem `aria-label="Refazer o questionário
  antes"`. A dica "Monta um plano novo pelo questionário; as quests acima não seguem." só pode ser ouvida no iPhone.

- [ ] 🔒 **Primeira abertura real depois do Dia 66** (iPhone)
  O navegador simula o dia por script. A virada real, com o relógio do aparelho, é a pendência NC-P2.
