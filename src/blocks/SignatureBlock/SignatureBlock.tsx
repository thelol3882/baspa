import type { ReactNode } from 'react';
import s from './SignatureBlock.module.css';

export interface Signer {
  role: ReactNode;
  name?: ReactNode;
}

/** Empty lines for handwritten signatures and dates. Always kept on one page. */
export function SignatureBlock({ signers, dateLabel = 'Дата' }: { signers: Signer[]; dateLabel?: string }) {
  return (
    <div className={s.block}>
      {signers.map((sg, i) => (
        <div className={s.signer} key={i}>
          <div className={s.role}>{sg.role}</div>
          <div className={s.line} />
          <div className={s.under}>
            <span>{sg.name}</span>
            <span>{dateLabel}: ____________</span>
          </div>
        </div>
      ))}
    </div>
  );
}
