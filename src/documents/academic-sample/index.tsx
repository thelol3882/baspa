import { defineDocument } from '../types';
import { Body } from './Body';

export default defineDocument({
  preset: 'default',
  title: 'Course project report (sample)',
  lang: 'en',
  chrome: { footerLeft: 'Distributed Systems · Course project report', headerRight: 'Final report', pageNumber: '{page}' },
  Body,
});
