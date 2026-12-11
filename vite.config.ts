import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

// SINGLEFILE=1 inlines JS, CSS, fonts and images into one index.html,
// so a document can be opened and printed from any Chrome with no server.
const singleFile = process.env.SINGLEFILE === '1';

/**
 * For single-file HTML, bundle only the one document and its preset. Without
 * this the registry's globs inline every document and preset into the file,
 * so a file sent to one client would carry the others' content and fonts.
 */
function onlyOneDocument(doc?: string, preset?: string): Plugin {
  return {
    name: 'baspa:only-one-document',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/src/documents/registry.ts')) return;
      let out = code;
      if (doc) out = out.replace("'./*/index.tsx'", `'./${doc}/index.tsx'`);
      if (preset) out = out.replace(/'(\.\.\/\.\.\/presets(?:-local)?)\/\*\/index\.ts'/g, `'$1/${preset}/index.ts'`);
      return out;
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    ...(singleFile ? [viteSingleFile(), onlyOneDocument(process.env.VITE_DOC, process.env.BASPA_PRESET)] : []),
  ],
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
