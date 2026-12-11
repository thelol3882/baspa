/**
 * Builds one self-contained HTML file for a document (fonts and images inlined).
 * Open it in Chrome and print with Save as PDF: same engine as `npm run render`.
 *
 *   npm run html -- --doc report-sample   → out/report-sample.html
 */
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import { outDir, parseArgs, requireDoc, root } from './lib';

const doc = requireDoc(parseArgs());
process.env.SINGLEFILE = '1';
process.env.VITE_DOC = doc;
// Bundle only this document's preset (see onlyOneDocument in vite.config.ts).
const meta = readFileSync(path.join(root, 'src', 'documents', doc, 'index.tsx'), 'utf8');
const preset = /preset:\s*['"]([\w-]+)['"]/.exec(meta)?.[1];
if (preset) process.env.BASPA_PRESET = preset;
await build({ root, logLevel: 'warn' });
mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `${doc}.html`);
copyFileSync(path.join(outDir, 'html-build', 'index.html'), out);
console.log(`Wrote ${path.relative(process.cwd(), out)} (${Math.round(statSync(out).size / 1024)} KB)`);
