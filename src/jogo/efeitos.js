// Efeitos sobre o tabuleiro: tranco das colunas, voos até o placar, onda e neon.
// Tudo entra na linha do tempo da rodada: pular para o fim dela também encerra os efeitos.

import { gsap } from 'gsap';

export function criarEfeitos() {
  const camadaVoos = document.getElementById('voos');
  const medalhaoNeon = document.getElementById('medalhao');
  const pecasNeon = document.getElementById('neon-pecas');

  // ---------- Tranco ----------

  // O tabuleiro desce poucos pixels quando uma coluna para. Com o giro acelerado
  // as paradas ficam coladas e virariam um tremor, então ele não se mexe.
  function darTranco(tl, em) {
    const peso = { y: 0 };
    const aplicar = () => gsap.set(medalhaoNeon, { y: tl.timeScale() > 1 ? 0 : peso.y });
    tl.to(peso, { y: 3, duration: 0.04, ease: 'power2.out', onUpdate: aplicar }, em);
    tl.to(peso, { y: 0, duration: 0.09, ease: 'power2.inOut', onUpdate: aplicar }, em + 0.04);
  }

  // ---------- Voos ----------

  // Girar o aparelho no meio de um voo muda tudo de lugar: a nova medida corrige a rota,
  // também de quem está parado sobre a peça, esperando para partir.
  let medidaDaTela = 0;
  const voosNoAr = new Set(); // funções que reposicionam cada voo visível

  function remedirVoos() {
    medidaDaTela += 1;
    voosNoAr.forEach((posicionar) => posicionar());
  }

  const observador = new ResizeObserver(() => {
    remedirVoos();
    // O tabuleiro 3D se mede neste mesmo quadro; no próximo ele já está certo.
    requestAnimationFrame(remedirVoos);
  });
  observador.observe(camadaVoos);

  function criarVoo(classe, conteudo, simbolo) {
    const elemento = document.createElement('div');
    elemento.className = `voo ${classe}`;
    elemento.dataset.simbolo = simbolo;
    elemento.innerHTML = conteudo;
    camadaVoos.appendChild(elemento);
    return elemento;
  }

  // origem e destino são funções que devolvem um ponto da janela. São medidas quando
  // o elemento aparece, já com as peças na altura certa. Com pausa, ele surge sobre a
  // peça e espera esse tempo antes de partir. some: trecho do caminho em que ele desaparece.
  const SURGIR = 0.1;

  function voar(tl, elemento, { em, pausa = 0, duracao, origem, destino, escalaFinal, some = [0.88, 1], curva = 'power1.inOut', aoMedir }) {
    const voo = { t: 0, surgiu: pausa ? 0 : 1 };
    let de;
    let ate;
    let medida;
    let subida; // altura do arco, sem deixar o elemento sair por cima da tela
    const medir = () => {
      aoMedir?.();
      const camada = camadaVoos.getBoundingClientRect();
      const local = (ponto) => ({ x: ponto.x - camada.left, y: ponto.y - camada.top });
      de = local(origem());
      ate = local(destino());
      medida = medidaDaTela;
      const folga = de.y + camada.top - elemento.offsetHeight / 2 - 4;
      // Número pequeno é tabuleiro pequeno: arco baixo, para não cruzar a linha de cima.
      const arco = elemento.offsetHeight < 24 ? 12 : 70;
      subida = gsap.utils.clamp(0, arco, 2 * folga);
    };
    const aparecer = () => {
      medir();
      elemento.style.visibility = 'visible';
      voosNoAr.add(posicionar);
    };
    const posicionar = () => {
      if (!de) return;
      if (medida !== medidaDaTela) medir();
      const { t, surgiu } = voo;
      // Curva: sai subindo e desce em arco até o placar.
      const meio = { x: de.x + (ate.x - de.x) * 0.35, y: de.y - subida };
      const x = (1 - t) ** 2 * de.x + 2 * t * (1 - t) * meio.x + t * t * ate.x;
      const y = (1 - t) ** 2 * de.y + 2 * t * (1 - t) * meio.y + t * t * ate.y;
      const escala = (1 + (escalaFinal - 1) * t) * (0.8 + 0.2 * surgiu);
      elemento.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${escala})`;
      elemento.style.opacity = gsap.utils.clamp(0, surgiu, (some[1] - t) / (some[1] - some[0]));
    };

    if (pausa) tl.to(voo, { surgiu: 1, duration: SURGIR, ease: 'power2.out', onStart: aparecer, onUpdate: posicionar }, em);
    tl.to(voo, {
      t: 1,
      duration: duracao,
      ease: curva,
      onStart: pausa ? undefined : aparecer,
      onUpdate: posicionar,
      onComplete() {
        elemento.style.visibility = 'hidden';
        voosNoAr.delete(posicionar);
      },
    }, em + pausa);
  }

  function limparVoos() {
    camadaVoos.replaceChildren();
    voosNoAr.clear();
  }

  // ---------- Saltos sem WebGL ----------

  function saltarCelula(tl, celula, em) {
    tl.fromTo(celula, { '--salto': 0 }, { '--salto': 1, duration: 0.18, ease: 'power2.out', repeat: 1, yoyo: true, immediateRender: false }, em);
  }

  function ondaNoHtml(tl, celulas, em) {
    celulas.forEach((linha, i) => linha.forEach((celula, j) => {
      saltarCelula(tl, celula, em + Math.hypot(i - 2, j - 2.5) * 0.07);
    }));
  }

  // ---------- Neon ----------

  const NEON = { acender: 0.4, segurar: 1, apagar: 0.6 };

  let contornosAcesos = [];

  // Tubo de vidro: halo em camadas, cor e miolo claro.
  const TUBO = '<rect class="halo halo-largo"/><rect class="halo"/><rect class="tubo"/><rect class="miolo"/>';

  function prepararNeon(pecas, medirPeca) {
    apagarNeon();
    medalhaoNeon.classList.add('neon-aceso');
    if (!pecas.length) return;
    medalhaoNeon.classList.add('neon-nas-pecas');
    contornosAcesos = pecas.map((peca) => {
      const grupo = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      grupo.innerHTML = TUBO;
      grupo.dataset.simbolo = peca.simbolo;
      pecasNeon.appendChild(grupo);
      return { grupo, medir: () => medirPeca(peca) };
    });
    acompanharNeon();
  }

  // Chamado a cada quadro do tabuleiro 3D: o contorno segue a altura da peça.
  function acompanharNeon() {
    for (const { grupo, medir } of contornosAcesos) {
      const caixa = medir();
      if (!caixa) return; // sem WebGL, quem acende são as células (CSS)
      grupo.setAttribute('transform', `translate(${caixa.x} ${caixa.y}) scale(${caixa.lado})`);
    }
  }

  function apagarNeon() {
    contornosAcesos = [];
    pecasNeon.replaceChildren();
    medalhaoNeon.classList.remove('neon-aceso', 'neon-nas-pecas');
    medalhaoNeon.style.removeProperty('--neon');
    medalhaoNeon.style.removeProperty('--traco');
  }

  // Acende uma vez, segura e apaga. Sem movimento, o traço já aparece completo.
  function acenderNeon(tl, em, { pecas = [], medirPeca, semMovimento }) {
    const luz = { forca: 0, traco: 0 };
    const aplicar = () => {
      medalhaoNeon.style.setProperty('--neon', luz.forca);
      medalhaoNeon.style.setProperty('--traco', semMovimento ? 1 : luz.traco);
    };
    tl.call(prepararNeon, [pecas, medirPeca], em);
    tl.to(luz, { forca: 1, duration: semMovimento ? 0.3 : 0.14, ease: 'power1.out', onUpdate: aplicar }, em);
    tl.to(luz, { traco: 1, duration: NEON.acender, ease: 'power2.inOut', onUpdate: aplicar }, em);
    const fim = em + NEON.acender + NEON.segurar;
    tl.to(luz, { forca: 0, duration: NEON.apagar, ease: 'power1.inOut', onUpdate: aplicar }, fim);
    tl.call(apagarNeon, null, fim + NEON.apagar);
  }

  function destruir() {
    observador.disconnect();
    limparVoos();
    apagarNeon();
  }

  return { darTranco, criarVoo, voar, limparVoos, saltarCelula, ondaNoHtml, acompanharNeon, acenderNeon, destruir };
}
