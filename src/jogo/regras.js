// Port fiel das regras de funcoes.py para JavaScript.
// Mesma tabela, mesma ordem de símbolos, mesmo cálculo.

export const LINHAS = 5;
export const COLUNAS = 6;
export const TOTAL_RODADAS = 10;

// Equivalente a obter_tabela_letras(): letra -> [mult. 5, mult. 6, mult. 7+]
export const TABELA_LETRAS = {
  I: [0.25, 0.75, 2],
  H: [0.4, 0.9, 4],
  G: [0.5, 1, 5],
  F: [0.8, 1.2, 8],
  E: [1, 1.5, 10],
  D: [1.5, 2, 12],
  C: [2, 5, 15],
  B: [2.5, 10, 25],
  A: [10, 25, 50],
};

// '#' vale 2 por ocorrência como multiplicador global da rodada.
export const VALOR_CURINGA = 2;

// Mesma ordem das chaves do dicionário em Python.
export const LISTA_DE_SIMBOLOS = [...Object.keys(TABELA_LETRAS), '#'];

// Equivalente a gerar_matriz(): todos os símbolos têm a mesma chance.
export function gerarMatriz(linhas = LINHAS, colunas = COLUNAS, simbolos = LISTA_DE_SIMBOLOS) {
  const matriz = [];
  for (let i = 0; i < linhas; i++) {
    const linha = [];
    for (let j = 0; j < colunas; j++) {
      linha.push(simbolos[Math.floor(Math.random() * simbolos.length)]);
    }
    matriz.push(linha);
  }
  return matriz;
}

// Equivalente a contar_ocorrencias(): devolve { simbolo: quantidade }.
export function contarOcorrencias(matriz) {
  const contagem = Object.fromEntries(LISTA_DE_SIMBOLOS.map((s) => [s, 0]));
  for (const linha of matriz) {
    for (const simbolo of linha) contagem[simbolo] += 1;
  }
  return contagem;
}

// Equivalente a calcular_pontuacao_rodada(), mas devolvendo também o detalhe
// de cada letra para a interface explicar a pontuação.
export function calcularPontuacaoRodada(contagem) {
  const porLetra = Object.keys(TABELA_LETRAS).map((letra) => {
    const ocorrencia = contagem[letra];
    const [mult5, mult6, mult7] = TABELA_LETRAS[letra];
    let faixa = null;
    let multiplicador = 0;
    if (ocorrencia >= 7) { faixa = 7; multiplicador = mult7; }
    else if (ocorrencia === 6) { faixa = 6; multiplicador = mult6; }
    else if (ocorrencia === 5) { faixa = 5; multiplicador = mult5; }
    return { letra, ocorrencia, faixa, multiplicador, pontos: ocorrencia * multiplicador };
  });

  const soma = porLetra.reduce((total, item) => total + item.pontos, 0);
  const curingas = contagem['#'];
  const multiplicadorGlobal = curingas > 0 ? VALOR_CURINGA * curingas : 1;

  return { porLetra, soma, curingas, multiplicadorGlobal, total: soma * multiplicadorGlobal };
}
