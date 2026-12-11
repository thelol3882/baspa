import type { ReactNode } from 'react';
import { useDocRefs } from '@/refs';
import s from './Toc.module.css';

interface Props {
  title?: ReactNode;
  /** 1: section headings only; 2: also their subsections. */
  depth?: 1 | 2;
}

/**
 * Table of contents from the document's own headings, each a link. Chromium
 * can't print target-counter(), so `npm run render` prints twice: the first
 * print shows where each heading landed, the second fills in these numbers.
 * Without a render (dev preview, single-file HTML) the page column stays blank.
 */
export function Toc({ title, depth = 2 }: Props) {
  const { toc, pages, labels } = useDocRefs();
  const entries = toc.filter((e) => e.level <= depth + 1);
  return (
    <nav className={s.toc} data-toc-skip data-needs-pages aria-label={typeof title === 'string' ? title : labels.contents}>
      <div className={s.title}>{title ?? labels.contents}</div>
      <ol className={s.list}>
        {entries.map((e) => (
          <li key={e.id} className={s.item} data-level={e.level}>
            <a href={`#${e.id}`} className={s.link}>
              <span className={s.text}>{e.text}</span>
              <span className={s.leader} aria-hidden />
              <span className={s.page}>{pages[e.id] ?? ''}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
