// Motor do jogo: sorteio animado, tabela explicada, histórico e recordes.
// Fica fora do React de propósito: girar() conclui a animação com progress(1) e lê o
// estado logo em seguida. O React monta a página uma vez; o que muda aqui, ele não redesenha.

import { gsap } from 'gsap';
import { criarEfeitos } from './efeitos.js';
import { formatoMult, formatoPontos } from './formato.js';
import { criarPaineis } from './paineis.js';
import { emCentavos, ehPrimeiroJogo, lerRecordes, registrarRecorde } from './recordes.js';
import { COLUNAS, TOTAL_RODADAS, VALOR_CURINGA, calcularPontuacaoRodada, contarOcorrencias } from './regras.js';
import { NOMES, simboloAleatorio, svgDoSimbolo } from './simbolos.js';

// A partir deste total a rodada é rara (cerca de 5% delas) e acende o neon.
const PONTOS_RODADA_RARA = 1050;

// Números que saem das peças: surgem quando a peça já subiu, ficam parados para
// serem lidos e voam. O placar só conta quando eles chegam.
const PONTOS_VOO = { subida: 0.2, pausa: 0.35, voo: 0.65, contagem: 0.3, intervalo: 0.45 };

// Tempo de voo de cada curinga; com muitos, a sequência toda cabe no limite.
const VOO_CURINGA = 0.55;
const VOO_CURINGAS_TOTAL = 2.4;

// sortear devolve a grade da rodada: 5 linhas de 6 símbolos.
// aoTrocarTema é chamado na hora em que um tema pedido por trocarTema() entra na tela.
export function iniciarMotor({ sortear, tema: temaInicial, aoTrocarTema }) {
  const controle = new AbortController();
  const { signal } = controle;
  const {
    darTranco, criarVoo, voar, limparVoos, saltarCelula, ondaNoHtml, acompanharNeon, acenderNeon,
    destruir: destruirEfeitos,
  } = criarEfeitos();
  const { fecharPainel, fecharPainelSeFora } = criarPaineis(signal);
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
    totalGeral: document.getElementById('total-geral'),
    totalPlacar: document.getElementById('total-placar'),
    faixas: document.getElementById('faixas'),
    placarNumero: document.querySelector('.placar-numero'),
    recordes: {
      total: document.getElementById('recorde-total'),
      rodada: document.getElementById('recorde-rodada'),
    },
  };

  const estado = {
    rodada: 0,
    pontos: [],
    // 'parado', 'girando' ou 'resolvendo'. Só descreve a animação em curso:
    // os pontos já estão decididos e guardados assim que o botão é apertado.
    fase: 'parado',
    celulas: [...el.grade.children].map((linha) => [...linha.children]),
    isolado: null,
  };

  let relevo = null; // tabuleiro 3D, quando o navegador permite
  let tema = temaInicial;
  let temaPedido = null; // o último pedido, talvez ainda preparando as texturas
  let temaPendente = null; // pronto, à espera do fim da rodada
  let regencia = null; // linha do tempo da rodada atual (GSAP)
  const placar = { valor: 0 };

  // ---------- Montagem inicial ----------

  // O React já montou as células, a tabela e as faixas.
  function zerarTabela() {
    apagarTabela();
    el.tabelaCorpo.querySelectorAll('.qtd, .pontos').forEach((e) => { e.textContent = '0'; });
    el.soma.textContent = '0,00';
    el.qtdCuringa.textContent = '0';
    el.multCuringa.textContent = '×1';
    el.totalRodada.textContent = '0,00';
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
    celula.innerHTML = svgDoSimbolo(tema, simbolo);
    celula.dataset.simbolo = simbolo;
    celula.setAttribute('aria-label', simbolo === '#' ? 'Curinga' : NOMES[simbolo]);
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
    fecharPainel(el.botao);
    // Apertar durante o giro faz as colunas pararem logo.
    if (estado.fase === 'girando') {
      regencia.timeScale(6);
      return;
    }
    // Apertar durante a contagem mostra o resultado e já segue o jogo.
    if (estado.fase === 'resolvendo') {
      // Na última rodada, "Pular" só conclui; "Jogar de novo" já recomeça.
      const soPular = estado.rodada >= TOTAL_RODADAS && !document.body.classList.contains('fim-de-jogo');
      regencia.progress(1);
      if (soPular) return;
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
    apagarDestaqueDosRecordes();
    rotularBotao('parar');
    el.placarMult.textContent = '';

    const matriz = sortear();
    const resultado = calcularPontuacaoRodada(contarOcorrencias(matriz));
    estado.pontos.push(resultado.total);
    const primeiroJogo = ehPrimeiroJogo(); // antes de salvar: a rodada 10 já grava o total
    const novaMaiorRodada = registrarRecorde('rodada', resultado.total);
    const recorde = {
      primeiroJogo,
      rodada: novaMaiorRodada && !primeiroJogo,
      total: estado.rodada >= TOTAL_RODADAS && registrarRecorde('total', totalDoJogo()),
    };

    regencia = relevo ? relevo.sortear(matriz) : sortearNoHtml(matriz);
    for (let j = 0; j < COLUNAS; j++) darTranco(regencia, regencia.labels[`parada${j}`]);
    regencia.eventCallback('onComplete', () => resolverRodada(matriz, resultado, recorde));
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
      tl.addLabel(`parada${j}`, duracao);
    }
    return tl;
  }

  // ---------- Resultado ----------

  function estadoDaPeca(simbolo, pontuaram) {
    if (pontuaram.has(simbolo)) return 'pontuou';
    return simbolo === '#' ? 'curinga' : 'apagada';
  }

  // Onde a peça está no medalhão, ou null sem WebGL.
  function contornoDaPeca({ i, j }) {
    return relevo ? relevo.contorno(i, j) : null;
  }

  // Centro da peça na janela, para os voos partirem dela.
  function centroDaPeca({ i, j }) {
    const contorno = contornoDaPeca({ i, j });
    if (contorno) {
      const caixa = el.medalhao.getBoundingClientRect();
      return { x: caixa.left + el.medalhao.clientLeft + contorno.x, y: caixa.top + el.medalhao.clientTop + contorno.y };
    }
    const caixa = estado.celulas[i][j].getBoundingClientRect();
    return { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2 };
  }

  // Número mais largo que a peça: colunas vizinhas alternam a altura para não se cobrirem.
  function partidaDoNumero(numero, peca) {
    const ponto = centroDaPeca(peca);
    if (numero.offsetWidth > estado.celulas[peca.i][peca.j].offsetWidth) {
      ponto.y += (peca.j % 2 ? 0.55 : -0.55) * numero.offsetHeight;
    }
    return ponto;
  }

  function pontoDoPlacar() {
    const caixa = el.placarValor.getBoundingClientRect();
    return { x: caixa.left + caixa.height, y: caixa.top + caixa.height / 2 };
  }

  function pontoDoMultiplicador() {
    const rotulo = el.placarRotulo.parentElement.getBoundingClientRect();
    return { x: el.placarMult.getBoundingClientRect().left + 18, y: rotulo.top + rotulo.height / 2 };
  }

  function mostrarMultiplicador(valor) {
    el.placarMult.textContent = `×${valor}`;
    el.multCuringa.textContent = `×${valor}`;
    el.linhaCuringa.classList.add('acesa');
  }

  // Causa e efeito: cada símbolo que pontua sobe e manda seus pontos ao placar junto
  // com a sua linha da tabela; depois os curingas voam, um por vez, e multiplicam.
  function resolverRodada(matriz, resultado, recorde) {
    estado.fase = 'resolvendo';
    const semMovimento = reduzirMovimento.matches;
    const total = emCentavos(resultado.total);
    const vencedores = resultado.porLetra.filter((x) => x.faixa);
    const pontuaram = new Set(vencedores.map((x) => x.letra));
    const multiplica = resultado.curingas > 0 && resultado.soma > 0;
    const pecas = matriz.flatMap((linha, i) => linha.map((simbolo, j) => ({ i, j, simbolo })));

    estado.celulas.forEach((linha, i) => linha.forEach((celula, j) => {
      const s = matriz[i][j];
      if (celula.dataset.simbolo !== s) pintarCelula(celula, s);
      celula.classList.remove('rolando', 'parou', 'vazia');
      celula.classList.toggle('pontuou', pontuaram.has(s));
      celula.classList.toggle('curinga', s === '#');
    }));
    el.grade.classList.add('resolvida');

    prepararTabela(resultado);
    el.placarRotulo.textContent = `Pontos da rodada ${estado.rodada}`;
    el.explicacao.textContent = '';
    rotularBotao(estado.rodada >= TOTAL_RODADAS ? 'pular' : 'girar');

    const tl = gsap.timeline({ onComplete: () => { limparVoos(); estado.fase = 'parado'; aplicarTemaPendente(); ativarRelevo(); } });
    regencia = tl;

    if (relevo) relevo.mudar(tl, (p) => !pontuaram.has(p.simbolo) && (p.simbolo !== '#' || !multiplica), (p) => estadoDaPeca(p.simbolo, pontuaram));

    // O placar parte do zero a cada rodada.
    placar.valor = 0;
    mostrarPlacar();
    el.placarValor.classList.toggle('zerado', total === 0);

    // Conta e anota o instante exato em que o placar cruza a marca da rodada rara.
    let contado = 0;
    let cruzou = null;
    const contar = (valor, em, duracao) => {
      if (cruzou === null && valor >= PONTOS_RODADA_RARA) {
        const fracao = (PONTOS_RODADA_RARA - contado) / (valor - contado);
        cruzou = em + duracao * (1 - Math.cbrt(1 - fracao)); // inverso de power2.out
      }
      contarAte(tl, valor, em, duracao);
      contado = valor;
    };

    let agora = 0.04;
    let fim = agora;
    let parcial = 0;
    for (const item of vencedores) {
      const daLetra = pecas.filter((p) => p.simbolo === item.letra);
      parcial += item.pontos;
      if (relevo) relevo.mudar(tl, (p) => p.simbolo === item.letra, 'pontuou', { em: agora, duracao: 0.34, intervalo: Math.min(0.018, 0.12 / daLetra.length), curva: 'back.out(1.6)' });
      if (!semMovimento) {
        // Cada peça vale o multiplicador da faixa: somadas, dão os pontos da linha.
        // No caminho elas se fundem: só o último número segue inteiro até o placar.
        daLetra.forEach((peca, n) => {
          const numero = criarVoo('voo-pontos', `+${formatoMult.format(item.multiplicador)}`, item.letra);
          voar(tl, numero, {
            em: agora + PONTOS_VOO.subida,
            pausa: PONTOS_VOO.pausa,
            duracao: PONTOS_VOO.voo,
            origem: () => partidaDoNumero(numero, peca),
            destino: pontoDoPlacar,
            escalaFinal: 0.85,
            some: n === daLetra.length - 1 ? undefined : [0.2, 0.6],
          });
        });
      }
      tl.call(acenderLinha, [item], agora);
      const chegada = agora + PONTOS_VOO.subida + PONTOS_VOO.pausa + PONTOS_VOO.voo;
      contar(emCentavos(parcial), chegada, PONTOS_VOO.contagem);
      fim = chegada + PONTOS_VOO.contagem;
      tl.call(escreverPontosDaLinha, [item], fim);
      agora += PONTOS_VOO.intervalo;
    }
    tl.call(() => { el.soma.textContent = formatoPontos.format(resultado.soma); }, null, fim);

    if (multiplica) {
      agora = fim + 0.12;
      const curingas = pecas.filter((p) => p.simbolo === '#');
      const voo = Math.min(VOO_CURINGA, VOO_CURINGAS_TOTAL / curingas.length);
      curingas.forEach((peca, n) => {
        if (relevo) relevo.pulsar(tl, peca.i, peca.j, agora);
        else if (!semMovimento) saltarCelula(tl, estado.celulas[peca.i][peca.j], agora);
        if (!semMovimento) {
          const copia = criarVoo('voo-curinga', svgDoSimbolo(tema, '#'), '#');
          voar(tl, copia, {
            em: agora, duracao: voo, origem: () => centroDaPeca(peca), destino: pontoDoMultiplicador, escalaFinal: 0.35,
            aoMedir: () => { copia.style.width = `${estado.celulas[peca.i][peca.j].offsetWidth}px`; },
          });
        }
        agora += voo;
        tl.call(mostrarMultiplicador, [VALOR_CURINGA * (n + 1)], agora);
        const batida = Math.min(0.2, voo * 0.9);
        tl.fromTo(el.placarMult, { scale: 1.3 }, { scale: 1, duration: batida, ease: 'power2.out', immediateRender: false }, agora);
        tl.fromTo(el.placarNumero, { scale: 1.025 }, { scale: 1, duration: batida, ease: 'power2.out', immediateRender: false }, agora);
      });
      contar(total, agora + 0.15, 0.6);
      fim = agora + 0.75;
    } else if (resultado.curingas > 0) {
      tl.call(() => {
        el.multCuringa.textContent = `×${resultado.multiplicadorGlobal}`;
        el.linhaCuringa.classList.add('acesa');
      }, null, agora);
    }

    tl.call(() => {
      el.totalRodada.textContent = formatoPontos.format(total);
      escreverExplicacao(explicar(resultado), recorde.rodada && 'Novo recorde de rodada');
      atualizarHistorico();
      if (!recorde.primeiroJogo) mostrarRecorde('rodada', recorde.rodada);
    }, null, fim);

    // Sem movimento, tudo até aqui aparece de uma vez; só o brilho leva tempo.
    const resolvido = tl.duration();
    if (cruzou !== null) {
      acenderNeon(tl, semMovimento ? resolvido : cruzou, {
        pecas: pecas.filter((p) => pontuaram.has(p.simbolo)), medirPeca: contornoDaPeca, semMovimento,
      });
    }
    if (recorde.rodada && !semMovimento) fazerOnda(tl, fim + 0.1);

    if (estado.rodada >= TOTAL_RODADAS) finalizarJogo(tl, recorde, semMovimento);
    if (semMovimento) tl.time(resolvido);
  }

  function fazerOnda(tl, em) {
    if (relevo) relevo.onda(tl, em);
    else ondaNoHtml(tl, estado.celulas, em);
  }

  function escreverExplicacao(texto, recorde) {
    el.explicacao.scrollTop = 0; // no celular o texto longo rola
    el.explicacao.innerHTML = recorde ? `<strong class="aviso-recorde">${recorde}.</strong> ${texto}` : texto;
  }

  function mostrarPlacar() {
    el.placarValor.textContent = formatoPontos.format(placar.valor);
  }

  function contarAte(tl, valor, em, duracao) {
    tl.to(placar, { valor, duration: duracao, ease: 'power2.out', onUpdate: mostrarPlacar }, em);
  }

  function linhaDaTabela(letra) {
    return el.tabelaCorpo.querySelector(`tr[data-simbolo="${letra}"]`);
  }

  function escreverPontosDaLinha(item) {
    linhaDaTabela(item.letra).querySelector('.pontos').textContent = formatoPontos.format(item.pontos);
  }

  function acenderLinha(item) {
    const linha = linhaDaTabela(item.letra);
    linha.classList.add('acesa');
    linha.querySelector(`[data-faixa="${item.faixa}"]`).classList.add('faixa-ativa');
  }

  function apagarTabela() {
    el.tabelaCorpo.querySelectorAll('.acesa, .faixa-ativa').forEach((e) => e.classList.remove('acesa', 'faixa-ativa'));
    el.linhaCuringa.classList.remove('acesa');
  }

  // As quantidades aparecem logo; os valores esperam a contagem, para não a antecipar.
  function prepararTabela(resultado) {
    apagarTabela();
    resultado.porLetra.forEach((item) => {
      const linha = el.tabelaCorpo.querySelector(`tr[data-simbolo="${item.letra}"]`);
      linha.querySelector('.qtd').textContent = item.ocorrencia;
      linha.querySelector('.pontos').textContent = '0';
    });
    el.soma.textContent = '0,00';
    el.qtdCuringa.textContent = resultado.curingas;
    el.multCuringa.textContent = '×1';
    el.totalRodada.textContent = '0,00';
  }

  function atualizarHistorico() {
    [...el.faixas.children].forEach((li, indice) => {
      const pontos = estado.pontos[indice];
      if (pontos === undefined) {
        li.className = 'faixa vazia';
        li.querySelector('.faixa-pontos').innerHTML = '&nbsp;';
        return;
      }
      li.className = 'faixa';
      if (indice === estado.pontos.length - 1) li.classList.add('recente');
      li.querySelector('.faixa-pontos').textContent = formatoPontos.format(pontos);
    });
    mostrarTotalDoJogo();
  }

  function explicar(resultado) {
    const vencedores = resultado.porLetra.filter((x) => x.faixa);
    if (vencedores.length === 0) {
      return 'Nenhum símbolo apareceu 5 vezes. Rodada sem pontos.';
    }
    const partes = vencedores.map((x) =>
      `${NOMES[x.letra]} apareceu ${x.ocorrencia} vezes e vale ${formatoPontos.format(x.pontos)}`);
    let frase = `${partes.join('; ')}.`;
    if (resultado.curingas > 0) {
      const sujeito = resultado.curingas === 1 ? '1 curinga multiplica' : `${resultado.curingas} curingas multiplicam`;
      frase += ` ${sujeito} a soma por ${resultado.multiplicadorGlobal}.`;
    }
    return frase;
  }

  function mostrarTotalDoJogo() {
    const total = formatoPontos.format(totalDoJogo());
    el.totalGeral.textContent = total;
    el.totalPlacar.textContent = total;
  }

  function totalDoJogo() {
    return estado.pontos.reduce((a, b) => a + b, 0);
  }

  function finalizarJogo(tl, recorde, semMovimento) {
    const total = totalDoJogo();
    const novoRecorde = recorde.total;
    const estreia = recorde.primeiroJogo && total > 0;
    const melhor = Math.max(...estado.pontos);
    const rodadaMelhor = estado.pontos.indexOf(melhor) + 1;
    const texto = melhor > 0
      ? `Fim das 10 rodadas. Sua melhor foi a rodada ${rodadaMelhor}, com ${formatoPontos.format(melhor)} pontos.`
      : 'Fim das 10 rodadas. Nenhuma rodada pontuou desta vez.';
    const contagem = semMovimento ? 0.01 : 0.8;

    // Um respiro para ler a última rodada antes do total.
    tl.call(() => {
      el.placarRotulo.textContent = 'Pontuação final';
      el.placarMult.textContent = '';
      el.placarValor.classList.toggle('zerado', total === 0);
      if (!novoRecorde && !estreia) escreverExplicacao(texto);
    }, null, '+=0.9');
    tl.addLabel('final');
    const final = tl.labels.final;
    contarAte(tl, total, final, contagem);

    // Com recorde, a festa espera a contagem chegar ao total.
    const chegada = final + contagem;
    tl.call(() => {
      document.body.classList.add('fim-de-jogo');
      rotularBotao('novo');
      if (novoRecorde) escreverExplicacao(texto, 'Novo recorde');
      if (estreia) {
        // Primeiro jogo completo: só indica o que ficou salvo.
        const salvos = lerRecordes();
        escreverExplicacao(`Fim das 10 rodadas. Recordes salvos: ${formatoPontos.format(salvos.total)} no total e ${formatoPontos.format(salvos.rodada)} na melhor rodada.`);
        mostrarRecorde('rodada', true);
      }
      mostrarRecorde('total', novoRecorde || estreia);
    }, null, chegada);
    if (novoRecorde) acenderNeon(tl, chegada, { semMovimento });
    if (!semMovimento) fazerOnda(tl, novoRecorde ? chegada : final);
  }

  // ---------- Recordes no painel ----------

  function mostrarRecorde(tipo, novo = false) {
    // Sem um jogo completo salvo, o painel ainda não mostra nada.
    const valor = ehPrimeiroJogo() ? null : lerRecordes()[tipo];
    el.recordes[tipo].innerHTML = valor === null
      ? '<span aria-hidden="true">–</span><span class="visualmente-oculto">nenhum ainda</span>'
      : formatoPontos.format(valor);
    el.recordes[tipo].classList.toggle('novo', novo);
  }

  function apagarDestaqueDosRecordes() {
    Object.values(el.recordes).forEach((e) => e.classList.remove('novo'));
  }

  function limparDestaques() {
    estado.celulas.flat().forEach((c) => c.classList.remove('pontuou', 'curinga', 'isolada', 'apagada'));
  }

  // Tela de antes da primeira rodada.
  function zerarJogo() {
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
    el.grade.classList.remove('resolvida');
    esvaziarGrade();
    zerarTabela();
    atualizarHistorico();
    apagarDestaqueDosRecordes();
  }

  function reiniciar() {
    soltar();
    zerarJogo();
    el.explicacao.textContent = 'Novo jogo. Aperte Girar, Enter ou espaço para sortear a primeira grade.';
    el.botao.focus({ preventScroll: true });
  }

  // ---------- Tema ----------

  // Troca as cores e os desenhos sem mexer no jogo. Durante uma rodada, espera o fim dela.
  async function trocarTema(novo) {
    temaPedido = novo;
    temaPendente = null;
    await relevoPronto?.prepararTema(novo);
    if (signal.aborted || temaPedido !== novo) return;
    temaPendente = novo;
    aplicarTemaPendente();
  }

  function aplicarTemaPendente() {
    if (!temaPendente || estado.fase !== 'parado') return;
    const novo = temaPendente;
    if (novo === tema) {
      temaPendente = null;
      return;
    }
    // O 3D ficou pronto depois do pedido: faltam as texturas dele.
    if (relevoPronto && !relevoPronto.temTema(novo)) {
      trocarTema(novo).catch((erro) => console.warn('Tema não aplicado.', erro));
      return;
    }
    temaPendente = null;
    tema = novo;
    aoTrocarTema(novo);
    estado.celulas.flat().forEach((c) => { if (c.dataset.simbolo) pintarCelula(c, c.dataset.simbolo); });
    relevoPronto?.usarTema(novo);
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
    container.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') apontar(e); }, { signal });
    container.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') soltar(); }, { signal });
    container.addEventListener('click', apontar, { signal });
    container.addEventListener('focusin', apontar, { signal });
    container.addEventListener('focusout', soltar, { signal });
  }

  // Tocar fora solta. Arrastar para rolar a página não conta como toque.
  const FOLGA_DO_TOQUE = 10;
  let toque = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.isPrimary) toque = { x: e.clientX, y: e.clientY };
  }, { signal });
  document.addEventListener('pointercancel', () => { toque = null; }, { signal });
  document.addEventListener('pointerup', (e) => {
    if (!toque || !e.isPrimary) return;
    const parado = Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < FOLGA_DO_TOQUE;
    toque = null;
    if (!parado) return;
    if (!e.target.closest('[data-simbolo]')) soltar();
    fecharPainelSeFora(e.target);
  }, { signal });

  // ---------- Teclado ----------

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    // O próprio botão já responde a Enter/espaço quando focado; segurar não repete.
    if (e.target === el.botao) {
      if (e.repeat) e.preventDefault();
      return;
    }
    const alvo = e.target;
    if (alvo instanceof HTMLElement && alvo.matches('a, input, textarea, select, button')) return;
    // Segurar a tecla não rola a página nem dispara várias rodadas.
    e.preventDefault();
    if (!e.repeat) girar();
  }, { signal });

  el.botao.addEventListener('click', girar, { signal });

  // ---------- Início ----------

  zerarJogo();
  mostrarRecorde('total');
  mostrarRecorde('rodada');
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

  // three.js vem em um arquivo separado: a página não espera por ele.
  async function carregarRelevo() {
    try {
      const { criarTabuleiro3D } = await import('./tabuleiro3d.js');
      const novo = await criarTabuleiro3D({
        tema,
        medalhao: el.medalhao,
        celulas: estado.celulas,
        signal,
        aoDesenhar: acompanharNeon,
        aoPerder() {
          // Placa de vídeo reiniciou: volta para a grade em HTML e conclui o que estava em curso.
          relevo = null;
          relevoPronto = null;
          el.medalhao.classList.remove('com-relevo');
          if (estado.fase !== 'parado') regencia.progress(1);
        },
      });
      // O tema pode ter mudado enquanto o tabuleiro era criado.
      while (novo && !signal.aborted && novo.temaAtual() !== tema) {
        const atual = tema;
        await novo.prepararTema(atual);
        if (!signal.aborted && atual === tema) novo.usarTema(atual);
      }
      if (signal.aborted) novo?.destruir();
      else relevoPronto = novo;
    } catch (erro) {
      if (!signal.aborted) console.warn('Relevo 3D indisponível, usando a grade em HTML.', erro);
    }
    if (!signal.aborted) ativarRelevo();
  }
  carregarRelevo();

  // ---------- Fim ----------

  // Deixa a página pronta para outro motor (StrictMode e recarga em desenvolvimento).
  function destruir() {
    controle.abort();
    regencia?.kill();
    gsap.set([el.medalhao, el.placarMult, el.placarNumero], { clearProps: 'transform' });
    estado.celulas.flat().forEach((c) => c.style.removeProperty('--salto'));
    fecharPainel();
    destruirEfeitos();
    relevoPronto?.destruir();
    relevo = null;
    el.medalhao.classList.remove('com-relevo');
    el.grade.classList.remove('isolando');
    document.querySelectorAll('.apontada').forEach((tr) => tr.classList.remove('apontada'));
    document.body.classList.remove('fim-de-jogo');
  }

  return { trocarTema, destruir };
}
