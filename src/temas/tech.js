// Tema Tech PROVISÓRIO: só cores, para provar a troca. Usa os desenhos do Cassino.
// O visual (símbolos, peças e Fundo) sai da etapa 4 de planejamento-tech.md.
import { faceTufada } from './faceTufada.js';
import { motivosDoTapete } from './motivosDoTapete.js';

const CORES = {
  petroleoClaro: '#5FA8B8',
  ouro: '#3FD8E8',
  coral: '#FF7A66',
  marinho: '#0F1622',
  creme: '#DCE8EE',
};

export default {
  id: 'tech',
  nome: 'Tech',
  simbolos: motivosDoTapete(CORES),
  coresDosSimbolos: null,
  pecas3d: {
    aros: { repouso: '#1B3A4A', pontuou: '#FFB03A', curinga: '#FF7A66', isolada: '#DCE8EE' },
    desenharFace: faceTufada({ centro: '#172838', borda: '#101A28', losango: '#2A6472', fioClaro: 'rgba(220, 232, 238, 0.05)' }),
  },
  Fundo: null,
};
