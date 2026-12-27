import { TOTAL_RODADAS } from '../jogo/regras.js';
import TopoDoPainel from './TopoDoPainel.jsx';

export default function Historico() {
  return (
    <section className="historico" id="historico" aria-labelledby="titulo-historico">
      <TopoDoPainel id="titulo-historico" className="historico-titulo" titulo="Rodadas" rotuloFechar="Fechar rodadas" />
      <p className="historico-total">Total <strong id="total-geral">0,00</strong></p>
      <dl className="recordes">
        <div><dt>Maior total</dt><dd id="recorde-total" /></div>
        <div><dt>Maior rodada</dt><dd id="recorde-rodada" /></div>
      </dl>
      <ol className="faixas" id="faixas">
        {Array.from({ length: TOTAL_RODADAS }, (_, i) => (
          <li key={i} className="faixa vazia">
            <span className="faixa-numero">{i + 1}</span><span className="faixa-pontos">&nbsp;</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
