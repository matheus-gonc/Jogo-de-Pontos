# Plano: mais animação e recompensa, sem excesso

Decisões tomadas com o Matheus. O princípio é **poucos momentos fortes**: a festa é proporcional ao resultado.

## Limites

- Não alterar `js/regras.js`, `funcoes.py`, `main.py` nem as chances do sorteio.
- Sem dependência nova: só GSAP e three.js de `vendor/`. O jogo continua abrindo com dois cliques em `index.html`.
- Sem som. Sem piscar, sem moedas, sem falso "quase ganhou", sem comemorar rodada zerada.
- Só as seis cores do `DESIGN.md`. Nada de neon roxo ou azul.
- Resultado decidido e guardado no clique; a animação só o mostra. O botão sempre permite pular.
- **Só criar, alterar ou apagar arquivos dentro da pasta deste projeto** (`Jogo-de-Pontos`). Vale para todas as telas; o revisor não edita nada.
- **Não fazer commit nem push.** O Matheus faz os commits.

## 1. Impacto em toda rodada

- Cada coluna para com mais peso: tranco curto e discreto no tabuleiro (poucos pixels), sem tremer a tela.
- Quando um símbolo pontua, seus pontos saem das peças e voam até o placar, junto com a contagem e a linha da tabela.
- Os números que voam precisam ser **grandes e fáceis de ler**: cerca de 1,5x o tamanho da primeira versão (ponto de partida: `clamp(1.6rem, 3.6vw, 2.4rem)`), encolhendo no máximo até 85% no caminho.
- **Sem pressa**: o número surge sobre a peça, fica parado cerca de 0,25s para ser lido e voa em cerca de 0,65s. O próximo símbolo começa cerca de 0,45s depois do anterior.
- O placar só soma os pontos quando os números chegam. No celular, os números não podem sair da tela nem virar um amontoado ilegível.
- Rodada zerada: as peças só assentam.

## 2. Curingas voam até o multiplicador

- Só quando há curinga **e** a soma é maior que zero, depois da contagem dos símbolos.
- Cada peça `#` dá um pulso coral e uma cópia dela voa em curva até `#placar-mult`. A peça original fica no tabuleiro.
- **Um por vez**: o próximo só parte quando o anterior chega. Cerca de 0,55s por voo, para o olho acompanhar.
- Com 5 ou mais curingas, encurtar cada voo para a sequência toda ficar em torno de 2,4s.
- A cada chegada, o placar bate de leve e o multiplicador sobe: `×2`, `×4`, `×6`... (2 × quantidade que já chegou).
- Só depois do último o placar dispara da soma até o total.

## 3. Rodada rara: neon

- Total da rodada **maior ou igual a 1.050** (cerca de 5% das rodadas). Usar uma constante nomeada.
- Abaixo disso, não há neon de pontuação.
- Acende no instante em que o placar, contando, cruza 1.050. Nada antes disso pode entregar o resultado.
- Visual de letreiro antigo de Las Vegas: tubo fino com miolo claro e halo contido. A moldura do tabuleiro se completa como um traço, em ouro e coral, e os contornos das peças que pontuaram acendem junto.
- Acende uma vez, segura cerca de 1s e apaga suavemente. Sem piscar.
- Só no tabuleiro: nunca em botões, textos ou painéis.
- Os contornos acompanham as peças 3D elevadas. Sem WebGL, usar uma versão em CSS nas células.

## 4. Recordes em localStorage

Guardar dois valores, em um arquivo novo (sugestão: `js/recordes.js`):
- **Maior total** de um jogo completo de 10 rodadas.
- **Maior pontuação de uma única rodada.**

Regras:
- Salvar no clique e comparar com o valor **anterior**. Só conta se for maior; empate não é recorde.
- Zero nunca é recorde.
- **Primeiro jogo** = ainda não existe maior total salvo (nunca completou 10 rodadas com pontos). Um jogo abandonado não muda isso.
- No primeiro jogo, nenhuma rodada comemora recorde e o painel mantém o traço. A maior rodada é salva em silêncio.
- No fim das 10 rodadas do primeiro jogo, indicar a maior pontuação de rodada e o total, já como recordes salvos, no texto e no painel. É uma indicação simples, com a onda final que já existe, sem neon de recorde.
- Jogo abandonado não vale para o maior total, mas suas rodadas valem para o recorde de rodada.
- `localStorage` indisponível ou com valor inválido não pode quebrar o jogo.
- Mostrar os dois no painel "Rodadas"; sem recorde, mostrar um traço.

Comemorações:
- **Recorde de rodada (a partir do segundo jogo):** no fim da própria rodada, mesmo no meio do jogo. Onda no tabuleiro e texto "Novo recorde de rodada".
- **Recorde de total (a partir do segundo jogo):** no fim do jogo. Onda final com a moldura em neon e texto "Novo recorde".
- Rodada rara que também é recorde: uma comemoração só, combinada.
- Rodada 10 com os dois recordes: primeiro o da rodada, depois o do total.
- O painel só mostra o recorde novo na hora da comemoração, para não estragar a surpresa.

## 5. Pular, acessibilidade e documentos

- Pular (`progress(1)`), reiniciar ou perder o WebGL no meio não pode deixar peça voando, neon aceso ou placar errado.
- Com `prefers-reduced-motion`: sem voo, tranco ou onda. Multiplicador e total aparecem direto; neon e recorde viram destaque estático ou só por opacidade.
- Elementos voadores com `aria-hidden` e sem capturar cliques. Recordes anunciados pela região `aria-live` já existente.
- Atualizar o `DESIGN.md` (exceção do neon, movimentos novos, "único floreio") e o `PRODUCT.md` (recordes).

## 6. Versão para celular

Começar só depois de corrigir os erros já apontados pelo revisor. É a **mesma página** (`index.html`) adaptada a telas de até 900px, não um site separado. O visual do computador não muda.

- **Jogar sem rolar**: em 360x640 e 390x844, cabeçalho compacto, tabuleiro, placar, multiplicador, total do jogo e botão Girar cabem na primeira tela. Botão largo, embaixo, ao alcance do polegar.
- **Tabela e Rodadas sob demanda**: dois botões, "Tabela" e "Rodadas", abrem um painel que sobe de baixo. O tabuleiro continua visível, para tocar num símbolo da tabela e vê-lo destacado. Fecha por botão, toque fora, Esc e ao girar. Foco e leitor de tela tratados.
- A explicação da rodada continua visível, sem empurrar o botão quando o texto cresce.
- **Toque**: alvos de pelo menos 44px, resposta imediata ao toque, sem zoom por toque duplo no botão e sem depender de hover. Não bloquear o zoom da página.
- **Telas com recorte**: respeitar `safe-area` e usar `dvh`, para a barra do navegador não cobrir o botão.
- **Celular deitado** (ex.: 844x390): tabuleiro de um lado, placar e botão do outro, sem rolar para jogar.
- **Em 320px**: nada cortado nem rolagem horizontal; rolar um pouco na vertical é aceitável.
- Voos, neon e tranco continuam alinhados às peças ao girar o aparelho, inclusive no meio da animação, e continuam fluidos.
- Manter identidade, cores e fontes do `DESIGN.md`. Sem biblioteca nova. Registrar o layout novo no `DESIGN.md`.

Pronto quando: verificado em 320x568, 360x640, 390x844, 768x1024 e 844x390, com rodada comum, muitos símbolos pontuando, 6 curingas, neon, recorde e fim de jogo; painel aberto e fechado; movimento reduzido; e computador (1440x900) igual ao de antes.

## Ordem

1. Recordes e painel. 2. Tranco e pontos voando. 3. Curingas. 4. Neon. 5. Comemorações de recorde. 6. Documentos. 7. Versão para celular.

## Pronto quando

- Verificado no navegador, com matrizes forçadas: rodada zerada, comum, com 1, 3 e 6 curingas, curingas com soma zero, total logo abaixo de 1.050 e total acima.
- Verificados recorde de rodada no meio do jogo, recorde de total, os dois na rodada 10, primeiro jogo (indicação só no fim) e primeiro jogo abandonado e recomeçado.
- Verificado pular em cada fase, movimento reduzido, largura de celular e modo sem WebGL.
- Console sem erros, `js/regras.js` intacto e nenhum código de teste deixado no jogo.
