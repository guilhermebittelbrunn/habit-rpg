---
id: backup-settings
title: Backup e ajustes
status: approved
roadmap: F7
value: alto
effort: M
area: [data, app, i18n]
expo_go: sim
depends_on: [foundation]
contends_on: [package.json]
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

- F0: tela de Ajustes com idioma.
- **Lacuna:** export/import e demais ajustes.

## Proposta — corte mínimo

- [ ] Exportar tudo em JSON versionado (`schemaVersion`) via folha de compartilhamento.
- [ ] Importar um JSON: valida, mostra o resumo (datas, nº de conclusões) e só então substitui.
- [ ] Lembrete de backup semanal discreto na Hoje se o último tiver mais de 7 dias.
- [ ] Ajustes: idioma, horários preferidos, refazer o questionário (novo ciclo, histórico mantido),
      apagar tudo (com confirmação dupla).

### Fora do corte

- Backup automático em nuvem.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `data` | serialização/validação do backup |
| `app` | `app/settings/*`, `expo-file-system`, `expo-sharing`, `expo-document-picker` |
| `i18n` | `settings.*`, `backup.*` |

## Riscos e trade-offs

- Import de versão antiga precisa de migração do JSON.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: `expo-file-system`, `expo-sharing` e `expo-document-picker` entram nas dependências.

## Sinais de pronto

- Exportar, apagar tudo e importar devolve o mesmo Dia N, XP e streaks.
- JSON inválido é recusado sem tocar no banco.

## Perguntas em aberto

- Nenhuma.
