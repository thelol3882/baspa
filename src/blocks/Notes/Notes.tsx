import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDocRefs } from '@/refs';
import s from './Notes.module.css';

/**
 * Footnotes for print. Chromium can't float a note to the bottom of its page
 * (`float: footnote` is unsupported), so notes collect at the end of the
 * nearest <NotesArea>: every <Section> has one, and a document can add its
 * own at the end. Numbers run through the whole document, and the marker and
 * the note link to each other.
 */
const AreaCtx = createContext<HTMLElement | null>(null);

export function NotesArea({ children, title }: { children: ReactNode; title?: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return (
    <AreaCtx.Provider value={el}>
      {children}
      <aside className={s.area} aria-label="Notes">
        {title && <div className={s.title}>{title}</div>}
        <ol ref={setEl} className={s.list} />
      </aside>
    </AreaCtx.Provider>
  );
}

/** A footnote: prints a superscript number here and the text in the notes below. */
export function Note({ children }: { children: ReactNode }) {
  const id = `fn${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const area = useContext(AreaCtx);
  const { notes } = useDocRefs();
  const n = notes[id];
  return (
    <>
      <sup className={s.marker} data-note-id={id}>
        <a id={`${id}-ref`} href={`#${id}`}>
          {n ?? '0'}
        </a>
      </sup>
      {area &&
        createPortal(
          <li id={id} className={s.note} value={n}>
            <a className={s.back} href={`#${id}-ref`}>
              {n ?? '0'}
            </a>
            <span>{children}</span>
          </li>,
          area,
        )}
    </>
  );
}
