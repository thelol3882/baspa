import type { ReactNode } from 'react';
import s from './Totals.module.css';

interface Props {
  /** Lines before the grand total, e.g. subtotal, discount, transport. */
  lines: Array<[label: ReactNode, value: ReactNode]>;
  total: [label: ReactNode, value: ReactNode];
}

/** Right-aligned money summary for invoices and statements. */
export function Totals({ lines, total }: Props) {
  return (
    <div className={s.wrap}>
      <dl className={s.list}>
        {lines.map(([l, v], i) => (
          <div key={i} className={s.line}>
            <dt>{l}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div className={s.total}>
          <dt>{total[0]}</dt>
          <dd>{total[1]}</dd>
        </div>
      </dl>
    </div>
  );
}
