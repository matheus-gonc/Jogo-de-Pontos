// Motivos do tapete: um desenho SVG próprio para cada símbolo do jogo.
// Cores restritas aos seis fios da paleta (ver css/estilo.css).

const FIO = {
  vinho: '#5B1A2A',
  petroleo: '#0E5A5C',
  petroleoClaro: '#5B867B', // petróleo + 35% de creme: legível sobre o marinho
  ouro: '#D9A82E',
  coral: '#E0674A',
  marinho: '#1C2340',
  creme: '#E9D9B5',
};

const SIMBOLOS = {
  A: {
    nome: 'Diamante',
    svg: `
      <path d="M18 14h28l10 14-24 26L8 28z" fill="${FIO.ouro}"/>
      <path d="M18 14l8 14h12l8-14M8 28h48M26 28l6 26 6-26" fill="none" stroke="${FIO.marinho}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M26 28h12l-6 26z" fill="${FIO.creme}"/>`,
  },
  B: {
    nome: 'Coroa',
    svg: `
      <path d="M10 44l4-24 10 12 8-18 8 18 10-12 4 24z" fill="${FIO.ouro}"/>
      <rect x="10" y="44" width="44" height="8" rx="2" fill="${FIO.coral}"/>
      <circle cx="14" cy="18" r="3.5" fill="${FIO.creme}"/>
      <circle cx="32" cy="12" r="3.5" fill="${FIO.creme}"/>
      <circle cx="50" cy="18" r="3.5" fill="${FIO.creme}"/>`,
  },
  C: {
    nome: 'Estrela',
    svg: `
      <path d="M32 11L37.6 26.3L53.9 26.9L41 36.9L45.5 52.6L32 43.5L18.5 52.6L23 36.9L10.1 26.9L26.4 26.3z" fill="${FIO.ouro}" stroke="${FIO.ouro}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="32" cy="35" r="5.5" fill="${FIO.coral}"/>`,
  },
  D: {
    nome: 'Ferradura',
    svg: `
      <path d="M18 52V30a14 14 0 0 1 28 0v22" fill="none" stroke="${FIO.petroleoClaro}" stroke-width="10"/>
      <path d="M18 52V30a14 14 0 0 1 28 0v22" fill="none" stroke="${FIO.creme}" stroke-width="2" stroke-dasharray="3 7"/>
      <rect x="11" y="50" width="14" height="5" rx="1.5" fill="${FIO.ouro}"/>
      <rect x="39" y="50" width="14" height="5" rx="1.5" fill="${FIO.ouro}"/>`,
  },
  E: {
    nome: 'Sino',
    svg: `
      <path d="M32 9c-2.5 0-4 1.6-4 3.6C19.5 14.8 15 22 15 32v9l-5 6h44l-5-6v-9c0-10-4.5-17.2-13-19.4C36 10.6 34.5 9 32 9z" fill="${FIO.ouro}"/>
      <path d="M21 33c0-7 3-12 8-14" fill="none" stroke="${FIO.creme}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="52" r="4.5" fill="${FIO.coral}"/>`,
  },
  F: {
    nome: 'Cereja',
    svg: `
      <path d="M22 38c2-12 8-20 18-25M42 39c-2-10-2-18-2-26" fill="none" stroke="${FIO.petroleoClaro}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M40 13c6-4 12-3 15 1-5 4-11 4-15-1z" fill="${FIO.petroleoClaro}"/>
      <circle cx="21" cy="45" r="10" fill="${FIO.coral}"/>
      <circle cx="43" cy="46" r="10" fill="${FIO.coral}"/>
      <circle cx="17" cy="41" r="2.5" fill="${FIO.creme}"/>
      <circle cx="39" cy="42" r="2.5" fill="${FIO.creme}"/>`,
  },
  G: {
    nome: 'Espadas',
    svg: `
      <path d="M32 9C26 19 12 25 12 36a10 10 0 0 0 17.5 6.6L26 55h12l-3.5-12.4A10 10 0 0 0 52 36C52 25 38 19 32 9z" fill="${FIO.creme}"/>`,
  },
  H: {
    nome: 'Copas',
    svg: `
      <path d="M32 54C14 41 9 31 9 23.5a11.5 11.5 0 0 1 23-2.2 11.5 11.5 0 0 1 23 2.2C55 31 50 41 32 54z" fill="${FIO.coral}"/>`,
  },
  I: {
    nome: 'Paus',
    svg: `
      <circle cx="32" cy="20" r="10" fill="${FIO.petroleoClaro}"/>
      <circle cx="20" cy="35" r="10" fill="${FIO.petroleoClaro}"/>
      <circle cx="44" cy="35" r="10" fill="${FIO.petroleoClaro}"/>
      <path d="M29.5 34L25 55h14l-4.5-21z" fill="${FIO.petroleoClaro}"/>
      <circle cx="32" cy="20" r="10" fill="none" stroke="${FIO.creme}" stroke-width="1.5" stroke-dasharray="2 4"/>`,
  },
  '#': {
    nome: 'Curinga',
    svg: `
      <path d="M32 5L37.4 11.7L45.5 8.6L46.8 17.2L55.4 18.5L52.3 26.6L59 32L52.3 37.4L55.4 45.5L46.8 46.8L45.5 55.4L37.4 52.3L32 59L26.6 52.3L18.5 55.4L17.2 46.8L8.6 45.5L11.7 37.4L5 32L11.7 26.6L8.6 18.5L17.2 17.2L18.5 8.6L26.6 11.7z" fill="${FIO.ouro}"/>
      <circle cx="32" cy="32" r="14" fill="${FIO.coral}"/>
      <path d="M26 26l12 12M38 26L26 38" stroke="${FIO.creme}" stroke-width="4" stroke-linecap="round"/>`,
  },
};

function svgDoSimbolo(simbolo, classe = 'motivo') {
  return `<svg class="${classe}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${SIMBOLOS[simbolo].svg}</svg>`;
}
