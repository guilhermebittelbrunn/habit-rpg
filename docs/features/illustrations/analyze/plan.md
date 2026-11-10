# Plano: illustrations (F8, Ilustrações)

Spec de origem: [`specs/illustrations.md`](../../../../specs/illustrations.md) (`status: approved`, F8). Depende da F3
(`today-screen`), que deixou o `QuestCard`; usa também as telas da F2 (`onboarding-questionnaire`) e o Insight da F5
(`insight-profile`). Tudo isso está no working tree sem commit, revisado e testado (974 testes verdes no `/test` da F7).

Plano feito em rodada autônoma do `/cycle` (2026-11-10), sem perguntas ao usuário. Ordem de decisão:
`.claude/cycle-policy.md`, depois a spec, depois o `PRODUCT-SPEC.md` ou o padrão do repo e, na ambiguidade real, o
menor raio de impacto. A numeração continua a da F7: regras a partir de R201, decisões a partir de D224, perguntas a
partir de Q86, pendências a partir de P13. Os critérios do `/test` (T1 em diante) são locais a este plano.

**Entrega em modo degradado (decisão do orquestrador desta rodada, D224).** O ciclo não tem gerador de imagem
autorizado e não usa serviço externo sem o usuário pedir. Então a F8 desta rodada não produz arte raster (avatar, 32
cenas 2,5:1, 4 telas 9:16). Ela entrega o que permite receber essas imagens sem mexer em código de tela: o componente
que aplica imagem, gradiente e vinheta; o registro de imagens por quest e por tela; os 7 ícones vetoriais dos pilares;
o `assets/README.md` com o guia de estilo, os formatos, os nomes de arquivo e os prompts; e os testes do registro. Gerar
as imagens fica como pendência manual (P13). Sem imagem nenhuma, que é o estado do app hoje, as telas ficam iguais ao
que são agora, com os ícones dos pilares a mais.

As skills `brainstorming`, `frontend-design` e `ui-ux-pro-max` continuam fora de `~/.claude/skills` (conferido em
2026-11-10; o item segue aberto no `docs/PENDING.md` com "antes da F8"). A direção visual da §6.4 saiu só dos tokens,
dos componentes do repo e do § Ilustrações do `PRODUCT-SPEC.md`.

---

## Etapa 1. Análise

### 1. Contexto

**Resumo.** O app ganha o encaixe para as ilustrações próprias: um card de quest que mostra a cena da quest numa faixa
2,5:1 com véu e vinheta por baixo do nome, um fundo ilustrado para as telas do onboarding, um registro que liga cada
quest e cada tela a um arquivo opcional e os ícones vetoriais dos 7 pilares no resultado do questionário e no Insight.
O `assets/README.md` diz como gerar cada imagem e onde colocá-la.

**Objetivos (corte mínimo da spec):**

| Item da spec | Nesta rodada |
|--------------|--------------|
| Folha de referência do avatar (1:1) | Fica aberto (P13). O README traz o prompt, o tamanho e o caminho. |
| 32 cenas de quest (2,5:1) e 4 telas de onboarding (9:16), em WebP otimizado | Fica aberto (P13). O registro, os nomes de arquivo, os limites de tamanho e os prompts entram. |
| Ícones vetoriais dos 7 pilares | Entra: `react-native-svg`, desenho próprio, aplicados no resultado do onboarding e nas taxas por pilar do Insight. |
| Componente que aplica imagem + gradiente/vinheta mantendo a leitura do texto | Entra: `SceneBanner` (card) e `SceneBackdrop` (tela), com `IllustratedScreen` e o `QuestCard` usando os dois. |
| Registro dos prompts em `assets/README.md`, sem citar obras, personagens, estúdios ou artistas | Entra, com os prompts propostos (ainda não usados). |

**Fora de escopo:**

- Animações (spec, § Fora do corte).
- Gerar, otimizar ou versionar qualquer imagem raster nesta rodada (D224).
- Cena nos cards do plano se–então e da revisão do onboarding (`PlanQuestCard`) e nos "Hábitos formados" do Perfil. O
  sinal de pronto da spec fala só dos cards da Hoje (Q92).
- Mostrar o avatar em alguma tela. A spec pede a folha de referência para manter o personagem igual entre as cenas,
  não um lugar no app (Q91).
- Ícone por quest. O `PRODUCT-SPEC.md` § Ilustrações diz "até a F8, os cards usam um gradiente escuro com o ícone da
  quest", mas a F3 não fez isso: o `QuestCard` é um `Card` liso (`QuestCard.tsx:34-64`, `Card.tsx:14-22`). O fallback
  desta feature é o card de hoje (Q86).

**Corte mínimo que dá para usar no iPhone no dia seguinte.** Os ícones dos pilares aparecem já. As cenas aparecem no
dia em que a P13 for feita: arquivo no caminho certo e uma linha no registro, sem tocar em tela.

**Camadas:** `ui` (componentes, ícones, tokens), `app` (registro e ícone por pilar em `src/features/illustrations`,
rotas), `assets` (README e pastas), `config` (`.gitignore`), `claude` (`AGENTS.md`). Sem `engine`, `data`, `health`
nem `i18n`.

**Roda no Expo Go?** Sim. A imagem usa o `Image` do React Native; o gradiente e a vinheta, o `react-native-svg`, que
está na lista do `AGENTS.md`. Nenhuma dependência nova (D226).

**Dependências.** F3 (`QuestCard`, `app/(tabs)/today.tsx`), F2 (telas do onboarding), F5 (`RateList`). Todas `done` no
`/test` e no working tree sem commit.

**Muda regra do motor?** Não. As regras desta feature são de apresentação (§7) e vêm do `PRODUCT-SPEC.md` §
Ilustrações.

#### 1.1 Fontes lidas

- `specs/illustrations.md` inteira.
- `docs/PRODUCT-SPEC.md` § Ilustrações (linhas 386-402), § Roadmap (F8, linha 371), § Questionário (as telas do
  onboarding, linhas 66-124).
- `docs/KNOWLEDGE-BASE.md`: nenhuma regra fala de imagem, ícone ou visual (busca por "imag", "visual", "ilustr",
  "ícone"). N/A.
- `AGENTS.md` § Design system, § Telas, § Módulos nativos permitidos, § Testes.
- `.claude/cycle-policy.md`, `docs/feature-analysis-guide.md`, `docs/PENDING.md`.
- Código: `src/ui/tokens.ts`, `src/ui/index.ts`, `src/ui/components/{QuestCard,Card,Screen,AppText,RadarChart}.tsx`,
  `src/ui/icons/TabIcons.tsx`, `src/engine/catalog/quests.ts`, `src/engine/types.ts` (`PILLARS` na linha 31, `QuestId`
  na 163), `app/(tabs)/today.tsx`, `app/(onboarding)/*.tsx`, `src/features/onboarding/PlanQuestCard.tsx`,
  `src/features/insight/RateList.tsx`, `src/features/insight/PillarRadarCard.tsx`, `vitest.config.mts`,
  `metro.config.js`, `biome.json`, `tsconfig.json`, `.gitignore`, `package.json`.
- Plano da F7 (`docs/features/backup-settings/analyze/plan.md`) para o formato e a numeração.

#### 1.2 Referências não lidas

- As gravações do app de referência. Não estão no repositório e o pedido é não copiar nada delas. Os ícones e os
  prompts deste plano não partem de nenhuma imagem dele.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Alternativa descartada | Por quê |
|---|---------|------------------------|---------|
| D224 | Entrega em modo degradado: componente, registro, ícones, README e testes; nenhuma imagem raster. Gerar as imagens vira a P13. A spec continua aberta nos itens de imagem, e o `/spec --sync` não a marca como entregue | Gerar as imagens com um serviço externo; adiar a F8 inteira | Decisão do orquestrador desta rodada: não há gerador autorizado e serviço externo exige pedido do usuário. Adiar tudo deixaria os ícones dos pilares e o encaixe parados sem motivo. |
| D225 | Pasta plana `docs/features/illustrations/`, sem `epic.md` | Tratar como épico | A spec não tem subtarefas. |
| D226 | `Image` do React Native para as cenas, gradiente e vinheta com `LinearGradient` e `RadialGradient` do `react-native-svg` | `expo-image`; `expo-linear-gradient` | Nenhum dos dois está na lista do `AGENTS.md` nem em `package.json`. O `Image` do RN lê WebP no iOS e no web, e o `react-native-svg` já desenha o radar (`RadarChart.tsx`). |
| D227 | Registro em `src/features/illustrations/scenes.ts`: `QUEST_SCENES: Record<QuestId, ImageSourcePropType \| null>` com as 32 quests escritas uma a uma (todas `null` hoje) e `ONBOARDING_SCENES: Record<OnboardingScene, ImageSourcePropType \| null>`. Para ligar uma imagem: um `import` do arquivo e trocar o `null` pela variável | Registro em `src/ui`; `require.context` sobre a pasta; mapa `Partial` | O registro é chaveado por `QuestId`, tipo do motor, e `src/ui` não importa o motor (`AGENTS.md` § Camadas). O `Record` completo faz o `tsc` acusar quest nova sem linha. `require.context` acharia os arquivos sozinho, mas é experimental no Metro e um nome com erro de digitação sumiria em silêncio. |
| D228 | O registro importa as imagens com `import x from "…webp"` (ESM), não com `require` | `require("…webp")` | O Vitest roda o `import` de `.webp` pelo Vite e devolve o caminho (medido nesta análise num diretório temporário com o Vitest 5.1.0 do repo: o teste passou e o valor importado é verdadeiro). Com `require`, o Node tentaria ler a imagem como JS e o teste do registro quebraria no dia em que a primeira imagem entrasse. O Metro aceita os dois. Os tipos vêm de `src/features/illustrations/images.d.ts` (`declare module "*.webp"` e `"*.png"`), porque o Expo não declara módulos de imagem (`node_modules/expo/types/global.d.ts` só declara CSS). |
| D229 | Arquivos em `assets/illustrations/quests/<questId>.webp`, `assets/illustrations/onboarding/<scene>.webp` e `assets/illustrations/reference/avatar.webp`. O nome do arquivo é o id da quest como está no catálogo (`phone_out_of_bedroom.webp`) | Nomes em kebab-case; pasta única | O id é a chave do registro e do i18n (`quests.<id>`); repetir o mesmo texto evita tabela de tradução de nome. |
| D230 | As 4 telas do onboarding com fundo são `questionnaire` (`questions.tsx`, todas as perguntas), `health` (`health.tsx`), `result` (`result.tsx`) e `plan` (`if-then.tsx` e `plan-review.tsx`, a mesma imagem) | Criar uma tela de boas-vindas; uma imagem por rota (5) | O `PRODUCT-SPEC.md` diz 4 telas sem dizer quais, e o onboarding tem 5 rotas. As duas telas finais são o mesmo momento ("Plano se–então e revisão", § Montagem do plano, item 8). Tela nova está fora do corte (Q87). |
| D231 | Card com imagem: faixa 2,5:1 no topo do card, de borda a borda, com a imagem em `cover`; o nome da quest fica sobre a parte de baixo da faixa, num bloco com véu próprio (uma rampa de 0 até `SCENE_SCRIM_OPACITY` em `SCENE_FADE_HEIGHT` e véu cheio atrás do texto). A faixa tem no mínimo `largura / 2,5` de altura e cresce se o nome precisar de mais linhas. Uma vinheta radial leve escurece as bordas. O resto do card (frase, meta, rótulos, ações) fica como hoje, no fundo opaco | Imagem de fundo do card inteiro; nome abaixo da faixa; véu em posições fixas | O card tem altura variável (ações, meta, legenda), então a imagem no card inteiro não respeita o 2,5:1. O guia de estilo pede texto sobre a imagem com gradiente por cima ("o app aplica gradiente e vinheta por cima para manter a leitura"). Um véu preso ao bloco do nome cobre o texto com qualquer número de linhas, o que um véu em posição fixa não garante (nome longo como "Refeição com proteína e vegetais" quebra em 2 ou 3 linhas no iPhone SE). |
| D232 | Tela com imagem: `IllustratedScreen` = `Screen` + `SceneBackdrop` (imagem em `cover` atrás de tudo, véu uniforme da cor do fundo em `SCREEN_SCRIM_OPACITY` e vinheta). O `Screen` ganha a prop opcional `backdrop?: ReactNode`, desenhada atrás do conteúdo e do rodapé | Prop `scene` direto no `Screen`; `IllustratedScreen` copiando o `Screen` | A spec põe `IllustratedScreen` no barril da UI. Uma prop genérica no `Screen` mantém um só lugar para safe area, rolagem e rodapé. O texto das telas do onboarding começa no topo e rola, então só um véu uniforme garante a leitura em qualquer posição. |
| D233 | Sem imagem (`null`) ou com falha ao carregar (`onError`), os componentes desenham exatamente o que existe hoje: o `QuestCard` cai no JSX atual sem faixa e o `IllustratedScreen` é um `Screen` sem `backdrop` | Placeholder com gradiente e ícone da quest | Pedido do orquestrador: sem imagem, o app fica igual ou melhor que hoje. Placeholder mudaria todos os cards de uma vez, sem arte para justificar (Q86). |
| D234 | Imagens decorativas: escondidas da acessibilidade (`accessible={false}`, `importantForAccessibility="no-hide-descendants"`, `accessibilityElementsHidden`, `aria-hidden`), sem `accessibilityLabel`. O nome da quest continua como texto e é lido como hoje | `accessibilityLabel` descrevendo a cena | A cena repete o nome da quest; descrever "pessoa bebendo água na cozinha" no leitor de tela é ruído. Imagem decorativa sem rótulo é a prática de acessibilidade (alt vazio). Sem chave nova no i18n. |
| D235 | Ícones dos pilares em `src/ui/icons/PillarIcons.tsx`, no molde de `TabIcons.tsx` (`{ color, size }`, `viewBox` 24, traço 2), sete componentes nomeados. O mapa `Pillar → ícone` fica em `src/features/illustrations/PillarIcon.tsx` (`Record<Pillar, …>`). Ao lado do nome do pilar, o ícone é decorativo e fica escondido; sozinho, recebe `accessibilityLabel = t("pillars.<id>")`, chave que já existe | Ícone chaveado por `Pillar` dentro de `src/ui` | Mesmo motivo da D227: `src/ui` não importa tipo do motor. As chaves `pillars.*` existem nos dois idiomas (`pt-BR.ts:775`), então nenhuma chave nova. |
| D236 | Formas próprias e simples, nada partindo do app de referência: Corpo = haltere; Mente = flor de lótus de três pétalas; Sono = lua crescente; Alimentação = folha com nervura; Garra = raio; Relações = dois círculos entrelaçados; Propósito = estrela de quatro pontas (bússola) | Ícones de uma biblioteca | Biblioteca é dependência nova. Formas geométricas de uso comum, desenhadas à mão em `Path`/`Circle`, evitam semelhança com qualquer arte existente. |
| D237 | Onde os ícones entram: as 7 linhas de pilar do resultado do questionário (`result.tsx:64-76`) e as linhas de taxa por pilar do Insight (`RateList.tsx:72-88`, só `kind="pillars"`). Cor: `colors.gold` no pilar foco, `colors.textMuted` nos outros, como o texto da linha | Também no radar, no card de foco, no Perfil e na legenda do plano | Menor raio que cumpre "onde os pilares aparecem" nas duas telas citadas pelo orquestrador. O radar desenha rótulos em SVG com espaço contado (`RADAR_LABEL_SPACE`), e encaixar ícone ali mexe no layout já testado. |
| D238 | Limites por arquivo: cena de quest 1200 × 480 px e até 100 KB; tela do onboarding 1080 × 1920 px e até 250 KB; avatar 1024 × 1024 px, sem limite e fora do bundle (nenhum código importa). Os testes conferem os bytes dos arquivos presentes. Provisório (Q89) | Sem limite; limite só no README | A spec pede "limite por imagem a definir no plano". 1200 px cobre o card de 358 pt a 3x (1074 px). No pior caso, 32 × 100 KB + 4 × 250 KB = 4,2 MB no bundle. |
| D239 | Véu do card e da tela em 0,85 de opacidade (cor `colors.surface` no card, `colors.background` na tela), vinheta em 0,35. Provisório (Q90), a calibrar com as imagens reais | 0,6 (imagem mais visível) | Conta de pior caso, imagem branca atrás: texto creme `#EEE4D1` sobre o véu do card a 0,85 fica em 9,2:1; na tela, texto creme fica em 10,8:1 e o cinza `#A39A8C` em 4,8:1, acima dos 4,5:1. A 0,7 o cinza cairia para perto de 3,9:1 na tela. Como só o nome fica sobre a faixa do card, o cinza nunca fica sobre a imagem no card. |
| D240 | Prompts do README em inglês, explicação em português | Prompts em português | O prompt é entrada de ferramenta, e os geradores costumam seguir melhor em inglês; o resto do README segue a regra de documentação em português (`AGENTS.md` § Princípios). |
| D241 | Teste novo em `src/features/illustrations/__tests__/scenes.test.ts` (o `include` do `vitest.config.mts` já cobre `src/**/__tests__/**/*.test.ts`). O teste importa `scenes.ts`, que só tem `import type` do React Native, e lê `assets/illustrations/` com `node:fs` | Teste no motor | O registro mora na feature (D227). Os ícones e componentes não têm teste unitário (telas não têm na v1); o `tsc` cobre o `Record<Pillar>`. |
| D242 | `.gitignore` ganha `assets/illustrations/__qa__/`, a pasta onde o `/test` põe a imagem de teste temporária | Pôr a imagem de teste em `quests/` e confiar na limpeza | A imagem de teste nunca entra num commit por engano. O registro editado no `/test` volta ao original com `cmp` (§10). |
| D243 | Sem chave nova no i18n | Chaves de `accessibilityLabel` para cenas | D234 e D235. A paridade (`parity.test.ts`) não muda. |

### 3. Dados (SQLite)

N/A. Sem tabela, coluna, migration ou mudança no formato do backup. O programa em andamento não é tocado.

### 4. Contrato: tipos do motor

N/A no motor. Os tipos novos ficam na feature e na UI (§10.4 e §10.5). Leitura do motor: `QuestId` (`types.ts:163`),
`Pillar` e `PILLARS` (`types.ts:31-32`) e `QUEST_CATALOG` (`catalog/quests.ts:6`, só no teste).

### 5. Saúde

N/A.

### 6. Telas

#### 6.1 Rotas

Nenhuma rota nova. Mudam:

| Rota | Mudança |
|------|---------|
| `app/(tabs)/today.tsx` | `QuestCard` recebe `scene={questScene(quest.questId)}` (linhas 207-218). |
| `app/(onboarding)/questions.tsx` | `Screen` → `IllustratedScreen scene={onboardingScene("questionnaire")}`, mantendo o `key={question.id}`. |
| `app/(onboarding)/health.tsx` | `Screen` → `IllustratedScreen scene={onboardingScene("health")}`. |
| `app/(onboarding)/result.tsx` | `Screen` → `IllustratedScreen scene={onboardingScene("result")}`; `PillarIcon` à esquerda do nome em cada linha de pilar. |
| `app/(onboarding)/if-then.tsx` e `plan-review.tsx` | `Screen` → `IllustratedScreen scene={onboardingScene("plan")}`. |

Os estados de carregando e erro dessas rotas (`BootLoading`, `OnboardingError`, `BootError`) continuam sem imagem.

#### 6.2 Hooks

Nenhum hook de caso de uso novo. `questScene(id)` e `onboardingScene(name)` são funções puras de leitura do registro.
O controle de falha de carga (`onError`) fica dentro do componente de UI (estado local `failed`).

#### 6.3 Componentes e estados

| Componente | Onde | Sem imagem | Com imagem | Falha ao carregar |
|------------|------|------------|------------|-------------------|
| `SceneBanner` | `src/ui/components/Scene.tsx` | não renderiza | faixa 2,5:1 com imagem, vinheta e o bloco do título com véu | `onError` → `onFailed()`; o `QuestCard` volta ao card de hoje |
| `SceneBackdrop` | `src/ui/components/Scene.tsx` | não renderiza | imagem `cover` em tela cheia, véu uniforme e vinheta, atrás do conteúdo, sem receber toque | `onError` → não renderiza |
| `IllustratedScreen` | `src/ui/components/IllustratedScreen.tsx` | igual a `Screen` | `Screen` com `backdrop` | igual a `Screen` |
| `QuestCard` | `src/ui/components/QuestCard.tsx` | JSX de hoje, sem mudança | faixa com o nome; frase, meta, rótulos e ações abaixo | JSX de hoje |
| Ícones dos pilares | `src/ui/icons/PillarIcons.tsx` | sempre desenhados | - | - |
| `PillarIcon` | `src/features/illustrations/PillarIcon.tsx` | escolhe o ícone pelo `Pillar` | - | - |

Pontos de atenção para o `/develop`:

- `pointerEvents="none"` em toda camada de imagem e véu, para não roubar toque das ações do card nem da rolagem.
- Ids de gradiente únicos por instância (`useId()` sem os caracteres que não servem em `url(#…)`, por exemplo
  `.replace(/[^a-zA-Z0-9_-]/g, "")`). No web o `react-native-svg` gera `<svg>` no DOM, e ids repetidos em vários cards
  apontam para o gradiente de outro card.
- A faixa ocupa a largura do card de borda a borda: margem negativa igual ao `padding` do `Card` (`space[4]`) e
  `overflow: "hidden"` com o mesmo `radius.lg`, só no caminho com imagem.
- Altura mínima da faixa por `onLayout` (`width / QUEST_SCENE_ASPECT_RATIO`), com `justifyContent: "flex-end"` para o
  bloco do nome.
- No `Screen`, o `backdrop` entra como primeiro filho do `SafeAreaView`, em `StyleSheet.absoluteFill`. O rodapé já tem
  fundo opaco (`Screen.tsx:55`) e continua cobrindo a imagem.

#### 6.4 Direção visual

- Cena do card: a imagem aparece inteira na metade de cima da faixa; a de baixo escurece até a cor do card, e o nome
  (`heading`, creme) fica ali. O resto do card segue igual, então a cena parece "a capa" do card.
- Tela do onboarding: a imagem aparece como atmosfera, bem escurecida (D239). Os cards por cima continuam opacos.
- Ícones dos pilares: 20 pt, traço 2, cor do texto da linha (dourado no foco). Ficam à esquerda do nome, com
  `space[2]` de distância.
- Prompts: composição com espaço vazio e escuro na parte de baixo da cena de card (onde fica o nome) e na metade de
  baixo da tela 9:16, como o § Ilustrações pede ("espaço vazio do lado do texto").

### 7. Regras

Regras de apresentação. Nenhuma regra do motor muda.

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| R201 | Cena de quest em 2,5:1, tela do onboarding em 9:16, avatar em 1:1 | `PRODUCT-SPEC.md` § Ilustrações, Regras | `QUEST_SCENE_ASPECT_RATIO = 2.5`, `ONBOARDING_SCENE_ASPECT_RATIO = 9 / 16` em `tokens.ts` | `/test` T5 (proporção medida); README |
| R202 | Uma cena por quest do catálogo (32), 4 telas do onboarding, 1 avatar | `PRODUCT-SPEC.md` § Ilustrações, Lista da v1 | `ONBOARDING_SCENE_NAMES` | `scenes.test.ts`: "o registro tem uma entrada para cada uma das 32 quests do catálogo" e "o registro tem as 4 telas do onboarding" |
| R203 | Gradiente e vinheta sobre a imagem para manter a leitura do texto | `PRODUCT-SPEC.md` § Ilustrações, Guia de estilo | `SCENE_SCRIM_OPACITY = 0.85`, `SCREEN_SCRIM_OPACITY = 0.85`, `SCENE_VIGNETTE_OPACITY = 0.35`, `SCENE_FADE_HEIGHT = 24` (provisórias, Q90) | `/test` T5, T6, T7 (contraste com imagem branca) |
| R204 | Sem imagem ou com falha, o card e a tela ficam como hoje | Pedido do orquestrador (D233); `PRODUCT-SPEC.md` § Ilustrações ("até a F8…") | - | `scenes.test.ts`: "quest sem imagem registrada cai no fallback"; `/test` T1, T2, T8 |
| R205 | Os 7 pilares têm ícone vetorial | `PRODUCT-SPEC.md` § Ilustrações, Lista da v1 | `PILLAR_ICON_SIZE = 20` | `tsc` (`Record<Pillar, …>`); `/test` T3, T4 |
| R206 | Limite de peso por arquivo | spec, § Riscos ("limite por imagem a definir no plano") | `MAX_QUEST_SCENE_BYTES = 100_000`, `MAX_ONBOARDING_SCENE_BYTES = 250_000` (provisórias, Q89) | `scenes.test.ts`: "todo arquivo presente respeita o limite de bytes" |
| R207 | Nada copiado do app de referência; prompts sem obras, personagens, estúdios ou artistas | `PRODUCT-SPEC.md` § Ilustrações, Regras; `cycle-policy.md` § 2 | - | `/review` lê o README; `/test` T16 |
| R208 | Todo arquivo na pasta de cenas tem nome de id conhecido, formato `.webp` e linha no registro | Consequência da D227 (nome com erro de digitação não pode sumir em silêncio) | - | `scenes.test.ts`: "todo arquivo presente tem nome de quest do catálogo e extensão .webp", "todo arquivo presente está ligado no registro" |

### 8. i18n

N/A (D243). Os textos que aparecem sobre a imagem já existem: `quests.<id>.name` e `pillars.<id>`. O `/test` confere os
dois idiomas porque o comprimento dos nomes em en e pt-BR muda a altura do bloco do título.

### 9. Testes

`src/features/illustrations/__tests__/scenes.test.ts` (Vitest, ambiente node):

| Teste | O que prova |
|-------|-------------|
| o registro tem uma entrada para cada uma das 32 quests do catálogo | `Object.keys(QUEST_SCENES)` ordenado igual aos ids de `QUEST_CATALOG`, tamanho 32; cada valor é `null` ou verdadeiro |
| o registro tem as 4 telas do onboarding | `Object.keys(ONBOARDING_SCENES)` igual a `ONBOARDING_SCENE_NAMES` (`questionnaire`, `health`, `result`, `plan`) |
| quest sem imagem registrada cai no fallback | `pickScene({ water: null }, "water")` e `pickScene({}, "water")` devolvem `null`; `pickScene({ water: fake }, "water")` devolve `fake`; `questScene("water")` devolve `null` hoje |
| todo arquivo presente tem nome de quest do catálogo e extensão .webp | `readdirSync` de `assets/illustrations/quests` e `onboarding` (pasta ausente = vazia; ignora `.gitkeep`): cada arquivo casa com `<id>.webp` de um id conhecido; a mensagem de erro cita o arquivo |
| todo arquivo presente está ligado no registro | para cada `<id>.webp` presente, `QUEST_SCENES[id]` (ou `ONBOARDING_SCENES[name]`) não é `null` |
| toda entrada ligada no registro tem o arquivo na pasta | o inverso: valor não nulo sem arquivo falha (o Metro já falharia ao montar o bundle, mas o teste diz qual) |
| todo arquivo presente respeita o limite de bytes | `statSync(file).size` ≤ `MAX_QUEST_SCENE_BYTES` ou `MAX_ONBOARDING_SCENE_BYTES` |

Hoje as pastas estão vazias, então os quatro últimos passam sem nada a conferir. O `/test` prova que eles pegam o erro
com arquivos temporários (T9, T10).

Os caminhos das pastas saem de `fileURLToPath(new URL("../../../../assets/illustrations/…", import.meta.url))`, no molde
do `vitest.config.mts`.

Sem teste para os componentes nem para os ícones (telas não têm teste unitário na v1, `AGENTS.md` § Testes).

### 10. Como o `/test` verifica

Passada única do `analista-qa` no `pnpm web`, em 390 × 844 e 375 × 667, em pt-BR e en.

**Chegar a um programa.** Como na §10 da F7: questionário com A2 Saúde + Carreira, S11 Acordar + Café da manhã. A
Hoje deve ter "Beber água" (`water`, base universal) e uma quest de nome longo; se "Refeição com proteína e
vegetais" (`balanced_meal`) não estiver no plano, trocar uma quest por ela na revisão do onboarding.

**Imagem de teste temporária (pior caso, branca).** Nunca em `quests/` nem em `onboarding/` fora dos passos T9 e T10.

```sh
mkdir -p assets/illustrations/__qa__
sips -s format png -p 480 1200 --padColor FFFFFF assets/icon.png --out assets/illustrations/__qa__/white-card.png
sips -s format png -p 1920 1080 --padColor FFFFFF assets/icon.png --out assets/illustrations/__qa__/white-screen.png
printf 'not an image' > assets/illustrations/__qa__/broken.png
cp src/features/illustrations/scenes.ts /tmp/scenes.ts.qa-backup
```

Ligar no registro, só durante a passada: `import qaCard from "../../../assets/illustrations/__qa__/white-card.png"`,
`water: qaCard`, `balanced_meal: qaCard`; `import qaScreen from "…/__qa__/white-screen.png"`, `health: qaScreen`. Para
T8, `import qaBroken from "…/__qa__/broken.png"` e `water: qaBroken`. Se a imagem branca com o ícone no meio não for
o pior caso no ponto do nome, usar `sips` com `-p` maior para a área branca cobrir a faixa toda.

**Fim da passada (obrigatório, mesmo se algo falhar):** `cp /tmp/scenes.ts.qa-backup src/features/illustrations/scenes.ts`,
`cmp` dos dois sem diferença, `rm -rf assets/illustrations/__qa__`, nenhum arquivo além de `.gitkeep` em `quests/` e
`onboarding/`, `pnpm test` verde de novo, porta 8081 devolvida.

**Contraste.** Amostrar no screenshot a cor do fundo logo atrás do nome (com a ferramenta que houver) e calcular a
razão contra `#EEE4D1`. Sem ferramenta de amostragem, ler no DOM o `stop-opacity` do véu atrás do bloco do título
(esperado 0,85 ou mais em toda a altura do texto) e aplicar a conta da D239.

#### 10.0 Critérios que serão verificados

| # | Fluxo | Esperado |
|---|-------|----------|
| T1 | Hoje sem imagem | Registro como entregue (tudo `null`): os cards não têm `<img>` nem `<svg>` de gradiente; padding, ordem dos textos, cores e ações iguais às da F3; nenhuma rolagem horizontal. O `/review` confirma por leitura que o caminho sem imagem do `QuestCard` é o JSX anterior |
| T2 | Onboarding sem imagem | As 5 rotas (`questions`, `health`, `result`, `if-then`, `plan-review`) sem `<img>` de fundo, fundo `colors.background`, rodapé e rolagem como antes |
| T3 | Ícones no resultado | Na tela de resultado, as 7 linhas de pilar têm ícone à esquerda do nome, cada um com forma diferente (D236); o do foco em dourado, os outros em cinza; o leitor de tela lê a linha como antes (o `accessibilityLabel` da barra não muda e o ícone não aparece na árvore de acessibilidade) |
| T4 | Ícones no Insight | Na aba Insight, "Taxa por pilar" com ícone em cada linha, foco em dourado; a lista por semana sem ícone; sem dia fechado, o texto vazio (`insight.rates.empty`) sem ícone |
| T5 | Card com imagem | `water` ligado à imagem branca: a faixa tem proporção 2,5 ± 0,02 (largura/altura medidas no DOM) em 390 e 375; o nome fica sobre a parte de baixo da faixa com contraste de 4,5:1 ou mais; frase, meta, sequência e ações abaixo, no fundo opaco; "Concluir" e "Pular" respondem ao clique na primeira tentativa |
| T6 | Nome longo | `balanced_meal` com a imagem branca, em pt-BR ("Refeição com proteína e vegetais") e en, a 375: o nome quebra em linhas e a faixa cresce em vez de cortar; nenhuma linha do nome fica fora do véu (contraste de 4,5:1 ou mais na linha de cima) |
| T7 | Tela com imagem | `health` com a imagem branca de 9:16: título, introdução e o rótulo cinza "dados simulados" com contraste de 4,5:1 ou mais; a imagem fica parada atrás do conteúdo ao rolar; o rodapé continua opaco; o botão responde |
| T8 | Falha ao carregar | `water` ligado ao `broken.png`: o card de "Beber água" aparece como em T1, sem faixa vazia nem retângulo preto, e sem erro na tela |
| T9 | Guardas do registro | Com o registro original: `cp` de qualquer arquivo para `quests/water.png` → `pnpm test` falha citando `water.png` (formato); renomear para `watr.webp` → falha citando `watr.webp` (id desconhecido); renomear para `water.webp` → falha dizendo que `water` não está ligado no registro; apagar → verde |
| T10 | Limite de peso | `head -c 120000 /dev/urandom > assets/illustrations/quests/water.webp` com `water` ligado a ele: `pnpm test` falha citando o limite de 100 KB; apagar e restaurar o registro → verde |
| T11 | Idiomas | pt-BR e en: nomes de quest sobre a faixa e nomes de pilar ao lado dos ícones sem chave crua |
| T12 | Telas pequenas | 375 × 667: Hoje com a faixa (T5), resultado com os ícones e Insight sem rolagem horizontal (`scrollWidth` 375) e sem texto cortado |
| T13 | Acessibilidade | Imagem e véu fora da árvore de acessibilidade (`aria-hidden` no DOM); os botões do card com 44 pt ou mais |
| T14 | Gates | `pnpm test` com 974 + os testes novos; `pnpm typecheck` e `pnpm check` limpos |
| T15 | Limpeza | Depois da passada: `cmp` do registro com a cópia sem diferença; `assets/illustrations/__qa__/` não existe; `git status --porcelain assets/` mostra só o que o `/develop` criou (README e `.gitkeep`) |
| T16 | README | `assets/README.md` cita os 32 ids do catálogo (um script compara com `QUEST_CATALOG`), as 4 telas e o avatar, cada um com caminho, tamanho e prompt; nenhum prompt cita obra, personagem, estúdio, artista nem "Life Reset" |

**Só no iPhone (🔒, entra no roteiro da P13):** WebP desenhado pelo `Image` no Expo Go; `LinearGradient` e
`RadialGradient` do `react-native-svg` nativo; nitidez de 1200 px numa tela 3x; rolagem da Hoje com 7 imagens
(memória e fluidez); tempo de carga das imagens pelo Metro na rede local; leitura do nome sobre a cena no iPhone SE sob
luz do dia (sinal de pronto da spec).

---

## Etapa 2. Blueprint técnico

### 10.1 Engine

N/A.

### 10.2 Data

N/A.

### 10.3 Health

N/A.

### 10.4 UI

#### 10.4.1 Árvore

```
src/ui/
  tokens.ts                     # + constantes de cena e ícone
  index.ts                      # + Scene, IllustratedScreen, PillarIcons
  components/
    Scene.tsx                   # novo: SceneBanner, SceneBackdrop, Vignette (interno)
    IllustratedScreen.tsx       # novo
    Screen.tsx                  # + backdrop?: ReactNode
    QuestCard.tsx               # + scene?: ImageSourcePropType | null
  icons/
    PillarIcons.tsx             # novo: 7 ícones
```

#### 10.4.2 Constantes (`tokens.ts`)

```ts
export const QUEST_SCENE_ASPECT_RATIO = 2.5;

export const ONBOARDING_SCENE_ASPECT_RATIO = 9 / 16;

/** Veil behind text laid over an illustration: keeps cream text above 4.5:1 even over a white image. */
export const SCENE_SCRIM_OPACITY = 0.85;

export const SCREEN_SCRIM_OPACITY = 0.85;

export const SCENE_VIGNETTE_OPACITY = 0.35;

/** Height of the ramp from the visible image to the veil behind the title. */
export const SCENE_FADE_HEIGHT = 24;

export const PILLAR_ICON_SIZE = 20;
```

Cores só por `colors.surface` e `colors.background` com `stopOpacity`/`opacity`; nenhum hex novo.

#### 10.4.3 Assinaturas

```ts
// src/ui/components/Scene.tsx
import type { ImageSourcePropType } from "react-native";

export interface SceneBannerProps {
  source: ImageSourcePropType;
  /** Text laid over the bottom of the banner, on its own veil. */
  children: ReactNode;
  onFailed: () => void;
}
export function SceneBanner(props: SceneBannerProps): JSX.Element;

export interface SceneBackdropProps {
  source: ImageSourcePropType;
}
export function SceneBackdrop(props: SceneBackdropProps): JSX.Element | null;

// src/ui/components/IllustratedScreen.tsx
export interface IllustratedScreenProps extends ScreenProps {
  scene: ImageSourcePropType | null;
}
export function IllustratedScreen({ scene, ...screen }: IllustratedScreenProps): JSX.Element;

// src/ui/icons/PillarIcons.tsx
export interface PillarIconProps {
  color: ColorValue;
  size?: number;              // padrão PILLAR_ICON_SIZE
  accessibilityLabel?: string; // ausente = decorativo, escondido
}
export function BodyPillarIcon(props: PillarIconProps): JSX.Element;
export function MindPillarIcon(props: PillarIconProps): JSX.Element;
export function RestPillarIcon(props: PillarIconProps): JSX.Element;
export function FuelPillarIcon(props: PillarIconProps): JSX.Element;
export function DrivePillarIcon(props: PillarIconProps): JSX.Element;
export function ConnectionPillarIcon(props: PillarIconProps): JSX.Element;
export function PurposePillarIcon(props: PillarIconProps): JSX.Element;
```

#### 10.4.4 Pseudo-diffs

`Screen.tsx`:

```diff
 export interface ScreenProps {
   children?: ReactNode;
   title?: string;
   scroll?: boolean;
   footer?: ReactNode;
+  /** Drawn behind the content and the footer, filling the screen. */
+  backdrop?: ReactNode;
 }
@@
     <SafeAreaView style={styles.safeArea} edges={…}>
+      {backdrop ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{backdrop}</View> : null}
       {scroll ? (…) : (…)}
```

`QuestCard.tsx` (o caminho sem imagem é o JSX de hoje, linhas 35-63, sem mudar uma linha):

```diff
+import { useState } from "react";
+import type { ImageSourcePropType } from "react-native";
+import { SceneBanner } from "./Scene";
 export interface QuestCardProps {
   …
+  scene?: ImageSourcePropType | null;
 }
 export function QuestCard({ …, scene, children }: QuestCardProps) {
+  const [sceneFailed, setSceneFailed] = useState(false);
+  const showScene = scene != null && !sceneFailed;
   return (
-    <Card>
-      <AppText variant="heading">{name}</AppText>
+    <Card style={showScene ? styles.illustrated : undefined}>
+      {showScene ? (
+        <SceneBanner source={scene} onFailed={() => setSceneFailed(true)}>
+          <AppText variant="heading">{name}</AppText>
+        </SceneBanner>
+      ) : (
+        <AppText variant="heading">{name}</AppText>
+      )}
       <AppText>{sentence}</AppText>
       …
```

`styles.illustrated` = `{ overflow: "hidden" }`. A margem negativa da faixa fica no `SceneBanner`
(`marginHorizontal: -space[4]`, `marginTop: -space[4]`). Se a fonte mudar (troca de quest no mesmo card), o
`sceneFailed` volta a `false`: o `key={quest.questId}` da Hoje já remonta o card.

`SceneBanner`, estrutura:

```tsx
<View style={styles.banner} onLayout={…minHeight = width / QUEST_SCENE_ASPECT_RATIO} accessible={false}>
  <Image source={source} resizeMode="cover" style={StyleSheet.absoluteFill} onError={onFailed}
         accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden />
  <Vignette color={colors.surface} />                         {/* absoluteFill, pointerEvents none */}
  <View style={styles.titleBlock}>                            {/* empurrado para baixo */}
    <LinearFade to={colors.surface} height={SCENE_FADE_HEIGHT} opacity={SCENE_SCRIM_OPACITY} />
    <View style={styles.titleVeil}>                           {/* fundo surface a SCENE_SCRIM_OPACITY por trás */}
      {children}
    </View>
  </View>
</View>
```

O véu atrás do texto é uma `View` irmã, em `absoluteFill`, com `backgroundColor: colors.surface` e
`opacity: SCENE_SCRIM_OPACITY`, para a opacidade não passar para o texto.

`SceneBackdrop`: `Image` em `absoluteFill` (`cover`), `View` com `colors.background` a `SCREEN_SCRIM_OPACITY`,
`Vignette` com `colors.background`. Estado local `failed` → `null`.

`IllustratedScreen`:

```tsx
export function IllustratedScreen({ scene, ...screen }: IllustratedScreenProps) {
  return <Screen {...screen} backdrop={scene ? <SceneBackdrop source={scene} /> : undefined} />;
}
```

`PillarIcons.tsx`: molde de `TabIcons.tsx` (`viewBox="0 0 24 24"`, `fill="none"`, traço 2, `strokeLinecap`/`strokeLinejoin`
`round`). Sem `accessibilityLabel`, o `Svg` recebe `accessibilityElementsHidden`, `importantForAccessibility="no"` e
`aria-hidden`; com ele, `accessible` e `accessibilityRole="image"`. Formas na D236.

`index.ts`: `export * from "./components/IllustratedScreen"`, `export * from "./components/Scene"`,
`export * from "./icons/PillarIcons"`, em ordem alfabética como o resto.

### 10.5 App

#### 10.5.1 Árvore

```
src/features/illustrations/
  scenes.ts                 # registro + pickScene + questScene + onboardingScene + limites
  PillarIcon.tsx            # Pillar → ícone
  images.d.ts               # declare module "*.webp" / "*.png"
  __tests__/
    scenes.test.ts
app/(tabs)/today.tsx
app/(onboarding)/{questions,health,result,if-then,plan-review}.tsx
src/features/insight/RateList.tsx
```

#### 10.5.2 Registro (`scenes.ts`)

```ts
import type { ImageSourcePropType } from "react-native";
import type { QuestId } from "@/engine/types";

export const ONBOARDING_SCENE_NAMES = ["questionnaire", "health", "result", "plan"] as const;
export type OnboardingScene = (typeof ONBOARDING_SCENE_NAMES)[number];

export type SceneSource = ImageSourcePropType | null;

export const MAX_QUEST_SCENE_BYTES = 100_000;
export const MAX_ONBOARDING_SCENE_BYTES = 250_000;

// To add a scene: import the file from assets/illustrations/quests/<id>.webp and replace null.
export const QUEST_SCENES: Record<QuestId, SceneSource> = {
  water: null,
  social_media: null,
  // … as 32, na ordem do catálogo
  kindness: null,
};

export const ONBOARDING_SCENES: Record<OnboardingScene, SceneSource> = {
  questionnaire: null,
  health: null,
  result: null,
  plan: null,
};

export function pickScene<K extends string>(sources: Partial<Record<K, SceneSource>>, key: K): SceneSource {
  return sources[key] ?? null;
}

export function questScene(id: QuestId): SceneSource {
  return pickScene(QUEST_SCENES, id);
}

export function onboardingScene(name: OnboardingScene): SceneSource {
  return pickScene(ONBOARDING_SCENES, name);
}
```

O comentário de uma linha acima do registro é a exceção 1 do `code-comments.md` (restrição externa: o Metro só empacota
imagem importada de forma estática). O passo a passo completo fica no README.

`images.d.ts`:

```ts
declare module "*.webp" {
  const source: import("react-native").ImageSourcePropType;
  export default source;
}
declare module "*.png" {
  const source: import("react-native").ImageSourcePropType;
  export default source;
}
```

`*.png` entra para a imagem de teste do `/test` e não muda nada no app (o `icon.png` e o `favicon.png` só são lidos
pelo `app.json`).

#### 10.5.3 `PillarIcon.tsx`

```tsx
const PILLAR_ICONS: Record<Pillar, ComponentType<PillarIconProps>> = {
  body: BodyPillarIcon, mind: MindPillarIcon, rest: RestPillarIcon, fuel: FuelPillarIcon,
  drive: DrivePillarIcon, connection: ConnectionPillarIcon, purpose: PurposePillarIcon,
};

export function PillarIcon({ pillar, ...icon }: { pillar: Pillar } & PillarIconProps) {
  const Icon = PILLAR_ICONS[pillar];
  return <Icon {...icon} />;
}
```

#### 10.5.4 Telas (pseudo-diff)

`today.tsx`:

```diff
+import { questScene } from "@/features/illustrations/scenes";
@@
                 <QuestCard
                   key={quest.questId}
+                  scene={questScene(quest.questId)}
                   name={text.name(quest)}
```

`health.tsx` (o mesmo nas outras quatro, com a cena da D230):

```diff
-import { Screen } from "@/ui/components/Screen";
+import { onboardingScene } from "@/features/illustrations/scenes";
+import { IllustratedScreen } from "@/ui/components/IllustratedScreen";
@@
-    <Screen scroll title={t("healthRead.title")} footer={footer}>
+    <IllustratedScreen scene={onboardingScene("health")} scroll title={t("healthRead.title")} footer={footer}>
```

Os retornos de carregando e erro de cada rota continuam como estão.

`result.tsx`, linha de pilar:

```diff
             <View style={styles.pillarHeader} importantForAccessibility="no-hide-descendants">
-              <AppText …>{t(`pillars.${pillar}`)}</AppText>
+              <View style={styles.pillarName}>
+                <PillarIcon pillar={pillar} color={isFocus ? colors.gold : colors.textMuted} />
+                <AppText …>{t(`pillars.${pillar}`)}</AppText>
+              </View>
               <AppText variant="label" tone="muted">{value}</AppText>
```

`styles.pillarName = { flexDirection: "row", alignItems: "center", gap: space[2], flexShrink: 1 }`.

`RateList.tsx`: o mesmo, só quando `props.kind === "pillars"`. O `RateRow` ganha `pillar?: Pillar`, preenchido no ramo
de pilares; o `label` com `numberOfLines={1}` continua com `flexShrink: 1` dentro do novo `View`.

### 10.6 i18n

N/A (D243).

### 10.7 Assets e docs de convenção (mesma entrega)

`assets/illustrations/{quests,onboarding,reference}/.gitkeep` (pastas vazias versionadas).

`assets/README.md` (prosa: o `/develop` passa pelo `humanizer` antes de salvar). Conteúdo:

1. Para que servem as imagens e de onde vem a regra (`PRODUCT-SPEC.md` § Ilustrações).
2. Guia de estilo, copiado do § Ilustrações: traço limpo, sombreamento suave, luz de fim de tarde ou neon laranja,
   fundos urbanos e internos; paleta quase preta e quente com laranja `#FC6A00` e creme `#EEE4D1`; um personagem
   próprio, criado primeiro na folha de referência; espaço vazio do lado do texto.
3. Regras: nada do app de referência como referência direta; prompts sem obra, personagem, estúdio ou artista.
4. Tabela de formatos: cena de quest 2,5:1, 1200 × 480 px, WebP, até 100 KB, em `assets/illustrations/quests/<id>.webp`;
   tela do onboarding 9:16, 1080 × 1920 px, WebP, até 250 KB, em `assets/illustrations/onboarding/<tela>.webp`; avatar
   1:1, 1024 × 1024 px, WebP, em `assets/illustrations/reference/avatar.webp`, fora do bundle.
5. Composição: na cena de card, a parte de baixo da imagem (uns 40%) escura e com pouco detalhe, onde o app põe o nome;
   na tela 9:16, o assunto na metade de cima. O app escurece tudo com véu e vinheta.
6. Prompt base, prompt negativo, prompt do avatar e um prompt por cena (tabelas abaixo).
7. Como converter (`cwebp`), conferir o peso e ligar no registro (passo a passo da P13).
8. Como verificar (`pnpm test`, `pnpm web`, Expo Go).

**Prompt base (estilo, vai em toda cena):**

```
Semi-realistic anime-style illustration, clean line art, soft cel shading, warm late-afternoon light or orange neon
glow, near-black warm shadows, orange (#FC6A00) and cream (#EEE4D1) highlights, calm everyday mood, cinematic framing,
no text, no letters, no logos, no watermark. Main character: [AVATAR].
```

**Prompt negativo:** `text, letters, captions, logo, watermark, signature, extra fingers, distorted hands, blurry face,
bright white background, photorealistic, 3D render`.

**`[AVATAR]` (descrição inicial, editável depois da folha de referência; Q91):** `the same original character in every
scene: a young adult with short dark hair, a dark hoodie with a small orange detail, relaxed and focused expression`.

**Avatar (1:1, `reference/avatar.webp`):** `Character reference sheet of [AVATAR]: front view, side view and
three-quarter view, full body, neutral standing pose, plus three head close-ups with calm, focused and smiling
expressions, plain near-black background, consistent proportions and outfit, square format.`

**Cenas de quest (2,5:1; acrescentar ao prompt base "wide 2.5:1 frame, subject in the upper part, lower 40% dark and
low-detail"):**

| id | Arquivo | Cena (vai no lugar de `[SCENE]`) |
|----|---------|----------------------------------|
| `water` | `quests/water.webp` | filling a tall glass of water at a kitchen counter at dawn, window light |
| `social_media` | `quests/social_media.webp` | relaxing on a sofa in the evening, phone lying face down on the table, reading lamp on |
| `wake_on_time` | `quests/wake_on_time.webp` | sitting up at the edge of the bed at sunrise, alarm clock on the nightstand, orange light through curtains |
| `in_bed_on_time` | `quests/in_bed_on_time.webp` | lying in bed at night about to switch off a small warm lamp, closed book on the nightstand |
| `phone_out_of_bedroom` | `quests/phone_out_of_bedroom.webp` | placing a phone on a charger on a hallway shelf outside the bedroom door at night |
| `morning_sunlight` | `quests/morning_sunlight.webp` | standing on a balcony at sunrise, face turned to the sun, holding a mug |
| `steps` | `quests/steps.webp` | walking along a city sidewalk at golden hour, long shadows |
| `push_ups` | `quests/push_ups.webp` | doing a push-up on a living room floor, orange window light |
| `sit_ups` | `quests/sit_ups.webp` | doing sit-ups on an exercise mat in a bedroom |
| `strength_training` | `quests/strength_training.webp` | lifting a barbell in a gym at night under orange neon lights |
| `walk_run` | `quests/walk_run.webp` | jogging on a park path at dusk |
| `cycling` | `quests/cycling.webp` | riding a bicycle down an urban street at sunset |
| `stretching` | `quests/stretching.webp` | stretching on a mat next to a window in the morning |
| `balanced_meal` | `quests/balanced_meal.webp` | sitting down to a plate of grilled protein and vegetables at a kitchen table |
| `meditate` | `quests/meditate.webp` | sitting cross-legged on a cushion with eyes closed, soft candle glow |
| `journal` | `quests/journal.webp` | writing in a notebook at a desk at night under a desk lamp |
| `breathing` | `quests/breathing.webp` | sitting by an open window, one hand on the chest, slow calm breath |
| `gratitude` | `quests/gratitude.webp` | writing three short lines in a small notebook next to a warm mug in the evening |
| `reading` | `quests/reading.webp` | reading a paperback in an armchair under a warm lamp |
| `focus_block` | `quests/focus_block.webp` | working at a desk with headphones on, laptop open and a small kitchen timer beside it |
| `plan_day` | `quests/plan_day.webp` | writing a short list in a paper planner at a morning desk with coffee |
| `reach_out` | `quests/reach_out.webp` | smiling during a phone call on a balcony at dusk |
| `no_porn` | `quests/no_porn.webp` | closing a laptop at night and standing up toward a warmly lit hallway |
| `no_alcohol` | `quests/no_alcohol.webp` | holding a glass of sparkling water with lime at a counter under warm neon light |
| `no_smoking` | `quests/no_smoking.webp` | on a rooftop at dusk taking a deep breath of fresh air, empty hands |
| `gaming_limit` | `quests/gaming_limit.webp` | setting down a game controller and switching off the screen in a dim room |
| `environment` | `quests/environment.webp` | tidying a shelf at home and putting items away into a box |
| `prepare_tomorrow` | `quests/prepare_tomorrow.webp` | laying out clothes and a backpack by the front door in the evening |
| `study` | `quests/study.webp` | studying at a desk with an open book and handwritten notes |
| `post_meal_walk` | `quests/post_meal_walk.webp` | strolling down a quiet street after dinner under streetlights |
| `values_review` | `quests/values_review.webp` | sitting on a rooftop at dusk with a notebook, looking over the city |
| `kindness` | `quests/kindness.webp` | helping a neighbor carry grocery bags up a stairway |

**Telas do onboarding (9:16; acrescentar "tall 9:16 frame, subject in the upper half, lower half dark and
low-detail"):**

| Tela | Arquivo | Rotas | Cena |
|------|---------|-------|------|
| `questionnaire` | `onboarding/questionnaire.webp` | `questions` | standing at a quiet street corner at dusk, looking ahead, city lights coming on |
| `health` | `onboarding/health.webp` | `health` | checking a smartwatch by a window at dawn |
| `result` | `onboarding/result.webp` | `result` | standing on a rooftop at dusk looking at the horizon |
| `plan` | `onboarding/plan.webp` | `if-then`, `plan-review` | pinning a short handwritten plan on a wall above a desk under a warm lamp |

`AGENTS.md` § Design system: acrescentar `SceneBanner`/`SceneBackdrop` (`Scene.tsx`), `IllustratedScreen` e os ícones
dos pilares à lista de componentes, e uma linha: "Ilustrações: arquivos em `assets/illustrations/` (guia em
`assets/README.md`), ligados em `src/features/illustrations/scenes.ts` por `import` estático; sem imagem, o card e a tela
ficam sem faixa nem fundo."

`.gitignore`: `assets/illustrations/__qa__/` (D242), sob um comentário "imagem de teste temporária do /test".

### 10.8 Ordem de implementação e commits

Implementação: ui → app → assets → config → claude. O `/review` define a branch.

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(ui): add scene banner, backdrop and illustrated screen` | `src/ui/tokens.ts` (M sem commit), `src/ui/components/Scene.tsx`, `src/ui/components/IllustratedScreen.tsx`, `src/ui/components/Screen.tsx` (M sem commit) |
| 2 | `feat(ui): show the quest scene on the quest card` | `src/ui/components/QuestCard.tsx` (untracked, da F3) |
| 3 | `feat(ui): add pillar icons` | `src/ui/icons/PillarIcons.tsx`, `src/ui/index.ts` (M sem commit) |
| 4 | `feat(app): add the illustration registry` | `src/features/illustrations/scenes.ts`, `images.d.ts`, `__tests__/scenes.test.ts` |
| 5 | `feat(app): wire scenes into today and onboarding` | `app/(tabs)/today.tsx` (M sem commit), `app/(onboarding)/{questions,health,result,if-then,plan-review}.tsx` (untracked, da F2) |
| 6 | `feat(app): show pillar icons in result and insight` | `src/features/illustrations/PillarIcon.tsx`, `app/(onboarding)/result.tsx` (só a parte dos ícones, se o `/review` separar do commit 5), `src/features/insight/RateList.tsx` (untracked, da F5) |
| 7 | `docs(assets): add illustration guide and folders` | `assets/README.md`, `assets/illustrations/*/.gitkeep` |
| 8 | `chore(config): ignore temporary QA images` | `.gitignore` |
| 9 | `docs(claude): document illustrations in AGENTS.md` | `AGENTS.md` (M sem commit) |
| 10 | `docs(docs): add P13 to pending items` | `docs/PENDING.md` (M sem commit) |
| 11 | `docs(features): illustrations` | `docs/features/illustrations/` |

Os arquivos marcados "M sem commit" ou "untracked" já têm mudanças das features anteriores no working tree; os commits
delas vêm antes no plano geral do `/review`, e estes entram por cima. Se o `/review` não conseguir separar o
`result.tsx` em dois commits, ele vai inteiro no 5. Como `.gitignore` não está na tabela de `project`, `config` é o mais
próximo (arquivo de configuração da raiz).

### 10.9 Pontos de extensão

- Cena no `PlanQuestCard` e nos "Hábitos formados" do Perfil: `SceneBanner` com `questScene(id)`, sem mudar o registro.
- Avatar numa tela (Perfil): uma entrada nova no registro, se a Q91 mudar.
- Placeholder sem imagem (Q86): um ramo no `QuestCard`, com `PillarIcon` e um gradiente da cor do card.

### 10.10 Pós-entrega e pendências manuais

O `/develop` não resolve estes itens e o `/test` não reprova por eles. O `/review` copia para `docs/PENDING.md`.

- **P13 (nova). Gerar as ilustrações e ligar no registro** 🔒. Quando: depois do merge da F8. Por quê: a rodada não
  tinha gerador de imagem autorizado; sem as imagens, os cards e as telas seguem sem cena e o sinal de pronto da spec
  ("todos os cards da Hoje têm cena; texto legível no iPhone SE") fica aberto. Como:
  1. Escolher o gerador de imagem (Q88) e conferir que a licença permite uso pessoal das imagens geradas.
  2. Gerar a folha do avatar com o prompt do `assets/README.md`; escolher uma; ajustar `[AVATAR]` no README para
     descrever o personagem escolhido; exportar 1024 × 1024 e salvar em `assets/illustrations/reference/avatar.webp`.
  3. Para cada uma das 32 quests e das 4 telas: prompt base + `[AVATAR]` + a cena da tabela, usando a folha como imagem
     de referência se a ferramenta aceitar. Gerar em 2,5:1 (quest) ou 9:16 (tela).
  4. Converter e reduzir: `brew install webp` (uma vez); `cwebp -q 75 -resize 1200 480 entrada.png -o
     assets/illustrations/quests/<id>.webp` (quest) ou `cwebp -q 75 -resize 1080 1920 entrada.png -o
     assets/illustrations/onboarding/<tela>.webp` (tela). Se passar de 100 KB (quest) ou 250 KB (tela) em
     `ls -l`, repetir com `-q 65`.
  5. Ligar no registro, em `src/features/illustrations/scenes.ts`: `import waterScene from
     "../../../assets/illustrations/quests/water.webp";` no topo e `water: waterScene` no lugar de `water: null` (o
     mesmo para cada arquivo; telas em `ONBOARDING_SCENES`).
  6. `pnpm test`: os testes do registro dizem qual arquivo tem nome errado, está pesado ou ficou sem linha.
  7. `pnpm web`: conferir a Hoje e as telas do onboarding em pt-BR e en.
  8. No Expo Go (`pnpm start`, ler o QR): abrir a Hoje, rolar a lista inteira, conferir que todos os cards têm cena,
     que o nome se lê sobre a imagem e que a rolagem não engasga; refazer o onboarding até a revisão (ou abrir
     Ajustes → "Refazer o questionário" e descartar no fim) para ver as 4 telas.
  9. Se o véu escurecer demais as imagens reais, anotar e levar ao próximo `/cycle` (Q90).
  Para conferir: `pnpm test` verde; nenhum card da Hoje sem cena; o nome legível no iPhone SE (ou no menor iPhone que
  houver) sob luz do dia. Não precisa de backup nem de reinstalar o Expo Go: não há migration nem módulo novo. O
  commit das imagens segue o fluxo normal (`feat(assets)` para os arquivos e `feat(app)` para o registro).
- **Skills de design (continua).** A F8 também saiu sem `brainstorming`, `frontend-design` e `ui-ux-pro-max`. O "quando"
  do item passa a "antes da P13 (gerar as ilustrações)".
- **P1 (continua).** Transcrição das gravações do Life Reset. A F8 não toca nas fixtures.

Permissão nova do iOS: nenhuma. Reinstalar o Expo Go: não. Rollback: reverter os commits; nada gravado no banco.

---

## Perguntas em aberto

Todas estão resolvidas provisoriamente. A coluna "Adotada" é o que o código faz até você responder.

| # | Pergunta | Opções | Adotada e por quê | Proposta para o `PRODUCT-SPEC.md` |
|---|----------|--------|-------------------|-----------------------------------|
| Q86 | Sem imagem, o card de quest fica como hoje ou ganha o "gradiente escuro com o ícone da quest" que o § Ilustrações cita? | (a) como hoje; (b) gradiente + ícone do pilar; (c) gradiente + ícone por quest (32 ícones novos) | (a). O pedido da rodada é ficar igual ou melhor sem imagem, e a F3 nunca fez o gradiente. Efeito: até a P13, os cards da Hoje são os mesmos de hoje. | Trocar "Até a F8, os cards usam um gradiente escuro com o ícone da quest" por "Sem imagem, o card fica liso, sem faixa." |
| Q87 | Quais são as 4 telas do onboarding com ilustração? | (a) perguntas, Apple Health, resultado e plano (se–então + revisão); (b) criar uma tela de boas-vindas e deixar o plano sem; (c) uma por rota (5 imagens) | (a). Usa as rotas que existem, e as duas finais são o mesmo momento do fluxo. Efeito: `if-then` e `plan-review` mostram a mesma imagem. | "As 4 telas: perguntas, Apple Health, resultado do perfil e plano (se–então e revisão)." |
| Q88 | Qual ferramenta de geração de imagem? (pergunta da spec) | qualquer gerador que você tenha e cuja licença permita o uso | Nenhuma nesta rodada (D224). Os prompts do README não dependem de ferramenta. Efeito: a P13 começa por essa escolha. | Registrar no § Ilustrações a ferramenta usada, quando houver. |
| Q89 | Tamanho e peso por imagem | (a) quest 1200 × 480 até 100 KB, tela 1080 × 1920 até 250 KB; (b) limites maiores para mais nitidez | (a), provisório. Cobre a largura do card a 3x e deixa o pior caso do bundle em 4,2 MB. Efeito: imagem acima do limite reprova o `pnpm test`. | "Cena de quest: 1200 × 480, WebP, até 100 KB. Tela: 1080 × 1920, WebP, até 250 KB." |
| Q90 | Quanto escurecer a imagem por baixo do texto? | (a) 0,85 no card e na tela; (b) 0,7; (c) calibrar com as imagens reais | (a), provisório. Garante 4,5:1 mesmo com imagem branca (D239). Efeito: nas telas do onboarding a imagem aparece bem apagada; com as imagens reais, que pedem fundo quase preto, dá para baixar. | Nenhuma por enquanto; voltar com as imagens da P13. |
| Q91 | O avatar aparece em alguma tela, e como ele é? | (a) só folha de referência para as cenas, aparência inicial no README; (b) também no Perfil | (a). A spec pede a folha para manter o personagem consistente, não um lugar no app. A aparência no README ("jovem adulto, cabelo escuro curto, moletom escuro com detalhe laranja") é um ponto de partida para você trocar. Efeito: nenhuma tela mostra o avatar. | "O avatar é a referência das cenas; não aparece sozinho no app na v1." |
| Q92 | Os cards do plano se–então e da revisão do onboarding também ganham cena? | (a) não, só a Hoje; (b) sim | (a). O sinal de pronto da spec fala só da Hoje, e o `PlanQuestCard` é outro componente. Efeito: no onboarding, as quests aparecem sem cena (a tela tem o fundo da D230). | Se (b): "Os cards do plano no onboarding também mostram a cena da quest." |
| Q93 | Com as imagens fora desta rodada, a spec continua aberta? | (a) sim, com os itens de imagem desmarcados até a P13; (b) fechar a F8 e abrir uma spec só para as imagens | (a). Os itens do corte mínimo não foram entregues e a política proíbe marcar como feito o que não foi. Efeito: o `/spec --sync` mantém `illustrations` no backlog, com "componente", "ícones" e "README" marcados. | Nenhuma. |

Continuam abertas, sem mudança pela F8: Q38 e Q56 (contrato de streak), Q41, Q58, Q60, Q63 a Q85.

### Constantes provisórias

| Constante | Valor adotado | Pergunta |
|-----------|---------------|----------|
| `SCENE_SCRIM_OPACITY`, `SCREEN_SCRIM_OPACITY` | 0,85 | Q90 |
| `SCENE_VIGNETTE_OPACITY` | 0,35 | Q90 |
| `SCENE_FADE_HEIGHT` | 24 | Q90 |
| `MAX_QUEST_SCENE_BYTES` | 100 000 | Q89 |
| `MAX_ONBOARDING_SCENE_BYTES` | 250 000 | Q89 |
| `QUEST_SCENE_ASPECT_RATIO` (não é provisória) | 2,5 | `PRODUCT-SPEC.md` § Ilustrações |
| `ONBOARDING_SCENE_ASPECT_RATIO` (não é provisória) | 9 / 16 | `PRODUCT-SPEC.md` § Ilustrações |
| `PILLAR_ICON_SIZE` | 20 | sem pergunta (tamanho do texto da linha) |
