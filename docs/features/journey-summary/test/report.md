# Relatório de testes: journey-summary

Rodada autônoma do `/cycle` (2026-11-11). Branch `guilhermebittelbrunn/iphone-app-setup`, não protegida. Nenhum
commit, nenhuma branch, índice intocado.

Resultado da rodada 1: 15 ✅, 2 ❌, 4 🔒. Os dois ❌ são leves e voltaram ao revisor. Detalhe em `criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes / no fim) | 63 arquivos; 1.399 / 1.402 testes, todos passando (inclui `journey.test.ts`) |
| `pnpm typecheck` / `pnpm check` | limpos |

Nenhum teste novo: R1 a R7 já têm cobertura no motor; os ❌ são de tela e de texto.

## Falhas

**V3. Opção escolhida no fim do seletor não aparece ao voltar.** Repro: resumo → escolher hoje + 14 → "voltar" do
navegador → revisão do plano → "Continue". O `radio` marcado fica em x 1252 numa janela de 390; é preciso rolar a
fileira para ver qual está marcada. O botão ("Start on Wed, Nov 25") e o Dia 1 mostram a data certa. Arquivo
suspeito: `src/features/onboarding/StartDatePicker.tsx`, que não rola até a opção marcada ao montar.

**V4. Ponto final duplo no aviso da Hoje em pt-BR.** Repro: confirmar com início futuro, Hoje em pt-BR. Texto visto:
"Dia 1 em dom., 22 de nov., Dia 66 em ter., 26 de jan.. Até lá, nada conta para sequência, XP ou revisão." Vale para
todo mês abreviado com ponto (todos menos maio); em en não acontece. Arquivos suspeitos: `src/i18n/pt-BR.ts:69`
(`today.notStarted.body` põe "." depois de `{{end}}`) e o formato da data em
`src/features/today/NotStartedNotice.tsx:25`.

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| T1 a T13 do plano | Confirmados, menos T10 (🔒: a ferramenta não emula fuso) |
| Virada de dia com o onboarding aberto, depois da correção do `usePlanDraft` | Confirmado: às 00:00:35 as opções andaram um dia, a escolhida (25/11) continuou marcada, o `if-then` mostrou os mesmos dias e o Dia 1 gravado foi 2026-11-25 |
| Hoje antes do Dia 1 com início em 3 dias | Confirmado: "Starts in 3 days", streak 0, sem botão de energia, sem folha; dias intermediários com "This day is outside the program." e "No quests on this day."; Dia 1 com "Planned…" |
| Detalhe da quest pela lista do Dia 1 | Confirmado: abre sem erro, sem concluir, com "You can only change today and yesterday." |
| Insight e Perfil antes do Dia 1 | Confirmado: projeção tracejada; Perfil "DAY 1/66" |
| Seletor com a data no fim da fileira | Derrubado: a opção marcada não aparece sem rolar (V3) |
| Rótulos "12 Thu" e "qui., 12" | Confirmado ("sáb., 21" em pt-BR) |

## Navegação depois do toque duplo (não reproduzida)

Na primeira passada, dois `click()` seguidos em "Start on Sat, Nov 14" gravaram um programa só, mas a tela terminou em
`/questions` ("1 of 13") em vez de `/contract`. Recarregar a raiz abriu o contrato. Duas tentativas depois, uma delas
refazendo o caminho (voltar pelo histórico, trocar quest, toque duplo), foram para `/contract`. Antes disso, o helper
de clique daquela passada tinha acionado botões "Continue" de telas escondidas da pilha, o que não acontece no
aparelho. Fica registrado como provável artefato da ferramenta, sem ❌.

## Evidências

- `01-summary-en-390.png`: "Your journey", Day 1 "Wed, Nov 11", Day 66 "Fri, Jan 15", "Today" marcado.
- `02-summary-focus-mon-en-375.png`: bloco de foco de segunda a sexta com início na segunda.
- `03-today-before-day1-en-390.png`: "Starts in 3 days" e a lista do Dia 1.
- `04-summary-ptbr-375.png`: resumo em pt-BR no SE.
- `05-today-retake-future-ptbr-375.png`: "Começa em 2 dias", 145 XP mantidos, e o "jan.." do V4.

## Roteiro manual no iPhone

1. Ajustes do iOS → Data e Hora → fuso em que já é amanhã; abrir o resumo: "Hoje" é o dia local e o Dia 66 é esse dia
   + 65. (T10)
2. VoiceOver no resumo: as duas datas e as opções lidas por extenso. (I1)
3. Confirmar com início em 2 dias e lembretes ligados: nenhuma notificação antes do Dia 1. (I2)
4. Deixar o resumo aberto às 23:59 e passar da meia-noite: as opções andam um dia. (I3)

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | en no primeiro uso; pt-BR no refazer e no primeiro uso depois de apagar tudo |
| iPhone SE × padrão | 375 e 390 |
| Primeiro uso × programa em andamento | Os dois (T11 com 145 XP) |
| Com × sem dados de saúde | Simulado |
| Navegador × Expo Go | Só navegador |

## Ambiente

Mesmo da `onboarding-language-toggle`. Virada de dia com relógio deslocado por init script (`localStorage`) e espera
real de cerca de 1 minuto.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| R1 a R7 e `plannedWeekItem` | Fechada (já era) |
| Hooks `useJourneySummary`/`usePlanDraft` | Fora de escopo para unitário; percorridos, inclusive a virada |
| Fixtures `life-reset-run-1/2` | Fora de escopo |
| T9 com "Hoje" escolhido (a escolha anda com o dia) | Aberta: medido só com a última opção, como no repro do review; o `clampStartDate` tem teste no motor |

## Estado alterado

Banco do navegador descartável. Nenhum dado de saúde real.

## Rodada 2: reteste do V3 e do V4

O revisor corrigiu os dois ❌ da rodada 1: a opção escolhida no fim do seletor de início, que ficava fora da tela ao
voltar ao resumo, e o ponto final duplo no aviso da Hoje em pt-BR. Esta rodada mediu só essas duas correções e o
caminho resumo → contrato → Hoje.

Resultado depois da rodada 2: 17 ✅, 0 ❌, 4 🔒.

### Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm test` | 65 arquivos, 1.405 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | "Checked 420 files … No fixes applied.", 1 info, nenhum erro |

### V3: a opção escolhida aparece ao voltar

Repro: banco limpo, questionário em pt-BR até o resumo, "Começar em quarta-feira, 25 de novembro de 2026" (hoje + 14),
voltar do navegador até a revisão do plano e "Continuar". O resumo abriu com a opção marcada já na tela, sem rolar: de
x 266 a 359 em 390 × 844 e de x 251 a 344 em 375 × 667, com `scrollWidth` 375. Na rodada 1 a mesma opção ficava em
x 1252. Em seguida, tocar em 23 de novembro, que estava visível, não fez a fileira pular: as opções 23, 24 e 25 ficaram
em x 75, 176 e 267, contra 75, 174 e 266 antes do toque; a diferença de até 2 px vem do rótulo marcado. As 15 opções
continuam como `radio` dentro do `radiogroup "Quando começar"`.

### V4: aviso da Hoje sem ponto duplo

Início em domingo, 22 de novembro, com o relógio em 11 de novembro. Em pt-BR a Hoje mostrou "Começa em 11 dias" e "Vai
do Dia 1 (dom., 22 de nov.) ao Dia 66 (ter., 26 de jan.). Até lá, nada conta para sequência, XP ou revisão.". Depois
da troca para en nos Ajustes: "Starts in 11 days" e "Runs from Day 1 (Sun, Nov 22) to Day 66 (Tue, Jan 26). Until
then, nothing counts toward streak, XP or review.". A busca por ".." no texto da página deu zero nos dois idiomas.

### Regressão do caminho resumo → contrato → Hoje

Confirmar levou ao contrato. O programa ficou gravado com `start_date` 2026-11-22 e `end_date` 2027-01-26. A
assinatura com 7 dias, segurando a tecla Espaço por 1,4 s, levou a lembretes; "Agora não" levou à Hoje.

### Evidências

- `r2-01-summary-end-selected-ptbr-390.png`: resumo depois de voltar da revisão, com "qua., 25" marcado e visível na
  ponta direita da fileira, em 390.
- `r2-02-summary-end-selected-ptbr-375.png`: o mesmo no iPhone SE, com a opção inteira dentro da tela.
- `r2-03-today-notice-ptbr-390.png`: aviso da Hoje em pt-BR com as datas entre parênteses e um ponto só.
- `r2-04-today-notice-en-390.png`: o mesmo aviso em en.

### Ambiente da rodada 2

A 8081 estava ocupada pelo Expo de outro projeto (`comanda10/tianjin-v1/apps/tablet`) e por um `adb`. Não é este app,
então não reaproveitei nem derrubei nada. Subi `CI=1 pnpm exec expo start --web --port 8082`, guardei o PID e no fim
matei pelo PID o `pnpm exec`, o `pnpm` intermediário e o `expo start`. `lsof -ti tcp:8082` saiu vazio; a 8081 seguiu
com os processos do usuário. Nenhum `pkill` nem `killall`. Sessão `qa6` do `agent-browser` com perfil e init script
de relógio em `/tmp`, fechada (`session list` sem sessão ativa) e apagada. Para chegar ao resumo sem refazer as 14
perguntas, o rascunho de respostas foi preenchido no banco do navegador com valores fictícios. Nenhum dado de saúde
real.
