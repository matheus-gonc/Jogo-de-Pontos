// Só em desenvolvimento: ?grade= troca o sorteio por grades escolhidas.
// São 30 símbolos por grade, linha por linha, com * no lugar de # (na URL, # é %23).
// Várias grades, separadas por vírgula, valem uma por rodada e depois recomeçam.
import { COLUNAS, LINHAS, LISTA_DE_SIMBOLOS } from './regras.js';

export function lerGradeForcada(busca) {
  const valor = new URLSearchParams(busca).get('grade');
  if (!valor) return null;
  const grades = valor.toUpperCase().replaceAll('*', '#').split(',');
  const valida = (g) => g.length === LINHAS * COLUNAS && [...g].every((s) => LISTA_DE_SIMBOLOS.includes(s));
  if (!grades.every(valida)) {
    console.warn(`?grade= ignorado: cada grade precisa de ${LINHAS * COLUNAS} símbolos, de A a I ou *.`);
    return null;
  }
  let proxima = 0;
  return () => {
    const grade = grades[proxima % grades.length];
    proxima += 1;
    return Array.from({ length: LINHAS }, (_, i) => [...grade.slice(i * COLUNAS, (i + 1) * COLUNAS)]);
  };
}
