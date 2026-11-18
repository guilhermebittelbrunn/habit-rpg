# Revisão: capítulos da revisão semanal (`chapter-covers`)

Rodada autônoma do `/cycle`. Li o plano, o handoff, o diff inteiro (incluindo os arquivos novos e o índice) e apliquei
o `docs/review-checklist.md` ao que o diff toca. Nada foi commitado nem preparado no índice.

## Branch

- Atual: `guilhermebittelbrunn/process-cycle`. Não passa no regex do `.claude/rules/git-commits.md`.
- Proposta: `feat/chapter-covers`, que passa no regex (conferido com `grep -qE`). O diff toca `engine`, `assets`, `ui`,
  `i18n` e `app` da mesma feature, então o `project` fica de fora.
- Pela `.claude/cycle-policy.md` § 6, não renomeei nem criei branch. A troca vai ao usuário antes do primeiro commit.
  Base: `main` em `0ac7195`.

## Achados

Nenhum achado bloqueante.

| Severidade | Onde | Problema | Ação |
|------------|------|----------|------|
| 🟡 | `docs/PENDING.md:685` | Com as capas ligadas, a `companion_notebook` deixa de aparecer na abertura da revisão (só volta sem a capa), e a pendência de refazer a cena perdeu quase todo o motivo nessa tela | Anotado na pendência |
| 🟡 | `docs/PENDING.md:678` | O passo 4 de "Conferir a Brasa no iPhone" mandava ver a raposa dormindo no caderno na abertura da revisão, o que deixa de ser verdade com as capas | Passo reescrito |
| 🟡 | `docs/PENDING.md` | As pendências manuais do plano (conferir os capítulos no iPhone e ler as frases) não estavam no arquivo | Copiadas para "Aberto" |
| 🟢 | `src/engine/__tests__/chapters.test.ts:31` | O teste CH-R4 só chama `storyChapter(10)` e `storyChapter(1)`, o que já está no CH-R1. Quem garante que o ciclo novo recomeça na semana 1 é `nextCycle` (`src/engine/__tests__/nextCycle.test.ts:386`) | Registrado como lacuna fechada por composição |
| 🟢 | `app/review/index.tsx:167` e `src/features/milestones/CycleEndView.tsx:127` | `COVER_SLOT_PADDING` e o estilo `coverSlot` aparecem iguais nos dois arquivos | Mantido; extrair seria refatoração fora do corte |
| 🟢 | `app/(onboarding)/contract.tsx:8` | A rota importa `CONTRACT_FROM_NEXT_CYCLE` do módulo do hook `useStartNextCycle`, que carrega `src/data` junto. Não fura camada (o import é de `src/features`) | Mantido |
| 🟢 | `src/features/illustrations/chapterArt.ts:37` | `WIDE_COVER` nomeia só a proporção 580 × 340; as de 580 × 300 ficam escritas na tabela | Mantido |

Confirmado lendo o código:

- O motor continua puro: `src/engine/progression/chapters.ts` não usa relógio, I/O nem `console`, e o número 10 está em
  `LAST_STORY_CHAPTER` (`src/engine/constants.ts:423`). As regras CH-R1 a CH-R4 e a guarda CH-G1 têm origem no plano
  e teste com o nome da regra.
- As fixtures `life-reset-run-1/2` não mudaram.
- As 11 capas são cópias byte a byte de `docs/design/scenes/rpg/` (`cmp`, 11 de 11), e as medidas em pixels (`sips`)
  batem com `CHAPTER_ART_ASPECT_RATIO`. A maior tem 77 328 B, abaixo dos 100 000 de `MAX_CHAPTER_ART_BYTES`.
- Sem a capa, cada tela volta ao que era: a revisão recebe `cover === null` e usa `reviewIntroScene()` com os textos
  antigos (`app/review/index.tsx:38`); o fim do ciclo faz o mesmo com `cycleEndScene()`
  (`src/features/milestones/CycleEndView.tsx:47`); o contrato só mostra o epílogo com `from=cycle` e a arte presente
  (`app/(onboarding)/contract.tsx:28`).
- No contrato e na revisão, os hooks novos (`useLocalSearchParams`, `useChapterText`) rodam antes dos `return`
  antecipados, então a ordem dos hooks não muda entre renders.
- A capa não cresce o herói: a altura dela é no máximo `hero.height - 2 × 16`, e o `coverSlot` devolve os 32 pt de
  padding, então não há laço de layout.
- No fim do ciclo, `heroMinHeight = 240 + 32` deixa a capa 10 com 240 pt quando a tela rola, como o T4 espera.
- `ChapterCover` usa `hiddenFromAccessibility` e não tem `Pressable`. As 24 chaves novas existem nos dois idiomas, as
  traduções dizem a mesma coisa, e nenhum texto de UI ficou solto.
- Nenhuma dependência nova; o app continua compatível com o Expo Go.
- Os comentários novos descrevem regra ou restrição (o import estático do Metro, por exemplo) e não citam o fluxo.

### Divergências da spec

- A spec lista, na tabela de impacto, "título de capítulo sobre a capa" na camada `ui`. O plano decidiu pôr o título
  abaixo da capa (D2), por causa do achado C9 da `companion`. O corte mínimo continua atendido: "Capítulo N" e o título
  são desenhados pelo app.
- A spec não lista a camada `engine`. O mapeamento semana → capítulo foi para o motor (D7).
- O epílogo aparece no contrato só quando se vem de "Começar o próximo ciclo" (D1); refazer o questionário no fim do
  ciclo não mostra o epílogo (P3 do plano).

## Correções aplicadas

- `docs/PENDING.md`: nota de 2026-11-18 na pendência de refazer `companion_notebook` e `companion_fistbump`. Para a
  revisão o motivo quase sumiu; para o "Dia completo" continua inteiro.
- `docs/PENDING.md`: passo 4 de "Conferir a Brasa no iPhone" passa a citar a capa do capítulo.
- `docs/PENDING.md`: dois itens novos de origem `chapter-covers` (conferir os capítulos no iPhone; ler as frases).

Nenhuma correção no código.

## Raio de impacto

- `CelebrationScreen` ganhou a prop opcional `heroMinHeight`. Os outros consumidores (`app/cycle-end.tsx` pelo
  `CycleEndView`, `app/(onboarding)/welcome.tsx` e as cinco telas de `src/features/celebrations/`) não passam a prop e
  continuam com o mínimo de 160 pt.
- `useStartNextCycle` passou a navegar para `{ pathname: "/contract", params: { from: "cycle" } }` nos dois caminhos
  que iam para `/contract`. O único consumidor é `app/cycle-end.tsx`. As outras entradas no contrato
  (`src/features/onboarding/entryRoute.ts:12`, `src/features/onboarding/afterOnboarding.ts:8`) seguem sem parâmetro.
- `reviewScene.ts` e `phaseScene.ts` só ganharam funções; `reviewIntroScene` e `cycleEndScene` não mudaram.
- `src/ui/index.ts` reexporta `ChapterCover`. Os tipos novos do motor (`STORY_CHAPTERS`, `StoryChapter`, `StoryCover`)
  não alteram tipo existente.

## Verificar no `/test`

Nada abaixo dá para confirmar lendo o código.

1. T1: revisão da semana 3 com a capa 3, "CAPÍTULO 3 · SEMANA 3 FECHOU", "Respiro" ("Breath" em en), a frase, os tiles,
   a explicação das notas abaixo dos tiles e os botões. Repro: relógio no Dia 1 + 21, `reload`.
2. T2 e T3, com o respiro de 16 pt (desvio 3 do handoff): base da capa acima do topo do eyebrow e a raposa visível, nas
   semanas 1, 5, 6 (paisagem) e 9 (retrato), a 390 × 844 e a 375 × 667. Medir a altura real da capa no iPhone SE; o
   plano estimava 175 pt e o handoff, cerca de 143 pt. Repro: Dia 1 + 7, + 35, + 42 e + 63, `reload`, medir pelo DOM
   o retângulo da capa e o do eyebrow.
3. T4: revisão da semana 10 com a explicação `bodyLast`; depois o fim do ciclo com a capa 10 de 240 pt,
   "CAPÍTULO 10 · HARMONIA" em dourado, o resto igual e a rolagem até o fim. Repro: Dia 1 + 66, salvar a revisão,
   voltar à Hoje.
4. T5: em "Começar o próximo ciclo", o contrato com a capa do epílogo (portrait recortado em 240 pt), "EPÍLOGO", a
   frase e o contrato abaixo; assinar leva à Hoje. Conferir também que os dois rótulos em caixa alta ("EPÍLOGO" e o
   eyebrow do contrato) não ficam colados. Repro: no `CycleEnd` com quest em formação, tocar o botão principal.
5. T6 e desvio 6 do handoff: o contrato do primeiro onboarding sem epílogo; e o `reload` no contrato do ciclo novo. No
   web, o `router.replace` deixa `?from=cycle` na URL, então o `reload` pode manter o epílogo. Registrar o que acontece.
   Repro: depois do T5, `reload` na URL `/contract?from=cycle`, e depois abrir `/contract` sem a query.
6. T7: ciclo 2, semana 1 abre o capítulo 1. Repro: depois do T5, assinar e avançar o relógio 7 dias.
7. T8: sem as capas, cada tela volta ao visual anterior (a Brasa no caderno e "Hora da revisão"; `cycle_end` e "Dia 66
   · ciclo completo"; contrato sem epílogo). Os testes cobrem só as funções (`chapterArt.test.ts`, 3 casos). Repro:
   trocar as entradas de `CHAPTER_ART` por `null` na memória da página, como no C-fallback da `companion`.
8. T9: trocar o idioma no contrato com epílogo; "EPÍLOGO"/"EPILOGUE" e a frase trocam junto, e o epílogo continua
   na tela. Repro: seletor no topo, depois do T5.
9. Falha de carga da imagem: com a capa quebrada, a superfície lisa ocupa o mesmo lugar e o texto não sobe por cima.
   Repro: bloquear a URL de uma capa no `agent-browser` e abrir a revisão.
10. 🔒 Só no iPhone: `Image` nativo no Expo Go, o recorte na tela real e a ordem do VoiceOver (capa ignorada; eyebrow,
    título, frase). Pendência registrada em `docs/PENDING.md`.

## Lacunas de teste

| Lacuna | Veredito |
|--------|----------|
| CH-R4 só repete o CH-R1; o recomeço na semana 1 depende de `nextCycle` | Fechada por composição: `nextCycle.test.ts:386` prova `weekNumber: 1` e o CH-R1 prova semana 1 → capítulo 1 |
| As três telas sem capa só estão cobertas no nível das funções | Fora de escopo: telas não têm teste unitário na v1; o T8 cobre |
| `ChapterCover` sem teste de componente | Fora de escopo, pelo mesmo motivo; `coverHeight` tem 3 casos em `src/ui/__tests__/sceneFrame.test.ts` |

## Decisões em aberto

- Branch: trocar `guilhermebittelbrunn/process-cycle` por `feat/chapter-covers` antes do primeiro commit. Recomendação:
  `git switch -c feat/chapter-covers` a partir da atual, sem renomear a de origem.
- P1 a P3 do plano seguem para o relatório final. A P4 foi resolvida aqui, com a nota no `docs/PENDING.md`.

## Gates

Medidos nesta rodada, com o working tree inteiro:

- `pnpm check`: saída 0, "Checked 522 files in 1426ms. No fixes applied."
- `pnpm typecheck`: saída 0.

A suíte Vitest fica com o `/test`. Que cada commit do plano passe nos gates sozinho é conclusão de leitura dos imports,
não medida.

## Rodada 2 (achados do `/test`)

### A1: rosto cortado nas capas 9 e 10 no iPhone SE

O recorte segue `coverFrame` (`src/ui/sceneFrame.ts:21`): a arte é escalada para a largura da capa e deslocada para cima
em `foco.y × (altura escalada − altura da capa)`. Em fração da altura da arte, a janela visível começa em
`y × (1 − j)` e tem altura `j = altura da capa / altura escalada`. Com 343 pt de largura, as capas 9 e 10 (470 × 580)
ficam com 423,3 pt de altura escalada. A conta reproduz a medida do `/test`: a capa 9 com 185 pt e foco 0,55 mostra de
31,0% a 74,7% da altura.

Para saber onde estão o rosto e a raposa, converti `docs/design/scenes/rpg/chapter_9.webp` e `chapter_10.webp` para PNG
(`sips`, em `.context/covers/`, fora do git), olhei a arte inteira e recortei a janela de cada foco candidato com
`sips -c`. Posições aproximadas, em fração da altura:

| Capa | Rosto do personagem | Cabeça da raposa |
|------|---------------------|------------------|
| `chapter_9` | cabelo 0,01, olhos 0,14, queixo 0,25 | orelhas 0,44, olhos 0,57, fim da cabeça 0,63 |
| `chapter_10` | cabelo 0,13, olhos 0,26, queixo 0,33 | orelhas 0,59, olhos 0,66, focinho 0,68 |

Janelas visíveis por foco (início e fim, em fração da altura):

| Tela | Capa | Foco antigo | Foco novo |
|------|------|-------------|-----------|
| Revisão, 375 × 667 (343 × 185) | 9 | 0,55: 0,310 a 0,747 | 0,1: 0,056 a 0,493 |
| Revisão, 375 × 667 (343 × 207) | 10 | 0,6: 0,307 a 0,796 | 0,4: 0,204 a 0,693 |
| Revisão, 390 × 844 (358 × 384) | 9 | 0,55: 0,072 a 0,941 | 0,1: 0,013 a 0,882 |
| Revisão, 390 × 844 (358 × 384) | 10 | 0,6: 0,078 a 0,948 | 0,4: 0,052 a 0,922 |
| Fim do ciclo, 375 de largura (343 × 240) | 10 | 0,6: 0,260 a 0,827 | 0,4: 0,173 a 0,740 |
| Fim do ciclo, 390 de largura (358 × 240) | 10 | 0,6: 0,274 a 0,817 | 0,4: 0,183 a 0,726 |

Decisões, em `src/features/illustrations/chapterArt.ts:64` e `:65`:

- `chapter_10`: foco y de 0,6 para 0,4. No SE a janela tem 0,489 da altura. Do alto da testa (cerca de 0,20) ao focinho
  da raposa (0,68) são 0,48, então cabe tudo, com o cabelo um pouco cortado; foi o que o recorte mostrou. O foco 0,3
  sugerido pelo `/test` não fecha a conta: a janela termina em 0,642 e da raposa sobram as pontas das orelhas. Com 0,4,
  o fim do ciclo também melhora: a janela passa a começar acima do cabelo e ainda vai até o focinho.
- `chapter_9`: foco y de 0,55 para 0,1. No SE a janela tem 0,437 da altura, e do cabelo (0,01) ao fim da cabeça da
  raposa (0,63) são 0,62, então não existe foco que mostre os dois. Recortei também um foco intermediário (cerca de
  0,21, janela de 0,12 a 0,56): o olho do personagem fica na borda de cima e a raposa aparece só até a testa. Ficou o rosto, que é o sujeito do capítulo ("Conquista": o personagem olhando o pôr do sol); a raposa
  aparece só nas pontas das orelhas. A 390 × 844 os dois continuam inteiros. A alternativa descartada é manter 0,55,
  que mostra a raposa inteira e, do personagem, só o braço e o relógio. Um comentário de uma linha no registro explica
  por que essa capa abre mão da raposa em tela baixa.

Nenhum teste fixa esses valores; `chapterArt.test.ts` só confere que o foco fica entre 0 e 1 (8 testes passando depois
da troca).

### O1 e O2

- O1 (capa que não encolhe ao redimensionar a janela no web): fica registrado sem correção. No iPhone em retrato a
  tela não muda de tamanho; uma troca de tamanho de fonte com o app aberto continua a conferir no aparelho.
- O2: assinar o contrato do ciclo novo passa pela tela de lembretes antes da Hoje, pelo `routeAfterContract` de sempre.
  O código está certo; o T5 do plano é que dizia "leva à Hoje".

### Gates da rodada 2

- `pnpm check`: saída 0, "Checked 522 files… No fixes applied."
- `pnpm typecheck`: saída 0.
- `pnpm exec vitest run src/features/illustrations/__tests__/chapterArt.test.ts`: 1 arquivo, 8 testes passando.

O plano de commits não muda: `chapterArt.ts` já está no commit 5.

### O `/test` remede na rodada 2

- Semanas 9 e 10 a 375 × 667: na 9, o rosto inteiro (olhos e queixo) e a raposa só nas orelhas; na 10, o rosto e a
  raposa até os olhos.
- As mesmas semanas a 390 × 844: rosto e cabeça da raposa inteiros.
- Fim do ciclo (240 pt) nas duas larguras: rosto e cabeça da raposa inteiros.

## Plano de commits

O índice não está vazio: tem os três `git mv` da auditoria do backlog. Antes do primeiro commit, tirar do índice sem
mexer no working tree:

```bash
git restore --staged -- specs/closed-days.md specs/companion.md specs/wake-anchor.md \
  docs/features/closed-days/spec.md docs/features/companion/spec.md docs/features/wake-anchor/spec.md
git diff --cached --stat   # tem de sair vazio
```

Depois disso os três arquivos de `specs/` aparecem como apagados e os três `spec.md` como novos; voltam a ser
preparados no commit 8, onde o Git reconhece o rename.

Agrupamento: um commit por camada, com `assets` logo depois do motor (o registro do app importa as capas) e o `i18n`
antes do `app`, porque as chaves do `t()` são tipadas e o app as usa. Nenhum teste de `src/data` muda.

| # | Mensagem | Arquivos |
|---|----------|----------|
| 1 | `feat(engine): story chapter of each program week` | `src/engine/types.ts`, `src/engine/constants.ts`, `src/engine/progression/chapters.ts`, `src/engine/progression/index.ts`, `src/engine/__tests__/chapters.test.ts` |
| 2 | `feat(assets): chapter covers` | `assets/illustrations/chapters/` (11 `.webp`), `assets/README.md` |
| 3 | `feat(ui): chapter cover and hero minimum height` | `src/ui/sceneFrame.ts`, `src/ui/tokens.ts`, `src/ui/components/ChapterCover.tsx`, `src/ui/components/CelebrationScreen.tsx`, `src/ui/index.ts`, `src/ui/__tests__/sceneFrame.test.ts` |
| 4 | `feat(i18n): chapter titles and lines` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`, `src/i18n/__tests__/chapterTexts.test.ts` |
| 5 | `feat(app): chapter covers on the review opening, cycle end and next-cycle contract` | `src/features/illustrations/chapterArt.ts`, `src/features/illustrations/useChapterText.ts`, `src/features/illustrations/__tests__/chapterArt.test.ts`, `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/illustrations/__tests__/sceneImports.test.ts`, `src/features/review/reviewScene.ts`, `src/features/milestones/phaseScene.ts`, `src/features/milestones/useMilestoneText.ts`, `src/features/milestones/CycleEndView.tsx`, `src/features/milestones/useStartNextCycle.ts`, `app/review/index.tsx`, `app/(onboarding)/contract.tsx` |
| 6 | `docs(docs): chapter covers in the screen inventory` | `docs/SCREENS.md` |
| 7 | `docs(claude): chapter cover in the design system` | `AGENTS.md` |
| 8 | `docs(specs): backlog audit of 2026-11-18` | `specs/BACKLOG.md`, `specs/chapter-covers.md`, `specs/language-toggle-fix.md`, `specs/native-healthkit.md`, `specs/rules-engine.md`, remoção de `specs/closed-days.md`, `specs/companion.md`, `specs/wake-anchor.md`, e `docs/features/closed-days/spec.md`, `docs/features/companion/spec.md`, `docs/features/wake-anchor/spec.md` |
| 9 | `docs(docs): open manual checks from the backlog audit and chapter covers` | `docs/PENDING.md` |
| 10 | `docs(features): chapter-covers` | `docs/features/chapter-covers/` (`STATE.md`, `analyze/plan.md`, `develop/handoff.md`, `review/review.md`, e o `test/` que o `/test` gravar, sem `test/e2e/`) |

O `docs/PENDING.md` vai inteiro num commit só: ele mistura itens da auditoria e da feature, e separar os trechos exigiria
`git add -p`, que é interativo. Os renames ficam no commit da auditoria porque foi ela que arquivou as três specs.

Título de PR sugerido: `feat(app): chapter covers on the weekly review, cycle end and next cycle`.

Commits realizados:

| # | Hash |
|---|------|
| 1 | |
| 2 | |
| 3 | |
| 4 | |
| 5 | |
| 6 | |
| 7 | |
| 8 | |
| 9 | |
| 10 | |
