import { LISTA_DE_SIMBOLOS } from './regras.js';

// Os nomes não mudam com o tema; os desenhos são de cada tema.
export const NOMES = {
  A: 'Diamante',
  B: 'Coroa',
  C: 'Estrela',
  D: 'Ferradura',
  E: 'Sino',
  F: 'Cereja',
  G: 'Espadas',
  H: 'Copas',
  I: 'Paus',
  '#': 'Curinga',
};

export function svgDoSimbolo(tema, simbolo, classe = 'motivo') {
  return `<svg class="${classe}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${tema.simbolos[simbolo]}</svg>`;
}

export function simboloAleatorio() {
  return LISTA_DE_SIMBOLOS[Math.floor(Math.random() * LISTA_DE_SIMBOLOS.length)];
}
