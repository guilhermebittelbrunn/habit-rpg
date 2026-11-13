# Relatório do `/test`: ícone, abertura e texto das notificações

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida).
Nada foi commitado, nenhuma branch foi criada e o índice não foi tocado: `git diff --cached --stat` mostra só as três
renomeações de outras features que já estavam lá. A passada no navegador foi feita na madrugada de 13/11 (02:15 a
02:35); a sessão caiu por limite logo depois e a rodada foi retomada às 17:03, quando a suíte, o typecheck e a
restauração dos assets foram medidos de novo.

Critérios com status por item: `test/criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
| --- | --- |
| `pnpm test` (antes dos testes novos) | 77 arquivos, 1619 testes, todos passando |
| `pnpm test` (depois, medido de novo às 17:03) | 77 arquivos, 1622 testes, todos passando |
| `pnpm typecheck` | exit 0 |
| `pnpm exec biome check src/ui/__tests__/appIcon.test.ts` | sem erro |
| `pnpm exec vitest run src/engine/__tests__/reminders.test.ts src/ui/__tests__/appIcon.test.ts src/i18n/__tests__/reminderTexts.test.ts src/i18n/__tests__/plurals.test.ts src/i18n/__tests__/parity.test.ts` | 5 arquivos, 61 testes passando (58 antes + 3 novos) |
| `pnpm exec vitest run --config .context/app-icon-splash/vitest.disposable.config.ts` | 3 testes descartáveis passando |

Nenhuma falha, nem nesta feature nem em outra. As fixtures `life-reset-run-1/2` passaram sem mudança.

### Testes criados

Permanentes, em `src/ui/__tests__/appIcon.test.ts` (arquivo novo da feature, ainda não versionado; entra no commit 4
do plano):

- "o ícone não usa cor fora dos tokens em nenhuma notação": lê todo `fill`, `stroke`, `stop-color` e `color` do
  `icon.svg` e exige `colors.accent`, `colors.background` ou `url(#...)`; reprova `style=`, `rgb()`, `hsl()` e hex de 3
  ou 8 dígitos. Fecha a lacuna do teste antigo, que só via hex de 6 dígitos.
- "os pixels de assets/icon.png seguem o SVG e os tokens" e o mesmo para `assets/favicon.png` (`it.each`):
  decodificam o PNG com `node:zlib` (RGBA 8 bits sem entrelaçamento; o teste confere esse formato antes) e conferem o
  canto superior esquerdo igual a `colors.accent`, o inferior direito igual a `accent` com 30% de `background`
  (`APP_MARK_SHADE_OPACITY`) e o centro da chama, (512, 560) escalado, igual a `colors.background`, com alfa 255 e
  tolerância de 2 por canal.

Prova de que os testes pegam o defeito (mutação com backup, restaurada):

| Mutação | Teste antigo | Teste novo |
| --- | --- | --- |
| `fill="white"` na chama do `icon.svg` | "o ícone usa só o laranja e o fundo do tema" passou | "não usa cor fora dos tokens" reprovou |
| `favicon.png` gerado com `sips` de um SVG com `#FF0000` no lugar do laranja | os de tamanho passaram | "os pixels de assets/favicon.png" reprovou |

Descartável, fora da suíte (`.context/app-icon-splash/endToEnd.test.ts`, ignorado pelo git): liga o
`reminderSchedule` ao `buildReminderRequests` com o dicionário real, como o `review.md` sugeriu.

- Flexões, meta 15, semana 1: 20 lembretes diários de 09/11 a 29/11, todos "Depois de acordar, eu vou fazer 1
  flexão." (en "After I wake up, I will do 1 push-up.").
- Água com faltas nos Dias 8 e 9: resgate em 18/11 com `minimal: true`, "Beber água: só o mínimo hoje" / "2 faltas
  seguidas. Hoje a versão mínima já basta: Um copo de água.", e o par em inglês.
- As 21 quests com `minimalAction`, nos dois idiomas: nenhum corpo com chave crua ou `{{`.

## Verificar no `/test` (do `review.md`)

| Item | Veredito |
| --- | --- |
| Abertura (F1) a 390 × 844 e 375 × 667, pt-BR e en, fontes seguradas por CDP | confirmado. Medidas no critério; "66 DIAS" e "66 DAYS" conforme o idioma |
| A correção do `AppOpening`: Hoje, Insight, Perfil e detalhe de quest sem a marca | confirmado. O gradiente `appMarkShade` não apareceu em nenhuma tela fora do boot, com a CPU 6× mais lenta |
| Saída da abertura (F2) | confirmado, com o indicador por uns 70 ms antes da Hoje e das boas-vindas, como o `review.md` previa (decisão 2). Achado A1 sobre o cabeçalho "index" |
| Favicon (F3) | confirmado, com correção: o `.ico` tem 3 imagens (16, 32, 48), não 2 |
| Leitor de tela na abertura | confirmado no navegador: "Carregando…", "Habit RPG", "66 DIAS"; marca fora da árvore. VoiceOver 🔒 |
| Texto do lembrete e do resgate | confirmado pelo Vitest e pelo teste descartável. Tela bloqueada 🔒 (AIS-P3) |
| Lacuna 🟢 das cores do `icon.svg` | fechada pelo teste novo |
| Lacuna 🟢 PNG × SVG | fechada pelo teste novo |
| Ícone na tela inicial e abertura nativa | 🔒 (AIS-P1, AIS-P2) |

## Achados

### A1. Abertura sob um cabeçalho "index" por uns 45 ms (baixa)

Repro: programa em andamento ou primeiro uso, recarregar em `/`. A linha do tempo gravada no DOM mostra, logo depois
do boot, `"/ ; OPENING ; index | Habit RPG | 66 DAYS"` por 45 ms e depois `"/ ; index"` sozinho por 30 ms. Um quadro do
screencast (`test/e2e/06-transicao-cabecalho-index.jpg`) mostra uma barra de cabeçalho no topo e a marca deslocada
para baixo.

Hipótese: o `app/_layout.tsx` não declara `Stack.Screen name="index"`, então a rota `/` usa o cabeçalho padrão do
Stack, com o nome da rota como título. Isso já existia no `HEAD` com o `ActivityIndicator`; com a abertura na rota `/`,
o pulo da marca fica visível. Correção sugerida, fora do escopo do QA: `<Stack.Screen name="index" options={{
headerShown: false }} />`. No Expo Go o cabeçalho nativo também deve aparecer; quanto tempo ele fica depende da
consulta do gate, então vale olhar no roteiro manual (passo 3).

### A2. Indicador por uns 70 ms entre a abertura e a tela seguinte (baixa)

Medido em todo boot: barra de abas e `ActivityIndicator` (`07-transicao-indicador-hoje.jpg`) antes do conteúdo da
Hoje. É a decisão 2 do `review.md`, que pode usar `AppOpening` no carregamento inicial da Hoje se o piscar incomodar.
No navegador é rápido demais para o olho; no iPhone, 🔒.

### Observações (fora do escopo desta feature)

- **`DB_OPEN_FAILED` no navegador depois de navegação de documento inteiro.** Repro: com o app aberto, navegar para
  outra URL do app como documento novo (`Page.navigate` do CDP, `history.back()` que cruza documento, com ou sem a CPU
  mais lenta). Aconteceu 3 vezes nesta passada: o app mostrou "Couldn't open the app data." com "Try again", e o "Try
  again" não resolveu; recarregar resolveu. Seis recargas seguidas (`reload`) não reproduziram. Hipótese não
  verificada: o worker do documento anterior ainda segura o arquivo do SQLite no armazenamento do navegador quando o
  novo abre, e o `openDatabase` não tenta de novo. O `openDatabase` não mudou nesta feature e o iPhone usa o SQLite
  nativo, então o problema é só do web.
- **Troca de idioma no meio da abertura.** Com o idioma salvo diferente do aparelho, o rodapé troca de "66 DAYS" para
  "66 DIAS" uns 300 ms depois de aparecer. Previsto no plano (§8). No iPhone, o banco abre mais rápido.
- **"Um copo de água." com maiúscula no meio da frase do resgate.** O texto é o `quests.water.minimal`, que já existia
  e também é usado como frase solta. Fica como está; registro para uma revisão de copy.

## Evidências

Screenshots em `docs/features/app-icon-splash/test/e2e/` (descartados pelo `.gitignore`; o que prova está escrito
aqui):

- `01-abertura-en-390.png`: fundo escuro, quadrado laranja com sombra para baixo e chama escura no centro, "Habit
  RPG" e "66 DAYS" no rodapé. Sem indicador.
- `02-abertura-en-375.png`: o mesmo no iPhone SE, sem rolagem (altura do documento 667).
- `03-abertura-pt-375.png` e `04-abertura-pt-390.png`: "66 DIAS"; o contêiner com o nome acessível "Carregando…".
- `05-abertura-fontes-reais.jpg`: quadro do screencast com as fontes já carregadas; o nome sai em Unbounded.
- `06-transicao-cabecalho-index.jpg`: achado A1.
- `07-transicao-indicador-hoje.jpg`: achado A2.

Medidas do DOM durante a abertura, a 390 × 844: `svg` 120 × 120 em (135, 308) e chama 64 × 64 em (163, 336), os dois
com ancestral `aria-hidden`; "Habit RPG" em y 452, `font-size` 24 px; rodapé em caixa alta, 11 px, `rgb(163, 154,
140)`; preenchimentos `#FC6A00`, `url(#appMarkShade…)` e paradas `#0C0A08` com opacidade 0 e 0,3. A 375 × 667:
quadrado em (128, 220) e nome em y 364. As medidas batem com o artboard `Splash` (quadrado 120, raio 28, chama 64, gap
24, rodapé com 40 de margem). Brilho e animação ficaram fora do corte (AIS-Q4).

Favicon servido: `GET /favicon.ico` 200, `image/x-icon`, 14 510 bytes, imagens de 16, 32 e 48 px em BMP de 32 bits,
todas com `#fc6a00` no canto superior esquerdo, `#b44d02` no inferior direito e `#0c0a08` no centro da chama. A página
não tem `<link rel="icon">`; o Chrome pediu `/favicon.ico` por conta própria.

O bloco `eXIf` dos dois PNG só guarda espaço de cor e dimensões (lido byte a byte). Não há metadado pessoal.

## Roteiro manual no iPhone

1. **Texto do lembrete (AIS-P3, Expo Go).** Com um programa novo que tenha Flexões ou Beber água e os lembretes
   ligados, deixar passar o horário da âncora "Depois de acordar" sem concluir a quest. Esperado na tela bloqueada:
   título "Flexões", corpo "Depois de acordar, eu vou fazer 1 flexão." Trocar o idioma para inglês nos ajustes,
   reabrir o app e conferir "After I wake up, I will do 1 push-up." no próximo lembrete. Opcional: deixar a quest
   sem fazer dois dias seguidos e conferir o resgate "2 faltas seguidas. Hoje a versão mínima já basta: …".
2. **Abertura no Expo Go.** Fechar o app pelo seletor de apps e abrir de novo pelo Expo Go. Esperado: depois da tela
   do Expo Go, o quadrado laranja com a chama, "Habit RPG" e "66 DIAS" no rodapé, sem o círculo de carregamento.
3. **Transição.** No mesmo teste, ver se surge uma barra de cabeçalho com "index" sobre a abertura (achado A1) e se o
   círculo de carregamento aparece antes da Hoje (achado A2). Se algum dos dois incomodar, registrar.
4. **VoiceOver na abertura.** Com o VoiceOver ligado, abrir o app frio e ouvir o que é lido: esperado "Habit RPG" e
   "66 dias", ou "Carregando…". A marca não deve ser lida.
5. **Ícone (AIS-P1, F9).** Depois do primeiro build de desenvolvimento, olhar a tela inicial: quadrado laranja com a
   chama escura, sem texto e sem borda branca.
6. **Abertura nativa (AIS-P2, F9).** Decidir na análise da F9 se entra o `expo-splash-screen`.

Não há fluxo Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir | Feito |
| --- | --- | --- |
| pt-BR × en | abertura, lembrete, resgate, favicon | navegador e Vitest, os dois idiomas |
| iPhone SE × padrão | abertura | 375 × 667 e 390 × 844 |
| Primeiro uso × programa em andamento | saída da abertura | os dois; o programa criado pelo questionário seguiu intacto (Dia 1) depois de várias recargas |
| Com × sem dados de saúde | não se aplica | a feature não lê saúde |
| Navegador × Expo Go | abertura, notificações, cabeçalho "index" | só navegador; Expo Go no roteiro manual |

## Ambiente

- `CI=1 ./node_modules/.bin/expo start --web --port 8091` (sem watcher), PID 42152. A 8091 estava livre antes
  (`lsof -ti tcp:8091` vazio). A 8081 também estava livre e não foi usada.
- `agent-browser` 0.27.0, sessão `ais`, comandos um depois do outro. Para segurar a abertura, um script CDP próprio
  (`.context/app-icon-splash/hold.mjs`) ligou `Fetch.enable` com `*ttf*` em `requestStage: "Request"` e recarregou a
  página; as fontes foram liberadas depois de 3 a 60 s. O mesmo script gravou no DOM uma linha do tempo da tela
  (rota, abertura, indicador, primeiros caracteres do texto). Outros dois scripts deixaram a CPU 6× mais lenta e
  gravaram screencast.
- O idioma pt-BR do aparelho foi simulado trocando `navigator.language` por script de início de documento; o en é o
  padrão do Chrome. Depois do onboarding, o idioma foi trocado pela bandeira nos ajustes.
- No fim: sessão do navegador fechada, `kill 42152`, `lsof -ti tcp:8091` vazio, processo encerrado e nenhum script
  auxiliar vivo. Às 17:03 as portas 8091, 8092 e 8093 continuavam livres.

### Arquivos do app alterados e restaurados

Para as mutações, `assets/icon.svg` e `assets/favicon.png` foram copiados para `.context/app-icon-splash/` antes e
copiados de volta depois. Prova, medida no fim e de novo às 17:03: `cmp` sem diferença e MD5 iguais
(`icon.svg` `50b30044892489fc7605aa7fca1c382f`, `favicon.png` `0842ea3c012bf67e4e06995e770d2882`). O único arquivo do
repo que ficou alterado é o `src/ui/__tests__/appIcon.test.ts`, com os testes novos; o original está em
`.context/app-icon-splash/appIcon.test.ts.bak`.

## Lacunas

| Lacuna | Veredito |
| --- | --- |
| Cores do `icon.svg` só por hex de 6 dígitos | fechada (teste novo) |
| PNG × SVG | fechada (teste de pixels) |
| `hasMinimalAction` falso com `minimal: true` | fora de escopo, como no `review.md`; o teste descartável confirmou que as 21 quests têm o texto |
| `AppOpening` sem teste unitário | fora de escopo (telas não têm teste unitário na v1); coberto pela passada |
| Notificação real, ícone, abertura nativa, VoiceOver | abertas, 🔒, roteiro manual |
| Aba do navegador com o favicon à vista | aberta; o navegador sem janela não mostra a aba. O conteúdo do `.ico` foi medido |

## Estado alterado

O banco do navegador da sessão `ais` ganhou um programa fictício criado pelo questionário em 13/11/2026 (Beber água,
Limite de redes sociais, Acordar no horário, Caminhar depois da refeição; contrato de 7 dias assinado; lembretes
ligados) e o idioma salvo pt-BR. O perfil do navegador é do `agent-browser` e foi fechado. Nenhum dado de saúde real.

## Etapa anterior

A linha `review` do `STATE.md` continua `in-progress`: os commits não foram feitos porque a branch atual reprova no
regex e o `/cycle` não commita. Esta etapa não muda essa linha.
