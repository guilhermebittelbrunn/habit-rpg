# Handoff: illustrations (F8, modo degradado)

Rodada autônoma do `/cycle`, sem imagem raster (D224). O registro de cenas está todo em `null`, então a Hoje e o
onboarding renderizam o mesmo JSX de antes; o que muda à vista são os ícones dos pilares no resultado e no Insight.
Nenhuma dependência nova, nenhum módulo nativo, nenhuma migration, nenhuma chave de i18n.

## Correções ao plano (ler antes do `/test`)

> **1. A receita do T8 (`broken.png`) não funciona.** O Metro lê as dimensões de todo PNG importado na hora de montar o
> bundle e recusa um arquivo que não é imagem: `TransformError: assets/illustrations/__qa__/broken.png: Invalid png
> image asset`. O bundle inteiro falha, e o app não chega a mostrar o card. Medido no `pnpm web` desta rodada (log do
> Metro). Receita corrigida para o T8: no registro, `water: { uri: "/qa-missing-scene.webp" }`, sem arquivo nenhum. O
> servidor do Expo devolve o HTML do app para esse caminho, a imagem não decodifica e o `onError` dispara.
>
> **2. O teste de fallback do plano quebraria na P13.** O plano pedia `expect(questScene("water")).toBeNull()`. No dia
> em que a imagem de `water` for ligada, esse teste falha sem haver erro nenhum. Troquei por
> `expect(questScene("water")).toBe(QUEST_SCENES.water)` (e o mesmo para `onboardingScene("health")`). O fallback para
> `null` continua provado pelo `pickScene` com registro `{ water: null }` e `{}`.

## Blueprint para arquivos

| Blueprint | Arquivo | Estado antes da F8 |
|-----------|---------|--------------------|
| Constantes de cena e ícone (§10.4.2) | `src/ui/tokens.ts` | já alterado (F2 a F7), sem commit |
| `SceneBanner`, `SceneBackdrop`, `Vignette`, `Fade` | `src/ui/components/Scene.tsx` | novo |
| `IllustratedScreen` | `src/ui/components/IllustratedScreen.tsx` | novo |
| `backdrop?: ReactNode` no `Screen` | `src/ui/components/Screen.tsx` | já alterado, sem commit |
| `scene` no `QuestCard` | `src/ui/components/QuestCard.tsx` | untracked (F3) |
| 7 ícones dos pilares | `src/ui/icons/PillarIcons.tsx` | novo |
| Barril da UI | `src/ui/index.ts` | já alterado, sem commit |
| Registro, `pickScene`, `questScene`, `onboardingScene`, limites | `src/features/illustrations/scenes.ts` | novo |
| Tipos de `*.webp` e `*.png` | `src/features/illustrations/images.d.ts` | novo |
| Mapa `Pillar` para ícone | `src/features/illustrations/PillarIcon.tsx` | novo |
| Testes do registro | `src/features/illustrations/__tests__/scenes.test.ts` | novo |
| Cena no card da Hoje | `app/(tabs)/today.tsx` | já alterado, sem commit |
| Fundo nas 5 rotas do onboarding | `app/(onboarding)/questions.tsx`, `health.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx` | untracked (F2) |
| Ícones no resultado | `app/(onboarding)/result.tsx` | untracked (F2) |
| Ícones na taxa por pilar | `src/features/insight/RateList.tsx` | untracked (F5) |
| Guia, formatos, prompts | `assets/README.md` | novo |
| Pastas vazias | `assets/illustrations/{quests,onboarding,reference}/.gitkeep` | novo |
| Pasta da imagem de teste ignorada | `.gitignore` | commitado (único arquivo commitado que muda) |
| Componentes e linha de ilustrações | `AGENTS.md` | já alterado, sem commit |

### Arquivos que já tinham mudança no working tree e que a F8 alterou de novo

Lista exata, conferida com `cmp` contra uma cópia tirada antes de editar (linhas de diff entre parênteses):

- `src/ui/tokens.ts` (16): só acréscimo de constantes no fim.
- `src/ui/index.ts` (3): três `export *`.
- `src/ui/components/Screen.tsx` (6): prop `backdrop` e o `View` em `absoluteFill`.
- `src/ui/components/QuestCard.tsx` (22).
- `app/(tabs)/today.tsx` (2): um import e a prop `scene`.
- `app/(onboarding)/questions.tsx` (7), `health.tsx` (7), `if-then.tsx` (8), `plan-review.tsx` (7): troca de `Screen`
  por `IllustratedScreen`.
- `app/(onboarding)/result.tsx` (19): troca de `Screen` e os ícones na linha de pilar. O `/review` pode separar as duas
  partes ou mandar o arquivo inteiro no commit 5 do plano.
- `src/features/insight/RateList.tsx` (26).
- `AGENTS.md` (7).
- `.gitignore` (3).

`docs/PENDING.md` não foi tocado: a §10.10 do plano deixa a P13 para o `/review` copiar.

## Regras implementadas

Nenhuma regra do motor. As regras de apresentação:

| Regra | Constante | Teste ou instrumento |
|-------|-----------|----------------------|
| R201 proporções | `QUEST_SCENE_ASPECT_RATIO = 2.5`, `ONBOARDING_SCENE_ASPECT_RATIO = 9 / 16` | smoke web: faixa de 341 × 136 px no card (341 / 136 = 2,507); medição formal é o T5 |
| R202 uma entrada por quest e 4 telas | `ONBOARDING_SCENE_NAMES` | "o registro tem uma entrada para cada uma das 32 quests do catálogo", "o registro tem as 4 telas do onboarding" |
| R203 véu e vinheta | `SCENE_SCRIM_OPACITY`, `SCREEN_SCRIM_OPACITY` (0,85), `SCENE_VIGNETTE_OPACITY` (0,35), `SCENE_FADE_HEIGHT` (24), provisórias (Q90) | contraste a verificar no `/test` (T5 a T7) |
| R204 fallback sem imagem ou com falha | - | "quest sem imagem registrada cai no fallback"; smoke do `onError` no fundo (abaixo) |
| R205 ícones dos 7 pilares | `PILLAR_ICON_SIZE = 20` | `tsc` (`Record<Pillar, …>`); smoke web no resultado |
| R206 peso por arquivo | `MAX_QUEST_SCENE_BYTES = 100_000`, `MAX_ONBOARDING_SCENE_BYTES = 250_000`, provisórias (Q89) | "todo arquivo presente respeita o limite de bytes" |
| R207 prompts sem obra, personagem, estúdio, artista | - | script desta rodada: os 32 ids do catálogo aparecem no README como `quests/<id>.webp`; "life reset" não aparece |
| R208 nome, formato e ligação | - | "todo arquivo presente tem nome de quest do catálogo e extensão .webp", "todo arquivo presente está ligado no registro", "toda entrada ligada no registro tem o arquivo na pasta" |

## Schema

Sem migration. Nada muda no banco nem no backup.

## Códigos de erro e i18n

Nenhum código de erro novo e nenhuma chave nova (D243). As cenas são decorativas e ficam fora da árvore de
acessibilidade; os ícones ao lado do nome do pilar também. `PillarIcon` aceita `accessibilityLabel` para o caso de
aparecer sozinho, mas nenhuma tela usa isso hoje.

## Outros desvios do plano

- **`Image` com `width`/`height` de 100%.** Com só `StyleSheet.absoluteFill`, o `Image` do react-native-web assume o
  tamanho em pixels do arquivo: no smoke, o fundo de 1080 × 1920 deixou `scrollWidth` em 1080 numa tela de 390. Com
  `width: "100%"` e `height: "100%"`, o fundo ficou em 390 × 844 e o `scrollWidth` voltou a 390. As camadas decorativas
  também ganharam `overflow: "hidden"`.
- **Props de acessibilidade do ícone num `View` em volta do `Svg`.** No web o `Svg` repassa prop desconhecida ao DOM, e o
  React avisou (`React does not recognize the importantForAccessibility prop`, 3 erros no log do Metro, vindos do
  `WebShape.js`). Depois da troca, nenhum erro novo no log ao recarregar o resultado. O ícone decorativo usa
  `importantForAccessibility="no-hide-descendants"` em vez de `"no"`, porque agora o `View` tem filhos.
- **`IllustratedScreenProps` estende `Omit<ScreenProps, "backdrop">`**, para quem usa `IllustratedScreen` não passar um
  `backdrop` que seria ignorado.
- **O teste ignora todo arquivo que começa com ponto**, não só o `.gitkeep`. Um `.DS_Store` criado pelo Finder
  reprovaria o `pnpm test` sem motivo. A busca no registro usa `Object.hasOwn`, para um arquivo `constructor.webp` não
  passar como id conhecido.
- Os nomes dos testes ficaram em português, como no resto do repo, com o texto da §9 do plano.

## Decisões em aberto

Nenhuma nova. Q86 a Q93 seguem provisórias como no plano. Os ícones (D236) são desenhos próprios em `Path`, `Rect` e
`Circle`: haltere, lótus de três pétalas, lua crescente, folha com nervura, raio, dois círculos entrelaçados e estrela
de quatro pontas.

## Validação

Medido nesta rodada, no fim:

```
pnpm gates
  biome check .     Checked 296 files, no fixes applied
  tsc --noEmit      sem erro
  vitest run        Test Files 40 passed (40) · Tests 981 passed (981)
```

Antes da F8 eram 39 arquivos e 974 testes. Os 7 novos estão em `scenes.test.ts`
(`pnpm exec vitest run src/features/illustrations` → 7 passed).

Guardas do registro, conferidas com arquivos temporários em `assets/illustrations/quests/` (apagados em seguida; a pasta
voltou a ter só `.gitkeep`) e com o registro restaurado por `cp` e conferido com `cmp`:

| Situação | Resultado do `vitest run src/features/illustrations` |
|----------|------------------------------------------------------|
| `quests/water.png` (cópia do `icon.png`, 393 493 B) | falha citando `quests/water.png` no teste de nome; o de peso também falha |
| `quests/watr.webp` | falha citando `quests/watr.webp` |
| `quests/water.webp` com `water: null` | falha com "arquivo presente, mas a entrada no registro continua null" |
| `quests/water.webp` de 120 000 B, ligado no registro | falha com "arquivo acima do limite de bytes" |
| `water` ligado, arquivo apagado | falha com "entrada ligada no registro, mas o arquivo não existe: quests/water.webp" |
| tudo apagado | 7 passed |

Com `water` ligado, o `import` de `.webp` no Vitest devolveu o caminho `/assets/illustrations/quests/water.webp`, o que
confirma a D228.

Smoke local no `pnpm web` (390 × 844, en), só para seguir adiante, sem screenshot no repo:

- registro vazio: `/questions` sem `<img>` e sem `div` com `background-image`; na Hoje, nenhum `radialGradient`;
- `questionnaire` ligado à imagem branca de 1080 × 1920: fundo em 390 × 844 dentro de um `aria-hidden`, depois da
  correção do tamanho;
- `water` ligado à imagem branca de 1200 × 480: faixa de 341 × 136 no card de "Drink water", os outros cards sem
  faixa;
- `questionnaire` ligado a `{ uri: "/qa-missing-scene.webp" }`: a requisição saiu e o fundo sumiu (nenhum
  `aria-hidden` nem `radialGradient` na tela);
- resultado: 7 ícones de 20 px, o do foco com traço `#D9A43F` e os outros `#A39A8C`, todos dentro de `aria-hidden`;
  `scrollWidth` 390;
- Insight no dia 1: sem dia fechado, a lista mostra o texto vazio e nenhum ícone.

Porta 8081 livre no início (`lsof` vazio) e devolvida no fim: o servidor subido nesta rodada foi derrubado pelo PID e
pelos filhos, e o `lsof -ti tcp:8081` saiu vazio. `assets/illustrations/__qa__/` não existe mais.

## A verificar no `/test`

Receita para ligar a imagem de teste (corrige a da §10 do plano no T8):

```sh
mkdir -p assets/illustrations/__qa__
sips -s format png -p 480 1200 --padColor FFFFFF assets/icon.png --out assets/illustrations/__qa__/white-card.png
sips -s format png -p 1920 1080 --padColor FFFFFF assets/icon.png --out assets/illustrations/__qa__/white-screen.png
cp src/features/illustrations/scenes.ts /tmp/scenes.ts.qa-backup
```

Em `src/features/illustrations/scenes.ts`, logo abaixo do `import type { QuestId }`:

```ts
import qaCard from "../../../assets/illustrations/__qa__/white-card.png";
import qaScreen from "../../../assets/illustrations/__qa__/white-screen.png";
```

e trocar `water: null` por `water: qaCard`, `balanced_meal: null` por `balanced_meal: qaCard`, `health: null` por
`health: qaScreen`. Para o T8: `water: { uri: "/qa-missing-scene.webp" }`, sem arquivo. Não use PNG inválido, porque o
Metro derruba o bundle. O servidor precisa estar em modo de observação (`pnpm web` sem `CI=1`); com `CI=1` o Metro não
recarrega a edição do registro.

Para desfazer (obrigatório, mesmo se algo falhar):

```sh
cp /tmp/scenes.ts.qa-backup src/features/illustrations/scenes.ts
cmp src/features/illustrations/scenes.ts /tmp/scenes.ts.qa-backup && rm /tmp/scenes.ts.qa-backup
rm -rf assets/illustrations/__qa__
ls -A assets/illustrations/quests assets/illustrations/onboarding   # só .gitkeep
pnpm test
```

O que esta rodada não mediu:

- T1 e T2 pixel a pixel: o caminho sem imagem é o mesmo JSX (o `/review` confere por leitura); a comparação visual
  com a F3 fica com o `/test`.
- T4: ícones na "Taxa por pilar" com dia fechado. Precisa de um programa com pelo menos um dia encerrado.
- T5 a T7: contraste do nome e do texto cinza sobre a imagem branca, a 390 e 375, em pt-BR e en. Em especial o nome
  longo de `balanced_meal` em 375, que precisa estar no plano.
- T6: a faixa crescer com nome de 2 ou 3 linhas em vez de cortar.
- T7: o fundo parado ao rolar e o rodapé opaco por cima.
- T8 no card: o card de "Beber água" voltar ao card liso com a `uri` inexistente. O mesmo `onError` foi visto no fundo da
  tela, não no card.
- T13: botões do card com 44 pt ou mais quando a faixa está presente.
- 🔒 só no iPhone: WebP no Expo Go, gradientes do `react-native-svg` nativo, rolagem com 7 imagens, nitidez em tela 3x,
  leitura no iPhone SE sob luz do dia, e o `onLayout` da faixa no primeiro quadro (a faixa nasce sem altura mínima e
  ganha a altura depois da primeira medição).

## Pendências manuais

- **P13. Gerar as ilustrações e ligar no registro** 🔒. Texto completo na §10.10 do plano; o `/review` copia para o
  `docs/PENDING.md`. O passo a passo para quem for gerar está no `assets/README.md`.
- O item das skills de design continua, com o "quando" passando para "antes da P13".
