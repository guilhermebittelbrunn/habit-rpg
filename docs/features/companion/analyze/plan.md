# Plano: Companheiro raposa (`companion`)

Spec de origem: [`specs/companion.md`](../../../../specs/companion.md) (approved, F8). Base de código: o working
tree da branch `guilhermebittelbrunn/cycle-command-v4`, sobre `main` = `fac903a`, com a auditoria do backlog e,
quando o `/develop` começar, as features `wake-anchor`, `closed-days` e `findings-sweep` empilhadas sem commit.
Nenhuma delas toca os arquivos desta feature, a não ser `src/i18n/pt-BR.ts` e `src/i18n/en.ts` (chaves diferentes).

Plano escrito numa rodada autônoma do `/cycle`. As decisões tomadas sem perguntar estão na seção 1.4, com a
alternativa descartada; o que depende do usuário está em "Perguntas em aberto". As decisões do usuário de
2026-11-17 (nome **Brasa**; quest de vício mantém `vice_relapse` no resgate e as outras usam `companion_lace`) estão
na spec e valem como regra.

---

# Etapa 1: Análise

## 1. Contexto

### 1.1 Resumo

Uma raposa com a cauda em chama, a Brasa, entra no app: no Perfil, no estágio da fase atual (filhote, jovem,
adulta), e como arte em cinco momentos (resgate, abertura da revisão, dia completo, subiu de nível, marco). O motor
só ganha a regra fase → estágio. Tudo o mais é arte e escolha de arte com fallback, sem banco, sem saúde.

### 1.2 Objetivos

- Motor: `companionStage(phase)` devolve `kit`, `young` ou `adult` pela fase do programa (PRODUCT-SPEC § Fases dos
  66 dias › Companheiro). Puro, com constante nomeada e teste.
- Assets: 7 artes de `docs/design/scenes/rpg/companion_*.webp` copiadas, sem recompressão, para
  `assets/illustrations/companion/`, num registro próprio (`COMPANION_ART`).
- `Profile`: card "Companheiro" logo abaixo do cabeçalho, com o retrato do estágio, o nome e o estágio.
- `TodayStates` (resgate): quest que não é de vício mostra `companion_lace`; quest de vício continua com
  `vice_relapse`.
- `ReviewIntro`: fundo `companion_notebook`.
- `DayComplete`: fundo `companion_fistbump`.
- `LevelUp` e `StreakMilestone`: `companion_spirit` num círculo dourado ao lado do herói da tela (o retrato do
  personagem no nível; a medalha, ou a chama, no marco).
- Sem a arte do companheiro, cada lugar volta ao visual de hoje.

### 1.3 Fora de escopo

Copiado da spec, sem mudança:

- Nome escolhido pela pessoa: o nome é fixo.
- Falas do companheiro.
- Aparências alternativas da raposa (`docs/design/concepts/cosmetics_draft_2.webp`, v2).

Também fora desta fatia, por não estarem no corte mínimo: `companion_bed` (nenhuma tela do corte usa) e
`companion_sheet` (folha de referência para gerar arte). Ver CP-Q1. O companheiro no marcador da jornada
(`JourneyMarker`) e na tela de troca de fase também fica de fora.

### 1.4 Decisões adotadas sem perguntar

| id | Decisão adotada | Alternativa descartada | Por quê |
|----|-----------------|------------------------|---------|
| CP-D1 | A regra fase → estágio mora no motor: `companionStage(phase: ProgramPhase): CompanionStage` em `src/engine/xp/companion.ts`, com `COMPANION_STAGE_BY_PHASE` em `constants.ts` e `COMPANION_STAGES` em `types.ts` | Mapear fase → arte direto em `src/features/illustrations` (como `journeyRegionArt`) | A regra está escrita no PRODUCT-SPEC (§ Fases › Companheiro). As outras regras "só visuais" com origem no PRODUCT-SPEC já moram no motor: a faixa de nível (`levelTier`, `xp/level.ts:34`) e o estágio da sombra (`shadowStageFor`, `xp/shadow.ts`). O brief do ciclo pede regra no motor ou em função pura testada |
| CP-D2 | Fase `after` (depois do Dia 66, antes do ciclo seguinte) → `adult` | Filhote, ou nenhum companheiro | O PRODUCT-SPEC não fala do `after`. A raposa não encolhe enquanto o ciclo não recomeça; `adult` é o último estágio alcançado. Provisório, CP-Q2 |
| CP-D3 | No ciclo seguinte a raposa volta a filhote, porque a fase volta à fundação | Manter `adult` do ciclo 2 em diante | Leitura literal do PRODUCT-SPEC: "cresce com a fase" e, no ciclo seguinte, "zeram o Dia N, a fase e o contrato" (§ Fases › Ciclo seguinte). Não exige estado novo. CP-Q3 |
| CP-D4 | Antes do Dia 1 (`dayNumber` ≤ 0, programa que começa amanhã) → `kit` | Esconder o card | `programPhase` já devolve `foundation` para dia ≤ 21 (`progression/weeks.ts:93`); a regra segue sem caso especial |
| CP-D5 | Artes copiadas sem recompressão para `assets/illustrations/companion/`, com o nome de origem, registro `COMPANION_ART` em `src/features/illustrations/companionArt.ts` e `MAX_COMPANION_ART_BYTES = 100_000` | Recomprimir com `cwebp`; entrar em `extras/` | As 7 ficam abaixo de 100 000 B (maior: `companion_fistbump`, 65 630 B). Mesmo procedimento da `vice-shadows` (VS-D9). Pasta própria evita inflar `EXTRA_ART_NAMES` e o teste de lista exata dele; nome igual ao de origem permite conferir com `cmp` |
| CP-D6 | Só 7 das 9 artes entram: `kit`, `young`, `adult`, `spirit`, `lace`, `notebook`, `fistbump` | As 9 citadas na tabela de impacto da spec | O corte mínimo só usa essas 7. O teste `scenes.test.ts` exige que todo arquivo da pasta esteja ligado (importado) no registro, então trazer `bed` e `sheet` empacotaria 154 KB sem uso. `sheet` ainda passa do limite (122 412 B). CP-Q1 |
| CP-D7 | Resgate: quest de vício com `vice_relapse` → recaída; senão `companion_lace`; senão `rescue`; senão a cena da quest | Quest de vício sem a recaída voltar direto a `rescue` | `companion_lace` substitui a "cena de resgate de sempre" (spec, corte mínimo). Hoje a quest de vício sem a recaída cai nessa cena (`viceArt.ts:93`), então cai na nova |
| CP-D8 | Abertura da revisão: `companion_notebook` → `review_intro` → `plan_day` | Trocar `review_intro` sem manter fallback | Spec ("continuam como fallback"). A `chapter-covers` vai pôr a capa do capítulo na frente desta cadeia |
| CP-D9 | Dia completo: `companion_fistbump` → `celebration`. As outras telas que usam `celebration` (marco sem medalha, fases, fim do ciclo) não mudam | Trocar `celebrationScene()` para todo mundo | Só "Dia completo" está no corte. Trocar `celebrationScene()` mudaria quatro telas |
| CP-D10 | `companion_spirit` aparece num `CelebrationPortrait` (círculo com anel e halo dourados, já em `src/ui/components/CelebrationScreen.tsx:136`) no canto inferior direito do herói, sobreposto ao halo, decorativo | Imagem quadrada solta | A arte é quadrada com fundo quase preto; num fundo liso aparece a borda reta (o mesmo problema anotado com as medalhas no `art-milestones/test/report.md`, linha 79). O círculo com anel some com a borda e repete a linguagem do retrato |
| CP-D11 | No marco, "ao lado do personagem" vira "ao lado do herói da tela": a medalha (ou a chama, sem a medalha) | Pôr o retrato do personagem no marco para a raposa ficar ao lado dele | A tela do marco não mostra o personagem (`StreakMilestoneView.tsx:89`). Pôr o personagem lá mudaria a tela além do corte |
| CP-D12 | No Perfil, um card próprio (`CompanionCard`, no molde do `ContractMedal`) logo abaixo do `ProfileHeader`; sem a arte do estágio, o card não aparece | Encaixar a raposa no cabeçalho, ao lado do avatar | O cabeçalho já tem avatar, selo da classe, nível e barra numa linha; no iPhone SE não sobra largura. O card repete um padrão que já existe no Perfil |
| CP-D13 | Arte do companheiro nas celebrações, no resgate e na revisão é decorativa (escondida do leitor de tela), como as outras artes dessas telas. Só o card do Perfil ganha rótulo de acessibilidade | Rótulo de acessibilidade em cada arte | `CelebrationPortrait`, `SceneThumb` e `CelebrationBackdrop` já usam `hiddenFromAccessibility` (`Scene.tsx:21`). As falas estão fora do corte; um rótulo novo em cada tela seria texto sem função |
| CP-D14 | Textos do estágio como "Filhote de raposa", "Raposa jovem", "Raposa adulta" (en "Fox kit", "Young fox", "Adult fox"), e rótulo "Companheiro" | "Filhote", "Jovem", "Adulta" soltos | "Companheiro · Adulta" mistura gênero em pt-BR. Com "raposa" no texto, o card lê bem e o PRODUCT-SPEC usa "adulta" para a raposa |
| CP-D15 | O nome fica no i18n como `companion.name` ("Brasa" nos dois idiomas) | Constante no código | Spec (`i18n`: nome do companheiro) e regra de ouro 6: texto visível vem do i18n |

## 2. Fontes lidas

- `specs/companion.md` (inteira).
- `docs/PRODUCT-SPEC.md` § Progressão semanal › Fases dos 66 dias (Companheiro, linha 304; Ciclo seguinte), Resgate,
  § XP, atributos e níveis (Faixas de nível), § Ilustrações.
- `docs/KNOWLEDGE-BASE.md`: nenhuma regra KB-n trata do companheiro. O resgate (KB-7, duas faltas seguidas) não muda.
- `AGENTS.md`, `docs/SCREENS.md` (linhas 63, 69, 70, 76, 115, 124 e a tabela "sem artboard", linha 276),
  `assets/README.md`, `.claude/cycle-policy.md`.
- Planos e relatórios das features de arte: `vice-shadows` (VS-D9), `journey-map` (JM-D8, JM-D9, relatório de
  teste com o relógio deslocado), `art-milestones` (relatório).
- Código: `src/features/illustrations/{scenes,viceArt,journeyArt,classArt}.ts` e testes,
  `src/features/today/TodayNotices.tsx`, `src/features/review/reviewScene.ts` e teste, `app/review/index.tsx`,
  `src/features/celebrations/{DayCompleteView,LevelUpView,StreakMilestoneView}.tsx`,
  `src/features/milestones/phaseScene.ts`, `src/features/profile/{ProfileHeader,ContractMedal,useProfileOverview,useProfileText}.ts(x)`,
  `app/(tabs)/profile.tsx`, `src/ui/components/{CelebrationScreen,Scene,CroppedImage}.tsx`, `src/ui/sceneFrame.ts`,
  `src/engine/progression/weeks.ts`, `src/engine/xp/{level,shadow,summary,index}.ts`, `src/engine/types.ts`.
- As 9 artes em `docs/design/scenes/rpg/companion_*.webp`, abertas uma a uma.

Referências não lidas: nenhuma. A spec não cita print do app de referência.

**Artboard.** O protótipo não desenha o companheiro (`docs/SCREENS.md:276`, padrão "celebração"). O card do Perfil
segue o `ContractMedal`; as celebrações seguem o `CelebrationScreen`.

**Origem das artes.** As artes ficam em `docs/design/scenes/rpg/`, geradas para este app. Abri as 9: raposa
própria com lenço preto e laranja, sem texto, logo ou marca. Nada vem do app de referência (cycle-policy § 2,
`assets/README.md` § Regras).

## 3. Camadas, Expo Go e dependências

| Camada | Impacto |
|--------|---------|
| `engine` | `COMPANION_STAGES` (types), `COMPANION_STAGE_BY_PHASE` (constants), `companionStage` (`xp/companion.ts`), export em `xp/index.ts`, teste novo |
| `data` | N/A |
| `health` | N/A |
| `assets` | 7 WebP em `assets/illustrations/companion/`; `assets/README.md` (tabela de formatos e parágrafo do companheiro) |
| `ui` | Tokens `PROFILE_COMPANION_SIZE` e `CELEBRATION_COMPANION_SIZE` em `src/ui/tokens.ts` |
| `app` | Registro `companionArt.ts`; `rescueArt` com o laço; `reviewIntroScene` com o caderno; `dayCompleteScene` novo; `CompanionCard` no Perfil; espírito no nível e no marco; testes de feature |
| `i18n` | `companion.name`, `companion.stage.*`, `profile.companion.*` em pt-BR e en |
| `docs` | `docs/SCREENS.md`: linhas de Profile, TodayStates, ReviewIntro, DayComplete, LevelUp, StreakMilestone |

- Roda no Expo Go: sim. Nenhuma dependência nova; as imagens entram por `import` estático, como as outras.
- Depende de: `vice-shadows` (entregue, `rescueArt` e `vice_relapse`), `milestones`/`art-milestones` (marco),
  `celebrations` (dia completo, nível). Todas no `main`.
- A `chapter-covers` depende desta (capa do capítulo na frente da cadeia de `reviewIntroScene`).
- Peso: as 7 artes somam 306 918 B. Muda o tamanho do bundle, não o desempenho de tela (uma arte por vez).

## 4. Dados

N/A. Sem tabela, coluna ou migration. O estágio sai da fase, que sai do Dia N (`programSummary`, `xp/summary.ts:24`).
O programa em andamento não muda: streak, XP e Dia N ficam como estão. O export (F7) não muda; `schemaVersion`
fica.

Mapa de cada informação do corte à origem real:

| Informação | Origem |
|------------|--------|
| Fase atual no Perfil | `ProgramSummary.phase` (`xp/summary.ts:30`), já carregado em `useProfileOverview.ts:47` |
| Quest de vício no resgate | `viceOfQuest(questId, vices)` (`xp/shadow.ts`), já chamado em `TodayNotices.tsx:52` |
| Arte de cada estágio e cena | `COMPANION_ART` (novo), arquivos em `assets/illustrations/companion/` |

## 5. Contrato: tipos do motor

```ts
// src/engine/types.ts
export const COMPANION_STAGES = ["kit", "young", "adult"] as const;
export type CompanionStage = (typeof COMPANION_STAGES)[number];

// src/engine/xp/companion.ts
export function companionStage(phase: ProgramPhase): CompanionStage;
```

Nenhum tipo existente muda. `ProfileOverview` (feature, não motor) ganha `companion: CompanionStage`. Ninguém quebra.
Sem `EngineError` novo.

## 6. Regras do motor

| id | Regra | Origem | Constante | Teste (`src/engine/__tests__/companion.test.ts`) |
|----|-------|--------|-----------|------------------------------------------------|
| CP-R1 | Fundação (Dias 1 a 21) → filhote | PRODUCT-SPEC § Fases › Companheiro | `COMPANION_STAGE_BY_PHASE.foundation = "kit"` | "CP-R1: filhote na fundação, do Dia 1 ao 21" (Dias 1, 10, 21 via `programPhase`) |
| CP-R2 | Construção (Dias 22 a 44) → jovem | idem | `.building = "young"` | "CP-R2: jovem na construção" (Dias 22, 30, 44) |
| CP-R3 | Consolidação (Dias 45 a 66) → adulta | idem | `.consolidation = "adult"` | "CP-R3: adulta na consolidação" (Dias 45, 66) |
| CP-R4 | Depois do Dia 66 → adulta (provisório) | Derivada; sem texto no PRODUCT-SPEC (CP-Q2) | `.after = "adult"` | "CP-R4: depois do Dia 66 continua adulta" (Dia 67, 140) |
| CP-R5 | Antes do Dia 1 → filhote | `programPhase` (`weeks.ts:93`) | (nenhuma) | "CP-R5: antes do Dia 1 é filhote" (Dias 0, −2) |
| CP-R6 | Ciclo seguinte volta a filhote | PRODUCT-SPEC § Fases › Ciclo seguinte (a fase zera) | (nenhuma) | Coberto por CP-R1 (Dia 1 de qualquer programa) e pela passada C6 no `/test` |
| CP-R7 | Só visual: não mexe em regra, XP nem plano | PRODUCT-SPEC § Fases › Companheiro | (nenhuma) | Fixtures `life-reset-run-1/2` passam sem mudança; nenhum módulo do motor além de `xp/companion.ts` muda |
| CP-R8 | O mapa cobre todas as fases e só devolve estágios conhecidos | Contrato | `COMPANION_STAGE_BY_PHASE` | "todo `PROGRAM_PHASES` tem estágio em `COMPANION_STAGES`" |

Os limites usam `FOUNDATION_LAST_DAY = 21` e `BUILDING_LAST_DAY = 44` (`constants.ts:342-343`) por meio de
`programPhase`; a regra nova não cria número novo.

**Pureza.** `companionStage` recebe a fase e devolve o estágio; sem relógio, sem I/O.

**Casos de referência.** `life-reset-run-1/2` não mudam: a feature não toca plano, XP nem atributos.

## 7. Regras de escolha de arte (feature, funções puras testadas)

| id | Lugar | Cadeia | Teste |
|----|-------|--------|-------|
| CP-F1 | Perfil | `companion_<estágio>` → sem card | `scenes.test.ts` (`companionPortrait`) |
| CP-F2 | Resgate | vício e `vice_relapse` → recaída quadrada; senão `companion_lace` (3:2); senão `rescue`; senão a cena da quest | `scenes.test.ts` (`rescueArt`) |
| CP-F3 | Abertura da revisão | `companion_notebook` → `review_intro` → `plan_day` | `reviewScene.test.ts` |
| CP-F4 | Dia completo | `companion_fistbump` → `celebration` | `src/features/celebrations/__tests__/dayCompleteScene.test.ts` |
| CP-F5 | Nível e marco | `companion_spirit` → nada (tela como hoje) | `scenes.test.ts` (`companionSpirit`) |

## 8. Saúde

N/A. A feature não lê nem escreve no Apple Health.

## 9. Telas

### 9.1 Profile (`app/(tabs)/profile.tsx`)

- `useProfileOverview` calcula `companion: companionStage(summary.phase)` em `loadOverview`, como já faz com
  `tier` (`useProfileOverview.ts:51`).
- `CompanionCard` (novo, `src/features/profile/CompanionCard.tsx`), logo abaixo do `ProfileHeader`:
  - `Card` com uma linha: retrato redondo (`CroppedImage`, `WHOLE_IMAGE`, `PROFILE_COMPANION_SIZE` = 72) e, ao lado,
    "COMPANHEIRO" (`label`, muted, caixa alta), "Brasa" (`heading`) e o estágio (`small`, muted).
  - A linha é um elemento acessível só, com `accessibilityLabel` "Companheiro Brasa. Filhote de raposa." (en
    "Companion Brasa. Fox kit.").
  - Sem a arte do estágio, o componente devolve `null`.
- Estados: carregando, erro e sem programa já tratados pela tela (`profile.tsx:23-36`); o card só aparece no estado
  pronto. Sem ação, sem toque.
- A arte inteira num círculo deixa o filhote pequeno e a adulta grande: o crescimento aparece sem texto. Os cantos
  da cauda da jovem são cortados pelo círculo (a verificar no `/test`).

### 9.2 TodayStates, resgate (`src/features/today/TodayNotices.tsx`)

Nenhuma mudança no componente: `rescueArt` (`viceArt.ts:87`) passa a escolher o laço. O `SceneThumb` de 56 pt
recorta `companion_lace` (3:2) pelo foco `COMPANION_SCENE_FOCUS.companion_lace = { x: 0.6, y: 0.5 }`, que põe a
cabeça da raposa e o cadarço no quadro (a confirmar no `/test`). Toque repetido e estado de gravação continuam no
botão do aviso.

### 9.3 ReviewIntro (`app/review/index.tsx`)

Nenhuma mudança na tela: `reviewIntroScene()` devolve o caderno. Foco `{ x: 0.65, y: 0.5 }`: em retrato a tela
mostra cerca de 31% da largura da cena e a raposa dorme entre 0,5 e 0,72 da largura.

### 9.4 DayComplete (`src/features/celebrations/DayCompleteView.tsx`)

`backdrop` passa a usar `dayCompleteScene()` (novo, `src/features/celebrations/dayCompleteScene.ts`). Foco
`{ x: 0.75, y: 0.4 }`: o punho fechado (0,62) e a raposa (0,66 a 0,85) ficam na janela de 31%. O personagem fica
quase todo fora, porque a raposa é o assunto novo; a ajustar no `/test` se a passada mostrar outra coisa.

### 9.5 LevelUp (`src/features/celebrations/LevelUpView.tsx`)

`LevelHero` ganha, quando `companionSpirit()` não é `null`, um `CelebrationPortrait` com o espírito, de diâmetro
`min(CELEBRATION_COMPANION_SIZE, faceSize × CELEBRATION_COMPANION_FACE_RATIO)` (88 pt e 0,4), em posição absoluta no
canto inferior direito do quadro do retrato, acima do selo de nível. Entra com o mesmo `PopIn` do selo
(`BADGE_POP_DELAY_MS`). O cálculo de `faceSizeFor` não muda: o espírito fica dentro do `span` do retrato.

### 9.6 StreakMilestone (`src/features/celebrations/StreakMilestoneView.tsx`)

`MedalHero` e `MilestoneHero` ganham o mesmo espírito no canto inferior direito da medalha (ou da chama). Para
não repetir o posicionamento, um componente pequeno em `src/features/celebrations/CompanionSpirit.tsx` recebe o
tamanho do herói e desenha o espírito, ou nada.

### 9.7 Telas pequenas

A 375 × 667, o herói do nível encolhe (`faceSizeFor`) e o espírito encolhe junto (fração do rosto). O card do
Perfil tem uma linha só com texto curto; "Raposa adulta" e "Adult fox" cabem ao lado do retrato de 72 pt.

## 10. i18n

Árvore nova, mesma estrutura nos dois idiomas:

| Chave | pt-BR | en |
|-------|-------|----|
| `companion.name` | Brasa | Brasa |
| `companion.stage.kit` | Filhote de raposa | Fox kit |
| `companion.stage.young` | Raposa jovem | Young fox |
| `companion.stage.adult` | Raposa adulta | Adult fox |
| `profile.companion.label` | Companheiro | Companion |
| `profile.companion.a11y` | Companheiro {{name}}. {{stage}}. | Companion {{name}}. {{stage}}. |

Sem `errors.<CODE>` novo. `useProfileText` ganha `companionLabel`, `companionName`, `companionStage(stage)` e
`companionA11y(stage)`. A `findings-sweep` mexe em `shadows.*` e a `closed-days`/`wake-anchor` em `today.*` e
`quest.*`: sem conflito de chave.

## 11. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/companion.test.ts` (novo) | CP-R1 a CP-R5 e CP-R8, com os dias de borda 0, 1, 21, 22, 44, 45, 66, 67 |
| Motor | suíte existente | CP-R7: `life-reset-run-1/2` e o resto passam sem mudança |
| Feature | `src/features/illustrations/__tests__/scenes.test.ts` | Pasta `companion` em `FOLDERS` (nome, ligação, peso ≤ 100 000 B); registro com as 7 entradas, todas ligadas; `companionPortrait` por estágio e `null` sem arte; `companionSpirit`; `companionScene` com foco; `rescueArt` na cadeia CP-F2 (o teste "o resgate de quest comum… mantém a cena de resgate" passa a pedir o laço e ganha um caso com `companion = {}` que volta a `rescueNoticeScene`); foco do companheiro entre 0 e 1 |
| Feature | `src/features/illustrations/__tests__/sceneImports.test.ts` | `COMPANION_ART` em `REGISTRIES`: cada entrada aponta para o arquivo de mesmo nome |
| Feature | `src/features/review/__tests__/reviewScene.test.ts` | CP-F3: o caderno por padrão; sem ele, `review_intro`; sem os dois, `plan_day`. O primeiro teste atual ("usa a arte própria") muda de propósito: a regra mudou |
| Feature | `src/features/celebrations/__tests__/dayCompleteScene.test.ts` (novo) | CP-F4 |
| i18n | `parity.test.ts` | Paridade das chaves novas |

Mudar os dois testes existentes não afrouxa nada: eles descrevem a arte padrão, que esta feature troca, e o
fallback antigo continua testado com o registro do companheiro vazio.

## 12. O que o `/test` vai percorrer

Ambiente: `pnpm web`, `agent-browser`, 390 × 844 e 375 × 667, pt-BR e en. Programa criado pelo questionário, com um
vício marcado (por exemplo pornografia, que gera `no_porn`) e contrato de 7 dias. Os outros dias vêm do relógio
deslocado pelo init script (`hrpgClockOffsetMs` no `localStorage` e `reload`), como no relatório da `journey-map`.

| # | Tela | Como produzir | Esperado |
|---|------|---------------|----------|
| C1 | Perfil, fundação | Dia 1 e Dia 10 (+9) | Card "COMPANHEIRO · Brasa · Filhote de raposa" com `companion_kit.webp` redondo de 72 pt, logo abaixo do cabeçalho |
| C2 | Perfil, construção | Dia 30 (+29) | "Raposa jovem", `companion_young.webp` |
| C3 | Perfil, consolidação | Dia 50 (+49) | "Raposa adulta", `companion_adult.webp` |
| C4 | Perfil, depois do Dia 66 | Dia 71 (+70) | Continua "Raposa adulta" |
| C5 | Perfil sem programa | Banco vazio / antes do onboarding | Texto vazio de sempre, sem card |
| C6 | Perfil, ciclo 2 | Depois de "Começar o próximo ciclo" | Volta a "Filhote de raposa" |
| C7 | Resgate não vício | Deixar `water` (ou outra quest diária) sem concluir por duas ocorrências seguidas | Aviso "RESGATE · …" com `companion_lace.webp` recortado em 56 × 56 (renderiza 84 × 56) |
| C8 | Resgate vício | Mesmo para `no_porn` | `vice_relapse.webp` inteira em 56 × 56, como antes |
| C9 | Abertura da revisão | Dia 8 (+7) abre a revisão sozinha | Fundo `companion_notebook.webp`, raposa visível acima do texto |
| C10 | Dia completo | Concluir todas as quests do dia | Fundo `companion_fistbump.webp`, raposa e punho visíveis |
| C11 | Subiu de nível | Primeiro dia (160 XP leva ao nível 2) | Retrato da faixa com o espírito redondo no canto inferior direito, sem cobrir o selo de nível |
| C12 | Marco | Contrato de 7, sete dias completos pelo relógio; ou empurrar um evento `streak_milestone` na fila, como no `art-milestones` | Medalha `streak_7` com o espírito no canto; as pílulas e o bônus como antes |
| C13 | Fallback | Trocar, na memória da página, as entradas de `COMPANION_ART` por `null` pelo registro de módulos do Metro e recarregar a tela | Perfil sem card; resgate com `rescue.webp`; revisão com `review_intro.webp`; dia completo com `celebration.webp`; nível e marco sem espírito. Também coberto por Vitest |

Combinações: C1 a C4 e C7 a C12 em 390 pt-BR e 375 en, no mínimo; o en mais longo do card ("Companion · Brasa ·
Adult fox") medido a 375.

🔒 Só no iPhone: nitidez das artes no Expo Go, borda do círculo do espírito sobre o fundo liso, VoiceOver lendo o
card do Perfil como um elemento só ("Companheiro Brasa. Filhote de raposa.").

## 13. Critérios de aceite (rascunho, por tela)

# Critérios de Aceite (Checklist)

- [ ] **Perfil mostra a Brasa no estágio da fase**
  No Dia 10 o Perfil mostra, logo abaixo do cabeçalho, o card "Companheiro" com o nome Brasa, o texto "Filhote de
  raposa" e o retrato do filhote; no Dia 30, "Raposa jovem"; no Dia 50 e depois do Dia 66, "Raposa adulta". A regra
  vem do PRODUCT-SPEC (§ Fases dos 66 dias › Companheiro) e está em `companionStage` (CP-R1 a CP-R4). No ciclo
  seguinte, no Dia 1, o card volta ao filhote (CP-R6).

- [ ] **Perfil sem programa ou sem a arte não mostra o card**
  Sem programa, o Perfil mostra o texto vazio de sempre e nenhum card. Sem a arte do estágio no registro, o Perfil
  fica como hoje, sem card e sem espaço vazio. Erro de leitura continua levando ao `BootError`.

- [ ] **Card do Perfil acessível e legível no iPhone SE**
  A linha do card é lida como um elemento só: "Companheiro Brasa. Filhote de raposa." (en "Companion Brasa. Fox
  kit."). Em 375 × 667 e em en, o texto cabe ao lado do retrato sem cortar. O retrato é decorativo.

- [ ] **Resgate de quest que não é de vício mostra a raposa puxando o cadarço**
  Duas ocorrências perdidas seguidas de uma quest comum abrem o aviso de resgate (KB-7, `RESCUE_AFTER_MISSES`) com a
  miniatura `companion_lace` recortada em quadrado, com a cabeça da raposa no quadro. Sem essa arte, volta a
  `rescue` e, sem ela, à cena da quest. O botão da versão mínima continua bloqueado durante a gravação.

- [ ] **Resgate de quest de vício continua com a recaída**
  Uma quest ligada a um vício marcado em resgate mostra `vice_relapse` inteira (quadrada), como antes. Sem a
  recaída, mostra o laço da Brasa (CP-D7). Texto do aviso e ação não mudam.

- [ ] **Abertura da revisão com a Brasa dormindo no caderno**
  A revisão semanal abre com `companion_notebook` de fundo, sob o véu de sempre, com a raposa visível acima do
  texto em 390 e 375. Sem a arte, usa `review_intro`; sem as duas, a cena de `plan_day`. Tiles, "Agora não" e o
  botão de começar não mudam.

- [ ] **Dia completo com o toque de punho**
  Concluir a última quest do dia abre "Dia completo" com `companion_fistbump` de fundo, raposa e punho no quadro.
  Sem a arte, volta a `celebration`. Os números (XP do dia, streak, nível) não mudam: a feature é só visual
  (CP-R7). Concluir o dia de ontem continua sem abrir a tela.

- [ ] **Subiu de nível com o espírito da Brasa ao lado do personagem**
  A tela "Subiu de nível" mostra o retrato da faixa com o espírito da raposa num círculo dourado no canto inferior
  direito, sem cobrir o selo do nível. Em 375 × 667 os dois encolhem juntos e nada sai da tela. Sem
  `companion_spirit`, a tela fica como hoje.

- [ ] **Marco com o espírito ao lado da medalha**
  A tela do marco do contrato mostra a medalha (ou, sem ela, a chama com o número) com o espírito no canto inferior
  direito. Pílulas 7/14/30/50, bônus e ordem da fila (depois de "Dia completo" e "Subiu de nível") não mudam. Sem o
  espírito, a tela fica como hoje.

- [ ] **Nada de regra, XP ou plano muda**
  As fixtures `life-reset-run-1/2` e toda a suíte do motor passam sem mudança. Nenhuma tabela, migration ou formato
  de export muda; o programa em andamento mantém streak, XP e Dia N.

- [ ] **Textos nos dois idiomas**
  "Companheiro", "Brasa" e os três estágios aparecem em pt-BR e en com a mesma estrutura de chaves; o teste de
  paridade passa. O nome é Brasa nos dois idiomas.

---

# Etapa 2: Blueprint técnico

## 10.1 Ordem

`engine` → `assets` → `ui` → `i18n` → `app` → `docs`. O i18n vem antes do app porque as chaves do `t()` são tipadas
(cycle-policy § 6).

## 10.2 Motor

```ts
// src/engine/types.ts (perto de SHADOW_STAGES)
/** Stages of the fox companion, smallest first. */
export const COMPANION_STAGES = ["kit", "young", "adult"] as const;
export type CompanionStage = (typeof COMPANION_STAGES)[number];

// src/engine/constants.ts (perto de SHADOW_STAGE_STARTS)
export const COMPANION_STAGE_BY_PHASE: Readonly<Record<ProgramPhase, CompanionStage>> = {
  foundation: "kit",
  building: "young",
  consolidation: "adult",
  after: "adult",
};

// src/engine/xp/companion.ts
import { COMPANION_STAGE_BY_PHASE } from "../constants";
import type { CompanionStage, ProgramPhase } from "../types";

/** The fox grows with the program phase and keeps its adult look until the next cycle starts. */
export function companionStage(phase: ProgramPhase): CompanionStage {
  return COMPANION_STAGE_BY_PHASE[phase];
}

// src/engine/xp/index.ts
export { companionStage } from "./companion";
```

Conferir se `constants.ts` já importa `ProgramPhase`; se não, importar como tipo de `./types`.

## 10.3 Assets

```bash
mkdir -p assets/illustrations/companion
for name in kit young adult spirit lace notebook fistbump; do
  cp "docs/design/scenes/rpg/companion_${name}.webp" "assets/illustrations/companion/companion_${name}.webp"
  cmp "docs/design/scenes/rpg/companion_${name}.webp" "assets/illustrations/companion/companion_${name}.webp"
done
ls -l assets/illustrations/companion
```

| Arquivo | Dimensão | Bytes |
|---------|----------|-------|
| `companion_kit.webp` | 612 × 612 | 18 058 |
| `companion_young.webp` | 612 × 612 | 30 304 |
| `companion_adult.webp` | 612 × 612 | 34 040 |
| `companion_spirit.webp` | 612 × 612 | 60 194 |
| `companion_lace.webp` | 752 × 497 | 49 196 |
| `companion_notebook.webp` | 754 × 497 | 49 496 |
| `companion_fistbump.webp` | 752 × 497 | 65 630 |

`assets/README.md`: linha nova na tabela de formatos (retratos 1:1 e cenas 3:2 do companheiro, 100 KB,
`assets/illustrations/companion/companion_<nome>.webp`) e um parágrafo depois do das sombras dizendo onde cada arte
aparece e para onde cada lugar volta sem ela (cadeias CP-F1 a CP-F5). Atualizar a soma de imagens do último
parágrafo da seção, medida com `du`/`ls` no `/develop`.

## 10.4 UI (`src/ui/tokens.ts`)

```ts
/** Side of the companion's portrait on the profile. */
export const PROFILE_COMPANION_SIZE = 72;

/** Largest side of the companion's spirit beside a celebration's hero; it shrinks with the hero. */
export const CELEBRATION_COMPANION_SIZE = 88;

/** The spirit is at most this fraction of the hero it sits beside. */
export const CELEBRATION_COMPANION_HERO_RATIO = 0.4;
```

Nenhum componente novo em `src/ui`: `CroppedImage` e `CelebrationPortrait` atendem.

## 10.5 i18n

```ts
// pt-BR.ts, nível de topo (perto de `shadows`)
companion: {
  name: "Brasa",
  stage: { kit: "Filhote de raposa", young: "Raposa jovem", adult: "Raposa adulta" },
},
// dentro de profile
companion: {
  label: "Companheiro",
  a11y: "Companheiro {{name}}. {{stage}}.",
},

// en.ts
companion: {
  name: "Brasa",
  stage: { kit: "Fox kit", young: "Young fox", adult: "Adult fox" },
},
// inside profile
companion: {
  label: "Companion",
  a11y: "Companion {{name}}. {{stage}}.",
},
```

Usar a skill `/i18n-sync`.

## 10.6 App

Árvore:

```
src/features/illustrations/companionArt.ts            (novo)
src/features/illustrations/viceArt.ts                 (rescueArt)
src/features/review/reviewScene.ts                    (caderno)
src/features/celebrations/dayCompleteScene.ts         (novo)
src/features/celebrations/CompanionSpirit.tsx         (novo)
src/features/celebrations/DayCompleteView.tsx
src/features/celebrations/LevelUpView.tsx
src/features/celebrations/StreakMilestoneView.tsx
src/features/profile/CompanionCard.tsx                (novo)
src/features/profile/useProfileOverview.ts
src/features/profile/useProfileText.ts
app/(tabs)/profile.tsx
testes: scenes.test.ts, sceneImports.test.ts, reviewScene.test.ts, celebrations/__tests__/dayCompleteScene.test.ts
```

### `companionArt.ts`

```ts
import type { CompanionStage } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import adultArt from "../../../assets/illustrations/companion/companion_adult.webp";
import fistbumpArt from "../../../assets/illustrations/companion/companion_fistbump.webp";
import kitArt from "../../../assets/illustrations/companion/companion_kit.webp";
import laceArt from "../../../assets/illustrations/companion/companion_lace.webp";
import notebookArt from "../../../assets/illustrations/companion/companion_notebook.webp";
import spiritArt from "../../../assets/illustrations/companion/companion_spirit.webp";
import youngArt from "../../../assets/illustrations/companion/companion_young.webp";
import { pickScene, type SceneArt, type SceneSource } from "./scenes";

export type CompanionScene = "companion_lace" | "companion_notebook" | "companion_fistbump";
export type CompanionArt = `companion_${CompanionStage}` | "companion_spirit" | CompanionScene;
export type CompanionArtSources = Partial<Record<CompanionArt, SceneSource>>;

export const MAX_COMPANION_ART_BYTES = 100_000;

// Metro only bundles images imported statically, so every art needs its own import.
export const COMPANION_ART: Record<CompanionArt, SceneSource> = {
  companion_kit: kitArt,
  companion_young: youngArt,
  companion_adult: adultArt,
  companion_spirit: spiritArt,
  companion_lace: laceArt,
  companion_notebook: notebookArt,
  companion_fistbump: fistbumpArt,
};

/** Where each landscape scene keeps the fox in view when a thumbnail or a full screen crops it. */
export const COMPANION_SCENE_FOCUS: Record<CompanionScene, SceneFocus> = {
  companion_lace: { x: 0.6, y: 0.5 },
  companion_notebook: { x: 0.65, y: 0.5 },
  companion_fistbump: { x: 0.75, y: 0.4 },
};

export function companionPortrait(stage: CompanionStage, art: CompanionArtSources = COMPANION_ART): SceneSource {
  return pickScene(art, `companion_${stage}`);
}

export function companionSpirit(art: CompanionArtSources = COMPANION_ART): SceneSource {
  return pickScene(art, "companion_spirit");
}

export function companionScene(name: CompanionScene, art: CompanionArtSources = COMPANION_ART): SceneArt {
  return { source: pickScene(art, name), focus: COMPANION_SCENE_FOCUS[name] };
}
```

### `viceArt.ts` (pseudo-diff)

```diff
+import { COMPANION_ART, type CompanionArtSources, companionScene } from "./companionArt";

-/** A vice quest in rescue shows the relapse shadow; any other quest keeps the rescue scene. */
+/** A vice quest in rescue shows the relapse shadow; any other quest shows the fox pulling the lace. */
 export function rescueArt(
   questId: QuestId,
   vice: Vice | null,
   art: ViceArtSources = VICE_ART,
   extras: ExtraArtSources = EXTRA_ART,
+  companion: CompanionArtSources = COMPANION_ART,
 ): RescueArt {
   const relapse = pickScene(art, "vice_relapse");
-  if (vice === null || relapse === null) return rescueNoticeScene(questId, extras);
-  return { source: relapse, focus: VICE_ART_FOCUS, aspectRatio: SQUARE_ART_ASPECT_RATIO };
+  if (vice !== null && relapse !== null) {
+    return { source: relapse, focus: VICE_ART_FOCUS, aspectRatio: SQUARE_ART_ASPECT_RATIO };
+  }
+  const lace = companionScene("companion_lace", companion);
+  return lace.source !== null ? lace : rescueNoticeScene(questId, extras);
 }
```

`TodayNotices.tsx` não muda.

### `reviewScene.ts` (pseudo-diff)

```diff
-/** The review's own opening art; without it, the day-planning scene. */
-export function reviewIntroScene(art: ExtraArtSources = EXTRA_ART): SceneArt {
-  return extraSceneOr(
+/** The fox asleep on the notebook; without it, the review's own opening art; without both, the day-planning scene. */
+export function reviewIntroScene(
+  art: ExtraArtSources = EXTRA_ART,
+  companion: CompanionArtSources = COMPANION_ART,
+): SceneArt {
+  const notebook = companionScene("companion_notebook", companion);
+  if (notebook.source !== null) return notebook;
+  return extraSceneOr(
     "review_intro",
     { source: questScene(REVIEW_SCENE_QUEST), focus: questSceneFocus(REVIEW_SCENE_QUEST) },
     art,
   );
 }
```

### `dayCompleteScene.ts`

```ts
/** The fist bump with the fox; without it, the celebration scene. */
export function dayCompleteScene(
  art: ExtraArtSources = EXTRA_ART,
  companion: CompanionArtSources = COMPANION_ART,
): SceneArt {
  const fistbump = companionScene("companion_fistbump", companion);
  if (fistbump.source !== null) return fistbump;
  return { source: pickScene(art, "celebration"), focus: CELEBRATION_SCENE_FOCUS };
}
```

`DayCompleteView.tsx`:

```diff
-        <CelebrationBackdrop source={celebrationScene()} focus={CELEBRATION_SCENE_FOCUS} veil="day" />
+        <CelebrationBackdrop source={scene.source} focus={scene.focus} veil="day" />
```

com `const scene = dayCompleteScene();` no corpo.

### `CompanionSpirit.tsx`

```tsx
export interface CompanionSpiritProps {
  /** Side of the hero the spirit sits beside; the spirit is a fraction of it. */
  heroSize: number;
}

/** The fox's flame form in a gold ring, at the bottom right of a celebration's hero; nothing without the art. */
export function CompanionSpirit({ heroSize }: CompanionSpiritProps) {
  const spirit = companionSpirit();
  if (spirit === null) return null;
  const size = Math.min(CELEBRATION_COMPANION_SIZE, heroSize * CELEBRATION_COMPANION_HERO_RATIO);
  return (
    <View style={styles.corner}>
      <PopIn durationMs={BADGE_POP_DURATION_MS} delayMs={BADGE_POP_DELAY_MS}>
        <CelebrationPortrait source={spirit} crop={WHOLE_IMAGE} size={size} />
      </PopIn>
    </View>
  );
}

const styles = StyleSheet.create({ corner: { position: "absolute", right: 0, bottom: 0 } });
```

`LevelHero`: o `<View style={{ width: span, height: span }}>` do retrato recebe `<CompanionSpirit heroSize={faceSize} />`
como último filho; o selo de nível continua desenhado depois, por cima. `MedalHero` e `MilestoneHero`: o bloco da
medalha (ou da chama) vira um `View` com `position: "relative"` que recebe `<CompanionSpirit heroSize={…} />` com o
lado da medalha (`medalSizeFor(free)`) ou `MEDAL_ICON_SIZE`. O `/develop` decide o encaixe exato contra a passada
local, sem mudar o tamanho da medalha nem do rosto.

### Perfil

```diff
 // useProfileOverview.ts
+import { companionStage } from "@/engine/xp";
+import type { CompanionStage } from "@/engine/types";
 export interface ProfileOverview {
   ...
+  /** The fox's look for the current phase. */
+  companion: CompanionStage;
 }
 ...
     tier: levelTier(summary.level.level),
+    companion: companionStage(summary.phase),
```

```tsx
// CompanionCard.tsx
export interface CompanionCardProps {
  stage: CompanionStage;
}

/** The fox companion at the current phase's stage, read as one sentence. */
export function CompanionCard({ stage }: CompanionCardProps) {
  const text = useProfileText();
  const portrait = companionPortrait(stage);
  if (portrait === null) return null;
  return (
    <Card>
      <View style={styles.row} accessible accessibilityLabel={text.companionA11y(stage)}>
        <CroppedImage source={portrait} crop={WHOLE_IMAGE} size={PROFILE_COMPANION_SIZE} round />
        <View style={styles.text}>
          <AppText variant="label" tone="muted" style={styles.label}>{text.companionLabel}</AppText>
          <AppText variant="heading">{text.companionName}</AppText>
          <AppText variant="small" tone="muted">{text.companionStage(stage)}</AppText>
        </View>
      </View>
    </Card>
  );
}
```

Estilos copiados do `ContractMedal` (`row`, `text`, `label`). `app/(tabs)/profile.tsx`:

```diff
       <ProfileHeader ... />
+      <CompanionCard stage={data.companion} />
       <ProfileStats summary={data.summary} progress={data.progress} />
```

`useProfileText`:

```ts
companionLabel: t("profile.companion.label"),
companionName: t("companion.name"),
companionStage: (stage) => t(`companion.stage.${stage}`),
companionA11y: (stage) =>
  t("profile.companion.a11y", { name: t("companion.name"), stage: t(`companion.stage.${stage}`) }),
```

### Testes de feature (resumo dos casos)

- `scenes.test.ts`: `COMPANION_DIR` e `{ dir, label: "companion", registry: COMPANION_ART, maxBytes: MAX_COMPANION_ART_BYTES }`
  em `FOLDERS`; `Object.keys(COMPANION_ART)` igual à lista das 7; todas ligadas; `companionPortrait("kit", {})`
  é `null`; `companionPortrait("young")` é `COMPANION_ART.companion_young`; `companionSpirit({})` é `null`;
  `rescueArt("water", null)` igual a `companionScene("companion_lace")`; `rescueArt("water", null, VICE_ART,
  EXTRA_ART, {})` igual a `rescueNoticeScene("water")`; `rescueArt("no_alcohol", "alcohol", { vice_relapse: null })`
  devolve o laço; `rescueArt("no_alcohol", "alcohol")` continua a recaída quadrada; foco do companheiro entre 0 e 1.
- `sceneImports.test.ts`: `{ label: "companion", registry: COMPANION_ART }`.
- `reviewScene.test.ts`: padrão = caderno com `COMPANION_SCENE_FOCUS.companion_notebook`; `reviewIntroScene(EXTRA_ART, {})`
  = `review_intro`; `reviewIntroScene({}, {})` = `plan_day`.
- `dayCompleteScene.test.ts`: padrão = punho; `dayCompleteScene(EXTRA_ART, {})` = `celebration` com
  `CELEBRATION_SCENE_FOCUS`; `dayCompleteScene({}, {})` com `source: null`.

## 10.7 Docs

`docs/SCREENS.md`, sem mexer em fluxo nem rota:

- `Profile` (linha 115): "card do companheiro (Brasa) no estágio da fase, logo abaixo do cabeçalho; sem a arte, sem
  card" e `companion` na coluna de features.
- `TodayStates` (63): "laço da Brasa no resgate das outras quests".
- `ReviewIntro` (76), `DayComplete` (69), `LevelUp` (70), `StreakMilestone` (124): a arte nova e o fallback.
- Linha `companion` da tabela "sem artboard" (276) fica: o protótipo continua sem desenhar o companheiro.

## 10.8 Plano de commits sugerido

1. `feat(engine): fox companion stage by program phase`: `types.ts`, `constants.ts`, `xp/companion.ts`,
   `xp/index.ts`, `__tests__/companion.test.ts`.
2. `feat(assets): fox companion art`: `assets/illustrations/companion/*.webp`, `assets/README.md`.
3. `feat(ui): companion sizes`: `src/ui/tokens.ts`.
4. `feat(i18n): companion name and stages`: `pt-BR.ts`, `en.ts`.
5. `feat(app): companion art registry and scene choices`: `companionArt.ts`, `viceArt.ts`, `reviewScene.ts`,
   `dayCompleteScene.ts` e os quatro testes.
6. `feat(app): companion on profile and celebrations`: `CompanionCard.tsx`, `CompanionSpirit.tsx`, as três views,
   `useProfileOverview.ts`, `useProfileText.ts`, `app/(tabs)/profile.tsx`.
7. `docs(docs): companion in the screen inventory`: `docs/SCREENS.md`.
8. `docs(features): companion`.

Cada commit passa nos gates sozinho: o 5 só importa arquivos do 2; o 6 usa as chaves do 4 e os tokens do 3.

## 10.9 Pós-entrega (pendências manuais)

- **CP-P1. Conferir a Brasa no iPhone.** Depois do merge, abrir no Expo Go: Perfil (card nítido, filhote ou jovem
  conforme o dia), um aviso de resgate quando aparecer (laço na miniatura), a próxima revisão (caderno ao fundo) e o
  próximo "Dia completo"/"Subiu de nível" (punho; espírito no círculo sem borda quadrada). Com o VoiceOver, o card
  do Perfil deve ser lido de uma vez: "Companheiro Brasa. Filhote de raposa."

Sem reinstalação, permissão, backup ou build novo: o Expo Go pega as artes e o código. Rollback: reverter os
commits; nenhum dado fica gravado.

---

# Perguntas em aberto

Nenhuma bloqueia o `/develop`. Cada uma tem a opção adotada.

- **CP-Q1. Artes `companion_bed` e `companion_sheet` ficam fora do app?** A tabela de impacto da spec fala em 9
  artes, mas o corte mínimo usa 7. Adotado: trazer só as 7. Alternativa: trazer as 9 (a `sheet` precisaria ser
  recomprimida para caber em 100 KB, e as duas entrariam no bundle sem tela que as use). Recomendação: manter 7 e
  deixar a `bed` para quando houver tela (por exemplo, o aviso de dormir no horário).
- **CP-Q2. Depois do Dia 66, antes do ciclo seguinte, a raposa fica adulta?** O PRODUCT-SPEC não fala da fase
  `after`. Adotado: adulta (`COMPANION_STAGE_BY_PHASE.after`, provisório). Texto proposto para o PRODUCT-SPEC, §
  Fases › Companheiro: "Depois do Dia 66, ela continua adulta até o ciclo seguinte."
- **CP-Q3. No ciclo seguinte a raposa volta a filhote?** Adotado: sim, porque a fase volta à fundação. Alternativa:
  ela fica adulta do ciclo 2 em diante (exigiria saber o número do ciclo, que o Perfil não carrega hoje).
  Recomendação: manter a leitura literal; se você preferir que ela não encolha, vira uma fatia pequena depois.
- **CP-Q4. "Em forma de chama nas celebrações" no PRODUCT-SPEC × toque de punho no "Dia completo".** A spec põe
  `companion_fistbump` (raposa comum) no "Dia completo" e o espírito em chama só no nível e no marco. Adotado: a
  spec. Texto proposto para o PRODUCT-SPEC: "...e aparece em forma de chama nas telas de nível e de marco."
- **CP-Q5. Lugar do card no Perfil.** Adotado: logo abaixo do cabeçalho, antes de sequência e dia. Alternativa:
  depois da medalha do contrato, perto do fim. Recomendação: abaixo do cabeçalho, junto do personagem.
