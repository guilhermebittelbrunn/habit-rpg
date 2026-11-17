# Critérios de Aceite (Checklist)

Feature `language-toggle-fix`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone ou
sem medição nesta rodada). Entre parênteses, o meio da verificação.

Ambiente: uma subida de `pnpm web` na porta 8081 e uma sessão do `agent-browser` com perfil descartável. O navegador
informa `en-US`, então o app abriu em en. As medidas de posição saem de `getBoundingClientRect` no elemento visível;
"selo" é o `Pill` do seletor e "texto" é o `innerText` da tela. As gravações em `settings` foram contadas embrulhando o
`run` do adaptador do banco na página (só leitura de SQL, nada alterado no repositório).

- [x] ✅ **Uma fonte só para o idioma** (unit e navegador, nas sete rotas novas e nos Ajustes)
  O selo, a opção marcada na folha, a guarda e o texto da tela leem `i18n.language`. Em todas as 18 trocas feitas
  nesta passada (welcome, health, result, if-then, plan-review, journey-summary, contract, reminders, Ajustes), o selo
  passou a mostrar a sigla do idioma do texto na hora: "🇧🇷 PT" com "Seu ponto de partida", "🇺🇸 EN" com "Your
  starting point", e assim por diante. Depois de um import pelos Ajustes que trouxe en, a Hoje abriu em en e os Ajustes
  marcaram English. O `grep` de `usePreferences` e `state/preferences` em `app` e `src` volta vazio. O caso
  `currentLanguage` de `languageChoice.test.ts` cobre o valor fora da lista (`cimode` vira `pt-BR`).

- [x] ✅ **A dessincronia do Fast Refresh deixa de acontecer** (unit)
  `languageChoice.test.ts` grava en, executa o `init` de novo em pt-BR (o que o Fast Refresh fazia), confere que o
  idioma atual passa a `pt-BR` e que escolher en troca o texto de fato. `reinit.test.ts` reexecuta `src/i18n/index.ts`
  com `vi.resetModules()` e confirma a mesma instância, o idioma en mantido e a troca nos dois sentidos depois disso.
  No navegador não há como forçar a reexecução sem editar arquivo do repo, então a prova no aparelho fica no roteiro
  (LF-T15).

- [x] ✅ **Seletor no topo de todas as telas do onboarding** (navegador, 390 × 844 e 375 × 667, pt-BR e en)
  Nas seis rotas que usam `Screen.accessory` (health, result, if-then, plan-review, contract, reminders) o selo fica em
  x 300, y 8, 74 × 28 a 390 e em x 285, y 8 a 375. O título começa em y 52 (health, result, if-then, plan-review), y 74
  (contract, abaixo do "LAST STEP") ou y 148 a 243 (reminders, centralizado). Nada se sobrepõe, e o
  `elementFromPoint` no centro do selo devolve o próprio botão nas sete rotas. Na if-then rolada, o título foi para
  y -337 e o selo continuou em y 8, fora da rolagem. Na journey-summary o selo fica à direita do `overlay`, em y 16 (x
  300 a 390, x 285 a 375), com o título "Your journey" em y 260. Welcome e questions mantêm o selo em y 16. A Hoje,
  depois do onboarding, não tem seletor (0 elementos).

- [x] ✅ **No iPhone SE o título da contract e da reminders aparece sem rolar** (navegador, 375 × 667, pt-BR e en)
  Na contract, "Seu compromisso" / "Your commitment" fica em y 74 a 104, com o botão "Segure para assinar" em y 611. Na
  reminders, "Um empurrão nas primeiras semanas" fica em y 148 e "A nudge in the first weeks" em y 154, com os dois
  botões em y 559 e 611. Os dois títulos estão inteiros dentro dos 667 px.

- [x] ✅ **Trocar muda a tela inteira na hora** (navegador, nos dois sentidos)
  Cada troca fechou a folha e mudou título, corpo, rótulos e rodapé sem recarregar. Exemplos medidos: health "Your
  starting point" / "Seu ponto de partida" com "Continue" / "Continuar"; result "Your profile" com os pilares "Body,
  Mind, Rest" / "Corpo, Mente, Sono" e o botão "See my plan" / "Ver meu plano"; plan-review "Review your plan" /
  "Revise seu plano" com "Quests in the plan: 4" / "Quests no plano: 4"; reminders com os três itens numerados
  traduzidos. Na journey-summary as datas foram reformatadas: "Fri, Nov 20" virou "sex., 20 de nov.", "Sun, Jan 24"
  virou "dom., 24 de jan.", e o botão virou "Começar em sex., 20 de nov.". Nenhuma chave crua apareceu: a busca por
  padrão `a.b.c` no texto deu vazio em todas as telas.

- [x] ✅ **Trocar no meio do questionário mantém respostas e pergunta** (navegador e unit)
  Na pergunta 5 ("5 de 23", Limitações físicas), marquei "Costas" sem avançar e troquei para en: a tela mostrou "5 of
  23", "Physical limitations", "Back" marcado e "Continue" habilitado. Voltar mostrou a pergunta 4 com "I can't find
  time in my routine" marcado, e avançar de novo mostrou "Back" ainda marcado. O caso "trocar o idioma não mexe no
  rascunho do questionário" de `languageChoice.test.ts` confirma que o rascunho gravado não muda.

- [x] ✅ **Trocar depois de editar o plano mantém a edição e o Dia 1** (navegador)
  Na if-then em en, troquei a âncora de "Read" para o almoço ("After lunch, I will read.") e mudei para pt-BR: a frase
  ficou "Depois do almoço, eu vou ler.". Na journey-summary, escolhi sexta, 20 de novembro, e troquei para pt-BR: a
  opção "Começar em sexta-feira, 20 de novembro de 2026" continuou marcada.

- [x] ✅ **Escolher o idioma atual não grava; toque duplo grava uma vez** (navegador, contando o SQL)
  Escolher English com o app em en, na welcome, fechou a folha e não gerou nenhuma escrita em `settings`. O mesmo nos
  Ajustes com pt-BR. Um `dblclick` em "Português (Brasil)" gerou um único `INSERT INTO settings` com `pt-BR`. Nas
  quatro trocas seguidas da health e da result, foram quatro escritas, uma por troca.

- [ ] 🔒 **Erro ao gravar o idioma aparece na folha** (unit parcial)
  O caso "falha ao gravar propaga o erro e o texto fica no idioma anterior" passa. A mensagem `errors.<code>` dentro da
  folha não foi vista: o navegador não tem cenário simulado que faça o `SettingsRepository.set` falhar.

- [x] ✅ **Restaurar backup pela primeira pergunta mantém o idioma do seletor (LF-T9)** (navegador e unit)
  Exportei um backup com o app em en (`settings` do arquivo: `language` = `en`). Apaguei tudo pelos Ajustes, escolhi
  Português na welcome (uma escrita, `pt-BR`), fui à pergunta 1 e toquei em "Já usou o app? Restaurar um backup". A rota
  abriu como `/settings?from=onboarding`. Depois de "Substituir tudo", a Hoje abriu em pt-BR ("Dia 1", "Hoje · ter., 17
  de nov.") com o programa do arquivo, e `settings.language` ficou `pt-BR` com o horário da escolha no seletor.
  Recarregar a página manteve pt-BR e a mesma linha. Os dois casos de `keepLanguage` em `BackupRepository.test.ts`
  cobrem o idioma do aparelho preservado e a ausência de linha quando não havia idioma gravado.

- [x] ✅ **Importar pelos Ajustes fora do onboarding traz o idioma do arquivo (LF-T10)** (navegador)
  Com o app em pt-BR e um programa, abri os Ajustes pelo Perfil (`/settings`, sem parâmetro) e importei o mesmo arquivo.
  Depois de "Substituir tudo", a Hoje abriu em en e `settings.language` ficou `en`, o valor do arquivo.

- [x] ✅ **Recarregar em en na plan-review volta em en (LF-T11)** (navegador)
  Com a plan-review em en, recarreguei a página: voltou em `/plan-review` com "Review your plan", selo "🇺🇸 EN" e
  `i18n.language` = `en`.

- [x] ✅ **O seletor dos Ajustes marca o idioma do texto (LF-T12)** (navegador)
  Com o app em en, os Ajustes marcaram "Change language to English". Escolher Português gravou uma vez, trocou a tela
  para "Ajustes" e passou a marcação para "Mudar o idioma para Português (Brasil)".

- [ ] 🔒 **A escolha sobrevive a fechar o app no iPhone (LF-T14)**
  Trocar para English na tela do plano, fechar o Expo Go por completo e reabrir deve mostrar o app em English. No
  navegador, o recarregamento (LF-T11) e o LF-T9 passaram; o aparelho fica no roteiro.

- [ ] 🔒 **Toque no seletor sobre a arte das boas-vindas no Expo Go (LF-T13)**
  No navegador o toque abre a folha. O defeito original foi relatado no iPhone, então só o aparelho fecha este item.

- [ ] 🔒 **Fast Refresh com o app em English mantém o idioma (LF-T15)**
  Coberto por `reinit.test.ts` e pelo caso de dessincronia de `languageChoice.test.ts`. A confirmação depende de salvar
  um arquivo de `src/i18n` com o Expo Go ligado.

- [ ] 🔒 **VoiceOver, bandeira e lembrete no idioma novo (I1 a I4)**
  Ordem de leitura com o seletor antes do título na plan-review e na contract, bandeira inteira no `Pill`, fechar a
  folha com o gesto de escape sem trocar e o próximo lembrete no idioma escolhido no refazer. Só no aparelho.
