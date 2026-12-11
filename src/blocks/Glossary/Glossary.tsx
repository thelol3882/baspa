import type { ReactNode } from 'react';
import s from './Glossary.module.css';

/**
 * Terms and their meaning, for specs and handovers where the client and the
 * developer must mean the same thing by a word. Sorted unless `sort={false}`.
 */
export function Glossary({ terms, sort = true }: { terms: Array<[string, ReactNode]>; sort?: boolean }) {
  const list = sort ? [...terms].sort((a, b) => a[0].localeCompare(b[0])) : terms;
  return (
    <dl className={s.list}>
      {list.map(([term, def]) => (
        <div key={term} className={s.row}>
          <dt>{term}</dt>
          <dd>{def}</dd>
        </div>
      ))}
    </dl>
  );
}
