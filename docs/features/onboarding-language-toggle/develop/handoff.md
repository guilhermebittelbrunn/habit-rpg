# Handoff: onboarding-language-toggle

Implementação do plano `analyze/plan.md`, feita numa rodada autônoma do `/cycle` em 2026-11-11. Nada commitado, nenhuma
branch criada.

## Blueprint → arquivos

| Item do blueprint | Arquivo |
|-------------------|---------|
| `ChevronDownIcon` | `src/ui/icons/ChevronIcons.tsx` (sai pelo `export *` de `src/ui/index.ts`) |
| `Pill.trailing` | `src/ui/components/Pill.tsx` |
| `CelebrationScreen.overlay` | `src/ui/components/CelebrationScreen.tsx` (absoluto, último filho do conteúdo rolável, `top = insets.top + space[4]`, `pointerEvents: "box-none"`) |
| `selectLanguage` devolve `Promise<boolean>` | `src/features/settings/useLanguagePreference.ts` |
| `LanguageToggle` (novo) | `src/features/onboarding/LanguageToggle.tsx` |
| Seletor nas boas-vindas | `app/(onboarding)/welcome.tsx` (`overlay={<LanguageToggle />}`) |
| Seletor na pergunta | `app/(onboarding)/questions.tsx` (linha `progressRow`: contador à esquerda, seletor à direita) |
| Chaves `questionnaire.language.*` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| Teste de i18n | `src/i18n/__tests__/onboardingTexts.test.ts` (bloco "seletor de idioma do questionário", 2 casos) |
| Docs | `AGENTS.md` (§ Design system: `Pill.trailing`, `ChevronDownIcon`, `CelebrationScreen.overlay`; § i18n: troca também no onboarding) e `docs/SCREENS.md` (só as linhas `Welcome` e `Question`) |

`app/settings.tsx` ficou igual. O `LanguagePicker.onSelect` tem tipo `(language) => void` e aceita a função que agora
devolve `Promise<boolean>`; o `pnpm typecheck` passou sem mexer nele.

## Regras do motor implementadas

Nenhuma. A feature não toca `src/engine`.

## Schema

Nenhuma migration. O único dado gravado é `settings.language`, a mesma chave que os Ajustes já gravam.

## Códigos de erro novos

Nenhum. A folha reaproveita `errors.<CODE>` vindo do `useLanguagePreference`.

Chaves novas, em pt-BR e en: `questionnaire.language.short.ptBR`, `.short.en`, `.toggleA11y`, `.toggleHint`,
`.sheetA11y`, `.cancel`. A paridade foi conferida pelo `parity.test.ts`, que passou no `pnpm gates`. As chaves
`settings.language.label`, `.hint`, `.options.*` e `.a11ySelect` foram reaproveitadas sem mudança.

## Desvios em relação ao plano

1. **Ordem das guardas em `selectLanguage`.** O plano testava primeiro "é o idioma atual?" (devolve `true`) e depois
   "já está gravando?" (devolve `false`). Inverti: a gravação em andamento é checada antes. Na ordem do plano, um toque
   no idioma antigo durante a gravação do novo devolveria `true` e fecharia a folha antes de a gravação terminar. Hoje
   isso não acontece porque as opções ficam desabilitadas enquanto grava, mas a ordem nova deixa o contrato coerente
   com o JSDoc ("false on ... a save in flight"). Para os Ajustes não muda nada, porque eles ignoram o retorno.
2. **Título da folha.** O título e a dica ficam num `View` com `gap`, e o `radiogroup` ganhou
   `accessibilityLabel={t("settings.language.label")}`, como na `EnergySheet`. O plano não pedia o rótulo do grupo.

Nenhuma decisão do plano estava errada.

## Decisões em aberto e bloqueios

- As perguntas LT-Q1 a LT-Q4 do plano continuam como estavam (opção adotada aplicada). A LT-Q1 pede editar o
  `PRODUCT-SPEC.md` § Stack técnica, linha "Idiomas"; não editei, por política do ciclo.
- Ordem de leitura nas boas-vindas: como o `overlay` é o último filho do conteúdo rolável (para ficar por cima do
  herói sem `zIndex`), o leitor de tela chega ao seletor depois do "Começar". O snapshot de acessibilidade do smoke
  mostrou essa ordem (`heading`, `button "Start"`, `button "Language: English"`). Se o `/review` achar que o seletor
  deve vir primeiro, basta movê-lo para o primeiro filho e dar `zIndex` ao estilo `overlay`.

## Validação

`pnpm gates`, rodado depois da última edição de código:

- `pnpm check` (Biome): `Checked 388 files in 161ms. No fixes applied.`
- `pnpm typecheck` (`tsc --noEmit`): saída 0, sem erro.
- `pnpm test` (Vitest): `Test Files 58 passed (58)`, `Tests 1236 passed (1236)`.
- `pnpm exec vitest run src/i18n/__tests__/onboardingTexts.test.ts src/i18n/__tests__/parity.test.ts`:
  `Test Files 2 passed (2)`, `Tests 9 passed (9)`.

Smoke local, só para me desbloquear: a porta 8081 estava ocupada por outro processo, então subi o Expo web na 8083,
abri com `agent-browser` e derrubei o processo no fim (a 8081 não foi tocada). Nas boas-vindas apareceu o botão
"Language: English"; a folha abriu com as duas opções em `radio`, o inglês com `checked=true`; ao escolher português, a
tela passou para "Começar" e o botão para "Idioma: Português (Brasil)". Na pergunta 1, marquei "Bem, quero melhorar",
troquei para inglês e a opção "Good, but I want to improve" continuou `checked=true`. Não guardei screenshot. Isso não
conta como validação; os fluxos estão listados abaixo para o `/test`.

## A verificar no `/test`

Todos os fluxos LT-T1 a LT-T14 do plano (§ 8). Os que mais dependem de medida:

- LT-T1 e LT-T13: posição e largura do `Pill` em 390 × 844 e 375 × 667, nos dois idiomas. Repro: `/welcome` com perfil
  limpo; na pergunta, ir até um contador de dois dígitos ("18 de 18").
- LT-T3: fechar a folha por "Cancelar", pelo véu e pelo Esc sem gravar nada.
- LT-T5 a LT-T7: troca no meio do questionário preservando posição, resposta, nota da S7 e ordem da A2.
- LT-T8 e LT-T9: recarregar no meio do questionário e terminar o onboarding no idioma escolhido; os Ajustes marcam o
  mesmo idioma.
- LT-T10: toque duplo rápido numa opção da folha gera uma gravação só.
- LT-T12: refazer o questionário com programa ativo e trocar o idioma sem `errors.*` na folha.
- LT-T14: árvore de acessibilidade (`button` "Idioma: …"/"Language: …", opções em `radio` com `aria-checked`). Incluir
  a ordem de leitura nas boas-vindas citada acima.

Só no iPhone (roteiro manual): bandeira emoji dentro do `Pill` pela fonte do iOS, VoiceOver lendo rótulo e dica, gesto
de escape fechando a folha, lembretes reagendados no idioma novo depois do refazer.

## Pendências manuais novas

Nenhuma.
