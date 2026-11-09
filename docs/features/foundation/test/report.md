# Relatório de teste: foundation (F0)

Branch `feat/foundation` (não protegida). Nada foi commitado. O único arquivo de código alterado nesta etapa
é `src/health/__tests__/MockHealthProvider.test.ts` (4 casos novos), que fica no working tree para o
`/review` commitar junto do commit de `health`.

**Veredito: `blocked`.** Três falhas medidas no navegador (rótulo das abas cortado, estado do chip
selecionado não exposto, rótulo do botão de voltar em inglês) e uma de lógica que vale em qualquer
plataforma (tela de erro do bootstrap sempre em pt-BR). Nenhuma impede o uso; todas são pequenas e têm
correção sugerida abaixo. Os critérios estão em `test/criterios-aceite.md`.

**Depois da rodada 1: continua `blocked`.** D1, D3, D4 e a borda clara do cabeçalho foram corrigidos e
medidos. D2 segue falhando: os chips viraram `radio`, mas nenhum expõe `aria-checked`. Detalhes na seção
"Rodada 1", no fim.

**Depois da rodada 2: `done`.** D2 corrigido e medido. Nenhum critério falha; cinco ficam 🔒 até o roteiro do
iPhone. Seção "Rodada 2", no fim.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` (antes dos testes novos) | Biome `Checked 58 files ... No fixes applied.`; `tsc --noEmit` sem saída; Vitest `Test Files 6 passed (6)`, `Tests 28 passed (28)` |
| `pnpm exec vitest run src/health` | `Tests 12 passed (12)` |
| `pnpm gates` (final) | Biome `Checked 58 files in 9ms. No fixes applied.`; `tsc` sem saída; `Test Files 6 passed (6)`, `Tests 32 passed (32)` |
| `pnpm check` depois de derrubar o `pnpm web` | `Checked 58 files in 45ms. No fixes applied.` |

O `node:sqlite` imprime `ExperimentalWarning` por worker; é ruído. Não há regra do motor nesta feature, então
os casos de referência `life-reset-run-1/2` não se aplicam (não existem ainda).

Testes criados, em `src/health/__tests__/MockHealthProvider.test.ts`:

- `com janela de 0 dias devolve o baseline vazio sem lançar` e o mesmo para -3 (`it.each`);
- `com janela de 1 dia a média de passos é a do próprio dia`;
- `a janela atravessa a virada de mês e de ano contando os dias certos` (4 dias até 2026-01-02).

Telas não têm teste unitário na v1; foram percorridas no navegador.

## Verificar no `/test` (V1 a V7)

| # | Veredito | O que foi medido |
|---|----------|------------------|
| V1 | Confirmado | Sem COOP/COEP (`curl -sI /` não traz `Cross-Origin-*`), o `worker.bundle` responde 200 `application/javascript` (379745 bytes) e o `wa-sqlite.wasm` 200 `application/wasm` (641254 bytes). `crossOriginIsolated = false`, `SharedArrayBuffer` indefinido. O OPFS ganhou `expo-sqlite/` com 6 arquivos, `agent-browser errors` ficou vazio e o idioma persistiu ao recarregar (T5). O `network requests` do `agent-browser` não lista o `.wasm` (é buscado dentro do worker), por isso o status dele veio do `curl`. |
| V2 | Confirmado | Contador em `Worker.prototype.postMessage`: 6 cliques seguidos em "English" geraram 1 `run` (`en`); rajada de 5 toques sintéticos no mesmo tick em pt-BR gerou 1 `run` (`pt-BR`). Chips ficaram `aria-disabled=true` uma vez e voltaram; nenhum erro na tela nem no console. A rajada prova que houve um efeito só; não prova que o web entregou os 5 `onPress`. |
| V3 | Derrubado (web) | O botão de voltar é o link "Habit RPG, back" em en e também em pt-BR. O ", back" vem fixo de `node_modules/expo-router/build/react-navigation/elements/Header/HeaderBackButton.js:85` (`accessibilityLabel` padrão em inglês). No iOS a leitura do botão nativo fica 🔒. |
| V4 | Derrubado (web) | Os chips são `button` dentro de `radiogroup` sem `aria-selected`, `aria-checked` nem `aria-pressed`; o snapshot não marca o chip atual. A informação só existe na cor da borda. No iOS o traço "selecionado" provavelmente chega ao VoiceOver; fica 🔒. |
| V5 | Confirmado, com ressalva | `tsconfig.json` é untracked, então `git diff --stat tsconfig.json` sai vazio por definição. Medi contra uma cópia feita antes de subir: idêntico (`shasum 471a8e001333cd52355c6e2c832749b9b5a54c41` antes e depois), `expo-env.d.ts` não foi criado e `pnpm check` passou. Ressalva: subi com `CI=1 pnpm web`. |
| V6 | Confirmado | Em 375 × 667, nenhuma tela passa da largura (`scrollWidth` 375) em pt-BR e en. Os chips de idioma quebram em duas linhas no SE nos dois idiomas, sem corte. O corte de rótulo das abas (D1) também aparece no SE, mas é a mesma falha das duas viewports. |
| V7 | Confirmado no web; 🔒 no iPhone | Com `Unbounded_700Bold.ttf` abortado, `document.fonts` marca `error`, o app abre em `/today` e o título cai na serifada padrão do navegador. Não bloqueia. O fallback no iOS fica no roteiro manual. |

## Defeitos

Nenhum foi corrigido nesta etapa. As correções sugeridas são hipóteses e precisam de medição.

### D1. Rótulo das abas cortado embaixo (web, 390 e 375, pt-BR e en)

- Repro: `pnpm web`, abrir `/today` em 390 × 844, olhar a barra de abas. "Today" aparece como "Todav",
  "Insight" como "Insiaht".
- Medida: cada aba tem 48 px com 5 px de padding em cima e embaixo (38 px úteis). O ícone ocupa 28 px e o
  rótulo, em Inter 10 px, precisa de 12 px. Como 28 + 12 = 40 > 38, o rótulo encolhe (`flex-shrink: 1`) para
  10 px e o `overflow: hidden` corta as descendentes. Forçando `flexShrink: 0` no navegador, o rótulo fica com
  12 px, `scrollHeight` igual a `clientHeight`, e termina em y = 841, dentro da tela de 844.
- Hipótese de causa: a métrica de linha da Inter é maior que a da fonte padrão que a React Navigation supõe;
  no web o `Text` encolhe. No iOS a barra tem altura e encolhimento diferentes, então pode não acontecer lá.
- Correção sugerida: `tabBarLabelStyle: { fontFamily: fonts.bodyStrong, flexShrink: 0 }` em
  `app/(tabs)/_layout.tsx`, conferindo no iPhone que nada mudou para pior.

### D2. Chip de idioma selecionado sem estado acessível (web)

- Repro: Ajustes, `agent-browser snapshot`. Os dois chips aparecem como `button` sem `[selected]`.
- Causa: `Chip.tsx` usa `accessibilityRole="button"` com `accessibilityState.selected`; o `react-native-web`
  não emite `aria-selected` nesse papel.
- Correção sugerida (a que o review já apontava): no `LanguagePicker`, papel `radio` com
  `accessibilityState={{ checked }}`, que o web traduz para `aria-checked`. Medir no VoiceOver antes de
  fechar, porque a leitura no iOS muda.

### D3. Rótulo do botão de voltar fixo em inglês (web)

- Repro: trocar para pt-BR, abrir Ajustes, `agent-browser snapshot`: `link "Habit RPG, back"`.
- Causa: o `accessibilityLabel` padrão do `HeaderBackButton` do `expo-router` concatena ", back" sem
  tradução.
- Correção sugerida: passar um rótulo traduzido ao botão de voltar da rota `settings` (por exemplo uma chave
  `common.back` usada num `headerLeft` com `HeaderBackButton` e `accessibilityLabel`), conferindo antes se o
  `expo-router@58` aceita a opção direto no `Stack.Screen`.

### D4. Tela de erro do bootstrap sempre em pt-BR (lógica, todas as plataformas)

- Repro: num navegador novo em `en-US`, abortar `*wa-sqlite.wasm`
  (`agent-browser network route "*wa-sqlite.wasm" --abort`) e abrir o app. Aparece "Não foi possível abrir os
  dados do app." e "Tentar de novo", e não "Couldn't open the app data." e "Try again".
- Causa (leitura de `src/features/app/useAppBootstrap.ts`): `resolveInitialLanguage` e
  `i18n.changeLanguage` rodam depois de `await openDatabase()`. Se o banco falha, o i18n fica no
  `DEFAULT_LANGUAGE` do `src/i18n/index.ts`.
- Correção sugerida: aplicar o idioma do aparelho antes de abrir o banco
  (`resolveInitialLanguage(null, deviceTags)` e `changeLanguage`), e depois reaplicar com o valor salvo.
- O comportamento de "Tentar de novo" está correto: removido o bloqueio, um toque abriu o banco e levou a
  `/today` em en.

## Observações sem critério reprovado

- A linha sob o cabeçalho de Ajustes é `1px rgb(216, 216, 216)`, a borda do tema claro padrão da React
  Navigation, e não um token. Destoa no tema escuro. Sugestão: tema escuro no navigator ou
  `headerShadowVisible: false`. Conferir no iPhone.
- `document.documentElement.lang` fica `"en"` depois de trocar para pt-BR. Só afeta o web.
- No web, as bandeiras aparecem como texto estático na árvore de acessibilidade apesar de
  `importantForAccessibility="no"`; o nome do botão vem do `aria-label`, então a leitura não muda.
- Com a fonte de título falhando, o web cai numa serifada porque o `fontFamily` não tem pilha de fallback.
- O estado de carregamento da raiz é rápido demais para capturar; não foi observado.

## Evidências

Screenshots em `docs/features/foundation/test/e2e/` (descartados pelo `.gitignore`, de `01-today-en-390.png`
a `16-boot-error-ptbr-se.png`). O que eles mostram:

- Hoje em en, 390 × 844: título "Today" em Unbounded, frase "Your quests for the day show up here after the
  questionnaire.", barra de abas com a aba Hoje laranja.
- Barra de abas a 3×: "Todav", "Insiaht", "Profile" com a base das letras cortada.
- Ajustes en, 390: "LANGUAGE", "Changes every text in the app.", chips "Português (Brasil)" e "English" numa
  linha, English com borda laranja.
- Ajustes pt-BR, SE: "IDIOMA", "Muda todos os textos do app.", chip "Português (Brasil)" selecionado numa
  linha e "English" na linha de baixo.
- Erro de banco, 390 e SE: mensagem centralizada em pt-BR e botão "Tentar de novo".
- Fonte bloqueada: título "Today" numa serifada, resto do app normal.

## Roteiro manual no iPhone (🔒)

Pré-requisito: `pnpm start` no Mac e o Expo Go do SDK 58 no iPhone.

1. Ler o QR com a câmera e abrir no Expo Go. Esperado: aba Hoje, fundo escuro, título "Hoje"/"Today" na fonte
   larga (Unbounded), corpo em Inter, barra de status com texto claro.
2. Olhar a barra de abas. Esperado: "Hoje", "Insight", "Perfil" inteiros, sem a base de "g" ou "j" cortada
   (confere se D1 é só do web).
3. Perfil → Ajustes. Conferir a cor da linha sob o cabeçalho (cinza claro = observação confirmada no iOS).
4. Ligar o VoiceOver. Em Ajustes, passar pelos dois chips. Esperado: o do idioma atual lido como
   "selecionado". Passar pelo botão de voltar e anotar a frase exata lida em pt-BR e em en.
5. Desligar o VoiceOver. Tocar "English". Esperado: tudo muda para en sem recarregar.
6. Fechar o Expo Go pelo seletor de apps (deslizar para cima), reabrir e entrar no projeto. Esperado: app em
   en.
7. Primeiro uso: apagar os dados do app (no Expo Go, remover o projeto da lista ou reinstalar) com o iPhone
   em inglês. Esperado: abre em en. Repetir com o iPhone em outro idioma que não seja inglês. Esperado: abre
   em pt-BR.
8. Fontes: confirmar que o app nunca para na tela de carregamento (indicador laranja) por mais de alguns
   segundos.

## Cross-check

| Eixo | Situação |
|------|----------|
| pt-BR × en | Percorridos os dois, nas duas viewports. D3 e D4 aparecem aqui. |
| iPhone SE × padrão | 375 × 667 e 390 × 844. Chips quebram linha só no SE; D1 nas duas. |
| Primeiro uso × programa em andamento | Só primeiro uso existe na F0 (sem programa). Primeiro uso no web abriu em en com `en-US`. |
| Com × sem dados de saúde | Sem superfície de tela na F0; coberto pelo Vitest do mock (`typical`, `noSleep`, `noData`, `denied`). |
| Navegador × Expo Go | Só navegador medido. Expo Go no roteiro manual. |

## Lacunas herdadas

| Lacuna | Veredito |
|--------|----------|
| `openDatabase` (memoização e reset da promessa em falha) sem teste | Fechada no navegador: com o wasm abortado o boot falha com `DB_OPEN_FAILED` e o "Tentar de novo" reabre o banco depois de liberado. Teste unitário segue fora de escopo (exigiria mock do `expo-sqlite`). |
| `createExpoSqliteAdapter` sem teste unitário | Fora de escopo como unit; o caminho de escrita e leitura foi exercido no navegador (T4, T5, T7). |
| `MockHealthProvider.getBaseline` com `days <= 0` | Fechada: 4 casos novos (0, -3, 1 dia, virada de ano). |
| Estado de erro do banco "não produzível no navegador" (handoff) | Fechada: produzido abortando o `wa-sqlite.wasm`. Foi assim que D4 apareceu. |

## Ambiente

- Porta 8081 livre antes (`lsof -i :8081 -sTCP:LISTEN` vazio). Subi `CI=1 pnpm web` em background: pnpm PID
  88968, `expo start` PID 89069. Derrubei os dois com `kill` por PID. Depois, `lsof -ti tcp:8081` saiu vazio.
- `agent-browser` 0.27.0, sessões isoladas `f0qa` e `f0qa-font`, ambas fechadas com `agent-browser close`.
  Navegador em `en-US`.

## Estado alterado

Só o OPFS dos perfis temporários do `agent-browser` (banco com a linha `language`), descartado ao fechar as
sessões. Nenhum dado de saúde real foi usado; o mock é sintético.

## Rodada 1

Repasse depois das correções do `review/review.md` § "Rodada 1". Mesma disciplina: porta conferida antes,
`agent-browser` em sequência, navegador em `en-US`.

### Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` | Biome `Checked 58 files in 57ms. No fixes applied.`; `tsc --noEmit` sem saída; `Test Files 6 passed (6)`, `Tests 32 passed (32)` |
| `pnpm check` depois de derrubar o servidor | `Checked 58 files in 33ms. No fixes applied.` |

### Re-medição

| # | Veredito | O que foi medido |
|---|----------|------------------|
| R1 (D1) | Corrigido | Rótulos das abas com `clientHeight` 12 e `scrollHeight` 12 em 390 × 844 (base em y = 841) e 375 × 667 (base em y = 664), em pt-BR ("Hoje", "Insight", "Perfil") e en ("Today", "Insight", "Profile"). A imagem ampliada da barra mostra os três rótulos inteiros. |
| R2 (D2) | Falha | Snapshot de Ajustes: `radiogroup` com dois `radio`, os dois `checked=false`, em en e pt-BR. No DOM, `aria-checked` é `null` nos dois; o chip atual só se distingue pela borda `rgb(252, 106, 0)`. |
| R3 (D3) | Corrigido | `link "Back"` em en e `link "Voltar"` em pt-BR; o toque leva a `/profile` com a aba Perfil selecionada nos dois idiomas. Abrindo `/settings` direto, o cabeçalho só tem o título "Ajustes", sem botão de voltar. |
| R4 (D4) | Corrigido | Navegador novo em `en-US`, `*wa-sqlite.wasm` abortado: `alert` "Couldn't open the app data." e botão "Try again", em 390 e 375. Removido o bloqueio, "Try again" levou a `/today` em en. |
| R5 (tema) | Corrigido | Borda sob o cabeçalho de Ajustes: `1px rgb(43, 36, 30)`. Uma varredura de fundos e bordas claros (média de canal acima de 120) em Hoje, Insight, Perfil e Ajustes, nas duas viewports e nos dois idiomas, voltou vazia. |
| R6 (regressão) | Sem regressão | T1 abriu em `/today` em en sem erro. T3 e o voltar OK. T4 e T6 trocaram tudo sem recarregar. T5: com pt-BR salvo e navegador em `en-US`, recarregar manteve pt-BR. T7: 6 cliques em "English" geraram 1 gravação (`en`), a rajada de 5 toques no mesmo tick gerou 1 (`pt-BR`). V6: nada além da largura no SE; chips quebram em duas linhas no SE, numa linha em 390. `agent-browser errors` vazio em toda a passada. V5: `tsconfig.json` com o mesmo `shasum` depois de subir e derrubar. |

### D2 ainda aberto

- Repro: `pnpm web`, Perfil → Ajustes, `agent-browser snapshot`. Os dois `radio` saem `checked=false`;
  `document.querySelectorAll("[role=radio]")` mostra `aria-checked` nulo nos dois.
- Causa: `node_modules/react-native-web/dist/modules/createDOMProps/index.js` (versão 0.21.4) só emite
  `aria-checked` a partir das props `aria-checked` ou `accessibilityChecked` (linhas 55, 56 e 168 a 170). O
  objeto `accessibilityState` que o `Chip` passa não é lido. Pelo mesmo motivo o `selected` da primeira passada
  também não aparecia.
- Correção sugerida (hipótese): no `Chip`, passar `aria-checked={selected}` quando o papel é `radio` (e
  `aria-selected` quando é `button`). O React Native da versão do projeto também aceita as props `aria-*`, então
  a mesma prop deve servir ao VoiceOver; confirmar no iPhone.

### Observação nova

Abrir `/settings` direto deixa a tela sem saída no web: sem histórico não há botão de voltar e a rota não tem
abas. Não é regressão (antes também não havia voltar sem histórico) e não acontece na navegação normal.

### Ambiente

Porta 8081 livre antes. Subi `CI=1 pnpm web`: pnpm PID 2971, `expo start` PID 3001; derrubei os dois por PID e
`lsof -ti tcp:8081` saiu vazio. Sessões `r1qa` e `r1qa-err` fechadas. Screenshots `r1-01` a `r1-07` em
`test/e2e/`.

## Rodada 2

Repasse depois da troca de `accessibilityState` por `aria-checked` (papel `radio`) e `aria-selected` (papel
`button`) no `src/ui/components/Chip.tsx`.

### Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` | Biome `Checked 58 files in 77ms. No fixes applied.`; `tsc --noEmit` sem saída; `Test Files 6 passed (6)`, `Tests 32 passed (32)` |
| `pnpm check` depois de derrubar o servidor | `Checked 58 files in 33ms. No fixes applied.`; `tsconfig.json` com o mesmo `shasum` |

### Re-medição

| # | Veredito | O que foi medido |
|---|----------|------------------|
| R2 (D2) | Corrigido | Em en: `radio "Change language to Português (Brasil)" [checked=false]` e `radio "Change language to English" [checked=true]`; no DOM, `aria-checked` `"false"` e `"true"`. Depois de tocar pt-BR: `radio "Mudar o idioma para Português (Brasil)" [checked=true]` e English `[checked=false]`, com o voltar lido "Voltar". Recarregar manteve pt-BR marcado. Seis cliques em English moveram o `checked` para English. |
| R6 (regressão curta) | Sem regressão | T4: en → pt-BR troca título, rótulo e chips sem recarregar. T5: recarregar com pt-BR salvo e navegador `en-US` volta em pt-BR. T6: pt-BR → en gravou `en` e moveu o `checked` para English; os textos em en depois dessa troca não foram relidos nesta rodada (foram na rodada 1). T7: 1 gravação para 1 toque em pt-BR e 1 gravação (`en`) para 6 cliques seguidos em English. `agent-browser errors` vazio. |

Como a página foi recarregada em `/settings`, depois do T5 não há histórico e o botão de voltar não aparece;
é o caso já registrado na rodada 1 e não falha critério. O voltar foi medido antes do recarregamento.

### Ambiente

Porta 8081 livre antes. Subi `CI=1 pnpm web`: pnpm PID 7762, `expo start` PID 7777; derrubei os dois por PID e
`lsof -ti tcp:8081` saiu vazio. Sessão `r2qa` fechada. Screenshots `r2-01` e `r2-02` em `test/e2e/`.
