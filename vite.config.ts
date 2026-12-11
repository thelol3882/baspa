import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

// SINGLEFILE=1 inlines JS, CSS, fonts and images into one index.html,
// so a document can be opened and printed from any Chrome with no server.
const singleFile = process.env.SINGLEFILE === '1';

export default defineConfig({
  plugins: [react(), ...(singleFile ? [viteSingleFile()] : [])],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@presets': fileURLToPath(new URL('./presets', import.meta.url)),
    },
  },
  build: {
    outDir: singleFile ? 'out/html-build' : 'dist',
    emptyOutDir: true,
    assetsInlineLimit: singleFile ? Number.MAX_SAFE_INTEGER : 4096,
  },
});
