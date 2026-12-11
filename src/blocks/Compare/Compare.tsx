import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/primitives/Icon/Icon';
import s from './Compare.module.css';

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

export interface ComparePanel {
  title: ReactNode;
  /** Small mark before the items: check for yes, cross for no, dot otherwise. */
  tone?: Tone;
  items?: ReactNode[];
  /** Free content instead of (or after) items. */
  children?: ReactNode;
}

const MARK: Record<Tone, IconName> = {
  success: 'check',
  danger: 'cross',
  neutral: 'dot',
  brand: 'dot',
  warning: 'bang',
  info: 'dot',
};

/**
 * Side-by-side panels for things read against each other: in scope / out of
 * scope, plan A / plan B, before / after. Never splits across pages.
 */
export function Compare({ panels }: { panels: ComparePanel[] }) {
  return (
    <div className={s.grid} style={{ gridTemplateColumns: `repeat(${panels.length}, 1fr)` }}>
      {panels.map((p, i) => {
        const tone = p.tone ?? 'neutral';
        return (
          <section key={i} className={s.panel} data-tone={tone}>
            <div className={s.title}>{p.title}</div>
            {p.items && (
              <ul className={s.items}>
                {p.items.map((it, j) => (
                  <li key={j}>
                    <span className={s.mark}>
                      <Icon name={MARK[tone]} size="0.95em" />
                    </span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            )}
            {p.children}
          </section>
        );
      })}
    </div>
  );
}
