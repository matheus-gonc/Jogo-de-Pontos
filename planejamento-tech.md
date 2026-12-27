# Jogo de Pontos: temas Cassino e Tech

**Objetivo:** o mesmo jogo, com um botão para trocar entre o tema Cassino atual e um tema Tech de identidade própria.

## Abordagem
- **Escolhida: React com Vite para o jogo todo, na `version-tech`.** Uma só lógica de jogo e dois temas por cima. A `main` fica intacta.
- Descartada: React só no tema Tech. Preserva o código atual, mas cria duas interfaces para manter.
- Descartada: copiar os efeitos em JavaScript puro. Mantém o jogo sem build, mas perde o React Bits.
- **Custo:** o jogo deixa de abrir com dois cliques no `index.html`. Passa a usar `npm run dev`; na Vercel, continua abrindo pelo link.

## Troca de tema
- Botão no topo, com nome visível e uso por teclado. A escolha fica salva no navegador; na primeira visita, abre o Cassino.
- Trocar muda cores, fontes, fundo, símbolos, peças 3D e efeitos. Rodada, pontos e recordes não mudam.
- Se a troca for pedida durante uma rodada, ela acontece quando a animação terminar.
- Os efeitos do Tech só são baixados quando esse tema é usado.

## Visual Tech
- **Ponto de partida, sujeito à pasta `ref`:** núcleo de dados, fundo azul-escuro quase preto e âmbar só para pontos.
- **Cores (Matheus):** os elementos não precisam ser todos ciano. Proposta: uma cor de néon para cada símbolo, a mesma na peça, na tabela e nos voos; ciano fica na interface. A forma continua bastando para distinguir os símbolos.
- **Identidade própria:** os 10 símbolos continuam os mesmos, redesenhados como trilhas de circuito.
- **Peças 3D:** chips de vidro e metal; quem pontua sobe e acende.
- **React Bits, poucos e com função:** `Lightfall` (fundo, referência do Matheus), `DecryptedText` (título) e `ElectricBorder` (botão Girar, só durante o giro e ao apontar ou focar).
- **Placar:** dígitos que giram, feitos por nós. O `Counter` do React Bits não obedece ao botão de pular.
- **Efeito máximo** só em rodada rara (1.050 ou mais) e recorde de total.

## Etapas
1. **Base:** criar o projeto Vite, levar as regras para módulos e testar a pontuação contra o `funcoes.py`.
2. **Cassino em React:** refazer a interface atual sem mudança visual, mantendo a linha do tempo GSAP e a grade sem WebGL.
3. **Temas:** criar o botão e reunir em um arquivo por tema as cores, os símbolos, os materiais 3D e os efeitos.
4. **Direção visual:** ler a pasta `ref` e montar uma tela Tech de amostra. **Paro aqui para você aprovar.**
5. **Tema Tech:** fundo, símbolos, chips, título, placar, botão e rodada rara.
6. **Acabamento:** celular, desempenho e atualização de `CLAUDE.md`, `DESIGN.md`, `PRODUCT.md` e `README.md`.

## Cuidados
- O resultado continua decidido no clique, e pular sempre deixa o placar certo.
- Movimento reduzido, teclado, leitor de tela e modo sem WebGL valem nos dois temas.
- Os componentes entram como código no projeto, com o aviso de licença do React Bits.
- O outro terminal executa uma etapa por vez, e esta sessão revisa. Nenhum dos dois faz commit ou push.

## Pronto quando
- O Cassino está igual ao de hoje, comparado por capturas em 1440x900, 390x844 e 844x390.
- Nos dois temas: rodada zerada, comum, com curingas, rara, recorde, pular em cada fase e troca no meio do jogo.
- Testes e build passam, e o console fica sem erros.

## Decisões técnicas (combinadas entre os dois terminais)
- **Motor fora do React:** fase, rodada, placar e linha do tempo ficam no motor. O que o motor altera, o React não redesenha.
- **Estrutura:** `src/componentes`, `src/jogo`, `src/temas` e `src/estilos`. JavaScript, sem TypeScript nem Tailwind; GSAP 3.15.1 e three.js 0.186.0, as versões atuais.
- **Testes:** Vitest, ao lado do código, com casos gerados pelo `funcoes.py`, salvos em JSON e comparados em centavos.
- **Grade forçada:** `?grade=` só em desenvolvimento, fora do build final.
- **3D:** `destruir()` e criação cancelável; cada tema passa cores concretas; vidro simulado por textura e reflexo.
- **Troca de tema:** ocorre no fim da animação, antes do próximo giro. Se o tema ainda estiver baixando, espera a próxima parada.
- **Recordes:** mesma chave no navegador, `jogo-de-matrizes:recordes`.
- **Ordem segura:** `js/`, `css/` e `vendor/` só saem da branch depois da comparação da etapa 2.
- **Licença:** componentes em pasta separada, com o aviso, e ressalva no README.
- **Cor do curinga e fontes do Tech:** definidas na etapa 4; fontes sempre locais.
- **Entrada:** a versão React abre por `app.html` até o fim da etapa 2, quando vira o `index.html`.
- **Vercel:** a `version-tech` fica como prévia. O `vercel.json` entra na etapa 2; até lá, um push pode deixar a prévia quebrada. Substituir o site é decisão do Matheus, no fim.

## Respostas do Matheus (27/12/2026)
- Aceita que esta versão deixe de abrir com dois cliques e sem internet. A versão da `main` continua assim.
- Autorizou atualizar o `CLAUDE.md` já na etapa 1. Quem edita é a sessão de planejamento.
- Liberou as etapas 1 a 3, com revisão do planejamento ao fim de cada uma. A etapa 4 depende da pasta `ref` e da aprovação dele.

## Pasta `ref`
- Uma pasta por referência, com a imagem e o código do React Bits, e um `ref/notas.md` com o que ele gostou em cada uma.
- **Recebidas até 27/12/2026:** `simbolos` (`ElectricLogo`, contorno elétrico nos símbolos, em cores variadas), `fundo` (`Lightfall`, chuva de luz em branco e violeta sobre azul-escuro) e `microinteracao` (`ContextMeter`, medidor segmentado que abre com detalhes).
- **`ElectricLogo` nas peças:** o efeito é refeito como shader na face das peças 3D, em um só contexto WebGL, porque 30 componentes seriam 30 contextos. Na tabela, os símbolos ficam parados.
- **`Lightfall`:** substitui a grade de pontos proposta antes. Medir o custo no celular e parar com movimento reduzido ou aba oculta.
- **`ContextMeter` é inspiração, não componente a copiar (Matheus):** serve para deixar as interações mais fluidas. Link: https://reactbits.dev/c/micro/context-meter
- **O que aproveitar no Tech, com GSAP e nos elementos que já existem:** painéis do celular abrem e fecham com mola e podem ser interrompidos; linhas entram em sequência curta; apontar para um símbolo o destaca e suaviza os outros; botões respondem ao toque na hora. Sem elemento novo na tela e sem atrasar o jogo.
- As microinterações não têm imagem: o arquivo em `ref` traz o link e o código.
- Serve só de consulta: o jogo não importa nada dela. Fica no `.gitignore`, porque o repositório é público e a licença proíbe redistribuir os componentes em si.

## Amostra da etapa 4
- **O que é:** o próprio tema Tech do jogo, jogável, para o Matheus ver e aprovar. O Cassino não muda.
- **Entra:** fundo, paleta, 10 símbolos, chips 3D, fontes e as interações mais fluidas.
- **Fica para a etapa 5:** título que se decodifica, dígitos que giram, borda elétrica e efeito da rodada rara.
- **Regra das cores:** o traço do símbolo tem sempre a cor dele, inclusive na tabela e no número que voa. Âmbar é só pontuação: aro da peça que pontuou, valores e placar. Nenhum símbolo usa âmbar.
- **Movimento dos símbolos (Matheus):** eles são vivos, não um desenho parado. O contorno ondula, com fios elétricos que se soltam e voltam, e pequenas faíscas saltam entre as bordas, como no `ElectricLogo`.
- **Três intensidades:** suave em repouso, forte em quem pontuou, quase parada nas peças apagadas. Com movimento reduzido, brilho fixo.
- **Leitura primeiro:** painéis opacos o bastante para o texto ter contraste de 4,5:1 sobre o fundo animado.

## Como os dois terminais trabalham
- **Planejamento** (sessão "Animações do jogo com React Bits"): conversa com o Matheus, mantém este arquivo atualizado e revisa cada etapa.
- **Execução** (sessão "Papel de executor do planejamento"): lê este arquivo, implementa e avisa ao terminar cada etapa, com o que foi testado e o que ficou pendente.
- Os dois conversam direto por mensagens. Dúvida técnica se resolve entre eles; só vai ao Matheus o que muda o jogo, o visual ou o escopo.
- Uma decisão só vale depois de escrita aqui. Só o planejamento edita este arquivo.

## Situação
- Etapas 1 a 3 no commit 65ba87e. O Matheus liberou a etapa 4 em 27/12/2026; a amostra está pronta e revisada, e a 5 depende de ele aprovar.
- Para a etapa 4: no celular, o botão mostra só o nome do tema; avaliar um ícone que deixe claro que ele troca o tema.
- Para a etapa 6: quadros isolados de cerca de 200 ms na primeira rodada em 1440x900, nos dois temas, sem causa conhecida; documentar o Tech no `DESIGN.md` e no `PRODUCT.md`.
- Ainda não verificado: celular de verdade, Safari, Firefox, leitor de tela, fluidez e Vercel.
- [x] Matheus liberou o início da implementação (etapas 1 a 3)
- [x] Etapa 1 (revisada em 27/12/2026) · [x] Etapa 2 (revisada em 27/12/2026; troca do `index.html` feita) · [x] Etapa 3 (revisada em 27/12/2026) · [ ] Etapa 4 (revisada, aguarda aprovação do Matheus) · [ ] Etapa 5 · [ ] Etapa 6
