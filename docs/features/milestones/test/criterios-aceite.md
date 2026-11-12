# Critérios de Aceite (Checklist)

Feature `milestones` (fatia 1). Status: ✅ verificado e correto, ❌ falha, 🔒 só no iPhone (não verificado). Entre
parênteses, o instrumento. MS-T1 a MS-T17 vêm da §10 do `analyze/plan.md`; V1 a V4 são itens do "Verificar no
`/test`" do `review/review.md`; I1 a I4 são o roteiro manual. Textos de tela entre aspas, como o app mostrou.

Ambiente: `CI=1 pnpm web` na 8081, sessão `qa5` do `agent-browser`, relógio por init script, banco lido e alterado
pelo console. Conclusões de dias passados foram inseridas por SQL quando o caso pedia vários dias; o dia do marco foi
concluído pela tela.

- [x] ✅ **MS-T1. Primeiro uso até o contrato** (navegador, en, 390)
  "LAST STEP", "Your commitment", "I will complete at least 70% of my plan by January 18, 2027." (o Dia 66 do resumo),
  quatro `radio` desmarcados ("7 days in a row, 50 XP bonus" a "50 days…, 300 XP bonus"), a nota "Pick a goal to
  sign." e o botão "Hold to sign" com `aria-disabled=true`.

- [x] ✅ **MS-T2. Escolher e assinar** (navegador + banco)
  Com 7 escolhido, mouse pressionado por 2,5 s: um único `UPDATE programs SET streak_contract = ?,
  commitment_signed_at = ?`, `streak_contract = 7`, `commitment_signed_at` preenchido e navegação para `/reminders`
  (permissão ainda não pedida). "Not now" levou à Hoje.

- [x] ✅ **MS-T3. Soltar antes de 1 s** (navegador + banco)
  Soltar com a barra em 59,4% voltou a largura para 0%; `streak_contract` e `commitment_signed_at` continuaram nulos e
  dava para tentar de novo.

- [x] ✅ **MS-T4. Segurar além do tempo** (navegador + banco)
  Os 2,5 s do MS-T2 geraram uma gravação e uma navegação.

- [x] ✅ **MS-T5. Fechar no meio** (navegador)
  Programa gravado sem contrato e abertura na raiz `/`: o app foi para `/contract`.

- [x] ✅ **MS-T6. Programa antigo sem contrato** (navegador + banco)
  `streak_contract` posto em `NULL` e relógio no Dia 10: a raiz abriu o contrato; assinar levou a lembretes e Hoje.

- [x] ✅ **MS-T7. Programa terminado sem contrato** (navegador)
  Mesmo banco com o relógio no Dia 70: o app não abriu o contrato. Foi para `/review` ("WEEK 10 CLOSED"), porque a
  revisão da última semana estava pendente.

- [x] ✅ **MS-T8. Contrato já assinado** (navegador)
  `/contract` com contrato assinado redirecionou para `/today`. A primeira abertura direta deu "DB_OPEN_FAILED" com o
  banco preso pela página anterior; recarregar resolveu, como já registrado em relatórios anteriores.

- [x] ✅ **MS-T9. Insight no Dia 1** (navegador, en e pt-BR)
  O primeiro card do Insight é "66-DAY COMMITMENT" com "It starts counting once Day 1 is over." / "COMPROMISSO DOS 66
  DIAS" com "A conta começa quando o Dia 1 terminar.".

- [x] ✅ **MS-T10. Insight com andamento** (navegador + banco)
  Dia 7 com contrato 7: "100% of the plan · goal 70%" com 10 de 10 nas linhas por quest e barra dourada
  (`rgb(217, 164, 63)`); com 6 de 10, "60%" e barra laranja (`rgb(252, 106, 0)`); com 7 de 10, "70%" e barra dourada.
  A porcentagem é a soma das conclusões por quest. Data "Until January 18, 2027".

- [x] ✅ **MS-T11. Marco do contrato** (navegador, en e pt-BR)
  No Dia 7, ao concluir a última quest: "Day complete" ("70 from quests + 75 bonus") e, depois de "Continue", "7 days in
  a row" com "+50 XP", a pílula "7 days, reached" marcada e "Continue" de volta à Hoje. No `xp_ledger`, uma linha
  `streak_milestone` de 50 com `streak_days = 7`. Num segundo programa que cruzou o nível no mesmo toque, a ordem foi
  "Dia completo", "Nível 2" e "7 dias seguidos".

- [x] ✅ **MS-T12. Marco não repete** (navegador + banco)
  Desfazer o bloco de foco tirou `full_day` e `streak_milestone` do `xp_ledger`; concluir de novo devolveu os dois e
  nenhum diálogo abriu.

- [x] ✅ **MS-T13. Marco com dias de versão mínima** (navegador + banco)
  Dias 1 a 6 gravados com `minimal = 1`, check-in "Energia Baixa" no Dia 7 e as três quests concluídas: sequência 7 e
  "META DE DIAS SEGUIDOS CUMPRIDA". As conclusões do Dia 7 ficaram com `minimal = 0`, porque na fase 1 a meta já é a
  versão mínima.

- [x] ✅ **MS-T14. Início futuro** (navegador)
  Com início em 14 de novembro o contrato diz "by January 18, 2027"; com início em 22 de novembro, "até 26 de janeiro
  de 2027". O Insight antes do Dia 1 não mostra andamento.

- [x] ✅ **MS-T15. Refazer** (navegador, pt-BR)
  Ajustes → Refazer → resumo → "Começar em dom., 22 de nov." passou pelo contrato de novo; o programa novo ficou com
  contrato 30 e o Insight dele mostrou "A conta começa quando o Dia 1 terminar.".

- [x] ✅ **MS-T16. Leitor de tela** (navegador)
  Opções como `radio` com dias e bônus; pílulas com "7 days, reached"; barra do Insight como `progressbar "100% of the
  plan done, goal 70%"`. A dica "Segure por 1 segundo…" não aparece na árvore do navegador, porque o React Native Web
  não publica o `accessibilityHint`; a leitura dela fica no I2.

- [x] ✅ **MS-T17. Reduzir movimento** (navegador, pt-BR, 375)
  Com `prefers-reduced-motion: reduce`, a barra ficou em 0% durante o toque e a assinatura saiu depois de 1 s
  (`streak_contract = 30`).

- [x] ✅ **V1. Teclado: Espaço e Enter segurados** (navegador + banco)
  Espaço real (`key " "`) por 1,4 s assinou. Uma sequência de 37 `keydown` repetidos durante a pressão não reiniciou o
  timer e a assinatura saiu, com Espaço e com Enter. No React Native Web só o primeiro `keydown` inicia a pressão; os
  repetidos são ignorados enquanto ela dura.

- [x] ✅ **V2. `/today` direto sem contrato** (navegador)
  Com o contrato em `NULL`, abrir `/today` pela URL mostra a Hoje. Registrado; a decisão continua aberta no review.

- [x] ✅ **V3. Rótulo legível com a barra por baixo** (navegador, pt-BR, 390)
  Com a barra em 57%, "Segure para assinar" segue legível sobre o laranja escuro e a barra lê como progresso. O
  contraste de 4,88:1 calculado no review não foi medido aqui; a conferência foi visual.

- [x] ✅ **V4. Backup da versão 6 importado** (navegador + banco)
  Arquivo `schemaVersion: 6` sem `commitment_signed_at`: importou, o programa ficou com a coluna nula e o app abriu no
  contrato.

- [ ] 🔒 **I1. Toque longo real** (iPhone)
  Segurar com o dedo, soltar antes e depois de 1 s.

- [ ] 🔒 **I2. VoiceOver** (iPhone)
  A dica de segurar é lida e o toque duplo assina direto (ação `activate`).

- [ ] 🔒 **I3. Migration 0007 com o programa real** (iPhone)
  Depois de atualizar, o programa em andamento abre no contrato (MS-P1, com backup antes).

- [ ] 🔒 **I4. Marco com o relógio real** (iPhone)
  Sete dias seguidos de verdade abrem "7 dias seguidos" no sétimo.
