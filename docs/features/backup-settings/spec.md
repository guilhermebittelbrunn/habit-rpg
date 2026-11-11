---
id: backup-settings
title: Backup e ajustes
status: done
roadmap: F7
value: alto
effort: M
area: [data, app, i18n]
expo_go: sim
depends_on: [onboarding-questionnaire, today-screen]
contends_on: [package.json, app/settings.tsx, app/(tabs)/today.tsx]
feature: backup-settings
updated: 2026-11-11
---

# Backup e ajustes

## Situação

Sem iCloud, se o app for apagado (ou a assinatura gratuita expirar e algo der errado na reinstalação), o
histórico some. Um backup manual em JSON no app Arquivos resolve. Os ajustes também moram aqui.

## Origem

- `PRODUCT-SPEC.md` § Stack técnica — limites da conta gratuita, backup em JSON.
- `PRODUCT-SPEC.md` § Progressão semanal — mudança de vida sugere refazer o questionário.

## O que já existe no repo

- F0: tela de Ajustes em `app/settings.tsx` com o seletor de idioma (`app/settings.tsx:18`), gravado em
  `settings` por `src/features/settings/useLanguagePreference.ts:32`. O idioma está entregue.
- F0: `getSchemaVersion` em `src/data/db.ts:6` já informa a versão do schema que o backup precisa gravar.
- **Lacuna:** export/import e os demais ajustes.

## Proposta — corte mínimo

- [x] Exportar tudo em JSON versionado (`schemaVersion`) via folha de compartilhamento.
- [x] Importar um JSON: valida, mostra o resumo (datas, nº de conclusões) e só então substitui.
- [x] Lembrete de backup semanal discreto na Hoje se o último tiver mais de 7 dias.
- [x] Ajustes: refazer o questionário (novo ciclo, histórico mantido) e apagar tudo (com confirmação
      dupla).

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`, PR #2): os quatro itens estão no código.
Evidência: exportação com `schemaVersion` em `src/data/repositories/BackupRepository.ts:63` e folha de
compartilhamento em `src/features/backup/files/ExpoBackupFiles.ts:12`; importação com validação e resumo em
`src/data/backup/validate.ts:171`, `summary.ts:21` e `src/features/backup/useImportBackup.ts:49`; lembrete de 7
dias em `src/engine/backup/reminder.ts:7`, mostrado em `app/(tabs)/today.tsx:154`; refazer em
`src/features/backup/useRedoQuestionnaire.ts:19`; apagar com dois passos em `src/features/backup/useEraseAll.ts:9`.
Testes em `src/data/__tests__/BackupRepository.test.ts`, `backupFormat.test.ts` e
`src/engine/__tests__/backupReminder.test.ts`.

Diferenças em relação à spec: "Apagar tudo" mantém o idioma; o backup leva só os ajustes `language` e
`anchorTimes`; o lembrete aparece também para quem nunca fez backup, 7 dias depois do primeiro Dia 1; arquivo
com versão de schema abaixo de 6 é recusado. Os textos ficam em `settings.backup.*`, `settings.redo.*` e
`settings.erase.*`.

### Fora do corte

- Backup automático em nuvem.
- Idioma: entregue na F0.
- Horários preferidos: é o "ajuste global de horários" da `reminders` (F6), que vem antes. Retirado daqui
  na auditoria de 2026-11-09 para não construir o mesmo ajuste duas vezes.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `data` | serialização/validação do backup |
| `app` | `app/settings.tsx` e `src/features/settings/`, `expo-file-system`, `expo-sharing`, `expo-document-picker` |
| `i18n` | `settings.*`, `backup.*` |

## Riscos e trade-offs

- Import de versão antiga precisa de migração do JSON.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: `expo-file-system`, `expo-sharing` e `expo-document-picker` entram nas dependências.
- `depends_on` corrigido na auditoria de 2026-11-09. Com só `foundation`, a spec parecia pronta para começar,
  mas o corte precisa de três coisas que ainda não existem: as tabelas do motor para o backup ter conteúdo
  (F1), o questionário para "refazer" (F2) e a Hoje para o lembrete de backup (F3). Começar antes obrigaria a
  refazer o formato do JSON a cada feature.
- `app/settings.tsx` e `app/(tabs)/today.tsx` entraram no `contends_on` na mesma auditoria.

## Sinais de pronto

- Exportar, apagar tudo e importar devolve o mesmo Dia N, XP e streaks.
- JSON inválido é recusado sem tocar no banco.

## Perguntas em aberto

- Nenhuma.
