import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAVE_TEMA, lerTemaSalvo, salvarTema } from './preferencia.js';

let guardado;
beforeEach(() => {
  guardado = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (chave) => guardado.get(chave) ?? null,
    setItem: (chave, valor) => guardado.set(chave, valor),
  });
});

describe('tema salvo', () => {
  it('na primeira visita, é o Cassino', () => {
    expect(lerTemaSalvo()).toBe('cassino');
  });

  it('guarda a escolha em chave própria, sem tocar nos recordes', () => {
    guardado.set('jogo-de-matrizes:recordes', '{"total":10,"rodada":5}');
    salvarTema('tech');
    expect(lerTemaSalvo()).toBe('tech');
    expect(CHAVE_TEMA).toBe('jogo-de-matrizes:tema');
    expect(guardado.get('jogo-de-matrizes:recordes')).toBe('{"total":10,"rodada":5}');
  });

  it.each(['', 'neon', 'TECH', '__proto__', 'constructor', '{"id":"tech"}'])('valor inválido (%j) cai no Cassino', (valor) => {
    guardado.set(CHAVE_TEMA, valor);
    expect(lerTemaSalvo()).toBe('cassino');
  });

  it('sem localStorage, cai no Cassino e salvar não quebra', () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } });
    expect(lerTemaSalvo()).toBe('cassino');
    expect(() => salvarTema('tech')).not.toThrow();
  });
});
