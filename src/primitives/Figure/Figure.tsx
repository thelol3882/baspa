import type { ReactNode } from 'react';
import { Caption } from '@/refs';
import s from './Figure.module.css';

interface Props {
  src: string;
  alt: string;
  caption?: ReactNode;
  /** CSS max height, e.g. "80mm". */
  maxHeight?: string;
  /** Numbers the caption ("Figure 2.") and makes it a target for <Ref to="…">. */
  id?: string;
}

/** Image with an optional caption; never splits from its caption. */
export function Figure({ src, alt, caption, maxHeight = '110mm', id }: Props) {
  return (
    <figure className={s.figure} id={id}>
      <img src={src} alt={alt} style={{ maxHeight }} />
      {(caption || id) && (
        <figcaption>
          <Caption kind="figure" id={id}>
            {caption}
          </Caption>
        </figcaption>
      )}
    </figure>
  );
}
