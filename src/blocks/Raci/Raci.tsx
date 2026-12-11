import type { ReactNode } from 'react';
import { useDocRefs } from '@/refs';
import s from './Raci.module.css';

type Code = 'R' | 'A' | 'C' | 'I' | 'RA' | '';

const LEGEND: Record<string, string> = {
  en: 'R responsible (does it) · A accountable (signs off) · C consulted · I informed',
  ru: 'R исполняет · A отвечает и утверждает · C консультирует · I информируется',
  kk: 'R орындайды · A жауап береді және бекітеді · C кеңес береді · I хабардар болады',
};

/**
 * Who does what: tasks down the side, people or roles across, R/A/C/I in the
 * cells. Common in handovers and statements of work.
 */
export function Raci({ roles, rows, taskHeader }: { roles: string[]; rows: Array<{ task: ReactNode; cells: Code[] }>; taskHeader?: ReactNode }) {
  const { lang } = useDocRefs();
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
      <div className={s.legend}>{LEGEND[lang] ?? LEGEND.en}</div>
    </div>
  );
}
