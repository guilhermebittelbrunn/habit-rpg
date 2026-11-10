# Critérios de Aceite (Checklist)

Feature `backup-settings` (F7, Backup e ajustes). Status de cada item: ✅ verificado e correto, ❌ falha, 🔒 não
verificado (só no iPhone ou fora da passada). Entre parênteses, o instrumento usado. T1 a T22 são os critérios da
§10.0 do `analyze/plan.md`; E1 a E7 vêm da lista "Verificar no `/test`" do `review/review.md` e das lacunas de teste
herdadas; I1 a I8 são o roteiro manual do iPhone (P10 a P12). Textos de tela aparecem entre aspas, como o app mostrou.

Servidor `EXPO_PUBLIC_MOCK_BACKUP_SCENARIO=<ok|shareError|pickError> EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=granted
CI=1 pnpm web --clear`, sessão `f7` do `agent-browser` em 390 × 844 e 375 × 667. O programa foi criado pela receita
de console da F6 (`water`, `social_media`, `wake_on_time` e `reading`). A porta de arquivos foi lida e preparada pelo
`getBackupFiles()` de `src/features/backup/files/index.web.ts`, o banco pelo `openDatabase()` e os lembretes pelo
`listScheduled()`. Os cliques nos botões foram feitos pelo DOM (`click()` no elemento visível com o rótulo), o que
também serviu para os toques repetidos. As datas foram recuadas pelas consultas da §10 do plano, com `completions` e
`xp_ledger` junto.

- [x] ✅ **T1. Exportar** (navegador)
  Ajustes → "Export backup" com dois `click()` seguidos: `listShared()` com 1 arquivo, `habit-rpg-2026-11-10.habitrpg.json`.
  O texto abre como JSON com `format` `habit-rpg-backup`, `schemaVersion` 6 e 11 tabelas. Contagens do arquivo
  iguais às do banco (1 resposta sem rascunho, 1 perfil, 1 programa, 4 quests, 1 semana, 2 conclusões, 4 linhas de
  XP). `settings` sem `last_backup_at`. O card passou a "Last backup exported on Nov 10, 2026." e `last_backup_at`
  ficou gravado com o mesmo instante de `exportedAt`. Com o idioma escolhido nos Ajustes, o arquivo leva só
  `language` (`[{"key":"language","value":"en",...}]`).

- [x] ✅ **T2. Exportar com erro** (navegador, `shareError`)
  "Couldn't export the backup. Try again." e, em pt-BR, "Não foi possível exportar o backup. Tente de novo.", com
  `role="alert"`. `listShared()` vazio, `last_backup_at` continuou nulo e o card manteve "Nenhum backup exportado
  ainda.".

- [x] ✅ **T3. Importar válido e cancelar** (navegador)
  Exportei com 2 conclusões, concluí "Ler" (3 conclusões) e preparei o arquivo. O resumo mostrou "NO ARQUIVO",
  "Backup de 10 de nov. de 2026", "1 ciclo", "Ciclo atual: de 10 de nov. de 2026 a 14 de jan. de 2027", "2
  conclusões", "Última conclusão em 10 de nov. de 2026", "70 XP" e, em "NO APP AGORA", "3 conclusões". "Cancelar"
  fechou o resumo e o banco seguiu com 3 conclusões e 7 linhas de XP.

- [x] ✅ **T4. Importar válido e substituir** (navegador)
  Antes do export, o cabeçalho era Dia 1, "70/160 XP", sequência "0 days"; com a quest a mais, "130/160 XP" e "1
  dia". Depois de "Replace everything", o app foi para `/today` com Dia 1, "70/160 XP" e "0 days", e o banco voltou
  a 2 conclusões. Voltar pelo navegador, com os Ajustes abertos a partir do Perfil, levou à Hoje (`/today`), sem
  resumo e sem questionário. O registro do `history` mostrou o porquê: o `dismissAll()` volta uma entrada e o
  `replace` troca `/profile` por `/` e depois por `/today`.

- [x] ✅ **T5. Apagar e importar** (navegador)
  Depois de apagar tudo, a A1 mostrou "Used the app before? Restore a backup"; o link abriu os Ajustes sem os cards
  de refazer e apagar. Importar o arquivo exportado antes devolveu a Hoje com Dia 1, "70/160 XP" e "0 days". Voltar
  pelo navegador levou à Hoje.

- [x] ✅ **T6. Corrompido** (navegador)
  `text.slice(0, 200)`: "This file is damaged or isn't a backup from the app." / "Este arquivo está corrompido ou
  não é um backup do app.". Sem resumo, contagens iguais.

- [x] ✅ **T7. Inválido** (navegador)
  `{ "format": "other" }` e `completions[0].program_id = 999`: "This file isn't an app backup that can be restored.
  Nothing was changed." / "Este arquivo não é um backup do app que dê para restaurar. Nada foi alterado.". Sem
  resumo, contagens iguais.

- [x] ✅ **T8. Versão futura** (navegador)
  `schemaVersion: 99`: "This backup comes from a newer version of the app. Update the app and try again." / "Este
  backup veio de uma versão mais nova do app. Atualize o app e tente de novo.". Contagens iguais.

- [x] ✅ **T9. Cancelar e erro ao ler** (navegador, `ok` e `pickError`)
  Sem arquivo preparado, "Import backup" não abriu resumo nem alerta. Com `pickError`: "Não foi possível abrir o
  arquivo. Tente de novo." e "Couldn't open the file. Try again.", banco igual.

- [x] ✅ **T10. Erro ao gravar** (navegador)
  Arquivo com 1 conclusão (resumo "1 conclusão", "35 XP") contra 2 no app; `ALTER TABLE skips RENAME TO skips_off`;
  "Substituir tudo" mostrou "Não foi possível salvar. Tente de novo." e o resumo continuou aberto. As 11 contagens e
  o `last_backup_at` ficaram iguais aos de antes. A tabela foi restaurada em seguida.

- [x] ✅ **T11. Apagar tudo** (navegador)
  Em pt-BR, "Apagar tudo" → "Cancelar" no passo 1 voltou ao passo 0. "Apagar tudo" → "Sim, quero apagar" → dois
  `click()` em "Apagar definitivamente": o app abriu a A1 ("Como está sua vida agora?"), as 10 tabelas ficaram
  vazias, `settings` só com `language = pt-BR`, a tela seguiu em pt-BR e `listScheduled()` ficou vazio (64 antes).
  "Cancelar" no passo 2 voltou ao passo 0 nas medições do E1.

- [x] ✅ **T12. Refazer e descartar** (navegador)
  Dois `click()` em "Retake the questionnaire": uma linha de rascunho (`payload` `{}`), A1 sem nenhuma opção marcada.
  Voltar pelo navegador mostrou nos Ajustes "You started retaking the questionnaire." com "Continue" e "Discard new
  answers". "Discard" deixou 0 rascunhos e o card voltou ao botão de refazer. O Perfil continuou com o programa de
  antes (70 XP).

- [x] ✅ **T13. Refazer até o fim** (navegador)
  Respondi as 16 telas, passei por ponto de partida, perfil, se-então e revisão do plano e toquei duas vezes em
  "Start the program". A Hoje abriu no Dia 1. `programs` com 2 linhas (ids 1 e 3); as 2 conclusões e os 70 XP do
  primeiro continuam com `program_id` 1; 0 rascunhos. O Perfil mostrou "TOTAL XP 70" e "70/160 XP". O Insight
  mostrou só as quests do programa novo (Beber água, Limite de redes sociais, Acordar no horário, Na cama no horário,
  Meditar) e "Done: 0 · Not done: 0". Voltar pelo navegador passou por Ajustes (sem rascunho), Perfil e Hoje, sem
  cair no questionário.

- [x] ✅ **T14. Depois do Dia 66** (navegador)
  Recuo de 70 dias e semana 10 marcada como revisada: a Hoje mostrou "66/66", "Program complete", "The 66 days are
  over. To keep going, retake the questionnaire and start a new cycle; your history, XP and level stay." e "Start a
  new cycle". Dois `click()` abriram a A1 com um rascunho só; voltar levou à Hoje.

- [x] ✅ **T15. Lembrete de backup** (navegador)
  Sem `last_backup_at`: Dia 8, sem card; Dia 9, "You haven't exported a backup yet." / "Você ainda não exportou um
  backup." com "Fazer backup". O botão abriu os Ajustes; exportar e voltar fez o card sumir. Com `last_backup_at` de
  8 dias: "Último backup há 8 dias." / "Last backup 8 days ago."; com 7 dias, sem card.

- [x] ✅ **T16. Lembretes depois de cada operação** (navegador)
  Depois do import, a lista passou a ter `daily:reading:2026-11-10` (a quest não concluída no arquivo), 64 itens.
  Depois de apagar, 0. Depois do ciclo novo, 64 itens com `water`, `social_media`, `in_bed_on_time`, `meditate` e
  `wake_on_time` (antes: `water`, `social_media`, `reading`, `wake_on_time`).

- [x] ✅ **T17. Idioma do arquivo** (navegador)
  Arquivo exportado com o app em en (`language = en`), app trocado para pt-BR, importado: o banco ficou com `en`, a
  Hoje abriu em inglês ("DAY", "Today") e o seletor marcou "Change language to English" com `aria-checked="true"`.

- [x] ✅ **T18. Primeiro uso** (navegador)
  Contexto novo do navegador, banco vazio, en: a A1 mostrou "Used the app before? Restore a backup"; os Ajustes
  abriram só com idioma, lembretes, horários e backup. Em pt-BR, depois de apagar: "Já usou o app? Restaurar um
  backup", Ajustes sem "Refazer o questionário" e "Apagar tudo", e importar levou à Hoje (Dia 8 do arquivo).

- [x] ✅ **T19. Toque repetido** (navegador)
  Dois `click()` em "Exportar backup": 1 arquivo. Dois em "Substituir tudo": uma importação, sem alerta, banco igual
  ao arquivo. Dois em "Apagar definitivamente": sem alerta, banco vazio. Dois em "Refazer o questionário": 1
  rascunho. Dois em "Start the program": 1 programa novo. Dois em "Start a new cycle": 1 rascunho.

- [x] ✅ **T20. Telas pequenas** (navegador, 375 × 667)
  `scrollWidth` 375 nos Ajustes com o passo 2 de apagar aberto, com o resumo do import aberto (en) e na Hoje com o
  card de backup. Menor botão com 44 × 44 px; nenhum texto com `scrollWidth` maior que `clientWidth`. Na Hoje do Dia
  15, com a revisão adiada, "Review now" fica em y 275 a 319 e "Back up now" em 429 a 473, os dois dentro dos 667 px,
  com a revisão acima.

- [x] ✅ **T21. Idiomas** (navegador)
  Ajustes, resumo, confirmações, lembrete, link da A1, botão do Dia 67 e os cinco `errors.BACKUP_*` vistos nos dois
  idiomas, sem chave crua. Plurais de conclusões: "Nenhuma conclusão" / "No completions", "1 conclusão" / "1
  completion", "2 conclusões" / "2 completions". Ciclos: "Nenhum ciclo" / "No cycles", "1 ciclo" / "1 cycle" (o
  plural N de ciclos só tem teste unitário). Dias: "8 dias", "8 days ago", "9 days ago". Datas no idioma: "10 de nov.
  de 2026" e "Nov 10, 2026". Os botões aparecem na árvore de acessibilidade com o nome do rótulo ("Export backup",
  "Erase everything", "Back up now", "Used the app before? Restore a backup").

- [x] ✅ **T22. Revisão pendente no arquivo** (navegador)
  Arquivo exportado no Dia 8 com a semana 1 por revisar, importado sobre um programa no Dia 1: depois de "Replace
  everything" o app abriu `/review` com "Week 1 review" e "Nov 3 to Nov 9".

## Itens da revisão

- [x] ✅ **E1. Posição dos botões na confirmação dupla** (navegador, `getBoundingClientRect`)
  Medido nos quatro casos. Esperado: topo de "Cancelar" ≥ topo de "Sim"; topo do botão final > base de "Sim".

  | Tela | "Sim" (topo / base) | "Cancelar" (topo) | Botão final (topo) |
  |------|---------------------|-------------------|--------------------|
  | en 390 | 797 / 841 | 827 | 879 |
  | pt-BR 390 | 775 / 819 | 805 | 857 |
  | pt-BR 375 | 598 / 642 | 628 | 680 |
  | en 375 | 598 / 642 | 628 | 680 |

  Um segundo toque no "Sim" cai em "Cancelar" ou no espaço acima dele, nunca no botão final.

- [x] ✅ **E2. Toques rápidos na confirmação dupla** (navegador)
  Três `click()` em "Apagar tudo" e dois em "Sim, quero apagar", nos quatro casos do E1: o passo 2 aparece uma vez e
  as 11 contagens ficam iguais.

- [x] ✅ **E3. Ida e volta com a semana 2 gravada pela revisão** (navegador e unit)
  Revisão da semana 1 confirmada pela tela: `plan_weeks` com as semanas 1 e 2 (Ler caiu para 4×). Exportar e
  importar o próprio arquivo: o resumo abriu, "Replace everything" funcionou e o despejo das 10 tabelas de dados saiu
  idêntico. Teste novo em `BackupRepository.test.ts`.

- [x] ✅ **E4. Validação mais estrita** (navegador e unit)
  Item de semana sem `days`, com `"days":[7]` e com chave `"note"`, `anchor_times` `{"brunch":"12:00"}` e
  `{"wake_up":"7h"}`: os cinco mostraram o texto de `BACKUP_INVALID` nos dois idiomas, sem resumo, banco igual.
  `{"lunch":"12:00"}` abriu o resumo: `lunch` é uma das oito âncoras de `ANCHORS`, então o arquivo é válido e a
  recusa esperada na lista do orquestrador não procede. Testes novos em `backupFormat.test.ts`.

- [x] ✅ **E5. Trava entre cards** (navegador)
  Com o resumo aberto, o card de backup troca "Exportar" e "Importar" pelo resumo; não há como exportar no meio. Com
  o passo 2 aberto, `click()` em "Export backup" e em "Erase for good" no mesmo tique: 1 arquivo exportado, nada
  apagado, nenhum alerta. Na ordem inversa: tudo apagado, nenhum arquivo novo.

- [x] ✅ **E6. Voltar pelo navegador (T4 e T13)** (navegador)
  Vindo do Perfil e vindo de "Restaurar um backup", depois de importar, apagar e confirmar o ciclo novo: nenhum
  retorno cai no resumo ou no questionário dentro do mesmo carregamento da página.

- [x] ✅ **E7. Lacunas de teste herdadas** (unit)
  9 recusas e 2 aceites novos em `backupFormat.test.ts` e 1 ida e volta em `BackupRepository.test.ts`. Mutação:
  afrouxar `isWeekItems` e tirar a checagem de âncora derrubou 7 dos casos novos.

## Só no iPhone

- [ ] 🔒 **I1. Folha de compartilhamento do iOS** abre ao exportar (P10).
- [ ] 🔒 **I2. Nome no app Arquivos** sem `.json.json` (P10).
- [ ] 🔒 **I3. Seletor de documentos** (Arquivos e iCloud Drive) e leitura do arquivo escolhido (P11).
- [ ] 🔒 **I4. Cancelar o seletor** não mostra erro (P11).
- [ ] 🔒 **I5. Exportar, apagar e importar no SQLite nativo** devolve o mesmo Dia N, XP e sequência (P11).
- [ ] 🔒 **I6. Idioma do arquivo aplicado no Hermes** depois do import (P11).
- [ ] 🔒 **I7. Levar os dados do Expo Go para o build da F9** pelo backup (P12).
- [ ] 🔒 **I8. VoiceOver** lê os botões novos pelo rótulo, inclusive "Apagar definitivamente".
