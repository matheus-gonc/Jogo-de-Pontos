import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LISTA_DE_SIMBOLOS } from '../jogo/regras.js';
import { TEMAS, carregarTema } from './index.js';
import { CHAVE_TEMA } from './preferencia.js';

const ids = Object.keys(TEMAS);
const COR = /^#[0-9A-F]{6}$/i;

describe.each(ids)('tema %s', (id) => {
  it('cumpre o contrato', async () => {
    const tema = await carregarTema(id);
    expect(tema).toMatchObject({ id, nome: TEMAS[id].nome });
    expect(Object.keys(tema.simbolos).sort()).toEqual([...LISTA_DE_SIMBOLOS].sort());
    // O SVG vira imagem nas peças 3D, onde variável de CSS não existe.
    for (const svg of Object.values(tema.simbolos)) expect(svg).not.toMatch(/var\(|undefined|currentColor/);
    expect(Object.keys(tema.pecas3d.aros).sort()).toEqual(['curinga', 'isolada', 'pontuou', 'repouso']);
    for (const cor of Object.values(tema.pecas3d.aros)) expect(cor).toMatch(COR);
    expect(tema.pecas3d.desenharFace).toBeTypeOf('function');
    expect(tema).toHaveProperty('Fundo');
    // null, ou uma cor para cada um dos dez.
    if (tema.coresDosSimbolos !== null) {
      expect(Object.keys(tema.coresDosSimbolos).sort()).toEqual([...LISTA_DE_SIMBOLOS].sort());
      for (const cor of Object.values(tema.coresDosSimbolos)) expect(cor).toMatch(COR);
    }
  });

  it('o index.html marca o tema antes da primeira pintura, com a mesma cor', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain(`'${CHAVE_TEMA}'`);
    expect(TEMAS[id].corDaJanela).toMatch(COR);
    expect(html).toContain(`${id}: '${TEMAS[id].corDaJanela}'`);
  });
});

describe.each(ids)('cores do tema %s', (id) => {
  const css = readFileSync(`src/temas/${id}.css`, 'utf8');
  const variavel = (nome) => css.match(new RegExp(`--${nome}: *(#[0-9A-F]{6})`, 'i'))[1].toUpperCase();

  it('as peças 3D repetem as cores de pontuação e curinga do CSS', async () => {
    const { pecas3d, coresDosSimbolos } = await carregarTema(id);
    expect(pecas3d.aros.pontuou.toUpperCase()).toBe(variavel('pontos'));
    expect(pecas3d.aros.curinga.toUpperCase()).toBe(variavel('multiplicador'));
    if (coresDosSimbolos) expect(coresDosSimbolos['#'].toUpperCase()).toBe(variavel('multiplicador'));
  });

  it('com eletricidade, cada símbolo tem caminho, trilha e a cor do próprio desenho', async () => {
    const { simbolos, coresDosSimbolos, pecas3d: { eletricidade } } = await carregarTema(id);
    if (!eletricidade) return;
    for (const s of LISTA_DE_SIMBOLOS) {
      expect(eletricidade.caminhos[s]).toMatch(/^M/);
      expect(eletricidade.trilhas[s]).toContain(coresDosSimbolos[s]);
      expect(simbolos[s]).toContain(coresDosSimbolos[s]);
    }
  });
});

// Distância entre duas cores em OKLab.
function distancia(a, b) {
  const lab = (hex) => {
    const [r, g, b2] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b2);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b2);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b2);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const [x, y] = [lab(a), lab(b)];
  return Math.hypot(...x.map((v, i) => v - y[i]));
}

it('no Tech, as dez cores se separam entre si e do âmbar da pontuação', async () => {
  const { coresDosSimbolos, pecas3d } = await carregarTema('tech');
  const cores = [...Object.values(coresDosSimbolos), pecas3d.aros.pontuou];
  for (let i = 0; i < cores.length; i++) {
    for (let j = 0; j < i; j++) expect(distancia(cores[i], cores[j]), `${cores[i]} e ${cores[j]}`).toBeGreaterThan(0.1);
  }
});
