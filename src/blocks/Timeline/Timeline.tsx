import type { ReactNode } from 'react';
import { Caption, useDocRefs } from '@/refs';
import s from './Timeline.module.css';

export interface TimelineItem {
  label: ReactNode;
  /** ISO date, e.g. "2027-01-12". */
  start: string;
  /** ISO date; leave out for a milestone. */
  end?: string;
  /** Rows with the same group print under one group row. */
  group?: string;
  tone?: 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'muted';
  /** 0 to 1: the done part of the bar is drawn solid. */
  progress?: number;
  /** Small line under the label, e.g. who owns it. */
  note?: ReactNode;
}

interface Props {
  items: TimelineItem[];
  /** First and last day shown; default: the items' own range. */
  from?: string;
  to?: string;
  /** Vertical "today" line. */
  today?: string;
  /** Print the dates as a column (on by default: they copy and read better than bars). */
  dates?: boolean;
  caption?: ReactNode;
  id?: string;
}

const DAY = 86_400_000;
const toDay = (iso: string) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY);
const fromDay = (d: number) => new Date(d * DAY);

/**
 * A Gantt chart for print: a table, so it splits between rows and repeats its
 * header (the month scale) on every page. Bars are positioned boxes, so the
 * labels and dates stay real text.
 */
export function Timeline({ items, from, to, today, dates = true, caption, id }: Props) {
  const { lang } = useDocRefs();
  const days = items.flatMap((i) => [toDay(i.start), toDay(i.end ?? i.start)]);
  const first = from ? toDay(from) : Math.min(...days);
  // A little room after the last day, so an end milestone isn't cut in half.
  const last = (to ? toDay(to) : Math.max(...days)) + 1 + Math.ceil((Math.max(...days) - Math.min(...days)) * 0.02);
  const span = Math.max(1, last - first);
  const pct = (d: number) => `${((d - first) / span) * 100}%`;

  // Scale: weeks for short plans, months otherwise, quarters for long ones.
  const ticks: { day: number; label: string }[] = [];
  const short = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  if (span <= 70) {
    const start = first + ((8 - fromDay(first).getUTCDay()) % 7); // next Monday
    for (let d = start; d < last; d += 7) ticks.push({ day: d, label: short.format(fromDay(d)) });
  } else {
    const step = span > 550 ? 3 : 1;
    const month = new Intl.DateTimeFormat(lang, { month: span > 550 ? 'short' : 'short', year: span > 300 ? '2-digit' : undefined, timeZone: 'UTC' });
    const f = fromDay(first);
    let y = f.getUTCFullYear();
    let m = f.getUTCMonth() + (f.getUTCDate() > 1 ? 1 : 0);
    // Name the partial first month too, when there's room before the next one.
    if (f.getUTCDate() > 1 && f.getUTCDate() < 20) ticks.push({ day: first, label: month.format(f) });
    for (;;) {
      const d = Math.floor(Date.UTC(y, m, 1) / DAY);
      if (d >= last) break;
      if (m % step === 0 || step === 1) ticks.push({ day: d, label: month.format(fromDay(d)) });
      m += 1;
      if (m > 11) {
        m = 0;
        y += 1;
      }
    }
  }

  const range = (i: TimelineItem) =>
    i.end && i.end !== i.start ? `${short.format(fromDay(toDay(i.start)))} – ${short.format(fromDay(toDay(i.end)))}` : short.format(fromDay(toDay(i.start)));

  const groups: Array<{ name?: string; rows: TimelineItem[] }> = [];
  for (const it of items) {
    const g = groups.find((x) => x.name === it.group);
    if (g) g.rows.push(it);
    else groups.push({ name: it.group, rows: [it] });
  }

  const grid = (
    <>
      {ticks.map((t) =>
        t.day === first ? null : <span key={t.day} className={s.gridline} style={{ left: pct(t.day) }} />,
      )}
      {today && <span className={s.today} style={{ left: pct(toDay(today)) }} />}
    </>
  );

  return (
    <figure className={s.wrap} id={id}>
      <table className={s.table}>
        <colgroup>
          <col style={{ width: '28%' }} />
          {dates && <col style={{ width: '17%' }} />}
          <col />
        </colgroup>
        <thead>
          <tr>
            <th />
            {dates && <th />}
            <th className={s.scale}>
              {ticks.map((t) => (
                <span key={t.day} className={s.tick} style={{ left: pct(t.day) }}>
                  {t.label}
                </span>
              ))}
            </th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g, gi) => [
            g.name ? (
              <tr key={`g${gi}`} className={s.groupRow}>
                <td colSpan={dates ? 3 : 2}>{g.name}</td>
              </tr>
            ) : null,
            ...g.rows.map((it, ri) => {
              const a = toDay(it.start);
              const b = toDay(it.end ?? it.start) + 1;
              const milestone = !it.end || it.end === it.start;
              return (
                <tr key={`${gi}-${ri}`} className={s.row}>
                  <td className={s.label}>
                    {it.label}
                    {it.note && <div className={s.note}>{it.note}</div>}
                  </td>
                  {dates && <td className={s.dates}>{range(it)}</td>}
                  <td className={s.track}>
                    {grid}
                    {milestone ? (
                      <span className={s.milestone} data-tone={it.tone ?? 'brand'} style={{ left: pct(a + 0.5) }} />
                    ) : (
                      <span className={s.bar} data-tone={it.tone ?? 'brand'} style={{ left: pct(a), width: `${((b - a) / span) * 100}%` }}>
                        {it.progress !== undefined && (
                          <span className={s.done} style={{ width: `${Math.round(it.progress * 100)}%` }} />
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              );
            }),
          ])}
        </tbody>
      </table>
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
