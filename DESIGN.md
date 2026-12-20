---
name: Jogo de Matrizes
description: Jogo de pontuação 5x6 com visual de carpete de cassino
colors:
  vinho: "#5B1A2A"
  petroleo: "#0E5A5C"
  ouro: "#D9A82E"
  coral: "#E0674A"
  marinho: "#1C2340"
  creme: "#E9D9B5"
typography:
  display:
    fontFamily: "Shrikhand, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "4.4rem"
    fontWeight: 400
    lineHeight: 1
  headline:
    fontFamily: "Shrikhand, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 400
    lineHeight: 1.1
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  celula: "14px"
  painel: "22px"
  medalhao: "28px"
  pilula: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "28px"
components:
  botao-girar:
    backgroundColor: "{colors.ouro}"
    textColor: "{colors.marinho}"
    typography: "{typography.headline}"
    rounded: "{rounded.pilula}"
    padding: "0.66em 1.15em 0.74em"
  botao-girar-fim:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.marinho}"
  painel:
    backgroundColor: "{colors.marinho}"
    textColor: "{colors.creme}"
    rounded: "{rounded.painel}"
  celula:
    backgroundColor: "{colors.marinho}"
    rounded: "{rounded.celula}"
---

# Design System: Jogo de Matrizes

## Overview
**Creative North Star: "O Tapete do Cassino"**

A página é o carpete estampado de um cassino de Las Vegas. A grade 5x6 é um medalhão tecido nesse carpete e cada símbolo é um motivo da estampa. Contar repetições é ler o padrão. O tapete é o chão e o clima; os painéis azul-marinho com borda dourada são onde a informação mora.

Rejeitado de propósito: o caça-níquel neon roxo com lâmpadas piscando, que é o visual padrão do gênero.

**Key Characteristics:**
- Seis cores de fio, nada fora delas; tons intermediários são misturas (`color-mix`).
- Motivos SVG planos em duas ou três cores, legíveis pela forma e não só pela cor.
- Um momento de movimento: as colunas giram e param da esquerda para a direita.
- Tipografia de letreiro dos anos 70 contra uma grotesca neutra com números tabulares.

## Colors
Paleta fechada de seis fios de carpete, quente no chão e fria nos painéis.

### Primary
- **Ouro de fio** (#D9A82E): ação principal, bordas de painel, células que pontuaram, números grandes.

### Secondary
- **Coral** (#E0674A): o curinga `#`, o multiplicador e o botão "Jogar de novo" no fim do jogo.
- **Petróleo** (#0E5A5C): treliça do tapete, divisórias da tabela, fundo das faixas do histórico.

### Neutral
- **Vinho** (#5B1A2A): o chão do carpete e o preenchimento das faixas do histórico.
- **Marinho** (#1C2340): painéis, medalhão e células.
- **Creme** (#E9D9B5): texto. A versão suave (creme 72% + marinho) é para texto secundário.

### Named Rules
**The Six Yarns Rule.** Toda cor da página vem dos seis fios ou de uma mistura entre eles. Sombras usam preto translúcido neutro, nunca uma cor.

**The Gold Means Points Rule.** Ouro sólido em célula ou na tabela significa pontuação. Não use ouro como decoração dentro dos painéis.

## Typography
**Display Font:** Shrikhand (fallback Schibsted Grotesk), letreiro gordo e inclinado dos anos 70, autohospedado em `assets/fonts/`.
**Body Font:** Schibsted Grotesk (fonte variável 400–900), neutra, com números tabulares em tabela, placar e histórico.

### Hierarchy
- **Display** (400, clamp(2.8rem, 5.2vw, 4.4rem), 1): o placar da rodada e o placar final. Nunca quebra de linha.
- **Marca** (400, clamp(2rem, 4.2vw, 3.4rem), 1): o nome do jogo no topo.
- **Headline** (400, 1.6rem, 1.1): títulos dos painéis e o rótulo do botão.
- **Body** (400, 1rem, 1.5, até 62ch): explicação da rodada e textos.
- **Label** (400, 0.85rem): cabeçalhos da tabela, em caixa normal.

## Layout
Três colunas no desktop: medalhão da grade (até 640px), tabela de pontos (flexível, mín. 340px) e histórico (170–210px), com gap de 18–28px e largura máxima de 1400px. De 901 a 1180px, a grade fica à esquerda, com tabela e histórico empilhados à direita. Até 900px, tudo vira uma coluna: grade, placar e botão, tabela, histórico. Até 420px, a tabela mostra só ícone e letra (o nome fica disponível para leitores de tela).

## Elevation & Depth
Painéis levantados sobre o carpete com sombra neutra; células com tufo interno.

**Shadow Vocabulary**
- `0 18px 40px -12px rgb(0 0 0 / 0.5)`: painéis sobre o carpete.
- `inset 0 -4px 0 rgb(0 0 0 / 0.28), inset 0 2px 0 creme 10%`: tufo da célula.
- `inset 0 0 0 3px ouro` + `0 6px 14px -6px rgb(0 0 0 / 0.6)`: célula que pontuou.

## Shapes
Cantos arredondados em degraus de hierarquia: célula 14px, painel 22px, medalhão 28px, botão e contador em pílula. Bordas de 3px em ouro nos painéis; o medalhão tem um anel interno em petróleo.

## Components
**Botão Girar.** Pílula ouro com texto marinho em Shrikhand e uma base mais escura (sombra interna inferior). Hover clareia para creme; active desce 2px; disabled mistura ouro com marinho. No fim do jogo vira coral com o rótulo "Jogar de novo".

**Célula (motivo do tapete).** Quadrado de tufo marinho com o motivo SVG a 72%. Estados: vazia (losango ouro apagado), rolando (desfoque leve), parou (assenta com um quique curto), pontuou (anel ouro, levantada 2px), curinga (anel coral), isolada (anel creme quando a linha da tabela está em foco), resto apagado a 40% ou 14%.

**Tabela de pontos.** Linhas focáveis; o multiplicador da faixa ativa vira um bloco ouro com texto marinho; quantidade e pontos acendem em ouro quando a linha pontua.

**Faixas do histórico.** Dez faixas que sobem da rodada 1 até a 10, preenchidas em vinho na proporção da maior rodada; a rodada mais recente ganha anel ouro.

## Do's and Don'ts
### Do:
- **Do** desenhar todo símbolo novo como SVG plano usando só os seis fios (#5B1A2A, #0E5A5C, #D9A82E, #E0674A, #1C2340, #E9D9B5).
- **Do** manter números em tabular-nums só nos elementos numéricos (tabela, placar, contador, histórico).
- **Do** respeitar `prefers-reduced-motion`: o sorteio aparece direto, sem rolos.

### Don't:
- **Don't** usar emoji ou caracteres Unicode como ícone de símbolo.
- **Don't** usar sombras coloridas ou brilho (glow); sombras são preto translúcido com deslocamento.
- **Don't** aplicar `tabular-nums` no `body`: a Schibsted Grotesk alarga a pontuação do texto corrido.
