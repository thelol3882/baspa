import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const outDir = path.join(root, 'out');

export const listDirs = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : [];

export const documents = () =>
  listDirs(path.join(root, 'src/documents')).filter((d) => existsSync(path.join(root, 'src/documents', d, 'index.tsx')));
const presetsIn = (folder: string) =>
  listDirs(path.join(root, folder)).filter((d) => existsSync(path.join(root, folder, d, 'index.ts')));
/** Shared presets (committed) and local ones (presets-local/, gitignored). */
export const presets = () => [...presetsIn('presets'), ...presetsIn('presets-local')].sort();
export const localPresets = () => presetsIn('presets-local');

/** Tiny flag parser: --doc x --out y --png  →  { doc: 'x', out: 'y', png: true } */
export function parseArgs(argv = process.argv.slice(2)): Record<string, string | true> {
  const args: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (!a.startsWith('--')) {
      args._ = a;
      continue;
    }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i++;
    } else args[key] = true;
  }
  return args;
}

export function requireDoc(args: Record<string, string | true>): string {
  const doc = typeof args.doc === 'string' ? args.doc : typeof args._ === 'string' ? args._ : '';
  if (!doc || !documents().includes(doc)) {
    console.error(`Pick a document with --doc <slug>. Known: ${documents().join(', ') || '(none)'}`);
    process.exit(1);
  }
  return doc;
}
