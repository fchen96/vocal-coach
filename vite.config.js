import { cpSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      output: {
        assetFileNames: (asset) =>
          asset.names.includes('manifest.webmanifest')
            ? 'manifest.webmanifest'
            : 'static/[name]-[hash][extname]',
      },
    },
  },
  plugins: [
    {
      name: 'melody-dynamic-images',
      apply: 'build',
      writeBundle({ dir }) {
        // The manifest and the dynamically assembled mascot URLs need stable paths.
        for (const folder of ['icons', 'mascot']) {
          cpSync('assets/' + folder, dir + '/assets/' + folder, {
            recursive: true,
            filter: (path) => !path.endsWith('.glb'),
          });
        }
      },
    },
  ],
});
