// Tabuleiro em relevo: as 30 células viram peças 3D desenhadas com three.js.
// Aqui, altura significa pontos: a peça que pontua sobe, o resto desce.
// O HTML da grade continua na página (leitores de tela, mouse e plano B sem WebGL).

import { gsap } from 'gsap';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLUNAS, LINHAS, LISTA_DE_SIMBOLOS } from './regras.js';
import { simboloAleatorio } from './simbolos.js';

// altura: em "tamanhos de peça"; brilho: 1 = cor cheia; aro: qual cor do tema.
const ESTADOS_3D = {
  repouso: { altura: 0, brilho: 1, aro: 'repouso' },
  apagada: { altura: -0.12, brilho: 0.5, aro: 'repouso' },
  pontuou: { altura: 0.42, brilho: 1, aro: 'pontuou' },
  curinga: { altura: 0.2, brilho: 1, aro: 'curinga' },
  isolada: { altura: 0.5, brilho: 1, aro: 'isolada' },
  oculta: { altura: -0.12, brilho: 0.26, aro: 'repouso' },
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

// Face da peça, desenhada pelo tema.
async function criarTextura(tema, simbolo) {
  const lado = 256;
  const tela = document.createElement('canvas');
  tela.width = lado;
  tela.height = lado;
  const c = tela.getContext('2d');
  let motivo = null;
  if (simbolo) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">${tema.simbolos[simbolo]}</svg>`;
    motivo = carregarImagem(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }
  c.beginPath();
  c.roundRect(2, 2, lado - 4, lado - 4, 34);
  c.clip();
  await tema.pecas3d.desenharFace(c, lado, motivo, tema.coresDosSimbolos?.[simbolo]);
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

// signal: se o motor for destruído durante a criação, nada entra na página.
export async function criarTabuleiro3D({ tema: temaInicial, medalhao, celulas, aoPerder, aoDesenhar, signal }) {
  if (signal.aborted) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null; // sem WebGL: a grade em HTML continua valendo
  }

  const tela = renderer.domElement;
  tela.className = 'relevo';
  tela.setAttribute('aria-hidden', 'true');

  // Os navegadores limitam os contextos WebGL por página: solta o deste tabuleiro já.
  function soltarContexto() {
    renderer.dispose();
    renderer.forceContextLoss();
  }

  // Texturas de cada tema já usado: voltar a ele é imediato.
  const texturasPorTema = new Map();

  async function prepararTema(tema) {
    if (texturasPorTema.has(tema.id)) return;
    const telas = await Promise.all([null, ...LISTA_DE_SIMBOLOS].map(async (s) => [s ?? 'vazia', await criarTextura(tema, s)]));
    if (signal.aborted || texturasPorTema.has(tema.id)) return;
    texturasPorTema.set(tema.id, Object.fromEntries(telas.map(([nome, desenho]) => {
      const textura = new THREE.CanvasTexture(desenho);
      textura.colorSpace = THREE.SRGBColorSpace;
      textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return [nome, textura];
    })));
  }

  try {
    await prepararTema(temaInicial);
  } catch (erro) {
    soltarContexto();
    throw erro;
  }
  if (signal.aborted) {
    soltarContexto();
    return null;
  }
  let tema = temaInicial;
  let texturas = texturasPorTema.get(tema.id);
  // Quem pontua, e o curinga, pode ter o aro na cor própria do símbolo.
  function corDoAro(nome, simbolo) {
    const propria = nome === 'pontuou' || nome === 'curinga' ? tema.coresDosSimbolos?.[simbolo] : null;
    return propria ?? tema.pecas3d.aros[ESTADOS_3D[nome].aro];
  }

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  // Luzes somam 1 numa face de frente, para a cor do fio sair igual à do CSS.
  cena.add(new THREE.AmbientLight(0xffffff, Math.PI * 0.5));
  const luz = new THREE.DirectionalLight(0xffffff, Math.PI * 0.58);
  luz.position.set(-0.25, 0.5, 1);
  cena.add(luz);

  const geoCorpo = new RoundedBoxGeometry(1, 1, ESPESSURA, 4, 0.115);
  const geoFace = new THREE.PlaneGeometry(0.87, 0.87);
  const geoSombra = new THREE.PlaneGeometry(1.6, 1.6);
  const texturaSombra = new THREE.CanvasTexture(criarTelaSombra());

  const pecas = celulas.flatMap((linha, i) => linha.map((celula, j) => {
    const grupo = new THREE.Group();
    const corpo = new THREE.Mesh(geoCorpo, new THREE.MeshLambertMaterial({ color: corDoAro('repouso') }));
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
      estado: 'repouso', // para onde a peça vai, ou onde já está
      // Valores animados pelo GSAP:
      giro: 0, altura: 0, brilho: 1, aro: new THREE.Color(corDoAro('repouso')),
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
      const cor = new THREE.Color(corDoAro(nome, p.simbolo));
      p.estado = nome;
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
    const { altura } = ESTADOS_3D.curinga;
    const cor = new THREE.Color(corDoAro('curinga', '#'));
    p.estado = 'curinga';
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

  // Só com a rodada parada e o tema já preparado. Cada peça fica onde estava, com as
  // cores novas; um destaque ainda em movimento vai direto para o fim.
  function usarTema(novo) {
    tema = novo;
    texturas = texturasPorTema.get(novo.id);
    for (const p of pecas) {
      gsap.killTweensOf(p);
      gsap.killTweensOf(p.aro);
      const { altura, brilho } = ESTADOS_3D[p.estado];
      p.altura = altura;
      p.brilho = brilho;
      p.aro.set(corDoAro(p.estado, p.simbolo));
    }
    marcarSujo();
    desenhar();
  }

  medalhao.appendChild(tela);
  medir();
  gsap.ticker.add(desenhar);
  const observador = new ResizeObserver(medir);
  observador.observe(medalhao);

  function sairDaPagina() {
    gsap.ticker.remove(desenhar);
    observador.disconnect();
    tela.remove();
  }

  function perder() {
    sairDaPagina();
    aoPerder();
  }
  tela.addEventListener('webglcontextlost', perder);

  function destruir() {
    tela.removeEventListener('webglcontextlost', perder);
    sairDaPagina();
    for (const p of pecas) {
      gsap.killTweensOf(p);
      gsap.killTweensOf(p.aro);
      [p.corpo, p.sombra, ...p.faces].forEach((malha) => malha.material.dispose());
    }
    [geoCorpo, geoFace, geoSombra, texturaSombra, ...[...texturasPorTema.values()].flatMap(Object.values)].forEach((recurso) => recurso.dispose());
    soltarContexto();
  }

  return {
    sortear, mudar, pulsar, onda, pintar, contorno, destruir,
    prepararTema, usarTema, temTema: (t) => texturasPorTema.has(t.id), temaAtual: () => tema,
  };
}
