# Handoff: today-visual (develop)

Implementação do plan.md em rodada autônoma do `/cycle` (2026-11-11), por cima do working tree da
`quest-card-scenes`, sem branch e sem commit. Nada da `quest-card-scenes` foi revertido; os arquivos dela que
este plano manda mudar (`QuestCard.tsx`, `Scene.tsx`, `tokens.ts`, `index.ts`, `today.tsx`, `useQuestText.ts`,
`pt-BR.ts`, `en.ts`) receberam as mudanças por cima.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| engine | `src/engine/progression/rescue.ts` | recebe `rescueStartsOn` (corpo igual ao de antes) |
| engine | `src/engine/reminders/rescue.ts` | removido |
| engine | `src/engine/reminders/schedule.ts` | importa `rescueStartsOn` de `../progression/rescue` |
| engine | `src/engine/progression/board.ts` | `DayBoard.rescue` (R209) |
| engine | `src/engine/progression/access.ts` | `CheckinPromptInput` e `checkinPromptDue` (R210) |
| engine | `src/engine/progression/index.ts` | exporta `checkinPromptDue`, `CheckinPromptInput`, `rescueStartsOn` |
| engine | `src/engine/types.ts` | `DayBoard.rescue: readonly QuestId[]` |
| engine | `src/engine/__tests__/dayBoard.test.ts` | blocos "resgate no quadro (R209)" e "convite ao check-in (R210)" |
| data | `src/data/repositories/SettingsRepository.ts` | `SETTINGS_KEYS.checkinPromptedOn = "checkin_prompted_on"` |
| data | `src/data/__tests__/SettingsRepository.test.ts`, `BackupRepository.test.ts` | um caso novo em cada |
| ui | `src/ui/tokens.ts` | `typography.display`, `typography.small`, `radius.xl`, tokens de selo, pop, "+XP", folha, opção, sequência e aviso |
| ui | `src/ui/motion.ts` | novo: `NATIVE_DRIVER`, `useReducedMotion` |
| ui | `src/ui/components/Sheet.tsx`, `OptionRow.tsx`, `Pill.tsx`, `Notice.tsx`, `ChainCard.tsx`, `QuestControls.tsx`, `XpRise.tsx` | novos |
| ui | `src/ui/components/QuestCard.tsx` | usa `QuestControls`, `SceneFade` e `XpRise`; prop `celebrate` |
| ui | `src/ui/components/Scene.tsx` | `SceneFade`, `SceneThumb` |
| ui | `src/ui/components/Button.tsx` | variantes `neutral`, `ghost`, `ghostAccent` |
| ui | `src/ui/components/SegmentBar.tsx` | aba marcada com fundo creme e texto escuro |
| ui | `src/ui/icons/TodayIcons.tsx` | novo: `TrophyIcon`, `StarIcon`, `EnergyIcon` |
| ui | `src/ui/index.ts` | reexporta os novos |
| app | `app/(tabs)/today.tsx` | recomposta na ordem da §7.1 do plano |
| app | `src/features/today/TodayHeader.tsx`, `DayNavigator.tsx` | reescritos |
| app | `src/features/today/TodayNotices.tsx`, `TodayQuestList.tsx`, `EnergySheet.tsx`, `SkipSheet.tsx`, `useCompletionFeedback.ts`, `useCheckinPrompt.ts` | novos |
| app | `src/features/today/EnergyCheckin.tsx`, `SkipReasonPicker.tsx` | removidos |
| app | `src/features/today/useQuestActions.ts` | `onSaved(saved: QuestSaved)` com o XP da conclusão |
| app | `src/features/today/useCheckin.ts` | `save` devolve `boolean` |
| app | `src/features/today/useQuestText.ts` | `minimal()` e "Metade do XP" na linha de metadados |
| app | `src/features/today/useTodayQuests.ts` | `TodayData.totalXp` |
| app | `src/features/today/__tests__/questText.test.ts` | 4 casos novos |
| app | `src/features/backup/BackupReminder.tsx` | linha tracejada com link |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | chaves da §8 do plano, remoção da D302 |
| i18n | `src/i18n/__tests__/plurals.test.ts` | troca `today.header.streakValue` (removida) por `today.header.streakA11y` |
| docs | `AGENTS.md` | § Design system com os componentes da Hoje e `motion.ts` |

## Regras do motor

| Regra | Constante | Teste |
|-------|-----------|-------|
| R209: `DayBoard.rescue` lista as quests em A fazer para as quais `rescueStartsOn(hoje)` vale, só no dia de hoje, na ordem do plano | `RESCUE_AFTER_MISSES` (existente) | `dayBoard.test.ts` › "resgate no quadro (R209)", 8 casos: entra depois de 2 faltas seguidas após uma feita; não volta na terceira falta; sai ao concluir; sai ao pular; vazio em ontem e amanhã; vazio com menos de 2 ocorrências; ocorrência pulada conta como falta (`push_ups` 3×/semana, resgate no Dia 8); bate com `rescueStartsOn` quest a quest |
| R210: `checkinPromptDue` só abre em hoje, sem energia, sem convite no dia e com quest a fazer | nenhuma | `dayBoard.test.ts` › "convite ao check-in (R210)", 6 casos |

Instrumento: `pnpm exec vitest run src/engine/__tests__/dayBoard.test.ts -t "R209|R210"` → 14 passed. A
mudança de lugar do `rescueStartsOn` não alterou comportamento: `pnpm exec vitest run reminders` → 29 passed,
sem tocar no teste.

## Schema

Nenhuma migration. A chave nova `checkin_prompted_on` cabe na tabela `settings` (chave e valor). Dado existente
não muda. A chave fica fora de `BACKUP_SETTINGS_KEYS`; o teste "o dia do convite ao check-in não entra no backup"
confirma que o export continua só com `anchor_times` e `language` (`pnpm exec vitest run BackupRepository` → 19
passed).

## Códigos de erro e i18n

Nenhum código de erro novo. Chaves novas nos dois idiomas; `pnpm typecheck` quebraria com chave faltando no `en`
(o tipo sai do `pt-BR`), e a paridade passa no `pnpm test`. As chaves da D302 saíram dos dois arquivos, e o
`typecheck` limpo mostra que nenhum código ainda as lê.

## Desvios em relação ao plano

Correções de decisões que estavam erradas:

- **`today.header.streakA11y` ganhou `_zero` nos dois idiomas.** O plano trazia só `_one` e `_other`. Pela regra
  de plural do português no i18next, 0 cai em `one`, e o rótulo sairia "Sequência de 0 dia". As outras chaves de
  sequência do repo já têm `_zero` pelo mesmo motivo. Instrumento: `plurals.test.ts` agora cobre essa chave e
  espera "Sequência de 0 dias" / "0-day streak" (4 passed).
- **`useReducedMotion` usa um único ouvinte para o app inteiro** (`useSyncExternalStore` sobre um valor de
  módulo), e não um `addEventListener` por componente como no blueprint. O `react-native-web` guarda os ouvintes
  num objeto com a função como chave (`handlers[handler]`), o que vira o texto da função. Todo `setState`
  vinculado imprime o mesmo texto, então, com vários `QuestCheck` na tela, um ouvinte sobrescreveria o outro e o
  `remove()` de um card tiraria o ouvinte de outro. Fonte: `node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js`.
- **`plurals.test.ts` lia `today.header.streakValue`**, chave que a D302 remove. O plano não listava esse teste.
  Troquei pela chave nova, sem afrouxar a asserção.

Ajustes menores:

- Duas chaves além da §8: `today.nav.caption` ("{{relative}} · {{date}}") e `today.nav.titleA11y`
  ("{{title}}. {{caption}}"), para o `DayNavigator` não montar texto visível por concatenação.
- `useCompletionFeedback` liga a celebração ao quadro que estava na tela quando a quest foi concluída. Um quadro
  novo encerra a celebração sem `useEffect` (o Biome recusa dependência sem uso). Salvar outra coisa durante a
  celebração recarrega na hora, que é a D284.
- O `QuestCheck` não aplica a opacidade de desabilitado durante o pop: sem isso, o botão laranja ficaria apagado
  enquanto o "+XP" sobe.
- Os avisos de resgate, dia difícil e fundação só aparecem quando o quadro carregado é o do dia selecionado, para
  não mostrar o aviso de hoje por um instante ao trocar de dia.
- Erro do check-in aparece na lista de erros da tela quando a folha está fechada (caso de "Voltar ao plano normal"
  falhar). Com a folha aberta, aparece dentro dela (D296).
- `useCheckinPrompt`: falha na leitura do ajuste trata o convite como já feito (folha fechada). O dia dispensado
  também fica no estado local, para uma leitura atrasada não reabrir a folha.
- O "+XP" do `QuestCard` fica a `space[3]` da borda direita (o plano dizia `space[5]`), alinhado ao botão dentro do
  padding de 12 do card.
- Durante a celebração, a linha de metadados continua com o texto de A fazer. O card ainda não sabe se a conclusão
  foi mínima até recarregar, e "Feita" poderia estar errado no dia difícil.
- O link "Voltar ao plano normal" do `Notice` tem papel de botão (executa uma gravação); o "Fazer backup" tem papel
  de link (abre Ajustes).

## Caminho degradado

| Caso | Como o código trata | Instrumento |
|------|---------------------|-------------|
| Sem dados de saúde | A feature não lê saúde (plano §6) | nenhum necessário |
| Sem resgate | `board.rescue` vazio → nenhum aviso | R209: "fica vazio em ontem e amanhã", "menos de 2 ocorrências", "não volta na terceira falta" |
| Dia só leitura (anteontem, amanhã) | `questCheck`/`questLongPress` devolvem `undefined` sem `editable`; a folha de pular exige `editable`; selo de energia só com `canCheckIn`; R209 e R210 dão vazio/falso fora de hoje | testes de motor R209/R210; a tela fica para o `/test` (T16) |
| Reduzir movimento | `useCompletionFeedback` recarrega na hora; `XpRise` devolve `null`; `QuestCheck` não pula; `Sheet` abre sem deslizar | smoke abaixo; a folha sem deslizar fica para o `/test` (T7) |
| Falha ao ler/gravar o convite | leitura falha → folha fechada; gravação falha → estado local evita reabrir na sessão | a verificar no `/test` |

## Validação

- `pnpm gates` → saída 0. Biome: "Checked 314 files … No fixes applied". `tsc --noEmit` limpo. Vitest: 43 arquivos,
  1023 testes passando.
- Por arquivo: `dayBoard.test.ts` 49 passed (14 de R209/R210); `reminders` 29; `SettingsRepository` 7;
  `BackupRepository` 19; `questText` 12; `plurals` 4.

Smoke local (para me desbloquear, não é validação): `CI=1 pnpm web` na 8081 (porta estava livre; derrubei pelo
PID no fim e conferi com `lsof -ti tcp:8081`), `agent-browser` em 390 × 844, idioma en, questionário até a Hoje do
Dia 1. A árvore de acessibilidade (`agent-browser snapshot`) mostrou os quatro selos ("0-day streak", "Level 1",
"0 XP in total", botão "Do the energy check-in"), o título "Day 1 of 66. Today · Wed, Nov 11", a barra "0 of 2
quests done on this day", o aviso "PHASE 1 · FOUNDATION · DAYS 1 TO 21", o card "AFTER I WAKE UP · SEQUENCE" com
dois botões "Complete …" e o `dialog "Energy check-in"` aberto sozinho com três `radio`. Depois de "Skip" e de
recarregar a página, nenhum `dialog`. Concluir "Drink water" pôs "+35 XP" no DOM (lido por `eval`) e o selo foi a
"35 XP in total". Com `agent-browser set media dark reduced-motion` (`matchMedia` → `true`), concluir a segunda
quest não pôs "+XP" no DOM e as abas foram a "To do (0)" / "Done (2)". Nenhum screenshot guardado.

## A verificar no `/test`

- T5: tempo e curva do pop e da subida. No smoke, duas leituras seguidas do rótulo deram a mesma opacidade (0,30) e
  o mesmo deslocamento; pode ser o navegador sem foco segurando o `requestAnimationFrame`. Repro: concluir uma quest
  com a aba em primeiro plano e amostrar `opacity`/`transform` do "+N XP" a cada 50 ms.
- T3: fechar a folha de check-in pelo véu e pelo Esc, e reabrir pelo selo com a energia marcada.
- T4 e T6: dia difícil com quest fora das semanas 1 a 3 ("Metade do XP", "+17 XP"), e "Voltar ao plano normal".
- T7: folha sem deslizar com reduzir movimento.
- T8: dois toques rápidos no check; concluir e trocar de aba ou de dia antes de 700 ms.
- T9: folha de pular pelo toque longo, motivo marcar/desmarcar, "Fazer a versão mínima" com animação, ontem.
- T10: resgate no Dia 4 (conclusão no Dia 1, sem conclusão nos Dias 2 e 3), botão conclui e o aviso some; Dia 5
  sem aviso.
- T11: sequência com uma quest concluída (sai para Feitas), linha riscada em Feitas, toque longo numa linha.
- T13: lembrete de backup tracejado com o programa de mais de 7 dias.
- T14 a T16: acessibilidade da folha e dos selos, iPhone SE 375 × 667 com quebra dos selos, dia só leitura.
- Falha de leitura do `checkin_prompted_on`: forçar erro no `SettingsRepository.get` e conferir que a Hoje abre sem
  a folha.

## Decisões em aberto

Nenhuma nova. Seguem as do plano: Q99 (mínima fora do dia difícil vale XP cheio), Q100 (convite uma vez por dia),
Q101 (resgate some ao concluir ou pular), Q102 (toque longo continua depois da `quest-detail`), Q103 (sequência por
aba) e Q104 ("+XP" real).

## Pendências manuais

- P15 (nova, do plano §10.10): usar a Hoje nova no Expo Go (driver nativo das animações, `Modal` sobre a barra de
  abas, reduzir movimento do iOS, VoiceOver, quebra dos selos). Sem migration e sem módulo novo.
- P14 e P1 continuam.
