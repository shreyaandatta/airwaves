import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Relative base so the built app works on GitHub Pages project sites
// and any static host without path configuration.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      // Two pages: the scroll landing (index) and the instrument (play).
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        play: fileURLToPath(new URL('./play.html', import.meta.url)),
      },
    },
  },
});
