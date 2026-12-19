import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// Output goes straight into the plugin; relative base so it works at /app/ behind any proxy.
export default defineConfig({
  base: './',
  plugins: [preact()],
  build: {
    outDir: '../../plugin/public/app',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
  },
});
