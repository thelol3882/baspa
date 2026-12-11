import type { ReactNode } from 'react';
import { useDocRefs } from '@/refs';
import s from './Raci.module.css';

type Code = 'R' | 'A' | 'C' | 'I' | 'RA' | '';

/**
 * Who does what: tasks down the side, people or roles across, R/A/C/I in the
 * cells. Common in handovers and statements of work.
 */
export function Raci({ roles, rows, taskHeader }: { roles: string[]; rows: Array<{ task: ReactNode; cells: Code[] }>; taskHeader?: ReactNode }) {
  const { labels } = useDocRefs();
  return (
    <div className={s.wrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th className={s.taskHead}>{taskHeader ?? ''}</th>
            {roles.map((r) => (
              <th key={r}>{r}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th scope="row" className={s.task}>
                {row.task}
              </th>
              {roles.map((r, j) => {
                const c = row.cells[j] ?? '';
                return (
                  <td key={r}>
                    {c && (
                      <span className={s.code} data-code={c.includes('A') ? 'A' : c}>
                        {c === 'RA' ? 'R/A' : c}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.legend}>{labels.raciLegend}</div>
    </div>
  );
}
