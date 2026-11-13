# Handoff: arte nos avisos da Hoje, no check-in e na revisão

Implementação do plano [`analyze/plan.md`](../analyze/plan.md), feita numa rodada autônoma do `/cycle`. Não há
motor, dados, saúde nem i18n nesta fatia: só assets, um token de UI e a ligação nas telas.

## Blueprint → arquivos

| Camada | Arquivo | Mudança |
|--------|---------|---------|
| `assets` | `assets/illustrations/extras/{hard_day,rescue,all_done,review_intro,energy_low,energy_normal,energy_high}.webp` | novos, copiados de `docs/design/scenes/extras/` sem recompressão |
| `ui` | `src/ui/tokens.ts` | `ENERGY_PORTRAIT_SIZE = 56`, logo depois de `ENERGY_ICON_SIZE` |
| `app` | `src/features/illustrations/scenes.ts` | 7 imports, 7 nomes em `EXTRA_ART_NAMES` e 7 entradas em `EXTRA_ART` num bloco contíguo depois de `tier_4`; bloco de helpers no fim do arquivo (`ExtraScene`, `EXTRA_SCENE_FOCUS`, `ENERGY_PORTRAIT_CROP`, `SceneArt`, `extraScene`, `extraSceneOr`, `rescueNoticeScene`, `energyPortrait`) |
| `app` | `src/features/illustrations/__tests__/scenes.test.ts` | lista esperada com as 7 artes; `describe` novo no fim do arquivo |
| `app` | `src/features/review/reviewScene.ts` | `reviewIntroScene` |
| `app` | `src/features/review/__tests__/reviewScene.test.ts` | novo |
| `app` | `src/features/today/TodayNotices.tsx` | miniatura `hard_day` no aviso de dia difícil; `rescueNoticeScene` no resgate |
| `app` | `src/features/today/EnergySheet.tsx` | retrato redondo de 56 pt no `leading`, com o `EnergyIcon` como fallback |
| `app` | `src/features/today/TodayAllDoneScene.tsx` | novo: a cena 3:2 inteira, ou nada |
| `app` | `app/(tabs)/today.tsx` | `allDone` e a cena acima de "Tudo feito por hoje." |
| `app` | `app/review/index.tsx` | fundo pela `reviewIntroScene` |
| docs | `assets/README.md` | primeiro parágrafo, duas linhas na tabela de formatos, parágrafo do fallback e contagem (45 imagens, 2,15 MB; pior caso 5,3 MB) |

Para a `art-character-identity`, que mexe no mesmo registro: as entradas desta feature ficam num bloco só nos dois
arrays, e os helpers ficam todos depois de `characterAvatar`. O bloco novo do teste está no fim de
`scenes.test.ts`. Os imports seguem a ordem do Biome por caminho, então não dá para agrupá-los. O `scenes.test.ts`
também ganhou dois imports (`ENERGY_LEVELS` e os helpers novos), intercalados com os que já existiam.

Nenhum arquivo da `quantity-progress` foi tocado. Antes de editar, `git diff --stat` nos arquivos desta lista saiu
vazio, e o índice continua só com os 3 renames de antes (`git diff --cached --stat`: 3 arquivos, 0 linhas).

## Regras implementadas

O motor não muda. A regra de apresentação da fatia e onde cada parte dela é provada:

| Regra | Constante / função | Teste |
|-------|--------------------|-------|
| Sem a arte, cada lugar volta ao visual anterior | `extraSceneOr`, `rescueNoticeScene`, `energyPortrait`, `reviewIntroScene` | `scenes.test.ts` › "sem a arte, cada lugar volta à cena de antes", "sem a arte de resgate, o aviso mostra a cena e o foco da quest", "cada nível de energia tem o retrato dele"; `reviewScene.test.ts` › "sem a arte própria, a abertura usa a cena de planejar o dia" |
| O resgate usa a arte `rescue` | `rescueNoticeScene` | `scenes.test.ts` › "o resgate usa a arte de resgate" |
| A abertura da revisão usa `review_intro` | `reviewIntroScene` | `reviewScene.test.ts` › "a abertura da revisão usa a arte própria" |
| Foco e recorte dentro da imagem | `EXTRA_SCENE_FOCUS`, `ENERGY_PORTRAIT_CROP` (provisórios, ATS-D5) | `scenes.test.ts` › "o foco das cenas extras e o recorte do retrato de energia ficam dentro da imagem" |
| Arte extra em `.webp`, até 100 KB, com entrada no registro | `MAX_EXTRA_ART_BYTES` (já existia) | os 4 testes de pasta que já existiam em `scenes.test.ts` |

`pnpm exec vitest run src/features/illustrations/__tests__/scenes.test.ts src/features/review/__tests__/reviewScene.test.ts`
→ 2 arquivos, 31 testes passando (8 deles novos ou alterados por esta feature).

O fallback do aviso de dia difícil, da folha e da aba vazia fica na tela: `leading` vira `undefined` quando
`hardDay.source` é `null`, a folha cai no `EnergyIcon` quando `energyPortrait` devolve `null`, e o
`TodayAllDoneScene` devolve `null`. A decisão de qual fonte usar é testada; o desenho de cada ramo fica para o
`/test` (T6).

## Assets

`cmp` entre cada arquivo de `assets/illustrations/extras/` e o original em `docs/design/scenes/extras/`: os 7 são
idênticos. Pesos por `ls -l`: `hard_day` 40 476 B, `rescue` 30 318, `all_done` 45 356, `review_intro` 44 726,
`energy_low` 34 132, `energy_normal` 38 822 e `energy_high` 43 704. Todos abaixo de 100 000 B.
`find assets/illustrations/{quests,onboarding,extras} -name '*.webp'` conta 45 arquivos, somando 2 151 416 B.

## Schema

Nenhuma migration. Nenhum dado gravado muda.

## Códigos de erro e i18n

Nenhum código de erro novo e nenhuma chave nova (ATS-Q4, ATS-D6). As artes são decorativas e ficam fora do leitor de
tela pelo `hiddenFromAccessibility` que `SceneThumb`, `SceneImage` e `CroppedImage` já aplicam. O
`TodayAllDoneScene` aplica o mesmo objeto no quadro dele.

## Desvios em relação ao plano

Nenhum. Conferi as três decisões que mais dependiam da arte olhando os originais:

- `hard_day` com foco `x: 0.6`: o rosto e a caneca ficam por volta de 60% da largura, e a janela da miniatura
  quadrada cobre de 20% a 87%.
- `rescue` no foco padrão: o personagem fica por volta de 45% da largura, dentro da janela de 17% a 83%.
- `ENERGY_PORTRAIT_CROP` `{ x: 0.15, y: 0, size: 0.7 }`: em `energy_low` e `energy_high`, o rosto fica entre 33% e
  73% da largura e entre 20% e 60% da altura, dentro do recorte.

Foi uma leitura das imagens, não da tela. Os valores continuam provisórios (ATS-D5).

Duas coisas além do texto do plano, sem mudar o que ele pede: os testes do registro têm algumas asserções a mais
(`{}` e `null` explícito como fallback, `x` e `y` do recorte não negativos), e a contagem do pior caso no
`assets/README.md` ficou em 5,3 MB (4,6 MB de antes mais 7 × 100 KB).

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas ATS-Q1 a ATS-Q6 seguem com a opção adotada no plano. Fica para o `/test` o ajuste
visual de `EXTRA_SCENE_FOCUS` e `ENERGY_PORTRAIT_CROP`, se algum recorte cortar rosto.

## Validação

`pnpm gates`, rodado no fim desta etapa:

- `pnpm check` → `Checked 428 files in 334ms. No fixes applied.` e `Found 1 info.` A info é
  `lint/complexity/useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`, arquivo que esta feature não toca.
- `pnpm typecheck` (`tsc --noEmit`) → sem erro.
- `pnpm test` → `Test Files 68 passed (68)`, `Tests 1469 passed (1469)`.
- Saída do `pnpm gates`: código 0.

Smoke local, só para seguir adiante e não como validação: subi `expo start --web --port 8091` (porta livre por
`lsof`; a 8081 não foi usada). O bundle web respondeu HTTP 200 e o log mostrou `Web Bundled ... (1402 modules)`.
`curl` em `/assets/?unstable_path=./assets/illustrations/extras/<nome>.webp` devolveu 200 e `image/webp` para
`hard_day` (40 476 B), `energy_low` (34 132 B) e `all_done` (45 356 B). Depois matei só o processo que subi; `lsof`
na 8091 saiu vazio. Não abri as telas e não guardei screenshot.

## A verificar no `/test`

Nada abaixo foi medido nesta etapa. O roteiro de cada item está no plano, §8.

- T1: aviso de dia difícil com a miniatura `hard_day` de 56 pt e o rosto com a caneca no recorte. Repro: escolher
  "Baixa" na folha de energia.
- T2: os três retratos redondos na folha, com o rosto inteiro no círculo; a folha cabe sem rolar no SE (375 × 667).
- T3: aviso de resgate com a arte `rescue` e o nome da quest no eyebrow. Repro: água concluída no Dia 1 e relógio
  no Dia 4.
- T4: cena `all_done` acima de "Tudo feito por hoje." só na aba A fazer de hoje com o dia completo; ontem completo e
  hoje com tudo pulado ficam só com texto.
- T5: abertura da revisão com `review_intro` e texto legível; o resultado da revisão continua com `plan_day`.
- T6: fallback. Com as 7 entradas em `null` (backup do `scenes.ts` antes, restaurar no fim), cada lugar volta ao
  visual anterior. O `pnpm test` reprova nesse estado por causa do teste de arquivo sem ligação, o que é esperado
  durante a passada.
- T7: imagens com `aria-hidden` e fora da árvore de acessibilidade; as opções da folha continuam anunciadas pelo
  rótulo.
- Falha de carga da cena `all_done`: o componente deve sumir e deixar só o texto. Repro: apontar a entrada para uma
  URI inexistente, como `{ uri: "missing.webp" }`.

## Pendências manuais

Só a ATS-P1 do plano: conferir no Expo Go a nitidez dos retratos e das miniaturas na tela 3x, o VoiceOver e a
rolagem da Hoje com a cena do dia completo. Nenhuma pendência nova.
