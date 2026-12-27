"""Gera os casos de teste da pontuação a partir de funcoes.py, a referência das regras.

Rode com `npm run casos` quando funcoes.py mudar. O resultado fica no repositório,
para os testes não dependerem do Python.
"""
import json
import random
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(RAIZ))

import funcoes  # noqa: E402

LINHAS, COLUNAS = 5, 6
CASAS = LINHAS * COLUNAS
SORTEADOS = 400
DESTINO = RAIZ / 'src' / 'jogo' / 'regras.casos.json'


def pontuar(matriz):
    # calcular usa os contadores do próprio dicionário: cada grade precisa de um novo.
    tabela = funcoes.obter_tabela_letras()
    funcoes.contar_ocorrencias(matriz, tabela, LINHAS, COLUNAS)
    return funcoes.calcular_pontuacao_rodada(tabela)


def montar(contagem, sorteio):
    """Grade com as quantidades pedidas; o resto são símbolos que não chegam a 5."""
    casas = [s for s, n in contagem.items() for _ in range(n)]
    outros = [s for s in funcoes.obter_tabela_letras() if s not in contagem and s != '#']
    casas += [outros[i % len(outros)] for i in range(CASAS - len(casas))]
    sorteio.shuffle(casas)
    return [casas[i:i + COLUNAS] for i in range(0, CASAS, COLUNAS)]


def main():
    sorteio = random.Random(20261227)
    random.seed(20261227)  # gerar_matriz usa o sorteio global
    tabela = funcoes.obter_tabela_letras()
    simbolos = list(tabela)
    letras = [s for s in simbolos if s != '#']

    grades = []
    # Cada letra em volta de cada faixa (4, 5, 6, 7 e 8), sem e com curingas.
    for letra in letras:
        for quantidade in (4, 5, 6, 7, 8):
            for curingas in (0, 1, 3):
                contagem = {letra: quantidade}
                if curingas:
                    contagem['#'] = curingas
                grades.append(montar(contagem, sorteio))
    # Grade inteira de um símbolo só, inclusive curinga.
    grades += [[[s] * COLUNAS for _ in range(LINHAS)] for s in simbolos]
    # Sorteio normal e com poucos símbolos, que pontua em várias letras ao mesmo tempo.
    for n in range(SORTEADOS):
        lista = simbolos if n % 2 else sorteio.sample(simbolos, sorteio.randint(2, 6))
        grades.append(funcoes.gerar_matriz(LINHAS, COLUNAS, lista))

    casos = [{'grade': [''.join(linha) for linha in g], 'total': pontuar(g)} for g in grades]
    dados = [
        '{',
        f'"tabela": {json.dumps(tabela)},',
        '"casos": [',
        ',\n'.join(json.dumps(c) for c in casos),
        ']',
        '}',
    ]
    DESTINO.write_text('\n'.join(dados) + '\n', encoding='utf-8', newline='\n')
    pontuaram = sum(c['total'] > 0 for c in casos)
    print(f'{len(casos)} casos ({pontuaram} com pontos) em {DESTINO.relative_to(RAIZ)}')


if __name__ == '__main__':
    main()
