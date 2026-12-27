import { useContext } from 'react';
import { TEMAS } from '../temas/index.js';
import { ControleDeTema, useTema } from '../temas/useTema.js';

const IDS = Object.keys(TEMAS);

// Mostra o tema escolhido na hora do clique, mesmo que ele só entre no fim da rodada.
export default function BotaoTema() {
  const controle = useContext(ControleDeTema);
  const { tema, escolhido, falhou } = useTema();
  const proximo = IDS[(IDS.indexOf(escolhido) + 1) % IDS.length];
  const esperando = tema.id !== escolhido;

  let aviso = '';
  if (falhou) aviso = 'Não foi possível carregar o tema. Tente de novo.';
  else if (esperando) aviso = `O tema ${TEMAS[escolhido].nome} entra assim que carregar e a rodada parar.`;

  return (
    <>
      <button type="button" className={`botao-tema${esperando ? ' esperando' : ''}`} title={aviso || undefined} onClick={() => controle.escolher(proximo)}>
        <span className="botao-tema-rotulo">Tema:</span>
        <span className="botao-tema-nomes">
          {IDS.map((id) => (
            <span key={id} className={id === escolhido ? 'ativo' : undefined}>{TEMAS[id].nome}</span>
          ))}
        </span>
        <svg className="botao-tema-icone" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 5.5h11M10 2.5l3 3-3 3M14 10.5H3M6 7.5l-3 3 3 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="visualmente-oculto">Trocar para {TEMAS[proximo].nome}</span>
      </button>
      <span className="visualmente-oculto" role="status">{aviso}</span>
    </>
  );
}
