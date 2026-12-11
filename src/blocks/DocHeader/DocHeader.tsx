import type { ReactNode } from 'react';
import { usePreset } from '@/tokens/PresetContext';
import s from './DocHeader.module.css';

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right-aligned details: number, date, recipient. */
  meta?: Array<[label: ReactNode, value: ReactNode]>;
}

/** Compact letterhead for documents without a cover (letters, invoices, one-pagers). */
export function DocHeader({ title, subtitle, meta = [] }: Props) {
  const { tokens, logo } = usePreset();
  return (
    <header className={s.header}>
      <div className={s.left}>
        <div className={s.brandRow}>
          {logo && <img className={s.logo} src={logo} alt={tokens.brand.name} />}
          <span className={s.brand}>{tokens.brand.name}</span>
        </div>
        <h1 className={s.title}>{title}</h1>
        {subtitle && <p className={s.subtitle}>{subtitle}</p>}
      </div>
      {meta.length > 0 && (
        <dl className={s.meta}>
          {meta.map(([label, value], i) => (
            <div key={i}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
