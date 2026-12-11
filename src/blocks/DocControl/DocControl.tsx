import type { ReactNode } from 'react';
import { Table, type Column } from '@/primitives/Table/Table';
import { Badge } from '@/primitives/Badge/Badge';
import { useDocRefs } from '@/refs';
import { useFormat } from '@/tokens/defaults';
import s from './DocControl.module.css';

const useT = () => useDocRefs().labels;

export interface Version {
  version: string;
  /** An ISO date ("2026-12-11") prints in the preset's date style; other text prints as given. */
  date: string;
  author?: ReactNode;
  changes: ReactNode;
}

/**
 * The box clients and reviewers look for first: which version this is, its
 * status, who prepared and approved it. Extra rows go in `fields`.
 */
export function VersionBox({
  version,
  date,
  status,
  statusTone = 'brand',
  fields = [],
  title,
}: {
  version: string;
  /** An ISO date prints in the preset's date style. */
  date: string;
  /** "Draft", "For review", "Approved"… */
  status?: ReactNode;
  statusTone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
  fields?: Array<[ReactNode, ReactNode]>;
  title?: ReactNode;
}) {
  const t = useT();
  const fmt = useFormat();
  return (
    <div className={s.box}>
      <div className={s.title}>{title ?? t.docControl}</div>
      <dl className={s.fields}>
        <div>
          <dt>{t.version}</dt>
          <dd className={s.version}>{version}</dd>
        </div>
        <div>
          <dt>{t.date}</dt>
          <dd>{fmt.date(date)}</dd>
        </div>
        {status && (
          <div>
            <dt>{t.status}</dt>
            <dd>
              <Badge tone={statusTone}>{status}</Badge>
            </dd>
          </div>
        )}
        {fields.map(([k, v], i) => (
          <div key={i}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Revision history, newest first. */
export function ChangeLog({ versions, caption, id }: { versions: Version[]; caption?: ReactNode; id?: string }) {
  const t = useT();
  const fmt = useFormat();
  const cols: Column<Version & Record<string, unknown>>[] = [
    { key: 'version', header: t.version, width: '12%', render: (v) => <strong>{v.version}</strong> },
    { key: 'date', header: t.date, width: '16%', render: (v) => fmt.date(v.date) },
    ...(versions.some((v) => v.author) ? [{ key: 'author', header: t.author, width: '18%' }] : []),
    { key: 'changes', header: t.changes },
  ];
  return <Table columns={cols} rows={versions as Array<Version & Record<string, unknown>>} dense zebra={false} caption={caption} id={id} />;
}
