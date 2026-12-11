import type { ReactNode } from 'react';
import s from './List.module.css';

interface Props {
  items: ReactNode[];
  ordered?: boolean;
  /** Empty checkboxes instead of bullets: things to prepare or tick off on paper. */
  check?: boolean;
}

/** Bulleted, numbered or checkbox list with brand-colored markers. */
export function List({ items, ordered = false, check = false }: Props) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={ordered ? s.ol : check ? s.check : s.ul}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}
