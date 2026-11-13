# Handoff: retratos do personagem (avatar, faixas, classes e boas-vindas)

Plano: [`analyze/plan.md`](../analyze/plan.md). Implementado numa rodada autônoma do `/cycle`, sem perguntas ao
usuário. Nada no motor, nos dados ou na saúde.

## Blueprint → arquivos

| Bloco do plano | Arquivos |
|----------------|----------|
| §10.3 assets | 13 novos em `assets/illustrations/extras/` (`avatar`, `tier_1` a `tier_4`, `rebuilder`, `starter`, `fighter`, `striver`, `disciplined`, `optimizer`, `seeker`, `challenger`) e `assets/illustrations/onboarding/welcome.webp` |
| §10.4 ui (tokens novos) | `src/ui/tokens.ts`: `CLASS_PORTRAIT_SIZE = 56` e `CLASS_BADGE_SIZE = 24`, depois de `PROFILE_AVATAR_RING` |
| §10.4 ui (remoção) | apagados `src/ui/components/SceneSky.tsx` e `CharacterFigure.tsx`; duas linhas a menos em `src/ui/index.ts`; nove tokens a menos em `src/ui/tokens.ts` (`WELCOME_SKY_HEIGHT_RATIO`, `SKY_VEIL`, `FIGURE_SIDE_FADE`, `FIGURE_BOTTOM_FADE`, `WELCOME_FIGURE_MAX_HEIGHT`, `WELCOME_FIGURE_MIN_HEIGHT`, `FIGURE_FLOAT_OFFSET`, `FIGURE_FLOAT_DURATION_MS`, `MASK_OPAQUE`) |
| §10.5 registro | `src/features/illustrations/scenes.ts` (14 imports, `welcome` em `ONBOARDING_SCENE_NAMES` e `ONBOARDING_SCENES`, `tier_1` a `tier_4` ligados, 9 nomes novos em `EXTRA_ART_NAMES` e `EXTRA_ART`, `characterAvatar` com a ordem faixa → `avatar` → folha) |
| §10.5 classe | novos `src/features/illustrations/classArt.ts` (`CLASS_PORTRAIT_CROP`, `classPortrait`) e `ClassPortrait.tsx` |
| §10.5 telas | `app/(onboarding)/result.tsx` (retrato de 56 pt à esquerda do card do tipo de reset), `src/features/profile/ProfileHeader.tsx` (selo da classe acima do nível, prop `resetType`), `src/features/profile/useProfileText.ts` (`resetType(type)`), `app/(tabs)/profile.tsx` (passa `profile.resetType`), `app/(onboarding)/welcome.tsx` (`CelebrationBackdrop` com `onboardingScene("welcome")`, `DEFAULT_SCENE_FOCUS` e véu `graduation`, sem `hero`) |
| §10.5 remoção | apagados `src/features/onboarding/welcomeArt.ts` e `__tests__/welcomeArt.test.ts` |
| §10.5 testes | `src/features/illustrations/__tests__/scenes.test.ts` (lista das 5 telas, 9 nomes novos na lista exata, `describe("retratos do personagem")` no fim) e `__tests__/classArt.test.ts` (novo) |
| §10.7 i18n | `src/i18n/pt-BR.ts` e `en.ts`: `profile.resetType` nova, `welcome.figureA11y` removida |
| §10.6 docs | `assets/README.md`, `AGENTS.md` (§ Design system), `docs/SCREENS.md` (linhas de `LevelUp`, `Welcome`, `Result` e `Profile`), `docs/design/README.md` (linha da folha do personagem) |

As 14 artes foram copiadas sem recompressão. `cmp` contra `docs/design/scenes/` deu idêntico nas 14, e os bytes de
`stat` batem com a §5.2 do plano (de 31 446 B no `tier_1` a 52 532 B no `challenger`; `welcome` com 148 072 B). O
bundle de ilustrações ficou com 59 arquivos e 2 829 684 B (`find assets/illustrations -name '*.webp' -not -path
'*/reference/*'`, soma dos `stat`).

## Regras implementadas

Nenhuma regra do motor. As regras de apresentação:

| Regra | Constante | Teste |
|-------|-----------|-------|
| As 4 faixas têm retrato e trocam a imagem no Perfil e em "Subiu de nível" | `LEVEL_TIER_START_LEVELS` (existe) | `scenes.test.ts` › "as 4 faixas de nível têm retrato ligado e a tela de nível mostra a imagem inteira" |
| Avatar do Perfil: faixa → arte `avatar` inteira → rosto calmo da folha | `AVATAR_FACE_CROP` (existe) | `scenes.test.ts` › "o Perfil usa o retrato da faixa mesmo com a arte avatar", "sem o retrato da faixa, o Perfil usa a arte avatar inteira", "sem faixa nem avatar, o Perfil volta ao rosto calmo da folha" |
| "Subiu de nível" sem retrato da faixa não usa `avatar` (ACI-Q7) | `CHARACTER_FACE_CROP` (existe) | `scenes.test.ts` › "a tela de nível sem retrato da faixa não usa a arte avatar" |
| Cada um dos 8 tipos de reset tem retrato | `RESET_TYPES` (existe) | `classArt.test.ts` › "cada um dos 8 tipos de reset tem retrato no registro" |
| Classe sem arte: o lugar fica só com o texto | - | `classArt.test.ts` › "classe sem arte fica sem retrato"; o `ClassPortrait` devolve `null` |
| Recorte da classe dentro da imagem | `CLASS_PORTRAIT_CROP = { x: 0.2, y: 0.02, size: 0.6 }` (provisório, ACI-Q5) | `classArt.test.ts` › "o recorte do retrato fica dentro da imagem" |
| Boas-vindas com a arte ligada | - | `scenes.test.ts` › "as boas-vindas têm a arte delas ligada" |

O teste das 8 classes reprova de fato quando falta uma. Troquei `seeker: seekerArt` por `seeker: null` numa cópia do
registro e rodei `pnpm exec vitest run src/features/illustrations/__tests__/classArt.test.ts`: 1 failed, 3 passed, com
a mensagem `tipo de reset sem retrato ligado em EXTRA_ART: expected [ 'seeker' ] to deeply equal []`. Restaurei o
arquivo e conferi a linha original com `grep -c "seeker: seekerArt"` (1).

O recorte provisório foi conferido a olho em `starter` e `rebuilder`, convertidos para PNG com `sips`: nos dois o rosto
fica dentro do quadrado de x 0,2 a 0,8 e y 0,02 a 0,62, e o do `rebuilder` fica deslocado para a direita, como o plano
previa. Isso não substitui a T5 do `/test`.

## Schema

Nenhuma migration. Nenhum dado existente muda.

## Códigos de erro e i18n

Nenhum código de erro novo. `profile.resetType` existe nos dois idiomas (`"Tipo {{type}}"` e `"{{type}} type"`), e
`welcome.figureA11y` saiu dos dois. A paridade passou em `pnpm test` (suíte de `src/i18n` dentro dos 69 arquivos) e a
chave tipada passou no `pnpm typecheck`.

## Desvios

Nenhuma decisão do plano estava errada. Diferenças pequenas:

- `assets/README.md`: o cabeçalho do prompt "**Avatar** (1:1, `reference/avatar.webp`)" virou "**Folha do personagem**
  (1:1, `extras/character_sheet.webp`)". O prompt gera a folha de referência e, com a arte `avatar` agora em
  `extras/`, o cabeçalho antigo contradizia a tabela de formatos. O plano não citava essa linha.
- `assets/README.md`: o parágrafo sobre `reference/` diz que a pasta guarda material de referência que nenhum código
  importa, sem citar um `avatar.webp` lá dentro (a pasta só tem `.gitkeep`).
- Testes com asserções além do esboço do plano: o bloco das 4 faixas também confere `characterAvatar` em cada faixa,
  há um caso "a arte avatar está ligada no registro", e `classArt.test.ts` confere que cada tipo devolve
  `EXTRA_ART[type]` e que um registro só com `starter` não serve para `fighter`.

## Arquivos divididos com as features sem commit

Como a §10.1 do plano previa. Conferi com um script que lê cada linha `+` de `.context/art-today-states/tracked.patch`
e procura no arquivo atual: as 9 entradas do patch (inclusive `scenes.ts` com 65 linhas, `scenes.test.ts` com 76,
`tokens.ts` com 3 e `assets/README.md` com 12) deram 0 linhas faltando. Rodei antes da edição do `assets/README.md`;
depois dela, duas linhas da `art-today-states` mudam de propósito, as mesmas que o plano listou:

- a frase de abertura ("As 32 cenas de quest, as 4 telas do onboarding, ... estão nesta pasta e ligadas no registro"),
  agora com as 5 telas, o avatar, as 4 faixas e as 8 classes;
- a contagem ("Hoje as 45 imagens somam cerca de 2,15 MB; ... 5,3 MB"), agora 59 imagens, 2,83 MB e 6,65 MB.

Para separar os commits, o caminho continua o da §10.1: aplicar o `tracked.patch` sobre a `HEAD`, commitar a ATS e
depois o resto. Não alterei o patch.

Nos dicionários, a mudança desta feature fica em `profile` (linha nova depois do bloco `level`) e em `welcome` (linha
removida). O `AGENTS.md` muda só no item "Telas de apresentação" e ganha o item "Retratos do personagem"; as linhas da
`quantity-progress` (149 a 175) ficaram como estavam.

## Validação

`pnpm gates`, rodado depois da última edição de código e de docs:

```
Checked 428 files in 469ms. No fixes applied.
Found 1 info.          # lint/complexity/useIndexOf em src/engine/questionnaire/upgrade.ts, de antes desta feature
> tsc --noEmit         # sem erro
Test Files  69 passed (69)
Tests  1476 passed (1476)
```

`pnpm exec vitest run src/features/illustrations`: 3 arquivos, 41 testes passando.

Smoke local, só para seguir: subi `expo start --web --port 8091` (a 8081 estava livre, mas usei outra porta para não
disputar com outro projeto) e baixei o bundle web inteiro (`lazy=false`): HTTP 200, 1 428 módulos, `Web Bundled`
sem erro. O bundle cita `welcome.webp`, `tier_1.webp`, `starter.webp`, `challenger.webp`, `avatar.webp`,
`ClassPortrait` e `classArt`, e não cita `SceneSky` nem `CharacterFigure`. Matei só o processo que subi e conferi a
8091 livre com `lsof`. Não abri tela nenhuma; isso fica para o `/test`.

## A verificar no `/test`

Nada abaixo foi medido nesta etapa. Roteiro na §8 do plano:

- T1. Boas-vindas com a arte `welcome` de fundo, rosto no topo sob o véu leve, texto legível sobre a faixa escura,
  seletor de idioma no canto, sem figura recortada; no SE, texto inteiro e rolagem se precisar.
- T2. Resultado como Starter (B2 = Iniciante) com o retrato redondo de 56 pt à esquerda de "Iniciante" / "Starter";
  repetir com um perfil Challenger.
- T3. Perfil com o avatar `tier_1` inteiro e o selo "TIPO INICIANTE" / "STARTER TYPE" com o retrato de 24 pt numa
  linha, a 390 e 375.
- T4. Passar do nível 4 para o 5: "Subiu de nível" com `tier_2` e "Faixa nova: 2 de 4. O personagem muda de visual.";
  Perfil com `tier_2` depois.
- T5. As 8 classes no círculo, inclusive o `rebuilder`, trocando o retorno de `classPortrait` numa cópia de backup.
- T6. Fallbacks com entradas em `null` no registro: (a) sem faixas, Perfil com `avatar` e nível com o rosto da folha;
  (b) sem `avatar` também, rosto calmo da folha; (c) sem classes, card e selo só com texto e sem círculo vazio;
  (d) sem `welcome`, fundo escuro com véu.
- T7. Retratos e fundo das boas-vindas com `aria-hidden`; o selo do Perfil lido como "Tipo Iniciante"; o grupo do
  nível com o rótulo de antes. O selo é uma `View` com `accessible` e sem `accessibilityLabel`, então depende de o
  leitor juntar o texto dos filhos; conferir no navegador e, no iPhone, com o VoiceOver.

## Decisões em aberto e bloqueios

Nenhum bloqueio. As perguntas ACI-Q1 a ACI-Q10 do plano seguem com a opção adotada, sem mudança. A ACI-Q5 (recorte
único das classes) continua provisória até a T5.

`docs/PENDING.md` (linha 416, de outra feature) ainda cita `assets/illustrations/reference/avatar.webp`. Não editei
porque o arquivo está modificado por outras features na árvore e a pendência desta feature entra lá no `/review`;
vale o revisor conferir se aquela linha ficou desatualizada.

## Pendências manuais novas

- ACI-P1. Conferir no iPhone, pelo Expo Go, a nitidez dos retratos a 3x (sobretudo o de 220 pt em "Subiu de nível"),
  o VoiceOver no Perfil e nas boas-vindas e o fundo das boas-vindas sob a ilha dinâmica. Como: `pnpm start`, abrir o
  Perfil, refazer o questionário até o resultado sem confirmar no fim (Ajustes, "Descartar respostas novas") e olhar
  as boas-vindas com o VoiceOver ligado. Vai para `docs/PENDING.md` no `/review`.
