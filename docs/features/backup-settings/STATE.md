---
slug: backup-settings
title: Backup e ajustes
spec: backup-settings
branch: -
epic: -
updated: 2026-11-10 09:10
---

# Pipeline: Backup e ajustes

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 06:00 | analyze/plan.md | F7: export em JSON versionado (`schemaVersion` 6, 11 tabelas, sem rascunho) pela folha de compartilhamento; import com validação pura em `src/data/backup/` (recusa o que não reconhece: `BACKUP_NOT_JSON`, `BACKUP_INVALID`, `BACKUP_FROM_NEWER_APP`), resumo e substituição numa transação; porta `BackupFiles` (Expo no iOS, memória no web); lembrete de backup na Hoje (R190 a R192, 7 dias); refazer o questionário como ciclo novo pelo rascunho da F2, também depois do Dia 66; apagar tudo com confirmação dupla; sem migration; três dependências via `npx expo install`; decisões D197 a D223; 8 perguntas provisórias (Q78 a Q85) |
| develop | done    | 2026-11-10 06:40 | develop/handoff.md | Motor (`backupReminder`), formato e validação em `src/data/backup/`, `BackupRepository` (export, substituir e apagar em transação), porta `BackupFiles` (Expo e memória), cards de backup, refazer e apagar nos Ajustes, lembrete e ciclo novo na Hoje; três dependências instaladas; 12 desvios no handoff, um deles corrige o plural de pt-BR do plano; `pnpm gates` com 962 testes |
| review  | in-progress | 2026-11-10 07:20 | review/review.md | Sem 🔴. Dois 🟡 corrigidos: o toque duplo no passo 1 de "Apagar tudo" podia cair em "Apagar definitivamente" (o passo 2 agora repete o primeiro aviso) e o import aceitava item de semana e `anchor_times` com forma errada (validação estrita). Desvio 6 aceito e registrado no `AGENTS.md`; P10 a P12 no `PENDING.md`; `pnpm check` e `pnpm typecheck` passam; plano de commits 77 a 91, com correções nos commits 24, 28, 29, 47, 54 e 67 a 75; branch proposta `feat/backup-settings` |
| test    | done    | 2026-11-10 09:10 | test/report.md  | 29 ✅, 0 ❌, 8 🔒 (iPhone, P10 a P12); nenhum defeito. Confirmados a posição dos botões na confirmação dupla (en e pt-BR, 390 e 375), a validação estrita (o `{"lunch":"12:00"}` da lista é válido), a ida e volta com a semana 2, a trava entre cards e a navegação depois de importar, apagar e ciclo novo; 12 testes novos (11 no commit 78, 1 no 80); `pnpm test` com 974, `typecheck` e `check` limpos; `review` segue `in-progress` (gate do `/review`) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. As decisões estão em D197 a D223; as que
  dependem do usuário, em Q78 a Q85, todas com uma opção adotada provisoriamente.
- Base: o épico `rules-engine` e as features F2 a F6 estão no working tree sem commit. A §10.8 do plano lista os
  arquivos deles que a F7 altera de novo e os arquivos commitados que mudam (`src/data/errors.ts`,
  `src/ui/components/Button.tsx`, `src/features/app/useAppBootstrap.ts`).
- A seção "O que já existe" da spec ficou para trás (os Ajustes já têm lembretes e horários desde a F6). O
  `/spec --sync` corrige.
- Dependências novas: `expo-file-system ~58.0.13`, `expo-sharing ~58.0.22` e `expo-document-picker ~58.0.4`, todas no
  Expo Go segundo as páginas do SDK 58. Nenhuma funciona no web para arquivo local; o `pnpm web` usa a porta em
  memória, com o cenário em `EXPO_PUBLIC_MOCK_BACKUP_SCENARIO` (`ok`, `shareError`, `pickError`).
- A F7 resolve as pontas deixadas para ela: o import grava a `questionnaire_version` de cada linha e valida o JSON
  das colunas antes de gravar (D222); a Q44 fica respondida em parte pelo botão de ciclo novo depois do Dia 66 (D213),
  com a continuação automática na Q80.
- Pendências manuais na §10.10: P10 (exportar no iPhone e ver o arquivo no Arquivos), P11 (apagar e importar no
  iPhone) e P12 (levar os dados do Expo Go para o build da F9 pelo backup). Sem migration, sem permissão nova do iOS,
  sem reinstalar o Expo Go.
