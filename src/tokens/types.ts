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

/** What a preset module (presets/<id>/index.ts) exports by default. */
export interface Preset {
  tokens: Tokens;
  /** URL of the logo, imported in the preset module so Vite bundles it. */
  logo?: string;
}

export const definePreset = (preset: Preset): Preset => preset;
