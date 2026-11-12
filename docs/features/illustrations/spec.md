---
id: illustrations
title: Ilustrações
status: done
roadmap: F8
value: médio
effort: M
area: [assets, ui]
expo_go: sim
depends_on: [today-screen]
contends_on: [src/ui/index.ts]
feature: illustrations
updated: 2026-11-11
---

# Ilustrações

## Situação

O visual do app de referência depende muito das cenas ilustradas. Até aqui os cards usam gradiente e
ícone. Esta feature traz arte própria no mesmo clima, sem copiar nada.

## Origem

- `PRODUCT-SPEC.md` § Ilustrações — guia de estilo, regras, formatos, lista da v1.

## O que já existe no repo

- F3: cards da Hoje. F2: telas do onboarding.
- **Lacuna:** as imagens e o componente que as aplica.

A seção acima descreve o repositório antes da F8. O estado atual está na nota da auditoria, abaixo do corte.

## Proposta — corte mínimo

- [x] Folha de referência do avatar (1:1). *(gerada, mas fora do app: ver a nota)*
- [x] 32 cenas de quest (2,5:1) e 4 telas de onboarding (9:16), em WebP otimizado.
- [x] Ícones vetoriais dos 7 pilares.
- [x] Componente que aplica imagem + gradiente/vinheta mantendo a leitura do texto.
- [x] Registro dos prompts usados em `assets/README.md`, sem citar obras, personagens, estúdios ou
      artistas.

Nota da auditoria de 2026-11-11 (`origin/main` em `9795a2a`, PR #2): o encaixe está no código e as imagens
não estão. Por isso a spec continua aberta.

- Ícones dos pilares: `src/ui/icons/PillarIcons.tsx:46`, desenhados em `app/(onboarding)/result.tsx:71`.
- Componente: `SceneBanner` e `SceneBackdrop` em `src/ui/components/Scene.tsx:71` e `:107`, usados por
  `QuestCard` (`src/ui/components/QuestCard.tsx:39`) e pelas telas do onboarding. Teste do registro em
  `src/features/illustrations/__tests__/scenes.test.ts`.
- Prompts: `assets/README.md`, seção Prompts.
- Cenas: as 36 entradas de `src/features/illustrations/scenes.ts:13` estão em `null`, e
  `assets/illustrations/{quests,onboarding,reference}` só têm `.gitkeep`. Sem cena, o card fica liso.
- As imagens existem fora do app, em `docs/design/scenes/`: as 32 cenas de quest em 3:2, as 4 telas do
  onboarding em 9:16, a folha do personagem (1024 × 1024) e a cena `celebration`. Foram geradas fora do ciclo
  (`docs/PENDING.md`, item "Gerar as ilustrações", fechado em 2026-11-10).

O que falta desta spec (cenas e telas no app) passou para a `quest-card-scenes`, aprovada em 2026-11-10, que
também troca o formato do card de 2,5:1 para 3:2. As duas fecham juntas, quando a `quest-card-scenes` for
entregue. A folha do personagem entra no app pela `onboarding-polish` e pela `insight-profile-polish`.

### Fora do corte

- Animações.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `assets` | imagens e ícones |
| `ui` | `QuestCard` com imagem, `IllustratedScreen` |

## Riscos e trade-offs

- Consistência do personagem entre 37 imagens. Mitigação: folha de referência primeiro.
- Peso do bundle: limite por imagem a definir no plano.
- `contends_on` revisto em 2026-11-09 a partir do plano da F0, que cria esses arquivos compartilhados: `IllustratedScreen` entra no barril da UI.

## Sinais de pronto

- Todos os cards da Hoje têm cena; texto legível no iPhone SE.

## Perguntas em aberto

- Qual ferramenta de geração? Respondida: as imagens foram geradas fora do ciclo e estão em
  `docs/design/scenes/` (prompts em `docs/design/art-prompts.md`).

## Entrega

Auditoria de 2026-11-11 (`/spec --sync`), contra `origin/main` em `f1582d0` (PR #3). Todos os itens do corte conferidos no código.

- Folha do personagem no app: `assets/illustrations/extras/character_sheet.webp`, usada por `characterPortrait` e `characterAvatar` em `src/features/illustrations/scenes.ts`.
- 32 cenas de quest e 4 telas do onboarding em WebP: `assets/illustrations/quests/` (32 arquivos) e `assets/illustrations/onboarding/` (4), ligadas em `scenes.ts:65`. O formato das cenas passou de 2,5:1 para 3:2 pela `quest-card-scenes`, e o PRODUCT-SPEC já diz 3:2 (`docs/PRODUCT-SPEC.md:408`).
- Ícones, componente e prompts: como na nota de 2026-11-11 acima.

O `STATE.md` da feature ainda traz `review` em `in-progress`, embora o código esteja em `main` desde a PR #2 e as cenas desde a PR #3. A spec fecha pelo código; o `STATE.md` fica para quem rodar o `/review` ou o `/observe` dela.
