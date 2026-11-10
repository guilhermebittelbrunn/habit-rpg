---
id: settings-polish
title: Ajustes com confirmação e status do Apple Health
status: approved
roadmap: F7
value: baixo
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [backup-settings]
contends_on: [app/settings.tsx]
feature: -
updated: 2026-11-10
---

# Ajustes com confirmação e status do Apple Health

## Situação

Os Ajustes já têm idioma, horários das âncoras, permissão de lembretes, backup e refazer o questionário.
Dois detalhes faltam: "Refazer o questionário" começa na hora, sem dizer o que muda e o que fica, e não
há onde ver se o Apple Health está conectado.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Mudança de vida (refazer o questionário).
- `PRODUCT-SPEC.md` § Integração com Apple Health.
- `specs/backup-settings.md`: refazer o questionário como novo ciclo, com histórico mantido.

## O que já existe no repo

- `app/settings.tsx`: `LanguagePicker`, `ReminderPermissionCard`, `AnchorTimeList`, `BackupCard` com
  `ImportSummary` inline, `RedoQuestionnaireCard` e `EraseAllCard` (confirmação dupla).
- `src/features/backup/RedoQuestionnaireCard.tsx`: chama o recomeço direto.
- **Lacuna:** diálogo de confirmação do refazer e a linha do Apple Health.

## Proposta — corte mínimo

- [ ] "Refazer o questionário" abre um diálogo que diz o que muda (perfil e plano novos, âncoras antigas
      saem) e o que fica (histórico, XP, nível, hábitos formados). Só "Refazer" recomeça.
- [ ] Uma linha do Apple Health mostra conectado ou não conectado, conforme o provider.

### Telas

- `Settings`
- `RedoQuestionnaire`
- `ImportBackup` (referência visual do resumo que já existe inline)

### Fora do corte

- Importar backup em tela própria: o resumo inline já atende.
- Interruptor de lembretes: hoje é o pedido de permissão; desligar lembretes de vez é outra regra.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | diálogo de confirmação reaproveitável |
| `app` | linha do Apple Health, diálogo do refazer |
| `i18n` | `settings.redo.*`, `settings.health.*` |

## Riscos e trade-offs

- Até a F9 o provider é o simulado, então a linha sempre mostra "conectado (simulado)". O texto precisa
  dizer isso.

## Sinais de pronto

- Tocar em "Refazer o questionário" e depois em Cancelar não muda nada.

## Perguntas em aberto

- Nenhuma.
