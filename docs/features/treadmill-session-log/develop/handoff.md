# Handoff: registro da sessão da esteira (fatia 2)

Rodada autônoma do `/cycle`, sem commit. Base: snapshot `after-language-toggle-fix`; os arquivos desta feature saem
de `.context/feature-diff.sh after-language-toggle-fix --stat`. Nenhuma decisão do plano estava errada; os desvios
abaixo são de forma, não de regra.

## Blueprint → arquivos

| Camada | Arquivos |
|--------|----------|
| engine | `src/engine/types.ts` (`SessionEntry`, `SESSION_ENTRY_KINDS`, `SessionRecord`, `SessionLogView`, `QuestDetail.sessionLog`), `src/engine/errors.ts` (campo `"session"`), `src/engine/constants.ts` (faixas `SESSION_LOG_*`, `SESSION_GOAL_DISTANCE_FACTOR`), `src/engine/progression/session.ts` (novo), `src/engine/progression/index.ts`, `src/engine/insight/quest.ts`; testes `src/engine/__tests__/sessionLog.test.ts` (novo) e `questScreens.test.ts` |
| data | `src/data/migrations/0010_quest_sessions.ts` (nova), `src/data/migrations/index.ts`, `src/data/mappers/sessionMapper.ts` (novo), `src/data/repositories/SessionRepository.ts` (novo), `src/data/repositories/CompletionRepository.ts`, `src/data/backup/schema.ts`, `validate.ts`, `upgrade.ts`; testes `SessionRepository.test.ts` (novo), `CompletionRepository.test.ts`, `migrations.test.ts`, `backupFormat.test.ts`, `BackupRepository.test.ts`, `backupFixtures.ts` |
| ui | `src/ui/numberText.ts`, `src/ui/components/NumberField.tsx`, `src/ui/components/Sheet.tsx`, `src/ui/components/SegmentBar.tsx`; teste `src/ui/__tests__/numberField.test.ts` |
| app | `src/features/today/useQuestActions.ts` (`logSession`, `QuestSaved` `session`), `src/features/quest/useQuestDetail.ts`, `useQuestDetailText.ts` (`sessionGoal`, `sessionEntry`), `useSessionLogDraft.ts` (novo), `SessionLogCard.tsx` (novo), `SessionLogSheet.tsx` (novo), `app/quest/[questId]/index.tsx` |
| i18n | `src/i18n/pt-BR.ts` e `src/i18n/en.ts`: `common.decimalSeparator` e a árvore `quest.session.*` |
| docs | `docs/SCREENS.md` (linha `QuestDetail`, linha nova `SessionLogSheet`, linha da spec na tabela de 2026-11-16), `docs/PENDING.md` (SL-P1 a SL-P3) |

`health` e `assets` não mudam.

## Regras do motor

Teste em `src/engine/__tests__/sessionLog.test.ts`, salvo indicação. O arquivo tem 37 testes
(`pnpm exec vitest run src/engine/__tests__/sessionLog.test.ts` → 37 passed).

| Regra | Constante | Teste |
|-------|-----------|-------|
| SL-R1 conta pelo tempo ou pela distância | `MINUTES_PER_HOUR`, `GOAL_ROUNDING_TOLERANCE` | "SL-R1: 2 km com meta de 15 min a 4,5 km/h conta" (o sinal de pronto da spec, também por `planSessionLog` → `complete`), "15 min a 3,0 km/h conta pelo tempo", "12 min a 6,0 km/h (1,2 km) conta pela distância", "12 min a 5,5 km/h (1,1 km em ponto flutuante) conta", "12 min a 5,0 km/h (1,0 km) não conta", "1,0 km só de distância não conta…", "o registro só de distância não conta pelo tempo" |
| SL-R2 meta do dia | sem constante nova | "SL-R2: semana 2, 10 min a 4,5 km/h conta", "semanas 1 a 3, 0,75 km conta e 0,7 km não conta", "dia difícil na semana 8 aceita 0,75 km com meta cheia de 30 min" |
| SL-R3 distância como a tela mostra (provisória) | `SESSION_GOAL_DISTANCE_FACTOR` | "SL-R3: 1,1 km conta com meta de 1,125 km", "0,75 km conta com meta de 0,75 km (a tela mostra 0,8)", "1,09 km não conta…", "a distância comparada é a menor…" |
| SL-R4 faixas (provisórias) | `SESSION_LOG_MINUTES_MIN/MAX`, `SESSION_LOG_SPEED_KMH_MIN/MAX`, `SESSION_LOG_SPEED_DECIMALS`, `SESSION_LOG_DISTANCE_KM_MIN/MAX`, `SESSION_LOG_DISTANCE_DECIMALS` | "SL-R4: 0 min é inválido", "4,55 km/h é inválido", "2,35 km é válido", "50,01 km é inválido", "planSessionLog com registro inválido lança INVALID_PROGRESS_INPUT" e mais 4 |
| SL-R5 conclui, troca, grava ou desfaz | `SessionLogChange` | os quatro "SL-R5: …" do plano e "a conclusão de outro dia não conta como feita" |
| SL-R6 sem XP próprio, sem mexer na rampa | sem constante | sem teste novo, como o plano previa. `grep -rln quest_sessions src` (fora dos testes) só acha arquivos de `src/data`: migration, mapper, repositório e backup; `planCompletion`, `reviewWeek`, `questStreak` e `carriedGoal` não recebem registro |
| SL-R7 dia difícil conclui como mínima | `planCompletion` como hoje | "SL-R7: dia difícil, registro de 30 min conclui e planCompletion marca minimal" (metade do XP) |
| SL-R8 só hoje e ontem, só quest com sessão | `EDITABLE_PAST_DAYS` (existente) | "SL-R8: ontem aceita o registro", "anteontem lança o erro de dia não editável", "quest sem meta de sessão lança INVALID_PROGRESS_INPUT quest", "dia em que a esteira não está agendada…" |
| SL-R9 toque único continua concluindo | sem mudança no motor | a verificar no `/test` (SL-T5) |
| SL-R10 desfazer apaga o registro (provisória) | sem constante | `src/data/__tests__/CompletionRepository.test.ts`: "SL-R10: undo sem sessão apaga o registro do dia" e "SL-R10: undo de outra quest não apaga o registro da esteira" |

`questDetail` devolve o registro: `questScreens.test.ts`, "questDetail devolve o registro da esteira com met" e "sem
registro, ou numa quest sem meta de sessão, sessionLog é null".

## Schema

- Migration nova `0010_quest_sessions`: tabela `quest_sessions` com `UNIQUE (program_id, quest_id, date)`, `CHECK` das
  duas formas, `ON DELETE CASCADE` para `programs` e índice `quest_sessions_program_date`. Só cria; nenhuma linha
  existente muda. Instrumento: `migrations.test.ts` (35 passed), com "aplica a 0010 sobre um banco na versão 9 com
  programa gravado sem mexer nele" (programas, conclusões e quantidades iguais antes e depois), "o CHECK da 0010
  recusa…" e "apagar o programa leva os registros de sessão junto".
- Backup no formato 10. `quest_sessions` entra em `BACKUP_TABLES` entre `quest_amounts` e `xp_ledger`, com faixas
  derivadas das constantes do motor (× `SPEED_DECI_PER_KMH`, × `METERS_PER_KM`) e `rowCheck: isSessionRowShape`. O
  passo `9` de `BACKUP_UPGRADES` acrescenta `quest_sessions: []`. Instrumento: `backupFormat.test.ts` (78 passed) e
  `BackupRepository.test.ts` (38 passed), com ida e volta nas duas formas e import do formato 9 sem sessões.

## Códigos de erro

Nenhum novo. Registro fora da faixa usa `INVALID_PROGRESS_INPUT` com `field: "session"`; `errors.INVALID_PROGRESS_INPUT`
já existe nos dois idiomas. As chaves novas estão em pt-BR e en; a paridade passa dentro de `pnpm gates`.

## Desvios em relação ao plano

1. `useSessionLogDraft` devolve `fields` (um objeto com os três valores) em vez de três propriedades soltas e não tem
   `reset()`. A tela monta a folha só enquanto ela está aberta (`sessionOpen && editable`), então cada abertura
   começa do registro do dia ou da sessão do dia. O efeito é o mesmo; evita um `useEffect` de reset.
2. `SegmentBar` ganhou `accessibilityLabel` opcional, para a chave `quest.session.sheet.modesA11y` nomear o grupo.
   Sem a prop, nada muda.
3. `Sheet` com `avoidKeyboard`: a raiz virou `KeyboardAvoidingView` com `enabled={avoidKeyboard}`, em vez de trocar o
   tipo do componente raiz. Sem a prop ele fica desligado.
4. O `NumberField` com casas decimais troca o separador digitado pelo do idioma ("4.5" em pt-BR aparece "4,5"). O
   plano mandava formatar com o idioma só o valor vindo de fora; aplicar também ao que se digita deixa o campo
   coerente com o SL-T7.
5. O texto de erro dos campos da folha é a própria dica da faixa, em vermelho. O plano não tinha chave de erro para
   esses campos.
6. Chaves com texto diferente do plano: `quest.session.logA11y` ("Registrar a sessão de {{quest}}"), en `short`
   ("Below the goal of {{goal}}"); `quest.session.editA11y` é nova, para o botão "Editar registro".
7. Durante a gravação, a alternância de modo ignora o toque em vez de aparecer desligada (a `SegmentBar` não tem
   estado desligado). Na prática a folha fecha ao salvar, como a `SkipSheet`.

## Decisões em aberto

As perguntas SL-Q1 a SL-Q7 do plano continuam como estão, com a opção adotada. Uma observação para o `/review`: pelo
SL-D7, concluir com um toque sem registro mantém um registro abaixo da meta já gravado, e o card mostra "Abaixo da
meta" ao lado da quest feita. É o que o plano decidiu; vale olhar se fica estranho na tela.

## Validação

- `pnpm gates` (Biome, `tsc --noEmit` e Vitest): Biome com 505 arquivos e nenhum erro, typecheck limpo, 96 arquivos
  de teste e 2302 testes passando.
- Por arquivo desta feature (`--reporter=verbose`): `sessionLog` 37, `questScreens` 46, `SessionRepository` 6,
  `CompletionRepository` 33, `migrations` 35, `backupFormat` 78, `BackupRepository` 38, `numberField` 11.
- Smoke local, que não conta como validação: subi o `pnpm web` na porta 8081, que estava livre (PID guardado e
  encerrado no fim; `lsof -ti tcp:8081` vazio depois). O bundle web completo compilou (HTTP 200) com
  `SessionLogSheet` e `quest_sessions` dentro, e o app abriu na tela de boas-vindas em en. Não percorri o
  questionário até a esteira. Nenhum screenshot gravado.

## A verificar no `/test`

- SL-T1 a SL-T11 do plano, nos dois viewports e nos dois idiomas. Nenhum foi percorrido nesta etapa.
- A folha monta e rola no iPhone SE (375 × 667) nos dois modos (SL-T8).
- O `inputmode="decimal"` aparece no DOM do campo de velocidade e de distância, e o de tempo continua `numeric` (SL-T7).
- Os campos de altura e peso da B8 continuam aceitando só inteiros. Repro: questionário até B8, digitar "1,75" na
  altura e ver "175".
- A `SkipSheet` e as outras folhas abrem e fecham como antes, agora com a raiz em `KeyboardAvoidingView` desligado.
  Repro: Hoje → pular uma quest; Hoje → selo de energia.
- Toque duplo no Salvar conclui uma vez só (SL-T10).
- A `0010` roda no `expo-sqlite` do navegador sobre um banco já existente na versão 9. Repro: abrir o app com o
  programa da rodada anterior e ver a Hoje carregar sem erro de boot.

## Pendências manuais novas

Já gravadas em `docs/PENDING.md`: exportar backup antes da `0010` (SL-P1), abrir a versão nova no Expo Go e conferir
que o registro sobrevive a reabrir (SL-P2) e conferir no iPhone o teclado decimal, a folha subindo com o teclado e o
VoiceOver (SL-P3).
