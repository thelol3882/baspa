import type { ReactNode } from 'react';
import { Icon } from '@/primitives/Icon/Icon';
import s from './Flow.module.css';

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

export interface FlowStep {
  label: ReactNode;
  /** Small line under the label, e.g. "клиент на связи". */
  note?: ReactNode;
  tone?: Tone;
}

export interface FlowBranch {
  /** When this exit happens, e.g. "Из любого статуса". */
  when: ReactNode;
  /** Where it leads, e.g. "Отменён". */
  to: ReactNode;
  tone?: Tone;
}

interface Props {
  /** Main path, left to right. The last step is drawn as the goal. */
  steps: Array<ReactNode | FlowStep>;
  /** Side exits that can leave the main path. */
  branches?: FlowBranch[];
}

const isStep = (x: ReactNode | FlowStep): x is FlowStep =>
  typeof x === 'object' && x !== null && !Array.isArray(x) && 'label' in x;

/** Status or process chain: steps joined by arrows, with optional side exits. Never splits across pages. */
export function Flow({ steps, branches = [] }: Props) {
  return (
    <div className={s.flow}>
      <ol className={s.steps}>
        {steps.map((raw, i) => {
          const st = isStep(raw) ? raw : { label: raw };
          const last = i === steps.length - 1;
          return (
            <li key={i} className={s.step} data-tone={st.tone ?? (last ? 'brand' : 'neutral')} data-last={last || undefined}>
              <span className={s.label}>{st.label}</span>
              {st.note && <span className={s.note}>{st.note}</span>}
              {!last && (
                <span className={s.next}>
                  <Icon name="arrow" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {branches.length > 0 && (
        <ul className={s.branches}>
          {branches.map((b, i) => (
            <li key={i} data-tone={b.tone ?? 'neutral'}>
              <span className={s.when}>{b.when}</span>
              <span className={s.arrow}>
                <Icon name="arrow" size="0.9em" />
              </span>
              <span className={s.to}>{b.to}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
