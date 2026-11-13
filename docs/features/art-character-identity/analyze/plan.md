# Plano: retratos do personagem (avatar, faixas de nível, classes e boas-vindas)

Spec de origem: [`specs/art-character-identity.md`](../../../../specs/art-character-identity.md) (status `approved`,
roadmap F8, auditada em 2026-11-12). Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. As
decisões que dependiam dele estão em "Perguntas em aberto", cada uma com a opção adotada.

IDs locais deste plano: `ACI-D` (decisão), `ACI-Q` (pergunta), `ACI-P` (pendência manual).

---

# Etapa 1: análise

## 1. Contexto

### 1.1 Resumo

Catorze artes que já existem em `docs/design/` entram no app. Os quatro retratos de faixa (`tier_1` a `tier_4`)
ocupam os espaços que o registro já reserva, e o Perfil e "Subiu de nível" passam a mudar conforme a faixa. A arte
`avatar` substitui o recorte da folha do personagem quando falta o retrato da faixa. Os oito retratos de classe
(um por tipo de reset) aparecem no resultado do questionário, ao lado do nome do tipo, e no Perfil, num selo
pequeno acima do nível. A arte `welcome` vira o fundo inteiro das boas-vindas, no lugar do céu de
`morning_sunlight` com a figura recortada da folha.

### 1.2 Objetivos

- Copiar 13 artes para `assets/illustrations/extras/` e `welcome` para `assets/illustrations/onboarding/`, sem
  recompressão, e ligar todas no registro `src/features/illustrations/scenes.ts`.
- Perfil e "Subiu de nível" com o retrato da faixa atual (as quatro faixas têm arte).
- Avatar do Perfil sem retrato de faixa: arte `avatar`; sem ela também, o rosto calmo da folha, como hoje.
- Card "Tipo de reset" do resultado com o retrato redondo da classe à esquerda do texto.
- Perfil com um selo da classe (retrato de 24 pt e "Tipo Iniciante") acima de "Nível N".
- Boas-vindas com `welcome` de fundo, sob o véu das celebrações.
- Cada uma das 8 classes com retrato registrado, e um teste que reprova se faltar alguma.

### 1.3 Fora de escopo

- Trocar de classe fora do questionário (spec, "Fora do corte"). A classe muda quando o questionário é refeito
  e o plano novo é confirmado, porque o Perfil lê o perfil mais recente (`useProfileOverview.ts:36`).
- Texto de descrição por classe (spec, "Fora do corte"). O card continua com `onboardingResult.resetTypeBody`.
- Medalhas de streak no Perfil, fases e `cycle_end`: são da `art-milestones`.
- Rótulo de acessibilidade por retrato (ACI-Q2).
- Mudar a tela "Subiu de nível": ela já lê `characterPortrait` e `hasTierPortrait`
  (`src/features/celebrations/LevelUpView.tsx:43` e `:78`) e passa a mostrar os retratos sem edição.
- Ajustar o recorte de cada classe separadamente (ACI-Q5).

### 1.4 Corte mínimo

É o corte da spec inteiro. São 14 arquivos, três blocos no registro e três telas com troca pequena. Cortar mais
deixaria arte copiada sem uso, e o teste do registro reprova arquivo na pasta com a entrada em `null`
(`scenes.test.ts:107`).

### 1.5 Camadas, Expo Go e dependências

| Camada | Impacto |
|--------|---------|
| `engine` | N/A. Só lê `ResetType` e `RESET_TYPES` (`src/engine/types.ts:37`) e `LevelTier` (`src/engine/xp/level.ts:31`) |
| `data` | N/A |
| `health` | N/A |
| `assets` | 13 `.webp` em `assets/illustrations/extras/` e `welcome.webp` em `assets/illustrations/onboarding/` |
| `ui` | dois tokens novos (`CLASS_PORTRAIT_SIZE`, `CLASS_BADGE_SIZE`); remoção de `SceneSky`, `CharacterFigure` e nove tokens que só as boas-vindas usavam (ACI-Q4) |
| `app` | registro em `scenes.ts`; `classArt.ts` e `ClassPortrait.tsx` novos em `src/features/illustrations`; `ProfileHeader.tsx`, `useProfileText.ts`, `app/(tabs)/profile.tsx`, `app/(onboarding)/result.tsx`, `app/(onboarding)/welcome.tsx`; remoção de `welcomeArt.ts` e do teste dele |
| `i18n` | chave nova `profile.resetType`; remoção de `welcome.figureA11y` |
| docs | `assets/README.md`, `AGENTS.md` (§ Design system), `docs/SCREENS.md`, `docs/design/README.md` |

- **Roda no Expo Go?** Sim. Nenhuma dependência nova: `Image` do React Native, já usado por `CroppedImage` e
  `SceneImage`.
- **Depende de** `celebrations`, `insight-profile-polish` e `onboarding-polish`, as três com todas as etapas `done`
  nos `STATE.md`.
- **Regra do motor:** nenhuma muda. O `PRODUCT-SPEC.md` não muda.
- **Working tree sem commit:** a `quantity-progress` e a `art-today-states` estão implementadas e não commitadas. A
  §10.1 lista os arquivos compartilhados e as linhas da `art-today-states` que este plano altera.

### 1.6 Fontes lidas

- `specs/art-character-identity.md`, inteira, com as notas da auditoria.
- `docs/PRODUCT-SPEC.md` § Perfil › Tipo de reset (8 tipos, linhas 150 a 162), § XP, atributos e níveis › Faixas
  de nível ("A faixa só troca a imagem do personagem no Perfil e na tela de nível", linha 328) e § Ilustrações
  (linhas 394 a 410: formato 1:1 do avatar, 9:16 do onboarding).
- `docs/design/art-prompts.md` § Artes extras, § Classes (lotes 9 e 10), § Visual por faixa de nível (lote 13),
  § Estados da Hoje e retratos (lote 15, `avatar` "centered for a circle crop"; lote 16, `welcome`), e a tabela
  de lotes chegados em 2026-11-12.
- `docs/SCREENS.md`: linhas de `LevelUp` (69), `Welcome` (84), `Result` (89) e `Profile` (113); padrão
  "Celebração" (linha 240).
- Protótipo: `Profile.dc.html` (avatar redondo com `aria-label="Retrato do personagem"`, coluna com "Nível 7" e
  barra; nada sobre classe), `Result.dc.html` (eyebrow "SEU PERFIL · TIPO STARTER" e card de foco com quadrado de
  44 px à esquerda do texto; sem retrato), `Welcome.dc.html` (céu `aria-hidden` e figura com `aria-label`). A spec
  pede o que o protótipo não desenha; pela ordem de autoridade de `docs/design/README.md`, a spec vence.
- `docs/features/art-today-states/analyze/plan.md` e o `STATE.md` dela (decisões ATS-Q4 e o arranjo do registro
  para separar commits).
- `assets/README.md`, `AGENTS.md` § Design system (linhas 176 a 189), `docs/design/README.md`.
- Código: `src/features/illustrations/scenes.ts`, `__tests__/scenes.test.ts`, `__tests__/sceneImports.test.ts`,
  `src/features/onboarding/welcomeArt.ts` e o teste, `app/(onboarding)/welcome.tsx`, `app/(onboarding)/result.tsx`,
  `src/features/profile/{ProfileHeader,useProfileOverview,useProfileText}.ts(x)`, `app/(tabs)/profile.tsx`,
  `src/features/celebrations/{LevelUpView,useCelebrationText}.ts(x)`,
  `src/ui/components/{CroppedImage,CharacterFigure,SceneSky,Scene,CelebrationScreen,Card,SectionLabel}.tsx`,
  `src/ui/tokens.ts`, `src/ui/index.ts`, `src/i18n/{pt-BR,en,i18next.d}.ts`, `biome.json`.
- As 14 artes, abertas e medidas (§5.2).

Referências não lidas: nenhuma.

## 2. Dados (SQLite)

N/A. Nenhuma tabela, coluna, migration ou mudança no backup. O tipo de reset já está gravado no perfil
(`ProfileRepository.getLatest`, lido em `useProfileOverview.ts:36`).

## 3. Contrato: tipos do motor

N/A. `ResetType`, `RESET_TYPES` e `LevelTier` só são lidos.

## 4. Motor (`src/engine`)

### 4.1 Regras

Nenhuma regra do motor entra ou muda. As regras desta fatia são de apresentação:

| Regra | Origem | Constante | Teste |
|-------|--------|-----------|-------|
| A faixa troca a imagem do personagem no Perfil e em "Subiu de nível" | PRODUCT-SPEC § XP › Faixas de nível | `LEVEL_TIER_START_LEVELS` (existe, `constants.ts:308`) | `scenes.test.ts` (bloco novo: as 4 faixas ligadas) |
| Sem retrato da faixa, o avatar usa a arte `avatar`; sem ela, o rosto calmo da folha | spec, corte mínimo, item 2 | `AVATAR_FACE_CROP` (existe) | `scenes.test.ts` (bloco novo) e os testes de "avatar do Perfil" que já existem |
| Cada um dos 8 tipos de reset tem retrato | spec, "Riscos"; PRODUCT-SPEC § Perfil › Tipo de reset | `RESET_TYPES` (existe) | `classArt.test.ts` (novo) e o `typecheck` (§10.5) |
| Classe sem retrato: o lugar fica só com o texto | ACI-D3 | - | `classArt.test.ts` |
| Artes extras até 100 KB; telas do onboarding até 250 KB; `.webp` com entrada no registro | `scenes.ts:58` e `:59` | `MAX_EXTRA_ART_BYTES`, `MAX_ONBOARDING_SCENE_BYTES` (existem) | `scenes.test.ts:97`, `:107`, `:119`, `:129` e `sceneImports.test.ts` (existem) |

### 4.2 Casos de referência

As fixtures `life-reset-run-1/2` não são afetadas: nada no motor muda.

## 5. Telas (`app/` + `src/features`)

### 5.1 Rotas

Nenhuma rota nova. Mudam `app/(onboarding)/welcome.tsx`, `app/(onboarding)/result.tsx` e `app/(tabs)/profile.tsx`.
`LevelUp` muda só porque o registro passa a ter os retratos.

### 5.2 Origem das artes

Medidas em 2026-11-12 (dimensão lida do cabeçalho WebP, bytes por `stat`):

| Arte | Origem | Dimensão | Bytes | Limite | Lugar |
|------|--------|----------|-------|--------|-------|
| `avatar` | `docs/design/scenes/extras/` | 613 × 613 | 37 028 | 100 000 | Perfil, sem retrato de faixa |
| `tier_1` | idem | 613 × 611 | 31 446 | 100 000 | Perfil e "Subiu de nível", níveis 1 a 4 |
| `tier_2` | idem | 614 × 611 | 40 708 | 100 000 | níveis 5 a 8 |
| `tier_3` | idem | 613 × 613 | 43 210 | 100 000 | níveis 9 a 12 |
| `tier_4` | idem | 614 × 613 | 38 542 | 100 000 | nível 13 em diante |
| `rebuilder` | idem | 612 × 613 | 41 404 | 100 000 | resultado e Perfil |
| `starter` | idem | 612 × 613 | 39 878 | 100 000 | idem |
| `fighter` | idem | 612 × 613 | 44 690 | 100 000 | idem |
| `striver` | idem | 612 × 613 | 40 536 | 100 000 | idem |
| `disciplined` | idem | 613 × 607 | 35 480 | 100 000 | idem |
| `optimizer` | idem | 614 × 607 | 42 640 | 100 000 | idem |
| `seeker` | idem | 613 × 613 | 42 102 | 100 000 | idem |
| `challenger` | idem | 614 × 613 | 52 532 | 100 000 | idem |
| `welcome` | `docs/design/scenes/onboarding/` | 941 × 1672 (9:16) | 148 072 | 250 000 | fundo das boas-vindas |

As 13 extras somam 530 196 B; com `welcome`, 678 268 B. Todas abaixo do limite, então entram sem `cwebp`, como na
`art-today-states` e na `quest-card-scenes`. Os nomes dos arquivos já são os ids do registro, e os oito das classes
são exatamente os valores de `RESET_TYPES`. O bundle de ilustrações passa de 45 arquivos e 2 151 416 B para 59
arquivos e 2 829 684 B.

Os retratos são bustos com o rosto no terço de cima e perto do centro. O `rebuilder` é a exceção: o personagem
está ajoelhado e o rosto fica um pouco à direita (x de 0,45 a 0,70, y de 0,15 a 0,37). O `disciplined` e o
`optimizer` têm 6 px a menos de altura; o `CroppedImage` estica a imagem para um quadrado (`resizeMode="stretch"`,
`CroppedImage.tsx:35`), e 1% de distorção não aparece.

### 5.3 Componentes por bloco do artboard

**`Profile`** (cabeçalho):

| Bloco | Hoje | Depois |
|-------|------|--------|
| Avatar de 96 pt com anel laranja | `CroppedImage` com `characterAvatar(tier)` (`ProfileHeader.tsx:20` e `:25`) | igual. Como as 4 faixas têm retrato, mostra a imagem inteira da faixa atual. A arte `avatar` só entra se o retrato da faixa sumir do registro |
| Selo da classe | não existe | linha nova acima do título: `ClassPortrait` de 24 pt (`CLASS_BADGE_SIZE`) e `AppText variant="label" tone="muted"` em caixa alta com "Tipo Iniciante" / "Starter type". Sem o retrato da classe, só o texto |
| "Nível N", barra e rótulos de XP | grupo acessível com `levelA11y` (`ProfileHeader.tsx:27`) | igual, dentro da mesma coluna, logo abaixo do selo |

**`Result`** (card do tipo de reset, `result.tsx:60` a `:64`):

| Bloco | Hoje | Depois |
|-------|------|--------|
| Retrato da classe | não existe | `ClassPortrait` redondo de 56 pt (`CLASS_PORTRAIT_SIZE`) à esquerda, como o quadrado de 44 px do card de foco no `Result.dc.html`. Sem o retrato, o card fica só com o texto |
| "TIPO DE RESET", nome, frase | `SectionLabel`, `AppText variant="heading"`, `AppText tone="muted"` | iguais, numa coluna à direita do retrato |

**`LevelUp`**:

| Bloco | Hoje | Depois |
|-------|------|--------|
| Rosto no anel dourado | `CelebrationPortrait` com o rosto sorrindo recortado da folha | o retrato da faixa nova, imagem inteira (`tierPortraitOr`, `scenes.ts:220`) |
| Corpo da faixa nova | "Faixa nova: 2 de 4." | "Faixa nova: 2 de 4. O personagem muda de visual." (`celebrate.level.newTierLook`, já existe), porque `hasTierPortrait` passa a dar `true` |

**`Welcome`**:

| Bloco | Hoje | Depois |
|-------|------|--------|
| Fundo | `SceneSky` com `morning_sunlight` em 66% da altura (`welcome.tsx:53`) | `CelebrationBackdrop` com `onboardingScene("welcome")`, foco `DEFAULT_SCENE_FOCUS` e véu `graduation`, o mesmo da abertura da revisão |
| Figura recortada da folha | `CharacterFigure` no `hero` (`welcome.tsx:33` a `:48`) | sai. O `CelebrationScreen` fica sem `hero`, e o espaço livre de cima continua empurrando o texto para baixo (`CelebrationScreen.tsx`, estilo `hero`) |
| Seletor de idioma, eyebrow, título, corpo, "Começar", legenda | `CelebrationScreen` | igual |

### 5.4 Estados

Nenhum estado novo de carregamento, erro ou gravação: as artes são estáticas, empacotadas pelo Metro. O toque
repetido em "Começar" continua protegido por `REPEAT_PRESS_GUARD_MS` (`welcome.tsx:28`).

Falha ao carregar a imagem: o `CroppedImage` mostra o círculo liso de `surface` (`CroppedImage.tsx:32`), igual ao
que já acontece com o retrato de energia (achado 🟢 aceito na revisão da `art-today-states`). O
`CelebrationBackdrop` mostra só o véu sobre o fundo escuro (`Scene.tsx:203`).

Registro sem a arte (entrada `null`):

- classe sem retrato: o card e o selo ficam só com o texto (ACI-D3);
- faixa sem retrato: avatar `avatar` no Perfil e rosto sorrindo da folha em "Subiu de nível" (ACI-Q6, ACI-Q7);
- `welcome` sem arte: fundo escuro com o véu, como qualquer tela do onboarding sem imagem (ACI-Q3).

### 5.5 iPhone SE (375 × 667)

- Perfil: a coluna do nível tem 375 − 32 − 100 − 16 = 227 pt. O selo usa 24 + 8 pt e o texto mais longo,
  "TIPO RECONSTRUTOR" em mono de 11 pt, cabe com folga. O cabeçalho cresce cerca de 32 pt (selo e gap) e rola com
  o resto da tela.
- Resultado: dentro do card sobram 311 pt; com o retrato de 56 pt e o gap de 12, o texto fica com 243 pt.
  "Reconstrutor" em `heading` (18 pt) cabe numa linha, e a frase quebra em três ou quatro.
- Boas-vindas: a arte é 9:16 (0,563) e o SE é 0,562, então quase nada é cortado. No iPhone de 390 × 844 o
  `cover` corta uns 40 pt de cada lado. O véu `graduation` fica sólido nos 45% de baixo (`tokens.ts:215`), onde
  fica o bloco de texto, e chega a 0,35 e 0,1 de opacidade no topo, onde está o rosto (y de 0,18 a 0,30 da arte).
  No SE, o texto ocupa perto de 300 dos 667 pt, ainda dentro da faixa sólida.
- "Subiu de nível": igual a hoje; o rosto continua limitado por `faceSizeFor` (`LevelUpView.tsx:36`).
- Nitidez: o selo de 24 pt usa 72 px a 3x, de uma área de cerca de 370 px da arte. O retrato de 56 pt usa 168 px.
  O avatar de 96 pt usa 288 px de 613. A tela de nível chega a 220 pt (660 px) com uma arte de 613 px, um pouco
  abaixo de 1:1 a 3x; isso já valia para a folha do personagem e entra na ACI-P1.

### 5.6 Acessibilidade

Os retratos ficam decorativos, como as artes da `art-today-states` (ATS-Q4). `CroppedImage`, `CelebrationPortrait`
e `CelebrationBackdrop` já escondem a imagem do leitor de tela (`hiddenFromAccessibility`, `Scene.tsx`). Em todos
os lugares, o texto ao lado diz o que o retrato mostra:

- resultado: "Tipo de reset" e o nome da classe;
- Perfil: o selo vira um elemento acessível (`accessible` na linha) que lê "Tipo Iniciante", seguido do grupo do
  nível, que não muda;
- "Subiu de nível": "Faixa nova: 2 de 4. O personagem muda de visual.";
- boas-vindas: a figura com rótulo próprio sai, e o fundo fica decorativo. A chave `welcome.figureA11y` perde o uso
  e sai dos dois dicionários (ACI-Q2, ACI-Q4).

### 5.7 i18n

Uma chave nova, `profile.resetType` (texto visível do selo), e uma removida, `welcome.figureA11y`. Os nomes das
classes já existem em `resetTypes.<tipo>` (`pt-BR.ts:1128`, `en.ts:1129`). Árvore na §10.7.

## 6. Saúde, notificações e privacidade

N/A.

## 7. Testes (Vitest)

| Arquivo | Nível | O que prova |
|---------|-------|-------------|
| `src/features/illustrations/__tests__/scenes.test.ts` | unidade + arquivos | lista exata de `ONBOARDING_SCENE_NAMES` com `welcome`; lista exata de `EXTRA_ART_NAMES` com `avatar` e as 8 classes; bloco novo: as 4 faixas ligadas, a ordem faixa → `avatar` → folha no avatar do Perfil e `welcome` ligada. Os testes de pasta que já existem pegam nome errado, arquivo sem entrada, entrada sem arquivo e peso |
| `src/features/illustrations/__tests__/classArt.test.ts` (novo) | unidade | cada um dos 8 `RESET_TYPES` tem retrato no registro (reprova se faltar um); classe sem arte devolve `null`; o recorte fica dentro da imagem |
| `src/features/illustrations/__tests__/sceneImports.test.ts` | arquivos | sem mudança: já confere que cada entrada aponta para o arquivo de mesmo nome, inclusive as 14 novas |
| `src/features/onboarding/__tests__/welcomeArt.test.ts` | - | removido junto com `welcomeArt.ts` (ACI-Q4) |
| paridade de i18n (existe) | unidade | `profile.resetType` nos dois idiomas, `welcome.figureA11y` em nenhum |

O tipo também protege as classes: `classPortrait(type: ResetType)` chama `pickScene` com as chaves de `ExtraArt`,
então um tipo de reset sem nome em `EXTRA_ART_NAMES` não passa no `pnpm typecheck`.

Telas não têm teste unitário (AGENTS.md § Testes); o resto vai para a passada do `/test` (§8).

## 8. O que o `/test` vai percorrer

Viewports 390 × 844 e 375 × 667, pt-BR e en, no `pnpm web`.

- **T1. Boas-vindas.** Banco limpo (ou Ajustes, "Refazer o questionário", sem confirmar no fim). Esperado: a arte
  `welcome` cobre a tela, o rosto aparece no topo sob o véu leve, o texto e o botão ficam legíveis sobre a faixa
  escura, o seletor de idioma continua no canto. Nenhuma figura recortada por cima. No SE, nada do texto cortado e
  a tela rola se precisar. Toque duplo em "Começar" abre a primeira pergunta uma vez só.
- **T2. Resultado como Starter.** Responder com B2 = Iniciante (ou S6 = Travo no básico). Esperado: card "Tipo de
  reset" com o retrato redondo `starter` de 56 pt à esquerda e "Iniciante" / "Starter" ao lado (sinal de pronto da
  spec). Repetir com um perfil que caia em Challenger (nenhuma regra anterior bate) e conferir o retrato
  `challenger`.
- **T3. Perfil.** Confirmar o plano e abrir o Perfil. Esperado: avatar `tier_1` inteiro no anel de 96 pt; acima de
  "Nível 1", o selo com o retrato `starter` de 24 pt e "TIPO INICIANTE" / "STARTER TYPE"; no SE, o selo numa linha.
- **T4. Faixa nova.** Como na T13 da `celebrations`: total em 990 XP antes da última quest de um dia, concluir e
  passar do nível 4 para o 5. Esperado: "Subiu de nível" com o retrato `tier_2` no anel dourado e "Faixa nova: 2 de
  4. O personagem muda de visual." (sinal de pronto da spec). Fechar e abrir o Perfil: avatar `tier_2`.
- **T5. As 8 classes.** Copiar `src/features/illustrations/classArt.ts` para `/tmp/classArt.ts.qa-backup` e trocar
  o retorno de `classPortrait` por cada um dos 8 tipos em sequência, recarregando o Perfil e o resultado (Ajustes,
  "Refazer o questionário"). Esperado: o rosto de cada classe dentro do círculo, inclusive o `rebuilder`, com o
  rosto deslocado. Restaurar o arquivo no fim, mesmo se algo falhar.
- **T6. Fallback.** Copiar `src/features/illustrations/scenes.ts` para `/tmp/scenes.ts.qa-backup`. Trocar por `null`:
  (a) `tier_1` a `tier_4`: Perfil com a arte `avatar` e "Subiu de nível" com o rosto sorrindo da folha e "Faixa
  nova: 2 de 4." sem a segunda frase; (b) também `avatar`: Perfil com o rosto calmo da folha, como hoje; (c) as 8
  classes: card do resultado e selo do Perfil só com texto, sem círculo vazio; (d) `welcome`: boas-vindas com o
  fundo escuro e o véu. Restaurar o arquivo no fim, mesmo se algo falhar.
- **T7. Leitor de tela.** No navegador, conferir que os retratos e o fundo das boas-vindas ficam com `aria-hidden`,
  que o selo do Perfil é lido como "Tipo Iniciante" e que o grupo do nível continua com o rótulo de antes.

Só no iPhone (vira 🔒 e ACI-P1): nitidez real dos retratos a 3x (principalmente o de 220 pt em "Subiu de nível"),
VoiceOver no Perfil e nas boas-vindas, e o fundo das boas-vindas sob a ilha dinâmica e a barra de status.

## 9. Critérios de aceite (rascunho para o `/test`)

- Um perfil Starter vê o retrato `starter` no resultado do questionário e no Perfil (sinal de pronto da spec).
- Ao passar do nível 4 para o 5, "Subiu de nível" mostra o retrato `tier_2` (sinal de pronto da spec).
- O avatar do Perfil é o retrato da faixa atual; sem ele, a arte `avatar`; sem as duas, o rosto calmo da folha.
- As boas-vindas usam `welcome` de fundo, sem o céu de `morning_sunlight` nem a figura recortada; sem a arte, ficam
  com o fundo escuro e o texto legível.
- Classe sem retrato no registro deixa o card e o selo só com texto.
- O teste do registro reprova se faltar o retrato de algum dos 8 tipos de reset.
- Os retratos ficam fora do leitor de tela; o selo do Perfil é lido pelo texto.
- Tudo acima a 390 e 375, em pt-BR e en.

---

# Etapa 2: blueprint técnico

## 10.1 Ordem de implementação e de commit

`assets` → `ui` (tokens novos) → `app` → `ui` (remoção) → `i18n` → docs. Engine, data e health: nada.

Os arquivos e o registro precisam chegar juntos para o `pnpm test` ficar verde, e as chaves de i18n são tipadas
(`src/i18n/i18next.d.ts`), então `profile.resetType` precisa existir quando o `useProfileText` a usa. Como na
`art-today-states`, o verde vale no topo da série. A remoção de `SceneSky`, `CharacterFigure` e dos tokens vem
depois do commit que tira o uso deles das boas-vindas.

Plano de commits sugerido (quem decide e executa é o `/review`):

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(assets): add the level tier, avatar, class and welcome art` | as 13 `assets/illustrations/extras/*.webp` e `assets/illustrations/onboarding/welcome.webp` |
| 2 | `feat(ui): class portrait sizes` | `src/ui/tokens.ts` (só o bloco novo perto de `PROFILE_AVATAR_SIZE`) |
| 3 | `feat(app): register the character portraits and the welcome art` | `src/features/illustrations/scenes.ts`, `__tests__/scenes.test.ts`, `classArt.ts`, `__tests__/classArt.test.ts`, `ClassPortrait.tsx` |
| 4 | `feat(app): class portrait on the questionnaire result and the profile` | `app/(onboarding)/result.tsx`, `src/features/profile/ProfileHeader.tsx`, `src/features/profile/useProfileText.ts`, `app/(tabs)/profile.tsx` |
| 5 | `feat(app): welcome art as the welcome backdrop` | `app/(onboarding)/welcome.tsx`, remoção de `src/features/onboarding/welcomeArt.ts` e `__tests__/welcomeArt.test.ts` |
| 6 | `refactor(ui): drop the welcome sky and figure` | remoção de `src/ui/components/SceneSky.tsx` e `CharacterFigure.tsx`, `src/ui/index.ts`, `src/ui/tokens.ts` (só o bloco removido) |
| 7 | `feat(i18n): class label on the profile` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |
| 8 | `docs(assets): list the character portraits and the welcome art` | `assets/README.md` |
| 9 | `docs(claude): welcome screen components` | `AGENTS.md` |
| 10 | `docs(docs): profile, result, level-up and welcome with the character art` | `docs/SCREENS.md`, `docs/design/README.md` |
| 11 | `docs(features): art-character-identity` | `docs/features/art-character-identity/` |

### Arquivos compartilhados com as features sem commit

Todos os outros arquivos desta lista são só desta feature.

| Arquivo | Dividido com | Linhas desta feature | Linha da `art-today-states` alterada? |
|---------|--------------|----------------------|---------------------------------------|
| `src/features/illustrations/scenes.ts` | `art-today-states` | imports novos (intercalados pelo Biome); `ONBOARDING_SCENE_NAMES` e `ONBOARDING_SCENES` (linhas da `HEAD`); `tier_1` a `tier_4` de `null` para o import e o comentário acima de `EXTRA_ART` (linhas da `HEAD`, logo antes do bloco da ATS); bloco novo depois de `"energy_high"` nos dois registros; corpo de `characterAvatar` (linha da `HEAD`) | Não. Nada da ATS é editado; o bloco novo encosta no fim do bloco dela |
| `src/features/illustrations/__tests__/scenes.test.ts` | `art-today-states` | teste das telas do onboarding (linhas da `HEAD`); 9 nomes acrescentados depois de `"energy_high",` na lista esperada (`:198`); `describe` novo no fim do arquivo | Não. O título do teste da lista (`:183`), que a ATS reescreveu, fica como está; o `describe` novo cobre o avatar e as classes |
| `src/ui/tokens.ts` | `art-today-states` | bloco novo perto de `PROFILE_AVATAR_SIZE` (`:375`); remoção das linhas 324 a 355 | Não. O `ENERGY_PORTRAIT_SIZE` da ATS fica em `:166`, longe |
| `assets/README.md` | `art-today-states` | parágrafo novo depois do parágrafo da ATS; linhas da tabela de formatos; parágrafo do avatar em `reference/`; prompt de `welcome` | **Sim, duas linhas.** A frase de abertura ("As 32 cenas de quest, as 4 telas do onboarding, ... estão nesta pasta") e a contagem ("Hoje as 45 imagens somam cerca de 2,15 MB...") foram reescritas pela ATS, e esta feature precisa trocar as duas (5 telas, as artes novas, 59 imagens) |
| `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `quantity-progress` | `profile.resetType` e remoção de `welcome.figureA11y` | Não se aplica: a ATS não toca nos dicionários |
| `AGENTS.md` | `quantity-progress` | § Design system, linhas 186 a 189 | Não se aplica; a QP edita as linhas 149 a 175 |
| `docs/SCREENS.md` | `quantity-progress` | linhas 69, 84, 89 e 113 | Não se aplica; a QP edita a linha 63 |
| `docs/design/README.md` | já modificado na árvore | linha 112 | Não se aplica; a mudança existente está nas linhas 12 e 13 |

Para separar os commits, o caminho mais seguro é o que o `/review` já usou na ATS: partir da `HEAD`, aplicar
`.context/art-today-states/tracked.patch`, commitar a ATS e depois commitar o que sobra da árvore. Com isso, as
duas linhas compartilhadas do `assets/README.md` entram no commit da ATS com o texto dela e no desta feature como
alteração. Os hunks de `scenes.ts` ficam encostados (o `tier_4` trocado fica na linha anterior ao `hard_day` da
ATS), então o `git add -p` sem o patch não separa os dois.

Dois cuidados com os nomes:

- O helper da classe fica em `classArt.ts` e o componente em `ClassPortrait.tsx`. Nomes que diferem só na caixa
  (`classPortrait.ts` e `ClassPortrait.tsx`) quebram no sistema de arquivos do macOS, que não diferencia maiúsculas.
- O helper fica fora de `scenes.ts` para não tocar no `import type { Energy, QuestId } from "@/engine/types"` que a
  ATS reescreveu. O Biome 2.6 junta imports do mesmo módulo, então importar `ResetType` em `scenes.ts` alteraria
  essa linha.

## 10.2 Engine, data, health

N/A.

## 10.3 Assets

```bash
cp docs/design/scenes/extras/{avatar,tier_1,tier_2,tier_3,tier_4,rebuilder,starter,fighter,striver,disciplined,optimizer,seeker,challenger}.webp \
  assets/illustrations/extras/
cp docs/design/scenes/onboarding/welcome.webp assets/illustrations/onboarding/
ls -l assets/illustrations/extras/ assets/illustrations/onboarding/
```

Conferir com `cmp` que as cópias são idênticas e com `ls -l` que os pesos batem com a §5.2. Não recomprimir.

## 10.4 UI

`src/ui/tokens.ts`, logo depois de `PROFILE_AVATAR_RING` (`:377`):

```ts
/** The class portrait beside the reset type on the questionnaire result. */
export const CLASS_PORTRAIT_SIZE = 56;

/** The class portrait in the profile's class badge. */
export const CLASS_BADGE_SIZE = 24;
```

Remoção (commit 6), quando as boas-vindas deixam de usar: `WELCOME_SKY_HEIGHT_RATIO`, `SKY_VEIL`,
`FIGURE_SIDE_FADE`, `FIGURE_BOTTOM_FADE`, `WELCOME_FIGURE_MAX_HEIGHT`, `WELCOME_FIGURE_MIN_HEIGHT`,
`FIGURE_FLOAT_OFFSET`, `FIGURE_FLOAT_DURATION_MS` e `MASK_OPAQUE` (`tokens.ts:324` a `:355`), os arquivos
`src/ui/components/SceneSky.tsx` e `CharacterFigure.tsx` e as duas linhas em `src/ui/index.ts` (`:9` e `:32`).
Antes de apagar, `grep -rn` em `src` e `app` para confirmar que o único uso era `welcome.tsx` e `welcomeArt.ts`
(conferido nesta análise).

Nenhum componente novo em `src/ui`: `CroppedImage` com `round` já desenha o círculo.

## 10.5 App

### `src/features/illustrations/scenes.ts`

```ts
// imports novos (o Biome ordena por caminho)
import avatarArt from "../../../assets/illustrations/extras/avatar.webp";
import challengerArt from "../../../assets/illustrations/extras/challenger.webp";
import disciplinedArt from "../../../assets/illustrations/extras/disciplined.webp";
import fighterArt from "../../../assets/illustrations/extras/fighter.webp";
import optimizerArt from "../../../assets/illustrations/extras/optimizer.webp";
import rebuilderArt from "../../../assets/illustrations/extras/rebuilder.webp";
import seekerArt from "../../../assets/illustrations/extras/seeker.webp";
import starterArt from "../../../assets/illustrations/extras/starter.webp";
import striverArt from "../../../assets/illustrations/extras/striver.webp";
import tier1Art from "../../../assets/illustrations/extras/tier_1.webp";
import tier2Art from "../../../assets/illustrations/extras/tier_2.webp";
import tier3Art from "../../../assets/illustrations/extras/tier_3.webp";
import tier4Art from "../../../assets/illustrations/extras/tier_4.webp";
import welcomeBackdrop from "../../../assets/illustrations/onboarding/welcome.webp";

-export const ONBOARDING_SCENE_NAMES = ["questionnaire", "health", "result", "plan"] as const;
+export const ONBOARDING_SCENE_NAMES = ["welcome", "questionnaire", "health", "result", "plan"] as const;

 export const EXTRA_ART_NAMES = [
   ...
   "energy_high",
+  "avatar",
+  "rebuilder",
+  "starter",
+  "fighter",
+  "striver",
+  "disciplined",
+  "optimizer",
+  "seeker",
+  "challenger",
 ] as const;

 export const ONBOARDING_SCENES: Record<OnboardingScene, SceneSource> = {
+  welcome: welcomeBackdrop,
   questionnaire: questionnaireBackdrop,
   ...
 };

-// The level tier portraits are not drawn yet; until they are, the level screen and the profile crop a face off the
-// character sheet.
 export const EXTRA_ART: Record<ExtraArt, SceneSource> = {
   celebration: celebrationArt,
   character_sheet: characterSheetArt,
-  tier_1: null,
-  tier_2: null,
-  tier_3: null,
-  tier_4: null,
+  tier_1: tier1Art,
+  tier_2: tier2Art,
+  tier_3: tier3Art,
+  tier_4: tier4Art,
   hard_day: hardDayArt,
   ...
   energy_high: energyHighArt,
+  avatar: avatarArt,
+  rebuilder: rebuilderArt,
+  starter: starterArt,
+  fighter: fighterArt,
+  striver: striverArt,
+  disciplined: disciplinedArt,
+  optimizer: optimizerArt,
+  seeker: seekerArt,
+  challenger: challengerArt,
 };

-/** The profile picture: the tier's portrait when it exists; otherwise the calm face of the character sheet. */
+/** The profile picture: the tier's portrait; without it, the avatar art; without both, the calm face of the sheet. */
 export function characterAvatar(
   tier: LevelTier,
   art: Partial<Record<ExtraArt, SceneSource>> = EXTRA_ART,
 ): CharacterPortrait {
+  const avatar = pickScene(art, "avatar");
+  if (!hasTierPortrait(tier, art) && avatar !== null) return { source: avatar, crop: WHOLE_IMAGE };
   return tierPortraitOr(tier, art, AVATAR_FACE_CROP);
 }
```

O `characterPortrait` (tela de nível) não muda (ACI-Q7). Os testes de "avatar do Perfil" que já existem continuam
valendo sem edição: eles passam registros sem `avatar`, e a ordem nova cai na folha como antes.

### `src/features/illustrations/classArt.ts` (novo)

```ts
import type { ResetType } from "@/engine/types";
import type { ImageCrop } from "@/ui/components/CroppedImage";
import { EXTRA_ART, type ExtraArtSources, pickScene, type SceneSource } from "./scenes";

/** Head and shoulders of a class portrait, so the face fills a small circle. */
export const CLASS_PORTRAIT_CROP: ImageCrop = { x: 0.2, y: 0.02, size: 0.6 };

/** Each reset type is drawn as a class portrait named after it. */
export function classPortrait(type: ResetType, art: ExtraArtSources = EXTRA_ART): SceneSource {
  return pickScene(art, type);
}
```

`ExtraArtSources` é o tipo exportado pela `art-today-states` (`scenes.ts:246`); reaproveitado, não duplicado. O
recorte é provisório (ACI-Q5) e o `/test` confere os 8 retratos (T5).

### `src/features/illustrations/ClassPortrait.tsx` (novo)

```tsx
import type { ResetType } from "@/engine/types";
import { CroppedImage } from "@/ui/components/CroppedImage";
import { CLASS_PORTRAIT_CROP, classPortrait } from "./classArt";

export interface ClassPortraitProps {
  type: ResetType;
  /** Diameter, in pt. */
  size: number;
}

/** The class portrait in a circle; nothing when the class has no art. */
export function ClassPortrait({ type, size }: ClassPortraitProps) {
  const source = classPortrait(type);
  if (source === null) return null;
  return <CroppedImage source={source} crop={CLASS_PORTRAIT_CROP} size={size} round />;
}
```

### `app/(onboarding)/result.tsx`

```tsx
-      <Card>
-        <SectionLabel>{t("onboardingResult.resetTypeLabel")}</SectionLabel>
-        <AppText variant="heading">{t(`resetTypes.${profile.resetType}`)}</AppText>
-        <AppText tone="muted">{t("onboardingResult.resetTypeBody")}</AppText>
-      </Card>
+      <Card style={styles.resetType}>
+        <ClassPortrait type={profile.resetType} size={CLASS_PORTRAIT_SIZE} />
+        <View style={styles.resetTypeText}>
+          <SectionLabel>{t("onboardingResult.resetTypeLabel")}</SectionLabel>
+          <AppText variant="heading">{t(`resetTypes.${profile.resetType}`)}</AppText>
+          <AppText tone="muted">{t("onboardingResult.resetTypeBody")}</AppText>
+        </View>
+      </Card>

+  resetType: { flexDirection: "row", alignItems: "flex-start", gap: space[3] },
+  resetTypeText: { flex: 1, minWidth: 0, gap: space[2] },
```

O `gap: space[2]` da coluna repete o do `Card` (`Card.tsx:21`), para o texto manter o espaçamento de hoje.

### `src/features/profile/useProfileText.ts`

```ts
+  /** "Starter type": the class badge above the level. */
+  resetType(type: ResetType): string;
...
+    resetType: (type) => t("profile.resetType", { type: t(`resetTypes.${type}`) }),
```

### `src/features/profile/ProfileHeader.tsx`

```tsx
 export interface ProfileHeaderProps {
   summary: ProgramSummary;
   totalXp: number;
   tier: LevelTier;
+  resetType: ResetType;
 }

-      <View style={styles.level} accessible accessibilityLabel={text.levelA11y(level, totalXp)}>
-        <AppText variant="title">{text.levelTitle(level)}</AppText>
-        <LevelBar ... />
-      </View>
+      <View style={styles.column}>
+        <View style={styles.badge} accessible>
+          <ClassPortrait type={resetType} size={CLASS_BADGE_SIZE} />
+          <AppText variant="label" tone="muted" style={styles.badgeText}>
+            {text.resetType(resetType)}
+          </AppText>
+        </View>
+        <View style={styles.level} accessible accessibilityLabel={text.levelA11y(level, totalXp)}>
+          <AppText variant="title">{text.levelTitle(level)}</AppText>
+          <LevelBar ... />
+        </View>
+      </View>

-  level: { flex: 1, minWidth: 0, gap: space[2] },
+  column: { flex: 1, minWidth: 0, gap: space[2] },
+  badge: { flexDirection: "row", alignItems: "center", gap: space[2] },
+  badgeText: { textTransform: "uppercase", flexShrink: 1 },
+  level: { gap: space[2] },
```

O grupo do nível mantém o rótulo e a ordem de leitura de hoje; o selo é lido antes dele.

### `app/(tabs)/profile.tsx`

```tsx
-      <ProfileHeader summary={data.summary} totalXp={data.totalXp} tier={data.tier} />
+      <ProfileHeader summary={data.summary} totalXp={data.totalXp} tier={data.tier} resetType={profile.resetType} />
```

### `app/(onboarding)/welcome.tsx`

```tsx
-import { useRef } from "react";
-import { StyleSheet, useWindowDimensions, View } from "react-native";
-import { WELCOME_FIGURE_CROP, WELCOME_SKY_FOCUS, welcomeFigure, welcomeFigureHeight, welcomeSky } from "@/features/onboarding/welcomeArt";
-import { CharacterFigure } from "@/ui/components/CharacterFigure";
-import { SceneSky } from "@/ui/components/SceneSky";
-import { REPEAT_PRESS_GUARD_MS, WELCOME_SKY_HEIGHT_RATIO } from "@/ui/tokens";
+import { useRef } from "react";
+import { StyleSheet } from "react-native";
+import { DEFAULT_SCENE_FOCUS, onboardingScene } from "@/features/illustrations/scenes";
+import { CelebrationBackdrop } from "@/ui/components/Scene";
+import { REPEAT_PRESS_GUARD_MS } from "@/ui/tokens";

-  const { height: windowHeight } = useWindowDimensions();
-  const figure = welcomeFigure();
-  function renderFigure(area: HeroSpace) { ... }

     <CelebrationScreen
-      backdrop={<SceneSky source={welcomeSky()} focus={WELCOME_SKY_FOCUS} height={...} />}
+      backdrop={<CelebrationBackdrop source={onboardingScene("welcome")} focus={DEFAULT_SCENE_FOCUS} veil="graduation" />}
       overlay={<LanguageToggle />}
-      hero={renderFigure}
       align="start"
       ...

 const styles = StyleSheet.create({
-  figureArea: { justifyContent: "flex-end", alignItems: "center" },
   caption: { textAlign: "center" },
 });
```

Remover `src/features/onboarding/welcomeArt.ts` e `src/features/onboarding/__tests__/welcomeArt.test.ts`: tudo o
que eles testavam (altura da figura, recorte, céu) deixa de existir.

### Testes

`src/features/illustrations/__tests__/scenes.test.ts`:

```ts
-  it("o registro tem as 4 telas do onboarding", () => {
+  it("o registro tem as 5 telas do onboarding", () => {
     expect(Object.keys(ONBOARDING_SCENES)).toEqual([...ONBOARDING_SCENE_NAMES]);
-    expect(ONBOARDING_SCENE_NAMES).toEqual(["questionnaire", "health", "result", "plan"]);
+    expect(ONBOARDING_SCENE_NAMES).toEqual(["welcome", "questionnaire", "health", "result", "plan"]);
   });

   // lista exata de EXTRA_ART_NAMES, depois de "energy_high",
+      "avatar",
+      "rebuilder",
+      "starter",
+      "fighter",
+      "striver",
+      "disciplined",
+      "optimizer",
+      "seeker",
+      "challenger",

// describe novo no fim do arquivo
describe("retratos do personagem", () => {
  it("as 4 faixas de nível têm retrato ligado", ...);            // hasTierPortrait(1..4) === true; characterPortrait(n).crop inteiro
  it("o Perfil usa o retrato da faixa mesmo com a arte avatar", ...); // { tier_2: fakeTier, avatar: fakeAvatar } → fakeTier
  it("sem o retrato da faixa, o Perfil usa a arte avatar inteira", ...); // { tier_2: null, avatar, character_sheet } → avatar, crop inteiro
  it("sem faixa nem avatar, o Perfil volta ao rosto calmo da folha", ...); // { tier_2: null, avatar: null, character_sheet } → AVATAR_FACE_CROP
  it("a tela de nível sem retrato da faixa não usa a arte avatar", ...); // characterPortrait com avatar e sem faixa → folha, CHARACTER_FACE_CROP
  it("as boas-vindas têm a arte delas ligada", ...);              // onboardingScene("welcome") !== null
});
```

`src/features/illustrations/__tests__/classArt.test.ts` (novo):

```ts
describe("retrato da classe", () => {
  it("cada um dos 8 tipos de reset tem retrato no registro", () => {
    const missing = RESET_TYPES.filter((type) => classPortrait(type) === null);
    expect(RESET_TYPES).toHaveLength(8);
    expect(missing, "tipo de reset sem retrato ligado em EXTRA_ART").toEqual([]);
  });

  it("o nome de cada tipo de reset está em EXTRA_ART_NAMES", ...);
  it("classe sem arte fica sem retrato", ...); // classPortrait("starter", {}) e { starter: null } → null; fake → fake
  it("o recorte do retrato fica dentro da imagem", ...);
});
```

## 10.6 Docs

- `assets/README.md`: frase de abertura com as 5 telas do onboarding e as artes novas (linha da ATS); linha da
  tabela "Tela do onboarding (5)"; linha "Retrato de faixa de nível (4)" com cerca de 613 × 613 px, sem "ainda não
  gerados"; linha "Avatar (1)" apontando para `extras/avatar.webp` com limite de 100 KB; linha nova "Retrato de
  classe (8)", 1:1, cerca de 613 × 613, 100 KB, `extras/<tipo de reset>.webp`; o parágrafo sobre `reference/` e a
  folha reescrito (a folha só entra quando falta a arte); parágrafo novo, depois do da ATS, com onde cada retrato
  aparece e o fallback; linha `welcome` na tabela das telas do onboarding, com o prompt do lote 16 de
  `art-prompts.md`; contagem "59 imagens somam cerca de 2,83 MB; no limite de peso, chegariam a cerca de 6,65 MB"
  (linha da ATS).
- `AGENTS.md` § Design system (linhas 186 a 189): tirar `SceneSky` e `CharacterFigure`; as boas-vindas passam a usar
  o `CelebrationScreen` com o `CelebrationBackdrop`. Citar o `ClassPortrait` (em `src/features/illustrations`).
- `docs/SCREENS.md`: `LevelUp` (69) "Retrato da faixa"; `Welcome` (84) "Arte das boas-vindas de fundo"; `Result`
  (89) "tipo de reset com o retrato da classe"; `Profile` (113) "Avatar da faixa (sem ele, a arte `avatar`), selo
  da classe".
- `docs/design/README.md` (linha 112): a folha do personagem passa a ser o último recurso do avatar e da tela de
  nível, e sai das boas-vindas.

## 10.7 i18n

```ts
// pt-BR
profile: {
  ...
  resetType: "Tipo {{type}}",
},
welcome: {
  // figureA11y removida
},

// en
profile: {
  ...
  resetType: "{{type}} type",
},
```

A ordem dos termos segue `profile.formed.meta` (`"Tipo {{type}} · foco {{pillar}}"` / `"{{type}} type · {{pillar}}
focus"`). Usar a skill `/i18n-sync`.

## 10.8 Pendências manuais (pós-entrega)

- **ACI-P1. Conferir no iPhone, pelo Expo Go, os retratos e o fundo das boas-vindas.** Por quê: o navegador não
  mostra a nitidez a 3x, o VoiceOver nem a área da ilha dinâmica. Como: `pnpm start`, abrir o Perfil (selo e
  avatar), refazer o questionário até o resultado sem confirmar no fim (Ajustes, "Descartar respostas novas"), e
  olhar as boas-vindas com o VoiceOver ligado. Vai para `docs/PENDING.md` no `/review`.

Nenhuma reinstalação, permissão, migration ou backup. O Expo Go pega a mudança sozinho. Rollback: reverter os
commits basta; nenhum dado é gravado.

---

# Perguntas em aberto

Todas já têm opção adotada; o relatório do `/cycle` as leva ao usuário.

- **ACI-Q1. No Perfil, o retrato grande é a faixa ou a classe?** Opções: faixa no anel de 96 pt e classe num selo
  pequeno; classe no anel e faixa só em "Subiu de nível". **Adotada:** faixa no anel, classe no selo de 24 pt acima
  do nível (recomendação da spec). Porquê: a faixa muda com o progresso e o PRODUCT-SPEC § Faixas de nível diz que
  ela troca a imagem do personagem no Perfil.
- **ACI-Q2. Os retratos precisam de rótulo de acessibilidade próprio?** A spec lista "rótulos de acessibilidade dos
  retratos" no impacto de i18n. Opções: um rótulo por retrato (8 classes, 4 faixas, avatar e boas-vindas, cerca de
  14 chaves por idioma); retratos decorativos, com o texto ao lado dizendo o mesmo. **Adotada:** decorativos, como
  na ATS-Q4. Porquê: em todo lugar o nome da classe ou a faixa já está escrito ao lado, e o `CroppedImage` e o
  `CelebrationPortrait` já escondem a imagem do leitor. A única chave nova é o texto visível do selo.
- **ACI-Q3. Sem a arte `welcome`, as boas-vindas voltam ao céu com a figura?** Opções: manter a composição antiga
  como fallback; fundo escuro com véu. **Adotada:** fundo escuro com véu. Porquê: é o comportamento de toda tela do
  onboarding sem imagem (`assets/README.md`), e manter a composição antiga como fallback deixaria dois componentes
  e nove tokens vivos só para um caso que não acontece com o arquivo no bundle.
- **ACI-Q4. Apagar o que só as boas-vindas usavam?** `SceneSky`, `CharacterFigure`, `welcomeArt.ts` e o teste,
  nove tokens e `welcome.figureA11y`. Opções: apagar; deixar no design system para uso futuro. **Adotada:**
  apagar, num commit `refactor(ui)` separado. Porquê: a própria tarefa deixa esse código sem uso, a spec diz que o
  céu e a figura "saem das boas-vindas" e código morto entra como achado no `/review`. Descartada: manter, que é o
  menor diff mas deixa 9 tokens e dois componentes sem chamador.
- **ACI-Q5. Recorte do retrato da classe.** Opções: imagem inteira no círculo; recorte de cabeça e ombros igual
  para as 8; um recorte por classe. **Adotada:** um recorte para as 8, `{ x: 0.2, y: 0.02, size: 0.6 }`,
  provisório, conferido no `/test` (T5). Porquê: no selo de 24 pt a imagem inteira deixa o rosto com uns 8 pt; um
  recorte por classe é ajuste fino que a spec não pede. Risco: no `rebuilder` o rosto fica fora do centro.
- **ACI-Q6. A arte `avatar` substitui a folha de vez?** Opções: faixa → `avatar` → folha; faixa → `avatar`.
  **Adotada:** faixa → `avatar` → folha. Porquê: cumpre a spec ("sem retrato de faixa, o avatar usa a arte
  `avatar`") e mantém válidos os testes que já existem, que passam registros sem `avatar`.
- **ACI-Q7. "Subiu de nível" sem retrato da faixa usa a arte `avatar`?** Opções: sim; não, continua com o rosto
  sorrindo da folha. **Adotada:** não. Porquê: a spec só fala do avatar do Perfil, e a frase "O personagem muda de
  visual" depende de haver retrato da faixa (`hasTierPortrait`). Na prática não aparece: as 4 faixas têm arte.
- **ACI-Q8. Onde fica o selo da classe no Perfil?** Opções: acima de "Nível N", fora do grupo acessível do nível;
  dentro do grupo, entrando no `levelA11y`; ao lado do título na mesma linha. **Adotada:** acima, fora do grupo.
  Porquê: segue o padrão de rótulo mono acima do título (eyebrow), não mexe no rótulo do nível nem na chave
  `profile.level.a11y` e cabe no SE.
- **ACI-Q9. Fundo das boas-vindas: véu `graduation` ou `day`?** **Adotada:** `graduation`, o mesmo da abertura da
  revisão. Porquê: sólido nos 45% de baixo, onde fica o texto, e mais leve no topo, onde está o rosto.
- **ACI-Q10. O PRODUCT-SPEC § Ilustrações deve listar as artes extras?** A "Lista da v1" fala em 32 cenas, 4 telas
  do onboarding e 1 avatar. Opções: propor a atualização; deixar como está. **Adotada:** não editar (política do
  `/cycle`) e propor ao usuário este texto: "Lista da v1: 32 cenas de quest, 5 telas de onboarding (com as
  boas-vindas), o avatar, 4 retratos de faixa de nível, 8 retratos de classe e as artes de estado da Hoje e de
  energia." Não muda nenhuma regra.
