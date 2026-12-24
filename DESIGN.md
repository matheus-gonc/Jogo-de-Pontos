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
    fontSize: "3.8rem"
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

Rejeitado de propósito: o caça-níquel neon roxo com lâmpadas piscando, que é o visual padrão do gênero. O único neon é o tubo de letreiro antigo, em ouro e coral, reservado à rodada rara e ao recorde de total.

**Key Characteristics:**
- Seis cores de fio, nada fora delas; tons intermediários são misturas (`color-mix`).
- Motivos SVG planos em duas ou três cores, legíveis pela forma e não só pela cor.
- Poucos momentos fortes: as peças rolam em 3D, os pontos e curingas voam ao placar, e a festa é proporcional ao resultado.
- Relevo é informação: a peça que pontua sobe, o resto desce.
- Tipografia de letreiro dos anos 70 contra uma grotesca neutra com números tabulares.

## Colors
Paleta fechada de seis fios de carpete, quente no chão e fria nos painéis.

### Primary
- **Ouro de fio** (#D9A82E): ação principal, bordas de painel, células que pontuaram, números grandes.

### Secondary
- **Coral** (#E0674A): o curinga `#`, o multiplicador e o botão "Jogar de novo" no fim do jogo.
- **Petróleo claro** (#5B867B, petróleo + 35% de creme): Ferradura, Paus e o cabo da Cereja, legíveis sobre o marinho.
- **Petróleo** (#0E5A5C): treliça do tapete, divisórias da tabela, fundo das faixas do histórico.

### Neutral
- **Vinho** (#5B1A2A): o chão do carpete e o preenchimento das faixas do histórico.
- **Marinho** (#1C2340): painéis, medalhão e células.
- **Creme** (#E9D9B5): texto. A versão suave (creme 72% + marinho) é para texto secundário.

### Named Rules
**The Six Yarns Rule.** Toda cor da página vem dos seis fios ou de uma mistura entre eles. Sombras usam preto translúcido neutro, nunca uma cor.

**The Rare Neon Rule.** Neon só existe no tabuleiro e só em dois casos: rodada com total de 1.050 ou mais (cerca de 5% delas) e recorde de total. Nunca em botões, textos ou painéis, nunca piscando, nunca em roxo ou azul.

**The Gold Means Points Rule.** Ouro sólido em célula ou na tabela significa pontuação. Não use ouro como decoração dentro dos painéis.

## Typography
**Display Font:** Shrikhand (fallback Schibsted Grotesk), letreiro gordo e inclinado dos anos 70, autohospedado em `assets/fonts/`.
**Body Font:** Schibsted Grotesk (fonte variável 400–900), neutra, com números tabulares em tabela, placar e histórico.

### Hierarchy
- **Display** (400, clamp(2.2rem, 9.4cqi, 3.8rem), 1): o placar da rodada e o placar final. Nunca quebra de linha.
- **Marca** (400, clamp(2rem, 4.2vw, 3.4rem), 1): o nome do jogo no topo.
- **Headline** (400, 1.6rem, 1.1): títulos dos painéis e o rótulo do botão.
- **Body** (400, 1rem, 1.5, até 62ch): explicação da rodada e textos.
- **Label** (400, 0.85rem): cabeçalhos da tabela, em caixa normal.

## Layout
Três colunas no desktop: medalhão da grade (até 640px), tabela de pontos (flexível, mín. 400px) e histórico (170–210px), com gap de 18–28px e largura máxima de 1400px. De 901 a 1280px, a grade fica à esquerda, com tabela e histórico empilhados à direita.

**Celular** (até 900px de largura, ou até 1000px com no máximo 500px de altura). É a mesma página, e o jogo inteiro cabe na primeira tela:
- **Em pé:** cabeçalho em uma linha, tabuleiro e um painel com placar, total do jogo, explicação, os botões "Tabela" e "Rodadas" e, embaixo, Girar na largura toda.
- **Deitado:** o tabuleiro ocupa a altura toda à esquerda; cabeçalho e painel ficam à direita.
- **Tamanho do tabuleiro:** calculado em CSS pela altura livre (`dvh` menos o resto), limitado pela largura. Margens respeitam `safe-area`.
- **Explicação:** texto longo rola dentro do próprio espaço, com a borda de baixo esmaecida. O botão nunca muda de lugar.
- **Alvos de toque:** no mínimo 44px, inclusive as linhas da tabela.
- **Até 340px, ou deitado até 640px:** a tabela mostra só o ícone (o nome fica disponível para leitores de tela).

## Elevation & Depth
Painéis levantados sobre o carpete com sombra neutra. O título fica numa barra lisa do tapete, de ponta a ponta. Na grade, as peças são objetos 3D (three.js) e a altura tem significado, em tamanhos de peça: apagada −0,12, repouso 0, curinga 0,2, pontuou 0,42, isolada 0,5. A sombra de cada peça se afasta conforme ela sobe.

**Shadow Vocabulary**
- `0 18px 40px -12px rgb(0 0 0 / 0.5)`: painéis sobre o carpete.
- `inset 0 -4px 0 rgb(0 0 0 / 0.28), inset 0 2px 0 creme 10%`: tufo da célula.
- `inset 0 0 0 3px ouro` + `0 6px 14px -6px rgb(0 0 0 / 0.6)`: célula que pontuou.
- **Neon** (exceção à regra de não brilhar): tubo de 4px com miolo creme de 1,5px e halo de até 20px em camadas translúcidas da própria cor; nas peças, 3px, 1,2px e 13px. Mais fino até 900px de largura.

## Shapes
Cantos arredondados em degraus de hierarquia: célula 14px, painel 22px, medalhão 28px, botão e contador em pílula. Bordas de 3px em ouro nos painéis; o medalhão tem um anel interno em petróleo.

## Components
**Botão Girar.** Pílula ouro com texto marinho em Shrikhand e uma base mais escura (sombra interna inferior). Hover clareia para creme; active encolhe para 0,97. Nunca fica desabilitado: durante o giro o rótulo é "Parar" e adianta o resultado. Na contagem da última rodada o rótulo é "Pular". Quando o total final chega, vira coral com o rótulo "Jogar de novo", que recomeça no primeiro clique. Os quatro rótulos ocupam a mesma célula, então o tamanho não muda.

**Peça 3D.** Corpo arredondado com aro na cor do estado (petróleo, ouro, coral, creme) e face tufada com o motivo. Só é redesenhada quando algo muda.

**Célula em HTML.** Fica sob as peças para mouse e leitores de tela, e aparece quando não há WebGL. Quadrado de tufo marinho com o motivo SVG a 72%. Estados: vazia (losango ouro apagado), rolando (desfoque leve), parou (assenta com um quique curto), pontuou (anel ouro, levantada 2px), curinga (anel coral), isolada (anel creme quando a linha da tabela está em foco), resto apagado a 40% ou 14%.

**Painéis do celular.** Tabela e Rodadas são as mesmas seções do computador, que sobem de baixo (300ms, `cubic-bezier(0.16, 1, 0.3, 1)`; descem em 200ms) e cobrem só a área do placar: o tabuleiro continua visível para mostrar o símbolo tocado. Fecham por botão, toque fora, Esc e ao girar. Com movimento reduzido, aparecem por opacidade.

**Botões "Tabela" e "Rodadas".** Pílulas em petróleo sobre marinho, texto creme em Schibsted Grotesk 700, 44px de altura. Ficam abaixo do Girar em importância: sem ouro e sem Shrikhand.

**Tabela de pontos.** Dois grupos com cabeçalho próprio: "Multiplicador com" (5, 6 e 7+, centralizados) e "Nesta rodada" (quantidade e pontos, sobre fundo petróleo translúcido). Sem a letra do jogo em Python. Linhas focáveis; o multiplicador da faixa ativa vira uma pílula ouro com texto marinho; quantidade e pontos acendem em ouro quando a linha pontua.

**Faixas do histórico.** Dez faixas que sobem da rodada 1 até a 10, em petróleo liso, sem barra de proporção; a rodada mais recente ganha anel ouro.

**Recordes.** Duas linhas no painel "Rodadas", entre o total e as faixas: "Maior total" e "Maior rodada". Sem recorde, ou até o fim do primeiro jogo completo, um traço. O valor novo só aparece na hora da comemoração e fica em ouro até a próxima rodada.

**Voos.** Os pontos são números em Shrikhand ouro com contorno marinho, cada um com o multiplicador da faixa (1,6 a 2,4rem, encolhendo até 85% no caminho; se forem mais largos que a peça, colunas vizinhas alternam a altura). Em telas com menos de 360px de largura ou de altura, 1,2rem e arco baixo, para não cobrirem a linha vizinha; o curinga é uma cópia da peça com anel coral. Ficam numa camada `aria-hidden` que não captura cliques.

## Motion
Uma rodada é uma única linha do tempo GSAP, em ordem de causa e efeito:
1. **Giro** (cerca de 1,6s): colunas param a cada 0,13s, `power2.out`, com assentamento curto. A cada parada, a coluna afunda e o tabuleiro dá um tranco de 3px (suprimido quando o giro é acelerado).
2. **Pontos**: cada símbolo que pontuou sobe junto com a sua linha da tabela, um a cada 0,45s, `back.out(1.6)`; de cada peça sai o seu `+multiplicador`, que surge, fica parado 0,25s para ser lido e voa 0,65s até o placar. No caminho, os números de um mesmo símbolo se fundem e só um chega, para não virarem um amontoado. A soma só cresce quando os números chegam. Em rodada zerada, as peças só assentam.
3. **Curingas**: só com soma maior que zero. Um por vez, cada `#` pulsa em coral e uma cópia voa em curva até o multiplicador (0,55s; com 5 ou mais, a sequência toda dura 2,4s). A cada chegada o placar bate de leve e o multiplicador sobe `×2`, `×4`, `×6`. Depois do último, o placar vai da soma ao total.
4. **Rodada rara**: no instante em que o placar cruza 1.050, a moldura se completa como um traço em ouro e coral e os contornos das peças que pontuaram acendem. Acende em 0,4s, segura 1s, apaga em 0,6s.
5. **Recorde de rodada**: ao fim da contagem, uma onda sai do centro do tabuleiro, com o texto "Novo recorde de rodada". Se a rodada também é rara, soma-se ao neon.
6. **Fim de jogo**: a onda sai enquanto o placar conta até o total. Com recorde de total, ela espera a contagem chegar e vem com a moldura em neon e o texto "Novo recorde".

No primeiro jogo (ainda sem maior total salvo) não há comemoração de recorde: a onda final é a comum e, quando o total chega, o texto e o painel indicam os dois recordes salvos. O neon da rodada rara vale normalmente.

Os floreios são só estes: onda e neon. Nada na tela (tabela, explicação, histórico, recordes) mostra o total antes de o placar chegar a ele.

**The Never Wait Rule.** O resultado é decidido e guardado no clique; a animação só o mostra. Apertar o botão durante o giro acelera, e durante a contagem conclui e já gira de novo.

Com `prefers-reduced-motion`, o resultado aparece direto, sem voo, tranco ou onda; só cor e opacidade mudam. O neon surge completo e some por opacidade.

## Do's and Don'ts
### Do:
- **Do** desenhar todo símbolo novo como SVG plano usando só os seis fios (#5B1A2A, #0E5A5C, #D9A82E, #E0674A, #1C2340, #E9D9B5).
- **Do** manter números em tabular-nums só nos elementos numéricos (tabela, placar, contador, histórico).
- **Do** respeitar `prefers-reduced-motion`: o sorteio aparece direto, sem rolos.

### Don't:
- **Don't** usar emoji ou caracteres Unicode como ícone de símbolo.
- **Don't** usar sombras coloridas ou brilho (glow), fora o neon da Rare Neon Rule; sombras são preto translúcido com deslocamento.
- **Don't** aplicar `tabular-nums` no `body`: a Schibsted Grotesk alarga a pontuação do texto corrido.
