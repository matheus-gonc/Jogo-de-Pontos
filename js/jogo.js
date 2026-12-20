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
  botaoTexto: document.getElementById('botao-texto'),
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
  girando: false,
  celulas: [],
};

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
      celula.setAttribute('role', 'gridcell');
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

// ---------- Desenho de uma célula ----------

function pintarCelula(celula, simbolo) {
  celula.innerHTML = svgDoSimbolo(simbolo);
  celula.dataset.simbolo = simbolo;
  celula.setAttribute('aria-label', simbolo === '#' ? 'Curinga #' : `${SIMBOLOS[simbolo].nome} ${simbolo}`);
}

function simboloAleatorio() {
  return LISTA_DE_SIMBOLOS[Math.floor(Math.random() * LISTA_DE_SIMBOLOS.length)];
}

// ---------- Sorteio ----------

function girar() {
  if (estado.girando) return;
  if (estado.rodada >= TOTAL_RODADAS) {
    reiniciar();
    return;
  }

  estado.girando = true;
  estado.rodada += 1;
  el.botao.disabled = true;
  el.rodadaAtual.textContent = estado.rodada;
  el.grade.classList.remove('resolvida');
  el.grade.classList.add('girando');
  limparDestaques();

  const matriz = gerarMatriz();

  if (reduzirMovimento.matches) {
    matriz.forEach((linha, i) => linha.forEach((s, j) => pintarCelula(estado.celulas[i][j], s)));
    resolverRodada(matriz);
    return;
  }

  // Cada coluna gira como um rolo e para da esquerda para a direita.
  const inicio = performance.now();
  const paradaDaColuna = (j) => 520 + j * 150;
  const paradas = new Array(COLUNAS).fill(false);
  let ultimoTroco = 0;

  function quadro(agora) {
    const decorrido = agora - inicio;
    const trocar = agora - ultimoTroco > 65;
    if (trocar) ultimoTroco = agora;

    for (let j = 0; j < COLUNAS; j++) {
      if (paradas[j]) continue;
      if (decorrido >= paradaDaColuna(j)) {
        paradas[j] = true;
        for (let i = 0; i < LINHAS; i++) {
          const celula = estado.celulas[i][j];
          pintarCelula(celula, matriz[i][j]);
          celula.classList.remove('rolando', 'vazia');
          celula.classList.add('parou');
        }
      } else if (trocar) {
        for (let i = 0; i < LINHAS; i++) {
          const celula = estado.celulas[i][j];
          celula.classList.add('rolando');
          celula.classList.remove('vazia', 'parou');
          pintarCelula(celula, simboloAleatorio());
        }
      }
    }

    if (paradas.every(Boolean)) {
      setTimeout(() => resolverRodada(matriz), 220);
    } else {
      requestAnimationFrame(quadro);
    }
  }
  requestAnimationFrame(quadro);
}

function resolverRodada(matriz) {
  const contagem = contarOcorrencias(matriz);
  const resultado = calcularPontuacaoRodada(contagem);
  const pontuaram = new Set(resultado.porLetra.filter((x) => x.faixa).map((x) => x.letra));

  // Destaque na grade.
  estado.celulas.flat().forEach((celula) => {
    celula.classList.remove('rolando', 'parou', 'vazia');
    const s = celula.dataset.simbolo;
    celula.classList.toggle('pontuou', pontuaram.has(s));
    celula.classList.toggle('curinga', s === '#');
  });
  el.grade.classList.remove('girando');
  el.grade.classList.add('resolvida');

  atualizarTabela(contagem, resultado);

  estado.pontos.push(resultado.total);
  el.placarValor.textContent = formatoPontos.format(resultado.total);
  el.placarValor.classList.toggle('zerado', resultado.total === 0);
  el.placarRotulo.textContent = `Pontos da rodada ${estado.rodada}`;
  atualizarHistorico();
  el.explicacao.textContent = explicar(resultado);

  if (estado.rodada >= TOTAL_RODADAS) {
    finalizarJogo();
  } else {
    el.botaoTexto.textContent = 'Girar';
  }

  estado.girando = false;
  el.botao.disabled = false;
  if (document.activeElement === document.body) el.botao.focus({ preventScroll: true });
}

function atualizarTabela(contagem, resultado) {
  resultado.porLetra.forEach((item) => {
    const linha = el.tabelaCorpo.querySelector(`tr[data-simbolo="${item.letra}"]`);
    linha.querySelector('.qtd').textContent = item.ocorrencia;
    linha.querySelector('.pontos').textContent = formatoPontos.format(item.pontos);
    linha.classList.toggle('acesa', Boolean(item.faixa));
    linha.querySelectorAll('[data-faixa]').forEach((td) => {
      td.classList.toggle('faixa-ativa', Number(td.dataset.faixa) === item.faixa);
    });
  });
  el.soma.textContent = formatoPontos.format(resultado.soma);
  el.qtdCuringa.textContent = resultado.curingas;
  el.multCuringa.textContent = `×${resultado.multiplicadorGlobal}`;
  el.linhaCuringa.classList.toggle('acesa', resultado.curingas > 0);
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
    li.style.setProperty('--preenchimento', `${(pontos / maior) * 100}%`);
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

function finalizarJogo() {
  const total = estado.pontos.reduce((a, b) => a + b, 0);
  const melhor = Math.max(...estado.pontos);
  const rodadaMelhor = estado.pontos.indexOf(melhor) + 1;
  el.placarRotulo.textContent = 'Pontuação final';
  el.placarValor.textContent = formatoPontos.format(total);
  el.placarValor.classList.toggle('zerado', total === 0);
  el.botaoTexto.textContent = 'Jogar de novo';
  el.explicacao.textContent = melhor > 0
    ? `Fim das 10 rodadas. Sua melhor foi a rodada ${rodadaMelhor}, com ${formatoPontos.format(melhor)} pontos.`
    : 'Fim das 10 rodadas. Nenhuma rodada pontuou desta vez.';
  document.body.classList.add('fim-de-jogo');
}

function limparDestaques() {
  estado.celulas.flat().forEach((c) => c.classList.remove('pontuou', 'curinga', 'isolada', 'apagada'));
}

function reiniciar() {
  estado.rodada = 0;
  estado.pontos = [];
  document.body.classList.remove('fim-de-jogo');
  el.rodadaAtual.textContent = '0';
  el.placarRotulo.textContent = 'Pontos da rodada';
  el.placarValor.textContent = '0,00';
  el.placarValor.classList.remove('zerado');
  el.botaoTexto.textContent = 'Girar';
  el.explicacao.textContent = 'Novo jogo. Aperte Girar, Enter ou espaço para sortear a primeira grade.';
  el.grade.classList.remove('resolvida', 'girando');
  montarGrade();
  montarTabela();
  montarHistorico();
  el.soma.textContent = '0,00';
  el.qtdCuringa.textContent = '0';
  el.multCuringa.textContent = '×1';
  el.totalRodada.textContent = '0,00';
  el.linhaCuringa.classList.remove('acesa');
  el.totalGeral.textContent = '0,00';
  el.botao.focus({ preventScroll: true });
}

// ---------- Isolar um símbolo na grade ----------

function isolar(simbolo) {
  if (!el.grade.classList.contains('resolvida')) return;
  el.grade.classList.add('isolando');
  estado.celulas.flat().forEach((c) => c.classList.toggle('isolada', c.dataset.simbolo === simbolo));
}

function soltar() {
  el.grade.classList.remove('isolando');
  estado.celulas.flat().forEach((c) => c.classList.remove('isolada'));
}

function ligarIsolamento(container) {
  container.addEventListener('pointerover', (e) => {
    const linha = e.target.closest('tr[data-simbolo]');
    if (linha) isolar(linha.dataset.simbolo);
  });
  container.addEventListener('pointerleave', soltar);
  container.addEventListener('focusin', (e) => {
    const linha = e.target.closest('tr[data-simbolo]');
    if (linha) isolar(linha.dataset.simbolo);
  });
  container.addEventListener('focusout', soltar);
}

// ---------- Teclado ----------

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.repeat) return;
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
