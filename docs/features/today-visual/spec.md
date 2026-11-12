---
id: today-visual
title: Hoje no visual do protótipo
status: done
roadmap: F3
value: alto
effort: M
area: [ui, app, i18n]
expo_go: sim
depends_on: [today-screen, quest-card-scenes]
contends_on: [app/(tabs)/today.tsx, src/ui/index.ts, src/ui/tokens.ts]
feature: today-visual
updated: 2026-11-11
---

# Hoje no visual do protótipo

## Situação

A Hoje já faz quase tudo que o produto pede, mas tudo aparece como card com chips e botões em largura
cheia. Concluir uma quest não tem resposta visual, e o motor de resgate trabalha sem ninguém ver na tela.
Esta fatia reorganiza a Hoje como no protótipo: cabeçalho compacto, check com animação, folhas para as
perguntas rápidas e os avisos que faltam.

## Origem

- `PRODUCT-SPEC.md` § Recursos extras do motor: encadeamento, check-in de energia, modo dia difícil.
- `PRODUCT-SPEC.md` § Progressão semanal e adaptação: resgate e fases dos 66 dias.
- `PRODUCT-SPEC.md` § XP, atributos e níveis: XP por quest e streaks.
- `KNOWLEDGE-BASE.md` KB-4 (versões mínimas nas semanas 1–3), KB-6 (falta isolada), KB-7 (resgate).

## O que já existe no repo

- `src/features/today/TodayHeader.tsx`: três `StatTile` (Dia N/66, nível com barra de XP, streak).
- `src/features/today/EnergyCheckin.tsx` e `app/(tabs)/today.tsx:158`: check-in em card inline; aviso de
  dia difícil inline em `:165`. Motor em `src/engine/progression/day.ts:78` e metade do XP em
  `src/engine/xp/xp.ts:34`.
- `src/features/today/SkipReasonPicker.tsx` e `today.tsx:98`: motivo de pular aberto dentro do card.
- `src/engine/progression/board.ts:35` e `:87`: agrupamento por âncora, mostrado como `SectionLabel`
  (`today.tsx:206`).
- `src/engine/progression/rescue.ts:31`: `rescueQuests`, quests em resgate; hoje só os testes chamam. As
  notificações usam a regra de `src/engine/reminders/rescue.ts:12`, e é ela que o aviso na Hoje deve seguir.
- `src/engine/progression/weeks.ts:88`: fase do programa.
- `src/features/backup/BackupReminder.tsx` e `src/features/review/ReviewReminder.tsx`: avisos em card.
- **Lacuna:** cabeçalho, barra do dia, animação do check, folhas, aviso de resgate, sequência encadeada e
  aviso da fase de fundação.

## Proposta — corte mínimo

- [x] Cabeçalho com selos de streak, nível e XP, "Dia N / 66" e a barra de quests feitas no dia.
- [x] O check do card faz um pop e mostra "+25 XP" subindo; com "reduzir movimento" ligado, só muda de
      estado. A quest passa para a aba Feitas.
- [x] O check-in de energia abre como folha ao entrar na Hoje pela primeira vez no dia, com Pular.
- [x] No modo dia difícil, um aviso no topo explica a regra e tem a saída para o plano normal.
- [x] Pular abre uma folha com motivo opcional, a regra da falta isolada e o atalho para fazer a versão
      mínima.
- [x] Quest em resgate ganha um aviso no topo da lista com a versão mínima e a ação de fazê-la.
- [x] Quests com a mesma âncora aparecem como sequência num card só, ligadas por uma linha.
- [x] Nos Dias 1 a 21, um aviso curto explica a fase de fundação.

### Telas

- `Main`: cabeçalho, abas, lista e animação.
- `EnergyCheckin`: folha de energia.
- `HardDay`: aviso e cards no modo dia difícil.
- `TodayStates`: aviso de resgate, sequência encadeada e lembrete de backup no novo visual.
- `SkipSheet`: folha de pular.
- `FirstDay`: aviso da fase de fundação.

### Fora do corte

- Progresso parcial de água e passos: `quantity-progress`.
- Selo "via Apple Health": `native-healthkit`.
- Navegação de dias: já existe (`DayNavigator`). Ela só ganha o novo cabeçalho, sem rota própria.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | selo do cabeçalho, folha (bottom sheet) reaproveitável, animação de check com fallback sem movimento |
| `app` | Hoje recomposta, aviso de resgate e de fase, check-in como folha |
| `i18n` | `today.*`: textos de resgate, fase e folhas |

## Riscos e trade-offs

- Animação: usar o `Animated` do React Native evita dependência nova. O `react-native-reanimated` está na
  lista de módulos permitidos do `AGENTS.md`, mas não está instalado no `package.json`.
- O topo da folha usa raio 24, que ainda não existe no `radius` de `src/ui/tokens.ts` (`docs/design/README.md`
  § Medidas). Por isso `tokens.ts` entrou no `contends_on`, e esta spec disputa o arquivo com a
  `quest-card-scenes`.
- Folha no `pnpm web`: precisa abrir e fechar no navegador para o `/test` conseguir percorrer.
- Disputa `app/(tabs)/today.tsx` com `quest-detail`, `celebrations` e `quantity-progress`. As quatro não
  andam juntas.

## Sinais de pronto

- Ao tocar o check de uma quest, o +25 XP aparece e o card vai para Feitas.
- Com energia baixa, a Hoje mostra só as versões mínimas e um aviso com a saída.
- Depois de duas faltas seguidas de uma quest, a Hoje mostra o aviso de resgate com a versão mínima.

## Perguntas em aberto

- O check-in aparece toda manhã ou só quando você toca nele? — **recomendação:** na primeira abertura do
  dia, com Pular; depois, só pelo cabeçalho. O PRODUCT-SPEC § Recursos extras do motor diz "um toque opcional
  ao abrir o app", e o fluxo "Dia normal" do `docs/SCREENS.md` começa pelo check-in; nenhum dos dois fala em
  "só na primeira abertura".
- O aviso de resgate some quando a quest é feita ou fica até o fim do dia? — **recomendação:** some ao
  concluir.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Cabeçalho: selos de streak, nível e XP em `src/features/today/TodayHeader.tsx:34` a `:48`; "Dia N / 66" no `DayNavigator` (`app/(tabs)/today.tsx:140`); barra das quests do dia em `today.tsx:153`.
- Check com pop e "+25 XP": `XpRise` em `src/ui/components/QuestCard.tsx:99`; com "reduzir movimento", `useReducedMotion` em `src/ui/components/QuestControls.tsx:59`.
- Check-in de energia na primeira entrada do dia: `src/features/today/useCheckinPrompt.ts`, gravando o dia oferecido no banco; folha `EnergySheet` em `today.tsx:230`.
- Dia difícil com saída para o plano normal: `src/features/today/TodayNotices.tsx:67` a `:83`.
- Folha de pular com motivo, regra da falta isolada e atalho da versão mínima: `src/features/today/SkipSheet.tsx:33`, `:69` e `:81`.
- Aviso de resgate: `TodayNotices.tsx:41`. Sequência por âncora: `ChainCard` em `src/features/today/TodayQuestList.tsx:128`. Fase de fundação: `TodayNotices.tsx:84`.
