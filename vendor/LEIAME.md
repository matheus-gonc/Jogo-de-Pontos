# Bibliotecas de terceiros

Cópias locais, para o jogo abrir com dois cliques e sem internet. Não edite estes arquivos.

| Arquivo | Biblioteca | Licença |
|---|---|---|
| `gsap.min.js` | GSAP 3.15.1 | [Standard License da GSAP](https://gsap.com/standard-license) |
| `three.min.js` | three.js 0.186.0, só as classes usadas | MIT (`three-LICENSE.txt`) |

O three.js é distribuído como módulo ES, que o navegador bloqueia em páginas abertas por `file://`. Por isso ele foi empacotado como script comum, que cria a variável global `THREE`.

Para gerar de novo, em uma pasta temporária com `npm i three@0.186.0 esbuild`, crie `entrada.js`:

```js
export { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, MeshLambertMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Color, AmbientLight, DirectionalLight } from 'three';
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
```

E rode:

```bash
npx esbuild entrada.js --bundle --minify --format=iife --global-name=THREE --outfile=three.min.js
```
