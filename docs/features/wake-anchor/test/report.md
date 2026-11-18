# Relatório de teste: wake-anchor

Branch: `guilhermebittelbrunn/cycle-command-v4` (fora do regex; ninguém renomeia nesta rodada, ver `review.md`).
Nada commitado. Escopo: `src/engine/planner/anchors.ts` e os testes em `planner.test.ts` e `progression.test.ts`,
isolados com `.context/feature-diff.sh 02-wake-anchor`. Nenhum arquivo de tela mudou; a passada no navegador confere
o efeito do motor nas telas.

Resultado: 9 critérios, 8 ✅, 0 ❌, 1 🔒 (lembrete diário, só no iPhone). Nenhum defeito no código do app.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 96 arquivos, 2313 testes passando |
| `pnpm typecheck` | exit 0 |
| `pnpm exec vitest run src/engine/__tests__/planner.test.ts src/engine/__tests__/progression.test.ts` com `pinned ??` removido do picker | 5 falhas (WA-T1, WA-T2, WA-T5, WA-T6, WA-T7), 350 passando |
| mesmo comando com o acordar preso fora da carga (`if (anchor !== pinned) load.set(...)`) | 2 falhas: o teste novo e WA-T8; 354 passando |
| mesmo comando com `if (chosen !== undefined \|\| anchor !== pinned) load.set(...)` | 1 falha: só o teste novo; 355 passando |
| mesmo comando com o picker restaurado | 356 passando |
| `pnpm exec vitest run src/engine/__tests__/progression.test.ts -t "acordar no horário em Acordar"` | 2 passando (WA-T8, WA-T9) |
| `pnpm gates` (final, com o teste novo) | exit 0; Biome em 505 arquivos sem erro; `tsc --noEmit` limpo; 96 arquivos, 2314 testes passando |

As mutações foram feitas no próprio `src/engine/planner/anchors.ts` com cópia de segurança em `/tmp`. Depois de cada
uma, o arquivo voltou da cópia e o `shasum` conferiu com o original (`d2bf74a1…`).

### Teste criado

Em `src/engine/__tests__/planner.test.ts`, dentro de `describe("âncora (passo 7)") > describe("acordar no horário")`:

- "o acordar ocupa uma das 2 vagas de Acordar: a quest seguinte de Acordar vai para o Café". S11 = Acordar + Café,
  seleção `water` (base), `wake_on_time` (sleep), `stretching`; esperado `["wake_up", "wake_up", "breakfast"]`. Se o
  acordar preso não somasse na carga, o alongamento ficaria em `wake_up` (foi o valor recebido no mutante).

WA-T2 ficou como estava. Ele continua útil para WA-R1 com 4 quests, mas não prova WA-R2: passou nos dois mutantes da
carga.

## Critérios

| Critério | Status | Meio |
|----------|--------|------|
| WA-C1. Acordar fica em Acordar com a âncora cheia | ✅ | unit + navegador |
| WA-C2. As duas frases observadas não aparecem mais | ✅ | unit + navegador |
| WA-C3. Nenhuma outra quest muda de âncora | ✅ | unit + navegador |
| WA-C4. O acordar conta na carga de Acordar | ✅ | unit (teste novo, discriminado por mutação) |
| WA-C5. A âncora escolhida vence | ✅ | unit + navegador |
| WA-C6. Sem Acordar marcada, nada muda | ✅ | unit + navegador |
| WA-C7. Lembrete diário com a frase nova | 🔒 | manual no iPhone |
| WA-C8. Plano em andamento não muda | ✅ | unit (WA-T9 e `nextCycle.test.ts:171-180`) |
| WA-C9. Cadeia de Acordar com 3 quests na Hoje | ✅ | navegador |

Detalhe de cada um em `criterios-aceite.md`.

## Verificar no `/test` (itens do `review.md`)

| # | Item | Veredito |
|---|------|----------|
| 1 | 2313 testes, 355 nos dois arquivos, 5 falhas sem a regra | Confirmado. 2313 no `pnpm test`; sem o `pinned`, 5 falhas e 350 passando, nos mesmos testes que o handoff lista. WA-T5 a WA-T7 caem também, então a seleção do `buildPlan` com o builder padrão produz o caso de Acordar cheia |
| 2 | Sugestão da revisão sai `plan_day` em WA-T8 e WA-T9 | Confirmado. Os dois passam. Achado extra: WA-T8 cai quando a carga ignora qualquer quest presa em Acordar, mas passa quando só a escolha automática deixa de contar, porque na revisão o acordar chega como `chosen` |
| 3 | Frase no `if-then` (WA-C2) | Confirmado em pt-BR e en, com S11 = Acordar + Café e com S11 = Acordar + Almoço + Deitar; também no `plan-review` e no detalhe da quest |
| 4 | Edição de âncora (WA-C5) | Confirmado. Com S11 = Acordar + Café a única alternativa é o Café, então a ida e volta foi para o Café em pt-BR; a ida e volta para o Almoço foi feita em en com S11 = Acordar + Almoço + Deitar |
| 5 | Sem Acordar marcada (WA-C6) | Confirmado. Acordar no Jantar, opções Almoço e Jantar |
| 6 | Cadeia de Acordar com 3 quests (WA-C9) | Confirmado no Dia 2, nos dois tamanhos e nos dois idiomas. No Dia 1 (terça) a quest de acordar não está agendada |
| 7 | Lembrete diário (WA-C7) | 🔒 roteiro manual abaixo |

## Evidências (navegador)

Percurso único, `pnpm web` na porta 8081, sessão `wa` do `agent-browser`, banco do navegador limpo no início.
Questionário respondido em en com S2 = "I want to wake up earlier", S3 = "Between 6 and 7 a.m.", S10 = "In the
morning", 30 minutos por dia, todos os dias da semana. Para mudar S11 voltei pelo histórico até a pergunta dos
momentos.

| Tela | S11 | Tamanho e idioma | Observado |
|------|-----|------------------|-----------|
| `if-then` | Acordar + Café | 390, en | "After I wake up, I will drink water." / "…stay within my social media limit." / "After I wake up, I will get up at 07:00." / "After breakfast, I will read." |
| `if-then` | Acordar + Café | 390, pt-BR | "Depois de acordar, eu vou levantar às 07:00."; Ler com "Depois do café da manhã, eu vou ler." |
| `if-then`, mudar o momento | Acordar + Café | 390, pt-BR | Opções "Usar Acordar" (marcada) e "Usar Café da manhã". No Café: "Depois do café da manhã, eu vou levantar às 07:00."; de volta a Acordar, a frase original |
| `plan-review` | Acordar + Café | 390, pt-BR e en | "Quests no plano: 4"; acordar com "Depois de acordar, eu vou levantar às 07:00." e "After I wake up, I will get up at 07:00." |
| `if-then` | Acordar + Almoço + Deitar | 390, en e pt-BR | Acordar em Acordar; Ler com "When I go to bed, I will read." / "Ao deitar, eu vou ler." |
| `if-then`, mudar o momento | Acordar + Almoço + Deitar | 390, en | Três opções (Waking up, Lunch, Going to bed). No Almoço: "After lunch, I will get up at 07:00."; de volta: "After I wake up…" |
| `if-then` | Almoço + Jantar | 390, pt-BR e en | Água e redes no Almoço; "Depois do jantar, eu vou levantar às 07:00." / "After dinner, I will get up at 07:00."; Ler no Jantar |
| Hoje, Dia 2 (amanhã) | Acordar + Café, plano confirmado | 390 e 375, en e pt-BR | Card "AFTER I WAKE UP · SEQUENCE" / "DEPOIS DE ACORDAR · SEQUÊNCIA" com Beber água, Limite de redes sociais e Acordar no horário ("Goal: at 07:00 6× a week" / "Meta: às 07:00 6× por semana"); nenhum texto cortado ou sobreposto; "A fazer (4)" |
| Detalhe `/quest/wake_on_time?date=2026-11-18` | idem | 390, pt-BR | "Depois de acordar, eu vou levantar às 07:00." |

O Dia 1 (terça, 17/11) mostrou "To do (3)": a quest de acordar foi distribuída de quarta a segunda. Os textos acima vêm
de `get text` na página; os screenshots ficaram em `test/e2e/` (descartados pelo `.gitignore`).

### Contra o protótipo

Só o card de cadeia da Hoje tem artboard comparável (`docs/design/prototype/Main.dc.html`). No protótipo, "Acordar no
horário" é o primeiro item da sequência de Acordar, com o horário no lugar da âncora. No app, ele aparece em terceiro,
depois de água e redes, porque a cadeia segue a ordem de entrada no plano (a base entra antes). A frase da cadeia fica
"Depois de acordar: beber água, limite de redes, levantar às 07:00", e levantar vem por último. A ordem não faz parte
do corte da spec e nenhum código de tela mudou. Fica como observação para uma spec futura, sem bloquear.

## Roteiro manual no iPhone (WA-C7, 🔒)

1. No iPhone, em Ajustes do app, "Refazer o questionário" (começa um ciclo novo no Dia 1; o plano atual não muda
   sozinho, ver WA-P1).
2. Responder S2 = "Acordar mais cedo", um horário em S3 e marcar Acordar e Café da manhã em S11.
3. No `if-then`, conferir "Depois de acordar, eu vou levantar às HH:MM." e confirmar o plano.
4. Na tela de lembretes, tocar em "Ativar lembretes" e permitir notificações.
5. Num dia em que a quest de acordar está agendada, esperar o lembrete no horário do momento Acordar.
6. Conferir que o corpo da notificação diz "Depois de acordar, eu vou levantar às HH:MM." (ou a versão mínima, se for
   o caso). Com o iPhone em inglês, "After I wake up, I will get up at HH:MM.".

Não há fluxo Maestro em `e2e/` para isso.

## Cross-check

| Eixo | Onde conferir | Feito |
|------|---------------|-------|
| pt-BR × en | `if-then`, `plan-review`, cadeia da Hoje | sim, nos dois |
| iPhone SE × padrão | cadeia da Hoje (a única tela com mais conteúdo por causa da regra) | sim; `if-then` só em 390 |
| Primeiro uso × programa em andamento | onboarding novo no navegador; plano antigo por WA-T9 e `nextCycle.test.ts` | primeiro uso no navegador, andamento só em unit |
| Com × sem dados de saúde | não se aplica: a regra não lê saúde | n/a |
| Navegador × Expo Go | frase e cadeia no navegador; lembrete só no iPhone | Expo Go fica no roteiro acima |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio); 8091 também livre e não usada.
- Subi `CI=1 pnpm web` (PID 46862, com os filhos `pnpm web` 46868 e `expo start --web --port 8081` 46881). No fim,
  `kill` nesses três PIDs e `lsof -ti tcp:8081` saiu vazio. Sessão `wa` do `agent-browser` fechada (`session list`:
  "No active sessions").
- Nenhum arquivo solto na raiz do repo. O `expo start` usa a pasta `.expo/`, que o git ignora.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| WA-R2 sem teste que caia se a contagem do acordar sumir (`planner.test.ts:700-708`) | fechada. Teste novo com a fixture do revisor; cai nos dois mutantes da carga e passa com o código atual |
| WA-T8 e WA-T9 como guarda (passam sem o `pinned`) | aberta, aceita. Continuam como guarda da revisão, como o plano previa |
| Gravação da âncora escolhida ao confirmar, em tela | fora de escopo. A confirmação usa o mesmo `composePlan` coberto por WA-T4; nenhum código de tela mudou |
| Fixtures `life-reset-run-1/2` | fora de escopo; não existem no repo (pendência aberta, origem `rules-engine-profile-catalog`) |

## Estado alterado

- Banco do navegador (OPFS em `localhost:8081`): um programa fictício criado pelo questionário, começando em
  17/11/2026, contrato de 7 dias, lembretes desligados. Fica só nesse perfil do navegador do `agent-browser`.
- Working tree: um teste novo em `src/engine/__tests__/planner.test.ts`. `src/engine/planner/anchors.ts` igual ao do
  início (mesmo `shasum`).
- Nenhum dado de saúde real usado ou copiado.
