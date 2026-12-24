/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Two static pages: the landing page at / and the editor at /app/.
// `base: './'` keeps every asset path relative, so the build works on
// GitHub Pages, a sub-folder, or straight from the file system.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // The editor chunk (React + CodeMirror) is ~300 kB gzipped; that is the
    // honest cost of a real code editor, so do not warn about it.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        app: fileURLToPath(new URL('./app/index.html', import.meta.url)),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
