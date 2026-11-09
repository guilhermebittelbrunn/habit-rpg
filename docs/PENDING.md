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
- [ ] **Abrir a F0 no Expo Go** — origem: `foundation` · quando: depois de instalar o Expo Go
  Por quê: o navegador não mostra fonte nativa, barra de status nem o SQLite do iPhone. Como: `pnpm start`,
  ler o QR com a câmera e conferir as três abas, o tema escuro, as fontes próprias e a barra de status clara.
- [ ] **Conferir no iPhone que o idioma sobrevive a fechar o app** — origem: `foundation` · quando: junto com o item acima
  Por quê: a persistência no SQLite nativo nunca foi medida, só no OPFS do navegador. Como: Ajustes → English,
  fechar o Expo Go por completo (deslizar para cima no seletor de apps), reabrir e ver os textos em inglês.
- [ ] **Conferir o idioma do primeiro uso no iPhone** — origem: `foundation` · quando: junto com os itens acima
  Por quê: o app escolhe o idioma pelo aparelho quando não há nada salvo. Como: apagar o app do Expo Go (ou os
  dados dele), abrir com o iPhone em inglês e ver en; com o iPhone em outro idioma, ver pt-BR.
- [ ] **Trocar o pnpm x86_64 pelo arm64** — origem: `foundation` · quando: quando for conveniente
  Por quê: `~/.local/bin/pnpm` é um binário x86_64 que roda sob Rosetta e vem antes do `/opt/homebrew/bin/pnpm`
  no `PATH`; por causa dele o `package.json` precisa de `pnpm.supportedArchitectures`. Como: apagar ou renomear
  `~/.local/bin/pnpm`, conferir `which pnpm` → `/opt/homebrew/bin/pnpm` e rodar `pnpm install`.
- [ ] **Copiar as skills globais `brainstorming`, `frontend-design` e `ui-ux-pro-max`** — origem: workflow · quando: antes da F2
  Por quê: os agents as citam ao desenhar telas; não são versionadas neste repo e faltam em `~/.claude/skills`
  (conferido em 2026-11-09). Como: `cp -R ~/next-boilerplate/.claude/skills/{brainstorming,frontend-design,ui-ux-pro-max} ~/.claude/skills/`.

## Feito

- [x] **Instalar o `agent-browser`** — origem: `foundation` · conferido em 2026-11-09
  `agent-browser 0.27.0` em `~/.nvm/versions/node/v22.13.0/bin`, com navegadores baixados.
- [x] **Instalar a skill `humanizer` global** — origem: workflow · conferido em 2026-11-09
  Presente em `~/.claude/skills/humanizer`.
- [x] **Node e pnpm** — origem: `foundation` · conferido em 2026-11-09
  Node `v22.13.0` e pnpm `10.23.0`.
