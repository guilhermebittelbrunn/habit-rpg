# Relatório de testes: milestones (fatia 1)

Rodada autônoma do `/cycle` (2026-11-11). Branch `guilhermebittelbrunn/iphone-app-setup`, não protegida. Nenhum
commit, nenhuma branch, índice intocado.

Resultado: 21 ✅, 0 ❌, 4 🔒. Detalhe em `criterios-aceite.md`.

## Cobertura

| Comando | Resultado |
|---------|-----------|
| `pnpm test` (antes / no fim) | 63 arquivos; 1.399 / 1.402 testes, todos passando (inclui `contract.test.ts` e `commitment.test.ts`) |
| `pnpm typecheck` / `pnpm check` | limpos |

Nenhum teste novo: as regras do motor e dos dados já têm cobertura; o `HoldButton` não tem teste de componente na v1.

## Verificar no `/test` (do `review.md`)

| Afirmação | Veredito |
|-----------|----------|
| MS-T1/T2: contrato com 4 opções desmarcadas, nota e botão desabilitado; segurar grava e segue | Confirmado (assinaturas de 7, 14 e 30 em programas diferentes) |
| MS-T3/T4: soltar antes não grava; segurar além grava uma vez | Confirmado: barra 59,4% → 0%; um único `UPDATE` |
| Teclado: repetição de tecla reinicia o timer em `HoldButton.tsx:69`? | Derrubado: 37 `keydown` repetidos durante a pressão não reiniciaram e a assinatura saiu, com Espaço e com Enter. O React Native Web só chama o início no primeiro `keydown` |
| MS-T5/T6/T7 | Confirmado; no Dia 70 o app foi para a revisão pendente da semana 10, não para o contrato |
| MS-T8 | Confirmado (depois de recarregar; a 1ª abertura direta deu "DB_OPEN_FAILED", efeito conhecido do banco preso) |
| `/today` direto sem contrato | Mostra a Hoje; decisão continua aberta |
| MS-T9/T10 | Confirmado: texto do Dia 1; 60% laranja, 70% e 100% dourados; porcentagem igual à soma por quest |
| MS-T11/T12/T13 | Confirmado; ordem "Dia completo" → "Nível 2" → "7 dias seguidos" quando o nível cruza junto |
| MS-T16/T17 | Confirmado; a dica não aparece no navegador (o React Native Web não publica `accessibilityHint`), fica no I2 |
| Rótulo legível com a barra por baixo | Confirmado visualmente com a barra em 57%; os 4,88:1 não foram medidos |

## Evidências

- `01-contract-empty-en-390.png`: contrato sem escolha, nota "Pick a goal to sign." e botão apagado.
- `02-insight-before-day1-en-390.png`: primeiro card "66-DAY COMMITMENT" com "It starts counting once Day 1 is over.".
- `03-streak-milestone-en-390.png`: "7 days in a row", pílula 7 marcada, "+50 XP".
- `04-insight-commitment-100-en-390.png`: "100% of the plan · goal 70%", barra dourada, "Until January 18, 2027".
- `05-contract-reduced-motion-holding-ptbr-375.png`: segurando com reduzir movimento, barra parada em 0%.
- `06-contract-holding-ptbr-390.png`: segurando, barra na metade, rótulo legível.

## Notas da ferramenta

`agent-browser keydown Space` entrega `key ""`; o Espaço real foi enviado com `keydown " "`. Conclusões dos dias
anteriores ao do marco foram inseridas por SQL; o dia do marco foi concluído pela tela. Backup da versão 6 montado no
console e importado pelos Ajustes.

## Roteiro manual no iPhone

Corresponde à MS-P2 e à MS-P1 do `docs/PENDING.md`.

1. Exportar um backup antes de atualizar (MS-P1).
2. Atualizar o app com o programa em andamento: abre no contrato. (I3)
3. Escolher uma meta, segurar menos de 1 s e soltar: nada assina e a barra volta. Segurar mais de 1 s: assina uma vez e
   segue para lembretes ou Hoje. (I1)
4. Num programa novo (refazer), com o VoiceOver: a dica de segurar é lida e o toque duplo assina direto. (I2)
5. Sete dias seguidos de verdade com pelo menos 80% por dia: no sétimo abre "7 dias seguidos" depois de "Dia
   completo". (I4)

## Cross-check

| Eixo | Conferido |
|------|-----------|
| pt-BR × en | Contrato, Insight e marco nos dois |
| iPhone SE × padrão | Contrato a 375 e 390 |
| Primeiro uso × programa em andamento | Primeiro uso, refazer, programa sem contrato por SQL, backup da versão 6 |
| Com × sem dados de saúde | Não se aplica |
| Navegador × Expo Go | Só navegador; gesto real e VoiceOver no roteiro |

## Ambiente

Mesmo da `onboarding-language-toggle`: 8081 livre, `CI=1 pnpm web` subido e derrubado pelo PID, porta vazia no fim,
sessão `qa5` fechada, perfil apagado.

## Lacunas

| Lacuna herdada | Veredito |
|----------------|----------|
| `HoldButton` sem teste unitário | Fora de escopo; percorrido com mouse, teclado e reduzir movimento |
| `useContract` e `useOnboardingGate` sem teste | Fora de escopo; gates percorridos (MS-T5 a T8) |
| Marco reaberto depois de importar backup | Aberta, depende da decisão do review; não percorrida |

## Estado alterado

Banco do navegador descartável. Linhas fictícias em `completions` e backups montados à mão. Nenhum dado de saúde real.
