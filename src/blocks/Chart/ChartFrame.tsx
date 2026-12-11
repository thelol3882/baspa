import type { ReactNode } from 'react';
import { Caption } from '@/refs';
import { useSeriesColors } from '@/tokens/defaults';
import s from './Chart.module.css';

export interface ChartFrameProps {
  /** Title above the chart. */
  title?: ReactNode;
  /** Caption under it; numbered as a figure when `id` is set. */
  caption?: ReactNode;
  /** Makes the chart a numbered figure that <Ref to="…"> can point to. */
  id?: string;
}

export function ChartFrame({
  title,
  caption,
  id,
  legend,
  children,
}: ChartFrameProps & { legend?: string[]; children: ReactNode }) {
  const seriesColor = useSeriesColors();
  return (
    <figure className={s.frame} id={id}>
      {title && <div className={s.title}>{title}</div>}
      {children}
      {legend && legend.length > 1 && (
        <ul className={s.legend}>
          {legend.map((name, i) => (
            <li key={name}>
              <span className={s.swatch} style={{ background: seriesColor(i) }} />
              {name}
            </li>
          ))}
        </ul>
      )}
      {(caption || id) && (
        <figcaption className={s.caption}>
          <Caption kind="figure" id={id}>
            {caption}
          </Caption>
        </figcaption>
      )}
    </figure>
  );
}
