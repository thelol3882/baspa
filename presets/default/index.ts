// Fonts are bundled from npm, so the PDF looks the same on every machine.
// Inter covers Latin, Russian and Kazakh (Ә Ғ Қ Ң Ө Ұ Ү Һ І) and the tenge sign.
// Static font files (one per weight), not the -variable packages: Chromium
// embeds variable fonts as Type 3 glyph drawings, which many PDF viewers can't
// select or copy. Static fonts keep a real, copyable text layer.
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import { definePreset } from '@/tokens/types';
import { tokens } from './tokens';

// Block defaults: a prop in a document wins, then these, then the kit's own.
export default definePreset({
  tokens,
  defaults: {
    citeStyle: 'apa',
    dateStyle: 'long',
  },
});
