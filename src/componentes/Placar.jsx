export default function Placar() {
  return (
    <div className="painel-placar" id="painel-placar">
      <div className="placar">
        <div className="placar-numero">
          <p className="placar-rotulo">
            <span id="placar-rotulo">Pontos da rodada</span>
            <span className="placar-mult" id="placar-mult" aria-hidden="true" />
          </p>
          <p className="placar-valor" id="placar-valor" aria-describedby="placar-rotulo">0,00</p>
        </div>
        <p className="placar-total">
          Total <span className="placar-total-jogo">do jogo</span> <strong id="total-placar">0,00</strong>
        </p>
        <div className="abre-paineis">
          <button type="button" data-abre="livro" aria-expanded="false" aria-controls="livro">Tabela</button>
          <button type="button" data-abre="historico" aria-expanded="false" aria-controls="historico">Rodadas</button>
        </div>
        <button className="botao-girar" id="botao-girar" type="button">
          <span className="botao-rotulos" id="botao-rotulos">
            <span data-rotulo="girar" className="ativo">Girar</span>
            <span data-rotulo="parar" aria-hidden="true">Parar</span>
            <span data-rotulo="pular" aria-hidden="true">Pular</span>
            <span data-rotulo="novo" aria-hidden="true">Jogar de novo</span>
          </span>
        </button>
      </div>
      <p className="explicacao" id="explicacao" aria-live="polite">
        Aperte Girar, Enter ou espaço para sortear a primeira grade.
      </p>
    </div>
  );
}
