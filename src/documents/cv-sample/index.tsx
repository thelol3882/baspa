import { defineDocument } from '../types';
import { Body } from './Body';

// A CV stays plain: no running header or footer, so a parser reads the
// contact details from the body, where they are.
export default defineDocument({
  preset: 'default',
  title: 'Aru Seitkali, backend engineer (sample CV)',
  lang: 'en',
  chrome: { pageNumber: false },
  Body,
});
