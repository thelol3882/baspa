import type { ReactNode } from 'react';
import s from './SignatureBlock.module.css';

export interface Signer {
  role: ReactNode;
  name?: ReactNode;
  /**
   * A place for the organisation's stamp, as contracts and acts in Kazakhstan
   * have. `true` labels it "М.П."; a string sets the label, e.g. "М.О." in Kazakh.
   */
  stamp?: boolean | string;
}

/**
 * Empty lines for handwritten signatures and dates, with an optional stamp
 * place. Always kept on one page. There is deliberately no way to paste in a
 * picture of a signature: documents are signed by hand.
 */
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
          {sg.stamp && (
            <div className={s.stamp} aria-label="Stamp place">
              {sg.stamp === true ? 'М.П.' : sg.stamp}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
