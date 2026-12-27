// Temas do jogo. Cada um tem dois arquivos:
// - <tema>.css: cores, fontes e fundo da página, em variáveis, e ajustes de forma só dele.
//   É leve e vem com a página.
// - <tema>.js: o que o motor e o 3D usam. Só o Cassino vem com a página; os outros são
//   baixados quando escolhidos.
//
// Contrato de <tema>.js (export default):
//   id, nome     iguais aos da lista abaixo
//   simbolos     { A: '<path…/>', …, '#': … }: SVG em 64x64, com cores concretas
//   pecas3d      aros: cor da borda da peça em cada estado { repouso, pontuou, curinga, isolada }
//                desenharFace(c, lado, motivo, cor): pinta a face num canvas. motivo é uma
//                promessa da imagem do símbolo, ou null na peça vazia; cor é a do símbolo
//                metal (opcional): true dá brilho de metal ao corpo da peça
//                eletricidade (opcional): o traço dos símbolos se move o tempo todo, e o
//                tabuleiro 3D redesenha sem parar. Pede coresDosSimbolos; os campos estão em
//                src/jogo/eletricidade.js
//   coresDosSimbolos  null, ou { A: '#rrggbb', …, '#': … }: cor de cada símbolo, a mesma dos
//                desenhos, usada no número que voa e na eletricidade. Aro, tabela e neon de
//                quem pontua são sempre da cor da pontuação (--pontos)
//   Fundo        componente React atrás do jogo, ou null. Pode ser um lazy()
import cassino from './cassino.js';

export const TEMA_PADRAO = 'cassino';

// corDaJanela (theme-color) se repete no index.html; um teste confere as duas.
export const TEMAS = {
  cassino: { nome: 'Cassino', corDaJanela: '#492032', carregar: async () => cassino },
  tech: { nome: 'Tech', corDaJanela: '#090A1C', carregar: async () => (await import('./tech.js')).default },
};

export function carregarTema(id) {
  return TEMAS[id].carregar();
}
