import type { ReactNode } from 'react';
import { useFormat } from '@/tokens/defaults';
import s from './Totals.module.css';

/** A number prints in the preset's money format (e.g. 1 450 000 ₸); text prints as given. */
type Amount = number | ReactNode;

interface Props {
  /** Lines before the grand total, e.g. subtotal, discount, transport. */
  lines: Array<[label: ReactNode, value: Amount]>;
  total: [label: ReactNode, value: Amount];
}

/** Right-aligned money summary for invoices and statements. */
export function Totals({ lines, total }: Props) {
  const { money } = useFormat();
  const show = (v: Amount) => (typeof v === 'number' ? money(v) : v);
  return (
    <div className={s.wrap}>
      <dl className={s.list}>
        {lines.map(([l, v], i) => (
          <div key={i} className={s.line}>
            <dt>{l}</dt>
            <dd>{show(v)}</dd>
          </div>
        ))}
        <div className={s.total}>
          <dt>{total[0]}</dt>
          <dd>{show(total[1])}</dd>
        </div>
      </dl>
    </div>
  );
}
