import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: 'frontend',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  build: {
    target: 'es2022',
    outDir: '../custom_components/hello_fairy/frontend',
    emptyOutDir: true,
    lib: {
      entry: fileURLToPath(new URL('./frontend/src/ha/hello-fairy-card.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'hello-fairy-card.js',
    },
  },
  test: { environment: 'happy-dom', include: ['tests/**/*.test.ts'], restoreMocks: true },
});
