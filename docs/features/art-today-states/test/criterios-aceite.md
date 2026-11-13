# Critérios de Aceite (Checklist)

Feature `art-today-states` (F8, arte nos avisos da Hoje, no check-in e na revisão). Status de cada item: ✅ verificado
e correto, ❌ falha, 🔒 só dá para verificar no iPhone. Entre parênteses, o instrumento. Textos de tela aparecem entre
aspas, como o app mostrou.

Ambiente: `CI=1 pnpm exec expo start --web --port 8091`, sessão `ats` do `agent-browser` com perfil em disco
temporário e relógio deslocável por init script (`hrpgClockOffsetMs` no `localStorage`, fixado ao meio-dia para não
cruzar a meia-noite durante a passada). Viewports 390 × 844 e 375 × 667 com `deviceScaleFactor` 3. Programa criado
pelo questionário (`water`, `social_media`, `wake_on_time`, `post_meal_walk`), começando em 12/11/2026. A troca de
idioma foi feita uma vez pela bandeira dos Ajustes e, nas outras telas, pelo `i18n.changeLanguage` do console.

- [x] ✅ **C1. Aviso de dia difícil com a miniatura `hard_day`** (navegador, en e pt-BR, 390 e 375)
  Com "Low"/"Baixa" na folha de check-in, a Hoje mostra "Today the minimum counts" / "Hoje vale o mínimo" com uma
  miniatura de 56 × 56 pt e raio 8 à esquerda, no card de borda laranja `rgb(252, 106, 0)`. A imagem fica com 84 ×
  56 pt e deslocada 17 pt para a esquerda, então a janela mostra de 20% a 87% da largura (foco `x: 0.6`); no recorte
  a 3x aparecem o rosto e as mãos com a caneca. A coluna de texto tem 260 pt a 390 e 245 pt a 375, sem estouro
  horizontal (`scrollWidth` igual à largura da tela). Este é o sinal de pronto da spec.

- [x] ✅ **C2. "Voltar ao plano normal" tira o aviso** (navegador, en, 390)
  Tocar em "Back to the normal plan" troca o selo para "Normal energy" e o aviso some, com a miniatura junto. Nenhuma
  miniatura de 56 pt sobra na tela.

- [x] ✅ **C3. Folha de energia com os três retratos** (navegador, en 390 e pt-BR 375)
  Cada opção tem um círculo de 56 pt (raio 28) com o retrato do nível: `energy_low`, `energy_normal` e
  `energy_high`, cada um num arquivo diferente. O recorte de cabeça e ombros (`ENERGY_PORTRAIT_CROP` `{ x: 0.15, y: 0,
  size: 0.7 }`) deixa a imagem com 80 × 80 pt dentro do círculo. No print a 3x, os três rostos ficam inteiros no
  círculo; só a ponta do cabelo encosta na borda de cima no "Normal" e no "Alta". Nenhum ícone vetorial sobra.

- [x] ✅ **C4. Opção marcada e altura da folha** (navegador, en 390 e pt-BR 375)
  A opção marcada mantém a borda `rgb(252, 106, 0)` e o fundo laranja translúcido. As linhas "Normal" e "Alta" têm
  74 pt; a "Baixa" tem 96 pt porque a descrição ocupa três linhas. A folha mede 480 pt nos dois tamanhos (o plano
  estimava perto de 420), abaixo do teto de cerca de 600 pt no SE, sem rolagem interna e sem texto cortado. No SE o
  "Pular" termina em y 635 de 667.

- [x] ✅ **C5. Rótulos de acessibilidade da folha** (navegador)
  As opções continuam anunciadas como "Low energy", "Normal energy", "High energy" em en e "Energia Baixa", "Energia
  Normal", "Energia Alta" em pt-BR. O círculo do retrato fica sob `aria-hidden="true"` e não aparece no snapshot de
  acessibilidade.

- [x] ✅ **C6. Aviso de resgate com a arte `rescue`** (navegador, pt-BR 375 e en 390)
  Com água e redes sociais feitas no Dia 1 e o relógio no Dia 4, a Hoje mostra três avisos: "RESGATE · BEBER ÁGUA",
  "RESGATE · LIMITE DE REDES SOCIAIS" e "RESGATE · ACORDAR NO HORÁRIO" (en: "RESCUE · DRINK WATER" etc.). Os três
  usam a mesma miniatura `rescue.webp` de 56 pt, com a janela de 17% a 83% da largura; o personagem amarrando o tênis
  aparece inteiro. O nome da quest só aparece no eyebrow, efeito aceito na ATS-Q3.

- [x] ✅ **C7. O botão do resgate grava e tira o aviso** (navegador + banco, en 390)
  "Do the minimal version of Drink water now" tira o aviso da água, a aba Done passa a 1 e o banco ganha a conclusão
  de `water` em 2026-11-15. Os outros dois avisos continuam com a mesma arte. A conclusão saiu com `minimal` 0, que é
  o comportamento do resgate na semana 1 já registrado na `quantity-progress`, fora desta feature.

- [x] ✅ **C8. Cena `all_done` no dia completo de hoje** (navegador, en e pt-BR, 390 e 375)
  Com as duas quests do Dia 1 feitas e a celebração fechada, a aba A fazer mostra um quadro 3:2 de largura total
  (358 × 239 pt a 390; 343 × 229 pt a 375), raio 16 (`radius.lg`), fundo `rgb(26, 22, 19)` e a imagem em `cover`, com
  o personagem sentado no telhado inteiro. "All done for today." / "Tudo feito por hoje." vem logo abaixo, na cor
  muted. No SE o texto começa em y 675, abaixo da dobra; rolando até o fim, ele termina em y 602, acima da barra de
  abas (y 619).

- [x] ✅ **C9. A cena aparece já no primeiro quadro** (navegador, amostragem por `requestAnimationFrame`)
  Ao voltar da aba Feitas para A fazer, o texto apareceu num quadro sem a imagem e o fundo da cena entrou no quadro
  seguinte, 24 ms depois. Num `reload` frio, o intervalo foi de 10 ms. Com a imagem já carregada, não há quadro
  vazio perceptível, mesmo sem o `defaultSource` que o `SceneBackdrop` usa.

- [x] ✅ **C10. Nenhum outro estado vazio ganha a cena** (navegador)
  A aba Feitas do dia completo mostra a linha do bônus do dia e nenhuma cena. O Dia 1 completo, visto a partir do
  Dia 4, mostra só "Nothing left for this day.". Hoje com água feita e as outras duas puladas (Dia 4) mostra só "Nada
  pendente neste dia.". Hoje com as três quests do dia puladas (Dia 6) mostra só o mesmo texto. Em nenhum desses
  casos existe um elemento com `all_done` no fundo.

- [x] ✅ **C11. Abertura da revisão com `review_intro`** (navegador, pt-BR 390 e en 375)
  No Dia 8, com a semana 1 sem revisão, `/review` abre com o fundo `review_intro.webp` em `cover` (1266 × 844 pt a
  390; 1001 × 667 pt a 375), foco 50% e o véu `graduation`. "Hora da revisão" / "Review time", os três tiles e os
  botões ficam legíveis sobre o véu. O rosto fica perto do centro horizontal, porque a janela vai de 31% a 69% da
  largura. No SE, o eyebrow e o título ficam sobre a boca e o queixo do personagem (observação O1 do relatório).

- [x] ✅ **C12. O resultado da revisão continua com `plan_day`** (navegador, en 390)
  "Start the review" abre `/review/result` com a faixa do topo em `plan_day.webp` (390 × 260 pt) e os cards de cada
  quest com a cena própria. A troca da abertura não mexeu na faixa (ATS-Q2).

- [x] ✅ **C13. Sem a arte, cada lugar volta ao visual anterior** (navegador, `scenes.ts` alterado e restaurado)
  Com as sete entradas novas de `EXTRA_ART` em `null`: a abertura da revisão usa `plan_day.webp`; a folha mostra os
  ícones vetoriais de 22 × 22 pt, as linhas "Normal" e "Alta" voltam a 60 pt e a "Baixa" fica em 96 pt; o aviso de
  dia difícil não tem imagem e o título começa em x 31; o resgate mostra a cena da quest (`social_media.webp`); a aba
  A fazer do dia completo mostra só "Tudo feito por hoje.", 21 pt abaixo das abas e sem quadro. O arquivo voltou
  idêntico ao backup (`cmp`, mesmo MD5 de antes).

- [x] ✅ **C14. Falha de carga da cena `all_done`** (navegador, `all_done: { uri: "missing.webp" }`)
  A aba A fazer do dia completo termina só com o texto. Na montagem, o quadro vazio de 358 × 239 pt aparece por cerca
  de 50 ms (três quadros) antes de sumir, e o texto sobe junto. É o achado A1 do relatório, de baixa severidade.

- [x] ✅ **C15. Falha de carga do retrato `energy_low`** (navegador, `energy_low: { uri: "missing.webp" }`)
  A opção "Baixa" mostra um círculo liso de 56 pt na cor `rgb(26, 22, 19)`, sem o ícone vetorial; as outras duas
  opções mantêm os retratos. O rótulo e a descrição continuam legíveis. Era o comportamento esperado pelo código e
  aceito na ATS-D7 (achado 🟢 herdado do `review.md`).

- [x] ✅ **C16. As imagens ficam fora do leitor de tela** (navegador)
  As miniaturas dos avisos, os círculos da folha, o quadro do `all_done` e o fundo da revisão ficam todos sob
  `aria-hidden="true"`. Nenhum snapshot de acessibilidade da passada listou imagem. Nenhuma chave de i18n entrou
  (ATS-Q4).

- [x] ✅ **C17. O registro passa com as sete artes e cada entrada aponta para o próprio arquivo** (Vitest)
  `pnpm test` passa com 69 arquivos e 1470 testes. O teste novo `sceneImports.test.ts` reprova se uma entrada do
  registro importar o arquivo de outro nome. Trocar os imports de `energy_low` e `energy_high` passava nos 31 testes
  de antes e reprova no novo.

- [x] ✅ **C18. Programa em andamento preservado** (navegador + banco)
  A feature não grava nada. Do Dia 1 ao Dia 8, XP, conclusões, pulos e check-ins seguiram como antes, e as três
  trocas do `scenes.ts` (com recarga do bundle) não mexeram no banco do navegador.

- [ ] 🔒 **C19. Nitidez a 3x no iPhone** (manual, ATS-P1)
  O print do navegador com `deviceScaleFactor` 3 mostra os retratos e as miniaturas nítidos, mas o render do
  `Image` nativo no Expo Go é outro. Conferir no aparelho os três retratos da folha, as miniaturas dos avisos e a
  cena do dia completo.

- [ ] 🔒 **C20. VoiceOver** (manual, ATS-P1)
  No navegador as imagens ficam sob `aria-hidden`; no iOS, o equivalente depende do `accessibilityElementsHidden` e
  do `importantForAccessibility` do React Native. Conferir que o VoiceOver pula as artes e lê só o texto de cada aviso
  e o rótulo de cada opção.

- [ ] 🔒 **C21. Rolagem da Hoje com a cena do dia completo no iPhone SE** (manual, ATS-P1)
  No navegador a 375 o texto fica abaixo da dobra e aparece com a rolagem. Conferir no aparelho que a rolagem é suave
  e que o texto não fica atrás da barra de abas.
