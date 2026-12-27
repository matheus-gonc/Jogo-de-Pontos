# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projeto

Jogo de sorteio em grade 5x6, 10 rodadas, em HTML/CSS/JavaScript puros (hospedado na Vercel). É um port do jogo de terminal em Python (`main.py`, `funcoes.py`), que continua no repositório como **referência das regras**.

Código, comentários, documentos e textos da interface são em português do Brasil. Mantenha assim, inclusive nos nomes de funções e variáveis.

## Comandos

Não há build, gerenciador de pacotes, linter nem testes automatizados.

```bash
# Jogar: abrir index.html direto (file://) ou servir a pasta
python -m http.server 8000

# Versão original, no terminal
python main.py

# Conferir a sintaxe de um script
node --check js/jogo.js

# Conferir a pontuação de uma grade sem navegador (este exemplo dá 140)
node -e "const s=require('fs').readFileSync('js/regras.js','utf8');console.log(new Function('g',s+';return calcularPontuacaoRodada(contarOcorrencias(g)).total')(process.argv.slice(1)))" CCCCCC EEEEE# "#AABBD"
```

`testes/chanceString.py` é só uma simulação da chance de cada símbolo, não uma suíte de testes. `testes/` e `plano.md` estão no `.gitignore` apesar de terem arquivos versionados: arquivos novos em `testes/` não aparecem no `git status`.

A verificação é feita no navegador. Para forçar um resultado, troque o sorteio no console, sem mexer no código: `gerarMatriz = () => [...]` (5 linhas de 6 letras de `A` a `I` ou `#`). O `plano.md` lista os casos e tamanhos de tela que valem conferir.

## Restrições

- **Não faça commit nem push.** O Matheus faz os commits.
- **Precisa funcionar por `file://`, offline.** Por isso não há módulos ES nem CDN: os arquivos de `js/` são scripts clássicos com `defer`, que compartilham o escopo global. A ordem no `index.html` importa, e nomes no topo de um arquivo não podem se repetir em outro. `three.min.js` e `tabuleiro3d.js` vêm depois de `jogo.js` de propósito: o jogo já funciona com a grade em HTML enquanto o 3D carrega. `tabuleiro3d.js` usa funções de `jogo.js`, e `jogo.js` só o chama no `DOMContentLoaded`.
- **`js/regras.js` deve dar o mesmo resultado que `funcoes.py`.** A tabela de multiplicadores existe nos dois; em Python, o índice 0 de cada lista é o contador de ocorrências.
- **`vendor/` não se edita.** O `three.min.js` contém só as classes usadas hoje: usar outra classe do three.js exige gerar o pacote de novo, conforme `vendor/LEIAME.md`.
- **Decisões de produto estão em `PRODUCT.md` e as visuais em `DESIGN.md`.** Consulte antes de mudar a interface e atualize-os quando o comportamento mudar. As que mais pesam: só as seis cores da paleta e misturas entre elas; neon apenas no tabuleiro, em rodada rara ou recorde de total; sem som, sem mecânica de aposta e sem "quase ganhou".

## Arquitetura

**O resultado vem antes da animação.** `girar()`, em `js/jogo.js`, sorteia a grade, calcula os pontos e salva os recordes no clique. O resto só mostra o que já foi decidido. `estado.fase` (`parado` → `girando` → `resolvendo`) descreve apenas a animação em curso.

**Cada etapa da rodada é uma linha do tempo GSAP**, guardada em `regencia`: primeiro o giro, depois a de `resolverRodada()`. O botão acelera o giro com `timeScale(6)` e pula a contagem com `progress(1)`. Por isso todo efeito novo deve entrar na linha do tempo recebida (`tl`), nunca em `setTimeout` ou tween solto, e precisa deixar a tela correta quando é pulado. Nada na tela pode revelar o total ou um recorde antes de o placar chegar lá.

**Há dois tabuleiros, e os dois precisam funcionar:**
- A grade em HTML (`estado.celulas`) sempre existe. Ela recebe mouse e leitores de tela e é o plano B sem WebGL.
- `js/tabuleiro3d.js` desenha as peças por cima, alinhadas às células. Fica em `relevo`, que é `null` até carregar (só entra com a fase `parado`), sem WebGL ou depois de perder o contexto. Código em `jogo.js` sempre trata os dois casos.
- `relevo.sortear()` e `sortearNoHtml()` devolvem uma linha do tempo com os rótulos `parada0` a `parada5`, usados para o tranco de cada coluna.
- O tabuleiro 3D só redesenha quando marcado como sujo: tweens que mexem nas peças precisam de `onUpdate: marcarSujo`.

**`js/efeitos.js`** cuida de tranco, voos até o placar, onda sem WebGL e neon. Os voos recebem origem e destino como funções, para serem medidos na hora e corrigidos se a tela mudar de tamanho no meio.

**Movimento reduzido** (`prefers-reduced-motion`) é um caminho próprio em `jogo.js`, `efeitos.js` e no CSS: o resultado aparece direto, e só cor e opacidade mudam.

**Celular é a mesma página.** Em telas pequenas, as seções Tabela e Rodadas viram painéis que sobem (`js/paineis.js`).

Valores repetidos que precisam mudar juntos:
- Paleta: `:root` em `css/estilo.css`, `FIO` em `js/simbolos.js`, `FIO_3D` em `js/tabuleiro3d.js` e `DESIGN.md`.
- Media query de celular, `(max-width: 900px), (max-width: 1000px) and (max-height: 500px)`: `css/estilo.css` e `js/paineis.js`.
- Marca de 1.050 pontos da rodada rara: `PONTOS_RODADA_RARA` em `js/jogo.js`, `DESIGN.md` e `PRODUCT.md`.
