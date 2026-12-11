export type RefKind = 'figure' | 'table' | 'equation' | 'listing';

const LABELS: Record<string, Record<RefKind | 'contents' | 'notes' | 'references' | 'page', string>> = {
  en: { figure: 'Figure', table: 'Table', equation: 'Equation', listing: 'Listing', contents: 'Contents', notes: 'Notes', references: 'References', page: 'p.' },
  ru: { figure: 'Рисунок', table: 'Таблица', equation: 'Формула', listing: 'Листинг', contents: 'Содержание', notes: 'Примечания', references: 'Список литературы', page: 'с.' },
  kk: { figure: 'Сурет', table: 'Кесте', equation: 'Формула', listing: 'Листинг', contents: 'Мазмұны', notes: 'Ескертпелер', references: 'Әдебиеттер тізімі', page: 'б.' },
};

/** Words the kit prints itself (caption labels, block titles), in the document's language. */
export const labelsFor = (lang: string) => LABELS[lang.split('-')[0] ?? 'en'] ?? LABELS.en!;
