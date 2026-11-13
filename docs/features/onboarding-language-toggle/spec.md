---
id: onboarding-language-toggle
title: Trocar o idioma durante o questionário
status: done
roadmap: F2
value: médio
effort: P
area: [app, i18n]
expo_go: sim
depends_on: [onboarding-polish]
contends_on: []
feature: onboarding-language-toggle
updated: 2026-11-12
---

# Trocar o idioma durante o questionário

## Situação

O app abre no idioma do iPhone. Se você quer responder o questionário no outro idioma, hoje precisa saber
que o link "Já usou o app? Restaurar um backup", que só aparece na primeira pergunta, leva aos Ajustes, e
que lá está a escolha do idioma. Da segunda pergunta em diante não há saída. Esta fatia põe a troca de
idioma no topo das boas-vindas e de cada pergunta, como faz o app de referência.

## Origem

- `PRODUCT-SPEC.md` § Stack técnica, linha "Idiomas": troca por bandeira; perguntas, quests e textos do
  motor nos dois idiomas.
- `specs/research/life-reset-onboarding.md` § Abertura: o seletor fica no canto superior direito das
  primeiras perguntas, ao lado do progresso e do botão de voltar.
- Pedido do usuário em 2026-11-11.

## O que já existe no repo

- `src/features/settings/useLanguagePreference.ts:19`: troca o idioma, grava em `settings` e aplica no
  i18n na hora. Não depende de haver programa.
- `src/features/settings/LanguagePicker.tsx:15`: escolha com bandeira e nome, usada em `app/settings.tsx:50`.
- `src/i18n/languages.ts`: `SUPPORTED_LANGUAGES`, `LANGUAGE_FLAGS` e o idioma inicial pelo aparelho.
- `app/(onboarding)/questions.tsx:69` a `:76`: o link de restaurar backup, só na primeira pergunta, abre os
  Ajustes (`router.push("/settings")`).
- As respostas do rascunho são gravadas como ids (`src/engine/questionnaire/options.ts`), então trocar o
  idioma no meio não perde nada.
- **Lacuna:** a troca dentro das boas-vindas e das perguntas.

## Proposta — corte mínimo

- [x] As boas-vindas e todas as perguntas mostram, no topo, a bandeira e a sigla do idioma atual.
- [x] Um toque abre a escolha entre pt-BR e en. Escolher muda o texto da tela na hora, sem voltar para a
      primeira pergunta e sem perder respostas.
- [x] A escolha vale para o resto do app, igual à dos Ajustes.

Nota da auditoria de 2026-11-12 (`origin/main` em `3f0689d`, PR #4): os três itens estão no código. O
`LanguageToggle` (`src/features/onboarding/LanguageToggle.tsx:15`) aparece nas boas-vindas
(`app/(onboarding)/welcome.tsx:59`, no `overlay` da `CelebrationScreen`) e na linha do contador de toda
pergunta, inclusive as de escala (`app/(onboarding)/questions.tsx:94`). Ele mostra a bandeira e a sigla, abre
uma `Sheet` com os dois idiomas e grava pelo mesmo `useLanguagePreference` dos Ajustes
(`src/features/settings/useLanguagePreference.ts:27`), que agora devolve `Promise<boolean>` e pede a
ressincronização dos lembretes. O link "Restaurar um backup" continua na primeira pergunta
(`questions.tsx:74`), como a spec recomendava. Os textos ficam em `questionnaire.language.*`
(`src/i18n/pt-BR.ts:943`).

### Telas

- `Welcome` e `Question` (inclui `QuestionScale`): o artboard não tem o seletor. Ver perguntas em aberto.

### Fora do corte

- Seletor nas telas depois das perguntas (Apple Health, perfil, plano). Dá para incluir depois se fizer
  falta; a troca pelos Ajustes continua valendo depois do onboarding.
- Um terceiro idioma.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `app` | o seletor no topo das boas-vindas e das perguntas, reaproveitando a escolha dos Ajustes |
| `i18n` | rótulo de acessibilidade do botão do seletor, em `questionnaire.*` (nunca em `onboarding.*`, que só aceita ids de pergunta) |

## Riscos e trade-offs

- Trocar o idioma reagenda os lembretes (`useLanguagePreference.ts:36`). No primeiro uso ainda não há
  programa, então não há o que reagendar; no refazer do questionário, há. Precisa continuar sem erro nos
  dois casos.
- O cabeçalho da pergunta já tem progresso e voltar. Com o seletor, cabe tudo na largura do iPhone SE
  (375 pt)?

## Sinais de pronto

- Na quinta pergunta, trocar para en mostra a mesma pergunta em inglês, com a resposta marcada antes ainda
  marcada.
- Depois do onboarding, a Hoje e os Ajustes estão no idioma escolhido no questionário.

## Perguntas em aberto

- Onde fica e como abre o seletor? Não há desenho. — **recomendação:** canto superior direito, na linha do
  progresso, com bandeira e sigla; o toque abre uma folha com as duas opções, no padrão "Folha" do
  `docs/SCREENS.md`.
- O link "Restaurar um backup" da primeira pergunta continua? — **recomendação:** sim; ele serve para
  restaurar, e a troca de idioma deixa de depender dele.
