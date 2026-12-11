export type RefKind = 'figure' | 'table' | 'equation' | 'listing';

/**
 * Every word the kit prints by itself, in each document language. Blocks read
 * these through useDocRefs().labels, so a Kazakh document gets Kazakh labels
 * without any props. Add a language by adding one more object here.
 */
const en = {
  // Numbered captions and references
  figure: 'Figure',
  table: 'Table',
  equation: 'Equation',
  listing: 'Listing',
  page: 'p.',
  // Block titles
  contents: 'Contents',
  notes: 'Notes',
  references: 'References',
  // SignatureBlock
  date: 'Date',
  stamp: 'Stamp',
  // PricingOptions
  recommended: 'Recommended',
  // VersionBox, ChangeLog
  version: 'Version',
  status: 'Status',
  author: 'Author',
  changes: 'Changes',
  docControl: 'Document control',
  // RiskTable, RiskMatrix
  risk: 'Risk',
  likelihood: 'Likelihood',
  impact: 'Impact',
  riskLevel: 'Level',
  mitigation: 'Mitigation',
  owner: 'Owner',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  // Raci
  raciLegend: 'R responsible (does it) · A accountable (signs off) · C consulted · I informed',
};

export type Labels = typeof en;

const ru: Labels = {
  figure: 'Рисунок',
  table: 'Таблица',
  equation: 'Формула',
  listing: 'Листинг',
  page: 'с.',
  contents: 'Содержание',
  notes: 'Примечания',
  references: 'Список литературы',
  date: 'Дата',
  stamp: 'М.П.',
  recommended: 'Рекомендуем',
  version: 'Версия',
  status: 'Статус',
  author: 'Автор',
  changes: 'Изменения',
  docControl: 'Сведения о документе',
  risk: 'Риск',
  likelihood: 'Вероятность',
  impact: 'Влияние',
  riskLevel: 'Уровень',
  mitigation: 'Что делаем',
  owner: 'Ответственный',
  low: 'Низкая',
  medium: 'Средняя',
  high: 'Высокая',
  raciLegend: 'R исполняет · A отвечает и утверждает · C консультирует · I информируется',
};

const kk: Labels = {
  figure: 'Сурет',
  table: 'Кесте',
  equation: 'Формула',
  listing: 'Листинг',
  page: 'б.',
  contents: 'Мазмұны',
  notes: 'Ескертпелер',
  references: 'Әдебиеттер тізімі',
  date: 'Күні',
  stamp: 'М.О.',
  recommended: 'Ұсынамыз',
  version: 'Нұсқа',
  status: 'Күйі',
  author: 'Автор',
  changes: 'Өзгерістер',
  docControl: 'Құжат туралы',
  risk: 'Тәуекел',
  likelihood: 'Ықтималдық',
  impact: 'Әсер',
  riskLevel: 'Деңгей',
  mitigation: 'Шаралар',
  owner: 'Жауапты',
  low: 'Төмен',
  medium: 'Орташа',
  high: 'Жоғары',
  raciLegend: 'R орындайды · A жауап береді және бекітеді · C кеңес береді · I хабардар болады',
};

const LABELS: Record<string, Labels> = { en, ru, kk };

/** Words the kit prints itself, in the document's language (English when unknown). */
export const labelsFor = (lang: string): Labels => LABELS[lang.split('-')[0] ?? 'en'] ?? en;
