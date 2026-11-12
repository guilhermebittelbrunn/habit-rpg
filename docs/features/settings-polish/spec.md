---
id: settings-polish
title: Ajustes com confirmação e status do Apple Health
status: done
roadmap: F7
value: baixo
effort: P
area: [ui, app, i18n]
expo_go: sim
depends_on: [backup-settings]
contends_on: [app/settings.tsx, src/ui/index.ts]
feature: settings-polish
updated: 2026-11-11
---

# Ajustes com confirmação e status do Apple Health

## Situação

Os Ajustes já têm idioma, horários das âncoras, permissão de lembretes, backup e refazer o questionário.
Dois detalhes faltam: "Refazer o questionário" começa na hora, sem dizer o que muda e o que fica, e não
há onde ver se o Apple Health está conectado.

## Origem

- `PRODUCT-SPEC.md` § Progressão semanal e adaptação › Mudança de vida (refazer o questionário).
- `PRODUCT-SPEC.md` § Integração com Apple Health.
- `docs/features/backup-settings/spec.md`: refazer o questionário como novo ciclo, com histórico mantido.

## O que já existe no repo

- `app/settings.tsx`: `LanguagePicker`, `ReminderPermissionCard`, `AnchorTimeList`, `BackupCard` com
  `ImportSummary` inline, `RedoQuestionnaireCard` e `EraseAllCard` (confirmação dupla).
- `src/features/backup/RedoQuestionnaireCard.tsx` e `src/features/backup/useRedoQuestionnaire.ts:42`: abrem
  o questionário direto, sem confirmação. É um rascunho descartável: o ciclo novo só começa ao confirmar o
  plano, e o card já tem "Descartar respostas novas". O texto do card já diz que histórico, XP e nível
  continuam (`src/i18n/pt-BR.ts:375`).
- `src/health/types.ts:39`: o `HealthProvider` não tem método de status; o mock tem o cenário `denied`
  (`src/health/MockHealthProvider.ts:11`).
- **Lacuna:** diálogo de confirmação do refazer e a linha do Apple Health.

## Proposta — corte mínimo

- [x] "Refazer o questionário" abre um diálogo que diz o que muda (perfil e plano novos, âncoras antigas
      saem) e o que fica (histórico, XP, nível, hábitos formados). Só "Refazer" recomeça.
- [x] Uma linha do Apple Health mostra conectado ou não conectado, conforme o provider.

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

- O que "conectado" quer dizer não está definido. O HealthKit não informa se a leitura foi negada, e o
  `HealthProvider` não tem status. Até a F9, a linha pode dizer só de onde vêm os dados (simulados ou Apple
  Health) sem método novo na camada `health` (pergunta abaixo).
- O `docs/SCREENS.md` leva o refazer confirmado para `Welcome`, que só existe depois da `onboarding-polish`.
  Sem ela, o refazer continua abrindo a primeira pergunta.

## Sinais de pronto

- Tocar em "Refazer o questionário" e depois em Cancelar não muda nada.

## Perguntas em aberto

- O que a linha do Apple Health mostra? — **recomendação:** a fonte dos dados ("Simulado" até a F9, "Apple
  Health" depois), sem status de conexão. A `native-healthkit` decide se a linha ganha mais.

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Diálogo do refazer: `ConfirmDialog` em `src/features/backup/RedoQuestionnaireCard.tsx:53`, com o texto em `settings.redo.confirm` (`src/i18n/pt-BR.ts:586`).
- Linha do Apple Health: `src/features/settings/HealthSourceCard.tsx:15`, em `app/settings.tsx:77`.

Deriva, com a spec errada em dois pontos:

- A linha do Apple Health mostra a fonte dos dados ("Simulado" até a F9), não "conectado/não conectado". Foi a recomendação da própria spec em "Perguntas em aberto" (decisão D406 do plano da feature).
- O diálogo diz que a lista de hábitos formados recomeça, não que fica. O Perfil lê só o programa mais recente (`src/features/profile/useProfileOverview.ts:48`), então prometer que fica seria falso (D405, Q145). O PRODUCT-SPEC, § Ciclo seguinte (`docs/PRODUCT-SPEC.md:290`), diz que os hábitos formados continuam; a divergência fica registrada no `BACKLOG.md`.
