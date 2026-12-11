import { scaleLinear, scalePoint } from 'd3-scale';
import { line as d3line } from 'd3-shape';
import { cssPx, useWidth } from '@/primitives/Chart/useWidth';
import { useFormat, useSeriesColors } from '@/tokens/defaults';
import { ChartFrame, type ChartFrameProps } from './ChartFrame';
import type { Series } from './BarChart';
import s from './Chart.module.css';

interface Props extends ChartFrameProps {
  /** X axis labels, in order (months, weeks, releases). */
  categories: string[];
  series: Series[];
  format?: (n: number) => string;
  /** Start the y axis at zero (default) or fit it to the data. */
  zero?: boolean;
  /** Label the last point of each line with its value. */
  endLabels?: boolean;
  heightPt?: number;
}

const fmtDefault = (n: number) => n.toLocaleString('en-US').replace(/,/g, ' ');

/** Line chart for values over time. Points are drawn so single values still show. */
export function LineChart({
  categories,
  series,
  format: formatProp,
  zero = true,
  endLabels = true,
  heightPt = 170,
  ...frame
}: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const seriesColor = useSeriesColors();
  const fmt = useFormat();
  const format = formatProp ?? ((n: number) => fmt.number(n));
  const pt = cssPx(ref.current, '1pt', 1.333);
  const fs = cssPx(ref.current, 'var(--fs-xs)', 9);
  const all = series.flatMap((se) => se.values);

  let body = null;
  if (width > 0) {
    const height = heightPt * pt;
    const left = fs * 4.2;
    const right = endLabels ? fs * 4.5 : fs;
    const top = fs;
    const bottom = fs * 2.4;
    const x = scalePoint().domain(categories).range([left + fs, width - right]);
    const y = scaleLinear()
      .domain([zero ? Math.min(0, ...all) : Math.min(...all), Math.max(...all)])
      .nice(5)
      .range([height - bottom, top]);
    // Show at most ~10 x labels so they never collide.
    const every = Math.ceil(categories.length / 10);
    const path = d3line<number>()
      .x((_, i) => x(categories[i]!)!)
      .y((v) => y(v));
    body = (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img">
        {y.ticks(5).map((t) => (
          <g key={t}>
            <line className={t === 0 ? s.baseline : s.grid} x1={left} x2={width - right + fs} y1={y(t)} y2={y(t)} />
            <text className={s.axis} x={left - fs * 0.6} y={y(t)} dy="0.32em" textAnchor="end">
              {format(t)}
            </text>
          </g>
        ))}
        {categories.map((c, i) =>
          i % every === 0 ? (
            <text key={c} className={s.axis} x={x(c)} y={height - bottom + fs * 1.5} textAnchor="middle">
              {c}
            </text>
          ) : null,
        )}
        {series.map((se, si) => {
          const last = se.values.length - 1;
          return (
            <g key={se.name}>
              <path d={path(se.values) ?? ''} fill="none" stroke={seriesColor(si)} strokeWidth={2 * pt * 0.75} strokeLinejoin="round" />
              {se.values.map((v, i) => (
                <circle key={i} cx={x(categories[i]!)} cy={y(v)} r={2.2 * pt * 0.75} fill={seriesColor(si)} />
              ))}
              {endLabels && last >= 0 && (
                <text className={s.value} x={x(categories[last]!)! + fs * 0.7} y={y(se.values[last]!)} dy="0.32em">
                  {format(se.values[last]!)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <ChartFrame {...frame} legend={series.map((se) => se.name)}>
      <div ref={ref} className={s.plot}>
        {body}
      </div>
    </ChartFrame>
  );
}
