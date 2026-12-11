import type { ReactNode } from 'react';
import s from './StatGrid.module.css';

export interface Stat {
  label: ReactNode;
  value: ReactNode;
  /** Small line under the value, e.g. "+12% к октябрю". */
  note?: ReactNode;
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
}

/** Row of key numbers (KPI cards). */
export function StatGrid({ stats, columns }: { stats: Stat[]; columns?: number }) {
  return (
    <div className={s.grid} style={{ gridTemplateColumns: `repeat(${columns ?? Math.min(stats.length, 4)}, 1fr)` }}>
      {stats.map((st, i) => (
        <div className={s.card} key={i} data-tone={st.tone ?? 'neutral'}>
          <div className={s.label}>{st.label}</div>
          <div className={s.value}>{st.value}</div>
          {st.note && <div className={s.note}>{st.note}</div>}
        </div>
      ))}
    </div>
  );
}
