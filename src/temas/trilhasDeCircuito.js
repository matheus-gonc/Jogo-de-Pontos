// Símbolos do Tech: contorno em trilha de circuito, com cantos chanfrados e nós de solda
// nas pontas. Cada um se reconhece só pela forma; a cor é a dele em todo o jogo.
// corpo: silhueta, preenchida de leve. tracos: caminhos do contorno. nos: [x, y] dos nós.
const DESENHOS = {
  A: {
    corpo: 'M20 11H44L57 26L32 55L7 26Z',
    tracos: 'M26 11H20L7 26L32 55L57 26L44 11H38M7 26H22L32 39L42 26H57',
    nos: [[26, 11], [38, 11]],
  },
  B: {
    corpo: 'M9 20L21 32L32 14L43 32L55 20V45H9Z',
    tracos: 'M9 20V45H55V20L43 32L32 14L21 32ZM16 54H48',
    nos: [[9, 18], [32, 12], [55, 18]],
  },
  C: {
    corpo: 'M32 9L38.5 25L55.5 26.2L42.5 37L46.6 54L32 44.8L17.4 54L21.5 37L8.5 26.2L25.5 25Z',
    tracos: 'M32 9L38.5 25L55.5 26.2L42.5 37L46.6 54L32 44.8L17.4 54L21.5 37L8.5 26.2L25.5 25ZM32 44.8V34',
    nos: [[32, 33]],
  },
  D: {
    corpo: 'M19 55L11 38V24L22 10H42L53 24V38L45 55H36L42 37V28L37 21H27L22 28V37L28 55Z',
    tracos: 'M19 55L11 38V24L22 10H42L53 24V38L45 55H36L42 37V28L37 21H27L22 28V37L28 55Z',
    nos: [[23.5, 55], [40.5, 55]],
  },
  E: {
    corpo: 'M10 45L17 37V25L25 15H39L47 25V37L54 45Z',
    tracos: 'M10 45L17 37V25L25 15H39L47 25V37L54 45ZM32 15V8M32 45V53',
    nos: [[32, 55]],
  },
  F: {
    corpo: 'M10 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M35 46a10 10 0 1 0 20 0a10 10 0 1 0 -20 0',
    tracos: 'M10 45a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M35 46a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M20 35V27L36 11L45 22V36M36 11H49L56 18H43Z',
    nos: [[36, 11]],
  },
  G: {
    corpo: 'M32 8L53 29V38L46 45H38L32 38L26 45H18L11 38V29Z',
    tracos: 'M32 8L53 29V38L46 45H38L32 38L26 45H18L11 38V29ZM32 38V55M23 55H41',
    nos: [[23, 55], [41, 55]],
  },
  H: {
    corpo: 'M32 55L8 30V19L17 10H25L32 19L39 10H47L56 19V30Z',
    tracos: 'M32 55L8 30V19L17 10H25L32 19L39 10H47L56 19V30ZM32 19V31',
    nos: [[32, 33]],
  },
  I: {
    corpo: 'M23 17a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9 36a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M37 36a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
    tracos: 'M23 17a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9 36a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M37 36a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M32 26V55M27 36H37M23 55H41',
    nos: [[23, 55], [41, 55]],
  },
  // O curinga é o processador: multiplica tudo.
  '#': {
    corpo: 'M20 14H44L50 20V44L44 50H20L14 44V20Z',
    tracos: 'M20 14H44L50 20V44L44 50H20L14 44V20ZM25 25L39 39M39 25L25 39M24 14V6M40 14V6M24 50V58M40 50V58M14 24H6M14 40H6M50 24H58M50 40H58',
    nos: [],
  },
};

// Miolo claro do tubo: a cor puxada para o branco.
function clarear(cor) {
  const canal = (i) => Math.round(255 - (255 - parseInt(cor.slice(i, i + 2), 16)) * 0.25).toString(16).padStart(2, '0');
  return `#${canal(1)}${canal(3)}${canal(5)}`;
}

// O caminho de cada símbolo, para o traço vivo das peças 3D.
export const CAMINHOS = Object.fromEntries(Object.entries(DESENHOS).map(([simbolo, { tracos }]) => [simbolo, tracos]));

// O que fica parado sob o traço vivo: silhueta, trilha apagada e nós de solda.
export function trilhasApagadas(cores) {
  return Object.fromEntries(Object.entries(DESENHOS).map(([simbolo, { corpo, tracos, nos }]) => [simbolo, `
    <g fill="${cores[simbolo]}">
      <path d="${corpo}" fill-opacity="0.1"/>
      <path d="${tracos}" fill="none" stroke="${cores[simbolo]}" stroke-opacity="0.22" stroke-width="2.6" stroke-linejoin="round"/>
      ${nos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}
    </g>`]));
}

// cores: { A: '#rrggbb', …, '#': … }
export function trilhasDeCircuito(cores) {
  return Object.fromEntries(Object.entries(DESENHOS).map(([simbolo, { corpo, tracos, nos }]) => {
    const cor = cores[simbolo];
    const claro = clarear(cor);
    const circulos = (raio) => nos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${raio}"/>`).join('');
    return [simbolo, `
      <path d="${corpo}" fill="${cor}" fill-opacity="0.16"/>
      <path d="${tracos}" fill="none" stroke="${cor}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="${cor}">${circulos(4.6)}</g>
      <path d="${tracos}" fill="none" stroke="${claro}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="${claro}">${circulos(2)}</g>`];
  }));
}
