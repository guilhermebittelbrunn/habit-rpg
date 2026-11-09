---
name: i18n-sync
description: Adiciona, edita ou valida textos do app em src/i18n garantindo paridade entre pt-BR e en, incluindo nomes de quest, códigos de erro do motor (errors.<CODE>), accessibilityLabel e notificações. Use ao criar qualquer texto visível ou auditar chaves faltando. Texto de UI nunca fica solto em componente.
---

# Sincronizar traduções (`src/i18n`)

Regra de ouro: **nenhum texto visível literal** em tela, componente, alerta, notificação ou
`accessibilityLabel`. Tudo vem do dicionário, nos **dois idiomas**.

## Como o dicionário é montado

- `src/i18n/pt-BR.ts` (padrão) e `src/i18n/en.ts` exportam objetos com **a mesma árvore de chaves**.
- O tipo da árvore sai do `pt-BR.ts` (`export type Dictionary = typeof ptBR`); o `en.ts` é declarado como
  `Dictionary`, então chave faltando já quebra o `pnpm typecheck`.
- Configuração do i18next + `expo-localization` em `src/i18n/index.ts`. O idioma escolhido pela bandeira
  nos ajustes é persistido na tabela `settings`.
- Nas telas: `const { t } = useTranslation()` só dentro do hook; fora dele, a fatia do dicionário vai
  numa variável com nome descritivo (`todayStrings`), nunca `t`/`d` soltos.

## Áreas de chave

| Área | Exemplo |
|------|---------|
| `common.*` | botões e rótulos gerais (`common.save`, `common.cancel`) |
| `onboarding.<questionId>.*` | pergunta e opções (`onboarding.A1.title`, `onboarding.A1.options.satisfied`) |
| `quests.<questId>.*` | `name`, `description`, `minimal`, `ifThen` |
| `pillars.<pillar>` / `attributes.<attr>` | nomes dos 7 pilares e 5 atributos |
| `today.*`, `review.*`, `insight.*`, `profile.*`, `settings.*` | por tela |
| `notifications.*` | lembretes e resgate |
| `errors.<CODE>` | um por código de `EngineError` e de erro de dados |

## Adicionar/editar chaves

1. Escolha a área pela tela onde o texto aparece.
2. Adicione a chave **em pt-BR e en**, mesma estrutura.
3. Interpolação com `{{nome}}` igual nos dois idiomas (`"Dia {{day}} de 66"` / `"Day {{day}} of 66"`).
4. Plural via sufixos do i18next (`_one`/`_other`) nos dois idiomas.
5. Quest nova: `quests.<id>.name`, `.description`, `.minimal` (versão mínima). Use `/new-quest`.
6. Código de erro novo: `errors.<CODE>` nos dois idiomas.

## Tom

- pt-BR: segunda pessoa ("você"), frases curtas, sem jargão técnico, sem exclamação em excesso.
- en: tradução fiel do sentido, não palavra a palavra.
- Nada de texto copiado do app de referência.

## Validar paridade

```bash
pnpm test -- src/i18n     # parity.test.ts: lista chaves faltando/sobrando por idioma
pnpm typecheck
```

## Checklist final

- [ ] Chave existe em pt-BR e en com estrutura idêntica.
- [ ] Interpolações e plurais iguais nos dois.
- [ ] `errors.<CODE>` para todo código novo.
- [ ] Nenhuma string literal ficou em componente.
- [ ] `pnpm test` e `pnpm typecheck` passam.
