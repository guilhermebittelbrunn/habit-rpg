# Plano: onboarding-polish (F2, boas-vindas e fechamento do onboarding)

Spec de origem: [`specs/onboarding-polish.md`](../../../../specs/onboarding-polish.md) (`status: approved`, F2,
`depends_on: [onboarding-questionnaire, reminders]`). As duas dependências estão entregues e arquivadas
(`docs/features/onboarding-questionnaire/`, `docs/features/reminders/`).

O plano parte do working tree, não do `main`. A `quest-card-scenes`, a `today-visual` e a `quest-detail` estão no disco
sem commit, com o `review` em `in-progress`. A `celebrations` está em `/develop` neste momento, em paralelo a esta
análise, e ainda não deixou nada no disco (`assets/illustrations/extras/` e `src/features/celebrations/` não existem
às 03:37). Este plano usa duas peças que ela cria, a folha do personagem (`EXTRA_ART.character_sheet`) e o
`CelebrationScreen`, e por isso o `/develop` desta feature só começa depois do `/develop` da `celebrations` (§10.0).

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/design/` ou o padrão do repo e, na ambiguidade
real, o menor raio de impacto. A numeração continua a da `celebrations`: decisões a partir de D348, perguntas a partir
de Q122, pendências a partir de P18. Não há regra nova de motor, então não há R nova. Os critérios do `/test` (T1 em
diante) valem só neste plano.

Herança obrigatória: o defeito T11b da `quest-card-scenes` (o fundo do onboarding some por um quadro em 8 de 15 trocas
de pergunta e na entrada de `/result`, `/if-then` e `/plan-review`). O plano dela (§7, "Onboarding") mandou a
correção para esta feature, e ela entra no corte (§7.4).

Nada da `review-polish`, da `insight-profile-polish`, da `settings-polish` ou da `milestones` entra aqui. A linha do
Apple Health e o diálogo do refazer nos Ajustes são da `settings-polish`; o contrato de streak é da `milestones`.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** O primeiro uso passa a abrir numa tela de boas-vindas com o personagem; a tela do Apple Health sem dados
diz que dá para conectar depois em Ajustes; e, entre a confirmação do plano e a Hoje, uma tela explica os lembretes e
oferece ativar ou pular. De carona, o fundo ilustrado do onboarding para de piscar.

**Objetivos (corte mínimo da spec, item a item):**

| Item da spec | Como o plano entrega |
|--------------|----------------------|
| O primeiro uso abre as boas-vindas com o personagem, o que é o programa e o tempo estimado; "Começar" leva à primeira pergunta | Rota nova `app/(onboarding)/welcome.tsx`. `app/index.tsx:10` passa a mandar para `/welcome` quando não há programa nem rascunho (`entryRoute`, D349). Layout do padrão "Celebração" (`CelebrationScreen` da `celebrations`, D351) com o céu de `morning_sunlight` atrás e o corpo inteiro da folha do personagem recortado como no artboard `Welcome` (`CharacterFigure`, D352). |
| Sem dados do Apple Health ou com acesso negado, a tela diz que o plano usa as respostas e que dá para conectar depois em Ajustes | O estado `noData` de `app/(onboarding)/health.tsx:36` ganha um rótulo e textos novos em `healthRead.noData.*` (D355). Os dois casos continuam num estado só (`useHealthRead.ts:31`), como a spec decidiu. |
| Antes da Hoje, uma tela explica os lembretes (3 primeiras semanas, tudo local) e oferece ativar ou pular; ativar dispara o pedido do iOS | Rota nova `app/(onboarding)/reminders.tsx`, aberta pela revisão do plano depois de gravar o programa, só quando a permissão ainda não foi pedida (D356). "Ativar lembretes" chama `requestPermission()` pela porta `NotificationScheduler` e, se o iOS aceitar, `requestReminderSync()` (D358). "Agora não" vai direto para a Hoje. |
| (herança) Fundo do onboarding sem piscar | `Screen` ganha `contentKey`, que remonta só o conteúdo rolável, e a pergunta deixa de remontar o fundo (`questions.tsx:73`). O `SceneBackdrop` passa `defaultSource` igual à fonte, para a imagem já sair pintada no primeiro quadro de cada rota nova no navegador (D360, D361). |

**Fora de escopo** (da spec e desta análise):

- Contrato de streak (`Contract`): `milestones`. Sem ele, o fluxo vai de `Plan` direto a `NotifPermission`.
- Juntar `if-then` e `plan-review` numa tela só, e editar a âncora em folha (`AnchorEdit`).
- Ilustrações 9:16 novas e retratos de classe no `Result` (lotes 9 e 10 do `art-prompts.md`).
- Distinguir "acesso negado" de "sem dados" (exigiria método novo no `HealthProvider`, `src/health/types.ts:39`).
- Linha do Apple Health e diálogo de confirmação do refazer nos Ajustes: `settings-polish`.
- No `HealthEmpty`, o ícone de coração cortado e a lista de quatro linhas com "—" do artboard (D355, Q124).
- Lembrar o "Agora não" entre execuções (D359).

**Corte mínimo usável no iPhone no dia seguinte:** apagar os dados, abrir o app e cair nas boas-vindas; responder,
ver o plano, confirmar, decidir os lembretes e chegar na Hoje do Dia 1. Tudo isso já é o corte da spec; não há fatia
menor que valha a pena separar.

**Camadas impactadas:** `ui` (componentes novos e dois ajustes), `app`/`features` (duas rotas, entrada, fim do
onboarding, refazer), `i18n` (três árvores). `engine`, `data` e `health` não mudam.

**Roda no Expo Go?** Sim. Nenhuma dependência nova. Usa `expo-notifications` (já na lista do `AGENTS.md`) pela porta
`NotificationScheduler`, e `react-native-svg` (`Mask`, `Image`, `LinearGradient`) para o recorte do personagem.

**Dependências:**

| Feature | Estado | O que esta usa |
|---------|--------|----------------|
| `onboarding-questionnaire` | `done`, arquivada | rotas `(onboarding)/*`, `useOnboardingGate`, `useHealthRead`, `useConfirmOnboarding` |
| `reminders` | `done`, arquivada | `NotificationScheduler`, `MemoryNotificationScheduler` com `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO`, `requestReminderSync`, `DAILY_REMINDER_WEEKS`, `RESCUE_AFTER_MISSES` |
| `quest-card-scenes` | `review` em `in-progress`, no disco | cenas em `assets/illustrations/`, `SceneImage`, `SceneBackdrop`, `questScene("morning_sunlight")` |
| `celebrations` | `develop` em andamento | `EXTRA_ART.character_sheet` (`assets/illustrations/extras/character_sheet.webp`), `CelebrationScreen` (`src/ui/components/CelebrationScreen.tsx`) |

**Muda regra do motor?** Não. Os números que aparecem nos textos já são constantes com origem (§5).

### 1.1 Fontes lidas

- Spec `specs/onboarding-polish.md` e as seções do `PRODUCT-SPEC.md` que ela cita: § Questionário (14 a 23
  perguntas), § Progressão semanal e adaptação › Lembretes (linha 280), § Integração com Apple Health › Sem dados,
  § Ilustrações (personagem próprio, folha de referência).
- `KNOWLEDGE-BASE.md`: KB-4 (versões mínimas nas semanas 1 a 3), KB-7 (resgate depois de 2 faltas), KB-10 (lembrete
  só nas 3 primeiras semanas).
- `AGENTS.md` § Lembretes, § Telas, § Design system, § Módulos nativos; `docs/ARCHITECTURE.md` não muda nada aqui.
- `docs/SCREENS.md` § 3 Onboarding, § Fluxos › Primeiro uso, § Backup e refazer, § Padrões de tela.
- Artboards `docs/design/prototype/Welcome.dc.html`, `HealthEmpty.dc.html`, `NotifPermission.dc.html`, lidos pelo
  procedimento do `docs/design/README.md`; folha `docs/design/scenes/character-sheet.webp` (quatro corpos e três rostos
  sobre fundo quase preto).
- Planos e relatórios: `docs/features/quest-card-scenes/{analyze/plan.md,test/report.md}` (T11b e §7),
  `docs/features/celebrations/analyze/plan.md` (§10.4 a §10.6, §10.10), `STATE.md` da `today-visual` e da
  `quest-detail`.
- Código: `app/index.tsx`, `app/_layout.tsx`, `app/settings.tsx`, `app/(onboarding)/*`, `src/features/onboarding/*`,
  `src/features/reminders/*` (inclusive `scheduler/`), `src/features/backup/useRedoQuestionnaire.ts`,
  `src/features/illustrations/scenes.ts`, `src/ui/components/{Scene,Screen,IllustratedScreen,HeroScreen,Button,AppText,SectionLabel}.tsx`,
  `src/ui/tokens.ts`, `src/ui/index.ts`, `src/health/MockHealthProvider.ts`, `src/i18n/pt-BR.ts`,
  `src/i18n/__tests__/engineKeys.test.ts`, `node_modules/react-native-web/dist/exports/Image/index.js` e
  `.../modules/ImageLoader/index.js` (causa do T11b), `node_modules/react-native-svg/lib/module/web/utils/prepare.js`
  (o `href` de `Image` resolve asset no navegador).

**Referências não lidas:** nenhuma. O artifact do Claude Design não foi aberto; os arquivos em `docs/design/` bastaram.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D348 | As boas-vindas são a rota `app/(onboarding)/welcome.tsx` (`/welcome`), dentro do grupo do onboarding | Rota solta em `app/welcome.tsx` | O gate do grupo (`app/(onboarding)/_layout.tsx:16`) já deixa passar o primeiro uso e o refazer e já leva para a Hoje quem tem programa sem rascunho. As rotas vizinhas seguem o mesmo nome curto (`questions`, `health`). |
| D349 | Entrada: com programa vai para a Hoje; sem programa e com rascunho vai para `/questions`; sem nada vai para `/welcome`. A regra vira a função pura `entryRoute` em `src/features/onboarding/entryRoute.ts`, com teste | Sempre `/welcome` sem programa | O rascunho só nasce quando a primeira resposta é gravada (`useQuestionnaire.ts:98-119`); quem tem rascunho já passou pelas boas-vindas. Retomar direto na pergunta poupa um toque. Q126. |
| D350 | O refazer dos Ajustes abre `/welcome` em vez de `/questions` (`useRedoQuestionnaire.ts:47`), com o mesmo texto | Manter `/questions` | Recomendação da spec ("As boas-vindas aparecem no refazer?") e o `docs/SCREENS.md` (`RedoQuestionnaire -- confirmar --> Welcome`). A `settings-polish` conta com isso (`specs/settings-polish.md:72`). |
| D351 | O layout das boas-vindas reusa o `CelebrationScreen` da `celebrations`: `backdrop` com o céu, `hero` com o personagem, `eyebrow` laranja, `title`, `body`, `action` "Começar". A linha "Uns 5 minutos…" entra como `children`, logo acima do botão | Layout próprio na feature; prop nova `caption` no `CelebrationScreen` | O `docs/SCREENS.md` § Padrões de tela pede usar um padrão existente antes de inventar outro, e o artboard `Welcome` é o padrão "Celebração" (cena, texto embaixo, botão único). Uma prop nova mexeria num arquivo que a `celebrations` está escrevendo agora. O custo é a linha ficar acima do botão, não abaixo como no artboard. Q123. |
| D352 | O personagem é o primeiro corpo da folha (`EXTRA_ART.character_sheet`), recortado num retângulo de 160 × 500 do artboard com as bordas esmaecidas, num componente novo `CharacterFigure` (`react-native-svg`: `Image` dentro de duas `Mask` com `LinearGradient`) | `CroppedImage` da `celebrations` (só recorta quadrado); `IllustratedScreen` com a folha inteira de fundo, como a tabela de impacto da spec sugere; véu na cor de fundo nas bordas em vez de máscara | O artboard define o recorte (`Welcome.dc.html`, `.hero`: folha a 567 px em `11px -28px`, máscara lateral 0 → 8% → 84% → 100% e de baixo 0 → 22%), e a spec diz que ele vale ("O artboard `Welcome` já define o recorte"). A folha inteira de fundo mostraria os quatro corpos e os três rostos. A folha tem fundo quase preto: sem máscara de verdade, o recorte vira uma faixa escura com borda dura sobre o céu, e um véu na cor de fundo só escurece a borda. `react-native-svg` está na lista do `AGENTS.md`, e o `href` do `Image` dele resolve asset no navegador (`web/utils/prepare.js:86`). |
| D353 | O céu é a cena `morning_sunlight` (`questScene`) no topo, em 560/844 da altura da janela, recortada com foco x 0,62, y 0,5 (`SceneImage`), sob um véu de baixo para cima (opacidade 1 → 0,6 em 35% → 0,25 no topo) num componente novo `SceneSky` | `SceneHero` (véus da tela da quest, 300 pt); nova variante de véu dentro de `Scene.tsx` | Os valores são os do artboard (`.sky` e `.sky::after`). O `SceneHero` tem véus e altura próprios da tela da quest. Um arquivo novo evita mais uma mudança no `Scene.tsx`, que a `celebrations` também edita. |
| D354 | O personagem flutua 6 pt para cima e volta em 4 s, em laço, com `Animated` e o `useReducedMotion` de `src/ui/motion.ts:34` (parado com "reduzir movimento") | Sem animação | É a intenção do artboard (`@keyframes float`, desligado em `prefers-reduced-motion`). O repo já tem o padrão (`AGENTS.md` § Design system, "Animação"). |
| D355 | `HealthEmpty` fica dentro do estado `noData` da tela atual: o card ganha um rótulo ("Sem dados do Apple Health"), título e corpo novos, e o corpo diz que dá para conectar depois em Ajustes. Sem ícone, sem a lista de "—" e sem a frase "as quests de passos e sono passam a se concluir sozinhas" | Redesenhar a tela inteira como o artboard | O corte da spec é o texto. A conclusão automática só existe com o HealthKit (F9, `native-healthkit`); prometê-la agora seria falso. Negado e sem dados seguem juntos (spec, Riscos). Q124. |
| D356 | A tela de lembretes é `app/(onboarding)/reminders.tsx` (`/reminders`). Ela aparece depois que o programa foi gravado, e só se `getPermission()` devolver `undetermined`. Quem decide é `routeAfterOnboarding(scheduler)` (`src/features/onboarding/afterOnboarding.ts`), chamado pela revisão do plano depois do `confirm` | Mostrar antes de gravar; checar a permissão dentro da própria tela e redirecionar | Recomendação da spec ("só aparece com a permissão ainda não pedida"). O `docs/SCREENS.md` põe `NotifPermission` depois de `Plan`/`Contract`. Depois de gravar, o `requestReminderSync()` chamado por `askReminderPermission` já encontra o programa. Decidir antes de navegar evita um quadro da tela de lembretes antes do redirecionamento. |
| D357 | Navegação no fim: a revisão faz `router.dismissAll()` e `router.replace(next)`, como hoje (`plan-review.tsx:32-33`). A tela de lembretes sai com `if (router.canDismiss()) router.dismissAll(); router.replace("/today")`, como `app/settings.tsx:38-39`. O `Stack` do grupo declara `reminders` com `gestureEnabled: false` | Voltar por gesto até a revisão | Com o programa gravado e o rascunho apagado, voltar à revisão mostraria um plano que já não existe. |
| D358 | A lógica de "pedir e, se aceitar, sincronizar" sai de `useReminderSettings.enable` (`useReminderSettings.ts:95-109`) para `askReminderPermission(scheduler, onGranted)` em `src/features/reminders/askReminderPermission.ts`, usada pelos Ajustes e pela tela nova | Copiar as linhas no hook novo | Duas cópias do mesmo pedido divergiriam. A função recebe a porta e o callback por parâmetro, então dá para testar com o `MemoryNotificationScheduler` sem carregar `expo-notifications`. |
| D359 | "Agora não" não grava nada. Enquanto o iOS não foi perguntado, a tela volta no próximo refazer | Chave nova em `settings` ("lembrete recusado em…") | A spec manda mostrar "com a permissão ainda não pedida", e "Agora não" não pede. O refazer é raro. Sem chave, não há migration nem mudança no backup. Q125. |
| D360 | T11b, trocas de pergunta: `Screen` ganha `contentKey?: Key`, aplicado só ao `ScrollView` (ou à `View` sem rolagem). `questions.tsx` passa `contentKey={question.id}` no lugar de `key={question.id}`; fundo e rodapé ficam montados | Tirar o `key` sem pôr nada (a rolagem da pergunta anterior passaria para a seguinte); fundo persistente no `_layout` do grupo | O `key` hoje reinicia a rolagem a cada pergunta, e isso precisa continuar. Um fundo no layout exigiria telas transparentes, e na pilha nativa do iOS as duas telas apareceriam uma sobre a outra durante o deslize. |
| D361 | T11b, entrada de rota: `SceneBackdrop` passa `defaultSource` igual à fonte (quando ela não é lista) | `Image.prefetch` das 4 cenas no layout do grupo | No navegador, todo `Image` montado começa em `IDLE` e não pinta nada até o efeito rodar (`react-native-web/dist/exports/Image/index.js:155-174`); o `ImageLoader` só marca a imagem como carregada quando ela vem de `prefetch` (`modules/ImageLoader/index.js`). Com `defaultSource`, o primeiro quadro já usa a mesma URL (`selectedSource = defaultSource`, linha 181). O `prefetch` pede a URI do asset, que o RN Web não expõe para módulos importados. No iOS, `defaultSource` é a imagem local mostrada enquanto a fonte carrega; o efeito lá fica 🔒 (P18). |
| D362 | Tela de lembretes: `Screen` com `scroll`, `footer` e o novo `centerContent` (conteúdo centrado na vertical quando cabe); `IconTile` (72 pt, laranja a 14%) com `BellIcon`; título em `title`; corpo em `muted`; card `ReminderIntroCard` com três pontos numerados "01/02/03" em mono laranja; rodapé com "Ativar lembretes" (`primary`) e "Agora não" (`ghost`) | Card de permissão dos Ajustes (`ReminderPermissionCard`) | É o artboard `NotifPermission`. O card dos Ajustes mostra status e botão de abrir os Ajustes do iPhone, que não cabem no primeiro contato. |
| D363 | Os textos das três telas partem do protótipo (tom) e são ajustados ao que o motor faz: o lembrete chega "nos dias de cada quest, no horário do momento dela" (`reminderSchedule`, `src/engine/reminders/schedule.ts:72-88`), com `DAILY_REMINDER_WEEKS` e `RESCUE_AFTER_MISSES` interpolados, como `settings.reminders.explanation` já faz | Copiar o protótipo ao pé da letra ("um lembrete por quest") | Uma quest de 3× por semana não recebe lembrete todo dia. O protótipo é nosso; não há texto do app de referência. |
| D364 | Chaves de i18n em `welcome.*`, `notifPermission.*` e `healthRead.noData.*`, no topo da árvore | `onboarding.welcome.*` | O teste `src/i18n/__tests__/engineKeys.test.ts:139` exige que toda chave de `onboarding` seja id de pergunta. |
| D365 | Docs: `docs/SCREENS.md` (rotas de `Welcome`, `HealthEmpty` e `NotifPermission`, fluxo sem `Contract` até a `milestones`), `AGENTS.md` § Design system (componentes novos) e `docs/PENDING.md` (P18) | Deixar para o `/spec --sync` | `AGENTS.md` § Telas: "Tela nova ou mudança de fluxo atualiza o `SCREENS.md` no mesmo commit". |
| D366 | Tokens do artboard que saem da grade: `ICON_TILE_RADIUS = 20` e as medidas do recorte (160 × 500 sobre 567) | Arredondar para `radius.lg`/`radius.xl` | Mesmo critério da `celebrations` com `MEDAL_RADIUS` (D341 dela): medida do artboard como token nomeado; o `/review` decide se arredonda. Q128. |

### 3. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. O programa em andamento não muda; streak, XP e Dia N ficam como estão. O
formato do backup não muda.

Mapa dos campos que as telas mostram (item 7 do roteiro: "ajustar algo que já existe"):

| Campo na tela | Origem real |
|---------------|-------------|
| "Programa de 66 dias" | `PROGRAM_DAYS` (`src/engine/constants.ts:123`) |
| Personagem | `EXTRA_ART.character_sheet` (asset da `celebrations`) |
| Céu | `QUEST_SCENES.morning_sunlight` (`scenes.ts:56`) |
| "Uns 5 minutos" | texto fixo (Q122) |
| Sem dados do Apple Health | `useHealthRead` → `noData` (`useHealthRead.ts:31`), que junta leitura falha e leitura vazia (`healthInput.ts:8-34`) |
| "3 primeiras semanas" | `DAILY_REMINDER_WEEKS` (`constants.ts:220`) |
| "2 vezes seguidas" | `RESCUE_AFTER_MISSES` (`constants.ts:218`) |
| Permissão do iOS | `NotificationScheduler.getPermission()`/`requestPermission()` (`scheduler/types.ts:20-27`) |

### 4. Contrato: tipos do motor

N/A. Nenhum tipo do motor muda. Os tipos novos são da camada de feature:

```ts
// src/features/onboarding/entryRoute.ts
export type EntryRoute = "/today" | "/questions" | "/welcome";
export function entryRoute(state: { hasProgram: boolean; hasDraft: boolean }): EntryRoute;

// src/features/onboarding/afterOnboarding.ts
export type AfterOnboardingRoute = "/reminders" | "/today";
export function routeAfterOnboarding(scheduler: NotificationScheduler): Promise<AfterOnboardingRoute>;

// src/features/reminders/askReminderPermission.ts
export function askReminderPermission(
  scheduler: NotificationScheduler,
  onGranted: () => Promise<unknown>,
): Promise<ReminderPermission>;
```

### 5. Motor: regras

Nenhuma regra nova ou alterada. Os textos só mostram constantes que já existem:

| Número no texto | Origem | Constante | Teste que já prova |
|-----------------|--------|-----------|--------------------|
| 66 dias | `PRODUCT-SPEC.md` § Visão geral | `PROGRAM_DAYS` | testes do planner/progressão |
| 3 semanas de lembrete | KB-10; `PRODUCT-SPEC.md` § Progressão › Lembretes | `DAILY_REMINDER_WEEKS` | `src/engine/__tests__/` da `reminders` (`reminderSchedule`) |
| 2 faltas para o resgate | KB-7 | `RESCUE_AFTER_MISSES` | idem |

**Casos de referência.** As fixtures `life-reset-run-1/2` ainda não existem (pendência aberta em `docs/PENDING.md`);
esta entrega não mexe em regra, então não as afeta.

### 6. Saúde

- Lê: nada novo. A tela continua usando `readHealth` (`healthInput.ts:8`) pelo `HealthProvider`.
- Escreve: nada.
- Mock: os cenários `noData` e `denied` (`MockHealthProvider.ts:11`, `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`) produzem o
  estado `noData`; `typical` produz o card de resumo, que não muda.
- Sem permissão: o fluxo segue igual, com o texto novo. A quest fica manual, como hoje.

Notificações: o reagendamento depois de ativar usa a fila existente (`requestReminderSync`); nada muda no limite de 64
nem na regra das 3 semanas. Nenhum dado sai do aparelho.

### 7. Telas

#### 7.1 Rotas e navegação

| Rota | Arquivo | Chega por | Sai para |
|------|---------|-----------|----------|
| `/welcome` | `app/(onboarding)/welcome.tsx` (novo) | `app/index.tsx` (primeiro uso, sem rascunho); "Refazer o questionário" nos Ajustes | `router.push("/questions")` |
| `/questions` | sem mudança de fluxo | "Começar"; entrada com rascunho | `/health` |
| `/health` | estado `noData` com texto novo | | `/result` |
| `/plan-review` | confirmar decide o próximo | | `/reminders` ou `/today` |
| `/reminders` | `app/(onboarding)/reminders.tsx` (novo), sem gesto de voltar | revisão do plano, com permissão `undetermined` | `/today` (Ativar, depois da resposta do iOS; ou Agora não) |

Recarregar o navegador em `/reminders` reabre o gate do grupo: com programa e sem rascunho, ele manda para a Hoje
(`_layout.tsx:16`). A decisão dos lembretes fica para os Ajustes. É aceitável e entra nos critérios (T12).

#### 7.2 Hooks e módulos por caso de uso

- `entryRoute(state)` (puro): usado por `app/index.tsx`.
- `routeAfterOnboarding(scheduler)`: usado por `plan-review.tsx` depois do `confirm`. Erro na consulta → `/today`.
- `askReminderPermission(scheduler, onGranted)`: pede; se `granted`, chama `onGranted` (`requestReminderSync`);
  exceção no pedido → `unavailable`.
- `useReminderPrompt()` (novo, `src/features/reminders/useReminderPrompt.ts`): `{ isRequesting, enable() }`. Um pedido
  por vez (ref); depois de responder, `isRequesting` continua `true`, porque a tela vai sair (mesmo padrão de
  `useConfirmOnboarding.ts:50`).
- `useReminderSettings.enable` passa a chamar `askReminderPermission`; o comportamento dos Ajustes não muda.
- `welcomeArt.ts` (novo, `src/features/onboarding/`): `welcomeSky()`, `welcomeFigure()`, `WELCOME_SKY_FOCUS`,
  `WELCOME_FIGURE_CROP`, `welcomeFigureHeight(areaHeight, topInset)`.

#### 7.3 Blocos de cada artboard e o componente que atende

`Welcome.dc.html`, de cima para baixo:

| Bloco | Componente | Falta? |
|-------|------------|--------|
| Céu `morning_sunlight` em 560 pt, foco 62%, véu de baixo para cima | `SceneSky` (novo) com `SceneImage` | novo; tokens `WELCOME_SKY_HEIGHT_RATIO`, `SKY_VEIL` |
| Personagem de corpo inteiro, 160 × 500, bordas esmaecidas, flutuando | `CharacterFigure` (novo), dentro do `hero` do `CelebrationScreen` | novo; tokens do recorte, da máscara e da flutuação |
| "PROGRAMA DE 66 DIAS" (mono, laranja) | `CelebrationScreen` `eyebrow`, `eyebrowTone="accent"` | não (da `celebrations`) |
| "Um hábito por vez vira outra vida" | `CelebrationScreen` `title` (`display` 36/40; artboard 34/40) | não |
| Frase do programa | `CelebrationScreen` `body` | não |
| "Começar" | `CelebrationScreen` `action` | não |
| "Uns 5 minutos. Tudo fica no seu iPhone, sem conta." | `AppText variant="small" tone="muted"` centrado, em `children` (acima do botão) | não; posição diverge (D351) |

`HealthEmpty.dc.html` (dentro de `health.tsx`, estado `noData`):

| Bloco | Componente | Falta? |
|-------|------------|--------|
| Tile com coração cortado | fora (D355) | — |
| "SEM DADOS DO APPLE HEALTH" | `SectionLabel` | não |
| "Tudo bem, o plano usa suas respostas" | `AppText variant="heading"` | não |
| Corpo com "Dá para conectar depois em Ajustes" | `AppText tone="muted"` | não |
| Lista Passos/Distância/Treinos/Sono com "—" | fora (D355) | — |
| "Continuar" | rodapé atual (`healthRead.continue`) | não |

`NotifPermission.dc.html`:

| Bloco | Componente | Falta? |
|-------|------------|--------|
| Tile 72 pt laranja a 14% com sino | `IconTile tone="accent"` + `BellIcon` | novos |
| "Um empurrão nas primeiras semanas" | `AppText variant="title" accessibilityRole="header"` (24/30; artboard 26/32) | não |
| Corpo | `AppText tone="muted"` | não |
| Card com 01/02/03 | `ReminderIntroCard` (novo, feature) com `Card` e `AppText variant="label" tone="accent"` | novo |
| "Ativar lembretes" / "Agora não" | `Button` `primary` e `ghost` no `footer` do `Screen` | não |
| Conteúdo centrado na vertical | `Screen` `centerContent` | prop nova |

#### 7.4 Correção do T11b

1. `Screen.tsx`: prop `contentKey`. Com `scroll`, vira `key` do `ScrollView`; sem `scroll`, da `View` de conteúdo. O
   `backdrop` e o `footer` ficam fora dessa subárvore.
2. `questions.tsx:73`: `key={question.id}` sai do `IllustratedScreen` e entra como `contentKey={question.id}`. A
   rolagem volta ao topo a cada pergunta, como hoje; o fundo não remonta.
3. `Scene.tsx`, `SceneBackdrop`: `defaultSource={Array.isArray(source) ? undefined : source}` no `Image`. Cobre a
   entrada de `/health`, `/result`, `/if-then` e `/plan-review` no navegador, onde cada rota monta o próprio fundo.
4. Medição no `/test` com o mesmo laço de `requestAnimationFrame` do relatório da `quest-card-scenes` (T2, T3).

#### 7.5 Estados

| Tela | Carregando | Vazio | Erro | Conteúdo |
|------|-----------|-------|------|----------|
| Welcome | não há leitura; o céu espera o `onLayout` do `SceneImage` (um quadro, só na primeira tela) | sem a folha (`EXTRA_ART.character_sheet` nulo) ou falha de carga: sem personagem, resto igual | não há | céu, personagem, textos, botão |
| Health | igual a hoje | `noData` com texto novo | igual a hoje (leitura falha = `noData`) | igual a hoje |
| Reminders | botão "Ativar" com spinner durante o pedido; "Agora não" desabilitado | não há | `requestPermission` que lança vira `unavailable` e a tela segue para a Hoje | tile, textos, card, dois botões |

**Toque repetido.** "Ativar": um pedido só (ref em `useReminderPrompt`), botão em `loading`. "Agora não" desabilitado
durante o pedido. A navegação de saída roda uma vez (ref `leaving` na tela). "Começar" segue o padrão das telas
vizinhas, que não travam o `router.push` (`result.tsx:38`); o `/test` mede o toque duplo (T4). O confirmar da revisão
já fica travado depois de gravar (`useConfirmOnboarding.ts:50`), então a consulta à permissão não abre duas telas.

**Telas pequenas.** No iPhone SE, o `hero` do `CelebrationScreen` encolhe e o personagem acompanha
(`welcomeFigureHeight`: altura livre menos o topo seguro e `space[4]`, no máximo 500, e some abaixo de 160). A tela de
lembretes rola; `centerContent` só centra quando sobra espaço.

**Acessibilidade.** Personagem com `accessibilityRole="image"` e `accessibilityLabel` traduzido (o artboard tem
`role="img"`); céu escondido (`hiddenFromAccessibility`). `IconTile` escondido. Títulos com `accessibilityRole="header"`.
Os números "01/02/03" ficam escondidos do leitor de tela; cada ponto é lido pela frase.

**Direção visual.** Segue os três artboards; nenhuma direção nova. A skill `brainstorming` não foi usada: não há
decisão visual em aberto além das registradas (D351, D355, D366).

### 8. i18n

Árvore nova e alterada (pt-BR é a referência; en com a mesma estrutura). Detalhe em §10.7. Nenhum `errors.<CODE>`
novo: a tela de lembretes não mostra erro (a falha vira `unavailable` e a Hoje). Usar `/i18n-sync`.

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Feature (puro) | `src/features/onboarding/__tests__/entryRoute.test.ts` (novo) | programa → `/today` com e sem rascunho; só rascunho → `/questions`; nada → `/welcome` |
| Feature | `src/features/onboarding/__tests__/afterOnboarding.test.ts` (novo) | com `MemoryNotificationScheduler`: `ask` e `refuse` → `/reminders`; `granted`, `denied`, `scheduleError` → `/today`; scheduler cujo `getPermission` rejeita → `/today` |
| Feature | `src/features/reminders/__tests__/askReminderPermission.test.ts` (novo) | `ask` → `granted` e `onGranted` uma vez; `refuse` → `denied` sem `onGranted`; `granted` → chama `onGranted`; `requestPermission` que rejeita → `unavailable` sem `onGranted` |
| Feature (puro) | `src/features/onboarding/__tests__/welcomeArt.test.ts` (novo) | `welcomeFigureHeight`: limita a 500, desconta topo seguro e `space[4]`, devolve 0 abaixo de 160; `WELCOME_FIGURE_CROP` dentro de `[-1, 1]` e proporção 160:500 |
| i18n | `parity.test.ts`, `engineKeys.test.ts` (existentes) | paridade das chaves novas; `onboarding.*` continua só com ids de pergunta |

Telas não têm teste unitário (AGENTS.md § Testes): a passada do `/test` cobre (§10). Os arquivos de teste novos não
importam `scheduler/index.ts` (que carrega `expo-notifications`); importam o tipo e o `MemoryNotificationScheduler`.

### 10. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667; pt-BR e en. `pnpm web` na 8081.

| # | Fluxo | Como produzir o estado | Esperado |
|---|-------|------------------------|----------|
| T1 | Primeiro uso | perfil do navegador limpo (ou Ajustes → apagar tudo) e abrir `/` | Boas-vindas: céu, personagem com bordas suaves, "PROGRAMA DE 66 DIAS", título, frase, "Uns 5 minutos…", "Começar". "Começar" abre a primeira pergunta; voltar retorna às boas-vindas. Comparar com `Welcome.dc.html` e listar as diferenças (D351: linha acima do botão; título 36/40). |
| T2 | Fundo nas trocas de pergunta | laço de `requestAnimationFrame` que conta quadros sem `background-image` de `assets/illustrations/onboarding/` (método do relatório da `quest-card-scenes`) | 0 quadros sem fundo nas trocas de pergunta, numa passada inteira de ida e em 3 voltas. |
| T3 | Fundo na entrada de rota | mesmo laço | 0 quadros sem fundo ao entrar em `/health`, `/result`, `/if-then` e `/plan-review`. |
| T4 | Rolagem por pergunta e toque duplo | iPhone SE, pergunta longa (A2 ou V1): rolar até o fim e avançar; tocar duas vezes rápido em "Começar" | A pergunta seguinte abre no topo. O toque duplo não deixa duas perguntas empilhadas (voltar uma vez retorna às boas-vindas). Se empilhar, registrar e comparar com `result.tsx` (mesmo padrão). |
| T5 | Health sem dados | `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=noData` e, numa segunda subida, `denied` | Card com "SEM DADOS DO APPLE HEALTH", "Tudo bem, o plano usa suas respostas" e a frase de conectar depois em Ajustes. Com `typical`, o card de resumo sem mudança. |
| T6 | Lembretes, ativar | cenário padrão (`ask`); confirmar o plano | Abre a tela de lembretes com "3 primeiras semanas" e "2 vezes seguidas". "Ativar lembretes" mostra o spinner e leva à Hoje do Dia 1. Nos Ajustes: "Lembretes ativos: N agendados" (N > 0 se houver horário à frente). |
| T7 | Lembretes, agora não | `ask`, confirmar, "Agora não" | Hoje do Dia 1; nos Ajustes, "Os lembretes ainda não foram ativados." e o botão de ativar. |
| T8 | Lembretes, recusa | `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=refuse` | "Ativar" → Hoje; nos Ajustes, "As notificações do app estão desligadas…". |
| T9 | Permissão já decidida | `granted` e `denied` | Confirmar vai direto para a Hoje, sem a tela de lembretes. |
| T10 | Refazer | Ajustes → "Refazer o questionário" (sem recarregar depois do T6) | Abre as boas-vindas; "Começar" → primeira pergunta. Confirmar vai direto à Hoje (permissão já decidida). Depois de recarregar a página (`ask` de novo), um refazer confirmado mostra a tela de lembretes. Voltar das boas-vindas leva aos Ajustes. |
| T11 | Retomar rascunho | primeiro uso, responder 2 perguntas, recarregar `/` | Abre direto a pergunta 3, sem boas-vindas (D349). |
| T12 | Recarregar em `/reminders` | recarregar a página na tela de lembretes | Vai para a Hoje (gate do grupo). Não reprova. |
| T13 | Toque repetido em "Ativar" | `ask`, tocar "Ativar" duas vezes rápido | Um pedido só; uma navegação só. |
| T14 | Idiomas e tamanhos | en e pt-BR, 390 e 375 | Nenhum texto cortado; personagem visível no SE; tela de lembretes rola no SE com os dois botões no rodapé. |
| T15 | Reduzir movimento | `prefers-reduced-motion: reduce` no navegador | Personagem parado. |

Só no iPhone (🔒, P18): máscara e flutuação do personagem no iOS; fundo sem piscar no Expo Go (o `defaultSource` no
iOS); pedido real de notificação do iOS; gesto de voltar desligado em `/reminders`; VoiceOver no personagem e nos
pontos numerados.

---

## Etapa 2. Blueprint técnico

### 10.0 Pré-condição

O `/develop` desta feature começa depois do `/develop` da `celebrations`. Antes de codar, conferir no disco:
`assets/illustrations/extras/character_sheet.webp`, `EXTRA_ART` em `src/features/illustrations/scenes.ts` e
`src/ui/components/CelebrationScreen.tsx`. Se algum faltar, parar e marcar o `develop` como `blocked` no `STATE.md`,
em vez de criar uma segunda cópia. Se as props do `CelebrationScreen` tiverem mudado no `/review` dela, adaptar a
chamada da §10.6 e registrar no `handoff.md`.

### 10.1 Engine

N/A.

### 10.2 Data

N/A.

### 10.3 Health

N/A.

### 10.4 Assets

N/A. A folha do personagem entra pela `celebrations`; a cena `morning_sunlight` já está em
`assets/illustrations/quests/`.

### 10.5 UI

`src/ui/tokens.ts` (acrescentar ao fim, sem hex novo):

```ts
/** Square tile with an icon at the top of an intro screen. */
export const ICON_TILE_SIZE = 72;
export const ICON_TILE_RADIUS = 20;
export const ICON_TILE_ICON_SIZE = 34;
export const ICON_TILE_FILL_OPACITY = 0.14;

/** Welcome sky: share of the window height, and the bottom-up veil [offset from the bottom, opacity]. */
export const WELCOME_SKY_HEIGHT_RATIO = 560 / 844;
export const SKY_VEIL = [
  [0, 1],
  [0.35, 0.6],
  [1, 0.25],
] as const;

/** Character figure cut from the sheet: soft side edges and a fading bottom. [offset, opacity]. */
export const FIGURE_SIDE_FADE = [
  [0, 0],
  [0.08, 1],
  [0.84, 1],
  [1, 0],
] as const;
export const FIGURE_BOTTOM_FADE = [
  [0, 0],
  [0.22, 1],
] as const;
export const WELCOME_FIGURE_MAX_HEIGHT = 500;
export const WELCOME_FIGURE_MIN_HEIGHT = 160;
export const FIGURE_FLOAT_OFFSET = 6;
export const FIGURE_FLOAT_DURATION_MS = 4000;
/** Fully opaque in an SVG luminance mask; never painted on screen. */
export const MASK_OPAQUE = "#FFFFFF";
```

Componentes novos (reexportados em `src/ui/index.ts`):

```ts
// src/ui/components/SceneSky.tsx
export interface SceneSkyProps {
  source: ImageSourcePropType | null;
  focus: SceneFocus;
  height: number;
}
/** Scene across the top of a screen, fading into the background toward the bottom; decorative. */
export function SceneSky(props: SceneSkyProps): JSX.Element;
```

`View` absoluta no topo (`left/right/top: 0`, `height`), fundo `colors.background`, `hiddenFromAccessibility`. Dentro:
`SceneImage` (de `./Scene`, com `onFailed` que esconde a imagem) e um `Svg` com `LinearGradient` vertical (`y1="1"`,
`y2="0"`) com os stops de `SKY_VEIL` na cor `colors.background`. IDs de gradiente únicos: usar o helper do `Scene.tsx`
se a `celebrations` o tiver exportado; senão repetir a função local (`Scene.tsx:27-29`).

```ts
// src/ui/components/CharacterFigure.tsx
export interface FigureCrop {
  /** Fractions of the square sheet; x can be negative when the box starts left of the sheet. */
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface CharacterFigureProps {
  source: ImageSourcePropType;
  crop: FigureCrop;
  /** In pt; the width follows the crop's ratio. */
  height: number;
  floating?: boolean;
  accessibilityLabel: string;
}
export function CharacterFigure(props: CharacterFigureProps): JSX.Element | null;
```

Com `sheet = height / crop.height` e `width = crop.width * sheet`:

```tsx
<Animated.View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}
  style={{ width, height, transform: [{ translateY: float }] }}>
  <Svg width={width} height={height}>
    <Defs>
      <LinearGradient id={sideId} x1="0" y1="0" x2="1" y2="0">{stops(FIGURE_SIDE_FADE)}</LinearGradient>
      <LinearGradient id={bottomId} x1="0" y1="1" x2="0" y2="0">{stops(FIGURE_BOTTOM_FADE)}</LinearGradient>
      <Mask id={sideMaskId}><Rect width="100%" height="100%" fill={`url(#${sideId})`} /></Mask>
      <Mask id={bottomMaskId}><Rect width="100%" height="100%" fill={`url(#${bottomId})`} /></Mask>
    </Defs>
    <G mask={`url(#${sideMaskId})`}>
      <G mask={`url(#${bottomMaskId})`}>
        <SvgImage href={source} x={-crop.x * sheet} y={-crop.y * sheet}
          width={sheet} height={sheet} preserveAspectRatio="none" onError={hide} />
      </G>
    </G>
  </Svg>
</Animated.View>
```

A máscara é de luminância, então os stops precisam de branco puro: o creme de `colors.text` deixaria o meio do
personagem a uns 90%. O branco entra como token, já que hex só existe em `tokens.ts`:
`export const MASK_OPAQUE = "#FFFFFF";` (cor da máscara, nunca pintada na tela), e cada stop usa
`stopColor={MASK_OPAQUE}` com a opacidade da tabela. O `/develop` confere no navegador que a borda some de verdade
sobre o céu. A flutuação: `Animated.loop` de duas
`Animated.timing` (0 → −`FIGURE_FLOAT_OFFSET` → 0, metade de `FIGURE_FLOAT_DURATION_MS` cada, `Easing.inOut(Easing.ease)`,
`useNativeDriver: NATIVE_DRIVER`), só com `floating` e sem `useReducedMotion()`. Falha de carga: devolve `null`.

```ts
// src/ui/components/IconTile.tsx
export interface IconTileProps {
  tone: "accent";
  children: ReactNode;
}
/** Decorative tile above an intro screen's title. */
export function IconTile({ tone, children }: IconTileProps): JSX.Element;
```

Quadrado de `ICON_TILE_SIZE`, raio `ICON_TILE_RADIUS`, fundo `withOpacity(colors.accent, ICON_TILE_FILL_OPACITY)`
(`src/ui/color.ts`), ícone centrado, `hiddenFromAccessibility`. A união `tone` fica aberta para o `muted` tracejado do
`HealthEmpty`, que não entra agora.

```ts
// src/ui/icons/OnboardingIcons.tsx
export function BellIcon({ color, size = ICON_TILE_ICON_SIZE }: { color: string; size?: number }): JSX.Element;
```

Caminho do artboard (`viewBox 0 0 24 24`, traço 2, pontas redondas): `M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4`.
Desenho geométrico simples, igual ao padrão de `icons/TodayIcons.tsx`.

Ajustes em componentes existentes:

```diff
 // src/ui/components/Screen.tsx
+import type { Key, ReactNode } from "react";
 export interface ScreenProps {
   ...
+  /** Changing it remounts the content (and resets the scroll) while the backdrop and the footer stay. */
+  contentKey?: Key;
+  /** Centers the content vertically when it is shorter than the screen. */
+  centerContent?: boolean;
 }
 ...
-        <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
+        <ScrollView
+          key={contentKey}
+          style={styles.fill}
+          contentContainerStyle={[styles.content, centerContent && styles.centered]}
+        >
 ...
-        <View style={[styles.content, styles.fill]}>{content}</View>
+        <View key={contentKey} style={[styles.content, styles.fill, centerContent && styles.centeredFill]}>{content}</View>
 ...
+  centered: { flexGrow: 1, justifyContent: "center" },
+  centeredFill: { justifyContent: "center" },
```

O `IllustratedScreen` repassa as props novas sem mudança (já estende `ScreenProps`).

```diff
 // src/ui/components/Scene.tsx, SceneBackdrop
       <Image
         source={source}
+        // On the web a freshly mounted Image paints nothing until its load effect runs; the same image as the
+        // placeholder shows it from the first frame.
+        defaultSource={Array.isArray(source) ? undefined : source}
         resizeMode="cover"
```

Se o `tsc` reclamar do tipo (`defaultSource?: ImageURISource | number`), estreitar com um type guard local; não usar
`as`.

### 10.6 App, features e estado

```ts
// src/features/onboarding/entryRoute.ts
export function entryRoute({ hasProgram, hasDraft }: { hasProgram: boolean; hasDraft: boolean }): EntryRoute {
  if (hasProgram) return "/today";
  return hasDraft ? "/questions" : "/welcome";
}
```

```diff
 // app/index.tsx
-  return <Redirect href={gate.hasProgram ? "/today" : "/questions"} />;
+  return <Redirect href={entryRoute(gate)} />;
```

```ts
// src/features/onboarding/afterOnboarding.ts
import type { NotificationScheduler } from "../reminders/scheduler/types";

/** Asks about reminders only while iOS has never been asked; any other answer goes straight to Today. */
export async function routeAfterOnboarding(scheduler: NotificationScheduler): Promise<AfterOnboardingRoute> {
  try {
    return (await scheduler.getPermission()) === "undetermined" ? "/reminders" : "/today";
  } catch {
    return "/today";
  }
}
```

```diff
 // app/(onboarding)/plan-review.tsx
   async function handleConfirm() {
     if (draft.status !== "ready") return;
     if (await confirmation.confirm(draft.inputs, draft.selection)) {
+      const next = await routeAfterOnboarding(getNotificationScheduler());
       router.dismissAll();
-      router.replace("/today");
+      router.replace(next);
     }
   }
```

```ts
// src/features/reminders/askReminderPermission.ts
export async function askReminderPermission(
  scheduler: NotificationScheduler,
  onGranted: () => Promise<unknown>,
): Promise<ReminderPermission> {
  let answer: ReminderPermission;
  try {
    answer = await scheduler.requestPermission();
  } catch {
    return "unavailable";
  }
  if (answer === "granted") await onGranted();
  return answer;
}
```

```diff
 // src/features/reminders/useReminderSettings.ts, enable()
     try {
-      const answer = await getNotificationScheduler().requestPermission();
-      setPermission(answer);
-      if (answer === "granted") await requestReminderSync();
+      setPermission(await askReminderPermission(getNotificationScheduler(), requestReminderSync));
     } catch {
```

```ts
// src/features/reminders/useReminderPrompt.ts
export interface ReminderPrompt {
  isRequesting: boolean;
  /** Shows the iOS prompt once and schedules the reminders when allowed; resolves with the answer. */
  enable(): Promise<ReminderPermission | null>;
}
```

`enable`: se o ref já está ativo, devolve `null`; senão marca o ref e `isRequesting`, chama `askReminderPermission`
e devolve a resposta, sem desmarcar (a tela sai em seguida).

```tsx
// src/features/reminders/ReminderIntroCard.tsx
const POINTS = ["daily", "rescue", "local"] as const;
export function ReminderIntroCard() {
  // Card com uma linha por ponto: número "01".."03" (AppText label, tone accent, escondido do leitor de tela)
  // e a frase t(`notifPermission.points.${point}`, { weeks: DAILY_REMINDER_WEEKS, misses: RESCUE_AFTER_MISSES }).
}
```

O número sai de `String(index + 1).padStart(2, "0")`: é dado de posição, não texto de UI.

```tsx
// app/(onboarding)/reminders.tsx
export default function ReminderPermissionScreen() {
  const { t } = useTranslation();
  const prompt = useReminderPrompt();
  const leavingRef = useRef(false);

  function goToToday() {
    if (leavingRef.current) return;
    leavingRef.current = true;
    if (router.canDismiss()) router.dismissAll();
    router.replace("/today");
  }

  const footer = (
    <>
      <Button label={t("notifPermission.enable")} loading={prompt.isRequesting}
        onPress={async () => { if ((await prompt.enable()) !== null) goToToday(); }} />
      <Button variant="ghost" label={t("notifPermission.skip")} disabled={prompt.isRequesting} onPress={goToToday} />
    </>
  );

  return (
    <Screen scroll centerContent footer={footer}>
      <IconTile tone="accent"><BellIcon color={colors.accent} /></IconTile>
      <AppText variant="title" accessibilityRole="header">{t("notifPermission.title")}</AppText>
      <AppText tone="muted">{t("notifPermission.body")}</AppText>
      <ReminderIntroCard />
    </Screen>
  );
}
```

```diff
 // app/(onboarding)/_layout.tsx
-  return (
-    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
-  );
+  return (
+    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
+      <Stack.Screen name="reminders" options={{ gestureEnabled: false }} />
+    </Stack>
+  );
```

```ts
// src/features/onboarding/welcomeArt.ts
/** Morning light behind the welcome; the scene's sun sits right of center. */
export const WELCOME_SKY_FOCUS: SceneFocus = { x: 0.62, y: 0.5 };
/** First full body of the character sheet, as the 160 × 500 box over the sheet drawn at 567 in the prototype. */
export const WELCOME_FIGURE_CROP: FigureCrop = { x: -11 / 567, y: 28 / 567, width: 160 / 567, height: 500 / 567 };
export function welcomeSky(): SceneSource; // questScene("morning_sunlight")
export function welcomeFigure(): SceneSource; // EXTRA_ART.character_sheet
/** Fits the figure in the free space above the text, below the status bar; 0 hides it. */
export function welcomeFigureHeight(areaHeight: number, topInset: number): number;
```

`welcomeFigureHeight`: `h = min(WELCOME_FIGURE_MAX_HEIGHT, areaHeight − topInset − space[4])`; devolve 0 se
`h < WELCOME_FIGURE_MIN_HEIGHT`. Se o `hero` do `CelebrationScreen` já começar abaixo do topo seguro, passar
`topInset = 0` e registrar no `handoff.md`.

```tsx
// app/(onboarding)/welcome.tsx
export default function WelcomeScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const figure = welcomeFigure();

  return (
    <CelebrationScreen
      backdrop={<SceneSky source={welcomeSky()} focus={WELCOME_SKY_FOCUS} height={windowHeight * WELCOME_SKY_HEIGHT_RATIO} />}
      hero={(area) => {
        const figureHeight = welcomeFigureHeight(area.height, insets.top);
        return figure && figureHeight > 0 ? (
          <CharacterFigure source={figure} crop={WELCOME_FIGURE_CROP} height={figureHeight} floating
            accessibilityLabel={t("welcome.figureA11y")} />
        ) : null;
      }}
      align="start"
      eyebrow={t("welcome.eyebrow", { days: PROGRAM_DAYS })}
      eyebrowTone="accent"
      title={t("welcome.title")}
      body={t("welcome.body")}
      action={{ label: t("welcome.start"), onPress: () => router.push("/questions") }}
    >
      <AppText variant="small" tone="muted" style={styles.caption}>{t("welcome.caption")}</AppText>
    </CelebrationScreen>
  );
}
```

O personagem fica alinhado embaixo e centrado na área do `hero` (os pés esmaecidos encostam no texto, como no
artboard). Se o `CelebrationScreen` centralizar o `hero` sem opção de alinhar embaixo, envolver o `CharacterFigure`
numa `View` com a altura da área e `justifyContent: "flex-end"`.

```diff
 // app/(onboarding)/questions.tsx
-    <IllustratedScreen key={question.id} scene={onboardingScene("questionnaire")} scroll footer={footer}>
+    <IllustratedScreen contentKey={question.id} scene={onboardingScene("questionnaire")} scroll footer={footer}>
```

```diff
 // app/(onboarding)/health.tsx, estado noData
       ) : health.status === "noData" ? (
         <Card>
-          <AppText variant="bodyStrong">{t("healthRead.noData.title")}</AppText>
+          <SectionLabel>{t("healthRead.noData.eyebrow")}</SectionLabel>
+          <AppText variant="heading" accessibilityRole="header">{t("healthRead.noData.title")}</AppText>
           <AppText tone="muted">{t("healthRead.noData.body")}</AppText>
         </Card>
```

```diff
 // src/features/backup/useRedoQuestionnaire.ts
-      router.push("/questions");
+      router.push("/welcome");
```

O comentário de `start()` ("Opens a blank questionnaire, or continues the retake already started") continua certo: as
boas-vindas são a porta do mesmo questionário.

### 10.7 i18n

pt-BR:

```ts
welcome: {
  eyebrow: "Programa de {{days}} dias",
  title: "Um hábito por vez vira outra vida",
  body: "Responda algumas perguntas. O app monta suas quests e sobe a dificuldade semana a semana.",
  start: "Começar",
  caption: "Uns 5 minutos. Tudo fica no seu iPhone, sem conta.",
  figureA11y: "O personagem, de moletom preto com detalhes laranja, de pé e de frente.",
},
notifPermission: {
  title: "Um empurrão nas primeiras semanas",
  body: "Lembretes ajudam a repetir no começo, mas atrapalham o hábito de ficar automático. Por isso eles têm prazo.",
  points: {
    daily: "Um lembrete nos dias de cada quest, no horário do momento dela, só nas {{weeks}} primeiras semanas.",
    rescue: "Depois, só o aviso de resgate quando a quest fica {{misses}} vezes seguidas sem ser feita.",
    local: "Tudo local, no iPhone. Nada sai do aparelho.",
  },
  enable: "Ativar lembretes",
  skip: "Agora não",
},
healthRead: {
  ...
  noData: {
    eyebrow: "Sem dados do Apple Health",
    title: "Tudo bem, o plano usa suas respostas",
    body: "As metas começam pelo mínimo e sobem conforme você cumpre. Dá para conectar o Apple Health depois, em Ajustes.",
  },
},
```

en:

```ts
welcome: {
  eyebrow: "{{days}}-day program",
  title: "One habit at a time becomes a new life",
  body: "Answer a few questions. The app builds your quests and raises the difficulty week by week.",
  start: "Start",
  caption: "About 5 minutes. Everything stays on your iPhone, no account.",
  figureA11y: "The character, in a black hoodie with orange details, standing and facing forward.",
},
notifPermission: {
  title: "A nudge in the first weeks",
  body: "Reminders help you repeat at the start, but they keep the habit from becoming automatic. That's why they expire.",
  points: {
    daily: "One reminder on each quest's days, at the time of its moment, only in its first {{weeks}} weeks.",
    rescue: "After that, only the rescue alert when a quest goes undone {{misses}} times in a row.",
    local: "All local, on your iPhone. Nothing leaves the device.",
  },
  enable: "Turn on reminders",
  skip: "Not now",
},
healthRead: {
  ...
  noData: {
    eyebrow: "No Apple Health data",
    title: "That's fine, the plan uses your answers",
    body: "Goals start at the minimum and rise as you keep up. You can connect Apple Health later, in Settings.",
  },
},
```

Colocar `welcome` e `notifPermission` logo antes de `healthRead` (pt-BR.ts:776, en.ts:777), longe de onde a
`celebrations` põe `celebrate`. O "Ajustes"/"Settings" do corpo é o mesmo nome do título da tela (`settings.title`).
O eyebrow é escrito em caixa normal; o `CelebrationScreen` e o `SectionLabel` põem em caixa alta.

### 10.8 Docs

- `docs/SCREENS.md` § 3: `Welcome` com rota `(onboarding)/welcome`; `HealthEmpty` com "estado `noData` de
  `(onboarding)/health`" e a spec `onboarding-polish`; `NotifPermission` com rota `(onboarding)/reminders` ("só com a
  permissão ainda não pedida"). § Fluxos › Primeiro uso: uma nota de que, até a `milestones`, `Plan` leva direto a
  `NotifPermission`, e que ela é pulada quando o iOS já respondeu.
- `AGENTS.md` § Design system: `SceneSky`, `CharacterFigure` (recorte retangular da folha com bordas esmaecidas e
  flutuação), `IconTile`, `BellIcon` e as props `contentKey` e `centerContent` do `Screen`.
- `docs/PENDING.md` § Aberto: P18, no formato do arquivo.

### 10.9 Ordem de implementação e commits

Ordem: ui → app → i18n → docs. Sem engine, data, health nem assets.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `fix(ui): keep the onboarding backdrop on screen between questions and routes` | `src/ui/components/Screen.tsx`, `src/ui/components/Scene.tsx` |
| 2 | `feat(ui): sky scene, character figure and icon tile for intro screens` | `src/ui/tokens.ts`, `src/ui/components/{SceneSky,CharacterFigure,IconTile}.tsx`, `src/ui/icons/OnboardingIcons.tsx`, `src/ui/index.ts` |
| 3 | `fix(app): stop remounting the questionnaire backdrop on each question` | `app/(onboarding)/questions.tsx` |
| 4 | `feat(app): welcome screen at the start of the onboarding` | `app/(onboarding)/welcome.tsx`, `app/index.tsx`, `src/features/onboarding/{entryRoute,welcomeArt}.ts`, `src/features/onboarding/__tests__/{entryRoute,welcomeArt}.test.ts`, `src/features/backup/useRedoQuestionnaire.ts` |
| 5 | `feat(app): ask for reminders before the first day` | `app/(onboarding)/reminders.tsx`, `app/(onboarding)/_layout.tsx`, `app/(onboarding)/plan-review.tsx`, `src/features/onboarding/afterOnboarding.ts`, `src/features/onboarding/__tests__/afterOnboarding.test.ts`, `src/features/reminders/{askReminderPermission,useReminderPrompt}.ts`, `src/features/reminders/ReminderIntroCard.tsx`, `src/features/reminders/useReminderSettings.ts`, `src/features/reminders/__tests__/askReminderPermission.test.ts` |
| 6 | `feat(app): say Apple Health can be connected later when there is no data` | `app/(onboarding)/health.tsx` |
| 7 | `feat(i18n): welcome, reminder prompt and no-health-data texts` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 8 | `docs(docs): onboarding welcome and reminder screens in the inventory` | `docs/SCREENS.md`, `docs/PENDING.md` (P18) |
| 9 | `docs(claude): intro screen components in the design system` | `AGENTS.md` |
| 10 | `docs(features): onboarding-polish` | `docs/features/onboarding-polish/` |

Entre os commits 4 e 7 o `typecheck` pode ficar vermelho (chaves novas). O estado final é verde; `pnpm gates` no fim
do `/develop`.

**Arquivos que a `celebrations` também muda** (edição por cima do que ela deixar, sem mexer nas partes dela):

| Arquivo | O que ela faz | O que esta faz |
|---------|---------------|----------------|
| `src/ui/components/Scene.tsx` | `CelebrationBackdrop`, talvez exporta o helper de IDs | uma prop no `Image` do `SceneBackdrop` |
| `src/ui/tokens.ts` | tokens de celebração | bloco novo no fim |
| `src/ui/index.ts` | exporta os componentes dela | exporta `SceneSky`, `CharacterFigure`, `IconTile`, `OnboardingIcons` |
| `src/i18n/pt-BR.ts`, `en.ts` | `celebrate.*` | `welcome.*`, `notifPermission.*`, `healthRead.noData.*` |
| `AGENTS.md`, `docs/SCREENS.md`, `docs/PENDING.md` | linhas dela | linhas desta |

Só leitura (import): `CelebrationScreen.tsx`, `src/features/illustrations/scenes.ts` (`EXTRA_ART`). Esta feature não
toca em `app/_layout.tsx`, `src/state/celebrations.ts`, `src/features/celebrations/` nem no `SettingsRepository`.

---

## Pendências manuais

Estas pendências não são código. O `/test` marca os pontos abaixo como 🔒 e não reprova a entrega por eles.

- **P18 (nova). Ver as boas-vindas e o pedido de lembretes no iPhone** 🔒. Quando: depois do merge desta feature e da
  `celebrations` (dá para fazer junto com a P14 a P17). Por quê: o navegador não tem o pedido de notificação do iOS,
  a máscara do `react-native-svg` no iOS, o `defaultSource` nativo, o gesto de voltar nem o VoiceOver. Como:
  1. Exportar um backup antes (Ajustes → Exportar), porque o passo 2 apaga os dados.
  2. `pnpm start`, ler o QR. Ajustes → apagar tudo. O app abre nas boas-vindas: o personagem aparece de corpo
     inteiro, com as bordas sumindo no céu (sem faixa escura de borda reta) e subindo e descendo devagar. Com "Reduzir
     movimento" ligado no iPhone, fica parado.
  3. Responder as perguntas olhando o fundo: ele não pode piscar ao trocar de pergunta nem ao entrar em Apple Health,
     resultado e plano.
  4. O pedido de lembretes só aparece se o iOS nunca perguntou ao Expo Go. Se você já ativou os lembretes do app
     (pendência da `reminders`), a tela é pulada, e isso está certo. Para ver a tela, apague e reinstale o Expo Go
     (isso zera a permissão; os dados do app somem junto, por isso o backup do passo 1). Confirmar o plano, ler a tela,
     tocar em "Ativar lembretes", aceitar o pedido do iOS e chegar na Hoje do Dia 1. Ajustes → "Lembretes ativos".
  5. Na tela de lembretes, tentar voltar com o gesto da borda esquerda: não deve voltar à revisão do plano.
  6. Com o VoiceOver: o personagem é lido pela descrição; os números 01 a 03 não são lidos, só as frases.
  7. Importar o backup do passo 1 (Ajustes → Importar).

O `/develop` copia a P18 para `docs/PENDING.md` em "Aberto", no formato do arquivo; o `/review` confere.

## Pós-entrega

- Expo Go pega a mudança sozinho; não há build novo nem dependência nova (`pnpm install` não muda nada).
- Nenhuma migration; nada de backup obrigatório, exceto o do passo 1 da P18, que existe só por causa do teste.
- Permissão nova: nenhuma; o pedido de notificação é o mesmo da `reminders`, agora também no fim do onboarding.
- Rollback: reverter os commits basta. Nada fica gravado de novo.

---

## Perguntas em aberto

Cada uma já tem uma resposta adotada e implementada no plano; mudar é barato.

| # | Pergunta | Opções | Adotada e por quê | Se mudar |
|---|----------|--------|-------------------|----------|
| Q122 | "Uns 5 minutos" como tempo estimado não tem origem. Fica? | (a) "Uns 5 minutos" do protótipo; (b) "14 a 23 perguntas", do `PRODUCT-SPEC.md` § Questionário; (c) sem tempo | (a). É texto de UI, não regra do motor; a spec pede "o tempo estimado". Não foi medido. | Trocar `welcome.caption` nos dois idiomas. Se quiser medir, o `/test` cronometra uma passada (T1 a T6). |
| Q123 | A linha "Uns 5 minutos…" fica acima do botão "Começar", e não abaixo como no artboard. Aceita? | (a) acima, reusando o `CelebrationScreen` como está; (b) abaixo, com uma prop `caption` nova no `CelebrationScreen` | (a) (D351). Não mexe num componente da `celebrations` enquanto ela está sendo escrita. | (b): prop opcional no `CelebrationScreen`, que a `milestones` também pode usar. |
| Q124 | A tela sem dados do Apple Health fica só com o texto novo, sem o ícone e sem a lista com "—" do artboard `HealthEmpty`, e sem prometer que as quests de passos e sono se concluem sozinhas? | (a) só texto; (b) artboard completo; (c) artboard completo com a promessa | (a) (D355). O corte da spec é o texto, e a conclusão automática só existe na F9. | (b) pede um ícone novo e uma lista; (c) depende da `native-healthkit`. |
| Q125 | Depois de "Agora não", a tela de lembretes volta? | (a) volta no próximo refazer enquanto o iOS não foi perguntado; (b) nunca mais, com uma chave em `settings` | (a) (D359). Segue a recomendação da spec e não grava nada. | (b): uma chave `reminder_prompt_skipped_at` no `SettingsRepository`, sem migration. |
| Q126 | Primeiro uso com o questionário pela metade: abre as boas-vindas ou a pergunta onde parou? | (a) a pergunta; (b) as boas-vindas | (a) (D349). Quem tem rascunho já passou pelas boas-vindas. | Trocar `entryRoute` para ignorar `hasDraft`. |
| Q127 | O corpo da tela sem dados diz "dá para conectar o Apple Health depois, em Ajustes", mas hoje os Ajustes não têm a linha do Apple Health (vem na `settings-polish`, a próxima desta rodada) e a conexão de verdade só existe na F9. Fica assim? | (a) fica, como a spec pede; (b) "quando o Apple Health chegar ao app" até a F9 | (a). É o texto que a spec define, e a `settings-polish` acrescenta a linha logo depois. | Trocar `healthRead.noData.body`. |
| Q128 | Raio do tile de ícone em 20, fora do `radius` | (a) token `ICON_TILE_RADIUS = 20`, do artboard; (b) `radius.lg` (16); (c) `radius.xl` (24) | (a) (D366), mesmo critério da `celebrations` com `MEDAL_RADIUS`. | O `/review` troca o token. |
| Q144 | Aberta no `/develop`. A folha do personagem tem fundo quase preto e a máscara do artboard só esmaece 8% de cada lado e os pés; no topo, onde o véu do céu é fraco, o recorte aparece como uma faixa escura de borda quase reta. O artboard `Welcome` mostra a mesma faixa. Fica assim? | (a) fica, como o artboard; (b) esmaecer mais as laterais e o topo (por exemplo, 0 → 30%); (c) gerar uma versão do corpo com fundo transparente | (a). A implementação segue o artboard; é decisão visual, não erro. | (b): mudar `FIGURE_SIDE_FADE` e pôr um esmaecimento no topo em `src/ui/tokens.ts`; (c): arte nova em `assets/illustrations/extras/`. |

Nenhuma regra nova de motor; nada a propor para o `PRODUCT-SPEC.md` ou o `KNOWLEDGE-BASE.md`.
