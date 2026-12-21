// Interface do jogo: sorteio animado, tabela explicada e histórico.

const formatoPontos = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatoMult = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

const el = {
  grade: document.getElementById('grade'),
  rodadaAtual: document.getElementById('rodada-atual'),
  placarRotulo: document.getElementById('placar-rotulo'),
  placarValor: document.getElementById('placar-valor'),
  botao: document.getElementById('botao-girar'),
  botaoRotulos: document.getElementById('botao-rotulos'),
  medalhao: document.getElementById('medalhao'),
  placarMult: document.getElementById('placar-mult'),
  explicacao: document.getElementById('explicacao'),
  tabelaCorpo: document.getElementById('tabela-corpo'),
  soma: document.getElementById('soma'),
  qtdCuringa: document.getElementById('qtd-curinga'),
  multCuringa: document.getElementById('mult-curinga'),
  totalRodada: document.getElementById('total-rodada'),
  linhaCuringa: document.getElementById('linha-curinga'),
  iconeCuringa: document.getElementById('icone-curinga'),
  totalGeral: document.getElementById('total-geral'),
  faixas: document.getElementById('faixas'),
};

const estado = {
  rodada: 0,
  pontos: [],
  // 'parado', 'girando' ou 'resolvendo'. Só descreve a animação em curso:
  // os pontos já estão decididos e guardados assim que o botão é apertado.
  fase: 'parado',
  celulas: [],
};

let relevo = null; // tabuleiro 3D, quando o navegador permite
let regencia = null; // linha do tempo da rodada atual (GSAP)
const placar = { valor: 0 };

// ---------- Montagem inicial ----------

function montarGrade() {
  el.grade.innerHTML = '';
  estado.celulas = [];
  for (let i = 0; i < LINHAS; i++) {
    const linha = document.createElement('div');
    linha.className = 'grade-linha';
    linha.setAttribute('role', 'row');
    const celulasDaLinha = [];
    for (let j = 0; j < COLUNAS; j++) {
      const celula = document.createElement('div');
      celula.className = 'celula vazia';
      celula.setAttribute('role', 'cell');
      celula.setAttribute('aria-label', 'Vazia');
      celula.style.setProperty('--coluna', j);
      linha.appendChild(celula);
      celulasDaLinha.push(celula);
    }
    el.grade.appendChild(linha);
    estado.celulas.push(celulasDaLinha);
  }
}

function montarTabela() {
  // Do maior para o menor valor, como numa tabela de pagamentos.
  const letras = Object.keys(TABELA_LETRAS).reverse();
  el.tabelaCorpo.innerHTML = letras.map((letra) => {
    const [m5, m6, m7] = TABELA_LETRAS[letra];
    return `
      <tr tabindex="0" data-simbolo="${letra}">
        <th scope="row" class="col-simbolo">
          <span class="nome-simbolo">${svgDoSimbolo(letra, 'motivo motivo-pequeno')}
            <span><span class="nome-texto">${SIMBOLOS[letra].nome} </span><span class="letra">${letra}</span></span>
          </span>
        </th>
        <td data-numero data-faixa="5">${formatoMult.format(m5)}</td>
        <td data-numero data-faixa="6">${formatoMult.format(m6)}</td>
        <td data-numero data-faixa="7">${formatoMult.format(m7)}</td>
        <td data-numero class="qtd">0</td>
        <td data-numero class="pontos">0,00</td>
      </tr>`;
  }).join('');
  el.iconeCuringa.innerHTML = svgDoSimbolo('#', 'motivo motivo-pequeno');
}

function montarHistorico() {
  el.faixas.innerHTML = '';
  for (let r = 1; r <= TOTAL_RODADAS; r++) {
    const li = document.createElement('li');
    li.className = 'faixa vazia';
    li.innerHTML = `<span class="faixa-numero">${r}</span><span class="faixa-pontos">&nbsp;</span>`;
    el.faixas.appendChild(li);
  }
}

function esvaziarGrade() {
  estado.celulas.flat().forEach((celula) => {
    celula.className = 'celula vazia';
    celula.innerHTML = '';
    celula.setAttribute('aria-label', 'Vazia');
    delete celula.dataset.simbolo;
  });
  if (relevo) {
    relevo.pintar(null);
    animarRelevo(() => 'repouso');
  }
}

// ---------- Desenho de uma célula ----------

function pintarCelula(celula, simbolo) {
  celula.innerHTML = svgDoSimbolo(simbolo);
  celula.dataset.simbolo = simbolo;
  celula.setAttribute('aria-label', simbolo === '#' ? 'Curinga #' : `${SIMBOLOS[simbolo].nome} ${simbolo}`);
}

function simboloAleatorio() {
  return LISTA_DE_SIMBOLOS[Math.floor(Math.random() * LISTA_DE_SIMBOLOS.length)];
}

// ---------- Botão ----------

function rotularBotao(nome) {
  for (const rotulo of el.botaoRotulos.children) {
    const ativo = rotulo.dataset.rotulo === nome;
    rotulo.classList.toggle('ativo', ativo);
    if (ativo) rotulo.removeAttribute('aria-hidden');
    else rotulo.setAttribute('aria-hidden', 'true');
  }
}

// ---------- Sorteio ----------

function girar() {
  // Apertar durante o giro faz as colunas pararem logo.
  if (estado.fase === 'girando') {
    regencia.timeScale(6);
    return;
  }
  // Apertar durante a contagem mostra o resultado e já segue o jogo.
  if (estado.fase === 'resolvendo') {
    const eraUltima = estado.rodada >= TOTAL_RODADAS;
    regencia.progress(1);
    if (eraUltima) return;
  }
  if (estado.rodada >= TOTAL_RODADAS) {
    reiniciar();
    return;
  }

  soltar();
  estado.fase = 'girando';
  estado.rodada += 1;
  el.rodadaAtual.textContent = estado.rodada;
  el.grade.classList.remove('resolvida');
  limparDestaques();
  rotularBotao('parar');
  el.placarMult.textContent = '';

  const matriz = gerarMatriz();
  const resultado = calcularPontuacaoRodada(contarOcorrencias(matriz));
  estado.pontos.push(resultado.total);

  regencia = relevo ? relevo.sortear(matriz) : sortearNoHtml(matriz);
  regencia.eventCallback('onComplete', () => resolverRodada(matriz, resultado));
  if (reduzirMovimento.matches) regencia.progress(1);
}

// Plano B sem WebGL: as células trocam de motivo e param coluna por coluna.
function sortearNoHtml(matriz) {
  const tl = gsap.timeline();
  for (let j = 0; j < COLUNAS; j++) {
    const coluna = estado.celulas.map((linha) => linha[j]);
    const duracao = 0.52 + j * 0.15;
    const troca = { n: 0 };
    let ultima = -1;
    tl.to(troca, {
      n: Math.floor(duracao / 0.065),
      duration: duracao,
      ease: 'none',
      onUpdate() {
        const n = Math.floor(troca.n);
        if (n === ultima) return;
        ultima = n;
        coluna.forEach((celula) => {
          celula.classList.add('rolando');
          celula.classList.remove('vazia', 'parou');
          pintarCelula(celula, simboloAleatorio());
        });
      },
      onComplete() {
        coluna.forEach((celula, i) => {
          pintarCelula(celula, matriz[i][j]);
          celula.classList.remove('rolando');
          celula.classList.add('parou');
        });
      },
    }, 0);
  }
  return tl;
}

// ---------- Resultado ----------

function estadoDaPeca(simbolo, pontuaram) {
  if (pontuaram.has(simbolo)) return 'pontuou';
  return simbolo === '#' ? 'curinga' : 'apagada';
}

// Causa e efeito: cada símbolo que pontua sobe junto com a sua linha da tabela,
// a soma cresce, e só então o curinga entra e multiplica.
function resolverRodada(matriz, resultado) {
  estado.fase = 'resolvendo';
  const vencedores = resultado.porLetra.filter((x) => x.faixa);
  const pontuaram = new Set(vencedores.map((x) => x.letra));
  const multiplica = resultado.curingas > 0 && resultado.soma > 0;

  estado.celulas.forEach((linha, i) => linha.forEach((celula, j) => {
    const s = matriz[i][j];
    if (celula.dataset.simbolo !== s) pintarCelula(celula, s);
    celula.classList.remove('rolando', 'parou', 'vazia');
    celula.classList.toggle('pontuou', pontuaram.has(s));
    celula.classList.toggle('curinga', s === '#');
  }));
  el.grade.classList.add('resolvida');

  escreverTabela(resultado);
  el.placarRotulo.textContent = `Pontos da rodada ${estado.rodada}`;
  el.explicacao.textContent = explicar(resultado);
  rotularBotao(estado.rodada >= TOTAL_RODADAS ? 'novo' : 'girar');

  const tl = gsap.timeline({ onComplete: () => { estado.fase = 'parado'; ativarRelevo(); } });
  regencia = tl;

  if (relevo) relevo.mudar(tl, (p) => !pontuaram.has(p.simbolo) && (p.simbolo !== '#' || !multiplica), (p) => estadoDaPeca(p.simbolo, pontuaram));

  // O placar parte do zero a cada rodada.
  placar.valor = 0;
  mostrarPlacar();
  el.placarValor.classList.toggle('zerado', resultado.total === 0);

  let agora = 0.04;
  let parcial = 0;
  for (const item of vencedores) {
    parcial += item.pontos;
    if (relevo) relevo.mudar(tl, (p) => p.simbolo === item.letra, 'pontuou', { em: agora, duracao: 0.34, intervalo: 0.018, curva: 'back.out(1.6)' });
    tl.call(acenderLinha, [item], agora);
    contarAte(tl, parcial, agora, 0.3);
    agora += 0.22;
  }

  if (multiplica) {
    agora += 0.2;
    if (relevo) relevo.mudar(tl, (p) => p.simbolo === '#', 'curinga', { em: agora, duracao: 0.34, intervalo: 0.03, curva: 'back.out(1.6)' });
    tl.call(() => {
      el.placarMult.textContent = `×${resultado.multiplicadorGlobal}`;
      el.linhaCuringa.classList.add('acesa');
    }, null, agora);
    tl.fromTo(el.placarMult, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.6)', immediateRender: false }, agora);
    contarAte(tl, resultado.total, agora + 0.12, 0.45);
  } else if (resultado.curingas > 0) {
    tl.call(() => el.linhaCuringa.classList.add('acesa'), null, agora);
  }
  tl.call(atualizarHistorico, null, '>');

  if (estado.rodada >= TOTAL_RODADAS) finalizarJogo(tl);
  if (reduzirMovimento.matches) tl.progress(1);
}

function mostrarPlacar() {
  el.placarValor.textContent = formatoPontos.format(placar.valor);
}

function contarAte(tl, valor, em, duracao) {
  tl.to(placar, { valor, duration: duracao, ease: 'power2.out', onUpdate: mostrarPlacar }, em);
}

function acenderLinha(item) {
  const linha = el.tabelaCorpo.querySelector(`tr[data-simbolo="${item.letra}"]`);
  linha.classList.add('acesa');
  linha.querySelector(`[data-faixa="${item.faixa}"]`).classList.add('faixa-ativa');
}

function apagarTabela() {
  el.tabelaCorpo.querySelectorAll('.acesa, .faixa-ativa').forEach((e) => e.classList.remove('acesa', 'faixa-ativa'));
  el.linhaCuringa.classList.remove('acesa');
}

function escreverTabela(resultado) {
  apagarTabela();
  resultado.porLetra.forEach((item) => {
    const linha = el.tabelaCorpo.querySelector(`tr[data-simbolo="${item.letra}"]`);
    linha.querySelector('.qtd').textContent = item.ocorrencia;
    linha.querySelector('.pontos').textContent = formatoPontos.format(item.pontos);
  });
  el.soma.textContent = formatoPontos.format(resultado.soma);
  el.qtdCuringa.textContent = resultado.curingas;
  el.multCuringa.textContent = `×${resultado.multiplicadorGlobal}`;
  el.totalRodada.textContent = formatoPontos.format(resultado.total);
}

function atualizarHistorico() {
  const maior = Math.max(...estado.pontos, 1);
  [...el.faixas.children].forEach((li, indice) => {
    const pontos = estado.pontos[indice];
    if (pontos === undefined) {
      li.className = 'faixa vazia';
      li.querySelector('.faixa-pontos').innerHTML = '&nbsp;';
      li.style.removeProperty('--preenchimento');
      return;
    }
    li.className = 'faixa';
    if (indice === estado.pontos.length - 1) li.classList.add('recente');
    li.querySelector('.faixa-pontos').textContent = formatoPontos.format(pontos);
    li.style.setProperty('--preenchimento', pontos / maior);
  });
  el.totalGeral.textContent = formatoPontos.format(estado.pontos.reduce((a, b) => a + b, 0));
}

function explicar(resultado) {
  const vencedores = resultado.porLetra.filter((x) => x.faixa);
  if (vencedores.length === 0) {
    return 'Nenhum símbolo apareceu 5 vezes. Rodada sem pontos.';
  }
  const partes = vencedores.map((x) =>
    `${SIMBOLOS[x.letra].nome} apareceu ${x.ocorrencia} vezes e vale ${formatoPontos.format(x.pontos)}`);
  let frase = `${partes.join('; ')}.`;
  if (resultado.curingas > 0) {
    const sujeito = resultado.curingas === 1 ? '1 curinga multiplica' : `${resultado.curingas} curingas multiplicam`;
    frase += ` ${sujeito} a soma por ${resultado.multiplicadorGlobal}.`;
  }
  return frase;
}

function finalizarJogo(tl) {
  const total = estado.pontos.reduce((a, b) => a + b, 0);
  const melhor = Math.max(...estado.pontos);
  const rodadaMelhor = estado.pontos.indexOf(melhor) + 1;

  // Um respiro para ler a última rodada antes do total.
  tl.call(() => {
    el.placarRotulo.textContent = 'Pontuação final';
    el.placarMult.textContent = '';
    el.placarValor.classList.toggle('zerado', total === 0);
    el.explicacao.textContent = melhor > 0
      ? `Fim das 10 rodadas. Sua melhor foi a rodada ${rodadaMelhor}, com ${formatoPontos.format(melhor)} pontos.`
      : 'Fim das 10 rodadas. Nenhuma rodada pontuou desta vez.';
    document.body.classList.add('fim-de-jogo');
  }, null, '+=0.9');
  tl.addLabel('final');
  if (relevo) relevo.onda(tl, tl.labels.final);
  contarAte(tl, total, 'final', 0.8);
}

function limparDestaques() {
  estado.celulas.flat().forEach((c) => c.classList.remove('pontuou', 'curinga', 'isolada', 'apagada'));
}

function reiniciar() {
  soltar();
  estado.rodada = 0;
  estado.pontos = [];
  document.body.classList.remove('fim-de-jogo');
  el.rodadaAtual.textContent = '0';
  el.placarRotulo.textContent = 'Pontos da rodada';
  placar.valor = 0;
  mostrarPlacar();
  el.placarMult.textContent = '';
  el.placarValor.classList.remove('zerado');
  rotularBotao('girar');
  el.explicacao.textContent = 'Novo jogo. Aperte Girar, Enter ou espaço para sortear a primeira grade.';
  el.grade.classList.remove('resolvida');
  esvaziarGrade();
  montarTabela();
  montarHistorico();
  el.soma.textContent = '0,00';
  el.qtdCuringa.textContent = '0';
  el.multCuringa.textContent = '×1';
  el.totalRodada.textContent = '0,00';
  apagarTabela();
  el.totalGeral.textContent = '0,00';
  el.botao.focus({ preventScroll: true });
}

// ---------- Isolar um símbolo na grade ----------

function animarRelevo(estadoDe) {
  const tl = gsap.timeline();
  relevo.mudar(tl, () => true, estadoDe, { duracao: 0.2 });
  if (reduzirMovimento.matches) tl.progress(1);
}

function isolar(simbolo) {
  if (estado.fase !== 'parado' || !el.grade.classList.contains('resolvida')) return;
  if (estado.isolado === simbolo) return;
  estado.isolado = simbolo;
  el.grade.classList.add('isolando');
  estado.celulas.flat().forEach((c) => c.classList.toggle('isolada', c.dataset.simbolo === simbolo));
  document.querySelectorAll('#tabela tr[data-simbolo]').forEach((tr) => tr.classList.toggle('apontada', tr.dataset.simbolo === simbolo));
  if (relevo) animarRelevo((p) => (p.simbolo === simbolo ? 'isolada' : 'oculta'));
}

function soltar() {
  if (!estado.isolado) return;
  estado.isolado = null;
  el.grade.classList.remove('isolando');
  estado.celulas.flat().forEach((c) => c.classList.remove('isolada'));
  document.querySelectorAll('.apontada').forEach((tr) => tr.classList.remove('apontada'));
  if (relevo) {
    const pontuaram = new Set(estado.celulas.flat().filter((c) => c.classList.contains('pontuou')).map((c) => c.dataset.simbolo));
    animarRelevo((p) => estadoDaPeca(p.simbolo, pontuaram));
  }
}

// Funciona nos dois sentidos: da linha da tabela para a grade e da peça para a tabela.
function ligarIsolamento(container) {
  const apontar = (e) => {
    const alvo = e.target.closest('[data-simbolo]');
    if (alvo) isolar(alvo.dataset.simbolo);
  };
  container.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') apontar(e); });
  container.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') soltar(); });
  container.addEventListener('click', apontar);
  container.addEventListener('focusin', apontar);
  container.addEventListener('focusout', soltar);
}

// No toque, tocar fora solta.
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('[data-simbolo]')) soltar();
});

// ---------- Teclado ----------

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  // Segurar a tecla não dispara várias rodadas.
  if (e.repeat) {
    if (e.target === el.botao) e.preventDefault();
    return;
  }
  // O próprio botão já responde a Enter/espaço quando focado.
  if (e.target === el.botao) return;
  const alvo = e.target;
  if (alvo instanceof HTMLElement && alvo.matches('a, input, textarea, select, button')) return;
  e.preventDefault();
  girar();
});

el.botao.addEventListener('click', girar);

// ---------- Início ----------

montarGrade();
montarTabela();
montarHistorico();
ligarIsolamento(document.getElementById('tabela'));
ligarIsolamento(el.grade);

// ---------- Relevo 3D ----------

// O jogo já funciona em HTML; o relevo entra quando fica pronto, entre rodadas.
let relevoPronto = null;

function ativarRelevo() {
  if (relevo || !relevoPronto || estado.fase !== 'parado') return;
  relevo = relevoPronto;
  if (estado.rodada > 0) {
    relevo.pintar(estado.celulas.map((linha) => linha.map((c) => c.dataset.simbolo)));
    const pontuaram = new Set(estado.celulas.flat().filter((c) => c.classList.contains('pontuou')).map((c) => c.dataset.simbolo));
    animarRelevo((p) => estadoDaPeca(p.simbolo, pontuaram));
  }
  el.medalhao.classList.add('com-relevo');
}

window.addEventListener('DOMContentLoaded', async () => {
  try {
    relevoPronto = await criarTabuleiro3D({
      medalhao: el.medalhao,
      celulas: estado.celulas,
      aoPerder() {
        // Placa de vídeo reiniciou: volta para a grade em HTML.
        if (estado.fase !== 'parado') regencia.progress(1);
        relevo = null;
        relevoPronto = null;
        el.medalhao.classList.remove('com-relevo');
      },
    });
  } catch (erro) {
    console.warn('Relevo 3D indisponível, usando a grade em HTML.', erro);
  }
  ativarRelevo();
});
