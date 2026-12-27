import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // ref/ é só consulta: sem isto, o Vite procuraria dependências nos HTML de lá.
  optimizeDeps: { entries: ['index.html'] },
  server: { watch: { ignored: ['**/ref/**'] } },
  build: {
    chunkSizeWarningLimit: 600, // o three.js (cerca de 530 kB) já vem separado e depois do jogo
  },
  test: { include: ['src/**/*.test.js'] },
});
