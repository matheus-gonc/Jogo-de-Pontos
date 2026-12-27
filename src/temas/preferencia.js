// Tema escolhido, guardado neste navegador. Sem localStorage, vale só até recarregar.
// O index.html lê a mesma chave antes da primeira pintura, para não piscar o tema errado.
import { TEMAS, TEMA_PADRAO } from './index.js';

export const CHAVE_TEMA = 'jogo-de-matrizes:tema';

export function lerTemaSalvo() {
  try {
    const salvo = localStorage.getItem(CHAVE_TEMA);
    return Object.hasOwn(TEMAS, salvo ?? '') ? salvo : TEMA_PADRAO;
  } catch {
    return TEMA_PADRAO;
  }
}

export function salvarTema(id) {
  try {
    localStorage.setItem(CHAVE_TEMA, id);
  } catch {
    // O tema continua valendo nesta página.
  }
}
