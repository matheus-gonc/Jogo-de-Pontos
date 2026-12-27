import { beforeEach, describe, expect, it, vi } from 'vitest';

const CHAVE = 'jogo-de-matrizes:recordes';
let guardado;
let recordes;

// O módulo guarda estado próprio: cada teste começa com um novo.
beforeEach(async () => {
  guardado = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (chave) => guardado.get(chave) ?? null,
    setItem: (chave, valor) => guardado.set(chave, valor),
  });
  vi.resetModules();
  recordes = await import('./recordes.js');
});

describe('recordes', () => {
  it('lê os recordes que o jogo atual já salvou', () => {
    guardado.set(CHAVE, '{"total":1260,"rodada":420}');
    expect(recordes.lerRecordes()).toEqual({ total: 1260, rodada: 420 });
    expect(recordes.ehPrimeiroJogo()).toBe(false);
  });

  it('salva o primeiro valor em silêncio e só comemora quando supera', () => {
    expect(recordes.registrarRecorde('rodada', 0)).toBe(false);
    expect(recordes.registrarRecorde('rodada', 140)).toBe(false);
    expect(recordes.registrarRecorde('rodada', 140)).toBe(false);
    expect(recordes.registrarRecorde('rodada', 140.5)).toBe(true);
    expect(JSON.parse(guardado.get(CHAVE))).toEqual({ total: null, rodada: 140.5 });
  });

  it('ignora valor estragado', () => {
    guardado.set(CHAVE, '{"total":"muito","rodada":-3}');
    expect(recordes.lerRecordes()).toEqual({ total: null, rodada: null });
    guardado.set(CHAVE, 'x');
    expect(recordes.lerRecordes()).toEqual({ total: null, rodada: null });
  });

  it('sem localStorage, vale a memória da página', () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } });
    recordes.registrarRecorde('total', 10);
    expect(recordes.registrarRecorde('total', 20)).toBe(true);
    expect(recordes.lerRecordes().total).toBe(20);
  });
});
