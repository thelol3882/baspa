import type { ReactNode } from 'react';
import s from './KeyPoints.module.css';

export interface KeyPoint {
  /** The point in one line, read first. */
  title: ReactNode;
  /** Detail under it. */
  body?: ReactNode;
  tone?: 'brand' | 'success' | 'warning' | 'danger' | 'info';
}

/**
 * Numbered summary points, for an executive summary at the top of a document:
 * each point's first line in bold, the detail under it.
 */
export function KeyPoints({ items }: { items: KeyPoint[] }) {
  return (
    <ol className={s.list}>
      {items.map((it, i) => (
        <li key={i} className={s.item} data-tone={it.tone ?? 'brand'}>
          <span className={s.num}>{i + 1}</span>
          <div>
            <div className={s.title}>{it.title}</div>
            {it.body && <div className={s.body}>{it.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
