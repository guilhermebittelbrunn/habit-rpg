# Teste: sombras dos vícios (`vice-shadows`)

Branch `guilhermebittelbrunn/cycle-command-v3` (não protegida). Rodada autônoma do `/cycle`: nada commitado, nenhuma
branch criada. Escopo medido contra o snapshot `after-exercise-modality-treadmill`.

Resultado: nenhum defeito encontrado. Os critérios estão em [`criterios-aceite.md`](criterios-aceite.md): 20 ✅ e 2 🔒
(só no iPhone).

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes do teste novo) | 90 arquivos, 2195 testes, todos passando |
| `pnpm test` (final) | 91 arquivos, 2199 testes, todos passando |
| `pnpm typecheck` | sem erro |
| `pnpm check` | "Checked 484 files … No fixes applied" |

Os 2195 da primeira rodada são um a mais que os 2194 do handoff: é o teste VS-R3 que a revisão acrescentou.

Por arquivo da feature: `viceShadow.test.ts` 26, `xp.test.ts` 56, `questionnaire.test.ts` 96, `scenes.test.ts` 48,
`sceneImports.test.ts` 1, `shadowText.test.ts` 4, `loadAnsweredVices.test.ts` 4 (novo), `parity.test.ts` 3.

### Teste criado

`src/features/shadows/__tests__/loadAnsweredVices.test.ts`, contra o adapter em memória com as migrations:

- lê os vícios marcados nas respostas mais recentes (V1 = álcool e cigarro);
- sem respostas gravadas não há vício nenhum;
- respostas com payload ilegível deixam a lista vazia em vez de lançar (`UPDATE answers SET payload = '{not json'`);
- falha na leitura do banco deixa a lista vazia em vez de lançar (tabela `answers` apagada).

Fecha a lacuna herdada do `loadAnsweredVices` lançando.

## Verificar no `/test` (itens do `review.md`)

| Item | Veredito |
|------|----------|
| F1 a F8 em 390 × 844 e 375 × 667, pt-BR e en | Confirmado. F1 a F8 percorridos; cada fluxo em pelo menos um tamanho e um idioma, e os cards mais longos nos dois tamanhos e nos dois idiomas (tabela abaixo) |
| Card da sombra no iPhone SE sem corte | Confirmado. Em 375 × 667, "Cada dia agendado sem beber a enfraquece." quebra em duas linhas e "Mais 7 seguidas para enfraquecê-la" em duas, sem corte; o texto mais longo (junk food) ocupa quatro linhas, em pt-BR e en |
| Erro ao ler as respostas | Confirmado. Payload corrompido: Hoje sem erro, resgate de "Sem pornografia" com `rescue.webp`, telas de quest de vício sem a seção. Também coberto pelo teste novo |
| Linha da revisão fixa ao trocar, pausar, remover e manter; verde ao enfraquecer, cinza ao crescer | Confirmado. Linha estável nas quatro escolhas; verde `#629F3D`, cinza `#A39A8C` |
| `vice_relapse` inteira na miniatura de 56 pt | Confirmado. A imagem renderiza em 56 × 56 dentro da caixa de 56 × 56; a arte comum `rescue` renderiza em 84 × 56 (corte de 3:2) |
| Quest removida sem a seção; pausada com a sombra | Confirmado, com uma ressalva (O1): a pausada só mostra a sombra quando aberta num dia em que estava no plano |

## Percurso no navegador

| Fluxo | Semente | Tela e tamanho | Observado |
|-------|---------|----------------|-----------|
| F1 | A (Dia 1) | quest, pt-BR 390 e 375, en 375 | "SOMBRA DO ÁLCOOL", "Forte", "Mais 7 seguidas para enfraquecê-la"; en "7 more in a row to weaken it". Depois de concluir: "6 more in a row" |
| F2 | B (Dia 10) e D (Dia 8) | quest, pt-BR 390, en 375 | "Enfraquecida", "Mais 12 seguidas para deixá-la quase vencida" (B) e "Mais 14" (D); `vice_alcohol_strong` com opacidade 0,70 |
| F3 | B | quest, pt-BR 390, en 375 | "Enfraquecida", "Mais 12…", `vice_smoking_weak` com opacidade 1 |
| F4 | B | Hoje e quest, pt-BR 390, en 375 | Aviso "RESGATE · SEM PORNOGRAFIA" com `vice_relapse` 56 × 56; quest "Forte", "Mais 7"; versão mínima pelo aviso → aviso some e "Mais 6" |
| F5 | B | Hoje | "RESGATE · BEBER ÁGUA" com `rescue.webp` |
| F6 | D | revisão, pt-BR 390 | "A sombra do álcool enfraqueceu." em verde no card de "Sem álcool" |
| F7 | B | quest | "Limite de redes sociais" e "Beber água" sem a seção |
| F8 | B | quest, pt-BR 390 e 375, en 375 | "SOMBRA DA JUNK FOOD", "Forte", "Mais 1 seguida para enfraquecê-la" e a frase da refeição equilibrada; concluída hoje → "Enfraquecida", "Mais 14", fallback 0,70 |
| Revisão com decisões | C (Dia 36) | revisão, pt-BR 390, en 375 | Junk food verde, cigarro cinza, álcool sem linha; decisões trocar/pausar/remover/manter sem mexer na linha |
| Removida e pausada | C, depois de confirmar | quest pelo Dia 35 e pelo Insight | Cigarro removido sem seção; álcool pausado "Forte", "Mais 7" no Dia 35; os dois abertos hoje caem na tela de quest ausente |
| Erro nas respostas | B com payload corrompido | Hoje e quest | Ver tabela acima |

### Sementes

Cada semente é um backup montado em `/tmp/vs-qa` a partir de um backup exportado em rodada anterior (esquema 9,
respostas na versão 5), importado pelo mesmo caminho do "Substituir tudo" (`parseBackup` →
`BackupRepository.replaceAll` → `afterDataReplaced`), chamado pelo registro de módulos do Metro. Todas as quests com
os 7 dias da semana, para o streak andar um por dia.

| Semente | Início | Hoje | Respostas | Histórico |
|---------|--------|------|-----------|-----------|
| A | 17/11 | Dia 1 | V1 = álcool | nenhum |
| B | 08/11 | Dia 10 (semana 2) | V1 = álcool, cigarro, pornografia, junk food | semana 1 revisada; álcool, cigarro e redes feitos nos Dias 1 a 9; água e pornografia nos Dias 1 a 7; refeição nos Dias 4 a 9 |
| C | 13/10 | Dia 36 (semana 5 pendente) | A2 com Disciplina, D1 = cigarro, álcool, junk food, D2 = estresse | semanas 1 a 4 revisadas; cigarro nos Dias 1 a 21 e 29; álcool nunca; refeição nos Dias 29 a 35 |
| D | 10/11 | Dia 8 (semana 1 pendente) | V1 = álcool | água, redes e álcool nos Dias 1 a 7 |

B e C também foram importadas com o idioma en.

### Contra o protótipo

Não há artboard da sombra (VS-D10 do plano). O card segue o vocabulário existente: `Card`, rótulo mono em caixa alta,
miniatura com raio pequeno à esquerda e texto ao lado, como o `Notice`. Não achei divergência de hierarquia.

## Observações

- **O1. Quest pausada só mostra a sombra em dia passado.** Aberta hoje (pelo Insight ou pelo histórico), a quest
  pausada cai na tela de quest ausente ("Sem álcool não está no plano deste dia."), que não tem a seção da sombra. O
  plano prevê isso (a tela ausente não mostra a sombra), e o `viceShadow` devolve a sombra da pausada, mas quem pausou
  só a vê navegando até um dia em que a quest estava no plano. Recomendação: aceitar como está nesta fatia; se a
  sombra da pausada deve aparecer hoje, é decisão de produto para a próxima.
- **O2. Nome da quest e frase da sombra divergem.** A quest se chama "Refeição com proteína e vegetais" / "Meal with
  protein and vegetables", e a frase da sombra fala em "A refeição equilibrada" / "A balanced meal". Dá para entender,
  mas o texto poderia usar o nome da quest. Sugestão, não defeito.
- **O3. Fora do escopo.** No Dia 35, já revisado, a Hoje ofereceu "Concluir Sem cigarro" para a quest que a revisão
  tinha acabado de remover. Não toquei no botão nem investiguei; anoto para uma rodada sobre dias fechados.

## Roteiro manual no iPhone

1. Com o app atualizado e um programa que tenha uma quest de vício marcada (D1 ou V1), abrir a quest na Hoje e rolar até
   o card da sombra. Conferir a arte nítida em 112 pt, sem serrilhado nem borrão.
2. Abrir "Sem pornografia", se estiver no plano, e conferir que a arte é o vulto encapuzado com a tela no rosto, sem
   conteúdo impróprio.
3. Com o VoiceOver ligado, passar pelo card: tem de ler o nome da sombra, o estágio, o "Mais N seguidas…" e a frase de
   como enfraquecer, sem parar na imagem. Repetir no aviso de resgate de uma quest de vício, se aparecer.
4. Quando uma quest de vício entrar em resgate, conferir que a miniatura do aviso é a recaída inteira (quadrada).

Não há fluxo Maestro em `e2e/*.yaml` para esta feature.

## Cross-check

| Eixo | Onde conferi |
|------|--------------|
| pt-BR × en | Card da quest, aviso de resgate e linha da revisão nos dois idiomas |
| iPhone SE × padrão | Card da quest e aviso de resgate em 390 e 375; revisão em 390 (pt-BR) e 375 (en) |
| Primeiro uso × programa em andamento | Dia 1 sem histórico; Dias 8, 10 e 36 com histórico semeado |
| Com × sem dados de saúde | Não se aplica: a feature não lê saúde |
| Navegador × Expo Go | Só navegador; o iPhone fica no roteiro acima |

## Ambiente

- A 8081 estava livre. Subi `CI=1 pnpm web` (PIDs 53362, 53364 e 53375, este último o `expo start` que escutava a
  porta). No fim matei os três pelo PID; `lsof -nP -iTCP:8081 -sTCP:LISTEN` saiu vazio. Nenhum `pkill` nem `killall`.
- Sessões `vs` e `vsart` do `agent-browser`, fechadas (`session list`: "No active sessions"). A `vsart` só abriu as 16
  artes lado a lado num HTML local.
- Ferramenta: abrir uma URL nova na mesma aba com o app já carregado deu "Couldn't open the app data" (`DB_OPEN_FAILED`,
  causa "Invalid VFS state" do OPFS). Fechar a sessão e abrir de novo resolveu. Daí em diante naveguei só pelo app. Não
  atribuo isso à feature.
- Ferramenta: em alguns toques nas opções da folha de decisão, o clique não chegou ao item e a folha ficou aberta; com
  o ref certo e sem `scrollintoview`, todas as escolhas registraram e o card mostrou "Sua escolha: …".
- Screenshots `01-…` a `23-…` em `docs/features/vice-shadows/test/e2e/`, descartados pelo `.gitignore`. O que eles
  mostram está descrito acima.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `loadAnsweredVices` devolvendo `[]` quando a leitura lança | Fechada: `loadAnsweredVices.test.ts` (4 testes) e o percurso com payload corrompido |
| `viceShadow` com quest pausada, removida ou encerrada | Fechada na revisão (VS-R3) e confirmada no navegador para removida e pausada |
| Casos de referência `life-reset-run-1/2` | Fora de escopo: não existem como arquivo e a sombra não mexe em plano nem XP |
| Graduação e quase vencida no navegador | Aberta por decisão do plano; provadas no motor |

## Estado alterado

Só o banco OPFS do perfil temporário do navegador, descartado com a sessão. Nada no banco do usuário. Nenhum dado de
saúde real foi lido ou copiado; as sementes são fictícias.
