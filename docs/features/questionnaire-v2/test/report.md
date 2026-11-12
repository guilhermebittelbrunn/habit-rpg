# Relatório de testes: questionnaire-v2

Rodada autônoma do `/cycle` (2026-11-11). Branch `guilhermebittelbrunn/iphone-app-setup`, não protegida. Nenhum
commit, nenhuma branch, índice intocado.

Resultado: 14 ✅, 0 ❌, 2 🔒. Detalhe em `criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes / no fim) | 63 arquivos; 1.399 / 1.402 testes, todos passando |
| `pnpm exec vitest run src/engine/__tests__/planner.test.ts -t W1` | 4 testes passando (3 existentes + 1 novo) |
| `pnpm exec vitest run src/engine/__tests__/answersUpgrade.test.ts` | 17 testes passando |
| `pnpm typecheck` / `pnpm check` | limpos (1 info do Biome, sem erro) |

Testes novos, no working tree:

- `planner.test.ts`, no caso W1: "o bloco de foco preferido por F1 entra no passo 3 e sai no corte por pontuar menos
  que a leitura". Com orçamento folgado o passo 3 escolhe `focus_block` e `reading`, e o bloco pontua menos; com os 30
  minutos do W1 o bloco sai e fica só a leitura. Trocar a lista de preferidas por uma vazia derruba o teste; o
  `select.ts` foi restaurado e conferido com `cmp`.
- `answersUpgrade.test.ts`: "C2 'nada' da versão 1 vira uma lista só com 'nada' e passa na validação da versão 2".

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| Suíte inteira com as frases trocadas na revisão | Confirmado: 1.402 passando, paridade e `engineKeys` incluídos |
| W1: `focus_block` entra como preferida no passo 3 e sai no corte | Confirmado, agora por teste direto |
| QV-T1 em 375 sem cortar nem encostar no selo, com as frases novas | Confirmado em pt-BR para A2, B1 a B5, D1, D2, E1, E2, S1 a S11 (verificação automática de corte e sobreposição em cada tela). C1 e C2 vistas só em en a 390 |
| QV-T2, T3, T9, T10 | Confirmados no navegador |
| QV-T4 | Confirmado com só Disciplina em A2. Com três áreas, o "Sem álcool" sai no corte pelo limite da dose (6 quests no nível 3), regra do planner |
| QV-T5 | Confirmado: plano e trocas sem Caminhada ou corrida, Flexões e Abdominais |
| QV-T6 | Confirmado: "Ler" no plano |
| QV-T7 | Confirmado com backup da versão 6 e respostas da versão 1; a revisão da semana 1 gravou |
| QV-T8 | Confirmado: boas-vindas sem erro; o rascunho virou versão 2 ao responder |

## Evidências

- `01-b1-two-ranked-ptbr-375.png`: B1 com selos 1 e 2 depois da troca de en para pt-BR, a dica "Até 2, a mais
  importante primeiro" e a frase de duas linhas sem cortar.
- `02-invalid-draft-error-ptbr-390.png`: "Algumas respostas estão faltando ou não valem. Revise o questionário." com o
  botão "Revisar respostas" (rascunho sem a V1, montado no console).
- `03-b4-ptbr-375.png`: B4 com "Articulações doloridas ou artrite" marcado.
- `04-e1-crisis-ptbr-375.png`: E1 com "Estou pronto para reconstruir minha vida".

## Roteiro manual no iPhone

1. Questionário com Disciplina, marcar dois vícios em D1 e ouvir o VoiceOver: "&lt;frase&gt;, prioridade 1". (I1)
2. Ajustes do iOS → Tela e Brilho → Tamanho do Texto acima do padrão; passar por B1, B3, D2 e S6 e conferir que as
   frases de duas linhas não cortam nem cobrem o selo. (I2)

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | en a 390 no 1º questionário; pt-BR a 375 no 3º |
| iPhone SE × padrão | 375 e 390 |
| Primeiro uso × programa em andamento | Primeiro uso, refazer, backup e rascunho da versão 1 |
| Com × sem dados de saúde | Saúde simulada `typical` |
| Navegador × Expo Go | Só navegador |

## Ambiente

Mesmo da `onboarding-language-toggle`: 8081 livre, `CI=1 pnpm web` subido e derrubado pelo PID, porta vazia no fim,
sessão `qa5` fechada e apagada. QV-T4, T5 e T6 foram produzidos editando o rascunho de `answers` no banco do
navegador e recarregando o `if-then` ou a revisão do plano.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Payload da versão 1 com C2 `"nothing"` convertido e validado | Fechada (teste novo) |
| Preferida cortada no passo 6 (QV-Q8) | Fechada (teste novo no W1) |
| Fixtures `life-reset-run-1/2` | Fora de escopo, ainda não existem |
| `questions.tsx` sem teste unitário | Fora de escopo; percorrida |
| Rótulos trocados na revisão | Fechada |

## Estado alterado

Banco do navegador descartável. Backups montados à mão com valores fictícios. Nenhum dado de saúde real.
