# Revisão: ícone, abertura e texto das notificações

Revisão feita numa rodada autônoma do `/cycle`, sem o usuário na tela. Nada foi commitado, nenhuma branch foi
criada ou renomeada e o índice não foi tocado. Escopo: os arquivos listados no `develop/handoff.md`, mais os que as
correções abaixo tocaram.

## Branch

| Campo | Valor |
| --- | --- |
| Atual | `guilhermebittelbrunn/cycle-command-v2` (não protegida, sem upstream) |
| Regex do `git-commits.md` | **inválida**: não segue `<project>/<type>/<title>` |
| Criada ou reutilizada | nenhuma das duas; o `/cycle` proíbe criar ou renomear branch |
| Nome proposto | `feat/app-icon-splash` (diff em várias camadas, então sem `project`), se a feature for commitada numa branch própria a partir de `main`; se o ciclo inteiro for numa branch só, o nome é do orquestrador |

O plano de commits abaixo vale para depois que a branch estiver com um nome válido. Ver "Decisões em aberto".

## Achados

| Sev. | Arquivo:linha | Problema | Ação |
| --- | --- | --- | --- |
| 🔴 | `src/features/app/BootLoading.tsx` (versão do `/develop`) | O `BootLoading` não é só o carregamento do boot: 12 telas o usam como estado de carregamento (`app/(tabs)/today.tsx:85`, `insight.tsx:32`, `profile.tsx:23`, `app/quest/[questId]/index.tsx:74`, `history.tsx:30`, `app/review/index.tsx:28`, `result.tsx:30`, `app/(onboarding)/contract.tsx:22`, `_layout.tsx:14`, `app/cycle-end.tsx:14`, `app/index.tsx:9` e `app/_layout.tsx:32`). Com a abertura dentro dele, abrir uma quest ou trocar de aba mostrava a marca, o nome e "66 DIAS" no lugar do indicador. O plano (§5.1) só considerou o `_layout` | Corrigido: abertura em `AppOpening`, `BootLoading` de volta ao original |
| 🟡 | `src/features/reminders/reminderRequests.ts:17` (versão do `/develop`) | Cast `questId as MinimalActionQuestId` para o i18next tipado aceitar a chave. Se uma quest com versão mínima ficasse sem `minimalAction`, a notificação mostraria a chave crua | Corrigido: type guard `hasMinimalAction` (`:15`), sem cast, com volta para a ação comum se o texto faltar |
| 🟡 | `src/ui/appMark.ts` (versão do `/develop`) | Medidas da marca num módulo próprio. O padrão do repo guarda tamanho, raio e opacidade de componente no `tokens.ts` (`QUEST_CHECK_SIZE`, `CELEBRATION_GLOW_SIZE`, ...), e o plano pedia isso. O motivo do desvio (`tokens.ts` travado pela revisão da `art-milestones`) acabou | Corrigido: `APP_MARK_*` no fim do `src/ui/tokens.ts:367-375`, arquivo apagado |
| 🟢 | `src/ui/__tests__/appIcon.test.ts:30` | O teste de cores só procura hex de 6 dígitos. Um `#fff`, um `white` ou um `rgb()` no SVG passaria | Lacuna aberta, para o `/test` |
| 🟢 | `assets/icon.svg` | Nenhum teste compara os PNG com o SVG. Medi nesta revisão (decodificando o PNG com `zlib`): `icon.png` e `favicon.png` têm canto superior esquerdo `#FC6A00` (= `colors.accent`), canto inferior direito `#B44D02` (= `accent` com 30% de `background`), ponto (512, 560) na chama `#0C0A08` (= `colors.background`), alfa 255 em toda a amostra | Lacuna aberta, para o `/test` |
| 🟢 | `src/ui/components/AppMark.tsx:33` | A chama do `AppMark` fica centrada pela caixa de 24 do ícone, como no artboard; no `icon.svg` ela é centrada pelo desenho. A diferença é de uns 5 pt na vertical, num quadrado de 120 | Registrado no handoff (desvio 2); sem ação |
| ✅ | `src/engine/reminders/schedule.ts:99`, `src/engine/types.ts:826` | `minimal` sai do `isMinimalPhase`, que já é puro e usa `MINIMAL_VERSION_WEEKS`. Origem: PRODUCT-SPEC § Progressão, "Semanas 1–3, só a versão mínima" (linha 263) e § Lembretes (linha 282). Nenhum `now` novo, nenhum número solto | |
| ✅ | `src/engine/__tests__/reminders.test.ts` | Quatro testes nomeados pela regra (semanas 1 a 3, sono, quest sem versão mínima, resgate depois da semana 3) e o `toEqual` do resgate com `minimal: true` | |
| ✅ | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `minimalAction` nas 21 quests com `minimalVersion`, coerente com o `minimal` de cada uma nos dois idiomas (conferido quest a quest). `notifications.rescue.body_one/_other` usa `{{count}}`, igual ao que o `reminderRequests.ts` passa. `boot.programDays_one/_other` nos dois idiomas | |
| ✅ | `src/ui/components/AppMark.tsx:32` | Comentário de uma linha explica um contorno do react-native-web (svg sem `position` pinta por baixo do que tem `position: absolute`). Cabe na exceção 2 da regra de comentários | |
| ✅ | `src/ui/tokens.ts`, `src/ui/components/AppMark.tsx`, `assets/icon.svg` | Nenhum hex fora do `tokens.ts` no código. O SVG usa só `#FC6A00` e `#0C0A08`, e o `appIcon.test.ts` amarra os dois a `colors.accent` e `colors.background`, a opacidade a `APP_MARK_SHADE_OPACITY` e o caminho a `FLAME_PATH` | |
| ✅ | `package.json`, `app.json` | Sem dependência nova e sem módulo nativo novo. O ícone é a chama que o app já tinha (`FlameIcon`) sobre as cores do tema; nada vem do app de referência | |

## Correções aplicadas

- `src/features/app/AppOpening.tsx` (novo): a abertura, com o conteúdo que o `/develop` tinha posto no `BootLoading`.
- `src/features/app/BootLoading.tsx`: voltou a ser igual ao `HEAD` (o `ActivityIndicator`); sai do plano de commits.
- `app/_layout.tsx`: o boot mostra `AppOpening` (import e a linha do `loading`; o bloco do `cycle-end` é de outra feature).
- `app/index.tsx`: a escolha da rota inicial também mostra `AppOpening`, para a abertura seguir até o redirecionamento.
- `src/features/reminders/reminderRequests.ts`: `hasMinimalAction` no lugar do cast e do comentário; o
  `import ptBR` passa a trazer o valor junto com o tipo.
- `src/ui/tokens.ts`: bloco `APP_MARK_*` no fim do arquivo; `src/ui/appMark.ts` apagado.
- `src/ui/components/AppMark.tsx`, `src/ui/__tests__/appIcon.test.ts`: importam `APP_MARK_*` do `tokens.ts`.
- `src/ui/index.ts`: saiu a linha `export * from "./appMark"`.
- `AGENTS.md`, `docs/SCREENS.md`, `assets/README.md`: apontam para `AppOpening` e para o `tokens.ts`.
- `docs/PENDING.md`: AIS-P1, AIS-P2 e AIS-P3 entraram em "Aberto", no fim da seção.

## Raio de impacto

- `ReminderItem.minimal` é campo obrigatório. Quem monta ou lê o tipo: `src/engine/reminders/schedule.ts`,
  `src/features/reminders/reminderRequests.ts` e os dois testes. Nada grava o tipo; o `syncReminders.ts:43`
  recalcula e troca tudo a cada sincronização.
- `notifications.rescue.body` virou plural; o único uso fora de teste é o `reminderRequests.ts`.
- `FLAME_PATH`: o `FlameIcon` passou a ler a constante, com o mesmo `d`. Quem usa o `FlameIcon` (`QuestCard`,
  `TodayHeader`, `StreakMilestoneView`, `DayCompleteView`, `ContractMedal`, `app/quest/[questId]/index.tsx`) não
  muda.
- `AppOpening`: só `app/_layout.tsx` e `app/index.tsx`. As outras 10 telas continuam com o `BootLoading` de antes.

## Divergência do corte mínimo da spec

A spec cita "abertura no `app.json`" na camada `config`. O plano não fez isso (AIS-D2): sem `expo-splash-screen`,
que é módulo nativo fora da lista do `AGENTS.md`, a abertura é a tela do JavaScript. A nativa ficou como pendência
(AIS-P2). O texto do lembrete segue a decisão de 2026-11-11 escrita no PRODUCT-SPEC, não o exemplo "15 flexões. Ou
só 1" do corte.

## Verificar no `/test`

- **Abertura (F1)** no `pnpm web`, 390 × 844 e 375 × 667, pt-BR e en. Repro: segurar as requisições `*ttf*` pelo
  CDP (`Fetch.enable` com `requestStage: "Request"`, sem `continueRequest` por uns 30 s) e recarregar. Esperado:
  quadrado laranja com a chama escura, "Habit RPG" e "66 DIAS" ("66 DAYS" com o navegador em inglês). O nome na
  fonte do sistema enquanto as fontes estão seguradas é esperado.
- **A correção do `AppOpening`.** Com o programa em andamento, abrir uma quest, voltar e trocar entre Hoje, Insight
  e Perfil: nenhuma dessas telas pode mostrar a marca ou "66 DIAS"; no máximo, o indicador de carregamento. Repetir
  com as requisições do banco lentas, se o CDP permitir, para o carregamento durar.
- **Saída da abertura (F2).** No primeiro uso, abertura e depois boas-vindas; com programa em andamento, abertura e
  depois a Hoje. Registrar se aparece o indicador entre a abertura e a tela seguinte: o gate das boas-vindas e o
  carregamento da Hoje ainda usam o `BootLoading`.
- **Favicon (F3).** O critério do plano ("devolve 48 × 48") não vale como está: segundo o handoff, o servidor do Expo
  entrega `/favicon.ico` com 16 × 16 e 32 × 32, gerado do `favicon.png`. Medir com `curl -s localhost:<porta>/favicon.ico
  | file -` e olhar a aba: a chama laranja aparece.
- **Leitor de tela na abertura.** O contêiner tem `accessibilityLabel` "Carregando…", mas não é `accessible`; a marca
  está escondida. Conferir pela árvore de acessibilidade do navegador o que é lido.
- **Texto do lembrete e do resgate.** No web não há como ler as notificações: o `MemoryNotificationScheduler` guarda
  as requests num campo privado e não expõe nada no `window`. O instrumento é o Vitest:
  `pnpm exec vitest run src/i18n/__tests__/reminderTexts.test.ts src/engine/__tests__/reminders.test.ts`. Para ligar
  as duas pontas, um teste descartável que chama `reminderSchedule` com Flexões na semana 1 e passa o resultado ao
  `buildReminderRequests` com o dicionário real deve dar "Depois de acordar, eu vou fazer 1 flexão.". Na tela
  bloqueada do iPhone, 🔒 (AIS-P3).
- 🔒 Ícone na tela inicial e abertura nativa: só no build de desenvolvimento da F9 (AIS-P1, AIS-P2).

## Lacunas de teste

| Lacuna | Veredito |
| --- | --- |
| Pixels dos PNG contra os tokens: decodificar o `icon.png` e o `favicon.png` com `node:zlib` (RGBA 8 bits, sem entrelaçamento, como os dois estão hoje) e conferir canto superior esquerdo = `colors.accent`, canto inferior direito = `accent` misturado com 30% de `background`, centro da chama = `colors.background`. Pega o PNG que ficou para trás quando o SVG ou o token mudou | aberta, para o `/test` |
| Cores do `icon.svg` só por hex de 6 dígitos (`appIcon.test.ts:30`) | aberta, para o `/test` |
| `hasMinimalAction` falso com `minimal: true` volta para a ação comum | fora de escopo: o teste de cobertura do `reminderTexts.test.ts` já reprova quest com versão mínima sem `minimalAction` |
| `AppOpening` e `BootLoading` não têm teste unitário | fora de escopo: telas não têm teste unitário na v1 |

## Decisões em aberto

1. **Nome da branch.** `guilhermebittelbrunn/cycle-command-v2` reprova no regex. Recomendação: antes do primeiro
   commit, `git switch -c feat/app-icon-splash` a partir dela (ou o nome que o orquestrador der ao ciclo). Sem isso,
   o plano não deve ser executado.
2. **Onde mostrar a abertura.** Adotado: só no boot e na escolha da rota inicial. Descartado: manter no `BootLoading`
   (abertura em toda tela carregando) ou criar um carregador novo para as outras 10 telas, o que tocaria arquivos da
   `art-milestones` (`profile.tsx`). Pode sobrar um piscar do indicador entre a abertura e a Hoje; se o `/test`
   achar feio, usar `AppOpening` também no carregamento inicial da Hoje.
3. **Commits 6 e 7.** O `feat(app)` usa chaves que só o `feat(i18n)` cria, então o `pnpm typecheck` fica vermelho
   entre os dois. Recomendação: manter a ordem das camadas, como o repo faz.
4. **Índice já preparado.** `git diff --cached --stat` não sai vazio: há três renomeações de outras features
   (`specs/journey-summary.md`, `onboarding-language-toggle.md`, `questionnaire-v2.md` para `docs/features/*/spec.md`).
   Elas entram nos commits dessas features; resolver antes do primeiro commit desta.

## Gates

Medidos nesta revisão, depois da última edição:

```
pnpm check      exit 0  (Checked 448 files. Found 1 info: src/engine/questionnaire/upgrade.ts:25, fora desta feature)
pnpm typecheck  exit 0
pnpm exec vitest run appIcon.test.ts reminderTexts.test.ts reminders.test.ts plurals.test.ts parity.test.ts
                5 files, 58 tests passed
```

A suíte inteira (`pnpm test`) não rodou aqui; fica para o `/test`.

## Plano de commits

Em todos os arquivos marcados com "(blocos)", use `git add -p` só com os trechos desta feature. Ordem por camada;
nenhum commit depende de outra feature (`isMinimalPhase`, `PROGRAM_DAYS`, `space[10]`, `veilStops`,
`useGradientId` e `hiddenFromAccessibility` já estão no `HEAD`).

| # | Mensagem | Arquivos | Depende de |
| --- | --- | --- | --- |
| 1 | `feat(engine): tell reminders when the day asks for the minimal version` | `src/engine/types.ts` (blocos: só `minimal` do `ReminderItem`), `src/engine/reminders/schedule.ts`, `src/engine/__tests__/reminders.test.ts` | |
| 2 | `refactor(ui): move the flame path to its own module` | `src/ui/icons/flamePath.ts` (novo), `src/ui/icons/QuestIcons.tsx` (blocos: import e o `d` do `FlameIcon`; o `MinusIcon` é de outra feature), `src/ui/index.ts` (blocos: linha `./icons/flamePath`) | |
| 3 | `feat(ui): add the app mark` | `src/ui/components/AppMark.tsx` (novo), `src/ui/tokens.ts` (blocos: `APP_MARK_*` no fim), `src/ui/index.ts` (blocos: linha `./components/AppMark`) | 2 |
| 4 | `feat(assets): app icon and favicon with the streak flame` | `assets/icon.svg` (novo), `assets/icon.png`, `assets/favicon.png`, `src/ui/__tests__/appIcon.test.ts` (novo), `assets/README.md` (blocos: seção "Ícone do app") | 2, 3 |
| 5 | `feat(app): opening screen with the app mark` | `src/features/app/AppOpening.tsx` (novo), `app/_layout.tsx` (blocos: import e a linha do `loading`; o `cycle-end` é de outra feature), `app/index.tsx` | 3; typecheck verde só depois do 7 |
| 6 | `feat(app): daily reminder carries the goal of the day` | `src/features/reminders/reminderRequests.ts` | 1; typecheck verde só depois do 7 |
| 7 | `feat(i18n): minimal-version actions, rescue and opening texts` | `src/i18n/pt-BR.ts` e `src/i18n/en.ts` (blocos: `boot`, `notifications.rescue`, `minimalAction` nas quests), `src/i18n/__tests__/reminderTexts.test.ts`, `src/i18n/__tests__/plurals.test.ts` | 5, 6 |
| 8 | `docs(docs): app icon and opening` | `docs/SCREENS.md` (blocos: linha `Splash`), `docs/design/README.md` (blocos: linha `#b34a00`), `docs/PENDING.md` (blocos: os três itens `app-icon-splash`) | |
| 9 | `docs(claude): app mark in the design system list` | `AGENTS.md` (blocos: item "Abertura") | |
| 10 | `docs(specs): app-icon-splash in progress` | `specs/app-icon-splash.md` | Se o `/spec --sync` mover a spec para `docs/features/app-icon-splash/spec.md` antes, este commit some e a spec vai no 11 |
| 11 | `docs(features): app-icon-splash` | `docs/features/app-icon-splash/` | último; varrido: sem token, senha ou dado de saúde real |

Commits realizados: _(preenchido pelo orquestrador)_

Título de PR sugerido: `feat(app): app icon, opening screen and reminder texts`.
