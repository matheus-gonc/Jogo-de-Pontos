# Produto

<!-- impeccable:product-schema 1 -->

## Plataforma

web

## Tecnologias

HTML, CSS e JavaScript puros, estáticos. Sem framework e sem etapa de build. Abre com dois cliques em `index.html` e fica hospedado na Vercel (jogodepontos.vercel.app). (Confirmado pelo usuário.) GSAP e three.js ficam copiados em `vendor/`, sem CDN.

## Usuários

Principal: o autor (estudante de Python/programação) e quem visita o repositório ou o portfólio para ver o projeto. Situação: jogo casual no navegador do computador ou do celular, alguns minutos por sessão. Tarefa: jogar 10 rodadas, entender por que cada rodada pontuou o que pontuou e ver a pontuação final.

## Propósito do produto

Uma versão para navegador do "Jogo de Matrizes e Pontuação", projeto de estudo escrito originalmente em Python para praticar lógica e estruturas de dados (dicionários, listas, matrizes). A versão web torna o mesmo jogo visual, com tema de cassino, mantendo as regras idênticas às do original em Python. Sucesso: o jogo é divertido de assistir, toda pontuação se explica na tela e as regras batem com `funcoes.py`.

## Posicionamento

Não é um produto de apostas nem envolve dinheiro real. Não há saldo, aposta nem compra. É um jogo de pontuação: uma grade 5x6 é sorteada, a frequência dos símbolos é contada e os pontos seguem uma tabela fixa. O mecanismo que o distingue é a lógica de pontuação, que conta ocorrências na grade inteira, e não linhas de pagamento.

## Contexto de uso

Jogado por uma pessoa, no navegador. As rodadas avançam pelo botão, por Enter ou por espaço. A versão em Python (`main.py`, `funcoes.py`) permanece no repositório como implementação de referência das regras.

## Capacidades e restrições

- Grade: 5 linhas x 6 colunas, com cada célula sorteada uniformemente entre 10 símbolos: as letras A a I e `#`.
- Pontuação por letra: exige pelo menos 5 ocorrências. 5 -> quantidade x mult5, 6 -> quantidade x mult6, 7 ou mais -> quantidade x mult7.
- Tabela de multiplicadores (5 / 6 / 7+): I 0,25/0,75/2; H 0,4/0,9/4; G 0,5/1/5; F 0,8/1,2/8; E 1/1,5/10; D 1,5/2/12; C 2/5/15; B 2,5/10/25; A 10/25/50.
- `#` não tem valor próprio. Se aparecer n > 0 vezes, o total da rodada é multiplicado por (2 x n). Caso contrário, x1.
- 10 rodadas por jogo; pontuação final = soma das pontuações das rodadas.
- As letras aparecem como símbolos de cassino (SVG autoral, sem emoji); a letra original não aparece na interface, só na correspondência do README.
- Obrigatório: destacar a cada rodada os símbolos que pontuaram e o multiplicador `#`, histórico de rodadas, tela final e "Jogar de novo".
- Recordes guardados só no navegador do jogador (`localStorage`): maior total de um jogo completo e maior pontuação de uma rodada. Empate e zero não são recorde. No primeiro jogo (ainda sem maior total salvo) nada é comemorado: os dois recordes aparecem só no fim das 10 rodadas, como indicação. Num jogo abandonado, só as rodadas contam. Sem `localStorage`, o jogo funciona e os recordes duram até fechar a página.
- Rodadas de 1.050 pontos ou mais (cerca de 5%) têm comemoração própria. Rodada zerada nunca é comemorada nem apresentada como "quase".
- Sem som nesta versão.
- Todos os textos em português do Brasil.

## Compromissos de marca

Nome do projeto: "Jogo de Matrizes e Pontuação" (autor: Matheus Gonçalves). Tema de cassino, visual moderno (pedido do usuário).

## Material disponível

Nenhuma imagem, logotipo ou fonte foi fornecida. Todos os recursos visuais são autorais. Não existem depoimentos, estatísticas nem alegações, e nada disso pode ser inventado.

## Princípios do produto

1. Regras idênticas às do original em Python; a versão web é um port fiel.
2. Toda pontuação se explica na tela: quais símbolos contaram, quantos e com qual multiplicador.
3. Espetáculo de cassino sem mecânica de aposta: sem dinheiro, sem apostas.
4. Funciona offline a partir de uma única pasta.

## Acessibilidade e inclusão

Jogável pelo teclado (Enter/espaço), foco visível, movimento reduzido respeitado, símbolos distinguíveis pela forma e não só pela cor.
