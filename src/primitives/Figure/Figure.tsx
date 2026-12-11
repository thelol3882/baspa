import type { ReactNode } from 'react';
import s from './Figure.module.css';

interface Props {
  src: string;
  alt: string;
  caption?: ReactNode;
  /** CSS max height, e.g. "80mm". */
  maxHeight?: string;
}

/** Image with an optional caption; never splits from its caption. */
export function Figure({ src, alt, caption, maxHeight = '110mm' }: Props) {
  return (
    <figure className={s.figure}>
      <img src={src} alt={alt} style={{ maxHeight }} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
