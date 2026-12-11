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

const WORDS: Record<string, [string, string, string]> = {
  en: ['Low', 'Medium', 'High'],
  ru: ['Низкая', 'Средняя', 'Высокая'],
  kk: ['Төмен', 'Орташа', 'Жоғары'],
};
const HEAD: Record<string, { risk: string; l: string; i: string; level: string; mitigation: string; owner: string; matrixL: string; matrixI: string }> = {
  en: { risk: 'Risk', l: 'Likelihood', i: 'Impact', level: 'Level', mitigation: 'Mitigation', owner: 'Owner', matrixL: 'Likelihood', matrixI: 'Impact' },
  ru: { risk: 'Риск', l: 'Вероятность', i: 'Влияние', level: 'Уровень', mitigation: 'Что делаем', owner: 'Ответственный', matrixL: 'Вероятность', matrixI: 'Влияние' },
  kk: { risk: 'Тәуекел', l: 'Ықтималдық', i: 'Әсер', level: 'Деңгей', mitigation: 'Шаралар', owner: 'Жауапты', matrixL: 'Ықтималдық', matrixI: 'Әсер' },
};
const pick = <T,>(m: Record<string, T>, lang: string) => m[lang] ?? m.en!;

/** Score 1–9; ≥6 high, ≥3 medium. */
export const riskScore = (r: Pick<Risk, 'likelihood' | 'impact'>) => r.likelihood * r.impact;
const tone = (score: number) => (score >= 6 ? 'danger' : score >= 3 ? 'warning' : 'success');

function Level({ value, lang }: { value: Level; lang: string }) {
  return (
    <span className={s.level}>
      <span className={s.pips} aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} data-on={n <= value || undefined} />
        ))}
      </span>
      {pick(WORDS, lang)[value - 1]}
    </span>
  );
}

/**
 * Risk register: each risk with likelihood, impact, a level computed from
 * both, and what's done about it. Sorted with the highest level first.
 */
export function RiskTable({ risks, caption, id, sort = true }: { risks: Risk[]; caption?: ReactNode; id?: string; sort?: boolean }) {
  const { lang } = useDocRefs();
  const h = pick(HEAD, lang);
  const rows = (sort ? [...risks].sort((a, b) => riskScore(b) - riskScore(a)) : risks) as Array<Risk & Record<string, unknown>>;
  const cols: Column<Risk & Record<string, unknown>>[] = [
    { key: 'risk', header: h.risk, width: '30%' },
    { key: 'likelihood', header: h.l, width: '13%', render: (r) => <Level value={r.likelihood} lang={lang} /> },
    { key: 'impact', header: h.i, width: '13%', render: (r) => <Level value={r.impact} lang={lang} /> },
    {
      key: 'level',
      header: h.level,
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
  const { lang } = useDocRefs();
  const h = pick(HEAD, lang);
  const w = pick(WORDS, lang);
  const cells: Level[] = [3, 2, 1];
  return (
    <div className={s.matrix}>
      <div className={s.axisY}>
        {h.matrixI} <Icon name="arrow" size="0.9em" />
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
        {h.matrixL} <Icon name="arrow" size="0.9em" />
      </div>
    </div>
  );
}
