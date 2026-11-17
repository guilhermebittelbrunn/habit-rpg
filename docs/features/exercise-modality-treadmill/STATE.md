---
slug: exercise-modality-treadmill
title: Modalidade de exercício, equipamento em casa e quest de esteira
spec: exercise-modality-treadmill
branch: -
epic: -
updated: 2026-11-17 02:40
---

# Pipeline: modalidade de exercício, equipamento em casa e quest de esteira

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-17 00:55 | analyze/plan.md | Fatia 1 de 2: B5 (em casa), B6 (fora de casa), B7 (modalidade) e B8 (atividade, altura e peso opcionais) no bloco base depois de B2, questionário versão 5 com subida 4 → 5; quest `treadmill` com meta de sessão (minutos em `WeekItem.goal`, velocidade derivada de `rampSteps`), partida por B8 ou B2, IMC ≥ 30 como parado, rampa de +5 min até 30 e depois +0,3 km/h até +2,0; +0,2 pela modalidade; esteira na vaga de movimento; `NumberField` em `src/ui`. Sem migration. Registro da sessão fica para a fatia 2. Decisões MT-D1 a MT-D14, regras MT-R1 a MT-R21, perguntas MT-Q1 a MT-Q10, pendências MT-P1 a MT-P3 |
| develop | done    | 2026-11-17 01:15 | develop/handoff.md | Fatia 1 implementada: B5 a B8 no bloco base (versão 5, subida 4 → 5), `NumberField` e `avoidKeyboard`, quest `treadmill` com sessão de tempo e velocidade, partida por B8 ou B2, IMC ≥ 25 como parado (desvio do orquestrador, era 30), rampa +5 min até 30 e depois +0,3 km/h, +0,2 pela modalidade, esteira na vaga de movimento, meta escrita com tempo, velocidade e distância. Sem migration. `pnpm gates` limpo, 2146 testes |
| review  | in-progress | 2026-11-17 01:40 | review/review.md | Sem bloqueante. Corrigido: `NumberField` e `numberText` reexportados em `src/ui/index.ts`; quatro pendências em `docs/PENDING.md` (cena, B8 no iPhone, rascunho da versão 4, aviso de reversão). Plano de commits em 5, com motor, i18n e a cola da tela num commit só para cada um passar nos gates. `pnpm check` e `pnpm typecheck` limpos. Branch proposta: `feat/health-baseline-practice-days-and-treadmill`. Rodada 2: achado O1 do `/test` corrigido (sessão na versão mínima da revisão sem parênteses aninhados, chave `review.result.minimalSession`) |
| test    | done    | 2026-11-17 02:40 | test/report.md  | Sem defeito na feature. `pnpm test` com 2146 testes antes e 2152 depois de 6 testes novos de texto da sessão (`reviewText.test.ts`, `milestoneText.test.ts`); `-t "MT-R"` = 98. Navegador em pt-BR e en, 390 × 844 e 375 × 667: B5 a B8, faixas da B8, esteira na vaga (4,5 km/h), partida por B2 (7,5), IMC 34,6 como parado, troca na revisão do plano, conclusão e desfazer, revisão da semana 4 com "30 min a 4,8 km/h (≈ 2,4 km)" e programa da versão 4 sem erro. 🔒 teclado, VoiceOver e Expo Go no iPhone |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. Cada pergunta em aberto traz a opção
  adotada.
- Base: o working tree com `health-no-simulated-data`, `exercise-baseline` e `weekly-availability` empilhadas, sem
  commit (snapshot `after-weekly-availability`).
- Corte: esta é a fatia 1 da spec. A fatia 2 (registro da sessão com tempo e velocidade ou distância, migration
  `quest_sessions`, backup na versão 10) está esboçada no fim do plano e não foi planejada a fundo. A spec continua
  `approved`; ver MT-Q7.
- `contends_on`: `src/engine/types.ts` e `src/engine/constants.ts`, também mudados pelas três features anteriores.
- O limiar de IMC do código é 25 (decisão do orquestrador no `/develop`); a linha `analyze` acima descreve o plano,
  que dizia 30.
- `/test`: a linha `review` continua `in-progress` porque o gate de commits é do orquestrador. O `test/report.md` não
  pôde ser gravado pelo agente de QA (escrita bloqueada) e foi entregue no retorno para o orquestrador gravar.
