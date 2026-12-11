import type { ReactNode } from 'react';
import s from './Text.module.css';

interface Props {
  children: ReactNode;
  /** lead: larger intro paragraph. small: captions and notes. muted: secondary text. */
  variant?: 'body' | 'lead' | 'small' | 'muted';
  align?: 'left' | 'center' | 'right' | 'justify';
}

export function Text({ children, variant = 'body', align }: Props) {
  return (
    <p className={s[variant]} style={align ? { textAlign: align } : undefined}>
      {children}
    </p>
  );
}

/** Inline emphasis in the brand color. */
export function Mark({ children }: { children: ReactNode }) {
  return <strong className={s.mark}>{children}</strong>;
}

/** Inline code or identifiers. */
export function Code({ children }: { children: ReactNode }) {
  return <code className={s.code}>{children}</code>;
}
