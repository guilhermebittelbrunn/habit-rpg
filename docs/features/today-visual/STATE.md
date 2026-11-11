---
slug: today-visual
title: Hoje no visual do protótipo
spec: today-visual
branch: feat/v1-screens-visual
epic: -
updated: 2026-11-11 10:29
---

# Pipeline: Hoje no visual do protótipo

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 01:07 | analyze/plan.md | Cabeçalho com selos (streak, nível, XP total, energia), "Dia N / 66" grande e barra do dia; pop e "+XP" real com `Animated` e "reduzir movimento"; `Sheet` reaproveitável sobre `Modal` para o check-in (aberto sozinho uma vez por dia, dia guardado em `settings`) e o Pular (toque longo, responde a Q96); avisos de resgate (`DayBoard.rescue` com a regra do lembrete), dia difícil e fundação em `Notice`; `ChainCard` por âncora dentro de cada aba; backup em linha tracejada. Regras R209 e R210, decisões D267 a D302, perguntas Q99 a Q104, pendência P15. Sem migration e sem dependência nova |
| develop | done    | 2026-11-11 01:35 | develop/handoff.md | R209 e R210 no motor com 14 testes; chave `checkin_prompted_on` sem migration; `Sheet`, `OptionRow`, `Pill`, `Notice`, `ChainCard`, `QuestControls`, `XpRise` e `motion.ts` em `src/ui`; Hoje recomposta com selos, dia grande, barra, avisos, folhas de check-in e pular e "+XP" real; três correções do plano (plural zero, ouvinte único de reduzir movimento, teste de plural) e `pnpm gates` limpo (1023 testes) |
| review  | done    | 2026-11-11 10:29 | review/review.md | Nenhum 🔴. Corrigidos: aviso de resgate que continuava tocável durante o "+XP", `accessibilityLabel` no link do backup, reexportação sobrando no `QuestCard`, P15 no `docs/PENDING.md` e o passo 4 da P14. Achado E1 do `/test` (folha sem animar a entrada no navegador e véu invisível aceitando toque) corrigido na `Sheet`. Oito espaçamentos fora da grade de 4 ficaram como decisão em aberto. `pnpm check` e `pnpm typecheck` limpos. Plano de 19 commits para o working tree inteiro (auditoria, `quest-card-scenes` e `today-visual`), aguardando aprovação; branch proposta `feat/today-visual`, sem renomear |
| test    | done    | 2026-11-11 02:45 | test/report.md  | Rodada 2 (reteste do E1): 24 ✅, 0 ❌, 7 🔒. A `Sheet` corrigida sobe quadro a quadro (10 ou 11 amostras intermediárias, final em 361 a 391 ms, 4 aberturas pelo selo e 2 da folha de pular) e ignora toques até terminar: toque no véu 10 e 50 ms depois da abertura automática não fecha nem grava `checkin_prompted_on`; o mesmo toque aos 900 ms fecha. Véu, Esc e "Pular" continuam fechando depois da subida; com reduzir movimento a folha surge pronta e aceita toque na hora. `pnpm test` com 1025 passando. Rodada 1: Hoje percorrida em 390 e 375, pt-BR e en, Dias 1 a 23; teste novo de plural (2) e 4 mutações no motor. 🔒: driver nativo, `Modal` no iOS, reduzir movimento do iOS, VoiceOver, selos com a fonte do iPhone, entrada da folha no iPhone e card liso (não re-medido) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário, sobre o working tree da `quest-card-scenes`
  (sem commit). A branch fica a cargo do `revisor-codigo`; a atual (`guilhermebittelbrunn/cycle-app-delivery`) não é
  protegida.
- No `/review`, a branch atual continua com nome inválido. O Conductor não deixa renomear sem pedido do usuário, então a proposta `feat/today-visual` fica para ele decidir antes do primeiro commit.
