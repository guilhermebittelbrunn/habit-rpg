# Critérios de Aceite (Checklist)

Feature `app-icon-splash` (ícone, abertura e texto das notificações). Status: ✅ verificado e correto, ❌ falha, 🔒 só
dá para verificar no iPhone. Entre parênteses, o instrumento. Os textos entre aspas são os que o app ou o teste
produziram. Ambiente e repros no `report.md`.

- [x] ✅ **Lembrete diário de Flexões na semana 1 traz a versão mínima** (unit + teste descartável ponta a ponta)
  Regra AIS-R1 (PRODUCT-SPEC § Progressão, "Semanas 1–3, só a versão mínima") com o texto da AIS-R2 (§ Lembretes,
  decisão de 2026-11-11). O `reminderSchedule` com Flexões (meta 15) na semana 1, âncora "Depois de acordar", passou
  direto ao `buildReminderRequests` com o dicionário real. Saíram 20 lembretes diários, do Dia 1 ao Dia 21, todos com
  título "Flexões" e corpo "Depois de acordar, eu vou fazer 1 flexão." (en: "Push-ups", "After I wake up, I will do
  1 push-up."). A meta da semana (15) não aparece em nenhum deles, e nenhum corpo traz "ou só 1".

- [x] ✅ **O motor marca `minimal` só nas semanas 1 a 3 de quest com versão mínima** (unit)
  `reminders.test.ts`: os 21 lembretes diários das semanas 1 a 3 de Flexões têm `minimal: true`; o resgate do Dia 24,
  depois da semana 3, tem `minimal: false`. O limite é `MINIMAL_VERSION_WEEKS = 3`. Depois da semana 3 não existe
  lembrete diário (`DAILY_REMINDER_WEEKS`), então a virada da semana 3 para a 4 só afeta o resgate.

- [x] ✅ **Quest de sono continua com o horário da semana** (unit)
  Acordar no horário fica com `minimal: false` e `clock: 450`. O corpo é "Depois do café da manhã, eu vou levantar às
  08:00." (en: "After breakfast, I will get up at 08:00."), igual ao de antes da mudança. A exceção vem da mesma seção
  do PRODUCT-SPEC: os horários de sono não têm versão mínima.

- [x] ✅ **Quest sem versão mínima no catálogo fica com a ação** (unit)
  Celular fora do quarto (`minimalVersion: null`) gera lembretes com `minimal: false`, e o corpo é "Ao deitar, eu vou
  deixar o celular fora do quarto.", como antes. Se o motor marcasse `minimal` numa quest sem `minimalAction`, o guard
  `hasMinimalAction` volta para a ação comum em vez de mostrar a chave crua.

- [x] ✅ **Resgate com o texto do aviso da Hoje** (unit + teste descartável)
  Duas faltas seguidas de água (Dias 8 e 9) agendaram o resgate do Dia 10 com `minimal: true`. Título "Beber água: só o
  mínimo hoje", corpo "2 faltas seguidas. Hoje a versão mínima já basta: Um copo de água." (en: "Drink water: just the
  minimum today", "2 misses in a row. Today the minimal version is enough: One glass of water."). O `count` vem de
  `RESCUE_AFTER_MISSES`, e o plural `body_one/_other` está coberto pelo `plurals.test.ts` com 1 e 2 nos dois idiomas.

- [x] ✅ **Toda quest com versão mínima tem `minimalAction` nos dois idiomas, e só elas** (unit + descartável)
  São 21 quests com `minimalVersion`, e as 21 têm a chave em pt-BR e en; nenhuma das 11 sem versão mínima tem. O teste
  descartável montou o lembrete das 21, nos dois idiomas, e nenhum corpo contém `quests.`, `minimalAction` ou `{{`.
  Paridade de chaves: `parity.test.ts` passou.

- [x] ✅ **Abertura no iPhone padrão (390 × 844), em pt-BR e en** (navegador, fontes seguradas por CDP)
  Fundo `colors.background`, quadrado de 120 × 120 em (135, 308) com a chama de 64 × 64 centrada em (163, 336), "Habit
  RPG" 24 pt logo abaixo (y 452, 24 pt de folga) e o rodapé "66 DAYS" / "66 DIAS" em caixa alta, cor `rgb(163, 154,
  140)`, com 40 pt de margem embaixo. Nenhum `role=progressbar` na tela. As medidas batem com o artboard `Splash`
  (120, raio 28, chama 64, gap 24, rodapé 40). Com as fontes seguradas o nome sai na fonte do sistema, o que o plano
  já previa; um quadro do screencast com as fontes liberadas mostra o nome em Unbounded.

- [x] ✅ **Abertura no iPhone SE (375 × 667), em pt-BR e en** (navegador)
  Quadrado em (128, 220), nome em y 364, rodapé com 40 pt embaixo, altura da página 667 (sem rolagem). Nada cortado ou
  sobreposto. Mesmo texto do caso de 390 nos dois idiomas.

- [x] ✅ **A marca não aparece fora do boot** (navegador, CPU 6× mais lenta)
  Com o programa em andamento, um observador no DOM procurou o gradiente `appMarkShade` a cada mutação enquanto o
  teste abria a quest Beber água, voltava, trocava para Insight, Perfil e Hoje e abria Limite de redes sociais. A marca
  não apareceu em nenhuma dessas telas. O `BootLoading` está igual ao `HEAD` (`git diff` vazio).

- [x] ✅ **Depois da abertura o app segue para a tela certa** (navegador, linha do tempo no DOM)
  Primeiro uso: abertura, depois `/welcome`. Programa em andamento: abertura, depois `/today` com "Dia 1 / 66". Em
  todo boot aparece, por cerca de 70 ms, o indicador de carregamento com a barra de abas antes do conteúdo da Hoje
  (ou das boas-vindas). Na mesma passagem, por uns 45 ms, a abertura da rota `/` fica sob um cabeçalho com o título
  "index" (achado A1 do `report.md`, baixa).

- [x] ✅ **Idioma da abertura quando o salvo difere do aparelho** (navegador)
  Navegador em inglês com pt-BR escolhido nos ajustes: a abertura mostra "66 DAYS" por uns 300 ms e passa a "66 DIAS"
  quando o banco abre e o idioma salvo é aplicado; a Hoje vem em pt-BR. O plano previa isso (o idioma é o do aparelho
  até o banco abrir). Com idioma salvo igual ao do aparelho, não há troca.

- [x] ✅ **Leitor de tela na abertura** (árvore de acessibilidade do Chrome)
  Nós expostos: `generic` com nome "Carregando…" ("Loading…" em en), `StaticText` "Habit RPG" e `StaticText` "66 DIAS".
  Os dois `svg` da marca estão dentro de nó `aria-hidden` e não entram na árvore. No VoiceOver, um `View` com
  `accessibilityLabel` sem `accessible` costuma ser pulado e os dois textos são lidos; isso fica 🔒 para o roteiro
  manual, sem bloquear o critério.

- [x] ✅ **Favicon do `pnpm web`** (curl + leitura do `.ico`)
  `GET /favicon.ico` devolve 200, `image/x-icon`, com 3 imagens de 16, 32 e 48 px (o handoff contou duas). Nas três, o
  canto superior esquerdo é `#FC6A00`, o inferior direito `#B44D02` e o centro da chama `#0C0A08`, alfa 255. O critério
  "devolve 48 × 48" do plano vale assim: o maior dos três tamanhos é 48. A aba não foi vista porque o navegador roda
  sem janela; o Chrome pediu o `/favicon.ico` e recebeu 200.

- [x] ✅ **Arquivos do ícone presos aos tokens** (unit)
  `appIcon.test.ts`: `icon.png` 1024 × 1024 e `favicon.png` 48 × 48; `icon.svg` só com `colors.accent` e
  `colors.background`, em qualquer notação de cor; `stop-opacity` igual a `APP_MARK_SHADE_OPACITY`; caminho igual ao
  `FLAME_PATH`; pixels dos dois PNG iguais ao SVG e aos tokens (canto, sombra a 30%, chama). As mutações `fill="white"`
  no SVG e um favicon gerado de um SVG com outro laranja reprovam o teste.

- [ ] 🔒 **Ícone na tela inicial do iPhone** (roteiro manual, AIS-P1)
  No Expo Go aparece o ícone do próprio Expo Go; o `icon` do `app.json` só entra no build de desenvolvimento da F9.
  O prebuild tira a transparência e pinta o fundo; o PNG já é opaco (alfa 255 medido), então não deve surgir borda
  branca.

- [ ] 🔒 **Abertura nativa e abertura no Expo Go** (roteiro manual, AIS-P2)
  A tela nativa antes do JavaScript não foi feita (sem `expo-splash-screen`). No Expo Go, abrir o app frio deve mostrar
  a abertura do JavaScript depois da tela do Expo Go.

- [ ] 🔒 **Lembrete e resgate na tela bloqueada** (roteiro manual, AIS-P3)
  O texto está provado pelo Vitest; falta ver a notificação disparar no aparelho, nos dois idiomas, com o corte de
  linha do iOS.
