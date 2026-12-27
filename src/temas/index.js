// Temas do jogo. Cada um tem dois arquivos:
// - <tema>.css: cores, fontes e fundo da página, em variáveis. É leve e vem com a página.
// - <tema>.js: o que o motor e o 3D usam. Só o Cassino vem com a página; os outros são
//   baixados quando escolhidos.
//
// Contrato de <tema>.js (export default):
//   id, nome     iguais aos da lista abaixo
//   simbolos     { A: '<path…/>', …, '#': … }: SVG em 64x64, com cores concretas
//   pecas3d      aros: cor da borda da peça em cada estado { repouso, pontuou, curinga, isolada }
//                desenharFace(c, lado, motivo, cor): pinta a face num canvas. motivo é uma
//                promessa da imagem do símbolo, ou null na peça vazia; cor é a do símbolo
//   coresDosSimbolos  null, ou { A: '#rrggbb', …, '#': … }: cor própria de cada símbolo quando
//                pontua, no aro da peça 3D, na célula, na tabela, no voo e no neon da peça.
//                Com null, todos usam --pontos (e o curinga, --multiplicador)
//   Fundo        componente React atrás do jogo, ou null. Pode ser um lazy()
import cassino from './cassino.js';

export const TEMA_PADRAO = 'cassino';

// corDaJanela (theme-color) se repete no index.html; um teste confere as duas.
export const TEMAS = {
  cassino: { nome: 'Cassino', corDaJanela: '#492032', carregar: async () => cassino },
  tech: { nome: 'Tech', corDaJanela: '#0A0E16', carregar: async () => (await import('./tech.js')).default },
};

export function carregarTema(id) {
  return TEMAS[id].carregar();
}
