# Teste: modalidade de exercício, equipamento em casa e quest de esteira (fatia 1)

Branch: `guilhermebittelbrunn/cycle-command-v3` (não protegida). Rodada autônoma do `/cycle`: nada foi commitado e
nenhuma branch foi criada. O escopo é só esta feature, medido contra o snapshot `after-weekly-availability`.

Resultado: nenhum defeito na feature. Os critérios verificáveis no navegador e na suíte passaram; três ficam 🔒 (toque
repetido sem medição, teclado e VoiceOver na B8, Expo Go). Checklist em [`criterios-aceite.md`](criterios-aceite.md).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes dos testes novos) | 87 arquivos, 2146 testes, todos passando |
| `pnpm exec vitest run -t "MT-R"` | 98 passando, em 8 arquivos |
| `pnpm test` (depois dos testes novos) | 88 arquivos, 2152 testes, todos passando |
| `pnpm typecheck` | limpo |
| `pnpm check` | limpo, 476 arquivos |

Testes criados nesta etapa (ficam no working tree, para o commit 3 do plano, "write the treadmill session in the goal
texts"):

| Arquivo | Testes |
|---------|--------|
| `src/features/review/__tests__/reviewText.test.ts` (novo) | "useReviewText: sessão da esteira": fase de velocidade com agora e próxima semana em pt-BR; en com ponto e 5.0 km/h; fase mínima com a sessão no lugar do texto genérico; quest de minutos sem sessão continua igual (4) |
| `src/features/milestones/__tests__/milestoneText.test.ts` | "useMilestoneText: esteira em formação no fim do ciclo": sessão atingida em pt-BR e em en (2) |

Nenhum teste foi desativado ou afrouxado. Os casos de referência `life-reset-run-1/2` continuam sem existir no repo
(pendência antiga, fora do escopo).

## Verificar no `/test` (lista do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| `pnpm gates` limpo, 2146 testes em 87 arquivos; `-t "MT-R"` → 98 | confirmado: 2146 em 87 e 98 |
| Casa decimal na tela: "4,5 km/h" e "5,0 km/h" nos dois idiomas | confirmado: "10 min a 4,5 km/h (≈ 0,8 km)" e "10 min at 4.5 km/h (≈ 0.8 km)" na Hoje; "7.5 km/h" em en. O "5,0" não apareceu em tela nos percursos; está medido por teste em pt-BR e en (`questText.test.ts`, `reviewText.test.ts`) |
| Erro da B8 só depois de sair do campo, com Continuar desligado | confirmado: com "1" digitado, `aria-invalid="false"` e dica normal, Continuar desligado; com "50" e blur, texto vermelho "Use a number from 100 to 250 cm" e `aria-invalid="true"` |
| `inputmode="numeric"` no `input` do web | confirmado nos dois campos, com `maxlength="3"` |
| Revisão semanal e fim de ciclo com a sessão escrita ("30 min a 4,8 km/h (≈ 2,4 km)") | confirmado na revisão em pt-BR com a semana semeada; fim do ciclo confirmado por teste novo (sem percurso no navegador) |
| Smoke do bundle web | confirmado: o app subiu e foi percorrido inteiro |

## Evidências

### MT-T1, MT-T2, MT-T3 e MT-T7 (en, 390 × 844, primeiro uso)

Respostas: A1 "It's going well, but I want to grow"; A2 só Career; F1 read more; V1 none; B2 "None, I don't exercise
yet"; B5 Treadmill; B6 None; B7 Walking outside; B8 Mostly inactive, sem altura e peso; S1 fairly well; S2 not now; S4
healthy; S5 about the same; S12 every day; S6 need structure; S7 8; S8 little by little; S9 45 min; S10 morning; S11
Waking up, Lunch, Getting home, Going to bed.

- B5, B6 e B7 com "None"/"No preference" exclusivos, medidos marcando e desmarcando (detalhes no checklist).
- B8 em "9 of 20". Sequência de campos: "1" sem erro; "50" + Tab com erro; "1a7b0" virou "170"; peso "400" com erro
  "Use a number from 30 to 300 kg"; "4000" parou em "400"; apagar com Backspace religou o Continuar.
- Plano se-então: Drink water 7×, Social media limit 7×, Home treadmill 1× ("After I wake up, I will walk on the
  treadmill.", "Already doing it: not yet"), Read 4×. Revisão do plano: "Quests no plano" 4, esteira no pilar Body com
  "minimal version: 10 minutes on the treadmill".
- Hoje (Dia 1): card "Home treadmill / Minimal version: 10 min at 4.5 km/h (≈ 0.8 km) / 1× a week", na sequência de
  "After I wake up", sem miniatura. Tela da quest: "TODAY 10 min at 4.5 km/h (≈ 0.8 km)", "WEEK 1 0/1", "+35 XP", "Week 1
  of 3 on the minimal version", "STRENGTH +1 · CONFIDENCE +1", fundo padrão. Histórico: "Week 1 · in progress / 10 min
  at 4.5 km/h (≈ 0.8 km) · 1× · 0/1".
- Conclusão: 0 → 35 XP, "Done (1)", "1 in a row"; desfazer: 0 XP, "To do (3)".
- Mesma Hoje em pt-BR: "Esteira em casa / Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km) / 1× por semana"; tela da quest
  "HOJE 10 min a 4,5 km/h (≈ 0,8 km)"; histórico "Semana 1 · em andamento / 10 min a 4,5 km/h (≈ 0,8 km) · 1× · 0/1".

### MT-T9 e MT-R11 (pt-BR e en, 375 × 667, programa semeado)

Semeadura: exportei o backup pela tela de Ajustes, li o arquivo do `MemoryBackupFiles` do web pelo registro de módulos
do Metro (`__r(<id de src/features/backup/files/index.web.ts>).getBackupFiles().listShared()`), editei o JSON fora do
repo (em `/tmp`) e devolvi com `stage(...)` seguido de "Importar backup" → "Substituir tudo". O programa passou a começar
em 20 de outubro, com as semanas 1 a 3 revisadas, a semana 4 com a esteira em `goal: 30` e `rampSteps: 4`, e todas as
quests feitas em todos os dias marcados da semana 4.

- Revisão da semana 4 ("REVISÃO · SEMANA 4 DE 10", 100%, bônus +100). Card da esteira: "1 DE 1 · 100%", "AVANÇA", "Um
  dia a mais (sexta-feira) e meta nova", "Agora: 30 min a 4,8 km/h (≈ 2,4 km) · 1× por semana", "Próxima semana: 30 min
  a 5,1 km/h (≈ 2,6 km) · 2× por semana".
- Depois de confirmar: Hoje no Dia 29 com "Esteira em casa / Meta: 30 min a 5,1 km/h (≈ 2,6 km) / 2× por semana", e a
  tela da fase 2 ("Construção").
- Histórico: semanas 1 a 3 com "10 min a 4,5 km/h (≈ 0,8 km) · 1× · 1/1", semana 4 com "30 min a 4,8 km/h (≈ 2,4 km) ·
  1× · 1/1", semana 5 "em andamento" com "30 min a 5,1 km/h (≈ 2,6 km) · 2× · 0/2". Em en: "30 min at 4.8 km/h (≈ 2.4
  km)" e "30 min at 5.1 km/h (≈ 2.6 km)".
- Check-in "Baixa": card "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km) / Metade do XP"; em en "Minimal version: 10 min at
  4.5 km/h (≈ 0.8 km) / Half the XP".

### MT-T8 (pt-BR, 375 × 667, respostas da versão 4)

Mesmo programa semeado, com a esteira trocada por `strength_training` (meta de 30 a 50 min) e respostas na versão 4:
Saúde e Disciplina em A2, B5 `["gym"]`, B2 2 ou 3 dias, S12 com os sete dias, sem B6 a B8. A importação mostrou "1
ciclo", "76 conclusões". A revisão da semana 4 abriu e mostrou "Treino de força (academia)", "Agora: 30 min · 1× por
semana", "Próxima semana: 32 min · 2× por semana" e a sugestão "Flexões" ("Começa com: versão mínima (1 flexão) · 2×
por semana"). Confirmada, a Hoje abriu com "Treino de força (academia) / Meta: 32 min". O backup exportado em seguida
trouxe a linha de respostas com `questionnaire_version` 4 e B5 `["gym"]`, sem regravação.

### MT-T5, MT-T10 (pt-BR, 375 × 667, "Refazer o questionário")

Respostas: A1 "Vai bem, mas quero evoluir"; A2 só Saúde; B1 fôlego; B3 sem tempo; B4 Nenhuma; V1 Nenhum; B2 "4 dias ou
mais"; B5 Esteira; B6 Academia; B7 Esteira em casa; B8 Treino regular, 170 cm e 100 kg; S1 durmo bem; S2 agora não; S4
como bem; S5 todo dia parecido; S12 Todos; S6 já sou disciplinado; S7 8; S8 pode puxar; S9 uma hora; S10 manhã; S11
Acordar, Almoço, Chegar em casa, Deitar.

- B8 em 375 × 667: lista, frase de privacidade, campos lado a lado e rodapé visíveis rolando; a dica de altura quebra em
  duas linhas.
- Plano: Beber água, Limite de redes sociais, Caminhada ou corrida 3×, Abdominais 3×. "Trocar Caminhada ou corrida"
  ofereceu Esteira em casa e Flexões; com a troca, a jornada listou "Esteira em casa 4×".
- Hoje: "Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km) / 4× por semana". O backup exportado trouxe B8
  `{"activity":"regular_training","heightCm":170,"weightKg":100}` e a meta da esteira com partida de 15 min a 4,5 km/h.

### MT-T4 (en, 375 × 667, "Retake the questionnaire")

A2 só Health, B2 "4 days or more", B5 Treadmill, B6 None, B7 Treadmill at home, B8 "I'd rather not say" com os campos
vazios (Continuar desligado antes da escolha, ligado depois). Contador de 22 perguntas. Plano com "Walk or run" 3× e
"Sit-ups" 3×; a troca ofereceu "Home treadmill" e "Push-ups". Hoje: "Home treadmill / Minimal version: 10 min at 7.5
km/h (≈ 1.3 km) / 4× a week".

### MT-T6 (pt-BR, 390 × 844, "Refazer o questionário")

A2 só Carreira, B2 Nenhum, B5 Esteira, B6 Nenhum, B7 só Musculação, B8 Fiquei parado. Plano: Beber água, Limite de
redes sociais, "Caminhar depois de uma refeição" 2× ("Já faço isso: ainda não") e Ler. A troca da caminhada ofereceu
Flexões e Abdominais. O texto da revisão do plano não contém "Esteira". O plano novo não foi confirmado: a tela avisa que
nada muda até a confirmação.

### Screenshots

Em `test/e2e/`, descartados pelo `.gitignore`: `01` boas-vindas en; `02` a `04` B5, B6 e B7 en 390; `05` B8 vazia en
390; `06` B8 com "1"; `07` B8 com "50" e erro; `08` campo limpo por `fill` (artefato, ver O3); `09` peso 400; `10` plano
se-então; `11` jornada; `12` Hoje en 390; `13` tela da quest en; `14` aba Feitas; `15` Hoje pt-BR 390; `16` revisão com
a esteira pt-BR 375; `17` Hoje na semana 5; `18` energia baixa; `19` Hoje do programa da versão 4; `20` B5 pt-BR 375;
`21` B7 pt-BR 375; `22` e `23` B8 pt-BR 375 em cima e embaixo; `24` Hoje do MT-T5; `25` B8 en 375; `26` Hoje do MT-T4.

## Contra o protótipo

A spec não tem artboard (`docs/SCREENS.md`, tabela de 2026-11-16). B5, B6 e B7 usam a `Question` de múltipla escolha e B8
usa a mesma lista de escolha única, com os campos embaixo. O card, a tela da quest, o histórico e a revisão usam os
componentes existentes; só o texto da meta muda. Não encontrei divergência de layout, hierarquia ou estado em relação às
outras perguntas e cards.

## Defeitos

Nenhum na feature.

## Observações

- **O1 (🟢), parênteses dentro de parênteses na revisão.** Na fase mínima, o card da revisão escreve a sessão dentro do
  "versão mínima (…)": "Agora: versão mínima (10 min a 4,5 km/h (≈ 0,8 km)) · 2× por semana". O mesmo vale para a
  sugestão de quest nova ("Começa com: versão mínima (…)"). Medido pelo teste novo em `reviewText.test.ts`, que fixa o
  texto atual; não percorri a revisão das semanas 1 a 3 no navegador. Correção possível: tirar o "(≈ …)" da sessão
  quando ela entra em `review.result.minimal`, ou trocar o formato dessa chave para "versão mínima: {{minimal}}". Se
  mudar, o teste muda junto.
- **O2 (🟢), esteira com 1× por semana.** Com B2 Nenhum, S6 "preciso de estrutura" e S8 "subir aos poucos", a esteira
  entrou com 1× (`weekFrequency`: partida 2 do catálogo, menos 1 do nível de dose, piso `MIN_WEEKLY_FREQUENCY`). É a
  regra que já vale para as outras quests e o MT-R21 diz que a dose continua mudando a frequência. O plano fala em "2× a
  4×" pela linha do catálogo; vale saber que 1× é possível.
- **O3, harness.** O `agent-browser fill @ref ""` apaga o valor do `input` no DOM sem passar pelo `onChangeText` do
  React Native Web: o estado fica com o número antigo e o campo segue vermelho. Com Backspace de verdade o campo limpa e
  o Continuar religa. Só existe na automação. O `snapshot` também omitiu o texto de erro do peso, que estava no DOM.
- **O4, idioma do backup.** Importar o backup trocou o idioma para o que estava gravado nele (pt-BR). É o comportamento
  da restauração, sem relação com esta feature.

## Roteiro manual no iPhone

1. Antes de atualizar: exporte o backup (uma versão anterior recusa respostas na versão 5 com `unknown_version`) e
   termine ou aceite recomeçar qualquer questionário pela metade (MT-P3).
2. Abra a versão nova no Expo Go. A Hoje e a revisão do programa atual devem abrir iguais, sem erro.
3. Em Ajustes → "Refazer o questionário", chegue à B8 ("Como foi sua atividade nos últimos 3 meses?").
4. Toque em Altura: o teclado deve ser o numérico. Confira que nem o campo nem o Continuar ficam atrás do teclado e que
   não sobra uma faixa vazia grande entre o teclado e o rodapé (nit do `KeyboardAvoidingView` dentro do `SafeAreaView`).
5. Digite 50 e toque fora: a borda e a dica ficam vermelhas e o Continuar desliga. Corrija para 170.
6. Com o VoiceOver ligado, foque o campo: deve ler "Altura, em centímetros" e a dica; com valor inválido, o erro.
7. Use valores fictícios, conclua e confira na Hoje o card da esteira com tempo, velocidade e distância na fonte
   nativa, sem corte em telas estreitas.
8. Com lembretes ligados, o lembrete da esteira deve dizer "andar na esteira" (ou "andar 10 minutos na esteira" na
   versão mínima).

Não há fluxo Maestro em `e2e/` para esta feature.

## Cross-check

| Eixo | Onde conferir |
|------|---------------|
| pt-BR × en | B5 a B8, Hoje, tela da quest, histórico e energia baixa nos dois; revisão em pt-BR no navegador e en por teste |
| iPhone SE × padrão | B8 em 375 × 667 nos dois idiomas e em 390 × 844 em en; Hoje nos dois tamanhos |
| Primeiro uso × programa em andamento | primeiro uso, "Refazer o questionário" três vezes e dois programas semeados por backup (versão 5 na semana 4 e versão 4) |
| Com × sem dados de saúde | sem dados (o web não lê saúde); a feature não usa saúde |
| Navegador × Expo Go | navegador feito; Expo Go no roteiro acima (🔒) |

## Lacunas herdadas do `review.md`

| Lacuna | Veredito |
|--------|----------|
| Texto da sessão em `useReviewText` e `useMilestoneText` sem teste | fechada: 4 testes em `reviewText.test.ts` (novo) e 2 em `milestoneText.test.ts`; revisão também medida no navegador |
| `selectedOptions` e `measureInvalidOf` sem teste | fora de escopo, como o revisor registrou; o comportamento foi medido no navegador (MT-T2) |
| Casos de referência Life Reset | fora de escopo (fixtures inexistentes, pendência antiga) |

## Ambiente

- Porta 8081 livre no início (`lsof -ti tcp:8081` vazio). Subi `pnpm web` e guardei o PID. No fim encerrei os três
  processos dessa subida (`pnpm`, o filho e o `expo start`) e `lsof -ti tcp:8081` saiu vazio.
- Uma sessão do `agent-browser`, fechada no fim.

## Estado alterado

Só o banco OPFS do perfil do navegador da sessão, com programas de teste, e arquivos temporários em `/tmp/mt-qa` com os
backups semeados. Altura e peso usados são fictícios (170 cm, 100 kg). Nenhum dado de saúde real foi lido ou copiado.

## Depois do teste: O1 corrigido na rodada 2 do `/review`

A observação O1 voltou ao `/review`, que criou a chave `review.result.minimalSession` ("versão mínima de
{{session}}" / "minimal version of {{session}}"), usada só quando a semana tem sessão. O card da revisão na fase mínima
passou a "Agora: versão mínima de 10 min a 4,5 km/h (≈ 0,8 km) · 2× por semana", e a sugestão de quest nova, a "Começa
com: versão mínima de …". As quests sem sessão continuam com "versão mínima (…)". O `reviewText.test.ts` foi atualizado
para o texto novo nos dois idiomas e ganhou os casos da sugestão e da quest sem sessão. A mudança foi medida por teste
(`pnpm exec vitest run src/features/review src/features/milestones src/i18n`, 103 passando) e não por uma segunda
passada no navegador. Detalhes na seção "Rodada 2" do [`review.md`](../review/review.md).
