# Regra global — commits e branches

Aplica-se a todo o trabalho neste repositório (loop principal e subagents).

- **⛔ REGRA CENTRAL — nenhum commit em branch protegida**: `main` e `master`. Sem exceção. Todo código
  produzido a partir delas exige **branch nova** (criada a partir dela), e o merge acontece por **Pull
  Request** (ou merge local feito por você, se o repo não tiver remoto). Se o usuário pedir para commitar
  direto numa delas, recuse e explique.
- **Sempre verifique a branch atual antes de commitar**: `git rev-parse --abbrev-ref HEAD`. Se for
  protegida, pare e crie uma branch de feature primeiro.
- **Dono da branch = `revisor-codigo`**: ele é o único agent que **define o nome** (padrão abaixo) e
  **cria** a branch. `planejador-tarefa`, `desenvolvedor` e `analista-qa` não nomeiam nem criam branch;
  se estiverem em branch protegida, param e sinalizam.
- **Commit só com aprovação explícita do usuário.** Nunca commite ao fim de uma tarefa por iniciativa
  própria: o usuário revisa o diff primeiro. O `/review` apresenta o plano de commits e commita bloco a
  bloco, cada um confirmado.

## Padrões (canônicos aqui — não há linter de commit neste repo)

- Branch: `<project>/<type>/<title>` (ex.: `engine/feat/weekly-ramp`).
- Commit: `type(project): descrição curta`.
- PR: `type(project): title`.
- `type` ∈ `feat` / `fix` / `style` / `chore` / `ci` / `refactor` / `perf` / `test` / `docs`.
- `project` = camada tocada:

  | project | Caminho |
  |---------|---------|
  | `engine` | `src/engine/` |
  | `data` | `src/data/` |
  | `health` | `src/health/` |
  | `ui` | `src/ui/` |
  | `app` | `app/`, `src/features/`, `src/state/` |
  | `i18n` | `src/i18n/` |
  | `assets` | `assets/` (fontes, ícones, ilustrações) |
  | `config` | `package.json`, `app.json`/`app.config.ts`, `tsconfig`, `biome.json`, `.nvmrc` |
  | `claude` | `.claude/`, `CLAUDE.md`, `AGENTS.md` |
  | `specs` | `specs/` |
  | `docs` | `docs/` (exceto `docs/features/`) |
  | `features` | `docs/features/<slug>/` (só no escopo `docs(features)`) |

  Regex de referência: `^(feat|fix|style|chore|ci|refactor|perf|test|docs)\((engine|data|health|ui|app|i18n|assets|config|claude|specs|docs|features)\): .+`
- **Idioma — sempre em inglês:** nomes de branch e mensagens de commit/PR em inglês. Termos sem
  equivalente direto podem ficar no original.

## Granularidade

- **Um commit por camada:** não misture `src/engine` com `src/data` ou `app/` no mesmo commit. Ordene por
  dependência: **`engine` → `data` → `health` → `ui` → `app` → `i18n`**.
- **Pulverize por funcionalidade:** dentro de cada camada, commits pequenos e coesos, um por unidade de
  mudança. Ex.: no `engine`, um commit para o cálculo dos pilares e outro para a montagem do plano. Testes
  acompanham o commit da funcionalidade que cobrem.
- **Migration** vai no commit do `data` que a usa, nunca sozinha num commit de outra camada.
- **Artefatos do fluxo:** `docs/features/<slug>/` é versionado e entra como **último commit**, separado
  do código: `docs(features): <slug>`.
  - ⛔ **Varra o artefato por dado sensível antes de incluí-lo.** Nada de token, senha ou dado de saúde
    real copiado do aparelho (peso, sono, frequência cardíaca com data). Use valores fictícios.
  - Screenshot é descartado pelo `.gitignore` (`docs/features/**/test/e2e/`), então o print **não** é
    evidência que sobrevive: prova em imagem vira texto no markdown da etapa.
- **Épicos (tarefas com subtarefas):** branch do épico `feat/<epic-slug>` (a partir de `main`); cada
  subtarefa é uma sub-branch `<project>/feat/<epic-slug>-<subtask>` que faz merge **na branch do épico**;
  ao final, um merge do épico em `main`.

## Executar o plano de commits — confira o índice

`git add <arquivo> && git commit` **não restringe o commit a `<arquivo>`**: commita tudo que estiver no
índice. Se algo já foi preparado antes (um `git mv` de outra etapa, um `git add` anterior), vai junto em
silêncio.

- **Antes do primeiro commit:** `git diff --cached --stat` tem de sair **vazio**. Se não sair, descubra o
  que está preparado e decida a qual commit do plano aquilo pertence.
- **Depois de cada commit:** `git show --stat --oneline HEAD` conferido contra a lista de arquivos do
  plano. Divergiu, corrija **antes** do próximo.
- Ainda não pushado → `git reset <base>` (mixed, preserva o working tree) e refaça. Depois do push, não
  reescreva histórico.

## Push

**Push só com o "sim" do usuário, e no fim do `/review`:** depois de **todos** os commits aprovados, o
orquestrador do `/review` **pergunta** se deve sincronizar (`git push -u origin <branch>`), e só se houver
remoto configurado. Fora disso, nunca faça `git push`. Nunca pushe para branch protegida, nunca use
`--force`, nunca abra PR por conta própria.

O hook `PreToolUse` `.claude/hooks/block-protected-branch-write.sh` bloqueia commit em branch protegida,
push para branch protegida e `--force` como rede de segurança, mas a verificação proativa continua sendo
de quem vai commitar.
