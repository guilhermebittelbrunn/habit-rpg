# Arquitetura

O habit-rpg é um app Expo de uma pessoa só, inteiramente local. Este documento explica as camadas, por que
elas existem e como os dados fluem entre elas. Convenções de código ficam no [`AGENTS.md`](../AGENTS.md);
o que o app faz, no [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md).

## Visão geral

```
┌──────────────────────────── iPhone ────────────────────────────┐
│  app/ (expo-router)                                            │
│    └─ src/features/*  (hooks por caso de uso)                  │
│          ├─ src/engine   motor de regras, TypeScript puro      │
│          ├─ src/data     SQLite (expo-sqlite) + migrations     │
│          ├─ src/health   HealthProvider (mock → HealthKit)     │
│          ├─ src/ui       tokens + componentes                  │
│          └─ src/i18n     pt-BR / en                            │
│  Notificações locais (expo-notifications)                      │
└────────────────────────────────────────────────────────────────┘
          ▲ leitura (passos, distância, treinos, sono)
          │ escrita (minutos de mindfulness)
     Apple Health
```

## Por que o motor é puro

Quase todo o valor do app está nas regras: como as respostas viram pilares, como os pilares escolhem
quests, como a meta sobe semana a semana. Regras assim só ficam confiáveis com teste, e só são baratas de
testar se forem funções puras. Por isso `src/engine` não conhece React, banco nem relógio: tudo chega por
parâmetro. A consequência prática é que o motor inteiro roda no Vitest em milissegundos, inclusive os dois
casos de referência gravados do Life Reset.

## Fluxo principal

1. **Questionário** (`app/(onboarding)`) coleta as respostas. As perguntas e as condições de exibição
   vivem em `src/engine/questionnaire`; a tela só desenha.
2. **Apple Health** (`HealthProvider.getBaseline(30)`) devolve a média de passos, treinos e sono.
3. **Perfil** (`src/engine/profile`) calcula os 7 pilares, o foco e o tipo de reset.
4. **Planner** (`src/engine/planner`) monta a semana 1: base universal, sono, foco, áreas, vícios, corte
   por limite e âncoras.
5. **Persistência**: perfil, plano e programa são gravados por repositório (`src/data`).
6. **Hoje** (`app/(tabs)/today`) mostra as quests do dia agrupadas por âncora. Concluir grava a conclusão e o
   XP dela e recalcula o bônus do dia (e dos dias seguintes, quando a edição é de ontem) numa transação.
   Pular grava o motivo opcional; o check-in de energia baixa liga o dia difícil. Só hoje e ontem aceitam
   mudança.
7. **Revisão semanal** (`app/review`) abre antes da Hoje no dia seguinte ao fim da semana. O motor
   (`src/engine/progression`) revisa só a última semana terminada; as anteriores que ficaram sem revisão
   continuam com o plano que valeu nelas. A tela lê a taxa de conclusão, pede as notas opcionais de
   automaticidade e gosto, mostra o resultado de cada quest (avança, mantém, recua, gradua, pergunta) e a
   sugestão, e grava a revisão, as escolhas, a semana seguinte e o XP numa transação.
8. **Insight e Perfil** (`app/(tabs)/insight`, `profile`) só leem. O motor (`src/engine/insight`) agrega a taxa
   de conclusão por semana e por pilar, o calendário de cada quest, os atributos (Dia 1, hoje e projeção do
   Dia 66) e os hábitos formados a partir das conclusões e do plano gravados.
9. **Lembretes** (`expo-notifications`, só notificação local). O motor (`src/engine/reminders`) calcula a
   lista: um lembrete por quest nos dias dela durante as 3 primeiras semanas da quest, no horário da âncora, e
   um aviso de resgate na ocorrência seguinte a 2 faltas seguidas, projetado para os dias em que o app fica
   fechado. A lista nunca passa de 64 itens: quando sobra, ficam primeiro os resgates e depois os lembretes mais
   próximos. A sincronização cancela tudo e reagenda ao abrir o app, ao voltar do segundo plano e depois de toda
   gravação que muda o plano, as conclusões, os pulos, os horários das âncoras ou o idioma. Um erro ao agendar
   nunca desfaz a gravação que o disparou.
10. **Backup e ajustes** (`app/settings`, `src/features/backup`). Exportar grava as 11 tabelas num JSON
    versionado (`schemaVersion`, sem o rascunho do questionário, com só o idioma e os horários dos ajustes) e
    abre a folha de compartilhamento do iOS. Importar valida o arquivo inteiro antes de gravar
    (`src/data/backup`), mostra um resumo e só então substitui tudo numa transação. "Apagar tudo" pede duas
    confirmações e mantém só o idioma. Refazer o questionário grava um rascunho com o programa existente; ao
    confirmar, nasce um programa novo e os anteriores ficam como estavam. A Hoje lembra de exportar quando o
    último backup passa de 7 dias.

## Modelo de dados (resumo)

| Tabela | Conteúdo |
|--------|----------|
| `answers` | Respostas do questionário (JSON versionado) e um rascunho em andamento (`is_draft`) |
| `profiles` | Pilares, foco, tipo de reset, atributos do Dia 1 e o baseline de saúde usado no cálculo; uma linha por conjunto de respostas |
| `programs` | Início, Dia 66, nível de dose e contrato de streak (vazio até alguém escolher); um por questionário confirmado ou ciclo novo |
| `plan_weeks` | Uma linha por semana do programa: quests ativas, metas, dias e passo da rampa (JSON) |
| `quests_state` | Uma linha por quest do programa: âncora, faixa da meta, substituto, início, status (ativa, graduada, pausada, removida, encerrada), data do status e origem (plano, sugestão, troca) |
| `completions` | Uma linha por conclusão (data, quest, versão mínima?); origem e valor do Health entram na F9 |
| `weekly_reviews` | Feitas, agendadas, notas de automaticidade e gosto e resultado, por quest e semana |
| `checkins` | Check-in de energia, um por dia |
| `skips` | Quests puladas, uma por quest e dia, com motivo opcional; para streak e dia completo, a pulada conta como não feita |
| `xp_ledger` | Lançamentos de XP (quest, bônus de início, dia completo, semana, graduação, marco de streak); o XP de uma conclusão sai junto com ela |
| `settings` | Idioma (`language`), horários das âncoras ajustados nos Ajustes (`anchor_times`, JSON `{"wake_up":"07:15"}`; âncora ausente usa o padrão) e instante do último backup exportado ou importado neste aparelho (`last_backup_at`, fora do arquivo de backup) |

O schema exato nasce nas specs `rules-engine` e `foundation` e evolui só por migration.

## Ambientes

| Fase | Como roda | Saúde |
|------|-----------|-------|
| F0–F8 | Expo Go no iPhone (`pnpm start`) e navegador (`pnpm web`, usado pelo `/test`) | `MockHealthProvider` |
| F9 em diante | Build de desenvolvimento (Xcode 26.4+) e build Release instalado | `HealthKitProvider` |

No navegador, o app usa o próprio `expo-sqlite` (wa-sqlite em WASM, persistido no OPFS), só com a API
assíncrona. O `DbAdapter` em memória, sobre `node:sqlite`, existe apenas no Vitest.

## Instalação no iPhone

Detalhes e limites (conta gratuita = 7 dias; conta paga = 1 ano + EAS Update) na seção "Stack técnica" do
[`PRODUCT-SPEC.md`](PRODUCT-SPEC.md).
