import { documents, localPresets, presets } from './lib';

const local = new Set(localPresets());
console.log('Presets:   ' + presets().map((p) => (local.has(p) ? `${p} (local)` : p)).join(', '));
console.log('Documents: ' + documents().join(', '));
