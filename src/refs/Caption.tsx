import type { ReactNode } from 'react';
import { useDocRefs, useRefLabel } from './DocRefs';
import type { RefKind } from './labels';
import s from './refs.module.css';

/**
 * Caption with an automatic number: "Figure 2. Request flow". The number
 * follows document order, so moving a figure renumbers everything, including
 * every <Ref> that points to it. Without an id the caption is not numbered.
 */
export function Caption({ kind, id, children }: { kind: RefKind; id?: string; children?: ReactNode }) {
  const label = useRefLabel(id ?? '');
  const { labels } = useDocRefs();
  if (!id) return <>{children}</>;
  return (
    <span data-ref-kind={kind} data-ref-id={id}>
      <span className={s.label}>{label ?? `${labels[kind]} 0`}.</span> {children}
    </span>
  );
}

/**
 * Cross-reference: "see <Ref to="arch" />" prints "see Figure 2" as an
 * internal link. Pointing at a heading prints the heading's text, plus its
 * page when `page` is set and the PDF render has measured it.
 */
export function Ref({ to, page = false }: { to: string; page?: boolean }) {
  const { numbers, toc, pages, labels } = useDocRefs();
  const entry = numbers[to];
  const heading = toc.find((h) => h.id === to);
  const text = entry ? `${labels[entry.kind]} ${entry.n}` : heading ? `«${heading.text}»` : '??';
  const p = pages[to];
  return (
    <a className={s.ref} href={`#${to}`} data-needs-pages={page || undefined}>
      {text}
      {page && p ? `, ${labels.page} ${p}` : ''}
    </a>
  );
}
