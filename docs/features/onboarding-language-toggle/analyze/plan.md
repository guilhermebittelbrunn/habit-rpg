# Plano: onboarding-language-toggle (trocar o idioma durante o questionário)

Spec de origem: [`specs/onboarding-language-toggle.md`](../../../../specs/onboarding-language-toggle.md) (F2,
`depends_on: [onboarding-polish]`). A dependência terminou o `/test` (`docs/features/onboarding-polish/STATE.md`) e a
`/welcome`, o `CelebrationScreen` e a trava `REPEAT_PRESS_GUARD_MS` que este plano usa estão no código.

Plano feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, a spec, a decisão já tomada pelo orquestrador, o `PRODUCT-SPEC.md`, o `docs/SCREENS.md` e
o padrão do repo e, na ambiguidade real, o menor raio de impacto.

Decisão de entrada, vinda do pedido do usuário e do orquestrador: o seletor fica no canto superior direito, mostra
bandeira e sigla (no espírito do "🇺🇸 English ⌄" do app de referência, sem copiar texto nem ícone), troca entre
pt-BR e en a qualquer momento e grava na mesma preferência dos Ajustes (`useLanguagePreference`).

Numeração: outros planos estão sendo escritos em paralelo e os números globais (D415, Q148, P25 no disco) já
colidiram antes (ver `docs/features/settings-polish/analyze/plan.md`, cabeçalho). Este plano usa identificadores
próprios com prefixo `LT-` (`LT-D1`, `LT-Q1`, `LT-T1`). Não há regra de motor, então não há R nova.

---

## Etapa 1. Análise

### 1. Contexto

Hoje o app abre no idioma do iPhone (`src/features/app/useAppBootstrap.ts:22-25`, `applyStoredLanguage.ts:9-15`).
A única troca fica nos Ajustes (`app/settings.tsx:47-61`), e do questionário só se chega lá pelo botão "Já usou o
app? Restaurar um backup", que aparece apenas na primeira pergunta (`app/(onboarding)/questions.tsx:69-76`). Da
segunda pergunta em diante não há caminho.

Resumo em uma frase: as boas-vindas e todas as perguntas ganham, no topo à direita, um botão com bandeira, sigla e
seta; o toque abre uma folha com pt-BR e en, e a escolha muda o texto na hora, sem perder resposta nem posição, e
vale para o app inteiro.

| Corte mínimo da spec | Como este plano entrega |
|----------------------|-------------------------|
| Boas-vindas e todas as perguntas mostram no topo a bandeira e a sigla do idioma atual | Componente `LanguageToggle` (feature `onboarding`) feito com o `Pill` existente: bandeira à esquerda, sigla `PT`/`EN`, seta para baixo à direita. Na pergunta, fica na linha do contador "3 de 18", à direita (LT-D1). Nas boas-vindas, no canto superior direito, por cima do céu (LT-D2) |
| Um toque abre a escolha entre pt-BR e en; escolher muda o texto na hora, sem voltar à primeira pergunta e sem perder respostas | Folha (`Sheet`, padrão "Folha" do `docs/SCREENS.md`) com duas `OptionRow`, a atual marcada. Escolher chama `useLanguagePreference().selectLanguage`, que aplica no i18n e o React rerenderiza a tela. O rascunho guarda ids (`src/engine/questionnaire/options.ts`), e a pergunta atual e as respostas vivem em `useQuestionnaire`/`useOnboardingSession`, que não dependem do idioma (LT-D3) |
| A escolha vale para o resto do app, igual à dos Ajustes | É o mesmo hook dos Ajustes: grava `settings.language` (`useLanguagePreference.ts:31-33`), atualiza `usePreferences` e pede `requestReminderSync()`. Ao reabrir, `applyStoredLanguage` lê o mesmo valor |

#### Fora do corte

- Seletor nas telas depois das perguntas: Apple Health, perfil, plano, lembretes (spec, "Fora do corte").
- Terceiro idioma (spec).
- O cabeçalho do artboard `Question` (botão voltar redondo no topo, barra com "2/18"). Hoje o voltar fica no rodapé
  (`questions.tsx:50-59`) e o contador fica acima da barra (`questions.tsx:87-95`); este plano não muda isso. A spec
  diz "O cabeçalho da pergunta já tem progresso e voltar", mas o voltar está no rodapé; o risco de largura é menor do
  que a spec supunha.
- Mudar o botão "Restaurar um backup": fica como está (spec, "Perguntas em aberto", recomendação adotada).

**Camadas impactadas:** `ui` (`Pill` ganha `trailing`, ícone `ChevronDownIcon`, `CelebrationScreen` ganha
`overlay`), `app`/`features` (`LanguageToggle`, ajuste de retorno em `useLanguagePreference`, `welcome.tsx`,
`questions.tsx`), `i18n` (chaves em `questionnaire.language.*`), docs (`AGENTS.md`, `docs/SCREENS.md`). Sem `engine`,
sem `data`, sem `health`, sem migration, sem `assets`.

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `Modal`, `Pressable` e `react-native-svg` já estão em uso
(`Sheet.tsx:90`, `ChevronIcons.tsx:2`).

**Dependências:** `onboarding-polish` entregue (boas-vindas em `CelebrationScreen`, `welcome.tsx:50-70`). A
`questionnaire-v2` (proposta) vai mexer nas opções da mesma tela; o seletor fica na linha do contador, que ela não
cita, então as duas não devem colidir. Se ela trocar o cabeçalho pelo do artboard, o `LanguageToggle` vai junto para
a nova linha.

**Regra de motor nova ou alterada?** Nenhuma.

#### Fontes lidas

- Spec `specs/onboarding-language-toggle.md`.
- `PRODUCT-SPEC.md` § Stack técnica, linha "Idiomas" (linha 47): "Troca por bandeira nas configurações".
- `specs/research/life-reset-onboarding.md` § Abertura: seletor no canto superior direito das primeiras perguntas,
  ao lado do progresso e do voltar.
- `docs/SCREENS.md`: linhas `Welcome` e `Question` do inventário, padrão "Folha" (§ Padrões de tela).
- Artboards `docs/design/prototype/Question.dc.html` e `Welcome.dc.html`: nenhum dos dois desenha o seletor. Pela
  ordem de autoridade do `docs/design/README.md`, o que a spec pede e o protótipo não desenha segue os padrões de tela
  (aqui, "Folha" e o `Pill` já usado no topo do detalhe da quest, `app/quest/[questId]/index.tsx:187-191`).
- `AGENTS.md` § Telas, § Design system, § i18n, § Lembretes.

Referências não lidas: nenhuma. O print do app de referência não está no repo; a descrição em
`specs/research/life-reset-onboarding.md:20-23` basta para "onde fica", e o visual vem dos tokens.

### 2. Dados (SQLite)

N/A. A chave `SETTINGS_KEYS.language` já existe e é gravada por `SettingsRepository.set`
(`useLanguagePreference.ts:31-32`). Funciona sem programa: a tabela `settings` existe desde a fundação e o hook não lê
programa nem rascunho. O formato do backup não muda. Programa em andamento (caso do refazer): nada é gravado além do
idioma.

### 3. Contrato (tipos do motor)

N/A no motor. Única mudança de assinatura fora dele:

```ts
// src/features/settings/useLanguagePreference.ts
export interface LanguagePreference {
  // ...
  /** Resolves true when `language` is the current language afterwards; false on an error or a save in flight. */
  selectLanguage(language: Language): Promise<boolean>;
}
```

Quem usa: `app/settings.tsx:54` passa `selectLanguage` para `LanguagePicker.onSelect: (language) => void`. Uma
função que devolve `Promise<boolean>` cabe num callback que devolve `void`, então os Ajustes não mudam (LT-D4).

### 4. Motor

N/A. Nenhuma regra, constante ou `EngineError` nova.

### 5. Telas

#### 5.1 Rotas

Sem rota nova. Mudam `app/(onboarding)/welcome.tsx` e `app/(onboarding)/questions.tsx`, só em composição.

#### 5.2 Dados na tela

- Hook: `useLanguagePreference` (existente, `src/features/settings/useLanguagePreference.ts:19`). Já trava toque
  repetido com `savingRef` (`:27`) e ignora o idioma atual (`:27`).
- Estado da folha (aberta/fechada) é local do `LanguageToggle` (`useState`). Nada novo em Zustand.
- Reagendar lembretes: `requestReminderSync()` (`useLanguagePreference.ts:35`). No primeiro uso não há programa e o
  sync devolve `no_program` depois de `replaceAll([])` (`src/features/reminders/syncReminders.ts:32-35`); sem
  permissão, devolve `not_allowed` antes de abrir o banco (`:29-30`). No refazer, há programa e os lembretes são
  reagendados no idioma novo. O sync nunca lança (`syncReminders.ts:72`), então a troca não quebra nos dois casos que
  a spec lista como risco.

#### 5.3 Componentes e estados

| Parte da tela | Componente | Existe? |
|---------------|------------|---------|
| Botão do seletor (bandeira + sigla + seta) | `Pill` com `onPress`, `icon` = bandeira, `trailing` = `ChevronDownIcon` | `Pill` existe (`src/ui/components/Pill.tsx`); falta a prop `trailing` e o ícone de seta para baixo |
| Folha com as duas opções | `Sheet` + `OptionRow` (como `EnergySheet.tsx:28-73`) + `Button variant="ghost"` para cancelar | Existem |
| Posição nas boas-vindas | `CelebrationScreen` com `overlay` | Falta a prop `overlay` |
| Posição na pergunta | linha `View` com o contador à esquerda e o seletor à direita, acima da `ProgressBar` | Composição na rota |

Estados do `LanguageToggle`:

- fechado: o `Pill` mostra o idioma de `usePreferences` (sempre definido depois do boot).
- folha aberta: opção atual marcada (`aria-checked`), cancelar em texto.
- gravando: opções desabilitadas, folha não fecha no véu nem no Esc (`dismissible={!isSaving}`, como
  `EnergySheet.tsx:32`).
- erro: `errors.<code>` em vermelho dentro da folha, que continua aberta (mesmo bloco de `app/settings.tsx:56-60`).
- sucesso: a folha fecha quando `selectLanguage` resolve `true`. Escolher o idioma atual fecha sem gravar.

Toque repetido: o `savingRef` do hook descarta o segundo toque numa opção. O `Sheet` ignora toques até terminar de
subir (`Sheet.tsx:132-133`). Nas boas-vindas, o seletor fica no topo e o "Começar" embaixo; o toque duplo no
"Começar" já tem trava (`welcome.tsx:25-29`). Na pergunta 1, o seletor fica no topo, longe do "Restaurar um backup"
que já tem trava (`questions.tsx:32-36`).

Telas pequenas: na pergunta, a linha tem 343 pt úteis no iPhone SE (375 − 2 × 16). O contador mais longo é
"18 de 18"/"18 of 18" em mono 11 pt (cerca de 70 pt) e o `Pill` com "🇧🇷 PT ⌄" fica perto de 80 pt; sobra espaço.
Nas boas-vindas, o seletor fica por cima do céu, no canto direito, e rola junto com o conteúdo para nunca cobrir o
título no SE (LT-D2). A medida real fica para o `/test`.

Direção visual: a skill `brainstorming` foi considerada e não usada. A peça é pequena e os componentes existentes
(`Pill`, `Sheet`, `OptionRow`) já definem o visual. O `Pill` do seletor segue o do detalhe da quest: superfície
`colors.surface`, borda `colors.border`, rótulo em mono.

#### 5.4 i18n e acessibilidade

- `Pill`: `accessibilityRole="button"` (já no `Pill.tsx:51`), `accessibilityLabel` "Idioma: Português (Brasil)" /
  "Language: English", `accessibilityHint` "Abre a escolha de idioma" / "Opens the language choice". Área de toque de
  44 pt pelo `hitSlop` do `Pill` (`Pill.tsx:16`). A bandeira e a seta ficam fora do leitor de tela.
- Folha: `accessibilityLabel` próprio, título reaproveitando `settings.language.label`, opções com
  `settings.language.a11ySelect` (já existe).
- Chaves novas em `questionnaire.language.*` (a spec proíbe `onboarding.*`, que o `engineKeys.test.ts:44-47` reserva
  para ids de pergunta).

### 6. Saúde, notificações e privacidade

Saúde: N/A. Notificações: a troca chama `requestReminderSync()` como já faz nos Ajustes (ver 5.2). Nada sai do
aparelho.

### 7. Testes (Vitest)

- Motor: N/A.
- Dados: N/A (sem repositório novo; `SettingsRepository` já tem teste).
- i18n: paridade (automática) e um caso novo em `src/i18n/__tests__/onboardingTexts.test.ts`: o rótulo do seletor lê
  o nome do idioma nos dois idiomas, e as siglas são `PT`/`EN` nos dois dicionários (LT-T-unit-1).
- `LanguageToggle`, `welcome.tsx` e `questions.tsx` são tela: sem teste unitário na v1, viram passada do `/test`.
- O retorno booleano de `selectLanguage` depende de i18n, banco e React; não há teste de hook no repo
  (`src/features/settings/` não tem `__tests__`). Verificação pelo fluxo do `/test` (LT-T6, LT-T10).

### 8. O que o `/test` vai percorrer

Ambiente: `pnpm web` (porta 8081), viewports 390 × 844 e 375 × 667 (iPhone SE), pt-BR e en.

Como produzir os estados:

- Primeiro uso: perfil de navegador limpo (sem dados do site), o que leva a `/welcome`. Para começar em en, trocar
  pelo seletor nas boas-vindas; para começar em pt-BR, o mesmo ao contrário.
- Pergunta 5 com resposta marcada: responder as quatro primeiras com qualquer opção.
- Pergunta de escala (S7) e múltipla ordenada (A2): seguir o questionário até elas (escolher áreas que levem à S7).
- Refazer com programa: terminar o onboarding uma vez e usar Ajustes → Refazer o questionário. Com
  `EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO=granted`, o sync de lembretes roda de verdade no refazer.

Fluxos:

| id | Fluxo | Esperado |
|----|-------|----------|
| LT-T1 | Abrir `/welcome` | `Pill` no canto superior direito com a bandeira e a sigla do idioma atual e a seta; não cobre o título nem o personagem a ponto de esconder o rosto, em 390 e 375 |
| LT-T2 | Tocar no seletor nas boas-vindas, escolher o outro idioma | Folha sobe com as duas opções, a atual marcada; ao escolher, a folha fecha e eyebrow, título, corpo, botão e legenda mudam de idioma; o `Pill` mostra a bandeira e a sigla novas |
| LT-T3 | Abrir a folha e sair por "Cancelar", pelo véu e pelo Esc | Nada muda, a folha fecha |
| LT-T4 | Escolher o idioma que já está ativo | Folha fecha, nada é gravado, texto igual |
| LT-T5 | Na pergunta 5, com resposta marcada, trocar o idioma | Mesma pergunta, contador "5 de N" igual, resposta ainda marcada, "Continuar" no mesmo estado; título, opções, dica, contador e botões no idioma novo |
| LT-T6 | Depois do LT-T5, voltar à pergunta 4 e avançar | Respostas anteriores preservadas, textos no idioma novo |
| LT-T7 | Trocar o idioma na S7 (escala) e na A2 (múltipla ordenada) | Nota marcada e ordem das prioridades preservadas; rótulos da escala e de prioridade no idioma novo |
| LT-T8 | Recarregar a página no meio do questionário depois de trocar | Volta à mesma pergunta, no idioma escolhido |
| LT-T9 | Terminar o onboarding depois de trocar no questionário | Health, perfil, plano, Hoje e Ajustes no idioma escolhido; o seletor dos Ajustes marca o mesmo idioma |
| LT-T10 | Toque duplo rápido numa opção da folha | Uma gravação só; a folha não fecha no véu enquanto grava; o texto muda uma vez |
| LT-T11 | Pergunta 1 | "Restaurar um backup" continua no rodapé e abre os Ajustes; da pergunta 2 em diante, só o seletor no topo |
| LT-T12 | Refazer o questionário com programa ativo e trocar o idioma na pergunta 1 | Troca sem erro, nenhum `errors.*` na folha; depois do refazer, Hoje no idioma novo |
| LT-T13 | Pergunta com 18 perguntas no total no iPhone SE, nos dois idiomas | Contador e `Pill` na mesma linha, sem corte nem quebra |
| LT-T14 | Leitor de tela (árvore de acessibilidade do navegador) | `Pill` com role `button`, rótulo "Idioma: …"/"Language: …"; opções da folha com role `radio` e `aria-checked` |

Só no iPhone (vira 🔒 e roteiro manual): bandeira emoji renderizada pela fonte do iOS dentro do `Pill`, VoiceOver
lendo o rótulo e a dica e o gesto de escape fechando a folha, lembretes reagendados no idioma novo no refazer
(notificação real). Erro ao gravar o idioma: não há cenário simulado que faça `SettingsRepository.set` falhar no web;
fica verificado por leitura de código (mesmo bloco dos Ajustes).

### 9. Critérios de aceite (rascunho para o `/test`)

O `/test` gera o `criterios-aceite.md` no formato §9.1 a partir da tabela acima. Pontos que não podem faltar: posição
e largura no SE, troca sem perder posição nem resposta, persistência ao recarregar e ao terminar o onboarding,
toque repetido, cancelar sem efeito, idioma atual sem gravação, refazer com programa sem erro.

---

## Etapa 2. Blueprint técnico

### 10.0 Pré-condições

Nenhuma além do working tree atual. Arquivos compartilhados com specs em andamento: `docs/SCREENS.md` (modificado no
working tree pela escrita das specs; o `/develop` só altera as linhas `Welcome` e `Question` e a lista de padrões),
`src/i18n/pt-BR.ts`, `src/i18n/en.ts`.

### 10.1 Regras

Nenhuma regra de motor. Tabela vazia de propósito.

### 10.2 Persistência

N/A.

### 10.3 Árvore de arquivos

```
src/ui/icons/ChevronIcons.tsx            ← + ChevronDownIcon
src/ui/components/Pill.tsx               ← + prop trailing
src/ui/components/CelebrationScreen.tsx  ← + prop overlay
src/features/settings/useLanguagePreference.ts  ← selectLanguage devolve Promise<boolean>
src/features/onboarding/LanguageToggle.tsx      ← novo: Pill + Sheet + OptionRow
app/(onboarding)/welcome.tsx             ← overlay={<LanguageToggle />}
app/(onboarding)/questions.tsx           ← linha contador + LanguageToggle
src/i18n/pt-BR.ts, src/i18n/en.ts        ← questionnaire.language.*
src/i18n/__tests__/onboardingTexts.test.ts  ← caso novo
AGENTS.md                                ← § i18n e § Design system
docs/SCREENS.md                          ← linhas Welcome e Question
```

### 10.4 `ui`

```tsx
// src/ui/icons/ChevronIcons.tsx
export function ChevronDownIcon({ color, size = TAB_ICON_SIZE }: ChevronIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 9l7 7 7-7" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
```

```diff
 // src/ui/components/Pill.tsx
 export interface PillProps {
   label: string;
   accessibilityLabel: string;
   icon?: ReactNode;
+  /** Drawn after the label, e.g. a chevron on a pill that opens a choice. */
+  trailing?: ReactNode;
   tone?: "default" | "accent";
   onPress?: () => void;
   accessibilityHint?: string;
 }
 ...
   const content = (
     <>
       {icon}
       <AppText variant="label" ...>{label}</AppText>
+      {trailing}
     </>
   );
```

```diff
 // src/ui/components/CelebrationScreen.tsx
 export interface CelebrationScreenProps {
   backdrop: ReactNode;
+  /** Controls at the top right, below the top safe area; they scroll with the content. */
+  overlay?: ReactNode;
   ...
 }
 ...
       <ScrollView ... contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
         <View style={styles.hero} onLayout={onHeroLayout}>…</View>
         <View style={[styles.bottom, …]}>…</View>
+        {overlay ? <View style={[styles.overlay, { top: insets.top + space[4] }]}>{overlay}</View> : null}
       </ScrollView>
 ...
+  overlay: {
+    position: "absolute",
+    left: space[4],
+    right: space[4],
+    flexDirection: "row",
+    justifyContent: "flex-end",
+    pointerEvents: "box-none",
+  },
```

O `overlay` é o último filho do conteúdo rolável para ficar por cima do herói e rolar junto (LT-D2). Mesmo nome e
mesmo recuo do `overlay` do `HeroScreen` (`HeroScreen.tsx:25`, `:40-47`). As celebrações não passam `overlay`, então
não mudam. `ChevronDownIcon` sai pelo `export *` de `src/ui/index.ts:39`; `Pill` e `CelebrationScreen` já estão lá.

### 10.5 `app`/`features`

```diff
 // src/features/settings/useLanguagePreference.ts
-  selectLanguage(language: Language): Promise<void>;
+  /** Resolves true when `language` is the current language afterwards; false on an error or a save in flight. */
+  selectLanguage(language: Language): Promise<boolean>;
 ...
-  async function selectLanguage(next: Language): Promise<void> {
-    if (savingRef.current || next === usePreferences.getState().language) return;
+  async function selectLanguage(next: Language): Promise<boolean> {
+    if (next === usePreferences.getState().language) return true;
+    if (savingRef.current) return false;
     ...
       void requestReminderSync();
+      return true;
     } catch (error) {
       setErrorCode(toErrorCode(error));
+      return false;
     } finally { ... }
   }
```

```tsx
// src/features/onboarding/LanguageToggle.tsx (novo)
export function LanguageToggle() {
  const { t } = useTranslation();
  const preference = useLanguagePreference();
  const [open, setOpen] = useState(false);
  const current = t(`settings.language.options.${LANGUAGE_OPTION_KEYS[preference.language]}`);

  async function choose(language: Language) {
    if (await preference.selectLanguage(language)) setOpen(false);
  }

  return (
    <>
      <Pill
        label={t(`questionnaire.language.short.${LANGUAGE_OPTION_KEYS[preference.language]}`)}
        icon={<AppText variant="label" importantForAccessibility="no" accessibilityElementsHidden>{LANGUAGE_FLAGS[preference.language]}</AppText>}
        trailing={<ChevronDownIcon color={colors.textMuted} size={PILL_ICON_SIZE} />}
        accessibilityLabel={t("questionnaire.language.toggleA11y", { language: current })}
        accessibilityHint={t("questionnaire.language.toggleHint")}
        onPress={() => setOpen(true)}
      />
      <Sheet
        visible={open}
        accessibilityLabel={t("questionnaire.language.sheetA11y")}
        onClose={() => setOpen(false)}
        dismissible={!preference.isSaving}
      >
        <AppText variant="title" accessibilityRole="header">{t("settings.language.label")}</AppText>
        <AppText tone="muted">{t("settings.language.hint")}</AppText>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {preference.options.map((option) => {
            const name = t(`settings.language.options.${LANGUAGE_OPTION_KEYS[option]}`);
            return (
              <OptionRow
                key={option}
                label={name}
                leading={<AppText importantForAccessibility="no" accessibilityElementsHidden>{LANGUAGE_FLAGS[option]}</AppText>}
                selected={option === preference.language}
                disabled={preference.isSaving}
                accessibilityLabel={t("settings.language.a11ySelect", { language: name })}
                onPress={() => void choose(option)}
              />
            );
          })}
        </View>
        {preference.errorCode ? (
          <AppText tone="danger" accessibilityRole="alert">{t(`errors.${preference.errorCode}`)}</AppText>
        ) : null}
        <Button variant="ghost" label={t("questionnaire.language.cancel")} disabled={preference.isSaving} onPress={() => setOpen(false)} />
      </Sheet>
    </>
  );
}
```

Fica em `src/features/onboarding/` porque só o onboarding usa; importa o hook de `src/features/settings/`, como
`questions.tsx` já importa de `src/features/app/` (LT-D5).

```diff
 // app/(onboarding)/welcome.tsx
     <CelebrationScreen
       backdrop={…}
+      overlay={<LanguageToggle />}
       hero={renderFigure}
```

```diff
 // app/(onboarding)/questions.tsx
       <View style={styles.progress}>
-        <AppText variant="label" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
-          {t("questionnaire.progress", counter)}
-        </AppText>
+        <View style={styles.progressRow}>
+          <AppText variant="label" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
+            {t("questionnaire.progress", counter)}
+          </AppText>
+          <LanguageToggle />
+        </View>
         <ProgressBar … />
       </View>
 ...
+  progressRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
```

O `LanguageToggle` fica dentro do conteúdo que remonta a cada pergunta (`contentKey={question.id}`,
`questions.tsx:82`). A folha só fecha ao trocar de pergunta, o que não acontece com ela aberta (o `Modal` cobre a
tela). O idioma vem de `usePreferences`, então o `Pill` remontado já mostra o valor certo.

### 10.6 `i18n`

```ts
// pt-BR.ts, dentro de questionnaire
language: {
  short: { ptBR: "PT", en: "EN" },
  toggleA11y: "Idioma: {{language}}",
  toggleHint: "Abre a escolha de idioma",
  sheetA11y: "Escolha de idioma",
  cancel: "Cancelar",
},

// en.ts, dentro de questionnaire
language: {
  short: { ptBR: "PT", en: "EN" },
  toggleA11y: "Language: {{language}}",
  toggleHint: "Opens the language choice",
  sheetA11y: "Language choice",
  cancel: "Cancel",
},
```

Reaproveitadas, sem mudança: `settings.language.label`, `settings.language.hint`, `settings.language.options.*`,
`settings.language.a11ySelect`, `errors.<CODE>`. Nenhum `errors.<CODE>` novo.

Teste novo em `onboardingTexts.test.ts`:

```ts
it("o seletor de idioma lê o nome do idioma atual", async () => {
  const pt = await translator("pt-BR");
  const enT = await translator("en");
  expect(pt("questionnaire.language.toggleA11y", { language: pt("settings.language.options.ptBR") })).toBe(
    "Idioma: Português (Brasil)",
  );
  expect(enT("questionnaire.language.toggleA11y", { language: enT("settings.language.options.en") })).toBe(
    "Language: English",
  );
  expect([pt("questionnaire.language.short.ptBR"), enT("questionnaire.language.short.en")]).toEqual(["PT", "EN"]);
});
```

### 10.7 Docs

- `AGENTS.md` § i18n, linha "Troca de idioma por bandeira nos ajustes": passa a "nos Ajustes e no topo das
  boas-vindas e das perguntas (`LanguageToggle`); as duas gravam a mesma preferência". § Design system: `Pill`
  com `trailing`, `ChevronDownIcon`, `CelebrationScreen` com `overlay`.
- `docs/SCREENS.md`: linha `Welcome` cita o seletor no canto superior direito; linha `Question` troca
  "onboarding-language-toggle (proposta)" pelo que foi entregue (seletor na linha do contador). Mexer só nessas
  linhas, porque o arquivo tem mudanças de outras specs no working tree.

### 10.8 Ordem de implementação e commits

1. `feat(ui)`: `ChevronDownIcon`, `Pill.trailing`, `CelebrationScreen.overlay`.
2. `feat(app)`: `selectLanguage` com retorno booleano, `LanguageToggle`, `welcome.tsx`, `questions.tsx`.
3. `feat(i18n)`: `questionnaire.language.*` e o caso em `onboardingTexts.test.ts`.
4. `docs(claude)`: `AGENTS.md`. `docs(docs)`: `docs/SCREENS.md` (só as linhas desta feature).
5. `docs(features)`: `onboarding-language-toggle`.

Sem `engine`, `data` e `health`. `pnpm gates` antes do handoff.

### 10.9 Pós-entrega

- Expo Go pega a mudança sozinho: sem módulo nativo, sem migration, sem build novo.
- Nenhuma pendência manual nova para o `docs/PENDING.md`. Sem backup antes de instalar (não há migration), sem
  permissão nova.
- Rollback: reverter os commits basta. O único dado gravado é `settings.language`, que já existia.

---

## Decisões

| id | Decisão | Por quê |
|----|---------|---------|
| LT-D1 | Na pergunta, o seletor fica na linha do contador, à direita, e rola com o conteúdo | O contador já é o topo da tela (`questions.tsx:87-95`); um cabeçalho fixo pediria um slot novo no `Screen`. Menor raio de impacto |
| LT-D2 | Nas boas-vindas, o seletor entra como `overlay` do `CelebrationScreen`, absoluto no topo direito e dentro do conteúdo rolável | Mesma API do `HeroScreen.overlay`; rolando junto, nunca cobre o título no SE |
| LT-D3 | Folha com duas opções em vez de alternar direto no toque | Recomendação da spec e padrão "Folha" do `docs/SCREENS.md`; um toque por engano não troca o idioma |
| LT-D4 | `selectLanguage` passa a devolver `Promise<boolean>` | A folha precisa saber se fecha (sucesso) ou mostra o erro; os Ajustes ignoram o retorno |
| LT-D5 | `LanguageToggle` em `src/features/onboarding/` | Só o onboarding usa; o hook e as chaves de nome do idioma continuam nos Ajustes |
| LT-D6 | Sigla `PT`/`EN`, igual nos dois dicionários, com a seta para baixo | Decisão do orquestrador (bandeira + sigla); a seta indica que o toque abre uma escolha. Nenhum ícone ou texto copiado do app de referência |
| LT-D7 | "Restaurar um backup" continua só na primeira pergunta | Recomendação da spec |

## Perguntas em aberto

Nenhuma bloqueia o `/develop`. Cada uma traz a opção adotada.

- **LT-Q1. O `PRODUCT-SPEC.md` § Stack técnica, linha "Idiomas", diz "Troca por bandeira nas configurações".
  Atualizar?** Opções: (a) "Troca por bandeira nas configurações e no topo das boas-vindas e das perguntas do
  questionário"; (b) deixar como está. Adotada: nenhuma edição (a política proíbe editar o PRODUCT-SPEC no ciclo);
  recomendação (a).
- **LT-Q2. O seletor rola junto com a pergunta ou fica fixo no topo?** Opções: (a) na linha do contador, rolando
  (adotada); (b) cabeçalho fixo, com slot novo no `Screen`. Por quê: (a) não mexe no `Screen` e o contador já rola
  hoje. Em pergunta longa, quem rolou até o fim precisa subir para trocar.
- **LT-Q3. Sigla: `PT` ou `PT-BR`?** Opções: (a) `PT` e `EN` (adotada); (b) `PT-BR` e `EN`. Por quê: só há dois
  idiomas e (a) ocupa menos no SE; o nome completo aparece na folha e no rótulo de acessibilidade.
- **LT-Q4. Seta para baixo no `Pill`?** Opções: (a) com seta, o que pede `Pill.trailing` e `ChevronDownIcon`
  (adotada); (b) sem seta, sem tocar no `ui`. Por quê: segue a decisão do orquestrador ("English ⌄") e deixa claro
  que é um botão de escolha; o custo é uma prop opcional e um ícone.
