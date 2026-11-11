# Critérios de Aceite (Checklist)

Feature `onboarding-language-toggle`. Status: ✅ verificado e correto, ❌ falha, 🔒 só no iPhone (não verificado).
Entre parênteses, o instrumento. LT-T1 a LT-T14 vêm da §8 do `analyze/plan.md`; A1 é o item de ordem de leitura do
`review/review.md`; I1 a I4 são o roteiro manual. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, subido por mim. Sessão `qa5` do `agent-browser`, perfil em disco temporário,
relógio por init script e banco lido pelo console. Data do navegador: 2026-11-11.

- [x] ✅ **LT-T1. Seletor nas boas-vindas** (navegador, en e pt-BR, 390 e 375)
  O `Pill` aparece no canto superior direito com bandeira, sigla e seta. Em 390 × 844 ele ocupa x 300, y 16, 74 × 28;
  em 375 × 667 fica em x 270 a 344 (a barra de rolagem do Chrome ocupa a borda) e o personagem vai de x 100 a 260, sem
  cobrir o rosto. `scrollWidth` igual à janela nos dois tamanhos.

- [x] ✅ **LT-T2. Trocar o idioma nas boas-vindas** (navegador, 390)
  A folha sobe com "Português (Brasil)" e "English", a atual marcada (`aria-checked`). Ao escolher pt-BR, a folha fecha
  e eyebrow, título, corpo, botão e legenda passam a "PROGRAMA DE 66 DIAS", "Um hábito por vez vira outra vida",
  "Começar" e "Uns 5 minutos…"; o `Pill` passa a "🇧🇷 PT".

- [x] ✅ **LT-T3. Sair sem escolher** (navegador + banco)
  "Cancel", Esc e toque no véu fecham a folha. A tabela `settings` continuou vazia depois das três saídas.

- [x] ✅ **LT-T4. Escolher o idioma que já está ativo** (navegador + banco)
  Com en ativo, tocar em "English" fecha a folha, o texto fica igual e `settings` continua vazia.

- [x] ✅ **LT-T5. Trocar na pergunta 5 com resposta marcada** (navegador, 390)
  Em "Maior obstáculo" com "Começo bem, mas largo em poucos dias" marcado, a troca para en manteve "5 of 21", a opção
  "I start well, but drop it within a few days" marcada e "Continue" habilitado; título, opções e botões em inglês.

- [x] ✅ **LT-T6. Voltar e avançar depois da troca** (navegador)
  "Back" levou a "4 of 21" com "4 days or more" marcado; "Continue" voltou à 5 com a resposta mantida, tudo em inglês.

- [x] ✅ **LT-T7. Troca em pergunta de escala e em múltipla ordenada** (navegador)
  Em A2, com Saúde, Mental e Disciplina marcados, a troca para en manteve "Health and fitness, priority 1", "Mental
  health, priority 2" e "Discipline and habits, priority 3". Em S7, a nota 8 continuou marcada como "Nota 8 de 10"
  depois da troca para pt-BR.

- [x] ✅ **LT-T8. Recarregar no meio do questionário** (navegador)
  Depois de trocar para pt-BR na S7, o recarregamento voltou a "17 de 21", em pt-BR. A nota da própria S7, ainda não
  confirmada com "Continuar", não voltou marcada: o rascunho grava a resposta ao avançar. As 16 respostas anteriores
  estavam no rascunho.

- [x] ✅ **LT-T9. Terminar o onboarding depois de trocar** (navegador)
  Com en escolhido na última pergunta, Apple Health, perfil, plano, revisão, resumo, contrato e Hoje abriram em inglês.
  Nos Ajustes, "Change language to English" estava marcado.

- [x] ✅ **LT-T10. Toque duplo numa opção da folha** (navegador + banco)
  Dois `click()` seguidos em "Português (Brasil)" geraram um único `INSERT INTO settings` (contado num invólucro do
  `db.run`) e a folha fechou uma vez.

- [x] ✅ **LT-T11. Pergunta 1 e restauração** (navegador)
  "Já usou o app? Restaurar um backup" aparece só na pergunta 1; da 2 em diante, só o seletor no topo.

- [x] ✅ **LT-T12. Refazer com programa ativo e trocar na pergunta 1** (navegador)
  Com programa em andamento, Ajustes → "Retake the questionnaire" → "Start" → troca para pt-BR na pergunta 1: nenhum
  `role=alert` na folha, nenhum diálogo aberto depois, "1 de 13" em pt-BR. O sync de lembretes rodou com o agendador
  simulado; o reagendamento real fica no I4.

- [x] ✅ **LT-T13. Contador e seletor na última pergunta do iPhone SE** (navegador, 375, pt-BR e en)
  Na "21 de 21" (o fluxo tinha 21 perguntas, não 18), contador em x 16, y 23, 62 × 14 e `Pill` em y 16, na mesma
  linha, sem corte, nos dois idiomas. Em 390 o `Pill` vai para x 300.

- [x] ✅ **LT-T14. Árvore de acessibilidade** (navegador)
  O seletor é `button "Language: English"` / `"Idioma: Português (Brasil)"`; as opções da folha são `radio` com
  `checked` e rótulo "Change language to …" / "Mudar o idioma para …", dentro de um `radiogroup "Language"`.

- [x] ✅ **A1. Ordem de leitura nas boas-vindas** (navegador)
  Na árvore, o `button "Language: …"` vem antes do heading e do botão "Start". O pai do `Pill` tem `z-index: 1` e o
  `elementFromPoint` no centro dele cai dentro do botão.

- [ ] 🔒 **I1. VoiceOver lê o seletor antes do título** (iPhone)
  O Fabric reordena as subviews pelo `zIndex`; só o VoiceOver no aparelho confirma que o seletor é lido primeiro e que a
  dica "toque para trocar" é anunciada.

- [ ] 🔒 **I2. Bandeira emoji na fonte do iOS** (iPhone)
  O navegador desenha a bandeira com a fonte do macOS. No iPhone, conferir que 🇧🇷 e 🇺🇸 cabem no `Pill` sem cortar.

- [ ] 🔒 **I3. Gesto de escape do VoiceOver fecha a folha** (iPhone)
  O Esc do navegador fecha; o gesto de dois dedos em Z só existe no aparelho.

- [ ] 🔒 **I4. Lembretes reagendados no idioma novo depois do refazer** (iPhone)
  Notificação real só no aparelho: refazer, trocar o idioma, terminar e conferir o texto do próximo lembrete.
