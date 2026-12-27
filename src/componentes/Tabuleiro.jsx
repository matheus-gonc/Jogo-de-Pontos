import { COLUNAS, LINHAS } from '../jogo/regras.js';
import Placar from './Placar.jsx';

// Tubo de vidro do neon: halo em camadas, cor e miolo claro.
const CAMADAS_DO_TUBO = ['halo halo-largo', 'halo', 'tubo', 'miolo'];

function FioDaMoldura({ className }) {
  return (
    <g className={className}>
      {CAMADAS_DO_TUBO.map((camada) => <rect key={camada} className={camada} pathLength="1" />)}
    </g>
  );
}

function Grade() {
  return (
    <div className="grade" id="grade" role="table" aria-label="Grade de 5 linhas e 6 colunas">
      {Array.from({ length: LINHAS }, (_, i) => (
        <div key={i} className="grade-linha" role="row">
          {Array.from({ length: COLUNAS }, (_, j) => (
            <div key={j} className="celula vazia" role="cell" aria-label="Vazia" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Tabuleiro() {
  return (
    <section className="tabuleiro" aria-labelledby="titulo-grade">
      <h2 id="titulo-grade" className="visualmente-oculto">Grade da rodada</h2>
      <div className="medalhao" id="medalhao">
        <Grade />
        <svg className="neon neon-moldura" aria-hidden="true">
          <FioDaMoldura className="fio-ouro" />
          <FioDaMoldura className="fio-coral" />
        </svg>
        <svg className="neon neon-pecas" id="neon-pecas" aria-hidden="true" />
      </div>
      <Placar />
      <div className="voos" id="voos" aria-hidden="true" />
    </section>
  );
}
