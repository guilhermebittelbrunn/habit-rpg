# Relatório do `/test`: arte nos avisos da Hoje, no check-in e na revisão

Rodada autônoma do `/cycle`, sem o usuário na tela. Branch `guilhermebittelbrunn/cycle-command-v2` (não protegida).
Nada commitado, nenhuma branch criada, índice intocado: `git diff --cached --stat` continua com os 3 renames da
auditoria. Critérios em [`criterios-aceite.md`](criterios-aceite.md).

Resultado: nenhum critério falhou. 18 critérios ✅ e 3 🔒 (nitidez a 3x, VoiceOver e rolagem no iPhone, todos na
ATS-P1). Um achado novo de baixa severidade (A1) e o achado 🟢 herdado do retrato confirmado (A2). Nenhum foco ou
recorte provisório cortou rosto, então `EXTRA_SCENE_FOCUS` e `ENERGY_PORTRAIT_CROP` ficam como estão.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (início) | `Test Files 68 passed (68)`, `Tests 1469 passed (1469)`. Confirma o número do handoff |
| `pnpm typecheck` (início) | saída 0 |
| `pnpm exec vitest run src/features/illustrations src/features/review` com `energy_low` e `energy_high` trocados no `scenes.ts` | 2 arquivos, 31 passed: a troca passava despercebida |
| `pnpm exec vitest run src/features/illustrations/__tests__/sceneImports.test.ts` | 1 passed; com a mesma troca, 1 failed, listando `extras/energy_low → /assets/illustrations/extras/energy_high.webp` e o inverso |
| `pnpm test` (fim) | `Test Files 69 passed (69)`, `Tests 1470 passed (1470)` |
| `pnpm typecheck` (fim) | saída 0 |
| `pnpm check` (fim) | "Checked 429 files in 525ms. No fixes applied. Found 1 info." O info é de `src/engine/questionnaire/upgrade.ts`, fora desta tarefa |

A suíte inteira inclui a `quantity-progress`, que não foi retestada.

### Teste criado (1)

`src/features/illustrations/__tests__/sceneImports.test.ts`, arquivo novo, para não mexer no `scenes.test.ts` que a
`art-character-identity` também edita. O caso "cada entrada ligada aponta para o arquivo de mesmo nome" percorre
`QUEST_SCENES`, `ONBOARDING_SCENES` e `EXTRA_ART` e reprova se o import de uma entrada resolver para o arquivo de
outro nome. Sob o Vitest, o import de imagem vira o caminho do arquivo, e é isso que o teste compara. Os testes de
pasta que já existiam conferem nome, peso e ligação, mas não pegavam uma troca de import entre duas entradas. Entra
no commit 3 do plano (`feat(app): register the Today state and energy art with fallbacks`) com `git add`.

Nenhum teste existente foi removido, desativado ou afrouxado.

## Verificar no `/test`

| # | Item do `review.md` | Veredito | O que foi medido |
|---|---------------------|----------|------------------|
| 1 | Dia difícil (T1) | Confirmado | Miniatura `hard_day` de 56 pt, raio 8, imagem de 84 × 56 com janela de 20% a 87%; rosto e caneca visíveis no recorte a 3x. "Voltar ao plano normal" tira o aviso. Texto ao lado com 260 pt a 390 e 245 pt a 375, sem estouro, em en e pt-BR |
| 2 | Folha de energia (T2) | Confirmado, com números diferentes do plano | Três círculos de 56 pt com o rosto inteiro; marcada com borda `rgb(252, 106, 0)`. Linhas de 74 pt ("Normal", "Alta") e 96 pt ("Baixa", descrição em 3 linhas). Folha de 480 pt no SE, não 420, ainda abaixo do teto de cerca de 600 pt e sem rolagem |
| 3 | Resgate (T3) | Confirmado | Dia 4 com três avisos, todos com `rescue.webp`; o eyebrow diferencia as quests. O botão da água gravou a conclusão de 2026-11-15 e tirou o aviso |
| 4 | Dia completo (T4) | Confirmado | Quadro 3:2 (358 × 239 a 390, 343 × 229 a 375), raio 16, texto embaixo. Primeiro quadro: a imagem entrou um quadro depois do texto (24 ms na troca de aba, 10 ms no `reload`). Contraprovas sem cena: aba Feitas, Dia 1 completo visto do Dia 4, hoje com feita + puladas, hoje com tudo pulado |
| 5 | Abertura da revisão (T5) | Confirmado | Fundo `review_intro` em `cover` com véu, texto legível; resultado com `plan_day`. Observação O1 sobre o SE |
| 6 | Fallback sem arte (T6) | Confirmado | Revisão com `plan_day`; folha com ícones de 22 pt e linhas de 60 pt; dia difícil só com texto; resgate com `social_media.webp`; aba do dia completo só com o texto |
| 7 | Falha de carga | Confirmado, com o achado A1 | `all_done` ausente: termina só com o texto, mas o quadro vazio aparece por cerca de 50 ms. `energy_low` ausente: círculo liso, sem ícone (A2) |
| 8 | Leitor de tela (T7) | Confirmado no navegador | Todas as imagens sob `aria-hidden="true"`; opções anunciadas como "Energia Baixa"/"Low energy" etc. VoiceOver fica 🔒 |

Sobre o item 2: a linha de 60 pt no fallback não é regressão. O `OPTION_ROW_MIN_HEIGHT` de 52 pt é o mínimo, e o
título com a descrição de uma linha já ocupa 60 pt pelo mesmo caminho de código do `HEAD`.

## Achados

### A1. Quadro vazio por um instante quando a cena do dia completo falha (baixa)

- Repro: `scenes.ts` com `all_done: { uri: "missing.webp" }`, 390 × 844, pt-BR. Dia completo de hoje, aba Feitas,
  depois aba A fazer.
- Esperado (plano §5.4 e item 7 do review): nenhum quadro vazio, só o texto.
- Obtido: o quadro de 358 × 239 pt com o fundo `surface` aparece por cerca de 50 ms (três quadros de animação) e
  some quando o `onFailed` dispara; o texto "Tudo feito por hoje." sobe 260 pt nesse momento.
- Alcance: só quando a imagem falha, o que é improvável com o asset empacotado pelo Metro.
- Hipótese (não testada): o `TodayAllDoneScene` desenha o quadro antes de saber se a imagem carrega. Esconder o
  quadro até o `onLoad`, ou aceitar o salto como está, resolve. A medida é do navegador; no `Image` nativo o erro de
  um arquivo local pode chegar em outro tempo.

### A2. Retrato de energia que falha vira um círculo liso (🟢 herdado, confirmado)

- Repro: `energy_low: { uri: "missing.webp" }`, abrir a folha.
- Obtido: círculo de 56 pt em `rgb(26, 22, 19)`, sem o `EnergyIcon`; rótulo e descrição legíveis.
- Aceito na ATS-D7; cobrir pediria um `onError` com fallback no `CroppedImage`, fora do escopo.

### Observações

- **O1. Título sobre o queixo na abertura da revisão, no SE.** A 375 × 667 o eyebrow e "Review time" ficam sobre a
  boca e o queixo do personagem; os olhos ficam acima, livres. O `cover` preenche a altura inteira, então o `y` do
  foco não muda nada, e o `x` padrão já centraliza o rosto (janela de 31% a 69%). Não sugiro valor novo para
  `EXTRA_SCENE_FOCUS.review_intro`. O mesmo mecanismo valia para o `plan_day`.
- **O2. Os três resgates com a mesma miniatura.** Com três quests em resgate, as três miniaturas são iguais e só o
  eyebrow diferencia. É o efeito aceito na ATS-Q3; a decisão de rever fica com o usuário.
- **O3. Fora do escopo:** o `EnergyIcon` do fallback não fica sob `aria-hidden` (comportamento de antes desta
  feature). A miniatura dos avisos tem raio 8; o artboard `TodayStates` desenha 12. O `SceneThumb` não mudou nesta
  feature.

### Comparação com o protótipo

O protótipo não desenha arte no dia difícil (ícone de 22 pt), no dia completo (só texto) nem na folha (glifo de 22
px), e usa a cena da quest no resgate e `plan_day` na revisão. A spec pede arte nesses lugares e, pela ordem de
autoridade de `docs/design/README.md`, vence. Fora as trocas de imagem, layout, hierarquia e textos seguem os
artboards `HardDay`, `TodayStates`, `EnergyCheckin`, `ReviewIntro` e `Main`.

## Roteiro manual no iPhone (ATS-P1, critérios 🔒 C19 a C21)

1. Depois do merge, `pnpm start` e abrir no Expo Go pelo QR, com o programa que já está no aparelho.
2. Na Hoje, tocar no selo de energia. Conferir que os três retratos estão nítidos, com o rosto inteiro no círculo.
3. Escolher "Baixa". Conferir a miniatura nítida no aviso "Hoje vale o mínimo", com o rosto e a caneca à vista.
4. Ligar o VoiceOver e passar pelo aviso e pela folha: ele deve ler só o texto do aviso e "Energia Baixa",
   "Energia Normal", "Energia Alta", sem parar nas imagens. Desligar o VoiceOver.
5. Tocar em "Voltar ao plano normal" e concluir todas as quests do dia. Fechar a celebração.
6. Na aba A fazer, conferir a cena do dia completo nítida e "Tudo feito por hoje." embaixo. No iPhone SE, rolar até o
   fim: o texto tem de ficar acima da barra de abas.
7. Se houver uma quest em resgate em algum dia, conferir a miniatura `rescue` no aviso. Na próxima revisão semanal,
   conferir a abertura com a arte própria.

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Folha, dia difícil, resgate, dia completo e abertura da revisão nos dois idiomas; resultado da revisão em en; fallback em pt-BR |
| iPhone SE × padrão | Folha, dia difícil, resgate, dia completo e abertura nos dois tamanhos; fallback a 390 e folha do fallback a 375 |
| Primeiro uso × programa em andamento | Questionário no Dia 1; Dias 4, 5, 6 e 8 com o relógio adiantado |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador; o iPhone fica no roteiro acima |

## Ambiente

- A 8081 estava livre no início e no fim e não foi usada. Subi `CI=1 pnpm exec expo start --web --port 8091` três
  vezes: o normal, o do fallback (T6) e o da falha de carga. Com `CI=1` o Metro não observa arquivos, então cada
  mudança no `scenes.ts` pediu reiniciar o servidor. Cada vez matei pelo PID os três processos que subi (`pnpm`,
  `pnpm exec` intermediário e `expo start`). No fim, `lsof -nP -iTCP:8091 -sTCP:LISTEN` e `lsof -nP -iTCP:8081
  -sTCP:LISTEN` saíram vazios. Nenhum `pkill` nem `killall`.
- Sessão `ats` do `agent-browser`, fechada (`session list`: "No active sessions"). Perfil e init script em
  `/tmp/ats-qa`, apagados no fim.
- Ferramenta: alguns cliques por nome não chegaram ao botão quando o elemento estava fora da área visível, e um deles
  abriu a aba Insight. Com `scrollintoview` antes, funcionou sempre. No Dia 5, um laço meu de pulos com seletores
  frouxos deixou 3 conclusões e 1 pulo em vez de 4 pulos; refiz no Dia 6 passo a passo, com o botão "Pular" de cada
  quest, e os 3 pulos gravaram sem nenhuma conclusão. Não atribuo o Dia 5 ao app.
- Screenshots `01-…` a `22-…` em `docs/features/art-today-states/test/e2e/`, descartados pelo `.gitignore`. O que
  eles mostram está descrito acima e nos critérios.

### `scenes.ts` restaurado

O `review.md` citava um backup em `.context/art-today-states/scenes.ts.qa-backup`, mas o arquivo não existia no
início. Criei a cópia antes de qualquer mudança (MD5 `1c3c1686ff191b513349d2d8119d87b5`). Depois das três mutações
(sete entradas em `null`, duas URIs ausentes e a troca de imports do teste de mutação), restaurei sempre do backup:
`cmp` sem diferença e o mesmo MD5. `git diff --stat` no arquivo mostra as mesmas 65 inserções e 1 remoção de antes.
Num índice temporário (`GIT_INDEX_FILE` em `/tmp`, `git read-tree HEAD`), `git apply --check --cached
.context/art-today-states/tracked.patch` aplica, e `git apply --reverse --check` confirma que o patch bate com o
working tree. O patch não precisa ser gerado de novo: nenhum dos 9 arquivos dele mudou, e o teste novo é um arquivo
à parte. O backup continua na pasta `.context/`, ignorada pelo git.

## Estado alterado

- Arquivo novo no working tree: `src/features/illustrations/__tests__/sceneImports.test.ts`. Nenhum arquivo do app
  ficou alterado.
- Banco do navegador da sessão `ats` (fechada): um programa do questionário começando em 12/11/2026, check-ins,
  conclusões dos Dias 1, 4, 5 e 8, pulos dos Dias 4, 5 e 6, e a revisão da semana 1 aberta sem gravar notas. Nenhum
  dado de saúde real foi lido ou copiado.

## Lacunas

| Lacuna | Veredito |
|--------|----------|
| Desenho de cada ramo do fallback (aviso sem `leading`, `EnergyIcon`, `TodayAllDoneScene` nulo), herdada | Fechada no navegador (C13). Telas não têm teste unitário na v1 |
| Falha de carga de imagem, herdada | Fechada no navegador (C14, C15), com o achado A1 aberto e de baixa severidade |
| Regras novas do motor, herdada | Não se aplica: o motor não mudou |
| Import trocado entre duas entradas do registro | Fechada nesta rodada pelo `sceneImports.test.ts`, com mutação |
| Fixtures `life-reset-run-1/2` | Fora de escopo: a feature não muda regra |
| Nitidez, VoiceOver e rolagem no aparelho | Aberta, 🔒: roteiro acima (ATS-P1, já em `docs/PENDING.md`) |

## Etapa anterior

O `STATE.md` mostra o `review` em `in-progress`, com o plano de commits pronto e nenhum commit feito; é o gate que o
orquestrador do `/review` deixa aberto até a aprovação do usuário. Marquei só a linha do `test`.
