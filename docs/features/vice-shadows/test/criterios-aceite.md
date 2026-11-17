# Critérios de Aceite (Checklist)

Feature `vice-shadows`. Status por item: ✅ verificado e correto, ❌ falha, 🔒 não verificado (só no iPhone ou sem
medição nesta rodada). Entre parênteses, o meio da verificação.

Ambiente: uma subida de `pnpm web` na porta 8081 e uma sessão do `agent-browser`. Hoje no navegador era terça-feira,
17 de novembro de 2026. Os programas foram semeados por backup (sementes A a D, descritas no `report.md`), com
`start_date` no passado em vez de relógio adiantado.

- [x] ✅ **VS-R1 e VS-R8. Sombra forte no Dia 1, com o número exato do que falta** (unit e navegador, pt-BR e en,
  390 × 844 e 375 × 667)
  Com V1 = álcool e o programa no Dia 1, a tela de "Sem álcool" mostra o card "SOMBRA DO ÁLCOOL", "Forte", "Mais 7
  seguidas para enfraquecê-la" e "Cada dia agendado sem beber a enfraquece.", com `vice_alcohol_strong` em 112 × 112 e
  opacidade cheia. Em en: "ALCOHOL SHADOW", "Strong", "7 more in a row to weaken it", "Every scheduled day without
  drinking weakens it.". Os limites 0, 6, 7, 20, 21 e 40 estão em `viceShadow.test.ts` (VS-R1), e o "quanto falta" 4,
  18 e `null` em VS-R8.

- [x] ✅ **VS-R7. A ocorrência de hoje ainda não feita não conta; feita, conta na hora** (unit e navegador)
  No Dia 1, concluir "Sem álcool" mudou o texto de "7 more in a row" para "6 more in a row" ao reabrir a quest. Na
  semente B, a refeição equilibrada estava com streak 6 ("Forte", "Mais 1 seguida para enfraquecê-la", singular
  correto); concluída hoje, a tela passou a "Enfraquecida", "Mais 14 seguidas para deixá-la quase vencida". Testes
  "VS-R7" no motor.

- [x] ✅ **VS-R1 com fallback. Álcool enfraquecido usa a arte forte com opacidade menor** (unit e navegador, pt-BR e
  en, 390 e 375)
  Com 9 seguidas, "Sem álcool" mostra "Enfraquecida" / "Weakened" e "Mais 12 seguidas para deixá-la quase vencida" /
  "12 more in a row to almost beat it". A arte é `vice_alcohol_strong` com opacidade 0,70 no `View` em volta, porque o
  álcool não tem `_weak`. A junk food enfraquecida mostrou o mesmo fallback. O salto de dois estágios e o vício sem arte
  nenhuma ficam provados em `scenes.test.ts` ("sombras dos vícios"), sem cenário de navegador.

- [x] ✅ **F3. Cigarro enfraquecido usa a própria arte em opacidade cheia** (navegador, pt-BR e en)
  Com 9 seguidas, "Sem cigarro" mostra "Enfraquecida", "Mais 12 seguidas…" e `vice_smoking_weak` com opacidade 1.

- [x] ✅ **VS-R4. Duas faltas seguidas depois de 7 conclusões: resgate com a recaída e sombra de volta a forte**
  (unit e navegador, pt-BR 390 e en 375)
  "Sem pornografia" com 7 seguidas e duas faltas: a Hoje do Dia 10 mostra "RESGATE · SEM PORNOGRAFIA" / "RESCUE · NO
  PORN" com a miniatura `vice_relapse` em 56 × 56 dentro da caixa de 56 × 56, inteira e sem o corte de 3:2. A tela da
  quest mostra "Forte" e "Mais 7 seguidas para enfraquecê-la". Tocar "Fazer a versão mínima agora" tirou o aviso e a
  tela passou a "Mais 6 seguidas". Os quatro testes "VS-R4" cobrem quase vencida → enfraquecida, enfraquecida → forte,
  forte continua forte e falta com streak já em 0.

- [x] ✅ **F5. Resgate de quest que não é de vício mantém a arte de sempre** (navegador)
  No mesmo dia, "RESGATE · BEBER ÁGUA" mostra `rescue.webp` em 84 × 56, cortado em 3:2 dentro da caixa de 56 pt, como
  antes da feature.

- [x] ✅ **VS-R6. Falta isolada depois de 7 seguidas não mexe na sombra** (unit)
  "VS-R6: falta isolada depois de 7 seguidas mantém a enfraquecida" passa. Não percorrido no navegador; a regra do
  resgate em si não mudou.

- [x] ✅ **VS-R2. Só a quest de um vício marcado tem sombra** (unit e navegador)
  Sem redes em V1, "Limite de redes sociais" e "Beber água" abrem sem a seção da sombra. "Refeição com proteína e
  vegetais" com junk food marcada mostra "SOMBRA DA JUNK FOOD" e "A refeição equilibrada toma o lugar da junk food:
  cada dia cumprido enfraquece a sombra." (en: "A balanced meal takes the place of junk food: every day you do it
  weakens the shadow."). Os três testes "VS-R2" passam.

- [x] ✅ **VS-R11. Os vícios saem de D1 com Disciplina e de V1 sem ela** (unit e navegador)
  As sementes A, B e D usam A2 sem Disciplina e V1; a semente C usa A2 com Disciplina, D1 = cigarro, álcool e junk food,
  e D2. Nos dois caminhos as sombras certas apareceram. Testes "VS-R11" em `questionnaire.test.ts`.

- [x] ✅ **VS-R3. Quest removida não tem sombra; pausada mantém** (unit e navegador)
  Na revisão da semana 5 da semente C, "Sem cigarro" foi removida e "Sem álcool" pausada. Abertas pelo Dia 35 (o último
  dia em que as duas estavam no plano), a de cigarro abre sem a seção e a de álcool mostra "SOMBRA DO ÁLCOOL", "Forte",
  "Mais 7 seguidas". Abertas hoje (pelo Insight), as duas caem na tela de quest ausente no dia ("Sem álcool não está no
  plano deste dia."), que não mostra a sombra em nenhum caso. Graduada sem sombra: teste "VS-R3: quest graduada não tem
  sombra", sem cenário de navegador.

- [x] ✅ **VS-R9. A revisão mostra a mudança de estágio da semana, verde ao enfraquecer e cinza ao crescer** (unit e
  navegador, pt-BR 390 e en 375)
  Semente D (Dia 8, semana 1 com "Sem álcool" 7 de 7): o card mostra "A sombra do álcool enfraqueceu." em `#629F3D`
  (`colors.success`); água e redes não têm linha. Semente C (Dia 36, semana 5): "A sombra da junk food enfraqueceu." em
  verde, "A sombra do cigarro voltou a crescer." em `#A39A8C` (`textMuted`) e nenhuma linha em "Sem álcool", que ficou
  forte nas duas pontas. Em en: "The junk food shadow weakened." e "The smoking shadow grew back.". Depois de confirmar
  a revisão D, a tela de "Sem álcool" no Dia 8 mostrou "Enfraquecida" e "Mais 14 seguidas".

- [x] ✅ **Linha da sombra fixa enquanto a pessoa decide** (navegador)
  Na decisão de "Sem cigarro" (abaixo de 25% por 2 semanas), escolhi em sequência "Trocar por Ler", "Pausar",
  "Remover do plano" e "Manter como está". Depois de cada escolha, "Sua escolha: …" mudou no card e a linha "A sombra do
  cigarro voltou a crescer." continuou no mesmo lugar e na mesma cor.

- [x] ✅ **VS-R10. Quest que gradua na revisão não mostra a mudança** (unit)
  "VS-R10: graduação esconde a mudança de estágio" passa. Não percorrido no navegador; a graduação exige duas semanas
  de notas altas.

- [x] ✅ **Quase vencida a partir de 21 seguidas** (unit)
  Coberta por VS-R1 (21 e 40) e VS-R8 (`null` no quase vencido). O plano dispensa o roteiro no navegador.

- [x] ✅ **Erro ao ler as respostas deixa a feature sem sombra e sem tela de erro** (unit novo e navegador)
  Com o `payload` da linha de `answers` trocado por `{corrompido`, a Hoje do Dia 10 abriu normalmente, e o resgate de
  "Sem pornografia" passou a usar `rescue.webp` em vez da recaída. As telas de "Sem álcool" e "Sem pornografia" abriram
  sem a seção da sombra e sem mensagem de erro. Teste novo `loadAnsweredVices.test.ts`: payload ilegível e tabela
  ausente devolvem `[]` sem lançar.

- [x] ✅ **Programa em andamento ganha a sombra já no estágio do histórico** (navegador)
  Nenhuma semente gravou estágio: o banco só tem conclusões. Na primeira abertura, cada quest mostrou o estágio
  calculado do histórico (forte, enfraquecida, forte de novo depois da recaída). Não há migration.

- [x] ✅ **Textos em pt-BR e en, sem corte no iPhone e no iPhone SE** (navegador)
  O card mais longo (junk food) quebra em quatro linhas ao lado da arte de 112 pt em 375 × 667, nos dois idiomas, sem
  corte. O aviso de resgate e a linha da revisão também couberam em 375. Paridade das chaves: `parity.test.ts` passa.

- [x] ✅ **VS-R12. O streak por quest continua igual** (unit)
  Os 7 testes antigos de `questStreak` passam sem mudança, mais o teste novo de `questStreakSteps`. A suíte inteira
  passa.

- [x] ✅ **As 16 artes não têm conteúdo impróprio** (computador)
  Vi as 16 lado a lado. As três da pornografia mostram um vulto encapuzado com uma tela no rosto e cabos, sem nudez nem
  conteúdo sexual. A recaída é uma massa de sombras vermelhas com garras.

- [ ] 🔒 **Nitidez das artes 612 × 612 na tela retina** (iPhone)
  Só no aparelho. Roteiro no `report.md`.

- [ ] 🔒 **VoiceOver lê o texto da seção e do aviso e pula a imagem** (iPhone)
  Só no aparelho. Roteiro no `report.md`.
