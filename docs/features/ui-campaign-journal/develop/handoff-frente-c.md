# Handoff da Frente C: Insight, Perfil, Jornada e Ajustes

Só apresentação. Nenhum hook, regra do motor, repositório ou fluxo mudou; os estados do `docs/SCREENS.md` continuam
(sem programa, antes do Dia 1, depois do Dia 66, sem arte, compromisso não assinado).

## Arquivos

### `src/ui/components`

| Arquivo | O que mudou |
|---------|-------------|
| `ConfirmDialog.tsx` | Saiu do `Animated` do React Native para o Reanimated 4. Entra de escala 0,96 com opacidade em `ENTER_MS` (`easeOut`), centrado; sai em `EXIT_MS` e só então desmonta o `Modal`. Com "reduzir movimento", só opacidade. Caixa em `raised` com borda fina `borderStrong`. API igual. |
| `SceneBanner.tsx` | Raio `lg`, padding interno de 16, tom novo `faded` (cinza, para o que ficou para trás) e prop opcional `rounded`. Exporta o componente novo `ArtHeader`: arte de ponta a ponta no topo da tela, com véu de baixo e de cima (reusa `QUEST_HERO_BASE_VEIL` e `QUEST_HERO_TOP_VEIL`), slot `top` e conteúdo no pé, onde a arte já sumiu no fundo. Aceita `art` no lugar da cena (o retrato do Perfil). |
| `RadarChart.tsx` | Anel externo em `borderStrong` com poço `sunken` leve; o contorno do Dia 1 agora é desenhado por cima do preenchimento de hoje (antes afundava sob ele); traço de hoje separado do preenchimento; pontos com anel da cor do bloco; rótulos dos eixos em Inter SemiBold creme. API igual. |
| `ConsistencyBars.tsx` | Linha de base, o dia aberto vira um "espaço a preencher" tracejado na altura toda com o que já foi feito em laranja translúcido, e um ponto laranja sob a coluna de hoje. API igual (`open` já marcava hoje). |
| `MeterRow.tsx` | Trilho `sunken`, número em `numeric` (tabular), linha com link via `PressableScale` com fundo `raised` ao pressionar. |
| `StatTile.tsx` | Sem borda, número tabular. API igual. |
| `LevelBar.tsx` | Rótulos em Inter (`smallStrong`/`small`) com algarismos tabulares, sem caixa alta; `leftTone` mantém o sentido. |
| `CalendarGrid.tsx` | Número do dia na célula em `numeric`. |
| `IconTile.tsx` | Sem mudança. |
| `ListGroup.tsx` (novo) | `ListGroup`, `ListRow` e `ListBlock`: lista agrupada estilo iOS (rótulo acima, grupo em `surface`, linha fina recuada entre linhas, notas abaixo). `ListRow` cobre linha estática com valor, ação (`accent`/`danger`, carregando, desativada), link com chevron e rádio com check. Estado vai por `aria-checked`/`aria-busy`/`aria-disabled`, como no `Chip`. Pressionar destaca com `raised` (`scaleTo={1}`), que é o padrão de lista do iOS. |

### Telas e features

- **Insight** (`app/(tabs)/insight.tsx`, `src/features/insight/*`, `src/features/journey/JourneyCard.tsx`): a arte da região abre a tela de ponta a ponta (`INSIGHT_HERO_HEIGHT` 300), com o marcador do personagem, o nome da região em `title` e o progresso da fase com barra logo abaixo. O título "Insight" virou um rótulo sobre a arte, lido antes do link. Antes do Dia 1 não há arte e volta o título com o rótulo do dia. Blocos em `surface` sem borda: compromisso com a porcentagem em `numericLarge` e um traço na barra marcando a meta; atributos com radar e uma tabela de colunas fixas (Dia 1, hoje, ganho, Dia 66) em vez de quatro textos por linha; constância com a taxa em `numericLarge`; taxas da semana com a nota em texto pequeno; histórico por quest como `ListGroup`.
- **Perfil** (`app/(tabs)/profile.tsx`, `src/features/profile/*`): ficha do personagem com o retrato de ponta a ponta (`PROFILE_HERO_HEIGHT` 340), classe e "Nível N" em `display` no pé da arte, barra de XP logo abaixo (XP em dourado). O companheiro virou uma linha da ficha, entre linhas finas. Sequência, dia e feitas ficam numa linha só com divisores e `numericLarge`. A medalha do contrato é o único card dourado; os hábitos formados perderam a borda dourada e ganharam check verde e divisores. "Ajustes" é uma linha de link.
- **Jornada** (`app/journey.tsx`, `src/features/journey/JourneyRegion.tsx`): a região atual é o único bloco alto (184) com borda laranja, marcador, "Você está aqui" e barra; as passadas ficam baixas (112) e acinzentadas com o selo; as futuras baixas e escurecidas. Uma trilha pontilhada (`JourneyTrail`) liga as regiões, laranja no trecho já andado. O botão de voltar ganhou fundo (`filled`).
- **Ajustes** (`app/settings.tsx`, `src/features/settings/*`, `src/features/backup/*`): idioma, Apple Health, backup, refazer o questionário e apagar tudo viraram `ListGroup`. Idioma é um grupo de rádios com check. Exportar e importar, continuar e refazer são linhas de ação; "Apagar tudo" é uma linha `danger`. As duas confirmações do apagar continuam inline com `Button`, na mesma ordem e com a mesma garantia de que o "Cancelar" do segundo passo nasce abaixo do "Sim, quero apagar" do primeiro. O `ConfirmDialog` do refazer ficou fora do grupo.
- `BackupReminder` (aparece na Hoje): sem borda tracejada, fundo `surface`, link via `PressableScale`.
- `radarSize` agora desconta a margem de 20 da tela e o padding do bloco; antes o radar passava 8 pt da largura útil. O onboarding usa a mesma função e o radar dele fica 8 pt menor.

### Compartilhados (só acréscimo)

- `src/ui/tokens.ts`, no fim: `INSIGHT_HERO_HEIGHT`, `PROFILE_HERO_HEIGHT`, `LARGE_PRESS_SCALE`, `JOURNEY_OTHER_ART_HEIGHT`, `JOURNEY_TRAIL_HEIGHT`, `JOURNEY_TRAIL_WIDTH`, `JOURNEY_TRAIL_DASH`, `TARGET_TICK_WIDTH`, `TARGET_TICK_HEIGHT`, `CONSISTENCY_TODAY_DOT_SIZE`, `ATTRIBUTE_VALUE_WIDTH`, `ATTRIBUTE_GAIN_WIDTH`, `ATTRIBUTE_PROJECTION_WIDTH`, `PROFILE_COMPANION_LINE_SIZE`, `LIST_ROW_MIN_HEIGHT`, `DIALOG_ENTER_SCALE`.
- i18n, nos dois idiomas: `insight.commitment.percent`, `insight.commitment.share`, `insight.attributes.columnProjection`, `profile.streak.statLabel`, `profile.streak.number`.

## Decisões

- Display aparece uma vez: no Perfil é o nível. No Insight o nome da região fica em `title`, porque "Consolidação" em Unbounded 44 não cabe em 375 pt; quem vence ali é a arte de 300 pt.
- Abas não animam entrada. A arte do Insight e a ficha do Perfil sinalizam o toque com `LARGE_PRESS_SCALE` (0,985), para as bordas não pularem numa superfície da largura da tela.
- Hápticos: `selection` ao trocar idioma; `light` nas linhas de ação (exportar, importar, continuar, refazer, começar a apagar). O `medium` do apagar e do substituir continua no `Button` `danger` das confirmações.
- `AttributeLine` ganhou `values` com os números puros. `change` e `projection` (strings) ficaram sem uso na tela, mas continuam sendo gerados para não deixar as chaves `insight.attributes.row` e `insight.attributes.projection` órfãs, já que as chaves só podem ser acrescentadas nesta rodada. Dá para limpar as duas depois.

## Validação

- `pnpm typecheck`: limpo no projeto inteiro no momento da execução.
- `pnpm check`: 533 arquivos, sem erro.
- `pnpm test`: 105 arquivos, 2388 testes passando.
- Smoke no `pnpm web` com `agent-browser --session frente-c`, depois do questionário e do contrato assinado, no Dia 1: Insight, Perfil, Jornada e Ajustes a 390 × 844 em en; Perfil e Insight a 375 × 667 em pt-BR; `ConfirmDialog` abrindo e fechando pelo Cancelar; primeiro passo do apagar e Cancelar; rádio de idioma com `checked` correto na árvore de acessibilidade. Isso é smoke, não validação.

## A verificar no `/test`

- Compromisso com porcentagem (Dia 2 em diante, contrato assinado): número, traço da meta alinhado aos 70% da barra e tom dourado quando bate a meta.
- Jornada e card do Insight depois do Dia 22 (região passada acinzentada com selo, trilha laranja) e depois do Dia 66 (selo no canto da arte do Insight, barra verde, "Ciclo completo").
- Constância com dias fechados: barras cheias, dia com 0% como toco `borderStrong`, coluna de hoje tracejada com o ponto.
- Taxas por quest e por pilar com dados, incluindo a linha da quest mais baixa como link.
- Hábitos formados com itens e a medalha do contrato pago.
- Saída animada do `ConfirmDialog` e a entrada no iPhone (o web não mostra a sensação), e o diálogo com "reduzir movimento".
- Importar backup: resumo dentro do grupo de backup e os botões de substituir e cancelar.
- Níveis de dois e três dígitos no display do Perfil a 375 pt (no iOS o texto encolhe com `adjustsFontSizeToFit`; no web não encolhe).

## Pedidos à fundação e às outras frentes

- **`ProgressBar` anima na montagem.** O primeiro `onLayout` dispara a animação de 0 até o valor, então toda abertura do Insight e do Perfil enche as barras em 400 ms, contra o "abas não animam entrada". Sugestão: quando a largura do trilho for medida pela primeira vez, aplicar o valor direto e animar só as mudanças seguintes.
- **Contraste do `danger`.** `#D9534F` dá cerca de 3,6:1 sobre `surface` e 4:1 sobre `background`, abaixo de 4,5:1 para texto de 16 pt. Afeta o rótulo do `Button` `danger`, os textos de erro e a linha "Apagar tudo". Sugestão: um vermelho mais claro só para texto (perto de `#E66A64`, cerca de 5,6:1 sobre `surface`).
- **`src/ui/index.ts`** não exporta o `ListGroup` novo; as telas importam pelo caminho direto, como o resto do app. Falta acrescentar `export * from "./components/ListGroup";`.
- **Frente B (`src/features/reminders`).** `ReminderPermissionCard` e `AnchorTimeList` ainda são `Card` com rótulo dentro, entre grupos de lista nos Ajustes. Para fechar o estilo, os dois podem usar `ListGroup` (rótulo e explicação fora, botão como `ListRow tone="accent"`, cada horário como uma linha com os dois `IconButton`).
