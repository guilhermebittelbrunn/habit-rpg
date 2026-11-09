---
name: new-quest
description: Adiciona ou altera uma quest no catálogo do motor (src/engine/catalog/quests.ts) com todos os campos obrigatórios, textos em pt-BR e en, filtros de restrição/equipamento, versão mínima, âncora padrão, substituto (se for abstinência), vínculo com Apple Health e teste no motor. Use ao criar uma quest nova ou mudar meta, frequência ou atributos de uma existente.
---

# Nova quest no catálogo

O catálogo é **dado**, não lógica: um array tipado em `src/engine/catalog/quests.ts`. Os textos ficam no
i18n, chaveados pelo `id`. A fonte de verdade das quests é a seção "Catálogo de quests" do
[`docs/PRODUCT-SPEC.md`](../../../docs/PRODUCT-SPEC.md): quest que não está lá entra primeiro lá.

## 1. Confira a origem

- A quest está na tabela do `PRODUCT-SPEC.md`? Use os valores de lá.
- Não está? **Pare** e proponha a linha nova (id, pilar, atributos, meta inicial → semana 10, frequência,
  auto-conclusão) ao usuário antes de codar.

## 2. Entrada no catálogo

```ts
{
  id: "meditate",                    // inglês, snake_case, estável (é chave de banco e de i18n)
  pillar: "mind",                    // body | mind | rest | fuel | drive | connection | purpose
  attributes: ["CON", "WIS"],        // exatamente 2, de CON | FOC | DIS | STR | WIS
  goal: { kind: "amount", unit: "minutes", start: 10, target: 25 }, // meta inicial → semana 10
  frequency: { start: 3, target: 6 },// vezes por semana
  anchorDefault: "breakfast",        // um dos momentos de S11 (ANCHORS)
  minimalVersion: 1,                 // na unidade da meta; null quando não cabe nela
  health: { metric: "mindfulness" }, // ou ausente
  filters: { excludeIf: [], requiresEquipment: [] },
}
```

- `goal` é uma união por `kind`: `amount` (`unit`, `start`, `target` e, se a unidade muda no caminho,
  `targetUnit`), `steps_from_baseline` (`startOffset`, `target`), `wake_time`, `bedtime`
  (`hoursBeforeWake`) e `yes_no`. Limites (redes, games) usam `amount` com `target` menor que `start`.
- `scheduleRule` opcional: `weekdays_only` ou `first_week_only`.
- `minimalVersion` não passa de `goal.start`; `yes_no`, `wake_time`, `bedtime` e `steps_from_baseline`
  ficam com `null`, assim como um `amount` cuja versão de 2 minutos não se mede na unidade da meta (o
  `focus_block` conta blocos de 25 min). O texto da versão mínima vive em `quests.<id>.minimal`.
- Abstinência ganha `substitute: SUBSTITUTE_BY_TRIGGER` (`catalog/substitutes.ts`), uma ação por gatilho
  de D2.
- `attributes` com 2 itens distintos. Sem exceção: é regra do XP (+1 em cada).
- Abstinência (`no_porn`, `no_alcohol`, `no_smoking`) **exige** `substitute` (KB-12) e gera sugestão de quest de
  ambiente (KB-13).
- `filters.excludeIf` usa os valores de B4 (`knee`, `ankle`, `hip`, `back`, `shoulder`, `joints`,
  `heart_breathing`); `requiresEquipment` os de B5 (`gym`, `bike`, `pool`).

## 3. Textos (pt-BR e en)

`quests.<id>.name`, `quests.<id>.description`, `quests.<id>.minimal` (ex.: "Só 1 minuto hoje"). Use
`/i18n-sync`.

## 4. Teste

Em `src/engine/__tests__/catalog.test.ts` (o teste genérico já valida campos obrigatórios e 2 atributos
para todo o catálogo) e, se a quest tem regra própria, no teste do módulo afetado:

- aparece para o perfil certo e some quando o filtro de restrição bate;
- rampa da semana 1 à 10 chega ao `target`;
- se tem `health`, a regra de auto-conclusão do `PRODUCT-SPEC.md` está coberta.

## 5. Ilustração

Até a F8 o card usa gradiente + ícone. Na F8, a cena da quest entra em `assets/quests/<id>.webp` (2,5:1),
gerada no estilo do guia de ilustrações do `PRODUCT-SPEC.md`, sem referência ao app de origem.

## Checklist

- [ ] Quest existe no `PRODUCT-SPEC.md` com os mesmos números.
- [ ] Entrada completa no catálogo; 2 atributos.
- [ ] Abstinência com `substitute`.
- [ ] Textos em pt-BR e en.
- [ ] `pnpm test` passa (catálogo + módulo afetado).
