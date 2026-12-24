// Tabuleiro em relevo: as 30 células viram peças 3D desenhadas com three.js.
// Aqui, altura significa pontos: a peça que pontua sobe, o resto desce.
// O HTML da grade continua na página (leitores de tela, mouse e plano B sem WebGL).

const FIO_3D = {
  repouso: '#14414F', // marinho + petróleo
  centro: '#17364A',
  borda: '#192D45',
  losango: '#5C5B40', // ouro apagado
  ouro: '#D9A82E',
  coral: '#E0674A',
  creme: '#E9D9B5',
};

// altura: em "tamanhos de peça"; brilho: 1 = cor cheia.
const ESTADOS_3D = {
  repouso: { altura: 0, brilho: 1, aro: FIO_3D.repouso },
  apagada: { altura: -0.12, brilho: 0.5, aro: FIO_3D.repouso },
  pontuou: { altura: 0.42, brilho: 1, aro: FIO_3D.ouro },
  curinga: { altura: 0.2, brilho: 1, aro: FIO_3D.coral },
  isolada: { altura: 0.5, brilho: 1, aro: FIO_3D.creme },
  oculta: { altura: -0.12, brilho: 0.26, aro: FIO_3D.repouso },
};

const ESPESSURA = 0.24;
const MEIA_VOLTA = Math.PI;

function carregarImagem(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// Face da peça: fundo tufado, motivo e fios de costura por cima.
async function criarTextura(simbolo) {
  const lado = 256;
  const tela = document.createElement('canvas');
  tela.width = lado;
  tela.height = lado;
  const c = tela.getContext('2d');

  c.beginPath();
  c.roundRect(2, 2, lado - 4, lado - 4, 34);
  c.clip();
  const fundo = c.createRadialGradient(lado / 2, lado * 0.38, 0, lado / 2, lado * 0.38, lado * 0.72);
  fundo.addColorStop(0, FIO_3D.centro);
  fundo.addColorStop(1, FIO_3D.borda);
  c.fillStyle = fundo;
  c.fillRect(0, 0, lado, lado);

  if (simbolo) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">${SIMBOLOS[simbolo].svg}</svg>`;
    const img = await carregarImagem(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
    const margem = lado * 0.1;
    c.drawImage(img, margem, margem, lado - margem * 2, lado - margem * 2);
  } else {
    c.save();
    c.translate(lado / 2, lado / 2);
    c.rotate(Math.PI / 4);
    c.fillStyle = FIO_3D.losango;
    c.beginPath();
    c.roundRect(-28, -28, 56, 56, 8);
    c.fill();
    c.restore();
  }

  // Pontos do tapete: tracinhos alternados, claros e escuros.
  c.lineWidth = 1.5;
  for (let y = 4, linha = 0; y < lado; y += 7, linha++) {
    for (let x = linha % 2 ? 0 : 5; x < lado; x += 10) {
      c.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + 6, y + 4); c.stroke();
      c.strokeStyle = 'rgba(233, 217, 181, 0.07)';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 2); c.stroke();
    }
  }
  return tela;
}

function criarTelaSombra() {
  const tela = document.createElement('canvas');
  tela.width = tela.height = 128;
  const c = tela.getContext('2d');
  c.filter = 'blur(9px)';
  c.fillStyle = '#000';
  c.beginPath();
  c.roundRect(24, 24, 80, 80, 14);
  c.fill();
  return tela;
}

async function criarTabuleiro3D({ medalhao, celulas, aoPerder, aoDesenhar }) {
  if (!window.THREE || !window.gsap) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null; // sem WebGL: a grade em HTML continua valendo
  }

  const tela = renderer.domElement;
  tela.className = 'relevo';
  tela.setAttribute('aria-hidden', 'true');

  const texturas = {};
  await Promise.all([null, ...LISTA_DE_SIMBOLOS].map(async (s) => {
    const textura = new THREE.CanvasTexture(await criarTextura(s));
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texturas[s ?? 'vazia'] = textura;
  }));

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  // Luzes somam 1 numa face de frente, para a cor do fio sair igual à do CSS.
  cena.add(new THREE.AmbientLight(0xffffff, Math.PI * 0.5));
  const luz = new THREE.DirectionalLight(0xffffff, Math.PI * 0.58);
  luz.position.set(-0.25, 0.5, 1);
  cena.add(luz);

  const geoCorpo = new THREE.RoundedBoxGeometry(1, 1, ESPESSURA, 4, 0.115);
  const geoFace = new THREE.PlaneGeometry(0.87, 0.87);
  const geoSombra = new THREE.PlaneGeometry(1.6, 1.6);
  const texturaSombra = new THREE.CanvasTexture(criarTelaSombra());

  const pecas = celulas.flatMap((linha, i) => linha.map((celula, j) => {
    const grupo = new THREE.Group();
    const corpo = new THREE.Mesh(geoCorpo, new THREE.MeshLambertMaterial({ color: FIO_3D.repouso }));
    const faces = [0, 1].map((lado) => {
      const face = new THREE.Mesh(geoFace, new THREE.MeshLambertMaterial({ map: texturas.vazia, transparent: true }));
      face.position.z = (lado ? -1 : 1) * (ESPESSURA / 2 + 0.004);
      face.rotation.x = lado ? Math.PI : 0;
      return face;
    });
    grupo.add(corpo, ...faces);
    const sombra = new THREE.Mesh(geoSombra, new THREE.MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false }));
    sombra.renderOrder = -1;
    cena.add(sombra, grupo);
    return {
      i, j, celula, grupo, corpo, faces, sombra,
      x: 0, y: 0, simbolo: null, sequencia: [null],
      // Valores animados pelo GSAP:
      giro: 0, altura: 0, brilho: 1, aro: new THREE.Color(FIO_3D.repouso),
    };
  }));

  let tamanho = 1;
  let vista = { largura: 1, altura: 1, distancia: 1 };
  let sujo = true;
  const marcarSujo = () => { sujo = true; };

  // 1 unidade da cena = 1 pixel da página: as peças caem em cima das células.
  function medir() {
    const caixa = tela.getBoundingClientRect();
    if (!caixa.width) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(caixa.width, caixa.height, false);
    const distancia = caixa.height * 1.9;
    vista = { largura: caixa.width, altura: caixa.height, distancia };
    camera.aspect = caixa.width / caixa.height;
    camera.fov = (2 * Math.atan(caixa.height / 2 / distancia) * 180) / Math.PI;
    camera.near = distancia * 0.5;
    camera.far = distancia * 1.5;
    camera.position.set(0, 0, distancia);
    camera.updateProjectionMatrix();
    for (const p of pecas) {
      const r = p.celula.getBoundingClientRect();
      p.x = r.left - caixa.left + r.width / 2 - caixa.width / 2;
      p.y = caixa.height / 2 - (r.top - caixa.top + r.height / 2);
      tamanho = r.width;
    }
    sujo = true;
    desenhar();
  }

  function posar(p) {
    const base = -ESPESSURA / 2;
    p.grupo.position.set(p.x, p.y, (base + p.altura) * tamanho);
    p.grupo.scale.setScalar(tamanho);
    p.grupo.rotation.x = p.giro * MEIA_VOLTA;

    // A face escondida troca de motivo quando a peça está de lado.
    const volta = Math.round(p.giro);
    const simbolo = p.sequencia[Math.min(volta, p.sequencia.length - 1)];
    p.faces[volta % 2].material.map = texturas[simbolo ?? 'vazia'];

    p.corpo.material.color.copy(p.aro).multiplyScalar(0.45 + 0.55 * p.brilho);
    p.faces.forEach((f) => f.material.color.setScalar(p.brilho));

    // Quanto mais alta a peça, mais longe e mais larga a sombra.
    const subida = Math.max(0, p.altura);
    p.sombra.position.set(p.x, p.y - (0.07 + subida * 0.28) * tamanho, (base * 2 - 0.13) * tamanho);
    p.sombra.scale.setScalar(tamanho * (1 + subida * 0.15));
    p.sombra.material.opacity = 0.75 * Math.min(1, p.brilho + 0.1);
  }

  // Só desenha quando algo mudou: parado, o tabuleiro não gasta GPU.
  function desenhar() {
    if (!sujo) return;
    sujo = false;
    pecas.forEach(posar);
    renderer.render(cena, camera);
    aoDesenhar();
  }

  // Onde a peça aparece na tela do tabuleiro, já com a perspectiva da altura:
  // centro e lado, em pixels a partir do canto do medalhão.
  function contorno(i, j) {
    const p = pecas[i * COLUNAS + j];
    const escala = vista.distancia / (vista.distancia - p.altura * tamanho);
    return {
      x: vista.largura / 2 + p.x * escala,
      y: vista.altura / 2 - p.y * escala,
      lado: tamanho * escala,
    };
  }

  function assentar(p) {
    p.sequencia = [p.simbolo];
    p.giro = 0;
    marcarSujo();
  }

  // Coloca na linha do tempo a ida de um grupo de peças para um estado.
  function mudar(tl, filtro, nomeOuFuncao, { em = 0, duracao = 0.24, intervalo = 0, curva = 'power3.out' } = {}) {
    pecas.filter(filtro).forEach((p, n) => {
      const nome = typeof nomeOuFuncao === 'function' ? nomeOuFuncao(p) : nomeOuFuncao;
      const alvo = ESTADOS_3D[nome];
      const quando = em + n * intervalo;
      const cor = new THREE.Color(alvo.aro);
      tl.to(p, { altura: alvo.altura, duration: duracao, ease: curva, overwrite: 'auto', onUpdate: marcarSujo }, quando);
      tl.to(p, { brilho: alvo.brilho, duration: duracao, ease: 'power2.out', overwrite: 'auto', onUpdate: marcarSujo }, quando);
      tl.to(p.aro, { r: cor.r, g: cor.g, b: cor.b, duration: duracao, ease: 'power2.out', overwrite: 'auto', onUpdate: marcarSujo }, quando);
    });
  }

  // As peças de cada coluna rolam e param, da esquerda para a direita.
  function sortear(matriz) {
    const tl = gsap.timeline();
    pecas.forEach((p) => { gsap.killTweensOf(p); gsap.killTweensOf(p.aro); });
    mudar(tl, () => true, 'repouso', { duracao: 0.16 });
    for (const p of pecas) {
      const voltas = 6 + p.j;
      const final = matriz[p.i][p.j];
      p.sequencia = [p.simbolo, ...Array.from({ length: voltas - 1 }, simboloAleatorio), final];
      p.simbolo = final;
      const inicio = p.i * 0.025;
      const duracao = 0.72 + p.j * 0.13;
      tl.to(p, { giro: voltas + 0.05, duration: duracao, ease: 'power2.out', onUpdate: marcarSujo }, inicio);
      tl.to(p, { giro: voltas, duration: 0.16, ease: 'sine.inOut', onUpdate: marcarSujo, onComplete: assentar, onCompleteParams: [p] }, inicio + duracao);
      // Peso da parada: a peça afunda e volta.
      tl.to(p, { altura: -0.12, duration: 0.05, ease: 'power2.out', onUpdate: marcarSujo }, inicio + duracao);
      tl.to(p, { altura: 0, duration: 0.11, ease: 'power2.inOut', onUpdate: marcarSujo }, inicio + duracao + 0.05);
      if (p.i === LINHAS - 1) tl.addLabel(`parada${p.j}`, inicio + duracao);
    }
    return tl;
  }

  // Um curinga entra em ação: aro coral e um pulo antes de ficar na sua altura.
  function pulsar(tl, i, j, em) {
    const p = pecas[i * COLUNAS + j];
    const { altura, aro } = ESTADOS_3D.curinga;
    const cor = new THREE.Color(aro);
    tl.to(p.aro, { r: cor.r, g: cor.g, b: cor.b, duration: 0.12, ease: 'power2.out', onUpdate: marcarSujo }, em);
    tl.to(p, { altura: altura + 0.3, duration: 0.12, ease: 'power2.out', onUpdate: marcarSujo }, em);
    tl.to(p, { altura, duration: 0.22, ease: 'power2.inOut', onUpdate: marcarSujo }, em + 0.12);
  }

  // Fim de jogo e recordes: uma onda que sai do centro do tabuleiro.
  function onda(tl, em) {
    for (const p of pecas) {
      const distancia = Math.hypot(p.i - 2, p.j - 2.5);
      tl.to(p, { altura: '+=0.45', duration: 0.24, ease: 'power2.out', repeat: 1, yoyo: true, onUpdate: marcarSujo }, em + distancia * 0.07);
    }
  }

  function pintar(matriz) {
    pecas.forEach((p) => {
      gsap.killTweensOf(p);
      gsap.killTweensOf(p.aro);
      p.simbolo = matriz ? matriz[p.i][p.j] : null;
      assentar(p);
    });
  }

  medalhao.appendChild(tela);
  medir();
  gsap.ticker.add(desenhar);
  const observador = new ResizeObserver(medir);
  observador.observe(medalhao);

  tela.addEventListener('webglcontextlost', () => {
    gsap.ticker.remove(desenhar);
    observador.disconnect();
    tela.remove();
    aoPerder();
  });

  return { sortear, mudar, pulsar, onda, pintar, contorno };
}
