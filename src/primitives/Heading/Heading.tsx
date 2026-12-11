import type { ReactNode } from 'react';
import s from './Heading.module.css';

interface Props {
  level?: 1 | 2 | 3 | 4;
  /** Small label above the heading, e.g. "Section 2". */
  eyebrow?: string;
  /** Anchor for links, <Ref> and the table of contents. */
  id?: string;
  children: ReactNode;
}

export function Heading({ level = 2, eyebrow, id, children }: Props) {
  const Tag = `h${level}` as const;
  return (
    <div className={s.wrap} data-level={level}>
      {eyebrow && <div className={s.eyebrow}>{eyebrow}</div>}
      <Tag id={id} className={s[`h${level}`]}>
        {children}
      </Tag>
    </div>
  );
}
