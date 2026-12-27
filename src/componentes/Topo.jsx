import BotaoTema from './BotaoTema.jsx';

export default function Topo() {
  return (
    <header className="topo">
      <h1 className="marca">Jogo de Matrizes</h1>
      <div className="topo-acoes">
        <BotaoTema />
        <p className="contador" id="contador">
          <span className="contador-rotulo">Rodada </span><strong id="rodada-atual">0</strong> de 10
        </p>
      </div>
    </header>
  );
}
