# Relatório de teste: onboarding-questionnaire (F2)

Primeira feature com tela. Teste feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, no workspace
`jerusalem` (`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi
commitado e o índice não foi tocado (`git diff --cached --stat` vazio).

**Veredito: `done`.** 26 critérios ✅, nenhum ❌ e 5 🔒. A primeira passada achou um defeito de severidade
baixa (D1, tela velha deixada pelo "Revisar respostas"). O revisor trocou `router.navigate` por
`router.dismissTo` e a re-medição, na segunda rodada, passou. Os 5 🔒 dependem do iPhone. Todos os itens da
lista "Verificar no `/test`" da revisão foram medidos.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 20 a 33 pronto e nenhum commit feito.
É o gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | `Test Files 25 passed (25)`, `Tests 653 passed (653)` |
| `pnpm exec vitest run --reporter=json` (por arquivo) | `questionnaireFlow` 32, `planEdit` 21, `obstacles` 7, `calendar` 24, `planner` 125, `migrations` 21, `AnswersRepository` 13, `OnboardingRepository` 3, `ProgramRepository` 13, `MockHealthProvider` 19, `engineKeys` 9, `parity` 3: as mesmas contagens do handoff |
| `pnpm test` (final) | `Test Files 25 passed (25)`, `Tests 654 passed (654)` |
| `pnpm typecheck` (final) | `tsc --noEmit`, saída 0 |
| `pnpm check` (final) | `Checked 165 files in 66ms. No fixes applied.` |
| Re-medição do D1: `pnpm test` | `Test Files 25 passed (25)`, `Tests 654 passed (654)` |
| Re-medição do D1: `pnpm typecheck` e `pnpm check` | `tsc` com saída 0; `Checked 165 files in 146ms. No fixes applied.` |

Os arquivos que a revisão pediu para reconfirmar passaram: `planner.test.ts` (125, com o
`dropEnvironmentWithoutVice` casando pelo id), `migrations.test.ts` (21), `ProgramRepository.test.ts` (13),
`parity.test.ts` (3) e `engineKeys.test.ts` (9). O `node:sqlite` imprime um `ExperimentalWarning` por worker,
que é ruído.

### Teste criado (1)

Em `src/engine/__tests__/planEdit.test.ts`, bloco "revisão de ponta a ponta". Pertence ao **commit 21** do plano
(`feat(engine): add plan review edits and obstacle plans`), que já leva esse arquivo; o import de `obstaclePlan`
entrou no mesmo arquivo.

| Teste | O que prova |
|-------|-------------|
| "com Álcool, Tarde da noite e dose 4, Sem álcool passa pelo corte, responde ao gatilho e sai com o ambiente" | O perfil que o T12 e o T13 usaram no navegador, montado a partir das respostas: A2 Disciplina + Saúde, B3 Sem tempo, D1 Álcool, D2 Tarde da noite, S6 "Quero alta performance", S8 Máximo, S9 60 min ou mais, S11 Acordar + Jantar. Dose 4; a seleção sugerida tem `no_alcohol` e `environment`; o obstáculo de `no_alcohol` é `late_night` com `read_10_min` e o da água é `no_time` com a versão mínima; remover `no_alcohol` tira as duas quests. |

O teste fixa o perfil em que o vício sobrevive ao corte da dose, que a revisão pedia para registrar. Se uma
mudança futura no corte tirar `no_alcohol` desse perfil, o T12 e o T13 precisam de outro perfil, e este teste
avisa. Nenhum teste existente foi removido, desativado ou afrouxado.

**Mutação.** Comentar a chamada `dropEnvironmentWithoutVice(next)` em `src/engine/planner/edit.ts:34` derrubou o
teste novo e três da R146/R147. O arquivo foi restaurado da cópia e conferido com `cmp`.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| Plano do perfil W1 (T2) | Confirmado | Água 7× e limite de redes 7× depois de acordar, Ler 5× depois do café; foco Garra, tipo Desafiante. Banco conferido depois da confirmação (ver T14). |
| `noData` com S3 7 a 8 h (T8) | Confirmado | "Nada encontrado no Apple Health"; sem Caminhar; "Depois do café da manhã, eu vou levantar às 08:00."; `baseline` nulo no perfil e meta do acordar 480 → 480. |
| Janelas de 30 e 14 dias e formatos (T9) | Confirmado | pt-BR "7.913", "3", "7,5 h", "06:50"; en "7,913", "3", "7.5 h", "Usual wake-up time", "06:50". O 06:50 é a mediana de 14 dias; a de 30 daria 06:48. |
| Âncora da quest de sono (T10) | Confirmado | Com A2 Disciplina + Saúde, S10 Manhã, S11 Acordar + Jantar, S2 Acordar mais cedo: "After dinner, I will get up at 06:50." (`typical`) e "Depois do jantar, eu vou levantar às 08:00." (`noData`). Mudar para Acordar troca a frase para "After I wake up, I will get up at 06:50.", circular como a revisão previu. A gravação da âncora editada foi conferida no banco com Ler (`anchor = wake_up`). |
| Vício que sobrevive ao corte (T12, T13) | Confirmado | Perfil registrado no teste criado acima. Removido "Sem álcool", "Ajustar o ambiente" sai junto (7 → 5); a frase de obstáculo do vício é a do substituto, nos dois idiomas. |
| Toque duplo no Confirmar (T14) | Confirmado | 1 `programs`, 1 `profiles`, 1 `answers` final, 0 rascunho, 2 `quests_state`, 1 `plan_weeks`. |
| iPhone SE (T16) | Confirmado | Rodapé fixo em y = 611 a 655 na A2 e na S11; radar com rótulos de x = 16 a 308; nenhum texto estourando na revisão. |
| Fluxo inteiro em en (T17) | Confirmado | Sem chave crua nem português. |
| Voltar do navegador em `/health` (T18) | Confirmado | Volta para a S11 com as respostas. |
| Erro de gravação com `RAISE(ABORT)` | Confirmado | "Couldn't save. Try again.", edições mantidas, banco só com o rascunho; depois do `DROP TRIGGER`, o segundo toque grava. |
| Revisão sem piscar o plano sugerido | Confirmado | `MutationObserver` registrou só a revisão editada e a tela Hoje. |
| "Revisar respostas" sem tela velha | Derrubado na 1ª passada, confirmado na re-medição | Com `router.navigate`, a `/result` antiga com o erro continuava na pilha. Com `router.dismissTo`, não fica. Ver D1. |
| `/settings` rolando com `flex: 1` | Confirmado | Rola 78 px até o fim numa janela de 375 × 200. |

## Defeitos

### D1. "Revisar respostas" empilha uma `/questions` nova e deixa a `/result` com erro no histórico (🟢 baixa, corrigido)

`src/features/onboarding/OnboardingError.tsx:22` chama `router.navigate("/questions")`. No `pnpm web` isso
empilha outra `/questions` em vez de voltar à que já está na pilha.

Repro (cenário qualquer, sessão nova):

1. Responder o questionário até a S11 e tocar "Continuar" (abre `/health`).
2. Pelo console, tirar a S11 do rascunho: `const r = new (__r(<id do AnswersRepository>).AnswersRepository)(await __r(<id do openDatabase>).openDatabase()); const d = await r.getDraft(); delete d.S11; await r.saveDraft(d, new Date());` (os ids saem de `__r.getModules()` pelo `verboseName`).
3. Tocar "Continuar": `/result` mostra "Algumas respostas estão faltando ou não valem. Revise o questionário.".
4. Tocar "Revisar respostas": abre a S11 vazia. No DOM ficam quatro telas (a `/questions` antiga, a `/health`,
   a `/result` com erro e a `/questions` nova).
5. Marcar Acordar e Jantar, "Continuar" (abre `/health`), e usar o voltar do navegador quatro vezes.

Esperado: o voltar sai da `/questions` para antes do onboarding, sem passar por telas antigas. Obtido:
`/questions` → `/result` com a mensagem de erro (o rascunho já está válido) → `/health` → `/questions` antiga.

Severidade baixa: no fluxo normal nada produz `INVALID_ANSWERS`, então a tela velha só aparece depois de um erro
de programação. No iPhone, o caminho seria o gesto de voltar.

Correção sugerida na primeira passada: trocar por `router.dismissTo("/questions")`, que o expo-router 58 expõe e
que volta à rota existente na pilha descartando as de cima. Abrir `/result` pela URL sem `/questions` na pilha é
caso só do navegador.

**Re-medição depois da correção do revisor** (`OnboardingError.tsx:22` com `router.dismissTo("/questions")`).
Servidor `CI=1 pnpm web --clear` (`typical`), sessão nova `f2d1`, en, 390 × 844.

1. Repro original. Rascunho gravado até a S10 pelo repositório, S11 respondida com Waking up e Breakfast,
   "Continue" para `/health`. Pelo console, `UPDATE answers SET payload = ?` na linha `is_draft = 1`, sem a S11
   (antes `["wake_up","breakfast"]`, depois ausente). "Continue" abre `/result` com "Some answers are missing
   or invalid. Review the questionnaire.". "Review answers" volta para `/questions`, e o DOM fica com um
   cabeçalho só ("Which of these moments happen…"), sem a `/health` e a `/result` escondidas. A S11 aparece com
   Waking up e Breakfast marcados, vindos da memória da tela reaproveitada, como o revisor avisou. "Continue"
   regrava o rascunho (`S11 = ["wake_up","breakfast"]` no banco) e abre `/health`; outro "Continue" abre
   `/result` com o perfil, sem erro. O voltar do navegador mostrou `/health`, depois `/questions` (S11), depois
   saiu do app (`about:blank`). Nenhuma `/result` com erro apareceu.
2. Variante pela URL. Com a S11 tirada de novo do rascunho, `open /result` mostra o erro. "Review answers" troca
   a tela: `history.length` continua 3, o DOM tem só a `/questions`, com a S11 vazia (a tela é nova e lê o
   banco). Marcar Waking up e "Continue" abre `/health`. O voltar mostrou `/questions`, outra `/questions` (a
   entrada de uma abertura anterior por URL, de outra carga da página) e `about:blank`. Nenhuma `/result` com
   erro.

Veredito: corrigido. Screenshot `20-d1-result-ok-en-390.png` (perfil sem erro depois da revisão).

## Observações (sem defeito da F2)

- **Quest de sono presa a âncora sem sentido (decisão em aberto 1 da revisão).** A medição mostra que o caso
  vai além de Acordar + Jantar. Com as âncoras do W1 (Acordar + Café da manhã) e S2 "Acordar mais cedo", água
  e redes ocupam as 2 vagas de Acordar e a frase sai "Depois do café da manhã, eu vou levantar às 08:00."
  (`noData`) ou "After breakfast, I will get up at 08:00." (`noSleep`). Esse é o par de âncoras do perfil
  padrão, então a decisão pesa mais do que a revisão supunha. A troca da água por "Refeição com proteína e
  vegetais" também caiu em Acordar ("Depois de acordar, eu vou comer uma refeição com proteína e vegetais."),
  pela mesma regra R76.
- **`DB_OPEN_FAILED` ao trocar de rota pela barra de endereço (só navegador).** Na primeira sessão, abrir
  `/settings` com `agent-browser open` logo depois de `/questions` mostrou "Couldn't open the app data." e o
  "Try again" não resolveu; recarregar resolveu. Nas aberturas seguintes por URL não se repetiu. A suspeita é
  o OPFS ainda preso à página anterior durante a navegação. O código é o `openDatabase` da fundação, que a F2
  não tocou, e no iPhone não existe navegação por URL.
- **Armadilhas do `agent-browser` confirmadas.** `find role button --name "Continuar"` acerta o botão da tela
  escondida (aconteceu na `/health` e na S11 reaberta); só as refs do `snapshot` atual são confiáveis. Um
  clique por ref em "Cancelar" sem `scrollintoview` caiu no "Começar o programa" do rodapé fixo e gravou um
  programa (sessão `f2nd`); apaguei as linhas pelo console antes de continuar. O app se comportou certo nos
  dois casos: o problema foi a coordenada do clique.

## Evidências

Screenshots em `docs/features/onboarding-questionnaire/test/e2e/` (descartados pelo `.gitignore`, conferido
com `git check-ignore`). O texto abaixo é o que fica.

| Arquivo | O que mostra |
|---------|--------------|
| `01-a1-en-390.png` | A1 em en, "1 of 13", sem Voltar, Continue desabilitado. |
| `02-s11-ptbr-390.png` | S11 em pt-BR, "14 de 14", Acordar e Café da manhã marcados com borda laranja, rodapé com Voltar e Continuar. |
| `03-health-typical-ptbr-390.png` | Health `typical`: 7.913, 3, 7,5 h, 06:50. |
| `04-result-w1-ptbr-390.png` | Radar de 7 eixos com Garra em dourado, card "Foco do programa: Garra", "Tipo de reset: Desafiante". |
| `05-if-then-w1-ptbr-390.png` | Se–então do W1 com Ler movido para Acordar. |
| `06-review-one-quest-ptbr-390.png` | Revisão com 1 quest, "Remover" desabilitado e o aviso. |
| `07-today-after-confirm-ptbr-390.png` | Hoje depois de confirmar. |
| `08-a2-en-se.png`, `10-s11-en-se.png` | A2 e S11 em 375 × 667, rodapé à vista. |
| `09-s7-scale-en-se.png` | Escala 2 × 5 no SE. |
| `11-health-typical-en-se.png` | Health em en, "Usual wake-up time". |
| `12-result-en-se.png`, `13-result-pillars-en-se.png` | Resultado em en no SE: radar inteiro e pilares rolados até o fim (Drive 40 em dourado). |
| `14-review-save-error-en-se.png` | "Couldn't save. Try again." acima do rodapé. |
| `15-settings-en-se.png`, `16-settings-scrolled-200.png` | Ajustes no SE e rolado numa janela de 200 px. |
| `17-result-invalid-answers-ptbr-se.png` | Erro `INVALID_ANSWERS` com "Revisar respostas". |
| `18-health-nodata-ptbr-se.png` | "Nada encontrado no Apple Health". |
| `19-review-ptbr-se.png` | Revisão no SE em pt-BR, cards sem corte. |

Cópias para o relatório ao usuário em `.context/screens/` (fora do repo): `f2-questionario-s11-ptbr-390.png`,
`f2-resultado-radar-ptbr-390.png`, `f2-revisao-plano-ptbr-se-375.png` e `f2-resultado-se-en-375.png`.

**Banco depois do T14 (sessão `f2pt`, plano W1 editado):** `answers` só com a linha final (id 2, `is_draft` 0;
o rascunho id 1 foi apagado), payload podado com as 14 respostas do W1; perfil com Corpo 70, Garra 45, foco
`drive`, `challenger` e `baseline` `{ avgDailySteps: 7913, workoutsPerWeek: 3, avgSleepHours: 7.5 }`; programa
de 2026-11-10 a 2027-01-14, dose 2; `quests_state` com `balanced_meal` (trocada no lugar da água) e `reading`,
os dois em `wake_up` e `origin = 'plan'`; semana 1 com `balanced_meal` 3× nos dias 0, 2 e 4 e `reading` 5× nos
dias 1, 2, 3, 5 e 6.

**Banco depois do erro e da segunda tentativa (sessão `f2en`):** 6 quests (`water`, `social_media`,
`wake_on_time` em `dinner`, `reading`, `no_alcohol` com `substitute = read_10_min`, `environment`), dose 4,
`wake_on_time` com meta 410 → 410 (06:50, já antes da faixa 7 a 8 h).

## Roteiro manual no iPhone (critérios 🔒)

Cobre a pendência P5 do `docs/PENDING.md` (onboarding no Expo Go), que inclui P3 e P4.

1. Com a versão anterior aberta no Expo Go (banco na versão 4), feche o app. Na máquina, rode `pnpm start` no
   workspace com esta entrega e abra o projeto no Expo Go do mesmo iPhone.
2. O app abre na A1 ("1 de 13" ou "1 of 13"), sem "Couldn't update the app data." (`DB_MIGRATION_FAILED`). Isso
   prova a `0005` no SQLite nativo.
3. Confira que o progresso e o título não ficam embaixo da Dynamic Island e que o rodapé com "Continuar" fica
   acima da barra de gestos.
4. Responda até a S5 e feche o Expo Go pelo seletor de apps. Abra de novo: tem de abrir na S5, e "Voltar" mostra
   a S4 marcada.
5. Termine o questionário. Em `/health`, `/result` e `/if-then`, deslize da borda esquerda: volta uma tela e as
   respostas continuam. Siga de novo pelos botões.
6. No resultado, confira o radar com 7 eixos, o foco em dourado e os rótulos dentro da tela, e o título na fonte
   Unbounded.
7. Na revisão, troque uma quest e toque "Começar o programa" uma vez. Abre a aba Hoje. Deslize da borda: não
   pode voltar para o onboarding.
8. Feche o Expo Go e abra de novo: abre direto na aba Hoje.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador nas cinco telas e no erro de gravação. No iPhone, o idioma vem do aparelho. |
| iPhone SE × padrão | Feito no navegador em 375 × 667 e 390 × 844. Safe area real só no aparelho (🔒). |
| Primeiro uso × programa em andamento | Primeiro uso em todas as sessões; com programa gravado, `/`, `/questions` e `/plan-review` vão para `/today`. |
| Com × sem dados de saúde | `typical`, `noSleep`, `noData`, `denied` e falha de leitura simulada. |
| Navegador × Expo Go | Só navegador. O roteiro acima cobre o Expo Go. |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` sem saída). Subi quatro servidores em sequência, um por
  cenário, cada um guardando o PID: `CI=1 pnpm web` (`typical`) e
  `CI=1 EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=noData|noSleep|denied pnpm web --clear`. Cada um foi encerrado pelos
  PIDs (`pnpm`, `expo start` e o processo que escutava a porta) antes do próximo.
- Re-medição do D1: porta livre antes, `CI=1 pnpm web --clear` com o PID guardado, encerrado pelos PIDs no fim.
- No fim, `lsof -ti tcp:8081` voltou sem saída, `agent-browser session list` mostrou "No active sessions" e
  nenhum `expo start` ficou rodando. Nenhum `pkill`/`killall`.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| R139 sem teste unitário (`healthInput.ts`) | Fechada no navegador: T9 mostrou a janela de 30 dias nos três valores e a de 14 no horário de acordar. Continua sem teste unitário, por convenção do `AGENTS.md` (sem teste em `src/features`). |
| `hasHealthData` e `toBaselineInput` sem teste | Fechada no navegador: `noData`, `noSleep`, `denied` e a falha simulada do provedor (`readHealth` → `null` → "sem dados"); `baseline` nulo gravado no `noData`. |
| Perfil em que o vício sobrevive ao corte (decisão b do handoff) | Fechada: perfil registrado e fixado pelo teste criado. |
| Fixtures `life-reset-run-1/2` | Aberta (P1, `docs/PENDING.md`). |
| Erro de gravação "não dá para produzir no navegador" (§10 do plano) | Fechada: produzido com o trigger do handoff. |
| Gesto do iOS, safe area, `0005` nativa, radar e fontes nativas | Aberta, 🔒, roteiro acima. |

## Estado alterado

Só bancos OPFS das sessões `f2pt`, `f2en`, `f2nd`, `f2ns`, `f2dn` e `f2d1` do `agent-browser`, já fechadas. Nelas ficaram
programas e rascunhos fictícios; na `f2nd` apaguei pelo console um programa gravado pelo clique errado. Nenhum
dado de saúde real: os números vêm do mock. No repo, só o teste novo em `planEdit.test.ts` e os dois artefatos
desta etapa.
