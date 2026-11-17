# Plano: language-toggle-fix (seletor de idioma que funciona em todo o onboarding)

Spec de origem: [`specs/language-toggle-fix.md`](../../../../specs/language-toggle-fix.md) (F2, `approved`, esforço P,
`depends_on: []`, `contends_on: [app/(onboarding)/health.tsx]`). Entrega anterior que deixou as outras telas de fora:
`docs/features/onboarding-language-toggle/` (analyze, develop e test feitos; review ainda `in-progress` no `STATE.md`).

Plano feito numa rodada autônoma do `/cycle` (2026-11-17), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, o `PRODUCT-SPEC.md` e o padrão do repo e, na ambiguidade real, o menor raio de
impacto. A base é o código em disco, que já traz seis features empilhadas e não commitadas (`.context/cycle-night.md`),
entre elas a `health-no-simulated-data`, que reescreveu `app/(onboarding)/health.tsx`. As linhas citadas na spec foram
conferidas de novo; as deste plano valem para o disco de hoje.

Numeração própria com prefixo `LF-` (`LF-D1`, `LF-Q1`, `LF-T1`, `LF-P1`), para não colidir com os `LT-` da entrega
anterior nem com planos escritos em paralelo. Não há regra de motor, então não há R.

---

## Etapa 1. Análise

### 1. Contexto

No teste no iPhone o seletor de idioma do onboarding falhou: o selo mostrava um idioma, o texto da tela estava em
outro, e escolher o idioma do selo fechava a folha sem trocar nada. Além disso, o seletor só existe em duas telas
(`app/(onboarding)/welcome.tsx:34` e `app/(onboarding)/questions.tsx:103`); do Apple Health em diante a única troca
fica nos Ajustes.

Resumo em uma frase: o idioma passa a ter uma fonte só (o i18next), o seletor aparece no topo de todas as rotas do
onboarding, e restaurar um backup a partir do onboarding mantém o idioma escolhido no seletor.

#### 1.1 Causa provável do defeito

**Mecanismo.** O idioma vive em duas cópias que ninguém mantém juntas:

| Quem lê | De onde | Evidência |
|---------|---------|-----------|
| Selo do `LanguageToggle` (bandeira, sigla, opção marcada) | store Zustand `usePreferences.language` | `LanguageToggle.tsx:17-19`, `:32`, `:68`; `useLanguagePreference.ts:21` |
| Guarda do `selectLanguage` | store Zustand | `useLanguagePreference.ts:29` |
| Texto de todas as telas | `i18next.language`, via `useTranslation` | `src/i18n/index.ts:13-19` |

As duas só andam juntas porque três pontos escrevem nas duas em sequência: `useLanguagePreference.ts:36-37`,
`applyStoredLanguage.ts:13-14` (abertura do app e `afterDataReplaced.ts:15`). Qualquer coisa que mexa em uma sem a
outra produz exatamente o sintoma relatado.

**Gatilho encontrado: o Fast Refresh do Expo Go.** `src/i18n/index.ts:13-19` chama `i18next.init({ lng:
DEFAULT_LANGUAGE })` no carregamento do módulo. Quando o Metro aplica uma atualização a quente num módulo do i18n
(`pt-BR.ts`, `en.ts`, `errors.ts` ou o próprio `index.ts`), ele executa o `index.ts` de novo. O `i18next` importado é a
mesma instância global do pacote, que sobrevive à atualização, e o `init` repetido volta o texto para pt-BR e emite
`languageChanged("pt-BR")`. O `src/state/preferences.ts` não depende desses módulos, não é reexecutado e continua com
`"en"`. Resultado: texto em português, selo "EN", e tocar em English cai na guarda da linha `:29` (`"en" === "en"`),
que devolve `true` e fecha a folha sem trocar nada. O caminho inverso também existe: editar `src/state/preferences.ts`
recria o store em pt-BR e deixa o i18next em en.

**Reprodução (feita nesta análise, sem iPhone).**

1. Node puro, com o `i18next` 27.0.1 do projeto: `init({ lng: "pt-BR" })`, `changeLanguage("en")` (o store passaria a
   `"en"`), `init` de novo com as mesmas opções. Saída: `i18next.language === "pt-BR"`, `t("hi") === "Olá"`, eventos
   `["en", "pt-BR"]`, e a guarda `"en" === store` dá `true`.
2. Vitest, com o módulo real `@/i18n`: `changeLanguage("en")`, `vi.resetModules()`, novo `import("@/i18n")`. A
   instância é a mesma (`toBe`) e `language` volta a `"pt-BR"`. É a mesma coisa que o Fast Refresh faz. O arquivo de
   sonda foi apagado depois de rodar.
3. Na mesma sonda em Node, repetir o `init` com `lng: i18next.isInitialized ? i18next.language : "pt-BR"` mantém
   `"en"`, emite só `["en"]` e carrega o dicionário novo (`t("hi")` devolve o texto editado).

**Confiança.** Alta no mecanismo: as duas fontes estão no código e a dessincronia foi reproduzida com o pacote real.
Média em "foi isso que aconteceu no iPhone": só se confirma se houve uma atualização a quente durante o teste. Nesta
semana as rodadas noturnas editam `pt-BR.ts` e `en.ts` em quase toda feature, então um Expo Go aberto e ligado ao
`pnpm start` recebe o gatilho com frequência. Não achei outro caminho, em produção, que escreva só numa das cópias
(busca por `changeLanguage`, `usePreferences` e `applyStoredLanguage` em `app/` e `src/`).

**Hipóteses descartadas pela leitura.** (a) Restaurar ou apagar dados: `afterDataReplaced` passa por
`applyStoredLanguage`, que escreve nas duas. (b) `useTranslation` sem rerender: o `react-i18next` assina
`languageChanged` por padrão. (c) Hook que recarrega dados quando o idioma muda e perde o estado: nenhum hook do
onboarding tem idioma nas dependências (`useQuestionnaire.ts:95-110`, `useOnboardingInputs.ts:55-73`,
`usePlanDraft.ts:115-118`).

**O que fica sem prova.** O toque no `Pill` por cima da arte das boas-vindas no iOS (`CelebrationScreen.tsx:89`,
`zIndex: 1`) só foi medido no navegador (`docs/features/onboarding-language-toggle/test/report.md`). Fica no roteiro do
iPhone (LF-T13).

#### 1.2 Corte mínimo

| Corte mínimo da spec | Como este plano entrega |
|----------------------|-------------------------|
| O idioma tem uma fonte só: selo, texto e guarda olham o mesmo valor, e trocar sempre muda a tela inteira na hora | O store `usePreferences` sai; selo e guarda leem `i18n.language` (LF-D1). O `init` do i18n deixa de zerar o idioma quando o módulo roda de novo (LF-D2) |
| Seletor no topo de todas as telas do onboarding, das boas-vindas aos lembretes | `Screen` ganha o slot `accessory`, fixo no topo à direita (LF-D4). Entram `health`, `result`, `if-then`, `plan-review`, `contract` e `reminders` por ele, e `journey-summary` pelo `overlay` do `HeroScreen`. `welcome` e `questions` ficam como estão |
| Trocar o idioma no meio do questionário mantém respostas e pergunta atual | Já é assim pelo código (§5.2); a prova é um teste de dados (o rascunho não muda) mais a passada no navegador (LF-T4) e o iPhone |
| Teste unitário do hook cobre a troca e a dessincronia | A lógica sai do hook para `src/features/settings/languageChoice.ts`, testada com uma instância real do i18next e o adapter em memória (LF-D3). Mais um teste do `src/i18n/index.ts` reexecutado |
| Roteiro do iPhone (I1 a I4) roda no aparelho antes de fechar | 🔒, roteiro em §8.3 e pendência LF-P1 |

Decisão já tomada na spec ("Perguntas em aberto", 2026-11-16): **restaurar um backup no onboarding mantém o idioma
escolhido no seletor** (LF-D5).

#### 1.3 Fora do corte

- Seletor nas abas e nas demais telas fora do onboarding: os Ajustes continuam sendo o lugar (spec).
- Mais idiomas (spec).
- Estados de carregamento e erro do onboarding (`OnboardingLoading`, `OnboardingError`, `BootError`) sem seletor
  (LF-D7).
- Reproduzir no aparelho antes de decidir, como a spec pede: o agente não tem o iPhone. A decisão saiu da reprodução
  em teste (§1.1); a confirmação no aparelho é a LF-P1.
- Mudar o comportamento do import pelos Ajustes fora do onboarding: continua trazendo o idioma do arquivo
  (`docs/features/backup-settings/analyze/plan.md`, Q85 e T17).

**Camadas impactadas:** `data` (opção `keepLanguage` no `BackupRepository.replaceAll`), `ui` (slot `accessory` no
`Screen`), `app`/`features`/`state` (`languageChoice.ts`, `useLanguagePreference`, `applyStoredLanguage`, apagar
`src/state/preferences.ts`, `useImportBackup`, oito rotas), `i18n` (`src/i18n/index.ts`, sem chave nova), docs
(`AGENTS.md`, `docs/SCREENS.md`). Sem `engine`, sem `health`, sem migration, sem `assets`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova; `useLocalSearchParams` já é usado em
`app/quest/[questId]/index.tsx:70`.

**Dependências:** `onboarding-language-toggle` (o `LanguageToggle`, o `Pill.trailing`, o `CelebrationScreen.overlay`)
está no código. `health-no-simulated-data` já reescreveu `health.tsx` no working tree; esta feature só acrescenta uma
prop ao `IllustratedScreen` da linha 27.

**Regra de motor nova ou alterada?** Nenhuma.

#### 1.4 Fontes lidas

- Spec `specs/language-toggle-fix.md`; `docs/features/onboarding-language-toggle/` (spec, plan, STATE, test/report.md,
  test/criterios-aceite.md).
- `PRODUCT-SPEC.md` § Stack técnica, linha "Idiomas" (linha 47): pt-BR e en, troca por bandeira nos Ajustes.
- `docs/SCREENS.md` § 3 Onboarding (linhas 84-96) e o padrão "Folha".
- `docs/features/backup-settings/analyze/plan.md`: D209 (`afterDataReplaced`), D210 (apagar tudo mantém o idioma),
  Q85 e T17 (import traz o idioma do arquivo).
- `AGENTS.md` § Telas (Zustand para preferências, linha 140-141), § i18n (linhas 219-228), § Backup (linhas 130-131).
- Código: os arquivos citados nas tabelas abaixo.

Referências não lidas: nenhuma. Não há artboard novo: o seletor é o mesmo `LanguageToggle` das boas-vindas, e nenhum
artboard do onboarding em `docs/design/prototype/` desenha seletor (constatado na entrega anterior).

### 2. Dados (SQLite)

Nenhuma tabela, coluna ou migration. O idioma continua na linha `language` da tabela `settings`
(`SettingsRepository`, `SETTINGS_KEYS.language`).

Mudança de comportamento em `BackupRepository.replaceAll` (`src/data/repositories/BackupRepository.ts:76-97`): uma
opção `keepLanguage`. Com ela, a transação preserva a linha `language` que já está no aparelho (ou a ausência dela) e
ignora a linha `language` do arquivo. Sem ela, nada muda: o import pelos Ajustes continua trazendo o idioma do arquivo.

- Programa em andamento: não é afetado.
- Formato do export: não muda (`BACKUP_SETTINGS_KEYS` igual); `schemaVersion` não sobe.
- Mapeamento campo → origem: o idioma mostrado vem de `i18n.language`; o gravado vem de `settings.language`; na
  abertura, `applyStoredLanguage` leva o gravado (ou o do aparelho) para o i18next. Nada novo precisa de coluna.

### 3. Contrato (tipos)

Nada muda em `src/engine/types.ts`. Contratos na borda:

- `LanguagePreference` (`useLanguagePreference.ts:11-18`) fica igual. Quem consome (`LanguageToggle.tsx`,
  `app/settings.tsx:26`) não muda.
- `BackupRepository.replaceAll(document, now, options?: ReplaceAllOptions)`: parâmetro novo e opcional; as chamadas
  atuais (`useImportBackup.ts:66` e os testes) seguem valendo.
- `useImportBackup(options?: { keepLanguage?: boolean })`: parâmetro novo e opcional.
- `ScreenProps.accessory?: ReactNode`: prop nova e opcional; `IllustratedScreen` repassa por `...screen`.
- `usePreferences` deixa de existir. Usos hoje: `useLanguagePreference.ts:9,21,22,29` e `applyStoredLanguage.ts:6,14`.
  Nenhum teste o importa (`src/state/__tests__/` só tem `celebrations.test.ts`).

### 4. Motor

N/A.

### 5. Telas

#### 5.1 Rotas e onde o seletor entra

Rotas reais em `app/(onboarding)/` hoje: `welcome`, `questions`, `health`, `result`, `if-then`, `plan-review`,
`journey-summary`, `contract`, `reminders` (mais o `_layout`).

| Artboard (`SCREENS.md`) | Rota | Contêiner | Como o seletor entra |
|-------------------------|------|-----------|----------------------|
| `Welcome` | `welcome` | `CelebrationScreen` | Já tem (`overlay`, `welcome.tsx:34`). Sem mudança |
| `Question`, `QuestionScale` | `questions` | `IllustratedScreen` | Já tem, na linha do contador (`questions.tsx:103`). Sem mudança |
| `Health`, `HealthEmpty` | `health` (estados `unavailable`, `noData`, `ready`, `loading`) | `IllustratedScreen` | `accessory={<LanguageToggle />}` |
| `Result` | `result` | `IllustratedScreen` | `accessory` |
| `Plan`, `AnchorEdit` | `if-then` (a âncora é inline) | `IllustratedScreen` | `accessory` |
| `Plan` | `plan-review` | `IllustratedScreen` | `accessory` |
| `JourneySummary` | `journey-summary` | `HeroScreen` | `overlay`, empurrado para a direita |
| `Contract` | `contract` | `Screen` | `accessory` |
| `NotifPermission` | `reminders` | `Screen` (`centerContent`) | `accessory` |

A tela de saúde, depois da `health-no-simulated-data`, mostra até a F9 só o card "ainda não disponível"
(`health.tsx:36-43`). O seletor fica fora do card, no topo, então vale para os quatro estados sem mexer neles.

#### 5.2 Dados na tela e preservação do estado

- `useLanguagePreference` continua sendo o único hook de idioma e passa a ler `useTranslation().i18n`. O
  `useTranslation` rerenderiza quem o chama a cada `languageChanged`, então o selo acompanha o texto em qualquer
  troca, inclusive a que vem de fora do hook (abertura, import, Fast Refresh).
- Pergunta atual e respostas: `useQuestionnaire` guarda `answers` e `cursor` (ids de pergunta e de opção) num
  `useState` carregado uma vez (`useQuestionnaire.ts:95-110`, efeito sem idioma nas dependências). Trocar o idioma só
  rerenderiza; não remonta a tela nem relê o rascunho. Os textos saem de `t(...)` no render (`questions.tsx`).
- Telas seguintes: `useOnboardingInputs` (`:55-73`) e `usePlanDraft` (`:115-118`) não dependem do idioma; as edições do
  plano e o Dia 1 escolhido ficam em `useOnboardingSession`, que não é tocado. Datas são formatadas no render por
  `t(...)` com parâmetros de formato (`journey-summary.tsx:34`, `StartDatePicker.tsx:25`, `WeekOneDays.tsx:22`).
- `selectLanguage` grava só a linha `settings.language` e não toca no rascunho (`answers` com `is_draft = 1`). Isso vira
  teste de dados (caso 6 do `languageChoice.test.ts`, §7).

#### 5.3 Componentes e estados

- `LanguageToggle` (`src/features/onboarding/LanguageToggle.tsx`) fica como está; a correção é no hook.
- `Screen.accessory`: uma linha fixa acima do conteúdo, fora do `ScrollView`, alinhada à direita, com
  `paddingHorizontal: space[4]` e `paddingTop: space[2]`. Vem antes do conteúdo na árvore, então o VoiceOver lê o
  seletor antes do título, como nas boas-vindas. Como fica fora da rolagem, funciona igual em `reminders`
  (`centerContent`) e nunca some atrás do teclado.
- `HeroScreen.overlay` já existe (`HeroScreen.tsx:25`, linha absoluta com `space-between`). Para um filho só ficar à
  direita, `journey-summary.tsx` envolve o seletor numa `View` com `marginLeft: "auto"`.
- Toque repetido: o `savingRef` do hook já bloqueia a segunda gravação (`useLanguagePreference.ts:28`); a folha fica
  `dismissible={!isSaving}` (`LanguageToggle.tsx:45`). Sem mudança.
- Erro ao gravar: continua aparecendo como `errors.<code>` dentro da folha (`LanguageToggle.tsx:72-76`); o texto não
  troca, porque a gravação vem antes do `changeLanguage`.
- iPhone SE: a linha do `accessory` ocupa a altura do `Pill` (28 pt) mais `space[2]`. Medir no `/test` se o título da
  `contract` e da `reminders` continua visível sem rolar no SE.

#### 5.4 i18n e acessibilidade

Nenhuma chave nova. O seletor usa `questionnaire.language.*` e `settings.language.*`, que já existem nos dois idiomas
(`pt-BR.ts:568-576` e `:1038-1044`) e já são cobertos por `src/i18n/__tests__/onboardingTexts.test.ts`. O prefixo
`questionnaire.` fica estranho fora do questionário, mas renomear mexeria em dois dicionários e num teste sem mudar
nada visível (LF-Q3).

### 6. Saúde, notificações e privacidade

- Saúde: N/A. A tela de saúde só ganha a prop.
- Notificações: trocar o idioma continua pedindo `requestReminderSync()`, agora só quando o idioma de fato mudou. No
  primeiro uso não há programa e não há o que reagendar; no refazer, há (I4).
- Privacidade: nada sai do aparelho.

### 7. Testes (Vitest)

Telas e hooks não têm teste unitário na v1 (não há renderizador de React no projeto; `vitest.config.ts` roda em
`node`). Por isso a lógica do `selectLanguage` sai do hook para uma função sem React, que recebe a instância do i18next
e uma função de gravar.

| Nível | Arquivo | Casos |
|-------|---------|-------|
| features | `src/features/settings/__tests__/languageChoice.test.ts` (novo) | 1. o idioma atual é o do i18next (`"en"` → `en`; valor fora da lista, como `"cimode"`, → `pt-BR`); 2. trocar grava a linha `language` e muda o texto (`t` devolve en); 3. escolher o idioma que já está na tela devolve `"unchanged"` e não grava; 4. **dessincronia de hoje**: gravado `en`, instância em `en`, depois o `init` de novo com `pt-BR` (o que o Fast Refresh faz); o idioma atual passa a `pt-BR` e escolher `en` troca de fato (com a guarda antiga, que comparava com a cópia que ficou em `en`, a escolha não fazia nada); 5. falha ao gravar propaga o erro e o texto fica no idioma anterior; 6. trocar não mexe no rascunho do questionário (`AnswersRepository.saveDraft` antes, `getDraft` igual depois) |
| i18n | `src/i18n/__tests__/reinit.test.ts` (novo) | executar `src/i18n/index.ts` de novo (`vi.resetModules()` + `import`) mantém o idioma em uso e a mesma instância; o texto continua resolvendo nos dois idiomas |
| data | `src/data/__tests__/BackupRepository.test.ts` (no `describe("replaceAll")`) | 1. com `keepLanguage`, a linha `language` do aparelho (`pt-BR`) fica e a do arquivo (`en`) é ignorada; o resto do arquivo entra igual (`anchor_times` do arquivo); 2. com `keepLanguage` e sem idioma gravado no aparelho, nenhuma linha `language` é criada; 3. o caso atual "troca o conteúdo atual pelo do arquivo, rascunho incluído" continua provando que, sem a opção, o idioma do arquivo vale |

Instância do i18next nos testes de `features`: `i18next.createInstance()` com os dicionários reais, como em
`src/features/today/__tests__/questText.test.ts:15-26`. Banco: `createMemoryAdapter()` + `runMigrations`, como em
`src/data/__tests__/SettingsRepository.test.ts:11-15`.

Comando: `pnpm test`. Use a skill `/write-tests`.

### 8. O que o `/test` vai percorrer

Navegador (`pnpm web`, `agent-browser`), em 390 × 844 e 375 × 667, pt-BR e en. Só o `analista-qa` sobe o app.

#### 8.1 Como produzir cada estado

- Onboarding do zero: perfil de navegador limpo (sem OPFS) abre na `welcome`.
- Telas do fim do onboarding: responder o questionário até o fim; a `health` mostra o estado `unavailable` (o único até
  a F9); `result`, `if-then`, `plan-review`, `journey-summary` e `contract` em sequência; `reminders` só aparece com a
  permissão de notificação ainda não pedida (no navegador, conferir se a rota abre; se não abrir, navegar direto para
  `/reminders` e registrar).
- Dessincronia: não há como forçar o Fast Refresh no navegador sem editar arquivo do repo, e o working tree desta
  noite não tem cópia. Não editar. A prova da dessincronia é o teste unitário 4 e o LF-P1 no iPhone.
- Backup para o LF-T9: exportar um backup com o app em en (Ajustes → Exportar), apagar o banco do navegador, abrir o
  onboarding, escolher pt-BR no seletor, ir em "Restaurar um backup" na primeira pergunta e importar o arquivo.

#### 8.2 Fluxos

| Id | Fluxo | Esperado |
|----|-------|----------|
| LF-T1 | Seletor em cada rota: `welcome`, `questions`, `health`, `result`, `if-then`, `plan-review`, `journey-summary`, `contract`, `reminders` | Em todas, o `Pill` com bandeira e sigla no topo à direita, sem cobrir título nem botão, em 390 e 375 |
| LF-T2 | Na `plan-review`, abrir o seletor e escolher English | A folha fecha e a tela inteira fica em en na hora: título, quests, rodapé, selo "EN" |
| LF-T3 | Repetir LF-T2 em `health`, `result`, `if-then`, `journey-summary`, `contract` e `reminders`, nos dois sentidos | Mesma coisa; nenhuma chave crua; datas da `journey-summary` reformatadas no idioma novo |
| LF-T4 | Na pergunta 5, marcar uma resposta sem avançar, trocar o idioma | Mesma pergunta, resposta ainda marcada, contador igual. Voltar mostra as respostas anteriores marcadas |
| LF-T5 | Em toda tela, comparar selo e texto depois de cada troca | O selo nunca mostra idioma diferente do texto |
| LF-T6 | Abrir a folha e escolher o idioma já ativo | A folha fecha, nada muda, `settings` sem gravação nova |
| LF-T7 | Toque duplo rápido numa opção | Uma gravação só (um `INSERT`/`UPDATE` em `settings`) |
| LF-T8 | Trocar para en na `if-then`, depois editar uma âncora e voltar para pt-BR | A edição continua; o plano não volta ao sugerido |
| LF-T9 | Restaurar backup feito em en a partir do onboarding, com o seletor em pt-BR | Depois do import o app abre na Hoje em pt-BR; `settings.language` = `pt-BR`; recarregar a página mantém pt-BR |
| LF-T10 | Importar o mesmo backup pelos Ajustes, com o app em pt-BR e um programa existente | O app fica em en, como antes (T17 da `backup-settings`) |
| LF-T11 | Recarregar a página em en na `plan-review` | Volta em en, com o selo em "EN" |
| LF-T12 | Ajustes: o `LanguagePicker` marca o idioma do texto e troca normalmente | Igual a antes |

#### 8.3 Só no iPhone (🔒, roteiro manual)

| Id | Roteiro |
|----|---------|
| I1 | VoiceOver ligado, boas-vindas: o primeiro item lido é "Idioma: Português (Brasil)", com a dica. Repetir na `plan-review` e na `contract`, onde o seletor agora vem antes do título |
| I2 | A bandeira dentro do `Pill` aparece inteira nos dois idiomas |
| I3 | Abrir a folha e fechar com o gesto de escape do VoiceOver (dois dedos em Z): fecha sem trocar o idioma |
| I4 | Com programa e lembretes ligados, refazer o questionário, trocar o idioma na pergunta 1 e terminar: o próximo lembrete chega no idioma novo |
| LF-T13 | Boas-vindas no Expo Go: tocar no seletor por cima da arte abre a folha (o defeito "não funcionou nas telas") |
| LF-T14 | Sinal de pronto da spec: na tela do plano, trocar para English muda a tela inteira; fechar o Expo Go por completo e reabrir: continua em English |
| LF-T15 | Fast Refresh: com o app em English e o `pnpm start` rodando, salvar uma mudança qualquer em `src/i18n/en.ts` (e desfazer depois). A tela continua em English e o selo em "EN". Antes da correção, o texto voltava para português com o selo em "EN" |

### 9. Critérios de aceite (rascunho para o `/test`)

```markdown
# Critérios de Aceite (Checklist)

- [ ] **Uma fonte só para o idioma**
  O selo do seletor, a opção marcada na folha, a guarda que evita gravar o mesmo idioma e o texto das telas leem o
  mesmo valor, `i18n.language`. Não existe mais cópia do idioma num store. Depois de qualquer troca, inclusive a feita
  pelos Ajustes ou por um import, o selo mostra o idioma do texto.

- [ ] **A dessincronia de hoje deixa de acontecer**
  Com o texto voltando ao padrão enquanto a escolha gravada continua en (o que o Fast Refresh fazia), o selo passa a
  mostrar PT e escolher English troca a tela de fato. O módulo do i18n reexecutado mantém o idioma em uso. Os dois
  casos têm teste unitário.

- [ ] **Seletor no topo de todas as telas do onboarding**
  Boas-vindas, perguntas, Apple Health (estado "ainda não disponível"), perfil, plano (`if-then` e `plan-review`),
  resumo da jornada, contrato e lembretes mostram o seletor no topo à direita. Em 375 × 667 ele não cobre título,
  campo nem botão. Carregamento e erro não têm seletor.

- [ ] **Trocar muda a tela inteira na hora**
  Escolher outro idioma fecha a folha e troca títulos, corpo, rodapé, datas e rótulos de acessibilidade sem
  recarregar. Nenhuma chave crua aparece nos dois idiomas.

- [ ] **Trocar no meio do questionário mantém respostas e pergunta**
  A pergunta atual, a resposta marcada e ainda não confirmada e as respostas anteriores continuam iguais depois da
  troca. O rascunho gravado não muda (teste de dados). As edições do plano e o Dia 1 escolhido também continuam.

- [ ] **Escolher o idioma atual e toque duplo**
  Escolher o idioma que já está na tela fecha a folha sem gravar. Um toque duplo numa opção grava uma vez só. Um erro
  ao gravar aparece como `errors.<code>` dentro da folha e o texto fica no idioma anterior.

- [ ] **Restaurar backup no onboarding mantém o idioma do seletor**
  Com o seletor em pt-BR, restaurar pela primeira pergunta um backup feito em en deixa o app em pt-BR, também depois
  de recarregar. Sem idioma gravado antes, o app segue o idioma do aparelho. Importar pelos Ajustes fora do
  onboarding continua trazendo o idioma do arquivo.

- [ ] **A escolha sobrevive a fechar o app** 🔒
  No iPhone, trocar para English na tela do plano, fechar o Expo Go por completo e reabrir mostra o app em English.
  Faz parte do roteiro manual, junto com I1 a I4.
```

---

## Etapa 2. Blueprint técnico

### 10.0 Pré-condições

- `pwd` = `/Users/guilhermebittelbrunn/conductor/workspaces/habit-rpg/houston`, branch
  `guilhermebittelbrunn/cycle-command-v3`. Sem commit, sem `git add`, sem stash.
- Snapshot anterior: `after-journey-map`. Para ver só esta feature: `.context/feature-diff.sh after-journey-map --stat`.

### 10.1 Regras

N/A (sem motor).

### 10.2 Persistência

`src/data/repositories/BackupRepository.ts`:

```ts
export interface ReplaceAllOptions {
  /** Keeps the device's language row (or its absence) and skips the file's. */
  keepLanguage?: boolean;
}

async replaceAll(document: BackupDocument, now: Date, options: ReplaceAllOptions = {}): Promise<void> {
  if (document.schemaVersion !== (await getSchemaVersion(this.db))) throw invalidBackup("schemaVersion");
  const keptSettings = options.keepLanguage
    ? [SETTINGS_KEYS.lastBackupAt, SETTINGS_KEYS.language]
    : [SETTINGS_KEYS.lastBackupAt];
  try {
    await this.db.transaction(async (tx) => {
      await deleteProgramData(tx);
-     await tx.run("DELETE FROM settings WHERE key <> ?", [SETTINGS_KEYS.lastBackupAt]);
+     await tx.run(`DELETE FROM settings WHERE key NOT IN (${keptSettings.map(() => "?").join(", ")})`, keptSettings);
      for (const spec of BACKUP_TABLES) {
        const sql = insertSql(spec);
        for (const row of document.tables[spec.name]) {
+         if (options.keepLanguage && spec.name === "settings" && row.key === SETTINGS_KEYS.language) continue;
          await tx.run(sql, spec.columns.map((column) => row[column.name] ?? null));
        }
      }
      ...
```

Sem migration. Atualizar o JSDoc do `replaceAll` (a opção).

### 10.3 Árvore de arquivos

```
src/data/repositories/BackupRepository.ts          (opção keepLanguage)
src/data/__tests__/BackupRepository.test.ts         (+2 casos)
src/ui/components/Screen.tsx                        (prop accessory)
src/features/settings/languageChoice.ts             (novo: currentLanguage, applyLanguageChoice)
src/features/settings/__tests__/languageChoice.test.ts (novo)
src/features/settings/useLanguagePreference.ts      (lê o i18next; usa languageChoice)
src/features/app/applyStoredLanguage.ts             (sem o store)
src/state/preferences.ts                            (apagado)
src/features/backup/useImportBackup.ts              (opção keepLanguage)
app/settings.tsx                                    (lê o parâmetro from)
app/(onboarding)/questions.tsx                      (openRestore passa from=onboarding)
app/(onboarding)/health.tsx                         (accessory)
app/(onboarding)/result.tsx                         (accessory)
app/(onboarding)/if-then.tsx                        (accessory)
app/(onboarding)/plan-review.tsx                    (accessory)
app/(onboarding)/journey-summary.tsx                (overlay)
app/(onboarding)/contract.tsx                       (accessory)
app/(onboarding)/reminders.tsx                      (accessory)
src/i18n/index.ts                                   (init mantém o idioma em uso)
src/i18n/__tests__/reinit.test.ts                   (novo)
AGENTS.md                                           (§ Telas e § i18n)
docs/SCREENS.md                                     (linhas do onboarding)
```

### 10.4 `ui`

`src/ui/components/Screen.tsx`:

```ts
export interface ScreenProps {
  ...
+ /** Pinned at the top right, above the content and outside the scroll; read first by assistive tech. */
+ accessory?: ReactNode;
}

  return (
    <SafeAreaView ...>
      {backdrop ? ... : null}
+     {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
      {avoidKeyboard ? (<KeyboardAvoidingView ...>{body}</KeyboardAvoidingView>) : body}
    </SafeAreaView>
  );

const styles = StyleSheet.create({
  ...
+ accessory: { flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: space[4], paddingTop: space[2] },
});
```

Só tokens (`space`). `IllustratedScreen` repassa a prop sem mudança (`IllustratedScreen.tsx:9-10`).

### 10.5 `app`/`features`/`state`

`src/features/settings/languageChoice.ts` (novo):

```ts
import type { i18n as I18n } from "i18next";
import { DEFAULT_LANGUAGE, isSupportedLanguage, type Language } from "@/i18n/languages";

export type LanguageChoiceOutcome = "unchanged" | "changed";

/** The language the texts are in; the badge and the "already chosen" check read only this. */
export function currentLanguage(i18n: Pick<I18n, "language">): Language {
  return isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;
}

/** Saves first, so a failed save leaves the texts as they were. */
export async function applyLanguageChoice(
  next: Language,
  i18n: Pick<I18n, "language" | "changeLanguage">,
  save: (language: Language) => Promise<void>,
): Promise<LanguageChoiceOutcome> {
  if (next === currentLanguage(i18n)) return "unchanged";
  await save(next);
  await i18n.changeLanguage(next);
  return "changed";
}
```

`src/features/settings/useLanguagePreference.ts`:

```diff
-import i18n from "@/i18n";
-import { usePreferences } from "@/state/preferences";
+import { useTranslation } from "react-i18next";
+import { applyLanguageChoice, currentLanguage } from "./languageChoice";

 export function useLanguagePreference(): LanguagePreference {
-  const language = usePreferences((state) => state.language);
-  const setLanguage = usePreferences((state) => state.setLanguage);
+  const { i18n } = useTranslation();
+  const language = currentLanguage(i18n);
   ...
   async function selectLanguage(next: Language): Promise<boolean> {
     if (savingRef.current) return false;
-    if (next === usePreferences.getState().language) return true;
+    if (next === currentLanguage(i18n)) return true;
     savingRef.current = true;
     setIsSaving(true);
     setErrorCode(null);
     try {
-      const db = await openDatabase();
-      await new SettingsRepository(db).set(SETTINGS_KEYS.language, next, new Date());
-      await i18n.changeLanguage(next);
-      setLanguage(next);
-      void requestReminderSync();
+      const outcome = await applyLanguageChoice(next, i18n, async (language) =>
+        new SettingsRepository(await openDatabase()).set(SETTINGS_KEYS.language, language, new Date()),
+      );
+      if (outcome === "changed") void requestReminderSync();
       return true;
     } ...
```

A checagem antecipada no hook evita piscar o `isSaving` quando a pessoa escolhe o idioma atual; a função repete a
guarda para ser testável sozinha. `i18n.language` é lido na hora da chamada, não do render.

`src/features/app/applyStoredLanguage.ts`:

```diff
-import { usePreferences } from "@/state/preferences";
 ...
   if (language !== i18n.language) await i18n.changeLanguage(language);
-  usePreferences.getState().setLanguage(language);
   return language;
```

Atualizar o JSDoc: "applied to the texts" (sem "and to the preferences").

`src/state/preferences.ts`: apagar.

`src/features/backup/useImportBackup.ts`:

```diff
+export interface ImportBackupOptions {
+  /** Restoring from the onboarding keeps the language picked there instead of the file's. */
+  keepLanguage?: boolean;
+}
-export function useImportBackup(): ImportBackup {
+export function useImportBackup({ keepLanguage = false }: ImportBackupOptions = {}): ImportBackup {
   ...
-      await new BackupRepository(await openDatabase()).replaceAll(preview.document, new Date());
+      await new BackupRepository(await openDatabase()).replaceAll(preview.document, new Date(), { keepLanguage });
```

`afterDataReplaced` não muda: com a linha preservada, `applyStoredLanguage` lê o mesmo idioma que está na tela e não
troca nada.

`app/(onboarding)/questions.tsx:45` e `app/settings.tsx:30`:

```diff
-    router.push("/settings");
+    router.push({ pathname: "/settings", params: { from: "onboarding" } });

+  const { from } = useLocalSearchParams<{ from?: string }>();
-  const importer = useImportBackup();
+  const importer = useImportBackup({ keepLanguage: from === "onboarding" });
```

Rotas do onboarding, uma linha cada (mais o `import { LanguageToggle } from "@/features/onboarding/LanguageToggle"`):

```diff
 // health.tsx:27, result.tsx:35, if-then.tsx:37, plan-review.tsx:44
-<IllustratedScreen scene={...} scroll title={...} footer={footer}>
+<IllustratedScreen scene={...} scroll title={...} accessory={<LanguageToggle />} footer={footer}>

 // contract.tsx:60, reminders.tsx:43
-<Screen scroll footer={footer}>
+<Screen scroll accessory={<LanguageToggle />} footer={footer}>

 // journey-summary.tsx:66
 <HeroScreen
   hero={...}
+  overlay={<View style={styles.toggle}><LanguageToggle /></View>}
   footer={footer}
 >
+  toggle: { marginLeft: "auto" },
```

Em `health.tsx` a única mudança é a prop; o resto do arquivo é da `health-no-simulated-data` e não deve ser tocado.

### 10.6 `i18n`

`src/i18n/index.ts:12-19`:

```diff
-// Synchronous init on import, so the bootstrap error screen is already translated.
+// Synchronous init on import, so the bootstrap error screen is already translated. Fast Refresh runs this module
+// again on the same i18next instance; keeping its language stops the texts from jumping back to the default.
 i18next.use(initReactI18next).init({
   resources,
-  lng: DEFAULT_LANGUAGE,
+  lng: i18next.isInitialized ? i18next.language : DEFAULT_LANGUAGE,
```

O comentário se encaixa na exceção 2 de `.claude/rules/code-comments.md` (comportamento de ferramenta que não se vê
no código). Sem chave nova; `parity.test.ts` não muda.

### 10.7 Docs

- `AGENTS.md` § Telas (linhas 140-141): "Zustand só para estado de sessão (fila de celebrações, revisão, onboarding).
  O idioma atual é o do i18next (`i18n.language`); não há cópia dele em store."
- `AGENTS.md` § i18n (linhas 225-226): "Troca de idioma por bandeira nos Ajustes e no topo de todas as telas do
  onboarding (`LanguageToggle`, em `src/features/onboarding`, pelo slot `accessory` do `Screen`); as duas gravam pelo
  `useLanguagePreference`."
- `AGENTS.md` § Backup (linhas 130-131): acrescentar "Restaurar a partir do onboarding mantém o idioma do seletor."
- `docs/SCREENS.md` § 3: nas linhas `Health`, `HealthEmpty`, `Result`, `Plan`, `JourneySummary`, `AnchorEdit`,
  `Contract`, `NotifPermission`, acrescentar "seletor de idioma no topo, à direita" e `language-toggle-fix` na coluna
  Spec. O `AGENTS.md` e o `SCREENS.md` já têm mudanças de outras features no working tree: mexer só nessas linhas.

### 10.8 Ordem de implementação e commits

Implementação: data → ui → app → i18n → docs. Plano de commits (lista de arquivos por commit; a execução no fim da
noite separa por snapshot):

1. `feat(data): keep the device language when restoring a backup on request`: `BackupRepository.ts`,
   `BackupRepository.test.ts`.
2. `feat(ui): top accessory slot on Screen`: `Screen.tsx`.
3. `fix(app): read the current language only from i18next`: `languageChoice.ts`, `languageChoice.test.ts`,
   `useLanguagePreference.ts`, `applyStoredLanguage.ts`, `src/state/preferences.ts` (apagado).
4. `feat(app): language toggle on every onboarding screen`: as sete rotas.
5. `feat(app): restoring from the onboarding keeps the chosen language`: `useImportBackup.ts`, `questions.tsx`,
   `settings.tsx`.
6. `fix(i18n): keep the current language when the i18n module runs again`: `src/i18n/index.ts`, `reinit.test.ts`.
7. `docs(claude): single language source and toggle across the onboarding`: `AGENTS.md`.
8. `docs(docs): language toggle in the onboarding screens`: `docs/SCREENS.md`.
9. `docs(features): language-toggle-fix`.

`questions.tsx` só muda a linha do `openRestore`; `health.tsx` só a prop. Os dois arquivos também têm mudanças de
features anteriores, separadas pelo snapshot.

### 10.9 Pós-entrega

- **LF-P1**, para o `docs/PENDING.md`: rodar no iPhone o roteiro I1 a I4 e LF-T13 a LF-T15 (§8.3). Quando: depois do
  `/test`, com o Expo Go ligado ao `pnpm start`. A spec só fecha com isso. Não pede reinstalar, permissão nova nem
  backup.
- Nenhuma migration, nenhuma dependência nova; o Expo Go pega a mudança sozinho. Rollback: reverter os commits; nenhum
  dado fica órfão (a linha `language` já existia).

---

## Decisões

| Id | Decisão | Alternativa | Por quê |
|----|---------|-------------|---------|
| LF-D1 | A fonte única é o i18next: selo, opção marcada e guarda leem `i18n.language`; o store `usePreferences` é apagado | Manter o store e fazê-lo seguir o evento `languageChanged` | O texto já vem do i18next, então derivar dele elimina a segunda cópia. Um ouvinte de `languageChanged` manteria duas cópias e, com o Fast Refresh recriando o store, deixaria ouvintes duplicados e um store novo começando em pt-BR. Ninguém mais lê o store (só `useLanguagePreference` e `applyStoredLanguage`) |
| LF-D2 | `src/i18n/index.ts` passa `lng: i18next.isInitialized ? i18next.language : DEFAULT_LANGUAGE` | Pular o `init` quando já inicializado | Mantém o idioma e ainda carrega o dicionário editado (medido na sonda). Pular o `init` congelaria as traduções até recarregar o app |
| LF-D3 | A lógica do `selectLanguage` vai para `languageChoice.ts` (função sem React), testada com instância real do i18next e o adapter em memória | Introduzir um renderizador de hooks no Vitest | Hooks não têm teste unitário na v1 e o projeto não tem renderizador; dependência nova de teste fica fora de uma spec P |
| LF-D4 | Slot `accessory` no `Screen`, fixo no topo, fora da rolagem | Seletor dentro do conteúdo, na linha do título | Um slot só atende as seis telas com `Screen`/`IllustratedScreen`, inclusive `reminders` com `centerContent`, onde o seletor dentro do conteúdo ficaria no meio da tela. Fixo, fica sempre ao alcance. `welcome`, `questions` e `journey-summary` reaproveitam o que já existe |
| LF-D5 | Restaurar pela primeira pergunta passa `from=onboarding` aos Ajustes, e o import grava com `keepLanguage` | Manter o idioma em todo import; decidir pela ausência de programa | A spec decide só para o onboarding, e o import pelos Ajustes tem decisão anterior (Q85, T17) de trazer o idioma do arquivo. A ausência de programa não cobre o refazer, que também passa pela primeira pergunta. Fazer no repositório deixa a regra dentro da transação e testável com o adapter em memória |
| LF-D6 | Nenhuma chave nova; reusar `questionnaire.language.*` fora do questionário | Mover para `onboarding.language.*` | Sem mudança visível; o rename tocaria dois dicionários e um teste |
| LF-D7 | Carregamento e erro sem seletor | Seletor também nesses estados | São estados de passagem; o erro já tem "Tentar de novo". Menor raio |
| LF-D8 | Escolher o idioma que está na tela não grava | Gravar sempre | Mantém o LT-T4 da entrega anterior (nada gravado ao escolher o ativo). Com a guarda lendo o i18next, ela não engole mais uma troca real |

## Perguntas em aberto

Cada uma tem a recomendação adotada nesta rodada.

| Id | Pergunta | Recomendação (adotada) |
|----|----------|------------------------|
| LF-Q1 | Seletor fixo no topo ou rolando com o conteúdo nas telas com `Screen`? Nas perguntas ele rola, na linha do contador | Fixo (LF-D4). Se ficar apertado no SE, o `/test` mede e o ajuste é só de estilo |
| LF-Q2 | "No onboarding" inclui o refazer do questionário? O botão "Restaurar um backup" aparece na primeira pergunta nos dois casos | Sim: o parâmetro vem da tela de perguntas, então vale para os dois. No refazer a pessoa também acabou de escolher o idioma no seletor |
| LF-Q3 | Renomear `questionnaire.language.*` para `onboarding.language.*`, já que o seletor saiu do questionário? | Não agora (LF-D6) |
| LF-Q4 | Depois de um Fast Refresh antigo, o banco pode ter `en` com a tela em pt-BR. Sem o store, o selo mostra PT e escolher PT não grava; a próxima abertura volta em en | Aceitar: só acontece em desenvolvimento, e com a LF-D2 o gatilho some. Se acontecer, escolher o outro idioma e voltar grava o certo |
| LF-Q5 | O roteiro do iPhone (LF-P1) fecha a spec, mas o `/cycle` não tem o aparelho. A spec fica `in-progress` até lá? | Sim. O `/test` marca 🔒, e o `/spec --sync` não move a spec para `done` sem o LF-P1 marcado |
