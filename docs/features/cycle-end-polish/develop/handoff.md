# Handoff: cycle-end-polish

Implementação dos três itens do plano (`analyze/plan.md`), na ordem engine → app → i18n. Não houve desvio de
decisão; as diferenças de forma estão em "Desvios".

## Blueprint → arquivos

| Item | Arquivos |
|------|----------|
| 3. `rescueQuests` sai do motor | `src/engine/progression/rescue.ts` (sem `RescueInput`, `rescueQuests` e os imports `validateProgramState`/`validateLocalDate`), `src/engine/progression/index.ts` |
| 3. testes remapeados | `src/engine/__tests__/progression.test.ts`, `src/engine/__tests__/dayBoard.test.ts`, `src/engine/__tests__/nextCycle.test.ts` |
| 1. corpo do `CycleEnd` | `src/features/milestones/useMilestoneText.ts` (`cycleBody(formed, forming)`), `src/features/milestones/CycleEndView.tsx` (passa `canCarry`), `src/features/milestones/__tests__/milestoneText.test.ts` (novo) |
| 2. corpo do aviso da fundação | `src/features/today/foundationNotice.ts` (novo, `foundationBody`), `src/features/today/__tests__/foundationNotice.test.ts` (novo), `src/features/today/TodayNotices.tsx` (prop `foundation: FoundationBody \| null`), `app/(tabs)/today.tsx` |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts`: `today.foundation.bodyNoMinimal`, `milestones.cycleEnd.bodyNoneForming_one`, `milestones.cycleEnd.bodyNoneForming_other` |

## Motor: casos de resgate remapeados

Nenhuma regra nova nem alterada. Os 9 casos que usavam `rescueQuests` continuam existindo:

| Caso | Onde está agora | Função |
|------|-----------------|--------|
| 5 casos de "resgate (R116)" | `progression.test.ts`, mesmo bloco | `rescueStartsOn` |
| "quest pausada não entra no resgate" | `dayBoard.test.ts`, bloco "resgate no quadro (R209)" | `dayBoard` |
| "recusa programa com início inválido" (R131) | `progression.test.ts`, mesmo bloco | `questsForDay` |
| 2 casos de "o ciclo novo recomeça o resgate e as fases" | `nextCycle.test.ts`, mesmo bloco | `rescueStartsOn` |

O caso "sem revisão, a semana seguinte repete os dias" passou a concluir os dias 0 e 3 da semana 1, como o plano
explica na §10.2. Contagens medidas com `pnpm exec vitest run <arquivo> -t "<bloco>"`: "resgate (R116)" 5 passed,
"R131" 7 passed, "R209" 9 passed, "recomeça o resgate" 3 passed.

`grep -rn "rescueQuests\|RescueInput" src app | wc -l` → 0.

## Schema

Nenhuma migration. O dado gravado não muda.

## Códigos de erro

Nenhum código novo. As 3 chaves novas existem em pt-BR e en com a mesma interpolação (`{{weeks}}`, `{{count}}`);
`pnpm exec vitest run src/i18n` → 66 passed.

## Desvios

- `foundationBody` usa um `flatMap` só, sem o helper `hasQuest` do esboço. O plano autoriza; a assinatura e a regra
  são as mesmas.
- `nextCycle.test.ts` verifica também `water` em `NEXT_START + 1`, além de `push_ups`. O `toEqual([])` antigo cobria
  as duas quests nesse dia, e assim o caso não perde força.
- `foundationNotice.test.ts` tem um caso a mais que o plano lista: dia difícil sem quest nas semanas da mínima dá
  `"noMinimal"`, que é a CEP-D5 posta em teste.
- A frase da CEP-P1 não entrou no `docs/PENDING.md`. O plano (§10.7) diz que quem edita é o `/review`, e o arquivo já
  tem mudanças de outra tarefa no working tree.

## Decisões em aberto

As perguntas CEP-Q1 a CEP-Q3 do plano continuam abertas, com a opção adotada implementada: quadro vazio fica com o
corpo de hoje (teste "quadro vazio fica com o corpo da versão mínima"), zero formados sem nada em formação continua no
`body_zero`, e os textos das chaves são os da §10.5, sem mudança.

## Validação

- `pnpm gates` → exit 0. Biome: 466 arquivos, sem erro. `tsc --noEmit` sem erro. Vitest: 83 arquivos, 1900 passed.
- Antes da tarefa, `pnpm test` dava 81 arquivos e 1889 passed. A diferença (+11) vem de 6 casos em
  `foundationNotice.test.ts`, 5 em `milestoneText.test.ts` e o caso da pausa que saiu do `progression.test.ts` e
  entrou no `dayBoard.test.ts`.
- `pnpm exec vitest run src/features/today/__tests__/foundationNotice.test.ts` → 6 passed.
- `pnpm exec vitest run src/features/milestones/__tests__/milestoneText.test.ts` → 5 passed (os textos em pt-BR e en,
  palavra por palavra, nas formas zero, um e vários, com e sem quest em formação).
- Não subi o `pnpm web`. Nenhuma tela foi aberta nesta etapa.

## A verificar no `/test`

- CEP-T1 a CEP-T4: o `CycleEnd` mostra o corpo certo com e sem quest em formação. Repro na §8 do plano (Dia 67 com a
  revisão da semana 10 feita, `status` das quests alterado pelo console).
- CEP-T5 a CEP-T9: o aviso da fundação troca de corpo quando nenhuma quest do quadro está nas semanas da mínima
  (`UPDATE quests_state SET start_date = '<Dia 1 menos 28 dias>'`), mantém o corpo depois de concluir a quest na
  mínima, convive com o aviso do dia difícil e some nas mesmas condições de antes.
- Corpo novo do aviso a 375 × 667: cabe no `Notice` sem cortar.

## Pendências manuais

- 🔒 CEP-P1 (só no iPhone): no Dia 1 real do ciclo 2, conferir na Hoje que o aviso da fundação mostra o corpo novo e
  que o VoiceOver o lê inteiro. Vai como frase no item de `docs/PENDING.md` "Conferir no iPhone o começo do ciclo
  seguinte com o relógio real", a cargo do `/review`.
