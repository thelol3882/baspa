import type { ReactNode } from 'react';
import s from './Break.module.css';

/** Starts the next content on a new page. */
export function PageBreak() {
  return <div className={s.pageBreak} />;
}

/** Puts its children on landscape pages (for wide tables). */
export function Landscape({ children }: { children: ReactNode }) {
  return <section className={s.landscape}>{children}</section>;
}
