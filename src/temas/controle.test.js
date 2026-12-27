import { beforeEach, describe, expect, it, vi } from 'vitest';
import { criarControleDeTema } from './controle.js';

const TEMAS = { cassino: { id: 'cassino' }, tech: { id: 'tech' } };
let carregar;
let salvar;
let marcarPagina;
let controle;

beforeEach(() => {
  carregar = vi.fn(async (id) => TEMAS[id]);
  salvar = vi.fn();
  marcarPagina = vi.fn();
  controle = criarControleDeTema(TEMAS.cassino, { carregar, salvar, marcarPagina });
});

// Motor de mentira: guarda o pedido, como o de verdade faz durante uma rodada.
const ocupado = () => {
  const motor = { pedido: null, trocarTema: async (tema) => { motor.pedido = tema; }, parar: () => controle.ativar(motor.pedido) };
  controle.ligarMotor(motor);
  return motor;
};

describe('controle de tema', () => {
  it('só ativa o tema quando o motor manda', async () => {
    const motor = ocupado();
    await controle.escolher('tech');
    expect(controle.ler()).toMatchObject({ tema: TEMAS.cassino, escolhido: 'tech' });
    expect(salvar).toHaveBeenLastCalledWith('tech');
    expect(marcarPagina).not.toHaveBeenCalled();
    motor.parar();
    expect(controle.ler().tema).toBe(TEMAS.tech);
    expect(marcarPagina).toHaveBeenCalledWith(TEMAS.tech);
  });

  it('desistir antes da troca mantém o tema atual', async () => {
    const motor = ocupado();
    await controle.escolher('tech');
    await controle.escolher('cassino');
    expect(motor.pedido).toBe(TEMAS.cassino);
    expect(salvar).toHaveBeenLastCalledWith('cassino');
  });

  it('se o download chega depois da desistência, é ignorado', async () => {
    const motor = ocupado();
    let chegou;
    carregar.mockImplementationOnce(() => new Promise((r) => { chegou = () => r(TEMAS.tech); }));
    const primeira = controle.escolher('tech');
    await controle.escolher('cassino');
    chegou();
    await primeira;
    expect(motor.pedido).toBe(TEMAS.cassino);
  });

  it('se o download falha, volta a escolha e avisa', async () => {
    ocupado();
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    carregar.mockRejectedValueOnce(new Error('sem rede'));
    await controle.escolher('tech');
    expect(controle.ler()).toMatchObject({ tema: TEMAS.cassino, escolhido: 'cassino', falhou: true });
    expect(salvar).toHaveBeenLastCalledWith('cassino');
    expect(aviso).toHaveBeenCalled();
    await controle.escolher('tech');
    expect(controle.ler()).toMatchObject({ escolhido: 'tech', falhou: false });
  });

  it('avisa quem assina e para depois de sair', async () => {
    ocupado();
    const ouvinte = vi.fn();
    const sair = controle.assinar(ouvinte);
    await controle.escolher('tech');
    expect(ouvinte).toHaveBeenCalledTimes(1);
    sair();
    await controle.escolher('cassino');
    expect(ouvinte).toHaveBeenCalledTimes(1);
  });
});
