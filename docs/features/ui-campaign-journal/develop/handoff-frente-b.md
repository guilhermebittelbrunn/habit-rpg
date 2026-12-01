# Handoff da Frente B: onboarding e abertura

## Arquivos alterados

Componentes de `src/ui/components`:

- `OptionRow.tsx`: a linha agora usa `PressableScale` (afunda para 0,98), dispara `haptics.selection()` e ganha uma marca de rádio no fim. Fundo `surface` com borda `borderStrong`; marcada, borda `accent` e um véu de accent por cima do fundo opaco. O arquivo também exporta `ChoiceMark` (anel ou caixa que se enche com o check ou com a ordem) e `SelectedTint` (o véu), usados pelo `ChoiceList`. A API de props não mudou.
- `ChoiceList.tsx`: mesma linha da `OptionRow`, com rádio na escolha única, caixa na múltipla e o número da ordem dentro da marca na múltipla ordenada. O rótulo mantém o mesmo peso marcado ou não, para a linha não quebrar de outro jeito e pular de altura.
- `ScaleSelector.tsx`: células com `PressableScale` (0,94), `haptics.selection()`, número em `numericLarge`, célula marcada cheia de accent. Legendas em `small`, alinhadas às pontas.
- `NumberField.tsx`: rótulo em `smallStrong` apagado, caixa `sunken` com borda `borderStrong`, borda accent com foco, borda `danger` e texto de erro em `smallStrong` depois de sair do campo com valor fora da faixa. Valor em números tabulares.
- `HoldButton.tsx`: migrado para Reanimated 4. Enquanto segura, o preenchimento cresce em linha reta por `holdMs`; ao soltar antes, volta em `STATE_CHANGE_MS` com `easeOut`. O temporizador continua decidindo a assinatura, então "reduzir movimento" assina do mesmo jeito. `haptics.medium()` ao assinar, inclusive pela ação `activate` do leitor de tela. Altura igual à do `Button` (`BUTTON_HEIGHT`). Sem `Animated` do React Native.
- `IllustratedScreen.tsx` e `AppMark.tsx`: sem mudança.

Tokens acrescentados no fim de `src/ui/tokens.ts`: `CHOICE_MARK_SIZE`, `CHOICE_MARK_ICON_SIZE`, `CHOICE_MARK_BORDER`, `CHOICE_MARK_FROM_SCALE`, `QUESTION_PROGRESS_HEIGHT`, `RESULT_PORTRAIT_SIZE`.

Telas e componentes de feature:

- `app/(onboarding)/welcome.tsx`: deixou de usar o `CelebrationScreen` (da Frente D) para ter margem de 20, entrada com `Reveal` e controle do rodapé. Mesma arte, mesmo véu, mesmos textos, idioma no topo à direita, proteção contra toque duplo mantida.
- `app/(onboarding)/questions.tsx` e `src/features/onboarding/QuestionProgress.tsx` (novo): contador, idioma e barra fina ficam fixos no `accessory` do `Screen`, fora do conteúdo que remonta a cada pergunta, então a barra anda do valor anterior para o novo. A pergunta passou a `title` e vence a tela. Troca de pergunta com um fade de `STATE_CHANGE_MS`, sem deslocamento. "Voltar" ficou estreito ao lado de "Continuar"; "Restaurar um backup" virou botão de texto (`ghost`).
- `health.tsx`, `result.tsx`, `if-then.tsx`, `plan-review.tsx`, `journey-summary.tsx`, `contract.tsx`, `reminders.tsx`: blocos entram com `Reveal` escalonado. No resultado, o retrato da classe (88 pt) e o tipo de reset abrem a tela, depois o radar, o card dourado do foco (único card de destaque) e as barras dos pilares, com a do foco em dourado. Nos planos, botões de ação em `compact`. O contrato ganhou a arte `plan` ao fundo quando não vem do epílogo; vindo de `?from=cycle`, mostra só a capa do epílogo, como antes.
- `PlanQuestCard`, `WeekOneCard`, `JourneyAttributesCard`, `HealthSummaryCard`, `CommitmentPledgeCard`, `ReminderIntroCard`: mais respiro, divisória fina entre partes do mesmo card em vez de card dentro de card, frases que estavam em `label` passaram para `small`, números em `numeric`. O compromisso do contrato aparece em `heading`.
- `StartDatePicker`: dica em `small`.
- `OnboardingError` e `BootError`: texto pelo `AppText`, botão no rodapé (onboarding) ou abaixo da mensagem (boot).
- `AppOpening`, `BootLoading`, `app/index.tsx`, `src/features/reminders/{AnchorTimeList,ReminderPermissionCard}.tsx`: sem mudança.

Nenhuma chave de i18n nova e nenhum texto mudou.

## Decisões

- A troca de pergunta acontece dezenas de vezes seguidas, então leva só um fade curto. O escalonamento do `Reveal` fica para a montagem dos passos raros.
- Hápticos: `selection` em opção, nota da escala e linha do seletor de idioma; `medium` só ao assinar. Botões cheios continuam com o `light` do `Button`.
- A marca de escolhido é o sinal principal da seleção (check, número da ordem ou célula cheia), com borda e véu de cor como reforço.
- O anel vazio da marca usa `textMuted` e não `borderStrong`: `borderStrong` dá 1,5:1 sobre `surface`, abaixo dos 3:1 de componente de interface.

## Pedido à fundação (bloqueia o `/test` no web)

`enterFrom` em `src/ui/motion.ts` monta o `FadeInDown` com `.withInitialValues(...)`. No web, o Reanimated trata essa animação como personalizada e, quando a limpeza agendada roda, aplica `position: absolute` com top e left fixos no elemento (`setElementPosition` em `layoutReanimation/web/componentUtils.ts`). O `Reveal` sai do fluxo, o pai perde altura e os blocos se sobrepõem. Vi isso nas boas-vindas (título por cima do botão) e nos lembretes (cartão por cima do título). No contrato, o último item fica sem o espaço de baixo. Com "reduzir movimento" ligado o `enterFrom` usa `FadeIn` puro e o layout fica certo, o que confirma a causa.

Sugestão: no web, usar o `FadeInDown` predefinido sem `withInitialValues` (o deslocamento vira o padrão de 25 px), ou só `FadeIn`. No aparelho o problema não deve existir, mas isso não foi conferido.

Para quem testar: o Reanimated lê "reduzir movimento" uma vez, ao carregar a página. Mudar a preferência no navegador exige recarregar, ou o `withTiming` continua pulando direto para o fim.

## Como verifiquei

- `pnpm typecheck`: limpo no repositório inteiro na última rodada.
- `pnpm check`: 533 arquivos, nenhuma correção.
- `pnpm test`: 105 arquivos, 2388 testes passando.
- `grep` por `Animated` do `react-native` e por `Pressable` cru nos meus arquivos: nada.
- Smoke visual. O Metro em `localhost:8081` não via as mudanças de nenhuma frente: o bundle servido não tinha os tokens novos. Gerei um `expo export -p web` no scratchpad e servi com um servidor estático temporário na porta 8099, encerrado no fim. Percorri boas-vindas, as 25 perguntas, saúde, resultado, se-então (com o seletor de dias aberto), revisão (com a troca aberta), resumo, contrato (segurar 450 ms e soltar: a barra chega a 28% e volta a 0; segurar 1600 ms: assina e abre os lembretes) e lembretes. A 390 × 844 em en e a 375 × 667 em pt-BR, quase tudo com "reduzir movimento" ligado por causa do problema acima.

## A verificar no `/test`

- Erro inline da altura e do peso (pergunta B8): digitar 999 na altura, sair do campo, conferir borda vermelha e o texto de faixa. Não testei.
- Todas as telas com `Reveal` e movimento ligado, depois da correção da fundação: sem sobreposição e com o espaço de baixo do conteúdo.
- Toque, escala e háptico no iPhone (Expo Go): opção, nota da escala, segurar para assinar. O web não mostra háptico nem a sensação do toque.
- Contrato vindo de `?from=cycle` com a capa do epílogo: não percorri.
- `HealthEmpty` e a leitura com dados só existem na F9; vi apenas o estado `unavailable`.
- Folhas da Hoje e da revisão que usam `OptionRow`, `ScaleSelector` e `NumberField` (Frentes A, C e D): a API é a mesma, mas não abri essas telas.

## Pendências manuais

Nenhuma nova.
