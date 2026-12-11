import type { ReactNode } from 'react';
import s from './List.module.css';

interface Props {
  items: ReactNode[];
  ordered?: boolean;
}

/** Bulleted or numbered list with brand-colored markers. */
export function List({ items, ordered = false }: Props) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={ordered ? s.ol : s.ul}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}
