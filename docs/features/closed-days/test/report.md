# Relatório de teste: closed-days

Branch: `guilhermebittelbrunn/cycle-command-v4` (fora do regex; ninguém renomeia nesta rodada, ver `review.md`).
Nada commitado. Escopo isolado com `.context/feature-diff.sh 03-closed-days`: motor (`access.ts`, `board.ts`,
`amount.ts`, `session.ts`, `xp/edit.ts`, `constants.ts`, `types.ts`), Hoje e tela da quest, `SessionLogCard`,
`useQuestActions` e a chave `quest.session.metClosed`. A `wake-anchor`, que está no mesmo working tree, não foi
tocada.

Resultado: 13 critérios, 12 ✅, 0 ❌, 1 🔒 (dica do VoiceOver, só no iPhone). Nenhum defeito no código do app. A
medição da CD-Q5 confirma o que a revisão previu: com a quest removida ou pausada sem conclusão no Dia 35, o dia não
fecha completo.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 97 arquivos, 2331 testes passando |
| `pnpm typecheck` | exit 0 |
| `pnpm exec vitest run src/engine/__tests__/closedDays.test.ts` com `REVIEW_CLOSED_STATUSES = []` | 11 falhas de 19: os 10 que o handoff lista e o primeiro teste CD-Q5 novo |
| mesmo comando com `editable: isEditableDay(access)` no quadro | 6 falhas: CD-R1 ×3, CD-R3 ×2 e o primeiro CD-Q5 |
| mesmo comando com os quatro planos de volta a `requireEditableDay` | 4 falhas: CD-R2 concluir, desfazer, água e esteira |
| mesmo comando com os arquivos restaurados | 19 passando |
| `pnpm gates` (final, com os testes novos) | exit 0; Biome em 506 arquivos sem erro; `tsc --noEmit` limpo; 97 arquivos, 2333 testes passando |

As mutações foram feitas nos próprios arquivos, com cópia em `/tmp/cd-qa/mut`. Depois de cada uma, o arquivo voltou da
cópia, e `shasum -c` conferiu os cinco arquivos com os originais.

### Testes criados

Em `src/engine/__tests__/closedDays.test.ts`, num `describe` novo sobre o dia completo no último dia da semana
revisada:

- "CD-Q5: com a quest removida sem conclusão no Dia 35, concluir as outras em ontem não fecha o dia completo". Remove
  Sem cigarro na revisão, conclui a água e depois a esteira pelo `planCompletion`; o dia 35 sai sem `full_day`, o
  `fullDay` do quadro é `false`, e Sem cigarro segue `todo` e não editável.
- "CD-Q5: com a quest removida já concluída no Dia 35, concluir as outras em ontem fecha o dia completo". Mesmo
  cenário com Sem cigarro concluída antes da revisão; o dia 35 ganha `full_day`.

O segundo teste é o controle: mostra que o bloqueio vem da quest removida sem conclusão, e não da revisão em si.

## Critérios

| Critério | Status | Meio |
|----------|--------|------|
| CD-C1. Removida sem "Concluir" em ontem | ✅ | unit + navegador |
| CD-C2. Trocada e pausada; água sem + e − | ✅ | unit + navegador (a troca só no unit) |
| CD-C3. Tela da quest fechada sem ações | ✅ | navegador |
| CD-C4. O que foi feito continua contando | ✅ | unit + navegador |
| CD-C5. Revisão adiada não fecha nada | ✅ | unit + navegador |
| CD-C6. Card da sessão em anteontem | ✅ | navegador |
| CD-C7. Card da sessão da quest fechada em ontem | ✅ | navegador |
| CD-C8. Card em dia editável não muda | ✅ | navegador |
| CD-C9. Motor recusa; erro de corrida | ✅ | unit + navegador |
| CD-C10. Graduada editável (provisório) | ✅ | unit |
| CD-C11. Telas pequenas e idiomas | ✅ | navegador |
| CD-C12. Dia completo em ontem (CD-Q5) | ✅ medido | unit + navegador |
| CD-C13. Dica do VoiceOver no card fechado | 🔒 | manual no iPhone |

Detalhe de cada um em `criterios-aceite.md`.

## Verificar no `/test` (itens do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | 2331 testes, 17 novos, mutação 10/5/4 | Confirmado. 2331 no `pnpm test`, 17 testes no arquivo, e as três mutações derrubaram 10, 5 e 4 dos 17 originais, nos testes que o handoff lista |
| 2 | F1, repro do O3 | Confirmado em en 390 e 375 e em pt-BR 390 e 375. Sem cigarro e esteira em "A fazer" sem check; toque longo não abre a folha de pular; água em "Feitas" com "Desfazer"; Ler com "Concluir" |
| 3 | Água removida em ontem | Confirmado. "Beber água 0 de 2 L", sem "Adicionar 250 ml". Para a revisão perguntar pela água, a semente teve a água em 1 de 7 nas semanas 4 e 5 |
| 4 | F2, tela da quest fechada | Confirmado. Sem rodapé, sem a linha `readOnly`; o link abre o histórico com as semanas 1 a 5 |
| 5 | F3 e F4 | Confirmado. Esteira pausada em ontem e esteira em anteontem (ativa, com a revisão adiada, e pausada) com `metClosed` e sem botão de registro; em anteontem aparece a linha `readOnly` |
| 6 | F5, revisão adiada | Confirmado em en 390 e pt-BR 375. "Concluir Sem cigarro" em ontem; esteira com `metTodo`, "Editar registro", "Concluir" e "Pular" |
| 7 | F6, semente F | Confirmado. Sem cigarro em "Feitas" sem desfazer; FEITAS 23, TAXA 65%, SEQUÊNCIA 1 e "Semana 5 · 7× · 1/7" iguais antes e depois |
| 8 | Dia completo em ontem (CD-Q5) | Confirmado o comportamento previsto: sem `full_day` e sem celebração. Números na seção abaixo |
| 9 | Erro de corrida | Confirmado. Alerta "Não deu para calcular o progresso com esses dados. Tente de novo." e nenhuma escrita |
| 10 | Texto e tamanho | Confirmado. `metClosed` em 2 linhas sem corte em 375 e 390, nos dois idiomas |

## Medição da CD-Q5

Semente E (hoje = Dia 36, revisão da semana 5 pendente). Na revisão: Sem cigarro removida e esteira pausada, nenhuma
das duas concluída no Dia 35; água já concluída no Dia 35. Em ontem, toquei "Complete Read".

- Quadro do Dia 35 depois do toque: "To do (2)" (esteira e Sem cigarro, sem ações) e "Done (2)" (água e Ler).
- `xp_ledger` inteiro depois do toque: uma linha, `quest` +25 em 2026-11-16 para `reading`. Nenhum `full_day`.
- Nenhuma tela de celebração. O cabeçalho foi de 0 XP para 25 XP.

Repeti em pt-BR 375 com outra semente (água, Sem cigarro e esteira fora da revisão, nenhuma concluída no Dia 35):
"A fazer (3)", "Feitas (1)", mesma linha única no `xp_ledger`.

O comportamento bate com a spec: ela manda fechar a quest removida e deixa de fora fechar o dia inteiro. Fica como
pergunta ao usuário, sem defeito a corrigir. A recomendação da revisão continua de pé: aceitar, porque o dia já não
estava completo quando a revisão abriu, e qualquer saída mexe no XP gravado ou reabre a quest.

## Evidências (navegador)

Percurso com `CI=1 pnpm web` na porta 8081 e a sessão `cd` do `agent-browser`. Os números de banco saem de `SELECT`
feitos na página pelo `openDatabase` do app (registro de módulos do Metro).

### Sementes

Cada semente foi montada na própria página pelo caminho do onboarding (`deriveSignals` → `buildProfile` →
`composePlan` → `OnboardingRepository.complete`), com início em 13/10/2026 (hoje real menos 35 dias). Depois recebeu
as linhas de histórico por SQL, foi exportada com `BackupRepository.export`, guardada em `/tmp/cd-qa` e importada
pelo caminho do "Substituir tudo" (`parseBackup` → `BackupRepository.replaceAll` → `afterDataReplaced`). Respostas
fictícias: área Carreira, V1 = cigarro, esteira em casa como equipamento e modalidade. Nenhum dado de saúde.

| Semente | Quests (todas 7 dias por semana) | Histórico |
|---------|----------------------------------|-----------|
| E | Sem cigarro, esteira, água, Ler | semanas 1 a 4 revisadas (`hold`); água nos Dias 1 a 35; Ler nos Dias 1 a 34; Sem cigarro nos Dias 1 a 22 e 29; esteira nos Dias 1 a 22; sessão de 60 min a 8,0 km/h nos Dias 34 e 35 sem conclusão |
| F | igual à E | Sem cigarro nos Dias 1 a 22 e 35 (sem o 29) |
| E-água | igual à E, idioma pt-BR | água só até o Dia 22 e no Dia 29, então a revisão também pergunta por ela |
| F-pt | igual à F, idioma pt-BR | igual à F |

A esteira tem meta de 20 min a 6,0 km/h na semana 1, e o registro de 60 min a 8,0 km/h fica acima dela.

### Percurso

| Fluxo | Semente | Tamanho e idioma | Observado |
|-------|---------|------------------|-----------|
| F5 | E, revisão adiada | 390 en; 375 pt-BR | Dia 35 com "Complete No smoking"; esteira com "Reaches the day's goal, but the quest is still to do" e "Edit log"; em pt-BR "Atinge a meta do dia, mas a quest está a fazer" e "Editar registro" |
| F4 (dia fechado) | E, revisão adiada | 375 pt-BR | Esteira ativa no Dia 34: "Atingiu a meta do dia, mas o dia fechou sem conclusão", sem botão de registro, "Só dá para mudar hoje e ontem." |
| F1 | E, revisão salva | 390 e 375 en | "Review time" → Sem cigarro "Remove from the plan", esteira "Pause"; banco: `removed` e `paused` com `status_since` 2026-11-16. Dia 35: esteira e "No smoking" sem check; "Read" com "Complete Read"; "Done (1)" com "Undo completing Drink water" |
| Toque longo | E, depois da F1 | 390 en | 1,2 s em "Read" abriu "Skip Read?"; o mesmo em "No smoking" abriu a tela da quest |
| F2 | E, depois da F1 | 390 en | Tela de "No smoking" em ontem: "YESTERDAY", "WEEK 5 1/7", sem rodapé e sem a linha `readOnly`; histórico com "Week 5 · 7× · 1/7" |
| F3 | E, depois da F1 | 390 e 375 en; 390 e 375 pt-BR | "Reached the day's goal, but the day closed without completion" / "Atingiu a meta do dia, mas o dia fechou sem conclusão", sem "Edit log" e sem rodapé |
| F4 | E, depois da F1 | 390 e 375 en | Esteira pausada no Dia 34: texto de dia fechado e "You can only change today and yesterday." |
| F7 e CD-Q5 | E, depois da F1 | 390 en | Ler concluída em ontem normalmente; sem dia completo (ver a medição) |
| Água fechada | E-água, revisão salva | 390 e 375 pt-BR | Sem cigarro e água removidas, esteira pausada. "Beber água 0 de 2 L" sem "+"; tela da água sem rodapé |
| Corrida | E, revisão adiada | 375 pt-BR | `UPDATE` de `no_smoking` para `removed` com a Hoje aberta em ontem; toque em "Concluir Sem cigarro" → alerta `errors.INVALID_PROGRESS_INPUT`; `completions` e `xp_ledger` sem linha nova |
| F6 | F-pt | 390 pt-BR | Antes: FEITAS 23, TAXA 65%, SEQUÊNCIA 1, semana 5 1/7, semana 6 em andamento. Depois de remover: os mesmos quatro valores, sem a linha da semana 6; "Sem cigarro" em "Feitas" sem desfazer |

Screenshots em `docs/features/closed-days/test/e2e/` (`01` a `21`), descartados pelo `.gitignore`.

### Contra o protótipo

A spec e o plano não citam artboard: a mudança só tira botões e troca uma frase. O card da sessão manteve a mesma
hierarquia (rótulo, registro, frase em tom `muted`).

## Observações

- **O1. Fora do diff.** Uma vez, logo depois de importar a semente e abrir a URL de novo, o app mostrou "Couldn't open
  the app data." e o "Try again" não resolveu; recarregar a página resolveu. É o banco do navegador ainda preso pela
  página anterior. Só no web, não investigado.
- **O2. Fora do diff.** Em 375, depois de clicar "Voltar" nos Ajustes, apareceu o aviso de desenvolvimento "The action
  'GO_BACK' was not handled". Não investiguei; o percurso seguiu pelo histórico do navegador.
- **O3. Instrumento.** Em 375 × 667, `click` do `agent-browser` num check perto da borda de baixo cai na barra de abas,
  e as folhas da revisão só terminam a animação quando a página recebe quadros. Os toques em 375 foram feitos
  centralizando o elemento e com mouse nas coordenadas, depois de screenshots para avançar a animação. Não é defeito
  do app.
- **O4. Semente.** A água concluída aparece como "0 de 2 L" porque a semente grava a conclusão sem a quantidade em
  `quest_amounts`.

## Roteiro manual no iPhone

1. Com o app no Expo Go e uma revisão semanal pendente que pergunte por uma quest (abaixo de 25% por 2 semanas), salvar
   a revisão removendo essa quest sem tê-la concluído no último dia da semana.
2. Na Hoje, ir para ontem. Tocar e segurar o card da quest removida: a folha de pular não deve abrir.
3. Ligar o VoiceOver e passar pelo card da quest removida: a dica deve ser "Toque para abrir a quest.", sem "Toque e
   segure para pular.". Passar por uma quest ativa do mesmo dia: a dica deve incluir as duas frases.
4. Tocar o card da quest removida: a tela abre sem os botões de concluir e pular.

Com isso a CD-C13 sai do 🔒.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Teste do motor para o dia completo em ontem depois da revisão | Fechada: dois testes CD-Q5 em `closedDays.test.ts` (o caso e o controle) |
| `planUndo` com quest fora de `quests` | Fora de escopo: nenhum chamador produz o caso |
| Telas (`TodayQuestList`, `SessionLogCard`, detalhe) | Fechada pela passada no navegador (itens 2 a 10) |
| Fixtures `life-reset-run-1/2` | Fora de escopo: não existem no repo, e a regra não muda plano, XP nem atributos |

Lacuna nova, aberta: a troca na revisão (CD-R1) não foi percorrida no navegador; está coberta só pelo teste do motor.

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `CI=1 pnpm web` (PID 83858, filhos 83864 e 83875 do
  `expo start --web`). No fim matei os três pelo PID, e `lsof -ti tcp:8081` voltou vazio. A sessão `cd` do
  `agent-browser` foi fechada.
- Nenhum arquivo solto na raiz do repo. Sementes e scripts ficaram em `/tmp/cd-qa`.

## Estado alterado

Só o banco do navegador da sessão `cd` (semente E em en, com a revisão da semana 5 salva). Nenhum dado de saúde real
lido ou copiado; todas as sementes são fictícias. No repo, o working tree ganhou os dois testes CD-Q5 em
`src/engine/__tests__/closedDays.test.ts` e os artefatos em `docs/features/closed-days/test/`.
