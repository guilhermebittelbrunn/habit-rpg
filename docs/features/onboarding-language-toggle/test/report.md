# Relatório de testes: onboarding-language-toggle

Rodada autônoma do `/cycle` (2026-11-11), sem perguntas ao usuário. Branch `guilhermebittelbrunn/iphone-app-setup`,
não protegida. Nenhum commit, nenhuma branch criada, índice do git intocado. Uma passada cobriu as cinco features da
rodada; este arquivo traz só o que é desta.

Resultado: 15 ✅, 0 ❌, 4 🔒. Detalhe item a item em `criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos da rodada) | 63 arquivos, 1.399 testes, todos passando |
| `pnpm test` (no fim) | 63 arquivos, 1.402 testes, todos passando |
| `pnpm typecheck` | saída 0 |
| `pnpm check` | "Checked 417 files … No fixes applied.", 1 info, nenhum erro |

Nenhum teste novo para esta feature. O caso de i18n do plano (rótulo do seletor e siglas `PT`/`EN`) já existe em
`src/i18n/__tests__/onboardingTexts.test.ts` e passou.

## Critérios

| Item | Status | Meio |
|------|--------|------|
| LT-T1 a LT-T14 | ✅ | navegador (T3, T4 e T10 também pelo banco) |
| A1 ordem de leitura | ✅ | navegador |
| I1 a I4 | 🔒 | iPhone |

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| Seletor antes do heading e do "Start"; `Pill` por cima do céu e respondendo ao toque | Confirmado: ordem na árvore, `z-index: 1`, `elementFromPoint` dentro do botão |
| Ordem de leitura com o VoiceOver | 🔒, roteiro I1 |
| LT-T2, T5, T6, T7 preservam pergunta, resposta, nota da S7 e ordem da A2 | Confirmado |
| LT-T1 e T13 em 390 e 375, nos dois idiomas | Confirmado (medidas nos critérios) |
| LT-T3 e T4 não gravam | Confirmado: `settings` vazia depois de Cancel, Esc, véu e idioma ativo |
| LT-T8 e T9 | Confirmado. No T8 a resposta da tela atual, ainda não confirmada, não volta: o rascunho grava ao avançar |
| LT-T10 uma gravação | Confirmado: um único `INSERT INTO settings` |
| LT-T12 sem `errors.*` | Confirmado |
| LT-T14 roles e `aria-checked` | Confirmado |

## Evidências

- `01-welcome-en-390.png`: boas-vindas em en, `Pill` "🇺🇸 EN" em x 300, y 16, 74 × 28, fora do rosto do personagem.
- `02-welcome-ptbr-375.png`: as mesmas boas-vindas em pt-BR no SE, depois da troca pela folha.
- `03-last-question-ptbr-375.png` e `04-last-question-en-375.png`: "21 de 21" / "21 of 21" e o `Pill` na mesma linha.

Os prints ficam em `test/e2e/`, que o `.gitignore` descarta; o que eles provam está escrito aqui.

## Observações (não bloqueiam)

- No navegador o `Pill` tem 28 px de altura; os 44 px vêm do `hitSlop`, que só vale no nativo. Padrão do `Pill` que já
  existia.
- O título da folha sai como heading de nível 1 no navegador, o mesmo nível do título da tela por trás.
- A folha só aceita toque depois da animação de entrada. Com a aba headless em segundo plano, o
  `requestAnimationFrame` para e o véu não responde; em primeiro plano funciona. Limite da ferramenta.

## Roteiro manual no iPhone

1. Perfil novo, VoiceOver ligado, boas-vindas: o primeiro item lido é "Idioma: Português (Brasil)" com a dica. (I1)
2. A bandeira dentro do `Pill` aparece inteira nos dois idiomas. (I2)
3. Abrir a folha e fechar com o gesto de escape (dois dedos em Z): fecha sem trocar o idioma. (I3)
4. Com programa e lembretes ligados, refazer, trocar o idioma na pergunta 1, terminar: o próximo lembrete chega no
   idioma novo. (I4)

Não há fluxo Maestro para esta feature.

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | Troca nos dois sentidos, nas boas-vindas e em perguntas de escolha única, múltipla ordenada e escala |
| iPhone SE × padrão | 375 × 667 e 390 × 844 |
| Primeiro uso × programa em andamento | Primeiro uso e refazer com programa (LT-T12) |
| Com × sem dados de saúde | Não se aplica |
| Navegador × Expo Go | Só navegador; o resto no roteiro |

## Ambiente

- A 8081 estava livre. Subi `CI=1 pnpm web`, guardei o PID e no fim matei pelo PID o `pnpm web`, o `pnpm`
  intermediário e o `expo start`. `lsof -ti tcp:8081` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessão `qa5` do `agent-browser` com perfil em `/tmp` e relógio por init script, fechada no fim (`session list` sem
  sessão ativa); perfil e scripts apagados.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Retorno booleano de `selectLanguage` sem teste unitário | Fora de escopo (sem teste de hook no repo); LT-T4 e LT-T10 cobriram no navegador |
| `LanguageToggle`, `welcome.tsx`, `questions.tsx` sem teste unitário | Fora de escopo; percorridos |
| Erro ao gravar o idioma | Aberta: não há cenário simulado que faça o `SettingsRepository.set` falhar no web |

## Estado alterado

Banco do navegador descartável, apagado junto com o perfil. Nenhum dado de saúde real.
