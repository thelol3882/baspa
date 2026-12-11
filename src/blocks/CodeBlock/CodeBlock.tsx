import { useEffect, useState, type ReactNode } from 'react';
import type { ThemedToken } from 'shiki/core';
import { track } from '@/app/pending';
import { Caption } from '@/refs';
import { highlight } from './highlighter';
import s from './CodeBlock.module.css';

interface Props {
  /** The code, as a string (template literals keep indentation). */
  code: string;
  /** Shiki language id: ts, go, python, sql, bash, json, yaml, … */
  lang: string;
  /** File name or title in the bar above the code. */
  title?: ReactNode;
  lineNumbers?: boolean;
  /** 1-based line numbers to highlight. */
  highlightLines?: number[];
  caption?: ReactNode;
  /** Numbered listing that <Ref to="…"> can point to. */
  id?: string;
}

/**
 * Highlighted code for print. Highlighting runs once before the page is
 * printed, so the PDF just has colored text. Long lines wrap instead of
 * running off the page, a line never splits between pages, and listings up
 * to 30 lines stay on one page. Color only, no bold or italic: mono fonts
 * are bundled in one weight, and a synthetic bold embeds as Type 3.
 */
export function CodeBlock({ code, lang, title, lineNumbers = false, highlightLines = [], caption, id }: Props) {
  const source = code.replace(/^\n+|\s+$/g, '');
  const [tokens, setTokens] = useState<ThemedToken[][] | null>(null);
  useEffect(() => {
    let live = true;
    track(highlight(source, lang)).then((t) => live && setTokens(t));
    return () => {
      live = false;
    };
  }, [source, lang]);

  const lines = tokens ?? source.split('\n').map((l) => [{ content: l, offset: 0 } as ThemedToken]);
  const marked = new Set(highlightLines);
  return (
    <figure className={s.wrap} id={id} data-keep={lines.length <= 30 || undefined}>
      {title && <div className={s.title}>{title}</div>}
      <pre className={s.pre} data-lang={lang}>
        <code>
          {lines.map((line, i) => (
            <span key={i} className={s.line} data-marked={marked.has(i + 1) || undefined}>
              {lineNumbers && <span className={s.no}>{i + 1}</span>}
              <span className={s.text}>
                {line.length === 0 ? '​' : line.map((t, j) => (
                  <span key={j} style={{ color: t.color }}>
                    {t.content}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </code>
      </pre>
      {(caption || id) && (
        <figcaption className={s.caption}>
          <Caption kind="listing" id={id}>
            {caption}
          </Caption>
        </figcaption>
      )}
    </figure>
  );
}
