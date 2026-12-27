import { describe, expect, it } from 'vitest';
import referencia from './regras.casos.json';
import {
  COLUNAS, LINHAS, LISTA_DE_SIMBOLOS, TABELA_LETRAS, VALOR_CURINGA,
  calcularPontuacaoRodada, contarOcorrencias, gerarMatriz,
} from './regras.js';

// Python e JavaScript somam decimais com arredondamentos diferentes na última casa
// binária (420,8 e 420,79999999999995): os pontos são comparados em centavos.
const centavos = (valor) => Math.round(valor * 100);
const pontuar = (grade) => calcularPontuacaoRodada(contarOcorrencias(grade));

describe('regras iguais às de funcoes.py', () => {
  it('usa a mesma tabela, na mesma ordem', () => {
    // Em Python, o índice 0 de cada lista é o contador de ocorrências.
    const { '#': curinga, ...letras } = referencia.tabela;
    const esperada = Object.entries(letras).map(([letra, valores]) => [letra, valores.slice(1)]);
    expect(Object.entries(TABELA_LETRAS)).toEqual(esperada);
    expect(VALOR_CURINGA).toBe(curinga[1]);
    expect(LISTA_DE_SIMBOLOS).toEqual(Object.keys(referencia.tabela));
  });

  it('dá o mesmo total em todos os casos', () => {
    const diferentes = referencia.casos
      .map(({ grade, total }) => ({ grade, python: total, js: pontuar(grade).total }))
      .filter(({ python, js }) => centavos(python) !== centavos(js));
    expect(referencia.casos.length).toBeGreaterThan(500);
    expect(diferentes).toEqual([]);
  });
});

describe('detalhe da rodada', () => {
  it('explica letras, faixa e curinga', () => {
    // 6 C (30) e 5 E (5); os 2 curingas multiplicam a soma por 4.
    const r = pontuar(['CCCCCC', 'EEEEE#', '#AABBD', 'FFGGHH', 'IIDDAB']);
    expect(r.porLetra.find((x) => x.letra === 'C')).toEqual({ letra: 'C', ocorrencia: 6, faixa: 6, multiplicador: 5, pontos: 30 });
    expect(r.porLetra.find((x) => x.letra === 'E')).toEqual({ letra: 'E', ocorrencia: 5, faixa: 5, multiplicador: 1, pontos: 5 });
    expect(r).toMatchObject({ soma: 35, curingas: 2, multiplicadorGlobal: 4, total: 140 });
  });

  it('só curingas não pontuam', () => {
    expect(pontuar(Array(LINHAS).fill('#'.repeat(COLUNAS)))).toMatchObject({ soma: 0, curingas: 30, total: 0 });
  });
});

describe('sorteio', () => {
  it('monta a grade 5x6 só com símbolos do jogo', () => {
    const grade = gerarMatriz();
    expect(grade).toHaveLength(LINHAS);
    for (const linha of grade) {
      expect(linha).toHaveLength(COLUNAS);
      for (const simbolo of linha) expect(LISTA_DE_SIMBOLOS).toContain(simbolo);
    }
  });
});
