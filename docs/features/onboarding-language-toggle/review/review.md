# Review: onboarding-language-toggle

Revisão de uma rodada autônoma do `/cycle` (2026-11-11), sem o usuário na tela. Escopo: o diff da feature (plano em
`analyze/plan.md`, handoff em `develop/handoff.md`). Li o código, apliquei o `docs/review-checklist.md`, rodei o
`/code-review` nos arquivos da feature e os gates estáticos. O app não subiu e a suíte não rodou nesta etapa.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/iphone-app-setup` (não protegida, sem upstream; remoto `origin` configurado) |
| Regex do padrão | **inválida** (fora de `<project>/<type>/<title>`) |
| Ação | nenhuma, por instrução do orquestrador: a branch acumula as features da rodada (onboarding-language-toggle, questionnaire-v2, engine-baseline-frequency, journey-summary, milestones) |
| Nome proposto | `feat/onboarding-journey` (várias camadas e várias features da rodada; regex OK). Se esta feature sair sozinha: `app/feat/onboarding-language-toggle` (regex OK) |
| Base | `main` (HEAD em `f1582d0`) |

O usuário decide a renomeação no fim da rodada (decisão em aberto 1).

## Revisão — onboarding-language-toggle

### 🔴 Bloqueante
- Nenhum.

### 🟡 Atenção
- `src/ui/components/CelebrationScreen.tsx:88` — o `overlay` era o último filho do conteúdo rolável. O leitor de tela
  chegava ao seletor de idioma depois do título, do texto e do "Começar", embora ele apareça no topo à direita (regra:
  a ordem de foco segue a ordem visual; quem abriu o app no idioma errado precisa achar o seletor antes do conteúdo).
  **Corrigido**: o `overlay` virou o primeiro filho, com `zIndex: 1` no estilo para continuar desenhado por cima do
  herói.

### 🟢 Sugestão / nit
- `src/features/onboarding/LanguageToggle.tsx:43` e `:85` — o `errorCode` do `useLanguagePreference`
  (`useLanguagePreference.ts:24`) só é limpo na chamada seguinte de `selectLanguage` (`:32`). Depois de uma gravação
  com erro, fechar e reabrir a folha mostra o erro antigo. Nas boas-vindas a instância do hook não remonta; na
  pergunta, remonta ao trocar de pergunta e o erro some. O web não tem cenário simulado para esse erro. Não corrigi:
  pede um `clearError` novo no hook, fora do plano. Ver decisão em aberto 2.
- `src/features/onboarding/LanguageToggle.tsx:93` — `gap: space[1] + 2` faz conta sobre o token. O mesmo padrão já
  existe em `EnergySheet.tsx:78`, `SkipSheet.tsx:91`, `app/quest/[questId]/index.tsx:252` e `app/review/result.tsx:146`.
  Fica como está (mudança mínima).

### ✅ OK
- Camadas: o diff não toca `src/engine`, `src/data` nem `src/health`. O `LanguageToggle` usa o `useLanguagePreference`
  de `src/features/settings` e não tem SQL.
- Nenhum módulo nativo novo: `Modal`, `Pressable` e `react-native-svg` já estavam em uso. Roda no Expo Go.
- i18n: as chaves `questionnaire.language.*` têm a mesma estrutura em pt-BR (`src/i18n/pt-BR.ts:902-908`) e en
  (`src/i18n/en.ts:903-909`), e as traduções fazem sentido nos dois idiomas. Nada entrou em `onboarding.*`. Siglas
  `PT`/`EN` e nomes completos vêm do dicionário; as bandeiras vêm do `LANGUAGE_FLAGS`, que já existia.
- Acessibilidade: o `Pill` com `onPress` é `button`, com rótulo e dica traduzidos e `hitSlop` até 44 pt
  (`Pill.tsx:18`). Bandeira e seta ficam fora do leitor. As opções da folha são `OptionRow` (rádio) dentro de um
  `radiogroup` com rótulo.
- Toque repetido: o `savingRef` (`useLanguagePreference.ts:28`) descarta a segunda gravação. Enquanto grava, as
  opções e o "Cancelar" ficam desabilitados e a folha não fecha no véu (`LanguageToggle.tsx:44`, `:69`, `:84`).
- Guardas de `selectLanguage` (`useLanguagePreference.ts:28-29`): a ordem que o `/develop` inverteu (gravação em
  andamento antes de "é o idioma atual?") bate com o JSDoc. Nenhum chamador quebra: `app/settings.tsx:54` passa a
  função para `onSelect: (language) => void`, e ela nunca rejeita (tem `try/catch`).
- Tokens: `colors.textMuted`, `PILL_ICON_SIZE` e `space` vêm de `src/ui/tokens.ts`. O `ChevronDownIcon` sai pelo
  `export *` de `src/ui/index.ts:39`.
- Comentários: só JSDoc curto nas props novas, sem referência ao fluxo.
- Corte mínimo da spec `onboarding-language-toggle`: os três itens estão no código. O seletor aparece nas boas-vindas
  e em toda pergunta (a de escala usa a mesma rota), a folha tem as duas opções, e a gravação usa o mesmo hook e a
  mesma chave `settings.language` dos Ajustes. Sem divergência.

Achados do `/code-review` que descartei depois de ler o código:
- "Remontar o `LanguageToggle` a cada pergunta permite duas gravações em paralelo": a folha é um `Modal` que cobre a
  tela e não fecha enquanto grava, então não há como tocar em "Continuar" ou "Voltar" com gravação em andamento.
- "A folha e os Ajustes podem gravar ao mesmo tempo": o mesmo `Modal` impede o toque em "Restaurar um backup" durante a
  gravação.
- "Reaproveitar o `LanguagePicker`": ele desenha `Chip`s em linha. A folha segue o padrão "Folha" com `OptionRow`, como
  a `EnergySheet`; o visual é diferente de propósito (LT-D3).
- "Reaproveitar uma chave de cancelar": não existe `common.cancel`; cada área tem a sua.

### 👁 Verificar no `/test`
- Ordem de leitura nas boas-vindas depois da correção — repro sugerido: `/welcome` com perfil limpo; na árvore de
  acessibilidade do `agent-browser`, o `button "Idioma: …"`/`"Language: …"` vem antes do heading e do
  `button "Começar"`/`"Start"`. Conferir também que o `Pill` continua por cima do céu e responde ao toque (é o
  `zIndex` que garante isso).
- Ordem de leitura no iPhone — repro sugerido (roteiro manual): o Fabric reordena as subviews nativas pelo `zIndex`;
  com o VoiceOver, conferir que o seletor é lido antes do título nas boas-vindas.
- LT-T2, LT-T5, LT-T6 e LT-T7 — o código sustenta que a troca muda o texto na hora e preserva pergunta, resposta, nota
  da S7 e ordem da A2 (respostas guardadas por id, `ChoiceList` com `key={question.id}`), mas o handoff só viu isso no
  smoke. Repro sugerido: tabela LT-T do `analyze/plan.md` § 8.
- LT-T1 e LT-T13 — repro sugerido: `/welcome` e a última pergunta ("18 de 18"), em 390 × 844 e 375 × 667, nos dois
  idiomas; medir posição e largura do `Pill`.
- LT-T3 e LT-T4 — repro sugerido: fechar por "Cancelar", véu e Esc; escolher o idioma ativo. Nada pode ser gravado.
- LT-T8 e LT-T9 — repro sugerido: recarregar no meio do questionário e terminar o onboarding; os Ajustes marcam o
  idioma escolhido.
- LT-T10 — repro sugerido: toque duplo rápido numa opção da folha; uma gravação só.
- LT-T12 — repro sugerido: refazer com programa ativo e trocar o idioma na pergunta 1; nenhum `errors.*` na folha
  (`requestReminderSync` roda com programa).
- LT-T14 — repro sugerido: árvore de acessibilidade com roles `button`/`radio` e `aria-checked`.

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `src/ui/components/CelebrationScreen.tsx` | `overlay` como primeiro filho do conteúdo rolável, `zIndex: 1` no estilo `overlay`; o JSDoc da prop diz que ele é lido antes do texto |

## Raio de impacto

- `CelebrationScreen.overlay` (prop opcional): só `app/(onboarding)/welcome.tsx` passa. `DayCompleteView`,
  `LevelUpView`, `GraduationView` e `app/review/index.tsx` não passam e renderizam igual, porque o `View` do overlay só
  existe com a prop.
- `Pill.trailing` (prop opcional): só o `LanguageToggle` usa; os outros `Pill` não mudam.
- `ChevronDownIcon`: novo, um consumidor.
- `useLanguagePreference.selectLanguage` agora devolve `Promise<boolean>`. Consumidores: `app/settings.tsx:54` (ignora
  o retorno, tipo compatível) e `LanguageToggle.tsx:23`.
- `questions.tsx`: a linha do contador virou `progressRow`; o resto da tela não muda.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Retorno booleano de `selectLanguage` sem teste unitário (o repo não tem teste de hook) | fora de escopo; os fluxos LT-T4 e LT-T10 do `/test` cobrem |
| `LanguageToggle`, `welcome.tsx` e `questions.tsx` sem teste unitário (tela, v1) | fora de escopo; passada do `/test` |
| Chaves novas: paridade automática e dois casos em `src/i18n/__tests__/onboardingTexts.test.ts` | fechada (no diff) |

## Decisões em aberto

1. **Nome da branch.** A atual não segue o padrão. Recomendação: renomear para `feat/onboarding-journey` antes do
   primeiro commit da rodada (`git branch -m`; não há upstream). Se cada feature virar uma PR própria, criar
   `app/feat/onboarding-language-toggle` a partir de `main`.
2. **Erro antigo ao reabrir a folha.** Recomendação: adicionar `clearError()` ao `useLanguagePreference` e chamar no
   `onClose` da folha, numa fatia futura. O caminho é raro (falha de gravação no SQLite).
3. **LT-Q1 do plano** (`PRODUCT-SPEC.md` § Stack técnica, linha "Idiomas"). Recomendação (a): "Troca por bandeira nas
   configurações e no topo das boas-vindas e das perguntas do questionário". A política do ciclo não deixa editar.
4. **Índice não vazio.** Os 9 renames `specs/<id>.md → docs/features/<slug>/spec.md` já estão no índice. Eles precisam
   de commit próprio (`docs(specs)`) ou de `git restore --staged` antes do primeiro commit desta feature; senão entram
   junto.

## Gates

| Gate | Resultado |
|------|-----------|
| `pnpm check` | `Checked 388 files in 114ms. No fixes applied.` |
| `pnpm typecheck` | saída 0, sem erro |
| `pnpm test` | não rodado (é do `/test`); o handoff registrou 1236 passando antes da correção desta revisão |

## Plano de commits

Só esta feature. Antes do primeiro, `git diff --cached --stat` tem de sair vazio (decisão 4).

1. `feat(ui): add a trailing slot to Pill, a down chevron and a CelebrationScreen overlay`
   - `src/ui/icons/ChevronIcons.tsx`
   - `src/ui/components/Pill.tsx`
   - `src/ui/components/CelebrationScreen.tsx`
2. `feat(app): switch the language from the welcome and question screens`
   - `src/features/settings/useLanguagePreference.ts`
   - `src/features/onboarding/LanguageToggle.tsx`
   - `app/(onboarding)/welcome.tsx`
   - `app/(onboarding)/questions.tsx`
3. `feat(i18n): add the onboarding language toggle texts`
   - `src/i18n/pt-BR.ts`
   - `src/i18n/en.ts`
   - `src/i18n/__tests__/onboardingTexts.test.ts`
4. `docs(claude): document the onboarding language toggle in AGENTS.md`
   - `AGENTS.md`
5. `docs(features): onboarding-language-toggle`
   - `docs/features/onboarding-language-toggle/STATE.md`
   - `docs/features/onboarding-language-toggle/analyze/plan.md`
   - `docs/features/onboarding-language-toggle/develop/handoff.md`
   - `docs/features/onboarding-language-toggle/review/review.md`

Fora desta feature (não entram aqui e esta revisão não os editou):
- `specs/onboarding-language-toggle.md` (nova, não rastreada), as outras specs novas e o `specs/BACKLOG.md` regravado:
  `docs(specs)`.
- Os 9 renames já no índice: `docs(specs)` da auditoria do backlog.
- `docs/SCREENS.md`: a linha `Question` mistura esta feature com a `questionnaire-v2`, e o arquivo tem linhas da
  `journey-summary` e da `milestones`. Um commit `docs(docs)` único no bloco das specs, antes do `docs(features)` final.
- `docs/features/questionnaire-v2/` e `docs/features/journey-summary/`: de outros agentes.

Commits realizados: _(o orquestrador preenche)_

Título de PR sugerido: `feat(app): switch the language during the onboarding`.
