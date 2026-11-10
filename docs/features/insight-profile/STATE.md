---
slug: insight-profile
title: Insight e Perfil
spec: insight-profile
branch: feat/insight-profile (proposta; checkout atual guilhermebittelbrunn/cycle-3-tarefas)
epic: -
updated: 2026-11-10 04:46
---

# Pipeline: Insight e Perfil

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 03:56 | analyze/plan.md | F5: Insight com radar dos 7 pilares do Dia 1, radar dos 5 atributos (Dia 1, hoje, projeção tracejada), taxa por semana e por pilar e calendário por quest; Perfil com nível, XP total, sequência, tipo, foco, hábitos formados e Ajustes; motor novo em `src/engine/insight/` (R173 a R179), `RadarChart` com camadas e `CalendarGrid` no `src/ui`, `_zero` no plural da sequência; sem migration e sem dependência nova; decisões D147 a D174; 4 perguntas provisórias (Q67 a Q70) |
| develop | done    | 2026-11-10 04:18 | develop/handoff.md | Motor `src/engine/insight/` (R173 a R179, 31 testes), `RadarChart` com `layers`, `CalendarGrid`, Insight e Perfil com estados de vazio, erro e Dia 67, `_zero` da sequência; sem migration; `pnpm gates` com 832 testes; desvios de detalhe (anéis do radar com chave pela posição, visual de "sem a quest" e "futuro") |
| review  | in-progress | 2026-11-10 04:45 | review/review.md | Sem 🔴; três 🟡 corrigidos: calendários calculados no carregamento em vez do render, `aria-hidden` nas linhas de taxa e, pela decisão D1 do orquestrador, dias futuros de quest graduada, pausada ou removida como "Sem a quest" (`calendar.ts`, 3 testes); teste novo do plural com 0 (`plurals.test.ts`); `pnpm check`, `pnpm typecheck` e os 2 arquivos de teste (36) passando; plano de commits 58 a 66, com correções nos commits 27, 38, 44, 46, 55 e 56 |
| test    | done    | 2026-11-10 04:46 | test/report.md, test/criterios-aceite.md | 25 ✅, nenhum ❌, 7 🔒 (6 do iPhone na P8 e o T10 opcional); nenhum defeito; os 8 itens do "Verificar no `/test`" confirmados (troca de chip sem leitura no banco, D1 no calendário da graduada, erro nas duas abas, `aria-hidden` nas taxas, "0 dias" e "1 seguida", escala do radar, resultado da F2 igual); 4 testes novos em `insight.test.ts` (commit 58); `pnpm test` 841, `typecheck` e `check` limpos; porta 8081 devolvida |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões estão em D147 a D174; as que
  dependem do usuário, em Q67 a Q70.
- Base: o épico `rules-engine`, a F2, a F3 e a F4 estão no working tree sem commit. A §10.8 do plano lista os
  arquivos deles que a F5 altera de novo; os únicos arquivos commitados que mudam são `app/(tabs)/insight.tsx` e
  `app/(tabs)/profile.tsx`.
- A spec diz que a projeção do Dia 66 "ainda não existe"; o código manda (D148). O `/spec --sync` corrige.
- O "radar de 7 eixos com a projeção" da spec virou dois radares, porque a projeção só existe para os 5
  atributos (D149, Q67).
- Herdado e resolvido aqui: "0 dia" e "0 seguida" em pt-BR, observados no `/test` da F4 e vindos da F3 (D171).
- Fica de fora: marcação diária das graduadas (Q70), estado "pulada" no calendário (Q69), notas e energia por
  semana, contrato de streak (Q38, Q56), temporadas, conquistas e números de benefício sem fonte.
- Pendências manuais na §10.10 do plano: P8 nova (abrir Insight e Perfil no Expo Go), P1 continua e o "quando"
  das skills de design passa para antes da F7. Sem migration, sem backup, sem reinstalar.
- `/test` feito com o `review` ainda `in-progress` (commits 58 a 66 não feitos). O gate do `/review` continua com o
  orquestrador; este teste não marcou o `review` como `done`.
