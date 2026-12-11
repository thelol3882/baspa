import type { ReactNode } from 'react';
import { Table, type Column } from '@/primitives/Table/Table';
import { useDocRefs } from '@/refs';
import { Icon } from '@/primitives/Icon/Icon';
import s from './Risks.module.css';

export type Level = 1 | 2 | 3;

export interface Risk {
  risk: ReactNode;
  /** 1 low, 2 medium, 3 high. */
  likelihood: Level;
  impact: Level;
  mitigation: ReactNode;
  owner?: ReactNode;
}


/** Score 1–9; ≥6 high, ≥3 medium. */
export const riskScore = (r: Pick<Risk, 'likelihood' | 'impact'>) => r.likelihood * r.impact;
const tone = (score: number) => (score >= 6 ? 'danger' : score >= 3 ? 'warning' : 'success');

function Level({ value }: { value: Level }) {
  const t = useDocRefs().labels;
  return (
    <span className={s.level}>
      <span className={s.pips} aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} data-on={n <= value || undefined} />
        ))}
      </span>
      {[t.low, t.medium, t.high][value - 1]}
    </span>
  );
}

/**
 * Risk register: each risk with likelihood, impact, a level computed from
 * both, and what's done about it. Sorted with the highest level first.
 */
export function RiskTable({ risks, caption, id, sort = true }: { risks: Risk[]; caption?: ReactNode; id?: string; sort?: boolean }) {
  const h = useDocRefs().labels;
  const rows = (sort ? [...risks].sort((a, b) => riskScore(b) - riskScore(a)) : risks) as Array<Risk & Record<string, unknown>>;
  const cols: Column<Risk & Record<string, unknown>>[] = [
    { key: 'risk', header: h.risk, width: '30%' },
    { key: 'likelihood', header: h.likelihood, width: '13%', render: (r) => <Level value={r.likelihood} /> },
    { key: 'impact', header: h.impact, width: '13%', render: (r) => <Level value={r.impact} /> },
    {
      key: 'level',
      header: h.riskLevel,
      width: '9%',
      align: 'center',
      render: (r) => (
        <span className={s.score} data-tone={tone(riskScore(r))}>
          {riskScore(r)}
        </span>
      ),
    },
    { key: 'mitigation', header: h.mitigation },
    ...(risks.some((r) => r.owner) ? [{ key: 'owner', header: h.owner, width: '14%' }] : []),
  ];
  return <Table columns={cols} rows={rows} zebra={false} caption={caption} id={id} />;
}

/**
 * 3×3 heat map: how many risks sit in each likelihood × impact cell. Pairs
 * with RiskTable for a one-glance summary.
 */
export function RiskMatrix({ risks }: { risks: Risk[] }) {
  const h = useDocRefs().labels;
  const w = [h.low, h.medium, h.high];
  const cells: Level[] = [3, 2, 1];
  return (
    <div className={s.matrix}>
      <div className={s.axisY}>
        {h.impact} <Icon name="arrow" size="0.9em" />
      </div>
      <div className={s.grid}>
        {cells.map((impact) => (
          <div key={impact} className={s.mrow}>
            <div className={s.rowLabel}>{w[impact - 1]}</div>
            {([1, 2, 3] as Level[]).map((likelihood) => {
              const n = risks.filter((r) => r.likelihood === likelihood && r.impact === impact).length;
              return (
                <div key={likelihood} className={s.cell} data-tone={tone(likelihood * impact)}>
                  {n || ''}
                </div>
              );
            })}
          </div>
        ))}
        <div className={s.mrow}>
          <div />
          {w.map((x) => (
            <div key={x} className={s.colLabel}>
              {x}
            </div>
          ))}
        </div>
      </div>
      <div className={s.axisX}>
        {h.likelihood} <Icon name="arrow" size="0.9em" />
      </div>
    </div>
  );
}
