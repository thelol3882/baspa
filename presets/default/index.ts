// Fonts are bundled from npm, so the PDF looks the same on every machine.
// Inter covers Latin, Russian and Kazakh (Ә Ғ Қ Ң Ө Ұ Ү Һ І) and the tenge sign.
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import { definePreset } from '@/tokens/types';
import { tokens } from './tokens';

export default definePreset({ tokens });
