---
slug: illustrations
title: Ilustrações
spec: illustrations
branch: feat/illustrations (proposta; atual guilhermebittelbrunn/cycle-3-tarefas, fora do padrão)
epic: -
updated: 2026-11-10 10:08
---

# Pipeline: Ilustrações

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-10 09:20 | analyze/plan.md | F8 em modo degradado (D224): sem imagem raster nesta rodada. Entram `SceneBanner`/`SceneBackdrop`/`IllustratedScreen` (imagem do RN + gradiente e vinheta no `react-native-svg`, fallback igual ao app de hoje), registro `QUEST_SCENES` (32) e `ONBOARDING_SCENES` (4) por `import` estático em `src/features/illustrations/scenes.ts`, 7 ícones dos pilares no resultado e no Insight, `assets/README.md` com guia, tamanhos, nomes e prompts, e testes do registro (cobertura, fallback, nome, peso); sem migration, sem dependência, sem chave de i18n; decisões D224 a D243; 8 perguntas provisórias (Q86 a Q93); P13 para gerar as imagens |
| develop | done    | 2026-11-10 09:39 | develop/handoff.md | Componentes de cena, registro de 32 + 4 entradas em `null`, 7 ícones dos pilares no resultado e no Insight, README com prompts e 7 testes do registro (981 verdes). Duas correções ao plano: a receita do T8 com PNG inválido derruba o bundle (troca por `uri` inexistente) e o teste `questScene("water")` não pode exigir `null`. Sem imagem, a Hoje e o onboarding ficam com o JSX de antes |
| review  | in-progress | 2026-11-10 10:05 | review/review.md | Sem 🔴. Sem imagem, Hoje e onboarding com o JSX de antes (conferido por leitura). Duas 🟡: corte parcial da spec e possível piscada do fundo do questionário com imagem ligada (V3). Correções só no `assets/README.md`; P13 gravada no `docs/PENDING.md`. `pnpm check` e `pnpm typecheck` limpos. Plano de commits 92 a 102 e 10 commits anteriores passando a `stage.sh` |
| test    | done    | 2026-11-10 10:08 | test/report.md, test/criterios-aceite.md | 22 ✅, 0 ❌, 9 🔒 (iPhone, P13). Suíte 981 verde, `typecheck` e `check` limpos, nenhum teste criado. Com o registro vazio, Hoje, onboarding e Insight iguais aos da F2, F3 e F5, mais os ícones. Com imagem branca de teste: faixa 2,500 a 390 e 375, nome com 9,10:1, cinza da tela com 4,81:1, fundo parado ao rolar, rodapé opaco, falha de carga volta ao card liso, botões com 44. O fundo do questionário remonta a cada pergunta (até 1 quadro sem imagem no web; I8 no iPhone). Sem defeito; `review` segue `in-progress` (gate do `/review`) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. O orquestrador decidiu que a rodada não gera
  arte raster: não há gerador de imagem autorizado e nenhum serviço externo é usado sem o usuário pedir. O avatar, as
  32 cenas e as 4 telas ficam na P13, com o passo a passo na §10.10 do plano.
- A spec continua aberta depois da entrega (Q93): o `/spec --sync` marca componente, ícones e README e mantém os itens
  de imagem desmarcados.
- A spec e o `PRODUCT-SPEC.md` dizem que os cards já usam "gradiente e ícone"; o código da F3 tem um `Card` liso
  (`QuestCard.tsx:34-64`). O fallback desta feature é o card liso de hoje (Q86).
- Base: o épico `rules-engine` e as features F2 a F7 estão no working tree sem commit. A §10.8 do plano lista os
  arquivos deles que a F8 altera de novo (`src/ui/tokens.ts`, `Screen.tsx`, `index.ts`, `QuestCard.tsx`,
  `app/(tabs)/today.tsx`, as rotas do onboarding, `RateList.tsx`, `AGENTS.md`, `docs/PENDING.md`). O único arquivo
  commitado que muda é o `.gitignore`.
- Medido na análise: o Vitest 5.1.0 do repo importa `.webp` por `import` ESM e devolve um valor verdadeiro (teste num
  diretório temporário, apagado em seguida). Por isso o registro usa `import`, não `require` (D228).
