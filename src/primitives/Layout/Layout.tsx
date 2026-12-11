import type { CSSProperties, ReactNode } from 'react';
import s from './Layout.module.css';

/** Side-by-side columns. Pass a template like "2fr 1fr" for uneven widths. */
export function Columns({ children, template, gap = 'var(--space-4)' }: { children: ReactNode; template?: string; gap?: string }) {
  const count = Array.isArray(children) ? children.length : 1;
  const style: CSSProperties = { gridTemplateColumns: template ?? `repeat(${count}, 1fr)`, gap };
  return (
    <div className={s.columns} style={style}>
      {children}
    </div>
  );
}

/** Keeps its children on one page (moves them to the next page if needed). */
export function KeepTogether({ children }: { children: ReactNode }) {
  return <div className={s.keep}>{children}</div>;
}

/** Thin horizontal rule. */
export function Divider() {
  return <hr className={s.divider} />;
}

/** Vertical gap. */
export function Spacer({ size = 3 }: { size?: 1 | 2 | 3 | 4 | 5 }) {
  return <div style={{ height: `var(--space-${size})` }} />;
}
