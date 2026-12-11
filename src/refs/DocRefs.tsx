import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { labelsFor, type RefKind } from './labels';

/**
 * Numbers that depend on the whole document: figure and table numbers,
 * footnote numbers, citation order (IEEE numbers sources by first citation),
 * the headings for the table of contents and the pages they print on.
 *
 * Components mark themselves with data attributes; after each render this
 * provider reads the DOM in document order and re-renders once with the
 * numbers. Page numbers come from the render script, which prints the PDF,
 * reads where each heading landed and hands that back (window.__BASPA_PAGES__).
 */
export interface TocEntry {
  id: string;
  text: string;
  level: number;
}

interface RefState {
  numbers: Record<string, { kind: RefKind; n: number }>;
  notes: Record<string, number>;
  cites: string[];
  toc: TocEntry[];
  pages: Record<string, number>;
}

interface RefApi extends RefState {
  lang: string;
  labels: ReturnType<typeof labelsFor>;
}

const empty: RefState = { numbers: {}, notes: {}, cites: [], toc: [], pages: {} };
const Ctx = createContext<RefApi>({ ...empty, lang: 'en', labels: labelsFor('en') });

declare global {
  interface Window {
    /** Heading id → printed page number, set by the render script before the second print. */
    __BASPA_PAGES__?: Record<string, number>;
  }
}

function slug(text: string, used: Set<string>): string {
  const base =
    'h-' +
      text
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48) || 'section';
  let id = base;
  for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
  used.add(id);
  return id;
}

function scan(root: HTMLElement): Omit<RefState, 'pages'> {
  const numbers: RefState['numbers'] = {};
  const counts: Record<string, number> = {};
  root.querySelectorAll<HTMLElement>('[data-ref-kind][data-ref-id]').forEach((el) => {
    const kind = el.dataset.refKind as RefKind;
    const id = el.dataset.refId!;
    if (numbers[id]) return;
    counts[kind] = (counts[kind] ?? 0) + 1;
    numbers[id] = { kind, n: counts[kind]! };
  });

  const notes: RefState['notes'] = {};
  root.querySelectorAll<HTMLElement>('[data-note-id]').forEach((el, i) => {
    notes[el.dataset.noteId!] = i + 1;
  });

  const cites: string[] = [];
  root.querySelectorAll<HTMLElement>('[data-cite]').forEach((el) => {
    for (const id of el.dataset.cite!.split(' ')) if (id && !cites.includes(id)) cites.push(id);
  });

  const used = new Set<string>();
  const toc: TocEntry[] = [];
  root.querySelectorAll<HTMLElement>('h2, h3').forEach((h) => {
    if (h.closest('[data-toc-skip]')) return;
    if (!h.id) h.id = slug(h.textContent ?? '', used);
    else used.add(h.id);
    toc.push({ id: h.id, text: (h.textContent ?? '').trim(), level: Number(h.tagName[1]) });
  });
  return { numbers, notes, cites, toc };
}

export function DocRefsProvider({ lang, children }: { lang: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RefState>({ ...empty, pages: window.__BASPA_PAGES__ ?? {} });

  // Every render: read the DOM, update only if something changed (so it settles).
  useLayoutEffect(() => {
    if (!root.current) return;
    const next = scan(root.current);
    setState((prev) => {
      const merged = { ...next, pages: prev.pages };
      return JSON.stringify(merged) === JSON.stringify(prev) ? prev : merged;
    });
  });

  useEffect(() => {
    const onPages = () => setState((prev) => ({ ...prev, pages: { ...(window.__BASPA_PAGES__ ?? {}) } }));
    window.addEventListener('baspa:pages', onPages);
    return () => window.removeEventListener('baspa:pages', onPages);
  }, []);

  return (
    <Ctx.Provider value={{ ...state, lang, labels: labelsFor(lang) }}>
      <div ref={root} style={{ display: 'contents' }}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export const useDocRefs = () => useContext(Ctx);

/** "Figure 3" for a numbered thing, or null before the first scan. */
export function useRefLabel(id: string): string | null {
  const { numbers, labels } = useDocRefs();
  const entry = numbers[id];
  return entry ? `${labels[entry.kind]} ${entry.n}` : null;
}
