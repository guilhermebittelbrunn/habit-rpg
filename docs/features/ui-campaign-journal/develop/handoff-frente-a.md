# Handoff da Frente A: Hoje e quest

## Arquivos

### Componentes (`src/ui/components`)

| Arquivo | O que mudou |
|---------|-------------|
| `XpRise.tsx` | Reanimated 4 (`useSharedValue`, `withTiming` em `easeOut`, `interpolate`). Texto em `numericLarge` dourado. `style` passou a aceitar `TextStyle` (superconjunto do anterior). Com "reduzir movimento" continua sem renderizar. |
| `QuestControls.tsx` | `QuestCheck`: pop com `withSequence` (0,85 → 1,12 → 1, tokens `CHECK_POP_*`) e `PressableScale` a 0,92. Enquanto salva ou celebra, o check ignora toque sem apagar a cor; o estado vai em `aria-disabled`/`aria-busy`. `AmountButton` e `QuestPressArea` também usam `PressableScale`. Novo hook `useQuestPressFeedback()` e prop opcional `feedback` no `QuestPressArea`: o card ou a linha inteira afunda (0,985) quando o bloco de texto é tocado. O "+250 ml" passou a `numeric`. |
| `QuestCard.tsx` | Sem borda, padding 16, raiz é `Animated.View` que afunda no toque. Nome em `heading` com até 2 linhas, frase em `small`, fatos em `label` apagado. Selo de streak em pílula escura sem borda; a chama fica cinza na quest feita ou pulada. |
| `ChainCard.tsx` | Bloco `surface` sem borda; cada linha virou `ChainRow` com o mesmo afundar do card. O conector entre as miniaturas ficou como linha fina arredondada em `borderStrong`. Não há card dentro de card. |
| `SegmentBar.tsx` | Poço `sunken` sem borda, segmento escolhido em `raised` com texto creme (antes era creme cheio com texto escuro). `haptics.selection` só quando o valor muda. Troca sem animação. |
| `Chip.tsx` | `PressableScale`, `haptics.selection` por padrão e prop nova opcional `haptic` (`null` silencia). Não marcado com `borderStrong`; marcado com borda `accent` e fundo laranja a 12%. |
| `Pill.tsx` | `PressableScale` quando tem `onPress`. Prop nova opcional `backdrop` (fundo escuro translúcido, para pílula sobre cena). Borda fina em `borderStrong`. |
| `Notice.tsx` | Sem borda colorida: bloco `surface`, só o rótulo leva a cor do tom. Prop nova opcional `scene` (faixa de cena de 112 pt no topo do bloco; some sem a arte). Link e botão com `PressableScale`. O botão cheio não vibra: a conclusão que ele dispara já vibra. |
| `SceneStrip.tsx` | Sem mudança. |

### Hoje (`src/features/today`, `app/(tabs)/today.tsx`)

- `DayOpening.tsx` (novo): abertura do dia. Arte da fase de hoje em largura total atrás do conteúdo, com três véus (base, lateral e topo). A altura mínima é `min(312, 40% da altura da tela)`, para o iPhone SE não empurrar a primeira quest para longe. Sem a arte, fica a superfície lisa sob o mesmo véu.
- `dayOpeningScene.ts` (novo) com teste: fundação → `phase_foundation`; construção e consolidação seguem o mesmo fallback da tela de troca de fase; depois do Dia 66, `cycle_end`.
- `usePhaseLabel.ts` (novo): "Fase 1 · Fundação · Dias 1 a 21" a partir de `programPhases()` do motor, para o dia selecionado. Some fora do programa e enquanto o dia carrega.
- `DayNavigator.tsx`: rótulo da fase, "Dia N" em `display` com "/ 66", data em `small` e as setas como `IconButton backdrop` à direita do número. O aviso de dia passado/previsto e o "Voltar para hoje" (agora `compact`, alinhado à esquerda) foram para o novo `DayAccessNote`, que fica abaixo da abertura. Saíram das props do `DayNavigator` `access` e `onBackToToday`; só `today.tsx` usava.
- `TodayHeader.tsx`: os quatro chips viraram uma linha só. Streak, nível e XP aparecem como texto `numeric` apagado com ícone pequeno, cada um com o `accessibilityLabel` de antes. A energia segue como `Pill` que abre o check-in, com `ChevronDownIcon`. Novo `DayProgress`: barra do dia mais a contagem "2/5" (a contagem fica escondida do leitor de tela, porque a barra já lê o valor).
- `TodayNotices.tsx`: o aviso da fundação saiu do card dourado e virou `FoundationNote`, texto simples logo abaixo da abertura. O eyebrow antigo ("Fase 1 · Fundação · Dias 1 a 21") não aparece mais ali porque o rótulo da abertura já diz isso. O resgate usa a faixa de cena do `Notice`; quando a arte é quadrada (sombra do vício), volta à miniatura, porque uma faixa larga cortaria a figura. O dia difícil usa a faixa com `hard_day`.
- `SkipSheet.tsx`: o bloco da regra virou poço `sunken`. Os chips de motivo já vibram em `selection` pelo `Chip`.
- `useQuestActions.ts`: `haptics.light()` quando o salvamento é uma conclusão, no mesmo tick em que `onSaved` dispara o pop; `haptics.error()` quando a escrita falha. Isso cobre o check, o "+250 ml" que fecha a meta, o "Fazer a versão mínima" do resgate e da folha, o Concluir do detalhe e o registro de sessão que conclui.
- `useCheckin.ts`: `haptics.error()` quando o check-in falha.
- `today.tsx`: compõe abertura → `DayAccessNote` → `FoundationNote` → erros → lembrete de revisão → resgate/dia difícil → abas e lista → lembrete de backup. "Dia completo: +25 XP" usa `tone="gold"`. Nenhuma animação de entrada.

### Quest (`src/features/quest`, `app/quest/**`)

- `StatLine.tsx` (novo): números lado a lado separados por linha fina, sem caixa em volta de cada um.
- `QuestDetailTiles.tsx`: a meta do dia ocupa uma linha inteira (rótulo + `heading`); abaixo vem uma linha fina e o `StatLine` com semana e XP (XP em dourado).
- `app/quest/[questId]/index.tsx`: link do histórico com `PressableScale` e texto `smallStrong`, pílula de streak com `backdrop`, botão Concluir com `haptic={null}` (a vibração vem da conclusão salva).
- `app/quest/[questId]/history.tsx`: passou a usar `HeroScreen` + `SceneHero` com a cena da quest e o botão voltar sobre ela, como o detalhe. Os três `StatTile` viraram um `StatLine`.
- `SessionLogSheet.tsx`: Salvar com `haptic={null}`, pelo mesmo motivo.
- `src/features/shadows/**`: sem mudança (o `Card` da fundação já não tem borda).

### Compartilhados (só acréscimo)

- `src/ui/tokens.ts`, no fim: `QUEST_CARD_PRESS_SCALE`, `CHECK_PRESS_SCALE`, `DAY_OPENING_MIN_HEIGHT`, `DAY_OPENING_BASE_VEIL`, `DAY_OPENING_SIDE_VEIL`, `NOTICE_SCENE_HEIGHT`, `DAY_OPENING_MAX_SCREEN_SHARE`.
- `src/i18n/pt-BR.ts` e `en.ts`: `today.header.progressCount` e `today.header.phase`, nos dois idiomas. A paridade passa no `pnpm test`.

## Decisões

- A arte da abertura é da fase de hoje (`summary.phase`); o rótulo é da fase do dia selecionado. Assim a arte não pisca ao navegar entre dias de fases diferentes.
- A abertura fica dentro da rolagem, com margem negativa para ocupar a largura toda. A faixa da barra de status continua no fundo liso; o véu de topo esconde a emenda.
- O afundar do card é do card inteiro, não só do bloco de texto. O check continua um botão separado para o VoiceOver alcançar os dois.
- O fim da celebração continua como antes: o "+XP" dura `XP_RISE_DURATION_MS` e o tempo é dos hooks, que não mudaram.

## Gates (nos meus arquivos)

- `pnpm exec tsc --noEmit -p .`: sem erro no projeto inteiro na última rodada.
- `pnpm exec biome check` nos arquivos da frente, em `src/ui/tokens.ts` e em `src/i18n`: limpo.
- `pnpm test`: 105 arquivos, 2388 testes passando, incluindo `src/features/today/__tests__/dayOpeningScene.test.ts` (5 testes) e a paridade de i18n.
- Nenhum `Animated` do React Native e nenhum `Pressable` cru nos arquivos da frente (conferido com `grep`).

## Smoke local e o que não verifiquei

O servidor em `localhost:8081` servia um bundle velho: nenhuma mudança das quatro frentes chegava, nem depois de recarregar. Não derrubei o servidor. Para me desbloquear, gerei `expo export --platform web` na pasta temporária e servi numa porta própria (8097), já encerrada. Lá vi a Hoje a 390 × 844 e 375 × 667 em inglês: abertura com a arte da fundação, cadeia de quests, pop do check com "+35 XP", dia difícil com a faixa de cena, tudo feito com a cena `all_done`, dia previsto com "Voltar para hoje", detalhe da quest e a celebração do dia. Isso não vale como validação.

A verificar no `/test`:

- pt-BR em 375 × 667. Não consegui trocar o idioma porque os Ajustes estavam quebrados pelo trabalho em andamento de outra frente.
- Card de quest sozinho (`QuestCard` com cena inteira): o plano gerado só tinha uma cadeia. Repro: um perfil com quests de âncoras diferentes.
- Resgate com a faixa e com a sombra quadrada do vício; aviso "Começa em N dias" (`NotStartedNotice`, sem borda agora); dia passado só leitura; programa concluído com a arte `cycle_end`.
- `SkipSheet` por toque longo e `SessionLogSheet` com o `SegmentBar` novo.
- Histórico da quest com o hero (o clique no link durante o smoke acabou caindo no Concluir, então não abri a tela).
- Sensação do toque, do pop e das vibrações: só num build no iPhone.
- "Reduzir movimento": o card não afunda e o bloco de texto escurece; sem pop e sem "+XP".

## Pedidos à fundação e a outras frentes

- `OptionRow` (Frente B) é usado no `EnergySheet`. O plano pede `PressableScale` + `haptics.selection` nas opções das folhas; isso depende do `OptionRow`.
- `HeroScreen` (Frente D) ainda desenha uma borda fina em cima do rodapé fixo. Pelo contrato de superfícies, o degradê do `Screen` resolveria melhor.
- `IconButton` usa `scaleTo={0.92}` literal; agora existe o token `CHECK_PRESS_SCALE` com o mesmo valor.
- `AGENTS.md` § Design system ainda descreve `Notice` com borda colorida e "Animação: `Animated` do React Native, sem Reanimated". Precisa de atualização no fechamento.
- O dev server em 8081 precisa ser reiniciado por quem é dono dele para o `/test` ver o código atual.
