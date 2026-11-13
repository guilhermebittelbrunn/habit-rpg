# Handoff: ícone, abertura e texto das notificações

Implementação do plano `analyze/plan.md`, feita numa rodada autônoma do `/cycle`, sem perguntas ao usuário. Nada foi
commitado e nenhuma branch foi criada. Os IDs (`AIS-D`, `AIS-R`, `AIS-Q`, `AIS-P`) são os do plano.

## Blueprint → arquivos

| Camada | Arquivo | O que mudou | Compartilhado com outra feature? |
| --- | --- | --- | --- |
| engine | `src/engine/types.ts` | campo `minimal` no `ReminderItem` | sim, só o bloco do `ReminderItem` |
| engine | `src/engine/reminders/schedule.ts` | `minimal: isMinimalPhase(input, scheduled)` | não |
| engine | `src/engine/__tests__/reminders.test.ts` | 4 testes novos e `minimal: true` no `toEqual` do resgate da água | não |
| ui | `src/ui/icons/flamePath.ts` (novo) | `FLAME_PATH` | não |
| ui | `src/ui/icons/QuestIcons.tsx` | `FlameIcon` usa `FLAME_PATH` (import e o `d`) | sim, o `MinusIcon` no fim é de outra feature |
| ui | `src/ui/appMark.ts` (novo) | `APP_MARK_SIZE`, `APP_MARK_RADIUS`, `APP_MARK_ICON_SIZE`, `APP_MARK_SHADE_OPACITY` | não |
| ui | `src/ui/components/AppMark.tsx` (novo) | a marca da abertura | não |
| ui | `src/ui/index.ts` | 3 linhas de export (`appMark`, `components/AppMark`, `icons/flamePath`) | sim, as remoções de `CharacterFigure` e `SceneSky` são de outra feature |
| ui | `src/ui/__tests__/appIcon.test.ts` (novo) | tamanho dos PNG, cores, sombra, chama e `app.json` | não |
| assets | `assets/icon.svg` (novo), `assets/icon.png`, `assets/favicon.png` | ícone vetorial e os dois PNG gerados com `sips` | não |
| assets | `assets/README.md` | seção nova "Ícone do app" no fim do arquivo | sim, o resto do diff é de outras features |
| app | `src/features/app/BootLoading.tsx` | abertura do artboard `Splash` no lugar do `ActivityIndicator` | não |
| app | `src/features/reminders/reminderRequests.ts` | corpo do lembrete com `minimalAction`; resgate com `count` | não |
| i18n | `src/i18n/pt-BR.ts`, `src/i18n/en.ts` | `boot.programDays_one/_other`; `notifications.rescue.body_one/_other` no lugar de `body`; `minimalAction` em 21 quests | sim, só esses três blocos |
| i18n | `src/i18n/__tests__/reminderTexts.test.ts` | fixtures com `minimal`, textos novos, 3 casos novos | não |
| i18n | `src/i18n/__tests__/plurals.test.ts` | plural do resgate da notificação e da abertura | não |
| docs | `docs/SCREENS.md` | linha do `Splash` (§ 6. Sistema) | sim, só essa linha |
| docs | `docs/design/README.md` | linha `#b34a00` na tabela de cores | sim, só essa linha |
| claude | `AGENTS.md` | item "Abertura" em § Design system, antes de "Componente novo reaproveitável" | sim, só esse item |

`app.json`, `package.json` e `app/_layout.tsx` não mudaram. Nenhuma dependência nova.

Para o plano de commits: em todos os arquivos marcados como compartilhados, use `git add -p` só com os blocos acima.
Os commits 6 (`reminderRequests.ts`) e 7 (i18n) do plano continuam dependentes: o 6 lê chaves que o 7 cria.

## Regras do motor

| Regra | Constante | Teste |
| --- | --- | --- |
| AIS-R1: o lembrete marca `minimal: true` quando a meta do dia é a versão mínima (quest com `minimalVersion`, fora do sono, semana 1 a 3 dela). Origem: PRODUCT-SPEC § Progressão semanal, "Semanas 1–3, só a versão mínima", e § Lembretes | `MINIMAL_VERSION_WEEKS` (existente) | `reminders.test.ts`: "lembrete diário nas semanas 1 a 3 pede a versão mínima", "quest de sono não pede a versão mínima", "quest sem versão mínima no catálogo fica com a ação", "resgate depois da semana 3 não pede a versão mínima"; e o `toEqual` de "duas faltas seguidas agendam o resgate…" com `minimal: true` |
| AIS-R2: o corpo do lembrete diário é a frase se–então com a meta do dia. Origem: PRODUCT-SPEC § Progressão › Lembretes | (texto, sem constante) | `reminderTexts.test.ts`: "lembrete diário nas semanas 1 a 3 traz a versão mínima na frase" (pt-BR e en), "lembrete diário de quest sem versão mínima no catálogo fica com a ação", "toda quest com versão mínima no catálogo tem a ação mínima nos dois idiomas, e só elas" |

Nenhum `now` novo no motor: `isMinimalPhase` já era puro e recebe o `ProgramState` que o `ReminderScheduleInput`
estende. As fixtures `life-reset-run-1/2` não passam por `reminderSchedule` e não mudaram.

## Schema

Nenhuma migration. `ReminderItem` não é gravado; os lembretes agendados no aparelho são substituídos na próxima
sincronização (`scheduler.replaceAll`).

## Códigos de erro

Nenhum `EngineError` novo, nenhuma chave `errors.<CODE>` nova. As chaves novas existem nos dois idiomas:
`parity.test.ts` passa e o `reminderTexts.test.ts` confere `minimalAction` contra o `QUEST_CATALOG` em pt-BR e en.

## Desvios em relação ao plano

1. **Constantes da marca em `src/ui/appMark.ts`, não no `tokens.ts`.** O `tokens.ts` está em revisão por outra
   feature nesta rodada e não podia ser editado. As quatro constantes têm os mesmos nomes e valores do plano (§10.9)
   e saem pelo `src/ui/index.ts`. O `/review` pode movê-las para o `tokens.ts` depois; o `appIcon.test.ts` e o
   `AppMark` importam de `../appMark`.
2. **A chama do `AppMark` é o `FlameIcon` dentro de um `View`, centrado pela caixa de 24, não um `G` com `scale`.**
   É o mesmo posicionamento do artboard (caixa de 64 centrada no quadrado). Por isso `FLAME_VIEWBOX_SIZE` não foi
   criada. No `icon.svg`, a chama continua centrada pelo desenho (translate 239 285, scale 22,75), como o plano
   pedia. A diferença entre os dois é de poucos pixels na vertical.
3. **Correção encontrada no smoke:** no web, o `<svg>` da chama sem `View` ficava por baixo do `<svg>` do fundo, que
   tem `position: absolute`, e a chama sumia. O `View` em volta resolve, porque o react-native-web dá
   `position: relative` a todo `View`. Há um comentário de uma linha no código explicando isso.
4. **Tipo da chave `minimalAction`.** O i18next deste repo é tipado pelo dicionário (`src/i18n/i18next.d.ts`), e
   `` `quests.${questId}.minimalAction` `` não compila porque 11 quests não têm a chave. O `reminderRequests.ts`
   ganhou o tipo `MinimalActionQuestId` (derivado do `Dictionary`) e a função `minimalAction`, que estreita o
   `questId` com um cast. Isso é seguro porque o motor só marca `minimal` em quest com versão mínima e o teste de
   cobertura reprova quest com versão mínima sem a chave.
5. **O favicon que o `pnpm web` serve é um `.ico`, não o PNG de 48.** `GET /favicon.ico` devolveu
   `image/x-icon` com 16 × 16 e 32 × 32 (medido com `curl` e `file`). O Expo gera o `.ico` a partir do
   `favicon.png`. O critério F3 do plano ("devolve 48 × 48") precisa ser lido como "devolve o ícone da chama".

Nenhuma decisão do plano estava errada.

## Decisões em aberto e bloqueios

- AIS-Q1 a AIS-Q5 seguem como o plano adotou. Nada bloqueou a implementação.
- Desvio 1: mover `APP_MARK_*` para o `tokens.ts` quando a revisão da `art-milestones` liberar o arquivo, ou manter
  o módulo próprio. Adotado: módulo próprio, menor raio nesta rodada.
- O `appIcon.test.ts` não compara os PNG com o SVG. Esquecer de gerar os PNG de novo depois de mudar o SVG passa no
  teste; o `assets/README.md` registra isso.

## Validação

`pnpm gates`, rodado no fim, depois da última edição de código:

```
Checked 449 files in 369ms. No fixes applied.
Found 1 info.
> tsc --noEmit            (sem erro)
 Test Files  74 passed (74)
      Tests  1568 passed (1568)
```

O "1 info" do Biome é `lint/complexity/useIndexOf` em `src/engine/questionnaire/upgrade.ts:25`, arquivo que esta
feature não toca.

Testes da feature (`pnpm exec vitest run` com os cinco arquivos): `reminders.test.ts`, `appIcon.test.ts`,
`reminderTexts.test.ts`, `plurals.test.ts` e `parity.test.ts`, 58 passed.

Arquivos gerados:

- `sips -g pixelWidth -g pixelHeight assets/icon.png assets/favicon.png`: 1024 × 1024 e 48 × 48, com canal alfa.
  Pesos: 882 308 bytes e 3 058 bytes.
- Pixels do `icon.png` (convertido para BMP com `sips` e lido byte a byte): canto superior esquerdo `#FC6A00`, canto
  inferior direito `#B44D02`, ponto (512, 560) na chama `#0C0A08`.

Smoke local (só para seguir, não é validação): `expo start --web --port 8092`, com as requisições `.ttf` seguradas
por CDP para a abertura ficar na tela. A 390 × 844, com o navegador em inglês, a tela mostrou o quadrado laranja com
a chama escura, "Habit RPG" e "66 DAYS"; depois do boot, a URL foi para `/welcome`, sem erro na página. Servidor e
navegador encerrados no fim; nenhum print foi guardado.

## A verificar no `/test`

- F1, abertura no `pnpm web` a 390 × 844 e 375 × 667, em pt-BR e en. Repro: segurar as requisições `*ttf*` pelo
  CDP (`Fetch.enable` com `requestStage: "Request"`, sem dar `continueRequest` por uns 30 s) e recarregar. Sem isso a
  abertura some antes da primeira captura. Com as fontes seguradas, o nome e o rodapé aparecem na fonte do sistema;
  isso é esperado (risco do plano).
- F1 em pt-BR: "66 DIAS" no rodapé, com o navegador em português.
- F2, depois da abertura: primeiro uso vai para as boas-vindas e programa em andamento vai para a Hoje.
- F3, favicon: a aba mostra a chama laranja; `GET /favicon.ico` devolve `.ico` 16 e 32 (ver desvio 5).
- Leitor de tela na abertura: o contêiner lê "Carregando…" e a marca fica escondida. Não medido.
- 🔒 iPhone: ícone na tela inicial e abertura nativa (F9, AIS-P1 e AIS-P2); lembrete diário e resgate na tela
  bloqueada no Expo Go (AIS-P3). O texto das notificações está coberto pelo Vitest.

## Pendências manuais novas

AIS-P1, AIS-P2 e AIS-P3 do plano, sem mudança. Não foram escritas no `docs/PENDING.md` porque o arquivo está em
edição pela revisão da `art-milestones`; entram no `/review`.
