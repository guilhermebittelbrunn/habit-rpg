# Referência visual das telas

Esta pasta guarda o protótipo das telas em arquivos que qualquer agent consegue ler sem acesso ao
Claude Design. É a base visual de toda tela do app. O inventário das telas e dos fluxos fica em
[`docs/SCREENS.md`](../SCREENS.md); esta pasta mostra como cada uma deve parecer.

| Caminho | O que é |
| --- | --- |
| `prototype/<Artboard>.dc.html` | Uma tela por arquivo, no tamanho de um iPhone (390 × 844 pt). O nome do arquivo é o nome do artboard usado no `docs/SCREENS.md`. |
| `prototype/canvas.json` | Ordem e agrupamento das telas no canvas (as seis linhas de fluxo). |
| `scenes/<id>.webp` | As 32 cenas de quest (3:2), a cena de celebração e a folha do personagem. |
| `scenes/onboarding/<tela>.webp` | As 5 telas do onboarding (9:16), com as boas-vindas. |
| `scenes/extras/<id>.webp` | Estados da Hoje, energia, avatar, classes, medalhas, fases e faixas de nível. |
| `tokens.json` | Cópia dos tokens do design system, com o uso de cada cor e fonte. |
| `art-prompts.md` | Como gerar as imagens: estilo, formato e prompt de cada uma, inclusive as artes extras que faltam. |

O original fica em dois artifacts privados no claude.ai, o
[protótipo](https://claude.ai/artifact/8v43kUakJNkrJrSjwaSqme) e o
[design system](https://claude.ai/artifact/6hFRGYctSyLqSiDwABdunL). Quando o desenho mudar lá, os
arquivos desta pasta precisam ser atualizados no mesmo commit da mudança de tela.

## Ordem de autoridade

Quando duas fontes discordam, vale a primeira desta lista:

1. `docs/PRODUCT-SPEC.md`: regra de negócio e números do motor.
2. A spec da feature em `specs/`: o recorte que vai ser entregue.
3. `docs/SCREENS.md`: quais telas existem, para onde cada uma leva e quais estados ela tem.
4. Esta pasta: layout, hierarquia, texto de exemplo e animação.
5. `src/ui/tokens.ts` e os componentes de `src/ui`: como o visual vira código.

Se o protótipo mostrar algo que a spec não pede, isso fica de fora e vai para "Fora do corte" no
plano. Se a spec pedir algo que o protótipo não desenha, a tela segue os padrões da seção "Padrões de
tela" do `docs/SCREENS.md`.

## Como ler um arquivo `.dc.html`

Cada arquivo é HTML comum com quatro partes:

- `<helmet>`: fontes e estilos da tela. As classes repetidas (`.qcard`, `.sheet`, `.btn`, `.tile`)
  correspondem aos padrões do `docs/SCREENS.md`.
- O `div` raiz de 390 × 844: a tela. Os estilos inline dizem tamanho, espaçamento, raio e cor.
- `{{nome}}`, `<sc-for>` e `<sc-if>`: buracos de template, repetição e condição. Eles marcam o que vem
  de dado no app.
- `class Component extends DCLogic`: estado e interação **de exemplo**, para o modo Play do canvas.
  Mostra o comportamento esperado (o check move o card para Feitas, a troca alterna alternativas), mas
  não é regra: o motor e os hooks decidem.

Aberto direto no navegador, o arquivo mostra os buracos como texto cru. Para ver a tela montada, use o
artifact do protótipo.

## Como transformar em tela React Native

- **Cor:** o hex inline nunca vai para o código. Troque pelo token de mesmo valor em `src/ui/tokens.ts`
  (a tabela abaixo cobre todos os usados no protótipo). Cor que não está na tabela é sinal de token novo,
  e token novo entra primeiro no `tokens.ts`.
- **Fonte:** Unbounded 700 só no `display` e no `title` (número do dia, nível, título de tela); Inter no resto,
  inclusive nos rótulos curtos em caixa alta; JetBrains Mono 500 só em números lado a lado (`numeric`).
- **Medidas:** os valores em px do protótipo são pt no iPhone e seguem o `space` (passos de 4) e o
  `radius` do `tokens.ts`: margem lateral `SCREEN_GUTTER` (20), raio `md` (14) em botão, `lg` (20) em card e
  `xl` (28) no topo da folha. O canto de 40 é só do canvas. Alvo de toque de `MIN_TOUCH_SIZE` (44) ou mais.
- **Texto:** toda frase do protótipo é exemplo de tom. No app ela vem do `src/i18n`, em pt-BR e en,
  pela skill `/i18n-sync`. Número de exemplo (Dia 14, 2.400 XP, pilares) vem do motor.
- **Acessibilidade:** os `aria-label` e `role` do protótipo indicam o `accessibilityLabel` e o
  `accessibilityRole` esperados.
- **Animação:** as `@keyframes` dão a intenção (pop do check, XP subindo, folha entrando, brilho da
  celebração). No app, use Reanimated com as curvas e durações de `src/ui/motion.ts` e do `tokens.ts` (o
  `Animated` do React Native não é usado) e respeite o "reduzir movimento" do iOS, como o protótipo faz com
  `prefers-reduced-motion`.
- **Componente:** antes de criar um, procure em `src/ui/components`. O `AGENTS.md` § Design system lista
  os que existem.

### Cores do protótipo

| Hex | Token (`colors.*` em `src/ui/tokens.ts`) | Uso |
| --- | --- | --- |
| `#0c0a08` | `background` | Fundo de toda tela |
| `#1a1613` | `surface` | Card, tile, folha, botão secundário |
| `#2b241e` | `border` | Borda e trilho de barra |
| `#eee4d1` | `text` | Texto principal |
| `#a39a8c` | `textMuted` | Texto secundário e rótulos |
| `#fc6a00` | `accent` | Ação principal, check feito, foco, streak |
| `#b34a00` | `accent` com `background` a 30% por cima (`APP_MARK_SHADE_OPACITY`) | Fim do gradiente da marca da abertura e do ícone do app |
| `#d9a43f` | `gold` | XP, nível, conquista |
| `#629f3d` | `success` | Conclusão alta, Apple Health conectado |
| `#d9534f` | `danger` | Ação que apaga ou substitui dado |

Os tons
translúcidos do protótipo (`rgba(12,10,8,.72)` no véu, `rgba(252,106,0,.12)` na opção marcada) são as
mesmas cores com opacidade.

## Cenas

As cenas são paisagens 3:2. O card e o topo da tela da quest usam o mesmo arquivo e escolhem o recorte
por um ponto de foco, em vez de cortar a imagem antes. O ponto de foco usado no protótipo está no
`background-position` de cada classe `.sc-*`.

| Arquivo | Quest | Foco no card |
| --- | --- | --- |
| `wake_on_time.webp` | Acordar no horário | centro, 28% |
| `morning_sunlight.webp` | Luz do sol pela manhã | 62%, 30% |
| `water.webp` | Beber água | centro, 30% |
| `push_ups.webp` | Flexões | centro, 40% |
| `sit_ups.webp` | Abdominais | centro, 45% |
| `stretching.webp` | Alongamento | centro, 35% |
| `walk_run.webp` | Caminhada ou corrida | 72%, 12% |
| `meditate.webp` | Meditar | centro, 18% |
| `breathing.webp` | Respiração guiada | centro, 25% |
| `plan_day.webp` | Planejar o dia | centro, 28% |
| `prepare_tomorrow.webp` | Preparar o amanhã | centro, 30% |
| `in_bed_on_time.webp` | Na cama no horário | centro, 30% |
| `phone_out_of_bedroom.webp` | Celular fora do quarto | centro, 30% |
| `character-sheet.webp` | Folha do personagem: corpo inteiro e três rostos | último recurso do avatar do Perfil e da tela de nível, quando falta o retrato da faixa |

Os arquivos aqui são a fonte. Eles entram em `assets/illustrations/` pela spec que liga as cenas ao app,
com o nome do id da quest no catálogo. A tabela acima traz o foco das 13 cenas usadas no protótipo; nas
outras 19, o personagem está na metade direita e o ponto de partida é centro, 30%, ajustado olhando o card.

## Ao planejar ou implementar uma tela

1. Ache a tela no `docs/SCREENS.md`: artboard, spec, estados e para onde ela leva.
2. Abra `prototype/<Artboard>.dc.html` e liste os blocos da tela, de cima para baixo.
3. Para cada bloco, diga no plano qual componente de `src/ui` atende e qual falta.
4. Liste os textos novos para o `i18n` e os dados que vêm do motor ou do repositório.
5. No `/test`, compare a tela rodando no `pnpm web` com o artboard e registre as diferenças no relatório.
