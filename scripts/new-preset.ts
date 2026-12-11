/**
 * npm run new:preset -- acme           → presets-local/acme/ (gitignored: client brands stay private)
 * npm run new:preset -- acme --shared  → presets/acme/ (committed)
 */
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs, root } from './lib';

const args = parseArgs();
const id = String(args._ ?? '');
const folder = args.shared ? 'presets' : 'presets-local';
if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
  console.error('Usage: npm run new:preset -- <id>   (lowercase, digits, dashes)');
  process.exit(1);
}
const dest = path.join(root, folder, id);
if (existsSync(dest)) {
  console.error(`${folder}/${id} already exists`);
  process.exit(1);
}
cpSync(path.join(root, 'presets', 'default'), dest, { recursive: true });
const tokensFile = path.join(dest, 'tokens.ts');
writeFileSync(tokensFile, readFileSync(tokensFile, 'utf8').replace("id: 'default'", `id: '${id}'`));
console.log(`Created ${folder}/${id}. Edit tokens.ts, fonts in index.ts, and add a logo if needed.`);
