/** npm run new:doc -- invoice-dec --preset demo-academy --lang ru --title "Счёт" */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs, presets, root } from './lib';

const args = parseArgs();
const slug = String(args._ ?? '');
const preset = typeof args.preset === 'string' ? args.preset : 'default';
const lang = typeof args.lang === 'string' ? args.lang : 'ru';
const title = typeof args.title === 'string' ? args.title : slug;

if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('Usage: npm run new:doc -- <slug> --preset <id> [--lang ru] [--title "..."]');
  process.exit(1);
}
if (!presets().includes(preset)) {
  console.error(`Unknown preset "${preset}". Known: ${presets().join(', ')}`);
  process.exit(1);
}
const dir = path.join(root, 'src', 'documents', slug);
if (existsSync(dir)) {
  console.error(`src/documents/${slug} already exists`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(
  path.join(dir, 'index.tsx'),
  `import { defineDocument } from '../types';
import { Body } from './Body';

export default defineDocument({
  preset: '${preset}',
  title: ${JSON.stringify(title)},
  lang: '${lang}',
  chrome: { footerLeft: ${JSON.stringify(title)}, pageNumber: '{page} / {pages}' },
  Body,
});
`,
);
writeFileSync(
  path.join(dir, 'Body.tsx'),
  `import { DocHeader, Section } from '@/blocks';
import { Text } from '@/primitives';

export function Body() {
  return (
    <>
      <DocHeader title=${JSON.stringify(title)} />
      <Section title="Section">
        <Text>Write the content here with primitives and blocks.</Text>
      </Section>
    </>
  );
}
`,
);
console.log(`Created src/documents/${slug} (preset ${preset}). Render: npm run render -- --doc ${slug}`);
