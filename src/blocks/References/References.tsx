import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { track } from '@/app/pending';
import { useDocRefs } from '@/refs';
import { useDefaults } from '@/tokens/defaults';
import { formatReferences, type CiteStyle, type CslItem, type Formatted } from './citeproc';
import s from './References.module.css';

interface Ctx {
  style: CiteStyle;
  formatted: Formatted | null;
  order: string[];
}
const RefsCtx = createContext<Ctx | null>(null);

/**
 * Wrap the document body (or the part that cites) in <References>, then use
 * <Cite id="…"/> in the text and <Bibliography/> where the list should print.
 * Sources are CSL-JSON, which Zotero, Mendeley and doi.org export.
 */
export function References({ items, style: styleProp, children }: { items: CslItem[]; style?: CiteStyle; children: ReactNode }) {
  const style = styleProp ?? useDefaults().citeStyle;
  const { cites } = useDocRefs();
  const [formatted, setFormatted] = useState<Formatted | null>(null);
  const key = `${style}|${cites.join(',')}`;
  useEffect(() => {
    let live = true;
    track(formatReferences(items, style, cites)).then((f) => live && setFormatted(f));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const missing = cites.filter((id) => !items.some((i) => i.id === id));
  if (missing.length) console.error(`Cited but not in the references: ${missing.join(', ')}`);
  return <RefsCtx.Provider value={{ style, formatted, order: cites }}>{children}</RefsCtx.Provider>;
}

function useRefs() {
  const c = useContext(RefsCtx);
  if (!c) throw new Error('<Cite> and <Bibliography> must be inside <References>');
  return c;
}

/**
 * In-text citation. APA: "(Lamport, 1978)"; IEEE: "[1]". Several ids cite
 * together: <Cite id={['a', 'b']} />. `page` adds a locator: "p. 12".
 */
export function Cite({ id, page }: { id: string | string[]; page?: string }) {
  const { style, formatted, order } = useRefs();
  const ids = Array.isArray(id) ? id : [id];
  let text: string;
  if (style === 'ieee') {
    const nums = ids.map((i) => order.indexOf(i) + 1).filter((n) => n > 0);
    text = nums.length ? nums.map((n) => `[${n}${page ? `, p. ${page}` : ''}]`).join(', ') : '[0]';
  } else {
    const parts = ids.map((i) => formatted?.inText[i]?.replace(/^\(|\)$/g, '') ?? '…');
    text = `(${parts.join('; ')}${page ? `, p. ${page}` : ''})`;
  }
  return (
    <a className={s.cite} data-cite={ids.join(' ')} href={`#ref-${ids[0]}`}>
      {text}
    </a>
  );
}

/** The reference list: only the sources the text cites, formatted in the chosen style. */
export function Bibliography({ title }: { title?: ReactNode }) {
  const { style, formatted } = useRefs();
  const { labels } = useDocRefs();
  return (
    <section className={s.bib}>
      {title !== null && <h2 className={s.title}>{title ?? labels.references}</h2>}
      <ol className={s.list} data-style={style}>
        {formatted?.entries.map((e, i) => (
          <li key={e.id} id={`ref-${e.id}`} className={s.entry}>
            {style === 'ieee' && <span className={s.num}>[{i + 1}]</span>}
            <span dangerouslySetInnerHTML={{ __html: linkify(e.html) }} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Make printed DOIs and URLs clickable in the PDF. */
const linkify = (html: string) =>
  html.replace(/(?<!href=")(https?:\/\/[^\s<]+[^\s<.,;)])/g, '<a href="$1">$1</a>').replace(/doi: (10\.\d{4,}\/[^\s<]+[^\s<.,;)])/g, 'doi: <a href="https://doi.org/$1">$1</a>');
