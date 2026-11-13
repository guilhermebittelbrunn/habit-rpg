---
id: screen-time-blocker
title: Bloqueio de redes sociais pelo Tempo de Uso do iOS
status: deferred
roadmap: v2
value: médio
effort: G
area: [health, app, config, i18n]
expo_go: não
depends_on: [native-healthkit]
contends_on: [app.json, package.json]
feature: -
updated: 2026-11-13
---

# Bloqueio de redes sociais pelo Tempo de Uso do iOS

> **Deferred em 2026-11-11.** Motivo: exige build nativo com extensões do iOS e a capability Family
> Controls, e por isso só faz sentido depois da `native-healthkit` (F9), que monta o build de
> desenvolvimento. Volta à fila quando a F9 estiver entregue e a conta de desenvolvedor estiver definida.

## Situação

A quest "Limite de redes sociais" pede no máximo 4 h por dia no começo, descendo 15 min por semana até 2 h,
e é marcada à mão. Nada impede de abrir o Instagram de novo, e a marcação depende de você conferir o Tempo
de Uso do iPhone. A ideia é o app bloquear as redes escolhidas quando o limite do dia acaba, liberar só por
dentro do app e, se der, concluir a quest sozinho.

## Origem

- `PRODUCT-SPEC.md` § Catálogo de quests: `redes`, Drive, 4 h → 2 h (−15 min/sem), 7×, conclusão manual.
- `PRODUCT-SPEC.md` § Montagem do plano, passo 1: `agua` e `redes` são a base universal.
- `KNOWLEDGE-BASE.md` KB-13 (largar um hábito é evitar a pista e mudar o ambiente). Bloquear o app é uma
  mudança de ambiente.
- Pedido do usuário em 2026-11-11 (ponto 7).

## O que já existe no repo

- `src/engine/catalog/quests.ts:26`: a quest `redes` (id `social_media` no código), com meta de uso que desce (`isUsageLimit` em
  `src/engine/planner/goals.ts:115` em `main`, `:119` no working tree de 2026-11-13).
- `src/health/types.ts:42`: o `HealthProvider` é a única porta para dados do aparelho; não lê Tempo de Uso.
- Nenhum módulo nativo de Tempo de Uso, nenhuma extensão de app e nenhuma capability além das do Expo.
- **Lacuna:** tudo.

## Proposta — corte mínimo

- [ ] Nos Ajustes, você escolhe os apps e sites que contam como redes sociais, pela tela de seleção do
      próprio iOS, e autoriza o app a usar o Tempo de Uso.
- [ ] Quando o uso do dia passa da meta da quest, o iOS cobre esses apps com um escudo do habit-rpg.
- [ ] Para liberar, você abre o habit-rpg e confirma lá; o botão do escudo manda uma notificação local que
      leva ao app, porque o escudo não pode abrir o app sozinho.
- [ ] Um dia que termina sem passar da meta conclui a quest sozinho, como o Apple Health faz com passos.

### Telas

- Escudo do iOS (configurado pelo app, sem artboard).
- Linha nova em `Settings` para escolher os apps e autorizar. Sem artboard.

### Fora do corte

- Bloquear outras coisas além das redes (games, por exemplo).
- Ler o tempo de uso dos dias anteriores ao onboarding para o ponto de partida.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `health` | porta nova para autorização, seleção de apps, limite do dia e "o dia passou ou não da meta"; versão simulada para o Expo Go e o navegador |
| `app` | linha nos Ajustes, rota de liberação aberta pela notificação, conclusão automática na Hoje |
| `config` | extensões do iOS (monitor de atividade, configuração e ação do escudo), App Group e a capability Family Controls |
| `i18n` | textos do escudo, da notificação de liberação e dos Ajustes |

## Riscos e trade-offs

- Não roda no Expo Go nem no navegador. Exige build de desenvolvimento, como a F9.
- A capability Family Controls provavelmente não está disponível para conta gratuita (Personal Team). Nos
  fóruns de desenvolvedor da Apple, quem tentou viu o erro "Personal development teams do not support the
  Family Controls (Development) capability"
  ([thread 852204](https://developer.apple.com/forums/thread/852204),
  [thread 803362](https://developer.apple.com/forums/thread/803362)). O PRODUCT-SPEC planeja a F9 com conta
  gratuita, então esta spec pode exigir o Apple Developer Program (US$ 99/ano). A confirmar na documentação
  "Supported capabilities (iOS)" antes de reativar.
- A API usa as extensões do próprio iOS (FamilyControls, ManagedSettings, DeviceActivity e as extensões
  ShieldConfiguration e ShieldAction). Elas rodam fora do app, com pouca memória, e falam com ele por App
  Group. Precisam de código nativo em Swift, que o resto do repo não tem.
- O botão do escudo não abre o app. O contorno é a notificação local, que depende da permissão de
  notificações que a `reminders` já pede.
- O iOS não entrega ao app os nomes dos apps escolhidos, só tokens opacos. O app não sabe dizer "você usou
  o Instagram por 3 h", só se o limite estourou.
- Conclusão automática por "não estourou" precisa de cuidado com o fuso e com o fim do dia, e o motor
  continua recebendo o instante por parâmetro.

## Sinais de pronto

- Com a meta em 4 h, ao passar de 4 h no dia, os apps escolhidos ficam cobertos pelo escudo.
- Liberar pelo app tira o escudo até o fim do dia.
- Um dia abaixo da meta aparece concluído na Hoje com o selo de conclusão automática.

## Perguntas em aberto

- Liberar conta como falha da quest no dia? — **recomendação:** sim; liberar é passar da meta.
- A conta paga entra no plano da F9 ou só para esta spec? — **recomendação:** decidir quando a F9 terminar;
  se a conta paga já for necessária para outro motivo (EAS, por exemplo), esta spec deixa de ter custo extra.
