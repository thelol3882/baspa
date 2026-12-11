import { scaleBand, scaleLinear } from 'd3-scale';
import { cssPx, useWidth } from '@/primitives/Chart/useWidth';
import { useFormat, useSeriesColors } from '@/tokens/defaults';
import { ChartFrame, type ChartFrameProps } from './ChartFrame';
import s from './Chart.module.css';

export interface Series {
  name: string;
  values: number[];
}

interface Props extends ChartFrameProps {
  /** One label per bar group (x axis, or rows when horizontal). */
  categories: string[];
  series: Series[];
  /** Bars side by side (default) or stacked. */
  stacked?: boolean;
  /** Bars run left to right: best for long category names or many rows. */
  horizontal?: boolean;
  /** Formats axis ticks and value labels, e.g. (n) => `${n} ms`. */
  format?: (n: number) => string;
  /** Print the value at the end of each bar. On by default for one series. */
  valueLabels?: boolean;
  /** Plot height in pt (vertical bars). Horizontal bars size to their rows. */
  heightPt?: number;
}

const fmtDefault = (n: number) => n.toLocaleString('en-US').replace(/,/g, ' ');

/** Bar chart drawn as SVG with d3-scale for the math; React draws every shape. */
export function BarChart({
  categories,
  series,
  stacked = false,
  horizontal = false,
  format: formatProp,
  valueLabels,
  heightPt = 170,
  ...frame
}: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const seriesColor = useSeriesColors();
  const fmt = useFormat();
  const format = formatProp ?? ((n: number) => fmt.number(n));
  const showValues = valueLabels ?? (series.length === 1 || stacked);
  const pt = cssPx(ref.current, '1pt', 1.333);
  const fs = cssPx(ref.current, 'var(--fs-xs)', 9);

  const totals = categories.map((_, ci) => series.reduce((a, se) => a + (se.values[ci] ?? 0), 0));
  const max = stacked ? Math.max(...totals) : Math.max(...series.flatMap((se) => se.values));

  let body = null;
  if (width > 0) {
    if (!horizontal) {
      const left = fs * 4.2;
      const bottom = fs * 2.4;
      const top = showValues ? fs * 1.6 : fs * 0.6;
      const height = heightPt * pt;
      const x = scaleBand().domain(categories).range([left, width]).paddingInner(0.28).paddingOuter(0.14);
      const y = scaleLinear().domain([0, max]).nice(5).range([height - bottom, top]);
      const inner = scaleBand()
        .domain(series.map((se) => se.name))
        .range([0, x.bandwidth()])
        .paddingInner(0.08);
      body = (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img">
          {y.ticks(5).map((t) => (
            <g key={t}>
              <line className={s.grid} x1={left} x2={width} y1={y(t)} y2={y(t)} />
              <text className={s.axis} x={left - fs * 0.6} y={y(t)} dy="0.32em" textAnchor="end">
                {format(t)}
              </text>
            </g>
          ))}
          {categories.map((c, ci) => {
            let acc = 0;
            return (
              <g key={c}>
                {series.map((se, si) => {
                  const v = se.values[ci] ?? 0;
                  const bx = stacked ? x(c)! : x(c)! + inner(se.name)!;
                  const bw = stacked ? x.bandwidth() : inner.bandwidth();
                  const y0 = stacked ? y(acc) : y(0);
                  const y1 = stacked ? y(acc + v) : y(v);
                  acc += v;
                  return (
                    <g key={se.name}>
                      <rect x={bx} y={y1} width={bw} height={Math.max(0, y0 - y1)} fill={seriesColor(si)} />
                      {showValues && !stacked && (
                        <text className={s.value} x={bx + bw / 2} y={y1 - fs * 0.45} textAnchor="middle">
                          {format(v)}
                        </text>
                      )}
                    </g>
                  );
                })}
                {showValues && stacked && (
                  <text className={s.value} x={x(c)! + x.bandwidth() / 2} y={y(totals[ci]!) - fs * 0.45} textAnchor="middle">
                    {format(totals[ci]!)}
                  </text>
                )}
                <text className={s.axis} x={x(c)! + x.bandwidth() / 2} y={height - bottom + fs * 1.5} textAnchor="middle">
                  {c}
                </text>
              </g>
            );
          })}
          <line className={s.baseline} x1={left} x2={width} y1={y(0)} y2={y(0)} />
        </svg>
      );
    } else {
      const longest = Math.max(...categories.map((c) => c.length));
      const left = Math.min(width * 0.38, fs * 0.58 * longest + fs);
      const right = showValues ? fs * 4.5 : fs;
      const rowH = fs * (stacked || series.length === 1 ? 2.3 : 1.3 * series.length + 1);
      const top = fs * 0.4;
      const height = top + rowH * categories.length + fs * 2;
      const y = scaleBand().domain(categories).range([top, top + rowH * categories.length]).paddingInner(0.3);
      const x = scaleLinear().domain([0, max]).nice(5).range([left, width - right]);
      const inner = scaleBand()
        .domain(series.map((se) => se.name))
        .range([0, y.bandwidth()])
        .paddingInner(0.1);
      const axisY = top + rowH * categories.length;
      body = (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img">
          {x.ticks(5).map((t) => (
            <g key={t}>
              <line className={s.grid} x1={x(t)} x2={x(t)} y1={top} y2={axisY} />
              <text className={s.axis} x={x(t)} y={axisY + fs * 1.4} textAnchor="middle">
                {format(t)}
              </text>
            </g>
          ))}
          {categories.map((c, ci) => {
            let acc = 0;
            return (
              <g key={c}>
                <text className={s.axis} x={left - fs * 0.6} y={y(c)! + y.bandwidth() / 2} dy="0.32em" textAnchor="end">
                  {c}
                </text>
                {series.map((se, si) => {
                  const v = se.values[ci] ?? 0;
                  const by = stacked ? y(c)! : y(c)! + inner(se.name)!;
                  const bh = stacked ? y.bandwidth() : inner.bandwidth();
                  const x0 = stacked ? x(acc) : x(0);
                  const x1 = stacked ? x(acc + v) : x(v);
                  acc += v;
                  return (
                    <g key={se.name}>
                      <rect x={x0} y={by} width={Math.max(0, x1 - x0)} height={bh} fill={seriesColor(si)} />
                      {showValues && !stacked && (
                        <text className={s.value} x={x1 + fs * 0.5} y={by + bh / 2} dy="0.32em">
                          {format(v)}
                        </text>
                      )}
                    </g>
                  );
                })}
                {showValues && stacked && (
                  <text className={s.value} x={x(totals[ci]!) + fs * 0.5} y={y(c)! + y.bandwidth() / 2} dy="0.32em">
                    {format(totals[ci]!)}
                  </text>
                )}
              </g>
            );
          })}
          <line className={s.baseline} x1={x(0)} x2={x(0)} y1={top} y2={axisY} />
        </svg>
      );
    }
  }

  return (
    <ChartFrame {...frame} legend={series.map((se) => se.name)}>
      <div ref={ref} className={s.plot}>
        {body}
      </div>
    </ChartFrame>
  );
}
