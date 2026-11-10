# Relatório de teste: backup-settings (F7, Backup e ajustes)

Teste feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário, no workspace `jerusalem`
(`pwd` conferido). Branch atual: `guilhermebittelbrunn/cycle-3-tarefas` (não protegida). Nada foi commitado e o
índice não foi tocado (`git diff --cached --stat` vazio). A execução caiu uma vez por limite de sessão, depois da
passada principal e antes dos cenários `shareError` e `pickError`; a retomada usou as medições já feitas e cobriu só
o que faltava.

**Veredito: `done`.** 29 critérios ✅, nenhum ❌ e 8 🔒 (todos do iPhone, P10 a P12). Nenhum defeito no código do
app. A suíte passa inteira (962 no início, 974 com os 12 testes novos), e os itens da lista "Verificar no `/test`"
foram medidos. Um deles (`anchor_times` `{"lunch":"12:00"}`) não é recusa: `lunch` é âncora do app.

O `review` continua `in-progress` no `STATE.md`, com o plano de commits 77 a 91 pronto e nenhum commit feito. É o
gate do orquestrador do `/review`, e este teste não o marcou como `done`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 39 passed (39)`, `Tests 962 passed (962)`, o total do handoff |
| `pnpm typecheck` (início) | `tsc --noEmit`, saída 0 |
| `pnpm exec vitest run src/data/__tests__/backupFormat.test.ts` | 57 passed (46 antes) |
| `pnpm exec vitest run src/data/__tests__/BackupRepository.test.ts` | 18 passed (17 antes) |
| `pnpm test` (fim) | `Test Files 39 passed (39)`, `Tests 974 passed (974)` |
| `pnpm typecheck` (fim) | saída 0 |
| `pnpm check` (fim) | `Checked 289 files in 94ms. No fixes applied.` |

O `node:sqlite` imprime um `ExperimentalWarning` por worker, que é ruído. Os arquivos que a revisão pediu para
reconfirmar (`backupFormat`, `BackupRepository`, `OnboardingRepository`, `ProgramRepository`, `SettingsRepository`,
`plurals`, `parity`, `backupReminder`) passaram com a validação mais estrita.

### Testes criados (12)

Os 11 de `src/data/__tests__/backupFormat.test.ts` pertencem ao **commit 78**
(`feat(data): define the versioned backup format with strict validation and upgrade steps`), que já leva o arquivo.
Os nove primeiros entram no `it.each` de recusas ("%s é recusado como BACKUP_INVALID"), com dois helpers novos no
topo do arquivo (`editFirstWeekItem`, `setAnchorTimes`):

| Teste | O que prova |
|-------|-------------|
| "item de semana sem days" | item sem uma das chaves de `WeekItem` |
| "item de semana com dia 7" | dia fora de 0 a 6 |
| "item de semana com chave a mais" | chave `note` a mais |
| "item de semana com frequência 8" | frequência fora de 0 a 7 |
| "item de semana com flexible fora de booleano" | `flexible: 0` |
| "item de semana com meta em texto" | `goal: "2"` |
| "horário de âncora que o app não tem" | `{"brunch":"12:00"}` |
| "horário de âncora fora do formato HH:mm" | `{"wake_up":"7h"}` |
| "horários de âncora que não são objeto" | `["wake_up"]` |
| "aceita item de semana sem rampSteps, gravado antes da rampa de metas" | o aceite que o mapper precisa |
| "aceita horário de qualquer âncora do questionário" | `{"lunch":"12:00","bedtime":"23:45"}` passa |

O de `src/data/__tests__/BackupRepository.test.ts` pertence ao **commit 80**
(`feat(data): export, replace and erase every table in one transaction`): "uma semana gravada pela revisão semanal
volta igual pelo backup". Grava a semana 1 revisada e a semana 2 pelo `ReviewRepository.save`, exporta, apaga,
importa e compara as tabelas. O arquivo passa a importar `ReviewRepository` e o tipo `WeekReviewResult`.

**Mutação.** Trocar `isWeekItems` por uma checagem só de `questId` e tirar `ANCHOR_NAMES.has` de `isAnchorTimes`
derrubou 7 dos casos novos. O arquivo foi restaurado da cópia e conferido com `cmp`. Nenhum teste existente foi
removido, desativado ou afrouxado, e nenhum arquivo de código do app foi alterado.

## Verificar no `/test`

| Item do `review.md` | Veredito | O que foi medido |
|---------------------|----------|------------------|
| Toque duplo em "Apagar tudo" (T19) | Confirmado | Topo de "Cancelar" 30 px abaixo do topo de "Sim" e botão final 38 px abaixo da base de "Sim" em en e pt-BR, 390 e 375 (tabela do E1 nos critérios). Três `click()` em "Apagar tudo" e dois em "Sim" deixaram o passo 2 aberto e o banco igual. |
| Ida e volta com a semana 2 | Confirmado | Revisão feita pela tela; export, import e despejo das tabelas idêntico. |
| Recusas por `port.stage` | Confirmado, com uma correção na lista | Sem `days`, `days:[7]`, `note`, `{"brunch":"12:00"}` e `{"wake_up":"7h"}` deram `BACKUP_INVALID`, banco intacto. `{"lunch":"12:00"}` é válido (âncora de `ANCHORS`) e abriu o resumo; a recusa esperada não procede. |
| Voltar depois de importar, apagar e ciclo novo (T4, T13) | Confirmado | Do Perfil e de "Restaurar um backup": a volta cai na Hoje (ou nos Ajustes sem rascunho, depois do ciclo novo), nunca no resumo ou no questionário. |
| T13 completo e T16 | Confirmado | 2 programas, XP somado no Perfil, Insight só com o novo, lembretes com as quests novas. |
| Trava entre cards | Confirmado | "Exportar" some com o resumo aberto; Exportar e Apagar no mesmo tique rodam uma operação só, nas duas ordens. |
| T17, T20, T21, T22 | Confirmado | Ver os critérios. |
| Só no iPhone | 🔒 | Roteiro abaixo (I1 a I8). |

## Defeitos

Nenhum.

## Observações (não são defeitos da F7)

- **Import de arquivo sem `language`.** O export só leva `language` se o usuário escolheu o idioma nos Ajustes. Com
  o app em pt-BR escolhido à mão, importar um arquivo exportado antes dessa escolha apagou a linha e o app voltou ao
  idioma do aparelho (en). Segue a regra de substituir tudo, mas pode surpreender. Fica para o `/spec --sync` decidir
  se o import mantém o idioma atual quando o arquivo não traz um. Severidade 🟢.
- **Link da A1 no refazer.** "Restaurar um backup" também aparece na primeira pergunta de um questionário refeito,
  com programa em andamento. Abre os Ajustes e não causa dano.
- **Export sem dados.** No primeiro uso, "Exportar backup" já aparece e exporta um arquivo vazio. Inofensivo.
- **Navegador, troca de documento.** Um `open` logo depois de outra página, ou um "voltar" que atravessa para um
  carregamento anterior da página, mostrou "Couldn't open the app data." até um `reload`. Acontece só no web, quando
  dois documentos disputam o banco OPFS; no iPhone não existe esse caminho. Por isso as medições de navegação ficaram
  dentro de um único carregamento, com o `history` registrado.
- **Receita do T13.** O questionário refeito teve 16 telas de pergunta com as respostas escolhidas (o contador diz
  "de 13"; algumas perguntas são condicionais).

## Evidências

Servidor subido por mim uma vez por cenário. Sessão `f7` do `agent-browser`, em 390 × 844 e 375 × 667. Os números
estão nos critérios; em resumo:

- **Export.** Um arquivo `habit-rpg-2026-11-10.habitrpg.json` por toque duplo, 11 tabelas, `schemaVersion` 6,
  contagens iguais às do banco, card com "Último backup exportado em 10 de nov. de 2026.".
- **Import.** Resumo com "1 ciclo", datas do ciclo, "2 conclusões" no arquivo contra "3 conclusões" no app;
  substituir devolveu Dia 1, "70/160 XP" e "0 days".
- **Recusas.** Corrompido, outro formato, referência quebrada, versão 99 e as cinco formas erradas da validação nova,
  todas com o texto certo e o banco igual.
- **Erro de gravação.** `skips` renomeada: "Não foi possível salvar. Tente de novo." e nada mudou.
- **Apagar tudo.** A1 em pt-BR, só `language` em `settings`, 0 lembretes.
- **Ciclo novo.** Dois programas, XP total 70, Insight com as cinco quests novas; no Dia 67, "Start a new cycle".
- **Lembrete.** Dia 8 sem card, Dia 9 com card; 8 dias com "Último backup há 8 dias.", 7 dias sem card.

Screenshots em `docs/features/backup-settings/test/e2e/` (descartados pelo `.gitignore`), de
`01-primeiro-uso-en-390.png` a `12-ajustes-backup-ptbr-390.png`. Cópias em `.context/screens/`:
`f7-ajustes-backup-ptbr-390.png`, `f7-resumo-import-ptbr-390.png`, `f7-apagar-confirmacao-dupla-ptbr-375.png` e
`f7-hoje-lembrete-backup-ptbr-375.png`.

## Roteiro manual no iPhone (P10 a P12)

Depois do merge, `pnpm install` (três dependências novas) e `pnpm start`. No Expo Go, com o programa que já está no
aparelho:

1. Perfil → Ajustes → "Exportar backup". A folha de compartilhamento abre (I1). Escolher "Salvar em Arquivos" e
   salvar no iCloud Drive. No app Arquivos, o nome é `habit-rpg-<data>.habitrpg.json`, sem `.json.json` (I2). O card
   passa a "Último backup exportado em <hoje>.".
2. Abrir o arquivo no Arquivos e conferir que é JSON com `"format": "habit-rpg-backup"`.
3. Anotar o Dia N, o XP e a sequência da Hoje.
4. Ajustes → "Importar backup" e cancelar o seletor: nada muda e nenhum erro aparece (I4).
5. Ajustes → "Apagar tudo" → "Sim, quero apagar" → "Apagar definitivamente". O app abre a primeira pergunta.
6. Tocar "Já usou o app? Restaurar um backup", depois "Importar backup", e escolher o arquivo do passo 1 no seletor
   (I3). Conferir o resumo e tocar "Substituir tudo". A Hoje volta com o Dia N, o XP e a sequência do passo 3 (I5).
7. Repetir os passos 1, 5 e 6 com o app em English ao exportar e em português ao importar: depois de substituir, o
   app inteiro fica em inglês (I6).
8. Com o VoiceOver ligado, passar pelos cards de backup, refazer e apagar: cada botão é lido pelo rótulo (I8).
9. Na F9, exportar no Expo Go, instalar o build de desenvolvimento e importar o arquivo nele (I7, P12).

Nunca versionar o arquivo real: ele tem o histórico do aparelho.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | Feito no navegador (T21 e erros). No iPhone, os textos vêm dos mesmos dicionários. |
| iPhone SE × padrão | Feito no navegador (T20, E1). |
| Primeiro uso × programa em andamento | Feito: banco vazio (T18), Dias 1, 8, 9, 15 e 67, dois ciclos. |
| Com × sem dados de saúde | A F7 não lê saúde; o programa veio com `baseline: null`. |
| Navegador × Expo Go | Tudo acima com a porta de arquivos em memória; folha, seletor e arquivo real só no roteiro (I1 a I7). |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio).
- Subi `CI=1 pnpm web --clear` três vezes: `ok` (PIDs 33480 → 33508), `shareError` (33964 → 33968) e `pickError`
  (35937 → 35941). Antes de cada troca e no fim, `kill -TERM` no PID raiz e nos filhos.
- A queda de sessão aconteceu com o servidor `ok` de pé. Na retomada, nenhum dos dois PIDs existia e nada escutava
  na 8081. O primeiro `lsof` da troca de cenário acusou o PID 33703, que era o Chrome do `agent-browser` conectado
  como cliente, não um servidor; a checagem passou a usar `-sTCP:LISTEN`.
- No fim, `lsof -nP -iTCP:8081 -sTCP:LISTEN` vazio e nenhum `expo start` ou `pnpm web` vivo. Sessão `f7` fechada com
  `close --all`.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Recusas das checagens novas e aceite de item sem `rampSteps` | Fechada: 11 testes novos em `backupFormat.test.ts`. |
| Ida e volta com semanas gravadas pelo `ReviewRepository` | Fechada: 1 teste novo em `BackupRepository.test.ts` e a medida no navegador (E3). |
| `useEraseAll`, `backupLock`, `useImportBackup` | Fechada no navegador (E1, E2, E5, T19). Continua sem teste unitário, como o `AGENTS.md` prevê para hook. |
| Plural N de ciclos na tela | Aberta só no navegador: coberta pelo teste "resumo de um backup com dois ciclos"; a passada viu 0 e 1. |
| Fixtures `life-reset-run-1/2` | Fora de escopo: P1 aberta; a F7 não muda planner nem progressão. |
| Folha, seletor, SQLite nativo, Hermes, VoiceOver | Abertas: roteiro P10 a P12 (I1 a I8). |

## Estado alterado

Só no banco do navegador da sessão `f7`, descartado ao fechar. Os arquivos de backup ficaram na porta em memória e
no `localStorage` dessa sessão; nenhum foi gravado em disco. Nenhum dado de saúde real. Os únicos arquivos alterados
fora de `docs/` são os dois testes citados acima.
