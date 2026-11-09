# Pendências manuais

O que depende de você **fora do código**: instalar, atualizar, conceder permissão, exportar backup.
Agents escrevem aqui; você marca como feito. O `/observe` lista o que está aberto.

Formato de cada item:

```markdown
- [ ] **<ação>** — origem: `<slug>` · quando: <antes de… / depois de…>
  Por quê: <uma frase>. Como: <passo a passo curto>.
```

## Aberto

- [ ] **Atualizar o Xcode para 26.4 ou mais novo** — origem: `native-healthkit` · quando: antes da F9
  Por quê: o Expo SDK 58 exige Xcode 26.4+ para build nativo; hoje está em 26.2. Como: App Store → Xcode →
  Atualizar; depois `xcodebuild -version`.
- [ ] **Instalar o Expo Go no iPhone** — origem: `foundation` · quando: antes de rodar a F0
  Por quê: até a F9 o app roda dentro dele. Como: App Store → "Expo Go"; mesma rede Wi-Fi do Mac.
- [ ] **Instalar o `agent-browser`** — origem: `foundation` · quando: antes do primeiro `/test`
  Por quê: o `analista-qa` percorre as telas com ele. Como: `npm i -g agent-browser && agent-browser install`.
- [ ] **Conferir as skills globais `brainstorming`, `frontend-design` e `ui-ux-pro-max`** — origem: workflow · quando: antes da F2
  Por quê: os agents as citam ao desenhar telas; não são versionadas neste repo. Como: `ls ~/.claude/skills`;
  se faltarem, copie do next-boilerplate.
- [ ] **Instalar a skill `humanizer` global** — origem: workflow · quando: antes do primeiro `/analyze`
  Por quê: os agents passam a prosa por ela antes de salvar. Como: copiar de `~/.claude/skills` do outro
  projeto, se já existir lá.

## Feito

_(nada ainda)_
