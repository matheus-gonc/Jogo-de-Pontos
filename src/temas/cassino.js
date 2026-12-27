// Tema Cassino: o tapete do cassino. Cores restritas aos seis fios da paleta (ver
// cassino.css e DESIGN.md) e a misturas entre eles.
import { faceTufada } from './faceTufada.js';
import { motivosDoTapete } from './motivosDoTapete.js';

const FIO = {
  petroleoClaro: '#5B867B', // petróleo + 35% de creme: legível sobre o marinho
  ouro: '#D9A82E',
  coral: '#E0674A',
  marinho: '#1C2340',
  creme: '#E9D9B5',
};

export default {
  id: 'cassino',
  nome: 'Cassino',
  simbolos: motivosDoTapete(FIO),
  coresDosSimbolos: null,
  pecas3d: {
    aros: {
      repouso: '#14414F', // marinho + petróleo
      pontuou: FIO.ouro,
      curinga: FIO.coral,
      isolada: FIO.creme,
    },
    desenharFace: faceTufada({
      centro: '#17364A',
      borda: '#192D45',
      losango: '#5C5B40', // ouro apagado
      fioClaro: 'rgba(233, 217, 181, 0.07)',
    }),
  },
  Fundo: null,
};
