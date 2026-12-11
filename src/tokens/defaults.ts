import { useDocRefs } from '@/refs';
import { usePreset } from './PresetContext';
import type { BlockDefaults } from './types';

/** The kit's own defaults, used when neither the document nor the preset sets a value. */
export const KIT_DEFAULTS = {
  citeStyle: 'apa',
  dateStyle: 'medium',
  stamp: false,
  chartColors: [
    'var(--c-primary)',
    'var(--c-accent)',
    'var(--c-info)',
    'var(--c-success)',
    'var(--c-warning)',
    'var(--c-danger)',
    'var(--c-ink-muted)',
  ],
} satisfies BlockDefaults;

/** The preset's block defaults over the kit's. A prop passed in the document still wins over both. */
export function useDefaults() {
  const d = usePreset().defaults ?? {};
  return {
    citeStyle: d.citeStyle ?? KIT_DEFAULTS.citeStyle,
    numberLocale: d.numberLocale,
    currency: d.currency,
    dateStyle: d.dateStyle ?? KIT_DEFAULTS.dateStyle,
    stamp: d.stamp ?? KIT_DEFAULTS.stamp,
    chartColors: d.chartColors?.length ? d.chartColors : KIT_DEFAULTS.chartColors,
  };
}

// Narrow no-break spaces are missing from many fonts; print a plain no-break space.
const tidy = (s: string) => s.replace(/ /g, ' ');
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Number, money and date formatting in the preset's style and the document's language. */
export function useFormat() {
  const { lang } = useDocRefs();
  const d = useDefaults();
  const locale = d.numberLocale ?? lang;
  const number = (n: number, decimals?: number) =>
    tidy(new Intl.NumberFormat(locale, decimals === undefined ? {} : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n));
  const money = (n: number) => {
    const c = d.currency;
    if (!c) return number(n);
    const v = number(n, c.decimals ?? 0);
    return c.position === 'before' ? `${c.symbol}${v}` : `${v} ${c.symbol}`;
  };
  const date = (value: string) => {
    const m = ISO_DATE.exec(value);
    if (!m) return value;
    if (d.dateStyle === 'numeric') return `${m[3]}.${m[2]}.${m[1]}`;
    const when = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
    // Plain English gets day-first dates (11 December 2026), as in the rest of the kit.
    return tidy(new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: d.dateStyle === 'long' ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' }).format(when));
  };
  return { number, money, date };
}

/** Chart series colors from the preset (or the kit), cycling when there are more series. */
export function useSeriesColors() {
  const colors = useDefaults().chartColors;
  return (i: number) => colors[i % colors.length]!;
}
