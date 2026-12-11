import type { ReactNode } from 'react';
import s from './Sources.module.css';

export interface Source {
  /** What the link is, e.g. "Google: требования к удалению аккаунта". */
  title: ReactNode;
  url: string;
  /** Optional caveat, e.g. "статья 2019 года". */
  note?: ReactNode;
}

interface Props {
  items: Source[];
  /** Show 1, 2, 3 before each item, for citing by number. */
  numbered?: boolean;
}

/**
 * References and links. Each address is printed in full (a paper copy has no
 * hover) and stays clickable in the PDF; long addresses wrap anywhere instead
 * of running off the page.
 */
export function Sources({ items, numbered = false }: Props) {
  const Tag = numbered ? 'ol' : 'ul';
  return (
    <Tag className={s.list} data-numbered={numbered || undefined}>
      {items.map((it, i) => (
        <li key={i} className={s.item}>
          <span className={s.title}>{it.title}</span>
          {it.note && <span className={s.note}>{it.note}</span>}
          <a className={s.url} href={it.url}>
            {it.url.replace(/^https?:\/\//, '')}
          </a>
        </li>
      ))}
    </Tag>
  );
}
