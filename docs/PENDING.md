# Pendências manuais

O que depende de você **fora do código**: instalar, atualizar, conceder permissão, exportar backup.
Agents escrevem aqui; você marca como feito. O `/observe` lista o que está aberto.

Formato de cada item:

```markdown
- [ ] **<ação>** — origem: `<slug>` · quando: <antes de… / depois de…>
  Por quê: <uma frase>. Como: <passo a passo curto>.
```

## Aberto

- [ ] **Atualizar o Xcode para 26.4 ou mais novo** — origem: `native-healthkit` · quando: antes da F9
  Por quê: o Expo SDK 58 exige Xcode 26.4+ para build nativo; hoje está em 26.2. Como: App Store → Xcode →
  Atualizar; depois `xcodebuild -version`. Conferido em 2026-11-11, 2026-11-13 e 2026-11-14: `xcodebuild -version` ainda mostra 26.2 (build 17C52).
- [ ] **Instalar o Expo Go no iPhone** — origem: `foundation` · quando: antes de rodar a F0
  Por quê: até a F9 o app roda dentro dele. Como: App Store → "Expo Go"; mesma rede Wi-Fi do Mac.
- [ ] **Abrir a F0 no Expo Go** — origem: `foundation` · quando: depois de instalar o Expo Go
  Por quê: o navegador não mostra fonte nativa, barra de status nem o SQLite do iPhone. Como: `pnpm start`,
  ler o QR com a câmera e conferir as três abas, o tema escuro, as fontes próprias e a barra de status clara.
- [ ] **Conferir no iPhone que o idioma sobrevive a fechar o app** — origem: `foundation` · quando: junto com o item acima
  Por quê: a persistência no SQLite nativo nunca foi medida, só no OPFS do navegador. Como: Ajustes → English,
  fechar o Expo Go por completo (deslizar para cima no seletor de apps), reabrir e ver os textos em inglês.
- [ ] **Conferir o idioma do primeiro uso no iPhone** — origem: `foundation` · quando: junto com os itens acima
  Por quê: o app escolhe o idioma pelo aparelho quando não há nada salvo. Como: apagar o app do Expo Go (ou os
  dados dele), abrir com o iPhone em inglês e ver en; com o iPhone em outro idioma, ver pt-BR.
- [ ] **Trocar o pnpm x86_64 pelo arm64** — origem: `foundation` · quando: quando for conveniente
  Por quê: `~/.local/bin/pnpm` é um binário x86_64 que roda sob Rosetta e vem antes do `/opt/homebrew/bin/pnpm`
  no `PATH`; por causa dele o `package.json` precisa de `pnpm.supportedArchitectures`. Como: apagar ou renomear
  `~/.local/bin/pnpm`, conferir `which pnpm` → `/opt/homebrew/bin/pnpm` e rodar `pnpm install`. Conferido em
  2026-11-09: o binário x86_64 continua em `~/.local/bin/pnpm`, mas no shell dos agents o `/opt/homebrew/bin`
  já vem antes no `PATH`; confira a ordem no seu terminal com `which -a pnpm`. Conferido de novo em 2026-11-11 e
  2026-11-13: sem mudança. Em 2026-11-14 o binário continua x86_64 (`file ~/.local/bin/pnpm`), e no shell dos agents
  a ordem inverteu: `which -a pnpm` mostra `~/.local/bin/pnpm` antes de `/opt/homebrew/bin/pnpm`, então os gates
  desta data rodaram com o pnpm x86_64 (10.23.0), sem erro.
- [ ] **Transcrever as gravações 1 e 2 do Life Reset** — origem: `rules-engine-profile-catalog` · quando: quando puder; as três subtarefas do épico `rules-engine` saíram sem elas (a última, `rules-engine-progression-xp`, em 2026-11-09)
  Por quê: as fixtures `life-reset-run-1/2` precisam das respostas dadas em cada gravação e do plano da semana 1
  observado, e nada disso está no repositório. Como: para cada gravação, anotar a resposta de cada pergunta (A1
  a S11, com a ordem dos toques em V1) e a lista de quests da semana 1 com metas, frequência, dias e horários,
  sem dado de saúde real; se a gravação mostrar a semana 2 em diante ou o XP do dia, anotar também (metas,
  XP por conclusão, bônus). Salvar o texto em `specs/research/` e avisar no próximo `/cycle`. Sem isso: o
  planner e a progressão continuam testados só contra casos montados à mão, e o primeiro "sinal de pronto"
  da spec `rules-engine` fica aberto, assim como o da `onboarding-questionnaire` ("responder as duas
  sequências das gravações gera os planos esperados"). Para conferir: `ls src/engine/__tests__/fixtures/` mostra
  `life-reset-run-1` e `life-reset-run-2` depois que a tarefa que usar a transcrição terminar.
- [ ] **Abrir o app no Expo Go depois do motor (subtarefa 1)** — origem: `rules-engine-profile-catalog` · quando: depois do merge (opcional)
  Por quê: a migration `0002` (tabelas `answers` e `profiles`) roda no primeiro boot sobre o banco que a F0 criou
  no iPhone. Ela foi medida no `node:sqlite` e no `expo-sqlite` do navegador, mas não no SQLite nativo. Como:
  `pnpm start`, abrir pelo QR e ver a aba Hoje sem tela de erro; o roteiro completo (com o idioma salvo antes)
  está em `docs/features/rules-engine-profile-catalog/test/report.md`. Não precisa de backup: a migration só
  cria tabelas.
- [ ] **Abrir o app no Expo Go depois do planner (subtarefa 2)** — origem: `rules-engine-planner` · quando: depois do merge (opcional; dá para fazer junto com o item acima)
  Por quê: a migration `0003` (tabelas `programs`, `quests_state` e `plan_weeks`) roda no primeiro boot sobre o
  banco que a F0 e a `0002` criaram no iPhone. Ela rodou no `node:sqlite` dos testes e no `expo-sqlite` do
  navegador (no `/test` do planner, `user_version` 3), mas não no SQLite nativo. Como:
  `pnpm start`, ler o QR com a câmera, esperar a aba Hoje carregar. Sem isso: um erro da `0003` no SQLite
  nativo só aparece quando a F2 for testada no aparelho, misturado com o questionário. Para conferir: a aba
  Hoje abre sem a tela de erro de boot ("Não foi possível atualizar os dados do app."), e o idioma salvo antes
  continua aplicado. Não precisa de backup: a migration só cria tabelas.
- [ ] **Abrir o app no Expo Go depois da progressão e do XP (subtarefa 3)** — origem: `rules-engine-progression-xp` · quando: depois do merge (opcional; uma abertura depois do merge do épico cobre este item e os dois acima)
  Por quê: a migration `0004` roda no primeiro boot sobre o banco do iPhone. Ela é a primeira do app que altera
  tabela existente (`ALTER TABLE ... ADD COLUMN` em `programs` e `quests_state`) e cria índices únicos
  parciais em `xp_ledger`, e até agora só rodou no `node:sqlite` dos testes. Como: `pnpm start`, ler o QR com a
  câmera, esperar a aba Hoje carregar. Sem isso: um erro da `0004` no SQLite nativo só aparece quando a F2 for
  testada no aparelho, misturado com o questionário. Para conferir: a aba Hoje abre sem a tela de erro de boot
  ("Não foi possível atualizar os dados do app."), e o idioma salvo antes continua aplicado. Não precisa de
  backup: a migration cria tabelas e acrescenta colunas com valor padrão, sem alterar dado existente.
- [ ] **Fazer o onboarding no Expo Go** — origem: `onboarding-questionnaire` · quando: depois do merge da F2 (cobre também os três itens acima)
  Por quê: a migration `0005` (coluna `answers.is_draft` e o índice `answers_single_draft`) roda pela primeira
  vez no SQLite nativo, e a F2 é a primeira tela que grava programa no iPhone. Safe area, gesto de voltar do
  iOS, radar no `react-native-svg` nativo, fontes nas telas novas e "fechar o app no meio do questionário" só
  dão para conferir no aparelho. Depois do merge da F2, o primeiro boot sem programa abre o questionário na A1,
  não a aba Hoje: para os três itens acima, o "para conferir" passa a ser a A1 abrir sem a tela de erro de
  boot. Como: `pnpm start`, ler o QR com a câmera; responder até a S5; fechar o Expo Go pelo seletor de apps
  (deslizar para cima); reabrir e conferir que o app volta na pergunta seguinte à última respondida, com as
  respostas anteriores; terminar o questionário, trocar uma quest na revisão e tocar em "Começar o
  programa"; fechar e reabrir o app. Sem isso: um erro da `0005` ou da gravação no SQLite nativo só aparece
  no uso real, depois que o programa já deveria ter começado. Para conferir: a retomada abre na pergunta
  certa; depois de confirmar, a aba Hoje abre e reabrir o app não leva de volta ao questionário. Não precisa
  de backup: a `0005` só acrescenta uma coluna com valor padrão e um índice.
- [ ] **Usar a aba Hoje no Expo Go por dois dias seguidos** — origem: `today-screen` · quando: depois do merge da F3 (depois do item acima)
  Por quê: a migration `0006` (tabela `skips`) roda pela primeira vez no SQLite nativo, e a virada de dia com o
  app em segundo plano, o plural e as datas formatadas pelo Hermes, a safe area e o toque com o dedo só existem
  no aparelho. Como: `pnpm start`, ler o QR com a câmera; na Hoje, concluir, desfazer e pular uma quest; marcar
  energia baixa e conferir que as quests com versão mínima pedem só ela; deixar o app aberto em segundo plano
  até o dia seguinte, voltar a ele e conferir que a tela mostra o dia novo como Hoje e o anterior como Ontem,
  ainda com os botões de Concluir. Sem isso: um erro da `0006` ou da virada de dia só aparece no uso real. Para
  conferir: o Dia N do cabeçalho sobe sem fechar o app, e "3 dias" / "1 dia" e a data do navegador aparecem
  formatados no idioma escolhido. Não precisa de backup: a `0006` só cria uma tabela.
- [ ] **Fazer a primeira revisão semanal no Expo Go** — origem: `weekly-review` · quando: no Dia 8 do programa no iPhone, depois do merge da F4 (depois do item acima)
  Por quê: o toque com o dedo nas escalas e nos chips, o rodapé fixo com a safe area, o gesto de voltar do iOS
  entre as notas e o resultado, as datas e o plural no Hermes e a revisão aparecendo ao voltar do segundo plano
  depois da virada da semana só existem no aparelho. Como: `pnpm start`, ler o QR com a câmera; no Dia 8, abrir
  o app e conferir que a revisão da semana 1 aparece antes da Hoje; tocar em "Agora não", marcar algo de ontem
  na Hoje e voltar pelo lembrete ("Revisar agora"); dar as notas, tocar em "Ver resultado", voltar com o gesto
  do iOS e conferir que as notas continuam marcadas; confirmar. Para conferir: a Hoje mostra a semana 2 com as
  metas novas, e o XP do cabeçalho sobe 100 se a semana teve 80% ou mais. Não precisa de backup nem de
  reinstalar: a F4 não tem migration.
- [ ] **Abrir Insight e Perfil no Expo Go** — origem: `insight-profile` · quando: depois do merge da F5 (depois do item acima)
  Por quê: a linha tracejada e o contorno do radar no `react-native-svg` nativo, os dias da semana e as datas
  formatados pelo `Intl` do Hermes, a forma `_zero` do plural no Hermes, o toque com o dedo nos chips do
  histórico e a rolagem com a barra de abas só existem no aparelho. Como: `pnpm start`, ler o QR com a câmera;
  na aba Insight, conferir o radar dos pilares igual ao do resultado do questionário, o radar dos atributos com
  o Dia 1 em contorno e a projeção tracejada em dourado, as colunas do calendário com os dias da semana no
  idioma escolhido, e trocar de quest pelos chips; concluir uma quest na Hoje e voltar ao Insight (os dois
  atributos dela sobem 1); na aba Perfil, conferir nível, XP total, sequência ("0 dias" num dia sem sequência),
  tipo de reset, foco e o botão "Ajustes". Para conferir: nenhum texto cortado nos três quadros do Perfil e
  nenhuma rolagem horizontal no calendário. Não precisa de backup nem de reinstalar: a F5 não tem migration e
  não grava nada.
- [ ] **Ativar os lembretes no Expo Go e conferir que chegam com o app fechado** — origem: `reminders` · quando: depois do merge da F6 (depois do item acima)
  Por quê: o pedido de permissão do iOS, a entrega com o app fechado, o banner com o app aberto, o som e o
  toque na notificação só existem no aparelho; no navegador o app usa uma lista em memória. Como: rodar
  `pnpm install` depois do merge (a F6 traz a dependência `expo-notifications`) e `pnpm start`; ler o QR com a
  câmera; Perfil → Ajustes → ler a explicação e tocar em "Ativar lembretes"; aceitar o pedido do iOS e conferir
  "Lembretes ativos: N agendados."; em "Horários dos momentos", levar "Acordar", pelas setas, para o primeiro
  horário de 15 em 15 minutos que ainda está por vir hoje (ex.: 14:45 se forem 14:38); fechar o Expo Go pelo
  seletor de apps (deslizar para cima) e esperar a notificação de uma quest da âncora Acordar (ex.: "Beber
  água", com a frase "Depois de acordar, eu vou …"); tocar nela e ver o app abrir; com o app aberto, repetir
  com outra âncora e ver o banner aparecer sem som; nos Ajustes do iPhone, desligar as notificações do Expo Go,
  voltar ao app e ver o card dizer que estão desligadas, com o botão "Abrir os Ajustes do iPhone". No fim,
  devolver "Acordar" ao horário que você usa. Sem isso: nenhum lembrete foi entregue de verdade; um erro de
  permissão, de horário ou de texto só aparece no uso real, quando a quest já deveria ter sido lembrada. Para
  conferir: a notificação chega no minuto do horário da âncora, e concluir a quest na Hoje antes desse horário
  faz o lembrete dela não chegar. O aviso amarelo "`expo-notifications` functionality is not fully supported
  in Expo Go" no terminal do Metro é esperado. Não precisa de backup nem de reinstalar o Expo Go: a F6 não tem
  migration e o módulo já vem no Expo Go.
- [ ] **Exportar um backup no iPhone e conferir o arquivo no app Arquivos** — origem: `backup-settings` · quando: depois do merge da F7 (depois do item acima)
  Por quê: a folha de compartilhamento, o nome com que o iOS salva o arquivo e o conteúdo gravado pelo
  `expo-file-system` só existem no aparelho; no navegador o app usa uma porta em memória. Como: rodar
  `pnpm install` depois do merge (a F7 traz `expo-file-system`, `expo-sharing` e `expo-document-picker`) e
  `pnpm start`; ler o QR com a câmera; Perfil → Ajustes → "Exportar backup"; na folha, "Salvar em Arquivos" →
  "No Meu iPhone"; abrir o app Arquivos, conferir o nome `habit-rpg-AAAA-MM-DD.habitrpg.json` (sem
  `.json.json`), tocar no arquivo e ver o JSON com `"format": "habit-rpg-backup"`. Para conferir: de volta ao
  app, os Ajustes mostram "Último backup exportado em <hoje>" e o card de backup some da Hoje. Não precisa de
  backup nem de reinstalar o Expo Go: a F7 não tem migration e os três módulos já vêm no Expo Go.
  Regra de uso, a partir daqui: exporte um backup antes de apagar o app, antes de reinstalar um build vencido
  (7 dias na conta gratuita) e antes de instalar uma versão com migration nova. Nunca ponha um backup real no
  repositório: ele carrega o baseline de saúde (o `.gitignore` já ignora `*.habitrpg.json` e `backups/`).
- [ ] **Apagar tudo e importar o backup no iPhone** — origem: `backup-settings` · quando: logo depois do item acima, com o arquivo já salvo no Arquivos
  Por quê: o seletor de documentos do iOS, a leitura do arquivo escolhido e a gravação no SQLite nativo só
  existem no aparelho. Como: anotar o Dia N, o XP e a sequência do cabeçalho da Hoje; Ajustes → "Apagar tudo" →
  "Sim, quero apagar" → "Apagar definitivamente"; na primeira pergunta, tocar em "Já usou o app? Restaurar um
  backup"; "Importar backup" e escolher no Arquivos o arquivo do item acima; conferir o resumo e tocar em
  "Substituir tudo". Só apague depois de ver o arquivo no Arquivos. Sem isso: a volta dos dados nunca foi feita
  no aparelho, e um erro só apareceria no dia em que o backup fosse necessário. Para conferir: a Hoje volta com o
  mesmo Dia N, XP e sequência, e os Ajustes mostram "Lembretes ativos: N agendados.".
- [ ] **Levar os dados do Expo Go para o build de desenvolvimento pelo backup** — origem: `backup-settings` · quando: antes de abrir pela primeira vez o build da F9
  Por quê: o banco do Expo Go fica dentro do Expo Go; o build de desenvolvimento é outro app no iPhone e começa
  vazio. Como: no Expo Go, Ajustes → "Exportar backup" → salvar no Arquivos; instalar o build da F9; na primeira
  pergunta, "Já usou o app? Restaurar um backup" e importar o arquivo. Para conferir: o build abre na Hoje com o
  mesmo Dia N, XP e sequência do Expo Go.
- [ ] **Abrir a Hoje com as cenas no Expo Go** — origem: `quest-card-scenes` · quando: depois do merge da `quest-card-scenes`
  Por quê: o navegador não mostra três coisas que só existem no iPhone: o cinza da quest feita (feito com
  `mixBlendMode`, que no iOS vira `compositingFilter`), a ação "Pular" do VoiceOver e a fluidez da rolagem com
  imagens. Como:
  1. `pnpm start`, ler o QR com a câmera e abrir a Hoje.
  2. Rolar a lista inteira: todo card com cena, personagem à direita, texto legível e rolagem sem engasgo.
  3. Concluir uma quest: a cena deve ficar cinza e escura. Se ficar só escura, com a cor ainda visível, anotar que o
     `mixBlendMode` não funcionou no iPhone.
  4. Segurar o texto de um card: a folha de pular sobe de baixo. Escolher um motivo, tocar em "Pular" e desfazer pelo
     botão do card na aba Puladas.
  5. Com o VoiceOver ligado, focar o texto do card, deslizar para cima ou para baixo até a ação "Pular …" e ativar;
     a dica lida deve ser "Toque e segure para pular".
  6. Ver de perto se alguma cena parece borrada. Só `walk_run` tem 1200 px de largura; as outras 31 têm cerca de
     760 px, para um card de cerca de 1074 px físicos num iPhone de 390 pt. Anotar as borradas, para gerar de novo
     em 1200 × 800.
  7. Ajustes → "Refazer o questionário": as 4 telas com fundo; trocar de pergunta e ver se o fundo pisca. Não
     confirmar o plano no fim: voltar e tocar em "Descartar respostas novas", porque confirmar abre um ciclo novo.
  Sem isso: o cinza da quest feita, o Pular para quem usa VoiceOver e a nitidez das cenas nunca foram vistos no
  aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para conferir: os 7 passos sem anotação. Não precisa de
  backup nem de reinstalar o Expo Go: a feature não tem migration nem módulo novo.
- [ ] **Usar a Hoje nova no Expo Go** — origem: `today-visual` · quando: depois do merge da `today-visual` (dá para fazer junto com o item acima)
  Por quê: o navegador não mostra o driver nativo das animações, o `Modal` do iOS sobre a barra de abas, o "reduzir
  movimento" do iOS nem o VoiceOver. Como:
  1. `pnpm start`, ler o QR com a câmera e abrir a Hoje pela primeira vez no dia: a folha de energia sobe de baixo,
     cobre a barra de abas e não encosta no indicador de início do iPhone.
  2. Tocar fora da folha: ela fecha. Fechar o Expo Go por completo (deslizar para cima no seletor de apps) e abrir de
     novo: a folha não volta no mesmo dia.
  3. Tocar no selo "Check-in" e escolher "Baixa": o selo fica laranja e aparece o aviso "Hoje vale o mínimo". Tocar
     em "Voltar ao plano normal".
  4. Concluir uma quest: o botão pula, o "+XP" sobe sem engasgo e o card vai para Feitas.
  5. Ajustes do iPhone → Acessibilidade → Movimento → ligar "Reduzir movimento". Concluir outra quest: sem pulo e sem
     "+XP", o card vai direto para Feitas. Desligar depois.
  6. Segurar o texto de um card: a folha de pular abre. Escolher um motivo e tocar em "Pular".
  7. Com o VoiceOver ligado, abrir a folha de pular e fazer o gesto de escape (dois dedos em Z): a folha fecha. No
     check-in, as opções são anunciadas como botões de opção.
  8. Num iPhone pequeno, ou com o texto maior, conferir que os selos do topo quebram linha sem corte.
  9. Fechar a folha e reabrir pelo selo de energia algumas vezes: a folha e o véu têm de começar a aparecer logo depois
     do toque e subir. A folha só aceita toque quando termina de subir (cerca de 350 ms); anotar se a espera incomoda
     ou se ela aparece pronta, sem subir.
  Sem isso: a fluidez das animações, a folha sobre a barra de abas, o "reduzir movimento" e o VoiceOver nunca foram
  vistos no aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para conferir: os 9 passos sem anotação. Não
  precisa de backup nem de reinstalar o Expo Go: a feature não tem migration nem módulo novo (a chave
  `checkin_prompted_on` entra na tabela `settings`, que já existe).
- [ ] **Usar a tela da quest no Expo Go** — origem: `quest-detail` · quando: depois do merge da `quest-detail` (dá para fazer junto com os dois itens acima)
  Por quê: o navegador não tem barra de status, recorte da tela, gesto de voltar do iOS, VoiceOver nem o driver
  nativo do "+XP". Como:
  1. `pnpm start`, ler o QR e abrir a Hoje. Tocar no texto de um card: a tela da quest abre com a cena por trás da
     barra de status e o botão de voltar abaixo do relógio, sem encostar no recorte.
  2. Rolar até o fim: o rodapé com Concluir e "Pular hoje" fica acima do indicador de início.
  3. Arrastar da borda esquerda para a direita: volta para a Hoje.
  4. Abrir de novo e tocar em Concluir: o "+XP" sobe sem engasgo e a Hoje volta com a quest em Feitas.
  5. Abrir outra quest, tocar em "Pular hoje", escolher um motivo e "Pular": volta para a Hoje com a quest em Puladas.
  6. "Ver histórico": o mês aparece inteiro, sem corte nas colunas; as setas trocam de mês.
  7. Com o VoiceOver: focar o texto de um card, ouvir a dica "Toque para abrir a quest. Toque e segure para pular.",
     tocar duas vezes para abrir, voltar e usar o rotor para achar a ação "Pular …".
  8. Segurar o texto de um card sem VoiceOver: abre a folha de pular, sem abrir a tela da quest.
  Sem isso: a tela da quest nunca foi vista no aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para
  conferir: os 8 passos sem anotação. Não precisa de backup nem de reinstalar o Expo Go: a feature não tem migration
  nem módulo novo.
- [ ] **Ver as celebrações no Expo Go** — origem: `celebrations` · quando: depois do merge da `celebrations` (dá para fazer junto com os três itens acima)
  Por quê: o navegador não tem barra de status, recorte da tela, "Reduzir movimento" do iOS, VoiceOver nem o driver
  nativo das animações, e duas `Modal` abertas ao mesmo tempo se comportam diferente no iOS. Como:
  1. `pnpm start`, ler o QR e abrir a Hoje com uma quest faltando. Concluir a última: o "+XP" sobe e "Dia completo"
     abre cobrindo a tela inteira, com a cena por trás da barra de status e o botão acima do indicador de início.
  2. Tocar em "Continuar", fechar o Expo Go pelo seletor de apps e abrir de novo: nada abre.
  3. Desfazer a última quest e concluir de novo: o XP volta e "Dia completo" não abre.
  4. No dia em que passar de nível: "Subiu de nível" com o brilho e os raios girando sem engasgo, o rosto e o selo
     entrando e o texto sem sobrepor o rosto (num iPhone menor, conferir também).
  5. Ajustes do iPhone → Acessibilidade → Movimento → Reduzir movimento ligado: concluir a última quest de outro dia;
     a tela aparece sem fade e os raios ficam parados. Desligar depois.
  6. Com o VoiceOver: a tela anuncia o título primeiro, a cena e o rosto não são lidos, e o gesto de escape (dois dedos
     em Z) fecha como o botão.
  7. Abrir uma quest pela Hoje e concluir pela tela dela sendo a última do dia: a Hoje volta e "Dia completo" abre por
     cima, sem piscar.
  8. Quando uma revisão graduar uma quest: "Hábito formado" abre depois de confirmar, com a cena da quest.
  9. No primeiro dia da semana, antes do check-in de energia: confirmar a revisão que gradua uma quest. "Hábito
     formado" abre sozinho e a folha do check-in só sobe depois de fechar a última celebração.
  Sem isso: as celebrações nunca foram vistas no aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para
  conferir: os 9 passos sem anotação. Não precisa de backup nem de reinstalar o Expo Go: a feature não tem migration
  nem módulo novo, e as duas imagens novas vão no bundle do Metro.
- [ ] **Ver as boas-vindas e o pedido de lembretes no Expo Go** — origem: `onboarding-polish` · quando: depois do merge da `onboarding-polish` e da `celebrations` (dá para fazer junto com os quatro itens acima)
  Por quê: o navegador não tem o pedido de notificação do iOS, a máscara do `react-native-svg` no iOS, o
  `defaultSource` nativo, o gesto de voltar nem o VoiceOver. Como:
  1. **Antes de tudo, exporte um backup** (Ajustes → Exportar backup) e confira o arquivo no app Arquivos. Os passos 2
     e 4 apagam os dados do app.
  2. `pnpm start`, ler o QR. Ajustes → Apagar tudo. O app abre nas boas-vindas: o personagem aparece de corpo
     inteiro, com as bordas laterais e os pés sumindo no céu, e sobe e desce devagar. Com "Reduzir movimento" ligado
     no iPhone, fica parado. Na base do céu, atrás do título, não pode aparecer uma linha clara. Tocar duas vezes rápido em "Começar": abre só a primeira pergunta. No navegador, o
     segundo toque caiu no link "Já usou o app? Restaurar um backup", que fica no mesmo lugar, e abriu os Ajustes; no
     iPhone a animação de entrada deve segurar esse toque.
  3. Responder as perguntas olhando o fundo: ele não pode piscar ao trocar de pergunta nem ao entrar em Apple Health,
     resultado e plano.
  4. O pedido de lembretes só aparece se o iOS nunca perguntou ao Expo Go. Se você já ativou os lembretes do app (item
     da `reminders`), a tela é pulada, e isso está certo. Para ver a tela, apague e reinstale o Expo Go e refaça os
     passos 2 e 3 (a reinstalação zera a permissão; os dados do app somem junto, por isso o backup do passo 1).
     Confirmar o plano, ler a tela, tocar em "Ativar lembretes", aceitar o pedido do iOS e chegar na Hoje do Dia 1.
     Ajustes → "Lembretes ativos".
  5. Na tela de lembretes, tentar voltar com o gesto da borda esquerda: não deve voltar à revisão do plano.
  6. Com o VoiceOver: o personagem é lido pela descrição; os números 01 a 03 não são lidos, só as frases.
  7. Importar o backup do passo 1 (Ajustes → Importar backup) e conferir que o histórico voltou.
  Sem isso: as boas-vindas e o pedido de lembretes nunca foram vistos no aparelho, e o `/test` só pode marcar esses
  pontos como 🔒. Para conferir: os 7 passos sem anotação. A feature não tem migration nem módulo novo.
- [ ] **Ver a revisão nova no Expo Go** — origem: `review-polish` · quando: depois do merge da `review-polish`, junto com o item das celebrações (confirmar a revisão abre as celebrações)
  Por quê: o navegador não tem barra de status, recorte da tela, VoiceOver, "Reduzir movimento" do iOS nem o
  `Modal` nativo da folha de decisão. Como:
  1. `pnpm start`, abrir no Expo Go num dia em que a revisão está pendente (Dia 8, 15…).
  2. Abertura: a cena de `plan_day` vai até o topo, atrás da barra de status; o texto e os tiles ficam legíveis;
     "Agora não" só aparece no dia seguinte ao fim da semana.
  3. Tela da revisão: a faixa do topo fica atrás da barra de status sem cobrir o título; as faixas dos cards mostram
     a cena certa.
  4. Com uma quest abaixo de 25% por 2 semanas: tocar na linha da decisão abre a folha subindo de baixo. Com o
     VoiceOver, a linha é anunciada como botão ("Decidir sobre …") e cada opção como rádio, com o subtítulo como
     dica; o gesto de escape fecha a folha.
  5. Com "Reduzir movimento" ligado, a folha aparece sem subir.
  6. Num dia sem "Agora não", tocar duas vezes rápido em "Começar a revisão": abre a revisão e nada é gravado (o
     segundo toque cai em "Confirmar revisão"). Voltar leva à abertura.
  Sem isso: a revisão nova nunca foi vista no aparelho, e o `/test` só pode marcar esses pontos como 🔒. Para
  conferir: os 6 passos sem anotação. Não precisa de backup nem de reinstalar o Expo Go: a feature não tem
  migration nem módulo novo, e nenhum dado novo é gravado.

- [ ] **Ver o Insight e o Perfil no Expo Go** — origem: `insight-profile-polish` · quando: depois do merge da `insight-profile-polish`, junto com o item das celebrações
  Por quê: o navegador não mostra a borda tracejada nativa do iOS, o recorte do avatar na tela 3x, o "Texto Maior"
  do iOS nem o VoiceOver. Como:
  1. `pnpm start`, abrir no Expo Go com um programa de pelo menos dois dias.
  2. Insight: a barra de hoje aparece tracejada; concluir uma quest na Hoje e voltar faz a barra subir.
  3. Se alguma quest estiver abaixo de 80% na semana, a linha laranja abre a tela da quest, e o voltar retorna ao
     Insight. Dois toques rápidos na linha abrem uma tela só.
  4. Perfil: o rosto calmo do personagem aparece nítido e centrado no círculo, sem pedaço de outro rosto na borda.
  5. Ajustes do iPhone → Acessibilidade → Tela e Tamanho do Texto → Texto Maior no máximo: as linhas de quest e de
     pilar quebram sem cortar, e os três tiles do Perfil continuam legíveis.
  6. Com o VoiceOver, cada linha é lida inteira ("Meditar: 2 de 5 feitas, 40%, a mais baixa da semana…"), a linha
     laranja é anunciada como link e o gráfico de barras é lido como uma frase só.
  Sem isso: o `/test` só pode marcar esses pontos como 🔒. Para conferir: os 6 passos sem anotação. Não precisa de
  backup nem de reinstalar o Expo Go: a feature não tem migration, módulo novo nem imagem nova.

- [ ] **Ver o diálogo do refazer e o card do Apple Health no Expo Go** — origem: `settings-polish` · quando: depois do merge da `settings-polish` (dá para fazer junto com o item das boas-vindas da `onboarding-polish`)
  Por quê: o navegador não tem o VoiceOver, o "Reduzir movimento" do iOS nem o `Modal` nativo fechando enquanto a
  pilha abre a tela seguinte. Como:
  1. `pnpm start`, ler o QR, ir ao Perfil, rolar até o fim e tocar em "Ajustes".
  2. Ver o card "Apple Health" com "Simulado" e a frase dos dados simulados.
  3. Tocar em "Refazer o questionário": o diálogo sobe e aparece sobre o véu. "Cancelar" fecha, e o card continua
     igual.
  4. Abrir de novo e tocar em "Refazer": o diálogo some e abre a tela de boas-vindas, sem o diálogo por cima. Voltar
     aos Ajustes e tocar em "Descartar respostas novas" para deixar tudo como estava.
  5. Abrir de novo e dar dois toques rápidos em "Refazer": abre uma tela de boas-vindas só, e um voltar leva aos
     Ajustes. Tocar em "Descartar respostas novas".
  6. Com o VoiceOver: o diálogo é anunciado pelo título, o foco não sai dele, e o gesto de escape (dois dedos em Z)
     fecha sem mudar nada.
  7. Com "Reduzir movimento" ligado (Ajustes do iPhone → Acessibilidade → Movimento): o diálogo aparece parado, sem
     subir.
  8. Com "Texto Maior" no máximo (Ajustes do iPhone → Acessibilidade → Tela e Tamanho do Texto): a caixa não encosta
     na barra de status, o texto que passar rola dentro dela e os dois botões continuam alcançáveis.
  Sem isso: o `/test` só pode marcar esses pontos como 🔒. Para conferir: os 8 passos sem anotação. Não precisa de
  backup: cancelar não grava nada, e os passos 4 e 5 são desfeitos pelo "Descartar".

- [ ] **Conferir no iPhone o início no futuro e a virada para o Dia 1** — origem: `journey-summary` · quando: depois do `/test` da `journey-summary`, no Expo Go
  Por quê: o navegador não mede o relógio real, a virada de dia com o app aberto nem a hora em que o primeiro
  lembrete chega. Como: terminar o onboarding escolhendo amanhã no resumo da jornada e ver a Hoje com "Começa
  amanhã" e as quests do Dia 1 sem o check; deixar o app aberto até passar da meia-noite (ou abrir na manhã
  seguinte) e ver a Hoje no Dia 1 com o check ativo. Para chegar ao resumo com um programa em andamento é preciso
  refazer o questionário, e isso troca o programa atual na hora; faça só se aceitar recomeçar. Sem isso: o
  comportamento antes do Dia 1 fica provado só no motor e no navegador. Para conferir: nenhum lembrete chega no dia
  da escolha, e o primeiro chega no Dia 1, na hora da âncora da quest.

- [ ] **Gerar a fila de refação: sombras de junk food, álcool e procrastinação e brasões dos pilares** — origem: `vice-shadows` · quando: quando o gerador de imagem liberar (não bloqueia nada)
  Por quê: a fila RPG chegou em 2026-11-16 com 35 artes aproveitáveis, mas o item 4 repetiu as sombras erradas
  e os brasões vieram com texto escrito. Faltam 4 imagens. Como: numa conversa nova do gerador, colar o prompt
  da seção "Fila de refação (prompt mestre 3)" de `docs/design/art-prompts.md` e escrever `próximo` a cada vez
  que o limite liberar; trazer as imagens dizendo o número do item. Para conferir: `ls docs/design/scenes/rpg/`
  mostra `vice_alcohol_weak.webp` e `pillar_body.webp`. A cena da esteira (`treadmill`) é avulsa, com a folha do personagem
  anexada; o prompt está em "Cena da esteira", no mesmo arquivo.

- [ ] **Refazer a cena `phase_consolidation`** — origem: `art-milestones` · quando: quando o gerador de imagem liberar (não bloqueia nada)
  Por quê: as 28 artes extras chegaram em 2026-11-12, mas na `phase_consolidation` o personagem saiu com uma faixa
  escura sobre os olhos. Até ser refeita, a tela da consolidação usa `phase_building`. Como: na conversa da fila
  automática (`docs/design/art-prompts.md`), escrever `redo 6 panel 3`, ou gerar a cena avulsa com o prompt de
  cena única e a descrição do quadro 3 do lote 11. Depois de salvar a arte refeita, copiar
  `docs/design/scenes/extras/phase_consolidation.webp` para `assets/illustrations/extras/`, importar o arquivo em
  `src/features/illustrations/scenes.ts` e trocar o `null` de `phase_consolidation` no `EXTRA_ART` pelo import, na
  mesma mudança: o teste do registro reprova arquivo copiado com a entrada ainda em `null`. Para conferir: o rosto
  aparece inteiro em `docs/design/scenes/extras/phase_consolidation.webp`, e a tela "Consolidação" (Dia 45) mostra a
  arte nova no lugar de `phase_building`.
- [ ] **Refazer a cena `cycle_end` com o personagem no terço de baixo** — origem: `art-milestones` · quando: quando o gerador de imagem liberar (não bloqueia nada)
  Por quê: na tela de fim do ciclo a cena ocupa a altura inteira, e o rosto do personagem, que está entre 20% e 28%
  da altura da arte, fica atrás do rótulo e do título. Mudar o foco não desloca a arte nessa proporção. Como: gerar a
  cena avulsa com o prompt de cena única e a descrição do quadro 4 do lote 11 de `docs/design/art-prompts.md`,
  acrescentando `character small in the lower third of the frame, open sky in the upper half`. Salvar em
  `docs/design/scenes/extras/cycle_end.webp` e copiar por cima de `assets/illustrations/extras/cycle_end.webp`; o
  registro já importa esse arquivo. Para conferir: na tela de fim do ciclo (Dia 67, depois da revisão da semana 10),
  a 390 × 844 e a 375 × 667, o rosto aparece abaixo do texto ou entre os blocos, sem nada escrito por cima.
- [ ] **Reexportar as medalhas de streak com fundo `#0C0A08`** — origem: `art-milestones` · quando: quando for conveniente (opcional)
  Por quê: o fundo das quatro medalhas é um quase preto mais escuro que o do app (`rgb(7, 5, 4)` contra
  `rgb(12, 10, 8)`); na tela do marco aparece um quadrado de 200 pt levemente mais escuro, com as faíscas cortadas na
  borda reta. No Perfil a medalha já sai em recorte redondo. Como: num editor de imagem, trocar o fundo quase preto de
  `assets/illustrations/extras/streak_7.webp`, `streak_14.webp`, `streak_30.webp` e `streak_50.webp` por `#0C0A08`,
  sem mexer no desenho, e salvar em webp com o mesmo tamanho (616 × 616). Para conferir: na tela do marco o quadrado
  some contra o fundo.

- [ ] **Terminar o questionário que estiver pela metade antes de abrir a versão nova** — origem: `questionnaire-v2` · quando: antes de abrir no Expo Go a versão com a `questionnaire-v2`
  Por quê: o rascunho gravado pela versão 1 do questionário é descartado na leitura, e o questionário recomeça da
  primeira pergunta. Como: se o app estiver no meio do questionário, responder até o fim na versão atual antes de
  atualizar. Sem isso: as respostas parciais se perdem e é preciso responder de novo; nenhum programa é afetado.
  Para conferir: depois de atualizar, o app abre na Hoje (com programa) ou nas boas-vindas, sem erro.
- [ ] **Não refazer o questionário entre a `questionnaire-v2` e a `engine-baseline-frequency`** — origem: `questionnaire-v2`, `engine-baseline-frequency` · quando: do merge da `questionnaire-v2` até o merge da `engine-baseline-frequency`
  Por quê: as duas features dividem a versão 2 do questionário, e hoje estão na mesma branch; o risco só existe se
  uma for publicada sem a outra. Uma resposta gravada na versão 2 com o B2 antigo
  obriga a `engine-baseline-frequency` a criar a versão 3 e um segundo passo de conversão. Como: não usar
  "Refazer o questionário" nos Ajustes nem apagar os dados do app nesse intervalo. Sem isso: a próxima feature
  precisa tratar um formato a mais de resposta. Para conferir: no banco do aparelho, nenhuma linha de `answers`
  com `questionnaire_version = 2` antes da `engine-baseline-frequency` entrar. Conferido em 2026-11-12: as duas
  entraram juntas em `main` na PR #4 (`3f0689d`, `git show --stat 3f0689d`), então a janela de risco não chegou a
  abrir. Pode marcar como feito.
- [ ] **Conferir no iPhone as opções em frase com o texto grande do iOS** — origem: `questionnaire-v2` · quando: depois de abrir a versão nova no Expo Go
  Por quê: o navegador não reproduz o tamanho de texto do iOS, e as frases mais longas (B1 "Quero mais energia no
  dia e um sono melhor", C2, S6) quebram em duas linhas. Como: Ajustes do iPhone → Acessibilidade → Tela e Tamanho
  do Texto → Texto Maior no máximo; ao refazer o questionário (item abaixo), escolher Saúde e Mental em A2 e olhar
  B1, C2 e S6. Sem isso: o `/test` marca esse ponto como 🔒. Para conferir: nenhuma opção corta texto nem
  encosta no selo de ordem, e o botão "Continuar" continua alcançável.
- [ ] **Refazer o questionário para usar as respostas múltiplas e os dias de treino (opcional)** — origem: `questionnaire-v2`, `engine-baseline-frequency` · quando: quando quiser, depois do merge da `engine-baseline-frequency`
  Por quê: o plano em andamento não muda sozinho; as respostas antigas viram listas de um item, o B2 antigo vira a
  faixa de dias pela posição, e o programa segue com as quests e a semana 1 que já tinha. Como: Ajustes →
  "Refazer o questionário", marcar mais de um mau hábito em D1, até duas respostas em B1, C1, F1 e H1, e em B2 os
  dias por semana que você já treina. Sem isso: nada quebra; a partir da próxima revisão aprovada as quests de
  frequência variável já ganham um dia mesmo nas semanas 1 a 3, mas o treino não parte dos dias que você treina.
  Para conferir: o plano novo mostra as quests de abstinência dos dois primeiros vícios marcados, a quest apontada
  pela primeira resposta de cada área e, com B2 "4 dias ou mais" e academia, o treino de força em 4×.
- [ ] **Conferir no iPhone a fileira de dias do plano com texto grande e no VoiceOver** — origem: `engine-baseline-frequency` · quando: depois de abrir a versão nova no Expo Go
  Por quê: o navegador não reproduz o tamanho de texto do iOS nem o VoiceOver, e a fileira de 7 dias em cada card
  do plano precisa caber em 375 pt e ser lida como um item só. Como: Texto Maior no máximo (Ajustes do iPhone →
  Acessibilidade → Tela e Tamanho do Texto); refazer o questionário com Saúde em A2 e B2 "4 dias ou mais"; na tela
  do plano, olhar a fileira de cada card; depois ligar o VoiceOver e passar o dedo pela fileira. Sem isso: o
  `/test` marca esse ponto como 🔒. Para conferir: as iniciais dos dias não cortam, as 7 células cabem na largura
  do card, e o VoiceOver lê de uma vez algo como "Treino de força, 4 vezes por semana: segunda-feira, …".
- [ ] **Conferir na F9 de onde o treino parte** — origem: `engine-baseline-frequency` · quando: na F9 (`native-healthkit`)
  Por quê: com o Apple Health real, 0 treinos medidos vence o B2 (`currentTrainingDays`, em
  `src/engine/planner/training.ts`), e `workoutsPerWeek` conta treinos, não dias distintos (dois treinos no mesmo
  dia contam 2). Como: no build da F9, com treinos registrados no Apple Health, refazer o questionário com um B2
  diferente do medido e ver o treino de força partir dos treinos medidos; depois decidir se 0 treinos medidos deve
  ceder ao B2. Sem isso: o treino de quem não registra treino no Apple Health começa pela dose. Para conferir: o
  plano novo mostra o treino de força com a frequência dos treinos medidos (arredondada para baixo, no máximo o
  alvo da quest).
  A outra metade deste item, o que fazer com perfis feitos com dado simulado, foi resolvida no código pela
  `health-no-simulated-data` (aguardando merge): o perfil passa a gravar a fonte junto do baseline, a revisão lê
  essa fonte em vez da do provider (`src/features/review/loadReviewInput.ts`), e um perfil antigo, sem fonte, é
  lido como `simulated` e nunca conta como medido, nem depois da F9. Conferido lendo o código em 2026-11-16.
- [ ] **Refazer o questionário para o programa partir dos dias que você já faz cada hábito (opcional)** — origem: `baseline-current-frequency` · quando: quando quiser, depois de abrir a versão com a pergunta "Já faço isso"
  Por quê: a resposta só existe enquanto o plano é montado no onboarding; o programa em andamento não muda. Como:
  Ajustes → "Refazer o questionário"; na tela do plano, tocar em "Já faço isso" em cada quest que você já pratica
  e escolher os dias por semana. Sem isso: nada quebra, o programa atual segue com a semana 1 que já tinha. Para
  conferir: a quest respondida aparece na semana 1 com a frequência escolhida (até o alvo dela) e o mesmo número
  de dias marcados.
- [ ] **Conferir no iPhone o seletor "Já faço isso" com texto grande e no VoiceOver** — origem: `baseline-current-frequency` · quando: depois de abrir a versão nova no Expo Go
  Por quê: o navegador não reproduz o tamanho de texto do iOS nem o VoiceOver, e a fileira de até 8 opções precisa
  caber no card em 375 pt. Como: Texto Maior no máximo (Ajustes do iPhone → Acessibilidade → Tela e Tamanho do
  Texto); refazer o questionário com Saúde e Mente; na tela do plano, abrir "Já faço isso" de uma quest de alvo 7
  (diário ou sol pela manhã) e olhar a fileira; depois ligar o VoiceOver e passar o dedo pelas opções. Para
  conferir: nenhum número corta, cada opção tem pelo menos 44 pt, e o VoiceOver lê cada uma com o nome da quest
  (por exemplo "Meditar: 5 dias por semana") e diz qual está marcada.
- [ ] **Na F9, conferir a sugestão do treino vinda do Apple Health e decidir se ela vence a sua resposta** — origem: `baseline-current-frequency` · quando: na F9 (`native-healthkit`)
  Por quê: até a F9 a sugestão do treino vem do B2; com o Apple Health real, ela passa a vir dos treinos medidos,
  e hoje a resposta que você muda à mão vence o dado medido. Como: no build da F9, com treinos registrados, refazer
  o questionário e ver a sugestão do "Já faço isso" no treino de força; mudar o valor e ver se o plano segue a sua
  resposta. Depois decidir se o dado medido deve vencer ou se o botão deve sumir no treino quando houver dado real.
  Para conferir: a sugestão bate com os treinos dos últimos 30 dias (no máximo o alvo da quest).
- [ ] **Exportar um backup antes de abrir a versão com o contrato** — origem: `milestones` · quando: antes de abrir no Expo Go a versão com a migration 0007
  Por quê: a 0007 acrescenta a coluna `commitment_signed_at` em `programs`. Ela não reescreve dado nenhum, mas a
  regra do repo pede backup antes de toda migration, e um backup exportado pela versão nova não importa na antiga.
  Como: Ajustes → Exportar backup → salvar no Arquivos; só depois abrir a versão nova. Sem isso: se algo der errado
  na migration, não há como voltar ao programa atual. Para conferir: o arquivo exportado aparece no Arquivos com a
  data de hoje.
- [ ] **Conferir no iPhone o contrato e o gesto de assinar** — origem: `milestones` · quando: depois do `/test` da `milestones`, no Expo Go
  Por quê: o navegador não mede o toque longo de verdade, o VoiceOver, o "Reduzir movimento" nem o programa já
  gravado no aparelho. Como: abrir o app com o programa atual e ver se ele abre em "Seu compromisso"; escolher uma
  meta, segurar "Segure para assinar" e soltar antes de 1 s (não assina, a barra esvazia); ligar "Reduzir
  movimento" e repetir (a barra não anima e soltar cedo continua sem assinar); por fim, ligar o VoiceOver e tocar
  duas vezes no botão, o que assina e segue para os lembretes ou para a Hoje. Só há uma assinatura por programa,
  então faça nessa ordem. Sem isso: o `/test` marca esses pontos como 🔒. Para conferir: o toque duplo do
  VoiceOver assina uma vez só, e o rótulo do botão continua legível enquanto a barra passa por baixo dele.
- [ ] **Abrir no Expo Go a versão com a água em passos** — origem: `quantity-progress` · quando: depois do merge da `quantity-progress` (uma abertura cobre também os itens das migrations anteriores)
  Por quê: a migration `0008` cria a tabela `quest_amounts` no primeiro boot sobre o banco do iPhone, e o `/test`
  só mede no `node:sqlite` e no `expo-sqlite` do navegador. Como: `pnpm start`, ler o QR com a câmera, esperar a
  Hoje carregar sem a tela de erro de boot e tocar "+250 ml" na água; fechar o Expo Go por completo (deslizar para
  cima no seletor de apps) e reabrir. Sem isso: um erro da `0008` no SQLite nativo só aparece no uso real. Para
  conferir: depois de reabrir, o card da água mostra o mesmo total. Não precisa de backup: a `0008` só cria uma
  tabela e não toca dado existente; um backup exportado pela versão nova (formato 8) só não abre numa versão
  anterior do app.
- [ ] **Conferir no Expo Go as artes da Hoje, do check-in e da revisão** — origem: `art-today-states` · quando: depois do merge (opcional)
  Por quê: o `/test` mede no navegador; a nitidez na tela 3x, o VoiceOver e a rolagem só aparecem no iPhone. Como:
  `pnpm start` e ler o QR. Na Hoje, abrir a folha de energia pelo selo do cabeçalho e ver se os três rostos são
  reconhecíveis no círculo de 56 pt (no iPhone SE, se tiver); escolher "Baixa" e ver a miniatura do aviso; voltar ao
  plano normal. Concluir as quests do dia e rolar a Hoje até a cena no fim da aba A fazer. Com o VoiceOver ligado,
  conferir que as imagens não são anunciadas. A abertura da revisão só aparece no Dia 8, 15 e seguintes. Sem isso:
  um recorte ruim no rosto ou uma imagem anunciada pelo VoiceOver só aparecem no uso. Para conferir: os três rostos
  inteiros no círculo e nenhuma imagem lida pelo VoiceOver.
- [ ] **Conferir no Expo Go os retratos do personagem e o fundo das boas-vindas** — origem: `art-character-identity` · quando: depois do merge (opcional)
  Por quê: o `/test` mede no navegador; a nitidez dos retratos na tela 3x, o VoiceOver e o fundo das boas-vindas
  sob a ilha dinâmica só aparecem no iPhone. Como: `pnpm start` e ler o QR. No Perfil, ver o retrato da faixa no
  anel e o selo da classe acima do nível, com o rosto reconhecível no círculo de 24 pt. Em Ajustes, "Refazer o
  questionário": olhar as boas-vindas (rosto no topo, texto legível, nada escondido pela ilha dinâmica), responder
  até o resultado e ver o retrato da classe no card do tipo de reset; sair com "Descartar respostas novas", sem
  confirmar o plano novo. Repetir o Perfil e as boas-vindas com o VoiceOver ligado. "Subiu de nível" só aparece
  quando você sobe de nível; quando aparecer, ver se o retrato da faixa está nítido no anel dourado. Sem isso: um
  retrato borrado, um rosto cortado no círculo ou uma imagem anunciada pelo VoiceOver só aparecem no uso. Para
  conferir: retratos nítidos com o rosto inteiro, o texto das boas-vindas fora da ilha dinâmica e o VoiceOver lendo
  o selo como "Tipo" seguido do nome da classe, sem anunciar as imagens.
- [ ] **Exportar um backup antes de abrir a versão com as telas de fase** — origem: `milestones-phases` · quando: antes de abrir no Expo Go a versão com a migration `0009`
  Por quê: a `0009` acrescenta a coluna `phase_shown` à tabela `programs`. Ela não reescreve dado, mas a regra do
  repo pede backup antes de toda migration, e um backup exportado pela versão nova (formato 9) não abre numa versão
  anterior do app. Como: Ajustes → Exportar backup → salvar no Arquivos; depois abrir a versão nova. Se a
  `quantity-progress` entrar junto, o mesmo backup cobre a `0008`. Sem isso: voltar para a versão anterior com os
  seus dados fica sem caminho. Para conferir: o arquivo exportado aparece no app Arquivos antes da primeira abertura
  da versão nova.
- [ ] **Conferir no iPhone a tela da fase com o relógio real** — origem: `milestones-phases` · quando: na primeira abertura do Dia 22 do seu programa (ou na primeira abertura desta versão, se o programa já passou do Dia 22)
  Por quê: o `/test` simula o dia por script no navegador; a primeira abertura real, a volta do segundo plano na
  virada do dia e a `0009` no SQLite nativo não são medidas lá. Como: no Dia 22, abrir o app, fazer a revisão da
  semana 3 e ver a tela "Construção" ao voltar para a Hoje; fechar o Expo Go por completo (deslizar para cima no
  seletor de apps), reabrir e ver que ela não volta. Se o programa já passou do Dia 22 quando esta versão chegar, a
  tela da fase atual aparece uma vez na primeira abertura, com o dia de hoje. Sem isso: uma tela repetida ou perdida
  só aparece no uso real. Para conferir: a tela aparece uma vez e não volta depois de reabrir o app.
- [ ] **Conferir no Expo Go as medalhas de streak, as cenas das fases e a miniatura da fundação** — origem: `art-milestones` · quando: na primeira abertura no Expo Go da versão com esta feature (opcional)
  Por quê: o `/test` mede no navegador; a nitidez das artes numa tela 3x e o VoiceOver só aparecem no iPhone. Como:
  `pnpm start` e ler o QR. Num dia da fundação (Dias 1 a 21), ver na Hoje a miniatura `phase_foundation` à esquerda
  do aviso dourado. Se o contrato do programa atual já foi cumprido, abrir o Perfil e ver a medalha na linha
  "Contrato cumprido"; ligar o VoiceOver e passar o dedo por essa linha. A tela do marco só aparece ao fechar o dia
  que completa o contrato, e a tela "Construção" na primeira abertura a partir do Dia 22; quando aparecerem, olhar a
  medalha e a cena de fundo. Sem isso: uma medalha borrada ou uma imagem anunciada pelo VoiceOver só aparecem no uso.
  Para conferir: medalha, miniatura e cenas sem serrilhado, e o VoiceOver lendo só a frase (por exemplo "Contrato de
  14 dias seguidos cumprido"), sem anunciar imagem.
- [ ] **Conferir o ícone e a abertura no primeiro build de desenvolvimento** — origem: `app-icon-splash` · quando: na F9 (`native-healthkit`), depois de instalar o primeiro build de desenvolvimento
  Por quê: no Expo Go aparecem o ícone e a abertura do próprio Expo Go; o `icon` do `app.json` só entra no
  prebuild. Como: instalar o build, olhar a tela inicial e abrir o app frio. Sem isso: o critério do ícone fica 🔒.
  Para conferir: na tela inicial, o quadrado laranja com a chama escura, sem borda branca; ao abrir, a marca, o nome
  e "66 dias" no fundo escuro antes da Hoje.
- [ ] **Decidir a tela de abertura nativa** — origem: `app-icon-splash` · quando: na análise da F9
  Por quê: sem o `expo-splash-screen`, ninguém viu o que o iOS mostra antes de o JavaScript carregar. Como: no build
  de desenvolvimento, abrir o app frio e olhar se há um clarão branco antes da abertura escura. Se houver,
  `npx expo install expo-splash-screen` e o plugin com `backgroundColor: "#0C0A08"` (o `colors.background`),
  `image: "./assets/icon.png"` e `imageWidth: 120`, mais um caso no `src/ui/__tests__/appIcon.test.ts` que compara
  essa cor com o token. Para conferir: abrir o app frio duas vezes sem ver tela branca.
- [ ] **Ver no iPhone o texto de um lembrete diário** — origem: `app-icon-splash` · quando: depois do merge (opcional)
  Por quê: o Vitest prova o texto, mas a tela bloqueada do iPhone não foi vista. Como: no Expo Go, com os lembretes
  ligados e uma quest na semana 1, mudar nos Ajustes o horário da âncora dela para dois minutos depois e bloquear o
  iPhone. Os lembretes antigos são trocados na primeira abertura, sem reinstalar. Para conferir: o corpo traz a
  versão mínima, por exemplo "Depois de acordar, eu vou fazer 1 flexão.".

- [ ] **Exportar um backup antes de tocar "Começar o próximo ciclo"** — origem: `milestones-next-cycle` · quando: no fim do seu primeiro ciclo, por volta de janeiro de 2027
  Por quê: o app não tem como desfazer o ciclo novo; o backup é o caminho de volta. Como: Ajustes → Exportar backup
  → salvar no Arquivos; depois tocar o botão no resumo do ciclo. Sem ele: se o ciclo novo sair errado, não há como
  voltar ao estado do fim do ciclo 1. Para conferir: o arquivo aparece no Arquivos com a data do dia, antes do toque.
- [ ] **Conferir no iPhone o começo do ciclo seguinte com o relógio real** — origem: `milestones-next-cycle` · quando: na primeira abertura depois do seu Dia 66
  Por quê: o navegador simula o dia por script e não agenda notificação do iOS; a transação no SQLite nativo e o
  VoiceOver também ficam de fora. Como: fazer a revisão da semana 10, ver o resumo, tocar "Começar o próximo ciclo",
  assinar o contrato e conferir na Hoje as quests com as metas atingidas. Nos dias seguintes, ver que as quests que
  seguiram só mandam aviso de resgate, sem lembrete diário. Com o VoiceOver, ouvir a dica de "Refazer o questionário
  antes". Sem isso: o ciclo novo fica provado só no navegador. Para conferir: a Hoje mostra "Dia 1 / 66" sem "Versão
  mínima", e o roteiro completo está em `docs/features/milestones-next-cycle/test/report.md`.
  No mesmo Dia 1 (origem: `cycle-end-polish`), ler o aviso "Fundação" na Hoje e ouvi-lo com o VoiceOver. Por quê:
  as quests que seguiram já pedem a meta cheia, e o aviso passa a dizer isso; o navegador prova o texto, mas não o
  relógio real, a fonte nativa nem o VoiceOver. Sem isso: o corpo novo do aviso fica provado só no navegador. Para
  conferir: se nenhum card mostra o selo "Semana N de 3 com a versão mínima", o corpo começa por "Nenhuma quest de
  hoje está nas 3 primeiras semanas com a versão mínima", aparece inteiro, sem corte, e o VoiceOver lê até "ainda
  conta"; se algum card mostra o selo, o corpo certo é o antigo ("Nas 3 primeiras semanas de cada quest…").
- [ ] **Conferir no iPhone a abertura sem cabeçalho** — origem: `low-findings-sweep` · quando: na próxima abertura a frio no Expo Go
  Por quê: o navegador não reproduz a abertura nativa. Como: fechar o Expo Go, abrir o app com um programa em
  andamento. Sem isso: a correção fica provada só no navegador. Para conferir: nenhuma barra de título acima da marca.
- [ ] **Conferir no iPhone a rolagem até o seletor aberto na tela "Se… então…"** — origem: `low-findings-sweep` · quando: no próximo onboarding no Expo Go
  Por quê: a medida da posição do seletor e a animação da rolagem no iOS não aparecem no navegador. Como: abrir "Já
  faço isso" ou "Mudar o momento" num card do meio parado logo acima do rodapé (mais fácil num iPhone de tela
  pequena), depois num card já à vista e por fim no último card. Sem isso: a rolagem fica provada só no navegador.
  Para conferir: no card do meio a tela rola com animação até os chips ficarem acima de "Revisar o plano"; no card já
  à vista nada rola; no último card a tela vai até o fim, como antes.
- [ ] **VoiceOver na folha de energia com o ícone de reserva** — origem: `low-findings-sweep` · quando: só se a arte de energia sair do pacote
  Por quê: o ícone de reserva só aparece sem a arte, que vai empacotada. Como: com um build sem a arte, abrir a folha
  de energia com o VoiceOver. Sem isso: fica aceito pela leitura do código e pela passada no navegador. Para
  conferir: o VoiceOver lê só o rótulo de cada opção.
- [ ] **Refazer o questionário para tirar o dado simulado do perfil (opcional)** — origem: `health-no-simulated-data` · quando: quando quiser, depois de abrir a versão sem dados simulados
  Por quê: o perfil gravado antes desta versão teve os pilares calculados com passos, treinos e sono inventados pelo
  provider simulado, e eles não são recalculados. Se o programa atual tem a quest "Caminhar", a meta dela também
  partiu dos passos simulados e continua como está. A revisão semanal já ignora esses números. Como: Ajustes →
  "Refazer o questionário", responder tudo e confirmar o plano novo no resumo da jornada. Dá para fazer junto com os
  outros itens de refazer o questionário desta lista. Sem isso: nada quebra, mas o Insight e o Perfil continuam
  mostrando pilares tirados do simulado. Para conferir: no plano do questionário refeito não aparece a quest
  "Caminhar", a de meta em passos ("Caminhar depois de uma refeição" é outra quest e pode aparecer), e, se o plano
  tiver a quest de acordar, o horário dela começa no alvo escolhido em S3.
- [ ] **Conferir no iPhone a revisão semanal de um programa antigo** — origem: `health-no-simulated-data` · quando: na primeira revisão semanal depois de abrir a versão sem dados simulados
  Por quê: o perfil gravado no SQLite do iPhone tem o baseline sem a fonte, e esse caso só foi medido no
  `node:sqlite` dos testes. Como: `pnpm start`, ler o QR com a câmera, abrir o app com o programa em andamento e
  fazer a revisão da semana quando ela abrir. Sem isso: o `/test` marca esse ponto como 🔒. Para conferir: a revisão
  abre sem a tela de erro, nenhuma sugestão nem troca oferece "Caminhar" (a de passos), a quest de acordar não mostra o aviso de
  limite de sono, e o card "Fonte dos dados" nos Ajustes mostra "Nenhuma por enquanto".
- [ ] **Terminar ou descartar o questionário em andamento antes de abrir a versão com B2 para todos** — origem: `exercise-baseline` · quando: antes de abrir a versão nova no Expo Go
  Por quê: o questionário passou para a versão 3, e o app descarta o rascunho gravado por outra versão, inclusive o
  de "Refazer o questionário" dos Ajustes. Como: se houver um questionário pela metade no iPhone, termine-o na versão
  atual antes de rodar `pnpm start` com a versão nova; se não der, aceite recomeçar. Sem isso: as respostas dadas até
  ali somem e o app volta à A1 (ou à Hoje, no caso do refazer). Para conferir: depois de abrir a versão nova, um
  questionário que você já tinha terminado não aparece de novo, e um questionário novo pergunta "Quantos dias por
  semana você se exercita hoje?" logo antes da pergunta de sono (S1), mesmo sem marcar Saúde em A2.
- [ ] **Conferir no iPhone a revisão semanal de um programa antigo com B2 lido como Nenhum** — origem: `exercise-baseline` · quando: na primeira revisão semanal depois de abrir a versão nova (dá para fazer junto com o item da `health-no-simulated-data` acima)
  Por quê: as respostas gravadas na versão 2 sem a área Saúde não têm B2, e o app passa a lê-las com B2 = Nenhum. O
  Vitest prova esse caminho no `node:sqlite`, mas o banco real do aparelho nunca passou por ele. Como: `pnpm start`,
  ler o QR com a câmera, abrir o app com o programa em andamento e concluir a próxima revisão semanal quando ela
  abrir. Sem isso: um erro na leitura das respostas antigas só aparece no uso real, e a revisão fica presa na tela
  de erro. Para conferir: a revisão abre e fecha sem a tela de erro, e a Hoje mostra a semana seguinte; o programa
  em andamento não ganha a quest "Caminhar depois de uma refeição" por causa disso.
- [ ] **Refazer o questionário para usar os dias da semana escolhidos (opcional)** — origem: `weekly-availability` · quando: quando quiser, depois de instalar a versão com a pergunta dos dias
  Por quê: o programa em andamento foi montado sem a pergunta e continua com os 7 dias; as respostas antigas são
  lidas como "todos os dias". Só um questionário novo leva os dias escolhidos para o plano, e ele começa um programa
  novo. Como: Ajustes → exportar o backup, se quiser guardar o programa atual; depois Ajustes → "Refazer o
  questionário" e responder tudo. Dá para fazer junto com os outros itens de refazer o questionário desta lista. Sem
  isso: nada quebra, e as quests de prática continuam podendo cair em qualquer dia. Para conferir: no plano novo, as
  quests de treino, leitura, estudo e meditação marcam só os dias escolhidos no se–então.
- [ ] **Terminar ou descartar o questionário em andamento antes de abrir a versão com os dias da semana** — origem: `weekly-availability` · quando: antes de abrir a versão nova no Expo Go
  Por quê: o questionário passou para a versão 4, e o app descarta o rascunho gravado por outra versão. Como: o mesmo
  do item da `exercise-baseline` acima; se as duas versões chegarem juntas, basta fazer uma vez. Sem isso: as
  respostas dadas até ali somem e o app volta à A1. Para conferir: um questionário novo pergunta "Em quais dias da
  semana você consegue praticar seus hábitos?" logo depois da pergunta de rotina (S5).
- [ ] **Conferir no iPhone os atalhos dos dias e os lembretes só nos dias escolhidos** — origem: `weekly-availability` · quando: depois do merge, ao longo da primeira semana do programa novo
  Por quê: a fileira de atalhos e o anúncio do VoiceOver só foram vistos no navegador, e os lembretes locais só
  existem no aparelho. Como: `pnpm start`, ler o QR com a câmera, chegar à pergunta dos dias e conferir que "Dias
  úteis", "Seg, qua e sex" e "Todos" quebram de linha sem cortar texto na fonte nativa; com o VoiceOver ligado, tocar
  num atalho e ouvir "selecionado"; montar o plano com seg, qua e sex e acompanhar os lembretes por uma semana. Sem
  isso: um corte de texto ou um lembrete fora dos dias só aparece no uso real. Para conferir: nenhum lembrete de
  quest de prática chega em terça, quinta, sábado ou domingo; água e redes continuam todos os dias.
- [ ] **Salvar a cena da esteira e pedir a ligação dela no app** — origem: `exercise-modality-treadmill` · quando: depois de gerar a cena pelo item "Gerar a fila de refação" acima (não bloqueia nada)
  Por quê: a quest "Esteira em casa" entrou sem cena, e o card e a tela da quest mostram o fundo padrão. A geração da
  imagem já está no item da fila de refação (prompt "Cena da esteira" em `docs/design/art-prompts.md`); este item cobre
  só o que vem depois dela. Como: salvar a arte como `assets/illustrations/quests/treadmill.webp`, com até 100 KB, e
  avisar no próximo `/cycle` para trocar o `null` de `treadmill` em `QUEST_SCENES`
  (`src/features/illustrations/scenes.ts`) pelo import do arquivo. Sem isso: a esteira continua sem arte, sem outro
  efeito. Para conferir: o card da esteira na Hoje mostra a cena no lugar do fundo padrão.
- [ ] **Conferir no iPhone a pergunta da atividade com altura e peso** — origem: `exercise-modality-treadmill` · quando: depois do merge, na primeira vez que responder o questionário na versão nova
  Por quê: o teclado numérico nativo, o recuo da tela quando o teclado abre e a leitura do VoiceOver só existem no
  aparelho; o navegador do `/test` não mostra nenhum dos três. Como: `pnpm start`, ler o QR com a câmera e chegar à
  pergunta "Como foi sua atividade nos últimos 3 meses?"; tocar em Altura e conferir que abre o teclado só de números;
  com o teclado aberto, ver se o campo de peso e o botão Continuar continuam alcançáveis (rolando, se preciso) e se não
  sobra uma faixa vazia grande entre o teclado e o rodapé; ligar o VoiceOver, tocar no campo e ouvir "Altura, em
  centímetros" seguido da faixa aceita. Não precisa digitar seus dados reais: valores de teste servem. Sem isso: um
  campo coberto pelo teclado só aparece no uso real. Para conferir: dá para digitar altura e peso e tocar em Continuar
  sem fechar o teclado à força.
- [ ] **Terminar ou descartar o questionário em andamento antes de abrir a versão com as perguntas de exercício** — origem: `exercise-modality-treadmill` · quando: antes de abrir a versão nova no Expo Go
  Por quê: o questionário passou para a versão 5, e o app descarta o rascunho gravado por outra versão. Como: o mesmo
  dos itens da `exercise-baseline` e da `weekly-availability` acima; se as versões chegarem juntas, basta fazer uma
  vez. Sem isso: as respostas dadas até ali somem e o app volta à A1. Para conferir: um questionário novo pergunta "O
  que você tem em casa para se exercitar?" logo depois da pergunta de quantos dias por semana você se exercita (B2).
- [ ] **Exportar o backup antes de instalar a versão com as perguntas de exercício, caso queira poder voltar atrás** — origem: `exercise-modality-treadmill` · quando: antes de abrir a versão nova no Expo Go (opcional)
  Por quê: respostas gravadas depois da atualização ficam com `questionnaire_version = 5`. Uma versão anterior do app
  não conhece a 5 e recusa essas respostas com `unknown_version`, inclusive num backup exportado depois da atualização.
  A versão nova lê sem problema as respostas antigas, então isso só importa se for preciso reverter. Como: Perfil →
  Ajustes → "Exportar backup" e guardar o arquivo no app Arquivos; se um dia reverter para a versão anterior, restaure esse backup ou refaça o
  questionário. Sem isso: depois de reverter, o programa gravado na versão 5 não abre na versão antiga. Para conferir:
  o arquivo do backup existe com data anterior à atualização.
- [ ] **Salvar as 6 sombras que faltam e pedir a ligação delas no app** — origem: `vice-shadows` · quando: depois de gerar as sombras pelo item "Gerar a fila de refação" acima (não bloqueia nada)
  Por quê: junk food, álcool e procrastinação só têm a sombra forte. Nos estágios enfraquecido e quase vencido, a tela
  da quest mostra essa arte mais apagada. A geração das imagens já está no item da fila de refação; este item cobre só o
  que vem depois. Como: salvar cada arte como `assets/illustrations/vices/vice_<vício>_<estágio>.webp` (`junk_food`,
  `alcohol` ou `procrastination`; `weak` ou `fading`), com até 100 KB, e avisar no próximo `/cycle` para trocar o
  `null` de cada uma em `VICE_ART` (`src/features/illustrations/viceArt.ts`) pelo import do arquivo. Sem isso: as três
  sombras continuam com a arte forte apagada, sem outro efeito. Para conferir: com 7 conclusões seguidas de "Sem
  álcool", a tela da quest mostra a sombra enfraquecida própria, com opacidade cheia.
- [ ] **Conferir no iPhone a sombra da pornografia** — origem: `vice-shadows` · quando: depois do merge, se "Pornografia" estiver marcada no questionário
  Por quê: as três artes da sombra (`vice_porn_strong`, `vice_porn_weak`, `vice_porn_fading`) foram conferidas no
  computador e não têm nudez nem conteúdo sexual, mas o tamanho e o recorte na tela do aparelho só aparecem no iPhone.
  Como: `pnpm start`, ler o QR com a câmera, abrir a quest "Sem pornografia" e olhar a sombra; se ela entrar em resgate,
  conferir também a arte `vice_relapse` no aviso da Hoje. Sem isso: uma arte que pareça imprópria no aparelho só aparece
  no uso real. Para conferir: a sombra mostra o vulto encapuzado com a tela no lugar do rosto, e nada que você não
  queira ver na tela do celular.
- [ ] **Conferir no iPhone o mapa da jornada** — origem: `journey-map` · quando: depois do merge, no Expo Go
  Por quê: as três artes do mapa têm de 164 a 199 KB, mais que as cenas de quest, e o peso, a nitidez e o recorte da
  trilha só aparecem de verdade no aparelho; o VoiceOver também só existe lá. Como: `pnpm start`, ler o QR com a
  câmera, abrir o Insight e rolar a tela inteira; tocar no card "Jornada" e rolar as três regiões; com o VoiceOver
  ligado, parar no card e ouvir a dica. Não precisa de build novo, backup nem permissão. Sem isso: um engasgo na
  rolagem do Insight ou uma trilha cortada fora do recorte só aparece no uso real. Para conferir: a rolagem não
  engasga, a trilha luminosa aparece em cada faixa e o VoiceOver lê o card como link, com "Abre as três regiões da
  jornada".
- [ ] **Conferir no iPhone o seletor de idioma do onboarding** — origem: `language-toggle-fix` · quando: depois do `/test`, no Expo Go ligado ao `pnpm start`
  Por quê: o defeito foi visto no aparelho, e a correção só foi reproduzida em Node e no navegador; VoiceOver, Fast
  Refresh e fechar o Expo Go só existem no iPhone. A spec só fecha depois disto. Como: (1) com o VoiceOver ligado,
  nas boas-vindas o primeiro item lido é "Idioma: Português (Brasil)", com a dica; repetir na `plan-review` e na
  `contract`, onde o seletor vem antes do título; (2) a bandeira dentro do seletor aparece inteira nos dois idiomas;
  (3) abrir a folha e fechar com o gesto de escape do VoiceOver (dois dedos em Z) não troca o idioma; (4) com programa
  e lembretes ligados, refazer o questionário, trocar o idioma na pergunta 1 e terminar: o próximo lembrete chega no
  idioma novo; (5) nas boas-vindas, tocar no seletor por cima da arte abre a folha; (6) na tela do plano, trocar para
  English muda a tela inteira, e fechar o Expo Go por completo e reabrir mantém English; (7) com o app em English,
  salvar uma mudança qualquer em `src/i18n/en.ts` com o `pnpm start` rodando (e desfazer depois): a tela continua em
  English e o selo em "EN". Não precisa de build novo, backup nem permissão. Sem isso: o defeito original (texto em
  português com o selo em "EN") pode continuar no aparelho sem ninguém ver. Para conferir: os sete passos acima
  acontecem como descrito; o roteiro completo está no §8.3 do plano da feature (I1 a I4, LF-T13 a LF-T15).

- [ ] **Exportar um backup antes de abrir a versão com o registro da esteira** — origem: `treadmill-session-log` · quando: antes de abrir no Expo Go a versão com a migration `0010`
  Por quê: a `0010` só cria a tabela `quest_sessions` e não mexe em dado existente, mas a regra do repo pede backup
  antes de toda migration, e um backup exportado pela versão nova (formato 10) não abre numa versão anterior do app
  (`BACKUP_FROM_NEWER_APP`). Como: Ajustes → Exportar backup → salvar no app Arquivos; depois abrir a versão nova.
  Sem isso: voltar para a versão anterior com os seus dados fica sem caminho. Para conferir: o arquivo aparece no
  Arquivos com a data do dia, antes da primeira abertura da versão nova.
- [ ] **Abrir no Expo Go a versão com o registro da esteira** — origem: `treadmill-session-log` · quando: depois do merge
  Por quê: o `/test` mede a `0010` no `node:sqlite` e no `expo-sqlite` do navegador, não no SQLite do iPhone. Como:
  `pnpm start`, ler o QR com a câmera, esperar a Hoje carregar sem a tela de erro de boot, abrir a esteira, tocar em
  "Registrar sessão" e salvar um registro; fechar o Expo Go por completo (deslizar para cima no seletor de apps) e
  reabrir. Sem isso: um erro da `0010` no SQLite nativo só aparece no uso real. Para conferir: depois de reabrir, o
  card "Sessão do dia" mostra o mesmo registro.
- [ ] **Conferir no iPhone a folha de registro da esteira** — origem: `treadmill-session-log` · quando: depois do `/test`
  Por quê: o navegador não tem o teclado `decimal-pad`, o teclado que empurra a folha nem o VoiceOver. Como: na tela
  da esteira, abrir "Registrar sessão", tocar em Velocidade e ver o teclado numérico com a vírgula (ou o ponto) da
  região; digitar "4,5" e conferir que a folha sobe com o teclado sem cobrir o Salvar; com o VoiceOver ligado, ouvir
  "Velocidade, em quilômetros por hora" seguido da dica da faixa. Sem isso: um Salvar escondido atrás do teclado só
  aparece no uso. Para conferir: dá para digitar e salvar sem fechar o teclado, e o VoiceOver lê o nome e a dica de
  cada campo.
- [ ] **Refazer o questionário se quiser a frase nova do acordar no plano atual (opcional)** — origem: `wake-anchor` · quando: depois do merge, se quiser
  Por quê: a regra nova só vale para planos montados depois dela; o plano já confirmado no iPhone guarda a âncora
  antiga, e a revisão semanal e o ciclo seguinte copiam essa âncora. Quem tem a quest de acordar em outro momento
  continua vendo, por exemplo, "Depois do almoço, eu vou levantar às 06:00", na Hoje e no lembrete. Como: Ajustes →
  "Refazer o questionário", marcando Acordar em S11. Custo: começa um ciclo novo no Dia 1, as quests atuais e a
  sequência recomeçam; histórico, XP e nível ficam. Se a frase atual não incomoda, não precisa fazer nada. Para
  conferir: no plano novo, a quest de acordar aparece em Acordar com "Depois de acordar, eu vou levantar às …".
- [ ] **Conferir no iPhone o lembrete da quest de acordar (opcional)** — origem: `wake-anchor` · quando: junto com o item acima
  Por quê: o lembrete diário só aparece com notificação real, e o navegador não mostra. Como: com o plano novo e os
  lembretes ligados, esperar o lembrete da quest de acordar. Para conferir: o texto começa com "Depois de acordar…"
  (ou "After I wake up…" com o app em English).
- [ ] **Conferir a Brasa no iPhone** — origem: `companion` · quando: depois do merge, no Expo Go
  Por quê: o recorte das artes da raposa, a posição do espírito em chama perto do selo de nível e a leitura do
  VoiceOver só aparecem de verdade no aparelho; o navegador mede a geometria, mas não a tela nem o leitor de tela do
  iPhone. Como: (1) `pnpm start` e ler o QR com a câmera; (2) abrir o Perfil e ver, logo abaixo do cabeçalho, o card
  "Companheiro · Brasa" com o filhote (fundação, Dias 1 a 21), a jovem (Dias 22 a 44) ou a adulta (Dia 45 em diante);
  (3) quando aparecer um aviso de resgate na Hoje, olhar a miniatura: numa quest comum, a raposa puxando o cadarço;
  numa quest de vício marcado, a sombra da recaída, como antes; (4) na próxima revisão semanal, a abertura com a capa
  do capítulo da semana (desde a `chapter-covers`; a raposa dormindo no caderno só aparece se faltar a capa); (5) no próximo "Dia completo", o toque de punho ao fundo; (6) no próximo "Subiu de nível", o
  espírito num círculo dourado à direita do retrato, sem cobrir o selo nem os olhos do personagem; (7) com o VoiceOver
  ligado, parar no card do Perfil. Não precisa de build novo, backup nem permissão, e nada fica gravado. Sem isso: um
  recorte que esconda a raposa, um espírito em cima do rosto num iPhone menor ou um card lido em pedaços pelo VoiceOver
  só aparecem no uso real. Para conferir: os seis primeiros passos mostram o que está descrito, e o VoiceOver lê o card
  de uma vez, "Companheiro Brasa. Filhote de raposa." (ou "Companion Brasa. Fox kit." com o app em English).
- [ ] **Refazer as cenas `companion_notebook` e `companion_fistbump` com a raposa no terço de cima** — origem: `companion` · quando: quando o gerador de imagem liberar (não bloqueia nada)
  Por quê: na abertura da revisão e no "Dia completo" a cena é paisagem e ocupa a altura inteira da tela, e o texto
  dessas telas fica na metade de baixo, justo onde está a raposa. Medido no navegador: na revisão sobram as orelhas e o
  topo da cabeça a 390 × 844, e só as pontas das orelhas a 375 × 667; no "Dia completo" o título passa por cima do toque
  de punho e a cauda em chama fica fora do quadro. Mudar o foco não resolve nessa proporção. Como: gerar as duas cenas
  avulsas com o prompt de cena única e as descrições 2 e 3 do "Item 10 — Hero and companion" de
  `docs/design/art-prompts.md`, acrescentando `vertical framing, companion and hero in the upper third of the frame,
  empty dark floor in the lower half`. Salvar em `docs/design/scenes/rpg/companion_notebook.webp` e
  `companion_fistbump.webp` e copiar por cima dos arquivos de mesmo nome em `assets/illustrations/companion/`; o
  registro (`src/features/illustrations/companionArt.ts`) já importa esses arquivos, e o foco de cada cena fica no
  mesmo arquivo. Sem isso: as duas telas mostram a cena nova com a raposa quase toda escondida pelo texto, e a
  presença do companheiro nelas fica só nas orelhas. Para conferir: na revisão semanal e no "Dia completo", a 390 × 844
  e a 375 × 667, a cabeça da raposa aparece inteira acima do título.
  Atualização de 2026-11-18 (`chapter-covers`): a abertura da revisão passou a mostrar a capa do capítulo da semana,
  no espaço acima do texto, e a raposa aparece em todas as capas. A `companion_notebook` só volta a aparecer quando
  falta a capa daquele capítulo. Para a revisão, refazer a cena perdeu quase todo o motivo; o motivo continua inteiro
  para a `companion_fistbump` no "Dia completo".
- [ ] **Conferir no iPhone a quest que saiu na revisão, com o VoiceOver (opcional)** — origem: `closed-days` · quando: na próxima revisão em que você remover uma quest
  Por quê: o navegador não lê a dica do VoiceOver nem mede o toque longo do iPhone (CD-C13 do `/test`, 🔒). Como: (1)
  numa revisão semanal que pergunte por uma quest abaixo de 25% por 2 semanas, salvar removendo essa quest sem tê-la
  concluído no último dia da semana; (2) na Hoje, ir para ontem e tocar e segurar o card da quest removida: a folha de
  pular não abre; (3) com o VoiceOver, parar no card dela e depois no de uma quest ativa do mesmo dia; (4) tocar o card
  da removida. Item registrado pela auditoria do backlog de 2026-11-18, a partir do roteiro em
  `docs/features/closed-days/test/report.md`. Para conferir: a dica da removida é só "Toque para abrir a quest.", a da
  ativa inclui "Toque e segure para pular.", e a tela da removida abre sem concluir nem pular.
- [ ] **Conferir no iPhone a frase da sombra da junk food (opcional)** — origem: `findings-sweep` · quando: quando abrir uma quest de refeição no Expo Go
  Por quê: a frase ficou maior, e a fonte nativa do iPhone pode cortar onde o navegador não corta (FS-C9 do `/test`,
  🔒). Como: com junk food marcada no questionário, abrir "Refeição com proteína e vegetais" pela Hoje e rolar até
  "SOMBRA DA JUNK FOOD"; depois trocar para English nos Ajustes e voltar à quest. Item registrado pela auditoria do
  backlog de 2026-11-18, a partir do roteiro em `docs/features/findings-sweep/test/report.md`. Para conferir: "A
  refeição com proteína e vegetais toma o lugar da junk food: cada dia cumprido enfraquece a sombra." e "A meal with
  protein and vegetables takes the place of junk food: every day you do it weakens the shadow." aparecem inteiras, sem
  reticências.
- [ ] **Conferir os capítulos no iPhone** — origem: `chapter-covers` · quando: depois do merge, no Expo Go
  Por quê: o navegador mede onde a capa fica, mas não mostra o `Image` nativo, o recorte na tela real nem a leitura do
  VoiceOver. Como: (1) `pnpm start` e ler o QR com a câmera; (2) na próxima revisão semanal, ver a capa do capítulo da
  semana no alto, com o texto abaixo dela (num iPhone pequeno, a capa da semana 9 mostra o rosto do
  personagem e deixa a raposa quase fora do quadro, por escolha); (3) com o VoiceOver ligado, conferir que ele pula a capa
  e lê "Capítulo N · semana N fechou", o título e a frase; (4) no Dia 66, depois da revisão da semana 10, ver o fim do
  ciclo com a capa 10 e "Capítulo 10 · Harmonia"; (5) em "Começar o próximo ciclo", ver o epílogo no topo do contrato.
  Os passos 4 e 5 só acontecem no fim de um programa real. Não precisa de build novo, backup nem permissão. Para
  conferir: em nenhuma das três telas o texto fica por cima da capa, e o VoiceOver não para na imagem.
- [ ] **Ler as frases dos capítulos e dizer se alguma deve mudar** — origem: `chapter-covers` · quando: quando puder
  Por quê: as 11 frases (capítulos 1 a 10 e epílogo) foram escritas na análise da feature, porque a spec deixou isso
  em aberto. Como: ler `chapters` em `src/i18n/pt-BR.ts` e `src/i18n/en.ts`, ou percorrer as revisões no app. Para
  conferir: cada frase soa natural nos dois idiomas; as que não soarem viram uma tarefa curta de texto.
- [ ] **Sentir o toque e o háptico do redesign no iPhone** — origem: `ui-campaign-journal` · quando: depois do merge, no Expo Go
  Por quê: o navegador mostra o layout, mas não a vibração nem a sensação da escala sob o dedo. Como: (1) `pnpm start`
  e ler o QR com a câmera; (2) na Hoje, marcar uma quest pelo check: o check dá um pulo, o "+XP" sobe e o iPhone vibra
  leve uma vez; (3) segurar o texto de um card: o card inteiro afunda um pouco; (4) num botão cheio, numa opção do
  check-in e num chip do Pular, ver o afundar e sentir a vibração curta de seleção; (5) abrir uma folha (check-in ou
  Pular) e fechá-la puxando a alça para baixo, devagar por mais de 120 pt e depois com um peteleco rápido; (6)
  fechar o dia e sentir a vibração de sucesso quando a celebração aparece; (7) no contrato, segurar até assinar e
  sentir a vibração média. Para conferir: cada evento vibra uma vez só, nada vibra ao rolar e nenhum toque fica sem
  resposta visual.
- [ ] **Conferir o redesign com "Reduzir movimento" ligado no iPhone** — origem: `ui-campaign-journal` · quando: junto com o item acima
  Por quê: o app troca escala e deslocamento por opacidade quando a preferência está ligada, e o iPhone é o único
  lugar onde a preferência do sistema chega como no uso real. Como: Ajustes do iPhone → Acessibilidade → Movimento →
  Reduzir Movimento; fechar e reabrir o Expo Go; repetir os passos do item acima. Para conferir: botões e cards só
  escurecem ao toque, o check não pula, o "+XP" não aparece, os raios da celebração ficam parados e a folha aparece
  sem subir.
- [ ] **Ver o número do dia da Hoje com "Texto Maior" no iPhone** — origem: `ui-campaign-journal` · quando: junto com o item do toque e do háptico, com o programa no Dia 20 ou depois
  Por quê: o número do dia encolhe para caber ao lado de "/ 66" e das setas, e o navegador não aplica esse ajuste
  nem o tamanho de texto do sistema. Como: (1) app em inglês, aba Hoje; (2) Ajustes do iPhone → Acessibilidade →
  Tela e Tamanho do Texto → Texto Maior, subir dois ou três passos; (3) voltar ao Expo Go e olhar a linha "Day …
  / 66"; (4) se tiver um iPhone de tela pequena (SE ou mini), repetir no tamanho padrão. Para conferir: o número
  aparece inteiro, sem reticências, e não encosta nas setas.
- [ ] **Medir a fluidez das animações num build de release** — origem: `ui-campaign-journal` · quando: depois da F9, quando houver build de desenvolvimento e de release
  Por quê: o Expo Go roda o JavaScript em modo de desenvolvimento, então engasgo de animação ali não prova nada, e a
  fluidez do Reanimated só se julga num build de release no aparelho. Como: gerar o build de release da F9, abrir a
  Hoje, marcar e desmarcar quests seguidas, abrir e arrastar folhas e passar por uma celebração. Para conferir: nenhum
  quadro travado visível no pulo do check, na folha e nos raios da celebração.

## Feito

- [x] **Gerar as ilustrações e ligar cada uma no registro** — origem: `illustrations` · quando: depois do merge da F8
  Por quê: a F8 entregou o encaixe (componentes de cena, registro, ícones dos pilares e o guia em
  `assets/README.md`), mas nenhuma imagem, porque o ciclo não tinha gerador de imagem autorizado. Sem isso, os
  cards da Hoje continuam lisos, as telas do onboarding ficam com o fundo escuro de sempre e o sinal de pronto da
  spec `illustrations` ("todos os cards da Hoje têm cena; texto legível no iPhone SE") fica aberto. Como:
  1. Escolha o gerador de imagem e confira que a licença permite uso pessoal do que ele gera.
  2. Gere a folha do personagem com o prompt do `assets/README.md` e escolha uma. Reescreva o `[AVATAR]` do README
     para descrever o personagem escolhido e salve a folha em 1024 × 1024 como
     `assets/illustrations/extras/character_sheet.webp`.
  3. Para cada uma das 32 quests e das 4 telas, junte o prompt base, o `[AVATAR]`, a cena da tabela e o
     complemento do formato. Se a ferramenta aceitar, mande a folha do personagem como imagem de referência. Recorte
     o resultado para 2,5:1 (quest) ou 9:16 (tela) antes de converter.
  4. Converta e confira o peso. O `brew install webp` só na primeira vez; troque `<id>` e `<tela>` pelo nome da
     tabela do README:

     ```sh
     brew install webp
     cwebp -q 75 -resize 1200 480 entrada.png -o assets/illustrations/quests/<id>.webp
     cwebp -q 75 -resize 1080 1920 entrada.png -o assets/illustrations/onboarding/<tela>.webp
     ls -l assets/illustrations/quests assets/illustrations/onboarding
     ```

     Arquivo acima de 100 000 bytes (quest) ou 250 000 bytes (tela): refaça com `-q 65`.
  5. Ligue cada arquivo em `src/features/illustrations/scenes.ts`: um `import` no topo e o nome no lugar do
     `null` (as telas vão em `ONBOARDING_SCENES`):

     ```ts
     import waterScene from "../../../assets/illustrations/quests/water.webp";
     ```

     e, dentro de `QUEST_SCENES`, `water: waterScene,` no lugar de `water: null,`.
  6. Rode `pnpm test`. Os testes do registro apontam arquivo com nome errado, acima do limite ou sem linha no
     registro, e entrada ligada sem arquivo.
  7. Rode `pnpm web` e abra a Hoje e as telas do onboarding em pt-BR e en.
  8. No Expo Go (`pnpm start`, QR pela câmera): role a Hoje inteira, confira que todo card tem cena e que a rolagem
     não engasga; em Ajustes, "Refazer o questionário", percorra até a revisão do plano para ver as 4 telas, não
     confirme o plano e, de volta aos Ajustes, toque em "Descartar respostas novas" (confirmar abre um ciclo
     novo no Dia 1).

  Para conferir: `pnpm test` verde, nenhum card da Hoje sem cena e o nome da quest legível sobre a imagem no
  menor iPhone que você tiver, sob luz do dia. Se o véu escurecer demais as imagens reais, anote e leve ao próximo
  `/cycle` (a opacidade é provisória). Não precisa de backup nem de reinstalar o Expo Go: a F8 não tem migration
  nem módulo novo. Os arquivos entram num commit `feat(assets)` e o registro num `feat(app)`.
  Feito em 2026-11-10, por outro caminho: a folha do personagem, as 32 cenas (3:2) e as 4 telas do onboarding
  foram geradas fora do ciclo e estão em `docs/design/scenes/`. Ligar as imagens no registro, com o formato 3:2
  em vez de 2,5:1, é a spec `quest-card-scenes`. As artes extras seguem no item "Gerar as artes extras".

- [x] **Copiar as skills globais `brainstorming`, `frontend-design` e `ui-ux-pro-max`** — origem: workflow · quando: antes de gerar as ilustrações (item "Gerar as ilustrações", abaixo)
  Por quê: os agents as citam ao desenhar telas; não são versionadas neste repo e faltam em `~/.claude/skills`
  (conferido em 2026-11-10). A F2 (`onboarding-questionnaire`), a F3 (`today-screen`), a F4 (`weekly-review`)
  e a F5 (`insight-profile`) foram desenhadas sem elas, só com os tokens e os componentes do repo; os cards da
  F7 (`backup-settings`) e o encaixe das imagens e os ícones dos pilares da F8 (`illustrations`) também. Como: `cp -R ~/next-boilerplate/.claude/skills/{brainstorming,frontend-design,ui-ux-pro-max} ~/.claude/skills/`.
  Feito em 2026-11-10: copiadas de `~/next-boilerplate/.claude/skills/` para `~/.claude/skills/`.

- [x] **Instalar o `agent-browser`** — origem: `foundation` · conferido em 2026-11-09
  `agent-browser 0.27.0` em `~/.nvm/versions/node/v22.13.0/bin`, com navegadores baixados.
- [x] **Instalar a skill `humanizer` global** — origem: workflow · conferido em 2026-11-09
  Presente em `~/.claude/skills/humanizer`.
- [x] **Node e pnpm** — origem: `foundation` · conferido em 2026-11-09
  Node `v22.13.0` e pnpm `10.23.0`.
