// No celular, a tabela e as rodadas ficam em painéis que sobem sobre o placar.
// No computador, as mesmas seções estão sempre à vista e nada aqui se aplica.


// signal: encerra os ouvintes quando o motor é destruído.
export function criarPaineis(signal) {
  const telaDeCelular = window.matchMedia('(max-width: 900px), (max-width: 1000px) and (max-height: 500px)');
  const painelDoPlacar = document.getElementById('painel-placar');
  const botoesDePainel = [...document.querySelectorAll('[data-abre]')];

  let painelAberto = null; // { secao, botao }

  function abrirPainel(botao) {
    fecharPainel();
    const secao = document.getElementById(botao.dataset.abre);
    painelAberto = { secao, botao };
    botao.setAttribute('aria-expanded', 'true');
    secao.setAttribute('role', 'dialog');
    secao.classList.add('aberto');
    secao.scrollTop = 0;
    // O placar fica coberto: sai do caminho do Tab e do leitor de tela.
    painelDoPlacar.inert = true;
    secao.querySelector('.painel-fechar').focus({ preventScroll: true });
  }

  // Devolve o foco a quem abriu, ou ao elemento indicado.
  function fecharPainel(foco) {
    if (!painelAberto) return;
    const { secao, botao } = painelAberto;
    const focoEstavaDentro = secao.contains(document.activeElement) || document.activeElement === document.body;
    painelAberto = null;
    botao.setAttribute('aria-expanded', 'false');
    secao.removeAttribute('role');
    secao.classList.remove('aberto');
    painelDoPlacar.inert = false;
    if (focoEstavaDentro) (foco ?? botao).focus({ preventScroll: true });
  }

  botoesDePainel.forEach((botao) => botao.addEventListener('click', () => abrirPainel(botao), { signal }));
  document.querySelectorAll('.painel-fechar').forEach((botao) => botao.addEventListener('click', () => fecharPainel(), { signal }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharPainel(); }, { signal });
  telaDeCelular.addEventListener('change', (e) => { if (!e.matches) fecharPainel(); }, { signal });

  // Fecha se o toque foi fora do painel aberto.
  function fecharPainelSeFora(alvo) {
    if (painelAberto && !painelAberto.secao.contains(alvo)) fecharPainel();
  }

  return { fecharPainel, fecharPainelSeFora };
}
