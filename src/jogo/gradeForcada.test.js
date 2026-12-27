import { describe, expect, it, vi } from 'vitest';
import { lerGradeForcada } from './gradeForcada.js';

const COMUM = 'CCCCCCEEEEE**AABBDFFGGHHIIDDAB';

describe('?grade=', () => {
  it('monta a grade de 5x6, com * ou %23 no lugar do curinga', () => {
    const esperada = ['CCCCCC', 'EEEEE#', '#AABBD', 'FFGGHH', 'IIDDAB'].map((l) => [...l]);
    expect(lerGradeForcada(`?grade=${COMUM}`)()).toEqual(esperada);
    expect(lerGradeForcada(`?grade=${COMUM.toLowerCase().replaceAll('*', '%23')}`)()).toEqual(esperada);
  });

  it('com várias grades, usa uma por rodada e recomeça', () => {
    const sortear = lerGradeForcada(`?grade=${'A'.repeat(30)},${'B'.repeat(30)}`);
    expect([sortear(), sortear(), sortear()].map((g) => g[0][0])).toEqual(['A', 'B', 'A']);
  });

  it('sem o parâmetro, ou com valor inválido, não interfere no sorteio', () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(lerGradeForcada('')).toBeNull();
    expect(aviso).not.toHaveBeenCalled();
    expect(lerGradeForcada('?grade=ABC')).toBeNull();
    expect(lerGradeForcada(`?grade=${'Z'.repeat(30)}`)).toBeNull();
    expect(aviso).toHaveBeenCalledTimes(2);
  });
});
