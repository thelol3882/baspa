import { defineDocument } from '../types';
import { Body } from './Body';

export default defineDocument({
  preset: 'demo-academy',
  title: 'Отчёт за ноябрь 2026 (пример)',
  lang: 'ru',
  chrome: { footerLeft: 'Demo Academy · Ежемесячный отчёт · Ноябрь 2026', pageNumber: 'Стр. {page} из {pages}' },
  Body,
});
