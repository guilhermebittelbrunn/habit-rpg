# Revisão: arte nos avisos da Hoje, no check-in e na revisão

Rodada autônoma do `/cycle`, sem o usuário na tela. Nenhuma branch criada ou renomeada, nada commitado, índice
intocado (`git diff --cached --stat` continua com os 3 renames de antes). O working tree tem três features sem
commit; esta revisão cobre só os arquivos da `art-today-states`. A `quantity-progress` tem revisão própria
(`docs/features/quantity-progress/review/review.md`).

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v2`, fora do padrão (o regex reprova). Sem remoto (`git ls-remote --heads origin` vazio) e sem commit próprio (aponta para `3f0689d`) |
| Proposta | `feat/water-amounts-and-character-art`: cobre as três features do mesmo working tree (`quantity-progress`, esta e a `art-character-identity`). Sem `project` porque o diff junta `engine`, `data`, `ui`, `app`, `i18n` e `assets`. Passa no regex |
| Base | `main` |
| Ação | nenhuma nesta rodada. Antes do primeiro commit, `git branch -m feat/water-amounts-and-character-art`. Substitui o `feat/quantity-progress` proposto na revisão anterior, que só cobria uma das três |

## Achados

| Sev. | Arquivo:linha | Problema | Ação |
|------|---------------|----------|------|
| 🟡 | `src/features/review/reviewScene.ts:12` | O JSDoc de `REVIEW_SCENE_QUEST` dizia que a revisão usa a cena de `plan_day`. Com a mudança, a abertura usa `review_intro`; `plan_day` fica na faixa do resultado e no fallback da abertura | corrigido |
| 🟢 | `src/features/review/reviewScene.ts:18` | `Partial<Record<ExtraArt, SceneSource>>` escrito por extenso, enquanto `scenes.ts` já tinha o alias `ExtraArtSources` (privado) para as funções novas | corrigido: `ExtraArtSources` exportado (`scenes.ts:246`) e usado aqui; saem dois imports de tipo |
| 🟢 | `src/features/today/EnergySheet.tsx:63` | O `EnergyIcon` só volta quando a entrada do registro é `null`. Se o retrato falhar ao carregar, o `CroppedImage` desenha um círculo liso e as três opções ficam iguais, salvo pelo rótulo | aberto. A ATS-D7 aceita esse comportamento (cada componente trata a própria falha) e o rótulo continua legível. Cobrir exigiria mudar o `CroppedImage`, fora do escopo. Vai para o `/test` |
| 🟢 | `src/features/today/TodayNotices.tsx:51` | Se `rescue.webp` falhar ao carregar, a miniatura fica lisa em vez de voltar à cena da quest | sem ação: antes, a falha da cena da quest dava o mesmo quadrado liso (ATS-D7) |
| 🟢 | `src/features/today/TodayAllDoneScene.tsx:8` | Repete o padrão `failed` + `SceneImage` + moldura que `SceneThumb` e `SceneHero` já têm | sem ação: componente de feature por decisão do plano (ATS-D3); se a `art-milestones` precisar do mesmo formato, ele sobe para `src/ui` |

Nada bloqueante.

### Divergência em relação à spec

A tabela de impacto da spec previa "rótulo de acessibilidade de cada arte" no i18n. O plano decidiu tratar as sete
artes como decorativas, escondidas do leitor de tela como todas as ilustrações do app (ATS-Q4, ATS-D6), e nenhuma
chave entrou. O resto do corte mínimo foi entregue: as sete artes nos cinco lugares, com fallback por entrada
`null`.

### Conferido e conforme

- Fronteiras: nada em `src/engine`, `src/data` ou `src/health`. As telas chamam helpers de `src/features`, sem
  regra de negócio.
- Nenhum hex, tamanho ou espaçamento solto: `ENERGY_PORTRAIT_SIZE` (`src/ui/tokens.ts:166`), `NOTICE_THUMB_SIZE`,
  `QUEST_SCENE_ASPECT_RATIO`, `radius.lg` e `colors.surface`.
- Nenhuma string de UI nova. As imagens usam `hiddenFromAccessibility` (`Scene.tsx:21`), inclusive o quadro do
  `TodayAllDoneScene`.
- Nenhum módulo nativo novo: `Image` do React Native e componentes que já existiam.
- Comentários novos explicam o porquê e não citam o fluxo de agents.
- Assets: os sete arquivos são idênticos aos originais de `docs/design/scenes/extras/` (`cmp`), todos abaixo de
  100 000 B. `find` em `assets/illustrations/{quests,onboarding,extras}` conta 45 `.webp` somando 2 151 416 B, os
  números que o `assets/README.md` cita.
- `allDone` (`app/(tabs)/today.tsx:88`) exige aba A fazer, `board.fullDay` e hoje. `board.fullDay` só é verdadeiro
  com todas as quests em `done` (`src/engine/progression/board.ts:109`), então "tudo pulado" e dia passado ficam só
  com texto, como o plano pede.
- Abri `review_intro` e `energy_normal` para conferir foco e recorte (o handoff tinha olhado `hard_day`, `rescue`,
  `energy_low` e `energy_high`): o rosto de `review_intro` fica perto de 50% da largura e o de
  `energy_normal` cabe no recorte `{ x: 0.15, y: 0, size: 0.7 }`. Leitura da imagem, não da tela.

## Correções aplicadas

- `src/features/review/reviewScene.ts`: JSDoc de `REVIEW_SCENE_QUEST` reescrito para o uso atual (faixa do
  resultado e fallback da abertura); parâmetro de `reviewIntroScene` tipado com `ExtraArtSources`.
- `src/features/illustrations/scenes.ts:246`: `ExtraArtSources` passa a ser exportado.
- `docs/PENDING.md`: item ATS-P1 em "Aberto", logo depois do item da `quantity-progress`.

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `EXTRA_ART_NAMES` / `EXTRA_ART` (+7 entradas) | `scenes.ts` (`celebrationScene`, `hasTierPortrait`, `characterPortrait`, `characterAvatar` só leem chaves próprias) e `scenes.test.ts` (lista exata e testes de pasta). Nenhum outro arquivo itera o registro |
| `extraScene`, `extraSceneOr`, `rescueNoticeScene`, `energyPortrait`, `EXTRA_SCENE_FOCUS`, `ENERGY_PORTRAIT_CROP`, `SceneArt`, `ExtraArtSources` | novos; usados por `TodayNotices.tsx`, `EnergySheet.tsx`, `TodayAllDoneScene.tsx` e `reviewScene.ts` |
| `REVIEW_SCENE_QUEST` | inalterado; continua em `src/features/review/ReviewBand.tsx:4` (faixa do resultado, `app/review/result.tsx`) |
| `reviewIntroScene` | `app/review/index.tsx:35` |
| `TodayNotices`, `EnergySheet` | só `app/(tabs)/today.tsx`; as props não mudaram |
| `TodayAllDoneScene` | só `app/(tabs)/today.tsx:242` |
| `ENERGY_PORTRAIT_SIZE` | só `EnergySheet.tsx` |

`Notice`, `OptionRow`, `SceneThumb`, `SceneImage`, `CroppedImage` e `CelebrationBackdrop` não mudaram; os outros
usos deles ficam iguais.

## Verificar no `/test`

Nada abaixo foi medido nesta revisão. Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`. Relógio pelo
init script com `hrpgClockOffsetMs` no `localStorage`, como na `today-visual` e na `review-polish`.

1. **Dia difícil (T1).** Onboarding até o Dia 1; na folha de check-in, "Baixa". Esperado: aviso "Hoje vale o
   mínimo" com a miniatura `hard_day` de 56 pt à esquerda, rosto e caneca visíveis no recorte (foco `x: 0.6`).
   "Voltar ao plano normal" tira o aviso. No SE, o texto ao lado quebra sem cortar.
2. **Folha de energia (T2).** Abrir pelo selo do cabeçalho. Esperado: três retratos redondos de 56 pt com o rosto
   inteiro; a marcada mantém a borda laranja. No SE, medir a altura da folha: o plano estima perto de 420 pt contra
   um teto de cerca de 600 pt (`SHEET_MAX_HEIGHT_RATIO` 0,9), sem rolagem. Conferir que cada linha cresceu para
   cerca de 74 pt.
3. **Resgate (T3).** Concluir a água no Dia 1 e adiantar o relógio 3 dias (Dia 4). Esperado: "RESGATE · BEBER
   ÁGUA" com a miniatura `rescue`; o botão grava a versão mínima e o aviso some. Com duas quests em resgate, as
   duas miniaturas são iguais e só o eyebrow diferencia (efeito aceito na ATS-Q3).
4. **Dia completo (T4).** Concluir todas as quests de hoje, fechar a celebração e ficar na aba A fazer. Esperado:
   cena `all_done` 3:2 inteira, raio `lg`, com "Tudo feito por hoje." embaixo. No web, ver se a imagem aparece já
   no primeiro quadro: o `SceneBackdrop` precisou de `defaultSource` por isso (`Scene.tsx:186`), e o `SceneImage`
   usado aqui não tem. Contraprovas sem cena: aba Feitas no mesmo dia; ontem completo, aba A fazer ("Nada pendente
   neste dia."); hoje com tudo pulado.
5. **Abertura da revisão (T5).** Adiantar o relógio para o Dia 8 com a semana 1 sem revisão. Esperado: fundo
   `review_intro` com o véu `graduation` e o texto legível por cima; o rosto fica no centro (foco padrão). "Começar a
   revisão": a faixa do resultado continua com `plan_day`.
6. **Fallback sem arte (T6).** Copiar `src/features/illustrations/scenes.ts` para
   `.context/art-today-states/scenes.ts.qa-backup`, trocar as sete entradas novas de `EXTRA_ART` por `null`
   (`hard_day` a `energy_high`) e recarregar. Esperado: aviso de dia difícil só com texto e sem coluna de imagem;
   resgate com a cena da água; aba A fazer do dia completo só com o texto; revisão com `plan_day`; folha com os
   ícones vetoriais de 22 pt e linhas de volta a cerca de 52 pt. O Biome do hook pode apagar os sete imports sem
   uso: restaurar do backup, não à mão, e conferir com `git diff --stat` que o arquivo voltou igual. O `pnpm test`
   falha nesse estado por causa do teste de pasta, o que é esperado.
7. **Falha de carga do `all_done`.** Com o backup feito, trocar só `all_done: allDoneArt` por
   `all_done: { uri: "missing.webp" }` e chegar ao dia completo. Esperado: nenhum quadro vazio, só o texto. Repetir
   com `energy_low: { uri: "missing.webp" }` e registrar o que aparece na opção "Baixa" (o esperado pelo código é
   um círculo liso, não o ícone; achado 🟢 acima). Restaurar do backup.
8. **Leitor de tela (T7).** No DOM, as imagens novas com `aria-hidden` e fora da árvore de acessibilidade; cada
   opção da folha anunciada pelo `accessibilityLabel` de sempre ("Energia Baixa"; em en, "Low energy").

Só no iPhone: nitidez a 3x, VoiceOver e rolagem da Hoje com a cena. Ficam 🔒 e na pendência ATS-P1 do
`docs/PENDING.md`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| O desenho de cada ramo do fallback (aviso sem `leading`, `EnergyIcon`, `TodayAllDoneScene` nulo) não tem teste unitário | fora de escopo: telas não têm teste unitário (AGENTS.md § Testes); a escolha da fonte está testada em `scenes.test.ts` e `reviewScene.test.ts`, e o desenho vai para o item 6 acima |
| Falha de carga de imagem | fora de escopo: comportamento dos componentes de `src/ui`, que esta feature não mudou; item 7 acima |
| Regras novas do motor | não se aplica: o motor não mudou |

Por leitura, os seis testes novos de `scenes.test.ts` e os dois de `reviewScene.test.ts` são nomeados pela regra e
cobrem arte presente, entrada `null` e entrada ausente (`{}`). A suíte não foi rodada nesta revisão; o handoff
registrou 1469 testes passando antes das duas correções acima, que não mudam comportamento.

## Decisões em aberto

- **Branch.** Renomear para `feat/water-amounts-and-character-art` antes do primeiro commit (vale para as três
  features). Recomendação: aceitar.
- **ATS-Q1 a ATS-Q6.** Seguem com a opção adotada no plano. A que mais pode incomodar no uso é a ATS-Q3 (a mesma
  arte para todo resgate). Recomendação: manter e rever depois da passada do `/test`.
- **Retrato que falha ao carregar.** Cair no `EnergyIcon` pediria um `onError` com fallback no `CroppedImage`.
  Recomendação: não fazer agora; os assets são empacotados pelo Metro e a falha é improvável.
- **Ajustes visuais do `/test`.** Se o `/test` mudar `EXTRA_SCENE_FOCUS` ou `ENERGY_PORTRAIT_CROP`, o patch salvo
  para os commits (abaixo) fica velho e precisa ser gerado de novo antes de a `art-character-identity` mexer em
  `scenes.ts`.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check` → código 0. `Checked 428 files ... No fixes applied.` e `Found 1 info.` A info é
  `lint/complexity/useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`, arquivo que esta feature não toca.
- `pnpm typecheck` → código 0.
- `pnpm test` não rodado (é do `/test`).

## Plano de commits

Este bloco vem **depois** dos 12 commits da `quantity-progress` e antes dos da `art-character-identity`.

### Como separar os hunks

`scenes.ts` e `scenes.test.ts` vão receber as mudanças da `art-character-identity` antes de qualquer commit, e o
`git add -p` interativo não está disponível. Por isso congelei agora o diff desta feature, contra o `HEAD`
(`3f0689d`), em `.context/art-today-states/` (pasta ignorada pelo git, dentro do workspace):

- `tracked.patch`: os 9 arquivos rastreados desta feature (`tokens.ts`, `scenes.ts`, `scenes.test.ts`,
  `reviewScene.ts`, `TodayNotices.tsx`, `EnergySheet.tsx`, `app/(tabs)/today.tsx`, `app/review/index.tsx`,
  `assets/README.md`). Conferido num índice temporário: `git read-tree HEAD` + `git apply --cached` aplica limpo
  (9 arquivos, 214 inserções, 28 remoções).
- `pending.patch`: só o hunk do ATS-P1 em `docs/PENDING.md`. `git apply --reverse --check` confirma que bate com o
  working tree.

Cada commit prepara o índice com `git apply --cached --include='<caminho>' .context/art-today-states/tracked.patch`
(um `--include` por arquivo); arquivo novo entra com `git add <caminho>`. A `quantity-progress` não toca nenhum
desses 9 arquivos, então o patch aplica igual depois dos commits dela.

Ajuste no plano da `quantity-progress`: o commit 11 dela leva "o trecho restante" de `docs/PENDING.md`, que agora
inclui o ATS-P1. Nesse commit, prepare com `git add docs/PENDING.md && git apply --cached --reverse
.context/art-today-states/pending.patch`, para o ATS-P1 ficar de fora.

Antes de cada commit: `git diff --cached --stat` só com os arquivos da linha. Depois: `git show --stat --oneline
HEAD` contra a lista. Ao fim do bloco, `git diff HEAD -- <os 9 arquivos>` só pode mostrar mudanças da
`art-character-identity`.

| # | Mensagem | Arquivos | Como preparar |
|---|----------|----------|---------------|
| 1 | `feat(assets): add the Today state and energy art` | `assets/illustrations/extras/hard_day.webp`, `rescue.webp`, `all_done.webp`, `review_intro.webp`, `energy_low.webp`, `energy_normal.webp`, `energy_high.webp` | `git add` nos 7 |
| 2 | `feat(ui): add the energy portrait size token` | `src/ui/tokens.ts` | `--include='src/ui/tokens.ts'` |
| 3 | `feat(app): register the Today state and energy art with fallbacks` | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts` | `--include` nos 2 |
| 4 | `feat(app): show the art in the hard-day and rescue notices` | `src/features/today/TodayNotices.tsx` | `--include` |
| 5 | `feat(app): show the energy portraits in the check-in sheet` | `src/features/today/EnergySheet.tsx` | `--include` |
| 6 | `feat(app): show the all-done scene on the empty to-do tab` | `src/features/today/TodayAllDoneScene.tsx`, `app/(tabs)/today.tsx` | `git add` no novo; `--include='app/(tabs)/today.tsx'` |
| 7 | `feat(app): open the weekly review with its own art` | `src/features/review/reviewScene.ts`, `src/features/review/__tests__/reviewScene.test.ts`, `app/review/index.tsx` | `--include` nos 2 rastreados; `git add` no teste novo |
| 8 | `docs(assets): list the Today state and energy art` | `assets/README.md` | `--include='assets/README.md'` |
| 9 | `docs(docs): add the manual check of the Today state art` | `docs/PENDING.md` (só o ATS-P1) | `git apply --cached .context/art-today-states/pending.patch` |
| 10 | `docs(features): art-today-states` | `docs/features/art-today-states/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`; o `test/` entra se o `/test` rodar antes) | `git add docs/features/art-today-states/` |

Cada mensagem termina com a linha `Co-Authored-By` da sessão. Varri o conteúdo do commit 10: nenhum token, senha ou
dado de saúde real.

Título de PR sugerido para a branch inteira (as três features): `feat(app): water amounts on the today card and
character and state art`. Remoto `origin` existe; push só depois de todos os commits, com o "sim" do usuário.

Commits realizados: (preenchido pelo orquestrador)
