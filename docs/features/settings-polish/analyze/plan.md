# Plano: settings-polish (Ajustes com confirmação e status do Apple Health)

Spec de origem: [`specs/settings-polish.md`](../../../../specs/settings-polish.md) (`status: approved`, F7,
`depends_on: [backup-settings]`). A dependência está entregue e arquivada (`docs/features/backup-settings/`).

O plano parte do working tree, não do `main`. A `quest-card-scenes`, a `today-visual` e a `quest-detail` estão no disco
sem commit; a `celebrations` terminou o `/develop` e está em revisão. A `onboarding-polish` e a `review-polish` têm
plano pronto e ainda não foram implementadas; este plano assume as duas implementadas como os planos delas descrevem.
A `insight-profile-polish` não tinha plano no disco às 03:58 (`docs/features/insight-profile-polish/` não existe).

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, depois o `PRODUCT-SPEC.md`, o `docs/SCREENS.md`, o `docs/design/` ou o padrão do
repo e, na ambiguidade real, o menor raio de impacto.

Numeração: a `review-polish` parou em D387, Q132 e P19. Como o plano da `insight-profile-polish` ainda não existe e vai
continuar dali, este plano começou em D400, Q140 e P25. A `insight-profile-polish` e a `onboarding-polish` acabaram
usando D400, D401 e Q140 a Q144, então no `/develop` estas foram renumeradas: Q140 a Q143 viraram Q145 a Q148, e
D400 e D401 viraram D412 e D413. No `/review`, D402 e D403 viraram D414 e D415, porque também colidiam com a `insight-profile-polish`. As decisões D404 a D411 mantiveram o número. Não há regra nova de motor, então não há R nova.
Os critérios do `/test` (T1 em diante) valem só neste plano.

---

## Etapa 1. Análise

### 1. Contexto

Os Ajustes (`app/settings.tsx`) já têm idioma, lembretes, horários dos momentos, backup, refazer o questionário e
apagar tudo. Faltam duas coisas. "Refazer o questionário" abre o questionário na hora
(`src/features/backup/useRedoQuestionnaire.ts:42-48`), sem dizer o que muda e o que continua. E nenhuma linha diz de
onde vêm os dados de saúde, que até a F9 são simulados (`src/health/index.ts:6-9` sempre devolve o
`MockHealthProvider`).

Resumo em uma frase: o refazer passa por um diálogo de confirmação que diz o que muda e o que fica, e os Ajustes ganham
um card "Apple Health" que mostra a fonte dos dados ("Simulado" até a F9).

| Corte mínimo da spec | Como este plano entrega |
|----------------------|-------------------------|
| "Refazer o questionário" abre um diálogo que diz o que muda (perfil e plano novos, âncoras antigas saem) e o que fica (histórico, XP, nível, hábitos formados). Só "Refazer" recomeça | Componente novo `ConfirmDialog` em `src/ui/components/` (padrão "Diálogo de confirmação" do `docs/SCREENS.md`, artboard `RedoQuestionnaire`). O botão do `RedoQuestionnaireCard` abre o diálogo; "Refazer" fecha o diálogo e chama `redo.start()`; "Cancelar", o toque no véu e o Esc fecham sem mudar nada (D412 a D415 e D404). O texto diz o que o código faz hoje, o que muda a lista da spec num ponto: a lista de hábitos formados do Perfil recomeça vazia (D405, Q145) |
| Uma linha do Apple Health mostra conectado ou não conectado, conforme o provider | A linha mostra a fonte dos dados: "Simulado" agora, "Apple Health" quando a F9 trocar o provider. É a recomendação da spec ("Perguntas em aberto") e da auditoria. A fonte vira um campo `source` na interface `HealthProvider`, com valor no mock (D406 a D408, Q146) |
| Sinal de pronto: tocar em "Refazer o questionário" e depois em Cancelar não muda nada | O diálogo não grava nada; só o "Refazer" chama `redo.start()`, que cria o rascunho (T2) |

#### Fora do corte

- Importar backup em tela própria (spec). O `ImportSummary` inline continua como está, com o mesmo fluxo de confirmação.
- Interruptor de lembretes (spec). O card de permissão (`ReminderPermissionCard`) não muda.
- Levar "Apagar tudo" e "Importar backup" para o `ConfirmDialog` (D409).
- Redesenhar os Ajustes no layout de grupos do artboard `Settings` (rótulos em mono, linhas de 52 pt, botão de voltar
  redondo, versão do app no rodapé). Só o card novo segue o artboard (D410).
- Status "Conectado"/"Não conectado" com bolinha verde e ação de conectar: depende do HealthKit (F9,
  `native-healthkit`, que cita esta linha em `specs/native-healthkit.md:60`).
- Hábitos formados de ciclos anteriores no Perfil (Q145, opção b).

**Camadas impactadas:** `health` (campo `source`), `ui` (`ConfirmDialog`, um token), `app`/`features` (card do Apple
Health, diálogo no card do refazer, `app/settings.tsx`), `i18n`, docs (`SCREENS.md`, `AGENTS.md`, `PENDING.md`). Sem
`engine`, sem `data`, sem migration, sem `assets`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `Modal` e `Animated` são do React Native.

**Regra de motor nova ou alterada?** Nenhuma. Os textos do diálogo descrevem regras que já existem (§4.1).

### 1.1 Dependências entre features

| Feature | Estado | O que esta usa |
|---------|--------|----------------|
| `backup-settings` | entregue (`docs/features/backup-settings/STATE.md`) | `RedoQuestionnaireCard`, `useRedoQuestionnaire`, `useBackupStatus` |
| `today-visual` | no disco, sem commit | nada direto. O `ConfirmDialog` copia o padrão de entrada do `Sheet` (`src/ui/components/Sheet.tsx:51-82`) e reaproveita os tokens `SHEET_*` sem editar o `Sheet` (D414) |
| `onboarding-polish` | plano pronto, não implementada | D350 dela: `useRedoQuestionnaire.start()` passa a abrir `/welcome`. Esta feature não toca nesse arquivo; com ou sem a mudança, o "Refazer" do diálogo chama `start()` e o destino é o que o hook decidir. O D358 dela muda `useReminderSettings.ts`, que esta feature não toca |
| `celebrations`, `review-polish` | revisão / plano | nada direto; só adições nos mesmos arquivos compartilhados (§10.9) |

### 1.2 Fontes lidas

- Spec `specs/settings-polish.md`; `docs/PRODUCT-SPEC.md` § Progressão semanal e adaptação (linha 288, "Mudança de
  vida": "As âncoras antigas somem") e § Integração com Apple Health; `docs/features/backup-settings/spec.md:40`
  (refazer como novo ciclo, histórico mantido); `specs/native-healthkit.md` (linha 60 e "Riscos").
- `docs/SCREENS.md`: linhas 109 a 111 (`Settings`, `ImportBackup`, `RedoQuestionnaire`), o fluxo da linha 214
  (`Settings -- Refazer --> RedoQuestionnaire -- confirmar --> Welcome`) e "Padrões de tela" (linhas 230 a 233:
  "Folha" e "Diálogo de confirmação" são padrões distintos).
- Artboards `docs/design/prototype/Settings.dc.html`, `RedoQuestionnaire.dc.html` e `ImportBackup.dc.html`, lidos pelo
  procedimento do `docs/design/README.md`.
- Planos e `STATE.md` da `onboarding-polish` (D350, D355, D358, Q127, §10.9) e da `review-polish` (numeração, §10.9).
- Código: `app/settings.tsx`, `src/features/backup/*`, `src/features/settings/*`, `src/health/*`,
  `src/ui/components/{Sheet,Button,Card,SectionLabel,AppText,Notice}.tsx`, `src/ui/tokens.ts`, `src/ui/index.ts`,
  `src/i18n/pt-BR.ts` (`settings.*`, `healthRead.*`), `src/i18n/en.ts`,
  `src/features/profile/useProfileOverview.ts`, `src/features/today/loadProgramState.ts`,
  `src/data/repositories/OnboardingRepository.ts`, `src/engine/xp/{summary,streaks}.ts`, `AGENTS.md`.

**Referências não lidas:** nenhuma.

### 1.3 Mapa campo a campo (o que o diálogo afirma × onde está no código)

A spec manda o diálogo dizer o que muda e o que fica. Cada afirmação foi conferida no código antes de virar texto:

| Afirmação | Origem real | Confere? |
|-----------|-------------|----------|
| Nada muda antes de confirmar o plano novo | `start()` só grava um rascunho de respostas (`useRedoQuestionnaire.ts:44`); o programa novo nasce em `OnboardingRepository.complete` (`OnboardingRepository.ts:20-35`), chamado ao confirmar o plano. O card já tem "Descartar respostas novas" (`RedoQuestionnaireCard.tsx:31-36`) | sim |
| Perfil e plano novos, ciclo novo no Dia 1 | `complete` grava perfil e programa novos (`OnboardingRepository.ts:24-29`); a Hoje lê o programa mais recente (`loadProgramState.ts:21`) | sim |
| As quests atuais e os momentos delas saem | A âncora de cada quest fica em `quests_state.anchor` do programa (`ProgramRepository.ts:33`); o plano novo grava as suas. Os horários dos momentos ajustados (`settings.anchor_times`) continuam | sim (os horários ficam; o texto não promete que saem) |
| A sequência recomeça | `overallStreak` conta só a partir do início do programa (`src/engine/xp/streaks.ts:23`) | sim |
| Histórico de conclusões guardado | As linhas do programa antigo não são apagadas (`complete` só insere); entram no backup | sim |
| XP e nível continuam | `XpRepository.total()` soma todos os programas (`useProfileOverview.ts:16,34`); o nível vem do total (`summary.ts:31`) | sim |
| Hábitos formados continuam | O Perfil calcula `formedHabits(quests)` só com as quests do programa mais recente (`useProfileOverview.ts:42`, `loadProgramState.ts:21`). Depois do refazer, a lista do Perfil começa vazia. As quests graduadas do ciclo antigo continuam no banco e no backup | **não** como a spec escreve (D405, Q145) |

### 2. Dados (SQLite)

N/A. Nenhuma tabela, coluna ou migration. O formato do export não muda. O programa em andamento não é afetado: cancelar
o diálogo não grava nada, e "Refazer" faz o que o botão já faz hoje.

### 3. Contrato: tipos

Sem tipo novo no motor. Na camada `health`:

```ts
// src/health/types.ts
/** Where the health data comes from: the simulated provider until the HealthKit build. */
export type HealthSource = "simulated" | "appleHealth";

export interface HealthProvider {
  readonly source: HealthSource;
  // ...métodos atuais sem mudança
}
```

Quem quebra: só quem implementa `HealthProvider`. Hoje é apenas o `MockHealthProvider` (busca por `HealthProvider` em
`src` e `app`: os outros usos são `loadReviewInput.ts:8,14`, que só leem o tipo). Nenhum teste monta um provider à mão.

### 4. Motor

#### 4.1 Regras

Nenhuma regra nova ou alterada. O diálogo repete regras que já existem, com origem:

| O que o diálogo diz | Origem | Onde está |
|---------------------|--------|-----------|
| Refazer começa um ciclo novo; histórico mantido | `docs/features/backup-settings/spec.md:40` | `OnboardingRepository.ts:20-35` |
| As âncoras antigas saem | `PRODUCT-SPEC.md` § Progressão semanal e adaptação, "Mudança de vida" (linha 288) | `quests_state.anchor` por programa |
| XP e nível continuam | `PRODUCT-SPEC.md` § XP, atributos e níveis | `summary.ts:31` |
| A sequência recomeça | comportamento atual do motor | `streaks.ts:23` |

#### 4.2 a 4.4

N/A. Sem código de erro novo: o erro do `start()` continua aparecendo no card (`RedoQuestionnaireCard.tsx:47-51`).

### 5. Telas

#### 5.1 Rotas

Nenhuma rota nova. O diálogo é um `Modal` dentro de `settings` (o `docs/SCREENS.md` já registra `RedoQuestionnaire`
como "a criar (diálogo)"). O destino do "Refazer" é o do `useRedoQuestionnaire.start()`: `/welcome` depois da
`onboarding-polish` (D350 dela), `/questions` antes.

#### 5.2 Dados na tela

- `useHealthSource()` (novo, `src/features/settings/useHealthSource.ts`) devolve `getHealthProvider().source`. A tela
  não importa `src/health` (`AGENTS.md` § Camadas). A leitura é síncrona, então não há estado de carregando nem de
  erro.
- O refazer continua no `useRedoQuestionnaire` sem mudança. A visibilidade do diálogo é estado de tela, em `useState`
  no `RedoQuestionnaireCard` (D415).

#### 5.3 Componentes, artboard bloco a bloco

`RedoQuestionnaire.dc.html` (diálogo sobre os Ajustes):

| Bloco do artboard | Componente | Falta? |
|-------------------|------------|--------|
| Véu `rgba(12,10,8,.72)` sobre a tela | `ConfirmDialog`: `Pressable` com `withOpacity(colors.background, SHEET_SCRIM_OPACITY)` | novo componente; token existente |
| Caixa centrada, 24 pt das bordas, raio 20, padding 20, borda `border`, fundo `surface`, `role="alertdialog"` | `ConfirmDialog` | novo; token `DIALOG_RADIUS = 20` (D404) |
| Entrada `slide .3s` (sobe 40 px e aparece) | mesma entrada do `Sheet`: `SHEET_ENTER_OFFSET` (40), `SHEET_ENTER_DURATION_MS`, `SHEET_ENTER_EASING`; parada com "reduzir movimento" | não (D414) |
| Título "Refazer o questionário?" (Unbounded 20/26) | `AppText variant="heading"` (18/24) com `accessibilityRole="header"` | não; tamanho diverge 2 pt |
| Corpo (Inter 14/20, `textMuted`) | um `AppText tone="muted"` por parágrafo (`paragraphs`) | não |
| "Refazer" (`.btn` laranja, 48 pt) | `Button variant="primary"` | não (D413) |
| "Cancelar" (`.ghost`, texto) | `Button variant="ghost"` | não |

`Settings.dc.html`, só o grupo "APPLE HEALTH":

| Bloco do artboard | Componente | Falta? |
|-------------------|------------|--------|
| Rótulo "APPLE HEALTH" em mono | `SectionLabel` dentro de `Card` (como os outros cards da tela) | não |
| Linha: coração laranja, "Leitura de dados", à direita bolinha verde e "Conectado" | `HealthSourceCard` (novo, `src/features/settings/`): linha com "Fonte dos dados" à esquerda e o valor em `AppText variant="label" tone="muted"` à direita. Sem coração e sem bolinha (D407) | novo componente de feature |
| (não existe no artboard) | frase em `muted` dizendo que os dados ainda são simulados, só com `source === "simulated"` | texto novo (D408) |

Posição do card: entre `AnchorTimeList` e `BackupCard`, a mesma ordem do artboard (rotina, Apple Health, backup,
programa). O card aparece sempre, com ou sem programa: a fonte não depende dos dados.

Estados:

| Tela / peça | Carregando | Vazio | Erro | Conteúdo |
|-------------|------------|-------|------|----------|
| `HealthSourceCard` | não há (leitura síncrona) | não há | não há | rótulo, valor, frase do simulado |
| `RedoQuestionnaireCard` | `redo.isBusy` no botão (como hoje) | card some sem programa (`settings.tsx:76`, como hoje) | `errors.<code>` no card (como hoje) | botão "Refazer o questionário" que abre o diálogo; com rascunho, "Continuar" e "Descartar" sem diálogo (D415) |
| `ConfirmDialog` | não há | não há | não há | título, parágrafos, dois botões |

Toque repetido:

- No botão do card: com `disabled` (export ou import rodando) ou `redo.isBusy`, não abre o diálogo (o `Button` já
  bloqueia).
- No "Refazer" do diálogo: o primeiro toque fecha o diálogo e chama `start()`. Um segundo toque antes de o `Modal` sumir
  chama `start()` de novo, que sai cedo pelo `busyRef` (`useRedoQuestionnaire.ts:28`). Resultado: um rascunho e uma
  navegação.
- Durante a entrada do diálogo, os toques não passam (`pointerEvents: "none"` até terminar, como no `Sheet`).

Telas pequenas: no iPhone SE (375 × 667), a caixa tem 327 pt de largura; os três parágrafos somam cerca de 60 palavras e
cabem sem rolagem. Se não couberem em en, o conteúdo rola dentro da caixa (`ScrollView` com altura máxima de
`SHEET_MAX_HEIGHT_RATIO` da janela, D414). Medido no `/test` (T5).

#### 5.4 i18n e acessibilidade

- Chaves novas em `settings.health.*` e `settings.redo.confirm.*` (§10.7), pt-BR e en.
- `ConfirmDialog`: `accessibilityViewIsModal`, `role="alertdialog"` e `aria-modal` no web, `accessibilityLabel` igual ao
  título, `onAccessibilityEscape` e `onRequestClose` chamam `onCancel` (Esc no navegador, gesto de escape do VoiceOver).
  O véu fica escondido do leitor de tela (`hiddenFromAccessibility`, como no `Sheet`).
- `HealthSourceCard`: a linha é um bloco só para o leitor de tela (`accessible`) com
  `settings.health.sourceA11y` ("Fonte dos dados de saúde: Simulado").
- Botões com 44 pt ou mais (`Button` usa `MIN_TOUCH_SIZE`).

### 6. Saúde

- A tarefa não lê nem escreve dado de saúde. Só lê `source` do provider.
- `MockHealthProvider.source = "simulated"` em todos os cenários. Com `denied` ou `noData`, a linha continua dizendo
  "Simulado": a fonte não muda com o cenário (D406). O HealthKit não informa leitura negada (`specs/native-healthkit.md`,
  "Riscos"), então nem a F9 vai poder mostrar "negado" com certeza; ela decide o que a linha ganha.
- Nenhum dado sai do aparelho.

### 7. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Saúde | `src/health/__tests__/MockHealthProvider.test.ts` (caso novo) | `source` é `"simulated"` em todos os `MOCK_HEALTH_SCENARIOS` |
| Saúde | o mesmo arquivo (caso novo) | `getHealthProvider().source` é `"simulated"` (o provider padrão é o mock) |
| i18n | `src/i18n/__tests__/parity.test.ts` (existente) | chaves novas nos dois idiomas |

Telas não têm teste unitário na v1. O diálogo e o card viram passada do `/test` (§8). As fixtures `life-reset-run-1/2`
não são afetadas: o motor não muda.

### 8. O que o `/test` vai percorrer

Viewports: iPhone padrão (390 × 844) e iPhone SE (375 × 667). Idiomas: pt-BR e en (trocar nos próprios Ajustes).
Preparação: perfil limpo do navegador, onboarding completo até a Hoje (cenário de saúde padrão), depois engrenagem →
Ajustes.

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| T1 | Card do Apple Health | Ajustes, sem variável de saúde | Card "APPLE HEALTH" entre os horários dos momentos e o backup; linha "Fonte dos dados" com "Simulado" (en: "Data source", "Simulated") e a frase dos dados simulados. Também com `EXPO_PUBLIC_MOCK_HEALTH_SCENARIO=denied` numa segunda subida: igual |
| T2 | Cancelar não muda nada | Ajustes → "Refazer o questionário" → "Cancelar" | O diálogo abre com título, os três parágrafos e os dois botões; "Cancelar" fecha. O card continua com "Refazer o questionário" (sem "Você começou a refazer"); voltar à Hoje mostra o mesmo Dia N e as mesmas quests. Repetir fechando pelo toque no véu e pelo Esc: igual |
| T3 | Refazer | Ajustes → "Refazer o questionário" → "Refazer" | O diálogo fecha e abre `/welcome` (com a `onboarding-polish`) ou a primeira pergunta (sem ela). Voltar leva aos Ajustes, e o card mostra "Você começou a refazer o questionário" com "Continuar" e "Descartar respostas novas". "Continuar" abre o questionário sem diálogo. "Descartar" volta ao estado do T2 |
| T4 | Toque duplo no "Refazer" | dois cliques rápidos no "Refazer" | Uma navegação só; voltar leva aos Ajustes (não a uma segunda cópia da tela) |
| T5 | Telas pequenas e en | iPhone SE, en, abrir o diálogo | Caixa inteira na tela, texto sem corte, botões visíveis sem rolar a página; se o texto passar da altura, rola dentro da caixa |
| T6 | Sem programa | Ajustes → apagar tudo (duas confirmações) → Ajustes de novo pela entrada | O card do refazer não aparece (como hoje); o do Apple Health aparece |
| T7 | Bloqueio durante backup | clicar em "Exportar backup" e, enquanto roda, no "Refazer o questionário" | Botão desabilitado; o diálogo não abre |
| T8 | Comparar com os artboards | `RedoQuestionnaire.dc.html` e o grupo "APPLE HEALTH" do `Settings.dc.html` | Listar as diferenças: título 18 pt (artboard 20), caixa centrada na vertical (artboard em `top: 250`), card sem coração e sem bolinha, valor "Simulado" no lugar de "Conectado", frase extra |

Só no iPhone (🔒, P25): VoiceOver (anúncio do diálogo como modal, gesto de escape fecha), "reduzir movimento" do iOS,
o `Modal` fechando enquanto a pilha empurra a próxima tela no iOS (o diálogo não pode ficar por cima das boas-vindas).

### 9. Critérios de aceite (resumo para o `/test`)

O `/test` escreve os critérios no formato §9.1 a partir de T1 a T8. Pontos que precisam estar explícitos: cancelar por
qualquer caminho (botão, véu, Esc) não cria rascunho; "Continuar" com rascunho não pede confirmação; a linha diz
"Simulado" em todo cenário do mock; nenhum texto novo fica sem par em en.

---

## Decisões tomadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D412 | Componente novo `ConfirmDialog` em `src/ui/components/ConfirmDialog.tsx`, caixa centrada sobre véu, exportado em `src/ui/index.ts` | Reaproveitar o `Sheet` (folha de baixo); confirmação inline no card, como o "Apagar tudo" | A spec pede "diálogo de confirmação reaproveitável" na camada `ui`. O `docs/SCREENS.md` separa "Folha" de "Diálogo de confirmação" (linhas 230 a 233), e o artboard `RedoQuestionnaire` desenha caixa centrada com `role="alertdialog"`. A `milestones` vai precisar do mesmo diálogo (`CycleEnd -- refazer antes --> RedoQuestionnaire`, `SCREENS.md:215`) |
| D413 | "Refazer" em `primary` (laranja), "Cancelar" em `ghost` | `danger` no "Refazer" | É o que o artboard desenha. Refazer só grava um rascunho descartável; nada se perde até confirmar o plano novo. O `ConfirmDialog` aceita `confirmVariant` para quem precisar de `danger` depois |
| D414 | A entrada do `ConfirmDialog` copia a do `Sheet` (dois `requestAnimationFrame`, `useReducedMotion`, toques bloqueados até entrar) e usa os tokens `SHEET_ENTER_*`, `SHEET_SCRIM_OPACITY` e `SHEET_MAX_HEIGHT_RATIO`. O `Sheet` não muda | Extrair um hook de entrada compartilhado e refatorar o `Sheet` para usá-lo | O `Sheet` é da `today-visual`, sem commit, e já é usado pela Hoje, pelo detalhe da quest e pela folha de decisão da `review-polish`. Mexer nele está fora da tarefa (`CLAUDE.md`, mudanças mínimas). A duplicação é de umas 30 linhas; se um terceiro modal aparecer, vale extrair |
| D415 | O diálogo só aparece quando não há rascunho. "Continuar" e "Descartar" seguem sem diálogo. O estado `confirming` fica no `RedoQuestionnaireCard`; `useRedoQuestionnaire.ts` não muda | Pôr `ask`/`cancel` no hook, como o `useEraseAll` faz com os passos | Com rascunho, a pessoa já confirmou uma vez. Deixar o hook intacto evita colidir com a `onboarding-polish`, que edita a linha 47 dele (D350 dela) |
| D404 | Token `DIALOG_RADIUS = 20`, ao lado do bloco `SHEET_*` em `tokens.ts` | `radius.lg` (16) ou `radius.xl` (24) | Medida do artboard como token nomeado, o mesmo critério de `MEDAL_RADIUS` (celebrations, D341) e `ICON_TILE_RADIUS` (onboarding-polish, D366). O `/review` pode arredondar |
| D405 | O texto do diálogo diz que a lista de hábitos formados do Perfil recomeça com o ciclo novo, em vez de listar os hábitos formados entre o que fica | Copiar a lista da spec ("ficam: histórico, XP, nível, hábitos formados") | O Perfil lê só o programa mais recente (`useProfileOverview.ts:42`, `loadProgramState.ts:21`): depois do refazer, a lista fica vazia. Prometer que fica seria falso. É o mesmo critério da `review-polish` com a pausa (D374 dela). Q145 |
| D406 | A linha do Apple Health mostra a fonte dos dados, não um status de conexão: "Simulado" agora, "Apple Health" quando o provider for o HealthKit | "Conectado"/"Não conectado" a partir do cenário `denied` do mock | Recomendação da spec e da auditoria. O HealthKit não informa leitura negada, e dizer "Conectado" com dado simulado seria falso. A F9 decide o que a linha ganha. Q146 |
| D407 | A fonte é um campo `readonly source: HealthSource` na interface `HealthProvider`, com `"simulated"` no mock. A tela lê pelo hook `useHealthSource()` | Constante solta em `src/health/index.ts`; `instanceof MockHealthProvider` na feature | O provider diz o que ele é: quando a F9 trocar o provider em `getHealthProvider()`, a linha muda junto sem outra edição. Não é método novo nem leitura nova; só o mock implementa a interface hoje. A spec pede "sem método novo", e um campo não é método |
| D408 | Card sem coração e sem bolinha; valor em mono `muted`. Com fonte simulada, uma frase diz que os dados ainda são simulados e para que servem hoje | Coração e bolinha verde do artboard | Não há ícone de coração em `src/ui/icons`, e a bolinha verde quer dizer "Apple Health conectado" (`docs/design/README.md`, tabela de cores). O app já avisa que os dados são simulados no onboarding (`healthRead.simulated`, `pt-BR.ts:832`) |
| D409 | "Apagar tudo" e "Importar backup" mantêm a confirmação inline de hoje | Passar os dois para o `ConfirmDialog` | A spec deixa a importação fora do corte ("o resumo inline já atende") e não fala do "Apagar tudo". A dupla confirmação do apagar tem um cuidado de posição contra toque duplo (`EraseAllCard.tsx:29-30`) que um diálogo teria de refazer |
| D410 | Só o card novo segue o artboard `Settings`; o resto da tela continua em cards | Reorganizar a tela em grupos com rótulos em mono | A spec não pede, e a tela inteira é outra fatia |
| D411 | Textos do diálogo em três parágrafos: o que muda, o que fica, e "nada muda até você confirmar o plano novo" | Um parágrafo único, como o artboard | Três frases curtas leem melhor numa caixa estreita e separam o que muda do que fica, que é o pedido da spec. A última responde o medo de perder o plano ao tocar por engano |

---

## Etapa 2. Blueprint técnico

### 10.0 Pré-condições do `/develop`

- Nenhuma feature precisa terminar antes. Esta feature pode ser implementada antes ou depois da `onboarding-polish`; o
  destino do "Refazer" acompanha o que estiver no `useRedoQuestionnaire.ts`.
- Branch atual `guilhermebittelbrunn/cycle-app-delivery` não é protegida. A branch fica a cargo do `revisor-codigo`.

### 10.1 Saúde

```diff
 // src/health/types.ts
+/** Where the health data comes from: the simulated provider until the HealthKit build. */
+export type HealthSource = "simulated" | "appleHealth";
+
 export interface HealthProvider {
+  readonly source: HealthSource;
   getBaseline(days: number, until: LocalDate): Promise<HealthBaseline>;
```

```diff
 // src/health/MockHealthProvider.ts
 export class MockHealthProvider implements HealthProvider {
+  readonly source: HealthSource = "simulated";
   private readonly listeners = new Set<() => void>();
```

`src/health/HealthProvider.ts` reexporta `HealthSource` junto dos outros tipos. `src/health/index.ts` já faz
`export type * from "./types"`.

Teste (`src/health/__tests__/MockHealthProvider.test.ts`):

```ts
it("diz que os dados são simulados em todos os cenários", () => {
  for (const scenario of MOCK_HEALTH_SCENARIOS) {
    expect(new MockHealthProvider(scenario).source).toBe("simulated");
  }
});

it("o provider padrão é o simulado", () => {
  expect(getHealthProvider().source).toBe("simulated");
});
```

### 10.2 UI

```ts
// src/ui/tokens.ts, logo depois de SHEET_MAX_HEIGHT_RATIO
/** Corner of the centered confirmation dialog, as drawn in the prototype. */
export const DIALOG_RADIUS = 20;
```

```tsx
// src/ui/components/ConfirmDialog.tsx
export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  /** One text block per paragraph, in order. */
  paragraphs: readonly string[];
  confirmLabel: string;
  cancelLabel: string;
  /** primary by default; danger for an action that erases data. */
  confirmVariant?: "primary" | "danger";
  onConfirm(): void;
  /** Cancel button, scrim tap, Esc on the web, VoiceOver escape. */
  onCancel(): void;
}

/** Centered box over a dimmed screen that asks before an action that replaces data. */
export function ConfirmDialog(props: ConfirmDialogProps): JSX.Element;
```

Estrutura (mesmo esqueleto do `Sheet.tsx:89-127`):

```tsx
<Modal visible={visible} transparent animationType="none" statusBarTranslucent
       onRequestClose={onCancel} aria-label={title}>
  <View style={[styles.root, !entered && styles.entering]}>      {/* justifyContent: "center", paddingHorizontal: space[6] */}
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]} {...hiddenFromAccessibility}>
      <Pressable style={[StyleSheet.absoluteFill, styles.scrim]} onPress={onCancel} {...hiddenFromAccessibility} />
    </Animated.View>
    <Animated.View
      role="alertdialog" aria-modal accessibilityViewIsModal
      accessibilityLabel={title} onAccessibilityEscape={onCancel}
      style={[styles.box, { maxHeight: height * SHEET_MAX_HEIGHT_RATIO, opacity: progress, transform: [{ translateY }] }]}
    >
      <ScrollView bounces={false} contentContainerStyle={styles.content}>
        <AppText variant="heading" accessibilityRole="header">{title}</AppText>
        {paragraphs.map((text) => <AppText key={text} tone="muted">{text}</AppText>)}
        <View style={styles.actions}>
          <Button variant={confirmVariant} label={confirmLabel} onPress={onConfirm} />
          <Button variant="ghost" label={cancelLabel} onPress={onCancel} />
        </View>
      </ScrollView>
    </Animated.View>
  </View>
</Modal>
```

- `styles.box`: `backgroundColor: colors.surface`, `borderWidth: 1`, `borderColor: colors.border`,
  `borderRadius: DIALOG_RADIUS`, `padding: space[5]`.
- `styles.content`: `gap: space[3]`; `styles.actions`: `gap: space[1]`.
- `styles.scrim`: `withOpacity(colors.background, SHEET_SCRIM_OPACITY)`.
- Entrada: o `useLayoutEffect` do `Sheet.tsx:51-82`, com o mesmo comentário sobre os dois quadros, `SHEET_ENTER_OFFSET`,
  `SHEET_ENTER_DURATION_MS` e `SHEET_ENTER_EASING`.
- `hiddenFromAccessibility` vem de `./Scene`, como no `Sheet`.
- Se o `role`/`aria-modal` não passar no `typecheck` do `Animated.View`, usar só `accessibilityViewIsModal` e anotar no
  handoff; o `aria-label` do `Modal` já nomeia o diálogo no web.

```diff
 // src/ui/index.ts
 export * from "./components/ChoiceList";
+export * from "./components/ConfirmDialog";
 export * from "./components/CroppedImage";
```

### 10.3 Features e tela

```ts
// src/features/settings/useHealthSource.ts
import { getHealthProvider, type HealthSource } from "@/health";

/** Where the health data shown across the app comes from. */
export function useHealthSource(): HealthSource {
  return getHealthProvider().source;
}
```

```tsx
// src/features/settings/HealthSourceCard.tsx
export interface HealthSourceCardProps {
  source: HealthSource;
}

export function HealthSourceCard({ source }: HealthSourceCardProps) {
  const { t } = useTranslation();
  const value = t(`settings.health.source.${source}`);
  return (
    <Card>
      <SectionLabel>{t("settings.health.label")}</SectionLabel>
      <View style={styles.row} accessible accessibilityLabel={t("settings.health.sourceA11y", { source: value })}>
        <AppText>{t("settings.health.sourceLabel")}</AppText>
        <AppText variant="label" tone="muted">{value}</AppText>
      </View>
      {source === "simulated" ? <AppText tone="muted">{t("settings.health.simulatedHint")}</AppText> : null}
    </Card>
  );
}
// styles.row: flexDirection "row", justifyContent "space-between", alignItems "center", gap space[3]
```

O tipo `HealthSource` entra na feature por `import type` de `@/health` (feature pode importar `src/health`).

```diff
 // src/features/backup/RedoQuestionnaireCard.tsx
+import { useState } from "react";
+import { ConfirmDialog } from "@/ui/components/ConfirmDialog";
 ...
 export function RedoQuestionnaireCard({ redo, hasDraft, disabled }: RedoQuestionnaireCardProps) {
   const { t } = useTranslation();
+  const [confirming, setConfirming] = useState(false);
+
+  function confirm() {
+    setConfirming(false);
+    void redo.start();
+  }
 ...
       ) : (
         <Button
           variant="secondary"
           label={t("settings.redo.start")}
           loading={redo.isBusy}
           disabled={disabled}
-          onPress={redo.start}
+          onPress={() => setConfirming(true)}
         />
       )}
 ...
+      <ConfirmDialog
+        visible={confirming}
+        title={t("settings.redo.confirm.title")}
+        paragraphs={[
+          t("settings.redo.confirm.changes"),
+          t("settings.redo.confirm.keeps"),
+          t("settings.redo.confirm.untilPlan"),
+        ]}
+        confirmLabel={t("settings.redo.confirm.confirm")}
+        cancelLabel={t("settings.redo.confirm.cancel")}
+        onConfirm={confirm}
+        onCancel={() => setConfirming(false)}
+      />
     </Card>
```

`redo.start()` nunca rejeita (`run` captura o erro em `useRedoQuestionnaire.ts:34-35`), então o `void` não deixa
promessa solta. Fechar o diálogo antes de chamar `start()` garante que o `Modal` já saiu quando a pilha empurra a tela
seguinte: o `start()` lê e grava no banco antes do `router.push`.

```diff
 // app/settings.tsx
+import { HealthSourceCard } from "@/features/settings/HealthSourceCard";
+import { useHealthSource } from "@/features/settings/useHealthSource";
 ...
   const redo = useRedoQuestionnaire(backup.reload);
+  const healthSource = useHealthSource();
 ...
       <AnchorTimeList ... />
+      <HealthSourceCard source={healthSource} />
       <BackupCard ... />
```

### 10.4 Árvore de arquivos

```
src/health/types.ts                                   (campo source, tipo HealthSource)
src/health/HealthProvider.ts                          (reexporta HealthSource)
src/health/MockHealthProvider.ts                      (source = "simulated")
src/health/__tests__/MockHealthProvider.test.ts       (2 casos)
src/ui/tokens.ts                                      (DIALOG_RADIUS)
src/ui/components/ConfirmDialog.tsx                   (novo)
src/ui/index.ts                                       (export)
src/features/settings/useHealthSource.ts              (novo)
src/features/settings/HealthSourceCard.tsx            (novo)
src/features/backup/RedoQuestionnaireCard.tsx         (diálogo)
app/settings.tsx                                      (card novo)
src/i18n/pt-BR.ts, src/i18n/en.ts                     (chaves)
docs/SCREENS.md, docs/PENDING.md, AGENTS.md           (docs)
```

### 10.5 Ordem de implementação

health → ui → app (`RedoQuestionnaireCard`, depois `HealthSourceCard` + `settings.tsx`) → i18n → docs. Sem engine e
sem data. Entre os passos de app e i18n o `typecheck` pode reclamar das chaves novas; o estado final tem de ficar verde
com `pnpm gates`.

### 10.6 Docs

- `docs/SCREENS.md`: linha 111 (`RedoQuestionnaire`), rota "diálogo em `settings` (`ConfirmDialog`)"; linha 109
  (`Settings`), o conteúdo diz "Apple Health (fonte dos dados)"; "Padrões de tela", "Diálogo de confirmação" ganha "No
  código é o `ConfirmDialog`."
- `AGENTS.md` § Saúde: a interface ganha `source` ("`simulated` no mock, `appleHealth` no HealthKit"). § Design system:
  `ConfirmDialog` (caixa centrada sobre véu, título, parágrafos, confirmar e cancelar; fecha no véu, no Esc e no escape
  do VoiceOver) junto do `Sheet`.
- `docs/PENDING.md` § Aberto: P25, no formato do arquivo.

### 10.7 i18n

pt-BR (dentro de `settings`, logo depois de `anchorTimes`, para seguir a ordem da tela):

```ts
health: {
  label: "Apple Health",
  sourceLabel: "Fonte dos dados",
  source: {
    simulated: "Simulado",
    appleHealth: "Apple Health",
  },
  sourceA11y: "Fonte dos dados de saúde: {{source}}",
  simulatedHint:
    "Nesta versão, os dados de saúde são simulados. O ponto de partida do plano e o sono da revisão semanal saem deles; a leitura do Apple Health de verdade vem numa versão futura.",
},
```

Dentro de `settings.redo`:

```ts
confirm: {
  title: "Refazer o questionário?",
  changes:
    "Muda: perfil e plano novos, num ciclo que começa no Dia 1. As quests atuais e os momentos delas saem do plano, e a sequência e a lista de hábitos formados recomeçam.",
  keeps: "Fica: o histórico de conclusões, o XP e o nível.",
  untilPlan: "Nada muda até você confirmar o plano novo.",
  confirm: "Refazer",
  cancel: "Cancelar",
},
```

en:

```ts
health: {
  label: "Apple Health",
  sourceLabel: "Data source",
  source: {
    simulated: "Simulated",
    appleHealth: "Apple Health",
  },
  sourceA11y: "Health data source: {{source}}",
  simulatedHint:
    "In this version, health data is simulated. Your plan's starting point and the sleep in the weekly review come from it; reading real Apple Health data comes in a later version.",
},
```

```ts
confirm: {
  title: "Retake the questionnaire?",
  changes:
    "What changes: a new profile and plan, in a cycle that starts on Day 1. Your current quests and their moments leave the plan, and your streak and formed-habit list start over.",
  keeps: "What stays: your completion history, XP and level.",
  untilPlan: "Nothing changes until you confirm the new plan.",
  confirm: "Retake",
  cancel: "Cancel",
},
```

A frase do `simulatedHint` foi conferida: o mock alimenta o ponto de partida (`src/features/onboarding/healthInput.ts:10`)
e o sono da revisão (`src/features/review/loadReviewInput.ts:48`), e mais nada. `settings.redo.explanation` não muda.
Usar a skill `/i18n-sync`.

### 10.8 Commits propostos

Ordem: health → ui → app → i18n → docs.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(health): tell where the health data comes from` | `src/health/{types,HealthProvider,MockHealthProvider}.ts`, `src/health/__tests__/MockHealthProvider.test.ts` |
| 2 | `feat(ui): centered confirmation dialog` | `src/ui/components/ConfirmDialog.tsx`, `src/ui/tokens.ts`, `src/ui/index.ts` |
| 3 | `feat(app): confirm before retaking the questionnaire` | `src/features/backup/RedoQuestionnaireCard.tsx` |
| 4 | `feat(app): show the health data source in settings` | `src/features/settings/{useHealthSource,HealthSourceCard}.ts(x)`, `app/settings.tsx` |
| 5 | `feat(i18n): settings health row and retake confirmation` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 6 | `docs(docs): confirmation dialog and health row in the screen inventory` | `docs/SCREENS.md`, `docs/PENDING.md` |
| 7 | `docs(claude): confirmation dialog and health source in the conventions` | `AGENTS.md` |
| 8 | `docs(features): settings-polish` | `docs/features/settings-polish/` |

### 10.9 Arquivos compartilhados com outras features

| Arquivo | Quem mais mexe | O que esta faz | Risco |
|---------|----------------|----------------|-------|
| `app/settings.tsx` | ninguém nesta rodada (a `onboarding-polish` não o edita, ver §10.8 dela); a `native-healthkit` (F9) depois | um import, um hook, um card | baixo |
| `src/features/backup/RedoQuestionnaireCard.tsx` | ninguém | diálogo | baixo |
| `src/features/backup/useRedoQuestionnaire.ts` | `onboarding-polish` (linha 47, `/welcome`) | **não toca** | nenhum |
| `src/features/reminders/useReminderSettings.ts` | `onboarding-polish` (D358, `askReminderPermission`) | **não toca** | nenhum |
| `src/ui/index.ts` | `celebrations`, `onboarding-polish`, `review-polish` | uma linha em ordem alfabética, entre `ChoiceList` e `CroppedImage` | baixo, aditivo |
| `src/ui/tokens.ts` | `celebrations`, `onboarding-polish`, `review-polish` (blocos no fim) | uma constante no meio, depois de `SHEET_MAX_HEIGHT_RATIO` | baixo |
| `src/i18n/pt-BR.ts`, `en.ts` | todas (`celebrate.*`, `welcome.*`, `notifPermission.*`, `healthRead.noData.*`, revisão) | só dentro de `settings.*` | baixo |
| `docs/SCREENS.md`, `AGENTS.md`, `docs/PENDING.md` | todas | linhas próprias | baixo |
| `src/health/types.ts`, `MockHealthProvider.ts` | `native-healthkit` (F9) depois | campo `source` | o `HealthKitProvider` vai precisar declarar `source = "appleHealth"`; o `typecheck` cobra |

---

## Pendências manuais

Estas pendências não são código. O `/test` marca os pontos abaixo como 🔒 e não reprova a entrega por eles.

- **P25 (nova). Ver o diálogo do refazer e o card do Apple Health no iPhone** 🔒. Quando: depois do merge desta
  feature (dá para fazer junto com a P18 da `onboarding-polish`). Por quê: o navegador não tem o VoiceOver, o "reduzir
  movimento" do iOS nem o `Modal` nativo fechando enquanto a pilha empurra a próxima tela. Como:
  1. `pnpm start`, ler o QR, abrir Ajustes pela engrenagem da Hoje.
  2. Ver o card "Apple Health" com "Simulado" e a frase dos dados simulados.
  3. Tocar em "Refazer o questionário": o diálogo sobe e aparece sobre o véu. "Cancelar" fecha, e o card continua igual.
  4. Abrir de novo e tocar em "Refazer": o diálogo some e abre a tela seguinte (boas-vindas ou primeira pergunta), sem
     o diálogo por cima. Voltar aos Ajustes e tocar em "Descartar respostas novas" para deixar tudo como estava.
  5. Com o VoiceOver: o diálogo é anunciado pelo título, o foco não sai dele, e o gesto de escape (dois dedos em Z)
     fecha sem mudar nada.
  6. Com "Reduzir movimento" ligado (Ajustes do iPhone → Acessibilidade → Movimento): o diálogo aparece parado, sem
     subir.

Nenhum backup é necessário: cancelar não grava nada, e o passo 4 é desfeito pelo "Descartar".

O `/develop` copia a P25 para `docs/PENDING.md` em "Aberto", no formato do arquivo; o `/review` confere.

## Pós-entrega

- Expo Go pega a mudança sozinho; sem build novo e sem dependência nova.
- Nenhuma migration, nenhum dado gravado de novo.
- Nenhuma permissão nova.
- Rollback: reverter os commits basta.

---

## Perguntas em aberto

Cada uma já tem uma resposta adotada e implementada no plano; mudar é barato.

| # | Pergunta | Opções | Adotada e por quê | Se mudar |
|---|----------|--------|-------------------|----------|
| Q145 | A spec pede que o diálogo diga que os hábitos formados ficam. Hoje o Perfil mostra só os do ciclo atual, então depois do refazer a lista fica vazia (os dados antigos continuam no banco e no backup). O que fazer? | (a) o diálogo diz que a lista recomeça; (b) o Perfil passa a juntar os hábitos formados de todos os ciclos, e o diálogo diz que ficam; (c) o diálogo não fala de hábitos formados | (a) (D405). O texto diz o que o app faz, e a mudança fica dentro do corte | (b): método novo no `ProgramRepository` para ler as quests graduadas de todos os programas e `useProfileOverview` usando ele; colide com a `insight-profile-polish`, que redesenha o Perfil. Depois, trocar `settings.redo.confirm.changes` e `keeps` |
| Q146 | A linha do Apple Health mostra a fonte ("Simulado") em vez de "Conectado/Não conectado". Fica assim até a F9? | (a) fonte dos dados; (b) status a partir do cenário do mock (`denied` → "Não conectado") | (a) (D406). Recomendação da spec; o HealthKit não informa leitura negada, e "Conectado" com dado simulado seria falso | (b) pediria um método de status no provider, que a F9 não consegue cumprir de verdade |
| Q147 | A tela sem dados do onboarding vai dizer "dá para conectar depois em Ajustes" (`onboarding-polish`, Q127), mas o card desta feature não tem ação de conectar até a F9. Aceita a diferença? | (a) aceita: o card diz que os dados são simulados e que a leitura real vem depois; (b) a `onboarding-polish` troca o texto para "quando o Apple Health chegar ao app" | (a). Mudar o texto de outra feature fica fora deste corte; a frase do card já explica por que não há o que conectar | (b): trocar `healthRead.noData.body` nos dois idiomas |
| Q148 | Raio do diálogo em 20, fora do `radius` | (a) token `DIALOG_RADIUS = 20`, do artboard; (b) `radius.lg` (16); (c) `radius.xl` (24) | (a) (D404), mesmo critério de `MEDAL_RADIUS` e `ICON_TILE_RADIUS` | O `/review` troca o token |
