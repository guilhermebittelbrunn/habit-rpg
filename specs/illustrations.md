---
id: illustrations
title: Ilustrações
status: approved
roadmap: F8
value: médio
effort: M
area: [assets, ui]
expo_go: sim
depends_on: [today-screen]
contends_on: [src/ui/index.ts]
feature: -
updated: 2026-11-09
---

# Ilustrações

## Situação

O visual do app de referência depende muito das cenas ilustradas. Até aqui os cards usam gradiente e
ícone. Esta feature traz arte própria no mesmo clima, sem copiar nada.

## Origem

- `PRODUCT-SPEC.md` § Ilustrações — guia de estilo, regras, formatos, lista da v1.

## O que já existe no repo

- F3: cards com gradiente. F2: telas do onboarding.
- **Lacuna:** as imagens e o componente que as aplica.

## Proposta — corte mínimo

- [ ] Folha de referência do avatar (1:1).
- [ ] 32 cenas de quest (2,5:1) e 4 telas de onboarding (9:16), em WebP otimizado.
- [ ] Ícones vetoriais dos 7 pilares.
- [ ] Componente que aplica imagem + gradiente/vinheta mantendo a leitura do texto.
- [ ] Registro dos prompts usados em `assets/README.md`, sem citar obras, personagens, estúdios ou
      artistas.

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

- Qual ferramenta de geração? — **recomendação:** decidir no `/analyze`, conforme o que você tiver acesso.
