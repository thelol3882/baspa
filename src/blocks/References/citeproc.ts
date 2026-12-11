import { Cite, plugins } from '@citation-js/core';
import '@citation-js/plugin-csl';
import ieee from './ieee.csl?raw';

/**
 * Citation formatting by citation.js with the official CSL styles, the same
 * style files Zotero and Mendeley use. APA (7th edition) ships with
 * citation.js; IEEE is bundled here from the CSL styles repository
 * (CC BY-SA 3.0, see the header of ieee.csl).
 */
export type CiteStyle = 'apa' | 'ieee';

/** One source in CSL-JSON, the format Zotero exports ("Export → CSL JSON"). */
export interface CslItem {
  id: string;
  type: string;
  title: string;
  author?: Array<{ family?: string; given?: string; literal?: string }>;
  issued?: { 'date-parts': Array<Array<number | string>> };
  [key: string]: unknown;
}

let registered = false;
function setup() {
  if (registered) return;
  const csl = plugins.config.get('@csl') as { styles: { add(name: string, xml: string): void } };
  csl.styles.add('ieee', ieee);
  registered = true;
}

/** CSL wants strings for volume, issue and page; JSON often has numbers. */
const clean = (items: CslItem[]) =>
  items.map((it) => {
    const out: Record<string, unknown> = { ...it };
    for (const k of ['volume', 'issue', 'page', 'number', 'edition']) if (typeof out[k] === 'number') out[k] = String(out[k]);
    return out;
  });

export interface Formatted {
  /** id → in-text citation, e.g. "(Lamport, 1978)". IEEE numbers are added by the caller. */
  inText: Record<string, string>;
  /** Bibliography entries in print order: id and HTML. */
  entries: Array<{ id: string; html: string }>;
}

export async function formatReferences(items: CslItem[], style: CiteStyle, order: string[]): Promise<Formatted> {
  setup();
  const template = style === 'apa' ? 'apa' : 'ieee';
  // citation.js bundles en-US terms; ru/kk documents still get English "pp.", "vol." etc.
  const locale = 'en-US';
  const cited = order.filter((id) => items.some((i) => i.id === id));
  // citation.js's typings miss the CSL plugin's options (template, entry, lang).
  const cite = new Cite(clean(items)) as unknown as { format(kind: string, opts: Record<string, unknown>): string };
  const inText: Record<string, string> = {};
  if (style === 'apa') {
    for (const id of cited) inText[id] = cite.format('citation', { template, lang: locale, entry: [id] });
  }
  // IEEE lists sources in the order they're first cited; APA sorts by author.
  const html = cite.format('bibliography', { template, lang: locale, format: 'html', entry: cited });
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const entries = Array.from(doc.querySelectorAll<HTMLElement>('.csl-entry')).map((el) => ({
    id: el.dataset.cslEntryId ?? '',
    html: (el.querySelector('.csl-right-inline') ?? el).innerHTML,
  }));
  return { inText, entries };
}
