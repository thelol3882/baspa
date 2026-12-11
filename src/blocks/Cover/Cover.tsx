import type { ReactNode } from 'react';
import { usePreset } from '@/tokens/PresetContext';
import s from './Cover.module.css';

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small label above the title, e.g. "Отчёт" or "Course project". */
  kicker?: ReactNode;
  /** Pairs shown at the bottom: prepared for, date, period, author. */
  meta?: Array<[label: ReactNode, value: ReactNode]>;
}

/** Full-bleed first page with no header or footer (uses the "cover" page type). */
export function Cover({ title, subtitle, kicker, meta = [] }: Props) {
  const { tokens, logo } = usePreset();
  return (
    <section className={s.cover}>
      <div className={s.top}>
        {logo && <img className={s.logo} data-shape={tokens.brand.logoShape ?? 'square'} src={logo} alt={tokens.brand.name} />}
        <div className={s.brand}>
          <div className={s.brandName}>{tokens.brand.name}</div>
          {tokens.brand.tagline && <div className={s.tagline}>{tokens.brand.tagline}</div>}
        </div>
      </div>
      <div className={s.middle}>
        {kicker && <div className={s.kicker}>{kicker}</div>}
        <h1 className={s.title}>{title}</h1>
        {subtitle && <p className={s.subtitle}>{subtitle}</p>}
      </div>
      <div className={s.band}>
        <dl className={s.meta}>
          {meta.map(([label, value], i) => (
            <div key={i}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
