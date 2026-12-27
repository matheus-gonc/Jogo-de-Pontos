// Traço elétrico dos símbolos nas peças 3D: um fio claro que ondula, fios secundários na cor
// do símbolo e faíscas que saltam entre dois pontos do desenho. Efeito inspirado no
// ElectricLogo do React Bits, escrito para muitas peças pequenas num só contexto WebGL.
//
// tema.pecas3d.eletricidade = {
//   caminhos: { A: 'M…', …, '#': … }  o traço de cada símbolo, em 64x64
//   trilhas:  { A: '<path…/>', … }    o que fica parado por baixo do traço vivo, em SVG
//   margem    fração da face em volta do símbolo, a mesma de desenharFace
//   fios, ondulacao, estalo, arcos, velocidade, espessura, tremor, brilho
// }
import * as THREE from 'three';

const LADO = 192;
const ALCANCE = 0.25; // distância, em faces, que cabe no campo
const ARCOS = 2; // faíscas ao mesmo tempo em cada peça
const LONGE = 1e20;

// ---------- Campo de distância ----------

// Distância ao quadrado até o ponto marcado mais próximo, numa linha (Felzenszwalb).
function distanciaNaLinha(valores, saida, base, cortes) {
  const n = valores.length;
  let k = 0;
  base[0] = 0;
  cortes[0] = -LONGE;
  cortes[1] = LONGE;
  for (let q = 1; q < n; q++) {
    const corte = () => (valores[q] + q * q - valores[base[k]] - base[k] ** 2) / (2 * (q - base[k]));
    let s = corte();
    while (s <= cortes[k]) {
      k -= 1;
      s = corte();
    }
    k += 1;
    base[k] = q;
    cortes[k] = s;
    cortes[k + 1] = LONGE;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (cortes[k + 1] < q) k += 1;
    saida[q] = (q - base[k]) ** 2 + valores[base[k]];
  }
}

// Quanto cada pixel da face está longe do traço do símbolo, e os pontos do traço.
function medirTraco(caminho, margem) {
  const tela = document.createElement('canvas');
  tela.width = tela.height = LADO;
  const c = tela.getContext('2d', { willReadFrequently: true });
  const escala = (LADO * (1 - margem * 2)) / 64;
  c.setTransform(escala, 0, 0, escala, LADO * margem, LADO * margem);
  c.lineWidth = 1.4 / escala;
  c.stroke(new Path2D(caminho));
  const { data } = c.getImageData(0, 0, LADO, LADO);

  const campo = new Float64Array(LADO * LADO);
  const pontos = [];
  for (let i = 0; i < campo.length; i++) {
    const marcado = data[i * 4 + 3] > 110;
    campo[i] = marcado ? 0 : LONGE;
    // A textura tem o y para cima, como o uv da face.
    if (marcado) pontos.push([((i % LADO) + 0.5) / LADO, 1 - (Math.floor(i / LADO) + 0.5) / LADO]);
  }

  const linha = new Float64Array(LADO);
  const saida = new Float64Array(LADO);
  const base = new Int32Array(LADO);
  const cortes = new Float64Array(LADO + 1);
  for (const [passo, salto] of [[LADO, 1], [1, LADO]]) {
    for (let a = 0; a < LADO; a++) {
      for (let b = 0; b < LADO; b++) linha[b] = campo[a * salto + b * passo];
      distanciaNaLinha(linha, saida, base, cortes);
      for (let b = 0; b < LADO; b++) campo[a * salto + b * passo] = saida[b];
    }
  }

  const bytes = new Uint8Array(LADO * LADO);
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) {
      const d = Math.sqrt(campo[(LADO - 1 - y) * LADO + x]) / LADO;
      bytes[y * LADO + x] = Math.round(Math.min(1, d / ALCANCE) * 255);
    }
  }
  return { bytes, pontos };
}

function texturaDeDados(bytes, lado, formato) {
  const textura = new THREE.DataTexture(bytes, lado, lado, formato);
  textura.minFilter = textura.magFilter = THREE.LinearFilter;
  textura.unpackAlignment = 1;
  textura.needsUpdate = true;
  return textura;
}

// ---------- Shader ----------

const VERTICE = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const FRAGMENTO = `
  uniform sampler2D uCampo;
  uniform sampler2D uRuido;
  uniform vec3 uCor;
  uniform float uEnergia;
  uniform float uLuz;
  uniform float uTempo;
  uniform float uFase;
  uniform float uOndulacao;
  uniform float uEstalo;
  uniform float uEspessura;
  uniform float uTremor;
  uniform float uBrilho;
  uniform vec4 uArcos[${ARCOS}];
  uniform vec3 uSaltos[${ARCOS}];
  varying vec2 vUv;

  // Dois ruídos suaves de -0.5 a 0.5 por leitura.
  vec2 ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = p - i;
    f = f * f * (3.0 - 2.0 * f);
    return texture2D(uRuido, (i + f + 0.5) / 64.0).rg - 0.5;
  }

  float campo(vec2 p) {
    return texture2D(uCampo, clamp(p, 0.0, 1.0)).r * ${ALCANCE.toFixed(2)};
  }

  void main() {
    float largura = max(uEspessura * 0.01, fwidth(vUv.x) * 0.9);
    float vivo = 0.25 + 0.75 * uEnergia;
    float parado = campo(vUv);
    vec3 luz = uCor * (exp(-parado / 0.035) * 0.3 + exp(-parado / 0.1) * 0.16) * uBrilho * vivo;

    for (int k = 0; k < FIOS; k++) {
      float n = float(k);
      bool principal = k == 0;
      float t = uTempo * (1.0 + n * 0.19);
      vec2 p = vUv + uFase + n * 13.7;
      vec2 curva = ruido(p * 3.2 + vec2(t * 0.29, t * 0.21));
      vec2 onda = ruido(p * 9.0 + curva + vec2(t * 0.83, -t * 0.61));
      vec2 risco = ruido(p * 21.0 + vec2(t * 1.9, t * 1.3));
      vec2 desvio = (curva * 15.0 + onda * 7.0) * uOndulacao + risco * 3.4 * uEstalo;
      desvio *= 0.01 * uEnergia * (principal ? 0.6 : 0.75 + n * 0.3);

      float d = campo(vUv + desvio);
      float w = largura * (principal ? 1.0 : 0.6);
      float fio = exp(-d * d / (w * w * 0.6));
      float brasa = exp(-d / (w * 2.2));
      float visivel = principal ? 1.0 : clamp(0.45 + ruido(p * 4.0 + t * 0.21).x * 1.8, 0.0, 1.0) * uEnergia;
      visivel *= 1.0 - uTremor * 0.3 * (ruido(vec2(uTempo * 6.0, n * 2.3 + uFase)).x + 0.5) * uEnergia;
      luz += (mix(uCor, vec3(1.0), principal ? 0.6 : 0.2) * fio + uCor * brasa * 0.42) * visivel * (0.55 + 0.45 * uEnergia);
    }

    for (int k = 0; k < ${ARCOS}; k++) {
      float forca = uSaltos[k].y;
      if (forca < 0.01) continue;
      vec2 ab = uArcos[k].zw - uArcos[k].xy;
      float comprimento = max(length(ab), 0.01);
      vec2 rumo = ab / comprimento;
      vec2 rel = vUv - uArcos[k].xy;
      float s = dot(rel, rumo);
      float u = clamp(s / comprimento, 0.0, 1.0);
      float quebra = ruido(vec2(u * 7.0 + uSaltos[k].z, uTempo * 2.4)).x * 0.09 * uEstalo;
      float d = length(vec2(s - u * comprimento, dot(rel, vec2(-rumo.y, rumo.x)) - (uSaltos[k].x + quebra) * sin(3.1416 * u)));
      float w = largura * 0.8;
      luz += (mix(uCor, vec3(1.0), 0.8) * exp(-d * d / (w * w * 0.6)) + uCor * exp(-d / (w * 2.5)) * 0.5) * forca;
    }

    luz *= 1.0 + uTremor * 0.6 * ruido(vec2(uTempo * 2.1, uFase)).x * uEnergia;
    gl_FragColor = vec4((1.0 - exp(-luz * 1.35)) * uLuz, 1.0);
  }`;

// ---------- Peças ----------

// O que o tema precisa, feito uma vez: um campo por símbolo e um ruído para todos.
export function prepararEletricidade({ caminhos, margem }) {
  const semente = new Uint8Array(64 * 64 * 2).map(() => Math.random() * 256);
  const ruido = texturaDeDados(semente, 64, THREE.RGFormat);
  ruido.wrapS = ruido.wrapT = THREE.RepeatWrapping;
  const simbolos = Object.fromEntries(Object.entries(caminhos).map(([simbolo, caminho]) => {
    const { bytes, pontos } = medirTraco(caminho, margem);
    return [simbolo, { campo: texturaDeDados(bytes, LADO, THREE.RedFormat), pontos }];
  }));
  return {
    ruido,
    simbolos,
    dispose() { [ruido, ...Object.values(simbolos).map((s) => s.campo)].forEach((t) => t.dispose()); },
  };
}

// Camada de luz sobre a face de uma peça. fase: cada peça ondula no seu tempo.
export function criarTracoVivo(geometria, fase) {
  const uniforms = {
    uCampo: { value: null }, uRuido: { value: null }, uCor: { value: new THREE.Vector3() },
    uEnergia: { value: 0 }, uLuz: { value: 1 }, uTempo: { value: 0 }, uFase: { value: fase * 5.17 },
    uOndulacao: { value: 0 }, uEstalo: { value: 0 }, uEspessura: { value: 1 }, uTremor: { value: 0 }, uBrilho: { value: 1 },
    uArcos: { value: Array.from({ length: ARCOS }, () => new THREE.Vector4()) },
    uSaltos: { value: Array.from({ length: ARCOS }, () => new THREE.Vector3()) },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTICE, fragmentShader: FRAGMENTO, uniforms, defines: { FIOS: 3 },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const malha = new THREE.Mesh(geometria, material);
  malha.renderOrder = 1;
  const saltos = Array(ARCOS).fill(null);
  const cor = new THREE.Color();

  // Liga dois pontos próximos do traço, com uma barriga para um dos lados.
  function novoSalto(pontos, tempo) {
    const sortear = () => pontos[Math.floor(Math.random() * pontos.length)];
    const a = sortear();
    for (let tentativa = 0; tentativa < 12; tentativa++) {
      const b = sortear();
      const comprimento = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (comprimento < 0.08 || comprimento > 0.28) continue;
      const barriga = comprimento * (0.2 + Math.random() * 0.35) * (Math.random() < 0.5 ? -1 : 1);
      return { a, b, barriga, semente: Math.random() * 60, nasceu: tempo, vida: 0.35 + Math.random() * 0.45 };
    }
    return null;
  }

  return {
    malha,
    apagarSaltos() { saltos.fill(null); },
    // tempo e passo já na velocidade do tema.
    atualizar({ preparado, gosto, simbolo, corDoSimbolo, energia, luz, tempo, passo }) {
      const { campo, pontos } = preparado.simbolos[simbolo];
      cor.set(corDoSimbolo).getRGB(cor, THREE.SRGBColorSpace); // o shader mistura direto na cor da tela
      uniforms.uCampo.value = campo;
      uniforms.uRuido.value = preparado.ruido;
      uniforms.uCor.value.set(cor.r, cor.g, cor.b);
      uniforms.uEnergia.value = energia;
      uniforms.uLuz.value = luz;
      uniforms.uTempo.value = tempo % 1024;
      uniforms.uOndulacao.value = gosto.ondulacao;
      uniforms.uEstalo.value = gosto.estalo;
      uniforms.uEspessura.value = gosto.espessura;
      uniforms.uTremor.value = gosto.tremor;
      uniforms.uBrilho.value = gosto.brilho;
      if (material.defines.FIOS !== gosto.fios) {
        material.defines.FIOS = gosto.fios;
        material.needsUpdate = true;
      }
      saltos.forEach((atual, k) => {
        let salto = atual;
        if (salto && tempo - salto.nasceu > salto.vida) salto = null;
        // Com pouca energia quase não salta nada.
        if (!salto && Math.random() < passo * gosto.arcos * 1.8 * energia ** 3) salto = novoSalto(pontos, tempo);
        saltos[k] = salto;
        if (salto) uniforms.uArcos.value[k].set(...salto.a, ...salto.b);
        const forca = salto ? Math.sin(Math.PI * Math.min(1, (tempo - salto.nasceu) / salto.vida)) * energia : 0;
        uniforms.uSaltos.value[k].set(salto?.barriga ?? 0, forca, salto?.semente ?? 0);
      });
    },
  };
}
