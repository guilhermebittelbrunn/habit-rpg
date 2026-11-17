# Relatório de testes: language-toggle-fix

Rodada autônoma do `/cycle` (2026-11-17), sem perguntas ao usuário. Branch `guilhermebittelbrunn/cycle-command-v3`,
não protegida. Nenhum commit, nenhuma branch criada, índice do git vazio (`git diff --cached --stat` sem saída). O
working tree tem sete features empilhadas; este relatório trata só desta, medida contra o snapshot `after-journey-map`.

Resultado: 12 ✅, 0 ❌, 5 🔒. Detalhe item a item em `criterios-aceite.md`. Nenhum defeito encontrado no código da
feature.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` | 94 arquivos, 2229 testes, todos passando (3,1 s) |
| `pnpm typecheck` | saída 0 |

Os 12 testes da feature estão dentro dessa contagem: 7 em `src/features/settings/__tests__/languageChoice.test.ts`, 3
em `src/i18n/__tests__/reinit.test.ts` e 2 novos no `describe("replaceAll")` de
`src/data/__tests__/BackupRepository.test.ts`.

Não criei teste. O que faltava cobrir é o mapeamento `from` → `keepLanguage` em `app/settings.tsx` e a renderização do
`accessory`, e os dois vivem em tela, que não tem teste unitário na v1. Ambos foram medidos no navegador (LF-T9, LF-T10
e LF-T1).

## Critérios

| Item | Status | Meio |
|------|--------|------|
| Uma fonte só para o idioma | ✅ | unit e navegador |
| Dessincronia do Fast Refresh | ✅ | unit |
| Seletor no topo das telas do onboarding (LF-T1) | ✅ | navegador, 390 e 375 |
| Título da contract e da reminders visível no SE | ✅ | navegador, 375 |
| Trocar muda a tela inteira (LF-T2, T3, T5) | ✅ | navegador |
| Respostas e pergunta preservadas (LF-T4) | ✅ | navegador e unit |
| Edição do plano e Dia 1 preservados (LF-T8) | ✅ | navegador |
| Idioma ativo não grava, toque duplo grava uma vez (LF-T6, T7) | ✅ | navegador, SQL contado |
| Erro ao gravar aparece na folha | 🔒 | unit parcial |
| Restore pela pergunta 1 mantém o idioma (LF-T9) | ✅ | navegador e unit |
| Import pelos Ajustes traz o idioma do arquivo (LF-T10) | ✅ | navegador |
| Recarregar em en na plan-review (LF-T11) | ✅ | navegador |
| `LanguagePicker` dos Ajustes (LF-T12) | ✅ | navegador |
| LF-T13, LF-T14, LF-T15, I1 a I4 | 🔒 | iPhone |

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| Seletor no topo à direita das sete rotas novas, sem cobrir título nem botão, em 390 e 375 | Confirmado. Selo em y 8 (y 16 na journey-summary), título a partir de y 52, botões no rodapé |
| No SE, título da contract e da reminders visível sem rolar | Confirmado: y 74 e y 148/154 em 667 px |
| Trocar em cada rota muda a tela inteira e o selo acompanha, nos dois sentidos | Confirmado nas sete rotas; health, result, contract e reminders nos dois sentidos, as demais num sentido cada e o contrário em outra tela |
| Pergunta 5 com resposta marcada e âncora editada na if-then mantêm o estado | Confirmado |
| Idioma ativo não grava; toque duplo grava uma vez | Confirmado: 0 escritas e 1 `INSERT` |
| LF-T9, inclusive depois de recarregar | Confirmado: pt-BR na Hoje e depois do reload, `settings.language` = `pt-BR` |
| LF-T10 | Confirmado: en depois do import, `settings.language` = `en` |
| LF-T11 e LF-T12 | Confirmados |
| Na journey-summary, o seletor à direita do `overlay` | Confirmado: x 300 a 390 e x 285 a 375, y 16, sem outro item ao lado |

## Evidências

As posições saem de `getBoundingClientRect` no elemento visível. As gravações em `settings` foram contadas embrulhando
o `run` do adaptador do banco dentro da página, sem alterar nenhum arquivo do repositório.

- Welcome em en (device `en-US`), selo "🇺🇸 EN". Escolher English não gravou; o `dblclick` em Português gravou uma
  vez e a tela virou "Um hábito por vez vira outra vida" com "Começar".
- Pergunta 5: "5 de 23" virou "5 of 23" com "Back" ainda marcado.
- Health, estado "ainda não disponível": "Reading arrives in the native version" / "A leitura chega na versão nativa".
- if-then com a tela rolada: título em y -337 e selo fixo em y 8.
- plan-review recarregada em en: "Review your plan", selo "EN".
- journey-summary: "DAY 1 / Fri, Nov 20" virou "DIA 1 / sex., 20 de nov.", com o dia escolhido ainda marcado.
- contract e reminders a 375 nos dois idiomas, com as coordenadas citadas nos critérios.
- Backup exportado em en com 1 programa e 4 quests; o restore pela pergunta 1 manteve pt-BR e o import pelos Ajustes
  trouxe en.

Screenshots `01-…` a `29-…` em `docs/features/language-toggle-fix/test/e2e/`, descartados pelo `.gitignore`. O que eles
mostram está descrito acima e nos critérios.

## Observações fora do escopo (não bloqueiam)

- **Frase "After lunch, I will get up at 06:00".** Com as âncoras "Waking up", "Lunch" e "Going to bed" marcadas, "Drink
  water" e "Social media limit" ocupam as duas vagas do acordar (`MAX_QUESTS_PER_ANCHOR = 2`) e "Wake up on time" vai
  para o almoço. A frase sai "Depois do almoço, eu vou levantar às 06:00.", que não faz sentido. Vem do planner
  (`src/engine/planner/anchors.ts`), anterior a esta feature. Repro: no questionário, marcar essas três âncoras e
  escolher a meta de acordar. Sugestão: tratar a quest de acordar como presa ao acordar, sem transbordo.
- **Edição do plano some ao recarregar.** Depois do reload na plan-review, a âncora de "Read" voltou para a sugerida
  ("When I go to bed, I will read.") e "Back to the suggested plan" sumiu. A edição vive em estado de sessão; no iPhone
  equivale a fechar o app no meio do onboarding. Anterior a esta feature.
- **`POP_TO_TOP` não tratado.** Ao confirmar a journey-summary depois de eu ter usado "voltar" e "avançar" do navegador
  para medir as telas a 375, o console mostrou "The action 'POP_TO_TOP' was not handled by any navigator" (aviso só de
  desenvolvimento). A `journey-summary.tsx` chama `router.dismissAll()` sem `router.canDismiss()`, ao contrário da
  contract, da reminders e dos Ajustes. O avanço pelo histórico do navegador reconstruiu a pilha, então atribuo o
  aviso à ferramenta; no iPhone não há esse caminho. Fica como nota para alinhar com as outras telas.
- **Restore pela pergunta 1 no refazer.** O botão também aparece na primeira pergunta de um questionário refeito, com
  programa. Ali o `from=onboarding` também mantém o idioma da tela. É coerente com a decisão da spec, mas não foi
  percorrido.

## Roteiro manual no iPhone (LF-P1)

Com o `pnpm start` rodando e o Expo Go ligado a ele:

1. Perfil novo. Nas boas-vindas, tocar no seletor por cima da arte: a folha abre (LF-T13).
2. VoiceOver ligado: nas boas-vindas, o primeiro item lido é "Idioma: Português (Brasil)", com a dica. Repetir na tela
   do plano e no contrato, onde o seletor vem antes do título (I1).
3. A bandeira aparece inteira dentro do seletor em pt-BR e en (I2).
4. Abrir a folha e fechar com o gesto de escape (dois dedos em Z): fecha sem trocar o idioma (I3).
5. Na tela do plano, trocar para English: a tela inteira muda. Fechar o Expo Go por completo e reabrir: continua em
   English (LF-T14, sinal de pronto da spec).
6. Com o app em English, salvar uma mudança qualquer em `src/i18n/en.ts` no computador e desfazer depois. A tela
   continua em English e o selo em "EN" (LF-T15).
7. Com programa e lembretes ligados, refazer o questionário, trocar o idioma na pergunta 1 e terminar: o próximo
   lembrete chega no idioma novo (I4).

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | Trocas nos dois sentidos em todas as rotas do onboarding e nos Ajustes |
| iPhone SE × padrão | 375 × 667 e 390 × 844 em todas as rotas do onboarding |
| Primeiro uso × programa em andamento | Primeiro uso no onboarding; programa em andamento no LF-T10 e no restore |
| Com × sem dados de saúde | Não se aplica: a health mostra só o estado "ainda não disponível" |
| Navegador × Expo Go | Só navegador; o resto no roteiro acima |

## Ambiente

- A 8081 estava livre. Subi `CI=1 pnpm web` e guardei os PIDs (66784 `pnpm`, 66788 `pnpm`, 66799
  `expo start --web --port 8081`). No fim matei os três pelo PID; `ps` não achou nenhum e `lsof -ti tcp:8081` saiu
  vazio. Nenhum `pkill` nem `killall`.
- Sessão `lf` do `agent-browser` com perfil em `/tmp`, fechada no fim (`session list`: "No active sessions"). Perfil,
  scripts auxiliares e a cópia do backup foram apagados.
- Nenhum arquivo do repositório foi editado para forçar Fast Refresh.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| Mapeamento `from` → `keepLanguage` em `app/settings.tsx` sem teste unitário | Fechada no navegador: LF-T9 (`/settings?from=onboarding` manteve pt-BR) e LF-T10 (sem parâmetro, trouxe en) |
| `Screen.accessory` sem teste | Fora de escopo para unit; fechada no navegador pelo LF-T1 |
| `keepLanguage`, `languageChoice` e reexecução do i18n | Fechadas: os 12 testes rodaram e passaram nesta etapa |
| Erro ao gravar o idioma na folha | Aberta: sem cenário que faça a gravação falhar no web; o caso de unit passa |
| VoiceOver, Expo Go, Fast Refresh real | Aberta, 🔒 até o roteiro LF-P1 |

## Estado alterado

Só o banco OPFS do perfil temporário da sessão `lf`, apagado com o perfil. O backup usado no teste continha apenas
respostas fictícias do questionário. Nenhum dado de saúde real foi lido ou copiado.

## Etapa anterior

O `STATE.md` mostra `review` como `in-progress`, com os commits ainda não feitos (a rodada não commita). O teste não
marca a revisão como concluída; fica para o orquestrador do `/review`.
