import type { ReactNode } from 'react';
import s from './Badge.module.css';

interface Props {
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
  children: ReactNode;
}

/** Small status pill, e.g. "Оплачено" / "Paid". */
export function Badge({ tone = 'neutral', children }: Props) {
  return (
    <span className={s.badge} data-tone={tone}>
      {children}
    </span>
  );
}
