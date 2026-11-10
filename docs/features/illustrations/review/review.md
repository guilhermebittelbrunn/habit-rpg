# Revisão: illustrations (F8, Ilustrações, modo degradado)

Revisão feita em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Escopo: só o diff da F8. Os
arquivos que o épico e as F2 a F7 já tinham mudado foram comparados com `.context/checkpoints/08-backup-settings/files/`
(estado antes da F8); os outros, com o `HEAD`. Resultado: 12 arquivos do checkpoint alterados pela F8 (os da lista do
handoff), mais o `docs/PENDING.md` desta revisão; 1 arquivo commitado alterado (`.gitignore`); 7 arquivos novos de
código, o `assets/README.md`, 3 `.gitkeep` e os artefatos da feature. Nada em `src/engine`, `src/data`, `src/health`,
`src/i18n`, `package.json` ou `specs/`.

Não rodei app, `agent-browser` nem a suíte. Os gates medidos aqui são `pnpm check` e `pnpm typecheck`. A passada de
bugs genéricos foi feita por leitura do diff isolado, e não com o `/code-review`, porque o diff do working tree
mistura as F2 a F7.

## Branch

| Item | Valor |
|------|-------|
| Atual | `guilhermebittelbrunn/cycle-3-tarefas` (Conductor). Não passa no regex. Não foi trocada nem renomeada, por instrução do orquestrador. |
| Proposta | `feat/illustrations`. A F8 toca ui, app, assets, config e claude; com várias camadas a regra manda omitir o `project`. `ui/feat/illustrations` também passa, se preferir marcar a camada principal. |
| Base | A branch da F7 (`feat/backup-settings`), empilhada sobre as F6 a F2 e o épico. Se a F7 já estiver em `main` quando os commits forem feitos, sai de `main`. |
| Regex | `feat/illustrations`: OK. `ui/feat/illustrations`: OK. `guilhermebittelbrunn/cycle-3-tarefas`: inválida. |

Título de PR sugerido: `feat(ui): add scene components, pillar icons and the illustration registry`. Há remoto
(`origin`, GitHub); o push só acontece com o "sim" do usuário, no fim do `/review`.

## Achados

### 🔴 Bloqueante

Nenhum.

### 🟡 Atenção

| Onde | Problema | Ação |
|------|----------|------|
| `specs/illustrations.md` (corte mínimo) | Entrega parcial: avatar, 32 cenas e 4 telas não existem (D224). O item "registro dos prompts usados" também está só pela metade, porque os prompts do README ainda não foram usados. | Registrado. A spec continua aberta (Q93); ver "Para a próxima `/spec --sync`". |
| `app/(onboarding)/questions.tsx:73` | O `key={question.id}` remonta a tela a cada pergunta. Sem imagem isso é igual ao de antes. Com a imagem `questionnaire` ligada, o `SceneBackdrop` remonta junto e pode piscar entre perguntas (a imagem some até carregar de novo). | Não mudei: mexer no `key` muda o comportamento da F2 (rolagem volta ao topo). Vai para o `/test` (V3). |

### 🟢 Sugestão

| Onde | Observação | Ação |
|------|------------|------|
| `assets/README.md:3` | Dizia que a pasta tem fontes; as fontes vêm dos pacotes `@expo-google-fonts`. | Corrigido. |
| `assets/README.md:141-146` | O `cwebp -resize` estica a imagem que não vem na proporção certa, e o `ls -l` mostra bytes, não KB. | Corrigido: aviso de recortar antes e limites em bytes. |
| `assets/README.md:162-164` | "Descarte no fim" não dizia onde nem que confirmar abre um ciclo novo. | Corrigido: "Descartar respostas novas" nos Ajustes. |
| `src/ui/tokens.ts:78` | `ONBOARDING_SCENE_ASPECT_RATIO` não tem consumidor; o fundo usa `cover` em tela cheia. | Sem ação. A proporção 9:16 é do guia (R201) e a constante não custa nada. |
| `src/ui/components/Scene.tsx:72-75` | A faixa nasce sem altura mínima e cresce depois do primeiro `onLayout`, um salto de layout no primeiro quadro. | Sem ação; já está no 🔒 do handoff. |
| `src/features/insight/RateList.tsx:78` | A lista por semana ganhou o `View` `name` em volta do rótulo, sem ícone. O layout é equivalente (linha, `flexShrink: 1`, mesmo alinhamento). | Sem ação; confirmar no `/test` (V4). |
| `.gitignore:50` | O comentário cita "/test (F8)". Segue o padrão do próprio arquivo ("(F7)", "evidência visual do /test"). | Sem ação. |

### ✅ OK

- **Fallback sem imagem.** `QuestCard.tsx:42-49`: com `scene` nulo, o card é `<Card style={undefined}>` e o mesmo
  `AppText` de antes; `Card.tsx:11` monta `[styles.card, undefined]`, idêntico ao `<Card>` anterior. `Screen.tsx:34`:
  sem `backdrop`, o filho a mais é `null`. `IllustratedScreen.tsx:10` não acrescenta `View`. Hoje e as 5 rotas do
  onboarding renderizam o JSX de antes.
- **`Image` do RN no web.** `Scene.tsx:129`: `width`/`height` de 100% junto do `absoluteFill`, nas duas imagens.
- **Toque.** `pointerEvents: "none"` em toda camada decorativa (`Scene.tsx:127`, `:135`; `Screen.tsx:50`).
- **Acessibilidade.** Imagem, vinheta, rampa e véu dentro de `View` com `accessible={false}`,
  `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"` e `aria-hidden`
  (`Scene.tsx:21-26`). Ícone sem rótulo fica escondido; com `accessibilityLabel` vira `role="image"`
  (`PillarIcons.tsx:28-35`). Nenhuma tela usa o ícone sozinho hoje; quando usar, o rótulo vem de `pillars.<id>`,
  que existe nos dois idiomas. O nome da quest continua texto.
- **Ids de gradiente** únicos por instância e válidos em `url(#…)` (`Scene.tsx:29-31`).
- **Ícones próprios.** 7 desenhos em `Rect`, `Circle` e `Path` com coordenadas próprias, `viewBox` 24 e traço 2, no
  molde de `TabIcons.tsx`. Busca pelos `d` em `node_modules/.pnpm`: nenhuma ocorrência. O raio e a lua crescente têm a
  topologia comum dessas formas, mas números diferentes dos pacotes conhecidos.
- **`images.d.ts`.** O Expo não declara `*.png` nem `*.webp` (`node_modules/expo/types/`). O
  `expo-router/build/ts-declarations/assets.d.ts` declara `*.png` com o mesmo tipo (`ImageSourcePropType`); testei as
  duas declarações juntas num `tsconfig` temporário e o `tsc` passou sem erro.
- **Testes do registro no CI vazio.** `scenes.test.ts:40-43` ignora arquivo com ponto e trata pasta ausente como
  vazia; com só `.gitkeep` os 4 testes de arquivo não têm o que conferir. `Object.hasOwn` evita `constructor.webp`.
- **README.** Os 32 ids batem com o `QUEST_CATALOG` (script desta revisão); as 4 telas e o avatar têm caminho,
  tamanho e prompt. Nenhuma obra, personagem, estúdio, artista ou "Life Reset" (busca por nomes conhecidos e por
  "in the style of"). "Anime semi-realista" é o estilo do `PRODUCT-SPEC.md` § Ilustrações, não uma obra.
- **Registro.** As 32 chaves de `QUEST_SCENES` são os ids do catálogo; `Record<QuestId, …>` faz o `tsc` acusar quest
  nova sem linha.
- **Camadas.** `src/ui` não importa o motor nem features; o mapa `Pillar → ícone` e o registro ficam em
  `src/features/illustrations`. `RateList` importa `PillarIcon` de outra feature, sem ciclo.
- **Comentários.** Os 5 comentários novos explicam restrição externa ou workaround (`Scene.tsx:28`, `:128`;
  `PillarIcons.tsx:36`; `scenes.ts:12`; `scenes.test.ts:39`). Nenhuma referência ao fluxo no código.
- **Sem módulo nativo, dependência, migration ou chave de i18n.** `package.json` igual ao checkpoint.
- **`.gitignore`** ignora `assets/illustrations/__qa__/`.
- **Tokens.** Nenhum hex novo; cores por `colors.surface`/`colors.background` com opacidade.

## Correções aplicadas

| Arquivo | Mudança |
|---------|---------|
| `assets/README.md:3-4` | A pasta tem ícones e ilustrações; as fontes vêm dos pacotes `@expo-google-fonts`. |
| `assets/README.md:141-146` | Recortar antes de converter (o `-resize` estica) e limites em bytes para ler no `ls -l`. |
| `assets/README.md:162-164` | Como ver as telas do onboarding sem abrir um ciclo novo. |
| `docs/PENDING.md` | Item novo "Gerar as ilustrações e ligar cada uma no registro" (P13) e o item das skills de design com o "quando" em "antes de gerar as ilustrações". |

Nenhuma mudança em código.

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `ScreenProps.backdrop` (opcional) | Só `IllustratedScreen`. Os outros usos de `Screen` não passam a prop. |
| `QuestCardProps.scene` (opcional) | Só `app/(tabs)/today.tsx:210`. |
| `IllustratedScreen` | As 5 rotas do onboarding. |
| `PillarIcon` | `app/(onboarding)/result.tsx:71`, `src/features/insight/RateList.tsx:80`. |
| Barril `src/ui/index.ts` | 3 `export *` novos; nenhum nome colide com os existentes (`tsc` limpo). |

## Verificar no `/test`

Receita da imagem de teste: a do `develop/handoff.md` § "A verificar no `/test`", com a correção do T8 (`uri`
inexistente em vez de PNG inválido).

| # | O quê | Repro |
|---|-------|-------|
| V1 | Contagem da suíte: handoff diz 974 antes e 981 depois (7 novos). | `pnpm test`; conferir `Tests 981 passed` e `pnpm exec vitest run src/features/illustrations` com 7. |
| V2 | Guardas de arquivo (T9, T10) pegam o erro. | Passos T9 e T10 do plano; apagar os arquivos e restaurar o registro no fim. |
| V3 | Fundo do questionário não pisca ao trocar de pergunta. | Ligar `questionnaire: qaScreen`, responder 3 perguntas em 390 × 844 e observar se a imagem some entre elas. |
| V4 | Lista "por semana" do Insight igual à da F5. | Com um dia fechado, comparar a lista por semana com a da F5 (sem ícone, rótulo cortado com reticências igual). |
| V5 | Faixa 2,5:1 e contraste do nome (T5, T6) em 390 e 375, pt-BR e en. | `water` e `balanced_meal` ligados a `qaCard`. |
| V6 | Fundo parado ao rolar e rodapé opaco (T7). | `health: qaScreen`. |
| V7 | Falha de carga no card (T8). | `water: { uri: "/qa-missing-scene.webp" }`; card de "Beber água" sem faixa. |
| V8 | Botões do card com 44 pt ou mais com a faixa (T13). | Medir no DOM com `water` ligado. |
| V9 | Limpeza (T15). | `cmp` do registro, `__qa__/` apagada, `git status --porcelain assets/` só com README e `.gitkeep`. |

🔒 Só no iPhone, sem mudança em relação ao handoff: WebP no Expo Go, gradientes do `react-native-svg` nativo,
rolagem com 7 imagens, nitidez a 3x, leitura no iPhone SE sob luz do dia, a faixa no primeiro quadro e a imagem de
fundo cobrindo a área da barra de status (o `SafeAreaView` aplica padding e o fundo é absoluto).

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Componentes de cena e ícones sem teste unitário | Fora de escopo (telas e componentes não têm teste unitário na v1). O `/test` cobre T1 a T8. |
| Nenhum teste confere a proporção da imagem (2,5:1 ou 9:16) | Aberta. Ler as dimensões de WebP sem dependência nova dá trabalho; o README pede o tamanho e o `/test` mede a faixa. Vale reabrir quando as imagens chegarem. |
| Nenhuma regra nova do motor | N/A. |

## Decisões em aberto

| # | Decisão | Recomendação |
|---|---------|--------------|
| R1 | Mover o `key={question.id}` para dentro do conteúdo, para o fundo não remontar a cada pergunta. | Só se o V3 mostrar a piscada. Exige recolocar a rolagem no topo de outro jeito. |
| Q86 a Q93 | Fallback liso, as 4 telas, gerador, limites de peso, opacidade do véu, avatar, cena no plano, spec aberta. | Seguem como o plano adotou. |

## Para a próxima `/spec --sync`

Não editei `specs/`. A próxima sincronização deve:

- marcar "Ícones vetoriais dos 7 pilares" e "Componente que aplica imagem + gradiente/vinheta" como entregues,
  depois do `/test`;
- manter desmarcados a folha do avatar, as 32 cenas e as 4 telas, e também o registro dos prompts "usados": o
  README tem os prompts propostos, que só viram "usados" na P13. A spec fica no backlog (Q93), sem mover para
  `docs/features/illustrations/spec.md`;
- acrescentar `app`, `config` e `claude` em `area` (registro em `src/features/illustrations`, rotas, `.gitignore`,
  `AGENTS.md`);
- acrescentar ao `contends_on` `src/ui/tokens.ts`, `src/ui/components/Screen.tsx`, `src/ui/components/QuestCard.tsx`,
  `app/(tabs)/today.tsx`, as 5 rotas de `app/(onboarding)/` e `src/features/insight/RateList.tsx`;
- corrigir "Situação" e "O que já existe": a F3 entregou card liso, sem gradiente nem ícone (Q86);
- responder a pergunta da ferramenta com "decidir na P13" (Q88).

## Pendências manuais

P13 gravada em `docs/PENDING.md` ("Gerar as ilustrações e ligar cada uma no registro"), no formato do arquivo, com
o passo a passo copiável, o porquê, o que fica aberto sem ela e como conferir. O item das skills de design passou a
"antes de gerar as ilustrações". P1 continua aberta.

## Gates

| Comando | Resultado |
|---------|-----------|
| `pnpm check` | Biome: "Checked 296 files in 111ms. No fixes applied." (segunda rodada, depois das correções) |
| `pnpm typecheck` | `tsc --noEmit` sem erro. |
| `pnpm test` | Não rodado aqui (é do `/test`). |

As correções desta revisão foram só em markdown, que o Biome não lê; os dois gates foram rodados de novo depois
delas, com o mesmo resultado.

## Plano de commits

Mensagens em inglês, cada uma terminando com
`Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>`. Os commits 92 a 102 vêm depois dos 91
anteriores (o plano mais recente está em `docs/features/backup-settings/review/review.md`).

### Correções nos commits anteriores

Os arquivos abaixo têm agora trechos da F8. Os commits que os pegavam do working tree passam a pegá-los pelo
checkpoint da feature dona, com `bash .context/checkpoints/stage.sh <checkpoint> <arquivos>`. Conferido por hash:
`Screen.tsx` e as rotas `health`, `if-then`, `plan-review` e `result` são iguais do `03` ao `08`; `QuestCard.tsx`, do
`04` ao `08`; `tokens.ts`, `src/ui/index.ts` e `RateList.tsx`, do `06` ao `08`; `questions.tsx`, `today.tsx`,
`AGENTS.md` e `docs/PENDING.md` mudaram na F7 e são pegos no `08`.

| Commit | Antes | Agora |
|--------|-------|-------|
| 26 (F2) | `git add src/ui/components/Screen.tsx` | `stage.sh 03-onboarding-questionnaire src/ui/components/Screen.tsx`. |
| 29 (F2) | `stage.sh 03-onboarding-questionnaire` de `useOnboardingGate.ts`, `_layout.tsx`, `questions.tsx`, `usePlanText.ts`, `useConfirmOnboarding.ts` e `app/_layout.tsx`; o resto da lista explícita por `git add` | acrescentar ao mesmo `stage.sh 03-onboarding-questionnaire` `"app/(onboarding)/health.tsx" "app/(onboarding)/if-then.tsx" "app/(onboarding)/plan-review.tsx" "app/(onboarding)/result.tsx"`; o resto continua por `git add`. |
| 38 (F3) | `stage.sh 04-today-screen src/ui/index.ts`; o resto por `git add` | acrescentar `src/ui/components/QuestCard.tsx` ao `stage.sh 04-today-screen`; `StatTile.tsx`, `SegmentBar.tsx`, `IconButton.tsx` e `ChevronIcons.tsx` por `git add`. |
| 59 (F5) | `git add src/ui/components/RadarChart.tsx src/ui/tokens.ts` | `stage.sh 06-insight-profile src/ui/tokens.ts`; `git add src/ui/components/RadarChart.tsx`. |
| 60 (F5) | `git add src/ui/components/CalendarGrid.tsx src/ui/index.ts` | `stage.sh 06-insight-profile src/ui/index.ts`; `git add src/ui/components/CalendarGrid.tsx`. |
| 61 (F5) | `src/features/insight/` (8 arquivos) e `app/(tabs)/insight.tsx` | `stage.sh 06-insight-profile src/features/insight/RateList.tsx`; os outros 7 arquivos da pasta e `"app/(tabs)/insight.tsx"` por `git add` com lista explícita (sem a pasta). |
| 86 (F7) | `git add` da lista, com `"app/(onboarding)/questions.tsx"` | `stage.sh 08-backup-settings "app/(onboarding)/questions.tsx"`; o resto por `git add`. |
| 87 (F7) | `git add` dos três arquivos | `stage.sh 08-backup-settings "app/(tabs)/today.tsx"`; `useBackupReminder.ts` e `BackupReminder.tsx` por `git add`. |
| 89 (F7) | `git add docs/ARCHITECTURE.md docs/PENDING.md` | `stage.sh 08-backup-settings docs/PENDING.md`; `git add docs/ARCHITECTURE.md`. |
| 90 (F7) | `git add AGENTS.md` | `stage.sh 08-backup-settings AGENTS.md`. |

Os outros commits não mudam. Nenhum commit anterior adiciona uma pasta que inclua arquivo novo da F8: as pastas
`src/features/illustrations/` e `assets/illustrations/` são novas, e `src/ui/components/`, `src/ui/icons/` e
`assets/` sempre entraram por lista explícita. O `.gitignore` não aparece nos commits 1 a 91.

### Commits da F8

Antes do commit 92: `git diff --cached --stat` vazio. Todos os arquivos da F8 entram pelo working tree com
`git add`, por cima dos commits anteriores.

| # | Mensagem | `git add` |
|---|----------|-----------|
| 92 | `feat(ui): add scene banner, scene backdrop and illustrated screen` | `src/ui/tokens.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/IllustratedScreen.tsx`, `src/ui/components/Screen.tsx` |
| 93 | `feat(ui): show the quest scene on the quest card` | `src/ui/components/QuestCard.tsx` |
| 94 | `feat(ui): add pillar icons` | `src/ui/icons/PillarIcons.tsx`, `src/ui/index.ts` |
| 95 | `feat(app): add the illustration registry with file name and size guards` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/images.d.ts`, `src/features/illustrations/__tests__/scenes.test.ts` |
| 96 | `feat(app): wire quest and onboarding scenes into today and onboarding` | `"app/(tabs)/today.tsx"`, `"app/(onboarding)/questions.tsx"`, `"app/(onboarding)/health.tsx"`, `"app/(onboarding)/if-then.tsx"`, `"app/(onboarding)/plan-review.tsx"` |
| 97 | `feat(app): show pillar icons on the profile result and insight rates` | `src/features/illustrations/PillarIcon.tsx`, `"app/(onboarding)/result.tsx"`, `src/features/insight/RateList.tsx` |
| 98 | `docs(assets): add the illustration guide and empty scene folders` | `assets/README.md`, `assets/illustrations/quests/.gitkeep`, `assets/illustrations/onboarding/.gitkeep`, `assets/illustrations/reference/.gitkeep` |
| 99 | `chore(config): ignore temporary QA images for illustrations` | `.gitignore` |
| 100 | `docs(claude): document scene components and the illustration registry` | `AGENTS.md` |
| 101 | `docs(docs): add the pending item to generate the illustrations` | `docs/PENDING.md` |
| 102 | `docs(features): illustrations` | `docs/features/illustrations/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md` e o que o `/test` gravar em `test/`) |

Notas sobre o plano:

- `result.tsx` vai inteiro no 97, com a troca para `IllustratedScreen` junto dos ícones (`git add -p` não roda no Bash
  dos agents). O 97 depende do 96 só pela ordem; o arquivo compila sozinho.
- O barril (`src/ui/index.ts`) entra no 94 com os três `export *`; nada importa os componentes novos pelo barril.
- Arquivos que esta revisão alterou e o commit de cada um: `assets/README.md` no 98; `docs/PENDING.md` no 101;
  `review/review.md` e `STATE.md` no 102.
- Depois do merge: nada a instalar (sem dependência nova).
- Antes do 102, varrer `docs/features/illustrations/` por dado sensível. Varredura feita nesta revisão (`rg` por
  token, senha, peso, frequência cardíaca, e-mail, chave de API): nenhum dado sensível; os resultados foram só a
  palavra "tokens" do design system.

Commits realizados: _(o orquestrador preenche)_
