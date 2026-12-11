import { arc, pie } from 'd3-shape';
import { cssPx, useWidth } from '@/primitives/Chart/useWidth';
import { useFormat, useSeriesColors } from '@/tokens/defaults';
import { ChartFrame, type ChartFrameProps } from './ChartFrame';
import s from './Chart.module.css';

export interface Slice {
  label: string;
  value: number;
}

interface Props extends ChartFrameProps {
  data: Slice[];
  format?: (n: number) => string;
  /** Text in the middle under the total, e.g. "tenge" or "hours". */
  totalLabel?: string;
  /** Diameter in pt. */
  sizePt?: number;
}

const fmtDefault = (n: number) => n.toLocaleString('en-US').replace(/,/g, ' ');

/**
 * Parts of a whole. The values sit in a small table beside the ring, so they
 * read as text (and copy out of the PDF) instead of hiding in thin slices.
 */
export function DonutChart({ data, format: formatProp, totalLabel, sizePt = 130, ...frame }: Props) {
  const [ref] = useWidth<HTMLDivElement>();
  const seriesColor = useSeriesColors();
  const fmt = useFormat();
  const format = formatProp ?? ((n: number) => fmt.number(n));
  const pt = cssPx(ref.current, '1pt', 1.333);
  const size = sizePt * pt;
  const r = size / 2;
  const total = data.reduce((a, d) => a + d.value, 0);
  const arcs = pie<Slice>()
    .value((d) => d.value)
    .sort(null)
    .padAngle(0.012)(data);
  const draw = arc<(typeof arcs)[number]>()
    .innerRadius(r * 0.62)
    .outerRadius(r);

  return (
    <ChartFrame {...frame}>
      <div ref={ref} className={s.donut}>
        <svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`} role="img">
          {arcs.map((a, i) => (
            <path key={a.data.label} d={draw(a) ?? ''} fill={seriesColor(i)} />
          ))}
          <text className={s.donutTotal} textAnchor="middle" dy={totalLabel ? '0.05em' : '0.35em'}>
            {format(total)}
          </text>
          {totalLabel && (
            <text className={s.donutTotalLabel} textAnchor="middle" dy="1.9em">
              {totalLabel}
            </text>
          )}
        </svg>
        <table className={s.donutTable}>
          <tbody>
            {data.map((d, i) => (
              <tr key={d.label}>
                <td>
                  <span className={s.donutName}>
                    <span className={s.swatch} style={{ background: seriesColor(i) }} />
                    {d.label}
                  </span>
                </td>
                <td className={`${s.num}`}>{format(d.value)}</td>
                <td className={`${s.num} ${s.muted}`}>{total ? Math.round((d.value / total) * 100) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartFrame>
  );
}
