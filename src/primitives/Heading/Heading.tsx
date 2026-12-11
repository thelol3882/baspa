import type { ReactNode } from 'react';
import s from './Heading.module.css';

interface Props {
  level?: 1 | 2 | 3 | 4;
  /** Small label above the heading, e.g. "Section 2". */
  eyebrow?: string;
  children: ReactNode;
}

export function Heading({ level = 2, eyebrow, children }: Props) {
  const Tag = `h${level}` as const;
  return (
    <div className={s.wrap} data-level={level}>
      {eyebrow && <div className={s.eyebrow}>{eyebrow}</div>}
      <Tag className={s[`h${level}`]}>{children}</Tag>
    </div>
  );
}
