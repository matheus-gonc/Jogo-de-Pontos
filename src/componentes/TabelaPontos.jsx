import { formatoMult } from '../jogo/formato.js';
import { TABELA_LETRAS } from '../jogo/regras.js';
import { NOMES } from '../jogo/simbolos.js';
import Simbolo from './Simbolo.jsx';
import TopoDoPainel from './TopoDoPainel.jsx';

// Do maior para o menor valor, como numa tabela de pagamentos.
const LETRAS = Object.keys(TABELA_LETRAS).reverse();
const FAIXAS = [5, 6, 7];

function Linha({ letra }) {
  return (
    <tr tabIndex={0} data-simbolo={letra}>
      <th scope="row" className="col-simbolo">
        <span className="nome-simbolo">
          <Simbolo simbolo={letra} className="motivo motivo-pequeno" />
          <span className="nome-texto">{NOMES[letra]}</span>
        </span>
      </th>
      {FAIXAS.map((faixa, i) => (
        <td key={faixa} className="mult" data-faixa={faixa}><span>{formatoMult.format(TABELA_LETRAS[letra][i])}</span></td>
      ))}
      <td className="qtd">0</td>
      <td className="pontos">0</td>
    </tr>
  );
}

export default function TabelaPontos() {
  return (
    <section className="livro" id="livro" aria-labelledby="titulo-livro">
      <TopoDoPainel id="titulo-livro" className="livro-titulo" titulo="Tabela de pontos" rotuloFechar="Fechar tabela" />
      <div className="tabela-rolagem">
        <table className="tabela" id="tabela">
          <caption className="visualmente-oculto">Multiplicadores por quantidade de ocorrências e pontos desta rodada</caption>
          <colgroup><col className="col-simbolo" /></colgroup>
          <colgroup><col className="col-mult" span={3} /></colgroup>
          <colgroup><col className="col-qtd" /><col className="col-pontos" /></colgroup>
          <thead>
            <tr className="grupos">
              <td />
              <th scope="colgroup" colSpan={3}>Multiplicador com</th>
              <th scope="colgroup" colSpan={2}>Nesta rodada</th>
            </tr>
            <tr>
              <th scope="col">Símbolo</th>
              <th scope="col" className="mult">5</th>
              <th scope="col" className="mult">6</th>
              <th scope="col" className="mult">7+</th>
              <th scope="col" className="qtd">Qtd</th>
              <th scope="col" className="pontos">Pontos</th>
            </tr>
          </thead>
          <tbody id="tabela-corpo">
            {LETRAS.map((letra) => <Linha key={letra} letra={letra} />)}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={5}>Soma dos símbolos</th>
              <td className="pontos" id="soma">0,00</td>
            </tr>
            <tr className="linha-curinga" id="linha-curinga" tabIndex={0} data-simbolo="#">
              <th scope="row" colSpan={4}>
                <span className="nome-simbolo">
                  <span id="icone-curinga"><Simbolo simbolo="#" className="motivo motivo-pequeno" /></span>
                  <span>Curinga <small>multiplica por 2 × qtd</small></span>
                </span>
              </th>
              <td className="qtd" id="qtd-curinga">0</td>
              <td className="pontos" id="mult-curinga">×1</td>
            </tr>
            <tr className="linha-total">
              <th scope="row" colSpan={3}>Total da rodada</th>
              <td className="pontos" colSpan={3} id="total-rodada">0,00</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="regra">Um símbolo só pontua se aparecer 5 vezes ou mais. Os pontos são a quantidade vezes o multiplicador da coluna. Aponte ou toque numa linha para ver onde o símbolo caiu.</p>
    </section>
  );
}
