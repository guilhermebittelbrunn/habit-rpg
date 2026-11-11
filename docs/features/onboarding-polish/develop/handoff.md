# Handoff do `/develop`: onboarding-polish

Implementação do plano `analyze/plan.md` sobre o working tree da auditoria, da `quest-card-scenes`, da
`today-visual`, da `quest-detail` e da `celebrations` (sem commit). Rodada autônoma do `/cycle`: nenhuma pergunta ao
usuário, nenhuma branch, nenhum commit.

Pré-condição (§10.0) conferida no disco antes de começar: `assets/illustrations/extras/character_sheet.webp`
(78.940 B, 1024 × 1024), `EXTRA_ART` em `src/features/illustrations/scenes.ts` e
`src/ui/components/CelebrationScreen.tsx`. As props do `CelebrationScreen` são as que o plano usa (`backdrop`,
`hero(area)`, `align`, `eyebrow`, `eyebrowTone`, `title`, `body`, `children`, `action`). Nada da `celebrations` foi
alterado (`CELEBRATION_PRESS_GUARD_MS`, `PopIn`, `useCheckinPrompt`, `hasTierPortrait` ficaram como estavam).

## Correção de decisão do plano: o T11b tinha uma segunda causa

A D361 atribui o quadro sem fundo na entrada de `/result`, `/if-then` e `/plan-review` só ao `Image` do RN Web, que
nasce em `IDLE` e não pinta nada até o efeito rodar. Essa causa existe e o `defaultSource` cobre. Mas essas três
rotas, e também `/questions`, mostram um `BootLoading` (fundo liso com spinner, sem cena) enquanto leem o rascunho do
banco. Essa leitura é assíncrona, então o estado de carregamento sempre ocupa pelo menos um quadro.

Medido no primeiro smoke, ainda com o `BootLoading` nas rotas: 2 quadros sem fundo, um ao entrar em `/result` e outro
em `/if-then`, os dois sem nenhum título visível. Numa captura detalhada da entrada de `/plan-review`, o spinner
aparecia e a tela nova não tinha nenhum elemento de fundo; os 4 fundos que existiam no DOM eram das telas
anteriores, escondidas na pilha.

Correção: `src/features/onboarding/OnboardingLoading.tsx`, um `IllustratedScreen` com a cena da própria tela e o
spinner centrado (mesmo `accessibilityLabel` `common.loading` do `BootLoading`). `questions.tsx`, `result.tsx`,
`if-then.tsx` e `plan-review.tsx` usam ele no estado de carregamento. O `BootLoading` do `_layout` do grupo continua:
ele roda antes de qualquer tela do onboarding, quando ainda não há fundo nenhum para manter.

## Blueprint → arquivos

| Bloco do plano | Arquivos |
|----------------|----------|
| §10.1 a §10.4 (engine, data, health, assets) | nenhum, como o plano diz |
| §10.5 UI, T11b | `src/ui/components/Screen.tsx` (`contentKey`, `centerContent`), `src/ui/components/Scene.tsx` (`defaultSource` no `SceneBackdrop`; `veilStops` e `VeilStops` exportados) |
| §10.5 UI, componentes novos | `src/ui/tokens.ts` (bloco no fim), `src/ui/components/SceneSky.tsx`, `CharacterFigure.tsx`, `IconTile.tsx`, `src/ui/icons/OnboardingIcons.tsx` (`BellIcon`), `src/ui/index.ts` |
| §10.6 boas-vindas | `app/(onboarding)/welcome.tsx`, `app/index.tsx`, `src/features/onboarding/entryRoute.ts`, `src/features/onboarding/welcomeArt.ts`, `src/features/backup/useRedoQuestionnaire.ts` |
| §10.6 lembretes | `app/(onboarding)/reminders.tsx`, `app/(onboarding)/_layout.tsx`, `app/(onboarding)/plan-review.tsx`, `src/features/onboarding/afterOnboarding.ts`, `src/features/reminders/askReminderPermission.ts`, `useReminderPrompt.ts`, `ReminderIntroCard.tsx`, `useReminderSettings.ts` |
| §10.6 Apple Health sem dados | `app/(onboarding)/health.tsx` |
| §10.6 questionário, T11b | `app/(onboarding)/questions.tsx` (`contentKey={question.id}`) |
| Correção acima | `src/features/onboarding/OnboardingLoading.tsx` (novo); `questions.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx` |
| §9 testes | `src/features/onboarding/__tests__/{entryRoute,afterOnboarding,welcomeArt}.test.ts`, `src/features/reminders/__tests__/askReminderPermission.test.ts` |
| §10.7 i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` (`welcome.*`, `notifPermission.*` antes de `healthRead`; `healthRead.noData.{eyebrow,title,body}`) |
| §10.8 docs | `docs/SCREENS.md` (rotas de `Welcome`, `HealthEmpty`, `NotifPermission` e nota do fluxo sem `Contract`), `AGENTS.md` (§ Design system), `docs/PENDING.md` (P18) |

## Regras do motor

Nenhuma regra nova. Os números dos textos vêm de constantes que já existem: `PROGRAM_DAYS` (eyebrow das boas-vindas),
`DAILY_REMINDER_WEEKS` e `RESCUE_AFTER_MISSES` (pontos 01 e 02 da tela de lembretes).

Regras da camada de feature, com teste
(`pnpm exec vitest run src/features/onboarding src/features/reminders` → 18 passed em 4 arquivos):

| Regra | Onde | Teste |
|-------|------|-------|
| Entrada: programa → Hoje; só rascunho → pergunta; nada → boas-vindas (D349) | `entryRoute` | `entryRoute.test.ts`, 3 casos |
| Depois de confirmar: `/reminders` só com a permissão `undetermined`; qualquer outra resposta ou erro → Hoje (D356) | `routeAfterOnboarding` | `afterOnboarding.test.ts`: `ask` e `refuse` → `/reminders`; `granted`, `denied`, `scheduleError` → `/today`; depois de o iOS responder → `/today`; `unavailable` → `/today`; `getPermission` que rejeita → `/today` |
| Pedir e, se aceitar, sincronizar (D358) | `askReminderPermission` | `askReminderPermission.test.ts`: aceito agenda uma vez; recusado, já negado e falha no pedido não agendam; já permitido agenda sem perguntar |
| Altura do personagem: no máximo 500, margem de `space[4]`, some abaixo de 160 | `welcomeFigureHeight` | `welcomeArt.test.ts`, 5 casos, incluindo o recorte 160:500 dentro da folha |

## Schema

Nenhuma migration. Nada muda no banco nem no backup. "Agora não" não grava nada (D359).

## Códigos de erro

Nenhum `errors.<CODE>` novo. Chaves novas nos dois idiomas, com a mesma estrutura: `welcome.{eyebrow,title,body,start,caption,figureA11y}`,
`notifPermission.{title,body,points.{daily,rescue,local},enable,skip}` e `healthRead.noData.eyebrow`; `title` e
`body` de `healthRead.noData` mudaram. A paridade e o `engineKeys` passam (`pnpm exec vitest run src/i18n`, dentro dos
54 testes de `src/features/onboarding`, `src/features/reminders` e `src/i18n`).

## Desvios do plano

- **`OnboardingLoading`**, explicado na seção de correção acima.
- **`welcomeFigureHeight(areaHeight)` sem `topInset`.** O `CelebrationScreen` já põe `paddingTop: insets.top` no
  conteúdo, então a área do `hero` começa abaixo da barra de status. O plano previa esse caso (§10.6).
- **`veilStops` exportado de `Scene.tsx`.** `SceneSky` e `CharacterFigure` montam os stops com a mesma função, em vez
  de uma terceira e quarta cópia. É uma palavra `export` em duas linhas do `Scene.tsx`.
- **`CharacterFigure` não devolve `null` em falha de carga.** O `Image` do `react-native-svg` não tem `onError`
  (`lib/typescript/elements/Image.d.ts` só declara `onLoad`). Se a folha não carregar, o recorte fica transparente e o
  resto da tela segue igual. Sem a folha no registro (`EXTRA_ART.character_sheet` nulo), a tela não monta o personagem.
- **Altura do céu arredondada** (`Math.round(windowHeight * WELCOME_SKY_HEIGHT_RATIO)`). No iPhone SE a altura dava
  442,56 pt e apareceu uma linha clara de 1 px na base do céu, atravessando o título. Não medi o efeito da correção:
  o Metro estava sem recarregar arquivos naquele momento (ver "Notas do smoke").
- **Texto do ponto 01 em pt-BR**: "Um lembrete nos dias de cada quest, no horário do momento escolhido, só nas
  {{weeks}} primeiras semanas dela." O plano dizia "só nas {{weeks}} primeiras semanas", que lê como as semanas do
  programa. O motor conta as semanas de cada quest (`questWeekNumber` em `reminderSchedule`), e o en do plano já dizia
  "its first {{weeks}} weeks".
- **Tela de lembretes**: os três blocos (tile, título com corpo, card) ficam numa `View` com `gap: space[6]`, e título
  e corpo com `gap: space[2]`, para seguir os 24 e 8 do artboard. Os números 01 a 03 usam `hiddenFromAccessibility`.

## Decisões em aberto

- **Q144 (nova). Faixa escura atrás do personagem.** A folha tem fundo quase preto e a máscara do artboard só
  esmaece 8% de cada lado e os pés. No topo, onde o véu do céu é fraco (25%), o recorte aparece como uma faixa
  escura de borda quase reta sobre o céu. Conferi que as máscaras estão aplicadas (estilo computado
  `mask: url(#figureSideMask…)`; trocar a cor da máscara por preto apaga o personagem) e que o artboard
  `Welcome.dc.html`, aberto no mesmo navegador a 390 × 844, mostra a mesma faixa. A implementação segue o artboard.
  Opções: (a) fica assim; (b) esmaecer mais as laterais e o topo (por exemplo, 0 → 30%); (c) gerar uma versão do
  corpo com fundo transparente. Não mexi porque é decisão visual, não erro.
- Q122 a Q128 seguem como o plano adotou.

## Validação

`pnpm gates` no fim, depois de todas as mudanças:

- `biome check .`: 367 arquivos, nenhuma correção.
- `tsc --noEmit`: sem erro.
- `vitest run`: 53 arquivos, 1172 testes passando.

## Smoke local (para me desbloquear, não é validação)

`pnpm web` subido por mim na 8081, que estava livre; derrubado pelo PID no fim (porta conferida livre depois).
Navegador do `agent-browser` em sessões isoladas, 390 × 844 e 375 × 667, em inglês (não consegui trocar o idioma do
navegador). Sem screenshot persistido.

Fundo do onboarding (T11b), com dois laços no console: um de `requestAnimationFrame` que conta quadros em rota do
onboarding sem nenhuma `div` visível com `background-image` de `onboarding/*.webp`, e um `MutationObserver` que faz a
mesma conta a cada mudança do DOM. Build corrigido, Metro recém-iniciado, perfil limpo:

| Passada | Quadros (rAF) sem fundo | Checagens (MO) sem fundo |
|---------|-------------------------|--------------------------|
| Ida: boas-vindas → 19 perguntas → health → result → if-then → plan-review | 0 de 2314 | 0 de 68 |
| Mais 3 voltas de health até plan-review | 0 de 4349 (acumulado) | 0 de 95 |
| Mais 5 perguntas para trás e 5 para frente (19 → 14 → 19) | 0 de 6378 (acumulado) | 0 de 119 |

Controle: o mesmo build com as três correções desfeitas ao mesmo tempo (`key` no lugar de `contentKey`, sem
`defaultSource`, `BootLoading` no carregamento), a mesma ida, perfil limpo: 7 de 2300 quadros e 25 de 89 checagens
sem fundo, todos em `/questions`. O controle desfez tudo junto, então ele mostra que o laço detecta o defeito, mas não
separa quanto vem de cada causa. Depois do controle os arquivos foram restaurados e conferidos por `grep`.

Outros pontos que o smoke mostrou (instrumento: URL lida pelo `agent-browser`, texto do DOM ou estilo computado):

- Primeiro uso abre `/welcome`; "Start" → `/questions`; voltar da primeira pergunta → `/welcome`.
- `noData` e `denied` (`EXPO_PUBLIC_MOCK_HEALTH_SCENARIO`): card com "NO APPLE HEALTH DATA", "That's fine, the plan
  uses your answers" e o corpo com "You can connect Apple Health later, in Settings."
- `ask`: confirmar → `/reminders` com "3 weeks" e "2 times"; "Turn on reminders" → `/today`; Ajustes "Reminders on:
  60 scheduled."
- `ask`, "Not now" → `/today`; Ajustes "Reminders are not on yet."; refazer confirmado → `/reminders` de novo (D359).
- `refuse`, dois cliques rápidos em "Turn on reminders" → uma ida a `/today`; Ajustes "Notifications for this app are
  off in iPhone Settings."
- Permissão já decidida (`granted` depois de ativar; `denied` depois de recusar): refazer confirmado → `/today` direto.
- Refazer pelos Ajustes abre `/welcome`; voltar dali → `/settings`.
- Rascunho com 2 respostas, reabrir `/` → `/questions` em "3 of 18".
- Rolagem: pergunta 19 rolada até 46 px, voltar e avançar → abre em 0.
- Flutuação: 20 valores distintos de `transform` em 2 s; com `prefers-reduced-motion: reduce`, um valor só
  (`translateY 0`).
- iPhone SE: personagem com 305 pt de altura, página sem rolagem (`scrollHeight` 667).

### Notas do smoke

- Com `CI=1`, o `expo start` não observa arquivos: o bundle servido ficou com o código do início da sessão até eu
  reiniciar com `--clear`. As medições da tabela acima são do servidor reiniciado, com o bundle conferido por `grep`
  (`OnboardingLoading` presente).
- Abrir uma segunda URL logo depois de outra na mesma aba deu uma vez "Couldn't open the app data" (o banco do
  navegador ainda preso à página anterior). Recarregar alguns segundos depois resolveu. Não é desta feature.

## A verificar no `/test`

- **pt-BR nas três telas**, nos dois tamanhos: textos cortados, quebra do título das boas-vindas no SE (o título em
  pt é mais longo). Repro: Ajustes → Português, refazer o questionário.
- **Linha de 1 px na base do céu** no SE: abrir `/welcome` a 375 × 667 e olhar a altura de 443 pt.
- **Tela de lembretes no SE**: rola com os dois botões no rodapé (T14).
- **T12**, recarregar a página em `/reminders` → Hoje.
- **T13**, um pedido só no toque duplo em "Ativar": no navegador só vi uma navegação. Contar chamadas de
  `requestPermission` exige instrumentar o scheduler.
- **T4**, toque duplo em "Começar": não medi se empilha duas perguntas.
- **Comparação visual com os artboards** `Welcome`, `HealthEmpty` e `NotifPermission` (T1), incluindo a Q144.
- 🔒 no iPhone (P18): máscara e flutuação no iOS, `defaultSource` nativo, pedido real do iOS, gesto de voltar
  desligado em `/reminders`, VoiceOver no personagem e nos números.

## Pendências manuais

- P18, "Ver as boas-vindas e o pedido de lembretes no Expo Go", já copiada para `docs/PENDING.md` em "Aberto", com o
  backup como primeiro passo, antes do "Apagar tudo".
