---
id: ui-campaign-journal
title: Redesign "Diário de campanha"
status: in-progress
roadmap: v2
value: alto
effort: G
area: [ui, app, i18n, config]
expo_go: sim
depends_on: []
contends_on: [src/ui/tokens.ts, src/ui/components/Screen.tsx, src/ui/components/Sheet.tsx]
feature: ui-campaign-journal
updated: 2026-11-30
---

# Redesign "Diário de campanha"

## Situação

O app funciona, mas cada tela trata todos os blocos com o mesmo peso. Na Hoje, quatro chips, o número do dia, o
aviso da fase e as abas disputam o primeiro olhar. Insight e Perfil empilham card dentro de card, todos com borda. A
JetBrains Mono aparece em rótulos e subtítulos que são lidos como frase. O toque responde só com opacidade, sem
movimento nem vibração. As ilustrações, que são o que o app tem de mais próprio, aparecem em miniatura na maior parte
das telas.

Esta fatia redesenha todas as telas na direção "Diário de campanha", escolhida em 2026-11-30: a arte do mundo vira
o palco, cada tela tem um elemento que manda, o resto recua, e o toque passa a responder com escala, mola e háptico.

## Origem

- `docs/SCREENS.md`: inventário de telas, estados e fluxos, que não muda.
- `docs/design/README.md`: tokens, cenas e como o protótipo vira tela; esta spec troca a parte visual dele.
- Skills instaladas em `.claude/skills/`: `thinkui-anti-slop` e `anti-ui-slop` (um elemento vence, estados antes do
  caminho feliz, conteúdo real, tokens antes de valores), `emil-design-eng`, `animate-expo` e `choreograph` (o que
  anima, curva, duração, mola, háptico, reduzir movimento), `design-taste-frontend` (texto direto, um momento por
  tela, micro-interações discretas), `web-design-guidelines` (acessibilidade, foco, texto longo, `…`, números
  tabulares) e `uizze-ui` (inspecionar, melhorar hierarquia, renderizar e conferir).

## O que já existe no repo

- `src/ui/tokens.ts` e 45 componentes em `src/ui/components`, usados por todas as telas.
- Animações com o `Animated` do React Native em `Sheet`, `PopIn`, `XpRise`, `QuestControls`, `HoldButton`,
  `CelebrationGlow` e `ConfirmDialog`.
- Cenas 3:2, artes de fase, região, capítulo, classe, companheiro e celebração em `assets/illustrations/`.
- **Lacuna:** hierarquia por tela, peso da arte, resposta ao toque e uma linguagem de movimento única.

## Proposta: corte mínimo

- [ ] Tokens novos: degraus de superfície (`sunken`, `surface`, `raised`), borda forte, texto apagado, escala
      tipográfica com Unbounded só no display e no título, Inter no resto e mono só em número; raios maiores;
      curvas e durações de movimento.
- [ ] Libs de movimento e toque do Expo Go: `react-native-reanimated` 4, `react-native-worklets`,
      `react-native-gesture-handler` e `expo-haptics`. Nenhuma tela usa mais o `Animated` do React Native.
- [ ] Todo elemento pressionável afunda para 0,97 no toque e volta com curva de saída forte; com "reduzir
      movimento", só escurece.
- [ ] Háptico em quatro momentos: escolha de opção, quest concluída, assinatura do contrato e celebração. Nunca
      como única resposta.
- [ ] Folhas sobem com mola e fecham ao arrastar a alça para baixo, por distância ou por velocidade.
- [ ] Hoje: o topo vira a abertura do capítulo do dia, com a arte da fase atrás, o dia em display e a barra do dia;
      streak, nível, XP e energia viram uma linha discreta; os cards de quest ganham a cena inteira.
- [ ] Onboarding, Insight, Perfil, Jornada, Ajustes, revisão, celebrações e marcos seguem o mesmo contrato.
- [ ] Entradas escalonadas só em telas raras (onboarding, revisão, celebração). Troca de aba nunca anima.

### Telas

Todas as do `docs/SCREENS.md`. Fluxos, estados e textos continuam os mesmos; muda a apresentação.

### Fora do corte

- Regras do motor, banco, Apple Health: nada muda.
- Ilustrações novas: o redesign usa só as que já estão em `assets/illustrations/`.
- Abas nativas (`NativeTabs`) e transições de tela customizadas: ficam com o padrão da plataforma.
- Atualizar o protótipo do Claude Design: os arquivos de `docs/design/prototype/` passam a ser referência de
  conteúdo e fluxo, não de visual.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `engine` | nenhum |
| `data` | nenhum |
| `health` | nenhum |
| `ui` | tokens, `motion.ts`, `haptics.ts`, primitivos novos (`PressableScale`, `Reveal`) e todos os componentes |
| `app` | todas as telas e componentes de feature |
| `i18n` | só chaves novas que um layout pedir, em pt-BR e en |
| `config` | 4 dependências novas no `package.json`; lista de módulos do `AGENTS.md` |

## Riscos e trade-offs

- Reanimated e gesture-handler entram no Expo Go, mas a sensação de toque só se julga num build de release no
  aparelho. O web valida layout, não fluidez.
- Fonte maior no corpo (16 pt) pode quebrar linha em telas apertadas do iPhone SE; a checagem a 375 × 667 é
  obrigatória.
- Mudança grande num PR só: o plano divide o trabalho por área para os commits seguirem por camada.

## Sinais de pronto

- Em cada tela dá para dizer, sem olhar, qual elemento manda.
- Nenhum `Animated` do React Native sobrou em `src/` ou `app/`.
- Pressionar qualquer botão, opção ou card mostra a escala; marcar uma quest vibra no iPhone.
- `pnpm gates` verde e o percurso completo no `pnpm web` a 390 × 844 e 375 × 667, em pt-BR e en.

## Perguntas em aberto

- Trocar o `Tabs` do JS pelo `NativeTabs` do expo-router. **Recomendação:** depois, numa fatia própria, porque
  muda a navegação e não só o visual.
