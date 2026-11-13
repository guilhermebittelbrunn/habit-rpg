# Revisão: retratos do personagem (avatar, faixas, classes e boas-vindas)

Rodada autônoma do `/cycle`, sem o usuário na tela. Nenhuma branch criada ou renomeada, nada commitado. O índice
real continua com os 3 renames da auditoria e nada mais (`git diff --cached --stat`). A revisão cobre só os arquivos
desta feature; a `quantity-progress` e a `art-today-states` têm revisão e `/test` próprios e não foram revistas de
novo. O plano de commits, no fim, cobre o working tree inteiro.

## Branch

| Campo | Valor |
|-------|-------|
| Atual | `guilhermebittelbrunn/cycle-command-v2`, reprovada pelo regex do padrão. Não protegida, aponta para `3f0689d` (`main` e `origin/main`), sem commit próprio e sem branch remota com esse nome |
| Proposta | `feat/water-amounts-and-character-art`, a mesma da revisão da `art-today-states`. Cobre as três features e os commits de documentação que vão junto. Sem `project` porque o diff junta `engine`, `data`, `ui`, `app`, `i18n`, `assets` e docs. Passa no regex |
| Base | `main` (`3f0689d`) |
| Ação | nenhuma nesta rodada. Antes do primeiro commit: `git branch -m feat/water-amounts-and-character-art` |

## Achados

| Sev. | Arquivo:linha | Problema | Ação |
|------|---------------|----------|------|
| 🟢 | `src/features/illustrations/__tests__/scenes.test.ts:183` | O título do teste que fixa a lista de `EXTRA_ART_NAMES` citava a celebração, a folha, as faixas e as artes da Hoje e da energia. A lista agora tem também o avatar e as 8 classes | corrigido: o título cita os dois grupos novos |
| 🟢 | `docs/PENDING.md:414` a `:418` | Item já feito da `illustrations` mandava gerar a "folha do avatar" e salvá-la em `assets/illustrations/reference/avatar.webp`. Esta feature trocou o cabeçalho do prompt no `assets/README.md` para "Folha do personagem (`extras/character_sheet.webp`)", e o README deixou de citar o caminho antigo. O arquivo nunca existiu no repo (a pasta só tem `.gitkeep`); a folha está em `extras/character_sheet.webp` | corrigido: o passo cita a folha do personagem e o caminho onde ela está |
| 🟢 | `docs/SCREENS.md:69`, `:84`, `:89`, `:113` | As linhas de `LevelUp`, `Welcome`, `Result` e `Profile` mudaram de conteúdo, mas a coluna "Spec" não citava esta feature | corrigido: `art-character-identity` na coluna das quatro |
| 🟢 | `src/features/profile/ProfileHeader.tsx:31` | O selo da classe é uma `View` com `accessible` e sem `accessibilityLabel`. O VoiceOver lê o texto dos filhos, mas o resultado no navegador e no iPhone não foi medido | sem ação; item 7 do "Verificar no `/test`" |
| 🟢 | `app/(onboarding)/welcome.tsx:26` | O fundo novo usa o `CelebrationBackdrop`, que desenha com `SceneImage` sem `defaultSource`. No web, o `SceneBackdrop` precisou dele para pintar no primeiro quadro (`src/ui/components/Scene.tsx:186`), e a `art-today-states` mediu um quadro vazio de cerca de 50 ms num caso parecido (achado A1). As boas-vindas são a primeira tela do app | sem ação; item 1 do "Verificar no `/test`". Se aparecer, o ajuste fica no `CelebrationBackdrop`, que também serve a revisão |

Nada bloqueante. O `/code-review` (esforço baixo, só os arquivos desta feature) não achou nada.

### Divergência em relação à spec

- A spec pede a classe "ao lado do nível" no Perfil. O selo ficou acima de "Nível N", na mesma coluna (ACI-Q8), para
  caber no iPhone SE sem mexer no grupo acessível do nível.
- A tabela de impacto da spec previa "rótulos de acessibilidade dos retratos". Os retratos ficaram decorativos, com o
  texto ao lado dizendo a mesma coisa (ACI-Q2), como na `art-today-states`. A única chave nova é o texto visível do
  selo.
- O resto do corte mínimo está no código: as 4 faixas ligadas, o fallback faixa → `avatar` → folha no avatar do
  Perfil, o retrato da classe no resultado e no Perfil e a arte `welcome` de fundo.

### Remoção de `SceneSky`, `CharacterFigure`, `welcomeArt.ts` e dos nove tokens

Está no escopo: a spec diz que o céu e a figura "saem das boas-vindas", e o plano decidiu apagar o que ficou sem uso
(ACI-Q4). Conferido com `git grep` e `grep -rn` depois da mudança: nenhum dos 9 tokens, nem `SceneSky`,
`CharacterFigure`, `welcomeArt`, `welcomeFigure`, `welcomeSky` ou `figureA11y`, aparece em `src`, `app`, `AGENTS.md`
ou `docs/*.md`. Sobram citações a `welcomeArt.ts` em `specs/art-character-identity.md:53` e `specs/BACKLOG.md:226`,
que descrevem o estado anterior à feature e saem quando o `/spec --sync` arquivar a spec. Os helpers de `Scene.tsx`
que os componentes apagados usavam (`useGradientId`, `veilStops`, `hiddenFromAccessibility`) continuam com outros
usuários (`CelebrationGlow`, `CelebrationBackdrop`, `CroppedImage`). O `react-native-svg` segue em uso por 10
arquivos. `HeroSpace` continua exportado e usado pela `LevelUpView`.

### Linhas da `art-today-states` alteradas no `assets/README.md`

São as duas que o plano listou: a frase de abertura (agora com as 5 telas do onboarding, o avatar, as faixas e as
classes) e a contagem de imagens. Conferi os números: `find assets/illustrations -name '*.webp' -not -path
'*/reference/*'` conta 59 arquivos, e a soma dos `stat` dá 2 829 684 B. No limite de peso, 32 × 100 KB + 5 × 250 KB +
22 × 100 KB = 6,65 MB, o que o texto diz. No plano de commits, a ATS entra com o texto dela (commit 21) e esta feature
muda as duas linhas no commit 31.

### Conferido e conforme

- Fronteiras: nada em `src/engine`, `src/data` ou `src/health`. O helper `classPortrait` e o `ClassPortrait` ficam em
  `src/features/illustrations`; as telas só compõem.
- Tokens: `CLASS_PORTRAIT_SIZE` e `CLASS_BADGE_SIZE` em `src/ui/tokens.ts`; espaçamentos por `space[]`. Nenhum hex.
- i18n: `profile.resetType` nos dois idiomas ("Tipo {{type}}" e "{{type}} type", na ordem de `profile.formed.meta`),
  `welcome.figureA11y` fora dos dois. O nome da classe vem de `resetTypes.<tipo>`, que já existia.
- As 14 artes são idênticas aos originais (`cmp` contra `docs/design/scenes/`) e ficam abaixo dos limites.
- `classPortrait(type: ResetType)` passa `type` para `pickScene` sobre as chaves de `ExtraArt`, então um tipo de reset
  sem nome em `EXTRA_ART_NAMES` não compila. O `classArt.test.ts` cobre a entrada `null`; o handoff mediu o teste
  reprovando com `seeker: null`.
- Nenhum módulo nativo novo. Os comentários novos explicam o porquê e não citam o fluxo.
- `ProfileHeader` só é usado em `app/(tabs)/profile.tsx`, que passa `profile.resetType`.

## Correções aplicadas

| Arquivo | O que mudou |
|---------|-------------|
| `src/features/illustrations/__tests__/scenes.test.ts` | título do teste da lista exata de artes extras cita o avatar e as classes |
| `docs/PENDING.md` | ACI-P1 em "Aberto", depois do ATS-P1; no item feito da `illustrations`, "folha do personagem" e `extras/character_sheet.webp` no lugar de "folha do avatar" e `reference/avatar.webp` |
| `docs/SCREENS.md` | `art-character-identity` na coluna Spec de `LevelUp`, `Welcome`, `Result` e `Profile` |

## Raio de impacto

| Símbolo | Consumidores |
|---------|--------------|
| `EXTRA_ART_NAMES` / `EXTRA_ART` (+9 nomes, `tier_1` a `tier_4` ligados) | `scenes.ts` (`hasTierPortrait`, `characterPortrait`, `characterAvatar`, helpers da ATS), `classArt.ts`, `scenes.test.ts`, `sceneImports.test.ts`, `classArt.test.ts` |
| `hasTierPortrait` passa a dar `true` nas 4 faixas | `LevelUpView.tsx:43` e `:78`: retrato inteiro da faixa e a frase "O personagem muda de visual." |
| `characterAvatar` (faixa → `avatar` → folha) | só `ProfileHeader.tsx:23` |
| `ONBOARDING_SCENE_NAMES` (+`welcome`) | `onboardingScene` em `if-then`, `health`, `journey-summary`, `questions`, `result`, `plan-review`, `OnboardingLoading`, todos com o nome da própria tela |
| `ProfileHeader` (prop `resetType` obrigatória) | só `app/(tabs)/profile.tsx:40` |
| `ProfileText.resetType` | só `ProfileHeader` |
| `CelebrationScreen` sem `hero` | só as boas-vindas deixam de passar `hero`; o espaço livre continua no layout |
| Remoções em `src/ui` | nenhum consumidor restante (seção acima) |

## Verificar no `/test`

Nada abaixo foi medido nesta revisão. Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`. Arquivo editado
para um teste vai antes para `.context/art-character-identity/<arquivo>.qa-backup` e volta do backup no fim, mesmo
quando algo falha, conferido com `cmp`.

1. **Boas-vindas (T1).** Navegador com dados limpos (perfil novo do `agent-browser`, sem OPFS), ou Ajustes →
   "Refazer o questionário" → confirmar. Esperado: a arte `welcome` cobre a tela, o rosto aparece no topo sob o véu
   leve, o texto e "Começar" ficam legíveis na faixa escura, o seletor de idioma continua no canto e nenhuma figura
   recortada aparece por cima. Recarregar a página e olhar o primeiro quadro: anotar se o fundo aparece já no
   primeiro quadro ou depois de um instante escuro (achado 🟢 acima). No SE, o texto inteiro, rolando se precisar.
   Toque duplo rápido em "Começar" abre a primeira pergunta uma vez só.
2. **Resultado com tipos diferentes (T2).** Responder com B2 no menor número de dias (ou S6 "Travo no básico") para
   cair em Starter. Esperado: card "Tipo de reset" com o retrato redondo `starter` de 56 pt à esquerda e
   "Iniciante" / "Starter" ao lado, com a frase quebrando sem cortar no SE. Refazer com respostas que não batem em
   nenhuma regra anterior para cair em Challenger e conferir o retrato `challenger`.
3. **Perfil por faixa (T3).** Confirmar o plano e abrir o Perfil. Esperado: retrato `tier_1` inteiro no anel de
   96 pt; acima de "Nível 1", o selo com o retrato da classe de 24 pt e "TIPO INICIANTE" / "STARTER TYPE" numa linha,
   também no SE. Para as outras faixas sem acumular XP: backup de `src/features/profile/ProfileHeader.tsx`, trocar
   `characterAvatar(tier)` por `characterAvatar(2)`, depois `3` e `4`, recarregar o Perfil em cada uma e restaurar.
4. **"Subiu de nível" (T4).** Como na T13 da `celebrations`: total em 990 XP antes da última quest de um dia,
   concluir e passar do nível 4 para o 5. Esperado: retrato `tier_2` inteiro no anel dourado e "Faixa nova: 2 de 4.
   O personagem muda de visual." (sinal de pronto da spec); fechar e ver o Perfil com `tier_2`.
5. **As 8 classes no círculo (T5).** Backup de `src/features/illustrations/classArt.ts`; trocar o corpo de
   `classPortrait` por `return pickScene(art, "<tipo>")` para cada um dos 8 tipos (`rebuilder`, `starter`, `fighter`,
   `striver`, `disciplined`, `optimizer`, `seeker`, `challenger`) e recarregar o Perfil e o resultado. Esperado: o
   rosto de cada classe dentro do círculo de 24 e de 56 pt, inclusive o `rebuilder`, com o rosto à direita. Se um
   rosto sair cortado, anotar qual: o recorte `CLASS_PORTRAIT_CROP` é provisório (ACI-Q5). Restaurar do backup.
6. **Fallbacks com `null` (T6).** Backup de `src/features/illustrations/scenes.ts`. Em cada passo, trocar as entradas
   por `null` e recarregar: (a) `tier_1` a `tier_4`: Perfil com a arte `avatar` inteira e "Subiu de nível" com o rosto
   sorrindo da folha e só "Faixa nova: 2 de 4."; (b) também `avatar`: Perfil com o rosto calmo da folha; (c) as 8
   classes: card do resultado e selo do Perfil só com texto, sem círculo vazio; (d) `welcome` em `ONBOARDING_SCENES`:
   boas-vindas com o fundo escuro e o véu, texto legível. O hook do Biome pode apagar os imports sem uso: restaurar
   do backup, não à mão. O `pnpm test` falha nesse estado, o que é esperado.
7. **Leitor de tela (T7).** Na árvore de acessibilidade do navegador: retratos e fundo das boas-vindas com
   `aria-hidden`; o selo lido como "Tipo Iniciante" (en: "Starter type"); o grupo do nível com o mesmo rótulo de
   antes ("Nível 1: …"). Anotar se o selo vira um elemento focável no web.

Só no iPhone (🔒): nitidez a 3x, VoiceOver e o fundo das boas-vindas sob a ilha dinâmica. Ficam na ACI-P1 do
`docs/PENDING.md`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| O `ClassPortrait` devolver `null` e o card ou o selo ficarem só com texto não tem teste unitário | fora de escopo: telas não têm teste unitário (AGENTS.md § Testes). A escolha da fonte está em `classArt.test.ts`; o desenho vai para o item 6 |
| As 8 classes com retrato | fechada: `classArt.test.ts` reprova se faltar uma (medido no handoff com mutação) |
| Ordem faixa → `avatar` → folha | fechada: 4 casos em `scenes.test.ts` › "retratos do personagem" |
| Regras do motor | não se aplica: o motor não mudou |

A suíte não rodou nesta revisão (é do `/test`). A correção no `scenes.test.ts` só troca o título de um caso.

## Decisões em aberto

- **Branch.** Renomear para `feat/water-amounts-and-character-art` antes do primeiro commit. Recomendação: aceitar.
- **Ordem `i18n` antes de `app` no plano.** A regra de commits manda `engine` → `data` → `health` → `ui` → `app` →
  `i18n`, mas as chaves são tipadas (`src/i18n/i18next.d.ts`), e o `app` que usa uma chave nova não compila sem
  ela. O plano põe o commit de i18n antes do de `app` nas duas features que têm chave nova, seguindo o princípio da
  regra ("ordene por dependência"). Recomendação: aceitar. Para seguir a ordem literal, troque os commits 9 e 10 e
  os commits 29 e 30; o typecheck dos commits 10 e 30 passa a falhar (resultado abaixo).
- **Nota sobre o rascunho do questionário no `docs/PENDING.md:341`.** Ela diz que o risco não chegou a abrir e que o
  item pode ser marcado como feito. Não sei qual sessão escreveu; atribuí à auditoria do backlog (commit 4).
  Recomendação: marcar o item como feito depois dos commits.
- **ACI-Q1 a ACI-Q10** seguem com a opção adotada no plano. A ACI-Q5 (recorte único das classes) espera o item 5 do
  `/test`. A ACI-Q10 propõe texto para o PRODUCT-SPEC § Ilustrações, que a política do `/cycle` não deixa editar.
- **Primeiro quadro das boas-vindas no web.** Se o item 1 do `/test` mostrar o fundo escuro antes da arte, a correção
  é dar `defaultSource` ao `SceneImage` do `CelebrationBackdrop`. Recomendação: só se o `/test` medir.

## Gates

Medidos nesta rodada, depois das correções:

- `pnpm check` → código 0. "Checked 428 files … No fixes applied. Found 1 info." A info é
  `lint/complexity/useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`, fora desta feature.
- `pnpm typecheck` → código 0.
- `pnpm test` não rodado (é do `/test`).

## Rodada 2 (volta do /test)

Rodada autônoma do `/cycle`. Nenhuma branch criada ou renomeada, nada commitado; o índice real continua só com os 3
renames da auditoria.

### Achado

| Sev. | Arquivo:linha | Problema | Ação |
|------|---------------|----------|------|
| 🔴 | `src/ui/components/Scene.tsx:61` (antes da correção) | D1 do `/test`: o `SceneImage` enquadrava toda imagem como 3:2 (`coverFrame(box, QUEST_SCENE_ASPECT_RATIO, focus)`). A `welcome` tem 941 × 1672 px (9:16), e a 390 × 844 o quadro saía com 1266 × 844 em `left: -438`, mostrando só o meio da arte ampliado. O rosto ficava fora da tela | corrigido |

### Correção

- `src/ui/components/Scene.tsx:53` e `:61`: o `SceneImage` aceita `aspectRatio`, com `QUEST_SCENE_ASPECT_RATIO` como
  padrão, e passa o valor para o `coverFrame` (`:68`).
- `src/ui/components/Scene.tsx:215`, `:219` e `:229`: o `CelebrationBackdrop` aceita `aspectRatio` opcional e o repassa
  ao `SceneImage`. Sem a prop, o `SceneImage` usa o padrão de 3:2.
- `app/(onboarding)/welcome.tsx:11` e `:31`: as boas-vindas passam `ONBOARDING_SCENE_ASPECT_RATIO` (9/16), token que já
  existia e não tinha uso.
- `src/ui/__tests__/sceneFrame.test.ts`: bloco "arte 9:16 na tela inteira" com três casos.

`coverFrame` não mudou. Antes de editar, copiei os três arquivos para `.context/art-character-identity/review-r2/`.

### Medida

`pnpm exec vitest run src/ui/__tests__/sceneFrame.test.ts`: 1 arquivo, 9 testes passando (6 que já existiam e 3
novos). Com 9/16 e o foco `DEFAULT_SCENE_FOCUS` ({ x: 0,5, y: 0,3 }):

| Caixa | Quadro | `left` | `top` |
|-------|--------|--------|-------|
| 390 × 844 | 474,75 × 844 | -42,375 | 0 |
| 375 × 667 | 375,1875 × 667 | -0,09375 | 0 |

O valor a 390 bate com o que o QA aplicou no DOM e com o que o plano previa (uns 40 pt cortados de cada lado). O
terceiro caso fixa o quadro errado: a mesma caixa tratada como 3:2 dá 1266 de largura em `left: -438`, os números do
D1. Com a altura cheia, `top` é 0, então o topo da arte, onde está o rosto (y de 0,18 a 0,30), começa no topo da tela.

O teste prova a conta. Que a tela recebe a proporção certa só se vê com o app rodando, o que fica para o reteste
abaixo.

### `defaultSource` e a O1

Não usei. O `SceneImage` só monta o `Image` depois do `onLayout`, porque precisa da caixa para calcular o quadro. No
primeiro quadro não há `Image` nenhum, então um `defaultSource` não cobre esse intervalo, e eu não consigo medir quanto
dos 34 a 44 ms ele tiraria sem subir o app. A prop também passaria a valer para os seis usos do `SceneImage`, e no
Android o React Native ignora `defaultSource` em build de debug, ou seja, o comportamento não é o mesmo em todas as
plataformas. A O1 fica como o `/test` registrou: não bloqueia.

### Raio de impacto

A prop é opcional e o padrão é o valor de antes, então só a tela que passa `aspectRatio` muda.

| Uso | Arte | Proporção |
|-----|------|-----------|
| `app/(onboarding)/welcome.tsx:27` (`CelebrationBackdrop`) | `onboarding/welcome.webp`, 941 × 1672 | 9:16 (muda) |
| `app/review/index.tsx:46` (`CelebrationBackdrop`) | `review_intro` (755 × 499) ou a cena de `plan_day` | 3:2 |
| `src/features/celebrations/DayCompleteView.tsx:35` (`CelebrationBackdrop`) | `celebration` (757 × 502) | 3:2 |
| `src/features/celebrations/StreakMilestoneView.tsx:52` (`CelebrationBackdrop`) | `celebration` | 3:2 |
| `src/features/celebrations/GraduationView.tsx:33` (`CelebrationBackdrop`) | cena da quest | 3:2 |
| `src/ui/components/QuestCard.tsx:76` (`SceneImage`) | cena da quest | 3:2 |
| `src/ui/components/SceneStrip.tsx:22` (`SceneImage`) | cena da quest | 3:2 |
| `src/features/today/TodayAllDoneScene.tsx:15` (`SceneImage`) | `all_done` | 3:2 |
| `src/ui/components/Scene.tsx:110` (`SceneThumb`) e `:162` (`SceneHero`) | cena da quest | 3:2 |

Lista tirada com `grep -rn -e "<SceneImage" -e "<CelebrationBackdrop" app src`. Só as boas-vindas passam
`aspectRatio`.

### Verificar no `/test` (reteste do D1)

1. **T1 a 390 × 844, pt-BR e en.** Banco limpo, ou Ajustes → "Refazer o questionário" → "Refazer". Esperado: o quadro
   do `Image` do fundo com 474,75 × 844 em `left: -42,375`, `top: 0`; o rosto, o cabelo e o céu no topo, acima do
   título, sob o véu leve; texto e "Começar" legíveis na faixa escura; seletor de idioma no canto.
2. **T1 a 375 × 667, pt-BR e en.** Mesmo caminho. Esperado: quadro de 375,19 × 667 em `left` perto de -0,09 e `top: 0`,
   ou seja, a arte inteira quase sem corte, com o rosto no topo e o texto inteiro.
3. **Contraprova em 3:2.** Dia completo (`DayCompleteView`): concluir a última quest do dia a 390 × 844. Esperado: o
   quadro da `celebration` continua com 1266 × 844 em `left: -438`, `top: 0` (a 375 × 667, 1000,5 × 667 em
   `left: -312,75`), igual a antes da correção. Se o dia completo não for prático, a abertura da revisão semanal
   (`app/review/index.tsx`) usa o mesmo componente com a `review_intro` e deve dar os mesmos números.
4. O primeiro quadro (O1) pode ser anotado de novo, mas não bloqueia.

### Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| Enquadramento de arte 9:16 | fechada aqui na conta: `sceneFrame.test.ts`, 3 casos novos |
| As boas-vindas passarem a proporção certa ao `CelebrationBackdrop` | fora de escopo: tela, sem teste unitário na v1 (AGENTS.md § Testes). Vai para o reteste do T1 |

### Gates

Medidos nesta rodada, depois da correção:

- `pnpm check` → código 0. "Checked 428 files … No fixes applied. Found 1 info." A info continua sendo a de
  `src/engine/questionnaire/upgrade.ts`, fora desta feature.
- `pnpm typecheck` → código 0.
- `pnpm exec vitest run src/ui/__tests__/sceneFrame.test.ts` → 9 testes passando.

### Arquivos desta rodada

| Arquivo | Camada | Observação para o plano de commits |
|---------|--------|------------------------------------|
| `src/ui/components/Scene.tsx` | `ui` | sem outra mudança no working tree, entra inteiro num commit `ui` antes do de `app` das boas-vindas |
| `src/ui/__tests__/sceneFrame.test.ts` | `ui` | vai no mesmo commit do `Scene.tsx` |
| `app/(onboarding)/welcome.tsx` | `app` | já fazia parte do commit das boas-vindas desta feature; a linha nova vai junto |

## Plano de commits

O plano consolidado está em `.context/commit-plan/PLAN.md`, fora do git. São 75 commits sobre `3f0689d`, que cobrem o
working tree inteiro: primeiro a auditoria do backlog e as artes de outra sessão, depois uma feature por vez, na ordem
`quantity-progress`, `art-today-states`, `art-character-identity`, `milestones-phases`, `art-milestones`,
`app-icon-splash` e `baseline-current-frequency`. Dentro de cada feature, os commits seguem as camadas (`engine`,
`data`, `ui`, e `i18n` antes de `app` porque as chaves são tipadas) e terminam com `docs(...)` e
`docs(features): <slug>`. Esta feature fica nos commits 24 a 35; a rodada 2 (`Scene.tsx` e `sceneFrame.test.ts`) é o
commit 26, um `feat(ui)` que vem antes das boas-vindas. O `PLAN.md` tem o passo prévio (nome da branch e índice), os
comandos de cada commit e o typecheck de cada um. O plano inteiro foi aplicado num índice temporário antes de ser
escrito.

Commits realizados: (preenchido pelo orquestrador)
