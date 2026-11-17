# Revisão: seletor de idioma em todo o onboarding (`language-toggle-fix`)

Escopo: só o que a `language-toggle-fix` mudou, medido contra o snapshot `after-journey-map` (25 arquivos antes desta
revisão). As seis features empilhadas antes no mesmo working tree já foram revisadas e ficaram de fora; em
`app/(onboarding)/health.tsx` e `questions.tsx` só entram o import e a prop do seletor e a linha do `openRestore`.
Rodada autônoma do `/cycle`: nada foi commitado e nenhuma branch foi criada ou renomeada.

A busca de bugs foi feita à mão, lendo o diff da feature e os consumidores de cada símbolo alterado. A skill
`/code-review` lê o diff inteiro contra `main`, que aqui soma sete features, e por isso não foi usada.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v3` (reutilizada; o brief proíbe criar ou renomear) |
| Regex do `git-commits.md` | **inválida** para o nome atual |
| Proposta | `feat/exercise-questions-shadows-journey-and-language-toggle`, a partir de `main`; passa no regex |
| Por quê | a branch carrega sete features de camadas diferentes, então o `project` fica de fora. Substitui `feat/exercise-questions-shadows-and-journey-map`, proposto na revisão da `journey-map`. Decisão do usuário |
| Remoto | `origin` (GitHub); push só com o "sim" do usuário no fim do `/review` |

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

Nenhum.

### 🟢 Sugestão / nit

| Onde | Problema | Ação |
|------|----------|------|
| `app/(onboarding)/questions.tsx:46`, `app/settings.tsx:31` | O valor `"onboarding"` do parâmetro `from` aparecia literal nos dois arquivos. Um erro de digitação em qualquer um deles desligaria o `keepLanguage` sem quebrar teste nem tipo, porque tela não tem teste unitário | Corrigido: constante `SETTINGS_FROM_ONBOARDING` em `src/features/backup/useImportBackup.ts:34`, importada pelas duas telas |
| `CLAUDE.md:35` | O mapa do repositório dizia que `src/state/` guarda "preferências". Com o store `usePreferences` apagado, só restam `celebrations`, `onboarding` e `review` | Corrigido: "Stores Zustand só de sessão (celebrações, revisão, onboarding). O idioma vem do i18next." |
| `docs/review-checklist.md:82` | O item "Zustand só para sessão e preferências" contradizia o `AGENTS.md` § Telas, que esta feature reescreveu para "Zustand só para estado de sessão" | Corrigido: "Zustand só para estado de sessão; o idioma vem do i18next e dado persistente vem do repositório." |
| `app/(onboarding)/journey-summary.tsx:69`, `src/ui/components/HeroScreen.tsx:25` | O `overlay` do `HeroScreen` fica dentro do `ScrollView`, então na `journey-summary` o seletor sobe junto com a arte ao rolar. Nas telas com `Screen.accessory` ele fica fixo | Mantido. É o mesmo comportamento das boas-vindas, e a spec pede o seletor no topo, não fixo |
| `src/features/settings/useLanguagePreference.ts:29` | A guarda do idioma já ativo existe no hook e de novo em `applyLanguageChoice`; pelo hook, o retorno `"unchanged"` nunca acontece | Mantido. A guarda do hook evita piscar o `isSaving` e a da função é a que tem teste |

### ✅ OK

- Store apagado sem resto: `grep -rn "usePreferences\|state/preferences"` fora de `docs/features/` só encontra a
  `specs/language-toggle-fix.md:36`, que descreve o defeito. Nenhum teste, doc ou código importa o store.
- `src/i18n/index.ts:16`: na primeira abertura `isInitialized` é falso e o `init` usa o idioma padrão, como antes; o
  `useAppBootstrap` aplica o idioma gravado em seguida. No restore, o `afterDataReplaced` chama o
  `applyStoredLanguage`, que usa `changeLanguage` e não passa pelo `init`. A linha nova só muda a reexecução do módulo.
- `keepLanguage` (`src/data/repositories/BackupRepository.ts:83-96`): sem a opção, o `DELETE` e o laço de inserção
  ficam iguais aos de antes. O único chamador é o `useImportBackup`, e só a rota aberta pelo botão da primeira pergunta
  passa `from`; Hoje e Perfil abrem `/settings` sem parâmetro, então o import pelos Ajustes segue trazendo o idioma do
  arquivo. Sem idioma gravado, a linha continua ausente e o boot volta a escolher pelo aparelho, o mesmo idioma que o
  seletor mostrava.
- `Screen.accessory` (`src/ui/components/Screen.tsx:100`, `:116`): só `space[2]` e `space[4]`; fica dentro do
  `SafeAreaView` com a borda de cima, depois do `backdrop` (desenhado por cima da arte) e fora do `ScrollView`. O
  `useScrollReveal` da `if-then` mede contra o conteúdo do `ScrollView`, então a linha nova não desloca o cálculo.
- `requestReminderSync()` só roda com `outcome === "changed"` (`useLanguagePreference.ts:37`).
- A11y: o `LanguageToggle` não mudou; o `Pill` tem `accessibilityRole="button"`, rótulo e dica traduzidos e
  `hitSlop` até 44 pt. Com o `accessory` antes do conteúdo, o leitor de tela lê o seletor antes do título.
- `useTranslation()` refaz o render no evento `languageChanged`, então selo, opção marcada e `LanguagePicker` dos
  Ajustes acompanham trocas feitas pelos Ajustes e pelo import.
- Sem chave nova de i18n, sem migration, sem módulo nativo novo, sem `Date.now()` em motor (a feature não toca o
  motor).

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/backup/useImportBackup.ts` | Nova constante exportada `SETTINGS_FROM_ONBOARDING = "onboarding"` |
| `app/(onboarding)/questions.tsx` | `openRestore` passa `from: SETTINGS_FROM_ONBOARDING` |
| `app/settings.tsx` | `keepLanguage: from === SETTINGS_FROM_ONBOARDING` |
| `CLAUDE.md` | Linha de `src/state/` sem "preferências" |
| `docs/review-checklist.md` | Item de Zustand alinhado ao `AGENTS.md` |
| `docs/PENDING.md` | Pendência LF-P1 (roteiro do iPhone) em "Aberto" |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `BackupRepository.replaceAll` (opção nova, opcional) | `useImportBackup.ts:71`; testes em `BackupRepository.test.ts` |
| `useImportBackup({ keepLanguage })` | `app/settings.tsx:31` |
| `ScreenProps.accessory` | `IllustratedScreen` repassa por `...screen`; usam: `health`, `result`, `if-then`, `plan-review`, `contract`, `reminders`. As demais telas não passam a prop e não mudam |
| `useLanguagePreference` (agora lê o i18next) | `LanguageToggle.tsx:17` (boas-vindas, perguntas e as sete rotas novas), `app/settings.tsx:27` |
| `applyStoredLanguage` (sem o store) | `useAppBootstrap.ts:25`, `afterDataReplaced.ts:15` |
| `src/state/preferences.ts` (apagado) | nenhum |
| `src/i18n/index.ts` (`lng` no `init`) | todo import de `@/i18n`; só a reexecução muda |

## Verificar no `/test`

Nada abaixo foi medido nesta revisão. Repro de cada estado no §8.1 do plano.

| Afirmação | Repro |
|-----------|-------|
| O seletor aparece no topo à direita das sete rotas novas sem cobrir título nem botão (LF-T1) | Onboarding do zero em 390 × 844 e 375 × 667 |
| No SE, o título da `contract` e da `reminders` continua visível sem rolar | 375 × 667, chegar às duas telas |
| Trocar em cada rota muda a tela inteira e o selo acompanha o texto, nos dois sentidos (LF-T2, T3, T5) | Abrir a folha em cada rota e escolher o outro idioma |
| Trocar com resposta marcada na pergunta 5 e depois de editar uma âncora na `if-then` mantém o estado (LF-T4, T8) | Como na tabela §8.2 do plano |
| Escolher o idioma ativo não grava; toque duplo grava uma vez (LF-T6, T7) | Conferir a tabela `settings` depois |
| Restaurar pela primeira pergunta um backup em en com o seletor em pt-BR deixa o app em pt-BR, também depois de recarregar (LF-T9). É o único caminho que exercita a constante nova | Exportar em en, apagar o banco do navegador, escolher pt-BR, "Restaurar um backup" na pergunta 1 |
| Importar pelos Ajustes abertos pelo Perfil traz o idioma do arquivo (LF-T10) | Mesmo arquivo, app em pt-BR com programa |
| Recarregar em en na `plan-review` volta em en com selo "EN"; o `LanguagePicker` dos Ajustes marca o idioma do texto (LF-T11, T12) | Recarregar a página |
| Na `journey-summary`, o seletor fica à direita do `overlay` | Chegar à tela e olhar o topo da arte |

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| O mapeamento `from` → `keepLanguage` em `app/settings.tsx` não tem teste unitário (tela não tem teste na v1) | Aberta; coberta pelo LF-T9 e LF-T10 no `/test` |
| `Screen.accessory` sem teste (componente de UI) | Fora de escopo; LF-T1 no `/test` |
| `keepLanguage`, `languageChoice` e a reexecução do i18n | Fechadas pelo desenvolvedor: 2 casos em `BackupRepository.test.ts`, 7 em `languageChoice.test.ts`, 3 em `reinit.test.ts`. Não reexecutados aqui |

## Decisões em aberto

- Nome da branch para o conjunto das sete features (seção Branch). Recomendação:
  `feat/exercise-questions-shadows-journey-and-language-toggle`.
- As duas decisões em aberto do handoff foram resolvidas nesta revisão: o `CLAUDE.md` foi corrigido e o literal virou
  constante.

## Gates

Medidos nesta revisão, depois das correções:

- `pnpm check` → exit 0 ("Checked 496 files … No fixes applied").
- `pnpm typecheck` → exit 0.

A suíte Vitest não foi rodada aqui; ela é do `/test`. O handoff registra `pnpm gates` com exit 0 (94 arquivos, 2229
testes) antes das correções desta revisão.

## Plano de commits

Só os arquivos desta feature; a execução separa o conteúdo pelo snapshot. Ordem por dependência: cada commit compila e
passa nos testes com os anteriores. O `data` vem antes do `app` porque o `useImportBackup` passa a opção nova ao
`replaceAll`; o `ui` vem antes das rotas que usam `accessory`; o `i18n` não depende de nada e fica na posição da camada.

1. `feat(data): keep the device language when restoring a backup on request`
   `src/data/repositories/BackupRepository.ts`, `src/data/__tests__/BackupRepository.test.ts`
2. `feat(ui): top accessory slot on Screen`
   `src/ui/components/Screen.tsx`
3. `fix(app): read the current language only from i18next`
   `src/features/settings/languageChoice.ts`, `src/features/settings/__tests__/languageChoice.test.ts`,
   `src/features/settings/useLanguagePreference.ts`, `src/features/app/applyStoredLanguage.ts`,
   `src/state/preferences.ts` (apagado)
4. `feat(app): language toggle on every onboarding screen`
   `app/(onboarding)/health.tsx`, `app/(onboarding)/result.tsx`, `app/(onboarding)/if-then.tsx`,
   `app/(onboarding)/plan-review.tsx`, `app/(onboarding)/journey-summary.tsx`, `app/(onboarding)/contract.tsx`,
   `app/(onboarding)/reminders.tsx`
5. `feat(app): restoring from the onboarding keeps the chosen language`
   `src/features/backup/useImportBackup.ts`, `app/(onboarding)/questions.tsx`, `app/settings.tsx`
6. `fix(i18n): keep the current language when the i18n module runs again`
   `src/i18n/index.ts`, `src/i18n/__tests__/reinit.test.ts`
7. `docs(claude): single language source and toggle across the onboarding`
   `AGENTS.md`, `CLAUDE.md`
8. `docs(docs): language toggle in the onboarding screens`
   `docs/SCREENS.md`, `docs/review-checklist.md`, `docs/PENDING.md`
9. `docs(features): language-toggle-fix`
   `docs/features/language-toggle-fix/` (varrido: sem token, senha nem dado de saúde real)

Título de PR sugerido (se esta feature sair sozinha): `fix(app): language toggle that works across the onboarding`.

Commits realizados: _(preenchido pelo orquestrador)_
