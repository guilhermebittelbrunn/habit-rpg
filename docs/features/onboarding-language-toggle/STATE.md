---
slug: onboarding-language-toggle
title: Trocar o idioma durante o questionário
spec: onboarding-language-toggle
branch: -
epic: -
updated: 2026-11-11
---

# Pipeline: Trocar o idioma durante o questionário

| etapa   | status  | quando           | artefato        | resumo (1 linha) |
|---------|---------|------------------|-----------------|------------------|
| analyze | done    | 2026-11-11 11:53 | analyze/plan.md | Seletor `LanguageToggle` (`Pill` com bandeira, sigla `PT`/`EN` e seta) no topo direito das boas-vindas (`CelebrationScreen.overlay`) e na linha do contador de cada pergunta; o toque abre uma `Sheet` com pt-BR e en e grava pelo mesmo `useLanguagePreference` dos Ajustes, que passa a devolver `Promise<boolean>`. Sem motor, dados, saúde, migration ou dependência nova. Decisões LT-D1 a LT-D7, perguntas LT-Q1 a LT-Q4, fluxos LT-T1 a LT-T14, nenhuma pendência manual |
| develop | done    | 2026-11-11 12:05 | develop/handoff.md | `ChevronDownIcon`, `Pill.trailing`, `CelebrationScreen.overlay`, `LanguageToggle` nas boas-vindas e na linha do contador da pergunta, `selectLanguage` devolvendo `Promise<boolean>`, chaves `questionnaire.language.*` em pt-BR e en; `pnpm gates` limpo (1236 testes) |
| review  | in-progress | 2026-11-11 | review/review.md | Overlay das boas-vindas virou o primeiro filho (com `zIndex`) para o leitor de tela achar o seletor antes do texto; nenhum bloqueante; `pnpm check` e `pnpm typecheck` limpos; branch atual fora do padrão, nome proposto `feat/onboarding-journey`; plano de commits com 5 blocos |
| test    | done | 2026-11-11 | test/criterios-aceite.md | 15 ✅, 0 ❌, 4 🔒. `pnpm test` 1.402 passando. Passada no navegador em 390 e 375, pt-BR e en: troca sem perder pergunta, resposta nem ordem, uma gravação no toque duplo, nada gravado ao cancelar. VoiceOver, bandeira no iOS e lembretes reais no roteiro manual. O harness bloqueou a gravação do `test/report.md`; o conteúdo foi devolvido ao orquestrador |
| observe | pending | -                | -               | - (opcional)     |

## Notas

- Plano feito em rodada autônoma do `/cycle`, sem perguntas ao usuário. A branch fica a cargo do `revisor-codigo`; a
  atual (`guilhermebittelbrunn/iphone-app-setup`) não é protegida.
- Identificadores com prefixo `LT-` para não colidir com a numeração global de outros planos escritos em paralelo.
- `docs/SCREENS.md` tem mudanças de outras specs no working tree; o `/develop` mexe só nas linhas `Welcome` e
  `Question`.
