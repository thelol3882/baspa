import { defineDocument } from '../types';
import { Body } from './Body';

export default defineDocument({
  preset: 'default',
  title: 'Technical proposal: booking platform (sample)',
  lang: 'en',
  chrome: { footerLeft: 'Sample · Technical proposal · v1.2', pageNumber: '{page} / {pages}' },
  Body,
});
