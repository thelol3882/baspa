import type { Tokens } from '@/tokens/types';

export interface PageChrome {
  /** Left side of the footer, e.g. "Acme · Monthly report". */
  footerLeft?: string;
  /** Right side of the header, e.g. a document number or date. */
  headerRight?: string;
  /** Page number format. {page} and {pages} are replaced by counters. */
  pageNumber?: string | false;
}

/** Escapes text for a CSS string literal. */
const cssString = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"`;

/** Builds CSS content for a template like "{page} / {pages}". */
function pageNumberContent(template: string): string {
  const parts = template.split(/(\{page\}|\{pages\})/).filter(Boolean);
  return parts
    .map((p) => (p === '{page}' ? 'counter(page)' : p === '{pages}' ? 'counter(pages)' : cssString(p)))
    .join(' ');
}

/**
 * @page rules with header and footer in the page margin boxes.
 * Margin boxes need Chrome/Chromium 131 or newer. Values are written as
 * literals (not var()) because margin boxes don't reliably see custom properties.
 */
export function pageRules(t: Tokens, chrome: PageChrome): string {
  const m = t.page.margin;
  const box = (content: string, align: 'left' | 'right') => `
    content: ${content};
    font-family: ${t.font.body};
    font-size: ${Math.round(t.type.basePt * 0.78 * 10) / 10}pt;
    color: ${t.color.inkMuted};
    text-align: ${align};
    vertical-align: middle;`;

  const pageNo = chrome.pageNumber === false ? null : pageNumberContent(chrome.pageNumber ?? '{page} / {pages}');

  return `
@page {
  size: ${t.page.size};
  margin: ${m.top} ${m.right} ${m.bottom} ${m.left};
  ${chrome.footerLeft ? `@bottom-left { ${box(cssString(chrome.footerLeft), 'left')} }` : ''}
  ${pageNo ? `@bottom-right { ${box(pageNo, 'right')} }` : ''}
  ${chrome.headerRight ? `@top-right { ${box(cssString(chrome.headerRight), 'right')} }` : ''}
}
/* Full-bleed cover: no margins, no header or footer. */
@page cover {
  margin: 0;
  @bottom-left { content: none; }
  @bottom-right { content: none; }
  @top-right { content: none; }
}
/* Landscape pages for wide tables: <Landscape> switches to this page type. */
@page wide {
  size: ${t.page.size.includes('landscape') ? t.page.size : `${t.page.size.split(' ')[0]} landscape`};
}
`;
}
