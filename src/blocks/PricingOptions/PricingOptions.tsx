import type { ReactNode } from 'react';
import { Icon } from '@/primitives/Icon/Icon';
import { useDocRefs } from '@/refs';
import { useFormat } from '@/tokens/defaults';
import s from './PricingOptions.module.css';

export interface PricingOption {
  name: ReactNode;
  /** A number is printed in the preset's money format; text is printed as given. */
  price: number | ReactNode;
  /** Small text after the price: "one-off", "per month", "+ VAT". */
  period?: ReactNode;
  /** One line on who this option is for. */
  summary?: ReactNode;
  includes?: ReactNode[];
  /** What this option leaves out, printed with a cross. */
  excludes?: ReactNode[];
  /** Short facts under the lists: timeline, support, payment terms. */
  facts?: Array<[ReactNode, ReactNode]>;
  /** Highlights the option and prints `badge` above its name. */
  recommended?: boolean;
  badge?: ReactNode;
}

/**
 * Two or three options side by side (packages, tiers, scopes), each with its
 * price, what's in and out, and a few facts. Always printed on one page.
 */
export function PricingOptions({ options, note }: { options: PricingOption[]; note?: ReactNode }) {
  const { labels } = useDocRefs();
  const fmt = useFormat();
  return (
    <div className={s.wrap}>
      <div className={s.grid} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o, i) => (
          <div key={i} className={s.card} data-recommended={o.recommended || undefined}>
            <div className={s.badgeRow}>{o.recommended && <span className={s.badge}>{o.badge ?? labels.recommended}</span>}</div>
            <div className={s.name}>{o.name}</div>
            <div className={s.price}>
              <span className={s.amount}>{typeof o.price === 'number' ? fmt.money(o.price) : o.price}</span>
              {o.period && <span className={s.period}>{o.period}</span>}
            </div>
            {o.summary && <div className={s.summary}>{o.summary}</div>}
            {(o.includes?.length || o.excludes?.length) && (
              <ul className={s.items}>
                {o.includes?.map((it, j) => (
                  <li key={`i${j}`}>
                    <Icon name="check" style={{ color: 'var(--c-success)' }} />
                    <span>{it}</span>
                  </li>
                ))}
                {o.excludes?.map((it, j) => (
                  <li key={`e${j}`} className={s.out}>
                    <Icon name="cross" style={{ color: 'var(--c-ink-muted)' }} />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            )}
            {o.facts && (
              <dl className={s.facts}>
                {o.facts.map(([k, v], j) => (
                  <div key={j}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))}
      </div>
      {note && <div className={s.note}>{note}</div>}
    </div>
  );
}
