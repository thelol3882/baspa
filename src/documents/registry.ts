import type { DocumentDef } from './types';
import type { Preset } from '@/tokens/types';

// Every documents/<slug>/index.tsx is a document; every presets/<id>/index.ts a preset.
// presets-local/ holds presets that stay off git (client brands, logos).
// Both load lazily, so a render only pulls the fonts of the preset it uses.
const docModules = import.meta.glob<{ default: DocumentDef }>('./*/index.tsx');
const presetModules = import.meta.glob<{ default: Preset }>(['../../presets/*/index.ts', '../../presets-local/*/index.ts']);

const slugOf = (path: string) => path.split('/').at(-2)!;

export const documentSlugs = Object.keys(docModules).map(slugOf).sort();
export const presetIds = Object.keys(presetModules).map(slugOf).sort();

export async function loadDocument(slug: string): Promise<DocumentDef> {
  const entry = Object.entries(docModules).find(([p]) => slugOf(p) === slug);
  if (!entry) throw new Error(`No document "${slug}". Known: ${documentSlugs.join(', ')}`);
  return (await entry[1]()).default;
}

export async function loadPreset(id: string): Promise<Preset> {
  const entry = Object.entries(presetModules).find(([p]) => slugOf(p) === id);
  if (!entry) throw new Error(`No preset "${id}". Known: ${presetIds.join(', ')}`);
  return (await entry[1]()).default;
}
