import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'vite';

// Build only the fake hosts. Never copy the workspace or HA runtime into Pages.
await build({
  configFile: false,
  root: 'frontend',
  base: './',
  build: {
    target: 'es2022',
    outDir: '../dist/demo',
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        main: resolve('frontend/index.html'),
        scenes: resolve('frontend/scenes.html'),
      },
    },
  },
});
await copyFile('LICENSE', 'dist/demo/LICENSE.txt');
