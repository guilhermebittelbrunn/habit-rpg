# Handoff da Frente D: celebrações, revisão semanal e marcos

Só apresentação. Fila de celebrações, hooks, textos e regras não mudaram. Nenhuma chave de i18n nova.

## Arquivos

| Arquivo | O que mudou |
|---------|-------------|
| `src/ui/components/PopIn.tsx` | Reanimated no lugar do `Animated`. Opacidade em `ENTER_MS` com `easeOut`; escala de `CELEBRATION_POP_FROM_SCALE` (0,9) até 1 com mola de `dampingRatio` 0,5 (passa um pouco de 1 e volta). Com reduzir movimento, só a opacidade. Mesma API; `fromScale` agora tem padrão 0,9. Continua esperando dois quadros antes de começar, pelo mesmo motivo do modal recém-montado. |
| `src/ui/components/CelebrationGlow.tsx` | Reanimated: o brilho e os raios aparecem em `ENTER_MS`; os raios giram com `withRepeat` linear e param com reduzir movimento. `cancelAnimation` ao desmontar. |
| `src/ui/components/CelebrationScreen.tsx` | Duas props opcionais: `entrance` (entrada escalonada do texto, dos números e do botão, padrão `false`) e `titleVariant` (`display` por padrão, `title` para nome longo). Margem lateral `SCREEN_GUTTER`, `space[6]` entre blocos, eyebrow pelo `tone` do `AppText`. |
| `src/ui/components/HeroScreen.tsx` | Margem `SCREEN_GUTTER`, rodapé com o mesmo degradê do `Screen` no lugar da linha, controles do topo a `space[2]` da área segura. API igual. |
| `src/ui/components/StatLedger.tsx` (novo) | Números lado a lado num bloco só, separados por linha fina, com `footer` opcional no mesmo bloco. Substitui as fileiras de `StatTile` com borda nas telas desta frente. |
| `src/ui/tokens.ts` | Acréscimo no fim: `CELEBRATION_POP_FROM_SCALE`, `CELEBRATION_POP_DAMPING`, `MEDAL_SWING_DEGREES`. |
| `src/features/celebrations/CelebrationHost.tsx` | `haptics.success()` uma vez quando cada celebração fica visível (efeito no id da cabeça da fila). |
| `DayCompleteView.tsx` | XP do dia e streak no `StatLedger`; nível, barra e "faltam N XP" no rodapé do mesmo bloco. Entrada ligada. |
| `LevelUpView.tsx`, `AttributeRow.tsx` | Atributos viram um `StatLedger` de cinco colunas. Botão dourado. Entrada ligada. |
| `GraduationView.tsx` | Medalha com brilho atrás, balanço de -8° em vez de -20° com escala 0,3. Nome da quest em `title`. Bônus e vaga no `StatLedger` (a vaga como texto de até 2 linhas). |
| `StreakMilestoneView.tsx` | Brilho também atrás da medalha com arte. O número sob a medalha é o único `display`; o título passa a `title`. Bônus no `StatLedger` com as pílulas 7/14/30/50 no rodapé. |
| `PhaseChangeView.tsx`, `milestones/PhaseTimeline.tsx` | Entrada ligada. A linha das fases usa o `ProgressBar` (enche em 400 ms) e o nome em `small`, com a fase atual em `smallStrong` laranja. |
| `milestones/CycleEndView.tsx` | Capa com `Reveal`, alinhada à margem de 20. Nível, feitas e formados no `StatLedger`. Lista das quests em formação com linhas finas entre os itens. Entrada ligada. |
| `app/review/index.tsx` | Capa com `Reveal`, margem de 20, números no `StatLedger`. Entrada ligada. "Agora não" continua só com `canDefer`. |
| `app/review/result.tsx` | Intervalo da semana em `smallStrong`, taxa e bônus no `StatLedger`. |
| `review/DecisionList.tsx` | As decisões viram um bloco com borda laranja (o destaque da tela), uma linha por quest com a miniatura da cena, a escolha em laranja e a seta. `PressableScale` no lugar do `Pressable`. |
| `review/ReviewQuestCard.tsx` | Nome em até 2 linhas, taxa em `smallStrong`, as duas notas numa seção com linha fina em cima. |
| `review/SuggestionCard.tsx`, `review/ReviewReminder.tsx` | Rótulo pelo `SectionLabel`; o lembrete usa `Card tone="accent"` e botão `compact`. Props iguais. |

`ChapterCover`, `CroppedImage`, `Scene.tsx`, `ReviewBand`, `DecisionSheet`, `ReviewError` e `app/cycle-end.tsx` ficaram como estavam.

Nenhum `Animated` do React Native sobra nos arquivos desta frente (`grep` em `src/ui/components/{CelebrationScreen,CelebrationGlow,PopIn,HeroScreen,StatLedger}.tsx`, `src/features/{celebrations,review,milestones}` e `app/review`).

## Coreografia das celebrações

O fundo não anima: o `fade` do `Modal` já faz a entrada dele. A ordem segue o que importa: herói, número, texto e botão.

| Peça | Papel | Começa | Movimento | Relação |
|------|-------|--------|-----------|---------|
| Brilho e raios | Decoração | 0 | só opacidade, 280 ms | junto com o herói |
| Rosto, medalha ou chama | Principal | 0, dois quadros depois de montar | opacidade 280 ms e mola de 0,9 a 1 com passada leve | |
| Selo do nível e espírito da Brasa | Apoio | 350 ms (`BADGE_POP_DELAY_MS`) | mesma mola | caem quando o rosto assenta |
| Eyebrow, título e corpo | Apoio | 45 ms | `Reveal`: sobe 10 pt com opacidade | sobrepõe o herói |
| Números (`StatLedger`, barra) | Apoio | 80 ms | `Reveal`; a barra de nível enche em 400 ms | sobrepõe o texto |
| Botão e o que vem embaixo | Apoio | 110 ms | `Reveal` | por último |

O botão pode ser tocado desde o primeiro quadro; quem segura o toque é só a guarda de 400 ms do `CelebrationHost`. Com reduzir movimento ficam só as opacidades e os raios param. Na abertura da revisão e no fim do ciclo a capa entra com `Reveal` (índice 0) e o resto segue a mesma tabela.

## Decisões

- `entrance` é opcional e começa desligado porque a boas-vindas (Frente B) também usa o `CelebrationScreen`. Se a Frente B quiser a mesma entrada na boas-vindas, basta passar `entrance`.
- O háptico de sucesso fica no `CelebrationHost` e não no `CelebrationScreen`, pelo mesmo motivo: a boas-vindas e a abertura da revisão não são celebrações. O fim do ciclo não vibra porque também abre pelo botão "Ver o resumo do ciclo" da Hoje.
- O háptico das notas da revisão vem do `ScaleSelector` da Frente B (`haptic="selection"`). Cheguei a pôr um no `ReviewQuestCard` e tirei para não vibrar duas vezes. O mesmo vale para as opções da folha de decisão (`OptionRow`) e os chips da sugestão (`Chip`).
- No hábito formado e no marco de streak o título desce para `title`, para o `display` aparecer uma vez só por tela (no marco, o número sob a medalha) e o nome longo de uma quest não ocupar três linhas.
- `StatLedger` mora num arquivo novo em `src/ui/components`, importado pelo caminho (`@/ui/components/StatLedger`), porque o `src/ui/index.ts` é da fundação.

## Pedidos à fundação

- Exportar `StatLedger` em `src/ui/index.ts` e descrever o componente no `AGENTS.md` (§ Design system, junto das celebrações).
- O `AGENTS.md` ainda diz "Animação: `Animated` do React Native, sem Reanimated" na seção do design system. Ficou desatualizado com esta mudança.
- `DECISION_DOT_SIZE`, `POP_FROM_SCALE`, `POP_EASING`, `MEDAL_POP_FROM_SCALE` e `MEDAL_POP_FROM_DEGREES` não têm mais uso no código desta frente. Não removi porque o `tokens.ts` só recebe acréscimo.

## Validação

- `pnpm exec tsc --noEmit`: nenhum erro nos meus arquivos. Restavam 5 erros, todos em arquivos de outras frentes (`app/(tabs)/profile.tsx`, `src/features/insight/QuestHistoryLinks.tsx`, `src/features/settings/LanguagePicker.tsx`, `src/ui/components/ListGroup.tsx`).
- `pnpm exec biome check` nos meus arquivos: limpo.
- `pnpm exec vitest run`: 105 arquivos, 2388 testes passando.

## O que não consegui verificar

O smoke no navegador não mostrou o código novo. O Metro em `localhost:8081` (PID 49105, desta pasta) serve um bundle sem as mudanças de nenhuma frente desde algum ponto depois da fundação: o bundle baixado com `curl` não tem `StatLedger` nem `RESULT_PORTRAIT_SIZE` (acréscimo da Frente B no `tokens.ts`), e `watchman watch-list` não lista este worktree. O dia completo que capturei saiu no layout antigo. Não reiniciei o servidor porque a instrução era não derrubar. Quem rodar o `/test` precisa de um Metro que veja as mudanças.

Fica para o `/test`, a 390 × 844 e 375 × 667, em pt-BR e en:

1. Dia completo: completar as quests do Dia 1 (o questionário inteiro, contrato de 7 dias). Conferir a ordem herói, números, texto e botão; o bloco de XP e streak com o nível embaixo; nada cortado a 375.
2. Nível: no percurso que fiz, o Dia 1 fechou com 130 XP no nível 1 e o botão dizia "Continue", sem tela de nível. Chegar ao nível 2 pede mais um dia (relógio deslocado). Conferir o selo caindo depois do rosto e os cinco atributos sem corte a 375.
3. Marco de streak, hábito formado e nova fase: relógio deslocado (`hrpgClockOffsetMs` + `reload`, como no relatório de `chapter-covers`). No hábito formado, uma quest com nome longo e a vaga com nome longo.
4. Reduzir movimento (`agent-browser set media dark reduced-motion`): só opacidade, raios parados.
5. Revisão: abertura com capa (semana 1) e sem capa; resultado com decisões (taxa abaixo de 25% por 2 semanas) para ver o bloco laranja e a folha.
6. Fim do ciclo: relógio +66 com a revisão 10 salva; a lista das quests em formação e as linhas entre os itens.
7. Háptico de sucesso uma vez por celebração: só no iPhone.
