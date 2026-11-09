---
id: backup-settings
title: Backup e ajustes
status: approved
roadmap: F7
value: alto
effort: M
area: [data, app, i18n]
expo_go: sim
depends_on: [onboarding-questionnaire, today-screen]
contends_on: [package.json, app/settings.tsx, app/(tabs)/today.tsx]
feature: -
updated: 2026-11-09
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

- [ ] Exportar tudo em JSON versionado (`schemaVersion`) via folha de compartilhamento.
- [ ] Importar um JSON: valida, mostra o resumo (datas, nº de conclusões) e só então substitui.
- [ ] Lembrete de backup semanal discreto na Hoje se o último tiver mais de 7 dias.
- [ ] Ajustes: refazer o questionário (novo ciclo, histórico mantido) e apagar tudo (com confirmação
      dupla).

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
