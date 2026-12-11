import type { ReactNode } from 'react';
import s from './KeyValue.module.css';

interface Props {
  items: Array<[label: ReactNode, value: ReactNode]>;
  /** Two columns of pairs side by side. */
  columns?: 1 | 2;
}

/** Label/value pairs: document details, client info, totals. */
export function KeyValue({ items, columns = 1 }: Props) {
  return (
    <dl className={s.list} data-columns={columns}>
      {items.map(([label, value], i) => (
        <div className={s.row} key={i}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
