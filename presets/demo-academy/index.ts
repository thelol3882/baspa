// A fictional sports academy, to show a bolder preset and a Russian document.
// Onest is a geometric sans that covers Russian, Kazakh and the tenge sign.
import '@fontsource-variable/onest/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import { definePreset } from '@/tokens/types';
import { tokens } from './tokens';
import logo from './logo.svg';

export default definePreset({ tokens, logo });
