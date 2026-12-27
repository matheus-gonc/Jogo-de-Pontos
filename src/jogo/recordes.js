// Recordes guardados neste navegador: maior total de um jogo e maior rodada.
// Sem localStorage (ou com valor estragado), o jogo segue só com a memória da página.

const CHAVE_RECORDES = 'jogo-de-matrizes:recordes';

let recordesNaMemoria = { total: null, rodada: null };
let armazenamentoFalhou = false;

// Os pontos têm no máximo duas casas; arredondar evita que um empate vire
// "recorde" por erro de ponto flutuante.
export function emCentavos(valor) {
  return Math.round(valor * 100) / 100;
}

function recordeValido(valor) {
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0 ? valor : null;
}

export function lerRecordes() {
  if (armazenamentoFalhou) return { ...recordesNaMemoria };
  let texto;
  try {
    texto = localStorage.getItem(CHAVE_RECORDES);
  } catch {
    armazenamentoFalhou = true;
    return { ...recordesNaMemoria };
  }
  try {
    const salvo = JSON.parse(texto);
    return { total: recordeValido(salvo?.total), rodada: recordeValido(salvo?.rodada) };
  } catch {
    return { total: null, rodada: null };
  }
}

// Até completar um jogo com pontos, os recordes são guardados em silêncio.
export function ehPrimeiroJogo() {
  return lerRecordes().total === null;
}

// Guarda o valor se ele for o maior. Devolve true só quando superou um recorde
// que já existia: o primeiro valor é salvo sem comemoração.
export function registrarRecorde(tipo, pontos) {
  const valor = emCentavos(pontos);
  const recordes = lerRecordes();
  const anterior = recordes[tipo];
  if (valor <= (anterior ?? 0)) return false;

  recordes[tipo] = valor;
  recordesNaMemoria = recordes;
  try {
    localStorage.setItem(CHAVE_RECORDES, JSON.stringify(recordes));
  } catch {
    armazenamentoFalhou = true;
  }
  return anterior !== null;
}
