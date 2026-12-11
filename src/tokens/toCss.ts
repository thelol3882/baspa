import type { Tokens } from './types';

const round = (n: number) => Math.round(n * 100) / 100;

const SIZES: Record<string, [string, string]> = {
  a3: ['297mm', '420mm'],
  a4: ['210mm', '297mm'],
  a5: ['148mm', '210mm'],
  letter: ['8.5in', '11in'],
  legal: ['8.5in', '14in'],
};

/** Page width and height for a CSS page size like "A4", "A4 landscape" or "210mm 297mm". */
export function pageDimensions(size: string): { width: string; height: string } {
  const parts = size.trim().toLowerCase().split(/\s+/);
  const landscape = parts.includes('landscape');
  const named = parts.find((p) => p in SIZES);
  let [w, h] = named ? SIZES[named]! : [parts[0] ?? '210mm', parts[1] ?? '297mm'];
  if (landscape) [w, h] = [h, w];
  return { width: w, height: h };
}

/** Turns tokens into CSS custom properties on :root. Components use only these. */
export function tokensToCss(t: Tokens): string {
  const step = (n: number) => `${round(t.type.basePt * t.type.ratio ** n)}pt`;
  const dims = pageDimensions(t.page.size);
  const vars: Record<string, string> = {
    '--page-width': dims.width,
    '--page-height': dims.height,
    '--c-primary': t.color.primary,
    '--c-on-primary': t.color.onPrimary,
    '--c-accent': t.color.accent,
    '--c-ink': t.color.ink,
    '--c-ink-muted': t.color.inkMuted,
    '--c-paper': t.color.paper,
    '--c-surface': t.color.surface,
    '--c-border': t.color.border,
    '--c-success': t.color.success,
    '--c-warning': t.color.warning,
    '--c-danger': t.color.danger,
    '--c-info': t.color.info,
    '--f-heading': t.font.heading,
    '--f-body': t.font.body,
    '--f-mono': t.font.mono,
    '--fw-heading': String(t.font.headingWeight),
    '--tracking-heading': t.font.headingTracking ?? 'normal',
    '--fs-xs': step(-2),
    '--fs-sm': step(-1),
    '--fs-base': step(0),
    '--fs-lg': step(1),
    '--fs-xl': step(2),
    '--fs-2xl': step(3),
    '--fs-3xl': step(4),
    '--fs-display': step(6),
    '--lh': String(t.type.lineHeight),
    '--radius': t.shape.radius,
    // Spacing follows the body size so a denser preset tightens everything.
    '--space-1': `${round(t.type.basePt * 0.35)}pt`,
    '--space-2': `${round(t.type.basePt * 0.7)}pt`,
    '--space-3': `${round(t.type.basePt * 1.1)}pt`,
    '--space-4': `${round(t.type.basePt * 1.6)}pt`,
    '--space-5': `${round(t.type.basePt * 2.4)}pt`,
    '--page-margin-top': t.page.margin.top,
    '--page-margin-right': t.page.margin.right,
    '--page-margin-bottom': t.page.margin.bottom,
    '--page-margin-left': t.page.margin.left,
  };
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `:root {\n${body}\n}`;
}
