# Handoff: quest-card-scenes (desenvolvimento)

Plano: [`analyze/plan.md`](../analyze/plan.md). Feito numa rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao
usuário. Nenhuma branch criada e nenhum commit: as mudanças estão no working tree, junto das mudanças da auditoria do
backlog (`specs/`, `docs/PENDING.md`, `docs/features/*/spec.md`), que este desenvolvimento não tocou.

## Blueprint para arquivos

| Blueprint | Arquivos |
|-----------|----------|
| 10.1 Engine | `src/engine/types.ts` (`DayQuest.frequency`), `src/engine/progression/day.ts` (`frequency: item.frequency`), `src/engine/__tests__/dayBoard.test.ts` |
| 10.4 Assets | `assets/illustrations/quests/*.webp` (32), `assets/illustrations/onboarding/*.webp` (4), `.gitkeep` removido de `quests/` e `onboarding/` (o de `reference/` ficou), `assets/README.md` |
| 10.5 UI | `src/ui/sceneFrame.ts` (novo), `src/ui/color.ts` (novo), `src/ui/__tests__/sceneFrame.test.ts` e `color.test.ts` (novos), `src/ui/tokens.ts`, `src/ui/components/Scene.tsx`, `src/ui/components/QuestCard.tsx` (reescrito), `src/ui/icons/QuestIcons.tsx` (novo), `src/ui/index.ts` |
| 10.6 App | `src/features/illustrations/scenes.ts`, `src/features/illustrations/__tests__/scenes.test.ts`, `src/features/today/useQuestText.ts`, `app/(tabs)/today.tsx`, `AGENTS.md` § Design system |
| 10.7 i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` |

Os arquivos copiados são idênticos aos de `docs/design/scenes/`: o laço com `cmp` sobre os 36 arquivos não acusou
diferença. Pesos medidos com `stat -f %z`: maior cena de quest `walk_run.webp` com 62 296 B (soma 1 080 246 B); maior
tela `plan.webp` com 187 284 B (soma 673 872 B). Batem com o plano.

## Regras e o teste de cada uma

O motor não ganhou regra. A tabela traz a passagem de valor no motor e as regras de exibição fora dele.

| Item | Constante | Teste |
|------|-----------|-------|
| `DayQuest.frequency` vem do `WeekItem` da semana em vigor | nenhuma (passagem) | `dayBoard.test.ts`, "o dia traz a frequência da semana em vigor da quest" (confere `questsForDay` e o `BoardQuest` de `buildDayBoard`) |
| Recorte da cena pelo ponto de foco | `QUEST_SCENE_ASPECT_RATIO = 3 / 2` (provisória, Q94) | `sceneFrame.test.ts`: 6 testes, com os dois casos numéricos do plano (358 × 156 com foco y 0,3 dá altura 238,667 e `top` −24,8; 390 × 300 com foco x 0,72 dá largura 450 e `left` −43,2), cobertura da caixa, bordas em foco 0 e 1 e caixa vazia |
| Token com canal alfa | `withOpacity` | `color.test.ts`: 3 testes (`#0C0A08` a 0,7 vira `#0C0A08B3`; 0 e 1; valor fora de 0 a 1) |
| Foco das 32 cenas | `QUEST_SCENE_FOCUS`, `DEFAULT_SCENE_FOCUS` | `scenes.test.ts`: 4 testes novos (as 32 quests, faixa 0 a 1, as 13 do README, padrão nas demais) |
| Frequência só abaixo de 7× | `DAYS_PER_WEEK` (já existia) | sem teste unitário (hook); a verificar no `/test` (T6) |

## Schema

Nenhuma migration. Nenhum dado gravado muda.

## Códigos de erro e i18n

Nenhum `errors.<CODE>` novo. Chaves novas em `today.quest`, nos dois idiomas: `frequency_one`, `frequency_other`
("{{count}}× por semana" / "{{count}}× a week") e `skipHint` ("Toque e segure para pular." / "Touch and hold to
skip."). Paridade: `pnpm exec vitest run src/i18n/__tests__/parity.test.ts` deu 3 passed.

## Desvios do plano

1. **Corrigido (decisão errada): estado do botão de concluir.** O plano manda passar `accessibilityState { disabled,
   busy, checked }` no `QuestCheck`. O `react-native-web` ignora `accessibilityState`, então no navegador o botão da
   quest feita não sairia marcado e o T12 falharia. Medi no smoke: com `accessibilityState`, o botão "Undo completing
   Drink water" tinha `aria-checked` nulo; com `aria-checked={done}` e `aria-busy={loading}`, passou a ter
   `aria-checked="true"` e `aria-busy="false"` (consulta `getAttribute` pelo `agent-browser eval`). O React Native leva
   `aria-*` para o mesmo estado nativo. É o padrão que o repo já usa em `Chip`, `ChoiceList` e `ScaleSelector`. O
   estado de desabilitado continua vindo da prop `disabled`.
2. **Chave de frequência no plural.** O plano lista uma chave `today.quest.frequency`. Como o texto recebe `count`, usei
   `frequency_one`/`frequency_other`, igual ao `streak` que já existe. O `t("today.quest.frequency", { count })` do
   plano continua igual.
3. **Stops do véu numa função, não num componente.** O `react-native-svg` lê `offset`, `stopColor` e `stopOpacity` das
   props dos filhos diretos do `LinearGradient` (`extractGradient.ts`, `Children.map` seguido de leitura de
   `child.props`). Um componente intermediário devolvendo os `Stop` quebraria o degradê, então `veilStops(...)` é uma
   função chamada dentro do JSX.
4. **Seletor de pular com guarda.** O `SkipReasonPicker` só aparece quando `skipping === quest.questId`, a quest está
   em A fazer e o dia é editável. Antes ele ficava dentro do ramo "a fazer" de `questActions`, que já exigia as duas
   condições; a guarda mantém esse comportamento.
5. **Bloco de texto sem toque longo é `View`.** Quando o card não tem `longPress` (feita, pulada ou dia só leitura), o
   bloco de texto é uma `View` com `accessible`, em vez de um `Pressable` sem ação. Assim o navegador não marca como
   focável um elemento que não faz nada. A `quest-detail` troca para `Pressable` quando trouxer o `onPress`.
6. **`hiddenFromAccessibility` exportado de `Scene.tsx`** para o `QuestCard` reusar nas camadas da cena, em vez de
   duplicar o objeto.
7. **`QuestCardStatus` saiu do `QuestCard`.** O card novo não recebe mais o estado com tom; o tipo virou
   `QuestStatusText` em `useQuestText.ts`, que é quem ainda o produz.

## Decisões em aberto

As do plano (Q94 a Q98) continuam como estão. Nada novo bloqueou a implementação.

## Validação

- `pnpm gates` no fim: saída 0. Biome "Checked 301 files … No fixes applied", `tsc --noEmit` sem erro, Vitest com 42
  arquivos e 995 testes passando.
- Por arquivo (`pnpm exec vitest run <arquivo>`): `dayBoard.test.ts` 35 passed, `sceneFrame.test.ts` 6, `color.test.ts`
  3, `scenes.test.ts` 11, `parity.test.ts` 3.

## Smoke local (para me desbloquear, não é evidência)

`pnpm web` na 8081, que estava livre (`lsof -nP -iTCP:8081 -sTCP:LISTEN` vazio). Subi, usei e derrubei pelo PID (e pelos
filhos, com `pkill -P <pid>`); no fim a porta saiu livre. Sessão `qcsdev` do `agent-browser`, fechada. Nenhum screenshot
salvo. Questionário respondido com a primeira opção até a Hoje, em inglês, com 2 quests no Dia 1.

O que as consultas de DOM mostraram (o `/test` refaz):

- Card de 343 × 156 e outro de 343 × 166 (texto mais longo), com botão de 48 × 48. A imagem tinha 341 × 227,33 e `top`
  de −21 e −18 em relação ao card, o que bate com `coverFrame` para a caixa interna (341 × 154 e 341 × 164, foco
  y 0,3). Imagem dentro de `aria-hidden`.
- Quest feita: camada com `mix-blend-mode: saturation` a 0,7, `isolation: isolate` no grupo, botão com fundo
  `rgb(252, 106, 0)`.
- Toque longo de 900 ms no texto do card abriu o seletor de motivo. "No time" levou a quest para Puladas com
  "Reason: No time" e o botão "Move Social media limit back to To do".
- **Caminho degradado.** Com `water` trocado por `{ uri: "missing.webp" }` e `social_media` por `null` no registro, os
  dois cards ficaram lisos: fundo `rgb(26, 22, 19)` (`colors.surface`), nenhuma imagem, nenhum `linearGradient`,
  nenhuma camada de blend, mesmo texto e mesmo botão. `agent-browser errors` e `console` não mostraram erro. Registro
  restaurado a partir de `/tmp/scenes.ts.qcs-backup`, conferido com `cmp` e a cópia apagada.

## A verificar no `/test`

- T1 a T14 do plano, todos. O smoke acima não substitui nenhum deles.
- T3 com `push_ups` e `walk_run` (focos diferentes do padrão): o programa criado no smoke só tinha `water` e
  `social_media`, ambos no foco padrão.
- T6 (frequência): o programa do smoke só tinha quests diárias. Repro: trocar uma quest por uma de 2× ou 3× na revisão do
  plano, ou chegar a uma semana com frequência menor que 7.
- T9 com a quest sem cena no estado A fazer: no smoke as duas quests degradadas estavam em Feitas e Puladas.
- Desfazer pelo botão laranja e pelo botão de desfazer pulo, e o spinner durante a gravação (T5, T7, T8).
- Dia só leitura sem botão e sem toque longo (T10).
- Onboarding com o fundo nas 4 telas e se ele pisca ao trocar de pergunta (T11).
- pt-BR e iPhone SE 375 × 667 (T14). O smoke rodou só em inglês.

## Pendências manuais novas

Nenhuma além da P14 que o plano já descreve (abrir a Hoje com as cenas no Expo Go: blend de cinza no iOS, ação
"Pular" do VoiceOver, rolagem, nitidez e fundo do onboarding). O `/review` leva a P14 para o `docs/PENDING.md`.
