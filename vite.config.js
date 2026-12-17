import { cpSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      input: ['index.html', 'classique.html', 'preview/index.html'],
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
        cpSync('preview/voix', dir + '/preview/voix', { recursive: true });
        cpSync('design/wireframes/v9', dir + '/design/wireframes/v9', { recursive: true });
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
