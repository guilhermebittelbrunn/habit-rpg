# Plano: ícone, abertura e texto das notificações

Spec de origem: [`specs/app-icon-splash.md`](../../../../specs/app-icon-splash.md) (status `approved`, roadmap F8).
Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões que dependiam dele estão em
"Perguntas em aberto", cada uma com a opção adotada e a descartada.

IDs locais deste plano: `AIS-D` (decisão), `AIS-R` (regra), `AIS-Q` (pergunta), `AIS-P` (pendência manual).

---

# Etapa 1: análise

## 1. Contexto

### 1.1 Resumo

O app ganha um ícone próprio (quadrado laranja com a chama do streak, sem texto), a tela de carregamento genérica
vira a abertura do artboard `Splash` (marca, nome e "66 dias" no fundo do tema) e o corpo do lembrete diário passa a
trazer a meta do dia na frase se–então ("Depois de acordar, eu vou fazer 1 flexão."). O texto do aviso de resgate é
revisado para o mesmo tom do aviso da Hoje.

### 1.2 Objetivos

- `assets/icon.png` (1024 × 1024) e `assets/favicon.png` (48 × 48) gerados de um desenho vetorial versionado,
  `assets/icon.svg`, que só usa cores dos tokens e a mesma chama do app.
- `BootLoading` (`src/features/app/BootLoading.tsx`) deixa de ser um `ActivityIndicator` e mostra a abertura do
  artboard `Splash`. Roda no Expo Go e no `pnpm web`, sem dependência nova.
- O motor diz, em cada `ReminderItem`, se a meta do dia é a versão mínima (`minimal`). O texto do lembrete diário usa
  essa informação para montar a frase com a meta.
- Corpo do resgate alinhado ao aviso da Hoje: "2 faltas seguidas. Hoje a versão mínima já basta: 1 flexão."
- Testes que mantêm o ícone em sincronia com os tokens e com a chama do app.

### 1.3 Fora de escopo

- Ícones alternativos e widgets (spec, "Fora do corte").
- Variantes `dark` e `tinted` do ícone do iOS (`ios.icon` aceita, `ExpoConfig.d.ts:346`). Não pedidas.
- Tela de abertura nativa (a que o iOS mostra antes do JavaScript carregar). Exige o `expo-splash-screen`, módulo
  nativo fora da lista do `AGENTS.md:217`, e só aparece no build de desenvolvimento. Fica para a F9 (`AIS-D2`,
  `AIS-Q1`, `AIS-P2`).
- Brilho (sombra laranja) e a animação de entrada do artboard `Splash`. O repo não usa sombra em nenhum componente
  (`rg boxShadow|shadowColor` sem resultado) e a tela dura o tempo do boot. Ver `AIS-Q4`.
- Mudar o texto do lembrete diário fora das semanas 1 a 3: hoje ele não existe fora delas (`DAILY_REMINDER_WEEKS`,
  `src/engine/constants.ts:276`).

### 1.4 Corte mínimo

Os três itens da spec, nesta ordem de valor no dia a dia:

1. Corpo do lembrete diário com a meta do dia. É o único item que o uso real sente já no Expo Go.
2. Abertura com a marca e o nome no fundo do tema, no lugar do `ActivityIndicator`.
3. Ícone laranja com a chama, sem texto. Só aparece no build de desenvolvimento (F9).

### 1.5 Camadas, Expo Go e dependências

| Camada | Impacto |
| --- | --- |
| `engine` | `ReminderItem.minimal` (`src/engine/types.ts:816`) preenchido em `reminderSchedule` (`src/engine/reminders/schedule.ts`) com o `isMinimalPhase` que já existe (`src/engine/progression/day.ts:82`) |
| `data` | N/A |
| `health` | N/A |
| `ui` | `FLAME_PATH` extraído para `src/ui/icons/flamePath.ts`; componente novo `AppMark`; constantes `APP_MARK_*` em `tokens.ts`; teste `appIcon.test.ts` |
| `app` | `BootLoading` refeito; `reminderRequests.ts` monta o corpo com a meta do dia e o resgate com plural |
| `i18n` | `quests.<id>.minimalAction` (21 quests), `notifications.rescue.body_one/_other`, `boot.programDays_one/_other` |
| `assets` | `assets/icon.svg` (novo), `assets/icon.png` e `assets/favicon.png` regenerados |
| `config` | Nada. `app.json` já aponta `icon` para `./assets/icon.png` e `web.favicon` para `./assets/favicon.png`; os arquivos mudam, as chaves não |
| `docs` | `assets/README.md`, `docs/SCREENS.md`, `docs/design/README.md`, `AGENTS.md` |

Roda no Expo Go: sim. Nenhuma dependência nova. `react-native-svg`, usado pelo `AppMark`, está na lista do
`AGENTS.md:220`.

Conversão do vetor para PNG: `sips`, do macOS (`/usr/bin/sips`). Testado nesta análise com o SVG proposto em
§10.3: saiu PNG 1024 × 1024, perfil sRGB, canto superior esquerdo `#FC6A00`, canto inferior direito `#B44D02`,
chama `#0C0A08`, alfa 255 em toda a imagem. `sips -z 48 48` gera o favicon a partir do mesmo SVG. Ferramentas
conferidas e descartadas: `rsvg-convert`, `magick`, `inkscape` e `resvg` não estão instalados; `sharp` não está no
`node_modules`; `@expo/image-utils`, `jimp-compact` e `pngjs` estão, mas só como dependência transitiva (não estão no
`package.json`), e nenhum deles lê SVG. `cwebp` existe, mas só gera WebP.

Dependências entre features: nenhuma (`depends_on: []`). O working tree tem quatro features não commitadas que
também mexem em `src/engine/types.ts`, `src/ui/tokens.ts`, `src/ui/icons/QuestIcons.tsx`, `src/ui/index.ts`,
`src/i18n/*.ts`, `AGENTS.md`, `docs/SCREENS.md`, `docs/design/README.md` e `docs/PENDING.md`. As edições desta
feature nesses arquivos ficam em blocos próprios (§10.1). `reminderRequests.ts`, `schedule.ts`, `BootLoading.tsx`,
`assets/icon.png`, `assets/favicon.png` e `app.json` estão limpos no working tree.

Muda regra do motor? Não muda número nem regra. Expõe no `ReminderItem` uma informação que o motor já calcula para a
Hoje (`minimalPhase`, `src/engine/progression/day.ts:99`).

### 1.6 Fontes lidas

- Spec `specs/app-icon-splash.md`, inclusive a decisão de 2026-11-11 sobre o corpo do lembrete.
- `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação: "Semanas 1–3, só a versão mínima", "Resgate" e
  "Lembretes" (linha 282, "O corpo do lembrete diário é a frase se–então com a meta do dia ('Depois de acordar, eu vou
  fazer 1 flexão')"). § Ilustrações: nada do app de referência.
- `AGENTS.md` § Módulos nativos permitidos (linha 217) e § Design system; `.claude/cycle-policy.md`.
- `app.json`, `package.json`, `assets/README.md`, `assets/icon.png` (1024 × 1024, RGB, o ícone do modelo do Expo),
  `assets/favicon.png` (48 × 48, RGBA).
- `node_modules/@expo/config-types/build/ExpoConfig.d.ts` (58.0.3): não existe mais `splash` no topo nem em `ios`;
  o único `splash` é o do PWA, em `web` (linha 720). `node_modules/@expo/prebuild-config/build/plugins/icons/withIosIcons.js:217`:
  o prebuild tira a transparência do ícone do iOS (`removeTransparency`) e pinta o fundo de branco.
- `node_modules/expo/bundledNativeModules.json:88`: `expo-splash-screen` `~58.0.13` é a versão do SDK; não está
  instalado.
- `src/engine/reminders/schedule.ts`, `src/engine/progression/day.ts`, `src/engine/catalog/quests.ts` (21 quests com
  `minimalVersion` numérico, 11 com `null`), `src/features/reminders/reminderRequests.ts`,
  `src/features/onboarding/questAction.ts`, `src/features/today/useQuestText.ts`,
  `src/i18n/__tests__/reminderTexts.test.ts`, `src/engine/__tests__/reminders.test.ts`.
- `app/_layout.tsx`, `src/features/app/BootLoading.tsx`, `src/features/app/useAppBootstrap.ts`.
- Artboards `docs/design/prototype/Splash.dc.html` e `Notifications.dc.html`; `docs/design/README.md`;
  `docs/SCREENS.md` § 6. Sistema; `docs/design/art-prompts.md` (não há prompt de ícone).
- Referências não lidas: nenhuma.

## 2. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. O export não muda. `ReminderItem` não é gravado: os lembretes são
recalculados e substituídos a cada sincronização (`scheduler.replaceAll`, `src/features/reminders/syncReminders.ts:53`),
então os lembretes já agendados no aparelho pegam o texto novo na primeira abertura depois da atualização.

## 3. Contrato: tipos do motor

```ts
// src/engine/types.ts
export interface ReminderItem {
  kind: ReminderKind;
  questId: QuestId;
  anchor: Anchor;
  date: LocalDate;
  /** Minutes since 00:00 on `date`. */
  minutes: ClockMinutes;
  /** Time the sleep quests ask for that week; null for the others. */
  clock: ClockMinutes | null;
  /** True when the goal of `date` is the quest's minimal version: weeks 1 to 3 of a quest that has one. */
  minimal: boolean;
}
```

Assinatura pública sem mudança: `reminderSchedule(input: ReminderScheduleInput): ReminderItem[]`. Nenhum
`EngineError` novo.

Quem usa `ReminderItem` (`rg ReminderItem`): `src/engine/reminders/schedule.ts`, `src/engine/__tests__/reminders.test.ts`,
`src/features/reminders/reminderRequests.ts` e `src/i18n/__tests__/reminderTexts.test.ts`. Os dois testes montam ou
comparam o objeto inteiro e precisam do campo novo.

## 4. Motor (`src/engine`)

### 4.1 Regras

| ID | Regra | Origem | Constante | Teste |
| --- | --- | --- | --- | --- |
| AIS-R1 | O lembrete (diário ou resgate) marca `minimal: true` quando a meta daquele dia é a versão mínima: quest com `minimalVersion` no catálogo, que não é de sono, na semana 1 a 3 dela. Mesma regra do `minimalPhase` da Hoje | PRODUCT-SPEC § Progressão, "Semanas 1–3, só a versão mínima" (e a exceção dos horários de sono) | `MINIMAL_VERSION_WEEKS = 3` (existente) | `reminders.test.ts`: "lembrete diário nas semanas 1 a 3 pede a versão mínima", "quest de sono não pede a versão mínima", "quest sem versão mínima no catálogo fica com a ação", "resgate depois da semana 3 não pede a versão mínima" |
| AIS-R2 | O corpo do lembrete diário é a frase se–então com a meta do dia: com `minimal`, a ação da versão mínima; quest de sono, o horário da semana (já é assim); as outras, a ação | PRODUCT-SPEC § Progressão › Lembretes (linha 282); spec, decisão de 2026-11-11 | - | `reminderTexts.test.ts`: "lembrete diário nas semanas 1 a 3 traz a versão mínima na frase", em pt-BR e en |

A AIS-R2 é escolha de texto, feita na borda (`reminderRequests.ts`), como a quest de sono já faz com o `clock`. A
decisão de qual é a meta do dia fica no motor (AIS-R1).

Pureza: `isMinimalPhase(state, scheduled)` é puro e já recebe o `ProgramState`, que o `ReminderScheduleInput` estende.
Nenhum `now` novo.

### 4.2 Casos de referência

As fixtures `life-reset-run-1/2` não passam por `reminderSchedule` (`rg reminder src/engine/__tests__/fixtures` sem
resultado). Não mudam.

## 5. Telas (`app/` + `src/features`)

### 5.1 Rotas

Nenhuma rota nova. A abertura é o `BootLoading`, que `app/_layout.tsx:32` já mostra enquanto
`useAppBootstrap` abre o banco, aplica o idioma e carrega as fontes. O nome do componente e o import do layout ficam
iguais, então `app/_layout.tsx` (com edições de outra feature) não muda.

### 5.2 Blocos do artboard `Splash`

| Bloco (de cima para baixo) | Artboard | Componente |
| --- | --- | --- |
| Fundo | `#0c0a08`, tela inteira | `View` com `colors.background` (como hoje) |
| Marca | 120 × 120, raio 28, gradiente 160° de `#fc6a00` para `#b34a00`, chama de 64 em `#0c0a08` | `AppMark` (novo, `src/ui/components/AppMark.tsx`): `Svg` com `Rect` `rx` em `colors.accent`, um segundo `Rect` com `LinearGradient` de `colors.background` com opacidade 0 até `APP_MARK_SHADE_OPACITY` (0,3), e a chama de `FLAME_PATH` em `colors.background`. `#b34a00` não é token; 30% de `#0C0A08` sobre `#FC6A00` dá `#B44D02` (`AIS-D3`) |
| Brilho | `box-shadow: 0 20px 60px rgba(252,106,0,.35)` | Fora do corte (`AIS-Q4`) |
| Nome | "Habit RPG", Unbounded 700 24/30 | `AppText variant="title"` (Unbounded 24/30, `tokens.ts`) com `t("common.appName")` |
| Rodapé | "66 DIAS", mono 11, `#a39a8c`, 40 de margem embaixo | `AppText variant="label" tone="muted"` em caixa alta, `t("boot.programDays", { count: PROGRAM_DAYS })`, `paddingBottom: space[10]` |
| Animação | `slide .6s` | Fora do corte (`AIS-Q4`) |

O `IconTile` existente (`src/ui/components/IconTile.tsx`) não serve: é 72 pt, fundo de laranja a 14% e sem
gradiente.

### 5.3 Estados

- Carregando: a abertura. É o único estado do componente.
- Erro de boot: `BootError`, sem mudança.
- Fontes ainda não carregadas: o boot carrega as fontes em paralelo com o banco
  (`src/features/app/useAppBootstrap.ts:21`), então o nome pode aparecer na fonte do sistema durante a abertura. Ver
  "Riscos".

### 5.4 iPhone SE (375 × 667)

Bloco central de 120 + 24 + 30 pt e rodapé de 14 + 40 pt cabem com folga em 667 pt.

### 5.5 Acessibilidade

O contêiner mantém `accessibilityLabel={t("common.loading")}`, como hoje. A marca usa `hiddenFromAccessibility`
(`src/ui/components/Scene.tsx:21`). Nome e rodapé são texto comum.

### 5.6 Notificações

O artboard `Notifications` é a tela bloqueada do iOS; o app não desenha nada dele. O título do lembrete diário
continua o nome da quest (`reminderRequests.ts:20`), como no artboard. O corpo do artboard ("Depois de acordar: 15
flexões. Ou só 1, se o dia estiver corrido.") foi descartado pela decisão registrada no PRODUCT-SPEC (linha 282). O
resgate do artboard ("Duas faltas seguidas. Hoje vale só 1 minuto, depois do jantar.") orienta o tom (`AIS-Q3`).

### 5.7 i18n

Árvore completa em §10.6. Resumo: 21 chaves `quests.<id>.minimalAction` (uma por quest com `minimalVersion`
numérico), `notifications.rescue.body_one/_other` no lugar de `notifications.rescue.body`, e
`boot.programDays_one/_other`. Nenhum `errors.<CODE>` novo.

## 6. Saúde, notificações e privacidade

- Saúde: N/A.
- Notificações: a quantidade, o horário e a prioridade não mudam (R180 a R189 da F6). Só muda o texto. O limite de
  64 e o de 3 semanas seguem os mesmos.
- O ícone e a abertura não leem nem gravam dado nenhum.

## 7. Testes (Vitest)

| Nível | Arquivo | O que prova |
| --- | --- | --- |
| Motor | `src/engine/__tests__/reminders.test.ts` | AIS-R1 nos quatro casos de §4.1; o `toEqual` do resgate da água (linha 212) ganha `minimal: true` |
| Texto | `src/i18n/__tests__/reminderTexts.test.ts` | AIS-R2 em pt-BR e en (água e flexões em `minimal`, quest sim/não com a ação, sono com o horário); resgate com o texto novo; `minimalAction` existe nos dois idiomas para toda quest com `minimalVersion` numérico, e só para elas |
| i18n | `src/i18n/__tests__/plurals.test.ts` | `boot.programDays` e `notifications.rescue.body` com 1 e 2 nos dois idiomas |
| i18n | `parity.test.ts` (existente) | Paridade das chaves novas |
| Assets | `src/ui/__tests__/appIcon.test.ts` (novo) | `icon.png` é PNG 1024 × 1024; `favicon.png` é PNG 48 × 48; todo hex de `icon.svg` é `colors.accent` ou `colors.background`; o `stop-opacity` da sombra é `APP_MARK_SHADE_OPACITY`; o SVG desenha `FLAME_PATH`; `app.json` aponta `expo.icon` e `expo.web.favicon` para esses arquivos |

A leitura do PNG usa só `node:fs`: assinatura nos 8 primeiros bytes e largura e altura no `IHDR` (bytes 16 a 23). Nada
de dependência transitiva no teste.

## 8. O que o `/test` vai percorrer

- F1, abertura no `pnpm web`, a 390 × 844 e 375 × 667, em pt-BR e en. Abrir a URL e capturar a tela antes de o boot
  terminar. Esperado: fundo escuro, marca laranja de 120 pt com a chama escura no centro, "Habit RPG" abaixo e "66
  DIAS" ("66 DAYS" em en) no rodapé, sem `ActivityIndicator`. Para segurar a tela: capturar logo depois do `open`;
  se o boot for rápido demais, atrasar as requisições das fontes (`.ttf`) pelo agent-browser, se ele permitir. O
  idioma da abertura é o do aparelho até o banco abrir (`useAppBootstrap.ts:23`), então em en o navegador precisa
  estar em inglês. Se nenhuma captura pegar a tela, o critério vira 🔒 e roteiro manual no Expo Go (abrir o app
  frio).
- F2, depois da abertura o app segue igual: primeiro uso cai nas boas-vindas; programa em andamento cai na Hoje.
- F3, favicon: a aba do navegador mostra a chama laranja; `GET /favicon.ico` (ou o `href` do `<link rel="icon">`)
  devolve 48 × 48.
- F4, arquivos: `sips -g pixelWidth -g pixelHeight assets/icon.png assets/favicon.png` e o `appIcon.test.ts`.
- Só no iPhone (🔒, roteiro manual): o ícone na tela inicial e a abertura nativa (build de desenvolvimento, F9); o
  lembrete diário e o resgate na tela bloqueada (Expo Go, com lembretes ligados). O texto das notificações é
  provado pelo Vitest.

## 9. Critérios de aceite (rascunho para o `/test`)

- Lembrete diário de Flexões na semana 1, âncora "Depois de acordar": título "Flexões", corpo "Depois de acordar, eu
  vou fazer 1 flexão." (en: "After I wake up, I will do 1 push-up.").
- Lembrete diário de Acordar no horário: corpo com o horário da semana, como hoje ("Depois do café da manhã, eu vou
  levantar às 08:00.").
- Lembrete diário de quest sem versão mínima no catálogo (Celular fora do quarto): corpo com a ação, como hoje.
- Resgate da água: título "Beber água: só o mínimo hoje", corpo "2 faltas seguidas. Hoje a versão mínima já basta:
  Um copo de água." (en: "2 misses in a row. Today the minimal version is enough: One glass of water.").
- Abertura no web nos dois viewports e idiomas, como em F1.
- `assets/icon.png` 1024 × 1024 e `assets/favicon.png` 48 × 48, com as cores dos tokens (teste).
- Ícone na tela inicial do iPhone: 🔒 até a F9.

---

# Etapa 2: blueprint técnico

## 10.1 Ordem de implementação e de commit

| # | Commit | Arquivos |
| --- | --- | --- |
| 1 | `feat(engine): tell reminders when the day asks for the minimal version` | `src/engine/types.ts` (só o campo `minimal`), `src/engine/reminders/schedule.ts`, `src/engine/__tests__/reminders.test.ts` |
| 2 | `refactor(ui): move the flame path to its own module` | `src/ui/icons/flamePath.ts` (novo), `src/ui/icons/QuestIcons.tsx` (só o import e o `d`) |
| 3 | `feat(ui): add the app mark` | `src/ui/components/AppMark.tsx` (novo), `src/ui/tokens.ts` (bloco `APP_MARK_*`), `src/ui/index.ts` (uma linha) |
| 4 | `feat(assets): app icon and favicon with the streak flame` | `assets/icon.svg` (novo), `assets/icon.png`, `assets/favicon.png`, `src/ui/__tests__/appIcon.test.ts` (novo) |
| 5 | `feat(app): opening screen with the app mark` | `src/features/app/BootLoading.tsx` |
| 6 | `feat(app): daily reminder carries the goal of the day` | `src/features/reminders/reminderRequests.ts` |
| 7 | `feat(i18n): minimal-version actions, rescue and opening texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` (blocos desta feature), `src/i18n/__tests__/reminderTexts.test.ts`, `src/i18n/__tests__/plurals.test.ts` |
| 8 | `docs(docs): app icon and opening` | `assets/README.md`*, `docs/SCREENS.md`, `docs/design/README.md` |
| 9 | `docs(claude): app mark in the design system list` | `AGENTS.md` |
| 10 | `docs(features): app-icon-splash` | `docs/features/app-icon-splash/`, `specs/app-icon-splash.md` (frontmatter) |

\* `assets/README.md` é da camada `assets`; se o revisor preferir, entra no commit 4.

Os commits 6 e 7 dependem um do outro para o `pnpm test` passar (o 6 lê chaves que o 7 cria, e o teste do 7 cobre o
6). O `revisor-codigo` pode juntar os dois num commit `feat(app)` ou manter a ordem e aceitar o teste vermelho entre
eles; o padrão do repo tem sido manter separado por camada.

`src/engine/types.ts`, `src/ui/tokens.ts`, `src/ui/index.ts`, `src/ui/icons/QuestIcons.tsx`, `src/i18n/*.ts`,
`AGENTS.md`, `docs/SCREENS.md` e `docs/design/README.md` têm edições de outras features no working tree. Nos commits
desta, use `git add -p` só com os blocos listados aqui.

## 10.2 Engine

`src/engine/reminders/schedule.ts`, dentro de `reminderSchedule`:

```diff
-import { isDoneOn, type ProgramState, scheduledOn, validateProgramState } from "../progression/day";
+import { isDoneOn, isMinimalPhase, type ProgramState, scheduledOn, validateProgramState } from "../progression/day";
 ...
-    for (const { quest, item, weekNumber } of scheduledOn(input, date)) {
+    for (const scheduled of scheduledOn(input, date)) {
+      const { quest, item, weekNumber } = scheduled;
       if (quest.status !== "active") continue;
       ...
       candidates.push({
         kind: rescue ? "rescue" : "daily",
         questId: quest.questId,
         anchor: quest.anchor,
         date,
         minutes,
         clock: isSleepGoal(quest.goal) ? item.goal : null,
+        minimal: isMinimalPhase(input, scheduled),
       });
```

Testes novos em `reminders.test.ts`, no `describe("agenda de lembretes")`, com os builders que o arquivo já usa
(`weekPlanBuilder`, `weekItemBuilder`, `programQuestBuilder`):

- "lembrete diário nas semanas 1 a 3 pede a versão mínima": `push_ups` na semana 1, `minimal === true`.
- "quest de sono não pede a versão mínima": `wake_on_time`, `minimal === false` e `clock` preenchido.
- "quest sem versão mínima no catálogo fica com a ação": `phone_out_of_bedroom`, `minimal === false`.
- "resgate depois da semana 3 não pede a versão mínima": reaproveitar o cenário de "o resgate vale depois da semana
  3" e conferir `minimal === false`.

## 10.3 Assets

`assets/icon.svg` (novo). Fundo em toda a área (o iOS aplica a máscara de cantos), chama centrada na vertical pela
caixa do desenho (a chama ocupa y de 2 a 18 no `viewBox` de 24, então o centro fica em 10):

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="shade" x1="0.33" y1="0.03" x2="0.67" y2="0.97">
      <stop offset="0" stop-color="#0C0A08" stop-opacity="0"/>
      <stop offset="1" stop-color="#0C0A08" stop-opacity="0.3"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="#FC6A00"/>
  <rect width="1024" height="1024" fill="url(#shade)"/>
  <path transform="translate(239 285) scale(22.75)" fill="#0C0A08" d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6c.5 2 1.5 3 2.5 3c0-3-1-5 0-8z"/>
</svg>
```

O gradiente (0,33; 0,03) → (0,67; 0,97) é o 160° do CSS do artboard. A chama tem 546 px de caixa (64/120 do lado,
como no artboard) e 455 px de altura.

Geração, da raiz do repo:

```bash
sips -s format png assets/icon.svg --out assets/icon.png
sips -s format png -z 48 48 assets/icon.svg --out assets/favicon.png
sips -g pixelWidth -g pixelHeight assets/icon.png assets/favicon.png
```

O PNG sai com canal alfa, todo opaco (medido nesta análise: alfa 255 em toda a amostra). O prebuild tira o canal do
ícone do iOS (`withIosIcons.js:217`). Peso medido: cerca de 880 KB o ícone e 3 KB o favicon. O ícone não entra no
bundle de JavaScript.

`assets/README.md`: o primeiro parágrafo fala dos "Ícones do app". Acrescentar uma seção curta "Ícone do app" com a
origem (`icon.svg`, só cores dos tokens, chama do `FLAME_PATH`), os três comandos acima, a regra "regerar os dois PNG
sempre que o SVG mudar" e que o `pnpm test` confere tamanho, cores e chama.

## 10.4 UI

`src/ui/icons/flamePath.ts` (novo):

```ts
export const FLAME_PATH = "M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6c.5 2 1.5 3 2.5 3c0-3-1-5 0-8z";
```

`src/ui/icons/QuestIcons.tsx`: `FlameIcon` passa a usar `<Path d={FLAME_PATH} />`. O arquivo importa
`react-native-svg`, que não carrega no Vitest em ambiente node; por isso o caminho sai para um módulo `.ts` puro.

`src/ui/tokens.ts`, bloco novo no fim:

```ts
/** Opening-screen mark: the app icon drawn in the app. */
export const APP_MARK_SIZE = 120;

export const APP_MARK_RADIUS = 28;

export const APP_MARK_ICON_SIZE = 64;

/** Background color laid over the accent toward the bottom of the mark; the app icon uses the same shade. */
export const APP_MARK_SHADE_OPACITY = 0.3;
```

`src/ui/components/AppMark.tsx` (novo), seguindo `SceneCardVeil` (`Scene.tsx:128`) para o gradiente:

```tsx
export function AppMark() {
  const shadeId = useGradientId("appMarkShade");
  const iconOffset = (APP_MARK_SIZE - APP_MARK_ICON_SIZE) / 2;
  return (
    <View {...hiddenFromAccessibility}>
      <Svg width={APP_MARK_SIZE} height={APP_MARK_SIZE}>
        <Defs>
          <LinearGradient id={shadeId} x1="0.33" y1="0.03" x2="0.67" y2="0.97">
            {veilStops(APP_MARK_SHADE, colors.background)}
          </LinearGradient>
        </Defs>
        <Rect width={APP_MARK_SIZE} height={APP_MARK_SIZE} rx={APP_MARK_RADIUS} fill={colors.accent} />
        <Rect width={APP_MARK_SIZE} height={APP_MARK_SIZE} rx={APP_MARK_RADIUS} fill={`url(#${shadeId})`} />
        <G x={iconOffset} y={iconOffset} scale={APP_MARK_ICON_SIZE / 24}>
          <Path d={FLAME_PATH} fill={colors.background} />
        </G>
      </Svg>
    </View>
  );
}
```

com `const APP_MARK_SHADE: VeilStops = [[0, 0], [1, APP_MARK_SHADE_OPACITY]]` no próprio arquivo e o 24 como
constante nomeada (`FLAME_VIEWBOX_SIZE`, em `flamePath.ts`). Reexportar em `src/ui/index.ts`.

`src/ui/__tests__/appIcon.test.ts` (novo), descrito em §7. Esboço:

```ts
const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

function pngSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(join(ROOT, file));
  expect(bytes.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

it("o ícone do app é um PNG de 1024 × 1024", () => {
  expect(pngSize("assets/icon.png")).toEqual({ width: 1024, height: 1024 });
});
it("o ícone usa só o laranja e o fundo do tema", () => {
  const hexes = readFileSync(join(ROOT, "assets/icon.svg"), "utf8").match(/#[0-9A-Fa-f]{6}/g) ?? [];
  expect(new Set(hexes.map((hex) => hex.toUpperCase()))).toEqual(new Set([colors.accent, colors.background]));
});
```

e os casos da sombra (`stop-opacity="${APP_MARK_SHADE_OPACITY}"`), da chama (`d="${FLAME_PATH}"`), do favicon e do
`app.json`.

## 10.5 App

`src/features/app/BootLoading.tsx`:

```tsx
export function BootLoading() {
  const { t } = useTranslation();
  return (
    <View style={styles.container} accessibilityLabel={t("common.loading")}>
      <View style={styles.center}>
        <AppMark />
        <AppText variant="title">{t("common.appName")}</AppText>
      </View>
      <AppText variant="label" tone="muted" style={styles.footer}>
        {t("boot.programDays", { count: PROGRAM_DAYS })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: space[6] },
  footer: { textAlign: "center", textTransform: "uppercase", paddingBottom: space[10] },
});
```

`PROGRAM_DAYS` vem de `@/engine/constants` (linha 145). Envolver em `SafeAreaView` não é preciso: o rodapé tem 40 pt
e o boot roda antes do `ThemeProvider`, como hoje.

`src/features/reminders/reminderRequests.ts`:

```diff
 function textOf(item: ReminderItem, translate: TFunction): Pick<ReminderRequest, "title" | "body"> {
   const name = translate(`quests.${item.questId}.name`);
   if (item.kind === "rescue") {
     return {
       title: translate("notifications.rescue.title", { quest: name }),
-      body: translate("notifications.rescue.body", {
-        misses: RESCUE_AFTER_MISSES,
+      body: translate("notifications.rescue.body", {
+        count: RESCUE_AFTER_MISSES,
         minimal: translate(`quests.${item.questId}.minimal`),
       }),
     };
   }
   return {
     title: name,
     body: translate("ifThen.sentence", {
       anchor: translate(`ifThen.anchors.${item.anchor}`),
-      action: questAction(translate, item.questId, item.clock),
+      action: item.minimal
+        ? translate(`quests.${item.questId}.minimalAction`)
+        : questAction(translate, item.questId, item.clock),
     }),
   };
 }
```

`questAction` (`src/features/onboarding/questAction.ts`) não muda: a Hoje e o plano continuam com a ação genérica.

## 10.6 i18n

Use `/i18n-sync`. `ifThen.sentence` não muda ("{{anchor}}, eu vou {{action}}." / "{{anchor}}, I will {{action}}.").

`quests.<id>.minimalAction`, ao lado de `minimal` em cada quest. Completa a frase depois de "eu vou" / "I will";
começa em minúscula e repete o número do `minimal` de cada quest:

| id | pt-BR | en |
| --- | --- | --- |
| `water` | beber um copo de água | drink one glass of water |
| `social_media` | ficar dentro do limite de hoje | stay within today's limit |
| `morning_sunlight` | pegar 2 minutos de sol na janela ou na rua | get 2 minutes of sunlight by the window or outside |
| `push_ups` | fazer 1 flexão | do 1 push-up |
| `sit_ups` | fazer 1 abdominal | do 1 sit-up |
| `strength_training` | vestir a roupa de treino e treinar 2 minutos | put on my workout clothes and train for 2 minutes |
| `walk_run` | caminhar 200 metros | walk 200 meters |
| `cycling` | pedalar 2 minutos | ride for 2 minutes |
| `stretching` | alongar 2 minutos | stretch for 2 minutes |
| `balanced_meal` | pôr um vegetal no prato | put one vegetable on my plate |
| `meditate` | meditar 1 minuto | meditate for 1 minute |
| `journal` | escrever 1 linha no diário | write 1 line in my journal |
| `breathing` | respirar com calma por 1 minuto | breathe slowly for 1 minute |
| `gratitude` | anotar 1 gratidão | write down 1 thing I'm grateful for |
| `reading` | ler 1 página | read 1 page |
| `reach_out` | mandar uma mensagem para alguém próximo | send a message to someone close |
| `gaming_limit` | ficar dentro do limite de games de hoje | stay within today's gaming limit |
| `study` | praticar 2 minutos | practice for 2 minutes |
| `post_meal_walk` | caminhar 2 minutos | walk for 2 minutes |
| `values_review` | escrever em 1 frase o que importa nesta semana | write in 1 sentence what matters this week |
| `kindness` | fazer um gesto pequeno de gentileza | do one small kind gesture |

As outras 11 quests (`minimalVersion: null` no catálogo) não ganham a chave: o lembrete delas nunca tem
`minimal: true`.

`notifications.rescue`:

```ts
// pt-BR
rescue: {
  title: "{{quest}}: só o mínimo hoje",
  body_one: "{{count}} falta seguida. Hoje a versão mínima já basta: {{minimal}}.",
  body_other: "{{count}} faltas seguidas. Hoje a versão mínima já basta: {{minimal}}.",
},
// en
rescue: {
  title: "{{quest}}: just the minimum today",
  body_one: "{{count}} miss in a row. Today the minimal version is enough: {{minimal}}.",
  body_other: "{{count}} misses in a row. Today the minimal version is enough: {{minimal}}.",
},
```

É o mesmo texto do aviso de resgate da Hoje (`today.rescue.body_*`, `pt-BR.ts:141`). As chaves continuam separadas
para o texto da notificação poder mudar sem mexer na Hoje.

`boot` (área nova, depois de `common`):

```ts
// pt-BR
boot: { programDays_one: "{{count}} dia", programDays_other: "{{count}} dias" },
// en
boot: { programDays_one: "{{count}} day", programDays_other: "{{count}} days" },
```

`reminderTexts.test.ts`: os fixtures ganham `minimal` (`WATER_DAILY` e `WATER_RESCUE` com `true`, `WAKE_DAILY` com
`false`); as expectativas viram "Depois de acordar, eu vou beber um copo de água." / "After I wake up, I will drink one
glass of water." e o resgate novo. Casos novos: flexões em `minimal` ("Depois de acordar, eu vou fazer 1 flexão." /
"After I wake up, I will do 1 push-up."); `phone_out_of_bedroom` com `minimal: false` mantém a ação; e a cobertura de
`minimalAction` contra `QUEST_CATALOG` nos dois idiomas.

## 10.7 Docs

- `docs/SCREENS.md:130`: linha do `Splash` passa a "Marca, nome e '66 dias'. É o carregamento do app
  (`BootLoading`), antes das boas-vindas ou da Hoje".
- `docs/design/README.md`, tabela de cores: linha `#b34a00` → "`accent` com `background` a 30% por cima
  (`APP_MARK_SHADE_OPACITY`)", uso "fim do gradiente da marca e do ícone".
- `AGENTS.md` § Design system: `AppMark` (marca da abertura, o ícone do app desenhado no app) na lista de
  componentes; § Design system ou `assets/README.md` cita `assets/icon.svg` como origem dos dois PNG.

## 10.8 Arquivos tocados

| Arquivo | Tipo |
| --- | --- |
| `src/engine/types.ts` | campo novo |
| `src/engine/reminders/schedule.ts` | 3 linhas |
| `src/engine/__tests__/reminders.test.ts` | 4 testes novos, 1 expectativa ajustada |
| `src/ui/icons/flamePath.ts` | novo |
| `src/ui/icons/QuestIcons.tsx` | import |
| `src/ui/components/AppMark.tsx` | novo |
| `src/ui/tokens.ts` | 4 constantes |
| `src/ui/index.ts` | 1 linha |
| `src/ui/__tests__/appIcon.test.ts` | novo |
| `assets/icon.svg` | novo |
| `assets/icon.png`, `assets/favicon.png` | regenerados |
| `src/features/app/BootLoading.tsx` | refeito |
| `src/features/reminders/reminderRequests.ts` | corpo e resgate |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | 21 + 2 + 2 chaves, `notifications.rescue.body` removida |
| `src/i18n/__tests__/reminderTexts.test.ts`, `plurals.test.ts` | ajustes e casos novos |
| `assets/README.md`, `docs/SCREENS.md`, `docs/design/README.md`, `AGENTS.md` | docs |

## 10.9 Constantes novas

| Constante | Valor | Origem | Provisória? |
| --- | --- | --- | --- |
| `APP_MARK_SIZE` | 120 | artboard `Splash` | não |
| `APP_MARK_RADIUS` | 28 | artboard `Splash` | não |
| `APP_MARK_ICON_SIZE` | 64 | artboard `Splash` | não |
| `APP_MARK_SHADE_OPACITY` | 0,3 | aproximação de `#b34a00` com tokens (`AIS-D3`) | não |
| `FLAME_PATH`, `FLAME_VIEWBOX_SIZE` | caminho existente, 24 | `FlameIcon` (`QuestIcons.tsx:13`) | não |

Nenhuma constante nova no motor.

## Decisões tomadas

- `AIS-D1`: o corpo do lembrete usa uma chave nova por quest (`minimalAction`) em vez de compor a frase com o
  `minimal` existente. "Depois de acordar, eu vou 1 flexão" não fecha a frase, e o `minimal` começa em maiúscula; a
  chave nova dá exatamente o exemplo do PRODUCT-SPEC.
- `AIS-D2`: a abertura é o `BootLoading` redesenhado, sem `expo-splash-screen`. Roda no Expo Go e no web, o `/test`
  consegue ver, e não fere a política do ciclo (nenhum módulo nativo novo antes da F9).
- `AIS-D3`: o fim do gradiente (`#b34a00` no artboard) sai de `colors.background` a 30% sobre `colors.accent`, como os
  tons translúcidos que o `docs/design/README.md` já aceita. Nenhuma cor nova no `tokens.ts`.
- `AIS-D4`: o motor expõe `minimal` em vez de o texto deduzir pela semana. Se `DAILY_REMINDER_WEEKS` passar de
  `MINIMAL_VERSION_WEEKS` um dia, o corpo continua certo.
- `AIS-D5`: a cor do ícone fica em sincronia por teste (`appIcon.test.ts` compara os hex do SVG com `colors`), já que o
  `app.json` não importa TypeScript. Como o `app.json` não ganha cor nenhuma, não há o que comparar nele além dos
  caminhos.
- `AIS-D6`: o favicon do web é regenerado do mesmo SVG. Custa um comando e é a única forma de o `/test` ver o ícone.

## Pós-entrega: pendências manuais

- `AIS-P1`: ver o ícone na tela inicial e a abertura no build de desenvolvimento. Origem: `app-icon-splash`. Quando:
  na F9 (`native-healthkit`), no primeiro build de desenvolvimento. Por quê: o Expo Go mostra o ícone e a abertura
  dele; o `icon` do `app.json` só entra no prebuild. Como: depois de instalar o build, conferir na tela inicial o
  quadrado laranja com a chama escura, sem borda branca; abrir o app frio e ver a marca, o nome e "66 dias" antes da
  Hoje. Sem isso, o critério fica 🔒.
- `AIS-P2`: decidir na F9 a tela de abertura nativa. Origem: `app-icon-splash`. Quando: na análise da F9. Por quê: sem
  o `expo-splash-screen`, o que o iOS mostra antes do JavaScript não foi verificado nesta análise (o modelo nativo do
  Expo não está no `node_modules`). Como: no build de desenvolvimento, abrir o app frio e ver se há um clarão antes da
  abertura escura; se houver, `npx expo install expo-splash-screen` e o plugin com `backgroundColor: "#0C0A08"`
  (`colors.background`), `image: "./assets/icon.png"` e `imageWidth: 120`, mais um caso no `appIcon.test.ts` que
  compara essa cor com o token.
- `AIS-P3` (opcional): conferir no Expo Go um lembrete diário e um resgate na tela bloqueada. Origem:
  `app-icon-splash`. Quando: depois do merge. Como: com lembretes ligados e uma quest na semana 1, ajustar o horário
  da âncora para daqui a dois minutos nos Ajustes e bloquear o iPhone; o corpo traz a versão mínima ("Depois de
  acordar, eu vou fazer 1 flexão."). Os lembretes antigos são substituídos na primeira abertura
  (`syncReminders.ts:53`), sem reinstalar.

Nenhuma migration, nenhum backup, nenhuma permissão nova.

## Riscos

- A abertura pode durar pouco demais para o `/test` capturar no web. Mitigação em §8; no pior caso, o critério vira
  🔒 e roteiro manual.
- Durante o boot, o nome pode aparecer na fonte do sistema, porque as fontes carregam junto com o banco. Mudar a
  ordem do boot para isso está fora do escopo.
- O `sips` só existe no macOS. Quem regenerar o ícone em outro sistema precisa de outro conversor; o `assets/README.md`
  registra isso.
- `minimalAction` duplica o número de cada `minimal` em texto. Se o catálogo mudar uma versão mínima, as duas chaves
  mudam juntas (a skill `/new-quest` deve citar a chave nova; ver `AIS-Q5`).
- Sem o `expo-splash-screen`, a F9 pode mostrar um clarão branco entre o launch screen e a abertura (`AIS-P2`).

## Perguntas em aberto

- `AIS-Q1`: a abertura nativa entra agora, pelo `expo-splash-screen`, como a spec permite? Adotada: não; a abertura é
  o `BootLoading` redesenhado e a nativa fica para a F9 (`AIS-P2`). Descartada: `npx expo install expo-splash-screen`
  agora, porque a política do ciclo proíbe módulo nativo novo antes da F9 e o resultado só seria visto no build da F9.
- `AIS-Q2`: como o lembrete diário mostra a meta do dia? Adotada: frase se–então com a ação da versão mínima, por uma
  chave nova por quest ("Depois de acordar, eu vou fazer 1 flexão."). Descartadas: anexar o `minimal` existente
  ("eu vou fazer flexões: 1 flexão"), que lê mal; e interpolar o número do motor numa frase por unidade, que pede
  regras de plural para 12 unidades sem ganho no texto.
- `AIS-Q3`: o texto do resgate muda? Adotada: só o corpo, para o mesmo texto do aviso da Hoje ("2 faltas seguidas.
  Hoje a versão mínima já basta: Um copo de água."), com plural. Descartadas: manter "Ficou 2 vezes seguidas sem
  fazer", menor raio porém fora do tom do resto do app; e o texto literal do artboard ("Hoje vale só 1 minuto, depois
  do jantar"), que pediria a ação mínima também para as 11 quests sem versão mínima no catálogo.
- `AIS-Q4`: brilho laranja e animação de entrada da marca? Adotada: fora do corte; nenhum componente do repo usa
  sombra e a tela dura o tempo do boot. Descartada: `boxShadow` com `withOpacity(colors.accent, 0.35)` e uma
  entrada de 0,6 s.
- `AIS-Q5`: a skill `/new-quest` deve passar a pedir `minimalAction` quando a quest tem `minimalVersion`? Adotada: o
  teste de cobertura em `reminderTexts.test.ts` já reprova a quest nova sem a chave; a skill fica como está nesta
  entrega. Descartada: editar `.claude/skills/new-quest/SKILL.md` agora, fora das áreas que esta rodada pode tocar.
