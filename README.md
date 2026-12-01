# habit-rpg

<p align="center">
  <img src="docs/media/habit-rpg.gif" alt="O habit-rpg em uso: boas-vindas, uma pergunta do questionário, a tela Hoje com uma quest marcada e o XP subindo, e o Perfil com o personagem no nível 1" width="420">
</p>

Um app de hábitos para iPhone em forma de RPG. Você responde um questionário, o app monta um programa de 66 dias com
quests diárias e sobe a dificuldade semana a semana. Cada quest feita dá XP, o personagem sobe de nível e a arte do
mundo muda conforme você avança pelas três fases (Fundação, Construção e Consolidação).

É um app pessoal, para uma pessoa só. Tudo roda no aparelho: não tem servidor, conta nem login.

## O que o app faz

- **Questionário inicial.** De 16 a 24 perguntas sobre rotina, sono, exercício, vícios e disponibilidade. As
  respostas viram um perfil com 7 pilares (corpo, mente, sono, alimentação, garra, relações e propósito), um foco e
  um tipo de reset.
- **Plano se–então.** O perfil escolhe as quests do catálogo e prende cada uma a um momento que já acontece no seu
  dia ("Depois de acordar, eu vou beber água"). Você pode trocar ou remover qualquer quest antes de começar.
- **Contrato.** Você assina, segurando o botão, o compromisso de cumprir 70% do plano até o Dia 66 e escolhe uma meta
  de dias seguidos.
- **Hoje.** A tela do dia mostra o número do dia sobre a arte da fase, a barra do dia e as quests. Marcar uma quest
  dá XP na hora; quests de quantidade (água) andam em passos; dá para pular com motivo ou cair para a versão mínima
  num dia difícil.
- **Revisão semanal.** No fim de cada semana o app mostra o capítulo da história, a taxa de cada quest e decide se
  ela avança, mantém ou recua. Quest abaixo do esperado por duas semanas pede uma decisão sua.
- **Insight e Perfil.** Jornada pelas fases, atributos em radar, constância dos últimos 14 dias, nível, pilares,
  hábitos formados e a Brasa, a raposa que cresce junto com o programa.
- **Celebrações.** Dia completo, subida de nível, hábito formado, marcos de sequência e troca de fase têm tela
  própria.
- **Lembretes, backup e idiomas.** Lembretes locais nas primeiras semanas de cada quest, exportação e importação de
  backup, e o app inteiro em pt-BR e en.

A leitura do Apple Health (passos, treinos, sono) está planejada para a feature `native-healthkit`, que exige um
build nativo. Até lá o app roda no Expo Go e o plano sai só das respostas.

## Design

O visual segue a direção "Diário de campanha": a arte do mundo é o palco, cada tela tem um elemento que manda e o
resto recua. O contrato completo (hierarquia por tela, tipografia, cor, movimento e háptico) está em
[`docs/features/ui-campaign-journal/analyze/plan.md`](docs/features/ui-campaign-journal/analyze/plan.md).

- Tema escuro único: fundo `#0C0A08`, brasa `#FC6A00`, creme `#EEE4D1`, dourado `#D9A43F` para XP e nível.
- Unbounded no número do dia, no nível e nos títulos; Inter no resto; JetBrains Mono só em números lado a lado.
- Todo elemento tocável afunda levemente ao toque e volta com uma curva de saída forte; folhas sobem com mola e fecham
  ao arrastar para baixo. Com "reduzir movimento" ligado, só a opacidade muda.
- Vibração curta ao escolher uma opção, tocar num botão cheio e concluir uma quest; mais forte ao assinar o contrato
  e ao abrir uma celebração; de erro quando um salvamento falha. Nunca é a única resposta ao toque.

## Stack

Expo SDK 58, React Native 0.88, TypeScript estrito, expo-router, expo-sqlite, Zustand, i18next, Reanimated 4,
react-native-gesture-handler, expo-haptics, Biome e Vitest, com pnpm.

## Como rodar

Requisitos: Node 22.13 (veja `.nvmrc`) e pnpm 10.

```bash
pnpm install
pnpm start      # servidor do Expo; abra no Expo Go do iPhone
pnpm web        # o app no navegador, na porta 8081
```

Comandos de qualidade:

```bash
pnpm check      # Biome (lint e formatação)
pnpm typecheck  # tsc --noEmit
pnpm test       # Vitest: motor, dados e paridade de idiomas
pnpm gates      # os três de uma vez
```

## Estrutura

| Caminho | O que tem |
|---------|-----------|
| `app/` | Rotas do expo-router: onboarding, abas (Hoje, Insight, Perfil), quest, revisão, jornada, ajustes |
| `src/engine/` | Motor de regras em TypeScript puro: perfil, catálogo, plano, progressão, XP e atributos |
| `src/data/` | SQLite: schema, migrations e repositórios |
| `src/health/` | Porta única para dados de saúde |
| `src/ui/` | Tokens, movimento, háptico e componentes |
| `src/features/` | Hooks e componentes de cada tela |
| `src/i18n/` | Textos em pt-BR e en |
| `assets/illustrations/` | Cenas de quest, fases, capítulos, personagem e companheiro |
| `specs/` | O que ainda falta construir |
| `docs/` | Produto, base de conhecimento, arquitetura, telas e o histórico de cada feature |

O motor não conhece React, banco nem relógio: recebe tudo por parâmetro, o que deixa as regras testáveis em
milissegundos. Mais detalhes em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Documentação

- [`docs/PRODUCT-SPEC.md`](docs/PRODUCT-SPEC.md): o que o app faz e as regras do motor.
- [`docs/KNOWLEDGE-BASE.md`](docs/KNOWLEDGE-BASE.md): a teoria por trás das regras.
- [`docs/SCREENS.md`](docs/SCREENS.md): inventário de telas e fluxos.
- [`AGENTS.md`](AGENTS.md) e [`CLAUDE.md`](CLAUDE.md): convenções de código e o guia para agentes de IA.
- [`docs/TASK-PIPELINE.md`](docs/TASK-PIPELINE.md): o fluxo `/spec → /analyze → /develop → /review → /test` usado
  para construir cada feature.
