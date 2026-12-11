import type { ReactNode } from 'react';
import { Caption } from '@/refs';
import s from './Table.module.css';

export interface Column<Row> {
  key: string;
  header: ReactNode;
  /** Numbers and money read best right-aligned. */
  align?: 'left' | 'center' | 'right';
  /** CSS width, e.g. "18%" or "30mm". */
  width?: string;
  /** Custom cell; defaults to row[key]. */
  render?: (row: Row, index: number) => ReactNode;
}

interface Props<Row> {
  columns: Column<Row>[];
  rows: Row[];
  caption?: ReactNode;
  /** Bold row(s) after the data, e.g. totals. Not repeated on each page (unlike tfoot). */
  summary?: Row[];
  /** Tinted every other row. */
  zebra?: boolean;
  /** Smaller text and padding for dense data. */
  dense?: boolean;
  /** Show 1, 2, 3 in a leading column. */
  numbered?: boolean;
  /** First column names the row (a stage, a property): bold, marked up as a row header. */
  rowHeader?: boolean;
  /** Numbers the caption ("Table 2.") and makes it a target for <Ref to="…">. */
  id?: string;
}

/**
 * Print-aware table. The header row repeats on every page (thead is a
 * table-header-group), rows never split across pages, and the caption
 * stays with the first rows.
 */
export function Table<Row extends Record<string, unknown>>({
  columns,
  rows,
  caption,
  summary,
  zebra = true,
  dense = false,
  numbered = false,
  rowHeader = false,
  id,
}: Props<Row>) {
  const cell = (row: Row, col: Column<Row>, i: number) =>
    col.render ? col.render(row, i) : (row[col.key] as ReactNode);

  return (
    <div className={s.wrap} id={id}>
      {(caption || id) && (
        <div className={s.caption}>
          <Caption kind="table" id={id}>
            {caption}
          </Caption>
        </div>
      )}
      <table className={[s.table, zebra && s.zebra, dense && s.dense].filter(Boolean).join(' ')}>
        <colgroup>
          {numbered && <col style={{ width: '7mm' }} />}
          {columns.map((c) => (
            <col key={c.key} style={c.width ? { width: c.width } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {numbered && <th className={s.num}>#</th>}
            {columns.map((c) => (
              <th key={c.key} style={{ textAlign: c.align ?? 'left' }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {numbered && <td className={s.num}>{i + 1}</td>}
              {columns.map((c, ci) => {
                const Cell = rowHeader && ci === 0 ? 'th' : 'td';
                return (
                  <Cell
                    key={c.key}
                    scope={Cell === 'th' ? 'row' : undefined}
                    className={Cell === 'th' ? s.rowHead : undefined}
                    style={{ textAlign: c.align ?? 'left' }}
                  >
                    {cell(row, c, i)}
                  </Cell>
                );
              })}
            </tr>
          ))}
          {summary?.map((row, i) => (
            <tr key={`summary-${i}`} className={s.summary}>
              {numbered && <td className={s.num} />}
              {columns.map((c) => (
                <td key={c.key} style={{ textAlign: c.align ?? 'left' }}>
                  {cell(row, c, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
