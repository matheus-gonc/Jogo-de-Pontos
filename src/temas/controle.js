// Liga o botão de tema, a página e o motor. Fica fora do estado do jogo.
// Quem decide a hora da troca é o motor: ele chama ativar() com a rodada parada.
import { LISTA_DE_SIMBOLOS } from '../jogo/regras.js';
import { TEMAS, carregarTema } from './index.js';
import { salvarTema } from './preferencia.js';

function marcarNaPagina(tema) {
  const raiz = document.documentElement;
  raiz.dataset.tema = tema.id;
  // estilo.css lê estas variáveis por data-simbolo. null remove, e valem as cores do tema.
  for (const s of LISTA_DE_SIMBOLOS) {
    raiz.style.setProperty(`--simbolo-${s === '#' ? 'curinga' : s}`, tema.coresDosSimbolos?.[s] ?? null);
  }
  document.querySelector('meta[name="theme-color"]').content = TEMAS[tema.id].corDaJanela;
}

export function criarControleDeTema(inicial, { carregar = carregarTema, salvar = salvarTema, marcarPagina = marcarNaPagina } = {}) {
  // tema: o que está na tela. escolhido: o id que a pessoa pediu, talvez ainda à espera.
  let estado = { tema: inicial, escolhido: inicial.id, falhou: false };
  let motor = null;
  const ouvintes = new Set();

  function mudar(novo) {
    estado = { ...estado, ...novo };
    ouvintes.forEach((avisar) => avisar());
  }

  function ativar(tema) {
    marcarPagina(tema);
    mudar({ tema });
  }

  async function escolher(id) {
    if (id === estado.escolhido) return;
    mudar({ escolhido: id, falhou: false });
    salvar(id);
    try {
      const tema = await carregar(id);
      if (estado.escolhido !== id) return; // mudou de ideia durante o download
      if (motor) await motor.trocarTema(tema);
      else ativar(tema);
    } catch (erro) {
      console.warn(`Não foi possível carregar o tema ${id}.`, erro);
      if (estado.escolhido !== id) return;
      mudar({ escolhido: estado.tema.id, falhou: true });
      salvar(estado.tema.id);
    }
  }

  return {
    ler: () => estado,
    assinar(ouvinte) {
      ouvintes.add(ouvinte);
      return () => ouvintes.delete(ouvinte);
    },
    ligarMotor(novo) { motor = novo; },
    marcarPagina: () => marcarPagina(estado.tema),
    ativar,
    escolher,
  };
}
