# 🎰 Jogo de Pontos

Um jogo de sorteio em grade, parecido com um caça-níquel, com visual de carpete de cassino. São 10 rodadas para somar o máximo de pontos.

### ▶️ [Jogar agora: jogodepontos.vercel.app](https://jogodepontos.vercel.app/)

Funciona direto no navegador, no computador e no celular, sem instalar nada.

## 🎯 Objetivo do Projeto

O projeto nasceu em Python, no terminal, para reforçar a minha lógica de programação com a manipulação de diferentes estruturas de dados. Também serviu para praticar versionamento com Git, criando uma branch para cada funcionalidade.

Esta é a versão web: as mesmas regras do jogo original, reescritas em JavaScript, com peças em 3D, animações e recordes.

## 🕹️ Como Jogar

1. Aperte **Girar** (ou Enter / espaço). As peças rolam e as colunas param da esquerda para a direita. Para adiantar o resultado, aperte **Parar**.
2. Veja o que pontuou: esses símbolos sobem com a borda dourada, e os curingas ficam com a borda coral.
3. Confira a conta da rodada na tabela. Aponte ou toque numa linha para ver onde aquele símbolo caiu.
4. Depois de 10 rodadas aparece a pontuação final. O maior total e a maior rodada ficam salvos no navegador.

**No celular**, o jogo cabe inteiro na tela, em pé ou deitado. Os botões **Tabela** e **Rodadas** abrem os painéis sem cobrir o tabuleiro.

## 🧮 Como Funciona a Pontuação

Cada rodada sorteia uma grade de 5 linhas por 6 colunas, com 30 peças. Todos os símbolos têm a mesma chance de sair, e a posição na grade não importa: só conta **quantas vezes** cada um apareceu.

1. **Conte as peças iguais.** Um símbolo só pontua se aparecer 5 vezes ou mais.
2. **Multiplique pelo valor do símbolo.** Cada um tem três multiplicadores: para 5, para 6 e para 7 ou mais peças. Quanto mais peças e mais valioso o símbolo, maior o multiplicador.
3. **Some os símbolos que pontuaram.** Mais de um pode pontuar na mesma rodada.
4. **Aplique os curingas**, se houver.

```text
pontos do símbolo = quantidade × multiplicador
total da rodada   = soma dos símbolos × multiplicador dos curingas
```

Os multiplicadores de cada símbolo ficam sempre visíveis na tabela do próprio jogo.

### 🃏 O curinga (`#`)

O curinga **não vale pontos e não substitui outros símbolos**. Ele multiplica a soma da rodada inteira, e cada curinga na grade acrescenta 2 ao multiplicador:

| Curingas na grade | Nenhum | 1 | 2 | 3 | 4 |
|:---|:---:|:---:|:---:|:---:|:---:|
| **Multiplicador** | ×1 | ×2 | ×4 | ×6 | ×8 |

Não há limite: com mais curingas, a conta segue igual (2 × quantidade). Se nenhum símbolo pontuou, a rodada continua valendo zero.

### Exemplo de rodada

A grade saiu com 6 estrelas, 5 sinos e 2 curingas, e nenhum outro símbolo chegou a 5 peças:

| Etapa | Conta | Resultado |
|:---|:---|---:|
| Estrela | 6 × 5 | 30 |
| Sino | 5 × 1 | 5 |
| Soma | 30 + 5 | 35 |
| Curingas | 2 × 2 | ×4 |
| **Total da rodada** | **35 × 4** | **140** |

### Símbolos

Do mais ao menos valioso, com a letra que cada um tem na versão em Python:

| Símbolo | Letra | Símbolo | Letra |
|:---|:---:|:---|:---:|
| Diamante | A | Cereja | F |
| Coroa | B | Espadas | G |
| Estrela | C | Copas | H |
| Ferradura | D | Paus | I |
| Sino | E | Curinga | # |

## 🗂️ Estrutura do Projeto

```text
Jogo-de-Pontos/
├── index.html              # Estrutura da página
├── css/
│   └── estilo.css          # Cores, layout responsivo e animações
├── js/
│   ├── regras.js           # Sorteio, contagem e pontuação
│   ├── simbolos.js         # Desenhos SVG dos símbolos
│   ├── jogo.js             # Interface e sequência de cada rodada
│   ├── tabuleiro3d.js      # Peças em relevo com three.js
│   ├── efeitos.js          # Voos até o placar, onda e neon da rodada rara
│   ├── recordes.js         # Recordes salvos no navegador
│   └── paineis.js          # Painéis "Tabela" e "Rodadas" no celular
├── assets/
│   ├── carpete.svg         # Estampa do fundo
│   └── fonts/              # Shrikhand e Schibsted Grotesk (SIL OFL)
├── vendor/                 # Cópias locais de GSAP e three.js
├── main.py                 # Jogo original em Python, no terminal
├── funcoes.py              # Regras do jogo original
├── testes/
│   └── chanceString.py     # Simulação da chance de cada símbolo
├── PRODUCT.md              # Decisões de produto
├── DESIGN.md               # Sistema visual
├── plano.md                # Plano das animações e recompensas
└── LICENSE
```

## 🛠️ Tecnologias

- **HTML, CSS e JavaScript** puros, sem framework nem etapa de build.
- **[GSAP](https://gsap.com/)** para as animações.
- **[three.js](https://threejs.org/)** para as peças em 3D. Sem WebGL, o jogo usa uma grade em HTML.
- **[Vercel](https://vercel.com/)** para a hospedagem.

As bibliotecas estão no repositório, então o jogo também abre sem internet: baixe os arquivos e dê dois cliques em `index.html`.

O cálculo em JavaScript foi conferido contra o `funcoes.py` original em 20.000 grades sorteadas, com resultado idêntico em todas.

## 👤 Autor

Desenvolvido por **Matheus Gonçalves** como um projeto de estudo de lógica de programação.
