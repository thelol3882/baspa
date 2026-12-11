import type { ReactNode } from 'react';
import { useDocRefs } from '@/refs';
import { useDefaults } from '@/tokens/defaults';
import s from './SignatureBlock.module.css';

export interface Signer {
  role: ReactNode;
  name?: ReactNode;
  /**
   * A place for the organisation's stamp, as contracts and acts in Kazakhstan
   * have. `true` uses the language's label (М.П. in Russian, М.О. in Kazakh);
   * a string sets the label; `false` leaves it out even when the preset turns
   * stamp places on.
   */
  stamp?: boolean | string;
}

/**
 * Empty lines for handwritten signatures and dates, with an optional stamp
 * place. Always kept on one page. There is deliberately no way to paste in a
 * picture of a signature: documents are signed by hand.
 */
export function SignatureBlock({ signers, dateLabel }: { signers: Signer[]; dateLabel?: string }) {
  const { labels } = useDocRefs();
  const defaults = useDefaults();
  const stampLabel = (sg: Signer) => {
    const v = sg.stamp ?? defaults.stamp;
    if (!v) return null;
    return typeof v === 'string' ? v : labels.stamp;
  };
  return (
    <div className={s.block}>
      {signers.map((sg, i) => {
        const stamp = stampLabel(sg);
        return (
          <div className={s.signer} key={i}>
            <div className={s.role}>{sg.role}</div>
            <div className={s.line} />
            <div className={s.under}>
              <span>{sg.name}</span>
              <span>{dateLabel ?? labels.date}: ____________</span>
            </div>
            {stamp && (
              <div className={s.stamp} aria-label="Stamp place">
                {stamp}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
