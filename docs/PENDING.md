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
  Atualizar; depois `xcodebuild -version`.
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
  já vem antes no `PATH`; confira a ordem no seu terminal com `which -a pnpm`.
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

- [ ] **Gerar as artes extras: classes, fases, medalhas e faixas de nível** — origem: prototipação de telas · quando: quando o gerador de imagem liberar de novo (nenhuma spec espera por elas)
  Por quê: as 32 cenas de quest, a cena de celebração e as 4 telas do onboarding já existem, mas faltam 20 imagens
  extras. São 8 retratos de classe (lotes 9 e 10), 4 cenas de fase (lote 11), 4 medalhas de streak (lote 12) e
  4 retratos de faixa de nível (lote 13). Sem elas, as telas usam o que já existe: o rosto da folha do personagem
  no Perfil e na tela de nível, e cenas de quest nas telas de fase. Como: copiar o prompt de cada lote da seção
  "Artes extras" de `docs/design/art-prompts.md`, anexar a folha do personagem (menos nas medalhas) e trazer a
  imagem para a conversa dizendo o número do lote. Os quadros são recortados e salvos em `docs/design/scenes/`.
  Para conferir: `ls docs/design/scenes/` mostra `rebuilder.webp`, `phase_foundation.webp`, `streak_7.webp` e
  `tier_1.webp`, entre outros.

## Feito

- [x] **Gerar as ilustrações e ligar cada uma no registro** — origem: `illustrations` · quando: depois do merge da F8
  Por quê: a F8 entregou o encaixe (componentes de cena, registro, ícones dos pilares e o guia em
  `assets/README.md`), mas nenhuma imagem, porque o ciclo não tinha gerador de imagem autorizado. Sem isso, os
  cards da Hoje continuam lisos, as telas do onboarding ficam com o fundo escuro de sempre e o sinal de pronto da
  spec `illustrations` ("todos os cards da Hoje têm cena; texto legível no iPhone SE") fica aberto. Como:
  1. Escolha o gerador de imagem e confira que a licença permite uso pessoal do que ele gera.
  2. Gere a folha do avatar com o prompt do `assets/README.md` e escolha uma. Reescreva o `[AVATAR]` do README
     para descrever o personagem escolhido e salve a folha em 1024 × 1024 como
     `assets/illustrations/reference/avatar.webp`.
  3. Para cada uma das 32 quests e das 4 telas, junte o prompt base, o `[AVATAR]`, a cena da tabela e o
     complemento do formato. Se a ferramenta aceitar, mande a folha do avatar como imagem de referência. Recorte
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
