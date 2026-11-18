# Handoff: wake-anchor

Implementação do plano `analyze/plan.md`. Só a camada `engine` mudou, como o plano previa.

## Blueprint → arquivos

| Item do blueprint | Arquivo |
|-------------------|---------|
| Exceção no picker (`chosen ?? pinned ?? ...`) | `src/engine/planner/anchors.ts` |
| WA-T1 a WA-T4 (`describe("âncora (passo 7)") > describe("acordar no horário")`) | `src/engine/__tests__/planner.test.ts` |
| WA-T5 a WA-T7 (`describe("frases observadas com S2 = Acordar mais cedo")`) | `src/engine/__tests__/planner.test.ts` |
| WA-T8 e WA-T9 (`describe("sugestão de quest nova") > describe("acordar no horário em Acordar")`) | `src/engine/__tests__/progression.test.ts` |

O comentário da regra ficou inline no picker (uma linha, sem citar plano), e o JSDoc de `createAnchorPicker` não mudou.
O plano pedia um dos dois.

`pnpm exec biome check --write` quebrou a linha do `pinned` em duas e juntou a cadeia de `??` numa linha só. Fora
isso, o código é o do pseudo-diff.

## Regras do motor implementadas

| Regra | Constante | Teste |
|-------|-----------|-------|
| WA-R1: com Acordar marcada e sem âncora escolhida, `wake_on_time` fica em Acordar mesmo cheia | `WAKE_QUEST` + `quest.anchorDefault` | "acordar no horário fica em Acordar mesmo com as 2 vagas ocupadas"; as três "frases observadas" |
| WA-R2: o acordar conta na carga de Acordar | `MAX_QUESTS_PER_ANCHOR` | "acordar no horário conta na carga de Acordar"; "na revisão, a quest aceita não entra em Acordar quando o acordar já completa a âncora" |
| WA-R3: a âncora escolhida pela pessoa vence | nenhuma | "âncora escolhida pela pessoa vence a regra do acordar" |
| WA-R4: sem Acordar marcada, vale o passo 7 geral | nenhuma | "sem Acordar marcada, acordar no horário segue a âncora marcada com vaga mais próxima" |

Os testes discriminam a regra. Medi tirando `pinned ??` do picker numa cópia temporária e rodando
`pnpm exec vitest run src/engine/__tests__/planner.test.ts src/engine/__tests__/progression.test.ts`: 5 falhas
(WA-T1, WA-T2, WA-T5, WA-T6, WA-T7) e 350 passando. Com a regra de volta, 355 passando. WA-T3, WA-T4, WA-T8 e WA-T9
passam com ou sem a regra; o plano já os tratava como guarda.

## Schema

Nenhuma migration. O dado gravado não muda; só planos novos gravam `wake_up` na quest de acordar.

## Códigos de erro e i18n

Nenhum código de erro novo e nenhuma chave nova.

## Desvios em relação ao plano

**WA-T8 e WA-T9 usam outra fixture.** O plano descrevia S11 = Acordar + Café, com água, redes e acordar em Acordar, e
esperava a sugestão em `breakfast`. Montei assim primeiro, e a sugestão que sai é `plan_day`, cuja âncora padrão no
catálogo já é `breakfast`. O teste passaria mesmo se o acordar não contasse na carga, então não provava WA-R2.

A fixture usada:

- S11 = Acordar + Almoço, S9 = 60 minutos;
- água em Acordar, acordar em Acordar (WA-T8) ou em Almoço (WA-T9), leitura em Almoço;
- semana 4 toda feita e leitura graduando, para abrir a sugestão.

Resultado medido: WA-T8 dá `plan_day@lunch`, porque água e acordar enchem Acordar. WA-T9 dá `plan_day@wake_up`, porque
o acordar gravado em Almoço continua ocupando a vaga de lá e não é movido; o teste também afirma que `wake_on_time` não
aparece em `statusChanges` nem em `addedQuests` e continua na semana seguinte. O título de WA-T8 ficou como no plano.

Nenhuma decisão do plano (`WA-D1` a `WA-D5`) estava errada.

## Decisões em aberto / bloqueios

Nenhum bloqueio. As perguntas `WA-Q1` a `WA-Q4` continuam como o plano as deixou (adotada a recomendação em cada uma).

## Validação

| Comando | Resultado |
|---------|-----------|
| `pnpm gates` (exit 0) | Biome: 505 arquivos, nenhum erro; `tsc --noEmit` limpo; Vitest: 96 arquivos, 2313 testes passando |
| `pnpm exec vitest run src/engine/__tests__/planner.test.ts src/engine/__tests__/progression.test.ts` | 2 arquivos, 355 testes passando |

O plano mediu 2304 testes antes; os 9 novos dão os 2313.

`.context/feature-diff.sh 02-wake-anchor --stat` lista também `docs/features/closed-days/` e `docs/features/companion/`
(planos de outras features escritos depois do snapshot). Não são desta feature. Os arquivos de código do diff são só
os três da tabela de blueprint.

## A verificar no `/test`

Nada aqui foi visto em tela. Não subi o app.

- **Frase no `if-then` e no `plan-review`** (WA-C2): questionário com S2 = "Acordar mais cedo", S3 = 6h-7h, S11 =
  Acordar + Café da manhã. Esperado "Depois de acordar, eu vou levantar às HH:MM." em pt-BR e "After I wake up, I will
  get up at HH:MM." em en. Repetir com S11 = Acordar + Almoço + Deitar. O motor está provado pelos testes de "frases
  observadas"; a frase em si é texto de tela.
- **Edição da âncora** (WA-C5): "Mudar o momento" do acordar para Almoço e voltar para Acordar.
- **Sem Acordar marcada** (WA-C6): S11 = Almoço + Jantar, frase num desses momentos.
- **Cadeia de Acordar com 3 quests na Hoje** (WA-C9): confirmar o plano de WA-C2 e conferir o card de cadeia em 390 × 844
  e 375 × 667, nos dois idiomas.
- **Lembrete diário** (WA-C7): só no iPhone.

## Pendências manuais

As do plano, sem novas: `WA-P1` (plano atual no iPhone não muda; refazer o questionário se quiser a frase nova),
`WA-P2` (conferir o lembrete no iPhone, opcional) e `WA-P3` (texto do passo 7 no `PRODUCT-SPEC.md`, ver `WA-Q2`).
