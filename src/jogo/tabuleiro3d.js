// Tabuleiro em relevo: as 30 células viram peças 3D desenhadas com three.js.
// Aqui, altura significa pontos: a peça que pontua sobe, o resto desce.
// O HTML da grade continua na página (leitores de tela, mouse e plano B sem WebGL).

import { gsap } from 'gsap';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { criarTracoVivo, prepararEletricidade } from './eletricidade.js';
import { COLUNAS, LINHAS, LISTA_DE_SIMBOLOS } from './regras.js';
import { simboloAleatorio } from './simbolos.js';

// altura: em "tamanhos de peça"; brilho: 1 = cor cheia; aro: qual cor do tema;
// energia: agitação do traço, só nos temas com eletricidade.
const ESTADOS_3D = {
  repouso: { altura: 0, brilho: 1, energia: 0.5, aro: 'repouso' },
  apagada: { altura: -0.12, brilho: 0.5, energia: 0.08, aro: 'repouso' },
  pontuou: { altura: 0.42, brilho: 1, energia: 1, aro: 'pontuou' },
  curinga: { altura: 0.2, brilho: 1, energia: 0.65, aro: 'curinga' },
  isolada: { altura: 0.5, brilho: 1, energia: 0.7, aro: 'isolada' },
  oculta: { altura: -0.12, brilho: 0.26, energia: 0.05, aro: 'repouso' },
};

const ESPESSURA = 0.24;
const MEIA_VOLTA = Math.PI;
const PASSO_DO_TRACO = 1 / 30; // em repouso, 30 quadros por segundo bastam

function carregarImagem(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function urlDoDesenho(desenho) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">${desenho}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Face da peça, desenhada pelo tema.
async function criarTextura(tema, simbolo, desenhos = tema.simbolos) {
  const lado = 256;
  const tela = document.createElement('canvas');
  tela.width = lado;
  tela.height = lado;
  const c = tela.getContext('2d');
  const motivo = simbolo ? carregarImagem(urlDoDesenho(desenhos[simbolo])) : null;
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

// Foto das peças paradas, para o tema com eletricidade: enquanto nada se move, cada quadro
// só cola a foto e desenha os traços por cima, em vez de refazer as 30 peças.
function criarFoto(renderer) {
  const tamanho = new THREE.Vector2();
  const material = new THREE.ShaderMaterial({
    uniforms: { uFoto: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D uFoto; varying vec2 vUv; void main() { gl_FragColor = texture2D(uFoto, vUv); }',
    blending: THREE.NoBlending, depthTest: false, depthWrite: false,
  });
  const cena = new THREE.Scene();
  const quadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quadro.frustumCulled = false;
  cena.add(quadro);
  const foto = material.uniforms.uFoto;
  return {
    // Copia o próprio canvas, já com a cor final: a troca entre foto e desenho não aparece.
    tirar(cenaDasPecas, camera) {
      renderer.getDrawingBufferSize(tamanho);
      if (foto.value?.image.width !== tamanho.x || foto.value.image.height !== tamanho.y) {
        foto.value?.dispose();
        foto.value = new THREE.FramebufferTexture(tamanho.x, tamanho.y);
      }
      renderer.render(cenaDasPecas, camera);
      renderer.copyFramebufferToTexture(foto.value);
    },
    colar(camera) { renderer.render(cena, camera); },
    dispose() {
      foto.value?.dispose();
      quadro.geometry.dispose();
      material.dispose();
    },
  };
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
  const camposPorTema = new Map(); // o que a eletricidade de um tema usa

  async function prepararTema(tema) {
    if (texturasPorTema.has(tema.id)) return;
    const { eletricidade } = tema.pecas3d;
    const trilhas = eletricidade ? LISTA_DE_SIMBOLOS.map(async (s) => [`trilha-${s}`, await criarTextura(tema, s, eletricidade.trilhas)]) : [];
    const telas = await Promise.all([...[null, ...LISTA_DE_SIMBOLOS].map(async (s) => [s ?? 'vazia', await criarTextura(tema, s)]), ...trilhas]);
    if (signal.aborted || texturasPorTema.has(tema.id)) return;
    texturasPorTema.set(tema.id, Object.fromEntries(telas.map(([nome, desenho]) => {
      const textura = new THREE.CanvasTexture(desenho);
      textura.colorSpace = THREE.SRGBColorSpace;
      textura.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      renderer.initTexture(textura); // já na placa de vídeo: o primeiro giro não engasga
      return [nome, textura];
    })));
    if (eletricidade) camposPorTema.set(tema.id, prepararEletricidade(eletricidade));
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
  const corDoAro = (nome) => tema.pecas3d.aros[ESTADOS_3D[nome].aro];

  const cena = new THREE.Scene();
  const cenaDosTracos = new THREE.Scene(); // por cima da foto, quando nada se move
  let foto = null;
  let fotoValida = false;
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

  function materialDoCorpo() {
    return tema.pecas3d.metal
      ? new THREE.MeshPhongMaterial({ specular: 0x8ea2d8, shininess: 26 })
      : new THREE.MeshLambertMaterial();
  }

  // Onde o traço vivo é desenhado: preso à peça ou, com ela parada, solto sobre a foto.
  const SOBRE_A_FACE = ESPESSURA / 2 + 0.008;
  function prenderTraco(p, solto) {
    const { malha } = p.traco;
    if (solto) {
      cenaDosTracos.add(malha);
      malha.position.copy(p.grupo.position);
      malha.position.z += SOBRE_A_FACE * tamanho;
      malha.scale.copy(p.grupo.scale);
    } else {
      p.grupo.add(malha);
      malha.position.set(0, 0, SOBRE_A_FACE);
      malha.scale.setScalar(1);
    }
  }

  // Materiais do tema atual. O traço vivo fica criado: voltar ao tema só o reaproveita.
  function vestir(p) {
    p.corpo.material.dispose();
    p.corpo.material = materialDoCorpo();
    if (tema.pecas3d.eletricidade && !p.traco) {
      p.traco = criarTracoVivo(geoFace, p.i * COLUNAS + p.j);
      prenderTraco(p, false);
    }
  }

  let tamanho = 1;

  // Relógio do traço vivo: só anda com o tabuleiro à vista.
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  let naTela = true;
  let tempo = 0;
  let passo = 0;
  let ultimoQuadro = 0;
  let relogioAndou = false;

  const pecas = celulas.flatMap((linha, i) => linha.map((celula, j) => {
    const grupo = new THREE.Group();
    const corpo = new THREE.Mesh(geoCorpo, materialDoCorpo());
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
      i, j, celula, grupo, corpo, faces, sombra, traco: null,
      x: 0, y: 0, simbolo: null, sequencia: [null],
      estado: 'repouso', // para onde a peça vai, ou onde já está
      // Valores animados pelo GSAP:
      giro: 0, altura: 0, brilho: 1, energia: ESTADOS_3D.repouso.energia, aro: new THREE.Color(corDoAro('repouso')),
    };
  }));

  // Também compila os shaders antes de precisar deles.
  function vestirTodas() {
    pecas.forEach(vestir);
    renderer.compile(cena, camera);
    if (tema.pecas3d.eletricidade) aquecerTraco();
  }

  // O shader do traço só termina de compilar ao ser usado: um desenho agora, coberto pelo
  // próximo quadro, evita o engasgo quando a primeira peça pousar.
  function aquecerTraco() {
    const [p] = pecas;
    agitar(p, LISTA_DE_SIMBOLOS[0]);
    p.traco.malha.visible = true;
    p.traco.malha.frustumCulled = false; // a câmera ainda pode não estar no lugar
    prenderTraco(p, true);
    renderer.render(cenaDosTracos, camera);
    prenderTraco(p, false);
    p.traco.malha.frustumCulled = true;
  }

  function agitar(p, simbolo) {
    p.traco.atualizar({
      preparado: camposPorTema.get(tema.id), gosto: tema.pecas3d.eletricidade, simbolo,
      corDoSimbolo: tema.coresDosSimbolos[simbolo], energia: p.energia, luz: p.brilho, tempo, passo,
    });
  }

  vestirTodas();

  let vista = { largura: 1, altura: 1, distancia: 1 };
  let sujo = true;
  const marcarSujo = () => { sujo = true; };
  reduzirMovimento.addEventListener('change', marcarSujo, { signal });

  function andarRelogio(agora) {
    const { eletricidade } = tema.pecas3d;
    if (!eletricidade || reduzirMovimento.matches || !naTela || document.hidden) return;
    if (pecas.every((p) => !p.simbolo)) return; // antes da primeira rodada não há traço
    const decorrido = agora - ultimoQuadro;
    // Com as peças em movimento, o traço acompanha cada quadro delas.
    if (!sujo && decorrido < PASSO_DO_TRACO - 0.004) return;
    ultimoQuadro = agora;
    passo = Math.min(0.05, decorrido) * eletricidade.velocidade;
    tempo += passo;
    relogioAndou = true;
  }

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
    // Rolando, a peça mostra o símbolo aceso e parado; pousada, o traço ganha vida.
    const vivo = Boolean(tema.pecas3d.eletricidade && simbolo && p.giro === 0 && !reduzirMovimento.matches);
    p.faces[volta % 2].material.map = texturas[vivo ? `trilha-${simbolo}` : simbolo ?? 'vazia'];
    p.faces[1 - (volta % 2)].visible = p.giro !== 0; // a de trás não aparece com a peça pousada
    if (p.traco) {
      p.traco.malha.visible = vivo;
      if (!vivo) p.traco.apagarSaltos();
    }

    p.corpo.material.color.copy(p.aro).multiplyScalar(0.45 + 0.55 * p.brilho);
    p.faces.forEach((f) => f.material.color.setScalar(p.brilho));

    // Quanto mais alta a peça, mais longe e mais larga a sombra.
    const subida = Math.max(0, p.altura);
    p.sombra.position.set(p.x, p.y - (0.07 + subida * 0.28) * tamanho, (base * 2 - 0.13) * tamanho);
    p.sombra.scale.setScalar(tamanho * (1 + subida * 0.15));
    p.sombra.material.opacity = 0.75 * Math.min(1, p.brilho + 0.1);
  }

  // Só desenha quando algo mudou: parado, o tabuleiro não gasta GPU. Num tema com
  // eletricidade, o traço vivo sempre muda.
  function desenhar() {
    andarRelogio(gsap.ticker.time);
    if (!sujo && !relogioAndou) return;
    const soOsTracos = !sujo;
    sujo = false;
    relogioAndou = false;

    if (soOsTracos) {
      if (!fotoValida) {
        pecas.forEach((p) => prenderTraco(p, true));
        foto ??= criarFoto(renderer);
        foto.tirar(cena, camera);
        fotoValida = true;
      }
      agitarTracos();
      foto.colar(camera);
      renderer.autoClear = false;
      renderer.render(cenaDosTracos, camera);
      renderer.autoClear = true;
      return; // nada mudou de lugar: o neon não precisa acompanhar
    }

    if (fotoValida) pecas.forEach((p) => prenderTraco(p, false));
    fotoValida = false;
    pecas.forEach(posar);
    agitarTracos();
    renderer.render(cena, camera);
    aoDesenhar();
  }

  function agitarTracos() {
    if (!tema.pecas3d.eletricidade) return;
    for (const p of pecas) if (p.traco.malha.visible) agitar(p, p.simbolo);
    passo = 0;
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
      const cor = new THREE.Color(corDoAro(nome));
      p.estado = nome;
      if (tema.pecas3d.eletricidade) tl.to(p, { energia: alvo.energia, duration: duracao, ease: 'power2.out', overwrite: 'auto', onUpdate: marcarSujo }, quando);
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
    const cor = new THREE.Color(corDoAro('curinga'));
    p.estado = 'curinga';
    tl.to(p.aro, { r: cor.r, g: cor.g, b: cor.b, duration: 0.12, ease: 'power2.out', onUpdate: marcarSujo }, em);
    if (tema.pecas3d.eletricidade) tl.to(p, { energia: ESTADOS_3D.curinga.energia, duration: 0.12, onUpdate: marcarSujo }, em);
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
      const { altura, brilho, energia } = ESTADOS_3D[p.estado];
      p.altura = altura;
      p.brilho = brilho;
      p.energia = energia;
      p.aro.set(corDoAro(p.estado));
    }
    vestirTodas();
    marcarSujo();
    desenhar();
  }

  medalhao.appendChild(tela);
  medir();
  gsap.ticker.add(desenhar);
  const observador = new ResizeObserver(medir);
  observador.observe(medalhao);
  const vigia = new IntersectionObserver(([entrada]) => { naTela = entrada.isIntersecting; });
  vigia.observe(medalhao);

  function sairDaPagina() {
    gsap.ticker.remove(desenhar);
    observador.disconnect();
    vigia.disconnect();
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
      [p.corpo, p.sombra, ...(p.traco ? [p.traco.malha] : []), ...p.faces].forEach((malha) => malha.material.dispose());
    }
    [geoCorpo, geoFace, geoSombra, texturaSombra, ...[...texturasPorTema.values()].flatMap(Object.values), ...camposPorTema.values(), ...(foto ? [foto] : [])].forEach((recurso) => recurso.dispose());
    soltarContexto();
  }

  return {
    sortear, mudar, pulsar, onda, pintar, contorno, destruir,
    prepararTema, usarTema, temTema: (t) => texturasPorTema.has(t.id), temaAtual: () => tema,
  };
}
