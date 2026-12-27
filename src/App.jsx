import { useLayoutEffect } from 'react';
import FundoDoTema from './componentes/FundoDoTema.jsx';
import Historico from './componentes/Historico.jsx';
import TabelaPontos from './componentes/TabelaPontos.jsx';
import Tabuleiro from './componentes/Tabuleiro.jsx';
import Topo from './componentes/Topo.jsx';
import { lerGradeForcada } from './jogo/gradeForcada.js';
import { iniciarMotor } from './jogo/motor.js';
import { gerarMatriz } from './jogo/regras.js';
import { ControleDeTema } from './temas/useTema.js';

// No build final, DEV é false e o gancho ?grade= sai do código.
const sortear = (import.meta.env.DEV && lerGradeForcada(window.location.search)) || gerarMatriz;

// O React monta a página; daí em diante, quem muda células, placar, tabela e
// histórico é o motor. Não passe para estes componentes nada que mude durante o jogo.
export default function App({ controle }) {
  useLayoutEffect(() => {
    const motor = iniciarMotor({ sortear, tema: controle.ler().tema, aoTrocarTema: controle.ativar });
    controle.ligarMotor(motor);
    return () => {
      controle.ligarMotor(null);
      motor.destruir();
    };
  }, [controle]);

  return (
    <ControleDeTema value={controle}>
      <FundoDoTema />
      <div className="salao">
        <Topo />
        <main className="mesa">
          <Tabuleiro />
          <TabelaPontos />
          <Historico />
        </main>
        <footer className="rodape">
          <p>Versão web do projeto em Python de Matheus Gonçalves. As regras são as mesmas de <code>funcoes.py</code>.</p>
        </footer>
      </div>
    </ControleDeTema>
  );
}
