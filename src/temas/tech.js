// Tema Tech: o tabuleiro é um chip encapsulado e os símbolos são trilhas acesas.
// Âmbar é só pontuação (aro de quem pontuou, valores e placar) e ciano é da interface:
// nenhum símbolo usa os dois. Mesmas cores de tech.css.
import { lazy } from 'react';
import { MARGEM_DO_CHIP, faceDeChip } from './faceDeChip.js';
import { CAMINHOS, trilhasApagadas, trilhasDeCircuito } from './trilhasDeCircuito.js';

const CORES_DOS_SIMBOLOS = {
  A: '#F4F8FF', // branco
  B: '#E667FF', // magenta
  C: '#C8F53C', // limão
  D: '#4C8DFF', // azul
  E: '#1FE3B4', // turquesa
  F: '#FF4D5A', // vermelho
  G: '#9DAECF', // aço
  H: '#FF85BE', // rosa
  I: '#48DB4C', // verde
  '#': '#A68CFF', // violeta, o mesmo de --multiplicador
};

export default {
  id: 'tech',
  nome: 'Tech',
  simbolos: trilhasDeCircuito(CORES_DOS_SIMBOLOS),
  coresDosSimbolos: CORES_DOS_SIMBOLOS,
  pecas3d: {
    aros: { repouso: '#2C3763', pontuou: '#FFB020', curinga: '#A68CFF', isolada: '#E6EBFA' },
    desenharFace: faceDeChip,
    metal: true,
    // Valores do ElectricLogo que o Matheus escolheu (ver src/jogo/eletricidade.js).
    eletricidade: {
      caminhos: CAMINHOS,
      trilhas: trilhasApagadas(CORES_DOS_SIMBOLOS),
      margem: MARGEM_DO_CHIP,
      fios: 3, ondulacao: 0.55, estalo: 1, arcos: 1.2, velocidade: 2, espessura: 1.8, tremor: 0.5, brilho: 1,
    },
  },
  Fundo: lazy(() => import('./FundoTech.jsx')),
};
