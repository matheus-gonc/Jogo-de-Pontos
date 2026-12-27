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
