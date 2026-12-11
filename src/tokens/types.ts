/**
 * Design tokens for one preset (one brand or context: a client project,
 * university work, a personal doc). Every component reads only these, through
 * CSS custom properties, so a new preset restyles every document.
 */
export interface Tokens {
  /** Preset id, same as its folder name in presets/. */
  id: string;
  brand: {
    /** Name shown on covers and in the page footer. */
    name: string;
    /** Optional short line under the name on covers. */
    tagline?: string;
    /** Logo shape decides how covers and headers place it. */
    logoShape?: 'square' | 'wide' | 'round';
  };
  color: {
    /** Main brand color: cover band, heading accents, table header rule. */
    primary: string;
    /** Text drawn on top of primary. */
    onPrimary: string;
    /** Second color for small accents (badges, rules, chart bars). */
    accent: string;
    /** Body text. */
    ink: string;
    /** Secondary text: captions, meta, table subtext. */
    inkMuted: string;
    /** Page background (almost always white for print). */
    paper: string;
    /** Tinted background for callouts, zebra rows, stat cards. */
    surface: string;
    /** Hairlines and table borders. */
    border: string;
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
  font: {
    /** CSS font-family stack. List a Cyrillic-capable font for ru/kk text. */
    heading: string;
    body: string;
    mono: string;
    headingWeight: number;
    /** Optional letter-spacing for headings, e.g. "-0.01em". */
    headingTracking?: string;
  };
  type: {
    /** Body size in pt. 10 to 11 reads well on A4. */
    basePt: number;
    /** Modular scale ratio for headings, e.g. 1.25. */
    ratio: number;
    lineHeight: number;
  };
  shape: {
    /** Corner radius for cards, callouts and badges. 0 for a formal look. */
    radius: string;
  };
  page: {
    /** CSS page size: "A4", "Letter", "A4 landscape", or "210mm 297mm". */
    size: string;
    margin: { top: string; right: string; bottom: string; left: string };
  };
}

/**
 * How blocks behave for this brand or context, for the few settings that
 * really differ between projects. A prop passed in the document wins, then
 * these, then the kit's own default. Layout stays in each document's props.
 */
export interface BlockDefaults {
  /** Citation style for <References>. Kit default: 'apa'. */
  citeStyle?: 'apa' | 'ieee';
  /**
   * Locale for grouping numbers in charts, prices and totals, e.g. 'ru-RU'
   * prints 1 450 000,5. Kit default: the document's language.
   */
  numberLocale?: string;
  /** Currency for numbers given as money (prices, totals). Kit default: none, plain numbers. */
  currency?: { symbol: string; position?: 'before' | 'after'; decimals?: number };
  /**
   * How ISO dates ("2026-12-11") print in VersionBox and ChangeLog:
   * 'long' 11 December 2026, 'medium' 11 Dec 2026, 'numeric' 11.12.2026.
   * Kit default: 'medium'. Dates given as other text print as given.
   */
  dateStyle?: 'long' | 'medium' | 'numeric';
  /**
   * Stamp place under every signer in SignatureBlock. true uses the
   * language's label (М.П., М.О.); a string sets the label. Kit default: off.
   */
  stamp?: boolean | string;
  /** Chart series colors, in order. CSS colors or token variables. Kit default: primary, accent, info, success, warning, danger, muted. */
  chartColors?: string[];
}

/** What a preset module (presets/<id>/index.ts) exports by default. */
export interface Preset {
  tokens: Tokens;
  /** URL of the logo, imported in the preset module so Vite bundles it. */
  logo?: string;
  /** Optional per-project behaviour of blocks; see BlockDefaults. */
  defaults?: BlockDefaults;
}

export const definePreset = (preset: Preset): Preset => preset;
