# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projeto

Jogo de sorteio em grade 5x6, 10 rodadas, em React com Vite (hospedado na Vercel). É um port do jogo de terminal em Python (`main.py`, `funcoes.py`), que continua no repositório como **referência das regras**.

Código, comentários, documentos e textos da interface são em português do Brasil. Mantenha assim, inclusive nos nomes de funções e variáveis.

## Versão tech em andamento (branch `version-tech`)

O jogo está ganhando a troca entre os temas Cassino e Tech. **Leia `planejamento-tech.md` antes de mexer**: ele traz as decisões, as etapas e a situação atual. A versão anterior, em JavaScript puro e que abre por `file://`, continua na `main`.

`ref/` guarda referências visuais do Matheus, fora do Git. É só consulta: nada do jogo importa dela.

### Situação em 27/12/2026 (pausa do Matheus)

Atualize esta seção ao retomar e ao fim de cada etapa.

**Feito**
- Etapa 1: projeto em Vite e regras testadas contra o `funcoes.py`.
- Etapa 2: Cassino em React, igual ao original. `js/`, `css/` e `vendor/` só existem na `main`.
- Etapa 3: botão de tema, com a escolha salva no navegador.
- Etapa 4: amostra jogável do Tech (fundo Lightfall, símbolos elétricos em movimento, chips 3D, fontes e painéis mais fluidos). Passou na revisão técnica.

**Falta**
- **O Matheus aprovar o visual do Tech.** Não comece a etapa 5 antes disso.
- Etapa 5: título que se decodifica (`DecryptedText`), dígitos que giram no placar (feitos por nós), borda elétrica no Girar (`ElectricBorder`, só no giro e ao apontar ou focar) e efeito novo da rodada rara.
- Etapa 6: acabamento, `README.md`, `DESIGN.md` e `PRODUCT.md`. Os três ainda descrevem a versão antiga: sem build, abrindo com dois cliques e só com o Cassino.

**Perguntas para o Matheus**
- O movimento dos símbolos está na medida? O fundo distrai durante o jogo?
- Diamante (branco) e Espadas (cinza-azulado) ficam parecidos quando apagados: mudar uma das cores?
- Gostou da fonte do título e do botão Girar?
- No fim, a versão tech substitui o site atual na Vercel ou continua como prévia?

**Dúvidas técnicas**
- Quadros isolados de cerca de 200 ms na primeira rodada em 1440x900, nos dois temas. Causa desconhecida.
- Não testado: celular de verdade (fluidez, bateria e aquecimento), Safari, Firefox, leitor de tela e a prévia na Vercel.
- O repositório é público e inclui o código do Lightfall. Entendemos como uso dentro do jogo, que a licença permite, mas ninguém com formação jurídica conferiu.

**Como o trabalho estava dividido:** uma sessão planeja, revisa e conversa com o Matheus; outra executa. Elas trocam mensagens, e os relatórios ficam em `.tmp-revisor/relatorio-etapa-N.md`, fora do Git. Ao fim de cada etapa, o Matheus quer receber nome e descrição do commit.

## Comandos

Não há linter.

```bash
npm install
npm run dev       # http://localhost:5173/
npm test          # Vitest, só em src/
npx vitest run src/jogo/regras.test.js   # um arquivo
npx vitest run -t "mesmo total"          # um teste, pelo nome
npm run build     # sai em dist/
npm run casos     # refaz src/jogo/regras.casos.json; rode se funcoes.py mudar (usa Python)
python main.py    # versão original, no terminal
```

Os testes cobrem a lógica; interface e animação se conferem no navegador. Para forçar resultados, use `?grade=`, que só existe em desenvolvimento: 30 símbolos por grade, linha por linha, de `A` a `I` ou `*` (curinga). Várias grades, separadas por vírgula, valem uma por rodada. Exemplo de rodada rara: `/?grade=AAAAAAA***BBCCDDEEFFGGHHIIBCDE`. O `plano.md` lista os casos e tamanhos de tela que valem conferir.

`testes/chanceString.py` é só uma simulação da chance de cada símbolo, não uma suíte de testes. `testes/` e `plano.md` estão no `.gitignore` apesar de terem arquivos versionados: arquivos novos em `testes/` não aparecem no `git status`.

## Restrições

- **Não faça commit nem push.** O Matheus faz os commits.
- **`src/jogo/regras.js` deve dar o mesmo resultado que `funcoes.py`.** A tabela de multiplicadores existe nos dois; em Python, o índice 0 de cada lista é o contador de ocorrências. Compare em centavos: a última casa binária pode diferir.
- **Fontes e imagens são locais, em `assets/`.** Nada de CDN.
- **Decisões de produto estão em `PRODUCT.md` e as visuais em `DESIGN.md`.** Consulte antes de mudar a interface e atualize-os quando o comportamento mudar. As que mais pesam: no tema Cassino, só as seis cores da paleta e misturas entre elas; neon apenas no tabuleiro, em rodada rara ou recorde de total; sem som, sem mecânica de aposta e sem "quase ganhou".

## Arquitetura

**O motor fica fora do React.** O React monta a página uma vez; daí em diante, `iniciarMotor()` (`src/jogo/motor.js`) é dono de células, placar, tabela e histórico, e mexe neles direto pelo DOM. É de propósito: `girar()` conclui a animação com `progress(1)` e lê o estado logo em seguida, o que falharia com `useState`. Não passe para esses componentes nada que mude durante o jogo.

`iniciarMotor()` devolve `destruir()`, que o StrictMode e a recarga em desenvolvimento usam. Todo ouvinte, tween ou recurso WebGL novo precisa ser encerrado ali: ouvintes recebem o `signal` do motor.

**O resultado vem antes da animação.** `girar()`, em `src/jogo/motor.js`, sorteia a grade, calcula os pontos e salva os recordes no clique. O resto só mostra o que já foi decidido. `estado.fase` (`parado` → `girando` → `resolvendo`) descreve apenas a animação em curso.

**Cada etapa da rodada é uma linha do tempo GSAP**, guardada em `regencia`: primeiro o giro, depois a de `resolverRodada()`. O botão acelera o giro com `timeScale(6)` e pula a contagem com `progress(1)`. Por isso todo efeito novo deve entrar na linha do tempo recebida (`tl`), nunca em `setTimeout` ou tween solto, e precisa deixar a tela correta quando é pulado. Nada na tela pode revelar o total ou um recorde antes de o placar chegar lá.

**Há dois tabuleiros, e os dois precisam funcionar:**
- A grade em HTML (`estado.celulas`) sempre existe. Ela recebe mouse e leitores de tela e é o plano B sem WebGL.
- `src/jogo/tabuleiro3d.js` desenha as peças por cima, alinhadas às células. O three.js vem em um arquivo separado, e o jogo já funciona enquanto ele carrega. Fica em `relevo`, que é `null` até carregar (só entra com a fase `parado`), sem WebGL ou depois de perder o contexto. Código em `motor.js` sempre trata os dois casos.
- `relevo.sortear()` e `sortearNoHtml()` devolvem uma linha do tempo com os rótulos `parada0` a `parada5`, usados para o tranco de cada coluna.
- O tabuleiro 3D só redesenha quando marcado como sujo: tweens que mexem nas peças precisam de `onUpdate: marcarSujo`. Exceção: num tema com `pecas3d.eletricidade` (o Tech), os traços dos símbolos se movem sempre (`src/jogo/eletricidade.js`). Com o resto parado, `desenhar()` cola uma foto das peças e redesenha só os traços.

**`src/jogo/efeitos.js`** cuida de tranco, voos até o placar, onda sem WebGL e neon. Os voos recebem origem e destino como funções, para serem medidos na hora e corrigidos se a tela mudar de tamanho no meio.

**Movimento reduzido** (`prefers-reduced-motion`) é um caminho próprio em `motor.js`, `efeitos.js` e no CSS: o resultado aparece direto, e só cor e opacidade mudam.

**Temas ficam em `src/temas/`, fora do estado do jogo.** O contrato está no comentário do topo de `src/temas/index.js`. Cada tema tem dois arquivos:
- `<tema>.css`: cores, fontes e fundo da página, em variáveis com nome por papel (`--destaque` para títulos, bordas e ação; `--pontos` só para pontuação). `tech.css` também ajusta forma e movimento, sempre sob `[data-tema="tech"]`. `src/estilos/estilo.css` não tem cor de tema.
- `<tema>.js`: símbolos em SVG e peças 3D, com cores concretas, porque `var()` não funciona no canvas. Só o Cassino vem com a página; os outros são baixados quando escolhidos.

A troca passa por `src/temas/controle.js`, mas quem decide a hora é o motor: `trocarTema()` prepara as texturas e espera a fase `parado`. Componentes que leem o tema com `useTema()` redesenham na troca, então use-o só nos que não têm partes mudadas pelo motor. O script no `index.html` marca o tema salvo antes da primeira pintura.

**`src/react-bits/`** guarda código do React Bits, com licença própria (MIT + Commons Clause): pode ser usado no jogo, mas não redistribuído como componente. Mantenha o `LICENSE.md` junto.

**Celular é a mesma página.** Em telas pequenas, as seções Tabela e Rodadas viram painéis que sobem (`src/jogo/paineis.js`).

Valores repetidos que precisam mudar juntos:
- Paleta de cada tema: `src/temas/<tema>.css`, `src/temas/<tema>.js` e `DESIGN.md`.
- `theme-color` e chave do tema salvo: `index.html` e `src/temas/` (um teste confere).
- Media query de celular, `(max-width: 900px), (max-width: 1000px) and (max-height: 500px)`: `src/estilos/estilo.css` e `src/jogo/paineis.js`.
- Marca de 1.050 pontos da rodada rara: `PONTOS_RODADA_RARA` em `src/jogo/motor.js`, `DESIGN.md` e `PRODUCT.md`.
