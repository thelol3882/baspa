import type { ReactNode } from 'react';
import { Heading } from '@/primitives';
import s from './Section.module.css';

interface Props {
  title: ReactNode;
  eyebrow?: string;
  level?: 2 | 3;
  /** Start this section on a new page. */
  newPage?: boolean;
  children: ReactNode;
}

/** A titled part of a document. The title never ends up alone at a page bottom. */
export function Section({ title, eyebrow, level = 2, newPage = false, children }: Props) {
  return (
    <section className={s.section} data-new-page={newPage || undefined}>
      <Heading level={level} eyebrow={eyebrow}>
        {title}
      </Heading>
      {children}
    </section>
  );
}
