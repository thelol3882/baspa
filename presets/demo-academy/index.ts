// A fictional sports academy, to show a bolder preset and a Russian document.
// Onest is a geometric sans that covers Russian, Kazakh and the tenge sign.
// Static font files (one per weight), not the -variable packages: Chromium
// embeds variable fonts as Type 3 glyph drawings, which many PDF viewers can't
// select or copy. Static fonts keep a real, copyable text layer.
import '@fontsource/onest/400.css';
import '@fontsource/onest/500.css';
import '@fontsource/onest/600.css';
import '@fontsource/onest/700.css';
import '@fontsource/jetbrains-mono/400.css';
import { definePreset } from '@/tokens/types';
import { tokens } from './tokens';
import logo from './logo.svg';

export default definePreset({ tokens, logo });
