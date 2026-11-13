# Handoff: medalhas de streak e cenas das fases

Implementação do plano `analyze/plan.md`, numa rodada autônoma do `/cycle`. Nada foi commitado nem preparado no
índice.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou |
|--------|---------|-------------|
| `assets` | `assets/illustrations/extras/{streak_7,streak_14,streak_30,streak_50,phase_foundation,phase_building,cycle_end}.webp` | 7 cópias de `docs/design/scenes/extras/`, sem recompressão. `cmp` sem diferença nas 7; somam 343 284 B. `phase_consolidation.webp` não foi copiado |
| `engine` | `src/engine/xp/contract.ts` | `keptContract(program, xpEntries)` no fim do arquivo; `XpEntry` no import de tipos |
| `engine` | `src/engine/xp/index.ts` | `keptContract` no export do `./contract` |
| `engine` | `src/engine/__tests__/contract.test.ts` | bloco `contrato cumprido (AM-R1)` com os cinco casos do plano |
| `ui` | `src/ui/tokens.ts` | `STREAK_MEDAL_SIZE = 200` e `PROFILE_MEDAL_SIZE = 56`, logo depois de `MEDAL_HALO_OPACITY` |
| `app` | `src/features/illustrations/scenes.ts` | 7 imports, 8 nomes em `EXTRA_ART_NAMES`, 8 entradas em `EXTRA_ART` (`phase_consolidation: null`), `WHOLE_IMAGE` exportado, bloco final com `PhaseArt`, `PHASE_SCENE_FOCUS`, `phaseArt` e `streakMedal` |
| `app` | `src/features/illustrations/__tests__/scenes.test.ts` | imports novos, lista exata do `EXTRA_ART_NAMES` e bloco `medalhas de streak e cenas das fases` |
| `app` | `src/features/milestones/phaseScene.ts` | reescrito com a cadeia de fallback; o tipo local `PhaseSceneArt` saiu |
| `app` | `src/features/milestones/__tests__/phaseScene.test.ts` | novo, 8 casos |
| `app` | `src/features/celebrations/StreakMilestoneView.tsx` | `medalSizeFor` e `MedalHero`; com a medalha, fundo `null`; sem ela, o herói e a cena de antes |
| `app` | `src/features/today/TodayNotices.tsx` | miniatura `phase_foundation` no aviso da fundação, só quando a arte existe |
| `app` | `src/features/profile/useProfileOverview.ts` | lê `listByProgram(program.id)` e devolve `keptContract` |
| `app` | `src/features/profile/useProfileText.ts` | `contractLabel`, `contractValue`, `contractA11y` |
| `app` | `src/features/profile/ContractMedal.tsx` | novo |
| `app` | `app/(tabs)/profile.tsx` | import e a linha do `ContractMedal` depois de `ProfileStats` |
| `i18n` | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | bloco `profile.contract` depois de `profile.streak` |
| docs | `assets/README.md`, `docs/SCREENS.md` | ver "Linhas de outras features" |

`docs/PENDING.md` não foi tocado: o plano (10.8 e "Pendências manuais") deixa a AM-P1 e o passo da AM-P2 para o
`/review`.

## Linhas de outras features que esta alterou

Todas previstas no plano (10.10). Nenhuma outra linha alheia mudou.

- `scenes.ts`, linha 2 (import de tipos, da `art-today-states`): ganhou `StreakContract`.
- `scenes.ts`, `const WHOLE_IMAGE` (da `art-character-identity`): passou a `export const WHOLE_IMAGE`.
- `scenes.ts`, bloco de imports: as 7 linhas novas entraram intercaladas, na ordem do Biome. Só inserção.
- `scenes.test.ts`, teste da lista exata do `EXTRA_ART_NAMES` (da `art-character-identity`): o título passou a citar
  "as medalhas e as fases" e a lista ganhou os 8 nomes no fim.
- `phaseScene.ts` (da `milestones-phases`): o arquivo inteiro. Antes de reescrever, conferi que era a versão final
  dela: a `milestones-phases` está com `test` em `done` e o arquivo tinha as 17 linhas descritas no plano.
- `TodayNotices.tsx`, linha 4 (import da `art-today-states`): ganhou `phaseArt`.
- `assets/README.md`: o primeiro parágrafo (lista das artes) e a contagem do penúltimo parágrafo, agora 66 imagens,
  cerca de 3,17 MB (`find … -exec stat` somou 3 172 968 B) e cerca de 7,35 MB no limite de peso.
- `docs/SCREENS.md`: linhas `FirstDay`, `Profile` (da `art-character-identity`), `StreakMilestone`, `PhaseChange` e
  `CycleEnd` (da `milestones-phases`), com a arte de cada tela e `art-milestones` na coluna Spec.

## Regras do motor implementadas

| Regra | Constante | Teste |
|-------|-----------|-------|
| AM-R1: o contrato está cumprido quando o livro de XP do programa tem a entrada `streak_milestone` com `streakDays` igual ao contrato (PRODUCT-SPEC § Streaks › Contrato; `xp.ts`, `dayBonusXp`) | nenhuma nova; usa `StreakContract` | `src/engine/__tests__/contract.test.ts` › `contrato cumprido (AM-R1)`, 5 casos |

A função só lê os parâmetros, sem `now`. As fixtures `life-reset-run-1/2` não mudaram.

## Schema

Nenhuma migration. O Perfil passou a chamar `XpRepository.listByProgram`, que já existia. Backup e dados gravados
não mudam.

## Códigos de erro e i18n

Nenhum `errors.<CODE>` novo. Três chaves em `profile.contract` (`label`, `value`, `a11y`) nos dois idiomas, com o
mesmo `{{days}}`. `pnpm exec vitest run src/i18n`: 9 arquivos, 52 testes passando, paridade incluída.

## Desvios do plano

1. **Texto de destaque do Perfil em `heading`, não em `title`.** O plano deixou a variante para o desenvolvedor
   conferir. `title` é Unbounded 24; numa largura de 375 pt sobram cerca de 243 pt para o texto ao lado da medalha, e
   "14 days in a row" nessa fonte larga corre o risco de quebrar. `heading` (18) é o degrau seguinte da escala. O
   `/test` confere no iPhone SE.
2. **`ContractMedal` sem o `View` interno extra.** O `Card` recebe os filhos direto e a linha acessível (`row`) é o
   único `View` dentro dele. O comportamento é o do plano: uma frase só para o leitor de tela, imagem escondida.
3. **Comparação com `!== null` em vez de verdade/falso** na tela do marco e no Perfil. No app nativo, a imagem
   importada é um número de asset; `!== null` não depende de esse número ser diferente de zero.
4. **Testes do registro atual imunes ao fallback.** Em `phaseScene.test.ts`, os casos "no registro atual" comparam com
   `EXTRA_ART.phase_consolidation ?? EXTRA_ART.phase_building ?? EXTRA_ART.celebration` (e o equivalente no fim do
   ciclo). Se alguém trocar uma entrada por `null` para testar o fallback, o teste continua valendo. Não acrescentei
   teste fixando `phase_consolidation` em `null`, porque ele teria de ser apagado no dia em que a arte for refeita; o
   teste genérico do registro já reprova arquivo presente com entrada `null`.

Nenhuma decisão do plano estava errada.

## Decisões em aberto e bloqueios

Nenhum bloqueio. Seguem provisórios, para o `/test` ajustar olhando a tela: `STREAK_MEDAL_SIZE = 200` (AM-Q10) e o
foco das cenas de fase em `PHASE_SCENE_FOCUS` (AM-Q11; `phase_building` em x 0,55).

O commit 5 do plano (`phaseScene.ts` e o teste) depende do commit da `milestones-phases` que cria o arquivo; o 4
(`scenes.ts`) depende dos commits de `scenes.ts` da `art-today-states` e da `art-character-identity`.

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm exec vitest run src/engine/__tests__/contract.test.ts` | 15 passed (5 novos) |
| `pnpm exec vitest run src/features/illustrations/__tests__/scenes.test.ts` | 40 passed |
| `pnpm exec vitest run src/features/milestones/__tests__/phaseScene.test.ts` | 8 passed |
| `pnpm check` | saída 0; 445 arquivos; 1 info em `src/engine/questionnaire/upgrade.ts:25`, que não é desta feature |
| `pnpm typecheck` | saída 0 |
| `pnpm gates` | saída 0; 73 arquivos de teste, 1553 testes passando |

Smoke local, só para desbloquear: `expo start --web --port 8092` (porta livre antes, PID guardado e encerrado no fim,
porta livre depois). O bundle web completo compilou com HTTP 200 e contém `streak_14`, `phase_building`, `cycle_end`,
`phase_foundation`, `ContractMedal` e `keptContract`. Isso só mostra que o bundle monta; nenhuma tela foi aberta.

## A verificar no `/test`

Nenhum comportamento de tela foi medido. Todos os fluxos AM-T1 a AM-T13 do plano (seção 10) ficam para o `/test`,
em especial:

- AM-T1 e AM-T2: a medalha grande e centrada, o número em Unbounded dourado abaixo e o fundo liso. Repro: contrato
  14, 13 dias anteriores com pelo menos 80% inseridos por SQL e o 14º concluído pela tela.
- AM-T3 e AM-T10: com `streak_14`, `phase_building` e `cycle_end` trocados por `null` no registro, cada tela volta à
  chama com a cena `celebration`.
- AM-T4 a AM-T6: a linha "Contrato cumprido · 14 dias seguidos" entre os tiles e os pilares, o leitor de tela lendo
  só a frase e a linha sumindo ao desmarcar a quest que fechou o 14º dia.
- AM-T7 a AM-T9: `phase_building` atrás da construção e da consolidação e `cycle_end` no fim do ciclo, com o
  personagem visível acima do texto.
- AM-T11: miniatura de 56 pt no aviso da fundação nos Dias 1 e 21, e o aviso ausente no Dia 22.
- AM-T12: no iPhone SE e em inglês, a medalha cabendo no herói sem cortar o número e a linha do Perfil sem corte
  (confere o desvio 1).
- AM-T13: foco das cenas; se o rosto sair do quadro, ajustar `PHASE_SCENE_FOCUS`.

## Pendências manuais

- **AM-P1** (nova, o `/review` copia para `docs/PENDING.md`): conferir no iPhone a nitidez da medalha, das cenas e da
  miniatura numa tela 3x, e o VoiceOver lendo só a frase do Perfil.
- **AM-P2** (passo num item existente): no item "Refazer a cena `phase_consolidation`" do `docs/PENDING.md`, acrescentar
  copiar o arquivo para `assets/illustrations/extras/` e trocar o `null` de `phase_consolidation` no `EXTRA_ART` pelo
  import.
