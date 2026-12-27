import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './estilos/estilo.css';
import './temas/cassino.css';
import './temas/tech.css';
import { criarControleDeTema } from './temas/controle.js';
import { TEMA_PADRAO, carregarTema } from './temas/index.js';
import { lerTemaSalvo } from './temas/preferencia.js';

// A página só é montada com o tema salvo em mãos, para não aparecer antes no Cassino.
async function carregarTemaInicial() {
  try {
    return await carregarTema(lerTemaSalvo());
  } catch (erro) {
    console.warn('Tema salvo indisponível, usando o padrão.', erro);
    return carregarTema(TEMA_PADRAO);
  }
}

const controle = criarControleDeTema(await carregarTemaInicial());
controle.marcarPagina();

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <App controle={controle} />
  </StrictMode>,
);
