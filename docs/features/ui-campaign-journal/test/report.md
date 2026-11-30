# Relatório de teste: redesign "Diário de campanha"

Branch `feat/ui-campaign-journal` (não protegida). Nenhum commit, branch ou push nesta etapa. Os três arquivos de teste
novos ficam no working tree para o `/review` commitar.

Critérios em [`criterios-aceite.md`](criterios-aceite.md): 31 ✅, 2 ❌, 5 🔒.

## Suíte

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 105 arquivos, 2388 testes, todos passando |
| `pnpm test` (depois) | 108 arquivos, 2406 testes, todos passando |
| `pnpm typecheck` | sem erro |
| `pnpm check` | 536 arquivos, nenhuma correção, sem erro |

As fixtures `life-reset-run-1/2` citadas no `analista-qa` não existem neste repositório (`find src -iname "*reset*"`
só acha `src/engine/profile/resetType.ts`). O motor não mudou no diff e os 36 arquivos de `src/engine/__tests__`
passam. A paridade de i18n passa depois da remoção das quatro chaves órfãs.

Testes criados com a skill `/write-tests`:

| Arquivo | Testes | O que prova |
|---------|--------|-------------|
| `src/features/insight/__tests__/radarSize.test.ts` | 3 | Fórmula nova (janela − 2 × 20 − 2 × 16) e teto de 360, com a borda exata em 432 pt |
| `src/features/today/__tests__/usePhaseLabel.test.ts` | 7 | Dias 1, 21, 22, 45, 66; Dia 0, Dia 67 e `null` sem rótulo; en no Dia 22 |
| `src/ui/__tests__/motion.test.ts` | 8 | `staggerDelay` com índice negativo, além do último degrau e degraus que encurtam; `enterFrom` no iPhone, com reduzir movimento e no navegador |

O `usePhaseLabel` foi testado chamando o hook com o `react-i18next` simulado sobre os dicionários reais, como o
`questText.test.ts` já faz, sem extrair código de produção. O `motion.test.ts` simula `react-native` e o Reanimated
para rodar em node.

## Lacunas herdadas

| Lacuna | Veredito |
|--------|----------|
| `radarSize` sem teste | Fechada: `radarSize.test.ts` |
| Lógica de `usePhaseLabel` sem teste | Fechada: `usePhaseLabel.test.ts`, sem refatorar o hook |
| `staggerDelay` sem teste | Fechada: `motion.test.ts`, que cobre também `enterFrom` |
| `dayOpeningScene` | Já fechada no `/review` (5 casos); roda verde |
| Componentes de `src/ui` e telas | Fora de escopo: a v1 não tem teste unitário de tela; cobertos pela passada abaixo |
| Motor | Fora de escopo: o motor não mudou |

## Bugs

### B1 🟡 O número do dia corta na Hoje em en no iPhone SE a partir do Dia 20

O elemento que vence a Hoje aparece como "Day … /…". O `AppText` `display` do `DayNavigator` tem `numberOfLines={1}`
e `flexShrink: 1`, sem `adjustsFontSizeToFit`, e divide a linha com "/ 66" e as duas setas.

- Repro: programa em en, relógio no Dia 22 ou depois, viewport 375 × 667, aba Hoje.
- Medida: "Day 22" pede 191 pt, "Day 66" 193 pt e o maior dia em en 196 pt. A caixa tem 172 pt no navegador, com a
  barra de rolagem de 15 pt que o iPhone não tem, então sobram cerca de 187 pt no aparelho. Trocando o texto no DOM de
  1 a 66, os Dias 20 a 66 em en (41 dias) não cabem a 375 pt no aparelho. Em pt-BR o maior ("Dia 66") pede 177 pt e
  cabe. A 390 pt a caixa no aparelho é de cerca de 200 pt e cabe nos dois idiomas; no navegador a 390 o "Day 22" também
  corta, por causa da barra de rolagem.
- Sugestão: `adjustsFontSizeToFit` com `minimumFontScale` perto de 0,85 no número do dia, ou tirar o "/ 66" da linha
  do número quando a largura for menor que 380.

### B2 🟡 Medalha do marco de streak num quadrado preto sobre os raios

Na celebração "7 dias seguidos", a medalha aparece dentro de um quadrado preto recortado sobre os raios dourados.
`streak_7.webp` (e as de 14, 30 e 50) é VP8 com perdas, 616 × 616, sem canal alfa. O diff acrescentou o
`<CelebrationGlow />` atrás do `MedalHero` em `src/features/celebrations/StreakMilestoneView.tsx`; em `main` a medalha
ficava sobre o fundo liso e o preto da arte se confundia com ele.

- Repro: questionário completo com o contrato de 7 dias, sete dias seguidos com tudo feito (relógio +1 dia por vez);
  no Dia 7, a segunda celebração depois do dia completo.
- Sugestão: tirar o `CelebrationGlow` do `MedalHero` (o `MilestoneHero`, sem arte, pode manter), ou recortar a medalha
  em círculo como o `ContractMedal` do Perfil já faz.

### Observações

- 🟢 Com reduzir movimento a folha aparece direto, sem fade (`offset.set(0)` e `setEntered(true)` no mesmo quadro). O
  `review.md` esperava "só opacidade". Não há deslocamento, que é o que a regra exige.
- 🟢 No apagar tudo, a 375 × 667, o primeiro passo abre dentro do card e os botões ficam abaixo da dobra (y 636 e 696
  numa tela de 667) até a pessoa rolar.
- 👁 No dia completo, o recorte da arte `companion_fistbump` mostra céu e a cabeça da raposa sob o título; o punho com a
  pata não aparece nem a 390 nem a 375. O `Scene.tsx` e o foco da arte não mudaram neste diff, então isso já existia.
- 👁 Os planos gerados puseram todas as quests na mesma âncora, inclusive "In bed on time" depois do café da manhã. É do
  motor, fora deste diff.

## Itens herdados ("Verificar no `/test`" do `review.md`)

| # | Afirmação | Veredito | Medida |
|---|-----------|----------|--------|
| 1 | Folha não repete a entrada quando a altura muda | Confirmado (parcial) | Bloco de 120 pt na folha aberta: título de y 361 para 235 num quadro, sem descer; teclado e erro de gravação não produzidos |
| 2 | Arrastar a alça fecha por distância ou velocidade | Confirmado | 50 e 110 pt voltam; 160 pt fecha; peteleco de 60 pt fecha |
| 3 | Degradê do rodapé em toda tela, com a pilha | Confirmado | `screenFooterFade` visível em y 567 a 595 em saúde, resultado, se-então e plano, indo e voltando, sem id repetido |
| 4 | `Reveal` no web sem sobreposição | Confirmado | Boas-vindas, lembretes e contrato a 390 e 375, blocos empilhados; no web o `Reveal` é só fade |
| 5 | `ProgressBar` não anima ao abrir e anima ao mudar | Confirmado | Montagem: 0 → 260 pt (Perfil) e 0 → 288 pt (Insight) num quadro; mudança: 0 → 95 pt em cerca de 340 ms |
| 6 | Hoje em pt-BR a 375 sem corte | Confirmado em pt-BR; derrubado em en | pt-BR cabe; en corta a partir do Dia 20 (B1) |
| 7 | Estados da Hoje preservados | Confirmado, menos o `QuestCard` sozinho | Futuro, ontem, passado só leitura, resgate com faixa e com sombra, programa concluído; card sozinho não reproduzido |
| 8 | `SegmentBar` e folhas da Hoje | Parcial | `SkipSheet` por toque longo confirmado; `SessionLogSheet` não reproduzido |
| 9 | Histórico da quest com `HeroScreen` | Confirmado | Voltar sobre a cena, título, três números e calendário |
| 10 | Reduzir movimento | Confirmado com ressalva | Sem "+XP" e sem pop; diálogo só opacidade; folha aparece direto, sem fade; raios e entradas das celebrações não reproduzidos |
| 11 | Erro inline do `NumberField` | Confirmado | Borda `rgb(229, 97, 91)` e "Use um número entre 100 e 250 cm"; en "Use a number from 30 to 300 kg" |
| 12 | Contrato vindo do fim do ciclo | Confirmado | Só a capa do epílogo, com "EPILOGUE" |
| 13 | Insight com dados | Confirmado | Traço da meta a 70,0%; dourado a 100%, laranja a 33%; tocos nos dias com 0%; quest mais baixa como link; tabela sem corte no aparelho |
| 14 | Jornada e Insight depois do Dia 22 e do Dia 66 | Confirmado | Selo "COMPLETED", trilha laranja, barra verde, "Cycle complete · 66 of 66 days" |
| 15 | Perfil | Confirmado em parte | Medalha do contrato pago vista; nível de dois e três dígitos por troca de texto no DOM (217 e 246 de 320 pt); hábitos formados com itens não reproduzido |
| 16 | Ajustes | Confirmado | Rádio de idioma certo; resumo do import dentro do grupo; "Cancelar" do 2º passo em y 671, abaixo do "Sim, quero apagar" em y 636 |
| 17 | `ConfirmDialog` | Confirmado | Entra 0,96 → 1 em cerca de 240 ms, sai em cerca de 130 ms; reduzir movimento só opacidade |
| 18 | Celebrações | Confirmado em parte | Dia completo, nível 2 a 4, marco de 7 dias, troca de fase e fim do ciclo vistos; hábito formado não reproduzido; medalha com fundo quadrado (B2) |
| 19 | Revisão | Confirmado | Capa nas semanas 1, 2, 3, 9 e 10; decisões na semana 3 com bloco laranja e folha; semana sem capa não apareceu |
| 20 | `Card` com `overflow: "hidden"` não corta filhos | Confirmado | `PlanQuestCard`, `WeekOneCard`, cards da revisão e do resgate inteiros; o botão do resgate segue o raio do card de propósito |
| 21 | Paridade de i18n | Confirmado | `pnpm test` verde |

Itens "a verificar" dos handoffs fora da tabela acima:

| Handoff | Item | Veredito |
|---------|------|----------|
| A | Histórico pelo link do detalhe | Confirmado: "Ver histórico ›" abre `/quest/stretching/history` |
| A | Toque, pop e vibração | 🔒 iPhone (`docs/PENDING.md`) |
| B | Toque, escala e háptico em opção, nota e segurar para assinar | 🔒 iPhone; no navegador o segurar mostra o preenchimento aos 0,5 s e assina aos 1,6 s |
| B | `HealthEmpty` e leitura com dados | Fora de escopo: só existem na F9; visto o estado `unavailable` |
| B | Folhas com `OptionRow`, `ScaleSelector` e `NumberField` | Confirmado: energia, decisão e notas da revisão |
| C | Saída animada do `ConfirmDialog` e reduzir movimento | Confirmado (item 17) |
| C | Importar backup com os botões | Confirmado (item 16), com o backup exportado na mesma página |
| D | Nível no Dia 2 | Confirmado: o Dia 2 fecha no nível 2 com o rosto, o selo "2" e os cinco atributos |
| D | Fim do ciclo depois da revisão 10 | Confirmado: lista das quests que seguem, com linhas entre os itens |
| D | Háptico de sucesso por celebração | 🔒 iPhone |

## Percurso

Programa 1 (sessão `qa-ucj`): questionário completo em pt-BR a 375 × 667, sempre a primeira opção, altura 175, contrato
de 7 dias, sem lembretes. Quests: água, redes sociais, alongamento e acordar no horário, todas depois de acordar. Dias 1
a 7 com tudo feito; Dias 8 a 21 sem nada; revisões salvas nas semanas 1, 2, 3, 9 e 10. Troca para en nos Ajustes no
Dia 8, depois 390 × 844 e de volta a 375 × 667.

Programa 2 (sessão `qa-ucj2`): questionário completo em en a 390 × 844, sempre a segunda opção, peso 70, contrato de 14
dias. Dia 1 com tudo feito.

| Tela | pt-BR 375 | en 390 | en 375 | Elemento que vence |
|------|-----------|--------|--------|--------------------|
| Boas-vindas | ✅ | ✅ | | Título sobre a arte |
| Pergunta | ✅ | ✅ | | Pergunta, opções logo abaixo |
| Saúde, resultado, se-então, plano, resumo, contrato, lembretes | ✅ | ✅ (se-então, plano, resumo, contrato, lembretes) | ✅ (contrato do ciclo) | Título do passo com a arte, depois a ação |
| Hoje | ✅ (Dias 1, 2, 8) | ✅ (Dias 1, 8, 10, 13, 15) | ❌ Dias 22 e 66 (B1) | O dia sobre a arte da fase |
| Detalhe e histórico | ✅ | | | Cena com o nome e a ação |
| Insight | ✅ (Dias 1, 8) | | ✅ (Dia 22, depois do 66) | Arte da região com o progresso |
| Perfil | ✅ (Dias 1, 8) | | | Retrato com o nível |
| Jornada | | | ✅ (Dia 22, depois do 66) | A região atual |
| Ajustes | ✅ | ✅ | | Nenhum (lista) |
| Celebrações | ✅ (dia completo, nível, 7 dias) | ✅ (dia completo, fase) | ✅ (fase) | Herói e número |
| Revisão | ✅ (semana 1) | ✅ (semanas 2 e 3) | ✅ (semanas 9 e 10) | Capa e decisões |
| Fim do ciclo | | | ✅ | Capa do capítulo 10 |

Screenshots em `test/e2e/` (descartados pelo `.gitignore`); o que eles mostram está descrito acima e nos critérios.

## Ambiente

- A 8081 já tinha o Metro do orquestrador (`node ./node_modules/.bin/expo start --web --port 8081`, PID 79195, cwd neste
  worktree). O QA reutilizou sem reiniciar. O bundle servido tinha o código atual: `StatLedger`, `screenFooterFade` e
  `RESULT_PORTRAIT_SIZE` aparecem 27 vezes no `entry.bundle`. No fim o PID 79195 continuava escutando na 8081. O QA não
  derrubou nada.
- Sessões `qa-ucj` (perfil em disco no scratchpad, init script que desloca o `Date` por `hrpgClockOffsetMs`) e
  `qa-ucj2`. As duas foram fechadas; `agent-browser session list` terminou só com a `default`, que já existia e não foi
  tocada. O perfil em disco foi apagado.
- Um `agent-browser download` do backup travou e o processo foi encerrado pelo PID. O import foi testado preparando o
  arquivo exportado no `MemoryBackupFiles` pelo console (`__r(1749).getBackupFiles().stage(...)`), sem tocar em arquivo
  do app.
- Um evento de ponteiro sintético disparado para testar o peteleco abriu o overlay de erro do Metro
  ("setPointerCapture … No active pointer"). O erro veio do evento falso, não do app; a página foi recarregada e o
  peteleco refeito com o mouse do `agent-browser`.

## Estado alterado

Só o banco das duas sessões do navegador, já descartadas: dois programas fictícios, revisões salvas, um backup exportado
em memória e um segundo ciclo iniciado no programa 1. Nenhum dado de saúde real; o navegador usa o provider simulado.

## Cross-check

| Eixo | Onde conferir | O que achei |
|------|---------------|-------------|
| pt-BR × en | Hoje a partir do Dia 20 | en corta o número do dia a 375 (B1); pt-BR cabe |
| pt-BR × en | Demais telas | Mesma estrutura, sem corte; en quebra mais linhas nos nomes de quest |
| iPhone SE × padrão | Hoje, tabela de atributos, apagar tudo | B1 só no SE; a tabela cabe nos dois no aparelho; os botões do apagar ficam abaixo da dobra no SE |
| Primeiro uso × programa em andamento | Perfil e Insight já montados com dado velho | A barra anima a mudança ao voltar para a aba, como esperado |
| Navegador × iPhone | Larguras | O navegador tem uma barra de rolagem de 15 pt que o iPhone não tem; cortes que só aparecem nela foram descontados |
| Navegador × iPhone | Movimento | No web o `Reveal` é só fade e o `adjustsFontSizeToFit` não encolhe; toque, háptico e fluidez estão em `docs/PENDING.md` |

## Follow-ups

1. B1: encolher o número do dia no iPhone SE. Recomendo corrigir antes do merge, porque é o elemento que vence a tela
   mais aberta do app.
2. B2: tirar o brilho de trás da medalha ou recortá-la em círculo. Recomendo corrigir antes do merge.
3. No próximo `/test`: `QuestCard` sozinho (perfil com âncoras diferentes), `SessionLogSheet`, hábito formado com nome
   longo e as celebrações com reduzir movimento.

## Correções depois do `/test`

- B1: o `DayNavigator` passa a usar um tamanho compacto do número do dia (`DAY_NUMBER_COMPACT_TYPE`, 36/40) quando a
  janela tem menos de 380 pt (`DAY_NUMBER_COMPACT_BELOW_WIDTH`), e `adjustsFontSizeToFit` com
  `minimumFontScale` de 0,8 (`DAY_NUMBER_MIN_FONT_SCALE`) para texto do sistema maior. Medido no `pnpm web` trocando o
  texto do número pelo pior caso, "Day 66": a 375 × 667 a fonte cai para 36 px e o texto ocupa 158 pt de 158, inteiro,
  ao lado de "/ 66" e das setas; a 390 × 844 fica em 44 px e ocupa 193 pt de 193. Fecha o C12 no navegador; no
  aparelho o `adjustsFontSizeToFit` segue sem medição.
- B2: o `MedalHero` de `StreakMilestoneView.tsx` não desenha mais o `CelebrationGlow` atrás da medalha, como era em
  `main`; o `MilestoneHero`, sem arte, mantém os raios. Não remedido no navegador: a celebração exige sete dias seguidos
  com o relógio deslocado. Fica para o próximo `/test` (C32 segue 🔒 até lá).
- `pnpm test` depois das duas correções: 108 arquivos, 2406 testes, todos passando.
