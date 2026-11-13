# Plano: medalhas de streak e cenas das fases

Spec: [`specs/art-milestones.md`](../../../../specs/art-milestones.md). Roadmap F8. Depende da `milestones`: a fatia 1
está em `main` e a fatia 2 (`milestones-phases`) está implementada no working tree, sem commit, em revisão.

Plano feito numa rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada decisão que dependia dele está em
"Perguntas em aberto", com a opção adotada e a descartada.

**Numeração.** Ids locais: `AM-D` (decisão), `AM-R` (regra), `AM-Q` (pergunta), `AM-P` (pendência) e `AM-T`
(fluxo do `/test`).

**Working tree.** Quatro features sem commit dividem arquivos com esta: `quantity-progress`, `art-today-states`
(registro `EXTRA_ART`, `extraScene`, `SceneArt`, `ExtraArtSources`), `art-character-identity` (retratos,
`WHOLE_IMAGE`, `useProfileText.resetType`) e `milestones-phases` (`phaseScene.ts`, `PhaseChangeView`,
`CycleEndView`). A seção 10.8 lista cada arquivo compartilhado, o bloco desta feature e as linhas de outra feature
que ela altera.

## Etapa 1. Análise

### 1. Contexto

Hoje a tela do marco do contrato, a troca de fase e o fim do ciclo usam a cena genérica `celebration`
(`StreakMilestoneView.tsx:52`, `phaseScene.ts:11-17`), e o aviso da fundação na Hoje é só texto
(`TodayNotices.tsx:85-92`). As oito artes já existem em `docs/design/scenes/extras/`: quatro medalhas quadradas
(616 × 616, de 33 968 a 44 334 B) e quatro cenas 3:2 (cerca de 755 × 500, de 46 684 a 66 336 B). Esta feature põe
cada uma no seu momento e mostra no Perfil a medalha do contrato cumprido.

**Objetivos**

1. A tela do marco mostra a medalha do contrato (`streak_7`, `streak_14`, `streak_30` ou `streak_50`) grande e
   centrada, com o número do marco desenhado pelo app logo abaixo.
2. O Perfil mostra a medalha do contrato cumprido do programa atual, com uma linha de texto, quando houver.
3. A tela "Construção" usa `phase_building` de fundo; a tela "Consolidação" usa `phase_consolidation` quando a arte
   for refeita e, até lá, `phase_building` (`docs/PENDING.md`, item "Refazer a cena `phase_consolidation`").
4. O aviso da fundação, nos Dias 1 a 21, ganha a miniatura de `phase_foundation`.
5. O fim do ciclo usa `cycle_end` de fundo.
6. Sem a arte (entrada `null` no registro), cada tela volta ao visual de hoje: cena `celebration` nas telas de
   fase e de fim de ciclo, chama vetorial com o número na tela do marco, aviso só com texto na Hoje.

**Fora de escopo**

- Galeria de medalhas e conquistas, inclusive medalhas de ciclos anteriores (spec, "Fora do corte").
- Refazer `phase_consolidation` (é pendência manual de geração de imagem, não código).
- Rótulo de acessibilidade próprio para cada arte (AM-Q9, mesma decisão de ATS-Q4 e ACI-Q2).
- Mudar o cabeçalho do Perfil (`ProfileHeader.tsx`): a medalha entra numa linha própria (AM-Q6).
- Fallback para a chama quando a medalha falha ao carregar (AM-Q8).

**Corte mínimo.** É o corte inteiro da spec. A pergunta da spec sobre partir a entrega (esperar a fatia 2 da
`milestones` ou fazer só o que não depende dela) perdeu o objeto: a fatia 2 existe no working tree e o
`phaseScene.ts` dela foi escrito como gancho para esta troca (`phaseScene.ts:10`, handoff da `milestones-phases`,
desvio 2). AM-Q2 registra a decisão.

**Camadas impactadas**

| Camada | Impacto |
|--------|---------|
| `assets` | 7 artes copiadas sem recompressão para `assets/illustrations/extras/` (343 284 B); `phase_consolidation` fica de fora até ser refeita (AM-D3) |
| `engine` | `keptContract` em `src/engine/xp/contract.ts`, sem regra nova (AM-R1), com teste |
| `data` | N/A. `XpRepository.listByProgram` já existe (`XpRepository.ts:18-25`) |
| `health` | N/A |
| `ui` | dois tokens de tamanho (`STREAK_MEDAL_SIZE`, `PROFILE_MEDAL_SIZE`); nenhum componente novo (reusa `CroppedImage`) |
| `app` | registro em `scenes.ts`; `phaseScene.ts` com a cadeia de fallback; `StreakMilestoneView` com a medalha; `TodayNotices` com a miniatura; Perfil com `ContractMedal` e a leitura do contrato cumprido |
| `i18n` | bloco `profile.contract` (3 chaves) em pt-BR e en |
| docs | `assets/README.md`, `docs/SCREENS.md`, `docs/PENDING.md` |

**Roda no Expo Go?** Sim. Nenhuma dependência nova: `Image` do React Native via `CroppedImage` e `SceneImage`, já em
uso.

**Dependências entre features**

| Feature | Estado | O que esta usa |
|---------|--------|----------------|
| `milestones` (fatia 1) | `done`, em `main` | `StreakMilestoneView`, `program.streakContract`, livro de XP com `streak_milestone` |
| `milestones-phases` | develop `done`, review e test `pending` | `phaseScene.ts`, `PhaseChangeView`, `CycleEndView` |
| `art-today-states` | review `in-progress`, test `done` | `EXTRA_ART`, `SceneArt`, `ExtraArtSources`, padrão de miniatura no `Notice` (`TodayNotices.tsx:68-72`) |
| `art-character-identity` | review `in-progress`, test `done` | `WHOLE_IMAGE` (`scenes.ts:232`), `CroppedImage`, padrão de retrato de tela cheia sem cena (`LevelUpView`, `backdrop={null}`) |

**Muda regra do motor?** Não. `keptContract` só lê um fato que o motor já grava (AM-R1).

### 1.1 Fontes lidas

- `specs/art-milestones.md` (auditada em 2026-11-12).
- `docs/PRODUCT-SPEC.md` § XP, atributos e níveis › Streaks (contrato e marco), § Progressão semanal e adaptação ›
  Fases dos 66 dias (inclusive "Ciclo seguinte: zeram o Dia N, a fase e o contrato"), § Ilustrações.
- `docs/KNOWLEDGE-BASE.md`: nenhuma regra `KB-n` toca a tarefa; as artes não mudam regra.
- `AGENTS.md` § Design system (componente reaproveitável vai para `src/ui/components` e entra no `src/ui/index.ts`),
  § Ilustrações.
- `docs/SCREENS.md` linhas 95 (`FirstDay`), 113 (`Profile`), 122 (`StreakMilestone`), 123 (`PhaseChange`), 124
  (`CycleEnd`).
- Artboards `StreakMilestone`, `PhaseChange`, `CycleEnd`, `FirstDay` e `Profile` em `docs/design/prototype/`, lidos
  pelo procedimento do `docs/design/README.md`.
- `docs/design/art-prompts.md` lotes 11 e 12; `assets/README.md`; `docs/PENDING.md:323-328`.
- As oito artes em `docs/design/scenes/extras/`, abertas como imagem para escolher foco e fundo.
- Plano e handoff de `art-today-states`, `art-character-identity` e `milestones-phases`.

Referências não lidas: nenhuma.

### 2. Decisões adotadas sem perguntar

| # | Decisão | Origem |
|---|---------|--------|
| AM-D1 | Número do marco abaixo da medalha, em `AppText variant="display"` (Unbounded) dourado | recomendação da spec; a medalha tem a chama no centro (lote 12, "the app draws the number") |
| AM-D2 | Com a medalha, a tela do marco fica sem cena atrás e sem `CelebrationGlow`; sem a medalha, tudo como hoje | artboard `StreakMilestone` (fundo liso, sem cena); precedente `LevelUpView` com `backdrop={null}`; o fundo quase preto da medalha some no `colors.background`, mas aparece como quadrado sobre cena ou brilho |
| AM-D3 | `phase_consolidation` entra no registro como `null`; o arquivo não é copiado. A consolidação cai em `phase_building` e, sem ela, em `celebration` | `docs/PENDING.md:323-328`; o teste do registro reprova arquivo presente com entrada `null` (`scenes.test.ts:107-117`) |
| AM-D4 | "Contrato cumprido" = o bônus do marco do contrato está no livro de XP do programa atual | PRODUCT-SPEC § Streaks › Contrato; `xp.ts:70-77` só grava esse bônus quando o streak atinge o contrato; desfazer a conclusão tira a entrada (`edit.ts:18-35`) |
| AM-D5 | Medalha do Perfil numa linha própria (`ContractMedal`), logo depois de `ProfileStats` | menor raio: não toca `ProfileHeader.tsx` (disputado com ACI); fica ao lado da sequência, que é o assunto |
| AM-D6 | Medalha desenhada por `CroppedImage` com o recorte da imagem inteira (`WHOLE_IMAGE`, exportado) | componente já existe e já é decorativo; nenhum componente novo no `src/ui` |
| AM-D7 | Artes decorativas, escondidas do leitor de tela; a linha do Perfil tem `accessibilityLabel` próprio | ATS-Q4, ACI-Q2; `CroppedImage.tsx:30`, `Scene.tsx:21` |
| AM-D8 | Cópia das artes sem recompressão (`cp` + `cmp`) | mesmo procedimento de ATS e ACI; todas abaixo de `MAX_EXTRA_ART_BYTES` (100 000) |
| AM-D9 | Foco das cenas de fase provisório, ajustado no `/test` olhando a tela | `docs/design/README.md` (foco das cenas fora do protótipo parte de centro, 30%) |
| AM-D10 | `phaseScene.ts` passa a devolver o `SceneArt` de `scenes.ts` e perde o tipo local `PhaseSceneArt` | handoff da `milestones-phases`, desvio 2: "a `art-milestones` pode trocar sem mexer em quem chama" |

### 3. Dados (SQLite)

N/A. Nenhuma tabela, coluna nem migration. O Perfil passa a ler o livro de XP do programa atual com
`XpRepository.listByProgram(program.id)` (`XpRepository.ts:18-25`), que já existe e já é usado. O formato do backup
não muda. O programa em andamento não muda: a medalha aparece se o bônus do contrato já foi pago.

### 4. Contrato: tipos do motor

Nenhum tipo novo nem alterado em `src/engine/types.ts`. Uma função pública nova:

```ts
// src/engine/xp/contract.ts
export function keptContract(
  program: Pick<ProgramInfo, "streakContract">,
  xpEntries: readonly Pick<XpEntry, "kind" | "streakDays">[],
): StreakContract | null;
```

Exportada em `src/engine/xp/index.ts` (linha do `./contract`, que nenhuma feature sem commit tocou). Nenhum código
de `EngineError` novo. Ninguém quebra.

### 5. Motor: regras

| # | Regra | Origem | Constante | Teste |
|---|-------|--------|-----------|-------|
| AM-R1 | O contrato está cumprido quando o livro de XP do programa tem a entrada `streak_milestone` com `streakDays` igual ao contrato | PRODUCT-SPEC § Streaks › Contrato ("ao atingi-la, recebe o bônus de marco"); `xp.ts:70-77` | nenhuma (`STREAK_CONTRACTS` já existe) | `contract.test.ts` › "contrato cumprido (AM-R1)" |
| AM-R2 | O aviso da fundação aparece nos Dias 1 a 21 | PRODUCT-SPEC § Fases; `FOUNDATION_LAST_DAY` | já existe, sem mudança | já coberto; esta feature só acrescenta a miniatura |

Casos de teste de AM-R1:

- programa sem contrato → `null`, mesmo com entrada `streak_milestone` no livro (dado importado);
- contrato 14 sem entrada de marco → `null`;
- contrato 14 com `streak_milestone` de 14 → `14`;
- contrato 14 com entrada de marco de outro número → `null`;
- livro vazio depois de desfazer a conclusão que pagou → `null`.

Pureza: a função só lê os parâmetros, sem `now`. Fixtures `life-reset-run-1/2`: não afetadas (nenhuma regra muda).

### 6. Saúde

N/A.

### 7. Telas

#### 7.1 Rotas

Nenhuma rota nova. Telas tocadas: modal `StreakMilestone` e `PhaseChange` (fila do `CelebrationHost`), rota
`/cycle-end`, aba Hoje (aviso da fundação) e aba Perfil.

#### 7.2 Hooks e funções

- `useProfileOverview` (`src/features/profile/useProfileOverview.ts`): `loadOverview` lê o livro com
  `listByProgram(program.id)` depois do `Promise.all` e devolve `keptContract` no `ProfileOverview`. É um caso de
  uso que já existe; nenhum hook novo.
- Funções de registro em `scenes.ts`: `streakMedal(days)`, `phaseArt(name)` e `PHASE_SCENE_FOCUS`.
- `phaseScene.ts`: `phaseChangeScene(phase, art?)` e `cycleEndScene(art?)` com a cadeia de fallback; o parâmetro
  `art` serve para o teste.

#### 7.3 Blocos de cada tela e o componente que atende

**`StreakMilestone`** (artboard: brilho radial, chama de 160 × 200 com o número por cima, eyebrow, título, corpo,
pílulas 7/14/30/50, tile de bônus, botão).

| Bloco | Hoje | Com esta feature |
|-------|------|------------------|
| Fundo | `CelebrationBackdrop` com `celebration` (`StreakMilestoneView.tsx:51-53`) | com medalha: `backdrop={null}`; sem medalha: igual a hoje |
| Herói | `MilestoneHero`: `CelebrationGlow` + chama + número (`:30-44`) | com medalha: `MedalHero` com `PopIn` (mesmos `MEDAL_POP_*`), `CroppedImage` da medalha e o número abaixo; sem medalha: `MilestoneHero` igual a hoje |
| Texto, pílulas, bônus, botão | `CelebrationScreen`, `Pill`, `StatTile` | sem mudança |

Tamanho da medalha, pelo espaço livre do herói (mesmo padrão de `faceSizeFor` em `LevelUpView.tsx`):
`min(STREAK_MEDAL_SIZE, altura − linha do número − space[1] − space[4], largura − 2 × space[4])`, nunca abaixo de
zero. A linha do número é `typography.display.lineHeight` (40).

**`PhaseChange`** (artboard: cena no topo, véu, eyebrow, título, corpo, linha das fases, botão). Só o fundo muda:
`phaseChangeScene(celebration.phase)` já está em `PhaseChangeView.tsx:15`; a troca acontece dentro de
`phaseScene.ts`. Nenhuma edição no `PhaseChangeView`.

**`CycleEnd`** (artboard: cena de fundo, véu, textos, tiles, card, botões). Só o fundo muda, por `cycleEndScene()`
(`CycleEndView.tsx:31`). Nenhuma edição no `CycleEndView`.

**`FirstDay`** (artboard: card dourado da fundação acima dos cards). O `Notice` da fundação ganha `leading` com
`SceneThumb` de `phase_foundation` em `NOTICE_THUMB_SIZE` (56), igual ao dia difícil (`TodayNotices.tsx:68-72`).
O artboard não desenha a miniatura; a spec pede, e a spec vence (`docs/design/README.md`, ordem de autoridade).

**`Profile`** (artboard: cabeçalho, tiles, pilares, formados; não desenha medalha). Bloco novo `ContractMedal`
entre `ProfileStats` e `PillarList`:

| Parte | Componente |
|-------|-----------|
| Contêiner | `Card` (`src/ui/components/Card.tsx`), em linha, `accessible` com `accessibilityLabel` próprio |
| Medalha | `CroppedImage` com `WHOLE_IMAGE`, `PROFILE_MEDAL_SIZE`; sem a arte, `FlameIcon` dourado no mesmo espaço |
| Texto | `AppText variant="label" tone="muted"` ("Contrato cumprido") e `AppText` em destaque ("14 dias seguidos") |

Com `keptContract === null` o bloco não aparece.

#### 7.4 Estados

| Tela | Estado | Visual |
|------|--------|--------|
| Marco | medalha registrada | medalha grande, número abaixo, fundo liso |
| Marco | entrada em `null` | chama + número + `celebration`, como hoje |
| Marco | arte falha ao carregar | quadrado liso do `CroppedImage` com o número abaixo (AM-Q8) |
| Construção | `phase_building` registrada | cena de fundo com o véu `graduation` |
| Consolidação | `phase_consolidation` em `null` (hoje) | `phase_building` |
| Fase / fim do ciclo | arte em `null` | `celebration`, como hoje |
| Fase / fim do ciclo | falha ao carregar | só o véu sobre o fundo escuro (`CelebrationBackdrop`, comportamento atual) |
| Aviso da fundação | arte registrada / em `null` | miniatura de 56 pt / só texto |
| Perfil | contrato cumprido / não cumprido ou sem contrato | linha com medalha / nada |
| Perfil | ciclo novo | nada: o programa novo começa sem contrato (PRODUCT-SPEC § Fases › Ciclo seguinte) |

Toque repetido: nenhum controle novo. A medalha do Perfil não é tocável.

#### 7.5 Telas pequenas

No iPhone SE (375 × 667) o herói do marco tem no mínimo `CELEBRATION_HERO_MIN_HEIGHT` (160); a medalha encolhe para
caber e a tela rola depois disso (`CelebrationScreen.tsx:56-59`). A linha do Perfil em inglês ("14 days in a row")
cabe em uma linha a 375 pt; o texto quebra se precisar (`flexShrink`).

### 8. i18n

Bloco novo `profile.contract`, depois de `profile.streak` nos dois dicionários:

| Chave | pt-BR | en |
|-------|-------|----|
| `profile.contract.label` | Contrato cumprido | Contract kept |
| `profile.contract.value` | {{days}} dias seguidos | {{days}} days in a row |
| `profile.contract.a11y` | Contrato de {{days}} dias seguidos cumprido | {{days}}-day streak contract kept |

`{{days}}` em vez de `count`: os contratos são 7, 14, 30 e 50, sempre plural, então não há forma `_one`. Nenhum
`errors.<CODE>` novo. A tela do marco não ganha texto (o número é numeral, como hoje em `StreakMilestoneView.tsx:38`).

### 9. Testes

| Nível | Arquivo | O que prova |
|-------|---------|-------------|
| Motor | `src/engine/__tests__/contract.test.ts` (bloco novo no fim) | AM-R1, os cinco casos da seção 5 |
| Registro | `src/features/illustrations/__tests__/scenes.test.ts` | lista exata do `EXTRA_ART_NAMES` com as 8 novas; `streakMedal` devolve a arte de cada contrato e `null` sem ela; `phaseArt` devolve arte e foco; foco das fases entre 0 e 1. Os testes genéricos (arquivo sem entrada, entrada sem arquivo, peso) já cobrem as 7 cópias |
| Registro | `src/features/illustrations/__tests__/sceneImports.test.ts` | sem mudança; já pega import trocado nas entradas novas |
| Feature | `src/features/milestones/__tests__/phaseScene.test.ts` (novo) | construção com arte → `phase_building`; consolidação com `phase_consolidation` em `null` → `phase_building`; consolidação com arte falsa → ela; sem nenhuma arte de fase → `celebration` com `CELEBRATION_SCENE_FOCUS`; fim do ciclo com e sem `cycle_end`; no registro atual, consolidação = `EXTRA_ART.phase_consolidation ?? EXTRA_ART.phase_building` |
| i18n | `src/i18n/__tests__/parity.test.ts` | paridade (sem mudança no teste) |

Telas não têm teste unitário: viram a passada do `/test`.

### 10. O que o `/test` vai percorrer

Como produzir os estados: relógio por init script no `agent-browser` e banco alterado pelo console, como no `/test`
da `milestones` (`docs/features/milestones/test/criterios-aceite.md:7-9`) e da `milestones-phases` (plano, §10).
Viewports 390 × 844 e 375 × 667; pt-BR e en. Fallback: entradas trocadas por `null` no registro e restauradas no fim
(procedimento do `/test` da `art-today-states`).

| # | Fluxo | Como produzir | Esperado |
|---|-------|---------------|----------|
| AM-T1 | Marco com medalha | Contrato 14, 13 dias anteriores com ≥ 80% inseridos por SQL, o 14º concluído pela tela | Depois de "Dia completo" (e "Subiu de nível", se vier), a tela do marco com `streak_14` grande e centrada, "14" abaixo em Unbounded dourado, fundo liso sem cena, pílulas e bônus como antes |
| AM-T2 | Outro contrato | Contrato 7, 7º dia concluído | `streak_7` |
| AM-T3 | Marco sem a arte | `streak_14: null` no registro | Chama vetorial com o número e a cena `celebration`, igual a hoje |
| AM-T4 | Perfil com contrato cumprido | Depois do AM-T1, abrir o Perfil | Linha "Contrato cumprido · 14 dias seguidos" com a medalha, entre os tiles e os pilares; leitor de tela lê "Contrato de 14 dias seguidos cumprido" e não a imagem |
| AM-T5 | Perfil sem contrato cumprido | Programa com contrato 30 e streak 10; e programa sem contrato | Nenhuma linha |
| AM-T6 | Desfazer o marco | Desmarcar a quest que fechou o 14º dia, voltar ao Perfil | A linha some |
| AM-T7 | Construção | Relógio no Dia 22 (receita MP-T1) | Tela "Construção" com `phase_building` de fundo, personagem visível acima do texto |
| AM-T8 | Consolidação | Relógio no Dia 45 (receita MP-T3) | `phase_building` de fundo (a consolidação ainda não tem arte) |
| AM-T9 | Fim do ciclo | Relógio no Dia 67 com a revisão da semana 10 salva (receita MP-T7) | `cycle_end` de fundo |
| AM-T10 | Fases sem a arte | `phase_building: null` e `cycle_end: null` | `celebration` nas duas, igual a hoje |
| AM-T11 | Aviso da fundação | Programa no Dia 1 e no Dia 21; depois no Dia 22 | Miniatura `phase_foundation` de 56 pt à esquerda do aviso dourado; no Dia 22 o aviso some |
| AM-T12 | iPhone SE e inglês | 375 × 667, en, AM-T1, AM-T4, AM-T7, AM-T11 | Medalha cabe no herói sem cortar o número; linha do Perfil sem texto cortado; rosto do personagem visível nas cenas |
| AM-T13 | Foco das cenas | Durante AM-T7, AM-T9 e AM-T11 | Se o rosto sair do quadro, ajustar `PHASE_SCENE_FOCUS` e registrar o valor no relatório |

Só no iPhone (🔒, vira AM-P1): nitidez da medalha e das cenas numa tela 3x, VoiceOver ignorando as artes, rolagem
do Perfil no Expo Go.

---

## Etapa 2. Blueprint técnico

### 10.1 Assets

```bash
for id in streak_7 streak_14 streak_30 streak_50 phase_foundation phase_building cycle_end; do
  cp docs/design/scenes/extras/$id.webp assets/illustrations/extras/$id.webp
  cmp docs/design/scenes/extras/$id.webp assets/illustrations/extras/$id.webp
done
```

`phase_consolidation.webp` não é copiado (AM-D3). Total: 343 284 B.

### 10.2 Engine

`src/engine/xp/contract.ts`, no fim do arquivo:

```ts
/** The program's contract once its milestone bonus is in the ledger; undoing the day that paid it takes it back. */
export function keptContract(
  program: Pick<ProgramInfo, "streakContract">,
  xpEntries: readonly Pick<XpEntry, "kind" | "streakDays">[],
): StreakContract | null {
  const contract = program.streakContract;
  if (contract === null) return null;
  const paid = xpEntries.some((entry) => entry.kind === "streak_milestone" && entry.streakDays === contract);
  return paid ? contract : null;
}
```

Import de `XpEntry` no bloco de tipos do arquivo. `src/engine/xp/index.ts`:

```diff
-export { contractOptions, needsContract, reachedMilestones } from "./contract";
+export { contractOptions, keptContract, needsContract, reachedMilestones } from "./contract";
```

`src/engine/__tests__/contract.test.ts`: bloco `describe("contrato cumprido (AM-R1)")` no fim, com os cinco casos
da seção 5 e `programInfoBuilder({ streakContract: 14 })`.

### 10.3 Data

N/A.

### 10.4 Health

N/A.

### 10.5 UI (`src/ui`)

`src/ui/tokens.ts`, bloco novo logo depois de `MEDAL_HALO_OPACITY` (linha 276):

```ts
/** Largest side of a streak medal art on the milestone screen; it shrinks to fit the free space. */
export const STREAK_MEDAL_SIZE = 200;

/** Side of the kept-contract medal on the profile. */
export const PROFILE_MEDAL_SIZE = 56;
```

`200` é provisório: perto da chama do artboard (160 × 200) e abaixo do rosto da tela de nível (220). Ajuste no
`/test` se ficar desproporcional. Nenhum componente novo; `src/ui/index.ts` não muda.

### 10.6 App, features e estado

**`src/features/illustrations/scenes.ts`** (compartilhado)

1. Imports estáticos das 7 artes. O Biome ordena por caminho, então elas entram intercaladas com as de ATS e ACI
   (só inserção de linhas):

   ```ts
   import cycleEndArt from "../../../assets/illustrations/extras/cycle_end.webp";
   import phaseBuildingArt from "../../../assets/illustrations/extras/phase_building.webp";
   import phaseFoundationArt from "../../../assets/illustrations/extras/phase_foundation.webp";
   import streak7Art from "../../../assets/illustrations/extras/streak_7.webp";
   import streak14Art from "../../../assets/illustrations/extras/streak_14.webp";
   import streak30Art from "../../../assets/illustrations/extras/streak_30.webp";
   import streak50Art from "../../../assets/illustrations/extras/streak_50.webp";
   ```

2. Linha 2: `import type { Energy, QuestId, StreakContract } from "@/engine/types";` (altera uma linha de ATS).
3. `EXTRA_ART_NAMES`, depois de `"challenger"`:

   ```ts
     "streak_7",
     "streak_14",
     "streak_30",
     "streak_50",
     "phase_foundation",
     "phase_building",
     "phase_consolidation",
     "cycle_end",
   ```

4. `EXTRA_ART`, depois de `challenger: challengerArt,`:

   ```ts
     streak_7: streak7Art,
     streak_14: streak14Art,
     streak_30: streak30Art,
     streak_50: streak50Art,
     phase_foundation: phaseFoundationArt,
     phase_building: phaseBuildingArt,
     // The art came out with a dark band over the eyes; until it is redrawn, consolidation shows phase_building.
     phase_consolidation: null,
     cycle_end: cycleEndArt,
   ```

5. Linha 232: `const WHOLE_IMAGE` → `export const WHOLE_IMAGE` (altera uma linha de ACI).
6. Bloco novo no fim do arquivo, depois de `energyPortrait`:

   ```ts
   export type PhaseArt = "phase_foundation" | "phase_building" | "phase_consolidation" | "cycle_end";

   /** Where each phase scene keeps the character in view on a full screen or in a thumbnail. */
   export const PHASE_SCENE_FOCUS: Record<PhaseArt, SceneFocus> = {
     phase_foundation: DEFAULT_SCENE_FOCUS,
     phase_building: { x: 0.55, y: 0.3 },
     phase_consolidation: DEFAULT_SCENE_FOCUS,
     cycle_end: DEFAULT_SCENE_FOCUS,
   };

   export function phaseArt(name: PhaseArt, art: ExtraArtSources = EXTRA_ART): SceneArt {
     return { source: pickScene(art, name), focus: PHASE_SCENE_FOCUS[name] };
   }

   export function streakMedal(days: StreakContract, art: ExtraArtSources = EXTRA_ART): SceneSource {
     return pickScene(art, `streak_${days}`);
   }
   ```

   Foco medido nas artes: em `phase_building` o corpo fica perto de 55% da largura; nas outras três, perto do centro.
   Valores provisórios (AM-D9).

**`src/features/milestones/phaseScene.ts`** (da `milestones-phases`; o arquivo inteiro muda, 17 linhas):

```ts
import type { PhaseScreen } from "@/engine/types";
import {
  CELEBRATION_SCENE_FOCUS,
  EXTRA_ART,
  type ExtraArtSources,
  type PhaseArt,
  phaseArt,
  pickScene,
  type SceneArt,
} from "../illustrations/scenes";

function phaseArtOr(name: PhaseArt, fallback: SceneArt, art: ExtraArtSources): SceneArt {
  const scene = phaseArt(name, art);
  return scene.source !== null ? scene : fallback;
}

function celebration(art: ExtraArtSources): SceneArt {
  return { source: pickScene(art, "celebration"), focus: CELEBRATION_SCENE_FOCUS };
}

/** Background of the phase change screen: the phase's art, then the building art, then the celebration scene. */
export function phaseChangeScene(
  phase: Exclude<PhaseScreen, "after">,
  art: ExtraArtSources = EXTRA_ART,
): SceneArt {
  const building = phaseArtOr("phase_building", celebration(art), art);
  return phase === "building" ? building : phaseArtOr("phase_consolidation", building, art);
}

export function cycleEndScene(art: ExtraArtSources = EXTRA_ART): SceneArt {
  return phaseArtOr("cycle_end", celebration(art), art);
}
```

O tipo local `PhaseSceneArt` sai (AM-D10). `PhaseChangeView` e `CycleEndView` só leem `source` e `focus`, então não
mudam.

**`src/features/milestones/__tests__/phaseScene.test.ts`** (novo): os seis casos da seção 9, com registros falsos
(`{ phase_building: { uri: "b.webp" }, celebration: { uri: "c.webp" } }`).

**`src/features/celebrations/StreakMilestoneView.tsx`** (de `main`, sem edição de outra feature):

No import de `@/ui` (linhas 4-20) entram `CroppedImage`, `type HeroSpace`, `STREAK_MEDAL_SIZE` e `typography`;
`ImageSourcePropType` vem de `react-native`.

```diff
-import { CELEBRATION_SCENE_FOCUS, celebrationScene } from "../illustrations/scenes";
+import {
+  CELEBRATION_SCENE_FOCUS,
+  celebrationScene,
+  streakMedal,
+  WHOLE_IMAGE,
+} from "../illustrations/scenes";
+
+/** Largest medal up to its token size that fits the free space with the number below it. */
+function medalSizeFor({ width, height }: HeroSpace): number {
+  const byHeight = height - typography.display.lineHeight - space[1] - space[4];
+  const byWidth = width - space[4] * 2;
+  return Math.max(0, Math.min(STREAK_MEDAL_SIZE, byHeight, byWidth));
+}
+
+function MedalHero({ medal, contract, space: free }: { medal: ImageSourcePropType; contract: number; space: HeroSpace }) {
+  return (
+    <PopIn durationMs={MEDAL_POP_DURATION_MS} fromScale={MEDAL_POP_FROM_SCALE}>
+      <View style={styles.heroContent}>
+        <CroppedImage source={medal} crop={WHOLE_IMAGE} size={medalSizeFor(free)} />
+        <AppText variant="display" style={styles.number}>{contract}</AppText>
+      </View>
+    </PopIn>
+  );
+}

 export function StreakMilestoneView({ milestone, leaving, onDone }: StreakMilestoneViewProps) {
   const text = useCelebrationText();
+  const medal = streakMedal(milestone.contract);

   return (
     <CelebrationScreen
-      backdrop={
-        <CelebrationBackdrop source={celebrationScene()} focus={CELEBRATION_SCENE_FOCUS} veil="day" />
-      }
-      hero={() => <MilestoneHero contract={milestone.contract} />}
+      backdrop={
+        medal ? null : (
+          <CelebrationBackdrop source={celebrationScene()} focus={CELEBRATION_SCENE_FOCUS} veil="day" />
+        )
+      }
+      hero={(free) =>
+        medal ? (
+          <MedalHero medal={medal} contract={milestone.contract} space={free} />
+        ) : (
+          <MilestoneHero contract={milestone.contract} />
+        )
+      }
```

`typography.display.lineHeight` é 40 (`src/ui/tokens.ts:26`), reexportado por `src/ui/index.ts:47`. O
`MilestoneHero` atual fica como fallback, sem mudança.

**`src/features/today/TodayNotices.tsx`** (compartilhado com ATS):

```diff
-import { extraScene, rescueNoticeScene } from "@/features/illustrations/scenes";
+import { extraScene, phaseArt, rescueNoticeScene } from "@/features/illustrations/scenes";
 ...
   const hardDay = extraScene("hard_day");
+  const foundationScene = phaseArt("phase_foundation");
 ...
         <Notice
           tone="gold"
           eyebrow={t("today.foundation.eyebrow", { last: FOUNDATION_LAST_DAY })}
           title={t("today.foundation.title")}
           body={t("today.foundation.body", { weeks: MINIMAL_VERSION_WEEKS })}
+          leading={
+            foundationScene.source !== null ? (
+              <SceneThumb source={foundationScene.source} focus={foundationScene.focus} size={NOTICE_THUMB_SIZE} />
+            ) : undefined
+          }
         />
```

**`src/features/profile/useProfileOverview.ts`** (sem disputa):

`StreakContract` entra no import de tipos da linha 7 e `keptContract` no import de `@/engine/xp` da linha 8.

```diff
 export interface ProfileOverview {
   ...
   formed: readonly FormedHabit[];
+  /** The current program's contract, once its milestone bonus was paid. */
+  keptContract: StreakContract | null;
 }
 ...
   const { program, quests, weeks, completions } = loaded;
+  const xpEntries = await new XpRepository(db).listByProgram(program.id);
   ...
     formed: formedHabits(quests),
+    keptContract: keptContract(program, xpEntries),
```

**`src/features/profile/ContractMedal.tsx`** (novo):

```tsx
export interface ContractMedalProps {
  contract: StreakContract;
}

/** The medal of the kept contract with its streak, read as one sentence. */
export function ContractMedal({ contract }: ContractMedalProps) {
  const text = useProfileText();
  const medal = streakMedal(contract);

  return (
    <Card style={styles.row}>
      <View style={styles.inner} accessible accessibilityLabel={text.contractA11y(contract)}>
        {medal ? (
          <CroppedImage source={medal} crop={WHOLE_IMAGE} size={PROFILE_MEDAL_SIZE} />
        ) : (
          <View style={styles.flame} {...hiddenFromAccessibility}>
            <FlameIcon color={colors.gold} size={PROFILE_MEDAL_SIZE / 2} />
          </View>
        )}
        <View style={styles.text}>
          <AppText variant="label" tone="muted">{text.contractLabel}</AppText>
          <AppText variant="title">{text.contractValue(contract)}</AppText>
        </View>
      </View>
    </Card>
  );
}
```

Estilos: linha com `gap: space[3]`, `alignItems: "center"`, texto com `flexShrink: 1`; o quadro da chama com
`width` e `height` de `PROFILE_MEDAL_SIZE`, centralizado. A variante de texto exata segue a hierarquia do Perfil
(`ProfileHeader` usa `title` para o nível); o desenvolvedor confere no `/test`.

**`src/features/profile/useProfileText.ts`** (compartilhado com ACI): três membros novos no fim da interface e do
objeto, depois de `formedMeta`:

```ts
  /** "Contract kept": above the kept contract's streak on the profile. */
  contractLabel: string;
  contractValue(days: StreakContract): string;
  contractA11y(days: StreakContract): string;
```

```ts
    contractLabel: t("profile.contract.label"),
    contractValue: (days) => t("profile.contract.value", { days }),
    contractA11y: (days) => t("profile.contract.a11y", { days }),
```

**`app/(tabs)/profile.tsx`** (compartilhado com ACI): import de `ContractMedal` e uma linha depois de
`<ProfileStats … />` (linha 46):

```tsx
      {data.keptContract !== null ? <ContractMedal contract={data.keptContract} /> : null}
```

### 10.7 i18n

`src/i18n/pt-BR.ts`, bloco novo depois de `profile.streak` (fecha na linha 518):

```ts
    contract: {
      label: "Contrato cumprido",
      value: "{{days}} dias seguidos",
      a11y: "Contrato de {{days}} dias seguidos cumprido",
    },
```

`src/i18n/en.ts`, mesmo lugar (depois do `streak` da linha 514):

```ts
    contract: {
      label: "Contract kept",
      value: "{{days}} days in a row",
      a11y: "{{days}}-day streak contract kept",
    },
```

Rodar `/i18n-sync` para conferir a paridade.

### 10.8 Docs

- `assets/README.md` (compartilhado com ATS e ACI): na lista do primeiro parágrafo, acrescentar "as 4 medalhas de
  streak e 3 cenas de fase"; duas linhas novas na tabela de formatos (`Medalha de streak (4)`, 1:1, 616 × 616,
  `extras/streak_<dias>.webp`; `Cena de fase e de fim de ciclo (3)`, 3:2, cerca de 755 × 500,
  `extras/{phase_foundation,phase_building,cycle_end}.webp`); um parágrafo depois do dos retratos dizendo onde cada
  arte aparece, o fallback e que `phase_consolidation` está em `null` até ser refeita; e a contagem do penúltimo
  parágrafo: 66 imagens, cerca de 3,17 MB (2 829 684 + 343 284 B); no limite, cerca de 7,35 MB.
- `docs/SCREENS.md` (compartilhado): linha 95 (`FirstDay`) com "miniatura `phase_foundation` no aviso"; linha 113
  (`Profile`) com "medalha do contrato cumprido"; linha 122 (`StreakMilestone`) com "medalha do contrato, número
  abaixo"; linhas 123 e 124 com a arte de fundo de cada tela e a coluna Spec ganhando `art-milestones`.
- `docs/PENDING.md:323-328`: o "Como" do item `phase_consolidation` ganha o passo de ligação ("copiar para
  `assets/illustrations/extras/` e trocar o `null` de `phase_consolidation` no `EXTRA_ART` pelo import"). Quem edita é
  o `/review`, junto com a AM-P1.
- `AGENTS.md`: N/A (nenhum componente novo).

### 10.9 Ordem de implementação

1. `assets`: copiar as 7 artes (10.1).
2. `engine`: `keptContract`, export, teste. `pnpm test src/engine`.
3. `ui`: dois tokens.
4. `app`: `scenes.ts` + `scenes.test.ts`; `phaseScene.ts` + teste; `StreakMilestoneView`; `TodayNotices`;
   `useProfileOverview`, `useProfileText`, `ContractMedal`, `profile.tsx`.
5. `i18n`: bloco `profile.contract`.
6. Docs (10.8). `pnpm gates`.

Plano de commits sugerido (o `/review` decide):

| # | Commit | Arquivos |
|---|--------|----------|
| 1 | `feat(assets): add streak medal and phase scene art` | 7 `.webp` |
| 2 | `feat(engine): tell when the streak contract was kept` | `contract.ts`, `xp/index.ts`, `contract.test.ts` |
| 3 | `feat(ui): add streak medal sizes` | `tokens.ts` |
| 4 | `feat(app): register streak medals and phase scenes` | `scenes.ts`, `scenes.test.ts` |
| 5 | `feat(app): show phase art behind phase change and cycle end` | `phaseScene.ts`, `phaseScene.test.ts` |
| 6 | `feat(app): show the streak medal on the milestone screen` | `StreakMilestoneView.tsx` |
| 7 | `feat(app): add the foundation scene to its notice` | `TodayNotices.tsx` |
| 8 | `feat(app): show the kept contract medal on the profile` | `useProfileOverview.ts`, `useProfileText.ts`, `ContractMedal.tsx`, `profile.tsx` |
| 9 | `feat(i18n): add kept contract texts` | `pt-BR.ts`, `en.ts` |
| 10 | `docs(docs): document medals and phase scenes` | `assets/README.md`, `docs/SCREENS.md`, `docs/PENDING.md` |
| 11 | `docs(features): art-milestones` | `docs/features/art-milestones/` |

O commit 4 precisa do 1 (o teste do registro reprova import sem arquivo) e dos commits de `scenes.ts` de ATS e ACI.
O 5 precisa do commit da `milestones-phases` que cria `phaseScene.ts`.

### 10.10 Arquivos compartilhados com features sem commit

| Arquivo | Outra feature | Bloco desta feature | Linhas da outra feature que esta altera |
|---------|---------------|---------------------|------------------------------------------|
| `src/features/illustrations/scenes.ts` | ATS, ACI | 7 imports (intercalados pelo Biome), 8 nomes no fim de `EXTRA_ART_NAMES`, 8 entradas no fim de `EXTRA_ART`, bloco no fim do arquivo | linha 2 (import de tipos, ATS: acrescenta `StreakContract`); linha 232 (`WHOLE_IMAGE` passa a `export`, ACI) |
| `src/features/illustrations/__tests__/scenes.test.ts` | ATS, ACI | nomes novos no import (linhas 7-36), `describe` novo no fim | teste das linhas 183-210: título e lista exata do `EXTRA_ART_NAMES` |
| `src/features/milestones/phaseScene.ts` | `milestones-phases` (em revisão) | arquivo reescrito | todas as 17 linhas; se a revisão mexer nele, refazer em cima da versão final |
| `src/features/today/TodayNotices.tsx` | ATS | `const foundationScene`, `leading` do aviso da fundação | linha 4 (import de ATS: acrescenta `phaseArt`) |
| `src/features/profile/useProfileText.ts` | ACI | três membros no fim da interface e do objeto | nenhuma |
| `app/(tabs)/profile.tsx` | ACI | import e uma linha depois de `ProfileStats` | nenhuma |
| `src/ui/tokens.ts` | ATS, ACI, outras | dois tokens depois da linha 276 | nenhuma |
| `src/i18n/pt-BR.ts`, `en.ts` | as quatro | bloco `profile.contract` depois de `profile.streak` | nenhuma |
| `assets/README.md` | ATS, ACI | duas linhas de tabela, um parágrafo | primeiro parágrafo (lista das artes) e penúltimo (contagem e peso) |
| `docs/SCREENS.md` | ACI, `milestones-phases` | - | linhas 95, 113, 122, 123, 124 |
| `docs/PENDING.md` | ATS, ACI, `milestones-phases` | - | item das linhas 323-328 |

`ProfileHeader.tsx` não é tocado (AM-D5), apesar de estar no `contends_on` da spec.

## Pendências manuais

- **AM-P1. Conferir no iPhone a medalha, as cenas das fases e a miniatura da fundação** (origem `art-milestones`;
  quando: na primeira abertura no Expo Go da versão com esta feature). Por quê: o navegador não mede a nitidez numa
  tela 3x nem o VoiceOver. Como: abrir o Perfil com contrato cumprido e conferir a medalha nítida e o VoiceOver
  lendo só a frase; abrir a Hoje num dia da fundação e conferir a miniatura; a tela do marco e as de fase só aparecem
  no momento real (o marco ao fechar o dia do contrato; a construção no Dia 22). Sem isso: risco de medalha
  borrada ou de leitor de tela anunciando imagem. Para conferir: a medalha e as cenas sem serrilhado, e o VoiceOver
  sem "imagem".
- **AM-P2. Ligar `phase_consolidation` quando a arte for refeita.** Não é item novo: entra como passo no item que
  já existe (`docs/PENDING.md:323-328`), conforme 10.8.

O `/review` copia a AM-P1 para `docs/PENDING.md` e acrescenta o passo da AM-P2 no item existente.

## Pós-entrega

- O Expo Go pega a mudança sozinho; sem módulo nativo novo, sem permissão nova.
- Sem migration, sem backup antes.
- Rollback: reverter os commits volta às telas de hoje; nenhum dado gravado muda.

## Perguntas em aberto

| # | Pergunta | Adotada | Descartada | Por quê |
|---|----------|---------|------------|---------|
| AM-Q1 | O número do marco vai sobre a medalha ou abaixo? | Abaixo, em Unbounded dourado (AM-D1) | Sobre a medalha, como a chama do artboard | A medalha tem a chama no centro; o número por cima brigaria com o desenho. Recomendação da spec |
| AM-Q2 | Esperar a fatia 2 da `milestones` ou partir a spec? | Corte inteiro agora | Esperar; ou fazer só medalha e fundação | A fatia 2 está no working tree e deixou `phaseScene.ts` como gancho. Custo: o commit 5 depende da `milestones-phases` ser commitada antes |
| AM-Q3 | O que fazer com `phase_consolidation`, que saiu com uma faixa sobre os olhos? | Entrada `null`, sem copiar o arquivo; a consolidação usa `phase_building` (AM-D3) | Copiar e ligar a arte com defeito; copiar sem ligar | Segue o `docs/PENDING.md`. Copiar sem ligar reprova no teste do registro. Quando a arte vier, a troca é uma linha |
| AM-Q4 | A tela do marco mantém a cena `celebration` atrás da medalha? | Não: fundo liso, sem brilho (AM-D2) | Manter a cena e o `CelebrationGlow` | O artboard não tem cena. O fundo quase preto da medalha some no fundo do app, mas viraria um quadrado visível sobre a cena ou o brilho. Mesmo padrão da tela de nível |
| AM-Q5 | O que é "contrato cumprido" no Perfil? | Bônus do marco do contrato no livro de XP do programa atual (AM-R1) | Maior streak do programa ≥ contrato (regra nova); coluna nova em `programs` (migration) | Usa o fato que o motor já grava, sem regra nem migration. Desfazer o dia que pagou o bônus tira a medalha, e isso é coerente com o XP |
| AM-Q6 | Onde a medalha entra no Perfil? | Linha própria entre a sequência e os pilares (AM-D5) | No cabeçalho, ao lado do selo da classe; dentro do tile "Sequência" | O cabeçalho é disputado com a ACI e já aperta a 375 pt; o tile não tem espaço para a imagem. O artboard não desenha medalha |
| AM-Q7 | O Perfil mostra a medalha de ciclos anteriores? | Não: só a do programa atual | Mostrar a última medalha de qualquer programa | O PRODUCT-SPEC zera o contrato no ciclo seguinte; guardar medalhas é a galeria (v2, fora do corte) |
| AM-Q8 | Medalha que falha ao carregar | Quadrado liso do `CroppedImage`, como os retratos (AM-D6) | Componente novo com a chama de fallback | Mesmo comportamento aceito em ATS e ACI; evita componente novo para um caso raro com arquivo empacotado |
| AM-Q9 | Cada arte ganha rótulo de acessibilidade? | Não: decorativas, escondidas (AM-D7) | Rótulo por arte em pt-BR e en | Mesma decisão de ATS-Q4 e ACI-Q2; o texto ao lado já diz o mesmo |
| AM-Q10 | Tamanho máximo da medalha na tela do marco | `STREAK_MEDAL_SIZE = 200`, provisório | 220 (rosto da tela de nível); 160 (largura da chama do artboard) | Fica entre os dois e encolhe no SE. O `/test` ajusta olhando a tela |
| AM-Q11 | Foco das cenas de fase | Centro, 30%; `phase_building` em x 0,55 (AM-D9) | Copiar os 62% do artboard do `CycleEnd` | O artboard usa outra cena (`sc-sun`); o foco vem da posição do personagem em cada arte e é conferido no AM-T13 |

Nenhuma pergunta propõe mudança no `PRODUCT-SPEC.md` ou na `KNOWLEDGE-BASE.md`.
