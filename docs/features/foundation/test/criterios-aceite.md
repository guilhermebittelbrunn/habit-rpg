# Critérios de Aceite (Checklist)

Feature `foundation` (F0). Status por critério: ✅ verificado e correto, ❌ falha medida, 🔒 só dá para
medir no iPhone. O meio de cada verificação está entre parênteses; os números vêm do `test/report.md`.

- [x] ✅ **Abertura sem erro no navegador (T1)**
  Ao abrir `http://localhost:8081` num navegador sem dados, o app redireciona para `/today` e mostra o título
  "Today" e o texto vazio da aba, sem tela de erro. `agent-browser errors` sai vazio e o console só tem o aviso
  do React DevTools. O tema é escuro e o título usa `Unbounded_700Bold` em 24 px, cor `rgb(238, 228, 209)`
  (navegador, 390 × 844).

- [x] ✅ **Banco no web sem os headers COOP/COEP (V1)**
  Sem os headers no `metro.config.js`, o `worker.bundle` do `expo-sqlite` responde 200 e o `wa-sqlite.wasm`
  responde 200 com `application/wasm` e 641254 bytes. O HTML não traz `Cross-Origin-*`,
  `crossOriginIsolated` é `false` e `SharedArrayBuffer` é indefinido, e mesmo assim o OPFS da origem ganha a
  pasta `expo-sqlite/` com 6 arquivos e a gravação do idioma persiste após recarregar (navegador + `curl`).

- [x] ✅ **Abas: título, texto vazio e aba ativa (T2, D1 na rodada 1)**
  Hoje, Insight e Perfil mostram o título e a frase vazia do idioma atual, e a aba ativa fica em
  `rgb(252, 106, 0)` com as inativas em `rgb(163, 154, 140)`. Na primeira passada o rótulo das abas era cortado
  no navegador ("Todav"). Depois do `flexShrink: 0`, cada rótulo mede 12 px com `scrollHeight` igual a
  `clientHeight` e termina em y = 841 (390 × 844) e y = 664 (375 × 667), em pt-BR e en; a imagem ampliada mostra
  "Today", "Insight" e "Profile" inteiros (navegador). No iPhone a conferência segue no roteiro manual.

- [x] ✅ **Ajustes abre e volta (T3)**
  Perfil → "Settings"/"Ajustes" abre `/settings` com os dois chips de idioma, 44 px de altura cada, e o chip
  atual com borda laranja e texto em negrito. O botão de voltar do cabeçalho retorna a `/profile` com a aba
  Perfil selecionada (navegador).

- [x] ✅ **Troca de idioma sem recarregar (T4 e T6)**
  Tocar "Português (Brasil)" troca o título de Ajustes para "Ajustes", o rótulo para "IDIOMA", as abas para
  "Hoje/Insight/Perfil" e os títulos das telas, sem recarregar. Tocar "English" faz o caminho inverso. Cada
  troca grava uma linha (`INSERT ... ON CONFLICT` com `language` e o novo valor) antes de mudar a interface
  (navegador, contagem de mensagens ao worker).

- [x] ✅ **Idioma persiste ao recarregar (T5)**
  Com o navegador em `en-US`, o app escolheu pt-BR em Ajustes e foi recarregado. Voltou em pt-BR ("Perfil",
  "Ajustes", "Hoje"), o que só pode vir do banco, porque o aparelho simulado continua em inglês. A persistência
  ao fechar o Expo Go por completo é outro caso e fica no critério do iPhone (navegador).

- [x] ✅ **Toque repetido grava uma vez (T7, V2)**
  Seis cliques seguidos no chip "English" produziram uma gravação (`en`); os cliques depois da primeira caem no
  guarda de "idioma já é o atual". Uma rajada de cinco toques sintéticos no mesmo tick no chip pt-BR também
  produziu uma gravação só (`pt-BR`). Durante a gravação os chips ficam desabilitados uma vez e voltam; não
  aparece erro. Limite da medição: não dá para provar que o `Pressable` do web entregou os cinco `onPress` da
  rajada, só que houve um efeito (navegador).

- [x] ✅ **Rótulo do botão de voltar traduzido (T8, V3, D3 na rodada 1)**
  Na primeira passada o voltar de Ajustes era "Habit RPG, back" nos dois idiomas. Agora o snapshot mostra
  `link "Back"` em en e `link "Voltar"` em pt-BR, e o toque leva a `/profile` com a aba Perfil selecionada.
  Abrindo `/settings` direto, sem histórico, não aparece botão de voltar, nem quebrado nem vazio; a tela fica
  sem saída no web, o mesmo comportamento de antes. A leitura do botão nativo no VoiceOver fica 🔒 (navegador).

- [x] ✅ **Chip selecionado expõe o estado ao leitor de tela (T8, V4, D2 nas rodadas 1 e 2)**
  Os chips de idioma são `radio` dentro de `radiogroup` e só o do idioma atual sai `[checked]`. Em en o DOM
  traz `aria-checked="true"` em English e `"false"` em Português (Brasil); trocar para pt-BR inverte os dois
  valores e recarregar a página mantém pt-BR marcado. Na primeira passada (`button` + `selected`) e na rodada 1
  (`radio` + `accessibilityState`) nenhum estado chegava ao DOM, porque o `react-native-web` 0.21.4 ignora o
  objeto `accessibilityState`; a rodada 2 passou a usar `aria-checked`. A leitura no VoiceOver fica 🔒
  (navegador).

- [x] ✅ **Todo botão e aba com papel e rótulo traduzido (T8, exceto voltar)**
  Em en: tabs "Today/Insight/Profile", button "Settings", buttons "Change language to Português (Brasil)" e
  "Change language to English", heading de cada tela. Em pt-BR: tabs "Hoje/Insight/Perfil", button "Ajustes",
  buttons "Mudar o idioma para Português (Brasil)" e "Mudar o idioma para English". A tela de erro tem
  `alert` com a mensagem e button "Tentar de novo" (navegador).

- [x] ✅ **Layout cabe no iPhone SE nos dois idiomas (V6)**
  Em 375 × 667, Hoje, Insight, Perfil e Ajustes não têm elemento além da largura (`scrollWidth` 375) em pt-BR
  e en. Os chips de idioma quebram em duas linhas no SE (o chip selecionado em negrito alarga a fileira),
  sem corte de texto; em 390 × 844 cabem numa linha. O corte de 2 px nos rótulos das abas, descrito em T2,
  também aparece aqui e é a mesma falha (navegador).

- [x] ✅ **Fonte que falha não bloqueia (V7, parte web)**
  Com a requisição de `Unbounded_700Bold.ttf` abortada, o `document.fonts` marca a fonte como `error`, o app
  abre normalmente em `/today` e o título cai na fonte padrão do navegador (serifada). O efeito visual no iOS,
  onde o fallback é a fonte do sistema, fica 🔒 (navegador).

- [x] ✅ **Erro ao abrir o banco e "Tentar de novo"**
  Com o `wa-sqlite.wasm` abortado, a raiz mostra `errors.DB_OPEN_FAILED` como `alert` e um botão "Tentar de
  novo", sem o app travar. Removido o bloqueio, "Tentar de novo" abre o banco e chega a `/today`, o que
  mostra que o `openDatabase` descarta a promessa que falhou. Vale nas duas viewports (navegador).

- [x] ✅ **Mensagem de erro do bootstrap no idioma do aparelho (D4 na rodada 1)**
  Num navegador novo em `en-US`, com o `wa-sqlite.wasm` abortado, a raiz mostra `alert` "Couldn't open the app
  data." e o botão "Try again", em 390 × 844 e 375 × 667. Na primeira passada a mensagem saía em pt-BR. Liberado
  o bloqueio, "Try again" abre o banco e chega a `/today` em en (navegador).

- [x] ✅ **Idioma inicial pelo aparelho no primeiro uso (navegador)**
  Num navegador sem dados e com `navigator.language = en-US`, o app abriu em en. As regras de
  `resolveInitialLanguage` (salvo vence aparelho, salvo inválido ignorado, `en-US` → en, `pt-PT` e `es-ES` →
  pt-BR, lista vazia → pt-BR) passam no Vitest (unit + navegador).

- [x] ✅ **Banco: migrations, adapter e repositório**
  O runner chega a `user_version = MIGRATIONS.length`, é idempotente, desfaz uma migration quebrada mantendo
  `user_version = 0` e lança `DB_MIGRATION_FAILED`. A transação do adapter desfaz a primeira escrita quando a
  segunda falha, `get` sem linha devolve `null` e o repositório lança `DB_WRITE_FAILED` quando a escrita falha
  (unit).

- [x] ✅ **Mock de saúde determinístico, inclusive nos limites da janela**
  A mesma data dá o mesmo resumo e o mesmo baseline; `noSleep`, `noData` e `denied` se comportam como o plano
  pede. `getBaseline` com janela de 0 ou de -3 dias devolve o baseline vazio sem lançar, com 1 dia a média de
  passos é a do próprio dia, e uma janela de 4 dias terminando em 2026-01-02 atravessa a virada de ano com a
  média dos quatro dias certos (unit).

- [x] ✅ **Paridade de idiomas e `code` de erro nos dois idiomas**
  As chaves e as interpolações de pt-BR e en são iguais e nenhum texto está vazio. As quatro chaves
  `errors.DB_OPEN_FAILED`, `errors.DB_MIGRATION_FAILED`, `errors.DB_WRITE_FAILED` e `errors.UNKNOWN` existem
  nos dois (unit + `typecheck`).

- [x] ✅ **`expo start` não reescreve o `tsconfig.json` (V5)**
  Depois de subir e derrubar o `pnpm web`, o `tsconfig.json` saiu idêntico byte a byte à cópia anterior
  (`shasum` 471a8e00...) e `pnpm check` passou. O arquivo é untracked, então `git diff --stat` não serve de
  instrumento; a comparação foi feita contra a cópia. O servidor rodou com `CI=1`.

- [x] ✅ **Gates verdes**
  `pnpm gates` passa na primeira passada e de novo depois da rodada 1: Biome com 58 arquivos sem correção,
  `tsc --noEmit` sem saída, Vitest com 6 arquivos e 32 testes.

- [x] ✅ **Navegação no tema escuro (rodada 1)**
  A borda sob o cabeçalho de Ajustes mede `1px rgb(43, 36, 30)`, o `colors.border`, em vez do cinza claro
  `rgb(216, 216, 216)` da primeira passada. Uma varredura de fundos e bordas com média de canal acima de 120 em
  Hoje, Insight, Perfil e Ajustes, nas duas viewports e nos dois idiomas, não achou nenhum elemento claro
  (navegador).

- [ ] 🔒 **Abre no Expo Go do iPhone com tema e fontes**
  Pelo QR do `pnpm start`, o app abre no Expo Go nas três abas, com fundo escuro, títulos em Unbounded, corpo em
  Inter e barra de status clara. Inclui conferir se os rótulos das abas aparecem inteiros com o `flexShrink: 0` e se a linha sob o
  cabeçalho de Ajustes segue a cor da borda escura.

- [ ] 🔒 **Idioma persiste ao fechar o Expo Go por completo**
  Trocar para en, fechar o Expo Go pelo seletor de apps e reabrir: o app volta em en. Mede a gravação no
  SQLite nativo, que o navegador não cobre.

- [ ] 🔒 **Primeiro uso segue o idioma do iPhone**
  Com o iPhone em inglês e sem dados do app, abre em en; com o iPhone em outro idioma que não comece com `en`,
  abre em pt-BR.

- [ ] 🔒 **VoiceOver: chip selecionado e botão de voltar**
  No VoiceOver, o chip do idioma atual é lido como selecionado e o botão de voltar de Ajustes é lido no idioma
  do app ou do aparelho.

- [ ] 🔒 **Fonte que falha no iOS cai na fonte do sistema**
  Sem conseguir medir a falha de fonte no aparelho, fica a conferência de que o app nunca para na tela de
  carregamento por causa de fonte.
