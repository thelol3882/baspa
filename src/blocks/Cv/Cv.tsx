import type { ReactNode } from 'react';
import s from './Cv.module.css';

/**
 * CV / résumé blocks, built for applicant tracking systems as much as for
 * people: one column, contact details as plain text in the body (not in the
 * page header or an image), standard section names, no skill bars or icons,
 * and dates in one consistent format. Every word stays selectable text.
 */

export interface Contact {
  /** As printed: "name@example.com", "github.com/name". */
  text: string;
  /** Makes it a link: mailto:, tel:, https://. */
  href?: string;
}

export function CvHeader({ name, headline, contacts, location }: { name: string; headline?: ReactNode; contacts: Contact[]; location?: ReactNode }) {
  return (
    <header className={s.header} data-toc-skip>
      <h1 className={s.name}>{name}</h1>
      {headline && <div className={s.headline}>{headline}</div>}
      <div className={s.contacts}>
        {location && <span>{location}</span>}
        {contacts.map((c) => (
          <span key={c.text}>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</span>
        ))}
      </div>
    </header>
  );
}

/** Use the names recruiters and parsers expect: Summary, Experience, Projects, Education, Skills. */
export function CvSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.section}>
      <h2 className={s.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

export function CvEntry({
  title,
  org,
  place,
  dates,
  link,
  children,
  bullets,
  tags,
}: {
  /** Role, degree or project name. */
  title: ReactNode;
  /** Company, university, client. */
  org?: ReactNode;
  place?: ReactNode;
  /** "Sep 2023 – Present". Keep one format across the CV. */
  dates?: ReactNode;
  link?: Contact;
  children?: ReactNode;
  /** Results first, with numbers where they're true. */
  bullets?: ReactNode[];
  /** Tools used, printed as one plain line. */
  tags?: string[];
}) {
  return (
    <div className={s.entry}>
      <div className={s.entryHead}>
        <div className={s.entryTitle}>
          <strong>{title}</strong>
          {org && <span className={s.org}>, {org}</span>}
          {link && (
            <span className={s.link}>
              {' · '}
              {link.href ? <a href={link.href}>{link.text}</a> : link.text}
            </span>
          )}
        </div>
        {(dates || place) && (
          <div className={s.meta}>
            {dates}
            {dates && place ? ' · ' : ''}
            {place}
          </div>
        )}
      </div>
      {children && <div className={s.body}>{children}</div>}
      {bullets && (
        <ul className={s.bullets}>
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
      {tags && <div className={s.tags}>{tags.join(' · ')}</div>}
    </div>
  );
}

/** Skills as labelled plain-text lines ("Languages: Go, Python, TypeScript"), never as bars. */
export function CvSkills({ groups }: { groups: Array<[string, string[]]> }) {
  return (
    <dl className={s.skills}>
      {groups.map(([label, items]) => (
        <div key={label}>
          <dt>{label}:</dt>
          <dd>{items.join(', ')}</dd>
        </div>
      ))}
    </dl>
  );
}
