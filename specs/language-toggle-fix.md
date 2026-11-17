---
id: language-toggle-fix
title: Seletor de idioma que funciona em todo o onboarding
status: approved
roadmap: F2
value: alto
effort: P
area: [app, ui, i18n]
expo_go: sim
depends_on: []
contends_on: []
feature: -
updated: 2026-11-16
---

# Seletor de idioma que funciona em todo o onboarding

## Situação

No teste no iPhone, o seletor de idioma do onboarding não funcionou nas telas. Ele só existe nas boas-vindas e
nas perguntas; do Apple Health em diante, a única forma de trocar é terminar o onboarding e ir aos Ajustes.
Além disso, o idioma vive em dois lugares que podem divergir: o selo mostra um idioma e a tela outro, e
escolher o idioma que o selo mostra fecha a folha sem trocar nada.

## Origem

- `PRODUCT-SPEC.md` § Stack técnica: idiomas pt-BR e en, troca nos Ajustes.
- `docs/features/onboarding-language-toggle/spec.md`: a entrega anterior, que deixou as outras telas fora do
  corte.

## O que já existe no repo

- `src/features/onboarding/LanguageToggle.tsx:15` a `:24`: o seletor, que abre uma `Sheet`. Ele aparece em
  `app/(onboarding)/welcome.tsx:34` e `app/(onboarding)/questions.tsx:94`.
- `src/features/settings/useLanguagePreference.ts:27` a `:47`: grava a escolha, chama `i18n.changeLanguage`,
  atualiza o store `usePreferences` e reagenda lembretes. A guarda da linha `:29` compara só com o store, não
  com o idioma do i18next.
- `LanguageToggle.tsx:19` e `:32`: o selo mostra o idioma do store; o texto da tela segue o i18next.
- `src/features/backup/afterDataReplaced.ts:15`: restaurar um backup no onboarding troca o idioma pelo do
  arquivo.
- `docs/features/onboarding-language-toggle/test/report.md`: testado só no navegador; os itens do iPhone (I1
  a I4) não foram feitos, e não há teste unitário do seletor nem do hook.
- **Lacuna:** uma fonte única para o idioma, o seletor nas demais telas do onboarding e a prova no aparelho.

## Proposta — corte mínimo

- [ ] O idioma tem uma fonte só: o selo, o texto e a guarda olham o mesmo valor, e trocar sempre muda a tela
      inteira na hora.
- [ ] O seletor aparece no topo de todas as telas do onboarding, das boas-vindas aos lembretes.
- [ ] Trocar o idioma no meio do questionário mantém as respostas e a pergunta atual.
- [ ] Teste unitário do hook de idioma cobre a troca e a dessincronia que existe hoje.
- [ ] O roteiro do iPhone (I1 a I4) roda no aparelho antes de fechar.

### Telas

- `Welcome`, `Question`, `QuestionScale`, `Health`, `HealthEmpty`, `Result`, `Plan`, `AnchorEdit`,
  `Contract`, `NotifPermission`: seletor no topo.

### Fora do corte

- Seletor nas abas: os Ajustes continuam sendo o lugar.
- Mais idiomas.

## Impacto por camada

| Camada | Impacto |
|--------|---------|
| `ui` | seletor reaproveitável no cabeçalho das telas do onboarding |
| `app` | uma fonte única do idioma; seletor nas rotas do onboarding |
| `i18n` | nenhum texto novo além do rótulo do seletor, se faltar |

## Riscos e trade-offs

- A causa no iPhone não foi reproduzida. A dessincronia entre o store e o i18next é a mais provável; o Fast
  Refresh do Expo Go é um gatilho conhecido. O `/analyze` reproduz no aparelho antes de decidir.
- O `/test` do navegador já passou uma vez sem achar o defeito. O critério desta spec só fecha com o roteiro
  no iPhone.

## Sinais de pronto

- No iPhone, trocar para English na tela do plano muda a tela inteira, e a escolha continua depois de fechar e
  reabrir o app.
- O selo nunca mostra um idioma diferente do texto da tela.

## Perguntas em aberto

Decidido em 2026-11-16, com as recomendações desta spec.

- Restaurar backup no onboarding mantém o idioma escolhido no seletor.
