---
slug: chapter-covers
title: Capítulos da revisão semanal
spec: chapter-covers
branch: -
epic: -
updated: 2026-11-18 11:05
---

# Pipeline: Capítulos da revisão semanal

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-18 09:32 | analyze/plan.md | `storyChapter` no motor (semana N → capítulo N, 10 capítulos); 11 capas em `assets/illustrations/chapters/` com registro `CHAPTER_ART`; `ChapterCover` no espaço acima do texto da abertura da revisão e do fim do ciclo, para o texto nunca cobrir a arte; epílogo no topo do contrato vindo de "Começar o próximo ciclo"; 24 chaves por idioma; sem a capa, cada tela fica como hoje |
| develop | done    | 2026-11-18 10:05 | develop/handoff.md | `storyChapter` com teste CH-R1 a CH-R4; 11 capas copiadas sem recompressão; `ChapterCover` na abertura da revisão, no fim do ciclo e o epílogo no contrato (`from=cycle`); sem a capa, cada tela como antes; `pnpm gates` verde (2380 testes) |
| review  | done    | 2026-11-18 10:40 | review/review.md | Nenhum bloqueante; nenhuma correção no código; `docs/PENDING.md` com a nota da P4, o passo da Brasa atualizado e duas pendências novas; `pnpm check` e `pnpm typecheck` verdes; branch proposta `feat/chapter-covers`; 10 commits planejados, ainda não feitos |
| test    | done    | 2026-11-18 11:50 | test/report.md  | Rodada 1: 14 ✅, 1 ❌ (A1: no iPhone SE as capas 9 e 10 cortavam o rosto), 1 🔒. Rodada 2, depois da troca de foco no `chapterArt.ts`: 15 ✅, 0 ❌, 1 🔒; A1 fechado (na semana 9 do SE a raposa sai do quadro, por decisão registrada); 3 testes novos de CH-R1/R3/R4; `pnpm gates` verde (2383) |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Rodada autônoma do `/cycle`. Decisões D1 a D8 e perguntas P1 a P4 no `analyze/plan.md`; P1, P2 e P3 vão para o
  relatório final.
- Review: a branch atual (`guilhermebittelbrunn/process-cycle`) não passa no regex; a troca para `feat/chapter-covers`
  fica com o usuário antes do primeiro commit. O índice tem os três `git mv` da auditoria, que o plano de commits tira
  do índice antes do commit 1.
- Review, rodada 2: A1 do `/test` corrigido no foco das capas (`chapter_9` y 0,55 → 0,1; `chapter_10` y 0,6 → 0,4),
  com a conta da janela visível no `review/review.md`; O2 registrado. O `/test` remede as semanas 9 e 10 e o fim do ciclo.
- Test, rodada 2: semanas 9 e 10 e fim do ciclo remedidos a 390 × 844 e 375 × 667; janelas batem com a conta do revisor. Porta 8081 devolvida.
