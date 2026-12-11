import type { ReactNode } from 'react';
import s from './Callout.module.css';

interface Props {
  tone?: 'brand' | 'info' | 'success' | 'warning' | 'danger';
  title?: ReactNode;
  children: ReactNode;
}

/** Highlighted note. Never splits across pages. */
export function Callout({ tone = 'brand', title, children }: Props) {
  return (
    <aside className={s.callout} data-tone={tone}>
      {title && <div className={s.title}>{title}</div>}
      <div className={s.body}>{children}</div>
    </aside>
  );
}
